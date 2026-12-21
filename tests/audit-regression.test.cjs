'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.join(__dirname, '..', 'site');
const read = f => fs.readFileSync(path.join(SITE_DIR, f), 'utf8');

function makeEl(tag = 'div', id = '') {
  const listeners = {};
  const attrs = {};
  const cls = new Set();
  const el = {
    tagName: tag.toUpperCase(),
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    hidden: false,
    disabled: false,
    open: false,
    checked: false,
    type: '',
    dataset: {},
    style: {},
    children: [],
    options: [],
    selectedOptions: [],
    parentNode: null,
    isConnected: true,
    classList: {
      add: (...c) => c.forEach(x => cls.add(x)),
      remove: (...c) => c.forEach(x => cls.delete(x)),
      toggle: (c, f) => (f === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : f ? cls.add(c) : cls.delete(c)),
      contains: c => cls.has(c),
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k); },
    removeAttribute(k) { delete attrs[k]; },
    addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); },
    dispatchEvent(ev) { (listeners[ev.type] || []).forEach(fn => fn(ev)); },
    append(...nodes) {
      for (const n of nodes) {
        if (n && typeof n === 'object') {
          n.parentNode = el;
          el.children.push(n);
        }
      }
    },
    prepend(...nodes) {
      for (const n of nodes.reverse()) {
        if (n && typeof n === 'object') {
          n.parentNode = el;
          el.children.unshift(n);
        }
      }
    },
    before() {},
    insertBefore(n) { n.parentNode = el; el.children.push(n); },
    replaceChildren(...nodes) { el.children = []; el.append(...nodes); },
    remove() { el.isConnected = false; },
    focus() {},
    scrollIntoView() {},
    add(opt) { el.options.push(opt); },
    querySelector(sel) {
      if (sel.startsWith('#')) {
        const target = sel.slice(1);
        const walk = node => {
          if (node.id === target) return node;
          for (const ch of node.children || []) {
            const found = walk(ch);
            if (found) return found;
          }
          return null;
        };
        return walk(el);
      }
      return null;
    },
    querySelectorAll() { return []; },
    matches() { return false; },
    get firstChild() { return el.children[0] || null; },
    get lastElementChild() { return el.children[el.children.length - 1] || null; },
  };
  Object.defineProperty(el, 'className', {
    get: () => [...cls].join(' '),
    set: v => { cls.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(x => cls.add(x)); }
  });
  return el;
}

