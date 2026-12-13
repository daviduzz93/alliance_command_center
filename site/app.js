(() => {

const cfg=window.APP_CONFIG||{},$=id=>document.getElementById(id);
const missing=!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(String(cfg.SUPABASE_URL||""))||!cfg.SUPABASE_ANON_KEY||/INCOLLA_QUI|CONFIGURARE_PROGETTO_DEMO/.test(cfg.SUPABASE_URL+cfg.SUPABASE_ANON_KEY);
let sb,user,alliance,role,memberRank="R1",inviteCode,lang="it",toastTimer,currentPage="home",previousPage="home",returnToApp=false;
let membersCache=[],currentPlayerName="",membersRequest=0;
const dict=window.ACC_APP_DICT;
const t=k=>dict[lang]?.[k]||dict.it[k]||k;
/* v4.47: static accessibility strings localized across account languages. */
Object.assign(dict.it,{"auditBack": "Indietro", "auditGameNickname": "Il tuo nickname nel gioco", "auditCloseMenu": "Chiudi menu", "auditToggleMenu": "Apri o chiudi menu", "auditGoBack": "Torna indietro", "auditSwitchAlliance": "Cambia alleanza"});
Object.assign(dict.en,{"auditBack": "Back", "auditGameNickname": "Your in-game nickname", "auditCloseMenu": "Close menu", "auditToggleMenu": "Open or close menu", "auditGoBack": "Go back", "auditSwitchAlliance": "Switch alliance"});
Object.assign(dict.fr,{"auditBack": "Retour", "auditGameNickname": "Votre pseudo dans le jeu", "auditCloseMenu": "Fermer le menu", "auditToggleMenu": "Ouvrir ou fermer le menu", "auditGoBack": "Revenir en arrière", "auditSwitchAlliance": "Changer d’alliance"});
Object.assign(dict.es,{"auditBack": "Atrás", "auditGameNickname": "Tu apodo en el juego", "auditCloseMenu": "Cerrar menú", "auditToggleMenu": "Abrir o cerrar menú", "auditGoBack": "Volver atrás", "auditSwitchAlliance": "Cambiar alianza"});
Object.assign(dict.de,{"auditBack": "Zurück", "auditGameNickname": "Dein Spielername im Spiel", "auditCloseMenu": "Menü schließen", "auditToggleMenu": "Menü öffnen oder schließen", "auditGoBack": "Zurückgehen", "auditSwitchAlliance": "Allianz wechseln"});

/* i18n: Desert Storm navigation and manual lineup static HTML */
Object.assign(dict.it,{"ds-hero-kicker": "GESTIONE DESERT STORM", "ds-hero-title-1": "Prepara la battaglia.", "ds-hero-title-2": "Guida la tua alleanza.", "ds-sections-title": "Gestione Desert Storm", "ds-sections-help": "Gestisci le iscrizioni, organizza le formazioni e coordina ogni fase della Desert Storm.", "ds-tab-registrations": "Iscrizioni", "ds-tab-formations": "Formazioni e laboratorio", "ds-tab-strategies": "Strategie", "ds-tab-live": "DS Live", "ds-tab-history": "Storico e statistiche", "ds-back-sections": "← Tutte le sezioni DS", "ds-manual-title": "Modifica formazioni A/B", "ds-manual-help": "Seleziona i giocatori da assegnare a titolari o riserve. Ogni giocatore può essere scelto una sola volta. La modifica diventa definitiva solo dopo la conferma.", "ds-manual-apply": "Applica formazione"});
Object.assign(dict.en,{"ds-hero-kicker": "DESERT STORM MANAGEMENT", "ds-hero-title-1": "Prepare for battle.", "ds-hero-title-2": "Lead your alliance.", "ds-sections-title": "Desert Storm management", "ds-sections-help": "Manage registrations, organize lineups and coordinate every phase of Desert Storm.", "ds-tab-registrations": "Registrations", "ds-tab-formations": "Lineups and lab", "ds-tab-strategies": "Strategies", "ds-tab-live": "DS Live", "ds-tab-history": "History and statistics", "ds-back-sections": "← All DS sections", "ds-manual-title": "Edit lineups A/B", "ds-manual-help": "Select players as starters or reserves. Each player can be selected only once. Changes are final only after confirmation.", "ds-manual-apply": "Apply lineup"});
Object.assign(dict.fr,{"ds-hero-kicker": "GESTION DESERT STORM", "ds-hero-title-1": "Préparez la bataille.", "ds-hero-title-2": "Guidez votre alliance.", "ds-sections-title": "Gestion Desert Storm", "ds-sections-help": "Gérez les inscriptions, organisez les formations et coordonnez chaque phase de Desert Storm.", "ds-tab-registrations": "Inscriptions", "ds-tab-formations": "Formations et laboratoire", "ds-tab-strategies": "Stratégies", "ds-tab-live": "DS Live", "ds-tab-history": "Historique et statistiques", "ds-back-sections": "← Toutes les sections DS", "ds-manual-title": "Modifier les formations A/B", "ds-manual-help": "Sélectionnez les titulaires et les remplaçants. Chaque joueur ne peut être sélectionné qu’une fois. Les modifications ne sont définitives qu’après confirmation.", "ds-manual-apply": "Appliquer la formation"});
Object.assign(dict.es,{"ds-hero-kicker": "GESTIÓN DESERT STORM", "ds-hero-title-1": "Prepara la batalla.", "ds-hero-title-2": "Lidera tu alianza.", "ds-sections-title": "Gestión de Desert Storm", "ds-sections-help": "Gestiona las inscripciones, organiza las formaciones y coordina cada fase de Desert Storm.", "ds-tab-registrations": "Inscripciones", "ds-tab-formations": "Formaciones y laboratorio", "ds-tab-strategies": "Estrategias", "ds-tab-live": "DS Live", "ds-tab-history": "Historial y estadísticas", "ds-back-sections": "← Todas las secciones DS", "ds-manual-title": "Editar formaciones A/B", "ds-manual-help": "Selecciona titulares y reservas. Cada jugador solo puede seleccionarse una vez. Los cambios no serán definitivos hasta que los confirmes.", "ds-manual-apply": "Aplicar formación"});
Object.assign(dict.de,{"ds-hero-kicker": "DESERT-STORM-VERWALTUNG", "ds-hero-title-1": "Bereite die Schlacht vor.", "ds-hero-title-2": "Führe deine Allianz.", "ds-sections-title": "Desert-Storm-Verwaltung", "ds-sections-help": "Verwalte Anmeldungen, plane Aufstellungen und koordiniere jede Phase von Desert Storm.", "ds-tab-registrations": "Anmeldungen", "ds-tab-formations": "Aufstellungen und Labor", "ds-tab-strategies": "Strategien", "ds-tab-live": "DS Live", "ds-tab-history": "Verlauf und Statistiken", "ds-back-sections": "← Alle DS-Bereiche", "ds-manual-title": "Aufstellungen A/B bearbeiten", "ds-manual-help": "Wähle Stammspieler und Ersatzspieler aus. Jeder Spieler kann nur einmal ausgewählt werden. Änderungen werden erst nach Bestätigung endgültig.", "ds-manual-apply": "Aufstellung übernehmen"});

/* ACC v4.69: short DS navigation card descriptions */
Object.assign(dict.it,{"ds-card-registrations-desc":"Scegli la disponibilità per Team A o Team B.","ds-card-formations-desc":"Crea le squadre e assegna i ruoli tattici.","ds-card-strategies-desc":"Consulta e prepara i piani di battaglia.","ds-card-live-desc":"Coordina gli ordini durante la battaglia.","ds-card-history-desc":"Rivedi risultati, presenze e statistiche."});
Object.assign(dict.en,{"ds-card-registrations-desc":"Choose availability for Team A or Team B.","ds-card-formations-desc":"Build squads and assign tactical roles.","ds-card-strategies-desc":"Explore and prepare battle plans.","ds-card-live-desc":"Coordinate orders during the battle.","ds-card-history-desc":"Review results, attendance and statistics."});
Object.assign(dict.fr,{"ds-card-registrations-desc":"Indiquez vos disponibilités pour les équipes A et B.","ds-card-formations-desc":"Créez les équipes et attribuez les rôles tactiques.","ds-card-strategies-desc":"Consultez et préparez les plans de bataille.","ds-card-live-desc":"Coordonnez les ordres pendant le combat.","ds-card-history-desc":"Consultez résultats, présences et statistiques."});
Object.assign(dict.es,{"ds-card-registrations-desc":"Indica tu disponibilidad para Team A o Team B.","ds-card-formations-desc":"Crea equipos y asigna funciones tácticas.","ds-card-strategies-desc":"Consulta y prepara planes de batalla.","ds-card-live-desc":"Coordina las órdenes durante la batalla.","ds-card-history-desc":"Revisa resultados, asistencia y estadísticas."});
Object.assign(dict.de,{"ds-card-registrations-desc":"Melde deine Verfügbarkeit für Team A oder B.","ds-card-formations-desc":"Erstelle Teams und verteile taktische Rollen.","ds-card-strategies-desc":"Prüfe und plane deine Kampfstrategien.","ds-card-live-desc":"Koordiniere Befehle während des Gefechts.","ds-card-history-desc":"Prüfe Ergebnisse, Teilnahme und Statistiken."});

/* v4.46: error messages are mapped to interface language; raw server diagnostics stay in console. */
Object.assign(dict.it,{"db-permission": "Non hai i permessi per eseguire questa operazione.", "db-r5-limit": "È già presente un leader R5 in questa alleanza.", "db-r4-limit": "È stato raggiunto il limite di 10 R4.", "db-capacity": "È stato raggiunto il limite di 100 membri attivi.", "db-duplicate-name": "Questo nickname è già utilizzato nell'alleanza.", "db-conflict": "Non puoi eseguire questa operazione: aggiorna la pagina e riprova.", "db-session": "La sessione è scaduta. Accedi nuovamente.", "db-generic": "Operazione non riuscita. Riprova."});
Object.assign(dict.en,{"db-permission": "You don't have permission to perform this action.", "db-r5-limit": "This alliance already has an R5 leader.", "db-r4-limit": "The limit of 10 R4 officers has been reached.", "db-capacity": "The limit of 100 active members has been reached.", "db-duplicate-name": "This nickname is already in use in the alliance.", "db-conflict": "This action could not be completed. Refresh and try again.", "db-session": "Your session has expired. Sign in again.", "db-generic": "The operation failed. Please try again."});
Object.assign(dict.fr,{"db-permission": "Vous n'avez pas l'autorisation d'effectuer cette action.", "db-r5-limit": "Cette alliance possède déjà un chef R5.", "db-r4-limit": "La limite de 10 officiers R4 est atteinte.", "db-capacity": "La limite de 100 membres actifs est atteinte.", "db-duplicate-name": "Ce pseudo est déjà utilisé dans l'alliance.", "db-conflict": "Action impossible. Actualisez la page et réessayez.", "db-session": "Votre session a expiré. Reconnectez-vous.", "db-generic": "L'opération a échoué. Veuillez réessayer."});
Object.assign(dict.es,{"db-permission": "No tienes permiso para realizar esta acción.", "db-r5-limit": "Esta alianza ya tiene un líder R5.", "db-r4-limit": "Se ha alcanzado el límite de 10 oficiales R4.", "db-capacity": "Se ha alcanzado el límite de 100 miembros activos.", "db-duplicate-name": "Este apodo ya se utiliza en la alianza.", "db-conflict": "No se pudo completar la acción. Actualiza la página e inténtalo de nuevo.", "db-session": "Tu sesión ha caducado. Inicia sesión de nuevo.", "db-generic": "La operación ha fallado. Inténtalo de nuevo."});
Object.assign(dict.de,{"db-permission": "Du hast keine Berechtigung für diese Aktion.", "db-r5-limit": "Diese Allianz hat bereits einen R5-Anführer.", "db-r4-limit": "Das Limit von 10 R4-Offizieren ist erreicht.", "db-capacity": "Das Limit von 100 aktiven Mitgliedern ist erreicht.", "db-duplicate-name": "Dieser Spielername wird in der Allianz bereits verwendet.", "db-conflict": "Aktion nicht möglich. Lade die Seite neu und versuche es erneut.", "db-session": "Deine Sitzung ist abgelaufen. Melde dich erneut an.", "db-generic": "Der Vorgang ist fehlgeschlagen. Bitte versuche es erneut."});
function localizedDbError(error,fallback="db-generic"){
 const code=String(error?.code||"");
 const message=String(error?.message||"").toLowerCase();
 if(code==="42501"||/permission denied|not authorized|solo il leader|solo r4|solo r5/.test(message))return t("db-permission");
 if(/un r5|second r5|r5.*già presente|r5.*already|one r5/.test(message))return t("db-r5-limit");
 if(/10 r4|limite.*r4|r4.*limit/.test(message))return t("db-r4-limit");
 if(/100 membri|100 players|roster capacity|maximum 100/.test(message))return t("db-capacity");
 if(code==="23505"||/duplicate key|nickname già presente|already exists/.test(message))return t("db-duplicate-name");
 if(code==="23503"||code==="40001"||code==="40P01")return t("db-conflict");
 if(code==="PGRST301"||/jwt expired|invalid jwt/.test(message))return t("db-session");
 return t(fallback);
}
window.ACCLocalizeDbError=localizedDbError;

function setMsg(id,s,bad=false){$(id).textContent=s;$(id).classList.toggle("error",bad)}
function flagSvg(code){
const flags={it:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ce2b37"/></svg>',fr:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ed2939"/></svg>',en:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0 0 24 16M24 0 0 16" stroke="#fff" stroke-width="4"/><path d="M0 0 24 16M24 0 0 16" stroke="#c8102e" stroke-width="1.6"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="6"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="3"/></svg>',es:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/></svg>',de:'<svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" fill="#000"/><rect y="5.33" width="24" height="5.34" fill="#d00"/><rect y="10.66" width="24" height="5.34" fill="#ffce00"/></svg>'};return flags[code]||flags.it;
}
function langLabel(code){return `<span class="flag-icon">${flagSvg(code)}</span><span>${({it:"IT",fr:"FR",en:"EN",es:"ES",de:"DE"})[code]||"IT"}</span>`}
function initLanguageControls(){["lang","lang-app"].forEach(id=>{const select=$(id);if(!select||select.dataset.customized)return;select.dataset.customized="1";select.classList.add("native-lang-hidden");const wrap=document.createElement("div");wrap.className="language-picker";wrap.dataset.for=id;const current=document.createElement("button");current.type="button";current.className="language-current";current.setAttribute("aria-label",({it:"Seleziona lingua",fr:"Choisir la langue",en:"Select language",es:"Seleccionar idioma",de:"Sprache auswählen"})[lang]||"Select language");const menu=document.createElement("div");menu.className="language-options hidden";["it","fr","en","es","de"].forEach(code=>{const option=document.createElement("button");option.type="button";option.className="language-option";option.innerHTML=langLabel(code);option.addEventListener("click",()=>{select.value=code;select.dispatchEvent(new Event("change",{bubbles:true}));menu.classList.add("hidden")});menu.append(option)});current.addEventListener("click",()=>{document.querySelectorAll(".language-options").forEach(m=>{if(m!==menu)m.classList.add("hidden")});menu.classList.toggle("hidden")});wrap.append(current,menu);select.parentNode.insertBefore(wrap,select);});document.addEventListener("click",e=>{if(!e.target.closest(".language-picker"))document.querySelectorAll(".language-options").forEach(m=>m.classList.add("hidden"))});refreshLanguageControls();}
function refreshLanguageControls(){document.querySelectorAll(".language-picker").forEach(w=>{const select=$(w.dataset.for);if(!select)return;const current=w.querySelector(".language-current");if(current){current.innerHTML=langLabel(select.value||lang)+`<span class="lang-chevron">▾</span>`;current.setAttribute("aria-label",({it:"Seleziona lingua",fr:"Choisir la langue",en:"Select language",es:"Seleccionar idioma",de:"Sprache auswählen"})[select.value||lang]||"Select language")}w.querySelectorAll(".language-option").forEach((b,i)=>{const code=["it","fr","en","es","de"][i];b.classList.toggle("active",code===(select.value||lang));b.setAttribute("aria-label",({it:"Italiano",fr:"Français",en:"English",es:"Español",de:"Deutsch"})[code])})})}
function cleanVisibleNewlines(root=document.body){
 const fix=s=>String(s).replace(/\\\\n/g," ").replace(/\\n/g," ").replace(/\\\/n/g," ").replace(/\/n/g," ").replace(/[\r\n]+/g," ").replace(/\s{2,}/g," ").trim();
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){if(/\\n|\\\/n|\/n|[\r\n]/.test(node.nodeValue))node.nodeValue=fix(node.nodeValue)}
 root.querySelectorAll?.("[aria-label],[title],option").forEach(el=>{for(const attr of ["aria-label","title"]){if(el.hasAttribute(attr))el.setAttribute(attr,fix(el.getAttribute(attr)))}})
}
/* Shared app-shell page for alliance switching (not a second onboarding screen). */
Object.assign(dict.it,{"switch-kicker":"GESTIONE ALLEANZA · SELEZIONE","switch-title-1":"Le tue alleanze.","switch-title-2":"Un solo centro di comando."});
Object.assign(dict.en,{"switch-kicker":"ALLIANCE MANAGEMENT · SELECTION","switch-title-1":"Your alliances.","switch-title-2":"One command center."});
Object.assign(dict.fr,{"switch-kicker":"GESTION DES ALLIANCES · SÉLECTION","switch-title-1":"Vos alliances.","switch-title-2":"Un seul centre de commandement."});
Object.assign(dict.es,{"switch-kicker":"GESTIÓN DE ALIANZAS · SELECCIÓN","switch-title-1":"Tus alianzas.","switch-title-2":"Un único centro de mando."});
Object.assign(dict.de,{"switch-kicker":"ALLIANZVERWALTUNG · AUSWAHL","switch-title-1":"Deine Allianzen.","switch-title-2":"Eine Kommandozentrale."});

Object.assign(dict.it,{"timezoneInvalid": "Fuso orario non valido.", "timezoneSaved": "Fuso orario salvato sul tuo account.", "timezoneFailed": "Impossibile salvare il fuso orario.", "bootWarning": "Alcuni moduli non sono disponibili: ", "emblemAlt": "Stemma alleanza"});
Object.assign(dict.en,{"timezoneInvalid": "Invalid time zone.", "timezoneSaved": "Time zone saved to your account.", "timezoneFailed": "Could not save the time zone.", "bootWarning": "Some modules are unavailable: ", "emblemAlt": "Alliance emblem"});
Object.assign(dict.fr,{"timezoneInvalid": "Fuseau horaire invalide.", "timezoneSaved": "Fuseau horaire enregistré sur votre compte.", "timezoneFailed": "Impossible d’enregistrer le fuseau horaire.", "bootWarning": "Certains modules sont indisponibles : ", "emblemAlt": "Emblème de l’alliance"});
Object.assign(dict.es,{"timezoneInvalid": "Zona horaria no válida.", "timezoneSaved": "Zona horaria guardada en tu cuenta.", "timezoneFailed": "No se pudo guardar la zona horaria.", "bootWarning": "Algunos módulos no están disponibles: ", "emblemAlt": "Emblema de la alianza"});
Object.assign(dict.de,{"timezoneInvalid": "Ungültige Zeitzone.", "timezoneSaved": "Zeitzone in deinem Konto gespeichert.", "timezoneFailed": "Zeitzone konnte nicht gespeichert werden.", "bootWarning": "Einige Module sind nicht verfügbar: ", "emblemAlt": "Allianzwappen"});

/* v4.47: static accessibility labels and account settings follow the active language. */
Object.assign(dict.it,{"ariaLanguage": "Lingua", "ariaBack": "Indietro", "ariaCloseMenu": "Chiudi menu", "ariaToggleMenu": "Apri o chiudi menu", "ariaGoBack": "Torna indietro", "ariaSwitchAlliance": "Cambia alleanza", "ariaEmblem": "Stemma alleanza", "ariaDSSections": "Sezioni Desert Storm", "ariaDSRegistration": "Iscrizioni Desert Storm", "ariaDSWeek": "Settimana Desert Storm", "ariaDSSchedule": "Configurazione orari DS", "ariaDSAvailability": "Riepilogo disponibilità", "ariaDSLineups": "Laboratorio formazioni DS", "ariaLineupEditor": "Editor formazioni", "ariaTacticalMap": "Mappa tattica privata", "ariaDefaultSort": "Ordinamento predefinito", "ariaTotalPlayers": "Totale giocatori", "ariaSearchNickname": "Cerca nickname", "saveTimezoneButton": "Salva preferenze orario", "countryLabel": "Paese", "timezoneLabel": "Fuso orario personale"});
Object.assign(dict.en,{"ariaLanguage": "Language", "ariaBack": "Back", "ariaCloseMenu": "Close menu", "ariaToggleMenu": "Toggle menu", "ariaGoBack": "Go back", "ariaSwitchAlliance": "Switch alliance", "ariaEmblem": "Alliance emblem", "ariaDSSections": "Desert Storm sections", "ariaDSRegistration": "Desert Storm registration", "ariaDSWeek": "Desert Storm week", "ariaDSSchedule": "DS schedule settings", "ariaDSAvailability": "Availability summary", "ariaDSLineups": "DS lineups laboratory", "ariaLineupEditor": "Lineup editor", "ariaTacticalMap": "Private tactical map", "ariaDefaultSort": "Default sorting", "ariaTotalPlayers": "Total players", "ariaSearchNickname": "Search nickname", "saveTimezoneButton": "Save time zone preferences", "countryLabel": "Country", "timezoneLabel": "Personal time zone"});
Object.assign(dict.fr,{"ariaLanguage": "Langue", "ariaBack": "Retour", "ariaCloseMenu": "Fermer le menu", "ariaToggleMenu": "Ouvrir ou fermer le menu", "ariaGoBack": "Revenir", "ariaSwitchAlliance": "Changer d’alliance", "ariaEmblem": "Emblème de l’alliance", "ariaDSSections": "Sections Desert Storm", "ariaDSRegistration": "Inscriptions Desert Storm", "ariaDSWeek": "Semaine Desert Storm", "ariaDSSchedule": "Horaires DS", "ariaDSAvailability": "Résumé des disponibilités", "ariaDSLineups": "Laboratoire des formations DS", "ariaLineupEditor": "Éditeur de formations", "ariaTacticalMap": "Carte tactique privée", "ariaDefaultSort": "Tri par défaut", "ariaTotalPlayers": "Total des joueurs", "ariaSearchNickname": "Rechercher un pseudo", "saveTimezoneButton": "Enregistrer les préférences horaires", "countryLabel": "Pays", "timezoneLabel": "Fuseau horaire personnel"});
Object.assign(dict.es,{"ariaLanguage": "Idioma", "ariaBack": "Volver", "ariaCloseMenu": "Cerrar menú", "ariaToggleMenu": "Abrir o cerrar menú", "ariaGoBack": "Volver atrás", "ariaSwitchAlliance": "Cambiar alianza", "ariaEmblem": "Emblema de la alianza", "ariaDSSections": "Secciones Desert Storm", "ariaDSRegistration": "Inscripciones Desert Storm", "ariaDSWeek": "Semana Desert Storm", "ariaDSSchedule": "Configuración de horarios DS", "ariaDSAvailability": "Resumen de disponibilidad", "ariaDSLineups": "Laboratorio de formaciones DS", "ariaLineupEditor": "Editor de formaciones", "ariaTacticalMap": "Mapa táctico privado", "ariaDefaultSort": "Orden predeterminado", "ariaTotalPlayers": "Total de jugadores", "ariaSearchNickname": "Buscar apodo", "saveTimezoneButton": "Guardar preferencias horarias", "countryLabel": "País", "timezoneLabel": "Zona horaria personal"});
Object.assign(dict.de,{"ariaLanguage": "Sprache", "ariaBack": "Zurück", "ariaCloseMenu": "Menü schließen", "ariaToggleMenu": "Menü öffnen oder schließen", "ariaGoBack": "Zurückgehen", "ariaSwitchAlliance": "Allianz wechseln", "ariaEmblem": "Allianzwappen", "ariaDSSections": "Desert-Storm-Bereiche", "ariaDSRegistration": "Desert-Storm-Anmeldungen", "ariaDSWeek": "Desert-Storm-Woche", "ariaDSSchedule": "DS-Zeitplaneinstellungen", "ariaDSAvailability": "Verfügbarkeitsübersicht", "ariaDSLineups": "DS-Aufstellungslabor", "ariaLineupEditor": "Aufstellungseditor", "ariaTacticalMap": "Private taktische Karte", "ariaDefaultSort": "Standardsortierung", "ariaTotalPlayers": "Spieler insgesamt", "ariaSearchNickname": "Spielernamen suchen", "saveTimezoneButton": "Zeitzoneneinstellungen speichern", "countryLabel": "Land", "timezoneLabel": "Persönliche Zeitzone"});
Object.assign(dict.it,{"ariaDsTimes": "Configurazione orari DS", "ariaLineupEditor": "Editor formazioni", "ariaExcelFile": "File Excel", "ariaDsSignup": "Iscrizioni Desert Storm", "ariaDsLab": "Laboratorio formazioni DS", "ariaPrivateMap": "Mappa tattica privata", "ariaDefaultSort": "Ordinamento predefinito", "ariaAvailability": "Riepilogo disponibilità", "ariaDsWeek": "Settimana Desert Storm", "ariaDsSections": "Sezioni Desert Storm", "ariaTacticalPreview": "Anteprima piano tattico", "ariaTotalPlayers": "Totale giocatori"});
Object.assign(dict.en,{"ariaDsTimes": "DS time configuration", "ariaLineupEditor": "Lineup editor", "ariaExcelFile": "Excel file", "ariaDsSignup": "Desert Storm registrations", "ariaDsLab": "DS lineup lab", "ariaPrivateMap": "Private tactical map", "ariaDefaultSort": "Default sorting", "ariaAvailability": "Availability summary", "ariaDsWeek": "Desert Storm week", "ariaDsSections": "Desert Storm sections", "ariaTacticalPreview": "Tactical planner preview", "ariaTotalPlayers": "Total players"});
Object.assign(dict.fr,{"ariaDsTimes": "Configuration des horaires DS", "ariaLineupEditor": "Éditeur de formations", "ariaExcelFile": "Fichier Excel", "ariaDsSignup": "Inscriptions Desert Storm", "ariaDsLab": "Laboratoire des formations DS", "ariaPrivateMap": "Carte tactique privée", "ariaDefaultSort": "Tri par défaut", "ariaAvailability": "Résumé des disponibilités", "ariaDsWeek": "Semaine Desert Storm", "ariaDsSections": "Sections Desert Storm", "ariaTacticalPreview": "Aperçu du plan tactique", "ariaTotalPlayers": "Total des joueurs"});
Object.assign(dict.es,{"ariaDsTimes": "Configuración de horarios DS", "ariaLineupEditor": "Editor de formaciones", "ariaExcelFile": "Archivo Excel", "ariaDsSignup": "Inscripciones Desert Storm", "ariaDsLab": "Laboratorio de formaciones DS", "ariaPrivateMap": "Mapa táctico privado", "ariaDefaultSort": "Orden predeterminado", "ariaAvailability": "Resumen de disponibilidad", "ariaDsWeek": "Semana Desert Storm", "ariaDsSections": "Secciones Desert Storm", "ariaTacticalPreview": "Vista previa del plan táctico", "ariaTotalPlayers": "Total de jugadores"});
Object.assign(dict.de,{"ariaDsTimes": "DS-Zeitkonfiguration", "ariaLineupEditor": "Aufstellungseditor", "ariaExcelFile": "Excel-Datei", "ariaDsSignup": "Desert-Storm-Anmeldungen", "ariaDsLab": "DS-Aufstellungslabor", "ariaPrivateMap": "Private taktische Karte", "ariaDefaultSort": "Standardsortierung", "ariaAvailability": "Verfügbarkeitsübersicht", "ariaDsWeek": "Desert-Storm-Woche", "ariaDsSections": "Desert-Storm-Bereiche", "ariaTacticalPreview": "Taktikplan-Vorschau", "ariaTotalPlayers": "Spieler insgesamt"});
/* i18n audit: static DS strategy and live descriptions */
Object.assign(dict.it,{"audit-strategy-library": "Piani disponibili", "audit-strategy-intro": "Piani indipendenti dalle formazioni: ogni strategia spiega cosa fare nelle tre fasi e perché.", "audit-strategy-share": "Le strategie personalizzate sono condivise con l’alleanza. Solo R4 e R5 possono crearle e modificarle.", "audit-live-intro": "Gestione degli ordini durante le battaglie confermate.", "audit-live-note": "Il piano Live è disponibile solo dopo la conferma della formazione e delle assegnazioni tattiche. I controlli di formazione non sono disponibili qui.", "audit-save-schedule": "Salva orari"});
Object.assign(dict.en,{"audit-strategy-library": "Available plans", "audit-strategy-intro": "Plans independent of lineups: each strategy explains what to do in the three phases and why.", "audit-strategy-share": "Custom strategies are shared with alliance members. Only R4 and R5 can create or edit them.", "audit-live-intro": "Manage orders during confirmed battles.", "audit-live-note": "The Live plan is available only after the lineup and tactical assignments are confirmed. Lineup controls are not available here.", "audit-save-schedule": "Save times"});
Object.assign(dict.fr,{"audit-strategy-library": "Plans disponibles", "audit-strategy-intro": "Plans indépendants des formations : chaque stratégie explique quoi faire pendant les trois phases et pourquoi.", "audit-strategy-share": "Les stratégies personnalisées sont partagées avec l’alliance. Seuls R4 et R5 peuvent les créer ou les modifier.", "audit-live-intro": "Gérez les ordres pendant les batailles confirmées.", "audit-live-note": "Le plan Live est disponible uniquement après validation de la formation et des affectations tactiques. Les contrôles de formation ne sont pas disponibles ici.", "audit-save-schedule": "Enregistrer les horaires"});
Object.assign(dict.es,{"audit-strategy-library": "Planes disponibles", "audit-strategy-intro": "Planes independientes de las formaciones: cada estrategia explica qué hacer en las tres fases y por qué.", "audit-strategy-share": "Las estrategias personalizadas se comparten con la alianza. Solo R4 y R5 pueden crearlas o editarlas.", "audit-live-intro": "Gestiona las órdenes durante las batallas confirmadas.", "audit-live-note": "El plan Live solo está disponible tras confirmar la formación y las asignaciones tácticas. Los controles de formación no están disponibles aquí.", "audit-save-schedule": "Guardar horarios"});
Object.assign(dict.de,{"audit-strategy-library": "Verfügbare Pläne", "audit-strategy-intro": "Von Aufstellungen unabhängige Pläne: Jede Strategie erklärt, was in den drei Phasen zu tun ist und warum.", "audit-strategy-share": "Eigene Strategien werden mit der Allianz geteilt. Nur R4 und R5 können sie erstellen oder bearbeiten.", "audit-live-intro": "Befehle während bestätigter Schlachten verwalten.", "audit-live-note": "Der Live-Plan ist erst nach Bestätigung der Aufstellung und der taktischen Zuweisungen verfügbar. Aufstellungssteuerungen sind hier nicht verfügbar.", "audit-save-schedule": "Zeiten speichern"});
/* i18n: accessible labels and example placeholder */
Object.assign(dict.it,{"audit-alliance-example": "Nome della tua alleanza"});
Object.assign(dict.en,{"audit-alliance-example": "Your alliance name"});
Object.assign(dict.fr,{"audit-alliance-example": "Nom de votre alliance"});
Object.assign(dict.es,{"audit-alliance-example": "Nombre de tu alianza"});
Object.assign(dict.de,{"audit-alliance-example": "Name deiner Allianz"});
/* i18n audit: complete HTML translation key coverage (Nov 2026). */
Object.assign(dict.it,{"forgot-password": "Password dimenticata?", "save-password": "Salva password", "auth-unofficial": "App indipendente e non ufficiale dedicata a Last War. Nessuna affiliazione o approvazione degli sviluppatori.", "share": "Condividi"});
Object.assign(dict.en,{"forgot-password": "Forgot password?", "save-password": "Save password", "auth-unofficial": "Independent, unofficial app for Last War. Not affiliated with or endorsed by the game developers.", "share": "Share"});
Object.assign(dict.fr,{"forgot-password": "Mot de passe oublié ?", "save-password": "Enregistrer le mot de passe", "auth-unofficial": "Application indépendante et non officielle pour Last War. Sans affiliation ni approbation des développeurs du jeu.", "share": "Partager", "notifications": "Notifications", "guides": "Guides", "theme-command": "Couleur principale", "mode-label": "Mode"});
Object.assign(dict.es,{"forgot-password": "¿Olvidaste tu contraseña?", "save-password": "Guardar contraseña", "auth-unofficial": "Aplicación independiente y no oficial para Last War. Sin afiliación ni respaldo de los desarrolladores del juego.", "share": "Compartir"});

Object.assign(dict.it,{"home-card-rankings-desc":"Risultati VS, donazioni e DS."});
Object.assign(dict.it,{"rankings": "Classifiche", "rankings-kicker": "GESTIONE ALLEANZA · CLASSIFICHE", "rankings-title": "Classifiche e risultati", "rankings-desc": "Importa e conserva i punteggi VS, donazioni e DS. Questi dati alimentano statistiche e treni."});
Object.assign(dict.en,{"home-card-rankings-desc":"VS, donations and DS scores."});
Object.assign(dict.en,{"rankings": "Leaderboards", "rankings-kicker": "ALLIANCE · LEADERBOARDS", "rankings-title": "Leaderboards and scores", "rankings-desc": "Import and save VS, donation and DS scores for statistics and trains."});
Object.assign(dict.fr,{"home-card-rankings-desc":"Scores VS, dons et DS."});
Object.assign(dict.fr,{"rankings": "Classements", "rankings-kicker": "ALLIANCE · CLASSEMENTS", "rankings-title": "Classements et résultats", "rankings-desc": "Importez les scores VS, dons et DS pour les statistiques et les trains."});
Object.assign(dict.es,{"home-card-rankings-desc":"Puntos VS, donaciones y DS."});
Object.assign(dict.es,{"rankings": "Clasificaciones", "rankings-kicker": "ALIANZA · CLASIFICACIONES", "rankings-title": "Clasificaciones y resultados", "rankings-desc": "Importa los puntos VS, donaciones y DS para estadísticas y trenes."});
Object.assign(dict.de,{"home-card-rankings-desc":"VS-, Spenden- und DS-Punkte."});
Object.assign(dict.de,{"rankings": "Ranglisten", "rankings-kicker": "ALLIANZ · RANGLISTEN", "rankings-title": "Ranglisten und Ergebnisse", "rankings-desc": "VS-, Spenden- und DS-Punkte für Statistiken und Züge importieren."});
Object.assign(dict.de,{"forgot-password": "Passwort vergessen?", "save-password": "Passwort speichern", "auth-unofficial": "Unabhängige, inoffizielle App für Last War. Keine Verbindung zu den Spieleentwicklern und keine Unterstützung durch sie.", "share": "Teilen", "theme-command": "Hauptfarbe"});
function applyLocalizedAttributes(){document.querySelectorAll("[data-aria-t]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.ariaT)));document.querySelectorAll("[data-placeholder-t]").forEach(el=>el.placeholder=t(el.dataset.placeholderT));}
Object.assign(dict.it,{calendar:'Calendario Alleanza','calendar-kicker':'GESTIONE ALLEANZA · EVENTI','calendar-desc':'Programma gli eventi e le attività ricorrenti della tua alleanza.'});
Object.assign(dict.en,{calendar:'Alliance calendar','calendar-kicker':'ALLIANCE · EVENTS','calendar-desc':'Schedule recurring alliance events.'});
Object.assign(dict.fr,{calendar:'Calendrier alliance','calendar-kicker':'ALLIANCE · ÉVÉNEMENTS','calendar-desc':'Planifiez les événements récurrents.'});
Object.assign(dict.es,{calendar:'Calendario de alianza','calendar-kicker':'ALIANZA · EVENTOS','calendar-desc':'Programa eventos recurrentes.'});
Object.assign(dict.de,{calendar:'Allianzkalender','calendar-kicker':'ALLIANZ · EREIGNISSE','calendar-desc':'Plane wiederkehrende Allianzereignisse.'});
function applyLang(){document.documentElement.lang=lang;["lang","lang-app"].forEach(id=>{if($(id))$(id).value=lang});document.querySelectorAll("[data-t]").forEach(e=>{const value=String(t(e.dataset.t)??"");e.textContent=value.replace(/\\n|\\\/n|\/n|[\r\n]+/g," ").replace(/\s{2,}/g," ").trim()});cleanVisibleNewlines();document.querySelectorAll("[data-title-t]").forEach(e=>e.title=t(e.dataset.titleT));refreshLanguageControls();applyLocalizedAttributes();document.querySelectorAll("[data-player-name-placeholder]").forEach(e=>{e.placeholder=t("player-name-placeholder")});if(membersCache.length)renderMembers();for(const module of [window.ACCRoster,window.ACCDS,window.ACCLineups]){try{module?.translate?.()}catch(err){console.warn("ACC translation module warning",err)}}document.dispatchEvent(new CustomEvent("acc:language-changed",{detail:{language:lang}}));accRefreshArmsRace();accRefreshAllianceVS();window.ACCShinyTasks?.render(document.getElementById("acc-shiny-tasks"),{sb:()=>sb,allianceId:()=>alliance?.id,server:()=>alliance?.server_number,rank:()=>memberRank,lang:()=>lang});window.ACCWeeklyEvents?.renderToday(document.getElementById("acc-weekly-today"),accCalendarOpts());if(currentPage==='calendar')window.ACCWeeklyEvents?.renderCalendar(document.getElementById('acc-weekly-calendar'),accCalendarOpts());}
function setLang(v){
  if(!dict[v])return;
  lang=v;
  try{localStorage.setItem("acc_demo_language",v)}catch{}
  applyLang();
  accRenderHomeWorkspace();
  if(!$("app").classList.contains("hidden")){
    $("page-title").textContent=t(currentPage==="invite"?"invite-title":currentPage==="alliances"?"switch":currentPage);
    const key=({home:"home-kicker",invite:"invite-kicker",ds:"ds-kicker",registrations:"reg-kicker",lineups:"lineup-kicker",strategies:"strategy-kicker",history:"history-kicker",members:"members-kicker",rankings:"rankings-kicker",trains:"trains-kicker",notifications:"notifications-kicker",guides:"guides-kicker",settings:"settings-kicker",alliances:"switch-kicker"})[currentPage];if(key)$("kicker").textContent=t(key);
  }
}
function showOnly(id){
  const bootStatus=$("acc-boot-status");if(bootStatus)bootStatus.classList.toggle("hidden",id!=="loading");
  ["auth","onboard","app"].forEach(x=>$(x).classList.toggle("hidden",x!==id));
  const languageWrap=$("language-wrap");
  // Reuse the same picker in login and the onboarding header; no duplicated controls.
  if(id==="onboard")$("onboard-language-slot").append(languageWrap);
  else $("auth-language-slot").append(languageWrap);
  languageWrap.classList.toggle("hidden",id==="app");
}

Object.assign(dict.it,{'signup-redirect-required':'Registrazione email non disponibile: serve un indirizzo HTTPS di test configurato. Puoi accedere con un account già verificato.'});
Object.assign(dict.en,{'signup-redirect-required':'Email sign-up is unavailable until a test HTTPS address is configured. You can still sign in with an existing verified account.'});
Object.assign(dict.fr,{'signup-redirect-required':'Inscription indisponible : une adresse HTTPS de test doit être configurée. Vous pouvez vous connecter avec un compte déjà vérifié.'});
Object.assign(dict.es,{'signup-redirect-required':'Registro no disponible: debe configurarse una dirección HTTPS de prueba. Puedes entrar con una cuenta ya verificada.'});
Object.assign(dict.de,{'signup-redirect-required':'Registrierung noch nicht verfügbar: Eine HTTPS-Testadresse muss eingerichtet sein. Bestehende bestätigte Konten können sich anmelden.'});
// Confirmation links must target a stable, allowlisted HTTPS site, not a local dev URL.
Object.assign(dict.it,{"share": "Condividi", "forgot-password": "Password dimenticata?", "save-password": "Salva password", "recovery-sent": "Se l’indirizzo è registrato, riceverai un’email per recuperare l’accesso.", "password-saved": "Password aggiornata. Accedi di nuovo."});
Object.assign(dict.en,{"share": "Share", "forgot-password": "Forgot password?", "save-password": "Save password", "recovery-sent": "If the address is registered, you will receive a recovery email.", "password-saved": "Password updated. Sign in again."});
Object.assign(dict.fr,{"share": "Partager", "forgot-password": "Mot de passe oublié ?", "save-password": "Enregistrer", "recovery-sent": "Si cette adresse est inscrite, vous recevrez un e-mail de récupération.", "password-saved": "Mot de passe mis à jour. Reconnectez-vous."});
Object.assign(dict.es,{"share": "Compartir", "forgot-password": "¿Olvidaste tu contraseña?", "save-password": "Guardar contraseña", "recovery-sent": "Si la dirección está registrada, recibirás un correo de recuperación.", "password-saved": "Contraseña actualizada. Inicia sesión de nuevo."});
Object.assign(dict.de,{"share": "Teilen", "forgot-password": "Passwort vergessen?", "save-password": "Passwort speichern", "recovery-sent": "Wenn die Adresse registriert ist, erhältst du eine E-Mail zur Wiederherstellung.", "password-saved": "Passwort aktualisiert. Bitte erneut anmelden."});
Object.assign(dict.it,{"auth-unofficial": "App indipendente e non ufficiale dedicata ai giocatori di Last War. Non affiliata né approvata dagli sviluppatori. Marchi dei rispettivi titolari.", "create-desc": "Scegli server e nome. Diventerai R5.", "join-desc": "Inserisci il codice invito ricevuto da un R4 o R5.", "owner-only": "Solo R4 e R5 possono gestire i codici invito."});
Object.assign(dict.en,{"auth-unofficial": "Independent, unofficial app for Last War players. Not affiliated with or endorsed by the game developers. Trademarks belong to their respective owners.", "create-desc": "Choose the server and name. You will become R5.", "join-desc": "Enter an invite code shared by an R4 or R5.", "owner-only": "Only R4 and R5 can manage invite codes."});
Object.assign(dict.fr,{"auth-unofficial": "Application indépendante et non officielle pour les joueurs de Last War. Sans affiliation ni approbation des développeurs. Marques appartenant à leurs titulaires.", "create-desc": "Choisissez le serveur et le nom. Vous deviendrez R5.", "join-desc": "Saisissez un code d’invitation reçu d’un R4 ou R5.", "owner-only": "Seuls les R4 et R5 peuvent gérer les codes d’invitation."});
Object.assign(dict.es,{"auth-unofficial": "Aplicación independiente y no oficial para jugadores de Last War. Sin afiliación ni aprobación de los desarrolladores. Marcas de sus respectivos propietarios.", "create-desc": "Elige servidor y nombre. Serás R5.", "join-desc": "Introduce un código de invitación de un R4 o R5.", "owner-only": "Solo R4 y R5 pueden gestionar los códigos de invitación."});
Object.assign(dict.de,{"auth-unofficial": "Unabhängige, inoffizielle App für Last-War-Spieler. Keine Verbindung oder Zustimmung der Spielentwickler. Marken gehören ihren jeweiligen Inhabern.", "create-desc": "Wähle Server und Namen. Du wirst R5.", "join-desc": "Gib einen Einladungscode von einem R4 oder R5 ein.", "owner-only": "Nur R4 und R5 dürfen Einladungscodes verwalten."});

/* ACC v4.74: email change translations */
Object.assign(dict.it,{"account-security-desc": "Gestisci email e password del tuo account ACC.", "account-email-current": "Email attuale", "account-email-new": "Nuova email", "account-email-confirm": "Conferma nuova email", "account-email-save": "Richiedi cambio email", "account-email-mismatch": "I due indirizzi email non coincidono.", "account-email-same": "Inserisci un indirizzo diverso da quello attuale.", "account-email-auth-error": "Effettua nuovamente l’accesso prima di cambiare email.", "account-email-invalid": "Inserisci un indirizzo email valido.", "account-email-success": "Richiesta inviata. Controlla la posta del vecchio e del nuovo indirizzo e segui le istruzioni di conferma. Finché la verifica non è completata, usa la vecchia email per accedere.", "account-email-pending": "Cambio email in attesa di conferma: ", "account-email-error": "Non è stato possibile richiedere il cambio email. Riprova."});
Object.assign(dict.en,{"account-security-desc": "Manage the email and password of your ACC account.", "account-email-current": "Current email", "account-email-new": "New email", "account-email-confirm": "Confirm new email", "account-email-save": "Request email change", "account-email-mismatch": "Email addresses do not match.", "account-email-same": "Enter an address different from your current one.", "account-email-auth-error": "Sign in again before changing your email.", "account-email-invalid": "Enter a valid email address.", "account-email-success": "Request sent. Check your old and new email inboxes for confirmation instructions. Until verification is complete, sign in using your old address.", "account-email-pending": "Email change awaiting confirmation: ", "account-email-error": "Could not request the email change. Try again."});
Object.assign(dict.fr,{"account-security-desc": "Gérez l’adresse e-mail et le mot de passe de votre compte ACC.", "account-email-current": "E-mail actuel", "account-email-new": "Nouvel e-mail", "account-email-confirm": "Confirmer le nouvel e-mail", "account-email-save": "Demander le changement", "account-email-mismatch": "Les adresses e-mail ne correspondent pas.", "account-email-same": "Choisissez une autre adresse.", "account-email-auth-error": "Reconnectez-vous avant de modifier votre e-mail.", "account-email-invalid": "Saisissez une adresse e-mail valide.", "account-email-success": "Demande envoyée. Vérifiez les deux boîtes mail et suivez les instructions. Avant confirmation, connectez-vous avec l’ancienne adresse.", "account-email-pending": "Changement en attente de confirmation : ", "account-email-error": "Impossible de demander le changement d’e-mail. Réessayez."});
Object.assign(dict.es,{"account-security-desc": "Gestiona el correo y la contraseña de tu cuenta ACC.", "account-email-current": "Correo actual", "account-email-new": "Nuevo correo", "account-email-confirm": "Confirmar nuevo correo", "account-email-save": "Solicitar cambio de correo", "account-email-mismatch": "Los correos no coinciden.", "account-email-same": "Introduce un correo distinto al actual.", "account-email-auth-error": "Inicia sesión de nuevo antes de cambiar tu correo.", "account-email-invalid": "Introduce un correo válido.", "account-email-success": "Solicitud enviada. Revisa el correo antiguo y el nuevo para confirmar el cambio. Mientras no se complete, accede con el correo antiguo.", "account-email-pending": "Cambio de correo pendiente: ", "account-email-error": "No se pudo solicitar el cambio de correo. Inténtalo de nuevo."});
Object.assign(dict.de,{"account-security-desc": "Verwalte E-Mail-Adresse und Passwort deines ACC-Kontos.", "account-email-current": "Aktuelle E-Mail", "account-email-new": "Neue E-Mail", "account-email-confirm": "Neue E-Mail bestätigen", "account-email-save": "E-Mail-Änderung anfordern", "account-email-mismatch": "Die E-Mail-Adressen stimmen nicht überein.", "account-email-same": "Wähle eine andere E-Mail-Adresse.", "account-email-auth-error": "Melde dich erneut an, bevor du die E-Mail änderst.", "account-email-invalid": "Gib eine gültige E-Mail-Adresse ein.", "account-email-success": "Anfrage gesendet. Prüfe beide Postfächer und bestätige die Änderung. Bis dahin melde dich mit der alten Adresse an.", "account-email-pending": "E-Mail-Änderung wartet auf Bestätigung: ", "account-email-error": "E-Mail-Änderung konnte nicht angefordert werden. Versuche es erneut."});
function signupConfirmationRedirect(){
  const raw=String(window.APP_CONFIG?.AUTH_REDIRECT_URL||'').trim();
  if(!raw||cfg.AUTH_REDIRECT_VERIFIED!==true)return null;
  try{
    const url=new URL(raw);
    if(url.protocol!=='https:'||!url.hostname||url.username||url.password||url.search||url.hash||
       url.origin!==location.origin||url.hostname.endsWith('.localhost')||url.hostname==='localhost'||/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[)/.test(url.hostname))return null;
    return url.href;
  }catch(err){return null}
}

/* ACC v4.73: authenticated account password management */
Object.assign(dict.it,{"account-security-title": "Sicurezza account", "account-security-desc": "Aggiorna la password del tuo account ACC.", "account-current-password": "Password attuale", "account-new-password": "Nuova password", "account-confirm-password": "Conferma nuova password", "account-password-help": "Almeno 8 caratteri.", "account-password-save": "Cambia password", "account-password-mismatch": "Le nuove password non coincidono.", "account-password-same": "Scegli una password diversa da quella attuale.", "account-password-short": "Inserisci una nuova password di almeno 8 caratteri.", "account-password-success": "Password aggiornata correttamente.", "account-password-auth-error": "Password attuale non corretta o cambio non autorizzato.", "account-password-error": "Non è stato possibile aggiornare la password. Riprova."});
Object.assign(dict.en,{"account-security-title": "Account security", "account-security-desc": "Update your ACC account password.", "account-current-password": "Current password", "account-new-password": "New password", "account-confirm-password": "Confirm new password", "account-password-help": "At least 8 characters.", "account-password-save": "Change password", "account-password-mismatch": "The new passwords do not match.", "account-password-same": "Choose a password different from your current one.", "account-password-short": "Use a new password of at least 8 characters.", "account-password-success": "Password updated successfully.", "account-password-auth-error": "Current password is incorrect or the change was not authorized.", "account-password-error": "Could not update your password. Try again."});
Object.assign(dict.fr,{"account-security-title": "Sécurité du compte", "account-security-desc": "Modifiez le mot de passe de votre compte ACC.", "account-current-password": "Mot de passe actuel", "account-new-password": "Nouveau mot de passe", "account-confirm-password": "Confirmez le nouveau mot de passe", "account-password-help": "Au moins 8 caractères.", "account-password-save": "Changer le mot de passe", "account-password-mismatch": "Les nouveaux mots de passe ne correspondent pas.", "account-password-same": "Choisissez un mot de passe différent de l’ancien.", "account-password-short": "Utilisez au moins 8 caractères.", "account-password-success": "Mot de passe mis à jour.", "account-password-auth-error": "Mot de passe actuel incorrect ou modification non autorisée.", "account-password-error": "Impossible de modifier le mot de passe. Réessayez."});
Object.assign(dict.es,{"account-security-title": "Seguridad de la cuenta", "account-security-desc": "Actualiza la contraseña de tu cuenta ACC.", "account-current-password": "Contraseña actual", "account-new-password": "Nueva contraseña", "account-confirm-password": "Confirmar nueva contraseña", "account-password-help": "Al menos 8 caracteres.", "account-password-save": "Cambiar contraseña", "account-password-mismatch": "Las nuevas contraseñas no coinciden.", "account-password-same": "Elige una contraseña distinta de la actual.", "account-password-short": "Usa al menos 8 caracteres.", "account-password-success": "Contraseña actualizada correctamente.", "account-password-auth-error": "Contraseña actual incorrecta o cambio no autorizado.", "account-password-error": "No se pudo cambiar la contraseña. Inténtalo de nuevo."});
Object.assign(dict.de,{"account-security-title": "Kontosicherheit", "account-security-desc": "Ändere das Passwort deines ACC-Kontos.", "account-current-password": "Aktuelles Passwort", "account-new-password": "Neues Passwort", "account-confirm-password": "Neues Passwort bestätigen", "account-password-help": "Mindestens 8 Zeichen.", "account-password-save": "Passwort ändern", "account-password-mismatch": "Die neuen Passwörter stimmen nicht überein.", "account-password-same": "Wähle ein anderes Passwort als das bisherige.", "account-password-short": "Verwende mindestens 8 Zeichen.", "account-password-success": "Passwort erfolgreich geändert.", "account-password-auth-error": "Aktuelles Passwort falsch oder Änderung nicht autorisiert.", "account-password-error": "Passwort konnte nicht geändert werden. Versuche es erneut."});

function authTab(which){$("recovery-form").classList.add("hidden");$("forgot-password").classList.toggle("hidden",which!=="login");$("login-form").classList.toggle("hidden",which!=="login");$("register-form").classList.toggle("hidden",which!=="register");$("show-login").classList.toggle("selected",which==="login");$("show-register").classList.toggle("selected",which==="register");setMsg("auth-msg","")}
function moveAllianceFlow(intoApp){
  const flow=$("alliance-flow");
  if(intoApp){
    const host=$("alliance-flow-host");
    if(flow.parentElement!==host)host.append(flow);
  }else{
    const onboard=$("onboard");
    if(flow.parentElement!==onboard)onboard.insertBefore(flow,onboard.querySelector("footer"));
  }
}
const ACC_LAST_KEY="acc_last_alliance_v431", ACC_VIEW_KEY="acc_tab_view_v431";
const ACC_VALID_PAGES=new Set(["home","calendar","ds","registrations","lineups","strategies","history","members","rankings","trains","notifications","guides","settings","invite"]);
function accSaved(key,storage){try{return JSON.parse(storage.getItem(key)||"null")}catch{return null}}
function accRememberAlliance(){if(!user?.id||!alliance?.id)return;try{localStorage.setItem(ACC_LAST_KEY,JSON.stringify({userId:user.id,allianceId:alliance.id}))}catch{}}
function accRememberPage(page){if(!user?.id||!alliance?.id||!ACC_VALID_PAGES.has(page))return;try{localStorage.setItem(ACC_VIEW_KEY,JSON.stringify({userId:user.id,allianceId:alliance.id,page}))}catch{}}
function accClearNavigation(){if(rankingProfile)finishRankingProfile(rankingProfile);try{localStorage.removeItem(ACC_LAST_KEY);localStorage.removeItem(ACC_VIEW_KEY);sessionStorage.removeItem(ACC_VIEW_KEY)}catch{}}
function accReloadPage(id){
  // A refresh preserves the authenticated alliance and view even when the browser
  // reports navigation as "navigate" (common on mobile/PWA and after history changes).
  const saved=accSaved(ACC_VIEW_KEY,localStorage)||accSaved(ACC_VIEW_KEY,sessionStorage);
  if(saved?.userId===user?.id&&saved?.allianceId===id&&ACC_VALID_PAGES.has(saved.page))return saved.page;
  const state=history.state;
  if(state?.accRoute&&state.userId===user?.id&&state.allianceId===id&&ACC_VALID_PAGES.has(state.page))return state.page;
  return "home";
}
function showOnboard(){
  $("choices").classList.remove("hidden");
  $("alliance-list-section").classList.toggle("hidden",!$("alliance-cards").children.length);
  $("make-panel").classList.add("hidden");
  $("join-panel").classList.add("hidden");
  if(returnToApp&&alliance){
    moveAllianceFlow(true);
    showOnly("app");
    showPage("alliances");
  }else{
    moveAllianceFlow(false);
    showOnly("onboard");
    $("back-to-app").classList.add("hidden");
  }
}
function choosePanel(which){$("choices").classList.add("hidden");$("alliance-list-section").classList.add("hidden");$("make-panel").classList.toggle("hidden",which!=="make");$("join-panel").classList.toggle("hidden",which!=="join")}
async function getMemberships(){const {data,error}=await sb.from("alliance_memberships").select("alliance_id,role,rank,game_player_name").eq("user_id",user.id);if(error)throw error;return data||[]}
async function enterAlliance(id,r,rank,playerName="",restorePage="home"){const {data,error}=await sb.from("alliances").select("id,name,server_number").eq("id",id).single();if(error)throw error;alliance=data;role=r;memberRank=rank||(r==="owner"?"R5":r==="manager"?"R4":"R1");window.ACCRefreshDSAccess?.();accSyncCalendarAccess();accRefreshWeeklyEvents();membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName=playerName||"";inviteCode=null;inviteRequest++;inviteBusy=false;inviteControls();if(window.ACCTheme)window.ACCTheme.setAlliance(data.id);showOnly("app");$("alliance-label").textContent=data.name;$("server-label").textContent="Server #"+data.server_number;updateUserLabel();loadEmblem();refreshAllianceSettings();accRememberAlliance();
// During startup restoration, do not overwrite the browser's DS sub-route
// with the temporary default "home" route.
const restoringDS=restorePage==="ds";
if(restoringDS)accRestoringBrowserHistory=true;
try{showPage(ACC_VALID_PAGES.has(restorePage)?restorePage:"home")}
finally{if(restoringDS)accRestoringBrowserHistory=false}
if(restoringDS)window.ACCRestoreDSStep?.();}
async function renderAllianceChoices(list){
  const cards=$("alliance-cards");cards.replaceChildren();
  let failed=0;
  for(const membership of list){
    const {data:a,error}=await sb.from("alliances").select("id,name,server_number").eq("id",membership.alliance_id).single();
    if(error){failed++;continue}
    if(!a)continue;
    const button=document.createElement("button");button.type="button";button.className="choice";
    const heading=document.createElement("b");heading.textContent=a.name+" · #"+a.server_number;
    const player=document.createElement("span");player.className="alliance-choice-player";
    const playerLabel=document.createElement("span");playerLabel.className="alliance-choice-player-label";playerLabel.textContent=t("member-nickname")+": ";
    const playerValue=document.createElement("strong");playerValue.className="alliance-choice-player-value";
    playerValue.textContent=(membership.game_player_name||"").trim()||t("member-game-unconfirmed");
    player.append(playerLabel,playerValue);
    const rank=document.createElement("small");rank.className="alliance-choice-rank";
    rank.textContent=membership.rank||(membership.role==="owner"?"R5":membership.role==="manager"?"R4":"R1");
    button.append(heading,player,rank);
    button.onclick=()=>{returnToApp=false;enterAlliance(a.id,membership.role,membership.rank,membership.game_player_name).catch(err=>setMsg("auth-msg",localizedDbError(err,"operation-error"),true))};
    cards.append(button);
  }
  if(list.length&&!cards.children.length&&failed===list.length)throw new Error("Alliance lookup temporarily unavailable");
  $("alliance-list-section").classList.toggle("hidden",!cards.children.length);
}
async function afterAuth(u,{restoreView=false}={}){
 if(window.ACCTimezones){const v=window.ACCTimezones.metadata(u);window.ACCTimezones.populate("account-country","account-timezone",v.country,v.timeZone)}
  user=u;
  const list=await getMemberships();
  if(list.length===0){returnToApp=false;$("alliance-cards").replaceChildren();showOnboard();return}
  if(!returnToApp){
    const saved=accSaved(ACC_LAST_KEY,localStorage);
    const match=saved?.userId===user?.id?list.find(m=>m.alliance_id===saved.allianceId):null;
    const route=history.state;const routeMatch=route?.accRoute&&route.userId===user.id?list.find(m=>m.alliance_id===route.allianceId):null;
    const target=match||routeMatch||(list.length===1?list[0]:null);
    if(target){
      try{await enterAlliance(target.alliance_id,target.role,target.rank,target.game_player_name,(restoreView?accReloadPage(target.alliance_id):"home"));return}
      catch(err){if(err?.code!=="PGRST116")throw err;console.warn("ACC restore failed",err)}
    }
  }
  await renderAllianceChoices(list);showOnboard();
}
function refreshAllianceSettings(){
  const input=$("alliance-name-edit"),save=$("alliance-name-save"),readonly=$("alliance-name-readonly"),server=$("alliance-server-locked");
  if(!input||!server)return;
  input.value=alliance?.name||"";
  server.textContent=alliance?.server_number!=null?"#"+alliance.server_number:"#—";
  const canRename=Boolean(alliance&&role==="owner"&&memberRank==="R5");
  input.readOnly=!canRename;
  input.setAttribute("aria-readonly",String(!canRename));
  save.classList.toggle("hidden",!canRename);
  readonly.classList.toggle("hidden",canRename);
  setMsg("alliance-name-msg","");
}
async function saveAllianceName(e){
  e.preventDefault();
  if(!alliance||role!=="owner"||memberRank!=="R5")return;
  const input=$("alliance-name-edit"),button=$("alliance-name-save");
  const name=input.value.replace(/\s+/g," ").trim();
  if(name.length<2||name.length>50){setMsg("alliance-name-msg",t("alliance-settings-invalid"),true);return}
  if(name===alliance.name){setMsg("alliance-name-msg",t("alliance-settings-saved"));return}
  button.disabled=true;
  try{
    const {data,error}=await sb.rpc("acc_rename_alliance",{p_alliance_id:alliance.id,p_new_name:name});
    if(error)throw error;
    const updated=Array.isArray(data)?data[0]:data;
    if(!updated?.id||updated.id!==alliance.id)throw new Error(t("operation-error"));
    alliance={...alliance,name:updated.name};
    $("alliance-label").textContent=updated.name;
    input.value=updated.name;
    // Do not update server_number: it is immutable by design.
    setMsg("alliance-name-msg",t("alliance-settings-saved"));
  }catch(err){console.error("Alliance rename failed:",err);setMsg("alliance-name-msg",localizedDbError(err,"operation-error"),true)}
  finally{button.disabled=false}
}
function emblemKey(){return alliance?.id?`acc-emblem-${alliance.id}`:null}
function defaultEmblem(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z"/><path d="m8 12 2.5 2.5L16 9"/></svg>'}
function applyEmblem(src){[ $("alliance-emblem"), $("emblem-preview") ].forEach(el=>{if(!el)return;if(src){el.innerHTML=`<img src="${src}" alt="${t('emblemAlt')}">`}else el.innerHTML=defaultEmblem()})}
function loadEmblem(){const key=emblemKey();let src=null;try{src=key?localStorage.getItem(key):null}catch{}applyEmblem(src)}
function setupEmblem(){const file=$("emblem-file");if(!file)return;file.onchange=()=>{const f=file.files?.[0];if(!f)return;if(f.size>1024*1024){alert(t("emblem-upload-error"));file.value="";return}const reader=new FileReader();reader.onload=()=>{file.dataset.pending=String(reader.result);applyEmblem(file.dataset.pending)};reader.readAsDataURL(f)};$("save-emblem").onclick=()=>{const key=emblemKey(),src=file.dataset.pending;if(!key||!src)return;try{localStorage.setItem(key,src);loadEmblem();delete file.dataset.pending;file.value="";alert(t("emblem-save-success"))}catch{alert(t("emblem-storage-error"))}};$("remove-emblem").onclick=()=>{const key=emblemKey();if(key)try{localStorage.removeItem(key)}catch{}delete file.dataset.pending;file.value="";loadEmblem()}}

function updateUserLabel(){
  const label=$("user-label");
  const myself=membersCache.find(m=>m.user_id===user?.id);
  if(label)label.textContent=(myself?.game_player_name||currentPlayerName||user?.email||"")+" · "+memberRank;
}
function buildMember(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el}
function renderMembers(){
  const renderedAlliance=alliance?.id;
  const wrap=$("member-list");if(!wrap)return;wrap.replaceChildren();
  $("member-total").textContent=membersCache.length+" "+t("member-count");
  const canEdit=role==="owner"||role==="manager";
  $("leave-alliance").classList.toggle("hidden",role==="owner");
  $("owner-leave-note").classList.toggle("hidden",role!=="owner");
  for(const m of membersCache){
    const item=buildMember("div","member-row");
    const data=buildMember("div","member-identity");
    data.append(buildMember("strong","member-display-name",m.display_name));
    if(!m.game_player_name)data.append(buildMember("small","member-unconfirmed",t("member-game-unconfirmed")));
    if(m.user_id===user.id)data.append(buildMember("small","member-you",t("member-self")));
    const controls=buildMember("div","member-controls");
    controls.append(buildMember("span","member-rank-pill",String(m.rank||"R1")));
    if(canEdit&&m.user_id!==user.id&&m.rank!=="R5"){
      const selector=buildMember("select","member-rank-select");selector.setAttribute("aria-label",t("member-rank")+" · "+m.display_name);
      for(const r of ["R1","R2","R3","R4"]){const option=new Option(r,r);selector.add(option)}
      selector.value=m.rank||"R1";
      selector.onchange=async()=>{
        const previous=m.rank,newRank=selector.value;
        if(newRank===previous)return;
        if(!confirm(t("member-rank-confirm").replace("{name}",m.display_name).replace("{rank}",newRank))){selector.value=previous;return}
        selector.disabled=true;setMsg("members-msg","");
        try{
          const {error}=await sb.rpc("acc_set_member_rank",{p_alliance_id:renderedAlliance,p_target_user_id:m.user_id,p_new_rank:newRank});
          if(renderedAlliance!==alliance?.id)return;
            if(error)throw error;
          await loadMembers();setMsg("members-msg",t("member-rank-saved"));
        }catch(err){console.error("Cambio rango fallito:",err);selector.disabled=false;selector.value=previous;setMsg("members-msg",localizedDbError(err,"operation-error"),true)}
      };
      controls.append(selector);
    }
    if(canEdit||m.user_id===user.id){
      const editingSelf=m.user_id===user.id;
      const edit=buildMember("button",editingSelf?"secondary member-edit-name member-edit-self":"secondary member-edit-name",editingSelf?"✎":t("member-edit-name"));edit.type="button";
      edit.title=t("member-edit-name");
      edit.setAttribute("aria-label",t("member-edit-name")+" · "+m.display_name);
      edit.onclick=()=>{
        edit.classList.add("hidden");
        const editor=buildMember("div","member-name-inline-editor");
        const input=buildMember("input","member-edit-input");input.type="text";input.maxLength=64;input.value=m.game_player_name||"";
        input.setAttribute("aria-label",t("game-player-name")+" · "+m.display_name);
        const save=buildMember("button","secondary",t("member-edit-save"));save.type="button";
        const cancel=buildMember("button","secondary",t("member-edit-cancel"));cancel.type="button";
        cancel.onclick=()=>{editor.remove();edit.classList.remove("hidden")};
        const submit=async()=>{
          const proposed=normalisePlayerName(input.value);
          if(!isValidPlayerName(proposed)){setMsg("members-msg",t("player-name-required"),true);input.focus();return}
          if(proposed===(m.game_player_name||"")){cancel.click();return}
          save.disabled=true;cancel.disabled=true;
          try{
            const {error}=await sb.rpc("acc_set_game_player_name",{p_alliance_id:renderedAlliance,p_target_user_id:m.user_id,p_new_name:proposed});
            if(renderedAlliance!==alliance?.id)return;
            if(error)throw error;
            await loadMembers();setMsg("members-msg",t("member-edit-saved"));
          }catch(err){setMsg("members-msg",localizedDbError(err,"operation-error"),true);save.disabled=false;cancel.disabled=false}
        };
        save.onclick=submit;input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault()}else if(e.key==="Escape")cancel.click()};
        editor.append(input,save,cancel);item.append(editor);input.focus();
      };
      controls.append(edit);
    }
    item.append(data,controls);wrap.append(item);
  }
  if(!membersCache.length)wrap.append(buildMember("p","muted",t("member-empty")));
  $("rank-permissions-note").textContent=canEdit?"":t("member-rank-readonly");
}
async function loadMembers(){
  if(!alliance?.id||!user)return;
  setMsg("members-msg","");
  const currentAlliance=alliance.id,request=++membersRequest;
  const {data,error}=await sb.rpc("acc_list_members_v2",{p_alliance_id:currentAlliance});
  if(request!==membersRequest||currentAlliance!==alliance?.id)return;
  if(error){window.ACCRoster?.setAccounts(membersCache,{error:true});$("member-list").replaceChildren();$("member-total").textContent="0";console.error("Lettura membri non riuscita:",error);setMsg("members-msg",localizedDbError(error,"member-load-error"),true);return}
  membersCache=data||[];
  const self=membersCache.find(m=>m.user_id===user.id);
  if(self){currentPlayerName=self.game_player_name||"";memberRank=self.rank;role=memberRank==="R5"?"owner":memberRank==="R4"?"manager":"viewer";updateUserLabel();inviteControls();window.ACCRefreshDSAccess?.();accSyncCalendarAccess()}
  renderMembers();window.ACCRoster?.setAccounts(membersCache);window.ACCRoster?.translate();
}
function normalisePlayerName(value){return String(value||"").trim().replace(/\s+/g," ")}
function isValidPlayerName(value){return value.length>=1&&[...value].length<=64&&!/[\x00-\x1f\x7f]/.test(value)}
async function leaveCurrentAlliance(){
  if(!alliance||role==="owner")return;
  if(!confirm(t("member-leave-confirm")))return;
  const button=$("leave-alliance");button.disabled=true;
  try{
    const {error}=await sb.rpc("acc_leave_alliance",{p_alliance_id:alliance.id});if(error)throw error;
    // Leaving invalidates the previously selected alliance and its page.
    accClearNavigation();
    alliance=null;role=null;memberRank="R1";membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName="";inviteCode=null;returnToApp=false;
    await afterAuth(user);
  }catch(err){console.error("Abbandono alleanza non riuscito:",err);setMsg("members-msg",localizedDbError(err,"operation-error"),true)}
  finally{button.disabled=false}
}

// ACC v5.78: A predictable navigation tree, independent of previously visited modules.
// Main modules have Home as their parent. DS screens have the DS menu as parent.
let accRestoringBrowserHistory=false;
function accRouteState(page){return {accRoute:true,page,userId:user?.id||null,allianceId:alliance?.id||null,dsStep:page==="ds"?"menu":null}}
function accRecordBrowserRoute(page){
  if(accRestoringBrowserHistory||!user?.id||!alliance?.id||!ACC_VALID_PAGES.has(page))return;
  const state=history.state;
  const sameAlliance=state?.accRoute&&state.userId===user.id&&state.allianceId===alliance.id;
  if(sameAlliance&&state.page===page)return;
  // Keep one Home entry as a browser Back destination, not a list of visited modules.
  if(!sameAlliance){history.replaceState(accRouteState("home"),"",location.href);if(page!=="home")history.pushState(accRouteState(page),"",location.href);return;}
  if(page==="home"){history.replaceState(accRouteState("home"),"",location.href);return;}
  if(currentPage==="home")history.pushState(accRouteState(page),"",location.href);
  else history.replaceState(accRouteState(page),"",location.href);
}
// Ranking profiles are a modal on the existing list, not a detour through Members.
let rankingProfile=null,rankingProfileSerial=0;
const rankingProfileWords={
 it:['Caricamento profilo…','Non riesco ad aprire il profilo. Riprova.'],
 en:['Loading profile…','Could not open the profile. Please retry.'],
 fr:['Chargement du profil…','Impossible d’ouvrir le profil. Réessaie.'],
 es:['Cargando perfil…','No se pudo abrir el perfil. Inténtalo de nuevo.'],
 de:['Profil wird geladen…','Profil konnte nicht geöffnet werden. Bitte erneut versuchen.']
};
function finishRankingProfile(state,{restoreFocus=false,keepNotice=false}={}){
 if(rankingProfile!==state)return;
 rankingProfile=null;
 if(!keepNotice&&state.notice)state.notice.textContent="";
 if(state.opened)window.ACCRoster?.closeProfile?.(false);
 if(state.app)state.app.inert=state.wasInert;
 if(restoreFocus)requestAnimationFrame(()=>{
  if(currentPage!=="rankings"||state.userId!==user?.id||state.allianceId!==alliance?.id||rankingProfile)return;
  window.scrollTo({top:state.scrollY,behavior:"instant"});
  const target=state.trigger.isConnected?state.trigger:$("acc-ranking-player-search");
  target?.focus({preventScroll:true});
 });
}
function closeRankingProfile(state){
 if(rankingProfile!==state)return;
 if(state.entry&&history.state?.rankingProfile===state.entry){
  if(!state.closing){state.closing=true;history.back();}
 }else finishRankingProfile(state,{restoreFocus:true});
}
async function openRankingProfile(id,trigger){
 if(currentPage!=="rankings"||!user?.id||!alliance?.id||!id||!trigger?.isConnected||rankingProfile)return;
 const state={trigger,scrollY:window.scrollY,userId:user.id,allianceId:alliance.id,entry:null,opened:false,closing:false};
 rankingProfile=state;
 const current=()=>rankingProfile===state&&currentPage==="rankings"&&user?.id===state.userId&&alliance?.id===state.allianceId&&trigger.isConnected;
 const words=rankingProfileWords[lang]||rankingProfileWords.it;
 const notice=$("acc-ranking-root")?.querySelector("#acc-train-message");state.notice=notice;
 if(notice)notice.textContent=words[0];
 try{
  await window.ACCRoster?.openProfile?.(id,{
   standalone:true,isCurrent:current,
   onOpen(){
    if(!current())return;
    state.opened=true;
    state.app=$("app");state.wasInert=Boolean(state.app?.inert);
    if(state.app)state.app.inert=true;
    state.entry=++rankingProfileSerial;
    const base=accRouteState("rankings");
    history.replaceState(base,"",location.href);
    history.pushState({...base,rankingProfile:state.entry},"",location.href);
    if(notice)notice.textContent="";
   },
   onClose:()=>closeRankingProfile(state)
  });
 }catch(error){console.warn("ACC ranking profile",error?.message);}
 if(!state.opened&&rankingProfile===state){
  if(current()&&notice)notice.textContent=words[1];
  finishRankingProfile(state,{restoreFocus:current(),keepNotice:current()});
 }
}
window.ACCOpenRankingProfile=openRankingProfile;
window.addEventListener("popstate",event=>{
  if(!user?.id||!alliance?.id||$("app")?.classList.contains("hidden"))return;
  const state=event.state;
  const valid=state?.accRoute&&state.userId===user.id&&state.allianceId===alliance.id&&ACC_VALID_PAGES.has(state.page);
  const page=valid?state.page:"home";
  if(currentPage==="rankings"&&page==="rankings"&&(rankingProfile||state.rankingProfile)){
    if(rankingProfile)finishRankingProfile(rankingProfile,{restoreFocus:true});
    if(state.rankingProfile)history.replaceState(accRouteState("rankings"),"",location.href);
    return;
  }
  if(rankingProfile)finishRankingProfile(rankingProfile);
  // Within DS, let the DS controller restore its own step. Never open a previously
  // visited unrelated section when using the browser's Back button or edge swipe.
  const stayInDS=currentPage==="ds"&&page==="ds";
  const destination=stayInDS?"ds":"home";
  accRestoringBrowserHistory=true;
  try{
    if(destination!==page)history.replaceState(accRouteState(destination),"",location.href);
    showPage(destination);
  }finally{accRestoringBrowserHistory=false}
});
function accGoBack(){
  if(currentPage==="rankings"&&rankingProfile){closeRankingProfile(rankingProfile);return;}
  if(currentPage==="ds"&&window.ACCDSBackToMenu?.())return;
  // All other in-app pages, including Members, Rankings, Trains, Calendar,
  // Notifications and Settings, return directly to Home.
  showPage("home");
}
let accSidebarScrollY=null;
function accSetSidebarOpen(open){
  const side=$("sidebar");if(!side)return;
  if(open && accSidebarScrollY===null){
    accSidebarScrollY=window.scrollY;
    document.body.style.position="fixed";
    document.body.style.top=`-${accSidebarScrollY}px`;
    document.body.style.left="0";
    document.body.style.right="0";
    document.body.style.width="100%";
  }
  side.classList.toggle("open",open);
  document.body.classList.toggle("sidebar-open",open);
  $("open-menu")?.setAttribute("aria-expanded",String(open));
  $("sidebar-backdrop")?.classList.toggle("hidden",!open);
  if(!open && accSidebarScrollY!==null){
    const scrollY=accSidebarScrollY;accSidebarScrollY=null;
    document.body.style.position="";
    document.body.style.top="";
    document.body.style.left="";
    document.body.style.right="";
    document.body.style.width="";
    window.scrollTo(0,scrollY);
  }
}
function accCloseSidebar(){accSetSidebarOpen(false)}
function accCalendarOpts(){return {sb:()=>sb,allianceId:()=>alliance?.id,rank:()=>memberRank,userId:()=>user?.id,lang:()=>lang,zone:()=>window.ACCTimezones?.metadata(user).timeZone||'UTC',openCalendar:(date)=>{window.ACCWeeklyEvents?.selectDate(date,alliance?.id);showPage('calendar');},refreshHome:()=>window.ACCWeeklyEvents?.renderToday(document.getElementById('acc-weekly-today'),accCalendarOpts())};}

// ACC v5.81: individual Home module order & visibility. Stored locally per account/alliance.
const ACC_HOME_LAYOUT_WORDS={
 it:{modules:'Moduli',customize:'Personalizza',done:'Fine',reset:'Ripristina',hint:'Riordina e nascondi i moduli. Restano sempre accessibili dal menu laterale.',up:'Sposta su',down:'Sposta giù',show:'Mostra',hide:'Nascondi',empty:'Hai nascosto tutti i moduli. Usa Personalizza per mostrarli.'},
 en:{modules:'Modules',customize:'Customize',done:'Done',reset:'Reset',hint:'Reorder or hide modules. You can still open them from the sidebar.',up:'Move up',down:'Move down',show:'Show',hide:'Hide',empty:'All modules are hidden. Use Customize to show them.'},
 fr:{modules:'Modules',customize:'Personnaliser',done:'Terminer',reset:'Réinitialiser',hint:'Réorganisez ou masquez les modules. Ils restent disponibles dans le menu latéral.',up:'Monter',down:'Descendre',show:'Afficher',hide:'Masquer',empty:'Tous les modules sont masqués. Utilisez Personnaliser.'},
 es:{modules:'Módulos',customize:'Personalizar',done:'Listo',reset:'Restablecer',hint:'Reordena u oculta módulos. Siguen disponibles en el menú lateral.',up:'Subir',down:'Bajar',show:'Mostrar',hide:'Ocultar',empty:'Todos los módulos están ocultos. Usa Personalizar.'},
 de:{modules:'Module',customize:'Anpassen',done:'Fertig',reset:'Zurücksetzen',hint:'Module sortieren oder ausblenden. Das Seitenmenü bleibt verfügbar.',up:'Nach oben',down:'Nach unten',show:'Anzeigen',hide:'Ausblenden',empty:'Alle Module sind ausgeblendet. Über Anpassen wieder einblenden.'}
};
function accHomeLayoutStorageKey(){return 'acc_home_modules_v1|'+String(user?.id||'guest')+'|'+String(alliance?.id||'none');}
let accHomeEditing=false,accHomeDragId=null;
function accHomeReadLayout(ids){
 let previous={};try{previous=JSON.parse(localStorage.getItem(accHomeLayoutStorageKey())||'{}')||{}}catch{}
 const valid=new Set(ids);
 const order=[...(Array.isArray(previous.order)?previous.order:[]).filter(id=>valid.has(id))];
 for(const id of ids)if(!order.includes(id))order.push(id);
 const hidden=(Array.isArray(previous.hidden)?previous.hidden:[]).filter(id=>valid.has(id));
 return {order,hidden};
}
function accHomeSaveLayout(layout){try{localStorage.setItem(accHomeLayoutStorageKey(),JSON.stringify(layout))}catch(e){console.warn('ACC Home preferences not persisted',e)}}
function accRenderHomeWorkspace(){
 const grid=document.querySelector('#page-home .home-grid');if(!grid)return;
 const words=ACC_HOME_LAYOUT_WORDS[lang]||ACC_HOME_LAYOUT_WORDS.it;
 const tiles=Array.from(grid.querySelectorAll(':scope > [data-go]'));
 const idToTile=new Map(tiles.map(x=>[x.dataset.go,x]));
 const ids=tiles.map(x=>x.dataset.go);const layout=accHomeReadLayout(ids);
 for(const id of layout.order){const tile=idToTile.get(id);if(tile){grid.append(tile);tile.dataset.accHiddenByUser=String(layout.hidden.includes(id));}}
 let empty=document.getElementById('acc-home-no-modules');if(!empty){empty=document.createElement('p');empty.id='acc-home-no-modules';empty.className='muted small';grid.after(empty)}
 empty.textContent=words.empty;empty.hidden=layout.order.some(id=>!layout.hidden.includes(id));
 const title=document.getElementById('acc-home-modules-title'),btn=document.getElementById('acc-home-customize'),editor=document.getElementById('acc-home-module-editor'),list=document.getElementById('acc-home-module-list');
 if(title)title.textContent=words.modules;
 if(btn){btn.textContent=words.customize;btn.setAttribute('aria-expanded',String(accHomeEditing));}
 if(editor)editor.hidden=!accHomeEditing;
 const info=document.getElementById('acc-home-editor-info');if(info)info.textContent=words.hint;
 const reset=document.getElementById('acc-home-reset-modules'),done=document.getElementById('acc-home-done-modules');if(reset)reset.textContent=words.reset;if(done)done.textContent=words.done;
 if(!list)return;
 list.replaceChildren();
 function applyNext(next){accHomeSaveLayout(next);accRenderHomeWorkspace()}
 for(const [i,id] of layout.order.entries()){
  const tile=idToTile.get(id);if(!tile)continue;
  const item=document.createElement('div');item.className='acc-home-module-item';item.draggable=true;item.dataset.moduleId=id;
  const title=document.createElement('strong');title.textContent=tile.querySelector('b')?.textContent||id;
  const controls=document.createElement('div');controls.className='acc-home-module-item-controls';
  const makeButton=(symbol,label,disabled,callback)=>{const b=document.createElement('button');b.type='button';b.className='acc-action acc-action--secondary acc-home-move';b.textContent=symbol;b.title=label;b.setAttribute('aria-label',label+' '+title.textContent);b.disabled=disabled;b.addEventListener('click',callback);return b};
  controls.append(makeButton('↑',words.up,i===0,()=>{const order=layout.order.slice();[order[i-1],order[i]]=[order[i],order[i-1]];applyNext({...layout,order})}));
  controls.append(makeButton('↓',words.down,i===layout.order.length-1,()=>{const order=layout.order.slice();[order[i+1],order[i]]=[order[i],order[i+1]];applyNext({...layout,order})}));
  const toggle=makeButton(layout.hidden.includes(id)?words.show:words.hide,layout.hidden.includes(id)?words.show:words.hide,false,()=>{const hidden=layout.hidden.includes(id)?layout.hidden.filter(x=>x!==id):[...layout.hidden,id];applyNext({...layout,hidden})});toggle.classList.add('acc-home-show-hide');controls.append(toggle);
  item.append(title,controls);list.append(item);
  item.addEventListener('dragstart',e=>{accHomeDragId=id;e.dataTransfer?.setData('text/plain',id);e.dataTransfer.effectAllowed='move'});
  item.addEventListener('dragover',e=>e.preventDefault());
  item.addEventListener('drop',e=>{e.preventDefault();const from=accHomeDragId;if(!from||from===id)return;const order=layout.order.filter(x=>x!==from);order.splice(order.indexOf(id),0,from);accHomeDragId=null;applyNext({...layout,order})});
  item.addEventListener('dragend',()=>accHomeDragId=null);
 }
}
document.getElementById('acc-home-customize')?.addEventListener('click',()=>{accHomeEditing=!accHomeEditing;accRenderHomeWorkspace()});
document.getElementById('acc-home-done-modules')?.addEventListener('click',()=>{accHomeEditing=false;accRenderHomeWorkspace()});
document.getElementById('acc-home-reset-modules')?.addEventListener('click',()=>{try{localStorage.removeItem(accHomeLayoutStorageKey())}catch{}accRenderHomeWorkspace()});
function accSyncCalendarAccess(){accRenderHomeWorkspace();accRefreshSmartHome();const officer=!!alliance&&['R4','R5'].includes(memberRank);document.querySelectorAll('.acc-officers-only').forEach(el=>{el.hidden=!officer;el.classList.toggle('hidden',!officer);});}
function accRefreshWeeklyEvents(){if(!alliance?.id)return;window.ACCWeeklyEvents?.refresh(accCalendarOpts()).catch(err=>console.warn('ACC weekly calendar',err));}
function accRefreshShinyTasks(){if(alliance?.id)window.ACCShinyTasks?.refresh({sb:()=>sb,allianceId:()=>alliance?.id,server:()=>alliance?.server_number,rank:()=>memberRank,lang:()=>lang}).catch(e=>console.warn("ACC shiny tasks",e));}
function accRefreshSmartHome(){window.ACCSmartHome?.refresh({sb,userId:user?.id,allianceId:alliance?.id,rank:memberRank,lang});}
function accRefreshAllianceVS(){window.ACCAllianceVS?.render(document.getElementById('acc-alliance-vs'),{zone:()=>window.ACCTimezones?.metadata(user).timeZone,lang:()=>lang,userId:()=>user?.id})}
function accRefreshArmsRace(){window.ACCArmsRace?.render(document.getElementById('acc-arms-race'),{zone:()=>window.ACCTimezones?.metadata(user).timeZone,lang:()=>lang,userId:()=>user?.id,sb:()=>sb})}

/* ACC v6.04: consistent module identity for all top-level screens, translated. */
Object.assign(dict.it,{"switch-kicker": "ALLEANZE", "home-status": "PANORAMICA", "ds-hero-kicker": "DESERT STORM", "members-kicker": "MEMBRI", "rankings-kicker": "CLASSIFICHE", "trains-kicker": "TRENI", "notifications-kicker": "NOTIFICHE", "guides-kicker": "GUIDE", "settings-kicker": "IMPOSTAZIONI", "calendar-kicker": "CALENDARIO", "invite-kicker": "INVITI"});
Object.assign(dict.en,{"switch-kicker": "ALLIANCES", "home-status": "OVERVIEW", "ds-hero-kicker": "DESERT STORM", "members-kicker": "MEMBERS", "rankings-kicker": "LEADERBOARDS", "trains-kicker": "TRAINS", "notifications-kicker": "NOTIFICATIONS", "guides-kicker": "GUIDES", "settings-kicker": "SETTINGS", "calendar-kicker": "CALENDAR", "invite-kicker": "INVITATIONS"});
Object.assign(dict.fr,{"switch-kicker": "ALLIANCES", "home-status": "VUE D’ENSEMBLE", "ds-hero-kicker": "DESERT STORM", "members-kicker": "MEMBRES", "rankings-kicker": "CLASSEMENTS", "trains-kicker": "TRAINS", "notifications-kicker": "NOTIFICATIONS", "guides-kicker": "GUIDES", "settings-kicker": "PARAMÈTRES", "calendar-kicker": "CALENDRIER", "invite-kicker": "INVITATIONS"});
Object.assign(dict.es,{"switch-kicker": "ALIANZAS", "home-status": "PANORAMA", "ds-hero-kicker": "DESERT STORM", "members-kicker": "MIEMBROS", "rankings-kicker": "CLASIFICACIONES", "trains-kicker": "TRENES", "notifications-kicker": "NOTIFICACIONES", "guides-kicker": "GUÍAS", "settings-kicker": "CONFIGURACIÓN", "calendar-kicker": "CALENDARIO", "invite-kicker": "INVITACIONES"});
Object.assign(dict.de,{"switch-kicker": "ALLIANZEN", "home-status": "ÜBERSICHT", "ds-hero-kicker": "DESERT STORM", "members-kicker": "MITGLIEDER", "rankings-kicker": "RANGLISTEN", "trains-kicker": "ZÜGE", "notifications-kicker": "BENACHRICHTIGUNGEN", "guides-kicker": "ANLEITUNGEN", "settings-kicker": "EINSTELLUNGEN", "calendar-kicker": "KALENDER", "invite-kicker": "EINLADUNGEN"});

function showPage(p){if(rankingProfile&&(p!=="rankings"||rankingProfile.userId!==user?.id||rankingProfile.allianceId!==alliance?.id))finishRankingProfile(rankingProfile);if(p==="calendar"&&!alliance)p="home";if(p!==currentPage)accRecordBrowserRoute(p);accRememberPage(p);if(p!==currentPage){previousPage=currentPage;currentPage=p}document.querySelectorAll(".page").forEach(e=>e.classList.add("hidden"));const target=$("page-"+p);if(target)target.classList.remove("hidden");document.querySelectorAll(".nav[data-page]").forEach(e=>e.classList.toggle("selected",e.dataset.page===p));$("page-title").textContent=t(p==="invite"?"invite-title":p==="alliances"?"switch":p);const kickerKey=({calendar:"calendar-kicker",home:"home-kicker",invite:"invite-kicker",ds:"ds-kicker",registrations:"reg-kicker",lineups:"lineup-kicker",strategies:"strategy-kicker",history:"history-kicker",members:"members-kicker",rankings:"rankings-kicker",trains:"trains-kicker",notifications:"notifications-kicker",guides:"guides-kicker",settings:"settings-kicker",alliances:"switch-kicker"})[p];$("kicker").textContent=kickerKey?t(kickerKey):t("home-kicker");$("back-page").classList.toggle("hidden",p==="home");accCloseSidebar();if(p==="home"){accRenderHomeWorkspace();accRefreshArmsRace();accRefreshAllianceVS();accRefreshWeeklyEvents();accRefreshShinyTasks();accRefreshSmartHome();}if(p==="calendar")window.ACCWeeklyEvents?.renderCalendar(document.getElementById("acc-weekly-calendar"),accCalendarOpts());if(p==="guides")window.ACCGuides?.setContext?.({serverNumber:alliance?.server_number,client:sb});if(p==="notifications")window.ACCPush?.open();if(p==="settings"){refreshAllianceSettings();refreshAccountEmail().catch(()=>{});}if(p==="trains")window.ACCTrains?.open();if(p==="rankings")window.ACCTrains?.openRankings();if(p==="members"){window.ACCRoster?.open();loadMembers().catch(e=>{console.error("ACC members initialization",e);setMsg("members-msg",localizedDbError(e,"member-load-error"),true);window.ACCRoster?.setAccounts([],{error:true})})}if(p==="ds"){if(previousPage!=="ds"&&currentPage==="ds")window.ACCDSBackToMenu?.();window.ACCRefreshDSAccess?.();window.ACCDS?.open();}}
async function makeAlliance(e){
  e.preventDefault();
  const name=$("alliance-name").value.trim();
  const server=Number($("server").value);
  const playerName=normalisePlayerName($("make-player-name").value);
  if(!name){setMsg("make-msg",t("alliance-name-required"),true);return}
  if(!isValidPlayerName(playerName)){setMsg("make-msg",t("player-name-required"),true);return}
  if(!Number.isInteger(server)||server<1||server>2308){setMsg("make-msg",t("server-range-error"),true);return}
  const form=$("make-form");
  // Il pulsante in index.html non dichiara type="submit": il selettore precedente restituiva null.
  const b=form?.querySelector('button[type="submit"]')||form?.querySelector("button.primary");
  if(b)b.disabled=true;
  try{
    const {data,error}=await sb.rpc("acc_create_alliance_with_player_name",{p_name:name,p_server_number:server,p_game_player_name:playerName});
    if(error){console.error("Errore creazione alleanza:",error);setMsg("make-msg",localizedDbError(error,"operation-error"),true);return}
    if(!data?.alliance_id){console.error("Risposta inattesa dalla creazione alleanza:",data);setMsg("make-msg",t("operation-error"),true);return}
    await enterAlliance(data.alliance_id,"owner","R5",data.game_player_name);
    inviteCode=data.invite_code||null;
    showPage("home");
  }catch(err){
    console.error("Errore durante la creazione dell'alleanza:",err);
    setMsg("make-msg",localizedDbError(err,"operation-error"),true);
  }finally{if(b)b.disabled=false}
}
// ACC v5.66: display invite destination before joining. Nicknames are scoped to that alliance.
const inviteDisplayMessages={
 it:{invalid:'Codice invito non valido o inattivo.',target:(name,server)=>`Destinazione: ${name} · Server #${server}`,confirm:(name,server)=>`Vuoi inviare la richiesta a ${name} (server #${server})? Controlla che sia la tua alleanza.`},
 en:{invalid:'Invalid or inactive invite code.',target:(name,server)=>`Destination: ${name} · Server #${server}`,confirm:(name,server)=>`Send a request to ${name} (server #${server})? Make sure this is your alliance.`},
 fr:{invalid:'Code d’invitation invalide ou inactif.',target:(name,server)=>`Destination : ${name} · Serveur #${server}`,confirm:(name,server)=>`Envoyer la demande à ${name} (serveur #${server}) ?`},
 es:{invalid:'Código de invitación inválido o inactivo.',target:(name,server)=>`Destino: ${name} · Servidor #${server}`,confirm:(name,server)=>`¿Enviar la solicitud a ${name} (servidor #${server})?`},
 de:{invalid:'Ungültiger oder inaktiver Einladungscode.',target:(name,server)=>`Ziel: ${name} · Server #${server}`,confirm:(name,server)=>`Anfrage an ${name} (Server #${server}) senden?`}
};
let invitePreviewSeq=0;
async function previewDestination(code){
 const out=document.getElementById('join-invite-preview');
 if(!out)return null;
 const request=++invitePreviewSeq;
 if(!code||code.length<6){out.textContent='';return null;}
 const {data,error}=await sb.rpc('acc_preview_alliance_invite',{p_invite_code:code});
 if(request!==invitePreviewSeq)return null;
 const text=inviteDisplayMessages[lang]||inviteDisplayMessages.it;
 if(error){out.textContent='';console.warn('Invite preview unavailable',error);return null;}
 if(data?.invalid){out.textContent=text.invalid;return data;}
 if(data?.alliance_name&&data?.server_number){out.textContent=text.target(data.alliance_name,data.server_number);return data;}
 out.textContent='';return null;
}
// ACC v6.83: identity choice is mandatory before joining, independent of later app visits.
let identityPreview=null,identityRequest=0;
const identityCopy={
 it:{title:'È già presente la tua scheda?',hint:'Scegli la scheda corretta. Il collegamento sarà verificato da R4/R5, senza creare un secondo giocatore.',new:'Non sono nessuno di questi · Sono un nuovo giocatore',empty:'Non abbiamo trovato corrispondenze evidenti. Conferma che sei un nuovo giocatore.',check:'Verifica prima il tuo profilo',pending:'Richiesta inviata. Un R4/R5 potrà approvarla senza che tu debba riaprire ACC.',identity_review:'Nome simile a uno già presente: richiesta agli R4/R5 per evitare duplicati.',error:'Impossibile verificare il profilo. Non è stato creato alcun duplicato.'},
 en:{title:'Is your player already in the roster?',hint:'Choose your existing player profile. An R4/R5 will verify the link without creating a second player.',new:'None of these · I am a new player',empty:'No likely match found. Confirm that you are new to this roster.',check:'Verify your player first',pending:'Request submitted. An R4/R5 can approve it without another visit.',identity_review:'Similar name found: an R4/R5 will review to avoid duplicates.',error:'Unable to verify identity. No duplicate was created.'},
 fr:{title:'Votre personnage existe-t-il déjà ?',hint:'Choisissez votre fiche. Un R4/R5 validera le lien sans créer de doublon.',new:'Aucun de ces joueurs · Nouveau joueur',empty:'Aucune correspondance probable. Confirmez que vous êtes nouveau.',check:'Vérifier le joueur',pending:'Demande envoyée aux R4/R5.',identity_review:'Nom similaire : vérification R4/R5 nécessaire.',error:'Vérification impossible. Aucun doublon créé.'},
 es:{title:'¿Ya existe tu jugador?',hint:'Elige tu ficha. Un R4/R5 comprobará el vínculo sin duplicados.',new:'Ninguno · Soy un jugador nuevo',empty:'No encontramos coincidencias. Confirma que eres nuevo.',check:'Verificar jugador',pending:'Solicitud enviada para revisión R4/R5.',identity_review:'Nombre similar: revisión R4/R5.',error:'No se pudo verificar. No se creó ningún duplicado.'},
 de:{title:'Gibt es dein Spielerprofil schon?',hint:'Wähle dein Profil. R4/R5 überprüfen es ohne Duplikat.',new:'Keines davon · Neuer Spieler',empty:'Keine Treffer. Bestätige, dass du neu bist.',check:'Spieler prüfen',pending:'Anfrage zur R4/R5-Prüfung gesendet.',identity_review:'Ähnlicher Name: R4/R5-Prüfung nötig.',error:'Identität nicht prüfbar. Kein Duplikat erstellt.'}
};
function identityText(){return identityCopy[lang]||identityCopy.it}
function resetJoinIdentity(){identityPreview=null;identityRequest++;const panel=$('join-identity-choice');if(panel){panel.replaceChildren();panel.classList.add('hidden')}}
async function inspectJoinIdentity(code,name){
 const token=++identityRequest;
 const {data,error}=await sb.rpc('acc_preview_join_identity',{p_invite_code:code,p_game_player_name:name});
 if(token!==identityRequest||code!==$('invite-code').value.trim().toUpperCase()||name!==normalisePlayerName($('join-player-name').value))return false;
 if(error||data?.invalid||!Array.isArray(data?.matches)){console.warn('ACC identity preview failed',error);setMsg('join-msg',identityText().error,true);return false;}
 identityPreview={code,name,matches:data.matches};
 const panel=$('join-identity-choice');panel.replaceChildren();panel.classList.remove('hidden');
 const title=document.createElement('strong');title.textContent=identityText().title;panel.append(title);
 const help=document.createElement('p');help.className='muted small';help.textContent=data.matches.length?identityText().hint:identityText().empty;panel.append(help);
 const values=[...data.matches.map(m=>({value:String(m.id),label:String(m.name)})),{value:'new',label:identityText().new}];
 for(const option of values){const label=document.createElement('label');label.className='join-identity-option';const radio=document.createElement('input');radio.type='radio';radio.name='join-identity-id';radio.value=option.value;label.append(radio,document.createTextNode(option.label));panel.append(label);}
 panel.querySelector('input')?.focus();
 return true;
}
async function joinAlliance(e){
 e.preventDefault();
 const code=$('invite-code').value.trim().toUpperCase();
 const playerName=normalisePlayerName($('join-player-name').value);
 if(!code){setMsg('join-msg',t('invite-code-required'),true);return;}
 if(!isValidPlayerName(playerName)){setMsg('join-msg',t('player-name-required'),true);return;}
 const form=$('join-form'),b=form?.querySelector('button[type="submit"]')||form?.querySelector('button.primary');
 if(b)b.disabled=true;
 setMsg('join-msg','');
 try{
  if(!identityPreview||identityPreview.code!==code||identityPreview.name!==playerName){
   resetJoinIdentity();
   if(await inspectJoinIdentity(code,playerName))setMsg('join-msg',identityText().check);
   return;
  }
  const selected=document.querySelector('input[name="join-identity-id"]:checked');
  if(!selected){setMsg('join-msg',identityText().check,true);return;}
  const existing=identityPreview.matches.find(m=>String(m.id)===selected.value);
  if(selected.value!=='new'&&!existing){resetJoinIdentity();setMsg('join-msg',identityText().error,true);return;}
  const destination=await previewDestination(code);
  if(destination?.invalid){resetJoinIdentity();setMsg('join-msg',t('bad-join'),true);return;}
  if(destination?.alliance_name&&destination?.server_number){const tx=inviteDisplayMessages[lang]||inviteDisplayMessages.it;if(!window.confirm(tx.confirm(destination.alliance_name,destination.server_number)))return;}
  const {data,error}=await sb.rpc('acc_join_alliance_identity_checked',{
   p_invite_code:code,p_game_player_name:playerName,
   p_existing_roster_id:existing?.id||null,p_create_new:selected.value==='new'
  });
  if(error){console.error('Join identity request failed',error);setMsg('join-msg',localizedDbError(error,'bad-join'),true);return;}
  if(data?.status==='pending'){
   const msg=data?.reason==='identity_review'?identityText().identity_review:identityText().pending;
   setMsg('join-msg',msg);resetJoinIdentity();return;
  }
  if(!data?.alliance_id||!data?.role){setMsg('join-msg',t('bad-join'),true);return;}
  await enterAlliance(data.alliance_id,data.role,'R1',data.game_player_name);
  $('invite-code').value='';$('join-player-name').value='';resetJoinIdentity();setMsg('join-msg','');alert(t('joined'));
 }catch(err){console.error('ACC join identity check failed',err);setMsg('join-msg',localizedDbError(err,'operation-error'),true);}
 finally{if(b)b.disabled=false;}
}
const canManageInvites=()=>((role==="owner"&&memberRank==="R5")||(role==="manager"&&memberRank==="R4"));
let inviteBusy=false,inviteRequest=0;
function inviteControls(){
  $("invite-page").classList.toggle("hidden",!canManageInvites());
  for(const id of ["rotate-invite","copy-invite","share-invite"]){$(id).classList.toggle("hidden",!canManageInvites());$(id).disabled=inviteBusy||(id!=="rotate-invite"&&!inviteCode)}
}
async function refreshInvite(rotate=false){
  if(inviteBusy||!alliance?.id)return;
  const id=alliance.id,request=++inviteRequest;
  inviteBusy=true;inviteCode=null;$("invite-display").textContent="—";inviteControls();setMsg("invite-msg","");
  try{
    const memberships=await getMemberships();
    if(id!==alliance?.id||request!==inviteRequest)return;
    const own=memberships.find(m=>m.alliance_id===id);
    role=own?.role||null;memberRank=own?.rank||"R1";updateUserLabel();window.ACCRefreshDSAccess?.();accSyncCalendarAccess();
    if(!canManageInvites())throw new Error("Forbidden");
    const {data,error}=await sb.rpc(rotate?"rotate_alliance_invite":"acc_get_active_alliance_invite",{p_alliance_id:id});
    if(id!==alliance?.id||request!==inviteRequest)return;
    if(error)throw error;
    inviteCode=data?.invite_code||null;$("invite-display").textContent=inviteCode||"—";
    if(!inviteCode)setMsg("invite-msg",t("invite-generate-first"));
  }catch(err){if(id===alliance?.id&&request===inviteRequest)setMsg("invite-msg",t("operation-error"),true)}
  finally{if(request===inviteRequest){inviteBusy=false;inviteControls()}}
}
async function copyInvite(share=false){
  if(!canManageInvites()||inviteBusy||!inviteCode)return;
  // Invoke browser sharing/clipboard in the click gesture (required by mobile browsers).
  try{if(share&&navigator.share)await navigator.share({title:"Alliance Command Center",text:inviteCode});
    else{await navigator.clipboard.writeText(inviteCode);setMsg("invite-msg",t("copied"))}
  }catch(err){if(err.name!=="AbortError")setMsg("invite-msg",t("invite-copy-manual"),true)}
}

async function refreshAccountEmail(){
  if(!sb||!user)return;
  const {data,error}=await sb.auth.getUser();
  if(error||!data?.user||data.user.id!==user.id)return;
  user=data.user;
  const field=$("account-email-current");if(field)field.value=user.email||"";
  const pending=$("account-email-pending");if(pending)pending.textContent=user.new_email?t("account-email-pending")+user.new_email:"";
}
// Keep the planner and its heavy helpers off the login and member routes.
const lineupAssets = [
  ["ds-lineups-engine.js?v=ds-rules-integrated-20261125-c", "ACCLineupEngine", "makeSingleTeam"],
  ["ds-rotation-history.js?v=ds-rules-integrated-20261125-c", "ACCDSRotationHistory", "derive"],
  ["ds-plan-image.js", "ACCBattlePlanImage", "draw"],
  ["ds-chat-presets.js", "ACCDSChatPresets", "open"],
  ["ds-lineups.js?v=ds-tactical-preserve-20261213", "ACCLineups", "init"]
];
const lineupAssetRequests=new Map();
let lineupReady=false,lineupOpenToken=0;
function loadLineupAsset([src,api,method]){
 if(typeof window[api]?.[method]==="function")return Promise.resolve(true);
 if(lineupAssetRequests.has(src))return lineupAssetRequests.get(src);
 const request=new Promise(resolve=>{
  const script=document.createElement("script");let timer,done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(!ok)script.remove();resolve(ok);};
  script.src=src;script.async=true;script.onload=()=>finish(typeof window[api]?.[method]==="function");script.onerror=()=>finish(false);
  timer=setTimeout(()=>finish(false),8000);document.head.append(script);
 });
 lineupAssetRequests.set(src,request);
 void request.then(ok=>{if(!ok)lineupAssetRequests.delete(src);});
 return request;
}
const lineupStatus={
 it:["Caricamento Formazioni e Laboratorio…","Formazioni e Laboratorio non disponibili. Le altre sezioni DS restano utilizzabili.","Riprova"],
 en:["Loading Lineups and Lab…","Lineups and Lab could not load. Other DS sections still work.","Retry"],
 fr:["Chargement des formations et de l’atelier…","Impossible de charger l’atelier. Les autres sections DS restent disponibles.","Réessayer"],
 es:["Cargando Formaciones y Laboratorio…","No se pudo cargar el Laboratorio. Las demás secciones DS siguen disponibles.","Reintentar"],
 de:["Aufstellungen und Labor werden geladen…","Das Labor konnte nicht geladen werden. Die anderen DS-Bereiche bleiben verfügbar.","Erneut versuchen"]
};
async function openDSLineups(){
 const area=$("ds-workshop-group"),status=$("ds-workshop-load"),aid=alliance?.id,uid=user?.id;
 const stillOpen=()=>Boolean(aid&&uid&&aid===alliance?.id&&uid===user?.id&&sb&&currentPage==="ds"&&["R4","R5"].includes(memberRank)&&area&&!area.classList.contains("hidden"));
 if(!status||!stillOpen())return;
 if(lineupReady){status.hidden=true;window.ACCLineups.open();return;}
 const token=++lineupOpenToken;const words=lineupStatus[lang]||lineupStatus.it;
 status.hidden=false;status.textContent=words[0];
 try{
  const result=await Promise.all(lineupAssets.map(loadLineupAsset));
  if(token!==lineupOpenToken||!stillOpen())return;
  if(!result.every(Boolean))throw Error("Lineup assets unavailable");
  window.ACCLineups.init({context:()=>({allianceId:alliance?.id,role,rank:memberRank,userId:user?.id,lang}),client:()=>sb});
  lineupReady=true;status.hidden=true;
 }catch(error){
  if(token!==lineupOpenToken||!stillOpen())return;
  console.warn("ACC DS lineup loader",error?.message);
  status.textContent=words[1];const retry=document.createElement("button");retry.type="button";retry.className="secondary";retry.textContent=words[2];retry.onclick=()=>void openDSLineups();status.append(" ",retry);
 }
}
window.ACCOpenDSLineups=openDSLineups;

function bind(){
try{window.ACCPush?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,userId:user?.id,lang}),client:()=>sb});}catch(err){console.warn("ACC Push init",err)}
window.ACCPreviewReadContext=()=>({client:sb,allianceId:alliance?.id,userId:user?.id,rank:memberRank});
window.ACC_BOOT_WARNINGS=window.ACC_BOOT_WARNINGS||[];
try{window.ACCTrains?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,userId:user?.id,lang}),client:()=>sb});}catch(error){console.error('ACC trains initialization',error);window.ACC_BOOT_WARNINGS.push('Treni: '+String(error?.message||error));}

