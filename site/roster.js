/* ACC Members: one Last War roster, optionally linked to ACC alliance memberships. */
(()=>{'use strict';
const $=id=>document.getElementById(id), LIMIT=100;
const tr={
 it:{intro:'Unica lista dei giocatori Last War. Il badge ACC indica un account collegato e ancora membro di questa alleanza.',search:'Cerca nickname',add:'Aggiungi giocatore',export:'Esporta Excel',import:'Importa Excel',template:'Modello Excel',total:'Giocatori',name:'Nickname',rank:'Rango Last War',power:'Potenza T1',type:'Tipo T1',link:'Collega account ACC',noAccount:'Non registrato',registered:'✓ ACC registrato',unregistered:'Non registrato ACC',actions:'Azioni',save:'Salva',cancel:'Annulla',edit:'Modifica',remove:'Elimina',empty:'Nessun giocatore presente. Aggiungi i membri Last War dell’alleanza.',read:'Solo R4/R5 possono gestire l’elenco e collegare gli account.',noDb:'La tabella Membri richiede ancora l’aggiornamento dello schema su acc-test.',error:'Impossibile caricare la lista.',confirmDelete:'Rimuovere questo giocatore dalla lista?',confirmImport:'Importare {n} nuovi giocatori? I duplicati saranno ignorati.',importSummary:'Importati {n} giocatori; ignorati {skipped} duplicati.',importErr:'Importazione non riuscita',valid:'Nickname unico (1–64 caratteri), rango R1–R5 e potenza T1 valida.',exists:'Nickname già presente.',used:'Account ACC già collegato a un altro giocatore.',saved:'Giocatore salvato.',deleted:'Giocatore rimosso.',none:'Nessuno',mixed:'Mista',tank:'Carri',aircraft:'Aerei',missile:'Missili',loading:'Caricamento…',badge:'MEMBRI LAST WAR',fileHelp:'Excel R4/R5: aggiorna rango, potenza e tipo T1 dei membri esistenti e aggiunge i nuovi. Celle vuote = conserva i dati. Account ACC solo informativo.',max:'Massimo 100 membri.',manage:'Gestisci account ACC',accRank:'Rango su ACC',accName:'Nickname dichiarato su ACC',accSaved:'Account ACC aggiornato.',accTools:'Account ACC',accToolsHint:'Modifica il tuo nickname ACC o gestisci gli account non ancora collegati, senza una seconda lista membri.',accUnlinked:'Gestisci account non collegato',accChoose:'Seleziona account',accChecking:'Verifica ACC…',accUnavailable:'ACC non verificabile'},
 en:{intro:'One Last War player list. The ACC badge identifies an explicitly linked account that still belongs to this alliance.',search:'Search nickname',add:'Add player',export:'Export Excel',import:'Import Excel',template:'Excel template',total:'Players',name:'Nickname',rank:'Last War rank',power:'T1 power',type:'T1 type',link:'Link ACC account',noAccount:'Not registered',registered:'✓ ACC registered',unregistered:'Not registered on ACC',actions:'Actions',save:'Save',cancel:'Cancel',edit:'Edit',remove:'Remove',empty:'No players yet. Add your Last War alliance members.',read:'Only R4/R5 officers can manage players and link ACC accounts.',noDb:'The Members database schema still needs updating on acc-test.',error:'Unable to load the roster.',confirmDelete:'Remove this game player?',confirmImport:'Import {n} players? Duplicate names will be skipped.',importSummary:'Imported {n}; skipped {skipped} duplicates.',importErr:'Import failed',valid:'Unique nickname (1–64 characters), rank R1–R5 and valid T1 power required.',exists:'Nickname already exists.',used:'ACC account already linked to another player.',saved:'Player saved.',deleted:'Player removed.',none:'None',mixed:'Mixed',tank:'Tanks',aircraft:'Aircraft',missile:'Missiles',loading:'Loading…',badge:'LAST WAR MEMBERS',fileHelp:'Excel for R4/R5: update existing ranks, T1 power/types or add new players. Blank cells preserve saved values. ACC status is read-only.',max:'Maximum 100 players.',manage:'Manage ACC account',accRank:'ACC rank',accName:'ACC declared game name',accSaved:'ACC account updated.',accTools:'ACC accounts',accToolsHint:'Edit your own ACC nickname or manage an unlinked ACC account. The Last War roster remains a single list.',accUnlinked:'Manage unlinked account',accChoose:'Choose account',accChecking:'Checking ACC…',accUnavailable:'ACC status unavailable'},
 fr:{intro:'Liste unique des joueurs Last War, avec indication des comptes ACC explicitement associés.',search:'Rechercher un pseudo',add:'Ajouter un joueur',export:'Exporter Excel',import:'Importer Excel',template:'Modèle Excel',total:'Joueurs',name:'Pseudo',rank:'Rang Last War',power:'Puissance T1',type:'Type T1',link:'Lier un compte ACC',noAccount:'Non inscrit',registered:'✓ Inscrit ACC',unregistered:'Non inscrit ACC',actions:'Actions',save:'Enregistrer',cancel:'Annuler',edit:'Modifier',remove:'Supprimer',empty:'Aucun joueur dans la liste.',read:'Gestion réservée aux R4/R5.',noDb:'Le schéma Membres doit encore être mis à jour sur acc-test.',error:'Impossible de charger la liste.',confirmDelete:'Retirer ce joueur ?',confirmImport:'Importer {n} joueurs ? Doublons ignorés.',importSummary:'{n} importés, {skipped} doublons ignorés.',importErr:'Échec de l’import',valid:'Vérifiez le pseudo, le rang et la puissance T1.',exists:'Pseudo déjà présent.',used:'Compte ACC déjà associé à un autre joueur.',saved:'Joueur enregistré.',deleted:'Joueur retiré.',none:'Aucun',mixed:'Mixte',tank:'Chars',aircraft:'Avions',missile:'Missiles',loading:'Chargement…',badge:'MEMBRES LAST WAR',fileHelp:'Import .xlsx : pseudo, rang, puissance T1, type T1. Statut ACC informatif.',max:'Maximum 100 joueurs.',manage:'Gérer compte ACC',accRank:'Rang ACC',accName:'Pseudo déclaré sur ACC',accSaved:'Compte ACC mis à jour.',accTools:'Comptes ACC',accToolsHint:'Modifiez votre pseudo ACC ou gérez un compte non associé, sans seconde liste de membres.',accUnlinked:'Gérer un compte non associé',accChoose:'Choisir un compte',accChecking:'Vérification ACC…',accUnavailable:'Statut ACC indisponible'},
 es:{intro:'Lista única de jugadores Last War, con indicador de cuentas ACC vinculadas.',search:'Buscar apodo',add:'Añadir jugador',export:'Exportar Excel',import:'Importar Excel',template:'Plantilla Excel',total:'Jugadores',name:'Apodo',rank:'Rango Last War',power:'Potencia T1',type:'Tipo T1',link:'Vincular cuenta ACC',noAccount:'No registrado',registered:'✓ Registrado ACC',unregistered:'No registrado en ACC',actions:'Acciones',save:'Guardar',cancel:'Cancelar',edit:'Editar',remove:'Eliminar',empty:'No hay jugadores todavía.',read:'Solo R4/R5 pueden administrar jugadores y cuentas.',noDb:'El esquema Miembros aún debe actualizarse en acc-test.',error:'No se puede cargar la lista.',confirmDelete:'¿Quitar a este jugador?',confirmImport:'¿Importar {n} jugadores? Se omitirán duplicados.',importSummary:'Importados {n}; duplicados {skipped}.',importErr:'Error de importación',valid:'Comprueba apodo único, rango y potencia T1.',exists:'Apodo ya existe.',used:'Cuenta ACC vinculada a otro jugador.',saved:'Jugador guardado.',deleted:'Jugador eliminado.',none:'Ninguno',mixed:'Mixto',tank:'Tanques',aircraft:'Aéreos',missile:'Misiles',loading:'Cargando…',badge:'MIEMBROS LAST WAR',fileHelp:'Importa .xlsx: apodo, rango, potencia y tipo T1. El estado ACC es informativo.',max:'Máximo 100 jugadores.',manage:'Administrar cuenta ACC',accRank:'Rango ACC',accName:'Apodo declarado en ACC',accSaved:'Cuenta ACC actualizada.',accTools:'Cuentas ACC',accToolsHint:'Edita tu apodo ACC o administra una cuenta no vinculada, sin una segunda lista de miembros.',accUnlinked:'Gestionar cuenta no vinculada',accChoose:'Seleccionar cuenta',accChecking:'Verificando ACC…',accUnavailable:'Estado ACC no disponible'},
 de:{intro:'Eine Last-War-Mitgliederliste. Das ACC-Symbol zeigt explizit verknüpfte Allianz-Konten.',search:'Nickname suchen',add:'Spieler hinzufügen',export:'Excel exportieren',import:'Excel importieren',template:'Excel-Vorlage',total:'Spieler',name:'Nickname',rank:'Last-War-Rang',power:'T1-Stärke',type:'T1-Typ',link:'ACC-Konto verknüpfen',noAccount:'Nicht registriert',registered:'✓ ACC registriert',unregistered:'Nicht bei ACC registriert',actions:'Aktionen',save:'Speichern',cancel:'Abbrechen',edit:'Bearbeiten',remove:'Entfernen',empty:'Noch keine Spieler.',read:'Nur R4/R5 dürfen die Liste bearbeiten.',noDb:'Das Mitgliederschema muss auf acc-test noch aktualisiert werden.',error:'Spielerliste konnte nicht geladen werden.',confirmDelete:'Spieler entfernen?',confirmImport:'{n} Spieler importieren? Duplikate werden übersprungen.',importSummary:'{n} importiert, {skipped} übersprungen.',importErr:'Import fehlgeschlagen',valid:'Nickname, Rang und T1-Stärke prüfen.',exists:'Nickname bereits vorhanden.',used:'ACC-Konto bereits einem anderen Spieler zugeordnet.',saved:'Spieler gespeichert.',deleted:'Spieler entfernt.',none:'Keine',mixed:'Gemischt',tank:'Panzer',aircraft:'Flugzeuge',missile:'Raketen',loading:'Laden…',badge:'LAST-WAR-MITGLIEDER',fileHelp:'XLSX: Nickname, Rang, T1-Stärke, T1-Typ. ACC-Status nur zur Information.',max:'Maximal 100 Spieler.',manage:'ACC-Konto verwalten',accRank:'ACC-Rang',accName:'ACC-Spielername',accSaved:'ACC-Konto aktualisiert.',accTools:'ACC-Konten',accToolsHint:'Bearbeite deinen ACC-Namen oder verwalte ein unverknüpftes Konto, ohne zweite Mitgliederliste.',accUnlinked:'Unverknüpftes Konto verwalten',accChoose:'Konto auswählen',accChecking:'ACC wird geprüft…',accUnavailable:'ACC-Status nicht verfügbar'}
};
let restoreSelectedId='',allowNewAfterReview='';
let context=()=>({}),getClient=()=>null,refreshAccounts=()=>Promise.resolve(),items=[],accounts=[],currentAlliance=null,busy=false,accountsLoaded=false,accountsError=false,rosterRequest=0,linkRequests=[],aliasesById=new Map(),aliasEnabled=false;
const l=()=>document.documentElement.lang||'it',t=k=>(tr[l()]||tr.it)[k]||tr.it[k]||k;
const extraRosterTranslations={"it": {"onlyR5": "È consentito un solo R5 per alleanza. Usa il trasferimento della leadership.", "onlyR4": "Limite raggiunto: massimo 10 R4 per alleanza.", "only100": "Limite raggiunto: massimo 100 membri attivi.", "linkTip": "Il collegamento richiede una sola conferma: del giocatore oppure di un R4/R5.", "linkButton": "Collega ACC", "archiveButton": "Elimina", "virtual": "Account ACC · scheda da collegare", "unauthorized": "Non autorizzato.", "archiveConfirm": "Eliminare {name} dai membri attivi? I dati storici Desert Storm saranno conservati. Se l’account ACC è collegato, perderà l’accesso a questa alleanza. La scheda potrà essere riattivata al rientro.", "removeConfirm": "Rimuovere {name} dall’alleanza? L’account ACC personale non verrà eliminato. I dati storici Desert Storm saranno protetti.", "cannotRemove": "Non puoi rimuovere il leader, te stesso o un altro R4.", "linkConfirm": "Collegare {name} all’account selezionato? Se esiste già una scheda ACC, i dati compatibili saranno uniti. I conflitti Desert Storm possono impedire l’operazione.", "linkDialog": "Collega scheda giocatore", "linkDialogHint": "Seleziona l’account ACC da collegare alla scheda {name}. Il giocatore riceverà una proposta da accettare o rifiutare.", "linkSubmit": "Invia proposta", "linkSuccess": "Account ACC collegato correttamente.", "linkPending": "Richiesta creata ma non confermata. Controlla le richieste in attesa.", "linkFailed": "Collegamento non completato. La richiesta rimane in attesa.", "linkPendingBanner": "Richiesta di collegamento in attesa di approvazione.", "possibleMatch": "Possibile corrispondenza ({score}%) · Verifica il collegamento", "approvalCount": "{count} richieste di collegamento in attesa · Esamina"}, "en": {"onlyR5": "Only one R5 is allowed per alliance. Use leadership transfer.", "onlyR4": "Limit reached: maximum 10 R4 per alliance.", "only100": "Limit reached: maximum 100 active members.", "linkTip": "ACC links require a request and R4/R5 approval.", "linkButton": "Link ACC", "archiveButton": "Remove", "virtual": "ACC account · player record needs linking", "unauthorized": "Not authorized.", "archiveConfirm": "Remove {name} from active members? Desert Storm history will be preserved. A linked ACC account will lose access to this alliance. The player record can be restored when they rejoin.", "removeConfirm": "Remove {name} from the alliance? Their personal ACC account will not be deleted. Desert Storm history will be protected.", "cannotRemove": "You cannot remove the leader, yourself or another R4.", "linkConfirm": "Link {name} to the selected account? If an ACC player record already exists, compatible data will be merged. Desert Storm conflicts may block this action.", "linkDialog": "Link player record", "linkDialogHint": "Select the ACC account to link to {name}. The player will receive a proposal to accept or decline.", "linkSubmit": "Send proposal", "linkSuccess": "ACC account linked successfully.", "linkPending": "Request created but not approved. Check pending requests.", "linkFailed": "Link not completed. The request remains pending.", "linkPendingBanner": "Link request awaiting approval.", "possibleMatch": "Possible match ({score}%) · Verify link", "approvalCount": "{count} pending link requests · Review"}, "fr": {"onlyR5": "Un seul R5 est autorisé par alliance. Utilisez le transfert de direction.", "onlyR4": "Limite atteinte : 10 R4 maximum par alliance.", "only100": "Limite atteinte : 100 membres actifs maximum.", "linkTip": "Les liens ACC nécessitent une demande et l’approbation R4/R5.", "linkButton": "Lier ACC", "archiveButton": "Retirer", "virtual": "Compte ACC · fiche joueur à associer", "unauthorized": "Non autorisé.", "archiveConfirm": "Retirer {name} des membres actifs ? L’historique Desert Storm sera conservé. Le compte ACC associé perdra l’accès à cette alliance. La fiche pourra être réactivée au retour.", "removeConfirm": "Retirer {name} de l’alliance ? Son compte ACC personnel ne sera pas supprimé. L’historique Desert Storm sera protégé.", "cannotRemove": "Vous ne pouvez pas retirer le chef, vous-même ou un autre R4.", "linkConfirm": "Associer {name} au compte sélectionné ? Si une fiche ACC existe déjà, les données compatibles seront fusionnées. Des conflits Desert Storm peuvent bloquer l’opération.", "linkDialog": "Associer une fiche joueur", "linkDialogHint": "Sélectionnez le compte ACC à associer à {name}. Le joueur recevra une proposition à accepter ou refuser.", "linkSubmit": "Envoyer la proposition", "linkSuccess": "Compte ACC associé avec succès.", "linkPending": "Demande créée mais non approuvée. Consultez les demandes en attente.", "linkFailed": "Association non terminée. La demande reste en attente.", "linkPendingBanner": "Demande d’association en attente d’approbation.", "possibleMatch": "Correspondance possible ({score} %) · Vérifier le lien", "approvalCount": "{count} demandes d’association en attente · Examiner"}, "es": {"onlyR5": "Solo se permite un R5 por alianza. Usa la transferencia de liderazgo.", "onlyR4": "Límite alcanzado: máximo 10 R4 por alianza.", "only100": "Límite alcanzado: máximo 100 miembros activos.", "linkTip": "Los vínculos ACC requieren solicitud y aprobación R4/R5.", "linkButton": "Vincular ACC", "archiveButton": "Eliminar", "virtual": "Cuenta ACC · ficha por vincular", "unauthorized": "No autorizado.", "archiveConfirm": "¿Eliminar a {name} de los miembros activos? Se conservará el historial de Desert Storm. La cuenta ACC vinculada perderá acceso a esta alianza. La ficha podrá reactivarse al regresar.", "removeConfirm": "¿Eliminar a {name} de la alianza? Su cuenta ACC personal no se eliminará. El historial de Desert Storm quedará protegido.", "cannotRemove": "No puedes eliminar al líder, a ti mismo ni a otro R4.", "linkConfirm": "¿Vincular a {name} con la cuenta seleccionada? Si ya existe una ficha ACC, se fusionarán los datos compatibles. Los conflictos de Desert Storm pueden impedirlo.", "linkDialog": "Vincular ficha de jugador", "linkDialogHint": "Selecciona la cuenta ACC para vincularla a {name}. El jugador recibirá una propuesta para aceptar o rechazar.", "linkSubmit": "Enviar propuesta", "linkSuccess": "Cuenta ACC vinculada correctamente.", "linkPending": "Solicitud creada pero no aprobada. Revisa las solicitudes pendientes.", "linkFailed": "Vínculo no completado. La solicitud sigue pendiente.", "linkPendingBanner": "Solicitud de vínculo pendiente de aprobación.", "possibleMatch": "Posible coincidencia ({score} %) · Verificar vínculo", "approvalCount": "{count} solicitudes de vínculo pendientes · Revisar"}, "de": {"onlyR5": "Pro Allianz ist nur ein R5 erlaubt. Nutze die Führungsübertragung.", "onlyR4": "Limit erreicht: maximal 10 R4 pro Allianz.", "only100": "Limit erreicht: maximal 100 aktive Mitglieder.", "linkTip": "ACC-Verknüpfungen erfordern eine Anfrage und R4/R5-Freigabe.", "linkButton": "ACC verknüpfen", "archiveButton": "Entfernen", "virtual": "ACC-Konto · Spielerprofil muss verknüpft werden", "unauthorized": "Nicht berechtigt.", "archiveConfirm": "{name} aus den aktiven Mitgliedern entfernen? Der Desert-Storm-Verlauf bleibt erhalten. Das verknüpfte ACC-Konto verliert den Zugang zu dieser Allianz. Das Profil kann bei Rückkehr reaktiviert werden.", "removeConfirm": "{name} aus der Allianz entfernen? Das persönliche ACC-Konto wird nicht gelöscht. Der Desert-Storm-Verlauf bleibt geschützt.", "cannotRemove": "Du kannst den Anführer, dich selbst oder einen anderen R4 nicht entfernen.", "linkConfirm": "{name} mit dem ausgewählten Konto verknüpfen? Bestehende ACC-Spielerdaten werden nach Möglichkeit zusammengeführt. Desert-Storm-Konflikte können dies verhindern.", "linkDialog": "Spielerprofil verknüpfen", "linkDialogHint": "Wähle das ACC-Konto für {name}. Der Spieler erhält einen Vorschlag zum Annehmen oder Ablehnen.", "linkSubmit": "Vorschlag senden", "linkSuccess": "ACC-Konto erfolgreich verknüpft.", "linkPending": "Anfrage erstellt, aber nicht bestätigt. Prüfe die offenen Anfragen.", "linkFailed": "Verknüpfung nicht abgeschlossen. Die Anfrage bleibt offen.", "linkPendingBanner": "Verknüpfungsanfrage wartet auf Freigabe.", "possibleMatch": "Mögliche Übereinstimmung ({score} %) · Verknüpfung prüfen", "approvalCount": "{count} offene Verknüpfungsanfragen · Prüfen"}};
const extraRosterText=(key,vars={})=>{const lang=(document.documentElement.lang||"it").slice(0,2);let value=(extraRosterTranslations[lang]||extraRosterTranslations.it)[key]||extraRosterTranslations.it[key]||key;for(const [k,v] of Object.entries(vars))value=value.replaceAll("{"+k+"}",String(v));return value;};

const leadershipI18n={
 it:{button:'Trasferisci leadership',tip:'Nomina questo R4 nuovo leader R5 e diventa R4',missing:'Impossibile verificare la scheda del leader attuale.',question:'Trasferire la leadership a {name}?',owner:'proprietario',manager:'manager',warning:'Perderai immediatamente i permessi di proprietario.',prompt:'Conferma definitiva: scrivi {word} per nominare {name} nuovo R5.',word:'TRASFERISCI',invalid:'Trasferimento annullato: conferma non valida.',success:'Leadership trasferita a {name}. Il tuo rango è ora R4. Aggiorna la pagina se i permessi non risultano aggiornati.',failed:'Trasferimento non riuscito: '},
 en:{button:'Transfer leadership',tip:'Make this R4 the new R5 leader and become R4',missing:'Unable to verify the current leader’s player record.',question:'Transfer leadership to {name}?',owner:'owner',manager:'manager',warning:'You will immediately lose owner permissions.',prompt:'Final confirmation: type {word} to make {name} the new R5.',word:'TRANSFER',invalid:'Transfer cancelled: invalid confirmation.',success:'Leadership transferred to {name}. Your rank is now R4. Refresh the page if permissions have not updated.',failed:'Leadership transfer failed: '},
 fr:{button:'Transférer le leadership',tip:'Nommer ce R4 chef R5 et devenir R4',missing:'Impossible de vérifier la fiche du chef actuel.',question:'Transférer le leadership à {name} ?',owner:'propriétaire',manager:'gestionnaire',warning:'Vous perdrez immédiatement les droits de propriétaire.',prompt:'Confirmation finale : saisissez {word} pour nommer {name} R5.',word:'TRANSFÉRER',invalid:'Transfert annulé : confirmation incorrecte.',success:'Leadership transféré à {name}. Votre rang est désormais R4. Actualisez la page si les droits ne sont pas à jour.',failed:'Échec du transfert : '},
 es:{button:'Transferir liderazgo',tip:'Convertir a este R4 en líder R5 y pasar a R4',missing:'No se puede verificar la ficha del líder actual.',question:'¿Transferir el liderazgo a {name}?',owner:'propietario',manager:'administrador',warning:'Perderás inmediatamente los permisos de propietario.',prompt:'Confirmación final: escribe {word} para nombrar a {name} nuevo R5.',word:'TRANSFERIR',invalid:'Transferencia cancelada: confirmación incorrecta.',success:'Liderazgo transferido a {name}. Tu rango ahora es R4. Actualiza la página si los permisos no se han actualizado.',failed:'Error al transferir el liderazgo: '},
 de:{button:'Führung übertragen',tip:'Diesen R4 zum neuen R5 ernennen und selbst R4 werden',missing:'Der aktuelle Anführer konnte nicht überprüft werden.',question:'Führung an {name} übertragen?',owner:'Eigentümer',manager:'Manager',warning:'Du verlierst sofort deine Eigentümerrechte.',prompt:'Letzte Bestätigung: Gib {word} ein, um {name} zum neuen R5 zu ernennen.',word:'ÜBERTRAGEN',invalid:'Übertragung abgebrochen: ungültige Bestätigung.',success:'Führung an {name} übertragen. Dein Rang ist jetzt R4. Lade die Seite neu, falls die Rechte noch nicht aktualisiert wurden.',failed:'Übertragung fehlgeschlagen: '}
};
const lead=(key,vars={})=>{const lang=l().toLowerCase().split('-')[0];let value=(leadershipI18n[lang]||leadershipI18n.it)[key]||leadershipI18n.it[key]||key;for(const [k,v] of Object.entries(vars))value=value.replaceAll('{'+k+'}',String(v));return value;};

const aliasLabels={it:{pastNames:'Nickname precedenti',migration:'Nickname salvato. Per conservare gli alias applica prima la migrazione SQL V5.52.',saveFailed:'Nickname salvato, ma alias non aggiornati. Controlla i permessi e la migrazione.',invalid:'Ogni alias deve avere massimo 64 caratteri.'},en:{pastNames:'Previous nicknames',migration:'Nickname saved. Apply the V5.52 SQL migration to store aliases.',saveFailed:'Nickname saved, but aliases were not updated.',invalid:'Aliases must be at most 64 characters.'},fr:{pastNames:'Anciens pseudos',migration:'Pseudo enregistré. Installez la migration SQL V5.52 pour les alias.',saveFailed:'Pseudo enregistré, alias non mis à jour.',invalid:'64 caractères maximum par alias.'},es:{pastNames:'Apodos anteriores',migration:'Apodo guardado. Aplica la migración SQL V5.52.',saveFailed:'Apodo guardado, alias sin actualizar.',invalid:'Máximo 64 caracteres por alias.'},de:{pastNames:'Frühere Namen',migration:'Name gespeichert. SQL-Migration V5.52 für Aliasse erforderlich.',saveFailed:'Name gespeichert, Aliasse nicht aktualisiert.',invalid:'Maximal 64 Zeichen pro Alias.'}};
const aliasText=k=>(aliasLabels[l()]||aliasLabels.it)[k]||aliasLabels.it[k];
// T1 is stored as an integer of actual troop power, never as a fractional DB number.
// The editing form accepts millions as 32.25 / 32,25; Excel follows the same rule.
const t1PowerHelp={it:'Inserisci la potenza in milioni, con massimo due cifre decimali.',en:'Enter power in millions, using up to two decimal places.',fr:'Saisissez la puissance en millions, avec deux décimales maximum.',es:'Introduce la potencia en millones, con un máximo de dos decimales.',de:'Stärke in Millionen eingeben, mit maximal zwei Dezimalstellen.'};
function parseT1PowerInput(raw){
 const value=String(raw??'').replace(/\s/g,'');
 if(!value||!/^\d+(?:[.,]\d{1,6})?$/.test(value))throw Error(t('valid'));
 const number=Number(value.replace(',','.'));
 const power=number>0&&number<1000?Math.round(number*1e6):number;
 if(!Number.isSafeInteger(power)||power<0||power>999999999999)throw Error(t('valid'));
 return power;
}
function editT1PowerValue(power){
 const n=Number(power||0);
 return Number.isSafeInteger(n)&&n>=1000000&&n<1000000000?String(n/1e6):String(n);
}

const archiveI18n={"it":{"archive":"Schede archiviate","searchArchive":"Cerca una scheda archiviata","searchHint":"Cerca per nickname attuale o precedente. Il ripristino conserva lo storico e non ricollega l’account ACC.","match":"Possibile giocatore già presente nello storico","exact":"Nickname già presente in una scheda archiviata.","restore":"Ripristina scheda","new":"Crea nuovo giocatore","cancel":"Annulla","none":"Nessuna scheda archiviata trovata.","selected":"Scheda archiviata selezionata: {name}. Verifica i dati e salva per ripristinarla.","confirm":"Ripristinare la scheda di {name} mantenendo lo storico originale? Il vecchio collegamento ACC NON verrà recuperato.","success":"Scheda ripristinata con ID e storico originali. Il collegamento ACC resta disattivato.","loadFail":"Impossibile verificare le schede archiviate. Nessun nuovo giocatore creato.","restoreFail":"Ripristino non riuscito. Nessuna nuova scheda creata.","matchHint":"Controlla attentamente: nickname simili possono appartenere a giocatori diversi.","notReady":"La funzione di ripristino v6.34 non è ancora installata su acc-test.","noNewExact":"Il nickname corrisponde a una scheda archiviata: ripristina la vecchia scheda anziché duplicarla."},"en":{"archive":"Archived profiles","searchArchive":"Find an archived profile","searchHint":"Search current or previous nicknames. Restoring keeps history but never re-links the ACC account.","match":"Possible player already in history","exact":"Nickname already exists on an archived profile.","restore":"Restore profile","new":"Create a new player","cancel":"Cancel","none":"No archived profiles found.","selected":"Archived profile selected: {name}. Check details and save to restore.","confirm":"Restore {name} and preserve the original history? The ACC account will NOT be re-linked.","success":"Original ID and history restored. ACC link remains disconnected.","loadFail":"Unable to check archived profiles. No new player was created.","restoreFail":"Restore failed. No duplicate created.","matchHint":"Check carefully: similar nicknames may belong to different players.","notReady":"v6.34 restore function is not installed on acc-test.","noNewExact":"The nickname matches an archived profile. Restore it instead of duplicating it."},"fr":{"archive":"Fiches archivées","searchArchive":"Rechercher une fiche archivée","searchHint":"Recherchez les pseudos actuels ou anciens. L’historique est conservé, sans relier le compte ACC.","match":"Joueur potentiellement déjà dans l’historique","exact":"Pseudo déjà associé à une fiche archivée.","restore":"Restaurer la fiche","new":"Créer un nouveau joueur","cancel":"Annuler","none":"Aucune fiche archivée.","selected":"Fiche sélectionnée : {name}. Vérifiez les données et enregistrez.","confirm":"Restaurer {name} et conserver l’historique ? Le compte ACC ne sera PAS relié.","success":"Identifiant et historique restaurés. Compte ACC non relié.","loadFail":"Impossible de vérifier les fiches archivées. Aucun joueur créé.","restoreFail":"Restauration impossible. Aucun doublon créé.","matchHint":"Vérifiez : les pseudos similaires peuvent appartenir à d’autres joueurs.","notReady":"Fonction v6.34 non installée sur acc-test.","noNewExact":"Ce pseudo correspond à une fiche archivée. Restaurez-la."},"es":{"archive":"Fichas archivadas","searchArchive":"Buscar una ficha archivada","searchHint":"Busca nombres actuales o anteriores. Se conserva el historial sin reconectar la cuenta ACC.","match":"Posible jugador ya presente en el historial","exact":"El apodo pertenece a una ficha archivada.","restore":"Restaurar ficha","new":"Crear jugador nuevo","cancel":"Cancelar","none":"No hay fichas archivadas.","selected":"Ficha seleccionada: {name}. Revisa los datos y guarda.","confirm":"¿Restaurar a {name} manteniendo su historial? La cuenta ACC NO se vinculará.","success":"ID e historial restaurados. Cuenta ACC desvinculada.","loadFail":"No se pudieron comprobar las fichas. No se creó ningún jugador.","restoreFail":"Error al restaurar. No se creó duplicado.","matchHint":"Comprueba la identidad: los apodos parecidos pueden ser de personas distintas.","notReady":"La función v6.34 no está instalada en acc-test.","noNewExact":"El apodo coincide con una ficha archivada: restáurala."},"de":{"archive":"Archivierte Profile","searchArchive":"Archiviertes Profil suchen","searchHint":"Aktuelle oder frühere Namen suchen. Verlauf bleibt erhalten, ACC-Konto wird nicht erneut verknüpft.","match":"Spieler möglicherweise im Verlauf vorhanden","exact":"Nickname gehört zu einem archivierten Profil.","restore":"Profil wiederherstellen","new":"Neuen Spieler erstellen","cancel":"Abbrechen","none":"Keine archivierten Profile gefunden.","selected":"Archiviertes Profil gewählt: {name}. Daten prüfen und speichern.","confirm":"{name} mit ursprünglichem Verlauf wiederherstellen? ACC-Konto wird NICHT neu verbunden.","success":"Ursprüngliche ID und Verlauf wiederhergestellt. ACC-Verbindung bleibt getrennt.","loadFail":"Archivprüfung fehlgeschlagen. Kein Spieler erstellt.","restoreFail":"Wiederherstellung fehlgeschlagen. Kein Duplikat erstellt.","matchHint":"Bitte sorgfältig prüfen: ähnliche Namen können verschiedenen Spielern gehören.","notReady":"v6.34-Funktion ist in acc-test noch nicht installiert.","noNewExact":"Nickname gehört zu einem archivierten Profil. Dieses wiederherstellen."}};
const aw=(key,vars={})=>{let v=(archiveI18n[l()]||archiveI18n.it)[key]||archiveI18n.it[key]||key;for(const [k,x] of Object.entries(vars))v=v.replaceAll('{'+k+'}',String(x));return v};
const clean=x=>String(x??'').replace(/\s+/g,' ').trim(),norm=x=>clean(x).toLocaleLowerCase();
const errString=e=>String(e?.message||e||'');
const manager=c=>!!c&&['R4','R5'].includes(c.rank)&&['manager','owner'].includes(c.role);
function validate(x){const p={game_name:clean(x.game_name),rank:x.rank||'R1',t1_power:Number(x.t1_power||0),squad_type:x.squad_type||'',acc_user_id:x.acc_user_id||null};if(!p.game_name||[...p.game_name].length>64||/[\x00-\x1f\x7f]/.test(p.game_name)||!['R1','R2','R3','R4','R5'].includes(p.rank)||!Number.isSafeInteger(p.t1_power)||p.t1_power<0||p.t1_power>999999999999||!['','tank','aircraft','missile','mixed'].includes(p.squad_type))throw Error(t('valid'));return p}
function rankLimitError(rank, excludeId='', additional=[]){
 const roster=[...items.filter(p=>p.id!==excludeId),...additional];
 const count=r=>roster.filter(p=>p.rank===r).length;
 if(rank==='R5'&&count('R5')>=1)return extraRosterText('onlyR5');
 if(rank==='R4'&&count('R4')>=10)return extraRosterText('onlyR4');
 return '';
}
function friendlyError(e){const message=errString(e);if(/Un R5 è già presente|solo R5|second R5/i.test(message))return extraRosterText('onlyR5');if(/Limite di 10 R4/i.test(message))return extraRosterText('onlyR4');if(/100 membri attivi|Maximum 100|Roster capacity/i.test(message))return extraRosterText('only100');return rt('operationFailed');}
function status(msg='',error=false){const el=$('roster-msg');if(!el)return;el.textContent=msg;el.classList.toggle('error',error)}
function accountById(id){return accounts.find(x=>x.user_id===id)||null}
function optionList(selected='',excludeId=''){const sel=$('roster-account');sel.replaceChildren();const empty=new Option(t('noAccount'),'');sel.add(empty);for(const a of accounts){if(items.some(p=>p.acc_user_id===a.user_id&&p.id!==excludeId))continue;const display=a.game_player_name||a.display_name||'ACC';const op=new Option(`${display} · ${a.rank||'R1'}`,a.user_id);sel.add(op)}sel.value=selected&&[...sel.options].some(o=>o.value===selected)?selected:'';sel.disabled=true;sel.title=extraRosterText('linkTip');}
function translate(){if($('roster-open-archive'))$('roster-open-archive').textContent=aw('archive');for(const el of document.querySelectorAll('[data-roster-t]'))el.textContent=t(el.dataset.rosterT);$('roster-search').placeholder=t('search');$('roster-file-help').textContent=t('fileHelp');$('roster-sort').options[0].textContent=t('name');$('roster-sort').options[1].textContent=t('power');const help=document.querySelector('[data-roster-power-help]');if(help)help.textContent=t1PowerHelp[l()]||t1PowerHelp.it;if(!$('roster-form-wrap').classList.contains('hidden'))optionList($('roster-account').value,$('roster-edit-id').value);render()}
function showForm(show){allowNewAfterReview='';restoreSelectedId='';$('roster-restore-id').value='';$('roster-restore-selection')?.replaceChildren();$('roster-alias-label')?.classList.remove('hidden');const permitted=manager(context())||items.some(p=>p.acc_user_id===context().userId);$('roster-form-wrap').classList.toggle('hidden',!show||!permitted);$('roster-editor').reset();$('roster-edit-id').value='';if($('roster-aliases'))$('roster-aliases').value='';optionList();$('roster-account').closest('label')?.classList.remove('hidden');if($('roster-alias-label'))$('roster-alias-label').classList.toggle('hidden',!manager(context())||!$('roster-edit-id').value);if(show&&permitted)$('roster-name').focus()}
function edit(id){const p=items.find(x=>x.id===id);if(!p||!(manager(context())||p.acc_user_id===context().userId))return;showForm(true);$('roster-edit-id').value=p.id;if($('roster-alias-label'))$('roster-alias-label').classList.toggle('hidden',!manager(context()));$('roster-name').value=p.game_name;if($('roster-aliases'))$('roster-aliases').value=(aliasesById.get(p.id)||[]).join(', ');$('roster-rank').value=p.rank;$('roster-power').value=editT1PowerValue(p.t1_power);$('roster-type').value=p.squad_type||'';optionList(p.acc_user_id||'',p.id);$('roster-account').closest('label')?.classList.toggle('hidden',!!p.acc_user_id);const selfOnly=!manager(context());for(const id of ['roster-rank','roster-power','roster-type','roster-account'])$(id).disabled=selfOnly;}
function setAccounts(list,options={}){accounts=Array.isArray(list)?list.slice():[];accountsError=!!options.error;accountsLoaded=!accountsError;if(!$('roster-area'))return;if(!$('roster-form-wrap').classList.contains('hidden'))optionList($('roster-account').value,$('roster-edit-id').value);render()}
function el(tag,cls,value){const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node}
function formatPower(v){return new Intl.NumberFormat(l(),{maximumFractionDigits:0}).format(Number(v||0))}
// Normalized Levenshtein similarity: exact match 100%, suggestion threshold 95%.
function matchKey(value){return clean(value).normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'')}
function similarity(a,b){a=[...matchKey(a)];b=[...matchKey(b)];const max=Math.max(a.length,b.length);if(!max)return 100;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next}return Math.round(100*(1-prev[b.length]/max))}
function matchesForAccount(a){const name=a.game_player_name||a.display_name||'';return items.filter(p=>!p.acc_user_id).map(p=>({p,score:similarity(name,p.game_name)})).filter(x=>x.score>=95).sort((x,y)=>y.score-x.score||x.p.game_name.localeCompare(y.p.game_name)).slice(0,5)}
const rosterLinkTranslations={"it":{"pending":"Hai già una richiesta in attesa di approvazione.","askLink":"Richiedere il collegamento della tua scheda ACC con {name}? I dati della scheda manuale saranno conservati dopo approvazione R4/R5.","requestSent":"Richiesta inviata. Un R4/R5 dovrà approvarla.","approveAsk":"Confermare il collegamento tra {a} e {b}?","approved":"Collegamento approvato.","rejected":"Richiesta rifiutata.","approve":"Approva","reject":"Rifiuta","linkRequest":"Richiedi collegamento","awaiting":"Richiesta in attesa di approvazione.","close":"Chiudi","possible":"Abbiamo trovato una possibile corrispondenza","matchInfo":"Questi giocatori potrebbero corrispondere al tuo account ACC. Puoi richiedere il collegamento, che dovrà essere approvato da un R4/R5.","pendingTitle":"Richieste di collegamento in attesa","potential":"Possibili corrispondenze per {name} (≥95%)","linkGuide":"Il giocatore deve richiedere il collegamento; un R4/R5 potrà approvarlo."},"en":{"pending":"You already have a pending request.","askLink":"Request to link your ACC profile to {name}? The manual player data will be preserved after R4/R5 approval.","requestSent":"Request sent. An R4/R5 must approve it.","approveAsk":"Confirm linking {a} and {b}?","approved":"Link approved.","rejected":"Request rejected.","approve":"Approve","reject":"Reject","linkRequest":"Request link","awaiting":"Request awaiting approval.","close":"Close","possible":"We found a possible match","matchInfo":"These players may match your ACC account. You can request a link, subject to R4/R5 approval.","pendingTitle":"Pending account-link requests","potential":"Possible matches for {name} (≥95%)","linkGuide":"The player must request linking; an R4/R5 can approve it."},"fr":{"pending":"Vous avez déjà une demande en attente.","askLink":"Demander à associer votre profil ACC à {name} ? Les données du joueur seront conservées après validation R4/R5.","requestSent":"Demande envoyée. Un R4/R5 doit la valider.","approveAsk":"Confirmer l’association entre {a} et {b} ?","approved":"Association approuvée.","rejected":"Demande refusée.","approve":"Approuver","reject":"Refuser","linkRequest":"Demander association","awaiting":"Demande en attente de validation.","close":"Fermer","possible":"Nous avons trouvé une correspondance possible","matchInfo":"Ces joueurs peuvent correspondre à votre compte ACC. Demandez une association soumise à validation R4/R5.","pendingTitle":"Demandes d’association en attente","potential":"Correspondances possibles pour {name} (≥95 %)","linkGuide":"Le joueur doit demander l’association ; un R4/R5 peut la valider."},"es":{"pending":"Ya tienes una solicitud pendiente.","askLink":"¿Solicitar vincular tu perfil ACC con {name}? Se conservarán los datos del jugador tras la aprobación R4/R5.","requestSent":"Solicitud enviada. Un R4/R5 debe aprobarla.","approveAsk":"¿Confirmar la vinculación entre {a} y {b}?","approved":"Vinculación aprobada.","rejected":"Solicitud rechazada.","approve":"Aprobar","reject":"Rechazar","linkRequest":"Solicitar vinculación","awaiting":"Solicitud pendiente de aprobación.","close":"Cerrar","possible":"Encontramos una posible coincidencia","matchInfo":"Estos jugadores podrían corresponder a tu cuenta ACC. Solicita una vinculación que deberá aprobar un R4/R5.","pendingTitle":"Solicitudes de vinculación pendientes","potential":"Posibles coincidencias para {name} (≥95 %)","linkGuide":"El jugador debe solicitar la vinculación; un R4/R5 podrá aprobarla."},"de":{"pending":"Du hast bereits eine ausstehende Anfrage.","askLink":"Verknüpfung deines ACC-Profils mit {name} beantragen? Die Spielerdaten bleiben nach R4/R5-Freigabe erhalten.","requestSent":"Anfrage gesendet. Ein R4/R5 muss sie genehmigen.","approveAsk":"Verknüpfung zwischen {a} und {b} bestätigen?","approved":"Verknüpfung genehmigt.","rejected":"Anfrage abgelehnt.","approve":"Genehmigen","reject":"Ablehnen","linkRequest":"Verknüpfung anfordern","awaiting":"Anfrage wartet auf Genehmigung.","close":"Schließen","possible":"Wir haben eine mögliche Übereinstimmung gefunden","matchInfo":"Diese Spieler könnten zu deinem ACC-Konto gehören. Die Verknüpfung muss von R4/R5 genehmigt werden.","pendingTitle":"Offene Kontoverknüpfungen","potential":"Mögliche Treffer für {name} (≥95 %)","linkGuide":"Der Spieler muss die Verknüpfung beantragen; ein R4/R5 kann sie genehmigen."}};

