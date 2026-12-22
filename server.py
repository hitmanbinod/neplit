#!/usr/bin/env python3
"""Neplit local offline server with automatic folder progress autosave.

Zero external dependencies (Python standard library only). Serves the static
app shell from the folder containing this script and persists progress
atomically to data/neplit[-username]-YYYY-MM-DD_HH-MM-SS.json (plus one
rolling data/progress.bak.json backup) so moving or syncing the folder
carries every setting, streak, history entry, and custom text across devices.
"""

from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import threading
import time

HOST = "localhost"
PORT = 8080
MAX_BODY_BYTES = 5 * 1024 * 1024  # 5 MB safety limit

APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"
LEGACY_PROGRESS_FILE = DATA_DIR / "progress.json"
BACKUP_FILE = DATA_DIR / "progress.bak.json"
TMP_FILE = DATA_DIR / "progress.json.tmp"

_write_lock = threading.Lock()


def _is_valid_state(obj):
    if not isinstance(obj, dict):
        return False
    return any(k in obj for k in ("settings", "progress", "history", "best", "totals"))


def _slugify_username(name):
    if not isinstance(name, str):
        return ""
    s = re.sub(r"[^a-z0-9]", "", name.strip().lower())
    return s[:8]


def _build_filename(user_name, updated_at_ms):
    dt = datetime.fromtimestamp(updated_at_ms / 1000.0)
    stamp = dt.strftime("%Y-%m-%d_%H-%M-%S")
    slug = _slugify_username(user_name)
    if slug:
        return f"neplit-{slug}-{stamp}.json"
    return f"neplit-{stamp}.json"


def _find_latest_progress_file():
    if not DATA_DIR.is_dir():
        return None
    candidates = []
    for p in DATA_DIR.iterdir():
        if not p.is_file():
            continue
        name = p.name
        if name == BACKUP_FILE.name or name.endswith(".tmp"):
            continue
        if (name.startswith("neplit-") and name.endswith(".json")) or name == LEGACY_PROGRESS_FILE.name:
            try:
                candidates.append((p.stat().st_mtime, p))
            except OSError:
                continue
    if not candidates:
        return None
    candidates.sort(key=lambda item: item[0], reverse=True)
    return candidates[0][1]


def _read_progress():
    target = _find_latest_progress_file()
    if target is None:
        return {"exists": False}
    try:
        raw = json.loads(target.read_text(encoding="utf-8"))
    except Exception:
        return {"exists": False}
    if not isinstance(raw, dict):
        return {"exists": False}
    rel_file = f"data/{target.name}"
    if raw.get("app") == "neplit" and isinstance(raw.get("data"), dict):
        updated_at = raw.get("updatedAt")
        if not isinstance(updated_at, (int, float)):
            updated_at = int(target.stat().st_mtime * 1000)
        return {
            "exists": True,
            "file": rel_file,
            "filename": target.name,
            "updatedAt": int(updated_at),
            "data": raw["data"],
        }
    if _is_valid_state(raw):
        return {
            "exists": True,
            "file": rel_file,
            "filename": target.name,
            "updatedAt": int(target.stat().st_mtime * 1000),
            "data": raw,
        }
    return {"exists": False}


def _write_progress(payload):
    if not isinstance(payload, dict):
        raise ValueError("Payload must be a JSON object")
    if payload.get("app") == "neplit" and isinstance(payload.get("data"), dict):
        data = payload["data"]
        updated_at = payload.get("updatedAt")
    else:
        data = payload
        updated_at = None
    if not _is_valid_state(data):
        raise ValueError("Payload does not look like Neplit progress data")
    if not isinstance(updated_at, (int, float)) or updated_at <= 0:
        updated_at = int(time.time() * 1000)
    else:
        updated_at = int(updated_at)

    settings = data.get("settings") if isinstance(data.get("settings"), dict) else {}
    user_name = settings.get("userName", "")
    filename = _build_filename(user_name, updated_at)
    new_file = DATA_DIR / filename

    wrapper = {
        "app": "neplit",
        "v": 1,
        "userName": user_name.strip()[:40] if isinstance(user_name, str) else "",
        "updatedAt": updated_at,
        "savedAt": datetime.fromtimestamp(updated_at / 1000.0).isoformat(timespec="seconds"),
        "data": data,
    }
    serialized = json.dumps(wrapper, ensure_ascii=False, indent=2)

    with _write_lock:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        prev_file = _find_latest_progress_file()
        TMP_FILE.write_text(serialized, encoding="utf-8")
        if prev_file is not None and prev_file.is_file():
            try:
                shutil.copy2(prev_file, BACKUP_FILE)
            except Exception:
                pass
        os.replace(TMP_FILE, new_file)
        # Keep data/ uncluttered: remove prior timestamped autosave(s) & legacy file.
        for p in DATA_DIR.iterdir():
            if not p.is_file():
                continue
            if p == new_file or p == BACKUP_FILE:
                continue
            if (p.name.startswith("neplit-") and p.name.endswith(".json")) or p.name == LEGACY_PROGRESS_FILE.name:
                try:
                    p.unlink()
                except OSError:
                    pass

    return {
        "ok": True,
        "file": f"data/{filename}",
        "filename": filename,
        "updatedAt": updated_at,
    }


def _open_data_folder():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    resolved_dir = str(DATA_DIR.resolve())
    latest = _find_latest_progress_file()
    if sys.platform.startswith("win"):
        if latest is not None and latest.is_file():
            # Pass a raw command string so Explorer parses /select,"<path with spaces>" cleanly.
            subprocess.Popen(f'explorer.exe /select,"{latest.resolve()}"')
        else:
            os.startfile(resolved_dir)
    elif sys.platform == "darwin":
        if latest is not None and latest.is_file():
            subprocess.Popen(["open", "-R", str(latest.resolve())])
        else:
            subprocess.Popen(["open", resolved_dir])
    else:
        subprocess.Popen(["xdg-open", resolved_dir])
    return {"ok": True, "dir": resolved_dir, "file": f"data/{latest.name}" if latest else ""}


class NeplitHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        # Quiet background server; no noisy stdout when launched from VBS.
        return

    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _handle_api_write(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"ok": False, "error": "Invalid Content-Length"})
            return
        if length <= 0 or length > MAX_BODY_BYTES:
            self._send_json(413, {"ok": False, "error": "Payload size out of bounds"})
            return
        try:
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
            res = _write_progress(payload)
        except ValueError as exc:
            self._send_json(400, {"ok": False, "error": str(exc)})
            return
        except Exception as exc:
            self._send_json(500, {"ok": False, "error": str(exc)})
            return
        self._send_json(200, res)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/progress":
            self._send_json(200, _read_progress())
            return
        if path == "/api/health":
            latest = _find_latest_progress_file()
            self._send_json(200, {
                "ok": True,
                "autosave": True,
                "openFolder": True,
                "file": f"data/{latest.name}" if latest else "",
            })
            return
        super().do_GET()

    def do_PUT(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/progress":
            self._handle_api_write()
            return
        self._send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/progress":
            self._handle_api_write()
            return
        if path == "/api/open-folder":
            try:
                res = _open_data_folder()
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
                return
            self._send_json(200, res)
            return
        self._send_json(404, {"ok": False, "error": "Not found"})

    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    handler = partial(NeplitHandler, directory=str(APP_DIR))
    server = ThreadingHTTPServer((HOST, PORT), handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
