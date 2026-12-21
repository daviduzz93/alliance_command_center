const {test}=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../site/ds-lineups-engine');
const history=require('../site/ds-rotation-history');
const stats=require('../site/ds-history-stats');
const date=i=>new Date(Date.parse('2026-11-06')+i*7*86400000).toISOString().slice(0,10);
const roster=(n,side='a')=>Array.from({length:n},(_,i)=>({id:side+i,availability:side,t1_power:60-i}));
for(let n=30;n<=40;n++)test(n+' applicants, three fixed cycles without scores',()=>{
 const players=roster(n),plans=[],registrations=[];
 let prior=[],calls=new Map();
 for(let i=0;i<12;i++){
  const friday=date(i);
  const h=history.derive({players,plans,registrations,friday});
  assert.equal(h.cycle.position,i%4+1);
  const rows=players.map(p=>({...p,...h.stats.get(p.id)}));
  const result=engine.makeSingleTeam(rows,'a');
  assert(result.complete);
  assert.equal(result.starters.filter(p=>p.group==='core').length,3);
  assert.equal(result.starters.filter(p=>p.group==='strong').length,n===40?2:n>=38?3:4);
  assert.equal(result.reserves.filter(p=>p.group==='strong').length,n===40?2:n>=38?3:4);
  const {starters,reserves,excluded}=result;
  for(const p of [...starters,...reserves]){
   if(i&&p.group==='strong')assert.equal(p.lastDsRole,starters.includes(p)?'reserve':'starter');
   calls.set(p.id,(calls.get(p.id)||0)+1);
  }
  assert(!excluded.some(p=>prior.includes(p.id)));
  prior=excluded.map(p=>p.id);
  registrations.push(...players.map(p=>({player_id:p.id,availability:'a',event_friday:friday})));
  plans.push({event_friday:friday,team:'a',plan:{starters:starters.map(p=>p.id),reserves:reserves.map(p=>p.id)}});
  if(i%4===3){
   assert.equal(calls.size,n);
   assert(Math.min(...calls.values())>=2);
   assert.equal([...calls.values()].filter(x=>x<3).length,({37:2,38:3,39:6,40:7})[n]||0);
   calls.clear();
  }
 }
});
test('miss survives reset and inactivity, reserve clears it',()=>{
 const players=[{id:'p'}],plans=[{event_friday:date(0),team:'b',plan:{starters:['z'],reserves:[]}}];
 const exclusions=[{event_friday:date(3),player_id:'p'}];
 const derive=i=>history.derive({players,plans,exclusions,friday:date(i)}).stats.get('p');
 assert.equal(derive(6).activeExclusions,1);
 assert.equal(derive(6).rotationOpportunities,0);
 plans.push({event_friday:date(6),team:'a',plan:{starters:['x'],reserves:['p']}});
 assert.equal(derive(7).activeExclusions,0);
 assert.equal(derive(7).rotationParticipations,1);
});
test('both teams count once, occasional reserve is 1/1 without a failing mark',()=>{
 const records=[0,1,2,3].flatMap(i=>['A','B'].map(slot=>({event_friday:date(i),slot,final_roster:{starters:['z'],reserves:i===3&&slot==='B'?['p']:[],eligible:[]}})));
 const r=stats.calculate(records,[{id:'p'}]);
 assert.equal(r.cycle.position,4);
 assert.equal(r.players[0].opportunities,1);
 assert.equal(r.players[0].lastFour,1);
 assert.equal(r.players[0].meetsThreeOfFour,null);
 assert.equal(stats.cycleFor([date(5),date(0)],date(5)).position,2);
});
test('strong split balances power, joint generation is unique and keeps missing T1 eligible',()=>{
 const players=[...roster(30),...roster(30,'b')];
 players[29].t1_power=null;
 const result=engine.makeLineups(players);
 assert(result.complete);
 const ids=new Set();
 for(const team of Object.values(result.events)){
  const total=list=>list.filter(p=>p.group==='strong').reduce((n,p)=>n+p.t1_power,0);
  assert.equal(total(team.starters),total(team.reserves));
  for(const p of [...team.starters,...team.reserves])ids.add(p.id);
 }
 assert.equal(ids.size,60);
});
test('a protected group with a missing T1 retains its place and manual conflicts stay visible',()=>{
 const players=roster(38);
 Object.assign(players[37],{t1_power:null,group:'strong',groupPreference:'strong'});
 const result=engine.makeSingleTeam(players,'a');
 assert([...result.starters,...result.reserves].some(p=>p.id==='a37'&&p.group==='strong'));
 const pinned=engine.makeSingleTeam(players,'a',{fixedStarters:players.slice(11,31).map(p=>p.id)});
 assert.equal(pinned.complete,false);
 assert(pinned.guaranteeErrors.includes('protected-manual-conflict'));
 assert.equal(pinned.starters[0].id,'a11');
});
test('newest correction supersedes the earlier roster for rotation, independent of input order',()=>{
 const players=[{id:'p'}];
 const live=[{id:'match',slot:'A',event_friday:date(0),final_roster:{starters:['z'],reserves:[]}}];
 const corrections=[2,1].map(revision=>({revision,source:'live',source_id:'match',final_roster:{starters:['z'],reserves:revision===2?['p']:[]}}));
 for(const order of [corrections,[...corrections].reverse()]){
  const h=history.derive({players,live,corrections:order,friday:date(1)});
  assert.equal(h.stats.get('p').rotationParticipations,1);
 }
});
test('40-player rule counts unique eligible players for each side independently',()=>{
 const players=roster(40,'b');
 const full=engine.makeSingleTeam(players,'b');
 assert.deepEqual(full.groupComposition,{core:3,strong:4,rotation:23});
 assert.equal(full.minimumShortfall,7);
 const partial=engine.makeSingleTeam([...players,players[0],...roster(1)],'b',{excludedIds:['b39']});
 assert.deepEqual(partial.groupTargets,{core:3,strong:6,rotation:21});
 const split=engine.makeLineups([...roster(20),...roster(20,'b')]);
 for(const team of Object.values(split.events)){
  assert.equal([...team.starters,...team.reserves].filter(p=>p.group==='strong').length,8);
 }
});
