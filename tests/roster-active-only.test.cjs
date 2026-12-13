const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'site', 'roster.js'), 'utf8');
const index = fs.readFileSync(path.join(__dirname, '..', 'site', 'index.html'), 'utf8');
assert.match(src, /const visible=items\.filter\(p=>!p\.archived_at\)/);
assert.doesNotMatch(src, /const visible=\[\.\.\.items,\.\.\.virtual\]/);
assert.match(src, /items=\(data\|\|\[\]\)\.filter\(p=>!p\.archived_at\)/);
assert.match(index, /roster\.js\?v=roster-active-only-20261201/);
const m = src.match(/const visible=(items\.filter\(p=>!p\.archived_at\));const list=/);
assert.ok(m, 'Active Last War roster is the sole source of Members entries');
const input = [
  {game_name:'Rougenarde',rank:'R5',archived_at:null},
  {game_name:'BabaYaga',rank:'R4',archived_at:null},
  {game_name:'Demo Boss',rank:'R1',archived_at:'2026-11-15'},
  {game_name:'test123',rank:'R1',archived_at:'2026-11-15'}
];
const visible = vm.runInNewContext(m[1], {items:input});
assert.equal(visible.length, 2);
assert.equal(visible.filter(p=>p.rank==='R5').length,1);
assert.deepEqual(Array.from(visible.map(p=>p.game_name)),['Rougenarde','BabaYaga']);
assert.match(src, /const matches=self&&!pending&&!linked\?matchesForAccount/);
assert.match(src, /function showOfficerLinkPopup/);
console.log('PASS roster: archived test accounts excluded; one active R5; link tools retained; cache tag updated');
