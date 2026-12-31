# Neplit

A calm, offline-first **Nepali and English typing tutor & Lok Sewa Aayog (PSC) exam simulator**, inspired by [keybr.com](https://www.keybr.com/) and [Monkeytype](https://monkeytype.com/). Runs straight from `index.html` with zero build steps or external dependencies, or via the included zero-dependency Python local server for automatic folder backups and desktop PWA installation.

---

## Highlights

- **5 Practice Modes:** **Classic** (1k–25k word tests), **Adaptive** (Keybr-style EWMA key unlocking), **PSC Exam** (timed administrative exam simulator), **Custom** (saved passage library), and **Paper** (blank exam-sheet typing with post-completion diff grading).
- **3 Keyboard Layouts:** **Nepali Romanized** (MPP Unicode), **Nepali Traditional** (LTK / Preeti-compatible), and **English QWERTY**, each with isolated progress and confidence tracking.
- **Grapheme-Aware Engine:** Uses `Intl.Segmenter` to score full Devanagari clusters (e.g. `क्ष`, `त्र`, `ज्ञ`, `न्द्रे`) as single visual units while decomposing them into exact physical keystrokes.
- **98 Themes & Audio Feedback:** Live-preview theme command palette (`Alt+T` / `Ctrl+Shift+P`) plus synthesized Web Audio mechanical sound profiles (`Click`, `Soft`, `Thock`, `Typewriter`, `Pop`).
- **Insights Dashboard (`Alt+I`):** Speed trends, keyboard heatmaps (speed, accuracy, by finger), bigram bottlenecks, common confusions, time-of-day analytics, PSC personal bests, and a 14-week activity heatmap.
- **100% Offline & Portable:** Bundled `NotoSansDevanagari` `.woff2` fonts, service worker (`sw.js`), optional `server.py` autosave to `data/`, and JSON export/import/share.

---

## Quick Start

### Option 1: Open directly (`file://`)
Open [`index.html`](index.html) in any modern Chromium, Firefox, or Safari browser. Progress is saved in `localStorage` under `nepali-typing-tutor-v1`.

### Option 2: Local server with folder autosave & PWA install
Run the included zero-dependency Python server:

```bash
python server.py
```

Then open <http://localhost:8080/index.html>. Running via `server.py` unlocks:
- **Automatic folder backups** in `data/` (`data/neplit[-username]-YYYY-MM-DD_HH-MM-SS.json` + rolling `data/progress.bak.json`) so moving or syncing the project folder preserves all settings, streaks, history, and custom texts.
- **Desktop PWA installation** (`manifest.json` + `sw.js`) in Chrome or Edge.

### Windows one-click helpers
- [`launch-neplit.vbs`](launch-neplit.vbs) — starts `server.py` silently in the background (cleaning up any stale server on port `8080`) and opens Neplit in a clean standalone Edge/Chrome `--app=` window.
- [`install-neplit.vbs`](install-neplit.vbs) — starts `server.py` and opens Neplit in a normal browser tab so Edge/Chrome shows the **Install app** prompt.

---

## Practice Modes

### 1. Classic
Monkeytype-style plain typing tests for both **Nepali** and **English**:
- **Difficulty tiers:** `1k`, `5k`, `10k`, and `25k` offline word pools (`js/words-default.js`).
- **Modifiers:** Toggle `@punct` (punctuation) and `#num` (numbers).
- **Durations:** `Off`, `15s`, `30s`, `1m`, or `2m`.
- **Result summary:** Net WPM, Raw WPM, Accuracy, Consistency, Backspaces, Keystrokes, and time, with `Enter` to start a new test.

### 2. Adaptive
Keybr-style progression powered by per-character EWMA speed and error tracking:
- **Key unlocking:** Starts with 9 starter keys and unlocks new characters in lexical-greedy order for Nepali (steps `9..68`, ensuring at least 30 real typable words at every step without forcing halant on lesson 1) and Keybr progression order for English.
- **Mastery threshold:** A key turns emerald (mastered) once its EWMA speed reaches **Target speed** (`20–80 WPM`, configurable in Settings) with `< 8%` error rate and at least 12 samples.
- **Confidence strip (`All keys`):** Tiles transition from muted grey (untouched) → red (weak) → teal/sage (progressing) → emerald (mastered), with tooltips showing WPM, accuracy, and confidence %.
- **Passage modes:** **2-Line Round** (finite block with round toast, unlock notices, and post-round weakest-item diagnostics) or **Endless** (continuous 3-line scrolling).
- **Focus drills:** Filter practice between **All Adaptive**, **संयुक्ताक्षर · Conjuncts** (words with halant `्` clusters), and **अङ्क तथा मिति · Numerals** (Nepali digits `०–९`, dates, years, and currency `रु`).

### 3. PSC Exam
Simulates Nepal Public Service Commission (Lok Sewa Aayog) IT practical typing exams:
- **Prose banks:** Continuous administrative passages in **Nepali** (105 sentences / 40 full passages) and **English** (40 official IT/administrative passages) from `js/exam.js`.
- **Presets:** `30s`, `1m`, `2m`, or `5m` countdown starting on the first keystroke.
- **Grading:** Gross WPM (`keystrokes / 5 / minutes`), Net WPM (`gross − errors / minutes`), error penalty, pass margin, backspaces, correct/wrong words, and a **PASS / FAIL** verdict against the **≥ 25 net WPM and ≥ 90% accuracy** benchmark.
- **Exam conditions:** Paste and `Delete` are disabled; toggle **Hints** (`Alt+H`) off to hide the virtual keyboard.

### 4. Custom
Practice your own passages with a full saved library:
- **Per-language library:** Save, title, search, and filter passages by Nepali or English, then switch quickly from the top bar.
- **Playback options:** Toggle **Loop passage** and **Shuffle words**, plus optional `Off` / `30s` / `1m` / `2m` / `5m` timers.
- **Keymap sanitization:** Automatically normalizes quotes/dashes/whitespace and strips characters unsupported by the active layout, reporting how many were dropped.

### 5. Paper
Blank exam-sheet typing that mirrors real paper-to-screen typing tests without live red/green inline distraction:
- **Reference sources:** Pick **PSC** (built-in Nepali/English PSC passages), **Custom** (saved or inline-pasted text), or **Free** (unconstrained blank sheet with optional post-completion grading).
- **Collapsible reference sheet:** View the reference passage above the typing canvas (`Copy ref` to read on another screen or print, or **Hide for blank sheet**).
- **Smooth scrolling canvas:** Displays live word, character, and backspace counts; supports **Virtual keyboard key hints** when Hints are enabled.
- **Submission & grading:** Press `Shift+Enter` or **Finish** (or wait for timer completion) to grade your typed text against the reference with a word-by-word diff (`typo → expected`, `skipped`, `extra`), Net/Gross WPM, Accuracy, Consistency, and `Copy typed`.
- **Resume / Continue:** If a passage wasn't finished when time ran out, press `Tab+Enter` (or **Continue**) to pick up seamlessly from your incomplete word while preserving your remaining or chosen continue timer; press `Enter` to start a new passage.

---

## Keyboard Layouts & Typing Behavior

- **Nepali Romanized (default):** Exact MPP Nepali Unicode Romanized keymap (`q` = ट/ठ, `k` = क/ख, `a` = ा/आ, `.` = `।`, `/` = ्). Holding Shift flips the on-screen keyboard to show upper-layer glyphs centrally.
- **Nepali Traditional:** LTK / `ne-trad-ttf` Unicode layout matching Preeti (`s` = क, `f` = ा, `g` = न; Shift for half-forms and ligatures).
- **English QWERTY:** Strict 1:1 physical letter mapping with isolated progress storage.
- **Typing behavior:**
  - **Monkeytype — Flow (default):** Marks wrong clusters in coral and advances; `Space` commits a word; `Backspace` edits back across words and unwinds keystroke/accuracy records.
  - **Keybr — Stop on Error:** Flashes the mistake and holds the caret until the correct key is pressed.
- **IME & Copy/Paste:** Supports Nepali IME composition (`compositionend` / `input`) and Devanagari paste outside Exam Mode.

---

## Insights, Themes & Workspace Controls

- **Insights (`Alt+I`):** Filter by layout (`All`, `English`, `Romanized`, `Traditional`) and range (`7 days`, `30 days`, `All`). Inspect speed trend charts, key heatmaps (**Speed**, **Accuracy**, **By finger**), character-type breakdowns, slowest bigram transitions, common mistakes, best time of day, PSC gross-vs-net history, PSC personal bests, and a 14-week activity grid. Launch one-click **Practice Weakest Keys**, **Drill Conjuncts**, or **Drill Numerals** sessions directly from Insights.
- **98 Themes (`Alt+T` / `Ctrl+Shift+P`):** Anchor popover with instant live preview on hover or `↑`/`↓` navigation, `Enter` to commit, `Esc` to revert, and automatic `meta[name="theme-color"]` synchronization for PWA title bars.
- **Custom Display & Audio:**
  - **Caret styles:** Underline (`_`), Line (`|`), Block (`▮`), Outline (`▯`), or `Off`.
  - **Space indicator:** `Off`, Middle dot (`·`), Open box (`␣`), or Underscore (`_`).
  - **Typing sounds (`Alt+M` / `Alt+Shift+S`):** Web Audio synthesizer with 5 profiles (`Click`, `Soft`, `Thock`, `Typewriter`, `Pop`), volume slider, and optional error tone.
  - **Movable & scalable UI:** Drag the unified workspace block or the virtual keyboard anywhere on screen (double-click handle or press `Home` to re-center). Resize the keyboard (`420–960 px`) via its bottom-right grip or mouse wheel, and zoom passage text (`18–36 px`) via Settings or mouse wheel.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Enter` | Activate passage / start next round or test from result cards |
| `Alt+H` | Toggle virtual keyboard hints |
| `Alt+I` | Toggle Insights & analytics modal |
| `Alt+S` | Toggle Settings popover |
| `Alt+M` | Toggle typing sound on/off |
| `Alt+Shift+S` | Toggle Sound profile settings |
| `Alt+T` / `Ctrl+Shift+P` | Open Theme picker (`Esc` closes & reverts preview) |
| `Shift+Enter` | Finish early in Paper mode |
| `Tab+Enter` | Continue from incomplete word in Paper mode |
| `Ctrl+Backspace` | Delete previous word in Paper mode |
| `Home` | Re-center focused workspace or keyboard drag handle |

---

## Word Corpus & Verification

- **`js/words.js`:** **2,283** Nepali words and phrases (everyday vocabulary, numerals/currency, administration, law, science, conjunct drills) plus **3,954** curated lowercase English words. All Nepali entries use the **70 shared characters** producible by both Romanized and Traditional layouts (excluding `ऐ`, `ऊ`, `ङ`, `ळ`, and ASCII punctuation; use `रु` and `।`).
- **`js/words-default.js`:** Offline Classic mode pools (`1k`, `5k`, `10k`, `25k`) for both English and Nepali.
- **`js/exam.js`:** **105** PSC exam sentences (1,314 words), **40** full Nepali PSC passages (3,086 words), and **40** full English PSC passages (3,255 words).

Run the built-in Node verification scripts from the repository root after editing word lists, layouts, or unlock order:

```bash
node tools/verify-corpus.js
node tools/verify-unlock.js
```

To regenerate the Nepali lexical-greedy unlock order or re-render PWA raster icons from `assets/icon.svg`:

```bash
node tools/gen-unlock-order.js
powershell -NoProfile -STA -File tools\make-icons.ps1
```

---

## Project Structure

```text
index.html                  Main app shell, boot theme sync, modals & workspace
styles.css                  Flat workspace, 98 themes, virtual keyboard, Paper & Insights UI
manifest.json               PWA manifest (standalone desktop window & icons)
sw.js                       Service worker (neplit-v42): network-first shell, cache-first fonts/icons
server.py                   Zero-dependency local HTTP server + /api/progress folder autosave
launch-neplit.vbs           Windows launcher: starts server.py and opens standalone app window
install-neplit.vbs          Windows helper: opens localhost:8080 in browser tab for PWA install
assets/
  icon.svg, icon.ico        Vector keycap mark & Windows icon
  icon-192.png, icon-512.png PWA icons rendered from icon.svg
  fonts/                    Bundled NotoSansDevanagari-{Regular,Medium,SemiBold}.woff2
js/
  layouts.js                Romanized (MPP), Traditional (LTK/Preeti) & English QWERTY keymaps
  words.js                  2,283 Nepali PSC words/phrases + 3,954 English adaptive words
  words-default.js          Classic mode 1k/5k/10k/25k offline pools (EN & NE)
  exam.js                   105 PSC sentences + 40 Nepali & 40 English PSC passages
  app.js                    State, EWMA engine, 5 modes, Paper grader, Insights, audio & UI
tools/
  verify-corpus.js          Verifies layout typeability, uniqueness & PSC corpus constraints
  verify-unlock.js          Verifies >= 30 typable words at every Nepali unlock step
  gen-unlock-order.js       Generates lexical-greedy Nepali unlock sequence
  make-icons.ps1            Renders 192/512 PNG icons from assets/icon.svg via WPF/DirectWrite
```
