const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.join(__dirname, '..', 'site');
const LANGS = ['it', 'en', 'fr', 'es', 'de'];
const SEASONS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'];

function loadI18nDict() {
  const ctx = { window: {}, document: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'app-i18n.js'), 'utf8'), ctx);
  return ctx.ACC_APP_DICT;
}

function loadGuidesRuntime({ lang = 'es', fetchImpl } = {}) {
  const searchInput = { value: '', selectionStart: 0, addEventListener() {}, focus() {}, setSelectionRange() {} };
  const list = {innerHTML:'', querySelectorAll:()=>[]};
  const tabs = {};
  const rootEl = {
    dataset: {},
    innerHTML: '',
    querySelector: sel => sel === ".g-list" ? list : sel === ".g-tabs" ? tabs : (sel === '#acc-guide-search' ? searchInput : null),
    querySelectorAll: () => []
  };
  const listeners = {};
  const doc = {
    documentElement: { lang },
    baseURI: 'https://acc-test.pages.dev/',
    currentScript: { src: 'https://acc-test.pages.dev/acc-guides.js' },
    activeElement: null,
    getElementById: id => (id === 'acc-guides-root' ? rootEl : null),
    querySelector: () => null,
    addEventListener: (ev, fn) => { listeners[ev] = fn; }
  };
  const ctx = {
    window: {},
    document: doc,
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    fetch: fetchImpl || (() => Promise.reject(new Error('unexpected fetch')))
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'acc-guides.js'), 'utf8'), ctx);
  return { ACCGuides: ctx.window.ACCGuides, rootEl, doc, list };
}

