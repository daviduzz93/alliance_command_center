/* ACC DS Formazioni v0.4: officer-only tactical PREVIEW. No storage, no game-verified skill ratings.
   Original catalogue v1.4 quotas; deterministic maximum-weight matching with optional MANUAL
   player preference, NEVER inferred from T1 or group classification. No finalization. */
(function(root){'use strict';
const PHASES=['start_0_10','middle_10_25','final_25_30'];
const STRATEGIES=[{"id":"balanced","phases":{"start_0_10":{"hospital_1":2,"hospital_2":2,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":2,"mercenary":2},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":1,"mercenary":1,"boxes":2}}},{"id":"hospital_defense","phases":{"start_0_10":{"hospital_1":2,"hospital_2":2,"hospital_3":3,"hospital_4":3,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":2,"mercenary":2},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":1,"mercenary":1,"boxes":2}}},{"id":"refinery_pressure","phases":{"start_0_10":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":4,"refinery_2":4,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":3,"refinery_2":3,"info":1,"science":1,"silo":6,"arsenal":1,"mercenary":1},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":3,"refinery_2":3,"info":1,"science":1,"silo":6,"boxes":2}}},{"id":"attrition","phases":{"start_0_10":{"hospital_1":2,"hospital_2":2,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":2,"hospital_2":2,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":2,"arsenal":2,"mercenary":2},"final_25_30":{"hospital_1":1,"hospital_2":2,"hospital_3":2,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":1,"mercenary":1,"boxes":2}}},{"id":"economic_control","phases":{"start_0_10":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":4,"refinery_2":4,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":4,"refinery_2":4,"info":2,"science":1,"silo":3,"arsenal":1,"mercenary":1},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":3,"refinery_2":3,"info":2,"science":1,"silo":4,"boxes":3}}},{"id":"delayed_silo","phases":{"start_0_10":{"hospital_1":2,"hospital_2":2,"hospital_3":1,"hospital_4":1,"refinery_1":3,"refinery_2":3,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":2,"hospital_4":2,"refinery_1":3,"refinery_2":3,"info":1,"science":1,"arsenal":1,"mercenary":1,"mobile":4},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":6,"boxes":4}}},{"id":"anti_silo","phases":{"start_0_10":{"hospital_1":2,"hospital_2":2,"hospital_3":2,"hospital_4":2,"refinery_1":2,"refinery_2":2,"info":2,"science":2,"mobile":4},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":8,"arsenal":1,"mercenary":1},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":7,"boxes":3}}},{"id":"mobile_disruption","phases":{"start_0_10":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":2,"science":2,"mobile":8},"middle_10_25":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"arsenal":1,"mercenary":1,"mobile":4},"final_25_30":{"hospital_1":1,"hospital_2":1,"hospital_3":1,"hospital_4":1,"refinery_1":2,"refinery_2":2,"info":1,"science":1,"silo":4,"boxes":4,"mobile":2}}}];
const BUILTIN_STRATEGIES_COUNT=STRATEGIES.length;
function validCustomStrategy(st){
 if(!st||typeof st.id!=='string'||!/^custom-[a-z0-9-]{6,80}$/.test(st.id)||typeof st.name!=='string'||!st.name.trim()||typeof st.why!=='string'||!st.why.trim())return false;
 for(const phase of PHASES){const q=st.phases?.[phase];if(!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).some(k=>!Object.prototype.hasOwnProperty.call(BUILDINGS,k)||!Number.isInteger(q[k])||q[k]<0||q[k]>20)||Object.values(q).reduce((a,b)=>a+b,0)!==20)return false;
  if(phase==='start_0_10'&&['silo','arsenal','mercenary'].some(k=>(q[k]||0)>0))return false;
 }return true;
}
function addCustomStrategy(st){if(!validCustomStrategy(st))return false;if(STRATEGIES.some(x=>x.id===st.id))return false;STRATEGIES.push({id:st.id,name:st.name,why:st.why,descriptions:st.descriptions||{},phases:st.phases,revision:st.revision||1});return true;}
function clearCustomStrategies(){STRATEGIES.splice(BUILTIN_STRATEGIES_COUNT);}
function upsertCustomStrategy(st){if(!validCustomStrategy(st))return false;const existing=STRATEGIES.findIndex(x=>x.id===st.id);if(existing>=BUILTIN_STRATEGIES_COUNT)STRATEGIES.splice(existing,1);return addCustomStrategy(st);}
function loadPersonalStrategies(){if(typeof localStorage==='undefined')return 0;let list=[];try{list=JSON.parse(localStorage.getItem('acc-personal-ds-strategies-v2')||'[]')}catch{}if(!Array.isArray(list))return 0;let count=0;for(const st of list.slice(0,100))if(addCustomStrategy(st))count++;return count;}
const BUILDINGS={"hospital_1":"Field Hospital 1","hospital_2":"Field Hospital 2","hospital_3":"Field Hospital 3","hospital_4":"Field Hospital 4","refinery_1":"Oil Refinery 1","refinery_2":"Oil Refinery 2","info":"Info Center","science":"Science Hub","mobile":"Strikers / Mobile Team","silo":"Nuclear Silo","arsenal":"Arsenal","mercenary":"Mercenary Factory","boxes":"Supply Boxes"};
// Priority-first strategy model: quotas are derived automatically and kept in the
// legacy 20-slot schema for compatibility with existing shared strategy RPCs.
const BLOCKED_BY_PHASE={start_0_10:new Set(['silo','arsenal','mercenary','boxes']),middle_10_25:new Set(['boxes']),final_25_30:new Set()};
// Reference alliance points per second for the classic Desert Storm map.
// Distinguish earned battlefield points from strategic utility.
const BUILDING_EFFECTS=Object.freeze({
 hospital_1:{pointsPerSec:30,effect:'healing',healingUnitsPer10Sec:15},
 hospital_2:{pointsPerSec:30,effect:'healing',healingUnitsPer10Sec:15},
 hospital_3:{pointsPerSec:30,effect:'healing',healingUnitsPer10Sec:15},
 hospital_4:{pointsPerSec:30,effect:'healing',healingUnitsPer10Sec:15},
 refinery_1:{pointsPerSec:50,effect:'points'},
 refinery_2:{pointsPerSec:50,effect:'points'},
 info:{pointsPerSec:10,effect:'alliance_points_bonus',pointsBonus:0.10},
 science:{pointsPerSec:10,effect:'teleport_cooldown',cooldownReduction:0.5},
 silo:{pointsPerSec:80,effect:'points'},
 arsenal:{pointsPerSec:10,effect:'allied_hero_stats',combatModifier:0.15},
 mercenary:{pointsPerSec:10,effect:'enemy_hero_stats',combatModifier:-0.15},
 mobile:{pointsPerSec:0,effect:'mobile_strikers'},
 boxes:{pointsPerSec:0,effect:'recover_plunderable_points'}
});
function buildingUtility(key,phase,options={}){
 const spec=BUILDING_EFFECTS[key];
 if(!spec||BLOCKED_BY_PHASE[phase]?.has(key))return 0;
 const controlled=Array.isArray(options.controlledBuildings)?options.controlledBuildings:
 Object.keys(BUILDING_EFFECTS).filter(k=>k!==key&&!['boxes','mobile'].includes(k)&&!BLOCKED_BY_PHASE[phase].has(k));
 const otherIncome=controlled.reduce((sum,k)=>sum+(BUILDING_EFFECTS[k]?.pointsPerSec||0),0);
 // Tactical effects are heuristic, NOT fabricated conversions into game points.
 const effect={healing:0.24,teleport_cooldown:phase==='start_0_10'?0.42:0.22,
  allied_hero_stats:0.34,enemy_hero_stats:0.34,
  mobile_strikers:phase==='start_0_10'?0.44:0.20,
  recover_plunderable_points:phase==='final_25_30'?0.45:0.12}[spec.effect]||0;
 const amplifier=spec.effect==='alliance_points_bonus'?otherIncome*spec.pointsBonus/80:0;
 return spec.pointsPerSec/80+effect+amplifier;
}
function buildingBreakdown(key,phase,options={}){
 const spec=BUILDING_EFFECTS[key];if(!spec)return null;
 return {building:key,...spec,estimatedUtility:buildingUtility(key,phase,options)};
}
function priorityWeight(key,index,count,phase){
 // Officer's priority dominates, while objective points and tactical value
 // determine how heavily each priority should be reinforced.
 return Math.max(0.05,(count-index)/count*0.68+buildingUtility(key,phase)*0.32);
}
function strategyPriority(st,phase){
 const saved=st?.descriptions?.priority_order?.all||st?.descriptions?.priority_order?.[phase];
 const supported=Object.keys(BUILDINGS).filter(k=>!BLOCKED_BY_PHASE[phase].has(k));
 if(Array.isArray(saved))return [...new Set(saved)].filter(k=>supported.includes(k));
 // Backward compatibility for historical fixed-quota strategies.
 return Object.entries(st?.phases?.[phase]||{}).filter(([k,n])=>supported.includes(k)&&Number(n)>0)
  .sort((a,b)=>Number(b[1])-Number(a[1])||supported.indexOf(a[0])-supported.indexOf(b[0])).map(([k])=>k);
}
// Stable November 6 baseline: 4 Strikers + two defenders on every initial building.
// Strategies rank IMPORTANCE and T1 allocations, rather than changing garrison size.
const INITIAL_BUILDING_QUOTAS=Object.freeze({mobile:4,hospital_1:2,hospital_2:2,hospital_3:2,hospital_4:2,refinery_1:2,refinery_2:2,info:2,science:2});
function quotaFromPriority(priority,phase,total=20){
 if(phase==='start_0_10'&&total===20)return {...INITIAL_BUILDING_QUOTAS};

 const allowed=[...new Set(priority)].filter(k=>Object.prototype.hasOwnProperty.call(BUILDINGS,k)&&!BLOCKED_BY_PHASE[phase].has(k));
 if(!allowed.length||total<allowed.length)return null;
 const quotas=Object.fromEntries(allowed.map(k=>[k,1]));let remaining=total-allowed.length;
 // The first goals carry progressively more weight; secondary buildings retain a garrison.
 // A linear weighting avoids starving middle-tier objectives.
 const weights=allowed.map((key,i)=>priorityWeight(key,i,allowed.length,phase));
 const sum=weights.reduce((a,b)=>a+b,0);
 const exact=weights.map(w=>remaining*w/sum);
 const floors=exact.map(Math.floor);
 floors.forEach((n,i)=>quotas[allowed[i]]+=n);
 remaining-=floors.reduce((a,b)=>a+b,0);
 const fractions=exact.map((v,i)=>({i,f:v-floors[i]})).sort((a,b)=>b.f-a.f||a.i-b.i);
 for(let i=0;i<remaining;i++)quotas[allowed[fractions[i].i]]++;
 // The dedicated striker squad is a stable tactical unit, not an ordinary
 // garrison to be reshuffled between phases.
 if(phase==='start_0_10'&&allowed.includes('mobile')&&quotas.mobile<4){
  for(let n=quotas.mobile;n<4;n++){
   const donor=[...allowed].filter(k=>k!=='mobile'&&quotas[k]>1)
    .sort((a,b)=>allowed.indexOf(b)-allowed.indexOf(a))[0];
   if(!donor)break;
   quotas[donor]--;quotas.mobile++;
  }
 }
 return quotas;
}
const FINAL_COUNTERS=['none','delayed_silo','anti_silo'];
const PREFERENCES=['unknown','defense','attack','support','mobility'];
function typeFor(b){if(b.startsWith('hospital_'))return 'defense';if(b==='boxes')return 'mobility';if(b==='mobile')return 'attack';if(b.startsWith('refinery_')||b==='silo')return 'attack';return 'support'}
function hungarianMax(matrix){
 const n=matrix.length;if(!n)return [];
 const mx=Math.max(...matrix.flat());
 const u=Array(n+1).fill(0),v=Array(n+1).fill(0),p=Array(n+1).fill(0),way=Array(n+1).fill(0);
 for(let i=1;i<=n;i++){
  p[0]=i;let j0=0;const minv=Array(n+1).fill(Infinity),used=Array(n+1).fill(false);
  do{
   used[j0]=true;const i0=p[j0];let delta=Infinity,j1=0;
   for(let j=1;j<=n;j++)if(!used[j]){
    const cur=(mx-matrix[i0-1][j-1])-u[i0]-v[j];
    if(cur<minv[j]){minv[j]=cur;way[j]=j0}
    if(minv[j]<delta){delta=minv[j];j1=j}
   }
   for(let j=0;j<=n;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta}
   j0=j1;
  }while(p[j0]!==0);
  do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0);
 }
 const assignment=Array(n).fill(-1);
 for(let j=1;j<=n;j++)if(p[j]>0)assignment[p[j]-1]=j-1;
 return assignment;
}
// After the initial phase, no global reassignment is allowed: only small,
// explicit detachments are moved to newly available objectives.
function phaseTransition(previous,phase,strategy,players,finalCounter='none'){
 const result=previous.map(x=>({...x}));
 const playerById=new Map(players.map(p=>[p.id,p]));
 const order=strategyPriority(strategy,phase);
 const priority=key=>{const idx=order.indexOf(key);return idx===-1?-1:order.length-idx;};
 const moves=[];
 const reserved=new Set();
 const move=(item,to)=>{const from=item.building;if(from===to)return;item.building=to;item.slot=result.filter(x=>x.building===to).length-1;reserved.add(item.playerId);moves.push({playerId:item.playerId,from,to});};
 // Only the existing striker squad can be directed to the Silo. When the
 // strategy does not prioritize the Silo, it stays on its previous mission.
 if(phase==='middle_10_25'&&order.includes('silo')){
  const mobile=result.filter(x=>x.building==='mobile').sort((a,b)=>(Number(playerById.get(b.playerId)?.t1_power)||0)-(Number(playerById.get(a.playerId)?.t1_power)||0));
  const strikerSilo=priority('silo')>=priority('mobile')&&priority('silo')>0;
  if(strikerSilo)for(const item of mobile.slice(0,4))move(item,'silo');
 }
 // For Arsenal and Mercenary Factory move only one defender each from the
 // lowest-priority garrison, but never from Strikers or an existing Silo.
 if(phase==='middle_10_25')for(const destination of ['arsenal','mercenary']){
  if(!order.includes(destination))continue;
  const counts=new Map();for(const item of result)counts.set(item.building,(counts.get(item.building)||0)+1);
  const candidates=result.filter(x=>!reserved.has(x.playerId)&&!['mobile','silo','boxes','arsenal','mercenary'].includes(x.building)&&counts.get(x.building)>1);
  candidates.sort((a,b)=>priority(a.building)-priority(b.building)||Number(playerById.get(a.playerId)?.t1_power||0)-Number(playerById.get(b.playerId)?.t1_power||0)||String(a.playerId).localeCompare(String(b.playerId)));
  if(candidates[0])move(candidates[0],destination);
 }
 // The two supply-box collectors are detached from lower-priority buildings
 // only when the final phase uses Supply Boxes. Never break the Strikers.
 if(phase==='final_25_30'&&order.includes('boxes')){
  for(let i=0;i<2;i++){
   const counts=new Map();for(const item of result)counts.set(item.building,(counts.get(item.building)||0)+1);
   const candidates=result.filter(x=>!reserved.has(x.playerId)&&!['mobile','silo','boxes','arsenal','mercenary'].includes(x.building)&&counts.get(x.building)>1);
   candidates.sort((a,b)=>priority(a.building)-priority(b.building)||Number(playerById.get(a.playerId)?.t1_power||0)-Number(playerById.get(b.playerId)?.t1_power||0)||String(a.playerId).localeCompare(String(b.playerId)));
   if(candidates[0])move(candidates[0],'boxes');
  }
 }
 return {items:result,moves};
}
function planEvent(starters,strategyId,preferences={},options={}){
 const strategy=STRATEGIES.find(x=>x.id===strategyId);
 if(!strategy)return {error:'invalid-strategy',phases:{}};
 const finalCounter=options.finalCounter||'none';
 if(!FINAL_COUNTERS.includes(finalCounter))return {error:'invalid-final-counter',phases:{}};
 if(!Array.isArray(starters)||starters.length!==20||new Set(starters.map(p=>p.id)).size!==20||starters.some(p=>!p?.id))return {error:'twenty-distinct-starters-required',phases:{}};
 const players=[...starters].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 const phase=PHASES[0],quotas=effectiveQuotas(strategy,phase,finalCounter);
 const positions=Object.entries(quotas).flatMap(([building,count])=>Array.from({length:count},(_,slot)=>({building,slot})));
 if(positions.length!==20||positions.some(p=>!BUILDINGS[p.building]))return {error:'invalid-catalogue-quota',phases:{}};
 const strengths=players.map(p=>Math.max(0,Number(p.t1_power)||0)).filter(Boolean).sort((a,b)=>a-b);
 const minPower=strengths[0]||0,maxPower=strengths[strengths.length-1]||0;
 const order=strategyPriority(strategy,phase);
 const scores=players.map(p=>positions.map(({building},j)=>{
  const pref=PREFERENCES.includes(preferences[p.id])?preferences[p.id]:'unknown';
  const prefMatch=pref==='unknown'?0:pref===typeFor(building)?4:-1;
  const rank=Math.max(0,order.indexOf(building));
  const importance=priorityWeight(building,rank,Math.max(1,order.length),phase);
  const t1=Math.max(0,Number(p.t1_power)||0);
  const strength=minPower>0&&maxPower>minPower&&t1>0?(t1-minPower)/(maxPower-minPower):0.5;
  return prefMatch+(importance*strength*32)-(j*0.000001);
 }));
 const match=hungarianMax(scores);
 const first=players.map((p,i)=>({playerId:p.id,name:p.game_name||p.name||String(p.id),...positions[match[i]],manual:false}));
 const middle=phaseTransition(first,'middle_10_25',strategy,players,finalCounter);
 const end=phaseTransition(middle.items,'final_25_30',strategy,players,finalCounter);
 const phases={start_0_10:first,middle_10_25:middle.items,final_25_30:end.items};
 const plan={strategyId,finalCounter,phases,movements:{middle_10_25:middle.moves,final_25_30:end.moves},manualPreferenceCount:players.filter(p=>PREFERENCES.includes(preferences[p.id])&&preferences[p.id]!=='unknown').length};
 const problems=validateEvent(starters,plan);return problems.length?{error:problems.join(';'),phases:{}}:plan;
}
function effectiveQuotas(strategy,phase,counter){
 const active=phase==='final_25_30'&&counter&&counter!=='none'?STRATEGIES.find(s=>s.id===counter):strategy;
 return quotaFromPriority(strategyPriority(active,phase),phase)||active.phases[phase];
}
function validateEvent(starters,plan){const errors=[];const ids=new Set(starters.map(p=>p.id));const strategy=STRATEGIES.find(x=>x.id===plan?.strategyId);if(!strategy)return ['invalid-strategy'];
 if(!FINAL_COUNTERS.includes(plan?.finalCounter||'none'))return ['invalid-final-counter'];
 for(const phase of PHASES){const items=plan?.phases?.[phase];if(!Array.isArray(items)||items.length!==20){errors.push('incomplete-'+phase);continue;}
  const unique=new Set(items.map(x=>x.playerId));if(unique.size!==20||items.some(x=>!ids.has(x.playerId)||!BUILDINGS[x.building]))errors.push('ineligible-player-'+phase);
  if(phase==='start_0_10'){
   if(items.some(x=>['silo','arsenal','mercenary','boxes'].includes(x.building)))errors.push('early-central-building');
   const counts={};for(const x of items)counts[x.building]=(counts[x.building]||0)+1;
   for(const [key,n] of Object.entries(effectiveQuotas(strategy,phase,plan.finalCounter)))if((counts[key]||0)!==n)errors.push('initial-quota-'+key);
  }
  if(phase==='middle_10_25'&&items.some(x=>x.building==='boxes'))errors.push('early-boxes');
 }
 // Manual assignment swaps may adjust who moves, but a generated plan must not
 // silently shuffle the entire roster between phases.
 if(plan.movements){for(let i=1;i<PHASES.length;i++){
   const previous=plan.phases[PHASES[i-1]]||[],current=plan.phases[PHASES[i]]||[];
   const byId=new Map(previous.map(x=>[x.playerId,x.building]));
   const changed=current.filter(x=>byId.get(x.playerId)!==x.building);
   if(changed.length>(i===1?6:2))errors.push('excessive-movements-'+PHASES[i]);
 }}
 return [...new Set(errors)];
}
function swapAssignments(plan,phase,playerA,playerB,starters){if(!PHASES.includes(phase)||playerA===playerB)return {error:'invalid-swap'};
 const items=plan?.phases?.[phase];if(!Array.isArray(items))return {error:'missing-phase'};
 const first=items.find(x=>x.playerId===playerA),second=items.find(x=>x.playerId===playerB);if(!first||!second)return {error:'non-starter'};
 const next={...plan,phases:{...plan.phases,[phase]:items.map(item=>item.playerId===playerA?{...item,building:second.building,slot:second.slot,manual:true}:item.playerId===playerB?{...item,building:first.building,slot:first.slot,manual:true}:item)}};
 const problems=validateEvent(starters,next);return problems.length?{error:problems.join(';')}:next;
}
const api={PHASES,STRATEGIES,BUILTIN_STRATEGIES_COUNT,validCustomStrategy,addCustomStrategy,loadPersonalStrategies,clearCustomStrategies,upsertCustomStrategy,FINAL_COUNTERS,BUILDINGS,PREFERENCES,planEvent,validateEvent,swapAssignments,typeFor,effectiveQuotas,strategyPriority,quotaFromPriority,phaseTransition,BUILDING_EFFECTS,buildingUtility,buildingBreakdown,INITIAL_BUILDING_QUOTAS};
if(typeof module==='object'&&module.exports)module.exports=api;
root.ACCTactical=api;
})(typeof window!=='undefined'?window:globalThis);
