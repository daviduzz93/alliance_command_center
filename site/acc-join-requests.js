/* ACC v5.62: officer-controlled waitlist, separate from historical roster records. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const tr={
 it:['Richieste di ingresso','Aggiorna','Nessuna richiesta in attesa.','Collega scheda esistente','In attesa di un posto','Approva','Rifiuta','Posti attivi','Errore nella gestione della richiesta: '],
 en:['Join requests','Refresh','No pending requests.','Link existing player','Waiting for an open slot','Approve','Reject','Active slots','Unable to handle request: '],
 fr:['Demandes d’entrée','Actualiser','Aucune demande en attente.','Lier la fiche existante','En attente d’une place','Approuver','Refuser','Places actives','Erreur de traitement : '],
 es:['Solicitudes de ingreso','Actualizar','No hay solicitudes pendientes.','Vincular ficha existente','Esperando una plaza','Aprobar','Rechazar','Plazas activas','Error de gestión: '],
 de:['Beitrittsanfragen','Aktualisieren','Keine offenen Anfragen.','Vorhandenen Spieler verknüpfen','Warten auf freien Platz','Genehmigen','Ablehnen','Aktive Plätze','Fehler: ']
};
let context=null,client=null,loading=false;
function getText(){return tr[context?.lang]||tr.it}
function node(tag,content,cls){const x=document.createElement(tag);if(cls)x.className=cls;if(content!=null)x.textContent=content;return x}
async function load(c,sb){const panel=$('acc-join-requests');if(!panel)return;
 context=c;client=sb;const officer=Boolean(c?.allianceId&&['R4','R5'].includes(c.rank)&&sb);
 panel.classList.toggle('hidden',!officer);if(!officer)return;
 const tt=getText();
 const heading=$('roster-join-heading');
 heading.textContent=tt[0];
 $('acc-join-requests-title').textContent=tt[0];$('acc-join-refresh').textContent=tt[1];
 $('acc-join-refresh').onclick=()=>load(context,client);if(loading)return;loading=true;
 try{
 const [requests,roster,rosterPlayers]=await Promise.all([
  sb.from('acc_alliance_join_requests').select('id,player_name,reason,created_at,existing_roster_id').eq('alliance_id',c.allianceId).eq('status','pending').order('created_at'),
  sb.from('alliance_members').select('id', {count:'exact',head:true}).eq('alliance_id',c.allianceId).is('archived_at',null),
  sb.from('alliance_members').select('id,game_name,acc_user_id').eq('alliance_id',c.allianceId).is('archived_at',null).is('acc_user_id',null).order('game_name')
 ]);
 if(context?.allianceId!==c.allianceId)return;
 const list=$('acc-join-request-list');list.replaceChildren();if(requests.error){panel.open=true;list.append(node('p',requests.error.message,'muted'));return}
 const count=requests.data?.length||0;
 heading.textContent=tt[0]+' · '+count;
 panel.open=count>0;
 $('acc-join-summary').textContent=tt[7]+': '+(roster.count??'?')+'/100 · '+(requests.data||[]).length+' '+tt[0].toLowerCase();
 if(!requests.data?.length){list.append(node('p',tt[2],'muted small'));return}
 for(const r of requests.data){const row=node('div',null,'roster-player');const detail=node('div');detail.append(node('strong',r.player_name),node('p',r.reason==='link_existing'?tt[3]:r.reason==='identity_review'?'Identità da verificare prima dell’ingresso':tt[4],'muted small'));row.append(detail);
 if(r.reason==='identity_review'){
   const ctrl=node('div',null,'join-identity-officer');
   const sel=node('select');sel.setAttribute('aria-label','Scheda Last War da collegare');
   sel.append(new Option('Seleziona scheda Last War',''));
   for(const p of rosterPlayers.data||[])sel.append(new Option(p.game_name,p.id));
   const link=node('button','Collega scheda','secondary');link.type='button';
   link.onclick=async()=>{if(!sel.value)return;link.disabled=true;
    const {error}=await client.rpc('acc_officer_resolve_join_identity',{p_request_id:r.id,p_roster_id:sel.value,p_confirm_new:false});
    if(error){alert(tt[8]+error.message);link.disabled=false;return;}
    const {error:approveError}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:true});
    if(approveError)alert(tt[8]+approveError.message);await load(context,client);
   };
   const newBtn=node('button','Approva come nuovo','secondary');newBtn.type='button';
   newBtn.onclick=async()=>{if(!confirm('Confermi che non esiste già una scheda per questo giocatore? Una nuova scheda potrebbe creare duplicati.'))return;
    newBtn.disabled=true;const {error}=await client.rpc('acc_officer_resolve_join_identity',{p_request_id:r.id,p_roster_id:null,p_confirm_new:true});
    if(error){alert(tt[8]+error.message);newBtn.disabled=false;return;}
    const {error:approveError}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:true});
    if(approveError)alert(tt[8]+approveError.message);await load(context,client);
   };
   ctrl.append(sel,link,newBtn);row.append(ctrl);
   const reject=node('button',tt[6],'secondary');reject.type='button';reject.onclick=async()=>{reject.disabled=true;const {error}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:false});if(error){alert(tt[8]+error.message);reject.disabled=false}else await load(context,client);};row.append(reject);list.append(row);continue;
  }
  for(const [approve,label] of [[true,tt[5]],[false,tt[6]]]){const b=node('button',label,approve?'primary':'secondary');b.type='button';b.onclick=async()=>{b.disabled=true;const {error}=await client.rpc('acc_decide_join_request',{p_request_id:r.id,p_approve:approve});if(error){alert(tt[8]+error.message);b.disabled=false}else{await load(context,client);window.ACCRoster?.open?.()}};row.append(b)}list.append(row)}
 }finally{loading=false}
}
window.ACCJoinRequests={load};
})();