test('app-i18n.js has identical non-empty keysets across all 5 languages and covers index.html data-t', () => {
  const dict = loadI18nDict();
  assert.deepEqual(Object.keys(dict).sort(), [...LANGS].sort());

  const baseKeys = Object.keys(dict.it).sort();
  assert.ok(baseKeys.length >= 320, 'Expected consolidated dictionary with >=320 keys');

  for (const l of LANGS) {
    assert.deepEqual(Object.keys(dict[l]).sort(), baseKeys, `Key mismatch for ${l}`);
    for (const k of baseKeys) {
      assert.equal(typeof dict[l][k], 'string', `${l}.${k} must be a string`);
      assert.ok(dict[l][k].trim().length > 0, `${l}.${k} must not be empty`);
    }
  }

  // Regression: account-security-desc must describe both email and password, and fr save-password must be complete.
  assert.match(dict.it['account-security-desc'], /email/i);
  assert.match(dict.en['account-security-desc'], /email/i);
  assert.match(dict.fr['account-security-desc'], /e-mail/i);
  assert.match(dict.es['account-security-desc'], /correo/i);
  assert.match(dict.de['account-security-desc'], /E-Mail/i);
  assert.equal(dict.fr['save-password'], 'Enregistrer le mot de passe');

  const html = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
  const dataTKeys = [...new Set([...html.matchAll(/data-t="([^"]+)"/g)].map(m => m[1]))];
  assert.ok(dataTKeys.length > 100);
  for (const k of dataTKeys) {
    for (const l of LANGS) {
      assert.ok(Object.prototype.hasOwnProperty.call(dict[l], k), `Missing index.html data-t="${k}" in ${l}`);
    }
  }
});

test('S1-S7 seasonal guides are structurally consistent, non-empty, and localized across all 5 languages', () => {
  for (const s of SEASONS) {
    const byLang = {};
    for (const l of LANGS) {
      const p = path.join(SITE_DIR, 'guides', `${s}-${l}.json`);
      assert.ok(fs.existsSync(p), `Missing ${p}`);
      byLang[l] = JSON.parse(fs.readFileSync(p, 'utf8'));
      assert.equal(Array.isArray(byLang[l]), true, `${s}-${l} must be an array`);
      assert.equal(byLang[l].length, 11, `${s}-${l} must have 11 weekly/section cards`);
    }

    const ref = byLang.it;
    for (const l of LANGS) {
      for (let i = 0; i < ref.length; i++) {
        const item = byLang[l][i];
        const itItem = ref[i];
        assert.deepEqual(Object.keys(item).sort(), ['label', 'sections', 'title'], `${s}-${l}[${i}] keys`);
        assert.ok(typeof item.label === 'string' && item.label.trim().length > 0);
        assert.ok(typeof item.title === 'string' && item.title.trim().length > 0);
        assert.ok(Array.isArray(item.sections) && item.sections.length > 0, `${s}-${l}[${i}] sections non-empty`);
        assert.equal(item.sections.length, itItem.sections.length, `${s}-${l}[${i}] sections length`);
        if (l !== 'it' && itItem.title.length > 12) {
          assert.notEqual(item.title, itItem.title, `${s}-${l}[${i}] title appears untranslated`);
        }
      }
    }
  }
});

test('Editorial guides (game, events, spend-profiles) validate in all 5 languages', () => {
  const { ACCGuides } = loadGuidesRuntime();
  const map = [
    ['game', 'game'],
    ['events', 'events'],
    ['spend', 'spend-profiles']
  ];
  for (const [kind, filePrefix] of map) {
    for (const l of LANGS) {
      const p = path.join(SITE_DIR, 'guides', 'editorial', `${filePrefix}-${l}.json`);
      assert.ok(fs.existsSync(p), `Missing editorial guide ${p}`);
      const data = JSON.parse(fs.readFileSync(p, 'utf8'));
      assert.equal(
        ACCGuides._test.validateEditorial(data, kind),
        true,
        `Editorial validation failed for ${filePrefix}-${l}.json`
      );
    }
  }
});

test('S1-S6 guide search matches accent-insensitively across multiple words and seasonFetch attaches AbortSignal', async () => {
  let seenSignal = null;
  const s1Es = JSON.parse(fs.readFileSync(path.join(SITE_DIR, 'guides', 's1-es.json'), 'utf8'));
  const { ACCGuides, list } = loadGuidesRuntime({
    lang: 'es',
    fetchImpl: (url, opts) => {
      seenSignal = opts?.signal || null;
      return Promise.resolve({ ok: true, json: () => Promise.resolve(s1Es) });
    }
  });

  ACCGuides._test.S.tab = 'seasons';
  ACCGuides._test.S.season = 1;
  ACCGuides._test.S.q = 'carmesi preparate';
  ACCGuides.open();
  await new Promise(r => setTimeout(r, 15));

  assert.ok(seenSignal && typeof seenSignal.aborted === 'boolean', 'seasonFetch must pass an AbortController signal');
  assert.match(list.innerHTML, /data-guide-id="season-1-/, 'Accent-stripped multi-word search should match Spanish S1 guide');
});

test('site/ contains no non-runtime files and site/_headers enforces HTTP security headers and CSP', () => {
  const forbiddenExt = new Set(['.md', '.sql', '.py', '.cjs', '.txt']);
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        assert.notEqual(entry.name, 'tests', 'site/tests must not be published');
        assert.notEqual(entry.name, 'docs', 'site/docs must not be published');
        walk(full);
      } else {
        assert.ok(!forbiddenExt.has(path.extname(entry.name).toLowerCase()), `Non-runtime file in site/: ${full}`);
      }
    }
  };
  walk(SITE_DIR);

  const headers = fs.readFileSync(path.join(SITE_DIR, '_headers'), 'utf8');
  for (const required of [
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'X-Frame-Options: DENY',
    'Permissions-Policy:',
    'Content-Security-Policy:',
    "frame-ancestors 'none'",
    "object-src 'none'",
    'https://*.supabase.co',
    'wss://*.supabase.co',
    '/assets/*',
    '/*.png'
  ]) {
    assert.ok(headers.includes(required), `Missing required security/cache header directive: ${required}`);
  }
  const scriptSrcMatch = headers.match(/script-src\s+([^;]+)/);
  assert.ok(scriptSrcMatch, 'CSP must define script-src');
  assert.doesNotMatch(scriptSrcMatch[1], /'unsafe-inline'/, 'CSP script-src must not allow unsafe-inline');
  assert.doesNotMatch(headers, /esm\.sh/, 'esm.sh should not be needed after PaddleOCR CDN unification');

  const html = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, 'index.html must not contain inline <script> blocks');
  assert.doesNotMatch(html, /\son(?:click|change|input|submit|error|load)\s*=/i, 'index.html must not contain inline event handlers');

  const trainsSrc = fs.readFileSync(path.join(SITE_DIR, 'acc-trains.js'), 'utf8');
  const visionSrc = fs.readFileSync(path.join(SITE_DIR, 'acc-vision-import.js'), 'utf8');
  const paddleUrl = 'https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm';
  assert.ok(trainsSrc.includes(paddleUrl), 'acc-trains.js must use jsDelivr PaddleOCR CDN');
  assert.ok(visionSrc.includes(paddleUrl), 'acc-vision-import.js must use jsDelivr PaddleOCR CDN');
  assert.doesNotMatch(trainsSrc, /esm\.sh/, 'acc-trains.js must not reference esm.sh');
});

