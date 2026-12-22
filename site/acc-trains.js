/* ACC v5.70: alliance-scoped rankings & trains. Screenshot OCR is on-device via lazily loaded Tesseract. */
(()=>{'use strict';
const RANK_DS_WEEK_PAGE=4;
const rankPeriodPages=new Map([['vs_daily',7],['vs_weekly',4],['donations_weekly',4]]);
const rankingPeriodLimits=new Map();
let rankingSearch='',rankingImportOpen=false,rankingDsWeekLimit=RANK_DS_WEEK_PAGE;
let paddleOCRPromise=null,ocrEngine='paddle';
let getCtx=()=>({}),getClient=()=>null,root=null,tab='plan',allRoster=[],roster=[],rules=null,assignments=[],scores=[],rows=[],busy=false,ocrReady=false,selectedWeek=null,pendingEdits=new Map(),aliasesByPlayer=new Map(),dsImportOptions={type:'vs_daily',date:'',slot:'',outcome:'',recordAttendance:false,extraStarters:'',extraReserves:''};
const $=(id)=>document.getElementById(id);
const DAY=86400000,defRules=()=>({days:[
 {method:'rotation',ranks:['R4','R5'],secondMethod:'rotation',secondRanks:['R1','R2','R3']},
 {method:'rotation',ranks:['R4','R5'],secondMethod:'rotation',secondRanks:['R1','R2','R3']},
 {method:'rotation',ranks:['R4','R5'],secondMethod:'rotation',secondRanks:['R1','R2','R3']},
 {method:'vs_daily',ranks:['R1','R2','R3'],secondMethod:'rotation',secondRanks:['R4','R5']},
 {method:'donations_weekly',ranks:['R1','R2','R3'],secondMethod:'rotation',secondRanks:['R4','R5']},
 {method:'vs_weekly',ranks:['R1','R2','R3'],secondMethod:'rotation',secondRanks:['R4','R5']},
 {method:'chat',ranks:['R1','R2','R3'],secondMethod:'rotation',secondRanks:['R1','R2','R3','R4','R5']}
],cooldowns:{R1:30,R2:30,R3:30,R4:0,R5:0},avoidSameWeek:true,skipIneligible:true});
const labels={it:{plan:'Pianificazione',archive:'Storico',ranking:'Classifiche',rules:'Regolamento',refresh:'Aggiorna',save:'Salva',week:'Settimana',driver:'Conducente',criterion:'Criterio',status:'Stato',last:'Ultimo treno',none:'Nessuno',choose:'Seleziona giocatore',confirm:'Conferma assegnazione',assigned:'Assegnato nel gioco',cancel:'Annullato',planned:'Pianificato',confirmed:'Confermato',past:'Storico settimanale',noEntries:'Nessun treno registrato per questa settimana.',rulesHint:'Configura Treno 1 e Treno 2 per ogni giorno, i ranghi ammessi e l’intervallo minimo.',wait:'Giorni minimi tra due treni',avoid:'Evita più treni alla stessa persona nella settimana',import:'Importa classifica',importHint:'Carica screenshot, riconosci il testo e verifica nome e punteggio prima di salvare. Le immagini non vengono archiviate.',read:'Leggi screenshot (OCR)',paste:'Oppure incolla righe: posizione, nickname, punti',parse:'Analizza testo',verify:'Verifica e salva',rank:'Pos.',points:'Punti',day:'Data classifica',type:'Tipo classifica',slot:'Team DS',noScores:'Nessuna classifica importata.',date:'Data',eligible:'Idoneo',blocked:'Non idoneo',missing:'Mancano i dati di classifica.',needConfirm:'Conferma prima l’assegnazione in gioco per attivare il periodo di attesa.',manual:'Scelta manuale',rotation:'Rotazione',vs_daily:'VS giornaliero',vs_weekly:'VS settimanale',donations_weekly:'Donazioni settimanali',ds:'Desert Storm',chat:'Gioco in chat',limit:'Soltanto R4/R5 possono modificare i dati.',search:'Giocatore',saving:'Salvataggio…',saved:'Salvato.',bad:'Correggi le righe senza giocatore associato o punteggio valido.',retry:'OCR non disponibile: controlla la connessione o incolla il testo manualmente.',nothing:'Nessun punteggio riconosciuto. Correggi il testo o aggiungi righe manualmente.',weekLabel:'Settimana del',noRule:'Nessuna regola configurata.'},en:{plan:'Planning',archive:'History',ranking:'Leaderboards',rules:'Rules',refresh:'Refresh',save:'Save',week:'Week',driver:'Driver',criterion:'Method',status:'Status',last:'Last train',none:'None',choose:'Choose player',confirm:'Confirm assignment',assigned:'Assigned in game',cancel:'Cancelled',planned:'Planned',confirmed:'Confirmed',past:'Weekly history',noEntries:'No trains recorded for this week.',rulesHint:'Configure Train 1 and Train 2 for each day, allowed ranks and minimum wait.',wait:'Minimum days between trains',avoid:'Avoid multiple trains for the same player in one week',import:'Import leaderboard',importHint:'Upload screenshots, recognize text and verify names/scores before saving. Images are not stored.',read:'Recognize screenshots (OCR)',paste:'Or paste rows: rank, nickname, score',parse:'Parse text',verify:'Verify and save',rank:'Rank',points:'Score',day:'Leaderboard date',type:'Leaderboard type',slot:'DS team',noScores:'No saved leaderboard.',date:'Date',eligible:'Eligible',blocked:'Ineligible',missing:'Leaderboard data missing.',needConfirm:'Only trains marked assigned in game start the cooldown.',manual:'Manual choice',rotation:'Rotation',vs_daily:'Daily VS',vs_weekly:'Weekly VS',donations_weekly:'Weekly donations',ds:'DS scores',chat:'Chat game',limit:'Only R4/R5 may edit data.',search:'Player',saving:'Saving…',saved:'Saved.',bad:'Fix rows with unknown players or invalid scores.',retry:'OCR unavailable. Check connection or paste text manually.',nothing:'No scores found. Edit text or add rows manually.',weekLabel:'Week of',noRule:'No rules configured.'}};
Object.assign(labels,{
 fr:{plan:'Planification',archive:'Historique',ranking:'Classements',rules:'Règlement',refresh:'Actualiser',save:'Enregistrer',week:'Semaine',driver:'Conducteur',criterion:'Critère',status:'Statut',last:'Dernier train',none:'Aucun',choose:'Choisir un joueur',confirm:'Confirmer',assigned:'Attribué dans le jeu',cancel:'Annulé',planned:'Prévu',confirmed:'Confirmé',past:'Historique par semaine',noEntries:'Aucun train enregistré.',rulesHint:'Configurez Train 1 et Train 2 pour chaque jour, les rangs autorisés et le délai minimum.',wait:'Délai minimum entre deux trains (jours)',avoid:'Éviter plusieurs trains par semaine pour un joueur',import:'Importer un classement',importHint:'Chargez des captures, vérifiez les scores avant de les enregistrer.',read:'Lire les captures (OCR)',paste:'Ou coller les lignes du classement',parse:'Analyser',verify:'Vérifier et enregistrer',rank:'Rang',points:'Points',day:'Date',type:'Classement',slot:'Équipe DS',noScores:'Aucun classement.',date:'Date',eligible:'Éligible',blocked:'Non éligible',missing:'Données de classement absentes.',needConfirm:'Seuls les trains réellement attribués déclenchent le délai.',manual:'Manuel',rotation:'Rotation',vs_daily:'VS quotidien',vs_weekly:'VS hebdomadaire',donations_weekly:'Dons hebdomadaires',ds:'Scores DS',chat:'Jeu de chat',limit:'Seuls R4/R5 peuvent modifier.',search:'Joueur',saving:'Enregistrement…',saved:'Enregistré.',bad:'Corrigez les lignes invalides.',retry:'OCR indisponible. Collez le texte manuellement.',nothing:'Aucun score reconnu.',weekLabel:'Semaine du'},
 es:{plan:'Planificación',archive:'Historial',ranking:'Clasificaciones',rules:'Reglamento',refresh:'Actualizar',save:'Guardar',week:'Semana',driver:'Conductor',criterion:'Criterio',status:'Estado',last:'Último tren',none:'Ninguno',choose:'Elegir jugador',assigned:'Asignado en juego',cancel:'Cancelado',planned:'Planificado',confirmed:'Confirmado',past:'Historial semanal',noEntries:'No hay trenes registrados.',rulesHint:'Configura Tren 1 y Tren 2 para cada día, rangos permitidos y espera mínima.',wait:'Días mínimos entre trenes',avoid:'Evitar varios trenes por semana para el mismo jugador',import:'Importar clasificación',importHint:'Sube capturas y verifica nombres y puntuaciones antes de guardar.',read:'Leer capturas (OCR)',paste:'O pegar líneas de puntuación',parse:'Analizar',verify:'Verificar y guardar',rank:'Pos.',points:'Puntos',day:'Fecha',type:'Clasificación',slot:'Equipo DS',noScores:'Sin clasificaciones.',date:'Fecha',missing:'Faltan datos de clasificación.',needConfirm:'Solo los trenes asignados en el juego inician la espera.',manual:'Manual',rotation:'Rotación',vs_daily:'VS diario',vs_weekly:'VS semanal',donations_weekly:'Donaciones semanales',ds:'Puntos DS',chat:'Juego en chat',limit:'Solo R4/R5 pueden modificar.',search:'Jugador',saving:'Guardando…',saved:'Guardado.',bad:'Corrige las filas inválidas.',retry:'OCR no disponible. Pega el texto manualmente.',nothing:'No se reconocieron puntos.'},
 de:{plan:'Planung',archive:'Verlauf',ranking:'Ranglisten',rules:'Regeln',refresh:'Aktualisieren',save:'Speichern',week:'Woche',driver:'Zugführer',criterion:'Kriterium',status:'Status',last:'Letzter Zug',none:'Keine',choose:'Spieler wählen',assigned:'Im Spiel vergeben',cancel:'Storniert',planned:'Geplant',confirmed:'Bestätigt',past:'Wochenverlauf',noEntries:'Keine Züge eingetragen.',rulesHint:'Lege Zug 1 und Zug 2 pro Tag, erlaubte Ränge und Wartezeit fest.',wait:'Mindestabstand zwischen Zügen (Tage)',avoid:'Mehrere Züge pro Woche pro Spieler verhindern',import:'Rangliste importieren',importHint:'Screenshots hochladen und Namen/Punkte vor dem Speichern prüfen.',read:'Screenshots lesen (OCR)',paste:'Oder Ranglistentext einfügen',parse:'Auswerten',verify:'Prüfen und speichern',rank:'Rang',points:'Punkte',day:'Datum',type:'Rangliste',slot:'DS-Team',noScores:'Keine Ranglisten.',date:'Datum',missing:'Ranglistendaten fehlen.',needConfirm:'Nur im Spiel vergebene Züge starten die Wartezeit.',manual:'Manuell',rotation:'Rotation',vs_daily:'Tägliches VS',vs_weekly:'Wöchentliches VS',donations_weekly:'Wöchentliche Spenden',ds:'DS-Punkte',chat:'Chat-Spiel',limit:'Nur R4/R5 dürfen bearbeiten.',search:'Spieler',saving:'Speichern…',saved:'Gespeichert.',bad:'Ungültige Zeilen korrigieren.',retry:'OCR nicht verfügbar. Text manuell einfügen.',nothing:'Keine Punkte erkannt.'}
});
Object.assign(labels.it,{verifyLegacy:'da verificare',addPast:'Registra una settimana precedente',editTrain:'Modifica',removeTrain:'Rimuovi',removeConfirm:'Rimuovere questa assegnazione dallo storico?',replaceConfirm:'Cambiare il conducente registrato per questo giorno?',scoresHint:'Le classifiche sono disponibili nel modulo Classifiche.'});
Object.assign(labels.en,{verifyLegacy:'needs verification',addPast:'Record a previous week',editTrain:'Edit',removeTrain:'Remove',removeConfirm:'Remove this train entry?',replaceConfirm:'Change the saved driver for this date?',scoresHint:'Leaderboards are in the Leaderboards module.'});
Object.assign(labels.fr,{verifyLegacy:'à vérifier',addPast:'Saisir une semaine passée',editTrain:'Modifier',removeTrain:'Supprimer',removeConfirm:'Supprimer cette attribution ?',replaceConfirm:'Changer le conducteur enregistré ?'});
Object.assign(labels.es,{verifyLegacy:'por verificar',addPast:'Registrar semana pasada',editTrain:'Editar',removeTrain:'Eliminar',removeConfirm:'¿Eliminar asignación?',replaceConfirm:'¿Cambiar conductor registrado?'});
Object.assign(labels.de,{verifyLegacy:'zu prüfen',addPast:'Vergangene Woche erfassen',editTrain:'Bearbeiten',removeTrain:'Entfernen',removeConfirm:'Eintrag löschen?',replaceConfirm:'Gespeicherten Fahrer ändern?'});
const secondTrainLabels={
 it:{draft:'Bozza',firstFree:'Treno 1',secondFree:'Treno 2',secondCriterion:'Criterio treno 2',secondRanks:'Ranghi treno 2',sameCriterion:'Come Treno 1',manualException:'Il conducente è già assegnato o non rispetta le regole. Confermi l’eccezione?',actualDeparture:'Partenza',rulesTwoNote:'Ogni giorno prevede 2 treni (Treno 1 e Treno 2) con criteri e ranghi indipendenti.',rankRequired:'seleziona almeno un rango.',conflict:'Modificato nel frattempo da un altro ufficiale: dati aggiornati, ricontrolla prima di salvare.'},
 en:{draft:'Draft',firstFree:'Train 1',secondFree:'Train 2',secondCriterion:'Train 2 criterion',secondRanks:'Train 2 ranks',sameCriterion:'Same as Train 1',manualException:'This driver is already assigned or does not meet the rules. Confirm the exception?',actualDeparture:'Departure',rulesTwoNote:'Each day has 2 trains (Train 1 and Train 2) with independent criteria and ranks.',rankRequired:'select at least one rank.',conflict:'Updated by another officer in the meantime: refreshed data, please review before saving.'},
 fr:{draft:'Brouillon',firstFree:'Train 1',secondFree:'Train 2',secondCriterion:'Critère du train 2',secondRanks:'Rangs du train 2',sameCriterion:'Comme Train 1',manualException:'Ce conducteur est déjà attribué ou ne respecte pas les règles. Confirmer l’exception ?',actualDeparture:'Départ',rulesTwoNote:'Chaque jour comporte 2 trains (Train 1 et Train 2) avec critères et rangs indépendants.',rankRequired:'sélectionnez au moins un rang.',conflict:'Modifié entre-temps par un autre officier : données actualisées, vérifie avant d’enregistrer.'},
 es:{draft:'Borrador',firstFree:'Tren 1',secondFree:'Tren 2',secondCriterion:'Criterio del tren 2',secondRanks:'Rangos del tren 2',sameCriterion:'Igual que Tren 1',manualException:'Este conductor ya está asignado o no cumple las reglas. ¿Confirmas la excepción?',actualDeparture:'Salida',rulesTwoNote:'Cada día incluye 2 trenes (Tren 1 y Tren 2) con criterios y rangos independientes.',rankRequired:'selecciona al menos un rango.',conflict:'Modificado entretanto por otro oficial: datos actualizados, revisa antes de guardar.'},
 de:{draft:'Entwurf',firstFree:'Zug 1',secondFree:'Zug 2',secondCriterion:'Kriterium für Zug 2',secondRanks:'Ränge für Zug 2',sameCriterion:'Wie Zug 1',manualException:'Dieser Zugführer ist bereits eingeplant oder erfüllt die Regeln nicht. Ausnahme bestätigen?',actualDeparture:'Abfahrt',rulesTwoNote:'Jeder Tag hat 2 Züge (Zug 1 und Zug 2) mit eigenen Kriterien und Rängen.',rankRequired:'mindestens einen Rang wählen.',conflict:'Inzwischen von einem anderen Offizier geändert: Daten aktualisiert, bitte vor dem Speichern prüfen.'}
};
for(const [lang,t] of Object.entries(secondTrainLabels))Object.assign(labels[lang],t);
const L=k=>(labels[(getCtx().lang||'it').slice(0,2)]||labels.it)[k]||labels.it[k]||k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[\s_]+/g,'').trim();
const dateUtc=s=>new Date(`${s}T12:00:00Z`);
const iso=d=>d.toISOString().slice(0,10);
const weekStart=s=>{const d=dateUtc(s),dow=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-dow);return iso(d)};
const addDays=(date,n)=>{const d=dateUtc(date);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
let formats;
function dateFormats(){
 const locale=getCtx().lang||'it';
 if(formats?.locale!==locale)formats={locale,
  date:new Intl.DateTimeFormat(locale,{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}),
  day:new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'})};
 return formats;
}
const prettyDate=s=>dateFormats().date.format(dateUtc(s));
const weekday=s=>dateFormats().day.format(dateUtc(s));
const canWrite=()=>['R4','R5'].includes(getCtx().rank);
const firstTable='acc_train_assignments',secondTable='acc_train_second_assignments';
const trainToday=()=>iso(new Date(Date.now()-2*3600000));
const slotOf=a=>a?.departure===2?2:1;
const slotKey=(date,slot)=>date+'-'+slot;
const recordAt=(date,slot,records=assignments)=>records.find(a=>a.train_date===date&&slotOf(a)===slot);
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(dateUtc(s).getTime())&&iso(dateUtc(s))===s;
// Planning always offers both daily trains; archive keeps legacy 1-train weeks clean unless they have Train 2 data or are current/future.
const planSlots=()=>[1,2];
const hasSecondInArchive=(date,records=assignments)=>date>=weekStart(trainToday())||records.some(a=>slotOf(a)===2&&weekStart(a.train_date)===weekStart(date));
const labelSlot=slot=>L(slot===2?'secondFree':'firstFree');
const tableFor=slot=>slot===2?secondTable:firstTable;
const ruleFor=(date,slot)=>{
 const i=(dateUtc(date).getUTCDay()+6)%7,r=rules.days[i]||defRules().days[i];
 return slot===2?{...r,method:r.secondMethod||r.method,ranks:Array.isArray(r.secondRanks)&&r.secondRanks.length?r.secondRanks:r.ranks}:r;
};
const findPlayer=id=>roster.find(p=>p.id===id);
const playerName=id=>(allRoster.find(p=>p.id===id)||findPlayer(id))?.game_name||'—';
const methodOptions=()=>['rotation','vs_daily','vs_weekly','donations_weekly','ds','chat','manual'].map(x=>`<option value="${x}">${esc(L(x))}</option>`).join('');
const optionPlayers=(value='',allowed=null,includeArchived=false)=>`<option value="">${esc(L('choose'))}</option>`+(includeArchived?allRoster:roster).filter(p=>(!p.archived_at||p.id===value)&&(!allowed||allowed.includes(p.rank))).map(p=>`<option value="${p.id}" ${p.id===value?'selected':''}>${esc(p.game_name)} · ${esc(p.rank)}${p.archived_at?' · (arch.)':''}</option>`).join('');
function signal(msg,error=false){const n=root?.querySelector('#acc-train-message');if(n){n.textContent=msg;n.classList.toggle('acc-train-error',error)}}
let loadId=0;
function selectTab(){
 root.querySelectorAll('[data-train-tab]').forEach(x=>x.setAttribute('aria-selected',String(x.classList.toggle('active',x.dataset.trainTab===tab))));
}
async function load(){
 const c=getCtx(),db=getClient();
 if(!c.allianceId||!db||!root)return;
 const id=c.allianceId,request=++loadId,ranking=tab==='ranking';
 const active=()=>request===loadId&&getCtx().allianceId===id&&getCtx().userId===c.userId;
 const history=(table,fields,order)=>window.ACCReadHistory(db,id,table,fields,order,active);
 const trains=table=>ranking?{data:[]}:history(table,'*',['train_date']);
 signal('');
 const body=root.querySelector('#acc-train-body');
 if(body&&(!body.firstChild||body.querySelector?.('[data-initial-load]'))){
  body.innerHTML='<div data-initial-load class="acc-menu-pending" role="status">'+esc(({it:'Caricamento…',en:'Loading…',es:'Cargando…',fr:'Chargement…',de:'Wird geladen…'})[c.lang]||'Loading…')+'</div>';
  selectTab();
 }
 try{
 const [p,r,a,s,aliasResult,second]=await Promise.all([
  db.from('alliance_members').select('id,game_name,rank,archived_at').eq('alliance_id',id),
  ranking?{data:null}:db.from('acc_train_rule_sets').select('rules').eq('alliance_id',id).maybeSingle(),
  trains(firstTable),
  ranking?history('acc_leaderboard_scores','event_type,event_date,slot,player_id,score,leaderboard_rank',['event_date','event_type','slot','player_id']):{data:[]},
  ranking?history('acc_roster_aliases','roster_id,alias',['roster_id','alias']):{data:[]},
  trains(secondTable)
 ]);
 if(!active())return;
 const secondMissing=['42P01','PGRST205'].includes(second.error?.code);
 if(secondMissing)console.warn('ACC second train table not available yet',second.error);
 for(const q of [p,r,a,s,...(secondMissing?[]:[second])])if(q.error)throw q.error;
 if(id!==getCtx().allianceId)return;
 aliasesByPlayer=new Map();if(!aliasResult.error)for(const a of aliasResult.data||[]){if(!aliasesByPlayer.has(a.roster_id))aliasesByPlayer.set(a.roster_id,[]);aliasesByPlayer.get(a.roster_id).push(a.alias)}allRoster=p.data||[];roster=allRoster.filter(x=>!x.archived_at);rules={...defRules(),...(r.data?.rules||{})};assignments=[...(a.data||[]).map(x=>({...x,departure:1})),...(secondMissing?[]:second.data||[]).map(x=>({...x,departure:2}))].sort((a,b)=>b.train_date.localeCompare(a.train_date)||slotOf(a)-slotOf(b));scores=s.data||[];body?.querySelector?.('[data-initial-load]')?.remove();render();
 }catch(e){if(!active())return;if(body?.querySelector?.('[data-initial-load]')){
   body.innerHTML='<button data-initial-load type="button" class="secondary" data-train-action="refresh">'+esc(L('refresh'))+'</button>';
  }
  signal((e?.message||String(e)),true);console.error('ACC trains load',e)}}
let ruleDraft=null;
const rulesKey=()=>JSON.stringify([getCtx().allianceId,getCtx().userId]);
const ruleInputs=()=>[...root.querySelectorAll('.acc-train-rule input,.acc-train-rule select,[data-cooldown],#acc-train-same-week')];
function rememberRules(){
 if(tab==='rules'&&canWrite()){
  ruleDraft={key:rulesKey(),values:ruleInputs().map(e=>e.type==='checkbox'?e.checked:e.value)};
 }
}
function restoreRules(){
 if(!canWrite()||ruleDraft?.key!==rulesKey()){ruleDraft=null;return}
 ruleInputs().forEach((e,i)=>{
  if(i>=ruleDraft.values.length)return;
  if(e.type==='checkbox')e.checked=ruleDraft.values[i];else e.value=ruleDraft.values[i];
 });
}
function translate(){
 if(!root)return;
 root.querySelectorAll('[data-train-tab]').forEach(b=>b.textContent=L(b.dataset.trainTab));
 if(root.closest('.page')?.classList.contains('hidden')||(!rules&&tab!=='ranking'))return;
 // Preserve file selections and unsaved ranking fields during language changes.
 const inputs=[...root.querySelectorAll('input[id],select[id],textarea[id]')];
 const expanded=[...root.querySelectorAll('details')].map(e=>e.open);
 render();
 for(const input of inputs){
  const next=$(input.id);
  if(!next||!root.contains(next))continue;
  if(input.type==='file'){next.replaceWith(input);if(input.files.length)input.dispatchEvent(new Event('change'))}
  else if(input.type==='checkbox')next.checked=input.checked;
  else next.value=input.value;
 }
 root.querySelectorAll('details').forEach((e,i)=>{if(i<expanded.length)e.open=expanded[i]});
 if(tab==='ranking'){drawRows();updateDsImportVisibility();}
 if(tab==='archive')updateArchive();
}
function shell(){root=root||$('acc-train-root');if(!root)return;root.innerHTML=`${root.id==='acc-ranking-root'?'':`<div class="acc-train-tabs" role="tablist">${['plan','archive','rules'].map(k=>`<button type="button" data-train-tab="${k}" role="tab">${esc(L(k))}</button>`).join('')}</div>`}<div id="acc-train-body" class="acc-train-body"></div><p class="muted small" role="status" id="acc-train-message"></p>`;
if(root.dataset.accTrainsBound==='yes')return;root.dataset.accTrainsBound='yes';
root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.trainTab){archiveLimit=8;tab=b.dataset.trainTab;render();return}
 if(b.dataset.trainAction==='ranking-player'){void window.ACCOpenRankingProfile?.(b.dataset.playerId,b);return}
 if(b.dataset.trainAction==='ranking-ds-more'){showEarlierDSRankings(b);return}
 if(b.dataset.trainAction==='ranking-period-more'){showEarlierRankingPeriod(b);return}
 if(b.dataset.trainAction==='archive-more'){
  archiveLimit+=8;updateArchive();return
 }
 if(b.dataset.trainAction==='refresh'){await load();return}

 if(b.dataset.trainAction==='rules-save'){await saveRules();return}
 if(b.dataset.trainAction==='train-save'){await saveTrain(b.dataset.date,Number(b.dataset.slot)||1);return}
 if(b.dataset.trainAction==='train-edit'&&canWrite()){selectedWeek=weekStart(b.dataset.date);tab='plan';root=$('acc-train-root');shell();render();root.querySelector(`[data-player="${slotKey(b.dataset.date,Number(b.dataset.slot)||1)}"]`)?.focus();return}
 if(b.dataset.trainAction==='train-remove'){await removeTrain(b.dataset.date,Number(b.dataset.slot)||1);return}
 if(b.dataset.trainAction==='parse'){parseInput();return}
 if(b.dataset.trainAction==='ocr'){await ocrImages();return}
 if(b.dataset.trainAction==='score-save'){await saveScores();return}
 if(b.dataset.trainAction==='row-add'){rows.push({nick:'',score:'',rank:'',playerId:''});drawRows();return}
 if(b.dataset.trainAction==='row-del'){rows.splice(Number(b.dataset.i),1);drawRows();return}
 });
