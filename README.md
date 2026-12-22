# Neplit

A small, offline Nepali typing tutor in the spirit of keybr.com. Open
`index.html` directly — no server, build step or dependencies.

```
index.html      character strip, metrics, typing area, exam bar, keyboard
styles.css      flat Keybr-style workspace and keyboard, twenty-four themes
manifest.json   PWA manifest: standalone desktop window, icons, colours
sw.js           network-first service worker, neplit-v1 offline app shell
assets/icon.svg keycap favicon and header mark (ने)
assets/icon-192.png, assets/icon-512.png  PWA icons rendered from icon.svg
js/layouts.js   traditional (Preeti-compatible), MPP Romanized and English QWERTY key maps
js/words.js     ~1,450 PSC exam words and phrases, plus 420 English practice words
js/exam.js      60 PSC administrative sentences for Exam Mode
js/app.js       state, adaptive text, exam clock, input handling, persistence
tools/verify-corpus.js  checks both Nepali keymaps, the exam bank and the English list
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
  Traditional any time from the **Layout** block in the right rail.
- **English QWERTY** is a strict 1:1 physical letter map for English practice.
  Adaptive mode unlocks keys in a beginner-friendly order (`e n i t r l s a o u`
  first), with the same confidence tiles, next-key ring, WPM and accuracy as
  Nepali. English progress is stored separately, so it never overwrites the
  Devanagari confidence map.
- Conjunct clusters are decomposed into their real keystrokes and taught
  step by step: `क्ष` = क → ् → ष (`k`, `/`, `z`), `ज्ञ` = ज → ् → ञ
  (`j`, `/`, Shift+`y`), `त्र` = त → ् → र (`t`, `/`, `r`).
- Text is split with `Intl.Segmenter`, so a cluster such as `क्ष` or `न्द्रे`
  is typed and scored as one unit, key by key.
- A wrong key marks that cluster red and moves on, like keybr.
- Progress, settings and best scores live in `localStorage` under
  `nepali-typing-tutor-v1`. Unlocked-key confidence is kept per layout in
  `progress.romanized`, `progress.traditional` and `progress.english`, so
  English practice never overwrites Nepali progress (or the reverse). Profiles
  saved by an older build keep their single `chars` map, which is migrated
  into both Nepali layouts on load.
- The screen is deliberately quiet and follows keybr's hierarchy. The typing
  canvas (metrics, passage and keyboard) is one 820 px column centred exactly
  in the viewport (`margin: 0 auto` between `left: 0` and `right: 0`); the
  brand is pinned top-left and a compact 124 px rail is pinned to the top
  right (36 px from the top, 18 px from the edge), so the rail never pushes
  the column off-centre and never covers the keyboard. The rail holds
  **Adaptive / PSC Exam / Custom**, the quick **Layout** switch
  (Romanized / Traditional / English), the **Typing** behaviour switch
  (Monkeytype / Keybr) and **Hints / Settings / Theme** as plain borderless
  text rows — muted grey when inactive, bright and slightly bolder when
  active, with no fill, border or accent bar. **Theme** sits at the very
  bottom of the rail with its three-dot swatch tight against the label.
  There is no footer. Below 1024 px the rail folds back into a horizontal
  strip under the brand.
- The column starts at the top of the viewport (`padding: 36px 20px 28px`) with
  26 px between the metadata block, the passage and the keyboard, so nothing
  floats in a sea of empty space.
- Above the passage sits a compact, left-aligned label/value block:
  `Metrics: Speed 0 wpm · Accuracy 100% · Score 0`, then `All keys:` followed
  inline by the confidence tiles — the characters both keymaps can type,
  ordered by corpus frequency as compact 20 × 22 tiles (gap 3 px, uppercase
  badges in English practice) with a mastery progression: muted grey =
  untouched, red = weak, teal/sage = progressing, emerald = mastered, and the
  character being practised right now carries a light outline. Hovering a tile
  shows its per-key speed (WPM), accuracy and confidence %. `Current key:`
  shows the active tile with a quiet status hint (`Ready`, the layout name,
  or the mode).
- Like keybr, the passage starts blurred with a centred
  **“Click or press Enter to activate…”** button over it. Clicking the
  passage or pressing `Enter` focuses the drill, clears the blur and hides the
  button; typing any character does the same.
- Untyped characters are all muted (`--muted`). A character only turns bright
  ink as it is typed correctly, coral (`--err`) when typed wrongly, and the
  underline caret marks the one character still to type.
- Adaptive practice defaults to finite **2-Line Rounds** (about 16–22 words,
  persisted as `settings.passageMode`): finishing the two-line block records
  the round's speed, accuracy and score, updates the confidence tiles, shows
  a brief round summary pill, and immediately loads the next block. Switch to
  **Endless** in Settings for the older three-line scrolling passage.
- **Typing behaviour** (Settings or the rail, persisted as
  `settings.typingBehavior`) picks the strictness: **Monkeytype — Flow**
  (default) marks a wrong key in coral and advances, Space commits a word
  even with errors, and Backspace edits back across words; **Keybr — Stop on
  Error** flashes the wrong character and holds the caret there until the
  right key is pressed. Backspace works in Adaptive, PSC Exam and Custom
  alike, unwinding keystrokes, tile records and word results so the live
  accuracy/WPM always describe the text as it stands.
- Word spaces render as subtle middle dots (`being·balance·boulders`) in
  `--muted` (toggleable as **Show space dots** in Settings, persisted as
  `settings.showSpaceDots`), so boundaries stay crisp in every layout.
- The passage block is movable like the keyboard: drag its slim top handle
  to reposition it anywhere (clamped out of the right rail, persisted as
  `settings.passagePos`; double-click the handle or press `Home` to centre
  it again). Scrolling over the passage zooms the font 18–36 px around its
  midpoint, synced with the Settings slider. Clicking the passage itself
  still just focuses/activates typing.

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

`js/words.js` also exports `NT.ENGLISH_WORDS`: 420 curated lowercase English
words covering all 26 letters, including the rare `q`, `x`, `j` and `z` keys.
They are only used when the English QWERTY layout is active.

Run the guard after editing either list:

```
node tools/verify-corpus.js
```

It fails if any character cannot be produced by a keymap, if a word or exam
sentence cannot be fully decomposed into keystrokes, if entries are
duplicated, if fewer than 1,000 Nepali entries remain, if the exam bank is too
small or badly formatted, or if an English word is not lowercase `a-z` / not
typeable on the QWERTY map.

## PSC Exam Mode

Switch between **Adaptive** and **PSC Exam** in the right rail (or in Settings).
Exam mode streams continuous Lok Sewa Aayog–style administrative prose from
`js/exam.js` instead of the adaptive word drill: no letter unlocking, no
skipped clauses, just a steady run of official sentences. The PSC bank is
Nepali prose, so choosing the English layout leaves the exam and returns to
Adaptive practice.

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
- Delete, Enter-to-type and paste are disabled during the exam. Backspace
  edits like everywhere else — unwinding the keystroke, progress record and
  word result it removes — so the score always reflects the text as typed.
  A word counts as correct only when all of its clusters are typed correctly.
- **Show keyboard hints** in Settings (or **Hints** in the right rail) hides
  the on-screen keyboard and the next-key highlight for exam-hall conditions;
  the choice is remembered.

## Custom text

Pick **Custom** in the right rail (or Settings) to practise your own passage.
Paste text into the modal, choose whether the passage should loop, and press
**Start practice**. Before the text reaches the typing stage it is cleaned up:

- curly quotes become straight quotes, en/em dashes become `-`, and runs of
  whitespace or newlines collapse into single spaces;
- every remaining character is checked against the active keymap (Romanized,
  Traditional or English QWERTY); anything the layout cannot type, such as
  Devanagari in English mode or Latin in a Nepali layout, is removed, and a
  one-line note reports how many characters were dropped.

Live speed, accuracy and score are tracked as you type. When a non-looping
passage ends, a compact summary shows speed, accuracy, score and time with
**Retry** and **New text** actions; looping passages continue seamlessly.
The last custom passage is remembered in `localStorage`.

## Themes

Twenty-four eye-friendly themes live behind a Monkeytype-style command palette in
the right rail — the **Theme** item shows a small three-dot palette pill
(canvas, accent, text) for the active theme:

| Theme | Canvas | Mood |
| --- | --- | --- |
| **Keybr Dark** (default) | `#323437` | keybr's neutral charcoal, soft blue accent |
| **Keybr Light** | `#f0f0f0` | the classic light workspace, blue accent |
| **Warm Paper** | `#f3ede2` | sepia eye-care, amber accent |
| **Nordic Mist** | `#242933` | cool blue-grey dark, teal accent |
| **Olive Sage** | `#e8ede7` | low-glare green paper, forest accent |
| **Solar Dusk** | `#1c242b` | deep dusk blue, sky accent |
| **Serika Dark** | `#323437` | serika's charcoal, gold accent |
| **Serika Light** | `#e1e1e3` | serika's paper grey, deepened gold accent |
| **Dracula** | `#282a36` | purple, pink and cyan on charcoal |
| **Monokai** | `#272822` | monokai's olive-black, acid green |
| **Botanical** | `#425452` | deep botanical green, ice-blue accent |
| **Carbon** | `#313131` | carbon's warm grey, orange accent |
| **Gruvbox Dark** | `#282828` | retro warm palette, yellow accent |
| **Catppuccin Mocha** | `#1e1e2e` | pastel mauve and lavender |
| **Tokyo Night** | `#1a1b26` | tokyo's blue night, cornflower accent |
| **Keybr Classic Light** | `#ffffff` | paper white, calm blue accent |
| **Zen Garden** | `#1f2623` | deep moss slate, bamboo accent |
| **Matcha Mist** | `#252824` | warm stone, cream parchment, matcha leaf |
| **Twilight Ink** | `#1e212b` | calm dusk indigo, lotus lavender |
| **Sandstone Zen** | `#292521` | warm tatami sand, terracotta clay |
| **Obsidian** | `#111214` | true OLED charcoal, ice cyan |
| **Void Amber** | `#141316` | pitch slate, warm ash, amber glow |
| **Abyssal Blue** | `#121820` | deep ocean, electric sky |
| **Midnight Rose** | `#171318` | velvet noir, muted rose |