/* v4.47: localized roster merge and archival errors. */
Object.assign(rosterLinkTranslations.it,{"mergeRegistrationConflict": "Fusione bloccata: entrambe le schede hanno iscrizioni DS nella stessa settimana. La richiesta rimane in attesa.", "mergeHistoryConflict": "Fusione bloccata: i riferimenti nello storico DS richiedono una verifica manuale. Nessun dato modificato.", "removeArchiveRequired": "Impossibile rimuovere il giocatore: iscrizioni, storico DS o richieste di collegamento devono essere preservati. Usa la procedura di archiviazione.", "operationFailed": "Operazione non riuscita. Riprova."});
Object.assign(rosterLinkTranslations.en,{"mergeRegistrationConflict": "Merge blocked: both records have DS registrations in the same week. The request remains pending.", "mergeHistoryConflict": "Merge blocked: DS history references require manual review. No data was changed.", "removeArchiveRequired": "Cannot remove this player: DS registrations, history or link requests must be preserved. Use the archive workflow.", "operationFailed": "Operation failed. Please try again."});
Object.assign(rosterLinkTranslations.fr,{"mergeRegistrationConflict": "Fusion bloquée : les deux fiches ont des inscriptions DS la même semaine. La demande reste en attente.", "mergeHistoryConflict": "Fusion bloquée : les références historiques DS nécessitent une vérification manuelle. Aucune donnée modifiée.", "removeArchiveRequired": "Impossible de retirer ce joueur : les inscriptions, historiques DS ou demandes de liaison doivent être conservés. Utilisez l’archivage.", "operationFailed": "Échec de l’opération. Veuillez réessayer."});
Object.assign(rosterLinkTranslations.es,{"mergeRegistrationConflict": "Fusión bloqueada: ambas fichas tienen inscripciones DS en la misma semana. La solicitud sigue pendiente.", "mergeHistoryConflict": "Fusión bloqueada: las referencias del historial DS requieren revisión manual. No se modificaron datos.", "removeArchiveRequired": "No se puede eliminar al jugador: deben conservarse las inscripciones, el historial DS o las solicitudes de vinculación. Usa el archivo.", "operationFailed": "La operación ha fallado. Inténtalo de nuevo."});
Object.assign(rosterLinkTranslations.de,{"mergeRegistrationConflict": "Zusammenführung blockiert: Beide Einträge haben DS-Anmeldungen in derselben Woche. Die Anfrage bleibt offen.", "mergeHistoryConflict": "Zusammenführung blockiert: DS-Verlaufseinträge müssen manuell geprüft werden. Keine Daten wurden geändert.", "removeArchiveRequired": "Spieler kann nicht entfernt werden: DS-Anmeldungen, Verlauf oder Verknüpfungsanfragen müssen erhalten bleiben. Nutze die Archivierung.", "operationFailed": "Vorgang fehlgeschlagen. Bitte erneut versuchen."});

