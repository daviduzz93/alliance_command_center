'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.resolve(__dirname, '../site');

function makeNode(tag = 'div', id = '') {
  const listeners = new Map();
  const classes = new Set();
  const el = {
    tagName: String(tag).toUpperCase(),
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    src: '',
    alt: '',
    type: '',
    disabled: false,
    hidden: false,
    dataset: {},
    children: [],
    className: '',
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (x, force) => {
        if (force === undefined) { if (classes.has(x)) classes.delete(x); else classes.add(x); }
        else if (force) classes.add(x); else classes.delete(x);
      },
      contains: x => classes.has(x),
    },
    setAttribute: (k, v) => { el[k] = v; },
    append: (...nodes) => { el.children.push(...nodes); },
    replaceChildren: (...nodes) => { el.children = [...nodes]; el.innerHTML = ''; },
    addEventListener: (ev, fn) => { listeners.set(ev, fn); },
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  return el;
}

test('Emblem upload and rendering block SVG/XSS payloads and preserve valid PNG/JPEG/WebP', () => {
  const html = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /id="emblem-file"[^>]*svg|accept="[^"]*svg[^"]*"[^>]*id="emblem-file"/i,
    'emblem-file input must not advertise image/svg+xml');

  const appSrc = fs.readFileSync(path.join(SITE_DIR, 'app.js'), 'utf8');
  const start = appSrc.indexOf('function emblemKey()');
  const end = appSrc.indexOf('function updateUserLabel()');
  assert.ok(start > 0 && end > start);
  const snippet = appSrc.slice(start, end);

  const alerts = [];
  const storage = new Map();
  const emblemEl = makeNode('span', 'alliance-emblem');
  const previewEl = makeNode('span', 'emblem-preview');
  const fileEl = makeNode('input', 'emblem-file');
  const saveBtn = makeNode('button', 'save-emblem');
  const removeBtn = makeNode('button', 'remove-emblem');
  const els = new Map([
    ['alliance-emblem', emblemEl],
    ['emblem-preview', previewEl],
    ['emblem-file', fileEl],
    ['save-emblem', saveBtn],
    ['remove-emblem', removeBtn],
  ]);

  let lastReader = null;
  class MockFileReader {
    readAsDataURL(f) {
      lastReader = this;
      this.result = f._dataUrl;
      if (this.onload) this.onload();
    }
  }

  const ctx = {
    alliance: { id: 'a-1' },
    $: id => els.get(id) || null,
    t: k => k,
    alert: msg => alerts.push(msg),
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
    },
    FileReader: MockFileReader,
    document: { createElement: tag => makeNode(tag) },
    Set, RegExp, String,
  };
  vm.runInNewContext(snippet + '\nthis.__out = { applyEmblem, loadEmblem, setupEmblem };', ctx);
  const { applyEmblem, setupEmblem } = ctx.__out;

  // 1. Manipulated localStorage string must fall back to default SVG, never inject innerHTML
  applyEmblem('"><script>alert(1)</script>');
  assert.equal(emblemEl.children.length, 0);
  assert.match(emblemEl.innerHTML, /^<svg /);

  // 2. SVG data URL must be rejected
  applyEmblem('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');
  assert.equal(emblemEl.children.length, 0);

  // 3. Valid PNG data URL renders via DOM <img> element, not raw innerHTML
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';
  applyEmblem(validPng);
  assert.equal(emblemEl.children.length, 1);
  assert.equal(emblemEl.children[0].tagName, 'IMG');
  assert.equal(emblemEl.children[0].src, validPng);
  assert.equal(emblemEl.innerHTML, '');

  // 4. setupEmblem accepts PNG, then clears dataset.pending if user subsequently picks an SVG
  setupEmblem();
  fileEl.files = [{ type: 'image/png', size: 120, _dataUrl: validPng }];
  fileEl.onchange();
  assert.equal(fileEl.dataset.pending, validPng);

  fileEl.files = [{ type: 'image/svg+xml', size: 120, _dataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' }];
  fileEl.onchange();
  assert.equal(fileEl.dataset.pending, undefined);
  assert.equal(alerts[alerts.length - 1], 'emblem-format-error');
});