test('acc-boot.js binds auth logo fallback cleanly without inline onerror', () => {
  let sourceRemoved = false;
  let errorHandler = null;
  const sourceEl = { tagName: 'SOURCE', remove() { sourceRemoved = true; logoEl.previousElementSibling = null; } };
  const logoEl = {
    dataset: {},
    src: 'assets/last-war-logo.png',
    alt: 'Last War',
    complete: false,
    naturalWidth: 0,
    previousElementSibling: sourceEl,
    addEventListener(ev, fn) { if (ev === 'error') errorHandler = fn; },
    removeEventListener(ev, fn) { if (ev === 'error' && errorHandler === fn) errorHandler = null; }
  };
  const appended = [];
  const doc = {
    readyState: 'complete',
    head: { append(el) { appended.push(el); el.onload?.(); } },
    createElement: () => ({}),
    querySelector: sel => (sel === 'img.auth-game-logo' ? logoEl : null),
    addEventListener() {}
  };
  const ctx = { window: {}, document: doc, setTimeout: () => 1, clearTimeout() {}, supabase: { createClient: () => ({}) } };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'acc-boot.js'), 'utf8'), ctx);

  assert.equal(typeof errorHandler, 'function', 'acc-boot.js must bind error listener to auth logo');
  errorHandler();
  assert.equal(sourceRemoved, true, 'First error removes <source> so PNG fallback can load');
  assert.equal(logoEl.src, 'assets/last-war-logo.png');
  errorHandler();
  assert.equal(logoEl.src, 'acc-icon-512.png', 'Second error falls back to acc-icon-512.png');
  assert.equal(logoEl.alt, 'Alliance Command Center');
  assert.equal(errorHandler, null, 'Fallback removes error listener after terminal fallback');
});

test('VS victory condition and Desert Storm section headings in every language',()=>{
  for(const lang of LANGS){
    const events=JSON.parse(fs.readFileSync(path.join(SITE_DIR,'guides','editorial','events-'+lang+'.json'),'utf8'));
    const vs=events.find(g=>g.id==='vs').sections[0].content[0].text;
    assert.match(vs,/7 (punti|points|puntos|Punkte)/);
    assert.doesNotMatch(vs,/\. 7 | \. /);
    const desert=events.find(g=>g.id==='desert').sections;
    assert.notEqual(desert[1].title,desert[2].title);
  }
});

test('Global search keeps multi-word input and retries only unavailable guides', async () => {
  let failed = false;
  const calls = [];
  const { ACCGuides, list, rootEl } = loadGuidesRuntime({
    lang: 'it',
    fetchImpl: async url => {
      calls.push(url.pathname);
      if (!failed && url.pathname.endsWith('/events-it.json')) {
        failed = true;
        throw Error('offline');
      }
      return {ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(SITE_DIR, url.pathname), 'utf8'))};
    }
  });
  ACCGuides.open();
  const field = rootEl.querySelector('#acc-guide-search');
  field.value = 'corsa ';
  field.oninput();
  assert.equal(ACCGuides._test.S.q, 'corsa ');
  field.value += 'alle armi';
  field.oninput();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(list.innerHTML, /g-retry/);
  assert.equal(calls.length, 10);
  rootEl.onclick({target:{closest:()=>({dataset:{}, classList:{contains:c=>c==='g-retry'}})}});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, 11);
  assert.match(list.innerHTML, /data-guide-id="arms"/);
  assert.doesNotMatch(list.innerHTML, /g-retry/);
  assert.equal(ACCGuides._test.S.q, 'corsa alle armi');
});
