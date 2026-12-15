/* ==========================================================================
   Corpus guard for js/words.js and js/exam.js.

   Run with Node from the project root:

       node tools/verify-corpus.js

   Every word and PSC exam sentence must be typeable with BOTH keymaps in
   js/layouts.js. The check walks each entry character by character through
   the Traditional entry table and the Romanized key table, so a character
   that one layout cannot produce fails loudly instead of silently entering
   the text.
   ========================================================================== */
'use strict';

require('../js/layouts.js');
require('../js/words.js');
require('../js/exam.js');

var NT = globalThis.NT;
var WORDS = NT.WORDS;

function charSet(values) {
  var set = { ' ': true };
  values.forEach(function (ch) { set[ch] = true; });
  return set;
}

var tradSet = charSet(Object.keys(NT.TRADITIONAL).reduce(function (all, key) {
  return all.concat(Array.from(NT.TRADITIONAL[key]));
}, []));
var romanSet = charSet(Object.keys(NT.ROMAN_SINGLE));

var failures = [];
function fail(message) { failures.push(message); }

/* 1-2. Shared character set and full decomposition through each layout. */
function checkTypeable(text, label) {
  Array.from(text).forEach(function (ch) {
    if (!tradSet[ch]) fail('traditional cannot type ' + JSON.stringify(ch) + ' in ' + label);
    if (!romanSet[ch]) fail('romanized cannot type ' + JSON.stringify(ch) + ' in ' + label);
  });

  var rem = text;
  var guard = 0;
  while (rem) {
    var entry = NT.bestTradKeyFor(rem);
    if (!entry || !entry.out || rem.indexOf(entry.out) !== 0) {
      fail('traditional stuck on ' + JSON.stringify(rem) + ' in ' + label);
      return;
    }
    rem = rem.slice(entry.out.length);
    if (++guard > 200) { fail('traditional runaway on ' + label); return; }
  }

  rem = text;
  guard = 0;
  for (var i = 0; i < Array.from(text).length; i++) {
    var ch = Array.from(rem)[0];
    var loc = NT.bestRomanKeyFor(rem);
    if (!loc || loc.out !== ch) {
      fail('romanized stuck on ' + JSON.stringify(ch) + ' in ' + label);
      return;
    }
    rem = rem.slice(ch.length);
    if (++guard > 200) { fail('romanized runaway on ' + label); return; }
  }
  if (rem) fail('romanized leftover ' + JSON.stringify(rem) + ' in ' + label);
}

WORDS.forEach(function (word) { checkTypeable(word, word); });

/* 3. Shape of the list. */
if (WORDS.length < 1000) fail('expected at least 1000 entries, found ' + WORDS.length);
var seen = {};
WORDS.forEach(function (word) {
  if (typeof word !== 'string' || !word) fail('empty entry');
  if (word !== word.trim()) fail('surrounding whitespace in ' + JSON.stringify(word));
  if (/\s{2,}/.test(word)) fail('double space in ' + JSON.stringify(word));
  if (seen[word]) fail('duplicate entry ' + JSON.stringify(word));
  seen[word] = true;
});

/* 4. The vocabulary brief must actually be represented. */
var required = [
  'संविधान', 'मन्त्रालय', 'कार्यालय', 'नियमावली', 'अधिनियम', 'प्रशासन',
  'कार्यपालिका', 'व्यवस्थापिका', 'न्यायपालिका', 'स्थानीय', 'प्रदेश', 'संघीय',
  'बजेट', 'राजस्व', 'आयोग', 'सचिवालय', 'परिपत्र', 'निर्णय', 'हस्ताक्षर',
  'प्रमाणपत्र', 'नागरिकता', 'सिफारिस',
  'क्षेत्र', 'शिक्षा', 'रक्षा', 'अध्यक्ष', 'पत्र', 'मन्त्री', 'नियन्त्रण',
  'विज्ञान', 'विज्ञप्ति', 'ज्ञापनपत्र', 'श्रम', 'श्रेणी', 'आश्रम', 'द्वारा',
  'द्वन्द्व', 'विद्वान', 'बुद्ध', 'युद्ध', 'शुद्ध', 'विद्यालय', 'उद्योग',
  'अध्ययन', 'रु', '।',
  '२०८१', '२०८२', '२०८३', '१०', '२५', '५०', '१००', '५००', '१०००'
];
required.forEach(function (word) {
  if (!seen[word]) fail('missing required entry ' + JSON.stringify(word));
});