test('saveTrain handles update conflict (0 rows), legacy null updated_at, insert 23505 conflict, and alliance switch', async () => {
  const src = fs.readFileSync(path.join(SITE_DIR, 'acc-trains.js'), 'utf8');
  assert.doesNotMatch(src, /\bconst today\s*=/, 'local-timezone today() helper should be removed');
  assert.match(src, /event_date>trainToday\(\)/, 'DS score date validation must use UTC-2 trainToday()');

  const injected = src.replace(
    'window.ACCTrains={init,open,openRankings',
    'window.__fx={saveTrain,setPending:(k,v)=>pendingEdits.set(k,v),getPending:k=>pendingEdits.get(k)};window.ACCTrains={init,open,openRankings'
  );

  async function runScenario({ existingRows, updateReturn, insertReturn, switchAllianceDuringWrite = false }) {
    const signals = [];
    let currentCtx = { allianceId: 'a-1', userId: 'u-r4', rank: 'R4', lang: 'it' };
    let loads = 0;
    const ops = [];
    const rootEl = makeNode('div', 'acc-train-root');
    const msgEl = makeNode('p', 'acc-train-message');
    rootEl.querySelector = sel => {
      if (sel === '[data-player="2026-12-14-1"]') return { value: 'p-1' };
      if (sel === '[data-criterion="2026-12-14-1"]') return { value: 'rotation' };
      if (sel === '#acc-train-body') return makeNode('div');
      if (sel === '#acc-train-message') return msgEl;
      return null;
    };

    const mockDb = {
      from: table => {
        const payload = table === 'alliance_members'
          ? [{ id: 'p-1', game_name: 'Alpha', rank: 'R4', archived_at: null }]
          : table === 'acc_train_rule_sets'
            ? { rules: null }
            : table === 'acc_train_assignments'
              ? existingRows
              : [];
        const p = Promise.resolve({ data: payload, error: null });
        const q = {
          select: () => { if (table === 'acc_train_assignments') loads++; return q; },
          eq: () => q, is: () => q, order: () => q, limit: () => q, range: () => q, maybeSingle: () => p,
          insert: (row) => ({
            select: async () => {
              ops.push({ op: 'insert', table, row });
              if (switchAllianceDuringWrite) currentCtx = { ...currentCtx, allianceId: 'a-2' };
              return insertReturn;
            }
          }),
          update: (row) => {
            const filters = [];
            const uq = {
              eq: (col, val) => { filters.push(['eq', col, val]); return uq; },
              is: (col, val) => { filters.push(['is', col, val]); return uq; },
              select: async () => {
                ops.push({ op: 'update', table, filters, row });
                if (switchAllianceDuringWrite) currentCtx = { ...currentCtx, allianceId: 'a-2' };
                return updateReturn;
              }
            };
            return uq;
          },
          then: p.then.bind(p),
        };
        return q;
      }
    };

    const env = {
      console, Date, Math, JSON, Map, Set, Array, Object, String, Number, Boolean, Promise, Error, Intl,
      confirm: () => true,
      document: {
        getElementById: id => (id === 'acc-train-root' ? rootEl : id === 'acc-train-message' ? msgEl : null),
        createElement: tag => makeNode(tag),
      },
    };
    env.window = env;
    vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'acc-history-pages.js'), 'utf8'), env);
    vm.runInNewContext(injected, env);
    env.ACCTrains.init({ context: () => currentCtx, client: () => mockDb });
    env.ACCTrains.open();
    await new Promise(setImmediate);
    await new Promise(setImmediate);

    env.__fx.setPending('2026-12-14-1', { player: 'p-1', criterion: 'rotation' });
    const loadsBefore = loads;
    await env.__fx.saveTrain('2026-12-14', 1);
    await new Promise(setImmediate);
    return { ops, msg: msgEl.textContent, isErr: msgEl.classList.contains('acc-train-error'), pending: env.__fx.getPending('2026-12-14-1'), reloaded: loads > loadsBefore };
  }

  // Case A: update returns 0 rows (another R4 modified updated_at) -> conflict + reload + clear pending
  const a = await runScenario({
    existingRows: [{ alliance_id: 'a-1', train_date: '2026-12-14', player_id: 'p-1', updated_at: '2026-12-14T10:00:00Z' }],
    updateReturn: { data: [], error: null },
  });
  assert.equal(a.ops[0].op, 'update');
  assert.ok(a.ops[0].filters.some(f => f[0] === 'eq' && f[1] === 'updated_at' && f[2] === '2026-12-14T10:00:00Z'));
  assert.equal(a.isErr, true);
  assert.match(a.msg, /altro ufficiale/i);
  assert.equal(a.pending, undefined);
  assert.equal(a.reloaded, true);

  // Case B: legacy row with updated_at === null -> uses .is('updated_at', null)
  const b = await runScenario({
    existingRows: [{ alliance_id: 'a-1', train_date: '2026-12-14', player_id: 'p-1', updated_at: null }],
    updateReturn: { data: [{ train_date: '2026-12-14' }], error: null },
  });
  assert.equal(b.ops[0].op, 'update');
  assert.ok(b.ops[0].filters.some(f => f[0] === 'is' && f[1] === 'updated_at' && f[2] === null));
  assert.equal(b.isErr, false);

  // Case C: insert race returns Postgres 23505 -> conflict + reload + clear pending
  const c = await runScenario({
    existingRows: [],
    insertReturn: { data: null, error: { code: '23505', message: 'duplicate key' } },
  });
  assert.equal(c.ops[0].op, 'insert');
  assert.equal(c.isErr, true);
  assert.match(c.msg, /altro ufficiale/i);
  assert.equal(c.pending, undefined);
  assert.equal(c.reloaded, true);

  // Case D: alliance switched while write in flight -> silently ignored (no reload, no status overwrite)
  const d = await runScenario({
    existingRows: [],
    insertReturn: { data: [{ train_date: '2026-12-14' }], error: null },
    switchAllianceDuringWrite: true,
  });
  assert.equal(d.reloaded, false);
  assert.equal(d.msg, '');
});

