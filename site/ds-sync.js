/* Read-only companion to the DS planner. Never replace the open editor on a poll. */
(function(root){
'use strict';
const words={
 it:['Verifica in corso','Offline','Verifica non riuscita','Ultimo controllo modifiche','Cerca modifiche','Modifiche esterne','Confronta prima di salvare. La bozza resta aperta.','Attività recenti','Ultima modifica per formazione, piano e iscrizione. Sono incluse anche le ultime rettifiche dello storico.','Formazione','Piano','Iscrizione','Rettifica','Cambio data','Dati parziali','Nessuna attività','Tu','Ultimo controllo'],
 en:['Checking','Offline','Check failed','Last change check','Check for changes','External changes','Review before saving. Your draft stays open.','Recent activity','Latest edit per lineup, plan and signup, plus recent history corrections.','Lineup','Plan','Signup','Correction','Date change','Partial data','No activity','You','Last check'],
 fr:['Vérification','Hors ligne','Échec de la vérification','Dernière vérification','Rechercher des modifications','Modifications externes','Vérifiez avant d’enregistrer. Le brouillon reste ouvert.','Activité récente','Dernière modification par équipe, plan et inscription, et corrections récentes.','Équipe','Plan','Inscription','Correction','Changement de date','Données partielles','Aucune activité','Vous','Dernier contrôle'],
 es:['Verificando','Sin conexión','Error de verificación','Última comprobación','Buscar cambios','Cambios externos','Revisa antes de guardar. El borrador sigue abierto.','Actividad reciente','Último cambio por formación, plan e inscripción, y correcciones recientes.','Formación','Plan','Inscripción','Corrección','Cambio de fecha','Datos parciales','Sin actividad','Tú','Última revisión'],
 de:['Prüfung läuft','Offline','Prüfung fehlgeschlagen','Zuletzt geprüft','Änderungen suchen','Externe Änderungen','Vor dem Speichern prüfen. Der Entwurf bleibt offen.','Letzte Aktivitäten','Letzte Änderung je Aufstellung, Plan und Anmeldung sowie aktuelle Korrekturen.','Aufstellung','Plan','Anmeldung','Korrektur','Datumsänderung','Unvollständige Daten','Keine Aktivität','Du','Letzte Prüfung']
};
function diff(local,results){
 const changes=[];
 for(const [index,key] of ['lineups','plans'].entries()){
  const rows=results[index].data;
  for(const side of ['a','b']){
   const base=local[key][side],row=rows.find(r=>r.team===side);
   if(!Number.isInteger(base))throw Error('Missing local version');
   if(base!==(row?.revision??0))changes.push({index,side});
  }
 }
 return changes;
}
function start({client,context,week,valid,versions,signupCheck}){
 const host=document.getElementById('ds-sync');
 if(!host)return;
 const {allianceId,userId}=context();
 const active=()=>!stopped&&valid()&&context()?.userId===userId&&context()?.allianceId===allianceId;
 let stopped=false,checking=false,last=null,sequence=0,activityToken=0;
 const lang=()=>context().lang?.slice(0,2)||'it';
 const t=i=>(words[lang()]||words.it)[i];
 function node(tag,cls=''){const e=document.createElement(tag);e.className=cls;return e}
 const status=node('span','muted small'),button=node('button','secondary'),warning=node('p','ds-lab-postclose-notice');
 const details=node('details'),summary=node('summary'),log=node('div','muted small');
 button.type='button';button.textContent=t(4);summary.textContent=t(7);
 warning.hidden=true;warning.setAttribute('role','status');
 details.append(summary,log);host.replaceChildren(status,button,warning,details);host.hidden=false;
 const visible=()=>!document.hidden&&host.getClientRects().length>0;
 function state(index){
  status.textContent=t(index)+(last?' · '+(index===3?'':t(17)+' ')+last.toLocaleTimeString(lang()):'');
  button.disabled=checking||navigator.onLine===false;
 }
 function read(table,fields){
  let q=client.from(table).select(fields).eq('alliance_id',allianceId);
  if(typeof q.abortSignal==='function'&&root.AbortSignal?.timeout)q=q.abortSignal(root.AbortSignal.timeout(12000));
  return q;
 }
 async function check(force=false){
  if(!active()||checking||(!force&&!visible()))return;
  if(navigator.onLine===false){state(1);return}
  checking=true;const token=++sequence,base=versions();state(0);
  try{
   const results=await Promise.all(['acc_ds_confirmed_lineups','acc_ds_battle_plans'].map(table=>
    read(table,'team,revision').eq('event_friday',week)));
   if(!active()||token!==sequence)return;
   if(results.some(r=>r.error||!Array.isArray(r.data)))throw Error('versions');
   const now=versions();
   if(JSON.stringify(base)!==JSON.stringify(now)){state(2);return}
   const changes=diff(now,results);
   warning.hidden=!changes.length;
   warning.textContent=changes.length?t(5)+' · '+changes.map(c=>t(9+c.index)+' '+c.side.toUpperCase()).join(', ')+'. '+t(6):'';
   last=new Date();state(3);
  }catch{if(active()&&token===sequence)state(navigator.onLine===false?1:2)}
  finally{if(token===sequence){checking=false;button.disabled=navigator.onLine===false}}
 }
 async function activity(){
  if(!active()||!details.open)return;
  const token=++activityToken;
  log.textContent=t(0);
  const recent=(table,fields,time,current=true)=>{
   let q=read(table,fields);
   if(current)q=q.eq('event_friday',week);
   return q.order(time,{ascending:false}).limit(20);
  };
  const results=await Promise.allSettled([
   recent('acc_ds_confirmed_lineups','team,revision,updated_at','updated_at'),
   recent('acc_ds_battle_plans','team,revision,updated_at,updated_by','updated_at'),
   recent('acc_ds_registrations','player_name,updated_at','updated_at'),
   recent('acc_ds_history_correction_audit','revision,changed_at,changed_by','changed_at',false),
   recent('acc_ds_history_date_audit','old_date,new_date,changed_at,changed_by','changed_at',false),
   read('alliance_memberships','user_id,game_player_name')
  ]);
  if(!active()||token!==activityToken||!details.open)return;
  const rows=results.map(r=>r.status==='fulfilled'&&!r.value.error?r.value.data||[]:[]);
  const names=new Map(rows.pop().map(r=>[r.user_id,r.game_player_name]));
  const items=rows.flatMap((group,i)=>group.map(row=>({row,i,date:new Date(row.updated_at||row.changed_at)})))
   .filter(item=>Number.isFinite(+item.date)).sort((a,b)=>b.date-a.date).slice(0,20);
  log.textContent=t(8);
  if(results.some(r=>r.status==='rejected'||r.value.error))log.append(' · '+t(14));
  if(!items.length){log.append(' · '+t(15));return}
  const list=node('ul');
  for(const {row,i,date} of items){
   const actor=row.updated_by||row.changed_by;
   const item=node('li');
   const target=row.team?.toUpperCase()||row.player_name||(row.old_date?row.old_date+' → '+row.new_date:'');
   item.textContent=[date.toLocaleString(lang(),{dateStyle:'short',timeStyle:'short'}),t(i+9),target,
    row.revision?'v'+row.revision:'',actor===userId?t(16):names.get(actor)].filter(Boolean).join(' · ');
   list.append(item);
  }
  log.append(list);
 }
 const refresh=()=>{if(!active()||!visible()||checking)return;void check();signupCheck();if(details.open)void activity()};
 const offline=()=>{sequence++;checking=false;state(1)};
 const focus=()=>{if(!document.hidden)refresh()};
 button.onclick=refresh;
 details.ontoggle=()=>{if(details.open)void activity();else{activityToken++;log.replaceChildren()}};
 root.addEventListener('offline',offline);root.addEventListener('online',refresh);
 document.addEventListener('visibilitychange',focus);
 const timer=setInterval(()=>{if(active()&&visible()&&navigator.onLine!==false&&!checking){void check();signupCheck()}},45000);
 void check(true);
 return {check,stop(){
  stopped=true;sequence++;activityToken++;clearInterval(timer);
  root.removeEventListener('offline',offline);root.removeEventListener('online',refresh);
  document.removeEventListener('visibilitychange',focus);
  host.hidden=true;host.replaceChildren();
 }};
}
root.ACCDSSync={start,diff};
})(typeof window==='undefined'?globalThis:window);