test('DS concurrency: replacing invalidated player clears warning and preserves unchanged tactical plan and local draft', async () => {
  const source = read('ds-lineups.js');
  const tacticalSrc = read('ds-tactical.js');
  const anchor = 'root.ACCLineups={init,open,reset,translate,load,ensureLoaded,refreshStrategies:translateTactical};';

  const domById = new Map();
  const store = new Map();
  let regListener = null;
  const ctx = { allianceId: 'ally-1', userId: 'r4-one', rank: 'R4', role: 'manager', lang: 'it' };

  const simpleContent = makeEl('div', 'ds-simple-content');
  const simpleParent = makeEl('div', 'ds-simple-wrap');
  simpleParent.append(simpleContent);
  domById.set('ds-simple-content', simpleContent);
  domById.set('ds-simple-planner', makeEl('nav', 'ds-simple-planner'));
  domById.set('ds-simple-status', makeEl('p', 'ds-simple-status'));

  const env = {
    console, Date, Math, JSON, Map, Set, Array, Object, String, Number, Boolean, Promise, Error, Intl,
    structuredClone, encodeURIComponent,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    confirm: () => true,
    Option: function Option(text, value) { this.text = text; this.value = value; },
    document: {
      documentElement: { lang: 'it' },
      addEventListener: (name, fn) => { if (name === 'acc:ds-registrations-updated') regListener = fn; },
      getElementById: id => domById.get(id) || null,
      createElement: tag => makeEl(tag),
      createTextNode: txt => ({ textContent: txt }),
      querySelector: () => null,
      querySelectorAll: () => [],
    },
  };
  env.window = env;
  env.globalThis = env;
  env.ctx = ctx;

  vm.runInNewContext(tacticalSrc, env);
  vm.runInNewContext(source.replace(anchor, anchor + `
    root.__fx = {
      seed(client) {
        getClient = () => client;
        getContext = () => ctx;
        const futureFriday = (() => {
          const d = new Date(Date.now() + 7 * 86400000);
          const off = (5 - d.getUTCDay() + 7) % 7;
          d.setUTCDate(d.getUTCDate() + off);
          return d.toISOString().slice(0, 10);
        })();
        week = futureFriday;
        getWeek = () => futureFriday;
        loadedAllianceId = 'ally-1';
        schedule = { server_utc_offset_minutes: -120, slot_a_time: '23:59:00', slot_b_time: '23:59:00' };
        allRoster = [
          { id: 'p1', game_name: 'Alpha', t1_power: 40e6 },
          { id: 'p2', game_name: 'Bravo', t1_power: 39e6 },
          { id: 'p3', game_name: 'Charlie', t1_power: 38e6 },
        ];
        loaded = [
          { ...allRoster[0], availability: 'a' },
          { ...allRoster[1], availability: 'a' },
          { ...allRoster[2], availability: 'b' },
        ];
        signupReviewed = signupStates([
          { player_id: 'p1', availability: 'a' },
          { player_id: 'p2', availability: 'a' },
          { player_id: 'p3', availability: 'b' },
        ]);
        simplePicks = { a: new Map([['p1', 'starter'], ['p2', 'starter']]), b: new Map() };
        simpleInitialized = new Set(['a']);
        generated = {
          result: { events: { a: { starters: [loaded[0], loaded[1]], reserves: [] }, b: { starters: [], reserves: [] } }, complete: true },
          starters: 2, reserves: 0, identity: saveIdentity()
        };
        tacticalPlans = {
          a: {
            strategyId: 'manual',
            finalCounter: 'none',
            phases: {
              start_0_10: [
                { playerId: 'p1', name: 'Alpha', building: 'hospital_1', slot: 0, manual: true },
                { playerId: 'p2', name: 'Bravo', building: 'science', slot: 1, manual: true },
              ],
              middle_10_25: [
                { playerId: 'p1', name: 'Alpha', building: 'silo', slot: 0, manual: true },
                { playerId: 'p2', name: 'Bravo', building: 'science', slot: 1, manual: true },
              ],
              final_25_30: [
                { playerId: 'p1', name: 'Alpha', building: 'silo', slot: 0, manual: true },
                { playerId: 'p2', name: 'Bravo', building: 'boxes', slot: 1, manual: true },
              ],
            }
          }
        };
        localDraftScope = localDraftKey();
        recordLocalDraft('a');
        return futureFriday;
      },
      reviewSignups,
      applySelectedTeamForPlan,
      replaceP1WithP3() {
        simplePicks.a.delete('p1');
        simplePicks.a.set('p3', 'starter');
        recordLocalDraft('a');
      },
      snapshot() {
        const key = localDraftKey();
        const saved = key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
        return {
          invalidA: signupInvalid('a'),
          tacticalPlanA: tacticalPlans?.a || null,
          localDraftPlanA: saved?.sides?.a?.plan || null,
        };
      }
    };
  `), env);

  const updatedRows = [
    { player_id: 'p1', availability: 'b' },
    { player_id: 'p2', availability: 'a' },
    { player_id: 'p3', availability: 'a' },
  ];
  const fakeClient = {
    from: () => {
      const p = Promise.resolve({ data: updatedRows, error: null });
      const q = { select: () => q, eq: () => q, then: p.then.bind(p) };
      return q;
    }
  };
  const week = env.__fx.seed(fakeClient);
  const snap = () => JSON.parse(JSON.stringify(env.__fx.snapshot()));

  regListener({ detail: { allianceId: 'ally-1', week } });
  await new Promise(setImmediate);
  env.__fx.reviewSignups();
  assert.deepEqual(snap().invalidA, ['p1']);

  env.__fx.replaceP1WithP3();
  const afterEdit = snap();
  assert.deepEqual(afterEdit.invalidA, [], 'Removing p1 immediately clears invalid signup notice');
  assert.ok(afterEdit.localDraftPlanA, 'Local draft keeps tactical plan while replacing starter');
  assert.equal(afterEdit.localDraftPlanA.phases.start_0_10.find(r => r.playerId === 'p2').building, 'science');
  assert.equal(afterEdit.localDraftPlanA.phases.start_0_10.find(r => r.playerId === 'p3').building, 'unassigned');

  assert.equal(env.__fx.applySelectedTeamForPlan('a'), true);
  const afterApply = snap();
  assert.equal(afterApply.tacticalPlanA.phases.start_0_10.find(r => r.playerId === 'p2').building, 'science');
  assert.equal(afterApply.tacticalPlanA.phases.middle_10_25.find(r => r.playerId === 'p2').building, 'science');
  assert.equal(afterApply.tacticalPlanA.phases.final_25_30.find(r => r.playerId === 'p2').building, 'boxes');
  assert.equal(afterApply.tacticalPlanA.phases.start_0_10.find(r => r.playerId === 'p3').building, 'unassigned');
  assert.match(read('ds-registrations.js'), /ds-workshop-group/, 'Registration polling covers DS Lineups tab');
});