test('acc-push.js safely escapes null/attributes and validates rank/player audience selection', async () => {
  const src = fs.readFileSync(path.join(SITE_DIR, 'acc-push.js'), 'utf8');
  assert.match(src, /String\(text\?\?''\)/, 'esc() must handle null/undefined without printing "null"');
  assert.match(src, /data-push-user="\$\{esc\(x\.acc_user_id\)\}"/, 'data-push-user must escape acc_user_id');

  const injected = src.replace(
    'window.ACCPush={init(opts){context=opts.context;client=opts.client;},open',
    'window.__pushFx={esc,send,setMode:m=>{recipientMode=m},setCat:c=>{currentCategory=c}};window.ACCPush={init(opts){context=opts.context;client=opts.client;},open'
  );
  const fetchCalls = [];
  const statusEl = makeNode('p', 'acc-push-status');
  const msgInput = makeNode('textarea', 'acc-push-message');
  msgInput.value = 'Scudo attivo subito';
  let checkedRanks = [];
  let checkedUsers = [];

  const env = {
    console, Date, Math, JSON, Array, Object, String, Number, Boolean, Promise, Error, Uint8Array,
    isSecureContext: true,
    Notification: { permission: 'granted' },
    navigator: { userAgent: 'Chrome', serviceWorker: {} },
    PushManager: function () {},
    APP_CONFIG: { SUPABASE_URL: 'https://test.supabase.co', SUPABASE_ANON_KEY: 'anon' },
    setTimeout, confirm: () => assert.fail('Unexpected confirmation'),
    fetch: async (url, opts) => {
      fetchCalls.push({ url, body: JSON.parse(opts.body) });
      return { ok: true, status: 200, json: async () => ({ delivered: 2, total: 2, items: [] }) };
    },
    document: {
      getElementById: id => (id === 'acc-push-status' ? statusEl : id === 'acc-push-message' ? msgInput : null),
      querySelectorAll: sel => {
        if (sel === '[data-push-rank]:checked') return checkedRanks.map(r => ({ dataset: { pushRank: r } }));
        if (sel === '[data-push-user]:checked') return checkedUsers.map(u => ({ dataset: { pushUser: u } }));
        return [];
      },
    },
  };
  env.window = env;
  vm.runInNewContext(injected, env);
  env.ACCPush.init({
    context: () => ({ allianceId: 'a-1', rank: 'R4', lang: 'it' }),
    client: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } }, error: null }) } }),
  });

  assert.equal(env.__pushFx.esc(null), '');
  assert.equal(env.__pushFx.esc(undefined), '');
  assert.equal(env.__pushFx.esc('<"a">'), '&lt;&quot;a&quot;&gt;');

  // Empty rank selection must block send
  env.__pushFx.setMode('ranks');
  checkedRanks = [];
  await env.__pushFx.send();
  assert.equal(fetchCalls.length, 0);
  assert.equal(statusEl.dataset.error, 'true');

  // Valid rank selection calls acc-push-targeted with exact payload (followed by history reload)
  checkedRanks = ['R4', 'R5'];
  await env.__pushFx.send();
  const sendCall = fetchCalls.find(c => c.body.action === 'send');
  await env.__pushFx.send();
  assert.equal(fetchCalls.filter(c => c.body.action === 'send').length, 1, 'Rapid second tap ignored');
  assert.ok(sendCall);
  assert.match(sendCall.url, /\/functions\/v1\/acc-push-targeted$/);
  assert.deepEqual(sendCall.body.recipientRanks, ['R4', 'R5']);
  assert.equal(sendCall.body.recipientMode, 'ranks');
});

