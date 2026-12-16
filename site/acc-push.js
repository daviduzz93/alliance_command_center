/* ACC v5.30 – category-level push permissions: all members for drones, digs and shields; officers for announcements. */
(()=>{
 'use strict';
 let context=()=>({}),client=()=>null,loading=false,currentCategory='drones',history=[],received=[],targets=[],recipientMode='all',deviceState='checking',openSeq=0,previousUser=null;
 const $=id=>document.getElementById(id);
 const icons={drones:'<circle cx="12" cy="12" r="4"/><path d="M12 8V3m0 18v-5M8 12H3m18 0h-5M7 7 4 4m13 13 3 3M17 7l3-3M7 17l-3 3"/>',dig:'<path d="M3 21h18M7 17l6-11 4 4-8 11M12 7l-2-2 3-3 3 3"/>',announcement:'<path d="m3 11 14-5v12L3 14zM17 9c3 0 4 6 0 6M7 15l2 5h4l-2-6"/>',shield:'<path d="m12 2 8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6zM9 12l2 2 4-4"/>'};
 const svg=type=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[type]||icons.announcement}</svg>`;
 const defs={
 it:{drones:['Droni','È il momento dei droni! Controlla il gioco.'],dig:['Scavi','Scavi disponibili! Entra in gioco e partecipa.'],announcement:['Nuovo annuncio',"È stato pubblicato un nuovo annuncio dell'alleanza."],shield:['Scudo','Ricordati di attivare lo scudo per proteggere la base.']},
 en:{drones:['Drones','Time for drones! Check the game.'],dig:['Dig sites','Dig sites are available. Join in!'],announcement:['New announcement','A new alliance announcement has been published.'],shield:['Shield','Remember to activate your shield to protect your base.']},
 fr:{drones:['Drones','Il est temps de vérifier les drones !'],dig:['Fouilles','Des fouilles sont disponibles. Rejoignez-nous !'],announcement:['Nouvelle annonce',"Une nouvelle annonce d'alliance a été publiée."],shield:['Bouclier','Pensez à activer votre bouclier pour protéger votre base.']},
 es:{drones:['Drones','¡Hora de los drones! Revisa el juego.'],dig:['Excavaciones','¡Hay excavaciones disponibles! Participa.'],announcement:['Nuevo anuncio','Se ha publicado un nuevo anuncio de la alianza.'],shield:['Escudo','Recuerda activar el escudo para proteger tu base.']},
 de:{drones:['Drohnen','Zeit für die Drohnen! Schau ins Spiel.'],dig:['Ausgrabungen','Ausgrabungen sind verfügbar. Mach mit!'],announcement:['Neue Ankündigung','Eine neue Allianzankündigung wurde veröffentlicht.'],shield:['Schild','Denke daran, deinen Schild zum Schutz der Basis zu aktivieren.']}
 };
 const ui={
 it:{title:'Notifiche push',desc:'Avvisi sul dispositivo anche quando ACC è chiusa.',device:'Sul tuo dispositivo',enable:'Attiva notifiche push',disable:'Disattiva per questa alleanza',ready:'Notifiche attive per questa alleanza.',off:'Notifiche non attive.',unavailable:'Le notifiche push richiedono HTTPS e un browser compatibile.',ios:'Su iPhone/iPad: aggiungi prima ACC alla schermata Home e aprila da lì.',permission:'Il browser ha bloccato le notifiche. Cambia i permessi nelle impostazioni del sito.',send:'Invia una notifica',preview:'Messaggio (modificabile)',action:'Invia push',history:'Ultimi avvisi inviati',empty:'Nessun avviso inviato.',confirm:'Inviare questa push ai dispositivi iscritti della tua alleanza?',sent:'Invio richiesto. Recapitate al servizio push: ',failed:'Invio non riuscito. ',need:'Attiva le notifiche per riceverle.',setup:'Il servizio push non è configurato.',saved:'Notifiche attivate sul dispositivo.',removed:'Notifiche disattivate per questa alleanza.',received:'Ricevute oggi · Personali',emptyReceived:'Nessuna notifica ricevuta oggi su questo dispositivo.',checking:'Verifica notifiche in corso…',senderLabel:'Inviata da',historyToday:'Inviate oggi · Personali',zeroDelivery:'Nessun dispositivo destinatario raggiunto. Il giocatore deve aprire ACC sul proprio dispositivo e riattivare le notifiche push.'},
 en:{title:'Push notifications',desc:'Alerts on your device even when ACC is closed.',device:'Your device',enable:'Enable push notifications',disable:'Disable for this alliance',ready:'Notifications enabled for this alliance.',off:'Notifications are off.',unavailable:'Push notifications require HTTPS and a compatible browser.',ios:'On iPhone/iPad: add ACC to your Home Screen and launch it from there.',permission:'Notifications are blocked. Change this in browser site settings.',send:'Send a notification',preview:'Message (editable)',action:'Send push',history:'Recent alerts',empty:'No alerts yet.',confirm:'Send this push to subscribed devices in your alliance?',sent:'Push service accepted: ',failed:'Send failed. ',need:'Enable notifications to receive them.',setup:'Push service is not configured.',saved:'Notifications enabled.',removed:'Notifications disabled for this alliance.',received:'Received today · Personal',emptyReceived:'No notifications received today on this device.',checking:'Checking notifications…',senderLabel:'Sent by',historyToday:'Sent today · Personal',zeroDelivery:'No recipient device reached. Ask the recipient to open ACC on their device and re-enable push notifications.'},
 fr:{title:'Notifications push',desc:'Alertes sur votre appareil même quand ACC est fermé.',device:'Votre appareil',enable:'Activer les notifications',disable:'Désactiver pour cette alliance',ready:'Notifications activées.',off:'Notifications désactivées.',unavailable:'HTTPS et navigateur compatible requis.',ios:"Sur iPhone/iPad : ajoutez ACC à l’écran d’accueil.",permission:'Notifications bloquées dans le navigateur.',send:'Envoyer une notification',preview:'Message (modifiable)',action:'Envoyer',history:'Alertes récentes',empty:'Aucune alerte.',confirm:'Envoyer aux appareils inscrits de cette alliance ?',sent:'Service push accepté : ',failed:'Échec. ',need:'Activez les notifications.',setup:'Service push non configuré.',saved:'Notifications activées.',removed:'Notifications désactivées.',received:'Reçues aujourd’hui · Personnel',emptyReceived:'Aucune notification reçue aujourd’hui sur cet appareil.',checking:'Vérification des notifications…',senderLabel:'Envoyée par',historyToday:'Envoyées aujourd’hui · Personnel',zeroDelivery:'Aucun appareil destinataire joignable. Le destinataire doit ouvrir ACC et réactiver les notifications push.'},
 es:{title:'Notificaciones push',desc:'Avisos en el dispositivo incluso con ACC cerrada.',device:'Tu dispositivo',enable:'Activar notificaciones',disable:'Desactivar para esta alianza',ready:'Notificaciones activadas.',off:'Notificaciones desactivadas.',unavailable:'Se requiere HTTPS y un navegador compatible.',ios:'En iPhone/iPad: añade ACC a la pantalla de inicio.',permission:'Notificaciones bloqueadas por el navegador.',send:'Enviar notificación',preview:'Mensaje (editable)',action:'Enviar push',history:'Avisos recientes',empty:'Sin avisos.',confirm:'¿Enviar a los dispositivos suscritos de la alianza?',sent:'Servicio push aceptó: ',failed:'Error. ',need:'Activa las notificaciones.',setup:'Servicio push no configurado.',saved:'Notificaciones activadas.',removed:'Notificaciones desactivadas.',received:'Recibidas hoy · Personales',emptyReceived:'No hay notificaciones recibidas hoy en este dispositivo.',checking:'Comprobando notificaciones…',senderLabel:'Enviada por',historyToday:'Enviadas hoy · Personales',zeroDelivery:'Ningún dispositivo destinatario disponible. El destinatario debe abrir ACC y reactivar las notificaciones.'},
 de:{title:'Push-Benachrichtigungen',desc:'Hinweise auf dein Gerät auch bei geschlossenem ACC.',device:'Dein Gerät',enable:'Push aktivieren',disable:'Für diese Allianz deaktivieren',ready:'Push aktiviert.',off:'Push deaktiviert.',unavailable:'HTTPS und kompatibler Browser erforderlich.',ios:'iPhone/iPad: ACC zum Home-Bildschirm hinzufügen.',permission:'Benachrichtigungen im Browser blockiert.',send:'Benachrichtigung senden',preview:'Nachricht (bearbeitbar)',action:'Push senden',history:'Letzte Nachrichten',empty:'Keine Nachrichten.',confirm:'An abonnierte Geräte der Allianz senden?',sent:'Push-Dienst angenommen: ',failed:'Fehler. ',need:'Aktiviere die Benachrichtigungen.',setup:'Push-Dienst nicht eingerichtet.',saved:'Push aktiviert.',removed:'Push für diese Allianz deaktiviert.',received:'Heute empfangen · Persönlich',emptyReceived:'Heute keine Benachrichtigungen auf diesem Gerät empfangen.',checking:'Benachrichtigungen werden geprüft…',senderLabel:'Gesendet von',historyToday:'Heute gesendet · Persönlich',zeroDelivery:'Kein Empfängergerät erreichbar. Der Empfänger muss ACC öffnen und Push-Benachrichtigungen erneut aktivieren.'}
 };
 let previousAlliance=null;
 const lang=()=>['it','en','fr','es','de'].includes(context()?.lang)?context().lang:'it';
 const t=key=>(ui[lang()]||ui.it)[key];
 const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const supported=()=>isSecureContext&&'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
 const standalone=()=>window.matchMedia?.('(display-mode: standalone)')?.matches||window.navigator.standalone===true;
 const ios=()=>/iPad|iPhone|iPod/i.test(navigator.userAgent);
 const officer=()=>['R4','R5'].includes(context()?.rank);
 const canSend=category=>category!=='announcement'||officer();
 const audiences={it:['Destinatari','Tutti','Per rango','Giocatori specifici','Ranghi destinatari','Giocatori con account ACC collegato','Seleziona almeno un destinatario.','Nessun giocatore con account ACC collegato.'],en:['Recipients','Everyone','By rank','Specific players','Recipient ranks','Players with linked ACC accounts','Select at least one recipient.','No players with linked ACC accounts.'],fr:['Destinataires','Tous','Par rang','Joueurs spécifiques','Rangs','Joueurs avec compte ACC lié','Choisissez au moins un destinataire.','Aucun joueur lié.'],es:['Destinatarios','Todos','Por rango','Jugadores específicos','Rangos','Jugadores con cuenta ACC vinculada','Selecciona al menos un destinatario.','No hay jugadores vinculados.'],de:['Empfänger','Alle','Nach Rang','Bestimmte Spieler','Ränge','Spieler mit verknüpftem ACC-Konto','Mindestens einen Empfänger wählen.','Keine verknüpften Spieler.']};
 function message(text,error=false){const el=$('acc-push-status');if(el){el.textContent=text;el.dataset.error=String(error);}}
 const setLoading=value=>{loading=value;document.querySelectorAll('#page-notifications button, #page-notifications textarea').forEach(el=>el.disabled=value)};
 async function api(action,extra={}){
  const ctx=context(),sb=client();if(!sb||!ctx.allianceId)throw new Error('No alliance selected');
  const {data:{session},error}=await sb.auth.getSession();if(error||!session?.access_token)throw new Error('Session expired');
  const cfg=window.APP_CONFIG||{};
  const url=cfg.SUPABASE_URL||window.ACCPushSupabaseUrl;
  if(!url)throw new Error('Supabase URL unavailable');
  const functionName=action==='send'&&extra.recipientMode&&extra.recipientMode!=='all'?'acc-push-targeted':'acc-push';
  const result=await fetch(url+'/functions/v1/'+functionName,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token,apikey:cfg.SUPABASE_ANON_KEY||''},body:JSON.stringify({action,allianceId:ctx.allianceId,...extra})});
  const data=await result.json().catch(()=>({}));if(!result.ok)throw new Error(String(data.error||'HTTP '+result.status));return data;
 }
 const base64ToBytes=key=>{const padding='='.repeat((4-key.length%4)%4);const raw=atob((key+padding).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(raw,c=>c.charCodeAt(0))};
 async function registration(){const reg=await navigator.serviceWorker.register('./acc-push-sw.js',{scope:'./'});await reg.update().catch(()=>{});return reg}
 async function subscription(){const reg=await registration();return reg.pushManager.getSubscription()}
 // Date boundaries use the current device's local time zone.
 const todayStart=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime()};
 const isToday=timestamp=>{const ms=Date.parse(timestamp);return Number.isFinite(ms)&&ms>=todayStart()&&ms<new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()+1).getTime()};
 const todayHistory=()=>history.filter(item=>isToday(item.created_at));
 function receiptRows(items,emptyKey){
  const d=defs[lang()]||defs.it;
  return items.length?items.map(item=>`<div class="acc-push-history-row"><b>${esc((d[item.category]||[])[0]||item.title||'ACC')}</b><span>${esc(new Date(item.receivedAt||item.created_at).toLocaleTimeString(lang(),{hour:'2-digit',minute:'2-digit'}))}</span>${item.sender_name?`<small class="acc-push-sender">${esc(t('senderLabel'))}: <strong>${esc(item.sender_name)}</strong></small>`:''}<p>${esc(item.body||'')}</p></div>`).join(''):`<p class="muted">${esc(t(emptyKey))}</p>`;
 }
 async function readReceipts(allianceId,userId){
  if(!('indexedDB' in window))return [];
  const db=await new Promise((resolve,reject)=>{const request=indexedDB.open('acc-push-receipts-v1',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('received'))request.result.createObjectStore('received',{keyPath:'id'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('received','readwrite'),store=tx.objectStore('received'),items=[];
    const request=store.openCursor();request.onsuccess=()=>{const cursor=request.result;if(!cursor)return;
      if(!cursor.value.receivedAt||cursor.value.receivedAt<todayStart())cursor.delete();
      else if(cursor.value.allianceId===allianceId&&cursor.value.recipientUserId===userId)items.push(cursor.value);
      cursor.continue();};
    tx.oncomplete=()=>resolve(items.sort((a,b)=>b.receivedAt-a.receivedAt));tx.onerror=()=>reject(tx.error);
  });}finally{db.close()}
 }
 async function loadReceived(){const alliance=context()?.allianceId;if(!alliance)return;try{const {data:{user},error}=await client().auth.getUser();if(error||!user?.id)return;const userId=user.id;const items=await readReceipts(alliance,userId);if(context()?.allianceId!==alliance||previousUser!==userId)return;received=items;const list=$('acc-push-received');if(list)list.innerHTML=receiptRows(received,'emptyReceived');const count=$('acc-push-received-count');if(count)count.textContent=String(received.length);}catch(e){console.warn('Local push receipts unavailable',e);}}

 function render(){
  const target=$('acc-push-root');if(!target)return;
  const d=defs[lang()]||defs.it;
  if(!canSend(currentCategory))currentCategory='drones';
  const status=(!supported()?t('unavailable'):(ios()&&!standalone()?t('ios'):(Notification.permission==='denied'?t('permission'):(deviceState==='checking'?t('checking'):deviceState==='active'?t('ready'):t('off')))));
  const au=audiences[lang()]||audiences.it;
  target.innerHTML=`<div class="acc-push-shell"><div class="acc-push-device"><div class="acc-push-device-info"><span class="acc-push-icon">${svg('announcement')}</span><div><h3>${esc(t('device'))}</h3><p id="acc-push-device-status" class="muted">${esc(status)}</p></div></div><button type="button" class="acc-action acc-action--primary" id="acc-push-subscribe">${esc(t('enable'))}</button></div><p id="acc-push-status" class="acc-push-status" role="status" aria-live="polite"></p><div class="acc-push-section"><h3>${esc(t('send'))}</h3><div class="acc-push-grid">${Object.entries(d).filter(([key])=>canSend(key)).map(([key,info])=>`<button type="button" class="acc-push-tile ${key===currentCategory?'active':''}" data-push-cat="${key}"><span class="acc-push-icon">${svg(key)}</span><strong>${esc(info[0])}</strong></button>`).join('')}</div><label class="acc-push-label" for="acc-push-message">${esc(t('preview'))}</label><textarea id="acc-push-message" maxlength="200" rows="3">${esc(d[currentCategory][1])}</textarea><div class="acc-push-audience"><label for="acc-push-recipient-mode">${esc(au[0])}</label><select id="acc-push-recipient-mode"><option value="all">${esc(au[1])}</option><option value="ranks">${esc(au[2])}</option><option value="players">${esc(au[3])}</option></select><div id="acc-push-audience-options"></div></div><button type="button" class="acc-action acc-action--primary" id="acc-push-send">${esc(t('action'))}</button></div><details class="acc-push-section acc-push-history-fold"><summary>${esc(t('received'))} <span id="acc-push-received-count" class="acc-push-history-count">${received.length}</span></summary><div id="acc-push-received">${receiptRows(received,'emptyReceived')}</div></details><details class="acc-push-section acc-push-history-fold"><summary>${esc(t('historyToday'))} <span id="acc-push-history-count" class="acc-push-history-count">${todayHistory().length}</span></summary><div id="acc-push-history">${receiptRows(todayHistory(),'empty')}</div></details></div>`;
  target.querySelectorAll('[data-push-cat]').forEach(btn=>btn.onclick=()=>{currentCategory=btn.dataset.pushCat;target.querySelectorAll('[data-push-cat]').forEach(b=>b.classList.toggle('active',b===btn));$('acc-push-message').value=d[currentCategory][1]});
  const mode=$('acc-push-recipient-mode');if(mode){mode.value=recipientMode;mode.onchange=()=>{recipientMode=mode.value;renderAudience()};renderAudience()}
  $('acc-push-subscribe').onclick=toggle;
  $('acc-push-send').onclick=send;
  if(deviceState==='checking')$('acc-push-subscribe').disabled=true;
  else if(deviceState==='active'){$('acc-push-subscribe').dataset.active='true';$('acc-push-subscribe').textContent=t('disable');}
  if(!supported()||(ios()&&!standalone())||Notification.permission==='denied')$('acc-push-subscribe').disabled=true;
 }
 function renderAudience(){const host=$('acc-push-audience-options');if(!host)return;const au=audiences[lang()]||audiences.it;
  if(recipientMode==='all'){host.replaceChildren();return}
  if(recipientMode==='ranks'){host.innerHTML=`<div class="acc-push-targets">${['R1','R2','R3','R4','R5'].map(rank=>`<label><input type="checkbox" data-push-rank="${rank}">${rank}</label>`).join('')}</div>`;return}
  const active=targets.filter(x=>x.acc_user_id);host.innerHTML=active.length?`<input type="search" id="acc-push-player-search" placeholder="${esc((({it:'Cerca giocatore',en:'Search player',fr:'Rechercher un joueur',es:'Buscar jugador',de:'Spieler suchen'})[lang()]||'Cerca giocatore'))}" aria-label="${esc(au[3])}"><div class="acc-push-targets">${active.map(x=>`<label><input type="checkbox" data-push-user="${esc(x.acc_user_id)}">${esc(x.game_name)} · ${esc(x.rank)}</label>`).join('')}</div>`:`<p class="muted small">${esc(au[7])}</p>`;const search=$('acc-push-player-search');if(search)search.oninput=()=>{const q=search.value.trim().toLocaleLowerCase();host.querySelectorAll('[data-push-user]').forEach(box=>{box.closest('label').hidden=!!q&&!box.closest('label').textContent.toLocaleLowerCase().includes(q)})};
 }
 async function loadTargets(){try{const ctx=context();if(!ctx?.allianceId)return;const {data,error}=await client().from('alliance_members').select('game_name,rank,acc_user_id,archived_at').eq('alliance_id',ctx.allianceId).is('archived_at',null).order('game_name');if(error)throw error;if(ctx.allianceId!==context()?.allianceId)return;targets=(data||[]);renderAudience()}catch(err){console.warn('Push recipient lookup',err);targets=[];renderAudience()}}
 async function updateStatus(allianceAtStart=context()?.allianceId){
  if(!supported())return;
  try{const sub=await subscription();const {subscribed}=await api('status');
    if(allianceAtStart!==context()?.allianceId)return;
    const active=!!sub&&subscribed;deviceState=active?'active':'inactive';
    const element=$('acc-push-device-status'),button=$('acc-push-subscribe');if(!button||!element)return;
    element.textContent=active?t('ready'):t('off');button.textContent=active?t('disable'):t('enable');button.dataset.active=String(active);button.disabled=loading;
  }catch(err){if(allianceAtStart!==context()?.allianceId)return;deviceState='error';console.warn('Push state unavailable',err);
    const el=$('acc-push-device-status'),button=$('acc-push-subscribe');if(el)el.textContent=t('setup');if(button)button.disabled=true;
  }
 }
 async function toggle(){if(loading)return;setLoading(true);try{
   const button=$('acc-push-subscribe');
   if(button?.dataset.active==='true'){
     const sub=await subscription();if(sub)await api('unsubscribe',{endpoint:sub.endpoint});
     message(t('removed'));await updateStatus();return;
   }
   if(Notification.permission==='default'){
     const decision=await Notification.requestPermission();if(decision!=='granted')throw new Error(t('permission'));
   }else if(Notification.permission!=='granted')throw new Error(t('permission'));
   const {publicKey,enabled}=await api('config');if(!enabled||!publicKey)throw new Error(t('setup'));
   const reg=await registration();let sub=await reg.pushManager.getSubscription();
   // An inactive account may still hold an obsolete browser endpoint rejected by FCM.
   // Recreate it only after an explicit tap on the Enable button, never on page load.
   if(sub&&deviceState==='inactive'){
     const oldEndpoint=sub.endpoint;
     const removed=await sub.unsubscribe();
     if(removed){sub=null;await api('unsubscribe',{endpoint:oldEndpoint}).catch(()=>{});}
   }
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:base64ToBytes(publicKey)});
   await api('subscribe',{subscription:sub.toJSON()});message(t('saved'));await updateStatus();
 }catch(err){message((err?.message||t('failed')),true)}finally{setLoading(false)}}
 async function send(){if(loading||!canSend(currentCategory))return;const category=currentCategory;const body=$('acc-push-message')?.value?.trim()||'';if(body.length<2||body.length>200)return message('2–200',true);const ranks=[...document.querySelectorAll('[data-push-rank]:checked')].map(n=>n.dataset.pushRank);
 const userIds=[...document.querySelectorAll('[data-push-user]:checked')].map(n=>n.dataset.pushUser);
 if((recipientMode==='ranks'&&!ranks.length)||(recipientMode==='players'&&!userIds.length))return message((audiences[lang()]||audiences.it)[6],true);
 const targetDesc=recipientMode==='all'?((audiences[lang()]||audiences.it)[1]):recipientMode==='ranks'?ranks.join(', '):`${userIds.length} ${((audiences[lang()]||audiences.it)[3])}`;
 if(!confirm(t('confirm')+'\n'+targetDesc))return;setLoading(true);try{const response=await api('send',{category,message:body,recipientMode,recipientRanks:ranks,recipientUserIds:userIds});const accepted=Number(response.delivered||0);
   const confirmation=accepted>0?t('sent')+accepted+' / '+response.total:t('zeroDelivery');
   if(accepted>0){currentCategory='drones';recipientMode='all';}
   await loadHistory();render();message(confirmation,accepted===0)}catch(err){message(t('failed')+String(err?.message||''),true)}finally{setLoading(false)}}
 async function loadHistory(){try{const alliance=context()?.allianceId;const result=await api('history');if(alliance!==context()?.allianceId)return;history=Array.isArray(result.items)?result.items:[];const list=$('acc-push-history');if(list)list.innerHTML=receiptRows(todayHistory(),'empty');const count=$('acc-push-history-count');if(count)count.textContent=String(todayHistory().length)}catch(err){console.warn('Notifications history unavailable',err)}}
 async function open(){const alliance=context()?.allianceId;if(!alliance)return;const seq=++openSeq;let userId=null;try{const {data}=await client().auth.getUser();userId=data?.user?.id||null;}catch{}if(seq!==openSeq)return;if(alliance!==previousAlliance||userId!==previousUser){previousAlliance=alliance;previousUser=userId;history=[];received=[];currentCategory='drones';recipientMode='all';targets=[];deviceState='checking'}render();await Promise.all([updateStatus(alliance),loadHistory(),loadTargets(),loadReceived()]);if(seq!==openSeq)return;}
 window.ACCPush={init(opts){context=opts.context;client=opts.client;},open,translate(){if(!$('page-notifications')?.classList.contains('hidden'))open();}};
})();
