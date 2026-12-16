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
  if(verified&&Number.isInteger(season)&&season>=1&&season<=7){if(!S.manual){S.season=season;S.source='registry';S.checkedAt=row.verified_at;}}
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
const seasonLocaleCache=new Map();
const seasonKey=(n,lang)=>n+':'+lang;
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
function seasonFetch(n,lang){
 const key=seasonKey(n,lang);
 if(seasonLocaleCache.has(key))return seasonLocaleCache.get(key);
 const entry={state:'loading'};
 seasonLocaleCache.set(key,entry);
 const version='lwac-seasons-20261216';
 const controller=typeof AbortController==='function'?new AbortController():null;
 const timer=controller?setTimeout(()=>controller.abort(),9000):null;
 fetch(new URL('guides/s'+n+'-'+lang+'.json?v='+version,seasonAssetBase),controller?{signal:controller.signal}:undefined)
  .then(r=>{if(!r.ok)throw Error('Season guide '+r.status);return r.json()})
  .then(data=>{if(!Array.isArray(data)||data.length!==11)throw Error('Invalid season guide');entry.data=data;entry.state='ready'})
  .catch(()=>{entry.state='error'})
  .finally(()=>{
   if(timer!==null)clearTimeout(timer);
   if(S.tab!=='seasons'||S.season!==n||lng()!==lang)return;
   const focused=document.activeElement?.id==='acc-guide-search'?document.activeElement:null;
   const start=focused?.selectionStart,end=focused?.selectionEnd;
   render();
   if(focused){const field=document.getElementById('acc-guide-search');field?.focus({preventScroll:true});if(field&&start!=null&&end!=null)field.setSelectionRange(start,end)}
  });
 return entry;
}
function seasons(){
 const n=S.season;
 if(!n||!seasonNamesLocal[n])return '<p class="acc-guide-season-info">'+esc(guideStatus())+'</p>';
 const lang=lng(),st=seasonStatus[lang];
 const out='<div class="acc-guide-season-title"><b>'+esc(T(0))+' '+n+'</b><small>'+esc(seasonNamesLocal[n][lang])+'</small></div>';
 const entry=seasonFetch(n,lang);
 if(entry.state==='loading')return out+'<p class="acc-guide-season-info" role="status">'+esc(st[0])+'</p>';
 if(entry.state==='error')return out+'<p class="acc-guide-season-info" role="status">'+esc(st[1])+' <button type="button" class="secondary" data-season-guide-retry>'+esc(st[2])+'</button></p>';
 const query=normalizeGuideQuery(S.q),terms=query?query.split(/\s+/):[];
 const cards=entry.data.map((x,i)=>{
  if(terms.length){
   const words=[x.label,x.title,...(x.quick||[]),...(x.parts||[]).flat()];
   for(const sec of (x.sections||[])){words.push(sec.title);for(const part of (sec.content||[]))words.push(part.text,part.tip,...(part.bullets||[]));}
   const hay=normalizeGuideQuery(words.filter(Boolean).join(' '));
   if(!terms.every(word=>hay.includes(word)))return '';
  }
  const content=Array.isArray(x.sections)&&x.sections.length
   ? x.sections.map(s3Section).join('')
   : s3Section({title:st[3],content:[{bullets:x.quick||[]}]})+(x.parts||[]).map(([title,body,tip])=>s3Section({title,content:[...(body?[{text:body}]:[]),...(tip?[{tip}]:[])]})).join('');
  return card('season-'+n+'-'+i,x.label,x.title,i===0?'acc-pre':i===9?'acc-celebrate':i===10?'acc-tips':String(i).padStart(2,'0'),content);
 }).join('');
 return out+(cards||'<p>'+esc(T(19))+'</p>');
}
const editorialContentCache=new Map();
const editorKey=(kind,lang)=>kind+':'+lang;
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
function editorialFetch(kind,lang){
 const key=editorKey(kind,lang);
 if(editorialContentCache.has(key))return editorialContentCache.get(key);
 const entry={state:'loading'};
 editorialContentCache.set(key,entry);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 fetch(new URL('guides/editorial/'+(kind==='spend'?'spend-profiles':kind)+'-'+lang+'.json?v='+(kind==='game'?'guides-clean-20261216':kind==='spend'?'spend-145-20261216':'events-145-20261216'),seasonAssetBase),{signal:controller.signal})
  .then(r=>{if(!r.ok)throw Error('Editorial guide '+r.status);return r.json();})
  .then(data=>{
   if(!validateEditorial(data,kind))throw Error('Invalid editorial guide');
   entry.state='ready';entry.data=data;
  })
  .catch(()=>{entry.state='error';})
  .finally(()=>{
   clearTimeout(timer);
   if(S.tab!==kind||lng()!==lang)return;
   const focused=document.activeElement?.id==='acc-guide-search'?document.activeElement:null;
   const start=focused?.selectionStart,end=focused?.selectionEnd,profileFocus=document.activeElement?.dataset.profile;
   render();
   if(profileFocus&&profileIds.includes(profileFocus)) document.querySelector('#acc-guides-root [data-profile="'+profileFocus+'"]')?.focus({preventScroll:true});
   if(focused){const field=document.getElementById('acc-guide-search');field.focus({preventScroll:true});if(start!=null&&end!=null)field.setSelectionRange(start,end);}
  });
 return entry;
}
function findEditorialCard(guide,kind){
 const query=normalizeGuideQuery(S.q);
 if(!query)return true;
 const words=[guide.id,guide.title,editorialAliases[guide.id]];
 if(kind==='spend')words.push(...(guide.profiles[S.profile]||[]));
 else for(const block of guide.sections)for(const part of block.content)words.push(block.title,part.text,part.tip,...(part.bullets||[]));
 return query.split(/\s+/).every(word=>normalizeGuideQuery(words.join(' ')).includes(word));
}

