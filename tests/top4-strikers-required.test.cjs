const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const e=require('../site/ds-lineups-engine.js');
const rows=Array.from({length:38},(_,i)=>({id:'p'+i,availability:'b',group:'rotation',t1_power:60e6-i*700000,
 rotationAtRisk:i>=28,rotationKnownMisses:i>=28?2:0,rotationDeficit:i>=28?1:0}));
let result=e.makeSingleTeam(rows,'b');
assert.equal(result.starters.length,20);assert.equal(result.reserves.length,10);
for(let i=28;i<38;i++)assert.ok([...result.starters,...result.reserves].some(x=>x.id==='p'+i),'3/4 risk prioritised');
// No forced TOP4 rule in DS call-up: strong tactical players are picked
// for Strikers among starters AFTER forming the roster.
result=e.makeSingleTeam(rows,'b',{fixedReserves:['p0']});
assert.ok(result.reserves.some(x=>x.id==='p0'));
const ui=fs.readFileSync(path.join(__dirname, '../site/ds-lineups.js'),'utf8');
assert.doesNotMatch(ui,/TOP4_IN_RESERVES|TOP4_MISSING_STARTER_SLOTS/);
assert.match(ui,/3\/4/);
console.log('PASS 3/4 priority is not defeated by arbitrary top-four starter rule');