root.addEventListener('input',e=>{if(e.target.id==='acc-ranking-player-search'){rankingSearch=e.target.value||'';resetRankingPages();const host=$('acc-ranking-saved');if(host)host.innerHTML=renderSavedScores();}});
root.addEventListener('toggle',e=>{if(e.target.id==='acc-ranking-import-panel')rankingImportOpen=e.target.open;},true);
root.addEventListener('input',rememberRules);
root.addEventListener('change',e=>{rememberRules();if(e.target.id==='train-week'&&e.target.value){selectedWeek=weekStart(e.target.value);render();}if(e.target.matches('[data-player],[data-criterion]')){
 const state=e.target.closest('.acc-train-day')?.querySelector('[data-train-state]');
 if(state)state.textContent=L('draft');
}
if(e.target.dataset?.player){const k=e.target.dataset.player;pendingEdits.set(k,{...(pendingEdits.get(k)||{}),player:e.target.value});}if(e.target.dataset?.criterion){const k=e.target.dataset.criterion;pendingEdits.set(k,{...(pendingEdits.get(k)||{}),criterion:e.target.value});}if(e.target.id==='acc-ocr-engine'){ocrEngine=e.target.value==='tesseract'?'tesseract':'paddle';}if(e.target.id==='acc-score-type'){dsImportOptions.type=e.target.value;if(e.target.value==='ds'){const date=$('acc-score-date');if(date&&date.value===trainToday()){const d=dateUtc(date.value);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+2)%7);date.value=iso(d)}}updateDsImportVisibility();}if(e.target.id==='acc-score-date'){dsImportOptions.date=e.target.value;}if(e.target.id==='acc-score-slot'){dsImportOptions.slot=e.target.value;}if(e.target.id==='acc-score-outcome'){dsImportOptions.outcome=e.target.value;}if(e.target.id==='acc-score-attendance'){dsImportOptions.recordAttendance=e.target.checked;updateDsImportVisibility();}if(e.target.id==='acc-score-extra-starters'){dsImportOptions.extraStarters=e.target.value;}if(e.target.id==='acc-score-extra-reserves'){dsImportOptions.extraReserves=e.target.value;}if(e.target.matches('[data-row-field]')){const i=Number(e.target.dataset.i);if(rows[i])rows[i][e.target.dataset.rowField]=e.target.value;} });
}
function render(){if(!root)shell();if(!root)return;selectTab();const b=root.querySelector('#acc-train-body');if(!b||b.querySelector?.('[data-initial-load]'))return;b.innerHTML=tab==='plan'?renderPlan():tab==='archive'?renderArchive():tab==='ranking'?renderRanking():renderRules();if(tab==='ranking')drawRows();}
function renderPlan(){
 const editable=canWrite();
 const week=selectedWeek||weekStart(trainToday());
 const days=Array.from({length:7},(_,i)=>addDays(week,i));
 return `<div class="acc-train-toolbar"><label>${L('week')} <input type="date" id="train-week" value="${week}"></label><button class="acc-action acc-action--secondary" data-train-action="refresh">${L('refresh')}</button></div><div class="acc-train-days">${days.map(date=>`
  <section class="trainpair">
   <div class="pairdate"><b>${esc(weekday(date))}</b><small>${esc(prettyDate(date))}</small></div>
   ${planSlots().map(slot=>{
  const entry=recordAt(date,slot);
  const key=slotKey(date,slot),draft=editable?pendingEdits.get(key):null;
  const current=draft&&Object.hasOwn(draft,'player')?draft.player:((entry?.status==='cancelled'?null:entry?.player_id)||'');
  const last=lastAssigned(current,date,slot);
  const slotName=labelSlot(slot);
  const stamp=`<small class="acc-train-slot-badge">${esc(slotName)}</small>`;
  if(!editable){
   const criterion=entry?.criterion||ruleFor(date,slot).method;
   return `<article class="acc-train-day" data-train-key="${key}" data-train-slot="${slot}">
    <div>${stamp}</div>
    <div class="acc-train-day-main">
     <div><small>${esc(L('criterion'))}</small><div>${esc(L(criterion))}</div></div>
     <div><small>${esc(L('driver'))}</small><div><strong>${esc(current?playerName(current):L('none'))}</strong></div></div>
     <small>${esc(L('last'))}: ${last?esc(prettyDate(last.train_date)):'—'}</small>
    </div>
   </article>`;
  }
  const actionContext=`${prettyDate(date)} · ${slotName}`;
  return `<article class="acc-train-day" data-train-key="${key}" data-train-slot="${slot}"><div>${stamp}<em data-train-state>${draft?L('draft'):entry?L('saved').replace(/\.$/,''):''}</em></div><div class="acc-train-day-main"><label>${L('criterion')} <select data-criterion="${key}" aria-label="${esc(L('criterion')+' · '+actionContext)}" ${canWrite()?'':'disabled'}>${methodOptions()}</select></label><label>${L('driver')} <select data-player="${key}" aria-label="${esc(L('driver')+' · '+actionContext)}" ${canWrite()?'':'disabled'}>${optionPlayers(current,null,!!entry?.player_id)}</select></label><small>${L('last')}: ${last?prettyDate(last.train_date):'—'}</small></div>${canWrite()?`<div class="acc-train-row-buttons"><button class="acc-action acc-action--secondary" data-train-action="train-save" data-date="${date}" data-slot="${slot}" aria-label="${esc(L('save')+' · '+actionContext)}">${L('save')}</button>${entry?`<button class="acc-action acc-action--secondary" data-train-action="train-remove" data-date="${date}" data-slot="${slot}" aria-label="${esc(L('removeTrain')+' · '+actionContext)}">${L('removeTrain')}</button>`:''}</div>`:''}</article>`;
 }).join('')}
  </section>`).join('')}</div>`;
}
function hydratePlan(){
 if(!canWrite())return;
 const week=selectedWeek||weekStart(trainToday());
 for(let i=0;i<7;i++){const date=addDays(week,i);for(const slot of planSlots()){
  const key=slotKey(date,slot),a=root.querySelector(`[data-criterion="${key}"]`);
  if(a)a.value=pendingEdits.get(key)?.criterion||recordAt(date,slot)?.criterion||ruleFor(date,slot).method;
 }}
}
let archiveLimit=8;
function updateArchive(){
 const input=$('acc-train-history-search'),host=$('acc-train-history-list');
 if(input&&host)host.innerHTML=trainWeeks(norm(input.value));
}
// Group once per snapshot. Only build search text for weeks actually visited.
let archiveCache=null;
function archiveIndex(){
 const lang=getCtx().lang,week=weekStart(trainToday());
 if(archiveCache?.source===assignments&&archiveCache.lang===lang&&archiveCache.week===week&&archiveCache.players===allRoster)return archiveCache.weeks;
 const groups=new Map();
 for(const entry of assignments){
  const key=weekStart(entry.train_date);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(entry);
 }
 const weeks=[...groups.keys()].sort().reverse().map(w=>({w,entries:groups.get(w)}));
 archiveCache={source:assignments,players:allRoster,lang,week,weeks};
 return weeks;
}
function trainWeeks(query=''){
 const shown=[];
 for(const item of archiveIndex()){
  const {w,entries}=item;
  const second=hasSecondInArchive(w,entries);
  const title=prettyDate(w)+' – '+prettyDate(addDays(w,6));
  if(!item.scheduled)item.scheduled=Array.from({length:7},(_,i)=>addDays(w,i)).flatMap(date=>(second?[1,2]:[1]).map(slot=>({date,slot})));
  const rows=!query||norm(title).includes(query)?item.scheduled:item.scheduled.filter(row=>{
   if(row.search===undefined){
    const {date,slot}=row,a=recordAt(date,slot,entries);
    row.search=norm([weekday(date),prettyDate(date),date,second?labelSlot(slot):'',a?playerName(a.player_id):'—',a?L(a.criterion):'',a&&a.status!=='assigned'?L('verifyLegacy'):''].join(' '));
   }
   return row.search.includes(query);
  });
  if(!rows.length)continue;
  if(shown.length===archiveLimit){
   const more=({it:'Altre settimane',en:'More weeks',fr:'Autres semaines',es:'Más semanas',de:'Weitere Wochen'})[getCtx().lang]||'More weeks';
   shown.push(`<button type="button" class="secondary" data-train-action="archive-more">${more}</button>`);
   break;
  }
  shown.push(`<details class="acc-train-week" ${query?'open':''}><summary><strong>${esc(title)}</strong><span class="muted">${entries.filter(a=>a.player_id&&a.status!=='cancelled').length} / ${item.scheduled.length}</span></summary><div class="acc-train-week-list">${rows.map(({date,slot})=>{
   const a=recordAt(date,slot,entries),showSlot=second;
   return `<div><span>${esc(weekday(date))} ${esc(prettyDate(date))}${showSlot?' · '+esc(labelSlot(slot)):''}</span><strong>${a?esc(playerName(a.player_id)):'—'}</strong><small>${a?esc(L(a.criterion))+(a.status!=='assigned'?' · '+esc(L('verifyLegacy')):''):'—'}</small>${canWrite()?`<button type="button" class="acc-action acc-action--secondary acc-train-edit-archive" data-train-action="train-edit" data-date="${date}" data-slot="${slot}">${L('editTrain')}</button>`:''}</div>`;
  }).join('')}</div></details>`);
 }
 return shown.join('')||`<p class="muted">${L('noEntries')}</p>`;
}
function renderArchive(){
 const list=trainWeeks();
 return `<div class="acc-train-toolbar"><h3>${L('past')}</h3>${canWrite()?`<label>${L('week')} <input type="date" id="train-week" value="${selectedWeek||weekStart(trainToday())}"></label><button type="button" data-train-action="train-edit" data-date="${selectedWeek||weekStart(trainToday())}" class="secondary">${L('addPast')}</button>`:''}<input id="acc-train-history-search" type="search" placeholder="${L('search')}" aria-label="${L('search')}"><button class="acc-action acc-action--secondary" data-train-action="refresh">${L('refresh')}</button></div><div id="acc-train-history-list">${list}</div>`;
}
function renderRules(){
 const days=rules.days||defRules().days;
 if(!canWrite()){
  const waitSummary=['R1','R2','R3','R4','R5'].map(r=>`${r}: ${Number(rules.cooldowns?.[r]||0)}g`).join(' · ');
  return `<p class="muted">${L('limit')}</p><p class="muted small">${esc(L('rulesTwoNote'))}</p><div class="acc-train-rule-grid">${days.map((d,i)=>{const r2=Array.isArray(d.secondRanks)&&d.secondRanks.length?d.secondRanks:(d.ranks||[]);return `<div class="acc-train-rule acc-train-rule-readonly"><b>${esc(weekday(addDays('2026-11-02',i)))}</b><div class="acc-train-rule-slot"><span class="acc-train-rule-slot-head">${esc(L('firstFree'))}</span><span>${esc(L(d.method))} <small class="muted">(${esc((d.ranks||[]).join(', '))})</small></span></div><div class="acc-train-rule-slot"><span class="acc-train-rule-slot-head">${esc(L('secondFree'))}</span><span>${esc(L(d.secondMethod||d.method))} <small class="muted">(${esc(r2.join(', '))})</small></span></div></div>`;}).join('')}</div><p class="muted small"><strong>${esc(L('wait'))}:</strong> ${esc(waitSummary)}${rules.avoidSameWeek?` · ${esc(L('avoid'))}`:''}</p>`;
 }
 return `<p class="muted small">${esc(L('rulesHint'))}</p><div class="acc-train-rule-grid">${days.map((d,i)=>{const r2=Array.isArray(d.secondRanks)&&d.secondRanks.length?d.secondRanks:(d.ranks||[]);return `<div class="acc-train-rule"><b>${esc(weekday(addDays('2026-11-02',i)))}</b><div class="acc-train-rule-slot"><span class="acc-train-rule-slot-head">${esc(L('firstFree'))}</span><label>${esc(L('criterion'))}<select data-rule-method="${i}">${methodOptions()}</select></label><div class="acc-train-ranks" aria-label="${esc(L('firstFree'))}">${['R1','R2','R3','R4','R5'].map(r=>`<label><input type="checkbox" data-rule-rank="${i}" value="${r}" ${(d.ranks||[]).includes(r)?'checked':''}>${r}</label>`).join('')}</div></div><div class="acc-train-rule-slot"><span class="acc-train-rule-slot-head">${esc(L('secondFree'))}</span><label>${esc(L('criterion'))}<select data-rule-second-method="${i}"><option value="">${esc(L('sameCriterion'))}</option>${methodOptions()}</select></label><div class="acc-train-ranks" aria-label="${esc(L('secondRanks'))}">${['R1','R2','R3','R4','R5'].map(r=>`<label><input type="checkbox" data-rule-second-rank="${i}" value="${r}" ${r2.includes(r)?'checked':''}>${r}</label>`).join('')}</div></div></div>`;}).join('')}</div><h3>${L('wait')}</h3><div class="acc-train-cooldowns">${['R1','R2','R3','R4','R5'].map(r=>`<label>${r} <input type="number" min="0" max="365" step="1" data-cooldown="${r}" value="${Number(rules.cooldowns?.[r]||0)}"></label>`).join('')}</div><label class="acc-train-check"><input type="checkbox" id="acc-train-same-week" ${rules.avoidSameWeek?'checked':''}>${L('avoid')}</label><button type="button" class="acc-action acc-action--primary" data-train-action="rules-save">${L('save')}</button>`;
}
function hydrateRules(){root.querySelectorAll('[data-rule-method]').forEach(e=>e.value=rules.days[Number(e.dataset.ruleMethod)].method);root.querySelectorAll('[data-rule-second-method]').forEach(e=>e.value=rules.days[Number(e.dataset.ruleSecondMethod)].secondMethod||'')}
function updateDsImportVisibility(){const isDs=$('acc-score-type')?.value==='ds';const slotBox=$('acc-ds-slot-wrap'),outcomeBox=$('acc-ds-outcome-wrap'),attendanceBox=$('acc-ds-attendance-wrap'),additional=$('acc-ds-attendance-extra');if(slotBox)slotBox.hidden=!isDs;if(outcomeBox)outcomeBox.hidden=!isDs;if(attendanceBox)attendanceBox.hidden=!isDs;if(additional)additional.hidden=!isDs||!$('acc-score-attendance')?.checked;root?.querySelectorAll('.acc-score-role').forEach(x=>x.hidden=!isDs||!$('acc-score-attendance')?.checked);}
const importTranslations={
 it:{outcome:'Esito DS (se conosciuto)',unknown:'Non indicato',victory:'Vittoria',defeat:'Sconfitta',attendance:'Confermo l’elenco completo dei titolari e delle riserve e registro la battaglia',attendanceHint:'Gli screenshot mostrano i punteggi, non provano da soli titolari, riserve o esclusi. Seleziona i ruoli soltanto se verificati; completa con gli eventuali giocatori senza punteggio.',role:'Ruolo verificato',unverified:'Non verificato',starter:'Titolare',reserve:'Riserva',extraStarters:'Altri titolari senza punteggio (nickname, separati da virgola o su righe diverse)',extraReserves:'Altre riserve senza punteggio (nickname, separati da virgola o su righe diverse)',mustSlot:'Seleziona Team A o Team B.',friday:'La data DS deve essere un venerdì già trascorso o odierno.',rosterMissing:'Per registrare una battaglia completa indica vittoria/sconfitta e almeno un titolare verificato.',rosterConflict:'Verifica ruoli: massimo 20 titolari e 10 riserve, senza duplicati e senza nickname sconosciuti.',historyExists:'La battaglia è già nello storico: aggiorno i punteggi, senza modificare la formazione già salvata.',scoresOnly:'Punteggi salvati. Battaglia e partecipazioni non confermate: nello Storico DS apparirà tra i risultati da completare.',historySaved:'Punteggi e battaglia confermata registrati nello Storico DS.',historyError:'Punteggi salvati, ma non è stato possibile registrare la battaglia: ',dsTime:'La classifica DS è associata alla data e al Team selezionati.'},
 en:{outcome:'DS outcome (if known)',unknown:'Not specified',victory:'Victory',defeat:'Defeat',attendance:'I confirm the complete starter and reserve list and want to record the battle',attendanceHint:'Screenshots show scores, not starter/reserve status or exclusions. Verify roles before saving and add players without scores.',role:'Verified role',unverified:'Unverified',starter:'Starter',reserve:'Reserve',extraStarters:'Other starters without scores (nicknames)',extraReserves:'Other reserves without scores (nicknames)',mustSlot:'Select Team A or B.',friday:'DS date must be a Friday, not in the future.',rosterMissing:'Enter outcome and at least one verified starter.',rosterConflict:'Check roles: max 20 starters and 10 reserves, no duplicates or unknown nicknames.',historyExists:'This battle already exists: scores will update, saved roster stays unchanged.',scoresOnly:'Scores saved. Battle attendance is unconfirmed and shown as an incomplete DS result.',historySaved:'Scores and verified battle recorded in DS history.',historyError:'Scores saved, but battle was not recorded: ',dsTime:'DS leaderboard is linked to the chosen Friday and team.'}};
