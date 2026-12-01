/* ACC Formazioni DS v0.8 — restricted, local-only tactical map, NOT a finalized plan.
   Coordinates from the user's annotated DS map v1.6.3 (2047 × 1198).
   Building names and positions confirmed from the user-provided labeled image. */
(function(root){'use strict';
const WIDTH=2047,HEIGHT=1198, IMAGE='assets/desert-storm-original.webp';
const POSITIONS=[
 {id:'info',x:765,y:240,status:'verified_user'},
 {id:'hospital_4',x:1318,y:250,status:'verified_user'},
 {id:'arsenal',x:1047,y:247,status:'visual_unverified'},
 {id:'refinery_1',x:563,y:427,status:'visual_unverified'},
 {id:'hospital_2',x:1525,y:397,status:'number_unverified'},
 {id:'silo',x:1025,y:607,status:'visual_unverified'},
 {id:'hospital_1',x:552,y:765,status:'number_unverified'},
 {id:'refinery_2',x:1522,y:764,status:'visual_unverified'},
 {id:'mercenary',x:1030,y:933,status:'visual_unverified'},
 {id:'hospital_3',x:688,y:942,status:'number_unverified'},
 {id:'science',x:1362,y:949,status:'verified_user'}
];
const BUILDING_NAMES=Object.freeze({info:'Info Center',hospital_4:'Field Hospital 4',arsenal:'Arsenal',refinery_1:'Oil Refinery 1',hospital_2:'Field Hospital 2',silo:'Nuclear Silo',hospital_1:'Field Hospital 1',refinery_2:'Oil Refinery 2',mercenary:'Mercenary Factory',hospital_3:'Field Hospital 3',science:'Science Hub'});
const BUILDING_LOCAL={
 it:{info:'Centro informazioni',hospital:'Ospedale da campo',arsenal:'Arsenale',refinery:'Raffineria',silo:'Silo nucleare',mercenary:'Fabbrica mercenari',science:'Centro tecnologico',unnamed:'Giocatore senza nome'},
 en:{info:'Info Center',hospital:'Field Hospital',arsenal:'Arsenal',refinery:'Oil Refinery',silo:'Nuclear Silo',mercenary:'Mercenary Factory',science:'Science Hub',unnamed:'Unnamed player'},
 fr:{info:'Centre d’information',hospital:'Hôpital de campagne',arsenal:'Arsenal',refinery:'Raffinerie',silo:'Silo nucléaire',mercenary:'Usine de mercenaires',science:'Centre technologique',unnamed:'Joueur sans nom'},
 es:{info:'Centro de información',hospital:'Hospital de campaña',arsenal:'Arsenal',refinery:'Refinería',silo:'Silo nuclear',mercenary:'Fábrica de mercenarios',science:'Centro tecnológico',unnamed:'Jugador sin nombre'},
 de:{info:'Informationszentrum',hospital:'Feldlazarett',arsenal:'Arsenal',refinery:'Raffinerie',silo:'Nuklearsilo',mercenary:'Söldnerfabrik',science:'Technologiezentrum',unnamed:'Spieler ohne Namen'}
};
const localizedBuilding=(id,locale='it')=>{const d=BUILDING_LOCAL[locale]||BUILDING_LOCAL.it;if(/^hospital_[1-4]$/.test(id))return d.hospital+' '+id.slice(-1);if(/^refinery_[1-2]$/.test(id))return d.refinery+' '+id.slice(-1);return d[id]||BUILDING_NAMES[id]||id};
const nameFor=(id,dict)=>dict?.buildingName?.(id)||BUILDING_NAMES[id]||dict?.[id]||id;
const OTHER=['mobile','boxes'];
const PHASES=['start_0_10','middle_10_25','final_25_30'];
const LANG={
 it:{sharedWarning:"Se il database non risponde, nessun ordine viene registrato. Ricaricare lo storico prima di inviare messaggi.",localWarning:"MODALITÀ LOCALE / NON SINCRONIZZATA. Gli ordini non sono visibili agli altri R4.",timezoneWarning:"Fuso orario del server diverso da UTC−02:00: verifica l’orario prima di esportare.",heading:'Mappa tattica · anteprima privata',event:'Battaglia',phase:'Fase',png:'Esporta fase PNG',pngFull:'Esporta piano completo (3 fasi)',fullTitle:'Piano completo DS',draft:'BOZZA NON UFFICIALE',phaseLabel:'Fase',exportError:'Impossibile esportare la mappa.',imageError:'Immagine della mappa non disponibile',provisional:'* Nomi degli edifici confermati dalla mappa fornita.',notReal:'Bozza tattica, non una posizione live.',mobile:'Squadra mobile / Strikers',boxes:'Raccolta casse',noPlayers:'Nessun incaricato',reserves:'Riserve (non assegnate agli edifici)',noAssignment:'Nessun piano valido',count:'incaricati',title:'DS: distribuzione per edificio',note:'Solo titolari. Le squadre mobili e le casse non hanno una posizione fissa sulla mappa.',verified:'Confermato',uncertain:'Da verificare',noMoves:'Nessuno spostamento rispetto alla fase precedente',reserveLabel:'Riserva'},
 en:{sharedWarning:"If the database is unavailable, no orders are recorded. Reload the history before sending messages.",localWarning:"LOCAL / UNSYNCHRONIZED MODE. Orders are not visible to other R4 officers.",timezoneWarning:"Server time zone differs from UTC−02:00. Check the time before exporting.",heading:'Tactical map · private preview',event:'Battle',phase:'Phase',png:'Export phase PNG',pngFull:'Export complete plan (3 phases)',fullTitle:'Complete DS plan',draft:'UNOFFICIAL DRAFT',phaseLabel:'Phase',exportError:'Unable to export map.',imageError:'Map image unavailable',provisional:'* Building names verified against the supplied map.',notReal:'Draft plan, not live positions.',mobile:'Mobile / Strikers',boxes:'Crate collection',noPlayers:'Nobody assigned',reserves:'Reserves (no active building assignment)',noAssignment:'No valid plan',count:'assigned',title:'DS: building deployment',note:'Starters only. Mobile and crate teams have no fixed map location.',verified:'Confirmed',uncertain:'Unverified',noMoves:'No changes since the previous phase',reserveLabel:'Reserve'},
 fr:{sharedWarning:"Si la base de données est indisponible, aucun ordre n’est enregistré. Rechargez l’historique avant d’envoyer des messages.",localWarning:"MODE LOCAL / NON SYNCHRONISÉ. Les ordres ne sont pas visibles par les autres R4.",timezoneWarning:"Le fuseau horaire du serveur diffère de UTC−02:00. Vérifiez l’heure avant l’export.",heading:'Carte tactique · aperçu privé',event:'Bataille',phase:'Phase',png:'Exporter la phase PNG',pngFull:'Exporter le plan complet (3 phases)',fullTitle:'Plan DS complet',draft:'BROUILLON NON OFFICIEL',phaseLabel:'Phase',exportError:'Export de la carte impossible.',imageError:'Image indisponible',provisional:'* Noms des bâtiments vérifiés sur la carte fournie.',notReal:'Brouillon, pas des positions en direct.',mobile:'Groupe mobile / Strikers',boxes:'Collecte des caisses',noPlayers:'Personne affectée',reserves:'Remplaçants (sans bâtiment)',noAssignment:'Aucun plan valide',count:'affectés',title:'DS : affectations par bâtiment',note:'Titulaires seulement. Les unités mobiles et caisses ne sont pas situées sur la carte.',verified:'Confirmé',uncertain:'À confirmer',noMoves:'Aucun déplacement depuis la phase précédente',reserveLabel:'Réserve'},
 es:{sharedWarning:"Si la base de datos no responde, no se registran órdenes. Recarga el historial antes de enviar mensajes.",localWarning:"MODO LOCAL / SIN SINCRONIZAR. Las órdenes no son visibles para los demás R4.",timezoneWarning:"La zona horaria del servidor es distinta de UTC−02:00. Comprueba la hora antes de exportar.",heading:'Mapa táctico · vista privada',event:'Batalla',phase:'Fase',png:'Exportar fase PNG',pngFull:'Exportar plan completo (3 fases)',fullTitle:'Plan DS completo',draft:'BORRADOR NO OFICIAL',phaseLabel:'Fase',exportError:'No se pudo exportar el mapa.',imageError:'Imagen no disponible',provisional:'* Nombres de edificios verificados en el mapa facilitado.',notReal:'Borrador, sin posiciones en directo.',mobile:'Unidad móvil / Strikers',boxes:'Recogida de cajas',noPlayers:'Sin asignados',reserves:'Reservas (sin asignación)',noAssignment:'Sin plan válido',count:'asignados',title:'DS: despliegue por edificio',note:'Solo titulares. Unidades móviles y cajas no tienen ubicación fija.',verified:'Confirmado',uncertain:'Por confirmar',noMoves:'Sin cambios respecto a la fase anterior',reserveLabel:'Reserva'},
 de:{sharedWarning:"Wenn die Datenbank nicht erreichbar ist, werden keine Befehle gespeichert. Lade den Verlauf neu, bevor du Nachrichten sendest.",localWarning:"LOKALER / NICHT SYNCHRONISIERTER MODUS. Befehle sind für andere R4 nicht sichtbar.",timezoneWarning:"Die Serverzeitzone weicht von UTC−02:00 ab. Prüfe die Uhrzeit vor dem Export.",heading:'Taktische Karte · privater Entwurf',event:'Schlacht',phase:'Phase',png:'Phase als PNG',pngFull:'Gesamtplan (3 Phasen) als PNG',fullTitle:'Vollständiger DS-Plan',draft:'NICHT OFFIZIELLER ENTWURF',phaseLabel:'Phase',exportError:'Kartenexport fehlgeschlagen.',imageError:'Kartenbild fehlt',provisional:'* Gebäudenamen anhand der Karte bestätigt.',notReal:'Entwurf, keine Live-Positionen.',mobile:'Mobile Gruppe / Strikers',boxes:'Kisten sammeln',noPlayers:'Keine Zuweisung',reserves:'Ersatzspieler (ohne aktive Aufgabe)',noAssignment:'Kein gültiger Plan',count:'zugeteilt',title:'DS: Gebäudezuweisungen',note:'Nur Starter. Mobile Gruppen und Kisten haben keine festen Kartenkoordinaten.',verified:'Bestätigt',uncertain:'Unbestätigt',noMoves:'Keine Änderungen gegenüber der vorherigen Phase',reserveLabel:'Reserve'}
};
const TIMES={start_0_10:'00–10',middle_10_25:'10–25',final_25_30:'25–30'};
const $=(id)=>document.getElementById(id);
const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=String(value);if(cls)e.className=cls;return e};
const safe=(s)=>String(s??'').slice(0,80);
function grouped(plan,phase,known){
 if(!plan||!plan.phases||!Array.isArray(plan.phases[phase]))return null;
 const list=plan.phases[phase];if(list.length!==20||new Set(list.map(x=>x.playerId)).size!==20||list.some(x=>!x.playerId||!(x.building in known)))return null;
 const groups={};for(const x of list)(groups[x.building]??=[]).push(safe(x.name && String(x.name)!==String(x.playerId) ? x.name : 'Giocatore senza nome'));return groups;
}
function transitionName(id,dict){return (id==='mobile'?dict.mobile:id==='boxes'?dict.boxes:dict.buildingName?.(id))||BUILDING_NAMES[id]||id}
function changesBetween(plan,previous,next,known){
 const a=plan?.phases?.[previous],b=plan?.phases?.[next];
 if(!Array.isArray(a)||!Array.isArray(b))return null;
 const before=new Map(a.map(x=>[String(x.playerId),x]));
 const after=new Map(b.map(x=>[String(x.playerId),x]));
 const result=[];
 for(const [id,player] of after){const old=before.get(id);
  if(!old)result.push({name:safeLabel(player.name),from:known.reserveLabel||'Reserve',to:transitionName(player.building,known),kind:'in'});
  else if(old.building!==player.building)result.push({name:safeLabel(player.name),from:transitionName(old.building,known),to:transitionName(player.building,known),kind:'move'});
 }
 for(const [id,old] of before)if(!after.has(id))result.push({name:safeLabel(old.name),from:transitionName(old.building,known),to:known.reserveLabel||'Reserve',kind:'out'});
 return result.sort((a,b)=>a.name.localeCompare(b.name));
}
function moveLayout(ctx,moves,dict){
 const textRows=moves.length?moves.map(x=>`${x.kind==='in'?'+ ':x.kind==='out'?'- ':''}${x.name}: ${x.from} → ${x.to}`):[dict.noMoves];
 ctx.font='23px sans-serif';const columns=[[],[]];const heights=[0,0];
 for(const entry of textRows){const col=heights[0]<=heights[1]?0:1;const lines=wrapCanvasText(ctx,entry,945);columns[col].push({lines,top:heights[col]});heights[col]+=lines.length*32+20}
 return {columns,height:Math.max(...heights,70),moves:true};
}
function drawNamesTag(ctx,pos,names,offsetY=0){
 if(!names?.length)return;
 const x=pos.x,y=pos.y+offsetY;
 ctx.save();ctx.font='bold 18px sans-serif';
 const textLines=[];let current='';
 for(const raw of names){const word=safeLabel(raw);const next=current?current+', '+word:word;
  if(ctx.measureText(next).width>250&&current){textLines.push(current);current=word}else current=next;
 }
 if(current)textLines.push(current);
 const lines=[safe(BUILDING_NAMES[pos.id]),...textLines];
 const width=Math.min(290,Math.max(155,...lines.map(line=>ctx.measureText(line).width+24)));
 const height=lines.length*23+12;
 const left=Math.max(5,Math.min(WIDTH-width-5,x-width/2));const top=Math.max(offsetY+5,Math.min(offsetY+HEIGHT-height-5,y-height/2));
 ctx.fillStyle='rgba(8,19,32,.91)';ctx.strokeStyle='#f3a14b';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(left,top,width,height,8);ctx.fill();ctx.stroke();
 lines.forEach((line,i)=>{ctx.font=i?'bold 18px sans-serif':'bold 17px sans-serif';ctx.fillStyle=i?'#ffffff':'#ffbb70';ctx.fillText(line,left+10,top+24+i*23)});
 ctx.restore();
}
function safeLabel(value){
 const s=safe(value).trim();
 // The file must not contain database identifiers, email addresses or credentials in place of game nicknames.
 return !s || /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s) || /[^\s@]+@[^\s@]+\.[^\s@]+/.test(s) ? 'Giocatore senza nome' : s;
}
function wrapCanvasText(ctx,value,maxWidth){
 const words=String(value).split(/\s+/).filter(Boolean),lines=[];let line='';
 for(const word of words){
  // Long nicknames are wrapped, never clipped or replaced with an internal player ID.
  let part='';
  for(const char of Array.from(word)){
   if(part && ctx.measureText(part+char).width>maxWidth){
    if(line){lines.push(line);line=''}
    lines.push(part);part=char;
   }else part+=char;
  }
  if(!part)continue;
  const candidate=line?line+' '+part:part;
  if(line&&ctx.measureText(candidate).width>maxWidth){lines.push(line);line=part}else line=candidate;
 }
 if(line)lines.push(line);return lines.length?lines:['—'];
}
function fullPlanLayout(ctx,groups,known,dict){
 const keys=[...POSITIONS.map(p=>p.id),...OTHER].filter(k=>groups[k]?.length);
 const cards=keys.map(key=>{
  const title=safe(nameFor(key,dict))+' ('+groups[key].length+')';
  const names=groups[key].map(safeLabel).join(' · ');
  ctx.font='21px sans-serif';
  const lines=wrapCanvasText(ctx,names,945);
  return {key,title,lines,height:Math.max(92,58+lines.length*27)};
 });
 const columns=[[],[]];let heights=[0,0];
 for(let i=0;i<cards.length;i++){
  const col=heights[0]<=heights[1]?0:1;
  columns[col].push({...cards[i],top:heights[col]});heights[col]+=cards[i].height+14;
 }
 return {columns,height:Math.max(...heights,70)};
}
// Public-plan integrity check: reject incomplete rosters or inconsistent transitions before export.
function validatePlan(plan,reserves,known){
 const problems=[],baseline=new Set(),reserveIds=new Set();
 const listReserves=Array.isArray(reserves)?reserves:[];
 if(listReserves.length!==10)problems.push('reserves_count');
 for(const r of listReserves){const id=String(r.id||r.player_id||r.playerId||'');if(!id||reserveIds.has(id))problems.push('reserves_identity');reserveIds.add(id)}
 PHASES.forEach((phase,index)=>{
  const list=plan?.phases?.[phase];
  if(!Array.isArray(list)||list.length!==20){problems.push('phase_count_'+phase);return}
  const ids=new Set();
  for(const player of list){
   const id=String(player?.playerId||'');
   if(!id||ids.has(id))problems.push('duplicate_'+phase);
   if(!(player?.building in known))problems.push('invalid_building_'+phase);
   if(reserveIds.has(id))problems.push('reserve_active_'+phase);
   ids.add(id);
  }
  if(index===0)for(const id of ids)baseline.add(id);
  else if(ids.size!==baseline.size||[...ids].some(id=>!baseline.has(id)))problems.push('roster_changed_'+phase);
 });
 return {ok:problems.length===0,problems:[...new Set(problems)]};
}
function exportFullPNG({event,plans,reserves,week,locale,serverHour},status,isAllowed){
 const dict={...(LANG[locale]||LANG.it),buildingName:(id)=>localizedBuilding(id,locale)},known=root.ACCTactical?.BUILDINGS||{};
 const all=PHASES.map(phase=>({phase,groups:grouped(plans?.[event],phase,known)}));
 const validation=validatePlan(plans?.[event],reserves,known);
 if(!validation.ok||all.some(x=>!x.groups)){status.textContent=dict.noAssignment+' ('+validation.problems.join(', ')+')';return}
 const image=new Image();image.onload=()=>{
  if(!isAllowed())return; // Alliance or authorized identity changed while the image was loading.
  try{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
   canvas.width=WIDTH;ctx.font='21px sans-serif';
   const layouts=all.map((x,index)=>index===0?fullPlanLayout(ctx,x.groups,known,dict):moveLayout(ctx,changesBetween(plans[event],PHASES[index-1],PHASES[index],dict),dict));
   const header=164,mapHeight=HEIGHT,spacing=42,footer=400;
   const sections=layouts.map(x=>mapHeight+x.height+110+spacing);
   canvas.height=header+sections.reduce((a,b)=>a+b,0)+footer;
   if(canvas.height>15000)throw Error('Unusually long plan');
   ctx.fillStyle='#0c1421';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.fillStyle='#fff';ctx.font='bold 51px sans-serif';ctx.fillText(dict.fullTitle+' · Desert Team '+event.toUpperCase()+(serverHour?' · '+serverHour+' UTC−02:00':' · Ora server da confermare'),32,65);
   ctx.font='28px sans-serif';ctx.fillStyle='#f5b85f';ctx.fillText(`${safe(week)} · ${dict.draft}`,32,118);
   let y=header;
   for(let index=0;index<PHASES.length;index++){
    const {phase,groups}=all[index],layout=layouts[index];
    ctx.fillStyle='#14283d';ctx.fillRect(0,y,WIDTH,52);
    ctx.fillStyle='#fff';ctx.font='bold 31px sans-serif';ctx.fillText(`${index+1}/3 · ${dict.phaseLabel} ${TIMES[phase]} min`,30,y+37);
    const mapTop=y+52;
    ctx.drawImage(image,0,mapTop,WIDTH,HEIGHT);
    for(const pos of POSITIONS){const n=groups[pos.id]?.length||0;if(n)drawNamesTag(ctx,pos,groups[pos.id],mapTop)}
    const listTop=mapTop+HEIGHT+12;
    ctx.fillStyle='#122236';ctx.fillRect(0,listTop,WIDTH,layout.height+46);
    for(let col=0;col<2;col++)for(const card of layout.columns[col]){
     const x=30+col*1010,z=listTop+card.top+30;
     if(layout.moves){ctx.fillStyle='#f5f7ff';ctx.font='23px sans-serif';for(let j=0;j<card.lines.length;j++)ctx.fillText(card.lines[j],x,z+j*32)}
     else {ctx.fillStyle='#ffb456';ctx.font='bold 23px sans-serif';ctx.fillText(card.title,x,z);ctx.fillStyle='#f5f7ff';ctx.font='21px sans-serif';for(let j=0;j<card.lines.length;j++)ctx.fillText(card.lines[j],x,z+30+j*27)}
    }
    y+=sections[index];
   }
   const rnames=(reserves||[]).map(p=>safeLabel(p.game_name||p.name||'')).join(' · ');
   ctx.fillStyle='#ffb456';ctx.font='bold 28px sans-serif';ctx.fillText(`${dict.reserves} (${(reserves||[]).length})`,30,y+36);
   ctx.fillStyle='#fff';ctx.font='22px sans-serif';
   const reserveLines=wrapCanvasText(ctx,rnames,1940);
   if(reserveLines.length*30>200)throw Error('Too many reserve lines');
   reserveLines.forEach((line,i)=>ctx.fillText(line,30,y+77+i*30));
   ctx.fillStyle='#cbd5e3';ctx.font='22px sans-serif';ctx.fillText(dict.provisional,30,canvas.height-132);
   // Wrap notices so all safety warnings are legible in every locale.
   ctx.font='20px sans-serif';wrapCanvasText(ctx,dict.notReal+' '+dict.note,1930).forEach((line,i)=>ctx.fillText(line,30,canvas.height-100+i*29));
   if(!isAllowed())return;
   const link=document.createElement('a');link.download=`ACC_DS_${safe(week).replace(/[^\d-]/g,'')}_${event.toUpperCase()}_PIANO_COMPLETO.png`;
   link.href=canvas.toDataURL('image/png');if(!isAllowed())return;
   document.body.append(link);link.click();link.remove();status.textContent='';
  }catch(_error){if(isAllowed())status.textContent=dict.exportError}
 };
 image.onerror=()=>{if(isAllowed())status.textContent=dict.imageError};image.src=IMAGE;
}
function exportPNG({event,phase,plan,reserves,week,locale,serverHour},status,isAllowed){
 const dict={...(LANG[locale]||LANG.it),buildingName:(id)=>localizedBuilding(id,locale)}, known=root.ACCTactical?.BUILDINGS||{};const groups=grouped(plan,phase,known);if(!groups){status.textContent=dict.noAssignment;return;}
 const img=new Image();img.onload=()=>{
  if(!isAllowed())return;
  try{const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=2370;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.fillStyle='#0c1421';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,100,WIDTH,HEIGHT);
   ctx.fillStyle='#fff';ctx.font='bold 45px sans-serif';ctx.fillText(`${dict.title} · Desert Team ${event.toUpperCase()}${serverHour?' · '+serverHour+' UTC−02:00':' · Ora server da confermare'} · ${TIMES[phase]} min`,30,60);
   // Overlays mark the number of assigned starters. No private classification/T1/IDs.
   for(const pos of POSITIONS){const n=groups[pos.id]?.length||0;if(n)drawNamesTag(ctx,pos,groups[pos.id],100)}
   ctx.fillStyle='#101f31';ctx.fillRect(0,1298,WIDTH,1072);ctx.fillStyle='#f5f7ff';ctx.font='bold 30px sans-serif';ctx.fillText(`${dict.event} Desert Team ${event.toUpperCase()} · ${safe(week)} · ${TIMES[phase]} min`,30,1350);
   const keys=[...POSITIONS.map(p=>p.id),...OTHER].filter(k=>groups[k]?.length);
   for(let i=0;i<keys.length;i++){
    const col=i%2,row=Math.floor(i/2),x=30+col*1020,y=1400+row*100;
    ctx.fillStyle='#ffb456';ctx.font='bold 23px sans-serif';ctx.fillText(`${safe(nameFor(keys[i],dict))} (${groups[keys[i]].length})`,x,y);
    ctx.fillStyle='#f5f7ff';ctx.font='19px sans-serif';const names=groups[keys[i]].join(' · ');
    // 2 lines max with wrapped text so no names go outside the canvas.
    let cur='',line=0;for(const word of names.split(' · ')){const candidate=cur?cur+' · '+word:word;
     if(ctx.measureText(candidate).width>930&&cur){ctx.fillText(cur,x,y+27+line*24);cur=word;line++;if(line>=2)break}else cur=candidate}
    if(cur&&line<2)ctx.fillText(cur,x,y+27+line*24);
   }
   ctx.font='bold 24px sans-serif';ctx.fillStyle='#ffb456';ctx.fillText(`${dict.reserves} (${reserves.length})`,30,2130);
   ctx.fillStyle='#f5f7ff';ctx.font='18px sans-serif';
   const subNames=reserves.map(p=>safe(p.game_name||p.name||'Giocatore senza nome')).join(' · ');
   let remainder=subNames;for(let line=0;line<3&&remainder;line++){
    let chunk=remainder;
    while(chunk.length>0&&ctx.measureText(chunk).width>1950){const at=chunk.lastIndexOf(' · ');if(at<=0)break;chunk=chunk.slice(0,at)}
    ctx.fillText(chunk,30,2170+line*25);remainder=remainder.slice(chunk.length).replace(/^ · /,'');
   }
   ctx.font='19px sans-serif';ctx.fillStyle='#c6cfdb';ctx.fillText(dict.provisional,30,2275);ctx.fillText(dict.notReal+' '+dict.note,30,2320);
   const filename=`ACC_DS_${safe(week).replace(/[^\d-]/g,'')}_${event.toUpperCase()}_${phase}.png`;
   const a=document.createElement('a');a.download=filename;a.href=canvas.toDataURL('image/png');if(!isAllowed())return;document.body.append(a);a.click();a.remove();status.textContent='';
  }catch(_err){if(isAllowed())status.textContent=dict.exportError}
 };img.onerror=()=>{if(isAllowed())status.textContent=dict.imageError};img.src=IMAGE;
}
let sharedCleanup=null;
function render(options){if(sharedCleanup){sharedCleanup();sharedCleanup=null}const node=$('ds-map-area');if(!node)return false;
 const {plans,results,week,onAuthorized,locale='it'}=options||{};
 const known=root.ACCTactical?.BUILDINGS||{};
 const complete=['a','b'].every(e=>plans?.[e]&&PHASES.every(p=>grouped(plans[e],p,known))&&results?.[e]?.starters?.length===20);
 node.replaceChildren();node.classList.toggle('hidden',!complete);
 if(!complete||typeof onAuthorized!=='function'||!onAuthorized())return false;
 const lang=()=>{const next=options.getLocale?.()||locale;return {...(LANG[next]||LANG.it),buildingName:(id)=>localizedBuilding(id,next)}};
 let chosenEvent='a',chosenPhase=PHASES[0],chosenPlace='info';
 const header=text('h4',lang().heading);node.append(header,text('p',lang().notReal,'muted small'));
 const toolbar=document.createElement('div');toolbar.className='ds-map-toolbar';const events=document.createElement('div'),phases=document.createElement('div');events.className=phases.className='ds-map-tabs';toolbar.append(events,phases);
 const status=text('p','','muted small');status.setAttribute('aria-live','polite');
 const download=text('button',lang().png);download.type='button';download.className='secondary ds-map-export';const downloadFull=text('button',lang().pngFull);downloadFull.type='button';downloadFull.className='secondary ds-map-export-full';toolbar.append(download,downloadFull);node.append(toolbar);
 const canvas=document.createElement('div');canvas.className='ds-map-canvas';const image=document.createElement('img');image.src=IMAGE;image.alt='Desert Storm – ACC annotated battlefield map';image.loading='lazy';canvas.append(image);
 const markers=document.createElement('div');markers.className='ds-map-markers';canvas.append(markers);
 const scroll=document.createElement('div');scroll.className='ds-map-scroll';scroll.append(canvas);node.append(scroll);
 const info=text('div','');info.className='ds-map-selected';node.append(info);
 const other=document.createElement('div');other.className='ds-map-other';node.append(other);
 const notice=text('p','','muted small ds-map-warning');node.append(notice,status);
 const quick=document.createElement('section');quick.className='ds-quick-area';node.append(quick);
 function paint(){if(sharedCleanup){sharedCleanup();sharedCleanup=null}if(!onAuthorized()){node.replaceChildren();node.classList.add('hidden');return}
  const d=lang(),plan=plans[chosenEvent],groups=grouped(plan,chosenPhase,known);if(!groups){node.replaceChildren();node.classList.add('hidden');return}
  header.textContent=d.heading;notice.textContent=d.provisional+' '+d.note;download.textContent=d.png;downloadFull.textContent=d.pngFull;
  events.replaceChildren();for(const ev of ['a','b']){const b=text('button',`${d.event} ${ev.toUpperCase()}`);b.type='button';b.className=ev===chosenEvent?'active':'';b.setAttribute('aria-pressed',String(ev===chosenEvent));b.onclick=()=>{chosenEvent=ev;chosenPlace='info';paint()};events.append(b)}
  phases.replaceChildren();for(const phase of PHASES){const b=text('button',`${d.phase} ${TIMES[phase]}`);b.type='button';b.className=phase===chosenPhase?'active':'';b.setAttribute('aria-pressed',String(phase===chosenPhase));b.onclick=()=>{chosenPhase=phase;chosenPlace='info';paint()};phases.append(b)}
  markers.replaceChildren();for(const pos of POSITIONS){const people=groups[pos.id]||[];if(!people.length)continue;const b=text('button',`${d.buildingName(pos.id)}\n${people.join(', ')}`);b.type='button';b.className='ds-map-pin'+(pos.id===chosenPlace?' active':'');b.style.left=`${(pos.x/WIDTH*100).toFixed(4)}%`;b.style.top=`${(pos.y/HEIGHT*100).toFixed(4)}%`;b.setAttribute('aria-label',`${d.buildingName(pos.id)}, ${people.length} ${d.count}`);b.setAttribute('title',d.buildingName(pos.id));b.onclick=()=>{chosenPlace=pos.id;paint()};markers.append(b)}
  info.replaceChildren();const place=POSITIONS.find(p=>p.id===chosenPlace),assigned=groups[chosenPlace]||[];
  info.append(text('h5',`${d.buildingName(chosenPlace)} (${assigned.length})`));const list=document.createElement('ul');for(const p of assigned)list.append(text('li',p));if(!assigned.length)list.append(text('li',d.noPlayers));info.append(list);
  const editor=document.createElement('div');editor.className='ds-map-manual-editor';
  const peopleList=plan.phases[chosenPhase]||[];
  const playerSelect=document.createElement('select');playerSelect.setAttribute('aria-label','Giocatore da spostare');
  for(const person of peopleList){const option=document.createElement('option');option.value=String(person.playerId);option.textContent=safeLabel(person.name);if(person.building===chosenPlace)option.selected=true;playerSelect.append(option)}
  const buildingSelect=document.createElement('select');buildingSelect.setAttribute('aria-label','Edificio di destinazione');
  for(const id of [...POSITIONS.map(p=>p.id),...OTHER]){const option=document.createElement('option');option.value=id;option.textContent=id==='mobile'?d.mobile:id==='boxes'?d.boxes:d.buildingName(id);if(id===chosenPlace)option.selected=true;buildingSelect.append(option)}
  const update=text('button','Assegna giocatore');update.type='button';update.className='secondary';
  update.onclick=()=>{if(!onAuthorized())return;const person=peopleList.find(p=>String(p.playerId)===playerSelect.value);if(!person||!(buildingSelect.value in known))return;person.building=buildingSelect.value;chosenPlace=buildingSelect.value;status.textContent='Modifica locale: da salvare nel piano definitivo.';paint()};
  editor.append(playerSelect,buildingSelect,update);info.append(editor);
  other.replaceChildren();for(const code of OTHER){const box=document.createElement('div');box.className='ds-map-other-item';box.append(text('h5',`${d[code]} (${(groups[code]||[]).length})`));const ul=document.createElement('ul');for(const name of groups[code]||[])ul.append(text('li',name));if(!ul.children.length)ul.append(text('li',d.noPlayers));box.append(ul);other.append(box)}
  // A single operational mode: never offer local "record" alongside shared recording.
  quick.replaceChildren();
  if(root.ACCDSSharedPanel&&options.client){
   const panel=document.createElement('section');panel.className='ds-quick-archive';quick.append(panel);
   sharedCleanup=root.ACCDSSharedPanel.mount(panel,{client:options.client,plan,identity:{allianceId:options.allianceId,week},slot:chosenEvent.toUpperCase(),authorized:onAuthorized,locale:options.getLocale?.()||locale});
   const warning=text('p',d.sharedWarning,'muted small');quick.append(warning);
  }else{
   const warning=text('p',d.localWarning,'muted small');quick.append(warning);
   if(root.ACCDSQuick){const local=document.createElement('section');quick.append(local);root.ACCDSQuick.render(local,{plan,authorized:onAuthorized,locale:options.getLocale?.()||locale,event:chosenEvent.toUpperCase(),identity:{allianceId:options.allianceId,week}})}
  }
  const reserve=results[chosenEvent].reserves||[];const reserveBox=document.createElement('div');reserveBox.className='ds-map-reserves';reserveBox.append(text('strong',`${d.reserves} (${reserve.length})`),text('p',reserve.map(p=>safe(p.game_name||p.name)).join(' · '),'muted small'));other.append(reserveBox);
 }
 async function serverHourFor(event){
  const client=options.client;if(!client||!options.allianceId||!/^\d{4}-\d{2}-\d{2}$/.test(String(week)))return null;
  try{const {data,error}=await client.from('acc_ds_week_schedule').select('server_utc_offset_minutes,slot_a_time,slot_b_time').eq('alliance_id',options.allianceId).eq('event_friday',week).maybeSingle();if(error||!data)return null;
   if(data.server_utc_offset_minutes!==-120){status.textContent=lang().timezoneWarning;return null}
   const value=data['slot_'+event+'_time'];return /^\d{2}:\d{2}(?::00)?$/.test(String(value))?String(value).slice(0,5):null;
  }catch{return null}
 }
 const isAllowed=()=>node.isConnected&&node.contains(download)&&node.contains(downloadFull)&&onAuthorized();
 download.onclick=async()=>{if(!isAllowed()){clear();return}const selected=chosenEvent,phase=chosenPhase,serverHour=await serverHourFor(selected);if(!isAllowed())return;exportPNG({event:selected,phase,plan:plans[selected],reserves:results[selected].reserves,week,locale:options.getLocale?.()||locale,serverHour},status,isAllowed)};
 downloadFull.onclick=async()=>{if(!isAllowed()){clear();return}const selected=chosenEvent,serverHour=await serverHourFor(selected);if(!isAllowed())return;exportFullPNG({event:selected,plans,reserves:results[selected].reserves,week,locale:options.getLocale?.()||locale,serverHour},status,isAllowed)};
 paint();return true;
}
function clear(){if(sharedCleanup){sharedCleanup();sharedCleanup=null}const node=$('ds-map-area');if(node){node.replaceChildren();node.classList.add('hidden')}}
const api={POSITIONS,PHASES,IMAGE,BUILDING_NAMES,grouped,changesBetween,validatePlan,render,clear,wrapCanvasText,fullPlanLayout,moveLayout};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSMap=api;
})(typeof window!=='undefined'?window:globalThis);
