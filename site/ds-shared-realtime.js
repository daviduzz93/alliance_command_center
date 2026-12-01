/* ACC v2.6: only battle-record revision invalidation. Read DB as source of truth. */
(function(root){'use strict';
function subscribe(client,identity,onUpdate,onError){
 const api=root.ACCDSSharedHistory||(typeof module==='object'&&module.exports?require('./ds-shared-history.js'):null);
 if(!api||!api.validIdentity(identity)||!client?.channel||typeof onUpdate!=='function')throw Error('Invalid realtime configuration');
 let active=true,reading=false,dirty=false,revision=-1,connected=false;
 const report=err=>{if(active&&typeof onError==='function')onError(err);};
 async function refresh(){
  if(!active)return;
  if(reading){dirty=true;return;}
  reading=true;
  try{
   do{
    dirty=false;
    const snapshot=await api.load(client,identity);
    if(!active)break;
    const next=Number(snapshot.record?.revision??0);
    if(!Number.isSafeInteger(next)||next<0)throw Error('Invalid shared revision');
    if(next!==revision){revision=next;onUpdate(snapshot);}
   }while(active&&dirty);
  }catch(e){report(e)}finally{reading=false}
 }
 const channel=client.channel('acc-ds-'+identity.allianceId+'-'+identity.week+'-'+identity.event);
 // Every successful order changes the parent record revision in the same transaction.
 // A second subscription on the orders table would double-notify and expose more data.
 channel.on('postgres_changes',{event:'*',schema:'public',table:'acc_ds_battle_records',filter:'alliance_id=eq.'+identity.allianceId},()=>{void refresh()});
 channel.subscribe(status=>{
  if(!active)return;
  if(status==='SUBSCRIBED'){connected=true;void refresh();}
  else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
   connected=false;report(Error('Realtime channel unavailable; polling remains available'));
  }
 });
 return {refresh,close(){active=false;connected=false;try{client.removeChannel?.(channel)}catch(_){}}};
}
const api={subscribe};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSSharedRealtime=api;
})(typeof window!=='undefined'?window:globalThis);