test('DS History: manual recovery opens despite auto_plan and history editor skips auto_plan/null-id records', () => {
  const manualSrc = read('ds-manual-history.js');
  const viewSrc = read('ds-history-view.js');
  const section = makeEl('section', 'history-section');
  const env = {
    document: { documentElement: { lang: 'it' }, createElement: tag => makeEl(tag), createTextNode: t => ({ textContent: t }) },
    Option: function Option(t, v) { this.text = t; this.value = v; },
    console,
  };
  env.window = env;
  vm.runInNewContext(manualSrc, env);

  const autoRecord = { id: null, event_friday: '2026-12-11', slot: 'A', outcome: null, auto_plan: true, final_roster: { starters: ['p1'], reserves: [], eligible: ['p1'] } };
  const players = [{ id: 'p1', game_name: 'Alpha' }];
  const ctx = { allianceId: 'ally-1', rank: 'R4', client: { rpc: async () => ({ error: null }) } };
  env.ACCDSManualHistory.mount(section, ctx, players, [autoRecord], async () => {});
  const addBtn = section.children.find(c => c.className.includes('acc-history-insert'));
  addBtn.onclick();
  assert.ok(section.children.find(c => c.tagName === 'FORM'), 'Manual DS form opens even when auto_plan exists');

  const scripts = [];
  const viewSand = {
    document: { documentElement: { lang: 'it' }, head: { append: s => scripts.push(s) }, createElement: tag => makeEl(tag) },
    ACCPreviewReadContext: () => ctx,
    setTimeout, clearTimeout,
  };
  vm.runInNewContext(viewSrc.replace('root.ACCDSHistoryView={open,', 'root.__fx={mountHistoryEditor};root.ACCDSHistoryView={open,'), viewSand);
  const row = makeEl('div');
  viewSand.__fx.mountHistoryEditor(row, autoRecord, players, ctx, 0);
  assert.equal(scripts.length, 0, 'Editor does not load or mount on auto_plan/null-id record');
  assert.ok(viewSrc.includes("history('acc_ds_registrations','event_friday,player_id,availability',['event_friday', 'player_id']"));
  assert.ok(viewSrc.includes("history('acc_ds_rotation_exclusions','event_friday,player_id',['event_friday', 'player_id']"));
});

