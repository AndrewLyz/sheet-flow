import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function readPngDimensions(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(buf.subarray(0, 8).equals(PNG_SIG), `${relPath} must have valid PNG signature`);
  const ihdrType = buf.subarray(12, 16).toString('ascii');
  assert.equal(ihdrType, 'IHDR', `${relPath} missing IHDR chunk`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    colorType: buf[25],
  };
}

test('Slice 6: all deliverable files exist', () => {
  const required = [
    'index.html',
    'styles.css',
    'app.js',
    'manifest.json',
    'sw.js',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'gas/Code.gs',
    'README.md',
  ];
  for (const relPath of required) {
    assert.ok(fs.existsSync(path.join(ROOT, relPath)), `Missing deliverable: ${relPath}`);
  }
});

test('Slice 6: manifest.json uses ./ relative paths and required PWA metadata', () => {
  const manifest = JSON.parse(readText('manifest.json'));
  assert.equal(manifest.name, 'SheetFlow');
  assert.equal(manifest.short_name, 'SheetFlow');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  const srcs = manifest.icons.map((i) => i.src);
  assert.ok(srcs.includes('./icons/icon-192.png'));
  assert.ok(srcs.includes('./icons/icon-512.png'));
});

test('Slice 6: icons are solid opaque PNGs at 192x192 and 512x512', () => {
  const i192 = readPngDimensions('icons/icon-192.png');
  assert.deepEqual({ width: i192.width, height: i192.height }, { width: 192, height: 192 });
  const i512 = readPngDimensions('icons/icon-512.png');
  assert.deepEqual({ width: i512.width, height: i512.height }, { width: 512, height: 512 });
});

