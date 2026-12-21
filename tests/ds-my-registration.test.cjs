const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function makeElement(tag = 'div') {
  const classes = new Set();
  const attrs = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    textContent: '',
    value: '',
    disabled: false,
    hidden: false,
    dataset: {},
    options: [{}],
    children: [],
    className: '',
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
      contains: c => classes.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: k => attrs.get(k),
    append: (...nodes) => el.children.push(...nodes),
    replaceChildren: (...nodes) => { el.children = [...nodes]; },
    add: opt => el.options.push(opt),
    contains: () => false
  };
  return el;
}

function loadDS({ now, locked=false, roster = [], regs = [], ctx = {}, onInsert = null } = {}) {
  const ids = [
    'ds-registration-area', 'ds-player-list', 'ds-week-title', 'ds-window-badge', 'ds-week-hours',
    'ds-count-a', 'ds-count-b', 'ds-counter-label-a', 'ds-counter-label-b', 'ds-summary-title',
    'ds-summary-details', 'ds-registration-controls', 'ds-permission-note', 'ds-schedule-editor',
    'ds-schedule-heading', 'ds-schedule-hint', 'ds-label-server-offset', 'ds-label-slot-a',
    'ds-label-slot-b', 'ds-save-schedule', 'ds-server-offset', 'ds-slot-a', 'ds-slot-b',
    'ds-schedule-note', 'ds-team-lists', 'ds-my-registration', 'ds-my-reg-buttons',
    'ds-my-reg-title', 'ds-my-reg-hint', 'ds-my-reg-current', 'ds-my-reg-status',
    'ds-search', 'ds-filter', 'ds-rank-filter', 'ds-reset-filters', 'ds-filter-result',
    'ds-reg-status', 'ds-rank-label', 'ds-refresh', 'ds-copy-summary'
  ];
  const byId = Object.fromEntries(ids.map(id => [id, makeElement()]));
  byId['ds-filter'].value = 'all';

  const makeQuery = (table) => {
    const res = table === 'alliance_members'
      ? { data: roster, error: null }
      : table === 'acc_ds_registrations'
        ? { data: regs, error: null }
        : { data: table==='acc_ds_week_locks' && locked ? [{}] : [], error: null };
    const chain = {
      select: () => chain,
      eq: () => chain,
      is: () => chain,
      order: () => Promise.resolve(res),
      then: (resolve, reject) => Promise.resolve(res).then(resolve, reject),
      insert: (payload) => {
        if (onInsert) onInsert(payload);
        const row = { id: 'reg-1', player_name: 'Hero', updated_at: '2026-12-16T12:00:00Z', ...payload };
        return { select: () => ({ single: () => Promise.resolve({ data: row, error: null }) }) };
      }
    };
    return chain;
  };

  const sandbox = {
    window: { confirm: () => true, ACCTimezones:{valid: zone=>!!zone} },
    document: {
      visibilityState: 'visible',
      activeElement: null,
      getElementById: id => byId[id] || null,
      querySelectorAll: () => [],
      createElement: tag => makeElement(tag),
      dispatchEvent: () => {}
    },
    Option: function Option(text, value) { this.text = text; this.value = value; },
    CustomEvent: function CustomEvent(type, init) { this.type = type; this.detail = init?.detail; },
    Intl,
    Date,
    console,
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {}
  };
  sandbox.globalThis = sandbox;
  sandbox.window.document = sandbox.document;

  const src = fs.readFileSync(path.join(__dirname, '..', 'site', 'ds-registrations.js'), 'utf8');
  vm.runInNewContext(src, sandbox);

  const client = { from: makeQuery };
  sandbox.window.ACCDS.init({
    context: () => ({ allianceId: 'all-1', userId: 'u-1', role: 'owner', rank: 'R5', lang: 'it', ...ctx }),
    client: () => client,
    now: now || (() => new Date('2026-12-16T18:00:00Z')) // Wednesday -> open window for Friday 2026-12-18
  });

  return { ACCDS: sandbox.window.ACCDS, byId };
}

test('DS my-registration hides dead TEAM A/B buttons and shows clear alert when user has no active linked player', async () => {
  const { ACCDS, byId } = loadDS({
    roster: [{ id: 'p-2', game_name: 'OtherPlayer', rank: 'R4', t1_power: 100, acc_user_id: 'u-other' }],
    ctx: { userId: 'u-unlinked', role: 'owner', rank: 'R5', lang: 'it' }
  });

  ACCDS.open();
  await new Promise(r => setTimeout(r, 20));

  assert.equal(byId['ds-my-reg-buttons'].classList.contains('hidden'), true);
  assert.equal(byId['ds-my-reg-buttons'].children.length, 0);
  assert.equal(byId['ds-my-reg-current'].textContent, 'Non collegato');
  assert.equal(byId['ds-my-reg-status'].classList.contains('ds-my-reg-alert'), true);
  assert.match(byId['ds-my-reg-status'].textContent, /non collegato/i);
  assert.match(byId['ds-my-reg-status'].textContent, /R4\/R5/);
  ACCDS.reset();
});