test('Session recovery: transient network failure propagates to retry UI and SIGNED_OUT clears rank and navigation', async () => {
  const appSrc = read('app.js');
  const afterAuthMatch = appSrc.match(/async function afterAuth[\s\S]*?\n\}/);
  const renderChoicesMatch = appSrc.match(/async function renderAllianceChoices[\s\S]*?\n\}/);
  assert.ok(afterAuthMatch && renderChoicesMatch);

  let retryShown = false, onboardShown = false;
  const cards = makeEl('div', 'alliance-cards');
  const listSection = makeEl('section', 'alliance-list-section');
  const sandbox = {
    console: { warn() {}, error() {} },
    user: null,
    returnToApp: false,
    ACC_LAST_KEY: 'acc_last_alliance_v431',
    localStorage: { getItem: () => null },
    history: { state: null },
    window: {},
    $: id => (id === 'alliance-cards' ? cards : id === 'alliance-list-section' ? listSection : makeEl('div', id)),
    t: k => k,
    accSaved: () => null,
    accReloadPage: () => 'ds',
    showOnboard: () => { onboardShown = true; },
    getMemberships: async () => [{ alliance_id: 'ally-1', role: 'manager', rank: 'R4', game_player_name: 'Cmdr' }],
    enterAlliance: async () => { throw new TypeError('Failed to fetch'); },
    sb: { from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: null, error: { message: 'Failed to fetch' } }) }) }) }) },
    document: { createElement: tag => makeEl(tag) },
  };
  const guard = appSrc.slice(appSrc.indexOf('let allianceRequest='),appSrc.indexOf('function accClearNavigation('));
  vm.runInNewContext(guard + renderChoicesMatch[0] + '\n' + afterAuthMatch[0], sandbox);
  try {
    await sandbox.afterAuth({ id: 'u1' }, { restoreView: true });
  } catch {
    retryShown = true;
  }
  assert.equal(retryShown, true, 'Transient enterAlliance network error triggers retry screen');
  assert.equal(onboardShown, false, 'Transient error must not show empty Onboarding');

  const signedOutBlock = appSrc.match(/if\(event==="SIGNED_OUT"\)\{[\s\S]*?\}/)[0];
  assert.match(signedOutBlock, /memberRank="R1"/);
  assert.match(signedOutBlock, /accClearNavigation\(\)/);
  assert.match(appSrc, /afterAuth\(response\.data\.session\.user,\{restoreView:true\}\)/);
});