test('Slice 6: index.html has iOS PWA meta tags and strictly ./ relative paths', () => {
  const html = readText('index.html');
  assert.ok(html.includes('viewport-fit=cover'));
  assert.ok(html.includes('user-scalable=no'));
  assert.ok(html.includes('apple-mobile-web-app-capable'));
  assert.ok(html.includes('apple-mobile-web-app-status-bar-style'));
  assert.ok(html.includes('apple-touch-icon'));
  assert.ok(html.includes('./icons/icon-192.png'));
  assert.ok(html.includes('./manifest.json'));
  assert.ok(html.includes('./styles.css'));
  assert.ok(html.includes('./app.js'));
  assert.ok(html.includes('id="edit-modal"'));
  assert.ok(html.includes('id="edit-form"'));
  assert.ok(html.includes('id="app-version"'));
  assert.equal(/<select\b/i.test(html), false, 'Native <select> forbidden; use iOS pills/grids');
  assert.equal(html.includes('ptr-indicator'), false, 'Pull-to-refresh must be disabled');
  assert.ok(html.includes('id="pager-track"'));
  assert.ok(html.includes('id="glass-tab-lens"'));
  assert.ok(html.includes('id="glass-tabs-backdrop"'));
  assert.ok(html.includes('id="glass-tabs-track"'));
  assert.ok(html.includes('id="glass-tabs-base-items"'));
  assert.ok(html.includes('id="lens-optics-canvas"'));
  assert.ok(html.includes('id="glass-tab-rest"'));
  assert.ok(html.includes('id="compact-ledger-btn"'));
  assert.ok(html.includes('id="compact-ledger-title"'));
  assert.ok(html.includes('SheetFlow v0.16.7.0'));
  assert.ok(html.includes('id="cal-yesterday-btn"'));
  assert.ok(html.includes('id="edit-save-more-btn"'));
  assert.ok(html.includes('id="budget-sync-future-btn"'));
  assert.ok(html.includes('id="edit-budget-hint"'));
  assert.ok(html.includes('id="budget-modal" class="sheet-backdrop budget-backdrop"'));
  assert.ok(html.includes('id="budget-sheet-panel" class="sheet-panel sheet-panel-budget"'));
  assert.ok(html.includes('id="view-budget"'));
  assert.ok(html.includes('data-tab="budget"'));
  assert.ok(html.includes('id="ledger-budget-strip"'));
  assert.ok(html.includes('id="budget-modal"'));
  assert.ok(html.includes('id="budget-form"'));
  assert.ok(html.includes('id="cal-days-viewport"'));
  assert.ok(html.includes('id="cal-days-track"'));
  assert.ok(html.includes('data-analytics-scope="custom"'));
  assert.ok(html.includes('id="analytics-custom-bar"'));
  assert.ok(html.includes('data-settings-tab="recurring"'));
  assert.ok(html.includes('id="recurring-rules-list"'));
  assert.ok(html.includes('id="recurring-modal"'));
  assert.ok(html.includes('id="recurring-form"'));
  assert.ok(html.includes('id="open-search-btn"'));
  assert.ok(html.includes('id="search-modal"'));
  assert.ok(html.includes('id="search-input"'));
  assert.ok(html.includes('id="search-results-list"'));
  assert.ok(html.includes('id="analytics-scope-seg"'));
  assert.ok(html.includes('id="analytics-kpi-grid"'));
  assert.ok(html.includes('id="analytics-type-seg"'));
  assert.ok(html.includes('id="analytics-dim-seg"'));
  assert.ok(html.includes('id="analytics-time-card"'));
  assert.ok(html.includes('id="analytics-time-bars"'));
  assert.ok(html.includes('id="analytics-merchants-card"'));
  assert.ok(html.includes('id="analytics-drilldown-collapsed"'));
  assert.doesNotMatch(
    html,
    /id="calc-submit-btn"[^>]*\bdisabled\b/,
    'Submit button must not start disabled so 0-dollar transactions can be submitted immediately',
  );
  assert.ok(html.includes('class="living-canvas"'), 'Obsidian Silver-Gray Silk living-canvas must be present');
  assert.ok(html.includes('class="canvas-wave-svg"'), 'SVG silk waves must be present');
  assert.ok(html.includes('id="sf-silver-a"'), 'Silver silk SVG gradients must be present');
  assert.ok(html.includes('class="obsidian-silk-grain"'), 'Obsidian silk grain overlay must be present');
  assert.equal(html.includes('sf-ribbon-a'), false, 'Old sapphire ribbon gradients must not be present');
  assert.equal(html.includes('id="header-month-sub"'), false, 'Duplicate month sublabel next to ledger title must be removed');
  assert.match(html, /meta name="theme-color" content="#070709" media="\(prefers-color-scheme: dark\)"/i);
  assert.ok(html.includes('class="status-safe-curtain"'));
  assert.ok(html.includes('class="summary-subpills"'));
  assert.equal(/feDisplacementMap/i.test(html), false, 'SVG feDisplacementMap forbidden in production HTML');
  assert.equal(html.includes('data-quick-date'), false, 'Quick-date pills removed; default date is today');
  assert.ok(html.includes('id="edit-merchant"'));
  assert.ok(html.includes('id="merchant-chips"'));
  assert.equal(html.includes('id="ledger-filter-bar"'), false, 'Ledger filter bar must be removed');
  assert.ok(html.includes('id="catalog-manager"'));
  assert.ok(html.includes('id="settings-tab-seg"'));
  assert.ok(html.includes('id="settings-pager-track"'));
  assert.ok(html.includes('id="top-header"'));
  assert.ok(html.includes('id="ledger-switcher-btn"'));
  assert.ok(html.includes('id="ledger-popover"'));
  assert.ok(html.includes('id="sheet-ledger-dropdown"'));
  assert.ok(html.includes('id="sheet-ledger-btn"'));
  assert.ok(html.includes('id="sheet-ledger-menu"'));
  assert.ok(html.includes('id="edit-note-trigger"'));
  assert.ok(html.includes('id="edit-note-preview"'));
  assert.ok(html.includes('id="note-modal"'));
  assert.ok(html.includes('<textarea id="edit-note"'));
  assert.ok(html.includes('id="note-done-btn"'));
  assert.ok(html.includes('id="note-cancel-btn"'));
  assert.ok(html.includes('id="note-clear-btn"'));
  assert.ok(html.includes('id="note-history-chips"'));
  assert.ok(html.includes('id="edit-date-btn"'));
  assert.ok(html.includes('id="edit-date-label"'));
  assert.ok(html.includes('id="date-modal"'));
  assert.ok(html.includes('id="cal-today-btn"'));
  assert.ok(html.includes('id="cal-done-btn"'));
  assert.ok(html.includes('id="cal-days-grid"'));
  assert.ok(html.includes('id="cal-month-toggle-btn"'));
  assert.ok(html.includes('id="cal-ym-picker"'));
  assert.ok(html.includes('id="cal-year-list"'));
  assert.ok(html.includes('id="cal-month-grid"'));
  assert.doesNotMatch(html, /<input[^>]*id="edit-date"[^>]*type="date"/i);
  assert.doesNotMatch(html, /<input[^>]*id="month-picker"[^>]*type="month"/i);
  assert.match(html, /<button[^>]*id="month-pill"/i);
  assert.ok(html.includes('data-catalog-kind="ledgers"'));
  assert.ok(html.includes('data-catalog-kind="merchants"'));
  assert.equal(html.includes('id="prev-month-btn"'), false, 'Month arrows must be removed in favor of header swipe');
  assert.equal(html.includes('id="next-month-btn"'), false, 'Month arrows must be removed in favor of header swipe');
  assert.ok(html.includes('id="toggle-hide-expense"'));
  assert.ok(html.includes('id="toggle-hide-income"'));
  assert.ok(html.includes('id="toggle-hide-all"'));
  assert.ok(html.includes('data-op="*"'));
  assert.ok(html.includes('data-op="/"'));
  assert.ok(html.includes('data-k="000"'));
  assert.ok(html.includes('data-action="evaluate"'));
  const keypadMatch = html.match(/<div id="calc-keypad"[\s\S]*?<\/div>/);
  assert.ok(keypadMatch);
  assert.equal((keypadMatch[0].match(/class="k-btn\b/g) || []).length, 20, 'Keypad must contain 20 keys (5x4)');
  assert.ok(html.includes('id="confirm-modal"'));
  assert.ok(html.includes('id="confirm-cancel-btn"'));
  assert.ok(html.includes('id="confirm-ok-btn"'));
  assert.doesNotMatch(html, /id="edit-merchant"[^>]*\brequired\b/);

  assert.equal(/\b(?:href|src)\s*=\s*["']\/(?!\/)/i.test(html), false, 'Root-relative path forbidden in index.html');
  assert.equal(/https?:\/\/cdn\./i.test(html), false, 'External CDN forbidden');

  const css = readText('styles.css');
  assert.ok(css.includes('overflow-x: hidden'));
  assert.ok(css.includes('minmax(0, 1fr)'));
  assert.ok(css.includes('touch-action: manipulation'));
  assert.ok(css.includes('[hidden]'));
  assert.ok(css.includes('overscroll-behavior: none'));
  assert.ok(css.includes('touch-action: none'));
  assert.ok(css.includes('min-height: 0'));
  assert.match(css, /\.inset-group\s*\{[^}]*flex-shrink:\s*0/s);
  assert.match(css, /\.month-pill\s*\{[^}]*\bwidth:\s*\d+px/s);
  assert.match(css, /\.month-label\s*\{[^}]*white-space:\s*nowrap/s);
  assert.ok(css.includes('.sheet-panel-editor'));
  assert.match(css, /\.calc-keypad\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.calc-keypad\s*\{[^}]*grid-template-rows:\s*repeat\(4,\s*58px\)/s);
  assert.match(css, /\.sheet-cat-grid\s*\{[^}]*flex:\s*0\s+0\s+auto/s);
  assert.match(css, /\.sheet-cat-grid\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.sheet-cat-grid\s*\{[^}]*var\(--cat-row-h\)\s*\*\s*2/s);
  assert.match(css, /\.note-bar\s*\{[^}]*flex:\s*0\s+0\s+auto/s);
  assert.match(css, /\.catalog-seg\s*\{[^}]*repeat\(5,\s*minmax\(0,\s*1fr\)\)/s);
  assert.doesNotMatch(css, /\.tx-swipe-wrap\s*\{[^}]*var\(--red\)/s);
  assert.match(css, /\.tx-swipe-actions\s*\{[^}]*opacity:\s*0/s);
  assert.match(css, /html,\s*body\s*\{[^}]*position:\s*fixed/s);
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.match(css, /\.pager-viewport\s*\{[^}]*overflow:\s*clip/s);
  assert.match(css, /\.settings-pager-viewport\s*\{[^}]*overflow:\s*clip/s);
  assert.ok(css.includes('--bg-grouped: #070709;'), 'Dark theme background must be Obsidian #070709');
  assert.ok(css.includes('.living-canvas'), 'CSS .living-canvas must be present');
  assert.ok(css.includes('.canvas-wave-svg'), 'CSS .canvas-wave-svg must be present');
  assert.ok(css.includes('.obsidian-silk-grain'), 'CSS .obsidian-silk-grain must be present');
  assert.equal(css.includes('.header-month-sub'), false, 'Unused .header-month-sub CSS must be removed');
  assert.match(
    css,
    /\.segmented-thumb\s*\{[^}]*width:\s*calc\(\(100%\s*-\s*4px\)\s*\/\s*var\(--seg-count/s,
    '.segmented-thumb width must align identically across 2, 3, and 5 segments via --seg-count',
  );
  assert.match(
    css,
    /\.segmented\[data-index="2"\]\s+\.segmented-thumb\s*\{[^}]*transform:\s*translateX\(200%\)/s,
    'Generic .segmented[data-index="2"] .segmented-thumb must translate to 200% so #search-type-seg moves to 收入',
  );
  assert.ok(css.includes('.status-safe-curtain'));
  assert.ok(css.includes('.compact-ledger-pill'));
  assert.ok(css.includes('.top-header.is-collapsed'));
  assert.ok(css.includes('.glass-tabs-backdrop'));
  assert.ok(css.includes('.glass-tabs-track'));
  assert.match(
    css,
    /\.glass-tabs\s*\{[^}]*flex:\s*0\s+0\s+auto;[^}]*width:\s*clamp\(238px,\s*68vw,\s*272px\)/s,
    '.glass-tabs must use compact clamp width instead of flex: 1',
  );
  assert.match(
    css,
    /\.glass-tabs\s*\{[^}]*touch-action:\s*none/s,
    '.glass-tabs must use touch-action: none to avoid iOS horizontal drag hijacking/flicker',
  );
  assert.match(
    css,
    /\.glass-tabs-backdrop\s*\{[^}]*backdrop-filter:\s*blur\(2\.5px\)\s*saturate\(145%\)\s*brightness\(1\.04\)/s,
    '.glass-tabs-backdrop must hold the static 2.5px frosted blur layer',
  );
  assert.doesNotMatch(
    css,
    /\.glass-tabs-track\s*\{[^}]*backdrop-filter:/s,
    '.glass-tabs-track must not carry backdrop-filter while masked with has-lens-cutout',
  );
  assert.doesNotMatch(
    css,
    /\.glass-tab-lens\s*\{[^}]*backdrop-filter:/s,
    '.glass-tab-lens must not carry backdrop-filter over static .glass-tabs-backdrop',
  );
  assert.ok(css.includes('.glass-tabs-base-items.has-lens-cutout'));
  assert.ok(css.includes('.glass-tabs-track.has-lens-cutout'));
  assert.ok(
    css.includes('mask-composite: subtract, add, add'),
    'Cutout mask must use synchronous pure-CSS 4-gradient capsule math without SVG data URIs',
  );
  assert.equal(css.includes('--lens-hole-svg'), false, 'Per-frame SVG mask variable --lens-hole-svg must be removed');
  assert.ok(css.includes('.lens-optics-canvas'));
  assert.ok(css.includes('.glass-tab-rest'));
  assert.match(
    css,
    /\.glass-tab-btn:active:not\(:disabled\)\s*\{[^}]*transform:\s*none/s,
    '.glass-tab-btn must not shrink on press so the liquid glass droplet lift dominates',
  );
  assert.ok(css.includes('--glass-popup-bg:'), 'CSS must define --glass-popup-bg for Liquid Glass popups');
  assert.ok(css.includes('--seg-track-bg:'), 'CSS must define --seg-track-bg for Liquid Glass segmented controls');
  assert.match(
    css,
    /\.segmented\s*\{[^}]*border-radius:\s*999px/s,
    '.segmented must use pill border-radius: 999px without CSS border box distortion',
  );
  assert.doesNotMatch(
    css,
    /\.segmented\s*\{[^}]*\bborder:/s,
    '.segmented must use box-shadow rather than CSS border so --seg-count thumb alignment stays sub-pixel exact',
  );
  assert.equal(/backdrop-filter:\s*url\(/i.test(css), false, 'SVG backdrop-filter url() forbidden in production CSS');
  assert.doesNotMatch(
    css,
    /\.inset-card\s*\{[^}]*backdrop-filter:/s,
    '.inset-card must not carry backdrop-filter inside scrolling list',
  );
  assert.doesNotMatch(
    css,
    /\.sheet-backdrop\s*\{[^}]*backdrop-filter:/s,
    '.sheet-backdrop must not blur the entire viewport behind sheets',
  );
  assert.doesNotMatch(
    css,
    /\.app-stage\.is-sheet-open\s*\{[^}]*filter:/s,
    '.app-stage.is-sheet-open must animate pure GPU transform without filter()',
  );
  assert.match(
    css,
    /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)\s*\{[\s\S]*?\.breakdown-row:hover/s,
    '.breakdown-row:hover must be gated behind @media (hover: hover) and (pointer: fine) to avoid sticky touch hover residue',
  );
  assert.match(
    css,
    /\.breakdown-row\s*\{[^}]*-webkit-tap-highlight-color:\s*transparent/s,
    '.breakdown-row must suppress iOS tap highlight overlay',
  );

  const appSource = readText('app.js');
  assert.match(
    appSource,
    /function bindCalendarSwipe\(/,
    'app.js must define bindCalendarSwipe for horizontal month swipe in editor date picker',
  );
  assert.match(
    appSource,
    /attachSheetDrag\(\s*els\.editSheetGrab,\s*els\.editSheetPanel,[\s\S]*?fullPanel:\s*true/,
    'editSheetPanel must use fullPanel downward drag-to-dismiss',
  );
  assert.match(
    appSource,
    /attachSheetDrag\(\s*els\.settingsSheetGrab,\s*els\.settingsSheetPanel,[\s\S]*?fullPanel:\s*true[\s\S]*?ignoreSelector:\s*['"]\.catalog-drag-handle['"]/,
    'settingsSheetPanel must use fullPanel downward drag-to-dismiss while ignoring .catalog-drag-handle',
  );
  assert.match(
    appSource,
    /attachSheetDrag\(\s*els\.searchSheetGrab,\s*els\.searchSheetPanel,[\s\S]*?fullPanel:\s*true/,
    'searchSheetPanel must use fullPanel downward drag-to-dismiss',
  );
  assert.match(
    appSource,
    /function bindGlassTabDrag[\s\S]*?pointerdown[\s\S]*?dropletPhys\.targetSwell\s*=\s*1[\s\S]*?kickDroplet\(false\)/,
    'bindGlassTabDrag must trigger liquid glass droplet swell immediately on pointerdown',
  );
  assert.match(
    appSource,
    /function bindGlassTabDrag[\s\S]*?pointermove[\s\S]*?if\s*\(\s*!active\s*\)\s*return/,
    'bindGlassTabDrag must guard pointermove with active state to prevent hover dragging',
  );
  const settingsSource = readText('src/views/settings-view.js');
  assert.match(
    settingsSource,
    /function bindSegmentedDrag[\s\S]*?pointermove[\s\S]*?if\s*\(\s*!active\s*\)\s*return/,
    'bindSegmentedDrag must guard pointermove with active state',
  );
  assert.match(
    css,
    /:root\.preview-iphone15pro\s*\{[^}]*--safe-top:\s*59px[^}]*--safe-bottom:\s*34px/s,
    'styles.css must define --safe-top and --safe-bottom overrides for iPhone 15 Pro preview',
  );
  assert.match(appSource, /safeArea[\s\S]*iphone15pro[\s\S]*preview-iphone15pro/);
  assert.equal(appSource.includes('--lens-hole-svg'), false, 'app.js must not generate per-frame --lens-hole-svg data URIs');
  assert.equal(appSource.includes('lastLensHoleSig'), false, 'app.js must not cache per-frame SVG hole signatures');
  const opticsSource = readText('src/views/optics-and-gestures.js');
  assert.match(
    opticsSource,
    /getContext\('webgl',\s*\{[^}]*preserveDrawingBuffer:\s*true/s,
    'WebGL droplet context must enable preserveDrawingBuffer: true to prevent IOSurface flicker',
  );
  const renderWebglBlock = opticsSource.match(
    /function render\(\{ curW, curH, cx, cy, swell \}\)[\s\S]*?if \(lensGL\.mode === 'webgl'\) \{[\s\S]*?return;\s*\}/,
  );
  assert.ok(renderWebglBlock, 'render() must handle WebGL branch explicitly');
  assert.equal(
    renderWebglBlock[0].includes('activeCanvas.width ='),
    false,
    'WebGL branch in render() must never mutate canvas dimensions per-frame',
  );

  assert.equal(fs.existsSync(path.join(ROOT, 'preview.html')), true, 'preview.html must exist');
  const previewHtml = readText('preview.html');
  assert.ok(previewHtml.includes('./index.html?safeArea=iphone15pro'));
  assert.match(previewHtml, /URLSearchParams[\s\S]*previewFrame\.src[\s\S]*safeArea=iphone15pro/, 'preview.html must forward query params (e.g. v) to preview-frame');
  assert.equal(/\b(?:href|src)\s*=\s*["']\/(?!\/)/i.test(previewHtml), false, 'Root-relative path forbidden in preview.html');
  assert.equal(/https?:\/\/cdn\./i.test(previewHtml), false, 'External CDN forbidden in preview.html');
});

test('Slice 6: sw.js implements versioned Cache-First with ./ relative precache paths', () => {
  const sw = readText('sw.js');
  const app = readText('app.js');
  const swVersionMatch = sw.match(/const\s+APP_VERSION\s*=\s*['"](\d+\.\d{2}\.\d+\.\d+)['"]/);
  assert.ok(swVersionMatch, 'sw.js must define APP_VERSION in x.xx.x.x format');
  assert.ok(/CACHE_NAME\s*=\s*`sheetflow-v\$\{APP_VERSION\}`/.test(sw), 'CACHE_NAME must use APP_VERSION');
  const appVersionMatch = app.match(/export\s+const\s+APP_VERSION\s*=\s*['"](\d+\.\d{2}\.\d+\.\d+)['"]/);
  assert.ok(appVersionMatch, 'app.js must export APP_VERSION in x.xx.x.x format');
  assert.equal(appVersionMatch[1], swVersionMatch[1], 'app.js and sw.js APP_VERSION must match');
  assert.ok(sw.includes('./index.html'));
  assert.ok(sw.includes('./styles.css'));
  assert.ok(sw.includes('./app.js'));
  assert.ok(sw.includes('./manifest.json'));
  assert.ok(sw.includes('./icons/icon-192.png'));
  assert.ok(sw.includes('./icons/icon-512.png'));
  assert.equal(/['"]\/['"]/.test(sw), false, 'Root / forbidden in sw.js');
  assert.ok(sw.includes('clients.claim'));
  assert.ok(sw.includes('request.method !== \'GET\'') || sw.includes('request.method !== "GET"'));
  assert.ok(sw.includes("cache: 'reload'") || sw.includes('cache: "reload"'));
  assert.ok(sw.includes('/sw.js'));
  assert.ok(app.includes("updateViaCache: 'none'") || app.includes('updateViaCache: "none"'));
});

test('Slice 6: frontend contains zero hardcoded GAS URLs, Sheet IDs, or real tokens', () => {
  for (const file of ['index.html', 'styles.css', 'app.js', 'sw.js', 'manifest.json', 'preview.html']) {
    const content = readText(file);
    assert.equal(/script\.google\.com\/macros\/s\/AKfy/i.test(content), false, `Hardcoded GAS URL in ${file}`);
    assert.equal(/docs\.google\.com\/spreadsheets\/d\//i.test(content), false, `Hardcoded Sheet URL in ${file}`);
  }
});

test('Slice 6: gas/Code.gs implements setupSheet, LockService, token auth, ping, list, and sanitization', () => {
  const gs = readText('gas/Code.gs');
  assert.ok(gs.includes('setupSheet'));
  assert.ok(gs.includes('doGet'));
  assert.ok(gs.includes('doPost'));
  assert.ok(gs.includes('LockService.getScriptLock'));
  assert.ok(gs.includes('PropertiesService.getScriptProperties'));
  assert.ok(gs.includes('API_TOKEN'));
  assert.ok(gs.includes('Transactions'));
  for (const col of ['ID', '日期', '類型', '分類', '金額', '付款方式', '備註', '同步時間', '店家／對象', '帳本']) {
    assert.ok(gs.includes(col), `Missing GAS header: ${col}`);
  }
  assert.ok(gs.includes('Settings'));
  assert.ok(gs.includes('saveSettings'));
  assert.ok(gs.includes('bulkRename'));
  assert.ok(gs.includes('ledgerUsage'));
  assert.ok(gs.includes('legacyLedger'));
  assert.ok(gs.includes('handleBulkRename_'));
  assert.match(
    gs,
    /oldName === DEFAULT_LEDGER_NAME\s*\|\|\s*oldName === LEGACY_DAILY_LEDGER_NAME\s*\|\|\s*newName === LEGACY_DAILY_LEDGER_NAME/,
    'handleBulkRename_ must allow migrating sub-ledgers to DEFAULT_LEDGER_NAME while protecting reserved names',
  );
  assert.ok(gs.includes('hiddenMerchants'));
  assert.ok(gs.includes('merchants'));
  assert.ok(gs.includes('merchantNotes'));
  assert.ok(gs.includes('hiddenMerchantNotes'));
  assert.ok(gs.includes('recurringRules'));
  assert.ok(gs.includes('sanitizeBudgetsMap_'));
  assert.ok(gs.includes('SETTINGS_KEYS'));
  assert.ok(gs.includes('upsertSettingsRows_'));
  assert.ok(gs.includes('futureDefault'));
  assert.ok(gs.includes('budgets'));
  assert.ok(gs.includes('skippedRecurringIds'));
  assert.ok(gs.includes('ping'));
  assert.ok(gs.includes('list'));
  assert.ok(gs.includes('listYear'));
  assert.ok(gs.includes('readYearTransactions_'));
  assert.ok(gs.includes('searchTransactions_'));
  assert.ok(gs.includes("action === 'search'") || gs.includes('action === "search"'));
  assert.ok(gs.includes('sanitizeCell_'));
  assert.ok(gs.includes('sanitizeCell_(id)'));
  assert.ok(gs.includes("action === 'update'") || gs.includes('action === "update"'));
  assert.ok(gs.includes("action === 'delete'") || gs.includes('action === "delete"'));
  assert.ok(gs.includes('deleteRow'));
  assert.ok(gs.includes('NOT_FOUND'));
  assert.ok(gs.includes('parseNonNegativeAmount_'), 'gas/Code.gs must validate non-negative integer amounts (>= 0)');
  assert.equal(gs.includes('if (amount <= 0)'), false, 'gas/Code.gs must allow amount === 0 on create');
  assert.equal(gs.includes('if (!id || amount <= 0)'), false, 'gas/Code.gs must allow amount === 0 on update');
});

test('Slice 6: README.md documents GAS deployment, GitHub Pages, iOS PWA, and Stored-Value Card rule', () => {
  const readme = readText('README.md');
  assert.ok(readme.includes('Google Apps Script') || readme.includes('GAS'));
  assert.ok(readme.includes('GitHub Pages'));
  assert.ok(readme.includes('加入主畫面'));
  assert.ok(readme.includes('儲值卡'));
  assert.ok(readme.includes('加值不記帳'));
});

test('Slice 6: styles.css disables global long-press selection except editable inputs', () => {
  const css = readText('styles.css');
  const htmlBodyMatch = css.match(/html,\s*body\s*\{([^}]*)\}/);
  assert.ok(htmlBodyMatch, 'html, body rule missing in styles.css');
  assert.match(htmlBodyMatch[1], /-webkit-user-select:\s*none;/);
  assert.match(htmlBodyMatch[1], /(?:^|[\s;])user-select:\s*none;/);
  assert.match(htmlBodyMatch[1], /-webkit-touch-callout:\s*none;/);

  const editableMatch = css.match(/input,\s*textarea,\s*\[contenteditable="true"\](?:,\s*\.is-selectable)?\s*\{([^}]*)\}/);
  assert.ok(editableMatch, 'editable input allow-rule missing in styles.css');
  assert.match(editableMatch[1], /-webkit-user-select:\s*text;/);
  assert.match(editableMatch[1], /(?:^|[\s;])user-select:\s*text;/);
  assert.match(editableMatch[1], /-webkit-touch-callout:\s*default;/);
});

test('Slice 6: native PWA top bar, overscroll lock, 16px input baseline, and active feedback', () => {
  const html = readText('index.html');
  assert.ok(html.includes('apple-mobile-web-app-status-bar-style" content="black-translucent"'));
  assert.ok(html.includes('mobile-web-app-capable" content="yes"'));

  const css = readText('styles.css');
  const htmlBodyMatch = css.match(/html,\s*body\s*\{([^}]*)\}/);
  assert.ok(htmlBodyMatch, 'html, body rule missing in styles.css');
  assert.match(htmlBodyMatch[1], /position:\s*fixed;/);
  assert.match(htmlBodyMatch[1], /inset:\s*0;/);
  assert.match(htmlBodyMatch[1], /height:\s*100%;/);
  assert.equal(htmlBodyMatch[1].includes('100dvh'), false, 'html, body must not use 100dvh under iOS black-translucent PWA');
  assert.ok(css.includes('overscroll-behavior-y: none;'));
  assert.match(css, /\*::-webkit-scrollbar\s*\{\s*display:\s*none;\s*\}/);
  assert.match(css, /input,\s*select,\s*textarea\s*\{[^}]*font-size:\s*16px;/);

  const renameTextareaMatch = css.match(/\.catalog-rename-textarea\s*\{([^}]*)\}/);
  assert.ok(renameTextareaMatch, '.catalog-rename-textarea rule missing in styles.css');
  assert.equal(renameTextareaMatch[1].includes('font-size: 15px;'), false);
  assert.ok(renameTextareaMatch[1].includes('font-size: 16px;'));

  assert.ok(css.includes('.tx-swipe-wrap:not(.is-swiping):not(.is-open) .tx-row-fg:active'));
});

test('Slice 6: index.html and app.js include cold-start splash screen with theme sync', () => {
  const html = readText('index.html');
  assert.ok(html.includes('id="sf-splash"'));
  assert.ok(html.includes('sheetflow_splash_shown'));
  assert.ok(html.includes('sf-splash-skip'));
  assert.ok(html.includes('sf-splash-active'));
  assert.ok(html.includes('sf-splash-revealing'));
  assert.ok(html.includes('cubic-bezier(0.32, 0.72, 0, 1)'));
  const app = readText('app.js');
  assert.ok(app.includes('dismissSplashScreen'));
  assert.ok(app.includes('sf-splash-revealing'));
});

test('Slice 6: A3/A4 GAS CacheService, ES modules precache, and silent SW update', () => {
  const gs = readText('gas/Code.gs');
  assert.ok(gs.includes('CacheService.getScriptCache'));
  assert.ok(gs.includes('bumpTxCacheVersion_'));
  assert.ok(gs.includes('TX_CACHE_CHUNK_BYTES'));
  assert.ok(gs.includes('putChunkedCache_'));
  assert.ok(gs.includes('getChunkedCache_'));
  assert.ok(gs.includes('cache.putAll'));
  assert.ok(gs.includes('cache.getAll'));
  assert.ok(gs.includes('SETTINGS_CACHE_KEY'));
  assert.ok(gs.includes('readCachedSettingsCatalogs_'));
  assert.ok(gs.includes('clearCachedSettingsCatalogs_'));
  assert.ok(
    gs.indexOf('verifyToken_(payload && payload.token)') < gs.indexOf('lock.tryLock(15000)'),
    'doPost must verifyToken_ before acquiring ScriptLock',
  );

  const css = readText('styles.css');
  assert.equal(css.includes('.sw-update-banner'), false, 'blocking SW update banner removed in Option B');

  const sw = readText('sw.js');
  for (const mod of [
    './src/domain.js',
    './src/store.js',
    './src/sync.js',
    './src/sync-coordinator.js',
    './src/calculator.js',
    './src/gestures-and-motion.js',
    './src/tags-and-templates.js',
    './src/analytics.js',
    './src/views/optics-and-gestures.js',
    './src/views/ledger-view.js',
    './src/views/analytics-view.js',
    './src/views/budget-view.js',
    './src/views/search-view.js',
    './src/views/settings-view.js',
    './src/views/editor-view.js',
    './src/views/queue-view.js',
    './src/views/templates-view.js',
    './src/views/modals-view.js',
  ]) {
    assert.ok(sw.includes(mod), `sw.js must precache ${mod}`);
    assert.ok(fs.existsSync(path.join(ROOT, mod.slice(2))), `Missing module ${mod}`);
  }
  const installBlock = sw.match(/self\.addEventListener\('install'[\s\S]*?\}\);/);
  assert.ok(installBlock, 'sw.js install block missing');
  assert.equal(installBlock[0].includes('self.skipWaiting()'), false, 'sw.js install must wait for user-triggered SKIP_WAITING');

  const html = readText('index.html');
  assert.equal(html.includes('id="sw-update-banner"'), false, 'blocking SW update banner removed in Option B');

  const app = readText('app.js');
  assert.ok(app.includes('detectAppVersionUpgrade'));
  assert.ok(app.includes('applyImmediately: false'));
  assert.ok(app.includes('applyImmediately: true'));

  assert.match(css, /@media\s*\(display-mode:\s*standalone\)\s*\{[\s\S]*?height:\s*100vh;/);
  assert.ok(css.includes('.bottom-safe-curtain'));
  assert.ok(css.includes('.day-jump-month-btn'));
  assert.equal(
    css.includes('.top-header.is-collapsed .month-pill'),
    false,
    'Collapsed top header must keep month pill size unchanged',
  );
  assert.match(css, /\.header-center\s*\{[^}]*justify-content:\s*flex-start;/s);
  assert.match(css, /\.month-pill\s*\{[^}]*height:\s*34px;/s);
  assert.match(css, /\.compact-ledger-pill\s*\{[^}]*height:\s*34px;/s);
  assert.match(css, /\.sync-pill\s*\{[^}]*height:\s*34px;/s);
  assert.match(css, /\.icon-circle-btn\s*\{[^}]*height:\s*34px;/s);
});

function stripJsNonCode(src) {
  let out = '';
  let i = 0;
  let prevToken = '';
  const regexPrevKeywords = new Set([
    'return', 'case', 'throw', 'typeof', 'void', 'delete', 'in', 'of', 'new', 'else', 'do', 'yield', 'await',
  ]);
  const templateStack = [];

  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];

    // Inside template literal static text
    if (templateStack.length > 0 && templateStack[templateStack.length - 1] === 'text') {
      if (ch === '\\') {
        out += '  ';
        i += 2;
        continue;
      }
      if (ch === '`') {
        templateStack.pop();
        out += ' ';
        prevToken = '`';
        i += 1;
        continue;
      }
      if (ch === '$' && next === '{') {
        templateStack[templateStack.length - 1] = 'expr:1';
        out += '  ';
        prevToken = '{';
        i += 2;
        continue;
      }
      out += ch === '\n' ? '\n' : ' ';
      i += 1;
      continue;
    }

    // Comments
    if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      if (i < src.length) {
        out += '  ';
        i += 2;
      }
      continue;
    }

    // Strings
    if (ch === '\'' || ch === '"') {
      const quote = ch;
      out += ' ';
      i += 1;
      while (i < src.length) {
        if (src[i] === '\\') {
          out += '  ';
          i += 2;
          continue;
        }
        if (src[i] === quote) {
          out += ' ';
          i += 1;
          break;
        }
        out += src[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      prevToken = quote;
      continue;
    }

    // Template literal start
    if (ch === '`') {
      templateStack.push('text');
      out += ' ';
      i += 1;
      continue;
    }

    // Template expression brace tracking
    if (templateStack.length > 0 && templateStack[templateStack.length - 1].startsWith('expr:')) {
      if (ch === '{') {
        const depth = Number(templateStack[templateStack.length - 1].slice(5)) + 1;
        templateStack[templateStack.length - 1] = `expr:${depth}`;
      } else if (ch === '}') {
        const depth = Number(templateStack[templateStack.length - 1].slice(5)) - 1;
        if (depth === 0) {
          templateStack[templateStack.length - 1] = 'text';
          out += ' ';
          i += 1;
          continue;
        }
        templateStack[templateStack.length - 1] = `expr:${depth}`;
      }
    }

    // Regex literal heuristic
    if (ch === '/') {
      const allowRegex =
        !prevToken ||
        '([{:;,=!?&|+-*%^~<>'.includes(prevToken) ||
        regexPrevKeywords.has(prevToken);
      if (allowRegex) {
        out += ' ';
        i += 1;
        let inCharClass = false;
        while (i < src.length) {
          const rc = src[i];
          if (rc === '\\') {
            out += '  ';
            i += 2;
            continue;
          }
          if (rc === '[') inCharClass = true;
          else if (rc === ']') inCharClass = false;
          else if (rc === '/' && !inCharClass) {
            out += ' ';
            i += 1;
            while (i < src.length && /[a-z]/i.test(src[i])) {
              out += ' ';
              i += 1;
            }
            break;
          }
          out += rc === '\n' ? '\n' : ' ';
          i += 1;
        }
        prevToken = 'REGEX';
        continue;
      }
    }

    out += ch;
    if (/[A-Za-z0-9_$]/.test(ch)) {
      let word = ch;
      let j = i + 1;
      while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) {
        word += src[j];
        out += src[j];
        j += 1;
      }
      prevToken = word;
      i = j;
      continue;
    }
    if (!/\s/.test(ch)) {
      prevToken = ch;
    }
    i += 1;
  }
  return out;
}

function extractBraceBlock(src, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') {
      depth -= 1;
      if (depth === 0) return src.slice(openIdx + 1, i);
    }
  }
  return '';
}

function parseObjectLiteralKeys(block) {
  const keys = new Set();
  let depth = 0;
  let i = 0;
  while (i < block.length) {
    const ch = block[i];
    if (ch === '{' || ch === '(' || ch === '[') {
      depth += 1;
      i += 1;
      continue;
    }
    if (ch === '}' || ch === ')' || ch === ']') {
      depth -= 1;
      i += 1;
      continue;
    }
    if (depth === 0 && /[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < block.length && /[A-Za-z0-9_$]/.test(block[i])) i += 1;
      const word = block.slice(start, i);
      let j = i;
      while (j < block.length && /\s/.test(block[j])) j += 1;
      if (block[j] === ':' || block[j] === ',' || block[j] === '=' || j >= block.length) {
        if (word !== 'get' && word !== 'set' && word !== 'async' && word !== 'function') {
          keys.add(word);
        }
      }
      while (j < block.length && !(depth === 0 && block[j] === ',')) {
        if (block[j] === '{' || block[j] === '(' || block[j] === '[') depth += 1;
        else if (block[j] === '}' || block[j] === ')' || block[j] === ']') depth -= 1;
        j += 1;
      }
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return keys;
}

function parseDestructuredNames(block) {
  const names = new Set();
  for (const part of block.split(',')) {
    const trimmed = part.trim();
    if (!trimmed || trimmed.startsWith('...')) continue;
    const withoutDefault = trimmed.split('=')[0].trim();
    const pieces = withoutDefault.split(':');
    const localName = (pieces.length > 1 ? pieces[1] : pieces[0]).trim();
    if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(localName)) names.add(localName);
  }
  return names;
}

test('Static cross-module wiring and view-refactor regression guard', async () => {
  const { pathToFileURL } = await import('node:url');
  const srcFiles = fs
    .readdirSync(path.join(ROOT, 'src'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => `src/${f}`);
  const viewFiles = fs
    .readdirSync(path.join(ROOT, 'src/views'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => `src/views/${f}`);
  const allModules = [...srcFiles, ...viewFiles];

  // 1. All ES modules load cleanly
  for (const rel of allModules) {
    await import(pathToFileURL(path.join(ROOT, rel)).href);
  }

  // 2. Single source of truth for DEFAULT_QUICK_TAGS
  const tagsMod = await import(pathToFileURL(path.join(ROOT, 'src/tags-and-templates.js')).href);
  assert.ok(Array.isArray(tagsMod.DEFAULT_QUICK_TAGS) && tagsMod.DEFAULT_QUICK_TAGS.length > 0);
  const opticsRaw = readText('src/views/optics-and-gestures.js');
  assert.equal(
    /\bconst\s+DEFAULT_QUICK_TAGS\b/.test(opticsRaw),
    false,
    'optics-and-gestures.js must not carry an unused duplicate DEFAULT_QUICK_TAGS',
  );

  // 3. View-factory wiring contract against app.js
  const appRaw = readText('app.js');
  const appCode = stripJsNonCode(appRaw);
  for (const rel of viewFiles.filter((f) => f.endsWith('-view.js'))) {
    const viewRaw = readText(rel);
    const viewCode = stripJsNonCode(viewRaw);
    const fnMatch = viewCode.match(/export\s+function\s+(create\w+View)\s*\(/);
    assert.ok(fnMatch, `${rel} must export a create*View factory`);
    const factoryName = fnMatch[1];

    const callMatch = appCode.match(new RegExp(`(?:\\b(?:const|let)\\s+)?(\\w+)\\s*=\\s*${factoryName}\\s*\\(\\s*\\{`));
    assert.ok(callMatch, `app.js must instantiate ${factoryName}({...})`);
    const viewVar = callMatch[1];
    const callOpenIdx = appCode.indexOf('{', callMatch.index);
    const callBody = extractBraceBlock(appCode, callOpenIdx);

    // Check actions / helpers / constants destructured inside view are supplied by app.js
    for (const bag of ['actions', 'helpers', 'constants']) {
      const destMatch = viewCode.match(new RegExp(`const\\s*\\{([^}]*)\\}\\s*=\\s*${bag}\\s*;`));
      if (!destMatch) continue;
      const expectedKeys = parseDestructuredNames(destMatch[1]);
      const bagCallMatch = callBody.match(new RegExp(`\\b${bag}\\s*:\\s*\\{`));
      assert.ok(bagCallMatch, `app.js ${factoryName} call must pass ${bag}: { ... }`);
      const providedKeys = parseObjectLiteralKeys(
        extractBraceBlock(callBody, callBody.indexOf('{', bagCallMatch.index)),
      );
      for (const key of expectedKeys) {
        assert.ok(
          providedKeys.has(key),
          `${rel} expects ${bag}.${key}, but app.js ${factoryName} does not pass it`,
        );
      }
    }

    // Check every viewVar.method() call in app.js exists on factory return object
    const factoryOpenIdx = viewCode.indexOf('{', viewCode.indexOf(')', fnMatch.index));
    const factoryBody = extractBraceBlock(viewCode, factoryOpenIdx);
    const lastReturnIdx = factoryBody.lastIndexOf('return {');
    assert.ok(lastReturnIdx >= 0, `${rel} ${factoryName} must return an object literal`);
    const exportedMethods = parseObjectLiteralKeys(
      extractBraceBlock(factoryBody, factoryBody.indexOf('{', lastReturnIdx)),
    );
    const methodCallRegex = new RegExp(`\\b${viewVar}\\.([A-Za-z_$][A-Za-z0-9_$]*)\\s*\\(`, 'g');
    let m;
    while ((m = methodCallRegex.exec(appCode)) !== null) {
      assert.ok(
        exportedMethods.has(m[1]),
        `app.js calls ${viewVar}.${m[1]}(), but ${rel} ${factoryName} does not return ${m[1]}`,
      );
    }
  }

  // 4. Cross-module bare-identifier leak check (catches refactor misses like DEFAULT_QUICK_TAGS / presentEditorSheet / renderNoteHistoryChips)
  const fileCodes = new Map();
  for (const rel of ['app.js', ...allModules]) {
    fileCodes.set(rel, stripJsNonCode(readText(rel)));
  }

  const symbolOwners = new Map();
  const addOwner = (sym, rel) => {
    if (!symbolOwners.has(sym)) symbolOwners.set(sym, new Set());
    symbolOwners.get(sym).add(rel);
  };
  for (const rel of allModules) {
    const code = fileCodes.get(rel);
    for (const m of code.matchAll(/\bfunction\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/g)) {
      addOwner(m[1], rel);
    }
    for (const m of code.matchAll(/\bconst\s+([A-Z][A-Z0-9_]{3,})\s*=/g)) {
      addOwner(m[1], rel);
    }
  }

  const collectLocalBindings = (code) => {
    const bindings = new Set();
    for (const m of code.matchAll(/\bimport\s*\{([^}]*)\}/g)) {
      for (const name of parseDestructuredNames(m[1])) bindings.add(name);
    }
    for (const m of code.matchAll(/\bimport\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\b/g)) {
      bindings.add(m[1]);
    }
    for (const m of code.matchAll(/\bfunction\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(([^)]*)\)/g)) {
      bindings.add(m[1]);
      for (const name of m[2].matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) bindings.add(name[1]);
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
      bindings.add(m[1]);
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s*\{([^}]*)\}/g)) {
      for (const name of parseDestructuredNames(m[1])) bindings.add(name);
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s*\[([^\]]*)\]/g)) {
      for (const name of m[1].matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) bindings.add(name[1]);
    }
    return bindings;
  };

  const leaks = [];
  for (const [rel, code] of fileCodes.entries()) {
    const locals = collectLocalBindings(code);
    for (const m of code.matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
      const ident = m[1];
      const owners = symbolOwners.get(ident);
      if (!owners || owners.has(rel) || locals.has(ident)) continue;
      // Skip property accesses (.ident / ?.ident) and object literal keys (ident:)
      const before = code.slice(Math.max(0, m.index - 2), m.index);
      if (/\.$/.test(before)) continue;
      const after = code.slice(m.index + ident.length, m.index + ident.length + 12);
      if (/^\s*:/.test(after) && !/^\s*::/.test(after)) {
        // Distinguish ternary branch `cond ? ident : other` from object key `ident:`
        const lineBefore = code.slice(code.lastIndexOf('\n', m.index) + 1, m.index);
        if (!lineBefore.includes('?')) continue;
      }
      leaks.push(`${rel} references undeclared "${ident}" (defined in ${Array.from(owners).join(', ')})`);
    }
  }
  assert.deepEqual(
    Array.from(new Set(leaks)),
    [],
    `Cross-module undeclared references detected:\n${Array.from(new Set(leaks)).join('\n')}`,
  );
});

test('Wave 3: dark-mode CSS hygiene, placeholders, missing classes, and z-index layering', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  assert.equal(html.includes('data-quick-date'), false);
  assert.ok(html.includes('id="cal-yesterday-btn"'));
  assert.ok(css.includes('::placeholder'));
  assert.ok(css.includes('.hint-text'));
  assert.ok(css.includes('.danger-link-btn'));
  assert.ok(css.includes('.calc-value.is-pending-replace'));
  assert.equal(css.includes('var(--ease)'), false, 'Undefined var(--ease) must not remain in styles.css');
  assert.equal(
    /@media\s*\(\s*prefers-color-scheme:\s*dark\s*\)/.test(css),
    false,
    'Unreachable @media (prefers-color-scheme: dark) block must be removed',
  );
  const catVisZ = css.match(/\.cat-vis-backdrop\s*\{[^}]*z-index:\s*(\d+)/s);
  const alertZ = css.match(/\.alert-backdrop\s*\{[^}]*z-index:\s*(\d+)/s);
  assert.ok(catVisZ && alertZ, 'Both .cat-vis-backdrop and .alert-backdrop must define z-index');
  assert.ok(
    Number(catVisZ[1]) < Number(alertZ[1]),
    `Expected .cat-vis-backdrop z-index (${catVisZ[1]}) < .alert-backdrop z-index (${alertZ[1]})`,
  );
  assert.equal(
    /html\[data-theme="paper-dark"\]\s+\.tab-badge\b/.test(css),
    false,
    'paper-dark .tab-badge must not be overridden back to --badge-fg white ink',
  );
});

test('Wave 1 (v0.15.7.0): ledger outside-tap shield, touch target spacing, gesture fixes, and updated guide', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  assert.ok(html.includes('id="batch-picker-grab"'));
  assert.ok(html.includes('id="batch-picker-panel"'));
  assert.ok(html.includes('長按明細列進入多選'));
  assert.ok(app.includes('handleOutsideLedgerStart'));
  assert.ok(app.includes('stopImmediatePropagation'));
  assert.ok(app.includes('armOutsideGestureShield'));
  assert.ok(app.includes('batchPickerGrab'));
  assert.equal(app.includes("includes('-92')"), false, 'Stale -92 swipe width check must be removed');
  assert.equal(app.includes('tx-delete-underlay'), false, 'Dead .tx-delete-underlay selector must be removed');
  assert.ok(css.includes('.sheet-nav-right .sheet-nav-btn::after'));
  assert.ok(css.includes('.note-editor-card') && css.includes('max-height: calc(100dvh - var(--safe-top) - 36px)'));
});

test('Wave 2 (v0.15.7.0): static wave power saving, scoped will-change, scroll fades, and focus-visible', () => {
  const css = readText('styles.css');
  assert.equal(css.includes('waveDrift'), false, 'Infinite waveDrift animation must be removed for GPU power safety');
  assert.ok(css.includes(':focus-visible'));
  assert.ok(css.includes('.sheet-cat-grid.has-more-rows'));
  const appStageMatch = css.match(/\.app-stage\s*\{([^}]*)\}/);
  assert.ok(appStageMatch, '.app-stage rule missing');
  assert.equal(
    appStageMatch[1].includes('will-change:'),
    false,
    '.app-stage base rule must not carry permanent will-change: transform',
  );
  const swipeCircleMatch = css.match(/\.tx-swipe-circle\s*\{([^}]*)\}/);
  assert.ok(swipeCircleMatch, '.tx-swipe-circle rule missing');
  assert.equal(
    swipeCircleMatch[1].includes('will-change:'),
    false,
    '.tx-swipe-circle base rule must not carry permanent will-change',
  );
});

test('Wave 3 (v0.15.7.0): SW ignoreSearch, offline-safe manual update, and boot theme key precedence', () => {
  const sw = readText('sw.js');
  const app = readText('app.js');
  const html = readText('index.html');
  assert.ok(sw.includes('ignoreSearch: true'));
  assert.ok(sw.includes('Response.error()'));
  assert.equal(app.includes('reg.unregister()'), false, 'Manual SW update must never unregister SW before replacement installs');
  assert.ok(
    html.indexOf("getItem('sheetflow_prefs')") < html.indexOf("getItem('sheetflow_prefs_v1')"),
    'index.html boot script must read sheetflow_prefs before legacy sheetflow_prefs_v1',
  );
  assert.ok(app.includes("window.addEventListener('storage'"));
});

test('v0.15.7.1: quick templates use drag-to-reorder handle instead of up/down buttons', () => {
  const tplView = readText('src/views/templates-view.js');
  const optics = readText('src/views/optics-and-gestures.js');
  const css = readText('styles.css');
  assert.ok(tplView.includes('quick-tpl-drag-handle'));
  assert.ok(tplView.includes('attachVerticalListReorder'));
  assert.ok(optics.includes('computeDragTargetIndex'));
  assert.equal(tplView.includes('上移範本'), false, 'Legacy up-arrow button must be removed');
  assert.equal(tplView.includes('下移範本'), false, 'Legacy down-arrow button must be removed');
  const handleRule = css.match(/\.quick-tpl-drag-handle\s*\{([^}]*)\}/);
  assert.ok(handleRule, '.quick-tpl-drag-handle CSS rule must exist');
  assert.ok(handleRule[1].includes('touch-action: none'), '.quick-tpl-drag-handle must set touch-action: none');
  assert.ok(css.includes('.quick-tpl-row.is-dragging-item'));
});

test('Wave 2 (P1+P2): gas/Code.gs guards cache race, surrogate pairs, deleteRows, Settings CAS and 50k limit', () => {
  const gs = readText('gas/Code.gs');
  assert.ok(gs.includes('verBefore'), 'GAS scans must snapshot cache version before reading sheet');
  assert.ok(gs.includes('0xD800') && gs.includes('0xDBFF'), 'splitUtf8Chunks_ must avoid splitting surrogate pairs');
  assert.ok(gs.includes('sheet.deleteRows('), 'handleBatchMutations_ must coalesce contiguous deletes via deleteRows');
  assert.ok(gs.includes('SETTINGS_CACHE_VER_KEY'));
  assert.ok(gs.includes('SETTINGS_CONFLICT'));
  assert.ok(gs.includes('SETTINGS_CELL_LIMIT'));
  assert.ok(gs.includes('SETTINGS_MAX_CELL_CHARS'));
});

test('Wave 3 (V1+V4): v0.15.8.0 smoked glass tokens, WebGL badge ink, drag/swipe polish, and conditional fades', () => {
  const css = readText('styles.css');
  const optics = readText('src/views/optics-and-gestures.js');
  const editor = readText('src/views/editor-view.js');
  assert.ok(css.includes('--glass-island-bg: rgba(14, 15, 20, 0.48);'));
  assert.ok(css.includes('--wave-opacity: 0.24;'));
  assert.ok(css.includes('--glass-swipe-active-bg: #1A1C23;'));
  assert.ok(css.includes('--badge-fg: #FFFFFF;'));
  assert.ok(css.includes('html[data-theme="glass-flat"] .k-btn.is-submit.is-long-press'));
  assert.ok(css.includes('.pill-row.has-scroll-right'));
  assert.ok(css.includes('.note-history-chips.has-scroll-bottom'));
  assert.ok(css.includes('.budget-cat-more-btn'));
  assert.ok(css.includes('.catalog-drag-handle::after'));
  assert.equal(optics.includes("ctx.fillStyle = '#FFFFFF';"), false, 'WebGL badge must not hardcode white ink over orange');
  assert.ok(optics.includes('bcs.color'));
  assert.ok(editor.includes('syncScrollFade'));
});

test('v0.15.9.0 (U2+P3+V3+F2): modal markup, responsive CSS, glossary, and ADR 0017 addendum', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const glossary = readText('GLOSSARY.md');
  const adr17 = readText('docs/adr/0017-analytics-custom-date-range.md');

  assert.ok(html.includes('id="tag-settle-modal"'));
  assert.ok(html.includes('id="search-summary-actions"'));
  assert.equal(/<select\b/i.test(html), false);
  assert.ok(css.includes('@media (max-width: 410px)'));
  assert.ok(css.includes('.top-header.is-collapsed .sync-pill.is-synced'));
  assert.ok(css.includes('@media (max-height: 840px)'));
  assert.ok(css.includes('.sheet-body-compact > .sheet-error'));
  assert.ok(css.includes('+ 2px);'));
  assert.ok(css.includes('min-width: min(4.5em, 100%);'));
  assert.ok(css.includes('flex-wrap: wrap;'));
  assert.ok(css.includes('font-size: clamp(11.5px, 3.35vw, 14px);'));
  assert.ok(css.includes('.tag-settle-backdrop'));
  assert.ok(css.includes('z-index: 75;'));
  assert.ok(css.includes('.ios-switch'));
  assert.ok(glossary.includes('Note Tag（備註標籤）'));
  assert.ok(adr17.includes('memoryRemoteMonths'));
});

test('v0.15.10.0 (U4+V2+P4): dock outside #app-stage, adaptive calc key, matte overrides, dynamic shield, batch helpers, and ADR addenda', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  const sw = readText('sw.js');
  const storeSrc = readText('src/store.js');
  const adr12 = readText('docs/adr/0012-editor-grid-ios-calc-and-ledger-migration-delete.md');
  const adr07 = readText('docs/adr/0007-liquid-glass-motion-and-swipe-pager.md');

  // Dock, safe curtain, and batch bar must live outside #app-stage (siblings before #quick-templates-backdrop)
  const stageStart = html.indexOf('<div id="app-stage"');
  const curtainIdx = html.indexOf('<div class="bottom-safe-curtain"');
  const dockIdx = html.indexOf('class="bottom-dock"');
  const batchIdx = html.indexOf('id="batch-action-bar"');
  const tplIdx = html.indexOf('id="quick-templates-backdrop"');
  assert.ok(stageStart > 0 && curtainIdx > stageStart && dockIdx > curtainIdx && batchIdx > dockIdx && tplIdx > batchIdx);
  const between = html.slice(stageStart, curtainIdx);
  const openDivs = (between.match(/<div\b/g) || []).length;
  const closeDivs = (between.match(/<\/div>/g) || []).length;
  assert.equal(openDivs, closeDivs, '#app-stage must close before .bottom-safe-curtain');

  assert.ok(html.includes('id="sheet-quick-date-btn"'));
  assert.equal(html.includes('data-quick-date'), false);
  assert.ok(html.includes('id="calc-triple-zero-btn"'));
  assert.ok(html.includes('data-k="000"'));

  assert.ok(css.includes('#app-stage.is-sheet-open ~ .bottom-dock'));
  assert.ok(css.includes('.cat-vis-panel.lg-glass::before'));
  assert.ok(css.includes('html[data-theme="paper-dark"] .glass-pill:not(.sync-pill):not(.ledger-popover):not(.sheet-ledger-menu)'));
  assert.ok(css.includes('.search-load-more-btn'));

  assert.ok(app.includes('cancelRollAnimations'));
  assert.ok(app.includes('makeStageDepthInterpolator'));
  assert.ok(app.includes('syncOutsideLedgerShield'));
  assert.ok(storeSrc.includes('queueBatchEdits'));
  assert.ok(storeSrc.includes('queueBatchDeletes'));
  assert.ok(adr12.includes('v0.15.10.0'));
  assert.ok(adr07.includes('v0.15.10.0'));
});

test('v0.16.0.0 (F1+F3+P5a): shortcuts, deep-link, installment modal, recurring convert, SW update dot, and storage guards', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  const syncCoord = readText('src/sync-coordinator.js');
  const storeSrc = readText('src/store.js');
  const manifest = JSON.parse(readText('manifest.json'));
  const glossary = readText('GLOSSARY.md');
  const adr16 = readText('docs/adr/0016-recurring-transactions.md');
  const adr19 = readText('docs/adr/0019-shortcuts-deeplink-and-installment-expansion.md');

  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length === 3);
  for (const s of manifest.shortcuts) {
    assert.ok(typeof s.url === 'string' && s.url.startsWith('./?action='));
    assert.ok(s.icons?.[0]?.src === './icons/icon-192.png');
  }

  assert.ok(glossary.includes('Installment Expansion（分期展開）'));
  assert.ok(adr16.includes('v0.16.0.0'));
  assert.ok(adr19.includes('URL Deep-Link'));

  assert.ok(html.includes('id="settings-update-dot"'));
  assert.ok(html.includes('id="installment-modal"'));
  assert.ok(html.includes('id="edit-installment-btn"'));
  assert.ok(html.includes('id="edit-to-recurring-btn"'));
  assert.ok(html.includes('id="copy-shortcut-url-btn"'));
  assert.equal(/<select\b/i.test(html), false);
  assert.equal(html.includes('id="sw-update-banner"'), false);
  assert.equal(css.includes('.sw-update-banner'), false);

  assert.ok(readText('src/sync.js').includes('navigator.locks'));
  assert.ok(app.includes('openQuickAddFromParams'));
  assert.ok(storeSrc.includes('addTransactionsBatch'));
  assert.ok(storeSrc.includes('persistJson'));
});

test('v0.16.1.0 (P5b): modular coordinator/views, shared drag reorder, converged domain helpers, and ADR-0020', () => {
  const app = readText('app.js');
  const sw = readText('sw.js');
  const settingsView = readText('src/views/settings-view.js');
  const templatesView = readText('src/views/templates-view.js');
  const tagsSrc = readText('src/tags-and-templates.js');
  const analyticsSrc = readText('src/analytics.js');
  const adr20 = readText('docs/adr/0020-zero-build-view-and-coordinator-boundaries.md');

  for (const mod of [
    './src/sync-coordinator.js',
    './src/views/ledger-view.js',
    './src/views/queue-view.js',
    './src/views/templates-view.js',
    './src/views/modals-view.js',
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, mod.slice(2))), `Missing module ${mod}`);
    assert.ok(sw.includes(mod), `sw.js must precache ${mod}`);
  }

  assert.ok(settingsView.includes('attachVerticalListReorder'));
  assert.ok(templatesView.includes('attachVerticalListReorder'));

  for (const forbidden of [
    'formatLocalDateFallback',
    'normalizeLedgerNameFallback',
    'TX_TYPE_REF',
    'SYNC_STATUS_REF',
    'MASKED_AMOUNT_REF',
  ]) {
    assert.equal(tagsSrc.includes(forbidden), false, `tags-and-templates.js must not contain ${forbidden}`);
    assert.equal(analyticsSrc.includes(forbidden), false, `analytics.js must not contain ${forbidden}`);
  }

  const lineCount = app.split('\n').length;
  assert.ok(lineCount < 4550, `Expected app.js < 4550 lines, got ${lineCount}`);

  assert.ok(adr20.includes('attachVerticalListReorder'));
  assert.ok(adr20.includes('createSyncCoordinator'));
});

