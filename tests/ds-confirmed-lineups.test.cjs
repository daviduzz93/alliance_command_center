const test=require('node:test');
const assert=require('node:assert/strict');
const history=require('../site/ds-auto-history.js');
const rotation=require('../site/ds-rotation-history.js');
const event_friday='2026-12-11';
const registrations=['alice','bob','chris','dana'].map(player_id=>({event_friday,player_id,availability:'both'}));
const lineup={starters:['bob'],reserves:['chris']};
const A={event_friday,team:'a',plan:{starters:['alice'],reserves:[]}};
test('confirmed B appears without tactics, reserve counts, exclusion is derived without inventing result',()=>{
 const plans=history.mergeLineups([A],[{event_friday,team:'b',lineup}]);
 const p=history.project({plans,registrations});
 assert.equal(p.records.length,2);
 const b=p.records.find(x=>x.slot==='B');
 assert.equal(b.outcome,null);
 assert.deepEqual(b.final_roster.reserves,['chris']);
 assert.deepEqual(p.derivedExclusions.map(x=>x.player_id),['dana']);
 const r=rotation.derive({plans,registrations,exclusions:p.exclusions,friday:'2026-12-18',players:registrations.map(x=>({id:x.player_id}))});
 assert.equal(r.stats.get('dana').activeExclusions,1);
 assert.equal(r.stats.get('chris').lastDsRole,'reserve');
});
test('drafts never appear and no exclusions are inferred with one team',()=>{
 const p=history.project({plans:[A],registrations,drafts:[{event_friday,assignments:{b:lineup}}]});
 assert.equal(p.records.length,1);assert.equal(p.derivedExclusions.length,0);
});
test('finalized battle wins over both tactical and confirmed lineups',()=>{
 const plans=history.mergeLineups([A,{event_friday,team:'b',plan:{starters:['dana'],reserves:[]}}],[{event_friday,team:'b',lineup}]);
 assert.deepEqual(plans[1].plan,lineup);
 const records=[{event_friday,slot:'B',id:'report',outcome:'victory',final_roster:{starters:['bob'],reserves:['dana']}}];
 const p=history.project({records,plans,registrations});
 assert.deepEqual(p.records.find(x=>x.slot==='B').final_roster,records[0].final_roster);
 assert.deepEqual(p.derivedExclusions.map(x=>x.player_id),['chris']);
});
