/* ACC DS rotation history from verified rosters, independent of scores. */
(function(root){'use strict';
const playerId=p=>typeof p==='string'?p:p?.id||p?.player_id||p?.playerId||null;
const slotOf=r=>String(r?.slot||'').toUpperCase();
function derive({live=[],manual=[],corrections=[],exclusions=[],disciplinaryExclusions=[],registrations=[],plans=[],friday,players=[]}={}){
 const revisions=new Map();
 for(const c of corrections){const key=c.source+':'+c.source_id;const old=revisions.get(key);if(!old||Number(c.revision)>Number(old.revision))revisions.set(key,c)}
 const battles=new Map();
 // Manual import is a fallback; registered battles take precedence for the same Friday/slot.
 for(const [source,records] of [['manual',manual],['live',live]])for(const row of records){
  if(!row?.id||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(row.event_friday||'')||row.event_friday>=friday||!['A','B'].includes(slotOf(row)))continue;
  const fix=revisions.get(source+':'+row.id),roster=fix?fix.final_roster:row.final_roster;
  if(!roster||!Array.isArray(roster.starters)||!Array.isArray(roster.reserves))continue;
  battles.set(row.event_friday+'|'+slotOf(row),{...row,final_roster:roster,source});
 }
 // Saved lineups are the authoritative roster when no finalized battle report exists.
 // A later report/correction wins over the saved plan for the same week and team.
 let verifiedPlans=0;
 for(const p of plans){
  const side=String(p?.team||'').toUpperCase(), date=p?.event_friday;
  if(!date||date>=friday||!['A','B'].includes(side)||!Array.isArray(p.plan?.starters)||!Array.isArray(p.plan?.reserves))continue;
  if(!battles.has(date+'|'+side)){
   battles.set(date+'|'+side,{event_friday:date,slot:side,final_roster:{starters:p.plan.starters,reserves:p.plan.reserves},source:'saved_plan'});
   verifiedPlans++;
  }
 }
 const selected=new Map(), reserveByWeek=new Set(), weeklyAssigned=new Map();
 for(const r of battles.values()){
  const weekSet=weeklyAssigned.get(r.event_friday)||new Set();weeklyAssigned.set(r.event_friday,weekSet);
  for(const kind of ['starters','reserves'])for(const entry of r.final_roster[kind]){
   const id=playerId(entry);if(!id)continue;
   weekSet.add(id);
   const key=r.event_friday+'|'+id,was=selected.get(key);
   if(!was||kind==='starters')selected.set(key,kind);
  }
 }
 const stats=new Map(),turns=new Map();
 for(const [key,kind] of selected){const id=key.substring(11),old=stats.get(id)||{selections:0,strongStarters:0,strongReserves:0};old.selections++;
  if(kind==='starters')old.strongStarters++;else{old.strongReserves++;reserveByWeek.add(key)}stats.set(id,old)}
 // Preserve the most recent verified role, independently from the total
 // number of starts and reserves. Only a recorded roster establishes a role.
 const recentAssignment=new Map();
 for(const [key,kind] of selected){
  const date=key.slice(0,10),id=key.slice(11),old=recentAssignment.get(id);
  if(!old||date>old.date)recentAssignment.set(id,{date,kind});
 }
 for(const [id,role] of recentAssignment){
  const statsForPlayer=stats.get(id);
  if(statsForPlayer)statsForPlayer.lastDsRole=role.kind==='starters'?'starter':'reserve';
 }
 const statsApi=root.ACCDSHistoryStats||require('./ds-history-stats.js');
 const cycle=statsApi.cycleFor([...live,...manual,...plans].map(r=>r.event_friday),friday);
 const previous=date=>new Date(Date.parse(date)-7*86400000).toISOString().slice(0,10);
 const prior=previous(friday),earlier=previous(prior);
 const recent=[];
 for(let day=prior;day>=cycle.start;day=previous(day))recent.push(day);
 const completeRecent=recent.length===3&&recent.every(date=>['A','B'].every(side=>battles.has(date+'|'+side)));
 const requested=new Map(), requestSide=new Map(), explicitExcluded=new Map(), excluded=new Set();
 const exclusionKeys=new Set();
 const disciplinaryKeys=new Set(disciplinaryExclusions.map(r=>r.event_friday+'|'+r.player_id));
 const sanctioned=(date,id)=>disciplinaryKeys.has(date+'|'+id)&&!weeklyAssigned.get(date)?.has(id);
 function addTo(map,id,date){if(!id||!date||date>=friday)return;if(!map.has(id))map.set(id,new Set());map.get(id).add(date)}
 for(const r of registrations){
  if(!sanctioned(r.event_friday,r.player_id)&&['a','b','both'].includes(String(r.availability||'').toLowerCase())){
   addTo(requested,r.player_id,r.event_friday);
   requestSide.set(r.player_id+'|'+r.event_friday,String(r.availability).toLowerCase());
  }
 }
 // If a player appears in a saved roster, attendance is verified even when
 // registration records are missing (legacy migrations).
 for(const date of weeklyAssigned.keys())for(const id of weeklyAssigned.get(date)||[])addTo(requested,id,date);
 function noteExclusion(date,id){
  if(!id||!date||date>=friday||sanctioned(date,id)||(weeklyAssigned.get(date)||new Set()).has(id))return;
  const key=date+'|'+id;if(exclusionKeys.has(key))return;
  exclusionKeys.add(key);addTo(explicitExcluded,id,date);addTo(requested,id,date);
 }
 for(const r of exclusions)noteExclusion(r.event_friday,r.player_id||r.id);
 for(const r of battles.values()){
  if(r.final_roster?.eligibility_complete!==true||!Array.isArray(r.final_roster?.eligible))continue;
  for(const id of r.final_roster.eligible)noteExclusion(r.event_friday,playerId(id));
 }
 for(const p of players){
  const obj=stats.get(p.id)||{selections:0,strongStarters:0,strongReserves:0};
  const verifiedDates=[...(requested.get(p.id)||[])].sort();
  const opportunities=verifiedDates.filter(date=>recent.includes(date));
  // A saved Team B lineup verifies B-only registrations even when the A lineup
  // was never saved. For "both" availability, absence is verifiable only when
  // BOTH sides are complete, otherwise the player may have joined the other side.
  const known=verifiedDates.filter(date=>{
   if(explicitExcluded.get(p.id)?.has(date)||(weeklyAssigned.get(date)||new Set()).has(p.id))return true;
   const sides=new Set(['A','B'].filter(side=>battles.has(date+'|'+side)));
   const wanted=requestSide.get(p.id+'|'+date);
   return wanted==='a'?sides.has('A'):wanted==='b'?sides.has('B'):sides.has('A')&&sides.has('B');
  });
  // Carry only the last verified unrecouped absence across resets.
  // Only a verified first appearance and verified exclusions change queue order.
  for(const date of known){
   if(!turns.has(date))turns.set(date,{join:[],miss:new Set()});
   if(date===known[0])turns.get(date).join.push(p.id);
   if(!weeklyAssigned.get(date)?.has(p.id))turns.get(date).miss.add(p.id);
  }
  obj.firstSignup=!known.length;
  const last=known.at(-1);
  const unrecovered=last&&!weeklyAssigned.get(last)?.has(p.id)?1:0;
  const reliable=known.filter(date=>recent.includes(date));
  obj.reserveStreak=reserveByWeek.has(prior+'|'+p.id)?(reserveByWeek.has(earlier+'|'+p.id)?2:1):0;
  const reliableAttended=reliable.filter(date=>(weeklyAssigned.get(date)||new Set()).has(p.id)).length;
  const missed=reliable.length-reliableAttended;
  const unknown=opportunities.length-reliable.length;
  // Include the current signup in the four-opportunity projection.
  const projectedCount=reliable.length+1;
  const target=Math.ceil(projectedCount*.75);
  // No documented miss means no accrued 3/4 recovery debt; new signups are
  // not counted as "one missed" merely because the current battle has not run.
  const shortfallIfSkipped=missed>0?Math.max(0,target-reliableAttended):0;
  const shortfallIfSelected=Math.max(0,target-reliableAttended-1);
  const dates=[...reliable].sort().reverse();
  let missStreak=0;for(const date of dates){if((weeklyAssigned.get(date)||new Set()).has(p.id))break;missStreak++}
  obj.cycleNumber=cycle.number;
  obj.lastFour=recent.filter(date=>(weeklyAssigned.get(date)||new Set()).has(p.id)).length;
  obj.eligibleWeeks=reliable.length;
  obj.rotationTarget=target;
  obj.rotationDeficit=shortfallIfSkipped;
  obj.rotationShortfallIfSelected=shortfallIfSelected;
  obj.rotationKnownMisses=missed;
  obj.rotationUnknownWeeks=unknown;
  obj.rotationParticipations=reliableAttended;
  obj.rotationOpportunities=reliable.length;
  obj.rotationMissStreak=missStreak;
  obj.rotationAtRisk=missed>0 && shortfallIfSkipped>0;
  obj.lastFourComplete=completeRecent;
  obj.belowThreeOfFour=obj.rotationAtRisk;
  obj.exclusionCount=missed;
  obj.activeExclusions=unrecovered;
  obj.prevExcluded=unrecovered>0;
  if(unrecovered>0)excluded.add(p.id);
  stats.set(p.id,obj);
 }
 // Front of the queue is next to sit out. A stable partition preserves
 // the relative order of simultaneous exclusions, including across cycles.
 let queue=[];
 for(const date of [...turns.keys()].sort()){
  const {join,miss}=turns.get(date);
  queue.push(...join.sort());
  queue=[...queue.filter(id=>!miss.has(id)),...queue.filter(id=>miss.has(id))];
 }
 queue.push(...players.filter(p=>stats.get(p.id).firstSignup).map(p=>p.id).sort());
 queue.forEach((id,index)=>{stats.get(id).queuePosition=index+1});
 return {queue,cycle,stats,excluded,historyAvailable:battles.size>0,verifiedBattles:battles.size,verifiedPlans,lastFourComplete:completeRecent};
}
const api={derive};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSRotationHistory=api;
})(typeof window!=='undefined'?window:globalThis);