test('v0.16.2.0 (Apple Pay auto-record): GAS auto-ID/date/amount/category, Settings JSON template card, and ADR-0019 addendum', () => {
  const html = readText('index.html');
  const gs = readText('gas/Code.gs');
  const adr19 = readText('docs/adr/0019-shortcuts-deeplink-and-installment-expansion.md');

  assert.ok(html.includes('id="shortcut-json-preview"'));
  assert.ok(html.includes('id="copy-shortcut-json-btn"'));
  assert.ok(gs.includes('generateAutoTransactionId_'));
  assert.ok(gs.includes('normalizeTransactionDate_'));
  assert.ok(gs.includes('buildRecentMerchantCategoryIndex_'));
  assert.ok(gs.includes('resolveAutoCategoryForMerchant_'));
  assert.ok(gs.includes('#待分類'));
  assert.ok(adr19.includes('v0.16.2.0'));
});

test('v0.16.3.0 (P1+P2+U1+U2): SWR txVer pull, GAS cache/dedupe/INVALID_AMOUNT, #待分類 triage, and iOS 錢包/數量 copy', () => {
  const html = readText('index.html');
  const app = readText('app.js');
  const sw = readText('sw.js');
  const gs = readText('gas/Code.gs');
  const syncSrc = readText('src/sync.js');
  const coordSrc = readText('src/sync-coordinator.js');
  const ledgerSrc = readText('src/views/ledger-view.js');
  const editorSrc = readText('src/views/editor-view.js');
  const adr19 = readText('docs/adr/0019-shortcuts-deeplink-and-installment-expansion.md');

  assert.ok(gs.includes("action === 'version'"));
  assert.ok(gs.includes('getCachedMerchantCategoryIndex_'));
  assert.ok(gs.includes('AUTO_RECORD_DEDUPE_TTL_SECONDS'));
  assert.ok(gs.includes('INVALID_AMOUNT'));

  assert.ok(syncSrc.includes('fetchRemoteVersion'));
  assert.ok(coordSrc.includes('maybePullLatestMonth'));
  assert.ok(ledgerSrc.includes('is-triage'));
  assert.ok(ledgerSrc.includes('#待分類'));
  assert.ok(editorSrc.includes('editCategoryExplicitlySelected'));
  assert.ok(app.includes('並移除 #待分類'));

  assert.ok(html.includes('錢包'));
  assert.ok(html.includes('[數量]'));
  assert.ok(adr19.includes('v0.16.3.0'));
});

