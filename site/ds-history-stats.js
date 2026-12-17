/* ACC history/statistics: read-only, no inferred attendance. */
(function(root){'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
function ids(rows){return [...new Set((rows||[]).map(p=>typeof p==='string'?p:p?.id||p?.player_id||p?.playerId).filter(x=>typeof x==='string'&&x.length))]}
function roster(record){const r=record?.final_roster; if(!r||!Array.isArray(r.starters)||!Array.isArray(r.reserves)||!Array.isArray(r.eligible))return null;return {starters:ids(r.starters),reserves:ids(r.reserves),eligible:ids(r.eligible)}}
function lastFourFridays(today=new Date()){const d=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()));const offset=(d.getUTCDay()+2)%7;d.setUTCDate(d.getUTCDate()-offset);if(d.getTime()===Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()))d.setUTCDate(d.getUTCDate()-7);return Array.from({length:4},(_,i)=>{const x=new Date(d);x.setUTCDate(d.getUTCDate()-7*i);return x.toISOString().slice(0,10)})}
function calculate(records,players=[],recentFridays=[],documentedExclusions=[],anchor=null){const rows=(records||[]).filter(r=>['A','B'].includes(r.slot)&&/^\d{4}-\d{2}-\d{2}$/.test(r.event_friday||''));const won=rows.filter(r=>r.outcome==='victory').length,lost=rows.filter(r=>r.outcome==='defeat').length;const byPlayer=new Map(players.map(p=>[p.id,{id:p.id,name:p.game_name||p.name||p.id,archived:!!p.archived_at||!!p.archived,starter:0,reserve:0,excluded:0,fridays:new Set(),eligibleFridays:new Set(),unknown:0,unknownExclusions:0}]));for(const r of rows){const rstr=roster(r);if(!rstr){for(const p of byPlayer.values())p.unknown++;continue}const st=new Set(rstr.starters),re=new Set(rstr.reserves);for(const p of byPlayer.values()){if(st.has(p.id)){p.starter++;p.fridays.add(r.event_friday)}else if(re.has(p.id)){p.reserve++;p.fridays.add(r.event_friday)}if(rstr.eligible.includes(p.id))p.eligibleFridays.add(r.event_friday);}}// A player is excluded ONLY if explicitly recorded as available but absent from BOTH teams (starters and reserves).
// Never infer exclusions from missing names or incomplete manually imported history.
const assignedByWeek=new Map();for(const r of rows){const rr=roster(r);if(!rr)continue;const idsOnWeek=assignedByWeek.get(r.event_friday)||new Set();for(const id of [...rr.starters,...rr.reserves])idsOnWeek.add(id);assignedByWeek.set(r.event_friday,idsOnWeek)}
const counted=new Set();for(const entry of documentedExclusions||[]){const id=entry.player_id||entry.id,friday=entry.event_friday;if(!id||!/^\d{4}-\d{2}-\d{2}$/.test(friday||''))continue;const key=friday+'|'+id;if(counted.has(key)||(assignedByWeek.get(friday)||new Set()).has(id))continue;counted.add(key);const player=byPlayer.get(id);if(player){player.excluded++;player.eligibleFridays.add(friday)}}
const cycle=cycleFor([anchor,...rows.map(r=>r.event_friday)],recentFridays[0]);
const inCycle=d=>d>=cycle.start&&d<=cycle.friday;
return {cycle,battles:rows.length,won,lost,pending:rows.length-won-lost,winRate:won+lost?Math.round(100*won/(won+lost)):null,
 players:[...byPlayer.values()].map(p=>{
  const calls=[...p.fridays].filter(inCycle).length;
  const opportunities=new Set([...p.fridays,...p.eligibleFridays].filter(inCycle)).size;
  const complete=opportunities===4&&p.unknown===0;
  return {...p,fridays:[...p.fridays],eligibleFridays:[...p.eligibleFridays],
   lastFour:calls,opportunities,meetsThreeOfFour:complete?calls>=3:null,complete};
 })};
}
// One alliance-wide slot per calendar Friday, even if both teams have a report.
function cycleFor(dates,reference){
 const week=7*86400000;
 const valid=dates.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d).getUTCDay()===5).sort();
 const friday=reference||valid.at(-1)||lastFourFridays()[0];
 const anchor=valid.find(d=>d<=friday)||friday;
 const index=Math.floor((Date.parse(friday)-Date.parse(anchor))/week);
 return {anchor,friday,start:new Date(Date.parse(friday)-(index%4)*week).toISOString().slice(0,10),
  number:1+Math.floor(index/4),position:1+index%4};
}
const api={cycleFor,calculate,roster,lastFourFridays};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSHistoryStats=api;
})(typeof window!=='undefined'?window:globalThis);
