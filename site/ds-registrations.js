/* Alliance Command Center — DS registration (game/server clock, weekly schedule snapshot).
   Backend v0.2.1 schema installed on acc-test only. All browser times are presentation only;
   SQL guard is authoritative for cutoff and permission checks. */
(function (root) {
'use strict';
const DEFAULT_OFFSET=-120;
const FIXED_DS_SCHEDULE=Object.freeze({server_utc_offset_minutes:-120,slot_a_time:"09:00:00",slot_b_time:"18:00:00"}); // Last War usual fixed UTC-02:00, not Europe/Rome.
const CHOICES=['a','b','none'];
const MS_DAY=86400000;
const teamListTitle={it:'Iscritti',en:'Registrations',fr:'Inscrits',es:'Inscritos',de:'Anmeldungen'};
const i18n={
 it:{slotA:'Team A',slotB:'Team B',server:'Ora server',local:'Ora locale',needSchedule:'Gli ufficiali R4/R5 devono configurare gli orari di questa settimana prima delle iscrizioni.',configTitle:'Orari DS della settimana',configHint:'Inserisci gli orari mostrati nell’evento Last War. Il server utilizza normalmente UTC−02:00 fisso; modifica il fuso soltanto se quello del tuo server è diverso.',offset:'Fuso del server',slotATime:'Fascia A (server)',slotBTime:'Fascia B (server)',saveSchedule:'Salva orari',scheduleSaved:'Orari della settimana salvati.',scheduleLocked:'Orari bloccati: ci sono già iscrizioni o la settimana è chiusa.',missingSchedule:'Orari non configurati',configure:'Imposta orari',serverNumber:'Server',scheduleError:'Errore orari DS: ',closing:'Iscrizioni: lunedì 00:00 → giovedì 00:00 ora server',heading:'Disponibilità',intro:'Indica la disponibilità per il venerdì. Le iscrizioni non assegnano automaticamente un posto in formazione.',current:'Questa settimana',only12:'Solo prima fascia',only21:'Solo seconda fascia',both:'Entrambe',none:'Nessuna',unanswered:'Non ha risposto',answered:'Ha risposto',all:'Tutti',search:'Cerca giocatore',filter:'Filtra',copy:'Copia riepilogo',refresh:'Aggiorna',hint:'R4/R5 possono inserire tutti i giocatori. Gli altri possono rispondere solo per il proprio profilo collegato ad ACC.',open:'Iscrizioni aperte',closed:'Iscrizioni chiuse',finalized:'Formazioni definitive',notYet:'Iscrizioni non ancora aperte',empty:'Non ci sono giocatori nell’elenco Membri. Aggiungili prima delle iscrizioni.',loading:'Caricamento disponibilità…',noDb:'Il database Iscrizioni DS non è ancora disponibile. Richiede la migrazione di test.',fail:'Errore nel caricamento delle iscrizioni: ',saved:'Disponibilità salvata.',denied:'Solo gli ufficiali R4/R5 possono modificare questa risposta.',readonly:'Periodo in sola lettura. Nessuna modifica dopo la scadenza.',saving:'Salvataggio…',save:'Salva',choose:'Seleziona…',clock:'Chiusura giovedì alle 00:00 (ora server)',noReply:'Non ha risposto',statusText:'Risposta',copyOk:'Riepilogo copiato.',copyFail:'Copia non disponibile; seleziona il testo.',linkRequired:'Per iscriverti da solo, devi essere associato al tuo giocatore nell’elenco Membri.',future:'La settimana selezionata non è ancora aperta.',missing:'Nessuna risposta registrata.',scheduleConflict:'Orari aggiornati da un altro ufficiale. Premi Aggiorna e ricontrolla prima di salvare.',conflict:'La disponibilità è stata modificata da un altro ufficiale. Aggiorna la lista.',unofficial:'Orari DS da configurare per questa settimana',counterHint:'Nota: A e B includono chi ha scelto Entrambe. Un giocatore può essere assegnato a una sola formazione.'},
 en:{slotA:'Team A',slotB:'Team B',server:'Server time',local:'Your time',needSchedule:'R4/R5 officers must set this week’s DS times before registrations.',configTitle:'Weekly DS times',configHint:'Enter the times shown in Last War. The game server generally uses fixed UTC−02:00; change the offset only if your server shows a different time.',offset:'Server offset',slotATime:'Slot A (server)',slotBTime:'Slot B (server)',saveSchedule:'Save times',scheduleSaved:'Weekly times saved.',scheduleLocked:'Times locked: registrations already exist or the week is closed.',missingSchedule:'Times not configured',configure:'Set times',serverNumber:'Server',scheduleError:'DS schedule error: ',closing:'Registration: Monday 00:00 → Thursday 00:00 server time',heading:'Availability',intro:'Declare Friday availability. Registration does not automatically place you in a lineup.',current:'Current week',only12:'First slot only',only21:'Second slot only',both:'Both',none:'Neither',unanswered:'No reply',answered:'Replied',all:'All',search:'Search players',filter:'Filter',copy:'Copy summary',refresh:'Refresh',hint:'R4/R5 may register any player. Others may respond only for their linked ACC player.',open:'Registration open',closed:'Registration closed',finalized:'Lineups finalized',notYet:'Registration not yet open',empty:'No players in the Members list. Add players before registering.',loading:'Loading availability…',noDb:'The DS registration database is not available yet. A test migration is required.',fail:'Registration loading error: ',saved:'Availability saved.',denied:'Only R4/R5 officers can edit this response.',readonly:'Read-only period. No edits after the cutoff.',saving:'Saving…',save:'Save',choose:'Choose…',clock:'Closes Thursday 00:00 (server time)',noReply:'No reply',statusText:'Response',copyOk:'Summary copied.',copyFail:'Copy unavailable; select the text.',linkRequired:'To register yourself, your ACC account must be linked to your Last War player.',future:'Selected week is not open yet.',missing:'No responses saved.',scheduleConflict:'Another officer changed the times. Refresh and review before saving.',conflict:'Another officer updated this response. Refresh the list.',unofficial:'DS times are set per week',counterHint:'Note: A and B include players who chose Both. Each player can be assigned to only one lineup.'},
 fr:{slotA:'Team A',slotB:'Team B',server:'Heure serveur',local:'Heure locale',needSchedule:'Les R4/R5 doivent définir les horaires de cette semaine avant les inscriptions.',configTitle:'Horaires DS de la semaine',configHint:'Saisissez les heures indiquées dans Last War. UTC−02:00 fixe par défaut, modifiable si nécessaire.',offset:'Fuseau du serveur',slotATime:'Créneau A (serveur)',slotBTime:'Créneau B (serveur)',saveSchedule:'Enregistrer',scheduleSaved:'Horaires enregistrés.',scheduleLocked:'Horaires verrouillés : inscriptions présentes ou semaine fermée.',missingSchedule:'Horaires à configurer',configure:'Définir les horaires',serverNumber:'Serveur',scheduleError:'Erreur des horaires : ',closing:'Inscriptions : lundi 00 h → jeudi 00 h, heure serveur',heading:'Disponibilités',intro:'Indiquez vos disponibilités pour vendredi. Cela ne garantit pas une place dans l’équipe.',current:'Cette semaine',only12:'Première plage uniquement',only21:'Deuxième plage uniquement',both:'Les deux',none:'Aucune',unanswered:'Sans réponse',answered:'A répondu',all:'Tous',search:'Rechercher un joueur',filter:'Filtrer',copy:'Copier le résumé',refresh:'Actualiser',hint:'Les R4/R5 inscrivent tous les joueurs. Les autres répondent uniquement pour leur joueur ACC associé.',open:'Inscriptions ouvertes',closed:'Inscriptions fermées',finalized:'Formations définitives',notYet:'Inscriptions pas encore ouvertes',empty:'Aucun joueur dans Membres. Ajoutez-les avant les inscriptions.',loading:'Chargement…',noDb:'Base des inscriptions DS indisponible. Migration de test requise.',fail:'Erreur de chargement : ',saved:'Disponibilité enregistrée.',denied:'Seuls R4/R5 peuvent modifier cette réponse.',readonly:'Période en lecture seule après la clôture.',saving:'Enregistrement…',save:'Enregistrer',choose:'Choisir…',clock:'Clôture jeudi à 00 h (heure serveur)',noReply:'Sans réponse',statusText:'Réponse',copyOk:'Résumé copié.',copyFail:'Copie impossible.',linkRequired:'Associez votre compte ACC au joueur Last War pour répondre.',future:'Cette semaine n’est pas encore ouverte.',missing:'Aucune réponse.',scheduleConflict:'Un autre officier a changé les horaires. Actualisez et vérifiez avant d’enregistrer.',conflict:'Réponse modifiée. Actualisez.',unofficial:'Heures DS définies par semaine',counterHint:'Remarque : A et B incluent les joueurs ayant choisi Les deux. Un joueur ne peut être affecté qu’à une seule formation.'},
 es:{slotA:'Team A',slotB:'Team B',server:'Hora servidor',local:'Hora local',needSchedule:'R4/R5 deben configurar los horarios de esta semana antes de las inscripciones.',configTitle:'Horarios DS de la semana',configHint:'Introduce las horas de Last War. UTC−02:00 fijo por defecto, editable si el servidor es distinto.',offset:'Zona horaria del servidor',slotATime:'Horario A (servidor)',slotBTime:'Horario B (servidor)',saveSchedule:'Guardar horarios',scheduleSaved:'Horarios guardados.',scheduleLocked:'Horarios bloqueados: hay inscripciones o la semana cerró.',missingSchedule:'Horarios sin configurar',configure:'Configurar horarios',serverNumber:'Servidor',scheduleError:'Error de horarios DS: ',closing:'Inscripciones: lunes 00:00 → jueves 00:00 hora servidor',heading:'Disponibilidad',intro:'Indica tu disponibilidad para el viernes. No garantiza plaza en la alineación.',current:'Esta semana',only12:'Solo primera franja',only21:'Solo segunda franja',both:'Ambos',none:'Ninguno',unanswered:'Sin responder',answered:'Respondió',all:'Todos',search:'Buscar jugador',filter:'Filtrar',copy:'Copiar resumen',refresh:'Actualizar',hint:'R4/R5 pueden inscribir a todos. Los demás solo a su jugador vinculado con ACC.',open:'Inscripciones abiertas',closed:'Inscripciones cerradas',finalized:'Formaciones definitivas',notYet:'Inscripciones aún no abiertas',empty:'No hay jugadores en Miembros. Añádelos primero.',loading:'Cargando…',noDb:'La base de inscripciones DS aún no está disponible. Se requiere la migración de prueba.',fail:'Error de carga: ',saved:'Disponibilidad guardada.',denied:'Solo R4/R5 pueden cambiar esta respuesta.',readonly:'Período de solo lectura tras el cierre.',saving:'Guardando…',save:'Guardar',choose:'Elegir…',clock:'Cierre jueves 00:00 (hora servidor)',noReply:'Sin responder',statusText:'Respuesta',copyOk:'Resumen copiado.',copyFail:'No se pudo copiar.',linkRequired:'Vincula tu cuenta ACC al jugador Last War para responder.',future:'Esta semana todavía no está abierta.',missing:'Sin respuestas.',scheduleConflict:'Otro oficial cambió los horarios. Actualiza y revísalos antes de guardar.',conflict:'Otro oficial cambió la respuesta. Actualiza.',unofficial:'Horarios DS configurados por semana',counterHint:'Nota: A y B incluyen a quienes eligieron Ambos. Cada jugador puede asignarse a una sola formación.'},
 de:{slotA:'Team A',slotB:'Team B',server:'Serverzeit',local:'Ortszeit',needSchedule:'R4/R5 müssen die DS-Zeiten dieser Woche vor der Anmeldung festlegen.',configTitle:'Wöchentliche DS-Zeiten',configHint:'Zeiten aus Last War eintragen. Standard UTC−02:00 fest; bei abweichender Serverzeit ändern.',offset:'Server-Zeitzone',slotATime:'Zeit A (Server)',slotBTime:'Zeit B (Server)',saveSchedule:'Zeiten speichern',scheduleSaved:'Zeiten gespeichert.',scheduleLocked:'Zeiten gesperrt: Anmeldungen vorhanden oder Woche geschlossen.',missingSchedule:'Zeiten nicht konfiguriert',configure:'Zeiten einstellen',serverNumber:'Server',scheduleError:'DS-Zeitfehler: ',closing:'Anmeldung: Montag 00:00 → Donnerstag 00:00 Serverzeit',heading:'Verfügbarkeit',intro:'Verfügbarkeit für Freitag angeben. Eine Anmeldung garantiert keinen Platz.',current:'Diese Woche',only12:'Nur erstes Zeitfenster',only21:'Nur zweites Zeitfenster',both:'Beide',none:'Keine',unanswered:'Keine Antwort',answered:'Geantwortet',all:'Alle',search:'Spieler suchen',filter:'Filtern',copy:'Übersicht kopieren',refresh:'Aktualisieren',hint:'R4/R5 melden alle Spieler an. Andere nur ihren verknüpften ACC-Spieler.',open:'Anmeldung offen',closed:'Anmeldung geschlossen',finalized:'Aufstellungen abgeschlossen',notYet:'Anmeldung noch nicht geöffnet',empty:'Keine Spieler in Mitglieder. Bitte zuerst hinzufügen.',loading:'Lädt…',noDb:'DS-Anmeldedatenbank fehlt noch. Testmigration erforderlich.',fail:'Fehler beim Laden: ',saved:'Verfügbarkeit gespeichert.',denied:'Nur R4/R5 dürfen diese Antwort ändern.',readonly:'Nach Anmeldeschluss nur lesbar.',saving:'Speichert…',save:'Speichern',choose:'Auswählen…',clock:'Schließt Donnerstag 00:00 (Serverzeit)',noReply:'Keine Antwort',statusText:'Antwort',copyOk:'Übersicht kopiert.',copyFail:'Kopieren nicht möglich.',linkRequired:'Bitte ACC-Konto mit deinem Last-War-Spieler verknüpfen.',future:'Diese Woche ist noch nicht offen.',missing:'Keine Antworten.',scheduleConflict:'Ein anderer Offizier hat die Zeiten geändert. Bitte aktualisieren und prüfen.',conflict:'Antwort wurde geändert. Bitte aktualisieren.',unofficial:'DS Zeiten werden pro Woche festgelegt',counterHint:'Hinweis: A und B enthalten auch Spieler mit Beide. Jeder Spieler darf nur einer Aufstellung zugeordnet werden.'}
};

function addDays(iso,days){const t=Date.parse(iso+'T12:00:00Z');if(!Number.isFinite(t))throw Error('Invalid ISO date');return new Date(t+days*MS_DAY).toISOString().slice(0,10)}
function weekday(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}
function fridayFor(iso){return addDays(iso,(5-weekday(iso)+7)%7)}
function serverParts(at,offset=DEFAULT_OFFSET){if(!Number.isInteger(offset)||offset<-720||offset>840||offset%15)throw Error('Invalid server offset');return new Date(new Date(at).getTime()+offset*60000).toISOString().slice(0,16)}
function windowFor(eventFriday,at=new Date(),offset=DEFAULT_OFFSET){if(weekday(eventFriday)!==5)throw Error('Not Friday');const server=serverParts(at,offset),open=addDays(eventFriday,-4)+'T00:00',close=addDays(eventFriday,-1)+'T00:00';return server<open?'future':server>=close?'closed':'open'}
function utcOffset(offset){const sign=offset<0?'−':'+';const m=Math.abs(offset);return `UTC${sign}${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`}
function normalizeTime(v){const m=String(v||'').match(/^(\d\d):(\d\d)(?::00)?$/);if(!m||+m[1]>23||+m[2]>59)throw Error('Invalid HH:MM');return `${m[1]}:${m[2]}`}
function localSlot(eventFriday,hhmm,offset,lang='it',zone){if(!hhmm)return null;if(zone&&root.ACCTimezones?.valid(zone))return root.ACCTimezones.convert(eventFriday,hhmm,offset,zone,lang);const t=Date.parse(`${eventFriday}T${normalizeTime(hhmm)}:00Z`)-offset*60000;const date=new Date(t);return new Intl.DateTimeFormat(lang,{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(date)}
function canEdit(player,ctx,state){return state==='open'&&!!player&&!!ctx?.allianceId&&(isOfficer(ctx)||Boolean(ctx.userId&&player.acc_user_id===ctx.userId))}
function counts(players,answers){const c={a:0,b:0,both:0,none:0,unanswered:0};for(const p of players){const v=answers.get(p.id)?.availability;if(!CHOICES.includes(v)){c.unanswered++;continue}if(v==='both'){c.both++;c.a++;c.b++}else c[v]++}return c}
const $=id=>document.getElementById(id);
let liveChannel=null,liveRefreshTimer=null,livePollTimer=null;
let getContext=()=>({}),getClient=()=>null,players=[],answers=new Map(),friday=null,request=0,busy=new Set(),ready=false,nowSource=()=>new Date(),schemaError=false,locked=false,schedule=null,saveBusy=false;
const tr=key=>(i18n[getContext()?.lang]||i18n.it)[key]||i18n.it[key]||key;
function isOfficer(ctx){return (ctx?.role==='owner'&&ctx?.rank==='R5')||(ctx?.role==='manager'&&ctx?.rank==='R4')}
function offsetForWeek(){return schedule?Number(schedule.server_utc_offset_minutes):DEFAULT_OFFSET}
function currentFriday(){return fridayFor(serverParts(nowSource(),offsetForWeek()).slice(0,10))}
function stateForWeek(){return locked?'closed':windowFor(friday,nowSource(),offsetForWeek())}
// Keep server diagnostics out of user-facing status text. Translate known errors locally.
const dsErrorMessages={
 it:{generic:'Operazione non riuscita. Riprova.',permission:'Non hai i permessi per questa operazione.',session:'Sessione scaduta. Accedi nuovamente.',invalidTime:'Orari del server non validi. Controlla le due fasce e il fuso.'},
 en:{generic:'Operation failed. Please try again.',permission:'You do not have permission for this action.',session:'Session expired. Sign in again.',invalidTime:'Invalid server times. Check both slots and the time zone.'},
 fr:{generic:'Opération échouée. Réessayez.',permission:'Vous n’avez pas les droits nécessaires.',session:'Session expirée. Reconnectez-vous.',invalidTime:'Horaires du serveur invalides. Vérifiez les créneaux et le fuseau.'},
 es:{generic:'La operación ha fallado. Inténtalo de nuevo.',permission:'No tienes permiso para esta acción.',session:'Sesión caducada. Inicia sesión de nuevo.',invalidTime:'Horarios del servidor no válidos. Comprueba las franjas y la zona horaria.'},
 de:{generic:'Vorgang fehlgeschlagen. Bitte erneut versuchen.',permission:'Du hast keine Berechtigung für diese Aktion.',session:'Sitzung abgelaufen. Bitte erneut anmelden.',invalidTime:'Ungültige Serverzeiten. Prüfe beide Zeitfenster und die Zeitzone.'}
};
function dsError(error){
 console.warn('[ACC DS registrations]',error);
 const lang=getContext()?.lang||'it';
 const dict=dsErrorMessages[lang]||dsErrorMessages.it;
 const code=String(error?.code||'');
 if(code==='42501'||code==='PGRST301')return code==='PGRST301'?dict.session:dict.permission;
 return dict.generic;
}
function setMessage(msg,error=false){const el=$('ds-reg-status');if(el){el.textContent=msg;el.classList.toggle('error',error)}}
function formatDay(f){return new Intl.DateTimeFormat(getContext()?.lang||'it',{weekday:'long',day:'2-digit',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(f+'T12:00:00Z'))}
function slotLabel(code){const tag=code==='a'?'slotA':'slotB',time=schedule?.['slot_'+code+'_time'];return `${tr(tag)}${time?' · '+normalizeTime(time):''}`}
function localTeamTime(code,day=friday,times=schedule){
 if(!times)return '—';
 const {lang='it',timeZone}=getContext();
 const zone=timeZone&&root.ACCTimezones?.valid(timeZone)?timeZone:undefined;
 const time=normalizeTime(times['slot_'+code+'_time']);
 const instant=new Date(Date.parse(day+'T'+time+':00Z')-times.server_utc_offset_minutes*60000);
 const clock=new Intl.DateTimeFormat(lang,{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(instant);
 const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(instant);
 if(localDay===day)return clock;
 const date=new Intl.DateTimeFormat(lang,{timeZone:zone,weekday:'short',day:'numeric',month:'short'}).format(instant);
 return clock+'\n'+date;
}
// Resolve a personal signup independently of the DS editor and its live state.
async function homeSignup(day){
 const {allianceId,userId}=getContext(),db=getClient();
 if(!db||!userId||!allianceId)return null;
 const member=await db.from('alliance_members').select('id').eq('alliance_id',allianceId)
  .eq('acc_user_id',userId).is('archived_at',null).maybeSingle();
 if(member.error)throw member.error;
 if(!member.data?.id)return null;
 const [registration,lock]=await Promise.all([
  db.from('acc_ds_registrations').select('availability').eq('alliance_id',allianceId)
   .eq('event_friday',day).eq('player_id',member.data.id).maybeSingle(),
  db.from('acc_ds_week_locks').select('locked_at').eq('alliance_id',allianceId).eq('event_friday',day).maybeSingle()
 ]);
 if(registration.error||lock.error)throw registration.error||lock.error;
 const side=registration.data?.availability;
 if(side!=='a'&&side!=='b')return {locked:!!lock.data};
 const server=normalizeTime(FIXED_DS_SCHEDULE['slot_'+side+'_time']);
 const local=localTeamTime(side,day,FIXED_DS_SCHEDULE).replace('\n',' · ');
 return {locked:!!lock.data,heading:myT('title'),team:tr(side==='a'?'slotA':'slotB'),
  server:tr('server')+': '+server,local:tr('local')+': '+local};
}
function slotDetail(code){if(!schedule)return tr('missingSchedule');const time=normalizeTime(schedule['slot_'+code+'_time']);return `${time} ${tr('server')} (${utcOffset(offsetForWeek())}) · ${tr('local')}: ${localSlot(friday,time,offsetForWeek(),getContext()?.lang||'it',getContext()?.timeZone)}`}
function renderSchedule(){const ctx=getContext(),el=$('ds-schedule-editor');if(!el)return;
  $('ds-schedule-heading').textContent=tr('configTitle');$('ds-schedule-hint').textContent=tr('configHint');
  $('ds-label-server-offset').textContent=tr('offset');$('ds-label-slot-a').textContent=tr('slotATime');$('ds-label-slot-b').textContent=tr('slotBTime');$('ds-save-schedule').textContent=tr('saveSchedule');
  const mayEdit=ready&&isOfficer(ctx)&&!locked&&stateForWeek()!=='closed'&&!answers.size;
  el.classList.add('hidden'); // Global server times are fixed; editor retained for compatibility only.
  for(const id of ['ds-server-offset','ds-slot-a','ds-slot-b','ds-save-schedule'])$(id).disabled=!mayEdit||saveBusy;
  // Avoid clearing pending officer edits on minor UI re-renders.
  if(!el.contains(document.activeElement)){
    $('ds-server-offset').value=String(offsetForWeek());
    $('ds-slot-a').value=schedule?.slot_a_time?normalizeTime(schedule.slot_a_time):'';
    $('ds-slot-b').value=schedule?.slot_b_time?normalizeTime(schedule.slot_b_time):'';
  }
  $('ds-schedule-note').textContent=schedule?'':tr('needSchedule');
  $('ds-schedule-note').classList.toggle('error',!schedule);
}
let renderedTeamListsKey=null;
function renderTeamLists(ctx){
  const key=JSON.stringify([ctx?.lang,players.map(p=>[p.id,p.game_name,answers.get(p.id)?.availability]).filter(row=>row[2]==='a'||row[2]==='b')]);
  if(key===renderedTeamListsKey)return;renderedTeamListsKey=key;
  const container=$('ds-team-lists');if(!container)return;
  container.replaceChildren();
  for(const team of ['a','b']){
    const section=document.createElement('section');section.className='ds-team-list';
    const title=document.createElement('h4');title.textContent=`${teamListTitle[ctx?.lang]||teamListTitle.it} · ${tr(team==='a'?'slotA':'slotB')}`;
    section.append(title);
    const members=players.filter(p=>answers.get(p.id)?.availability===team);
    const list=document.createElement('div');list.className='ds-team-names';
    if(members.length){for(const player of members){const el=document.createElement('span');el.className='ds-team-name';el.textContent=player.game_name;list.append(el)}}
    else{const empty=document.createElement('span');empty.className='muted small';empty.textContent=tr('missing');list.append(empty)}
    section.append(list);container.append(section);
  }
}
const personalCopy={
 it:{opening:'Le iscrizioni aprono lunedì alle 00:00 (ora server).',title:'La mia iscrizione',tip:'Scegli Team A o Team B. Puoi cambiare o annullare fino al reset del giovedì (ora server).',unlinked:'Account non collegato a un giocatore attivo nell’elenco Membri. Collega il profilo per usare l’iscrizione rapida.',unlinkedOfficer:'Come R4/R5 puoi comunque iscrivere i membri dalla lista qui sotto.',unlinkedBadge:'Non collegato',closed:'Iscrizioni chiuse: scadenza al reset del giovedì.',not:'Non iscritto',cancel:'Annulla iscrizione',save:'Iscriviti',change:'Passa a',none:'Nessuna registrazione',confirm:'Confermi la modifica della tua iscrizione?'},
 en:{opening:'Registration opens on Monday at 00:00 server time.',title:'My registration',tip:'Choose Team A or Team B. You can switch or cancel until Thursday server reset.',unlinked:'Your ACC account is not linked to an active player in Members. Link your profile to use quick registration.',unlinkedOfficer:'As R4/R5, you can still register alliance members from the list below.',unlinkedBadge:'Not linked',closed:'Registration closed at Thursday server reset.',not:'Not registered',cancel:'Cancel registration',save:'Register for',change:'Switch to',none:'No registration',confirm:'Confirm registration change?'},
 fr:{opening:'Ouverture des inscriptions lundi à 00 h 00 (heure du serveur).',title:'Mon inscription',tip:'Choisissez Team A ou B. Modification ou annulation jusqu’au reset de jeudi.',unlinked:'Votre compte ACC n’est relié à aucun joueur actif dans Membres. Reliez votre profil pour l’inscription rapide.',unlinkedOfficer:'En tant que R4/R5, vous pouvez tout de même inscrire les membres dans la liste ci-dessous.',unlinkedBadge:'Non relié',closed:'Inscriptions closes au reset de jeudi.',not:'Non inscrit',cancel:'Annuler',save:'S’inscrire à',change:'Passer à',none:'Aucune inscription',confirm:'Confirmer la modification ?'},
 es:{opening:'Las inscripciones se abren el lunes a las 00:00 (hora del servidor).',title:'Mi inscripción',tip:'Elige Team A o B. Puedes cambiar o cancelar hasta el reinicio del jueves.',unlinked:'Tu cuenta ACC no está vinculada a ningún jugador activo en Miembros. Vincula tu perfil para usar el registro rápido.',unlinkedOfficer:'Como R4/R5, igualmente puedes inscribir a los miembros en la lista de abajo.',unlinkedBadge:'Sin vincular',closed:'Inscripción cerrada al reinicio del jueves.',not:'Sin inscripción',cancel:'Cancelar',save:'Inscribirse en',change:'Cambiar a',none:'Sin inscripción',confirm:'¿Confirmar el cambio?'},
 de:{opening:'Anmeldung ab Montag um 00:00 Uhr (Serverzeit).',title:'Meine Anmeldung',tip:'Wähle Team A oder B. Wechsel oder Stornierung bis Donnerstag zum Server-Reset.',unlinked:'Dein ACC-Konto ist keinem aktiven Spieler unter Mitglieder zugeordnet. Verknüpfe dein Profil für die Schnellanmeldung.',unlinkedOfficer:'Als R4/R5 kannst du Mitglieder trotzdem in der Liste unten anmelden.',unlinkedBadge:'Nicht verknüpft',closed:'Anmeldung ab Donnerstag-Reset geschlossen.',not:'Nicht angemeldet',cancel:'Abmelden',save:'Anmelden für',change:'Wechseln zu',none:'Keine Anmeldung',confirm:'Änderung bestätigen?'}
};
function myT(k){const lang=(getContext()?.lang||'it').slice(0,2);return (personalCopy[lang]||personalCopy.it)[k]}
let renderedPersonalKey=null;
function renderMyRegistration(ctx,state){
 const panel=$('ds-my-registration'),bar=$('ds-my-reg-buttons');if(!panel||!bar)return;
 const player=players.find(p=>p.acc_user_id&&p.acc_user_id===ctx.userId);
 const recorded=player?answers.get(player.id)?.availability:null;
 const selected=recorded==='a'||recorded==='b'?recorded:'none';
 const officer=isOfficer(ctx);
 // Avoid tearing down and recreating the button row on unchanged realtime polls.
 const personalKey=JSON.stringify([friday,ctx?.timeZone,offsetForWeek(),ctx?.lang,ctx?.userId,player?.id,officer,selected,state,ready,schemaError,locked,!!schedule,normalizeTime(schedule?.slot_a_time||'00:00'),normalizeTime(schedule?.slot_b_time||'00:00'),busy.has(player?.id)]);
 if(personalKey===renderedPersonalKey)return;renderedPersonalKey=personalKey;
 $('ds-my-reg-title').textContent=myT('title');
 $('ds-my-reg-current').textContent=!player&&ready&&!schemaError?myT('unlinkedBadge'):selected==='none'?myT('not'):'TEAM '+selected.toUpperCase();
 bar.replaceChildren();const available=!!player&&ready&&!schemaError&&!!schedule&&!locked&&state==='open';
 const hint=$('ds-my-reg-hint');
 hint.hidden=!available;
 hint.textContent=available?(ctx.lang==='it'?'Modificabile fino al reset del giovedì (ora server).':myT('tip')):'';
 const showButtons=!!player||!ready||schemaError;
 bar.classList.toggle('hidden',!showButtons);
 if(showButtons){
  for(const side of ['a','b']){
   const b=document.createElement('button');b.type='button';b.className='ds-big-team'+(selected===side?' selected':'');b.setAttribute('aria-pressed',String(selected===side));
   const heading=document.createElement('strong');heading.textContent='TEAM '+side.toUpperCase();
   const when=document.createElement('small');when.textContent=`${tr('server')}: ${normalizeTime(schedule?.['slot_'+side+'_time']||'00:00')}
${tr('local')}: ${localTeamTime(side)}`;b.append(heading,when);b.disabled=!available||busy.has(player?.id)||side===selected;
   b.onclick=()=>{if(!available||!window.confirm(myT('confirm')))return;store(player,side,b)};bar.append(b);
  }
  const cancel=document.createElement('button');cancel.type='button';cancel.className='secondary ds-cancel-registration';cancel.textContent=myT('cancel');cancel.disabled=!available||selected==='none'||busy.has(player?.id);
  cancel.onclick=()=>{if(!available||!window.confirm(myT('confirm')))return;store(player,'none',cancel)};bar.append(cancel);
 }
 const statusEl=$('ds-my-reg-status');
 let msg='';
 if(ready&&!schemaError){
  if(!player)msg=myT('unlinked')+(officer?' '+myT('unlinkedOfficer'):'');
  else if(!locked&&state==='future')msg=myT('opening');
  else if(!locked&&state==='closed')msg=myT('closed');
 }
 statusEl.textContent=msg;
 statusEl.classList.toggle('ds-my-reg-alert',Boolean(msg));
}
let renderedRowsKey=null,renderedRows=new Map();
function syncRowButtons(entry,p,ctx,state,valid){
 const selected=['a','b'].includes(answers.get(p.id)?.availability)?answers.get(p.id).availability:'none';
 const editable=ready&&!schemaError&&valid&&canEdit(p,ctx,state);
 const isBusy=busy.has(p.id);
 for(const side of ['a','b']){
  const b=entry[side];
  b.classList.toggle('selected',selected===side);
  b.setAttribute('aria-pressed',String(selected===side));
  b.disabled=!editable||isBusy||selected===side;
 }
 entry.none.classList.toggle('hidden',selected==='none');
 entry.none.disabled=!editable||isBusy||selected==='none';
}
function renderOverview(c,officer){
 const strip=$('ds-signup-overview');
 if(!strip)return;
 strip.hidden=!ready||!schedule||schemaError||!getContext()?.allianceId;
 if(strip.hidden)return;
 $('ds-overview-date').textContent=new Intl.DateTimeFormat(getContext().lang||'it',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(friday+'T12:00Z')).toLocaleUpperCase();
 $('ds-overview-status').textContent=$('ds-window-badge').textContent;
 for(const side of ['a','b']){
  const count=$('ds-overview-'+side);
  count.parentElement.hidden=!officer;
  count.textContent=officer?String(c[side]):'';
 }
}
function render(){if(!$('ds-player-list')||!friday)return;
 const ctx=getContext(),officer=isOfficer(ctx),state=stateForWeek(),valid=!!schedule;
 $('ds-week-title').textContent=formatDay(friday);
 $('ds-window-badge').textContent=tr(locked?'finalized':state==='future'?'notYet':state==='open'?'open':'closed');
 $('ds-week-hours').textContent='';
 const c=counts(players,answers);
 renderOverview(c,officer);
 $('ds-count-a').textContent=c.a;$('ds-count-b').textContent=c.b;
 $('ds-counter-label-a').textContent='Team A';$('ds-counter-label-b').textContent='Team B';
 $('ds-summary-title').textContent=`${ctx.lang==='it'?'Disponibili':tr('answered')} · Team A (${c.a}) / Team B (${c.b})`;
 $('ds-summary-details').classList.toggle('hidden',!officer);
 $('ds-registration-controls').classList.toggle('hidden',!officer);
 $('ds-permission-note').classList.add('hidden');
 renderSchedule();renderTeamLists(ctx);renderMyRegistration(ctx,state);
 const node=$('ds-player-list');
 if(!officer){renderedRowsKey=null;renderedRows.clear();node.replaceChildren();return;}
 const search=$('ds-search').value.trim().toLocaleLowerCase(),filter=$('ds-filter').value,rankFilter=$('ds-rank-filter')?.value||'';
 const shown=players.filter(p=>p.game_name.toLocaleLowerCase().includes(search)&&(!rankFilter||p.rank===rankFilter)&&(filter==='all'||(filter==='answered'?['a','b'].includes(answers.get(p.id)?.availability):!['a','b'].includes(answers.get(p.id)?.availability)))).sort((a,b)=>Number((b.rank||'R1').slice(1))-Number((a.rank||'R1').slice(1))||a.game_name.localeCompare(b.game_name,ctx.lang||'it',{sensitivity:'base'}));
 const activeFilters=Boolean(search||rankFilter||filter!=='all');
 const reset=$('ds-reset-filters'),result=$('ds-filter-result');
 if(reset){reset.hidden=!activeFilters;reset.textContent=ctx.lang==='fr'?'Réinitialiser les filtres':ctx.lang==='es'?'Restablecer filtros':ctx.lang==='de'?'Filter zurücksetzen':ctx.lang==='en'?'Reset filters':'Reimposta filtri';}
 if(result){result.hidden=!activeFilters;result.textContent=activeFilters?`${shown.length} / ${players.length} ${ctx.lang==='it'?'giocatori visualizzati':ctx.lang==='fr'?'joueurs affichés':ctx.lang==='es'?'jugadores visibles':ctx.lang==='de'?'Spieler angezeigt':'players shown'}`:'';}
 if(!players.length||!shown.length){renderedRowsKey=null;renderedRows.clear();node.replaceChildren();const p=document.createElement('p');p.className='muted';p.textContent=tr(!players.length?'empty':'missing');node.append(p);return}
 // Update existing button states in place so rapid clicks are never dropped by DOM teardown.
 const listKey=JSON.stringify([ctx?.lang,shown.map(p=>[p.id,p.game_name,p.rank,p.t1_power])]);
 if(listKey===renderedRowsKey&&renderedRows.size===shown.length){
  for(const p of shown){const entry=renderedRows.get(p.id);if(entry)syncRowButtons(entry,p,ctx,state,valid);}
  return;
 }
 renderedRowsKey=listKey;renderedRows.clear();node.replaceChildren();
 let previousRank='';for(const p of shown){
  if(p.rank!==previousRank){previousRank=p.rank;const count=shown.filter(x=>x.rank===p.rank).length;const heading=document.createElement('div');heading.className='acc-rank-group';const title=document.createElement('strong');title.textContent=p.rank;const number=document.createElement('span');number.textContent=String(count);heading.append(title,number);node.append(heading)}
  const row=document.createElement('div');row.className='ds-player-row';
  const info=document.createElement('div');info.className='ds-player-info';
  const name=document.createElement('strong');name.textContent=p.game_name;
  const power=document.createElement('small');power.className='muted';power.textContent=`${p.rank||'R1'} · T1 ${new Intl.NumberFormat(ctx.lang||'it').format(Number(p.t1_power||0))}`;
  info.append(name,power);row.append(info);
  const controls=document.createElement('div');controls.className='ds-row-team-actions';
  const entry={};
  for(const side of ['a','b']){
   const b=document.createElement('button');b.type='button';b.className='ds-row-team';
   b.textContent='Team '+side.toUpperCase();
   b.onclick=()=>store(p,side,b);controls.append(b);entry[side]=b;
  }
  const cancel=document.createElement('button');cancel.type='button';cancel.className='ds-row-cancel secondary';cancel.textContent=ctx.lang==='it'?'Annulla':myT('cancel');
  cancel.onclick=()=>store(p,'none',cancel);controls.append(cancel);entry.none=cancel;
  renderedRows.set(p.id,entry);
  syncRowButtons(entry,p,ctx,state,valid);
  row.append(controls);node.append(row);
 }
}
async function fetchAll(){const ctx=getContext(),key=ctx.allianceId,token=++request,selectedFriday=friday;
  if(!key||!getClient()){players=[];answers=new Map();schedule=null;ready=false;render();return}
  const hadData=ready&&!schemaError,previousLock=locked;
  const oldSnapshot=hadData?JSON.stringify([locked,players.map(p=>[p.id,p.game_name,p.rank,p.t1_power,p.acc_user_id]),[...answers.values()].map(a=>[a.player_id,a.availability,a.updated_at]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))) ]):null;
  if(!hadData){
    const overview=$('ds-signup-overview');
    if(overview?.hidden)overview.setAttribute('aria-busy','true');
    ready=false;schemaError=false;locked=false;schedule=null;setMessage(tr('loading'))}
  try{
    const [roster,regs,week,settings]=await Promise.all([
      getClient().from('alliance_members').select('id,game_name,rank,t1_power,acc_user_id').eq('alliance_id',key).is('archived_at',null).order('game_name'),
      getClient().from('acc_ds_registrations').select('id,player_id,player_name,availability,updated_at').eq('alliance_id',key).eq('event_friday',selectedFriday),
      getClient().from('acc_ds_week_locks').select('locked_at').eq('alliance_id',key).eq('event_friday',selectedFriday),
      getClient().from('acc_ds_week_schedule').select('alliance_id,event_friday,server_utc_offset_minutes,slot_a_time,slot_b_time,updated_at').eq('alliance_id',key).eq('event_friday',selectedFriday)
    ]);
    if(token!==request||getContext()?.allianceId!==key||selectedFriday!==friday)return;
    for(const response of [roster,regs,week,settings])if(response.error)throw response.error;
    const previousFingerprint=JSON.stringify([...answers.values()].map(v=>[v.player_id,v.availability,v.updated_at]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
    schedule={...FIXED_DS_SCHEDULE};locked=!!week.data?.length;players=roster.data||[];answers=new Map((regs.data||[]).filter(v=>v.player_id).map(v=>[v.player_id,v]));ready=true;setMessage('');
    const nextFingerprint=JSON.stringify([...answers.values()].map(v=>[v.player_id,v.availability,v.updated_at]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
    if(previousLock!==locked||previousFingerprint!==nextFingerprint)document.dispatchEvent(new CustomEvent('acc:ds-registrations-updated',{detail:{allianceId:key,week:selectedFriday,locked}}));
    const newSnapshot=JSON.stringify([locked,players.map(p=>[p.id,p.game_name,p.rank,p.t1_power,p.acc_user_id]),[...answers.values()].map(a=>[a.player_id,a.availability,a.updated_at]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))) ]);
    if(hadData&&oldSnapshot===newSnapshot){
     const label=tr(locked?'finalized':stateForWeek()==='future'?'notYet':stateForWeek()==='open'?'open':'closed');
     if($('ds-window-badge').textContent===label&&$('ds-overview-a')?.parentElement.hidden===!isOfficer(ctx))return;
    } // stable UI, no flashing/rebuild
  }catch(e){if(token!==request)return;players=[];answers.clear();schedule=null;schemaError=['42P01','PGRST205','PGRST204'].includes(e.code);setMessage(schemaError?tr('noDb'):tr('fail')+dsError(e),true)}
  $('ds-signup-overview')?.removeAttribute('aria-busy');
  render();
}
// For existing rows, use the loaded updated_at snapshot as an optimistic lock.
// A concurrent edit must produce a conflict, never silently overwrite another R4's work.
async function saveSchedule(ev){
  ev?.preventDefault();const ctx=getContext(),key=ctx.allianceId,selectedFriday=friday;
  if(!isOfficer(ctx)||saveBusy||locked||stateForWeek()==='closed'||answers.size||!ready)return;
  const offset=Number($('ds-server-offset').value),a=$('ds-slot-a').value,b=$('ds-slot-b').value;
  if(!Number.isInteger(offset)||offset<-720||offset>840||offset%15||!a||!b||a===b){setMessage(tr('scheduleError')+(dsErrorMessages[getContext()?.lang]||dsErrorMessages.it).invalidTime,true);return}
  const previouslyLoaded=schedule?{...schedule}:null;
  saveBusy=true;renderSchedule();
  try{
    const values={server_utc_offset_minutes:offset,slot_a_time:a,slot_b_time:b};
    const q=getClient().from('acc_ds_week_schedule');
    const result=previouslyLoaded
      ? await q.update(values).eq('alliance_id',key).eq('event_friday',selectedFriday).eq('updated_at',previouslyLoaded.updated_at)
          .select('alliance_id,event_friday,updated_at').maybeSingle()
      : await q.insert({...values,alliance_id:key,event_friday:selectedFriday})
          .select('alliance_id,event_friday,updated_at').single();
    if(result.error?.code==='23505'||(!result.error&&!result.data)){
      if(getContext()?.allianceId===key&&friday===selectedFriday){await fetchAll();setMessage(tr('scheduleConflict'),true)}
      return;
    }
    if(result.error)throw result.error;
    if(getContext()?.allianceId===key&&selectedFriday===friday){await fetchAll();setMessage(tr('scheduleSaved'))}
  }catch(e){if(getContext()?.allianceId===key&&selectedFriday===friday)setMessage(tr('scheduleError')+dsError(e),true)}
  finally{saveBusy=false;if(getContext()?.allianceId===key&&selectedFriday===friday)render()}
}
async function store(player,choice,button){
  const ctx=getContext(),key=ctx.allianceId,selectedFriday=friday;
  if(!CHOICES.includes(choice)||busy.has(player.id)||!ready||!schedule||locked||!canEdit(player,ctx,stateForWeek()))return;
  const previous=answers.get(player.id)?{...answers.get(player.id)}:null;
  busy.add(player.id);if(button)button.disabled=true;render();setMessage(tr('saving'));
  try{
    const q=getClient().from('acc_ds_registrations');
    const result=previous
      ? await q.update({availability:choice}).eq('id',previous.id).eq('alliance_id',key)
          .eq('event_friday',selectedFriday).eq('player_id',player.id).eq('updated_at',previous.updated_at)
          .select('id,player_id,player_name,availability,updated_at').maybeSingle()
      : await q.insert({alliance_id:key,event_friday:selectedFriday,player_id:player.id,availability:choice})
          .select('id,player_id,player_name,availability,updated_at').single();
    if(getContext()?.allianceId!==key||friday!==selectedFriday)return;
    if(result.error?.code==='23505'||(!result.error&&!result.data)){
      await fetchAll();setMessage(tr('conflict'),true);return;
    }
    if(result.error)throw result.error;
    answers.set(player.id,result.data);setMessage(tr('saved'));document.dispatchEvent(new CustomEvent('acc:ds-registrations-updated',{detail:{allianceId:key,week:selectedFriday}}));
  }catch(e){if(getContext()?.allianceId===key&&friday===selectedFriday)setMessage(tr('fail')+dsError(e),true)}
  finally{busy.delete(player.id);if(getContext()?.allianceId===key&&friday===selectedFriday)render()}
}
function summary(){const c=counts(players,answers),hdr=schedule?`${slotDetail('a')} | ${slotDetail('b')}`:tr('missingSchedule');return [`DS · ${formatDay(friday)} · ${hdr}`,`${slotLabel('a')}: ${c.a}`,`${slotLabel('b')}: ${c.b}`,`${tr('none')}: ${c.none+c.unanswered}`].join('\n')}
async function copySummary(){try{await navigator.clipboard.writeText(summary());setMessage(tr('copyOk'))}catch(e){setMessage(tr('copyFail'),true)}}
function translate(){if(!$('ds-registration-area'))return;document.querySelectorAll('[data-ds-t]').forEach(el=>{el.textContent=tr(el.dataset.dsT)});const lang=(getContext()?.lang||'it').slice(0,2);$('ds-rank-label').textContent=({it:'Rango',en:'Rank',fr:'Rang',es:'Rango',de:'Rang'})[lang]||'Rango';$('ds-rank-filter').options[0].textContent=({it:'Tutti i ranghi',en:'All ranks',fr:'Tous les rangs',es:'Todos los rangos',de:'Alle Ränge'})[lang]||'Tutti i ranghi';render()}
function shift(days){friday=addDays(friday,days);fetchAll()}
function init({context,client,now}={}){getContext=context||getContext;getClient=client||getClient;nowSource=now||nowSource;friday=currentFriday();$('ds-search').oninput=render;$('ds-reset-filters').onclick=()=>{$('ds-search').value='';$('ds-filter').value='all';$('ds-rank-filter').value='';render();};$('ds-filter').onchange=render;$('ds-rank-filter').onchange=render;$('ds-refresh').onclick=fetchAll;$('ds-copy-summary').onclick=copySummary;$('ds-schedule-editor').onsubmit=saveSchedule;const offsets=$('ds-server-offset');offsets.replaceChildren();for(let minutes=-720;minutes<=840;minutes+=15)offsets.add(new Option(utcOffset(minutes),String(minutes)));translate()}
function stopLive(){if(liveRefreshTimer)clearTimeout(liveRefreshTimer);if(livePollTimer)clearInterval(livePollTimer);liveRefreshTimer=null;livePollTimer=null;if(liveChannel){try{getClient()?.removeChannel(liveChannel)}catch(_){ }liveChannel=null}}
function scheduleLiveRefresh(){if(liveRefreshTimer)return;liveRefreshTimer=setTimeout(()=>{liveRefreshTimer=null;if(getContext()?.allianceId&&friday)void fetchAll()},250)}
function startLive(){stopLive();const client=getClient(),key=getContext()?.allianceId;if(!key)return;
 if(client?.channel){try{liveChannel=client.channel('acc-registration-'+key+'-'+friday).on('postgres_changes',{event:'*',schema:'public',table:'acc_ds_registrations',filter:'alliance_id=eq.'+key},scheduleLiveRefresh).subscribe()}catch(e){console.warn('[DS realtime]',e)}}
 livePollTimer=setInterval(()=>{const reg=$('ds-registration-area'),lab=$('ds-workshop-group'),menu=$('ds-menu-home');if(((menu?.getClientRects().length)||(reg&&!reg.classList.contains('hidden'))||(lab&&!lab.classList.contains('hidden')))&&document.visibilityState==='visible')scheduleLiveRefresh()},20000);
}
function open(){if(!getContext()?.allianceId)return;friday=currentFriday();startLive();fetchAll()}
function reset(){$('ds-signup-overview')?.removeAttribute('aria-busy');if($('ds-signup-overview'))$('ds-signup-overview').hidden=true;renderedTeamListsKey=null;renderedPersonalKey=null;renderedRowsKey=null;renderedRows.clear();stopLive();request++;players=[];answers=new Map();busy.clear();ready=false;schemaError=false;locked=false;schedule=null;saveBusy=false;friday=fridayFor(serverParts(nowSource()).slice(0,10));setMessage('');if($('ds-player-list'))$('ds-player-list').replaceChildren()}
// Re-evaluate the controls at reset even if no registrations changed.
function refreshClock(){
 if(!friday||!ready||!getContext()?.allianceId)return;
 if(friday===currentFriday())render();
 else if($('ds-menu-home')?.getClientRects().length||$('ds-registration-area')?.getClientRects().length)open();
}
root.ACCDS={init,open,reset,translate,refreshClock,homeSignup,currentWeek:()=>friday,calendar:{DEFAULT_OFFSET,addDays,weekday,fridayFor,serverParts,windowFor,canEdit,counts,CHOICES,utcOffset,normalizeTime,localSlot}};
})(typeof window!=='undefined'?window:globalThis);