test('v0.16.7.0 (P1+U1+V1+U2+F1+F2): persistent lastSeenTxVer, pinned #待分類 triage chip, filter status bar CSV export, and analytics Top 5 single transactions', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  const sw = readText('sw.js');
  const storeSrc = readText('src/store.js');
  const coordSrc = readText('src/sync-coordinator.js');
  const ledgerSrc = readText('src/views/ledger-view.js');
  const analyticsSrc = readText('src/analytics.js');
  const analyticsViewSrc = readText('src/views/analytics-view.js');
  const glossary = readText('GLOSSARY.md');
  const adr05 = readText('docs/adr/0005-offline-first-mutation-queue.md');

  assert.ok(app.includes("export const APP_VERSION = '0.16.7.0';"));
  assert.ok(sw.includes("const APP_VERSION = '0.16.7.0';"));
  assert.ok(html.includes('SheetFlow v0.16.7.0'));

  assert.ok(storeSrc.includes('getLastSeenTxVer'));
  assert.ok(storeSrc.includes('setLastSeenTxVer'));
  assert.ok(coordSrc.includes('hasTargetCached'));
  assert.ok(coordSrc.includes('persistLastSeenTxVer'));

  assert.ok(html.includes('id="ledger-quick-filter-status"'));
  assert.ok(html.includes('id="analytics-top-tx-card"'));
  assert.ok(css.includes('.ledger-filter-chip.is-triage'));
  assert.ok(css.includes('.ledger-quick-filter-status'));
  assert.ok(css.includes('.analytics-top-tx-sub'));

  assert.ok(ledgerSrc.includes('onExportFilteredCsv'));
  assert.ok(ledgerSrc.includes('ledgerQuickFilterStatus'));
  assert.ok(app.includes('ledgerQuickFilterStatus'));
  assert.ok(app.includes('analyticsTopTxCard'));
  assert.ok(analyticsSrc.includes('topTransactions'));
  assert.ok(analyticsViewSrc.includes('renderAnalyticsTopTransactions'));

  assert.ok(adr05.includes('v0.16.7.0'));
  assert.ok(glossary.includes('匯出 CSV'));
});