Object.assign(rosterLinkTranslations.it,{"proposalSent":"Proposta inviata. Il giocatore può accettarla o rifiutarla dal proprio account ACC.","proposalFor":"Vuoi collegare il tuo account ACC alla scheda «{name}»?","acceptProposal":"Confermi che la scheda «{name}» è la tua? Il collegamento verrà completato subito."});
Object.assign(rosterLinkTranslations.en,{"proposalSent":"Proposal sent. The player can accept or decline from their ACC account.","proposalFor":"Link your ACC account to player record “{name}”?","acceptProposal":"Confirm player record “{name}” is yours? Linking will finish immediately."});
Object.assign(rosterLinkTranslations.fr,{"proposalSent":"Proposition envoyée. Le joueur peut accepter ou refuser dans son compte ACC.","proposalFor":"Associer votre compte ACC à la fiche « {name} » ?","acceptProposal":"Confirmez-vous que « {name} » est votre fiche ? Le lien sera créé immédiatement."});
Object.assign(rosterLinkTranslations.es,{"proposalSent":"Propuesta enviada. El jugador puede aceptarla o rechazarla desde ACC.","proposalFor":"¿Vincular tu cuenta ACC a la ficha «{name}»?","acceptProposal":"¿Confirmas que la ficha «{name}» es tuya? La vinculación se completará ahora."});
Object.assign(rosterLinkTranslations.de,{"proposalSent":"Vorschlag gesendet. Der Spieler kann ihn im ACC-Konto annehmen oder ablehnen.","proposalFor":"ACC-Konto mit Spielerprofil „{name}“ verknüpfen?","acceptProposal":"Ist „{name}“ dein Profil? Die Verknüpfung wird sofort abgeschlossen."});
const rt=(key,vars={})=>String((rosterLinkTranslations[l()]||rosterLinkTranslations.it)[key]||key).replace(/\{(\w+)\}/g,(_,k)=>vars[k]??"{"+k+"}");
async function requestLink(p){const c=context();if(!c.allianceId||!c.userId)return;const self=accountById(c.userId);if(!self||!p||p.acc_user_id)return;const existing=linkRequests.find(x=>x.requester_id===c.userId&&['pending','pending_confirmation'].includes(x.status));if(existing){status(rt('pending'));return}if(!confirm(rt('askLink',{name:p.game_name})))return;const {error}=await getClient().rpc('acc_request_roster_link',{p_alliance_id:c.allianceId,p_roster_id:p.id});if(error){console.error('ACC roster link request failed',error);status(rt('operationFailed'),true);return}await loadLinkRequests();status(rt('requestSent'));}
async function approveLink(req,approve){const c=context();if(!manager(c))return;const account=accountById(req.requester_id),player=items.find(p=>p.id===req.roster_id);if(approve&&!confirm(rt('approveAsk',{a:account?.game_player_name||'ACC',b:player?.game_name||'ACC'})))return;const {error}=await getClient().rpc('acc_review_roster_link',{p_request_id:req.id,p_approve:approve});if(error){const msg=errString(error);status(/Conflicting DS registrations/i.test(msg)?rt('mergeRegistrationConflict'):/Historical reference/i.test(msg)?rt('mergeHistoryConflict'):rt('operationFailed'),true);return}await load();status(rt(approve?'approved':'rejected'));}
async function confirmProposal(req,accept){const c=context();if(!c.userId||req.requester_id!==c.userId||req.status!=='pending_confirmation')return;const p=items.find(x=>x.id===req.roster_id);if(accept&&!confirm(rt('acceptProposal',{name:p?.game_name||'ACC'})))return;const {error}=await getClient().rpc('acc_confirm_roster_link',{p_request_id:req.id,p_accept:accept});if(error){const msg=errString(error);status(/Conflicting DS registrations/i.test(msg)?rt('mergeRegistrationConflict'):/Historical reference/i.test(msg)?rt('mergeHistoryConflict'):rt('operationFailed'),true);return}await load();status(rt(accept?'approved':'rejected'));}
async function loadLinkRequests(){const c=context();if(!c.allianceId||!getClient())return;const alliance=c.allianceId;const {data,error}=await getClient().from('acc_roster_link_requests').select('id,alliance_id,roster_id,requester_id,status').eq('alliance_id',alliance).in('status',['pending','pending_confirmation']);if(alliance!==context()?.allianceId)return;linkRequests=error?[]:(data||[]);render();}
function renderLinkRequests(root,c){if(!manager(c))return;for(const req of linkRequests.filter(r=>r.status==='pending')){const a=accountById(req.requester_id),p=items.find(x=>x.id===req.roster_id);if(!a||!p)continue;const line=el('div','roster-match-row');line.append(el('span','',`${a.game_player_name||a.display_name||'ACC'} → ${p.game_name} (${similarity(a.game_player_name||a.display_name,p.game_name)}%)`));for(const [label,decision] of [[rt('approve'),true],[rt('reject'),false]]){const b=el('button','secondary',label);b.type='button';b.onclick=()=>approveLink(req,decision);line.append(b)}root.append(line)}}
function matchSuggestions(a,canWrite){const matches=matchesForAccount(a);const wrap=el('div','roster-match-suggestions');if(!matches.length)return wrap;wrap.append(el('small','',rt('potential',{name:a.game_player_name||a.display_name||'ACC'})));for(const {p,score} of matches){const row=el('div','roster-match-row');row.append(el('span','',`${p.game_name} · ${score}%`));if(canWrite){row.append(el('small','',rt('linkGuide')))}wrap.append(row)}if(!canWrite){const c=context(),pending=linkRequests.some(r=>r.requester_id===c.userId&&['pending','pending_confirmation'].includes(r.status));if(!pending){const manual=el('button','secondary',rt('linkRequest'));manual.type='button';manual.onclick=()=>requestLink(matches[0].p);wrap.append(manual)}else wrap.append(el('small','',rt('awaiting')));}return wrap}
function renderUnlinkedEditor(){
 const target=$('roster-unlinked-editor'),picker=$('roster-unlinked-account'),c=context();
 if(!target||!picker)return;target.replaceChildren();
 if(!manager(c)||!picker.value)return;
 const selected=accountById(picker.value);
 if(selected&&selected.user_id!==c.userId)target.append(accountEditor(selected,c,true));
}
function showMatchPopup(matches){
 const existing=$('roster-match-popup');if(existing)existing.remove();
 const overlay=el('div','roster-match-overlay');overlay.id='roster-match-popup';overlay.setAttribute('role','presentation');
 const modal=el('div','roster-match-modal');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',rt('possible'));
 modal.append(el('h3','',rt('possible')));
 modal.append(el('p','',rt('matchInfo')));
 for(const {p,score} of matches){const line=el('div','roster-match-row');line.append(el('span','',`${p.game_name} · ${score}%`));const btn=el('button','secondary',rt('linkRequest'));btn.type='button';btn.onclick=async()=>{overlay.remove();await requestLink(p)};line.append(btn);modal.append(line)}
 const close=el('button','secondary',rt('close'));close.type='button';close.onclick=()=>overlay.remove();modal.append(close);overlay.onclick=e=>{if(e.target===overlay)overlay.remove()};overlay.onkeydown=e=>{if(e.key==='Escape')overlay.remove()};overlay.append(modal);document.body.append(overlay);close.focus();
}
function showApprovalPopup(){
 const c=context();if(!manager(c))return;
 const existing=$('roster-approval-popup');if(existing)existing.remove();
 const overlay=el('div','roster-match-overlay');overlay.id='roster-approval-popup';
 const modal=el('div','roster-match-modal');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',rt('pendingTitle'));
 modal.append(el('h3','',rt('pendingTitle')));
 for(const req of linkRequests.filter(r=>r.status==='pending')){
  const a=accountById(req.requester_id),p=items.find(x=>x.id===req.roster_id);
  const line=el('div','roster-match-row');
  const name=a?.game_player_name||a?.display_name||'Account ACC';
  line.append(el('span','',`${name} → ${p?.game_name||'Scheda non disponibile'}`));
  for(const [label,decision] of [[rt('approve'),true],[rt('reject'),false]]){
   const btn=el('button','secondary',label);btn.type='button';
   btn.disabled=!p;
   btn.onclick=async()=>{overlay.remove();await approveLink(req,decision)};
   line.append(btn);
  }
  modal.append(line);
 }
 const close=el('button','secondary',rt('close'));close.type='button';close.onclick=()=>overlay.remove();modal.append(close);
 overlay.onclick=e=>{if(e.target===overlay)overlay.remove()};
 overlay.onkeydown=e=>{if(e.key==='Escape')overlay.remove()};
 overlay.append(modal);document.body.append(overlay);close.focus();
}
function showOfficerLinkPopup(p){
 const c=context();if(!manager(c)||!p||p.acc_user_id)return;
 $('roster-officer-link-popup')?.remove();
 const overlay=el('div','roster-match-overlay');overlay.id='roster-officer-link-popup';
 const modal=el('div','roster-match-modal');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Proponi collegamento ACC');
 modal.append(el('h3','',extraRosterText('linkDialog')));
 modal.append(el('p','',extraRosterText('linkDialogHint',{name:p.game_name})));
 const select=el('select');select.setAttribute('aria-label','Account ACC');
 select.append(new Option('Seleziona account ACC',''));
 for(const a of accounts.filter(x=>x.user_id!==c.userId)){select.append(new Option(a.game_player_name||a.display_name||a.user_id,a.user_id));}
 modal.append(select);
 const submit=el('button','secondary',extraRosterText('linkSubmit'));submit.type='button';submit.disabled=true;
 select.onchange=()=>{submit.disabled=!select.value};
 submit.onclick=async()=>{if(!select.value||!confirm(extraRosterText('linkConfirm',{name:p.game_name})))return;
  submit.disabled=true;
  const client=getClient(),args={p_alliance_id:c.allianceId,p_roster_id:p.id,p_user_id:select.value};
  const {error}=await client.rpc('acc_officer_request_roster_link',args);
  if(error){status(errString(error),true);submit.disabled=false;return;}
  overlay.remove();await loadLinkRequests();status(rt('proposalSent'));
 };
 modal.append(submit);const close=el('button','secondary',rt('close'));close.type='button';close.onclick=()=>overlay.remove();modal.append(close);
 overlay.onclick=e=>{if(e.target===overlay)overlay.remove()};overlay.onkeydown=e=>{if(e.key==='Escape')overlay.remove()};
 overlay.append(modal);document.body.append(overlay);select.focus();
}
function renderAccountTools(){
 const c=context(),self=accountById(c.userId);
 const ownRequest=linkRequests.find(r=>r.requester_id===c.userId&&['pending','pending_confirmation'].includes(r.status));
 const pending=!!ownRequest;
 const linked=items.some(p=>p.acc_user_id===c.userId);
 const matches=self&&!pending&&!linked?matchesForAccount(self):[];
 const alert=$('roster-match-alert');
 if(alert){alert.replaceChildren();const show=!!self&&(ownRequest?.status==='pending_confirmation'||(!linked&&(pending||matches.length>0)));alert.classList.toggle('hidden',!show);
  if(show){
   if(pending){if(ownRequest.status==='pending_confirmation'){const p=items.find(x=>x.id===ownRequest.roster_id);alert.append(el('span','',rt('proposalFor',{name:p?.game_name||'ACC'})));for(const [label,decision] of [[rt('approve'),true],[rt('reject'),false]]){const b=el('button','secondary',label);b.type='button';b.onclick=()=>confirmProposal(ownRequest,decision);alert.append(b)}}else alert.append(el('span','',extraRosterText('linkPendingBanner')));}
   else{
    if(matches.length){const btn=el('button','secondary',extraRosterText('possibleMatch',{score:matches[0].score}));btn.type='button';btn.onclick=()=>showMatchPopup(matches);alert.append(btn);}

   }
  }
 }
 const approval=$('roster-approval-alert');
 if(approval){approval.replaceChildren();const actionable=linkRequests.filter(r=>r.status==='pending');const show=manager(c)&&actionable.length>0;approval.classList.toggle('hidden',!show);
  if(show){const btn=el('button','secondary',extraRosterText('approvalCount',{count:actionable.length}));btn.type='button';btn.onclick=showApprovalPopup;approval.append(btn);}
 }
}

