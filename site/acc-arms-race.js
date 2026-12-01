(function(root){'use strict';
// Days 1–7 (Monday–Sunday, UTC-02:00 server clock), checked against the user's seven screenshots.
const WEEK=[
 ['building','unit','hero','tech','hero','drone'],
 ['unit','tech','building','drone','hero','building'],
 ['drone','hero','tech','building','unit','tech'],
 ['building','unit','hero','tech','drone','hero'],
 ['tech','drone','unit','hero','building','unit'],
 ['unit','tech','building','drone','hero','building'],
 ['drone','hero','tech','building','unit','tech']];
const L={
 it:{synergy:'Sinergia VS',synergyHelp:'Fase utile anche per il VS di oggi',swapTooLate:'Negli ultimi 5 minuti lo scambio non è disponibile. Verifica anche le ricompense non riscosse nel gioco.',title:'Corsa alle Armi',active:'Fase attuale',next:'Prossima fase',daily:'Programma di oggi',until:'Termina alle',remain:'Tempo rimanente',score:'Come fare punti',swap:'Scambia la fase attuale',swapUsed:'Scambio di oggi utilizzato',swapHelp:'Puoi scambiare la fase attuale con una fase precedente non sfruttata oppure con una successiva. Conferma lo scambio anche nel gioco.',first:'Fase attuale',second:'Con la fase',confirm:'Conferma scambio',cancel:'Annulla',swapSaved:'Scambio salvato per il tuo account ACC. Effettua lo stesso scambio anche nel gioco.',swapError:'Impossibile salvare lo scambio. Riprova.',swapLocked:'Scambio disponibile dopo il caricamento dei dati.',building:'Costruzione della città',unit:'Potenziamento del soldato',hero:"Potenziamento dell’eroe",tech:'Ricerca Tecnologia',drone:'Boost Drone',tips:{building:['Completa potenziamenti degli edifici per aumentare la potenza.','Usa accelerazioni di costruzione.'],unit:['Addestra o promuovi le unità.','Usa accelerazioni di addestramento.'],hero:['Usa biglietti di reclutamento leggendario.','Utilizza oggetti EXP eroe.'],tech:['Completa ricerche e ottieni potenza tecnologica.','Usa accelerazioni di ricerca.'],drone:['Spendi resistenza in attività che la consumano.','Utilizza dati di combattimento drone.']}},
 en:{synergy:'VS synergy',synergyHelp:'This phase also scores in today’s VS',swapTooLate:'Swapping is unavailable in the last 5 minutes. Also check unclaimed in-game rewards.',title:'Arms Race',active:'Current phase',next:'Next phase',daily:'Today’s schedule',until:'Ends at',remain:'Time left',score:'How to earn points',swap:'Swap current phase',swapUsed:'Today’s swap used',swapHelp:'Swap the current phase with an earlier unused phase or a later one. Confirm the same swap in game.',first:'Current phase',second:'Swap with',confirm:'Confirm swap',cancel:'Cancel',swapSaved:'Saved for your ACC account. Make the same swap in the game.',swapError:'Could not save swap. Try again.',swapLocked:'Swap available once data has loaded.',building:'City Building',unit:'Unit Progression',hero:'Hero Advancement',tech:'Tech Research',drone:'Drone Boost',tips:{building:['Complete building upgrades to gain building power.','Use construction speedups.'],unit:['Train or promote troops.','Use training speedups.'],hero:['Use legendary recruitment tickets.','Spend Hero EXP items.'],tech:['Complete research to gain tech power.','Use research speedups.'],drone:['Spend stamina on eligible actions.','Use drone combat data.']}},
 fr:{synergy:'Synergie VS',synergyHelp:'Cette phase permet aussi de marquer des points VS',swapTooLate:'Échange indisponible dans les 5 dernières minutes. Vérifiez aussi les récompenses non récupérées.',title:'Course aux armements',active:'Phase actuelle',next:'Phase suivante',daily:'Programme du jour',until:'Se termine à',remain:'Temps restant',score:'Comment gagner des points',swap:'Échanger la phase actuelle',swapUsed:'Échange du jour utilisé',swapHelp:'Échangez la phase actuelle avec une phase précédente non utilisée ou une phase future. Confirmez dans le jeu.',first:'Phase actuelle',second:'Échanger avec',confirm:'Confirmer',cancel:'Annuler',swapSaved:'Échange enregistré sur votre compte ACC. Faites le même échange dans le jeu.',swapError:'Impossible de sauvegarder.',swapLocked:'Échange disponible après le chargement.',building:'Construction',unit:'Entraînement des unités',hero:'Amélioration des héros',tech:'Recherche technologique',drone:'Amélioration du drone',tips:{building:['Terminer les améliorations des bâtiments.','Utiliser des accélérations de construction.'],unit:['Entraîner ou promouvoir des unités.','Utiliser des accélérations d’entraînement.'],hero:['Utiliser des tickets de recrutement légendaire.','Dépenser de l’EXP de héros.'],tech:['Terminer des recherches.','Utiliser des accélérations de recherche.'],drone:['Dépenser de l’endurance.','Utiliser des données de combat du drone.']}},
 es:{synergy:'Sinergia VS',synergyHelp:'Esta fase también suma puntos en VS',swapTooLate:'Intercambio no disponible en los últimos 5 minutos. Comprueba también las recompensas pendientes.',title:'Carrera armamentista',active:'Fase actual',next:'Próxima fase',daily:'Programa de hoy',until:'Termina a las',remain:'Tiempo restante',score:'Cómo ganar puntos',swap:'Intercambiar fase actual',swapUsed:'Intercambio diario utilizado',swapHelp:'Intercambia la fase actual con una fase anterior no aprovechada o con una futura. Confírmalo en el juego.',first:'Fase actual',second:'Intercambiar con',confirm:'Confirmar',cancel:'Cancelar',swapSaved:'Guardado en tu cuenta ACC. Haz el mismo intercambio en el juego.',swapError:'No se pudo guardar.',swapLocked:'Disponible tras cargar datos.',building:'Construcción',unit:'Entrenamiento de unidades',hero:'Mejora de héroes',tech:'Investigación tecnológica',drone:'Mejora del dron',tips:{building:['Completa mejoras de edificios.','Usa aceleradores de construcción.'],unit:['Entrena o asciende tropas.','Usa aceleradores de entrenamiento.'],hero:['Usa tickets de reclutamiento legendario.','Utiliza objetos de EXP de héroe.'],tech:['Completa investigaciones.','Usa aceleradores de investigación.'],drone:['Gasta resistencia.','Usa datos de combate del dron.']}},
 de:{synergy:'VS-Synergie',synergyHelp:'Diese Phase kann auch VS-Punkte bringen',swapTooLate:'In den letzten 5 Minuten kein Tausch möglich. Prüfe auch nicht abgeholte Belohnungen.',title:'Wettrüsten',active:'Aktuelle Phase',next:'Nächste Phase',daily:'Heutiger Plan',until:'Endet um',remain:'Verbleibende Zeit',score:'So sammelst du Punkte',swap:'Aktuelle Phase tauschen',swapUsed:'Tausch heute verwendet',swapHelp:'Tausche die aktuelle Phase gegen eine frühere ungenutzte oder eine spätere Phase. Bestätige den Tausch im Spiel.',first:'Aktuelle Phase',second:'Tauschen mit',confirm:'Tausch bestätigen',cancel:'Abbrechen',swapSaved:'Für dein ACC-Konto gespeichert. Tausche auch im Spiel.',swapError:'Speichern fehlgeschlagen.',swapLocked:'Nach dem Laden verfügbar.',building:'Bau',unit:'Truppenausbildung',hero:'Heldenentwicklung',tech:'Forschung',drone:'Drohnenboost',tips:{building:['Gebäude abschließen.','Bau-Beschleuniger einsetzen.'],unit:['Truppen ausbilden oder befördern.','Ausbildungs-Beschleuniger einsetzen.'],hero:['Legendäre Rekrutierungstickets einsetzen.','Helden-EP verwenden.'],tech:['Forschung abschließen.','Forschungs-Beschleuniger einsetzen.'],drone:['Ausdauer verwenden.','Drohnenkampfdaten einsetzen.']}}};
const serverOffset=-120;
const intervalMs=4*60*60*1000;
let state={key:'',swap:null,loading:false,loaded:false,error:false,token:0};
let clock=null;
function lookup(now){const server=new Date(now.getTime()+serverOffset*60000);const dow=(server.getUTCDay()+6)%7,slot=Math.floor(server.getUTCHours()/4);const serverDate=server.toISOString().slice(0,10);const dayStartUtc=Date.UTC(server.getUTCFullYear(),server.getUTCMonth(),server.getUTCDate(),2);return {dow,slot,serverDate,dayStartUtc};}
function entries(now=new Date(),swap=null){const x=lookup(now),types=WEEK[x.dow].slice();if(swap&&Number.isInteger(swap.first_slot)&&Number.isInteger(swap.second_slot)&&swap.first_slot>=0&&swap.second_slot<6&&swap.first_slot<swap.second_slot){const a=types[swap.first_slot];types[swap.first_slot]=types[swap.second_slot];types[swap.second_slot]=a;}return types.map((type,i)=>({type,start:new Date(x.dayStartUtc+i*intervalMs),end:new Date(x.dayStartUtc+(i+1)*intervalMs)}));}
function eligibleSwapTargets(currentSlot){return Number.isInteger(currentSlot)&&currentSlot>=0&&currentSlot<=5?Array.from({length:6},(_,i)=>i).filter(i=>i!==currentSlot):[];}
function timeLeft(ms){const seconds=Math.max(0,Math.ceil(ms/1000));return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':');}
const el=(tag,klass,text)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e;};
function safeZone(zone){try{new Intl.DateTimeFormat('en',{timeZone:zone}).format(new Date());return zone;}catch{return 'UTC';}}
function getSnapshot(opts){const now=new Date(),x=lookup(now);const userId=String(opts.userId?.()||'');const key=userId+'|'+x.serverDate;return {now,x,userId,key};}
async function loadSwap(host,opts,snapshot){const sb=opts.sb?.();if(!snapshot.userId||!sb){state={key:snapshot.key,swap:null,loading:false,loaded:true,error:true,token:state.token+1};return;}
 const token=state.token+1;state={key:snapshot.key,swap:null,loading:true,loaded:false,error:false,token};
 try{const {data,error}=await sb.from('acc_arms_race_swaps').select('first_slot,second_slot').eq('server_date',snapshot.x.serverDate).eq('user_id',snapshot.userId).maybeSingle();if(error)throw error;if(token!==state.token)return;state={key:snapshot.key,swap:data||null,loading:false,loaded:true,error:false,token};}
 catch(err){console.warn('ACC Arms Race swap load',err);if(token!==state.token)return;state={key:snapshot.key,swap:null,loading:false,loaded:true,error:true,token};}
 if(host.isConnected){render(host,opts);document.dispatchEvent(new Event("acc:arms-phase-ready"));}
}
function render(host,opts={}){if(!host)return;const shot=getSnapshot(opts);if(state.key!==shot.key&&!state.loading){void loadSwap(host,opts,shot);}
 const language=(opts.lang?.()||'it').slice(0,2),t=L[language]||L.en;const zone=safeZone(opts.zone?.()||'UTC');const fmt=d=>new Intl.DateTimeFormat(language,{timeZone:zone,hour:'2-digit',minute:'2-digit'}).format(d);
 const currentSwap=state.key===shot.key?state.swap:null;
 const data=entries(shot.now,currentSwap),active=data[shot.x.slot];const next=shot.x.slot===5?{type:WEEK[(shot.x.dow+1)%7][0],start:active.end}:data[shot.x.slot+1];
 const detailsOpen=host.querySelector('details.acc-ar-details')?.open??false;
 const tipsOpen=host.querySelector('details.acc-ar-tips-toggle')?.open??false;
 const previousSecond=host.querySelector('#acc-ar-swap-b')?.value;const swapOpen=!!host.querySelector('.acc-ar-swap-form:not([hidden])');
 host.replaceChildren();host.append(el('h3',null,t.title));
 const summary=el('div','acc-ar-summary');const box=(heading,type,extra)=>{const b=el('div','acc-ar-stat');b.append(el('small',null,heading),el('strong',null,t[type]),el('span',null,extra));summary.append(b);};
 box(t.active,active.type,'');host.append(summary);
 const activeName=summary.querySelector('.acc-ar-stat strong');
 const synergyBadge=el('span','acc-ar-synergy-badge');synergyBadge.textContent='✦ VS';synergyBadge.title=t.synergyHelp;
 synergyBadge.setAttribute('aria-label',t.synergyHelp);
 activeName?.append(' ',synergyBadge);
 function updateSynergy(){
  const now=new Date();const phase=lookup(now);
  const confirmed=!!shot.userId&&state.loaded&&!state.loading&&!state.error&&state.key===shot.userId+'|'+phase.serverDate;
  const key=confirmed?root.ACCAllianceVS?.synergyFor?.(phase.dow,entries(now,state.swap)[phase.slot].type):null;
  synergyBadge.hidden=!key;
 }
 updateSynergy();
 const remaining=el('div','acc-ar-progress');const progLabel=el('div','acc-ar-progress-label');progLabel.append(el('span',null,t.remain));const countdown=el('strong','acc-ar-countdown');progLabel.append(countdown);remaining.append(progLabel);host.append(remaining);
 const progress=el('progress','acc-ar-meter');progress.max=intervalMs;host.append(progress);
 const advice=el('details','acc-ar-tips-toggle');advice.open=tipsOpen;advice.append(el('summary',null,t.score));const tips=el('div','acc-ar-tips');const tipsList=el('ul');(t.tips[active.type]||[]).forEach(item=>tipsList.append(el('li',null,item)));tips.append(tipsList);advice.append(tips);host.append(advice);
 const details=el('details','acc-ar-details');details.open=detailsOpen;details.append(el('summary',null,t.daily));const list=el('ol','acc-ar-list');data.forEach((item,i)=>{const li=el('li',i===shot.x.slot?'acc-ar-current':'');li.append(el('span',null,fmt(item.start)+' – '+fmt(item.end)),el('b',null,t[item.type]));list.append(li)});details.append(list);host.append(details);
 const swapArea=el('div','acc-ar-swap');const used=Boolean(currentSwap);const swapBtn=el('button','acc-action acc-action--secondary acc-ar-swap-button',used?t.swapUsed:t.swap);swapBtn.type='button';swapBtn.disabled=used||state.loading||state.error||!shot.userId||active.end.getTime()-shot.now.getTime()<=5*60*1000;swapArea.append(swapBtn);
 const form=el('div','acc-ar-swap-form');form.hidden=!swapOpen||used;form.append(el('p',null,t.swapHelp));
 const row=el('div','acc-ar-swap-row');
 const firstLabel=el('label',null,t.first);const activeDisplay=el('strong','acc-ar-swap-current',fmt(active.start)+' · '+t[active.type]);firstLabel.append(activeDisplay);
 const secondLabel=el('label',null,t.second);const b=el('select');b.id='acc-ar-swap-b';
 const availableIndices=eligibleSwapTargets(shot.x.slot);
 for(const i of availableIndices){const option=el('option',null,fmt(data[i].start)+' · '+t[data[i].type]);option.value=String(i);b.append(option);}
 if(availableIndices.some(i=>String(i)===String(previousSecond)))b.value=String(previousSecond);
 secondLabel.append(b);row.append(firstLabel,secondLabel);form.append(row);
 const actions=el('div','acc-ar-swap-actions');const save=el('button','acc-action acc-action--primary',t.confirm);save.type='button';const cancel=el('button','acc-action acc-action--secondary',t.cancel);cancel.type='button';const msg=el('div','acc-ar-message');actions.append(save,cancel);form.append(actions,msg);swapArea.append(form);details.append(swapArea);
 swapBtn.addEventListener('click',()=>{form.hidden=!form.hidden;});cancel.addEventListener('click',()=>form.hidden=true);
 save.addEventListener('click',async()=>{const current=getSnapshot(opts);if(!current.userId||current.key!==shot.key)return;const first=current.x.slot,second=Number(b.value);if(current.x.slot!==shot.x.slot||!eligibleSwapTargets(first).includes(second))return;if(entries(current.now,state.swap)[first].end.getTime()-current.now.getTime()<=5*60*1000){msg.textContent=t.swapTooLate;return;}const sb=opts.sb?.();if(!sb)return;
  save.disabled=true;const {error}=await sb.from('acc_arms_race_swaps').insert({user_id:current.userId,server_date:current.x.serverDate,first_slot:Math.min(first,second),second_slot:Math.max(first,second)});
  if(error){msg.textContent=t.swapError;save.disabled=false;await loadSwap(host,opts,current);return;}
  state={key:current.key,swap:{first_slot:Math.min(first,second),second_slot:Math.max(first,second)},loading:false,loaded:true,error:false,token:state.token+1};render(host,opts);
  const note=el('p','acc-ar-message acc-ar-confirmation',t.swapSaved);host.append(note);
 });
 const tick=()=>{if(!host.isConnected){if(clock){clearInterval(clock);clock=null;}return;}const current=new Date();if(lookup(current).serverDate!==shot.x.serverDate||lookup(current).slot!==shot.x.slot){render(host,opts);return;}const elapsed=Math.max(0,Math.min(intervalMs,current.getTime()-active.start.getTime()));progress.value=elapsed;const ratio=Math.max(0,(active.end.getTime()-current.getTime())/intervalMs);host.style.setProperty('--acc-progress-color',ratio<=.15?'#ff4d58':ratio<=.5?'#ffad32':'#23d982');progress.setAttribute('aria-label',t.remain);countdown.textContent=timeLeft(active.end.getTime()-current.getTime());};
 if(clock)clearInterval(clock);tick();updateSynergy();clock=setInterval(()=>{tick();updateSynergy()},1000);
}
function currentPhase(now=new Date(),userId=''){
 const x=lookup(now);
 const identity=String(userId||'');
 // Never show a recommendation from an unverified personal schedule while an
 // account-specific swap is still being loaded or the backend was unavailable.
 if(!identity||!state.loaded||state.loading||state.error||state.key!==identity+'|'+x.serverDate)return null;
 return {type:entries(now,state.swap)[x.slot].type,slot:x.slot,serverDate:x.serverDate};
}
root.ACCArmsRace={entries,lookup,render,timeLeft,currentPhase,eligibleSwapTargets};
if(typeof module==='object'&&module.exports)module.exports=root.ACCArmsRace;
})(typeof window!=='undefined'?window:globalThis);
