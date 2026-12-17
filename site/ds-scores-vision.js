/* ACC DS Score Vision v6.80. Dedicated Desert Storm leaderboard recognition.
   The Member Vision parser must never be used for DS points. Browser-local OCR. */
(function(root){'use strict';
const $=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
const clean=s=>String(s||'').normalize('NFKC').trim().toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const aliases={phil:'takeachillphil',baba:'babayaga2407',mrpauli:'mrpauli',directorul92:'directorul93',ammiel:'ammiiel'};
const token=s=>aliases[clean(s)]||clean(s);
const digits=s=>String(s||'').replace(/[^0-9]/g,'');
const isScore=s=>/^\d{4,9}$/.test(digits(s)) && !/\d{4}[-/]\d{2}[-/]\d{2}/.test(s);
const normalizeTag=value=>String(value||'').normalize('NFKC').replace(/[\s\[\]]/g,'').toUpperCase();
const tagPattern=/\[([^\[\]]{1,20})\]\s*(.*)$/u;
function parseText(raw,expectedTag=''){
 const lines=String(raw||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[];
 const wanted=normalizeTag(expectedTag);
 for(let i=0;i<lines.length;i++){
  const line=lines[i],marker=line.match(tagPattern);
  if(!marker)continue;
  const tag=normalizeTag(marker[1]);
  if(!tag||wanted&&tag!==wanted)continue;
  let name=marker[2].trim(),score='';
  const attached=name.match(/\s+(\d{4,9}|\d{1,3}(?:[., ]\d{3}){1,3})\s*$/);
  if(attached){score=digits(attached[1]);name=name.slice(0,attached.index).trim();}
  if(!score)for(let j=i+1;j<Math.min(i+4,lines.length);j++){
   const next=lines[j];
   if(/[\[\]]/.test(next)||/^\d{4}[-/]\d{2}[-/]\d{2}/.test(next))break;
   if(/^[\d., '’]+$/.test(next)&&isScore(next)){score=digits(next);i=j;break}
   if(/\p{L}/u.test(next))break;
  }
  const rm=line.slice(0,marker.index).match(/(?:^|\s)(\d{1,2})(?:\s|$)/);
  if(name&&/^\d{4,9}$/.test(score))out.push({tag,rank:rm?Number(rm[1]):null,readName:name,score:Number(score)});
 }
 return out;
}
function parsePaste(text){return String(text||'').split(/\r?\n/).map(line=>{
 const m=line.trim().match(/^\s*(?:(\d{1,2})\s*[;\t|]\s*)?(.*?)\s*[;\t|]\s*([\d .,'’]+)\s*$/);
 if(!m)return null;const score=Number(digits(m[3]));return m[2]&&Number.isSafeInteger(score)?{rank:m[1]?Number(m[1]):null,readName:m[2].replace(/^\[[^\[\]]{1,20}\]/u,'').trim(),score}:null;
}).filter(Boolean)}
function distance(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,p[j]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=n}return p[b.length]}
// Prefer the saved lineup for this particular Friday and slot; never invent a
// membership if the OCR is ambiguous. All non-exact fuzzy matches require review.
function matchPlayers(rows,players,preferredIds=[]){
 const preferred=new Set(preferredIds), entries=players.map(p=>({p,k:token(p.game_name)}));
 return rows.map(row=>{
  const k=token(row.readName),exact=entries.filter(x=>x.k===k);
  if(exact.length===1)return {...row,playerId:exact[0].p.id,match:'exact',fromLineup:preferred.has(exact[0].p.id)};
  const ranked=entries.filter(x=>x.k&&k).map(x=>({...x,s:1-distance(k,x.k)/Math.max(k.length,x.k.length),priority:preferred.has(x.p.id)}))
    .sort((a,b)=>b.s-a.s||(Number(b.priority)-Number(a.priority)));
  const top=ranked[0],runner=ranked[1];
  // A weak name cannot be auto-corrected by lineup membership alone.
  if(top?.s>=(k.length<=8?.92:.80) && top.s-(runner?.s||0)>.035){
    return {...row,playerId:top.p.id,match:'suggestion',fromLineup:top.priority,confidence:top.s};
  }
  return {...row,playerId:'',match:'review'};
 });
}
function rosterIds(plan,players){
 const names=new Map(players.map(x=>[token(x.game_name),x.id]));
 const extract=list=>Array.isArray(list)?list.map(x=>typeof x==='string'?x:(x?.id||x?.player_id||names.get(token(x?.name)))).filter(Boolean):[];
 const starters=extract(plan?.starters),reserves=extract(plan?.reserves);
 return {starters,reserves,all:[...new Set([...starters,...reserves])]};
}
async function loadSavedRoster(ctx,date,slot,players){
 const side=String(slot||'A').toLowerCase();
 const plans=await ctx.client.from('acc_ds_battle_plans').select('plan,revision').eq('alliance_id',ctx.allianceId).eq('event_friday',date).eq('team',side).maybeSingle();
 if(plans.error)throw plans.error;
 if(plans.data?.plan){const r=rosterIds(plans.data.plan,players);if(r.all.length)return {...r,source:'Piano di battaglia salvato'};}
 const drafts=await ctx.client.from('acc_ds_lineup_drafts').select('assignments').eq('alliance_id',ctx.allianceId).eq('event_friday',date).maybeSingle();
 if(drafts.error)throw drafts.error;
 const r=rosterIds(drafts.data?.assignments?.[side],players);
 return r.all.length?{...r,source:'Bozza salvata (da verificare)'}:{starters:[],reserves:[],all:[],source:''};
}
function validate(rows){const seen=new Set(),ranks=new Set();for(const r of rows){if(!r.playerId||r.match==='suggestion'||!Number.isSafeInteger(+r.score)||+r.score<0||!Number.isInteger(+r.rank)||+r.rank<1||+r.rank>100)return false;if(seen.has(r.playerId)||ranks.has(+r.rank))return false;seen.add(r.playerId);ranks.add(+r.rank)}return rows.length>0}
function friday(date){const d=new Date(date+'T12:00:00Z');return /^\d{4}-\d\d-\d\d$/.test(date)&&!Number.isNaN(+d)&&d.toISOString().slice(0,10)===date&&d.getUTCDay()===5&&date<=new Date().toISOString().slice(0,10)}
let tessPromise;
function loadTesseract(){if(root.Tesseract)return Promise.resolve(root.Tesseract);if(tessPromise)return tessPromise;tessPromise=new Promise((resolve,reject)=>{const sc=$('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';sc.crossOrigin='anonymous';sc.onload=()=>root.Tesseract?resolve(root.Tesseract):reject(new Error('Motore OCR non disponibile'));sc.onerror=()=>reject(new Error('Libreria OCR non raggiungibile'));document.head.append(sc)});return tessPromise}
// Actual Last War DS leaderboard: avatar/rank on the left, [TAG]name over numeric points on the right.
// Crop only the text column. Prevent unrelated screen elements, HQ and T1 from reaching the DS parser.
async function crop(file){const bmp=await createImageBitmap(file);const w=bmp.width,h=bmp.height;
 const x=Math.round(w*.35),y=Math.round(h*.265),cw=Math.round(w*.62),ch=Math.round(h*.635);
 const scale=2.5,c=$('canvas');c.width=Math.round(cw*scale);c.height=Math.round(ch*scale);
 const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bmp,x,y,Math.min(cw,w-x),Math.min(ch,h-y),0,0,c.width,c.height);bmp.close();return c}
const fmt=n=>Number(n||0).toLocaleString('it-IT');
function openDialog(ctx,players,records,onSaved){const overlay=$('div');overlay.className='acc-vision-overlay';const d=$('section');d.className='acc-vision-dialog acc-ds-score-dialog';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Importa risultati Desert Storm');overlay.append(d);document.body.append(overlay);
 const head=$('div');head.className='acc-ds-vision-head';head.append($('h3','Importa punteggi Desert Storm'));const close=$('button','×');close.type='button';close.className='acc-action acc-action--secondary';close.setAttribute('aria-label','Chiudi');close.onclick=()=>overlay.remove();head.append(close);d.append(head);
 const expl=$('p','Carica la classifica DS. Il lettore cerca solo posizione, nickname e punti: non legge HQ né potenze T1. Controlla gli abbinamenti prima del salvataggio.');expl.className='muted small';d.append(expl);
 const controls=$('div');controls.className='acc-ds-vision-controls';d.append(controls);const date=$('input');date.type='date';const dt=new Date();dt.setUTCDate(dt.getUTCDate()-((dt.getUTCDay()+2)%7));date.value=dt.toISOString().slice(0,10);const dateLabel=$('label','Venerdì DS');dateLabel.append(date);controls.append(dateLabel);
 const slot=$('select');slot.add(new Option('Team A · 12:00','A'));slot.add(new Option('Team B · 21:00','B'));const slotLabel=$('label','Sessione');slotLabel.append(slot);controls.append(slotLabel);
 const tagInput=$('input');tagInput.maxLength=20;tagInput.placeholder='ABC';
 const tagLabel=$('label','Sigla alleanza per OCR (obbligatoria se ci sono più alleanze)');
 tagLabel.append(tagInput);d.append(tagLabel);
 const files=$('input');files.type='file';files.multiple=true;files.accept='image/png,image/jpeg,image/webp';const fl=$('label','Screenshot della classifica');fl.append(files);d.append(fl);
 const toolbar=$('div');toolbar.className='acc-ds-score-toolbar';const run=$('button','Leggi punteggi dagli screenshot');run.type='button';run.className='acc-action acc-action--primary';toolbar.append(run);d.append(toolbar);
 const manual=$('details');manual.className='acc-ds-score-manual';manual.append($('summary','Inserisci o incolla una classifica'));const paste=$('textarea');paste.rows=4;paste.placeholder='1; PHIL; 4030767\n2; Great Iraq1; 3592738';manual.append(paste);const add=$('button','Aggiungi righe');add.type='button';add.className='acc-action acc-action--secondary';manual.append(add);d.append(manual);
 const status=$('p');status.className='acc-ds-score-status';status.setAttribute('role','status');d.append(status);
 const review=$('div');review.className='acc-ds-score-review';d.append(review);
 const preview=$('div');preview.className='acc-ds-score-preview';d.append(preview);
 const rosterNotice=$('p');rosterNotice.className='muted small';rosterNotice.setAttribute('role','status');d.append(rosterNotice);let savedRoster={all:[],starters:[],reserves:[]};
 const footer=$('div');footer.className='acc-ds-score-footer';const save=$('button','Salva punteggi verificati');save.type='button';save.className='acc-action acc-action--primary';save.disabled=true;footer.append(save);d.append(footer);let rows=[];
 const render=()=>{preview.replaceChildren();if(!rows.length){const p=$('p','Nessun risultato da mostrare. Seleziona gli screenshot e avvia la lettura.');p.className='muted small';preview.append(p);save.disabled=true;review.replaceChildren();return}
  const heading=$('div');heading.className='acc-ds-score-list-head';['Pos.','Nickname letto / membro ACC','Punti DS',''].forEach(s=>heading.append($('span',s)));preview.append(heading);
  rows.forEach((row,i)=>{const item=$('div');item.className='acc-ds-score-item'+(row.match!=='exact'?' acc-ds-score-item--review':'');
   const posWrap=$('label');posWrap.className='acc-ds-score-pos';posWrap.append($('span','Posizione'));const pos=$('input');pos.type='number';pos.min=1;pos.max=100;pos.value=row.rank??'';pos.placeholder='N°';pos.setAttribute('aria-label','Posizione '+(i+1));pos.oninput=()=>{row.rank=pos.value===''?null:Number(pos.value);updateStatus()};posWrap.append(pos);item.append(posWrap);
   const playerWrap=$('div');playerWrap.className='acc-ds-score-player';const name=$('div',row.readName);name.className='acc-ds-score-readname';name.title='Nickname letto dallo screenshot';playerWrap.append(name);const pl=$('label');pl.append($('span','Membro ACC'));const sel=$('select');sel.add(new Option('Seleziona il giocatore…',''));const sorted=[...players].sort((a,b)=>Number(savedRoster.all.includes(b.id))-Number(savedRoster.all.includes(a.id))||(a.game_name||'').localeCompare(b.game_name||''));sorted.forEach(p=>sel.add(new Option((savedRoster.all.includes(p.id)?'★ ':'')+p.game_name,p.id)));sel.value=row.playerId||'';sel.onchange=()=>{row.playerId=sel.value;row.match=sel.value?'confirmed':'review';item.classList.toggle('acc-ds-score-item--review',!sel.value);updateStatus()};pl.append(sel);playerWrap.append(pl);if(row.match==='suggestion'){const tag=$('small',row.fromLineup?'Probabile convocato: conferma il nickname':'Abbinamento suggerito: verifica il nome');tag.className='acc-ds-score-hint';playerWrap.append(tag)}item.append(playerWrap);
   const scoreWrap=$('label');scoreWrap.className='acc-ds-score-points';scoreWrap.append($('span','Punti DS'));const sc=$('input');sc.type='number';sc.min='0';sc.step='1';sc.value=row.score;sc.setAttribute('aria-label','Punti DS '+row.readName);sc.oninput=()=>{row.score=sc.value===''?NaN:Number(sc.value);updateStatus()};scoreWrap.append(sc);item.append(scoreWrap);
   const del=$('button','×');del.type='button';del.className='acc-ds-score-remove';del.setAttribute('aria-label','Elimina '+row.readName);del.onclick=()=>{rows.splice(i,1);render()};item.append(del);preview.append(item)});
  updateStatus();};
 function updateStatus(){
  review.replaceChildren();
  if(!rows.length){status.textContent='';save.disabled=true;return}
  const unmatched=rows.filter(x=>!x.playerId).length,suggestions=rows.filter(x=>x.match==='suggestion');
  const invalidRanks=rows.filter(x=>!Number.isInteger(+x.rank)||+x.rank<1||+x.rank>100).length;
  const invalidScores=rows.filter(x=>!Number.isSafeInteger(+x.score)||+x.score<0).length;
  const ids=rows.map(x=>x.playerId).filter(Boolean),ranks=rows.map(x=>+x.rank).filter(x=>Number.isInteger(x));
  const duplicatePlayers=ids.length-new Set(ids).size,duplicateRanks=ranks.length-new Set(ranks).size;
  const blockers=[];
  if(unmatched)blockers.push(`${unmatched} nomi senza membro ACC`);
  if(suggestions.length)blockers.push(`${suggestions.length} abbinamenti da confermare`);
  if(invalidRanks)blockers.push(`${invalidRanks} posizioni non valide`);
  if(duplicateRanks)blockers.push(`${duplicateRanks} posizioni duplicate`);
  if(invalidScores)blockers.push(`${invalidScores} punteggi non validi`);
  if(duplicatePlayers)blockers.push(`${duplicatePlayers} giocatori duplicati`);
  status.textContent=`${rows.length} risultati letti. ${blockers.length?'Salvataggio bloccato: '+blockers.join(' · ')+'.':'Tutti i risultati sono verificati e pronti per il salvataggio.'}`;
  if(suggestions.length){
   const heading=$('strong',`Verifica ${suggestions.length} abbinamenti suggeriti`);review.append(heading);
   const help=$('p','Controlla i nomi letti e i membri ACC proposti. Puoi cambiare il membro nella scheda del risultato, oppure confermare insieme quelli corretti.');review.append(help);
   const list=$('ul');
   for(const r of suggestions){const player=players.find(p=>p.id===r.playerId);list.append($('li',`${r.readName} → ${player?.game_name||'Nessun giocatore'}`))}
   review.append(list);
   const confirmMatches=$('button',`Conferma ${suggestions.length} abbinamenti verificati`);confirmMatches.type='button';confirmMatches.className='acc-action acc-action--secondary';confirmMatches.disabled=suggestions.some(r=>!r.playerId)||Boolean(duplicatePlayers);
   confirmMatches.onclick=()=>{for(const r of rows)if(r.match==='suggestion')r.match='confirmed';render()};
   review.append(confirmMatches);
  }
  // Do not silently disable the CTA: a tap must explain which validation is blocking saving.
  save.disabled=false;
  save.textContent=blockers.length?'Controlla e salva punteggi':'Salva punteggi verificati';
 }
 function addRows(parsed){let added=0;for(const r of matchPlayers(parsed,players,savedRoster.all)){ const key=token(r.readName);const dup=rows.findIndex(x=>(r.playerId&&x.playerId===r.playerId)||token(x.readName)===key);
  if(dup>=0){if(rows[dup].score===r.score)continue;rows[dup]={...r,rank:rows[dup].rank??r.rank,playerId:'',match:'review'};}else{rows.push(r);added++}}
  // If multiple screenshots are sequential portions of the same list, propose consecutive ranks.
  // Never overwrite ranks extracted explicitly or silently deduce actual attendance.
  let next=1;for(const row of rows){if(Number.isInteger(row.rank)){next=row.rank+1;continue}while(rows.some(r=>r.rank===next))next++;row.rank=next++}
  rows.sort((a,b)=>(a.rank??999)-(b.rank??999));render();return added}
 async function refreshRoster(){rosterNotice.textContent='Cerco la formazione salvata…';savedRoster={all:[],starters:[],reserves:[]};try{savedRoster=await loadSavedRoster(ctx,date.value,slot.value,players);rosterNotice.textContent=savedRoster.all.length?`${savedRoster.source}: ${savedRoster.starters.length} titolari e ${savedRoster.reserves.length} riserve. I convocati sono suggeriti per primi, ma i nomi incerti richiedono conferma.`:'Nessuna formazione salvata per questa sessione. Controlla i nomi manualmente.';if(rows.length){rows=matchPlayers(rows.map(r=>({...r,readName:r.readName})),players,savedRoster.all).map((r,i)=>rows[i].match==='confirmed'?{...r,playerId:rows[i].playerId,match:'confirmed'}:r);render()}}catch(e){rosterNotice.textContent='Formazione non disponibile: '+(e.message||e)}}
 date.addEventListener('change',refreshRoster);slot.addEventListener('change',refreshRoster);refreshRoster();
 add.onclick=()=>{const parsed=parsePaste(paste.value);if(!parsed.length){status.textContent='Formato: posizione; nickname; punti (una riga per giocatore).';return}addRows(parsed);paste.value=''};
 run.onclick=async()=>{const images=[...files.files];if(!images.length){status.textContent='Seleziona almeno uno screenshot.';return}run.disabled=true;let worker=null;try{status.textContent='Avvio OCR dedicato ai risultati DS…';const engine=await loadTesseract();worker=await engine.createWorker('eng');await worker.setParameters({tessedit_pageseg_mode: '6',preserve_interword_spaces:'1'});let found=[];
  for(let i=0;i<images.length;i++){status.textContent=`Lettura classifica ${i+1} di ${images.length}…`;const canvas=await crop(images[i]);const result=await worker.recognize(canvas);const parsed=parseText(result.data.text);found.push(...parsed)}
  const tags=[...new Set(found.map(r=>r.tag))],wanted=normalizeTag(tagInput.value);
  if(!wanted&&tags.length>1){
   status.textContent='Più sigle rilevate ('+tags.join(', ')+'). Inserisci la tua sigla e ripeti la lettura.';
   tagInput.focus();return;
  }
  if(wanted)found=found.filter(r=>r.tag===wanted);
  if(found.length){tagInput.value=found[0].tag;addRows(found)}
  if(!found.length)status.textContent='Non ho individuato righe DS affidabili. Controlla gli screenshot o usa l’inserimento manuale.';
 }catch(e){status.textContent='OCR non riuscito: '+String(e.message||e)}finally{try{await worker?.terminate()}catch(_){}run.disabled=false}};
 let saving=false;
 const showSaveMessage=(message)=>{status.textContent=message;try{status.scrollIntoView({behavior:'smooth',block:'nearest'})}catch(_){}};
 save.onclick=async()=>{
  if(saving)return;
  if(!friday(date.value)){showSaveMessage('Impossibile salvare: scegli un venerdì DS valido, non futuro.');return}
  if(!validate(rows)){
   updateStatus();
   showSaveMessage('Impossibile salvare. '+status.textContent+' Controlla gli elementi indicati sopra.');
   return;
  }
  saving=true;save.disabled=true;save.textContent='Salvataggio in corso…';
  try{
   const current=await ctx.client.from('acc_leaderboard_scores').select('player_id,score,leaderboard_rank').eq('alliance_id',ctx.allianceId).eq('event_type','ds').eq('event_date',date.value).eq('slot',slot.value);
   if(current.error)throw new Error('Lettura punteggi esistenti: '+current.error.message);
   if(current.data?.length&&!confirm(`Ci sono già ${current.data.length} punteggi per questa sessione. Aggiornare i giocatori selezionati?`)){
    showSaveMessage('Aggiornamento annullato: i dati OCR sono ancora disponibili.');return;
   }
   // A saved plan is already a valid DS session for score import. Do not gate
   // score saving on creating a second manual battle-history record.
   const payload=rows.map(r=>({alliance_id:ctx.allianceId,event_type:'ds',event_date:date.value,slot:slot.value,player_id:r.playerId,score:Number(r.score),leaderboard_rank:Number(r.rank),source:'screenshot_verified'}));
   const {error}=await ctx.client.from('acc_leaderboard_scores').upsert(payload,{onConflict:'alliance_id,event_type,event_date,slot,player_id'});
   if(error)throw new Error('Scrittura punteggi: '+error.message);
   // Confirm the data really reached the database before showing success.
   const verification=await ctx.client.from('acc_leaderboard_scores').select('player_id,score,leaderboard_rank').eq('alliance_id',ctx.allianceId).eq('event_type','ds').eq('event_date',date.value).eq('slot',slot.value);
   if(verification.error)throw new Error('Verifica del salvataggio: '+verification.error.message);
   const saved=new Map((verification.data||[]).map(x=>[x.player_id,x]));
   const missing=payload.filter(x=>{const y=saved.get(x.player_id);return !y||Number(y.score)!==x.score||Number(y.leaderboard_rank)!==x.leaderboard_rank});
   if(missing.length)throw new Error(`Verifica incompleta: ${missing.length} risultati non corrispondono ai dati salvati.`);
   showSaveMessage(`Salvati e verificati ${payload.length} punteggi DS.`);
   try{await onSaved()}catch(refreshError){console.warn('ACC DS score refresh failed after save',refreshError)}
   overlay.remove();
  }catch(e){
   showSaveMessage('Salvataggio non completato: '+String(e?.message||e)+'. I risultati letti sono ancora disponibili in questa schermata.');
  }finally{saving=false;save.disabled=false;save.textContent=validate(rows)?'Salva punteggi verificati':'Controlla e salva punteggi';}
 };
 render();}
function mount(section,ctx,players,records,onSaved){if(!section||!ctx||!['R4','R5'].includes(ctx.rank))return;const btn=$('button','Importa punteggi da screenshot · OCR');btn.type='button';btn.className='acc-action acc-action--secondary acc-ds-score-import';btn.onclick=()=>openDialog(ctx,players,records,onSaved);section.append(btn)}
const api={parseText,parsePaste,matchPlayers,rosterIds,loadSavedRoster,validate,mount};root.ACCDSScoresVision=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
