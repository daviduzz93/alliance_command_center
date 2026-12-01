/* ACC DS rotation history: saved battle rosters, with revisions; never tactical plans or scores. */
(function(root){'use strict';
const playerId=p=>typeof p==='string'?p:p?.id||p?.player_id||p?.playerId||null;
const slotOf=r=>String(r?.slot||'').toUpperCase();
function derive({live=[],manual=[],corrections=[],exclusions=[],registrations=[],plans=[],friday,players=[]}={}){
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
 const stats=new Map();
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
  if(statsForPlayer)statsForPlayer.lastDsRole=role==='starters'?'starter':role==='reserves'?'reserve':role==='starter'?'starter':'reserve';
 }
 // Four most recent *registered* DS opportunities, not four calendar weeks.
 // Consider only the last 30 days for historical priority; absences without
 // a saved result/roster or explicit exclusion remain UNKNOWN, not exclusions.
 const previous=date=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-7);return d.toISOString().slice(0,10)};
 const recent=[];let day=previous(friday);for(let i=0;i<4;i++){recent.push(day);day=previous(day)}
 const prior=recent[0],earlier=recent[1];
 for(const p of players){const obj=stats.get(p.id)||{selections:0,strongStarters:0,strongReserves:0};obj.reserveStreak=reserveByWeek.has(prior+'|'+p.id)?(reserveByWeek.has(earlier+'|'+p.id)?2:1):0;stats.set(p.id,obj)}
 const verifiedWeeks=new Set(recent.filter(date=>{
   const sides=new Set([...battles.values()].filter(r=>r.event_friday===date).map(r=>slotOf(r)));
   return sides.has('A')&&sides.has('B');
 }));
 const completeRecent=verifiedWeeks.size===4;
 const requested=new Map(), requestSide=new Map(), explicitExcluded=new Map(), excluded=new Set(), documented=new Map();
 const exclusionKeys=new Set();
 function addTo(map,id,date){if(!id||!recent.includes(date))return;if(!map.has(id))map.set(id,new Set());map.get(id).add(date)}
 for(const r of registrations){
  if(['a','b','both'].includes(String(r.availability||'').toLowerCase())){
   addTo(requested,r.player_id,r.event_friday);
   requestSide.set(r.player_id+'|'+r.event_friday,String(r.availability).toLowerCase());
  }
 }
 // If a player appears in a saved roster, attendance is verified even when
 // registration records are missing (legacy migrations).
 for(const date of recent)for(const id of weeklyAssigned.get(date)||[])addTo(requested,id,date);
 function noteExclusion(date,id){
  if(!id||!recent.includes(date)||(weeklyAssigned.get(date)||new Set()).has(id))return;
  const key=date+'|'+id;if(exclusionKeys.has(key))return;
  exclusionKeys.add(key);addTo(explicitExcluded,id,date);addTo(requested,id,date);
  documented.set(id,(documented.get(id)||0)+1);
 }
 for(const r of exclusions)noteExclusion(r.event_friday,r.player_id||r.id);
 for(const r of battles.values()){
  if(r.final_roster?.eligibility_complete!==true||!Array.isArray(r.final_roster?.eligible))continue;
  for(const id of r.final_roster.eligible)noteExclusion(r.event_friday,playerId(id));
 }
 for(const p of players){
  const obj=stats.get(p.id)||{selections:0,strongStarters:0,strongReserves:0};
  const opportunities=[...(requested.get(p.id)||[])].sort().reverse().slice(0,3).reverse();
  const attended=opportunities.filter(date=>(weeklyAssigned.get(date)||new Set()).has(p.id)).length;
  // A saved Team B lineup verifies B-only registrations even when the A lineup
  // was never saved. For "both" availability, absence is verifiable only when
  // BOTH sides are complete, otherwise the player may have joined the other side.
  const reliable=opportunities.filter(date=>{
   if(explicitExcluded.get(p.id)?.has(date)||(weeklyAssigned.get(date)||new Set()).has(p.id))return true;
   const sides=new Set([...battles.values()].filter(r=>r.event_friday===date).map(r=>slotOf(r)));
   const wanted=requestSide.get(p.id+'|'+date);
   return wanted==='a'?sides.has('A'):wanted==='b'?sides.has('B'):sides.has('A')&&sides.has('B');
  });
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
  const activeDates=[...(explicitExcluded.get(p.id)||[])];
  const unrecovered=activeDates.filter(date=>!recent.some(d=>d>date&&(weeklyAssigned.get(d)||new Set()).has(p.id))).length;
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
  obj.exclusionCount=documented.get(p.id)||0;
  obj.activeExclusions=unrecovered;
  obj.prevExcluded=unrecovered>0&&explicitExcluded.get(p.id)?.has(recent[0])===true;
  if(unrecovered>0)excluded.add(p.id);
  stats.set(p.id,obj);
 }
 return {stats,excluded,historyAvailable:battles.size>0,verifiedBattles:battles.size,verifiedPlans,lastFourComplete:completeRecent};
}
const api={derive};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSRotationHistory=api;
})(typeof window!=='undefined'?window:globalThis);
