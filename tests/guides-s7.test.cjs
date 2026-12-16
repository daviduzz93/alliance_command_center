'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.resolve(__dirname, '../site');
const LANGS = ['it', 'en', 'fr', 'es', 'de'];

test('Season 7 guide JSON files exist and match the 11-card schema in all 5 languages', () => {
  for (const lang of LANGS) {
    const file = path.join(SITE_DIR, 'guides', `s7-${lang}.json`);
    assert.ok(fs.existsSync(file), `Missing ${file}`);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(Array.isArray(data), true, `s7-${lang}.json must be an array`);
    assert.equal(data.length, 11, `s7-${lang}.json must have 11 entries (pre, W1..W8, celebration, tips)`);
    for (const [idx, item] of data.entries()) {
      assert.equal(typeof item.label, 'string', `s7-${lang}[${idx}].label`);
      assert.ok(item.label.trim().length > 0, `s7-${lang}[${idx}].label non-empty`);
      assert.equal(typeof item.title, 'string', `s7-${lang}[${idx}].title`);
      assert.ok(item.title.trim().length > 0, `s7-${lang}[${idx}].title non-empty`);
      assert.ok(Array.isArray(item.quick) && item.quick.length === 3, `s7-${lang}[${idx}].quick has 3 bullets`);
      assert.ok(Array.isArray(item.parts) && item.parts.length >= 2, `s7-${lang}[${idx}].parts has sections`);
      for (const part of item.parts) {
        assert.ok(Array.isArray(part) && part.length === 3 && part[0].trim() && part[1].trim(),
          `s7-${lang}[${idx}] part must be [title, body, tip]`);
      }
    }
  }
});

test('acc-guides.js renders S7 button and auto-selects Season 7 for verified registry rows', async () => {
  const src = fs.readFileSync(path.join(SITE_DIR, 'acc-guides.js'), 'utf8');
  const root = {
    innerHTML: '',
    querySelector: () => ({ addEventListener() {}, focus() {}, setSelectionRange() {} }),
    querySelectorAll: () => [],
  };
  const sandbox = {
    window: {},
    document: {
      documentElement: { lang: 'it' },
      baseURI: 'https://acc-test.pages.dev/',
      currentScript: { src: 'https://acc-test.pages.dev/acc-guides.js' },
      activeElement: null,
      getElementById: id => (id === 'acc-guides-root' ? root : null),
      addEventListener: () => {},
      querySelector: () => null,
    },
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    fetch: () => new Promise(() => {}),
  };
  sandbox.window.ACCServerData = {
    fetchServer: async (_client, serverNumber) => ({
      server_number: serverNumber,
      current_season: 7,
      source_url: 'https://cpt-hedge.com/servers',
      verified_at: new Date().toISOString(),
    }),
  };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);

  await sandbox.window.ACCGuides.setContext({ serverNumber: 3, client: {} });
  assert.equal(sandbox.window.ACCGuides._test.S.season, 7);
  assert.equal(sandbox.window.ACCGuides._test.S.source, 'registry');
  assert.match(root.innerHTML, /data-season="7"[^>]*>S7<\/button>/);
  assert.match(root.innerHTML, /Ritorno al Regno Dorato/);
});