Every theme is contrast-checked: body text (`--ink`) clears 7:1 on its own
canvas, secondary text (`--muted`, `--faint`) clears 4.5:1 and the accent
clears the 3:1 non-text threshold, so the next-key ring and the confidence
tiles stay readable on both the light and the dark palettes. Where a source
palette would not clear the bar (Botanical's mid-green canvas, Serika Light's
gold on paper), the canvas or the accent is deepened by the smallest amount
that restores legibility.

Open the picker with the **Theme** item (the last row of the compact rail),
`Ctrl+Shift+P`, or `Esc` when no other dialog is open. It opens as a compact
popover anchored beside the Theme trigger at the bottom-right. The search
field filters all twenty-four themes as you type, and hovering a row (or moving
the mouse over it) previews that theme live on the page — just like
`↑`/`↓`, which also move the selection and live-preview it (the page and
the window title bar follow instantly). Clicking a row or pressing `Enter`
commits the previewed theme; `Esc` or clicking outside restores the theme
that was active when the picker opened. Switching themes crossfades surfaces
over 220 ms (typing highlights and pointer drags are guarded from the
transition). The selected row is a flat ink fill — no accent stripe, no
glowing ring — and the search field never paints a blue focus border.

Older theme ids (`classic`, `warm`, `slate`, `sage`, plus the short-lived
`nordic` and `matcha`) are migrated to the closest current theme on load, and
the theme is applied before first paint so switching never flashes. Nepali
text stays on a 1.9 line-height at every passage size so upper and lower
matras never clip.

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
- The on-screen keyboard is visual only. The next key is marked with a large
  circular accent ring (3 px border, up to 50 px diameter, no glow, never
  clipped by the keycap or row) centred over the target keycap rather than a
  flooded keycap, and the physical `F` and `J` keys carry subtle homing dots
  in every layout. The `caps` keycap carries an accent badge whenever
  CapsLock is on, and the **Key colors** setting (default on) toggles the
  subtle finger-zone keycap tints. In Romanized mode,
  holding Shift (or reaching a key that needs Shift) flips every keycap: the
  shifted glyph moves to the centre, the unshifted glyph drops to the
  bottom-right corner, and the QWERTY letter stays top-left.
