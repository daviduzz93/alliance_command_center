/* ACC Formazioni DS — preview engine v0.1 (no network, no persistence).
   Every participant appears in at most one event including reserves.
   Only explicitly answered 'a','b','both' may be scheduled. */
(function(root){'use strict';
const EVENTS=['a','b'],GROUPS=['core','strong','rotation','unrated'];
function validPower(p){const v=Number(p.t1_power);return Number.isFinite(v)&&v>0?v:null}
function compatible(p,e){return p.availability==='both'||p.availability===e}
// Per-session dynamic tiers: old persistent core/strong tags are *preferences*,
// never permanent guarantees. No season-specific T1 thresholds.
const CORE_MAX=3, CORE_FRACTION=.10;
const GROUP_TARGETS=Object.freeze({core:3,strong:8,rotation:19});
// Count eligible applicants in this team only, after deduplication and exclusions.
function targetsFor(count){
 if(count<38)return GROUP_TARGETS;
 const strong=count>=40?4:6;
 return {core:CORE_MAX,strong,rotation:30-CORE_MAX-strong};
}
function dynamicGroups(eligible){
 // The core is determined by leadership/DS merit; among the remaining applicants
 // the top T1 profiles form Strong. The group names don't depend
 // on whether somebody is selected, so an excluded strong player is still Strong.
 const players=[...eligible];
 const merit=p=>Number.isFinite(Number(p.dsPerformance))?Number(p.dsPerformance):0;
 const byCore=(a,b)=>Number(b.group==='core')-Number(a.group==='core') ||
   Number(a.groupPreference==='strong')-Number(b.groupPreference==='strong') ||
   merit(b)-merit(a) || (validPower(b)||0)-(validPower(a)||0) || String(a.id).localeCompare(String(b.id));
 const coreIds=new Set([...players].sort(byCore).slice(0,Math.min(CORE_MAX,players.length)).map(p=>p.id));
 const byStrong=(a,b)=>Number(b.groupPreference==='strong')-Number(a.groupPreference==='strong') ||
   (validPower(b)||0)-(validPower(a)||0) ||
   merit(b)-merit(a) || Number(b.group==='strong')-Number(a.group==='strong') || String(a.id).localeCompare(String(b.id));
 const strongIds=new Set(players.filter(p=>!coreIds.has(p.id)).sort(byStrong).slice(0,targetsFor(players.length).strong).map(p=>p.id));
 return new Map(players.map(p=>[p.id,coreIds.has(p.id)?'core':strongIds.has(p.id)?'strong':validPower(p)===null?'unrated':'rotation']));
}
function withDynamicGroups(eligible){const byId=dynamicGroups(eligible);return eligible.map(p=>({...p,group:byId.get(p.id)}));}
// Recovery survives a cycle boundary. Other comparisons use this cycle only.
function rotationPriority(a,b){
 const debt=p=>Number(p.activeExclusions>0||p.prevExcluded===true);
 if(Number.isInteger(a.queuePosition)&&Number.isInteger(b.queuePosition)){
  return debt(b)-debt(a)||b.rotationKnownMisses-a.rotationKnownMisses||Number(b.firstSignup)-Number(a.firstSignup)||
   b.queuePosition-a.queuePosition;
 }
 const misses=p=>Number(p.rotationKnownMisses)||0;
 const rate=p=>p.rotationOpportunities>0?p.rotationParticipations/p.rotationOpportunities:1;
 return debt(b)-debt(a)||misses(b)-misses(a)||rate(a)-rate(b)||
  Number(b.rotationAtRisk===true)-Number(a.rotationAtRisk===true);
}

// There are at most eight Strong players. Compare every feasible split,
// preferring role changes, then the smallest difference in total known power.
function balancedStrong(pool,count,fixed){
 let best=[],changes=-Infinity,gap=Infinity;
 const total=metrics([...pool,...fixed]).total;
 for(let mask=0;mask<2**pool.length;mask++){
  const starters=pool.filter((_,i)=>mask&(1<<i));
  if(starters.length!==count)continue;
  const score=starters.reduce((n,p)=>n+(p.lastDsRole==='reserve'?1:p.lastDsRole==='starter'?-1:0),0);
  const delta=Math.abs(total-2*metrics([...starters,...fixed.filter(p=>p.fixedStarter)]).total);
  if(score>changes||score===changes&&delta<gap){best=starters;changes=score;gap=delta}
 }
 return best;
}

function median(v){if(!v.length)return null;const x=[...v].sort((a,b)=>a-b);return (x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2}
function metrics(players){const a=players.map(validPower).filter(v=>v!==null);return {known:a.length,unknown:players.length-a.length,total:a.reduce((s,v)=>s+v,0),median:median(a)}}
function makeLineups(raw,opts={}){
 const starters=Math.max(1,Math.min(20,Number.isInteger(opts.starters)?opts.starters:20));
 const reserves=Math.max(0,Math.min(10,Number.isInteger(opts.reserves)?opts.reserves:10));
 const capacity=starters+reserves;
 const mode=['balanced','competitive','rotation'].includes(opts.mode)?opts.mode:'balanced';
 const warnings=[],errors=[],players=[],seen=new Set();
 for(const item of raw||[]){if(!item||!item.id)continue;
   if(seen.has(item.id)){errors.push('duplicate-player-id');continue}seen.add(item.id);
   if(!['a','b','both'].includes(item.availability)||(opts.excludeR1===true&&item.rank==='R1'))continue;
   players.push({...item,group:GROUPS.includes(item.group)?item.group:'rotation'});
 }
 // Assign flexible applicants once, then use the same policy as the team editor.
 const pools={a:[],b:[]};
 for(const p of players)if(p.availability!=='both')pools[p.availability].push(p);
 const flexible=players.filter(p=>p.availability==='both').sort((a,b)=>rotationPriority(a,b)||(validPower(b)||0)-(validPower(a)||0));
 for(const p of flexible){
  const diff=pools.a.length-pools.b.length||(mode==='competitive'?0:metrics(pools.a).total-metrics(pools.b).total);
  pools[diff<=0?'a':'b'].push(p);
 }
 const events={},teams={};
 for(const side of EVENTS){
  const team=makeSingleTeam(pools[side],side,{starters,reserves,mode,excludeR1:opts.excludeR1});
  events[side]={starters:team.starters,reserves:team.reserves};
  teams[side]=[...team.starters,...team.reserves];
  warnings.push(...team.warnings.map(x=>side+'-'+x));
  if(team.minimumShortfall)warnings.push(side+'-cycle-shortfall:'+team.minimumShortfall);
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
 if([...teams.a,...teams.b].some(p=>p.group==='strong'&&!Number.isInteger(p.strongStarters)))warnings.push('missing-strong-history');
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
 const players=[];
 for(const p of raw||[]){if(!p?.id||seen.has(p.id)||taken.has(p.id)||!compatible(p,side)||(opts.excludeR1===true&&p.rank==='R1'))continue;
  seen.add(p.id);players.push({...p,group:GROUPS.includes(p.group)?p.group:'rotation'});
 }
 const ranked=withDynamicGroups(players),byId=new Map(ranked.map(p=>[p.id,p]));
 const fixedStarters=[...new Set(opts.fixedStarters||[])];
 const fixedReserves=[...new Set(opts.fixedReserves||[])];
 const fixedIds=new Set([...fixedStarters,...fixedReserves]);
 if(fixedIds.size!==fixedStarters.length+fixedReserves.length||fixedStarters.length>startersLimit||fixedReserves.length>reservesLimit||
    [...fixedIds].some(id=>!byId.has(id)))throw new Error('Invalid manually selected lineup');
 const groupValue=p=>p.group==='core'?0:p.group==='strong'?1:2;
 const standard=startersLimit===20&&reservesLimit===10;
 const protectedPlayer=p=>groupValue(p)<2;
 const byPower=(a,b)=>(validPower(b)||0)-(validPower(a)||0)||String(a.id).localeCompare(String(b.id));
 const candidates=ranked.filter(p=>!fixedIds.has(p.id));
 // The shared history supplies a deterministic queue. Preserve the legacy
 // comparator for offline engine callers without historical positions.
 const priority=(a,b)=>(standard?groupValue(a)-groupValue(b):0)||rotationPriority(a,b);
 candidates.sort(priority);
 const additional=candidates.slice(0,capacity-fixedIds.size);
 const pinned=fixedStarters.map(id=>byId.get(id)),bench=fixedReserves.map(id=>byId.get(id));
 const selected=[...pinned,...bench,...additional];
 const quotaIssues=[];
 const coreLockedReserve=bench.filter(p=>p.group==='core');
 const core=additional.filter(p=>p.group==='core').sort(byPower);
 const strong=additional.filter(p=>p.group==='strong').sort(byPower);
 const rest=additional.filter(p=>!protectedPlayer(p)).sort((a,b)=>{
  const alternate=Number(b.lastDsRole==='reserve')-Number(a.lastDsRole==='reserve');
  if(opts.mode==='competitive')return byPower(a,b);
  if(opts.mode==='rotation')return alternate||rotationPriority(a,b)||byPower(a,b);
  return alternate||byPower(a,b);
 });
 const space=startersLimit-pinned.length;
 const slots=Math.max(0,space-core.length);
 const pinnedStrong=pinned.filter(p=>p.group==='strong');
 const fixedStrong=[...pinnedStrong.map(p=>({...p,fixedStarter:true})),...bench.filter(p=>p.group==='strong')];
 const target=Math.ceil((strong.length+fixedStrong.length)/2)-pinnedStrong.length;
 const count=Math.min(strong.length,slots,Math.max(0,slots-rest.length,target));
 const promoted=balancedStrong(strong,count,fixedStrong);
 const addedStarters=[...core,...promoted,...rest].slice(0,space);
 const starterIds=new Set(addedStarters.map(p=>p.id));
 const addedReserves=additional.filter(p=>!starterIds.has(p.id));
 const starters=[...pinned,...addedStarters],reserves=[...bench,...addedReserves];
 if(standard&&(reserves.some(p=>p.group==='core')&&!coreLockedReserve.length||
   ranked.filter(protectedPlayer).some(p=>!selected.includes(p))))quotaIssues.push('protected-manual-conflict');
 const targets=targetsFor(ranked.length);
 const minimumShortfall=standard?Math.max(0,3*(ranked.length-targets.core-targets.strong)-4*targets.rotation):0;
 const assignedIds=new Set([...starters,...reserves].map(p=>p.id));
 const excluded=ranked.filter(p=>!assignedIds.has(p.id)).sort((a,b)=>priority(b,a));
 const composition={core:0,strong:0,rotation:0};
 for(const p of [...starters,...reserves])composition[p.group==='core'?'core':p.group==='strong'?'strong':'rotation']++;
 const warnings=[];
 if(fixedIds.size&&strong.length+fixedStrong.length===targets.strong&&promoted.length+pinnedStrong.length!==targets.strong/2)warnings.push('strong-manual-split');
 for(const [group,target] of Object.entries(targets))if(composition[group]!==Math.round(target*capacity/30))
  warnings.push('quota-'+group+':'+composition[group]+'/'+Math.round(target*capacity/30));
 const coreLeftOut=excluded.some(p=>p.group==='core');
 if(coreLeftOut)warnings.push('core-not-assigned');
 if(coreLockedReserve.length)warnings.push('core-locked-in-reserves');
 // Report which protected 3/4 cases remain excluded rather than calling them
 // "successfully rotated". These conflicts can be unavoidable with locked picks.
 const atRiskExcluded=excluded.filter(p=>p.rotationAtRisk||p.activeExclusions>0||p.rotationKnownMisses>0);
 if(atRiskExcluded.length)warnings.push('rotation-at-risk-excluded:'+atRiskExcluded.length);
 return {queueOrder:[...ranked].sort((a,b)=>priority(b,a)),minimumShortfall,starters,reserves,addedStarters,addedReserves,available:ranked.length,excluded,
  groupComposition:composition,groupTargets:{...targets},atRiskExcluded,
  guaranteeErrors:[...quotaIssues,...(coreLockedReserve.length?['core-locked-in-reserves']:[])],
  warnings,complete:starters.length===startersLimit&&reserves.length===reservesLimit&&coreLockedReserve.length===0&&quotaIssues.length===0};
}
const api={EVENTS,GROUPS,makeLineups,makeSingleTeam,metrics,compatible,dynamicGroups,withDynamicGroups,CORE_MAX,CORE_FRACTION,GROUP_TARGETS};
if(typeof module==='object'&&module.exports)module.exports=api;
root.ACCLineupEngine=api;
})(typeof window!=='undefined'?window:globalThis);
