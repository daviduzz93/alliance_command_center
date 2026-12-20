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
 async function api(action,extra={}){
  const ctx=context(),sb=client();if(!sb||!ctx.allianceId)throw new Error('No alliance selected');
  const {data:{session},error}=await sb.auth.getSession();if(error||!session?.access_token)throw new Error('Session expired');
  if(ctx.allianceId!==context().allianceId||ctx.userId!==context().userId)throw new Error('Session changed');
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

 const words={
 "it": [
  "Attiva",
  "Disattiva",
  "Invia notifica",
  "Sei offline. La bozza resta qui finché la pagina è aperta.",
  "Scrivi da 2 a 200 caratteri.",
  "Cerca giocatore",
  "Selezionati",
  "Tutta l’alleanza",
  "Ranghi",
  "Giocatori",
  "Nessun risultato"
 ],
 "en": [
  "Enable",
  "Disable",
  "Send notification",
  "Offline. The draft stays while the page is open.",
  "Enter 2 to 200 characters.",
  "Find player",
  "Selected",
  "Entire alliance",
  "Ranks",
  "Players",
  "No results"
 ],
 "fr": [
  "Activer",
  "Désactiver",
  "Envoyer la notification",
  "Hors ligne. Le brouillon reste tant que la page est ouverte.",
  "Saisis 2 à 200 caractères.",
  "Chercher un joueur",
  "Sélection",
  "Toute l’alliance",
  "Rangs",
  "Joueurs",
  "Aucun résultat"
 ],
 "es": [
  "Activar",
  "Desactivar",
  "Enviar notificación",
  "Sin conexión. El borrador se mantiene mientras la página esté abierta.",
  "Escribe de 2 a 200 caracteres.",
  "Buscar jugador",
  "Seleccionados",
  "Toda la alianza",
  "Rangos",
  "Jugadores",
  "Sin resultados"
 ],
 "de": [
  "Aktivieren",
  "Deaktivieren",
  "Mitteilung senden",
  "Offline. Der Entwurf bleibt, solange die Seite offen ist.",
  "2 bis 200 Zeichen eingeben.",
  "Spieler suchen",
  "Ausgewählt",
  "Ganze Allianz",
  "Ränge",
  "Spieler",
  "Keine Treffer"
 ]
};
 let drafts={},selected={ranks:new Set(),players:new Set()},blockedUntil=0;
 const offline=()=>navigator.onLine===false;
 function controls(){
  document.querySelectorAll('#acc-push-root button,#acc-push-root input,#acc-push-root textarea,#acc-push-root select').forEach(el=>el.disabled=loading);
  const sendButton=$('acc-push-send');
  if(sendButton)sendButton.disabled=loading||offline()||Date.now()<blockedUntil;
  const btn=$('acc-push-subscribe'),status=$('acc-push-device-status');
  if(!btn||!status)return;
  const active=deviceState==='active';
  const unavailable=ios()&&!standalone()?'ios':!supported()?'unavailable':Notification.permission==='denied'?'permission':null;
  status.textContent=offline()?words[lang()][3]:t(unavailable||({checking:'checking',error:'setup',active:'ready',inactive:'off'})[deviceState]);
  btn.hidden=!!unavailable||offline();
  btn.disabled=loading||btn.hidden||deviceState==='checking'||deviceState==='error';
  btn.textContent=words[lang()][Number(active)];
  btn.dataset.active=String(active);
 }
 const setLoading=value=>{loading=value;controls()};
 window.addEventListener?.('offline',controls);
 window.addEventListener?.('online',()=>{controls();if(!$('page-notifications')?.classList.contains('hidden')){updateStatus();loadTargets();loadHistory()}});
 function render(){
  const target=$('acc-push-root');if(!target)return;
  const l=lang(),w=words[l],a=audiences[l],d=defs[l];
  if(!canSend(currentCategory))currentCategory='drones';
  const body=drafts[currentCategory]??d[currentCategory][1];
  const fold=(id,key,list,empty)=>`<details class="box33"><summary>${esc(t(key))} <span id="acc-push-${id}-count" class="pill33">${list.length}</span></summary><div id="acc-push-${id}">${receiptRows(list,empty)}</div></details>`;
  target.innerHTML=`<section class="box33 flex33 device33"><div><h3>${esc(t('device'))}</h3><p class="note33" id="acc-push-device-status"></p></div><button class="secondary" id="acc-push-subscribe"></button></section>
  <section class="box33 stack33" aria-label="${esc(t('send'))}">
   <div class="grid33 ${officer()?'':'three'}">${Object.keys(d).filter(canSend).map(k=>`<button data-cat="${k}" aria-pressed="${currentCategory===k}">${svg(k)}${esc(d[k][0])}</button>`).join('')}</div>
 <div><div class="flex33"><label class="note33" for="acc-push-message">${esc(t('preview'))}</label><span id="counter33" class="note33">${body.length}/200</span></div><textarea rows="2" maxlength="200" id="acc-push-message">${esc(body)}</textarea></div>
 <div class="flex33 toLine"><label for="acc-push-recipient-mode">${a[0]}</label><select class="wide33" id="acc-push-recipient-mode">${['all','ranks','players'].map((m,i)=>`<option value="${m}" ${m===recipientMode?'selected':''}>${w[7+i]}</option>`).join('')}</select></div>
  <div id="acc-push-audience-options"></div>
  <button class="acc-action acc-action--primary" id="acc-push-send">${esc(w[2])}</button>
  <p id="acc-push-status" role="status" class="feedback33"></p></section>
  ${fold('received','received',received,'emptyReceived')}${fold('history','historyToday',todayHistory(),'empty')}`;
  const field=$('acc-push-message');
  const count=()=>{$('counter33').textContent=field.value.length+'/200';message('')};
  field.oninput=()=>{drafts[currentCategory]=field.value;count()};
  const buttons=target.querySelectorAll('[data-cat]');
  buttons.forEach(btn=>btn.onclick=()=>{
   currentCategory=btn.dataset.cat;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   field.value=drafts[currentCategory]??d[currentCategory][1];count();
  });
  const mode=$('acc-push-recipient-mode');
  mode.onchange=()=>{recipientMode=mode.value;renderAudience();message('')};
  $('acc-push-subscribe').onclick=toggle;
  $('acc-push-send').onclick=send;
  renderAudience();controls();
 }
 function renderAudience(){
  const host=$('acc-push-audience-options');if(!host)return;
  const w=words[lang()],set=selected[recipientMode],players=recipientMode==='players';
  host.hidden=!set;
  if(!set){host.replaceChildren();return}
  const active=targets.filter(x=>x.acc_user_id);
  if(players&&!active.length){host.textContent=audiences[lang()][7];return}
  const options=players?active.map(x=>`<label><input type="checkbox" data-push-user="${esc(x.acc_user_id)}">${esc(x.game_name)} · ${esc(x.rank)}</label>`):
    ['R1','R2','R3','R4','R5'].map(rank=>`<label><input type="checkbox" data-push-rank="${rank}">${rank}</label>`);
  host.innerHTML=`<p class="note33" id="selected33"></p>${players?`<input type="search" id="acc-push-player-search" aria-label="${w[5]}" placeholder="${w[5]}">`:''}
    <div class="${players?'people33':'check33'}">${options.join('')}<span hidden id="none33">${w[10]}</span></div>`;
  const count=()=>{$('selected33').textContent=w[6]+' · '+host.querySelectorAll(':checked').length};
  const boxes=host.querySelectorAll('input[type=checkbox]');
  boxes.forEach(box=>{
   const id=box.dataset.pushUser||box.dataset.pushRank;
   box.checked=set.has(id);
   box.onchange=()=>{set[box.checked?'add':'delete'](id);count();message('')};
  });
  count();
  const search=$('acc-push-player-search');
  if(search)search.oninput=()=>{
   let visible=0;
   boxes.forEach(box=>{
    const row=box.closest('label');
    row.hidden=!row.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
    if(!row.hidden)visible++;
   });
   $('none33').hidden=visible>0;
  };
  controls();
 }
 async function updateStatus(){
  if(!supported()||offline()||Notification.permission==='denied'||(ios()&&!standalone()))return controls();
  const seq=openSeq;
  try{
   const sub=await subscription();
   if(seq!==openSeq)return;
   const {subscribed}=await api('status');
   if(seq===openSeq)deviceState=sub&&subscribed?'active':'inactive';
  }catch{if(seq===openSeq)deviceState='error'}
  controls();
 }
 async function loadTargets(){const seq=openSeq;try{const ctx=context();if(!ctx?.allianceId)return;const {data,error}=await client().from('alliance_members').select('game_name,rank,acc_user_id,archived_at').eq('alliance_id',ctx.allianceId).is('archived_at',null).order('game_name');if(error)throw error;if(seq!==openSeq||ctx.allianceId!==context()?.allianceId)return;targets=(data||[]);renderAudience()}catch(err){if(seq!==openSeq)return;console.warn('Push recipient lookup',err);targets=[];renderAudience()}}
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
 async function send(){
  if(loading||offline()||Date.now()<blockedUntil||!canSend(currentCategory))return;
  const category=currentCategory,body=$('acc-push-message')?.value.trim()||'';
  if(body.length<2||body.length>200)return message(words[lang()][4],true);
  const ranks=[...document.querySelectorAll('[data-push-rank]:checked')].map(n=>n.dataset.pushRank);
  const userIds=[...document.querySelectorAll('[data-push-user]:checked')].map(n=>n.dataset.pushUser);
  if((recipientMode==='ranks'&&!ranks.length)||(recipientMode==='players'&&!userIds.length))return message(audiences[lang()][6],true);
  const {allianceId,userId}=context();
  const same=()=>context().allianceId===allianceId&&context().userId===userId;
  if(previousAlliance&&(previousAlliance!==allianceId||previousUser!==userId))return;
  blockedUntil=Date.now()+900;
  setTimeout(controls,910);
  setLoading(true);message('');
  try{
   const response=await api('send',{category,message:body,recipientMode,recipientRanks:ranks,recipientUserIds:userIds});
   if(!same())return;
   const accepted=Number(response.delivered||0);
   if(accepted>0){
    delete drafts[category];
    render();
    message(t('sent')+accepted+' / '+response.total);
    void loadHistory();
   }else message(t('zeroDelivery'),true);
  }catch{if(same())message(t('failed'),true)}
  finally{setLoading(false)}
 }
 async function loadHistory(){const seq=openSeq;try{const alliance=context()?.allianceId;const result=await api('history');if(seq!==openSeq||alliance!==context()?.allianceId)return;history=Array.isArray(result.items)?result.items:[];const list=$('acc-push-history');if(list)list.innerHTML=receiptRows(todayHistory(),'empty');const count=$('acc-push-history-count');if(count)count.textContent=String(todayHistory().length)}catch(err){console.warn('Notifications history unavailable',err)}}
 async function open(){
  const {allianceId,userId}=context()||{};
  ++openSeq;
  if(allianceId!==previousAlliance||userId!==previousUser){
   previousAlliance=allianceId;previousUser=userId;
   history=[];received=[];currentCategory='drones';recipientMode='all';targets=[];deviceState='checking';
   drafts={};selected={ranks:new Set(),players:new Set()};
  }
  if(!allianceId||!userId){$('acc-push-root')?.replaceChildren();return}
  render();
  await Promise.all([updateStatus(),loadHistory(),loadTargets(),loadReceived()]);
 }
 window.ACCPush={init(opts){context=opts.context;client=opts.client;},open,translate(){if(!$('page-notifications')?.classList.contains('hidden'))open();}};
})();
