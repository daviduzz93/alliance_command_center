/* ACC DS formations: R4/R5 private drafts, concurrency-safe persistence. */
(function(root){'use strict';
const $=id=>document.getElementById(id);
const DEFAULT_BUILDING_STRATEGY='mobile_disruption';
const translations={
 it:{heading:'Formazioni DS · Laboratorio R4/R5',notice:'Laboratorio riservato R4/R5: il salvataggio richiede lo schema privato. Nessuna formazione ufficiale.',preview:'Bozza non ufficiale',load:'Carica iscrizioni',generate:'Genera bozza A/B',classificationNotice:'I gruppi possono essere salvati sul backend privato; la priorità della settimana scorsa resta manuale e non verificata.',starterCount:'Titolari per fascia',reserveCount:'Riserve per fascia',group:'Gruppo',priority:'Esclusione ancora da recuperare',core:'Nucleo',strong:'Forte',rotation:'Rotazione',true:'Sì',false:'No',missing:'Nessuna settimana DS configurata. Configura prima gli orari nelle Iscrizioni.',loading:'Lettura dati dal progetto di test…',ready:'Giocatori con disponibilità esplicita: ',empty:'Nessun giocatore disponibile. Servono risposte A, B o Entrambe.',failed:'Caricamento non riuscito: ',notOfficer:'Solo gli ufficiali R4/R5 possono preparare le bozze.',blocked:'Bozza incompleta, NON finalizzabile.',complete:'Bozza completa come capienza, ma non ufficiale e senza incarichi tattici.',missingA:'Fascia A',missingB:'Fascia B',starters:'Titolari',reserves:'Riserve',excluded:'Disponibili esclusi',unknown:'non rilevata',power:'Potenza titolari',median:'Mediana T1',warnings:'Avvisi', noHistory:'Storico Forti non collegato: alternanza titolare/riserva da verificare.',noSkills:'Il bilanciamento considera solo la potenza T1 dichiarata, non le abilità reali. Incarichi tattici non ancora assegnati.',badCounts:'Indicare 1–30 titolari e un totale titolari+riserve non superiore a 30.',readonly:'Solo bozza: nessuna formazione definitiva viene creata o finalizzata.',closed:'Settimana già finalizzata: le bozze qui non modificano la formazione ufficiale.',refresh:'Ricarica le iscrizioni per usare gli ultimi dati.',saveGroups:'Salva gruppi',saveDraft:'Salva bozza A/B',schemaMissing:'Salvataggio non disponibile: schema privato non installato. Questa versione non salva automaticamente.',schemaReady:'Backend privato disponibile: solo R4/R5. Nessuna finalizzazione.',groupsSaved:'Gruppi salvati per l’alleanza.',draftSaved:'Bozza A/B salvata (non ufficiale).',conflict:'Modifica concorrente rilevata: ricarica i dati.',groupsUnchanged:'Nessuna modifica ai gruppi.',loadedDraft:'Bozza precedente caricata: controlla le disponibilità prima di rigenerare.',saveFailed:'Errore nel salvataggio: ',saving:'Salvataggio in corso…',missingPlayer:'Giocatore non più disponibile: '},
 en:{heading:'DS Lineups · R4/R5 Lab',notice:'R4/R5 private lab: saving needs the private schema. No official lineups.',preview:'Unofficial draft',load:'Load registrations',generate:'Generate A/B draft',classificationNotice:'Groups can be saved privately; previous-week exclusion stays manual and unverified.',starterCount:'Starters per slot',reserveCount:'Reserves per slot',group:'Group',priority:'Exclusion still to recover',core:'Core',strong:'Strong',rotation:'Rotation',true:'Yes',false:'No',missing:'No DS times configured for this week. Set them in Registrations first.',loading:'Loading test-project data…',ready:'Players with explicit availability: ',empty:'No available players. A, B or Both replies required.',failed:'Could not load: ',notOfficer:'Only R4/R5 officers can plan drafts.',blocked:'Incomplete draft, NOT ready to finalize.',complete:'Full draft capacity, but unofficial and without tactical assignments.',missingA:'Slot A',missingB:'Slot B',starters:'Starters',reserves:'Reserves',excluded:'Available but excluded',unknown:'unknown',power:'Starting T1 total',median:'Median T1',warnings:'Warnings',noHistory:'Strong players history unavailable; starter/reserve rotation requires review.',noSkills:'Balancing uses declared T1 only, not real skills. Tactical positions are not yet assigned.',badCounts:'Enter 1–30 starters, with starters + reserves no more than 30.',readonly:'Draft only: no official lineup is created or finalized.',closed:'This week is finalized: lab drafts cannot change official lineups.',refresh:'Reload registrations to use current data.',saveGroups:'Save groups',saveDraft:'Save A/B draft',schemaMissing:'Saving unavailable: private schema not installed. No autosave.',schemaReady:'Private backend available to R4/R5 only. No finalization.',groupsSaved:'Alliance groups saved.',draftSaved:'A/B draft saved (unofficial).',conflict:'Concurrent change detected: reload the data.',groupsUnchanged:'No group changes.',loadedDraft:'Previous draft loaded: check availability before regenerating.',saveFailed:'Save failed: ',saving:'Saving…',missingPlayer:'Unavailable player: '},
 fr:{heading:'Formations DS · Laboratoire R4/R5',notice:'Laboratoire privé R4/R5 : enregistrement disponible uniquement avec le schéma privé. Aucune équipe officielle.',preview:'Brouillon non officiel',load:'Charger les inscriptions',generate:'Générer A/B',classificationNotice:'Les groupes peuvent être enregistrés en privé ; les exclusions précédentes restent manuelles.',starterCount:'Titulaires/créneau',reserveCount:'Réservistes/créneau',group:'Groupe',priority:'Exclusion encore à compenser',core:'Noyau',strong:'Fort',rotation:'Rotation',true:'Oui',false:'Non',missing:'Horaires DS non configurés. Configurez-les dans Inscriptions.',loading:'Chargement des données test…',ready:'Joueurs disponibles : ',empty:'Aucune disponibilité A, B ou Les deux.',failed:'Erreur de chargement : ',notOfficer:'Réservé aux officiers R4/R5.',blocked:'Brouillon incomplet, NON finalisable.',complete:'Effectif complet, contrôle tactique et sauvegarde sécurisée nécessaires.',missingA:'Créneau A',missingB:'Créneau B',starters:'Titulaires',reserves:'Réservistes',excluded:'Disponibles non sélectionnés',unknown:'inconnue',power:'Puissance titulaires',median:'Médiane T1',warnings:'Alertes',noHistory:'Historique des joueurs Forts non connecté.',noSkills:'Aucun rôle tactique attribué sans validation des compétences et stratégies.',badCounts:'Entre 1 et 30 titulaires, maximum 30 places au total.',readonly:'Brouillon uniquement : aucune composition officielle ni finalisation.',closed:'Semaine finalisée : cette simulation ne modifie rien.',refresh:'Rechargez les inscriptions.',saveGroups:'Enregistrer groupes',saveDraft:'Enregistrer brouillon A/B',schemaMissing:'Sauvegarde indisponible : schéma privé non installé. Aucune sauvegarde automatique.',schemaReady:'Backend privé réservé aux R4/R5. Pas de finalisation.',groupsSaved:'Groupes enregistrés.',draftSaved:'Brouillon A/B enregistré (non officiel).',conflict:'Modification concurrente : rechargez les données.',groupsUnchanged:'Aucun groupe modifié.',loadedDraft:'Brouillon précédent chargé : contrôlez les disponibilités.',saveFailed:'Échec de la sauvegarde : ',saving:'Enregistrement…',missingPlayer:'Joueur indisponible : '},
 es:{heading:'Formaciones DS · Laboratorio R4/R5',notice:'Laboratorio privado R4/R5: guardar requiere el esquema privado. Sin formaciones oficiales.',preview:'Borrador no oficial',load:'Cargar inscripciones',generate:'Generar A/B',classificationNotice:'Los grupos pueden guardarse en privado; exclusiones anteriores siguen siendo manuales.',starterCount:'Titulares por turno',reserveCount:'Reservas por turno',group:'Grupo',priority:'Exclusión pendiente de compensar',core:'Núcleo',strong:'Fuerte',rotation:'Rotación',true:'Sí',false:'No',missing:'Configura primero los horarios DS en Inscripciones.',loading:'Cargando datos de prueba…',ready:'Jugadores disponibles: ',empty:'Sin jugadores disponibles (A, B o Ambos).',failed:'Error al cargar: ',notOfficer:'Solo oficiales R4/R5.',blocked:'Borrador incompleto, NO finalizable.',complete:'Capacidad completa; falta revisión táctica y guardado seguro.',missingA:'Turno A',missingB:'Turno B',starters:'Titulares',reserves:'Reservas',excluded:'Disponibles excluidos',unknown:'desconocida',power:'Potencia de titulares',median:'Mediana T1',warnings:'Avisos',noHistory:'Historial de jugadores fuertes no disponible.',noSkills:'Sin asignaciones tácticas automáticas hasta verificar aptitudes y estrategias.',badCounts:'1–30 titulares y máximo 30 plazas en total.',readonly:'Solo borrador: no se crea ni finaliza ninguna lista oficial.',closed:'Semana finalizada: los borradores no modifican las listas oficiales.',refresh:'Recarga inscripciones.',saveGroups:'Guardar grupos',saveDraft:'Guardar borrador A/B',schemaMissing:'Guardado no disponible: esquema privado no instalado. Sin guardado automático.',schemaReady:'Backend privado solo para R4/R5. Sin finalización.',groupsSaved:'Grupos guardados.',draftSaved:'Borrador A/B guardado (no oficial).',conflict:'Cambio simultáneo detectado: recarga los datos.',groupsUnchanged:'Sin cambios en grupos.',loadedDraft:'Borrador anterior cargado: verifica disponibilidad.',saveFailed:'Error al guardar: ',saving:'Guardando…',missingPlayer:'Jugador no disponible: '},
 de:{heading:'DS-Aufstellungen · R4/R5 Labor',notice:'Privates R4/R5-Labor: Speichern nur mit privatem Schema. Keine offiziellen Teams.',preview:'Inoffizieller Entwurf',load:'Anmeldungen laden',generate:'A/B-Entwurf erstellen',classificationNotice:'Gruppen sind privat speicherbar; frühere Ausschlüsse bleiben manuell.',starterCount:'Starter je Zeitfenster',reserveCount:'Reserve je Zeitfenster',group:'Gruppe',priority:'Noch auszugleichender Ausschluss',core:'Kern',strong:'Stark',rotation:'Rotation',true:'Ja',false:'Nein',missing:'Bitte DS-Zeiten zuerst unter Anmeldungen konfigurieren.',loading:'Testdaten werden geladen…',ready:'Verfügbare Spieler: ',empty:'Keine Spieler mit A/B/Beide verfügbar.',failed:'Ladefehler: ',notOfficer:'Nur für R4/R5-Offiziere.',blocked:'Unvollständiger Entwurf, NICHT freigabefähig.',complete:'Kapazität erfüllt; taktische Prüfung und sichere Speicherung fehlen.',missingA:'Zeitfenster A',missingB:'Zeitfenster B',starters:'Starter',reserves:'Reserve',excluded:'Verfügbar, nicht ausgewählt',unknown:'unbekannt',power:'T1-Summe Starter',median:'Median T1',warnings:'Hinweise',noHistory:'Historie starker Spieler nicht verknüpft.',noSkills:'Taktische Rollen erst nach Validierung von Fähigkeiten und Strategien.',badCounts:'1–30 Starter; Starter + Reserve maximal 30.',readonly:'Nur Entwurf: keine offizielle Aufstellung oder Freigabe.',closed:'Woche ist abgeschlossen; Entwürfe ändern keine offiziellen Teams.',refresh:'Anmeldungen erneut laden.',saveGroups:'Gruppen speichern',saveDraft:'A/B-Entwurf speichern',schemaMissing:'Speichern nicht verfügbar: privates Schema fehlt. Kein automatisches Speichern.',schemaReady:'Privates Backend nur für R4/R5. Keine Freigabe.',groupsSaved:'Gruppen gespeichert.',draftSaved:'A/B-Entwurf gespeichert (inoffiziell).',conflict:'Gleichzeitige Änderung: Daten neu laden.',groupsUnchanged:'Keine Gruppenänderungen.',loadedDraft:'Vorherigen Entwurf geladen: Verfügbarkeit prüfen.',saveFailed:'Speichern fehlgeschlagen: ',saving:'Speichervorgang…',missingPlayer:'Spieler nicht mehr verfügbar: '}
};
let getContext=()=>({}),getClient=()=>null,request=0,loaded=[],loadedAllianceId='',groups=new Map(),savedGroups=new Map(),week='',schedule=null,locked=false,persistAvailable=false,savedDraft=null,generated=null,busy=false;
const officer=c=>Boolean(c?.allianceId&&['R4','R5'].includes(c?.rank));

// Keep live sign-ups separate from the editor's last reviewed snapshot.
let signupReviewed=null,signupPending=null,signupFailed=false,signupSeq=0;
const signupStates=rows=>new Map((rows||[]).filter(r=>r.player_id).map(r=>[r.player_id,r.availability||'none']));
const signupChoice=(snapshot,id)=>snapshot?.get(id)||'none';
function signupChanges(before,after){
 return [...new Set([...before.keys(),...after.keys()])].filter(id=>signupChoice(before,id)!==signupChoice(after,id));
}
const SIGNUP_WORDS={
 it:['Iscrizioni aggiornate. Le tue scelte e la tattica sono rimaste intatte.','Aggiorna disponibilità','Verifica questi giocatori prima di confermare. Correggi la squadra se non sono più disponibili.','Non iscritto','Entrambi','Non posso verificare le iscrizioni. Riprova prima di confermare.','Riprova','Non disponibile per questo Team'],
 en:['Sign-ups changed. Your selections and tactics are still intact.','Apply updated availability','Review these players before confirming. Update the team if they are no longer available.','Not signed up','Both','Sign-ups could not be verified. Retry before confirming.','Retry','Unavailable for this team'],
 fr:['Les inscriptions ont changé. Vos choix et votre tactique sont conservés.','Actualiser les disponibilités','Vérifiez ces joueurs avant de confirmer. Modifiez l’équipe s’ils ne sont plus disponibles.','Non inscrit','Les deux','Impossible de vérifier les inscriptions. Réessayez avant de confirmer.','Réessayer','Indisponible pour cette équipe'],
 es:['Han cambiado las inscripciones. Se conservan tus selecciones y tu táctica.','Actualizar disponibilidad','Revisa estos jugadores antes de confirmar. Corrige el equipo si ya no están disponibles.','No inscrito','Ambos','No se han podido verificar las inscripciones. Reinténtalo antes de confirmar.','Reintentar','No disponible para este equipo'],
 de:['Anmeldungen wurden geändert. Deine Auswahl und Taktik bleiben erhalten.','Verfügbarkeit aktualisieren','Prüfe diese Spieler vor der Bestätigung. Passe das Team an, wenn sie nicht mehr verfügbar sind.','Nicht angemeldet','Beide','Anmeldungen konnten nicht geprüft werden. Versuche es vor der Bestätigung erneut.','Erneut versuchen','Für dieses Team nicht verfügbar']
};
function signupWords(){return SIGNUP_WORDS[(getContext()?.lang||'it').slice(0,2)]||SIGNUP_WORDS.it}
function signupLabel(choice){return ['a','b'].includes(choice)?'Team '+choice.toUpperCase():signupWords()[choice==='both'?4:3]}
function signupName(id){return allRoster.find(p=>p.id===id)?.game_name||id}
function signupEligible(id,side){const p=loaded.find(p=>p.id===id);return Boolean(p&&[side,'both'].includes(p.availability))}
function signupInvalid(side,ids){
 const event=generated?.result?.events?.[side];
 const picks=simplePicks[side];
 const raw=ids||(simpleInitialized.has(side)||picks?.size?[...(picks?.keys()||[])]:[...(event?.starters||[]).map(p=>p.id),...(event?.reserves||[]).map(p=>p.id)]);
 return [...new Set(raw)].filter(id=>!signupEligible(id,side));
}
function renderSignupNotice(){
 const content=$('ds-simple-content');if(!content?.parentNode)return;
 let box=$('ds-lineups-signup-notice');
 if(!box){box=document.createElement('section');box.id='ds-lineups-signup-notice';box.className='ds-lab-postclose-notice';box.setAttribute('aria-live','polite');content.before(box)}
 const changes=signupReviewed&&signupPending?signupChanges(signupReviewed,signupPending):[];
 const invalid=signupReviewed?['a','b'].flatMap(side=>signupInvalid(side).map(id=>[side,id])):[];
 const visible=officer(getContext())&&(signupFailed||changes.length||invalid.length);
 box.hidden=!visible;
 if(!visible){box.replaceChildren();return}
 const w=signupWords();
 box.replaceChildren();
 if(changes.length){
  box.append(textNode('strong',w[0]));
  const list=document.createElement('ul');
  for(const id of changes)list.append(textNode('li',signupName(id)+' · '+signupLabel(signupChoice(signupReviewed,id))+' → '+signupLabel(signupChoice(signupPending,id))));
  box.append(list);
  const review=textNode('button',w[1],'secondary');review.type='button';review.onclick=reviewSignups;box.append(review);
 }
 if(signupFailed){
  box.append(textNode('p',w[5]));
  const retry=textNode('button',w[6],'secondary');retry.type='button';retry.onclick=()=>void readSignups({report:true});box.append(retry);
 }
 if(invalid.length){
  box.append(textNode('p',w[2]));
  const list=document.createElement('ul');
  for(const [side,id] of invalid)list.append(textNode('li','Team '+side.toUpperCase()+' · '+signupName(id)));
  box.append(list);
  for(const side of ['a','b'].filter(s=>invalid.some(([x])=>x===s))){
   const b=textNode('button','Team '+side.toUpperCase(),'secondary');b.type='button';b.onclick=()=>labOpenTab('team',side);box.append(b);
  }
 }
}
function reviewSignups(){
 if(!signupPending||!sameIdentity({allianceId:loadedAllianceId,week}))return;
 signupReviewed=signupPending;signupPending=null;signupFailed=false;
 rebuildAvailability();
 const manualSelections=new Map();
 for(const side of ['a','b'])for(const kind of ['starters','reserves']){
  const id='ds-manual-'+side+'-'+kind, field=$(id);
  if(field)manualSelections.set(id,new Set([...field.selectedOptions].map(o=>o.value)));
 }
 renderRows(manualSelections);simpleRender();setSaveButtons();
}
// Bound read-only preflight requests. Never retry a write with unknown outcome.
function timedPlannerRead(query){
 return typeof query.abortSignal==='function'&&typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'
  ?query.abortSignal(AbortSignal.timeout(12000)):query;
}
async function readSignups({report=false}={}){
 syncAvailability();
 const identity=saveIdentity(),client=getClient(),token=++signupSeq,loadToken=request;
 if(!client||!signupReviewed||!sameIdentity(identity)||identity.week!==getWeek())return false;
 try{
  const query=client.from('acc_ds_registrations').select('player_id,availability')
   .eq('alliance_id',identity.allianceId).eq('event_friday',identity.week);
  const {data,error}=await timedPlannerRead(query);
  if(loadToken!==request||!sameIdentity(identity)||identity.week!==getWeek())return false;
  if(token!==signupSeq){
   if(report)setSimpleStatus(signupPending?signupWords()[0]+' '+signupWords()[1]:signupWords()[5]);
   return false;
  }
  if(error)throw error;
  const current=signupStates(data);
  const changed=signupChanges(signupReviewed,current).length>0;
  // Do not touch the editor or build new DOM if the pending list did not change.
  const redraw=signupFailed||Boolean(signupPending)!==changed||(changed&&signupChanges(signupPending||signupReviewed,current).length>0);
  signupPending=changed?current:null;signupFailed=false;
  if(redraw)renderSignupNotice();
  if(changed&&report)setSimpleStatus(signupWords()[0]+' '+signupWords()[1]);
  return !changed;
 }catch(error){
  if(token===signupSeq&&loadToken===request&&sameIdentity(identity)&&report){signupFailed=true;renderSignupNotice();setSimpleStatus(signupWords()[5]);}
  return false;
 }
}
async function signupsPermitConfirmation(side,ids){
 if(!await readSignups({report:true}))return false;
 if(signupInvalid(side,ids).length){
  renderSignupNotice();setSimpleStatus(signupWords()[2]);return false;
 }
 return true;
}

const lineupTranslations={"it": {"confirm": "Confermare definitivamente la formazione Team {slot}? Il piano iniziale, i titolari e le riserve saranno congelati.", "button": "Conferma formazione Team {slot}", "success": "Formazione Team {slot} registrata nello storico.", "failure": "Conferma non disponibile.", "needTactics": "Prepara prima le tre fasi tattiche nel Laboratorio."}, "en": {"confirm": "Finalize Team {slot} lineup? The initial plan, starters and reserves will be locked.", "button": "Finalize Team {slot} lineup", "success": "Team {slot} lineup saved to history.", "failure": "Finalization unavailable.", "needTactics": "Prepare all three tactical phases in the Lab first."}, "fr": {"confirm": "Confirmer définitivement l’équipe {slot} ? Le plan initial, les titulaires et les réservistes seront verrouillés.", "button": "Confirmer l’équipe {slot}", "success": "Équipe {slot} enregistrée dans l’historique.", "failure": "Confirmation indisponible.", "needTactics": "Préparez d’abord les trois phases tactiques dans l’atelier."}, "es": {"confirm": "¿Confirmar definitivamente la formación del equipo {slot}? El plan inicial, los titulares y los reservas quedarán bloqueados.", "button": "Confirmar formación del equipo {slot}", "success": "Formación del equipo {slot} guardada en el historial.", "failure": "Confirmación no disponible.", "needTactics": "Prepara primero las tres fases tácticas en el laboratorio."}, "de": {"confirm": "Aufstellung für Team {slot} endgültig bestätigen? Startplan, Stammspieler und Reserven werden gesperrt.", "button": "Aufstellung Team {slot} bestätigen", "success": "Team {slot} im Verlauf gespeichert.", "failure": "Bestätigung nicht verfügbar.", "needTactics": "Bereite zuerst alle drei Taktikphasen im Labor vor."}};
const lineupText=(key,vars={})=>{const lang=(document.documentElement.lang||"it").slice(0,2);let value=(lineupTranslations[lang]||lineupTranslations.it)[key]||lineupTranslations.it[key]||key;for(const [k,v] of Object.entries(vars))value=value.replaceAll("{"+k+"}",String(v));return value;};

const tacticalTranslations={
 it:{attrition:"Logoramento",economic_control:"Dominio economico",delayed_silo:"Silo ritardato",anti_silo:"Anti-Silo",mobile_disruption:"Squadra Mobile",finalCounter:"Contromisura finale",none:"Nessuna",lateWarning:"Silo ritardato: solo se il nemico controlla il Silo e siamo in grado di riprenderlo. Non cedere un Silo già sicuro.",antiWarning:"Anti-Silo: se siamo avanti e/o difendiamo il Silo, presidiare il centro e intercettare casse. Evitare assalti inutili.",mobileWarning:"Unità mobile e casse: coordinare gli spostamenti; mai abbandonare obiettivi chiave senza copertura.",economicWarning:"Priorità raffinerie e Info Center: monitorare la perdita dei punti al centro.",attritionWarning:"Mantenere almeno ospedali e mobilità senza rinunciare al punteggio.",triggerHint:"Contromisura selezionata manualmente dall’R4/R5: non usa punteggi live e non si attiva da sola.",commander:"Coordinatore tattico (incarico secondario)",commanderNone:"Non assegnato",commanderNote:"Il coordinatore resta assegnato al proprio edificio; non occupa un posto aggiuntivo. Le riserve non ricevono incarichi attivi.",counterWarning:"Non esiste un rilevamento automatico di punteggio, controllo Silo o casse: verificare in gioco.",fallback:"Cambio piano: riepilogo della contromisura",heading:'Incarichi per fase · Bozza R4/R5',notice:'Piano sperimentale: solo titolari, preferenze tattiche dichiarate manualmente. Nessuna abilità è inferita dalla T1; gli incarichi non sono salvati né pubblicati.',strategyA:'Strategia DS A',strategyB:'Strategia DS B',generate:'Genera incarichi',unknown:'Sconosciuta',defense:'Difesa',attack:'Attacco',support:'Supporto',mobility:'Mobilità',preference:'Preferenza tattica (manuale)',balanced:'Equilibrata',hospital_defense:'Difesa ospedali',refinery_pressure:'Pressione raffinerie',start_0_10:'0–10 min',middle_10_25:'10–25 min',final_25_30:'25–30 min',swap:'Scambia',first:'Titolare 1',second:'Titolare 2',missing:'Occorrono 20 titolari per fascia. Le riserve non ricevono incarichi attivi.',generated:'Piano provvisorio creato. Controlla manualmente edifici e movimenti.',unknownSkills:'Preferenze dichiarate:',noSaved:'Nessun incarico viene salvato: la bozza va rigenerata quando si ricarica la pagina.',conflict:'Scambio non valido: due titolari diversi nella stessa fase.',manual:'Scambio manuale',phase:'Fase',event:'Fascia'},
 en:{attrition:"Attrition",economic_control:"Economic control",delayed_silo:"Delayed Silo",anti_silo:"Anti-Silo",mobile_disruption:"Mobile disruption",finalCounter:"Final countermeasure",none:"None",lateWarning:"Delayed Silo: only when the opponent holds it and we can retake it. Never surrender a secure Silo.",antiWarning:"Anti-Silo: when leading or holding it, defend the center and intercept crates. Avoid needless attacks.",mobileWarning:"Mobile units and crates: coordinate moves without leaving critical buildings exposed.",economicWarning:"Prioritize Refineries and Info Center; monitor center losses.",attritionWarning:"Keep hospitals and mobility without ignoring score.",triggerHint:"Selected manually by an officer; no live score or automatic activation.",commander:"Tactical coordinator (secondary duty)",commanderNone:"Unassigned",commanderNote:"Coordinator keeps their building assignment and uses no extra slot. Reserves receive no active duty.",counterWarning:"No live score, Silo-control or crate detection: verify in game.",fallback:"Countermeasure briefing",heading:'Phase assignments · R4/R5 draft',notice:'Experimental plan: starters only, manually stated role preferences. T1 does not imply skills. Assignments are not saved or published.',strategyA:'DS A strategy',strategyB:'DS B strategy',generate:'Generate assignments',unknown:'Unknown',defense:'Defense',attack:'Attack',support:'Support',mobility:'Mobility',preference:'Tactical preference (manual)',balanced:'Balanced',hospital_defense:'Hospital defense',refinery_pressure:'Refinery pressure',start_0_10:'0–10 min',middle_10_25:'10–25 min',final_25_30:'25–30 min',swap:'Swap',first:'Starter 1',second:'Starter 2',missing:'20 starters required for each slot. Reserves have no active assignments.',generated:'Provisional plan generated. Manually review buildings and rotations.',unknownSkills:'Preferences stated:',noSaved:'Assignments are not saved; regenerate when reopening the page.',conflict:'Invalid swap: choose two distinct starters in the same phase.',manual:'Manual swap',phase:'Phase',event:'Slot'},
 fr:{attrition:"Usure",economic_control:"Domination économique",delayed_silo:"Silo différé",anti_silo:"Anti-Silo",mobile_disruption:"Perturbation mobile",finalCounter:"Contre-mesure finale",none:"Aucune",lateWarning:"Silo différé : uniquement si l’ennemi le tient et si vous pouvez le reprendre. Ne cédez pas un Silo sécurisé.",antiWarning:"Anti-Silo : si vous êtes devant, défendez le centre et interceptez les caisses.",mobileWarning:"Coordonnez mobilité et caisses sans exposer les bâtiments essentiels.",economicWarning:"Priorité aux raffineries et au centre info ; surveiller le centre.",attritionWarning:"Conserver hôpitaux et mobilité sans négliger les points.",triggerHint:"Choisi manuellement par R4/R5 : aucune activation automatique.",commander:"Coordinateur tactique (rôle secondaire)",commanderNone:"Non attribué",commanderNote:"Le coordinateur conserve son poste et ne compte pas comme joueur supplémentaire.",counterWarning:"Aucune lecture en direct du score ou du Silo : vérifier dans le jeu.",fallback:"Plan de contre-mesure",heading:'Postes par phase · Brouillon R4/R5',notice:'Plan expérimental : titulaires uniquement, préférences déclarées manuellement. La T1 ne mesure pas les compétences. Aucun enregistrement ni publication.',strategyA:'Stratégie DS A',strategyB:'Stratégie DS B',generate:'Générer postes',unknown:'Inconnue',defense:'Défense',attack:'Attaque',support:'Soutien',mobility:'Mobilité',preference:'Préférence tactique (manuelle)',balanced:'Équilibrée',hospital_defense:'Défense hôpitaux',refinery_pressure:'Pression raffineries',start_0_10:'0–10 min',middle_10_25:'10–25 min',final_25_30:'25–30 min',swap:'Échanger',first:'Titulaire 1',second:'Titulaire 2',missing:'Il faut 20 titulaires par créneau. Aucune mission active pour les remplaçants.',generated:'Plan provisoire créé. Vérifiez les bâtiments et mouvements.',unknownSkills:'Préférences déclarées :',noSaved:'Les postes ne sont pas enregistrés ; régénérez après rechargement.',conflict:'Choisissez deux titulaires différents dans la même phase.',manual:'Échange manuel',phase:'Phase',event:'Créneau'},
 es:{attrition:"Desgaste",economic_control:"Dominio económico",delayed_silo:"Silo tardío",anti_silo:"Anti-Silo",mobile_disruption:"Hostigamiento móvil",finalCounter:"Contramedida final",none:"Ninguna",lateWarning:"Silo tardío: solo si el rival lo controla y podemos recuperarlo. No abandones un Silo seguro.",antiWarning:"Anti-Silo: si vamos ganando, defiende el centro y recoge cajas.",mobileWarning:"Coordina movimientos sin dejar edificios clave expuestos.",economicWarning:"Prioriza refinerías y centro de información.",attritionWarning:"Mantén hospitales y movilidad sin olvidar puntos.",triggerHint:"Selección manual R4/R5: no hay activación automática.",commander:"Coordinador táctico (función secundaria)",commanderNone:"Sin asignar",commanderNote:"El coordinador mantiene su puesto y no ocupa otra plaza.",counterWarning:"Sin datos en directo de puntos, Silo o cajas: verificar en el juego.",fallback:"Plan de contramedida",heading:'Funciones por fase · Borrador R4/R5',notice:'Plan experimental: solo titulares y preferencias manuales. T1 no mide habilidades. Sin guardado ni publicación.',strategyA:'Estrategia DS A',strategyB:'Estrategia DS B',generate:'Generar funciones',unknown:'Desconocida',defense:'Defensa',attack:'Ataque',support:'Apoyo',mobility:'Movilidad',preference:'Preferencia táctica (manual)',balanced:'Equilibrada',hospital_defense:'Defensa hospitales',refinery_pressure:'Presión refinerías',start_0_10:'0–10 min',middle_10_25:'10–25 min',final_25_30:'25–30 min',swap:'Intercambiar',first:'Titular 1',second:'Titular 2',missing:'Se necesitan 20 titulares por turno. Las reservas no reciben puestos activos.',generated:'Plan provisional creado. Revisa los edificios y movimientos.',unknownSkills:'Preferencias declaradas:',noSaved:'Los puestos no se guardan; regenera al abrir de nuevo.',conflict:'Elige dos titulares diferentes de la misma fase.',manual:'Cambio manual',phase:'Fase',event:'Turno'},
 de:{attrition:"Abnutzung",economic_control:"Wirtschaftliche Kontrolle",delayed_silo:"Später Silo-Angriff",anti_silo:"Anti-Silo",mobile_disruption:"Mobile Störgruppe",finalCounter:"Gegenmaßnahme am Ende",none:"Keine",lateWarning:"Später Silo-Angriff: nur bei Feindbesitz und realer Rückeroberungschance. Eigenen Silo nicht aufgeben.",antiWarning:"Anti-Silo: bei Führung Zentrum verteidigen und Kisten sichern.",mobileWarning:"Bewegungen koordinieren, Schlüsselgebäude nicht ungeschützt lassen.",economicWarning:"Raffinerien und Info-Center sichern.",attritionWarning:"Krankenhäuser halten, Punkte nicht vergessen.",triggerHint:"Manuell durch R4/R5, keine Live-Daten oder automatische Aktivierung.",commander:"Taktischer Koordinator (Zusatzaufgabe)",commanderNone:"Nicht zugewiesen",commanderNote:"Der Koordinator bleibt an seinem Gebäude und belegt keinen Zusatzplatz.",counterWarning:"Keine Live-Daten zu Punkten, Silo oder Kisten: im Spiel prüfen.",fallback:"Gegenmaßnahmenbriefing",heading:'Phasenaufgaben · R4/R5-Entwurf',notice:'Experimenteller Plan: nur Stammspieler, manuell erklärte Vorlieben. T1 ist kein Fähigkeitsnachweis. Keine Speicherung oder Veröffentlichung.',strategyA:'DS A Strategie',strategyB:'DS B Strategie',generate:'Aufgaben erstellen',unknown:'Unbekannt',defense:'Verteidigung',attack:'Angriff',support:'Unterstützung',mobility:'Mobilität',preference:'Taktische Vorliebe (manuell)',balanced:'Ausgewogen',hospital_defense:'Krankenhäuser schützen',refinery_pressure:'Raffinerien angreifen',start_0_10:'0–10 Min.',middle_10_25:'10–25 Min.',final_25_30:'25–30 Min.',swap:'Tauschen',first:'Spieler 1',second:'Spieler 2',missing:'20 Stammspieler pro Slot erforderlich. Ersatzspieler erhalten keine aktiven Aufgaben.',generated:'Vorläufiger Plan erstellt. Gebäude und Bewegungen prüfen.',unknownSkills:'Erklärte Vorlieben:',noSaved:'Aufgaben werden nicht gespeichert; nach erneutem Öffnen generieren.',conflict:'Zwei unterschiedliche Stammspieler in einer Phase wählen.',manual:'Manueller Tausch',phase:'Phase',event:'Slot'}
};
const tt=k=>(tacticalTranslations[getContext()?.lang]||tacticalTranslations.it)[k]||tacticalTranslations.it[k]||k;
let tacticalPreferences=new Map(),tacticalPlans=null,tacticalCommanders=new Map();
function resetTactical(){simpleSelected=null;root.ACCDSMap?.clear();tacticalPlans=null;tacticalCommanders.clear();const area=$('ds-tactical-area');if(area)area.classList.add('hidden');$('ds-tactical-output')?.replaceChildren();if($('ds-tactical-generate'))$('ds-tactical-generate').disabled=true;const m=$('ds-tactical-message');if(m)m.textContent=''}
function showTactical(){const possible=officer(getContext())&&!!generated&&generated.result.complete&&generated.starters===20&&generated.reserves===10;
 const area=$('ds-tactical-area');if(area)area.classList.add('hidden');const btn=$('ds-tactical-generate');if(btn)btn.disabled=!possible;
 if(possible&&$('ds-tactical-message'))$('ds-tactical-message').textContent=tt('noSaved');}
function translateTactical(){const area=$('ds-tactical-area');if(!area)return;
 area.querySelectorAll('[data-tactical]').forEach(el=>el.textContent=tt(el.dataset.tactical));
 for(const id of ['a','b']){const field=$('ds-tactical-strategy-'+id);if(!field)continue;const old=field.value;const strategies=root.ACCTactical?.STRATEGIES||[];field.replaceChildren();for(const strat of strategies){const o=new Option(strat.name||tt(strat.id),strat.id);field.add(o)}field.value=strategies.some(s=>s.id===old)?old:DEFAULT_BUILDING_STRATEGY;}
 for(const id of ['a','b']){const field=$('ds-tactical-counter-'+id);if(!field)continue;const old=field.value||'none';field.replaceChildren();for(const counter of root.ACCTactical?.FINAL_COUNTERS||['none'])field.add(new Option(tt(counter),counter));field.value=old;}
 if(simpleTab==='map')simpleRender();
}
function tacticalLabel(p){return p.game_name||p.name||String(p.id)}

// v4.95 quick planner is a UI layer on existing draft engine; it never saves/finalizes by itself.
let simpleTab='home',simpleSide='a',simplePhase='start_0_10',simpleSelected=null;
let simpleFinalEnabled={a:false,b:false},simpleConfirmed={a:false,b:false},simplePlanLanguage='it';
let simplePicks={a:new Map(),b:new Map()},simpleInitialized=new Set();
// Unsaved formations belong to one account, alliance and Friday in this browser.
// Only IDs, roles, tactical placements and revision checks are persisted.
const LOCAL_DRAFT_PREFIX='acc.ds.local-draft.v1:';
const LOCAL_DRAFT_WORDS={
 it:['Hai una bozza DS su questo dispositivo.','Riprendi bozza','Scarta bozza','Scartare la bozza locale? Le formazioni salvate su ACC non cambieranno.','Bozza ripresa. Ricontrolla disponibilità e assegnazioni prima di confermare.','Il browser non è riuscito a salvare la bozza su questo dispositivo.','La bozza locale è stata aggiornata in un’altra scheda. Le modifiche qui non vengono salvate in locale.','Confronta il piano più recente nell’archivio prima di salvare questa bozza.','Copia della bozza salvata su questo dispositivo.','Scartare la bozza locale di questo Team e aprire il piano dall’archivio?'],
 en:['A DS draft is saved on this device.','Resume draft','Discard draft','Discard this local draft? Lineups saved in ACC will not change.','Draft restored. Review availability and assignments before confirming.','The browser could not save the draft on this device.','The local draft was updated in another tab. Changes here are not saved locally.','Compare the latest plan in the archive before saving this draft.','A copy of the draft is saved on this device.','Discard this team’s local draft and open the plan from the archive?'],
 fr:['Un brouillon DS est enregistré sur cet appareil.','Reprendre le brouillon','Abandonner le brouillon','Abandonner le brouillon local ? Les formations enregistrées dans ACC ne changeront pas.','Brouillon repris. Vérifiez les disponibilités et les affectations avant de confirmer.','Le navigateur n’a pas pu enregistrer le brouillon sur cet appareil.','Le brouillon local a été modifié dans un autre onglet. Les changements ici ne sont pas enregistrés localement.','Comparez avec le dernier plan dans les archives avant d’enregistrer ce brouillon.','Copie du brouillon enregistrée sur cet appareil.','Abandonner le brouillon local de cette équipe et ouvrir le plan des archives ?'],
 es:['Hay un borrador de DS en este dispositivo.','Retomar borrador','Descartar borrador','¿Descartar el borrador local? Las formaciones guardadas en ACC no cambiarán.','Borrador recuperado. Revisa las disponibilidades y las asignaciones antes de confirmar.','El navegador no pudo guardar el borrador en este dispositivo.','El borrador local se actualizó en otra pestaña. Los cambios aquí no se guardan en local.','Compara el plan más reciente en el archivo antes de guardar el borrador.','Copia del borrador guardada en este dispositivo.','¿Descartar el borrador local de este equipo y abrir el plan del archivo?'],
 de:['Auf diesem Gerät ist ein DS-Entwurf gespeichert.','Entwurf fortsetzen','Entwurf verwerfen','Lokalen Entwurf verwerfen? In ACC gespeicherte Aufstellungen bleiben unverändert.','Entwurf geladen. Verfügbarkeiten und Zuweisungen vor dem Bestätigen prüfen.','Der Browser konnte den Entwurf auf diesem Gerät nicht speichern.','Der lokale Entwurf wurde in einem anderen Tab aktualisiert. Änderungen hier werden nicht lokal gespeichert.','Vergleiche vor dem Speichern den neuesten Plan im Archiv.','Kopie des Entwurfs auf diesem Gerät gespeichert.','Lokalen Entwurf für dieses Team verwerfen und den Plan aus dem Archiv öffnen?']
};
const localDraftWords=()=>LOCAL_DRAFT_WORDS[(getContext()?.lang||'it').slice(0,2)]||LOCAL_DRAFT_WORDS.it;
const LOCAL_DRAFT_DAYS=8*86400000;
let localDraftScope='',localDraftRaw=null,localDraftStatus='',localDraftPending=null;
let localDraftSides={},localDraftRecovered={},localDraftSeq={a:0,b:0};
function resetLocalDraftState(){
 localDraftScope='';localDraftRaw=null;localDraftStatus='';localDraftPending=null;
 localDraftSides={};localDraftRecovered={};localDraftSeq={a:0,b:0};
}
function localDraftKey(){
 const c=getContext();
 if(!c?.userId||!officer(c)||!sameIdentity({allianceId:loadedAllianceId,week})||!week||week!==getWeek())return '';
 return LOCAL_DRAFT_PREFIX+encodeURIComponent(c.userId)+':'+encodeURIComponent(c.allianceId);
}
const localRevision=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const draftBuilding=key=>typeof key==='string'&&(key==='unassigned'||Object.hasOwn(root.ACCTactical?.BUILDINGS||{},key));
function decodeLocalPickList(rows,members){
 if(!Array.isArray(rows)||rows.length>30)return new Map();
 const picks=new Map();let starters=0,reserves=0;
 for(const row of rows){
  if(!Array.isArray(row)||!members.has(row[0])||picks.has(row[0]))continue;
  if(row[1]==='starter'&&starters<20){picks.set(row[0],'starter');starters++;}
  else if(row[1]==='reserve'&&reserves<10){picks.set(row[0],'reserve');reserves++;}
 }
 return picks;
}
function decodeLocalPlan(saved,starters){
 if(!saved||!starters.length||!root.ACCTactical?.PHASES)return null;
 const roster=new Map(starters.map(p=>[p.id,p]));
 const phases={};
 for(const phase of root.ACCTactical.PHASES){
  const rows=saved.phases?.[phase];
  if(!Array.isArray(rows)||rows.length!==starters.length)return null;
  const seen=new Set();phases[phase]=[];
  for(const entry of rows){
   const p=roster.get(entry?.playerId);
   if(!p||seen.has(p.id)||!draftBuilding(entry.building))return null;
   seen.add(p.id);
   phases[phase].push({playerId:p.id,name:p.game_name||p.id,building:entry.building,slot:phases[phase].length,manual:Boolean(entry.manual),
    additionalBuildings:[...new Set((Array.isArray(entry.additionalBuildings)?entry.additionalBuildings:[]).filter(key=>draftBuilding(key)&&key!=='unassigned'&&key!==entry.building))].slice(0,2)});
  }
 }
 return {strategyId:typeof saved.strategyId==='string'&&saved.strategyId.length<=80?saved.strategyId:'manual',finalCounter:'none',phases};
}
function readLocalDraft(){
 const key=localDraftKey();if(!key)return;
 localDraftScope=key;
 try{
  localDraftRaw=localStorage.getItem(key);if(!localDraftRaw)return;
  if(localDraftRaw.length>48000)throw Error('Local draft payload too large');
  const draft=JSON.parse(localDraftRaw),now=Date.now();
  if(draft?.version!==1||draft.week!==week||!Number.isFinite(draft.updated)||draft.updated>now+300000||now-draft.updated>LOCAL_DRAFT_DAYS){localStorage.removeItem(key);localDraftRaw=null;return;}
  if(['a','b'].some(side=>Array.isArray(draft.sides?.[side]?.picks)&&battleCanEdit(week,side)))localDraftPending=draft;
  else{localStorage.removeItem(key);localDraftRaw=null;}
 }catch{localDraftStatus='unavailable';}
}
function persistLocalDraft(){
 const key=localDraftKey();if(!key||key!==localDraftScope||localDraftPending)return false;
 try{
  if(localStorage.getItem(key)!==localDraftRaw){localDraftStatus='otherTab';return false;}
  const raw=Object.keys(localDraftSides).length?JSON.stringify({version:1,week,updated:Date.now(),side:simpleSide,sides:localDraftSides}):null;
  if(raw)localStorage.setItem(key,raw);else localStorage.removeItem(key);
  localDraftRaw=raw;localDraftStatus=raw?'saved':'';
  return true;
 }catch{localDraftStatus='unavailable';return false;}
}
function syncTacticalPlanStarters(prev,starters){
 if(!prev||!starters.length||!root.ACCTactical?.PHASES)return null;
 const phases={};
 for(const ph of root.ACCTactical.PHASES){
  const byId=new Map((prev.phases?.[ph]||[]).map(r=>[r.playerId,r]));
  phases[ph]=starters.map((p,i)=>{
   const kept=byId.get(p.id);
   return kept?{...kept,name:p.game_name||p.name||p.id,slot:i}:{playerId:p.id,name:p.game_name||p.name||p.id,building:'unassigned',slot:i,manual:true};
  });
 }
 return {...prev,phases};
}
function draftAvailability(){
 return JSON.stringify([...(signupReviewed||[])].sort(([a],[b])=>String(a).localeCompare(String(b))));
}
function recordLocalDraft(side){
 if(!localDraftScope||localDraftScope!==localDraftKey()||localDraftPending||!battleCanEdit(week,side))return;
 const picks=[...(simplePicks[side]||new Map())];
 const starters=picks.filter(([,role])=>role==='starter').map(([id])=>id);
 let plan=null;
 if(starters.length&&tacticalPlans?.[side]){
  const members=new Map(allRoster.map(p=>[p.id,p]));
  const synced=syncTacticalPlanStarters(tacticalPlans[side],starters.map(id=>members.get(id)||{id,game_name:id}));
  if(synced)plan={strategyId:synced.strategyId,phases:Object.fromEntries(root.ACCTactical.PHASES.map(phase=>[phase,(synced.phases[phase]||[]).map(({playerId,building,manual,additionalBuildings})=>({playerId,building,manual,additionalBuildings}))]))};
 }
 localDraftSides[side]={picks,plan,availability:draftAvailability(),finalEnabled:Boolean(simpleFinalEnabled[side]),confirmedRevision:localRevision(confirmedRevision[side]),
  battleRevision:Object.hasOwn(localDraftRecovered,side)?localDraftRecovered[side]:battleRevisionIdentity===loadedAllianceId+'|'+week?localRevision(battleRevisions[side]):null};
 localDraftSeq[side]++;
 persistLocalDraft();renderLocalDraftNotice();
}
function forgetLocalDraftSide(side,expected=localDraftSeq[side]){
 if(expected!==localDraftSeq[side])return;
 delete localDraftRecovered[side];
 if(Object.hasOwn(localDraftSides,side)){delete localDraftSides[side];persistLocalDraft();}
}
// A stale, partial or ambiguous draft still requires an explicit decision.
function canAutoResume(draft){
 if(!draft||signupPending||signupFailed||battleRevisionIdentity!==loadedAllianceId+'|'+week)return false;
 const roster=new Map(allRoster.map(p=>[p.id,p])),used=new Set();
 let total=0;
 for(const side of ['a','b']){
  const saved=draft.sides?.[side];
  if(confirmedRevision[side]===null)return false;
  const picks=saved?decodeLocalPickList(saved.picks,roster):simplePicks[side];
  if(saved){
   if(saved.availability!==draftAvailability()||!battleCanEdit(week,side)||!picks.size||picks.size!==saved.picks.length||
    saved.confirmedRevision!==confirmedRevision[side]||saved.battleRevision!==battleRevisions[side])return false;
   if([...picks.keys()].some(id=>!signupEligible(id,side)))return false;
   const starters=[...picks].filter(([,role])=>role==='starter').map(([id])=>roster.get(id));
   if(saved.plan&&!decodeLocalPlan(saved.plan,starters))return false;
   total+=picks.size;
  }
  for(const id of picks.keys()){if(used.has(id))return false;used.add(id)}
 }
 return total>0;
}
function resumeLocalDraft(){
 const draft=localDraftPending,key=localDraftKey();
 if(!draft||!key||key!==localDraftScope)return;
 try{if(localStorage.getItem(key)!==localDraftRaw){localDraftStatus='otherTab';renderLocalDraftNotice();return;}}catch{localDraftStatus='unavailable';renderLocalDraftNotice();return;}
 const roster=new Map(allRoster.map(p=>[p.id,p]));
 const events={a:{starters:[],reserves:[]},b:{starters:[],reserves:[]}};
 const restored=[];
 for(const side of ['a','b']){
  const saved=draft.sides?.[side];
  if(!saved||!Array.isArray(saved.picks)||!battleCanEdit(week,side))continue;
  const picks=decodeLocalPickList(saved.picks,roster);
  simplePicks[side]=picks;simpleInitialized.add(side);
  const event={starters:[],reserves:[]};
  for(const [id,role] of picks)event[role==='starter'?'starters':'reserves'].push(roster.get(id));
  events[side]=event;
  const plan=decodeLocalPlan(saved.plan,event.starters);
  if(plan){if(!tacticalPlans)tacticalPlans={};tacticalPlans[side]=plan;}
  simpleConfirmed[side]=false;simpleFinalEnabled[side]=Boolean(plan&&saved.finalEnabled);
  confirmedRevision[side]=localRevision(saved.confirmedRevision);
  localDraftRecovered[side]=localRevision(saved.battleRevision);
  localDraftSides[side]=saved;restored.push(side);
 }
 if(!restored.length)return;
 if(tacticalPlans)generated={result:{events,complete:true,metrics:{},excluded:[],errors:[],warnings:[]},starters:Math.max(events.a.starters.length,events.b.starters.length),reserves:Math.max(events.a.reserves.length,events.b.reserves.length),identity:saveIdentity()};
 simpleSide=restored.includes(draft.side)?draft.side:restored[0];
 simpleTab=tacticalPlans?.[simpleSide]?'map':'team';simplePhase='start_0_10';simpleSelected=null;
 localDraftPending=null;localDraftStatus='saved';
 setSaveButtons();simpleRender();setSimpleStatus(localDraftWords()[4]);
}
function discardLocalDraft(){
 const key=localDraftKey();
 if(!localDraftPending||key!==localDraftScope||!window.confirm(localDraftWords()[3]))return;
 try{
  if(localStorage.getItem(key)!==localDraftRaw){localDraftStatus='otherTab';renderLocalDraftNotice();return;}
  localStorage.removeItem(key);localDraftRaw=null;localDraftPending=null;localDraftStatus='';simpleRender();
 }catch{localDraftStatus='unavailable';renderLocalDraftNotice();}
}
function renderLocalDraftNotice(){
 const content=$('ds-simple-content');if(!content?.parentNode)return;
 let host=$('ds-local-draft-notice');
 if(!host){host=document.createElement('section');host.id='ds-local-draft-notice';host.className='ds-lab-postclose-notice';host.setAttribute('aria-live','polite');content.before(host);}
 const visible=Boolean(officer(getContext())&&(localDraftPending||localDraftStatus));
 host.hidden=!visible;
 if(!visible){if(host.firstChild)host.replaceChildren();return;}
 const words=localDraftWords(),marker=String(Boolean(localDraftPending))+'|'+localDraftStatus+'|'+(getContext()?.lang||'it');
 if(host.dataset.localDraftMarker===marker&&host.firstChild)return;
 host.dataset.localDraftMarker=marker;host.replaceChildren();
 if(localDraftPending){
  host.append(textNode('strong',words[0]));
  const resume=textNode('button',words[1],'primary');resume.type='button';resume.onclick=resumeLocalDraft;
  const discard=textNode('button',words[2],'secondary');discard.type='button';discard.onclick=discardLocalDraft;
  host.append(resume,discard);
 }
 if(localDraftStatus)host.append(textNode('p',words[{unavailable:5,otherTab:6,saved:8}[localDraftStatus]],'muted small'));
}

// Shared battle plan archive is separate from DS attendance/history.
let battleArchive=[],archiveLoadedFor='',battleRevisions={a:0,b:0},battleRevisionIdentity='',archiveSelected=null,archiveLanguage='it',archiveBusy=false,archiveWeek='';
const ARCHIVE_LANG={it:{archive:'Archivio piani di battaglia',saved:'Piano salvato su ACC',save:'Salva piano di battaglia',load:'Apri piano',edit:'Modifica piano',locked:'Bloccato · solo lettura',editable:'Modificabile fino all’inizio del Team',empty:'Nessun piano salvato',failed:'Archivio non disponibile',saving:'Salvataggio...',conflict:'Un altro ufficiale ha aggiornato il piano. Ricarica l’archivio.',week:'Venerdì',refresh:'Aggiorna archivio',filterWeek:'Settimana del venerdì',delete:'Elimina piano',confirmDelete:'Eliminare definitivamente il piano di TEAM {team} di venerdì {date}? Questa operazione non può essere annullata.',deleted:'Piano eliminato',deleteFailed:'Impossibile eliminare il piano. Verifica i permessi del database e riprova.',changed:'Il piano è stato aggiornato da un altro ufficiale. Ricarica l’archivio.'},en:{archive:'Battle plan archive',saved:'Plan saved on ACC',save:'Save battle plan',load:'Open plan',edit:'Edit plan',locked:'Locked · read only',editable:'Editable until team start',empty:'No saved plans',failed:'Archive unavailable',saving:'Saving...',conflict:'Another officer changed this plan. Reload the archive.',week:'Friday',refresh:'Refresh archive',filterWeek:'Friday week',delete:'Delete plan',confirmDelete:'Permanently delete TEAM {team} plan for Friday {date}? This cannot be undone.',deleted:'Plan deleted',deleteFailed:'Unable to delete plan. Check database permissions.',changed:'Another officer updated this plan. Refresh the archive.'},fr:{archive:'Archives des plans de bataille',saved:'Plan enregistré',save:'Enregistrer le plan',load:'Ouvrir le plan',edit:'Modifier le plan',locked:'Verrouillé · lecture seule',editable:'Modifiable jusqu’au reset du jeudi',empty:'Aucun plan enregistré',failed:'Archives indisponibles',saving:'Enregistrement...',conflict:'Plan modifié par un autre officier.',week:'Vendredi',refresh:'Actualiser',filterWeek:'Semaine du vendredi',delete:'Supprimer le plan',confirmDelete:'Supprimer définitivement le plan TEAM {team} du vendredi {date} ? Action irréversible.',deleted:'Plan supprimé',deleteFailed:'Suppression impossible. Vérifiez les autorisations.',changed:'Un autre officier a modifié ce plan. Actualisez.'},es:{archive:'Archivo de planes de batalla',saved:'Plan guardado',save:'Guardar plan',load:'Abrir plan',edit:'Editar plan',locked:'Bloqueado · solo lectura',editable:'Editable hasta el reinicio del jueves',empty:'No hay planes guardados',failed:'Archivo no disponible',saving:'Guardando...',conflict:'Otro oficial cambió el plan.',week:'Viernes',refresh:'Actualizar',filterWeek:'Semana del viernes',delete:'Eliminar plan',confirmDelete:'¿Eliminar definitivamente el plan TEAM {team} del viernes {date}? No se puede deshacer.',deleted:'Plan eliminado',deleteFailed:'No se pudo eliminar. Comprueba los permisos.',changed:'Otro oficial actualizó el plan. Recarga.'},de:{archive:'Schlachtplan-Archiv',saved:'Plan gespeichert',save:'Schlachtplan speichern',load:'Plan öffnen',edit:'Plan bearbeiten',locked:'Gesperrt · nur lesen',editable:'Bis zum Donnerstag-Reset bearbeitbar',empty:'Keine gespeicherten Pläne',failed:'Archiv nicht verfügbar',saving:'Speichere...',conflict:'Ein anderer Offizier hat den Plan geändert.',week:'Freitag',refresh:'Archiv aktualisieren',filterWeek:'Freitagswoche',delete:'Plan löschen',confirmDelete:'TEAM {team}-Plan für Freitag {date} endgültig löschen? Dies kann nicht rückgängig gemacht werden.',deleted:'Plan gelöscht',deleteFailed:'Löschen fehlgeschlagen. Berechtigungen prüfen.',changed:'Ein anderer Offizier hat den Plan geändert. Archiv aktualisieren.'}};
function al(k){const lang=(getContext()?.lang||'it').slice(0,2);return (ARCHIVE_LANG[lang]||ARCHIVE_LANG.it)[k]||ARCHIVE_LANG.it[k]||k}
function serverCutoff(friday,offset=-120){const stamp=Date.parse(friday+'T00:00:00Z');return stamp-86400000-Number(offset)*60000}
// Registration lock and tactical-plan deadline are deliberately independent.
function battleCanEdit(friday,side='b'){
 if(!friday||!['a','b'].includes(String(side).toLowerCase()))return false;
 const slot=String(side).toLowerCase(),time=String(schedule?.['slot_'+slot+'_time']||(slot==='a'?'09:00':'18:00')).slice(0,5);
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return false;
 const offset=Number(schedule?.server_utc_offset_minutes??-120);
 return Date.now()<Date.parse(friday+'T'+time+':00Z')-offset*60000;
}
function registrationClosed(){return locked||Date.now()>=serverCutoff(week,Number(schedule?.server_utc_offset_minutes??-120))}
function postCloseManual(){return registrationClosed()&&(battleCanEdit(week,'a')||battleCanEdit(week,'b'))}
let cutoffTimer=null,manualWindow=false;
function rebuildAvailability(){
 manualWindow=postCloseManual();
 manualRosterFallback=signupReviewed.size===0;
 const full=manualWindow||manualRosterFallback;
 loaded=allRoster.filter(p=>full||['a','b','both'].includes(signupChoice(signupReviewed,p.id)))
  .map(p=>({...p,availability:full?'both':signupChoice(signupReviewed,p.id)}));
}
function syncAvailability(){
 if(!signupReviewed||!schedule||week!==getWeek()||!sameIdentity({allianceId:loadedAllianceId,week}))return;
 if(manualWindow!==postCloseManual()){
  rebuildAvailability();
  if(simpleTab==='team')simpleRender();
  else renderSignupNotice();
  setSaveButtons();
  return true;
 }
}
function watchCutoff(){
 if(cutoffTimer!==null)clearTimeout(cutoffTimer);
 cutoffTimer=null;
 if(!schedule||!week||typeof setTimeout!=='function')return;
 const offset=Number(schedule.server_utc_offset_minutes??-120);
 const dates=[serverCutoff(week,offset),...['a','b'].map(side=>{
  const time=String(schedule['slot_'+side+'_time']||(side==='a'?'09:00':'18:00')).slice(0,5);
  return Date.parse(week+'T'+time+':00Z')-offset*60000;
 })];
 const now=Date.now(),next=Math.min(...dates.filter(x=>x>now));
 if(Number.isFinite(next))cutoffTimer=setTimeout(()=>{
  cutoffTimer=null;
  if(!syncAvailability()&&simpleTab==='team')simpleRender();
  watchCutoff();
 },next-now+25);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncAvailability();watchCutoff()}});