try{window.ACCRoster?.init({context:()=>({allianceId:alliance?.id,rank:memberRank,role,userId:user?.id}),client:()=>sb,refreshAccounts:()=>loadMembers()});}catch(error){console.error("ACC module init Rosa",error);window.ACC_BOOT_WARNINGS.push("Rosa: "+String(error?.name||"Error"));}
try{
window.ACCDS?.init({context:()=>({allianceId:alliance?.id,serverNumber:alliance?.server_number,rank:memberRank,role,userId:user?.id,lang,timeZone:window.ACCTimezones?.metadata(user).timeZone}),client:()=>sb});}catch(error){console.error("ACC module init DS",error);window.ACC_BOOT_WARNINGS.push("DS: "+String(error?.name||"Error"));}
window.addEventListener("focus",()=>{if(currentPage==="invite"&&alliance&&canManageInvites())refreshInvite()});
initLanguageControls();setupEmblem();$("alliance-rename-form").onsubmit=saveAllianceName;$("leave-alliance").onclick=leaveCurrentAlliance;
if(window.ACCTheme){window.ACCTheme.init();const themeSelect=$("theme-app");if(themeSelect){themeSelect.value=window.ACCTheme.get();themeSelect.onchange=()=>window.ACCTheme.set(themeSelect.value)}}
$("lang").onchange=e=>setLang(e.target.value);$("lang-app").onchange=e=>setLang(e.target.value);
if(window.ACCTimezones){const tz=window.ACCTimezones;tz.populate('new-country','new-timezone');tz.populate('account-country','account-timezone');
 $('save-timezone').onclick=async()=>{const country=$('account-country').value,zone=$('account-timezone').value,msg=$('timezone-msg');if(!tz.valid(zone)){msg.textContent=t('timezoneInvalid');return}const btn=$('save-timezone');btn.disabled=true;try{const response=await sb.auth.updateUser({data:{acc_country:country,acc_time_zone:zone}});if(response.error)throw response.error;user=response.data.user;msg.textContent=t('timezoneSaved');accRefreshArmsRace();accRefreshAllianceVS();window.ACCDS?.translate?.();if(currentPage==='registrations')window.ACCDS?.open?.()}catch(e){msg.textContent=t('timezoneFailed')}finally{btn.disabled=false}};
}
$("account-email-form").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget, input=$("account-email-new"), confirmEmail=$("account-email-confirm"), button=$("account-email-save");
  if(button.disabled)return;
  const address=input.value.trim().toLowerCase(), confirmation=confirmEmail.value.trim().toLowerCase();
  const notify=(key,isError=true)=>setMsg("account-email-msg",t(key),isError);
  if(!input.checkValidity()||!address||address.length>254){notify("account-email-invalid");return}
  if(address!==confirmation){notify("account-email-mismatch");return}
  button.disabled=true;
  try{
    const {data:verified,error:verifyError}=await sb.auth.getUser();
    if(verifyError||!verified?.user||verified.user.id!==user?.id){notify("account-email-auth-error");return}
    if(address===(verified.user.email||"").toLowerCase()){notify("account-email-same");return}
    // Authenticated email change. Supabase owns the confirmation process.
    // Do not mark the new address as active until Auth actually confirms it.
    const redirect=signupConfirmationRedirect();
    const options=redirect?{emailRedirectTo:redirect}:undefined;
    const {error}=await sb.auth.updateUser({email:address},options?{emailRedirectTo:redirect}:undefined);
    if(error){console.warn("ACC email change rejected",error.code||error.status||"auth_error");notify("account-email-error");return}
    form.reset();notify("account-email-success",false);
    await refreshAccountEmail();
  }catch(error){console.error("ACC email change failed",error?.code||error?.name||"error");notify("account-email-error")}
  finally{button.disabled=false}
};
$("account-password-form").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget, current=$("account-current-password"), next=$("account-new-password"), confirmNew=$("account-confirm-password"), button=$("account-password-save");
  if(button.disabled)return;
  const oldPassword=current.value, newPassword=next.value;
  const notify=(key,isError=true)=>setMsg("account-password-msg",t(key),isError);
  if(newPassword.length<8){notify("account-password-short");return}
  if(newPassword!==confirmNew.value){notify("account-password-mismatch");return}
  if(newPassword===oldPassword){notify("account-password-same");return}
  button.disabled=true;
  try{
    if(!user){notify("account-password-auth-error");return}
    const {error}=await sb.auth.updateUser({password:newPassword,current_password:oldPassword});
    if(error){console.warn("ACC password update rejected",error.code||error.status||"auth_error");notify(/invalid_credentials|invalid_grant|reauth|same_password|current_password/i.test(String(error.code||error.message||""))?"account-password-auth-error":"account-password-error");return}
    form.reset();notify("account-password-success",false);
  }catch(error){console.error("ACC password update failed",error?.code||error?.name||"error");notify("account-password-error")}
  finally{button.disabled=false}
};
$("show-login").onclick=()=>authTab("login");$("show-register").onclick=()=>authTab("register");
$("login-form").onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector("button");if(button.disabled)return;button.disabled=true;try{const {data,error}=await sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error){setMsg("auth-msg",t("auth-error"),true);return}try{await afterAuth(data.user);$("email").value="";$("password").value=""}catch(err){setMsg("auth-msg",t("operation-error"),true)}}catch(err){setMsg("auth-msg",t("operation-error"),true)}finally{button.disabled=false}};
$("register-form").onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector("button");if(button.disabled)return;button.disabled=true;try{const confirmationRedirect=signupConfirmationRedirect();if(!confirmationRedirect){setMsg("auth-msg",t("signup-redirect-required"),true);return}const {data,error}=await sb.auth.signUp({email:$("new-email").value.trim(),password:$("new-password").value,options:{emailRedirectTo:confirmationRedirect,data:{acc_country:$("new-country").value,acc_time_zone:$("new-timezone").value}}});if(error){setMsg("auth-msg",t("auth-error"),true);return}if(data.session){try{await afterAuth(data.user)}catch(err){setMsg("auth-msg",t("operation-error"),true)}}else setMsg("auth-msg",t("signup-sent"))}catch(err){setMsg("auth-msg",t("operation-error"),true)}finally{button.disabled=false}};
$("forgot-password").onclick=async()=>{
  const redirectTo=signupConfirmationRedirect();if(!redirectTo){setMsg("auth-msg",t("signup-redirect-required"),true);return}
  if(!$("email").reportValidity())return;
  const b=$("forgot-password");b.disabled=true;
  try{const {error}=await sb.auth.resetPasswordForEmail($("email").value.trim(),{redirectTo});if(error)throw error;setMsg("auth-msg",t("recovery-sent"))}catch{setMsg("auth-msg",t("operation-error"),true)}finally{b.disabled=false}
};
$("recovery-form").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;try{const {error}=await sb.auth.updateUser({password:$("recovery-password").value});if(error)throw error;$("recovery-password").value="";await sb.auth.signOut();authTab("login");setMsg("auth-msg",t("password-saved"))}catch{setMsg("auth-msg",t("operation-error"),true)}finally{b.disabled=false}};
let inviteDebounce=null;
$("invite-code").addEventListener('input',()=>{
  clearTimeout(inviteDebounce);
  const code=$("invite-code").value.trim().toUpperCase();
  inviteDebounce=setTimeout(()=>previewDestination(code).catch(console.warn),350);
});
$("make-choice").onclick=()=>choosePanel("make");$("join-choice").onclick=()=>choosePanel("join");document.querySelectorAll("[data-back]").forEach(b=>b.onclick=showOnboard);$("make-form").onsubmit=makeAlliance;$("join-form").onsubmit=joinAlliance;$("invite-code").addEventListener("input",resetJoinIdentity);$("join-player-name").addEventListener("input",resetJoinIdentity);
$("logout").onclick=async()=>{try{const {error}=await sb.auth.signOut();if(error)throw error;accClearNavigation();inviteCode=null;inviteRequest++;inviteBusy=false;user=null;alliance=null;role=null;memberRank="R1";membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCTrains?.reset();window.ACCDS?.reset();window.ACCLineups?.reset();currentPlayerName="";$("email").value="";$("password").value="";$("new-email").value="";$("new-password").value="";$("invite-code").value="";$("join-player-name").value="";$("make-player-name").value="";$("alliance-cards").replaceChildren();returnToApp=false;showOnly("auth");authTab("login")}catch(err){setMsg("auth-msg",t("operation-error"),true)}};
$("switch-alliance").onclick=async()=>{
  try{
    returnToApp=true;const list=await getMemberships();showOnboard();await renderAllianceChoices(list);
  }catch(err){setMsg("auth-msg",localizedDbError(err,"operation-error"),true)}
};
document.querySelectorAll(".nav[data-page]").forEach(b=>b.onclick=()=>showPage(b.dataset.page));$("alliance-chip").onclick=()=>$("switch-alliance").click();document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showPage(b.dataset.go));$("invite-page").onclick=()=>{if(!canManageInvites())return;showPage("invite");refreshInvite()};
$("rotate-invite").onclick=async()=>{if(!canManageInvites()||inviteBusy)return;if(!confirm(t("rotate-confirm")))return;await refreshInvite(true)};
$("copy-invite").onclick=()=>copyInvite();$("share-invite").onclick=()=>copyInvite(true);
$("open-menu").onclick=()=>accSetSidebarOpen(!$("sidebar").classList.contains("open"));$("close-menu").onclick=accCloseSidebar;$("sidebar-backdrop").onclick=accCloseSidebar;document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("sidebar")?.classList.contains("open"))accCloseSidebar()});$("back-page").onclick=accGoBack;$("back-to-app").onclick=()=>{returnToApp=false;showOnly("app");showPage("home")};
}
function showRecovery(){
  showOnly("auth");$("login-form").classList.add("hidden");$("register-form").classList.add("hidden");$("forgot-password").classList.add("hidden");$("recovery-form").classList.remove("hidden");setMsg("auth-msg","");
}
async function boot(){
  // Mantieni le schermate di accesso nascoste finché la sessione non è stata verificata.
  showOnly("loading");
  try{const saved=localStorage.getItem("acc_demo_language");if(dict[saved])lang=saved}catch{}
  try{bind();applyLang()}catch(error){console.error("ACC init failed",error);const loc=String(error?.stack||"").match(/app\.js:(\d+):(\d+)/);$("warning").classList.remove("hidden");$("warning").textContent=t("startup-error")+String(error?.name||"UnknownError")+(loc?" · app.js:"+loc[1]:"")+" · "+String(error?.message||"").slice(0,110);return}
  if(window.ACC_BOOT_WARNINGS?.length){console.warn("ACC optional modules",window.ACC_BOOT_WARNINGS);const note=$("warning");note.classList.remove("hidden");note.textContent=t("bootWarning")+window.ACC_BOOT_WARNINGS.join(", ");}
  if(!missing&&!window.supabase?.createClient&&window.ACCAuthLibrary)await window.ACCAuthLibrary;
  if(missing||!window.supabase?.createClient){$("warning").classList.remove("hidden");$("warning").textContent=t(missing?"config-warning":"supabase-warning");return}
  const callback=new URLSearchParams(location.hash.slice(1));
  let recovering=callback.get("type")==="recovery";
  const callbackError=callback.has("error")||callback.has("error_code");
  // PWA/Android: persist tokens between app launches and refresh after resuming.
  sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}
  });
  let verifiedSignOut=false;
  let restoreInProgress=false;
  let restored=false;
  let recoveryShown=false;
  const loadingStrings={it:"Caricamento ACC…",en:"Loading ACC…",fr:"Chargement ACC…",es:"Cargando ACC…",de:"ACC wird geladen…"};
  const recoveryStrings={
    it:["Impossibile ripristinare la sessione per ora. Controlla la connessione e riprova: non sei stato disconnesso.","Riprova","Accedi con un altro account"],
    en:["Unable to restore your session right now. Check your connection and retry: you have not been logged out.","Retry","Sign in with another account"],
    fr:["Impossible de restaurer la session pour l'instant. Vérifiez la connexion et réessayez : vous n'avez pas été déconnecté.","Réessayer","Se connecter avec un autre compte"],
    es:["No es posible recuperar la sesión por ahora. Comprueba la conexión y vuelve a intentarlo: no se ha cerrado tu sesión.","Reintentar","Entrar con otra cuenta"],
    de:["Die Sitzung kann gerade nicht wiederhergestellt werden. Prüfe die Verbindung und versuche es erneut. Du wurdest nicht abgemeldet.","Erneut versuchen","Mit anderem Konto anmelden"]
  };
  function showRecoveryRetry(err){
    console.warn("ACC session restore temporarily unavailable",err?.code||err?.name||"unknown");
    recoveryShown=true;
    showOnly("loading");
    const status=$("acc-boot-status");
    status.replaceChildren();
    const [message,retryLabel,otherLabel]=recoveryStrings[lang]||recoveryStrings.it;
    const note=document.createElement("p");note.textContent=message;
    const retry=document.createElement("button");retry.type="button";retry.textContent=retryLabel;
    retry.addEventListener("click",()=>{void restoreSession()});
    const other=document.createElement("button");other.type="button";other.textContent=otherLabel;
    other.addEventListener("click",()=>{recoveryShown=false;showOnly("auth");authTab("login")});
    status.append(note,retry,other);
  }
  async function restoreSession(){
    if(restoreInProgress||restored||verifiedSignOut)return;
    restoreInProgress=true;
    recoveryShown=false;
    showOnly("loading");
    const status=$("acc-boot-status");status.textContent=loadingStrings[lang]||loadingStrings.it;
    try{
      // getSession initializes the SDK and refreshes expired tokens; do not start
      // overlapping getSession calls using Promise.race timeouts.
      const response=await sb.auth.getSession();
      if(response.error)throw response.error;
      if(callbackError){showOnly("auth");authTab("login");setMsg("auth-msg",t("auth-error"),true);return}
      if(response.data?.session?.user){
        if(recovering){showRecovery();restored=true;return}
        await afterAuth(response.data.session.user,{restoreView:true});
        restored=true;
      }else{
        // A confirmed empty session is distinct from a transient network error.
        showOnly("auth");authTab("login");
      }
    }catch(err){showRecoveryRetry(err)}
    finally{restoreInProgress=false}
  }
  // Do not call async Supabase methods from this callback: it can run under
  // the auth client's initialization lock.
  sb.auth.onAuthStateChange(event=>{
    if(event==="SIGNED_OUT"){
      verifiedSignOut=true;
      accClearNavigation();
      inviteCode=null;inviteRequest++;inviteBusy=false;user=null;alliance=null;role=null;memberRank="R1";currentPlayerName="";
      membersRequest++;membersCache=[];window.ACCRoster?.reset();window.ACCTrains?.reset();
      window.ACCDS?.reset();window.ACCLineups?.reset();window.ACCDSHistoryView?.clear?.();returnToApp=false;
      recovering=false;recoveryShown=false;showOnly("auth");authTab("login");
    }
    if(event==="PASSWORD_RECOVERY"){recovering=true;setTimeout(showRecovery,0)}
  });
  window.addEventListener("online",()=>{if(recoveryShown)void restoreSession()});
  void restoreSession();
}

