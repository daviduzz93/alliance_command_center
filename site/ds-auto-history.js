/* ACC v6.82: read-only, deterministic history projection from saved DS plans.
   A plan establishes assigned starters/reserves, not actual in-battle attendance.
   Exclusions require both plans AND stored registrations. */
(function(root){'use strict';
const ids=list=>[...new Set((Array.isArray(list)?list:[]).map(x=>typeof x==='string'?x:x?.id||x?.player_id||x?.playerId).filter(x=>typeof x==='string'&&x.length))];
const key=(date,slot)=>date+'|'+String(slot||'').toUpperCase();
function project({records=[],plans=[],registrations=[],exclusions=[],pendingLinks=[]}={}){
 // A pending roster link is a possible duplicate, not approval to merge identities.
 // For DS exclusion calculation only, treat the auto-created profile as the
 // existing roster player when a pending link explicitly names that profile.
 const aliases=new Map();
 for(const link of pendingLinks){
  if(!['pending','pending_confirmation'].includes(link?.status))continue;
  if(typeof link.duplicate_id!=='string'||typeof link.roster_id!=='string'||link.duplicate_id===link.roster_id)continue;
  aliases.set(link.duplicate_id,link.roster_id);
 }
 const canonical=x=>aliases.get(x)||x;
 const byKey=new Map(records.map(r=>[key(r.event_friday,r.slot),{...r}]));
 const weekPlans=new Map();
 for(const plan of plans){const slot=String(plan.team||'').toUpperCase(),date=plan.event_friday;
  if(!['A','B'].includes(slot)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date||''))continue;
  const st=ids(plan.plan?.starters),re=ids(plan.plan?.reserves);
  if(!st.length||st.length>20||re.length>10||new Set([...st,...re]).size!==st.length+re.length)continue;
  if(!weekPlans.has(date))weekPlans.set(date,new Map());weekPlans.get(date).set(slot,{starters:st,reserves:re});
  const k=key(date,slot),existing=byKey.get(k);
  if(existing){if(!existing.final_roster || !Array.isArray(existing.final_roster.starters)||!Array.isArray(existing.final_roster.reserves)){
   existing.final_roster={schema_version:1,starters:st,reserves:re,eligible:[]};existing.auto_plan=true;
  }}else byKey.set(k,{id:null,event_friday:date,slot,outcome:null,final_roster:{schema_version:1,starters:st,reserves:re,eligible:[]},auto_plan:true});
 }
 const calculated=[];
 for(const [date,teams] of weekPlans){
  const signups=registrations.filter(x=>x.event_friday===date&&['a','b','both'].includes(String(x.availability).toLowerCase()));
  for(const [slot,roster] of teams){const rec=byKey.get(key(date,slot));if(!rec?.auto_plan)continue;
   const eligible=signups.filter(x=>x.availability==='both'||String(x.availability).toUpperCase()===slot).map(x=>x.player_id);
   rec.final_roster.eligible=[...new Set([...roster.starters,...roster.reserves,...eligible])];
  }
  if(teams.has('A')&&teams.has('B')){
   const assigned=new Set([...teams.keys()].flatMap(slot=>{const x=byKey.get(key(date,slot))?.final_roster;return [...ids(x?.starters),...ids(x?.reserves)].map(canonical)}));
   for(const id of new Set(signups.map(x=>x.player_id))){if(id&&!assigned.has(canonical(id)))calculated.push({event_friday:date,player_id:id,derived:true})}
  }
 }
 const assignedByDate=new Map();for(const [date,teams] of weekPlans){assignedByDate.set(date,new Set([...teams.keys()].flatMap(slot=>{const x=byKey.get(key(date,slot))?.final_roster;return [...ids(x?.starters),...ids(x?.reserves)].map(canonical)})))}
 const ex=new Map();for(const x of exclusions){if(!x.event_friday||!x.player_id)continue; if(assignedByDate.get(x.event_friday)?.has(canonical(x.player_id)))continue;ex.set(key(x.event_friday,x.player_id),x)}
 for(const x of calculated)ex.set(key(x.event_friday,x.player_id),x);
 return {records:[...byKey.values()].sort((a,b)=>b.event_friday.localeCompare(a.event_friday)||a.slot.localeCompare(b.slot)),exclusions:[...ex.values()],derivedExclusions:calculated};
}
// Explicitly confirmed rosters override tactical-only rosters; final reports still win in project().
function mergeLineups(plans=[], confirmed=[]){
 const all=new Map(plans.map(p=>[key(p.event_friday,p.team),p]));
 for(const r of confirmed){
  if(!['a','b'].includes(r.team)||!Array.isArray(r.lineup?.starters)||!r.lineup.starters.length||!Array.isArray(r.lineup?.reserves))continue;
  all.set(key(r.event_friday,r.team),{event_friday:r.event_friday,team:r.team,plan:r.lineup});
 }
 return [...all.values()];
}
const api={project,ids,mergeLineups};root.ACCDSAutoHistory=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
