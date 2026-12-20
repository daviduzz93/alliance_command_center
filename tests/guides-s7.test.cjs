'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.resolve(__dirname, '../site');
const LANGS = ['it', 'en', 'fr', 'es', 'de'];

test('All 35 season guide JSON files (S1-S7 x 5 languages) have 11 valid cards and cross-language section parity', () => {
  for (let s = 1; s <= 7; s++) {
    let expectedSections = null;
    for (const lang of LANGS) {
      const file = path.join(SITE_DIR, 'guides', `s${s}-${lang}.json`);
      assert.ok(fs.existsSync(file), `Missing ${file}`);
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      assert.equal(Array.isArray(data), true, `s${s}-${lang}.json must be an array`);
      assert.equal(data.length, 11, `s${s}-${lang}.json must have 11 cards`);

      const perCardCounts = [];
      for (const [idx, item] of data.entries()) {
        assert.equal(typeof item.label, 'string', `s${s}-${lang}[${idx}].label`);
        assert.ok(item.label.trim().length > 0, `s${s}-${lang}[${idx}].label non-empty`);
        assert.equal(typeof item.title, 'string', `s${s}-${lang}[${idx}].title`);
        assert.ok(item.title.trim().length > 0, `s${s}-${lang}[${idx}].title non-empty`);
        assert.ok(Array.isArray(item.sections) && item.sections.length > 0, `s${s}-${lang}[${idx}].sections non-empty`);
        perCardCounts.push(item.sections.length);
        for (const sec of item.sections) {
          assert.equal(typeof sec.title, 'string');
          assert.ok(Array.isArray(sec.content) && sec.content.length > 0, `s${s}-${lang}[${idx}] section content`);
          for (const part of sec.content) {
            const ok = (typeof part.text === 'string' && part.text.trim().length > 0)
              || (typeof part.tip === 'string' && part.tip.trim().length > 0)
              || (Array.isArray(part.bullets) && part.bullets.length > 0 && part.bullets.every(b => typeof b === 'string' && b.trim().length > 0));
            assert.ok(ok, `s${s}-${lang}[${idx}] invalid content block: ${JSON.stringify(part)}`);
          }
        }
      }
      if (expectedSections === null) expectedSections = perCardCounts;
      else assert.deepEqual(perCardCounts, expectedSections, `S${s} section count mismatch for ${lang}`);
    }
  }
});

test('acc-guides.js auto-selects Season 7, renders sections (paragraphs/bullets/tips), and searches across them', async () => {
  const src = fs.readFileSync(path.join(SITE_DIR, 'acc-guides.js'), 'utf8');
  const s7It = JSON.parse(fs.readFileSync(path.join(SITE_DIR, 'guides', 's7-it.json'), 'utf8'));
  const list = {innerHTML:'', querySelectorAll:()=>[]};
  const tabs = {};
  const root = {
    dataset: {},
    innerHTML: '',
    querySelector: sel => sel === ".g-list" ? list : sel === ".g-tabs" ? tabs : ({ addEventListener() {}, focus() {}, setSelectionRange() {} }),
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
    fetch: async () => ({ ok: true, status: 200, json: async () => s7It }),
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
  // Wait a microtask for fetch().then().finally() to render sections
  await new Promise(r => setTimeout(r, 10));

  assert.equal(sandbox.window.ACCGuides._test.S.season, 7);
  assert.equal(sandbox.window.ACCGuides._test.S.source, 'registry');
  assert.match(list.innerHTML, /S7 · Ritorno al Regno Dorato/);
  assert.match(list.innerHTML, /data-season="0"/);
  assert.match(list.innerHTML, /Polvere d&#39;Oro/);
  assert.match(list.innerHTML, /<ul><li>/);

  const guides = sandbox.window.ACCGuides;
  const state = guides._test.S;
  const old = {server_number:3,current_season:7,verified_at:new Date(Date.now()-96*3600000).toISOString(),source_url:'https://example.org'};
  for(const override of [{server_number:4},{current_season:8},{verified_at:null},{source_url:null},{verified_at:new Date(Date.now()+3600000).toISOString()}]){
    sandbox.window.ACCServerData.fetchServer=async()=>({...old,...override});
    await guides.setContext({serverNumber:3,client:{}});
    assert.equal(state.season,null);
  }
  sandbox.window.ACCServerData.fetchServer=async()=>old;
  await guides.setContext({serverNumber:3,client:{}});
  assert.equal(state.source,'last-known');
  assert.match(list.innerHTML,/S7 · Ritorno/);
  assert.match(list.innerHTML,/Ultima verifica del server/);
  const pending=guides.setContext({serverNumber:3,client:{}});
  state.manual=true;
  state.season=2;
  await pending;
  assert.equal(state.season,2);
  assert.doesNotMatch(list.innerHTML,/Ultima verifica del server/);
  await guides.setContext({serverNumber:3,client:{}});
  // Search filtering inside sections
  sandbox.window.ACCGuides._test.S.q = 'mummie';
  sandbox.window.ACCGuides.refresh();
  await new Promise(r => setTimeout(r, 10));
  assert.match(list.innerHTML, /Esercito di Mummie/);
  assert.doesNotMatch(list.innerHTML, /season-7-10/);
});
