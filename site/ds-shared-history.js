/* ACC v1.3 optional shared archive adapter. Never called automatically. */
(function(root){'use strict';
const table='acc_ds_battle_records', orders='acc_ds_battle_orders';
function validIdentity(i){return !!(i&&/^[0-9a-f-]{36}$/i.test(i.allianceId||'')&&/^\d{4}-\d{2}-\d{2}$/.test(i.week||'')&&['A','B'].includes(i.event))}
async function load(client,identity){if(!client||!validIdentity(identity))throw Error('Invalid shared history context');
 const {data,error}=await client.from(table).select('id,alliance_id,event_friday,slot,initial_plan,expected_plan,initial_fingerprint,outcome,revision,updated_at').eq('alliance_id',identity.allianceId).eq('event_friday',identity.week).eq('slot',identity.event).maybeSingle();if(error)throw error;
 if(!data)return {record:null,orders:[]};const log=await client.from(orders).select('id,client_order_id,phase,moves,communicated_at,communicated_by').eq('battle_id',data.id).order('communicated_at',{ascending:true});if(log.error)throw log.error;return {record:data,orders:log.data||[]};}
async function create(client,identity,initial,expected,fingerprint,_userId){
 if(!client||!validIdentity(identity)||!initial||!expected||JSON.stringify(initial)!==JSON.stringify(expected)||!fingerprint)throw Error('Invalid initial plan');
 const {data,error}=await client.rpc('acc_ds_create_battle',{p_alliance_id:identity.allianceId,p_event_friday:identity.week,p_slot:identity.event,p_initial_plan:initial,p_fingerprint:fingerprint});
 if(error)throw error;
 if(!Array.isArray(data)||data.length!==1||!data[0].battle_id||Number(data[0].new_revision)!==1)throw Error('Unexpected creation receipt');
 return {id:data[0].battle_id,revision:1};
}
async function setResult(client,id,revision,outcome,_userId){
 if(!client||!id||!Number.isSafeInteger(revision)||revision<1||!['victory','defeat'].includes(outcome))throw Error('Invalid result');
 const {data,error}=await client.rpc('acc_ds_set_battle_outcome',{p_battle_id:id,p_revision:revision,p_outcome:outcome});
 if(error)throw error;if(!Array.isArray(data)||data.length!==1||!Number.isSafeInteger(Number(data[0].new_revision)))throw Error('Unexpected outcome receipt; reload history');
 return {revision:Number(data[0].new_revision),outcome:data[0].outcome};
}
// A shared live order requires atomic expected-plan + log transaction, not offered by bare REST calls.
// Deliberately absent pending a dedicated transactional RPC and authenticated concurrency test.
async function recordOrder(client, payload){
 if(!client||!payload||!payload.battleId||!Number.isSafeInteger(payload.revision)||payload.revision<1||
  !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.clientOrderId||'')||
  !['start_0_10','middle_10_25','final_25_30'].includes(payload.phase)||
  !Array.isArray(payload.moves)||payload.moves.length<1||payload.moves.length>20||
  !payload.moves.every(m=>m&&m.playerId&&m.from&&m.to&&m.from!==m.to))throw Error('Invalid shared live order');
 const {data,error}=await client.rpc('acc_ds_record_live_order',{
  p_battle_id:payload.battleId,p_revision:payload.revision,p_client_order_id:payload.clientOrderId,
  p_phase:payload.phase,p_moves:payload.moves.map(m=>({playerId:m.playerId,from:m.from,to:m.to})),p_expected_plan:null
 });
 if(error)throw error;
 if(!Array.isArray(data)||data.length!==1||!Number.isSafeInteger(Number(data[0].new_revision))||!data[0].order_id)
  throw Error('Unexpected order receipt; reload shared history');
 return {revision:Number(data[0].new_revision),orderId:data[0].order_id};
}
async function createValidated(client,identity,plan,fingerprint,userId){
 const bridge=root.ACCDSSharedBridge||(typeof module==='object'&&module.exports?require('./ds-shared-bridge.js'):null);
 if(!bridge)throw Error('Shared plan bridge unavailable');
 const snapshot=bridge.normalizePlan(plan);
 return create(client,identity,snapshot,snapshot,fingerprint,userId);
}
async function recordValidated(client,payload,plan){
 const bridge=root.ACCDSSharedBridge||(typeof module==='object'&&module.exports?require('./ds-shared-bridge.js'):null);
 if(!bridge)throw Error('Shared plan bridge unavailable');
 const moves=bridge.normalizeMoves({moves:payload.moves},payload.phase,plan);
 return recordOrder(client,{...payload,moves});
}
const api={load,create,setResult,recordOrder,createValidated,recordValidated,validIdentity};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSSharedHistory=api;
})(typeof window!=='undefined'?window:globalThis);