test('Trains: Train 2 supports independent ranks, R1-R3 sees both departures in Rules, and unsaved Train 2 edits survive Train 1 save', async () => {
  const trainSrc = read('acc-trains.js');
  const injected = trainSrc.replace(
    'window.ACCTrains={init,open,openRankings',
    'window.__fx={ruleFor,renderRules,renderPlan,renderArchive,getRules:()=>rules,setWeek:w=>{selectedWeek=w},setPending:(k,v)=>pendingEdits.set(k,v),getPending:k=>pendingEdits.get(k),saveTrain};window.ACCTrains={init,open,openRankings'
  );
  let currentCtx = { allianceId: 'ally-1', rank: 'R4', userId: 'u1', lang: 'it' };
  const rootEl = makeEl('div', 'acc-train-root');
  const upserts = [];
  const monRules = {
    days: [
      { method: 'rotation', ranks: ['R4', 'R5'], secondMethod: 'vs_daily', secondRanks: ['R1', 'R2', 'R3'] },
      { method: 'rotation', ranks: ['R4', 'R5'] },
      { method: 'rotation', ranks: ['R4', 'R5'] },
      { method: 'vs_daily', ranks: ['R1', 'R2', 'R3'] },
      { method: 'donations_weekly', ranks: ['R1', 'R2', 'R3'] },
      { method: 'vs_weekly', ranks: ['R1', 'R2', 'R3'] },
      { method: 'chat', ranks: ['R1', 'R2', 'R3'] },
    ],
    cooldowns: { R1: 30, R2: 30, R3: 30, R4: 0, R5: 0 },
    avoidSameWeek: true,
    skipIneligible: true,
  };
  const mockDb = {
    from: table => {
      const payload = table === 'alliance_members'
        ? [{ id: 'p-r4', game_name: 'OfficerA', rank: 'R4', archived_at: null }, { id: 'p-r2', game_name: 'MemberB', rank: 'R2', archived_at: null }]
        : table === 'acc_train_rule_sets'
          ? { rules: monRules }
          : [];
      const p = Promise.resolve({ data: payload, error: null });
      const q = {
        select: () => q, eq: () => q, is: () => q, order: () => q, limit: () => q, range: () => q, maybeSingle: () => p,
        upsert: async (row) => { upserts.push({ table, row }); return { error: null }; },
        insert: (row) => ({ select: async () => { upserts.push({ table, op: 'insert', row }); return { data: [{ train_date: row.train_date }], error: null }; } }),
        update: (row) => {
          const uq = { eq: () => uq, is: () => uq, select: async () => { upserts.push({ table, op: 'update', row }); return { data: [{ train_date: row.train_date }], error: null }; } };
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
    document: { getElementById: id => (id === 'acc-train-root' ? rootEl : null), createElement: tag => makeEl(tag) },
  };
  env.window = env;
  vm.runInNewContext(read('acc-history-pages.js'), env);
  vm.runInNewContext(injected, env);
  env.ACCTrains.init({ context: () => currentCtx, client: () => mockDb });
  env.ACCTrains.open();
  await new Promise(setImmediate);
  await new Promise(setImmediate);

  const slot1Rule = env.__fx.ruleFor('2026-12-14', 1);
  const slot2Rule = env.__fx.ruleFor('2026-12-14', 2);
  assert.deepEqual(JSON.parse(JSON.stringify(slot1Rule.ranks)), ['R4', 'R5']);
  assert.deepEqual(JSON.parse(JSON.stringify(slot2Rule.ranks)), ['R1', 'R2', 'R3']);
  assert.equal(env.ACCTrains.test.eligible({ id: 'p-r2', rank: 'R2' }, '2026-12-14', slot1Rule, 1), false);
  assert.equal(env.ACCTrains.test.eligible({ id: 'p-r2', rank: 'R2' }, '2026-12-14', slot2Rule, 2), true);

  env.__fx.setWeek('2026-12-14');
  env.__fx.setPending('2026-12-14-1',{player:'p-r4',criterion:'manual'});
  env.__fx.setPending('2026-12-14-2',{player:'p-r2',criterion:'vs_daily'});
  env.__fx.setPending('2026-12-15-1',{player:''});
  for(let n=0;n<2;n++){
    env.__fx.setWeek('2026-12-21');
    assert.doesNotMatch(env.__fx.renderPlan(), /Bozza/);
    env.__fx.setWeek('2026-12-14');
    const plan = env.__fx.renderPlan();
    assert.equal((plan.match(/class="trainpair"/g)||[]).length,7);
    assert.equal((plan.match(/>Bozza</g)||[]).length,3);
    assert.doesNotMatch(plan, /data-train-action="suggest"|Suggerisci conducenti/);
    assert.equal(env.__fx.getPending('2026-12-14-1').player,'p-r4');
    assert.equal(env.__fx.getPending('2026-12-14-2').player,'p-r2');
    assert.equal(env.__fx.getPending('2026-12-15-1').player,'');
    assert.equal(upserts.length,0);
  }
  // Unsaved edit on slot 2 survives saving slot 1
  env.__fx.setPending('2026-12-14-2', { player: 'p-r2', criterion: 'vs_daily' });
  const origQS = rootEl.querySelector.bind(rootEl);
  rootEl.querySelector = sel => {
    if (sel === '[data-player="2026-12-14-1"]') return { value: 'p-r4' };
    if (sel === '[data-criterion="2026-12-14-1"]') return { value: 'rotation' };
    return origQS(sel);
  };
  await env.__fx.saveTrain('2026-12-14', 1);
  assert.equal(upserts.length, 1);
  assert.equal(upserts[0].table, 'acc_train_assignments');
  assert.deepEqual(JSON.parse(JSON.stringify(env.__fx.getPending('2026-12-14-2'))), { player: 'p-r2', criterion: 'vs_daily' });

  // Planning renders 2 trains/day (14 slots) for all 7 days even on dates before 2026-12-13, labeled Treno 1 / Treno 2
  env.__fx.setWeek('2026-04-13');
  const planHtml = env.__fx.renderPlan();
  assert.equal((planHtml.match(/class="acc-train-day"/g) || []).length, 14);
  assert.match(planHtml, /data-train-key="2026-04-13-1"/);
  assert.match(planHtml, /data-train-key="2026-04-13-2"/);
  assert.match(planHtml, /Treno 1/);
  assert.match(planHtml, /Treno 2/);
  assert.doesNotMatch(planHtml, /Treno gratuito/);

  // R4/R5 Rules view displays 14 separate Train 1 / Train 2 slot blocks (2 per day)
  const officerRulesHtml = env.__fx.renderRules();
  assert.equal((officerRulesHtml.match(/class="acc-train-rule-slot"/g) || []).length, 14);
  assert.doesNotMatch(officerRulesHtml, /Modello rapido|rules-preset|data-preset/);
  assert.equal((officerRulesHtml.match(/data-rule-method=/g) || []).length, 7);
  assert.equal((officerRulesHtml.match(/data-rule-second-method=/g) || []).length, 7);
  assert.equal((officerRulesHtml.match(/data-cooldown=/g) || []).length, 5);
  assert.match(officerRulesHtml, /data-train-action="rules-save"/);

  // R1-R3 Rules view displays both Treno 1 and Treno 2 cards plus wait summary
  currentCtx = { ...currentCtx, rank: 'R2' };
  const memberRulesHtml = env.__fx.renderRules();
  assert.equal((memberRulesHtml.match(/acc-train-rule-readonly/g) || []).length, 7);
  assert.match(memberRulesHtml, /Treno 1/);
  assert.match(memberRulesHtml, /Treno 2/);
  assert.doesNotMatch(memberRulesHtml, /Treno gratuito/);
  assert.match(memberRulesHtml, /VS giornaliero/);
  assert.match(memberRulesHtml, /R1: 30g/);

  for (const rank of ['R4','R5','R3','R2','R1']) {
    currentCtx = { ...currentCtx, rank };
    env.ACCTrains.refreshAccess();
    const editable = ['R4','R5'].includes(rank);
    const plan = env.__fx.renderPlan();
    assert.equal((plan.match(/class="acc-train-day"/g)||[]).length,14);
    assert.equal(/data-train-action="train-save"/.test(plan),editable);
    assert.equal(/data-train-action="train-edit"/.test(env.__fx.renderArchive()),editable);
    assert.equal(/data-train-action="rules-save"/.test(env.__fx.renderRules()),editable);
    if (!editable) assert.doesNotMatch(plan, /<select|Bozza|train-remove/);
  }
  assert.doesNotMatch(memberRulesHtml, /rules-save|rules-preset/);
  assert.deepEqual(JSON.parse(JSON.stringify(env.__fx.getRules())), monRules);

});

test('Mobile login & PWA cache: upward auth language menu, 44px targets, localized register labels, and _headers present', () => {
  const css = read('styles.css');
  const html = read('index.html');
  const pwa = read('acc-pwa.js');
  const headers = read('_headers');
  assert.match(css, /#auth \.auth-card\{[^}]*z-index:5/);
  assert.match(css, /#auth-language-slot \.language-options\{[^}]*bottom:calc\(100% \+ 7px\)/);
  assert.match(css, /#auth-language-slot \.language-current,#auth-language-slot \.language-option\{min-height:44px\}/);
  assert.match(html, /<label for="new-country" data-t="countryLabel">/);
  assert.match(html, /<label for="new-timezone" data-t="timezoneLabel">/);
  assert.match(pwa, /const h=hint\(\);if\(h\)h\.hidden=false/);
  assert.match(headers, /\/index\.html\s+Cache-Control:\s*no-cache/);
  assert.match(headers, /\/acc-push-sw\.js\s+Cache-Control:\s*no-cache/);
});
