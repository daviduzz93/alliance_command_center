/* ACC Vision Import v6.74 TEST. Officer-reviewed growth updates; images remain on-device.
   Geometric OCR parsing specific to Last War's alliance member-list screen.
   All suggestions require officer review. Never treat total power as T1. */
(function(global){'use strict';
  const norm=s=>String(s||'').normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
  // Unicode-aware comparison only. Never replace a player's stored display name.
  // NFKC expands full-width and mathematical decorative letters; NFKD removes accents.
  // A small mapping handles Unicode small-cap glyphs often used in Last War names.
  const smallCaps={'ᴀ':'a','ʙ':'b','ᴄ':'c','ᴅ':'d','ᴇ':'e','ꜰ':'f','ɢ':'g','ʜ':'h','ɪ':'i','ᴊ':'j','ᴋ':'k','ʟ':'l','ᴍ':'m','ɴ':'n','ᴏ':'o','ᴘ':'p','ʀ':'r','ꜱ':'s','ᴛ':'t','ᴜ':'u','ᴠ':'v','ᴡ':'w','ʏ':'y','ᴢ':'z','ı':'i','ł':'l','ø':'o','đ':'d','þ':'th','æ':'ae','œ':'oe','ß':'ss'};
  function compareKey(s){return [...norm(s).normalize('NFKD').replace(/\p{M}/gu,'')].map(ch=>smallCaps[ch]||ch).join('').replace(/[^\p{L}\p{N}]/gu,'')}
  const simple=compareKey;
  function similarity(a,b){a=[...simple(a)];b=[...simple(b)];if(!a.length||!b.length)return 0;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next}return Math.max(0,Math.round(100*(1-prev[b.length]/Math.max(a.length,b.length))))}
  function tokensFromPaddle(items){return (items||[]).map(item=>{const pts=(item.poly||item.box||[]).map(p=>Array.isArray(p)?p:[p.x,p.y]);const xs=pts.map(x=>Number(x[0])),ys=pts.map(x=>Number(x[1]));if(!xs.length||![...xs,...ys].every(Number.isFinite))return null;return {text:String(item.text||'').trim(),x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}).filter(t=>t&&t.text&&t.h>0)}
  function groupLines(tokens){const rows=[];for(const t of [...tokens].sort((a,b)=>a.y+a.h/2-b.y-b.h/2||a.x-b.x)){const cy=t.y+t.h/2;let closest=null,distance=Infinity;for(const r of rows){const dy=Math.abs(r.cy-cy),tol=Math.max(7,Math.min(r.height,t.h)*0.67);if(dy<tol&&dy<distance){distance=dy;closest=r}}if(!closest){closest={parts:[],cy,height:t.h};rows.push(closest)}closest.parts.push(t);closest.cy=closest.parts.reduce((s,p)=>s+p.y+p.h/2,0)/closest.parts.length;closest.height=Math.max(...closest.parts.map(p=>p.h))}return rows.map(r=>({y:r.cy,x:Math.min(...r.parts.map(p=>p.x)),text:r.parts.sort((a,b)=>a.x-b.x).map(p=>p.text).join(' '),parts:r.parts})).sort((a,b)=>a.y-b.y)}
  function extractPower(s){let match=String(s).replace(/\s+/g,' ').match(/(?:potenza|power|puissance)\s*[:：]?\s*([\d]{1,4}(?:[.,][\d]{1,3})?)\s*[Mm](?!\w)/i);if(!match)return null;const n=Number(match[1].replace(',','.'));return n>0&&n<100000?n:null}
  const ignore=/\b(?:potenza|power|puissance|online|gestione|manage|liv\.|lv\.|lista dei membri|cerca membri|recruiter|musa|maggiordomo|signore della guerra|hai un regali|ultimo accesso|member list)\b/i;
  function cleanNickname(text){return String(text).replace(/^[♀♂⚥\s]+/u,'').replace(/\s*[♀♂⚥]\s*$/u,'').trim().replace(/^[-–•]+/,'').trim()}
  function parseGeometry(tokens,opts={}){const width=Number(opts.width)||688,height=Number(opts.height)||1536;const lines=groupLines(tokens),search=lines.find(l=>/cerca\s+membri|search\s+members/i.test(l.text));const cutoff=search?search.y+25:height*.43;const result=[];let section=null;for(let i=0;i<lines.length;i++){
    const line=lines[i];if(line.y<cutoff)continue;
    const rank=line.text.match(/^R([1-5])\b/i);if(rank&&line.x<width*.28){section='R'+rank[1];continue}
    const power=extractPower(line.text);if(power===null)continue;
    const candidates=lines.filter(l=>l.y<line.y&&line.y-l.y<Math.max(80,height*.085)&&l.y>=cutoff).map(l=>({...l,text:l.parts.filter(p=>p.x>width*.14&&p.x<width*.72).map(p=>p.text).join(' ').trim()})).filter(l=>l.text&&!ignore.test(l.text)&&!/^(R[1-5]|\d+\/\d+)$/.test(l.text));
    const previous=candidates.at(-1);if(!previous){result.push({nickname:'',powerTotalM:power,rank:section,level:null,status:'review',reason:'Nickname missing',sourceY:line.y});continue}
    const nickname=cleanNickname(previous.text);const level=(line.text.match(/(?:Lv|Liv)[.: ]*([2-9]\d)/i)||[])[1];
    result.push({nickname,powerTotalM:power,rank:section,level:level?Number(level):null,status:nickname.length>1&&nickname.length<=80?'extracted':'review',reason:nickname.length>80?'Nickname too long':null,sourceY:line.y});
  }return result}

  function parseLeaderProfile(tokens,opts={}){
    const lines=groupLines(tokens), text=lines.map(l=>l.text).join(' ');
    if(!/profilo\s+del\s+giocatore|player\s+profile/i.test(text))return null;
    const line=lines.find(l=>/(?:Lv\.?|Liv\.?|Level)\s*\d{1,2}\s*\[[^\]]+\]/i.test(l.text));
    if(!line)return {nickname:'',rank:'R5',level:null,powerTotalM:null,status:'review',reason:'Leader profile unreadable'};
    const match=line.text.match(/(?:Lv\.?|Liv\.?|Level)\s*(\d{1,2})\s*\[[^\]]+\]\s*(.+)/i);
    const nickname=cleanNickname((match?.[2]||'').replace(/[♀♂⚥]+$/gu,'').trim());
    // Only use power next to the first stat badge, never the secondary badge (e.g. 8.8M).
    const firstPower=lines.filter(l=>l.y>(Number(opts.height)||1536)*.18&&l.y<(Number(opts.height)||1536)*.38)
      .flatMap(l=>[...l.text.matchAll(/(\d{1,4}(?:[.,]\d{1,3})?)\s*M\b/ig)].map(x=>({value:Number(x[1].replace(',','.')),x:l.x})))
      .find(x=>x.value>0);
    return {nickname,rank:'R5',level:match?Number(match[1]):null,powerTotalM:firstPower?.value??null,
      status:nickname&&firstPower?'extracted':'review',reason:!nickname?'Leader name unreadable':!firstPower?'Leader power unreadable':null,leaderProfile:true};
  }
  function reconcile(screens,roster=[],aliases=[]){
    // Prioritize exact current names, then unique normalized names and verified aliases.
    // Ambiguous matches and edit-distance guesses are ALWAYS reviewed, not saved implicitly.
    const index=(entries,key)=>{const result=new Map();for(const e of entries){const k=key(e);if(!k)continue;if(!result.has(k))result.set(k,[]);result.get(k).push(e)}return result};
    const currentExact=index(roster,m=>norm(m.game_name));
    const currentNormalized=index(roster,m=>compareKey(m.game_name));
    const byId=new Map(roster.map(m=>[m.id,m]));
    const aliasEntries=aliases.filter(a=>byId.has(a.id));
    const aliasesExact=index(aliasEntries,a=>norm(a.nickname));
    const aliasesNormalized=index(aliasEntries,a=>compareKey(a.nickname));
    const uniqueIds=entries=>[...new Set(entries.map(e=>e.id))];
    const all=[];
    for(let i=0;i<screens.length;i++)for(const raw of screens[i]){
      const p={...raw,sourceImage:i+1};
      if(!p.nickname||!Number.isFinite(p.powerTotalM)||p.powerTotalM<=0){p.status='review';p.reason='Missing or invalid data';all.push(p);continue}
      const exact=currentExact.get(norm(p.nickname))||[];
      const normalized=currentNormalized.get(compareKey(p.nickname))||[];
      const exactAlias=aliasesExact.get(norm(p.nickname))||[];
      const normalizedAlias=aliasesNormalized.get(compareKey(p.nickname))||[];
      const matches=uniqueIds([...exact,...normalized,...exactAlias,...normalizedAlias]);
      if(matches.length===1){
        const member=byId.get(matches[0]);p.rosterId=member.id;p.matchName=member.game_name;
        p.matchMethod=exact.length?'exact':normalized.length?'unicode':exactAlias.length?'verified-alias':'unicode-alias';
        p.status='matched';
      }else{
        p.status='review';
        p.reason=matches.length>1?'Ambiguous Unicode names or aliases':'Associazione da confermare';
        p.suggested=roster.map(m=>({id:m.id,name:m.game_name,score:similarity(p.nickname,m.game_name)})).sort((a,b)=>b.score-a.score).filter(x=>x.score>=70).slice(0,3);
      }
      all.push(p);
    }
    const keep=new Map(),conflicts=[];
    for(const p of all){
      if(!p.nickname){conflicts.push(p);continue}
      const key=p.rosterId||compareKey(p.nickname)||norm(p.nickname);
      if(!keep.has(key)){keep.set(key,p);continue}
      const old=keep.get(key);
      if(old.powerTotalM!==p.powerTotalM||(old.rank&&p.rank&&old.rank!==p.rank)||(old.level&&p.level&&old.level!==p.level)){
        old.status='review';old.reason='Conflicting screenshots';old.conflicts=[...(old.conflicts||[]),p];conflicts.push(p);
      }else old.screens=[...(old.screens||[old.sourceImage]),p.sourceImage];
    }
    return {records:[...keep.values()],conflicts,totalObservations:all.length,duplicateCount:all.length-keep.size-conflicts.filter(x=>!x.nickname).length};
  }
  const core={tokensFromPaddle,groupLines,extractPower,parseGeometry,parseLeaderProfile,reconcile,similarity,compareKey};
  global.ACCVisionCore=core;
  if(typeof document==='undefined')return;
  let model=null;let tessReady=null;const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function loadModel(){if(model)return model;const sdk=await import('https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm');if(typeof sdk.PaddleOCR?.create!=='function')throw Error('PaddleOCR unavailable');model=await sdk.PaddleOCR.create({lang:'en',ocrVersion:'PP-OCRv6',ortOptions:{backend:'wasm'}});return model}
  async function loadTesseract(){
    if(global.Tesseract)return global.Tesseract;
    if(!tessReady){tessReady=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      script.crossOrigin='anonymous';
      script.onload=()=>global.Tesseract?resolve(global.Tesseract):reject(new Error('Tesseract global unavailable'));
      script.onerror=()=>reject(new Error('Tesseract script blocked or offline'));
      document.head.append(script);
    }).catch(err=>{tessReady=null;throw err});}
    return tessReady;
  }
  function tokensFromTesseract(data){
    let words=Array.isArray(data?.words)?data.words:[];
    if(!words.length&&Array.isArray(data?.blocks)){
      words=data.blocks.flatMap(b=>(b.paragraphs||[]).flatMap(p=>(p.lines||[]).flatMap(l=>l.words||[])));
    }
    return words.filter(w=>w.text?.trim()&&w.bbox).map(w=>({text:String(w.text).trim(),x:w.bbox.x0,y:w.bbox.y0,w:Math.max(1,w.bbox.x1-w.bbox.x0),h:Math.max(1,w.bbox.y1-w.bbox.y0)}));
  }
  const messages={it:['Importazione screenshot · TEST','Rivedi potenza totale, HQ e nickname. Le rinomine richiedono una spunta dedicata; la T1 non verrà alterata.','Seleziona screenshot','Analizza immagini','Chiudi','Rivedi ogni nome e potenza prima di confermare.'],en:['Screenshot import · TEST','Review before saving: only total power and HQ are updated. T1 power stays unchanged.','Select screenshots','Analyze images','Close','Review every name and power value.'],fr:['Import de captures · TEST','Validez avant de sauvegarder : seuls la puissance totale et le QG sont modifiés. La T1 est conservée.','Choisir les captures','Analyser','Fermer','Vérifiez chaque pseudo et puissance.']};
  function lang(){return (document.documentElement.lang||'it').slice(0,2)}
  function open(){
    const button=$('roster-vision');if(!button||button.classList.contains('hidden'))return;
    const words=messages[lang()]||messages.en;
    const overlay=document.createElement('div');overlay.className='acc-vision-overlay';
    overlay.innerHTML=`<section class="acc-vision-dialog" role="dialog" aria-modal="true" aria-label="${esc(words[0])}">
      <header><h3>Importa screenshot</h3><button type="button" data-close aria-label="Chiudi">✕</button></header>
      <div class="acc-vision-upload"><label>Screenshot di Last War<input type="file" id="acc-vision-files" multiple accept="image/png,image/jpeg,image/webp"></label>
      <p><button type="button" id="acc-vision-run" class="primary">Analizza immagini</button></p></div>
      <details class="acc-vision-advanced"><summary>Opzioni avanzate</summary>
        <label>Profilo R5 (facoltativo negli aggiornamenti parziali)<input type="file" id="acc-vision-r5" accept="image/png,image/jpeg,image/webp"></label>
        <label class="acc-vision-inline"><input type="checkbox" id="acc-vision-complete"> Censimento completo (include verifica degli assenti)</label>
        <label>Numero membri nel gioco<input type="number" id="acc-vision-expected" min="1" max="100" placeholder="Es. 98" style="width:90px"></label>
      </details>
      <p id="acc-vision-status" role="status" aria-live="polite"></p><div id="acc-vision-results"></div>
    </section>`;
    document.body.append(overlay);overlay.querySelector('[data-close]').onclick=()=>overlay.remove();
    overlay.onclick=e=>{if(e.target===overlay)overlay.remove()};
    overlay.querySelector('#acc-vision-run').onclick=()=>analyze(overlay);
  }
  async function analyze(overlay){
    const status=overlay.querySelector('#acc-vision-status'),out=overlay.querySelector('#acc-vision-results');
    const files=[...overlay.querySelector('#acc-vision-files').files];
    const leaderFile=overlay.querySelector('#acc-vision-r5').files[0]||null;
    const fullRoster=overlay.querySelector('#acc-vision-complete').checked;
    const expectedRaw=overlay.querySelector('#acc-vision-expected').value.trim();
    const expectedTotal=expectedRaw?Number(expectedRaw):NaN;
    if(fullRoster&&(!leaderFile||!Number.isInteger(expectedTotal)||expectedTotal<1||expectedTotal>100)){status.textContent='Lista completa: serve il profilo R5 e il numero ATTUALE di membri indicato nel gioco (es. 98, anche se ACC ne registra 100).';return}
    if(!files.length){status.textContent='Seleziona le immagini / Select images.';return}
    if(files.length>25||[...files,...(leaderFile?[leaderFile]:[])].some(f=>f.size>12*1024*1024)){status.textContent='Max 25 images / 12 MB each.';return}
    out.replaceChildren();const button=overlay.querySelector('#acc-vision-run');button.disabled=true;
    try{
      let engine=null,mode='paddle';let fallbackReason='';
      status.textContent='Caricamento PaddleOCR…';
      try{engine=await loadModel();}catch(err){
        console.warn('ACC Vision: PaddleOCR initialization failed; trying Tesseract',err);
        fallbackReason=String(err?.message||err).slice(0,180);mode='tesseract';
        status.textContent='PaddleOCR non disponibile: caricamento OCR alternativo…';
        engine=await loadTesseract();
      }
      const screens=[];
      let tessWorker=null;
      async function readWithTess(f){
        if(mode!=='tesseract'){mode='tesseract';engine=await loadTesseract()}
        if(!tessWorker)tessWorker=await engine.createWorker('eng');
        const res=await tessWorker.recognize(f);
        return tokensFromTesseract(res.data);
      }
      try {for(let i=0;i<files.length;i++){
        status.textContent=`Lettura ${i+1}/${files.length} · ${mode==='paddle'?'PaddleOCR':'Tesseract'}…`;
        const f=files[i];const bitmap=await createImageBitmap(f);const width=bitmap.width,height=bitmap.height;bitmap.close?.();
        let tokens=[];
        if(mode==='paddle'){
          try {const res=await engine.predict(f);tokens=core.tokensFromPaddle(res?.[0]?.items||res?.items||[])}
          catch(err){console.warn('ACC Vision PaddleOCR inference failed; retry with Tesseract',err);
            fallbackReason=String(err?.message||err).slice(0,180);
            status.textContent='PaddleOCR non ha completato la lettura. Riprovo con Tesseract…';
            mode='tesseract';engine=await loadTesseract();
            // Retry all screenshots with a single fallback engine for consistent results.
            screens.length=0;i=-1;continue;
          }
        }else{tokens=await readWithTess(f);}
        const parsed=core.parseGeometry(tokens,{width,height});screens.push(parsed);
      }} finally {try{await tessWorker?.terminate()}catch(e){console.warn('Tesseract cleanup',e)}tessWorker=null}
      if(leaderFile){
        status.textContent='Lettura separata del profilo R5…';
        const bitmap=await createImageBitmap(leaderFile),dims={width:bitmap.width,height:bitmap.height};bitmap.close?.();
        let leaderTokens=[];
        if(mode==='paddle'){
          try{const r=await engine.predict(leaderFile);leaderTokens=core.tokensFromPaddle(r?.[0]?.items||r?.items||[])}
          catch(e){console.warn('R5 profile Paddle failed; using Tesseract',e);leaderTokens=await readWithTess(leaderFile)}
        }else leaderTokens=await readWithTess(leaderFile);
        const profile=core.parseLeaderProfile(leaderTokens,dims);
        screens.push(profile?[profile]:[{nickname:'',rank:'R5',level:null,powerTotalM:null,status:'review',reason:'Invalid R5 profile',leaderProfile:true}]);
      }
      const roster=(global.ACCRoster?.getVisionSnapshot?.()||{});
      const merged=core.reconcile(screens,roster.members||[],roster.aliases||[]);
      status.textContent=`${merged.records.length} giocatori letti · ${merged.records.filter(p=>p.status==='matched').length} abbinati · ${merged.records.filter(p=>p.status!=='matched').length} da verificare`;
      if(fallbackReason)console.info('ACC Vision: OCR alternativo attivo',fallbackReason);
      const snapshot=global.ACCRoster?.getVisionSnapshot?.()||{};
      const members=snapshot.members||[];
      const targetSet=new Set(members.map(x=>x.id));
      const controls=[];
      const capacity=document.createElement('p');capacity.className='acc-vision-capacity';
      capacity.textContent=`ACC: ${members.length}/100 membri attivi${members.length>=100?' · Lista piena: puoi aggiornare gli esistenti, ma non aggiungerne altri.':''}`;
      out.append(capacity);
      const wrap=document.createElement('div');wrap.className='acc-vision-table-wrap';
      const table=document.createElement('table');table.className='acc-vision-table';
      table.innerHTML='<thead><tr><th>✓</th><th>Nickname</th><th>Giocatore ACC</th><th>Potenza (M)</th><th>HQ</th><th>Rango</th></tr></thead>';
      const tbody=document.createElement('tbody');
      
      for(const p of merged.records){
        const tr=document.createElement('tr');if(p.status!=='matched')tr.className='acc-vision-review';else tr.className='acc-vision-ok';
        const select=document.createElement('select');select.setAttribute('aria-label','ACC member for '+p.nickname);select.append(new Option('— Escludi / Rivedi —',''));
        if(p.rank!=='R5')select.append(new Option(members.length>=100?'＋ Nuovo (posti esauriti)':'＋ Nuovo membro','__new__')); 
        for(const m of members.slice().sort((a,b)=>a.game_name.localeCompare(b.game_name)))select.append(new Option(m.game_name,m.id));
        if(p.rosterId&&targetSet.has(p.rosterId))select.value=p.rosterId;
        const check=document.createElement('input');check.type='checkbox';check.setAttribute('aria-label','Include '+p.nickname);check.checked=p.status==='matched'&&!p.conflicts?.length;
        // At capacity never preselect an addition: R4 must resolve it against an existing player.
        if(members.length<100&&p.status==='review'&&!p.rosterId&&p.rank!=='R5'&&p.nickname&&p.powerTotalM&&!(p.suggested||[]).some(x=>x.score>=85))select.value='__new__';
        const power=document.createElement('input');power.type='text';power.inputMode='decimal';power.value=Number.isFinite(p.powerTotalM)?String(p.powerTotalM):'';power.setAttribute('aria-label','Total power '+p.nickname);
        const hq=document.createElement('input');hq.type='number';hq.min='1';hq.max='99';hq.step='1';hq.placeholder='—';hq.value=p.level??'';hq.setAttribute('aria-label','HQ level '+p.nickname);
        const rank=document.createElement('span');rank.className='acc-vision-warning';
        const rankStatus=()=>{const m=members.find(x=>x.id===select.value);rank.textContent=p.rank?(m&&m.rank!==p.rank?`⚠ ${p.rank} ≠ ${m.rank}`:p.rank):'not read'};
        rankStatus();select.addEventListener('change',()=>{check.checked=false;rankStatus();rename.checked=false;refreshRename()});
        const rename=document.createElement('input');rename.type='checkbox';rename.setAttribute('aria-label','Aggiorna nome ACC per '+p.nickname);rename.checked=false;
        const renameBox=document.createElement('label');renameBox.className='acc-vision-rename';renameBox.append(rename,document.createTextNode(' Usa il nome letto'));
        const refreshRename=()=>{const member=members.find(x=>x.id===select.value);rename.disabled=!member||member.game_name===name.value.trim();if(rename.disabled)rename.checked=false;renameBox.title=member?'Da '+member.game_name+' a '+name.value.trim():'Seleziona prima un membro esistente';};
        const add=(child)=>{const td=document.createElement('td');td.append(child);tr.append(td)};
        add(check);const nameBox=document.createElement('div');const name=document.createElement('input');name.type='text';name.maxLength=64;name.value=p.nickname;name.placeholder='Nickname letto';name.setAttribute('aria-label','Nickname corretto');nameBox.append(name);const source=document.createElement('small');source.textContent=p.status!=='matched'?(p.suggested?.length?'Possibile: '+p.suggested.map(x=>x.name).join(', '):'Da associare'):'';if(source.textContent)nameBox.append(source);nameBox.append(renameBox);add(nameBox);add(select);add(power);add(hq);add(rank);name.addEventListener('input',refreshRename);refreshRename();
        tbody.append(tr);controls.push({p,check,select,power,hq,rank,name,rename});
      }
      table.append(tbody);wrap.append(table);out.append(wrap);
      if(!merged.records.length){const note=document.createElement('p');note.className='muted';note.textContent='Nessuna riga completa riconosciuta. Prova screenshot nitidi. Nessun dato verrà inventato.';out.append(note);}
      if(members.length===0){const note=document.createElement('p');note.className='acc-vision-warning';note.textContent='La lista ACC è vuota: controlla manualmente tutti i nuovi membri. L’R5 deve essere creato con la gestione leadership ordinaria.';out.append(note);}
      
      const action=document.createElement('div');action.className='acc-vision-actions';
      const preview=document.createElement('button');preview.className='secondary';preview.textContent='Verifica modifiche';
      const commit=document.createElement('button');commit.className='primary';commit.textContent='Conferma e salva';commit.disabled=true;
      const summary=document.createElement('p');summary.setAttribute('role','status');summary.className='acc-vision-summary';
      const selectMatched=document.createElement('button');selectMatched.className='secondary';selectMatched.type='button';selectMatched.textContent='Solo abbinati';
      selectMatched.onclick=()=>{for(const c of controls)c.check.checked=!!c.select.value&&c.select.value!=='__new__'&&!c.p.conflicts?.length;disableCommit();};
      action.append(selectMatched,preview,commit);out.append(action,summary);
      let prepared=null;let preparedFingerprint='';
      const archivesPanel=document.createElement('div');archivesPanel.className='acc-vision-archives';out.append(archivesPanel);
      const archiveControls=[];
      if(fullRoster){
        const title=document.createElement('h4');title.textContent='Membri assenti';archivesPanel.append(title);
        
        const archiveList=document.createElement('div');archivesPanel.append(archiveList);
        const refreshArchives=()=>{
          archiveList.replaceChildren();archiveControls.length=0;
          const retained=new Set(controls.filter(c=>c.check.checked&&c.select.value&&c.select.value!=='__new__').map(c=>c.select.value));
          for(const m of members.filter(m=>!retained.has(m.id))){
            const label=document.createElement('label');label.style.display='block';const ck=document.createElement('input');ck.type='checkbox';
            // Never preselect archiving. Protect R5, own account and R4 against accidental removal.
            ck.disabled=m.rank==='R5'||(snapshot.rank==='R4'&&m.rank==='R4')||m.acc_user_id===snapshot.userId;
            label.append(ck,document.createTextNode(' Archivia '+m.game_name+' ('+m.rank+')'));
            archiveList.append(label);archiveControls.push({id:m.id,check:ck,name:m.game_name});
            ck.addEventListener('change',disableCommit);
          }
          if(!archiveControls.length)archiveList.textContent='Nessun membro assente nel confronto.';
        };
        for(const c of controls)for(const el of [c.check,c.select])el.addEventListener('change',refreshArchives);
        refreshArchives();
      }
      function fingerprint(){return controls.map(c=>[c.check.checked,c.select.value,c.power.value,c.hq.value,c.name.value,c.rename.checked].join('|')).join('~')+'|'+archiveControls.map(c=>[c.id,c.check.checked].join(':')).join('|')}
      function disableCommit(){prepared=null;preparedFingerprint='';commit.disabled=true;summary.textContent='Modifiche da verificare prima di salvare.'}
      for(const c of controls)for(const el of [c.check,c.select,c.power,c.hq,c.name,c.rename])el.addEventListener('change',disableCommit);
      preview.onclick=()=>{
        try{
          if(!snapshot.canWrite)throw Error('Solo R4/R5 possono importare dati.');
          const updates=[],additions=[],delta=[],seen=new Set(),names=new Set(),retained=new Set();
          let leaderSeen=false;const rankCounts={R1:0,R2:0,R3:0,R4:0,R5:0};
          for(const c of controls.filter(x=>x.check.checked)){
            const corrected=c.name.value.trim();if(!corrected||[...corrected].length>64)throw Error('Correggi il nickname mancante o illeggibile.');
            const data={},powerText=c.power.value.trim().replace(',','.');
            if(!/^\d{1,6}(?:\.\d{1,6})?$/.test(powerText))throw Error('Potenza non valida: '+c.p.nickname);
            const mval=Number(powerText),scaled=Math.round(mval*1e6);
            if(!Number.isSafeInteger(scaled)||scaled<=0||scaled>999999999999)throw Error('Potenza fuori limite: '+c.p.nickname);
            const hqText=c.hq.value.trim();
            let hq=null;if(hqText){hq=Number(hqText);if(!Number.isInteger(hq)||hq<1||hq>99)throw Error('HQ non valido: '+c.p.nickname)}
            const member=members.find(x=>x.id===c.select.value);
            if(c.p.rank==='R5'){if(!c.p.leaderProfile||!member||member.rank!=='R5')throw Error('R5: occorre il profilo separato e l’abbinamento con il leader ACC.');leaderSeen=true}
            if(c.select.value==='__new__'){
              if(!['R1','R2','R3','R4'].includes(c.p.rank))throw Error('Rango assente o non valido per il nuovo membro '+c.p.nickname);
              if(c.p.suggested?.some(x=>x.score>=95))throw Error('Possibile nickname già presente: verifica '+c.p.nickname);
              const key=core.compareKey(corrected);if(names.has(key))throw Error('Duplicato tra i nuovi: '+c.p.nickname);names.add(key);
              const fresh={nickname:corrected,rank:c.p.rank,total_power:scaled};if(hq!=null)fresh.hq_level=hq;
              additions.push(fresh);delta.push('NUOVO '+c.p.nickname+' ('+c.p.rank+')');rankCounts[c.p.rank]++;
            }else if(member){
              if(seen.has(member.id))throw Error('Due righe puntano allo stesso membro: '+member.game_name);seen.add(member.id);retained.add(member.id);
              data.id=member.id;if(member.total_power!==scaled)data.total_power=scaled;
              if(hq!=null){if(member.hq_level!=null&&hq<member.hq_level)throw Error('HQ inferiore a quello salvato: '+member.game_name);if(member.hq_level!==hq)data.hq_level=hq}
              if(c.rename.checked){
                if(corrected===member.game_name)throw Error('Rinomina già applicata per '+member.game_name);
                if(members.some(other=>other.id!==member.id&&core.compareKey(other.game_name)===core.compareKey(corrected)))throw Error('Il nome corretto appartiene già a un altro giocatore: '+corrected);
                const key=core.compareKey(corrected);
                if(names.has(key))throw Error('Nickname duplicato: '+corrected);
                names.add(key);
                data.game_name=corrected;
                if(!('total_power' in data))data.total_power=member.total_power??scaled; // existing v1 requires at least one growth field for an update
              }
              if(Object.keys(data).length>1){updates.push(data);delta.push((c.rename.checked?'RINOMINA ':'AGGIORNA ')+member.game_name+(c.rename.checked?' → '+corrected:''))}
              rankCounts[member.rank]++;
            }else throw Error('Associa o escludi la riga '+c.p.nickname);
          }
          const selected=seen.size+additions.length;
          if(!selected)throw Error('Nessun giocatore selezionato.');
          const archiveIds=archiveControls.filter(c=>c.check.checked).map(c=>c.id);
          if(fullRoster){
            if(!leaderSeen)throw Error('Per confermare la lista completa devi includere il profilo dell’R5, anche se il leader non compare fra le righe.');
            if(selected!==expectedTotal)throw Error(`Il gioco indica ${expectedTotal} membri ATTUALI, ma ne hai confermati ${selected}. Se è una lettura parziale, disattiva 'Lista completa' per aggiornare solo quelli letti.`);
            if(rankCounts.R5!==1)throw Error('Deve esserci esattamente un R5.');
            const missing=members.filter(m=>!retained.has(m.id));
            if(missing.length!==archiveIds.length)throw Error('Rivedi i membri assenti: per censimento completo devono essere archiviati o esplicitamente riconciliati tutti.');
          }else if(archiveIds.length)throw Error('Archiviazione consentita solo con censimento completo.');
          if(members.length+additions.length-archiveIds.length>100)
            throw Error(`ACC contiene già ${members.length} membri: ${additions.length} nuovi supererebbero il limite di 100. Associa prima i nomi riconosciuti ai membri esistenti oppure archivia manualmente quelli realmente usciti. Demo Boss (R5) e test123 sono account collegati e non vanno rimossi automaticamente.`);
          if(!updates.length&&!additions.length&&!archiveIds.length)throw Error('Nessuna variazione da salvare: i dati selezionati sono già aggiornati.');
          prepared={updates,additions,archives:archiveIds,complete:fullRoster,expectedTotal:fullRoster?expectedTotal:null};
          preparedFingerprint=fingerprint();commit.disabled=false;
          summary.textContent=`Pronti: ${updates.length} aggiornamenti · ${updates.filter(x=>x.game_name).length} rinomine · ${additions.length} nuovi · ${archiveIds.length} archiviazioni.`;
        }catch(err){prepared=null;commit.disabled=true;summary.textContent=String(err.message||err)}
      };
      commit.onclick=async()=>{
        if(!prepared||preparedFingerprint!==fingerprint()){disableCommit();return}
        if(!global.ACCRoster?.syncVisionRoster)throw Error('Sincronizzazione ACC non disponibile');
        if(!confirm(`Confermi ${prepared.updates.length} aggiornamenti (di cui ${prepared.updates.filter(x=>x.game_name).length} rinomine), ${prepared.additions.length} nuovi membri e ${prepared.archives.length} archiviazioni? La T1 resta invariata.`))return;
        const request={...prepared};commit.disabled=true;preview.disabled=true;
        try{
          const result=await global.ACCRoster.syncVisionRoster(request);
          await global.ACCRoster.reloadVisionRoster();
          status.textContent=`Importazione completata: ${result.updated} aggiornati, ${result.added} aggiunti, ${result.archived} archiviati. Membri attivi: ${result.active}.`;
          summary.textContent='Storico aggiornato; T1 degli esistenti non modificata.';
          prepared=null;
        }catch(err){console.error('ACC Vision sync',err);let detail=String(err?.message||err);
          if(/ACC_VISION_MAXIMUM_MEMBERS|ACC_VISION_CENSUS_COUNT_MISMATCH/.test(detail)) detail='Superato il limite di 100 membri: associa i giocatori già presenti o correggi il censimento.';
          if(/ACC_VISION_ARCHIVE_PROTECTED/.test(detail)) detail='Impossibile archiviare un R5, un R4 protetto o un account collegato.';
          summary.textContent='Salvataggio non riuscito: '+detail;preview.disabled=false;}
      };
    }catch(e){console.error('ACC Vision preview',e);
      status.textContent=`OCR non avviato: ${String(e?.message||e).slice(0,200)}. Nessun dato modificato.`;
    }finally{button.disabled=false}
  }
  document.addEventListener('click',e=>{if(e.target?.id==='roster-vision')open()});
})(typeof window!=='undefined'?window:globalThis);