async function transferLeadership(target){
 const c=context();
 if(!c.allianceId||c.role!=='owner'||c.rank!=='R5'||!target?.acc_user_id||target.rank!=='R4'||busy)return;
 const owner=items.find(p=>p.acc_user_id===c.userId&&p.rank==='R5');
 if(!owner){status(lead('missing'),true);return;}
 const question=`${lead('question',{name:target.game_name})}\n\n${target.game_name}: R4 → R5 (${lead('owner')})\n${owner.game_name}: R5 → R4 (${lead('manager')})\n\n${lead('warning')}`;
 if(!window.confirm(question))return;
 const word=lead('word');
 const typed=window.prompt(lead('prompt',{word,name:target.game_name}));
 if(typed!==word){if(typed!==null)status(lead('invalid'),true);return;}
 busy=true;
 try{
  const {error}=await getClient().rpc('acc_transfer_alliance_leadership',{p_alliance_id:c.allianceId,p_new_leader_id:target.acc_user_id});
  if(error)throw error;
  if(c.allianceId!==context()?.allianceId)return;
  await refreshAccounts();
  await load();
  status(lead('success',{name:target.game_name}));
 }catch(e){status(lead('failed')+friendlyError(e),true)}finally{busy=false}
}
const rosterLabels={
 it:{filters:'Filtri', manage:'Strumenti', actions:'Azioni', noPower:'Nessuna T1', profile:'Profilo', expand:'Apri tutti', collapse:'Chiudi tutti', search:'Cerca nickname'},
 en:{filters:'Filters', manage:'Tools', actions:'Actions', noPower:'No T1', profile:'Profile', expand:'Expand all', collapse:'Collapse all', search:'Find player'},
 de:{filters:'Filter', manage:'Werkzeuge', actions:'Aktionen', noPower:'Keine T1', profile:'Profil', expand:'Alle öffnen', collapse:'Alle schließen', search:'Spieler suchen'},
 fr:{filters:'Filtres', manage:'Outils', actions:'Actions', noPower:'Sans T1', profile:'Profil', expand:'Tout ouvrir', collapse:'Tout fermer', search:'Chercher un joueur'},
 es:{filters:'Filtros', manage:'Herramientas', actions:'Acciones', noPower:'Sin T1', profile:'Perfil', expand:'Abrir todo', collapse:'Cerrar todo', search:'Buscar jugador'}
 };
