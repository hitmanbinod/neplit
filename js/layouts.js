/* ==========================================================================
   Nepali typing tutor — layout data & text helpers
   No dependencies. Exposes: window.NT (namespace)
   ========================================================================== */
(function (root) {
  'use strict';

  /* Physical key table (US QWERTY). Index 0 = unshifted, 1 = shifted.
     We match on event.code so Caps Lock never matters. */
  var CODE_INFO = {
    Backquote: ['`', '~'],
    Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'],
    Digit4: ['4', '$'], Digit5: ['5', '%'], Digit6: ['6', '^'],
    Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('],
    Digit0: ['0', ')'],
    Minus: ['-', '_'], Equal: ['=', '+'],
    KeyQ: ['q', 'Q'], KeyW: ['w', 'W'], KeyE: ['e', 'E'],
    KeyR: ['r', 'R'], KeyT: ['t', 'T'], KeyY: ['y', 'Y'],
    KeyU: ['u', 'U'], KeyI: ['i', 'I'], KeyO: ['o', 'O'],
    KeyP: ['p', 'P'],
    BracketLeft: ['[', '{'], BracketRight: [']', '}'],
    Backslash: ['\\', '|'],
    KeyA: ['a', 'A'], KeyS: ['s', 'S'], KeyD: ['d', 'D'],
    KeyF: ['f', 'F'], KeyG: ['g', 'G'], KeyH: ['h', 'H'],
    KeyJ: ['j', 'J'], KeyK: ['k', 'K'], KeyL: ['l', 'L'],
    Semicolon: [';', ':'], Quote: ["'", '"'],
    KeyZ: ['z', 'Z'], KeyX: ['x', 'X'], KeyC: ['c', 'C'],
    KeyV: ['v', 'V'], KeyB: ['b', 'B'], KeyN: ['n', 'N'],
    KeyM: ['m', 'M'],
    Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'],
    Space: [' ', ' ']
  };

  /* ---------------------------------------------------------------- */
  /* Nepali Unicode Traditional (LTK / ne-trad-ttf compatible)        */
  /* key id -> produced text. Each id is the shifted or unshifted     */
  /* character on a US key.                                           */
  /* ---------------------------------------------------------------- */
  var TRADITIONAL = {
    '`': 'ञ', '~': 'ऽ',
    '1': '१', '2': '२', '3': '३', '4': '४', '5': '५',
    '6': '६', '7': '७', '8': '८', '9': '९', '0': '०',
    '-': 'औ', '_': 'ओ', '=': '.', '+': 'ं',
    '!': 'ज्ञ', '@': 'ई', '#': 'घ', '$': 'द्ध', '%': 'छ',
    '^': 'ट', '&': 'ठ', '*': 'ड', '(': 'ढ', ')': 'ण',

    'q': 'त्र', 'Q': 'त्त',
    'w': 'ध', 'W': 'ध्',
    'e': 'भ', 'E': 'भ्',
    'r': 'च', 'R': 'च्',
    't': 'त', 'T': 'त्',
    'y': 'थ', 'Y': 'थ्',
    'u': 'ग', 'U': 'ग्',
    'i': 'ष', 'I': 'क्ष',
    'o': 'य', 'O': 'इ',
    'p': 'उ', 'P': 'ए',
    '[': 'ृ', '{': '',
    ']': 'े', '}': 'ै',
    '\\': '्', '|': '',

    'a': 'ब', 'A': 'आ',
    's': 'क', 'S': 'क्',
    'd': 'म', 'D': 'म्',
    'f': 'ा', 'F': 'ँ',
    'g': 'न', 'G': 'न्',
    'h': 'ज', 'H': 'झ',
    'j': 'व', 'J': 'ो',
    'k': 'प', 'K': 'फ',
    'l': 'ि', 'L': 'ी',
    ';': 'स', ':': 'स्',
    "'": 'ु', '"': 'ू',

    'z': 'श', 'Z': 'श्',
    'x': 'ह', 'X': 'ह्',
    'c': 'अ', 'C': 'ऋ',
    'v': 'ख', 'V': 'ॐ',
    'b': 'द', 'B': 'ौ',
    'n': 'ल', 'N': 'ल्',
    'm': '', 'M': 'ः',
    ',': ',', '<': '?',
    '.': '।', '>': 'श्र',
    '/': 'र', '?': '?',

    ' ': ' '
  };

  /* Independent vowels / matras / signs / consonants used by the tutor. */
  var VOWELS = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ'];
  var MATRAS = ['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ'];
  var SIGNS = ['ं', 'ँ', 'ः', '्'];
  var CONSONANTS = [
    'क', 'ख', 'ग', 'घ', 'ङ',
    'च', 'छ', 'ज', 'झ', 'ञ',
    'ट', 'ठ', 'ड', 'ढ', 'ण',
    'त', 'थ', 'द', 'ध', 'न',
    'प', 'फ', 'ब', 'भ', 'म',
    'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'
  ];
  var ALPHABET = VOWELS.concat(CONSONANTS, MATRAS, SIGNS);

  /* Which physical codes produce which key id (for shift hints). */
  var SHIFT_LOOKUP = {};
  Object.keys(CODE_INFO).forEach(function (code) {
    var pair = CODE_INFO[code];
    SHIFT_LOOKUP[pair[0]] = { code: code, shift: false };
    if (pair[1] !== pair[0]) SHIFT_LOOKUP[pair[1]] = { code: code, shift: true };
  });

  /* Finger-zone map shared by the on-screen keyboard and the English layout.
     Every key cap is tinted by the physical finger that should reach it:
     lp/lr/lm/li = left pinky, ring, middle, index; ri/rm/rr/rp = right
     index, middle, ring, pinky; th = thumb (space bar). */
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

  /* ---------------------------------------------------------------- */
  /* English QWERTY - strict 1:1 physical mapping.                     */
  /* Lowercase ids produce lowercase letters, Shift ids produce the    */
  /* uppercase letter on the same physical key.                        */
  /* ---------------------------------------------------------------- */
  var ENGLISH = {};
  var ENGLISH_OUTPUT = {};
  var ENGLISH_GLYPHS = {};

  Object.keys(CODE_INFO).forEach(function (code) {
    var pair = CODE_INFO[code];
    ENGLISH[pair[0]] = pair[0];
    ENGLISH_OUTPUT[pair[0]] = pair[0];
    if (pair[1] !== pair[0]) {
      ENGLISH[pair[1]] = pair[1];
      ENGLISH_OUTPUT[pair[1]] = pair[1];
    }
    ENGLISH_GLYPHS[code] = { lower: pair[0], upper: pair[1] };
  });

  /* Char -> preferred physical key. An unshifted key always wins, so
     lowercase hints never ask for Shift and uppercase hints do. */
  var ENGLISH_SINGLE = {};
  Object.keys(CODE_INFO).forEach(function (code) {
    var pair = CODE_INFO[code];
    [pair[0], pair[1]].forEach(function (out, si) {
      if (!out) return;
      var shift = si === 1;
      var prev = ENGLISH_SINGLE[out];
      if (!prev || (prev.shift && !shift)) {
        ENGLISH_SINGLE[out] = { code: code, shift: shift, out: out };
      }
    });
  });

  function firstCodePoint(str) {
    if (!str) return '';
    var code = str.charCodeAt(0);
    if (code >= 0xD800 && code <= 0xDBFF && str.length > 1) {
      var next = str.charCodeAt(1);
      if (next >= 0xDC00 && next <= 0xDFFF) return str.slice(0, 2);
    }
    return str.charAt(0);
  }

  function bestEnglishKeyFor(remaining) {
    if (!remaining) return null;
    return ENGLISH_SINGLE[firstCodePoint(remaining)] || null;
  }

  /* Fast lookup of every physical-key output on the traditional layout. */
  var TRAD_ENTRIES = [];
  Object.keys(TRADITIONAL).forEach(function (key) {
    var out = TRADITIONAL[key];
    var ascii = /^[A-Za-z0-9`~!@#$%^&*()_+={}\[\]|\\;:'",.<>\/?]$/;
    if (!out || /^[\u200B-\u200D\uFEFF]$/.test(out) || ascii.test(out)) return;
    var loc = SHIFT_LOOKUP[key] || { shift: false };
    TRAD_ENTRIES.push({ key: key, out: out, shift: loc.shift, code: loc.code });
  });
  /* Longest output first, so half forms (क्) beat their base letter (क). */
  TRAD_ENTRIES.sort(function (a, b) { return b.out.length - a.out.length; });

  /* Single char -> preferred unshifted key, used as a safe fallback. */
  var TRAD_SINGLE = (function () {
    var map = {};
    TRAD_ENTRIES.forEach(function (e) {
      if (e.out.length !== 1) return;
      var prev = map[e.out];
      /* Prefer an unshifted key over a shifted one. */
      if (!prev || (prev.shift && !e.shift)) map[e.out] = e;
    });
    return map;
  })();

  function bestTradKeyFor(remaining) {
    if (!remaining) return null;
    for (var i = 0; i < TRAD_ENTRIES.length; i++) {
      var e = TRAD_ENTRIES[i];
      if (remaining.indexOf(e.out) === 0) return e;
    }
    var fallback = TRAD_SINGLE[remaining.charAt(0)];
    return fallback || null;
  }

  /* ---------------------------------------------------------------- */
  /* MPP Nepali Unicode Romanized (practical-exam keymap)             */
  /* Physical key -> [unshifted glyph, shifted glyph]. This is a      */
  /* strict one-to-one layout, not a phonetic transliteration.        */
  /* ---------------------------------------------------------------- */
  var ROMANIZED = {
    '`': ['़', 'ऽ'],
    '1': ['१', '!'], '2': ['२', '@'], '3': ['३', '#'],
    '4': ['४', 'रु'], '5': ['५', '%'], '6': ['६', '^'],
    '7': ['७', '&'], '8': ['८', '*'], '9': ['९', '('],
    '0': ['०', ')'],
    '-': ['-', '_'], '=': ['=', '+'],

    'q': ['ट', 'ठ'], 'w': ['ौ', 'औ'], 'e': ['े', 'ै'],
    'r': ['र', 'ृ'], 't': ['त', 'थ'], 'y': ['य', 'ञ'],
    'u': ['ु', 'ू'], 'i': ['ि', 'ी'], 'o': ['ो', 'ओ'],
    'p': ['प', 'फ'],
    '[': ['इ', 'ई'], ']': ['ए', 'ऐ'], '\\': ['ॐ', 'ः'],

    'a': ['ा', 'आ'], 's': ['स', 'श'], 'd': ['द', 'ध'],
    'f': ['उ', 'ऊ'], 'g': ['ग', 'घ'], 'h': ['ह', 'अ'],
    'j': ['ज', 'झ'], 'k': ['क', 'ख'], 'l': ['ल', 'ळ'],
    ';': ['॥', ':'], "'": ["'", '"'],

    'z': ['ष', 'ऋ'], 'x': ['ड', 'ढ'], 'c': ['च', 'छ'],
    'v': ['व', 'ँ'], 'b': ['ब', 'भ'], 'n': ['न', 'ण'],
    'm': ['म', 'ं'], ',': [',', 'ङ'], '.': ['।', '?'],
    '/': ['्', '/'],

    ' ': [' ', ' ']
  };

  /* ASCII key id -> produced Devanagari text. */
  var ROMAN_OUTPUT = {};
  /* event.code -> {lower, upper} for keycap rendering. */
  var ROMAN_GLYPHS = {};

  Object.keys(ROMANIZED).forEach(function (spec) {
    var pair = ROMANIZED[spec];
    ROMAN_OUTPUT[spec] = pair[0];
    var loc = SHIFT_LOOKUP[spec];
    if (!loc) return;
    ROMAN_GLYPHS[loc.code] = { lower: pair[0], upper: pair[1] };
    var info = CODE_INFO[loc.code];
    if (info && info[1] !== info[0]) ROMAN_OUTPUT[info[1]] = pair[1];
  });

  /* Single Devanagari char -> preferred key. Multi-char outputs such as
     Shift+4 (रु) are still accepted by the engine, but are not offered as
     hints because the same text decomposes into base + matra. */
  var ROMAN_SINGLE = {};
  Object.keys(ROMANIZED).forEach(function (spec) {
    var pair = ROMANIZED[spec];
    var loc = SHIFT_LOOKUP[spec];
    if (!loc) return;
    [pair[0], pair[1]].forEach(function (out, si) {
      if (!out || out.length !== 1) return;
      var shift = si === 1;
      var prev = ROMAN_SINGLE[out];
      if (!prev || (prev.shift && !shift)) {
        ROMAN_SINGLE[out] = { code: loc.code, shift: shift, out: out };
      }
    });
  });

  function bestRomanKeyFor(remaining) {
    if (!remaining) return null;
    return ROMAN_SINGLE[firstCodePoint(remaining)] || null;
  }

  /* ---------------------------------------------------------------- */
  /* Text helpers                                                     */
  /* ---------------------------------------------------------------- */
  var segmenter = null;
  var segmenterInit = false;

  function getSegmenter() {
    if (segmenterInit) return segmenter;
    segmenterInit = true;
    try {
      segmenter = new Intl.Segmenter('ne', { granularity: 'grapheme' });
    } catch (e) {
      segmenter = null;
    }
    return segmenter;
  }

  function isPlainAscii(s) {
    for (var i = 0, n = s.length; i < n; i++) {
      var c = s.charCodeAt(i);
      if (c > 0x7E) return false;
    }
    return true;
  }

  function normalize(text) {
    var s = String(text == null ? '' : text);
    if (!s || isPlainAscii(s)) return s;
    if (s.normalize) s = s.normalize('NFC');
    if (s.indexOf('\u200B') !== -1 || s.indexOf('\u200C') !== -1 ||
        s.indexOf('\u200D') !== -1 || s.indexOf('\uFEFF') !== -1) {
      return s.replace(/[\u200B-\u200D\uFEFF]/g, '');
    }
    return s;
  }

  function splitGraphemes(text) {
    var s = normalize(text);
    if (!s) return [];
    if (isPlainAscii(s)) return s.split('');
    var seg = getSegmenter();
    if (seg) {
      var out = [];
      var it = seg.segment(s);
      for (var part of it) out.push(part.segment);
      return out;
    }
    return Array.from(s);
  }

  function isDevanagariText(text) {
    return /[\u0900-\u097F]/.test(text || '');
  }

  function getKeyInfo(code, shiftKey) {
    var pair = CODE_INFO[code];
    if (!pair) return null;
    var id = shiftKey ? pair[1] : pair[0];
    return { id: id, code: code, shift: !!shiftKey };
  }

  root.NT = root.NT || {};
  root.NT.CODE_INFO = CODE_INFO;
  root.NT.TRADITIONAL = TRADITIONAL;
  root.NT.TRAD_ENTRIES = TRAD_ENTRIES;
  root.NT.ALPHABET = ALPHABET;
  root.NT.VOWELS = VOWELS;
  root.NT.CONSONANTS = CONSONANTS;
  root.NT.MATRAS = MATRAS;
  root.NT.SIGNS = SIGNS;
  root.NT.ROMANIZED = ROMANIZED;
  root.NT.ROMAN_OUTPUT = ROMAN_OUTPUT;
  root.NT.ROMAN_GLYPHS = ROMAN_GLYPHS;
  root.NT.ROMAN_SINGLE = ROMAN_SINGLE;
  root.NT.ENGLISH = ENGLISH;
  root.NT.ENGLISH_OUTPUT = ENGLISH_OUTPUT;
  root.NT.ENGLISH_GLYPHS = ENGLISH_GLYPHS;
  root.NT.ENGLISH_SINGLE = ENGLISH_SINGLE;
  root.NT.ZONES = ZONES;
  root.NT.bestTradKeyFor = bestTradKeyFor;
  root.NT.bestRomanKeyFor = bestRomanKeyFor;
  root.NT.bestEnglishKeyFor = bestEnglishKeyFor;
  root.NT.splitGraphemes = splitGraphemes;
  root.NT.firstCodePoint = firstCodePoint;
  root.NT.normalize = normalize;
  root.NT.isDevanagariText = isDevanagariText;
  root.NT.getKeyInfo = getKeyInfo;
})(typeof window !== 'undefined' ? window : globalThis);