- Drag the handle at the keyboard's bottom-right corner to resize it between
  420 and 960 px, or scroll the wheel over the keyboard (up grows, down
  shrinks in 20 px steps). Wheel zoom is anchored to the shell's visual
  centre — a centred keyboard stays centred (140 ms width transition, never
  during grip drags), and a dragged keyboard shifts by half the size delta so
  its centre does not move. Key height and legend sizes scale with the width.
  The chosen width is remembered in `localStorage` (`settings.keyboardWidth`).
  The shell is never rendered wider than the centred column, so it can never
  slide under the fixed rail.
  Keyboard focus on the handle plus Left/Right (or Home/End) nudges it too.
- **Font size** in Settings scales the passage between 18 and 36 px (default
  24 px desktop, 20 px on phones) and is stored as `settings.fontSize`;
  scrolling over the passage zooms it in 1 px steps around its midpoint.
  Every
  change invalidates the text-width probe and reflows the visible lines
  immediately, so no word overflows or is orphaned. The line-height stays 1.9.
- The keyboard can also be dragged anywhere on screen: hover its top edge to
  reveal the slim grip strip, then drag it (the cursor turns into a grab
  hand). The position is clamped to the viewport with an 8 px margin — also
  when the window is resized — and stored as `settings.keyboardPos`
  (`{ x, y }`). On desktop the clamp also stops 16 px short of the fixed right
  rail, so a dragged keyboard can never cover the options, and a saved
  position that overlaps the rail is pulled back on load. Double-click the
  strip (or press `Home`/`Enter` while it has focus) to drop the keyboard back
  into normal flow below the passage, which sets `keyboardPos` back to `null`.
