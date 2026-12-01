/* ACC Formazioni DS — preview engine v0.1 (no network, no persistence).
   Every participant appears in at most one event including reserves.
   Only explicitly answered 'a','b','both' may be scheduled. */
(function(root){'use strict';
const EVENTS=['a','b'],GROUPS=['core','strong','rotation','unrated'];
function validPower(p){const v=Number(p.t1_power);return Number.isFinite(v)&&v>0?v:null}
function tier(p){return p.group==='core'?0:p.group==='strong'?1:p.group==='rotation'?2:3}
function compatible(p,e){return p.availability==='both'||p.availability===e}
// Per-session dynamic tiers: old persistent core/strong tags are *preferences*,
// never permanent guarantees. No season-specific T1 thresholds.
const CORE_MAX=3, CORE_FRACTION=.10, STRONG_MAX=8;
const GROUP_TARGETS=Object.freeze({core:3,strong:8,rotation:19});
function dynamicGroups(eligible){
 // The core is determined by leadership/DS merit; among the remaining applicants
 // the strongest eight T1 profiles form Strong. The group names don't depend
 // on whether somebody is selected, so an excluded strong player is still Strong.
 const players=[...eligible];
 const merit=p=>Number.isFinite(Number(p.dsPerformance))?Number(p.dsPerformance):0;
 const byCore=(a,b)=>Number(b.group==='core')-Number(a.group==='core') ||
   merit(b)-merit(a) || (validPower(b)||0)-(validPower(a)||0) || String(a.id).localeCompare(String(b.id));
 const coreIds=new Set([...players].sort(byCore).slice(0,Math.min(CORE_MAX,players.length)).map(p=>p.id));
 const byStrong=(a,b)=>(validPower(b)||0)-(validPower(a)||0) ||
   merit(b)-merit(a) || Number(b.group==='strong')-Number(a.group==='strong') || String(a.id).localeCompare(String(b.id));
 const strongIds=new Set(players.filter(p=>!coreIds.has(p.id)).sort(byStrong).slice(0,STRONG_MAX).map(p=>p.id));
 return new Map(players.map(p=>[p.id,coreIds.has(p.id)?'core':strongIds.has(p.id)?'strong':validPower(p)===null?'unrated':'rotation']));
}
function withDynamicGroups(eligible){const byId=dynamicGroups(eligible);return eligible.map(p=>({...p,group:byId.get(p.id)}));}
// Only an uncompensated *recent* exclusion can affect ranking.
// Lifetime exclusionCount remains available for historical reports, never selection.
function rotationPriority(a,b,enabled=true){
 if(!enabled)return 0;
 // Protect the 3/4 signup target BEFORE T1. Never reset the sliding-window
 // miss count simply because a later call-up compensated an older exclusion.
 const risk=p=>Number(p.rotationAtRisk===true);
 const misses=p=>Math.max(0,Number(p.rotationKnownMisses)||0);
 const streak=p=>Math.max(0,Number(p.rotationMissStreak)||0);
 const pressure=p=>(p.rotationAtRisk===true||Number(p.rotationKnownMisses)>0||Number(p.activeExclusions)>0)?Math.max(0,Number(p.rotationDeficit)||0):0;
 const credit=p=>Math.max(0,Number(p.activeExclusions)||0);
 return risk(b)-risk(a) ||
  misses(b)-misses(a) ||
  streak(b)-streak(a) ||
  pressure(b)-pressure(a) ||
  credit(b)-credit(a);
}

function median(v){if(!v.length)return null;const x=[...v].sort((a,b)=>a-b);return (x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2}
function metrics(players){const a=players.map(validPower).filter(v=>v!==null);return {known:a.length,unknown:players.length-a.length,total:a.reduce((s,v)=>s+v,0),median:median(a)}}
function makeLineups(raw,opts={}){
 const starters=Math.max(1,Math.min(30,Number.isInteger(opts.starters)?opts.starters:20));
 const reserves=Math.max(0,Math.min(30-starters,Number.isInteger(opts.reserves)?opts.reserves:10));
 const capacity=starters+reserves;
 const mode=['balanced','competitive','rotation'].includes(opts.mode)?opts.mode:'balanced';
 const honorExclusions=true;
 const alternateStrong=opts.alternateStrong!==false;
 const warnings=[],errors=[],players=[],seen=new Set();
 for(const item of raw||[]){if(!item||!item.id)continue;
   if(seen.has(item.id)){errors.push('duplicate-player-id');continue}seen.add(item.id);
   if(!['a','b','both'].includes(item.availability))continue;
   players.push({...item,group:GROUPS.includes(item.group)?item.group:'rotation'});
 }
 const teams={a:[],b:[]};
 function add(p){const possible=EVENTS.filter(e=>compatible(p,e)&&teams[e].length<capacity);
   if(!possible.length)return false
   possible.sort((a,b)=>teams[a].length-teams[b].length ||
     metrics(teams[a]).total-metrics(teams[b]).total || EVENTS.indexOf(a)-EVENTS.indexOf(b));
   teams[possible[0]].push(p);return true;
 }
 function priority(a,b){return rotationPriority(a,b,honorExclusions) ||
   (mode==='rotation'?(Number(a.selections)||0)-(Number(b.selections)||0):0) ||
   (validPower(b)||0)-(validPower(a)||0)||String(a.id).localeCompare(String(b.id))}
 // Allocate places by recent rotation priority and T1 before assigning per-slot tiers.
 const sorted=[...players].sort((a,b)=>priority(a,b));
 for(const p of sorted)add(p);

 function split(roster){
   const core=roster.filter(p=>tier(p)===0).sort((a,b)=>(validPower(b)||0)-(validPower(a)||0));
   const strong=roster.filter(p=>tier(p)===1).sort((a,b)=>
     (alternateStrong?((Number(a.strongStarters)||0)-(Number(a.strongReserves)||0))-((Number(b.strongStarters)||0)-(Number(b.strongReserves)||0)):0) || (validPower(b)||0)-(validPower(a)||0));
   const rotated=roster.filter(p=>tier(p)>=2).sort((a,b)=>
     rotationPriority(a,b,honorExclusions)||
     (mode==='rotation'?(Number(a.selections)||0)-(Number(b.selections)||0):0)||
     (validPower(b)||0)-(validPower(a)||0)||String(a.id).localeCompare(String(b.id)));
   const chosen=[];for(const p of [...core,...strong,...rotated]){if(chosen.length===starters)break;chosen.push(p)}
   const ids=new Set(chosen.map(p=>p.id));return {starters:chosen,reserves:roster.filter(p=>!ids.has(p.id))};
 }
 // Improve the difference between starter lineups where there is enough verified T1 data.
 // Flexible players of the same group may exchange events; no person is added or lost.
 // This is an explainable heuristic, not a win probability or a tactical-skill model.
 function balanceCost(pair){const a=metrics(pair.a.starters),b=metrics(pair.b.starters);
  if(a.unknown||b.unknown||!a.known||!b.known)return null;
  return Math.abs(a.total-b.total)/Math.max(1,a.total+b.total)+
    Math.abs(a.median-b.median)/Math.max(1,a.median+b.median);
 }
 teams.a=withDynamicGroups(teams.a);teams.b=withDynamicGroups(teams.b);
 let events={a:split(teams.a),b:split(teams.b)};
 if(mode!=='competitive'&&teams.a.length===capacity&&teams.b.length===capacity&&balanceCost(events)!==null){
  for(let round=0;round<2;round++){
   const baseline=balanceCost(events);let bestCost=baseline,best=null;
   for(let i=0;i<teams.a.length;i++)for(let j=0;j<teams.b.length;j++){
    const p=teams.a[i],q=teams.b[j];if(p.availability!=='both'||q.availability!=='both'||p.group!==q.group)continue;
    const candidateA=teams.a.slice(),candidateB=teams.b.slice();candidateA[i]=q;candidateB[j]=p;
    const pair={a:split(candidateA),b:split(candidateB)},cost=balanceCost(pair);
    if(cost!==null&&cost<bestCost-1e-9){bestCost=cost;best={a:candidateA,b:candidateB,events:pair}}
   }
   if(!best)break;teams.a=best.a;teams.b=best.b;events=best.events;
  }
 }

 const assigned=new Set([...teams.a,...teams.b].map(p=>p.id));
 if(assigned.size!==teams.a.length+teams.b.length)errors.push('duplicate-between-events');
 for(const e of EVENTS){if(events[e].starters.length!==starters||events[e].reserves.length!==reserves)
   errors.push(`not-full-${e}:${events[e].starters.length}+${events[e].reserves.length}`);}
 const excluded=players.filter(p=>!assigned.has(p.id));
 // Never silently report a successful lineup if protected groups could not be placed.
 // Excluded players have no per-session tier. Historical core labels are preferences, not guarantees.
 for(const e of EVENTS)if(events[e].reserves.some(p=>p.group==='core'))errors.push('core-in-reserves-'+e);
 
 for(const e of EVENTS)if(events[e].starters.some(p=>!compatible(p,e))||events[e].reserves.some(p=>!compatible(p,e)))errors.push('availability-violation');
 if([...events.a.starters,...events.a.reserves,...events.b.starters,...events.b.reserves].some(p=>!players.some(x=>x.id===p.id)))errors.push('unknown-player');
 if([...events.a.starters,...events.a.reserves,...events.b.starters,...events.b.reserves].some(p=>validPower(p)===null))warnings.push('unknown-t1');
 if(players.length>capacity*2)warnings.push('available-but-excluded');
 if(alternateStrong&&[...teams.a,...teams.b].some(p=>p.group==='strong'&&!Number.isInteger(p.strongStarters)))warnings.push('missing-strong-history');
 return {events,excluded,errors:[...new Set(errors)],warnings:[...new Set(warnings)],complete:!errors.length,
  capacity:{starters,reserves},metrics:{a:metrics(events.a.starters),b:metrics(events.b.starters)},available:players.length};
}
// Generate an independent recommendation for one selected DS team.
// Never mutates the other team's selected players or requires its slots to be filled.
function makeSingleTeam(raw,side,opts={}){
 if(!EVENTS.includes(side))throw new Error('Invalid team');
 const startersLimit=Math.max(1,Math.min(20,Number.isInteger(opts.starters)?opts.starters:20));
 const reservesLimit=Math.max(0,Math.min(10,Number.isInteger(opts.reserves)?opts.reserves:10));
 const capacity=startersLimit+reservesLimit;
 const taken=new Set(opts.excludedIds||[]),seen=new Set();
 const mode=['balanced','competitive','rotation'].includes(opts.mode)?opts.mode:'balanced';
 // Rotation 3/4 is a fixed policy: the UI toggle cannot silently turn it off.
 const players=[];
 for(const p of raw||[]){if(!p?.id||seen.has(p.id)||taken.has(p.id)||!compatible(p,side))continue;
  seen.add(p.id);players.push({...p,group:GROUPS.includes(p.group)?p.group:'rotation'});
 }
 const ranked=withDynamicGroups(players),byId=new Map(ranked.map(p=>[p.id,p]));
 const fixedStarters=[...new Set(opts.fixedStarters||[])];
 const fixedReserves=[...new Set(opts.fixedReserves||[])];
 const fixedIds=new Set([...fixedStarters,...fixedReserves]);
 if(fixedIds.size!==fixedStarters.length+fixedReserves.length||fixedStarters.length>startersLimit||fixedReserves.length>reservesLimit||
    [...fixedIds].some(id=>!byId.has(id)))throw new Error('Invalid manually selected lineup');
 const groupValue=p=>p.group==='core'?0:p.group==='strong'?1:2;
 // Rank by unmet 3/4 before strength or labels. A reserve counts as called up.
 const rotation=(a,b)=>rotationPriority(a,b,true) ||
  (mode==='rotation'?(Number(a.selections)||0)-(Number(b.selections)||0):0);
 const tie=(a,b)=>groupValue(a)-groupValue(b) ||
  (validPower(b)||0)-(validPower(a)||0) || String(a.id).localeCompare(String(b.id));
 const best=(a,b)=>rotation(a,b)||tie(a,b);
 const first=(a,b)=>rotation(a,b)||tie(a,b);
 // Build the 30-person cohort first; labels are re-evaluated ON THAT COHORT.
 // A 3/8/19 composition must not be achieved by systematically excluding
 // overdue registered players from the 19 rotation places.
 const selected=[...fixedIds].map(id=>byId.get(id));
 const selectedIds=new Set(fixedIds);
 const candidates=ranked.filter(p=>!selectedIds.has(p.id));
 const quotaIssues=[];
 const groupOf=p=>p.group==='core'?'core':p.group==='strong'?'strong':'rotation';
 const riskScore=p=>Math.max(0,Number(p.rotationDeficit)||0);
 // Only evidence-backed missed invitations create a mandatory 3/4 recovery.
 // A first-time registrant has no earlier exclusions and must not automatically
 // displace established Strong players merely because 1/1 is not yet achieved.
 const mustProtect=p=>p.rotationAtRisk===true||
  (riskScore(p)>0&&(Number(p.rotationKnownMisses)>0||Number(p.activeExclusions)>0));
 const protectOrder=(a,b)=>rotation(a,b)||tie(a,b);
 const addSelected=p=>{if(!selectedIds.has(p.id)&&selected.length<capacity){selected.push(p);selectedIds.add(p.id)}};
 // Only documented 3/4 urgency is mandatory. A player who has never
 // registered before has no invented historical exclusion.
 const urgent=candidates.filter(mustProtect).sort(protectOrder);
 for(const p of urgent)addSelected(p);
 if(urgent.some(p=>!selectedIds.has(p.id)))quotaIssues.push('three-of-four-conflict:'+urgent.filter(p=>!selectedIds.has(p.id)).length);
 // The remaining seats must preserve competitive strength, particularly
 // high-power Strong players who should alternate starter/reserve roles.
 const topCompetitive=ranked.filter(p=>p.group==='core'||p.group==='strong').sort((a,b)=>groupValue(a)-groupValue(b)||(validPower(b)||0)-(validPower(a)||0));
 for(const p of topCompetitive)addSelected(p);
 // Complete from fair rotation priority and only then T1 as tie-breaker.
 for(const p of candidates.sort(best))addSelected(p);
 // Assign 3 Core, 8 Strong, 19 Rotation to the SELECTED 30 rather than
 // forcing 19 rotation players to compete over every historical exclusion.
 const selectedTiers=dynamicGroups(selected);
 const chosen=selected.map(p=>({...p,group:selectedTiers.get(p.id)||'rotation'}));
 const chosenById=new Map(chosen.map(p=>[p.id,p]));
 selected.splice(0,selected.length,...chosen);
 const excludedPriority=ranked.filter(p=>!selectedIds.has(p.id)&&mustProtect(p));
 if(excludedPriority.length&&!quotaIssues.some(x=>x.startsWith('three-of-four-conflict:')))
   quotaIssues.push('three-of-four-conflict:'+excludedPriority.length);
 const excludedTopStrength=ranked.filter(p=>!selectedIds.has(p.id)&&(p.group==='core'||p.group==='strong'));
 // A Strong omitted in favor of an unavoidable 3/4 recovery is surfaced
 // explicitly to the officer, not misreported as a normal rotation.
 const strengthWarnings=excludedTopStrength.length?['strong-displaced-by-rotation:'+excludedTopStrength.map(p=>p.game_name||p.name||p.id).join('|')]:[];
 const coreLockedReserve=fixedReserves.filter(id=>chosenById.get(id)?.group==='core');
 const starterSpace=startersLimit-fixedStarters.length;
 const additional=selected.filter(p=>!fixedIds.has(p.id));
 // Strong players with a starter streak move towards the reserve bench;
 // reserves should be promoted on their next call-up. This is not a guarantee
 // for an individual week's tactical lineup if the starter slots are required.
 const strongReservePreference=p=>{
  if(p.group!=='strong')return 0;
  if(p.lastDsRole==='reserve')return 3;
  if(p.lastDsRole==='starter')return -3;
  const st=Math.max(0,Number(p.strongStarters)||0),rs=Math.max(0,Number(p.strongReserves)||0);
  return rs-st;
 };
 const rankStarter=(a,b)=>{
  const g=groupValue(a)-groupValue(b);
  if(g)return g;
  if(a.group==='strong'&&b.group==='strong'){
   const alt=strongReservePreference(b)-strongReservePreference(a);
   if(alt)return alt;
  }
  return (validPower(b)||0)-(validPower(a)||0) || rotation(a,b) || String(a.id).localeCompare(String(b.id));
 };
 // Split the eight Strong call-ups between starter and reserve roles.
 // Without a protected reserve allocation, all eight Strong players would
 // automatically be starters and "alternation" would never happen.
 const totalStrong=selected.filter(p=>p.group==='strong').length;
 const fixedStrongStarters=fixedStarters.filter(id=>chosenById.get(id)?.group==='strong').length;
 const fixedStrongReserves=fixedReserves.filter(id=>chosenById.get(id)?.group==='strong').length;
 const targetStrongStarters=Math.min(totalStrong,Math.ceil(totalStrong/2));
 const extraStrongStarters=Math.max(0,Math.min(starterSpace,targetStrongStarters-fixedStrongStarters));
 const totalReserveSpace=reservesLimit-fixedReserves.length;
 const maxExtraStrongStarters=Math.max(0,totalStrong-fixedStrongStarters-fixedStrongReserves-Math.max(0,Math.min(totalReserveSpace,Math.floor(totalStrong/2)-fixedStrongReserves)));
 const strongStartCount=Math.min(extraStrongStarters,Math.max(0,maxExtraStrongStarters));
 const eligibleCore=additional.filter(p=>p.group==='core').sort(rankStarter);
 const eligibleStrong=additional.filter(p=>p.group==='strong').sort(rankStarter);
 const starterSelection=[...eligibleCore.slice(0,starterSpace),...eligibleStrong.slice(0,strongStartCount)];
 const starterUsed=new Set(starterSelection.map(p=>p.id));
 const starterRest=additional.filter(p=>!starterUsed.has(p.id)&&p.group!=='strong').sort(rankStarter);
 starterSelection.push(...starterRest.slice(0,Math.max(0,starterSpace-starterSelection.length)));
 // If all non-Strong slots are exhausted, complete from Strong rather than
 // leaving a starter seat empty, but don't silently remove manual locks.
 if(starterSelection.length<starterSpace){
  starterSelection.push(...eligibleStrong.filter(p=>!starterUsed.has(p.id)).slice(strongStartCount,strongStartCount+starterSpace-starterSelection.length));
 }
 const addedStarters=starterSelection.slice(0,starterSpace);
 const starterIds=new Set(addedStarters.map(p=>p.id));
 const addedReserves=additional.filter(p=>!starterIds.has(p.id)).slice(0,reservesLimit-fixedReserves.length);
 const starters=[...fixedStarters.map(id=>chosenById.get(id)),...addedStarters];
 const reserves=[...fixedReserves.map(id=>chosenById.get(id)),...addedReserves];
 const assignedIds=new Set([...starters,...reserves].map(p=>p.id));
 const excluded=ranked.filter(p=>!assignedIds.has(p.id));
 const composition={core:0,strong:0,rotation:0};
 for(const p of [...starters,...reserves])composition[p.group==='core'?'core':p.group==='strong'?'strong':'rotation']++;
 const warnings=[...strengthWarnings];
 for(const [group,target] of Object.entries(GROUP_TARGETS))if(composition[group]!==Math.round(target*capacity/30))
  warnings.push('quota-'+group+':'+composition[group]+'/'+Math.round(target*capacity/30));
 const coreLeftOut=excluded.some(p=>p.group==='core');
 if(coreLeftOut)warnings.push('core-not-assigned');
 if(coreLockedReserve.length)warnings.push('core-locked-in-reserves');
 // Report which protected 3/4 cases remain excluded rather than calling them
 // "successfully rotated". These conflicts can be unavoidable with locked picks.
 const atRiskExcluded=excluded.filter(p=>p.rotationAtRisk||Number(p.rotationDeficit)>0);
 if(atRiskExcluded.length)warnings.push('rotation-at-risk-excluded:'+atRiskExcluded.length);
 return {starters,reserves,addedStarters,addedReserves,available:ranked.length,excluded,
  groupComposition:composition,groupTargets:{...GROUP_TARGETS},atRiskExcluded,
  guaranteeErrors:[...quotaIssues,...(coreLockedReserve.length?['core-locked-in-reserves']:[])],
  warnings,complete:starters.length===startersLimit&&reserves.length===reservesLimit&&coreLockedReserve.length===0&&quotaIssues.length===0};
}
const api={EVENTS,GROUPS,makeLineups,makeSingleTeam,metrics,compatible,dynamicGroups,withDynamicGroups,CORE_MAX,CORE_FRACTION,GROUP_TARGETS};
if(typeof module==='object'&&module.exports)module.exports=api;
root.ACCLineupEngine=api;
})(typeof window!=='undefined'?window:globalThis);
