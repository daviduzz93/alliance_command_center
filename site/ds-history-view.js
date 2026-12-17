/* Read-only list sourced from acc-test. No simulated statistics. */
(function(root){'use strict';const $=id=>document.getElementById(id);let requested=0,activeContext=null;
const words={it:['Battaglie','Panoramica','Statistiche giocatori','DS archiviate','Vittorie','Sconfitte','Vittorie %','Dati insufficienti','Titolare','Riserva','Escluso','Ultimi 4 venerdì','Non disponibile: servono formazioni definitive con titolari, riserve e iscritti.','Nessuna Desert Storm archiviata.','Impossibile leggere lo storico.','Caricamento storico…','Da definire','Nessun risultato'],en:['Battles','Overview','Player statistics','Archived battles','Wins','Losses','Win rate','Insufficient data','Starter','Reserve','Excluded','Last 4 Fridays','Unavailable: final rosters with starters, reserves and eligible players are required.','No archived Desert Storm battles.','Unable to load history.','Loading history…','Pending','No result'],fr:['Batailles','Vue d’ensemble','Statistiques joueurs','Batailles archivées','Victoires','Défaites','Taux de victoire','Données insuffisantes','Titulaire','Réserve','Exclu','4 derniers vendredis','Indisponible : compositions définitives requises.','Aucune bataille archivée.','Impossible de charger l’historique.','Chargement…','En attente','Aucun résultat'],es:['Batallas','Resumen','Estadísticas jugadores','Batallas archivadas','Victorias','Derrotas','Porcentaje de victorias','Datos insuficientes','Titular','Reserva','Excluido','Últimos 4 viernes','No disponible: faltan alineaciones definitivas.','No hay batallas archivadas.','No se pudo cargar el historial.','Cargando…','Pendiente','Sin resultado'],de:['Kämpfe','Überblick','Spielerstatistik','Archivierte Kämpfe','Siege','Niederlagen','Siegquote','Unzureichende Daten','Startspieler','Reserve','Ausgeschlossen','Letzte 4 Freitage','Nicht verfügbar: endgültige Aufstellungen fehlen.','Keine archivierten Kämpfe.','Verlauf konnte nicht geladen werden.','Lädt…','Offen','Kein Ergebnis']};
const singularOutcome={it:['Vittoria','Sconfitta'],en:['Victory','Defeat'],fr:['Victoire','Défaite'],es:['Victoria','Derrota'],de:['Sieg','Niederlage']};
const extra={
it:['Un DS non registrato? Un R4/R5 può recuperarlo manualmente con titolari, riserve e risultato.','Manuale','Rettificato','Revisioni precedenti','Motivo','Autore','Dati prima della modifica','Esito','Titolari','Riserve','Ex membro'],
en:['Missing a DS? An R4/R5 can add it manually with starters, reserves and the result.','Manual','Corrected','Previous revisions','Reason','Author','Data before correction','Result','Starters','Reserves','Former member'],
fr:['Un DS manque ? Un R4/R5 peut l’ajouter avec titulaires, réserves et résultat.','Manuel','Corrigé','Révisions précédentes','Motif','Auteur','Données avant correction','Résultat','Titulaires','Réserves','Ancien membre'],
es:['¿Falta un DS? Un R4/R5 puede añadirlo con titulares, reservas y resultado.','Manual','Corregido','Revisiones anteriores','Motivo','Autor','Datos antes de la corrección','Resultado','Titulares','Reservas','Exmiembro'],
de:['Fehlt ein DS? Ein R4/R5 kann ihn mit Startern, Reserven und Ergebnis nachtragen.','Manuell','Korrigiert','Frühere Änderungen','Grund','Autor','Daten vor der Korrektur','Ergebnis','Starter','Reserve','Ehemaliges Mitglied']};
function el(tag,content,cls){const x=document.createElement(tag);x.textContent=content;if(cls)x.className=cls;return x}
const rosterLabels={
 it:['Partecipanti','Titolari','Riserve','Copia titolari','Copia riserve','Copia tutti','Copiato','Impossibile copiare'],
 en:['Participants','Starters','Reserves','Copy starters','Copy reserves','Copy all','Copied','Unable to copy'],
 fr:['Participants','Titulaires','Réserves','Copier titulaires','Copier réserves','Tout copier','Copié','Copie impossible'],
 es:['Participantes','Titulares','Reservas','Copiar titulares','Copiar reservas','Copiar todos','Copiado','No se pudo copiar'],
 de:['Teilnehmer','Starter','Reserve','Starter kopieren','Reserve kopieren','Alle kopieren','Kopiert','Kopieren fehlgeschlagen']};
function renderParticipants(row,rec,players,lang){
 const w=rosterLabels[lang]||rosterLabels.it;
 const roster=rec.final_roster;if(!roster||!Array.isArray(roster.starters)||!Array.isArray(roster.reserves))return;
 const map=new Map(players.map(p=>[p.id,p.game_name||p.id]));
 const starters=[...new Set(roster.starters.map(x=>typeof x==='string'?x:x?.id).filter(Boolean))].map(id=>map.get(id)||id);
 const reserves=[...new Set(roster.reserves.map(x=>typeof x==='string'?x:x?.id).filter(Boolean))].map(id=>map.get(id)||id);
 const details=document.createElement('details');details.className='acc-history-roster';
 details.open=true;details.append(el('summary',w[1]+' ('+starters.length+') · '+w[2]+' ('+reserves.length+')'));
 const grid=document.createElement('div');grid.className='acc-history-roster-grid';
 const groups=[[w[1],starters,w[3]],[w[2],reserves,w[4]]];
 const feedback=el('span','','muted small');feedback.setAttribute('role','status');
 const makeCopy=(label,value)=>{const btn=el('button',label);btn.type='button';btn.className='acc-action acc-action--secondary acc-history-copy';btn.onclick=async()=>{
  try{await navigator.clipboard.writeText(value);feedback.textContent=w[6];}
  catch(_){const temp=document.createElement('textarea');temp.value=value;temp.style.position='fixed';temp.style.opacity='0';document.body.append(temp);temp.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}temp.remove();feedback.textContent=ok?w[6]:w[7]}
 };return btn};
 for(const [heading,names,copyLabel] of groups){const block=document.createElement('section');const head=document.createElement('div');head.className='acc-history-roster-heading';head.append(el('strong',heading+' ('+names.length+')'),makeCopy(copyLabel,names.join('\n')));block.append(head);
  const list=document.createElement('div');list.className='acc-history-name-list';names.forEach((name,i)=>list.append(el('span',name,'acc-history-name')));if(!names.length)list.append(el('span','—','muted small'));block.append(list);grid.append(block)}
 details.append(grid);const bottom=document.createElement('div');bottom.className='acc-history-roster-actions';bottom.append(makeCopy(w[5],[w[1]+' ('+starters.length+')',...starters,'',w[2]+' ('+reserves.length+')',...reserves].join('\n')),feedback);details.append(bottom);row.append(details);
}

const completenessLabels={
 it:{lineup:'Formazione',points:'Punteggi',missing:'Da importare',available:'Registrati',roster:'Titolari',reserves:'Riserve'},
 en:{lineup:'Lineup',points:'Scores',missing:'To import',available:'Recorded',roster:'Starters',reserves:'Reserves'},
 fr:{lineup:'Formation',points:'Points',missing:'À importer',available:'Enregistrés',roster:'Titulaires',reserves:'Réserves'},
 es:{lineup:'Formación',points:'Puntos',missing:'Por importar',available:'Registrados',roster:'Titulares',reserves:'Reservas'},
 de:{lineup:'Aufstellung',points:'Punkte',missing:'Importieren',available:'Erfasst',roster:'Starter',reserves:'Reserve'}
};
function renderBattleCompleteness(row,record,lang){
 // A score row proves only a score; it does not verify attendance or the number of reserves.
 const w=completenessLabels[lang]||completenessLabels.it;
 const roster=record.final_roster,hasRoster=Array.isArray(roster?.starters)&&Array.isArray(roster?.reserves);
 const summary=document.createElement('div');summary.className='acc-history-completeness';
 const add=(label,value,missing=false)=>{const pill=document.createElement('span');pill.className='acc-history-completeness-item'+(missing?' needs-data':'');pill.textContent=label+': '+value;summary.append(pill)};
 if(hasRoster)add(w.lineup,(roster.starters.length||0)+' '+w.roster+' · '+(roster.reserves.length||0)+' '+w.reserves);
 else add(w.lineup,w.missing,true);
 row.append(summary);
 // Optional scores are absent, not incomplete, until someone imports them.
 return count=>{if(count>0)add(w.points,w.available+' ('+count+')');};
}
const pointsText={it:'Punteggi DS',en:'DS scores',fr:'Scores DS',es:'Puntos DS',de:'DS-Punkte'};
function renderScores(row,rec,players,scoreRows,lang){
 const entries=scoreRows.filter(x=>x.event_friday===rec.event_friday&&String(x.slot).toUpperCase()===String(rec.slot).toUpperCase());
 if(!entries.length)return 0;
 const byId=new Map(players.map(p=>[p.id,p.game_name]));
 const detail=document.createElement('details');detail.className='acc-history-roster acc-history-scores';
 detail.append(el('summary',(pointsText[lang]||pointsText.it)+' ('+entries.length+')'));
 const list=document.createElement('div');list.className='acc-ds-score-grid';
 for(const score of entries.sort((a,b)=>Number(b.score)-Number(a.score))){
  const r=document.createElement('div');r.className='acc-ds-score-row';
  r.append(el('span',String(score.rank||'·')),el('strong',byId.get(score.player_id)||score.player_id),el('span',Number(score.score).toLocaleString(lang)));
  list.append(r);
 }
 detail.append(list);row.append(detail);return entries.length;
}
const partialStrings={
 it:{title:'Risultati DS da completare',hint:'Sono stati importati punteggi, ma manca la verifica della battaglia. Non vengono conteggiati come partecipazioni o vittorie/sconfitte.',open:'Punteggi importati'},
 en:{title:'Incomplete DS results',hint:'Scores were imported but battle details have not been verified. These do not count as attendance or wins/losses.',open:'Imported scores'},
 fr:{title:'Résultats DS à compléter',hint:'Scores importés sans vérification de la bataille. Aucune participation ni victoire ne sont déduites.',open:'Scores importés'},
 es:{title:'Resultados DS pendientes',hint:'Puntuaciones importadas sin verificar la batalla. No cuentan como participación ni resultado.',open:'Puntuaciones importadas'},
 de:{title:'Unvollständige DS-Ergebnisse',hint:'Importierte Punkte ohne bestätigte Kampfdetails; keine Teilnahme oder Siege werden daraus abgeleitet.',open:'Importierte Punkte'}};
function appendPendingScoreBattles(history,records,players,scoreRows,lang){
 const known=new Set(records.map(r=>r.event_friday+'|'+String(r.slot).toUpperCase()));
 const grouped=new Map();
 for(const score of scoreRows){
  const date=score.event_friday,slot=String(score.slot).toUpperCase();
  if(!date||!['A','B'].includes(slot)||known.has(date+'|'+slot))continue;
  const key=date+'|'+slot;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(score);
 }
 if(!grouped.size)return 0;
 const words=partialStrings[lang]||partialStrings.it;
 for(const [key,items] of grouped){
  const [date,slot]=key.split('|');const row=document.createElement('div');row.className='ds-history-entry ds-history-pending-entry';row.dataset.week=date;
  row.append(el('strong',date+' · Desert Team '+slot),el('span',words.title+' · '+items.length+' '+words.open,'muted small'));
  const desc=el('p',words.hint,'muted small');row.append(desc);
  renderScores(row,{event_friday:date,slot},players,items,lang);
  history.append(row);
 }
 return grouped.size;
}
let historyEditorRequest;
function loadHistoryEditor(){
 if(typeof root.ACCDSHistoryEditor?.mount==='function')return Promise.resolve(root.ACCDSHistoryEditor);
 if(!historyEditorRequest){
  historyEditorRequest=new Promise(resolve=>{
   const script=document.createElement('script');
   script.src='./ds-history-editor.js';
   let settled=false;
   const finish=editor=>{
    if(settled)return;
    settled=true;
    clearTimeout(timeout);
    script.onload=script.onerror=null;
    if(!editor){script.remove();historyEditorRequest=null}
    resolve(editor);
   };
   const timeout=setTimeout(()=>finish(null),5000);
   script.onload=()=>finish(typeof root.ACCDSHistoryEditor?.mount==='function'?root.ACCDSHistoryEditor:null);
   script.onerror=()=>finish(null);
   document.head.append(script);
  });
 }
 return historyEditorRequest;
}
function mountHistoryEditor(row,record,players,ctx,token){
 if(record.auto_plan||record.id===null||!record.final_roster||!['R4','R5'].includes(ctx?.rank))return;
 const stillActive=()=>{
  const current=root.ACCPreviewReadContext?.();
  return token===requested&&row.isConnected&&current?.allianceId===ctx.allianceId&&['R4','R5'].includes(current?.rank);
 };
 const attach=async()=>{
  const editor=await loadHistoryEditor();
  if(!stillActive())return;
  if(editor){editor.mount(row,record,players,ctx,()=>open());return}
  const lang=document.documentElement.lang?.slice(0,2);
  const retry=el('button',({it:'Riprova a caricare la modifica',en:'Retry loading editor',fr:'Réessayer de charger la modification',es:'Reintentar cargar la edición',de:'Editor erneut laden'})[lang]||'Retry loading editor','acc-action acc-action--secondary');
  retry.type='button';
  retry.onclick=()=>{retry.remove();void attach()};
  row.append(retry);
 };
 void attach();
}
const resultCopy={
 it:['Esito non ancora salvato','Confermare','Esito non salvato'],
 en:['Result not recorded','Confirm','Could not save result'],
 fr:['Résultat non enregistré','Confirmer','Échec de l’enregistrement'],
 es:['Resultado pendiente','Confirmar','No se pudo guardar el resultado'],
 de:['Ergebnis ausstehend','Bestätigen','Ergebnis nicht gespeichert']
};
function render(records,players,documentedExclusions=[],pendingLinks=[],token=requested,anchor=null,official=null,exclusionOptions={}){const box=$('ds-history-stats-content');if(!box)return;box.replaceChildren();const lang=document.documentElement.lang?.slice(0,2)||'it',w=words[lang]||words.it,ex=extra[lang]||extra.it;const section=(title)=>{const s=document.createElement('section');s.className='ds-history-section';s.append(el('h3',title));box.append(s);return s};const stats=root.ACCDSHistoryStats.calculate(official?.records||records,players,[],official?.exclusions||documentedExclusions,anchor);const battleRows=[],playerPoints=new Map();
 root.ACCDSExclusionsView?.render(box,official?.records||records,official?.exclusions||documentedExclusions,players,lang,pendingLinks,exclusionOptions);const history=section(w[0]);history.append(el('p',lang==='it'?'Le formazioni salvate compaiono automaticamente qui, insieme alle esclusioni registrate e ai punteggi importati. Devi indicare l’esito soltanto se non è già presente.':lang==='en'?'Saved lineups appear automatically, together with documented exclusions and imported scores. Only add the outcome if missing.':ex[0],'muted small'));for(const r of records){const row=document.createElement('div');row.className='ds-history-entry';row.dataset.week=r.event_friday;row.append(el('strong',r.event_friday+' · Desert Team '+r.slot),el('span',r.outcome==='victory'?(singularOutcome[lang]||singularOutcome.it)[0]:r.outcome==='defeat'?(singularOutcome[lang]||singularOutcome.it)[1]:w[16],'muted small'));history.append(row);battleRows.push({row,record:r,setScoreCount:renderBattleCompleteness(row,r,lang)});renderParticipants(row,r,players,lang);mountHistoryEditor(row,r,players,activeContext,token);if(r.auto_plan&&!['victory','defeat'].includes(r.outcome)&&['R4','R5'].includes(activeContext?.rank)){const outcomeWrap=el('div','','acc-ds-auto-outcome');const copy=resultCopy[lang]||resultCopy.en;const caption=el('span',copy[0],'muted small');outcomeWrap.append(caption);for(const [value,label] of [['victory',(singularOutcome[lang]||singularOutcome.it)[0]],['defeat',(singularOutcome[lang]||singularOutcome.it)[1]]]){const button=el('button',label,'acc-action acc-action--secondary');button.type='button';button.onclick=async()=>{if(!confirm(copy[1]+' '+label+' · '+r.event_friday+' · Team '+r.slot+'?'))return;button.disabled=true;const {error}=await activeContext.client.rpc('acc_ds_insert_manual_history',{p_alliance_id:activeContext.allianceId,p_event_friday:r.event_friday,p_slot:r.slot,p_outcome:value,p_roster:{schema_version:1,starters:r.final_roster.starters,reserves:r.final_roster.reserves,eligible:r.final_roster.eligible,eligibility_complete:true}});if(error){alert(copy[2]+' · '+error.message);button.disabled=false;return}await open()};outcomeWrap.append(button)}row.append(outcomeWrap)}}const overall=section(w[1]);const summary=document.createElement('div');summary.className='ds-history-summary';for(const [i,v] of [[3,stats.battles],[4,stats.won],[5,stats.lost],[6,stats.winRate===null?'—':stats.winRate+'%']]){const card=document.createElement('div');card.append(el('strong',String(v)),el('small',w[i]));summary.append(card)}overall.append(summary);const p=section(w[2]);if(stats.players.some(x=>x.unknown))p.append(el('p',w[12],'muted small'));if(players.length){const list=document.createElement('div');list.className='ds-history-players';for(const player of stats.players){const row=document.createElement('div');row.className='ds-history-entry';row.dataset.player=(player.name||'').toLocaleLowerCase();row.append(el('strong',player.name+(player.archived?' · '+ex[10]:'')),el('span',`${w[8]}: ${player.unknown?'—':player.starter} · ${w[9]}: ${player.unknown?'—':player.reserve} · ${w[10]}: ${player.unknown||player.unknownExclusions?'—':player.excluded} · DS ${stats.cycle.start} · ${player.opportunities?player.lastFour+'/'+player.opportunities:'—'}${player.meetsThreeOfFour===null?'':player.meetsThreeOfFour?' ✓':' ✕'}`,'muted small'));const points=el('span','');row.lastElementChild.append(points);playerPoints.set(player.id,points);list.append(row)}p.append(list)}
 if(official&&official.records.length<records.length){
  const copy={it:'I piani tattici senza conferma restano visibili. Solo formazioni confermate e resoconti definitivi contano per le rotazioni.',
   en:'Only confirmed lineups and final reports count toward rotations.',
   fr:'Seules les équipes confirmées et les rapports définitifs comptent pour les rotations.',
   es:'Solo cuentan las formaciones confirmadas y los informes finales.',
   de:'Für die Rotation zählen nur bestätigte Aufstellungen und Abschlussberichte.'};
  history.prepend(el('p',copy[lang]||copy.en,'muted small'));
 }
 const groups=enhanceHistory(box,history,overall,p,records,lang);
 const status=el('p','','muted small');status.setAttribute('role','status');
 history.insertBefore(status,history.querySelector('.acc-history-toolbar'));
 return {
   history,status,
   showScores(scoreRows){
     const pointTotals=new Map();
     for(const item of scoreRows){const value=Number(item.score);if(Number.isFinite(value))pointTotals.set(item.player_id,(pointTotals.get(item.player_id)||0)+value);}
     for(const {row,record,setScoreCount} of battleRows)setScoreCount(renderScores(row,record,players,scoreRows,lang));
     for(const [id,points] of playerPoints)if(pointTotals.has(id))points.textContent=' · DS: '+pointTotals.get(id).toLocaleString(lang);
     const pending=document.createDocumentFragment();
     const pendingCount=appendPendingScoreBattles(pending,records,players,scoreRows,lang);
     groups([...pending.children]);
     if(!records.length&&!pendingCount)status.textContent=w[13];else status.hidden=true;
   }
 };
}
const filterLabels={
 it:['Settimane recenti','Seleziona venerdì','Cerca giocatore','Giocatori mostrati','Battaglie mostrate','Nessuna battaglia per questa settimana','Nessun giocatore trovato'],
 en:['Recent weeks','Select Friday','Search player','Players shown','Battles shown','No battles for this week','No matching players'],
 fr:['Semaines récentes','Choisir vendredi','Rechercher joueur','Joueurs affichés','Batailles affichées','Aucune bataille cette semaine','Aucun joueur trouvé'],
 es:['Semanas recientes','Elegir viernes','Buscar jugador','Jugadores visibles','Batallas visibles','No hay batallas esta semana','No se encontraron jugadores'],
 de:['Letzte Wochen','Freitag auswählen','Spieler suchen','Spieler angezeigt','Kämpfe angezeigt','Keine Kämpfe in dieser Woche','Keine Spieler gefunden']
};
const WEEK_PAGE_SIZE=4;
const moreHistoryLabels={it:'Mostra settimane precedenti',en:'Show earlier weeks',fr:'Afficher les semaines précédentes',es:'Mostrar semanas anteriores',de:'Frühere Wochen anzeigen'};
function enhanceHistory(box,history,overall,playersSection,records,lang){
 const t=filterLabels[lang]||filterLabels.it;
 box.insertBefore(overall,history);const excluded=box.querySelector('.acc-ds-excluded-by-week');if(excluded)box.insertBefore(excluded,history);
 for(const section of [overall,history,playersSection])section.classList.add('acc-history-card');
 // One expandable group per Friday. Keep each battle editor attached to its original record.
 const buckets=new Map();
 const bar=document.createElement('div');bar.className='acc-history-toolbar';
 const label=el('label',t[1]),select=document.createElement('select');select.setAttribute('aria-label',t[1]);
 label.append(select);bar.append(label);
 const counter=el('span','','muted small');bar.append(counter);
 const pager=el('div','','acc-history-toolbar');
 const more=el('button',moreHistoryLabels[lang]||moreHistoryLabels.en,'acc-action acc-action--secondary');
 more.type='button';pager.append(more);history.append(bar,pager);
 counter.setAttribute('role','status');
 let visibleWeeks=WEEK_PAGE_SIZE;
 const sortedWeeks=()=>[...buckets.keys()].sort().reverse();
 const apply=(openSelected=false)=>{
  const selected=select.value,weeks=sortedWeeks();
  const shownWeeks=new Set(selected?[selected]:weeks.slice(0,visibleWeeks));
  let shown=0;
  for(const [week,group] of buckets){
   const match=shownWeeks.has(week);group.hidden=!match;
   if(match){shown+=group.querySelectorAll('.ds-history-entry').length;if(selected&&openSelected)group.open=true;}
  }
  counter.textContent=t[4]+': '+shown;
  pager.classList.toggle('hidden',Boolean(selected)||weeks.length<=visibleWeeks);
 };
 more.onclick=()=>{
  const firstNew=sortedWeeks()[visibleWeeks];
  visibleWeeks+=WEEK_PAGE_SIZE;apply();
  buckets.get(firstNew)?.firstElementChild?.focus();
 };
 const insertRows=rows=>{
  const selected=select.value,newWeeks=[];
  for(const row of rows){
   const week=row.dataset.week;if(!week)continue;
   if(!buckets.has(week)){
    const group=document.createElement('details');group.className='acc-history-week';group.dataset.week=week;
    const summary=el('summary','','acc-history-week-head');summary.append(el('strong',week),el('small','','muted'));
    const contents=el('div','','acc-history-week-content');group.append(summary,contents);
    const next=[...history.querySelectorAll(':scope > .acc-history-week')].find(other=>other.dataset.week<week);
    history.insertBefore(group,next||pager);buckets.set(week,group);newWeeks.push(week);
   }
   const group=buckets.get(week),contents=group.lastElementChild;contents.append(row);
   group.firstElementChild.lastElementChild.textContent=contents.children.length+' '+(lang==='it'?'battaglie':lang==='fr'?'batailles':lang==='es'?'batallas':lang==='de'?'Kämpfe':'battles');
  }
  if(newWeeks.length||!select.options.length){
   const weeks=[...buckets.keys()].sort().reverse();
   select.replaceChildren(new Option(t[0],''),...weeks.map(week=>new Option(week,week)));
   select.value=selected;
   if(weeks.length&&newWeeks.length===weeks.length)buckets.get(weeks[0]).open=true;
  }
  bar.classList.toggle('hidden',!buckets.size);apply();
 };
 select.onchange=()=>apply(true);
 insertRows([...history.querySelectorAll(':scope > .ds-history-entry[data-week]')]);
 const list=playersSection.querySelector('.ds-history-players');
 if(list){
  // Large member lists stay available without crowding the battle overview.
  const statsDetail=document.createElement('details');statsDetail.className='acc-history-player-toggle';
  const statsSummary=document.createElement('summary');statsSummary.textContent=(lang==='it'?'Visualizza statistiche individuali':lang==='fr'?'Voir les statistiques individuelles':lang==='es'?'Ver estadísticas individuales':lang==='de'?'Spielerstatistiken anzeigen':'View player statistics')+' ('+list.querySelectorAll('.ds-history-entry').length+')';
  statsDetail.append(statsSummary);
  const bar=document.createElement('div');bar.className='acc-history-toolbar';
  const input=document.createElement('input');input.type='search';input.placeholder=t[2];input.setAttribute('aria-label',t[2]);
  const count=document.createElement('span');count.className='muted small';bar.append(input,count);
  const empty=document.createElement('p');empty.className='muted small';empty.textContent=t[6];empty.hidden=true;
  statsDetail.append(bar,list,empty);playersSection.append(statsDetail);
  const rows=[...list.querySelectorAll('.ds-history-entry[data-player]')];
  input.oninput=()=>{const term=input.value.trim().toLocaleLowerCase();let shown=0;for(const row of rows){const match=row.dataset.player.includes(term);row.hidden=!match;if(match)shown++}count.textContent=t[3]+': '+shown+'/'+rows.length;empty.hidden=shown!==0};input.oninput();
 }
 // Shared import action leads to the single general Rankings module, never a duplicate DS import screen.
 const importLabel={it:'Importa risultati',en:'Import results',fr:'Importer les résultats',es:'Importar resultados',de:'Ergebnisse importieren'};
 const link=document.createElement('button');link.type='button';link.className='acc-action acc-action--secondary acc-history-import';link.textContent=importLabel[lang]||importLabel.it;
 link.onclick=()=>document.querySelector('.nav[data-page="rankings"]')?.click();
 history.insertBefore(link,bar);
 return insertRows;
}
const progressiveLabels={
 it:['Caricamento punteggi DS…','Punteggi DS non disponibili. Le formazioni restano visibili.','Riprova punteggi','Alcune fonti dello Storico non sono disponibili.','Strumenti dello Storico non disponibili.','Riprova strumenti'],
 en:['Loading DS scores…','DS scores are unavailable. Lineups are still visible.','Retry scores','Some History sources are unavailable.','History tools are unavailable.','Retry tools'],
 fr:['Chargement des scores DS…','Scores DS indisponibles. Les formations restent visibles.','Réessayer les scores','Certaines sources de l’historique sont indisponibles.','Outils de l’historique indisponibles.','Réessayer les outils'],
 es:['Cargando puntuaciones DS…','Puntuaciones DS no disponibles. Las formaciones siguen visibles.','Reintentar puntuaciones','Algunas fuentes del historial no están disponibles.','Herramientas del historial no disponibles.','Reintentar herramientas'],
 de:['DS-Punkte werden geladen…','DS-Punkte sind nicht verfügbar. Aufstellungen bleiben sichtbar.','Punkte erneut laden','Einige Verlaufsquellen sind nicht verfügbar.','Verlaufswerkzeuge sind nicht verfügbar.','Werkzeuge erneut laden']
};
const historyScripts=new Map();
function loadHistoryModule(src,isReady){
 if(isReady())return Promise.resolve(true);
 if(historyScripts.has(src))return historyScripts.get(src);
 const task=new Promise(resolve=>{
  const script=document.createElement('script');let timer,complete=false;
  const finish=ok=>{if(complete)return;complete=true;clearTimeout(timer);script.onload=script.onerror=null;if(!ok)script.remove();resolve(ok);};
  script.src=src;script.async=true;script.onload=()=>finish(isReady());script.onerror=()=>finish(false);
  timer=setTimeout(()=>finish(false),8000);document.head.append(script);
 });
 historyScripts.set(src,task);
 void task.then(ok=>{if(!ok)historyScripts.delete(src);});
 return task;
}
function projectHistory({b,m,c,plans,confirmed,registrations,e,linked,p,anchors}){
 const corrections=new Map();
 for(const fix of c.data||[]){
  const key=fix.source+':'+fix.source_id;
  if(!corrections.has(key)||Number(fix.revision)>Number(corrections.get(key).revision))corrections.set(key,fix);
 }
 const records=[...(m.data||[]).map(x=>({...x,manual:true})),...(b.data||[])].map(r=>{
  const fix=corrections.get((r.manual?'manual':'live')+':'+r.id);
  return fix?{...r,outcome:fix.outcome,final_roster:fix.final_roster,correction_revision:fix.revision,corrected:true}:r;
 });
 const auto=root.ACCDSAutoHistory.project({pendingLinks:linked,records,
  plans:root.ACCDSAutoHistory.mergeLineups(plans.data||[],confirmed.error?[]:confirmed.data||[]),
  registrations:registrations.data||[],exclusions:e.data||[]});
 const merged=auto.records;
 const anchor=anchors.flatMap(x=>x.data||[]).map(x=>x.event_friday).sort()[0];
 const players=(p.data||[]).map(player=>({...player,archived:!!player.archived_at}));
 // Keep tactical previews visible in the archive, outside rotation statistics.
 const finalPlans=root.ACCDSAutoHistory.mergeLineups([],confirmed.error?[]:confirmed.data||[]);
 const official=root.ACCDSAutoHistory.project({pendingLinks:linked,records,
  plans:finalPlans,registrations:registrations.data||[]});
 // Match the generator's evidence rule even with a single finalized side.
 const verified=new Map(),assigned=new Set(),alias=new Map(linked.map(x=>[x.duplicate_id,x.roster_id]));
 const identity=(date,id)=>date+'|'+(alias.get(id)||id);
 for(const r of official.records){
  const roster=r.final_roster;
  if(!Array.isArray(roster?.starters)||!Array.isArray(roster?.reserves))continue;
  const sides=verified.get(r.event_friday)||new Set();
  sides.add(r.slot.toLowerCase());verified.set(r.event_friday,sides);
  for(const id of root.ACCDSAutoHistory.ids([...roster.starters,...roster.reserves]))assigned.add(identity(r.event_friday,id));
 }
 const excluded=new Map();
 function recordMiss(date,id){
  const key=identity(date,id);
  if(id&&!assigned.has(key))excluded.set(key,{event_friday:date,player_id:alias.get(id)||id,derived:true});
 }
 for(const r of official.records)if(r.final_roster?.eligibility_complete===true){
  for(const id of root.ACCDSAutoHistory.ids(r.final_roster.eligible))recordMiss(r.event_friday,id);
 }
 for(const r of registrations.data||[]){
  const sides=verified.get(r.event_friday);
  if(sides&&(sides.has(r.availability)||r.availability==='both'&&sides.size===2))recordMiss(r.event_friday,r.player_id);
 }
 // Explicitly saved exclusions also cover signups collected outside ACC.
 for(const row of e.data||[]) recordMiss(row.event_friday,row.player_id);
 official.exclusions=[...excluded.values()];
 return {merged,players,auto,anchor,official};
}
async function open(){
 const token=++requested,box=$('ds-history-stats-content'),ctx=root.ACCPreviewReadContext?.();
 if(!box)return;
 box.replaceChildren();
 const lang=document.documentElement.lang?.slice(0,2)||'it',w=words[lang]||words.it,labels=progressiveLabels[lang]||progressiveLabels.it;
 box.append(el('p',w[15],'muted small'));
 if(!ctx?.client||!ctx?.allianceId){box.replaceChildren(el('p',w[7],'muted small'));return}
 activeContext=ctx;
 const alive=()=>{const current=root.ACCPreviewReadContext?.();return token===requested&&current?.allianceId===ctx.allianceId&&current?.userId===ctx.userId&&current?.rank===ctx.rank;};
 const read=query=>Promise.resolve(query).catch(error=>({data:null,error}));
 const loadScores=()=>Promise.all([
  read(ctx.client.from('acc_leaderboard_scores').select('event_date,slot,player_id,score,leaderboard_rank').eq('alliance_id',ctx.allianceId).eq('event_type','ds').order('event_date',{ascending:false}).limit(2500)),
  read(ctx.client.from('acc_ds_player_scores').select('event_friday,slot,player_id,personal_points,leaderboard_rank').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(2500))
 ]);
 // Start both phases together, but don't wait for score tables to paint lineups.
 const scoreRequest=loadScores();
 const [anchors,b,p,m,c,e,plans,registrations,pendingLinks,confirmed,manualExclusions]=await Promise.all([
  Promise.all(['acc_ds_battle_records','acc_ds_manual_history','acc_ds_confirmed_lineups']
   .map(table=>read(ctx.client.from(table).select('event_friday').eq('alliance_id',ctx.allianceId).order('event_friday').limit(1)))),
  read(ctx.client.from('acc_ds_battle_records').select('id,event_friday,slot,outcome,initial_plan,final_roster').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(100)),
  read(ctx.client.from('alliance_members').select('id,game_name,archived_at,acc_user_id').eq('alliance_id',ctx.allianceId).order('game_name')),
  read(ctx.client.from('acc_ds_manual_history').select('id,event_friday,slot,outcome,final_roster,created_at').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(100)),
  read(ctx.client.from('acc_ds_history_corrections').select('source,source_id,revision,outcome,final_roster').eq('alliance_id',ctx.allianceId).order('revision',{ascending:false}).limit(300)),
  read(ctx.client.from('acc_ds_rotation_exclusions').select('event_friday,player_id').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(1000)),
  read(ctx.client.from('acc_ds_battle_plans').select('event_friday,team,plan,revision').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(150)),
  read(ctx.client.from('acc_ds_registrations').select('event_friday,player_id,availability').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(2500)),
  read(ctx.client.from('acc_roster_link_requests').select('roster_id,requester_id,status').eq('alliance_id',ctx.allianceId).in('status',['pending','pending_confirmation']).limit(150)),
  read(ctx.client.from('acc_ds_confirmed_lineups').select('event_friday,team,lineup').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(150)),
  ['R4','R5'].includes(ctx.rank)?read(ctx.client.from('acc_ds_manual_exclusions').select('event_friday,player_id,team').eq('alliance_id',ctx.allianceId).order('event_friday',{ascending:false}).limit(1000)):Promise.resolve({data:[]})
 ]);
 if(!alive())return;
 if(plans.error){box.replaceChildren(el('p',labels[3],'muted small'));return;}
 if(p.error){box.replaceChildren(el('p',w[14],'muted small'));return;}
 const partial=[...anchors,b,m,c,e,plans,registrations,pendingLinks,confirmed,manualExclusions].some(result=>result.error);
 const linked=(pendingLinks.error?[]:pendingLinks.data||[]).flatMap(l=>{
  const duplicate=(p.data||[]).find(member=>member.acc_user_id===l.requester_id&&member.id!==l.roster_id);
  return duplicate?[{roster_id:l.roster_id,duplicate_id:duplicate.id,status:l.status}]:[];
 });
 const storedExclusions={data:[...(e.data||[]),...(manualExclusions.data||[])]};
 const {merged,players,auto,anchor,official}=projectHistory({b,m,c,plans,confirmed,registrations,e:storedExclusions,linked,p,anchors});
 const options={};
 if(!manualExclusions.error&&['R4','R5'].includes(ctx.rank))options.save=async row=>{
  if(!alive())return {error:true};
  const result=await ctx.client.from('acc_ds_manual_exclusions').insert({...row,alliance_id:ctx.allianceId});
  if(!result.error&&alive()){
   await open();
   const current=root.ACCPreviewReadContext?.();
   const recap=box.querySelector('.acc-ds-excluded-by-week');
   if(current?.allianceId===ctx.allianceId&&recap)recap.open=true;
  }
  return result;
 };
 const view=render(merged,players,auto.exclusions,linked,token,anchor,official,options);
 if(!view||!alive())return;
 if(partial){const warning=el('p',labels[3],'muted small');warning.setAttribute('role','status');box.prepend(warning);}
 const updateScores=async job=>{
  view.status.hidden=false;view.status.textContent=labels[0];
  const [scoreNew,scoreOld]=await job;
  if(!alive()||!view.history.isConnected)return;
  if(scoreNew.error||scoreOld.error){
   view.status.textContent=labels[1];
   const button=el('button',labels[2],'acc-action acc-action--secondary');button.type='button';
   button.onclick=()=>void updateScores(loadScores());view.status.append(' ',button);return;
  }
  const scores=new Map();
  for(const x of (scoreOld.data||[])){const key=x.event_friday+'|'+x.slot+'|'+x.player_id;scores.set(key,{event_friday:x.event_friday,slot:x.slot,player_id:x.player_id,score:x.personal_points,rank:x.leaderboard_rank});}
  for(const x of (scoreNew.data||[])){const key=x.event_date+'|'+x.slot+'|'+x.player_id;scores.set(key,{event_friday:x.event_date,slot:x.slot,player_id:x.player_id,score:x.score,rank:x.leaderboard_rank});}
  view.showScores([...scores.values()]);
 };
 const loadTools=async()=>{
  const section=view.history;
  const status=el('p','','muted small');status.setAttribute('role','status');section.append(status);
  const officer=['R4','R5'].includes(ctx.rank);
  const mounted=new Set();
  const attempt=async()=>{
   status.replaceChildren();
   const [archive,manual,vision]=await Promise.all([
    loadHistoryModule('ds-historical-archive.js?v=5.54',()=>typeof root.ACCDSHistoricalArchive?.render==='function'),
    !officer||loadHistoryModule('ds-manual-history.js?v=ds-manual-unblock-20261213',()=>typeof root.ACCDSManualHistory?.mount==='function'),
    !officer||loadHistoryModule('ds-scores-vision.js?v=acc-fixes-1',()=>typeof root.ACCDSScoresVision?.mount==='function')
   ]);
   if(!alive()||!section.isConnected)return;
   if(archive&&!mounted.has('archive')){
    mounted.add('archive');void root.ACCDSHistoricalArchive.render(box,ctx,p.data||[],alive).catch(err=>console.warn('DS historical archive',err));
   }
   if(officer&&manual&&vision){
    if(!mounted.has('manual')){root.ACCDSManualHistory.mount(section,ctx,p.data||[],merged,()=>open());mounted.add('manual');}
    if(!mounted.has('vision')){root.ACCDSScoresVision.mount(section,ctx,p.data||[],merged,()=>open());mounted.add('vision');}
    const actions=[...section.children].filter(x=>x.matches?.('button.acc-history-insert, button.acc-ds-score-import'));
    if(actions.length){const bar=el('div','','acc-ds-history-actions');bar.setAttribute('role','group');bar.setAttribute('aria-label',lang==='it'?'Azioni storico Desert Storm':'Desert Storm history actions');section.insertBefore(bar,actions[0]);actions.forEach(btn=>bar.append(btn));}
   }
   if(!archive||!manual||!vision){
    status.textContent=labels[4];
    const retry=el('button',labels[5],'acc-action acc-action--secondary');retry.type='button';retry.onclick=attempt;status.append(' ',retry);
   }else status.remove();
  };
  await attempt();
 };
 await Promise.all([updateScores(scoreRequest),loadTools()]);
}
root.ACCDSHistoryView={open,clear:()=>{requested++;$('ds-history-stats-content')?.replaceChildren()}};
})(typeof window!=='undefined'?window:globalThis);