/* 5. Every Nepali digit should appear somewhere. */
'०१२३४५६७८९'.split('').forEach(function (digit) {
  if (!WORDS.some(function (w) { return w.indexOf(digit) !== -1; })) {
    fail('digit ' + digit + ' never used');
  }
});

/* 5b. Romanized slash-date drills: must be 100% typeable on Romanized layout. */
if (Array.isArray(NT.ROMANIZED_DATE_WORDS)) {
  NT.ROMANIZED_DATE_WORDS.forEach(function (entry, idx) {
    var label = 'romanized date ' + (idx + 1) + ' (' + entry + ')';
    var rem = entry;
    var guard = 0;
    while (rem) {
      var ch = Array.from(rem)[0];
      var loc = NT.bestRomanKeyFor(rem);
      if (!loc || loc.out !== ch) {
        fail('romanized stuck on ' + JSON.stringify(ch) + ' in ' + label);
        return;
      }
      rem = rem.slice(ch.length);
      if (++guard > 50) { fail('romanized runaway on ' + label); return; }
    }
  });
}

/* 6. PSC exam sentences: same keymap guarantees, plus exam formatting. */
var SENTENCES = NT.PSC_SENTENCES;
if (!Array.isArray(SENTENCES) || !SENTENCES.length) {
  fail('NT.PSC_SENTENCES is missing or empty');
} else {
  if (SENTENCES.length < 40) {
    fail('expected at least 40 exam sentences, found ' + SENTENCES.length);
  }

  var seenSentence = {};
  var withDigit = 0;
  var withConjunct = 0;
  var totalWords = 0;

  SENTENCES.forEach(function (sentence, i) {
    var label = 'exam sentence ' + (i + 1);
    if (typeof sentence !== 'string' || !sentence) {
      fail(label + ' is empty');
      return;
    }
    if (sentence !== sentence.trim()) fail(label + ' has surrounding whitespace');
    if (/\s{2,}/.test(sentence)) fail(label + ' has a double space');
    if (/[A-Za-z0-9]/.test(sentence)) fail(label + ' contains ASCII letters or digits');
    if (sentence.slice(-1) !== '।') fail(label + ' does not end with a danda');
    if (sentence.indexOf('।') !== sentence.length - 1) {
      fail(label + ' contains a danda before the end');
    }
    if (seenSentence[sentence]) fail('duplicate ' + label);
    seenSentence[sentence] = true;

    if (/[०-९]/.test(sentence)) withDigit++;
    if (sentence.indexOf('\u094d') !== -1) withConjunct++;
    totalWords += sentence.split(/\s+/).length;

    checkTypeable(sentence, label);
  });

  if (withDigit < SENTENCES.length * 0.3) {
    fail('fewer than 30% of exam sentences carry a numeral ('
      + withDigit + '/' + SENTENCES.length + ')');
  }
  if (withConjunct < SENTENCES.length * 0.5) {
    fail('fewer than 50% of exam sentences carry a conjunct ('
      + withConjunct + '/' + SENTENCES.length + ')');
  }
  if (totalWords < 400) {
    fail('exam bank too small: ' + totalWords + ' words');
  }
}