- `Esc` opens the theme picker when nothing else is open; inside the picker
  `Esc` closes it and restores the theme that was active before the preview.
- Works from `file://` in any current Chromium, Firefox or Safari. Service
  worker registration and the manifest link are skipped there, so the console
  stays error-free.

## Key unlocking

- **Order:** English unlocks keys in Keybr's letter progression order (`e n i a r l t o s ...`, starting with 9 starter keys). Nepali (Romanized and Traditional) unlocks keys in a lexical-greedy order (`र त ा ब ज ि ल स म ...`, starting with 9 starter keys) so early rounds always have at least 30 real typable words without forcing halant (`्`) on lesson 1; signs and Nepali digits (`०–९`) unlock last.
- **Mastery:** A key counts as mastered (`isMastered`) once its EWMA speed reaches `targetWpm` with low error rate (`< 8%`) and at least 12 samples. Level 5 (green) on the `All keys` strip is reserved for mastered keys.
- **Storage:** Unlock progress is stored per layout in `state.unlock[layout]` (`{ n, last, extra }`) inside `localStorage` (`nepali-typing-tutor-v1`), separate from per-character EWMA stats in `state.progress`. `n` only increases, so raising `targetWpm` demotes tile colours for practice without re-locking discovered keys.
- **Adaptive-only:** New keys unlock only in Adaptive practice (at the end of a finite round, or every third completed line in endless mode). PSC Exam, Custom text, and targeted drill presets update per-key stats silently without altering `state.unlock`.
