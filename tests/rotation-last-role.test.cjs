const test = require('node:test');
const assert = require('node:assert/strict');
const { derive } = require('../site/ds-rotation-history');
const { makeSingleTeam } = require('../site/ds-lineups-engine');

const players = Array.from({length: 30}, (_, i) => ({
  id: 'p' + i, availability: 'a', group: i < 3 ? 'core' : 'rotation', t1_power: 100 - i
}));
const priorStarters = [...players.slice(0, 7), ...players.slice(11, 24)];
const priorReserves = [...players.slice(7, 11), ...players.slice(24)];
function previous(date, starters, reserves) {
  return {event_friday: date, team: 'A', plan: {starters, reserves}};
}
function history(plans) {
  return derive({friday: '2026-12-11', players, plans}).stats;
}

test('most recent saved role is read correctly in either direction', () => {
  const oldest = previous('2026-11-27', priorReserves, priorStarters);
  const recent = previous('2026-12-04', priorStarters, priorReserves);
  for (const plans of [[oldest, recent], [recent, oldest]]) {
    const stats = history(plans);
    assert.equal(stats.get('p3').lastDsRole, 'starter');
    assert.equal(stats.get('p7').lastDsRole, 'reserve');
    assert.equal(stats.get('p3').selections, 2);
    assert.equal(stats.get('p7').selections, 2);
  }
  assert.equal(history([]).get('p3').lastDsRole, undefined);
});

test('with four previous Strong reserves, the single-team generator promotes them', () => {
  const stats = history([previous('2026-12-04', priorStarters, priorReserves)]);
  const result = makeSingleTeam(players.map(p => ({...p, ...stats.get(p.id)})), 'a');
  assert.equal(result.complete, true);
  assert.equal(result.starters.length, 20);
  assert.equal(result.reserves.length, 10);
  assert.deepEqual(result.groupComposition, {core: 3, strong: 8, rotation: 19});
  assert.deepEqual(result.starters.filter(p=>p.group==='strong').map(p=>p.id).sort(), ['p10','p7','p8','p9']);
  assert.deepEqual(result.reserves.filter(p=>p.group==='strong').map(p=>p.id).sort(), ['p3','p4','p5','p6']);
});
