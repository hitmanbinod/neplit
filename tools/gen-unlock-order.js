/* ==========================================================================
   Generate the lexical-greedy Nepali unlock order from js/words.js &
   js/layouts.js. Run from project root:

       node tools/gen-unlock-order.js
   ========================================================================== */
'use strict';

require('../js/layouts.js');
require('../js/words.js');

var NT = globalThis.NT;
var digits = {};
'०१२३४५६७८९'.split('').forEach(function (d) { digits[d] = true; });

var vowels = {}, consonants = {}, matras = {};
NT.VOWELS.forEach(function (c) { vowels[c] = true; });
NT.CONSONANTS.forEach(function (c) { consonants[c] = true; });
NT.MATRAS.forEach(function (c) { matras[c] = true; });

var trad = {}, roman = {};
NT.TRAD_ENTRIES.forEach(function (e) {
  Array.from(e.out).forEach(function (ch) {
    if (/[\u0900-\u097F]/.test(ch)) trad[ch] = true;
  });
});
Object.keys(NT.ROMAN_OUTPUT).forEach(function (k) {
  Array.from(NT.ROMAN_OUTPUT[k]).forEach(function (ch) {
    if (/[\u0900-\u097F]/.test(ch)) roman[ch] = true;
  });
});
var shared = Object.keys(trad).filter(function (ch) { return roman[ch]; });

var lexWords = NT.WORDS.map(function (w) { return NT.normalize(w); })
  .filter(function (w) { return !/[०-९]/.test(w); });

var freq = {};
var wordCharSets = lexWords.map(function (w) {
  var set = {};
  Array.from(w).forEach(function (ch) {
    if (/[\u0900-\u097F]/.test(ch)) {
      freq[ch] = (freq[ch] || 0) + 1;
      set[ch] = true;
    }
  });
  return Object.keys(set);
});

function countTypable(set) {
  var n = 0;
  for (var i = 0; i < wordCharSets.length; i++) {
    var chars = wordCharSets[i];
    if (!chars.length) continue;
    var ok = true;
    for (var j = 0; j < chars.length; j++) {
      if (!set[chars[j]]) { ok = false; break; }
    }
    if (ok) n++;
  }
  return n;
}

var unlocked = {};
var remaining = shared.filter(function (ch) { return !digits[ch]; });
var head = [];
var prev = 0;
for (var step = 0; step < 20 && remaining.length; step++) {
  var bestIdx = 0, bestGain = -1, bestFreq = -1;
  for (var i = 0; i < remaining.length; i++) {
    var c = remaining[i];
    unlocked[c] = true;
    var gain = countTypable(unlocked) - prev;
    var f = freq[c] || 0;
    if (gain > bestGain || (gain === bestGain && f > bestFreq)) {
      bestIdx = i; bestGain = gain; bestFreq = f;
    }
    delete unlocked[c];
  }
  var pick = remaining.splice(bestIdx, 1)[0];
  unlocked[pick] = true;
  prev += bestGain;
  head.push(pick);
}

var fullFreq = {};
NT.WORDS.forEach(function (w) {
  Array.from(NT.normalize(w)).forEach(function (ch) {
    if (/[\u0900-\u097F]/.test(ch)) fullFreq[ch] = (fullFreq[ch] || 0) + 1;
  });
});

var headSet = {};
head.forEach(function (c) { headSet[c] = true; });
var rest = shared.filter(function (c) { return !headSet[c]; });
var coreRest = rest.filter(function (c) { return consonants[c] || matras[c] || vowels[c]; })
  .sort(function (a, b) { return (fullFreq[b] || 0) - (fullFreq[a] || 0); });
var signsRest = rest.filter(function (c) {
  return !consonants[c] && !matras[c] && !vowels[c] && !digits[c];
}).sort(function (a, b) { return (fullFreq[b] || 0) - (fullFreq[a] || 0); });
var digitsRest = '०१२३४५६७८९'.split('').filter(function (c) { return rest.indexOf(c) !== -1; });

var order = head.concat(coreRest, signsRest, digitsRest);
console.log('NEPALI_UNLOCK_ORDER (' + order.length + ' chars):');
console.log(JSON.stringify(order));
