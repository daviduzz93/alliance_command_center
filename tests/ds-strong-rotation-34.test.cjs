const assert=require('node:assert/strict');
const e=require('../site/ds-lineups-engine.js');
const hist=require('../site/ds-rotation-history.js');
const players=Array.from({length:38},(_,i)=>({id:'p'+i,game_name:'p'+i,availability:'b',t1_power:50_000_000-i*1_000_000,group:'rotation'}));
// Deterministic top-T1 strong classification, excluding three core slots.
const groups=e.dynamicGroups(players);
assert.equal([...groups.values()].filter(x=>x==='core').length,3);
assert.equal([...groups.values()].filter(x=>x==='strong').length,6);
assert.equal(groups.get('p7'),'strong','7th strongest must be classified Strong');
const initial=e.makeSingleTeam(players,'b');
assert.equal(initial.starters.length,20);assert.equal(initial.reserves.length,10);
assert(initial.starters.some(p=>p.id==='p7')||initial.reserves.some(p=>p.id==='p7'),'Strong ranked #7 must be called up where rotation pressure permits');
// Alternation must promote Strong players who were reserves, and hold back those
// who started in the last event when starter places are competitive.
const alternation=players.map(p=>({...p,lastDsRole:p.id==='p7'?'starter':'reserve',strongStarters:p.id==='p7'?2:0,strongReserves:p.id==='p7'?0:1}));
const a=e.makeSingleTeam(alternation,'b');
assert(a.reserves.some(p=>p.id==='p7'),'Two consecutive starts should prefer reserve for Strong when possible');
// A player below 3/4 should be protected even ahead of stronger candidates.
const atRisk=players.map(p=>({...p,rotationAtRisk:p.id==='p37',rotationKnownMisses:p.id==='p37'?2:0,rotationDeficit:p.id==='p37'?2:0}));
const protectedTeam=e.makeSingleTeam(atRisk,'b');
assert([...protectedTeam.starters,...protectedTeam.reserves].some(p=>p.id==='p37'),'3/4 risk must override T1 strength');
// Officer locks are never silently overwritten.
const locks=e.makeSingleTeam(players,'b',{fixedReserves:['p0'],fixedStarters:['p35']});
assert(locks.reserves.some(p=>p.id==='p0')&&locks.starters.some(p=>p.id==='p35'));
console.log('PASS Strong T1, 3/4 protection, alternation, officer locks');