/* 6b. Cohesive multi-paragraph Nepali PSC passages. */
var PASSAGES = NT.PSC_PASSAGES;
if (!Array.isArray(PASSAGES) || !PASSAGES.length) {
  fail('NT.PSC_PASSAGES is missing or empty');
} else {
  if (PASSAGES.length < 8) {
    fail('expected at least 8 Nepali PSC passages, found ' + PASSAGES.length);
  }
  var passageWords = 0;
  PASSAGES.forEach(function (passage, i) {
    var label = 'Nepali PSC passage ' + (i + 1);
    if (typeof passage !== 'string' || !passage) { fail(label + ' is empty'); return; }
    if (passage !== passage.trim()) fail(label + ' has surrounding whitespace');
    if (/\s{2,}/.test(passage)) fail(label + ' has a double space');
    if (/[A-Za-z0-9]/.test(passage)) fail(label + ' contains ASCII letters or digits');
    if (passage.slice(-1) !== '।') fail(label + ' does not end with a danda');
    if (!/[०-९]/.test(passage)) fail(label + ' has no Nepali numeral');
    if (passage.indexOf('\u094d') === -1) fail(label + ' has no conjunct');
    var words = passage.split(/\s+/);
    passageWords += words.length;
    /* Check each word individually through both keymaps (keeps runaway guard safe). */
    words.forEach(function (w, wi) {
      checkTypeable(w, label + ' word ' + (wi + 1) + ' (' + w + ')');
    });
  });
  if (passageWords < 600) {
    fail('Nepali PSC passages too short: ' + passageWords + ' words');
  }
}

/* 6c. English PSC administrative exam passages. */
var EN_PASSAGES = NT.ENGLISH_PSC_PASSAGES;
if (!Array.isArray(EN_PASSAGES) || !EN_PASSAGES.length) {
  fail('NT.ENGLISH_PSC_PASSAGES is missing or empty');
} else {
  if (EN_PASSAGES.length < 8) {
    fail('expected at least 8 English PSC passages, found ' + EN_PASSAGES.length);
  }
  var enPassageWords = 0;
  EN_PASSAGES.forEach(function (passage, i) {
    var label = 'English PSC passage ' + (i + 1);
    if (typeof passage !== 'string' || !passage) { fail(label + ' is empty'); return; }
    if (passage !== passage.trim()) fail(label + ' has surrounding whitespace');
    if (/\s{2,}/.test(passage)) fail(label + ' has a double space');
    enPassageWords += passage.split(/\s+/).length;
    for (var j = 0; j < passage.length; j++) {
      var ch = passage[j];
      var loc = NT.bestEnglishKeyFor(passage.slice(j));
      if (!loc || loc.out !== ch) {
        fail('english keymap stuck on ' + JSON.stringify(ch) + ' in ' + label);
        return;
      }
    }
  });
  if (enPassageWords < 500) {
    fail('English PSC passages too short: ' + enPassageWords + ' words');
  }
}

/* 7. English QWERTY practice list and layout map. */
var ENGLISH = NT.ENGLISH_WORDS;
if (!Array.isArray(ENGLISH)) {
  fail('NT.ENGLISH_WORDS is missing');
} else {
  if (ENGLISH.length < 380) {
    fail('expected ~400 English entries, found ' + ENGLISH.length);
  }

  var seenEnglish = {};
  ENGLISH.forEach(function (word) {
    if (typeof word !== 'string' || !word) {
      fail('empty English entry');
      return;
    }
    if (!/^[a-z]+$/.test(word)) {
      fail('English entry is not lowercase a-z: ' + JSON.stringify(word));
    }
    if (word !== word.trim()) {
      fail('surrounding whitespace in English entry ' + JSON.stringify(word));
    }
    if (seenEnglish[word]) fail('duplicate English entry ' + JSON.stringify(word));
    seenEnglish[word] = true;

    for (var i = 0; i < word.length; i++) {
      var loc = NT.bestEnglishKeyFor(word.slice(i));
      if (!loc || loc.out !== word[i]) {
        fail('english keymap stuck on ' + JSON.stringify(word[i]) +
          ' in ' + JSON.stringify(word));
        return;
      }
    }
  });

  /* The starter keys Adaptive mode leans on must actually be practised. */
  'e n i t r l s a o u'.split(' ').forEach(function (ch) {
    if (!ENGLISH.some(function (w) { return w.indexOf(ch) !== -1; })) {
      fail('English starter key ' + JSON.stringify(ch) + ' never appears');
    }
  });

  /* Every letter should appear, so the All keys strip has no dead tile. */
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) {
    if (!ENGLISH.some(function (w) { return w.indexOf(ch) !== -1; })) {
      fail('English letter ' + JSON.stringify(ch) + ' never practised');
    }
  });
}

