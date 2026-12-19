(function(){'use strict';
const $=id=>document.getElementById(id);
const strategyTranslations={"it": {"edit": "Modifica strategia", "delete": "Elimina strategia", "new": "Nuova strategia", "newHint": "Crea un piano personalizzato", "deleteConfirm": "Eliminare definitivamente la strategia «{name}»? La rimozione sarà condivisa con tutta l’alleanza e non potrà essere annullata.", "deleting": "Eliminazione in corso…", "deleted": "Strategia eliminata correttamente.", "deleteFailed": "Eliminazione non riuscita.", "editShared": "Modifica strategia condivisa", "saveChanges": "Salva modifiche", "create": "Crea strategia", "newShared": "Nuova strategia condivisa", "revision": "Stai modificando la revisione {revision}. Se un altro R4 salva prima di te, la modifica sarà rifiutata.", "phase1": "Fase 1 · 0–10 min", "phase2": "Fase 2 · 10–25 min", "phase3": "Fase 3 · 25–30 min", "cannotDelete": "Impossibile eliminare questa strategia.", "quotaLegend": "Assegnazioni per edificio (totale 20)", "invalidQuota": "Per ogni fase assegna esattamente 20 giocatori, con quote intere da 0 a 20. Nel primo intervallo non sono disponibili Silo, Arsenal e Mercenary.", "joinToSave": "Entra in un’alleanza per salvare la strategia condivisa.", "allianceChanged": "Alleanza cambiata: annulla e riapri la strategia.", "saving": "Salvataggio condiviso in corso…", "savedEdit": "Strategia condivisa modificata correttamente.", "savedNew": "Strategia condivisa creata correttamente.", "revisionConflict": "Conflitto di revisione: un altro ufficiale ha modificato questa strategia. Ricarica la libreria e riprova.", "saveFailed": "Salvataggio non riuscito. Riprova.", "libraryFailed": "Libreria condivisa non caricata. Riprova.", "minutes1": "0–10 minuti", "minutes2": "10–25 minuti", "minutes3": "25–30 minuti"}, "en": {"edit": "Edit strategy", "delete": "Delete strategy", "new": "New strategy", "newHint": "Create a custom plan", "deleteConfirm": "Permanently delete strategy “{name}”? The change affects the entire alliance and cannot be undone.", "deleting": "Deleting…", "deleted": "Strategy deleted successfully.", "deleteFailed": "Could not delete the strategy.", "editShared": "Edit shared strategy", "saveChanges": "Save changes", "create": "Create strategy", "newShared": "New shared strategy", "revision": "You are editing revision {revision}. If another R4 saves first, your changes will be rejected.", "phase1": "Phase 1 · 0–10 min", "phase2": "Phase 2 · 10–25 min", "phase3": "Phase 3 · 25–30 min", "cannotDelete": "Unable to delete this strategy.", "quotaLegend": "Building assignments (total 20)", "invalidQuota": "Assign exactly 20 players per phase, using whole numbers from 0 to 20. Silo, Arsenal and Mercenary are unavailable in the first phase.", "joinToSave": "Join an alliance to save a shared strategy.", "allianceChanged": "Alliance changed: cancel and reopen the strategy.", "saving": "Saving shared strategy…", "savedEdit": "Shared strategy updated successfully.", "savedNew": "Shared strategy created successfully.", "revisionConflict": "Revision conflict: another officer edited this strategy. Reload the library and try again.", "saveFailed": "Unable to save. Try again.", "libraryFailed": "Unable to load the shared library. Try again.", "minutes1": "0–10 minutes", "minutes2": "10–25 minutes", "minutes3": "25–30 minutes"}, "fr": {"edit": "Modifier la stratégie", "delete": "Supprimer la stratégie", "new": "Nouvelle stratégie", "newHint": "Créer un plan personnalisé", "deleteConfirm": "Supprimer définitivement la stratégie « {name} » ? La suppression concerne toute l’alliance et est irréversible.", "deleting": "Suppression en cours…", "deleted": "Stratégie supprimée.", "deleteFailed": "Impossible de supprimer la stratégie.", "editShared": "Modifier la stratégie partagée", "saveChanges": "Enregistrer les modifications", "create": "Créer une stratégie", "newShared": "Nouvelle stratégie partagée", "revision": "Vous modifiez la révision {revision}. Si un autre R4 enregistre avant vous, vos modifications seront refusées.", "phase1": "Phase 1 · 0–10 min", "phase2": "Phase 2 · 10–25 min", "phase3": "Phase 3 · 25–30 min", "cannotDelete": "Impossible de supprimer cette stratégie.", "quotaLegend": "Affectations par bâtiment (total 20)", "invalidQuota": "Affectez exactement 20 joueurs par phase, avec des nombres entiers de 0 à 20. Le Silo, l’Arsenal et les Mercenaires sont indisponibles pendant la première phase.", "joinToSave": "Rejoignez une alliance pour enregistrer la stratégie partagée.", "allianceChanged": "Alliance modifiée : annulez et rouvrez la stratégie.", "saving": "Enregistrement de la stratégie partagée…", "savedEdit": "Stratégie partagée modifiée.", "savedNew": "Stratégie partagée créée.", "revisionConflict": "Conflit de version : un autre officier a modifié cette stratégie. Rechargez la bibliothèque et réessayez.", "saveFailed": "Enregistrement impossible. Réessayez.", "libraryFailed": "Chargement de la bibliothèque partagée impossible. Réessayez.", "minutes1": "0–10 minutes", "minutes2": "10–25 minutes", "minutes3": "25–30 minutes"}, "es": {"edit": "Editar estrategia", "delete": "Eliminar estrategia", "new": "Nueva estrategia", "newHint": "Crear un plan personalizado", "deleteConfirm": "¿Eliminar definitivamente la estrategia «{name}»? Afectará a toda la alianza y no se puede deshacer.", "deleting": "Eliminando…", "deleted": "Estrategia eliminada correctamente.", "deleteFailed": "No se pudo eliminar la estrategia.", "editShared": "Editar estrategia compartida", "saveChanges": "Guardar cambios", "create": "Crear estrategia", "newShared": "Nueva estrategia compartida", "revision": "Estás editando la revisión {revision}. Si otro R4 guarda antes, se rechazarán tus cambios.", "phase1": "Fase 1 · 0–10 min", "phase2": "Fase 2 · 10–25 min", "phase3": "Fase 3 · 25–30 min", "cannotDelete": "No se puede eliminar esta estrategia.", "quotaLegend": "Asignaciones por edificio (total 20)", "invalidQuota": "Asigna exactamente 20 jugadores por fase, con números enteros de 0 a 20. Silo, Arsenal y Mercenarios no están disponibles en la primera fase.", "joinToSave": "Únete a una alianza para guardar la estrategia compartida.", "allianceChanged": "Alianza cambiada: cancela y vuelve a abrir la estrategia.", "saving": "Guardando estrategia compartida…", "savedEdit": "Estrategia compartida actualizada.", "savedNew": "Estrategia compartida creada.", "revisionConflict": "Conflicto de versión: otro oficial modificó esta estrategia. Recarga la biblioteca e inténtalo de nuevo.", "saveFailed": "No se pudo guardar. Inténtalo de nuevo.", "libraryFailed": "No se pudo cargar la biblioteca compartida. Inténtalo de nuevo.", "minutes1": "0–10 minutos", "minutes2": "10–25 minutos", "minutes3": "25–30 minutos"}, "de": {"edit": "Strategie bearbeiten", "delete": "Strategie löschen", "new": "Neue Strategie", "newHint": "Eigenen Plan erstellen", "deleteConfirm": "Strategie „{name}“ dauerhaft löschen? Die Änderung betrifft die ganze Allianz und kann nicht rückgängig gemacht werden.", "deleting": "Wird gelöscht…", "deleted": "Strategie erfolgreich gelöscht.", "deleteFailed": "Strategie konnte nicht gelöscht werden.", "editShared": "Geteilte Strategie bearbeiten", "saveChanges": "Änderungen speichern", "create": "Strategie erstellen", "newShared": "Neue geteilte Strategie", "revision": "Du bearbeitest Version {revision}. Speichert ein anderer R4 zuerst, wird deine Änderung abgelehnt.", "phase1": "Phase 1 · 0–10 Min.", "phase2": "Phase 2 · 10–25 Min.", "phase3": "Phase 3 · 25–30 Min.", "cannotDelete": "Diese Strategie kann nicht gelöscht werden.", "quotaLegend": "Gebäudezuweisungen (insgesamt 20)", "invalidQuota": "Weise jeder Phase genau 20 Spieler zu, mit ganzen Zahlen von 0 bis 20. Silo, Arsenal und Söldner sind in der ersten Phase nicht verfügbar.", "joinToSave": "Tritt einer Allianz bei, um die gemeinsame Strategie zu speichern.", "allianceChanged": "Allianz gewechselt: Brich ab und öffne die Strategie erneut.", "saving": "Gemeinsame Strategie wird gespeichert…", "savedEdit": "Gemeinsame Strategie aktualisiert.", "savedNew": "Gemeinsame Strategie erstellt.", "revisionConflict": "Versionskonflikt: Ein anderer Offizier hat diese Strategie geändert. Lade die Bibliothek neu und versuche es erneut.", "saveFailed": "Speichern fehlgeschlagen. Bitte erneut versuchen.", "libraryFailed": "Gemeinsame Bibliothek konnte nicht geladen werden. Bitte erneut versuchen.", "minutes1": "0–10 Minuten", "minutes2": "10–25 Minuten", "minutes3": "25–30 Minuten"}};
const strategyText=(key,vars={})=>{const lang=(document.documentElement.lang||"it").slice(0,2);let value=(strategyTranslations[lang]||strategyTranslations.it)[key]||strategyTranslations.it[key]||key;for(const [k,v] of Object.entries(vars))value=value.replaceAll("{"+k+"}",String(v));return value;};

const labels={it:{registrations:'Disponibilità dei giocatori · Desert Team A 09:00 / B 18:00 (UTC−2).',formations:'Componi le squadre e prepara la bozza tattica.',strategies:'Scegli le strategie dopo aver preparato le formazioni.',live:'DS Live: apri una formazione e il piano tattico per accedere agli ordini condivisi.',history:'Battaglie archiviate, risultati e statistiche dei giocatori.',stats:'Statistiche DS: sezione in preparazione; nessun dato inventato.'},en:{registrations:'Player availability · Desert Team A 09:00 / B 18:00 (UTC−2).',formations:'Prepare teams and tactical drafts.',strategies:'Choose strategies after preparing lineups.',live:'DS Live: open a lineup and tactical plan to access shared orders.',history:'Archived battles, results and player statistics.',stats:'DS statistics are under development.'},fr:{registrations:'Disponibilités · Desert Team A 09:00 / B 18:00 (UTC−2).',formations:'Préparez les équipes et le plan tactique.',strategies:'Choisissez les stratégies après la formation.',live:'DS Live : ouvrez une formation puis le plan tactique.',history:'Batailles archivées, résultats et statistiques des joueurs.',stats:'Statistiques DS en préparation.'},es:{registrations:'Disponibilidad · Desert Team A 09:00 / B 18:00 (UTC−2).',formations:'Prepara equipos y planes tácticos.',strategies:'Elige estrategias después de las formaciones.',live:'DS Live: abre una formación y el plan táctico.',history:'Batallas archivadas, resultados y estadísticas de jugadores.',stats:'Estadísticas DS en preparación.'},de:{registrations:'Verfügbarkeit · Desert Team A 09:00 / B 18:00 (UTC−2).',formations:'Teams und Taktik vorbereiten.',strategies:'Strategien nach der Aufstellung wählen.',live:'DS Live: Aufstellung und Taktikplan öffnen.',history:'Archivierte Kämpfe, Ergebnisse und Spielerstatistiken.',stats:'DS-Statistiken in Vorbereitung.'}};
const names={it:['Iscrizioni','Formazioni e laboratorio','Strategie','DS Live','Storico e Statistiche'],en:['Registrations','Lineups & lab','Strategies','DS Live','History & Statistics'],fr:['Inscriptions','Formations et atelier','Stratégies','DS Live','Historique et statistiques'],es:['Inscripciones','Formaciones y laboratorio','Estrategias','DS Live','Historial y estadísticas'],de:['Anmeldungen','Aufstellungen & Labor','Strategien','DS Live','Verlauf & Statistik']};
const steps=['registrations','formations','strategies','live','history'];let active='menu';
// Officer-only DS areas: rank is always read from the current authenticated
// alliance context, never from a label, cached DOM state, or an old session.
const restrictedDS=new Set(['formations','strategies','live']);
function canManageDS(){const ctx=window.ACCPreviewReadContext?.();return Boolean(ctx?.allianceId&&['R4','R5'].includes(ctx.rank));}
function allowedDSStep(step){return step!=='live'&&(!restrictedDS.has(step)||canManageDS());}
function refreshDSAccess(){
  const officer=canManageDS();
  // Default-deny even during first render, refresh, or alliance switch.
  // CSS also uses this attribute, so a theme cannot reveal officer-only tiles.
  const page=document.getElementById('page-ds');
  if(page)page.dataset.dsAccess=officer?'officer':'member';
  document.querySelectorAll('#ds-menu-home [data-ds-step]').forEach(button=>{
    const restricted=restrictedDS.has(button.dataset.dsStep);
    const denied=button.dataset.dsStep==='live'||(restricted&&!officer);
    button.classList.toggle('hidden',denied);
    button.hidden=denied;
    button.setAttribute('aria-hidden',String(denied));
    if(denied){button.setAttribute('tabindex','-1');button.disabled=true;}
    else{button.removeAttribute('tabindex');button.disabled=false;}
  });
  if(!officer&&restrictedDS.has(active)){
    active='menu';
    rememberDSStep('menu');
  }
}
window.ACCRefreshDSAccess=()=>{refreshDSAccess();update();};

// Preserve the currently selected DS sub-screen across a page refresh.
// Kept per user/alliance; no credentials or gameplay data are stored here.
const dsViewStorageKey='acc_ds_subview_v502';
function dsViewIdentity(){
 const state=history.state,ctx=window.ACCPreviewReadContext?.()||{};
 if(!ctx.allianceId)return null;
 return {allianceId:ctx.allianceId,userId:ctx.userId||state?.userId||null};
}
function rememberDSStep(step){
 const identity=dsViewIdentity();if(!identity)return;
 try{sessionStorage.setItem(dsViewStorageKey,JSON.stringify({...identity,step}))}catch(_){ }
}
window.ACCRestoreDSStep=()=>{
 const identity=dsViewIdentity();if(!identity)return;
 let step=null;
 const state=history.state;
 if(state?.accRoute&&state.page==='ds'&&state.allianceId===identity.allianceId&&(!identity.userId||state.userId===identity.userId))step=state.dsStep;
 if(!step){try{
   const saved=JSON.parse(sessionStorage.getItem(dsViewStorageKey)||'null');
   if(saved?.allianceId===identity.allianceId&&saved?.userId===identity.userId)step=saved.step;
 }catch(_){ }}
 if(step!=='menu'&&!steps.includes(step))step='menu';
 active=allowedDSStep(step)?step:'menu';update();
 if(state?.accRoute&&state.page==='ds')history.replaceState({...state,dsStep:active},'',location.href);
 else history.replaceState({accRoute:true,page:'ds',dsStep:active,userId:identity.userId,allianceId:identity.allianceId},'',location.href);
};

function update(){const liveText={it:'Apri Formazioni e Laboratorio',en:'Open Lineups and Lab',fr:'Ouvrir Formations et atelier',es:'Abrir Formaciones y laboratorio',de:'Aufstellungen und Labor öffnen'};const liveHeading=document.querySelector('[data-acc-ds-live-heading]');if(liveHeading)liveHeading.textContent=({it:'Ordini in battaglia',en:'Battle orders',fr:'Ordres de bataille',es:'Órdenes de batalla',de:'Kampfbefehle'})[(document.documentElement.lang||'it').slice(0,2)]||'Ordini in battaglia';const labKicker=document.getElementById('ds-lab-heading');if(labKicker)labKicker.textContent=({it:'Pianificazione',en:'Planning',fr:'Planification',es:'Planificación',de:'Planung'})[(document.documentElement.lang||'it').slice(0,2)]||'Pianificazione';const liveLabel=document.querySelector('[data-acc-live-label]');if(liveLabel)liveLabel.textContent=liveText[(document.documentElement.lang||'it').slice(0,2)]||liveText.it;refreshDSAccess();if(!allowedDSStep(active))active='menu';const lang=document.documentElement.lang?.slice(0,2)||'it',dictionary=labels[lang]||labels.it;document.querySelectorAll('[data-ds-step]').forEach((button,i)=>{button.classList.toggle('selected',button.dataset.dsStep===active);const heading=button.querySelector('b[data-t]');if(heading)heading.textContent=(names[lang]||names.it)[i];});const home=active==='menu';
 const icon=$('ds-section-icon');
 if(icon){
  icon.replaceChildren();
  const svg=!home&&document.querySelector('#ds-menu-home [data-ds-step="'+active+'"] svg');
  if(svg)icon.append(svg.cloneNode(true));
 }
 $('ds-menu-home')?.classList.toggle('hidden',!home);$('ds-screen-heading')?.classList.toggle('hidden',home);if(!home)$('ds-screen-heading').textContent=(names[lang]||names.it)[steps.indexOf(active)];$('ds-flow-description').classList.toggle('hidden',true); /* Descriptions appear on the landing menu and inside the active module. */$('ds-flow-description').textContent=dictionary[active]||'';$('ds-registration-area')?.classList.toggle('hidden',active!=='registrations');$('ds-workshop-group')?.classList.toggle('hidden',active!=='formations');if(active==='formations'){void window.ACCOpenDSLineups?.();void syncSharedStrategies();}$('ds-strategy-library')?.classList.toggle('hidden',active!=='strategies');$('ds-live-independent')?.classList.toggle('hidden',active!=='live');$('ds-flow-info')?.classList.add('hidden');const history=$('ds-history-stats-content');history?.classList.toggle('hidden',active!=='history');if(active==='history'&&!history?.dataset.loaded){history.dataset.loaded='yes';window.ACCDSHistoryView?.open()}else if(active!=='history'){if(history)history.dataset.loaded='';window.ACCDSHistoryView?.clear()}if(active==='strategies'){renderStrategies();syncSharedStrategies();}}
const titles={balanced:'Equilibrata',hospital_defense:'Difesa ospedali',refinery_pressure:'Pressione raffinerie',attrition:'Logoramento',economic_control:'Controllo economico',delayed_silo:'Assalto ritardato al Silo',anti_silo:'Anti-Silo',mobile_disruption:'Squadra Mobile',science_silo_combo:'TP rapido · Combo Silo + Info'};
const reasons={balanced:'Distribuisce le forze per non perdere subito strutture chiave; meno specializzata ma adattabile.',hospital_defense:'Presidia gli ospedali per preservare la capacità di recupero e ridurre la pressione sulle squadre.',refinery_pressure:'Concentra truppe sulle raffinerie per controllare gli obiettivi energetici; richiede attenzione alla difesa.',attrition:'Mantiene un presidio stabile mentre si consumano le risorse nemiche; rischia di perdere iniziativa.',economic_control:'Privilegia raffinerie e centri di supporto per creare vantaggio progressivo.',delayed_silo:'Conserva mobilità prima di convergere sul Silo; rischia di arrivare in ritardo.',anti_silo:'Impiega molte unità sul Silo per limitarne il controllo nemico, sacrificando altre aree.',mobile_disruption:'Usa gruppi mobili per disturbare il nemico; dipende da coordinazione e teletrasporti.',science_silo_combo:'Priorità Science Hub per i teletrasporti iniziali, poi pressione Silo + Info Center senza perdere il controllo del resto della mappa.'};
// Built-in strategy labels are interface copy, unlike player-authored custom strategies.
const builtInStrategyNames={
 it:{balanced:'Equilibrata',hospital_defense:'Difesa ospedali',refinery_pressure:'Pressione raffinerie',attrition:'Logoramento',economic_control:'Controllo economico',delayed_silo:'Assalto ritardato al Silo',anti_silo:'Anti-Silo',mobile_disruption:'Squadra Mobile',science_silo_combo:'TP rapido · Combo Silo + Info'},
 en:{balanced:'Balanced',hospital_defense:'Hospital defense',refinery_pressure:'Refinery pressure',attrition:'Attrition',economic_control:'Economic control',delayed_silo:'Delayed Silo assault',anti_silo:'Anti-Silo',mobile_disruption:'Mobile disruption',science_silo_combo:'Fast teleport · Silo + Info combo'},
 fr:{balanced:'Équilibrée',hospital_defense:'Défense des hôpitaux',refinery_pressure:'Pression sur les raffineries',attrition:'Usure',economic_control:'Contrôle économique',delayed_silo:'Assaut différé du Silo',anti_silo:'Anti-Silo',mobile_disruption:'Perturbation mobile',science_silo_combo:'Téléportation rapide · Silo + Info'},
 es:{balanced:'Equilibrada',hospital_defense:'Defensa de hospitales',refinery_pressure:'Presión sobre refinerías',attrition:'Desgaste',economic_control:'Control económico',delayed_silo:'Asalto retrasado al Silo',anti_silo:'Anti-Silo',mobile_disruption:'Interrupción móvil',science_silo_combo:'Teletransporte rápido · Silo + Info'},
 de:{balanced:'Ausgewogen',hospital_defense:'Krankenhausverteidigung',refinery_pressure:'Raffineriedruck',attrition:'Zermürbung',economic_control:'Wirtschaftskontrolle',delayed_silo:'Verzögerter Silo-Angriff',anti_silo:'Anti-Silo',mobile_disruption:'Mobile Störangriffe',science_silo_combo:'Schneller Teleport · Silo + Info'}
};
function strategyDisplayName(strategy){if(strategy.id?.startsWith('custom-'))return strategy.name||strategy.id;const lang=(document.documentElement.lang||'it').slice(0,2);return (builtInStrategyNames[lang]||builtInStrategyNames.it)[strategy.id]||strategy.name||strategy.id;}

// Localized descriptions and building labels for built-in plans. Custom content stays unchanged.
const builtInReasons={"en":{"balanced": "Spreads forces to protect key structures early; adaptable, but less specialized.", "hospital_defense": "Protects hospitals to maintain recovery capacity and reduce pressure on teams.", "refinery_pressure": "Focuses troops on refineries to control energy objectives; requires defensive attention.", "attrition": "Maintains steady control while exhausting enemy resources; risks losing initiative.", "economic_control": "Prioritizes refineries and support centers for a gradual advantage.", "delayed_silo": "Preserves mobility before converging on the Silo; risks arriving late.", "anti_silo": "Commits many units to the Silo to limit enemy control, sacrificing other areas.", "mobile_disruption": "Uses mobile squads to disrupt the enemy; depends on coordination and teleports.", "science_silo_combo": "Prioritizes the Science Hub for early teleports, then Silo + Info Center while holding other structures."},"fr":{"balanced": "Répartit les forces pour protéger les structures clés dès le début ; adaptable, mais moins spécialisée.", "hospital_defense": "Protège les hôpitaux pour préserver les soins et réduire la pression sur les équipes.", "refinery_pressure": "Concentre les troupes sur les raffineries pour contrôler l’énergie ; exige une bonne défense.", "attrition": "Maintient les positions en épuisant les ressources adverses ; risque de perdre l’initiative.", "economic_control": "Privilégie les raffineries et les centres de soutien pour un avantage progressif.", "delayed_silo": "Préserve la mobilité avant de converger vers le Silo ; risque d’arriver trop tard.", "anti_silo": "Engage de nombreuses unités au Silo pour limiter le contrôle ennemi, au détriment des autres zones.", "mobile_disruption": "Utilise des équipes mobiles pour perturber l’ennemi ; exige coordination et téléportations.", "science_silo_combo": "Priorité au Centre scientifique pour les téléportations initiales, puis Silo + Centre d’information en conservant les autres bâtiments."},"es":{"balanced": "Distribuye las fuerzas para proteger las estructuras clave al principio; flexible, pero menos especializada.", "hospital_defense": "Protege los hospitales para mantener la recuperación y reducir la presión sobre los equipos.", "refinery_pressure": "Concentra tropas en las refinerías para controlar la energía; exige atención defensiva.", "attrition": "Mantiene posiciones mientras agota los recursos enemigos; puede perder la iniciativa.", "economic_control": "Prioriza refinerías y centros de apoyo para lograr una ventaja gradual.", "delayed_silo": "Conserva movilidad antes de converger en el Silo; corre el riesgo de llegar tarde.", "anti_silo": "Destina muchas unidades al Silo para limitar el control enemigo, sacrificando otras zonas.", "mobile_disruption": "Usa escuadrones móviles para hostigar al enemigo; depende de coordinación y teletransportes.", "science_silo_combo": "Prioriza el Centro científico para los primeros teletransportes y después Silo + Centro de información, manteniendo los demás edificios."},"de":{"balanced": "Verteilt Truppen zum frühen Schutz wichtiger Gebäude; flexibel, aber weniger spezialisiert.", "hospital_defense": "Sichert Krankenhäuser, um die Heilung zu erhalten und Teams zu entlasten.", "refinery_pressure": "Konzentriert Truppen auf Raffinerien, um Energieziele zu kontrollieren; Verteidigung bleibt wichtig.", "attrition": "Hält Positionen und erschöpft gegnerische Ressourcen; riskiert die Initiative.", "economic_control": "Priorisiert Raffinerien und Unterstützungszentren für einen schrittweisen Vorteil.", "delayed_silo": "Bleibt mobil, bevor die Truppen zum Silo ziehen; riskiert ein spätes Eintreffen.", "anti_silo": "Bindet viele Einheiten am Silo, um die Gegner zu bremsen, zulasten anderer Bereiche.", "mobile_disruption": "Setzt mobile Gruppen zur Störung des Gegners ein; erfordert Koordination und Teleports.", "science_silo_combo": "Priorisiert das Wissenschaftszentrum für frühe Teleports, dann Silo + Infozentrum und sichert die übrigen Gebäude."}};
const localizedBuildingBases={"it": ["Ospedale da campo", "Raffineria", "Centro informazioni", "Centro tecnologico", "Assaltatori / Squadra mobile", "Silo nucleare", "Arsenale", "Fabbrica mercenari", "Casse rifornimenti"], "en": ["Field Hospital", "Oil Refinery", "Info Center", "Science Hub", "Strikers / Mobile Team", "Nuclear Silo", "Arsenal", "Mercenary Factory", "Supply Boxes"], "fr": ["Hôpital de campagne", "Raffinerie", "Centre d’information", "Centre scientifique", "Assaillants / Équipe mobile", "Silo nucléaire", "Arsenal", "Usine de mercenaires", "Caisses de ravitaillement"], "es": ["Hospital de campaña", "Refinería", "Centro de información", "Centro científico", "Asaltantes / Equipo móvil", "Silo nuclear", "Arsenal", "Fábrica de mercenarios", "Cajas de suministros"], "de": ["Feldkrankenhaus", "Raffinerie", "Infozentrum", "Wissenschaftszentrum", "Stoßtrupp / Mobiles Team", "Nuklearsilo", "Arsenal", "Söldnerfabrik", "Versorgungskisten"]};
function strategyBuildingName(key){const lang=(document.documentElement.lang||"it").slice(0,2);const names=localizedBuildingBases[lang]||localizedBuildingBases.it;const m=/^(hospital|refinery)_(\d+)$/.exec(key);if(m)return names[m[1]==="hospital"?0:1]+" "+m[2];const ix={info:2,science:3,mobile:4,silo:5,arsenal:6,mercenary:7,boxes:8}[key];return ix===undefined?(window.ACCTactical?.BUILDINGS[key]||key):names[ix];}
function strategyReason(st){if(st.id?.startsWith("custom-"))return st.why||"";const lang=(document.documentElement.lang||"it").slice(0,2);return builtInReasons[lang]?.[st.id]||st.why||reasons[st.id]||"";}
let editingStrategy=null;

const quickStrategyUI={
 it:{priorityLegend:'Priorità edifici (↑↓ per ordinare)',priorityHelp:'Ordina gli edifici per importanza. ACC calcola quanti giocatori assegnare in base alle priorità.',strategyName:'Nome della strategia',startFrom:'Parti da una strategia',baseHelp:'Ordina gli edifici per importanza. ACC calcola quanti giocatori assegnare in base alle priorità.',goal:'Obiettivo principale (facoltativo)',advanced:'Personalizza edifici e fasi',advancedHelp:'Ordina gli edifici per importanza. ACC calcola quanti giocatori assegnare in base alle priorità.',phase1Note:'Note fase 1 (facoltative)',phase2Note:'Note fase 2 (facoltative)',phase3Note:'Note fase 3 (facoltative)',summary:'Quote pronte',players:'giocatori',missing:'Da completare',over:'Troppi giocatori',noBase:'Scegli un modello',saveTip:'Una descrizione sintetica sarà generata se lasci vuoto l’obiettivo.',modelHint:'Questa azione sostituirà le quote attuali. Continuare?'},
 en:{priorityLegend:'Building priorities (↑↓ to reorder)',priorityHelp:'Rank buildings by priority. ACC calculates how many players each needs.',strategyName:'Strategy name',startFrom:'Start from a strategy',baseHelp:'Rank buildings by priority. ACC calculates how many players each needs.',goal:'Main objective (optional)',advanced:'Customize buildings and phases',advancedHelp:'Rank buildings by priority. ACC calculates how many players each needs.',phase1Note:'Phase 1 notes (optional)',phase2Note:'Phase 2 notes (optional)',phase3Note:'Phase 3 notes (optional)',summary:'Quotas ready',players:'players',missing:'Incomplete',over:'Too many players',noBase:'Choose a template',saveTip:'A short description will be generated if you leave the objective blank.',modelHint:'This will replace current quotas. Continue?'},
 fr:{priorityLegend:'Priorités des bâtiments (↑↓ pour déplacer)',priorityHelp:'Classez les bâtiments par priorité. ACC calcule les effectifs.',strategyName:'Nom de la stratégie',startFrom:'Partir d’une stratégie',baseHelp:'Classez les bâtiments par priorité. ACC calcule les effectifs.',goal:'Objectif principal (facultatif)',advanced:'Personnaliser bâtiments et phases',advancedHelp:'Classez les bâtiments par priorité. ACC calcule les effectifs.',phase1Note:'Notes phase 1 (facultatives)',phase2Note:'Notes phase 2 (facultatives)',phase3Note:'Notes phase 3 (facultatives)',summary:'Quotas prêts',players:'joueurs',missing:'Incomplet',over:'Trop de joueurs',noBase:'Choisir un modèle',saveTip:'Une description sera générée si l’objectif est vide.',modelHint:'Les quotas actuels seront remplacés. Continuer ?'},
 es:{priorityLegend:'Prioridades de edificios (↑↓ para ordenar)',priorityHelp:'Ordena edificios por prioridad. ACC calcula el número de jugadores.',strategyName:'Nombre de la estrategia',startFrom:'Partir de una estrategia',baseHelp:'Ordena edificios por prioridad. ACC calcula el número de jugadores.',goal:'Objetivo principal (opcional)',advanced:'Personalizar edificios y fases',advancedHelp:'Ordena edificios por prioridad. ACC calcula el número de jugadores.',phase1Note:'Notas fase 1 (opcional)',phase2Note:'Notas fase 2 (opcional)',phase3Note:'Notas fase 3 (opcional)',summary:'Cuotas listas',players:'jugadores',missing:'Incompleto',over:'Demasiados jugadores',noBase:'Elige una plantilla',saveTip:'Se generará una descripción si dejas el objetivo vacío.',modelHint:'Se reemplazarán las cuotas actuales. ¿Continuar?'},
 de:{priorityLegend:'Gebäudeprioritäten (↑↓ zum Sortieren)',priorityHelp:'Ordne Gebäude nach Priorität. ACC berechnet die Spielerzahlen.',strategyName:'Strategiename',startFrom:'Mit einer Strategie beginnen',baseHelp:'Ordne Gebäude nach Priorität. ACC berechnet die Spielerzahlen.',goal:'Hauptziel (optional)',advanced:'Gebäude und Phasen anpassen',advancedHelp:'Ordne Gebäude nach Priorität. ACC berechnet die Spielerzahlen.',phase1Note:'Notizen Phase 1 (optional)',phase2Note:'Notizen Phase 2 (optional)',phase3Note:'Notizen Phase 3 (optional)',summary:'Quoten bereit',players:'Spieler',missing:'Unvollständig',over:'Zu viele Spieler',noBase:'Vorlage wählen',saveTip:'Ohne Ziel wird automatisch eine Kurzbeschreibung erstellt.',modelHint:'Die bisherigen Quoten werden ersetzt. Fortfahren?'}
};
function quickSt(key){const l=(document.documentElement.lang||'it').slice(0,2);return (quickStrategyUI[l]||quickStrategyUI.it)[key]||key}
// One strategic ranking for all DS phases. Phase availability is applied by the engine.
function priorityRows(){return Array.from(document.querySelectorAll('#ds-strategy-quotas [data-priority-phase="all"] .ds-priority-row'));}
function readPriority(){return priorityRows().filter(row=>row.querySelector('input[type=checkbox]').checked).map(row=>row.dataset.building);}
function writePriority(phaseOrKeys,maybeKeys){
 const keys=Array.isArray(phaseOrKeys)?phaseOrKeys:maybeKeys;
 const wrap=document.querySelector('#ds-strategy-quotas [data-priority-phase="all"]');if(!wrap)return;
 const rows=priorityRows(),selected=[...new Set(keys||[])];
 rows.sort((a,b)=>{const ia=selected.indexOf(a.dataset.building),ib=selected.indexOf(b.dataset.building);return (ia<0?999:ia)-(ib<0?999:ib)||Number(a.dataset.originalIndex)-Number(b.dataset.originalIndex)});
 for(const row of rows){row.querySelector('input[type=checkbox]').checked=selected.includes(row.dataset.building);wrap.append(row)}
}
function wholeStrategyRanking(st){
 const saved=st?.descriptions?.priority_order?.all;
 if(Array.isArray(saved)&&saved.length)return [...new Set(saved)];
 const phases=window.ACCTactical?.PHASES||[];
 const lists=phases.map(p=>window.ACCTactical.strategyPriority(st,p));
 // Normalize old three-phase strategies into one stable ranking, preserving
 // earlier priority among ties and appending buildings unavailable in phase one.
 const keys=Object.keys(window.ACCTactical?.BUILDINGS||{});
 const weight=new Map(keys.map(k=>[k,0]));
 lists.forEach((list,i)=>list.forEach((key,j)=>weight.set(key,(weight.get(key)||0)+(list.length-j)/(list.length||1)*(i===0?1.2:1))));
 return keys.sort((a,b)=>(weight.get(b)||0)-(weight.get(a)||0)||keys.indexOf(a)-keys.indexOf(b));
}
function applyStrategyBase(id,{confirmChange=false}={}){
 const st=window.ACCTactical?.STRATEGIES?.find(s=>s.id===id);if(!st)return;
 if(confirmChange&&readPriority().length&&!window.confirm(quickSt('modelHint')))return false;
 writePriority(wholeStrategyRanking(st));
 if(!editingStrategy&&!$('ds-strategy-why').value.trim())$('ds-strategy-why').value=strategyReason(st);
 refreshQuickStrategySummary();return true;
}
function initQuickStrategyPicker(){const select=$('ds-strategy-base');if(!select)return;const current=select.value;select.replaceChildren();for(const st of (window.ACCTactical?.STRATEGIES||[]).slice(0,window.ACCTactical?.BUILTIN_STRATEGIES_COUNT||8)){select.add(new Option(strategyDisplayName(st),st.id))}select.value=Array.from(select.options).some(o=>o.value===current)?current:'balanced';select.onchange=()=>{if(!applyStrategyBase(select.value,{confirmChange:true}))select.value='';};refreshQuickStrategySummary()}
const phasePriorityChoices={
 start_0_10:['science','info','refinery_1','refinery_2','hospital_1','hospital_2','hospital_3','hospital_4','mobile'],
 middle_10_25:['silo','info','science','refinery_1','refinery_2','hospital_1','hospital_2','hospital_3','hospital_4','arsenal','mercenary','mobile'],
 final_25_30:['silo','boxes','info','refinery_1','refinery_2','science','arsenal','mercenary','hospital_1','hospital_2','hospital_3','hospital_4','mobile']
};
function renderStrategyFocus(){
 const target=$('ds-strategy-focus');if(!target)return;
 target.replaceChildren();
 const lang=(document.documentElement.lang||'it').slice(0,2);
 const messages={it:'Una sola classifica per tutte le fasi. ACC applica gli sblocchi dopo il minuto 10 e sceglie i movimenti minimi.',en:'One ranking for every phase. ACC handles unlocks and minimal movements.',fr:'Un classement pour toutes les phases. ACC gère les déblocages et les déplacements minimaux.',es:'Una clasificación para todas las fases. ACC gestiona los desbloqueos y los movimientos mínimos.',de:'Eine Rangliste für alle Phasen. ACC regelt Freischaltungen und minimale Bewegungen.'};
 const text=document.createElement('p');text.className='muted small';text.textContent=messages[lang]||messages.it;target.append(text);
}
function refreshQuickStrategySummary(){renderStrategyFocus();const el=$('ds-strategy-quick-summary');if(!el)return;el.replaceChildren();}
function refreshQuickStrategyLabels(){document.querySelectorAll('[data-acc-st]').forEach(el=>el.textContent=quickSt(el.dataset.accSt));const select=$('ds-strategy-base');if(select){const val=select.value;initQuickStrategyPicker();select.value=val||'balanced'};refreshQuickStrategySummary()}

// Built-in plans derive their phase notes from actual quotas, so labels never drift from assignments.
const phaseNoteTemplates={
 it:'Priorità operative: {buildings}. Totale assegnato: {count} giocatori.',
 en:'Operational priorities: {buildings}. Total assigned: {count} players.',
 fr:'Priorités opérationnelles : {buildings}. Total affecté : {count} joueurs.',
 es:'Prioridades operativas: {buildings}. Total asignado: {count} jugadores.',
 de:'Operative Schwerpunkte: {buildings}. Insgesamt zugewiesen: {count} Spieler.'
};
// Personal overrides only affect future assignment proposals, never shared templates.
const sessionOrders=new Map();
function priorityKey(st){
 const ctx=window.ACCPreviewReadContext?.();
 if(!ctx?.userId||!canManageDS()||!st||st.id.startsWith('custom-'))return null;
 return 'acc.ds.priority.v1.'+JSON.stringify([ctx.userId,ctx.allianceId,st.id]);
}
function readLocalOrder(st){
 const key=priorityKey(st);
 if(!key)return null;
 let a=sessionOrders.get(key);
 if(a===undefined)try{a=JSON.parse(localStorage.getItem(key))}catch{return null}
 if(!Array.isArray(a))return null;
 const keys=wholeStrategyRanking(st);
 return a.length===keys.length&&new Set(a).size===keys.length&&a.every(k=>keys.includes(k))?a:null;
}
window.ACCDSProposalStrategy=st=>{
 const order=readLocalOrder(st);
 return order?{...st,descriptions:{...st.descriptions,priority_order:{all:order}}}:st;
};
const priorityLabels={
 it:['Priorità degli edifici','Usa le frecce per riordinare gli edifici. Le modifiche valgono per le prossime proposte su questo dispositivo.','Le T1 più alte hanno la precedenza sugli edifici in cima, se disponibili nella fase.','Sposta su','Sposta giù','Modifica priorità','Salva priorità','Ordine originale ripristinato.','Priorità salvate solo su questo dispositivo.','Modifiche valide solo per questa sessione.','Annulla','Ripristina ordine originale','Premi Salva priorità per confermare il ripristino.'],
 en:['Building priorities','Use the arrows to reorder buildings for future proposals on this device.','Higher T1 players get priority for buildings at the top when available in this phase.','Move up','Move down','Edit priorities','Save priorities','Original order restored.','Priorities saved on this device only.','Changes apply to this session only.','Cancel','Restore original order','Save priorities to confirm the reset.'],
 fr:['Priorité des bâtiments','Utilisez les flèches pour modifier les prochaines propositions sur cet appareil.','Les T1 les plus élevés sont affectés en priorité aux premiers bâtiments disponibles.','Monter','Descendre','Modifier les priorités','Enregistrer les priorités','Ordre initial rétabli.','Priorités enregistrées sur cet appareil uniquement.','Modifications limitées à cette session.','Annuler','Rétablir l’ordre initial','Enregistrez les priorités pour confirmer.'],
 es:['Prioridad de edificios','Usa las flechas para ordenar los edificios para las próximas propuestas en este dispositivo.','Las T1 más altas tienen prioridad en los primeros edificios disponibles.','Subir','Bajar','Editar prioridades','Guardar prioridades','Orden original restaurado.','Prioridades guardadas solo en este dispositivo.','Cambios solo para esta sesión.','Cancelar','Restaurar orden original','Guarda las prioridades para confirmar.'],
 de:['Gebäudeprioritäten','Ändere mit den Pfeilen die Reihenfolge für zukünftige Vorschläge auf diesem Gerät.','Die stärksten T1 werden zuerst den obersten verfügbaren Gebäuden zugewiesen.','Nach oben','Nach unten','Prioritäten ändern','Prioritäten speichern','Reihenfolge wiederhergestellt.','Prioritäten nur auf diesem Gerät gespeichert.','Änderungen nur für diese Sitzung.','Abbrechen','Reihenfolge zurücksetzen','Zum Bestätigen die Prioritäten speichern.']
};
function editPriority(st,area){
 const key=priorityKey(st);
 if(!key)return;
 const t=priorityLabels[document.documentElement.lang.slice(0,2)]||priorityLabels.en;
 const original=wholeStrategyRanking(st);
 let order=readLocalOrder(st)||original.slice(),editing=false,reset=false;
 const notice=document.createElement('p');notice.setAttribute('role','status');notice.className='muted small';
 function button(parent,text,fn,cls='secondary'){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;parent.append(b);return b
 }
 function render(){
  area.replaceChildren();area.classList.add('ds-order-editor');
  const label=document.createElement('strong');label.textContent=t[0];area.append(label);
  const info=document.createElement('p');info.className='small muted';
  info.textContent=editing?t[1]:t[2];
  area.append(info);
  const list=document.createElement('ol');area.append(list);
  order.forEach((k,i)=>{
   const li=document.createElement('li'),name=document.createElement('span');
   name.textContent=strategyBuildingName(k);li.append(name);list.append(li);
   if(editing)for(const d of [-1,1]){
    const j=i+d;
    const b=button(li,d<0?'↑':'↓',()=>{
     [order[i],order[j]]=[order[j],order[i]];reset=false;notice.textContent='';render();
     const target=area.querySelectorAll('li')[j];
     target.querySelectorAll('button')[j===0?1:j===order.length-1?0:d<0?0:1].focus({preventScroll:true});
     target.scrollIntoView({block:'nearest'});
    });
    b.disabled=j<0||j>=order.length;b.setAttribute('aria-label',(d<0?t[3]:t[4])+' '+name.textContent);
   }
  });
  const actions=document.createElement('div');actions.className='ds-order-actions';area.append(actions,notice);
  if(!editing){
   button(actions,t[5],()=>{editing=true;notice.textContent='';render();area.scrollIntoView({block:'start'})},'primary');
   return;
  }
  button(actions,t[6],()=>{
   if(key!==priorityKey(st))return;
   try{
    if(reset)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(order));
    sessionOrders.delete(key);notice.textContent=reset?t[7]:t[8];
   }catch{sessionOrders.set(key,reset?null:order.slice());notice.textContent=t[9]}
   editing=false;reset=false;render();
   window.ACCLineups?.refreshStrategies?.();
   notice.scrollIntoView({block:'nearest'});
  },'primary');
  button(actions,t[10],()=>{editing=false;reset=false;order=readLocalOrder(st)||original.slice();notice.textContent='';render()});
  button(actions,t[11],()=>{order=original.slice();reset=true;render();notice.textContent=t[12]});
 }
 render();
}

function renderStrategies(){
 if(!canManageDS())return;const el=$('ds-strategy-list');if(!el)return;el.replaceChildren();
 for(const strategy of window.ACCTactical?.STRATEGIES||[]){
  const card=document.createElement('details');card.className='ds-strategy-card ds-strategy-compact';
  const summary=document.createElement('summary');const name=document.createElement('strong');name.textContent=strategyDisplayName(strategy);
  const description=document.createElement('small');description.textContent=strategyReason(strategy);summary.append(name,description);card.append(summary);
  const section=document.createElement('div');section.className='ds-strategy-single-ranking';
  const order=wholeStrategyRanking(strategy);
  const heading=document.createElement('small');heading.className='muted';heading.textContent=quickSt('priorityLegend');section.append(heading);
  const items=document.createElement('ol');items.className='ds-strategy-ranking-list';
  order.forEach(key=>{const li=document.createElement('li');li.textContent=strategyBuildingName(key);items.append(li)});
  section.append(items);card.append(section);
  if(!strategy.id.startsWith('custom-'))editPriority(strategy,section);
  if(strategy.id?.startsWith('custom-')){
   const actions=document.createElement('div');actions.className='ds-strategy-compact-actions';
   const edit=document.createElement('button');edit.type='button';edit.textContent=strategyText('edit');edit.addEventListener('click',()=>startEditStrategy(strategy));
   const remove=document.createElement('button');remove.type='button';remove.className='ds-strategy-delete';remove.textContent=strategyText('delete');remove.addEventListener('click',()=>deletePersonalStrategy(strategy));
   actions.append(edit,remove);card.append(actions);
  }
  el.append(card);
 }
 const add=document.createElement('button');add.type='button';add.className='ds-strategy-card ds-strategy-add';
 const plus=document.createElement('span');plus.className='ds-strategy-plus';plus.textContent='+';
 const title=document.createElement('strong');title.textContent=strategyText('new');add.append(plus,title);
 add.addEventListener('click',()=>{resetStrategyEditor();$('ds-strategy-status').textContent='';openStrategyEditor();});el.append(add);
}
async function deletePersonalStrategy(st){
if(!canManageDS())return;
const status=$('ds-strategy-status');const ctx=window.ACCPreviewReadContext?.()||{};
if(!st.id?.startsWith('custom-')||!ctx.client||!ctx.allianceId){status.textContent=strategyText('cannotDelete');return}
if(!window.confirm(strategyText('deleteConfirm',{name:st.name})))return;
status.textContent=strategyText('deleting');
try{const {error}=await ctx.client.rpc('acc_ds_delete_strategy',{p_alliance_id:ctx.allianceId,p_strategy_id:st.id,p_expected_revision:st.revision||1});if(error)throw error;
if(editingStrategy?.id===st.id){resetStrategyEditor();closeStrategyEditor()}
await syncSharedStrategies();status.textContent=strategyText('deleted')}
catch(error){status.textContent=strategyText('deleteFailed')}}
function openStrategyEditor(){const editor=$('ds-strategy-editor');editor.hidden=false;editor.scrollIntoView({behavior:'smooth',block:'start'});}
function closeStrategyEditor(){const editor=$('ds-strategy-editor');editor.hidden=true;}
function startEditStrategy(st){if(!canManageDS())return;const ctx=window.ACCPreviewReadContext?.()||{};if(!ctx.allianceId||!st.id?.startsWith('custom-'))return;editingStrategy={id:st.id,revision:st.revision||1,allianceId:ctx.allianceId};$('ds-strategy-name').value=st.name||'';$('ds-strategy-why').value=st.why||'';for(const [field,phase] of [['ds-strategy-phase1','start_0_10'],['ds-strategy-phase2','middle_10_25'],['ds-strategy-phase3','final_25_30']])$(field).value=st.descriptions?.[phase]||'';writePriority(wholeStrategyRanking(st));$('ds-strategy-editor-title').textContent=strategyText('editShared');$('ds-strategy-submit').textContent=strategyText('saveChanges');$('ds-strategy-cancel').hidden=false;$('ds-strategy-status').textContent=strategyText('revision',{revision:editingStrategy.revision});$('ds-strategy-advanced').open=false;refreshQuickStrategySummary();openStrategyEditor()}
function resetStrategyEditor(){editingStrategy=null;$('ds-strategy-form').reset();writePriority([]);$('ds-strategy-editor-title').textContent=strategyText('newShared');$('ds-strategy-submit').textContent=strategyText('create');$('ds-strategy-cancel').hidden=false;$('ds-strategy-advanced').open=false;initQuickStrategyPicker();applyStrategyBase($('ds-strategy-base').value||'balanced');}
function initStrategyQuotas(){const container=$('ds-strategy-quotas');if(!container)return;container.replaceChildren();
 const buildings=window.ACCTactical?.BUILDINGS||{};
 for(const [phase,label] of [['all',quickSt('priorityLegend')]]){
  const group=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=label;group.append(legend);
  const wrap=document.createElement('div');wrap.className='ds-priority-list';wrap.dataset.priorityPhase=phase;group.append(wrap);
  Object.keys(buildings).forEach((key,index)=>{
   const row=document.createElement('div');row.className='ds-priority-row';row.dataset.building=key;row.dataset.originalIndex=index;
   const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.addEventListener('change',refreshQuickStrategySummary);
   const name=document.createElement('span');name.dataset.priorityBuilding=key;name.textContent=strategyBuildingName(key);label.append(check,name);row.append(label);
   for(const [direction,symbol] of [[-1,'↑'],[1,'↓']]){const button=document.createElement('button');button.type='button';button.className='ds-priority-move';button.textContent=symbol;button.setAttribute('aria-label',symbol+' '+strategyBuildingName(key));button.onclick=()=>{const sibling=direction<0?row.previousElementSibling:row.nextElementSibling;if(!sibling)return;if(direction<0)wrap.insertBefore(row,sibling);else wrap.insertBefore(sibling,row);refreshQuickStrategySummary()};row.append(button)}
   wrap.append(row);
  });container.append(group);
 }
}
async function savePersonalStrategy(e){e.preventDefault();if(!canManageDS())return;const st={id:editingStrategy?.id||'custom-'+(globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2)),name:$('ds-strategy-name').value.trim(),why:$('ds-strategy-why').value.trim()||strategyReason(window.ACCTactical?.STRATEGIES?.find(x=>x.id===$('ds-strategy-base').value)||window.ACCTactical?.STRATEGIES?.[0]||{})||$('ds-strategy-name').value.trim(),descriptions:{start_0_10:$('ds-strategy-phase1').value.trim(),middle_10_25:$('ds-strategy-phase2').value.trim(),final_25_30:$('ds-strategy-phase3').value.trim(),priority_order:{}},phases:{start_0_10:{},middle_10_25:{},final_25_30:{}}};const priority=readPriority();st.descriptions.priority_order.all=priority;for(const phase of window.ACCTactical.PHASES){const allowed=priority.filter(k=>!({start_0_10:['silo','arsenal','mercenary','boxes'],middle_10_25:['boxes'],final_25_30:[]}[phase]||[]).includes(k));st.descriptions.priority_order[phase]=allowed;st.phases[phase]=window.ACCTactical.quotaFromPriority(allowed,phase)||{}}const status=$('ds-strategy-status');if(!window.ACCTactical.validCustomStrategy(st)){status.textContent=strategyText('invalidQuota');return}const ctx=window.ACCPreviewReadContext?.()||{};if(!ctx.client||!ctx.allianceId){status.textContent=strategyText('joinToSave');return}if(editingStrategy&&editingStrategy.allianceId!==ctx.allianceId){status.textContent=strategyText('allianceChanged');return}const expectedRevision=editingStrategy?.revision||0;const button=e.target.querySelector('[type=submit]');if(button)button.disabled=true;status.textContent=strategyText('saving');try{const {error}=await ctx.client.rpc('acc_ds_save_strategy',{p_alliance_id:ctx.allianceId,p_strategy:st,p_expected_revision:expectedRevision});if(error)throw error;resetStrategyEditor();closeStrategyEditor();await syncSharedStrategies();status.textContent=expectedRevision?strategyText('savedEdit'):strategyText('savedNew')}catch(error){status.textContent=(String(error.message||'').includes('revision conflict')?strategyText('revisionConflict'):strategyText('saveFailed'))}finally{if(button)button.disabled=false}}
let lastAlliance=null,requestCounter=0;
async function syncSharedStrategies(){const ctx=window.ACCPreviewReadContext?.()||{};const aid=ctx.allianceId||null;if(lastAlliance!==aid){window.ACCTactical?.clearCustomStrategies?.();lastAlliance=aid;editingStrategy=null;closeStrategyEditor();renderStrategies();window.ACCLineups?.refreshStrategies?.()}if(!ctx.client||!aid)return;const token=++requestCounter;const status=$('ds-strategy-status');const {data,error}=await ctx.client.from('acc_ds_strategies').select('id,name,why,descriptions,phases,revision').eq('alliance_id',aid).order('updated_at',{ascending:false});if(token!==requestCounter||window.ACCPreviewReadContext?.().allianceId!==aid)return;if(error){if(status)status.textContent=strategyText('libraryFailed');return}window.ACCTactical?.clearCustomStrategies?.();lastAlliance=aid;for(const x of data||[])window.ACCTactical?.upsertCustomStrategy?.(x);renderStrategies();window.ACCLineups?.refreshStrategies?.();}
window.ACCSyncSharedStrategies=syncSharedStrategies;
// Refresh editor labels in place: never rebuild the quota form when changing language.
function refreshStrategyEditorLanguage(){
 const title=$('ds-strategy-editor-title'),submit=$('ds-strategy-submit');
 if(title)title.textContent=strategyText(editingStrategy?'editShared':'newShared');
 if(submit)submit.textContent=strategyText(editingStrategy?'saveChanges':'create');
 const phases=['start_0_10','middle_10_25','final_25_30'];
 document.querySelectorAll('#ds-strategy-quotas fieldset').forEach((fieldset,i)=>{
  const legend=fieldset.querySelector('legend');if(legend)legend.textContent=quickSt('priorityLegend');
  fieldset.querySelectorAll('[data-priority-building]').forEach(label=>label.textContent=strategyBuildingName(label.dataset.priorityBuilding));
 });
}
// The explicit Back buttons follow the ACC section hierarchy, never browser visit history.
// Replace the current DS sub-route so a previous unrelated page cannot appear.
window.ACCDSBackToMenu=()=>{
 if(active==='menu')return false;
 active='menu';
 rememberDSStep('menu');
 const state=history.state;
 if(state?.accRoute&&state.page==='ds')history.replaceState({...state,dsStep:'menu'},'',location.href);
 update();
 return true;
};
function dsNavigate(step){
 if(step!=="menu"&&!steps.includes(step))return;
 if(!allowedDSStep(step))return;
 if(step===active)return;
 const state=history.state;
 if(state?.accRoute&&state.page==='ds'){
  // Keep one DS menu anchor. Switching DS modules replaces the active sub-route:
  // browser Back goes to the DS menu rather than cycling through visited modules.
  const next={...state,dsStep:step};
  if(active==='menu')history.pushState(next,'',location.href);
  else history.replaceState(next,'',location.href);
 }
 active=step;rememberDSStep(step);update();
}
window.addEventListener('popstate',event=>{
 const state=event.state;
 if(state?.accRoute&&state.page==='ds'){
  const step=state.dsStep;
  active=(step==='menu'||steps.includes(step))&&allowedDSStep(step)?step:'menu';
 }else active='menu';
 rememberDSStep(active);update();
});
function initialize(){if(!$('ds-flow-description'))return;const liveStart=$('ds-live-start-formations');if(liveStart)liveStart.onclick=()=>dsNavigate('formations');initStrategyQuotas();initQuickStrategyPicker();applyStrategyBase($('ds-strategy-base').value||'balanced');refreshQuickStrategyLabels();$('ds-strategy-quotas').addEventListener('input',refreshQuickStrategySummary);$('ds-strategy-form').onsubmit=savePersonalStrategy;$('ds-strategy-cancel').onclick=()=>{resetStrategyEditor();closeStrategyEditor();$('ds-strategy-status').textContent=''};document.querySelectorAll('[data-ds-step]').forEach(btn=>{btn.onclick=()=>dsNavigate(btn.dataset.dsStep)});update();for(const el of [$('lang'),$('lang-app')])el?.addEventListener('change',()=>setTimeout(update,0));new MutationObserver(()=>{update();refreshStrategyEditorLanguage();refreshQuickStrategyLabels()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});for(const id of ['roster-filter-rank','roster-filter-type','roster-filter-acc'])$(id)?.addEventListener('change',()=>document.getElementById('roster-search')?.dispatchEvent(new Event('input',{bubbles:true})));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);else initialize();
})();