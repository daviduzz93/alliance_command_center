const assert=require('node:assert/strict');
const e=require('../site/ds-lineups-engine.js');
const players=(n,side='a')=>Array.from({length:n},(_,i)=>({id:side+i,availability:side,game_name:'P'+i,t1_power:50e6-i*400000,group:'rotation'}));
for(const n of [0,1,4,20,30,38,39,40,41,100]){
 const g=e.dynamicGroups(players(n));
 assert.equal([...g.values()].filter(x=>x==='core').length,Math.min(3,n));
 assert.equal([...g.values()].filter(x=>x==='strong').length,Math.min(n>=40?4:n>=38?6:8,Math.max(0,n-3)));
}
let r=e.makeSingleTeam(players(38),'a');
assert.deepEqual(r.groupComposition,{core:3,strong:6,rotation:21});
assert.equal(r.starters.length,20);assert.equal(r.reserves.length,10);
assert.equal(r.starters.filter(x=>x.group==='core').length,3);
assert.equal(r.guaranteeErrors.length,0);
// Explicit preferences have a voice without turning power into fixed admission.
let p=players(38);p[37].group='core';
assert.ok(e.dynamicGroups(p).get(p[37].id)==='core');
console.log('PASS dynamic core, strong and rotation quotas by applicant count, core starters, saved preference');
