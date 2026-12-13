const assert=require('node:assert/strict');
const hist=require('../site/ds-rotation-history.js');
const engine=require('../site/ds-lineups-engine.js');
const names=Array.from({length:38},(_,i)=>'p'+String(i).padStart(2,'0'));
const players=names.map((id,i)=>({id,game_name:id,availability:'b',t1_power:60_000_000-i*700_000,group:'rotation'}));
const dates=['2026-11-06','2026-11-13','2026-11-20','2026-11-27'];
const plans=[],regs=[],missed=new Map(names.map(n=>[n,0]));
for(const date of dates){
 for(const id of names)regs.push({event_friday:date,player_id:id,availability:'b'});
 const h=hist.derive({plans,registrations:regs.filter(r=>r.event_friday<date),players,friday:date});
 const p=players.map(x=>({...x,...h.stats.get(x.id)}));

 const r=engine.makeSingleTeam(p,'b',{starters:20,reserves:10,honorExclusions:true,mode:'competitive'});
 assert.equal(r.starters.length,20);assert.equal(r.reserves.length,10);assert.equal(r.excluded.length,8);
 const roster=[...r.starters,...r.reserves];
 const ids=new Set(roster.map(x=>x.id));assert.equal(ids.size,30);
 for(const id of names)if(!ids.has(id))missed.set(id,missed.get(id)+1);
 plans.push({event_friday:date,team:'a',plan:{starters:[{id:'other'}],reserves:[]}},
            {event_friday:date,team:'b',plan:{starters:r.starters.map(x=>({id:x.id})),reserves:r.reserves.map(x=>({id:x.id}))}});
}
const repeats=[...missed].filter(([,n])=>n>1);
assert.equal(repeats.length,0,'When 120 places are available across 4 weeks, 38 regular registrants should each have at least 3 call-ups; repeat exclusions: '+JSON.stringify(repeats));
console.log('PASS 38 regularly registered players, four weeks, no repeat exclusions, all >=3/4');
// Reserve counts as participation, including when same person never entered the battle scoreboard.
const h=hist.derive({plans,registrations:regs,players,friday:'2026-12-04'});
for(const id of names){assert.equal(h.stats.get(id).rotationOpportunities,3,'last 3 registered DS before next one');assert(h.stats.get(id).rotationParticipations>=2);}
console.log('PASS last-three-registration window and reserve participation');
