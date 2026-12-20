/* ACC guides: localized editorial content and season libraries. */
(()=>{'use strict';
const labels={
it:['Stagioni','Guide di gioco','Eventi','Consigli per la spesa','Cerca una guida...','Pre-stagione','Settimana','Celebrazione','Trucchi e suggerimenti','Panoramica','Priorità','Strategia','Da evitare','Consiglio','Gratuito','Low spender','Mid spender','Controlla calendario e regole aggiornate nel gioco.','Le valutazioni non garantiscono ricompense. Non acquistare senza un obiettivo preciso.','Nessuna guida trovata'],
en:['Seasons','Game guides','Events','Spending advice','Search guides...','Pre-season','Week','Celebration','Tips & tricks','Overview','Priorities','Strategy','Avoid','Tip','F2P','Low spender','Mid spender','Check current schedules and rules in-game.','Reward values are not guaranteed. Do not buy without a clear goal.','No guides found'],
fr:['Saisons','Guides du jeu','Événements','Conseils d’achat','Rechercher...','Avant-saison','Semaine','Célébration','Astuces','Vue d’ensemble','Priorités','Stratégie','À éviter','Conseil','Gratuit','Petit budget','Budget moyen','Vérifiez les règles dans le jeu.','Les récompenses ne sont pas garanties. N’achetez pas sans objectif précis.','Aucun guide trouvé'],
es:['Temporadas','Guías del juego','Eventos','Consejos de compra','Buscar guía...','Pretemporada','Semana','Celebración','Trucos','Resumen','Prioridades','Estrategia','Evitar','Consejo','Gratis','Gasto bajo','Gasto medio','Comprueba las reglas dentro del juego.','Las recompensas no están garantizadas. No compres sin un objetivo claro.','No hay guías'],
de:['Saisons','Spielanleitungen','Events','Kaufberatung','Guides suchen...','Vorsaison','Woche','Feier','Tipps','Überblick','Prioritäten','Strategie','Vermeiden','Tipp','Kostenlos','Wenig Ausgaben','Mittlere Ausgaben','Aktuelle Regeln im Spiel prüfen.','Belohnungen sind nicht garantiert. Kaufe nur für ein klares Ziel.','Keine Guides gefunden']};
const seasonNames=[['Peste Cremisi','Crimson Plague'],['Tempesta Polare','Polar Storm'],['Regno Dorato','Golden Kingdom'],['Isola della Notte Eterna','Evernight Isle'],['Selvaggio West','Wild West'],['Foresta delle Ombre','Shadow Rainforest'],['Ritorno al Regno Dorato','Return to the Golden Realm']];
const editorialSets={
 game:['air','tank','missile','mech','heroes','tactics','research','equipment'],
 events:['vs','arms','train','marshal','zombie','siege','general','wanted','glacier','rampage','desert','winter','canyon','capital','ammo','bullseye','champion','predator'],
 spend:['spark','mobilization','energy','ammo','bullseye','passes','monthly','market','packs']
};
const S={tab:'seasons',season:null,q:'',profile:null,serverNumber:null,source:'unknown',checkedAt:null,manual:false,requestId:0};
function registryNote(){
 if(S.manual||S.source!=='last-known')return '';
 const date=new Date(S.checkedAt).toLocaleDateString(lng(),{day:'numeric',month:'short',year:'numeric'});
 const message={
  it:'Ultima verifica del server il '+date+'. La stagione potrebbe essere cambiata.',
  en:'Server last checked on '+date+'. The season may have changed.',
  fr:'Dernière vérification du serveur le '+date+'. La saison a pu changer.',
  es:'Última comprobación del servidor el '+date+'. La temporada puede haber cambiado.',
  de:'Server zuletzt am '+date+' geprüft. Die Saison könnte sich geändert haben.'
 };
 return '<p class="g-note" role="status">'+esc(message[lng()])+'</p>';
}
async function setContext({serverNumber,client}={}){
 const n=Number(serverNumber),requestId=++S.requestId;
 S.serverNumber=Number.isInteger(n)&&n>0?n:null;S.season=null;S.source='unknown';S.checkedAt=null;S.manual=false;S.profile=null;
 render();
 if(!S.serverNumber||!client||!window.ACCServerData?.fetchServer)return;
 try{
  const row=await window.ACCServerData.fetchServer(client,S.serverNumber);
  if(requestId!==S.requestId)return;
  // The last recorded season remains useful while registry updates are delayed.
  const season=Number(row?.current_season);
  const checked=Date.parse(row?.verified_at||'');
  const age=Date.now()-checked;
  const matches=Number(row?.server_number)===S.serverNumber;
  const verified=Number.isFinite(checked)&&age>=-300000&&typeof row?.source_url==='string'&&row.source_url.startsWith('https://');
  if(!S.manual&&matches&&verified&&Number.isInteger(season)&&season>=1&&season<=7){
   S.season=season;
   S.source=age<48*3600*1000?'registry':'last-known';
   S.checkedAt=row.verified_at;
  }
  render();
 }catch(err){if(requestId===S.requestId){S.source='unknown';render();console.warn('ACC guide season lookup',err?.message||err)}}
}

const lng=()=>{let l=document.documentElement.lang?.slice(0,2)||'it';return labels[l]?l:'it'};
const T=(i)=>labels[lng()][i];
const esc=(str)=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const s3Section=(x)=>`<section class="acc-guide-section"><h4>${esc(x.title)}</h4>${x.content.map(part=>part.text?`<p>${esc(part.text)}</p>`:part.bullets?`<ul>${part.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:part.tip?`<div class="acc-guide-tip acc-guide-tip-inline"><span aria-hidden="true">✦</span><span>${esc(part.tip)}</span></div>`:'').join('')}</section>`;
const advice=(s)=>`<div class="acc-guide-tip"><span>✦</span>${esc(s)}</div>`;
const guideSvg=paths=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const GUIDE_ICONS={
 'acc-pre':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6M8 10h2m2 0h4m-8 4h2m2 0h4m-8 4h2m2 0h4"/>',
 'acc-celebrate':'<path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 3h8m-8-3h8"/>',
 'acc-tips':'<path d="M9 18h6m-5 3h4m-5-5c0-2-4-4-4-8a7 7 0 0 1 14 0c0 4-4 6-4 8H9Z"/>',
 'acc-air':'<path d="M21 3c-.9-.9-2.7-.4-4.2 1.1L12 8.9 5 6.8 2.4 9.4l6.5 4-3.2 3.2-2.2-.3-1.6 1.6 3.6 1.7 1.7 3.6 1.6-1.6-.3-2.2 3.2-3.2 4 6.5 2.6-2.6-2.1-7 4.8-4.8C21.4 5.7 21.9 3.9 21 3Z"/>',
 'acc-tank':'<path d="M3 14h18v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3Z"/><path d="M6 14l1.5-5h6l2 5"/><path d="M13 10h7"/><circle cx="7" cy="16.5" r="1"/><circle cx="12" cy="16.5" r="1"/><circle cx="17" cy="16.5" r="1"/>',
 'acc-missile':'<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2 2 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6.05 11A22 22 0 0 1 12 15Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
 'acc-mech':'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
 'acc-heroes':'<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>',
 'acc-tactics':'<rect x="4" y="5" width="12" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
 'acc-research':'<path d="M9 3h6M10 3v5.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M8.5 14h7"/>',
 'acc-equipment':'<path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z"/>',
 'acc-swords':'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
 'acc-clock':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6M12 2v3"/>',
 'acc-train':'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M8 7h8M8 12h.01M16 12h.01M7 21l3-3m7 3-3-3"/>',
 'acc-marshal':'<path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 3-2 3 2"/>',
 'acc-zombie':'<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v-2a8 8 0 1 1 8 0v2H8ZM10 20v-2M14 20v-2"/>',
 'acc-siege':'<path d="M4 21V9h4v3h8V9h4v12H4ZM4 9V5h3v2h3V5h4v2h3V5h3v4M10 21v-5h4v5"/>',
 'acc-medal':'<circle cx="12" cy="14" r="6"/><path d="M8.5 8.5 6 3h12l-2.5 5.5"/>',
 'acc-target':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 'acc-snow':'<path d="M12 2v20M2 12h20m-3.5-6.5L12 12 5.5 5.5m13 13L12 12l-6.5 6.5"/>',
 'acc-flame':'<path d="M12 3c2 3 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4.5 2.5-6 0 2 1 3 2 3-.5-2.5.5-5 .5-7Z"/>',
 'acc-flag':'<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
 'acc-canyon':'<path d="m3 20 7-13 4 7 3-5 4 11H3Z"/>',
 'acc-crown':'<path d="m3 18 2-11 5 5 2-7 2 7 5-5 2 11H3Z"/>',
 'acc-grid':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 'acc-spark':'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
 'acc-energy':'<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
 'acc-ticket':'<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"/><path d="M12 6v12"/>',
 'acc-calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 'acc-bag':'<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 'acc-gift':'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8Zm0 0h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8Z"/>',
 'acc-cap':'<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5"/><path d="M22 10v6"/>',
 'acc-wallet':'<path d="M20 7V5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H6a3 3 0 0 1-3-3"/><path d="M22 12h-6a2 2 0 0 0 0 4h6"/><circle cx="17" cy="14" r=".5"/>',
 'acc-search':'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'
};
const renderIcon=key=>GUIDE_ICONS[key]?guideSvg(GUIDE_ICONS[key]):esc(key);
const card=(id,label,subtitle,icon,content)=>`<details class="acc-guide-card" data-guide-id="${esc(id)}"><summary><span class="acc-guide-icon${icon?'':' acc-guide-icon-empty'}">${renderIcon(icon)}</span><span class="acc-guide-card-label"><strong>${esc(label)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</span><span class="acc-guide-arrow">⌄</span></summary><div class="acc-guide-content">${content}</div></details>`;
const seasonAssetBase=document.currentScript?.src||document.baseURI;
const seasonNamesLocal={
 3:{it:'Regno Dorato',en:'Golden Kingdom',fr:'Royaume doré',es:'Reino Dorado',de:'Goldenes Königreich'},
 4:{it:'Isola della Notte Eterna',en:'Evernight Isle',fr:'Île de la Nuit éternelle',es:'Isla de la Noche Eterna',de:'Insel der ewigen Nacht'},
 1:{it:'Peste Cremisi',en:'Crimson Plague',fr:'Peste écarlate',es:'Plaga Carmesí',de:'Purpurne Seuche'},
 2:{it:'Tempesta Polare',en:'Polar Storm',fr:'Tempête polaire',es:'Tormenta Polar',de:'Polarsturm'},
 5:{it:'Selvaggio West',en:'Wild West',fr:'Far West',es:'Salvaje Oeste',de:'Wilder Westen'},
 6:{it:'Foresta delle Ombre',en:'Shadow Rainforest',fr:'Forêt des ombres',es:'Selva de las Sombras',de:'Schattenregenwald'},
 7:{it:'Ritorno al Regno Dorato',en:'Return to the Golden Realm',fr:'Retour au Royaume doré',es:'Regreso al Reino Dorado',de:'Rückkehr ins Goldene Königreich'}
};
const seasonStatus={
 it:['Caricamento guida…','Non riesco a caricare questa guida.','Riprova','Da fare questa settimana'],
 en:['Loading the guide…','This guide could not load.','Retry','What to do this week'],
 fr:['Chargement du guide…','Impossible de charger ce guide.','Réessayer','À faire cette semaine'],
 es:['Cargando la guía…','No se pudo cargar esta guía.','Reintentar','Qué hacer esta semana'],
 de:['Leitfaden wird geladen…','Dieser Leitfaden konnte nicht geladen werden.','Erneut versuchen','Diese Woche erledigen']
};
function normalizeGuideQuery(str){return String(str||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();}
const artwork={air:'acc-air',tank:'acc-tank',missile:'acc-missile',mech:'acc-mech',heroes:'acc-heroes',tactics:'acc-tactics',research:'acc-research',equipment:'acc-equipment',vs:'acc-swords',arms:'acc-clock',train:'acc-train',marshal:'acc-marshal',zombie:'acc-zombie',siege:'acc-siege',general:'acc-medal',wanted:'acc-target',glacier:'acc-snow',rampage:'acc-flame',desert:'acc-flag',winter:'acc-snow',canyon:'acc-canyon',capital:'acc-crown',ammo:'acc-grid',bullseye:'acc-target',champion:'acc-celebrate',predator:'acc-air',spark:'acc-spark',mobilization:'acc-flag',energy:'acc-energy',passes:'acc-ticket',monthly:'acc-calendar',market:'acc-bag',packs:'acc-gift'};
const editorUI={
 it:{loading:'Caricamento guide…',error:'Non riesco a caricare queste guide.',retry:'Riprova',sources:'Fonti',profile:'Come preferisci giocare?',choose:'Scegli un profilo per vedere i consigli adatti. Puoi cambiarlo quando vuoi.',descriptions:['Solo ricompense e risorse gratuite.','Acquisti occasionali con un tetto di spesa.','Acquisti pianificati per obiettivi precisi.'],forProfile:'Per il tuo profilo',groups:['Squadre','Mech','Sviluppo']},
 en:{loading:'Loading guides…',error:'These guides could not load.',retry:'Retry',sources:'Sources',profile:'How do you prefer to play?',choose:'Choose a profile to see relevant advice. You can switch at any time.',descriptions:['Free rewards and resources only.','Occasional purchases with a spending cap.','Planned purchases for specific goals.'],forProfile:'For your profile',groups:['Squads','Mech','Progression']},
 fr:{loading:'Chargement des guides…',error:'Impossible de charger ces guides.',retry:'Réessayer',sources:'Sources',profile:'Comment préférez-vous jouer ?',choose:'Choisissez un profil pour afficher les conseils adaptés. Vous pouvez en changer à tout moment.',descriptions:['Récompenses et ressources gratuites uniquement.','Achats ponctuels avec un plafond.','Achats planifiés pour des objectifs précis.'],forProfile:'Pour votre profil',groups:['Escouades','Mecha','Progression']},
 es:{loading:'Cargando guías…',error:'No se han podido cargar estas guías.',retry:'Reintentar',sources:'Fuentes',profile:'¿Cómo prefieres jugar?',choose:'Elige un perfil para ver los consejos adecuados. Puedes cambiarlo cuando quieras.',descriptions:['Solo recompensas y recursos gratuitos.','Compras puntuales con un límite de gasto.','Compras planificadas para objetivos concretos.'],forProfile:'Para tu perfil',groups:['Escuadras','Meca','Progreso']},
 de:{loading:'Leitfäden werden geladen…',error:'Diese Leitfäden konnten nicht geladen werden.',retry:'Erneut versuchen',sources:'Quellen',profile:'Wie spielst du am liebsten?',choose:'Wähle ein Profil, um passende Tipps zu sehen. Du kannst es jederzeit ändern.',descriptions:['Nur kostenlose Belohnungen und Ressourcen.','Gelegentliche Käufe mit einem Ausgabenlimit.','Geplante Käufe für konkrete Ziele.'],forProfile:'Für dein Profil',groups:['Trupps','Mech','Fortschritt']}
};
const editorialAliases={vs:'vs alliance duel duello',arms:'ar corsa armamenti arms race',desert:'ds desert storm',winter:'ws winter storm',canyon:'cs canyon storm',mech:'gorilla mech',heroes:'eroi heroes ur ssr squad',tactics:'carte tattiche tactics cards deck mazzo',equipment:'gear equipaggiamento',ammo:'munizioni ammo bonanza',bullseye:'bottino bersaglio bullseye',mobilization:'mobilitazione totale total mobilization voucher',energy:'energia stamina energy'};
const profileIds=['free','low','whale'];
const profileNames=['F2P','Low–Mid Spender','Whale'];
const profileCopy={
 it:{description:['Nessun acquisto: diamanti e ricompense di gioco.','Budget limitato: un acquisto mirato alla volta.','Budget alto: pianifica le soglie e i premi rari.'],headings:['Cosa fare','Dove fermarti']},
 en:{description:['No purchases: in-game diamonds and rewards.','Limited budget: one targeted purchase at a time.','High budget: plan around milestones and rare rewards.'],headings:['What to do','Where to stop']},
 fr:{description:['Aucun achat : diamants et récompenses du jeu.','Budget limité : un achat ciblé à la fois.','Budget élevé : planifie les paliers et les récompenses rares.'],headings:['Quoi faire','Où s’arrêter']},
 es:{description:['Sin compras: diamantes y recompensas del juego.','Presupuesto limitado: una compra concreta cada vez.','Presupuesto alto: planifica hitos y premios raros.'],headings:['Qué hacer','Dónde parar']},
 de:{description:['Keine Käufe: Diamanten und Belohnungen aus dem Spiel.','Begrenztes Budget: ein gezielter Kauf nach dem anderen.','Hohes Budget: plane Meilensteine und seltene Belohnungen.'],headings:['Was du tun kannst','Wo du aufhörst']}
};
const groupFor=id=>['air','tank','missile'].includes(id)?0:id==='mech'?1:2;
function validateEditorial(data,kind){
 const ids=editorialSets[kind];
 if(!Array.isArray(data)||data.length!==ids.length)return false;
 const seen=new Set();
 for(const guide of data){
  if(!guide||!ids.includes(guide.id)||seen.has(guide.id)||typeof guide.title!=='string'||!guide.title.trim() )return false;
  seen.add(guide.id);
  if(kind==='spend'){
   if(!profileIds.every(id=>Array.isArray(guide.profiles?.[id])&&guide.profiles[id].length===2&&guide.profiles[id].every(x=>typeof x==='string'&&x.trim())))return false;
   continue;
  }
  if(!Array.isArray(guide.sections)||!guide.sections.length||!guide.sections.every(block=>typeof block?.title==='string'&&Array.isArray(block.content)&&block.content.length&&block.content.every(part=>typeof part?.text==='string'||typeof part?.tip==='string'||(Array.isArray(part?.bullets)&&part.bullets.length&&part.bullets.every(x=>typeof x==='string')))))return false;
 }
 return true;
}
const localUI={
 it:['Stagioni','Gioco','Eventi','Spesa','Cerca in tutte le guide','Scegli una stagione','Altri risultati','Risultati','Torna alle stagioni','Senza acquisti','Spesa limitata','Spesa alta'],
 en:['Seasons','Game','Events','Spending','Search all guides','Choose a season','More results','Results','Back to seasons','No purchases','Limited budget','High budget'],
 fr:['Saisons','Jeu','Événements','Achats','Rechercher dans les guides','Choisir une saison','Plus de résultats','Résultats','Toutes les saisons','Sans achats','Budget limité','Budget élevé'],
 de:['Saisons','Spiel','Events','Käufe','Alle Guides durchsuchen','Saison wählen','Weitere Ergebnisse','Ergebnisse','Alle Saisons','Keine Käufe','Kleines Budget','Hohes Budget'],
 es:['Temporadas','Juego','Eventos','Compras','Buscar en todas las guías','Elige una temporada','Más resultados','Resultados','Todas las temporadas','Sin compras','Presupuesto limitado','Presupuesto alto']
};
const kinds=['seasons','game','events','spend'];
const ui=()=>localUI[lng()];
const cache=new Map();
const sources=[...kinds.slice(1),1,2,3,4,5,6,7];
const partial={it:'Alcune guide non sono disponibili. I risultati potrebbero essere incompleti.',en:'Some guides are unavailable. Results may be incomplete.',fr:'Certains guides sont indisponibles. Les résultats peuvent être incomplets.',de:'Einige Guides sind nicht verfügbar. Ergebnisse können unvollständig sein.',es:'Algunas guías no están disponibles. Los resultados pueden estar incompletos.'};
function requested(){
 if(normalizeGuideQuery(S.q))return sources;
 if(S.tab==='seasons')return S.season?[S.season]:[];
 return [S.tab];
}
function load(kind,lang){
 const key=kind+':'+lang;
 if(cache.has(key))return cache.get(key);
 const entry={state:'loading',items:[]};
 cache.set(key,entry);
 const season=typeof kind==='number';
 const file=season?'s'+kind:'editorial/'+(kind==='spend'?'spend-profiles':kind);
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),9000);
 fetch(new URL('guides/'+file+'-'+lang+'.json?v=guides-40',seasonAssetBase),{signal:controller.signal})
  .then(r=>{if(!r.ok)throw Error('Guide '+r.status);return r.json()})
  .then(data=>{
   if(season?(!Array.isArray(data)||data.length!==11):!validateEditorial(data,kind))throw Error('Invalid guide');
   entry.items=indexGuide(kind,lang,data);
   entry.state='ready';
  })
  .catch(()=>{entry.state='error'})
  .finally(()=>{
   clearTimeout(timer);
   if(lng()!==lang||!requested().includes(kind))return;
   const root=document.getElementById('acc-guides-root');
   if(root)showList(root);
  });
 return entry;
}
function indexGuide(kind,lang,data){
 const lib=[];
 function put(key,title,sub,icon,sections,extra,kind,season,profile){
  const words=[title,sub,extra,...sections.flatMap(s=>[s.title,...s.content.flatMap(p=>[p.text,p.tip,...(p.bullets||[])])])].filter(Boolean).join(' ');
  lib.push({key,title,sub,icon,sections,kind,season,profile,head:normalizeGuideQuery([title,sub,extra].join(' ')),text:normalizeGuideQuery(words)});
 }
 if(typeof kind==='number'){
  const n=kind;
  data.forEach((g,i)=>put('season-'+n+'-'+i,g.label,g.title,i===0?'acc-pre':i===9?'acc-celebrate':i===10?'acc-tips':String(i).padStart(2,'0'),g.sections,'S'+n+' '+labels[lang][0]+' '+n+' '+seasonNamesLocal[n][lang],'seasons',n));
 }else{
  for(const g of data){
   const aliases=(editorialAliases[g.id]||'')+' '+({train:'treno treni train',arms:'corsa alle armi corsa agli armamenti',desert:'tempesta del deserto'}[g.id]||'');
   if(kind==='spend')profileIds.forEach((id,i)=>put(kind+'-'+id+'-'+g.id,g.title,localUI[lang][9+i],artwork[g.id],g.profiles[id].map((line,j)=>({title:profileCopy[lang].headings[j],content:[j?{tip:line}:{text:line}]})),aliases+' '+profileNames[i],kind,null,id));
   else put(g.id,g.title,localUI[lang][kinds.indexOf(kind)],artwork[g.id],g.sections.slice().sort((a,b)=>Number(b.title==="ACC")-Number(a.title==="ACC")),aliases,kind);
  }
 }
 return lib;
}
function item(g,search=false){
 const sub=search?(g.season?'S'+g.season+' · '+g.sub:g.sub):g.season?g.sub:'';
 return card(g.key,g.title,sub,g.icon||'',g.sections.map(s3Section).join(''));
}
let limit=10;
function showList(root){
 const q=normalizeGuideQuery(S.q),u=ui(),entries=requested().map(k=>load(k,lng())),lib=entries.flatMap(e=>e.items),host=root.querySelector('.g-list');
 let html='';
 root.querySelector('.g-tabs').hidden=!!q;
 if(q){
  const terms=q.split(/\s+/);
  const hits=lib.filter(g=>terms.every(t=>g.text.includes(t))).sort((a,b)=>Number(terms.every(t=>b.head.includes(t)))-Number(terms.every(t=>a.head.includes(t))));
  html='<div class="g-note" role="status">'+esc(hits.length?u[7]+' · '+hits.length:T(19))+'</div>'+hits.slice(0,limit).map(g=>item(g,true)).join('')+(hits.length>limit?'<button class="secondary g-more">'+u[6]+'</button>':'');
 }else{
  let list=lib.filter(g=>g.kind===S.tab);
  if(S.tab==='seasons'){
   if(!S.season){
    html='<h3>'+u[5]+'</h3><div class="g-seasons">'+seasonNames.map((_,i)=>'<button data-season="'+(i+1)+'"><b>S'+(i+1)+'</b><span>'+esc(seasonNamesLocal[i+1][lng()])+'</span><i>›</i></button>').join('')+'</div>';
    list=[];
   }else{
    html='<button class="g-back" data-season="0">‹ '+u[8]+'</button><h3>S'+S.season+' · '+esc(seasonNamesLocal[S.season][lng()])+'</h3>'+registryNote();
    list=list.filter(g=>g.season===S.season);
   }
  }
  if(S.tab==='spend'){
   html='<h3>'+esc(editorUI[lng()].profile)+'</h3><div class="g-profiles">'+profileIds.map((id,i)=>'<button data-profile="'+id+'" aria-pressed="'+(id===S.profile)+'">'+u[9+i]+'</button>').join('')+'</div>';
   if(S.profile)html+='<p class="g-note">'+esc(profileCopy[lng()].description[profileIds.indexOf(S.profile)])+'</p>';
   list=list.filter(g=>g.profile===S.profile);
  }
  let previous=-1;
  for(const g of list){
   if(g.kind==='game'&&previous!==groupFor(g.key)){previous=groupFor(g.key);html+='<h3>'+esc(editorUI[lng()].groups[previous])+'</h3>'}
   html+=item(g);
  }
  if(S.tab!=='seasons')html+='<small class="g-note">'+esc(T(S.tab==='spend'?18:17))+'</small>';
 }
 const [loading,error,retry]=seasonStatus[lng()];
 if(entries.some(e=>e.state==='loading')){
  html=(q?'':html)+'<p role="status" class="g-note">'+loading+'</p>';
 }else if(entries.some(e=>e.state==='error')){
  if(q&&!lib.length)html='';
  html='<p role="status" class="g-note">'+(q?partial[lng()]:error)+'</p><button class="secondary g-retry">'+retry+'</button>'+html;
 }
 const open=new Set([...host.querySelectorAll('details[open]')].map(e=>e.dataset.guideId));
 host.innerHTML=html;
 host.querySelectorAll('details').forEach(el=>{if(open.has(el.dataset.guideId))el.open=true});
 root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(S.tab===b.dataset.tab)));
}
function render(){
 const root=document.getElementById('acc-guides-root');if(!root)return;
 if(root.querySelector('#acc-guide-search')===document.activeElement&&root.dataset.lang===lng()){
  showList(root);return;
 }
 root.dataset.lang=lng();
 const u=ui();
 root.innerHTML='<input id="acc-guide-search" type="search" autocomplete="off" placeholder="'+esc(u[4])+'" aria-label="'+esc(u[4])+'" value="'+esc(S.q)+'"><div class="g-tabs">'+kinds.map((id,i)=>'<button data-tab="'+id+'">'+u[i]+'</button>').join('')+'</div><div class="g-list"></div>';
 const field=root.querySelector('#acc-guide-search');
 field.oninput=()=>{S.q=field.value;limit=10;showList(root)};
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  let focus;
  if(b.classList.contains('g-retry')){
   for(const k of requested()){
    const key=k+':'+lng();
    if(cache.get(key)?.state==='error')cache.delete(key);
   }
  }else if(b.dataset.tab)S.tab=b.dataset.tab;
  else if(b.dataset.season){const previous=S.season;S.manual=true;S.season=Number(b.dataset.season)||null;focus=S.season?'.g-back':'[data-season="'+previous+'"]'}
  else if(b.dataset.profile){S.profile=b.dataset.profile;focus='[data-profile="'+S.profile+'"]'}
  else if(b.classList.contains('g-more')){limit+=10;focus='.g-list details:nth-of-type('+(limit-9)+') summary'}
  else return;
  showList(root);
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 };
 showList(root);
}
window.ACCGuides={build:'guides-40',open:render,refresh:render,setContext,_test:{editorialSets,validateEditorial,S}};
document.addEventListener('DOMContentLoaded',render);
document.addEventListener('acc:language-changed',render);
})();
