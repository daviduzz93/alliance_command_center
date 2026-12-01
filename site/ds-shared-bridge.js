/* ACC shared archive boundary. Pure transformations only, never writes by itself. */
(function(root){'use strict';
const PHASES=['start_0_10','middle_10_25','final_25_30'];
const BUILDINGS=['hospital_1','hospital_2','hospital_3','hospital_4','refinery_1','refinery_2','info','science','silo','arsenal','mercenary','mobile','boxes'];
const LABELS={hospital_1:'Field Hospital 1',hospital_2:'Field Hospital 2',hospital_3:'Field Hospital 3',hospital_4:'Field Hospital 4',refinery_1:'Oil Refinery 1',refinery_2:'Oil Refinery 2',info:'Info Center',science:'Science Hub',silo:'Nuclear Silo',arsenal:'Arsenal',mercenary:'Mercenary Factory',mobile:'Strikers / Mobile Team',boxes:'Supply Boxes'};
const reverse=new Map(Object.entries(LABELS).map(([id,label])=>[label,id]));
function validId(id){return typeof id==='string'&&id.length>=1&&id.length<=128;}
function normalizePlan(plan){
 if(!plan||!plan.phases||typeof plan.phases!=='object'||Array.isArray(plan.phases)||Object.keys(plan.phases).length!==3||PHASES.some(p=>!Object.prototype.hasOwnProperty.call(plan.phases,p)))throw Error('Invalid DS phases');
 const result={phases:{}};let first=null;
 for(const phase of PHASES){const list=plan.phases[phase];if(!Array.isArray(list)||list.length!==20)throw Error('Expected 20 starters');const ids=new Set();result.phases[phase]=list.map(row=>{if(!row||!validId(row.playerId)||!BUILDINGS.includes(row.building)||ids.has(row.playerId))throw Error('Invalid or duplicate player assignment');ids.add(row.playerId);return {playerId:row.playerId,building:row.building};});const sorted=[...ids].sort();if(first&&JSON.stringify(first)!==JSON.stringify(sorted))throw Error('Starters differ between phases');first=sorted;}
 return result;
}
function normalizeMoves(result,phase,plan){if(!PHASES.includes(phase))throw Error('Unknown DS phase');const normalized=normalizePlan(plan);if(!Array.isArray(result?.moves)||result.moves.length<1||result.moves.length>20)throw Error('No valid moves');const before=new Map(normalized.phases[phase].map(a=>[a.playerId,a.building]));const seen=new Set();return result.moves.map(m=>{if(!validId(m.playerId)||seen.has(m.playerId))throw Error('Duplicate or invalid move');seen.add(m.playerId);const from=reverse.get(m.from)||m.from;const to=reverse.get(m.to)||m.to;if(!BUILDINGS.includes(from)||!BUILDINGS.includes(to)||from===to||before.get(m.playerId)!==from)throw Error('Outdated/invalid move');return {playerId:m.playerId,from,to};});}
const api={PHASES,BUILDINGS,LABELS,normalizePlan,normalizeMoves};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSSharedBridge=api;
})(typeof window!=='undefined'?window:globalThis);