test('v0.16.4.0 (V1+V2+V4+F3+U4+P4+P5): paper-dark 4-tier elevation, note-bar 36px, quick filter bar, search auto-blur, cache & cross-tab lock', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  const sw = readText('sw.js');
  const storeSrc = readText('src/store.js');
  const syncSrc = readText('src/sync.js');
  const coordSrc = readText('src/sync-coordinator.js');
  const ledgerSrc = readText('src/views/ledger-view.js');
  const searchSrc = readText('src/views/search-view.js');
  const glossary = readText('GLOSSARY.md');
  const adr05 = readText('docs/adr/0005-offline-first-mutation-queue.md');

  assert.ok(css.includes('--bg-sheet: #25282D;'));
  assert.ok(css.includes('--bg-elevated: #2F333A;'));
  assert.ok(css.includes('inset: -4px -2px;'));
  assert.ok(css.includes('.ledger-quick-filter-bar'));
  assert.ok(css.includes('.ledger-filter-chip.is-active'));
  assert.ok(css.includes('.tag-settle-grid-2 input[type="date"]'));
  assert.ok(css.includes('.ledger-filter-chip:disabled'));

  assert.ok(html.includes('id="ledger-quick-filter-bar"'));
  assert.ok(ledgerSrc.includes('renderQuickFilterBar'));
  assert.ok(searchSrc.includes('blurSearchInput'));
  assert.ok(storeSrc.includes('readRemoteCacheRef'));
  assert.ok(storeSrc.includes('invalidateMemoryCache'));
  assert.ok(syncSrc.includes('lockedByOtherTab'));
  assert.ok(coordSrc.includes('result.lockedByOtherTab'));
  assert.ok(app.includes('store.invalidateMemoryCache'));
  assert.ok(glossary.includes('Ledger Quick Filter（明細頁快速篩選）'));
  assert.ok(adr05.includes('v0.16.4.0'));
});