const POST_CLOSE_HELP={it:'Iscrizioni chiuse. Puoi ancora scegliere manualmente titolari e riserve, assegnare gli edifici e salvare il piano fino all’inizio del rispettivo Team. Le iscrizioni rimangono bloccate.',en:'Registrations are closed. Officers can still select a lineup manually, assign buildings and save the plan until each team starts. Sign-ups remain locked.',fr:'Inscriptions closes. Les officiers peuvent encore choisir les joueurs, attribuer les bâtiments et enregistrer le plan jusqu’au départ de chaque équipe.',es:'Inscripciones cerradas. Los oficiales aún pueden elegir jugadores, asignar edificios y guardar el plan hasta el inicio de cada equipo.',de:'Anmeldungen geschlossen. Offiziere können Teams manuell wählen, Gebäude zuweisen und den Plan bis zum jeweiligen Start speichern.'};
function postCloseHelp(){const lang=(getContext()?.lang||'it').slice(0,2);return POST_CLOSE_HELP[lang]||POST_CLOSE_HELP.it;}
function battleSnapshot(side){const event=generated?.result?.events?.[side],plan=tacticalPlans?.[side];if(!event||!event.starters?.length||!plan||!simpleConfirmed[side])throw Error('Select starters and confirm the tactical plan before saving');
const person=p=>({id:p.id,name:p.game_name||p.name||p.id,t1_power:Number(p.t1_power)||0});
const models={};const before=simplePlanLanguage;try{for(const lang of ['it','en','fr','es','de']){simplePlanLanguage=lang;models[lang]=simplePlanModel(side)}}finally{simplePlanLanguage=before}
return {schema:'ACC_BATTLE_PLAN_V1',starters:event.starters.map(person),reserves:event.reserves.map(person),phases:structuredClone(plan.phases),phase3Enabled:Boolean(simpleFinalEnabled[side]),models,language:before,serverUtcOffsetMinutes:Number(schedule?.server_utc_offset_minutes??-120)};
}
let syncMonitor=null;
async function fetchBattleArchive(){const token=request,identity=saveIdentity();if(!identity.allianceId||!officer(getContext()))return;archiveBusy=true;try{const {data,error}=await timedPlannerRead(getClient().from('acc_ds_battle_plans').select('alliance_id,event_friday,team,plan,revision,updated_at').eq('alliance_id',identity.allianceId).order('event_friday',{ascending:false}).order('team',{ascending:true}).limit(24));if(error)throw error;if(token!==request||!sameIdentity(identity))return;
 archiveMore=data.length===24;battleArchive=data||[];archiveLoadedFor=identity.allianceId;// A list refresh must NEVER advance the revision of an open, possibly stale editor.
const revisionIdentity=identity.allianceId+'|'+identity.week;
if(battleRevisionIdentity!==revisionIdentity){battleRevisions={a:0,b:0};for(const row of battleArchive.filter(r=>r.event_friday===week))battleRevisions[row.team]=Number(row.revision)||0;battleRevisionIdentity=revisionIdentity}}catch(error){if(token!==request||!sameIdentity(identity))return;console.warn('Battle archive load error',error);setSimpleStatus(al('failed')+': '+(error.message||error))}finally{if(token===request){archiveBusy=false;simpleRender()}}}
let archiveMore=false;
async function earlierPlans(){
 if(archiveBusy||!archiveMore||!battleArchive.length)return;
 const token=request,identity=saveIdentity(),offset=battleArchive.length;
 archiveBusy=true;
 try{
  const {data,error}=await timedPlannerRead(getClient().from('acc_ds_battle_plans')
   .select('alliance_id,event_friday,team,plan,revision,updated_at').eq('alliance_id',identity.allianceId)
   .order('event_friday',{ascending:false}).order('team',{ascending:true}).range(offset,offset+23));
  if(token!==request||!sameIdentity(identity))return;
  if(error)throw error;
  const older=data.filter(x=>!battleArchive.some(r=>r.event_friday===x.event_friday&&r.team===x.team));
  battleArchive.push(...older);archiveMore=data.length===24&&older.length>0;
  if(older.length){archiveWeek=older[0].event_friday;archiveSelected=null}
 }catch{if(token===request)setSimpleStatus(al('failed'))}
 finally{if(token===request){archiveBusy=false;simpleRender()}}
}
async function saveBattlePlan(side){
 if(!simpleAllowed()||!battleCanEdit(week,side)||archiveBusy)return;
 const identity=saveIdentity(),client=getClient(),userId=getContext()?.userId,token=request;
 const valid=()=>token===request&&sameIdentity(identity)&&userId===getContext()?.userId;
 if(!client)return;
 const savingText=al('saving');archiveBusy=true;setSimpleStatus(savingText);
 try{
  const team=generated?.result?.events?.[side];
  if(!team||!await signupsPermitConfirmation(side,[...team.starters,...team.reserves].map(p=>p.id))||!valid())return;
  const checked=signupSeq,revision=localDraftSeq[side];
  const plan=battleSnapshot(side);
  const expected=Object.hasOwn(localDraftRecovered,side)?localDraftRecovered[side]:battleRevisions[side]||0;
  const latest=await timedPlannerRead(client.from('acc_ds_battle_plans').select('revision').eq('alliance_id',identity.allianceId).eq('event_friday',identity.week).eq('team',side));
  if(!valid())return;
  if(latest.error)throw latest.error;
  const actual=Number(latest.data?.[0]?.revision)||0;
  if(expected===null&&actual>0){setSimpleStatus(localDraftWords()[7]);return;}
  if(actual!==(expected??0)){setSimpleStatus(al('conflict')+' '+conflictDetails('battle'));return;}
  if(!battleCanEdit(identity.week,side)){setSimpleStatus(al('locked'));return}
  if(checked!==signupSeq||revision!==localDraftSeq[side]){
   setSimpleStatus(signupPending?signupWords()[0]+' '+signupWords()[1]:signupWords()[5]);return;
  }
  const {data,error}=await client.rpc('acc_ds_save_battle_plan',{p_alliance_id:identity.allianceId,p_event_friday:identity.week,p_team:side,p_plan:plan,p_expected_revision:expected??0});
  if(!valid())return;
  if(error)throw error;
  battleRevisions[side]=Number(data);delete localDraftRecovered[side];void syncMonitor?.check();
  if(revision===localDraftSeq[side])forgetLocalDraftSide(side,revision);
  else if(Object.hasOwn(localDraftSides,side))recordLocalDraft(side);
  setSimpleStatus(al('saved'));await fetchBattleArchive();
  if(!valid())return;
  if(battleArchive.some(r=>r.event_friday===identity.week&&r.team==='a')&&battleArchive.some(r=>r.event_friday===identity.week&&r.team==='b')){
   const sync=await client.rpc('acc_ds_sync_rotation_exclusions',{p_alliance_id:identity.allianceId,p_event_friday:identity.week});
   if(valid()&&sync.error){console.warn('Rotation snapshot not saved',sync.error);setSimpleStatus(al('saved')+' · '+sync.error.message);}
  }
 }catch(error){if(valid()){console.warn('Battle plan save error',error);setSimpleStatus(error.code==='40001'?al('conflict')+' '+conflictDetails('battle'):(error.message||al('failed')));}}
 finally{
  archiveBusy=false;
  if(valid()&&$('ds-simple-status')?.textContent===savingText)setSimpleStatus(al('failed'));
 }
}
const CONFLICT_GUIDE={
 it:{battle:'La tua bozza resta aperta e non è stata sovrascritta. Apri l’archivio per confrontare le modifiche; ricarica il piano aggiornato prima di un nuovo salvataggio.',draft:'La tua composizione rimane visibile e non è stata salvata. Ricarica le iscrizioni per consultare la versione aggiornata prima di riprovare.'},
 en:{battle:'Your unsaved plan remains open. Compare it with the archive, then load the latest plan before saving again.',draft:'Your unsaved lineup remains visible. Reload registrations to review the latest draft before saving again.'},
 fr:{battle:'Votre plan local reste ouvert. Comparez-le aux archives puis chargez la version récente avant de sauvegarder.',draft:'Votre composition locale reste visible. Rechargez les inscriptions avant une nouvelle sauvegarde.'},
 es:{battle:'Tu plan local sigue abierto. Compáralo con el archivo y carga la última versión antes de guardar.',draft:'Tu formación local sigue visible. Recarga inscripciones antes de intentar guardar otra vez.'},
 de:{battle:'Dein lokaler Plan bleibt geöffnet. Vergleiche ihn mit dem Archiv und lade die neueste Version vor erneutem Speichern.',draft:'Deine lokale Aufstellung bleibt sichtbar. Lade die Anmeldungen neu, bevor du erneut speicherst.'}
};
function conflictDetails(kind){const lang=(getContext()?.lang||'it').slice(0,2);return (CONFLICT_GUIDE[lang]||CONFLICT_GUIDE.it)[kind]}
function restoreBattlePlan(row){if(localDraftPending)return;if(row.event_friday!==week||!battleCanEdit(row.event_friday,row.team)||!officer(getContext())||!sameIdentity({allianceId:loadedAllianceId,week})){setSimpleStatus(al('locked'));return}const snap=row.plan;const byId=new Map(loaded.map(p=>[p.id,p]));const events={};for(const slot of ['a','b']){const previous=generated?.result?.events?.[slot];events[slot]=previous||{starters:[],reserves:[]}};
const roster=type=>(snap[type]||[]).map(p=>byId.get(p.id)).filter(Boolean);if(roster('starters').length!==snap.starters.length||roster('reserves').length!==snap.reserves.length){setSimpleStatus('Giocatori non più disponibili: il piano storico resta consultabile.');return}
 if(Object.hasOwn(localDraftSides,row.team)&&!window.confirm(localDraftWords()[9]))return;
 forgetLocalDraftSide(row.team);
 events[row.team]={starters:roster('starters'),reserves:roster('reserves')};generated={result:{events,complete:true,errors:[],warnings:[],excluded:[],metrics:{}},starters:events[row.team].starters.length,reserves:events[row.team].reserves.length,identity:saveIdentity()};tacticalPlans=tacticalPlans||{};tacticalPlans[row.team]={strategyId:'manual',finalCounter:'none',phases:structuredClone(snap.phases)};simpleConfirmed[row.team]=true;simpleFinalEnabled[row.team]=Boolean(snap.phase3Enabled);battleRevisions[row.team]=row.revision;simplePicks[row.team]=new Map([...events[row.team].starters.map(p=>[p.id,'starter']),...events[row.team].reserves.map(p=>[p.id,'reserve'])]);simpleInitialized.add(row.team);simpleSide=row.team;simpleTab='preview';simplePlanLanguage=snap.language||'it';setSimpleStatus('');simpleRender()}
