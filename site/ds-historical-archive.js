/* ACC v5.53: archived DS assignments and documented exclusions.
   These are planned roles, NOT verified attendance or battle outcomes. */
(function(root){'use strict';
const translations={
 it:{title:'Formazioni storiche recuperate',hint:'Da mail originali: assegnazioni previste, non partecipazioni confermate. Gli esiti non noti non alterano vittorie, sconfitte o statistiche.',unknown:'Esito da verificare',starters:'Titolari',reserves:'Riserve',roles:'Movimenti e ruoli',notes:'Note fonte',excluded:'Esclusi documentati',missing:'Nessuna formazione storica importata.',notListed:'Nessuno registrato',notPlayed:'Non indica un\u2019assenza o una partecipazione effettiva.',warn:'Impossibile leggere l\u2019archivio storico.'},
 en:{title:'Recovered historical lineups',hint:'From original mail: planned assignments, not confirmed attendance. Unknown outcomes do not affect wins or statistics.',unknown:'Result unverified',starters:'Starters',reserves:'Reserves',roles:'Roles and moves',notes:'Source notes',excluded:'Documented exclusions',missing:'No historical lineups imported.',notListed:'None recorded',notPlayed:'Does not imply actual absence or attendance.',warn:'Historical archive unavailable.'},
 fr:{title:'Formations historiques retrouvées',hint:'Anciens courriers : affectations prévues, non présences confirmées. Les résultats inconnus ne modifient pas les statistiques.',unknown:'Résultat non vérifié',starters:'Titulaires',reserves:'Réservistes',roles:'Rôles et mouvements',notes:'Notes de source',excluded:'Exclusions documentées',missing:'Aucune formation archivée.',notListed:'Aucune',notPlayed:'Ne confirme ni absence ni présence.',warn:'Archives indisponibles.'},
 es:{title:'Formaciones históricas recuperadas',hint:'Correos originales: asignaciones previstas, no asistencia confirmada. Los resultados desconocidos no afectan las estadísticas.',unknown:'Resultado sin verificar',starters:'Titulares',reserves:'Reservas',roles:'Roles y movimientos',notes:'Notas de origen',excluded:'Exclusiones documentadas',missing:'No hay formaciones importadas.',notListed:'Ninguno',notPlayed:'No confirma asistencia ni ausencia.',warn:'Archivo no disponible.'},
 de:{title:'Historische Aufstellungen',hint:'Aus ursprünglichen Nachrichten: geplante Besetzung, keine bestätigte Teilnahme. Unbekannte Ergebnisse beeinflussen die Statistik nicht.',unknown:'Ergebnis ungeprüft',starters:'Startspieler',reserves:'Ersatzspieler',roles:'Rollen und Wechsel',notes:'Quellennotizen',excluded:'Dokumentierte Ausschlüsse',missing:'Keine historischen Aufstellungen.',notListed:'Keine',notPlayed:'Keine bestätigte Teilnahme oder Abwesenheit.',warn:'Archiv nicht verfügbar.'}
};
function node(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x}
function itemName(v){return typeof v==='string'?v:String(v?.name||v?.nickname||v?.id||'')}
function list(names,label,w,pmap){const block=node('div',undefined,'acc-history-roster-grid');block.append(node('strong',label+' ('+names.length+')'));const namesBox=node('div',undefined,'acc-history-name-list');for(const name of names){const original=itemName(name),current=name&&typeof name==='object'&&name.id?pmap?.get(name.id):null;namesBox.append(node('span',current||original,'acc-history-name'))}if(!names.length)namesBox.append(node('span',w.notListed,'muted small'));block.append(namesBox);return block}
async function render(box,ctx,players,active){if(!box||!ctx?.client||!ctx.allianceId)return;const lang=document.documentElement.lang?.slice(0,2)||'it',w=translations[lang]||translations.it;
const [a,e]=await Promise.all([
 ctx.client.from('acc_ds_historical_lineups').select('event_friday,slot,result_status,starters,reserves,tactical_roles,notes').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).order('slot',{ascending:true}).limit(100),
 ctx.client.from('acc_ds_rotation_exclusions').select('event_friday,player_id').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(500)
]);if(typeof active==='function'&&!active())return;
const wrapper=node('details',undefined,'acc-history-recovered');wrapper.append(node('summary',w.title));wrapper.append(node('p',w.hint,'muted small'));
const byDate=new Map(),pmap=new Map(players.map(p=>[p.id,p.game_name]));
for(const rec of a.data||[]){if(!byDate.has(rec.event_friday))byDate.set(rec.event_friday,{teams:[],excluded:[]});byDate.get(rec.event_friday).teams.push(rec)}
for(const rec of e.data||[]){if(!byDate.has(rec.event_friday))byDate.set(rec.event_friday,{teams:[],excluded:[]});byDate.get(rec.event_friday).excluded.push(pmap.get(rec.player_id)||rec.player_id)}
if(a.error||e.error){const warning=node('p',w.warn+' '+[a.error?.message,e.error?.message].filter(Boolean).join(' / '),'muted small');warning.setAttribute('role','alert');wrapper.append(warning)}
if(!byDate.size&&!a.error&&!e.error){wrapper.append(node('p',w.missing,'muted small'))}
for(const [date,info] of [...byDate.entries()].sort((x,y)=>y[0].localeCompare(x[0]))){const details=node('details',undefined,'acc-history-roster');const summary=node('summary',date+' · '+info.teams.length+' Team · '+info.excluded.length+' '+w.excluded);details.append(summary);
for(const rec of info.teams){const part=node('div',undefined,'ds-history-entry');part.append(node('strong','Team '+rec.slot+' · '+w.unknown));part.append(list(Array.isArray(rec.starters)?rec.starters:[],w.starters,w,pmap));part.append(list(Array.isArray(rec.reserves)?rec.reserves:[],w.reserves,w,pmap));
const roles=rec.tactical_roles||{};if(Object.keys(roles).length){const roleDetails=node('details');roleDetails.append(node('summary',w.roles));for(const [key,val] of Object.entries(roles))roleDetails.append(node('p',key+': '+(Array.isArray(val)?val.join(', '):String(val)),'muted small'));part.append(roleDetails)}
if(rec.notes){const note=node('details');note.append(node('summary',w.notes),node('p',rec.notes,'muted small'));part.append(note)}details.append(part)}
if(info.excluded.length)details.append(list(info.excluded.sort((a,b)=>a.localeCompare(b)),w.excluded,w,pmap));details.append(node('p',w.notPlayed,'muted small'));wrapper.append(details)}
const mainHistory=[...box.querySelectorAll(':scope > .ds-history-section')].find(s=>s.querySelector('h3')?.textContent?.trim()===({it:'Storico DS',en:'DS History',fr:'Historique DS',es:'Historial DS',de:'DS-Verlauf'}[lang]||'Storico DS'));
(mainHistory||box).append(wrapper);
}
root.ACCDSHistoricalArchive={render};
})(typeof window!=='undefined'?window:globalThis);
