const assert=require('node:assert/strict');
const {test}=require('node:test');
const engine=require('../site/ds-lineups-engine.js');
const history=require('../site/ds-rotation-history.js');

test('first-time signup does not displace a strong established applicant as fake 3/4 emergency',()=>{
 const players=Array.from({length:30},(_,i)=>({id:'s'+i,game_name:'Strong '+i,availability:'b',group:'rotation',t1_power:51000000-i*500000,rotationAtRisk:false,rotationKnownMisses:0,rotationDeficit:0}));
 players.push({id:'new',game_name:'Newcomer',availability:'b',group:'rotation',t1_power:1000000,rotationAtRisk:false,rotationKnownMisses:0,rotationDeficit:1,rotationOpportunities:0});
 const result=engine.makeSingleTeam(players,'b');
 assert.equal(result.starters.length,20);
 assert.equal(result.reserves.length,10);
 assert.ok(result.excluded.some(p=>p.id==='new'),'a zero-history newcomer must not be mandatory 3/4 protection');
 assert.deepEqual(result.groupComposition,{core:3,strong:8,rotation:19});
});

test('missing Team A report cannot conceal a verified Team B exclusion',()=>{
 const players=[{id:'p1'},{id:'p2'}];
 const h=history.derive({friday:'2026-11-27',players,
 registrations:[{player_id:'p1',event_friday:'2026-11-20',availability:'b'}],
 plans:[{event_friday:'2026-11-20',team:'b',plan:{starters:[{id:'p2'}],reserves:[]}}]});
 const p=h.stats.get('p1');
 assert.equal(p.rotationKnownMisses,1);
 assert.equal(p.rotationAtRisk,true);
 assert.equal(p.rotationUnknownWeeks,0);
});

test('unverified both-team exclusion stays unknown if only Team B is saved',()=>{
 const h=history.derive({friday:'2026-11-27',players:[{id:'p1'}],
 registrations:[{player_id:'p1',event_friday:'2026-11-20',availability:'both'}],
 plans:[{event_friday:'2026-11-20',team:'b',plan:{starters:[],reserves:[]}}]});
 const p=h.stats.get('p1');
 assert.equal(p.rotationKnownMisses,0);
 assert.equal(p.rotationUnknownWeeks,1);
 assert.equal(p.rotationAtRisk,false);
});