function editorialProfile(ui){
 const chooser='<div class="acc-guide-profile-heading"><h3>'+esc(ui.profile)+'</h3><p>'+esc(ui.choose)+'</p></div>';
 return chooser+`<div class="acc-guide-profiles" role="group" aria-label="${esc(T(3))}">${profileIds.map((id,i)=>`<button type="button" data-profile="${id}" aria-pressed="${S.profile===id}" class="acc-guide-profile-choice ${S.profile===id?'selected':''}"><span class="acc-guide-profile-choice-text"><strong>${esc(profileNames[i])}</strong><small>${esc(profileCopy[lng()].description[i])}</small></span><span aria-hidden="true" class="acc-guide-profile-chevron">›</span></button>`).join('')}</div>`;
}
function editorialLists(kind){
 const lang=lng(),ui=editorUI[lang];
 const chooser=kind==='spend'?editorialProfile(ui):'';
 if(kind==='spend'&&!S.profile)return chooser;
 const entry=editorialFetch(kind,lang);
 if(entry.state==='loading')return chooser+'<p class="acc-guide-group" role="status">'+esc(ui.loading)+'</p>';
 if(entry.state==='error')return chooser+'<div class="acc-guide-group"><p role="status">'+esc(ui.error)+'</p><button class="secondary" type="button" data-editorial-guide-retry>'+esc(ui.retry)+'</button></div>';
 const guides=entry.data.filter(guide=>findEditorialCard(guide,kind));
 if(!guides.length)return chooser+'<p class="acc-guide-group">'+esc(T(19))+'</p>';
 let last=null,out=chooser;
 for(const guide of guides){
  if(kind==='game'){
   const group=groupFor(guide.id);
   if(group!==last){out+='<h3 class="acc-guide-group">'+esc(ui.groups[group])+'</h3>';last=group;}
  }
  const sections=kind==='spend'?guide.profiles[S.profile].map((line,i)=>s3Section({title:profileCopy[lang].headings[i],content:[i?{tip:line}:{text:line}]})).join(''):guide.sections.map(s3Section).join('');
  const subtitle=kind==='spend'?profileNames[profileIds.indexOf(S.profile)]:T(kind==='game'?1:2);
  out+=card(guide.id,guide.title,subtitle,artwork[guide.id]||'',sections);
 }
 return out;
}
function render(){let root=document.getElementById('acc-guides-root');if(!root)return;const tabs=['seasons','game','events','spend'],tabIcons=['acc-calendar','acc-cap','acc-swords','acc-wallet'];let inner=`<div class="acc-guide-searchbar"><label class="acc-guide-search"><span aria-hidden="true">${renderIcon('acc-search')}</span><input id="acc-guide-search" type="search" autocomplete="off" aria-label="${esc(T(4))}" placeholder="${esc(T(4))}" value="${esc(S.q)}"></label></div><div class="acc-guide-tabs" role="group" aria-label="Guide">${tabs.map((t,i)=>`<button type="button" data-tab="${t}" class="acc-guide-category ${S.tab===t?'selected':''}" aria-pressed="${S.tab===t}"><span class="acc-guide-category-icon" aria-hidden="true">${renderIcon(tabIcons[i])}</span><strong>${esc(T(i))}</strong><span class="acc-guide-category-chevron" aria-hidden="true">›</span></button>`).join('')}</div>`;
 if(S.tab==='seasons')inner+=`<nav class="acc-guide-seasons">${seasonNames.map((_,i)=>`<button type="button" data-season="${i+1}" class="${S.season===i+1?'selected':''}">S${i+1}</button>`).join('')}</nav>`;
 let content=S.tab==='seasons'?seasons():editorialLists(S.tab);inner+=`<div class="acc-guide-list">${content||`<p>${esc(T(19))}</p>`}</div>${S.tab==='seasons'?'':'<p class="acc-guide-disclaimer">'+esc(T(17))+'</p>'}`;root.innerHTML=inner;
  const editorialRetry=root.querySelector('[data-editorial-guide-retry]');if(editorialRetry)editorialRetry.onclick=()=>{editorialContentCache.delete(editorKey(S.tab,lng()));render()};
const retry=root.querySelector('[data-season-guide-retry]');if(retry)retry.onclick=()=>{seasonLocaleCache.delete(seasonKey(S.season,lng()));render()};
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;S.q='';render()});root.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{S.season=Number(b.dataset.season);S.manual=true;render()});root.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{
  const selected=b.dataset.profile;
  if(!profileIds.includes(selected)||selected===S.profile)return;
  const expanded=new Set([...root.querySelectorAll('details[data-guide-id][open]')].map(c=>c.dataset.guideId));
  S.profile=selected;render();
  root.querySelectorAll('details[data-guide-id]').forEach(c=>{if(expanded.has(c.dataset.guideId))c.open=true;});
  root.querySelector('[data-profile="'+selected+'"]')?.focus({preventScroll:true});
 });const input=root.querySelector('#acc-guide-search');input.addEventListener('input',()=>{S.q=input.value.toLocaleLowerCase().trim();const pos=input.selectionStart;render();const next=root.querySelector('#acc-guide-search');next.focus();try{next.setSelectionRange(pos,pos)}catch{}});
}
window.ACCGuides={build:'lwac-seasons-20261216',open:render,refresh:render,setContext,_test:{editorialSets,validateEditorial,S}};
document.addEventListener('DOMContentLoaded',render);
document.addEventListener('acc:language-changed',render);
})();
