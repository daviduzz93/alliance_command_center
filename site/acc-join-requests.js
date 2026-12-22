/* ACC v5.62: officer-controlled waitlist, separate from historical roster records. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const tr={
 it:['Richieste di ingresso','Aggiorna','Nessuna richiesta in attesa.','Collega scheda esistente','In attesa di un posto','Approva','Rifiuta','Posti attivi','Errore nella gestione della richiesta: ','Identità da verificare prima dell’ingresso','Scheda Last War da collegare','Seleziona scheda Last War','Collega scheda','Approva come nuovo','Confermi che non esiste già una scheda per questo giocatore? Una nuova scheda potrebbe creare duplicati.'],
 en:['Join requests','Refresh','No pending requests.','Link existing player','Waiting for an open slot','Approve','Reject','Active slots','Unable to handle request: ','Verify identity before admission','Last War profile to link','Select a Last War profile','Link profile','Approve as new','Have you checked that this player has no profile? Creating one could cause a duplicate.'],
 fr:['Demandes d’entrée','Actualiser','Aucune demande en attente.','Lier la fiche existante','En attente d’une place','Approuver','Refuser','Places actives','Erreur de traitement : ','Vérifier l’identité avant l’admission','Fiche Last War à associer','Choisir une fiche Last War','Associer la fiche','Accepter comme nouveau joueur','Avez-vous vérifié que ce joueur n’a pas déjà de fiche ? Vous risquez de créer un doublon.'],
 es:['Solicitudes de ingreso','Actualizar','No hay solicitudes pendientes.','Vincular ficha existente','Esperando una plaza','Aprobar','Rechazar','Plazas activas','Error de gestión: ','Verifica la identidad antes de admitir al jugador','Ficha de Last War que se vinculará','Selecciona una ficha de Last War','Vincular ficha','Aprobar como nuevo','¿Has comprobado que este jugador no tiene ficha? Podrías crear un duplicado.'],
 de:['Beitrittsanfragen','Aktualisieren','Keine offenen Anfragen.','Vorhandenen Spieler verknüpfen','Warten auf freien Platz','Genehmigen','Ablehnen','Aktive Plätze','Fehler: ','Identität vor der Aufnahme prüfen','Zu verknüpfendes Last War-Profil','Last War-Profil auswählen','Profil verknüpfen','Als neuen Spieler aufnehmen','Hast du geprüft, ob dieser Spieler bereits ein Profil hat? Ein weiteres Profil könnte ein Duplikat sein.']
};
let context=null,client=null,loading=false;
function getText(){return tr[document.documentElement?.lang]||tr[context?.lang]||tr.it}
function translate(){
 const panel=$('acc-join-requests');
 if(!context||!panel||panel.classList.contains('hidden'))return;
 const tt=getText();
 $('roster-join-heading').textContent=tt[0]+(panel.dataset.count?' · '+panel.dataset.count:'');
 $('acc-join-requests-title').textContent=tt[0];
 $('acc-join-refresh').textContent=tt[1];
 if(panel.dataset.count)$('acc-join-summary').textContent=tt[7]+': '+panel.dataset.active+'/100';
 for(const el of panel.querySelectorAll('[data-join-copy]'))el.textContent=tt[el.dataset.joinCopy];
 for(const el of panel.querySelectorAll('.join-identity-officer select'))el.setAttribute('aria-label',tt[10]);
}
function node(tag,content,cls){const x=document.createElement(tag);if(cls)x.className=cls;if(content!=null)x.textContent=content;return x}
async function load(c,sb,activePlayers=null){const panel=$('acc-join-requests');if(!panel)return;
 context=c;client=sb;const officer=Boolean(c?.allianceId&&['R4','R5'].includes(c.rank)&&sb);
 panel.classList.toggle('hidden',!officer);if(!officer)return;
 let tt=getText();
 const heading=$('roster-join-heading');
 heading.textContent=tt[0];
 $('acc-join-requests-title').textContent=tt[0];$('acc-join-refresh').textContent=tt[1];
 $('acc-join-refresh').onclick=()=>load(context,client);if(loading)return;loading=true;
 try{
 const [requests,roster,rosterPlayers]=await Promise.all([
  sb.from('acc_alliance_join_requests').select('id,player_name,reason,created_at,existing_roster_id').eq('alliance_id',c.allianceId).eq('status','pending').order('created_at'),
  // Only the initial roster load passes its fresh active rows. Manual
  // refreshes and decisions still re-read the server.
  activePlayers?{count:activePlayers.length}:sb.from('alliance_members').select('id', {count:'exact',head:true}).eq('alliance_id',c.allianceId).is('archived_at',null),
  activePlayers?{data:activePlayers.filter(p=>p.acc_user_id==null)}:sb.from('alliance_members').select('id,game_name,acc_user_id').eq('alliance_id',c.allianceId).is('archived_at',null).is('acc_user_id',null).order('game_name')
 ]);
 if(context?.allianceId!==c.allianceId)return;
 tt=getText();
 const list=$('acc-join-request-list');list.replaceChildren();if(requests.error){panel.open=true;list.append(node('p',requests.error.message,'muted'));return}
 const count=requests.data?.length||0;
 panel.dataset.count=String(count);panel.dataset.active=String(roster.count??'?');
 function copy(tag,index,cls){const el=node(tag,tt[index],cls);el.dataset.joinCopy=index;return el}
 heading.textContent=tt[0]+' · '+count;
 panel.open=count>0;
 $('acc-join-summary').textContent=tt[7]+': '+(roster.count??'?')+'/100';
 if(!requests.data?.length){list.append(copy('p',2,'muted small'));return}
 for(const r of requests.data){const row=node('div',null,'roster-player');const detail=node('div');detail.append(node('strong',r.player_name),copy('p',r.reason==='link_existing'?3:r.reason==='identity_review'?9:4,'muted small'));row.append(detail);
 if(r.reason==='identity_review'){
   const ctrl=node('div',null,'join-identity-officer');
   const sel=node('select');sel.setAttribute('aria-label',tt[10]);
   sel.append(new Option(tt[11],''));sel.options[0].dataset.joinCopy=11;
   for(const p of rosterPlayers.data||[])sel.append(new Option(p.game_name,p.id));
   const link=copy('button',12,'secondary');link.type='button';
   link.onclick=async()=>{if(!sel.value)return;link.disabled=true;
    const {error}=await client.rpc('acc_officer_resolve_join_identity',{p_request_id:r.id,p_roster_id:sel.value,p_confirm_new:false});
    if(error){alert(getText()[8]+error.message);link.disabled=false;return;}
    const {error:approveError}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:true});
    if(approveError)alert(getText()[8]+approveError.message);await load(context,client);
   };
   const newBtn=copy('button',13,'secondary');newBtn.type='button';
   newBtn.onclick=async()=>{if(!confirm(getText()[14]))return;
    newBtn.disabled=true;const {error}=await client.rpc('acc_officer_resolve_join_identity',{p_request_id:r.id,p_roster_id:null,p_confirm_new:true});
    if(error){alert(getText()[8]+error.message);newBtn.disabled=false;return;}
    const {error:approveError}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:true});
    if(approveError)alert(getText()[8]+approveError.message);await load(context,client);
   };
   ctrl.append(sel,link,newBtn);row.append(ctrl);
   const reject=copy('button',6,'secondary');reject.type='button';reject.onclick=async()=>{reject.disabled=true;const {error}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:false});if(error){alert(getText()[8]+error.message);reject.disabled=false}else await load(context,client);};row.append(reject);list.append(row);continue;
  }
  for(const approve of [true,false]){const b=copy('button',approve?5:6,approve?'primary':'secondary');b.type='button';b.onclick=async()=>{b.disabled=true;const {error}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:approve});if(error){alert(getText()[8]+error.message);b.disabled=false}else{await load(context,client);window.ACCRoster?.open?.()}};row.append(b)}list.append(row)}
 }finally{loading=false}
}
window.ACCJoinRequests={load,translate};
})();
