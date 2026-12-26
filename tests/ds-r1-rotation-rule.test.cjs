const test=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../site/ds-lineups-engine.js');
const hist=require('../site/ds-rotation-history.js');
const pool=side=>Array.from({length:31},(_,i)=>({id:side+i,availability:side,rank:i===0?'R1':'R2',t1_power:100000000-i*1000000,rotationAtRisk:i===0,activeExclusions:i===0?1:0}));
const names=r=>[...r.starters,...r.reserves].map(p=>p.id);
for(const mode of ['balanced','competitive','rotation'])test('R1 ignored only when configured: '+mode,()=>{
 for(const side of ['a','b']){
  const rows=pool(side);
  const on=engine.makeSingleTeam(rows,side,{mode,excludeR1:true});
  assert.equal(on.available,30);assert.equal(names(on).length,30);assert.ok(!names(on).includes(side+'0'));assert.equal(on.excluded.length,0);
  assert.ok(names(engine.makeSingleTeam(rows,side,{mode})).includes(side+'0'));
  assert.ok(names(engine.makeSingleTeam(rows.map(p=>({...p,rank:'R2'})),side,{mode,excludeR1:true})).includes(side+'0'));
 }
 const both=engine.makeLineups([...pool('a'),...pool('b')],{mode,excludeR1:true});
 assert.equal(both.complete,true);assert.ok(!names(both.events.a).includes('a0'));assert.ok(!names(both.events.b).includes('b0'));
});
test('disciplinary week is not counted as ordinary exclusion after promotion',()=>{
 const date='2026-12-25',friday='2027-01-01';
 const registrations=['sanctioned','ordinary','played'].map(player_id=>({event_friday:date,player_id,availability:'a'}));
 const manual=[{id:'m',event_friday:date,slot:'A',final_roster:{starters:['played'],reserves:[],eligible:['sanctioned','ordinary','played'],eligibility_complete:true}}];
 const disciplinaryExclusions=[{event_friday:date,player_id:'sanctioned'}];
 const h=hist.derive({friday,registrations,manual,disciplinaryExclusions,exclusions:[{event_friday:date,player_id:'sanctioned'}],players:registrations.map(r=>({id:r.player_id,rank:'R2'}))});
 assert.equal(h.stats.get('sanctioned').activeExclusions,0);assert.equal(h.stats.get('sanctioned').rotationKnownMisses,0);
 assert.equal(h.stats.get('ordinary').activeExclusions,1);assert.equal(h.stats.get('played').selections,1);
});