test('DS my-registration enables TEAM A/B and saves selection when user is linked to an active player', async () => {
  const inserts = [];
  const { ACCDS, byId } = loadDS({
    roster: [{ id: 'p-1', game_name: 'Commander', rank: 'R5', t1_power: 250, acc_user_id: 'u-1' }],
    ctx: { userId: 'u-1', role: 'owner', rank: 'R5', lang: 'it' },
    onInsert: payload => inserts.push(payload)
  });

  ACCDS.open();
  await new Promise(r => setTimeout(r, 20));

  assert.equal(byId['ds-my-reg-buttons'].classList.contains('hidden'), false);
  const [btnA, btnB] = byId['ds-my-reg-buttons'].children;
  assert.equal(btnA.disabled, false);
  assert.equal(btnB.disabled, false);

  await btnA.onclick();
  await new Promise(r => setTimeout(r, 20));

  assert.equal(inserts.length, 1);
  assert.equal(inserts[0].player_id, 'p-1');
  assert.equal(inserts[0].availability, 'a');
  assert.equal(byId['ds-my-reg-current'].textContent, 'TEAM A');
  ACCDS.reset();
});

test('DS officer player list updates buttons in place without tearing down sibling buttons during rapid clicks', async () => {
  const inserts = [];
  const { ACCDS, byId } = loadDS({
    roster: [
      { id: 'p-1', game_name: 'Alpha', rank: 'R4', t1_power: 200, acc_user_id: null },
      { id: 'p-2', game_name: 'Bravo', rank: 'R4', t1_power: 180, acc_user_id: null }
    ],
    ctx: { userId: 'u-officer', role: 'owner', rank: 'R5', lang: 'it' },
    onInsert: payload => inserts.push(payload)
  });

  ACCDS.open();
  await new Promise(r => setTimeout(r, 20));

  const rowsBefore = byId['ds-player-list'].children.filter(el => el.className === 'ds-player-row');
  assert.equal(rowsBefore.length, 2);
  const p1BtnA = rowsBefore[0].children[1].children[0];
  const p2BtnB = rowsBefore[1].children[1].children[1];

  // Trigger rapid consecutive clicks on two different players.
  const p1Save = p1BtnA.onclick();
  const p2Save = p2BtnB.onclick();
  await Promise.all([p1Save, p2Save]);
  await new Promise(r => setTimeout(r, 20));

  const rowsAfter = byId['ds-player-list'].children.filter(el => el.className === 'ds-player-row');
  assert.strictEqual(rowsAfter[0], rowsBefore[0], 'Player 1 row DOM node must be preserved');
  assert.strictEqual(rowsAfter[1], rowsBefore[1], 'Player 2 row DOM node must be preserved');
  assert.strictEqual(rowsAfter[1].children[1].children[1], p2BtnB, 'Player 2 button DOM node must not be recreated');
  assert.equal(inserts.length, 2);
  assert.equal(p1BtnA.classList.contains('selected'), true);
  assert.equal(p2BtnB.classList.contains('selected'), true);
  ACCDS.reset();
});


const linked=[{id:'p-1',game_name:'Demo',rank:'R1',acc_user_id:'u-1'}];
test('Personal signup uses one consistent message across the server resets',async()=>{
  let instant='2026-12-14T01:59:59Z';
  const {ACCDS,byId}=loadDS({roster:linked,ctx:{rank:'R1',role:'viewer'},now:()=>new Date(instant)});
  ACCDS.open();
  await new Promise(resolve=>setTimeout(resolve,20));
  const hint=byId['ds-my-reg-hint'],msg=byId['ds-my-reg-status'],badge=byId['ds-window-badge'];
  assert.match(badge.textContent,/non ancora aperte/);
  assert.match(msg.textContent,/lunedì/);
  assert.equal(hint.hidden,true);
  instant='2026-12-14T02:00:00Z';
  ACCDS.refreshClock();
  assert.equal(hint.hidden,false);
  assert.equal(msg.textContent,'');
  assert.equal(byId['ds-my-reg-buttons'].children[0].disabled,false);
  instant='2026-12-17T02:00:00Z';
  ACCDS.refreshClock();
  assert.equal(hint.hidden,true);
  assert.match(msg.textContent,/chiuse/);
  assert.equal(byId['ds-my-reg-buttons'].children[0].disabled,true);
});

test('Definitive formations never show an editable signup hint',async()=>{
  const {ACCDS,byId}=loadDS({roster:linked,locked:true});
  ACCDS.open();
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(byId['ds-window-badge'].textContent,'Formazioni definitive');
  assert.equal(byId['ds-my-reg-hint'].hidden,true);
  assert.equal(byId['ds-my-reg-status'].textContent,'');
});

test('Team buttons show a localized date only when the day changes, including after changing zone',async()=>{
  const ctx={timeZone:'Asia/Tokyo'};
  const {ACCDS,byId}=loadDS({roster:linked,ctx});
  ACCDS.open();
  await new Promise(resolve=>setTimeout(resolve,20));
  const times=()=>byId['ds-my-reg-buttons'].children.slice(0,2).map(b=>b.children[1].textContent);
  assert.match(times()[0],/20:00$/);
  assert.match(times()[1],/05:00\nsab.*19.*dic/);
  ctx.timeZone='Europe/Rome';
  ACCDS.refreshClock();
  assert.match(times()[1],/21:00$/);
});