Object.assign(importTranslations,{
 fr:{outcome:'Résultat DS (si connu)',unknown:'Non indiqué',victory:'Victoire',defeat:'Défaite',attendance:'Je confirme la liste complète des titulaires et réserves',attendanceHint:'Les captures prouvent les scores, pas les rôles. Vérifiez les rôles et ajoutez les joueurs sans score.',role:'Rôle vérifié',unverified:'Non vérifié',starter:'Titulaire',reserve:'Réserve',extraStarters:'Autres titulaires sans score (pseudos)',extraReserves:'Autres réserves sans score (pseudos)',mustSlot:'Choisissez Team A ou B.',friday:'La date DS doit être un vendredi passé ou actuel.',rosterMissing:'Indiquez le résultat et au moins un titulaire vérifié.',rosterConflict:'Vérifiez les rôles, maximum 20 titulaires et 10 réserves, sans doublons.',historyExists:'Bataille déjà enregistrée : seuls les scores seront mis à jour.',scoresOnly:'Scores enregistrés. Bataille à compléter dans l’historique DS.',historySaved:'Scores et bataille vérifiée enregistrés.',historyError:'Scores enregistrés, mais la bataille a échoué : '},
 es:{outcome:'Resultado DS (si se conoce)',unknown:'No indicado',victory:'Victoria',defeat:'Derrota',attendance:'Confirmo la lista completa de titulares y reservas',attendanceHint:'Las capturas muestran puntos, no roles. Verifica y añade participantes sin puntos.',role:'Rol verificado',unverified:'Sin verificar',starter:'Titular',reserve:'Reserva',extraStarters:'Otros titulares sin puntuación',extraReserves:'Otras reservas sin puntuación',mustSlot:'Selecciona Team A o B.',friday:'La fecha DS debe ser un viernes pasado o actual.',rosterMissing:'Indica el resultado y al menos un titular verificado.',rosterConflict:'Verifica roles, máximo 20 titulares y 10 reservas, sin duplicados.',historyExists:'Batalla ya registrada: se actualizan los puntos.',scoresOnly:'Puntos guardados. Batalla pendiente en el historial DS.',historySaved:'Puntos y batalla verificada guardados.',historyError:'Puntos guardados, pero falló el registro de batalla: '},
 de:{outcome:'DS-Ergebnis (falls bekannt)',unknown:'Nicht angegeben',victory:'Sieg',defeat:'Niederlage',attendance:'Ich bestätige alle Starter und Reserven',attendanceHint:'Screenshots beweisen Punkte, aber keine Rollen. Rollen prüfen und Spieler ohne Punkte ergänzen.',role:'Bestätigte Rolle',unverified:'Ungeprüft',starter:'Starter',reserve:'Reserve',extraStarters:'Weitere Starter ohne Punkte',extraReserves:'Weitere Reserven ohne Punkte',mustSlot:'Team A oder B auswählen.',friday:'Das DS-Datum muss ein aktueller oder vergangener Freitag sein.',rosterMissing:'Ergebnis und mindestens einen bestätigten Starter eingeben.',rosterConflict:'Rollen prüfen: maximal 20 Starter und 10 Reserven, keine Duplikate.',historyExists:'Kampf bereits vorhanden: nur Punkte werden aktualisiert.',scoresOnly:'Punkte gespeichert. Kampfdetails im DS-Verlauf noch offen.',historySaved:'Punkte und bestätigter Kampf gespeichert.',historyError:'Punkte gespeichert, Kampf konnte nicht erfasst werden: '}
});
const DL=k=>(importTranslations[(getCtx().lang||'it').slice(0,2)]||importTranslations.en)[k];
function nicknameIds(raw){const out=[];for(const name of String(raw||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean)){const matches=allRoster.filter(x=>norm(x.game_name)===norm(name)||(aliasesByPlayer.get(x.id)||[]).some(a=>norm(a)===norm(name)));if(matches.length!==1)throw Error(DL('rosterConflict')+' ('+name+')');out.push(matches[0].id);}return out;}
function dsRosterFromInputs(){if(rows.some(r=>!['starter','reserve'].includes(r.dsRole)))throw Error(DL('rosterConflict')+' ('+DL('role')+')');const starters=rows.filter(r=>r.dsRole==='starter').map(r=>r.playerId).concat(nicknameIds($('acc-score-extra-starters')?.value||''));const reserves=rows.filter(r=>r.dsRole==='reserve').map(r=>r.playerId).concat(nicknameIds($('acc-score-extra-reserves')?.value||''));const all=starters.concat(reserves);if(!starters.length||starters.length>20||reserves.length>10||new Set(all).size!==all.length)throw Error(DL('rosterConflict'));return {schema_version:1,starters,reserves,eligible:all,eligibility_complete:false};}
function countLabel(n,t,key){
 const singular={it:['giocatore','classifica'],en:['player','leaderboard'],fr:['joueur','classement'],de:['Spieler','Rangliste'],es:['jugador','clasificación']};
 const local=singular[(getCtx().lang||'it').slice(0,2)]||singular.en;
 return n+' '+esc(n===1?local[key==='players'?0:1]:t[key]);
}
function rankingLabels(){const language=(getCtx().lang||'it').slice(0,2);return ({it:{daily:'Giornaliere',weekly:'Settimanali',ds:'Desert Storm',view:'Classifiche registrate',upload:'Importa punteggi',empty:'Nessun risultato registrato',search:'Cerca giocatore',games:'classifiche',players:'giocatori',openMember:'Apri membro'},en:{daily:'Daily',weekly:'Weekly',ds:'Desert Storm',view:'Saved leaderboards',upload:'Import scores',empty:'No saved results',search:'Search player',games:'leaderboards',players:'players',openMember:'Open member'},fr:{daily:'Quotidiens',weekly:'Hebdomadaires',ds:'Desert Storm',view:'Classements enregistrés',upload:'Importer les scores',empty:'Aucun résultat',search:'Rechercher joueur',games:'classements',players:'joueurs',openMember:'Voir membre'},es:{daily:'Diarias',weekly:'Semanales',ds:'Desert Storm',view:'Clasificaciones guardadas',upload:'Importar puntuaciones',empty:'Sin resultados',search:'Buscar jugador',games:'clasificaciones',players:'jugadores',openMember:'Abrir jugador'},de:{daily:'Täglich',weekly:'Wöchentlich',ds:'Desert Storm',view:'Gespeicherte Ranglisten',upload:'Punkte importieren',empty:'Keine Ergebnisse',search:'Spieler suchen',games:'Ranglisten',players:'Spieler',openMember:'Mitglied öffnen'}})[language]||({daily:'Daily',weekly:'Weekly',ds:'Desert Storm',view:'Saved leaderboards',upload:'Import scores',empty:'No saved results',search:'Search player',games:'leaderboards',players:'players',openMember:'Open member'});}
function renderRanking(){const t=rankingLabels();return `<div class="acc-ranking-summary"><div class="score-tools">${scores.length?`<input id="acc-ranking-player-search" type="search" aria-label="${esc(t.search)}" value="${esc(rankingSearch)}" autocomplete="off" placeholder="${esc(t.search)}">`:''}<button type="button" class="acc-action acc-action--secondary" data-train-action="refresh" title="${esc(L('refresh'))}" aria-label="${esc(L('refresh'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 5v6h-6M20 11a8 8 0 1 0-2 7"/></svg></button></div><div class="acc-ranking-groups" id="acc-ranking-saved">${renderSavedScores()}</div></div>${canWrite()?`<details class="acc-ranking-import-panel" id="acc-ranking-import-panel" ${rankingImportOpen?'open':''}><summary><strong>${esc(t.upload)}</strong></summary><div class="acc-ranking-import-inner"><p class="muted small">${esc(L('importHint'))}</p><div class="acc-train-import"><label>${esc(L('type'))} <select id="acc-score-type">${['vs_daily','vs_weekly','donations_weekly','ds'].map(x=>`<option value="${x}" ${dsImportOptions.type===x?'selected':''}>${esc(L(x))}</option>`).join('')}</select></label><label>${esc(L('day'))} <input type="date" id="acc-score-date" value="${esc(dsImportOptions.date||trainToday())}"></label><label id="acc-ds-slot-wrap" hidden>${esc(L('slot'))} <select id="acc-score-slot" required><option value="">—</option><option value="A" ${dsImportOptions.slot==='A'?'selected':''}>Team A</option><option value="B" ${dsImportOptions.slot==='B'?'selected':''}>Team B</option></select></label><label id="acc-ds-outcome-wrap" hidden>${DL('outcome')} <select id="acc-score-outcome"><option value="">${DL('unknown')}</option><option value="victory" ${dsImportOptions.outcome==='victory'?'selected':''}>${DL('victory')}</option><option value="defeat" ${dsImportOptions.outcome==='defeat'?'selected':''}>${DL('defeat')}</option></select></label><div id="acc-ds-attendance-wrap" class="acc-train-wide" hidden><label><input type="checkbox" id="acc-score-attendance" ${dsImportOptions.recordAttendance?'checked':''}> ${DL('attendance')}</label><p class="muted small">${DL('attendanceHint')}</p></div><div id="acc-ds-attendance-extra" class="acc-train-wide" hidden><label>${DL('extraStarters')} <textarea rows="2" id="acc-score-extra-starters">${esc(dsImportOptions.extraStarters||'')}</textarea></label><label>${DL('extraReserves')} <textarea rows="2" id="acc-score-extra-reserves">${esc(dsImportOptions.extraReserves||'')}</textarea></label></div><label class="acc-train-file">${esc(L('import'))} <input type="file" id="acc-score-files" accept="image/png,image/jpeg,image/webp" multiple></label><div id="acc-score-previews" class="acc-score-previews"></div><div class="acc-ocr-choice"><label for="acc-ocr-engine">${esc(OCRL().engine)} <select id="acc-ocr-engine"><option value="paddle" ${ocrEngine==='paddle'?'selected':''}>${esc(OCRL().paddle)}</option><option value="tesseract" ${ocrEngine==='tesseract'?'selected':''}>${esc(OCRL().tesseract)}</option></select></label><small class="muted">${esc(OCRL().hint)}</small></div><button type="button" class="acc-action acc-action--secondary" data-train-action="ocr">${esc(L('read'))}</button><details class="acc-ranking-manual"><summary>${esc(L('paste'))}</summary><div class="acc-ranking-manual-inner"><label class="acc-train-wide">${esc(L('paste'))} <textarea id="acc-score-raw" rows="5" placeholder="1 PlayerName 6963877&#10;2 AnotherPlayer 6333175"></textarea></label><button type="button" class="acc-action acc-action--secondary" data-train-action="parse">${esc(L('parse'))}</button></div></details><div id="acc-score-row-table"></div><button type="button" class="acc-action acc-action--primary" data-train-action="score-save">${esc(L('verify'))}</button></div></div></details>`:''}`;}
const dsRankingMoreLabels={it:'Mostra settimane precedenti',en:'Show earlier weeks',fr:'Afficher les semaines précédentes',es:'Mostrar semanas anteriores',de:'Frühere Wochen anzeigen'};
function groupRankingScores(type,search){
 const groups=new Map();
 for(const record of scores){
  if(record.event_type!==type)continue;

  const key=record.event_date+'|'+(record.slot||'');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(record);
 }
 // Resolve positions within the full event before filtering by player.
 const visible=[];
 for(const [key,all] of groups){
  const ranked=all.sort((a,b)=>(a.leaderboard_rank||9999)-(b.leaderboard_rank||9999)||b.score-a.score)
   .map((row,i)=>({...row,displayRank:row.leaderboard_rank||i+1}));
  const filtered=search?ranked.filter(row=>norm(playerName(row.player_id)).includes(search)):ranked;
  if(filtered.length)visible.push([key,filtered]);
 }
 return visible.sort((a,b)=>b[0].localeCompare(a[0]));
}
const rankingWeek=([key])=>key.split('|')[0];
function renderRankingEvent([key,values],t,open,insideWeek=false){
 const [date,slot]=key.split('|');
 const team=slot?'Team '+slot:t.ds;
 const title=insideWeek?team:prettyDate(date)+(slot?' · '+team:'');
 const players=values;
 return `<details class="acc-ranking-event" ${open?'open':''}><summary><span>${esc(title)}</span><small>${countLabel(values.length,t,'players')}</small></summary><div class="acc-train-week-list">${players.map((v,i)=>`<div class="acc-ranking-player-row"><span>${v.displayRank}.</span><button type="button" class="acc-ranking-player-link" data-train-action="ranking-player" data-player-id="${esc(v.player_id)}" title="${esc(t.openMember)}">${esc(playerName(v.player_id))}</button><small>${Number(v.score).toLocaleString(getCtx().lang||'it')}</small></div>`).join('')}</div></details>`;
}
function groupDSRankingWeeks(groups){
 const weeks=new Map();
 for(const group of groups){
  const day=rankingWeek(group);
  if(!weeks.has(day))weeks.set(day,[]);
  weeks.get(day).push(group);
 }
 return [...weeks.entries()];
}
function renderDSRankingWeek([day,teams],t,search){
 const slots=teams.map(([key])=>key.split('|')[1]).filter(slot=>slot==='A'||slot==='B').sort();
 const meta=slots.length?slots.map(slot=>'Team '+slot).join(' · '):'';
 return `<details class="acc-ranking-event acc-ranking-ds-week" data-ranking-week="${esc(day)}" ${search?'open':''}><summary><span>${esc(prettyDate(day))}</span>${meta?`<small>${esc(meta)}</small>`:''}</summary><div class="acc-ranking-ds-teams">${[...teams].sort((a,b)=>a[0].localeCompare(b[0])).map(g=>renderRankingEvent(g,t,search,true)).join('')}</div></details>`;
}
function renderRankingDS(groups,t,search){
 const weeks=groupDSRankingWeeks(groups);
 const more=dsRankingMoreLabels[(getCtx().lang||'it').slice(0,2)]||dsRankingMoreLabels.en;
 return `<div id="acc-ranking-ds-events" class="acc-ranking-ds-events">${weeks.slice(0,rankingDsWeekLimit).map(g=>renderDSRankingWeek(g,t,search)).join('')}</div>${weeks.length>rankingDsWeekLimit?`<div class="acc-train-toolbar"><button type="button" class="acc-action acc-action--secondary" data-train-action="ranking-ds-more">${esc(more)}</button></div>`:''}`;
}
function showEarlierDSRankings(button){
 const host=$('acc-ranking-ds-events');if(!host||tab!=='ranking')return;
 const search=norm(rankingSearch),weeks=groupDSRankingWeeks(groupRankingScores('ds',search));
 const start=rankingDsWeekLimit;
 rankingDsWeekLimit+=RANK_DS_WEEK_PAGE;
 const previousCount=host.children.length,t=rankingLabels();
 host.insertAdjacentHTML('beforeend',weeks.slice(start,rankingDsWeekLimit).map(week=>renderDSRankingWeek(week,t,search)).join(''));
 if(weeks.length<=rankingDsWeekLimit)button.parentElement?.remove();
 host.children[previousCount]?.querySelector('summary')?.focus();
}
const rankEarlierDaysLabels={it:'Mostra giornate precedenti',en:'Show earlier days',fr:'Afficher les jours précédents',es:'Mostrar días anteriores',de:'Frühere Tage anzeigen'};
function resetRankingPages(){
 rankingDsWeekLimit=RANK_DS_WEEK_PAGE;
 rankingPeriodLimits.clear();
}
function renderPagedRankingPeriod(type,groups,t,search){
 const pageSize=rankPeriodPages.get(type);
 const limit=rankingPeriodLimits.get(type)||pageSize;
 const labels=type==='vs_daily'?rankEarlierDaysLabels:dsRankingMoreLabels;
 const more=labels[(getCtx().lang||'it').slice(0,2)]||labels.en;
 return `<div class="acc-ranking-period-events">${groups.slice(0,limit).map(g=>renderRankingEvent(g,t,search)).join('')}</div>${groups.length>limit?`<div class="acc-train-toolbar"><button type="button" class="acc-action acc-action--secondary" data-train-action="ranking-period-more" data-ranking-period="${esc(type)}">${esc(more)}</button></div>`:''}`;
}
function showEarlierRankingPeriod(button){
 const type=button.dataset.rankingPeriod,pageSize=rankPeriodPages.get(type);
 const host=button.closest('.acc-ranking-type')?.querySelector('.acc-ranking-period-events');
 if(!pageSize||!host||tab!=='ranking')return;
 const search=norm(rankingSearch),groups=groupRankingScores(type,search);
 const start=rankingPeriodLimits.get(type)||pageSize,next=start+pageSize;
 const firstNew=host.children.length,t=rankingLabels();
 rankingPeriodLimits.set(type,next);
 host.insertAdjacentHTML('beforeend',groups.slice(start,next).map(g=>renderRankingEvent(g,t,search)).join(''));
 if(groups.length<=next)button.parentElement?.remove();
 host.children[firstNew]?.querySelector('summary')?.focus();
}
function renderSavedScores(){
 const t=rankingLabels(),search=norm(rankingSearch);
 const types=[{id:'vs_daily',label:L('vs_daily'),category:'daily'},{id:'vs_weekly',label:L('vs_weekly'),category:'weekly'},{id:'donations_weekly',label:L('donations_weekly'),category:'weekly'},{id:'ds',label:L('ds'),category:'ds'}];
 if(!scores.length)return `<p class="muted acc-ranking-no-data">${esc(t.empty)}</p>`;
 return types.map(type=>{
   const groups=groupRankingScores(type.id,search);
   if(search&&!groups.length)return '';
   const playerCount=new Set(groups.flatMap(([,rows])=>rows.map(v=>v.player_id))).size;
   const content=!groups.length?`<p class="muted small acc-ranking-empty">${esc(t.empty)}</p>`:type.id==='ds'?renderRankingDS(groups,t,search):renderPagedRankingPeriod(type.id,groups,t,search);
   const latest=groups.length?prettyDate(rankingWeek(groups[0])):'';
   return `<details class="acc-ranking-type" data-rank-kind="${type.id}" ${search?'open':''}><summary><span><b>${esc(type.id==='ds'?t.ds:type.label)}</b><small>${groups.length?countLabel(groups.length,t,'games')+' · '+countLabel(playerCount,t,'players'):esc(t.empty)}</small></span><span class="acc-ranking-last">${esc(latest)}</span></summary><div class="acc-ranking-type-content">${content}</div></details>`;
 }).join('')||`<p class="muted">${esc(t.empty)}</p>`;
}
function drawRows(){const host=$('acc-score-row-table');if(!host)return;host.innerHTML=rows.length?`<div class="acc-score-rowhead"><span>${L('rank')}</span><span>Nickname OCR</span><span>${L('search')}</span><span>${L('points')}</span><span class="acc-score-role">${DL('role')}</span></div>${rows.map((r,i)=>`<div class="acc-score-row"><input aria-label="${L('rank')}" data-i="${i}" data-row-field="rank" value="${esc(r.rank)}" inputmode="numeric"><input aria-label="Nickname OCR" data-i="${i}" data-row-field="nick" value="${esc(r.nick)}"><select data-i="${i}" data-row-field="playerId">${optionPlayers(r.playerId,null,true)}</select><input aria-label="${L('points')}" data-i="${i}" data-row-field="score" inputmode="numeric" value="${esc(r.score)}"><select class="acc-score-role" data-i="${i}" data-row-field="dsRole"><option value="">${DL('unverified')}</option><option value="starter" ${r.dsRole==='starter'?'selected':''}>${DL('starter')}</option><option value="reserve" ${r.dsRole==='reserve'?'selected':''}>${DL('reserve')}</option></select><button type="button" class="acc-action acc-action--secondary" data-train-action="row-del" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}`:'';host.insertAdjacentHTML('beforeend',`<button type="button" class="acc-action acc-action--secondary" data-train-action="row-add">+ ${L('search')}</button>`);updateDsImportVisibility()}
function parseText(text){const found=[];for(let ln of text.split(/\r?\n/)){ln=ln.replace(/[|\t]+/g,' ').replace(/\s+/g,' ').trim();if(!ln)continue;let m=ln.match(/^\s*(?:(\d{1,3})\s+)?(.{1,65}?)\s+([\d][\d.,\s]{2,18})\s*$/);if(!m)continue;let n=m[3].replace(/[^\d]/g,'');if(!n||n.length<3)continue;let nick=m[2].trim();if(nick.length<2)continue;const matching=allRoster.filter(p=>norm(p.game_name)===norm(nick)||(aliasesByPlayer.get(p.id)||[]).some(a=>norm(a)===norm(nick)));const exact=matching.length===1?matching[0]:null;found.push({rank:m[1]||'',nick,score:n,playerId:exact?.id||''});}
return found}
function mergeRows(more){for(const r of more){const old=rows.find(x=>r.playerId&&x.playerId===r.playerId||norm(x.nick)===norm(r.nick));if(old){if(Number(r.score)>Number(old.score))Object.assign(old,r)}else rows.push(r)}}
function parseInput(){const text=$('acc-score-raw')?.value||'';const matches=parseText(text);mergeRows(matches);drawRows();signal(matches.length?`${matches.length} righe da verificare.`:L('nothing'),!matches.length)}
const ocrLabels={
 it:{engine:'Motore di lettura',paddle:'AI PaddleOCR (sperimentale, gratuito)',tesseract:'Tesseract (classico)',hint:'Le immagini restano sul dispositivo. Il primo utilizzo AI scarica modelli gratuiti; verifica sempre nickname e punteggi prima di salvare.',starting:'Caricamento del modello AI…',reading:'Lettura AI dello screenshot',failed:'PaddleOCR non disponibile su questo dispositivo o rete. Seleziona Tesseract o inserisci i risultati manualmente.',done:'Lettura completata: controlla i dati prima di salvare.'},
 en:{engine:'Recognition engine',paddle:'PaddleOCR AI (experimental, free)',tesseract:'Tesseract (classic)',hint:'Images stay on your device. First use downloads free AI models; always review names and scores before saving.',starting:'Loading AI model…',reading:'AI reading screenshot',failed:'PaddleOCR unavailable on this device or network. Choose Tesseract or enter results manually.',done:'Recognition complete: review data before saving.'},
 fr:{engine:'Moteur OCR',paddle:'PaddleOCR IA (expérimental, gratuit)',tesseract:'Tesseract (classique)',hint:'Images traitées sur cet appareil. Premier lancement: téléchargement des modèles. Vérifiez noms et scores.',starting:'Chargement du modèle IA…',reading:'Lecture IA de la capture',failed:'PaddleOCR indisponible. Choisissez Tesseract ou la saisie manuelle.',done:'Lecture terminée : vérifiez les données.'},
 es:{engine:'Motor OCR',paddle:'PaddleOCR IA (experimental, gratis)',tesseract:'Tesseract (clásico)',hint:'Las imágenes permanecen en el dispositivo. Al inicio se descargan modelos gratis. Revisa nombres y puntos.',starting:'Cargando modelo IA…',reading:'Lectura IA de captura',failed:'PaddleOCR no está disponible. Elige Tesseract o entrada manual.',done:'Lectura terminada: verifica los datos.'},
 de:{engine:'Texterkennung',paddle:'PaddleOCR KI (experimentell, kostenlos)',tesseract:'Tesseract (klassisch)',hint:'Bilder bleiben auf dem Gerät. Modelle werden beim ersten Start geladen. Namen und Punkte vor dem Speichern prüfen.',starting:'KI-Modell wird geladen…',reading:'KI liest Screenshot',failed:'PaddleOCR nicht verfügbar. Tesseract wählen oder Daten manuell eingeben.',done:'Erkennung beendet: Angaben prüfen.'}
};
function OCRL(){return ocrLabels[(getCtx().lang||'it').slice(0,2)]||ocrLabels.it}
async function loadOCR(){if(window.Tesseract)return window.Tesseract;if(!ocrReady){ocrReady=true;try{await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.crossOrigin='anonymous';s.onload=resolve;s.onerror=reject;document.head.append(s)})}catch(e){ocrReady=false;throw e}}if(!window.Tesseract)throw new Error('OCR library unavailable');return window.Tesseract}
async function loadPaddleOCR(){
 // Official PaddleOCR.js package. Dynamic import: legacy ACC remains usable if CDN/model fails.
 if(!paddleOCRPromise){paddleOCRPromise=(async()=>{
  const sdk=await import('https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm');
  if(typeof sdk.PaddleOCR?.create!=='function')throw Error('PaddleOCR API unavailable');
  return sdk.PaddleOCR.create({lang:'en',ocrVersion:'PP-OCRv6',ortOptions:{backend:'wasm'}});
 })().catch(e=>{paddleOCRPromise=null;throw e})}
 return paddleOCRPromise;
}
function ocrItemsToText(items){
 // Rebuild rows from OCR polygons. Overlap is safer than a fixed Y-distance:
 // compact screenshots otherwise merge adjacent players into a single line.
 const entries=(items||[]).filter(x=>x?.text&&Array.isArray(x.poly)).map(x=>{
  const pts=x.poly.map(p=>Array.isArray(p)?p:[p?.x,p?.y]);
  const xs=pts.map(p=>Number(p[0])),ys=pts.map(p=>Number(p[1]));
  if(xs.length<3||ys.length<3||![...xs,...ys].every(Number.isFinite))return null;
  const top=Math.min(...ys),bottom=Math.max(...ys);
  if(bottom<=top)return null;
  return {text:String(x.text).trim(),x:Math.min(...xs),top,bottom,height:bottom-top,center:(top+bottom)/2};
 }).filter(x=>x?.text).sort((a,b)=>a.center-b.center||a.x-b.x);
 const lines=[];
 for(const entry of entries){
  // Use vertical intersection relative to the smaller text box, plus a center
  // guard. This groups rank/name/score despite slightly different box heights.
  let best=null,bestOverlap=0;
  for(const line of lines){
   const overlap=Math.max(0,Math.min(entry.bottom,line.bottom)-Math.max(entry.top,line.top));
   const ratio=overlap/Math.min(entry.height,line.height);
   const tolerance=Math.max(3,Math.min(entry.height,line.height)*0.45);
   if(ratio>=0.45&&Math.abs(entry.center-line.center)<=Math.max(entry.height,line.height)*0.65+tolerance&&ratio>bestOverlap){best=line;bestOverlap=ratio}
  }
  if(!best){best={top:entry.top,bottom:entry.bottom,center:entry.center,height:entry.height,parts:[]};lines.push(best)}
  best.parts.push(entry);
  // Keep the intersection of row boxes so a tall word does not absorb
  // the following player. Center remains the median of member centers.
  best.top=Math.max(best.top,entry.top);best.bottom=Math.min(best.bottom,entry.bottom);
  if(best.bottom<=best.top){best.top=entry.top;best.bottom=entry.bottom}
  const centers=best.parts.map(x=>x.center).sort((a,b)=>a-b);
  best.center=centers[Math.floor(centers.length/2)];
  best.height=Math.max(1,best.bottom-best.top);
 }
 return lines.sort((a,b)=>a.center-b.center).map(l=>l.parts.sort((a,b)=>a.x-b.x).map(p=>p.text).join(' ')).join('\n');
}
async function ocrImages(){
 if(busy)return;const files=[...($('acc-score-files')?.files||[])];if(!files.length){signal(L('importHint'));return}
 if(files.length>15){signal('Massimo 15 immagini per importazione.',true);return}
 busy=true;const usingAI=ocrEngine==='paddle';signal(usingAI?OCRL().starting:'OCR: riconoscimento in corso…');
 try{
  const engine=usingAI?await loadPaddleOCR():await loadOCR();let combined='';
  for(let i=0;i<files.length;i++){
   const file=files[i];if(file.size>12*1024*1024)throw new Error('Immagine troppo grande: max 12 MB');
   signal(`${usingAI?OCRL().reading:'OCR'} ${i+1}/${files.length}…`);
   if(usingAI){const result=await engine.predict(file);combined+='\n'+ocrItemsToText(result?.[0]?.items||[])}
   else {const result=await engine.recognize(file,'eng');combined+='\n'+(result.data?.text||'')}
  }
  const area=$('acc-score-raw');if(area)area.value=[area.value,combined].filter(Boolean).join('\n');
  const matches=parseText(combined);mergeRows(matches);drawRows();
  signal(matches.length?`${OCRL().done} ${matches.length} ${L('games')||'righe'}.`:L('nothing'),!matches.length);
 }catch(e){console.warn('ACC OCR',e);signal(usingAI?OCRL().failed:L('retry'),true)}finally{busy=false}
}
async function saveScores(){
 if(!canWrite()||busy)return;
 const c=getCtx(),db=getClient();if(!rows.length){signal(L('nothing'),true);return}
 const event_type=$('acc-score-type')?.value,event_date=$('acc-score-date')?.value,slot=event_type==='ds'?($('acc-score-slot')?.value||''):'';
 if(!event_date){signal(L('date'),true);return}
 if(event_type==='ds'){
  if(!['A','B'].includes(slot)){signal(DL('mustSlot'),true);return}
  const day=dateUtc(event_date);if(day.getUTCDay()!==5||event_date>trainToday()){signal(DL('friday'),true);return}
 }
 const seen=new Set(),records=[];
 for(const r of rows){const score=String(r.score).replace(/[^\d]/g,'');const rank=String(r.rank).trim();
  if(!r.playerId||!allRoster.some(x=>x.id===r.playerId)||!score||!Number.isSafeInteger(Number(score))||seen.has(r.playerId)||(rank&&!/^\d+$/.test(rank))){signal(L('bad'),true);return}
  seen.add(r.playerId);records.push({alliance_id:c.allianceId,event_type,event_date,slot,player_id:r.playerId,score:Number(score),leaderboard_rank:rank?Number(rank):null,source:($('acc-score-files')?.files?.length?'screenshot_verified':'manual')});
 }
 let newHistory=false,historyExisting=false,rosterData=null,historyOutcome='';
 if(event_type==='ds'){
  const [live,manual]=await Promise.all([
   db.from('acc_ds_battle_records').select('id').eq('alliance_id',c.allianceId).eq('event_friday',event_date).eq('slot',slot).limit(1),
   db.from('acc_ds_manual_history').select('id').eq('alliance_id',c.allianceId).eq('event_friday',event_date).eq('slot',slot).limit(1)
  ]);
  if(live.error||manual.error){signal(live.error?.message||manual.error?.message,true);return}
  historyExisting=!!((live.data?.length||0)+(manual.data?.length||0));
  if(!historyExisting&&$('acc-score-attendance')?.checked){
   historyOutcome=$('acc-score-outcome')?.value||'';
   if(!['victory','defeat'].includes(historyOutcome)){signal(DL('rosterMissing'),true);return}
   try{rosterData=dsRosterFromInputs()}catch(e){signal(e.message,true);return}
   newHistory=true;
  }
 }
 busy=true;signal(L('saving'));
 try{
  const {error}=await db.from('acc_leaderboard_scores').upsert(records,{onConflict:'alliance_id,event_type,event_date,slot,player_id'});
  if(error)throw error;
  if(newHistory){
   const {error:dsError}=await db.rpc('acc_ds_insert_manual_history',{p_alliance_id:c.allianceId,p_event_friday:event_date,p_slot:slot,p_outcome:historyOutcome,p_roster:rosterData});
   if(dsError){signal(DL('historyError')+dsError.message,true);await load();window.ACCDSHistoryView?.open?.();return}
  }
  rows=[];await load();
  signal(event_type==='ds'?(historyExisting?DL('historyExists'):newHistory?DL('historySaved'):DL('scoresOnly')):L('saved'));
  if(event_type==='ds')window.ACCDSHistoryView?.open?.();
 }catch(e){signal(e.message,true)}finally{busy=false}
}
async function saveRules(){if(!canWrite()||busy)return;const next=defRules();for(let i=0;i<7;i++){const dayName=weekday(addDays('2026-11-02',i));next.days[i].method=root.querySelector(`[data-rule-method="${i}"]`)?.value||'manual';next.days[i].secondMethod=root.querySelector(`[data-rule-second-method="${i}"]`)?.value||'';next.days[i].ranks=[...root.querySelectorAll(`[data-rule-rank="${i}"]:checked`)].map(x=>x.value);if(!next.days[i].ranks.length){signal(`${dayName} · ${L('firstFree')}: ${L('rankRequired')}`,true);return}const secondNodes=[...root.querySelectorAll(`[data-rule-second-rank="${i}"]`)];if(secondNodes.length){const r2=secondNodes.filter(x=>x.checked).map(x=>x.value);if(!r2.length){signal(`${dayName} · ${L('secondFree')}: ${L('rankRequired')}`,true);return}next.days[i].secondRanks=r2;}}for(const r of ['R1','R2','R3','R4','R5'])next.cooldowns[r]=Math.max(0,Math.min(365,Number(root.querySelector(`[data-cooldown="${r}"]`)?.value)||0));next.avoidSameWeek=!!$('acc-train-same-week')?.checked;next.skipIneligible=rules.skipIneligible;const draft=ruleDraft,key=rulesKey();busy=true;try{const {error}=await getClient().from('acc_train_rule_sets').upsert({alliance_id:getCtx().allianceId,rules:next,updated_by:getCtx().userId,updated_at:new Date().toISOString()},{onConflict:'alliance_id'});if(error)throw error;if(key!==rulesKey())return;if(draft===ruleDraft)ruleDraft=null;rules=next;render();signal(L('saved'))}catch(e){signal(e.message,true)}finally{busy=false}}
function lastAssigned(playerId,date,slot=1){
 return assignments.filter(a=>a.player_id===playerId&&a.status==='assigned'&&(a.train_date<date||a.train_date===date&&slotOf(a)<slot)).sort((a,b)=>b.train_date.localeCompare(a.train_date)||slotOf(b)-slotOf(a))[0]||null;
}
function eligible(player,date,dayRule,slot=1){
 if(!player||!(dayRule.ranks||[]).includes(player.rank))return false;
 const relevant=a=>a.player_id===player.id&&a.status!=='cancelled'&&(a.train_date!==date||slotOf(a)!==slot);
 if(assignments.some(a=>relevant(a)&&a.train_date===date))return false;
 const prior=lastAssigned(player.id,date,slot),days=prior?Math.round((dateUtc(date)-dateUtc(prior.train_date))/DAY):Infinity;
 if(days<(Number(rules.cooldowns?.[player.rank])||0))return false;
 if(rules.avoidSameWeek&&assignments.some(a=>relevant(a)&&weekStart(a.train_date)===weekStart(date)))return false;
 return true;
}
async function saveTrain(date,slot=1){
 if(!canWrite()||busy||!validDate(date)||![1,2].includes(slot))return;
 const c=getCtx(),key=slotKey(date,slot),departureTag=`${prettyDate(date)} · ${labelSlot(slot)}`;
 const player_id=root.querySelector(`[data-player="${key}"]`)?.value||null;
 const criterion=root.querySelector(`[data-criterion="${key}"]`)?.value||'manual',status='assigned';
 const old=recordAt(date,slot),player=findPlayer(player_id);
 if(!player&&(!old||old.player_id!==player_id||!player_id)){signal(L('choose'),true);return}
 if(player&&!eligible(player,date,ruleFor(date,slot),slot)&&!confirm(`${departureTag}\n${L('manualException')}`))return;
 if(old?.player_id&&old.player_id!==player_id&&!confirm(`${departureTag}\n${L('replaceConfirm')}`))return;
 const payload={alliance_id:c.allianceId,train_date:date,player_id,criterion,status,rank_snapshot:(old?.player_id===player_id?old.rank_snapshot:null)||player?.rank||null,rules_snapshot:old?.rules_snapshot||rules,updated_by:c.userId,updated_at:new Date().toISOString()};
 busy=true;
 try{
  const table=getClient().from(tableFor(slot));
  let res;
  if(old?.updated_at){
   res=await table.update(payload).eq('alliance_id',c.allianceId).eq('train_date',date).eq('updated_at',old.updated_at).select('train_date');
  }else if(old){
   res=await table.update(payload).eq('alliance_id',c.allianceId).eq('train_date',date).is('updated_at',null).select('train_date');
  }else{
   res=await table.insert(payload).select('train_date');
  }
  if(getCtx().allianceId!==c.allianceId)return;
  const conflict=(!old&&res.error?.code==='23505')||(!!old&&!res.error&&(!Array.isArray(res.data)||!res.data.length));
  if(conflict){
   pendingEdits.delete(key);await load();
   if(getCtx().allianceId!==c.allianceId)return;
   signal(`${departureTag} · ${L('conflict')}`,true);
   return;
  }
  if(res.error)throw res.error;
  pendingEdits.delete(key);await load();
  if(getCtx().allianceId!==c.allianceId)return;
  signal(`${departureTag} · ${L('saved')}`);
 }catch(e){if(getCtx().allianceId===c.allianceId)signal(e.message,true)}finally{busy=false}
}
async function removeTrain(date,slot=1){
 const old=recordAt(date,slot);
 if(!canWrite()||busy||!validDate(date)||!old)return;
 const c=getCtx(),key=slotKey(date,slot),departureTag=`${prettyDate(date)} · ${labelSlot(slot)}`;
 if(!confirm(`${departureTag}\n${L('removeConfirm')}`))return;
 busy=true;
 try{
  const query=getClient().from(tableFor(slot)).delete().eq('alliance_id',c.allianceId).eq('train_date',date);
  const versioned=old.updated_at==null?query.is('updated_at',null):query.eq('updated_at',old.updated_at);
  const {data,error}=await versioned.select('train_date');
  if(error)throw error;
  if(getCtx().allianceId!==c.allianceId)return;
  if(!data?.length){
   await load();
   if(getCtx().allianceId===c.allianceId)signal(`${departureTag} · ${L('conflict')}`,true);
   return;
  }
  pendingEdits.delete(key);await load();signal(`${departureTag} · ${L('saved')}`);
 }catch(e){signal(e.message,true)}finally{busy=false}
}
let lastWriteAccess=false;
function refreshAccess(){
 const editable=canWrite();
 if(editable===lastWriteAccess)return;
 lastWriteAccess=editable;
 if(!editable){ruleDraft=null;pendingEdits.clear();rankingImportOpen=false;rows=[];}
 if(root?.id==='acc-ranking-root'){signal('');render()}
 if(root?.id==='acc-train-root'&&rules){signal('');render()}
}
function init(options){getCtx=options.context;lastWriteAccess=canWrite();getClient=options.client;shell();}
// Home reads only the two saved departures for the current server day.
async function todayNotice(){
 const {allianceId,userId,rank}=getCtx(),db=getClient(),day=trainToday();
 if(!db||!userId||!allianceId)return null;
 const officer=['R4','R5'].includes(rank);
 const results=await Promise.all([firstTable,secondTable].map(table=>
  db.from(table).select('player_id,status').eq('alliance_id',allianceId).eq('train_date',day).maybeSingle()
 ));
 const mine=[],missing=[];
 const drivers=results.map(({data,error},i)=>{
  if(error)return null;
  if(!data?.player_id||data.status==='cancelled'){
   if(officer)missing.push(i+1);
   return null;
  }
  return data.status==='assigned'?data.player_id:null;
 });
 if(drivers.some(Boolean)){
  const {data,error}=await db.from('alliance_members').select('id').eq('alliance_id',allianceId)
   .eq('acc_user_id',userId).is('archived_at',null).maybeSingle();
  if(!error&&data?.id)drivers.forEach((id,i)=>{if(id===data.id)mine.push(i+1)});
 }
 return mine.length||missing.length?{mine,missing}:null;
}
function open(today=false){if(today===true){tab="plan";selectedWeek=weekStart(trainToday())}refreshAccess();const c=getCtx();if(!c.allianceId)return;const r=$('acc-train-root');if(r&&root!==r){root=r;tab='plan';shell()}selectedWeek=selectedWeek||weekStart(trainToday());load()}
function openRankings(){refreshAccess();resetRankingPages();const c=getCtx();if(!c.allianceId)return;const r=$('acc-ranking-root');if(r){
 const previous=root;
 root=r;tab='ranking';shell();load();
 // The next open rebuilds the plan from pendingEdits and fresh data. Release
 // hidden driver lists after navigation, unless the user has already returned.
 if(previous?.id==='acc-train-root'){
  const release=()=>{if(root!==previous)previous.replaceChildren()};
  if(window.requestIdleCallback)window.requestIdleCallback(release,{timeout:500});
  else setTimeout(release,0);
 }
}}
// Keep select values synchronized after rerenders (including date changes).
const originalRender=render;render=function(){originalRender();if(tab==='plan')hydratePlan();if(tab==='rules'){hydrateRules();restoreRules();}if(tab==='archive'){const input=$('acc-train-history-search');if(input)input.addEventListener('input',()=>{archiveLimit=8;updateArchive()})}if(tab==='ranking'){updateDsImportVisibility();const file=$('acc-score-files');if(file)file.addEventListener('change',()=>{const host=$('acc-score-previews');host.replaceChildren();for(const f of [...file.files].slice(0,15)){const figure=document.createElement('figure'),img=document.createElement('img');img.src=URL.createObjectURL(f);img.alt=f.name;img.onload=()=>URL.revokeObjectURL(img.src);const cap=document.createElement('figcaption');cap.textContent=f.name;figure.append(img,cap);host.append(figure)}})}};
window.ACCTrains={init,open,openRankings,translate,refreshAccess,todayNotice,trainToday,reset(){loadId++;archiveCache=null;ruleDraft=null;rankingSearch='';rankingImportOpen=false;archiveLimit=8;resetRankingPages();roster=[];allRoster=[];aliasesByPlayer=new Map();rules=null;assignments=[];scores=[];rows=[];selectedWeek=null;pendingEdits.clear();tab='plan';if(root)root.innerHTML='';root=null},test:{weekStart,eligible,parseText,ruleFor}};
})();
