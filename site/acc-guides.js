/* ACC guides: localized editorial content and season libraries. */
(()=>{'use strict';
const labels={
it:['Stagioni','Guide di gioco','Eventi','Consigli per la spesa','Cerca una guida...','Pre-stagione','Settimana','Celebrazione','Trucchi e suggerimenti','Panoramica','Priorità','Strategia','Da evitare','Consiglio','Gratuito','Low spender','Mid spender','Controlla calendario e regole aggiornate nel gioco.','Le valutazioni non garantiscono ricompense. Non acquistare senza un obiettivo preciso.','Nessuna guida trovata'],
en:['Seasons','Game guides','Events','Spending advice','Search guides...','Pre-season','Week','Celebration','Tips & tricks','Overview','Priorities','Strategy','Avoid','Tip','F2P','Low spender','Mid spender','Check current schedules and rules in-game.','Reward values are not guaranteed. Do not buy without a clear goal.','No guides found'],
fr:['Saisons','Guides du jeu','Événements','Conseils d’achat','Rechercher...','Avant-saison','Semaine','Célébration','Astuces','Vue d’ensemble','Priorités','Stratégie','À éviter','Conseil','Gratuit','Petit budget','Budget moyen','Vérifiez les règles dans le jeu.','Les récompenses ne sont pas garanties. N’achetez pas sans objectif précis.','Aucun guide trouvé'],
es:['Temporadas','Guías del juego','Eventos','Consejos de compra','Buscar guía...','Pretemporada','Semana','Celebración','Trucos','Resumen','Prioridades','Estrategia','Evitar','Consejo','Gratis','Gasto bajo','Gasto medio','Comprueba las reglas dentro del juego.','Las recompensas no están garantizadas. No compres sin un objetivo claro.','No hay guías'],
de:['Saisons','Spielanleitungen','Events','Kaufberatung','Guides suchen...','Vorsaison','Woche','Feier','Tipps','Überblick','Prioritäten','Strategie','Vermeiden','Tipp','Kostenlos','Wenig Ausgaben','Mittlere Ausgaben','Aktuelle Regeln im Spiel prüfen.','Belohnungen sind nicht garantiert. Kaufe nur für ein klares Ziel.','Keine Guides gefunden']};
const seasonNames=[['Peste Cremisi','Crimson Plague'],['Tempesta Polare','Polar Storm'],['Regno Dorato','Golden Kingdom'],['Isola della Notte Eterna','Evernight Isle'],['Selvaggio West','Wild West'],['Foresta delle Ombre','Shadow Rainforest']];
const editorialSets={
 game:['air','tank','missile','mech','research','equipment'],
 events:['vs','arms','train','marshal','zombie','siege','general','wanted','glacier','rampage','desert','winter','canyon','capital','ammo','bullseye','champion','predator'],
 spend:['spark','energy','ammo','bullseye','passes','monthly','market','packs']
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
const s3Section=(x)=>`<section class="acc-guide-section"><h4>${esc(x.title)}</h4>${x.content.map(part=>part.text?`<p>${esc(part.text)}</p>`:part.bullets?`<ul>${part.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:part.tip?`<div class="acc-guide-tip acc-guide-tip-inline"><span aria-hidden="true">✦</span><span>${esc(part.tip)}</span></div>`:'').join('')}</section>`;
const advice=(s)=>`<div class="acc-guide-tip"><span>✦</span>${esc(s)}</div>`;
const card=(id,label,subtitle,icon,content)=>`<details class="acc-guide-card" data-guide-id="${esc(id)}"><summary><span class="acc-guide-icon${icon?'':' acc-guide-icon-empty'}">${icon==='acc-pre'?'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6M8 10h2m2 0h4m-8 4h2m2 0h4m-8 4h2m2 0h4"/></svg>':icon==='acc-celebrate'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 3h8m-8-3h8"/></svg>':icon==='acc-tips'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6m-5 3h4m-5-5c0-2-4-4-4-8a7 7 0 0 1 14 0c0 4-4 6-4 8H9Z"/></svg>':icon==='acc-air'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3c-.9-.9-2.7-.4-4.2 1.1L12 8.9 5 6.8 2.4 9.4l6.5 4-3.2 3.2-2.2-.3-1.6 1.6 3.6 1.7 1.7 3.6 1.6-1.6-.3-2.2 3.2-3.2 4 6.5 2.6-2.6-2.1-7 4.8-4.8C21.4 5.7 21.9 3.9 21 3Z"/></svg>`:icon==='acc-tank'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-3"/><path d="M14 17h-4"/><circle cx="7.5" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`:icon==='acc-missile'?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2 2 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6.05 11A22 22 0 0 1 12 15Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`:esc(icon)}</span><span class="acc-guide-card-label"><strong>${esc(label)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</span><span class="acc-guide-arrow">⌄</span></summary><div class="acc-guide-content">${content}</div></details>`;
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
const editorialContentCache=new Map();
const editorKey=(kind,lang)=>kind+':'+lang;
const artwork={air:'acc-air',tank:'acc-tank',missile:'acc-missile',mech:'⚙',research:'⌬',equipment:'◆',vs:'⚔',arms:'◷',train:'▤',marshal:'◇',zombie:'☣',siege:'▣',general:'★',wanted:'◎',glacier:'❄',rampage:'♨',desert:'⚑',winter:'❄',canyon:'△',capital:'♜',ammo:'▦',bullseye:'◎',champion:'♛',predator:'✈',spark:'✦',energy:'ϟ',passes:'▤',monthly:'▣',market:'◆',packs:'▧'};
const editorUI={
 it:{loading:'Caricamento guide…',error:'Non riesco a caricare queste guide.',retry:'Riprova',sources:'Fonti',profile:'Come preferisci giocare?',choose:'Scegli un profilo per vedere i consigli adatti. Puoi cambiarlo quando vuoi.',descriptions:['Solo ricompense e risorse gratuite.','Acquisti occasionali con un tetto di spesa.','Acquisti pianificati per obiettivi precisi.'],forProfile:'Per il tuo profilo',groups:['Squadre','Mech','Sviluppo']},
 en:{loading:'Loading guides…',error:'These guides could not load.',retry:'Retry',sources:'Sources',profile:'How do you prefer to play?',choose:'Choose a profile to see relevant advice. You can switch at any time.',descriptions:['Free rewards and resources only.','Occasional purchases with a spending cap.','Planned purchases for specific goals.'],forProfile:'For your profile',groups:['Squads','Mech','Progression']},
 fr:{loading:'Chargement des guides…',error:'Impossible de charger ces guides.',retry:'Réessayer',sources:'Sources',profile:'Comment préférez-vous jouer ?',choose:'Choisissez un profil pour afficher les conseils adaptés. Vous pouvez en changer à tout moment.',descriptions:['Récompenses et ressources gratuites uniquement.','Achats ponctuels avec un plafond.','Achats planifiés pour des objectifs précis.'],forProfile:'Pour votre profil',groups:['Escouades','Mecha','Progression']},
 es:{loading:'Cargando guías…',error:'No se han podido cargar estas guías.',retry:'Reintentar',sources:'Fuentes',profile:'¿Cómo prefieres jugar?',choose:'Elige un perfil para ver los consejos adecuados. Puedes cambiarlo cuando quieras.',descriptions:['Solo recompensas y recursos gratuitos.','Compras puntuales con un límite de gasto.','Compras planificadas para objetivos concretos.'],forProfile:'Para tu perfil',groups:['Escuadras','Meca','Progreso']},
 de:{loading:'Leitfäden werden geladen…',error:'Diese Leitfäden konnten nicht geladen werden.',retry:'Erneut versuchen',sources:'Quellen',profile:'Wie spielst du am liebsten?',choose:'Wähle ein Profil, um passende Tipps zu sehen. Du kannst es jederzeit ändern.',descriptions:['Nur kostenlose Belohnungen und Ressourcen.','Gelegentliche Käufe mit einem Ausgabenlimit.','Geplante Käufe für konkrete Ziele.'],forProfile:'Für dein Profil',groups:['Trupps','Mech','Fortschritt']}
};
const editorialAliases={vs:'vs alliance duel duello',arms:'ar corsa armamenti arms race',desert:'ds desert storm',winter:'ws winter storm',canyon:'cs canyon storm',mech:'gorilla mech',equipment:'gear equipaggiamento',ammo:'munizioni ammo bonanza',bullseye:'bottino bersaglio bullseye',energy:'energia stamina energy'};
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
 fetch(new URL('guides/editorial/'+(kind==='spend'?'spend-profiles':kind)+'-'+lang+'.json?v='+(kind==='game'?'gear-20261213':kind==='spend'?'spend-profiles-20261213':'practical-20261213'),seasonAssetBase),{signal:controller.signal})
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
const normalizeGuideQuery=str=>String(str||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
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
function render(){let root=document.getElementById('acc-guides-root');if(!root)return;const tabs=['seasons','game','events','spend'];let inner=`<div class="acc-guide-searchbar"><label class="acc-guide-search"><span aria-hidden="true">⌕</span><input id="acc-guide-search" type="search" autocomplete="off" aria-label="${esc(T(4))}" placeholder="${esc(T(4))}" value="${esc(S.q)}"></label></div><div class="acc-guide-tabs" role="group" aria-label="Guide">${tabs.map((t,i)=>`<button type="button" data-tab="${t}" class="acc-guide-category ${S.tab===t?'selected':''}" aria-pressed="${S.tab===t}"><span class="acc-guide-category-icon" aria-hidden="true">${i===3?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7V5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H6a3 3 0 0 1-3-3"/><path d="M22 12h-6a2 2 0 0 0 0 4h6"/><circle cx="17" cy="14" r=".5"/></svg>`:['◫',`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5"/><path d="M22 10v6"/></svg>`,'⚔',''][i]}</span><strong>${esc(T(i))}</strong><span class="acc-guide-category-chevron" aria-hidden="true">›</span></button>`).join('')}</div>`;
 if(S.tab==='seasons')inner+=`<nav class="acc-guide-seasons">${seasonNames.map((_,i)=>`<button type="button" data-season="${i+1}" class="${S.season===i+1?'selected':''}">S${i+1}</button>`).join('')}</nav>`;
 let content=S.tab==='seasons'?seasons():editorialLists(S.tab);inner+=`<div class="acc-guide-list">${content||`<p>${esc(T(19))}</p>`}</div><p class="acc-guide-disclaimer">${esc(T(17))}</p>`;root.innerHTML=inner;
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
window.ACCGuides={build:'spend-profiles-20261213',open:render,refresh:render,setContext,_test:{editorialSets,validateEditorial,S}};
document.addEventListener('DOMContentLoaded',render);
document.addEventListener('acc:language-changed',render);
})();
