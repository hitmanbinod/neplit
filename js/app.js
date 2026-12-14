/* ==========================================================================
   Neplit - Nepali typing tutor, application logic
   Plain script (no modules) so it runs from file:// with no build step.
   ========================================================================== */
(function () {
  'use strict';

  var NT = window.NT;
  if (!NT || !NT.splitGraphemes) return;

  /* ---------------------------------------------------------------- config */

  var STORE_KEY = 'nepali-typing-tutor-v1';
  var DEAD_ZONE = 6000; /* ms of idle after which a fresh speed burst starts */
  var PAUSE = 250;      /* metrics refresh interval */
  var EXAM_PASS_NET = 25;   /* net WPM benchmark */
  var EXAM_PASS_ACC = 90;   /* accuracy benchmark, percent */

  /* Six eye-friendly themes. Legacy ids keep working and are migrated to the
     closest current theme on load. keybr-dark is the default. */
  var THEMES = ['keybr-dark', 'keybr-light', 'warm-paper', 'nordic-mist',
    'olive-sage', 'solar-dusk'];
  var LEGACY_THEMES = {
    classic: 'keybr-light',
    warm: 'warm-paper',
    slate: 'keybr-dark',
    sage: 'olive-sage',
    nordic: 'keybr-dark',
    matcha: 'olive-sage'
  };

  function normalizeTheme(value) {
    if (LEGACY_THEMES[value]) return LEGACY_THEMES[value];
    return THEMES.indexOf(value) === -1 ? 'keybr-dark' : value;
  }

  /* Display names and the three colours shown in the palette pill. */
  var THEME_META = {
    'keybr-dark': { name: 'Keybr Dark', bg: '#323437', accent: '#60a5fa', ink: '#d1d0c5' },
    'keybr-light': { name: 'Keybr Light', bg: '#f0f0f0', accent: '#2563eb', ink: '#2c2e31' },
    'warm-paper': { name: 'Warm Paper', bg: '#f3ede2', accent: '#b45309', ink: '#332b22' },
    'nordic-mist': { name: 'Nordic Mist', bg: '#242933', accent: '#88c0d0', ink: '#d8dee9' },
    'olive-sage': { name: 'Olive Sage', bg: '#e8ede7', accent: '#2e7d47', ink: '#222d24' },
    'solar-dusk': { name: 'Solar Dusk', bg: '#1c242b', accent: '#38bdf8', ink: '#cbd5e1' }
  };

  /* Canvas colour per theme, mirrored from styles.css. Feeds
     meta[name="theme-color"] so the desktop PWA title bar matches the app. */
  var THEME_BG = {
    'keybr-dark': '#323437',
    'keybr-light': '#f0f0f0',
    'warm-paper': '#f3ede2',
    'nordic-mist': '#242933',
    'olive-sage': '#e8ede7',
    'solar-dusk': '#1c242b'
  };

  function syncThemeColor(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    meta.setAttribute('content', THEME_BG[theme] || THEME_BG['keybr-dark']);
  }

  var el = {};
  ['charStrip', 'settingsBtn', 'settingsPop', 'closeSettings', 'targetWpm',
   'targetWpmValue', 'layoutSeg', 'layoutNote', 'newTextBtn', 'resetBtn',
   'textWindow', 'typingArea', 'capture', 'startHint', 'keyboard',
   'kbShell', 'kbGrip', 'kbDrag', 'currentKeyTile',
   'kbLayoutLabel', 'kbSuffix', 'wpmValue', 'accValue', 'scoreValue',
   'scoreLabel', 'scoreUnit', 'savedDot', 'saveLabel',
   'modeSwitch', 'settingsModeSeg', 'modeNote', 'targetField',
   'speedStat', 'accStat', 'scoreStat', 'currentStat',
   'themeBtn', 'themeModal', 'themeSearch', 'themeList',
   'themeTriggerName', 'themeTriggerPill',
   'examBar', 'examClock', 'examStatus', 'examPresets', 'examResultBtn',
   'examDurationField', 'examDurationSeg', 'hintsBtn', 'hintsToggle',
   'examModal', 'examClose', 'examRetry', 'examAdaptive', 'examNet', 'examBadge',
   'examGross', 'examAcc', 'examWords', 'examWrong', 'examKeys', 'examTime',
   'examBest', 'examMeta',
   'customBar', 'customStatus', 'customPasteBtn', 'customModal', 'customClose',
   'customTextarea', 'customNote', 'customLoopToggle', 'customStart',
   'customDoneModal', 'customDoneWpm', 'customDoneAccuracy', 'customDoneScore',
   'customDoneTime', 'customRetry', 'customNewText'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  /* ---------------------------------------------------------------- state */

  function defaults() {
    return {
      v: 1,
      settings: {
        layout: 'romanized', targetWpm: 40,
        mode: 'adaptive', hints: true, examMinutes: 5, theme: 'keybr-dark',
        customText: '', customLoop: false, keyboardWidth: 680, keyboardPos: null
      },
      chars: {},
      best: { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0 },
      totals: { keys: 0, correct: 0, wrong: 0 }
    };
  }

  function loadState() {
    var s = defaults();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return s;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return s;

      if (saved.settings) {
        if (saved.settings.layout === 'romanized' ||
            saved.settings.layout === 'traditional') {
          s.settings.layout = saved.settings.layout;
        }
        var tw = Number(saved.settings.targetWpm);
        if (tw >= 15 && tw <= 60) s.settings.targetWpm = tw;
        if (saved.settings.mode === 'psc' || saved.settings.mode === 'adaptive' ||
            saved.settings.mode === 'custom') {
          s.settings.mode = saved.settings.mode;
        }
        if (typeof saved.settings.customText === 'string') {
          s.settings.customText = saved.settings.customText.slice(0, 20000);
        }
        if (typeof saved.settings.customLoop === 'boolean') {
          s.settings.customLoop = saved.settings.customLoop;
        }
        if (s.settings.mode === 'custom' && !s.settings.customText) {
          s.settings.mode = 'adaptive';
        }
        if (typeof saved.settings.hints === 'boolean') {
          s.settings.hints = saved.settings.hints;
        }
        var em = Number(saved.settings.examMinutes);
        if (em === 1 || em === 2 || em === 5) s.settings.examMinutes = em;
        if (saved.settings.theme != null) {
          s.settings.theme = normalizeTheme(saved.settings.theme);
        }
        var kw = Number(saved.settings.keyboardWidth);
        if (isFinite(kw) && kw > 0) {
          s.settings.keyboardWidth = Math.max(480, Math.min(960, kw));
        }
        /* keyboardPos is null while the keyboard sits in normal document flow. */
        var kp = saved.settings.keyboardPos;
        if (kp && typeof kp === 'object') {
          var kx = Number(kp.x), ky = Number(kp.y);
          if (isFinite(kx) && isFinite(ky)) {
            s.settings.keyboardPos = { x: Math.round(kx), y: Math.round(ky) };
          }
        }
      }

      if (saved.chars && typeof saved.chars === 'object') {
        Object.keys(saved.chars).forEach(function (ch) {
          var st = saved.chars[ch];
          if (!st) return;
          var h = Number(st.h), m = Number(st.m);
          if (isFinite(h) && isFinite(m) && h >= 0 && m >= 0) {
            s.chars[ch] = { h: h | 0, m: m | 0 };
          }
        });
      }

      if (saved.best) {
        ['wpm', 'accuracy', 'score', 'examNet', 'examAcc'].forEach(function (k) {
          var v = Number(saved.best[k]);
          if (isFinite(v) && v >= 0) s.best[k] = v;
        });
      }

      if (saved.totals) {
        ['keys', 'correct', 'wrong'].forEach(function (k) {
          var v = Number(saved.totals[k]);
          if (isFinite(v) && v >= 0) s.totals[k] = v | 0;
        });
      }
    } catch (e) { /* corrupt or unavailable storage — start fresh */ }
    return s;
  }

  var state = loadState();
  var session = null;
  var keyEls = {};
  var shiftHeld = false;
  var stripCells = {};
  var stripQueued = false;
  var saveTimer = null;

  /* Exam mode runtime. `exam` is the clock/result state; `examSource` streams
     sentence words into the normal line builder. */
  var exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
  var examSource = null;
  var PSC_FALLBACK = ['नेपाल सरकारले बजेट विनियोजन गरेको छ।'];

  /* Custom passage runtime: sanitized words stream into the normal line
     builder, `index` walks them, and `final` marks the passage's last
     cluster so completion can be detected without touching scoring. */
  var custom = {
    raw: '', words: [], index: 0, loop: false, removed: 0,
    finished: false, active: false
  };

  function isExam() {
    return state.settings.mode === 'psc';
  }

  function isCustom() {
    return state.settings.mode === 'custom';
  }

  function examDurationMs() {
    return (state.settings.examMinutes || 5) * 60000;
  }

  /* ------------------------------------------------------------- character */
  /* Frequency order: most used Nepali characters first.                   */

  var CHAR_LIST = (function () {
    var freq = {};
    NT.WORDS.forEach(function (word) {
      Array.from(NT.normalize(word)).forEach(function (ch) {
        if (/[\u0900-\u097F]/.test(ch)) freq[ch] = (freq[ch] || 0) + 1;
      });
    });

    var set = {};
    /* Only characters that BOTH layouts can produce, so the strip shows
       exactly the keys the shared corpus can use - and stays on two rows. */
    var trad = {}, roman = {};
    NT.TRAD_ENTRIES.forEach(function (entry) {
      Array.from(entry.out).forEach(function (ch) {
        if (/[\u0900-\u097F]/.test(ch)) trad[ch] = true;
      });
    });
    Object.keys(NT.ROMAN_OUTPUT).forEach(function (key) {
      Array.from(NT.ROMAN_OUTPUT[key]).forEach(function (ch) {
        if (/[\u0900-\u097F]/.test(ch)) roman[ch] = true;
      });
    });
    Object.keys(trad).forEach(function (ch) { if (roman[ch]) set[ch] = true; });

    return Object.keys(set).sort(function (a, b) {
      var d = (freq[b] || 0) - (freq[a] || 0);
      if (d) return d;
      var ia = NT.ALPHABET.indexOf(a), ib = NT.ALPHABET.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
  })();

  /* Confidence: accuracy tempered by how much practice a character has had. */
  function confidence(ch) {
    var st = state.chars[ch];
    if (!st) return 0;
    var n = st.h + st.m;
    if (!n) return 0;
    return (st.h / n) * Math.min(1, n / 6);
  }

  function charLevel(ch) {
    var c = confidence(ch);
    if (!state.chars[ch] || (state.chars[ch].h + state.chars[ch].m) === 0) {
      return { cls: 'locked', value: 0 };
    }
    if (c < 0.8) return { cls: 'learn', value: c };
    return { cls: 'master', value: c };
  }

  /* ------------------------------------------------------------ word picker */

  function wordWeight(word) {
    var weight = 1;
    var seen = {};
    Array.from(NT.normalize(word)).forEach(function (ch) {
      if (seen[ch]) return;
      seen[ch] = true;
      if (!/[\u0900-\u097F]/.test(ch)) return;
      var c = confidence(ch);
      weight += (1 - c) * (1 - c) * 4;
      if (!state.chars[ch]) weight += 3;           /* never practised */
      else if (c < 0.45) weight += 2;              /* struggling */
    });
    if (word.length >= 9) weight *= 0.7;           /* keep lines moving */
    return weight;
  }

  function pickWord(avoid) {
    var words = NT.WORDS;
    var total = 0, i, w;
    var weights = new Array(words.length);
    for (i = 0; i < words.length; i++) {
      w = words[i];
      weights[i] = (w === avoid) ? 0 : wordWeight(w);
      total += weights[i];
    }
    if (total <= 0) return words[(Math.random() * words.length) | 0];

    var r = Math.random() * total;
    for (i = 0; i < words.length; i++) {
      r -= weights[i];
      if (r <= 0) return words[i];
    }
    return words[words.length - 1];
  }

  /* ------------------------------------------------------------- measuring */
  /* Widths are measured on a hidden DOM node, not on a canvas: canvas
     measureText can under-report shaped Devanagari and push a line past the
     column edge, which made long words wrap. Results are cached per word
     (the corpus repeats a lot) and the cache is dropped when the font size
     changes on resize. */

  var measureCtx = null;
  var measureNode = null;
  var measureCache = {};

  function measure(text) {
    if (!text) return 0;
    if (measureCache[text] != null) return measureCache[text];

    var width = 0;
    try {
      if (!measureNode) {
        measureNode = document.createElement('span');
        measureNode.style.cssText = 'position:absolute;left:-9999px;top:0;' +
          'white-space:pre;visibility:hidden;pointer-events:none;';
        document.body.appendChild(measureNode);
      }
      var cs = window.getComputedStyle(el.textWindow);
      measureNode.style.fontStyle = cs.fontStyle;
      measureNode.style.fontWeight = cs.fontWeight;
      measureNode.style.fontSize = cs.fontSize;
      measureNode.style.fontFamily = cs.fontFamily;
      measureNode.style.letterSpacing = cs.letterSpacing;
      measureNode.textContent = text;
      width = measureNode.getBoundingClientRect().width;
    } catch (e) { width = 0; }

    if (!width) {
      /* Canvas fallback for the rare case where the probe is unavailable. */
      if (!measureCtx) {
        try { measureCtx = document.createElement('canvas').getContext('2d'); }
        catch (e) { measureCtx = null; }
      }
      if (measureCtx) {
        try {
          var cs2 = window.getComputedStyle(el.textWindow);
          measureCtx.font = cs2.font || (cs2.fontStyle + ' ' + cs2.fontWeight + ' ' +
            cs2.fontSize + ' ' + cs2.fontFamily);
          width = measureCtx.measureText(text).width;
        } catch (e) { width = text.length * 16; }
      } else {
        width = text.length * 16;
      }
    }

    measureCache[text] = width;
    return width;
  }

  function clearMeasureCache() {
    measureCache = {};
  }

  function lineBudget() {
    var w = el.textWindow.clientWidth || 620;
    /* Keep 24px of slack so a shaped Devanagari word can never be pushed onto
       an extra wrapped row when the viewport (fullscreen) changes. */
    return Math.max(200, w - 24);
  }

  /* --------------------------------------------------------- line building */

  function clustersFromWords(words) {
    var out = [];
    words.forEach(function (word, wi) {
      var wordId = null;
      if (session) {
        wordId = session.nextWordId++;
        session.words[wordId] = { error: false, counted: false };
      }
      if (wi) out.push(makeCluster(' '));
      NT.splitGraphemes(word).forEach(function (grapheme) {
        out.push(makeCluster(grapheme, wordId));
      });
    });
    return out;
  }

  function makeCluster(text, wordId) {
    return {
      text: text, consumed: 0, done: false, error: false,
      wordId: wordId == null ? null : wordId
    };
  }

  /* ------------------------------------------------------------ exam source */

  function shuffled(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
    }
    return copy;
  }

  function freshExamSource() {
    var sentences = (NT.PSC_SENTENCES && NT.PSC_SENTENCES.length)
      ? NT.PSC_SENTENCES : PSC_FALLBACK;
    examSource = { pool: shuffled(sentences), words: [] };
    return examSource;
  }

  function nextExamWord() {
    if (!examSource) freshExamSource();
    var guard = 0;
    while (!examSource.words.length && guard++ < 20) {
      if (!examSource.pool.length) {
        var sentences = (NT.PSC_SENTENCES && NT.PSC_SENTENCES.length)
          ? NT.PSC_SENTENCES : PSC_FALLBACK;
        examSource.pool = shuffled(sentences);
      }
      var sentence = examSource.pool.shift();
      examSource.words = String(sentence).split(/\s+/).filter(Boolean);
    }
    return examSource.words.shift() || '';
  }

  function makeExamLine() {
    var budget = lineBudget();
    var words = [];
    var width = 0;
    var guard = 0;

    while (width < budget && guard++ < 80) {
      var word = nextExamWord();
      if (!word) break;
      var add = measure((words.length ? ' ' : '') + word);
      if (words.length && width + add > budget) {
        examSource.words.unshift(word); /* belongs on the next line */
        break;
      }
      words.push(word);
      width += add;
    }
    if (!words.length) words.push(nextExamWord() || 'नेपाल');
    return clustersFromWords(words);
  }

  /* ---------------------------------------------------------- custom source */

  var typeableCache = {};

  /* Every character the active layout can actually produce. */
  function typeableSet(layout) {
    if (typeableCache[layout]) return typeableCache[layout];
    var set = {};
    function add(text) {
      Array.from(text || '').forEach(function (ch) { set[ch] = true; });
    }
    if (layout === 'romanized') {
      Object.keys(NT.ROMAN_OUTPUT).forEach(function (k) { add(NT.ROMAN_OUTPUT[k]); });
    } else {
      NT.TRAD_ENTRIES.forEach(function (entry) { add(entry.out); });
      Object.keys(NT.TRADITIONAL).forEach(function (k) {
        var out = NT.TRADITIONAL[k];
        if (out && out.length === 1 && /[\x20-\x7E]/.test(out)) add(out);
      });
    }
    set[' '] = true;
    typeableCache[layout] = set;
    return set;
  }

  /* Walk a grapheme exactly like the engine will: each key output must be a
     prefix of what is left. Guarantees the cluster is 100% typeable. */
  function typeableCluster(text, layout) {
    var remaining = text;
    var guard = 0;
    while (remaining && guard++ < 40) {
      var out = null;
      if (layout === 'romanized') {
        var loc = NT.bestRomanKeyFor(remaining);
        out = loc ? loc.out : null;
      } else {
        var entry = NT.bestTradKeyFor(remaining);
        out = entry ? entry.out : null;
      }
      if (!out || remaining.indexOf(out) !== 0) return false;
      remaining = remaining.slice(out.length);
    }
    return !remaining;
  }

  /* Article-friendly cleanup: straight punctuation, single spaces, and only
     characters the active layout can type. */
  function sanitizeCustom(raw) {
    var layout = state.settings.layout;
    var s = String(raw == null ? '' : raw);
    s = s.replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
      .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/\u2026/g, '...')
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');
    s = NT.normalize(s);
    s = s.replace(/\s+/g, ' ').trim();

    var allowed = typeableSet(layout);
    var removed = 0;
    var kept = '';
    Array.from(s).forEach(function (ch) {
      if (allowed[ch]) kept += ch;
      else removed++;
    });
    kept = kept.replace(/\s+/g, ' ').trim();

    var out = '';
    NT.splitGraphemes(kept).forEach(function (g) {
      if (typeableCluster(g, layout)) out += g;
      else removed += Array.from(g).length;
    });

    return { text: out.replace(/\s+/g, ' ').trim(), removed: removed };
  }

  function nextCustomWord() {
    if (!custom.words.length) return '';
    if (custom.index >= custom.words.length) {
      if (!custom.loop) return '';
      custom.index = 0;
    }
    return custom.words[custom.index++];
  }

  function makeCustomLine() {
    var budget = lineBudget();
    var words = [];
    var width = 0;
    var guard = 0;

    while (width < budget && guard++ < 120) {
      var word = nextCustomWord();
      if (!word) break;
      var add = measure((words.length ? ' ' : '') + word);
      if (words.length && width + add > budget) {
        custom.index--; /* belongs on the next line */
        break;
      }
      words.push(word);
      width += add;
    }

    var clusters = clustersFromWords(words);
    if (clusters.length && !custom.loop &&
        custom.index >= custom.words.length) {
      clusters[clusters.length - 1].final = true;
    }
    return clusters;
  }

  function makeLine() {
    if (isExam()) return makeExamLine();
    if (isCustom()) return makeCustomLine();

    var budget = lineBudget();
    var words = [];
    var width = 0;
    var last = session ? session.lastWord : '';
    var guard = 0;

    while (width < budget && guard++ < 240) {
      var word = pickWord(last);
      var add = measure((words.length ? ' ' : '') + word);
      if (words.length && width + add > budget) break;
      words.push(word);
      width += add;
      last = word;
    }
    if (!words.length) words.push(pickWord(''));
    if (session) session.lastWord = words[words.length - 1];
    return clustersFromWords(words);
  }

  function currentLine() {
    return session ? session.lines[session.activeLine || 0] : null;
  }
  function currentCluster() {
    var line = currentLine();
    return line ? line[session.clusterIndex] || null : null;
  }

  /* ------------------------------------------------------------- rendering */

  function renderLines() {
    var active = session.activeLine || 0;
    var frag = document.createDocumentFragment();
    session.lines.forEach(function (line, li) {
      var row = document.createElement('div');
      row.className = 'line ' + (li < active ? 'prev' : li === active ? 'current' : 'next');
      line.forEach(function (cl, ci) {
        var span = document.createElement('span');
        span.className = 'g';
        if (cl.text === ' ') span.classList.add('space');
        if (cl.done) span.classList.add('done');
        if (cl.error) span.classList.add('error');
        if (li === active && ci === session.clusterIndex) span.classList.add('current');
        span.textContent = cl.text;
        row.appendChild(span);
      });
      frag.appendChild(row);
    });
    el.textWindow.textContent = '';
    el.textWindow.appendChild(frag);
    updateCurrentKey();
  }

  /* -------------------------------------------------------- passage reflow */
  /* Window resizes and fullscreen switches can change the passage width after
     the three lines were built. Rebuild them from the word under the caret,
     reusing the live cluster objects so typed state and session stats stay
     intact. */

  function currentWordStart(line, ci) {
    if (!line || !line.length) return 0;
    var idx = Math.max(0, Math.min(ci, line.length - 1));
    /* On a space, keep the word before it so the caret stays in the gap. */
    if (line[idx].text === ' ' && idx > 0) idx--;
    var id = line[idx].wordId;
    if (id == null) return idx;
    while (idx > 0 && line[idx - 1].wordId === id) idx--;
    return idx;
  }

  /* Group clusters into word chunks, each carrying its trailing separator. */
  function wordChunks(clusters) {
    var chunks = [];
    var current = null;
    clusters.forEach(function (cl) {
      var isSpace = cl.text === ' ' && cl.wordId == null;
      if (!current) current = { clusters: [], text: '' };
      current.clusters.push(cl);
      current.text += cl.text;
      if (isSpace) {
        chunks.push(current);
        current = null;
      }
    });
    if (current) chunks.push(current);
    return chunks;
  }

  function reflowLines() {
    if (!session || !session.lines.length) return;
    var active = session.activeLine || 0;
    if (active >= session.lines.length) active = session.activeLine = 0;
    var line = session.lines[active];
    if (!line) return;

    var start = currentWordStart(line, session.clusterIndex);
    var gathered = line.slice(start);
    for (var i = active + 1; i < session.lines.length; i++) {
      gathered = gathered.concat(session.lines[i]);
    }

    var budget = lineBudget();
    var rebuilt = [];
    var cur = [];
    var width = 0;

    wordChunks(gathered).forEach(function (chunk) {
      var add = measure(chunk.text);
      if (cur.length && width + add > budget) {
        /* Chunks carry their trailing separator, so a word that does not fit
           moves to the next line with all of its clusters intact. */
        rebuilt.push(cur);
        cur = [];
        width = 0;
      }
      cur = cur.concat(chunk.clusters);
      width += add;
    });
    if (cur.length) rebuilt.push(cur);

    session.lines = session.lines.slice(0, active).concat(rebuilt);
    session.clusterIndex = Math.max(0, session.clusterIndex - start);
    while (session.lines.length < 3) session.lines.push(makeLine());

    renderLines();
    updateHints();
  }

  /* The code point the next keystroke completes. Shown as a live tile in the
     metadata block next to the target-speed status, and mirrored by the
     outlined tile in the All-keys strip and the ringed key on the keyboard. */
  function updateCurrentKey() {
    if (!el.currentKeyTile) return;
    var cl = currentCluster();
    var glyph = '';
    if (cl) {
      glyph = cl.text === ' ' ? '·' : activeChar();
      el.currentKeyTile.title = cl.text;
    } else {
      el.currentKeyTile.title = '';
    }
    el.currentKeyTile.textContent = glyph || '·';
    el.currentKeyTile.classList.toggle('empty', !glyph);
  }

  /* ---------------------------------------------------------------- stats */

  function recordChars(cluster, ok) {
    var seen = {};
    Array.from(NT.normalize(cluster.text)).forEach(function (ch) {
      if (!/[\u0900-\u097F]/.test(ch) || seen[ch]) return;
      seen[ch] = true;
      var st = state.chars[ch];
      if (!st) st = state.chars[ch] = { h: 0, m: 0 };
      if (ok) st.h++; else st.m++;
    });
  }

  function countKey(ok) {
    state.totals.keys++;
    if (ok) { state.totals.correct++; session.correctKeys++; }
    else { state.totals.wrong++; session.wrongKeys++; }
  }

  function completeCluster(cl) {
    cl.done = true;
    cl.error = false;
    recordChars(cl, true);
    noteWordResult(cl, true);
    var last = cl.final === true;
    advance();
    if (last) finishCustom();
  }

  function failCluster(cl) {
    cl.done = true;
    cl.error = true;
    recordChars(cl, false);
    noteWordResult(cl, false);
    var last = cl.final === true;
    advance();
    if (last) finishCustom();
  }

  /* A word ends when the next cluster belongs to a different word (a space
     has no word id). Exam results count completed words only. */
  function noteWordResult(cl, ok) {
    if (!session || cl.wordId == null) return;
    var w = session.words[cl.wordId];
    if (!w) w = session.words[cl.wordId] = { error: false, counted: false };
    if (!ok) w.error = true;

    var line = currentLine();
    var next = line ? line[session.clusterIndex + 1] : null;
    if (next && next.wordId === cl.wordId) return;
    if (w.counted) return;
    w.counted = true;
    if (w.error) session.wordsWrong++;
    else session.wordsCorrect++;
  }

  function advance() {
    session.clusterIndex++;
    var line = currentLine();
    if (line && session.clusterIndex >= line.length) {
      if ((session.activeLine || 0) === 0) {
        /* Line 1 is done: it stays as the muted top row and Line 2 becomes
           active in the middle. */
        session.activeLine = 1;
      } else {
        /* Line 2 is done: scroll Line 1 out, the finished line becomes the
           muted top row and the next line takes the active slot. */
        session.lines.shift();
      }
      session.clusterIndex = 0;
      while (session.lines.length < 3) session.lines.push(makeLine());
    }
    renderLines();
    updateHints();
    updateMetrics();
    refreshStripSoon();
    scheduleSave();
  }

  /* --------------------------------------------------------------- metrics */

  function elapsedMs() {
    if (isExam()) {
      if (!exam.started) return 0;
      return Math.min(examDurationMs(),
        Math.max(0, performance.now() - exam.startTime));
    }
    if (!session || !session.started) return 0;
    return Math.max(0, session.lastActivity - session.startTime);
  }

  function examStats(ms) {
    var minutes = Math.max(ms / 60000, 1 / 60000);
    var keys = session.correctKeys + session.wrongKeys;
    var gross = (keys / 5) / minutes;
    var net = Math.max(0, gross - session.wrongKeys / minutes);
    var accuracy = keys > 0 ? session.correctKeys / keys : 1;
    return {
      minutes: minutes, keys: keys, errors: session.wrongKeys,
      gross: gross, net: net, accuracy: accuracy
    };
  }

  function liveStats() {
    var ms = elapsedMs();
    if (isExam()) {
      var es = examStats(ms);
      /* Ignore the first moments so a lucky fast start can't show 400 WPM. */
      var net = ms > 1500 ? es.net : 0;
      var score = Math.round(Math.min(9999,
        (net * es.accuracy * es.accuracy / EXAM_PASS_NET) * 100));
      return {
        ms: ms, keys: es.keys, wpm: net, acc: es.accuracy,
        score: score, gross: es.gross, net: es.net
      };
    }

    var minutes = ms / 60000;
    var keys = session.correctKeys + session.wrongKeys;
    var wpm = (minutes > 0 && ms > 1500) ? (session.correctKeys / 5) / minutes : 0;
    var acc = keys > 0 ? session.correctKeys / keys : 1;
    var target = state.settings.targetWpm || 40;
    var score = Math.round(Math.min(9999, (wpm * acc * acc / target) * 100));
    return { ms: ms, keys: keys, wpm: wpm, acc: acc, score: score };
  }

  function updateMetrics() {
    if (!session) return;
    var examMode = isExam();
    var s = liveStats();
    el.wpmValue.textContent = String(Math.round(s.wpm));
    el.accValue.textContent = String(Math.round(s.acc * 100));

    var target = state.settings.targetWpm || 40;
    if (el.speedStat) {
      el.speedStat.title = examMode
        ? 'net pass ' + EXAM_PASS_NET + ' wpm'
        : 'goal ' + target + ' wpm';
    }
    if (el.accStat) {
      el.accStat.title = s.keys
        ? (session.correctKeys + '/' + s.keys + ' keys')
        : 'this session';
    }
    if (el.currentStat) {
      el.currentStat.title = examMode
        ? 'net pass ' + EXAM_PASS_NET + ' wpm'
        : 'target ' + target + ' wpm' +
          (s.ms > 1500 ? ' · ' + Math.round(s.wpm) + ' now' : '');
    }

    if (examMode) {
      if (el.scoreStat) el.scoreStat.title = 'wrong ' + session.wordsWrong;
      el.scoreLabel.textContent = 'Words';
      el.scoreUnit.textContent = ' ok';
      el.scoreValue.textContent = String(session.wordsCorrect);
      return;
    }

    if (el.scoreStat) el.scoreStat.title = 'best ' + Math.round(state.best.score || 0);
    el.scoreLabel.textContent = 'Score';
    el.scoreUnit.textContent = '';
    el.scoreValue.textContent = String(s.score);

    if (isCustom()) updateCustomStatus();

    if (s.ms > 5000 && s.keys >= 10) {
      var changed = false;
      if (s.wpm > state.best.wpm) { state.best.wpm = s.wpm; changed = true; }
      if (s.acc > state.best.accuracy) { state.best.accuracy = s.acc; changed = true; }
      if (s.score > state.best.score) { state.best.score = s.score; changed = true; }
      if (changed) {
        if (el.scoreStat) {
          el.scoreStat.title = 'best ' + Math.round(state.best.score);
        }
        scheduleSave();
      }
    }
  }

  /* ----------------------------------------------------------- persistence */

  function scheduleSave() {
    if (!el.savedDot) return;
    el.savedDot.classList.add('saving');
    el.saveLabel.textContent = 'saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
      el.savedDot.classList.remove('saving');
      el.saveLabel.textContent = 'saved locally';
    }, 350);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    el.savedDot.classList.remove('saving');
    el.saveLabel.textContent = 'saved locally';
  }

  /* ------------------------------------------------------------- char strip */

  function buildStrip() {
    el.charStrip.textContent = '';
    stripCells = {};
    CHAR_LIST.forEach(function (ch) {
      var cell = document.createElement('div');
      cell.className = 'char locked';
      cell.setAttribute('role', 'listitem');
      var glyph = document.createElement('span');
      glyph.className = 'char-glyph';
      glyph.textContent = ch;
      cell.appendChild(glyph);
      el.charStrip.appendChild(cell);
      stripCells[ch] = { cell: cell };
    });
    refreshStrip();
  }

  /* First code point still to be typed in the active cluster. */
  function activeChar() {
    var cl = currentCluster();
    if (!cl) return '';
    var remaining = cl.text.slice(cl.consumed);
    if (!remaining) return '';
    return Array.from(NT.normalize(remaining))[0] || '';
  }

  function refreshStrip() {
    var active = activeChar();
    CHAR_LIST.forEach(function (ch) {
      var ref = stripCells[ch];
      if (!ref) return;
      var lvl = charLevel(ch);
      var current = !!active && ch === active;
      ref.cell.className = 'char ' + lvl.cls + (current ? ' current' : '');
      var st = state.chars[ch];
      ref.cell.title = ch + ' · ' + (st ? st.h + ' ✓ ' + st.m + ' ✕' : 'not learned') +
        (current ? ' · current key' : '');
    });
  }

  function refreshStripSoon() {
    if (stripQueued) return;
    stripQueued = true;
    requestAnimationFrame(function () {
      stripQueued = false;
      refreshStrip();
    });
  }

  /* -------------------------------------------------------------- keyboard */

  var ROWS = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'backspace'],
    ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
    ['shift-l', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift-r'],
    ['ctrl-l', 'alt-l', 'space', 'alt-r', 'ctrl-r']
  ];

  /* Width multipliers, in key units. The widest row (the QWERTY row) is
     15 units, which the CSS uses to derive --kw from the shell width. */
  var UNITS = {
    backspace: 2, tab: 1.5, caps: 1.75, enter: 2.25,
    'shift-l': 2.25, 'shift-r': 2.75,
    'ctrl-l': 1.5, 'ctrl-r': 1.5, 'alt-l': 1.25, 'alt-r': 1.25,
    space: 7.5
  };

  var MODIFIERS = {
    tab: { code: 'Tab', label: 'tab', cls: 'tab' },
    caps: { code: 'CapsLock', label: 'caps', cls: 'caps' },
    enter: { code: 'Enter', label: 'enter', cls: 'enter' },
    backspace: { code: 'Backspace', label: 'backspace', cls: 'backspace' },
    'shift-l': { code: 'ShiftLeft', label: 'shift', cls: 'shift' },
    'shift-r': { code: 'ShiftRight', label: 'shift', cls: 'shift shift-r' },
    'ctrl-l': { code: 'ControlLeft', label: 'ctrl', cls: 'ctrl' },
    'ctrl-r': { code: 'ControlRight', label: 'ctrl', cls: 'ctrl' },
    'alt-l': { code: 'AltLeft', label: 'alt', cls: 'alt' },
    'alt-r': { code: 'AltRight', label: 'alt', cls: 'alt' },
    space: { code: 'Space', label: 'space', cls: 'space' }
  };

  var ZONES = {
    '`': 'lp', '1': 'lp', 'q': 'lp', 'a': 'lp', 'z': 'lp',
    '2': 'lr', 'w': 'lr', 's': 'lr', 'x': 'lr',
    '3': 'lm', 'e': 'lm', 'd': 'lm', 'c': 'lm',
    '4': 'li', '5': 'li', 'r': 'li', 't': 'li', 'f': 'li', 'g': 'li',
    'v': 'li', 'b': 'li',
    '6': 'ri', '7': 'ri', 'y': 'ri', 'u': 'ri', 'h': 'ri', 'j': 'ri',
    'n': 'ri', 'm': 'ri',
    '8': 'rm', 'i': 'rm', 'k': 'rm', ',': 'rm',
    '9': 'rr', 'o': 'rr', 'l': 'rr', '.': 'rr',
    '0': 'rp', '-': 'rp', '=': 'rp', 'p': 'rp', '[': 'rp', ']': 'rp',
    '\\': 'rp', ';': 'rp', "'": 'rp', '/': 'rp', ' ': 'th'
  };

  var LEFT_HAND = {
    Backquote: 1, Digit1: 1, Digit2: 1, Digit3: 1, Digit4: 1, Digit5: 1,
    KeyQ: 1, KeyW: 1, KeyE: 1, KeyR: 1, KeyT: 1,
    KeyA: 1, KeyS: 1, KeyD: 1, KeyF: 1, KeyG: 1,
    KeyZ: 1, KeyX: 1, KeyC: 1, KeyV: 1, KeyB: 1
  };

  var CODE_BY_CHAR = {};
  Object.keys(NT.CODE_INFO).forEach(function (code) {
    var pair = NT.CODE_INFO[code];
    if (!CODE_BY_CHAR[pair[0]]) CODE_BY_CHAR[pair[0]] = { code: code, shift: false };
    if (pair[1] !== pair[0]) CODE_BY_CHAR[pair[1]] = { code: code, shift: true };
  });

  function makeKeyEl(spec, roman) {
    var mod = MODIFIERS[spec];
    if (mod) {
      var m = document.createElement('div');
      m.className = 'key mod ' + mod.cls;
      m.dataset.code = mod.code;
      m.style.setProperty('--u', String(UNITS[spec] || 1));
      var label = document.createElement('span');
      label.className = 'kmain';
      label.textContent = mod.label;
      m.appendChild(label);
      return m;
    }

    var code = (CODE_BY_CHAR[spec] || {}).code;
    if (!code) return null;

    var node = document.createElement('div');
    node.className = 'key';
    node.dataset.code = code;
    node.style.setProperty('--u', String(UNITS[spec] || 1));
    if (ZONES[spec]) node.classList.add('z-' + ZONES[spec]);

    var latin = document.createElement('span');
    latin.className = 'klatin';
    var main = document.createElement('span');
    main.className = 'kmain';
    var shift = document.createElement('span');
    shift.className = 'kshift';

    latin.textContent = spec;

    if (roman) {
      var glyphs = NT.ROMAN_GLYPHS[code];
      if (glyphs) {
        main.textContent = glyphs.lower;
        shift.textContent = glyphs.upper;
      }
    } else {
      var out = NT.TRADITIONAL[spec] != null ? NT.TRADITIONAL[spec] : '';
      main.textContent = out;
      var pair = NT.CODE_INFO[code];
      if (pair && pair[0] === spec) {
        var upper = NT.TRADITIONAL[pair[1]];
        if (upper && upper !== out) shift.textContent = upper;
      }
    }

    node.appendChild(latin);
    node.appendChild(main);
    node.appendChild(shift);
    return node;
  }

  function buildKeyboard() {
    var roman = state.settings.layout === 'romanized';
    el.keyboard.classList.toggle('roman', roman);
    el.keyboard.classList.remove('shift-state');
    el.keyboard.textContent = '';
    keyEls = {};

    ROWS.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'krow';
      row.forEach(function (spec) {
        var node = makeKeyEl(spec, roman);
        if (!node) return;
        keyEls[node.dataset.code] = node;
        r.appendChild(node);
      });
      el.keyboard.appendChild(r);
    });
  }

  /* --------------------------------------------------------- keyboard size */

  var KB_MIN = 480;   /* px, drag floor */
  var KB_MAX = 960;   /* px, drag ceiling */
  var kbDrag = null;

  function kbDesiredWidth() {
    var w = Number(state.settings.keyboardWidth);
    if (!isFinite(w) || w <= 0) w = 680;
    return Math.max(KB_MIN, Math.min(KB_MAX, w));
  }

  function kbAvailable() {
    var host = el.kbShell ? el.kbShell.parentElement : null;
    var avail = host ? host.clientWidth : (window.innerWidth - 32);
    return Math.max(280, avail);
  }

  /* Everything is driven from one unit count, so key height and legends scale
     with the shell width. The chosen width is kept in storage; the rendered
     width never exceeds the container, which keeps phones free of overflow. */
  function applyKeyboardWidth() {
    if (!el.kbShell) return;
    var desired = kbDesiredWidth();
    var effective = Math.min(desired, kbAvailable());
    el.kbShell.style.width = Math.round(effective) + 'px';
    el.kbShell.style.setProperty('--kbd-w', Math.round(effective) + 'px');
    if (el.kbGrip) {
      el.kbGrip.setAttribute('aria-valuenow', String(Math.round(desired)));
      el.kbGrip.setAttribute('aria-valuetext', Math.round(effective) + ' pixels wide');
    }
  }

  function setKeyboardWidth(width, save) {
    var w = Number(width);
    if (!isFinite(w)) return;
    state.settings.keyboardWidth = Math.max(KB_MIN, Math.min(KB_MAX, Math.round(w)));
    applyKeyboardWidth();
    if (save) scheduleSave();
  }

  function kbDragStart(e) {
    if (!el.kbShell || kbDrag) return;
    if (e.button != null && e.button !== 0) return;
    kbDrag = { x: e.clientX, width: kbDesiredWidth(), id: e.pointerId };
    if (e.cancelable) e.preventDefault();
    try {
      if (el.kbGrip.setPointerCapture && e.pointerId != null) {
        el.kbGrip.setPointerCapture(e.pointerId);
      }
    } catch (err) { /* capture is best-effort */ }
    el.kbGrip.classList.add('dragging');
    document.body.classList.add('kb-resizing');
  }

  function kbDragMove(e) {
    if (!kbDrag) return;
    if (kbDrag.id != null && e.pointerId != null && e.pointerId !== kbDrag.id) return;
    setKeyboardWidth(kbDrag.width + (e.clientX - kbDrag.x), false);
  }

  function kbDragEnd(e) {
    if (!kbDrag) return;
    var id = kbDrag.id;
    kbDrag = null;
    el.kbGrip.classList.remove('dragging');
    document.body.classList.remove('kb-resizing');
    try {
      if (el.kbGrip.releasePointerCapture && id != null) {
        el.kbGrip.releasePointerCapture(id);
      }
    } catch (err) { /* ignore */ }
    state.settings.keyboardWidth = kbDesiredWidth();
    applyKeyboardWidth();
    scheduleSave();
  }

  function kbNudge(step) {
    setKeyboardWidth(kbDesiredWidth() + step, true);
  }

  /* --------------------------------------------------------- keyboard move */

  var KB_MARGIN = 8;   /* px kept between the keyboard and the viewport edge */
  var kbMove = null;
  var kbTap = null;    /* last strip tap, for double-tap centring */

  function clampKbBox(x, y, w, h) {
    var maxX = Math.max(KB_MARGIN, window.innerWidth - w - KB_MARGIN);
    var maxY = Math.max(KB_MARGIN, window.innerHeight - h - KB_MARGIN);
    return {
      x: Math.round(Math.min(maxX, Math.max(KB_MARGIN, x))),
      y: Math.round(Math.min(maxY, Math.max(KB_MARGIN, y)))
    };
  }

  function clampKbPos(x, y) {
    var w = el.kbShell ? el.kbShell.offsetWidth : kbDesiredWidth();
    var h = el.kbShell ? el.kbShell.offsetHeight : 220;
    return clampKbBox(x, y, w, h);
  }

  /* null position = the keyboard stays in normal document flow. */
  function applyKeyboardPosition() {
    if (!el.kbShell) return;
    var pos = state.settings.keyboardPos;
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      var c = clampKbPos(pos.x, pos.y);
      state.settings.keyboardPos = c;
      el.kbShell.classList.add('kb-placed');
      el.kbShell.style.position = 'fixed';
      el.kbShell.style.left = c.x + 'px';
      el.kbShell.style.top = c.y + 'px';
      el.kbShell.style.margin = '0';
    } else {
      el.kbShell.classList.remove('kb-placed');
      el.kbShell.style.position = '';
      el.kbShell.style.left = '';
      el.kbShell.style.top = '';
      el.kbShell.style.margin = '';
    }
  }

  /* A move may start on the top strip, the shell frame/padding or the empty
     gaps between keys - never on a key, a button or the resize grip. */
  function kbMoveAllowed(target) {
    if (!target || target.nodeType !== 1) return false;
    if (target.closest &&
        target.closest('#kbGrip, .kb-grip, button, [data-key], [data-code], .key')) {
      return false;
    }
    return true;
  }

  function kbMoveStart(e) {
    if (!el.kbShell || !el.kbDrag || kbMove) return;
    if (e.button != null && e.button !== 0) return;
    if (!kbMoveAllowed(e.target)) return;

    /* Two quick taps on the strip centre the keyboard again. Detected here
       because preventing pointerdown suppresses the compatibility dblclick. */
    if (el.kbDrag && (e.target === el.kbDrag || el.kbDrag.contains(e.target))) {
      var now = Date.now();
      var isDouble = kbTap && now - kbTap.time <= 420 &&
        Math.abs(kbTap.x - e.clientX) <= 8 && Math.abs(kbTap.y - e.clientY) <= 8;
      kbTap = { time: now, x: e.clientX, y: e.clientY };
      if (isDouble) {
        kbTap = null;
        if (e.cancelable) e.preventDefault();
        resetKeyboardPosition();
        return;
      }
    } else {
      kbTap = null;
    }

    /* Read the visual box BEFORE switching to fixed. The pointer offset is then
       taken from the exact on-screen position, so the shell cannot jump on the
       first drag out of centred document flow. */
    var rect = el.kbShell.getBoundingClientRect();
    kbMove = {
      id: e.pointerId != null ? e.pointerId : null,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      originX: e.clientX,
      originY: e.clientY,
      width: rect.width,
      height: rect.height
    };

    state.settings.keyboardPos = { x: rect.left, y: rect.top };
    el.kbShell.classList.add('kb-placed');
    el.kbShell.style.position = 'fixed';
    el.kbShell.style.left = rect.left + 'px';
    el.kbShell.style.top = rect.top + 'px';
    el.kbShell.style.margin = '0';

    el.kbShell.classList.add('kb-dragging');
    document.body.classList.add('kb-moving');
    if (e.cancelable) e.preventDefault();
    try {
      if (el.kbShell.setPointerCapture && e.pointerId != null) {
        el.kbShell.setPointerCapture(e.pointerId);
      }
    } catch (err) { /* capture is best-effort */ }
  }

  function kbMoveDrag(e) {
    if (!kbMove) return;
    if (kbMove.id != null && e.pointerId != null && e.pointerId !== kbMove.id) return;
    /* A real drag is not a tap: keep it from being read as the first click of
       a double-click later on. */
    if (kbTap && (Math.abs(e.clientX - kbMove.originX) > 8 ||
        Math.abs(e.clientY - kbMove.originY) > 8)) {
      kbTap = null;
    }
    var c = clampKbBox(e.clientX - kbMove.offsetX, e.clientY - kbMove.offsetY,
      kbMove.width, kbMove.height);
    state.settings.keyboardPos = c;
    el.kbShell.style.left = c.x + 'px';
    el.kbShell.style.top = c.y + 'px';
  }

  function kbMoveEnd() {
    if (!kbMove) return;
    var id = kbMove.id;
    kbMove = null;
    if (el.kbShell) el.kbShell.classList.remove('kb-dragging');
    document.body.classList.remove('kb-moving');
    try {
      if (el.kbShell && el.kbShell.releasePointerCapture && id != null) {
        el.kbShell.releasePointerCapture(id);
      }
    } catch (err) { /* ignore */ }
    applyKeyboardPosition();
    saveNow();  /* persist keyboardPos immediately, not after the save delay */
  }

  function resetKeyboardPosition() {
    state.settings.keyboardPos = null;
    applyKeyboardPosition();
    scheduleSave();
  }

  function nudgeKeyboardPosition(dx, dy) {
    var pos = state.settings.keyboardPos;
    if (!pos) {
      var rect = el.kbShell.getBoundingClientRect();
      pos = { x: rect.left, y: rect.top };
    }
    state.settings.keyboardPos = clampKbPos(pos.x + dx, pos.y + dy);
    applyKeyboardPosition();
    scheduleSave();
  }


  /* ---------------------------------------------------------------- hints */

  function clearHints() {
    Object.keys(keyEls).forEach(function (code) {
      keyEls[code].classList.remove('next', 'needs-shift');
    });
  }

  function shiftOf(code) {
    return LEFT_HAND[code] ? 'ShiftRight' : 'ShiftLeft';
  }

  function nextHint() {
    var cl = currentCluster();
    if (!cl) return null;
    var remaining = cl.text.slice(cl.consumed);

    if (state.settings.layout === 'traditional') {
      var entry = NT.bestTradKeyFor(remaining);
      if (!entry) return null;
      return { code: entry.code || (CODE_BY_CHAR[entry.key] || {}).code, shift: !!entry.shift };
    }

    var loc = NT.bestRomanKeyFor(remaining);
    return loc ? { code: loc.code, shift: !!loc.shift } : null;
  }

  function updateShiftVisual(hint) {
    var roman = state.settings.layout === 'romanized';
    var on = roman && (shiftHeld || !!(hint && hint.shift));
    el.keyboard.classList.toggle('shift-state', on);
  }

  function updateHints() {
    updateCurrentKey();
    refreshStripSoon();
    clearHints();
    if (!state.settings.hints) {
      el.keyboard.classList.remove('shift-state');
      return;
    }
    var hint = nextHint();
    if (hint && hint.code && keyEls[hint.code]) {
      keyEls[hint.code].classList.add('next');
      if (hint.shift) {
        /* Romanized mode flips the whole keycap set to the Shift layer,
           so only the Shift key itself needs the extra outline. */
        if (state.settings.layout !== 'romanized') {
          keyEls[hint.code].classList.add('needs-shift');
        }
        var sh = keyEls[shiftOf(hint.code)];
        if (sh) sh.classList.add('needs-shift');
      }
    }
    updateShiftVisual(hint);
  }

  function setShiftHeld(value) {
    if (shiftHeld === value) return;
    shiftHeld = value;
    updateHints();
  }

  /* ---------------------------------------------------------------- input */

  function beginActivity() {
    var now = performance.now();

    if (isExam()) {
      if (exam.ended) return;
      if (exam.started && performance.now() >= exam.deadline) {
        finishExam();
        return;
      }
      if (!exam.started) {
        exam.started = true;
        exam.startTime = now;
        exam.deadline = now + examDurationMs();
        session.started = true;
        session.startTime = now;
        session.correctKeys = 0;
        session.wrongKeys = 0;
        updateExamClock();
      }
    } else if (!session.started) {
      session.started = true;
      session.startTime = now;
      session.correctKeys = 0;
      session.wrongKeys = 0;
    } else if (session.lastActivity && now - session.lastActivity > DEAD_ZONE) {
      /* Long pause: measure the new burst on its own. */
      session.startTime = now;
      session.correctKeys = 0;
      session.wrongKeys = 0;
    }

    session.lastActivity = now;
    el.typingArea.classList.add('started');
    el.typingArea.classList.remove('unfocused');
    el.startHint.classList.add('hide');
  }

  function flashKey(code) {
    var node = keyEls[code];
    if (!node) return;
    node.classList.add('pressed');
    setTimeout(function () { node.classList.remove('pressed'); }, 100);
  }

  function typeTraditional(keyId, code) {
    var out = NT.TRADITIONAL[keyId];
    if (out == null) return;
    flashKey(code);
    if (out === '') return; /* dead key on this layout */

    var cl = currentCluster();
    if (!cl) return;
    var remaining = cl.text.slice(cl.consumed);

    if (remaining.indexOf(out) === 0) {
      countKey(true);
      cl.consumed += out.length;
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { updateHints(); scheduleSave(); }
    } else {
      countKey(false);
      failCluster(cl);
      updateMetrics();
    }
  }

  /* Strict one-to-one MPP keymap. The key's own output must be a prefix of
     what is still left in the active grapheme, so conjuncts such as क्ष
     walk through क → ् → ष one physical key at a time. */
  function typeRoman(keyId, code) {
    var out = NT.ROMAN_OUTPUT[keyId];
    if (out == null) return;
    flashKey(code);

    var cl = currentCluster();
    if (!cl) return;
    var remaining = cl.text.slice(cl.consumed);

    if (out && remaining.indexOf(out) === 0) {
      countKey(true);
      cl.consumed += out.length;
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { updateHints(); scheduleSave(); }
    } else {
      countKey(false);
      failCluster(cl);
    }
    updateMetrics();
  }

  /* Text committed by an IME (or pasted): match it grapheme by grapheme. */
  function handleCommitted(raw) {
    var text = NT.normalize(raw);
    if (!text) return;
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;

    /* Only committed Devanagari advances the lesson; a stray latin commit is
       ignored in both layouts. */
    if (!NT.isDevanagariText(text) && text.trim()) return;

    beginActivity();
    if (isExam() && exam.ended) return;
    var parts = NT.splitGraphemes(text);

    for (var gi = 0; gi < parts.length; gi++) {
      var g = parts[gi];
      var guard = 0;

      while (g && guard++ < 80) {
        var cl = currentCluster();
        if (!cl) break;

        if (cl.text === ' ') {
          if (g.charAt(0) === ' ') { g = g.slice(1); countKey(true); completeCluster(cl); }
          else { countKey(false); failCluster(cl); break; }
          continue;
        }
        if (g.charAt(0) === ' ') { g = g.slice(1); continue; }

        var remaining = cl.text.slice(cl.consumed);

        if (remaining.indexOf(g) === 0) {          /* g is a prefix of cluster */
          countKey(true);
          cl.consumed += g.length;
          if (cl.consumed >= cl.text.length) completeCluster(cl);
          else { updateHints(); scheduleSave(); }
          g = '';
          continue;
        }
        if (g.indexOf(remaining) === 0) {          /* commit runs past cluster */
          countKey(true);
          cl.consumed = cl.text.length;
          g = g.slice(remaining.length);
          completeCluster(cl);
          continue;
        }

        /* The commit has drifted away from the lesson text. Flag this one
           cluster and stop: retrying would mark half the line as wrong. */
        countKey(false);
        failCluster(cl);
        break;
      }
    }
    updateMetrics();
  }

  function onKeyDown(e) {
    /* The theme picker owns the keyboard while it is open. */
    if (themePicker.open) {
      if (e.key === 'Escape') { e.preventDefault(); closeThemePicker(false); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveThemeSelection(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveThemeSelection(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); commitThemeSelection(); }
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing || e.keyCode === 229) return;

    if (!el.examModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); hideExamModal(); }
      return;
    }

    if (!el.customModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeCustomModal(); }
      return;
    }

    if (!el.customDoneModal.hidden) return;

    if (!el.settingsPop.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeSettings(); }
      return;
    }

    /* Esc with nothing else open summons the theme picker. */
    if (e.key === 'Escape') {
      e.preventDefault();
      openThemePicker();
      return;
    }

    /* The exam is locked once the clock reaches zero. Keep modal buttons
       keyboard-operable, but ignore typing keys. */
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;

    /* Mirror the physical Shift layer on the visual keycaps. */
    if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      setShiftHeld(true);
      return;
    }

    var active = document.activeElement;
    if (active === el.kbGrip || active === el.kbDrag) return;
    if (active && (active.tagName === 'BUTTON' ||
        (active.tagName === 'INPUT' && active.type === 'range'))) {
      if (e.key === 'Enter' || e.key === ' ' || e.key.indexOf('Arrow') === 0) return;
    }

    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter') {
      e.preventDefault();
      return;
    }

    var caps = false;
    try { caps = e.getModifierState && e.getModifierState('CapsLock'); } catch (err) {}
    var shift = caps ? !e.shiftKey : e.shiftKey;
    var info = NT.getKeyInfo(e.code, shift);
    if (!info) return;

    e.preventDefault();
    el.capture.focus({ preventScroll: true });
    beginActivity();
    if (isExam() && exam.ended) return;

    if (state.settings.layout === 'traditional') {
      typeTraditional(info.id, e.code);
    } else {
      typeRoman(info.id, e.code);
    }
    updateMetrics();
  }

  /* ------------------------------------------------------- text lifecycle */

  function newText() {
    session = {
      lines: [], activeLine: 0, clusterIndex: 0, started: false, startTime: 0,
      lastActivity: 0, correctKeys: 0, wrongKeys: 0, lastWord: '',
      words: {}, wordsCorrect: 0, wordsWrong: 0, nextWordId: 0
    };
    /* Every mode starts with the caret on Line 1 (top row); Lines 2 and 3
       below are the upcoming words. No dummy lead-in line. */
    session.lines.push(makeLine());
    session.lines.push(makeLine());
    session.lines.push(makeLine());
    renderLines();
    updateHints();
    updateMetrics();
    scheduleSave();
  }

  function resetProgress() {
    if (!window.confirm('Reset all progress? Learned characters and best scores will be cleared.')) return;
    state.chars = {};
    state.best = { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0 };
    state.totals = { keys: 0, correct: 0, wrong: 0 };
    /* Back to the defaults: MPP Romanized layout, keyboard in normal flow. */
    state.settings.layout = 'romanized';
    state.settings.keyboardPos = null;
    shiftHeld = false;
    buildKeyboard();
    syncSettingsUI();
    applyKeyboardPosition();
    saveNow();
    refreshStrip();
    if (isExam()) resetExam();
    else if (isCustom()) retryCustom();
    else newText();
    closeSettings();
  }

  /* --------------------------------------------------------------- exam */

  function formatClock(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateExamClock() {
    if (!el.examClock) return;
    var remaining;
    if (exam.ended) remaining = 0;
    else if (exam.started) remaining = Math.max(0, exam.deadline - performance.now());
    else remaining = examDurationMs();

    el.examClock.textContent = formatClock(remaining);
    el.examBar.classList.toggle('running', !!exam.started && !exam.ended);
    el.examBar.classList.toggle('urgent', !!exam.started && !exam.ended && remaining <= 30000);
    el.examBar.classList.toggle('ended', !!exam.ended);
    el.examStatus.textContent = exam.ended
      ? 'finished' : (exam.started ? 'time remaining' : 'starts on first key');
  }

  function syncExamPresetUI() {
    [el.examPresets, el.examDurationSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(
        group.querySelectorAll('button[data-minutes]'),
        function (b) {
          var active = Number(b.dataset.minutes) === state.settings.examMinutes;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
      );
    });
  }

  function hideExamModal() {
    if (!el.examModal || el.examModal.hidden) return;
    el.examModal.hidden = true;
    document.body.classList.remove('modal-open');
    setTimeout(function () {
      if (!el.examResultBtn.hidden) {
        try { el.examResultBtn.focus(); } catch (e) {}
      } else if (!isExam() || !exam.ended) {
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      }
    }, 20);
  }

  function computeExamResult(ms) {
    var es = examStats(ms);
    var accuracy = es.accuracy * 100;
    return {
      gross: es.gross, net: es.net, accuracy: accuracy,
      keys: es.keys, errors: es.errors,
      correctWords: session.wordsCorrect, wrongWords: session.wordsWrong,
      duration: ms,
      pass: es.net >= EXAM_PASS_NET && accuracy >= EXAM_PASS_ACC
    };
  }

  function showExamModal(result) {
    if (!result) return;
    if (result.net > state.best.examNet) state.best.examNet = result.net;
    if (result.accuracy > state.best.examAcc) state.best.examAcc = result.accuracy;
    saveNow();

    var pass = !!result.pass;
    el.examBadge.textContent = pass ? 'PASS' : 'FAIL';
    el.examBadge.className = 'exam-badge ' + (pass ? 'pass' : 'fail');
    el.examNet.textContent = result.net.toFixed(1);
    el.examGross.textContent = result.gross.toFixed(1);
    el.examAcc.textContent = result.accuracy.toFixed(1) + '%';
    el.examWords.textContent = String(result.correctWords);
    el.examWrong.textContent = String(result.wrongWords);
    el.examKeys.textContent = String(result.keys);
    el.examTime.textContent = formatClock(result.duration);

    var best = state.best.examNet > 0
      ? 'Personal best: ' + state.best.examNet.toFixed(1) + ' net WPM · ' +
        state.best.examAcc.toFixed(1) + '% accuracy'
      : 'Personal best: —';
    el.examBest.textContent = best;

    var isTrad = state.settings.layout === 'traditional';
    el.examMeta.textContent = state.settings.examMinutes + ' min · ' +
      (isTrad ? 'Nepali Traditional' : 'Nepali Romanized') + ' · ' +
      result.keys + ' keystrokes · ' + result.errors + ' errors';

    el.examModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () {
      try { el.examRetry.focus(); } catch (e) {}
    }, 20);
  }

  function finishExam() {
    if (!exam || !exam.started || exam.ended) return;
    exam.ended = true;
    session.started = false;
    session.lastActivity = exam.deadline;
    el.capture.readOnly = true;
    try { el.capture.blur(); } catch (e) {}
    el.typingArea.classList.add('exam-locked');
    el.typingArea.classList.remove('unfocused');
    el.startHint.classList.add('hide');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();

    var result = computeExamResult(examDurationMs());
    exam.result = result;
    updateExamClock();
    updateMetrics();
    showExamModal(result);
    el.examResultBtn.hidden = false;
  }

  function tickExam() {
    if (!isExam()) return;
    if (exam.started && !exam.ended) {
      if (performance.now() >= exam.deadline) { finishExam(); return; }
      updateExamClock();
      updateMetrics();
    } else {
      updateExamClock();
    }
  }

  function resetExam() {
    exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
    freshExamSource();
    hideExamModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    el.startHint.classList.remove('hide');
    el.examResultBtn.hidden = true;
    newText();
    updateExamClock();
    syncExamPresetUI();
    updateMetrics();
  }

  function showExamResult() {
    if (exam.result) showExamModal(exam.result);
  }

  /* ---------------------------------------------------------- custom text */

  var customReturnMode = 'adaptive';

  function layoutName() {
    return state.settings.layout === 'traditional'
      ? 'Nepali Traditional' : 'Nepali Romanized';
  }

  function updateCustomStatus() {
    if (!el.customStatus) return;
    if (!custom.words.length) { el.customStatus.textContent = 'no passage yet'; return; }
    var done = session ? session.wordsCorrect + session.wordsWrong : 0;
    var total = custom.words.length;
    var parts = [];
    parts.push(custom.loop ? 'loop · ' + done + ' words'
      : Math.min(done, total) + ' / ' + total + ' words');
    if (custom.removed) parts.push(custom.removed + ' unsupported removed');
    el.customStatus.textContent = parts.join(' · ');
  }

  function updateCustomPreview() {
    if (!el.customTextarea) return;
    var raw = el.customTextarea.value;
    var res = sanitizeCustom(raw);
    var words = res.text ? res.text.split(/\s+/).filter(Boolean).length : 0;
    var notes = [];
    if (res.removed) {
      notes.push(res.removed + ' unsupported character' +
        (res.removed === 1 ? '' : 's') + ' removed for ' + layoutName());
    }
    if (!res.text) {
      notes.push(raw.trim() ? 'Nothing left to type in this layout.'
        : 'Paste or type a passage to begin.');
    } else {
      notes.push(words + ' word' + (words === 1 ? '' : 's') + ' · ' + layoutName());
    }
    el.customNote.textContent = notes.join(' · ');
    el.customStart.disabled = !res.text;
  }

  function hideCustomDoneModal() {
    if (!el.customDoneModal || el.customDoneModal.hidden) return;
    el.customDoneModal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function openCustomModal() {
    if (!el.customModal) return;
    closeSettings();
    hideCustomDoneModal();
    el.customTextarea.value = custom.raw || state.settings.customText || '';
    var loop = custom.active ? custom.loop : !!state.settings.customLoop;
    el.customLoopToggle.setAttribute('aria-checked', loop ? 'true' : 'false');
    updateCustomPreview();
    el.customModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () {
      try { el.customTextarea.focus(); } catch (e) {}
    }, 20);
  }

  function closeCustomModal() {
    if (!el.customModal || el.customModal.hidden) return;
    el.customModal.hidden = true;
    document.body.classList.remove('modal-open');

    if (state.settings.mode === 'custom' && !custom.active) {
      state.settings.mode = customReturnMode || 'adaptive';
      updateModeUI();
      scheduleSave();
    } else if (custom.finished) {
      el.customDoneModal.hidden = false;
      document.body.classList.add('modal-open');
      setTimeout(function () { try { el.customRetry.focus(); } catch (e) {} }, 20);
      return;
    }
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function startCustomSession() {
    var draft = el.customTextarea.value;
    var res = sanitizeCustom(draft);
    if (!res.text) { updateCustomPreview(); return; }
    var loop = el.customLoopToggle.getAttribute('aria-checked') === 'true';

    custom.raw = draft.slice(0, 20000);
    custom.loop = loop;
    custom.removed = res.removed;
    custom.words = res.text.split(/\s+/).filter(Boolean);
    custom.index = 0;
    custom.finished = false;
    custom.active = true;

    state.settings.mode = 'custom';
    state.settings.customText = custom.raw;
    state.settings.customLoop = loop;

    el.customModal.hidden = true;
    hideCustomDoneModal();
    document.body.classList.remove('modal-open');
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    el.startHint.classList.remove('hide');

    newText();
    updateModeUI();
    updateMetrics();
    scheduleSave();
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function initCustomFromSettings() {
    var raw = state.settings.customText || '';
    var res = sanitizeCustom(raw);
    if (!res.text) return false;
    custom.raw = raw;
    custom.loop = !!state.settings.customLoop;
    custom.removed = res.removed;
    custom.words = res.text.split(/\s+/).filter(Boolean);
    custom.index = 0;
    custom.finished = false;
    custom.active = true;
    return true;
  }

  function retryCustom() {
    if (!custom.words.length) return;
    custom.index = 0;
    custom.finished = false;
    hideCustomDoneModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    el.startHint.classList.remove('hide');
    newText();
    updateMetrics();
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function finishCustom() {
    if (!custom.active || custom.finished) return;
    var s = liveStats();
    var acc = s.keys ? session.correctKeys / s.keys : 1;

    custom.finished = true;
    el.capture.readOnly = true;
    try { el.capture.blur(); } catch (e) {}
    el.startHint.classList.add('hide');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();

    el.customDoneWpm.textContent = String(Math.round(s.wpm));
    el.customDoneAccuracy.textContent = Math.round(acc * 100) + '%';
    el.customDoneScore.textContent = String(s.score);
    el.customDoneTime.textContent = formatClock(s.ms);

    el.customDoneModal.hidden = false;
    document.body.classList.add('modal-open');
    updateMetrics();
    setTimeout(function () { try { el.customRetry.focus(); } catch (e) {} }, 20);
  }

  function chooseExamMinutes(minutes) {
    var m = Number(minutes);
    if (m !== 1 && m !== 2 && m !== 5) return;
    state.settings.examMinutes = m;
    syncExamPresetUI();
    if (isExam()) resetExam();
    scheduleSave();
    if (isExam()) {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function updateModeUI() {
    var psc = isExam();
    var cst = isCustom();
    document.body.classList.toggle('mode-psc', psc);
    document.body.classList.toggle('mode-custom', cst);
    el.examBar.hidden = !psc;
    if (el.customBar) el.customBar.hidden = !cst;
    el.examDurationField.hidden = !psc;
    el.targetField.hidden = psc;
    el.modeNote.textContent = psc
      ? 'Exam mode streams PSC administrative paragraphs. The clock starts on your first key.'
      : cst
        ? 'Custom practice types the passage you paste, at your own pace. Unsupported characters are removed.'
        : 'Adaptive practice weights words towards characters you are still learning.';

    [el.modeSwitch, el.settingsModeSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(group.querySelectorAll('button[data-mode]'), function (b) {
        var active = b.dataset.mode === state.settings.mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });

    syncExamPresetUI();
    if (psc) updateExamClock();
    if (cst) updateCustomStatus();
  }

  function setMode(mode) {
    if (mode !== 'adaptive' && mode !== 'psc' && mode !== 'custom') return;
    var prev = state.settings.mode;

    if (mode === 'custom') {
      if (prev === 'custom') {
        if (!custom.active) openCustomModal();
        return;
      }
      customReturnMode = prev;
      state.settings.mode = 'custom';
      closeSettings();
      hideExamModal();
      updateModeUI();
      openCustomModal();
      scheduleSave();
      return;
    }

    if (prev === mode) return;
    state.settings.mode = mode;
    closeSettings();
    hideExamModal();
    hideCustomDoneModal();

    if (prev === 'custom') {
      custom.active = false;
      custom.finished = false;
      custom.index = 0;
      el.capture.readOnly = false;
    }

    if (mode === 'psc') {
      resetExam();
    } else {
      exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
      el.capture.readOnly = false;
      el.capture.value = '';
      el.typingArea.classList.remove('exam-locked', 'unfocused');
      el.examResultBtn.hidden = true;
      newText();
    }

    updateModeUI();
    updateMetrics();
    scheduleSave();
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function applyHints() {
    var on = state.settings.hints !== false;
    document.body.classList.toggle('hints-off', !on);
    el.hintsBtn.classList.toggle('off', !on);
    el.hintsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.hintsBtn.setAttribute('aria-label', on ? 'Hide keyboard hints' : 'Show keyboard hints');
    el.hintsBtn.title = on ? 'Hide keyboard hints' : 'Show keyboard hints';
    el.hintsToggle.setAttribute('aria-checked', on ? 'true' : 'false');

    if (!on) {
      clearHints();
      el.keyboard.classList.remove('shift-state');
    } else {
      updateHints();
    }
  }

  function setHints(on) {
    state.settings.hints = !!on;
    applyHints();
    scheduleSave();
  }

  /* ---------------------------------------------------------------- theme */

  function updateThemeTrigger(id) {
    var meta = THEME_META[id] || THEME_META['keybr-dark'];
    if (el.themeTriggerName) el.themeTriggerName.textContent = meta.name;
    if (el.themeTriggerPill) {
      el.themeTriggerPill.style.setProperty('--pill-bg', meta.bg);
      el.themeTriggerPill.style.setProperty('--pill-accent', meta.accent);
      el.themeTriggerPill.style.setProperty('--pill-text', meta.ink);
    }
  }

  /* Paint a theme without touching the saved settings (live preview). */
  function paintTheme(id) {
    var t = normalizeTheme(id);
    document.documentElement.setAttribute('data-theme', t);
    syncThemeColor(t);
    updateThemeTrigger(t);
    return t;
  }

  function applyTheme() {
    var t = normalizeTheme(state.settings.theme);
    if (t !== state.settings.theme) state.settings.theme = t;
    paintTheme(t);
  }

  function setTheme(t) {
    if (THEMES.indexOf(t) === -1) return;
    if (state.settings.theme === t) return;
    state.settings.theme = t;
    applyTheme();
    scheduleSave();
  }

  /* ------------------------------------------------------- theme picker */

  var themePicker = { open: false, query: '', index: 0, saved: 'keybr-dark' };

  function themeMatches(id, query) {
    if (!query) return true;
    var meta = THEME_META[id];
    var q = query.toLowerCase();
    return meta.name.toLowerCase().indexOf(q) !== -1 || id.indexOf(q) !== -1;
  }

  function filteredThemes() {
    return THEMES.filter(function (id) { return themeMatches(id, themePicker.query); });
  }

  function renderThemeList() {
    if (!el.themeList) return;
    var items = filteredThemes();
    el.themeList.textContent = '';

    if (!items.length) {
      var empty = document.createElement('li');
      empty.className = 'theme-empty';
      empty.textContent = 'No theme matches “' + themePicker.query + '”';
      el.themeList.appendChild(empty);
      return;
    }

    if (themePicker.index >= items.length) themePicker.index = items.length - 1;
    if (themePicker.index < 0) themePicker.index = 0;

    items.forEach(function (id, i) {
      var meta = THEME_META[id];
      var li = document.createElement('li');
      li.className = 'theme-item' + (i === themePicker.index ? ' selected' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === themePicker.index ? 'true' : 'false');
      li.dataset.theme = id;

      var name = document.createElement('span');
      name.className = 'theme-item-name';
      name.textContent = meta.name;

      var pill = document.createElement('span');
      pill.className = 'theme-pill mini';
      pill.setAttribute('aria-hidden', 'true');
      ['bg', 'accent', 'ink'].forEach(function (slot) {
        var dot = document.createElement('span');
        dot.className = 'pill-dot pill-' + slot;
        dot.style.background = meta[slot];
        pill.appendChild(dot);
      });

      li.appendChild(name);
      li.appendChild(pill);
      el.themeList.appendChild(li);
    });

    var selected = el.themeList.querySelector('.theme-item.selected');
    if (selected && selected.scrollIntoView) {
      selected.scrollIntoView({ block: 'nearest' });
    }
  }

  function openThemePicker() {
    if (themePicker.open || !el.themeModal) return;
    themePicker.open = true;
    themePicker.saved = normalizeTheme(state.settings.theme);
    themePicker.query = '';
    themePicker.index = Math.max(0, THEMES.indexOf(themePicker.saved));
    if (el.themeSearch) el.themeSearch.value = '';
    el.themeModal.hidden = false;
    document.body.classList.add('modal-open');
    if (el.themeBtn) el.themeBtn.setAttribute('aria-expanded', 'true');
    renderThemeList();
    setTimeout(function () {
      try { el.themeSearch.focus(); } catch (e) {}
    }, 20);
  }

  /* commit = true keeps the previewed theme, false restores the saved one. */
  function closeThemePicker(commit) {
    if (!themePicker.open) return;
    themePicker.open = false;
    if (el.themeModal) el.themeModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (el.themeBtn) el.themeBtn.setAttribute('aria-expanded', 'false');
    if (!commit) paintTheme(themePicker.saved);
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function moveThemeSelection(step) {
    var items = filteredThemes();
    if (!items.length) return;
    var n = items.length;
    themePicker.index = ((themePicker.index + step) % n + n) % n;
    renderThemeList();
    paintTheme(items[themePicker.index]);      /* live preview */
  }

  function commitThemeSelection() {
    var items = filteredThemes();
    if (!items.length) return;
    var id = items[themePicker.index];
    state.settings.theme = id;
    applyTheme();
    scheduleSave();
    closeThemePicker(true);
  }

  function otherModalOpen() {
    return (el.examModal && !el.examModal.hidden) ||
      (el.customModal && !el.customModal.hidden) ||
      (el.customDoneModal && !el.customDoneModal.hidden) ||
      (el.settingsPop && !el.settingsPop.hidden);
  }

  /* -------------------------------------------------------------- settings */

  function positionPopover() {
    if (el.settingsPop.hidden) return;
    var rect = el.settingsBtn.getBoundingClientRect();
    var w = el.settingsPop.offsetWidth || 342;
    var h = el.settingsPop.offsetHeight || 300;
    var left = Math.min(window.innerWidth - w - 12, Math.max(12, rect.right - w));
    var top = rect.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(12, rect.top - h - 8);
    el.settingsPop.style.left = left + 'px';
    el.settingsPop.style.top = top + 'px';
  }

  function openSettings() {
    el.settingsPop.hidden = false;
    el.settingsBtn.setAttribute('aria-expanded', 'true');
    positionPopover();
  }

  function closeSettings() {
    if (el.settingsPop.hidden) return;
    el.settingsPop.hidden = true;
    el.settingsBtn.setAttribute('aria-expanded', 'false');
  }

  function syncSettingsUI() {
    var tw = state.settings.targetWpm;
    el.targetWpm.value = String(tw);
    el.targetWpmValue.textContent = String(tw);
    var pct = ((tw - 15) / (60 - 15)) * 100;
    el.targetWpm.style.setProperty('--pct', pct + '%');

    var isTrad = state.settings.layout === 'traditional';
    Array.prototype.forEach.call(el.layoutSeg.querySelectorAll('button'), function (b) {
      var active = b.dataset.layout === state.settings.layout;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    el.kbLayoutLabel.textContent = isTrad ? 'Nepali Traditional' : 'Nepali Romanized';
    el.kbSuffix.textContent = isTrad ? 'Preeti-compatible' : 'MPP keymap';
    el.layoutNote.textContent = isTrad
      ? 'Traditional Unicode layout, compatible with Preeti-style ASCII typing.'
      : 'MPP Nepali Unicode Romanized — one glyph per key. Hold Shift for the upper layer.';

    updateModeUI();
  }

  function setLayout(layout) {
    if (layout !== 'traditional' && layout !== 'romanized') return;
    if (state.settings.layout === layout) return;
    state.settings.layout = layout;
    var cl = currentCluster();
    if (cl) cl.consumed = 0;
    shiftHeld = false;
    buildKeyboard();
    syncSettingsUI();

    if (isCustom()) {
      if (initCustomFromSettings()) {
        custom.index = 0;
        custom.finished = false;
        hideCustomDoneModal();
        el.capture.readOnly = false;
        el.capture.value = '';
        el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
        el.startHint.classList.remove('hide');
        newText();
        updateMetrics();
        scheduleSave();
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      } else {
        openCustomModal();
      }
      return;
    }

    renderLines();
    updateHints();
    scheduleSave();
    el.capture.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- wiring */

  el.settingsBtn.addEventListener('click', function () {
    if (el.settingsPop.hidden) openSettings(); else closeSettings();
  });
  el.closeSettings.addEventListener('click', function () {
    closeSettings();
    el.capture.focus({ preventScroll: true });
  });

  document.addEventListener('pointerdown', function (e) {
    if (el.settingsPop.hidden) return;
    if (el.settingsPop.contains(e.target) || el.settingsBtn.contains(e.target)) return;
    closeSettings();
  });

  window.addEventListener('resize', positionPopover);
  window.addEventListener('scroll', positionPopover, true);

  /* Resize grip: pointer events with a mouse fallback, plus keyboard nudges. */
  if (el.kbGrip) {
    if (window.PointerEvent) {
      el.kbGrip.addEventListener('pointerdown', kbDragStart);
      window.addEventListener('pointermove', kbDragMove);
      window.addEventListener('pointerup', kbDragEnd);
      window.addEventListener('pointercancel', kbDragEnd);
    } else {
      el.kbGrip.addEventListener('mousedown', kbDragStart);
      window.addEventListener('mousemove', kbDragMove);
      window.addEventListener('mouseup', kbDragEnd);
    }
    el.kbGrip.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 60 : 20;
      if (e.key === 'ArrowLeft') { e.preventDefault(); kbNudge(-step); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); kbNudge(step); }
      else if (e.key === 'Home') { e.preventDefault(); setKeyboardWidth(KB_MIN, true); }
      else if (e.key === 'End') { e.preventDefault(); setKeyboardWidth(KB_MAX, true); }
    });
    window.addEventListener('resize', function () { applyKeyboardWidth(); });
    window.addEventListener('resize', clearMeasureCache);
  }

  /* Move surface: the top strip plus the shell frame, padding and key gaps.
     Keys and buttons are filtered out inside kbMoveStart; the resize grip
     keeps its own pointerdown handler. */
  if (el.kbShell) {
    if (window.PointerEvent) {
      el.kbShell.addEventListener('pointerdown', kbMoveStart);
      window.addEventListener('pointermove', kbMoveDrag);
      window.addEventListener('pointerup', kbMoveEnd);
      window.addEventListener('pointercancel', kbMoveEnd);
    } else {
      el.kbShell.addEventListener('mousedown', kbMoveStart);
      window.addEventListener('mousemove', kbMoveDrag);
      window.addEventListener('mouseup', kbMoveEnd);
    }
    window.addEventListener('resize', function () { applyKeyboardPosition(); });
  }

  /* Drag strip: double-click or Home/Enter returns to centred document flow. */
  if (el.kbDrag) {
    el.kbDrag.addEventListener('dblclick', function (e) {
      e.preventDefault();
      resetKeyboardPosition();
    });
    el.kbDrag.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 60 : 20;
      if (e.key === 'ArrowLeft') { e.preventDefault(); nudgeKeyboardPosition(-step, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); nudgeKeyboardPosition(step, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); nudgeKeyboardPosition(0, -step); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); nudgeKeyboardPosition(0, step); }
      else if (e.key === 'Home' || e.key === 'Enter') { e.preventDefault(); resetKeyboardPosition(); }
    });
  }

  /* Passage reflow: a width/font change from window resize or fullscreen
     rebuilds the three visible lines from the current word without resetting
     progress. */
  if (el.textWindow) {
    var passageWidth = el.textWindow.clientWidth;
    var passageFont = window.getComputedStyle(el.textWindow).fontSize;
    var passageTimer = 0;

    var schedulePassageReflow = function () {
      if (!el.textWindow) return;
      var w = el.textWindow.clientWidth;
      var fs = window.getComputedStyle(el.textWindow).fontSize;
      if (Math.abs(w - passageWidth) < 1 && fs === passageFont) return;
      passageWidth = w;
      passageFont = fs;
      clearMeasureCache();
      clearTimeout(passageTimer);
      passageTimer = setTimeout(function () {
        if (!session) return;
        clearMeasureCache();
        reflowLines();
      }, 120);
    };

    if (window.ResizeObserver) {
      new ResizeObserver(schedulePassageReflow).observe(el.textWindow);
    }
    window.addEventListener('resize', schedulePassageReflow, { passive: true });
  }

  el.targetWpm.addEventListener('input', function () {
    var v = Number(el.targetWpm.value) || 40;
    state.settings.targetWpm = v;
    var pct = ((v - 15) / (60 - 15)) * 100;
    el.targetWpm.style.setProperty('--pct', pct + '%');
    el.targetWpmValue.textContent = String(v);
    if (el.speedStat) el.speedStat.title = 'goal ' + v + ' wpm';
    updateMetrics();
    scheduleSave();
  });

  el.layoutSeg.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-layout]');
    if (!btn) return;
    setLayout(btn.dataset.layout);
  });

  el.newTextBtn.addEventListener('click', function () {
    if (isExam()) resetExam(); else newText();
    closeSettings();
    el.capture.focus({ preventScroll: true });
  });

  el.resetBtn.addEventListener('click', resetProgress);

  function onModeClick(e) {
    var btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    setMode(btn.dataset.mode);
  }
  el.modeSwitch.addEventListener('click', onModeClick);
  el.settingsModeSeg.addEventListener('click', onModeClick);

  function onMinutesClick(e) {
    var btn = e.target.closest('button[data-minutes]');
    if (!btn) return;
    chooseExamMinutes(btn.dataset.minutes);
  }
  el.examPresets.addEventListener('click', onMinutesClick);
  el.examDurationSeg.addEventListener('click', onMinutesClick);

  el.hintsBtn.addEventListener('click', function () {
    setHints(!state.settings.hints);
  });
  el.hintsToggle.addEventListener('click', function () {
    setHints(!state.settings.hints);
  });

  el.themeBtn.addEventListener('click', function () {
    if (themePicker.open) closeThemePicker(false); else openThemePicker();
  });

  if (el.themeSearch) {
    el.themeSearch.addEventListener('input', function () {
      themePicker.query = el.themeSearch.value || '';
      themePicker.index = 0;
      renderThemeList();
    });
  }

  if (el.themeList) {
    el.themeList.addEventListener('click', function (e) {
      var item = e.target.closest('.theme-item');
      if (!item) return;
      var id = item.dataset.theme;
      if (!id || THEMES.indexOf(id) === -1) return;
      state.settings.theme = id;
      applyTheme();
      scheduleSave();
      closeThemePicker(true);
    });
  }

  if (el.themeModal) {
    el.themeModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.themeModal) closeThemePicker(false);
    });
  }

  /* Ctrl+Shift+P opens the picker. Chrome may reserve the shortcut for
     DevTools, but the page still receives the key first. */
  window.addEventListener('keydown', function (e) {
    if (!e.shiftKey) return;
    if (!(e.ctrlKey || e.metaKey)) return;
    if (!e.key || e.key.toLowerCase() !== 'p') return;
    if (themePicker.open || otherModalOpen()) return;
    e.preventDefault();
    openThemePicker();
  }, true);

  el.customPasteBtn.addEventListener('click', openCustomModal);
  el.customClose.addEventListener('click', closeCustomModal);
  el.customTextarea.addEventListener('input', updateCustomPreview);
  el.customLoopToggle.addEventListener('click', function () {
    var on = el.customLoopToggle.getAttribute('aria-checked') === 'true';
    el.customLoopToggle.setAttribute('aria-checked', on ? 'false' : 'true');
  });
  el.customStart.addEventListener('click', startCustomSession);
  el.customRetry.addEventListener('click', retryCustom);
  el.customNewText.addEventListener('click', openCustomModal);
  el.customModal.addEventListener('pointerdown', function (e) {
    if (e.target === el.customModal) closeCustomModal();
  });

  el.examResultBtn.addEventListener('click', showExamResult);
  el.examClose.addEventListener('click', hideExamModal);
  el.examRetry.addEventListener('click', function () {
    resetExam();
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  });
  el.examAdaptive.addEventListener('click', function () {
    setMode('adaptive');
  });
  el.examModal.addEventListener('pointerdown', function (e) {
    if (e.target === el.examModal) hideExamModal();
  });

  el.capture.addEventListener('paste', function (e) {
    if (isExam()) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (isExam()) e.preventDefault();
  });

  el.capture.addEventListener('input', function () { drainCapture(); });
  el.capture.addEventListener('compositionend', function () {
    setTimeout(drainCapture, 0);
  });
  el.capture.addEventListener('focus', function () {
    el.typingArea.classList.remove('unfocused');
  });
  el.capture.addEventListener('blur', function () {
    el.typingArea.classList.add('unfocused');
  });
  window.addEventListener('blur', function () {
    el.typingArea.classList.add('unfocused');
    setShiftHeld(false);
  });

  document.addEventListener('keyup', function (e) {
    if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      setShiftHeld(false);
    }
  });
  window.addEventListener('focus', function () {
    if (document.activeElement === el.capture) {
      el.typingArea.classList.remove('unfocused');
    }
  });

  function drainCapture() {
    var value = el.capture.value;
    if (!value) return;
    if (isExam() && exam.ended) { el.capture.value = ''; return; }
    el.capture.value = '';
    handleCommitted(value);
  }

  document.addEventListener('keydown', onKeyDown);

  /* Service worker: http(s) only. Opening index.html straight from file://
     must stay console-clean, so nothing is registered there. */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  /* ------------------------------------------------------------------ boot */

  buildStrip();
  buildKeyboard();
  applyKeyboardWidth();
  applyKeyboardPosition();
  freshExamSource();
  if (isCustom() && !initCustomFromSettings()) state.settings.mode = 'adaptive';
  syncSettingsUI();
  if (isExam()) resetExam(); else newText();
  applyHints();
  applyTheme();
  updateExamClock();

  setInterval(function () {
    if (!session) return;
    if (isExam()) { tickExam(); return; }
    if (session.started) updateMetrics();
  }, PAUSE);

  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    setTimeout(function () {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }, 60);
  }

})();
