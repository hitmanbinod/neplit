/* ==========================================================================
   Verify Nepali unlock order progression: at every unlock step from the
   starter count (9) onward, assert at least 30 real typable words exist
   for both Romanized and Traditional layouts.

       node tools/verify-unlock.js
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');

require('../js/layouts.js');
require('../js/words.js');

var NT = globalThis.NT;
var appSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
var m = appSrc.match(/var NEPALI_UNLOCK_ORDER\s*=\s*(\[[\s\S]*?\]);/);
if (!m) {
  console.error('Could not find NEPALI_UNLOCK_ORDER in js/app.js');
  process.exit(1);
}
var ORDER = JSON.parse(m[1]);
var STARTER = 9;

var words = NT.WORDS.map(function (w) { return NT.normalize(w); });
var wordChars = words.map(function (w) {
  return Array.from(w).filter(function (ch) { return /[\u0900-\u097F]/.test(ch); });
});

function isTypeableLayout(word, layout) {
  var rem = word;
  var guard = 0;
  while (rem) {
    if (rem.charAt(0) === ' ') { rem = rem.slice(1); continue; }
    var loc = layout === 'traditional' ? NT.bestTradKeyFor(rem) : NT.bestRomanKeyFor(rem);
    if (!loc || !loc.out || rem.indexOf(loc.out) !== 0) return false;
    rem = rem.slice(loc.out.length);
    if (++guard > 200) return false;
  }
  return true;
}

var failures = [];
['romanized', 'traditional'].forEach(function (layout) {
  var layoutTypable = words.map(function (w) { return isTypeableLayout(w, layout); });
  var unlocked = {};
  var minCount = Infinity;
  for (var i = 0; i < ORDER.length; i++) {
    unlocked[ORDER[i]] = true;
    var step = i + 1;
    if (step < STARTER) continue;
    var count = 0;
    for (var wi = 0; wi < words.length; wi++) {
      if (!layoutTypable[wi]) continue;
      var chars = wordChars[wi];
      if (!chars.length) continue;
      var ok = true;
      for (var ci = 0; ci < chars.length; ci++) {
        if (!unlocked[chars[ci]]) { ok = false; break; }
      }
      if (ok) count++;
    }
    if (count < minCount) minCount = count;
    if (count < 30) {
      failures.push(layout + ' step ' + step + ' (' + ORDER[i] + '): only ' + count + ' typable words (< 30)');
    }
  }
  console.log('Unlock check (' + layout + '): steps ' + STARTER + '..' + ORDER.length +
    ', min typable words = ' + minCount);
});

if (failures.length) {
  console.error('Unlock check FAILED:');
  failures.forEach(function (f) { console.error('  - ' + f); });
  process.exit(1);
}
console.log('Unlock check passed (100% >= 30 typable words at every step).');
