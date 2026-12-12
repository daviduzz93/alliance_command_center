/* ACC v6.62 DEV: guide originali, nessuna operazione database. */
(()=>{'use strict';
const labels={
it:['Stagioni','Guide di gioco','Eventi','Consigli per la spesa','Cerca una guida...','Pre-stagione','Settimana','Celebrazione','Trucchi e suggerimenti','Panoramica','Priorità','Strategia','Da evitare','Consiglio','Gratuito','Low spender','Mid spender','Controlla calendario e regole aggiornate nel gioco.','Le valutazioni non garantiscono ricompense. Non acquistare senza un obiettivo preciso.','Nessuna guida trovata'],
en:['Seasons','Game guides','Events','Spending advice','Search guides...','Pre-season','Week','Celebration','Tips & tricks','Overview','Priorities','Strategy','Avoid','Tip','F2P','Low spender','Mid spender','Check current schedules and rules in-game.','Reward values are not guaranteed. Do not buy without a clear goal.','No guides found'],
fr:['Saisons','Guides du jeu','Événements','Conseils d’achat','Rechercher...','Avant-saison','Semaine','Célébration','Astuces','Vue d’ensemble','Priorités','Stratégie','À éviter','Conseil','Gratuit','Petit budget','Budget moyen','Vérifiez les règles dans le jeu.','Les récompenses ne sont pas garanties. N’achetez pas sans objectif précis.','Aucun guide trouvé'],
es:['Temporadas','Guías del juego','Eventos','Consejos de compra','Buscar guía...','Pretemporada','Semana','Celebración','Trucos','Resumen','Prioridades','Estrategia','Evitar','Consejo','Gratis','Gasto bajo','Gasto medio','Comprueba las reglas dentro del juego.','Las recompensas no están garantizadas. No compres sin un objetivo claro.','No hay guías'],
de:['Saisons','Spielanleitungen','Events','Kaufberatung','Guides suchen...','Vorsaison','Woche','Feier','Tipps','Überblick','Prioritäten','Strategie','Vermeiden','Tipp','Kostenlos','Wenig Ausgaben','Mittlere Ausgaben','Aktuelle Regeln im Spiel prüfen.','Belohnungen sind nicht garantiert. Kaufe nur für ein klares Ziel.','Keine Guides gefunden']};
const seasonNames=[['Peste Cremisi','Crimson Plague'],['Tempesta Polare','Polar Storm'],['Regno Dorato','Golden Kingdom'],['Isola della Notte Eterna','Evernight Isle'],['Selvaggio West','Wild West'],['Foresta delle Ombre','Shadow Rainforest']];
// [id, titolo italiano, titolo inglese, spiegazione originale italiana, icona]
const games=[
['air','Squadra Aerea','Aircraft Squad','DVA, Morrison e Lucius: verifica ruoli, sinergie e priorità delle abilità nella tua formazione.','✈'],
['tank','Squadra Carri','Tank Squad','Distingui difensori in prima fila e danni in seconda; concentra abilità e equipaggiamento sulla squadra principale.','▣'],
['missile','Squadra Missili','Missile Squad','Valuta tipo, difesa della prima fila e danni della seconda; controlla i vantaggi di tipo.','⌖'],
['mech','Gorilla Mech','Gorilla Mech','Confronta il costo di ogni potenziamento con il beneficio effettivo per la tua squadra.','⚙'],
['research','Ricerche e forze speciali','Research & Special Forces','Dai priorità ai prerequisiti dei grandi traguardi e coordina le accelerazioni con VS.','⌬'],
['equipment','Equipaggiamento eroi','Hero Gear','Assegna l’equipaggiamento in base al ruolo e investi prima nei personaggi principali.','◆']
];
const events=[
['vs','Duello Alleanze','Alliance Duel','Pianifica le attività giornaliere e conserva gli acceleratori per i giorni che assegnano più punti.','⚔'],
['arms','Corsa agli Armamenti','Arms Race','Scegli le fasce che puoi completare con le risorse già disponibili.','◷'],
['train','Treno dell’Alleanza','Alliance Train','Gestisci conducente e invitati in modo trasparente e rispetta le finestre di partecipazione.','▤'],
['marshal','Guardia del Maresciallo','Marshal’s Guard','Organizza i raduni e distribuisci i partecipanti prima dell’inizio.','◇'],
['zombie','Invasione Zombie','Zombie Invasion','Prepara energia e squadre PvE; confronta il costo energetico con le ricompense.','☣'],
['siege','Assedio Zombie','Zombie Siege','Programma rinforzi e controlla le regole delle ondate e dei presidi.','▣'],
['general','Prova del Generale','General’s Trial','Scegli una difficoltà realistica per la forza e la presenza dei partecipanti.','★'],
['wanted','Boss Ricercati','Wanted Bosses','Sperimenta più formazioni e conserva il risultato del tentativo con maggior danno.','◎'],
['glacier','Glaciaredon','Glacieradon','Coordina gli attacchi e verifica ricompense e requisiti aggiornati.','❄'],
['rampage','Boss Furiosi','Rampage Bosses','Sfrutta le debolezze del bersaglio, non soltanto la potenza complessiva.','♨'],
['desert','Campo di Battaglia Desert Storm','Desert Storm Battlefield','Definisci edifici, assaltatori, riserve e spostamenti nelle diverse fasi.','⚑'],
['winter','Campo di Battaglia Winter Storm','Winter Storm Battlefield','Prepara occupazioni e rotazioni secondo le regole del campo di battaglia attivo.','❄'],
['canyon','Canyon Storm','Canyon Storm','Controlla stagione, iscrizioni e obiettivi prima di preparare le formazioni.','△'],
['capital','Guerra del Campidoglio','Capitol War','Definisci comando, presidi, rinforzi e priorità difensive.','♜'],
['ammo','Festival delle Munizioni','Ammo Bonanza','Completa le attività gratuite per ottenere munizioni da usare nel Bottino del Bersaglio.','▦'],
['bullseye','Bottino del Bersaglio','Bullseye Loot','Seleziona il premio bersaglio e valuta il numero di tentativi sostenibile con le munizioni.','◎'],
['champion','Duello dei Campioni','Champion Duel','Verifica regole di formazione, scadenze e modalità di iscrizione.','♛'],
['predator','Predatore dei Cieli','Sky Predator','Valuta potenziamenti e condizioni delle sfide prima di investire.','✈']
];
const eventDetails={
 vs:[['Preparazione','Tieni separati i materiali per costruzione, ricerca, reclutamento e addestramento. Cerca di usarli nel giorno del duello in cui producono punti.'],['Durante l’evento','Prima di consumare una risorsa, confronta il vantaggio VS con quello della Corsa agli Armamenti.'],['Errore comune','Spendere tutte le accelerazioni appena disponibili e arrivare senza risorse alla giornata decisiva.']],
 ammo:[['Raccolta munizioni','Controlla le missioni gratuite dell’evento e completa le attività a costo zero prima di comprare pacchetti.'],['Utilizzo','Le munizioni servono nella scheda Bottino del Bersaglio. Scegli prima il premio e poi decidi quante munizioni impiegare.'],['Errore comune','Confondere la disponibilità di un premio con la certezza di ottenerlo in pochi tentativi.']],
 bullseye:[['Obiettivo','Seleziona una ricompensa utile alla tua progressione; ogni bersaglio aperto consuma munizioni.'],['Pianificazione','Verifica le munizioni accumulate e i costi potenziali di più livelli prima di iniziare a consumarle.'],['Errore comune','Comprare munizioni aggiuntive senza aver stabilito un limite.']],
 desert:[['Prima della partita','Definisci 20 titolari e 10 riserve, quando previsti dalle regole del tuo evento, e assegna gli edifici.'],['Fase iniziale','Punta al controllo degli edifici sbloccati e pianifica gli spostamenti successivi.'],['Fasi successive','Coordina obiettivi ad alto punteggio e, nei minuti finali, valuta le opportunità delle casse rifornimenti.'],['Errore comune','Lasciare gli edifici occupati senza copertura o non comunicare i cambi di obiettivo.']],
 winter:[['Preparazione','Controlla le regole specifiche di Winter Storm e definisci la squadra prima della finestra di ingresso.'],['Durante la battaglia','Condividi i bersagli e registra gli interventi che richiedono rinforzi.']],
 general:[['Difficoltà','Scegli la prova in base alla potenza effettiva e al numero dei partecipanti disponibili.'],['Coordinamento','Prepara orari e ruoli, poi concentrati sugli obiettivi che il gruppo può completare.']],
 zombie:[['Preparazione','Tieni energia per gli zombie e scegli una squadra PvE adatta.'],['Efficienza','Confronta ricompense per energia spesa prima di scegliere i bersagli.']],
 wanted:[['Danno massimo','Prova diverse formazioni e confronta il danno del singolo tentativo.'],['Ottimizzazione','Adatta eroi, abilità ed equipaggiamento al tipo del bersaglio.']],
 train:[['Rotazione','Mantieni uno storico dei conducenti e distribuisci le opportunità in modo trasparente.'],['Organizzazione','Avvisa gli invitati in tempo e verifica la finestra di partenza.']],
 marshal:[['Raduni','Scegli comandanti e partecipanti, poi concorda gli orari.'],['Danni','Confronta i risultati e correggi le formazioni per i tentativi futuri.']]
};
const spend=[ 
['spark','Mercato Scintillante','Sparkling Market','Confronta valuta ottenibile gratuitamente e costo dei premi prima di acquistare pacchetti.','✦'],
['energy','Bottino Energetico','Energy Loot','Calcola quanta energia utilizzerai davvero e confronta l’offerta con le alternative gratuite.','ϟ'],
['ammo','Festival delle Munizioni','Ammo Bonanza','Valuta le munizioni che puoi accumulare senza acquisti e il premio-obiettivo.','▦'],
['bullseye','Bottino del Bersaglio','Bullseye Loot','Il premio scelto non equivale a una garanzia sul costo: valuta i tentativi necessari.','◎'],
['passes','Pass stagionali','Season Passes','Confronta giorni rimanenti, obiettivi realizzabili e ricompense effettivamente sbloccabili.','▤'],
['monthly','Abbonamenti e offerte ricorrenti','Monthly Offers','Confronta il beneficio cumulativo, non solo il bonus immediato.','▣'],
['market','Mercato Nero','Black Market','Dai priorità agli oggetti rari e verifica quando scade la valuta.','◆'],
['packs','Pacchetti evento','Event Packs','Non acquistare per inseguire una ricompensa senza conoscere i costi per arrivarci.','▧']
];

// Editoriale ACC: contenuti originali e conservativi; nessuna promessa su prezzi o drop.
const editorial={
 air:[['Come costruire la squadra','Organizza due difensori o unità resistenti davanti e tre eroi orientati al danno e al supporto dietro. Verifica il tipo effettivo degli eroi e il bonus di composizione prima di sostituirli.'],['Priorità di sviluppo','Porta prima la tua squadra principale a una soglia omogenea. Potenzia abilità che migliorano il danno effettivo, poi sopravvivenza e abilità situazionali.'],['Ordine delle stelle','Non esiste un ordine valido per ogni account: confronta la prossima abilità sbloccata, i frammenti già posseduti e il ruolo del singolo eroe.'],['Contro chi usarla','Verifica i vantaggi di tipo e prova la formazione in uno scontro comparabile prima di cambiare investimenti permanenti.']],
 tank:[['Posizionamento','Schiera in prima fila gli eroi con protezione e resistenza; lascia alle retrovie quelli dedicati a danno e supporto.'],['Progressione','Concentra livelli, stelle ed equipaggiamento sui cinque eroi realmente utilizzati: distribuire tutto su due squadre incomplete rallenta la crescita.'],['Abilità','Per la prima fila valuta mitigazione, scudi e sopravvivenza; per la seconda confronta i danni delle abilità nel combattimento reale.'],['Errori frequenti','Non scegliere i cinque eroi soltanto per rarità o potenza totale, ignorando tipo, ruolo e sinergie.']],
 missile:[['Ruoli','Distingui i personaggi che assorbono i danni da quelli che devono infliggerli. Controlla che la linea posteriore non resti esposta.'],['Investimenti','Punta prima sulla formazione principale e solo dopo su una squadra secondaria missilistica, se non è la tua prima scelta.'],['Abilità','Valuta gli effetti che entrano in azione più spesso, non soltanto i valori mostrati nella schermata delle abilità.'],['Test','Confronta contro lo stesso bersaglio due disposizioni e annota perdite e danno effettivo.']],
 mech:[['Prima di spendere','Controlla quali materiali sono richiesti per il prossimo grado e se completarlo sblocca una capacità utile subito.'],['Ordine di potenziamento','Dai precedenza agli upgrade che migliorano stabilmente la squadra principale; evita di frammentare materiali rari in nodi marginali.'],['Confronto','Misura il beneficio ottenuto in una modalità di gioco ripetibile, a parità di squadra e bersaglio.']],
 research:[['Priorità','Elenca prima i requisiti delle tecnologie che vuoi sbloccare. Una ricerca forte ma senza prerequisiti completati non è una priorità praticabile.'],['Sinergia VS','Tieni pronti acceleratori e risorse per le giornate ricerca del Duello Alleanze, senza bloccare per giorni un progresso essenziale.'],['Risorse rare','Dedica le risorse specialistiche ai traguardi previsti dal tuo piano, evitando acquisti casuali a metà percorso.']],
 equipment:[['Dove investire','Potenzia gli oggetti della squadra principale prima di distribuire equipaggiamento costoso sulle riserve.'],['Ruolo','Per chi subisce colpi dai priorità alla tenuta; per gli eroi offensivi valuta gli attributi che aumentano il danno reale.'],['Confronto','Prima di smontare o spostare un pezzo, confronta statistiche e risultato in battaglia.']]
};
const eventMore={
 arms:[['Pianificazione','Controlla le fasce orarie del tuo server e scegli quelle in cui puoi completare le attività con il minor spreco di risorse.'],['Combinazione VS','Quando possibile fai coincidere progressi di ricerca, edifici o addestramento con il giorno VS corrispondente.'],['Errore da evitare','Non consumare una grande quantità di acceleratori solo per raggiungere l’ultimo premio di una fascia se il costo supera il valore della ricompensa.']],
 siege:[['Prima delle ondate','Verifica le regole di invio rinforzi e prepara i membri che possono difendere le basi più vulnerabili.'],['Coordinamento','Concorda chi invia truppe a chi e monitora le ondate: la forza distribuita bene può valere più della forza concentrata.'],['Dopo l’evento','Controlla dove la difesa si è fermata, poi adatta rinforzi e composizioni alla prossima edizione.']],
 glacier:[['Organizzazione','Avvisa in anticipo i partecipanti e verifica i requisiti dell’evento, inclusi limite ai raduni e ricompense disponibili.'],['Formazioni','Distribuisci i giocatori più forti nei raduni in modo che i gruppi possano completarsi.'],['Valutazione','Confronta partecipazione e premi: non avviare gruppi destinati a restare incompleti.']],
 rampage:[['Bersaglio','Leggi le abilità e le resistenze del boss prima di scegliere gli eroi.'],['Tentativi','Confronta il danno a parità di condizioni, cambiando una variabile alla volta.'],['Gestione risorse','Controlla il costo in energia o tentativi, evitando di investire soltanto in base alla classifica.']],
 canyon:[['Verifica disponibilità','Canyon Storm può dipendere dalla stagione o dalla disponibilità sul server. Controlla la scheda evento prima di preparare squadre.'],['Piano','Concorda ruoli, riserve e priorità di obiettivo prima dell’ingresso.'],['Debrief','Registra cosa ha funzionato e correggi la formazione alla sessione successiva.']],
 capital:[['Preparazione','Stabilisci chi comanda, chi presidia le strutture e chi interviene con rinforzi.'],['Comunicazioni','Mantieni un unico canale operativo durante le fasi principali, evitando ordini contrastanti.'],['Riserve','Prepara un secondo gruppo disponibile a sostituire i difensori che perdono truppe.']],
 champion:[['Prima dell’iscrizione','Controlla requisiti di ingresso, durata e formato delle battaglie nella tua versione del gioco.'],['Squadra','Prepara una formazione equilibrata e verifica le condizioni del confronto.'],['Ricompense','Valuta gli obiettivi raggiungibili senza sottrarre risorse essenziali al tuo sviluppo.']],
 predator:[['Preparazione','Leggi i requisiti aggiornati prima di scegliere bersaglio e formazione.'],['Efficacia','Confronta più tentativi cambiando squadre o potenziamenti in maniera controllata.'],['Limiti','Non inseguire un risultato casuale investendo risorse rare senza conoscere il margine di miglioramento.']],
 marshal:[['Organizzazione','Pubblica l’orario in anticipo e prepara i raduni, assegnando i capigruppo più adatti.'],['Durante','Ottimizza gli ingressi nei raduni e monitora i partecipanti che rimangono esclusi.'],['Dopo','Confronta danni e partecipazione per capire dove migliorare.']],
 train:[['Conducente','Registra le assegnazioni precedenti e rendi chiara la rotazione.'],['Invitati','Conferma chi è disponibile prima della partenza e prepara riserve.'],['Storico','Usa frequenza, partecipazione e rotazione per distribuire le opportunità senza favoritismi.']],
 general:[['Scegli la difficoltà','Valuta la forza reale dei partecipanti attivi, non la sola potenza nominale dell’alleanza.'],['Preparazione','Concorda partecipazione, squadre e obiettivi prima di avviare la prova.'],['Se fallite','Annota quali fasi bloccano il gruppo e scegli una difficoltà più adatta, invece di sprecare tentativi.']],
 zombie:[['Risorse','Controlla la tua energia e quella che puoi recuperare senza spese.'],['Bersagli','Scegli zombie che puoi eliminare in modo affidabile e confronta ricompense e costo energetico.'],['Cooperazione','Concorda con l’alleanza l’uso dei raduni sugli obiettivi più importanti.']],
 wanted:[['Confronto equo','Prova la stessa difficoltà con due squadre differenti e valuta il danno totale, non soltanto la potenza dichiarata.'],['Ottimizzazione','Adatta l’equipaggiamento e gli eroi ai bonus rilevanti per il boss.'],['Tentativi','Conserva i tentativi migliori come riferimento, evitando sostituzioni permanenti dopo un singolo risultato fortunato.']],
 winter:[['Regole','Verifica gli edifici e i punteggi specifici di Winter Storm: non assumere che siano identici a Desert Storm.'],['Formazione','Prepara titolari, riserve e obiettivi prima della battaglia.'],['Coordinamento','Avvisa i giocatori dei cambi di bersaglio e monitora gli edifici lasciati senza difesa.']],
 vs:[['Preparazione settimanale','Organizza in anticipo ricerca, costruzione, addestramento e aperture delle ricompense nei rispettivi giorni VS.'],['Sinergia','Cerca di sincronizzare gli obiettivi con la Corsa agli Armamenti, senza compromettere la crescita della base.'],['Ultimo giorno','Prima del PvP definisci rischi, protezioni e partecipazione, evitando di esporre inutilmente i membri meno preparati.'],['Errore da evitare','Aprire tutte le ricompense e consumare acceleratori senza considerare il calendario del Duello.']],
 ammo:[['Prima di iniziare','Verifica quante munizioni puoi ottenere gratuitamente dalle missioni.'],['Piano','Scegli il premio-obiettivo nel Bottino del Bersaglio e fissa un limite di spesa prima di utilizzare risorse.'],['Attenzione','Probabilità e costi possono cambiare: un bersaglio desiderato non equivale a una ricompensa garantita.']],
 bullseye:[['Fissa un obiettivo','Decidi prima quale ricompensa ti serve davvero e confrontala con premi acquistabili in altri modi.'],['Munizioni','Non consumare tutto automaticamente: controlla scadenza, regole e risorse residue.'],['Attenzione','Non inseguire perdite o tentativi sfavorevoli. Un limite deciso prima protegge meglio il budget.']],
 desert:[['Prima della battaglia','Verifica orari e iscrizioni; prepara titolari, riserve e compiti per i primi edifici.'],['Primi minuti','Concentrati sugli edifici disponibili, con coordinamento tra attacco e difesa.'],['Dopo gli sblocchi','Riassegna gruppi ai bersagli di maggior valore senza abbandonare per errore obiettivi essenziali.'],['Ultimi minuti','Valuta le casse rifornimenti e la tenuta degli edifici; comunica rapidamente gli spostamenti.']]
};
const spendingGuides={
 spark:[['Come funziona la scelta','Controlla come si ottiene la valuta del Mercato Scintillante, quali premi sono garantiti e quando scade l’evento.'],['F2P','Accumula valuta gratuita e punta a un premio raggiungibile: evita di distribuire la valuta su ricompense secondarie.'],['Low spender','Acquista soltanto se un piccolo intervento ti porta a una soglia di ricompensa certa e utile.'],['Mid spender','Confronta il valore dei pacchetti e non inseguire gli ultimi premi senza stimarne il costo totale.']],
 energy:[['Cosa misurare','Confronta energia ottenuta, costo del pacchetto e benefici dell’evento in cui la spenderesti.'],['F2P','Usa recuperi gratuiti e programma le attività a energia nei periodi con premi aggiuntivi.'],['Low spender','Evita di acquistare energia che non riuscirai a utilizzare efficacemente durante l’evento.'],['Mid spender','Valuta se il vantaggio aggiuntivo supera quello di un pass o di un potenziamento permanente.']],
 ammo:[['Valore reale','Il numero di munizioni non indica da solo la convenienza: considera gli obiettivi del Bottino del Bersaglio.'],['F2P','Completa prima le attività gratuite.'],['Low spender','Stabilisci il limite massimo prima di comprare munizioni aggiuntive.'],['Mid spender','Confronta il costo complessivo dell’obiettivo con quello di ricompense equivalenti certe.']],
 bullseye:[['Valuta l’incertezza','Un premio mostrato nel catalogo non è necessariamente ottenibile con un numero fisso di tentativi.'],['F2P','Punta ai premi che puoi raggiungere con munizioni già ottenute.'],['Low spender','Non aumentare il budget solo perché hai già speso alcune munizioni.'],['Mid spender','Definisci un tetto totale e considera alternative con ricompense garantite.']],
 passes:[['Prima di acquistare','Calcola i giorni residui e quante missioni potrai realmente completare.'],['F2P','Controlla prima la corsia gratuita.'],['Low spender','Privilegia un pass utile alla tua progressione principale solo se sfrutti buona parte dei giorni.'],['Mid spender','Confronta bonus del pass, pacchetti alternativi e ricompense già sbloccate.']],
 monthly:[['Confronto corretto','Somma i premi giornalieri realmente riscattabili, non il solo valore nominale pubblicizzato.'],['F2P','Non è necessario acquistare per progredire: pianifica la raccolta gratuita.'],['Low spender','Un acquisto ricorrente va valutato sul costo mensile, non su una singola giornata.'],['Mid spender','Controlla sovrapposizioni con altri abbonamenti e premi che non utilizzeresti.']],
 market:[['Priorità di scambio','Preferisci gli oggetti rari o difficili da ottenere che servono subito a un obiettivo definito.'],['F2P','Conserva valuta quando i premi attuali non sono rilevanti.'],['Low spender','Non comprare valuta solo per liberarti del saldo residuo.'],['Mid spender','Confronta il costo in valuta evento con altre fonti dello stesso oggetto.']],
 packs:[['Esamina il pacchetto','Separa il valore delle risorse comuni da quello dei premi davvero rari o permanenti.'],['F2P','Non servono acquisti per utilizzare la guida: punta su obiettivi sostenibili.'],['Low spender','Definisci un budget mensile prima degli eventi, non durante una promozione.'],['Mid spender','Distribuisci il budget per priorità di gioco e verifica l’utilizzo effettivo di ogni premio.']]
};
const S={tab:'seasons',season:null,q:'',profile:null,serverNumber:null,source:'unknown',checkedAt:null,manual:false,requestId:0};
const guideStatus=()=>({it:'Stagione del server non ancora verificata. Seleziona una stagione per consultarla.',en:'Server season not yet verified. Choose a season to browse.',fr:'Saison du serveur non vérifiée. Choisissez une saison.',es:'Temporada del servidor sin verificar. Selecciona una temporada.',de:'Server-Saison noch nicht bestätigt. Bitte Saison auswählen.'})[lng()];
async function setContext({serverNumber,client}={}){
 const n=Number(serverNumber),requestId=++S.requestId;
 S.serverNumber=Number.isInteger(n)&&n>0?n:null;S.season=null;S.source='unknown';S.checkedAt=null;S.manual=false;S.profile=null;
 render();
 if(!S.serverNumber||!client||!window.ACCServerData?.fetchServer)return;
 try{
  const row=await window.ACCServerData.fetchServer(client,S.serverNumber);
  if(requestId!==S.requestId)return;
  // Trust only verified rows; stale data remains visible as unverified, never auto-selected.
  const season=Number(row?.current_season);
  const checked=Date.parse(row?.verified_at||'');
  const fresh=Number.isFinite(checked)&&checked<=Date.now()+300000&&(Date.now()-checked)<48*3600*1000;
  const verified=fresh&&typeof row?.source_url==='string'&&row.source_url.startsWith('https://');
  if(verified&&Number.isInteger(season)&&season>=1&&season<=6){if(!S.manual){S.season=season;S.source='registry';S.checkedAt=row.verified_at;}}
  render();
 }catch(err){if(requestId===S.requestId){S.source='unknown';render();console.warn('ACC guide season lookup',err?.message||err)}}
}

const lng=()=>{let l=document.documentElement.lang?.slice(0,2)||'it';return labels[l]?l:'it'};
const T=(i)=>labels[lng()][i];
const esc=(str)=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name=(row)=>lng()==='it'?row[1]:row[2];
const section=(a,b)=>`<section class="acc-guide-section"><h4>${esc(a)}</h4><p>${esc(b)}</p></section>`;
const s3Section=(x)=>`<section class="acc-guide-section"><h4>${esc(x.title)}</h4>${x.content.map(part=>part.text?`<p>${esc(part.text)}</p>`:part.bullets?`<ul>${part.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:part.tip?`<div class="acc-guide-tip acc-guide-tip-inline"><span aria-hidden="true">✦</span><span>${esc(part.tip)}</span></div>`:'').join('')}</section>`;
const advice=(s)=>`<div class="acc-guide-tip"><span>✦</span>${esc(s)}</div>`;
const card=(id,label,subtitle,icon,content)=>`<details class="acc-guide-card"><summary><span class="acc-guide-icon${icon?'':' acc-guide-icon-empty'}">${icon==='acc-pre'?'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6M8 10h2m2 0h4m-8 4h2m2 0h4m-8 4h2m2 0h4"/></svg>':icon==='acc-celebrate'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 3h8m-8-3h8"/></svg>':icon==='acc-tips'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6m-5 3h4m-5-5c0-2-4-4-4-8a7 7 0 0 1 14 0c0 4-4 6-4 8H9Z"/></svg>':icon==='acc-air'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3c-.9-.9-2.7-.4-4.2 1.1L12 8.9 5 6.8 2.4 9.4l6.5 4-3.2 3.2-2.2-.3-1.6 1.6 3.6 1.7 1.7 3.6 1.6-1.6-.3-2.2 3.2-3.2 4 6.5 2.6-2.6-2.1-7 4.8-4.8C21.4 5.7 21.9 3.9 21 3Z"/></svg>`:icon==='acc-tank'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-3"/><path d="M14 17h-4"/><circle cx="7.5" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`:icon==='acc-missile'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2 2 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6.05 11A22 22 0 0 1 12 15Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`:esc(icon)}</span><span class="acc-guide-card-label"><strong>${esc(label)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</span><span class="acc-guide-arrow">⌄</span></summary><div class="acc-guide-content">${content}</div></details>`;
const s4Labels={"it":["In breve","Fonti","Wiki ufficiale: Faro e generatore","Wiki ufficiale: Carte tattiche","Calendario e schermate in gioco","Sarah e commercio","Fine stagione e premi","Guerra del Rame","Caricamento guida S4…","Guida S4 non disponibile.","Riprova","Per orari e sblocchi, consulta il calendario del server."],"en":["At a glance","Sources","Official wiki: Lighthouse and Generator","Official wiki: Tactics Cards","Season calendar and in-game screens","Sarah and Trade Posts","Season settlement and rewards","Copper War","Loading the S4 guide…","The S4 guide could not load.","Retry","Check your server calendar for times and unlocks."],"fr":["En bref","Sources","Wiki officiel : phare et générateur","Wiki officiel : cartes tactiques","Calendrier et captures du jeu","Sarah et comptoirs commerciaux","Fin de saison et récompenses","Guerre du Cuivre","Chargement du guide S4…","Le guide S4 n’a pas pu être chargé.","Réessayer","Consultez le calendrier du serveur pour les horaires et les déblocages."],"es":["En resumen","Fuentes","Wiki oficial: faro y generador","Wiki oficial: cartas tácticas","Calendario y capturas del juego","Sarah y puestos comerciales","Fin de temporada y recompensas","Guerra del Cobre","Cargando la guía de la T4…","No se pudo cargar la guía de la T4.","Reintentar","Consulta el calendario de tu servidor para ver horarios y desbloqueos."],"de":["Auf einen Blick","Quellen","Offizielles Wiki: Leuchtturm und Generator","Offizielles Wiki: Taktikkarten","Saisonkalender und Screenshots aus dem Spiel","Sarah und Handelsposten","Saisonabschluss und Belohnungen","Kupferkrieg","S4-Leitfaden wird geladen…","Der S4-Leitfaden konnte nicht geladen werden.","Erneut versuchen","Zeiten und Freischaltungen findest du im Kalender deines Servers."]};
const s4Links=["https://lastwarac.com/it/guides/seasons","https://wiki.lastwar.com/en/show/55","https://wiki.lastwar.com/en/show/120","https://www.lastwartutorial.com/season-4-evernight-isle/","https://www.lastwartutorial.com/season-4-week-3/","https://www.lastwartutorial.com/season-4-week-8-end-of-season/","https://www.lastwartutorial.com/season-4-the-ultimate-strategy-guide-for-season-4-evernight-isle-growth-captures-and-war/"];
const seasonSources={"1":["https://www.lastwartutorial.com/season-1-the-crimson-plague/"],"2":["https://www.lastwartutorial.com/season-2-polar-storm/"],"3":["https://wiki.lastwar.com/en/show/111","https://www.lastwartutorial.com/season-3-the-ultimate-strategy-guide-for-season-3-growth-captures-and-war/"],"5":["https://wiki.lastwar.com/en/show/122","https://www.lastwartutorial.com/season-5-wild-west-the-golden-wasteland-of-the-land-of-liberty/"],"6":["https://wiki.lastwar.com/en/show/272","https://www.lastwartutorial.com/season-6-lost-rainforest/"]};
const seasonLocaleCache=new Map();
const seasonKey=(n,lang)=>n+':'+lang;
const seasonAssetBase=document.currentScript?.src||document.baseURI;
const seasonNamesLocal={
 3:{it:'Regno Dorato',en:'Golden Kingdom',fr:'Royaume doré',es:'Reino Dorado',de:'Goldenes Königreich'},
 4:{it:'Isola della Notte Eterna',en:'Evernight Isle',fr:'Île de la Nuit éternelle',es:'Isla de la Noche Eterna',de:'Insel der ewigen Nacht'},
 1:{it:'Peste Cremisi',en:'Crimson Plague',fr:'Peste écarlate',es:'Plaga Carmesí',de:'Purpurne Seuche'},
 2:{it:'Tempesta Polare',en:'Polar Storm',fr:'Tempête polaire',es:'Tormenta Polar',de:'Polarsturm'},
 5:{it:'Selvaggio West',en:'Wild West',fr:'Far West',es:'Salvaje Oeste',de:'Wilder Westen'},
 6:{it:'Foresta delle Ombre',en:'Shadow Rainforest',fr:'Forêt des ombres',es:'Selva de las Sombras',de:'Schattenregenwald'}
};
const seasonStatus={
 it:['Caricamento guida…','Non riesco a caricare questa guida.','Guida stagionale'],
 en:['Loading the guide…','This guide could not load.','Season guide'],
 fr:['Chargement du guide…','Impossible de charger ce guide.','Guide de saison'],
 es:['Cargando la guía…','No se pudo cargar esta guía.','Guía de temporada'],
 de:['Leitfaden wird geladen…','Dieser Leitfaden konnte nicht geladen werden.','Saisonleitfaden']
};
function seasonFetch(n,lang){
 const key=seasonKey(n,lang);
 if(seasonLocaleCache.has(key))return seasonLocaleCache.get(key);
 const entry={state:'loading'};
 seasonLocaleCache.set(key,entry);
 const version=n===4?'s4-20261212':'season-library-20261212';
 fetch(new URL('guides/s'+n+'-'+lang+'.json?v='+version,seasonAssetBase))
  .then(r=>{if(!r.ok)throw Error('Season guide '+r.status);return r.json()})
  .then(data=>{if(!Array.isArray(data)||data.length!==11)throw Error('Invalid season guide');entry.data=data;entry.state='ready'})
  .catch(()=>{entry.state='error'})
  .finally(()=>{
   if(S.tab!=='seasons'||S.season!==n||lng()!==lang)return;
   const focused=document.activeElement?.id==='acc-guide-search'?document.activeElement:null;
   const start=focused?.selectionStart,end=focused?.selectionEnd;
   render();
   if(focused){const field=document.getElementById('acc-guide-search');field.focus({preventScroll:true});if(start!=null&&end!=null)field.setSelectionRange(start,end)}
  });
 return entry;
}
function seasons(){
 const n=S.season;
 if(!n||!seasonNamesLocal[n])return '<p class="acc-guide-season-info">'+esc(guideStatus())+'</p>';
 const lang=lng(),w=s4Labels[lang],st=seasonStatus[lang];
 const out='<div class="acc-guide-season-title"><b>'+esc(T(0))+' '+n+'</b><small>'+esc(seasonNamesLocal[n][lang])+'</small></div>';
 const entry=seasonFetch(n,lang);
 if(entry.state==='loading')return out+'<p class="acc-guide-season-info" role="status">'+esc(st[0])+'</p>';
 if(entry.state==='error')return out+'<p class="acc-guide-season-info" role="status">'+esc(st[1])+' <button type="button" class="secondary" data-season-guide-retry>'+esc(w[10])+'</button></p>';
 const cards=entry.data.map((x,i)=>{
  if(!(x.label+' '+x.title+' '+x.quick.join(' ')+' '+x.parts.flat().join(' ')).toLocaleLowerCase().includes(S.q))return '';
  const content=s3Section({title:w[0],content:[{bullets:x.quick}]})+x.parts.map(([title,body,tip])=>s3Section({title,content:[...(body?[{text:body}]:[]),...(tip?[{tip}]:[])]})).join('');
  return card('season-'+n+'-'+i,x.label,x.title,i===0?'acc-pre':i===9?'acc-celebrate':i===10?'acc-tips':String(i).padStart(2,'0'),content);
 }).join('');
 const links=n===4?s4Links:['https://lastwarac.com/it/guides/seasons',...(seasonSources[n]||[])];
 const sources=links.map((url,i)=>'<a href="'+esc(url)+'">'+esc(i===0?'LastWarAC':n===4?w[i+1]:new URL(url).hostname.replace(/^www\./,'')+' · '+st[2])+'</a>').join(' · ');
 return out+(cards||'<p>'+esc(T(19))+'</p>')+'<p class="acc-guide-disclaimer">'+esc(w[1])+': '+sources+'. '+esc(w[11])+'</p>';
}
function lists(data,kind){let filtered=data.filter(x=>name(x).toLocaleLowerCase().includes(S.q));if(kind==='spend'){
 const profileItems=[
  ['free',T(14),lng()==='it'?'Senza acquisti. Ottieni il massimo dalle ricompense gratuite.':T(14)],
  ['low',T(15),lng()==='it'?'Piccole spese, solo quando offrono un vantaggio concreto.':T(15)],
  ['mid',T(16),lng()==='it'?'Budget moderato e acquisti pianificati per obiettivi precisi.':T(16)]
 ];
 const chooser=`<div class="acc-guide-profile-heading"><h3>${esc(({it:'Come preferisci giocare?',en:'Choose your play style',fr:'Choisissez votre profil',es:'Elige tu perfil',de:'Wähle dein Profil'})[lng()])}</h3><p>${esc(({it:'Seleziona un profilo per vedere i consigli adatti. Puoi cambiarlo in qualsiasi momento.',en:'Pick a profile to see relevant advice. You can change it at any time.',fr:'Sélectionnez un profil. Vous pouvez en changer à tout moment.',es:'Selecciona un perfil. Puedes cambiarlo en cualquier momento.',de:'Wähle ein Profil. Du kannst es jederzeit ändern.'})[lng()])}</p></div>`;
 const choices=`<div class="acc-guide-profiles" role="group" aria-label="${esc(T(3))}">${profileItems.map(([id,title,desc])=>`<button type="button" data-profile="${id}" aria-pressed="${S.profile===id}" class="acc-guide-profile-choice ${S.profile===id?'selected':''}"><span class="acc-guide-profile-choice-text"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span><span aria-hidden="true" class="acc-guide-profile-chevron">›</span></button>`).join('')}</div>`;
 if(!S.profile)return chooser+choices;
 let profileText=S.profile==='free'?'Punta ai premi ottenibili senza spese e conserva le valute per obiettivi importanti.':S.profile==='low'?'Fissa un tetto di spesa e privilegia ricompense certe e progressi permanenti.':'Distribuisci il budget su obiettivi prioritari e confronta i pass con i pacchetti temporanei.';
 return chooser+choices+`<p class="acc-guide-profile-tip">${esc(lng()==='it'?profileText:T(18))}</p>`+filtered.map(e=>{let d=spendingGuides[e[0]]||[];let use=lng()==='it'?d.filter(x=>S.profile==='free'?x[0]!=='Low spender'&&x[0]!=='Mid spender':S.profile==='low'?x[0]!=='F2P'&&x[0]!=='Mid spender':x[0]!=='F2P'&&x[0]!=='Low spender'):[];return card(e[0],name(e),T(3),'',use.length?use.map(x=>section(x[0],x[1])).join('')+advice('Valuta sempre prezzo effettivo, disponibilità e premi nel negozio del gioco.'):section(T(9),T(18))+advice(T(18)));}).join('')}
 let out='';let last='';filtered.forEach(e=>{if(kind==='game'){const idx=games.findIndex(g=>g[0]===e[0]);const group=idx<3?'SQUADRE':idx===3?'MECH':'SVILUPPO';if(group!==last){out+=`<h3 class="acc-guide-group">${group}</h3>`;last=group;}}
 const blocks=kind==='events'?(eventMore[e[0]]||eventDetails[e[0]]||[]):(editorial[e[0]]||[]);
 const body=lng()==='it'&&blocks.length?blocks.map(x=>section(x[0],x[1])).join(''):section(T(9),lng()==='it'?e[3]:T(17))+section(T(10),T(17));
 out+=card(e[0],name(e),kind==='events'?T(2):T(1),kind==='game'&&['air','tank','missile'].includes(e[0])?'acc-'+e[0]:'',body+advice(lng()==='it'?'Verifica le regole aggiornate nell’evento e adatta il piano alla tua forza e al tuo server.':T(17)));});return out;}
function render(){let root=document.getElementById('acc-guides-root');if(!root)return;const tabs=['seasons','game','events','spend'];let inner=`<div class="acc-guide-searchbar"><label class="acc-guide-search"><span aria-hidden="true">⌕</span><input id="acc-guide-search" type="search" autocomplete="off" aria-label="${esc(T(4))}" placeholder="${esc(T(4))}" value="${esc(S.q)}"></label></div><div class="acc-guide-tabs" role="group" aria-label="Guide">${tabs.map((t,i)=>`<button type="button" data-tab="${t}" class="acc-guide-category ${S.tab===t?'selected':''}" aria-pressed="${S.tab===t}"><span class="acc-guide-category-icon" aria-hidden="true">${i===3?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7V5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H6a3 3 0 0 1-3-3"/><path d="M22 12h-6a2 2 0 0 0 0 4h6"/><circle cx="17" cy="14" r=".5"/></svg>`:['◫',`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5"/><path d="M22 10v6"/></svg>`,'⚔',''][i]}</span><strong>${esc(T(i))}</strong><span class="acc-guide-category-chevron" aria-hidden="true">›</span></button>`).join('')}</div>`;
 if(S.tab==='seasons')inner+=`<nav class="acc-guide-seasons">${seasonNames.map((_,i)=>`<button type="button" data-season="${i+1}" class="${S.season===i+1?'selected':''}">S${i+1}</button>`).join('')}</nav>`;
 let content=S.tab==='seasons'?seasons():S.tab==='game'?lists(games,'game'):S.tab==='events'?lists(events,'events'):lists(spend,'spend');inner+=`<div class="acc-guide-list">${content||`<p>${esc(T(19))}</p>`}</div><p class="acc-guide-disclaimer">${esc(T(17))}</p>`;root.innerHTML=inner;
 const retry=root.querySelector('[data-season-guide-retry]');if(retry)retry.onclick=()=>{seasonLocaleCache.delete(seasonKey(S.season,lng()));render()};
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;S.q='';if(S.tab==='spend')S.profile=null;render()});root.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{S.season=Number(b.dataset.season);S.manual=true;render()});root.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{S.profile=b.dataset.profile;render()});const input=root.querySelector('#acc-guide-search');input.addEventListener('input',()=>{S.q=input.value.toLocaleLowerCase().trim();const pos=input.selectionStart;render();const next=root.querySelector('#acc-guide-search');next.focus();try{next.setSelectionRange(pos,pos)}catch{}});
}
window.ACCGuides={build:'6.65',open:render,refresh:render,setContext,_test:{events,games,spend,S}};
document.addEventListener('DOMContentLoaded',render);
document.addEventListener('acc:language-changed',render);
})();
