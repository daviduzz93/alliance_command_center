const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const tactical = require('../site/ds-tactical.js');
const flowSrc = fs.readFileSync(path.join(__dirname, '..', 'site', 'acc-ui-flow.js'), 'utf8');
const lineupsSrc = fs.readFileSync(path.join(__dirname, '..', 'site', 'ds-lineups.js'), 'utf8');

test('DS built-in strategies are trimmed to the 4 core presets and preserve custom strategy upsert', () => {
  tactical.clearCustomStrategies();
  assert.deepEqual(
    tactical.STRATEGIES.map(s => s.id),
    ['balanced', 'hospital_defense', 'refinery_pressure', 'mobile_disruption']
  );

  const ok = tactical.upsertCustomStrategy({
    id: 'custom-12345678',
    name: 'STANDARD',
    why: 'Custom alliance plan',
    phases: tactical.STRATEGIES[0].phases
  });
  assert.equal(ok, true);
  assert.equal(tactical.STRATEGIES.length, 5);
  assert.equal(tactical.STRATEGIES[4].name, 'STANDARD');
  tactical.clearCustomStrategies();
  assert.equal(tactical.STRATEGIES.length, 4);
});

test('DS formations syncs custom strategies and refreshes the Building Assignments picker', () => {
  assert.match(flowSrc, /if\(active==='formations'\)\{[^}]*syncSharedStrategies\(\)/);
  assert.match(flowSrc, /window\.ACCSyncSharedStrategies=syncSharedStrategies/);
  assert.match(lineupsSrc, /root\.ACCSyncSharedStrategies\?\.\(\)/);
  assert.match(lineupsSrc, /if\(simpleTab==='map'\)simpleRender\(\)/);
  assert.match(lineupsSrc, /strategies\.filter\(s=>String\(s\.id\|\|''\)\.startsWith\('custom-'\)\)/);
});
