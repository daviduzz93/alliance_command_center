const {test}=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../site/ds-lineups-engine');
const history=require('../site/ds-rotation-history');
const date=i=>new Date(Date.parse('2026-01-02')+604800000*i).toISOString().slice(0,10);
const roster=Array.from({length:45},(_,i)=>({id:'p'+String(i).padStart(2,'0'),t1_power:80-i,availability:'a'}));

function simulation(players){
 const plans=[],registrations=[];
 let i=0;
 function preview(available=players,reversed=false){
  const copy=rows=>reversed?[...rows].reverse():rows;
  const h=history.derive({friday:date(i),players:copy(players),plans:copy(plans),registrations:copy(registrations)});
  const team=engine.makeSingleTeam(copy(available).map(p=>({...p,...h.stats.get(p.id)})),'a');
  return {queue:h.queue,team,stats:h.stats,miss:team.excluded.map(p=>p.id)};
 }
 function confirm(available,team){
  for(const p of available)registrations.push({event_friday:date(i),player_id:p.id,availability:'a'});
  plans.push({event_friday:date(i++),team:'a',plan:{starters:team.starters.map(p=>p.id),reserves:team.reserves.map(p=>p.id)}});
 }
 return {preview,confirm};
}

test('38 regular players, 24 DS, queue continues across six cycle boundaries',()=>{
 const people=roster.slice(0,38),sim=simulation(people);
 const rotation=people.slice(9).map(p=>p.id);
 const counts=new Map(rotation.map(id=>[id,0]));
 for(let i=0;i<24;i++){
  const {miss,team}=sim.preview();
  assert.equal(new Set(sim.preview().queue).size,sim.preview().queue.length);
  assert.deepEqual(miss,Array.from({length:8},(_,j)=>rotation[(8*i+j)%rotation.length]));
  assert.deepEqual(miss,sim.preview(people,true).miss);
  for(const id of miss)counts.set(id,counts.get(id)+1);
  sim.confirm(people,team);
 }
 assert.equal(Math.max(...counts.values()),7);
 assert.equal(Math.min(...counts.values()),6);
});

test('manual exclusion, absence, protected return, newcomer and temporary Strong promotion',()=>{
 const people=roster.slice(0,38),sim=simulation(roster);
 const {team}=sim.preview(people);
 const manual=team.reserves.find(p=>p.group==='rotation');
 team.reserves[team.reserves.indexOf(manual)]=team.excluded[0];
 sim.confirm(people,team);
 const prior=sim.preview(people);
 assert.equal(prior.stats.get(manual.id).activeExclusions,1);
 const promoted=people.find(p=>p.id===prior.miss[0]);
 const pool=people.filter(p=>p.id!==manual.id).map(p=>p===promoted?{...p,groupPreference:'strong',group:'strong'}:p);
 const next=sim.preview(pool);
 assert(!next.miss.includes(promoted.id));
 sim.confirm(pool,next.team);
 const after=sim.preview([...people,roster[38]]);
 assert(!after.miss.includes(manual.id));
 assert(!after.miss.includes(roster[38].id));
 assert.equal(after.stats.get(manual.id).rotationOpportunities,1);
 assert.equal(after.stats.get(roster[38].id).firstSignup,true);
 assert.equal(after.miss[0],promoted.id);
});

test('variable signups across 480 simulated DS, no consecutive individual exclusions',()=>{
 let failures=0;
 for(let seed=251;seed<=270;seed++){
  const sim=simulation(roster),prior=new Set();
  let state=seed;
  for(let i=0;i<24;i++){
   const people=roster.filter((_,j)=>j<11||(state=state*16807%2147483647)/2147483647<.72).slice(0,40);
   const {miss,team,stats}=sim.preview(people);
   for(const {id} of people){
    const outside=miss.includes(id),p=stats.get(id);
    assert(!(outside&&prior.has(id)));
    if(i%4===3&&p.rotationOpportunities===3&&p.rotationKnownMisses+Number(outside)>1)failures++;
    if(outside)prior.add(id);else prior.delete(id);
   }
   sim.confirm(people,team);
  }
 }
 assert(failures<=2);
});