test('acc-join-requests.js hides panel for R1-R3, guards alliance switch, and approves/rejects via RPC', async () => {
  const src = fs.readFileSync(path.join(SITE_DIR, 'acc-join-requests.js'), 'utf8');
  const panel = makeNode('details', 'acc-join-requests');
  const title = makeNode('h3', 'acc-join-requests-title');
  const refresh = makeNode('button', 'acc-join-refresh');
  const summary = makeNode('p', 'acc-join-summary');
  const list = makeNode('div', 'acc-join-request-list');
  const els = new Map([
    ['acc-join-requests', panel],
    ['roster-join-heading', makeNode('summary', 'roster-join-heading')],
    ['acc-join-requests-title', title],
    ['acc-join-refresh', refresh],
    ['acc-join-summary', summary],
    ['acc-join-request-list', list],
  ]);

  const env = {
    console, Promise, Boolean, Array, Object, String,
    alert: () => {},
    confirm: () => true,
    Option: function (text, value) { return { text, value }; },
    document: {
      getElementById: id => els.get(id) || null,
      createElement: tag => makeNode(tag),
    },
  };
  env.window = env;
  vm.runInNewContext(src, env);

  const rpcCalls = [];
  const makeSb = (reqRows) => ({
    from: table => {
      const data = table === 'acc_alliance_join_requests' ? reqRows : [];
      const p = Promise.resolve({ data, count: 42, error: null });
      const q = { select: () => q, eq: () => q, is: () => q, order: () => q, then: p.then.bind(p) };
      return q;
    },
    rpc: async (name, params) => { rpcCalls.push({ name, params }); return { error: null }; },
  });

  // 1. R2 member: panel stays hidden, no DB query
  await env.ACCJoinRequests.load({ allianceId: 'a-1', rank: 'R2', lang: 'it' }, makeSb([]));
  assert.equal(panel.classList.contains('hidden'), true);

  await env.ACCJoinRequests.load({ allianceId: 'a-1', rank: 'R5', lang: 'it' }, makeSb([]));
  assert.equal(panel.open, false);
  assert.match(els.get('roster-join-heading').textContent, /· 0$/);

  // A fresh roster avoids both additional roster reads. A manual refresh
  // must still fetch the latest count and names from the server.
  const reads=[];
  const tracked=makeSb([]);
  const readTable=tracked.from;
  tracked.from=table=>{reads.push(table);return readTable(table)};
  await env.ACCJoinRequests.load({ allianceId:'a-1',rank:'R4',lang:'it' },tracked,
    [{id:'x',acc_user_id:'u'},{id:'y',acc_user_id:null}]);
  assert.deepEqual(reads,['acc_alliance_join_requests']);
  assert.match(els.get('acc-join-summary').textContent,/2\/100/);
  await els.get('acc-join-refresh').onclick();
  assert.equal(reads.filter(t=>t==='alliance_members').length,2);
  assert.match(els.get('acc-join-summary').textContent,/42\/100/);

  // 2. R4 officer: panel visible, renders pending request with Approve & Reject buttons
  await env.ACCJoinRequests.load(
    { allianceId: 'a-1', rank: 'R4', lang: 'it' },
    makeSb([{ id: 'req-1', player_name: 'NewRecruit', reason: 'waitlist', created_at: '2026-12-16T00:00:00Z' }])
  );
  assert.equal(panel.classList.contains('hidden'), false);
  assert.equal(list.children.length, 1);
  assert.equal(panel.open, true);
  assert.match(els.get('roster-join-heading').textContent, /· 1$/);
  const buttons = list.children[0].children.filter(c => c.tagName === 'BUTTON');
  assert.equal(buttons.length, 2);
  await buttons[0].onclick();
  assert.equal(rpcCalls[0].name, 'acc_decide_join_request');
  assert.deepEqual(JSON.parse(JSON.stringify(rpcCalls[0].params)), { p_request_id: 'req-1', p_approve: true });

  // 3. Reject button calls RPC with p_approve: false
  await buttons[1].onclick();
  assert.deepEqual(JSON.parse(JSON.stringify(rpcCalls[1].params)), { p_request_id: 'req-1', p_approve: false });

  // 4. Alliance switch while load() is in flight does not overwrite list with stale alliance rows
  list.replaceChildren();
  const resolvers = [];
  const slowSb = {
    from: () => {
      const p = new Promise(r => { resolvers.push(() => r({ data: [{ id: 'stale', player_name: 'StaleUser', reason: 'waitlist' }], count: 1, error: null })); });
      const q = { select: () => q, eq: () => q, is: () => q, order: () => q, then: p.then.bind(p) };
      return q;
    }
  };
  const inFlight = env.ACCJoinRequests.load({ allianceId: 'a-1', rank: 'R4', lang: 'it' }, slowSb);
  // Real alliance switch passes a new context object for a-2 while a-1 query is still pending
  env.ACCJoinRequests.load({ allianceId: 'a-2', rank: 'R4', lang: 'it' }, makeSb([]));
  resolvers.forEach(fn => fn());
  await inFlight;
  assert.equal(list.children.length, 0);
});