// ACC v6.08: two-line localized art banner titles.
const accBannerTranslations={
 it:["Ogni evento.","Al momento giusto.","Ogni risultato.","Conta davvero."],
 en:["Every event.","Right on time.","Every result.","Counts."],
 fr:["Chaque événement.","Au bon moment.","Chaque résultat.","Compte vraiment."],
 es:["Cada evento.","En el momento justo.","Cada resultado.","Cuenta de verdad."],
 de:["Jedes Ereignis.","Zur richtigen Zeit.","Jedes Ergebnis.","Zählt wirklich."]
};
for(const [lang,values] of Object.entries(accBannerTranslations)){
  if(dict[lang])Object.assign(dict[lang],{
    "calendar-hero-title-1":values[0],"calendar-hero-title-2":values[1],
    "rankings-hero-title-1":values[2],"rankings-hero-title-2":values[3]
  });
}
document.addEventListener("DOMContentLoaded",()=>{const obs=new MutationObserver(records=>records.forEach(r=>{if(r.type==="characterData"&&/\\n|\/n/.test(r.target.nodeValue))r.target.nodeValue=r.target.nodeValue.replace(/(?:\\\\)+n|\\n|\\r?\\n|\\\/n|\/n/g," ")}));obs.observe(document.body,{subtree:true,childList:true,characterData:true});boot()});
// ACC v6.26 — sources and read-only synchronization preview.
const accLastWarStrings={
 it:{title:"LastWar.Tools · Diagnostica e anteprima",explain:"Solo lettura. I dati ACC non vengono modificati.",status:"Verifica chiave API",health:"Stato servizio e coda",rankings:"Cerca alleanze del server",idlabel:"ID alleanza Last War (32 caratteri)",members:"Anteprima e confronto membri",loading:"Richiesta in corso…",ready:"Chiave API verificata presso LastWar.Tools.",missing:"Inserisci l'ID Last War dell'alleanza: 32 caratteri esadecimali.",failed:"Impossibile completare la richiesta.",unavailable:"LastWar.Tools non riesce a comunicare con il gioco. La chiave può essere valida: riprova quando le connessioni condivise saranno disponibili.",matches:"Risultati trovati:",copy:"Usa questo ID",empty:"Nessuna alleanza visibile con questo filtro."},
 en:{title:"LastWar.Tools · Diagnostics and preview",explain:"Read only. ACC data is never changed.",status:"Verify API key",health:"Service and queue status",rankings:"Find server alliances",idlabel:"Last War alliance ID (32 characters)",members:"Preview and compare members",loading:"Requesting…",ready:"API key validated by LastWar.Tools.",missing:"Enter the 32-character hexadecimal Last War alliance ID.",failed:"Unable to complete request.",unavailable:"LastWar.Tools cannot communicate with the game. Your API key may still be valid; retry when shared connections recover.",matches:"Results:",copy:"Use this ID",empty:"No matching alliances found."},
 fr:{title:"LastWar.Tools · Diagnostic et aperçu",explain:"Lecture seule. Les données ACC restent inchangées.",status:"Vérifier la clé API",health:"État du service et de la file",rankings:"Chercher les alliances",idlabel:"ID alliance Last War (32 caractères)",members:"Aperçu et comparaison",loading:"Requête en cours…",ready:"Clé API validée.",missing:"Saisissez l'ID hexadécimal à 32 caractères.",failed:"Impossible de terminer la requête.",unavailable:"La connexion au jeu échoue côté LastWar.Tools. Réessayez plus tard.",matches:"Résultats :",copy:"Utiliser cet ID",empty:"Aucune alliance correspondante."},
 es:{title:"LastWar.Tools · Diagnóstico y vista previa",explain:"Solo lectura. Los datos ACC no cambian.",status:"Validar clave API",health:"Estado del servicio y cola",rankings:"Buscar alianzas",idlabel:"ID de alianza Last War (32 caracteres)",members:"Vista previa y comparación",loading:"Consultando…",ready:"Clave API validada.",missing:"Introduce un ID hexadecimal de 32 caracteres.",failed:"No se pudo completar la solicitud.",unavailable:"LastWar.Tools no puede conectar con el juego. Inténtalo después.",matches:"Resultados:",copy:"Usar este ID",empty:"No se encontraron alianzas."},
 de:{title:"LastWar.Tools · Diagnose und Vorschau",explain:"Nur lesen. ACC-Daten bleiben unverändert.",status:"API-Schlüssel prüfen",health:"Dienst- und Warteschlangenstatus",rankings:"Serverallianzen suchen",idlabel:"Last-War-Allianz-ID (32 Zeichen)",members:"Mitglieder vergleichen",loading:"Anfrage läuft…",ready:"API-Schlüssel verifiziert.",missing:"32-stellige hexadezimale Allianz-ID eingeben.",failed:"Anfrage fehlgeschlagen.",unavailable:"LastWar.Tools kann das Spiel nicht erreichen. Bitte später erneut versuchen.",matches:"Ergebnisse:",copy:"Diese ID verwenden",empty:"Keine passenden Allianzen."}
};
function accLWText(key){return (accLastWarStrings[lang]||accLastWarStrings.en)[key]||key}
// ACC v6.26 — unified synchronization panel labels; original import workflow stays authoritative.
const accSyncLabels={
 it:{title:"Sincronizzazione membri",explain:"Un solo elenco membri, più fonti dati. Nessuna modifica automatica.",idle:"In attesa",apiSource:"LastWar.Tools",apiHelp:"Confronto online quando il servizio è disponibile.",excelSource:"File Excel",excelHelp:"Importazione ACC con anteprima e conferma.",import:"Importa Excel",members:"Confronta online",previewTitle:"Anteprima differenze",matched:"Corrispondenze",new:"Nuovi da verificare",changed:"Ranghi diversi",review:"Solo in ACC",previewNote:"Assente dalla risposta non significa uscito dall’alleanza. Nessuna modifica applicata.",technical:"Connessione e strumenti avanzati",filter:"Filtra per nome o tag",sourceOffline:"Fonte online non disponibile",sourceReady:"Fonte online disponibile",previewUnavailable:"La risposta API non contiene ancora un elenco membri verificabile.",reviewLabel:"Solo in ACC (da verificare)",conflictLabel:"UID in conflitto",nicknameLabel:"Nickname cambiati (UID)",rankLabel:"Ranghi differenti",newLabel:"Potenziali nuovi"},
 en:{title:"Member synchronization",explain:"One member list, multiple sources. No automatic changes.",idle:"Waiting",apiSource:"LastWar.Tools",apiHelp:"Online comparison when available.",excelSource:"Excel file",excelHelp:"Existing ACC preview and confirmation flow.",import:"Import Excel",members:"Compare online",previewTitle:"Difference preview",matched:"Matches",new:"Review new",changed:"Rank differences",review:"ACC only",previewNote:"Missing from response does not mean a player left. No changes made.",technical:"Connection and advanced tools",filter:"Filter by name or tag",sourceOffline:"Online source unavailable",sourceReady:"Online source available",previewUnavailable:"The API response has no verified member list yet.",reviewLabel:"ACC only (review)",conflictLabel:"Conflicting UID",nicknameLabel:"Nickname changed (UID)",rankLabel:"Rank differences",newLabel:"Potentially new"},
 fr:{title:"Synchronisation des membres",explain:"Une liste, plusieurs sources. Aucune modification automatique.",idle:"En attente",apiSource:"LastWar.Tools",apiHelp:"Comparaison en ligne si disponible.",excelSource:"Fichier Excel",excelHelp:"Import ACC avec aperçu et validation.",import:"Importer Excel",members:"Comparer en ligne",previewTitle:"Aperçu des différences",matched:"Correspondances",new:"Nouveaux à vérifier",changed:"Rangs différents",review:"ACC uniquement",previewNote:"Absence de la réponse ne signifie pas départ. Aucune modification.",technical:"Connexion et outils avancés",filter:"Filtrer par nom ou tag",sourceOffline:"Source indisponible",sourceReady:"Source disponible",previewUnavailable:"Aucune liste de membres vérifiable.",reviewLabel:"ACC uniquement",conflictLabel:"Conflits UID",nicknameLabel:"Pseudo modifié (UID)",rankLabel:"Rangs différents",newLabel:"Nouveaux potentiels"},
 es:{title:"Sincronización de miembros",explain:"Una lista, varias fuentes. Sin cambios automáticos.",idle:"En espera",apiSource:"LastWar.Tools",apiHelp:"Comparación en línea si está disponible.",excelSource:"Archivo Excel",excelHelp:"Importación ACC con vista previa y confirmación.",import:"Importar Excel",members:"Comparar en línea",previewTitle:"Vista previa",matched:"Coincidencias",new:"Nuevos por revisar",changed:"Rangos diferentes",review:"Solo en ACC",previewNote:"Ausente no significa que haya salido. Sin cambios.",technical:"Conexión y herramientas avanzadas",filter:"Filtrar por nombre o etiqueta",sourceOffline:"Fuente no disponible",sourceReady:"Fuente disponible",previewUnavailable:"Sin lista de miembros verificable.",reviewLabel:"Solo ACC",conflictLabel:"UID en conflicto",nicknameLabel:"Apodos cambiados (UID)",rankLabel:"Rangos distintos",newLabel:"Posibles nuevos"},
 de:{title:"Mitglieder synchronisieren",explain:"Eine Liste, mehrere Quellen. Keine automatischen Änderungen.",idle:"Warten",apiSource:"LastWar.Tools",apiHelp:"Online-Abgleich, sofern verfügbar.",excelSource:"Excel-Datei",excelHelp:"ACC-Import mit Vorschau und Bestätigung.",import:"Excel importieren",members:"Online vergleichen",previewTitle:"Unterschiede",matched:"Übereinstimmungen",new:"Neue prüfen",changed:"Rangunterschiede",review:"Nur in ACC",previewNote:"Fehlende Antwort bedeutet keinen Austritt. Keine Änderungen.",technical:"Verbindung und weitere Werkzeuge",filter:"Nach Name oder Tag filtern",sourceOffline:"Online-Quelle nicht verfügbar",sourceReady:"Online-Quelle verfügbar",previewUnavailable:"Keine überprüfbare Mitgliederliste.",reviewLabel:"Nur in ACC",conflictLabel:"UID-Konflikte",nicknameLabel:"Geänderte Namen (UID)",rankLabel:"Rangunterschiede",newLabel:"Mögliche Neuzugänge"}
};
function accSyncT(k){return (accSyncLabels[lang]||accSyncLabels.en)[k]||accLWText(k)}
function accSyncState(online){const el=$("acc-sync-state");if(!el)return;el.textContent=online===true?accSyncT("sourceReady"):online===false?accSyncT("sourceOffline"):accSyncT("idle");el.dataset.status=online===true?"ready":online===false?"offline":"idle"}
function accSyncPreview(comp){const area=$("acc-sync-preview"),list=$("acc-sync-preview-list");if(!area||!list)return;
 area.classList.add("hidden");list.replaceChildren();if(!comp||typeof comp!=="object")return;
 const fields=[["acc-sync-match",comp.matching_names],["acc-sync-new",comp.new_in_game_not_in_acc?.length],["acc-sync-rank",comp.rank_differences?.length],["acc-sync-review",comp.only_in_acc?.length]];
 for(const [id,n] of fields)$(id).textContent=Number.isFinite(n)?String(n):"—";
 const blocks=[["newLabel",comp.new_in_game_not_in_acc, x=>String(x?.name||"")],["rankLabel",comp.rank_differences,x=>String(x?.name||"")+" · "+String(x?.acc_rank||"?")+" → "+String(x?.game_rank||"?")],["reviewLabel",comp.only_in_acc,x=>String(x||"")],["nicknameLabel",comp.nickname_changes,x=>String(x?.acc_name||"?")+" → "+String(x?.external_name||"?")+" · UID "+String(x?.uid||"?")],["conflictLabel",comp.uid_conflicts,x=>String(x?.external_name||"?")+" · UID "+String(x?.uid||"?")+" · "+String(x?.acc_name||x?.uid_acc_name||"?")]];
 for(const [name,rows,describe] of blocks){if(!Array.isArray(rows)||!rows.length)continue;const group=document.createElement("details");group.className="acc-sync-diff-group";const sum=document.createElement("summary");sum.textContent=accSyncT(name)+" ("+rows.length+")";group.append(sum);const ul=document.createElement("ul");for(const item of rows.slice(0,100)){const li=document.createElement("li");li.textContent=describe(item);ul.append(li)}group.append(ul);list.append(group)}
 area.classList.remove("hidden");
}
function accLWRefresh(){
 const panel=$("acc-lastwar-panel");if(!panel)return;
 const active=Boolean(alliance?.id)&&["R4","R5"].includes(String(memberRank).toUpperCase());
 panel.classList.toggle("hidden",!active);panel.hidden=!active;
 panel.querySelectorAll("[data-lastwar-t]").forEach(el=>{el.textContent=accSyncT(el.dataset.lastwarT)});if(!panel.classList.contains("hidden"))accSyncState(panel.dataset.sourceStatus==="ready"?true:panel.dataset.sourceStatus==="offline"?false:null);
}
const accLWString=(x)=>typeof x==="string"?x:JSON.stringify(x??"",null,2);
function accLWDescribeError(data,error){
 const details=data?.detail?.detail||data?.detail||data?.error||error?.message;
 if(data?.reason==="game_auth_failure"||/login response too short|authentication may have failed/i.test(accLWString(details)))return accLWText("unavailable");
 if(data?.reason==="rate_limit"||data?.upstream_status===429)return "LastWar.Tools: API rate limit (429). Riprova più tardi.";
 if(data?.upstream_status===401||data?.upstream_status===403)return "LastWar.Tools: chiave API rifiutata ("+data.upstream_status+").";
 if(data?.reason==="network_or_timeout")return "LastWar.Tools: " + accLWString(data.error);
 return accLWString(details)||accLWText("failed");
}
function accLWExtractAlliances(payload){
 const arr=Array.isArray(payload)?payload:Array.isArray(payload?.alliances)?payload.alliances:Array.isArray(payload?.rankings)?payload.rankings:Array.isArray(payload?.data)?payload.data:[];
 return arr.map(x=>({name:String(x?.name||x?.alliance_name||x?.allianceName||x?.abbreviation||x?.tag||""),tag:String(x?.tag||x?.abbreviation||x?.short_name||""),id:String(x?.alliance_id||x?.allianceId||x?.id||"")})).filter(x=>x.name||x.tag);
}
function accLWRenderAlliances(payload){
 const wrapper=$("acc-lastwar-results"),filter=$("acc-lastwar-filter"); if(!wrapper)return;
 const all=accLWExtractAlliances(payload);wrapper.replaceChildren();
 if(!all.length){wrapper.textContent=accLWText("empty");return;}
 const display=()=>{
  wrapper.replaceChildren();const query=(filter?.value||"").toLocaleLowerCase().trim();
  const selected=all.filter(a=>(a.name+" "+a.tag).toLocaleLowerCase().includes(query)).slice(0,60);
  for(const a of selected){const line=document.createElement("div");line.style.cssText="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border,rgba(128,128,128,.25));";
    const info=document.createElement("span");info.textContent=(a.tag?"["+a.tag+"] ":"")+a.name;line.append(info);
    if(/^[a-fA-F0-9]{32}$/.test(a.id)){const btn=document.createElement("button");btn.type="button";btn.className="secondary";btn.textContent=accLWText("copy");btn.addEventListener("click",()=>{$("acc-lastwar-id").value=a.id.toLowerCase();$("acc-lastwar-msg").textContent=a.name+" · "+a.id});line.append(btn)}
    wrapper.append(line);
  }
  if(!selected.length)wrapper.textContent=accLWText("empty");
 };
 if(filter)filter.oninput=display;display();
}
let accLWRequestActive=false;
async function accLWRun(action){
 if(accLWRequestActive)return;
 const panel=$("acc-lastwar-panel"),msg=$("acc-lastwar-msg"),output=$("acc-lastwar-output"),results=$("acc-lastwar-results");
 if(!panel||!alliance?.id||!["R4","R5"].includes(String(memberRank).toUpperCase()))return;
 const extId=$("acc-lastwar-id").value.trim().toLowerCase();
 if(action==="members"&&!/^[0-9a-f]{32}$/.test(extId)){const advanced=panel.querySelector(".acc-sync-advanced");if(advanced)advanced.open=true;msg.textContent=accLWText("missing");$("acc-lastwar-id")?.focus();return;}
 const requestAllianceId=alliance.id;
 accLWRequestActive=true;
 const buttons=panel.querySelectorAll("button");buttons.forEach(b=>b.disabled=true);
 msg.textContent=accLWText("loading");accSyncPreview(null);output.style.display="none";output.textContent="";if(results)results.replaceChildren();
 try{
   const {data,error}=await sb.functions.invoke("acc-lastwar-preview",{body:{action,alliance_id:alliance.id,...(action==="members"?{lastwar_alliance_id:extId}:{})}});
   let payload=data;
   if(error&&error.context?.json){try{payload=await error.context.json()}catch{}}
   if(requestAllianceId!==alliance?.id)return; // Ignore replies from the previous alliance.
   if(error||!payload?.ok){panel.dataset.sourceStatus="offline";accSyncState(false);msg.textContent=accLWDescribeError(payload,error);if(payload?.upstream_status)msg.textContent+=" (HTTP "+payload.upstream_status+")";return;}
   if(action==="status"){panel.dataset.sourceStatus="ready";accSyncState(true);msg.textContent=accLWText("ready");}
   else msg.textContent="LastWar.Tools · "+action+" · #"+(payload.server||alliance.server_number);
   if(action==="rankings")accLWRenderAlliances(payload.data);
   if(action==="members"){if(payload.comparison){accSyncPreview(payload.comparison);msg.textContent=accSyncT("previewTitle")+" · "+(payload.comparison.matching_names||0)+" "+accSyncT("matched").toLowerCase()}else msg.textContent=accSyncT("previewUnavailable");}
   if(action==="health"||action==="members"){
     // Read-only structured data; rendered as plain text (never HTML).
     output.textContent=JSON.stringify(action==="health"?payload.diagnostics:{external:payload.data,comparison:payload.comparison},null,2).slice(0,70000);
     output.style.display="block";
   }
 }catch(e){if(requestAllianceId===alliance?.id)msg.textContent=accLWDescribeError(null,e)}finally{accLWRequestActive=false;buttons.forEach(b=>b.disabled=false)}
}
// ACC v6.28 — stable UID assignment. This never changes the ACC roster primary key.
const accUidLabels={
 it:{heading:"UID Last War · Collegamento manuale",help:"Inserisci solo UID verificati. Lo storico DS e il collegamento ACC restano invariati.",player:"Giocatore ACC",uid:"UID numerico Last War",save:"Salva UID",saved:"UID salvato. Identità ACC invariata.",removed:"UID scollegato. Storico conservato.",invalid:"Inserisci un UID composto da 1 a 32 cifre.",confirm:"Confermi il collegamento UID a questo giocatore?",duplicate:"Questo UID è già associato a un membro dell’alleanza.",failed:"Impossibile salvare l'UID.",load:"Impossibile caricare i giocatori.",remove:"Per scollegare l'UID, lascia vuoto il campo e salva."},
 en:{heading:"Last War UID · Manual linking",help:"Enter verified UIDs only. DS history and ACC accounts remain unchanged.",player:"ACC player",uid:"Numeric Last War UID",save:"Save UID",saved:"UID saved. ACC identity unchanged.",removed:"UID unlinked. History kept.",invalid:"Enter a UID of 1 to 32 digits.",confirm:"Confirm linking this UID to the selected player?",duplicate:"This UID already belongs to another alliance member.",failed:"Unable to save UID.",load:"Could not load players.",remove:"To unlink, clear the UID and save."},
 fr:{heading:"UID Last War · Association manuelle",help:"UID vérifiés uniquement. Historique DS conservé.",player:"Joueur ACC",uid:"UID numérique",save:"Enregistrer",saved:"UID enregistré.",removed:"UID dissocié.",invalid:"UID de 1 à 32 chiffres requis.",confirm:"Confirmer l'association ?",duplicate:"UID déjà utilisé dans cette alliance.",failed:"Enregistrement impossible.",load:"Chargement impossible.",remove:"Effacer l'UID puis enregistrer pour dissocier."},
 es:{heading:"UID Last War · Vinculación manual",help:"Solo UID verificados. El historial DS se conserva.",player:"Jugador ACC",uid:"UID numérico",save:"Guardar UID",saved:"UID guardado.",removed:"UID desvinculado.",invalid:"UID de 1 a 32 dígitos.",confirm:"¿Confirmar vinculación?",duplicate:"UID ya asociado en esta alianza.",failed:"No se pudo guardar.",load:"No se pudieron cargar jugadores.",remove:"Borra el UID y guarda para desvincular."},
 de:{heading:"Last War UID · Manuelle Zuordnung",help:"Nur geprüfte UIDs. DS-Verlauf bleibt erhalten.",player:"ACC-Spieler",uid:"Numerische UID",save:"UID speichern",saved:"UID gespeichert.",removed:"UID getrennt.",invalid:"UID mit 1 bis 32 Ziffern eingeben.",confirm:"UID-Zuordnung bestätigen?",duplicate:"UID bereits zugeordnet.",failed:"Speichern fehlgeschlagen.",load:"Spieler konnten nicht geladen werden.",remove:"UID leeren und speichern, um zu trennen."}
};
function accUidT(k){return (accUidLabels[lang]||accUidLabels.en)[k]||k}
let accUidPlayers=[],accUidAllianceId="",accUidLoadGeneration=0;
function accUidTranslate(){const p=$("acc-lastwar-panel");p?.querySelectorAll("[data-uid-t]").forEach(e=>{e.textContent=accUidT(e.dataset.uidT)});}
async function accUidLoad(){
 const p=$("acc-lastwar-panel"),sel=$("acc-sync-uid-member"),msg=$("acc-sync-uid-msg");
 if(!p||p.classList.contains("hidden")||!alliance?.id||!["R4","R5"].includes(String(memberRank).toUpperCase())||!sb)return;
 accUidTranslate();
 const generation=++accUidLoadGeneration;
 const id=alliance.id;const {data,error}=await sb.from("alliance_members").select("id,game_name,rank,lastwar_uid").eq("alliance_id",id).is("archived_at",null).order("game_name");
 if(id!==alliance?.id||generation!==accUidLoadGeneration)return;
 if(error){msg.textContent=accUidT("load");return;}
 accUidPlayers=data||[];accUidAllianceId=id;
 const prev=sel.value;sel.replaceChildren();const empty=document.createElement("option");empty.value="";empty.textContent="—";sel.append(empty);
 for(const x of accUidPlayers){const option=document.createElement("option");option.value=x.id;option.textContent=x.game_name+(x.lastwar_uid?" · UID: "+x.lastwar_uid:"");sel.append(option)}
 if(accUidPlayers.some(x=>x.id===prev))sel.value=prev;
 accUidSelect();
}
function accUidSelect(){const x=accUidPlayers.find(a=>a.id===$("acc-sync-uid-member")?.value);$("acc-sync-uid-value").value=x?.lastwar_uid||"";}
async function accUidSave(){
 const msg=$("acc-sync-uid-msg"),sel=$("acc-sync-uid-member"),button=$("acc-sync-uid-save");
 if(!alliance?.id||alliance.id!==accUidAllianceId||!["R4","R5"].includes(String(memberRank).toUpperCase()))return;
 const x=accUidPlayers.find(a=>a.id===sel.value);if(!x)return;
 const uid=$("acc-sync-uid-value").value.trim();if(uid&&!/^[0-9]{1,32}$/.test(uid)){msg.textContent=accUidT("invalid");return;}
 if(uid&&accUidPlayers.some(a=>a.id!==x.id&&a.lastwar_uid===uid)){msg.textContent=accUidT("duplicate");return;}
 if(uid===String(x.lastwar_uid||""))return;
 if(!confirm(accUidT("confirm")+"\n"+x.game_name+" · "+(uid||"∅")))return;
 button.disabled=true;msg.textContent="";
 try{const {error}=await sb.rpc("acc_set_member_lastwar_uid",{p_alliance_id:alliance.id,p_roster_id:x.id,p_uid:uid});if(error)throw error;msg.textContent=uid?accUidT("saved"):accUidT("removed");await accUidLoad();}
 catch(e){msg.textContent=e?.code==="23505"?accUidT("duplicate"):accUidT("failed")+" "+String(e?.message||"").slice(0,160)}finally{button.disabled=false;}
}
document.addEventListener("DOMContentLoaded",()=>{
 const panel=$("acc-lastwar-panel");if(!panel)return;
 $("acc-sync-uid-member")?.addEventListener("change",accUidSelect);
 $("acc-lastwar-panel")?.querySelector(".acc-sync-uid")?.addEventListener("toggle",e=>{if(e.target.open)accUidLoad()});
 $("acc-sync-uid-save")?.addEventListener("click",accUidSave);
 $("acc-lastwar-status")?.addEventListener("click",()=>accLWRun("status"));
 $("acc-lastwar-health")?.addEventListener("click",()=>accLWRun("health"));
 $("acc-lastwar-rankings")?.addEventListener("click",()=>accLWRun("rankings"));
 $("acc-lastwar-members")?.addEventListener("click",()=>accLWRun("members"));
 const area=$("page-members");if(area)new MutationObserver(accLWRefresh).observe(area,{attributes:true,attributeFilter:["class"]});
 document.addEventListener("acc:language-changed",()=>{accLWRefresh();accUidTranslate()});accLWRefresh();accUidTranslate();
});
})();
