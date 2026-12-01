/* ACC Web Push service worker: no access to user credentials or Supabase keys. */
/* Receipt log lives on this browser only. It records actual push events, never server send attempts. */
const ACC_RECEIPTS_DB='acc-push-receipts-v1';
const ACC_RECEIPTS_STORE='received';
function openReceiptDb(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(ACC_RECEIPTS_DB,1);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(ACC_RECEIPTS_STORE))db.createObjectStore(ACC_RECEIPTS_STORE,{keyPath:'id'});};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function saveReceipt(record){
  const db=await openReceiptDb();
  try{
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(ACC_RECEIPTS_STORE,'readwrite');
      const store=tx.objectStore(ACC_RECEIPTS_STORE);
      store.put(record);
      // Bounded retention even if the notifications screen is never opened.
      const cursor=store.openCursor();
      cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;if(c.value.receivedAt<Date.now()-48*60*60*1000)c.delete();c.continue();};
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close();}
}
self.addEventListener('push', event => {
  let data={};
  try { data=event.data ? event.data.json() : {}; } catch { data={}; }
  const title=String(data.title||'Alliance Command Center').slice(0,100);
  const body=String(data.body||'Nuovo avviso della tua alleanza.').slice(0,220);
  const receipt={
    id:crypto.randomUUID(),allianceId:String(data.allianceId||''),
    category:String(data.category||'announcement'),title,body,recipientUserId:String(data.recipientUserId||''),receivedAt:Date.now()
  };
  event.waitUntil((async()=>{
    // A storage error must never suppress the actual notification.
    await saveReceipt(receipt).catch(()=>{});
    await self.registration.showNotification(title,{
    body,tag:'acc-'+String(data.allianceId||'all')+'-'+String(data.category||'notice')+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
    icon:'./assets/hero/notifiche.webp',badge:'./assets/hero/notifiche.webp',
    data:{target:self.registration.scope},renotify:true
    });
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const list=await clients.matchAll({type:'window',includeUncontrolled:true});
    const base=self.registration.scope;
    for(const win of list){if(win.url.startsWith(base)){await win.focus();return;}}
    await clients.openWindow(base);
  })());
});