test('v0.16.4.1: Analytics smoothness (renderDrilldownOnly, KPI memo, header collapse memo, segmented blur removal, cloneNode)', () => {
  const css = readText('styles.css');
  const app = readText('app.js');
  const analyticsSrc = readText('src/views/analytics-view.js');
  const ledgerSrc = readText('src/views/ledger-view.js');

  assert.ok(analyticsSrc.includes('renderDrilldownOnly'));
  assert.ok(analyticsSrc.includes('lastKpiSig'));
  assert.ok(app.includes('lastHeaderCollapseKey'));
  assert.ok(app.includes('getAnalyticsView().renderDrilldownOnly()'));
  assert.ok(css.includes('#view-analytics .segmented'));
  assert.ok(css.includes('contain: layout style;'));
  assert.ok(ledgerSrc.includes('cloneNode(true)'));
});

test('v0.16.4.2: anti-accidental pager swipe lock, smoothed velocity, and horizontal strip exclusions', () => {
  const app = readText('app.js');
  const gestures = readText('src/gestures-and-motion.js');

  assert.ok(app.includes('.ledger-quick-filter-bar, .analytics-preset-row, .pill-row'));
  assert.ok(app.includes('absDx < 22 || absDx <= absDy * 1.8'));
  assert.ok(gestures.includes('absDx >= 40 && velocityX <= -0.55'));
});

