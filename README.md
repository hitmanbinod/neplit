# Neplit

A small, offline Nepali typing tutor in the spirit of keybr.com. Open
`index.html` directly — no server, build step or dependencies.

```
index.html      character strip, metrics, typing area, exam bar, keyboard
styles.css      flat Keybr-style workspace and keyboard, six themes
manifest.json   PWA manifest: standalone desktop window, icons, colours
sw.js           network-first service worker, neplit-v1 offline app shell
assets/icon.svg keycap favicon and header mark (ने)
assets/icon-192.png, assets/icon-512.png  PWA icons rendered from icon.svg
js/layouts.js   traditional (Preeti-compatible) and MPP Romanized key maps
js/words.js     ~1,450 PSC exam words and phrases, grouped by topic
js/exam.js      60 PSC administrative sentences for Exam Mode
js/app.js       state, adaptive text, exam clock, input handling, persistence
tools/verify-corpus.js  checks the corpus and exam bank against both keymaps
tools/make-icons.ps1    re-renders the PNG icons from assets/icon.svg
```

## How it works

- **Traditional** follows the LTK / `ne-trad-ttf` Unicode layout, so letters
  match Preeti (`s` = क, `f` = ा, `g` = न, `g]kfn` = नेपाल). Shift produces
  half-forms and ligatures (`S` = क्, `I` = क्ष, `:` = स्).
- **Romanized** (the default) is the exact MPP Nepali Unicode Romanized
  keymap used in Nepal PSC practical exams and Sajilo Typing: one glyph per
  physical key, with a second layer on Shift (`q` = ट / ठ, `k` = क / ख,
  `a` = ा / आ). There is no phonetic transliteration. A clean profile starts
  on the Romanized home row (`ा` `स` `द` `उ` `ग` `ह` `ज` `क` `ल`); switch to
  Traditional any time from Settings → Keyboard layout.
- Conjunct clusters are decomposed into their real keystrokes and taught
  step by step: `क्ष` = क → ् → ष (`k`, `/`, `z`), `ज्ञ` = ज → ् → ञ
  (`j`, `/`, Shift+`y`), `त्र` = त → ् → र (`t`, `/`, `r`).
- Text is split with `Intl.Segmenter`, so a cluster such as `क्ष` or `न्द्रे`
  is typed and scored as one unit, key by key.
- A wrong key marks that cluster red and moves on, like keybr.
- Progress, settings and best scores live in `localStorage` under
  `nepali-typing-tutor-v1`.
- The screen is deliberately quiet: one centred metrics line
  (`Speed 0 wpm · Accuracy 100% · Score 0 · Current आ`) above the passage,
  then the **All keys** strip — the characters both keymaps can type, ordered
  by corpus frequency as compact 20 × 22 tiles: muted grey = untouched,
  amber = still learning, green = mastered, and the character being practised
  right now carries a light outline. The **Current** tile in the metrics line
  repeats that glyph next to the live target-speed status.

## Word corpus

`js/words.js` carries 1,453 entries aimed at Lok Sewa Aayog (PSC) candidates,
in 19 groups: everyday language, time, numerals and currency, family, health,
food and farming, nature, education, economy, administration and law,
science, transport, culture, abstract vocabulary, verbs, adjectives, places,
official phrases and conjunct drills (`क्ष`, `त्र`, `ज्ञ`, `श्र`, `द्व`,
`द्ध`, `द्य`).

Every entry uses only characters that **both** keymaps can produce, so the
same list is typeable in Traditional and Romanized mode. That shared set
excludes the independent vowels `ऐ` and `ऊ`, the letters `ङ` and `ळ`, and
ASCII punctuation. Write rupees as `रु` (not `रु.`) and end sentences with
the danda `।`; Romanized `.` produces `।` by design.

Run the guard after editing the list:

```
node tools/verify-corpus.js
```

It fails if any character cannot be produced by a keymap, if a word or exam
sentence cannot be fully decomposed into keystrokes, if entries are
duplicated, if fewer than 1,000 entries remain, or if the exam bank is too
small or badly formatted.

## PSC Exam Mode