function selectRosterPanel(selected){
 for(const name of ['filters','manage']){
  $('roster-panel-'+name).hidden=name!==selected;
  $('roster-toggle-'+name).setAttribute('aria-expanded',String(name===selected));
 }
}
function initRosterPanels(){
 for(const name of ['filters','manage']){
  $('roster-toggle-'+name).onclick=()=>selectRosterPanel($('roster-panel-'+name).hidden?name:null);
 }
}
function render(){if(!$('roster-area'))return;const c=context(),canWrite=manager(c),query=norm($('roster-search').value),order=$('roster-sort').value;const filterRank=$('roster-filter-rank')?.value||'',filterType=$('roster-filter-type')?.value||'',filterAcc=$('roster-filter-acc')?.value||'';
const labels=rosterLabels[c.lang]||rosterLabels.it;
const countFilters=[filterRank,filterType,filterAcc].filter(Boolean).length;
$('roster-toggle-filters').hidden=false;
$('roster-toggle-filters').lastElementChild.textContent=labels.filters+(countFilters?' · '+countFilters:'');
$('roster-toggle-manage').lastElementChild.textContent=labels.manage;
$('roster-toggle-manage').hidden=$('roster-add').hidden=!canWrite;
$('roster-tools').classList.toggle('roster-read',!canWrite);
if(!canWrite&&!$('roster-panel-manage').hidden)selectRosterPanel(null);
$('roster-search').placeholder=labels.search;
/* Only active Last War roster records belong in the Members list.
   ACC memberships (including test/owner accounts) are not game players and
   must never be rendered as virtual roster entries or counted as R5. */
const visible=items.filter(p=>!p.archived_at);const list=visible.filter(x=>(norm(x.game_name).includes(query)||(aliasesById.get(x.id)||[]).some(a=>norm(a).includes(query)))&&(!filterRank||x.rank===filterRank)&&(!filterType||x.squad_type===filterType)&&(!filterAcc||(filterAcc==='yes'?!!x.acc_user_id:!x.acc_user_id))).sort((a,b)=>Number((b.rank||'R1').slice(1))-Number((a.rank||'R1').slice(1))||(order==='power'?Number(b.t1_power||0)-Number(a.t1_power||0)||a.game_name.localeCompare(b.game_name):a.game_name.localeCompare(b.game_name)));$('roster-count').textContent=`${visible.length}/${LIMIT}`;const activeFilters=Boolean(query||filterRank||filterType||filterAcc);const resetFilters=$('roster-reset-filters');if(resetFilters){resetFilters.hidden=!activeFilters;const l=c.lang||'it';resetFilters.textContent=l==='fr'?'Réinitialiser les filtres':l==='es'?'Restablecer filtros':l==='de'?'Filter zurücksetzen':l==='en'?'Reset filters':'Reimposta filtri';}const resultLine=$('roster-filter-result');if(resultLine){resultLine.hidden=!activeFilters;resultLine.textContent=activeFilters?`${list.length} / ${visible.length} ${c.lang==='en'?'players shown':c.lang==='fr'?'joueurs affichés':c.lang==='es'?'jugadores visibles':c.lang==='de'?'Spieler angezeigt':'giocatori visualizzati'}`:'';}
for(const k of ['roster-add','roster-open-archive','roster-import','roster-vision','roster-template','roster-export']){const btn=$(k);btn.classList.toggle('hidden',!canWrite);if(k==='roster-open-archive')btn.hidden=!canWrite;}$('roster-readonly').classList.toggle('hidden',canWrite);if(!canWrite&&!items.some(p=>p.acc_user_id===c.userId))$('roster-form-wrap').classList.add('hidden');renderAccountTools();const wrap=$('roster-list');wrap.replaceChildren();
if(awaitingRoster){
 $('roster-count').textContent='…';
 wrap.append(el('div','acc-menu-pending'));return;
}
const rankToolbar=el('div','acc-roster-rank-toolbar');
for(const [kind,label] of [['open',labels.expand],['close',labels.collapse]]){
 const b=el('button','secondary',label);b.type='button';b.onclick=()=>{const group=window.ACC_ROSTER_OPEN_RANKS||(window.ACC_ROSTER_OPEN_RANKS=new Set(['R5','R4']));group.clear();if(kind==='open')for(const rank of ['R1','R2','R3','R4','R5'])group.add(rank);wrap.querySelectorAll('.acc-roster-rank-details').forEach(d=>{d.open=kind==='open'});};rankToolbar.append(b)
}
if(list.length&&!query)wrap.append(rankToolbar);
if(!list.length){wrap.append(el('p','muted',t('empty')));return;}
const opened=window.ACC_ROSTER_OPEN_RANKS||(window.ACC_ROSTER_OPEN_RANKS=new Set(['R5','R4']));
const groups=new Map();
for(const player of list){
 if(!groups.has(player.rank))groups.set(player.rank,[]);
 groups.get(player.rank).push(player);
}
for(const [rank,players] of groups){
 const details=el('details','acc-roster-rank-details');
 const head=el('summary','acc-rank-group');
 head.append(el('strong','',rank),el('span','',String(players.length)));
 const body=el('div','acc-rank-players');
 details.append(head,body);
 const showRows=()=>{
  if(!body.childElementCount)for(const player of players)body.append(playerRow(player));
 };
 details.open=opened.has(rank)||!!query;
 if(details.open)showRows();
 details.addEventListener('toggle',()=>{
  if(!details.isConnected)return;
  if(details.open)showRows();
  else body.replaceChildren();
  if(!query){if(details.open)opened.add(rank);else opened.delete(rank)}
 });
 wrap.append(details);
}
function playerRow(p){
const row=el('div','roster-player');const info=el('div','roster-main');const heading=el('div','roster-player-heading');heading.append(el('span','roster-rank-badge',p.rank),el('strong','',p.game_name));const knownAliases=aliasesById.get(p.id)||[];if(knownAliases.length){const badge=el('span','roster-alias-badge','↺ '+knownAliases.join(' · '));badge.title=aliasText('pastNames');heading.append(badge)}if(p.acc_user_id){const badge=el('span','roster-acc-verified','✓');badge.title=t('registered');badge.setAttribute('aria-label',t('registered'));heading.append(badge);}info.append(heading);const details=el('div','roster-player-details');details.append(el('span','',Number(p.t1_power)>0?'T1 '+formatPower(p.t1_power):labels.noPower));if(p.total_power!=null)details.append(el('span','',growthText('total')+': '+formatPower(p.total_power)));if(p.hq_level!=null)details.append(el('span','','HQ '+p.hq_level));if(p.squad_type)details.append(el('span','',t('type')+': '+t(p.squad_type)));info.append(details);row.append(info);if(!p._virtual){const profile=el('button','secondary acc-profile-open',labels.profile);profile.type='button';profile.setAttribute('aria-label',profileText('open')+': '+p.game_name);profile.onclick=()=>openPlayerProfile(p.id);row.append(profile)}const a=p.acc_user_id?accountById(p.acc_user_id):null;if(p._virtual){const note=el('span','roster-pill',extraRosterText('virtual'));details.append(note)}
if((canWrite||p.acc_user_id===c.userId)&&!p._virtual){const actions=el('div','roster-actions');if(c.role==='owner'&&c.rank==='R5'&&p.rank==='R4'&&p.acc_user_id){const transfer=el('button','secondary',lead('button'));transfer.type='button';transfer.title=lead('tip');transfer.onclick=()=>transferLeadership(p);actions.append(transfer);}for(const [key,callback] of [['edit',()=>edit(p.id)],...(!p.acc_user_id&&canWrite?[['link',()=>showOfficerLinkPopup(p)]]:[]),...(canWrite?[['archive',()=>archivePlayer(p)]]:[])]){const button=el('button','secondary',key==='link'?extraRosterText('linkButton'):key==='archive'?extraRosterText('archiveButton'):t(key));button.type='button';button.onclick=callback;if(key==='archive'&&(p.rank==='R5'||(c.rank==='R4'&&p.rank==='R4')||p.acc_user_id===c.userId))button.classList.add('hidden');actions.append(button)}const toggle=el('button','secondary roster-more','•••');
 toggle.type='button';
 toggle.setAttribute('aria-label',labels.actions+' · '+p.game_name);
 toggle.setAttribute('aria-expanded','false');
 actions.hidden=true;
 toggle.onclick=()=>{
  actions.hidden=!actions.hidden;
  toggle.setAttribute('aria-expanded',String(!actions.hidden));
 };
 row.append(toggle,actions)}
return row;
}
}
async function loadAliases(allianceId,request){const {data,error}=await getClient().from('acc_roster_aliases').select('roster_id,alias').eq('alliance_id',allianceId);if(request!==rosterRequest||allianceId!==context()?.allianceId)return;aliasesById=new Map();aliasEnabled=!error;if(error){console.info('ACC aliases: migration not installed',error.code||'');return;}for(const a of data||[]){if(!aliasesById.has(a.roster_id))aliasesById.set(a.roster_id,[]);aliasesById.get(a.roster_id).push(a.alias)}render()}
let awaitingRoster=false;
async function load(){const c=context();if(!c.allianceId||!getClient())return;const original=c.allianceId,request=++rosterRequest;currentAlliance=original;
if(!items.length){awaitingRoster=true;render()}
status(t('loading'));
let result;
try{result=await getClient().from('alliance_members').select('id,alliance_id,game_name,rank,t1_power,total_power,hq_level,squad_type,acc_user_id,archived_at').eq('alliance_id',original).order('game_name')}catch(error){result={error}}
if(request!==rosterRequest||original!==context()?.allianceId)return;
awaitingRoster=false;
const {data,error}=result;
if(error){status(['42P01','42703','PGRST205','PGRST204'].includes(error.code)?t('noDb'):t('error')+' '+errString(error),true)}else{items=(data||[]).filter(p=>!p.archived_at);status('')}render();await Promise.all([loadLinkRequests(),loadAliases(original,request)]);if(request===rosterRequest&&original===context()?.allianceId)window.ACCJoinRequests?.load(context(),getClient(),error?null:items)}
// R4/R5 only. Never infer identity merely from a similar nickname.
async function archivedProfiles(){
 const c=context();if(!manager(c)||!c.allianceId)throw Error(aw('loadFail'));
 const {data,error}=await getClient().from('alliance_members')
  .select('id,alliance_id,game_name,rank,t1_power,squad_type,archived_at')
  .eq('alliance_id',c.allianceId).not('archived_at','is',null).order('game_name');
 if(error)throw error;
 if(c.allianceId!==context()?.allianceId)throw Error(aw('loadFail'));
 let aliases=new Map();
 const ids=(data||[]).map(p=>p.id);
 if(ids.length){
  const found=await getClient().from('acc_roster_aliases').select('roster_id,alias').eq('alliance_id',c.allianceId).in('roster_id',ids);
  // Absent migration is allowed for name-only matching, but the user cannot trust missing alias matches.
  if(!found.error)for(const a of found.data||[]){if(!aliases.has(a.roster_id))aliases.set(a.roster_id,[]);aliases.get(a.roster_id).push(a.alias)}
 }
 return (data||[]).map(p=>({...p,_aliases:aliases.get(p.id)||[]}));
}
function archivedMatches(all,term){
 const q=matchKey(term);if(!q)return [];
 return all.map(p=>{
  const scores=[p.game_name,...p._aliases].map(name=>({name,score:similarity(term,name)}));
  const best=scores.sort((a,b)=>b.score-a.score)[0];
  return {...p,_matchScore:best.score,_exact:scores.some(x=>matchKey(x.name)===q)};
 }).filter(p=>p._exact||p._matchScore>=95).sort((a,b)=>Number(b._exact)-Number(a._exact)||b._matchScore-a._matchScore);
}
function chooseArchive(p,proposed=''){
 if(!manager(context()))return;
 if($('roster-form-wrap').classList.contains('hidden'))showForm(true);
 restoreSelectedId=p.id;$('roster-restore-id').value=p.id;
 $('roster-edit-id').value='';
 $('roster-name').value=proposed||p.game_name;
 $('roster-rank').value=p.rank;
 $('roster-power').value=editT1PowerValue(p.t1_power);
 $('roster-type').value=p.squad_type||'';
 $('roster-aliases').value=p._aliases.join(', ');
 $('roster-alias-label').classList.toggle('hidden',!manager(context()));
 $('roster-restore-selection').textContent=aw('selected',{name:p.game_name});
 $('roster-name').focus();
}
async function showArchivedPicker(search='',matchesOnly=false){
 const c=context();if(!manager(c)||busy)return;
 let all;
 try{all=await archivedProfiles()}catch(e){status(aw('loadFail'),true);return}
 if(c.allianceId!==context()?.allianceId)return;
 $('acc-archive-picker')?.remove();
 const veil=el('div','roster-match-overlay');veil.id='acc-archive-picker';
 const modal=el('div','roster-match-modal');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',aw('archive'));
 modal.append(el('h3','',matchesOnly?aw('match'):aw('archive')),el('p','',aw('searchHint')));
 const input=el('input');input.type='search';input.maxLength=64;input.placeholder=aw('searchArchive');input.value=search;input.setAttribute('aria-label',aw('searchArchive'));modal.append(input);
 const entries=el('div','acc-archive-entries');modal.append(entries);
 const buttons=el('div','roster-buttons');
 const close=el('button','secondary',aw('cancel'));close.type='button';close.onclick=()=>veil.remove();buttons.append(close);
 const create=el('button','secondary',aw('new'));create.type='button';create.onclick=()=>{if(archivedMatches(all,input.value).some(p=>p._exact)){status(aw('noNewExact'),true);return;}veil.remove();if($('roster-form-wrap').classList.contains('hidden'))showForm(true);restoreSelectedId='';allowNewAfterReview=matchKey(input.value);$('roster-restore-id').value='';$('roster-restore-selection').replaceChildren();$('roster-name').value=input.value;};
 if(matchesOnly)buttons.append(create);
 modal.append(buttons);
 const paint=()=>{entries.replaceChildren();const q=input.value.trim();const shown=q?(matchesOnly?archivedMatches(all,q):all.filter(p=>[p.game_name,...p._aliases].some(x=>matchKey(x).includes(matchKey(q))))):all;
  if(!shown.length){entries.append(el('p','muted',aw('none')));return}
  for(const p of shown){const row=el('div','roster-match-row');row.append(el('strong','',p.game_name));
   const info=el('span','muted',p.rank+' · '+aw('archive'));row.append(info);
   if(p._aliases.length)row.append(el('span','muted',p._aliases.join(', ')));
   if(matchesOnly)row.append(el('span','muted',p._matchScore+'%'));
   const btn=el('button','primary',aw('restore'));btn.type='button';btn.disabled=c.rank==='R4'&&p.rank==='R4';btn.onclick=()=>{chooseArchive(p,matchesOnly?search:p.game_name);veil.remove()};row.append(btn);entries.append(row);}
 };
 input.addEventListener('input',paint);paint();
 veil.onclick=e=>{if(e.target===veil)veil.remove()};veil.onkeydown=e=>{if(e.key==='Escape')veil.remove()};
 veil.append(modal);document.body.append(veil);input.focus();
}
async function save(e){e.preventDefault();const c=context();if(!c.allianceId||busy)return;let data;try{data=validate({game_name:$('roster-name').value,rank:$('roster-rank').value,t1_power:parseT1PowerInput($('roster-power').value),squad_type:$('roster-type').value,acc_user_id:$('roster-account').value})}catch(x){status(errString(x),true);return}const id=$('roster-edit-id').value;const aliasValues=[...new Set(($('roster-aliases')?.value||'').split(/[,;\n]+/).map(clean).filter(Boolean))];if(aliasValues.some(x=>x.length>64)){status(aliasText('invalid'),true);return;}const prior=items.find(p=>p.id===id);const officer=manager(c);if(id&&aliasValues.length&&!officer){status(extraRosterText('unauthorized'),true);return;}if(!officer&&(!prior||prior.acc_user_id!==c.userId)){status(extraRosterText('unauthorized'),true);return}if(!officer&&prior){data.rank=prior.rank;data.t1_power=prior.t1_power;data.squad_type=prior.squad_type;}/* Never erase a stored ACC link just because the membership lookup failed. */if(id){const existing=items.find(x=>x.id===id);if(existing)data.acc_user_id=prior.acc_user_id||null;}else data.acc_user_id=null;if(items.some(x=>x.id!==id&&norm(x.game_name)===norm(data.game_name))){status(t('exists'),true);return}if(data.acc_user_id&&items.some(x=>x.id!==id&&x.acc_user_id===data.acc_user_id)){status(t('used'),true);return}if(data.acc_user_id&&!accountById(data.acc_user_id)&&!(id&&prior&&prior.acc_user_id===data.acc_user_id)){status(t('noAccount'),true);return}if(!id&&!officer){status(extraRosterText('unauthorized'),true);return}if(!id&&items.length>=LIMIT){status(t('max'),true);return}if(officer){const rankError=rankLimitError(data.rank,id);if(rankError){status(rankError,true);return}}
if(!id&&officer){
 let archived;try{archived=await archivedProfiles()}catch(e){status(aw('loadFail')+' '+errString(e),true);return}
 if(c.allianceId!==context()?.allianceId)return;
 if(restoreSelectedId){
  const target=archived.find(x=>x.id===restoreSelectedId);
  if(!target){status(aw('restoreFail'),true);return}
  if(!confirm(aw('confirm',{name:target.game_name})))return;
  busy=true;
  try{
   const {error}=await getClient().rpc('acc_restore_archived_player_v2',{p_alliance_id:c.allianceId,p_player_id:target.id,p_new_name:data.game_name,p_new_rank:data.rank,p_t1_power:data.t1_power,p_squad_type:data.squad_type});
   if(error)throw error;
   if(c.allianceId!==context()?.allianceId)return;
   let aliasWarning='';if(aliasValues.length){const a=await getClient().rpc('acc_set_roster_aliases',{p_alliance_id:c.allianceId,p_roster_id:target.id,p_aliases:aliasValues});if(a.error)aliasWarning=aliasText('saveFailed')}
   showForm(false);await load();status(aw('success')+(aliasWarning?' '+aliasWarning:''),!!aliasWarning);
  }catch(e){status(aw('restoreFail')+' '+errString(e),true)}finally{busy=false}
  return;
 }
 const matches=archivedMatches(archived,data.game_name);
 if(matches.some(p=>p._exact)||matches.length&&allowNewAfterReview!==matchKey(data.game_name)){await showArchivedPicker(data.game_name,true);return}
}
busy=true;try{const q=getClient().from('alliance_members');if(id&&prior){if(officer){const {error}=await getClient().rpc('acc_update_roster_player_atomic',{p_alliance_id:c.allianceId,p_roster_id:id,p_new_name:data.game_name,p_new_rank:data.rank,p_t1_power:data.t1_power,p_squad_type:data.squad_type});if(error)throw error;}else{const {error}=await getClient().rpc('acc_set_roster_nickname',{p_alliance_id:c.allianceId,p_roster_id:id,p_new_name:data.game_name});if(error)throw error;}}else{const {error}=await q.insert({...data,alliance_id:c.allianceId});if(error)throw error;}if(c.allianceId!==context()?.allianceId)return;let aliasWarning='';if(id&&officer&&aliasValues.length){if(!aliasEnabled){aliasWarning=aliasText('migration')}else{const {error:aliasError}=await getClient().rpc('acc_set_roster_aliases',{p_alliance_id:c.allianceId,p_roster_id:id,p_aliases:aliasValues});if(aliasError)aliasWarning=aliasText('saveFailed');}}showForm(false);await load();status(aliasWarning||t('saved'),!!aliasWarning)}catch(x){status(friendlyError(x),true)}finally{busy=false}}
async function archivePlayer(p){
 const c=context();if(!manager(c))return;
 if(p.rank==='R5'||(c.rank==='R4'&&p.rank==='R4')||p.acc_user_id===c.userId){status('Non puoi archiviare il leader, te stesso o un altro R4.',true);return}
 if(!confirm(extraRosterText('archiveConfirm',{name:p.game_name})))return;
 const {error}=await getClient().rpc('acc_archive_alliance_player',{p_alliance_id:c.allianceId,p_player_id:p.id});
 if(error){status(errString(error),true);return}
 await load();status('Giocatore rimosso dai membri attivi. Lo storico Desert Storm è conservato.');
}
async function remove(p){const c=context();if(!manager(c))return;if(p.rank==='R5'||(c.rank==='R4'&&p.rank==='R4')||(p.acc_user_id===c.userId)){status(extraRosterText('cannotRemove'),true);return;}if(!confirm(extraRosterText('removeConfirm',{name:p.game_name})))return;const {error}=await getClient().rpc('acc_remove_alliance_player',{p_alliance_id:c.allianceId,p_player_id:p.id});if(error){
  const msg=errString(error);
  if(/archive workflow|DS history|registrations|pending links/i.test(msg)){
    status(rt('removeArchiveRequired'),true);
  }else status(rt('operationFailed'),true);
}else{await load();status(t('deleted'))}}
function saveFile(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function exportExcel(template=false){if(!getClient()||!manager(context()))return;const sorted=items.map(p=>({...p,acc_registered:!!p.acc_user_id})).sort((a,b)=>a.game_name.localeCompare(b.game_name));saveFile(window.ACCRosterXLSX.exportRoster(template?[]:sorted),template?'ACC_Modello_Giocatori.xlsx':'ACC_Giocatori_'+new Date().toISOString().slice(0,10)+'.xlsx')}
const excelLang={
 it:{preview:'Anteprima importazione Excel',new:'Nuovi',changed:'Da aggiornare',same:'Invariati',blocked:'Da verificare',confirm:'Conferma importazione',cancel:'Annulla',completed:'Importazione completata',problem:'Alcune righe non sono state applicate',duplicate:'Nickname ripetuto nel file',bad:'Dati non validi',leader:'Il rango R5 si gestisce solo tramite trasferimento leadership',officers:'Un R4 non può modificare il rango degli ufficiali',limit:'Superato il massimo di 10 R4',count:'Superato il limite di 100 membri',noChange:'Nessun campo modificato',noData:'Nessun dato da importare',rank:'Rango',power:'Potenza T1',type:'Tipo T1',incomplete:'Le celle vuote mantengono il valore esistente.',failed:'Errore durante il salvataggio',note:'Le modifiche ai ranghi dei profili ACC collegati saranno sincronizzate.'},
 en:{preview:'Excel import preview',new:'New',changed:'To update',same:'Unchanged',blocked:'Review',confirm:'Confirm import',cancel:'Cancel',completed:'Import completed',problem:'Some rows were not applied',duplicate:'Duplicate nickname in file',bad:'Invalid data',leader:'R5 changes require leadership transfer',officers:'R4 cannot change officer ranks',limit:'Maximum 10 R4 exceeded',count:'Maximum 100 members exceeded',noChange:'No changed fields',noData:'No data to import',rank:'Rank',power:'T1 power',type:'T1 type',incomplete:'Empty cells preserve existing values.',failed:'Save failed',note:'Rank changes for linked ACC accounts will be synchronized.'},
 fr:{preview:'Aperçu import Excel',new:'Nouveaux',changed:'À modifier',same:'Inchangés',blocked:'À vérifier',confirm:'Confirmer import',cancel:'Annuler',completed:'Import terminé',problem:'Certaines lignes non appliquées',duplicate:'Pseudo répété',bad:'Données invalides',leader:'Le rang R5 nécessite un transfert de direction',officers:'Un R4 ne peut modifier le rang des officiers',limit:'Maximum 10 R4 dépassé',count:'Maximum 100 membres dépassé',noChange:'Aucune modification',noData:'Rien à importer',rank:'Rang',power:'Puissance T1',type:'Type T1',incomplete:'Les cellules vides conservent les valeurs existantes.',failed:'Erreur de sauvegarde',note:'Les rangs ACC associés seront synchronisés.'},
 es:{preview:'Vista previa Excel',new:'Nuevos',changed:'Actualizar',same:'Sin cambios',blocked:'Revisar',confirm:'Confirmar importación',cancel:'Cancelar',completed:'Importación terminada',problem:'Algunas filas no se aplicaron',duplicate:'Apodo duplicado',bad:'Datos no válidos',leader:'R5 requiere transferir el liderazgo',officers:'R4 no puede cambiar rangos de oficiales',limit:'Máximo 10 R4 superado',count:'Máximo 100 miembros superado',noChange:'Sin cambios',noData:'Nada que importar',rank:'Rango',power:'Potencia T1',type:'Tipo T1',incomplete:'Las celdas vacías conservan los valores actuales.',failed:'Error al guardar',note:'Se sincronizarán los rangos de cuentas ACC vinculadas.'},
 de:{preview:'Excel-Import Vorschau',new:'Neu',changed:'Aktualisieren',same:'Unverändert',blocked:'Prüfen',confirm:'Import bestätigen',cancel:'Abbrechen',completed:'Import abgeschlossen',problem:'Einige Zeilen wurden nicht übernommen',duplicate:'Nickname doppelt',bad:'Ungültige Daten',leader:'R5 nur durch Führungswechsel',officers:'R4 darf Offiziersränge nicht ändern',limit:'Maximal 10 R4 überschritten',count:'Maximal 100 Mitglieder überschritten',noChange:'Keine Änderungen',noData:'Nichts zu importieren',rank:'Rang',power:'T1 Stärke',type:'T1 Typ',incomplete:'Leere Zellen behalten bestehende Werte.',failed:'Speicherfehler',note:'Verknüpfte ACC-Ränge werden synchronisiert.'}
};
function xt(key){const locale=String(l()).slice(0,2).toLowerCase();return(excelLang[locale]||excelLang.it)[key]||excelLang.it[key]||key;}
function excelPower(raw){
 const value=String(raw??'').trim();if(!value)return null;
 const compact=value.replace(/\s/g,'');
 const short=compact.match(/^([0-9]+(?:[.,][0-9]+)?)\s*([kKmMbB])$/);
 if(short){const factor={k:1e3,m:1e6,b:1e9}[short[2].toLowerCase()];return Math.round(Number(short[1].replace(',','.'))*factor)}
 // A T1 column in the downloadable ACC template is often filled as 35,2 or 35.2
 // (millions). Preserve explicit whole-unit values >= 1000 and zero.
 if(/^\d+(?:[.,]\d+)?$/.test(compact)){
  const number=Number(compact.replace(',','.'));
  const power=number>0&&number<1000?Math.round(number*1e6):number;
  if(Number.isSafeInteger(power)&&power>=0&&power<=999999999999)return power;
 }
 throw Error(xt('bad')+': '+raw);
}
function excelType(raw){const v=clean(raw).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(!v)return '';const types={tank:'tank',tanks:'tank',carri:'tank',char:'tank',chars:'tank',tanques:'tank',panzer:'tank',aircraft:'aircraft',aerei:'aircraft',avions:'aircraft',avion:'aircraft',aereos:'aircraft',flugzeuge:'aircraft',missile:'missile',missiles:'missile',missili:'missile',raketen:'missile',mixed:'mixed',mista:'mixed',mixte:'mixed',mixto:'mixed',gemischt:'mixed'};return types[v]??v;}

function previewExcel(rows){return new Promise(resolve=>{
 const veil=el('div','acc-excel-overlay');const dialog=el('section','acc-excel-dialog');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label',xt('preview'));
 const title=el('h3','',xt('preview'));dialog.append(title);
 const totals={new:0,changed:0,same:0,blocked:0};rows.forEach(r=>totals[r.state]++);
 const summary=el('div','acc-excel-summary');for(const key of ['new','changed','same','blocked']){const item=el('div','acc-excel-count');item.append(el('strong','',String(totals[key])),el('span','',xt(key)));summary.append(item)}dialog.append(summary);
 dialog.append(el('p','muted small',xt('incomplete')+' '+xt('note')));
 const scroll=el('div','acc-excel-review');for(const r of rows){const line=el('div','acc-excel-line');const head=el('div','acc-excel-line-head');head.append(el('strong','',r.name),el('span','acc-excel-state '+r.state,xt(r.state)));line.append(head);line.append(el('div','muted small',r.details.length?r.details.join(' · '):r.error||xt('noChange')));if(r.error&&r.state==='blocked')line.append(el('p','acc-excel-error',r.error));scroll.append(line)}dialog.append(scroll);
 const actions=el('div','roster-buttons acc-excel-actions');const cancel=el('button','secondary',xt('cancel'));const confirm=el('button','primary',xt('confirm'));cancel.type=confirm.type='button';confirm.disabled=!totals.new&&!totals.changed;actions.append(cancel,confirm);dialog.append(actions);veil.append(dialog);document.body.append(veil);
 const oldFocus=document.activeElement;const close=answer=>{veil.remove();document.removeEventListener('keydown',onKey);oldFocus?.focus?.();resolve(answer)};const onKey=e=>{if(e.key==='Escape')close(false)};document.addEventListener('keydown',onKey);cancel.onclick=()=>close(false);confirm.onclick=()=>close(true);veil.onclick=e=>{if(e.target===veil)close(false)};cancel.focus();
 });}
async function importExcel(file){
 const c=context();if(!manager(c)||!file||busy||!getClient())return;
 let parsed;try{parsed=await window.ACCRosterXLSX.importRoster(file)}catch(e){status(t('importErr')+': '+errString(e),true);return}
 const byName=new Map(items.map(p=>[norm(p.game_name),p])),occurrences=new Map(),rows=[],rankCounts={};
 for(const raw of parsed){
  const key=norm(clean(raw.game_name));
  occurrences.set(key,(occurrences.get(key)||0)+1);
 }
 for(const item of items)rankCounts[item.rank]=(rankCounts[item.rank]||0)+1;
 let projectedSize=items.length;
 for(const raw of parsed){
  const name=clean(raw.game_name),key=norm(name),prior=byName.get(key);let error='',next=null;
  try{
   if(occurrences.get(key)>1)throw Error(xt('duplicate'));
   const rank=clean(raw.rank).toUpperCase()||prior?.rank||'R1';
   const powerParsed=excelPower(raw.t1_power),power=powerParsed===null?(prior?.t1_power??0):powerParsed;
   const squad=excelType(raw.squad_type)||prior?.squad_type||'';
   next=validate({game_name:name,rank,t1_power:power,squad_type:squad});
   if(!prior&&rank==='R5'||prior&&((prior.rank==='R5'&&rank!=='R5')||(prior.rank!=='R5'&&rank==='R5')))throw Error(xt('leader'));
   if(c.rank==='R4'&&prior&&prior.rank!==rank&&(['R4','R5'].includes(prior.rank)||['R4','R5'].includes(rank)))throw Error(xt('officers'));
   if(c.rank==='R4'&&!prior&&['R4','R5'].includes(rank))throw Error(xt('officers'));
   if(!prior){projectedSize++;rankCounts[rank]=(rankCounts[rank]||0)+1}else if(prior.rank!==rank){rankCounts[prior.rank]--;rankCounts[rank]=(rankCounts[rank]||0)+1;}
  }catch(e){error=errString(e)||xt('bad')}
  const details=[];
  if(next){if(!prior||prior.rank!==next.rank)details.push(xt('rank')+': '+(prior?.rank||'—')+' → '+next.rank);
  if(!prior||Number(prior.t1_power||0)!==next.t1_power)details.push(xt('power')+': '+(prior?formatPower(prior.t1_power):'—')+' → '+formatPower(next.t1_power));
  if(!prior||(prior.squad_type||'')!==next.squad_type)details.push(xt('type')+': '+(prior?.squad_type||'—')+' → '+(next.squad_type||'—'));}
  rows.push({name:name||'(empty)',prior,next,details,state:error?'blocked':!prior?'new':details.length?'changed':'same',error});
 }
 if(projectedSize>LIMIT){for(const r of rows)if(r.state==='new'){r.state='blocked';r.error=xt('count')}}
 if((rankCounts.R4||0)>10){for(const r of rows)if(r.state!=='blocked'&&r.next?.rank==='R4'&&r.prior?.rank!=='R4'){r.state='blocked';r.error=xt('limit')}}
 if(!rows.length){status(xt('noData'));return}
 if(!await previewExcel(rows))return;
 if(!manager(context())||c.allianceId!==context().allianceId){status(extraRosterText('unauthorized'),true);return}
 busy=true;let created=0,updated=0,failed=0;const errors=[];
 try{
  // Apply rank changes through the atomic RPC. It synchronizes linked accounts and checks permissions again on the server.
  // Doing demotions first avoids a temporary 10-R4 limit when importing a reshuffle.
  const changes=rows.filter(r=>r.state==='changed');
  changes.sort((a,b)=>(a.prior?.rank==='R4'&&a.next.rank!=='R4'?-1:0)-(b.prior?.rank==='R4'&&b.next.rank!=='R4'?-1:0));
  for(const row of [...changes,...rows.filter(r=>r.state==='new')]){
   if(!manager(context())||c.allianceId!==context().allianceId){failed++;errors.push('Alliance changed');break}
   try{let result;
    if(row.prior){
     if(row.next.rank!==row.prior.rank){result=await getClient().rpc('acc_update_roster_player_atomic',{p_alliance_id:c.allianceId,p_roster_id:row.prior.id,p_new_name:row.prior.game_name,p_new_rank:row.next.rank,p_t1_power:row.next.t1_power,p_squad_type:row.next.squad_type});}
     else{result=await getClient().rpc('acc_update_roster_t1_only',{p_alliance_id:c.allianceId,p_roster_id:row.prior.id,p_t1_power:row.next.t1_power,p_squad_type:row.next.squad_type});}
     if(result.error)throw result.error;updated++;
    }else{result=await getClient().from('alliance_members').insert({...row.next,alliance_id:c.allianceId});if(result.error)throw result.error;created++;}
   }catch(e){failed++;errors.push(row.name+': '+errString(e));}
  }
  if(c.allianceId===context().allianceId){await load();const msg=xt('completed')+': '+created+' '+xt('new')+', '+updated+' '+xt('changed')+', '+failed+' '+xt('blocked');status(msg+(errors.length?' · '+errors.slice(0,3).join(' | '):''),!!failed);}
 }finally{busy=false}
}
function init(opts){initRosterPanels();context=opts.context;getClient=opts.client;refreshAccounts=opts.refreshAccounts||refreshAccounts;$('roster-add').onclick=()=>showForm(true);$('roster-open-archive').onclick=()=>showArchivedPicker();$('roster-open-archive').textContent=aw('archive');$('roster-cancel').onclick=()=>showForm(false);$('roster-editor').onsubmit=save;$('roster-search').addEventListener('input',render);$('roster-reset-filters').onclick=()=>{$('roster-search').value='';for(const id of ['roster-filter-rank','roster-filter-type','roster-filter-acc'])$(id).value='';render();};$('roster-sort').onchange=render;for(const id of ['roster-filter-rank','roster-filter-type','roster-filter-acc'])$(id).onchange=render;$('roster-export').onclick=()=>exportExcel();$('roster-template').onclick=()=>exportExcel(true);$('roster-import').onclick=()=>$('roster-file').click();$('roster-file').onchange=async e=>{await importExcel(e.target.files?.[0]);e.target.value=''};translate()}
function open(){const c=context();if(!c.allianceId)return;if(currentAlliance!==c.allianceId){selectRosterPanel(null);items=[];accounts=[];accountsLoaded=false;accountsError=false;currentAlliance=c.allianceId;aliasesById=new Map();aliasEnabled=false;showForm(false);$('roster-search').value='';for(const id of ['roster-filter-rank','roster-filter-type','roster-filter-acc'])$(id).value=''}load()}
const profileWords={
 it:{open:'Scheda',title:'Scheda giocatore',close:'Chiudi',loading:'Caricamento dati…',error:'Impossibile caricare alcuni dati',rank:'Rango',power:'Potenza T1',type:'Tipo T1',link:'Account ACC',connected:'Collegato',unconnected:'Non collegato',scores:'Classifiche',trains:'Treni ricevuti',ds:'Desert Storm',starter:'Titolare',reserve:'Riserva',excluded:'Escluso',noData:'Nessun dato registrato',partial:'I soli punteggi non confermano la partecipazione.',points:'Punti',date:'Data',place:'Posizione',verified:'Assegnazioni in formazione (presenza non verificata)',unknown:'Dati non disponibili',legacy:'Punteggi DS storici',wins:'Vittorie',losses:'Sconfitte'},
 en:{open:'Profile',title:'Player profile',close:'Close',loading:'Loading…',error:'Some data could not be loaded',rank:'Rank',power:'T1 power',type:'T1 type',link:'ACC account',connected:'Linked',unconnected:'Not linked',scores:'Leaderboards',trains:'Trains received',ds:'Desert Storm',starter:'Starter',reserve:'Reserve',excluded:'Excluded',noData:'No saved data',partial:'Scores alone do not verify attendance.',points:'Points',date:'Date',place:'Rank',verified:'Recorded lineup assignments (attendance unverified)',unknown:'Data unavailable',legacy:'Historical DS scores',wins:'Wins',losses:'Losses'},
 fr:{open:'Profil',title:'Profil du joueur',close:'Fermer',loading:'Chargement…',error:'Certaines données sont indisponibles',rank:'Rang',power:'Puissance T1',type:'Type T1',link:'Compte ACC',connected:'Lié',unconnected:'Non lié',scores:'Classements',trains:'Trains reçus',ds:'Desert Storm',starter:'Titulaire',reserve:'Réserve',excluded:'Exclu',noData:'Aucune donnée',partial:'Les scores ne prouvent pas la participation.',points:'Points',date:'Date',place:'Rang',verified:'Affectations prévues (présence non vérifiée)',unknown:'Indisponible',legacy:'Scores DS historiques',wins:'Victoires',losses:'Défaites'},
 es:{open:'Perfil',title:'Perfil del jugador',close:'Cerrar',loading:'Cargando…',error:'Algunos datos no están disponibles',rank:'Rango',power:'Potencia T1',type:'Tipo T1',link:'Cuenta ACC',connected:'Vinculada',unconnected:'No vinculada',scores:'Clasificaciones',trains:'Trenes recibidos',ds:'Desert Storm',starter:'Titular',reserve:'Reserva',excluded:'Excluido',noData:'Sin datos',partial:'Los puntos no prueban la participación.',points:'Puntos',date:'Fecha',place:'Posición',verified:'Asignaciones (asistencia sin verificar)',unknown:'No disponible',legacy:'Puntos DS históricos',wins:'Victorias',losses:'Derrotas'},
 de:{open:'Profil',title:'Spielerprofil',close:'Schließen',loading:'Laden…',error:'Einige Daten sind nicht verfügbar',rank:'Rang',power:'T1-Stärke',type:'T1-Typ',link:'ACC-Konto',connected:'Verknüpft',unconnected:'Nicht verknüpft',scores:'Ranglisten',trains:'Erhaltene Züge',ds:'Desert Storm',starter:'Starter',reserve:'Reserve',excluded:'Ausgeschlossen',noData:'Keine Daten',partial:'Punkte allein bestätigen keine Teilnahme.',points:'Punkte',date:'Datum',place:'Rang',verified:'Aufstellungen (Teilnahme unbestätigt)',unknown:'Nicht verfügbar',legacy:'Historische DS-Punkte',wins:'Siege',losses:'Niederlagen'}
};
const profileText=k=>(profileWords[(context().lang||l()).slice(0,2)]||profileWords.it)[k]||k;
let profileRequest=0,pendingProfileId=null,profileKeyHandler=null,profileOnClose=null;
function closeProfile(notify=true){
 const closed=profileOnClose;profileOnClose=null;
 profileRequest++;pendingProfileId=null;
 if(profileKeyHandler)document.removeEventListener('keydown',profileKeyHandler);
 profileKeyHandler=null;$('acc-player-profile-overlay')?.remove();
 if(notify)closed?.();
}
function makeProfileSection(title){const part=el('section','acc-profile-section');part.append(el('h3','',title));return part}
function profileLine(label,value){const line=el('div','acc-profile-line');line.append(el('span','',label),el('strong','',String(value)));return line}
const PROFILE_PAGE_SIZE=5;
const PROFILE_MORE={it:'Mostra precedenti',en:'Show earlier entries',fr:'Afficher les précédents',es:'Mostrar anteriores',de:'Frühere Einträge anzeigen'};
function appendProfilePage(container,entries,renderRow){
 if(!entries.length)return;
 const lang=(context().lang||l()).slice(0,2);
 const label=PROFILE_MORE[lang]||PROFILE_MORE.en;
 const list=el('div','acc-profile-records');
 container.append(list);
 let end=0;
 const append=()=>{
  const batch=document.createDocumentFragment(),start=end;
  for(const entry of entries.slice(start,start+PROFILE_PAGE_SIZE))batch.append(renderRow(entry));
  end=Math.min(start+PROFILE_PAGE_SIZE,entries.length);
  const first=batch.firstElementChild;
  list.append(batch);
  return first;
 };
 append();
 if(end===entries.length)return;
 const toolbar=el('div','acc-train-toolbar');
 const more=el('button','acc-action acc-action--secondary',label);more.type='button';
 more.onclick=()=>{
  const first=append();
  if(end===entries.length)toolbar.remove();
  if(first){first.tabIndex=-1;first.focus();}
 };
 toolbar.append(more);container.append(toolbar);
}
function profileDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')?s:'—'}
const profileNumber=n=>Number(n).toLocaleString((context().lang||'it').slice(0,2));
async function openPlayerProfile(id,options={}){
 const c=context(),db=getClient();if(!id||!c.allianceId||!db)return false;
 let player=options.standalone&&currentAlliance!==c.allianceId?null:items.find(x=>x.id===id);
 if(!player&&options.standalone){
   const lookup=++profileRequest;
   const {data,error}=await db.from('alliance_members')
    .select('id,alliance_id,game_name,rank,t1_power,total_power,hq_level,squad_type,acc_user_id,archived_at')
    .eq('alliance_id',c.allianceId).eq('id',id).maybeSingle();
   if(error||!data||data.archived_at||lookup!==profileRequest||context().allianceId!==c.allianceId||context().userId!==c.userId||!options.isCurrent?.())return false;
   player=data;
 }
 if(!player){pendingProfileId=id;return false;}
 if(options.standalone&&!options.isCurrent?.())return false;
 closeProfile(false);const ticket=++profileRequest,originalAlliance=c.allianceId;profileOnClose=options.onClose||null;
 const overlay=el('div','acc-player-profile-overlay');overlay.id='acc-player-profile-overlay';overlay.setAttribute('role','presentation');
 const panel=el('section','acc-player-profile');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',profileText('title')+': '+player.game_name);panel.tabIndex=-1;
 const head=el('div','acc-profile-header'),titles=el('div','');titles.append(el('small','muted',profileText('title')),el('h2','',player.game_name));const close=el('button','secondary',profileText('close'));close.type='button';close.onclick=()=>closeProfile();head.append(titles,close);panel.append(head);
 const overview=makeProfileSection(profileText('title'));overview.classList.add('acc-profile-overview');overview.append(profileLine(profileText('rank'),player.rank||'—'),profileLine(profileText('power'),formatPower(player.t1_power)),profileLine(growthText('total'),player.total_power==null?'—':formatPower(player.total_power)),profileLine(growthText('hq'),player.hq_level??'—'),profileLine(profileText('type'),player.squad_type?t(player.squad_type):'—'),profileLine(profileText('link'),profileText(player.acc_user_id?'connected':'unconnected')));panel.append(overview);

 if(manager(c)){
   const box=makeProfileSection(growthText('edit'));box.classList.add('acc-growth-edit');
   const form=el('form','acc-growth-form');
   const row=el('div','acc-growth-form-row');
   const totalLabel=el('label','',growthText('total')+' (M)');const totalInput=el('input');totalInput.type='text';totalInput.inputMode='decimal';totalInput.placeholder='167.0';totalInput.value=player.total_power==null?'':String(Number(player.total_power)/1e6);totalLabel.append(totalInput);
   const hqLabel=el('label','',growthText('hq'));const hqInput=el('input');hqInput.type='number';hqInput.min='1';hqInput.max='99';hqInput.step='1';hqInput.placeholder='32';hqInput.value=player.hq_level??'';hqLabel.append(hqInput);row.append(totalLabel,hqLabel);form.append(row);
   const saveButton=el('button','primary',growthText('save'));saveButton.type='submit';form.append(saveButton);
   const result=el('p','muted small');result.setAttribute('role','status');form.append(result);
   form.addEventListener('submit',async e=>{e.preventDefault();const change={id:player.id};
     try{const powerInput=totalInput.value.trim().replace(',','.');if(powerInput){if(!/^\d+(?:\.\d{1,6})?$/.test(powerInput))throw Error(growthText('invalid'));const power=Math.round(Number(powerInput)*1e6);if(!Number.isSafeInteger(power)||power<0||power>999999999999)throw Error(growthText('invalid'));change.total_power=power;}
       if(hqInput.value.trim()){const hq=Number(hqInput.value);if(!Number.isInteger(hq)||hq<1||hq>99)throw Error(growthText('invalid'));change.hq_level=hq;}
       if(Object.keys(change).length===1)throw Error(growthText('invalid'));
       saveButton.disabled=true;result.textContent=growthText('saving');
       const answer=await applyGrowthBatch([change],'manual');
       if(originalAlliance!==context()?.allianceId)return;
       result.textContent=growthText('saved')+' ('+(answer?.updated??0)+')';
       const active=items.find(x=>x.id===player.id);if(active){if(change.total_power!=null)active.total_power=change.total_power;if(change.hq_level!=null)active.hq_level=change.hq_level;}for(const line of overview.querySelectorAll('.acc-profile-line')){const key=line.querySelector('span')?.textContent;const strong=line.querySelector('strong');if(!strong)continue;if(key===growthText('total'))strong.textContent=change.total_power!=null?formatPower(change.total_power):(player.total_power==null?'—':formatPower(player.total_power));if(key===growthText('hq'))strong.textContent=change.hq_level??player.hq_level??'—';}render();
     }catch(err){result.textContent=growthText('error')+': '+errString(err)}finally{saveButton.disabled=false}
   });box.append(form);panel.append(box);
 }
 const content=el('div','acc-profile-content');content.append(el('p','muted',profileText('loading')));panel.append(content);overlay.append(panel);document.body.append(overlay);panel.focus({preventScroll:true});options.onOpen?.();
 overlay.addEventListener('click',e=>{if(e.target===overlay)closeProfile()});profileKeyHandler=e=>{if(e.key==='Escape')closeProfile()};document.addEventListener('keydown',profileKeyHandler);
 const queries=[
 db.from('acc_leaderboard_scores').select('event_type,event_date,slot,score,leaderboard_rank').eq('alliance_id',originalAlliance).eq('player_id',id).order('event_date',{ascending:false}).limit(250),
 db.from('acc_train_assignments').select('train_date,criterion,status').eq('alliance_id',originalAlliance).eq('player_id',id).eq('status','assigned').order('train_date',{ascending:false}).limit(200),
 db.from('acc_ds_player_scores').select('event_friday,slot,personal_points,leaderboard_rank').eq('alliance_id',originalAlliance).eq('player_id',id).order('event_friday',{ascending:false}).limit(200),
 db.from('acc_ds_battle_records').select('id,event_friday,slot,outcome,final_roster').eq('alliance_id',originalAlliance).order('event_friday',{ascending:false}).limit(150),
 db.from('acc_ds_manual_history').select('id,event_friday,slot,outcome,final_roster').eq('alliance_id',originalAlliance).order('event_friday',{ascending:false}).limit(150),
 db.from('acc_ds_history_corrections').select('source,source_id,outcome,final_roster').eq('alliance_id',originalAlliance).limit(300),
 db.from('acc_ds_rotation_exclusions').select('event_friday,player_id').eq('alliance_id',originalAlliance).eq('player_id',id).limit(150),
 db.from('acc_train_second_assignments').select('train_date,criterion,status').eq('alliance_id',originalAlliance).eq('player_id',id).eq('status','assigned').order('train_date',{ascending:false}).limit(200)
 ];
 const results=await Promise.allSettled(queries);if(ticket!==profileRequest||context().allianceId!==originalAlliance||!overlay.isConnected)return;
 const rows=i=>results[i].status==='fulfilled'&&!results[i].value.error?results[i].value.data||[]:[];
 const partial=results.some(x=>x.status==='rejected'||x.value?.error);content.replaceChildren();
 if(partial)content.append(el('p','muted small',profileText('error')));
 const scoreSection=makeProfileSection(profileText('scores'));const scoreRows=rows(0);const names={vs_daily:'VS · '+profileText('date'),vs_weekly:'VS · '+profileText('scores'),donations_weekly:'Donazioni · '+profileText('scores'),ds:'Desert Storm'};
 for(const group of ['vs_daily','vs_weekly','donations_weekly','ds']){
  const groupRows=scoreRows.filter(x=>x.event_type===group);
  if(!groupRows.length)continue;
  const details=el('details','acc-profile-group');
  details.append(el('summary','',(names[group]||group)+' ('+groupRows.length+')'));
  appendProfilePage(details,groupRows,r=>profileLine(profileDate(r.event_date)+(r.slot?' · '+r.slot:''),profileNumber(r.score)+(r.leaderboard_rank?' · #'+r.leaderboard_rank:'')));
  scoreSection.append(details);
 }
 if(scoreSection.querySelector('details'))content.append(scoreSection);
 const trains=makeProfileSection(profileText('trains')),trainRows=[...rows(1),...rows(7).map(row=>({...row,departure:2}))].sort((a,b)=>b.train_date.localeCompare(a.train_date)||Number(a.departure||1)-Number(b.departure||1)).slice(0,200);trains.append(el('p','muted small',String(trainRows.length)+' '+profileText('trains').toLowerCase()));if(!trainRows.length)trains.append(el('p','muted small',profileText('noData')));appendProfilePage(trains,trainRows,r=>profileLine(profileDate(r.train_date)+(r.departure===2?' · ②':''),r.criterion||'—'));content.append(trains);
 const ds=makeProfileSection(profileText('ds'));const correctionMap=new Map(rows(5).map(x=>[x.source+':'+x.source_id,x]));const roles=[];for(const [source,entries] of [['live',rows(3)],['manual',rows(4)]])for(const entry of entries){const fix=correctionMap.get(source+':'+entry.id);const final=fix?.final_roster||entry.final_roster;if(!Array.isArray(final?.starters)||!Array.isArray(final?.reserves))continue;const has=(list)=>list.some(x=>(typeof x==='string'?x:x?.id)===id);const role=has(final.starters)?'starter':has(final.reserves)?'reserve':null;if(role)roles.push({date:entry.event_friday,slot:entry.slot,role});}
 const exclusions=rows(6);const counts={starter:roles.filter(x=>x.role==='starter').length,reserve:roles.filter(x=>x.role==='reserve').length,excluded:exclusions.length};const summary=el('div','acc-profile-ds-counts');for(const k of ['starter','reserve','excluded'])summary.append(profileLine(profileText(k),counts[k]));ds.append(el('h4','',profileText('verified')),summary);
 const dsEvents=[...roles.map(x=>({...x,role:profileText(x.role)})),...exclusions.map(x=>({date:x.event_friday,slot:'',role:profileText('excluded')}))].sort((a,b)=>String(b.date).localeCompare(String(a.date)));const eventBox=el('details','acc-profile-group');eventBox.append(el('summary','',profileText('verified')+' ('+dsEvents.length+')'));appendProfilePage(eventBox,dsEvents,x=>profileLine(profileDate(x.date)+(x.slot?' · Team '+x.slot:''),x.role));if(!dsEvents.length)eventBox.append(el('p','muted small',profileText('noData')));ds.append(eventBox);
 const legacy=rows(2);if(legacy.length){const old=el('details','acc-profile-group');old.append(el('summary','',profileText('legacy')+' ('+legacy.length+')'));appendProfilePage(old,legacy,x=>profileLine(profileDate(x.event_friday)+(x.slot?' · Team '+x.slot:''),profileNumber(x.personal_points||0)));ds.append(old)}ds.append(el('p','muted small',profileText('partial')));content.append(ds);
}
function reset(){restoreSelectedId='';allowNewAfterReview='';$('acc-archive-picker')?.remove();closeProfile(false);for(const id of ['roster-approval-popup','roster-match-popup','roster-officer-link-popup'])$(id)?.remove();linkRequests=[];aliasesById=new Map();aliasEnabled=false;rosterRequest++;awaitingRoster=false;items=[];accounts=[];accountsLoaded=false;accountsError=false;currentAlliance=null;if($('roster-list'))$('roster-list').replaceChildren();status('')}

const growthStrings={
 it:{total:'Potenza totale',hq:'Livello HQ',edit:'Aggiorna potenza totale e HQ',save:'Salva crescita',saving:'Salvataggio…',saved:'Aggiornato',error:'Errore',invalid:'Inserisci una potenza valida in milioni e/o un HQ fra 1 e 99'},
 en:{total:'Total power',hq:'HQ level',edit:'Update total power and HQ',save:'Save growth',saving:'Saving…',saved:'Updated',error:'Error',invalid:'Enter power in millions and/or HQ level 1–99'},
 fr:{total:'Puissance totale',hq:'Niveau QG',edit:'Modifier la puissance totale et le QG',save:'Enregistrer',saving:'Enregistrement…',saved:'Mis à jour',error:'Erreur',invalid:'Valeur de puissance (millions) ou niveau QG 1–99 requis'},
 es:{total:'Potencia total',hq:'Nivel CG',edit:'Actualizar potencia total y CG',save:'Guardar',saving:'Guardando…',saved:'Actualizado',error:'Error',invalid:'Potencia válida en millones o nivel 1–99'},
 de:{total:'Gesamtstärke',hq:'HQ-Level',edit:'Gesamtstärke und HQ aktualisieren',save:'Speichern',saving:'Speichert…',saved:'Aktualisiert',error:'Fehler',invalid:'Gültige Stärke oder HQ-Level 1–99 erforderlich'}
};
const growthText=k=>(growthStrings[l()]||growthStrings.it)[k]||growthStrings.it[k];
async function applyGrowthBatch(changes,source='screenshot'){
 const c=context();if(!manager(c)||!getClient()||currentAlliance!==c.allianceId)throw Error('R4/R5 required');
 if(!Array.isArray(changes)||!changes.length||changes.length>100)throw Error('Invalid growth batch');
 const allowed=new Set(items.map(x=>x.id));const seen=new Set();
 for(const change of changes){if(!allowed.has(change.id)||seen.has(change.id))throw Error('Invalid or duplicate member');seen.add(change.id)}
 const {data,error}=await getClient().rpc('acc_save_growth_batch_v1',{p_alliance_id:c.allianceId,p_changes:changes,p_source:source});
 if(error)throw error;
 return data;
}
async function syncVisionRoster(batch){
 const c=context();if(!manager(c)||!getClient()||currentAlliance!==c.allianceId)throw Error('R4/R5 required');
 if(!batch||!Array.isArray(batch.updates)||!Array.isArray(batch.additions)||!Array.isArray(batch.archives))throw Error('Invalid roster sync');
 const {data,error}=await getClient().rpc('acc_sync_vision_roster_v2',{
  p_alliance_id:c.allianceId,p_updates:batch.updates,p_additions:batch.additions,p_archives:batch.archives,
  p_complete:!!batch.complete,p_expected_total:batch.complete?batch.expectedTotal:null});
 if(error)throw error;return data;
}
async function reloadGrowth(){await load();return items.length}
window.ACCRoster={init,open,translate,reset,validate,setAccounts,openProfile:openPlayerProfile,closeProfile,saveVisionGrowth:applyGrowthBatch,syncVisionRoster,reloadVisionRoster:reloadGrowth,getVisionSnapshot:()=>({canWrite:manager(context()),rank:context().rank,userId:context().userId,allianceId:context().allianceId,members:items.map(p=>({id:p.id,game_name:p.game_name,rank:p.rank,t1_power:p.t1_power,total_power:p.total_power,hq_level:p.hq_level,acc_user_id:p.acc_user_id})),aliases:[...aliasesById.entries()].flatMap(([id,names])=>names.map(nickname=>({id,nickname})))} )};
})();
