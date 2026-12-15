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

  /* Twenty-four eye-friendly themes: the original six, the iconic Keybr and
     Monkeytype palettes, and the Zen/deep-dark set. Legacy ids keep working
     and are migrated to the closest current theme on load. keybr-dark is the
     default. */
  var THEMES = ['keybr-dark', 'keybr-light', 'warm-paper', 'nordic-mist',
    'olive-sage', 'solar-dusk', 'serika-dark', 'serika-light', 'dracula',
    'monokai', 'botanical', 'carbon', 'gruvbox-dark', 'catppuccin',
    'tokyo-night', 'paper-white', 'zen-garden', 'matcha-mist',
    'twilight-ink', 'sandstone-zen', 'obsidian', 'void-amber',
    'abyssal-blue', 'midnight-rose', 'nord', 'bento', 'paper',
    'stealth', 'rose-pine', 'solarized-light', '8008', 'miami-nights',
    'retrocast', 'laser', 'peach-blossom', 'cyberpunk', 'mint',
    'strawberry'];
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
    'solar-dusk': { name: 'Solar Dusk', bg: '#1c242b', accent: '#38bdf8', ink: '#cbd5e1' },
    'serika-dark': { name: 'Serika Dark', bg: '#323437', accent: '#e2b714', ink: '#d1d0c5' },
    'serika-light': { name: 'Serika Light', bg: '#e1e1e3', accent: '#9b7d0e', ink: '#323437' },
    'dracula': { name: 'Dracula', bg: '#282a36', accent: '#bd93f9', ink: '#f8f8f2' },
    'monokai': { name: 'Monokai', bg: '#272822', accent: '#a6e22e', ink: '#f8f8f2' },
    'botanical': { name: 'Botanical', bg: '#425452', accent: '#eaf1f3', ink: '#eaf1f3' },
    'carbon': { name: 'Carbon', bg: '#313131', accent: '#f66e0d', ink: '#f5e6c8' },
    'gruvbox-dark': { name: 'Gruvbox Dark', bg: '#282828', accent: '#fabd2f', ink: '#ebdbb2' },
    'catppuccin': { name: 'Catppuccin Mocha', bg: '#1e1e2e', accent: '#cba6f7', ink: '#cdd6f4' },
    'tokyo-night': { name: 'Tokyo Night', bg: '#1a1b26', accent: '#7aa2f7', ink: '#c0caf5' },
    'paper-white': { name: 'Keybr Classic Light', bg: '#ffffff', accent: '#4a90d9', ink: '#222428' },
    'zen-garden': { name: 'Zen Garden', bg: '#1f2623', accent: '#84a98c', ink: '#d8e2dc' },
    'matcha-mist': { name: 'Matcha Mist', bg: '#252824', accent: '#95b47a', ink: '#e6e4dc' },
    'twilight-ink': { name: 'Twilight Ink', bg: '#1e212b', accent: '#9d8df1', ink: '#d5d9e6' },
    'sandstone-zen': { name: 'Sandstone Zen', bg: '#292521', accent: '#c98a63', ink: '#e8e0d5' },
    'obsidian': { name: 'Obsidian', bg: '#111214', accent: '#56b6c2', ink: '#e2e4e9' },
    'void-amber': { name: 'Void Amber', bg: '#141316', accent: '#e5a93b', ink: '#dfd9d0' },
    'abyssal-blue': { name: 'Abyssal Blue', bg: '#121820', accent: '#4ea8de', ink: '#d6e0eb' },
    'midnight-rose': { name: 'Midnight Rose', bg: '#171318', accent: '#d4728c', ink: '#e6dce2' },
    'nord': { name: 'Nord', bg: '#2e3440', accent: '#88c0d0', ink: '#eceff4' },
    'bento': { name: 'Bento', bg: '#2d394d', accent: '#ff7a90', ink: '#fffaf8' },
    'paper': { name: 'Paper', bg: '#eeeeee', accent: '#444444', ink: '#323232' },
    'stealth': { name: 'Stealth', bg: '#010203', accent: '#7c878e', ink: '#d2d7db' },
    'rose-pine': { name: 'Rose Pine', bg: '#191724', accent: '#ebbcba', ink: '#e0def4' },
    'solarized-light': { name: 'Solarized Light', bg: '#fdf6e3', accent: '#268bd2', ink: '#3c4f56' },
    '8008': { name: '8008', bg: '#333a45', accent: '#f44c7f', ink: '#e9ecf0' },
    'miami-nights': { name: 'Miami Nights', bg: '#18181a', accent: '#5ce1e6', ink: '#f0f0f5' },
    'retrocast': { name: 'Retrocast', bg: '#07585e', accent: '#88dbdf', ink: '#f2f8f8' },
    'laser': { name: 'Laser', bg: '#221b44', accent: '#00d9ff', ink: '#f0e4ff' },
    'peach-blossom': { name: 'Peach Blossom', bg: '#292929', accent: '#f2a898', ink: '#f3ece8' },
    'cyberpunk': { name: 'Cyberpunk', bg: '#1b1429', accent: '#f7e633', ink: '#f0ecff' },
    'mint': { name: 'Mint', bg: '#0d1f1d', accent: '#5eead4', ink: '#e6f7f5' },
    'strawberry': { name: 'Strawberry', bg: '#f6e8ec', accent: '#d63d6c', ink: '#3a2029' }
  };

  /* Canvas colour per theme, mirrored from styles.css. Feeds
     meta[name="theme-color"] so the desktop PWA title bar matches the app. */
  var THEME_BG = {
    'keybr-dark': '#323437',
    'keybr-light': '#f0f0f0',
    'warm-paper': '#f3ede2',
    'nordic-mist': '#242933',
    'olive-sage': '#e8ede7',
    'solar-dusk': '#1c242b',
    'serika-dark': '#323437',
    'serika-light': '#e1e1e3',
    'dracula': '#282a36',
    'monokai': '#272822',
    'botanical': '#425452',
    'carbon': '#313131',
    'gruvbox-dark': '#282828',
    'catppuccin': '#1e1e2e',
    'tokyo-night': '#1a1b26',
    'paper-white': '#ffffff',
    'zen-garden': '#1f2623',
    'matcha-mist': '#252824',
    'twilight-ink': '#1e212b',
    'sandstone-zen': '#292521',
    'obsidian': '#111214',
    'void-amber': '#141316',
    'abyssal-blue': '#121820',
    'midnight-rose': '#171318',
    'nord': '#2e3440',
    'bento': '#2d394d',
    'paper': '#eeeeee',
    'stealth': '#010203',
    'rose-pine': '#191724',
    'solarized-light': '#fdf6e3',
    '8008': '#333a45',
    'miami-nights': '#18181a',
    'retrocast': '#07585e',
    'laser': '#221b44',
    'peach-blossom': '#292929',
    'cyberpunk': '#1b1429',
    'mint': '#0d1f1d',
    'strawberry': '#f6e8ec'
  };

  function syncThemeColor(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    meta.setAttribute('content', THEME_BG[theme] || THEME_BG['keybr-dark']);
  }

  var el = {};
  ['charStrip', 'settingsBtn', 'settingsPop', 'closeSettings', 'targetWpm',
   'targetWpmValue', 'layoutSeg', 'railLayoutSeg', 'layoutNote', 'newTextBtn',
   'resetBtn', 'fontSize', 'fontSizeValue', 'keyboardSize', 'keyboardSizeValue',
   'textWindow', 'typingArea', 'capture', 'activateOverlay', 'activateHint',
   'topWorkspaceBox', 'topWorkspaceHandle', 'wsDrag', 'keyboard',
   'kbShell', 'kbGrip', 'kbDrag', 'kbMove', 'currentKeyTile', 'currentHint',
   'currentProgress', 'currentProgressFill',
   'lastSpeedValue', 'topSpeedValue', 'learningRateValue', 'accuracyStatus',
   'dailyGoalFill', 'dailyGoalText', 'dailyGoalMinutes', 'dailyGoalMinutesValue',
   'insightsBtn', 'insightsModal', 'insightsClose', 'insightsCards', 'insightsPsc',
   'insightsChart', 'insightsChartNote', 'insightsKeys', 'insightsLayout',
   'insightsPracticeBtn', 'insightsConjunctsBtn', 'insightsNumeralsBtn',
   'insightsExportBtn', 'insightsClearBtn', 'insightsNote',
   'drillRow', 'drillFilterGroup',
   'wpmValue', 'accValue', 'consistencyValue', 'consistencyStat', 'scoreValue',
   'scoreLabel', 'scoreUnit',
   'modeSwitch', 'settingsModeSeg', 'modeNote', 'targetField',
   'passageModeSeg', 'behaviorSeg', 'railBehaviorSeg', 'behaviorNote',
   'roundToast', 'roundWpm', 'roundAcc', 'roundScore', 'roundConsistency', 'roundFocus',
   'speedStat', 'accStat', 'scoreStat',
   'themeBtn', 'themeModal', 'themeSearch', 'themeList',
   'themeTriggerName', 'themeTriggerPill',
   'examBar', 'examClock', 'examStatus', 'examPresets', 'examStrictBtn', 'examResultBtn',
   'examDurationField', 'examDurationSeg', 'strictPscField', 'strictPscToggle', 'hintsBtn', 'hintsToggle',
   'spaceDotsToggle', 'keyColorsToggle',
   'examModal', 'examClose', 'examRetry', 'examAdaptive', 'examNet', 'examBadge',
   'examGross', 'examAcc', 'examPenalty', 'examMargin', 'examBackspaces',
   'examWords', 'examWrong', 'examKeys', 'examTime',
   'examBest', 'examMeta',
   'customBar', 'customStatus', 'customPasteBtn', 'customModal', 'customClose',
   'customTextarea', 'customNote', 'customLoopToggle', 'customStart',
   'customDoneModal', 'customDoneWpm', 'customDoneAccuracy', 'customDoneScore',
   'customDoneTime', 'customRetry', 'customNewText'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  /* ---------------------------------------------------------------- state */

  var LAYOUTS = ['romanized', 'traditional', 'english'];

  function defaultFontSize() {
    try {
      if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
        return 20;
      }
    } catch (e) { /* matchMedia is optional */ }
    return 24;
  }

  /* Keybr-style EWMA learning constants. Latency is smoothed with
     alpha 0.18 from a conservative 450 ms prior (about 27 wpm) so a handful
     of lucky fast hits cannot fake mastery; long pauses are ignored. */
  var EWMA_ALPHA = 0.18;
  var EWMA_INIT_MS = 450;
  var EWMA_MAX_PAUSE_MS = 2500;
  var EWMA_MIN_DT_MS = 25;
  var MASTER_MIN_HITS = 12;
  var MASTER_MAX_ERR = 0.08;
  var TARGET_WPM_MIN = 20;
  var TARGET_WPM_MAX = 80;
  var BIGRAM_CAP = 150;

  function defaultTargetWpmFor(layout) {
    return layout === 'english' ? 35 : 25;
  }

  function clampTargetWpm(value, fallback) {
    var v = Number(value);
    if (!isFinite(v)) v = Number(fallback);
    if (!isFinite(v)) v = 25;
    return Math.max(TARGET_WPM_MIN, Math.min(TARGET_WPM_MAX, Math.round(v)));
  }

  function currentTargetWpm() {
    var fallback = defaultTargetWpmFor(state.settings.layout);
    return clampTargetWpm(state.settings.targetWpm, fallback);
  }

  function defaults() {
    return {
      v: 1,
      settings: {
        layout: 'romanized', targetWpm: 25, targetWpmCustom: false,
        mode: 'adaptive', hints: true, examMinutes: 5, theme: 'keybr-dark',
        passageMode: 'two-line', typingBehavior: 'flow',
        fontSize: defaultFontSize(),
        customText: '', customLoop: false, keyboardWidth: 680, keyboardPos: null,
        passagePos: null, showSpaceDots: true, keyColors: true,
        dailyGoalMinutes: 15, strictPsc: false, drillPreset: 'all'
      },
      /* Unlocked key progress is kept per layout, so English practice can
         never overwrite the Devanagari confidence tiles (or vice versa).
         Each layout also carries a `bigrams` map (prev char -> curr char
         EWMA latency) used to surface conjunct/transition bottlenecks. */
      progress: {
        romanized: { bigrams: {} },
        traditional: { bigrams: {} },
        english: { bigrams: {} }
      },
      best: { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0 },
      totals: { keys: 0, correct: 0, wrong: 0 },
      /* Insights history: last 50 finished adaptive rounds / PSC exams,
         plus active practice minutes keyed by local calendar date. Older
         profiles simply start with empty collections. */
      history: [],
      daily: {}
    };
  }

  /* Sanitise one stored char entry. Older profiles have no EWMA fields at
     all: latency falls back to the legacy average (time / samples) or the
     conservative 450 ms prior, and the error EWMA to the historical miss
     rate, so migration never crashes and never grants free mastery. */
  function sanitizeCharStat(st) {
    var h = Math.max(0, Number(st.h) | 0), m = Math.max(0, Number(st.m) | 0);
    var n = h + m;
    var out = { h: h, m: m };
    var time = Number(st.time), samples = Number(st.samples);
    if (isFinite(time) && time >= 0) out.time = time;
    if (isFinite(samples) && samples >= 0) out.samples = samples | 0;
    var ewmaMs = Number(st.ewmaMs);
    if (!(isFinite(ewmaMs) && ewmaMs > 0)) {
      ewmaMs = (out.time && out.samples) ? out.time / out.samples : EWMA_INIT_MS;
    }
    out.ewmaMs = Math.max(20, Math.min(5000, ewmaMs));
    var ewmaErr = Number(st.ewmaErr);
    if (!(isFinite(ewmaErr) && ewmaErr >= 0 && ewmaErr <= 1)) {
      ewmaErr = n ? m / n : 0;
    }
    out.ewmaErr = Math.max(0, Math.min(1, ewmaErr));
    return out;
  }

  function readCharMap(src) {
    var out = {};
    if (!src || typeof src !== 'object') return out;
    Object.keys(src).forEach(function (ch) {
      if (ch === 'bigrams') return; /* sibling map, read separately */
      var st = src[ch];
      if (!st || typeof st !== 'object') return;
      var h = Number(st.h), m = Number(st.m);
      if (isFinite(h) && isFinite(m) && h >= 0 && m >= 0) {
        out[ch] = sanitizeCharStat(st);
      }
    });
    return out;
  }

  function readBigramMap(src) {
    var out = {};
    if (!src || typeof src !== 'object') return out;
    var rows = [];
    Object.keys(src).forEach(function (key) {
      var st = src[key];
      if (!st || typeof st !== 'object') return;
      var ewmaMs = Number(st.ewmaMs);
      if (!(isFinite(ewmaMs) && ewmaMs > 0)) ewmaMs = EWMA_INIT_MS;
      var ewmaErr = Number(st.ewmaErr);
      if (!(isFinite(ewmaErr) && ewmaErr >= 0 && ewmaErr <= 1)) ewmaErr = 0;
      var n = Number(st.n);
      if (!(isFinite(n) && n >= 0)) n = (Number(st.h) || 0) + (Number(st.m) || 0);
      rows.push({
        key: key,
        value: {
          ewmaMs: Math.max(20, Math.min(5000, ewmaMs)),
          ewmaErr: Math.max(0, Math.min(1, ewmaErr)),
          n: n | 0,
          h: Math.max(0, Number(st.h) | 0),
          m: Math.max(0, Number(st.m) | 0)
        }
      });
    });
    /* Keep only the most practised pairs (the live cap is 150). */
    rows.sort(function (a, b) { return b.value.n - a.value.n; });
    rows.slice(0, BIGRAM_CAP).forEach(function (row) { out[row.key] = row.value; });
    return out;
  }

  /* Local calendar date (YYYY-MM-DD) used as the daily-goal/history key. */
  function todayKey(date) {
    var d = date || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' +
      (day < 10 ? '0' : '') + day;
  }

  function readHistory(src) {
    var out = [];
    if (!Array.isArray(src)) return out;
    src.forEach(function (row) {
      if (!row || typeof row !== 'object') return;
      var wpm = Number(row.wpm), acc = Number(row.acc);
      if (!isFinite(wpm) || wpm < 0) wpm = 0;
      if (!isFinite(acc) || acc < 0) acc = 0;
      out.push({
        ts: isFinite(Number(row.ts)) ? Number(row.ts) : 0,
        date: typeof row.date === 'string' ? row.date : '',
        mode: row.mode === 'psc' ? 'psc' : 'adaptive',
        layout: LAYOUTS.indexOf(row.layout) !== -1 ? row.layout : 'romanized',
        wpm: Math.min(999, wpm),
        acc: Math.min(100, acc),
        score: isFinite(Number(row.score)) ? Math.max(0, Number(row.score)) : 0,
        consistency: isFinite(Number(row.consistency))
          ? Math.max(0, Math.min(100, Number(row.consistency))) : 100,
        minutes: isFinite(Number(row.minutes))
          ? Math.max(0, Math.min(1440, Number(row.minutes))) : 0
      });
    });
    return out.slice(-50);
  }

  function readDaily(src) {
    var out = {};
    if (!src || typeof src !== 'object') return out;
    Object.keys(src).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      var v = Number(src[key]);
      if (isFinite(v) && v >= 0) out[key] = Math.min(1440, v);
    });
    return out;
  }

  function loadState() {
    var s = defaults();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return s;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return s;

      if (saved.settings) {
        if (LAYOUTS.indexOf(saved.settings.layout) !== -1) {
          s.settings.layout = saved.settings.layout;
        }
        var tw = Number(saved.settings.targetWpm);
        if (isFinite(tw) && saved.settings.targetWpm != null && saved.settings.targetWpm !== '') {
          /* A saved value (even an old 15-60 one) is the user's explicit goal;
             clamp it into the current 20-80 range and remember it was chosen,
             so a later layout switch does not silently overwrite it. */
          s.settings.targetWpm = clampTargetWpm(tw, defaultTargetWpmFor(s.settings.layout));
          s.settings.targetWpmCustom = saved.settings.targetWpmCustom !== false;
        } else {
          /* Older profile without a target: default by layout (25 wpm for
             the Nepali layouts, 35 wpm for English). */
          s.settings.targetWpm = defaultTargetWpmFor(s.settings.layout);
          s.settings.targetWpmCustom = false;
        }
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
        var pm = normalizePassageMode(saved.settings.passageMode);
        if (pm) s.settings.passageMode = pm;
        var tb = normalizeBehavior(saved.settings.typingBehavior || saved.settings.behavior);
        if (tb) s.settings.typingBehavior = tb;
        var em = Number(saved.settings.examMinutes);
        if (em === 1 || em === 2 || em === 5) s.settings.examMinutes = em;
        if (saved.settings.theme != null) {
          s.settings.theme = normalizeTheme(saved.settings.theme);
        }
        var fs = Number(saved.settings.fontSize);
        if (isFinite(fs)) s.settings.fontSize = clampFontSize(fs);
        var dg = Number(saved.settings.dailyGoalMinutes);
        if (isFinite(dg)) {
          s.settings.dailyGoalMinutes = Math.max(5, Math.min(120, Math.round(dg)));
        }
        var kw = Number(saved.settings.keyboardWidth);
        if (isFinite(kw) && kw > 0) {
          s.settings.keyboardWidth = Math.max(420, Math.min(960, kw));
        }
        /* keyboardPos is null while the keyboard sits in normal document flow. */
        var kp = saved.settings.keyboardPos;
        if (kp && typeof kp === 'object') {
          var kx = Number(kp.x), ky = Number(kp.y);
          if (isFinite(kx) && isFinite(ky)) {
            s.settings.keyboardPos = { x: Math.round(kx), y: Math.round(ky) };
          }
        }
        var pp = saved.settings.passagePos;
        if (pp && typeof pp === 'object') {
          var px = Number(pp.x), py = Number(pp.y);
          if (isFinite(px) && isFinite(py)) {
            s.settings.passagePos = { x: Math.round(px), y: Math.round(py) };
          }
        }
        if (typeof saved.settings.showSpaceDots === 'boolean') {
          s.settings.showSpaceDots = saved.settings.showSpaceDots;
        }
        if (typeof saved.settings.keyColors === 'boolean') {
          s.settings.keyColors = saved.settings.keyColors;
        }
        if (typeof saved.settings.strictPsc === 'boolean') {
          s.settings.strictPsc = saved.settings.strictPsc;
        }
        if (saved.settings.drillPreset === 'all' ||
            saved.settings.drillPreset === 'conjuncts' ||
            saved.settings.drillPreset === 'numerals') {
          s.settings.drillPreset = saved.settings.drillPreset;
        }
      }

      /* Per-layout progress. Older profiles kept one shared `chars` map; it is
         copied into both Nepali layouts on migration. */
      if (saved.progress && typeof saved.progress === 'object') {
        LAYOUTS.forEach(function (layout) {
          if (saved.progress[layout]) {
            var rawMap = saved.progress[layout];
            s.progress[layout] = readCharMap(rawMap);
            s.progress[layout].bigrams = readBigramMap(rawMap && rawMap.bigrams);
          }
        });
      } else if (saved.chars && typeof saved.chars === 'object') {
        var legacy = readCharMap(saved.chars);
        legacy.bigrams = {};
        s.progress.romanized = legacy;
        s.progress.traditional = readCharMap(saved.chars);
        s.progress.traditional.bigrams = {};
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

      s.history = readHistory(saved.history);
      s.daily = readDaily(saved.daily);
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

  function isEnglish() {
    return state.settings.layout === 'english';
  }

  function isTraditional() {
    return state.settings.layout === 'traditional';
  }

  /* Live key-progress map for the active layout. */
  function activeProgress() {
    var map = state.progress[state.settings.layout];
    if (!map) map = state.progress[state.settings.layout] = {};
    if (!map.bigrams || typeof map.bigrams !== 'object') map.bigrams = {};
    return map;
  }

  /* Bigram EWMA map for the active layout (keyed by prev + '\x01' + curr). */
  function activeBigrams() {
    return activeProgress().bigrams;
  }

  function bigramKey(prev, curr) {
    return prev + '\u0001' + curr;
  }

  /* Get (creating and EWMA-initialising) the stored stats for one char. */
  function ensureCharStat(map, ch) {
    var st = map[ch];
    if (!st || typeof st !== 'object') {
      st = map[ch] = { h: 0, m: 0, ewmaMs: EWMA_INIT_MS, ewmaErr: 0 };
      return st;
    }
    if (!(isFinite(Number(st.ewmaMs)) && Number(st.ewmaMs) > 0)) {
      st.ewmaMs = (st.time && st.samples) ? st.time / st.samples : EWMA_INIT_MS;
    }
    if (!(isFinite(Number(st.ewmaErr)) && Number(st.ewmaErr) >= 0 && Number(st.ewmaErr) <= 1)) {
      var n0 = (Number(st.h) || 0) + (Number(st.m) || 0);
      st.ewmaErr = n0 ? (Number(st.m) || 0) / n0 : 0;
    }
    if (!isFinite(Number(st.h))) st.h = 0;
    if (!isFinite(Number(st.m))) st.m = 0;
    return st;
  }

  /* Exam mode runtime. `exam` is the clock/result state; `examSource` streams
     sentence words into the normal line builder. */
  var exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
  var examSource = null;
  var PSC_FALLBACK = ['नेपाल सरकारले बजेट विनियोजन गरेको छ।'];
  var ENGLISH_PSC_FALLBACK = ['The Public Service Commission conducts practical typing examinations.'];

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

  /* ---------------------------------------------------------- drill options */
  /* Passage length (Adaptive only): finite two-line rounds by default, or the
     older endless three-line scroll. Typing strictness: Monkeytype-style flow
     (a mistake is marked and the caret moves on; Backspace edits) or
     Keybr-style stop-on-error (a mistake is flashed and the caret holds). */
  function normalizePassageMode(value) {
    if (value === 'endless') return 'endless';
    if (value === 'two-line' || value === '2-line' || value === 'finite' ||
        value === 'round') return 'two-line';
    return null;
  }

  function normalizeBehavior(value) {
    if (value === 'flow' || value === 'monkeytype') return 'flow';
    if (value === 'stop-on-error' || value === 'keybr' || value === 'stop') {
      return 'stop-on-error';
    }
    return null;
  }

  function typingBehavior() {
    return state.settings.typingBehavior === 'stop-on-error'
      ? 'stop-on-error' : 'flow';
  }

  function isFlowTyping() { return typingBehavior() === 'flow'; }

  function isFiniteRound() {
    return state.settings.mode === 'adaptive' &&
      state.settings.passageMode !== 'endless';
  }

  function examDurationMs() {
    return (state.settings.examMinutes || 5) * 60000;
  }

  /* ------------------------------------------------------------- character */
  /* Frequency order: most used Nepali characters first.                   */

  var NEPALI_CHAR_LIST = (function () {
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

  /* English keys in Keybr's exact frequency progression order: core vowels
     and consonants unlock first, rare keys (w f z v x q j) last. */
  var ENGLISH_CHAR_LIST = 'e n i a r l t o s u d y c g h p m k b w f z v x q j'.split(' ');

  function currentCharList() {
    return isEnglish() ? ENGLISH_CHAR_LIST : NEPALI_CHAR_LIST;
  }

  /* Latin letters in English practice, Devanagari everywhere else. */
  function practiseChar(ch) {
    return isEnglish() ? /^[a-z]$/.test(ch) : /[\u0900-\u097F]/.test(ch);
  }

  /* ---- EWMA confidence model (Keybr-style) --------------------------------
     Per-key speed is the EWMA inter-keystroke latency converted with the
     standard 60000 / (ms * 5) formula. Confidence is that speed relative to
     the target WPM, penalised by the EWMA error rate: a key typed at the
     target pace with almost no errors sits at 1.0; slower (or messier) keys
     fall below it, however accurate they once were. */

  function charHits(st) {
    if (!st) return 0;
    var n = (Number(st.h) || 0) + (Number(st.m) || 0);
    var samples = Number(st.samples) || 0;
    return Math.max(n, samples);
  }

  function charEwmaMs(st) {
    if (!st) return 0;
    var ms = Number(st.ewmaMs);
    if (isFinite(ms) && ms > 0) return ms;
    if (st.time && st.samples) return st.time / st.samples;
    return EWMA_INIT_MS;
  }

  function charEwmaErr(st) {
    if (!st) return 0;
    var err = Number(st.ewmaErr);
    if (isFinite(err) && err >= 0 && err <= 1) return err;
    var n = (Number(st.h) || 0) + (Number(st.m) || 0);
    return n ? (Number(st.m) || 0) / n : 0;
  }

  function keyWpmFor(st) {
    if (!st || charHits(st) === 0) return 0;
    var ms = charEwmaMs(st);
    if (!(ms > 0)) return 0;
    return 60000 / (ms * 5);
  }

  function confidenceFor(st) {
    if (!st || charHits(st) === 0) return 0;
    var ratio = keyWpmFor(st) / currentTargetWpm();
    return ratio * (1 - charEwmaErr(st));
  }

  function confidence(ch) {
    return confidenceFor(activeProgress()[ch]);
  }

  /* Mastered (emerald) needs pace AND cleanliness AND evidence. Because the
     level is derived live from the EWMA values, a mastered key that slows
     below target or starts missing is demoted automatically on the next
     render -- and its word weight rises again until it recovers. */
  function isMastered(ch) {
    var st = activeProgress()[ch];
    if (!st) return false;
    return confidenceFor(st) >= 1 &&
      charEwmaErr(st) < MASTER_MAX_ERR &&
      charHits(st) >= MASTER_MIN_HITS;
  }

  function charLevel(ch) {
    var st = activeProgress()[ch];
    var c = confidence(ch);
    if (!st || (Number(st.h) + Number(st.m)) === 0 && charHits(st) === 0) {
      return { cls: 'locked', value: 0 };
    }
    if (!st || charHits(st) === 0) {
      return { cls: 'locked', value: 0 };
    }
    var n = (Number(st.h) || 0) + (Number(st.m) || 0);
    var acc = n ? (Number(st.h) || 0) / n : 1;
    /* Progression: untouched -> weak (red) -> progressing (teal/sage) ->
       mastered (emerald). */
    if (isMastered(ch)) return { cls: 'master', value: c };
    if (c < 0.35 || (acc < 0.55 && n >= 2)) return { cls: 'weak', value: c };
    return { cls: 'learn', value: c };
  }

  /* ---- progression unlocking (Keybr-style) -------------------------------
     Keys unlock strictly in list order (frequency order for Nepali, Keybr's
     letter order for English). A starter set is unlocked immediately; the next
     locked key only unlocks once every currently unlocked key reaches mastery,
     so PSC Exam or Custom text hits never break adaptive progression. */
  var INITIAL_UNLOCKED = { english: 8, nepali: 8 };

  function unlockedCount() {
    var list = currentCharList();
    var seed = isEnglish() ? INITIAL_UNLOCKED.english : INITIAL_UNLOCKED.nepali;
    var count = Math.min(list.length, seed);
    while (count < list.length) {
      var allMastered = true;
      for (var i = 0; i < count; i++) {
        if (!isMastered(list[i])) { allMastered = false; break; }
      }
      if (!allMastered) break;
      count++;
    }
    return count;
  }

  /* Continuous Keybr confidence ramp: 0% terracotta-red -> 50% olive -> 100% emerald. */
  function keybrTileColor(c) {
    var t = Math.max(0, Math.min(1, Number(c) || 0));
    var h = Math.round(8 + t * 126);
    var s = Math.round(42 - Math.sin(t * Math.PI) * 6);
    var l = Math.round(42 - t * 6);
    return 'hsl(' + h + ', ' + s + '%, ' + l + '%)';
  }

  var adaptiveCache = null;
  var adaptiveCacheKey = '';

  function invalidateAdaptive() {
    adaptiveCache = null;
    adaptiveCacheKey = '';
  }

  /* Snapshot of the adaptive state for one round of word picking: which keys
     are unlocked, the newest unlocked key, the weakest unlocked key (the
     "current key" to drill), and per-key confidence for the whole strip. */
  function adaptiveContext() {
    var key = state.settings.layout + ':' + currentTargetWpm();
    if (adaptiveCache && adaptiveCacheKey === key) return adaptiveCache;
    var list = currentCharList();
    var count = unlockedCount();
    var unlocked = {};
    var conf = {};
    var weakest = null, weakestConf = Infinity;
    var i, ch;
    for (i = 0; i < list.length; i++) {
      ch = list[i];
      conf[ch] = confidence(ch);
    }
    for (i = 0; i < count; i++) {
      ch = list[i];
      unlocked[ch] = true;
      /* Ties go to the newest key: scan in order and replace on <=. */
      if (conf[ch] <= weakestConf) { weakestConf = conf[ch]; weakest = ch; }
    }
    adaptiveCache = {
      list: list, count: count, unlocked: unlocked, conf: conf,
      newest: count ? list[count - 1] : null,
      weakest: weakest
    };
    adaptiveCacheKey = key;
    return adaptiveCache;
  }

  function bigramConfidence(entry) {
    if (!entry || !(Number(entry.ewmaMs) > 0)) return 0;
    var wpm = 60000 / (Number(entry.ewmaMs) * 5);
    return (wpm / currentTargetWpm()) * (1 - charEwmaErr(entry));
  }

  /* ------------------------------------------------------------ word picker */

  var CONJUNCT_WORDS = NT.WORDS.filter(function (w) {
    return w.indexOf('\u094d') !== -1;
  });

  var NUMERAL_WORDS = NT.WORDS.filter(function (w) {
    return /[०-९]/.test(w) || w === 'रु' || w.indexOf('रु ') === 0 ||
      w.indexOf('मिति') === 0 || w === 'असार मसान्त';
  });

  function currentDrillPreset() {
    var p = state && state.settings && state.settings.drillPreset;
    return (p === 'conjuncts' || p === 'numerals') ? p : 'all';
  }

  function activeWords() {
    if (isEnglish()) return NT.ENGLISH_WORDS || [];
    if (state.settings.mode === 'adaptive') {
      var preset = currentDrillPreset();
      if (preset === 'conjuncts' && CONJUNCT_WORDS.length) return CONJUNCT_WORDS;
      if (preset === 'numerals' && NUMERAL_WORDS.length) {
        if (state.settings.layout === 'romanized' &&
            Array.isArray(NT.ROMANIZED_DATE_WORDS) && NT.ROMANIZED_DATE_WORDS.length) {
          return NUMERAL_WORDS.concat(NT.ROMANIZED_DATE_WORDS);
        }
        return NUMERAL_WORDS;
      }
    }
    return NT.WORDS;
  }

  function wordWeight(word, ctx) {
    if (!ctx) ctx = adaptiveContext();
    var weight = 1;
    var seen = {};
    var chars = Array.from(NT.normalize(word));
    var map = activeProgress();
    var bigrams = activeBigrams();
    var hasWeakest = false;
    var lockedChars = 0;
    chars.forEach(function (ch) {
      if (seen[ch]) return;
      seen[ch] = true;
      if (!practiseChar(ch)) return;
      var key = isEnglish() ? ch.toLowerCase() : ch;
      if (!practiseChar(key)) return;
      var c = ctx.conf[key] != null ? ctx.conf[key] : confidence(key);
      var weakness = 1 - Math.min(1, Math.max(0, c));
      if (key === ctx.weakest) {
        hasWeakest = true;
        weight += 8 + weakness * 6;
      } else if (key === ctx.newest) {
        weight += 5 + weakness * 4;
      } else if (ctx.unlocked[key]) {
        weight += weakness * weakness * 4;
        if (!map[key] || charHits(map[key]) === 0) weight += 2;
        else if (c < 0.45) weight += 2;              /* struggling/demoted */
      } else {
        lockedChars++;
      }
    });
    /* Keybr-style bottleneck concentration: heavily favour words containing
       the single weakest unlocked key so speed climbs rapidly on it. */
    if (hasWeakest) weight *= 4.5;
    if (lockedChars > 0) weight *= Math.pow(0.15, lockedChars);
    /* Slow tracked transitions (t->h, क->्, ्->ष, ...) pull their words in. */
    for (var i = 1; i < chars.length; i++) {
      var prev = chars[i - 1], curr = chars[i];
      if (isEnglish()) { prev = prev.toLowerCase(); curr = curr.toLowerCase(); }
      if (!practiseChar(prev) || !practiseChar(curr)) continue;
      var entry = bigrams[bigramKey(prev, curr)];
      if (!entry) continue;
      var bc = bigramConfidence(entry);
      if (bc < 1) weight += (1 - bc) * 2.5;
      if (Number(entry.ewmaMs) > EWMA_INIT_MS) weight += 0.5;
    }
    if (word.length >= 9) weight *= 0.7;           /* keep lines moving */
    return weight;
  }

  function lockedCharCount(word, unlocked) {
    var chars = Array.from(NT.normalize(word));
    var n = 0;
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (!practiseChar(ch)) continue;
      var key = isEnglish() ? ch.toLowerCase() : ch;
      if (practiseChar(key) && !unlocked[key]) n++;
    }
    return n;
  }

  function pickWord(avoid) {
    var words = activeWords();
    if (!words.length) return '';
    var ctx = adaptiveContext();
    var pool = words;

    /* Keybr strict unlocked-only filtering in All Adaptive mode: keep the
       passage strictly inside unlocked letters whenever enough words exist. */
    if (state.settings.mode === 'adaptive' &&
        (isEnglish() || currentDrillPreset() === 'all')) {
      var strictPool = [];
      var nearPool = [];
      for (var k = 0; k < words.length; k++) {
        var lc = lockedCharCount(words[k], ctx.unlocked);
        if (lc === 0) strictPool.push(words[k]);
        else if (lc === 1) nearPool.push(words[k]);
      }
      if (strictPool.length >= 12) pool = strictPool;
      else if (strictPool.length + nearPool.length >= 12) pool = strictPool.concat(nearPool);
    }

    var total = 0, i, w;
    var weights = new Array(pool.length);
    for (i = 0; i < pool.length; i++) {
      w = pool[i];
      weights[i] = (w === avoid) ? 0 : wordWeight(w, ctx);
      total += weights[i];
    }
    if (total <= 0) return pool[(Math.random() * pool.length) | 0];

    var r = Math.random() * total;
    for (i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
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
  var measureFontSynced = false;

  function syncMeasureFont() {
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
    measureFontSynced = true;
  }

  function measure(text) {
    if (!text) return 0;
    if (measureCache[text] != null) return measureCache[text];

    var width = 0;
    try {
      if (!measureNode || !measureFontSynced) syncMeasureFont();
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
    measureFontSynced = false;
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
      /* Per-cluster typing history, so Backspace can undo exactly the
         keystrokes, progress record and word result this cluster produced. */
      steps: [], flashError: false, hadError: false, resultOk: null, skipped: false,
      correctKeys: 0, wrongKeys: 0,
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

  function examPool() {
    if (isEnglish()) {
      return (NT.ENGLISH_PSC_PASSAGES && NT.ENGLISH_PSC_PASSAGES.length)
        ? shuffled(NT.ENGLISH_PSC_PASSAGES)
        : ENGLISH_PSC_FALLBACK.slice();
    }
    var passages = (NT.PSC_PASSAGES && NT.PSC_PASSAGES.length)
      ? shuffled(NT.PSC_PASSAGES) : [];
    var sentences = (NT.PSC_SENTENCES && NT.PSC_SENTENCES.length)
      ? shuffled(NT.PSC_SENTENCES) : [];
    var pool = passages.concat(sentences);
    return pool.length ? pool : PSC_FALLBACK.slice();
  }

  function freshExamSource() {
    examSource = { pool: examPool(), words: [] };
    return examSource;
  }

  function nextExamWord() {
    if (!examSource) freshExamSource();
    var guard = 0;
    while (!examSource.words.length && guard++ < 20) {
      if (!examSource.pool.length) {
        examSource.pool = examPool();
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
    if (!words.length) words.push(nextExamWord() || (isEnglish() ? 'office' : 'नेपाल'));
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
    if (layout === 'english') {
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
        .forEach(function (ch) { set[ch] = true; });
    } else if (layout === 'romanized') {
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
      if (layout === 'english') {
        var english = NT.bestEnglishKeyFor(remaining);
        out = english ? english.out : null;
      } else if (layout === 'romanized') {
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

  /* One finite Adaptive round: 18–22 picked words split greedily into at
     most two budget-width lines (the usual desktop shape). Completing the
     second line records the round and loads the next block. */
  function makeRoundLines() {
    var budget = lineBudget();
    var target = 18 + ((Math.random() * 5) | 0);
    var words = [];
    var last = session ? session.lastWord : '';
    var guard = 0;
    while (words.length < target && guard++ < 200) {
      var picked = pickWord(last);
      if (!picked) break;
      words.push(picked);
      last = picked;
    }
    /* Corpus phrases contain spaces, so count the round by space-separated
       tokens and keep it inside the ~16–22 word block either way. */
    var tokens = function (list) {
      return list.reduce(function (n, w) {
        return n + String(w).split(/\s+/).filter(Boolean).length;
      }, 0);
    };
    while (words.length && tokens(words) > 22) words.pop();
    guard = 0;
    while (words.length && tokens(words) < 16 && guard++ < 80) {
      var extra = pickWord(last);
      if (!extra) break;
      words.push(extra);
      last = extra;
    }
    if (session && words.length) session.lastWord = words[words.length - 1];

    var linesWords = [];
    var cur = [];
    var width = 0;
    words.forEach(function (word) {
      var add = measure((cur.length ? ' ' : '') + word);
      if (cur.length && width + add > budget) {
        linesWords.push(cur);
        cur = [];
        width = 0;
        add = measure(word);
      }
      cur.push(word);
      width += add;
    });
    if (cur.length) linesWords.push(cur);
    /* On a narrow column the target can need more than two lines; the round
       is the first two, which still reads as a short Keybr block. */
    linesWords = linesWords.slice(0, 2);
    session.roundTotalWords = linesWords.reduce(function (n, lw) { return n + lw.length; }, 0);
    return linesWords.map(function (lw) { return clustersFromWords(lw); });
  }

  function countLineWords(lines) {
    var seen = {};
    var n = 0;
    (lines || []).forEach(function (line) {
      line.forEach(function (cl) {
        if (cl.wordId != null && !seen[cl.wordId]) { seen[cl.wordId] = true; n++; }
      });
    });
    return n;
  }

  function currentLine() {
    return session ? session.lines[session.activeLine || 0] : null;
  }
  function currentCluster() {
    var line = currentLine();
    return line ? line[session.clusterIndex] || null : null;
  }

  /* ------------------------------------------------------------- rendering */

  var renderedLinesRef = null;

  function clusterClassName(cl, isCurrent) {
    var cls = 'g';
    if (cl.text === ' ') cls += ' space';
    if (cl.done) cls += ' done';
    if (cl.done && cl.hadError && !cl.error && !cl.skipped) {
      cls += ' had-error corrected-err';
    }
    if (cl.error) cls += ' error err';
    else if (cl.skipped) cls += ' skipped';
    if (cl.flashError && !cl.done) cls += ' flash-error err';
    if (isCurrent) cls += ' current';
    return cls;
  }

  function renderLines() {
    var active = session.activeLine || 0;
    var lines = session.lines;
    el.textWindow.classList.toggle('round-mode', !!(session && session.finiteRound));

    /* Fast incremental path: when the same line arrays are already mounted,
       only patch changed className strings instead of rebuilding the DOM. */
    var canPatch = renderedLinesRef && renderedLinesRef.length === lines.length;
    if (canPatch) {
      for (var pi = 0; pi < lines.length; pi++) {
        if (renderedLinesRef[pi] !== lines[pi] || !lines[pi]._row ||
            lines[pi]._row.parentNode !== el.textWindow) {
          canPatch = false;
          break;
        }
      }
    }

    if (canPatch) {
      for (var li = 0; li < lines.length; li++) {
        var line = lines[li];
        var rowCls = 'line ' + (li < active ? 'prev' : li === active ? 'current' : 'next');
        if (line._row.className !== rowCls) line._row.className = rowCls;
        for (var ci = 0; ci < line.length; ci++) {
          var cl = line[ci];
          if (!cl._el) { canPatch = false; break; }
          var spanCls = clusterClassName(cl, li === active && ci === session.clusterIndex);
          if (cl._el.className !== spanCls) cl._el.className = spanCls;
        }
        if (!canPatch) break;
      }
      if (canPatch) {
        updateCurrentKey();
        return;
      }
    }

    var frag = document.createDocumentFragment();
    lines.forEach(function (line, li) {
      var row = document.createElement('div');
      row.className = 'line ' + (li < active ? 'prev' : li === active ? 'current' : 'next');
      line._row = row;
      line.forEach(function (cl, ci) {
        var span = document.createElement('span');
        span.className = clusterClassName(cl, li === active && ci === session.clusterIndex);
        span.textContent = cl.text;
        cl._el = span;
        row.appendChild(span);
      });
      frag.appendChild(row);
    });
    /* The activation overlay lives inside the passage window, so it has to
       survive every re-render of the lines. */
    var overlay = el.activateOverlay;
    el.textWindow.textContent = '';
    el.textWindow.appendChild(frag);
    if (overlay) el.textWindow.appendChild(overlay);
    renderedLinesRef = lines.slice();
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

    /* A larger font can turn three lines into five or six. Only the first
       three are ever visible, so keep exactly the room that is left and let
       the rest be regenerated: dropped clusters are still untyped. A finite
       round keeps its two-line shape instead of growing a lookahead line. */
    var finite = !!session.finiteRound;
    var room = Math.max(1, (finite ? 2 : 3) - active);
    if (rebuilt.length > room) rebuilt = rebuilt.slice(0, room);

    session.lines = session.lines.slice(0, active).concat(rebuilt);
    session.clusterIndex = Math.max(0, session.clusterIndex - start);
    if (finite) {
      while (session.lines.length < 2) session.lines.push(makeLine());
      session.roundTotalWords = countLineWords(session.lines);
    } else {
      while (session.lines.length < 3) session.lines.push(makeLine());
    }

    renderLines();
    updateHints();
  }

  /* The code point the next keystroke completes. Shown as a live tile in the
     metadata block with a quiet status hint, and mirrored by the outlined tile
     in the All-keys strip and the ringed key on the keyboard. */
  function updateCurrentKey() {
    if (!el.currentKeyTile) return;
    var ctx = adaptiveContext();
    var progCh = ctx.weakest || '';
    var st = progCh ? activeProgress()[progCh] : null;
    var c = progCh ? confidenceFor(st) : 0;
    var hits = charHits(st);
    var cl = currentCluster();
    var glyph = '';
    if (state.settings.mode === 'adaptive' && progCh) {
      glyph = isEnglish() ? progCh.toUpperCase() : progCh;
      el.currentKeyTile.title = glyph + ' · ' + Math.round(c * 100) + '% of ' + currentTargetWpm() + ' wpm';
    } else if (cl) {
      glyph = cl.text === ' ' ? '·' : activeChar();
      el.currentKeyTile.title = cl.text;
    } else {
      el.currentKeyTile.title = '';
    }
    el.currentKeyTile.textContent = glyph || '·';
    el.currentKeyTile.classList.toggle('empty', !glyph);
    if (state.settings.mode === 'adaptive' && progCh && hits > 0) {
      el.currentKeyTile.style.background = keybrTileColor(c);
      el.currentKeyTile.style.color = '#f2f7f3';
    } else {
      el.currentKeyTile.style.background = '';
      el.currentKeyTile.style.color = '';
    }

    if (el.currentHint) {
      var hint = 'Ready';
      if (isExam()) hint = 'PSC exam';
      else if (isCustom()) hint = 'Custom';
      else if (progCh) hint = hits > 0 ? Math.round(Math.min(100, c * 100)) + '%' : 'New key';
      el.currentHint.textContent = hint;
    }

    /* Progress towards mastery for the weakest unlocked (current) key. */
    if (el.currentProgressFill) {
      var lvl = progCh ? charLevel(progCh).cls : 'locked';
      el.currentProgressFill.style.width = String(Math.round(
        Math.max(0, Math.min(1, c)) * 100)) + '%';
      el.currentProgressFill.className = 'current-progress-fill' +
        (lvl === 'locked' ? '' : ' ' + lvl);
      if (el.currentProgress) {
        el.currentProgress.title = progCh
          ? progCh + ' · ' + Math.round(c * 100) + '% of ' + currentTargetWpm() +
            ' wpm · ' + Math.round(keyWpmFor(st)) + ' wpm'
          : '';
      }
    }
  }

  /* ---------------------------------------------------------------- stats */

  /* Record one physical keystroke's timing. dt is measured from the previous
     keystroke; pauses over 2500 ms never touch the EWMA latency or the
     rhythm stats, but the error EWMA still updates on every hit/miss.
     Near-instant intervals (key rollover, batched input) are floored at
     25 ms for the latency EWMA and excluded from the rhythm stats, so they
     can neither fake superhuman speed nor wreck the consistency score. */
  function noteKeyTiming() {
    if (!session) return;
    var now = session.lastActivity || performance.now();
    var dt = session.lastKeyTime ? now - session.lastKeyTime : 0;
    if (dt > 0 && dt <= EWMA_MAX_PAUSE_MS) {
      session._pendingDt = Math.max(dt, EWMA_MIN_DT_MS);
      if (dt >= EWMA_MIN_DT_MS) {
        session.dtCount = (session.dtCount || 0) + 1;
        session.dtSum = (session.dtSum || 0) + dt;
        session.dtSumSq = (session.dtSumSq || 0) + dt * dt;
      }
    } else {
      session._pendingDt = 0;
    }
    if (now > 0) session.lastKeyTime = now;
  }

  function pruneBigrams() {
    var map = activeBigrams();
    var keys = Object.keys(map);
    if (keys.length <= BIGRAM_CAP) return;
    keys.sort(function (a, b) {
      return (Number(map[b].n) || 0) - (Number(map[a].n) || 0);
    });
    keys.slice(BIGRAM_CAP).forEach(function (key) { delete map[key]; });
  }

  function recordChars(cluster, ok, delta) {
    invalidateAdaptive();
    var step = delta === -1 ? -1 : 1;
    var seen = {};
    /* Per-key speed sample: the time since the previous recorded cluster in
       this burst, banked on each char record so tile tooltips can show a
       per-key WPM. Backspace takes the same sample back out. */
    var now = session && session.lastActivity ? session.lastActivity : performance.now();
    var ms = 0;
    if (step === 1 && session && session.started) {
      var from = session.lastRecordAt || session.startTime || now;
      ms = Math.max(0, Math.min(60000, now - from));
    }
    /* Sub-25ms samples (the first keystroke of a burst) are too instant to
       measure honestly, so they bank no time. */
    if (step === 1) cluster.recordMs = ms >= 25 ? ms : 0;
    /* EWMA latency sample for this cluster: the interval marched in by the
       keystroke that completed it (see noteKeyTiming). Consumed exactly
       once, so skipped words do not reuse one interval for every char. */
    var ewmaDt = 0;
    if (step === 1 && session && session._pendingDt > 0) {
      ewmaDt = session._pendingDt;
      session._pendingDt = 0;
    }
    if (step === 1 && !cluster._ewmaPrev) {
      cluster._ewmaPrev = {};
      cluster._bigPrev = {};
      cluster._prevRecordChar = session ? (session.lastRecordChar || '') : '';
    }
    var map = activeProgress();
    var bigrams = activeBigrams();
    Array.from(NT.normalize(cluster.text)).forEach(function (ch) {
      if (seen[ch]) return;
      if (isEnglish()) {
        ch = ch.toLowerCase();
        if (!/^[a-z]$/.test(ch)) return;
      } else if (!/[\u0900-\u097F]/.test(ch)) {
        return;
      }
      seen[ch] = true;
      var st = ensureCharStat(map, ch);
      if (step === 1) {
        if (!(ch in cluster._ewmaPrev)) {
          cluster._ewmaPrev[ch] = {
            ewmaMs: st.ewmaMs, ewmaErr: st.ewmaErr,
            time: st.time || 0, samples: st.samples || 0
          };
        }
        if (cluster.recordMs > 0) {
          st.time = (st.time || 0) + cluster.recordMs;
          st.samples = (st.samples || 0) + 1;
        }
        /* Error EWMA: 1 on a miss, 0 on a clean hit. */
        st.ewmaErr = Math.max(0, Math.min(1,
          EWMA_ALPHA * (ok ? 0 : 1) + (1 - EWMA_ALPHA) * charEwmaErr(st)));
        /* Latency EWMA (valid intervals only). */
        if (ewmaDt > 0) {
          st.ewmaMs = Math.max(20, Math.min(5000,
            EWMA_ALPHA * ewmaDt + (1 - EWMA_ALPHA) * charEwmaMs(st)));
        }
        /* Bigram bottleneck: prev recorded char -> this char. */
        if (session) {
          var prevCh = session.lastRecordChar || '';
          if (prevCh && prevCh !== ch) {
            var bk = bigramKey(prevCh, ch);
            if (!(bk in cluster._bigPrev)) {
              cluster._bigPrev[bk] = bigrams[bk]
                ? { exists: true, value: {
                    ewmaMs: bigrams[bk].ewmaMs, ewmaErr: bigrams[bk].ewmaErr,
                    n: bigrams[bk].n || 0, h: bigrams[bk].h || 0, m: bigrams[bk].m || 0 } }
                : { exists: false };
            }
            var bg = bigrams[bk] || (bigrams[bk] = {
              ewmaMs: EWMA_INIT_MS, ewmaErr: 0, n: 0, h: 0, m: 0 });
            if (ewmaDt > 0) {
              bg.ewmaMs = Math.max(20, Math.min(5000,
                EWMA_ALPHA * ewmaDt + (1 - EWMA_ALPHA) * (Number(bg.ewmaMs) || EWMA_INIT_MS)));
            }
            bg.ewmaErr = Math.max(0, Math.min(1,
              EWMA_ALPHA * (ok ? 0 : 1) + (1 - EWMA_ALPHA) * charEwmaErr(bg)));
            bg.n = (Number(bg.n) || 0) + 1;
            if (ok) bg.h = (Number(bg.h) || 0) + 1; else bg.m = (Number(bg.m) || 0) + 1;
            pruneBigrams();
          }
          session.lastRecordChar = ch;
        }
      } else {
        /* Backspace: restore the EWMA snapshot taken by this cluster. */
        var snap = cluster._ewmaPrev && cluster._ewmaPrev[ch];
        if (snap) {
          st.ewmaMs = snap.ewmaMs;
          st.ewmaErr = snap.ewmaErr;
          st.time = snap.time;
          st.samples = snap.samples;
        } else if (cluster.recordMs > 0) {
          st.time = Math.max(0, (st.time || 0) - cluster.recordMs);
          st.samples = Math.max(0, (st.samples || 0) - 1);
        }
        if (cluster._bigPrev) {
          Object.keys(cluster._bigPrev).forEach(function (bk) {
            var bs = cluster._bigPrev[bk];
            /* Only the pair ending at this char belongs to this record;
               restoring all of the cluster's pairs is idempotent here
               because undo walks clusters in reverse order. */
            if (bs.exists) bigrams[bk] = bs.value; else delete bigrams[bk];
          });
          cluster._bigPrev = {};
        }
        if (session && cluster._prevRecordChar != null) {
          session.lastRecordChar = cluster._prevRecordChar;
        }
      }
      if (ok) st.h = Math.max(0, st.h + step);
      else st.m = Math.max(0, st.m + step);
    });
    if (step === 1 && session) session.lastRecordAt = now;
  }

  function countKey(ok, cl) {
    noteKeyTiming();
    state.totals.keys++;
    if (ok) {
      state.totals.correct++; session.correctKeys++;
      if (cl) cl.correctKeys = (cl.correctKeys || 0) + 1;
    } else {
      state.totals.wrong++; session.wrongKeys++;
      if (cl) cl.wrongKeys = (cl.wrongKeys || 0) + 1;
    }
  }

  /* Advance one cluster by one correctly consumed keystroke step. */
  function consumeStep(cl, len) {
    cl.consumed += len;
    if (!cl.steps) cl.steps = [];
    cl.steps.push(len);
    cl.flashError = false;
  }

  function completeCluster(cl) {
    cl.done = true;
    cl.error = false;
    cl.skipped = false;
    cl.flashError = false;
    /* A cluster corrected after a flashed mistake still counts as a miss for
       the word result and the confidence tiles. */
    var ok = !cl.hadError;
    cl.resultOk = ok;
    recordChars(cl, ok);
    noteWordResult(cl, ok);
    var last = cl.final === true;
    advance();
    if (last) finishCustom();
  }

  function failCluster(cl) {
    cl.done = true;
    cl.error = true;
    cl.skipped = false;
    cl.flashError = false;
    cl.hadError = true;
    cl.resultOk = false;
    recordChars(cl, false);
    noteWordResult(cl, false);
    var last = cl.final === true;
    advance();
    if (last) finishCustom();
  }

  /* One wrong keystroke under the active strictness mode. Flow marks the
     cluster wrong and moves on; stop-on-error only flashes it in --err and
     holds the caret until the right key arrives. */
  function handleWrong(cl) {
    countKey(false, cl);
    cl.hadError = true;
    if (isFlowTyping()) {
      failCluster(cl);
    } else {
      cl.flashError = true;
      renderLines();
      updateHints();
    }
    updateMetrics();
  }

  /* Flow mode: Space commits the current word even mid-word. Trailing
     clusters the user never reached stay visually neutral (.skipped, muted,
     no red) while still counting as missed for the word result and EWMA;
     only characters actually typed wrong turn red. The caret lands on the
     first cluster of the next word, consuming the separator space. */
  function skipCurrentWord(cl) {
    var line = currentLine();
    if (!line || !cl || cl.wordId == null) return false;
    var start = session.clusterIndex;
    var end = start;
    while (end < line.length && line[end].wordId === cl.wordId) end++;
    if (end <= start) return false;

    countKey(false, cl);
    cl.hadError = true;
    for (var i = start; i < end; i++) {
      var c = line[i];
      if (c.done) continue;
      c.done = true;
      c.error = false;
      c.skipped = true;
      c.flashError = false;
      c.hadError = true;
      c.resultOk = false;
      recordChars(c, false);
    }
    session.clusterIndex = end - 1;
    noteWordResult(line[end - 1], false);

    session.clusterIndex = end;
    if (line[end] && line[end].text === ' ') {
      var sp = line[end];
      sp.done = true;
      sp.error = false;
      sp.flashError = false;
      sp.resultOk = true;
      sp.consumed = sp.text.length;
      session.clusterIndex = end + 1;
    }
    settleAfterAdvance();
    return true;
  }

  /* ------------------------------------------------------------ Backspace */
  /* Backspace unwinds typing cluster by cluster: first the current cluster's
     last keystroke step, then whole finished clusters (including across a
     line break into the previous line). Every counter, tile record and word
     result the cluster produced is taken back, so live accuracy and WPM
     always describe the text as it currently stands. */

  function decrementKeys(correct, wrong) {
    if (correct) {
      session.correctKeys = Math.max(0, session.correctKeys - correct);
      state.totals.correct = Math.max(0, state.totals.correct - correct);
      state.totals.keys = Math.max(0, state.totals.keys - correct);
    }
    if (wrong) {
      session.wrongKeys = Math.max(0, session.wrongKeys - wrong);
      state.totals.wrong = Math.max(0, state.totals.wrong - wrong);
      state.totals.keys = Math.max(0, state.totals.keys - wrong);
    }
  }

  function recomputeWordError(wordId) {
    if (wordId == null || !session.words[wordId]) return;
    var err = false;
    session.lines.forEach(function (line) {
      line.forEach(function (c) {
        if (c.wordId === wordId && c.error) err = true;
      });
    });
    session.words[wordId].error = err;
  }

  function uncountWord(cl) {
    if (cl.wordId == null) return;
    var w = session.words[cl.wordId];
    if (!w || !w.counted) return;
    if (w.error) session.wordsWrong = Math.max(0, session.wordsWrong - 1);
    else session.wordsCorrect = Math.max(0, session.wordsCorrect - 1);
    w.counted = false;
  }

  function resetClusterAttempt(cl) {
    decrementKeys(cl.correctKeys || 0, cl.wrongKeys || 0);
    cl.correctKeys = 0;
    cl.wrongKeys = 0;
    cl.consumed = 0;
    cl.steps = [];
    cl.done = false;
    cl.error = false;
    cl.skipped = false;
    cl.flashError = false;
    cl.hadError = false;
    cl.resultOk = null;
  }

  function undoCompletedCluster(cl) {
    uncountWord(cl);
    if (cl.resultOk != null) recordChars(cl, cl.resultOk, -1);
    resetClusterAttempt(cl);
    recomputeWordError(cl.wordId);
  }

  function handleBackspace() {
    if (!session) return;
    /* The next interval is measured from the edit, not from the keystroke
       being undone, and any unconsumed timing sample is dropped. */
    session.lastKeyTime = performance.now();
    session._pendingDt = 0;
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;
    var cl = currentCluster();

    /* A flashed mistake on an untouched cluster is simply taken back. */
    if (cl && cl.flashError && !(cl.consumed > 0)) {
      session.backspaces = (session.backspaces || 0) + 1;
      resetClusterAttempt(cl);
      renderLines();
      updateHints();
      updateMetrics();
      refreshStripSoon();
      scheduleSave();
      return;
    }

    /* Inside a partially typed cluster, remove its last keystroke step. */
    if (cl && cl.steps && cl.steps.length) {
      session.backspaces = (session.backspaces || 0) + 1;
      var len = cl.steps.pop();
      cl.consumed = Math.max(0, cl.consumed - len);
      decrementKeys(1, 0);
      cl.correctKeys = Math.max(0, (cl.correctKeys || 0) - 1);
      cl.flashError = false;
      renderLines();
      updateHints();
      updateMetrics();
      refreshStripSoon();
      scheduleSave();
      return;
    }
    if (cl && cl.consumed > 0) {
      session.backspaces = (session.backspaces || 0) + 1;
      decrementKeys(cl.correctKeys || 0, 0);
      cl.correctKeys = 0;
      cl.consumed = 0;
      cl.steps = [];
      cl.flashError = false;
      renderLines();
      updateHints();
      updateMetrics();
      refreshStripSoon();
      scheduleSave();
      return;
    }

    /* At a cluster boundary: step back and undo the previous cluster,
       crossing into the previous line when the caret is at a line start. */
    var active = session.activeLine || 0;
    var prev = null;
    var prevLine = active;
    var prevIndex = -1;
    var line = currentLine();
    if (line && session.clusterIndex > 0) {
      prevIndex = session.clusterIndex - 1;
      prev = line[prevIndex];
    } else if (active > 0) {
      prevLine = active - 1;
      var pline = session.lines[prevLine];
      if (pline && pline.length) {
        prevIndex = pline.length - 1;
        prev = pline[prevIndex];
      }
    }
    if (!prev) return;
    /* Strict PSC mode locks space-committed words (and previous lines):
       backspacing is allowed within the current word, never past a completed
       word boundary. */
    if (isExam() && state.settings.strictPsc) {
      if (prevLine !== active || (prev.text === ' ' && prev.done)) return;
    }
    session.backspaces = (session.backspaces || 0) + 1;
    session.activeLine = prevLine;
    session.clusterIndex = prevIndex;
    if (prev.done) undoCompletedCluster(prev);
    else resetClusterAttempt(prev);
    renderLines();
    updateHints();
    updateMetrics();
    refreshStripSoon();
    scheduleSave();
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
    settleAfterAdvance();
  }

  /* Line transitions after the caret moves. Endless mode keeps three lines
     scrolling; a finite round ends when its last line is completed. */
  function settleAfterAdvance() {
    var line = currentLine();
    if (line && session.clusterIndex >= line.length) {
      if (session.finiteRound) {
        if ((session.activeLine || 0) >= session.lines.length - 1) {
          finishRound();
          return;
        }
        session.activeLine = (session.activeLine || 0) + 1;
      } else if ((session.activeLine || 0) === 0) {
        /* Line 1 is done: it stays as the muted top row and Line 2 becomes
           active in the middle. */
        session.activeLine = 1;
      } else {
        /* Line 2 is done: scroll Line 1 out, the finished line becomes the
           muted top row and the next line takes the active slot. */
        session.lines.shift();
      }
      session.clusterIndex = 0;
      if (!session.finiteRound) {
        while (session.lines.length < 3) session.lines.push(makeLine());
      }
    }
    renderLines();
    updateHints();
    updateMetrics();
    refreshStripSoon();
    scheduleSave();
  }

  var roundToastTimer = 0;

  function hideRoundToast() {
    clearTimeout(roundToastTimer);
    if (el.roundToast) el.roundToast.hidden = true;
  }

  function showRoundToast(s) {
    if (!el.roundToast) return;
    if (el.roundWpm) el.roundWpm.textContent = String(Math.round(s.wpm));
    if (el.roundAcc) el.roundAcc.textContent = String(Math.round(s.acc * 100));
    if (el.roundScore) el.roundScore.textContent = String(s.score);
    if (el.roundConsistency) {
      el.roundConsistency.textContent = String(Math.round(s.consistency || 100));
    }
    el.roundToast.hidden = false;
    clearTimeout(roundToastTimer);
    roundToastTimer = setTimeout(hideRoundToast, 2600);
  }

  /* Top bottlenecks of the round that just ended, aggregated per grapheme
     (a conjunct cluster counts as one item). Ranked by a badness score that
     rewards both mistyping and slowness against the target speed. */
  function roundFocusItems() {
    if (!session || !session.lines) return [];
    var byLabel = {};
    var map = activeProgress();
    session.lines.forEach(function (line) {
      line.forEach(function (cl) {
        if (!cl.done || cl.text === ' ') return;
        var label = cl.text;
        var ws = [];
        Array.from(NT.normalize(label)).forEach(function (ch) {
          var key = isEnglish() ? ch.toLowerCase() : ch;
          if (!practiseChar(key)) return;
          if (ws.indexOf(key) === -1) ws.push(key);
        });
        if (!ws.length) return;
        var wpm = Infinity;
        ws.forEach(function (key) {
          var w = keyWpmFor(map[key]);
          if (w < wpm) wpm = w;
        });
        if (!isFinite(wpm)) wpm = 0;
        var entry = byLabel[label];
        if (!entry) {
          entry = byLabel[label] = { label: label, hits: 0, errors: 0, wpm: wpm };
        }
        entry.hits++;
        entry.errors += (cl.wrongKeys || 0) || (cl.hadError || cl.error ? 1 : 0);
        if (wpm < entry.wpm) entry.wpm = wpm;
      });
    });
    var target = currentTargetWpm();
    return Object.keys(byLabel).map(function (label) { return byLabel[label]; })
      .sort(function (a, b) {
        var badA = a.errors * 30 + Math.max(0, target - a.wpm);
        var badB = b.errors * 30 + Math.max(0, target - b.wpm);
        if (badB !== badA) return badB - badA;
        if (a.wpm !== b.wpm) return a.wpm - b.wpm;
        return a.hits - b.hits;
      })
      .slice(0, 2);
  }

  function showRoundFocus() {
    if (!el.roundFocus) return;
    var items = roundFocusItems();
    if (!items.length) {
      el.roundFocus.hidden = true;
      el.roundFocus.textContent = '';
      return;
    }
    el.roundFocus.textContent = 'Focus next: ' + items.map(function (it) {
      return it.label + ' (' + Math.round(it.wpm) + ' wpm)';
    }).join(' \u00b7 ');
    el.roundFocus.hidden = false;
  }

  /* A finite two-line block is complete: banking its metrics (the confidence
     tiles were already updated cluster by cluster), showing the brief round
     summary, and loading the next block straight away. */
  function finishRound() {
    if (!session || !session.finiteRound) return;
    var s = liveStats();
    if (s.ms > 5000 && s.keys >= 10) {
      if (s.wpm > state.best.wpm) state.best.wpm = s.wpm;
      if (s.acc > state.best.accuracy) state.best.accuracy = s.acc;
      if (s.score > state.best.score) state.best.score = s.score;
    }
    if (s.ms > 1000 && s.keys >= 5) {
      pushHistory({
        mode: 'adaptive', layout: state.settings.layout,
        wpm: Math.round(s.wpm), acc: Math.round(s.acc * 100),
        score: s.score, consistency: Math.round(s.consistency || 100),
        minutes: s.ms / 60000
      });
    }
    showRoundFocus();
    showRoundToast(s);
    newText();
  }

  /* ------------------------------------------------- insights & history */
  /* Session history (last 50 rounds/exams) and per-date active minutes feed
     the inline Keybr-style insights and the Insights dashboard. Both are
     sanitised on load, so older profiles simply start empty. */

  function dailyGoalMinutes() {
    var v = Number(state.settings.dailyGoalMinutes);
    if (!isFinite(v) || v <= 0) v = 15;
    return Math.max(5, Math.min(120, Math.round(v)));
  }

  function totalDailyMinutes() {
    var sum = 0;
    Object.keys(state.daily || {}).forEach(function (k) { sum += Number(state.daily[k]) || 0; });
    return sum;
  }

  function totalPracticeMinutes() {
    var daily = totalDailyMinutes();
    if (daily > 0) return daily;
    var hist = 0;
    (state.history || []).forEach(function (h) { hist += Number(h.minutes) || 0; });
    return hist;
  }

  function masteredCount() {
    var n = 0;
    currentCharList().forEach(function (ch) { if (isMastered(ch)) n++; });
    return n;
  }

  function allTimeTopSpeed() {
    var top = Math.max(Number(state.best.wpm) || 0, Number(state.best.examNet) || 0);
    (state.history || []).forEach(function (h) {
      if (Number(h.wpm) > top) top = Number(h.wpm);
    });
    return top;
  }

  function averageNetWpm() {
    var hist = state.history || [];
    if (!hist.length) return Math.round(allTimeTopSpeed());
    var sum = 0;
    hist.forEach(function (h) { sum += Number(h.wpm) || 0; });
    return Math.round(sum / hist.length);
  }

  function overallAccuracyPct() {
    var t = state.totals || {};
    var keys = (Number(t.correct) || 0) + (Number(t.wrong) || 0);
    if (keys > 0) return Math.round(((Number(t.correct) || 0) / keys) * 100);
    var hist = state.history || [];
    if (hist.length) {
      var sum = 0;
      hist.forEach(function (h) { sum += Number(h.acc) || 0; });
      return Math.round(sum / hist.length);
    }
    return 100;
  }

  function averageConsistencyPct() {
    var hist = state.history || [];
    if (!hist.length) return roundConsistencyPct();
    var sum = 0;
    hist.forEach(function (h) { sum += Number(h.consistency) || 0; });
    return Math.round(sum / hist.length);
  }

  function dailyStreak() {
    var streak = 0;
    var d = new Date();
    if (!((state.daily[todayKey(d)] || 0) >= 1)) d.setDate(d.getDate() - 1);
    while (((state.daily[todayKey(d)] || 0) >= 1) && streak <= 3660) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function pscReadiness() {
    var net = Number(state.best.examNet) || 0;
    var acc = Number(state.best.examAcc) || 0;
    return {
      net: net, acc: acc, hasData: net > 0,
      pass: net >= EXAM_PASS_NET && acc >= EXAM_PASS_ACC
    };
  }

  function formatMinutes(mins) {
    var v = Math.round((Number(mins) || 0) * 10) / 10;
    return String(v);
  }

  function formatDuration(mins) {
    var total = Math.round(Number(mins) || 0);
    if (total < 60) return total + 'm';
    var h = Math.floor(total / 60), m = total % 60;
    return m ? h + 'h ' + m + 'm' : h + 'h';
  }

  function pushHistory(entry) {
    if (!Array.isArray(state.history)) state.history = [];
    entry.ts = entry.ts || Date.now();
    entry.date = entry.date || todayKey();
    state.history.push(entry);
    if (state.history.length > 50) state.history = state.history.slice(-50);
    scheduleSave();
  }

  /* Most-missed grapheme of the live session (actual wrong keystrokes and
     space-skipped words both surface here). */
  function mostMissedInSession() {
    if (!session || !session.lines) return null;
    var byLabel = {}, best = null;
    session.lines.forEach(function (line) {
      line.forEach(function (cl) {
        if (cl.text === ' ') return;
        var errs = (cl.wrongKeys || 0) || ((cl.error || cl.hadError) ? 1 : 0);
        if (!errs) return;
        var e = byLabel[cl.text] || (byLabel[cl.text] = { label: cl.text, errors: 0 });
        e.errors += errs;
        if (!best || e.errors > best.errors) best = e;
      });
    });
    return best;
  }

  function updateAccuracyStatus() {
    if (!el.accuracyStatus) return;
    var wrong = session ? (session.wrongKeys || 0) : 0;
    if (!wrong) {
      el.accuracyStatus.textContent = 'No accuracy mistakes.';
      el.accuracyStatus.classList.remove('watch');
      return;
    }
    var mm = mostMissedInSession();
    el.accuracyStatus.textContent = mm
      ? 'Most missed: ' + mm.label + ' · ' + mm.errors +
        (mm.errors === 1 ? ' mistake' : ' mistakes')
      : wrong + (wrong === 1 ? ' mistake' : ' mistakes') + ' this session';
    el.accuracyStatus.classList.add('watch');
  }

  function updateDailyGoalUI() {
    if (!el.dailyGoalText && !el.dailyGoalFill) return;
    var goal = dailyGoalMinutes();
    var mins = (state.daily && state.daily[todayKey()]) || 0;
    if (el.dailyGoalFill) {
      el.dailyGoalFill.style.width = String(
        Math.max(0, Math.min(100, (mins / goal) * 100))) + '%';
    }
    if (el.dailyGoalText) {
      el.dailyGoalText.textContent = formatMinutes(mins) + ' / ' + goal + ' minutes';
    }
  }

  function updateInlineInsights(s) {
    if (el.lastSpeedValue) {
      var last = (state.history && state.history.length)
        ? state.history[state.history.length - 1].wpm
        : (s ? s.wpm : 0);
      el.lastSpeedValue.textContent = String(Math.round(Number(last) || 0));
    }
    if (el.topSpeedValue) {
      var top = allTimeTopSpeed();
      if (s && Number(s.wpm) > top) top = Number(s.wpm);
      el.topSpeedValue.textContent = String(Math.round(top));
    }
    if (el.learningRateValue) {
      var mins = totalPracticeMinutes();
      var rate = mins > 0 ? masteredCount() / mins : 0;
      el.learningRateValue.textContent = String(Math.round(rate));
    }
  }

  /* Active-time accumulator (called from the metrics tick): only counts
     while the learner is actually typing, never while idle with the tab
     open, and buckets minutes by local calendar date. */
  var lastPracticeTick = 0;
  function accumulatePracticeTime() {
    var now = performance.now();
    if (lastPracticeTick && session && session.started && session.lastActivity &&
        now - session.lastActivity < 3000 && !(isExam() && exam.ended)) {
      var mins = (now - lastPracticeTick) / 60000;
      if (mins > 0 && mins < 0.05) {
        if (!state.daily || typeof state.daily !== 'object') state.daily = {};
        var k = todayKey();
        state.daily[k] = Math.min(1440, (Number(state.daily[k]) || 0) + mins);
        scheduleSave();
      }
    }
    lastPracticeTick = now;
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

  /* Rhythm consistency: 100% minus the coefficient of variation of the
     valid inter-keystroke intervals in this burst/round. Steady typing
     scores near 100; erratic bursts (and long pauses, which are excluded
     entirely) pull it down. */
  function roundConsistencyPct() {
    if (!session || !(session.dtCount >= 2) || !(session.dtSum > 0)) return 100;
    var mean = session.dtSum / session.dtCount;
    var variance = (session.dtSumSq || 0) / session.dtCount - mean * mean;
    if (!(variance > 0) || !(mean > 0)) return 100;
    var cv = Math.sqrt(variance) / mean;
    return Math.max(0, Math.min(100, Math.round(100 * (1 - cv))));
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
        score: score, gross: es.gross, net: es.net,
        consistency: roundConsistencyPct()
      };
    }

    var minutes = ms / 60000;
    var keys = session.correctKeys + session.wrongKeys;
    var wpm = (minutes > 0 && ms > 1500) ? (session.correctKeys / 5) / minutes : 0;
    var acc = keys > 0 ? session.correctKeys / keys : 1;
    var target = currentTargetWpm();
    var score = Math.round(Math.min(9999, (wpm * acc * acc / target) * 100));
    return {
      ms: ms, keys: keys, wpm: wpm, acc: acc, score: score,
      consistency: roundConsistencyPct()
    };
  }

  function updateMetrics() {
    if (!session) return;
    var examMode = isExam();
    var s = liveStats();
    el.wpmValue.textContent = String(Math.round(s.wpm));
    el.accValue.textContent = String(Math.round(s.acc * 100));
    if (el.consistencyValue) {
      el.consistencyValue.textContent = String(Math.round(s.consistency));
    }

    var target = currentTargetWpm();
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

    updateInlineInsights(s);
    updateAccuracyStatus();
    updateDailyGoalUI();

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

  function writeStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(writeStore, 350);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    writeStore();
  }

  /* ------------------------------------------------------------- char strip */

  function buildStrip() {
    el.charStrip.textContent = '';
    stripCells = {};
    currentCharList().forEach(function (ch) {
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
    if (isEnglish() && active) active = active.toLowerCase();
    var ctx = adaptiveContext();
    var list = currentCharList();
    var targetWpm = currentTargetWpm();
    list.forEach(function (ch, idx) {
      var ref = stripCells[ch];
      if (!ref) return;
      var isLocked = idx >= ctx.count;
      var st = activeProgress()[ch];
      var n = st ? (Number(st.h) || 0) + (Number(st.m) || 0) : 0;
      var conf = confidence(ch);
      var confPct = Math.round(Math.min(100, conf * 100));
      var lvl = charLevel(ch);
      var current = !!active && ch === active;
      var isTarget = !isLocked && ch === ctx.weakest && state.settings.mode === 'adaptive';

      if (isLocked) {
        ref.cell.className = 'char locked-key' + (current ? ' current' : '');
        ref.cell.style.removeProperty('--tile-conf-bg');
        ref.cell.title = ch + ' · locked — master current keys to unlock';
        return;
      }

      var hasConf = n > 0;
      ref.cell.className = 'char ' + (hasConf ? 'has-conf ' : '') + lvl.cls +
        (isTarget ? ' target' : '') + (current ? ' current' : '');
      if (hasConf) {
        ref.cell.style.setProperty('--tile-conf-bg', keybrTileColor(conf));
      } else {
        ref.cell.style.removeProperty('--tile-conf-bg');
      }
      var accPct = n ? Math.round(((Number(st.h) || 0) / n) * 100) : 0;
      var keyWpm = Math.min(999, Math.max(0, Math.round(keyWpmFor(st))));
      ref.cell.title = ch + ' · ' + keyWpm + ' wpm (' + confPct + '% of ' + targetWpm +
        ' wpm) · ' + accPct + '% accuracy · ' +
        (n ? (Number(st.h) || 0) + ' ✓ ' + (Number(st.m) || 0) + ' ✕' : 'unlocked, not typed yet') +
        (isTarget ? ' · focus target' : '');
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

  /* Finger zones live in js/layouts.js so the English map shares them. */
  var ZONES = NT.ZONES || {};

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

  function makeKeyEl(spec, layout) {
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
      if (spec === 'caps') {
        var capsDot = document.createElement('span');
        capsDot.className = 'caps-dot';
        capsDot.setAttribute('aria-hidden', 'true');
        m.appendChild(capsDot);
      }
      return m;
    }

    var code = (CODE_BY_CHAR[spec] || {}).code;
    if (!code) return null;

    var node = document.createElement('div');
    node.className = 'key';
    node.dataset.code = code;
    node.style.setProperty('--u', String(UNITS[spec] || 1));
    if (ZONES[spec]) node.classList.add('z-' + ZONES[spec]);

    /* Homing dots on the physical F and J keys, in every layout. */
    if (code === 'KeyF' || code === 'KeyJ') {
      var dot = document.createElement('span');
      dot.className = 'homing-dot';
      dot.setAttribute('aria-hidden', 'true');
      node.appendChild(dot);
    }

    var latin = document.createElement('span');
    latin.className = 'klatin';
    var main = document.createElement('span');
    main.className = 'kmain';
    var shift = document.createElement('span');
    shift.className = 'kshift';

    latin.textContent = spec;

    if (layout === 'romanized') {
      var glyphs = NT.ROMAN_GLYPHS[code];
      if (glyphs) {
        main.textContent = glyphs.lower;
        shift.textContent = glyphs.upper;
      }
    } else if (layout === 'english') {
      var en = NT.ENGLISH_GLYPHS[code];
      if (en) {
        var letter = /^[a-zA-Z]$/.test(en.lower);
        latin.textContent = '';
        main.textContent = letter ? en.lower.toUpperCase() : en.lower;
        shift.textContent = (!letter && en.upper !== en.lower) ? en.upper : '';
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
    var layout = state.settings.layout;
    el.keyboard.classList.toggle('roman', layout === 'romanized');
    el.keyboard.classList.toggle('trad', layout === 'traditional');
    el.keyboard.classList.toggle('english', layout === 'english');
    el.keyboard.classList.remove('shift-state');
    el.keyboard.textContent = '';
    keyEls = {};

    ROWS.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'krow';
      row.forEach(function (spec) {
        var node = makeKeyEl(spec, layout);
        if (!node) return;
        keyEls[node.dataset.code] = node;
        r.appendChild(node);
      });
      el.keyboard.appendChild(r);
    });

    el.keyboard.setAttribute('aria-label', layout === 'english'
      ? 'English QWERTY keyboard. The next required key is marked with a circular accent ring.'
      : layout === 'traditional'
        ? 'Nepali traditional keyboard. The next required key is marked with a circular accent ring.'
        : 'Nepali keyboard. The next required key is marked with a circular accent ring. In Romanized mode holding Shift shows the upper glyph layer.');
  }

  /* --------------------------------------------------------- keyboard size */

  var KB_MIN = 420;   /* px, drag/wheel floor */
  var KB_MAX = 960;   /* px, drag/wheel ceiling */
  var KB_STEP = 20;   /* px, one grip/slider notch */
  var KB_WHEEL_STEP = 10; /* px per wheel tick, interpolated by the rAF loop */
  var kbDrag = null;
  /* Continuous wheel-zoom state: target/current widths eased per frame so
     rapid scrolling compounds smoothly instead of stepping and jumping. */
  var kbZoomTarget = null;
  var kbZoomCurrent = null;
  var kbZoomRaf = 0;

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

  function rangeFill(input, min, max) {
    if (!input) return;
    var pct = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty('--pct', Math.max(0, Math.min(100, pct)) + '%');
  }

  /* Keep the Settings keyboard slider and its px readout in sync with the
     grip drag, the arrow nudges and the wheel. */
  function syncKeyboardSizeUI() {
    var w = Math.round(kbDesiredWidth());
    if (el.keyboardSize) {
      el.keyboardSize.value = String(w);
      rangeFill(el.keyboardSize, KB_MIN, KB_MAX);
    }
    if (el.keyboardSizeValue) el.keyboardSizeValue.textContent = String(w);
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
    syncKeyboardSizeUI();
  }

  function setKeyboardWidth(width, save) {
    var w = Number(width);
    if (!isFinite(w)) return;
    cancelKbZoom();
    state.settings.keyboardWidth = Math.max(KB_MIN, Math.min(KB_MAX, Math.round(w)));
    applyKeyboardWidth();
    if (save) scheduleSave();
  }

  /* One wheel tick in keyboard-width px. Classic wheels report ~100 per
     notch, trackpads report many small deltas, and a bare synthetic event
     may report 1: normalise to roughly one tick per notch. */
  function wheelTickUnits(deltaY) {
    var a = Math.abs(deltaY);
    var units = a >= 10 ? a / 100 : 1;
    return Math.max(0.5, Math.min(3, units));
  }

  function cancelKbZoom() {
    if (kbZoomRaf) cancelAnimationFrame(kbZoomRaf);
    kbZoomRaf = 0;
    kbZoomTarget = null;
    kbZoomCurrent = null;
  }

  /* Centre-anchored interpolation: each frame eases the current width toward
     the wheel target, then -- when the shell is pinned -- shifts left/top by
     half of the rendered size delta so the visual centre does not drift.
     Unpinned, the shell stays horizontally centred by its auto margins.
     Grip dragging cancels the loop and stays strictly 1:1. */
  function kbZoomFrame() {
    kbZoomRaf = 0;
    if (kbZoomTarget == null || !el.kbShell) { kbZoomTarget = null; kbZoomCurrent = null; return; }
    var before = el.kbShell.getBoundingClientRect();
    var next = kbZoomCurrent + (kbZoomTarget - kbZoomCurrent) * 0.22;
    var done = Math.abs(kbZoomTarget - next) < 0.6;
    if (done) next = kbZoomTarget;
    kbZoomCurrent = next;
    state.settings.keyboardWidth = Math.max(KB_MIN, Math.min(KB_MAX, next));
    applyKeyboardWidth();
    if (state.settings.keyboardPos) {
      var after = el.kbShell.getBoundingClientRect();
      var pos = state.settings.keyboardPos;
      state.settings.keyboardPos = clampKbPos(
        pos.x - (after.width - before.width) / 2,
        pos.y - (after.height - before.height) / 2);
      applyKeyboardPosition();
    }
    scheduleSave();
    if (!done) {
      kbZoomRaf = requestAnimationFrame(kbZoomFrame);
    } else {
      kbZoomTarget = null;
      kbZoomCurrent = null;
    }
  }

  function kbWheel(e) {
    if (!el.kbShell) return;
    var dy = e.deltaY;
    if (!dy) return;
    if (e.cancelable) e.preventDefault();
    var base = kbZoomTarget == null ? kbDesiredWidth() : kbZoomTarget;
    var inc = (dy < 0 ? 1 : -1) * KB_WHEEL_STEP * wheelTickUnits(dy);
    kbZoomTarget = Math.max(KB_MIN, Math.min(KB_MAX, base + inc));
    if (kbZoomCurrent == null) kbZoomCurrent = kbDesiredWidth();
    if (!kbZoomRaf) kbZoomRaf = requestAnimationFrame(kbZoomFrame);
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
    cancelKbZoom(); /* grip drag is strictly 1:1, no interpolation tail */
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
  var KB_RAIL_GAP = 16; /* px kept between a dragged keyboard and the rail */
  var kbMove = null;
  var kbTap = null;    /* last strip tap, for double-tap centring */

  /* On desktop the option rail is pinned to the right edge. A dragged
     keyboard must never slide underneath it, so the horizontal clamp stops
     short of the rail. */
  function railLeftEdge() {
    if (window.innerWidth < 1024) return null;
    var rail = document.querySelector('.rail');
    if (!rail || !rail.getBoundingClientRect().width) return null;
    var left = rail.getBoundingClientRect().left;
    return isFinite(left) ? left : null;
  }

  function clampKbBox(x, y, w, h) {
    var maxX = Math.max(KB_MARGIN, window.innerWidth - w - KB_MARGIN);
    var rail = railLeftEdge();
    if (rail != null) {
      maxX = Math.min(maxX, Math.max(KB_MARGIN, rail - w - KB_RAIL_GAP));
    }
    var maxY = Math.max(KB_MARGIN, window.innerHeight - h - KB_MARGIN);
    /* Sub-pixel positions are kept: the centre-anchored zoom compensates by
       half the per-frame size delta, and rounding here would eat that
       compensation a fraction at a time and let the centre drift. */
    return {
      x: Math.min(maxX, Math.max(KB_MARGIN, x)),
      y: Math.min(maxY, Math.max(KB_MARGIN, y))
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
    /* The bottom-right ✥ anchor is a button but is a move surface, not an
       action, so it is allowed before the generic button filter. */
    if (target.closest && target.closest('#kbMove')) return true;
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

    /* Two quick taps on the strip or the ✥ anchor centre the keyboard again.
       Detected here because preventing pointerdown suppresses the
       compatibility dblclick. */
    var onStrip = !!(el.kbDrag && (e.target === el.kbDrag || el.kbDrag.contains(e.target)));
    var onAnchor = !!(el.kbMove && (e.target === el.kbMove || el.kbMove.contains(e.target)));
    if (onStrip || onAnchor) {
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
    saveNow(); /* a recentre must survive an immediate reload */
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

  /* ------------------------------------------------- top workspace move */
  /* #topWorkspaceBox (metadata + #textWindow + focus pill) drags as one
     unit, exactly like the keyboard: fixed placement clamped out of the
     right rail, persisted as passagePos, double-click/Home on the ✥ handle
     returns it to centred flow. Only the handle and the box border start a
     move, so clicking inside #textWindow still activates typing normally. */
  var passageMove = null;
  var passageTap = null;
  var passageCenterDy = 0; /* visual centre compensation while in flow */
  var FONT_WHEEL_STEP = 0.5; /* px per wheel tick, interpolated by rAF */
  var fontZoomTarget = null;
  var fontZoomCurrent = null;
  var fontZoomRaf = 0;

  function workspaceEl() {
    return el.topWorkspaceBox || el.typingArea;
  }

  function clampPassagePos(x, y) {
    var box = workspaceEl();
    var w = box ? box.offsetWidth : 0;
    var h = box ? box.offsetHeight : 0;
    return clampKbBox(x, y, w, h);
  }

  function applyPassagePosition() {
    var box = workspaceEl();
    if (!box) return;
    var pos = state.settings.passagePos;
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      var w = box.offsetWidth;
      var c = clampPassagePos(pos.x, pos.y);
      state.settings.passagePos = c;
      if (w) box.style.width = w + 'px';
      passageCenterDy = 0;
      box.classList.add('workspace-placed');
      box.style.position = 'fixed';
      box.style.left = c.x + 'px';
      box.style.top = c.y + 'px';
      box.style.margin = '0';
    } else {
      passageCenterDy = 0;
      box.classList.remove('workspace-placed');
      box.style.position = '';
      box.style.left = '';
      box.style.top = '';
      box.style.margin = '';
      box.style.width = '';
    }
  }

  /* A move may start on the ✥ handle or on the box border (within a few px
     of any edge) -- never on interactive descendants such as the capture
     textarea, buttons or the char tiles. */
  function isWorkspaceBorderHit(e, rect) {
    var edge = 7;
    return e.clientX <= rect.left + edge || e.clientX >= rect.right - edge ||
      e.clientY <= rect.top + edge || e.clientY >= rect.bottom - edge;
  }

  function cancelFontZoom() {
    if (fontZoomRaf) cancelAnimationFrame(fontZoomRaf);
    fontZoomRaf = 0;
    fontZoomTarget = null;
    fontZoomCurrent = null;
  }

  function passageMoveStart(e) {
    var box = workspaceEl();
    if (!box || passageMove) return;
    if (e.button != null && e.button !== 0) return;
    var rect = box.getBoundingClientRect();
    var onHandle = !!(el.topWorkspaceHandle &&
      (e.target === el.topWorkspaceHandle || el.topWorkspaceHandle.contains(e.target)));
    var onStrip = !!(el.wsDrag && (e.target === el.wsDrag || el.wsDrag.contains(e.target)));
    if (!onHandle && !onStrip) {
      if (e.target && e.target.closest &&
          e.target.closest('button, input, textarea, select, a')) return;
      if (!isWorkspaceBorderHit(e, rect)) return;
    }

    /* Two quick taps on the strip or the ✥ anchor centre the workspace again.
       Detected here because preventing pointerdown suppresses the
       compatibility dblclick. */
    if (onHandle || onStrip) {
      var now = Date.now();
      var isDouble = passageTap && now - passageTap.time <= 420 &&
        Math.abs(passageTap.x - e.clientX) <= 8 && Math.abs(passageTap.y - e.clientY) <= 8;
      passageTap = { time: now, x: e.clientX, y: e.clientY };
      if (isDouble) {
        passageTap = null;
        if (e.cancelable) e.preventDefault();
        resetPassagePosition();
        return;
      }
    } else {
      passageTap = null;
    }

    cancelFontZoom();
    passageMove = {
      id: e.pointerId != null ? e.pointerId : null,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      originX: e.clientX,
      originY: e.clientY,
      width: rect.width,
      height: rect.height
    };
    state.settings.passagePos = { x: rect.left, y: rect.top };
    box.style.width = rect.width + 'px';
    passageCenterDy = 0;
    box.classList.add('workspace-placed');
    box.style.position = 'fixed';
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.margin = '0';
    box.classList.add('is-dragging');
    document.body.classList.add('passage-moving');
    if (e.cancelable) e.preventDefault();
    try {
      if (box.setPointerCapture && e.pointerId != null) {
        box.setPointerCapture(e.pointerId);
      }
    } catch (err) { /* capture is best-effort */ }
  }

  function passageMoveDrag(e) {
    if (!passageMove) return;
    if (passageMove.id != null && e.pointerId != null && e.pointerId !== passageMove.id) return;
    if (passageTap && (Math.abs(e.clientX - passageMove.originX) > 8 ||
        Math.abs(e.clientY - passageMove.originY) > 8)) {
      passageTap = null;
    }
    var c = clampKbBox(e.clientX - passageMove.offsetX, e.clientY - passageMove.offsetY,
      passageMove.width, passageMove.height);
    state.settings.passagePos = c;
    var box = workspaceEl();
    if (box) {
      box.style.left = c.x + 'px';
      box.style.top = c.y + 'px';
    }
  }

  function passageMoveEnd() {
    if (!passageMove) return;
    var id = passageMove.id;
    passageMove = null;
    document.body.classList.remove('passage-moving');
    var box = workspaceEl();
    if (box) box.classList.remove('is-dragging');
    try {
      if (box && box.releasePointerCapture && id != null) {
        box.releasePointerCapture(id);
      }
    } catch (err) { /* ignore */ }
    applyPassagePosition();
    saveNow(); /* persist passagePos immediately */
  }

  function resetPassagePosition() {
    state.settings.passagePos = null;
    applyPassagePosition();
    saveNow(); /* a recentre must survive an immediate reload */
  }

  function nudgePassagePosition(dx, dy) {
    var box = workspaceEl();
    if (!box) return;
    if (!state.settings.passagePos) {
      var rect = box.getBoundingClientRect();
      state.settings.passagePos = { x: rect.left, y: rect.top };
      box.style.width = rect.width + 'px';
    }
    var pos = state.settings.passagePos;
    state.settings.passagePos = clampPassagePos(pos.x + dx, pos.y + dy);
    applyPassagePosition();
    scheduleSave();
  }

  /* Wheel over the workspace interpolates the passage font size (18–36)
     through a rAF lerp loop, so font scaling radiates from the block centre
     instead of jumping a whole pixel per tick. Each frame shifts a pinned
     workspace by -delta/2 (clamped out of the rail); an unpinned workspace
     gets the same compensation as a relative visual offset. The width
     probe cache is dropped and lines reflow only once the zoom settles,
     synced with the Settings slider and storage throughout. */
  function fontZoomFrame() {
    fontZoomRaf = 0;
    var box = workspaceEl();
    if (fontZoomTarget == null || !box || !el.textWindow) {
      fontZoomTarget = null; fontZoomCurrent = null; return;
    }
    var before = box.getBoundingClientRect();
    var next = fontZoomCurrent + (fontZoomTarget - fontZoomCurrent) * 0.22;
    var done = Math.abs(fontZoomTarget - next) < 0.05;
    if (done) next = fontZoomTarget;
    fontZoomCurrent = next;
    /* Raw float while animating (continuous), clamped to the 18-36 range;
       the half-step snap in clampFontSize applies on slider/boot sync. */
    state.settings.fontSize = Math.max(FONT_MIN, Math.min(FONT_MAX, next));
    el.textWindow.style.fontSize = state.settings.fontSize + 'px';
    if (el.fontSize) {
      el.fontSize.value = String(Math.round(state.settings.fontSize));
      rangeFill(el.fontSize, FONT_MIN, FONT_MAX);
    }
    if (el.fontSizeValue) {
      el.fontSizeValue.textContent = String(Math.round(state.settings.fontSize * 10) / 10);
    }
    var after = box.getBoundingClientRect();
    var dw = after.width - before.width;
    var dh = after.height - before.height;
    if (state.settings.passagePos) {
      var pos = state.settings.passagePos;
      state.settings.passagePos = clampPassagePos(pos.x - dw / 2, pos.y - dh / 2);
      applyPassagePosition();
    } else {
      passageCenterDy -= dh / 2;
      box.style.position = 'relative';
      box.style.top = passageCenterDy + 'px';
    }
    scheduleSave();
    if (!done) {
      fontZoomRaf = requestAnimationFrame(fontZoomFrame);
    } else {
      fontZoomTarget = null;
      fontZoomCurrent = null;
      clearMeasureCache();
      reflowLines();
      scheduleSave();
    }
  }

  function passageWheel(e) {
    if (!el.textWindow || !workspaceEl()) return;
    if (!e.deltaY) return;
    if (e.cancelable) e.preventDefault();
    var base = fontZoomTarget == null
      ? clampFontSize(state.settings.fontSize) : fontZoomTarget;
    var inc = (e.deltaY < 0 ? 1 : -1) * FONT_WHEEL_STEP * wheelTickUnits(e.deltaY);
    fontZoomTarget = clampFontSize(base + inc);
    if (fontZoomCurrent == null) fontZoomCurrent = clampFontSize(state.settings.fontSize);
    if (!fontZoomRaf) fontZoomRaf = requestAnimationFrame(fontZoomFrame);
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

    if (state.settings.layout === 'english') {
      var en = NT.bestEnglishKeyFor(remaining);
      return en ? { code: en.code, shift: !!en.shift } : null;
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

  /* CapsLock badge on the caps keycap, driven by getModifierState on every
     key event (and cleared on window blur). */
  function updateCapsIndicator(on) {
    document.body.classList.toggle('caps-on', !!on);
    var capsKey = keyEls['CapsLock'];
    if (capsKey) capsKey.classList.toggle('caps-on', !!on);
  }

  function syncCapsLockFromEvent(e) {
    var on = false;
    try { on = !!(e && e.getModifierState && e.getModifierState('CapsLock')); } catch (err) {}
    updateCapsIndicator(on);
    return on;
  }

  /* ---------------------------------------------------------------- input */

  /* Focus the drill from anywhere: the passage stops being blurred and the
     activation overlay disappears. The exam clock is deliberately left alone -
     only a real keystroke should start it. */
  function activatePassage() {
    if (!el.capture) return;
    if (el.textWindow && el.textWindow.classList.contains('focused')) return;
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    if (el.textWindow) el.textWindow.classList.add('focused');
    if (!isExam()) beginActivity();
  }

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
        session.lastRecordAt = 0;
        session.lastKeyTime = 0;
        session._pendingDt = 0;
        session.lastRecordChar = '';
        session.correctKeys = 0;
        session.wrongKeys = 0;
        updateExamClock();
      }
    } else if (!session.started) {
      session.started = true;
      session.startTime = now;
      session.lastRecordAt = 0;
      session.lastKeyTime = 0;
      session._pendingDt = 0;
      session.lastRecordChar = '';
      session.correctKeys = 0;
      session.wrongKeys = 0;
    } else if (session.lastActivity && now - session.lastActivity > DEAD_ZONE) {
      /* Long pause: measure the new burst on its own, timing included. */
      session.startTime = now;
      session.lastRecordAt = 0;
      session.lastKeyTime = 0;
      session._pendingDt = 0;
      session.lastRecordChar = '';
      session.dtCount = 0;
      session.dtSum = 0;
      session.dtSumSq = 0;
      session.correctKeys = 0;
      session.wrongKeys = 0;
    }

    session.lastActivity = now;
    el.typingArea.classList.add('started');
    el.typingArea.classList.remove('unfocused');
    el.activateOverlay.classList.add('hide');
    hideRoundToast();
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

    if (isFlowTyping() && out === ' ' && cl.text !== ' ') {
      skipCurrentWord(cl);
      updateMetrics();
      return;
    }
    var remaining = cl.text.slice(cl.consumed);

    if (remaining.indexOf(out) === 0) {
      countKey(true, cl);
      consumeStep(cl, out.length);
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { renderLines(); updateHints(); scheduleSave(); }
    } else {
      handleWrong(cl);
    }
    updateMetrics();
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

    if (isFlowTyping() && out === ' ' && cl.text !== ' ') {
      skipCurrentWord(cl);
      updateMetrics();
      return;
    }
    var remaining = cl.text.slice(cl.consumed);

    if (out && remaining.indexOf(out) === 0) {
      countKey(true, cl);
      consumeStep(cl, out.length);
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { renderLines(); updateHints(); scheduleSave(); }
    } else {
      handleWrong(cl);
    }
    updateMetrics();
  }

  /* English QWERTY: strict 1:1 physical mapping. Matches exact case in PSC
     Exam and Custom modes (so Shift+T types 'T'); in lowercase-only Adaptive
     practice, accidental Caps Lock / Shift on a lowercase target is forgiven. */
  function typeEnglish(keyId, code) {
    var out = NT.ENGLISH_OUTPUT[keyId];
    if (out == null) return;
    flashKey(code);

    var cl = currentCluster();
    if (!cl) return;

    if (isFlowTyping() && out === ' ' && cl.text !== ' ') {
      skipCurrentWord(cl);
      updateMetrics();
      return;
    }
    var remaining = cl.text.slice(cl.consumed);
    if (state.settings.mode === 'adaptive' && /^[A-Z]$/.test(out) &&
        remaining.charAt(0) === out.toLowerCase()) {
      out = out.toLowerCase();
    }

    if (out && remaining.indexOf(out) === 0) {
      countKey(true, cl);
      consumeStep(cl, out.length);
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { renderLines(); updateHints(); scheduleSave(); }
    } else {
      handleWrong(cl);
    }
    updateMetrics();
  }

  /* Text committed by an IME (or pasted): match it grapheme by grapheme. */
  function handleCommitted(raw) {
    var text = NT.normalize(raw);
    if (!text) return;
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;

    if (isEnglish()) {
      /* Preserve case, digits and punctuation in PSC Exam / Custom; fold case
         only for the lowercase-only Adaptive English corpus. */
      if (state.settings.mode === 'adaptive') text = text.toLowerCase();
      if (!/[\x20-\x7E]/.test(text)) return;
    } else if (!NT.isDevanagariText(text) && text.trim()) {
      /* Only committed Devanagari advances the lesson; a stray latin commit
         is ignored in both Nepali layouts. */
      return;
    }

    beginActivity();
    if (isExam() && exam.ended) return;
    var parts = NT.splitGraphemes(text);

    for (var gi = 0; gi < parts.length; gi++) {
      var g = parts[gi];
      var guard = 0;
      var drifted = false;

      while (g && guard++ < 80) {
        var cl = currentCluster();
        if (!cl) break;

        if (cl.text === ' ') {
          if (g.charAt(0) === ' ') {
            g = g.slice(1);
            countKey(true, cl);
            consumeStep(cl, 1);
            completeCluster(cl);
          } else {
            handleWrong(cl);
            drifted = !isFlowTyping();
            break;
          }
          continue;
        }
        if (g.charAt(0) === ' ') {
          g = g.slice(1);
          /* Flow mode: a committed space commits the word, exactly like a
             physical Space keypress. */
          if (isFlowTyping()) skipCurrentWord(cl);
          continue;
        }

        var remaining = cl.text.slice(cl.consumed);

        if (remaining.indexOf(g) === 0) {          /* g is a prefix of cluster */
          countKey(true, cl);
          consumeStep(cl, g.length);
          if (cl.consumed >= cl.text.length) completeCluster(cl);
          else { renderLines(); updateHints(); scheduleSave(); }
          g = '';
          continue;
        }
        if (g.indexOf(remaining) === 0) {          /* commit runs past cluster */
          countKey(true, cl);
          consumeStep(cl, remaining.length);
          g = g.slice(remaining.length);
          completeCluster(cl);
          continue;
        }

        /* The commit has drifted away from the lesson text. Flag this one
           cluster and stop: retrying would mark half the line as wrong. In
           stop-on-error mode the whole commit stops at the flashed caret. */
        handleWrong(cl);
        drifted = !isFlowTyping();
        break;
      }
      if (drifted) break;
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

    if (el.insightsModal && !el.insightsModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeInsights(); }
      return;
    }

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
    if (active === el.kbGrip || active === el.kbDrag || active === el.wsDrag) return;
    if (active && (active.tagName === 'BUTTON' ||
        (active.tagName === 'INPUT' && active.type === 'range'))) {
      if (e.key === 'Enter' || e.key === ' ' || e.key.indexOf('Arrow') === 0) return;
    }

    /* Backspace edits in every mode (Adaptive, PSC Exam and Custom): it
       unwinds the last keystroke or cluster and re-derives the live metrics. */
    if (e.key === 'Backspace') {
      e.preventDefault();
      try { el.capture.focus({ preventScroll: true }); } catch (err) {}
      if (session && session.started) session.lastActivity = performance.now();
      handleBackspace();
      return;
    }
    if (e.key === 'Delete') {
      e.preventDefault();
      return;
    }

    /* Keybr's activation shortcut: Enter focuses the passage from anywhere
       (no modal open), which clears the blur and hides the overlay button. */
    if (e.key === 'Enter') {
      e.preventDefault();
      activatePassage();
      return;
    }

    var caps = syncCapsLockFromEvent(e);
    var isLetterKey = /^Key[A-Z]$/.test(e.code);
    var shift = (isLetterKey && caps) ? !e.shiftKey : e.shiftKey;
    var info = NT.getKeyInfo(e.code, shift);
    if (!info) return;

    e.preventDefault();
    el.capture.focus({ preventScroll: true });
    beginActivity();
    if (isExam() && exam.ended) return;

    if (state.settings.layout === 'traditional') {
      typeTraditional(info.id, e.code);
    } else if (state.settings.layout === 'english') {
      typeEnglish(info.id, e.code);
    } else {
      typeRoman(info.id, e.code);
    }
    updateMetrics();
  }

  /* ------------------------------------------------------- text lifecycle */

  function newText() {
    session = {
      lines: [], activeLine: 0, clusterIndex: 0, started: false, startTime: 0,
      lastActivity: 0, lastRecordAt: 0, correctKeys: 0, wrongKeys: 0, backspaces: 0, lastWord: '',
      words: {}, wordsCorrect: 0, wordsWrong: 0, nextWordId: 0,
      /* EWMA/rhythm timing for this round (see noteKeyTiming). The focus
         diagnostic pill is deliberately not reset here: it keeps showing
         the last finished round until the next one completes. */
      lastKeyTime: 0, _pendingDt: 0, lastRecordChar: '',
      dtCount: 0, dtSum: 0, dtSumSq: 0
    };
    if (isFiniteRound()) {
      /* Adaptive two-line round by default: exactly the block's two lines, no
         scrolling lookahead. Finishing line 2 records the round (see
         settleAfterAdvance) and loads the next block. */
      session.finiteRound = true;
      session.roundTotalWords = 0;
      session.lines = makeRoundLines();
      if (!session.lines.length) session.lines.push(makeLine());
      if (session.lines.length === 1) session.lines.push(makeLine());
    } else {
      session.finiteRound = false;
      /* Every other mode starts with the caret on Line 1 (top row); Lines 2
         and 3 below are the upcoming words. No dummy lead-in line. */
      session.lines.push(makeLine());
      session.lines.push(makeLine());
      session.lines.push(makeLine());
    }
    renderLines();
    updateHints();
    updateMetrics();
    scheduleSave();
  }

  function resetProgress() {
    if (!window.confirm('Reset all progress? Learned characters, English and Nepali practice, and best scores will be cleared.')) return;
    invalidateAdaptive();
    state.progress = {
      romanized: { bigrams: {} },
      traditional: { bigrams: {} },
      english: { bigrams: {} }
    };
    state.best = { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0 };
    state.totals = { keys: 0, correct: 0, wrong: 0 };
    state.history = [];
    state.daily = {};
    /* Back to the defaults: MPP Romanized layout, keyboard in normal flow,
       and the layout default target speed (25 wpm, not user-customised). */
    state.settings.layout = 'romanized';
    state.settings.targetWpm = defaultTargetWpmFor('romanized');
    state.settings.targetWpmCustom = false;
    if (el.roundFocus) {
      el.roundFocus.hidden = true;
      el.roundFocus.textContent = '';
    }
    state.settings.keyboardPos = null;
    state.settings.passagePos = null;
    shiftHeld = false;
    buildKeyboard();
    buildStrip();
    syncSettingsUI();
    applyKeyboardPosition();
    applyPassagePosition();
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
    var penalty = Math.max(0, es.gross - es.net);
    return {
      gross: es.gross, net: es.net, accuracy: accuracy,
      penalty: penalty,
      netMargin: es.net - EXAM_PASS_NET,
      accMargin: accuracy - EXAM_PASS_ACC,
      backspaces: session ? (session.backspaces || 0) : 0,
      keys: es.keys, errors: es.errors,
      correctWords: session.wordsCorrect, wrongWords: session.wordsWrong,
      duration: ms,
      strict: !!state.settings.strictPsc,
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
    if (el.examPenalty) {
      var pen = Number(result.penalty) || 0;
      el.examPenalty.textContent = (pen > 0.05 ? '-' : '') + pen.toFixed(1) + ' wpm';
      el.examPenalty.className = pen > 0.05 ? 'exam-penalty-err' : '';
    }
    if (el.examMargin) {
      var nm = Number(result.netMargin) || 0;
      var am = Number(result.accMargin) || 0;
      el.examMargin.textContent =
        (nm >= 0 ? '+' : '') + nm.toFixed(1) + ' wpm · ' +
        (am >= 0 ? '+' : '') + am.toFixed(1) + '%';
      el.examMargin.className = pass ? 'exam-margin-pass' : 'exam-margin-fail';
    }
    if (el.examBackspaces) {
      el.examBackspaces.textContent = String(result.backspaces || 0);
    }
    el.examWords.textContent = String(result.correctWords);
    el.examWrong.textContent = String(result.wrongWords);
    el.examKeys.textContent = String(result.keys);
    el.examTime.textContent = formatClock(result.duration);

    var best = state.best.examNet > 0
      ? 'Personal best: ' + state.best.examNet.toFixed(1) + ' net WPM · ' +
        state.best.examAcc.toFixed(1) + '% accuracy'
      : 'Personal best: —';
    el.examBest.textContent = best;

    el.examMeta.textContent = state.settings.examMinutes + ' min · ' +
      layoutName() + (result.strict ? ' · Strict PSC' : '') + ' · ' +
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
    el.activateOverlay.classList.add('hide');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();

    var result = computeExamResult(examDurationMs());
    exam.result = result;
    pushHistory({
      mode: 'psc', layout: state.settings.layout,
      wpm: Math.round(result.net), acc: Math.round(result.accuracy),
      score: liveStats().score, consistency: roundConsistencyPct(),
      minutes: examDurationMs() / 60000
    });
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
    el.activateOverlay.classList.remove('hide');
    el.examResultBtn.hidden = true;
    newText();
    updateExamClock();
    applyStrictPsc();
    syncDrillUI();
    syncExamPresetUI();
    updateMetrics();
  }

  function showExamResult() {
    if (exam.result) showExamModal(exam.result);
  }

  /* ---------------------------------------------------------- custom text */

  var customReturnMode = 'adaptive';

  function layoutName() {
    if (state.settings.layout === 'traditional') return 'Nepali Traditional';
    if (state.settings.layout === 'english') return 'English QWERTY';
    return 'Nepali Romanized';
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
    el.activateOverlay.classList.remove('hide');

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
    el.activateOverlay.classList.remove('hide');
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
    el.activateOverlay.classList.add('hide');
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
    applyStrictPsc();
    syncDrillUI();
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
    if (el.strictPscField) el.strictPscField.hidden = !psc;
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

    applyStrictPsc();
    syncDrillUI();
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

  function syncDrillUI() {
    var show = state.settings.mode === 'adaptive' && !isEnglish();
    if (el.drillRow) el.drillRow.hidden = !show;
    var preset = currentDrillPreset();
    if (el.drillFilterGroup) {
      Array.prototype.forEach.call(
        el.drillFilterGroup.querySelectorAll('button[data-drill]'),
        function (b) {
          var active = b.dataset.drill === preset;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
      );
    }
    if (el.insightsConjunctsBtn) el.insightsConjunctsBtn.hidden = isEnglish();
    if (el.insightsNumeralsBtn) el.insightsNumeralsBtn.hidden = isEnglish();
  }

  function setDrillPreset(preset) {
    if (preset !== 'all' && preset !== 'conjuncts' && preset !== 'numerals') return;
    var changed = state.settings.drillPreset !== preset;
    state.settings.drillPreset = preset;
    syncDrillUI();
    if (changed && state.settings.mode === 'adaptive' && !isEnglish()) {
      newText();
    }
    scheduleSave();
    if (state.settings.mode === 'adaptive') {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function applyStrictPsc() {
    var on = !!state.settings.strictPsc;
    if (el.examStrictBtn) {
      el.examStrictBtn.classList.toggle('active', on);
      el.examStrictBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (el.strictPscToggle) {
      el.strictPscToggle.setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  function setStrictPsc(on) {
    state.settings.strictPsc = !!on;
    applyStrictPsc();
    scheduleSave();
    if (isExam() && !exam.ended) {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }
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

  /* Visual toggles: space dots in the passage and finger-zone key tints. */
  function applyVisualToggles() {
    var dotsOn = state.settings.showSpaceDots !== false;
    var colorsOn = state.settings.keyColors !== false;
    document.body.classList.toggle('space-dots-off', !dotsOn);
    document.body.classList.toggle('key-colors-off', !colorsOn);
    if (el.spaceDotsToggle) {
      el.spaceDotsToggle.setAttribute('aria-checked', dotsOn ? 'true' : 'false');
    }
    if (el.keyColorsToggle) {
      el.keyColorsToggle.setAttribute('aria-checked', colorsOn ? 'true' : 'false');
    }
  }

  function setSpaceDots(on) {
    state.settings.showSpaceDots = !!on;
    applyVisualToggles();
    scheduleSave();
  }

  function setKeyColors(on) {
    state.settings.keyColors = !!on;
    applyVisualToggles();
    scheduleSave();
  }

  /* ---------------------------------------------------------------- theme */

  function updateThemeTrigger(id) {
    var meta = THEME_META[id] || THEME_META['keybr-dark'];
    if (el.themeTriggerName) {
      el.themeTriggerName.textContent = meta.name;
      el.themeTriggerName.title = meta.name;
    }
    if (el.themeTriggerPill) {
      el.themeTriggerPill.style.setProperty('--pill-bg', meta.bg);
      el.themeTriggerPill.style.setProperty('--pill-accent', meta.accent);
      el.themeTriggerPill.style.setProperty('--pill-text', meta.ink);
    }
    if (el.themeBtn) {
      el.themeBtn.title = 'Theme · ' + meta.name + ' (Ctrl+Shift+P)';
      el.themeBtn.setAttribute('aria-label', 'Theme: ' + meta.name);
    }
  }

  var themeFadeTimer = 0, previewTimer = 0;
  function markThemeFading() {
    var root = document.documentElement;
    root.classList.add('theme-fading');
    clearTimeout(themeFadeTimer);
    themeFadeTimer = setTimeout(function () {
      root.classList.remove('theme-fading');
    }, 620);
  }
  function schedulePreview(id) {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () { paintTheme(id); }, 90);
  }

  /* Paint a theme without touching the saved settings (live preview). */
  function paintTheme(id) {
    var t = normalizeTheme(id);
    if (document.documentElement.getAttribute('data-theme') !== t) markThemeFading();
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

  /* Anchor the compact palette beside the Theme trigger (to its left on
     desktop), bottom-aligned with it where there is room; below the trigger
     when the rail has collapsed into a top strip. */
  function positionThemePalette() {
    if (!themePicker.open || !el.themeModal || !el.themeBtn) return;
    var palette = el.themeModal.querySelector('.theme-palette');
    if (!palette) return;
    var rect = el.themeBtn.getBoundingClientRect();
    var w = palette.offsetWidth || 300;
    var h = palette.offsetHeight || 420;
    var left = rect.left - w - 8;
    var top = rect.bottom - h;
    if (left < 12) {
      left = Math.max(12, Math.min(rect.left, window.innerWidth - w - 12));
      top = rect.bottom + 8;
    }
    if (top < 12) top = 12;
    if (top + h > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - h - 12);
    }
    palette.style.left = left + 'px';
    palette.style.top = top + 'px';
    palette.style.right = 'auto';
    palette.style.bottom = 'auto';
  }

  /* Live-preview follows the mouse exactly like the arrow keys: hovering a
     row paints its theme at once (click/Enter commits, Esc reverts). The
     list is not rebuilt, so the row under the cursor stays put. */
  function previewThemeIndex(index) {
    var items = filteredThemes();
    if (index < 0 || index >= items.length || index === themePicker.index) return;
    themePicker.index = index;
    if (el.themeList) {
      Array.prototype.forEach.call(
        el.themeList.querySelectorAll('.theme-item'), function (li, i) {
          var on = i === index;
          li.classList.toggle('selected', on);
          li.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }
    schedulePreview(items[index]);
  }

  function previewThemeFromEvent(e) {
    var item = e.target && e.target.closest ? e.target.closest('.theme-item') : null;
    if (!item || !el.themeList) return;
    var list = Array.prototype.slice.call(el.themeList.querySelectorAll('.theme-item'));
    var idx = list.indexOf(item);
    if (idx !== -1) previewThemeIndex(idx);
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
    positionThemePalette();
    setTimeout(function () {
      try { el.themeSearch.focus(); } catch (e) {}
    }, 20);
  }

  /* commit = true keeps the previewed theme, false restores the saved one. */
  function closeThemePicker(commit) {
    clearTimeout(previewTimer);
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
    schedulePreview(items[themePicker.index]);      /* live preview */
  }

  function commitThemeSelection() {
    clearTimeout(previewTimer);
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
      (el.insightsModal && !el.insightsModal.hidden) ||
      (el.settingsPop && !el.settingsPop.hidden);
  }

  /* -------------------------------------------------------------- insights */
  /* Offline analytics dashboard: summary cards, an inline-SVG WPM/accuracy
     trend over the last 50 history entries, and per-key/bigram rankings
     for the active layout. Rendered fresh on every open. */

  function renderInsightsChart() {
    var wrap = el.insightsChart;
    if (!wrap) return;
    var hist = (state.history || []).slice(-50);
    if (el.insightsChartNote) {
      el.insightsChartNote.textContent = hist.length
        ? hist.length + ' sessions · solid = WPM · dashed = accuracy % · red dots = PSC exams'
        : '';
    }
    if (!hist.length) {
      wrap.innerHTML = '<svg viewBox="0 0 560 170" role="img" aria-label="No sessions yet">' +
        '<text class="chart-empty" x="280" y="88" text-anchor="middle">' +
        'Complete a round or PSC exam to see trends.</text></svg>';
      return;
    }
    var W = 560, H = 190, padL = 38, padR = 12, padT = 14, padB = 22;
    var maxWpm = 50;
    hist.forEach(function (h) { if (h.wpm > maxWpm) maxWpm = h.wpm; });
    maxWpm = Math.ceil(maxWpm * 1.15);
    function X(i) {
      return padL + (W - padL - padR) * (hist.length === 1 ? 0.5 : i / (hist.length - 1));
    }
    function YW(v) { return padT + (H - padT - padB) * (1 - v / maxWpm); }
    function YA(v) { return padT + (H - padT - padB) * (1 - v / 100); }
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="WPM and accuracy trend">'];
    [0, 0.5, 1].forEach(function (f) {
      var y = YW(maxWpm * f);
      out.push('<line class="chart-grid" x1="' + padL + '" y1="' + y.toFixed(1) +
        '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '"/>');
      out.push('<text class="chart-axis" x="' + (padL - 5) + '" y="' + (y + 3).toFixed(1) +
        '" text-anchor="end">' + Math.round(maxWpm * f) + '</text>');
    });
    var accPts = hist.map(function (h, i) {
      return X(i).toFixed(1) + ',' + YA(h.acc).toFixed(1);
    }).join(' ');
    if (hist.length > 1) {
      out.push('<polyline class="chart-acc" points="' + accPts + '"/>');
    }
    var adIdx = [];
    hist.forEach(function (h, i) { if (h.mode === 'adaptive') adIdx.push(i); });
    if (adIdx.length > 1) {
      var area = 'M' + X(adIdx[0]).toFixed(1) + ',' + YA(0).toFixed(1);
      var linePts = [];
      adIdx.forEach(function (i) {
        area += ' L' + X(i).toFixed(1) + ',' + YW(hist[i].wpm).toFixed(1);
        linePts.push(X(i).toFixed(1) + ',' + YW(hist[i].wpm).toFixed(1));
      });
      area += ' L' + X(adIdx[adIdx.length - 1]).toFixed(1) + ',' + YA(0).toFixed(1) + ' Z';
      out.push('<path class="chart-area" d="' + area + '"/>');
      out.push('<polyline class="chart-line" points="' + linePts.join(' ') + '"/>');
    }
    hist.forEach(function (h, i) {
      var tip = (h.date || '') + ' · ' + h.wpm + ' wpm · ' + h.acc + '%';
      if (h.mode === 'psc') {
        out.push('<circle class="chart-psc" cx="' + X(i).toFixed(1) + '" cy="' +
          YW(h.wpm).toFixed(1) + '" r="4"><title>' + tip + '</title></circle>');
      } else {
        out.push('<circle class="chart-point" cx="' + X(i).toFixed(1) + '" cy="' +
          YW(h.wpm).toFixed(1) + '" r="3.5"><title>' + tip + '</title></circle>');
      }
    });
    out.push('<text class="chart-axis" x="' + (W - padR) + '" y="' + (H - 4) +
      '" text-anchor="end">wpm</text></svg>');
    wrap.innerHTML = out.join('');
  }

  function insightsKeyRow(row, cls) {
    var div = document.createElement('div');
    div.className = 'insights-key-row' + (cls ? ' ' + cls : '');
    var glyph = document.createElement('span');
    glyph.className = 'key-glyph';
    glyph.textContent = row.glyph;
    var stats = document.createElement('span');
    stats.textContent = row.wpm + ' wpm · ' + row.acc + '% accuracy';
    var conf = document.createElement('span');
    conf.className = 'key-conf';
    conf.textContent = row.conf + '% confidence · ' + row.hits + ' samples';
    div.appendChild(glyph);
    div.appendChild(stats);
    div.appendChild(conf);
    return div;
  }

  function insightsKeyGroup(title, rows, cls) {
    var group = document.createElement('div');
    group.className = 'insights-key-group';
    var h = document.createElement('h4');
    h.textContent = title;
    group.appendChild(h);
    var list = document.createElement('div');
    list.className = 'insights-key-rows';
    if (!rows.length) {
      var empty = document.createElement('div');
      empty.className = 'insights-key-row';
      empty.textContent = 'No data yet — type a few rounds first.';
      list.appendChild(empty);
    } else {
      rows.forEach(function (row) { list.appendChild(insightsKeyRow(row, cls)); });
    }
    group.appendChild(list);
    return group;
  }

  function renderInsightsKeys() {
    var wrap = el.insightsKeys;
    if (!wrap) return;
    wrap.textContent = '';
    if (el.insightsLayout) el.insightsLayout.textContent = layoutName();
    var ctx = adaptiveContext();
    var map = activeProgress();
    var rows = ctx.list.slice(0, ctx.count).map(function (ch) {
      var st = map[ch];
      var n = st ? (Number(st.h) || 0) + (Number(st.m) || 0) : 0;
      return {
        glyph: ch,
        hits: charHits(st),
        wpm: Math.round(keyWpmFor(st)),
        acc: n ? Math.round(((Number(st.h) || 0) / n) * 100) : 0,
        conf: Math.round(confidenceFor(st) * 100),
        confVal: confidenceFor(st)
      };
    });
    var practised = rows.filter(function (r) { return r.hits > 0; });
    var fastest = practised.slice().sort(function (a, b) { return b.wpm - a.wpm; }).slice(0, 3);
    var slowest = practised.slice().sort(function (a, b) {
      if (a.confVal !== b.confVal) return a.confVal - b.confVal;
      return a.wpm - b.wpm;
    }).slice(0, 5);
    wrap.appendChild(insightsKeyGroup('Top fastest keys', fastest, 'fast'));
    wrap.appendChild(insightsKeyGroup('Slowest bottlenecks', slowest, 'slow'));

    var bigMap = activeBigrams();
    var bigRows = Object.keys(bigMap).map(function (key) {
      var e = bigMap[key];
      return {
        glyph: key.split('\u0001').join(''),
        hits: Number(e.n) || 0,
        wpm: Math.round(60000 / ((Number(e.ewmaMs) || EWMA_INIT_MS) * 5)),
        acc: Math.round((1 - charEwmaErr(e)) * 100),
        conf: Math.round(bigramConfidence(e) * 100),
        ewmaMs: Number(e.ewmaMs) || EWMA_INIT_MS
      };
    }).filter(function (r) { return r.hits >= 2; })
      .sort(function (a, b) { return b.ewmaMs - a.ewmaMs; })
      .slice(0, 5);
    wrap.appendChild(insightsKeyGroup('Slowest bigrams & conjuncts', bigRows, 'slow'));

    var all = rows.slice().sort(function (a, b) { return a.confVal - b.confVal; });
    wrap.appendChild(insightsKeyGroup('All unlocked keys — weakest first', all, ''));
  }

  function insightsCard(label, value, sub) {
    var card = document.createElement('div');
    card.className = 'insight-card';
    var l = document.createElement('span');
    l.className = 'insight-label';
    l.textContent = label;
    var v = document.createElement('strong');
    v.textContent = value;
    card.appendChild(l);
    card.appendChild(v);
    if (sub) {
      var s = document.createElement('span');
      s.className = 'insight-sub';
      s.textContent = sub;
      card.appendChild(s);
    }
    return card;
  }

  function renderInsights() {
    if (el.insightsCards) {
      el.insightsCards.textContent = '';
      var hist = state.history || [];
      el.insightsCards.appendChild(insightsCard('Top speed',
        Math.round(allTimeTopSpeed()) + ' wpm', 'all time'));
      el.insightsCards.appendChild(insightsCard('Average net WPM',
        averageNetWpm() + ' wpm', hist.length + ' sessions'));
      el.insightsCards.appendChild(insightsCard('Overall accuracy',
        overallAccuracyPct() + '%', 'all-time keys'));
      el.insightsCards.appendChild(insightsCard('Consistency',
        averageConsistencyPct() + '%', 'rhythm average'));
      el.insightsCards.appendChild(insightsCard('Practice time',
        formatDuration(totalPracticeMinutes()), 'active typing'));
      el.insightsCards.appendChild(insightsCard('Daily streak',
        String(dailyStreak()), 'day' + (dailyStreak() === 1 ? '' : 's') + ' in a row'));
    }
    if (el.insightsPsc) {
      el.insightsPsc.textContent = '';
      var span = document.createElement('span');
      var r = pscReadiness();
      span.textContent = 'PSC readiness: at least ' + EXAM_PASS_NET +
        ' net WPM & ' + EXAM_PASS_ACC + '% accuracy — best ' +
        r.net.toFixed(1) + ' wpm · ' + r.acc.toFixed(1) + '%';
      el.insightsPsc.appendChild(span);
      var badge = document.createElement('span');
      badge.className = 'exam-badge ' + (r.pass ? 'pass' : 'fail');
      badge.textContent = r.pass ? 'READY' : (r.hasData ? 'NOT YET' : 'NO EXAM YET');
      el.insightsPsc.appendChild(badge);
    }
    syncDrillUI();
    renderInsightsChart();
    renderInsightsKeys();
  }

  function openInsights() {
    if (!el.insightsModal) return;
    closeSettings();
    renderInsights();
    if (el.insightsNote) el.insightsNote.textContent = '';
    el.insightsModal.hidden = false;
    document.body.classList.add('modal-open');
    if (el.insightsBtn) el.insightsBtn.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      try { el.insightsClose.focus(); } catch (e) {}
    }, 20);
  }

  function closeInsights() {
    if (!el.insightsModal || el.insightsModal.hidden) return;
    el.insightsModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (el.insightsBtn) el.insightsBtn.setAttribute('aria-expanded', 'false');
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function exportStatsJSON() {
    try {
      var payload = {
        exportedAt: new Date().toISOString(),
        settings: {
          layout: state.settings.layout,
          targetWpm: currentTargetWpm(),
          dailyGoalMinutes: dailyGoalMinutes()
        },
        best: state.best,
        totals: state.totals,
        history: state.history || [],
        daily: state.daily || {},
        progress: state.progress
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'neplit-stats.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      if (el.insightsNote) el.insightsNote.textContent = 'Stats exported as JSON.';
    } catch (err) {
      if (el.insightsNote) el.insightsNote.textContent = 'Export is unavailable in this browser.';
    }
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

  var FONT_MIN = 18;
  var FONT_MAX = 36;

  function clampFontSize(value) {
    var v = Number(value);
    if (!isFinite(v)) return defaultFontSize();
    /* Half-pixel steps: the wheel zoom interpolates continuously and lands
       on .5 steps, which the Settings slider then snaps to for display. */
    return Math.max(FONT_MIN, Math.min(FONT_MAX, Math.round(v * 2) / 2));
  }

  /* Passage size is written inline so it wins over the CSS default and can
     never be overridden by a theme. */
  function applyFontSize() {
    if (!el.textWindow) return;
    var v = clampFontSize(state.settings.fontSize);
    state.settings.fontSize = v;
    el.textWindow.style.fontSize = v + 'px';
    if (el.fontSize) {
      el.fontSize.value = String(v);
      rangeFill(el.fontSize, FONT_MIN, FONT_MAX);
    }
    if (el.fontSizeValue) el.fontSizeValue.textContent = String(v);
  }

  /* A size change invalidates every cached word width, then reflows the three
     visible lines at once so Line 1-3 never overflow or orphan a word. */
  function setFontSize(value) {
    cancelFontZoom();
    state.settings.fontSize = clampFontSize(value);
    applyFontSize();
    clearMeasureCache();
    reflowLines();
    scheduleSave();
  }

  function syncSettingsUI() {
    var tw = currentTargetWpm();
    state.settings.targetWpm = tw;
    if (el.targetWpm) {
      el.targetWpm.value = String(tw);
      rangeFill(el.targetWpm, TARGET_WPM_MIN, TARGET_WPM_MAX);
    }
    if (el.targetWpmValue) el.targetWpmValue.textContent = String(tw);

    var dg = dailyGoalMinutes();
    state.settings.dailyGoalMinutes = dg;
    if (el.dailyGoalMinutes) {
      el.dailyGoalMinutes.value = String(dg);
      rangeFill(el.dailyGoalMinutes, 5, 60);
    }
    if (el.dailyGoalMinutesValue) el.dailyGoalMinutesValue.textContent = String(dg);
    updateDailyGoalUI();

    [el.layoutSeg, el.railLayoutSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(group.querySelectorAll('button[data-layout]'), function (b) {
        var active = b.dataset.layout === state.settings.layout;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });

    [el.behaviorSeg, el.railBehaviorSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(group.querySelectorAll('button[data-behavior]'), function (b) {
        var active = normalizeBehavior(b.dataset.behavior) === typingBehavior();
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });

    if (el.passageModeSeg) {
      Array.prototype.forEach.call(
        el.passageModeSeg.querySelectorAll('button[data-passage]'), function (b) {
          var active = normalizePassageMode(b.dataset.passage) === state.settings.passageMode;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    if (el.behaviorNote) {
      el.behaviorNote.textContent = isFlowTyping()
        ? 'Monkeytype flow: mistakes are marked and the caret moves on, Space commits a word with errors, and Backspace edits back across words.'
        : 'Keybr stop-on-error: a wrong key flashes the character and holds the caret until the right key is pressed. Backspace still steps back.';
    }

    document.body.classList.toggle('layout-english', isEnglish());
    document.body.classList.toggle('layout-traditional', isTraditional());
    syncDrillUI();

    el.layoutNote.textContent = isEnglish()
      ? 'English QWERTY — standard 1:1 letter keys. Adaptive practice unlocks e, n, i, t, r, l, s, a, o, u first.'
      : isTraditional()
        ? 'Traditional Unicode layout, compatible with Preeti-style ASCII typing.'
        : 'MPP Nepali Unicode Romanized — one glyph per key. Hold Shift for the upper layer.';

    if (el.textWindow) el.textWindow.lang = isEnglish() ? 'en' : 'ne';
    if (el.capture) {
      el.capture.lang = isEnglish() ? 'en' : 'ne';
      el.capture.setAttribute('aria-label',
        isEnglish() ? 'English typing input' : 'Nepali typing input');
    }

    applyFontSize();
    applyVisualToggles();
    syncKeyboardSizeUI();
    updateModeUI();
  }

  function setTypingBehavior(value) {
    var v = normalizeBehavior(value);
    if (!v) return;
    if (v === typingBehavior()) { syncSettingsUI(); return; }
    state.settings.typingBehavior = v;
    /* A held error flash belongs to the old strictness; clear it on the caret. */
    if (session) {
      var cl = currentCluster();
      if (cl) cl.flashError = false;
    }
    syncSettingsUI();
    if (session) {
      renderLines();
      updateHints();
    }
    scheduleSave();
  }

  function setPassageMode(value) {
    var v = normalizePassageMode(value);
    if (!v) return;
    if (v === state.settings.passageMode) { syncSettingsUI(); return; }
    state.settings.passageMode = v;
    syncSettingsUI();
    scheduleSave();
    /* The new block shape applies immediately in Adaptive practice. */
    if (state.settings.mode === 'adaptive') newText();
  }

  function setLayout(layout) {
    if (LAYOUTS.indexOf(layout) === -1) return;
    if (state.settings.layout === layout) return;

    state.settings.layout = layout;
    invalidateAdaptive();
    clearMeasureCache();
    shiftHeld = false;

    /* Until the user moves the slider themselves, the target follows the
       layout default (35 wpm for English, 25 wpm for the Nepali layouts). */
    if (state.settings.targetWpmCustom !== true) {
      state.settings.targetWpm = defaultTargetWpmFor(layout);
    }

    buildKeyboard();
    buildStrip();
    syncSettingsUI();

    if (isExam()) {
      resetExam();
      scheduleSave();
      return;
    }

    if (isCustom()) {
      if (initCustomFromSettings()) {
        custom.index = 0;
        custom.finished = false;
        hideCustomDoneModal();
        el.capture.readOnly = false;
        el.capture.value = '';
        el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
        el.activateOverlay.classList.remove('hide');
        newText();
        updateMetrics();
        scheduleSave();
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      } else {
        openCustomModal();
      }
      return;
    }

    newText();
    updateMetrics();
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
  window.addEventListener('resize', positionThemePalette);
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
    /* Wheel over the keyboard resizes it instead of scrolling the page. */
    el.kbShell.addEventListener('wheel', kbWheel, { passive: false });
    window.addEventListener('resize', function () { applyKeyboardPosition(); });
  }

  /* Drag strip and bottom-right ✥ anchor: double-click or Home/Enter returns
     to centred document flow; arrow keys nudge. Both surfaces share one
     wiring so the two grab targets behave identically. */
  function wireKeyboardMoveKeys(node, allowEnter) {
    if (!node) return;
    node.addEventListener('dblclick', function (e) {
      e.preventDefault();
      resetKeyboardPosition();
    });
    node.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 60 : 20;
      if (e.key === 'ArrowLeft') { e.preventDefault(); nudgeKeyboardPosition(-step, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); nudgeKeyboardPosition(step, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); nudgeKeyboardPosition(0, -step); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); nudgeKeyboardPosition(0, step); }
      else if (e.key === 'Home' || (allowEnter && e.key === 'Enter')) {
        e.preventDefault();
        resetKeyboardPosition();
      }
    });
  }

  wireKeyboardMoveKeys(el.kbDrag, true);
  wireKeyboardMoveKeys(el.kbMove, false);

  /* Top-workspace drag: the ✥ handle or the box border repositions the
     whole block; double-click/Home on the handle recentres it. Wheel over
     the box (the capture textarea covers the passage, so the listener sits
     on the container) zooms the font around the block midpoint. */
  if (el.topWorkspaceBox) {
    if (window.PointerEvent) {
      el.topWorkspaceBox.addEventListener('pointerdown', passageMoveStart);
      window.addEventListener('pointermove', passageMoveDrag);
      window.addEventListener('pointerup', passageMoveEnd);
      window.addEventListener('pointercancel', passageMoveEnd);
    } else {
      el.topWorkspaceBox.addEventListener('mousedown', passageMoveStart);
      window.addEventListener('mousemove', passageMoveDrag);
      window.addEventListener('mouseup', passageMoveEnd);
    }
    el.topWorkspaceBox.addEventListener('wheel', passageWheel, { passive: false });
    window.addEventListener('resize', function () { applyPassagePosition(); });
  }
  /* The workspace top strip and its bottom-right ✥ anchor reset/nudge the
     block the same way the keyboard ones do. */
  function wirePassageMoveKeys(node) {
    if (!node) return;
    node.addEventListener('dblclick', function (e) {
      e.preventDefault();
      resetPassagePosition();
    });
    node.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 60 : 20;
      if (e.key === 'ArrowLeft') { e.preventDefault(); nudgePassagePosition(-step, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); nudgePassagePosition(step, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); nudgePassagePosition(0, -step); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); nudgePassagePosition(0, step); }
      else if (e.key === 'Home') { e.preventDefault(); resetPassagePosition(); }
    });
  }

  wirePassageMoveKeys(el.wsDrag);
  wirePassageMoveKeys(el.topWorkspaceHandle);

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
    var v = clampTargetWpm(el.targetWpm.value, currentTargetWpm());
    state.settings.targetWpm = v;
    state.settings.targetWpmCustom = true;
    rangeFill(el.targetWpm, TARGET_WPM_MIN, TARGET_WPM_MAX);
    el.targetWpmValue.textContent = String(v);
    if (el.speedStat) el.speedStat.title = 'goal ' + v + ' wpm';
    /* Confidence is derived live from the target, so tiles (including
       auto-demoted mastered keys) and the current-key bar follow at once. */
    refreshStrip();
    updateCurrentKey();
    updateMetrics();
    scheduleSave();
  });

  if (el.dailyGoalMinutes) {
    el.dailyGoalMinutes.addEventListener('input', function () {
      var v = Math.max(5, Math.min(120, Math.round(Number(el.dailyGoalMinutes.value) || 15)));
      state.settings.dailyGoalMinutes = v;
      rangeFill(el.dailyGoalMinutes, 5, 60);
      if (el.dailyGoalMinutesValue) el.dailyGoalMinutesValue.textContent = String(v);
      updateDailyGoalUI();
      scheduleSave();
    });
  }

  if (el.fontSize) {
    el.fontSize.addEventListener('input', function () {
      setFontSize(el.fontSize.value);
    });
  }

  if (el.keyboardSize) {
    el.keyboardSize.addEventListener('input', function () {
      setKeyboardWidth(el.keyboardSize.value, true);
      if (state.settings.keyboardPos) applyKeyboardPosition();
    });
  }

  function onLayoutClick(e) {
    var btn = e.target.closest('button[data-layout]');
    if (!btn) return;
    setLayout(btn.dataset.layout);
  }
  el.layoutSeg.addEventListener('click', onLayoutClick);
  if (el.railLayoutSeg) el.railLayoutSeg.addEventListener('click', onLayoutClick);

  function onBehaviorClick(e) {
    var btn = e.target.closest('button[data-behavior]');
    if (!btn) return;
    setTypingBehavior(btn.dataset.behavior);
  }
  if (el.behaviorSeg) el.behaviorSeg.addEventListener('click', onBehaviorClick);
  if (el.railBehaviorSeg) el.railBehaviorSeg.addEventListener('click', onBehaviorClick);

  function onPassageClick(e) {
    var btn = e.target.closest('button[data-passage]');
    if (!btn) return;
    setPassageMode(btn.dataset.passage);
  }
  if (el.passageModeSeg) el.passageModeSeg.addEventListener('click', onPassageClick);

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
  if (el.spaceDotsToggle) {
    el.spaceDotsToggle.addEventListener('click', function () {
      setSpaceDots(state.settings.showSpaceDots === false);
    });
  }
  if (el.keyColorsToggle) {
    el.keyColorsToggle.addEventListener('click', function () {
      setKeyColors(state.settings.keyColors === false);
    });
  }
  if (el.strictPscToggle) {
    el.strictPscToggle.addEventListener('click', function () {
      setStrictPsc(!state.settings.strictPsc);
    });
  }
  if (el.examStrictBtn) {
    el.examStrictBtn.addEventListener('click', function () {
      setStrictPsc(!state.settings.strictPsc);
    });
  }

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
      clearTimeout(previewTimer);
      var item = e.target.closest('.theme-item');
      if (!item) return;
      var id = item.dataset.theme;
      if (!id || THEMES.indexOf(id) === -1) return;
      state.settings.theme = id;
      applyTheme();
      scheduleSave();
      closeThemePicker(true);
    });
    /* Real-time preview on hover / mouse movement over the rows. */
    el.themeList.addEventListener('pointerover', previewThemeFromEvent);
    el.themeList.addEventListener('mousemove', previewThemeFromEvent);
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

  if (el.insightsBtn) {
    el.insightsBtn.addEventListener('click', function () {
      if (el.insightsModal && !el.insightsModal.hidden) closeInsights(); else openInsights();
    });
  }
  if (el.insightsClose) el.insightsClose.addEventListener('click', closeInsights);
  if (el.insightsModal) {
    el.insightsModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.insightsModal) closeInsights();
    });
  }
  if (el.insightsExportBtn) el.insightsExportBtn.addEventListener('click', exportStatsJSON);
  if (el.insightsClearBtn) {
    el.insightsClearBtn.addEventListener('click', function () {
      if (!window.confirm('Clear session history? Best scores, daily minutes and key progress are kept.')) return;
      state.history = [];
      saveNow();
      renderInsights();
      if (el.insightsNote) el.insightsNote.textContent = 'Session history cleared.';
    });
  }
  if (el.drillFilterGroup) {
    el.drillFilterGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-drill]');
      if (!btn) return;
      setDrillPreset(btn.dataset.drill);
    });
  }
  if (el.insightsPracticeBtn) {
    el.insightsPracticeBtn.addEventListener('click', function () {
      closeInsights();
      /* Adaptive word weighting already drills the weakest unlocked keys and
         slowest bigrams, so a fresh adaptive block is a focused round. */
      state.settings.drillPreset = 'all';
      syncDrillUI();
      if (state.settings.mode !== 'adaptive') setMode('adaptive');
      else newText();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  if (el.insightsConjunctsBtn) {
    el.insightsConjunctsBtn.addEventListener('click', function () {
      closeInsights();
      state.settings.drillPreset = 'conjuncts';
      syncDrillUI();
      if (state.settings.mode !== 'adaptive') setMode('adaptive');
      else newText();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  if (el.insightsNumeralsBtn) {
    el.insightsNumeralsBtn.addEventListener('click', function () {
      closeInsights();
      state.settings.drillPreset = 'numerals';
      syncDrillUI();
      if (state.settings.mode !== 'adaptive') setMode('adaptive');
      else newText();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }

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

  if (el.activateHint) {
    el.activateHint.addEventListener('click', function (e) {
      e.preventDefault();
      activatePassage();
    });
  }
  el.capture.addEventListener('focus', function () {
    el.typingArea.classList.remove('unfocused');
    if (el.textWindow) el.textWindow.classList.add('focused');
  });
  el.capture.addEventListener('blur', function () {
    el.typingArea.classList.add('unfocused');
    if (el.textWindow) el.textWindow.classList.remove('focused');
  });
  window.addEventListener('blur', function () {
    el.typingArea.classList.add('unfocused');
    if (el.textWindow) el.textWindow.classList.remove('focused');
    setShiftHeld(false);
    updateCapsIndicator(false);
  });

  document.addEventListener('keyup', function (e) {
    if (e.key === 'CapsLock') syncCapsLockFromEvent(e);
    if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      setShiftHeld(false);
    }
  });
  window.addEventListener('focus', function () {
    if (document.activeElement === el.capture) {
      el.typingArea.classList.remove('unfocused');
      if (el.textWindow) el.textWindow.classList.add('focused');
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
  applyPassagePosition();
  applyHints();
  applyTheme();
  updateExamClock();

  /* Refresh cached Devanagari word widths once bundled Noto Sans Devanagari
     woff2 finishes loading, so line budgets match exact glyph metrics. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      clearMeasureCache();
      if (session && !session.started && !isCustom()) {
        if (isExam()) resetExam();
        else newText();
      }
    }).catch(function () {});
  }

  setInterval(function () {
    if (!session) return;
    accumulatePracticeTime();
    if (isExam()) { tickExam(); return; }
    if (session.started) updateMetrics();
  }, PAUSE);

  /* Neplit opens in Keybr's state: the passage is blurred and waits for the
     learner to click it or press Enter. Typing any character focuses it
     straight away, so nothing is lost for fast typists. */

})();