/* 8. English layout must stay a strict 1:1 physical key map. */
if (!NT.ENGLISH || !NT.ENGLISH_OUTPUT || !NT.ENGLISH_SINGLE) {
  fail('English QWERTY tables are missing from js/layouts.js');
} else {
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) {
    var upper = ch.toUpperCase();
    if (NT.ENGLISH[ch] !== ch) {
      fail('English unshifted key ' + ch + ' does not produce itself');
    }
    if (NT.ENGLISH[upper] !== upper) {
      fail('English shifted key ' + upper + ' does not produce itself');
    }
    var lower = NT.ENGLISH_SINGLE[ch];
    if (!lower || lower.shift) {
      fail('English lowercase hint for ' + ch + ' is missing or asks for Shift');
    }
    var shifted = NT.ENGLISH_SINGLE[upper];
    if (!shifted || !shifted.shift) {
      fail('English uppercase hint for ' + upper + ' is missing Shift');
    }
  });
  if (!NT.ZONES || Object.keys(NT.ZONES).length < 45) {
    fail('English finger-zone map (NT.ZONES) is missing or too small');
  }
}

if (failures.length) {
  console.error('Corpus check FAILED (' + failures.length + ' problems):');
  failures.slice(0, 40).forEach(function (f) { console.error('  - ' + f); });
  if (failures.length > 40) console.error('  ... and ' + (failures.length - 40) + ' more');
  process.exit(1);
}

var longWords = WORDS.filter(function (w) { return w.length > 18; }).length;
console.log('Corpus check passed.');
console.log('  entries:      ' + WORDS.length);
console.log('  shared chars: ' + Object.keys(tradSet).filter(function (ch) { return romanSet[ch] && ch !== ' '; }).length);
console.log('  both layouts: 100% typeable');
console.log('  longest entry: ' + WORDS.reduce(function (a, b) { return b.length > a.length ? b : a; }));
console.log('  entries >18 chars: ' + longWords);
if (Array.isArray(NT.PSC_SENTENCES)) {
  console.log('Exam bank check passed.');
  console.log('  sentences:    ' + NT.PSC_SENTENCES.length);
  console.log('  words:        ' + NT.PSC_SENTENCES.join(' ').split(/\s+/).length);
  if (Array.isArray(NT.PSC_PASSAGES)) {
    console.log('  ne passages:  ' + NT.PSC_PASSAGES.length + ' (' +
      NT.PSC_PASSAGES.join(' ').split(/\s+/).length + ' words)');
  }
  if (Array.isArray(NT.ENGLISH_PSC_PASSAGES)) {
    console.log('  en passages:  ' + NT.ENGLISH_PSC_PASSAGES.length + ' (' +
      NT.ENGLISH_PSC_PASSAGES.join(' ').split(/\s+/).length + ' words)');
  }
  console.log('  both layouts: 100% typeable');
}
if (Array.isArray(NT.ENGLISH_WORDS)) {
  console.log('English corpus check passed.');
  console.log('  entries:      ' + NT.ENGLISH_WORDS.length);
  console.log('  letters:      a-z all practised');
  console.log('  keymap:       100% typeable (1:1 QWERTY)');
}
