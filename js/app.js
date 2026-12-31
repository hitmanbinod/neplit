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
  var PAUSE = 500;      /* metrics refresh interval */
  var EXAM_PASS_NET = 25;   /* net WPM benchmark */
  var EXAM_PASS_ACC = 90;   /* accuracy benchmark, percent */

  /* Twenty-four eye-friendly themes: the original six, the iconic Keybr and
     Monkeytype palettes, and the Zen/deep-dark set. Legacy ids keep working
     and are migrated to the closest current theme on load. keybr-dark is the
     default. */
  var THEMES = [
    'keybr-dark', 'keybr-light', 'keybr-aurora', 'keybr-bamboo', 'keybr-cloud',
    'keybr-coffee', 'keybr-comet', 'keybr-constellation', 'keybr-cosmos', 'keybr-dunes',
    'keybr-eclipse', 'keybr-ember', 'keybr-garden', 'keybr-honey', 'keybr-lunar',
    'keybr-mist', 'keybr-nebula', 'keybr-orbit', 'keybr-paper', 'keybr-rain',
    'keybr-sakura', 'keybr-tea', 'keybr-waves',
    'warm-paper', 'nordic-mist',
    'olive-sage', 'solar-dusk', 'serika-dark', 'serika-light', 'dracula',
    'monokai', 'botanical', 'carbon', 'gruvbox-dark', 'catppuccin',
    'tokyo-night', 'paper-white', 'zen-garden', 'matcha-mist',
    'twilight-ink', 'sandstone-zen', 'obsidian', 'void-amber',
    'abyssal-blue', 'midnight-rose', 'nord', 'bento', 'paper',
    'stealth', 'rose-pine', 'solarized-light', '8008', 'miami-nights',
    'retrocast', 'laser', 'peach-blossom', 'cyberpunk', 'mint',
    'strawberry', 'neon-synth', 'matrix', 'iceberg-light', 'modern-ink',
    'breeze',
    'fundamentals', 'everforest', 'everforest-light', 'kanagawa',
    'slate-calm', 'linen', 'sage-dusk', 'moonstone',
    'himalayan-sunrise', 'kathmandu-clay', 'aurora-borealis', 'arcade-1984',
    'cherry-soda', 'tangerine-dream', 'grape-soda', 'volcano-ember',
    'mango-lassi', 'matcha-boba', 'bubblegum-pop', 'cotton-candy',
    'lavender-haze', 'gameboy-pocket',
    'velvet-espresso', 'pine-shadow', 'dusk-slate', 'smoked-plum',
    'graphite-mint', 'warm-coal', 'midnight-tea', 'cedar-night',
    'rainy-window', 'matcha-dusk', 'ink-and-gold', 'mocha-fog'];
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
    'strawberry': { name: 'Strawberry', bg: '#f6e8ec', accent: '#d63d6c', ink: '#3a2029' },
    'neon-synth': { name: 'Neon Synth', bg: '#0d0f24', accent: '#ff2a85', ink: '#e6f1ff' },
    'matrix': { name: 'Matrix', bg: '#060d08', accent: '#15ff6b', ink: '#c8ffd8' },
    'iceberg-light': { name: 'Iceberg Light', bg: '#f2f6fb', accent: '#2d6cdf', ink: '#1f2d42' },
    'modern-ink': { name: 'Modern Ink', bg: '#ffffff', accent: '#1d5fd6', ink: '#1e293b' },
    'breeze': { name: 'Breeze', bg: '#edf4fa', accent: '#1f78c1', ink: '#203447' },
    'keybr-garden': { name: 'Keybr Garden', bg: '#c8e0b4', accent: '#2e7d32', ink: '#24421d' },
    'keybr-coffee': { name: 'Keybr Coffee', bg: '#2b211b', accent: '#d8a47f', ink: '#f0e4d7' },
    'keybr-honey': { name: 'Keybr Honey', bg: '#f6ebd1', accent: '#b4690e', ink: '#3b2a14' },
    'fundamentals': { name: 'Fundamentals', bg: '#585c5e', accent: '#8dc496', ink: '#f1f4f3' },
    'everforest': { name: 'Everforest Dark', bg: '#2d353b', accent: '#a7c080', ink: '#d3c6aa' },
    'everforest-light': { name: 'Everforest Light', bg: '#f3ead3', accent: '#5a8a47', ink: '#3c474c' },
    'kanagawa': { name: 'Kanagawa', bg: '#1f1f28', accent: '#7e9cd8', ink: '#dcd7ba' },
    'slate-calm': { name: 'Slate Calm', bg: '#262b30', accent: '#7fb3c8', ink: '#d9dee3' },
    'linen': { name: 'Linen', bg: '#f5f1e8', accent: '#a86448', ink: '#352f29' },
    'sage-dusk': { name: 'Sage Dusk', bg: '#222926', accent: '#8eb897', ink: '#dde4df' },
    'moonstone': { name: 'Moonstone', bg: '#20242c', accent: '#8fa8d8', ink: '#d7dce5' },
    'himalayan-sunrise': { name: 'Himalayan Sunrise', bg: '#181c2e', accent: '#ff9a52', ink: '#f4f1ea' },
    'kathmandu-clay': { name: 'Kathmandu Clay', bg: '#261a17', accent: '#f0b254', ink: '#f5ebe0' },
    'aurora-borealis': { name: 'Aurora Borealis', bg: '#0f1c21', accent: '#3ef0b4', ink: '#e2f7f2' },
    'arcade-1984': { name: 'Arcade 1984', bg: '#151226', accent: '#2ee6ff', ink: '#f0efff' },
    'cherry-soda': { name: 'Cherry Soda', bg: '#22141c', accent: '#ff5c8a', ink: '#fceef3' },
    'tangerine-dream': { name: 'Tangerine Dream', bg: '#1f1924', accent: '#ff8c42', ink: '#f6efe9' },
    'grape-soda': { name: 'Grape Soda', bg: '#1b152b', accent: '#b87dff', ink: '#efeaff' },
    'volcano-ember': { name: 'Volcano Ember', bg: '#191514', accent: '#ff6b47', ink: '#f3eae6' },
    'mango-lassi': { name: 'Mango Lassi', bg: '#fdf4e3', accent: '#b85a00', ink: '#382611' },
    'matcha-boba': { name: 'Matcha Boba', bg: '#eef4e6', accent: '#316e20', ink: '#22301b' },
    'bubblegum-pop': { name: 'Bubblegum Pop', bg: '#f6edf8', accent: '#bd1e72', ink: '#351b3d' },
    'cotton-candy': { name: 'Cotton Candy', bg: '#ecf5fc', accent: '#c42768', ink: '#1e2e46' },
    'lavender-haze': { name: 'Lavender Haze', bg: '#f1eefb', accent: '#633bc2', ink: '#282040' },
    'gameboy-pocket': { name: 'Gameboy Pocket', bg: '#d9e2c3', accent: '#2b5e1f', ink: '#1c2b16' },
    'velvet-espresso': { name: 'Velvet Espresso', bg: '#1c1816', accent: '#d4a36a', ink: '#e8dfd5' },
    'pine-shadow': { name: 'Pine Shadow', bg: '#171e1b', accent: '#7eb896', ink: '#dde6df' },
    'dusk-slate': { name: 'Dusk Slate', bg: '#1c2029', accent: '#8fa8d6', ink: '#dfe5f0' },
    'smoked-plum': { name: 'Smoked Plum', bg: '#1e1922', accent: '#c294c7', ink: '#e7dfe9' },
    'graphite-mint': { name: 'Graphite Mint', bg: '#202325', accent: '#6ec4a8', ink: '#e2e7e5' },
    'warm-coal': { name: 'Warm Coal', bg: '#211f1d', accent: '#d48c6a', ink: '#e7e1d8' },
    'midnight-tea': { name: 'Midnight Tea', bg: '#162024', accent: '#6bb8c2', ink: '#dce7ea' },
    'cedar-night': { name: 'Cedar Night', bg: '#1d1a17', accent: '#cf9163', ink: '#e8e0d6' },
    'rainy-window': { name: 'Rainy Window', bg: '#1d2228', accent: '#7fa6c9', ink: '#dce3ea' },
    'matcha-dusk': { name: 'Matcha Dusk', bg: '#1c2019', accent: '#9cb878', ink: '#e2e6da' },
    'ink-and-gold': { name: 'Ink & Gold', bg: '#181a1f', accent: '#d6b46c', ink: '#e6e2d8' },
    'mocha-fog': { name: 'Mocha Fog', bg: '#221d1c', accent: '#cf928c', ink: '#e9e0dc' },
    'keybr-waves': { name: 'Keybr Waves', bg: '#1f242c', accent: '#7aa2f7', ink: '#dfe5ee' },
    'keybr-dunes': { name: 'Keybr Dunes', bg: '#f5f0e6', accent: '#b06a3a', ink: '#32281e' },
    'keybr-aurora': { name: 'Keybr Aurora', bg: '#192324', accent: '#6ec9b8', ink: '#dbe8e5' },
    'keybr-mist': { name: 'Keybr Mist', bg: '#eef2f0', accent: '#4f7c6e', ink: '#25312d' },
    'keybr-sakura': { name: 'Keybr Sakura', bg: '#f7eff1', accent: '#b85d75', ink: '#362328' },
    'keybr-bamboo': { name: 'Keybr Bamboo', bg: '#1a231e', accent: '#7fb896', ink: '#dde9e1' },
    'keybr-cloud': { name: 'Keybr Cloud', bg: '#edf3f8', accent: '#4d7ea8', ink: '#23313d' },
    'keybr-ember': { name: 'Keybr Ember', bg: '#221d1b', accent: '#df9261', ink: '#ece2db' },
    'keybr-paper': { name: 'Keybr Origami', bg: '#f6f4ef', accent: '#496580', ink: '#292f36' },
    'keybr-cosmos': { name: 'Keybr Cosmos', bg: '#181b28', accent: '#8aa4f8', ink: '#dfe4f2' },
    'keybr-nebula': { name: 'Keybr Nebula', bg: '#1a1728', accent: '#a995f5', ink: '#e4def5' },
    'keybr-lunar': { name: 'Keybr Lunar', bg: '#1b1e24', accent: '#bcc5d6', ink: '#e2e6ee' },
    'keybr-eclipse': { name: 'Keybr Eclipse', bg: '#14141a', accent: '#d9b47a', ink: '#e5e2db' },
    'keybr-orbit': { name: 'Keybr Orbit', bg: '#161f24', accent: '#75b8c8', ink: '#dde7ec' },
    'keybr-comet': { name: 'Keybr Comet', bg: '#141926', accent: '#7cc0f0', ink: '#dde6f5' },
    'keybr-constellation': { name: 'Keybr Starlight', bg: '#161b26', accent: '#c9d4f0', ink: '#e2e6f0' },
    'keybr-tea': { name: 'Keybr Tea', bg: '#1b211c', accent: '#96be8c', ink: '#e0e9de' },
    'keybr-rain': { name: 'Keybr Rain', bg: '#1b2025', accent: '#7aa6c2', ink: '#dce5ec' }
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
    'strawberry': '#f6e8ec',
    'neon-synth': '#0d0f24',
    'matrix': '#060d08',
    'iceberg-light': '#f2f6fb',
    'modern-ink': '#ffffff',
    'breeze': '#edf4fa',
    'keybr-garden': '#c8e0b4',
    'keybr-coffee': '#2b211b',
    'keybr-honey': '#f6ebd1',
    'fundamentals': '#585c5e',
    'everforest': '#2d353b',
    'everforest-light': '#f3ead3',
    'kanagawa': '#1f1f28',
    'slate-calm': '#262b30',
    'linen': '#f5f1e8',
    'sage-dusk': '#222926',
    'moonstone': '#20242c',
    'himalayan-sunrise': '#181c2e',
    'kathmandu-clay': '#261a17',
    'aurora-borealis': '#0f1c21',
    'arcade-1984': '#151226',
    'cherry-soda': '#22141c',
    'tangerine-dream': '#1f1924',
    'grape-soda': '#1b152b',
    'volcano-ember': '#191514',
    'mango-lassi': '#fdf4e3',
    'matcha-boba': '#eef4e6',
    'bubblegum-pop': '#f6edf8',
    'cotton-candy': '#ecf5fc',
    'lavender-haze': '#f1eefb',
    'gameboy-pocket': '#d9e2c3',
    'velvet-espresso': '#1c1816',
    'pine-shadow': '#171e1b',
    'dusk-slate': '#1c2029',
    'smoked-plum': '#1e1922',
    'graphite-mint': '#202325',
    'warm-coal': '#211f1d',
    'midnight-tea': '#162024',
    'cedar-night': '#1d1a17',
    'rainy-window': '#1d2228',
    'matcha-dusk': '#1c2019',
    'ink-and-gold': '#181a1f',
    'mocha-fog': '#221d1c',
    'keybr-waves': '#1f242c',
    'keybr-dunes': '#f5f0e6',
    'keybr-aurora': '#192324',
    'keybr-mist': '#eef2f0',
    'keybr-sakura': '#f7eff1',
    'keybr-bamboo': '#1a231e',
    'keybr-cloud': '#edf3f8',
    'keybr-ember': '#221d1b',
    'keybr-paper': '#f6f4ef',
    'keybr-cosmos': '#181b28',
    'keybr-nebula': '#1a1728',
    'keybr-lunar': '#1b1e24',
    'keybr-eclipse': '#14141a',
    'keybr-orbit': '#161f24',
    'keybr-comet': '#141926',
    'keybr-constellation': '#161b26',
    'keybr-tea': '#1b211c',
    'keybr-rain': '#1b2025'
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
   'textWindow', 'smoothCaret', 'typingArea', 'capture', 'activateOverlay', 'activateHint',
   'topWorkspaceBox', 'workspaceSlot', 'topWorkspaceHandle', 'wsDrag', 'kbSection', 'keyboard',
   'kbShell', 'kbGrip', 'kbDrag', 'kbMove', 'currentKeyTile', 'currentHint',
   'currentProgress', 'currentProgressFill', 'currentReady',
   'lastSpeedValue', 'topSpeedValue', 'learningRateValue', 'learningRateUnit', 'accuracyStatus',
   'dailyGoalFill', 'dailyGoalText', 'dailyGoalMinutes', 'dailyGoalMinutesValue',
   'insightsBtn', 'insightsModal', 'insightsClose', 'insightsCards', 'insightsPsc',
   'insightsChart', 'insightsChartNote', 'insightsKeys', 'insightsLayout',
   'insightsPracticeBtn', 'insightsConjunctsBtn', 'insightsNumeralsBtn',
   'insightsExportBtn', 'insightsImportBtn', 'insightsClearBtn', 'insightsNote',
   'exportProgressBtn', 'importProgressBtn', 'importProgressInput', 'settingsDataNote',
   'shareProgressBtn', 'openBackupFolderBtn', 'openBackupFolderLabel', 'userNameInput',
   'profileAvatar', 'profileGreeting', 'profileTagHint',
   'insFilters', 'insLayoutFilter', 'insRangeFilter', 'insHeatmap',
   'insKeyBars', 'insPscTable', 'insModeSplit',
   'insFocusList', 'insHeatmapMode', 'insKeyHeatmap', 'insCategoryBars',
   'insSlowBigrams', 'insConfusions', 'insTimeOfDay', 'insPscGrossNet', 'insMixedNote',
   'drillRow', 'drillBar', 'drillFilterGroup', 'metricsRow', 'metaToggle', 'metaDetails',
   'allKeysLabel', 'keysMoreBtn',
   'wpmValue', 'accValue', 'consistencyValue', 'consistencyStat', 'scoreValue',
   'scoreLabel', 'scoreUnit',
   'modeSwitch', 'settingsModeSeg', 'modeNote', 'targetField', 'passageLengthField',
   'passageModeSeg', 'behaviorSeg', 'railBehaviorSeg', 'behaviorNote',
   'roundToast', 'roundUnlockMsg', 'roundToastStats', 'roundNextHint', 'roundWpm', 'roundAcc', 'roundScore', 'roundConsistency', 'roundFocus',
   'speedStat', 'accStat', 'scoreStat',
   'themeBtn', 'themeModal', 'themeSearch', 'themeList',
   'themeTriggerName', 'themeTriggerPill',
   'examBar', 'examClock', 'examStatus', 'examPresets', 'examStrictBtn', 'examResultBtn',
   'toolsRow', 'passageTools', 'passagePrevBtn', 'passageNewBtn', 'passageNextBtn',
   'examDurationField', 'examDurationSeg', 'strictPscField', 'strictPscToggle', 'hintsBtn', 'hintsToggle',
   'spaceDotsToggle', 'spaceDotsSeg', 'keyColorsToggle', 'caretStyleSeg', 'centerLayoutBtn',
   'soundBtn', 'soundTriggerName', 'soundRailToggle', 'installAppBtn',
   'soundModal', 'soundPopToggle', 'soundPopProfiles', 'soundPopVolume',
   'soundPopVolumeValue', 'soundPopErrorToggle', 'soundPopTestBtn',
   'soundToggle', 'soundProfile', 'soundVolume', 'soundVolumeValue', 'soundErrorToggle', 'soundTestBtn',
   'examModal', 'examClose', 'examNewPassage', 'examRetry', 'examAdaptive', 'examNet', 'examBadge',
   'examGross', 'examAcc', 'examPenalty', 'examMargin', 'examBackspaces',
   'examWords', 'examWrong', 'examKeys', 'examTime',
   'examBest', 'examMeta',
   'customBar', 'customStatus', 'customPasteBtn', 'customModal', 'customClose',
   'customEmptyPrompt', 'customEmptyTitle', 'customEmptyDesc', 'customEmptyAddBtn',
   'customNavGroup', 'customPrevBtn', 'customSelect', 'customNextBtn',
   'customBarTimeSeg', 'customTimeBadge', 'customTimeSeg',
   'customSavedCount', 'customNewDraftBtn', 'customLangFilter', 'customSearchInput',
   'customSavedList', 'customLayoutBadge', 'customEditorHeading', 'customStatsInline',
   'customNameInput',
   'customTextarea', 'customNote', 'customLoopToggle', 'customShuffleToggle',
   'customSaveBtn', 'customStart',
   'customDoneModal', 'customDoneTitle', 'customDoneClose', 'customDoneWpm', 'customDoneAccuracy', 'customDoneScore',
   'customDoneTime', 'customRetry', 'customDoneNext', 'customNewText',
   'classicModal', 'classicClose', 'classicWpm', 'classicBadge', 'classicRaw', 'classicAcc',
   'classicConsistency', 'classicBackspaces', 'classicKeys', 'classicTime',
   'classicNewTest', 'classicRetry', 'classicAdaptive', 'classicMeta',
   'defaultBar', 'defaultTimeBadge', 'defaultStatus', 'defaultModSeg', 'defaultTierSeg', 'defaultTimeSeg',
   'railProfileBtn', 'railProfileGreet', 'railProfileAvatar', 'railProfileName',
   'profilePop', 'closeProfilePop', 'profilePopAvatar', 'profilePopGreeting', 'profilePopSub',
   'profileNameInput', 'profileStatSessions', 'profileStatBest', 'profileStatStreak',
   'profileHistoryCount', 'profileHistoryList', 'profileHistoryEmpty',
   'profileOpenInsightsBtn', 'profileOpenSettingsBtn',
   'paperBar', 'paperTimeBadge', 'paperStatus', 'paperSourceSeg', 'paperTimeSeg',
   'paperFinishBtn', 'paperContinueBarBtn', 'paperResultBtn', 'paperRefStrip', 'paperRefSelect',
   'paperRefShuffleBtn', 'paperRefMeta', 'paperPasteRefBtn', 'paperCopyRefBtn',
   'paperPeekBtn', 'paperPeekSheet', 'paperPeekTitle', 'paperPeekBody', 'paperPeekHideBtn',
   'paperPasteDrawer', 'paperOpenLibraryBtn', 'paperPasteCloseBtn',
   'paperPasteInput', 'paperPasteCount', 'paperPasteApplyBtn',
   'paperCanvas', 'paperLiveWords', 'paperLiveChars', 'paperLiveBackspaces',
   'paperScroll', 'paperContent', 'paperTypedText', 'paperCaret', 'paperPlaceholder',
   'paperModal', 'paperModalTitle', 'paperModalSub', 'paperClose', 'paperHeroLabel',
   'paperNet', 'paperBadge', 'paperGross', 'paperAcc', 'paperPenalty',
   'paperWords', 'paperWrong', 'paperConsistency', 'paperBackspaces', 'paperKeys', 'paperTime',
   'paperBreakdown', 'paperBench', 'paperDiffSection', 'paperDiffBody',
   'paperPostGrade', 'paperPostInput', 'paperPostGradeBtn', 'paperPostUsePscBtn',
   'paperContinueTimeWrap', 'paperContinueTimeSeg',
   'paperContinueBtn', 'paperRetryBtn', 'paperNewPassageBtn', 'paperCopyTypedBtn',
   'paperMeta', 'paperKeyHint'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  /* ---------------------------------------------------------------- state */

  var LAYOUTS = ['romanized', 'traditional', 'english'];
  var SOUND_PROFILES = ['click', 'soft', 'thock', 'typewriter', 'pop'];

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
        mode: 'default', hints: true, examMinutes: 5, examSeconds: 300, theme: 'keybr-dark',
        passageMode: 'two-line', typingBehavior: 'flow',
        fontSize: defaultFontSize(),
        customText: '', customLoop: false, customShuffle: false, customSeconds: 0,
        customTexts: [], customActiveId: '', keyboardWidth: 680, keyboardPos: null,
        passagePos: null, showSpaceDots: true, spaceDotStyle: 'dot', keyColors: true, caretStyle: 'underline',
        dailyGoalMinutes: 15, strictPsc: false, drillPreset: 'all',
        metaCollapsed: false, keysExpanded: false, favoriteThemes: [],
        soundOn: false, soundProfile: 'click', soundVolume: 0.4, soundError: true,
        defaultTier: 'normal', defaultSeconds: 30,
        defaultPunctuation: false, defaultNumbers: false, userName: '',
        paperSource: 'psc', paperSeconds: 300, paperRefId: '', paperCustomText: ''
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
      confusions: {
        romanized: {},
        traditional: {},
        english: {}
      },
      best: { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0, examByDuration: {} },
      totals: { keys: 0, correct: 0, wrong: 0 },
      /* Insights history: last 50 finished adaptive rounds / PSC exams,
         plus active practice minutes keyed by local calendar date. Older
         profiles simply start with empty collections. */
      history: [],
      daily: {},
      unlock: {}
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

  var CONFUSION_CAP = 150;

  function isValidConfusionChar(ch, layout) {
    if (typeof ch !== 'string' || Array.from(ch).length !== 1) return false;
    return layout === 'english' ? /^[a-z]$/.test(ch) : /[\u0900-\u097F]/.test(ch);
  }

  function capConfusionMap(map) {
    var keys = Object.keys(map);
    if (keys.length <= CONFUSION_CAP) return map;
    keys.sort(function (a, b) { return (map[b] || 0) - (map[a] || 0); });
    for (var i = CONFUSION_CAP; i < keys.length; i++) {
      delete map[keys[i]];
    }
    return map;
  }

  function readConfusionMap(src, layout) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var rows = [];
    Object.keys(src).forEach(function (key) {
      if (typeof key !== 'string' || key.length > 12) return;
      var parts = key.split('|');
      if (parts.length !== 2) return;
      var exp = parts[0], typed = parts[1];
      if (exp === typed) return;
      if (!isValidConfusionChar(exp, layout) || !isValidConfusionChar(typed, layout)) return;
      var n = Number(src[key]);
      if (!isFinite(n) || n < 1) return;
      rows.push({ key: exp + '|' + typed, count: Math.floor(n) });
    });
    rows.sort(function (a, b) { return b.count - a.count; });
    rows.slice(0, CONFUSION_CAP).forEach(function (r) { out[r.key] = r.count; });
    return out;
  }

  /* Local calendar date (YYYY-MM-DD) used as the daily-goal/history key. */
  function todayKey(date) {
    var d = date || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' +
      (day < 10 ? '0' : '') + day;
  }

  function modeCode(mode) {
    if (mode === 'p' || mode === 'psc') return 'p';
    if (mode === 'c' || mode === 'custom') return 'c';
    if (mode === 'd' || mode === 'default' || mode === 'classic') return 'd';
    if (mode === 'w' || mode === 'paper') return 'w';
    return 'a';
  }

  function layoutCode(layout) {
    if (layout === 't' || layout === 'traditional') return 't';
    if (layout === 'e' || layout === 'english') return 'e';
    return 'r';
  }

  function sanitizeHistoryEntry(row) {
    if (!row || typeof row !== 'object') return null;
    /* Support both compact {t,m,l,d,w,a,c,e,x} and legacy {ts,mode,layout,wpm,acc,minutes}. */
    var isCompact = row.t != null || row.w != null || row.d != null;
    var t = Number(isCompact ? row.t : row.ts);
    if (!isFinite(t) || t < 0) return null;
    var mRaw = isCompact ? row.m : row.mode;
    if (isCompact && mRaw !== 'a' && mRaw !== 'p' && mRaw !== 'c' && mRaw !== 'd' && mRaw !== 'w') return null;
    var lRaw = isCompact ? row.l : row.layout;
    if (isCompact && lRaw !== 'r' && lRaw !== 't' && lRaw !== 'e') return null;
    var d = Number(isCompact ? row.d : (Number(row.minutes) || 0) * 60);
    var w = Number(isCompact ? row.w : row.wpm);
    var a = Number(isCompact ? row.a : row.acc);
    var c = Number(isCompact ? row.c : 0);
    var e = Number(isCompact ? row.e : 0);
    var x = Number(isCompact ? row.x : 0);
    if (!isFinite(d) || d < 0 || !isFinite(w) || w < 0 || !isFinite(a) || a < 0) return null;
    if (!isFinite(c) || c < 0) c = 0;
    if (!isFinite(e) || e < 0) e = 0;
    if (!isFinite(x) || x < 0) x = 0;
    var entry = {
      t: Math.round(t),
      m: modeCode(mRaw),
      l: layoutCode(lRaw),
      d: Math.round(Math.min(86400, d) * 10) / 10,
      w: Math.round(Math.min(999, w) * 10) / 10,
      a: Math.round(Math.min(100, a) * 10) / 10,
      c: Math.round(c),
      e: Math.round(e),
      x: Math.round(x)
    };
    if (isCompact && row.g != null) {
      var g = Number(row.g);
      if (isFinite(g) && g >= 0) {
        entry.g = Math.round(Math.min(999, g) * 10) / 10;
      }
    }
    return entry;
  }

  function readHistory(src) {
    var out = [];
    if (!Array.isArray(src)) return out;
    src.forEach(function (row) {
      var clean = sanitizeHistoryEntry(row);
      if (clean) out.push(clean);
    });
    return out.slice(-500);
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
            saved.settings.mode === 'custom' || saved.settings.mode === 'default' ||
            saved.settings.mode === 'paper') {
          s.settings.mode = saved.settings.mode;
        } else if (saved.settings.mode === 'classic') {
          s.settings.mode = 'default';
        }
        if (saved.settings.paperSource === 'psc' || saved.settings.paperSource === 'custom' ||
            saved.settings.paperSource === 'none') {
          s.settings.paperSource = saved.settings.paperSource;
        }
        var psec = Number(saved.settings.paperSeconds);
        if (psec === 0 || psec === 30 || psec === 60 || psec === 120 || psec === 300) {
          s.settings.paperSeconds = psec;
        }
        if (typeof saved.settings.paperRefId === 'string') {
          s.settings.paperRefId = saved.settings.paperRefId.slice(0, 64);
        }
        if (typeof saved.settings.paperCustomText === 'string') {
          s.settings.paperCustomText = saved.settings.paperCustomText.slice(0, 20000);
        }
        if (saved.settings.defaultTier === 'normal' || saved.settings.defaultTier === '1k' ||
            saved.settings.defaultTier === '5k' || saved.settings.defaultTier === '10k' ||
            saved.settings.defaultTier === '25k') {
          s.settings.defaultTier = saved.settings.defaultTier;
        } else if (saved.settings.defaultTier === '12k') {
          s.settings.defaultTier = '10k';
        } else if (saved.settings.defaultTier === '200') {
          s.settings.defaultTier = 'normal';
        }
        var dsec = Number(saved.settings.defaultSeconds);
        if (dsec === 0 || dsec === 15 || dsec === 30 || dsec === 60 || dsec === 120) {
          s.settings.defaultSeconds = dsec;
        }
        if (typeof saved.settings.defaultPunctuation === 'boolean') {
          s.settings.defaultPunctuation = saved.settings.defaultPunctuation;
        }
        if (typeof saved.settings.defaultNumbers === 'boolean') {
          s.settings.defaultNumbers = saved.settings.defaultNumbers;
        }
        if (typeof saved.settings.userName === 'string') {
          s.settings.userName = saved.settings.userName.replace(/\s+/g, ' ').trim().slice(0, 40);
        }
        if (typeof saved.settings.customText === 'string') {
          s.settings.customText = saved.settings.customText.slice(0, 20000);
        }
        if (typeof saved.settings.customLoop === 'boolean') {
          s.settings.customLoop = saved.settings.customLoop;
        }
        if (typeof saved.settings.customShuffle === 'boolean') {
          s.settings.customShuffle = saved.settings.customShuffle;
        }
        var csec = Number(saved.settings.customSeconds);
        if (csec === 0 || csec === 30 || csec === 60 || csec === 120 || csec === 300) {
          s.settings.customSeconds = csec;
        }
        if (Array.isArray(saved.settings.customTexts)) {
          var seenCustom = {};
          s.settings.customTexts = saved.settings.customTexts.filter(function (item) {
            if (!item || typeof item !== 'object') return false;
            if (typeof item.id !== 'string' || !item.id || seenCustom[item.id]) return false;
            if (typeof item.text !== 'string' || !item.text.trim()) return false;
            seenCustom[item.id] = true;
            return true;
          }).slice(0, 50).map(function (item) {
            return {
              id: item.id.slice(0, 64),
              name: typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '',
              text: item.text.slice(0, 20000),
              loop: item.loop === true,
              shuffle: item.shuffle === true,
              updatedAt: (typeof item.updatedAt === 'number' && isFinite(item.updatedAt))
                ? item.updatedAt : Date.now()
            };
          });
        }
        if (typeof saved.settings.customActiveId === 'string') {
          s.settings.customActiveId = saved.settings.customActiveId.slice(0, 64);
        }
        if (s.settings.mode === 'custom' && !s.settings.customText &&
            !s.settings.customTexts.length) {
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
        if (em === 1 || em === 2 || em === 5) {
          s.settings.examMinutes = em;
          s.settings.examSeconds = em * 60;
        }
        var esec = Number(saved.settings.examSeconds);
        if (esec === 30 || esec === 60 || esec === 120 || esec === 300) {
          s.settings.examSeconds = esec;
        }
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
        /* Always open in the exact centered default flow (never restore stale
           viewport-specific fixed drag coordinates across sessions/resizes).
           Users can still drag blocks freely during a session and re-center
           via double-click or Settings -> Display -> Center. */
        s.settings.keyboardPos = null;
        s.settings.passagePos = null;
        if (typeof saved.settings.showSpaceDots === 'boolean') {
          s.settings.showSpaceDots = saved.settings.showSpaceDots;
          if (saved.settings.spaceDotStyle == null) {
            s.settings.spaceDotStyle = saved.settings.showSpaceDots ? 'dot' : 'off';
          }
        }
        if (saved.settings.spaceDotStyle === 'off' ||
            saved.settings.spaceDotStyle === 'dot' ||
            saved.settings.spaceDotStyle === 'box' ||
            saved.settings.spaceDotStyle === 'dash') {
          s.settings.spaceDotStyle = saved.settings.spaceDotStyle;
          s.settings.showSpaceDots = saved.settings.spaceDotStyle !== 'off';
        }
        if (typeof saved.settings.keyColors === 'boolean') {
          s.settings.keyColors = saved.settings.keyColors;
        }
        if (saved.settings.caretStyle === 'underline' ||
            saved.settings.caretStyle === 'line' ||
            saved.settings.caretStyle === 'block' ||
            saved.settings.caretStyle === 'outline' ||
            saved.settings.caretStyle === 'off') {
          s.settings.caretStyle = saved.settings.caretStyle;
        }
        if (typeof saved.settings.strictPsc === 'boolean') {
          s.settings.strictPsc = saved.settings.strictPsc;
        }
        if (saved.settings.drillPreset === 'all' ||
            saved.settings.drillPreset === 'conjuncts' ||
            saved.settings.drillPreset === 'numerals') {
          s.settings.drillPreset = saved.settings.drillPreset;
        }
        if (typeof saved.settings.metaCollapsed === 'boolean') {
          s.settings.metaCollapsed = saved.settings.metaCollapsed;
        }
        if (Array.isArray(saved.settings.favoriteThemes)) {
          var favSeen = {};
          s.settings.favoriteThemes = saved.settings.favoriteThemes.filter(function (id) {
            if (typeof id !== 'string' || THEMES.indexOf(id) === -1 || favSeen[id]) return false;
            favSeen[id] = true;
            return true;
          });
        }
        if (typeof saved.settings.keysExpanded === 'boolean') {
          s.settings.keysExpanded = saved.settings.keysExpanded;
        }
        if (typeof saved.settings.soundOn === 'boolean') {
          s.settings.soundOn = saved.settings.soundOn;
        }
        if (typeof saved.settings.soundProfile === 'string' &&
            SOUND_PROFILES.indexOf(saved.settings.soundProfile) !== -1) {
          s.settings.soundProfile = saved.settings.soundProfile;
        }
        if (typeof saved.settings.soundVolume === 'number' &&
            isFinite(saved.settings.soundVolume)) {
          s.settings.soundVolume = Math.max(0, Math.min(1, saved.settings.soundVolume));
        }
        if (typeof saved.settings.soundError === 'boolean') {
          s.settings.soundError = saved.settings.soundError;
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
        if (saved.best.examByDuration && typeof saved.best.examByDuration === 'object') {
          Object.keys(saved.best.examByDuration).forEach(function (dk) {
            var rec = saved.best.examByDuration[dk];
            if (!rec || typeof rec !== 'object') return;
            var n = Number(rec.net), a = Number(rec.acc);
            if (isFinite(n) && n >= 0 && isFinite(a) && a >= 0) {
              s.best.examByDuration[dk] = { net: n, acc: a };
            }
          });
        }
      }

      if (saved.totals) {
        ['keys', 'correct', 'wrong'].forEach(function (k) {
          var v = Number(saved.totals[k]);
          if (isFinite(v) && v >= 0) s.totals[k] = v | 0;
        });
      }

      s.history = readHistory(saved.history);
      s.daily = readDaily(saved.daily);
      if (saved.confusions && typeof saved.confusions === 'object' && !Array.isArray(saved.confusions)) {
        LAYOUTS.forEach(function (layout) {
          s.confusions[layout] = readConfusionMap(saved.confusions[layout], layout);
        });
      }
      if (saved.unlock && typeof saved.unlock === 'object') {
        s.unlock = readUnlockMap(saved.unlock);
      }
    } catch (e) { /* corrupt or unavailable storage — start fresh */ }
    return s;
  }

  function readUnlockMap(src) {
    var out = {};
    if (!src || typeof src !== 'object') return out;
    LAYOUTS.forEach(function (layout) {
      var rec = src[layout];
      if (!rec || typeof rec !== 'object') return;
      var n = Number(rec.n);
      if (!isFinite(n) || Math.floor(n) !== n || n < 1) return;
      var last = null;
      if (rec.last && typeof rec.last === 'object' &&
          typeof rec.last.ch === 'string' && rec.last.ch.length === 1 &&
          isFinite(Number(rec.last.at))) {
        last = { ch: rec.last.ch, at: Math.round(Number(rec.last.at)) };
      }
      var extra = [];
      if (Array.isArray(rec.extra)) {
        rec.extra.forEach(function (ch) {
          if (typeof ch === 'string' && ch.length === 1 && extra.indexOf(ch) === -1) {
            extra.push(ch);
          }
        });
      }
      out[layout] = { n: n, last: last, extra: extra };
    });
    return out;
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

  /* Per-layout confusion map: { "exp|typed": count }, capped at 150 entries. */
  function activeConfusions(layout) {
    var l = layout || state.settings.layout;
    if (!state.confusions || typeof state.confusions !== 'object') {
      state.confusions = { romanized: {}, traditional: {}, english: {} };
    }
    if (!state.confusions[l] || typeof state.confusions[l] !== 'object') {
      state.confusions[l] = {};
    }
    return state.confusions[l];
  }

  function recordConfusion(cl, typedOut) {
    if (!cl || typeof typedOut !== 'string' || !typedOut) return;
    var layout = state.settings.layout;
    var rem = cl.text.slice(cl.consumed);
    if (!rem) return;
    var expRaw = NT.firstCodePoint ? NT.firstCodePoint(rem) : Array.from(NT.normalize(rem))[0] || '';
    var typedNorm = NT.normalize(typedOut);
    var typed = NT.firstCodePoint ? NT.firstCodePoint(typedNorm) : Array.from(typedNorm)[0] || '';
    if (!typed || typed.length !== typedNorm.length) return;
    var exp = expRaw;
    if (layout === 'english') {
      exp = exp.toLowerCase();
      typed = typed.toLowerCase();
    }
    if (exp === typed) return;
    if (!isValidConfusionChar(exp, layout) || !isValidConfusionChar(typed, layout)) return;
    var map = activeConfusions(layout);
    var key = exp + '|' + typed;
    map[key] = (map[key] || 0) + 1;
    capConfusionMap(map);
  }

  function bigramKey(prev, curr) {
    return prev + '\u0001' + curr;
  }

  /* Get (creating and EWMA-initialising) the stored stats for one char. */
  function ensureCharStat(map, ch) {
    var st = map[ch];
    if (st && typeof st === 'object' && typeof st.ewmaMs === 'number' &&
        st.ewmaMs > 0 && typeof st.ewmaErr === 'number' &&
        typeof st.h === 'number' && typeof st.m === 'number') {
      return st;
    }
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
    raw: '', name: '', activeId: '', rawWords: [], words: [], index: 0,
    loop: false, shuffle: false, removed: 0, finished: false, active: false,
    started: false, startTime: 0, deadline: 0
  };
  var CUSTOM_TIME_STEPS = [0, 30, 60, 120, 300];
  var customClockInterval = 0;

  var DEFAULT_TIERS = { 'normal': 200, '1k': 1000, '5k': 5000, '10k': 10000, '25k': 25000 };
  var DEFAULT_TIME_STEPS = [0, 15, 30, 60, 120];
  var defaultTest = { started: false, finished: false, startTime: 0, deadline: 0 };
  var defaultClockInterval = 0;
  var recentDefaultWords = [];
  var defaultSessionWords = [];
  var defaultReplayWords = null;
  var defaultReplayIdx = 0;
  var lastDefaultWords = [];
  var defaultNeedCap = true;
  var defaultQuoteOpen = false;
  var defaultWordCount = 0;
  var defaultUiCache = {
    modBtns: null, tierBtns: null, timeBtns: null,
    badgeHidden: null, badgeText: '', badgeUrgent: null,
    statusText: '', tier: '', sec: -1, punct: null, num: null
  };
  var EN_CONTRACTIONS = {
    dont: "don't", doesnt: "doesn't", didnt: "didn't", cant: "can't",
    wont: "won't", isnt: "isn't", arent: "aren't", wasnt: "wasn't",
    werent: "weren't", havent: "haven't", hasnt: "hasn't", hadnt: "hadn't",
    wouldnt: "wouldn't", couldnt: "couldn't", shouldnt: "shouldn't",
    im: "I'm", ive: "I've", id: "I'd", ill: "I'll",
    youre: "you're", youve: "you've", youre: "you're",
    theyre: "they're", weve: "we've",
    its: "it's", thats: "that's", whats: "what's", theres: "there's"
  };
  var NE_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  var NE_COMMON_NUMS = ['१०', '२०', '२५', '५०', '७५', '१००', '२००', '५००', '१०००', '२०८०', '२०८१', '२०८२', '२०८३'];

  function toNepaliDigits(numStr) {
    var out = '';
    for (var i = 0; i < numStr.length; i++) {
      var code = numStr.charCodeAt(i);
      out += (code >= 48 && code <= 57) ? NE_DIGITS[code - 48] : numStr.charAt(i);
    }
    return out;
  }

  function defaultPunctuation() {
    return !!(state && state.settings && state.settings.defaultPunctuation);
  }

  function defaultNumbers() {
    return !!(state && state.settings && state.settings.defaultNumbers);
  }

  function defaultModTags() {
    var tags = [];
    if (defaultPunctuation()) tags.push('punct');
    if (defaultNumbers()) tags.push('num');
    return tags;
  }

  function makeEnglishNumber(withPunct) {
    var r = Math.random();
    var token;
    if (r < 0.25) {
      token = String(1950 + Math.floor(Math.random() * 80));
    } else if (r < 0.55) {
      token = String(10 + Math.floor(Math.random() * 990));
    } else if (r < 0.78) {
      token = String(Math.floor(Math.random() * 99));
    } else {
      token = String(1 + Math.floor(Math.random() * 99)) + '.' + String(Math.floor(Math.random() * 99));
    }
    if (withPunct && Math.random() < 0.28) {
      var p = Math.random();
      if (p < 0.4 && token.indexOf('.') === -1 && token.length <= 2) token += '%';
      else if (p < 0.7) token += ',';
      else token += '.';
    }
    return token;
  }

  function makeNepaliNumber(withPunct) {
    var token;
    var r = Math.random();
    if (r < 0.35) {
      token = NE_COMMON_NUMS[Math.floor(Math.random() * NE_COMMON_NUMS.length)];
    } else if (r < 0.7) {
      token = toNepaliDigits(String(1 + Math.floor(Math.random() * 999)));
    } else {
      token = toNepaliDigits(String(2070 + Math.floor(Math.random() * 15)));
    }
    if (withPunct && Math.random() < 0.24) {
      token += Math.random() < 0.55 ? ',' : '।';
    }
    return token;
  }

  function applyEnglishPunct(word) {
    if (!word) return word;
    var lower = word.toLowerCase();
    if (EN_CONTRACTIONS[lower] && Math.random() < 0.65) {
      word = EN_CONTRACTIONS[lower];
    } else if (lower === 'i') {
      word = 'I';
    }
    if (defaultNeedCap) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
      defaultNeedCap = false;
    }
    var r = Math.random();
    if (!defaultQuoteOpen && r < 0.045) {
      word = '"' + word;
      defaultQuoteOpen = true;
    } else if (defaultQuoteOpen && r < 0.24) {
      word = word + '"';
      defaultQuoteOpen = false;
    } else if (r >= 0.045 && r < 0.08) {
      word = '(' + word + ')';
    }
    var tail = Math.random();
    if (tail < 0.14) {
      word += '.';
      defaultNeedCap = true;
    } else if (tail < 0.26) {
      word += ',';
    } else if (tail < 0.31) {
      word += '?';
      defaultNeedCap = true;
    } else if (tail < 0.35) {
      word += '!';
      defaultNeedCap = true;
    } else if (tail < 0.385) {
      word += ';';
    } else if (tail < 0.415) {
      word += ':';
    } else if (tail < 0.44 && word.charAt(word.length - 1) !== '"' && word.charAt(word.length - 1) !== ')') {
      word += '-';
    }
    return word;
  }

  function applyNepaliPunct(word) {
    if (!word) return word;
    /* Only punctuation guaranteed typeable on BOTH Nepali Traditional and
       Romanized layouts: danda (।), comma (,), and question mark (?). */
    var r = Math.random();
    if (r < 0.16) word += '।';
    else if (r < 0.29) word += ',';
    else if (r < 0.35) word += '?';
    return word;
  }

  function isExam() {
    return state.settings.mode === 'psc';
  }

  function isCustom() {
    return state.settings.mode === 'custom';
  }

  function isDefault() {
    return state.settings.mode === 'default';
  }

  function isPaper() {
    return state.settings.mode === 'paper';
  }

  function defaultTier() {
    var t = state && state.settings && state.settings.defaultTier;
    return DEFAULT_TIERS[t] ? t : 'normal';
  }

  function defaultTimeSeconds() {
    var s = Number(state && state.settings && state.settings.defaultSeconds);
    return (s === 15 || s === 30 || s === 60 || s === 120) ? s : 0;
  }

  function defaultWordPool() {
    var tier = defaultTier();
    var tiers = isEnglish() ? NT.DEFAULT_ENGLISH_TIERS : NT.DEFAULT_NEPALI_TIERS;
    if (tiers && tiers[tier] && tiers[tier].length) return tiers[tier];
    var full = isEnglish()
      ? (NT.DEFAULT_ENGLISH_WORDS && NT.DEFAULT_ENGLISH_WORDS.length ? NT.DEFAULT_ENGLISH_WORDS : (NT.ENGLISH_WORDS || []))
      : (NT.DEFAULT_NEPALI_WORDS && NT.DEFAULT_NEPALI_WORDS.length ? NT.DEFAULT_NEPALI_WORDS : (NT.WORDS || []));
    var limit = DEFAULT_TIERS[tier] || 1000;
    return limit >= full.length ? full : full.slice(0, limit);
  }

  var defaultCarryWords = [];

  function pickFreshDefaultWord() {
    if (defaultReplayWords && defaultReplayIdx < defaultReplayWords.length) {
      return defaultReplayWords[defaultReplayIdx++];
    }
    var eng = isEnglish();
    var usePunct = defaultPunctuation();
    var useNum = defaultNumbers();
    defaultWordCount++;
    /* Avoid opening on a raw number as the very first token when possible. */
    if (useNum && defaultWordCount > 1 && Math.random() < 0.18) {
      var numTok = eng ? makeEnglishNumber(usePunct) : makeNepaliNumber(usePunct);
      if (eng && numTok.charAt(numTok.length - 1) === '.') defaultNeedCap = true;
      return numTok;
    }
    var pool = defaultWordPool();
    if (!pool.length) return '';
    var w = pool[Math.floor(Math.random() * pool.length)];
    for (var tries = 0; tries < 6 && recentDefaultWords.indexOf(w) !== -1; tries++) {
      w = pool[Math.floor(Math.random() * pool.length)];
    }
    recentDefaultWords.push(w);
    if (recentDefaultWords.length > 8) recentDefaultWords.shift();
    if (usePunct) {
      w = eng ? applyEnglishPunct(w) : applyNepaliPunct(w);
    }
    return w;
  }

  function pickDefaultWord() {
    if (defaultCarryWords.length) return defaultCarryWords.shift();
    return pickFreshDefaultWord();
  }

  function makeDefaultLine() {
    var budget = lineBudget();
    var words = [];
    var width = 0;
    var guard = 0;
    if (!isEnglish()) {
      if (defaultReplayWords && defaultReplayIdx < defaultReplayWords.length) {
        measureBatch(defaultReplayWords.slice(defaultReplayIdx, defaultReplayIdx + 24));
      } else {
        var needed = 18 - defaultCarryWords.length;
        for (var pIdx = 0; pIdx < needed; pIdx++) {
          var pw = pickFreshDefaultWord();
          if (!pw) break;
          defaultCarryWords.push(pw);
        }
        if (defaultCarryWords.length) measureBatch(defaultCarryWords);
      }
    }
    while (width < budget && guard++ < 240) {
      var word = pickDefaultWord();
      if (!word) break;
      var add = measureWordAdd(word, words.length > 0);
      if (words.length && width + add > budget) {
        if (defaultReplayWords && !defaultCarryWords.length && defaultReplayIdx > 0) {
          defaultReplayIdx--;
        } else {
          defaultCarryWords.unshift(word);
        }
        break;
      }
      words.push(word);
      defaultSessionWords.push(word);
      width += add;
    }
    if (!words.length) {
      var fallback = pickDefaultWord();
      if (fallback) {
        words.push(fallback);
        defaultSessionWords.push(fallback);
      }
    }
    var clusters = clustersFromWords(words);
    if (clusters.length) clusters.push(makeCluster(' '));
    return clusters;
  }

  function stopDefaultClock() {
    if (defaultClockInterval) {
      clearInterval(defaultClockInterval);
      defaultClockInterval = 0;
    }
  }

  function resetDefaultTimer() {
    stopDefaultClock();
    defaultTest.started = false;
    defaultTest.finished = false;
    defaultTest.startTime = 0;
    defaultTest.deadline = 0;
    syncDefaultUI();
  }

  function startDefaultClock() {
    stopDefaultClock();
    if (!isDefault() || defaultTimeSeconds() <= 0) return;
    defaultClockInterval = setInterval(function () {
      if (!isDefault() || !defaultTest.started || defaultTest.finished || defaultTimeSeconds() <= 0) {
        stopDefaultClock();
        return;
      }
      if (performance.now() >= defaultTest.deadline) {
        finishDefault();
        return;
      }
      syncDefaultUI();
    }, 200);
  }

  function syncDefaultUI() {
    var tier = defaultTier();
    var sec = defaultTimeSeconds();
    var usePunct = defaultPunctuation();
    var useNum = defaultNumbers();
    var running = isDefault() && sec > 0 && defaultTest.started && !defaultTest.finished;
    var remMs = running ? Math.max(0, defaultTest.deadline - performance.now()) : sec * 1000;
    if (el.defaultTimeBadge) {
      var hideBadge = sec === 0;
      if (defaultUiCache.badgeHidden !== hideBadge) {
        el.defaultTimeBadge.hidden = hideBadge;
        defaultUiCache.badgeHidden = hideBadge;
      }
      if (!hideBadge) {
        var clockStr = formatClock(remMs);
        if (defaultUiCache.badgeText !== clockStr) {
          el.defaultTimeBadge.textContent = clockStr;
          defaultUiCache.badgeText = clockStr;
        }
        var isUrgent = running && remMs <= 10000;
        if (defaultUiCache.badgeUrgent !== isUrgent) {
          el.defaultTimeBadge.classList.toggle('urgent', isUrgent);
          defaultUiCache.badgeUrgent = isUrgent;
        }
      }
    }
    if (el.defaultStatus) {
      var langLabel = isEnglish() ? 'English' : 'Nepali';
      var tierLabel = tier === 'normal' ? langLabel : (tier + ' ' + langLabel);
      var modTags = defaultModTags();
      var fullLabel = modTags.length ? (tierLabel + ' · ' + modTags.join(' + ')) : tierLabel;
      var statusText = running
        ? fullLabel
        : fullLabel + (sec > 0 ? (modTags.length ? '' : ' · press Enter to start') : ' · endless');
      if (defaultUiCache.statusText !== statusText) {
        el.defaultStatus.textContent = statusText;
        defaultUiCache.statusText = statusText;
      }
    }
    if (el.defaultModSeg && (defaultUiCache.punct !== usePunct || defaultUiCache.num !== useNum)) {
      if (!defaultUiCache.modBtns) {
        defaultUiCache.modBtns = el.defaultModSeg.querySelectorAll('button[data-default-mod]');
      }
      for (var mi = 0; mi < defaultUiCache.modBtns.length; mi++) {
        var mBtn = defaultUiCache.modBtns[mi];
        var mOn = mBtn.dataset.defaultMod === 'punct' ? usePunct : useNum;
        mBtn.classList.toggle('active', mOn);
        mBtn.setAttribute('aria-pressed', mOn ? 'true' : 'false');
      }
      defaultUiCache.punct = usePunct;
      defaultUiCache.num = useNum;
    }
    if (el.defaultTierSeg && defaultUiCache.tier !== tier) {
      if (!defaultUiCache.tierBtns) {
        defaultUiCache.tierBtns = el.defaultTierSeg.querySelectorAll('button[data-default-tier]');
      }
      for (var ti = 0; ti < defaultUiCache.tierBtns.length; ti++) {
        var tBtn = defaultUiCache.tierBtns[ti];
        var tOn = tBtn.dataset.defaultTier === tier;
        tBtn.classList.toggle('active', tOn);
        tBtn.setAttribute('aria-pressed', tOn ? 'true' : 'false');
      }
      defaultUiCache.tier = tier;
    }
    if (el.defaultTimeSeg && defaultUiCache.sec !== sec) {
      if (!defaultUiCache.timeBtns) {
        defaultUiCache.timeBtns = el.defaultTimeSeg.querySelectorAll('button[data-default-sec]');
      }
      for (var di = 0; di < defaultUiCache.timeBtns.length; di++) {
        var dBtn = defaultUiCache.timeBtns[di];
        var dOn = Number(dBtn.dataset.defaultSec) === sec;
        dBtn.classList.toggle('active', dOn);
        dBtn.setAttribute('aria-pressed', dOn ? 'true' : 'false');
      }
      defaultUiCache.sec = sec;
    }
  }

  function focusCaptureReady() {
    if (!el.capture) return;
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    if (el.textWindow) el.textWindow.classList.add('focused');
    if (el.typingArea) el.typingArea.classList.remove('unfocused');
    if (el.activateOverlay) el.activateOverlay.classList.add('hide');
  }

  function focusResultModalCard(modal) {
    if (!modal) return;
    var active = document.activeElement;
    if (active && active.blur) {
      try { active.blur(); } catch (e) {}
    }
    var card = modal.querySelector('.exam-card');
    if (card) {
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '-1');
      try { card.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function handleResultModalKey(e, modal, onEnter) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (modal === el.examModal) hideExamModal();
      else if (modal === el.classicModal) hideClassicModal();
      else if (modal === el.customDoneModal) hideCustomDoneModal();
      else if (modal === el.paperModal) hidePaperModal();
      return;
    }
    if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      return;
    }
    if (e.key === 'Enter') {
      if (e.repeat) { e.preventDefault(); return; }
      var active = document.activeElement;
      if (active && active.tagName === 'BUTTON' && modal && modal.contains(active)) {
        return;
      }
      e.preventDefault();
      onEnter();
      return;
    }
    /* Block Space and every other key so completing a session never
       accidentally activates a focused button or starts a new test. */
    e.preventDefault();
  }

  function hideClassicModal() {
    if (!el.classicModal || el.classicModal.hidden) return;
    el.classicModal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function finishDefault() {
    if (!isDefault() || defaultTest.finished) return;
    var s = liveStats();
    var acc = s.keys ? session.correctKeys / s.keys : 1;
    var minutes = Math.max(s.ms / 60000, 1 / 60000);
    var gross = s.keys > 0 ? (s.keys / 5) / minutes : 0;
    var cons = roundConsistencyPct();
    var tier = defaultTier();
    var langShort = isEnglish() ? 'EN' : 'NE';
    var langLabel = isEnglish() ? 'English' : 'Nepali';
    lastDefaultWords = defaultSessionWords.slice();
    if (s.ms >= 5000 && s.keys >= 5) {
      pushHistory({
        t: Date.now(),
        m: 'd',
        l: layoutCode(state.settings.layout),
        d: s.ms / 1000,
        w: s.wpm,
        g: gross,
        a: acc * 100,
        c: s.keys,
        e: session.wrongKeys || 0,
        x: 0
      });
    }
    defaultTest.finished = true;
    stopDefaultClock();
    syncDefaultUI();
    el.capture.readOnly = true;
    try { el.capture.blur(); } catch (e) {}
    el.activateOverlay.classList.add('hide');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();
    hideCustomDoneModal();

    if (el.classicModal) {
      el.classicWpm.textContent = s.wpm.toFixed(1);
      if (el.classicBadge) {
        var modTagsB = defaultModTags();
        var baseBadge = tier === 'normal' ? langShort : (tier.toUpperCase() + ' · ' + langShort);
        el.classicBadge.textContent = modTagsB.length ? (baseBadge + ' · ' + modTagsB.join('+')) : baseBadge;
      }
      el.classicRaw.textContent = gross.toFixed(1);
      el.classicAcc.textContent = (acc * 100).toFixed(1) + '%';
      el.classicConsistency.textContent = cons + '%';
      el.classicBackspaces.textContent = String(session.backspaces || 0);
      el.classicKeys.textContent = String(s.keys);
      el.classicTime.textContent = formatClock(s.ms);
      if (el.classicMeta) {
        var durLbl = defaultTimeSeconds() > 0 ? formatShortTime(defaultTimeSeconds()) : 'Endless';
        var tierMeta = tier === 'normal' ? langLabel : (tier + ' ' + langLabel);
        var modTagsM = defaultModTags();
        if (modTagsM.length) tierMeta += ' (' + modTagsM.join(' + ') + ')';
        el.classicMeta.textContent = durLbl + ' · ' + tierMeta + ' · ' +
          s.keys + ' keystrokes · ' + (session.wrongKeys || 0) + ' errors';
      }
      if (el.classicRetry) el.classicRetry.hidden = !lastDefaultWords.length;
      el.classicModal.hidden = false;
      document.body.classList.add('modal-open');
      updateMetrics();
      setTimeout(function () { focusResultModalCard(el.classicModal); }, 20);
      return;
    }
    updateMetrics();
  }

  function resetDefault(replay, opts) {
    hideClassicModal();
    hideCustomDoneModal();
    recentDefaultWords = [];
    defaultCarryWords = [];
    defaultSessionWords = [];
    defaultNeedCap = true;
    defaultQuoteOpen = false;
    defaultWordCount = 0;
    if (replay && lastDefaultWords.length) {
      defaultReplayWords = lastDefaultWords.slice();
      defaultReplayIdx = 0;
    } else {
      defaultReplayWords = null;
      defaultReplayIdx = 0;
    }
    resetDefaultTimer();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    if (opts && opts.focus) {
      focusCaptureReady();
    } else {
      el.activateOverlay.classList.remove('hide');
      if (el.textWindow) el.textWindow.classList.remove('focused');
      if (document.activeElement === el.capture) {
        try { el.capture.blur(); } catch (e) {}
      }
    }
    newText();
    syncDefaultUI();
    updateMetrics();
  }

  function setDefaultTier(tier) {
    if (!DEFAULT_TIERS[tier]) return;
    /* Toggle off back to normal when clicking the already-active tier (Monkeytype-style). */
    var next = (tier !== 'normal' && state.settings.defaultTier === tier) ? 'normal' : tier;
    if (state.settings.defaultTier === next && isDefault()) return;
    state.settings.defaultTier = next;
    recentDefaultWords = [];
    defaultCarryWords = [];
    scheduleSave();
    if (isDefault()) resetDefault();
    else syncDefaultUI();
  }

  function setDefaultSeconds(sec) {
    var s = Number(sec);
    if (DEFAULT_TIME_STEPS.indexOf(s) === -1) return;
    state.settings.defaultSeconds = s;
    scheduleSave();
    if (isDefault()) resetDefault();
    else syncDefaultUI();
  }

  function setDefaultMod(mod) {
    if (mod === 'punct') {
      state.settings.defaultPunctuation = !defaultPunctuation();
    } else if (mod === 'num') {
      state.settings.defaultNumbers = !defaultNumbers();
    } else {
      return;
    }
    recentDefaultWords = [];
    defaultCarryWords = [];
    scheduleSave();
    if (isDefault()) resetDefault();
    else syncDefaultUI();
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

  function examDurationSec() {
    var sec = Number(state.settings.examSeconds);
    if (sec === 30 || sec === 60 || sec === 120 || sec === 300) return sec;
    var min = Number(state.settings.examMinutes) || 5;
    return min * 60;
  }

  function examDurationMs() {
    return examDurationSec() * 1000;
  }

  function formatExamDurationLabel(sec) {
    return sec < 60 ? (sec + 's') : ((sec / 60) + ' min');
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

  /* Lexical-greedy Nepali unlock order (Romanized & Traditional): positions
     1-20 maximize typable lexical words without forcing halant on lesson 1,
     followed by remaining consonants/matras/vowels by frequency, then signs,
     then Nepali digits 0-9 last. Generated by tools/gen-unlock-order.js. */
  var NEPALI_UNLOCK_ORDER = ["र","त","ा","ब","ज","ि","ल","स","म","ी","न","क","्","ु","प","द","व","य","ह","ो","े","ग","श","ष","ध","अ","च","ट","उ","भ","ण","ख","ड","ै","थ","आ","ू","छ","इ","फ","ठ","ौ","घ","ृ","ए","ञ","ढ","झ","ई","औ","ओ","ऋ","ँ","ं","ः","ॐ","।","ऽ","०","१","२","३","४","५","६","७","८","९"];

  /* English keys in Keybr's exact frequency progression order: core vowels
     and consonants unlock first, rare keys (w f z v x q j) last. */
  var ENGLISH_CHAR_LIST = 'e n i a r l t o s u d y c g h p m k b w f z v x q j'.split(' ');

  function currentCharList() {
    return isEnglish() ? ENGLISH_CHAR_LIST : NEPALI_UNLOCK_ORDER;
  }

  /* Latin letters in English practice, Devanagari everywhere else. */
  function practiseChar(ch) {
    if (!ch) return false;
    var c = ch.charCodeAt(0);
    return isEnglish() ? (c >= 97 && c <= 122) : (c >= 0x0900 && c <= 0x097F);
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
     Stored per layout in state.unlock[layout] = { n, last, extra }.
     n only increases (no re-locking when targetWpm rises or on a slow day). */
  var INITIAL_UNLOCKED = { english: 9, nepali: 9 };

  function starterCountFor(layout) {
    return layout === 'english' ? INITIAL_UNLOCKED.english : INITIAL_UNLOCKED.nepali;
  }

  function orderForLayout(layout) {
    return layout === 'english' ? ENGLISH_CHAR_LIST : NEPALI_UNLOCK_ORDER;
  }

  function isMasteredIn(layout, ch) {
    var map = (state.progress && state.progress[layout]) || {};
    var st = map[ch];
    if (!st) return false;
    var tw = clampTargetWpm(state.settings.targetWpm, defaultTargetWpmFor(layout));
    var ratio = keyWpmFor(st) / tw;
    var conf = ratio * (1 - charEwmaErr(st));
    return conf >= 1 && charEwmaErr(st) < MASTER_MAX_ERR && charHits(st) >= MASTER_MIN_HITS;
  }

  function layoutUnlock(layout) {
    var key = layout || state.settings.layout;
    if (!state.unlock || typeof state.unlock !== 'object') state.unlock = {};
    var list = orderForLayout(key);
    var seed = Math.min(list.length, starterCountFor(key));
    if (!state.unlock[key]) {
      /* Migration from profiles without state.unlock: derive n from the
         contiguous mastered prefix in the OLD order, and preserve any char
         with >= 12 hits outside the first n of the new order in extra. */
      var oldOrder = key === 'english' ? ENGLISH_CHAR_LIST : NEPALI_CHAR_LIST;
      var prefix = 0;
      while (prefix < oldOrder.length && isMasteredIn(key, oldOrder[prefix])) prefix++;
      var n = Math.min(list.length, Math.max(seed, prefix));
      var headSet = {};
      for (var i = 0; i < n; i++) headSet[list[i]] = true;
      var extra = [];
      var map = (state.progress && state.progress[key]) || {};
      Object.keys(map).forEach(function (ch) {
        if (ch === 'bigrams' || headSet[ch]) return;
        if (list.indexOf(ch) !== -1 && charHits(map[ch]) >= 12) extra.push(ch);
      });
      state.unlock[key] = { n: n, last: null, extra: extra };
    }
    var u = state.unlock[key];
    if (!(u.n >= seed)) u.n = seed;
    if (u.n > list.length) u.n = list.length;
    if (!Array.isArray(u.extra)) u.extra = [];
    return u;
  }

  function unlockedKeysList(layout) {
    var key = layout || state.settings.layout;
    var list = orderForLayout(key);
    var u = layoutUnlock(key);
    var out = list.slice(0, u.n);
    var seen = {};
    out.forEach(function (c) { seen[c] = true; });
    (u.extra || []).forEach(function (c) {
      if (!seen[c] && list.indexOf(c) !== -1) { seen[c] = true; out.push(c); }
    });
    return out;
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

  var wordMetaCache = {};
  var partitionPoolCache = null;
  var partitionPoolCacheKey = '';
  var weightedPoolCache = null;
  var weightedPoolCacheKey = '';

  function invalidateAdaptive(keepPartition) {
    adaptiveCache = null;
    adaptiveCacheKey = '';
    weightedPoolCache = null;
    weightedPoolCacheKey = '';
    if (!keepPartition) {
      partitionPoolCache = null;
      partitionPoolCacheKey = '';
    }
  }

  /* Snapshot of the adaptive state for one round of word picking: which keys
     are unlocked, the actual newest unlocked key (respecting u.last / u.extra),
     the weakest unlocked key (the "current key" to drill), recent/runner-up
     companion keys, and per-key confidence for the whole strip. */
  function adaptiveContext() {
    var layout = state.settings.layout;
    var key = layout + ':' + currentTargetWpm();
    if (adaptiveCache && adaptiveCacheKey === key) return adaptiveCache;
    var list = currentCharList();
    var u = layoutUnlock(layout);
    var count = u.n;
    var unlockedList = unlockedKeysList(layout);
    var unlocked = {};
    var conf = {};
    var mastered = {};
    var readyCount = 0;
    var progress = activeProgress();
    var weakest = null, weakestConf = Infinity;
    var i, ch;
    for (i = 0; i < list.length; i++) {
      ch = list[i];
      var st = progress[ch];
      var c = confidenceFor(st);
      conf[ch] = c;
      if (st && c >= 1 && charEwmaErr(st) < MASTER_MAX_ERR && charHits(st) >= MASTER_MIN_HITS) {
        mastered[ch] = true;
      }
    }
    for (i = 0; i < unlockedList.length; i++) {
      ch = unlockedList[i];
      unlocked[ch] = true;
      if (mastered[ch]) readyCount++;
      /* Ties go to the newest unlocked key: scan in order and replace on <=. */
      if (conf[ch] <= weakestConf) { weakestConf = conf[ch]; weakest = ch; }
    }
    var newest = null;
    if (u.last && u.last.ch && unlocked[u.last.ch]) newest = u.last.ch;
    else if (u.extra && u.extra.length) {
      for (var ei = u.extra.length - 1; ei >= 0; ei--) {
        if (unlocked[u.extra[ei]]) { newest = u.extra[ei]; break; }
      }
    }
    if (!newest && count) newest = list[count - 1];

    /* Companion "recent" keys (up to 4): newest unlocked key + next weakest
       unmastered keys (ties favour more recently unlocked keys) + most
       recently unlocked keys as fallback. These are woven into focus words
       and used for the small non-focus share. */
    var idxMap = {};
    for (i = 0; i < unlockedList.length; i++) idxMap[unlockedList[i]] = i;
    var recentList = [];
    var recentSet = {};
    function addRecent(c) {
      if (!c || c === weakest || !unlocked[c] || recentSet[c] || recentList.length >= 4) return;
      recentSet[c] = true;
      recentList.push(c);
    }
    addRecent(newest);
    var byWeak = unlockedList.filter(function (c) { return c !== weakest && !mastered[c]; })
      .sort(function (a, b) {
        var diff = conf[a] - conf[b];
        if (Math.abs(diff) > 0.001) return diff;
        return idxMap[b] - idxMap[a];
      });
    for (i = 0; i < byWeak.length; i++) addRecent(byWeak[i]);
    for (i = unlockedList.length - 1; i >= 0; i--) addRecent(unlockedList[i]);

    adaptiveCache = {
      list: list, count: count, unlocked: unlocked, unlockedList: unlockedList,
      unlockedSig: unlockedList.join(''),
      conf: conf, mastered: mastered, readyCount: readyCount,
      newest: newest, weakest: weakest,
      recentList: recentList, recentSet: recentSet
    };
    adaptiveCacheKey = key;
    return adaptiveCache;
  }

  function focusTargetShare(ctx) {
    var focus = ctx && ctx.weakest;
    if (!focus) return 0;
    var st = activeProgress()[focus];
    var hits = charHits(st);
    var c = ctx.conf[focus] != null ? ctx.conf[focus] : 0;
    var err = charEwmaErr(st);
    var allMastered = ctx.unlockedList.length > 0 && ctx.readyCount >= ctx.unlockedList.length;
    if (allMastered) return 0.45;
    /* Keybr-style concentration: brand-new or weak keys dominate ~90% of the
       phrase (with 1-2 words weaving in recent/runner-up weak keys), easing
       to 80% as confidence approaches target speed. */
    if (hits < MASTER_MIN_HITS || c < 0.65 || err >= MASTER_MAX_ERR) return 0.9;
    if (c < 1) return 0.8;
    return 0.55;
  }

  function focusTierTag(ctx) {
    var share = focusTargetShare(ctx);
    return Math.round(share * 100);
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

  /* Expanded single-word adaptive corpora built lazily from NT.WORDS /
     NT.ENGLISH_WORDS plus the already-bundled 5k/10k pools in words-default.js.
     Each word keeps a familiarity tier (0 = core, 1 = 5k, 2 = 10k) and a
     precomputed character bitmask (Int32Array: 1 int for EN a-z, 4 ints for
     Devanagari U+0900..U+097F) so partitioning 10,000+ words runs in < 0.3ms
     with zero regexes, zero Array.from(), and zero per-word allocations. */
  var adaptiveCorpusCache = { en: null, ne: null };
  var adaptiveTierMaps = { en: null, ne: null };

  function attachWordMasks(list, en) {
    var n = list.length;
    if (en) {
      var mEn = new Int32Array(n);
      for (var i = 0; i < n; i++) {
        var w = list[i];
        var bits = 0;
        for (var j = 0, len = w.length; j < len; j++) {
          var c = w.charCodeAt(j);
          if (c >= 97 && c <= 122) bits |= (1 << (c - 97));
          else if (c >= 65 && c <= 90) bits |= (1 << (c - 65));
        }
        mEn[i] = bits;
      }
      list._masks = mEn;
      list._maskStride = 1;
    } else {
      var mNe = new Int32Array(n * 4);
      for (var k = 0; k < n; k++) {
        var nw = list[k];
        var m0 = 0, m1 = 0, m2 = 0, m3 = 0;
        for (var p = 0, nlen = nw.length; p < nlen; p++) {
          var cc = nw.charCodeAt(p);
          if (cc >= 0x0900 && cc <= 0x097F) {
            var idx = cc - 0x0900;
            var lane = idx >>> 5;
            var bit = 1 << (idx & 31);
            if (lane === 0) m0 |= bit;
            else if (lane === 1) m1 |= bit;
            else if (lane === 2) m2 |= bit;
            else m3 |= bit;
          }
        }
        var off = k << 2;
        mNe[off] = m0;
        mNe[off + 1] = m1;
        mNe[off + 2] = m2;
        mNe[off + 3] = m3;
      }
      list._masks = mNe;
      list._maskStride = 4;
    }
    return list;
  }

  function needsDevanagariNormalize(s) {
    for (var i = 0, n = s.length; i < n; i++) {
      var c = s.charCodeAt(i);
      if (c === 0x093C || c === 0x200B || c === 0x200C || c === 0x200D || c === 0xFEFF) {
        return true;
      }
    }
    return false;
  }

  function buildAdaptiveCorpus(en) {
    var cacheKey = en ? 'en' : 'ne';
    if (adaptiveCorpusCache[cacheKey]) return adaptiveCorpusCache[cacheKey];
    var list = [];
    var seen = Object.create(null);
    var tiers = Object.create(null);
    function addList(src, tier) {
      if (!Array.isArray(src)) return;
      for (var i = 0, n = src.length; i < n; i++) {
        var raw = src[i];
        if (typeof raw !== 'string' || !raw) continue;
        var w = raw;
        var valid = true;
        if (en) {
          var hasUpper = false;
          for (var j = 0, len = raw.length; j < len; j++) {
            var c = raw.charCodeAt(j);
            if (c >= 97 && c <= 122) continue;
            if (c >= 65 && c <= 90) { hasUpper = true; continue; }
            valid = false;
            break;
          }
          if (!valid) continue;
          if (hasUpper) w = raw.toLowerCase();
        } else {
          if (needsDevanagariNormalize(raw)) w = NT.normalize(raw);
          if (!w) continue;
          for (var k = 0, nlen = w.length; k < nlen; k++) {
            var cc = w.charCodeAt(k);
            if (cc < 0x0900 || cc > 0x097F) { valid = false; break; }
          }
          if (!valid) continue;
        }
        if (seen[w]) {
          if (tier < tiers[w]) tiers[w] = tier;
          continue;
        }
        seen[w] = true;
        tiers[w] = tier;
        list.push(w);
      }
    }
    if (en) {
      addList(NT.ENGLISH_WORDS, 0);
      if (NT.DEFAULT_ENGLISH_TIERS) {
        addList(NT.DEFAULT_ENGLISH_TIERS['1k'], 0);
        addList(NT.DEFAULT_ENGLISH_TIERS['5k'], 1);
        addList(NT.DEFAULT_ENGLISH_TIERS['10k'], 2);
      }
    } else {
      addList(NT.WORDS, 0);
      if (NT.DEFAULT_NEPALI_TIERS) {
        addList(NT.DEFAULT_NEPALI_TIERS['5k'], 1);
        addList(NT.DEFAULT_NEPALI_TIERS['10k'], 2);
      }
    }
    attachWordMasks(list, en);
    adaptiveCorpusCache[cacheKey] = list;
    adaptiveTierMaps[cacheKey] = tiers;
    return list;
  }

  function wordTier(word, en) {
    var map = adaptiveTierMaps[en ? 'en' : 'ne'];
    if (!map) return 0;
    var t = map[word];
    return typeof t === 'number' ? t : 0;
  }

  function currentDrillPreset() {
    var p = state && state.settings && state.settings.drillPreset;
    return (p === 'conjuncts' || p === 'numerals') ? p : 'all';
  }

  function activeWords() {
    if (isEnglish()) return buildAdaptiveCorpus(true);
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
      return buildAdaptiveCorpus(false);
    }
    return NT.WORDS;
  }

  /* Pre-index each word's normalized character sequence, unique practice
     keys, per-char occurrence counts, and practice bigrams lazily (only for
     words entering the active pool) using a fast BMP charCode loop. */
  function getWordMeta(word, en) {
    var ck = (en ? 'e:' : 'n:') + word;
    var cached = wordMetaCache[ck];
    if (cached) return cached;
    var raw = en ? word.toLowerCase()
      : (needsDevanagariNormalize(word) ? NT.normalize(word) : word);
    var uniq = [];
    var counts = Object.create(null);
    var pairs = [];
    var pairEnds = [];
    var prevValid = false;
    var prevCh = '';
    for (var i = 0, n = raw.length; i < n; i++) {
      var code = raw.charCodeAt(i);
      var ok = en ? (code >= 97 && code <= 122) : (code >= 0x0900 && code <= 0x097F);
      if (!ok) {
        prevValid = false;
        continue;
      }
      var ch = raw.charAt(i);
      if (!counts[ch]) {
        counts[ch] = 1;
        uniq.push(ch);
      } else {
        counts[ch]++;
      }
      if (prevValid) {
        pairs.push(prevCh + '\u0001' + ch);
        pairEnds.push(ch);
      }
      prevCh = ch;
      prevValid = true;
    }
    var unitLen = en ? (word.length + 1) : 0;
    cached = {
      uniq: uniq, counts: counts, pairs: pairs, pairEnds: pairEnds,
      len: word.length, unitLen: unitLen
    };
    wordMetaCache[ck] = cached;
    return cached;
  }

  function wordUnitLen(word, en) {
    var meta = getWordMeta(word, en);
    if (meta.unitLen > 0) return meta.unitLen;
    meta.unitLen = en ? (word.length + 1) : (NT.splitGraphemes(word).length + 1);
    return meta.unitLen;
  }

  function partitionAdaptivePools(words, ctx) {
    var en = isEnglish();
    var preset = en ? 'en' : currentDrillPreset();
    var focus = ctx.weakest || '';
    var strictAll = state.settings.mode === 'adaptive' && (en || preset === 'all');
    var partKey = state.settings.layout + ':' + state.settings.mode + ':' +
      preset + ':' + ctx.unlockedSig + ':' + focus + ':' + words.length;
    if (partitionPoolCache && partitionPoolCacheKey === partKey) return partitionPoolCache;

    if (!words._masks || words._maskStride !== (en ? 1 : 4)) {
      attachWordMasks(words, en);
    }
    var masks = words._masks;
    var n = words.length;

    var strictPool = [];
    var nearPool = [];
    var strictFocus = [];
    var nearFocus = [];
    var anyFocus = [];
    var otherPool = [];

    if (en) {
      var uMask = 0;
      var uList = ctx.unlockedList || [];
      for (var ui = 0; ui < uList.length; ui++) {
        var uc = uList[ui].charCodeAt(0);
        if (uc >= 97 && uc <= 122) uMask |= (1 << (uc - 97));
      }
      var invU = ~uMask;
      var fBit = 0;
      if (focus) {
        var fc = focus.charCodeAt(0);
        if (fc >= 97 && fc <= 122) fBit = 1 << (fc - 97);
      }
      for (var i = 0; i < n; i++) {
        var m = masks[i];
        if (m === 0) continue;
        var hasFocus = fBit !== 0 && (m & fBit) !== 0;
        if (!strictAll) {
          strictPool.push(words[i]);
          if (hasFocus) { strictFocus.push(words[i]); anyFocus.push(words[i]); }
          else otherPool.push(words[i]);
          continue;
        }
        var locked = m & invU;
        if (locked === 0) {
          strictPool.push(words[i]);
          if (hasFocus) strictFocus.push(words[i]);
          else otherPool.push(words[i]);
        } else if ((locked & (locked - 1)) === 0) {
          nearPool.push(words[i]);
          if (hasFocus) nearFocus.push(words[i]);
        }
        if (hasFocus) anyFocus.push(words[i]);
      }
    } else {
      var u0 = 0, u1 = 0, u2 = 0, u3 = 0;
      var uListN = ctx.unlockedList || [];
      for (var un = 0; un < uListN.length; un++) {
        var ucc = uListN[un].charCodeAt(0);
        if (ucc >= 0x0900 && ucc <= 0x097F) {
          var uidx = ucc - 0x0900;
          var ulane = uidx >>> 5;
          var ubit = 1 << (uidx & 31);
          if (ulane === 0) u0 |= ubit;
          else if (ulane === 1) u1 |= ubit;
          else if (ulane === 2) u2 |= ubit;
          else u3 |= ubit;
        }
      }
      var nu0 = ~u0, nu1 = ~u1, nu2 = ~u2, nu3 = ~u3;
      var fLane = -1, fBitN = 0;
      if (focus) {
        var fcc = focus.charCodeAt(0);
        if (fcc >= 0x0900 && fcc <= 0x097F) {
          var fidx = fcc - 0x0900;
          fLane = fidx >>> 5;
          fBitN = 1 << (fidx & 31);
        }
      }
      for (var k = 0; k < n; k++) {
        var off = k << 2;
        var m0 = masks[off], m1 = masks[off + 1], m2 = masks[off + 2], m3 = masks[off + 3];
        if ((m0 | m1 | m2 | m3) === 0) continue;
        var hasFocusN = fLane !== -1 && (masks[off + fLane] & fBitN) !== 0;
        if (!strictAll) {
          strictPool.push(words[k]);
          if (hasFocusN) { strictFocus.push(words[k]); anyFocus.push(words[k]); }
          else otherPool.push(words[k]);
          continue;
        }
        var l0 = m0 & nu0, l1 = m1 & nu1, l2 = m2 & nu2, l3 = m3 & nu3;
        if ((l0 | l1 | l2 | l3) === 0) {
          strictPool.push(words[k]);
          if (hasFocusN) strictFocus.push(words[k]);
          else otherPool.push(words[k]);
        } else {
          var nz = (l0 !== 0 ? 1 : 0) + (l1 !== 0 ? 1 : 0) + (l2 !== 0 ? 1 : 0) + (l3 !== 0 ? 1 : 0);
          if (nz === 1) {
            var v = l0 | l1 | l2 | l3;
            if ((v & (v - 1)) === 0) {
              nearPool.push(words[k]);
              if (hasFocusN) nearFocus.push(words[k]);
            }
          }
        }
        if (hasFocusN) anyFocus.push(words[k]);
      }
    }

    var pool = strictPool;
    if (strictAll && strictPool.length < 12) {
      pool = strictPool.length + nearPool.length >= 12
        ? strictPool.concat(nearPool)
        : words;
      otherPool = [];
      for (var j = 0; j < pool.length; j++) {
        var pw = pool[j];
        if (!focus || pw.indexOf(focus) === -1) otherPool.push(pw);
      }
    }

    /* Guarantee focus-key words exist even for rare Devanagari letters
       (औ, ओ, ऋ, ः, ॐ, ।) without flooding normal lessons with locked keys. */
    var focusPool = strictFocus;
    if (focus) {
      if (focusPool.length < 8 && nearFocus.length) {
        focusPool = strictFocus.concat(nearFocus);
      }
      if (focusPool.length < 4 && anyFocus.length) {
        focusPool = anyFocus;
      }
    }
    if (!otherPool.length) otherPool = pool;

    partitionPoolCache = {
      pool: pool,
      focusPool: focusPool,
      otherPool: otherPool
    };
    partitionPoolCacheKey = partKey;
    return partitionPoolCache;
  }

  function buildCumFromBase(list, baseWeights, recentSet, recentMult) {
    var n = list.length;
    var cum = new Array(n);
    var total = 0;
    var useRecent = recentSet && recentMult !== 1;
    for (var i = 0; i < n; i++) {
      var wt = baseWeights[i];
      if (useRecent && recentSet[list[i]]) wt *= recentMult;
      total += wt;
      cum[i] = total;
    }
    return { list: list, cum: cum, total: total };
  }

  function buildBaseWeights(list, ctx, isFocusSlot) {
    var n = list.length;
    var out = new Array(n);
    if (!n) return out;
    var en = isEnglish();
    var map = activeProgress();
    var bigrams = activeBigrams();
    var focus = ctx.weakest || '';
    var recentSet = ctx.recentSet || {};
    var unlocked = ctx.unlocked || {};
    var confMap = ctx.conf || {};
    var tiers = adaptiveTierMaps[en ? 'en' : 'ne'];
    var targetWpm = currentTargetWpm();
    var prefix = en ? 'e:' : 'n:';

    /* Hoist per-character and per-bigram bonuses out of the 10k-word loop
       (exact same math as per-word lookup, ~5x faster on cold/round rebuild). */
    var charBonus = Object.create(null);
    var cList = ctx.list || [];
    for (var ci = 0; ci < cList.length; ci++) {
      var ch = cList[ci];
      if (ch === focus) continue;
      if (recentSet[ch]) {
        var rc = confMap[ch] != null ? confMap[ch] : confidence(ch);
        var rWeak = 1 - Math.min(1, Math.max(0, rc));
        charBonus[ch] = 4 + rWeak * 4;
      } else if (unlocked[ch]) {
        var uc = confMap[ch] != null ? confMap[ch] : confidence(ch);
        var uWeak = 1 - Math.min(1, Math.max(0, uc));
        var cb = uWeak * uWeak * 3.5;
        var cst = map[ch];
        if (!cst || charHits(cst) === 0) cb += 2;
        else if (uc < 0.5) cb += 1.5;
        charBonus[ch] = cb;
      }
    }

    var bgKeys = Object.keys(bigrams);
    var hasBigrams = false;
    var bgBonus = Object.create(null);
    for (var bi = 0; bi < bgKeys.length; bi++) {
      var bk = bgKeys[bi];
      var entry = bigrams[bk];
      if (!entry) continue;
      var ewma = Number(entry.ewmaMs) || 0;
      var sepIdx = bk.indexOf('\u0001');
      var endCh = sepIdx !== -1 ? bk.slice(sepIdx + 1) : '';
      var mult = (focus && endCh === focus) ? 3.5 : 1.5;
      var bonus = 0;
      if (ewma > 0) {
        var bc = (60000 / (ewma * 5) / targetWpm) * (1 - charEwmaErr(entry));
        if (bc < 1) bonus += (1 - bc) * mult;
      } else {
        bonus += mult;
      }
      if (ewma > EWMA_INIT_MS) bonus += 0.35;
      if (bonus > 0) {
        bgBonus[bk] = bonus;
        hasBigrams = true;
      }
    }

    for (var i = 0; i < n; i++) {
      var word = list[i];
      var meta = wordMetaCache[prefix + word] || getWordMeta(word, en);
      var weight = 1;
      var lockedChars = 0;
      var uniq = meta.uniq;
      for (var u = 0; u < uniq.length; u++) {
        var key = uniq[u];
        if (key === focus) continue;
        var bVal = charBonus[key];
        if (bVal !== undefined) weight += bVal;
        else lockedChars++;
      }

      if (focus) {
        var fCount = meta.counts[focus] || 0;
        if (fCount >= 2) {
          weight *= Math.min(2.0, 1 + (fCount - 1) * 0.45);
        } else if (isFocusSlot == null && fCount === 1) {
          weight *= 4.5;
        }
      }
      if (lockedChars > 0) weight *= Math.pow(0.15, lockedChars);

      if (hasBigrams) {
        var pairs = meta.pairs;
        for (var p = 0; p < pairs.length; p++) {
          var pVal = bgBonus[pairs[p]];
          if (pVal !== undefined) weight += pVal;
        }
      }

      var tier = tiers ? tiers[word] : 0;
      if (tier === 0 || tier === undefined) weight *= 1.4;
      else if (tier === 2) weight *= 0.55;
      if ((meta.unitLen || meta.len + 1) <= 8) weight *= 1.15;
      if (meta.len >= 10) weight *= 0.65;
      if (meta.len >= 13) weight *= 0.65;
      out[i] = weight > 0.01 ? weight : 0.01;
    }
    return out;
  }

  function cappedFocusShare(ctx, focusPoolLen) {
    var share = focusTargetShare(ctx);
    /* Prevent absurd single-word repetition (e.g. "ॐ ॐ ॐ ॐ ॐ") when a rare
       Devanagari symbol only appears in 1-6 dictionary entries. */
    if (focusPoolLen <= 0) return 0;
    if (focusPoolLen === 1) return Math.min(share, 0.25);
    if (focusPoolLen <= 3) return Math.min(share, 0.45);
    if (focusPoolLen <= 6) return Math.min(share, 0.65);
    return share;
  }

  function sampleFromCum(cumObj) {
    var list = cumObj.list;
    if (!list.length) return '';
    if (!(cumObj.total > 0)) return list[(Math.random() * list.length) | 0];
    var r = Math.random() * cumObj.total;
    var lo = 0, hi = cumObj.cum.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >>> 1;
      if (cumObj.cum[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    return list[lo];
  }

  function getWeightedPool(words, ctx) {
    var en = isEnglish();
    var preset = en ? 'en' : currentDrillPreset();
    var pKey = state.settings.layout + ':' + state.settings.mode + ':' +
      preset + ':' + ctx.unlockedSig + ':' + (ctx.weakest || '') + ':' +
      (ctx.recentList ? ctx.recentList.join('') : '') + ':' +
      focusTierTag(ctx) + ':' + words.length;
    if (weightedPoolCache && weightedPoolCacheKey === pKey) return weightedPoolCache;

    var part = partitionAdaptivePools(words, ctx);
    var focusWeights = buildBaseWeights(part.focusPool, ctx, true);
    var otherWeights = buildBaseWeights(part.otherPool, ctx, false);
    var focusCum = buildCumFromBase(part.focusPool, focusWeights, null, 1);
    var otherCum = buildCumFromBase(part.otherPool, otherWeights, null, 1);
    weightedPoolCache = {
      pool: part.pool,
      focusPool: part.focusPool,
      otherPool: part.otherPool,
      focusWeights: focusWeights,
      otherWeights: otherWeights,
      focusCum: focusCum,
      otherCum: otherCum,
      focusShare: cappedFocusShare(ctx, part.focusPool.length)
    };
    weightedPoolCacheKey = pKey;
    return weightedPoolCache;
  }

  var recentPickedByLayout = {};

  function pickWord(avoid) {
    var words = activeWords();
    if (!words.length) return '';
    var layout = state.settings.layout;
    var recent = recentPickedByLayout[layout] || (recentPickedByLayout[layout] = []);
    var ctx = adaptiveContext();
    var wp = getWeightedPool(words, ctx);
    var useFocus = wp.focusPool.length > 0 && Math.random() < wp.focusShare;
    var bucket = useFocus ? wp.focusCum : wp.otherCum;
    if (!bucket.list.length) bucket = wp.focusCum.list.length ? wp.focusCum : wp.otherCum;
    if (!bucket.list.length) return '';

    var maxRecent = Math.min(8, Math.max(0, bucket.list.length - 1));
    var chosen = '';
    for (var attempt = 0; attempt < 14; attempt++) {
      var cand = sampleFromCum(bucket);
      if (cand !== avoid && (maxRecent === 0 || recent.indexOf(cand) === -1)) {
        chosen = cand;
        break;
      }
      if (!chosen && cand !== avoid) chosen = cand;
    }
    if (!chosen) chosen = sampleFromCum(bucket);
    recent.push(chosen);
    while (recent.length > 8) recent.shift();
    return chosen;
  }

  /* ------------------------------------------------------------- measuring */
  /* Widths are measured on a hidden DOM node, not on a canvas: canvas
     measureText can under-report shaped Devanagari and push a line past the
     column edge, which made long words wrap. Results are cached per word
     (the corpus repeats a lot) and the cache is dropped when the font size
     changes on resize. */

  var measureCtx = null;
  var measureNode = null;
  var measureBatchNode = null;
  var measureCache = {};
  var measureCacheCount = 0;
  var MEASURE_CACHE_LIMIT = 2500;
  var measureFontSynced = false;

  function syncMeasureFont() {
    if (!measureNode) {
      measureNode = document.createElement('span');
      measureNode.style.cssText = 'position:fixed;left:-9999px;top:0;' +
        'display:inline-block;white-space:pre;visibility:hidden;' +
        'pointer-events:none;contain:layout style;';
      document.body.appendChild(measureNode);
    }
    var cs = window.getComputedStyle(el.textWindow);
    measureNode.style.fontStyle = cs.fontStyle;
    measureNode.style.fontWeight = cs.fontWeight;
    measureNode.style.fontSize = cs.fontSize;
    measureNode.style.fontFamily = cs.fontFamily;
    measureNode.style.letterSpacing = cs.letterSpacing;
    if (measureBatchNode) {
      measureBatchNode.style.fontStyle = cs.fontStyle;
      measureBatchNode.style.fontWeight = cs.fontWeight;
      measureBatchNode.style.fontSize = cs.fontSize;
      measureBatchNode.style.fontFamily = cs.fontFamily;
      measureBatchNode.style.letterSpacing = cs.letterSpacing;
    }
    measureFontSynced = true;
    spaceWidthCached = 0;
  }

  /* Measure an array of words in ONE single DOM layout pass (eliminates
     per-word Write->Read layout thrashing for shaped Devanagari text). */
  function measureBatch(words) {
    if (!words || !words.length) return;
    if (isEnglish()) {
      for (var ei = 0; ei < words.length; ei++) {
        if (words[ei] && measureCache[words[ei]] == null) measure(words[ei]);
      }
      return;
    }
    var missing = [];
    var seen = Object.create(null);
    if (spaceWidthCached <= 0 && measureCache[' '] == null) {
      missing.push(' ');
      seen[' '] = true;
    }
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w || measureCache[w] != null || seen[w]) continue;
      seen[w] = true;
      missing.push(w);
    }
    if (!missing.length) return;
    if (missing.length === 1) {
      measure(missing[0]);
      return;
    }
    try {
      if (!measureNode || !measureFontSynced) syncMeasureFont();
      if (!measureBatchNode) {
        measureBatchNode = document.createElement('div');
        measureBatchNode.style.cssText = 'position:fixed;left:-9999px;top:0;' +
          'white-space:pre;visibility:hidden;pointer-events:none;contain:layout style;';
        measureBatchNode.style.fontStyle = measureNode.style.fontStyle;
        measureBatchNode.style.fontWeight = measureNode.style.fontWeight;
        measureBatchNode.style.fontSize = measureNode.style.fontSize;
        measureBatchNode.style.fontFamily = measureNode.style.fontFamily;
        measureBatchNode.style.letterSpacing = measureNode.style.letterSpacing;
        document.body.appendChild(measureBatchNode);
      }
      if (measureCacheCount + missing.length >= MEASURE_CACHE_LIMIT) {
        measureCache = {};
        measureCacheCount = 0;
      }
      var frag = document.createDocumentFragment();
      var spans = new Array(missing.length);
      for (var j = 0; j < missing.length; j++) {
        var sp = document.createElement('span');
        sp.style.display = 'inline-block';
        sp.textContent = missing[j];
        spans[j] = sp;
        frag.appendChild(sp);
      }
      measureBatchNode.textContent = '';
      measureBatchNode.appendChild(frag);
      /* Single forced layout for the entire batch of spans. */
      for (var k = 0; k < spans.length; k++) {
        var width = spans[k].getBoundingClientRect().width;
        if (width > 0) {
          measureCache[missing[k]] = width;
          measureCacheCount++;
          if (missing[k] === ' ') spaceWidthCached = width;
        }
      }
      measureBatchNode.textContent = '';
    } catch (e) {
      for (var f = 0; f < missing.length; f++) measure(missing[f]);
    }
  }

  var canvasFontCached = '';
  var spaceWidthCached = 0;

  function spaceWidth() {
    if (spaceWidthCached > 0) return spaceWidthCached;
    spaceWidthCached = measure(' ') || 6;
    return spaceWidthCached;
  }

  function measureWordAdd(word, hasPrev) {
    return (hasPrev ? spaceWidth() : 0) + measure(word);
  }

  function measure(text) {
    if (!text) return 0;
    if (measureCache[text] != null) return measureCache[text];

    var width = 0;
    /* English (Latin) needs no complex Devanagari shaping, so Canvas 2D
       measureText avoids synchronous DOM layout flushes completely. */
    if (isEnglish()) {
      if (!measureCtx) {
        try { measureCtx = document.createElement('canvas').getContext('2d'); }
        catch (e) { measureCtx = null; }
      }
      if (measureCtx) {
        try {
          if (!measureFontSynced || !canvasFontCached) {
            var csE = window.getComputedStyle(el.textWindow);
            canvasFontCached = csE.font || (csE.fontStyle + ' ' + csE.fontWeight + ' ' +
              csE.fontSize + ' ' + csE.fontFamily);
            measureFontSynced = true;
          }
          measureCtx.font = canvasFontCached;
          width = measureCtx.measureText(text).width;
        } catch (e) { width = 0; }
      }
    }

    if (!width) {
      try {
        if (!measureNode || !measureFontSynced) syncMeasureFont();
        measureNode.textContent = text;
        width = measureNode.getBoundingClientRect().width;
      } catch (e) { width = 0; }
    }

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

    if (measureCacheCount >= MEASURE_CACHE_LIMIT) {
      measureCache = {};
      measureCacheCount = 0;
    }
    measureCache[text] = width;
    measureCacheCount++;
    return width;
  }

  function clearMeasureCache() {
    measureCache = {};
    measureCacheCount = 0;
    measureFontSynced = false;
    canvasFontCached = '';
    spaceWidthCached = 0;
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
        var cl = makeCluster(grapheme, wordId);
        cl._norm = true;
        out.push(cl);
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

  var lastExamPool = null;
  var lastExamFirstPassage = '';

  function freshExamSource(replay) {
    if (replay && lastExamPool && lastExamPool.length) {
      examSource = { pool: lastExamPool.slice(), words: [] };
      return examSource;
    }
    var pool = examPool();
    /* Guarantee "New passage" starts with a different passage when >1 exist. */
    if (pool.length > 1 && lastExamFirstPassage && pool[0] === lastExamFirstPassage) {
      pool.push(pool.shift());
    }
    lastExamPool = pool.slice();
    lastExamFirstPassage = pool.length ? pool[0] : '';
    examSource = { pool: pool, words: [] };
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
    if (!examSource) freshExamSource();
    if (!examSource.words.length) {
      var seedW = nextExamWord();
      if (seedW) examSource.words.unshift(seedW);
    }
    if (!isEnglish() && examSource.words.length) {
      measureBatch(examSource.words.slice(0, 24));
    }

    while (width < budget && guard++ < 80) {
      var word = nextExamWord();
      if (!word) break;
      var add = measureWordAdd(word, words.length > 0);
      if (words.length && width + add > budget) {
        examSource.words.unshift(word); /* belongs on the next line */
        break;
      }
      words.push(word);
      width += add;
    }
    if (!words.length) words.push(nextExamWord() || (isEnglish() ? 'office' : 'नेपाल'));
    var examClusters = clustersFromWords(words);
    if (examClusters.length) examClusters.push(makeCluster(' '));
    return examClusters;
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
  function sanitizeCustom(raw, layoutOverride) {
    var layout = layoutOverride || state.settings.layout;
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

  function shuffleWordList(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function nextCustomWord() {
    if (!custom.words.length) return '';
    if (custom.index >= custom.words.length) {
      if (!custom.loop) return '';
      if (custom.shuffle && custom.rawWords.length > 1) {
        custom.words = shuffleWordList(custom.rawWords);
      }
      custom.index = 0;
    }
    return custom.words[custom.index++];
  }

  function makeCustomLine() {
    var budget = lineBudget();
    var words = [];
    var width = 0;
    var guard = 0;
    if (!isEnglish() && custom.words.length) {
      measureBatch(custom.words.slice(custom.index, custom.index + 24));
    }

    while (width < budget && guard++ < 120) {
      var word = nextCustomWord();
      if (!word) break;
      var add = measureWordAdd(word, words.length > 0);
      if (words.length && width + add > budget) {
        custom.index--; /* belongs on the next line */
        break;
      }
      words.push(word);
      width += add;
    }

    var clusters = clustersFromWords(words);
    if (clusters.length) {
      if (!custom.loop && custom.index >= custom.words.length) {
        clusters[clusters.length - 1].final = true;
      } else {
        /* Preserve the inter-word space at line breaks so pressing Space after
           the last word of a line cleanly advances to the next line. */
        clusters.push(makeCluster(' '));
      }
    }
    return clusters;
  }

  function makeLine() {
    if (isExam()) return makeExamLine();
    if (isCustom()) return makeCustomLine();
    if (isDefault()) return makeDefaultLine();

    var budget = lineBudget();
    var words = [];
    var width = 0;
    var last = session ? session.lastWord : '';
    var guard = 0;

    if (!isEnglish()) {
      var preBatch = [];
      var preLast = last;
      for (var pb = 0; pb < 14; pb++) {
        var pw = pickWord(preLast);
        if (!pw) break;
        preBatch.push(pw);
        preLast = pw;
      }
      if (preBatch.length) measureBatch(preBatch);
      for (var bi = 0; bi < preBatch.length; bi++) {
        var bw = preBatch[bi];
        var badd = measureWordAdd(bw, words.length > 0);
        if (words.length && width + badd > budget) break;
        words.push(bw);
        width += badd;
        last = bw;
      }
      if (width < budget && preBatch.length === 14) {
        while (width < budget && guard++ < 220) {
          var word2 = pickWord(last);
          var add2 = measureWordAdd(word2, words.length > 0);
          if (words.length && width + add2 > budget) break;
          words.push(word2);
          width += add2;
          last = word2;
        }
      }
    } else {
      while (width < budget && guard++ < 240) {
        var word = pickWord(last);
        var add = measureWordAdd(word, words.length > 0);
        if (words.length && width + add > budget) break;
        words.push(word);
        width += add;
        last = word;
      }
    }
    if (!words.length) words.push(pickWord(''));
    if (session) session.lastWord = words[words.length - 1];
    var adaptiveClusters = clustersFromWords(words);
    if (adaptiveClusters.length) adaptiveClusters.push(makeCluster(' '));
    return adaptiveClusters;
  }

  var passageHistory = { items: [], index: -1 };
  var recentRoundByLayout = {};
  var lastRoundEndByLayout = {};

  function pickRoundWords() {
    var wordsAll = activeWords();
    if (!wordsAll.length) return [];
    var ctx = adaptiveContext();
    var wp = getWeightedPool(wordsAll, ctx);
    var focusPool = wp.focusPool || [];
    var otherPool = wp.otherPool || wp.pool || [];
    if (!focusPool.length && !otherPool.length) return [];

    var layout = state.settings.layout;
    var en = isEnglish();
    var minWords = en ? 18 : 12;
    var maxWords = en ? 22 : 16;
    var targetWords = minWords + ((Math.random() * (maxWords - minWords + 1)) | 0);
    var minUnits = en ? 110 : 90;
    var maxUnits = en ? 140 : 120;

    var recentList = recentRoundByLayout[layout] || (recentRoundByLayout[layout] = []);
    var recentSet = {};
    for (var ri = 0; ri < recentList.length; ri++) {
      recentSet[recentList[ri]] = true;
    }

    /* Adaptive recency penalty: gentle on small rare-key pools so a key with
       only 10-20 words still hits full Keybr focus density every round. */
    var focusRecentMult = focusPool.length >= 40 ? 0.25 : (focusPool.length >= 20 ? 0.45 : 0.7);
    var otherRecentMult = otherPool.length >= 40 ? 0.25 : 0.5;

    var focusCum = focusPool.length
      ? buildCumFromBase(focusPool, wp.focusWeights, recentSet, focusRecentMult) : null;
    var otherCum = otherPool.length
      ? buildCumFromBase(otherPool, wp.otherWeights, recentSet, otherRecentMult) : null;

    var focusShare = focusCum ? wp.focusShare : 0;
    var focusQuota = focusCum ? Math.round(targetWords * focusShare) : 0;
    var otherQuota = targetWords - focusQuota;

    var words = [];
    var focusUsed = {};
    var focusUsedCount = 0;
    var otherUsed = {};
    var otherUsedCount = 0;
    var focusPicked = 0;
    var otherPicked = 0;
    var units = 0;
    var prev = lastRoundEndByLayout[layout] || (session ? session.lastWord : '');
    var guard = 0;

    function drawFromBucket(cumObj, usedMap, usedCount, allowRepeatWrap) {
      var list = cumObj.list;
      var n = list.length;
      if (!n) return { word: '', wrapped: false, idx: -1 };
      var wrapped = false;
      if (usedCount >= n) {
        if (allowRepeatWrap) {
          usedMap = {};
          usedCount = 0;
          wrapped = true;
        } else {
          return { word: '', wrapped: false, idx: -1 };
        }
      }
      var picked = '';
      for (var attempt = 0; attempt < 20; attempt++) {
        var cand = sampleFromCum(cumObj);
        if (!usedMap[cand] && cand !== prev) {
          picked = cand;
          break;
        }
      }
      if (!picked) {
        var bestW = -1;
        for (var i = 0; i < n; i++) {
          var w = list[i];
          if (usedMap[w] || w === prev) continue;
          var wDelta = i === 0 ? cumObj.cum[0] : (cumObj.cum[i] - cumObj.cum[i - 1]);
          if (wDelta > bestW) { bestW = wDelta; picked = w; }
        }
      }
      if (!picked) {
        /* Only happens when n === 1 (e.g. ॐ / ।) or last remaining word === prev. */
        if (n > 1) {
          for (var j = 0; j < n; j++) {
            if (list[j] !== prev) { picked = list[j]; break; }
          }
        }
        if (!picked) picked = list[0];
      }
      return { word: picked, wrapped: wrapped };
    }

    while (guard++ < 220) {
      if (words.length >= maxWords) break;
      if (words.length >= targetWords && units >= minUnits) break;
      if (words.length >= minWords && units >= maxUnits) break;

      var wantFocus = false;
      if (!focusCum) {
        wantFocus = false;
      } else if (!otherCum) {
        wantFocus = true;
      } else if (words.length < targetWords) {
        var remFocus = focusQuota - focusPicked;
        var remOther = otherQuota - otherPicked;
        var remTotal = targetWords - words.length;
        if (remFocus <= 0) wantFocus = false;
        else if (remOther <= 0) wantFocus = true;
        else wantFocus = Math.random() < (remFocus / remTotal);
      } else {
        wantFocus = Math.random() < focusShare;
      }

      var chosen = '';
      if (wantFocus && focusCum) {
        var resF = drawFromBucket(focusCum, focusUsed, focusUsedCount, true);
        if (resF.wrapped) { focusUsed = {}; focusUsedCount = 0; }
        chosen = resF.word;
        if (chosen) {
          if (!focusUsed[chosen]) { focusUsed[chosen] = true; focusUsedCount++; }
          focusPicked++;
        }
      } else if (otherCum) {
        var resO = drawFromBucket(otherCum, otherUsed, otherUsedCount, true);
        if (resO.wrapped) { otherUsed = {}; otherUsedCount = 0; }
        chosen = resO.word;
        if (chosen) {
          if (!otherUsed[chosen]) { otherUsed[chosen] = true; otherUsedCount++; }
          otherPicked++;
        }
      }
      if (!chosen) break;
      words.push(chosen);
      prev = chosen;
      units += wordUnitLen(chosen, en);
    }

    if (words.length) {
      lastRoundEndByLayout[layout] = words[words.length - 1];
      recentList = recentList.concat(words);
      if (recentList.length > 48) {
        recentList = recentList.slice(recentList.length - 48);
      }
      recentRoundByLayout[layout] = recentList;
    }
    return words;
  }

  var prefetchedRoundWords = null;
  var prefetchedRoundKey = '';
  var prefetchRoundTimer = 0;
  var prefetchRoundIdle = 0;

  function roundPrefetchKey() {
    var ctx = adaptiveContext();
    return state.settings.layout + ':' + currentDrillPreset() + ':' +
      ctx.unlockedSig + ':' + (ctx.weakest || '');
  }

  function scheduleRoundPrefetch(prompt) {
    if (!isFiniteRound()) return;
    if (prefetchRoundTimer) clearTimeout(prefetchRoundTimer);
    if (prefetchRoundIdle && window.cancelIdleCallback) {
      window.cancelIdleCallback(prefetchRoundIdle);
      prefetchRoundIdle = 0;
    }
    /* Never prefetch right in the middle of an active typing burst: run
       immediately on round finish (while the user reads round stats before
       pressing Enter), or after an idle pause when a new round starts. */
    var delay = prompt ? 0 : 1200;
    prefetchRoundTimer = setTimeout(function () {
      prefetchRoundTimer = 0;
      if (!isFiniteRound()) return;
      var work = function () {
        prefetchRoundIdle = 0;
        if (!isFiniteRound()) return;
        if (!prompt && session && session.lastActivity &&
            (performance.now() - session.lastActivity) < 900) {
          scheduleRoundPrefetch(false);
          return;
        }
        var key = roundPrefetchKey();
        if (prefetchedRoundWords && prefetchedRoundKey === key) return;
        var words = pickRoundWords();
        if (words && words.length) {
          /* Batch-measure all words in one single layout pass during idle time. */
          measureBatch(words);
          prefetchedRoundWords = words;
          prefetchedRoundKey = key;
        }
      };
      if (window.requestIdleCallback) {
        prefetchRoundIdle = window.requestIdleCallback(work, { timeout: prompt ? 200 : 1600 });
      } else {
        work();
      }
    }, delay);
  }

  /* One finite Adaptive round: fixed Keybr-like word count (18–22 English,
     12–16 Nepali) wrapped up to 3 budget-width lines so length is independent
     of window width. */
  function makeRoundLines(replayWords) {
    var budget = lineBudget();
    var words;
    if (Array.isArray(replayWords) && replayWords.length) {
      words = replayWords.slice();
    } else if (prefetchedRoundWords && prefetchedRoundKey === roundPrefetchKey()) {
      words = prefetchedRoundWords;
      prefetchedRoundWords = null;
      prefetchedRoundKey = '';
    } else {
      words = pickRoundWords();
    }
    if (words && words.length) measureBatch(words);
    if (session && words.length) session.lastWord = words[words.length - 1];

    var linesWords = [];
    var cur = [];
    var width = 0;
    words.forEach(function (word) {
      var add = measureWordAdd(word, cur.length > 0);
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
    linesWords = linesWords.slice(0, 3);
    session.roundWords = linesWords.reduce(function (all, lw) { return all.concat(lw); }, []);
    session.roundTotalWords = session.roundWords.length;
    return linesWords.map(function (lw, li) {
      var cls = clustersFromWords(lw);
      if (cls.length && li < linesWords.length - 1) cls.push(makeCluster(' '));
      return cls;
    });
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
  var lastRenderedActiveLine = -1;
  var lastRenderedClusterIndex = -1;

  function clusterClassName(cl, isCurrent) {
    var cls = 'g';
    if (cl.text === ' ') cls += ' space';
    if (cl.done) cls += ' done';
    if (cl.done && cl.hadError && !cl.error && !cl.skipped) {
      cls += ' had-error corrected-err';
    }
    if (cl.error) cls += ' error err';
    else if (cl.skipped) cls += ' skipped';
    if (cl.flashError && !cl.done) cls += ' flash-error';
    if (isCurrent) cls += ' current';
    return cls;
  }

  function patchClusterEl(cl, isCurrent) {
    if (!cl || !cl._el) return false;
    var spanCls = clusterClassName(cl, isCurrent);
    if (cl._el.className !== spanCls) cl._el.className = spanCls;
    return true;
  }

  /* Batch-measure every mounted cluster span once per line mount/resize using
     getBoundingClientRect relative to #textWindow (immune to filter:blur
     creating an offsetParent on unfocused .line elements), so moving the
     GPU-composited smooth caret during typing does zero layout reads. */
  function measureLineCoords(fromLineIdx, cachedWinRect) {
    if (!session || !session.lines || !el.textWindow) return;
    var winRect = cachedWinRect || el.textWindow.getBoundingClientRect();
    var lines = session.lines;
    var startLi = typeof fromLineIdx === 'number' ? fromLineIdx : 0;
    for (var li = startLi; li < lines.length; li++) {
      var line = lines[li];
      if (line._row) {
        line._rowY = line._row.getBoundingClientRect().top - winRect.top;
      }
      for (var ci = 0; ci < line.length; ci++) {
        var cl = line[ci];
        var span = cl._el;
        if (!span) continue;
        var r = span.getBoundingClientRect();
        cl._cx = r.left - winRect.left;
        cl._cy = r.top - winRect.top;
        cl._cw = Math.max(7, r.width);
        cl._ch = Math.max(16, r.height);
      }
    }
  }

  var caretAnim = {
    active: false,
    paintedStyle: '',
    lastH: -1,
    edges: null,
    instantRaf: 0,
    snapAt: 0
  };

  function ensureCaretEdges(caret) {
    if (caretAnim.edges) return caretAnim.edges;
    var names = ['sc-t', 'sc-b', 'sc-l', 'sc-r'];
    var edges = {};
    for (var i = 0; i < names.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'sc-edge ' + names[i];
      caret.appendChild(sp);
      edges[names[i]] = sp;
    }
    caretAnim.edges = edges;
    return edges;
  }

  function currentCaretStyle() {
    var s = state && state.settings && state.settings.caretStyle;
    if (s === 'line' || s === 'block' || s === 'outline' || s === 'off') return s;
    return 'underline';
  }

  function caretTargetFor(cl, style) {
    var fs = clampFontSize(state.settings.fontSize);
    var ch = cl._ch || Math.round(fs * 1.35);
    var cw = cl._cw || 12;
    if (style === 'line') {
      var lh = Math.round(Math.min(ch, fs * 1.16));
      return {
        x: cl._cx - 1,
        y: cl._cy + (ch - lh) * 0.5 + 1,
        w: 2.5,
        h: Math.max(14, lh)
      };
    }
    if (style === 'block' || style === 'outline') {
      return {
        x: cl._cx,
        y: cl._cy + 1,
        w: cw,
        h: Math.max(14, ch - 2)
      };
    }
    /* Default underline */
    return {
      x: cl._cx,
      y: cl._cy + ch - 2.5,
      w: cw,
      h: 2.5
    };
  }

  var caretIdleTimer = 0;
  var caretIdleUntil = 0;

  function checkCaretIdle() {
    var rem = caretIdleUntil - performance.now();
    if (rem > 10) {
      caretIdleTimer = setTimeout(checkCaretIdle, rem);
      return;
    }
    caretIdleTimer = 0;
    if (el.smoothCaret) el.smoothCaret.classList.remove('typing-active');
  }

  function markCaretTypingActive() {
    var caret = el.smoothCaret;
    if (!caret) return;
    caretIdleUntil = performance.now() + 550;
    if (!caret.classList.contains('typing-active')) caret.classList.add('typing-active');
    if (!caretIdleTimer) caretIdleTimer = setTimeout(checkCaretIdle, 560);
  }

  function paintCaretTarget(t, style) {
    var caret = el.smoothCaret;
    if (!caret) return;
    if (caretAnim.paintedStyle !== style) {
      caretAnim.paintedStyle = style;
      caretAnim.lastH = -1;
    }
    if (style === 'line') {
      var hPx = Math.round(t.h);
      if (caretAnim.lastH !== hPx) {
        caretAnim.lastH = hPx;
        caret.style.setProperty('--caret-h', hPx + 'px');
      }
      caret.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' +
        t.y.toFixed(2) + 'px,0)';
    } else if (style === 'block') {
      caret.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' +
        t.y.toFixed(2) + 'px,0) scale(' + (t.w / 100).toFixed(4) + ',' +
        (t.h / 100).toFixed(4) + ')';
    } else if (style === 'outline') {
      var edges = ensureCaretEdges(caret);
      var sx = (t.w / 100).toFixed(4);
      var sy = (t.h / 100).toFixed(4);
      caret.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' +
        t.y.toFixed(2) + 'px,0)';
      edges['sc-t'].style.transform = 'translate3d(0,0,0) scaleX(' + sx + ')';
      edges['sc-b'].style.transform = 'translate3d(0,' + (t.h - 1.5).toFixed(2) + 'px,0) scaleX(' + sx + ')';
      edges['sc-l'].style.transform = 'translate3d(0,0,0) scaleY(' + sy + ')';
      edges['sc-r'].style.transform = 'translate3d(' + (t.w - 1.5).toFixed(2) + 'px,0,0) scaleY(' + sy + ')';
    } else {
      caret.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' +
        t.y.toFixed(2) + 'px,0) scaleX(' + (t.w / 100).toFixed(4) + ')';
    }
  }

  var reducedMotionMql = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function updateSmoothCaret(instant) {
    var caret = el.smoothCaret;
    if (!caret) return;
    var style = currentCaretStyle();
    if (caret.dataset.style !== style) caret.dataset.style = style;
    if (style === 'off') {
      caret.classList.remove('visible', 'flash-error');
      return;
    }
    var cl = currentCluster();
    if (!cl || !cl._el) {
      caret.classList.remove('visible', 'flash-error');
      return;
    }
    if (cl._cx == null || cl._cw === 0) measureLineCoords();
    if (cl._cx == null) return;

    var t = caretTargetFor(cl, style);
    var reducedMotion = !!(reducedMotionMql && reducedMotionMql.matches);
    var snap = instant || !caretAnim.active || reducedMotion;

    if (snap) {
      caretAnim.active = true;
      caretAnim.snapAt = performance.now();
      caret.classList.add('instant');
      paintCaretTarget(t, style);
      if (caretAnim.instantRaf) cancelAnimationFrame(caretAnim.instantRaf);
      caretAnim.instantRaf = requestAnimationFrame(function () {
        caretAnim.instantRaf = 0;
        if (el.smoothCaret) el.smoothCaret.classList.remove('instant');
      });
    } else {
      if (caretAnim.instantRaf) {
        cancelAnimationFrame(caretAnim.instantRaf);
        caretAnim.instantRaf = 0;
        caret.classList.remove('instant');
      }
      paintCaretTarget(t, style);
      markCaretTypingActive();
    }
    if (!caret.classList.contains('visible')) caret.classList.add('visible');
  }

  var SCROLL_EASING = (window.CSS && CSS.supports &&
    CSS.supports('animation-timing-function', 'linear(0, 1)'))
    ? 'linear(0, 0.0340, 0.0962, 0.1768, 0.2722, 0.3804, 0.5000, 0.6652, 0.7951, 0.8912, 0.9554, 0.9903, 1)'
    : 'cubic-bezier(0.32, 0.12, 0.25, 1)';
  var SWAP_EASING = 'cubic-bezier(0.22, 0.85, 0.35, 1)';

  function renderLines() {
    var active = session.activeLine || 0;
    var ciNow = session.clusterIndex;
    var lines = session.lines;
    var isRound = !!(session && session.finiteRound);
    if (el.textWindow.classList.contains('round-mode') !== isRound) {
      el.textWindow.classList.toggle('round-mode', isRound);
    }

    /* Fast incremental path: when the same line arrays are already mounted,
       patch only the affected cluster(s) instead of walking every span. */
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
      var prevLineIdx = lastRenderedActiveLine;
      var prevClusterIdx = lastRenderedClusterIndex;
      if (prevLineIdx !== active) {
        for (var li = 0; li < lines.length; li++) {
          var rowCls = 'line ' + (li < active ? 'prev' : li === active ? 'current' : 'next');
          if (lines[li]._row.className !== rowCls) lines[li]._row.className = rowCls;
        }
      }

      /* O(1) hot path: single-cluster advance, flash-error, or 1-step backspace. */
      var sameLineSmallStep = prevLineIdx === active && prevClusterIdx >= 0 &&
        Math.abs(ciNow - prevClusterIdx) <= 1;
      var crossLineStep = prevLineIdx >= 0 && prevLineIdx !== active &&
        lines[prevLineIdx] && prevClusterIdx >= 0;

      if (sameLineSmallStep) {
        var curLine = lines[active];
        var ok1 = prevClusterIdx < curLine.length
          ? patchClusterEl(curLine[prevClusterIdx], prevClusterIdx === ciNow) : true;
        var ok2 = ciNow >= 0 && ciNow < curLine.length
          ? patchClusterEl(curLine[ciNow], true) : true;
        if (ok1 && ok2) {
          lastRenderedActiveLine = active;
          lastRenderedClusterIndex = ciNow;
          updateSmoothCaret(false);
          return;
        }
        canPatch = false;
      } else if (crossLineStep) {
        var oldLine = lines[prevLineIdx];
        var newLine = lines[active];
        var okOld = prevClusterIdx < oldLine.length
          ? patchClusterEl(oldLine[prevClusterIdx], false) : true;
        var okNew = newLine && ciNow >= 0 && ciNow < newLine.length
          ? patchClusterEl(newLine[ciNow], true) : true;
        if (okOld && okNew) {
          lastRenderedActiveLine = active;
          lastRenderedClusterIndex = ciNow;
          /* Glide smoothly down to the next line just like Monkeytype. */
          updateSmoothCaret(false);
          return;
        }
        canPatch = false;
      }

      if (canPatch) {
        for (var li2 = 0; li2 < lines.length; li2++) {
          var line2 = lines[li2];
          var rowCls2 = 'line ' + (li2 < active ? 'prev' : li2 === active ? 'current' : 'next');
          if (line2._row.className !== rowCls2) line2._row.className = rowCls2;
          for (var ci = 0; ci < line2.length; ci++) {
            if (!patchClusterEl(line2[ci], li2 === active && ci === ciNow)) {
              canPatch = false;
              break;
            }
          }
          if (!canPatch) break;
        }
      }
      if (canPatch) {
        lastRenderedActiveLine = active;
        lastRenderedClusterIndex = ciNow;
        updateSmoothCaret(false);
        return;
      }
    }

    /* Fast 1-line endless scroll path: when lines shifted up by one row,
       keep the two surviving .line nodes, append only the new bottom row,
       shift surviving cluster Y coordinates by row delta, and measure only the new row. */
    if (!canPatch && renderedLinesRef && renderedLinesRef.length === 3 && lines.length === 3 &&
        renderedLinesRef[1] === lines[0] && renderedLinesRef[2] === lines[1] &&
        lines[0]._row && lines[0]._row.parentNode === el.textWindow &&
        lines[1]._row && lines[1]._row.parentNode === el.textWindow &&
        lines[0]._rowY != null && lines[1]._rowY != null) {
      if (renderedLinesRef[0] && renderedLinesRef[0]._row &&
          renderedLinesRef[0]._row.parentNode === el.textWindow) {
        renderedLinesRef[0]._row.remove();
      }
      var scrollOk = true;
      for (var si = 0; si < 2; si++) {
        var sLine = lines[si];
        var sCls = 'line ' + (si < active ? 'prev' : si === active ? 'current' : 'next');
        if (sLine._row.className !== sCls) sLine._row.className = sCls;
        for (var sci = 0; sci < sLine.length; sci++) {
          if (!patchClusterEl(sLine[sci], si === active && sci === ciNow) ||
              sLine[sci]._cx == null) {
            scrollOk = false;
            break;
          }
        }
        if (!scrollOk) break;
      }
      if (scrollOk) {
        var newRow = document.createElement('div');
        newRow.className = 'line ' + (2 < active ? 'prev' : 2 === active ? 'current' : 'next');
        var newLine = lines[2];
        newLine._row = newRow;
        for (var nci = 0; nci < newLine.length; nci++) {
          var nCl = newLine[nci];
          var nSpan = document.createElement('span');
          nSpan.className = clusterClassName(nCl, 2 === active && nci === ciNow);
          nSpan.textContent = nCl.text;
          nCl._el = nSpan;
          nCl._cx = null;
          newRow.appendChild(nSpan);
        }
        var anchor = el.smoothCaret || el.activateOverlay || null;
        if (anchor && anchor.parentNode !== el.textWindow) anchor = null;
        el.textWindow.insertBefore(newRow, anchor);

        var wRect = el.textWindow.getBoundingClientRect();
        var shiftDy = 0;
        for (var syi = 0; syi < 2; syi++) {
          var syLine = lines[syi];
          var nextRowY = syLine._row.getBoundingClientRect().top - wRect.top;
          var dy = nextRowY - syLine._rowY;
          syLine._rowY = nextRowY;
          if (dy) {
            if (!shiftDy) shiftDy = dy;
            for (var k = 0; k < syLine.length; k++) syLine[k]._cy += dy;
          }
        }
        measureLineCoords(2, wRect);
        renderedLinesRef = lines.slice();
        lastRenderedActiveLine = active;
        lastRenderedClusterIndex = ciNow;
        /* Glide the caret smoothly horizontally (`transform`) while its
           individual `translate` tracks the vertical row slide in lockstep —
           both running 100% on the GPU compositor thread. */
        updateSmoothCaret(false);
        if (shiftDy < -2 && !(reducedMotionMql && reducedMotionMql.matches)) {
          var fromY = Math.round(-shiftDy * 10) / 10;
          var scrollOpts = { duration: 155, easing: SCROLL_EASING };
          var rowFrames = [
            { transform: 'translate3d(0,' + fromY + 'px,0)' },
            { transform: 'translate3d(0,0,0)' }
          ];
          for (var ai = 0; ai < lines.length; ai++) {
            var aRow = lines[ai]._row;
            if (!aRow || typeof aRow.animate !== 'function') continue;
            if (aRow._scrollAnim) {
              try { aRow._scrollAnim.cancel(); } catch (e) {}
            }
            aRow._scrollAnim = aRow.animate(rowFrames, scrollOpts);
          }
          if (el.smoothCaret && typeof el.smoothCaret.animate === 'function') {
            if (el.smoothCaret._scrollAnim) {
              try { el.smoothCaret._scrollAnim.cancel(); } catch (e) {}
            }
            el.smoothCaret._scrollAnim = el.smoothCaret.animate(
              [
                { translate: '0 ' + fromY + 'px' },
                { translate: '0 0px' }
              ],
              scrollOpts
            );
          }
        }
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
        span.className = clusterClassName(cl, li === active && ci === ciNow);
        span.textContent = cl.text;
        cl._el = span;
        cl._cx = null;
        row.appendChild(span);
      });
      frag.appendChild(row);
    });
    /* The smooth caret and activation overlay live inside the passage window,
       so they must survive every full re-render of the lines. */
    var caretNode = el.smoothCaret;
    var overlay = el.activateOverlay;
    el.textWindow.textContent = '';
    el.textWindow.appendChild(frag);
    if (caretNode) el.textWindow.appendChild(caretNode);
    if (overlay) el.textWindow.appendChild(overlay);
    renderedLinesRef = lines.slice();
    lastRenderedActiveLine = active;
    lastRenderedClusterIndex = ciNow;
    measureLineCoords();
    updateSmoothCaret(true);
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
  /* Group clusters into word segments plus any single trailing separator. */
  function wordChunks(clusters) {
    var chunks = [];
    var current = null;
    clusters.forEach(function (cl) {
      var isSpace = cl.text === ' ' && cl.wordId == null;
      if (isSpace) {
        if (current) {
          current.sep = cl;
          chunks.push(current);
          current = null;
        }
        return;
      }
      if (!current) current = { clusters: [], text: '', sep: null };
      current.clusters.push(cl);
      current.text += cl.text;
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

    var activeCl = line[session.clusterIndex] || null;
    var start = currentWordStart(line, session.clusterIndex);
    var gathered = line.slice(start);
    for (var i = active + 1; i < session.lines.length; i++) {
      var nextLine = session.lines[i];
      if (!nextLine || !nextLine.length) continue;
      if (gathered.length) {
        var prevCl = gathered[gathered.length - 1];
        var nextFirst = nextLine[0];
        var prevIsSpace = prevCl.text === ' ' && prevCl.wordId == null;
        var nextIsSpace = nextFirst.text === ' ' && nextFirst.wordId == null;
        /* Lines generated by clustersFromWords omit trailing spaces at line breaks,
           so insert a space separator between the last word of one line and the
           first word of the next before re-wrapping. */
        if (!prevIsSpace && !nextIsSpace) gathered.push(makeCluster(' '));
      }
      gathered = gathered.concat(nextLine);
    }

    var budget = lineBudget();
    var rebuilt = [];
    var cur = [];
    var width = 0;
    var pendingSep = null;
    var sepWidth = measure(' ');
    var chunks = wordChunks(gathered);
    if (!isEnglish() && chunks.length) {
      var chunkTexts = new Array(chunks.length);
      for (var ct = 0; ct < chunks.length; ct++) chunkTexts[ct] = chunks[ct].text;
      measureBatch(chunkTexts);
    }
    var chunkLineStart = [];

    for (var ci = 0; ci < chunks.length; ci++) {
      var chunk = chunks[ci];
      var addSep = (cur.length && pendingSep) ? sepWidth : 0;
      var wordW = measure(chunk.text);
      if (cur.length && width + addSep + wordW > budget) {
        /* Keep the trailing space at the end of the wrapped line so Space
           between lines stays valid after a resize/font reflow. */
        if (pendingSep) cur.push(pendingSep);
        rebuilt.push(cur);
        cur = [];
        width = 0;
        pendingSep = null;
        addSep = 0;
      }
      if (!cur.length) chunkLineStart.push({ lineIdx: rebuilt.length, chunkIdx: ci });
      if (pendingSep && cur.length) {
        cur.push(pendingSep);
        width += addSep;
      }
      cur = cur.concat(chunk.clusters);
      width += wordW;
      pendingSep = chunk.sep;
    }
    if (cur.length) rebuilt.push(cur);

    /* A larger font can turn three lines into five or six. Only the first
       three are ever visible, so keep exactly the room that is left and let
       the rest be regenerated: dropped clusters are still untyped. A finite
       round keeps its two-line shape instead of growing a lookahead line. */
    var finite = !!session.finiteRound;
    var room = Math.max(1, (finite ? 2 : 3) - active);
    if (rebuilt.length > room) {
      if (isExam() && !finite && typeof examSource === 'object' && examSource &&
          Array.isArray(examSource.words)) {
        var dropFromChunk = chunks.length;
        for (var ri = 0; ri < chunkLineStart.length; ri++) {
          if (chunkLineStart[ri].lineIdx >= room) {
            dropFromChunk = chunkLineStart[ri].chunkIdx;
            break;
          }
        }
        var pushed = [];
        for (var di = dropFromChunk; di < chunks.length; di++) {
          if (chunks[di].text) pushed.push(chunks[di].text);
        }
        if (pushed.length) examSource.words = pushed.concat(examSource.words);
      }
      rebuilt = rebuilt.slice(0, room);
    }

    session.lines = session.lines.slice(0, active).concat(rebuilt);
    if (finite) {
      while (session.lines.length < 2) session.lines.push(makeLine());
      session.roundTotalWords = countLineWords(session.lines);
    } else {
      while (session.lines.length < 3) session.lines.push(makeLine());
    }

    var relocated = false;
    if (activeCl) {
      for (var li = active; li < session.lines.length && !relocated; li++) {
        var idxFound = session.lines[li].indexOf(activeCl);
        if (idxFound !== -1) {
          session.activeLine = li;
          session.clusterIndex = idxFound;
          relocated = true;
        }
      }
    }
    if (!relocated) {
      session.clusterIndex = Math.max(0, Math.min(session.lines[active].length - 1,
        session.clusterIndex - start));
    }

    renderLines();
    updateHints();
  }

  /* The code point the next keystroke completes. Shown as a live tile in the
     metadata block with a quiet status hint, and mirrored by the outlined tile
     in the All-keys strip and the ringed key on the keyboard. */
  var lastCurrentKeySig = '';

  function updateCurrentKey() {
    if (!el.currentKeyTile) return;
    var ctx = adaptiveContext();
    var progCh = ctx.weakest || '';
    var st = progCh ? activeProgress()[progCh] : null;
    var c = progCh ? confidenceFor(st) : 0;
    var cPct = Math.round(Math.max(0, Math.min(1, c)) * 100);
    var hits = charHits(st);
    var cl = currentCluster();
    var glyph = '';
    if (state.settings.mode === 'adaptive' && progCh) {
      glyph = isEnglish() ? progCh.toUpperCase() : progCh;
    } else if (cl) {
      glyph = cl.text === ' ' ? '·' : activeChar();
    }
    var isAdaptive = state.settings.mode === 'adaptive';
    var uList = ctx.unlockedList || [];
    var mTotal = uList.length;
    var nReady = typeof ctx.readyCount === 'number' ? ctx.readyCount : 0;
    var targetWpm = currentTargetWpm();
    var sig = state.settings.mode + '|' + progCh + '|' + glyph + '|' + cPct + '|' +
      (hits > 0 ? 1 : 0) + '|' + nReady + '/' + mTotal + '|' + targetWpm;
    if (sig === lastCurrentKeySig) return;
    lastCurrentKeySig = sig;

    if (isAdaptive && progCh) {
      el.currentKeyTile.title = glyph + ' · ' + Math.round(c * 100) + '% of ' + targetWpm + ' wpm';
    } else if (cl) {
      el.currentKeyTile.title = cl.text;
    } else {
      el.currentKeyTile.title = '';
    }
    el.currentKeyTile.textContent = glyph || '·';
    el.currentKeyTile.classList.toggle('empty', !glyph);
    if (isAdaptive && progCh && hits > 0) {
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
      else if (isDefault()) hint = 'Classic';
      else if (isAdaptive && progCh) hint = hits > 0 ? cPct + '%' : 'New key';
      el.currentHint.textContent = hint;
    }

    /* Progress towards mastery for the weakest unlocked (current) key (adaptive only). */
    if (el.currentProgress) el.currentProgress.hidden = !isAdaptive;
    if (el.currentProgressFill && isAdaptive) {
      var lvl = progCh ? charLevel(progCh).cls : 'locked';
      el.currentProgressFill.style.transform = 'scaleX(' + (cPct / 100).toFixed(4) + ')';
      el.currentProgressFill.className = 'current-progress-fill' +
        (lvl === 'locked' ? '' : ' ' + lvl);
      if (el.currentProgress) {
        el.currentProgress.title = progCh
          ? progCh + ' · ' + Math.round(c * 100) + '% of ' + targetWpm +
            ' wpm · ' + Math.round(keyWpmFor(st)) + ' wpm'
          : '';
      }
    }
    if (el.currentReady) {
      el.currentReady.hidden = !isAdaptive;
      if (isAdaptive) {
        var allDone = mTotal >= ctx.list.length && nReady >= mTotal;
        el.currentReady.textContent = allDone
          ? 'All keys unlocked'
          : (nReady + ' / ' + mTotal + ' ready');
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
    if (!cluster || cluster.text === ' ') return;
    invalidateAdaptive(true);
    var step = delta === -1 ? -1 : 1;
    var norm = cluster._norm ? cluster.text : NT.normalize(cluster.text);
    if (!norm) return;
    var en = isEnglish();
    var seen = null;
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
    var nLen = norm.length;
    for (var ni = 0; ni < nLen; ni++) {
      var ch = norm.charAt(ni);
      var code = ch.charCodeAt(0);
      if (code >= 0xD800 && code <= 0xDBFF && ni + 1 < nLen) {
        ch += norm.charAt(++ni);
      }
      if (en) {
        if (code >= 65 && code <= 90) ch = ch.toLowerCase();
        else if (!(code >= 97 && code <= 122)) continue;
      } else if (code < 0x0900 || code > 0x097F) {
        continue;
      }
      if (nLen > 1) {
        if (!seen) seen = {};
        if (seen[ch]) continue;
        seen[ch] = true;
      }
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
          var bKeys = Object.keys(cluster._bigPrev);
          for (var bi = 0; bi < bKeys.length; bi++) {
            var bk2 = bKeys[bi];
            var bs = cluster._bigPrev[bk2];
            if (bs.exists) bigrams[bk2] = bs.value; else delete bigrams[bk2];
          }
          cluster._bigPrev = {};
        }
        if (session && cluster._prevRecordChar != null) {
          session.lastRecordChar = cluster._prevRecordChar;
        }
      }
      if (ok) st.h = Math.max(0, st.h + step);
      else st.m = Math.max(0, st.m + step);
    }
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
  function handleWrong(cl, typedOut) {
    recordConfusion(cl, typedOut);
    countKey(false, cl);
    cl.hadError = true;
    if (isFlowTyping()) {
      failCluster(cl);
    } else {
      cl.flashError = true;
      renderLines();
      updateHints();
      scheduleMetricsUpdate();
    }
    playSound('error');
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
    playSound('error');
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
    if (isExam() && exam.started && !exam.ended && performance.now() >= exam.deadline) {
      finishExam();
      return;
    }
    if (isCustom() && custom.finished) return;
    if (isCustom() && customTimeSeconds() > 0 && custom.started && !custom.finished &&
        performance.now() >= custom.deadline) {
      finishCustom();
      return;
    }
    if (isDefault() && defaultTest.finished) return;
    if (isDefault() && defaultTimeSeconds() > 0 && defaultTest.started && !defaultTest.finished &&
        performance.now() >= defaultTest.deadline) {
      finishDefault();
      return;
    }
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
      playSound('back');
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
      playSound('back');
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
      playSound('back');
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
    scheduleMetricsUpdate();
    refreshStripSoon();
    scheduleSave();
    playSound('back');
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
        if (state.settings.mode === 'adaptive' &&
            (isEnglish() || currentDrillPreset() === 'all')) {
          endlessLinesCompleted++;
          maybeUnlock();
        }
      }
    }
    renderLines();
    updateHints();
    scheduleMetricsUpdate();
    refreshStripSoon();
    scheduleSave();
  }

  var roundToastTimer = 0;
  var endlessLinesCompleted = 0;
  var newKeyHighlight = null;
  var newKeyHighlightRoundPending = false;

  function clearNewKeyHighlight() {
    newKeyHighlight = null;
    newKeyHighlightRoundPending = false;
    if (el.charStrip) {
      Array.prototype.forEach.call(
        el.charStrip.querySelectorAll('.char.new-key'),
        function (c) { c.classList.remove('new-key'); }
      );
    }
    if (el.keyboard) {
      Array.prototype.forEach.call(
        el.keyboard.querySelectorAll('.key.new-key'),
        function (k) { k.classList.remove('new-key'); }
      );
    }
    if (el.roundUnlockMsg && !el.roundUnlockMsg.hidden) {
      hideRoundToast();
    } else {
      clearTimeout(roundToastTimer);
    }
  }

  function applyNewKeyKeyboardHighlight() {
    if (!el.keyboard) return;
    Array.prototype.forEach.call(
      el.keyboard.querySelectorAll('.key.new-key'),
      function (k) { k.classList.remove('new-key'); }
    );
    if (!newKeyHighlight) return;
    var loc = isEnglish()
      ? NT.bestEnglishKeyFor(newKeyHighlight)
      : (isTraditional() ? NT.bestTradKeyFor(newKeyHighlight) : NT.bestRomanKeyFor(newKeyHighlight));
    if (loc && loc.code && keyEls[loc.code]) {
      keyEls[loc.code].classList.add('new-key');
      if (loc.shift) {
        if (keyEls.ShiftLeft) keyEls.ShiftLeft.classList.add('new-key');
        if (keyEls.ShiftRight) keyEls.ShiftRight.classList.add('new-key');
      }
    }
  }

  function showNewKeyToast(ch) {
    if (!el.roundToast) return;
    var label = isEnglish() ? ch.toUpperCase() : ch;
    if (el.roundUnlockMsg) {
      el.roundUnlockMsg.textContent = 'New key unlocked: ' + label;
      el.roundUnlockMsg.hidden = false;
    }
    if (el.roundToastStats) el.roundToastStats.hidden = true;
    el.roundToast.hidden = false;
    clearTimeout(roundToastTimer);
    roundToastTimer = setTimeout(hideRoundToast, 4200);
  }

  function maybeUnlock() {
    if (state.settings.mode !== 'adaptive') return false;
    if (!isEnglish() && currentDrillPreset() !== 'all') return false;
    var layout = state.settings.layout;
    var list = orderForLayout(layout);
    var u = layoutUnlock(layout);
    if (u.n >= list.length) return false;
    var uList = unlockedKeysList(layout);
    for (var i = 0; i < uList.length; i++) {
      if (!isMastered(uList[i])) return false;
    }
    u.n++;
    var ch = list[u.n - 1];
    u.last = { ch: ch, at: Date.now() };
    var exIdx = u.extra.indexOf(ch);
    if (exIdx !== -1) u.extra.splice(exIdx, 1);
    invalidateAdaptive();
    newKeyHighlight = ch;
    newKeyHighlightRoundPending = true;
    refreshStrip();
    applyNewKeyKeyboardHighlight();
    showNewKeyToast(ch);
    scheduleSave();
    return true;
  }

  function hideRoundToast() {
    clearTimeout(roundToastTimer);
    if (el.roundToast) el.roundToast.hidden = true;
    if (el.roundNextHint) el.roundNextHint.hidden = true;
  }

  function showRoundToast(s, sticky) {
    if (!el.roundToast) return;
    if (el.roundUnlockMsg && !sticky) el.roundUnlockMsg.hidden = true;
    if (el.roundToastStats) el.roundToastStats.hidden = false;
    if (el.roundWpm) el.roundWpm.textContent = String(Math.round(s.wpm));
    if (el.roundAcc) el.roundAcc.textContent = String(Math.round(s.acc * 100));
    if (el.roundScore) el.roundScore.textContent = String(s.score);
    if (el.roundConsistency) {
      el.roundConsistency.textContent = String(Math.round(s.consistency || 100));
    }
    if (el.roundNextHint) el.roundNextHint.hidden = !sticky;
    el.roundToast.hidden = false;
    clearTimeout(roundToastTimer);
    if (!sticky) roundToastTimer = setTimeout(hideRoundToast, 4000);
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

  function clearRoundFocus() {
    if (!el.roundFocus) return;
    el.roundFocus.hidden = true;
    el.roundFocus.textContent = '';
  }

  function showRoundFocus() {
    if (!el.roundFocus) return;
    var items = roundFocusItems();
    if (!items.length) {
      clearRoundFocus();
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
  /* Keep the last finished round's metrics on screen (Keybr-style) until
     the learner has typed > 1.5s into the next round, so Speed / Accuracy /
     Consistency / Score never flash back to 0 / 100% between phrases. */
  var lastRoundMetrics = null;
  var awaitingRoundEnter = false;

  function setAwaitingRoundEnter(waiting) {
    awaitingRoundEnter = !!waiting;
    if (el.typingArea) el.typingArea.classList.toggle('round-complete', awaitingRoundEnter);
    if (el.roundNextHint) el.roundNextHint.hidden = !awaitingRoundEnter;
  }

  function startNextRoundAfterEnter() {
    if (!awaitingRoundEnter) return;
    /* Focus before dropping round-complete so #textWindow never flashes
       filter: blur(4px) during the newText() swap. */
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    if (el.textWindow) el.textWindow.classList.add('focused');
    if (el.typingArea) el.typingArea.classList.remove('unfocused');
    if (el.activateOverlay) el.activateOverlay.classList.add('hide');
    setAwaitingRoundEnter(false);
    hideRoundToast();
    if (passageHistory.index >= 0 && passageHistory.index < passageHistory.items.length - 1) {
      passageHistory.index++;
      newText({ words: passageHistory.items[passageHistory.index] });
    } else {
      newText();
    }
  }

  function finishRound() {
    if (!session || !session.finiteRound) return;
    var s = liveStats();
    if (s.keys > 0) {
      lastRoundMetrics = {
        wpm: s.wpm,
        acc: s.acc,
        consistency: s.consistency,
        score: s.score,
        keys: s.keys,
        correctKeys: session.correctKeys || 0
      };
    }
    if (s.ms > 5000 && s.keys >= 10) {
      if (s.wpm > state.best.wpm) state.best.wpm = s.wpm;
      if (s.acc > state.best.accuracy) state.best.accuracy = s.acc;
      if (s.score > state.best.score) state.best.score = s.score;
    }
    if (s.ms >= 1500 && s.keys >= 5) {
      var grossWpm = s.ms > 0 ? (s.keys / 5) / (s.ms / 60000) : 0;
      pushHistory({
        t: Date.now(),
        m: 'a',
        l: layoutCode(state.settings.layout),
        d: s.ms / 1000,
        w: s.wpm,
        g: grossWpm,
        a: s.acc * 100,
        c: s.keys,
        e: session.wrongKeys || 0,
        x: 0
      });
    }
    /* Keep the finished round crisp & visible (no newText() swap, no blur!)
       so every hit/mistake, updated confidence tile, daily goal, Focus next
       pill, and round summary stay readable until Enter starts the next round. */
    renderLines();
    clearNewKeyHighlight();
    var unlockedNew = maybeUnlock();
    setAwaitingRoundEnter(true);
    updateMetrics();
    updateCurrentKey();
    refreshStrip();
    showRoundFocus();
    if (unlockedNew) {
      if (el.roundToastStats) el.roundToastStats.hidden = false;
      if (el.roundWpm) el.roundWpm.textContent = String(Math.round(s.wpm));
      if (el.roundAcc) el.roundAcc.textContent = String(Math.round(s.acc * 100));
      if (el.roundScore) el.roundScore.textContent = String(s.score);
      if (el.roundConsistency) {
        el.roundConsistency.textContent = String(Math.round(s.consistency || 100));
      }
      if (el.roundNextHint) el.roundNextHint.hidden = false;
      clearTimeout(roundToastTimer);
      if (el.roundToast) el.roundToast.hidden = false;
    } else {
      showRoundToast(s, true);
    }
    scheduleRoundPrefetch(true);
    scheduleSave();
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
    (state.history || []).forEach(function (h) { hist += (Number(h.d) || 0) / 60; });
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
      var w = Number(h.w != null ? h.w : h.wpm) || 0;
      if (w > top) top = w;
    });
    return top;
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

  /* History-only derived helpers (no extra storage). */
  function dayKey(t) {
    return todayKey(new Date(Number(t) || Date.now()));
  }

  function minutesPerDay() {
    var map = {};
    (state.history || []).forEach(function (h) {
      if (!h || !(Number(h.t) > 0)) return;
      var k = dayKey(h.t);
      map[k] = (map[k] || 0) + (Number(h.d) || 0) / 60;
    });
    return map;
  }

  function streakDays() {
    var mins = minutesPerDay();
    var streak = 0;
    var d = new Date();
    if (!(mins[todayKey(d)] > 0)) d.setDate(d.getDate() - 1);
    while ((mins[todayKey(d)] > 0) && streak <= 3660) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  var lastEndlessHistoryAt = 0;

  function pushHistory(entry) {
    if (!entry || typeof entry !== 'object') return;
    var clean = sanitizeHistoryEntry(entry);
    if (!clean || clean.d < 5) return;
    if (!Array.isArray(state.history)) state.history = [];
    state.history.push(clean);
    if (state.history.length > 500) state.history = state.history.slice(-500);
    if (el.profilePop && !el.profilePop.hidden) renderProfileHistory();
    scheduleSave();
  }

  var lastAccStatusSig = '';

  /* Keybr-style accuracy streaks: tracks consecutive completed lessons for the
     active layout meeting 100%, 98%, or 95% accuracy thresholds. */
  function updateAccuracyStatus() {
    if (!el.accuracyStatus) return;
    var hist = state.history || [];
    var lCode = layoutCode(state.settings.layout);
    var lastEntry = hist.length ? hist[hist.length - 1] : null;
    var sig = hist.length + '|' + lCode + '|' + (lastEntry ? (lastEntry.t || 0) : 0);
    if (sig === lastAccStatusSig) return;
    lastAccStatusSig = sig;

    var s100 = 0, s98 = 0, s95 = 0;
    var open100 = true, open98 = true, open95 = true;
    for (var i = hist.length - 1; i >= 0; i--) {
      var h = hist[i];
      if (!h) continue;
      if (h.l && h.l !== lCode) continue;
      var acc = Number(h.a != null ? h.a : h.acc);
      if (!isFinite(acc)) continue;
      if (open100 && (acc >= 99.95 || h.e === 0)) s100++;
      else open100 = false;
      if (open98 && acc >= 98) s98++;
      else open98 = false;
      if (open95 && acc >= 95) s95++;
      else open95 = false;
      if (!open100 && !open98 && !open95) break;
    }

    var tier = 0, count = 0;
    if (s100 > 0) { tier = 100; count = s100; }
    else if (s98 > 0) { tier = 98; count = s98; }
    else if (s95 > 0) { tier = 95; count = s95; }

    el.accuracyStatus.classList.remove('watch');
    if (count > 0) {
      el.accuracyStatus.textContent = count === 1
        ? 'One lesson with ' + tier + '% accuracy.'
        : count + ' lessons in a row with ' + tier + '% accuracy.';
      el.accuracyStatus.classList.add('streak');
    } else {
      el.accuracyStatus.textContent = 'No accuracy streaks.';
      el.accuracyStatus.classList.remove('streak');
    }
  }

  var lastDailyGoalSig = '';

  function updateDailyGoalUI() {
    if (!el.dailyGoalText && !el.dailyGoalFill) return;
    var goal = dailyGoalMinutes();
    var mins = (state.daily && state.daily[todayKey()]) || 0;
    var text = formatMinutes(mins) + ' / ' + goal + ' minutes';
    var pct = Math.round(Math.max(0, Math.min(100, (mins / goal) * 100)) * 2) / 2;
    var sig = text + '|' + pct;
    if (sig === lastDailyGoalSig) return;
    lastDailyGoalSig = sig;
    if (el.dailyGoalFill) {
      el.dailyGoalFill.style.transform = 'scaleX(' + (pct / 100).toFixed(4) + ')';
    }
    if (el.dailyGoalText) {
      el.dailyGoalText.textContent = text;
    }
  }

  var lastInsightsCacheKey = '';
  var cachedInsightsBase = null;

  function updateInlineInsights(s) {
    var hist = state.history || [];
    var lCode = layoutCode(state.settings.layout);
    var cacheKey = hist.length + '|' + lCode + '|' + (state.best ? Math.round(state.best.wpm || 0) : 0);
    if (cacheKey !== lastInsightsCacheKey || !cachedInsightsBase) {
      lastInsightsCacheKey = cacheKey;
      var lastHist = hist.length
        ? Number(hist[hist.length - 1].w != null ? hist[hist.length - 1].w : hist[hist.length - 1].wpm)
        : null;
      var roundsForLayout = 0;
      for (var i = 0; i < hist.length; i++) {
        if (hist[i] && hist[i].m === 'a' && hist[i].l === lCode) roundsForLayout++;
      }
      var mins = roundsForLayout >= 5 ? totalPracticeMinutes() : 0;
      var rate = (roundsForLayout >= 5 && mins > 0) ? Math.round(masteredCount() / mins) : null;
      cachedInsightsBase = {
        lastHist: lastHist,
        top: allTimeTopSpeed(),
        roundsForLayout: roundsForLayout,
        rate: rate
      };
    }

    if (el.lastSpeedValue) {
      var last = cachedInsightsBase.lastHist != null
        ? cachedInsightsBase.lastHist
        : (s ? s.wpm : 0);
      var lastStr = String(Math.round(Number(last) || 0));
      if (el.lastSpeedValue.textContent !== lastStr) el.lastSpeedValue.textContent = lastStr;
    }
    if (el.topSpeedValue) {
      var top = cachedInsightsBase.top;
      if (s && Number(s.wpm) > top) top = Number(s.wpm);
      var topStr = String(Math.round(top));
      if (el.topSpeedValue.textContent !== topStr) el.topSpeedValue.textContent = topStr;
    }
    if (el.learningRateValue) {
      if (cachedInsightsBase.roundsForLayout < 5) {
        if (el.learningRateValue.textContent !== 'Uncertain') {
          el.learningRateValue.textContent = 'Uncertain';
        }
        if (el.learningRateUnit && !el.learningRateUnit.hidden) el.learningRateUnit.hidden = true;
      } else {
        var rateStr = String(cachedInsightsBase.rate || 0);
        if (el.learningRateValue.textContent !== rateStr) el.learningRateValue.textContent = rateStr;
        if (el.learningRateUnit && el.learningRateUnit.hidden) el.learningRateUnit.hidden = false;
      }
    }
  }

  /* Active-time accumulator (called from the metrics tick): only counts
     while the learner is actually typing, never while idle with the tab
     open, and buckets minutes by local calendar date. */
  var lastPracticeTick = 0;
  var lastPracticeSaveAt = 0;
  function accumulatePracticeTime() {
    var now = performance.now();
    if (lastPracticeTick && session && session.started && session.lastActivity &&
        now - session.lastActivity < 3000 && !(isExam() && exam.ended)) {
      var mins = (now - lastPracticeTick) / 60000;
      if (mins > 0 && mins < 0.05) {
        if (!state.daily || typeof state.daily !== 'object') state.daily = {};
        var k = todayKey();
        state.daily[k] = Math.min(1440, (Number(state.daily[k]) || 0) + mins);
        if (now - lastPracticeSaveAt > 5000) {
          lastPracticeSaveAt = now;
          scheduleSave();
        }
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
    if (isCustom() && customTimeSeconds() > 0) {
      if (!custom.started) return 0;
      return Math.min(customTimeSeconds() * 1000,
        Math.max(0, performance.now() - custom.startTime));
    }
    if (isDefault() && defaultTimeSeconds() > 0) {
      if (!defaultTest.started) return 0;
      return Math.min(defaultTimeSeconds() * 1000,
        Math.max(0, performance.now() - defaultTest.startTime));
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

  var metricsQueued = false;
  var frameUiRaf = 0;

  /* Decouple typing/caret feedback (frame 0) from metrics & tile strip DOM
     updates (throttled ~220ms trailing, Monkeytype/Keybr style) so rapid
     typing never runs stats/strip recalc + paint on every single keystroke. */
  var frameUiTimer = 0;
  var FRAME_UI_THROTTLE_MS = 220;

  function flushFrameUI() {
    frameUiRaf = 0;
    var runMetrics = metricsQueued;
    var runStrip = stripQueued;
    metricsQueued = false;
    stripQueued = false;
    if (runMetrics) updateMetrics();
    if (runStrip && !isDefault()) {
      updateCurrentKey();
      refreshStrip();
    }
  }

  function scheduleFrameUI() {
    if (frameUiTimer || frameUiRaf) return;
    frameUiTimer = setTimeout(function () {
      frameUiTimer = 0;
      if (!frameUiRaf) frameUiRaf = requestAnimationFrame(flushFrameUI);
    }, FRAME_UI_THROTTLE_MS);
  }

  function scheduleMetricsUpdate() {
    metricsQueued = true;
    scheduleFrameUI();
  }

  var lastMetricsPaintAt = 0;

  function syncAccStatTitle() {
    if (!el.accStat || !session) return;
    var examMode = isExam();
    var s = liveStats();
    var useLast = !examMode && lastRoundMetrics && (!session.started || s.ms <= 1500);
    var accTitle = useLast
      ? (lastRoundMetrics.correctKeys + '/' + lastRoundMetrics.keys + ' keys (last round)')
      : s.keys
        ? (session.correctKeys + '/' + s.keys + ' keys')
        : 'this session';
    if (el.accStat.title !== accTitle) el.accStat.title = accTitle;
  }

  function updateMetrics() {
    if (!session) return;
    if (isPaper()) {
      updatePaperLiveMetrics();
      updateDailyGoalUI();
      return;
    }
    lastMetricsPaintAt = performance.now();
    var examMode = isExam();
    var s = liveStats();
    var useLast = !examMode && lastRoundMetrics && (!session.started || s.ms <= 1500);
    var dispWpm = useLast ? lastRoundMetrics.wpm : s.wpm;
    var dispAcc = useLast ? lastRoundMetrics.acc : s.acc;
    var dispCon = useLast ? lastRoundMetrics.consistency : s.consistency;
    var dispScore = useLast ? lastRoundMetrics.score : s.score;
    var wpmStr = String(Math.round(dispWpm));
    var accStr = String(Math.round(dispAcc * 100));
    var conStr = String(Math.round(dispCon));
    if (el.wpmValue.textContent !== wpmStr) el.wpmValue.textContent = wpmStr;
    if (el.accValue.textContent !== accStr) el.accValue.textContent = accStr;
    if (el.consistencyValue && el.consistencyValue.textContent !== conStr) {
      el.consistencyValue.textContent = conStr;
    }

    var target = currentTargetWpm();
    if (el.speedStat) {
      var speedTitle = examMode
        ? 'net pass ' + EXAM_PASS_NET + ' wpm'
        : 'goal ' + target + ' wpm';
      if (el.speedStat.title !== speedTitle) el.speedStat.title = speedTitle;
    }
    if (el.accStat && (!session.started || awaitingRoundEnter)) {
      syncAccStatTitle();
    }

    if (!isDefault()) {
      updateInlineInsights(s);
      updateAccuracyStatus();
    }
    updateDailyGoalUI();

    if (examMode) {
      if (el.scoreStat) el.scoreStat.title = 'wrong ' + session.wordsWrong;
      if (el.scoreLabel.textContent !== 'Words') el.scoreLabel.textContent = 'Words';
      if (el.scoreUnit.textContent !== ' ok') el.scoreUnit.textContent = ' ok';
      var wcStr = String(session.wordsCorrect);
      if (el.scoreValue.textContent !== wcStr) el.scoreValue.textContent = wcStr;
      return;
    }

    if (el.scoreLabel.textContent !== 'Score') el.scoreLabel.textContent = 'Score';
    if (el.scoreUnit.textContent !== '') el.scoreUnit.textContent = '';
    var scoreStr = String(dispScore);
    if (el.scoreValue.textContent !== scoreStr) el.scoreValue.textContent = scoreStr;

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

  var saveIdleHandle = 0;
  var STORE_META_KEY = STORE_KEY + '-meta';
  var folderSync = {
    available: false,
    loaded: false,
    dirty: false,
    inFlight: false,
    timer: 0,
    lastSavedAt: 0,
    localUpdatedAt: 0,
    file: ''
  };

  function readLocalUpdatedAt() {
    try {
      var raw = localStorage.getItem(STORE_META_KEY);
      if (!raw) return 0;
      var meta = JSON.parse(raw);
      return (meta && typeof meta.updatedAt === 'number' && isFinite(meta.updatedAt))
        ? meta.updatedAt : 0;
    } catch (e) { return 0; }
  }

  function writeLocalUpdatedAt(ts) {
    folderSync.localUpdatedAt = ts;
    try {
      localStorage.setItem(STORE_META_KEY, JSON.stringify({ updatedAt: ts }));
    } catch (e) {}
  }

  function hasMeaningfulProgress(s) {
    if (!s || typeof s !== 'object') return false;
    if (s.totals && Number(s.totals.keys) > 0) return true;
    if (Array.isArray(s.history) && s.history.length > 0) return true;
    if (s.settings && Array.isArray(s.settings.customTexts) && s.settings.customTexts.length > 0) return true;
    if (s.daily && Object.keys(s.daily).length > 0) return true;
    return false;
  }

  function formatSyncTime(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var p = function (n) { return n < 10 ? '0' + n : String(n); };
    return p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function slugifyUserName(name) {
    if (typeof name !== 'string') return '';
    return name.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  }

  function greetingForHour(hour) {
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 21) return 'Good evening';
    return 'Good night';
  }

  var USER_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="8.5" r="3.5"></circle>' +
    '<path d="M5 19.5c1.5-3.3 4.2-5 7-5s5.5 1.7 7 5"></path></svg>';

  function setAvatarContent(node, name) {
    if (!node) return;
    if (name) {
      node.textContent = Array.from(name)[0].toUpperCase();
    } else {
      node.innerHTML = USER_ICON_SVG;
    }
  }

  function updateProfileUI() {
    var name = (state && state.settings && typeof state.settings.userName === 'string')
      ? state.settings.userName.trim() : '';
    var greet = greetingForHour(new Date().getHours());
    var slug = slugifyUserName(name);
    var tagText = slug ? ('backup tag: neplit-' + slug + '-…') : 'Add a name to label your backups';

    if (el.profileGreeting) {
      el.profileGreeting.textContent = name ? (greet + ', ' + name) : greet;
    }
    setAvatarContent(el.profileAvatar, name);
    if (el.profileTagHint) {
      el.profileTagHint.textContent = tagText;
    }

    if (el.railProfileBtn) {
      el.railProfileBtn.hidden = false;
      setAvatarContent(el.railProfileAvatar, name);
      if (el.railProfileName) el.railProfileName.textContent = name || 'Profile';
      if (el.railProfileGreet) el.railProfileGreet.textContent = name ? greet : 'Recent history';
      el.railProfileBtn.title = name
        ? (greet + ', ' + name + ' — profile & recent history')
        : 'Profile & recent typing history';
    }

    if (el.profilePopGreeting) {
      el.profilePopGreeting.textContent = name ? (greet + ', ' + name) : greet;
    }
    setAvatarContent(el.profilePopAvatar, name);
    if (el.profilePopSub) {
      el.profilePopSub.textContent = slug ? ('neplit-' + slug + '-…') : 'Recent typing activity';
    }
    if (el.profileNameInput && document.activeElement !== el.profileNameInput) {
      el.profileNameInput.value = name;
    }
  }

  function formatHistoryWhen(ts) {
    var t = Number(ts) || 0;
    if (!t) return '—';
    var now = Date.now();
    var diffSec = Math.max(0, Math.round((now - t) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
    var d = new Date(t);
    var today = new Date(now);
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var timeStr = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (d.toDateString() === today.toDateString()) {
      return 'Today ' + timeStr;
    }
    var yesterday = new Date(now - 86400000);
    if (d.toDateString() === yesterday.toDateString()) {
      return 'Yesterday ' + timeStr;
    }
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[d.getMonth()] + ' ' + d.getDate() + ', ' + timeStr;
  }

  function formatHistoryDuration(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return s + 's';
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return rem ? (m + 'm ' + rem + 's') : (m + 'm');
  }

  function historyModeLabel(code) {
    if (code === 'p') return 'PSC Exam';
    if (code === 'c') return 'Custom';
    if (code === 'd') return 'Classic';
    if (code === 'w') return 'Paper';
    return 'Practice';
  }

  function historyLayoutLabel(code) {
    if (code === 't') return 'Traditional';
    if (code === 'e') return 'English';
    return 'Romanized';
  }

  function renderProfileHistory() {
    var hist = Array.isArray(state && state.history) ? state.history : [];
    var bestWpm = 0;
    for (var i = 0; i < hist.length; i++) {
      var w = Number(hist[i] && hist[i].w) || 0;
      if (w > bestWpm) bestWpm = w;
    }
    if (state && state.best && Number(state.best.wpm) > bestWpm) {
      bestWpm = Number(state.best.wpm);
    }
    var streak = (typeof streakDays === 'function') ? streakDays() : 0;

    if (el.profileStatSessions) el.profileStatSessions.textContent = String(hist.length);
    if (el.profileStatBest) el.profileStatBest.textContent = bestWpm > 0 ? bestWpm.toFixed(1) : '—';
    if (el.profileStatStreak) el.profileStatStreak.textContent = streak + 'd';

    var list = el.profileHistoryList;
    var empty = el.profileHistoryEmpty;
    var countEl = el.profileHistoryCount;
    if (!list) return;

    var recent = hist.slice(-10).reverse();
    if (countEl) {
      countEl.textContent = hist.length
        ? ('Last ' + recent.length + ' of ' + hist.length)
        : '';
    }
    list.innerHTML = '';
    if (!recent.length) {
      if (empty) empty.hidden = false;
      list.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    list.hidden = false;

    var frag = document.createDocumentFragment();
    recent.forEach(function (entry) {
      var li = document.createElement('li');
      li.className = 'profile-pop-history-item';

      var left = document.createElement('div');
      left.className = 'pph-left';

      var modeLine = document.createElement('span');
      modeLine.className = 'pph-mode';
      modeLine.textContent = historyModeLabel(entry.m) + ' · ' + historyLayoutLabel(entry.l);

      var whenLine = document.createElement('span');
      whenLine.className = 'pph-when';
      whenLine.textContent = formatHistoryWhen(entry.t);

      left.appendChild(modeLine);
      left.appendChild(whenLine);

      var right = document.createElement('div');
      right.className = 'pph-right';

      var wpmEl = document.createElement('span');
      wpmEl.className = 'pph-wpm';
      var wVal = (Number(entry.w) || 0).toFixed(1);
      wpmEl.innerHTML = wVal + ' <span>wpm</span>';

      var accNum = Number(entry.a) || 0;
      var accEl = document.createElement('span');
      accEl.className = 'pph-acc' + (accNum >= 98 ? ' is-high' : (accNum < 90 ? ' is-low' : ''));
      accEl.textContent = accNum.toFixed(0) + '%';

      var durEl = document.createElement('span');
      durEl.className = 'pph-dur';
      durEl.textContent = formatHistoryDuration(entry.d);

      right.appendChild(wpmEl);
      right.appendChild(accEl);
      right.appendChild(durEl);

      li.appendChild(left);
      li.appendChild(right);
      frag.appendChild(li);
    });
    list.appendChild(frag);
  }

  function viewportWidth() {
    return document.documentElement.clientWidth || window.innerWidth || 1024;
  }

  function viewportHeight() {
    return document.documentElement.clientHeight || window.innerHeight || 768;
  }

  function positionProfilePop() {
    if (!el.profilePop || el.profilePop.hidden || !el.railProfileBtn) return;
    var vw = viewportWidth();
    var vh = viewportHeight();
    var rect = el.railProfileBtn.getBoundingClientRect();
    var w = el.profilePop.offsetWidth || 340;
    var h = el.profilePop.offsetHeight || 360;
    var left, top;
    if (vw >= 1024) {
      left = Math.max(12, Math.min(vw - w - 12, rect.left - w - 14));
      top = Math.max(16, Math.min(vh - h - 16, rect.top));
    } else {
      var railEl = el.railProfileBtn.closest ? el.railProfileBtn.closest('.rail') : null;
      var anchorRect = railEl ? railEl.getBoundingClientRect() : rect;
      left = Math.max(12, Math.min(vw - w - 12, rect.left));
      top = anchorRect.bottom + 8;
      if (top + h > vh - 12) {
        top = Math.max(12, vh - h - 12);
      }
    }
    el.profilePop.style.left = left + 'px';
    el.profilePop.style.top = top + 'px';
  }

  function openProfilePop() {
    if (!el.profilePop) return;
    closeSettings();
    closeSoundPicker();
    closeThemePicker(false);
    updateProfileUI();
    renderProfileHistory();
    el.profilePop.hidden = false;
    if (el.railProfileBtn) el.railProfileBtn.setAttribute('aria-expanded', 'true');
    positionProfilePop();
    setTimeout(function () {
      try { if (el.closeProfilePop) el.closeProfilePop.focus(); } catch (e) {}
    }, 15);
  }

  function closeProfilePop() {
    if (!el.profilePop || el.profilePop.hidden) return;
    el.profilePop.hidden = true;
    if (el.railProfileBtn) el.railProfileBtn.setAttribute('aria-expanded', 'false');
  }

  function buildBackupFilename(dateObj) {
    var d = dateObj || new Date();
    var p = function (n) { return n < 10 ? '0' + n : String(n); };
    var stamp = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      '_' + p(d.getHours()) + '-' + p(d.getMinutes()) + '-' + p(d.getSeconds());
    var slug = slugifyUserName(state && state.settings ? state.settings.userName : '');
    return slug ? ('neplit-' + slug + '-' + stamp + '.json') : ('neplit-' + stamp + '.json');
  }

  function refreshFolderSyncNote(prefix) {
    if (el.openBackupFolderBtn && folderSync.available) {
      el.openBackupFolderBtn.hidden = false;
      if (el.openBackupFolderLabel) {
        var display = folderSync.file || 'data/';
        if (folderSync.lastSavedAt) display += ' · ' + formatSyncTime(folderSync.lastSavedAt);
        el.openBackupFolderLabel.textContent = display;
      }
    }
    if (!el.settingsDataNote) return;
    if (!folderSync.available) return;
    if (prefix) {
      el.settingsDataNote.textContent = prefix;
      el.settingsDataNote.hidden = false;
    } else if (!el.settingsDataNote.textContent) {
      el.settingsDataNote.hidden = true;
    }
  }

  function openBackupFolder() {
    if (!folderSync.available) {
      setDataStatus('Run Neplit via launch-neplit.vbs to enable folder autosave.');
      return;
    }
    fetch('./api/open-folder', { method: 'POST', cache: 'no-store' })
      .then(function (res) {
        if (!res || !res.ok) setDataStatus('Could not open autosave folder.');
      })
      .catch(function () {
        setDataStatus('Could not open autosave folder.');
      });
  }

  function applyLoadedStateToUI() {
    invalidateAdaptive();
    buildKeyboard();
    buildStrip();
    applyKeyboardWidth();
    applyKeyboardPosition();
    applyPassagePosition();
    applyMetaCollapsed();
    applyKeysExpanded();
    applyHints();
    applyTheme();
    syncSoundUI();
    syncSettingsUI();
    if (isCustom()) initCustomFromSettings();
    if (isExam()) resetExam();
    else if (isCustom()) retryCustom();
    else if (isDefault()) resetDefault(false);
    else newText();
    refreshStrip();
    if (el.insightsModal && !el.insightsModal.hidden) renderInsights();
    if (el.profilePop && !el.profilePop.hidden) renderProfileHistory();
  }

  var lastSavedStateJson = '';

  function folderPayloadString() {
    var dataJson = lastSavedStateJson || JSON.stringify(state);
    return '{"app":"neplit","v":1,"updatedAt":' +
      (folderSync.localUpdatedAt || Date.now()) + ',"data":' + dataJson + '}';
  }

  function flushFolderSave(useBeacon) {
    if (!folderSync.available || !folderSync.dirty) return;
    clearTimeout(folderSync.timer);
    folderSync.timer = 0;
    var body = folderPayloadString();
    if (useBeacon && navigator.sendBeacon) {
      try {
        var blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('./api/progress', blob)) {
          folderSync.dirty = false;
          folderSync.lastSavedAt = Date.now();
        }
      } catch (e) {}
      return;
    }
    if (folderSync.inFlight) return;
    folderSync.inFlight = true;
    folderSync.dirty = false;
    fetch('./api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      cache: 'no-store'
    }).then(function (res) {
      folderSync.inFlight = false;
      if (res && res.ok) {
        folderSync.lastSavedAt = Date.now();
        res.json().then(function (info) {
          if (info && info.file) folderSync.file = info.file;
          refreshFolderSyncNote();
        }).catch(function () {
          refreshFolderSyncNote();
        });
      } else {
        folderSync.dirty = true;
      }
      if (folderSync.dirty && !folderSync.timer) scheduleFolderSave();
    }).catch(function () {
      folderSync.inFlight = false;
      folderSync.dirty = true;
    });
  }

  function scheduleFolderSave(immediate) {
    if (!folderSync.available) return;
    folderSync.dirty = true;
    clearTimeout(folderSync.timer);
    if (immediate) {
      folderSync.timer = 0;
      flushFolderSave(false);
      return;
    }
    folderSync.timer = setTimeout(function () {
      flushFolderSave(false);
    }, 1200);
  }

  function initFolderSync() {
    folderSync.localUpdatedAt = readLocalUpdatedAt();
    if (!location.protocol || location.protocol.indexOf('http') !== 0) return;
    if (typeof fetch !== 'function') return;
    fetch('./api/progress', { cache: 'no-store' }).then(function (res) {
      if (!res || !res.ok) return null;
      return res.json();
    }).then(function (payload) {
      if (!payload || typeof payload !== 'object') return;
      folderSync.available = true;
      folderSync.loaded = true;
      var localHas = hasMeaningfulProgress(state);
      var fileHas = payload.exists && hasMeaningfulProgress(payload.data);
      var fileTs = Number(payload.updatedAt) || 0;
      var localTs = folderSync.localUpdatedAt || 0;
      if (payload.file) folderSync.file = payload.file;

      if (payload.exists && payload.data &&
          ((!localHas && fileHas) || (fileTs > localTs + 1000))) {
        try {
          localStorage.setItem(STORE_KEY, JSON.stringify(payload.data));
          state = loadState();
          writeLocalUpdatedAt(fileTs || Date.now());
          folderSync.lastSavedAt = fileTs || Date.now();
          applyLoadedStateToUI();
          refreshFolderSyncNote('Synced from ' + (folderSync.file || 'data/'));
          return;
        } catch (e) {}
      }

      if (!payload.exists || localTs > fileTs + 1000 || (localHas && !fileHas)) {
        if (!localTs) writeLocalUpdatedAt(Date.now());
        scheduleFolderSave(true);
        return;
      }

      folderSync.lastSavedAt = fileTs;
      refreshFolderSyncNote();
    }).catch(function () {
      /* Static server or file:// — keep localStorage + manual export/import silently. */
    });
  }

  function writeStore(force) {
    saveIdleHandle = 0;
    /* Avoid synchronous 60KB localStorage disk flush right in the middle of an
       active typing burst on low-end storage; reschedule shortly instead. */
    if (!force && session && session.lastActivity &&
        (performance.now() - session.lastActivity) < 1200) {
      scheduleSave();
      return;
    }
    pruneBigrams();
    var serialized = '';
    try {
      serialized = JSON.stringify(state);
      lastSavedStateJson = serialized;
      localStorage.setItem(STORE_KEY, serialized);
    } catch (e) {}
    writeLocalUpdatedAt(Date.now());
    scheduleFolderSave(false);
  }

  var lastSaveScheduleAt = 0;

  function scheduleSave() {
    var now = performance.now();
    /* Throttle timer churn during rapid typing bursts while keeping a crisp
       trailing idle save. */
    if (saveTimer && !saveIdleHandle && (now - lastSaveScheduleAt) < 400) return;
    lastSaveScheduleAt = now;
    clearTimeout(saveTimer);
    if (saveIdleHandle && window.cancelIdleCallback) {
      window.cancelIdleCallback(saveIdleHandle);
      saveIdleHandle = 0;
    }
    saveTimer = setTimeout(function () {
      saveTimer = 0;
      if (window.requestIdleCallback) {
        saveIdleHandle = window.requestIdleCallback(function () { writeStore(false); }, { timeout: 5000 });
      } else {
        writeStore(false);
      }
    }, 3000);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    if (saveIdleHandle && window.cancelIdleCallback) {
      window.cancelIdleCallback(saveIdleHandle);
      saveIdleHandle = 0;
    }
    writeStore(true);
  }

  /* ------------------------------------------------------------- char strip */

  function buildStrip() {
    el.charStrip.textContent = '';
    stripCells = {};
    lastStripOverflowSig = '';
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
    return NT.firstCodePoint(NT.normalize(remaining));
  }

  function tileLevel(ch, ctx) {
    var c = ctx || adaptiveContext();
    var locked = !c.unlocked[ch];
    var conf = (c.conf && ch in c.conf) ? c.conf[ch] : confidence(ch);
    var mastered = c.mastered ? !!c.mastered[ch] : isMastered(ch);
    var level = mastered ? 5 : Math.max(0, Math.min(4, Math.floor(conf * 5)));
    return { locked: locked, level: level, conf: conf };
  }

  var cachedStripWidth = 0;
  var cachedStripGap = 7;

  function refreshStrip() {
    var active = activeChar();
    if (isEnglish() && active) active = active.toLowerCase();
    var ctx = adaptiveContext();
    var list = currentCharList();
    var targetWpm = currentTargetWpm();
    var progress = activeProgress();
    var isAdaptive = state.settings.mode === 'adaptive';
    for (var i = 0; i < list.length; i++) {
      var ch = list[i];
      var ref = stripCells[ch];
      if (!ref) continue;
      var tl = tileLevel(ch, ctx);
      var st = progress[ch];
      var hits = st ? (Number(st.h) || 0) : 0;
      var misses = st ? (Number(st.m) || 0) : 0;
      var n = hits + misses;
      var confPct = Math.round(Math.min(100, tl.conf * 100));
      var isTarget = !tl.locked && ch === ctx.weakest && isAdaptive;
      var isNewKey = !!newKeyHighlight && ch === newKeyHighlight;

      var sig = (tl.locked ? '1' : '0') + '|' + tl.level + '|' +
        (isTarget ? '1' : '0') + '|' +
        (isNewKey ? '1' : '0') + '|' + n + '|' + confPct + '|' + targetWpm;
      if (ref._sig === sig) continue;
      ref._sig = sig;

      var lockedStr = tl.locked ? 'true' : 'false';
      var levelStr = String(tl.level);
      if (ref.cell.dataset.locked !== lockedStr) ref.cell.dataset.locked = lockedStr;
      if (ref.cell.dataset.level !== levelStr) ref.cell.dataset.level = levelStr;
      var cls = 'char' + (tl.locked ? ' locked-key' : '') +
        (isTarget ? ' target' : '') +
        (isNewKey ? ' new-key' : '');
      if (ref.cell.className !== cls) ref.cell.className = cls;

      if (tl.locked) {
        ref.cell.title = ch + ' · locked — master current keys to unlock';
        continue;
      }

      var accPct = n ? Math.round((hits / n) * 100) : 0;
      var keyWpm = Math.min(999, Math.max(0, Math.round(keyWpmFor(st))));
      ref.cell.title = ch + ' · ' + keyWpm + ' wpm (' + confPct + '% of ' + targetWpm +
        ' wpm) · ' + accPct + '% accuracy · ' +
        (n ? hits + ' ✓ ' + misses + ' ✕' : 'unlocked, not typed yet') +
        (isTarget ? ' · focus target' : '');
    }
    layoutStripOverflow(ctx, active);
  }

  var lastStripOverflowSig = '';

  function layoutStripOverflow(ctxArg, activeArg) {
    if (!el.charStrip) return;
    var list = currentCharList();
    var total = list.length;
    var innerW = cachedStripWidth;
    if (!innerW) {
      var cs = window.getComputedStyle(el.charStrip);
      var padL = parseFloat(cs.paddingLeft) || 0;
      var padR = parseFloat(cs.paddingRight) || 0;
      var colGap = parseFloat(cs.columnGap || cs.gap);
      if (isFinite(colGap) && colGap >= 0) cachedStripGap = colGap;
      innerW = Math.max(40, (el.charStrip.clientWidth || 640) - padL - padR);
      cachedStripWidth = innerW;
    }
    var gap = cachedStripGap || 7;
    var stride = 20 + gap; /* 20px tile + column gap */
    var allFitOneRow = total * stride - gap <= innerW;
    var expanded = !!state.settings.keysExpanded;
    var ctx = (ctxArg && ctxArg.list) ? ctxArg : adaptiveContext();
    /* Anchor overflow selection on the stable weakest/target key (which is
       what .char.target highlights) rather than toggling tile visibility on
       every caret move every 220ms. */
    var focusCh = (ctx.weakest && stripCells[ctx.weakest]) ? ctx.weakest : '';
    if (!focusCh) {
      var active = typeof activeArg === 'string' ? activeArg : activeChar();
      if (isEnglish() && active) active = active.toLowerCase();
      if (active && stripCells[active]) focusCh = active;
    }
    var oSig = state.settings.layout + '|' + total + '|' + Math.round(innerW) + '|' +
      gap + '|' + (allFitOneRow ? '1' : '0') + '|' + (expanded ? '1' : '0') + '|' +
      ctx.count + '|' + focusCh;
    if (oSig === lastStripOverflowSig) return;
    lastStripOverflowSig = oSig;

    if (allFitOneRow) {
      for (var fi = 0; fi < total; fi++) {
        var r1 = stripCells[list[fi]];
        if (r1 && r1.cell.hidden) r1.cell.hidden = false;
      }
      if (el.keysMoreBtn && !el.keysMoreBtn.hidden) el.keysMoreBtn.hidden = true;
      return;
    }

    if (expanded) {
      for (var ei = 0; ei < total; ei++) {
        var r2 = stripCells[list[ei]];
        if (r2 && r2.cell.hidden) r2.cell.hidden = false;
      }
      if (el.keysMoreBtn) {
        if (el.keysMoreBtn.hidden) el.keysMoreBtn.hidden = false;
        el.keysMoreBtn.setAttribute('aria-expanded', 'true');
        el.keysMoreBtn.setAttribute('aria-label', 'Show fewer keys');
        el.keysMoreBtn.title = 'Show fewer keys';
      }
      return;
    }

    var maxFit = Math.max(2, Math.floor((innerW + gap) / stride));

    var visible = Object.create(null);
    var visCount = 0;
    function addVis(ch) {
      if (!ch || visible[ch] || !stripCells[ch]) return;
      visible[ch] = true;
      visCount++;
    }
    if (focusCh) addVis(focusCh);
    for (var i = 0; i < ctx.count && visCount < maxFit; i++) addVis(list[i]);
    for (var j = ctx.count; j < total && visCount < maxFit; j++) addVis(list[j]);

    for (var hi = 0; hi < total; hi++) {
      var ch2 = list[hi];
      var r3 = stripCells[ch2];
      if (r3) {
        var shouldHide = !visible[ch2];
        if (r3.cell.hidden !== shouldHide) r3.cell.hidden = shouldHide;
      }
    }
    var hiddenCount = total - visCount;
    if (el.keysMoreBtn) {
      el.keysMoreBtn.hidden = hiddenCount <= 0;
      el.keysMoreBtn.setAttribute('aria-expanded', 'false');
      el.keysMoreBtn.setAttribute('aria-label', 'Show all keys (' + hiddenCount + ' more)');
      el.keysMoreBtn.title = 'Show all keys (+' + hiddenCount + ' more)';
    }
  }

  function refreshStripSoon() {
    stripQueued = true;
    scheduleFrameUI();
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

  var kbNextRingEl = null;
  var kbRingSize = 0;

  function measureKeyCoords() {
    if (!el.keyboard || !kbNextRingEl) return;
    var kbRect = el.keyboard.getBoundingClientRect();
    if (!kbRect.width) return;
    kbRingSize = kbNextRingEl.offsetWidth || 46;
    var codes = Object.keys(keyEls);
    for (var i = 0; i < codes.length; i++) {
      var node = keyEls[codes[i]];
      if (!node) continue;
      var r = node.getBoundingClientRect();
      node._cx = r.left - kbRect.left + r.width * 0.5;
      node._cy = r.top - kbRect.top + r.height * 0.5;
    }
  }

  function buildKeyboard() {
    var layout = state.settings.layout;
    lastCapsState = null;
    el.keyboard.classList.toggle('roman', layout === 'romanized');
    el.keyboard.classList.toggle('trad', layout === 'traditional');
    el.keyboard.classList.toggle('english', layout === 'english');
    el.keyboard.classList.remove('shift-state');
    el.keyboard.textContent = '';
    keyEls = {};
    lastHintSig = '';
    activeHintEls.length = 0;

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

    kbNextRingEl = document.createElement('div');
    kbNextRingEl.className = 'kb-next-ring';
    kbNextRingEl.setAttribute('aria-hidden', 'true');
    el.keyboard.appendChild(kbNextRingEl);
    kbRingSize = 0;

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
    var isPlaced = el.kbShell && el.kbShell.classList.contains('kb-placed');
    if (isPlaced) {
      var rail = railLeftEdge();
      var rightEdge = rail != null ? (rail - KB_RAIL_GAP) : (viewportWidth() - KB_MARGIN);
      return Math.max(280, rightEdge - KB_MARGIN);
    }
    var host = el.kbShell ? el.kbShell.parentElement : null;
    var avail = host ? host.clientWidth : (viewportWidth() - 32);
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
    kbRingSize = 0;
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
      applyKeyboardPosition(true);
    }
    if (!done) {
      kbZoomRaf = requestAnimationFrame(kbZoomFrame);
    } else {
      kbZoomTarget = null;
      kbZoomCurrent = null;
      scheduleSave();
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

  function attachDragListeners(moveFn, endFn) {
    if (window.PointerEvent) {
      window.addEventListener('pointermove', moveFn);
      window.addEventListener('pointerup', endFn);
      window.addEventListener('pointercancel', endFn);
    } else {
      window.addEventListener('mousemove', moveFn);
      window.addEventListener('mouseup', endFn);
    }
  }

  function detachDragListeners(moveFn, endFn) {
    if (window.PointerEvent) {
      window.removeEventListener('pointermove', moveFn);
      window.removeEventListener('pointerup', endFn);
      window.removeEventListener('pointercancel', endFn);
    } else {
      window.removeEventListener('mousemove', moveFn);
      window.removeEventListener('mouseup', endFn);
    }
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
    attachDragListeners(kbDragMove, kbDragEnd);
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
    detachDragListeners(kbDragMove, kbDragEnd);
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
  var railElCached = null;

  function railLeftEdge() {
    if (viewportWidth() < 1024) return null;
    if (!railElCached) railElCached = document.querySelector('.rail');
    if (!railElCached) return null;
    var r = railElCached.getBoundingClientRect();
    if (!r.width) return null;
    return isFinite(r.left) ? r.left : null;
  }

  function clampKbBoxCached(x, y, w, h, vw, vh, rail) {
    var maxX = Math.max(KB_MARGIN, vw - w - KB_MARGIN);
    if (rail != null) {
      maxX = Math.min(maxX, Math.max(KB_MARGIN, rail - w - KB_RAIL_GAP));
    }
    var maxY = Math.max(KB_MARGIN, vh - h - KB_MARGIN);
    return {
      x: Math.min(maxX, Math.max(KB_MARGIN, x)),
      y: Math.min(maxY, Math.max(KB_MARGIN, y))
    };
  }

  function clampKbBox(x, y, w, h) {
    return clampKbBoxCached(x, y, w, h, viewportWidth(), viewportHeight(), railLeftEdge());
  }

  function clampKbPos(x, y) {
    var w = el.kbShell ? el.kbShell.offsetWidth : kbDesiredWidth();
    var h = el.kbShell ? el.kbShell.offsetHeight : 220;
    return clampKbBox(x, y, w, h);
  }

  var DRAG_THRESHOLD = 5;

  function syncCenterLayoutBtn() {
    if (!el.centerLayoutBtn) return;
    var hasCustom = !!(state.settings.passagePos || state.settings.keyboardPos);
    el.centerLayoutBtn.disabled = !hasCustom;
    el.centerLayoutBtn.textContent = hasCustom ? 'Center' : 'Centered';
    el.centerLayoutBtn.title = hasCustom
      ? 'Return passage and keyboard to the centered default layout'
      : 'Passage and keyboard are already centered';
  }

  /* null position = the keyboard stays in normal document flow.
     commitClamp = true persists the clamped coordinates (drag, nudge, zoom);
     false (window resize) clamps only the rendered position so expanding the
     window restores the learner's original placement. */
  function applyKeyboardPosition(commitClamp) {
    if (!el.kbShell) return;
    var pos = state.settings.keyboardPos;
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      el.kbShell.classList.add('kb-placed');
      var c = clampKbPos(pos.x, pos.y);
      if (commitClamp) state.settings.keyboardPos = c;
      el.kbShell.style.position = 'fixed';
      el.kbShell.style.left = c.x + 'px';
      el.kbShell.style.top = c.y + 'px';
      el.kbShell.style.margin = '0';
      if (el.kbSection) {
        var kh = el.kbShell.offsetHeight;
        if (kh) el.kbSection.style.minHeight = kh + 'px';
      }
    } else {
      el.kbShell.classList.remove('kb-placed');
      el.kbShell.style.position = '';
      el.kbShell.style.left = '';
      el.kbShell.style.top = '';
      el.kbShell.style.margin = '';
      if (el.kbSection) el.kbSection.style.minHeight = '';
    }
    syncCenterLayoutBtn();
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

    /* Measure the visual box before any drag threshold promotion so promotion
       stays locked to the pointer offset without a jump. */
    var rect = el.kbShell.getBoundingClientRect();
    kbMove = {
      id: e.pointerId != null ? e.pointerId : null,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      originX: e.clientX,
      originY: e.clientY,
      baseX: rect.left,
      baseY: rect.top,
      width: rect.width,
      height: rect.height,
      vw: viewportWidth(),
      vh: viewportHeight(),
      rail: railLeftEdge(),
      raf: 0,
      pendingX: rect.left,
      pendingY: rect.top,
      moved: false
    };

    if (e.cancelable) e.preventDefault();
    try {
      if (el.kbShell.setPointerCapture && e.pointerId != null) {
        el.kbShell.setPointerCapture(e.pointerId);
      }
    } catch (err) { /* capture is best-effort */ }
    attachDragListeners(kbMoveDrag, kbMoveEnd);
  }

  function flushKbMoveFrame() {
    if (!kbMove) return;
    kbMove.raf = 0;
    if (!el.kbShell) return;
    var tx = kbMove.pendingX - kbMove.baseX;
    var ty = kbMove.pendingY - kbMove.baseY;
    el.kbShell.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
  }

  function kbMoveDrag(e) {
    if (!kbMove) return;
    if (kbMove.id != null && e.pointerId != null && e.pointerId !== kbMove.id) return;
    var dx = e.clientX - kbMove.originX;
    var dy = e.clientY - kbMove.originY;
    if (!kbMove.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      kbMove.moved = true;
      kbTap = null;
      if (el.kbSection && !el.kbSection.style.minHeight && kbMove.height) {
        el.kbSection.style.minHeight = kbMove.height + 'px';
      }
      el.kbShell.classList.add('kb-placed', 'kb-dragging');
      el.kbShell.style.position = 'fixed';
      el.kbShell.style.left = kbMove.baseX + 'px';
      el.kbShell.style.top = kbMove.baseY + 'px';
      el.kbShell.style.margin = '0';
      document.body.classList.add('kb-moving');
    } else if (kbTap && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      kbTap = null;
    }
    var c = clampKbBoxCached(e.clientX - kbMove.offsetX, e.clientY - kbMove.offsetY,
      kbMove.width, kbMove.height, kbMove.vw, kbMove.vh, kbMove.rail);
    state.settings.keyboardPos = c;
    kbMove.pendingX = c.x;
    kbMove.pendingY = c.y;
    if (!kbMove.raf) kbMove.raf = requestAnimationFrame(flushKbMoveFrame);
  }

  function kbMoveEnd() {
    if (!kbMove) return;
    var id = kbMove.id;
    var wasMoved = kbMove.moved;
    if (kbMove.raf) cancelAnimationFrame(kbMove.raf);
    kbMove = null;
    detachDragListeners(kbMoveDrag, kbMoveEnd);
    if (el.kbShell) {
      el.kbShell.style.transform = '';
      el.kbShell.classList.remove('kb-dragging');
    }
    document.body.classList.remove('kb-moving');
    try {
      if (el.kbShell && el.kbShell.releasePointerCapture && id != null) {
        el.kbShell.releasePointerCapture(id);
      }
    } catch (err) { /* ignore */ }
    if (wasMoved) {
      applyKeyboardPosition(true);
      saveNow(); /* persist keyboardPos immediately after an intentional drag */
    }
  }

  function resetKeyboardPosition() {
    state.settings.keyboardPos = null;
    applyKeyboardPosition(true);
    saveNow(); /* a recentre must survive an immediate reload */
  }

  function nudgeKeyboardPosition(dx, dy) {
    var pos = state.settings.keyboardPos;
    if (!pos) {
      var rect = el.kbShell.getBoundingClientRect();
      pos = { x: rect.left, y: rect.top };
    }
    state.settings.keyboardPos = clampKbPos(pos.x + dx, pos.y + dy);
    applyKeyboardPosition(true);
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

  /* commitClamp = true persists clamped coordinates (drag, nudge, zoom);
     false (window resize) clamps only the rendered position so expanding the
     window restores the learner's original placement. */
  function applyPassagePosition(commitClamp) {
    var box = workspaceEl();
    if (!box) return;
    var pos = state.settings.passagePos;
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      passageCenterDy = 0;
      box.classList.add('workspace-placed');
      box.style.width = '';
      var c = clampPassagePos(pos.x, pos.y);
      if (commitClamp) state.settings.passagePos = c;
      box.style.position = 'fixed';
      box.style.left = c.x + 'px';
      box.style.top = c.y + 'px';
      box.style.margin = '0';
      if (el.workspaceSlot) {
        var wh = box.offsetHeight;
        if (wh) el.workspaceSlot.style.minHeight = wh + 'px';
      }
    } else {
      passageCenterDy = 0;
      box.classList.remove('workspace-placed');
      box.style.position = '';
      box.style.left = '';
      box.style.top = '';
      box.style.margin = '';
      box.style.width = '';
      if (el.workspaceSlot) el.workspaceSlot.style.minHeight = '';
    }
    syncCenterLayoutBtn();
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
      baseX: rect.left,
      baseY: rect.top,
      width: rect.width,
      height: rect.height,
      vw: viewportWidth(),
      vh: viewportHeight(),
      rail: railLeftEdge(),
      raf: 0,
      pendingX: rect.left,
      pendingY: rect.top,
      moved: false
    };
    if (e.cancelable) e.preventDefault();
    try {
      if (box.setPointerCapture && e.pointerId != null) {
        box.setPointerCapture(e.pointerId);
      }
    } catch (err) { /* capture is best-effort */ }
    attachDragListeners(passageMoveDrag, passageMoveEnd);
  }

  function flushPassageMoveFrame() {
    if (!passageMove) return;
    passageMove.raf = 0;
    var box = workspaceEl();
    if (!box) return;
    var tx = passageMove.pendingX - passageMove.baseX;
    var ty = passageMove.pendingY - passageMove.baseY;
    box.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
  }

  function passageMoveDrag(e) {
    if (!passageMove) return;
    if (passageMove.id != null && e.pointerId != null && e.pointerId !== passageMove.id) return;
    var box = workspaceEl();
    var dx = e.clientX - passageMove.originX;
    var dy = e.clientY - passageMove.originY;
    if (!passageMove.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      passageMove.moved = true;
      passageTap = null;
      passageCenterDy = 0;
      if (el.workspaceSlot && !el.workspaceSlot.style.minHeight && passageMove.height) {
        el.workspaceSlot.style.minHeight = passageMove.height + 'px';
      }
      if (box) {
        box.classList.add('workspace-placed', 'is-dragging');
        box.style.position = 'fixed';
        box.style.left = passageMove.baseX + 'px';
        box.style.top = passageMove.baseY + 'px';
        box.style.margin = '0';
        box.style.width = '';
        passageMove.width = box.offsetWidth || passageMove.width;
        passageMove.height = box.offsetHeight || passageMove.height;
      }
      document.body.classList.add('passage-moving');
    } else if (passageTap && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      passageTap = null;
    }
    var c = clampKbBoxCached(e.clientX - passageMove.offsetX, e.clientY - passageMove.offsetY,
      passageMove.width, passageMove.height, passageMove.vw, passageMove.vh, passageMove.rail);
    state.settings.passagePos = c;
    passageMove.pendingX = c.x;
    passageMove.pendingY = c.y;
    if (!passageMove.raf) passageMove.raf = requestAnimationFrame(flushPassageMoveFrame);
  }

  function passageMoveEnd() {
    if (!passageMove) return;
    var id = passageMove.id;
    var wasMoved = passageMove.moved;
    if (passageMove.raf) cancelAnimationFrame(passageMove.raf);
    passageMove = null;
    detachDragListeners(passageMoveDrag, passageMoveEnd);
    document.body.classList.remove('passage-moving');
    var box = workspaceEl();
    if (box) {
      box.style.transform = '';
      box.classList.remove('is-dragging');
    }
    try {
      if (box && box.releasePointerCapture && id != null) {
        box.releasePointerCapture(id);
      }
    } catch (err) { /* ignore */ }
    if (wasMoved) {
      applyPassagePosition(true);
      saveNow(); /* persist passagePos immediately after an intentional drag */
    }
  }

  function resetPassagePosition() {
    state.settings.passagePos = null;
    applyPassagePosition(true);
    saveNow(); /* a recentre must survive an immediate reload */
  }

  function nudgePassagePosition(dx, dy) {
    var box = workspaceEl();
    if (!box) return;
    if (!state.settings.passagePos) {
      var rect = box.getBoundingClientRect();
      state.settings.passagePos = { x: rect.left, y: rect.top };
    }
    var pos = state.settings.passagePos;
    state.settings.passagePos = clampPassagePos(pos.x + dx, pos.y + dy);
    applyPassagePosition(true);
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
    measureLineCoords();
    updateSmoothCaret(true);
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
      applyPassagePosition(true);
    } else {
      passageCenterDy -= dh / 2;
      box.style.position = 'relative';
      box.style.top = passageCenterDy + 'px';
    }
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

  var activeHintEls = [];

  var lastHintSig = '';

  function clearHints(keepRing) {
    lastHintSig = '';
    for (var i = 0; i < activeHintEls.length; i++) {
      activeHintEls[i].classList.remove('next', 'needs-shift');
    }
    activeHintEls.length = 0;
    if (!keepRing && kbNextRingEl && kbNextRingEl.classList.contains('visible')) {
      kbNextRingEl.classList.remove('visible');
    }
  }

  function shiftOf(code) {
    return LEFT_HAND[code] ? 'ShiftRight' : 'ShiftLeft';
  }

  function nextHint() {
    var remaining = '';
    if (isPaper()) {
      remaining = paperNextRemaining();
      if (!remaining) return null;
    } else {
      var cl = currentCluster();
      if (!cl) return null;
      remaining = cl.text.slice(cl.consumed);
    }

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

  var hintsCleared = false;

  function updateHints() {
    if (!state.settings.hints) {
      if (hintsCleared) return;
      hintsCleared = true;
      clearHints(false);
      if (el.keyboard.classList.contains('shift-state')) {
        el.keyboard.classList.remove('shift-state');
      }
      return;
    }
    hintsCleared = false;
    var hint = nextHint();
    var hasTarget = !!(hint && hint.code && keyEls[hint.code]);
    var sig = state.settings.layout + '|' + (hint && hint.code ? hint.code : '') +
      '|' + (hint && hint.shift ? '1' : '0') + '|' + (shiftHeld ? '1' : '0');
    if (sig === lastHintSig) return;
    clearHints(hasTarget);
    lastHintSig = sig;
    if (hint && hint.code && keyEls[hint.code]) {
      var targetEl = keyEls[hint.code];
      if (state.settings.layout === 'traditional') {
        targetEl.classList.add('next');
        activeHintEls.push(targetEl);
      }
      if (kbNextRingEl) {
        if (!kbRingSize || targetEl._cx == null) measureKeyCoords();
        if (targetEl._cx != null) {
          var half = kbRingSize * 0.5;
          kbNextRingEl.style.transform = 'translate3d(' +
            (targetEl._cx - half).toFixed(1) + 'px,' +
            (targetEl._cy - half).toFixed(1) + 'px,0)';
          if (!kbNextRingEl.classList.contains('visible')) {
            kbNextRingEl.classList.add('visible');
          }
        }
      }
      if (hint.shift) {
        /* Romanized mode flips the whole keycap set to the Shift layer,
           so only the Shift key itself needs the extra outline. */
        if (state.settings.layout !== 'romanized') {
          targetEl.classList.add('needs-shift');
          if (state.settings.layout !== 'traditional') activeHintEls.push(targetEl);
        }
        var sh = keyEls[shiftOf(hint.code)];
        if (sh) {
          sh.classList.add('needs-shift');
          activeHintEls.push(sh);
        }
      }
    }
    updateShiftVisual(hint);
  }

  function setShiftHeld(value) {
    if (shiftHeld === value) return;
    shiftHeld = value;
    updateHints();
  }

  var lastCapsState = null;

  /* CapsLock badge on the caps keycap, driven by getModifierState on every
     key event (and cleared on window blur). */
  function updateCapsIndicator(on) {
    var flag = !!on;
    if (lastCapsState === flag) return;
    lastCapsState = flag;
    document.body.classList.toggle('caps-on', flag);
    var capsKey = keyEls['CapsLock'];
    if (capsKey) capsKey.classList.toggle('caps-on', flag);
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
    if (isPaper()) {
      if (paper.finished) return;
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      if (el.paperCanvas) el.paperCanvas.classList.add('focused');
      if (el.typingArea) el.typingArea.classList.remove('unfocused');
      return;
    }
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;
    if (isCustom() && customTimeSeconds() > 0 && custom.started && !custom.finished &&
        performance.now() >= custom.deadline) {
      finishCustom();
      return;
    }
    if (isDefault() && defaultTest.finished) return;
    if (isDefault() && defaultTimeSeconds() > 0 && defaultTest.started && !defaultTest.finished &&
        performance.now() >= defaultTest.deadline) {
      finishDefault();
      return;
    }
    if (awaitingRoundEnter) {
      startNextRoundAfterEnter();
      return;
    }
    if (el.textWindow && el.textWindow.classList.contains('focused')) return;
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    if (el.textWindow) el.textWindow.classList.add('focused');
    if (el.typingArea) el.typingArea.classList.remove('unfocused');
    if (el.activateOverlay) el.activateOverlay.classList.add('hide');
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
        var durMs = examDurationMs();
        exam.started = true;
        exam.startTime = now;
        exam.deadline = now + durMs;
        session.started = true;
        session.startTime = now;
        session.lastRecordAt = 0;
        session.lastKeyTime = 0;
        session._pendingDt = 0;
        session.lastRecordChar = '';
        session.correctKeys = 0;
        session.wrongKeys = 0;
        updateExamClock();
        startExamTimers(durMs);
      }
    } else if (isCustom() && customTimeSeconds() > 0) {
      if (custom.finished) return;
      if (custom.started && performance.now() >= custom.deadline) {
        finishCustom();
        return;
      }
      if (!custom.started) {
        custom.started = true;
        custom.startTime = now;
        custom.deadline = now + customTimeSeconds() * 1000;
        session.started = true;
        session.startTime = now;
        session.lastRecordAt = 0;
        session.lastKeyTime = 0;
        session._pendingDt = 0;
        session.lastRecordChar = '';
        session.correctKeys = 0;
        session.wrongKeys = 0;
        syncCustomTimeUI();
        startCustomClock();
      }
    } else if (isDefault() && defaultTimeSeconds() > 0) {
      if (defaultTest.finished) return;
      if (defaultTest.started && performance.now() >= defaultTest.deadline) {
        finishDefault();
        return;
      }
      if (!defaultTest.started) {
        defaultTest.started = true;
        defaultTest.startTime = now;
        defaultTest.deadline = now + defaultTimeSeconds() * 1000;
        session.started = true;
        session.startTime = now;
        session.lastRecordAt = 0;
        session.lastKeyTime = 0;
        session._pendingDt = 0;
        session.lastRecordChar = '';
        session.correctKeys = 0;
        session.wrongKeys = 0;
        syncDefaultUI();
        startDefaultClock();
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
      /* Endless adaptive: record at most one history entry per 60s on burst reset. */
      if (state.settings.mode === 'adaptive' && !isFiniteRound()) {
        var burstMs = Math.max(0, session.lastActivity - session.startTime);
        var burstKeys = (session.correctKeys || 0) + (session.wrongKeys || 0);
        var wallNow = Date.now();
        if (burstMs >= 5000 && burstKeys >= 5 && wallNow - lastEndlessHistoryAt >= 60000) {
          var burstWpm = (session.correctKeys / 5) / (burstMs / 60000);
          var burstGross = (burstKeys / 5) / (burstMs / 60000);
          var burstAcc = burstKeys ? (session.correctKeys / burstKeys) * 100 : 100;
          pushHistory({
            t: wallNow, m: 'a', l: layoutCode(state.settings.layout),
            d: burstMs / 1000, w: burstWpm, g: burstGross, a: burstAcc,
            c: burstKeys, e: session.wrongKeys || 0, x: 0
          });
          lastEndlessHistoryAt = wallNow;
        }
      }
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
    if (!el.typingArea.classList.contains('started')) el.typingArea.classList.add('started');
    if (el.typingArea.classList.contains('unfocused')) el.typingArea.classList.remove('unfocused');
    if (!el.activateOverlay.classList.contains('hide')) el.activateOverlay.classList.add('hide');
    if (el.roundToast && !el.roundToast.hidden) hideRoundToast();
  }

  var keyFlashActive = Object.create(null);
  var keyFlashSweepTimer = 0;

  function sweepKeyFlashes() {
    keyFlashSweepTimer = 0;
    var now = performance.now();
    var nextAt = Infinity;
    for (var code in keyFlashActive) {
      var exp = keyFlashActive[code];
      if (exp <= now) {
        delete keyFlashActive[code];
        var node = keyEls[code];
        if (node) node.classList.remove('pressed');
      } else if (exp < nextAt) {
        nextAt = exp;
      }
    }
    if (nextAt < Infinity) {
      keyFlashSweepTimer = setTimeout(sweepKeyFlashes, Math.max(8, Math.ceil(nextAt - now)));
    }
  }

  function flashKey(code) {
    if (!state.settings.hints) return;
    var node = keyEls[code];
    if (!node) return;
    if (!(code in keyFlashActive)) node.classList.add('pressed');
    keyFlashActive[code] = performance.now() + 65;
    if (!keyFlashSweepTimer) {
      keyFlashSweepTimer = setTimeout(sweepKeyFlashes, 65);
    }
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
      return;
    }
    var remaining = cl.text.slice(cl.consumed);

    if (remaining.indexOf(out) === 0) {
      countKey(true, cl);
      consumeStep(cl, out.length);
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { renderLines(); updateHints(); scheduleMetricsUpdate(); scheduleSave(); }
      playSound(out === ' ' ? 'space' : 'key');
    } else {
      handleWrong(cl, out);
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

    if (isFlowTyping() && out === ' ' && cl.text !== ' ') {
      skipCurrentWord(cl);
      return;
    }
    var remaining = cl.text.slice(cl.consumed);

    if (out && remaining.indexOf(out) === 0) {
      countKey(true, cl);
      consumeStep(cl, out.length);
      if (cl.consumed >= cl.text.length) completeCluster(cl);
      else { renderLines(); updateHints(); scheduleMetricsUpdate(); scheduleSave(); }
      playSound(out === ' ' ? 'space' : 'key');
    } else {
      handleWrong(cl, out);
    }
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
      else { renderLines(); updateHints(); scheduleMetricsUpdate(); scheduleSave(); }
      playSound(out === ' ' ? 'space' : 'key');
    } else {
      handleWrong(cl, out);
    }
  }

  /* Text committed by an IME (or pasted): match it grapheme by grapheme. */
  function handleCommitted(raw) {
    if (awaitingRoundEnter) return;
    var text = NT.normalize(raw);
    if (!text) return;
    if (isPaper()) {
      if (paper.finished) return;
      if (isPaperTimedOut()) {
        finishPaper();
        return;
      }
      if (isEnglish()) {
        if (!/[\x20-\x7E\n]/.test(text)) return;
      } else if (!NT.isDevanagariText(text) && text.trim()) {
        return;
      }
      paperAppendText(text);
      return;
    }
    if (isExam() && exam.ended) return;
    if (isExam() && exam.started && !exam.ended && performance.now() >= exam.deadline) {
      finishExam();
      return;
    }
    if (isCustom() && custom.finished) return;
    if (isCustom() && customTimeSeconds() > 0 && custom.started && !custom.finished &&
        performance.now() >= custom.deadline) {
      finishCustom();
      return;
    }
    if (isDefault() && defaultTest.finished) return;
    if (isDefault() && defaultTimeSeconds() > 0 && defaultTest.started && !defaultTest.finished &&
        performance.now() >= defaultTest.deadline) {
      finishDefault();
      return;
    }

    if (isEnglish()) {
      /* Preserve case, digits and punctuation in PSC Exam / Custom; fold case
         for the lowercase-only Adaptive / Default English corpora. */
      if (state.settings.mode === 'adaptive' || state.settings.mode === 'default') text = text.toLowerCase();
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
            handleWrong(cl, g.charAt(0));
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
        handleWrong(cl, g);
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

    /* Ctrl+Backspace deletes the previous word cleanly in Paper mode. */
    if (isPaper() && e.key === 'Backspace' && e.ctrlKey && !e.metaKey && !e.altKey &&
        el.paperCanvas && el.paperCanvas.classList.contains('focused') && !paper.finished &&
        (!el.paperModal || el.paperModal.hidden) &&
        (!el.paperPasteDrawer || el.paperPasteDrawer.hidden)) {
      e.preventDefault();
      paperHandleBackspace(true);
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing || e.keyCode === 229) return;

    if (el.paperModal && !el.paperModal.hidden) {
      var pmAct = document.activeElement;
      if (pmAct === el.paperPostInput) {
        if (e.key === 'Escape') { e.preventDefault(); hidePaperModal(); }
        return;
      }
      if (e.key === 'Enter' && !e.repeat && isPaperTabEnter() && !paper.completedPassage) {
        e.preventDefault();
        lastKeydownHandled = { at: performance.now(), text: '\n' };
        resetPaperTabShortcut();
        continuePaper();
        return;
      }
      if (e.key === 'Enter' && !e.repeat) {
        lastKeydownHandled = { at: performance.now(), text: '\n' };
      }
      handleResultModalKey(e, el.paperModal, startNewPaper);
      return;
    }

    if (el.paperPasteDrawer && !el.paperPasteDrawer.hidden) {
      if (document.activeElement === el.paperPasteInput) {
        if (e.key === 'Escape') { e.preventDefault(); closePaperPasteDrawer(); }
        return;
      }
    }

    if (!el.examModal.hidden) {
      handleResultModalKey(e, el.examModal, function () { resetExam({ focus: true }); });
      return;
    }

    if (!el.customModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeCustomModal(); }
      return;
    }

    if (el.classicModal && !el.classicModal.hidden) {
      handleResultModalKey(e, el.classicModal, function () { resetDefault(false, { focus: true }); });
      return;
    }

    if (!el.customDoneModal.hidden) {
      handleResultModalKey(e, el.customDoneModal, function () { retryCustom({ focus: true }); });
      return;
    }

    if (el.insightsModal && !el.insightsModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeInsights(); }
      return;
    }

    if (el.soundModal && !el.soundModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeSoundPicker(); }
      return;
    }

    if (el.profilePop && !el.profilePop.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeProfilePop(); }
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

    /* Once a session finishes (even after closing the result modal), only
       Enter starts a new session; Space and all other typing keys are ignored. */
    if (isExam() && exam.ended) {
      if (e.key === 'Enter' && !e.repeat) {
        var exAct = document.activeElement;
        if (exAct && (exAct.tagName === 'BUTTON' || exAct.tagName === 'SELECT' ||
            (exAct.tagName === 'INPUT' && exAct.type === 'range'))) return;
        e.preventDefault();
        resetExam({ focus: true });
        return;
      }
      if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'ShiftLeft' && e.key !== 'ShiftRight') {
        e.preventDefault();
      }
      return;
    }
    if (isExam() && exam.started && !exam.ended && performance.now() >= exam.deadline) {
      finishExam();
      return;
    }
    if (isCustom() && custom.finished) {
      if (e.key === 'Enter' && !e.repeat) {
        var cuAct = document.activeElement;
        if (cuAct && (cuAct.tagName === 'BUTTON' || cuAct.tagName === 'SELECT' ||
            (cuAct.tagName === 'INPUT' && cuAct.type === 'range'))) return;
        e.preventDefault();
        retryCustom({ focus: true });
        return;
      }
      if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'ShiftLeft' && e.key !== 'ShiftRight') {
        e.preventDefault();
      }
      return;
    }
    if (isCustom() && customTimeSeconds() > 0 && custom.started && !custom.finished &&
        performance.now() >= custom.deadline) {
      finishCustom();
      return;
    }
    if (isDefault() && defaultTest.finished) {
      if (e.key === 'Enter' && !e.repeat) {
        var dfAct = document.activeElement;
        if (dfAct && (dfAct.tagName === 'BUTTON' || dfAct.tagName === 'SELECT' ||
            (dfAct.tagName === 'INPUT' && dfAct.type === 'range'))) return;
        e.preventDefault();
        resetDefault(false, { focus: true });
        return;
      }
      if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'ShiftLeft' && e.key !== 'ShiftRight') {
        e.preventDefault();
      }
      return;
    }
    if (isDefault() && defaultTimeSeconds() > 0 && defaultTest.started && !defaultTest.finished &&
        performance.now() >= defaultTest.deadline) {
      finishDefault();
      return;
    }
    if (isPaper() && paper.finished) {
      if (e.key === 'Enter' && !e.repeat) {
        if (isPaperTabEnter() && !paper.completedPassage) {
          e.preventDefault();
          lastKeydownHandled = { at: performance.now(), text: '\n' };
          resetPaperTabShortcut();
          continuePaper();
          return;
        }
        var ppAct = document.activeElement;
        if (ppAct && (ppAct.tagName === 'BUTTON' || ppAct.tagName === 'SELECT' ||
            ppAct.tagName === 'TEXTAREA' || (ppAct.tagName === 'INPUT' && ppAct.type === 'range'))) return;
        e.preventDefault();
        lastKeydownHandled = { at: performance.now(), text: '\n' };
        resetPaperTabShortcut();
        startNewPaper();
        return;
      }
      if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'ShiftLeft' && e.key !== 'ShiftRight') {
        e.preventDefault();
      }
      return;
    }
    if (isPaper() && isPaperTimedOut()) {
      finishPaper();
      return;
    }

    /* Mirror the physical Shift layer on the visual keycaps. */
    if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      setShiftHeld(true);
      return;
    }

    var active = document.activeElement;
    if (active === el.kbGrip || active === el.kbDrag || active === el.wsDrag) return;
    if (active && (active.tagName === 'BUTTON' || active.tagName === 'SELECT' ||
        (active.tagName === 'INPUT' && active.type === 'range'))) {
      if (e.key === 'Enter' || e.key === ' ' || e.key.indexOf('Arrow') === 0) return;
    }

    /* After finishing an Adaptive round, wait explicitly for Enter before
       accepting any typing keys for the next round. */
    if (awaitingRoundEnter) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.repeat) return;
        startNextRoundAfterEnter();
        return;
      }
      if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
        setShiftHeld(true);
        return;
      }
      var awActive = document.activeElement;
      if (awActive && (awActive.tagName === 'BUTTON' || awActive.tagName === 'SELECT' ||
          (awActive.tagName === 'INPUT' && awActive.type === 'range'))) {
        return;
      }
      e.preventDefault();
      return;
    }

    /* Require explicit Enter (or click) to activate an unfocused passage
       before accepting any typing keys, across every mode. */
    if (isPaper()) {
      var pAct = document.activeElement;
      if (pAct && (pAct === el.paperPasteInput || pAct === el.paperPostInput ||
          pAct.tagName === 'SELECT')) {
        return;
      }
      if (el.paperCanvas && !el.paperCanvas.classList.contains('focused')) {
        if (e.key === 'Enter') {
          e.preventDefault();
          activatePassage();
          return;
        }
        if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
          setShiftHeld(true);
          return;
        }
        e.preventDefault();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        paperHandleBackspace(false);
        return;
      }
      if (e.key === 'Delete') {
        e.preventDefault();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          if (paper.typed.trim().length > 0) finishPaper();
        } else {
          paperAppendText('\n', null);
        }
        return;
      }
      var pCaps = syncCapsLockFromEvent(e);
      var pIsLetter = /^Key[A-Z]$/.test(e.code);
      var pShift = (pIsLetter && pCaps) ? !e.shiftKey : e.shiftKey;
      var pInfo = NT.getKeyInfo(e.code, pShift);
      if (!pInfo) return;
      e.preventDefault();
      if (document.activeElement !== el.capture) {
        try { el.capture.focus({ preventScroll: true }); } catch (err) {}
      }
      lastKeydownHandled = {
        at: performance.now(),
        text: (e.code === 'Space' || e.key === ' ') ? ' '
          : (e.key && e.key.length === 1 ? e.key : '')
      };
      paperTypeKey(pInfo.id, e.code);
      return;
    }

    if (el.textWindow && !el.textWindow.classList.contains('focused')) {
      if (e.key === 'Enter') {
        e.preventDefault();
        activatePassage();
        return;
      }
      if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
        setShiftHeld(true);
        return;
      }
      e.preventDefault();
      return;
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
    if (document.activeElement !== el.capture) {
      el.capture.focus({ preventScroll: true });
    }
    /* Guard against environments (synthetic input, soft keyboards, Playwright)
       that also fire an input event on #capture after a handled keydown. */
    lastKeydownHandled = {
      at: performance.now(),
      text: (e.code === 'Space' || e.key === ' ') ? ' '
        : (e.key && e.key.length === 1 ? e.key : '')
    };
    beginActivity();
    if (isExam() && exam.ended) return;

    if (state.settings.layout === 'traditional') {
      typeTraditional(info.id, e.code);
    } else if (state.settings.layout === 'english') {
      typeEnglish(info.id, e.code);
    } else {
      typeRoman(info.id, e.code);
    }
  }

  /* ------------------------------------------------------- text lifecycle */

  function updatePassageNavUI() {
    var show = isFiniteRound();
    var hasForward = passageHistory.index >= 0 && passageHistory.index < passageHistory.items.length - 1;
    if (el.passagePrevBtn) {
      el.passagePrevBtn.hidden = !show;
      el.passagePrevBtn.disabled = passageHistory.index <= 0;
    }
    if (el.passageNextBtn) {
      el.passageNextBtn.hidden = !(show && hasForward);
    }
  }

  function newText(opts) {
    if (awaitingRoundEnter) setAwaitingRoundEnter(false);
    if (newKeyHighlight) {
      if (newKeyHighlightRoundPending) {
        newKeyHighlightRoundPending = false;
      } else {
        clearNewKeyHighlight();
      }
    }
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
      var replay = opts && Array.isArray(opts.words) ? opts.words : null;
      session.finiteRound = true;
      session.roundTotalWords = 0;
      session.lines = makeRoundLines(replay);
      if (!session.lines.length) session.lines.push(makeLine());
      if (session.lines.length === 1) session.lines.push(makeLine());
      if (!replay && session.roundWords && session.roundWords.length) {
        if (opts && opts.discardForward && passageHistory.index >= 0) {
          passageHistory.items = passageHistory.items.slice(0, passageHistory.index + 1);
        }
        passageHistory.items.push(session.roundWords.slice());
        while (passageHistory.items.length > 20) passageHistory.items.shift();
        passageHistory.index = passageHistory.items.length - 1;
      }
    } else {
      session.finiteRound = false;
      /* On non-English layouts, pre-seed & batch-measure all 3 lines' words
         in ONE single layout pass instead of 3 separate forced layouts. */
      if (!isEnglish()) {
        if (isDefault()) {
          if (defaultReplayWords && defaultReplayIdx < defaultReplayWords.length) {
            measureBatch(defaultReplayWords.slice(defaultReplayIdx, defaultReplayIdx + 54));
          } else {
            var needDef = 54 - defaultCarryWords.length;
            for (var dfi = 0; dfi < needDef; dfi++) {
              var dfw = pickFreshDefaultWord();
              if (!dfw) break;
              defaultCarryWords.push(dfw);
            }
            if (defaultCarryWords.length) measureBatch(defaultCarryWords);
          }
        } else if (isCustom() && custom.words.length) {
          measureBatch(custom.words.slice(custom.index, custom.index + 54));
        } else if (isExam() && examSource && examSource.words.length) {
          measureBatch(examSource.words.slice(0, 54));
        }
      }
      /* Every other mode starts with the caret on Line 1 (top row); Lines 2
         and 3 below are the upcoming words. No dummy lead-in line. */
      session.lines.push(makeLine());
      session.lines.push(makeLine());
      session.lines.push(makeLine());
    }
    if (caretIdleTimer) { clearTimeout(caretIdleTimer); caretIdleTimer = 0; }
    if (el.smoothCaret) {
      el.smoothCaret.classList.remove('typing-active');
      if (el.smoothCaret._scrollAnim) {
        try { el.smoothCaret._scrollAnim.cancel(); } catch (e) {}
        el.smoothCaret._scrollAnim = null;
      }
    }
    renderLines();
    updateHints();
    updateMetrics();
    refreshStripSoon();
    updatePassageNavUI();
    scheduleRoundPrefetch();
    if (session && session.lines && !(reducedMotionMql && reducedMotionMql.matches)) {
      var swapFrames = [
        { opacity: 0.45, transform: 'translate3d(0,3px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' }
      ];
      var swapOpts = { duration: 150, easing: SWAP_EASING };
      for (var swi = 0; swi < session.lines.length; swi++) {
        var swRow = session.lines[swi]._row;
        if (!swRow || typeof swRow.animate !== 'function') continue;
        if (swRow._scrollAnim) {
          try { swRow._scrollAnim.cancel(); } catch (e) {}
        }
        swRow._scrollAnim = swRow.animate(swapFrames, swapOpts);
      }
    }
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
    state.best = { wpm: 0, accuracy: 0, score: 0, examNet: 0, examAcc: 0, examByDuration: {} };
    state.totals = { keys: 0, correct: 0, wrong: 0 };
    state.history = [];
    state.daily = {};
    state.unlock = {};
    clearNewKeyHighlight();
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
    else if (isDefault()) resetDefault();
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

  var examEndTimer = 0;
  var examClockInterval = 0;
  var lastExamClockSig = '';

  function stopExamTimers() {
    if (examEndTimer) { clearTimeout(examEndTimer); examEndTimer = 0; }
    if (examClockInterval) { clearInterval(examClockInterval); examClockInterval = 0; }
  }

  function startExamTimers(durationMs) {
    stopExamTimers();
    examEndTimer = setTimeout(function () {
      examEndTimer = 0;
      if (isExam() && exam.started && !exam.ended) finishExam();
    }, Math.max(0, durationMs));
    examClockInterval = setInterval(function () {
      if (!isExam() || !exam.started || exam.ended) {
        stopExamTimers();
        return;
      }
      if (performance.now() >= exam.deadline) {
        finishExam();
        return;
      }
      updateExamClock();
      updateMetrics();
    }, 200);
  }

  function updateExamClock() {
    if (!el.examClock) return;
    var remaining;
    if (exam.ended) remaining = 0;
    else if (exam.started) remaining = Math.max(0, exam.deadline - performance.now());
    else remaining = examDurationMs();

    var clockStr = formatClock(remaining);
    var running = !!exam.started && !exam.ended;
    var urgent = running && remaining <= 30000;
    var ended = !!exam.ended;
    var sig = clockStr + '|' + (running ? '1' : '0') + '|' + (urgent ? '1' : '0') +
      '|' + (ended ? '1' : '0');
    if (sig === lastExamClockSig) return;
    lastExamClockSig = sig;

    el.examClock.textContent = clockStr;
    el.examBar.classList.toggle('running', running);
    el.examBar.classList.toggle('urgent', urgent);
    el.examBar.classList.toggle('ended', ended);
    el.examStatus.textContent = ended
      ? 'finished' : (running ? 'time remaining' : 'starts on first key');
  }

  function syncExamPresetUI() {
    var curSec = examDurationSec();
    [el.examPresets, el.examDurationSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(
        group.querySelectorAll('button[data-seconds]'),
        function (b) {
          var active = Number(b.dataset.seconds) === curSec;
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
    var durSec = Math.round((Number(result.duration) || examDurationMs()) / 1000);
    var durKey = String(durSec);
    if (!state.best.examByDuration || typeof state.best.examByDuration !== 'object') {
      state.best.examByDuration = {};
    }
    var durBest = state.best.examByDuration[durKey] || { net: 0, acc: 0 };
    if (result.net > durBest.net) durBest.net = result.net;
    if (result.accuracy > durBest.acc) durBest.acc = result.accuracy;
    state.best.examByDuration[durKey] = durBest;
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

    var best = durBest.net > 0
      ? 'Personal best (' + formatExamDurationLabel(durSec) + '): ' +
        durBest.net.toFixed(1) + ' net WPM · ' +
        durBest.acc.toFixed(1) + '% accuracy'
      : 'Personal best: —';
    el.examBest.textContent = best;

    el.examMeta.textContent = formatExamDurationLabel(durSec) + ' · ' +
      layoutName() + (result.strict ? ' · Strict PSC' : '') + ' · ' +
      result.keys + ' keystrokes · ' + result.errors + ' errors';

    el.examModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () { focusResultModalCard(el.examModal); }, 20);
  }

  function finishExam() {
    if (!exam || !exam.started || exam.ended) return;
    stopExamTimers();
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
      t: Date.now(),
      m: 'p',
      l: layoutCode(state.settings.layout),
      d: examDurationSec(),
      w: result.net,
      g: result.gross,
      a: result.accuracy,
      c: result.keys,
      e: result.errors,
      x: examDurationSec()
    });
    lastExamClockSig = '';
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

  function resetExam(opts) {
    var replay = !!(opts && opts.replay);
    stopExamTimers();
    lastExamClockSig = '';
    clearNewKeyHighlight();
    clearRoundFocus();
    exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
    freshExamSource(replay);
    hideExamModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    el.examResultBtn.hidden = true;
    if (opts && opts.focus) {
      focusCaptureReady();
    } else {
      el.activateOverlay.classList.remove('hide');
      if (el.textWindow) el.textWindow.classList.remove('focused');
      if (document.activeElement === el.capture) {
        try { el.capture.blur(); } catch (e) {}
      }
    }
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
  var customEditorId = '';
  var customNotice = '';
  var customNoticeTimer = 0;
  var customLangFilter = 'all';
  var customSearchQuery = '';

  function detectCustomLang(raw) {
    var s = String(raw || '');
    if (/[\u0900-\u097F]/.test(s)) return 'nepali';
    if (/[A-Za-z]/.test(s)) return 'english';
    return 'other';
  }

  function activeCustomLang() {
    return isEnglish() ? 'english' : 'nepali';
  }

  function savedTextsMatchingActiveLang() {
    var want = activeCustomLang();
    return savedCustomTexts().filter(function (item) {
      return detectCustomLang(item.text) === want;
    });
  }

  function syncCustomEmptyPrompt() {
    var showEmpty = isCustom() && !custom.active;
    if (el.customEmptyPrompt) {
      el.customEmptyPrompt.hidden = !showEmpty;
      if (showEmpty) {
        var langLabel = isEnglish() ? 'English' : 'Nepali';
        if (el.customEmptyTitle) {
          el.customEmptyTitle.textContent = 'No custom text saved for ' + langLabel + ' yet';
        }
        if (el.customEmptyDesc) {
          el.customEmptyDesc.textContent = 'Add a ' + langLabel +
            ' passage or phrase to start practicing.';
        }
      }
    }
    if (el.typingArea) {
      el.typingArea.hidden = showEmpty;
    }
  }

  function savedCustomTexts() {
    return Array.isArray(state.settings.customTexts) ? state.settings.customTexts : [];
  }

  function findCustomTextById(id) {
    if (!id) return null;
    var list = savedCustomTexts();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function findCustomTextIndex(id) {
    if (!id) return -1;
    var list = savedCustomTexts();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return i;
    }
    return -1;
  }

  function autoCustomName(raw) {
    var words = String(raw || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    if (!words.length) return 'Untitled text';
    var name = words.slice(0, 5).join(' ');
    if (name.length > 40) name = name.slice(0, 37).trim() + '…';
    else if (words.length > 5) name += '…';
    return name;
  }

  function newCustomId() {
    return 'c-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e5).toString(36);
  }

  function customWordCount(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    return s ? s.split(' ').filter(Boolean).length : 0;
  }

  function setCustomNotice(msg) {
    customNotice = msg || '';
    if (customNoticeTimer) {
      clearTimeout(customNoticeTimer);
      customNoticeTimer = 0;
    }
    if (msg) {
      customNoticeTimer = setTimeout(function () {
        customNoticeTimer = 0;
        customNotice = '';
        if (el.customModal && !el.customModal.hidden) updateCustomPreview();
      }, 2800);
    }
  }

  function customTimeSeconds() {
    var s = Number(state && state.settings && state.settings.customSeconds);
    return (s === 30 || s === 60 || s === 120 || s === 300) ? s : 0;
  }

  function formatShortTime(sec) {
    if (!sec) return 'Off';
    if (sec < 60) return sec + 's';
    return (sec / 60) + 'm';
  }

  function stopCustomClock() {
    if (customClockInterval) {
      clearInterval(customClockInterval);
      customClockInterval = 0;
    }
  }

  function resetCustomTimer() {
    stopCustomClock();
    custom.started = false;
    custom.startTime = 0;
    custom.deadline = 0;
    syncCustomTimeUI();
  }

  function syncCustomTimeUI() {
    var sec = customTimeSeconds();
    var running = isCustom() && sec > 0 && custom.started && !custom.finished;
    var remMs = running ? Math.max(0, custom.deadline - performance.now()) : sec * 1000;
    if (el.customTimeBadge) {
      el.customTimeBadge.hidden = sec === 0;
      if (sec > 0) {
        el.customTimeBadge.textContent = formatClock(remMs);
        el.customTimeBadge.classList.toggle('urgent', running && remMs <= 10000);
      }
    }
    [el.customBarTimeSeg, el.customTimeSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(
        group.querySelectorAll('button[data-custom-sec]'),
        function (btn) {
          var on = Number(btn.dataset.customSec) === sec;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    });
  }

  function startCustomClock() {
    stopCustomClock();
    if (!isCustom() || customTimeSeconds() <= 0) return;
    customClockInterval = setInterval(function () {
      if (!isCustom() || !custom.started || custom.finished || customTimeSeconds() <= 0) {
        stopCustomClock();
        return;
      }
      if (performance.now() >= custom.deadline) {
        finishCustom();
        return;
      }
      syncCustomTimeUI();
      updateMetrics();
    }, 200);
  }

  function setCustomSeconds(sec) {
    var v = Number(sec);
    if (CUSTOM_TIME_STEPS.indexOf(v) === -1) return;
    state.settings.customSeconds = v;
    resetCustomTimer();
    scheduleSave();
  }

  function syncCustomNavUI() {
    var list = savedTextsMatchingActiveLang();
    if (el.customNavGroup) el.customNavGroup.hidden = !list.length;
    if (el.customPrevBtn) el.customPrevBtn.disabled = list.length < 2;
    if (el.customNextBtn) el.customNextBtn.disabled = list.length < 2;
    if (el.customDoneNext) el.customDoneNext.hidden = list.length < 2;

    if (!el.customSelect) return;
    el.customSelect.textContent = '';

    var activeItem = null;
    for (var k = 0; k < list.length; k++) {
      if (list[k].id === (custom.activeId || state.settings.customActiveId)) {
        activeItem = list[k];
        break;
      }
    }
    if (!activeItem && custom.active && custom.raw) {
      var draftOpt = document.createElement('option');
      draftOpt.value = '';
      draftOpt.textContent = custom.name || autoCustomName(custom.raw);
      el.customSelect.appendChild(draftOpt);
    }

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = item.name || autoCustomName(item.text);
      el.customSelect.appendChild(opt);
    }

    el.customSelect.value = activeItem ? activeItem.id : '';
  }

  function updateCustomSaveBtn() {
    if (!el.customSaveBtn) return;
    var hasEditing = !!(customEditorId && findCustomTextById(customEditorId));
    el.customSaveBtn.textContent = hasEditing ? 'Update' : 'Save';
    if (el.customEditorHeading) {
      el.customEditorHeading.textContent = hasEditing ? 'Edit saved passage' : 'New passage';
    }
  }

  function renderCustomSavedList() {
    if (!el.customSavedList) return;
    var all = savedCustomTexts();
    if (el.customSavedCount) el.customSavedCount.textContent = String(all.length);
    if (el.customLangFilter) {
      Array.prototype.forEach.call(
        el.customLangFilter.querySelectorAll('button[data-lang]'),
        function (btn) {
          var on = btn.dataset.lang === customLangFilter;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    }
    var q = String(customSearchQuery || '').trim().toLowerCase();
    var list = all.filter(function (item) {
      if (customLangFilter !== 'all' && detectCustomLang(item.text) !== customLangFilter) return false;
      if (q) {
        var hay = ((item.name || '') + ' ' + (item.text || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    el.customSavedList.textContent = '';

    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'custom-saved-empty';
      empty.textContent = all.length
        ? 'No saved texts match this filter.'
        : 'No saved texts yet. Paste one on the right and click Save.';
      el.customSavedList.appendChild(empty);
      updateCustomSaveBtn();
      return;
    }

    list.forEach(function (item) {
      var row = document.createElement('div');
      var isSelected = customEditorId === item.id;
      row.className = 'custom-saved-item' + (isSelected ? ' active' : '');
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', isSelected ? 'true' : 'false');

      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'custom-saved-main';
      main.addEventListener('click', function () {
        loadDraftIntoEditor(item);
      });
      main.addEventListener('dblclick', function () {
        selectCustomText(item.id, true);
      });

      var nameEl = document.createElement('span');
      nameEl.className = 'custom-saved-name';
      nameEl.textContent = item.name || autoCustomName(item.text);
      main.appendChild(nameEl);

      var wc = customWordCount(item.text);
      var lang = detectCustomLang(item.text);
      var metaEl = document.createElement('span');
      metaEl.className = 'custom-saved-meta';
      if (lang === 'nepali' || lang === 'english') {
        var tag = document.createElement('span');
        tag.className = 'custom-lang-tag';
        tag.textContent = lang === 'english' ? 'EN' : 'NE';
        metaEl.appendChild(tag);
      }
      var metaParts = [wc + ' word' + (wc === 1 ? '' : 's')];
      if (item.loop) metaParts.push('loop');
      if (item.shuffle) metaParts.push('shuffle');
      metaEl.appendChild(document.createTextNode(metaParts.join(' · ')));
      main.appendChild(metaEl);

      var actions = document.createElement('div');
      actions.className = 'custom-saved-actions';

      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'custom-saved-use';
      useBtn.textContent = 'Type';
      useBtn.setAttribute('aria-label', 'Type ' + nameEl.textContent);
      useBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        selectCustomText(item.id, true);
      });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'custom-saved-del';
      delBtn.textContent = '×';
      delBtn.title = 'Delete saved text';
      delBtn.setAttribute('aria-label', 'Delete ' + nameEl.textContent);
      delBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        deleteCustomText(item.id);
      });

      actions.appendChild(useBtn);
      actions.appendChild(delBtn);

      row.appendChild(main);
      row.appendChild(actions);
      el.customSavedList.appendChild(row);
    });

    updateCustomSaveBtn();
  }

  function loadDraftIntoEditor(item) {
    customNotice = '';
    if (item) {
      customEditorId = item.id;
      if (el.customNameInput) el.customNameInput.value = item.name || '';
      if (el.customTextarea) el.customTextarea.value = item.text || '';
      if (el.customLoopToggle) el.customLoopToggle.setAttribute('aria-checked', item.loop ? 'true' : 'false');
      if (el.customShuffleToggle) el.customShuffleToggle.setAttribute('aria-checked', item.shuffle ? 'true' : 'false');
    } else {
      customEditorId = '';
      if (el.customNameInput) el.customNameInput.value = '';
      if (el.customTextarea) el.customTextarea.value = '';
      if (el.customLoopToggle) el.customLoopToggle.setAttribute('aria-checked', 'false');
      if (el.customShuffleToggle) el.customShuffleToggle.setAttribute('aria-checked', 'false');
    }
    updateCustomPreview();
    renderCustomSavedList();
  }

  var lastNepaliLayout = 'romanized';

  function layoutNameFor(layout) {
    if (layout === 'traditional') return 'Nepali Traditional';
    if (layout === 'english') return 'English QWERTY';
    return 'Nepali Romanized';
  }

  function targetLayoutForCustomText(raw) {
    var lang = detectCustomLang(raw);
    if (lang === 'english') return 'english';
    if (lang === 'nepali') {
      return isEnglish() ? (lastNepaliLayout === 'traditional' ? 'traditional' : 'romanized')
        : state.settings.layout;
    }
    return state.settings.layout;
  }

  function switchLayoutForCustom(targetLayout) {
    if (!targetLayout || LAYOUTS.indexOf(targetLayout) === -1) return false;
    if (targetLayout === state.settings.layout) return false;
    lastRoundMetrics = null;
    clearRoundFocus();
    clearNewKeyHighlight();
    state.settings.layout = targetLayout;
    if (targetLayout === 'romanized' || targetLayout === 'traditional') {
      lastNepaliLayout = targetLayout;
    }
    invalidateAdaptive();
    clearMeasureCache();
    shiftHeld = false;
    if (state.settings.targetWpmCustom !== true) {
      state.settings.targetWpm = defaultTargetWpmFor(targetLayout);
    }
    buildKeyboard();
    buildStrip();
    syncSettingsUI();
    return true;
  }

  function applyCustomPayload(raw, name, activeId, loop, shuffle) {
    var draft = String(raw || '').slice(0, 20000);
    var res = sanitizeCustom(draft);
    if (!res.text) return null;
    var baseWords = res.text.split(/\s+/).filter(Boolean);
    custom.raw = draft;
    custom.name = name || '';
    custom.activeId = activeId || '';
    custom.loop = !!loop;
    custom.shuffle = !!shuffle;
    custom.removed = res.removed;
    custom.rawWords = baseWords;
    custom.words = custom.shuffle ? shuffleWordList(baseWords) : baseWords.slice();
    custom.index = 0;
    custom.finished = false;
    custom.active = true;
    resetCustomTimer();

    state.settings.customText = custom.raw;
    state.settings.customLoop = custom.loop;
    state.settings.customShuffle = custom.shuffle;
    state.settings.customActiveId = custom.activeId;
    return res;
  }

  function saveCustomDraft() {
    if (!el.customTextarea) return;
    var draft = el.customTextarea.value.slice(0, 20000);
    var targetLayout = targetLayoutForCustomText(draft);
    var res = sanitizeCustom(draft, targetLayout);
    if (!res.text) { updateCustomPreview(); return; }

    var name = el.customNameInput ? el.customNameInput.value.trim().slice(0, 80) : '';
    if (!name) name = autoCustomName(draft);
    var loop = el.customLoopToggle ? el.customLoopToggle.getAttribute('aria-checked') === 'true' : false;
    var shuffle = el.customShuffleToggle ? el.customShuffleToggle.getAttribute('aria-checked') === 'true' : false;

    if (!Array.isArray(state.settings.customTexts)) state.settings.customTexts = [];
    var existing = customEditorId ? findCustomTextById(customEditorId) : null;
    var label;

    if (existing) {
      existing.name = name;
      existing.text = draft;
      existing.loop = loop;
      existing.shuffle = shuffle;
      existing.updatedAt = Date.now();
      if (custom.activeId === existing.id) {
        custom.name = name;
        custom.loop = loop;
        custom.shuffle = shuffle;
      }
      label = 'Updated "' + name + '"';
    } else {
      if (state.settings.customTexts.length >= 50) {
        setCustomNotice('Limit reached (50 saved texts). Delete one first.');
        updateCustomPreview();
        return;
      }
      var item = {
        id: newCustomId(),
        name: name,
        text: draft,
        loop: loop,
        shuffle: shuffle,
        updatedAt: Date.now()
      };
      state.settings.customTexts.push(item);
      customEditorId = item.id;
      label = 'Saved "' + name + '"';
    }

    if (el.customNameInput) el.customNameInput.value = name;
    state.settings.customActiveId = customEditorId;
    scheduleSave();
    renderCustomSavedList();
    syncCustomNavUI();
    setCustomNotice(label);
    updateCustomPreview();
  }

  function deleteCustomText(id) {
    var list = savedCustomTexts();
    var idx = findCustomTextIndex(id);
    if (idx === -1) return;
    var removedName = list[idx].name || autoCustomName(list[idx].text);
    list.splice(idx, 1);
    if (customEditorId === id) customEditorId = '';
    if (custom.activeId === id) {
      custom.activeId = '';
      custom.name = '';
    }
    if (state.settings.customActiveId === id) {
      state.settings.customActiveId = '';
    }
    scheduleSave();
    renderCustomSavedList();
    syncCustomNavUI();
    if (isCustom()) updateCustomStatus();
    setCustomNotice('Deleted "' + removedName + '"');
    updateCustomPreview();
  }

  function selectCustomText(id, startNow) {
    var item = findCustomTextById(id);
    if (!item) {
      if (!id) openCustomModal();
      return false;
    }
    if (startNow) {
      switchLayoutForCustom(targetLayoutForCustomText(item.text));
    }
    var res = applyCustomPayload(item.text, item.name, item.id, item.loop, item.shuffle);
    if (!res) {
      openCustomModal();
      loadDraftIntoEditor(item);
      return false;
    }
    customEditorId = item.id;
    if (startNow) {
      state.settings.mode = 'custom';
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
    } else {
      scheduleSave();
      syncCustomNavUI();
      updateCustomStatus();
    }
    return true;
  }

  function stepCustomText(delta) {
    var list = savedTextsMatchingActiveLang();
    if (list.length < 2) return;
    var activeId = custom.activeId || state.settings.customActiveId;
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === activeId) { idx = i; break; }
    }
    if (idx === -1) idx = delta > 0 ? -1 : 0;
    var nextIdx = (idx + delta + list.length) % list.length;
    selectCustomText(list[nextIdx].id, true);
  }

  function layoutName() {
    return layoutNameFor(state.settings.layout);
  }

  function updateCustomStatus() {
    if (!el.customStatus) return;
    if (!custom.words.length) { el.customStatus.textContent = 'no passage yet'; return; }
    var done = session ? session.wordsCorrect + session.wordsWrong : 0;
    var total = custom.words.length;
    var parts = [];
    if (custom.name) parts.push(custom.name);
    parts.push(custom.loop ? 'loop · ' + done + ' words'
      : Math.min(done, total) + ' / ' + total + ' words');
    if (custom.shuffle) parts.push('shuffle');
    if (custom.removed) parts.push(custom.removed + ' unsupported removed');
    el.customStatus.textContent = parts.join(' · ');
  }

  function updateCustomPreview() {
    if (!el.customTextarea) return;
    var raw = el.customTextarea.value;
    var targetLayout = targetLayoutForCustomText(raw);
    var targetName = layoutNameFor(targetLayout);
    var targetIsEn = targetLayout === 'english';
    el.customTextarea.lang = targetIsEn ? 'en' : 'ne';
    el.customTextarea.placeholder = isEnglish()
      ? 'Paste an English or Nepali passage…'
      : 'यहाँ नेपाली अनुच्छेद वा English passage टाँस्नुहोस्…';
    if (el.customLayoutBadge) el.customLayoutBadge.textContent = targetName;
    var res = sanitizeCustom(raw, targetLayout);
    var words = res.text ? res.text.split(/\s+/).filter(Boolean).length : 0;
    if (el.customStatsInline) {
      el.customStatsInline.textContent = words + ' word' + (words === 1 ? '' : 's') +
        ' · ' + raw.length + ' char' + (raw.length === 1 ? '' : 's');
    }
    var notes = [];
    if (customNotice) notes.push(customNotice);
    if (res.removed) {
      notes.push(res.removed + ' unsupported character' +
        (res.removed === 1 ? '' : 's') + ' removed for ' + targetName);
    }
    if (!res.text) {
      notes.push(raw.trim()
        ? 'No typeable characters for ' + targetName + '. Paste matching text.'
        : 'Paste or type a passage to begin.');
    } else if (targetLayout !== state.settings.layout) {
      notes.push('Ready · will switch to ' + targetName);
    } else {
      notes.push('Ready for ' + targetName);
    }
    el.customNote.textContent = notes.join(' · ');
    el.customStart.disabled = !res.text;
    if (el.customSaveBtn) el.customSaveBtn.disabled = !res.text;
  }

  function hideCustomDoneModal() {
    if (!el.customDoneModal || el.customDoneModal.hidden) return;
    el.customDoneModal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function openCustomModal() {
    if (!el.customModal) return;
    closeSettings();
    closeProfilePop();
    hideCustomDoneModal();
    customNotice = '';
    var activeItem = findCustomTextById(custom.activeId || state.settings.customActiveId);
    if (activeItem) {
      customEditorId = activeItem.id;
      if (el.customNameInput) el.customNameInput.value = activeItem.name || '';
      el.customTextarea.value = activeItem.text || '';
      el.customLoopToggle.setAttribute('aria-checked', activeItem.loop ? 'true' : 'false');
      if (el.customShuffleToggle) {
        el.customShuffleToggle.setAttribute('aria-checked', activeItem.shuffle ? 'true' : 'false');
      }
    } else {
      customEditorId = '';
      if (el.customNameInput) el.customNameInput.value = custom.name || '';
      el.customTextarea.value = custom.raw || state.settings.customText || '';
      var loop = custom.active ? custom.loop : !!state.settings.customLoop;
      var shuffle = custom.active ? custom.shuffle : !!state.settings.customShuffle;
      el.customLoopToggle.setAttribute('aria-checked', loop ? 'true' : 'false');
      if (el.customShuffleToggle) {
        el.customShuffleToggle.setAttribute('aria-checked', shuffle ? 'true' : 'false');
      }
    }
    renderCustomSavedList();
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
      setTimeout(function () { focusResultModalCard(el.customDoneModal); }, 20);
      return;
    }
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function startCustomSession() {
    var draft = el.customTextarea.value;
    var loop = el.customLoopToggle.getAttribute('aria-checked') === 'true';
    var shuffle = el.customShuffleToggle
      ? el.customShuffleToggle.getAttribute('aria-checked') === 'true' : false;
    var matched = customEditorId ? findCustomTextById(customEditorId) : null;
    var name = el.customNameInput ? el.customNameInput.value.trim().slice(0, 80) : '';
    var activeId = matched ? matched.id : '';
    if (!name && matched) name = matched.name || '';
    var targetLayout = targetLayoutForCustomText(draft);
    if (!sanitizeCustom(draft, targetLayout).text) {
      updateCustomPreview();
      return;
    }
    switchLayoutForCustom(targetLayout);
    if (!applyCustomPayload(draft, name, activeId, loop, shuffle)) {
      updateCustomPreview();
      return;
    }

    state.settings.mode = 'custom';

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
    var wantLang = activeCustomLang();
    var list = savedTextsMatchingActiveLang();
    var active = findCustomTextById(state.settings.customActiveId);
    if (active && detectCustomLang(active.text) === wantLang &&
        applyCustomPayload(active.text, active.name, active.id, active.loop, active.shuffle)) {
      return true;
    }
    if (list.length &&
        applyCustomPayload(list[0].text, list[0].name, list[0].id, list[0].loop, list[0].shuffle)) {
      return true;
    }
    if (state.settings.customText && detectCustomLang(state.settings.customText) === wantLang &&
        applyCustomPayload(state.settings.customText, '', '', !!state.settings.customLoop,
          !!state.settings.customShuffle)) {
      return true;
    }
    custom.active = false;
    custom.rawWords = [];
    custom.words = [];
    custom.raw = '';
    custom.name = '';
    custom.activeId = '';
    custom.index = 0;
    custom.finished = false;
    return false;
  }

  function retryCustom(opts) {
    if (!custom.rawWords.length) return;
    custom.words = custom.shuffle ? shuffleWordList(custom.rawWords) : custom.rawWords.slice();
    custom.index = 0;
    custom.finished = false;
    resetCustomTimer();
    hideCustomDoneModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    if (opts && opts.focus) {
      focusCaptureReady();
    } else {
      el.activateOverlay.classList.remove('hide');
      if (el.textWindow) el.textWindow.classList.remove('focused');
      if (document.activeElement === el.capture) {
        try { el.capture.blur(); } catch (e) {}
      }
    }
    newText();
    updateMetrics();
  }

  function finishCustom() {
    if (!custom.active || custom.finished) return;
    var s = liveStats();
    var acc = s.keys ? session.correctKeys / s.keys : 1;
    if (s.ms >= 5000 && s.keys >= 5) {
      var customGross = s.ms > 0 ? (s.keys / 5) / (s.ms / 60000) : 0;
      pushHistory({
        t: Date.now(),
        m: 'c',
        l: layoutCode(state.settings.layout),
        d: s.ms / 1000,
        w: s.wpm,
        g: customGross,
        a: acc * 100,
        c: s.keys,
        e: session.wrongKeys || 0,
        x: 0
      });
    }

    custom.finished = true;
    stopCustomClock();
    syncCustomTimeUI();
    el.capture.readOnly = true;
    try { el.capture.blur(); } catch (e) {}
    el.activateOverlay.classList.add('hide');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();

    if (el.customDoneTitle) el.customDoneTitle.textContent = 'Passage complete';
    el.customDoneWpm.textContent = String(Math.round(s.wpm));
    el.customDoneAccuracy.textContent = Math.round(acc * 100) + '%';
    el.customDoneScore.textContent = String(s.score);
    el.customDoneTime.textContent = formatClock(s.ms);
    if (el.customRetry) el.customRetry.textContent = 'Retry';
    if (el.customNewText) el.customNewText.hidden = false;

    el.customDoneModal.hidden = false;
    if (el.customDoneNext) el.customDoneNext.hidden = savedCustomTexts().length < 2;
    document.body.classList.add('modal-open');
    updateMetrics();
    setTimeout(function () { focusResultModalCard(el.customDoneModal); }, 20);
  }

  /* ----------------------------------------------------------- paper mode */

  var paper = {
    started: false,
    finished: false,
    resumed: false,
    completedPassage: false,
    startTime: 0,
    endTime: 0,
    deadline: 0,
    segmentRemainingMs: 0,
    priorMs: 0,
    loggedDailyMs: 0,
    typed: '',
    keystrokes: 0,
    backspaces: 0,
    keyTimes: [],
    timerHandle: 0,
    typingTimer: 0,
    scrollRaf: 0,
    refScrollRaf: 0,
    peekOpen: true,
    refHiddenByUser: false,
    renderedRefSig: '',
    refWords: [],
    refWordEls: [],
    cachedMatchSig: '',
    cachedMatch: null,
    result: null
  };

  function paperSource() {
    var src = state && state.settings && state.settings.paperSource;
    return (src === 'psc' || src === 'custom' || src === 'none') ? src : 'psc';
  }

  function paperTimeSeconds() {
    var sec = Number(state && state.settings && state.settings.paperSeconds);
    return (sec === 0 || sec === 30 || sec === 60 || sec === 120 || sec === 300) ? sec : 300;
  }

  function isPaperTimedOut() {
    return paper.started && !paper.finished && paper.deadline > 0 &&
      performance.now() >= paper.deadline;
  }

  function splitPaperWords(raw) {
    var norm = NT.normalize(String(raw || '')).replace(/\s+/g, ' ').trim();
    return norm ? norm.split(' ') : [];
  }

  function paperPreviewTitle(prefix, text, maxLen) {
    var words = splitPaperWords(text);
    var snippet = words.slice(0, 6).join(' ');
    if (snippet.length > (maxLen || 38)) snippet = snippet.slice(0, (maxLen || 38) - 1).trim() + '…';
    else if (words.length > 6) snippet += '…';
    return prefix ? (prefix + ' · ' + snippet) : snippet;
  }

  function paperRefList() {
    var src = paperSource();
    if (src === 'psc') {
      var pool = isEnglish()
        ? (Array.isArray(NT.ENGLISH_PSC_PASSAGES) ? NT.ENGLISH_PSC_PASSAGES : [])
        : (Array.isArray(NT.PSC_PASSAGES) ? NT.PSC_PASSAGES : []);
      var pfx = isEnglish() ? 'PSC EN #' : 'PSC #';
      return pool.map(function (txt, idx) {
        return {
          id: (isEnglish() ? 'psc-en-' : 'psc-ne-') + (idx + 1),
          name: paperPreviewTitle(pfx + (idx + 1), txt, 34),
          text: txt,
          isPsc: true
        };
      });
    }
    if (src === 'custom') {
      var items = [];
      var pasted = (state.settings.paperCustomText || '').trim();
      if (pasted) {
        items.push({
          id: 'paper-pasted',
          name: 'Pasted · ' + autoCustomName(pasted),
          text: pasted,
          isPsc: false
        });
      }
      var lang = activeCustomLang();
      var saved = savedCustomTexts();
      for (var i = 0; i < saved.length; i++) {
        var it = saved[i];
        var dLang = detectCustomLang(it.text);
        if (dLang === lang || dLang === 'other') {
          items.push({
            id: 'cust-' + it.id,
            name: it.name || autoCustomName(it.text),
            text: it.text,
            isPsc: false
          });
        }
      }
      if (!items.length && state.settings.customText && state.settings.customText.trim()) {
        var ct = state.settings.customText.trim();
        var cLang = detectCustomLang(ct);
        if (cLang === lang || cLang === 'other') {
          items.push({
            id: 'cust-legacy',
            name: autoCustomName(ct),
            text: ct,
            isPsc: false
          });
        }
      }
      return items;
    }
    return [];
  }

  function currentPaperRef() {
    if (paperSource() === 'none') return null;
    var list = paperRefList();
    if (!list.length) return null;
    var wantId = state.settings.paperRefId;
    if (wantId) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === wantId) return list[i];
      }
    }
    return list[0];
  }

  function stopPaperTimers() {
    if (paper.timerHandle) { clearInterval(paper.timerHandle); paper.timerHandle = 0; }
    if (paper.typingTimer) { clearTimeout(paper.typingTimer); paper.typingTimer = 0; }
    if (paper.scrollRaf) { cancelAnimationFrame(paper.scrollRaf); paper.scrollRaf = 0; }
    if (paper.refScrollRaf) { cancelAnimationFrame(paper.refScrollRaf); paper.refScrollRaf = 0; }
  }

  function updatePaperScrollShadows() {
    if (!el.paperScroll) return;
    var sc = el.paperScroll;
    var topMore = sc.scrollTop > 4;
    var botMore = (sc.scrollTop + sc.clientHeight) < (sc.scrollHeight - 4);
    sc.classList.toggle('has-more-top', topMore);
    sc.classList.toggle('has-more-bottom', botMore);
  }

  function scrollPaperCaretIntoView(instant) {
    if (!el.paperScroll || !el.paperCaret) return;
    if (paper.scrollRaf) cancelAnimationFrame(paper.scrollRaf);
    paper.scrollRaf = requestAnimationFrame(function () {
      paper.scrollRaf = 0;
      if (!el.paperScroll || !el.paperCaret) return;
      var sc = el.paperScroll;
      var cRect = el.paperCaret.getBoundingClientRect();
      var sRect = sc.getBoundingClientRect();
      if (!sRect.height) return;
      var caretTop = (cRect.top - sRect.top) + sc.scrollTop;
      var lineH = Math.max(cRect.height || 0, (state.settings.fontSize || 24) * 1.9);
      var caretBottom = caretTop + lineH;
      var bottomMargin = Math.max(44, lineH * 1.4);
      var topMargin = Math.max(18, lineH * 0.55);
      var target = null;

      if (caretBottom > sc.scrollTop + sc.clientHeight - bottomMargin) {
        target = Math.max(0, caretBottom - sc.clientHeight + bottomMargin);
      } else if (caretTop < sc.scrollTop + topMargin) {
        target = Math.max(0, caretTop - topMargin);
      }

      if (target !== null && Math.abs(target - sc.scrollTop) > 1) {
        var reduced = false;
        try {
          reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) {}
        if (sc.scrollTo) {
          sc.scrollTo({ top: target, behavior: (instant || reduced) ? 'auto' : 'smooth' });
        } else {
          sc.scrollTop = target;
        }
      }
      updatePaperScrollShadows();
    });
  }

  function paperElapsedMs(now) {
    if (!paper.started) return paper.priorMs || 0;
    var refNow = paper.finished ? paper.endTime : (now != null ? now : performance.now());
    var effectiveEnd = (paper.deadline > 0 && refNow >= paper.deadline) ? paper.deadline : refNow;
    var segMs = Math.max(0, effectiveEnd - paper.startTime);
    return (paper.priorMs || 0) + segMs;
  }

  function syncPaperTimeSegments() {
    var curSec = paperTimeSeconds();
    [el.paperTimeSeg, el.paperContinueTimeSeg].forEach(function (group) {
      if (!group) return;
      Array.prototype.forEach.call(
        group.querySelectorAll('button[data-paper-sec]'),
        function (b) {
          var on = Number(b.dataset.paperSec) === curSec;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    });
  }

  function nextPaperContinueSpanMs() {
    var limitSec = paperTimeSeconds();
    if (limitSec <= 0) return 0;
    return (paper.segmentRemainingMs > 1000) ? paper.segmentRemainingMs : (limitSec * 1000);
  }

  function syncPaperContinueButtonLabel() {
    if (!el.paperContinueBtn) return;
    var spanMs = nextPaperContinueSpanMs();
    el.paperContinueBtn.textContent = spanMs > 0
      ? ('Continue (' + formatClock(spanMs) + ')')
      : 'Continue (Off)';
  }

  function syncPaperClockUI() {
    if (!el.paperTimeBadge || !el.paperBar) return;
    var limitSec = paperTimeSeconds();
    var hasDeadline = paper.started ? (paper.deadline > 0) : (limitSec > 0);
    var displayMs = 0;
    if (!paper.started && !(paper.priorMs > 0)) {
      displayMs = hasDeadline ? limitSec * 1000 : 0;
    } else if (hasDeadline) {
      var refNow = paper.finished ? paper.endTime : performance.now();
      displayMs = Math.max(0, paper.deadline - refNow);
    } else {
      displayMs = paperElapsedMs();
    }
    var running = !!paper.started && !paper.finished;
    var urgent = running && hasDeadline && displayMs <= 30000;
    el.paperTimeBadge.textContent = hasDeadline
      ? formatClock(displayMs)
      : ((paper.started || paper.priorMs > 0) ? formatClock(displayMs) : 'Off');
    el.paperBar.classList.toggle('running', running);
    el.paperBar.classList.toggle('urgent', urgent);
    el.paperBar.classList.toggle('ended', !!paper.finished);

    if (el.paperStatus) {
      if (paper.finished) {
        el.paperStatus.textContent = 'completed';
      } else if (running) {
        el.paperStatus.textContent = paper.resumed
          ? (hasDeadline ? 'continuing · time remaining' : 'continuing · untimed')
          : (hasDeadline ? 'time remaining' : 'typing freely');
      } else {
        var src = paperSource();
        el.paperStatus.textContent = src === 'none'
          ? 'free blank sheet · starts on first key'
          : 'blank exam sheet · starts on first key';
      }
    }
  }

  function syncPaperRefUI() {
    var src = paperSource();
    var showStrip = isPaper() && src !== 'none';
    if (el.paperRefStrip) el.paperRefStrip.hidden = !showStrip;
    if (el.paperPasteRefBtn) el.paperPasteRefBtn.hidden = src !== 'custom';
    if (el.paperRefShuffleBtn) el.paperRefShuffleBtn.hidden = src !== 'psc';

    if (el.paperSourceSeg) {
      Array.prototype.forEach.call(
        el.paperSourceSeg.querySelectorAll('button[data-paper-source]'),
        function (b) {
          var on = b.dataset.paperSource === src;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    }

    syncPaperTimeSegments();

    if (!showStrip) {
      paper.peekOpen = false;
      paper.renderedRefSig = '';
      paper.refWords = [];
      paper.refWordEls = [];
      paper.cachedMatchSig = '';
      paper.cachedMatch = null;
      if (el.paperPeekSheet) el.paperPeekSheet.hidden = true;
      if (el.paperPasteDrawer) el.paperPasteDrawer.hidden = true;
      if (el.paperPeekBtn) {
        el.paperPeekBtn.setAttribute('aria-pressed', 'false');
        el.paperPeekBtn.textContent = 'Show passage';
      }
      return;
    }

    paper.peekOpen = !paper.refHiddenByUser;

    var list = paperRefList();
    if (el.paperRefSelect) {
      el.paperRefSelect.innerHTML = '';
      if (!list.length) {
        var emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = src === 'custom' ? 'No custom text yet — click Paste text' : 'No passages available';
        el.paperRefSelect.appendChild(emptyOpt);
        el.paperRefSelect.disabled = true;
      } else {
        el.paperRefSelect.disabled = false;
        list.forEach(function (item) {
          var opt = document.createElement('option');
          opt.value = item.id;
          opt.textContent = item.name;
          el.paperRefSelect.appendChild(opt);
        });
      }
    }

    var ref = currentPaperRef();
    if (ref) {
      state.settings.paperRefId = ref.id;
      if (el.paperRefSelect) el.paperRefSelect.value = ref.id;
      var wordsList = splitPaperWords(ref.text);
      var wc = wordsList.length;
      if (el.paperRefMeta) el.paperRefMeta.textContent = wc + ' words';
      if (el.paperPeekTitle) el.paperPeekTitle.textContent = 'Reference passage · ' + ref.name;
      if (el.paperPeekBody) {
        var refSig = ref.id + '|' + (isEnglish() ? 'en' : 'ne') + '|' + ref.text.length;
        if (paper.renderedRefSig !== refSig) {
          paper.renderedRefSig = refSig;
          paper.refWords = wordsList;
          paper.refWordEls = [];
          el.paperPeekBody.innerHTML = '';
          el.paperPeekBody.setAttribute('lang', isEnglish() ? 'en' : 'ne');
          var rFrag = document.createDocumentFragment();
          for (var wi = 0; wi < wordsList.length; wi++) {
            if (wi > 0) rFrag.appendChild(document.createTextNode(' '));
            var wSpan = document.createElement('span');
            wSpan.className = 'paper-ref-word';
            wSpan.textContent = wordsList[wi];
            paper.refWordEls.push(wSpan);
            rFrag.appendChild(wSpan);
          }
          el.paperPeekBody.appendChild(rFrag);
          el.paperPeekBody.scrollTop = 0;
        }
      }
      if (el.paperCopyRefBtn) el.paperCopyRefBtn.disabled = false;
      if (el.paperPeekBtn) el.paperPeekBtn.disabled = false;
    } else {
      paper.renderedRefSig = '';
      paper.refWords = [];
      paper.refWordEls = [];
      paper.cachedMatchSig = '';
      paper.cachedMatch = null;
      if (el.paperRefMeta) el.paperRefMeta.textContent = '0 words';
      if (el.paperPeekBody) el.paperPeekBody.textContent = '';
      if (el.paperCopyRefBtn) el.paperCopyRefBtn.disabled = true;
      if (el.paperPeekBtn) el.paperPeekBtn.disabled = true;
      paper.peekOpen = false;
    }

    if (el.paperPeekBtn) {
      el.paperPeekBtn.setAttribute('aria-pressed', paper.peekOpen ? 'true' : 'false');
      el.paperPeekBtn.textContent = paper.peekOpen ? 'Hide' : 'Show passage';
    }
    if (el.paperPeekSheet) el.paperPeekSheet.hidden = !(showStrip && paper.peekOpen && !!ref);
  }

  function renderPaperCanvas() {
    if (!el.paperCanvas) return;
    el.paperCanvas.setAttribute('lang', isEnglish() ? 'en' : 'ne');
    el.paperCanvas.setAttribute('data-caret', currentCaretStyle());
    el.paperCanvas.style.setProperty('--paper-fs', clampFontSize(state.settings.fontSize) + 'px');
    if (el.paperTypedText) el.paperTypedText.textContent = paper.typed;
    var hasText = paper.typed.length > 0;
    if (el.paperPlaceholder) {
      el.paperPlaceholder.hidden = hasText;
      if (!hasText) {
        var focused = el.paperCanvas.classList.contains('focused');
        el.paperPlaceholder.textContent = focused
          ? (paperSource() === 'none'
              ? 'Start typing freely on a blank sheet…'
              : 'Blank sheet ready — start typing your passage…')
          : 'Click or press Enter to start typing on a blank sheet…';
      }
    }

    var trimmed = paper.typed.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;
    var chars = paper.typed.length;
    if (el.paperLiveWords) el.paperLiveWords.textContent = words + (words === 1 ? ' word' : ' words');
    if (el.paperLiveChars) el.paperLiveChars.textContent = chars + (chars === 1 ? ' char' : ' chars');
    if (el.paperLiveBackspaces) el.paperLiveBackspaces.textContent = paper.backspaces + (paper.backspaces === 1 ? ' backspace' : ' backspaces');

    if (el.paperFinishBtn) {
      el.paperFinishBtn.hidden = !!paper.finished;
      el.paperFinishBtn.disabled = !hasText && !paper.started;
    }
    if (el.paperContinueBarBtn) {
      el.paperContinueBarBtn.hidden = !paper.finished || !!paper.completedPassage;
    }
    if (el.paperResultBtn) {
      el.paperResultBtn.hidden = !paper.finished || !paper.result;
    }
    el.paperCanvas.classList.toggle('locked', !!paper.finished);
  }

  function computePaperConsistency(times) {
    if (!times || times.length < 4) return 100;
    var diffs = [];
    for (var i = 1; i < times.length; i++) {
      var dt = times[i] - times[i - 1];
      if (dt >= 25 && dt <= 2500) diffs.push(dt);
    }
    if (diffs.length < 3) return 100;
    var sum = 0;
    for (var j = 0; j < diffs.length; j++) sum += diffs[j];
    var mean = sum / diffs.length;
    var sq = 0;
    for (var k = 0; k < diffs.length; k++) sq += Math.pow(diffs[k] - mean, 2);
    var cv = Math.sqrt(sq / diffs.length) / (mean || 1);
    return Math.max(0, Math.min(100, Math.round((1 - Math.min(1, cv)) * 100)));
  }

  function updatePaperLiveMetrics() {
    var elapsedMs = (paper.started || paper.priorMs > 0)
      ? Math.max(1000, paperElapsedMs())
      : 0;
    var chars = paper.typed.length;
    var rawWpm = elapsedMs > 0 ? ((chars / 5) / (elapsedMs / 60000)) : 0;
    var con = computePaperConsistency(paper.keyTimes);
    var trimmed = paper.typed.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;

    if (el.wpmValue) el.wpmValue.textContent = String(Math.round(rawWpm));
    if (el.accValue) {
      el.accValue.textContent = (paper.finished && paper.result && paper.result.hasRef)
        ? String(Math.round(paper.result.accuracy))
        : '—';
    }
    if (el.consistencyValue) el.consistencyValue.textContent = String(Math.round(con));
    if (el.scoreLabel) el.scoreLabel.textContent = 'Words';
    if (el.scoreUnit) el.scoreUnit.textContent = '';
    if (el.scoreValue) el.scoreValue.textContent = String(words);
    if (el.speedStat) el.speedStat.title = 'live raw speed (graded after completion)';
  }

  function startPaperClockInterval() {
    if (paper.timerHandle) clearInterval(paper.timerHandle);
    paper.timerHandle = setInterval(function () {
      if (!isPaper() || !paper.started || paper.finished) return;
      if (isPaperTimedOut()) {
        finishPaper();
        return;
      }
      syncPaperClockUI();
      updatePaperLiveMetrics();
    }, 150);
  }

  function startPaperIfNeeded() {
    if (paper.started) return;
    var now = performance.now();
    paper.started = true;
    paper.startTime = now;
    var limitSec = paperTimeSeconds();
    paper.deadline = limitSec > 0 ? (now + limitSec * 1000) : 0;
    startPaperClockInterval();
    syncPaperClockUI();
  }

  function pulsePaperTyping() {
    if (!el.paperCanvas) return;
    el.paperCanvas.classList.add('is-typing');
    if (paper.typingTimer) clearTimeout(paper.typingTimer);
    paper.typingTimer = setTimeout(function () {
      if (el.paperCanvas) el.paperCanvas.classList.remove('is-typing');
    }, 450);
  }

  function scrollPaperRefToWord(wordIdx, instant) {
    if (!el.paperPeekBody || !paper.peekOpen || !paper.refWordEls.length) return;
    var body = el.paperPeekBody;
    if (body.scrollHeight <= body.clientHeight + 2) return;
    var clamped = Math.max(0, Math.min(paper.refWordEls.length - 1, wordIdx));
    var lookIdx = Math.min(paper.refWordEls.length - 1, clamped + 2);
    if (paper.refScrollRaf) cancelAnimationFrame(paper.refScrollRaf);
    paper.refScrollRaf = requestAnimationFrame(function () {
      paper.refScrollRaf = 0;
      if (!el.paperPeekBody || !paper.refWordEls.length) return;
      var curEl = paper.refWordEls[clamped];
      var lookEl = paper.refWordEls[lookIdx];
      if (!curEl || !lookEl) return;
      var bRect = body.getBoundingClientRect();
      if (!bRect.height) return;
      var cRect = curEl.getBoundingClientRect();
      var lRect = lookEl.getBoundingClientRect();
      var lineH = Math.max(cRect.height || 0, 26);
      var cTop = (cRect.top - bRect.top) + body.scrollTop;
      var lBottom = (lRect.bottom - bRect.top) + body.scrollTop;
      var target = null;

      if (lBottom > body.scrollTop + body.clientHeight - 4) {
        target = Math.max(0, cTop - lineH * 0.9);
      } else if (cTop < body.scrollTop + 2) {
        target = Math.max(0, cTop - 4);
      }

      if (target !== null && Math.abs(target - body.scrollTop) > 2) {
        var reduced = false;
        try {
          reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) {}
        if (body.scrollTo) {
          body.scrollTo({ top: target, behavior: (instant || reduced) ? 'auto' : 'smooth' });
        } else {
          body.scrollTop = target;
        }
      }
    });
  }

  function getPaperLiveMatch(typedWords) {
    var refWords = paper.refWords;
    if (!refWords || !refWords.length || !typedWords || !typedWords.length) return null;
    var sig = (paper.renderedRefSig || '') + '|' + paper.typed;
    if (paper.cachedMatchSig === sig && paper.cachedMatch) return paper.cachedMatch;
    var match = findPaperBestMatch(refWords, typedWords, true);
    paper.cachedMatchSig = sig;
    paper.cachedMatch = match;
    return match;
  }

  function paperNextRemaining() {
    if (paper.finished || paperSource() === 'none') return '';
    var refWords = paper.refWords;
    if (!refWords || !refWords.length) return '';
    if (!paper.typed || !paper.typed.trim()) return refWords[0];

    var typedWords = splitPaperWords(paper.typed);
    if (!typedWords.length) return refWords[0];
    var m = typedWords.length;
    var n = refWords.length;
    var match = getPaperLiveMatch(typedWords);
    if (!match) return refWords[0];
    var hasTrailingWs = /\s$/.test(paper.typed);

    if (hasTrailingWs) {
      return match.endJ < n ? refWords[match.endJ] : '';
    }

    var activeIdx = Math.max(0, Math.min(n - 1, match.endJ - 1));
    var targetWord = refWords[activeIdx] || '';
    var lastTyped = typedWords[m - 1] || '';

    if (targetWord.indexOf(lastTyped) === 0) {
      if (lastTyped.length < targetWord.length) {
        return targetWord.slice(lastTyped.length);
      }
      return (activeIdx + 1 < n) ? ' ' : '';
    }

    if (lastTyped.length < targetWord.length) {
      return targetWord.slice(lastTyped.length);
    }
    return (activeIdx + 1 < n) ? ' ' : '';
  }

  function updatePaperRefProgressAndAutoComplete(allowAutoSubmit) {
    if (paper.finished || paperSource() === 'none') return;
    var refWords = paper.refWords;
    if (!refWords || !refWords.length) return;
    var typedWords = splitPaperWords(paper.typed);
    if (!typedWords.length) {
      if (el.paperPeekBody && el.paperPeekBody.scrollTop > 0) el.paperPeekBody.scrollTop = 0;
      return;
    }

    var m = typedWords.length;
    var n = refWords.length;
    var match = getPaperLiveMatch(typedWords);
    if (!match) return;
    var hasTrailingWs = /\s$/.test(paper.typed);
    var activeWordIdx = hasTrailingWs
      ? Math.max(0, Math.min(n - 1, match.endJ))
      : Math.max(0, Math.min(n - 1, match.endJ - 1));
    scrollPaperRefToWord(activeWordIdx, false);

    if (!allowAutoSubmit) return;
    var covered = match.endJ - match.startJ;
    var minNeeded = Math.max(1, Math.min(n, covered) - 1);
    var reachedEnd = match.endJ >= n && m >= minNeeded &&
      (match.startJ === 0 || (m >= Math.min(5, n) && match.exact >= Math.min(3, m)));
    if (!reachedEnd) return;

    var lastTyped = typedWords[m - 1];
    var lastRef = refWords[n - 1];
    var lastExact = lastTyped === lastRef;
    var lastLongEnough = lastTyped.length >= lastRef.length;
    if (hasTrailingWs || lastExact || (lastLongEnough && m >= n - match.startJ)) {
      paper.completedPassage = true;
      finishPaper();
    }
  }

  var lastPaperMetricsAt = 0;

  function paperAppendText(out, code) {
    if (!out || paper.finished) return;
    startPaperIfNeeded();
    var now = performance.now();
    paper.typed += out;
    paper.keystrokes += out.length;
    paper.keyTimes.push(now);
    if (code) flashKey(code);
    playSound(out === ' ' ? 'space' : 'key');
    pulsePaperTyping();
    renderPaperCanvas();
    if ((now - lastPaperMetricsAt) >= 220) {
      lastPaperMetricsAt = now;
      updatePaperLiveMetrics();
    }
    scrollPaperCaretIntoView(false);
    updatePaperRefProgressAndAutoComplete(true);
    if (!paper.finished) updateHints();
  }

  function paperTypeKey(keyId, code) {
    if (paper.finished) return;
    var out = '';
    if (state.settings.layout === 'traditional') {
      out = NT.TRADITIONAL[keyId];
      if (out == null || out === '') { flashKey(code); return; }
    } else if (state.settings.layout === 'english') {
      out = NT.ENGLISH_OUTPUT[keyId];
      if (!out) return;
    } else {
      out = NT.ROMAN_OUTPUT[keyId];
      if (!out) return;
    }
    paperAppendText(out, code);
  }

  function paperHandleBackspace(deleteWord) {
    if (paper.finished || !paper.typed.length) return;
    if (deleteWord) {
      var trimmed = paper.typed.replace(/[^\S\n]+$/, '');
      if (trimmed.length < paper.typed.length) {
        paper.typed = trimmed;
      } else if (paper.typed.charAt(paper.typed.length - 1) === '\n') {
        paper.typed = paper.typed.slice(0, -1);
      } else {
        paper.typed = paper.typed.replace(/\S+$/, '');
      }
    } else {
      var arr = Array.from(paper.typed);
      arr.pop();
      paper.typed = arr.join('');
    }
    paper.backspaces++;
    pulsePaperTyping();
    renderPaperCanvas();
    updatePaperLiveMetrics();
    scrollPaperCaretIntoView(false);
    updatePaperRefProgressAndAutoComplete(false);
    updateHints();
  }

  /* Run DP alignment on a reference slice and return cost, ops/boundaries. */
  function runWordDp(rSlice, typedWords, freeStart, allowPartialEnd) {
    var m = typedWords.length;
    var n = rSlice.length;
    var dp = new Array(m + 1);
    for (var i = 0; i <= m; i++) {
      dp[i] = new Int32Array(n + 1);
      dp[i][0] = i;
    }
    for (var j = 0; j <= n; j++) dp[0][j] = freeStart ? 0 : j;

    for (i = 1; i <= m; i++) {
      var row = dp[i];
      var prev = dp[i - 1];
      var tw = typedWords[i - 1];
      for (j = 1; j <= n; j++) {
        var sub = prev[j - 1] + (tw === rSlice[j - 1] ? 0 : 1);
        var del = prev[j] + 1;
        var ins = row[j - 1] + 1;
        row[j] = sub <= del ? (sub <= ins ? sub : ins) : (del <= ins ? del : ins);
      }
    }

    var bestJ = n;
    var bestCost = dp[m][n];
    if (allowPartialEnd) {
      bestCost = Infinity;
      var lastTw = m > 0 ? typedWords[m - 1] : '';
      var lastFirst = lastTw ? NT.firstCodePoint(lastTw) : '';
      var startEnd = freeStart ? 1 : Math.max(1, Math.floor(m * 0.55));
      for (j = startEnd; j <= n; j++) {
        var cost = dp[m][j];
        var cand = j > 0 ? rSlice[j - 1] : '';
        var isPrefix = lastTw && cand &&
          (cand.indexOf(lastTw) === 0 ||
            (lastFirst && NT.firstCodePoint(cand) === lastFirst && cost === bestCost));
        if (cost < bestCost || (cost === bestCost && isPrefix)) {
          bestCost = cost;
          bestJ = j;
        }
      }
    }

    var ci = m, cj = bestJ;
    var exact = 0;
    var ops = [];
    while (ci > 0 || (freeStart ? false : cj > 0)) {
      if (freeStart && ci === 0) break;
      if (ci > 0 && cj > 0) {
        var eq = typedWords[ci - 1] === rSlice[cj - 1];
        if (dp[ci][cj] === dp[ci - 1][cj - 1] + (eq ? 0 : 1)) {
          if (eq) exact++;
          ops.push({ type: eq ? 'ok' : 'wrong', typed: typedWords[ci - 1], expected: rSlice[cj - 1] });
          ci--; cj--;
          continue;
        }
      }
      if (ci > 0 && dp[ci][cj] === dp[ci - 1][cj] + 1) {
        ops.push({ type: 'extra', typed: typedWords[ci - 1], expected: '' });
        ci--;
      } else {
        ops.push({ type: 'miss', typed: '', expected: rSlice[cj - 1] });
        cj--;
      }
    }
    ops.reverse();
    return { cost: bestCost, startJ: cj, endJ: bestJ, exact: exact, ops: ops };
  }

  /* Anchor-aware word matcher: defaults to matching from word 0, and switches
     to a mid-passage anchor only when the typed words clearly match a later
     region (e.g., user started typing from a scrolled section of the sheet). */
  function findPaperBestMatch(refWords, typedWords, isPartialRun) {
    var m = typedWords.length;
    var n = refWords.length;
    if (!n || !m) {
      return { cost: m, startJ: 0, endJ: 0, exact: 0, ops: [] };
    }
    if (m * n > 360000) {
      var lim = Math.min(m, n);
      var sOps = [];
      var sExact = 0;
      for (var s = 0; s < lim; s++) {
        var ok = typedWords[s] === refWords[s];
        if (ok) sExact++;
        sOps.push({ type: ok ? 'ok' : 'wrong', typed: typedWords[s], expected: refWords[s] });
      }
      for (var ex = lim; ex < m; ex++) {
        sOps.push({ type: 'extra', typed: typedWords[ex], expected: '' });
      }
      return { cost: m - sExact, startJ: 0, endJ: lim, exact: sExact, ops: sOps };
    }

    var maxAnchored = isPartialRun
      ? Math.min(n, m + Math.max(8, Math.ceil(m * 0.35)))
      : n;
    var anchored = runWordDp(refWords.slice(0, maxAnchored), typedWords, false, isPartialRun);
    if (!isPartialRun && m >= Math.floor(n * 0.85)) {
      return anchored;
    }

    var semi = runWordDp(refWords, typedWords, true, true);
    var minSemiExact = Math.min(3, m);
    if (semi.startJ >= 2 && semi.exact >= minSemiExact && (semi.cost + 2) <= anchored.cost) {
      return semi;
    }
    return anchored;
  }

  /* Word-level Levenshtein alignment. */
  function alignPaperWords(refText, typedText, isPartialRun) {
    var refWords = splitPaperWords(refText);
    var typedWords = splitPaperWords(typedText);
    var m = typedWords.length;
    if (!refWords.length || !m) {
      return { ops: [], correct: 0, typos: 0, missed: 0, extra: 0, wrong: 0, totalCompared: 0 };
    }

    var match = findPaperBestMatch(refWords, typedWords, isPartialRun);
    var ops = match.ops;
    var correct = 0, typos = 0, missed = 0, extra = 0;
    for (var k = 0; k < ops.length; k++) {
      var t = ops[k].type;
      if (t === 'ok') correct++;
      else if (t === 'wrong') typos++;
      else if (t === 'miss') missed++;
      else if (t === 'extra') extra++;
    }
    var wrong = typos + missed + extra;
    return {
      ops: ops,
      correct: correct,
      typos: typos,
      missed: missed,
      extra: extra,
      wrong: wrong,
      totalCompared: correct + wrong
    };
  }

  function computePaperResult(overrideRefText, overrideRefName, overrideIsPsc) {
    var elapsedMs = (paper.started || paper.priorMs > 0)
      ? Math.max(1000, paperElapsedMs())
      : 1000;
    var minutes = elapsedMs / 60000;
    var chars = Array.from(paper.typed).length;
    var grossWpm = (chars / 5) / minutes;
    var consistency = computePaperConsistency(paper.keyTimes);
    var typedWords = splitPaperWords(paper.typed).length;

    var refObj = currentPaperRef();
    var refText = overrideRefText != null ? String(overrideRefText) : (refObj ? refObj.text : '');
    var refName = overrideRefName != null ? overrideRefName : (refObj ? refObj.name : '');
    var isPscRef = overrideIsPsc != null ? !!overrideIsPsc : !!(refObj && refObj.isPsc);
    var hasRef = !!refText.trim();

    if (!hasRef) {
      return {
        hasRef: false,
        isPsc: false,
        refName: '',
        net: grossWpm,
        gross: grossWpm,
        penalty: 0,
        accuracy: 100,
        correctWords: typedWords,
        wrongWords: 0,
        typos: 0,
        missed: 0,
        extra: 0,
        ops: [],
        consistency: consistency,
        backspaces: paper.backspaces,
        keys: paper.keystrokes || chars,
        duration: elapsedMs,
        pass: false
      };
    }

    var refWordCount = splitPaperWords(refText).length;
    var isPartial = !paper.completedPassage &&
      ((paperTimeSeconds() > 0 && typedWords < refWordCount) ||
      (typedWords < Math.floor(refWordCount * 0.85)));
    var al = alignPaperWords(refText, paper.typed, isPartial);
    var acc = al.totalCompared > 0 ? (al.correct / al.totalCompared) * 100 : 100;
    var netWpm = Math.max(0, grossWpm - (al.wrong / minutes));
    var penalty = Math.max(0, grossWpm - netWpm);

    return {
      hasRef: true,
      isPsc: isPscRef,
      refName: refName || 'Reference passage',
      net: netWpm,
      gross: grossWpm,
      penalty: penalty,
      accuracy: acc,
      correctWords: al.correct,
      wrongWords: al.wrong,
      typos: al.typos,
      missed: al.missed,
      extra: al.extra,
      ops: al.ops,
      consistency: consistency,
      backspaces: paper.backspaces,
      keys: paper.keystrokes || chars,
      duration: elapsedMs,
      pass: isPscRef && netWpm >= EXAM_PASS_NET && acc >= EXAM_PASS_ACC
    };
  }

  function showPaperModal(result) {
    if (!result || !el.paperModal) return;
    if (el.paperModalTitle) {
      var timedOut = paperTimeSeconds() > 0 && paper.deadline > 0 &&
        paper.endTime >= paper.deadline && !paper.completedPassage;
      el.paperModalTitle.textContent = timedOut ? 'Time is up' : 'Paper test complete';
    }
    if (el.paperModalSub) {
      el.paperModalSub.textContent = result.hasRef
        ? ('Graded against: ' + result.refName)
        : 'Free blank sheet (no reference selected)';
    }
    if (el.paperHeroLabel) {
      el.paperHeroLabel.textContent = result.hasRef ? 'Net speed' : 'Raw speed';
    }
    if (el.paperNet) el.paperNet.textContent = result.net.toFixed(1);
    if (el.paperGross) el.paperGross.textContent = result.gross.toFixed(1);
    if (el.paperAcc) el.paperAcc.textContent = result.hasRef ? (result.accuracy.toFixed(1) + '%') : '—';
    if (el.paperPenalty) {
      var pen = Number(result.penalty) || 0;
      el.paperPenalty.textContent = result.hasRef
        ? ((pen > 0.05 ? '-' : '') + pen.toFixed(1) + ' wpm')
        : '—';
      el.paperPenalty.className = (result.hasRef && pen > 0.05) ? 'exam-penalty-err' : '';
    }
    if (el.paperWords) {
      el.paperWords.textContent = result.hasRef
        ? String(result.correctWords)
        : (String(result.correctWords) + ' typed');
    }
    if (el.paperWrong) {
      el.paperWrong.textContent = result.hasRef ? String(result.wrongWords) : '—';
    }
    if (el.paperConsistency) el.paperConsistency.textContent = result.consistency + '%';
    if (el.paperBackspaces) el.paperBackspaces.textContent = String(result.backspaces);
    if (el.paperKeys) el.paperKeys.textContent = String(result.keys);
    if (el.paperTime) {
      el.paperTime.textContent = formatClock(Math.round(result.duration / 1000) * 1000);
    }

    if (el.paperBadge) {
      if (!result.hasRef) {
        el.paperBadge.textContent = 'FREE PAPER';
        el.paperBadge.className = 'exam-badge';
      } else if (result.isPsc) {
        el.paperBadge.textContent = result.pass ? 'PSC · PASS' : 'PSC · FAIL';
        el.paperBadge.className = 'exam-badge ' + (result.pass ? 'pass' : 'fail');
      } else {
        el.paperBadge.textContent = 'GRADED · ' + Math.round(result.accuracy) + '%';
        el.paperBadge.className = 'exam-badge ' + (result.accuracy >= 90 ? 'pass' : '');
      }
    }

    if (el.paperBreakdown) {
      if (result.hasRef && result.wrongWords > 0) {
        el.paperBreakdown.textContent = 'Error breakdown: ' +
          result.typos + ' typo' + (result.typos === 1 ? '' : 's') + ' · ' +
          result.missed + ' skipped · ' +
          result.extra + ' extra';
        el.paperBreakdown.hidden = false;
      } else {
        el.paperBreakdown.hidden = true;
      }
    }

    if (el.paperBench) {
      el.paperBench.hidden = !(result.hasRef && result.isPsc);
    }

    if (el.paperDiffSection && el.paperDiffBody) {
      if (result.hasRef && result.ops.length) {
        el.paperDiffBody.innerHTML = '';
        el.paperDiffBody.setAttribute('lang', isEnglish() ? 'en' : 'ne');
        var frag = document.createDocumentFragment();
        result.ops.forEach(function (op) {
          var chip = document.createElement('span');
          chip.className = 'paper-chip';
          if (op.type === 'ok') {
            chip.classList.add('diff-ok');
            chip.textContent = op.typed;
          } else if (op.type === 'wrong') {
            chip.classList.add('diff-wrong');
            var tSpan = document.createElement('span');
            tSpan.className = 'diff-typed';
            tSpan.textContent = op.typed;
            var arr = document.createTextNode(' → ');
            var eSpan = document.createElement('span');
            eSpan.className = 'diff-exp';
            eSpan.textContent = op.expected;
            chip.appendChild(tSpan);
            chip.appendChild(arr);
            chip.appendChild(eSpan);
          } else if (op.type === 'miss') {
            chip.classList.add('diff-miss');
            chip.textContent = '+ ' + op.expected;
            chip.title = 'Skipped word from reference';
          } else {
            chip.classList.add('diff-extra');
            chip.textContent = op.typed;
            chip.title = 'Extra word not in reference';
          }
          frag.appendChild(chip);
        });
        el.paperDiffBody.appendChild(frag);
        el.paperDiffSection.hidden = false;
      } else {
        el.paperDiffSection.hidden = true;
      }
    }

    if (el.paperPostGrade) {
      el.paperPostGrade.hidden = result.hasRef;
      if (!result.hasRef && el.paperPostInput) el.paperPostInput.value = '';
    }

    if (el.paperContinueTimeWrap) {
      el.paperContinueTimeWrap.hidden = !!paper.completedPassage;
    }
    syncPaperTimeSegments();
    if (el.paperContinueBtn) {
      el.paperContinueBtn.hidden = !!paper.completedPassage;
      syncPaperContinueButtonLabel();
    }

    if (el.paperNewPassageBtn) {
      el.paperNewPassageBtn.hidden = paperSource() !== 'psc';
    }

    if (el.paperMeta) {
      var durLabel = paperTimeSeconds() > 0 ? formatExamDurationLabel(paperTimeSeconds()) : 'Untimed';
      el.paperMeta.textContent = 'Paper · ' + durLabel + (paper.resumed ? ' (continued)' : '') +
        ' · ' + layoutName() + ' · ' + result.keys + ' keystrokes';
    }

    if (el.paperKeyHint) {
      el.paperKeyHint.innerHTML = paper.completedPassage
        ? 'Press <kbd>Enter</kbd> for new'
        : 'Press <kbd>Tab</kbd> + <kbd>Enter</kbd> to continue · <kbd>Enter</kbd> for new';
    }

    el.paperModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () { focusResultModalCard(el.paperModal); }, 20);
  }

  function hidePaperModal() {
    if (!el.paperModal || el.paperModal.hidden) return;
    el.paperModal.hidden = true;
    document.body.classList.remove('modal-open');
    setTimeout(function () {
      if (el.paperResultBtn && !el.paperResultBtn.hidden) {
        try { el.paperResultBtn.focus(); } catch (e) {}
      } else if (isPaper() && !paper.finished) {
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      }
    }, 20);
  }

  function finishPaper() {
    if (paper.finished) return;
    stopPaperTimers();
    paper.finished = true;
    var now = performance.now();
    var hadDeadline = paper.deadline > 0;
    paper.endTime = (hadDeadline && paper.started && now >= paper.deadline)
      ? paper.deadline
      : now;
    paper.segmentRemainingMs = (hadDeadline && paper.started)
      ? Math.max(0, paper.deadline - paper.endTime)
      : 0;
    if (!paper.started) {
      paper.started = true;
      paper.startTime = paper.endTime - 1000;
    }
    el.capture.readOnly = true;
    try { el.capture.blur(); } catch (e) {}
    if (el.paperCanvas) el.paperCanvas.classList.remove('focused', 'is-typing');
    clearHints();
    if (!el.settingsPop.hidden) closeSettings();

    var result = computePaperResult();
    paper.result = result;

    var deltaMs = Math.max(0, (result.duration || 0) - (paper.loggedDailyMs || 0));
    var mins = deltaMs / 60000;
    if (mins > 0) {
      var tk = todayKey();
      state.daily[tk] = (Number(state.daily[tk]) || 0) + mins;
      paper.loggedDailyMs = result.duration || 0;
    }

    if (result.duration >= 4000 && result.keys >= 5) {
      pushHistory({
        t: Date.now(),
        m: 'w',
        l: layoutCode(state.settings.layout),
        d: result.duration / 1000,
        w: result.net,
        g: result.gross,
        a: result.accuracy,
        c: result.keys,
        e: result.wrongWords,
        x: paperTimeSeconds()
      });
    } else {
      scheduleSave();
    }

    syncPaperClockUI();
    renderPaperCanvas();
    updatePaperLiveMetrics();
    updateDailyGoalUI();
    showPaperModal(result);
  }

  function focusPaperCaptureDeferred() {
    if (el.paperCanvas) el.paperCanvas.classList.add('focused');
    setTimeout(function () {
      if (!isPaper() || paper.finished || !el.capture) return;
      el.capture.value = '';
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }, 0);
  }

  function continuePaper() {
    if (!paper.finished || paper.completedPassage) return;
    stopPaperTimers();
    paper.priorMs = paperElapsedMs();
    paper.resumed = true;
    paper.finished = false;
    paper.started = true;
    var now = performance.now();
    paper.startTime = now;
    paper.endTime = 0;
    var spanMs = nextPaperContinueSpanMs();
    paper.deadline = spanMs > 0 ? (now + spanMs) : 0;
    paper.segmentRemainingMs = spanMs;
    paper.result = null;
    hidePaperModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused');
    syncPaperRefUI();
    syncPaperClockUI();
    startPaperClockInterval();
    focusPaperCaptureDeferred();
    renderPaperCanvas();
    updatePaperLiveMetrics();
    scrollPaperCaretIntoView(false);
    updatePaperRefProgressAndAutoComplete(false);
    updateHints();
  }

  function resetPaper(opts) {
    stopPaperTimers();
    paper.started = false;
    paper.finished = false;
    paper.resumed = false;
    paper.completedPassage = false;
    paper.startTime = 0;
    paper.endTime = 0;
    paper.deadline = 0;
    paper.segmentRemainingMs = 0;
    paper.priorMs = 0;
    paper.loggedDailyMs = 0;
    paper.cachedMatchSig = '';
    paper.cachedMatch = null;
    paper.typed = '';
    paper.keystrokes = 0;
    paper.backspaces = 0;
    paper.keyTimes = [];
    paper.result = null;
    hidePaperModal();
    el.capture.readOnly = false;
    el.capture.value = '';
    el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
    if (el.paperScroll) el.paperScroll.scrollTop = 0;
    if (el.paperPeekBody) el.paperPeekBody.scrollTop = 0;
    syncPaperRefUI();
    syncPaperClockUI();
    if (opts && opts.focus) {
      focusPaperCaptureDeferred();
    } else {
      if (el.paperCanvas) el.paperCanvas.classList.remove('focused');
    }
    renderPaperCanvas();
    updatePaperLiveMetrics();
    updatePaperScrollShadows();
    updateHints();
  }

  function pickRandomPaperPsc() {
    var list = paperRefList();
    if (list.length < 2) return;
    var curId = state.settings.paperRefId;
    var next = list[Math.floor(Math.random() * list.length)];
    for (var tries = 0; tries < 6 && next.id === curId; tries++) {
      next = list[Math.floor(Math.random() * list.length)];
    }
    state.settings.paperRefId = next.id;
    scheduleSave();
    resetPaper({ focus: true });
  }

  function startNewPaper() {
    if (paperSource() === 'psc' && paperRefList().length > 1) {
      pickRandomPaperPsc();
      return;
    }
    resetPaper({ focus: true });
  }

  var paperTabHeld = false;
  var paperTabAt = 0;
  var paperTabTaps = 0;

  function resetPaperTabShortcut() {
    paperTabHeld = false;
    paperTabAt = 0;
    paperTabTaps = 0;
  }

  function isPaperTabEnter() {
    if (paperTabHeld) return true;
    return paperTabTaps === 1 && (performance.now() - paperTabAt) < 800;
  }

  function openPaperPasteDrawer() {
    if (!el.paperPasteDrawer || !el.paperPasteInput) return;
    el.paperPasteInput.value = state.settings.paperCustomText || '';
    updatePaperPasteCount();
    el.paperPasteDrawer.hidden = false;
    setTimeout(function () { try { el.paperPasteInput.focus(); } catch (e) {} }, 20);
  }

  function closePaperPasteDrawer() {
    if (!el.paperPasteDrawer) return;
    el.paperPasteDrawer.hidden = true;
    if (isPaper() && !paper.finished) {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function updatePaperPasteCount() {
    if (!el.paperPasteCount || !el.paperPasteInput) return;
    var wc = splitPaperWords(el.paperPasteInput.value).length;
    el.paperPasteCount.textContent = wc + (wc === 1 ? ' word' : ' words');
  }

  function chooseExamSeconds(seconds) {
    var s = Number(seconds);
    if (s !== 30 && s !== 60 && s !== 120 && s !== 300) return;
    state.settings.examSeconds = s;
    if (s >= 60) state.settings.examMinutes = s / 60;
    applyStrictPsc();
    syncDrillUI();
    syncExamPresetUI();
    if (isExam()) resetExam();
    scheduleSave();
    if (isExam()) {
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function placePassageTools() {
    if (!el.passageTools) return;
    var psc = isExam();
    var cst = isCustom();
    var def = isDefault();
    var pap = isPaper();
    var dailyGoalRow = el.dailyGoalText ? el.dailyGoalText.parentElement : null;
    var inlineDrill = !psc && !cst && !def && !pap && !isEnglish() && !state.settings.metaCollapsed && el.drillBar;
    var inlineDaily = !psc && !cst && !def && !pap && isEnglish() && !state.settings.metaCollapsed && dailyGoalRow;
    var target = null;
    if (psc && el.examBar) target = el.examBar.querySelector('.exam-bar-actions');
    else if (cst && el.customBar) target = el.customBar.querySelector('.exam-bar-actions');
    else if (def && el.defaultBar) target = el.defaultBar.querySelector('.exam-bar-actions');
    else if (inlineDrill) target = el.drillBar;
    else if (inlineDaily) target = dailyGoalRow;
    else target = el.toolsRow;

    if (el.toolsRow) el.toolsRow.hidden = psc || cst || def || pap || !!inlineDrill || !!inlineDaily;
    el.passageTools.hidden = cst || pap;
    el.passageTools.classList.toggle('has-divider', !!(psc || def));
    if (target && el.passageTools.parentNode !== target) {
      target.appendChild(el.passageTools);
    }
    updatePassageNavUI();
  }

  function updateModeUI() {
    var psc = isExam();
    var cst = isCustom();
    var def = isDefault();
    var pap = isPaper();
    document.body.classList.toggle('mode-psc', psc);
    document.body.classList.toggle('mode-custom', cst);
    document.body.classList.toggle('mode-default', def);
    document.body.classList.toggle('mode-paper', pap);
    if (!pap) document.body.classList.remove('paper-typing');
    el.examBar.hidden = !psc;
    if (el.customBar) el.customBar.hidden = !cst;
    if (el.defaultBar) el.defaultBar.hidden = !def;
    if (el.paperBar) el.paperBar.hidden = !pap;
    if (el.paperCanvas) el.paperCanvas.hidden = !pap;
    if (!pap) {
      if (el.paperRefStrip) el.paperRefStrip.hidden = true;
      if (el.paperPeekSheet) el.paperPeekSheet.hidden = true;
      if (el.paperPasteDrawer) el.paperPasteDrawer.hidden = true;
    }
    if (el.examDurationField) el.examDurationField.hidden = !psc;
    if (el.strictPscField) el.strictPscField.hidden = !psc;
    if (el.passageLengthField) el.passageLengthField.hidden = psc || cst || def || pap;
    if (el.targetField) el.targetField.hidden = psc || def || pap;
    if (el.modeNote) {
      el.modeNote.textContent = psc
        ? 'Exam mode streams PSC administrative paragraphs. The clock starts on your first key.'
        : cst
          ? 'Custom practice types the passage you paste, at your own pace. Unsupported characters are removed.'
          : def
            ? 'Classic mode streams plain random words with Monkeytype-style difficulty tiers (1k, 5k, 10k, 25k).'
            : pap
              ? 'Paper mode gives you a blank exam sheet with smooth scrolling, then grades your typed text against a PSC or Custom reference.'
              : 'Adaptive practice weights words towards characters you are still learning.';
    }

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
    placePassageTools();
    if (psc) updateExamClock();
    if (def) syncDefaultUI();
    if (pap) {
      syncPaperRefUI();
      syncPaperClockUI();
      renderPaperCanvas();
    }
    if (cst) {
      syncCustomNavUI();
      syncCustomTimeUI();
      updateCustomStatus();
    }
    syncCustomEmptyPrompt();
  }

  function setMode(mode) {
    if (mode === 'classic') mode = 'default';
    if (mode !== 'adaptive' && mode !== 'default' && mode !== 'psc' &&
        mode !== 'custom' && mode !== 'paper') return;
    var prev = state.settings.mode;
    if (prev !== mode) {
      clearNewKeyHighlight();
      clearRoundFocus();
      lastRoundMetrics = null;
    }

    if (mode === 'custom') {
      if (prev === 'custom') {
        if (!custom.active) openCustomModal();
        return;
      }
      if (prev === 'default') {
        stopDefaultClock();
        hideClassicModal();
        defaultTest.started = false;
        defaultTest.finished = false;
        defaultTest.startTime = 0;
        defaultTest.deadline = 0;
        el.capture.readOnly = false;
      }
      if (prev === 'paper') {
        stopPaperTimers();
        hidePaperModal();
        el.capture.readOnly = false;
      }
      customReturnMode = prev;
      state.settings.mode = 'custom';
      closeSettings();
      hideExamModal();
      if (!custom.active && !initCustomFromSettings()) {
        updateModeUI();
        scheduleSave();
        return;
      }
      el.capture.readOnly = false;
      el.capture.value = '';
      el.typingArea.classList.remove('exam-locked', 'unfocused', 'started');
      el.activateOverlay.classList.remove('hide');
      newText();
      updateModeUI();
      updateMetrics();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      return;
    }

    if (prev === mode) return;
    state.settings.mode = mode;
    closeSettings();
    hideExamModal();
    hideClassicModal();
    hideCustomDoneModal();
    hidePaperModal();

    if (prev === 'custom') {
      stopCustomClock();
      custom.active = false;
      custom.finished = false;
      custom.started = false;
      custom.index = 0;
      el.capture.readOnly = false;
    }

    if (prev === 'default') {
      stopDefaultClock();
      defaultTest.started = false;
      defaultTest.finished = false;
      defaultTest.startTime = 0;
      defaultTest.deadline = 0;
      el.capture.readOnly = false;
    }

    if (prev === 'paper') {
      stopPaperTimers();
      el.capture.readOnly = false;
    }

    if (mode === 'psc') {
      resetExam();
    } else if (mode === 'default') {
      stopExamTimers();
      lastExamClockSig = '';
      exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
      el.examResultBtn.hidden = true;
      resetDefault();
    } else if (mode === 'paper') {
      stopExamTimers();
      lastExamClockSig = '';
      exam = { started: false, ended: false, startTime: 0, deadline: 0, result: null };
      el.examResultBtn.hidden = true;
      clearHints();
      resetPaper({ focus: true });
    } else {
      stopExamTimers();
      lastExamClockSig = '';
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
    placePassageTools();
  }

  function setDrillPreset(preset) {
    if (preset !== 'all' && preset !== 'conjuncts' && preset !== 'numerals') return;
    var changed = state.settings.drillPreset !== preset;
    state.settings.drillPreset = preset;
    syncDrillUI();
    if (changed && state.settings.mode === 'adaptive' && !isEnglish()) {
      clearRoundFocus();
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

  function applyMetaCollapsed() {
    var collapsed = !!state.settings.metaCollapsed;
    document.body.classList.toggle('meta-collapsed', collapsed);
    if (el.metaToggle) {
      el.metaToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      el.metaToggle.setAttribute('aria-label', collapsed ? 'Show details' : 'Hide details');
    }
    placePassageTools();
  }

  function toggleMeta() {
    state.settings.metaCollapsed = !state.settings.metaCollapsed;
    applyMetaCollapsed();
    scheduleSave();
    if (typeof reflowLines === 'function') reflowLines();
  }

  function applyKeysExpanded() {
    document.body.classList.toggle('keys-expanded', !!state.settings.keysExpanded);
    layoutStripOverflow();
  }

  function toggleKeysExpanded() {
    state.settings.keysExpanded = !state.settings.keysExpanded;
    applyKeysExpanded();
    scheduleSave();
  }

  function applyHints() {
    var on = state.settings.hints !== false;
    document.body.classList.toggle('hints-off', !on);
    el.hintsBtn.classList.toggle('off', !on);
    el.hintsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.hintsBtn.setAttribute('aria-label', on ? 'Hide keyboard hints' : 'Show keyboard hints');
    el.hintsBtn.title = on ? 'Hide keyboard hints (Alt+H)' : 'Show keyboard hints (Alt+H)';
    if (el.hintsToggle) el.hintsToggle.setAttribute('aria-checked', on ? 'true' : 'false');

    if (!on) {
      clearHints();
      el.keyboard.classList.remove('shift-state');
    } else {
      updateHints();
    }
    if (isPaper()) {
      scrollPaperCaretIntoView(true);
      updatePaperRefProgressAndAutoComplete(false);
    }
  }

  function setHints(on) {
    state.settings.hints = !!on;
    applyHints();
    scheduleSave();
  }

  function applyCaretStyle() {
    var style = currentCaretStyle();
    if (el.caretStyleSeg) {
      Array.prototype.forEach.call(
        el.caretStyleSeg.querySelectorAll('button[data-caret]'),
        function (b) {
          var on = b.dataset.caret === style;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    }
    if (el.paperCanvas) el.paperCanvas.setAttribute('data-caret', style);
    updateSmoothCaret(true);
  }

  function setCaretStyle(style) {
    if (style !== 'underline' && style !== 'line' && style !== 'block' &&
        style !== 'outline' && style !== 'off') return;
    state.settings.caretStyle = style;
    applyCaretStyle();
    scheduleSave();
  }

  function currentSpaceDotStyle() {
    var st = state && state.settings && state.settings.spaceDotStyle;
    if (st === 'off' || st === 'dot' || st === 'box' || st === 'dash') return st;
    return state && state.settings && state.settings.showSpaceDots === false ? 'off' : 'dot';
  }

  /* Visual toggles: space indicator style in the passage and finger-zone key tints. */
  function applyVisualToggles() {
    var dotStyle = currentSpaceDotStyle();
    var dotsOn = dotStyle !== 'off';
    var colorsOn = state.settings.keyColors !== false;
    document.body.dataset.spaceDots = dotStyle;
    document.body.classList.toggle('space-dots-off', !dotsOn);
    document.body.classList.toggle('key-colors-off', !colorsOn);
    if (el.spaceDotsToggle) {
      el.spaceDotsToggle.setAttribute('aria-checked', dotsOn ? 'true' : 'false');
    }
    if (el.spaceDotsSeg) {
      Array.prototype.forEach.call(
        el.spaceDotsSeg.querySelectorAll('button[data-space-dots]'),
        function (b) {
          var on = b.dataset.spaceDots === dotStyle;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      );
    }
    if (el.keyColorsToggle) {
      el.keyColorsToggle.setAttribute('aria-checked', colorsOn ? 'true' : 'false');
    }
    applyCaretStyle();
  }

  function setSpaceDotStyle(style) {
    if (style !== 'off' && style !== 'dot' && style !== 'box' && style !== 'dash') return;
    state.settings.spaceDotStyle = style;
    state.settings.showSpaceDots = style !== 'off';
    applyVisualToggles();
    scheduleSave();
  }

  function setSpaceDots(on) {
    setSpaceDotStyle(on ? 'dot' : 'off');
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
      el.themeBtn.title = 'Theme · ' + meta.name + ' (Alt+T / Ctrl+Shift+P)';
      el.themeBtn.setAttribute('aria-label', 'Theme: ' + meta.name);
    }
  }

  var themeFadeTimer = 0, previewTimer = 0;
  function markThemeFading() {
    if (reducedMotionMql && reducedMotionMql.matches) return;
    var root = document.documentElement;
    root.classList.add('theme-fading');
    clearTimeout(themeFadeTimer);
    themeFadeTimer = setTimeout(function () {
      root.classList.remove('theme-fading');
    }, 280);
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

  /* ------------------------------------------------------- theme picker */

  var themePicker = { open: false, query: '', index: 0, saved: 'keybr-dark' };

  function themeMatches(id, query) {
    if (!query) return true;
    var meta = THEME_META[id];
    var q = query.toLowerCase();
    return meta.name.toLowerCase().indexOf(q) !== -1 || id.indexOf(q) !== -1;
  }

  function favoriteThemesList() {
    var favs = state && state.settings && state.settings.favoriteThemes;
    return Array.isArray(favs) ? favs : [];
  }

  function isThemeLoved(id) {
    return favoriteThemesList().indexOf(id) !== -1;
  }

  function toggleFavoriteTheme(id) {
    if (THEMES.indexOf(id) === -1) return;
    if (!Array.isArray(state.settings.favoriteThemes)) state.settings.favoriteThemes = [];
    var idx = state.settings.favoriteThemes.indexOf(id);
    if (idx === -1) state.settings.favoriteThemes.unshift(id);
    else state.settings.favoriteThemes.splice(idx, 1);
    scheduleSave();
    var items = filteredThemes();
    var newIdx = items.indexOf(id);
    if (newIdx !== -1) themePicker.index = newIdx;
    renderThemeList();
  }

  function filteredThemes() {
    var favs = favoriteThemesList();
    var pinned = [];
    var rest = [];
    var seen = {};
    for (var f = 0; f < favs.length; f++) {
      var fid = favs[f];
      if (THEMES.indexOf(fid) !== -1 && !seen[fid] && themeMatches(fid, themePicker.query)) {
        seen[fid] = true;
        pinned.push(fid);
      }
    }
    for (var i = 0; i < THEMES.length; i++) {
      var tid = THEMES[i];
      if (!seen[tid] && themeMatches(tid, themePicker.query)) {
        rest.push(tid);
      }
    }
    return pinned.concat(rest);
  }

  var themeListItems = [];

  function renderThemeList() {
    if (!el.themeList) return;
    var items = filteredThemes();
    themeListItems = [];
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

    var pinnedCount = 0;
    for (var p = 0; p < items.length; p++) {
      if (isThemeLoved(items[p])) pinnedCount++;
    }

    var frag = document.createDocumentFragment();
    var lastWasKeybr = false;
    items.forEach(function (id, i) {
      var isKeybr = id.indexOf('keybr-') === 0;
      if (pinnedCount > 0 && i === pinnedCount) {
        var div = document.createElement('li');
        div.className = 'theme-divider';
        div.setAttribute('aria-hidden', 'true');
        frag.appendChild(div);
      } else if (i >= pinnedCount && lastWasKeybr && !isKeybr) {
        var kdiv = document.createElement('li');
        kdiv.className = 'theme-divider';
        kdiv.setAttribute('aria-hidden', 'true');
        frag.appendChild(kdiv);
      }
      if (i >= pinnedCount) lastWasKeybr = isKeybr;

      var meta = THEME_META[id];
      var loved = isThemeLoved(id);
      var li = document.createElement('li');
      li.className = 'theme-item' + (i === themePicker.index ? ' selected' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === themePicker.index ? 'true' : 'false');
      li.dataset.theme = id;
      li.dataset.idx = String(i);

      var name = document.createElement('span');
      name.className = 'theme-item-name';
      name.textContent = meta.name;

      var right = document.createElement('span');
      right.className = 'theme-item-right';

      var favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'theme-fav-btn' + (loved ? ' loved' : '');
      favBtn.dataset.favTheme = id;
      favBtn.setAttribute('aria-pressed', loved ? 'true' : 'false');
      favBtn.setAttribute('aria-label', (loved ? 'Unpin ' : 'Love and pin ') + meta.name);
      favBtn.title = loved ? 'Pinned on top · click to unpin' : 'Love & pin to top';
      favBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="' + (loved ? 'currentColor' : 'none') +
        '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 20.4l-1.35-1.23C5.4 14.42 2 11.34 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.84-3.4 6.92-8.65 11.68L12 20.4z"></path></svg>';

      var pill = document.createElement('span');
      pill.className = 'theme-pill mini';
      pill.setAttribute('aria-hidden', 'true');
      ['bg', 'accent', 'ink'].forEach(function (slot) {
        var dot = document.createElement('span');
        dot.className = 'pill-dot pill-' + slot;
        dot.style.background = meta[slot];
        pill.appendChild(dot);
      });

      right.appendChild(favBtn);
      right.appendChild(pill);
      li.appendChild(name);
      li.appendChild(right);
      themeListItems.push(li);
      frag.appendChild(li);
    });

    el.themeList.appendChild(frag);

    var selected = themeListItems[themePicker.index];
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
    var vw = viewportWidth();
    var vh = viewportHeight();
    var rect = el.themeBtn.getBoundingClientRect();
    var w = palette.offsetWidth || 300;
    var h = palette.offsetHeight || 420;
    var left = rect.left - w - 8;
    var top = rect.bottom - h;
    if (left < 12) {
      left = Math.max(12, Math.min(rect.left, vw - w - 12));
      top = rect.bottom + 8;
    }
    if (top < 12) top = 12;
    if (top + h > vh - 12) {
      top = Math.max(12, vh - h - 12);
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
    var prev = themePicker.index;
    themePicker.index = index;
    var prevLi = themeListItems[prev];
    if (prevLi) {
      prevLi.classList.remove('selected');
      prevLi.setAttribute('aria-selected', 'false');
    }
    var nextLi = themeListItems[index];
    if (nextLi) {
      nextLi.classList.add('selected');
      nextLi.setAttribute('aria-selected', 'true');
    }
    schedulePreview(items[index]);
  }

  function previewThemeFromEvent(e) {
    var item = e.target && e.target.closest ? e.target.closest('.theme-item') : null;
    if (!item) return;
    var rawIdx = item.dataset.idx;
    if (rawIdx == null || rawIdx === '') return;
    var idx = Number(rawIdx);
    if (isFinite(idx)) previewThemeIndex(idx);
  }

  function openThemePicker() {
    if (themePicker.open || !el.themeModal) return;
    closeProfilePop();
    closeSettings();
    themePicker.open = true;
    themePicker.saved = normalizeTheme(state.settings.theme);
    themePicker.query = '';
    themePicker.index = Math.max(0, filteredThemes().indexOf(themePicker.saved));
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
    var prev = themePicker.index;
    var next = ((prev + step) % n + n) % n;
    themePicker.index = next;
    if (themeListItems.length === n) {
      var prevLi = themeListItems[prev];
      if (prevLi) {
        prevLi.classList.remove('selected');
        prevLi.setAttribute('aria-selected', 'false');
      }
      var nextLi = themeListItems[next];
      if (nextLi) {
        nextLi.classList.add('selected');
        nextLi.setAttribute('aria-selected', 'true');
        if (nextLi.scrollIntoView) nextLi.scrollIntoView({ block: 'nearest' });
      }
    } else {
      renderThemeList();
    }
    schedulePreview(items[next]);      /* live preview */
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
      (el.classicModal && !el.classicModal.hidden) ||
      (el.customModal && !el.customModal.hidden) ||
      (el.customDoneModal && !el.customDoneModal.hidden) ||
      (el.insightsModal && !el.insightsModal.hidden) ||
      (el.soundModal && !el.soundModal.hidden) ||
      (el.profilePop && !el.profilePop.hidden) ||
      (el.settingsPop && !el.settingsPop.hidden);
  }

  /* -------------------------------------------------------------- insights */
  /* Offline analytics dashboard: summary cards, an inline-SVG WPM/accuracy
     trend over the last 50 history entries, and per-key/bigram rankings
     for the active layout. Rendered fresh on every open. */

  var insFilter = { layout: 'all', range: 'all', hmMode: 'speed' };

  function insightsActiveLayout() {
    if (insFilter.layout === 'e') return 'english';
    if (insFilter.layout === 't') return 'traditional';
    if (insFilter.layout === 'r') return 'romanized';
    return state.settings.layout;
  }

  function filteredInsightsHistory() {
    var hist = state.history || [];
    var now = Date.now();
    var cutoff = insFilter.range === '7' ? now - 7 * 86400000
      : (insFilter.range === '30' ? now - 30 * 86400000 : 0);
    return hist.filter(function (h) {
      if (!h) return false;
      if (insFilter.layout !== 'all' && h.l !== insFilter.layout) return false;
      if (cutoff && (Number(h.t) || 0) < cutoff) return false;
      return true;
    });
  }

  function distinctLayoutsIn(hist) {
    var seen = {}, list = [];
    (hist || []).forEach(function (h) {
      if (!h || !h.l || seen[h.l]) return;
      seen[h.l] = true;
      list.push(h.l);
    });
    return list;
  }

  function isMixedLayouts(hist) {
    return insFilter.layout === 'all' && distinctLayoutsIn(hist).length > 1;
  }

  function syncInsightsLayoutFilterUI() {
    if (!el.insLayoutFilter) return;
    Array.prototype.forEach.call(el.insLayoutFilter.querySelectorAll('button'), function (btn) {
      var on = btn.dataset.val === insFilter.layout;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderInsightsChart(histAll, mixed) {
    var wrap = el.insightsChart;
    if (!wrap) return;
    var target = currentTargetWpm();

    /* Mixed layouts ("All" with >1 layout in range): draw one 5-session moving
       average line per layout with distinct stroke patterns and direct end labels;
       hide thin per-session lines. */
    if (mixed) {
      var order = [
        { code: 'e', label: 'En', cls: 'chart-line-e' },
        { code: 'r', label: 'Rom', cls: 'chart-line-r' },
        { code: 't', label: 'Trad', cls: 'chart-line-t' }
      ];
      var series = [];
      var maxLen = 0;
      var maxWpmM = Math.max(40, EXAM_PASS_NET + 5);
      order.forEach(function (spec) {
        var rows = (histAll || []).filter(function (h) { return h && h.l === spec.code; }).slice(-24);
        if (rows.length < 2) return;
        var ws = rows.map(function (h) { return Number(h.w != null ? h.w : h.wpm) || 0; });
        var ma = movingAverage(ws, 5);
        ma.forEach(function (v) { if (v > maxWpmM) maxWpmM = v; });
        if (ma.length > maxLen) maxLen = ma.length;
        series.push({ code: spec.code, label: spec.label, cls: spec.cls, ma: ma, rows: rows });
      });
      if (el.insightsChartNote) {
        el.insightsChartNote.textContent = series.length
          ? '5-session moving average per layout · solid = En · dashed = Rom · dash-dot = Trad'
          : '';
      }
      if (!series.length) {
        wrap.innerHTML = '<p class="ins-empty">Not enough data yet (needs 2 sessions)</p>';
        return;
      }
      var WM = 560, HM = 196, pL = 42, pR = 46, pT = 14, pB = 26;
      maxWpmM = Math.ceil(maxWpmM * 1.12);
      function XM(i, len) { return pL + (WM - pL - pR) * (len <= 1 ? 0.5 : i / (len - 1)); }
      function YM(v) { return pT + (HM - pT - pB) * (1 - v / maxWpmM); }
      var mSummary = 'Mixed-layout 5-session speed trends: ' + series.map(function (s) {
        return s.label + ' latest ' + s.ma[s.ma.length - 1].toFixed(1) + ' WPM';
      }).join(', ') + '.';
      var mOut = ['<svg viewBox="0 0 ' + WM + ' ' + HM + '" role="img" aria-label="' + mSummary + '">'];
      [0, 0.5, 1].forEach(function (f) {
        var y = YM(maxWpmM * f);
        mOut.push('<line class="chart-grid" x1="' + pL + '" y1="' + y.toFixed(1) +
          '" x2="' + (WM - pR) + '" y2="' + y.toFixed(1) + '"/>');
        mOut.push('<text class="chart-axis" x="' + (pL - 5) + '" y="' + (y + 3).toFixed(1) +
          '" text-anchor="end">' + Math.round(maxWpmM * f) + 'w</text>');
      });
      var yPassM = YM(EXAM_PASS_NET);
      mOut.push('<line class="chart-pass" x1="' + pL + '" y1="' + yPassM.toFixed(1) +
        '" x2="' + (WM - pR) + '" y2="' + yPassM.toFixed(1) + '"/>');
      mOut.push('<text class="chart-axis" x="' + pL + '" y="' + (HM - 6) + '">#1</text>');
      mOut.push('<text class="chart-axis" x="' + (WM - pR) + '" y="' + (HM - 6) +
        '" text-anchor="end">#' + maxLen + '</text>');
      series.forEach(function (s) {
        var pts = s.ma.map(function (v, i) { return XM(i, s.ma.length).toFixed(1) + ',' + YM(v).toFixed(1); });
        mOut.push('<polyline class="' + s.cls + '" points="' + pts.join(' ') + '"/>');
        var endY = YM(s.ma[s.ma.length - 1]);
        mOut.push('<text class="chart-series-lbl" x="' + (WM - pR + 5) + '" y="' + (endY + 3).toFixed(1) + '">' +
          s.label + '</text>');
      });
      mOut.push('</svg>');
      mOut.push('<table class="sr-only"><caption>Mixed-layout 5-session averages</caption><thead><tr><th>Layout</th><th>Latest 5-avg WPM</th><th>Sessions</th></tr></thead><tbody>');
      series.forEach(function (s) {
        mOut.push('<tr><td>' + s.label + '</td><td>' + s.ma[s.ma.length - 1].toFixed(1) + '</td><td>' + s.ma.length + '</td></tr>');
      });
      mOut.push('</tbody></table>');
      wrap.innerHTML = mOut.join('');
      return;
    }

    var hist = (histAll || []).slice(-24);
    if (el.insightsChartNote) {
      el.insightsChartNote.textContent = hist.length >= 2
        ? hist.length + ' sessions · thin dotted = each session · thick solid = 5-session avg · dashed = PSC 25 · dotted = target ' + target + ' wpm'
        : '';
    }
    if (hist.length < 2) {
      wrap.innerHTML = '<p class="ins-empty">Not enough data yet (needs 2 sessions)</p>';
      return;
    }
    var wpms = hist.map(function (h) { return Number(h.w != null ? h.w : h.wpm) || 0; });
    var ma5 = movingAverage(wpms, 5);
    var W = 560, H = 196, padL = 42, padR = 44, padT = 14, padB = 26;
    var maxWpm = Math.max(40, target + 5, EXAM_PASS_NET + 5);
    wpms.forEach(function (wv) { if (wv > maxWpm) maxWpm = wv; });
    maxWpm = Math.ceil(maxWpm * 1.12);
    function X(i) {
      return padL + (W - padL - padR) * (i / (hist.length - 1));
    }
    function YW(v) { return padT + (H - padT - padB) * (1 - v / maxWpm); }
    var lastW = wpms[wpms.length - 1];
    var lastMa = ma5[ma5.length - 1];
    var summary = 'Speed trend over ' + hist.length + ' sessions. Latest: ' +
      lastW.toFixed(1) + ' WPM, 5-session average: ' + lastMa.toFixed(1) +
      ' WPM, target ' + target + ' WPM, PSC pass ' + EXAM_PASS_NET + ' WPM.';
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + summary + '">'];
    [0, 0.5, 1].forEach(function (f) {
      var y = YW(maxWpm * f);
      out.push('<line class="chart-grid" x1="' + padL + '" y1="' + y.toFixed(1) +
        '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '"/>');
      out.push('<text class="chart-axis" x="' + (padL - 5) + '" y="' + (y + 3).toFixed(1) +
        '" text-anchor="end">' + Math.round(maxWpm * f) + 'w</text>');
    });
    /* Dashed PSC pass line (25 wpm) */
    var yPass = YW(EXAM_PASS_NET);
    out.push('<line class="chart-pass" x1="' + padL + '" y1="' + yPass.toFixed(1) +
      '" x2="' + (W - padR) + '" y2="' + yPass.toFixed(1) + '"/>');
    out.push('<text class="chart-axis" x="' + (W - padR + 4) + '" y="' + (yPass + 3).toFixed(1) +
      '">PSC 25</text>');
    /* Dotted target line */
    var yTgt = YW(target);
    if (Math.abs(yTgt - yPass) >= 10) {
      out.push('<line class="chart-target" x1="' + padL + '" y1="' + yTgt.toFixed(1) +
        '" x2="' + (W - padR) + '" y2="' + yTgt.toFixed(1) + '"/>');
      out.push('<text class="chart-axis" x="' + (W - padR + 4) + '" y="' + (yTgt + 3).toFixed(1) +
        '">Tgt ' + target + '</text>');
    }
    out.push('<text class="chart-axis" x="' + padL + '" y="' + (H - 6) + '">#1</text>');
    out.push('<text class="chart-axis" x="' + (W - padR) + '" y="' + (H - 6) +
      '" text-anchor="end">#' + hist.length + '</text>');

    var rawPts = wpms.map(function (wv, i) { return X(i).toFixed(1) + ',' + YW(wv).toFixed(1); });
    var maPts = ma5.map(function (mv, i) { return X(i).toFixed(1) + ',' + YW(mv).toFixed(1); });
    var area = 'M' + X(0).toFixed(1) + ',' + YW(0).toFixed(1) +
      ' L' + maPts.join(' L') +
      ' L' + X(hist.length - 1).toFixed(1) + ',' + YW(0).toFixed(1) + ' Z';
    out.push('<path class="chart-area" d="' + area + '"/>');
    out.push('<polyline class="chart-raw" points="' + rawPts.join(' ') + '"/>');
    out.push('<polyline class="chart-line" points="' + maPts.join(' ') + '"/>');

    hist.forEach(function (h, i) {
      var wv = wpms[i];
      var mv = ma5[i];
      var tip = dayKey(h.t) + ' · ' + wv.toFixed(1) + ' wpm · 5-avg ' + mv.toFixed(1) + ' wpm';
      var cls = (h.m === 'p' || h.mode === 'psc') ? 'chart-psc' : 'chart-point';
      out.push('<circle class="' + cls + '" cx="' + X(i).toFixed(1) + '" cy="' + YW(wv).toFixed(1) +
        '" r="' + (h.m === 'p' ? '3.5' : '2.4') + '"><title>' + tip + '</title></circle>');
    });
    out.push('</svg>');

    /* Visually hidden table equivalent for screen readers */
    out.push('<table class="sr-only"><caption>Speed trend sessions</caption><thead><tr><th>Session</th><th>Date</th><th>Net WPM</th><th>5-session avg</th></tr></thead><tbody>');
    hist.forEach(function (h, i) {
      out.push('<tr><td>' + (i + 1) + '</td><td>' + dayKey(h.t) + '</td><td>' +
        wpms[i].toFixed(1) + '</td><td>' + ma5[i].toFixed(1) + '</td></tr>');
    });
    out.push('</tbody></table>');
    wrap.innerHTML = out.join('');
  }

  function renderInsightsHeatmap(histAll) {
    if (!el.insHeatmap) return;
    el.insHeatmap.textContent = '';
    if (!histAll.length) {
      el.insHeatmap.innerHTML = '<p class="ins-empty">Not enough data yet (needs 1 session)</p>';
      return;
    }
    var byDay = {};
    histAll.forEach(function (h) {
      if (!(Number(h.t) > 0)) return;
      var k = dayKey(h.t);
      byDay[k] = (byDay[k] || 0) + (Number(h.d) || 0) / 60;
    });
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var activeDays = 0, totalMins = 0;
    var grid = document.createElement('div');
    grid.className = 'ins-heat-grid';
    grid.setAttribute('role', 'img');
    var srList = document.createElement('ul');
    srList.className = 'sr-only';

    for (var w = 13; w >= 0; w--) {
      var col = document.createElement('div');
      col.className = 'ins-heat-col';
      for (var d = 6; d >= 0; d--) {
        var offset = w * 7 + d;
        var dt = new Date(today.getTime() - offset * 86400000);
        var dk = todayKey(dt);
        var mins = byDay[dk] || 0;
        var lv = mins <= 0 ? 0 : (mins < 5 ? 1 : (mins < 15 ? 2 : (mins < 30 ? 3 : 4)));
        if (mins > 0) {
          activeDays++;
          totalMins += mins;
          var li = document.createElement('li');
          li.textContent = dk + ': ' + mins.toFixed(1) + ' minutes';
          srList.appendChild(li);
        }
        var cell = document.createElement('span');
        cell.className = 'ins-heat-cell';
        cell.dataset.lv = String(lv);
        cell.title = dk + ' · ' + mins.toFixed(1) + ' min';
        col.appendChild(cell);
      }
      grid.appendChild(col);
    }
    grid.setAttribute('aria-label', '14-week activity heatmap: ' + activeDays +
      ' active days, ' + Math.round(totalMins) + ' minutes total.');
    el.insHeatmap.appendChild(grid);
    el.insHeatmap.appendChild(srList);
  }

  function renderInsightsPscAndSplit(histAll) {
    if (el.insPscTable) {
      var durs = [30, 60, 120, 300];
      var byDur = {};
      histAll.forEach(function (h) {
        if (!h || h.m !== 'p' || !(Number(h.x) > 0)) return;
        var k = String(Math.round(Number(h.x)));
        if (!byDur[k] || h.w > byDur[k].w) byDur[k] = { w: h.w, a: h.a };
      });
      var hasAny = false;
      var html = '<table class="ins-psc-table"><thead><tr><th>Duration</th><th>Best Net</th><th>Accuracy</th></tr></thead><tbody>';
      durs.forEach(function (sec) {
        var rec = byDur[String(sec)];
        if (!rec && insFilter.layout === 'all' && insFilter.range === 'all' &&
            state.best.examByDuration && state.best.examByDuration[String(sec)]) {
          var sb = state.best.examByDuration[String(sec)];
          rec = { w: sb.net, a: sb.acc };
        }
        if (rec) hasAny = true;
        html += '<tr><td>' + formatExamDurationLabel(sec) + '</td><td>' +
          (rec ? Number(rec.w).toFixed(1) + ' wpm' : '—') + '</td><td>' +
          (rec ? Number(rec.a).toFixed(1) + '%' : '—') + '</td></tr>';
      });
      html += '</tbody></table>';
      el.insPscTable.innerHTML = hasAny ? html
        : '<p class="ins-empty">No PSC exams completed yet — try a 30s or 5m exam.</p>';
    }
    if (el.insModeSplit) {
      var ma = 0, md = 0, mp = 0, mc = 0, mw = 0;
      histAll.forEach(function (h) {
        var mins = (Number(h.d) || 0) / 60;
        if (h.m === 'p') mp += mins;
        else if (h.m === 'c') mc += mins;
        else if (h.m === 'd') md += mins;
        else if (h.m === 'w') mw += mins;
        else ma += mins;
      });
      var tot = ma + md + mp + mc + mw;
      if (tot <= 0) {
        el.insModeSplit.innerHTML = '<p class="ins-empty">No timed sessions in this filter yet.</p>';
      } else {
        var pa = Math.round((ma / tot) * 100);
        var pd = Math.round((md / tot) * 100);
        var pp = Math.round((mp / tot) * 100);
        var pw = Math.round((mw / tot) * 100);
        var pc = Math.max(0, 100 - pa - pd - pp - pw);
        el.insModeSplit.innerHTML =
          '<div class="ins-split-bar" role="img" aria-label="Time split: Adaptive ' + pa + '%, Classic ' + pd + '%, PSC ' + pp + '%, Paper ' + pw + '%, Custom ' + pc + '%">' +
            '<span class="ins-split-a" style="width:' + pa + '%"></span>' +
            '<span class="ins-split-d" style="width:' + pd + '%"></span>' +
            '<span class="ins-split-p" style="width:' + pp + '%"></span>' +
            '<span class="ins-split-c" style="width:' + (pc + pw) + '%"></span>' +
          '</div>' +
          '<div class="ins-split-legend">' +
            '<span>Adaptive ' + pa + '% (' + ma.toFixed(1) + 'm)</span>' +
            '<span>Classic ' + pd + '% (' + md.toFixed(1) + 'm)</span>' +
            '<span>PSC ' + pp + '% (' + mp.toFixed(1) + 'm)</span>' +
            '<span>Paper ' + pw + '% (' + mw.toFixed(1) + 'm)</span>' +
            '<span>Custom ' + pc + '% (' + mc.toFixed(1) + 'm)</span>' +
          '</div>';
      }
    }
  }

  function insightsCard(label, value, sub, subCls) {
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
      s.className = 'insight-sub' + (subCls ? ' ' + subCls : '');
      s.textContent = sub;
      card.appendChild(s);
    }
    return card;
  }

  function bestStreakDays() {
    var daysMap = {};
    Object.keys(state.daily || {}).forEach(function (k) {
      if ((Number(state.daily[k]) || 0) > 0) daysMap[k] = true;
    });
    (state.history || []).forEach(function (h) {
      if (h && Number(h.t) > 0) daysMap[dayKey(h.t)] = true;
    });
    var keys = Object.keys(daysMap).sort();
    if (!keys.length) return 0;
    var best = 1, cur = 1;
    for (var i = 1; i < keys.length; i++) {
      var prev = new Date(keys[i - 1] + 'T00:00:00');
      var next = new Date(keys[i] + 'T00:00:00');
      var diff = Math.round((next - prev) / 86400000);
      if (diff === 1) { cur++; if (cur > best) best = cur; }
      else if (diff > 1) cur = 1;
    }
    return best;
  }

  function thisWeekMinutes() {
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    var sum = 0;
    for (var i = 0; i < 7; i++) {
      var dt = new Date(now.getTime() - i * 86400000);
      sum += Number((state.daily && state.daily[todayKey(dt)]) || 0);
    }
    return sum;
  }

  function formatDeltaSub(d, suffix) {
    if (d == null) return { text: 'last 10 sessions', cls: '' };
    if (d > 0) return { text: '\u25B2 +' + d.toFixed(1) + suffix + ' vs prev 10', cls: 'delta-up' };
    if (d < 0) return { text: '\u25BC ' + Math.abs(d).toFixed(1) + suffix + ' vs prev 10', cls: 'delta-down' };
    return { text: '\u2192 0.0' + suffix + ' vs prev 10', cls: '' };
  }

  var COMBINING_MARK_RE = /^[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u0300-\u036F]/;

  function isCombiningMark(ch) {
    if (typeof ch !== 'string' || !ch) return false;
    try { if (/^\p{M}/u.test(ch)) return true; } catch (e) {}
    return COMBINING_MARK_RE.test(ch);
  }

  function displayChar(ch) {
    if (typeof ch !== 'string' || !ch) return '';
    return isCombiningMark(ch) ? '\u25CC' + ch : ch;
  }

  var SPOKEN_CHAR_NAMES = {
    'ा': 'matra aa', 'ि': 'matra i', 'ी': 'matra ii', 'ु': 'matra u',
    'ू': 'matra uu', 'ृ': 'matra ri', 'े': 'matra e', 'ै': 'matra ai',
    'ो': 'matra o', 'ौ': 'matra au', '्': 'halant', 'ं': 'anusvara',
    'ँ': 'chandrabindu', 'ः': 'visarga', '़': 'nukta', '।': 'purna viram',
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu',
    'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
    'क': 'ka', 'ख': 'kha', 'ग': 'ga', 'घ': 'gha', 'ङ': 'nga',
    'च': 'cha', 'छ': 'chha', 'ज': 'ja', 'झ': 'jha', 'ञ': 'nya',
    'ट': 'ta', 'ठ': 'tha', 'ड': 'da', 'ढ': 'dha', 'ण': 'na',
    'त': 'ta', 'थ': 'tha', 'द': 'da', 'ध': 'dha', 'न': 'na',
    'प': 'pa', 'फ': 'pha', 'ब': 'ba', 'भ': 'bha', 'म': 'ma',
    'य': 'ya', 'र': 'ra', 'ल': 'la', 'व': 'wa', 'श': 'sha',
    'ष': 'sha', 'स': 'sa', 'ह': 'ha'
  };

  function spokenChar(ch) {
    if (!ch) return '';
    return SPOKEN_CHAR_NAMES[ch] || ch;
  }

  function spokenTransition(prev, curr) {
    return 'after ' + spokenChar(prev) + ', then ' + spokenChar(curr);
  }

  function spokenMistake(typed, exp) {
    return 'typed ' + spokenChar(typed) + ' instead of ' + spokenChar(exp);
  }

  function renderInsightsFocus(layout) {
    if (!el.insFocusList) return;
    el.insFocusList.textContent = '';
    var items = buildFocus(layout);
    if (!items.length) {
      var empty = document.createElement('p');
      empty.className = 'ins-empty';
      empty.textContent = 'Not enough data yet (needs 10 sessions)';
      el.insFocusList.appendChild(empty);
      return;
    }
    items.forEach(function (it) {
      var box = document.createElement('div');
      box.className = 'ins-focus-item';
      var t = document.createElement('div');
      t.className = 'ins-focus-title';
      t.textContent = it.title;
      var w = document.createElement('p');
      w.className = 'ins-focus-why';
      w.textContent = it.why;
      if (it.whyAria) w.setAttribute('aria-label', it.whyAria);
      box.appendChild(t);
      box.appendChild(w);
      el.insFocusList.appendChild(box);
    });
  }

  var FINGER_LABELS = {
    lp: 'L Pinky', lr: 'L Ring', lm: 'L Middle', li: 'L Index',
    ri: 'R Index', rm: 'R Middle', rr: 'R Ring', rp: 'R Pinky'
  };

  function renderInsightsKeyHeatmap(layout) {
    if (!el.insKeyHeatmap) return;
    el.insKeyHeatmap.textContent = '';
    if (el.insightsLayout) {
      el.insightsLayout.textContent = layout === 'english' ? 'English'
        : (layout === 'traditional' ? 'Traditional' : 'Romanized');
    }
    var map = (state.progress && state.progress[layout]) || {};
    var mode = insFilter.hmMode || 'speed';
    var hasAny = Object.keys(map).some(function (ch) {
      return ch !== 'bigrams' && charHits(map[ch]) > 0;
    });
    if (!hasAny) {
      el.insKeyHeatmap.innerHTML = '<p class="ins-empty">Not enough data yet (needs 1 session)</p>';
      return;
    }

    var uList = unlockedKeysList(layout);
    var unlocked = {};
    uList.forEach(function (ch) { unlocked[ch] = true; });
    var srList = document.createElement('ul');
    srList.className = 'sr-only';

    if (mode === 'finger') {
      var byFinger = {};
      Object.keys(map).forEach(function (ch) {
        if (ch === 'bigrams') return;
        var st = map[ch];
        var hits = Number(st && st.h) || 0, misses = Number(st && st.m) || 0;
        if (hits + misses <= 0) return;
        var f = keyFinger(ch, layout);
        if (!f || !FINGER_LABELS[f]) return;
        if (!byFinger[f]) byFinger[f] = { wpms: [], accs: [] };
        byFinger[f].wpms.push(keyWpmFor(st));
        byFinger[f].accs.push((hits / (hits + misses)) * 100);
      });
      var fGrid = document.createElement('div');
      fGrid.className = 'ins-finger-grid';
      ['lp', 'lr', 'lm', 'li', 'ri', 'rm', 'rr', 'rp'].forEach(function (f) {
        var g = byFinger[f];
        var card = document.createElement('div');
        card.className = 'ins-finger-card';
        var medW = g ? round1(medianOf(g.wpms)) : null;
        var medA = g ? round1(medianOf(g.accs)) : null;
        card.innerHTML = '<span>' + FINGER_LABELS[f] + '</span><strong>' +
          (medW != null ? Math.round(medW) + ' wpm' : '—') + '</strong><span>' +
          (medA != null ? medA.toFixed(0) + '% acc' : 'no data') + '</span>';
        fGrid.appendChild(card);
        if (medW != null) {
          var li = document.createElement('li');
          li.textContent = FINGER_LABELS[f] + ': ' + medW.toFixed(1) + ' WPM, ' + medA.toFixed(1) + '% accuracy';
          srList.appendChild(li);
        }
      });
      el.insKeyHeatmap.appendChild(fGrid);
      el.insKeyHeatmap.appendChild(srList);
      return;
    }

    function makeTile(ch) {
      var st = map[ch];
      var isLocked = !unlocked[ch];
      var hits = Number(st && st.h) || 0, misses = Number(st && st.m) || 0;
      var total = hits + misses;
      var wpm = total > 0 ? keyWpmFor(st) : 0;
      var acc = total > 0 ? (hits / total) * 100 : 0;
      var level = 0;
      if (!isLocked && total > 0) {
        if (mode === 'accuracy') {
          level = acc >= 98 ? 5 : acc >= 95 ? 4 : acc >= 90 ? 3 : acc >= 85 ? 2 : acc >= 80 ? 1 : 0;
        } else {
          var c = confidenceFor(st);
          level = c >= 1 ? 5 : Math.max(0, Math.min(4, Math.floor(c * 5)));
        }
      }
      var tile = document.createElement('span');
      tile.className = 'ins-hm-tile' + (layout === 'english' ? ' is-en' : '');
      tile.dataset.locked = isLocked ? 'true' : 'false';
      tile.dataset.level = String(level);
      var lbl = layout === 'english' ? ch.toUpperCase() : displayChar(ch);
      var valText = total > 0 ? (mode === 'accuracy' ? Math.round(acc) + '%' : Math.round(wpm) + 'w') : '';
      tile.title = lbl + (isLocked ? ' · locked' : (total > 0 ? ' · ' + Math.round(wpm) + ' wpm · ' + acc.toFixed(1) + '%' : ' · unlocked'));
      tile.setAttribute('aria-label', spokenChar(ch) + (isLocked ? ', locked' : (total > 0 ? ', ' + Math.round(wpm) + ' wpm, ' + acc.toFixed(1) + '% accuracy' : ', unlocked')));
      tile.innerHTML = '<span>' + lbl + '</span>' + (valText ? '<span class="ins-hm-sub">' + valText + '</span>' : '');
      if (!isLocked && total > 0) {
        var li = document.createElement('li');
        li.textContent = lbl + ' (' + spokenChar(ch) + '): ' + Math.round(wpm) + ' WPM, ' + acc.toFixed(1) + '% accuracy';
        srList.appendChild(li);
      }
      return tile;
    }

    if (layout === 'english') {
      var rows = [
        ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
        ['z', 'x', 'c', 'v', 'b', 'n', 'm']
      ];
      var kbWrap = document.createElement('div');
      kbWrap.className = 'ins-kb-rows';
      rows.forEach(function (r, idx) {
        var rowEl = document.createElement('div');
        rowEl.className = 'ins-kb-row r' + idx;
        r.forEach(function (ch) { rowEl.appendChild(makeTile(ch)); });
        kbWrap.appendChild(rowEl);
      });
      el.insKeyHeatmap.appendChild(kbWrap);
    } else {
      var strip = document.createElement('div');
      strip.className = 'ins-hm-strip';
      orderForLayout(layout).forEach(function (ch) { strip.appendChild(makeTile(ch)); });
      el.insKeyHeatmap.appendChild(strip);
    }
    var legend = document.createElement('p');
    legend.className = 'ins-hm-legend';
    legend.textContent = 'w = wpm. slower to faster. dashed = not unlocked yet';
    el.insKeyHeatmap.appendChild(legend);
    el.insKeyHeatmap.appendChild(srList);
  }

  function renderInsightsCategoryBars(layout) {
    if (!el.insCategoryBars) return;
    el.insCategoryBars.textContent = '';
    var stats = categoryStats(layout);
    var cats = Object.keys(stats);
    if (!cats.length) {
      el.insCategoryBars.innerHTML = '<p class="ins-empty">Not enough data yet (needs 1 session)</p>';
      return;
    }
    var maxW = Math.max(currentTargetWpm(), 30);
    var ranked = [];
    var few = [];
    cats.forEach(function (c) {
      if (stats[c].medianWpm > maxW) maxW = stats[c].medianWpm;
      if ((stats[c].hits || 0) >= 30) ranked.push(c);
      else few.push(c);
    });
    ranked.sort(function (a, b) { return stats[a].medianWpm - stats[b].medianWpm; });
    few.sort(function (a, b) { return (stats[b].hits || 0) - (stats[a].hits || 0); });
    var slowestCat = ranked.length > 1 ? ranked[0] : null;
    var ordered = ranked.concat(few);

    var srList = document.createElement('ul');
    srList.className = 'sr-only';
    ordered.forEach(function (c) {
      var s = stats[c];
      var isFew = (s.hits || 0) < 30;
      var isSlowest = !isFew && c === slowestCat;
      var row = document.createElement('div');
      row.className = 'ins-cat-row';
      var pct = Math.max(4, Math.min(100, Math.round((s.medianWpm / maxW) * 100)));
      var tagHtml = isSlowest
        ? ' <span class="ins-tag-slow">slowest</span>'
        : (isFew ? ' <span class="ins-tag-few">(few samples)</span>' : '');
      var catLbl = displayChar(c);
      row.innerHTML =
        '<div class="ins-cat-head"><div><span class="ins-cat-name">' + catLbl + tagHtml +
        '</span><span class="ins-cat-hits">' + (s.hits || 0) + ' hits</span></div>' +
        '<span class="ins-cat-meta">' + Math.round(s.medianWpm) + ' wpm · ' +
        s.medianAcc.toFixed(0) + '%</span></div>' +
        '<div class="ins-bar-track"><div class="ins-bar-fill" style="width:' + pct + '%"></div></div>';
      el.insCategoryBars.appendChild(row);
      var li = document.createElement('li');
      li.textContent = c + ' (' + (s.hits || 0) + ' hits): ' + s.medianWpm.toFixed(1) + ' WPM, ' +
        s.medianAcc.toFixed(1) + '% accuracy' + (isSlowest ? ' (slowest)' : (isFew ? ' (few samples)' : ''));
      srList.appendChild(li);
    });
    el.insCategoryBars.appendChild(srList);
  }

  function renderInsightsSlowBigrams(layout) {
    if (!el.insSlowBigrams) return;
    el.insSlowBigrams.textContent = '';
    var rows = slowestBigrams(layout, 6);
    if (!rows.length) {
      el.insSlowBigrams.innerHTML = '<p class="ins-empty">Not enough data yet (needs 6 hits per pair)</p>';
      return;
    }
    var html = '<table class="ins-psc-table"><thead><tr><th>Pair</th><th>ms</th><th>\u00D7 avg</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      var pairText = displayChar(r.prev) + ' \u2192 ' + displayChar(r.curr);
      var aria = spokenTransition(r.prev, r.curr);
      html += '<tr><td class="ins-pair-cell" aria-label="' + aria + '">' + pairText + '</td><td>' +
        Math.round(r.ewmaMs) + '</td><td>' + r.ratio.toFixed(1) + 'x</td></tr>';
    });
    html += '</tbody></table>';
    el.insSlowBigrams.innerHTML = html;
  }

  function renderInsightsConfusions(layout) {
    if (!el.insConfusions) return;
    el.insConfusions.textContent = '';
    var map = (state.confusions && state.confusions[layout]) || {};
    var rows = Object.keys(map).map(function (k) {
      var parts = k.split('|');
      return { exp: parts[0], typed: parts[1], count: Number(map[k]) || 0 };
    }).filter(function (r) { return r.count > 0 && r.exp && r.typed; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 6);
    var panel = el.insConfusions.closest ? el.insConfusions.closest('.ins-panel') : null;
    if (!rows.length) {
      if (panel) panel.classList.add('is-compact');
      el.insConfusions.innerHTML = '<p class="ins-empty">Mistakes are recorded from now on.</p>';
      return;
    }
    if (panel) panel.classList.remove('is-compact');
    var maxC = rows[0].count || 1;
    var srList = document.createElement('ul');
    srList.className = 'sr-only';
    rows.forEach(function (r) {
      var pct = Math.max(8, Math.round((r.count / maxC) * 100));
      var pairText = displayChar(r.typed) + ' \u2192 ' + displayChar(r.exp);
      var aria = spokenMistake(r.typed, r.exp);
      var row = document.createElement('div');
      row.className = 'ins-conf-row';
      row.innerHTML = '<span class="ins-conf-pair" aria-label="' + aria + '">' + pairText + '</span>' +
        '<div class="ins-bar-track"><div class="ins-conf-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="ins-bar-val">' + r.count + '</span>';
      el.insConfusions.appendChild(row);
      var li = document.createElement('li');
      li.textContent = aria + ': ' + r.count + ' times';
      srList.appendChild(li);
    });
    el.insConfusions.appendChild(srList);
  }

  function renderInsightsTimeOfDay(histAll, mixed) {
    if (!el.insTimeOfDay) return;
    el.insTimeOfDay.textContent = '';
    if (mixed) {
      el.insTimeOfDay.innerHTML = '<p class="ins-empty">Choose a layout</p>';
      return;
    }
    var stats = timeOfDayStats(histAll);
    var slots = [
      { key: 'morning', label: 'Morning' },
      { key: 'afternoon', label: 'Afternoon' },
      { key: 'evening', label: 'Evening' },
      { key: 'night', label: 'Night' }
    ];
    var bestKey = null, bestW = -1, maxW = 1;
    slots.forEach(function (s) {
      var b = stats[s.key];
      if (b && b.avgWpm > maxW) maxW = b.avgWpm;
      if (b && b.avgWpm > bestW) { bestW = b.avgWpm; bestKey = s.key; }
    });
    if (!bestKey) {
      el.insTimeOfDay.innerHTML = '<p class="ins-empty">Not enough data yet (needs 10 sessions in a window)</p>';
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'ins-tod-bars';
    var srList = document.createElement('ul');
    srList.className = 'sr-only';
    slots.forEach(function (s) {
      var b = stats[s.key];
      var row = document.createElement('div');
      row.className = 'ins-tod-row' + (s.key === bestKey ? ' is-best' : '');
      var pct = b ? Math.max(8, Math.round((b.avgWpm / maxW) * 100)) : 0;
      row.innerHTML = '<span class="ins-tod-label">' + s.label + '</span>' +
        '<div class="ins-bar-track"><div class="ins-bar-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="ins-bar-val">' + (b ? Math.round(b.avgWpm) + ' wpm' : '—') + '</span>';
      wrap.appendChild(row);
      var li = document.createElement('li');
      li.textContent = s.label + ': ' + (b ? b.avgWpm.toFixed(1) + ' WPM (' + b.count + ' sessions)' : 'not enough data');
      srList.appendChild(li);
    });
    el.insTimeOfDay.appendChild(wrap);
    el.insTimeOfDay.appendChild(srList);
  }

  function renderInsightsPscGrossNet(histAll) {
    if (!el.insPscGrossNet) return;
    el.insPscGrossNet.textContent = '';
    var data = pscGrossNet(histAll);
    var entries = data.entries.filter(function (e) {
      return e && e.gross != null && isFinite(e.gross) && isFinite(e.net);
    });
    if (entries.length < 2) {
      el.insPscGrossNet.innerHTML = '<p class="ins-empty">Not enough data yet (needs 2 PSC exams)</p>';
      return;
    }
    var gapSum = 0;
    entries.forEach(function (e) { gapSum += (e.gross - e.net); });
    var avgGap = round1(gapSum / entries.length);
    var W = 280, H = 132, padL = 28, padR = 10, padT = 12, padB = 22;
    var maxW = Math.max(35, EXAM_PASS_NET + 5);
    entries.forEach(function (e) {
      if (e.net > maxW) maxW = e.net;
      if (e.gross > maxW) maxW = e.gross;
    });
    maxW = Math.ceil(maxW * 1.15);
    function Y(v) { return padT + (H - padT - padB) * (1 - v / maxW); }
    var slotW = (W - padL - padR) / entries.length;
    var barW = Math.min(14, Math.max(6, slotW * 0.28));
    var summary = 'PSC gross vs net WPM for last ' + entries.length + ' exams. Average gap: ' +
      avgGap.toFixed(1) + ' WPM.';
    var out = ['<div class="insights-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + summary + '">'];
    var yPass = Y(EXAM_PASS_NET);
    out.push('<line class="chart-pass" x1="' + padL + '" y1="' + yPass.toFixed(1) +
      '" x2="' + (W - padR) + '" y2="' + yPass.toFixed(1) + '"/>');
    out.push('<text class="chart-axis" x="' + (padL - 4) + '" y="' + (yPass + 3).toFixed(1) + '" text-anchor="end">25</text>');
    entries.forEach(function (e, i) {
      var cx = padL + slotW * (i + 0.5);
      var base = Y(0);
      var gy = Y(e.gross);
      out.push('<rect class="chart-bar-gross" x="' + (cx - barW - 1).toFixed(1) + '" y="' + gy.toFixed(1) +
        '" width="' + barW.toFixed(1) + '" height="' + Math.max(1, base - gy).toFixed(1) +
        '" rx="2"><title>Exam #' + (i + 1) + ' Gross: ' + e.gross.toFixed(1) + ' wpm</title></rect>');
      var ny = Y(e.net);
      out.push('<rect class="chart-bar-net" x="' + (cx + 1).toFixed(1) + '" y="' + ny.toFixed(1) +
        '" width="' + barW.toFixed(1) + '" height="' + Math.max(1, base - ny).toFixed(1) +
        '" rx="2"><title>Exam #' + (i + 1) + ' Net: ' + e.net.toFixed(1) + ' wpm</title></rect>');
      out.push('<text class="chart-axis" x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">#' + (i + 1) + '</text>');
    });
    out.push('</svg></div>');
    out.push('<div class="ins-bar-legend" aria-hidden="true">' +
      '<span class="ins-bar-legend-item"><span class="ins-bar-swatch gross"></span>Gross</span>' +
      '<span class="ins-bar-legend-item"><span class="ins-bar-swatch net"></span>Net</span>' +
      '<span class="ins-bar-legend-item"><span class="ins-bar-swatch pass"></span>PSC 25</span>' +
      '</div>');
    var takeaway = avgGap <= 2
      ? 'Average gross-to-net gap is ' + avgGap.toFixed(1) + ' wpm — clean accuracy is preserving your speed.'
      : 'Errors cost an average of ' + avgGap.toFixed(1) + ' wpm between gross and net speed.';
    out.push('<p class="ins-takeaway">' + takeaway + '</p>');
    out.push('<table class="sr-only"><caption>PSC gross vs net</caption><thead><tr><th>Exam</th><th>Gross WPM</th><th>Net WPM</th><th>Gap</th></tr></thead><tbody>');
    entries.forEach(function (e, i) {
      out.push('<tr><td>#' + (i + 1) + '</td><td>' + e.gross.toFixed(1) +
        '</td><td>' + e.net.toFixed(1) + '</td><td>' + round1(e.gross - e.net).toFixed(1) + '</td></tr>');
    });
    out.push('</tbody></table>');
    el.insPscGrossNet.innerHTML = out.join('');
  }

  function renderInsights() {
    var hist = filteredInsightsHistory();
    var layout = insightsActiveLayout();
    var mixed = isMixedLayouts(hist);
    if (el.insMixedNote) el.insMixedNote.hidden = !mixed;
    if (el.insightsCards) {
      el.insightsCards.textContent = '';
      var bestWpm = 0;
      hist.forEach(function (h) {
        if ((Number(h.w) || 0) > bestWpm) bestWpm = Number(h.w) || 0;
      });
      var cmp = last10VsPrev10(hist);
      var wpmSub = mixed ? { text: '\u2014', cls: '' }
        : (cmp ? formatDeltaSub(cmp.wpm.delta, '') : { text: 'Needs 10 sessions', cls: '' });
      var accSub = mixed ? { text: '\u2014', cls: '' }
        : (cmp ? formatDeltaSub(cmp.acc.delta, '%') : { text: 'Needs 10 sessions', cls: '' });
      var consistency = (!mixed && hist.length >= 10) ? (function () {
        var last = hist.slice(-10).map(function (h) { return Number(h.w) || 0; });
        var mean = last.reduce(function (s, v) { return s + v; }, 0) / last.length;
        if (!(mean > 0)) return 100;
        var vSum = last.reduce(function (s, v) { return s + (v - mean) * (v - mean); }, 0);
        return Math.max(0, Math.min(100, Math.round(100 * (1 - Math.sqrt(vSum / last.length) / mean))));
      })() : null;
      var weekMins = thisWeekMinutes();
      var streak = streakDays();
      var bestSt = Math.max(streak, bestStreakDays());

      el.insightsCards.appendChild(insightsCard('Avg net wpm (last 10)',
        cmp ? cmp.wpm.avg.toFixed(1) + ' wpm' : '\u2014', wpmSub.text, wpmSub.cls));
      el.insightsCards.appendChild(insightsCard('Best net wpm',
        bestWpm > 0 ? bestWpm.toFixed(1) + ' wpm' : '\u2014', hist.length ? hist.length + ' sessions' : 'Needs 1 session'));
      el.insightsCards.appendChild(insightsCard('Accuracy (last 10)',
        cmp ? cmp.acc.avg.toFixed(1) + '%' : '\u2014', accSub.text, accSub.cls));
      el.insightsCards.appendChild(insightsCard('Consistency',
        mixed ? 'Choose a layout' : (consistency != null ? consistency + '%' : '\u2014'),
        mixed ? '' : (consistency != null ? 'last 10 sessions' : 'Needs 10 sessions')));
      el.insightsCards.appendChild(insightsCard('This week',
        weekMins > 0 ? formatDuration(weekMins) : '0m', 'last 7 days'));
      el.insightsCards.appendChild(insightsCard('Streak',
        streak + ' day' + (streak === 1 ? '' : 's'), 'Best ' + bestSt + ' day' + (bestSt === 1 ? '' : 's')));
    }
    syncDrillUI();
    renderInsightsChart(hist, mixed);
    renderInsightsFocus(layout);
    renderInsightsKeyHeatmap(layout);
    renderInsightsCategoryBars(layout);
    renderInsightsSlowBigrams(layout);
    renderInsightsConfusions(layout);
    renderInsightsTimeOfDay(hist, mixed);
    renderInsightsPscGrossNet(hist);
    renderInsightsPscAndSplit(hist);
    renderInsightsHeatmap(hist);
  }

  function openInsights() {
    if (!el.insightsModal) return;
    closeSettings();
    closeProfilePop();
    insFilter.layout = layoutCode(state.settings.layout);
    syncInsightsLayoutFilterUI();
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

  /* ------------------------------------------------- pure analytics helpers */

  function medianOf(nums) {
    if (!nums || !nums.length) return 0;
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function round1(v) {
    return Math.round(v * 10) / 10;
  }

  function movingAverage(values, n) {
    if (!Array.isArray(values) || !values.length) return [];
    var win = Math.max(1, Math.floor(Number(n) || 1));
    var out = new Array(values.length);
    for (var i = 0; i < values.length; i++) {
      var start = Math.max(0, i - win + 1);
      var sum = 0, cnt = 0;
      for (var j = start; j <= i; j++) {
        var v = Number(values[j]);
        if (isFinite(v)) { sum += v; cnt++; }
      }
      out[i] = cnt ? round1(sum / cnt) : 0;
    }
    return out;
  }

  function last10VsPrev10(histArg) {
    var hist = Array.isArray(histArg) ? histArg : (state.history || []);
    if (hist.length < 10) return null;
    var last10 = hist.slice(-10);
    var prev10 = hist.slice(-20, -10);
    function avgField(rows, key) {
      var sum = 0;
      for (var i = 0; i < rows.length; i++) sum += Number(rows[i][key]) || 0;
      return sum / rows.length;
    }
    var wAvg = round1(avgField(last10, 'w'));
    var aAvg = round1(avgField(last10, 'a'));
    var wPrev = prev10.length ? round1(avgField(prev10, 'w')) : null;
    var aPrev = prev10.length ? round1(avgField(prev10, 'a')) : null;
    return {
      wpm: { avg: wAvg, prevAvg: wPrev, delta: wPrev != null ? round1(wAvg - wPrev) : null },
      acc: { avg: aAvg, prevAvg: aPrev, delta: aPrev != null ? round1(aAvg - aPrev) : null }
    };
  }

  function slowestBigrams(layout, n) {
    var l = layout || state.settings.layout;
    var limit = Math.max(1, Math.floor(Number(n) || 5));
    var map = (state.progress && state.progress[l] && state.progress[l].bigrams) || {};
    var qualified = [];
    Object.keys(map).forEach(function (key) {
      var st = map[key];
      if (!st || typeof st !== 'object') return;
      var hits = Number(st.h) || 0;
      if (hits < 6) return;
      var ms = Number(st.ewmaMs) || EWMA_INIT_MS;
      var parts = key.split('\x01');
      if (parts.length !== 2) return;
      qualified.push({
        key: key, prev: parts[0], curr: parts[1],
        ewmaMs: ms, hits: hits, misses: Number(st.m) || 0, n: Number(st.n) || hits
      });
    });
    if (!qualified.length) return [];
    var med = medianOf(qualified.map(function (q) { return q.ewmaMs; }));
    if (!(med > 0)) med = EWMA_INIT_MS;
    qualified.forEach(function (q) { q.ratio = round1(q.ewmaMs / med); });
    qualified.sort(function (a, b) {
      if (b.ratio !== a.ratio) return b.ratio - a.ratio;
      return b.ewmaMs - a.ewmaMs;
    });
    return qualified.slice(0, limit);
  }

  var VOWEL_SET = {};
  (NT.VOWELS || []).forEach(function (c) { VOWEL_SET[c] = true; });
  var CONSONANT_SET = {};
  (NT.CONSONANTS || []).forEach(function (c) { CONSONANT_SET[c] = true; });
  var MATRA_SET = {};
  (NT.MATRAS || []).forEach(function (c) { MATRA_SET[c] = true; });
  var SIGN_SET = {};
  (NT.SIGNS || []).forEach(function (c) { SIGN_SET[c] = true; });

  function charCategory(ch) {
    if (typeof ch !== 'string' || !ch) return null;
    var norm = NT.normalize(ch);
    if (/^[\x20-\x7E]+$/.test(norm)) {
      if (/^[a-zA-Z]$/.test(norm)) return 'letter';
      if (/^[0-9]$/.test(norm)) return 'digit';
      return 'punctuation';
    }
    if (norm.indexOf('\u094d') !== -1) {
      var pts = Array.from(norm);
      if (pts.length > 1 && CONSONANT_SET[pts[0]]) return 'conjunct';
      return 'sign';
    }
    if (/^[०-९]$/.test(norm)) return 'digit';
    if (CONSONANT_SET[norm]) return 'consonant';
    if (VOWEL_SET[norm]) return 'vowel';
    if (MATRA_SET[norm]) return 'matra';
    if (SIGN_SET[norm] || /[\u0900-\u097F]/.test(norm)) return 'sign';
    return 'punctuation';
  }

  function keyFinger(ch, layout) {
    if (typeof ch !== 'string' || !ch) return null;
    var l = layout || state.settings.layout;
    var loc = null;
    if (l === 'english') {
      loc = NT.bestEnglishKeyFor ? NT.bestEnglishKeyFor(ch) : null;
    } else if (l === 'traditional') {
      loc = NT.bestTradKeyFor ? NT.bestTradKeyFor(ch) : null;
    } else {
      loc = NT.bestRomanKeyFor ? NT.bestRomanKeyFor(ch) : null;
    }
    if (!loc) return null;
    var physKey = loc.key;
    if (!physKey && loc.code && NT.CODE_INFO && NT.CODE_INFO[loc.code]) {
      physKey = NT.CODE_INFO[loc.code][0];
    }
    if (physKey && ZONES[physKey]) return ZONES[physKey];
    if (physKey && ZONES[physKey.toLowerCase()]) return ZONES[physKey.toLowerCase()];
    return null;
  }

  function categoryStats(layout) {
    var l = layout || state.settings.layout;
    var map = (state.progress && state.progress[l]) || {};
    var groups = {};
    Object.keys(map).forEach(function (ch) {
      if (ch === 'bigrams') return;
      var st = map[ch];
      if (!st || typeof st !== 'object') return;
      var hits = Number(st.h) || 0, misses = Number(st.m) || 0;
      var total = hits + misses;
      if (total <= 0) return;
      var cat = charCategory(ch);
      if (!cat) return;
      if (!groups[cat]) groups[cat] = { wpms: [], accs: [], hits: 0 };
      groups[cat].wpms.push(keyWpmFor(st));
      groups[cat].accs.push((hits / total) * 100);
      groups[cat].hits += total;
    });
    var out = {};
    Object.keys(groups).forEach(function (cat) {
      out[cat] = {
        medianWpm: round1(medianOf(groups[cat].wpms)),
        medianAcc: round1(medianOf(groups[cat].accs)),
        count: groups[cat].wpms.length,
        hits: groups[cat].hits
      };
    });
    return out;
  }

  function timeOfDayStats(histArg) {
    var hist = Array.isArray(histArg) ? histArg : (state.history || []);
    var buckets = {
      morning: { sum: 0, count: 0 },
      afternoon: { sum: 0, count: 0 },
      evening: { sum: 0, count: 0 },
      night: { sum: 0, count: 0 }
    };
    hist.forEach(function (h) {
      if (!h || !(Number(h.t) > 0)) return;
      var hr = new Date(h.t).getHours();
      var name = (hr >= 5 && hr < 12) ? 'morning'
        : (hr >= 12 && hr < 17) ? 'afternoon'
        : (hr >= 17 && hr < 22) ? 'evening'
        : 'night';
      buckets[name].sum += Number(h.w) || 0;
      buckets[name].count++;
    });
    var out = {};
    ['morning', 'afternoon', 'evening', 'night'].forEach(function (name) {
      var b = buckets[name];
      out[name] = b.count >= 10
        ? { avgWpm: round1(b.sum / b.count), count: b.count }
        : null;
    });
    return out;
  }

  function pscGrossNet(histArg) {
    var hist = Array.isArray(histArg) ? histArg : (state.history || []);
    var psc = hist.filter(function (h) { return h && h.m === 'p'; }).slice(-5);
    var gapSum = 0, gapCount = 0;
    var entries = psc.map(function (h) {
      var net = round1(Number(h.w) || 0);
      var gross = h.g != null && isFinite(Number(h.g)) ? round1(Number(h.g)) : null;
      var gap = gross != null ? round1(gross - net) : null;
      if (gap != null) { gapSum += gap; gapCount++; }
      return { t: h.t, gross: gross, net: net, gap: gap };
    });
    return {
      entries: entries,
      avgGap: gapCount ? round1(gapSum / gapCount) : null
    };
  }

  function buildFocus(layoutArg) {
    var hist = state.history || [];
    if (hist.length < 10) return [];
    var layout = layoutArg || state.settings.layout;
    var items = [];

    /* Rule 1: Accuracy in last 10 below 95% (PSC below 97%). */
    var recent = last10VsPrev10(hist);
    var accFloor = state.settings.mode === 'psc' ? 97 : 95;
    if (recent && recent.acc.avg < accFloor) {
      items.push({
        title: 'Accuracy before speed',
        why: 'Last 10 sessions averaged ' + recent.acc.avg.toFixed(1) + '% accuracy (target ' + accFloor + '%+).',
        action: null
      });
    }

    /* Rule 2: 3 weakest keys below target speed. */
    var target = currentTargetWpm();
    var map = (state.progress && state.progress[layout]) || {};
    var weak = [];
    unlockedKeysList(layout).forEach(function (ch) {
      var st = map[ch];
      if (!st || charHits(st) <= 0) return;
      var wpm = keyWpmFor(st);
      if (wpm < target) weak.push({ ch: ch, wpm: wpm, conf: confidenceFor(st) });
    });
    weak.sort(function (a, b) { return a.conf - b.conf; });
    if (weak.length) {
      var topWeak = weak.slice(0, 3);
      items.push({
        title: 'Weakest keys',
        why: topWeak.map(function (k) {
          var lbl = layout === 'english' ? k.ch.toUpperCase() : displayChar(k.ch);
          return lbl + ' (' + Math.round(k.wpm) + ' wpm)';
        }).join(', ') + ' below ' + target + ' wpm target.',
        action: 'practiseWeakest'
      });
    }

    /* Rule 3: 3 slowest bigrams above 1.5x median. */
    var slowBg = slowestBigrams(layout, 10).filter(function (b) { return b.ratio > 1.5; }).slice(0, 3);
    if (slowBg.length) {
      items.push({
        title: 'Slow transitions',
        why: slowBg.map(function (b) {
          return displayChar(b.prev) + ' \u2192 ' + displayChar(b.curr) + ' (' + b.ratio.toFixed(1) + 'x)';
        }).join(', ') + '.',
        whyAria: slowBg.map(function (b) {
          return spokenTransition(b.prev, b.curr) + ' (' + b.ratio.toFixed(1) + 'x)';
        }).join(', ') + '.',
        action: null
      });
    }

    /* Rule 4: Consistency below 80%. */
    var consistency = (session && session.dtCount >= 2) ? roundConsistencyPct() : (function () {
      var last = hist.slice(-10).map(function (h) { return Number(h.w) || 0; });
      var mean = last.reduce(function (s, v) { return s + v; }, 0) / last.length;
      if (!(mean > 0)) return 100;
      var vSum = last.reduce(function (s, v) { return s + (v - mean) * (v - mean); }, 0);
      var cv = Math.sqrt(vSum / last.length) / mean;
      return Math.max(0, Math.min(100, Math.round(100 * (1 - cv))));
    })();
    if (consistency < 80) {
      items.push({
        title: 'Steady rhythm',
        why: 'Rhythm consistency is ' + consistency + '% (aim for 80%+).',
        action: null
      });
    }

    return items.slice(0, 3);
  }

  NT.analytics = {
    displayChar: displayChar,
    movingAverage: movingAverage,
    last10VsPrev10: last10VsPrev10,
    slowestBigrams: slowestBigrams,
    charCategory: charCategory,
    keyFinger: keyFinger,
    categoryStats: categoryStats,
    timeOfDayStats: timeOfDayStats,
    pscGrossNet: pscGrossNet,
    buildFocus: buildFocus
  };

  function setDataStatus(msg) {
    if (el.settingsDataNote) {
      el.settingsDataNote.textContent = msg || '';
      el.settingsDataNote.hidden = !msg;
    }
    if (el.insightsNote && el.insightsModal && !el.insightsModal.hidden) {
      el.insightsNote.textContent = msg || '';
    }
  }

  function buildBackupBundle() {
    var d = new Date();
    var name = (state && state.settings && typeof state.settings.userName === 'string')
      ? state.settings.userName.trim().slice(0, 40) : '';
    var payload = {
      app: 'neplit',
      v: 1,
      userName: name,
      exportedAt: d.toISOString(),
      data: state
    };
    return {
      filename: buildBackupFilename(d),
      json: JSON.stringify(payload, null, 2)
    };
  }

  function exportProgressJSON() {
    try {
      var bundle = buildBackupBundle();
      var blob = new Blob([bundle.json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = bundle.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      setDataStatus('Backup exported (' + bundle.filename + ').');
    } catch (err) {
      setDataStatus('Export is unavailable in this browser.');
    }
  }

  function shareProgressJSON() {
    try {
      var bundle = buildBackupBundle();
      var file = typeof File === 'function'
        ? new File([bundle.json], bundle.filename, { type: 'application/json' })
        : null;
      if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        navigator.share({
          title: 'Neplit progress backup',
          text: 'Neplit backup: ' + bundle.filename,
          files: [file]
        }).then(function () {
          setDataStatus('Shared ' + bundle.filename + '.');
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          exportProgressJSON();
          setDataStatus('Share unavailable — exported ' + bundle.filename + ' instead.');
        });
        return;
      }
      exportProgressJSON();
      setDataStatus('Direct file sharing is not supported here — exported ' + bundle.filename + ' so you can share it.');
    } catch (err) {
      exportProgressJSON();
    }
  }

  function triggerImportPicker() {
    if (!el.importProgressInput) return;
    el.importProgressInput.value = '';
    el.importProgressInput.click();
  }

  function extractImportedState(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (parsed.app === 'neplit' && parsed.data && typeof parsed.data === 'object') {
      return parsed.data;
    }
    if (parsed.settings || parsed.progress || parsed.history || parsed.best || parsed.totals) {
      return parsed;
    }
    return null;
  }

  function importProgressFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = null;
      var parsed = null;
      try {
        parsed = JSON.parse(String(reader.result || ''));
      } catch (e) {
        setDataStatus('Could not parse JSON — choose a valid Neplit backup file.');
        return;
      }
      var incoming = extractImportedState(parsed);
      if (!incoming) {
        setDataStatus('That file does not look like a Neplit backup.');
        return;
      }
      var histCount = Array.isArray(incoming.history) ? incoming.history.length : 0;
      var customCount = (incoming.settings && Array.isArray(incoming.settings.customTexts))
        ? incoming.settings.customTexts.length : 0;
      var bestWpm = (incoming.best && isFinite(Number(incoming.best.wpm)))
        ? Math.round(Number(incoming.best.wpm)) : 0;
      var summary = histCount + ' sessions, ' + customCount + ' custom texts, best ' + bestWpm + ' wpm';
      if (!window.confirm('Import backup (' + summary + ')? This replaces your current saved progress and settings.')) {
        setDataStatus('Import cancelled.');
        return;
      }

      try { raw = localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(incoming));
        state = loadState();
        saveNow();
      } catch (err) {
        if (raw !== null) {
          try { localStorage.setItem(STORE_KEY, raw); } catch (e2) {}
        }
        setDataStatus('Import failed — existing progress kept intact.');
        return;
      }

      applyLoadedStateToUI();
      if (folderSync.available) scheduleFolderSave(true);
      setDataStatus('Backup imported (' + summary + ').');
    };
    reader.onerror = function () {
      setDataStatus('Could not read that file.');
    };
    reader.readAsText(file);
  }

  function exportStatsJSON() {
    exportProgressJSON();
  }

  /* -------------------------------------------------------------- settings */

  function positionPopover() {
    if (el.settingsPop.hidden) return;
    var vw = viewportWidth();
    var vh = viewportHeight();
    var rect = el.settingsBtn.getBoundingClientRect();
    var w = el.settingsPop.offsetWidth || 342;
    var h = el.settingsPop.offsetHeight || 300;
    var left = Math.min(vw - w - 12, Math.max(12, rect.right - w));
    var top = rect.bottom + 8;
    if (top + h > vh - 12) top = Math.max(12, rect.top - h - 8);
    if (top < 12) top = 12;
    el.settingsPop.style.left = left + 'px';
    el.settingsPop.style.top = top + 'px';
  }

  function openSettings() {
    closeProfilePop();
    updateProfileUI();
    el.settingsPop.hidden = false;
    el.settingsBtn.setAttribute('aria-expanded', 'true');
    positionPopover();
    window.addEventListener('scroll', positionPopover, { capture: true, passive: true });
  }

  function closeSettings() {
    if (el.settingsPop.hidden) return;
    el.settingsPop.hidden = true;
    el.settingsBtn.setAttribute('aria-expanded', 'false');
    window.removeEventListener('scroll', positionPopover, { capture: true });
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
    if (el.paperCanvas) el.paperCanvas.style.setProperty('--paper-fs', v + 'px');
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

  /* ===== Typing sounds ===== */
  var snd = { ctx: null, master: null, bufs: {}, profile: '', voices: 0, last: 0, idleAt: 0, idleTimer: 0, dead: false };

  function ensureSound() {
    if (snd.dead) return false;
    try {
      if (!snd.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { snd.dead = true; return false; }
        snd.ctx = new AC({ latencyHint: 'interactive' });
        snd.master = snd.ctx.createGain();
        snd.master.gain.value = (typeof state.settings.soundVolume === 'number' &&
          isFinite(state.settings.soundVolume))
          ? Math.max(0, Math.min(1, state.settings.soundVolume)) : 0.4;
        snd.master.connect(snd.ctx.destination);
      }
      if (snd.ctx.state === 'suspended') {
        var p = snd.ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
      return true;
    } catch (e) {
      snd.dead = true;
      return false;
    }
  }

  function finishSoundBuffer(buf, data, maxAmp) {
    var i, peak = 0;
    for (i = 0; i < data.length; i++) {
      var a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    if (peak > maxAmp) {
      var scale = maxAmp / peak;
      for (i = 0; i < data.length; i++) data[i] *= scale;
    }
    return buf;
  }

  function makeClickSamples(sr, len) {
    var out = new Float32Array(len);
    var atk = Math.max(1, Math.round(sr * 0.001));
    var prev = 0;
    for (var i = 0; i < len; i++) {
      var t = i / sr;
      var env = i < atk ? i / atk : 1;
      var n = Math.random() * 2 - 1;
      var hp = n - prev;
      prev = n;
      var sine = t < 0.006 ? Math.sin(2 * Math.PI * 2400 * t) * (1 - t / 0.006) * 0.45 : 0;
      out[i] = (hp * 0.35 * Math.exp(-t * 220) + sine) * env;
    }
    return out;
  }

  function buildSounds(profile) {
    if (!snd.ctx || snd.dead) return;
    try {
      var prof = typeof profile === 'string' && SOUND_PROFILES.indexOf(profile) !== -1
        ? profile
        : (SOUND_PROFILES.indexOf(state.settings.soundProfile) !== -1 ? state.settings.soundProfile : 'click');
      var sr = snd.ctx.sampleRate;
      var atk = Math.max(1, Math.round(sr * 0.001));
      var keyBuf, keyData, len, i, t, env, n, lp, phase, freq;

      if (prof === 'click') {
        len = Math.ceil(sr * 0.018);
        keyBuf = snd.ctx.createBuffer(1, len, sr);
        keyData = keyBuf.getChannelData(0);
        var cData = makeClickSamples(sr, len);
        for (i = 0; i < len; i++) keyData[i] = cData[i];
      } else if (prof === 'soft') {
        len = Math.ceil(sr * 0.030);
        keyBuf = snd.ctx.createBuffer(1, len, sr);
        keyData = keyBuf.getChannelData(0);
        lp = 0;
        for (i = 0; i < len; i++) {
          t = i / sr;
          env = i < atk ? i / atk : 1;
          n = Math.random() * 2 - 1;
          lp += 0.15 * (n - lp);
          keyData[i] = (lp * 0.7 + Math.sin(2 * Math.PI * 180 * t) * 0.35) * Math.exp(-t * 140) * env;
        }
      } else if (prof === 'thock') {
        len = Math.ceil(sr * 0.060);
        keyBuf = snd.ctx.createBuffer(1, len, sr);
        keyData = keyBuf.getChannelData(0);
        lp = 0;
        phase = 0;
        for (i = 0; i < len; i++) {
          t = i / sr;
          env = i < atk ? i / atk : 1;
          freq = 220 - 110 * (t / 0.060);
          phase += 2 * Math.PI * freq / sr;
          var noisePart = 0;
          if (t < 0.025) {
            n = Math.random() * 2 - 1;
            lp += 0.15 * (n - lp);
            noisePart = lp * 0.5 * Math.exp(-t * 140);
          }
          keyData[i] = (Math.sin(phase) * 0.65 * Math.exp(-t * 60) + noisePart) * env;
        }
      } else if (prof === 'typewriter') {
        var clickLen = Math.ceil(sr * 0.018);
        var delay = Math.round(sr * 0.008);
        len = Math.ceil(sr * 0.030);
        keyBuf = snd.ctx.createBuffer(1, len, sr);
        keyData = keyBuf.getChannelData(0);
        var tw = makeClickSamples(sr, clickLen);
        for (i = 0; i < len; i++) {
          t = i / sr;
          env = i < atk ? i / atk : 1;
          var s1 = i < clickLen ? tw[i] : 0;
          var s2 = (i >= delay && i - delay < clickLen) ? tw[i - delay] * 0.6 : 0;
          var thud = Math.sin(2 * Math.PI * 140 * t) * Math.exp(-t * 140) * 0.35;
          keyData[i] = (s1 + s2 + thud) * env;
        }
      } else {
        len = Math.ceil(sr * 0.040);
        keyBuf = snd.ctx.createBuffer(1, len, sr);
        keyData = keyBuf.getChannelData(0);
        phase = 0;
        for (i = 0; i < len; i++) {
          t = i / sr;
          env = i < atk ? i / atk : 1;
          freq = 600 - 300 * (t / 0.040);
          phase += 2 * Math.PI * freq / sr;
          keyData[i] = Math.sin(phase) * 0.75 * Math.exp(-t * 90) * env;
        }
      }
      finishSoundBuffer(keyBuf, keyData, 0.85);

      var errLen = Math.ceil(sr * 0.090);
      var errBuf = snd.ctx.createBuffer(1, errLen, sr);
      var errData = errBuf.getChannelData(0);
      for (i = 0; i < errLen; i++) {
        t = i / sr;
        env = i < atk ? i / atk : 1;
        errData[i] = 0.25 * (Math.sin(2 * Math.PI * 180 * t) + Math.sin(2 * Math.PI * 140 * t)) *
          Math.exp(-t * 40) * env;
      }
      finishSoundBuffer(errBuf, errData, 0.85);

      snd.bufs = { key: keyBuf, space: keyBuf, enter: keyBuf, back: keyBuf, error: errBuf };
      snd.profile = prof;
    } catch (e) {
      snd.dead = true;
    }
  }

  function checkSoundIdle() {
    snd.idleTimer = 0;
    if (!snd.ctx || snd.dead) return;
    var elapsed = performance.now() - snd.last;
    if (elapsed >= 20000) {
      try {
        if (snd.ctx.state === 'running' && typeof snd.ctx.suspend === 'function') {
          var p = snd.ctx.suspend();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (e) {}
    } else {
      var remain = Math.max(50, Math.ceil(20000 - elapsed));
      snd.idleAt = snd.last + 20000;
      snd.idleTimer = setTimeout(checkSoundIdle, remain);
    }
  }

  function scheduleSoundIdle() {
    if (snd.idleTimer) return;
    snd.idleAt = snd.last + 20000;
    snd.idleTimer = setTimeout(checkSoundIdle, 20000);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || !snd.ctx || snd.dead) return;
    try {
      if (snd.ctx.state === 'running' && typeof snd.ctx.suspend === 'function') {
        var p = snd.ctx.suspend();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (e) {}
  });

  function playSound(kind) {
    try {
      if (!state.settings.soundOn) return;
      if (snd.dead) return;
      if (kind === 'error' && !state.settings.soundError) return;
      if (document.hidden) return;
      var now = performance.now();
      if (now - snd.last < 10) return;
      if (snd.voices >= 6) return;

      if (!snd.ctx) {
        if (!ensureSound()) return;
      } else if (snd.ctx.state === 'suspended') {
        var res = snd.ctx.resume();
        if (res && typeof res.catch === 'function') res.catch(function () {});
      }

      var prof = SOUND_PROFILES.indexOf(state.settings.soundProfile) !== -1
        ? state.settings.soundProfile : 'click';
      if (snd.profile !== prof || !snd.bufs.key || !snd.bufs.error) {
        buildSounds(prof);
      }
      var buf = kind === 'error' ? snd.bufs.error : snd.bufs.key;
      if (!buf) return;

      var base = kind === 'space' ? 0.8 : kind === 'enter' ? 0.85 : kind === 'back' ? 0.9 : 1;
      var src = snd.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = base * (0.94 + Math.random() * 0.12);

      var vol = (typeof state.settings.soundVolume === 'number' &&
        isFinite(state.settings.soundVolume))
        ? Math.max(0, Math.min(1, state.settings.soundVolume)) : 0.4;
      snd.master.gain.value = vol * (0.92 + Math.random() * 0.08);

      src.connect(snd.master);

      snd.voices++;
      src.onended = function () {
        if (snd.voices > 0) snd.voices--;
        try { src.disconnect(); } catch (e) {}
      };
      snd.last = now;
      src.start(0);
      scheduleSoundIdle();
    } catch (e) {}
  }
  /* ===== end typing sounds ===== */

  var SOUND_LABELS = {
    click: 'Click', soft: 'Soft', thock: 'Thock', typewriter: 'Typewriter', pop: 'Pop'
  };

  function positionSoundPalette() {
    if (!el.soundModal || el.soundModal.hidden || !el.soundBtn) return;
    var palette = el.soundModal.querySelector('.sound-palette');
    if (!palette) return;
    var vw = viewportWidth();
    var vh = viewportHeight();
    var rect = el.soundBtn.getBoundingClientRect();
    var w = palette.offsetWidth || 296;
    var h = palette.offsetHeight || 340;
    var left = rect.left - w - 8;
    var top = rect.top - 12;
    if (left < 12) {
      left = Math.max(12, Math.min(rect.left, vw - w - 12));
      top = rect.bottom + 8;
    }
    if (top < 12) top = 12;
    if (top + h > vh - 12) {
      top = Math.max(12, vh - h - 12);
    }
    palette.style.left = left + 'px';
    palette.style.top = top + 'px';
    palette.style.right = 'auto';
    palette.style.bottom = 'auto';
  }

  function openSoundPicker() {
    if (!el.soundModal) return;
    closeSettings();
    closeProfilePop();
    closeThemePicker(false);
    syncSoundUI();
    el.soundModal.hidden = false;
    document.body.classList.add('modal-open');
    if (el.soundBtn) el.soundBtn.setAttribute('aria-expanded', 'true');
    positionSoundPalette();
  }

  function closeSoundPicker() {
    if (!el.soundModal || el.soundModal.hidden) return;
    el.soundModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (el.soundBtn) el.soundBtn.setAttribute('aria-expanded', 'false');
    try { el.capture.focus({ preventScroll: true }); } catch (e) {}
  }

  function syncSoundUI() {
    var on = state.settings.soundOn === true;
    var profile = SOUND_PROFILES.indexOf(state.settings.soundProfile) !== -1
      ? state.settings.soundProfile : 'click';
    var vol = (typeof state.settings.soundVolume === 'number' && isFinite(state.settings.soundVolume))
      ? Math.max(0, Math.min(1, state.settings.soundVolume)) : 0.4;
    var volPct = Math.round(vol * 100);
    var errOn = state.settings.soundError !== false;

    if (el.soundToggle) {
      el.soundToggle.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    if (el.soundRailToggle) {
      el.soundRailToggle.setAttribute('aria-checked', on ? 'true' : 'false');
      el.soundRailToggle.title = on ? 'Mute typing sounds (Alt+M)' : 'Enable typing sounds (Alt+M)';
      el.soundRailToggle.setAttribute('aria-label', on ? 'Mute typing sounds' : 'Enable typing sounds');
    }
    if (el.soundPopToggle) {
      el.soundPopToggle.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    if (el.soundBtn) {
      el.soundBtn.classList.toggle('sound-active', on);
      el.soundBtn.title = on
        ? 'Typing sounds: ' + (SOUND_LABELS[profile] || profile) + ' (' + volPct + '%) (Alt+Shift+S)'
        : 'Typing sounds (Off) (Alt+Shift+S)';
    }
    if (el.soundTriggerName) {
      el.soundTriggerName.textContent = on ? (SOUND_LABELS[profile] || profile) : 'Sound';
    }
    if (el.soundProfile) {
      el.soundProfile.value = profile;
      el.soundProfile.disabled = !on;
    }
    if (el.soundPopProfiles) {
      Array.prototype.forEach.call(
        el.soundPopProfiles.querySelectorAll('button[data-profile]'),
        function (btn) {
          var sel = btn.dataset.profile === profile;
          btn.classList.toggle('selected', sel);
          btn.setAttribute('aria-selected', sel ? 'true' : 'false');
        }
      );
    }
    if (el.soundVolume) {
      el.soundVolume.value = String(volPct);
      el.soundVolume.disabled = !on;
      rangeFill(el.soundVolume, 0, 100);
    }
    if (el.soundPopVolume) {
      el.soundPopVolume.value = String(volPct);
      el.soundPopVolume.disabled = !on;
      rangeFill(el.soundPopVolume, 0, 100);
    }
    if (el.soundVolumeValue) {
      el.soundVolumeValue.textContent = String(volPct);
    }
    if (el.soundPopVolumeValue) {
      el.soundPopVolumeValue.textContent = String(volPct);
    }
    if (el.soundErrorToggle) {
      el.soundErrorToggle.setAttribute('aria-checked', errOn ? 'true' : 'false');
      el.soundErrorToggle.disabled = !on;
    }
    if (el.soundPopErrorToggle) {
      el.soundPopErrorToggle.setAttribute('aria-checked', errOn ? 'true' : 'false');
      el.soundPopErrorToggle.disabled = !on;
    }
  }

  function syncSettingsUI() {
    var tw = currentTargetWpm();
    state.settings.targetWpm = tw;
    if (el.targetWpm) {
      el.targetWpm.value = String(tw);
      rangeFill(el.targetWpm, TARGET_WPM_MIN, TARGET_WPM_MAX);
    }
    if (el.targetWpmValue) el.targetWpmValue.textContent = String(tw);
    if (el.userNameInput && document.activeElement !== el.userNameInput) {
      el.userNameInput.value = state.settings.userName || '';
    }
    updateProfileUI();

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

    if (el.layoutNote) {
      el.layoutNote.textContent = isEnglish()
        ? 'English QWERTY — standard 1:1 letter keys. Adaptive practice unlocks e, n, i, t, r, l, s, a, o, u first.'
        : isTraditional()
          ? 'Traditional Unicode layout, compatible with Preeti-style ASCII typing.'
          : 'MPP Nepali Unicode Romanized — one glyph per key. Hold Shift for the upper layer.';
    }

    if (el.textWindow) el.textWindow.lang = isEnglish() ? 'en' : 'ne';
    if (el.capture) {
      el.capture.lang = isEnglish() ? 'en' : 'ne';
      el.capture.setAttribute('aria-label',
        isEnglish() ? 'English typing input' : 'Nepali typing input');
    }

    applyFontSize();
    applyVisualToggles();
    syncSoundUI();
    syncKeyboardSizeUI();
    syncCenterLayoutBtn();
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
    if (v === 'endless') clearRoundFocus();
    /* The new block shape applies immediately in Adaptive practice. */
    if (state.settings.mode === 'adaptive') newText();
  }

  function setLayout(layout) {
    if (LAYOUTS.indexOf(layout) === -1) return;
    if (state.settings.layout === layout) return;
    lastRoundMetrics = null;
    clearRoundFocus();
    clearNewKeyHighlight();

    state.settings.layout = layout;
    if (layout === 'romanized' || layout === 'traditional') {
      lastNepaliLayout = layout;
    }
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
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      return;
    }

    if (isDefault()) {
      resetDefault();
      scheduleSave();
      return;
    }

    if (isPaper()) {
      resetPaper({ focus: true });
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
      } else {
        hideCustomDoneModal();
      }
      updateModeUI();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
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
    if (!el.settingsPop.hidden && !el.settingsPop.contains(e.target) && !el.settingsBtn.contains(e.target)) {
      closeSettings();
    }
    if (el.profilePop && !el.profilePop.hidden &&
        !el.profilePop.contains(e.target) &&
        (!el.railProfileBtn || !el.railProfileBtn.contains(e.target))) {
      closeProfilePop();
    }
  });

  var schedulePassageReflow = null;
  var resizeRaf = 0;
  var resizeIdleTimer = 0;

  function onWindowResize() {
    document.body.classList.add('window-resizing');
    clearTimeout(resizeIdleTimer);
    resizeIdleTimer = setTimeout(function () {
      document.body.classList.remove('window-resizing');
      /* Final crisp pass once dragging/fullscreen animation settles. */
      applyKeyboardWidth();
      applyKeyboardPosition(false);
      applyPassagePosition(false);
      measureLineCoords();
      updateSmoothCaret(true);
      if (state.settings.hints) {
        measureKeyCoords();
        lastHintSig = '';
        updateHints();
      }
      if (schedulePassageReflow) schedulePassageReflow();
    }, 140);

    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(function () {
      resizeRaf = 0;
      clearMeasureCache();
      applyKeyboardWidth();
      applyKeyboardPosition(false);
      applyPassagePosition(false);
      cachedStripWidth = 0;
      layoutStripOverflow();
      measureLineCoords();
      updateSmoothCaret(true);
      if (state.settings.hints) {
        measureKeyCoords();
        lastHintSig = '';
        updateHints();
      }
      positionPopover();
      positionProfilePop();
      positionThemePalette();
      positionSoundPalette();
      if (schedulePassageReflow) schedulePassageReflow();
    });
  }
  window.addEventListener('resize', onWindowResize, { passive: true });
  window.addEventListener('orientationchange', onWindowResize, { passive: true });
  document.addEventListener('fullscreenchange', onWindowResize);
  document.addEventListener('webkitfullscreenchange', onWindowResize);
  if (window.visualViewport && window.visualViewport.addEventListener) {
    window.visualViewport.addEventListener('resize', onWindowResize, { passive: true });
  }

  if (el.accStat) {
    el.accStat.addEventListener('pointerenter', syncAccStatTitle, { passive: true });
  }

  /* Resize grip: pointer events with a mouse fallback, plus keyboard nudges.
     Move/end listeners are attached on demand during an active drag only. */
  if (el.kbGrip) {
    if (window.PointerEvent) {
      el.kbGrip.addEventListener('pointerdown', kbDragStart);
    } else {
      el.kbGrip.addEventListener('mousedown', kbDragStart);
    }
    el.kbGrip.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 60 : 20;
      if (e.key === 'ArrowLeft') { e.preventDefault(); kbNudge(-step); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); kbNudge(step); }
      else if (e.key === 'Home') { e.preventDefault(); setKeyboardWidth(KB_MIN, true); }
      else if (e.key === 'End') { e.preventDefault(); setKeyboardWidth(KB_MAX, true); }
    });
  }

  /* Move surface: the top strip plus the shell frame, padding and key gaps.
     Keys and buttons are filtered out inside kbMoveStart; the resize grip
     keeps its own pointerdown handler. */
  if (el.kbShell) {
    if (window.PointerEvent) {
      el.kbShell.addEventListener('pointerdown', kbMoveStart);
    } else {
      el.kbShell.addEventListener('mousedown', kbMoveStart);
    }
    /* Wheel over the keyboard resizes it instead of scrolling the page. */
    el.kbShell.addEventListener('wheel', kbWheel, { passive: false });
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
    } else {
      el.topWorkspaceBox.addEventListener('mousedown', passageMoveStart);
    }
    el.topWorkspaceBox.addEventListener('wheel', passageWheel, { passive: false });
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

    schedulePassageReflow = function () {
      if (!el.textWindow || fontZoomRaf) return;
      var w = el.textWindow.clientWidth;
      var fs = window.getComputedStyle(el.textWindow).fontSize;
      if (Math.abs(w - passageWidth) < 1 && fs === passageFont) return;
      passageWidth = w;
      passageFont = fs;
      clearMeasureCache();
      measureLineCoords();
      updateSmoothCaret(true);
      clearTimeout(passageTimer);
      passageTimer = setTimeout(function () {
        if (!session) return;
        clearMeasureCache();
        reflowLines();
      }, 60);
    };

    if (window.ResizeObserver) {
      new ResizeObserver(schedulePassageReflow).observe(el.textWindow);
      if (el.charStrip) {
        var stripRoRaf = 0;
        new ResizeObserver(function (entries) {
          if (entries && entries[0] && entries[0].contentRect) {
            cachedStripWidth = entries[0].contentRect.width;
          } else {
            cachedStripWidth = 0;
          }
          if (stripRoRaf) return;
          stripRoRaf = requestAnimationFrame(function () {
            stripRoRaf = 0;
            if (!el.charStrip) return;
            var cs = window.getComputedStyle(el.charStrip);
            var colGap = parseFloat(cs.columnGap || cs.gap);
            if (isFinite(colGap) && colGap >= 0) cachedStripGap = colGap;
            layoutStripOverflow();
          });
        }).observe(el.charStrip);
      }
      if (el.kbSection) {
        var lastKbSectionWidth = el.kbSection.clientWidth;
        var kbRoRaf = 0;
        var pendingKbWidth = lastKbSectionWidth;
        new ResizeObserver(function (entries) {
          var w = (entries && entries[0] && entries[0].contentRect)
            ? entries[0].contentRect.width
            : (el.kbSection ? el.kbSection.clientWidth : 0);
          pendingKbWidth = w;
          if (kbRoRaf) return;
          kbRoRaf = requestAnimationFrame(function () {
            kbRoRaf = 0;
            if (Math.abs(pendingKbWidth - lastKbSectionWidth) < 1) return;
            lastKbSectionWidth = pendingKbWidth;
            applyKeyboardWidth();
            applyKeyboardPosition(false);
            if (state.settings.hints) {
              measureKeyCoords();
              lastHintSig = '';
              updateHints();
            }
          });
        }).observe(el.kbSection);
      }
    }
  }

  function returnCaptureFocusOnPointerClick(e) {
    if (!e || e.detail <= 0 || !el.capture) return;
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;
    if (isCustom() && customTimeSeconds() > 0 && custom.started && !custom.finished &&
        performance.now() >= custom.deadline) {
      finishCustom();
      return;
    }
    if (otherModalOpen()) return;
    try { el.capture.focus({ preventScroll: true }); } catch (err) {}
  }

  if (el.centerLayoutBtn) {
    el.centerLayoutBtn.addEventListener('click', function () {
      resetPassagePosition();
      resetKeyboardPosition();
      syncCenterLayoutBtn();
    });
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
    if (e.currentTarget === el.railLayoutSeg) returnCaptureFocusOnPointerClick(e);
  }
  if (el.layoutSeg) el.layoutSeg.addEventListener('click', onLayoutClick);
  if (el.railLayoutSeg) el.railLayoutSeg.addEventListener('click', onLayoutClick);

  function onBehaviorClick(e) {
    var btn = e.target.closest('button[data-behavior]');
    if (!btn) return;
    setTypingBehavior(btn.dataset.behavior);
    if (e.currentTarget === el.railBehaviorSeg) returnCaptureFocusOnPointerClick(e);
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
    if (isExam()) resetExam();
    else if (isDefault()) resetDefault();
    else if (isPaper()) {
      if (paperSource() === 'psc') pickRandomPaperPsc();
      else resetPaper({ focus: true });
    }
    else newText();
    closeSettings();
    el.capture.focus({ preventScroll: true });
  });

  el.resetBtn.addEventListener('click', resetProgress);

  function onModeClick(e) {
    var btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    setMode(btn.dataset.mode);
    if (e.currentTarget === el.modeSwitch && btn.dataset.mode !== 'custom') {
      returnCaptureFocusOnPointerClick(e);
    }
  }
  el.modeSwitch.addEventListener('click', onModeClick);
  if (el.settingsModeSeg) el.settingsModeSeg.addEventListener('click', onModeClick);

  function onMinutesClick(e) {
    var btn = e.target.closest('button[data-seconds]');
    if (!btn) return;
    chooseExamSeconds(btn.dataset.seconds);
    if (e.currentTarget === el.examPresets) returnCaptureFocusOnPointerClick(e);
  }
  el.examPresets.addEventListener('click', onMinutesClick);
  if (el.examDurationSeg) el.examDurationSeg.addEventListener('click', onMinutesClick);

  el.hintsBtn.addEventListener('click', function (e) {
    setHints(!state.settings.hints);
    returnCaptureFocusOnPointerClick(e);
  });
  if (el.hintsToggle) {
    el.hintsToggle.addEventListener('click', function () {
      setHints(!state.settings.hints);
    });
  }
  if (el.caretStyleSeg) {
    el.caretStyleSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-caret]');
      if (btn) setCaretStyle(btn.dataset.caret);
    });
  }
  if (el.spaceDotsToggle) {
    el.spaceDotsToggle.addEventListener('click', function () {
      setSpaceDots(state.settings.showSpaceDots === false);
    });
  }
  if (el.spaceDotsSeg) {
    el.spaceDotsSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-space-dots]');
      if (btn) setSpaceDotStyle(btn.dataset.spaceDots);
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
  if (el.soundBtn) {
    el.soundBtn.addEventListener('click', function () {
      if (el.soundModal && !el.soundModal.hidden) closeSoundPicker();
      else openSoundPicker();
    });
  }
  if (el.soundRailToggle) {
    el.soundRailToggle.addEventListener('click', function (e) {
      state.settings.soundOn = state.settings.soundOn !== true;
      if (state.settings.soundOn) ensureSound();
      scheduleSave();
      syncSoundUI();
      if (state.settings.soundOn) playSound('key');
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.soundModal) {
    el.soundModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.soundModal) closeSoundPicker();
    });
  }
  if (el.soundPopToggle) {
    el.soundPopToggle.addEventListener('click', function () {
      state.settings.soundOn = state.settings.soundOn !== true;
      if (state.settings.soundOn) ensureSound();
      scheduleSave();
      syncSoundUI();
      if (state.settings.soundOn) playSound('key');
    });
  }
  if (el.soundPopProfiles) {
    el.soundPopProfiles.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-profile]');
      if (!btn) return;
      var p = btn.dataset.profile;
      if (SOUND_PROFILES.indexOf(p) === -1) return;
      state.settings.soundProfile = p;
      state.settings.soundOn = true;
      ensureSound();
      buildSounds(p);
      scheduleSave();
      syncSoundUI();
      playSound('key');
    });
  }
  if (el.soundPopVolume) {
    el.soundPopVolume.addEventListener('input', function () {
      var v = Number(el.soundPopVolume.value);
      if (!isFinite(v)) return;
      state.settings.soundVolume = Math.max(0, Math.min(1, v / 100));
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundPopErrorToggle) {
    el.soundPopErrorToggle.addEventListener('click', function () {
      state.settings.soundError = state.settings.soundError === false;
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundPopTestBtn) {
    el.soundPopTestBtn.addEventListener('click', function () {
      ensureSound();
      var prevOn = state.settings.soundOn;
      state.settings.soundOn = true;
      playSound('key');
      state.settings.soundOn = prevOn;
    });
  }
  if (el.soundToggle) {
    el.soundToggle.addEventListener('click', function () {
      state.settings.soundOn = state.settings.soundOn !== true;
      if (state.settings.soundOn) ensureSound();
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundProfile) {
    el.soundProfile.addEventListener('change', function () {
      var p = el.soundProfile.value;
      if (SOUND_PROFILES.indexOf(p) === -1) return;
      state.settings.soundProfile = p;
      buildSounds(p);
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundVolume) {
    el.soundVolume.addEventListener('input', function () {
      var v = Number(el.soundVolume.value);
      if (!isFinite(v)) return;
      state.settings.soundVolume = Math.max(0, Math.min(1, v / 100));
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundErrorToggle) {
    el.soundErrorToggle.addEventListener('click', function () {
      state.settings.soundError = state.settings.soundError === false;
      scheduleSave();
      syncSoundUI();
    });
  }
  if (el.soundTestBtn) {
    el.soundTestBtn.addEventListener('click', function () {
      typeof playSound === 'function' && playSound('key');
    });
  }
  if (el.passagePrevBtn) {
    el.passagePrevBtn.addEventListener('click', function () {
      if (!isFiniteRound() || passageHistory.index <= 0) return;
      passageHistory.index--;
      newText({ words: passageHistory.items[passageHistory.index] });
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  if (el.passageNextBtn) {
    el.passageNextBtn.addEventListener('click', function () {
      if (!isFiniteRound()) return;
      if (passageHistory.index >= 0 && passageHistory.index < passageHistory.items.length - 1) {
        passageHistory.index++;
        newText({ words: passageHistory.items[passageHistory.index] });
      }
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  if (el.passageNewBtn) {
    el.passageNewBtn.addEventListener('click', function () {
      if (isExam()) {
        resetExam();
      } else if (isCustom()) {
        retryCustom();
      } else if (isDefault()) {
        resetDefault();
      } else {
        newText({ discardForward: true });
      }
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
    });
  }
  if (el.examStrictBtn) {
    el.examStrictBtn.addEventListener('click', function (e) {
      setStrictPsc(!state.settings.strictPsc);
      returnCaptureFocusOnPointerClick(e);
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
      var fav = e.target.closest('.theme-fav-btn');
      if (fav) {
        e.preventDefault();
        e.stopPropagation();
        var favId = fav.dataset.favTheme;
        if (favId) toggleFavoriteTheme(favId);
        return;
      }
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
    /* Real-time preview on hover over theme rows. */
    el.themeList.addEventListener('pointerover', previewThemeFromEvent);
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

  /* Quick rail-toggle shortcuts (keyed by physical e.code so they work on
     Romanized Nepali, Traditional Nepali, and English alike):
       Alt+H       — toggle Hints
       Alt+I       — toggle Insights
       Alt+S       — toggle Settings
       Alt+M       — toggle typing Sound on/off
       Alt+Shift+S — toggle Sound settings dialog
       Alt+T       — toggle Theme picker (alongside Ctrl+Shift+P & Esc) */
  function closeOtherToolOverlays(keep) {
    if (keep !== 'settings' && el.settingsPop && !el.settingsPop.hidden) closeSettings();
    if (keep !== 'insights' && el.insightsModal && !el.insightsModal.hidden) closeInsights();
    if (keep !== 'sound' && el.soundModal && !el.soundModal.hidden) closeSoundPicker();
    if (keep !== 'theme' && themePicker.open) closeThemePicker(false);
    if (el.profilePop && !el.profilePop.hidden) closeProfilePop();
  }

  function hasBlockingNonToolModal() {
    return (el.examModal && !el.examModal.hidden) ||
      (el.customModal && !el.customModal.hidden) ||
      (el.classicModal && !el.classicModal.hidden) ||
      (el.customDoneModal && !el.customDoneModal.hidden);
  }

  window.addEventListener('keydown', function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.isComposing || e.keyCode === 229) return;

    var code = e.code;
    var shift = !!e.shiftKey;

    /* Allow Alt+T to close the theme picker even while #themeSearch is focused. */
    if (!shift && code === 'KeyT' && themePicker.open) {
      e.preventDefault();
      e.stopPropagation();
      closeThemePicker(false);
      return;
    }

    var active = document.activeElement;
    var tag = active ? active.tagName : '';
    if (active && active !== el.capture &&
        (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable)) {
      return;
    }

    if (!shift && code === 'KeyH') {
      e.preventDefault();
      e.stopPropagation();
      setHints(!state.settings.hints);
      return;
    }
    if (!shift && code === 'KeyM') {
      e.preventDefault();
      e.stopPropagation();
      state.settings.soundOn = state.settings.soundOn !== true;
      if (state.settings.soundOn) ensureSound();
      scheduleSave();
      syncSoundUI();
      if (state.settings.soundOn) playSound('key');
      return;
    }
    if (hasBlockingNonToolModal()) return;

    if (!shift && code === 'KeyI') {
      e.preventDefault();
      e.stopPropagation();
      if (el.insightsModal && !el.insightsModal.hidden) {
        closeInsights();
      } else {
        closeOtherToolOverlays('insights');
        openInsights();
      }
      return;
    }
    if (!shift && code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      if (el.settingsPop && !el.settingsPop.hidden) {
        closeSettings();
        try { el.capture.focus({ preventScroll: true }); } catch (err) {}
      } else {
        closeOtherToolOverlays('settings');
        openSettings();
      }
      return;
    }
    if (shift && code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      if (el.soundModal && !el.soundModal.hidden) {
        closeSoundPicker();
      } else {
        closeOtherToolOverlays('sound');
        openSoundPicker();
      }
      return;
    }
    if (!shift && code === 'KeyT') {
      e.preventDefault();
      e.stopPropagation();
      if (themePicker.open) {
        closeThemePicker(false);
      } else {
        closeOtherToolOverlays('theme');
        openThemePicker();
      }
    }
  }, true);

  el.customPasteBtn.addEventListener('click', openCustomModal);
  if (el.defaultModSeg) {
    el.defaultModSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-default-mod]');
      if (!btn) return;
      setDefaultMod(btn.dataset.defaultMod);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.defaultTierSeg) {
    el.defaultTierSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-default-tier]');
      if (!btn) return;
      setDefaultTier(btn.dataset.defaultTier);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.defaultTimeSeg) {
    el.defaultTimeSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-default-sec]');
      if (!btn) return;
      setDefaultSeconds(btn.dataset.defaultSec);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.customBarTimeSeg) {
    el.customBarTimeSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-custom-sec]');
      if (!btn) return;
      setCustomSeconds(btn.dataset.customSec);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.customTimeSeg) {
    el.customTimeSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-custom-sec]');
      if (btn) setCustomSeconds(btn.dataset.customSec);
    });
  }
  if (el.customPrevBtn) {
    el.customPrevBtn.addEventListener('click', function (e) {
      stepCustomText(-1);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.customNextBtn) {
    el.customNextBtn.addEventListener('click', function (e) {
      stepCustomText(1);
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.customSelect) {
    el.customSelect.addEventListener('change', function () {
      var id = el.customSelect.value;
      if (id) selectCustomText(id, true);
      else openCustomModal();
    });
  }
  if (el.customNewDraftBtn) {
    el.customNewDraftBtn.addEventListener('click', function () {
      loadDraftIntoEditor(null);
      if (el.customNameInput) {
        try { el.customNameInput.focus(); } catch (e) {}
      }
    });
  }
  if (el.customNameInput) {
    el.customNameInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        try { el.customTextarea.focus(); } catch (err) {}
      }
    });
  }
  if (el.customSaveBtn) {
    el.customSaveBtn.addEventListener('click', saveCustomDraft);
  }
  if (el.customEmptyAddBtn) {
    el.customEmptyAddBtn.addEventListener('click', function () {
      customLangFilter = activeCustomLang();
      customSearchQuery = '';
      if (el.customSearchInput) el.customSearchInput.value = '';
      openCustomModal();
      loadDraftIntoEditor(null);
      if (el.customNameInput) {
        setTimeout(function () { try { el.customNameInput.focus(); } catch (e) {} }, 30);
      }
    });
  }
  if (el.customLangFilter) {
    el.customLangFilter.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-lang]');
      if (!btn) return;
      customLangFilter = btn.dataset.lang;
      renderCustomSavedList();
    });
  }
  if (el.customSearchInput) {
    el.customSearchInput.addEventListener('input', function () {
      customSearchQuery = el.customSearchInput.value;
      renderCustomSavedList();
    });
  }
  el.customClose.addEventListener('click', closeCustomModal);
  el.customTextarea.addEventListener('input', updateCustomPreview);
  el.customLoopToggle.addEventListener('click', function () {
    var on = el.customLoopToggle.getAttribute('aria-checked') === 'true';
    el.customLoopToggle.setAttribute('aria-checked', on ? 'false' : 'true');
  });
  if (el.customShuffleToggle) {
    el.customShuffleToggle.addEventListener('click', function () {
      var on = el.customShuffleToggle.getAttribute('aria-checked') === 'true';
      el.customShuffleToggle.setAttribute('aria-checked', on ? 'false' : 'true');
    });
  }
  el.customStart.addEventListener('click', startCustomSession);
  el.customRetry.addEventListener('click', function () { retryCustom({ focus: true }); });
  if (el.customDoneClose) {
    el.customDoneClose.addEventListener('click', hideCustomDoneModal);
  }
  if (el.customDoneModal) {
    el.customDoneModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.customDoneModal) hideCustomDoneModal();
    });
  }
  if (el.classicClose) el.classicClose.addEventListener('click', hideClassicModal);
  if (el.classicNewTest) el.classicNewTest.addEventListener('click', function () { resetDefault(false, { focus: true }); });
  if (el.classicRetry) el.classicRetry.addEventListener('click', function () { resetDefault(true, { focus: true }); });
  if (el.classicAdaptive) el.classicAdaptive.addEventListener('click', function () { setMode('adaptive'); });
  if (el.classicModal) {
    el.classicModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.classicModal) hideClassicModal();
    });
  }
  if (el.customDoneNext) {
    el.customDoneNext.addEventListener('click', function () {
      hideCustomDoneModal();
      stepCustomText(1);
    });
  }
  el.customNewText.addEventListener('click', openCustomModal);
  el.customModal.addEventListener('pointerdown', function (e) {
    if (e.target === el.customModal) closeCustomModal();
  });

  if (el.insLayoutFilter) {
    el.insLayoutFilter.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-val]');
      if (!b) return;
      insFilter.layout = b.dataset.val;
      Array.prototype.forEach.call(el.insLayoutFilter.querySelectorAll('button'), function (btn) {
        var on = btn.dataset.val === insFilter.layout;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderInsights();
    });
  }
  if (el.insRangeFilter) {
    el.insRangeFilter.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-val]');
      if (!b) return;
      insFilter.range = b.dataset.val;
      Array.prototype.forEach.call(el.insRangeFilter.querySelectorAll('button'), function (btn) {
        var on = btn.dataset.val === insFilter.range;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderInsights();
    });
  }
  if (el.insightsBtn) {
    el.insightsBtn.addEventListener('click', function () {
      if (el.insightsModal && !el.insightsModal.hidden) closeInsights(); else openInsights();
    });
  }
  if (el.insightsClose) el.insightsClose.addEventListener('click', closeInsights);
  if (el.insHeatmapMode) {
    el.insHeatmapMode.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-hm]');
      if (!btn) return;
      insFilter.hmMode = btn.dataset.hm;
      Array.prototype.forEach.call(
        el.insHeatmapMode.querySelectorAll('button[data-hm]'),
        function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        }
      );
      renderInsightsKeyHeatmap(insightsActiveLayout());
    });
  }
  if (el.insightsModal) {
    el.insightsModal.addEventListener('pointerdown', function (e) {
      if (e.target === el.insightsModal) closeInsights();
    });
  }
  if (el.insightsExportBtn) el.insightsExportBtn.addEventListener('click', exportStatsJSON);
  if (el.insightsImportBtn) el.insightsImportBtn.addEventListener('click', triggerImportPicker);
  if (el.exportProgressBtn) el.exportProgressBtn.addEventListener('click', exportProgressJSON);
  if (el.shareProgressBtn) el.shareProgressBtn.addEventListener('click', shareProgressJSON);
  if (el.openBackupFolderBtn) el.openBackupFolderBtn.addEventListener('click', openBackupFolder);
  if (el.railProfileBtn) {
    el.railProfileBtn.addEventListener('click', function () {
      if (el.profilePop && !el.profilePop.hidden) {
        closeProfilePop();
      } else {
        openProfilePop();
      }
    });
  }
  if (el.closeProfilePop) {
    el.closeProfilePop.addEventListener('click', function () {
      closeProfilePop();
      try { el.capture.focus({ preventScroll: true }); } catch (err) {}
    });
  }
  if (el.profileOpenInsightsBtn) {
    el.profileOpenInsightsBtn.addEventListener('click', function () {
      closeProfilePop();
      openInsights();
    });
  }
  if (el.profileOpenSettingsBtn) {
    el.profileOpenSettingsBtn.addEventListener('click', function () {
      closeProfilePop();
      openSettings();
    });
  }
  if (el.profileNameInput) {
    el.profileNameInput.addEventListener('input', function () {
      state.settings.userName = String(el.profileNameInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (el.userNameInput && document.activeElement !== el.userNameInput) {
        el.userNameInput.value = state.settings.userName;
      }
      updateProfileUI();
      scheduleSave();
    });
    el.profileNameInput.addEventListener('change', function () {
      state.settings.userName = String(el.profileNameInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      el.profileNameInput.value = state.settings.userName;
      if (el.userNameInput) el.userNameInput.value = state.settings.userName;
      updateProfileUI();
      saveNow();
      if (folderSync.available) scheduleFolderSave(true);
    });
  }
  if (el.userNameInput) {
    el.userNameInput.addEventListener('input', function () {
      state.settings.userName = String(el.userNameInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (el.profileNameInput && document.activeElement !== el.profileNameInput) {
        el.profileNameInput.value = state.settings.userName;
      }
      updateProfileUI();
      scheduleSave();
    });
    el.userNameInput.addEventListener('change', function () {
      state.settings.userName = String(el.userNameInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      el.userNameInput.value = state.settings.userName;
      if (el.profileNameInput) el.profileNameInput.value = state.settings.userName;
      updateProfileUI();
      saveNow();
      if (folderSync.available) scheduleFolderSave(true);
    });
  }
  if (el.importProgressBtn) el.importProgressBtn.addEventListener('click', triggerImportPicker);
  if (el.importProgressInput) {
    el.importProgressInput.addEventListener('change', function () {
      var f = el.importProgressInput.files && el.importProgressInput.files[0];
      if (f) importProgressFile(f);
    });
  }
  if (el.insightsClearBtn) {
    el.insightsClearBtn.addEventListener('click', function () {
      if (!window.confirm('Clear session history? Best scores, daily minutes and key progress are kept.')) return;
      state.history = [];
      state.confusions = { romanized: {}, traditional: {}, english: {} };
      saveNow();
      renderInsights();
      if (el.insightsNote) el.insightsNote.textContent = 'Session history cleared.';
    });
  }
  if (el.keysMoreBtn) {
    el.keysMoreBtn.addEventListener('click', function (e) {
      toggleKeysExpanded();
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.allKeysLabel) {
    el.allKeysLabel.addEventListener('click', function (e) {
      if (el.keysMoreBtn && !el.keysMoreBtn.hidden) toggleKeysExpanded();
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.metaToggle) {
    el.metaToggle.addEventListener('click', function (e) {
      toggleMeta();
      returnCaptureFocusOnPointerClick(e);
    });
  }
  if (el.metricsRow) {
    el.metricsRow.addEventListener('click', function (e) {
      if (el.metaToggle && (e.target === el.metaToggle || el.metaToggle.contains(e.target))) return;
      toggleMeta();
      returnCaptureFocusOnPointerClick(e);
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
  if (el.examNewPassage) {
    el.examNewPassage.addEventListener('click', function () {
      resetExam({ focus: true });
    });
  }
  el.examRetry.addEventListener('click', function () {
    resetExam({ replay: true, focus: true });
  });
  el.examAdaptive.addEventListener('click', function () {
    setMode('adaptive');
  });
  el.examModal.addEventListener('pointerdown', function (e) {
    if (e.target === el.examModal) hideExamModal();
  });

  var lastKeydownHandled = null;

  el.capture.addEventListener('paste', function (e) {
    lastKeydownHandled = null;
    if (isExam() || isPaper()) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (isExam()) e.preventDefault();
  });

  /* ---- Paper mode UI event bindings ---- */
  if (el.paperCanvas) {
    el.paperCanvas.addEventListener('click', function () {
      if (!isPaper() || paper.finished) return;
      var sel = window.getSelection ? window.getSelection() : null;
      if (sel && !sel.isCollapsed) return;
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      el.paperCanvas.classList.add('focused');
      renderPaperCanvas();
    });
  }
  if (el.paperScroll) {
    el.paperScroll.addEventListener('scroll', updatePaperScrollShadows, { passive: true });
  }
  if (el.paperSourceSeg) {
    el.paperSourceSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-paper-source]');
      if (!btn) return;
      var next = btn.dataset.paperSource;
      if (next !== 'psc' && next !== 'custom' && next !== 'none') return;
      var prevSrc = paperSource();
      state.settings.paperSource = next;
      state.settings.paperRefId = '';
      if (next !== 'none' && prevSrc === 'none') {
        paper.refHiddenByUser = false;
      }
      if (el.paperPasteDrawer) el.paperPasteDrawer.hidden = true;
      resetPaper({ focus: true });
      scheduleSave();
    });
  }
  function choosePaperTimeSeconds(sec, fromModal) {
    var s = Number(sec);
    if (s !== 0 && s !== 30 && s !== 60 && s !== 120 && s !== 300) return;
    state.settings.paperSeconds = s;
    if (paper.finished && !paper.completedPassage) {
      paper.segmentRemainingMs = s * 1000;
      syncPaperTimeSegments();
      syncPaperContinueButtonLabel();
      if (!fromModal) syncPaperClockUI();
      scheduleSave();
      return;
    }
    if (paper.started && !paper.finished) {
      var now = performance.now();
      paper.priorMs = paperElapsedMs(now);
      paper.startTime = now;
      paper.deadline = s > 0 ? (now + s * 1000) : 0;
      paper.segmentRemainingMs = s * 1000;
      syncPaperTimeSegments();
      syncPaperClockUI();
      scheduleSave();
      try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      return;
    }
    resetPaper({ focus: true });
    scheduleSave();
  }

  if (el.paperTimeSeg) {
    el.paperTimeSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-paper-sec]');
      if (btn) choosePaperTimeSeconds(btn.dataset.paperSec, false);
    });
  }
  if (el.paperContinueTimeSeg) {
    el.paperContinueTimeSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-paper-sec]');
      if (btn) choosePaperTimeSeconds(btn.dataset.paperSec, true);
    });
  }
  if (el.paperRefSelect) {
    el.paperRefSelect.addEventListener('change', function () {
      state.settings.paperRefId = el.paperRefSelect.value;
      resetPaper({ focus: true });
      scheduleSave();
    });
  }
  if (el.paperRefShuffleBtn) {
    el.paperRefShuffleBtn.addEventListener('click', function () {
      pickRandomPaperPsc();
    });
  }
  if (el.paperCopyRefBtn) {
    el.paperCopyRefBtn.addEventListener('click', function () {
      var ref = currentPaperRef();
      if (!ref || !ref.text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ref.text).catch(function () {});
      }
      el.paperCopyRefBtn.textContent = 'Copied!';
      setTimeout(function () {
        if (el.paperCopyRefBtn) el.paperCopyRefBtn.textContent = 'Copy ref';
      }, 1200);
    });
  }
  if (el.paperPeekBtn) {
    el.paperPeekBtn.addEventListener('click', function () {
      paper.refHiddenByUser = !paper.refHiddenByUser;
      syncPaperRefUI();
      if (isPaper() && !paper.finished) {
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  }
  if (el.paperPeekHideBtn) {
    el.paperPeekHideBtn.addEventListener('click', function () {
      paper.refHiddenByUser = true;
      syncPaperRefUI();
      if (isPaper() && !paper.finished) {
        try { el.capture.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  }
  if (el.paperPasteRefBtn) {
    el.paperPasteRefBtn.addEventListener('click', function () {
      if (el.paperPasteDrawer && !el.paperPasteDrawer.hidden) closePaperPasteDrawer();
      else openPaperPasteDrawer();
    });
  }
  if (el.paperPasteCloseBtn) {
    el.paperPasteCloseBtn.addEventListener('click', closePaperPasteDrawer);
  }
  if (el.paperOpenLibraryBtn) {
    el.paperOpenLibraryBtn.addEventListener('click', function () {
      closePaperPasteDrawer();
      openCustomModal();
    });
  }
  if (el.paperPasteInput) {
    el.paperPasteInput.addEventListener('input', updatePaperPasteCount);
  }
  if (el.paperPasteApplyBtn) {
    el.paperPasteApplyBtn.addEventListener('click', function () {
      var raw = el.paperPasteInput ? el.paperPasteInput.value.trim() : '';
      if (!raw) return;
      state.settings.paperCustomText = raw.slice(0, 20000);
      state.settings.paperRefId = 'paper-pasted';
      closePaperPasteDrawer();
      resetPaper({ focus: true });
      scheduleSave();
    });
  }
  if (el.paperFinishBtn) {
    el.paperFinishBtn.addEventListener('click', function () {
      if (isPaper() && !paper.finished && paper.typed.trim().length > 0) finishPaper();
    });
  }
  if (el.paperResultBtn) {
    el.paperResultBtn.addEventListener('click', function () {
      if (paper.result) showPaperModal(paper.result);
    });
  }
  if (el.paperContinueBarBtn) {
    el.paperContinueBarBtn.addEventListener('click', continuePaper);
  }
  if (el.paperContinueBtn) {
    el.paperContinueBtn.addEventListener('click', continuePaper);
  }
  if (el.paperClose) {
    el.paperClose.addEventListener('click', hidePaperModal);
  }
  if (el.paperModal) {
    el.paperModal.addEventListener('click', function (e) {
      if (e.target === el.paperModal) hidePaperModal();
    });
  }
  if (el.paperRetryBtn) {
    el.paperRetryBtn.addEventListener('click', function () {
      resetPaper({ focus: true });
    });
  }
  if (el.paperNewPassageBtn) {
    el.paperNewPassageBtn.addEventListener('click', function () {
      pickRandomPaperPsc();
    });
  }
  if (el.paperCopyTypedBtn) {
    el.paperCopyTypedBtn.addEventListener('click', function () {
      if (!paper.typed) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(paper.typed).catch(function () {});
      }
      el.paperCopyTypedBtn.textContent = 'Copied!';
      setTimeout(function () {
        if (el.paperCopyTypedBtn) el.paperCopyTypedBtn.textContent = 'Copy typed';
      }, 1200);
    });
  }
  if (el.paperPostGradeBtn) {
    el.paperPostGradeBtn.addEventListener('click', function () {
      var txt = el.paperPostInput ? el.paperPostInput.value.trim() : '';
      if (!txt) return;
      var graded = computePaperResult(txt, 'Pasted reference', false);
      paper.result = graded;
      showPaperModal(graded);
      updatePaperLiveMetrics();
    });
  }
  if (el.paperPostUsePscBtn) {
    el.paperPostUsePscBtn.addEventListener('click', function () {
      var pool = isEnglish() ? (NT.ENGLISH_PSC_PASSAGES || []) : (NT.PSC_PASSAGES || []);
      if (!pool.length) return;
      var txt = pool[0];
      var name = paperPreviewTitle(isEnglish() ? 'PSC EN #1' : 'PSC #1', txt, 34);
      var graded = computePaperResult(txt, name, true);
      paper.result = graded;
      showPaperModal(graded);
      updatePaperLiveMetrics();
    });
  }

  el.capture.addEventListener('compositionstart', function () {
    lastKeydownHandled = null;
  });
  el.capture.addEventListener('input', function () { drainCapture(); });
  el.capture.addEventListener('compositionend', function () {
    lastKeydownHandled = null;
    setTimeout(drainCapture, 0);
  });

  if (el.activateHint) {
    el.activateHint.addEventListener('click', function (e) {
      e.preventDefault();
      activatePassage();
    });
  }
  if (el.roundNextHint) {
    el.roundNextHint.addEventListener('click', function (e) {
      e.preventDefault();
      startNextRoundAfterEnter();
    });
  }
  el.capture.addEventListener('focus', function () {
    if (awaitingRoundEnter) return;
    el.typingArea.classList.remove('unfocused');
    if (el.textWindow) el.textWindow.classList.add('focused');
    if (isPaper() && el.paperCanvas && !paper.finished) {
      el.paperCanvas.classList.add('focused');
      renderPaperCanvas();
    }
  });
  el.capture.addEventListener('blur', function () {
    el.typingArea.classList.add('unfocused');
    if (el.textWindow) el.textWindow.classList.remove('focused');
    if (el.paperCanvas) {
      el.paperCanvas.classList.remove('focused');
      if (isPaper()) renderPaperCanvas();
    }
  });
  window.addEventListener('blur', function () {
    resetPaperTabShortcut();
    el.typingArea.classList.add('unfocused');
    if (el.textWindow) el.textWindow.classList.remove('focused');
    if (el.paperCanvas) {
      el.paperCanvas.classList.remove('focused');
      if (isPaper()) renderPaperCanvas();
    }
    setShiftHeld(false);
    updateCapsIndicator(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && isPaper() && !e.repeat) {
      paperTabHeld = true;
      if ((performance.now() - paperTabAt) > 800) paperTabTaps = 0;
      paperTabAt = performance.now();
      paperTabTaps++;
    } else if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== 'Shift') {
      paperTabTaps = 0;
    }
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key === 'Tab') paperTabHeld = false;
    if (e.key === 'CapsLock') syncCapsLockFromEvent(e);
    if (e.key === 'Shift' || e.key === 'ShiftLeft' || e.key === 'ShiftRight') {
      setShiftHeld(false);
    }
  });
  window.addEventListener('focus', function () {
    if (awaitingRoundEnter) return;
    if (document.activeElement === el.capture) {
      el.typingArea.classList.remove('unfocused');
      if (el.textWindow) el.textWindow.classList.add('focused');
      if (isPaper() && el.paperCanvas && !paper.finished) {
        el.paperCanvas.classList.add('focused');
        renderPaperCanvas();
      }
    }
  });

  function drainCapture() {
    var value = el.capture.value;
    if (!value) return;
    el.capture.value = '';
    if (awaitingRoundEnter) return;
    if (isPaper()) {
      if (paper.finished) return;
      if (el.paperCanvas && !el.paperCanvas.classList.contains('focused')) return;
    } else if (el.textWindow && !el.textWindow.classList.contains('focused')) return;
    if (isExam() && exam.ended) return;
    if (isCustom() && custom.finished) return;
    if (isDefault() && defaultTest.finished) return;
    if (lastKeydownHandled && (performance.now() - lastKeydownHandled.at) < 80) {
      var prevText = lastKeydownHandled.text;
      if (!prevText || value === prevText ||
          (prevText === ' ' && value === ' ') ||
          (prevText === '\n' && (value === '\n' || value === '\r\n' || value === '\r'))) {
        lastKeydownHandled = null;
        return;
      }
    }
    lastKeydownHandled = null;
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

  /* Expose a one-click Install button whenever the browser reports the app is
     installable (http(s) origin, valid manifest + worker, not yet installed). */
  var deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (el.installAppBtn) el.installAppBtn.hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    if (el.installAppBtn) el.installAppBtn.hidden = true;
  });
  if (el.installAppBtn) {
    el.installAppBtn.addEventListener('click', function () {
      if (!deferredInstallPrompt) return;
      var promptEv = deferredInstallPrompt;
      deferredInstallPrompt = null;
      el.installAppBtn.hidden = true;
      promptEv.prompt();
      if (promptEv.userChoice && typeof promptEv.userChoice.then === 'function') {
        promptEv.userChoice.catch(function () {});
      }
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
  if (isExam()) resetExam();
  else if (isPaper()) resetPaper();
  else newText();
  applyPassagePosition();
  applyMetaCollapsed();
  applyKeysExpanded();
  placePassageTools();
  applyHints();
  applyTheme();
  updateExamClock();
  initFolderSync();

  window.addEventListener('pagehide', function () {
    flushFolderSave(true);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) flushFolderSave(true);
  });

  /* Refresh cached Devanagari word widths once bundled Noto Sans Devanagari
     woff2 finishes loading, so line budgets match exact glyph metrics. Skip
     rebuilding when English (system UI font) is active. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (isEnglish()) return;
      clearMeasureCache();
      if (isPaper()) {
        scrollPaperCaretIntoView(true);
        return;
      }
      if (session && !session.started && !isCustom()) {
        if (isExam()) resetExam();
        else newText();
      } else {
        measureLineCoords();
        updateSmoothCaret(true);
      }
    }).catch(function () {});
  }

  /* Pre-warm adaptive corpus bitmasks during idle time after initial paint so
     switching to Adaptive or completing the first round is instantaneous. */
  (function () {
    var warm = function () {
      buildAdaptiveCorpus(isEnglish());
      if (isFiniteRound()) scheduleRoundPrefetch(true);
    };
    if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 2500 });
    else setTimeout(warm, 800);
  })();

  setInterval(function () {
    if (!session || document.hidden) return;
    accumulatePracticeTime();
    if (isExam()) {
      if (exam.started && !exam.ended) tickExam();
      return;
    }
    if (session.started && !metricsQueued && (performance.now() - lastMetricsPaintAt) >= 350) {
      updateMetrics();
    }
  }, PAUSE);

  /* Neplit opens in Keybr's state: the passage is blurred and waits for the
     learner to click it or press Enter before any typing key starts a session. */

})();