async function deleteBattlePlan(row){
 if(archiveBusy||!officer(getContext())||!row)return;
 const message=al('confirmDelete').replace('{team}',row.team.toUpperCase()).replace('{date}',row.event_friday);
 if(!window.confirm(message))return;
 const allianceId=getContext()?.allianceId;
 if(!allianceId||allianceId!==row.alliance_id)return;
 archiveBusy=true;
 try{
  // Exact alliance, Friday, Team and revision, preventing accidental or stale deletion.
  const {data,error}=await getClient().from('acc_ds_battle_plans').delete()
   .eq('alliance_id',allianceId).eq('event_friday',row.event_friday)
   .eq('team',row.team).eq('revision',row.revision)
   .select('event_friday,team,revision');
  if(error)throw error;
  if(!data||data.length!==1){setSimpleStatus(al('changed'));return}
  battleArchive=battleArchive.filter(x=>!(x.event_friday===row.event_friday&&x.team===row.team));
  if(archiveSelected===row.event_friday+'|'+row.team)archiveSelected=null;
  if(row.event_friday===week)battleRevisions[row.team]=0;
  if(!battleArchive.some(x=>x.event_friday===archiveWeek))archiveWeek=battleArchive[0]?.event_friday||'';
  setSimpleStatus(al('deleted'));
 }catch(error){console.warn('Battle plan deletion error',error);setSimpleStatus(al('deleteFailed')+(error.message?' · '+error.message:''))}
 finally{archiveBusy=false;simpleRender()}
}
function renderBattleArchive(host){labBack(host,'home');if(!officer(getContext())){host.replaceChildren();return}const headline=textNode('h3',al('archive'));host.append(headline);const refresh=textNode('button',al('refresh'));refresh.className='secondary';refresh.type='button';refresh.disabled=archiveBusy;refresh.onclick=fetchBattleArchive;host.append(refresh);
if(archiveMore){
 const more=textNode('button',({it:'Carica piani precedenti',en:'Load earlier plans',fr:'Plans précédents',de:'Ältere Pläne',es:'Planes anteriores'})[getContext()?.lang]||'Older plans','secondary');
 more.type='button';more.onclick=earlierPlans;more.disabled=archiveBusy;host.append(more);
}
if(archiveLoadedFor!==getContext()?.allianceId){host.append(textNode('p',al('refresh'),'muted'));return}if(!battleArchive.length){host.append(textNode('p',al('empty'),'muted'));return}
const dates=[...new Set(battleArchive.map(row=>row.event_friday))].sort().reverse();
if(!dates.includes(archiveWeek)){archiveWeek=dates[0];archiveSelected=null}
const weekLabel=document.createElement('label');weekLabel.className='ds-battle-archive-week';weekLabel.append(textNode('strong',al('filterWeek')));
const weekPicker=document.createElement('select');weekPicker.setAttribute('aria-label',al('filterWeek'));
for(const friday of dates)weekPicker.add(new Option(friday,friday));
weekPicker.value=archiveWeek;
weekPicker.onchange=()=>{archiveWeek=weekPicker.value;archiveSelected=null;simpleRender()};
weekLabel.append(weekPicker);host.append(weekLabel);
const picker=document.createElement('div');picker.className='ds-battle-archive-grid';for(const row of battleArchive.filter(x=>x.event_friday===archiveWeek)){const button=textNode('button',row.event_friday+' · TEAM '+row.team.toUpperCase()+' · '+(!battleCanEdit(row.event_friday,row.team)?al('locked'):al('editable')));button.type='button';const archiveKey=row.event_friday+'|'+row.team;const isOpen=archiveSelected===archiveKey;button.className='secondary ds-battle-archive-toggle'+(isOpen?' active':'');button.setAttribute('aria-expanded',String(isOpen));button.setAttribute('aria-controls','ds-battle-archive-details');button.onclick=()=>{archiveSelected=archiveSelected===archiveKey?null:archiveKey;simpleRender()};picker.append(button)}host.append(picker);
const row=battleArchive.find(x=>x.event_friday+'|'+x.team===archiveSelected);if(!row)return;const section=document.createElement('section');section.id='ds-battle-archive-details';section.className='ds-preview-export';section.append(textNode('h4',row.event_friday+' · TEAM '+row.team.toUpperCase()));const label=document.createElement('label');label.append(textNode('span','Lingua · Language'));const sel=document.createElement('select');for(const id of ['it','en','fr','es','de'])sel.add(new Option(id.toUpperCase(),id));sel.value=archiveLanguage;sel.onchange=()=>{archiveLanguage=sel.value;simpleRender()};label.append(sel);section.append(label);
const canvas=document.createElement('canvas');canvas.className='ds-plan-graphic-canvas';const model=row.plan?.models?.[archiveLanguage]||row.plan?.models?.it;if(model&&root.ACCBattlePlanImage?.draw)root.ACCBattlePlanImage.draw(canvas,model);section.append(canvas);
const actions=document.createElement('div');actions.className='ds-lineups-controls';for(const format of ['png','jpg']){const b=textNode('button',format.toUpperCase());b.type='button';b.className='secondary';b.onclick=()=>root.ACCBattlePlanImage?.download(canvas,format,'ACC_DS_'+row.event_friday+'_TEAM_'+row.team.toUpperCase());actions.append(b)}
if(row.event_friday===week&&battleCanEdit(week,row.team)){const edit=textNode('button',al('edit'));edit.type='button';edit.className='primary';edit.onclick=()=>restoreBattlePlan(row);actions.append(edit)}
const remove=textNode('button',al('delete'));remove.type='button';remove.className='secondary ds-battle-plan-delete';remove.disabled=archiveBusy;remove.onclick=()=>deleteBattlePlan(row);actions.append(remove);
section.append(actions);host.append(section);
}

const simpleLanguages={
 it:{team:'Squadra',map:'Mappa',preview:'Anteprima',empty:'Carica le iscrizioni per iniziare.',names:'Scegli Titolare, Riserva o Nessuno.',starter:'Titolare',reserve:'Riserva',none:'Nessuno',auto:'Compilazione automatica',apply:'Compilazione manuale · Applica squadra',create:'Genera assegnazioni con la strategia',missing:'Puoi selezionare fino a 20 titolari e 10 riserve per Team.',select:'Trascina un giocatore su un edificio, oppure selezionalo e tocca l’edificio.',selectFirst:'Seleziona un titolare.',export:'Le esportazioni PNG sono disponibili nelle opzioni avanzate, sotto la mappa tattica.',noMap:'Completa le squadre e genera il piano tattico per visualizzare la mappa.',plan:'Strategia',counts:'Titolari / Riserve',moved:'Assegnazione modificata nella bozza. Non è stata salvata né confermata.',ready:'Bozza pronta: verifica le assegnazioni prima di confermare.',change:'Cambia la squadra dalle schede.',blocked:'Piano modificabile fino all’inizio del Team.',power:'Ordina per T1',name:'Ordina per nome'},
 en:{team:'Team',map:'Map',preview:'Preview',empty:'Load registrations to begin.',names:'Choose Starter, Reserve or None.',starter:'Starter',reserve:'Reserve',none:'None',auto:'Automatic lineup',apply:'Manual lineup · Apply selection',create:'Generate strategy assignments',missing:'You can select up to 20 starters and 10 reserves per Team.',select:'Drag a player onto a building, or select a player and tap a building.',selectFirst:'Select a starter.',export:'PNG exports are available in Advanced options, below the tactical map.',noMap:'Complete teams and generate the tactical plan to view the map.',plan:'Strategy',counts:'Starters / Reserves',moved:'Draft assignment changed; not saved or finalized.',ready:'Draft ready: review assignments before finalizing.',change:'Edit team using the tabs.',blocked:'Plan editable until team start.',power:'Sort by T1',name:'Sort by name'}
};
function st(k){const lang=(getContext()?.lang||'it').slice(0,2);return (simpleLanguages[lang]||simpleLanguages.it)[k]||simpleLanguages.it[k]||k}
function setSimpleStatus(message){const e=$('ds-simple-status');if(e)e.textContent=message||''}
function simpleAllowed(){return !localDraftPending&&officer(getContext())&&sameIdentity({allianceId:loadedAllianceId,week})&&battleCanEdit(week,simpleSide)}
function simpleSwitcher(parent,options,value,onChange){const bar=document.createElement('div');bar.className='ds-simple-switch';for(const [code,label] of options){const b=textNode('button',label);b.type='button';b.className=value===code?'active':'';b.onclick=()=>onChange(code);bar.append(b)}parent.append(bar)}