Switch between **Adaptive** and **PSC Exam** in the top bar (or in Settings).
Exam mode streams continuous Lok Sewa Aayog–style administrative prose from
`js/exam.js` instead of the adaptive word drill: no letter unlocking, no
skipped clauses, just a steady run of official sentences.

- A large `05:00` countdown sits above the typing area. Pick 1, 2 or 5
  minutes with the presets next to it. The clock starts on the first
  keystroke and does not pause.
- At `00:00` the input locks and a result card appears with gross WPM
  (`keystrokes / 5 / minutes`), net WPM (`gross − errors / minutes`),
  accuracy, correct and wrong words, keystrokes, elapsed time, and a
  **PASS** / **FAIL** verdict. The benchmark is at least **25 net WPM** and
  **90% accuracy**, matching the Gazetted / Non-Gazetted IT practical exam.
- Closing the card leaves a **Result** button in the exam bar; **Try again**
  restarts the same duration, and **Adaptive practice** switches back.
- Backspace, Delete, Enter and paste are disabled during the exam so the
  score reflects typed keystrokes only. A word counts as correct only when
  all of its clusters are typed correctly.
- **Show keyboard hints** in Settings (or the keyboard icon in the top bar)
  hides the on-screen keyboard and the next-key highlight for exam-hall
  conditions; the choice is remembered.

## Custom text

Pick **Custom** in the top bar (or Settings) to practise your own passage.
Paste Nepali text into the modal, choose whether the passage should loop,
and press **Start practice**. Before the text reaches the typing stage it is
cleaned up:

- curly quotes become straight quotes, en/em dashes become `-`, and runs of
  whitespace or newlines collapse into single spaces;
- every remaining character is checked against the active keymap (Traditional
  or Romanized); anything the layout cannot type, such as Latin letters or
  ASCII digits, is removed, and a one-line note reports how many characters
  were dropped.

Live speed, accuracy and score are tracked as you type. When a non-looping
passage ends, a compact summary shows speed, accuracy, score and time with
**Retry** and **New text** actions; looping passages continue seamlessly.
The last custom passage is remembered in `localStorage`.

## Themes

Six eye-friendly themes live behind a Monkeytype-style command palette in
the top bar — the compact trigger shows the active theme name and a small
three-dot palette pill (canvas, accent, text):

| Theme | Canvas | Mood |
| --- | --- | --- |
| **Keybr Dark** (default) | `#323437` | keybr's neutral charcoal, soft blue accent |
| **Keybr Light** | `#f0f0f0` | the classic light workspace, blue accent |
| **Warm Paper** | `#f3ede2` | sepia eye-care, amber accent |
| **Nordic Mist** | `#242933` | cool blue-grey dark, teal accent |
| **Olive Sage** | `#e8ede7` | low-glare green paper, forest accent |
| **Solar Dusk** | `#1c242b` | deep dusk blue, sky accent |

Open the picker with the trigger button, `Ctrl+Shift+P`, or `Esc` when no
other dialog is open. The search field filters the six themes as you type,
`↑`/`↓` move the selection and live-preview the theme (the page and the
window title bar follow instantly), `Enter` commits, and `Esc` restores the
theme that was active when the picker opened. Clicking the backdrop closes it
the same way.

Older theme ids (`classic`, `warm`, `slate`, `sage`, plus the short-lived
`nordic` and `matcha`) are migrated to the closest current theme on load, and
the theme is applied before first paint so switching never flashes. Nepali
text stays on a 1.95 line-height in every theme so upper and lower matras
never clip.

## Install as a desktop app (PWA)

Neplit ships a `manifest.json` and a service worker, so Chrome and Edge can
install it as a standalone offline desktop window. Installation needs an
http(s) origin — browsers refuse it from `file://`, and service workers only
exist on `http://localhost`, `http://127.0.0.1` and `https://`. The app itself
still opens fine without a server; only the install and offline-shell extras
need one.

Serve the folder locally:

```
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8080/index.html> and install:

- **Chrome** — click the install icon at the right end of the address bar, or
  **⋮ → Cast, save and share → Install page as app…**. Older builds:
  **⋮ → More tools → Create shortcut…** with **Open as window** ticked.
- **Edge** — click the app icon in the address bar, or
  **⋮ → Apps → Install this site as an app**, then pin it to the taskbar or
  Start menu if you like.

The installed window opens without browser chrome (`display: standalone`) at
`./index.html`. Its title bar is painted with `meta[name="theme-color"]`,
which the boot script and the theme switcher keep on the active theme's
canvas, so `#323437`, `#f0f0f0`, `#f3ede2`, `#242933`, `#e8ede7` and
`#1c242b` all reach the desktop frame. Progress stays in `localStorage`, per
browser profile, exactly as in the browser tab.

### Offline behaviour

`sw.js` installs the `neplit-v1` cache, precaches `./`, `./index.html`,
`./styles.css`, `./manifest.json`, the four app scripts and the three icons,
then calls `skipWaiting()` + `clients.claim()` so the worker takes charge
immediately. On `activate` it deletes every other cache name. No local font
files ship with the app, so none are precached; Devanagari text comes from the
operating system fonts (Noto Sans Devanagari / Nirmala UI / Mangal).

Every `GET` to the app's own origin is network-first: the worker fetches the
live file, and when it comes back as a clean `200 basic` response it refreshes
the cached copy and serves it. So after editing `index.html`, `styles.css` or a
script, a normal reload while the server runs shows the new version — no
`CACHE_NAME` bump needed. Only when the network fails (server stopped, machine
offline) does it fall back to `caches.match()`, with `./index.html` as the
fallback for navigation requests. Cross-origin requests and non-GETs are never
intercepted.

To prove it: load the app once with the server running, stop the server, then
reload (or relaunch the installed app). It still boots, types and scores.

### Updates

1. Edit files and reload in the tab. Network-first serves the edit straight
   away while the server is running.
2. If the installed window is already open, close and relaunch it to pick up a
   new worker or shell. Stale shell while the server is up? One hard reload
   (`Ctrl+Shift+R`), or **DevTools → Application → Service Workers → Update**;
   **Unregister** is the clean-slate option.
3. Bump `CACHE_NAME` (`neplit-v1` → `neplit-v2`) only when the precache list
   changes or you deliberately want to drop everything cached. The new worker
   takes over at once thanks to `skipWaiting()` and `clients.claim()`.
4. Regenerate the raster icons whenever the mark changes:

   ```
   powershell -NoProfile -STA -File tools\make-icons.ps1
   ```

   It parses `assets/icon.svg` (keycap rect, colours, `ने` glyph, font list)
   and re-renders `assets/icon-192.png` and `assets/icon-512.png` with the same
   geometry, using WPF/DirectWrite for correct Devanagari shaping. No
   ImageMagick, Inkscape or network access needed.

The manifest `<link>` is attached by the boot script on http(s) only, so
opening `index.html` from `file://` stays console-clean; there the app simply
runs without a service worker.

## Notes

- Nepali IME input is supported (`compositionend` / `input`); pasting
  Devanagari text advances through the matching clusters (paste is blocked in
  Exam Mode).
- The on-screen keyboard is visual only. The next key is marked with a
  circular accent ring rather than a flooded keycap. In Romanized mode,
  holding Shift (or reaching a key that needs Shift) flips every keycap: the
  shifted glyph moves to the centre, the unshifted glyph drops to the
  bottom-right corner, and the QWERTY letter stays top-left.
- Drag the handle at the keyboard's bottom-right corner to resize it between
  480 and 960 px; key height and legend sizes scale with the width. The chosen
  width is remembered in `localStorage` (`settings.keyboardWidth`). Keyboard
  focus on the handle plus Left/Right (or Home/End) nudges it too.
- The keyboard can also be dragged anywhere on screen: hover its top edge to
  reveal the slim grip strip, then drag it (the cursor turns into a grab
  hand). The position is clamped to the viewport with an 8 px margin — also
  when the window is resized — and stored as `settings.keyboardPos`
  (`{ x, y }`). Double-click the strip (or press `Home`/`Enter` while it has
  focus) to drop the keyboard back into normal flow below the passage, which
  sets `keyboardPos` back to `null`.
- `Esc` opens the theme picker when nothing else is open; inside the picker
  `Esc` closes it and restores the theme that was active before the preview.
- Works from `file://` in any current Chromium, Firefox or Safari. Service
  worker registration and the manifest link are skipped there, so the console
  stays error-free.