test('v0.16.5.0 (U3+V3+F2+F1): multi-ledger quick date, glass-flat templates scrim/border, AA split modal, and upcoming bills Safe-to-Spend', () => {
  const html = readText('index.html');
  const css = readText('styles.css');
  const app = readText('app.js');
  const sw = readText('sw.js');
  const editorSrc = readText('src/views/editor-view.js');
  const modalsSrc = readText('src/views/modals-view.js');
  const budgetSrc = readText('src/views/budget-view.js');
  const glossary = readText('GLOSSARY.md');

  // U3 & V3
  assert.ok(editorSrc.includes("isToday ? '昨天' : '今天'"));
  assert.ok(css.includes('html[data-theme="glass-flat"] .quick-templates-backdrop'));
  assert.equal(css.includes('html[data-theme="glass-flat"] .quick-templates-popover.lg-glass {'), false);

  // F2
  assert.ok(html.includes('id="edit-split-btn"'));
  assert.ok(html.includes('id="split-modal"'));
  assert.ok(modalsSrc.includes('computeSplitCalculation'));
  assert.ok(modalsSrc.includes('openSplitModal'));

  // F1
  assert.ok(budgetSrc.includes('computeUpcomingRecurringSummary'));
  assert.ok(budgetSrc.includes('computeSafeToSpend'));
  assert.ok(css.includes('.budget-upcoming-box'));
  assert.ok(glossary.includes('Safe-to-Spend（安全可動用餘額）'));
});

test('v0.16.6.0 (P3): GAS per-period cache versions and contiguous row batch updates', () => {
  const gs = readText('gas/Code.gs');

  assert.ok(gs.includes('TX_GLOBAL_EPOCH_KEY'));
  assert.ok(gs.includes('getPeriodCacheVersion_'));
  assert.ok(gs.includes('extractAffectedPeriods_'));
  assert.ok(gs.includes('applyContiguousRowUpdates_'));
});










