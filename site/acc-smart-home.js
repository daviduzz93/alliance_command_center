/* ACC v5.95: non-intrusive home guidance and officer queue. */
(function(root){'use strict';
const $=id=>document.getElementById(id);
const words={
 it:{now:'Consiglio del momento',pending:'Verifica fase personale…',unknown:'Apri la Corsa alle armi per verificare la fase corrente.',noMatch:'Organizza le risorse per la prossima fase della Corsa alle armi. Controlla prima le attività valide nel gioco.',match:'Sinergia con il VS di oggi',check:'Verifica sempre i requisiti nel gioco.',officer:'Da controllare',requests:'Richieste di ingresso',links:'Collegamenti ACC in attesa',signups:'Iscrizioni DS per venerdì',none:'Nessuna attività urgente rilevata.',unavailable:'Dati temporaneamente non disponibili',open:'Apri',prepare:'Valuta le iscrizioni prima della chiusura settimanale.',install:'Installa ACC',installed:'ACC installata',installHint:'Installa ACC dalla voce del menu del browser · Aggiungi a schermata Home.',installUnavailable:'Installazione disponibile dal menu del browser.'},
 en:{now:'Right now',pending:'Checking personal phase…',unknown:'Open Arms Race to verify your current phase.',noMatch:'Prepare resources for the next Arms Race phase. Verify eligible activities in the game.',match:'Today’s VS overlap',check:'Always check eligibility in game.',officer:'Requires attention',requests:'Join requests',links:'ACC link requests',signups:'Friday DS signups',none:'No immediate tasks found.',unavailable:'Data temporarily unavailable',open:'Open',prepare:'Review registrations before the weekly deadline.',install:'Install ACC',installed:'ACC installed',installHint:'Use the browser menu · Add to Home screen.',installUnavailable:'Install from your browser menu.'},
 fr:{now:'Conseil du moment',pending:'Vérification de la phase…',unknown:'Ouvrez la Course aux armements pour vérifier la phase.',noMatch:'Préparez les ressources pour la prochaine phase. Vérifiez dans le jeu.',match:'Synergie avec VS',check:'Vérifiez les activités valides dans le jeu.',officer:'À vérifier',requests:'Demandes d’adhésion',links:'Liaisons ACC en attente',signups:'Inscriptions DS vendredi',none:'Aucune tâche urgente.',unavailable:'Données indisponibles',open:'Ouvrir',prepare:'Vérifiez les inscriptions avant la clôture.',install:'Installer ACC',installed:'ACC installée',installHint:'Menu du navigateur · Ajouter à l’écran d’accueil.',installUnavailable:'Installation via le menu du navigateur.'},
 es:{now:'Consejo del momento',pending:'Comprobando fase…',unknown:'Abre Carrera Armamentista para comprobar la fase.',noMatch:'Prepara recursos para la siguiente fase. Verifica las actividades en el juego.',match:'Sinergia con VS',check:'Comprueba las actividades válidas en el juego.',officer:'Por revisar',requests:'Solicitudes de ingreso',links:'Vinculaciones ACC pendientes',signups:'Inscripciones DS del viernes',none:'No hay tareas urgentes.',unavailable:'Datos temporalmente no disponibles',open:'Abrir',prepare:'Revisa las inscripciones antes del cierre.',install:'Instalar ACC',installed:'ACC instalada',installHint:'Menú del navegador · Añadir a inicio.',installUnavailable:'Instalar desde el menú del navegador.'},
 de:{now:'Tipp für jetzt',pending:'Persönliche Phase wird geprüft…',unknown:'Öffne das Wettrüsten, um die aktuelle Phase zu prüfen.',noMatch:'Bereite Ressourcen für die nächste Phase vor. Prüfe die Spielregeln.',match:'Synergie mit VS',check:'Prüfe die gültigen Aktionen im Spiel.',officer:'Zu prüfen',requests:'Beitrittsanfragen',links:'Offene ACC-Verknüpfungen',signups:'DS-Anmeldungen am Freitag',none:'Keine dringenden Aufgaben.',unavailable:'Daten derzeit nicht verfügbar',open:'Öffnen',prepare:'Prüfe Anmeldungen vor Fristablauf.',install:'ACC installieren',installed:'ACC installiert',installHint:'Browsermenü · Zum Startbildschirm hinzufügen.',installUnavailable:'Über Browsermenü installieren.'}
};
const topic={it:{building:'Costruzioni',tech:'Ricerca',hero:'Eroi',unit:'Truppe',drone:'Drone'},en:{building:'Buildings',tech:'Research',hero:'Heroes',unit:'Troops',drone:'Drone'},fr:{building:'Bâtiments',tech:'Recherche',hero:'Héros',unit:'Troupes',drone:'Drone'},es:{building:'Construcciones',tech:'Investigación',hero:'Héroes',unit:'Tropas',drone:'Dron'},de:{building:'Gebäude',tech:'Forschung',hero:'Helden',unit:'Truppen',drone:'Drohne'}};
const recommendations={
 it:{building:'Se hai costruzioni pronte e valide, completale durante questa fase.',tech:'Completa le ricerche valide durante questa fase.',hero:'Usa gli oggetti eroe validi durante la fase dedicata.',unit:'Completa l’addestramento delle truppe valido per entrambi gli eventi.',drone:'Controlla materiali drone e missioni valide prima di usarli.'},
 en:{building:'Finish eligible buildings during this phase.',tech:'Finish eligible research during this phase.',hero:'Use eligible hero items during the current phase.',unit:'Complete troop training eligible for both events.',drone:'Check eligible drone items before using them.'},
 fr:{building:'Terminez les bâtiments admissibles pendant cette phase.',tech:'Terminez les recherches valides pendant cette phase.',hero:'Utilisez les objets héros valides pendant cette phase.',unit:'Terminez les entraînements valides.',drone:'Vérifiez les matériaux drone valides.'},
 es:{building:'Termina construcciones válidas en esta fase.',tech:'Completa investigaciones válidas.',hero:'Usa objetos de héroes válidos.',unit:'Completa el entrenamiento válido.',drone:'Comprueba los materiales válidos del dron.'},
 de:{building:'Schließe gültige Gebäude ab.',tech:'Schließe gültige Forschungen ab.',hero:'Nutze gültige Heldenobjekte.',unit:'Schließe gültiges Truppentraining ab.',drone:'Prüfe gültige Drohnenmaterialien.'}
};
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
let currentToken=0,displayKey='',lastView='';
function navigate(which){
 document.querySelector('.nav[data-page="ds"]')?.click();
 if(which==='registrations')document.querySelector('#ds-menu-home [data-ds-step="registrations"]')?.click();
}
function advice(ctx){const host=$('acc-smart-advice');if(!host)return;const language=words[ctx.lang]?ctx.lang:'en',w=words[language];host.classList.remove('has-synergy');host.replaceChildren();host.append(make('h3',w.now));const line=make('p',w.pending,'acc-smart-main');host.append(line);const note=make('small','','muted');host.append(note);
 const phase=root.ACCArmsRace?.currentPhase?.(new Date(),ctx.userId),vs=root.ACCAllianceVS?.snapshot?.();
 if(!phase||!vs){line.textContent=w.unknown;return}
 const match=phase.serverDate===vs.key&&root.ACCAllianceVS?.synergyFor?.(vs.dow,phase.type);
 if(!match){line.textContent=w.noMatch;return}
 const t=topic[language]||topic.en;const r=recommendations[language]||recommendations.en;
 line.textContent=w.match+' · '+(t[phase.type]||phase.type);note.textContent=(r[phase.type]||'')+' '+w.check;host.classList.add('has-synergy');
}
const tasksWords={
 it:{title:'Prossime azioni',friday:'Desert Storm · venerdì',open:'Iscrizioni aperte',closed:'Iscrizioni chiuse',upcoming:'Apertura lunedì',count:'risposte registrate',draft:'Bozza formazione salvata',noDraft:'Nessuna bozza salvata',draftUnknown:'Stato formazione da verificare',manage:'Apri Gestione DS',join:'Apri iscrizioni DS',calendar:'Consulta il calendario',requests:'Richieste di ingresso',links:'Collegamenti ACC in attesa',none:'Nessuna richiesta in sospeso'},
 en:{title:'Next actions',friday:'Desert Storm · Friday',open:'Signups open',closed:'Signups closed',upcoming:'Opens Monday',count:'responses saved',draft:'Lineup draft saved',noDraft:'No lineup draft saved',draftUnknown:'Lineup status unavailable',manage:'Open DS management',join:'Open DS signups',calendar:'View calendar',requests:'Join requests',links:'Pending ACC links',none:'No pending requests'},
 fr:{title:'Prochaines actions',friday:'Desert Storm · vendredi',open:'Inscriptions ouvertes',closed:'Inscriptions fermées',upcoming:'Ouverture lundi',count:'réponses enregistrées',draft:'Brouillon de formation enregistré',noDraft:'Aucun brouillon enregistré',draftUnknown:'Formation à vérifier',manage:'Ouvrir DS',join:'Ouvrir les inscriptions',calendar:'Voir le calendrier',requests:'Demandes d’adhésion',links:'Liaisons ACC en attente',none:'Aucune demande en attente'},
 es:{title:'Próximas acciones',friday:'Desert Storm · viernes',open:'Inscripciones abiertas',closed:'Inscripciones cerradas',upcoming:'Abre el lunes',count:'respuestas guardadas',draft:'Borrador guardado',noDraft:'Sin borrador guardado',draftUnknown:'Estado por verificar',manage:'Abrir gestión DS',join:'Abrir inscripciones',calendar:'Ver calendario',requests:'Solicitudes de ingreso',links:'Vínculos ACC pendientes',none:'Sin solicitudes pendientes'},
 de:{title:'Nächste Schritte',friday:'Desert Storm · Freitag',open:'Anmeldung offen',closed:'Anmeldung geschlossen',upcoming:'Öffnet Montag',count:'Antworten gespeichert',draft:'Aufstellungsentwurf gespeichert',noDraft:'Kein Entwurf gespeichert',draftUnknown:'Aufstellung prüfen',manage:'DS öffnen',join:'DS-Anmeldung öffnen',calendar:'Kalender ansehen',requests:'Beitrittsanfragen',links:'Ausstehende ACC-Verknüpfungen',none:'Keine offenen Anfragen'}
};
function serverWeek(){
 const calendar=root.ACCDS.calendar,now=new Date();
 const day=calendar.serverParts(now).slice(0,10);
 const friday=calendar.fridayFor(day);
 return {day,friday,dow:calendar.weekday(day),open:calendar.windowFor(friday,now)==='open'};
}
function taskButton(label,where){const b=make('button',label+'  ›','acc-smart-task');b.type='button';b.addEventListener('click',()=>navigate(where));return b;}
function nextMove(ctx,week,signup){
 const host=$('acc-next-move');if(!host)return;
 const officer=['R4','R5'].includes(ctx.rank||'');
 const translations={
  it:{head:'La prossima mossa',open:'Iscrizioni Desert Storm aperte',openDescOfficer:'Verifica gli iscritti prima della chiusura settimanale.',openDescMember:'Puoi ancora scegliere la fascia oraria per venerdì.',prepare:'Desert Storm in arrivo',prepareDesc:'Controlla formazioni e assegnazioni in vista della battaglia.',goOfficer:'Apri Gestione DS',goMember:'Vai alle iscrizioni'},
  en:{head:'Your next move',open:'Desert Storm signups are open',openDescOfficer:'Review signups before the weekly deadline.',openDescMember:'You can still choose your Friday time slot.',prepare:'Desert Storm is approaching',prepareDesc:'Review lineups and assignments before the battle.',goOfficer:'Open DS management',goMember:'Open signups'},
  fr:{head:'Votre prochaine action',open:'Inscriptions Desert Storm ouvertes',openDescOfficer:'Vérifiez les inscriptions avant la clôture.',openDescMember:'Vous pouvez encore choisir votre créneau de vendredi.',prepare:'Desert Storm approche',prepareDesc:'Vérifiez les formations et les affectations.',goOfficer:'Gérer DS',goMember:'Ouvrir les inscriptions'},
  es:{head:'Tu próximo paso',open:'Inscripciones Desert Storm abiertas',openDescOfficer:'Revisa los inscritos antes del cierre.',openDescMember:'Aún puedes elegir el horario del viernes.',prepare:'Se acerca Desert Storm',prepareDesc:'Revisa formaciones y asignaciones.',goOfficer:'Gestionar DS',goMember:'Abrir inscripciones'},
  de:{head:'Dein nächster Schritt',open:'Desert-Storm-Anmeldung offen',openDescOfficer:'Prüfe Anmeldungen vor Anmeldeschluss.',openDescMember:'Du kannst noch dein Zeitfenster für Freitag auswählen.',prepare:'Desert Storm steht bevor',prepareDesc:'Prüfe Aufstellungen und Zuweisungen.',goOfficer:'DS-Verwaltung öffnen',goMember:'Anmeldung öffnen'}
 };
 const w=translations[ctx.lang]||translations.it;
 // Only surface a concrete action; a generic calendar tip would duplicate the Home widgets.
 const signupsOpen=week.open&&!signup?.locked;
 const preparation=officer&&(week.dow===4||week.dow===5);
 const personal=!!signup?.team;
 if(!personal&&!signupsOpen&&!preparation){host.replaceChildren();host.hidden=true;return}
 const heading=make('div',null,'acc-next-move-heading');
 heading.append(make('span','✦','acc-next-move-icon'),make('strong',personal?signup.heading:w.head));
 host.replaceChildren(heading);
 if(personal){
  const date=new Intl.DateTimeFormat(ctx.lang,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(week.friday+'T12:00Z'));
  host.append(make('h3','Desert Storm · '+signup.team),make('strong',date),
   make('p',signup.server),make('p',signup.local));
 }
 if(!personal||officer){
  if(!personal)host.append(make('h3',signupsOpen?w.open:w.prepare));
  host.append(make('p',signupsOpen?(officer?w.openDescOfficer:w.openDescMember):w.prepareDesc,'muted'));
 }
 host.append(taskButton(officer?w.goOfficer:w.goMember,officer?'ds':'registrations'));
 host.hidden=false;
}
async function refresh(ctx){
 const host=$('acc-next-move');
 if(!host||!ctx?.allianceId||!root.ACCDS?.calendar){reset();return}
 const week=serverWeek();
 const key=JSON.stringify([ctx.userId,ctx.allianceId,ctx.rank,ctx.lang,week.day]);
 if(displayKey!==key){reset();displayKey=key}
 const token=++currentToken;
 if(week.dow===0||week.dow===6)return;
 let signup;
 try{signup=await root.ACCDS.homeSignup(week.friday)}
 catch{
  // Failed reads cannot establish that the member still needs to register.
  if(token===currentToken)reset();
  return;
 }
 if(token!==currentToken||week.day!==serverWeek().day)return;
 const view=JSON.stringify([key,signup]);
 if(lastView===view)return;
 lastView=view;
 nextMove(ctx,week,signup);
}
function reset(){
 currentToken++;displayKey='';lastView='';
 const host=$('acc-next-move');
 if(host){host.hidden=true;host.replaceChildren()}
}

root.ACCSmartHome={refresh,reset,labels:words};
})(window);