// ACC v5.22: stesse icone SVG lineari della Home, senza font/emoji diversi per sistema.
const labIconShapes={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 team:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2zM16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20"/>',
 map:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 preview:'<path d="M5 3h11l3 3v15H5zM15 3v4h4M8 12h8M8 16h8"/>',
 archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v12h14V9M10 14h4"/>',
 calendar:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9.2 9.2 0 0 1-4-.9L3 21l1.9-5.5a8.8 8.8 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3a8.5 8.5 0 0 1 8.5 8.5z"/><path d="M8 11.5h9M8 15h6"/>',
 save:'<path d="M4 3h14l3 3v15H3V3zM7 3v7h10V3M7 21v-8h10v8"/>',
 back:'<path d="m15 18-6-6 6-6"/>',
 arrow:'<path d="m9 18 6-6-6-6"/>'
};
function labIcon(kind){const el=document.createElement('span');el.className='ds-lab-icon';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="0 0 24 24" focusable="false">'+(labIconShapes[kind]||labIconShapes.preview)+'</svg>';return el}
function labLabelIcon(node,kind,label){node.replaceChildren(labIcon(kind),document.createTextNode(label));return node}

const labCopy={
 it:{home:'Panoramica',team:'Squadra',map:'Assegnazioni',preview:'Piano finale',archive:'Archivio',subtitle:'Scegli un Team per preparare il piano di battaglia.',resume:'Apri Team',starters:'Titolari',reserves:'Riserve',prepare:'Da preparare',progress:'In preparazione',done:'Assegnazioni confermate',stored:'Piano salvato',archiveHint:'Consulta i piani delle settimane precedenti',search:'Cerca un giocatore',emptySearch:'Nessun giocatore trovato',step:'Passaggio',back:'Indietro',pick:'Scegli i giocatori e passa alle assegnazioni',planHint:'Controlla il piano, esportalo o salvalo nell’archivio'},
 en:{home:'Overview',team:'Lineup',map:'Assignments',preview:'Final plan',archive:'Archive',subtitle:'Choose a Team to prepare a battle plan.',resume:'Open Team',starters:'Starters',reserves:'Reserves',prepare:'Not started',progress:'In progress',done:'Assignments confirmed',stored:'Plan saved',archiveHint:'Review previous weeks’ plans',search:'Search players',emptySearch:'No players found',step:'Step',back:'Back',pick:'Select players and continue to assignments',planHint:'Review, export, or save the battle plan'},
 fr:{home:'Vue générale',team:'Équipe',map:'Affectations',preview:'Plan final',archive:'Archives',subtitle:'Choisissez une équipe pour préparer le plan.',resume:'Ouvrir Team',starters:'Titulaires',reserves:'Réserves',prepare:'À préparer',progress:'En préparation',done:'Affectations confirmées',stored:'Plan enregistré',archiveHint:'Consulter les plans précédents',search:'Rechercher un joueur',emptySearch:'Aucun joueur trouvé',step:'Étape',back:'Retour',pick:'Choisissez les joueurs et poursuivez',planHint:'Vérifiez, exportez ou enregistrez le plan'},
 es:{home:'Resumen',team:'Equipo',map:'Asignaciones',preview:'Plan final',archive:'Archivo',subtitle:'Elige un equipo para preparar el plan.',resume:'Abrir Team',starters:'Titulares',reserves:'Reservas',prepare:'Pendiente',progress:'En preparación',done:'Asignaciones confirmadas',stored:'Plan guardado',archiveHint:'Consulta los planes anteriores',search:'Buscar jugador',emptySearch:'Ningún jugador encontrado',step:'Paso',back:'Volver',pick:'Elige jugadores y continúa',planHint:'Revisa, exporta o guarda el plan'},
 de:{home:'Übersicht',team:'Team',map:'Zuweisungen',preview:'Finaler Plan',archive:'Archiv',subtitle:'Wähle ein Team und erstelle den Plan.',resume:'Team öffnen',starters:'Starter',reserves:'Reserve',prepare:'Offen',progress:'In Bearbeitung',done:'Zuweisungen bestätigt',stored:'Plan gespeichert',archiveHint:'Frühere Pläne ansehen',search:'Spieler suchen',emptySearch:'Keine Spieler gefunden',step:'Schritt',back:'Zurück',pick:'Spieler wählen und fortfahren',planHint:'Plan prüfen, exportieren oder speichern'}};
const labPolish={
 it:{all:'Tutti',unassigned:'Da assegnare',chosen:'Selezionati',quickFilter:'Filtra giocatori',searchBuilding:'Cerca titolare per assegnazione',assigned:'Assegnati',pending:'Senza edificio',initial:'Edifici iniziali',finalSummary:'Riepilogo piano',finalHelp:'Controlla la formazione, scarica il piano grafico e salva la versione condivisa.',exportHint:'Anteprima grafica aggiornata con le assegnazioni correnti',resetFilter:'Cancella ricerca'},
 en:{all:'All',unassigned:'Unassigned',chosen:'Selected',quickFilter:'Filter players',searchBuilding:'Search starter to assign',assigned:'Assigned',pending:'Without building',initial:'Initial buildings',finalSummary:'Plan summary',finalHelp:'Review the lineup, export the graphic plan and save the shared version.',exportHint:'Graphic preview reflects current assignments',resetFilter:'Clear search'},
 fr:{all:'Tous',unassigned:'Non affectés',chosen:'Sélectionnés',quickFilter:'Filtrer les joueurs',searchBuilding:'Rechercher un titulaire',assigned:'Affectés',pending:'Sans bâtiment',initial:'Bâtiments initiaux',finalSummary:'Résumé du plan',finalHelp:'Vérifiez l’équipe, exportez le plan graphique et enregistrez la version partagée.',exportHint:'Aperçu mis à jour selon les affectations',resetFilter:'Effacer la recherche'},
 es:{all:'Todos',unassigned:'Sin asignar',chosen:'Seleccionados',quickFilter:'Filtrar jugadores',searchBuilding:'Buscar titular para asignar',assigned:'Asignados',pending:'Sin edificio',initial:'Edificios iniciales',finalSummary:'Resumen del plan',finalHelp:'Revisa el equipo, exporta el plan gráfico y guarda la versión compartida.',exportHint:'Vista gráfica actualizada con las asignaciones',resetFilter:'Borrar búsqueda'},
 de:{all:'Alle',unassigned:'Nicht zugewiesen',chosen:'Ausgewählt',quickFilter:'Spieler filtern',searchBuilding:'Starter für Zuweisung suchen',assigned:'Zugewiesen',pending:'Ohne Gebäude',initial:'Anfangsgebäude',finalSummary:'Planübersicht',finalHelp:'Aufstellung prüfen, Grafik exportieren und gemeinsamen Plan speichern.',exportHint:'Grafische Vorschau mit aktuellen Zuweisungen',resetFilter:'Suche löschen'}
};
function lp(k){const lang=(getContext()?.lang||'it').slice(0,2);return (labPolish[lang]||labPolish.it)[k]||labPolish.it[k]||k}
function labStat(label,value,max){const el=document.createElement('div');el.className='ds-lab-stat';el.append(textNode('strong',String(value)+(max!==undefined?' / '+max:'')),textNode('span',label));return el}
function labText(key){const lang=(getContext()?.lang||'it').slice(0,2);return (labCopy[lang]||labCopy.it)[key]||labCopy.it[key]||key}
function labOpenTab(tab,side){if(side)simpleSide=side;simpleTab=tab;setSimpleStatus('');simpleRender();if(tab==='archive'&&archiveLoadedFor!==getContext()?.allianceId)fetchBattleArchive()}
function labHero(host,number,title,help){
 const heading=document.createElement('div');heading.className='ds-lab-step-heading';
 const caption=textNode('span','TEAM '+simpleSide.toUpperCase()+' · '+labText('step')+' '+number+' / 3','ds-lab-step-count');
 const h=labLabelIcon(textNode('h4',''),{1:'team',2:'map',3:'preview'}[number],title);
 heading.append(caption,h);if(help)heading.append(textNode('p',help,'muted small'));host.append(heading);
 const trail=document.createElement('nav');trail.className='ds-lab-progress';trail.setAttribute('aria-label',labText('step'));
 for(const [index,key,tab] of [[1,'team','team'],[2,'map','map'],[3,'preview','preview']]){
  const reachable=index<=number;const el=document.createElement(reachable?'button':'span');
  el.className='ds-lab-progress-step'+(index===number?' is-current':index<number?' is-done':'');
  el.textContent=index+' · '+labText(key);
  if(reachable){el.type='button';el.disabled=index===number;el.addEventListener('click',()=>labOpenTab(tab));}
  if(index===number)el.setAttribute('aria-current','step');
  trail.append(el);
 }
 host.append(trail);
}
function labBack(host,tab){const bar=document.createElement('div');bar.className='ds-lab-back';const b=labLabelIcon(textNode('button',''),'back',labText('back'));b.type='button';b.className='secondary';b.onclick=()=>labOpenTab(tab);bar.append(b);host.append(bar)}
let labSearch='';
let labRosterFilter='all';
let labAssignmentSearch='';

// v5.33: automatic lineups are only a recommendation; official rosters remain manually confirmable.
const algorithmWords={
 it:{title:'Criteri algoritmo',hint:'Personalizza il suggerimento automatico, senza cambiare le formazioni salvate.',mode:'Priorità',balanced:'Equilibrio Team A/B',competitive:'Competitività T1',rotation:'Rotazione equa',exclude:'Priorità a chi è sotto 3 DS su 4 e agli esclusi recenti',strong:'Obiettivi convocati: Nucleo 10%, Forti 25%, Rotazione 65%; partecipazione 3/4 sempre attiva',groups:'Gruppi giocatori',saveGroups:'Salva gruppi',saved:'Gruppi salvati',automatic:'Suggerisci squadre A/B',historical:'Lo storico considera anche le battaglie registrate manualmente.',missingHistory:'Storico insufficiente: verifica le rotazioni manualmente.',excluded:'Esclusioni storiche (giocatori distinti)',matchmaking:'Matchmaking: formula di gioco non pubblica. Non è possibile garantire avversari più deboli modificando la formazione.',saveExclusions:'Gli esclusi si calcolano quando sono disponibili le formazioni di entrambi i Team.',groupCore:'Nucleo',groupStrong:'Forti',groupRotation:'Rotazione'},
 en:{title:'Algorithm criteria',hint:'Adjust auto suggestions without changing saved lineups.',mode:'Priority',balanced:'Balance Teams A/B',competitive:'T1 competitiveness',rotation:'Fair rotation',exclude:'Prioritize under 3 of the last 4 DS and all recorded exclusions',strong:'Call-up targets: Core 10%, Strong 25%, Rotation 65%; 3/4 participation remains active',groups:'Player groups',saveGroups:'Save groups',saved:'Groups saved',automatic:'Suggest Teams A/B',historical:'Manual battle history is included in rotation counts.',missingHistory:'Insufficient history: review rotations manually.',excluded:'Players with recorded exclusions',matchmaking:'Matchmaking formula is not public. Changing your lineup cannot guarantee a weaker opponent.',saveExclusions:'Exclusions are calculated when both team lineups are available.',groupCore:'Core',groupStrong:'Strong',groupRotation:'Rotation'},
 fr:{title:'Critères de sélection',hint:'Personnaliser la suggestion sans modifier les plans enregistrés.',mode:'Priorité',balanced:'Équilibrer A/B',competitive:'Puissance T1',rotation:'Rotation équitable',exclude:'Priorité à moins de 3 DS sur 4 et aux exclusions historiques',strong:'Noyau toujours titulaire ; Forts toujours titulaires ou réservistes',groups:'Groupes de joueurs',saveGroups:'Enregistrer les groupes',saved:'Groupes enregistrés',automatic:'Proposer les équipes A/B',historical:'Historique basé sur les plans ACC enregistrés.',missingHistory:'Historique insuffisant : vérifiez la rotation.',excluded:'Joueurs exclus dans l’historique',matchmaking:'La formule de matchmaking n’est pas publique. Aucune composition ne garantit un adversaire moins fort.',saveExclusions:'Les exclusions sont calculées lorsque les deux formations sont disponibles.',groupCore:'Noyau',groupStrong:'Forts',groupRotation:'Rotation'},
 es:{title:'Criterios del algoritmo',hint:'Personaliza las sugerencias sin cambiar planes guardados.',mode:'Prioridad',balanced:'Equilibrio A/B',competitive:'Potencia T1',rotation:'Rotación justa',exclude:'Priorizar menos de 3 DS de 4 y exclusiones históricas',strong:'Núcleo siempre titular; Fuertes titulares o reservas',groups:'Grupos de jugadores',saveGroups:'Guardar grupos',saved:'Grupos guardados',automatic:'Proponer equipos A/B',historical:'Historial solo de planes guardados en ACC.',missingHistory:'Historial insuficiente: revisa la rotación.',excluded:'Excluidos la semana pasada',matchmaking:'La fórmula del emparejamiento es desconocida; no se puede garantizar un rival más débil.',saveExclusions:'Las exclusiones se calculan cuando están disponibles ambas alineaciones.',groupCore:'Núcleo',groupStrong:'Fuertes',groupRotation:'Rotación'},
 de:{title:'Algorithmus-Kriterien',hint:'Automatische Vorschläge anpassen, ohne gespeicherte Pläne zu ändern.',mode:'Priorität',balanced:'Team A/B ausgleichen',competitive:'T1-Stärke',rotation:'Faire Rotation',exclude:'Weniger als 3 von 4 DS und alle Ausschlüsse bevorzugen',strong:'Kern immer Starter; Starke immer Starter oder Ersatz',groups:'Spielergruppen',saveGroups:'Gruppen speichern',saved:'Gruppen gespeichert',automatic:'Team A/B vorschlagen',historical:'Nur gespeicherte ACC-Pläne zählen zur Historie.',missingHistory:'Zu wenig Historie: Rotation manuell prüfen.',excluded:'Spieler mit dokumentierten Ausschlüssen',matchmaking:'Matchmaking-Formel unbekannt. Schwächere Gegner sind nicht garantiert.',saveExclusions:'Ausschlüsse werden berechnet, sobald beide Aufstellungen vorliegen.',groupCore:'Kern',groupStrong:'Stark',groupRotation:'Rotation'}
};
function aw(key){const lang=(getContext()?.lang||'it').slice(0,2);return (algorithmWords[lang]||algorithmWords.it)[key]||algorithmWords.it[key]||key}
let algorithmSettings={mode:'balanced',honorExclusions:true,alternateStrong:true};
let excludeR1=false,rotationRuleSaving=false;
const excludedByRank=p=>excludeR1&&p?.rank==='R1';
const eligibleForAlgorithm=p=>!excludedByRank(p);
const rankRuleWords={
 it:['Escludi gli R1 dal DS','Regola condivisa con tutti gli R4/R5. Le esclusioni disciplinari non danno priorità di recupero.','Esclusione disciplinare R1','Rimuovi gli R1 già selezionati prima di continuare.','Impossibile aggiornare la regola. Ricarica e riprova.'],
 en:['Exclude R1 from DS','Shared with all R4/R5. Disciplinary exclusions do not earn recovery priority.','R1 disciplinary exclusion','Remove previously selected R1 players before continuing.','Unable to update the rule. Reload and try again.'],
 fr:['Exclure les R1 du DS','Règle partagée avec les R4/R5. Les exclusions disciplinaires ne donnent pas de priorité.','Exclusion disciplinaire R1','Retirez les R1 déjà sélectionnés avant de continuer.','Impossible de modifier la règle. Actualisez et réessayez.'],
 es:['Excluir a los R1 del DS','Regla compartida con R4/R5. Las exclusiones disciplinarias no dan prioridad.','Exclusión disciplinaria R1','Retira los R1 ya seleccionados antes de continuar.','No se pudo actualizar la regla. Recarga e inténtalo de nuevo.'],
 de:['R1 vom DS ausschließen','Gemeinsame Regel für R4/R5. Disziplinarausschlüsse geben keinen Vorrang.','Disziplinarausschluss R1','Entferne bereits ausgewählte R1-Spieler, bevor du fortfährst.','Regel konnte nicht gespeichert werden. Lade neu und versuche es erneut.']
};
const rankWords=()=>rankRuleWords[(getContext()?.lang||'it').slice(0,2)]||rankRuleWords.it;
const rankBlockedIds=ids=>ids.some(id=>excludedByRank(allRoster.find(p=>p.id===id)));
async function refreshRotationRule(){
 const ctx=getContext(),aid=ctx?.allianceId,token=request;
 if(!officer(ctx)||!aid)return false;
 const client=getClient();
 const [rule,members]=await Promise.all([
  client.from('acc_ds_rotation_rules').select('exclude_r1').eq('alliance_id',aid).maybeSingle(),
  client.from('alliance_members').select('id,rank').eq('alliance_id',aid).is('archived_at',null)
 ]);
 if(token!==request||getContext()?.allianceId!==aid||rule.error||members.error)return false;
 const ranks=new Map((members.data||[]).map(p=>[p.id,p.rank]));
 excludeR1=rule.data?.exclude_r1===true;
 allRoster=allRoster.map(p=>({...p,rank:ranks.get(p.id)||p.rank}));
 loaded=loaded.map(p=>({...p,rank:ranks.get(p.id)||p.rank}));
 return true;
}
let rotationStats=new Map(),previousExclusions=new Set(),rotationHistoryAvailable=false;
let manualRosterFallback=false;
// Gruppo T1 e priorità di convocazione sono informazioni indipendenti.
let allRoster=[];
function suggestedT1Group(p){return Number(p?.t1_power)>0?'rotation':'unrated'}
// UI tier is calculated only from available players in the selected DS slot.
function dynamicTierMap(side){
 const available=loaded.filter(p=>eligibleForAlgorithm(p)&&(p.availability===side||p.availability==='both'));
 return root.ACCLineupEngine.dynamicGroups(available.map(p=>({...p,group:groups.get(p.id)?.group||'rotation',groupPreference:groups.get(p.id)?.group||null})));
}
function effectiveT1Group(p,side=simpleSide){return dynamicTierMap(side).get(p.id)||groups.get(p.id)?.group||suggestedT1Group(p)}
function t1GroupName(g){const lang=(getContext()?.lang||'it').slice(0,2);
 const names={it:{core:'Nucleo',strong:'Forti',rotation:'Rotazione',unrated:'T1 da verificare'},en:{core:'Core',strong:'Strong',rotation:'Rotation',unrated:'T1 missing'},fr:{core:'Noyau',strong:'Forts',rotation:'Rotation',unrated:'T1 inconnue'},es:{core:'Núcleo',strong:'Fuertes',rotation:'Rotación',unrated:'T1 pendiente'},de:{core:'Kern',strong:'Stark',rotation:'Rotation',unrated:'T1 fehlt'}};
 return (names[lang]||names.it)[g]||g;
}

function previousFriday(friday){const d=new Date(friday+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-7);return d.toISOString().slice(0,10)}
function algorithmInput(){return loaded.filter(eligibleForAlgorithm).map(p=>{const extra=rotationStats.get(p.id)||{};return {...p,...extra,group:groups.get(p.id)?.group||'rotation',groupPreference:groups.get(p.id)?.group||null,prevExcluded:previousExclusions.has(p.id)}})}
function loadAlgorithmSettings(){try{const raw=JSON.parse(localStorage.getItem('acc_ds_algorithm_'+getContext()?.allianceId)||'null');if(raw&&typeof raw==='object')algorithmSettings={mode:['balanced','competitive','rotation'].includes(raw.mode)?raw.mode:'balanced',honorExclusions:raw.honorExclusions!==false,alternateStrong:raw.alternateStrong!==false}}catch{}}
function persistAlgorithmSettings(){try{localStorage.setItem('acc_ds_algorithm_'+getContext()?.allianceId,JSON.stringify(algorithmSettings))}catch{}}
let rotationCycle=null;
async function loadRotationHistory(allianceId,friday,token){
 const client=getClient();
 rotationCycle=null;
 // Fetch in stable order. Supabase can cap a response before the oldest DS.
 async function pages(build,keys){
  const data=[];
  for(let offset=0;token===request;offset+=500){
   let query=build();
   for(const key of keys)query=query.order(key,{ascending:true});
   const result=await query.range(offset,offset+499);
   if(result.error)return result;
   data.push(...result.data);
   if(result.data.length<500)return {data};
  }
  return {data:[]};
 }
 const [manual,live,corrections,registrations,confirmed,documentedExclusions,disciplinary]=await Promise.all([
  pages(()=>client.from('acc_ds_manual_history').select('id,event_friday,slot,final_roster').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday', 'id']),
  pages(()=>client.from('acc_ds_battle_records').select('id,event_friday,slot,final_roster').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday', 'id']),
  pages(()=>client.from('acc_ds_history_corrections').select('source,source_id,revision,final_roster').eq('alliance_id',allianceId),['source', 'source_id', 'revision']),
  pages(()=>client.from('acc_ds_registrations').select('event_friday,player_id,availability').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday', 'player_id']),
  pages(()=>client.from('acc_ds_confirmed_lineups').select('event_friday,team,lineup').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday', 'team']),
  pages(()=>client.from('acc_ds_manual_exclusions').select('event_friday,player_id').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday','player_id']),
  pages(()=>client.from('acc_ds_disciplinary_exclusions').select('event_friday,player_id').eq('alliance_id',allianceId).lt('event_friday',friday),['event_friday','player_id']),
 ]);
 if(token!==request||getContext()?.allianceId!==allianceId)return;
 // On backend errors do not guess who played: make the missing history explicit.
 if(confirmed.error||manual.error||live.error||corrections.error||registrations.error||documentedExclusions.error||disciplinary.error){
  rotationStats=new Map();previousExclusions=new Set();rotationHistoryAvailable=false;return;
 }
 // Tactical plans and their derived exclusion snapshots can be provisional.
 // Replay only confirmed lineups, finalized reports and their latest revisions.
 const history=root.ACCDSRotationHistory.derive({
  live:live.data,manual:manual.data,corrections:corrections.data,exclusions:documentedExclusions.data,disciplinaryExclusions:disciplinary.data,
  registrations:registrations.data,plans:root.ACCDSAutoHistory.mergeLineups([],confirmed.data),
  friday,players:allRoster
 });
 rotationCycle=history?.cycle;
 rotationStats=history?.stats||new Map();previousExclusions=new Set([...rotationStats].filter(([,v])=>(v.activeExclusions||0)>0).map(([id])=>id));rotationHistoryAvailable=Boolean(history?.verifiedBattles||history?.verifiedPlans);
}

const dsPowerLabels={
 it:['T1 titolari','T1 riserve','T1 totale (20+10)','Indicatore stimato sui dati T1: non è la formula ufficiale del matchmaking.','T1 mancanti'],
 en:['Starters T1','Reserves T1','Total T1 (20+10)','T1-based estimate, not the official matchmaking formula.','Missing T1'],
 fr:['T1 titulaires','T1 réserves','T1 total (20+10)','Estimation T1, pas la formule officielle du matchmaking.','T1 manquantes'],
 es:['T1 titulares','T1 reservas','T1 total (20+10)','Estimación T1, no es la fórmula oficial del emparejamiento.','T1 faltantes'],
 de:['T1 Stammspieler','T1 Reserven','T1 gesamt (20+10)','T1-Schätzung, keine offizielle Matchmaking-Formel.','Fehlende T1']};
function renderPowerEstimate(host,chosen){
 const lang=(getContext()?.lang||'it').slice(0,2),labels=dsPowerLabels[lang]||dsPowerLabels.it;
 const panel=document.createElement('div');panel.className='ds-power-estimate';panel.setAttribute('aria-live','polite');
 const row=document.createElement('div');row.className='ds-power-estimate-values';
 const values=[];for(let i=0;i<3;i++){const entry=document.createElement('div');entry.append(textNode('small',labels[i]));const strong=textNode('strong','—');entry.append(strong);values.push(strong);row.append(entry)}
 panel.append(row);const warning=textNode('p',labels[3],'muted small');panel.append(warning);
 function update(){let starters=0,reserves=0,missing=0;const lookup=new Map(loaded.map(p=>[p.id,p]));for(const [id,role] of chosen){if(role!=='starter'&&role!=='reserve')continue;const power=Number(lookup.get(id)?.t1_power)||0;if(power<=0)missing++;if(role==='starter')starters+=power;else reserves+=power}
  for(const [index,value] of [starters,reserves,starters+reserves].entries())values[index].textContent=new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(value/1e6)+'M';
  warning.textContent=labels[3]+(missing?' · '+labels[4]+': '+missing:'');
 }
 update();host.append(panel);return update;
}
function renderAlgorithmCriteria(host){
 const pane=document.createElement('details');pane.className='ds-algorithm-panel';
 const summary=labLabelIcon(textNode('summary',''),'team',aw('title'));pane.append(summary);
 const content=document.createElement('div');content.className='ds-algorithm-content';content.append(textNode('p',aw('hint'),'muted small'));
 const mode=document.createElement('label');mode.append(textNode('span',aw('mode')));const select=document.createElement('select');for(const k of ['balanced','competitive','rotation'])select.add(new Option(aw(k),k));select.value=algorithmSettings.mode;select.onchange=()=>{algorithmSettings.mode=select.value;persistAlgorithmSettings()};mode.append(select);content.append(mode);
 const ruleLabel=document.createElement('label'),ruleToggle=document.createElement('input');ruleToggle.type='checkbox';ruleToggle.checked=excludeR1;ruleToggle.disabled=rotationRuleSaving;ruleLabel.append(ruleToggle,textNode('span',rankWords()[0]));content.append(ruleLabel,textNode('p',rankWords()[1],'muted small'));
 ruleToggle.onchange=async()=>{const identity=saveIdentity(),token=request,enabled=ruleToggle.checked;rotationRuleSaving=true;ruleToggle.disabled=true;try{const result=await getClient().from('acc_ds_rotation_rules').upsert({alliance_id:identity.allianceId,exclude_r1:enabled},{onConflict:'alliance_id'}).select('exclude_r1').single();if(result.error||result.data?.exclude_r1!==enabled)throw result.error||Error('Rule not saved');if(token===request&&sameIdentity(identity)){excludeR1=enabled;simpleRender();}}catch(e){if(token===request&&sameIdentity(identity)){ruleToggle.checked=excludeR1;setSimpleStatus(rankWords()[4]);}}finally{rotationRuleSaving=false;ruleToggle.disabled=false;if(token===request&&sameIdentity(identity))simpleRender();}};
 const sanctioned=loaded.filter(p=>excludedByRank(p)&&[simpleSide,'both'].includes(p.availability));if(sanctioned.length)content.append(textNode('p',rankWords()[2]+': '+sanctioned.map(p=>p.game_name).join(', '),'muted small'));
 const members=document.createElement('details');members.className='ds-algorithm-groups';members.append(textNode('summary',aw('groups')));const dynamicNote={
 it:'3 del Nucleo sempre titolari. Fino a 37 iscritti per team, 8 Forti e 19 posti in rotazione. Con 38–39 iscritti, 6 Forti e 21 posti in rotazione. Da 40, 4 Forti e 23 posti in rotazione. I Forti sono sempre convocati e si alternano tra titolari e riserve. Chi resta escluso ha priorità fino alla convocazione.',
 en:'3 Core starters. Up to 37 applicants per team, 8 Strong players and 19 rotating slots. At 38–39, 6 Strong and 21 rotating. At 40 or more, 4 Strong and 23 rotating. Strong players always alternate between starting and reserve roles. Excluded players keep priority until selected.',
 fr:'3 titulaires du Noyau. Jusqu’à 37 inscrits par équipe, 8 Forts et 19 places en rotation. À 38–39, 6 Forts et 21 places en rotation. À partir de 40, 4 Forts et 23 places en rotation. Les Forts sont toujours retenus et alternent entre titulaires et réservistes. Priorité aux exclus jusqu’au rappel.',
 es:'3 titulares del Núcleo. Hasta 37 inscritos por equipo, 8 Fuertes y 19 plazas en rotación. Con 38–39, 6 Fuertes y 21 plazas en rotación. Desde 40, 4 Fuertes y 23 plazas en rotación. Los Fuertes siempre están convocados y alternan entre titulares y reservas. Prioridad para los excluidos hasta su convocatoria.',
 de:'3 Stammspieler im Kern. Bis 37 Anmeldungen pro Team sind 8 Starke gesetzt und 19 Plätze rotieren. Bei 38–39 sind es 6 Starke und 21 wechselnde Plätze, ab 40 sind es 4 und 23. Die Starken wechseln zwischen Startaufstellung und Reserve. Ausgesetzte haben bis zur nächsten Berufung Vorrang.'
 };members.append(textNode('p',dynamicNote[(getContext()?.lang||'it').slice(0,2)]||dynamicNote.it,'muted small'));
 const summaryCounts={core:0,strong:0,rotation:0,unrated:0};
 for(const p of loaded.filter(p=>eligibleForAlgorithm(p)&&[simpleSide,'both'].includes(p.availability)))summaryCounts[effectiveT1Group(p)]++;
 const totals=document.createElement('p');totals.className='muted small';totals.textContent=Object.entries(summaryCounts).map(([k,v])=>t1GroupName(k)+': '+v).join(' · ');members.append(totals);
 const list=document.createElement('div');list.className='ds-algorithm-group-list';for(const p of loaded.filter(p=>eligibleForAlgorithm(p)&&[simpleSide,'both'].includes(p.availability))){const label=document.createElement('label');label.append(textNode('span',p.game_name));const sel=document.createElement('select');for(const [value,title] of [['core',aw('groupCore')],['strong',aw('groupStrong')],['rotation',aw('groupRotation')],['unrated',t1GroupName('unrated')]])sel.add(new Option(title,value));sel.value=effectiveT1Group(p);sel.onchange=()=>{const prev=groups.get(p.id)||{};groups.set(p.id,{...prev,group:sel.value});totals.textContent=Object.entries([...dynamicTierMap(simpleSide).values()].reduce((out,g)=>(out[g]=(out[g]||0)+1,out),{core:0,strong:0,rotation:0,unrated:0})).map(([k,v])=>t1GroupName(k)+': '+v).join(' · ')};label.append(sel);list.append(label)}members.append(list);
 const save=labLabelIcon(textNode('button','','secondary'),'save',aw('saveGroups'));save.type='button';save.disabled=!persistAvailable;save.onclick=async()=>{await saveGroups();};members.append(save);content.append(members);
 const count=previousExclusions.size;content.append(textNode('p',aw('excluded')+': '+count+(rotationHistoryAvailable?'':' · '+aw('missingHistory')),'muted small'));
 content.append(textNode('p',aw('historical')+' '+aw('saveExclusions'),'muted small'));
 content.append(textNode('p',aw('matchmaking'),'muted small'));
 pane.append(content);host.append(pane)
}

function renderLabHome(host){
 const hero=document.createElement('div');hero.className='ds-lab-welcome';hero.append(textNode('h4',labText('home')));hero.append(textNode('p',labText('subtitle'),'muted'));if(week)hero.append(labLabelIcon(textNode('span','','ds-lab-date'),'calendar',week));host.append(hero);
 const cards=document.createElement('div');cards.className='ds-lab-team-cards';for(const side of ['a','b']){
  const selections=simplePicks[side]||new Map();const lineup=generated?.result?.events?.[side];const starters=[...selections.values()].filter(x=>x==='starter').length||(lineup?.starters?.length||0);const reserves=[...selections.values()].filter(x=>x==='reserve').length||(lineup?.reserves?.length||0);
  const archived=battleArchive.some(p=>p.event_friday===week&&p.team===side);const status=archived?labText('stored'):simpleConfirmed[side]?labText('done'):(starters+reserves?labText('progress'):labText('prepare'));
  const card=document.createElement('article');card.className='ds-lab-team-card';const top=document.createElement('div');top.className='ds-lab-team-card-top';top.append(textNode('strong','TEAM '+side.toUpperCase()),textNode('span',status,'ds-lab-team-state'));card.append(top);
  const metrics=document.createElement('div');metrics.className='ds-lab-team-metrics';for(const [qty,max,label] of [[starters,20,labText('starters')],[reserves,10,labText('reserves')]]){const m=document.createElement('div');m.append(textNode('strong',qty+' / '+max),textNode('small',label));metrics.append(m)}card.append(metrics);
  const button=labLabelIcon(textNode('button',''),'arrow',labText('resume')+' '+side.toUpperCase());button.type='button';button.className='primary';button.onclick=()=>labOpenTab('team',side);card.append(button);cards.append(card);
 }host.append(cards);
 const archive=labLabelIcon(textNode('button',''),'archive',labText('archive')+' · '+labText('archiveHint'));archive.type='button';archive.className='ds-lab-archive-shortcut';archive.onclick=()=>labOpenTab('archive');host.append(archive);
}

function simpleRender(){const rootNode=$('ds-simple-content');if(!rootNode)return;const weekSummary=$('ds-lab-week-summary');if(weekSummary)weekSummary.textContent=week||'Prepara i piani di Team A e Team B';rootNode.replaceChildren();renderSignupNotice();renderLocalDraftNotice();const nav=$('ds-simple-planner');if(!nav)return;const chatWrap=$('ds-chat-presets-wrap');if(chatWrap){const visible=simpleTab==='preview'&&Boolean(simpleConfirmed[simpleSide])&&Boolean(generated?.result?.complete)&&officer(getContext());chatWrap.classList.toggle('hidden',!visible);if(!visible)chatWrap.open=false;const language=(getContext()?.lang||'it').slice(0,2);const titles={it:'Messaggi salvati · Chat alleanza',en:'Saved messages · Alliance chat',fr:'Messages enregistrés · Chat alliance',es:'Mensajes guardados · Chat alianza',de:'Gespeicherte Nachrichten · Allianz-Chat'};const summary=$('ds-chat-presets-summary');if(summary)labLabelIcon(summary,'chat',titles[language]||titles.it);}
 nav.classList.toggle('hidden',!officer(getContext()));if(!officer(getContext()))return;
 nav.querySelectorAll('[data-simple-tab]').forEach(b=>{const code=b.dataset.simpleTab;labLabelIcon(b,code,labText(code));b.classList.toggle('active',code===simpleTab);b.setAttribute('aria-current',String(code===simpleTab))});
 if(simpleTab==='home'){renderLabHome(rootNode);return}
 if(simpleTab==='archive'){renderBattleArchive(rootNode);return}
 if(!loaded.length){rootNode.append(textNode('p',st('empty'),'muted'));const b=textNode('button',tr('load'));b.type='button';b.className='primary';b.onclick=load;rootNode.append(b);return}
 if(postCloseManual()){rootNode.append(textNode('p',postCloseHelp(),'muted small ds-lab-postclose-notice'));}
 if(simpleTab==='team'&&!simpleAllowed()&&!localDraftPending){
  const date=week||getWeek();const lockedByTime=Date.now()>=serverCutoff(date,Number(schedule?.server_utc_offset_minutes??-120));
  const explanation=!battleCanEdit(date,simpleSide)?al('locked'):'Caricamento non completato. Ricarica le disponibilità.';
  const note=textNode('p',explanation,'ds-lineups-result-error');rootNode.append(note);
  if(battleCanEdit(date,simpleSide)){const retry=textNode('button',tr('load'));retry.type='button';retry.className='secondary';retry.onclick=load;rootNode.append(retry)}
 }
 if(simpleTab==='team')simpleRenderTeam(rootNode);else if(simpleTab==='map')simpleRenderMap(rootNode);else simpleRenderPreview(rootNode);
}
function applySelectedTeamForPlan(side){
 if(!simpleAllowed()||!battleCanEdit(week,side))return false;
 const selected=simplePicks[side]||new Map();
 const starters=[...selected].filter(([,role])=>role==='starter').map(([id])=>id);
 const reserves=[...selected].filter(([,role])=>role==='reserve').map(([id])=>id);
 if(!starters.length){setSimpleStatus(({it:'Seleziona almeno un titolare per preparare il piano tattico.',en:'Select at least one starter to prepare the tactical plan.',fr:'Sélectionnez au moins un titulaire.',es:'Selecciona al menos un titular.',de:'Wähle mindestens einen Starter.'})[(getContext()?.lang||'it').slice(0,2)]||'Seleziona almeno un titolare.');return false;}
 if(starters.length>20||reserves.length>10){setSimpleStatus(st('missing'));return false;}
 const members=new Map(loaded.map(p=>[p.id,p]));
 const selectedIds=[...starters,...reserves];
 if(rankBlockedIds(selectedIds)){setSimpleStatus(rankWords()[3]);return false;}
 if(selectedIds.some(id=>!members.has(id)||!['both',side].includes(members.get(id).availability))){setSimpleStatus(st('missing'));return false;}
 const other=side==='a'?'b':'a';
 const otherIds=new Set([...(simplePicks[other]||new Map()).keys(),...(generated?.result?.events?.[other]?.starters||[]).map(p=>p.id),...(generated?.result?.events?.[other]?.reserves||[]).map(p=>p.id)]);
 const duplicate=selectedIds.find(id=>otherIds.has(id));
 if(duplicate){setSimpleStatus((members.get(duplicate)?.game_name||duplicate)+' · '+({it:'già assegnato all’altro Team',en:'already assigned to the other team',fr:'déjà affecté à l’autre équipe',es:'ya asignado al otro equipo',de:'bereits dem anderen Team zugewiesen'})[(getContext()?.lang||'it').slice(0,2)]);return false;}
 const events={...(generated?.result?.events||{})};
 events[side]={starters:starters.map(id=>members.get(id)),reserves:reserves.map(id=>members.get(id))};
 if(!events[other])events[other]={starters:[],reserves:[]};
 generated={result:{events,metrics:{},excluded:[],errors:[],warnings:[],complete:true},starters:Math.max(events.a.starters.length,events.b.starters.length),reserves:Math.max(events.a.reserves.length,events.b.reserves.length),identity:saveIdentity()};
 if(tacticalPlans?.[side])tacticalPlans[side]=syncTacticalPlanStarters(tacticalPlans[side],events[side].starters);
 simpleConfirmed[side]=false;simpleFinalEnabled[side]=false;
 simpleInitialized.add(side);setSaveButtons();showTactical();
 simpleTab='map';simplePhase='start_0_10';setSimpleStatus('');recordLocalDraft(side);simpleRender();return true;
}
// Clear only the in-memory selection of the currently edited team.
// This never writes to Supabase, resets DS registrations or deletes archived plans.
const CLEAR_SELECTION_WORDS={
 it:{button:'Svuota selezioni',confirm:'Svuotare titolari e riserve del Team {team}? Le iscrizioni e le formazioni salvate resteranno intatte.',done:'Selezioni del Team {team} svuotate. Puoi creare una nuova combinazione.'},
 en:{button:'Clear selections',confirm:'Clear starters and reserves for Team {team}? Registrations and saved lineups will remain unchanged.',done:'Team {team} selections cleared. You can try another lineup.'},
 fr:{button:'Vider les sélections',confirm:'Vider titulaires et réservistes de l’équipe {team} ? Les inscriptions et formations enregistrées restent intactes.',done:'Sélections de l’équipe {team} effacées.'},
 es:{button:'Vaciar selecciones',confirm:'¿Vaciar titulares y reservas del equipo {team}? Las inscripciones y formaciones guardadas no cambiarán.',done:'Selecciones del equipo {team} vaciadas.'},
 de:{button:'Auswahl leeren',confirm:'Starter und Reserven von Team {team} leeren? Anmeldungen und gespeicherte Aufstellungen bleiben erhalten.',done:'Auswahl von Team {team} geleert.'}
};
function clearSelectionText(key,team=''){
 const lang=(getContext()?.lang||document.documentElement.lang||'it').slice(0,2);
 return (CLEAR_SELECTION_WORDS[lang]||CLEAR_SELECTION_WORDS.it)[key].replaceAll('{team}',team.toUpperCase());
}
function clearSelectedTeam(side){
 if(!['a','b'].includes(side)||!simpleAllowed()||!battleCanEdit(week,side)||busy)return false;
 if(!simplePicks[side]?.size&&!generated?.result?.events?.[side]?.starters?.length&&!generated?.result?.events?.[side]?.reserves?.length)return false;
 if(!window.confirm(clearSelectionText('confirm',side)))return false;
 simplePicks[side]=new Map();simpleInitialized.add(side);
 // A stale generated result must not silently repopulate the cleared selection.
 if(generated?.result?.events?.[side]){
  generated.result.events[side]={starters:[],reserves:[]};
  generated.result.complete=false;
 }
 if(tacticalPlans)tacticalPlans[side]=null;
 simpleConfirmed[side]=false;simpleFinalEnabled[side]=false;
 setSaveButtons();recordLocalDraft(side);simpleRender();setSimpleStatus(clearSelectionText('done',side));
 return true;
}
const DS_CONFIRM_WORDS={
 it:['Conferma formazione','Confermare la formazione del Team {team} per il {date}? Verrà salvata nello Storico, senza tattica né risultato.','Formazione confermata nello Storico.','Conferma non riuscita','Seleziona almeno un titolare.'],
 en:['Confirm lineup','Confirm Team {team} for {date}? It will be saved to History without tactics or an outcome.','Lineup confirmed in History.','Could not confirm the lineup','Select at least one starter.'],
 fr:['Confirmer la formation','Confirmer l’équipe {team} du {date} ? Elle sera enregistrée dans l’historique sans tactique ni résultat.','Formation confirmée dans l’historique.','Impossible de confirmer la formation','Sélectionnez au moins un titulaire.'],
 es:['Confirmar alineación','¿Confirmar el equipo {team} del {date}? Se guardará en el historial sin táctica ni resultado.','Alineación confirmada en el historial.','No se pudo confirmar la alineación','Selecciona al menos un titular.'],
 de:['Aufstellung bestätigen','Team {team} für {date} bestätigen? Die Aufstellung wird ohne Taktik oder Ergebnis gespeichert.','Aufstellung im Verlauf bestätigt.','Aufstellung konnte nicht bestätigt werden','Wähle mindestens einen Starter.']
};
const CONFIRM_GUARD_WORDS={
 it:['Un altro R4/R5 ha salvato questo Team. La tua bozza è intatta.','Versione salvata nello Storico','Ho confrontato le formazioni','Riprova il confronto','Non riesco a leggere la formazione salvata. Riprova senza ricaricare la pagina.','Confronto completato. La bozza non è stata salvata: ricontrollala e conferma quando sei pronto.'],
 en:['Another officer saved this team. Your draft is intact.','Lineup saved in History','I compared the lineups','Retry comparison','Could not read the saved lineup. Retry without reloading.','Review acknowledged. Your draft has not been saved: check it and confirm when ready.'],
 fr:['Un autre officier a enregistré cette équipe. Ton brouillon est intact.','Formation enregistrée dans l’historique','J’ai comparé les formations','Réessayer la comparaison','Impossible de lire la formation enregistrée. Réessaie sans recharger.','Comparaison validée. Ton brouillon n’a pas été enregistré : vérifie-le puis confirme.'],
 es:['Otro oficial ha guardado este equipo. Tu borrador sigue intacto.','Formación guardada en el historial','He comparado las formaciones','Reintentar comparación','No se ha podido leer la formación guardada. Reintenta sin recargar.','Comparación revisada. Tu borrador no se ha guardado: revísalo y confirma cuando esté listo.'],
 de:['Ein anderer Offizier hat dieses Team gespeichert. Dein Entwurf ist unverändert.','Im Verlauf gespeicherte Aufstellung','Ich habe die Aufstellungen verglichen','Vergleich erneut laden','Aufstellung konnte nicht geladen werden. Ohne Neuladen erneut versuchen.','Vergleich bestätigt. Dein Entwurf wurde nicht gespeichert: prüfe ihn und bestätige anschließend.']
};
const confirmGuardWords=()=>CONFIRM_GUARD_WORDS[(getContext()?.lang||'it').slice(0,2)]||CONFIRM_GUARD_WORDS.it;
let confirmingLineup=false, confirmedRevision={a:null,b:null}, confirmedConflict={a:null,b:null};
function validConfirmedRevision(revision){return Number.isSafeInteger(revision)&&revision>0}
async function loadConfirmationConflict(side,identity,{allowMissing=false}={}){
 const token=request;
 if(!sameIdentity(identity))return;
 confirmedConflict[side]={};
 const {data,error}=await getClient().from('acc_ds_confirmed_lineups').select('lineup,revision')
  .eq('alliance_id',identity.allianceId).eq('event_friday',identity.week).eq('team',side).maybeSingle();
 if(token!==request||!sameIdentity(identity))return;
 if(!error&&!data&&allowMissing){confirmedRevision[side]=0;confirmedConflict[side]=null;return;}
 if(error||!data?.lineup||!validConfirmedRevision(data.revision))throw error||Error('Cannot read confirmed lineup');
 confirmedConflict[side]=data;
}
function renderConfirmationConflict(host,side){
 const conflict=confirmedConflict[side];if(!conflict)return;
 const w=confirmGuardWords(), panel=document.createElement('section');panel.className='ds-lab-postclose-notice';panel.id='ds-confirmation-conflict';panel.tabIndex=-1;
 panel.append(textNode('strong',w[0]));
 if(conflict.lineup){
  panel.append(textNode('p',w[1]));
  for(const [key,label] of [['starters',labText('starters')],['reserves',labText('reserves')]]){
   panel.append(textNode('p',label+': '+(conflict.lineup[key]||[]).map(signupName).join(', ')));
  }
  const button=textNode('button',w[2],'secondary');button.type='button';
  button.onclick=()=>{confirmedRevision[side]=conflict.revision;confirmedConflict[side]=null;if(Object.hasOwn(localDraftSides,side))recordLocalDraft(side);simpleRender();setSimpleStatus(w[5]);$('ds-simple-status')?.focus();};panel.append(button);
 }else{
  const button=textNode('button',w[3],'secondary');button.type='button';
  button.onclick=async()=>{button.disabled=true;const identity=saveIdentity(),token=request;try{await loadConfirmationConflict(side,identity,{allowMissing:confirmedRevision[side]===null});}catch(e){if(token===request&&sameIdentity(identity))setSimpleStatus(w[4]);}finally{if(token===request&&sameIdentity(identity))simpleRender();}};panel.append(button);
 }
 host.append(panel);
}
async function confirmSimpleLineup(side){
 if(confirmingLineup||confirmedConflict[side]||!simpleAllowed()||!battleCanEdit(week,side))return;
 const identity=saveIdentity(), lang=(getContext()?.lang||'it').slice(0,2), words=DS_CONFIRM_WORDS[lang]||DS_CONFIRM_WORDS.it;
 const expected=confirmedRevision[side],token=request,client=getClient();
 if(!client){setSimpleStatus(confirmGuardWords()[4]);return;}
 if(expected===null){
  confirmingLineup=true;
  try{await loadConfirmationConflict(side,identity,{allowMissing:true});}
  catch(e){if(token===request&&sameIdentity(identity))setSimpleStatus(confirmGuardWords()[4]);}
  finally{confirmingLineup=false;if(token===request&&sameIdentity(identity))simpleRender();}
  return;
 }
 const picks=[...(simplePicks[side]||new Map())];
 const lineup={starters:picks.filter(([,role])=>role==='starter').map(([id])=>id),reserves:picks.filter(([,role])=>role==='reserve').map(([id])=>id)};
 if(!lineup.starters.length){setSimpleStatus(words[4]);return;}
 if(rankBlockedIds([...lineup.starters,...lineup.reserves])){setSimpleStatus(rankWords()[3]);return;}
 confirmingLineup=true;
 try{
  if(!await signupsPermitConfirmation(side,[...lineup.starters,...lineup.reserves])||!sameIdentity(identity))return;
  const conflicts=[];
  if(!postCloseManual()&&!manualRosterFallback){
   const other=simplePicks[side==='a'?'b':'a'];
   const pool=algorithmInput().filter(p=>!other?.has(p.id)&&[side,'both'].includes(p.availability));
   const roles=new Map(picks);
   for(const p of root.ACCLineupEngine.withDynamicGroups(pool)){
    if((p.group==='core'&&roles.get(p.id)!=='starter')||
      (p.group==='strong'&&!roles.has(p.id))||
      (!roles.has(p.id)&&(p.activeExclusions||p.rotationKnownMisses))){
     conflicts.push(p.game_name+' · '+t1GroupName(p.group));
    }
   }
  }
  const alertLabel={it:'Deroghe alla rotazione',en:'Rotation exceptions',de:'Rotationsausnahmen',fr:'Exceptions de rotation',es:'Excepciones de rotación'};
  const prefix=conflicts.length?(alertLabel[lang]||alertLabel.en)+'\n'+conflicts.join('\n')+'\n\n':'';
  if(!window.confirm(prefix+words[1].replace('{team}',side.toUpperCase()).replace('{date}',identity.week)))return;
  if(token!==request||!sameIdentity(identity)||identity.week!==getWeek())return;
  if(!battleCanEdit(identity.week,side)){setSimpleStatus(al('locked'));return}
  if(JSON.stringify([...(simplePicks[side]||new Map())])!==JSON.stringify(picks)){setSimpleStatus(confirmGuardWords()[5]);return;}
  const signup_snapshot=Object.fromEntries([...signupReviewed].filter(([,choice])=>['a','b','both'].includes(choice)));
  const next={lineup:{...lineup,signup_snapshot},revision:expected+1},localSequence=localDraftSeq[side];
  const table=client.from('acc_ds_confirmed_lineups');
  const write=expected===0
   ?table.insert({alliance_id:identity.allianceId,event_friday:identity.week,team:side,...next})
   :table.update(next).eq('alliance_id',identity.allianceId).eq('event_friday',identity.week).eq('team',side).eq('revision',expected);
  const result=await write.select('team,revision').maybeSingle();
  if(token!==request||!sameIdentity(identity))return;
  if(['PDS01','23505'].includes(result.error?.code)||(!result.error&&!result.data)){
   try{await loadConfirmationConflict(side,identity);}catch(e){if(token===request&&sameIdentity(identity))setSimpleStatus(confirmGuardWords()[4]);}
   return;
  }
  if(result.error?.code==='PDS04'){setSimpleStatus(rankWords()[3]);await refreshRotationRule();return;}
  if(result.error?.code==='PDS02'){
   signupFailed=true;renderSignupNotice();setSimpleStatus(signupWords()[0]);
   await readSignups({report:true});return;
  }
  if(result.error||result.data?.team!==side||result.data?.revision!==next.revision)throw result.error||new Error('Missing confirmation');
  confirmedRevision[side]=result.data.revision;void syncMonitor?.check();if(Object.hasOwn(localDraftSides,side)){if(!localDraftSides[side].plan&&localSequence===localDraftSeq[side])forgetLocalDraftSide(side,localSequence);else recordLocalDraft(side);}setSimpleStatus(words[2]);
 }catch(e){if(token===request&&sameIdentity(identity))setSimpleStatus(words[3]+': '+(e.message||''));}
 finally{confirmingLineup=false;if(token===request&&sameIdentity(identity)){simpleRender();if(simpleTab==='team'&&simpleSide===side&&confirmedConflict[side])$('ds-confirmation-conflict')?.focus();}}
}
function occupiedByOther(side){
 const other=side==='a'?'b':'a';
  return new Set([...(simplePicks[other]||new Map()).keys(),
    ...(generated?.result?.events?.[other]?.starters||[]).map(p=>p.id),
    ...(generated?.result?.events?.[other]?.reserves||[]).map(p=>p.id)]);
}
function renderRotationQueue(host,language){
 const words=({
  it:['Rotazioni','Ordine automatico prima delle modifiche manuali. I primi in elenco cedono il posto.','Recupero prioritario','Prima iscrizione verificabile','Turno di esclusione','Ultimo ruolo','Titolare','Riserva','Convocato','Convocazioni/iscrizioni nel ciclo'],
  en:['Rotations','Automatic order before manual changes. First in line sit out.','Protected','First verified signup','Sits out','Last role','Starter','Reserve','Selected','Calls/signups in cycle'],
  fr:['Rotations','Ordre avant modifications. Les premiers laissent leur place.','Prioritaire','Première inscription vérifiable','Tour de repos','Dernier rôle','Titulaire','Réserve','Retenu','Sélections/inscriptions du cycle'],
  es:['Rotaciones','Orden antes de cambios. Los primeros ceden su plaza.','Prioridad','Primera inscripción verificable','Descansa','Último puesto','Titular','Reserva','Convocado','Convocatorias/inscripciones del ciclo'],
  de:['Rotation','Vor manuellen Änderungen. Die ersten setzen aus.','Vorrang','Erste belegte Anmeldung','Setzt aus','Letzte Rolle','Start','Reserve','Nominiert','Berufungen/Anmeldungen im Zyklus']
 })[language];
 if(!words||!rotationCycle||manualRosterFallback||postCloseManual())return;
 const result=root.ACCLineupEngine.makeSingleTeam(algorithmInput(),simpleSide,{...algorithmSettings,excludedIds:occupiedByOther(simpleSide)});
 const details=document.createElement('details');
 details.className='ds-algorithm-panel';
 details.append(textNode('summary',words[0]+' · '+result.excluded.length+' / '+result.available));
 details.append(textNode('p',words[1]+' '+words[9],'muted small'));
 const players=result.queueOrder;
 const list=document.createElement('ol');
 for(const p of players){
  const row=document.createElement('li');
  const role=p.lastDsRole==='starter'?words[6]:p.lastDsRole==='reserve'?words[7]:'—';
  const status=result.excluded.includes(p)?words[4]:p.activeExclusions?words[2]:p.firstSignup?words[3]:words[8];
  const next=p.group==='core'?words[6]:p.group==='strong'?(result.starters.includes(p)?words[6]:words[7]):status;
  row.append(textNode('strong',p.game_name+' · '+next),document.createElement('br'),
   textNode('span',t1GroupName(p.group)+' · '+p.rotationParticipations+'/'+p.rotationOpportunities+' · '+words[5]+' '+role,'muted small'));
  list.append(row);
 }
 details.append(list);host.append(details);
}
const suggestionLabels={
 it:{unavailable:'Verifica grado R4/R5, data e iscrizioni.',manual:'Nessuna iscrizione. Seleziona i giocatori manualmente.',recalculate:'Ricalcolare il Team {team}? Le scelte correnti saranno sostituite. Il piano salvato resterà invariato.',cancel:'Selezione invariata.',core:'Un membro del Nucleo è in riserva. Ricalcolare tutta la proposta?',conflict:'Controlla i posti per Nucleo e Forti. Le selezioni manuali sono state mantenute.',incomplete:'Proposta incompleta. Controlla iscrizioni e posti disponibili.',same:'La proposta coincide con le scelte attuali.',done:'Controlla e salva la formazione.',out:'Fuori per turno di rotazione',repeat:'Esclusioni ripetute',split:'Controlla la ripartizione dei Forti.'},
 en:{unavailable:'Check R4/R5 permissions, date and signups.',manual:'No signups. Select players manually.',recalculate:'Recalculate Team {team}? Current picks will be replaced. The saved plan stays unchanged.',cancel:'Selection unchanged.',core:'A Core member is a reserve. Recalculate the entire proposal?',conflict:'Check Core and Strong slots. Manual picks were kept.',incomplete:'Incomplete proposal. Check signups and open slots.',same:'The proposal matches your picks.',done:'Review and save the lineup.',out:'Sitting out',repeat:'Repeated exclusions',split:'Check the Strong split.'},
 fr:{unavailable:'Vérifiez le grade R4/R5, la date et les inscriptions.',manual:'Aucune inscription. Sélectionnez les joueurs manuellement.',recalculate:'Recalculer l’équipe {team} ? Les choix actuels seront remplacés. Le plan enregistré reste intact.',cancel:'Sélection inchangée.',core:'Un membre du Noyau est en réserve. Recalculer toute la proposition ?',conflict:'Vérifiez les places du Noyau et des Forts. Vos choix manuels sont conservés.',incomplete:'Proposition incomplète. Vérifiez les inscriptions et les places.',same:'La proposition correspond à vos choix.',done:'Vérifiez et enregistrez la formation.',out:'Au repos',repeat:'Exclusions répétées',split:'Vérifiez la répartition des Forts.'},
 es:{unavailable:'Comprueba rango R4/R5, fecha e inscripciones.',manual:'Sin inscripciones. Selecciona jugadores manualmente.',recalculate:'¿Recalcular el equipo {team}? Se sustituirá la selección actual. El plan guardado se conserva.',cancel:'Selección sin cambios.',core:'Hay un miembro del Núcleo en reserva. ¿Recalcular toda la propuesta?',conflict:'Revisa las plazas del Núcleo y los Fuertes. Se mantienen tus selecciones manuales.',incomplete:'Propuesta incompleta. Comprueba las inscripciones y las plazas.',same:'La propuesta coincide con tu selección.',done:'Revisa y guarda la formación.',out:'Descansan',repeat:'Exclusiones repetidas',split:'Revisa el reparto de los Fuertes.'},
 de:{unavailable:'Prüfe R4/R5-Rechte, Datum und Anmeldungen.',manual:'Keine Anmeldungen. Wähle die Spieler manuell aus.',recalculate:'Team {team} neu berechnen? Die aktuelle Auswahl wird ersetzt. Der gespeicherte Plan bleibt erhalten.',cancel:'Auswahl unverändert.',core:'Ein Kernmitglied ist in Reserve. Vorschlag neu berechnen?',conflict:'Prüfe die Plätze für Kern und Starke. Deine manuelle Auswahl bleibt erhalten.',incomplete:'Unvollständiger Vorschlag. Prüfe Anmeldungen und freie Plätze.',same:'Der Vorschlag entspricht deiner Auswahl.',done:'Aufstellung prüfen und speichern.',out:'Setzen aus',repeat:'Wiederholt ausgeschlossen',split:'Verteilung der Starken prüfen.'}
};
// "complete" means 20 starters and 10 reserves. A smaller pool is valid
// when every eligible player has a place, including manual selections.
function canApplySuggestion(result){
 if(result.guaranteeErrors?.length)return false;
 const assigned=result.starters.length+result.reserves.length;
 return assigned>0 && (result.complete || (assigned===result.available && !result.excluded.length));
}
function simpleRenderTeam(host){
 labBack(host,'home');labHero(host,1,labText('team'),labText('pick'));renderConfirmationConflict(host,simpleSide);

 const chosen=simplePicks[simpleSide];const available=loaded.filter(p=>p.availability===simpleSide||p.availability==='both');const availableIds=new Set(available.map(p=>p.id));const players=[...available,...allRoster.filter(p=>chosen.has(p.id)&&!availableIds.has(p.id))];
 if(generated?.result?.events?.[simpleSide]&&!simpleInitialized.has(simpleSide)){for(const p of generated.result.events[simpleSide].starters)chosen.set(p.id,'starter');for(const p of generated.result.events[simpleSide].reserves)chosen.set(p.id,'reserve');simpleInitialized.add(simpleSide)}
 const counts={starter:0,reserve:0};for(const role of chosen.values())if(counts[role]!==undefined)counts[role]++;
 const stats=document.createElement('div');stats.className='ds-lab-stats';stats.append(labStat(labText('starters'),counts.starter,20),labStat(labText('reserves'),counts.reserve,10),labStat(lp('unassigned'),players.length-counts.starter-counts.reserve));host.append(stats);
 const refreshPowerEstimate=renderPowerEstimate(host,chosen);
 if(rotationCycle)host.append(textNode('p','DS '+rotationCycle.position+'/4 · '+rotationCycle.start+' → '+new Date(Date.parse(rotationCycle.start)+21*86400000).toISOString().slice(0,10),'muted small'));
 else host.append(textNode('p',aw('missingHistory'),'muted small'));
 renderAlgorithmCriteria(host);
 if(manualRosterFallback){host.append(textNode('p',({it:'Nessuna iscrizione registrata: scegli i partecipanti direttamente dall’elenco Membri. Non viene creata alcuna iscrizione.',en:'No registrations found: choose participants directly from Members. No registrations will be created.',fr:'Aucune inscription : choisissez les participants dans Membres.',es:'Sin inscripciones: elige participantes desde Miembros.',de:'Keine Anmeldungen: wähle Teilnehmer direkt aus Mitglieder.'})[(getContext()?.lang||'it').slice(0,2)],'muted small'));}
 const toolbar=document.createElement('div');toolbar.className='ds-lineups-controls';
 const teamLabel={it:'Suggerisci Team ',en:'Suggest Team ',fr:'Proposer Team ',es:'Sugerir Team ',de:'Team vorschlagen '};
 const language=(getContext()?.lang||'it').slice(0,2);
 const labels=suggestionLabels[language]||suggestionLabels.en;
 renderRotationQueue(host,language);
 const automatic=textNode('button',(teamLabel[language]||teamLabel.it)+simpleSide.toUpperCase());
 automatic.type='button';automatic.className='secondary';
 const inlineNote=textNode('p','','muted small ds-team-suggest-feedback');
 inlineNote.setAttribute('role','status');inlineNote.setAttribute('aria-live','polite');
 const tell=message=>{inlineNote.textContent=message||'';setSimpleStatus(message||'')};
 const suggestDisabledReason=()=>{
  if(!rotationCycle)return aw("missingHistory");
  if(!simpleAllowed())return labels.unavailable;
  if(manualRosterFallback)return labels.manual;
  if(postCloseManual())return postCloseHelp();
  return '';
 };
 const disabledReason=suggestDisabledReason();automatic.disabled=false;
 if(disabledReason){inlineNote.textContent=disabledReason;automatic.title=disabledReason;}
 automatic.onclick=async()=>{
  const side=simpleSide;
  if(suggestDisabledReason()){tell(suggestDisabledReason());return}
  automatic.disabled=true;try{if(!await refreshRotationRule()){tell(rankWords()[4]);return}}catch{tell(rankWords()[4]);return}finally{automatic.disabled=false}
  if(simpleSide!==side)return;
  const otherIds=occupiedByOther(side);
  const current=simplePicks[side]||new Map();
  if(rankBlockedIds([...current.keys()])){tell(rankWords()[3]);simpleRender();setSimpleStatus(rankWords()[3]);return}
  const isFull=[...current.values()].filter(v=>v==='starter').length===20&&[...current.values()].filter(v=>v==='reserve').length===10;
  if(isFull){
   const warning=labels.recalculate.replace('{team}',side.toUpperCase());
   if(!window.confirm(warning)){tell(labels.cancel);return}
  }
  const fixedStarters=isFull?[]:[...current].filter(([,role])=>role==='starter').map(([id])=>id);
  const fixedReserves=isFull?[]:[...current].filter(([,role])=>role==='reserve').map(([id])=>id);
  let suggested,recalculateAll=isFull;
  try{
   if(!root.ACCLineupEngine?.makeSingleTeam)throw Error('Motore di formazione non caricato. Aggiorna la pagina.');
   const engineOptions=()=>({starters:20,reserves:10,...algorithmSettings,excludedIds:otherIds,
    fixedStarters:recalculateAll?[]:fixedStarters,fixedReserves:recalculateAll?[]:fixedReserves});
   suggested=root.ACCLineupEngine.makeSingleTeam(algorithmInput(),side,engineOptions());
   // A core player previously put in reserve is not silently promoted.
   // Officers may explicitly recalculate the current unsaved selection.
   if(suggested.guaranteeErrors?.includes('core-locked-in-reserves')&&!isFull){
    const warning=labels.core;
    if(!window.confirm(warning)){tell(labels.cancel);return}
    recalculateAll=true;
    suggested=root.ACCLineupEngine.makeSingleTeam(algorithmInput(),side,engineOptions());
   }
  }catch(error){console.warn("DS suggestion",error);tell(labels.incomplete);return}
  if(!canApplySuggestion(suggested)){
   tell(suggested.guaranteeErrors?.length?labels.conflict:labels.incomplete);
   return;
  }
  const warnings=[...(suggested.guaranteeErrors||[]),...(suggested.warnings||[])].join(', ');
  if(suggested.minimumShortfall||suggested.atRiskExcluded?.length){
   const deficit=suggested.minimumShortfall||0;
   const names=(suggested.atRiskExcluded||[]).map(p=>p.game_name||p.id).join(', ');
   const copy=({
    it:['Con gli stessi iscritti per 4 DS, convocazioni mancanti per il 3/4','Giocatori esclusi di nuovo','Applicare la proposta?'],
    en:['With unchanged signups for 4 DS, calls short of 3/4','Excluded again','Apply proposal?'],
    de:['Bei gleicher Anmeldung für 4 DS fehlende Einsätze für 3/4','Erneut ausgeschlossen','Vorschlag übernehmen?'],
    fr:['Avec les mêmes inscrits sur 4 DS, convocations manquantes pour les 3/4','Exclus à nouveau','Appliquer la proposition ?'],
    es:['Con las mismas inscripciones en 4 DS, convocatorias que faltan para 3/4','Excluidos de nuevo','¿Aplicar propuesta?']
   })[language]||['3/4 deficit','Excluded again','Apply?'];
   const projection=language==='it'
    ?'Con gli stessi '+suggested.available+' iscritti per 4 DS, mancano '+deficit+' convocazioni per garantire il 3/4 a tutti.'
    :copy[0]+' '+deficit;
   const notice=[deficit&&projection,names&&copy[1]+' '+names,copy[2]].filter(Boolean).join('\n');
   if(!window.confirm(notice))return;
  }
  const next=recalculateAll?new Map():new Map(current);
  const targetStarters=recalculateAll?suggested.starters:suggested.addedStarters;
  const targetReserves=recalculateAll?suggested.reserves:suggested.addedReserves;
  for(const player of targetStarters)next.set(player.id,'starter');
  for(const player of targetReserves)next.set(player.id,'reserve');
  const changed=next.size!==current.size||[...next].some(([id,role])=>current.get(id)!==role);
  if(!changed){tell(labels.same);return}
  simplePicks[side]=next;simpleInitialized.add(side);
  if(tacticalPlans)tacticalPlans[side]=null;
  simpleConfirmed[side]=false;simpleFinalEnabled[side]=false;
  generated=null;setSaveButtons();simpleRender();recordLocalDraft(side);
  // Report the action next to the new button after the re-render.
  const status=document.querySelector('.ds-team-suggest-feedback');
  const selectedCounts={starter:0,reserve:0};for(const role of next.values())if(role in selectedCounts)selectedCounts[role]++;
  let message='Team '+side.toUpperCase()+' · '+selectedCounts.starter+'/20 '+labText('starters')+', '+selectedCounts.reserve+'/10 '+labText('reserves')+'. '+labels.done;
  const comp=suggested.groupComposition;
  if(comp)message+=' '+['core','strong','rotation'].map(group=>t1GroupName(group)+' '+comp[group]+'/'+suggested.groupTargets[group]).join(' · ')+'.';
  if(suggested.excluded?.length)message+=' '+labels.out+' · '+suggested.excluded.map(p=>p.game_name||p.id).join(', ')+'.';
  if(suggested.atRiskExcluded?.length)message+=' '+labels.repeat+' · '+suggested.atRiskExcluded.map(p=>p.game_name||p.name||p.id).join(', ')+'.';
  if(warnings.includes('strong-manual-split'))message+=' '+labels.split;
  if(status)status.textContent=message;setSimpleStatus(message);
 };
 const apply=textNode('button',({it:'Continua alle assegnazioni',en:'Continue to assignments',fr:'Continuer vers les affectations',es:'Continuar a las asignaciones',de:'Weiter zu den Zuweisungen'})[(getContext()?.lang||'it').slice(0,2)]||'Continua alle assegnazioni');
 apply.type='button';apply.className='primary';apply.disabled=!simpleAllowed();apply.onclick=()=>applySelectedTeamForPlan(simpleSide);
 toolbar.append(automatic);host.append(toolbar,inlineNote);
 const filterBar=document.createElement('div');filterBar.className='ds-lab-filterbar';filterBar.setAttribute('aria-label',lp('quickFilter'));
 for(const [filter,label,count] of [['all',lp('all'),players.length],['starter',labText('starters'),counts.starter],['reserve',labText('reserves'),counts.reserve],['none',lp('unassigned'),Math.max(0,players.length-counts.starter-counts.reserve)]]){
  const button=textNode('button',label+' · '+count);button.type='button';button.className=labRosterFilter===filter?'active':'';button.setAttribute('aria-pressed',String(labRosterFilter===filter));button.dataset.rosterFilter=filter;button.dataset.filterLabel=label;button.onclick=()=>{labRosterFilter=filter;refreshRosterUI()};filterBar.append(button)
 }host.append(filterBar);
 // v5.25: update only the affected row; preserve search focus and scroll position.
 let clearButton=null;
 const refreshRosterUI=()=>{
  refreshPowerEstimate();
  const next={starter:0,reserve:0};for(const role of chosen.values())if(next[role]!==undefined)next[role]++;
  const values=[next.starter,next.reserve,Math.max(0,players.length-next.starter-next.reserve)];
  stats.querySelectorAll('.ds-lab-stat strong').forEach((el,i)=>{if(i<values.length)el.textContent=values[i]+(i<2?' / '+(i===0?20:10):'')});
  filterBar.querySelectorAll('button[data-roster-filter]').forEach(button=>{
   const code=button.dataset.rosterFilter;
   const count=code==='all'?players.length:code==='none'?values[2]:next[code]||0;
   button.textContent=button.dataset.filterLabel+' · '+count;
   button.classList.toggle('active',labRosterFilter===code);
   button.setAttribute('aria-pressed',String(labRosterFilter===code));
  });
  let visible=0;
  host.querySelectorAll('.ds-simple-grid .ds-simple-person').forEach(card=>{
   const show=matches(card);card.hidden=!show;if(show)visible++;
  });
  const empty=host.querySelector('.ds-lab-no-results');if(empty)empty.hidden=visible>0;
  if(clearButton)clearButton.disabled=!simpleAllowed()||busy||!chosen.size;
 };
 const matches=(card)=>card.dataset.playerName?.includes(labSearch.trim().toLocaleLowerCase())&&(labRosterFilter==='all'||card.dataset.role===labRosterFilter);
 const searchBox=document.createElement('label');searchBox.className='ds-lab-search';const search=document.createElement('input');search.type='search';search.autocomplete='off';search.placeholder=labText('search');search.setAttribute('aria-label',labText('search'));search.value=labSearch;
 search.oninput=()=>{labSearch=search.value;const list=host.querySelector('.ds-simple-grid');if(!list)return;let shown=0;for(const card of list.children){const visible=matches(card);card.hidden=!visible;if(visible)shown++}const empty=host.querySelector('.ds-lab-no-results');if(empty)empty.hidden=shown>0};searchBox.append(search);host.append(searchBox);
 const grid=document.createElement('div');grid.className='ds-simple-grid';for(const p of [...players].sort((a,b)=>(Number(b.t1_power)||0)-(Number(a.t1_power)||0)||a.game_name.localeCompare(b.game_name))){const card=document.createElement('div');card.className='ds-simple-person';card.dataset.playerName=String(p.game_name||'').toLocaleLowerCase();card.dataset.role=chosen.get(p.id)||'none';card.hidden=!matches(card);const details=document.createElement('div');details.className='ds-lab-person-details';details.append(textNode('strong',p.game_name),textNode('small',`T1 ${Number(p.t1_power)>0?new Intl.NumberFormat(getContext()?.lang||'it').format(Number(p.t1_power)):'—'}`));if(excludedByRank(p))details.append(textNode('small',rankWords()[2],'muted'));if(!availableIds.has(p.id))details.append(textNode('small',signupWords()[7],'muted'));card.append(details);const actions=document.createElement('div');actions.className='ds-simple-roles';for(const [role,label] of [['none',st('none')],['starter',st('starter')],['reserve',st('reserve')]]){const b=textNode('button',label);b.type='button';b.className=(chosen.get(p.id)||'none')===role?'active':'';b.disabled=!simpleAllowed()||(role!=='none'&&(excludedByRank(p)||!availableIds.has(p.id)||simplePicks[simpleSide==='a'?'b':'a'].has(p.id)));b.onclick=()=>{if(role==='none')chosen.delete(p.id);else{const limit=role==='starter'?20:10;const count=[...chosen.values()].filter(x=>x===role).length;if(chosen.get(p.id)!==role&&count>=limit){tell(st('missing'));return}chosen.set(p.id,role)}tell('');card.dataset.role=chosen.get(p.id)||'none';actions.querySelectorAll('button').forEach((button,i)=>{button.classList.toggle('active',['none','starter','reserve'][i]===card.dataset.role)});refreshRosterUI();renderSignupNotice();recordLocalDraft(simpleSide)};actions.append(b)}card.append(actions);grid.append(card)}host.append(grid);const noResults=textNode('p',labText('emptySearch'),'muted ds-lab-no-results');noResults.hidden=[...grid.children].some(c=>!c.hidden);host.append(noResults); const footer=document.createElement('div');footer.className='ds-lineups-controls ds-step-footer';
 clearButton=textNode('button',clearSelectionText('button'));
 clearButton.type='button';clearButton.className='secondary';
 clearButton.disabled=!simpleAllowed()||busy||!chosen.size;
 clearButton.onclick=()=>clearSelectedTeam(simpleSide);
 const saveLineup=textNode('button',(DS_CONFIRM_WORDS[language]||DS_CONFIRM_WORDS.it)[0]);saveLineup.type='button';saveLineup.className='secondary';
 saveLineup.disabled=confirmingLineup||Boolean(confirmedConflict[simpleSide])||!simpleAllowed()||!battleCanEdit(week,simpleSide);
 saveLineup.onclick=()=>confirmSimpleLineup(simpleSide);
 footer.append(clearButton,saveLineup,apply);host.append(footer);
}
function renderSimpleStrategy(host){
 const label=document.createElement('label');label.className='ds-simple-strategy';label.append(textNode('strong',st('plan')));
 const pick=document.createElement('select');const existing=$('ds-tactical-strategy-'+simpleSide);
 if(existing){for(const option of existing.options)pick.add(new Option(option.textContent,option.value));pick.value=existing.value}
 pick.disabled=!simpleAllowed();pick.onchange=()=>{if(existing)existing.value=pick.value;tacticalPlans=null;root.ACCDSMap?.clear();setSimpleStatus('Strategia modificata: rigenera le assegnazioni per applicarla.');simpleRender()};
 label.append(pick);host.append(label);
}
function simpleManualPlan(side){
 const starters=generated?.result?.events?.[side]?.starters||[];
 const initial=starters.map((p,i)=>({playerId:p.id,name:p.game_name||p.name||p.id,building:'unassigned',slot:i,manual:true}));
 const phases={};for(const code of root.ACCTactical.PHASES)phases[code]=initial.map(p=>({...p}));
 return {strategyId:'manual',finalCounter:'none',phases,manualPreferenceCount:0};
}
function simpleStrategyPlan(side,strategy){
 const result=root.ACCTactical.planEvent(generated.result.events[side].starters,strategy,Object.fromEntries(tacticalPreferences),{finalCounter:'none'});
 if(result.error){setSimpleStatus(result.error);return null}
 // Assign strongest known T1 players to high-priority buildings and Strikers while respecting quotas.
 // Manual role preferences are secondary, since T1 is not a verified tactical skill rating.
 const byId=new Map(generated.result.events[side].starters.map(p=>[p.id,p]));
 const priorities={start_0_10:['mobile','hospital_1','hospital_2','hospital_3','hospital_4','info','science','refinery_1','refinery_2'],middle_10_25:['mobile','silo','hospital_1','hospital_2','hospital_3','hospital_4','info','science','arsenal','mercenary','refinery_1','refinery_2']};
 for(const phase of ['start_0_10','middle_10_25']){
  const items=result.phases[phase];const order=root.ACCTactical.strategyPriority(root.ACCTactical.STRATEGIES.find(st=>st.id===strategy),phase)||priorities[phase];
  const slots=[...items].sort((a,b)=>{
    // Strikers receive the four strongest T1 starters in Phase 1, regardless of strategy ordering.
    if(phase==='start_0_10'&&a.building!==b.building&&(a.building==='mobile'||b.building==='mobile'))return a.building==='mobile'?-1:1;
    const ia=order.indexOf(a.building),ib=order.indexOf(b.building);
    return (ia<0?99:ia)-(ib<0?99:ib)||a.slot-b.slot;
  });
  const players=[...items].sort((a,b)=>{
    const pa=Number(byId.get(a.playerId)?.t1_power)||0,pb=Number(byId.get(b.playerId)?.t1_power)||0;
    return pb-pa||String(a.name).localeCompare(String(b.name));
  });
  result.phases[phase]=slots.map((slot,i)=>({...players[i],building:slot.building,slot:slot.slot}));
 }
 // The last phase is conditional, so it starts as a copy of phase 2.
 result.phases.final_25_30=result.phases.middle_10_25.map(p=>({...p}));return result;
}
// Strategy-based assistance fills ONLY Phase 1. It never dictates Phase 2 movements.
const STRATEGY_ASSIST_WORDS={
 it:{label:'Compila Fase 1 da strategia',choose:'Seleziona una strategia',apply:'Proponi assegnazioni',help:'Usa le priorità della strategia per distribuire i titolari. La Fase 2 resta senza spostamenti automatici e puoi modificare ogni edificio.',confirm:'Applicare la strategia? Le assegnazioni attuali di tutte le fasi saranno sostituite; potrai modificarle prima di confermare.',done:'Proposta applicata. Controlla gli edifici e aggiungi manualmente solo gli spostamenti necessari.',missing:'Seleziona prima una strategia.'},
 en:{label:'Fill Phase 1 from strategy',choose:'Select a strategy',apply:'Suggest assignments',help:'Distribute starters using the strategy priorities. Phase 2 has no automatic movements and all buildings remain editable.',confirm:'Apply strategy? Current assignments in all phases will be replaced. You can edit before confirming.',done:'Suggestion applied. Check buildings and add only necessary movements.',missing:'Select a strategy first.'},
 fr:{label:'Remplir la phase 1 selon une stratégie',choose:'Choisir une stratégie',apply:'Proposer les affectations',help:'Répartit les titulaires selon les priorités. Aucun déplacement automatique en phase 2. Tout reste modifiable.',confirm:'Appliquer cette stratégie ? Les affectations actuelles seront remplacées et pourront être modifiées.',done:'Proposition appliquée. Vérifiez et ajoutez seulement les déplacements nécessaires.',missing:'Choisissez une stratégie.'},
 es:{label:'Completar fase 1 con estrategia',choose:'Elegir estrategia',apply:'Sugerir asignaciones',help:'Distribuye titulares según prioridades, sin movimientos automáticos en fase 2. Todo se puede editar.',confirm:'¿Aplicar la estrategia? Se sustituirán las asignaciones actuales y podrás editarlas.',done:'Propuesta aplicada. Revisa los edificios y añade solo los movimientos necesarios.',missing:'Selecciona una estrategia.'},
 de:{label:'Phase 1 per Strategie ausfüllen',choose:'Strategie auswählen',apply:'Zuweisungen vorschlagen',help:'Verteilt Starter nach Strategieprioritäten. Phase 2 bleibt ohne automatische Wechsel; alles ist bearbeitbar.',confirm:'Strategie anwenden? Bisherige Zuweisungen aller Phasen werden ersetzt und bleiben editierbar.',done:'Vorschlag angewendet. Prüfe Gebäude und füge nur nötige Wechsel hinzu.',missing:'Bitte eine Strategie wählen.'}
};
let simpleAssistStrategy=DEFAULT_BUILDING_STRATEGY;
function assistWord(key){return (STRATEGY_ASSIST_WORDS[(getContext()?.lang||'it').slice(0,2)]||STRATEGY_ASSIST_WORDS.it)[key]}
function simpleApplyStrategy(side,id){
 const model=(root.ACCTactical?.STRATEGIES||[]).find(x=>x.id===id);
 const strategy=root.ACCDSProposalStrategy?.(model)??model;
 const starters=generated?.result?.events?.[side]?.starters||[];
 if(!strategy||!starters.length||!simpleAllowed()||simpleConfirmed[side])return false;
 const plan=simpleEnsurePlan(side);
 const quotas=root.ACCTactical.effectiveQuotas(strategy,'start_0_10','none')||{};
 const allowed=Object.entries(quotas).filter(([key,n])=>Number(n)>0&&root.ACCTactical.BUILDINGS[key]&&!['silo','arsenal','mercenary','boxes'].includes(key));
 if(!allowed.length)return false;
 // Largest-remainder allocation, scaled from 20 starters to the actually selected count.
 const total=allowed.reduce((sum,[,n])=>sum+Number(n),0);
 const allocations=allowed.map(([building,n],order)=>({building,order,raw:starters.length*Number(n)/total}));
 let remaining=starters.length;
 for(const a of allocations){a.count=Math.floor(a.raw);remaining-=a.count;}
 for(const a of [...allocations].sort((a,b)=>(b.raw-b.count)-(a.raw-a.count)||a.order-b.order).slice(0,remaining))a.count++;
 const positions=allocations.flatMap(a=>Array.from({length:a.count},()=>a.building));
 // Assign the highest available T1 to the highest-priority goals. T1 is a proxy, not a skill rating.
 const order=root.ACCTactical.strategyPriority(strategy,'start_0_10');
 const orderedPositions=[...positions].sort((a,b)=>order.indexOf(a)-order.indexOf(b));
 const strengthSorted=[...starters].sort((a,b)=>(Number(b.t1_power)||0)-(Number(a.t1_power)||0)||String(a.id).localeCompare(String(b.id)));
 const assigned=new Map(strengthSorted.map((player,i)=>[player.id,orderedPositions[i]||'mobile']));
 const rows=starters.map((player,i)=>({playerId:player.id,name:player.game_name||player.name||player.id,building:assigned.get(player.id),slot:i,manual:false}));
 plan.strategyId=id;
 plan.phases.start_0_10=rows.map(x=>({...x}));
 plan.phases.middle_10_25=rows.map(x=>({...x}));
 plan.phases.final_25_30=rows.map(x=>({...x}));
 simpleFinalEnabled[side]=false;simpleConfirmed[side]=false;
 recordLocalDraft(side);return true;
}
function simpleRenderStrategyAssist(host){
 const strategies=root.ACCTactical?.STRATEGIES||[];if(!strategies.length)return;
 const box=document.createElement('div');box.className='ds-strategy-assist';
 box.append(textNode('strong',assistWord('label')),textNode('p',assistWord('help'),'muted small'));
 const row=document.createElement('div');row.className='ds-lineups-controls';
 const select=document.createElement('select');select.setAttribute('aria-label',assistWord('choose'));
 select.add(new Option(assistWord('choose'),'') );
 const ordered=[...strategies.filter(s=>String(s.id||'').startsWith('custom-')),...strategies.filter(s=>!String(s.id||'').startsWith('custom-'))];
 for(const stg of ordered)select.add(new Option(stg.name||tt(stg.id),stg.id));
 select.value=!simpleAssistStrategy||strategies.some(s=>s.id===simpleAssistStrategy)?simpleAssistStrategy:strategies.some(s=>s.id===DEFAULT_BUILDING_STRATEGY)?DEFAULT_BUILDING_STRATEGY:'';
 select.disabled=!simpleAllowed()||simpleConfirmed[simpleSide];
 select.onchange=()=>{simpleAssistStrategy=select.value};
 const button=textNode('button',assistWord('apply'));button.type='button';button.className='secondary';button.disabled=!simpleAllowed()||simpleConfirmed[simpleSide];
 button.onclick=()=>{if(!select.value){setSimpleStatus(assistWord('missing'));return}if(!root.confirm(assistWord('confirm')))return;
  if(simpleApplyStrategy(simpleSide,select.value)){setSimpleStatus(assistWord('done'));simpleRender()}
 };
 row.append(select,button);box.append(row);host.append(box);
}
function simpleEnsurePlan(side){if(!tacticalPlans)tacticalPlans={};if(!tacticalPlans[side])tacticalPlans[side]=simpleManualPlan(side);return tacticalPlans[side]}
function simpleAssignmentOptions(select,value,phase){
 for(const [key,label] of [['unassigned',planLang('unassigned')],...Object.entries(root.ACCTactical.BUILDINGS).map(([key])=>[key,buildingName(key)])]){
  if(phase==='start_0_10'&&['silo','arsenal','mercenary','boxes'].includes(key))continue;
  select.add(new Option(label,key));
 }select.value=value;
}
// Simple assignment editor: phase 2 inherits phase 1. Only explicitly selected players move.
let moveDestination='silo',moveQuery='',boxQuery='';
// In Phase 2 an objective may cover more than one building; a player is still counted once.
function simpleTargets(row){return [row.building,...(Array.isArray(row.additionalBuildings)?row.additionalBuildings:[])].filter(Boolean)}
function simpleTargetKey(row){return simpleTargets(row).join('+')}
function simpleTargetName(row){return simpleTargets(row).map(buildingName).join(' + ')}
function simpleFollowBaseline(plan,sourceCode,destCode){
 const source=new Map((plan.phases[sourceCode]||[]).map(p=>[p.playerId,p.building]));
 for(const row of plan.phases[destCode]||[])if(row.building==='unassigned')row.building=source.get(row.playerId)||'unassigned';
}
function simplePlayerPicker(host,active,sourceCode,destCode,destination,query,onQuery){
 const source=new Map(active.phases[sourceCode].map(p=>[p.playerId,p.building]));
 const entries=active.phases[destCode];const participants=generated.result.events[simpleSide].starters;
 const searchable=document.createElement('input');searchable.type='search';searchable.className='ds-move-search';searchable.placeholder=planLang('findStarter');searchable.value=query;
 const playerBox=document.createElement('div');playerBox.className='ds-move-player-list';
 const paint=()=>{playerBox.replaceChildren();const filter=searchable.value.trim().toLocaleLowerCase();for(const player of participants.filter(p=>String(p.game_name||p.name||p.id).toLocaleLowerCase().includes(filter))){
  const current=entries.find(r=>r.playerId===player.id);if(!current)continue;
  const previous=source.get(player.id),atDestination=simpleTargetKey(current)===destination;
  const button=textNode('button',(player.game_name||player.name||player.id)+(atDestination?' ✓':''));button.type='button';button.className='ds-move-player'+(atDestination?' selected':'');button.disabled=!simpleAllowed()||!!simpleConfirmed[simpleSide]||atDestination;
  button.title=atDestination?planLang('alreadyThere'):planLang('moveHere');
  button.onclick=()=>{const targets=destination.split('+');current.building=targets[0];current.additionalBuildings=targets.slice(1);current.manual=true;simpleConfirmed[simpleSide]=false;if(destCode==='middle_10_25'&&!simpleFinalEnabled[simpleSide])simpleFollowBaseline(active,'middle_10_25','final_25_30');setSimpleStatus(planLang('edited'));recordLocalDraft(simpleSide);simpleRender()};
  playerBox.append(button);
 }};
 searchable.oninput=()=>{onQuery(searchable.value);paint()};host.append(searchable,playerBox);paint();
 const moves=entries.filter(p=>simpleTargetKey(p)!==source.get(p.playerId));const summary=document.createElement('div');summary.className='ds-move-summary';summary.append(textNode('h4',planLang('currentMoves')+' ('+moves.length+')'));
 if(!moves.length)summary.append(textNode('p',planLang('noMoves'),'muted'));
 else {const groups=new Map();for(const item of moves){const key=simpleTargetKey(item);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}
  for(const [building,people] of groups){const line=document.createElement('div');line.className='ds-move-group';line.append(textNode('strong',building.split('+').map(buildingName).join(' + ')));
   const chips=document.createElement('div');chips.className='ds-move-chips';for(const person of people){const button=textNode('button',person.name+' ×');button.type='button';button.title=planLang('undoMove');button.disabled=!simpleAllowed()||!!simpleConfirmed[simpleSide];button.onclick=()=>{person.building=source.get(person.playerId)||'unassigned';delete person.additionalBuildings;person.manual=true;recordLocalDraft(simpleSide);simpleRender()};chips.append(button)}line.append(chips);summary.append(line)}
 }host.append(summary);
}
function simpleRenderMap(host){
 labBack(host,'team');labHero(host,2,labText('map'));
 if(!generated?.result?.complete){host.append(textNode('p',planLang('needTeam'),'muted'));return}
 host.append(textNode('p','TEAM '+simpleSide.toUpperCase(),'ds-lab-selected-side'));
 const active=simpleEnsurePlan(simpleSide);
 simpleSwitcher(host,[['start_0_10',planLang('phase1')],['middle_10_25',planLang('phase2')],['final_25_30',planLang('phase3')]],simplePhase,v=>{simplePhase=v;simpleRender()});
 if(simplePhase==='final_25_30'){
  const control=document.createElement('label');control.className='ds-optional-toggle';const check=document.createElement('input');check.type='checkbox';check.checked=simpleFinalEnabled[simpleSide];check.disabled=!simpleAllowed()||!!simpleConfirmed[simpleSide];check.onchange=()=>{simpleFinalEnabled[simpleSide]=check.checked;if(check.checked){simpleFollowBaseline(active,'start_0_10','middle_10_25');active.phases.final_25_30=active.phases.middle_10_25.map(x=>({...x}))}recordLocalDraft(simpleSide);simpleRender()};control.append(check,textNode('span',planLang('boxesOnly')));host.append(control);
  if(!simpleFinalEnabled[simpleSide]){host.append(textNode('p',planLang('phase3Off'),'muted'));return}
  const header=textNode('p',planLang('boxesHelp'),'ds-simple-info');host.append(header);
  simplePlayerPicker(host,active,'middle_10_25','final_25_30','boxes',boxQuery,v=>{boxQuery=v});
 }else if(simplePhase==='middle_10_25'){
  simpleFollowBaseline(active,'start_0_10','middle_10_25');
  host.append(textNode('p',planLang('phase2Help'),'ds-simple-info'));
  const selector=document.createElement('label');selector.className='ds-move-destination';selector.append(textNode('span',planLang('destination')));
  const building=document.createElement('select');for(const key of Object.keys(root.ACCTactical.BUILDINGS).filter(k=>k!=='boxes'&&k!=='unassigned'))building.add(new Option(buildingName(key),key));building.add(new Option('Arsenal + Mercenary Factory','arsenal+mercenary'));if(![...building.options].some(o=>o.value===moveDestination))moveDestination='silo';building.value=moveDestination;
  building.onchange=()=>{moveDestination=building.value;simpleRender()};selector.append(building);host.append(selector);
  simplePlayerPicker(host,active,'start_0_10','middle_10_25',moveDestination,moveQuery,v=>{moveQuery=v});
 }else{
  simpleRenderStrategyAssist(host);
  host.append(textNode('p',planLang('assignHelp'),'ds-simple-info'));
  const fields=document.createElement('div');fields.className='ds-assign-grid';const rows=active.phases.start_0_10;
  const pending=rows.filter(row=>!row.building||row.building==='unassigned').length;
  const stats=document.createElement('div');stats.className='ds-lab-stats';stats.append(labStat(lp('assigned'),rows.length-pending),labStat(lp('pending'),pending));host.append(stats);
  const searchWrap=document.createElement('label');searchWrap.className='ds-lab-search';const assignmentSearch=document.createElement('input');assignmentSearch.type='search';assignmentSearch.autocomplete='off';assignmentSearch.placeholder='⌕ '+lp('searchBuilding');assignmentSearch.value=labAssignmentSearch;assignmentSearch.setAttribute('aria-label',lp('searchBuilding'));
  assignmentSearch.oninput=()=>{labAssignmentSearch=assignmentSearch.value;let shown=0;for(const card of fields.children){card.hidden=!card.dataset.playerName.includes(labAssignmentSearch.trim().toLocaleLowerCase());if(!card.hidden)shown++}emptyAssignments.hidden=shown>0};searchWrap.append(assignmentSearch);host.append(searchWrap);
  const emptyAssignments=textNode('p',labText('emptySearch'),'muted ds-lab-no-results');

  for(const person of generated.result.events[simpleSide].starters){const row=rows.find(p=>p.playerId===person.id);if(!row)continue;
   const card=document.createElement('label');card.className='ds-assign-card';card.dataset.playerName=String(person.game_name||person.name||person.id).toLocaleLowerCase();card.hidden=!card.dataset.playerName.includes(labAssignmentSearch.trim().toLocaleLowerCase());card.append(textNode('strong',person.game_name||person.name||person.id));
   const field=document.createElement('select');simpleAssignmentOptions(field,row.building,'start_0_10');field.disabled=!simpleAllowed()||!!simpleConfirmed[simpleSide];
   field.onchange=()=>{const before=row.building;row.building=field.value;row.manual=true;for(const nextPhase of ['middle_10_25','final_25_30']){const target=active.phases[nextPhase].find(p=>p.playerId===person.id);if(target&&(target.building===before||target.building==='unassigned')){target.building=field.value;delete target.additionalBuildings}}simpleConfirmed[simpleSide]=false;setSimpleStatus(planLang('edited'));recordLocalDraft(simpleSide);simpleRender()};card.append(field);fields.append(card)
  }host.append(fields);emptyAssignments.hidden=[...fields.children].some(c=>!c.hidden);host.append(emptyAssignments);
 }
 const footer=document.createElement('div');footer.className='ds-lineups-controls ds-step-footer';
 const confirm=textNode('button',simpleConfirmed[simpleSide]?planLang('editAgain'):planLang('confirmAssignments'));confirm.type='button';confirm.className='primary';confirm.disabled=!simpleAllowed();
 confirm.onclick=()=>{if(simpleConfirmed[simpleSide]){simpleConfirmed[simpleSide]=false;simpleRender();return}
  simpleFollowBaseline(active,'start_0_10','middle_10_25');if(!simpleFinalEnabled[simpleSide])active.phases.final_25_30=active.phases.middle_10_25.map(p=>({...p}));
  const phases=simpleFinalEnabled[simpleSide]?root.ACCTactical.PHASES:['start_0_10','middle_10_25'];if(phases.some(key=>active.phases[key].some(row=>row.building==='unassigned'))){setSimpleStatus(planLang('notAssigned'));return}
  simpleConfirmed[simpleSide]=true;simpleTab='preview';setSimpleStatus('');recordLocalDraft(simpleSide);renderFinalActions();simpleRender()};footer.append(confirm);host.append(footer);
}
function simpleMove(playerId,building){if(!simpleAllowed()||!tacticalPlans||!generated?.result?.complete||!root.ACCTactical.BUILDINGS[building])return;
 const plan=tacticalPlans[simpleSide],phase=plan?.phases?.[simplePhase],target=phase?.find(x=>x.playerId===playerId);if(!target||target.building===building)return;
 // Swap with first player at destination: respects strategy's building quotas and server-side plan validation.
 const other=phase.find(x=>x.building===building&&x.playerId!==playerId);if(!other){setSimpleStatus('Edificio vuoto nella strategia: usa una strategia che preveda questo edificio.');return}
 const next=root.ACCTactical.swapAssignments(plan,simplePhase,playerId,other.playerId,generated.result.events[simpleSide].starters);
 if(next.error){setSimpleStatus(next.error);return}tacticalPlans={...tacticalPlans,[simpleSide]:next};simpleSelected=null;recordLocalDraft(simpleSide);renderTactical();setSimpleStatus(st('moved'));simpleRender();
}
const PLAN_WORDS={
 it:{title:'Piano tattico',phase1:'FASE 1 · Assegnazioni iniziali',phase2:'FASE 2 · Spostamenti',phase3:'FASE 3 · Operazione opzionale',none:'Nessuno spostamento',reserves:'RISERVE',ready:'Rimanete pronti a intervenire in qualsiasi momento della battaglia, seguendo le indicazioni degli ufficiali.',condition:'Solo se il Nuclear Silo cade nel finale e rilascia Supply Boxes di valore.',note:'Strikers: concentrarsi sui nemici prioritari.'},
 en:{title:'Battle Plan',phase1:'PHASE 1 · Initial Assignments',phase2:'PHASE 2 · Movements',phase3:'PHASE 3 · Optional Operation',none:'No movements',reserves:'RESERVES',ready:'Stay ready to join the battle at any moment and follow officer instructions.',condition:'Only if the Nuclear Silo falls late and releases valuable Supply Boxes.',note:'Strikers: focus on priority enemies.'},
 fr:{title:'Plan tactique',phase1:'PHASE 1 · Affectations initiales',phase2:'PHASE 2 · Déplacements',phase3:'PHASE 3 · Opération facultative',none:'Aucun déplacement',reserves:'RÉSERVISTES',ready:'Restez prêts à intervenir à tout moment et suivez les instructions des officiers.',condition:'Seulement si le Nuclear Silo tombe en fin de bataille et libère des Supply Boxes de valeur.',note:'Strikers : ciblez les ennemis prioritaires.'},
 es:{title:'Plan táctico',phase1:'FASE 1 · Asignaciones iniciales',phase2:'FASE 2 · Movimientos',phase3:'FASE 3 · Operación opcional',none:'Sin movimientos',reserves:'RESERVAS',ready:'Permaneced preparados para intervenir en cualquier momento y seguid las instrucciones de los oficiales.',condition:'Solo si el Nuclear Silo cae al final y libera Supply Boxes de valor.',note:'Strikers: centraos en los enemigos prioritarios.'},
 de:{title:'Taktischer Plan',phase1:'PHASE 1 · Anfangszuweisungen',phase2:'PHASE 2 · Wechsel',phase3:'PHASE 3 · Optionaler Einsatz',none:'Keine Wechsel',reserves:'RESERVESPIELER',ready:'Bleibt jederzeit einsatzbereit und befolgt die Anweisungen der Offiziere.',condition:'Nur wenn das Nuclear Silo gegen Ende fällt und wertvolle Supply Boxes freigibt.',note:'Strikers: konzentriert euch auf vorrangige Gegner.'}
};
const PLAN_UI={
 it:{recommend:'Formazione consigliata',apply:'Applica',recommendedNotice:'Formazione consigliata caricata: puoi cambiare i giocatori prima di applicare.',assignNext:'Formazione applicata. Ora assegna i giocatori agli edifici.',strategy:'Strategia (facoltativa)',manual:'Nessuna strategia · assegnazione libera',replaceWarning:'Sostituire le assegnazioni attuali con quelle proposte?',phase1:'Fase 1',phase2:'Fase 2',phase3:'Fase 3',conditional:'Attiva fase 3 (solo se necessaria)',phase3Off:'La fase 3 è facoltativa e non sarà inclusa nel piano.',assignHelp:'Assegna liberamente i 20 titolari. Le assegnazioni restano modificabili prima della conferma.',unassigned:'Da assegnare',needTeam:'Prima applica una formazione completa.',confirmAssignments:'Conferma assegnazioni',editAgain:'Modifica assegnazioni',notAssigned:'Assegna tutti i titolari nelle fasi attive prima di confermare.',edited:'Assegnazione modificata (non confermata).',planPreview:'Anteprima del piano tattico',copyPlan:'Copia piano',language:'Lingua del piano',waiting:'Conferma le assegnazioni per generare il piano.',reserves:'Riserve'},
 en:{recommend:'Recommended lineup',apply:'Apply',recommendedNotice:'Recommended lineup loaded. You can edit it before applying.',assignNext:'Lineup applied. Assign players to buildings.',strategy:'Strategy (optional)',manual:'No strategy · free assignments',replaceWarning:'Replace current assignments with suggested ones?',phase1:'Phase 1',phase2:'Phase 2',phase3:'Phase 3',conditional:'Enable phase 3 (only if needed)',phase3Off:'Phase 3 is optional and will not appear in the plan.',assignHelp:'Assign 20 starters freely. You can change assignments until confirmation.',unassigned:'Unassigned',needTeam:'Apply a complete lineup first.',confirmAssignments:'Confirm assignments',editAgain:'Edit assignments',notAssigned:'Assign all starters in active phases before confirming.',edited:'Assignment changed (not confirmed).',planPreview:'Battle plan preview',copyPlan:'Copy plan',language:'Plan language',waiting:'Confirm assignments to generate the plan.',reserves:'Reserves'},
 fr:{recommend:'Formation conseillée',apply:'Appliquer',strategy:'Stratégie (facultative)',manual:'Sans stratégie · affectation libre',phase1:'Phase 1',phase2:'Phase 2',phase3:'Phase 3',conditional:'Activer phase 3 si nécessaire',unassigned:'À affecter',confirmAssignments:'Confirmer les affectations',editAgain:'Modifier les affectations',planPreview:'Aperçu du plan tactique',copyPlan:'Copier le plan',language:'Langue du plan'},
 es:{recommend:'Formación recomendada',apply:'Aplicar',strategy:'Estrategia (opcional)',manual:'Sin estrategia · asignación libre',phase1:'Fase 1',phase2:'Fase 2',phase3:'Fase 3',conditional:'Activar fase 3 si es necesaria',unassigned:'Sin asignar',confirmAssignments:'Confirmar asignaciones',editAgain:'Modificar asignaciones',planPreview:'Vista previa del plan',copyPlan:'Copiar plan',language:'Idioma del plan'},
 de:{recommend:'Empfohlene Aufstellung',apply:'Übernehmen',strategy:'Strategie (optional)',manual:'Keine Strategie · freie Zuweisung',phase1:'Phase 1',phase2:'Phase 2',phase3:'Phase 3',conditional:'Phase 3 bei Bedarf aktivieren',unassigned:'Nicht zugewiesen',confirmAssignments:'Zuweisungen bestätigen',editAgain:'Zuweisungen ändern',planPreview:'Vorschau des Taktikplans',copyPlan:'Plan kopieren',language:'Sprache des Plans'}
};
const MOVE_WORDS={
 it:{phase2Help:'Scegli un edificio (anche Arsenal + Mercenary Factory) e cerca i titolari. Un obiettivo combinato significa tentare almeno uno dei due edifici, possibilmente entrambi. Gli altri restano in posizione.',destination:'Edificio di destinazione',findStarter:'Cerca titolare...',currentMoves:'Spostamenti previsti',noMoves:'Nessuno spostamento: tutti mantengono la posizione.',undoMove:'Annulla spostamento',alreadyThere:'Già assegnato qui',moveHere:'Assegna a questo edificio',boxesOnly:'Attiva Fase 3 · Supply Boxes (opzionale)',boxesHelp:'Se il Silo cade e rilascia le casse, seleziona i titolari incaricati del recupero.'},
 en:{phase2Help:'Choose a building (including Arsenal + Mercenary Factory) and search for starters. A combined objective means securing at least one, ideally both. Everyone else stays in place.',destination:'Destination building',findStarter:'Search starters...',currentMoves:'Planned moves',noMoves:'No moves: everyone keeps their position.',undoMove:'Undo move',alreadyThere:'Already assigned here',moveHere:'Assign to this building',boxesOnly:'Enable Phase 3 · Supply Boxes (optional)',boxesHelp:'If the Silo falls and drops boxes, select the starters assigned to collect them.'},
 fr:{phase2Help:'Choisissez un bâtiment (ou Arsenal + Mercenary Factory) et recherchez les titulaires. Pour cet objectif combiné, prenez au moins un bâtiment, idéalement les deux. Les autres restent en place.',destination:'Bâtiment de destination',findStarter:'Rechercher un titulaire...',currentMoves:'Déplacements prévus',noMoves:'Aucun déplacement : les joueurs restent en place.',undoMove:'Annuler le déplacement',alreadyThere:'Déjà affecté ici',moveHere:'Affecter à ce bâtiment',boxesOnly:'Activer la phase 3 · Supply Boxes (facultatif)',boxesHelp:'Si le Silo tombe et libère les caisses, sélectionnez les titulaires chargés de les récupérer.'},
 es:{phase2Help:'Elige un edificio (o Arsenal + Mercenary Factory) y busca titulares. Para el objetivo combinado, captura al menos uno, si es posible ambos. Los demás permanecen en su posición.',destination:'Edificio de destino',findStarter:'Buscar titular...',currentMoves:'Movimientos previstos',noMoves:'Sin movimientos: todos mantienen su posición.',undoMove:'Deshacer movimiento',alreadyThere:'Ya asignado aquí',moveHere:'Asignar a este edificio',boxesOnly:'Activar fase 3 · Supply Boxes (opcional)',boxesHelp:'Si cae el Silo y libera cajas, selecciona los titulares encargados de recogerlas.'},
 de:{phase2Help:'Wähle ein Gebäude (oder Arsenal + Mercenary Factory) und suche Starter. Beim kombinierten Ziel soll mindestens eines, möglichst beide Gebäude erobert werden. Alle anderen bleiben in Position.',destination:'Zielgebäude',findStarter:'Starter suchen...',currentMoves:'Geplante Wechsel',noMoves:'Keine Wechsel: alle bleiben auf ihren Positionen.',undoMove:'Wechsel rückgängig',alreadyThere:'Bereits hier zugewiesen',moveHere:'Diesem Gebäude zuweisen',boxesOnly:'Phase 3 · Supply Boxes aktivieren (optional)',boxesHelp:'Wenn das Silo fällt und Kisten freigibt, wähle die Starter für die Bergung.'}
};
function planLang(key){const lang=(getContext()?.lang||'it').slice(0,2);return MOVE_WORDS[lang]?.[key]||PLAN_UI[lang]?.[key]||PLAN_UI.it[key]||key}
function buildingName(key){if(/^hospital_[1-4]$/.test(key))return 'Hospital '+['I','II','III','IV'][Number(key.slice(-1))-1];return ({refinery_1:'Oil Refinery I',refinery_2:'Oil Refinery II',mobile:'Strikers',boxes:'Supply Boxes'})[key]||root.ACCTactical?.BUILDINGS?.[key]||key}
function simplePlanText(side){
 const plan=tacticalPlans?.[side],data=generated?.result?.events?.[side];if(!plan||!data)return '';
 const word=PLAN_WORDS[simplePlanLanguage]||PLAN_WORDS.it;
 const lines=[`DESERT STORM · TEAM ${side.toUpperCase()} · ${week}`,word.title.toUpperCase()];
 const steps=[['start_0_10',word.phase1],['middle_10_25',word.phase2]];
 if(simpleFinalEnabled[side])steps.push(['final_25_30',word.phase3]);
 let previous=new Map();for(const [phase,label] of steps){lines.push('',label);const entries=plan.phases[phase]||[];const changed=phase==='start_0_10'?entries:entries.filter(p=>previous.get(p.playerId)!==simpleTargetKey(p));
 const groups=new Map();for(const p of changed){const key=phase==='middle_10_25'?simpleTargetName(p):buildingName(p.building);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p.name)}
 if(!groups.size)lines.push(word.none);for(const [building,names] of groups)lines.push(`${building}: ${names.join(', ')}`);
 if(phase==='final_25_30')lines.push(word.condition);previous=new Map(entries.map(p=>[p.playerId,simpleTargetKey(p)]));
 }
 lines.push('',word.reserves+' ('+data.reserves.length+')',data.reserves.map(p=>p.game_name||p.name).join(', '),word.ready,'',word.note);
 return lines.join('\n');
}
function simpleMailText(side){
 if(!tacticalPlans?.[side]||!generated?.result?.events?.[side])return '';
 const event=generated.result.events[side],groups=new Map();
 for(const p of tacticalPlans[side].phases.start_0_10||[]){const key=root.ACCDSMap?.BUILDING_NAMES?.[p.building]||root.ACCTactical.BUILDINGS[p.building]||p.building;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p.name)}
 const lines=[`DS TEAM ${side.toUpperCase()} · ${week}`,'TITOLARI (20) · ASSEGNAZIONI INIZIALI'];
 for(const [name,names] of groups)lines.push(`${name}: ${names.join(', ')}`);
 lines.push('','RISERVE (10)',event.reserves.map(p=>p.game_name||p.name).join(', '),'','CAMBI DI FASE');
 const plan=simplePlanText(side).split('\n');const from=plan.findIndex(x=>x.startsWith('FASE 2'));lines.push(...plan.slice(from));
 return lines.join('\n');
}
function copySimple(text){if(!text)return;const done=()=>setSimpleStatus('Testo copiato.');if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(done,()=>setSimpleStatus('Copia non riuscita.')).catch(()=>setSimpleStatus('Copia non riuscita.'));else setSimpleStatus('Copia non supportata.');}
function simplePlanModel(side){
 const plan=tacticalPlans?.[side],event=generated?.result?.events?.[side];if(!plan||!event)return null;
 const word=PLAN_WORDS[simplePlanLanguage]||PLAN_WORDS.it;
 const grouping=(phase,old)=>{const grouped={};for(const p of plan.phases[phase]||[]){if(old&&old.get(p.playerId)===simpleTargetKey(p))continue;const building=phase==='middle_10_25'?simpleTargetName(p):buildingName(p.building);(grouped[building]||(grouped[building]=[])).push(p.name||p.playerId)}return grouped};
 const first=plan.phases.start_0_10||[],second=plan.phases.middle_10_25||[];
 const prev1=new Map(first.map(p=>[p.playerId,simpleTargetKey(p)])),prev2=new Map(second.map(p=>[p.playerId,simpleTargetKey(p)]));
 return {language:simplePlanLanguage,title:word.title,alliance:getContext()?.allianceName||getContext()?.alliance?.name||'ACC',side:side.toUpperCase(),date:week,starterCount:event.starters.length,reserveCount:event.reserves.length,phase1:word.phase1,phase2:word.phase2,phase3:word.phase3,first:grouping('start_0_10'),second:grouping('middle_10_25',prev1),third:grouping('final_25_30',prev2),optional:Boolean(simpleFinalEnabled[side]),reservesTitle:word.reserves,reserves:event.reserves.map(p=>p.game_name||p.name||p.id),ready:word.ready,condition:word.condition,note:word.note,none:word.none};
}
function simpleRenderPreview(host){
 labBack(host,'map');labHero(host,3,labText('preview'),labText('planHint'));
 if(!generated?.result?.complete){host.append(textNode('p',planLang('needTeam'),'muted'));return}
 host.append(textNode('p','TEAM '+simpleSide.toUpperCase(),'ds-lab-selected-side'));
 const data=generated.result.events[simpleSide];const summary=document.createElement('section');summary.className='ds-lab-final-summary';summary.append(textNode('strong',lp('finalSummary')+' · TEAM '+simpleSide.toUpperCase()));const details=document.createElement('div');details.className='ds-lab-stats';details.append(labStat(labText('starters'),data.starters.length,20),labStat(labText('reserves'),data.reserves.length,10),labStat(lp('initial'),new Set((tacticalPlans?.[simpleSide]?.phases?.start_0_10||[]).map(x=>x.building).filter(x=>x&&x!=='unassigned')).size));summary.append(details,textNode('p',lp('finalHelp'),'muted small'));host.append(summary);
 if(!simpleConfirmed[simpleSide]){host.append(textNode('p',planLang('waiting'),'muted'));const back=textNode('button',planLang('confirmAssignments'));back.className='primary';back.type='button';back.onclick=()=>{simpleTab='map';simpleRender()};host.append(back);return}
 const languageLabel=document.createElement('label');languageLabel.className='ds-plan-language';languageLabel.append(textNode('span',planLang('language')));
 const language=document.createElement('select');for(const [id,name] of [['it','🇮🇹 Italiano'],['en','🇬🇧 English'],['fr','🇫🇷 Français'],['es','🇪🇸 Español'],['de','🇩🇪 Deutsch']])language.add(new Option(name,id));language.value=simplePlanLanguage;language.onchange=()=>{simplePlanLanguage=language.value;simpleRender()};languageLabel.append(language);host.append(languageLabel);
 const section=document.createElement('section');section.className='ds-preview-export ds-plan-graphic-section';section.append(labLabelIcon(textNode('h4',''),'preview',planLang('planPreview')),textNode('p',lp('exportHint'),'muted small'));
 const canvas=document.createElement('canvas');canvas.className='ds-plan-graphic-canvas';canvas.setAttribute('role','img');const model=simplePlanModel(simpleSide);
 if(root.ACCBattlePlanImage?.draw&&model)root.ACCBattlePlanImage.draw(canvas,model);else section.append(textNode('p','Anteprima grafica non disponibile.','muted'));
 section.append(canvas);
 const actions=document.createElement('div');actions.className='ds-plan-graphic-actions';const exportButton=textNode('button',({it:'Esporta',en:'Export',fr:'Exporter',es:'Exportar',de:'Exportieren'})[simplePlanLanguage]);exportButton.type='button';exportButton.className='primary';exportButton.setAttribute('aria-expanded','false');
 const choice=document.createElement('div');choice.className='ds-plan-export-choices';choice.hidden=true;
 for(const fmt of ['png','jpg']){const b=textNode('button',fmt.toUpperCase());b.type='button';b.className='secondary';b.onclick=()=>{try{root.ACCBattlePlanImage.download(canvas,fmt,'ACC_DS_'+week+'_TEAM_'+simpleSide.toUpperCase()+'_'+simplePlanLanguage);choice.hidden=true;exportButton.setAttribute('aria-expanded','false')}catch(e){console.error('Battle plan export failed',e);setSimpleStatus('Esportazione non riuscita.')}};choice.append(b)}
 exportButton.onclick=()=>{choice.hidden=!choice.hidden;exportButton.setAttribute('aria-expanded',String(!choice.hidden))};actions.append(exportButton,choice);section.append(actions);host.append(section);
 const save=labLabelIcon(textNode('button',''),'save',al('save'));save.type='button';save.className='primary';save.disabled=!battleCanEdit(week,simpleSide)||!simpleAllowed()||archiveBusy;save.onclick=()=>saveBattlePlan(simpleSide);const finalActions=document.createElement('div');finalActions.className='ds-lab-final-actions';finalActions.append(save);
 const edit=textNode('button','‹ '+planLang('editAgain'));edit.type='button';edit.className='secondary';edit.disabled=!simpleAllowed();edit.onclick=()=>{simpleConfirmed[simpleSide]=false;simpleTab='map';simpleRender()};finalActions.append(edit);host.append(finalActions);
}
function simpleInit(){const e=$('ds-simple-planner');if(!e)return;e.querySelectorAll('[data-simple-tab]').forEach(b=>b.onclick=()=>labOpenTab(b.dataset.simpleTab));simpleRender()}

function renderTactical(){simpleRender();root.ACCDSMap?.clear();const box=$('ds-tactical-output');if(!box)return;box.replaceChildren();if(!tacticalPlans||!generated||!officer(getContext()))return;
 for(const ev of ['a','b']){const side=document.createElement('div');side.className='ds-tactical-event';side.append(textNode('h4',tt('event')+' '+ev.toUpperCase()+' · '+tt(tacticalPlans[ev].strategyId)));
 const counter=tacticalPlans[ev].finalCounter||'none';const activeCounter=counter==='none'?tacticalPlans[ev].strategyId:counter;
 const noteKey=({delayed_silo:'lateWarning',anti_silo:'antiWarning',mobile_disruption:'mobileWarning',economic_control:'economicWarning',attrition:'attritionWarning'})[activeCounter];
 if(noteKey)side.append(textNode('p',tt(noteKey),'ds-tactical-alert'));
 if(counter!=='none')side.append(textNode('p',tt('fallback')+': '+tt(counter)+'. '+tt('triggerHint'),'muted small'));
 const coordinator=document.createElement('label');coordinator.className='ds-tactical-coordinator';coordinator.append(textNode('span',tt('commander')));
 const cmd=document.createElement('select');cmd.setAttribute('aria-label',tt('commander')+' '+ev.toUpperCase());cmd.add(new Option(tt('commanderNone'),''));
 for(const starter of generated.result.events[ev].starters)cmd.add(new Option(starter.game_name||starter.name||starter.id,starter.id));
 cmd.value=tacticalCommanders.get(ev)||'';
 cmd.addEventListener('change',()=>{if(officer(getContext())&&generated&&sameIdentity(generated.identity))tacticalCommanders.set(ev,cmd.value)});
 coordinator.append(cmd);side.append(coordinator,textNode('p',tt('commanderNote'),'muted small'));

 for(const phase of root.ACCTactical.PHASES){const details=document.createElement('details');details.className='ds-tactical-phase';if(phase==='start_0_10')details.open=true;details.append(textNode('summary',tt('phase')+' '+tt(phase)));
 const ul=document.createElement('ul');for(const item of tacticalPlans[ev].phases[phase]){const li=document.createElement('li');li.append(textNode('span',tacticalLabel(item.name?{game_name:item.name}:item.playerId)+(item.manual?' · '+tt('manual'):'')),textNode('span',root.ACCTactical.BUILDINGS[item.building]||item.building));ul.append(li)}details.append(ul);
 const swap=document.createElement('div');swap.className='ds-tactical-swap';const selections=[];
 for(const key of ['first','second']){const label=document.createElement('label');label.append(textNode('span',tt(key)));const sel=document.createElement('select');sel.setAttribute('aria-label',tt(key)+' '+tt('event')+' '+ev+' '+tt(phase));for(const item of tacticalPlans[ev].phases[phase])sel.add(new Option(item.name,item.playerId));label.append(sel);swap.append(label);selections.push(sel)}
 if(selections[1].options.length>1)selections[1].selectedIndex=1;
 const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=tt('swap');button.addEventListener('click',()=>{if(!officer(getContext())||!generated||!tacticalPlans)return;const newPlan=root.ACCTactical.swapAssignments(tacticalPlans[ev],phase,selections[0].value,selections[1].value,generated.result.events[ev].starters);
 if(newPlan.error){console.warn('DS tactical swap failed',newPlan.error);$('ds-tactical-message').textContent=tt('conflict');return}tacticalPlans={...tacticalPlans,[ev]:newPlan};renderTactical();});swap.append(button);details.append(swap);side.append(details)}box.append(side)}
 if(false&&root.ACCDSMap&&sameIdentity(generated.identity)){root.ACCDSMap.render({plans:tacticalPlans,results:generated.result.events,week,allianceId:generated.identity.allianceId,client:getClient(),locale:getContext()?.lang||'it',getLocale:()=>getContext()?.lang||'it',onAuthorized:()=>officer(getContext())&&Boolean(generated)&&sameIdentity(generated.identity)&&Boolean(tacticalPlans)});}
}
function generateTactical(){if(!officer(getContext())||!generated?.result?.complete||generated.starters!==20||generated.reserves!==10||!root.ACCTactical||!sameIdentity(generated.identity))return;
 const plans={};for(const ev of ['a','b']){const strategy=$('ds-tactical-strategy-'+ev).value;const preferences=Object.fromEntries(tacticalPreferences);const p=root.ACCTactical.planEvent(generated.result.events[ev].starters,strategy,preferences,{finalCounter:$('ds-tactical-counter-'+ev)?.value||'none'});if(p.error){console.warn('DS tactical plan failed',p.error);$('ds-tactical-message').textContent=tt('missing');return}plans[ev]=p}
 tacticalPlans=plans;tacticalCommanders.clear();renderTactical();$('ds-tactical-message').textContent=tt('generated')+' '+tt('unknownSkills')+' A '+plans.a.manualPreferenceCount+'/20, B '+plans.b.manualPreferenceCount+'/20. '+tt('noSaved')+' '+tt('counterWarning');
}

const tr=k=>(translations[getContext()?.lang]||translations.it)[k]||translations.it[k]||k;
function msg(s='',error=false){const el=$('ds-lineups-msg');if(el){el.textContent=s;el.classList.toggle('error',error)}}
function clear(){excludeR1=false;syncMonitor?.stop();syncMonitor=null;archiveBusy=false;archiveMore=false;if(cutoffTimer!==null)clearTimeout(cutoffTimer);cutoffTimer=null;manualWindow=false;rotationCycle=null;resetLocalDraftState();renderLocalDraftNotice();confirmedRevision={a:null,b:null};confirmedConflict={a:null,b:null};signupSeq++;signupReviewed=null;signupPending=null;signupFailed=false;renderSignupNotice();archiveSelected=null;archiveLoadedFor='';battleArchive=[];battleRevisions={a:0,b:0};battleRevisionIdentity='';simplePicks={a:new Map(),b:new Map()};simpleInitialized.clear();simpleTab="home";simpleFinalEnabled={a:false,b:false};simpleConfirmed={a:false,b:false};resetTactical();tacticalPreferences.clear();loaded=[];allRoster=[];loadedAllianceId='';groups.clear();savedGroups.clear();rotationStats.clear();previousExclusions.clear();rotationHistoryAvailable=false;manualRosterFallback=false;week='';schedule=null;locked=false;persistAvailable=false;savedDraft=null;generated=null;const persist=$('ds-lineups-persist');if(persist)persist.textContent='';setSaveButtons();$('ds-lineups-output')?.replaceChildren();$('ds-manual-editor')?.classList.add('hidden');$('ds-lineups-classifications')?.replaceChildren();$('ds-lineups-editor')?.classList.add('hidden');if($('ds-lineups-generate'))$('ds-lineups-generate').disabled=true;if($('ds-lineups-week'))$('ds-lineups-week').textContent=''}
function setSaveButtons(){const a=$('ds-lineups-save-groups'),b=$('ds-lineups-save-draft');if(a)a.disabled=busy||!persistAvailable||!loaded.length||!officer(getContext());if(b)b.disabled=busy||!persistAvailable||!generated||!officer(getContext())||locked;}
function persistenceMessage(text){const el=$('ds-lineups-persist');if(el)el.textContent=text;}
function missingSchema(e){return ['42P01','PGRST205','PGRST116'].includes(e?.code)||/relation .*does not exist|could not find the table/i.test(e?.message||'')}
function saveIdentity(){const c=getContext();return {allianceId:c?.allianceId,week};}
function sameIdentity(s){return officer(getContext())&&getContext()?.allianceId===s.allianceId&&week===s.week;}
function renderSavedDraft(){if(!savedDraft||!Array.isArray(savedDraft.assignments?.a?.starters))return;const box=$('ds-lineups-output');box.replaceChildren();box.append(textNode('p',tr('loadedDraft'),'muted small'));const byId=new Map(loaded.map(p=>[p.id,p]));for(const e of ['a','b']){const team=savedDraft.assignments[e];if(!team)continue;const section=document.createElement('section');section.className='ds-lineups-team';section.append(textNode('h4',tr('missing'+e.toUpperCase())));for(const pos of ['starters','reserves']){section.append(textNode('h5',tr(pos)+' ('+(team[pos]||[]).length+')'));const ol=document.createElement('ol');for(const id of team[pos]||[]){const p=byId.get(id);ol.append(textNode('li',p?.game_name||tr('missingPlayer')+id))}section.append(ol)}box.append(section)}}
function reset(){++request;clear();msg()}
function open(){syncAvailability();if(!officer(getContext())){reset();const restricted=$('ds-lineups-area');if(restricted)restricted.classList.add('hidden');return}root.ACCDSChatPresets?.open(getContext());void root.ACCSyncSharedStrategies?.();if(loadedAllianceId&&getContext()?.allianceId!==loadedAllianceId)reset();const ok=officer(getContext())&&Boolean(getContext()?.allianceId);const box=$('ds-lineups-area');if(!box)return;box.classList.toggle('hidden',!ok);if(!ok){reset();return}translate();if(!week)msg(tr('loading'));ensureLoaded();simpleRender();void syncMonitor?.check(true)}
let loadingFor='';
function ensureLoaded(){
 const c=getContext();if(!officer(c)||!c.allianceId)return;
 const target=String(c.allianceId)+'|'+getWeek();
 if(loadingFor===target||((loadedAllianceId===c.allianceId)&&week===getWeek()&&schedule))return;
 loadingFor=target;Promise.resolve(load()).finally(()=>{if(loadingFor===target)loadingFor=''});
}
function getWeek(){
 // Always derive the current Friday from server time. Never depend on the
 // registrations page having been opened or its selected/previous week.
 const calendar=root.ACCDS?.calendar;
 if(calendar?.fridayFor&&calendar?.serverParts)return calendar.fridayFor(calendar.serverParts(new Date(),-120).slice(0,10));
 const now=new Date(Date.now()-120*60000),day=now.getUTCDay(),days=(5-day+7)%7;
 now.setUTCDate(now.getUTCDate()+days);
 return now.toISOString().slice(0,10);
}
async function load(){const ctx=getContext();if(!officer(ctx)||!ctx.allianceId){reset();return}const aid=ctx.allianceId,when=getWeek(),token=++request;clear();week=when;loadedAllianceId=aid;msg(tr('loading'));
 const client=getClient();if(!client){msg(tr('failed'),true);return}
 try{
 const [players,regs,time,locks,rules]=await Promise.all([
  client.from('alliance_members').select('id,game_name,t1_power,rank').eq('alliance_id',aid).is('archived_at',null).order('game_name'),
  client.from('acc_ds_registrations').select('player_id,availability').eq('alliance_id',aid).eq('event_friday',when),
  client.from('acc_ds_week_schedule').select('slot_a_time,slot_b_time,server_utc_offset_minutes').eq('alliance_id',aid).eq('event_friday',when),
  client.from('acc_ds_week_locks').select('locked_at').eq('alliance_id',aid).eq('event_friday',when),
   client.from('acc_ds_rotation_rules').select('exclude_r1').eq('alliance_id',aid).maybeSingle()]);
 if(token!==request||getContext()?.allianceId!==aid||!officer(getContext()))return;
 for(const r of [players,regs,time,locks,rules])if(r.error)throw r.error;
  excludeR1=rules.data?.exclude_r1===true;
 schedule=time.data?.[0]||{slot_a_time:'09:00:00',slot_b_time:'18:00:00',server_utc_offset_minutes:-120};locked=!!locks.data?.length;
 if(!schedule){msg(tr('missing'),true);return}
 allRoster=players.data||[];
 const picks=signupStates(regs.data);signupReviewed=picks;signupPending=null;signupFailed=false;
 rebuildAvailability();
 watchCutoff();
 // Restricted tables are entirely optional until reviewed and deployed on acc-test.
 const [privateGroups,privateDraft,confirmedTeams]=await Promise.all([
  client.from('acc_ds_planner_groups').select('player_id,group_code,revision').eq('alliance_id',aid),
  client.from('acc_ds_lineup_drafts').select('assignments,revision,starters_per_slot,reserves_per_slot').eq('alliance_id',aid).eq('event_friday',when),
  client.from('acc_ds_confirmed_lineups').select('team,lineup,revision').eq('alliance_id',aid).eq('event_friday',when)]);
 if(token!==request||getContext()?.allianceId!==aid||!officer(getContext()))return;
 if(!confirmedTeams.error)confirmedRevision={a:0,b:0};
 for(const row of confirmedTeams.error?[]:confirmedTeams.data||[]){if(!['a','b'].includes(row.team))continue;confirmedRevision[row.team]=validConfirmedRevision(row.revision)?row.revision:null;simplePicks[row.team]=new Map([...(row.lineup.starters||[]).map(id=>[id,'starter']),...(row.lineup.reserves||[]).map(id=>[id,'reserve'])]);simpleInitialized.add(row.team);}
 persistAvailable=!privateGroups.error&&!privateDraft.error;
 if(persistAvailable){
  for(const g of privateGroups.data||[]){if(['core','strong','rotation'].includes(g.group_code)){savedGroups.set(g.player_id,{group:g.group_code,revision:g.revision});groups.set(g.player_id,{group:g.group_code,prevExcluded:false})}}
  savedDraft=privateDraft.data?.[0]||null;
  if(savedDraft){$('ds-lineups-starters').value=String(savedDraft.starters_per_slot);$('ds-lineups-reserves').value=String(savedDraft.reserves_per_slot)}
 }
 loadAlgorithmSettings();await loadRotationHistory(aid,when,token);if(token!==request||getContext()?.allianceId!==aid)return;
 readLocalDraft();
 renderRows();simpleRender();setSaveButtons();
 const offered=localDraftPending;
 await fetchBattleArchive();
 if(token!==request||!sameIdentity({allianceId:aid,week:when})||ctx.userId!==getContext()?.userId)return;
 if(offered&&offered===localDraftPending&&canAutoResume(offered))resumeLocalDraft();
 syncMonitor=root.ACCDSSync?.start({
  client,context:getContext,week:when,
  valid:()=>token===request&&sameIdentity({allianceId:aid,week:when})&&getWeek()===when,
  versions:()=>({lineups:{...confirmedRevision},plans:battleRevisionIdentity===aid+'|'+when?{...battleRevisions,...localDraftRecovered}:{} }),
  signupCheck:()=>{if(!confirmingLineup&&!archiveBusy)void readSignups({report:true})}
 });
 persistenceMessage(tr(persistAvailable?'schemaReady':'schemaMissing'));
 if(savedDraft)renderSavedDraft();
 msg((locked?tr('closed')+' ':'')+tr('ready')+loaded.length+(loaded.length?'. '+tr('refresh'):''),!loaded.length);
 }catch(e){if(token===request){clear();console.warn('DS lineups load failed',e);msg(tr('failed'),true)}}
}
function renderRows(manualSelections=null){simpleRender();const container=$('ds-lineups-classifications');if(!container)return;container.replaceChildren();$('ds-lineups-editor').classList.toggle('hidden',!schedule);
 $('ds-lineups-generate').disabled=!loaded.length;renderManualEditor(true,manualSelections);
 $('ds-lineups-week').textContent=week+(schedule?` · A ${'09:00'} / B ${'18:00'} (${root.ACCDS?.calendar.utcOffset(Number(schedule.server_utc_offset_minutes))||''})`:'');
 if(!loaded.length)return;
 for(const p of loaded){const row=document.createElement('div');row.className='ds-lineups-player';const name=document.createElement('div');const title=document.createElement('strong');title.textContent=p.game_name;const info=document.createElement('small');info.className='muted';info.textContent=` · ${p.availability.toUpperCase()} · T1 ${Number(p.t1_power)>0?new Intl.NumberFormat(getContext()?.lang||'it').format(Number(p.t1_power)):tr('unknown')}`;name.append(title,info);
  const group=document.createElement('select');group.setAttribute('aria-label',p.game_name+' · '+tr('group'));for(const g of ['unrated','rotation','strong','core'])group.add(new Option(t1GroupName(g),g));group.value=effectiveT1Group(p);
  const priority=document.createElement('label');priority.className='ds-lineups-priority';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=previousExclusions.has(p.id);checkbox.disabled=true;const text=document.createElement('span');text.textContent=tr('priority');priority.append(checkbox,text);
  const change=()=>{groups.set(p.id,{group:group.value});generated=null;resetTactical();setSaveButtons();$('ds-lineups-output').replaceChildren();msg(({it:'Impostazioni provvisorie modificate. Premi Genera bozza.',en:'Draft settings changed. Generate again.',fr:'Brouillon modifié. Régénérez les équipes.',es:'Borrador modificado. Regenera los equipos.',de:'Entwurf geändert. Teams erneut erstellen.'})[getContext()?.lang]||'Impostazioni provvisorie modificate.');};group.addEventListener('change',change);
  const specialty=document.createElement('label');specialty.className='ds-lineups-specialty';specialty.append(textNode('span',tt('preference')));const spec=document.createElement('select');for(const code of root.ACCTactical?.PREFERENCES||['unknown'])spec.add(new Option(tt(code),code));spec.value=tacticalPreferences.get(p.id)||'unknown';spec.setAttribute('aria-label',p.game_name+' · '+tt('preference'));spec.addEventListener('change',()=>{tacticalPreferences.set(p.id,spec.value);tacticalPlans=null;root.ACCDSMap?.clear();$('ds-tactical-output')?.replaceChildren();if($('ds-tactical-message'))$('ds-tactical-message').textContent=tt('noSaved')});specialty.append(spec);
  row.append(name,group,priority,specialty);container.append(row);
 }
}
const manualTranslations={
 it:{team:'Team',count:'{team} {kind}: richiesti {expected}, selezionati {actual}',duplicate:'Giocatore selezionato più volte: {name}',availability:'Disponibilità non valida: {name}',updated:'Formazioni aggiornate: 20 titolari e 10 riserve per Team. Prepara gli incarichi tattici prima della conferma.',editable:'Formazioni aggiornate. Puoi ancora modificarle prima della conferma.'},
 en:{team:'Team',count:'{team} {kind}: {expected} required, {actual} selected',duplicate:'Player selected more than once: {name}',availability:'Invalid availability: {name}',updated:'Lineups updated: 20 starters and 10 reserves per team. Prepare tactical assignments before confirmation.',editable:'Lineups updated. You can still edit them before confirming.'},
 fr:{team:'Équipe',count:'{team} {kind} : {expected} requis, {actual} sélectionnés',duplicate:'Joueur sélectionné plusieurs fois : {name}',availability:'Disponibilité invalide : {name}',updated:'Formations mises à jour : 20 titulaires et 10 réservistes par équipe. Préparez les affectations tactiques avant confirmation.',editable:'Formations mises à jour. Vous pouvez encore les modifier avant confirmation.'},
 es:{team:'Equipo',count:'{team} {kind}: {expected} requeridos, {actual} seleccionados',duplicate:'Jugador seleccionado varias veces: {name}',availability:'Disponibilidad no válida: {name}',updated:'Formaciones actualizadas: 20 titulares y 10 reservas por equipo. Prepara las asignaciones tácticas antes de confirmar.',editable:'Formaciones actualizadas. Aún puedes modificarlas antes de confirmar.'},
 de:{team:'Team',count:'{team} {kind}: {expected} erforderlich, {actual} ausgewählt',duplicate:'Spieler mehrfach ausgewählt: {name}',availability:'Ungültige Verfügbarkeit: {name}',updated:'Aufstellungen aktualisiert: 20 Starter und 10 Reservespieler pro Team. Vor der Bestätigung taktische Aufgaben zuweisen.',editable:'Aufstellungen aktualisiert. Du kannst sie vor der Bestätigung noch bearbeiten.'}
};
function manualText(key,vars={}){const lang=(getContext()?.lang||document.documentElement.lang||'it').slice(0,2);let value=(manualTranslations[lang]||manualTranslations.it)[key]||manualTranslations.it[key]||key;for(const [k,v] of Object.entries(vars))value=value.replaceAll('{'+k+'}',String(v));return value;}
function textNode(tag,text,className){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el}
function manualMode(){return document.querySelector('input[name="ds-compose-mode"]:checked')?.value==='manual'}
function renderManualEditor(empty=false,retained=null){
 const clearBtn=$('ds-manual-clear');if(clearBtn)clearBtn.textContent=clearSelectionText('button');
 const box=$('ds-manual-editor'),fields=$('ds-manual-fields');if(!box||!fields)return;
 box.classList.toggle('hidden',!loaded.length||!officer(getContext()));fields.replaceChildren();
 const selected=generated?.result?.events;
 const used=new Set();
 for(const side of ['a','b'])for(const kind of ['starters','reserves']){
   const section=document.createElement('div');section.className='ds-manual-field';
   const label=document.createElement('label');label.textContent=manualText('team')+' '+side.toUpperCase()+' · '+tr(kind)+' ('+(kind==='starters'?20:10)+')';
   const select=document.createElement('select');select.id='ds-manual-'+side+'-'+kind;select.multiple=true;select.size=9;
   const ids=retained?.get(select.id)||new Set(empty?[]:(selected?.[side]?.[kind]||[]).map(p=>p.id));
   const allowed=loaded.filter(x=>x.availability===side||x.availability==='both');const allowedIds=new Set(allowed.map(p=>p.id));
   const roster=[...allowed,...(retained?allRoster.filter(p=>ids.has(p.id)&&!allowedIds.has(p.id)):[])];
   for(const person of roster.sort((a,b)=>String(a.game_name||'').localeCompare(String(b.game_name||'')))){
     const option=new Option((person.game_name||person.name||person.id)+(allowedIds.has(person.id)?'':' · '+signupWords()[7]),person.id,false,ids.has(person.id));select.add(option);
   }
   label.append(select);section.append(label);fields.append(section);
 }
 $('ds-manual-status').textContent='';
}
function clearManualSelections(){
 if(!loaded.length||!officer(getContext())||!battleCanEdit(week,'a')||!battleCanEdit(week,'b')||busy)return false;
 const fields=['a','b'].flatMap(side=>['starters','reserves'].map(kind=>$('ds-manual-'+side+'-'+kind)));
 if(fields.some(field=>!field)||!fields.some(field=>field.selectedOptions.length))return false;
 if(!window.confirm(clearSelectionText('confirm','a')+' '+clearSelectionText('confirm','b')))return false;
 for(const field of fields)for(const option of field.options)option.selected=false;
 $('ds-manual-status').textContent=({it:'Selezioni manuali A/B svuotate. Le formazioni applicate o salvate non sono state modificate.',en:'Manual A/B selections cleared. Applied and saved lineups were not changed.',fr:'Sélections manuelles A/B vidées. Formations sauvegardées inchangées.',es:'Selecciones manuales A/B vaciadas. Formaciones guardadas sin cambios.',de:'Manuelle Auswahl A/B geleert. Gespeicherte Aufstellungen unverändert.'})[(getContext()?.lang||'it').slice(0,2)]||'Selezioni manuali svuotate.';
 return true;
}
function applyManualEditor(){
 if(!loaded.length||!officer(getContext())||!battleCanEdit(week,'b'))return;
 const members=new Map(loaded.map(p=>[p.id,p])),events={},ids=new Set(),errors=[];
 for(const side of ['a','b']){
   const e={};for(const [kind,count] of [['starters',20],['reserves',10]]){
     const field=$('ds-manual-'+side+'-'+kind),chosen=[...field.selectedOptions].map(o=>o.value);
     if(chosen.length>count)errors.push(manualText('count',{team:manualText('team')+' '+side.toUpperCase(),kind:tr(kind),expected:count,actual:chosen.length}));
     e[kind]=chosen.map(id=>members.get(id)).filter(Boolean);
     for(const id of chosen){if(ids.has(id))errors.push(manualText('duplicate',{name:members.get(id)?.game_name||id}));ids.add(id);
       const p=members.get(id);if(!p||!(p.availability===side||p.availability==='both'))errors.push(manualText('availability',{name:id}))}
   }events[side]=e;
 }
 const status=$('ds-manual-status');if(errors.length){status.textContent=errors.join(' · ');return;}
 const metrics={};for(const side of ['a','b'])metrics[side]=root.ACCLineupEngine.metrics(events[side].starters);
 const excluded=loaded.filter(p=>!ids.has(p.id));
 generated={result:{events,metrics,excluded,errors:[],warnings:[],complete:true},starters:Math.max(...Object.values(events).map(e=>e.starters.length)),reserves:Math.max(...Object.values(events).map(e=>e.reserves.length)),identity:saveIdentity()};
 resetTactical();simpleConfirmed={a:false,b:false};simpleFinalEnabled={a:false,b:false};setSaveButtons();showTactical();
 const output=$('ds-lineups-output');output.replaceChildren();output.append(textNode('p',manualText('updated'),'ds-lineups-result-ok'));
 for(const side of ['a','b']){const block=document.createElement('section');block.className='ds-lineups-team';block.append(textNode('h4',manualText('team')+' '+side.toUpperCase()));for(const kind of ['starters','reserves'])block.append(textNode('p',tr(kind)+': '+events[side][kind].map(p=>p.game_name||p.id).join(', ')));output.append(block)}
 renderFinalActions();simpleRender();status.textContent=manualText('editable');
}
function generate(){if(!rotationCycle){msg(aw('missingHistory'),true);return}const ctx=getContext();if(!officer(ctx)||!schedule||!loaded.length)return;
 if(week!==getWeek()){clear();msg(tr('refresh'),true);return;}
 const n=Number($('ds-lineups-starters').value),r=Number($('ds-lineups-reserves').value);
 if(!Number.isInteger(n)||!Number.isInteger(r)||n<1||r<0||n+r>30){msg(tr('badCounts'),true);return}
 const input=algorithmInput();
 const result=root.ACCLineupEngine.makeLineups(input,{starters:n,reserves:r,...algorithmSettings});resetTactical();generated={result,starters:n,reserves:r,identity:saveIdentity()};simpleConfirmed={a:false,b:false};simpleFinalEnabled={a:false,b:false};setSaveButtons();showTactical();const output=$('ds-lineups-output');output.replaceChildren();
 output.append(textNode('p',result.complete?tr('complete'):tr('blocked'),result.complete?'ds-lineups-result-ok':'ds-lineups-result-error'));
 for(const e of ['a','b']){const team=result.events[e],metric=result.metrics[e];const section=document.createElement('section');section.className='ds-lineups-team';section.append(textNode('h4',`${tr('missing'+e.toUpperCase())} · ${schedule['slot_'+e+'_time']?.slice(0,5)||''} · ${team.starters.length}/${n} + ${team.reserves.length}/${r}`));
 const sum=metric.known?new Intl.NumberFormat(getContext()?.lang||'it').format(metric.total):tr('unknown');const median=metric.median!==null?new Intl.NumberFormat(getContext()?.lang||'it').format(metric.median):tr('unknown');section.append(textNode('p',`${tr('power')}: ${sum} · ${tr('median')}: ${median} (${metric.known}/${team.starters.length})`,'muted small'));
 for(const [label,list] of [[tr('starters'),team.starters],[tr('reserves'),team.reserves]]){section.append(textNode('h5',`${label} (${list.length})`));const ul=document.createElement('ol');for(const p of list){const li=textNode('li',p.game_name);ul.append(li)}section.append(ul)}output.append(section)}
 const excluded=textNode('p',`${tr('excluded')}: ${result.excluded.length}${result.excluded.length?' · '+result.excluded.map(p=>p.game_name).join(', '):''}`,'muted small');output.append(excluded);
 const issues=[...result.errors,...result.warnings].map(k=>k==='missing-strong-history'?tr('noHistory'):k==='unknown-t1'?tr('unknown')+' T1':k==='available-but-excluded'?tr('excluded')+': '+result.excluded.length:k);
 if(input.some(p=>p.group==='strong'))issues.push(tr('noHistory'));
 if(issues.length)output.append(textNode('p',`${tr('warnings')}: ${[...new Set(issues)].join(' · ')}`,'ds-lineups-result-error'));
 output.append(textNode('p',tr('noSkills')+' '+tr('readonly'),'muted small'));renderFinalActions();renderManualEditor();simpleRender();msg(result.complete?tr('complete'):tr('blocked'),!result.complete);
}
// Explicit finalization: never silently promotes a laboratory draft to an official lineup.
async function finalizeSlot(slot){
 const identity=saveIdentity(),ctx=getContext(),client=getClient();
 if(!officer(ctx)||!generated?.result?.complete||!sameIdentity(identity)||busy||registrationClosed())throw Error('Official roster finalization is closed; save the tactical battle plan instead');
 const team=generated.result.events[slot.toLowerCase()];
 const plan=tacticalPlans?.[slot.toLowerCase()];
 if(!team||generated.starters!==20||generated.reserves!==10)throw Error('A final DS formation requires 20 starters and 10 reserves');
 if(!plan||!simpleConfirmed[slot.toLowerCase()]||root.ACCTactical.PHASES.some(phase=>plan.phases?.[phase]?.some(p=>p.building==='unassigned')))throw Error(lineupText('needTactics'));
 const eligible=loaded.filter(p=>[slot.toLowerCase(),'both'].includes(String(p.availability).toLowerCase())).map(p=>p.id);
 const roster=root.ACCDSFinalRoster.build({starters:team.starters.map(p=>p.id),reserves:team.reserves.map(p=>p.id),eligible});
 const initial=root.ACCDSSharedBridge.normalizePlan({phases:Object.fromEntries(root.ACCDSSharedBridge.PHASES.map(phase=>[phase,plan.phases[phase].map(row=>({playerId:row.playerId,building:row.building}))]))});
 const fingerprint=await root.ACCDSFinalRoster.fingerprint(initial);
 if(!sameIdentity(identity))throw Error('Alliance or DS week changed');
 if(!root.confirm(lineupText('confirm',{slot})))return false;
 if(!await signupsPermitConfirmation(slot.toLowerCase(),[...team.starters,...team.reserves].map(p=>p.id))||!sameIdentity(identity))return false;
 const receipt=await root.ACCDSFinalRoster.createAndFinalize(client,{identity:{...identity,event:slot},plan:initial,fingerprint,roster});
 if(!sameIdentity(identity))throw Error('Context changed; reload history');
 root.ACCDSHistoryView?.open();return receipt;
}
function renderFinalActions(){const output=$('ds-lineups-output');if(!output||!generated)return;
 const bar=document.createElement('div');bar.className='ds-lineups-controls';
 for(const slot of ['A','B']){const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=lineupText('button',{slot});button.disabled=!generated.result?.complete||generated.starters!==20||generated.reserves!==10||!tacticalPlans?.[slot.toLowerCase()]||!simpleConfirmed[slot.toLowerCase()]||!officer(getContext())||registrationClosed();
 button.onclick=async()=>{button.disabled=true;try{const saved=await finalizeSlot(slot);if(saved!==false)msg(lineupText('success',{slot}))}catch(e){msg(lineupText('failure'),true)}finally{button.disabled=false}};bar.append(button)}output.append(bar);
 output.append(textNode('p','Prepara il piano tattico nel Laboratorio, poi conferma. La conferma salva insieme il piano iniziale e la formazione definitiva; non serve aprire DS Live.','muted small'));
}
async function saveGroups(){if(!persistAvailable||busy||!officer(getContext()))return;
 const identity=saveIdentity(),client=getClient(),changes=[];
 for(const p of allRoster){const value=groups.get(p.id)?.group,old=savedGroups.get(p.id);if(value&&value!==old?.group)changes.push({player_id:p.id,group_code:value,expected_revision:old?.revision||0})}
 if(!changes.length){msg(tr('groupsUnchanged'));return}
 busy=true;setSaveButtons();msg(tr('saving'));
 try{if(typeof client?.rpc!=='function')throw Error('RPC unavailable');const res=await client.rpc('acc_ds_save_planner_groups',{p_alliance_id:identity.allianceId,p_changes:changes});
 if(!sameIdentity(identity))return;if(res.error)throw res.error;const rows=await client.from('acc_ds_planner_groups').select('player_id,group_code,revision').eq('alliance_id',identity.allianceId);
 if(!sameIdentity(identity))return;if(rows.error)throw rows.error;savedGroups.clear();for(const row of rows.data||[])savedGroups.set(row.player_id,{group:row.group_code,revision:row.revision});msg(tr('groupsSaved'));
 }catch(e){if(sameIdentity(identity))msg((e.code==='40001'||e.code==='23505'?tr('conflict'):tr('saveFailed')),true)}finally{busy=false;setSaveButtons()}
}
async function saveDraft(){if(!persistAvailable||!generated||busy||locked||!officer(getContext()))return;
 const identity=saveIdentity();if(generated.identity.week!==identity.week||generated.identity.allianceId!==identity.allianceId){msg(tr('refresh'),true);return}
 const {result,starters,reserves}=generated,client=getClient();
 const assignments=Object.fromEntries(['a','b'].map(e=>[e,{starters:result.events[e].starters.map(p=>p.id),reserves:result.events[e].reserves.map(p=>p.id)}]));
 const old=savedDraft?.revision||0;busy=true;setSaveButtons();msg(tr('saving'));
 try{
  const latest=await client.from('acc_ds_lineup_drafts').select('revision').eq('alliance_id',identity.allianceId).eq('event_friday',identity.week);
  if(!sameIdentity(identity))return;
  if(latest.error)throw latest.error;
  if((Number(latest.data?.[0]?.revision)||0)!==old){msg(tr('conflict')+' '+conflictDetails('draft'),true);return}
  const resp=await client.rpc('acc_ds_save_lineup_draft',{p_alliance_id:identity.allianceId,p_event_friday:identity.week,p_assignments:assignments,p_starters_per_slot:starters,p_reserves_per_slot:reserves,p_expected_revision:old});
  if(!sameIdentity(identity))return;
  if(resp.error)throw resp.error;
  const rev=Number(resp.data);
  if(!Number.isInteger(rev)||rev<=old)throw Error('Invalid draft revision');
  savedDraft={assignments,revision:rev,starters_per_slot:starters,reserves_per_slot:reserves};msg(tr('draftSaved'));
 }catch(e){if(sameIdentity(identity))msg((['40001','23505'].includes(e.code)?tr('conflict')+' '+conflictDetails('draft'):tr('saveFailed')),true)}finally{busy=false;setSaveButtons()}
}
function translate(){translateTactical();if(false&&tacticalPlans&&generated&&sameIdentity(generated.identity))root.ACCDSMap?.render({plans:tacticalPlans,results:generated.result.events,week,allianceId:generated.identity.allianceId,client:getClient(),locale:getContext()?.lang||'it',getLocale:()=>getContext()?.lang||'it',onAuthorized:()=>officer(getContext())&&sameIdentity(generated.identity)});const box=$('ds-lineups-area');if(!box)return;box.querySelectorAll('[data-lineups-t]').forEach(el=>el.textContent=tr(el.dataset.lineupsT));if(loaded.length)renderRows();const gen=$('ds-lineups-generate');if(gen)gen.textContent=manualMode()?mt('start'):mt('generate');const hint=$('ds-compose-hint');if(hint)hint.textContent=manualMode()?mt('hintManual'):mt('hintAuto')}
const manualUi={
 it:{compose:'Componi manualmente entrambi i Team e premi Applica formazione.',start:'Inizia formazione manuale',generate:'Genera bozza A/B',hintManual:'Seleziona 20 titolari e 10 riserve per ciascun Team.',hintAuto:'La bozza generata può essere modificata prima della conferma.'},
 en:{compose:'Build both teams manually and select Apply lineup.',start:'Start manual lineup',generate:'Generate A/B draft',hintManual:'Select 20 starters and 10 reserves for each team.',hintAuto:'You can edit the generated draft before confirmation.'},
 fr:{compose:'Composez les deux équipes manuellement puis appliquez la formation.',start:'Commencer la formation manuelle',generate:'Générer A/B',hintManual:'Sélectionnez 20 titulaires et 10 réservistes par équipe.',hintAuto:'Vous pouvez modifier le brouillon avant confirmation.'},
 es:{compose:'Crea ambos equipos manualmente y aplica la formación.',start:'Iniciar formación manual',generate:'Generar borrador A/B',hintManual:'Selecciona 20 titulares y 10 reservas por equipo.',hintAuto:'Puedes modificar el borrador antes de confirmarlo.'},
 de:{compose:'Beide Teams manuell zusammenstellen und Aufstellung übernehmen.',start:'Manuelle Aufstellung starten',generate:'A/B-Entwurf erstellen',hintManual:'Wähle je Team 20 Starter und 10 Reservisten.',hintAuto:'Der Entwurf kann vor der Bestätigung bearbeitet werden.'}
};
const mt=k=>{const l=getContext()?.lang||document.documentElement.lang||'it';return (manualUi[l]||manualUi.it)[k]};
function init({context,client}={}){getContext=context||getContext;getClient=client||getClient;$('ds-lineups-load').onclick=load;$('ds-lineups-generate').onclick=()=>{if(manualMode()){generated=null;resetTactical();renderManualEditor(true);$('ds-lineups-output').replaceChildren();msg(mt('compose'));}else generate()};$('ds-manual-apply').onclick=applyManualEditor;$('ds-manual-clear').onclick=clearManualSelections;document.querySelectorAll('input[name="ds-compose-mode"]').forEach(radio=>radio.addEventListener('change',()=>{$('ds-lineups-generate').textContent=manualMode()?mt('start'):mt('generate');$('ds-compose-hint').textContent=manualMode()?mt('hintManual'):mt('hintAuto')}));$('ds-lineups-save-groups').onclick=saveGroups;$('ds-lineups-save-draft').onclick=saveDraft;$('ds-tactical-generate').onclick=generateTactical;for(const ev of ['a','b'])for(const prefix of ['ds-tactical-strategy-','ds-tactical-counter-']){const sel=$(prefix+ev);if(sel)sel.addEventListener('change',()=>{tacticalPlans=null;tacticalCommanders.clear();root.ACCDSMap?.clear();$('ds-tactical-output')?.replaceChildren();if($('ds-tactical-message'))$('ds-tactical-message').textContent=tt('noSaved')})}translate();simpleInit();open()}
document.addEventListener('acc:ds-registrations-updated',event=>{
 if(!officer(getContext()))return;
 const ctx=getContext(),detail=event.detail||{};
 if(detail.allianceId&&detail.allianceId!==ctx?.allianceId)return;
 if(detail.week&&detail.week!==getWeek())return;
 if(!loadedAllianceId||loadedAllianceId!==ctx?.allianceId||week!==getWeek()){
  ensureLoaded();return;
 }
 if(typeof detail.locked==='boolean'&&detail.week===week)locked=detail.locked;
 if(signupReviewed)void readSignups();
});
root.ACCLineups={init,open,reset,translate,load,ensureLoaded,refreshStrategies:translateTactical};
})(typeof window!=='undefined'?window:globalThis);
