from pathlib import Path
p=Path('/mnt/data/acc_fix_work/ds-history-view.js');s=p.read_text()
s=s.replace("details.append(el('summary',w[0]+' ('+(starters.length+reserves.length)+')'));","details.open=true;details.append(el('summary',w[1]+' ('+starters.length+') · '+w[2]+' ('+reserves.length+')'));")
s=s.replace("if(b.error||p.error||m.error||c.error||a.error||e.error||plans.error||registrations.error||pendingLinks.error){box.replaceChildren(el('p',w[14],'muted small'));return}","if(plans.error){box.replaceChildren(el('p','Impossibile leggere le formazioni salvate: '+plans.error.message,'muted small'));return}if(p.error){box.replaceChildren(el('p','Impossibile leggere i membri: '+p.error.message,'muted small'));return}if(b.error||m.error||c.error||a.error||e.error||registrations.error||pendingLinks.error){console.warn('[ACC DS storico] Alcune fonti non sono disponibili. Mostro comunque le formazioni salvate.',{b:b.error,m:m.error,c:c.error,a:a.error,e:e.error,registrations:registrations.error,pendingLinks:pendingLinks.error});}")
s=s.replace("group.append(contents);group.open=week===weeks[0];history.append(group);", "group.append(contents);group.open=week===weeks[0];history.append(group);")
s=s.replace("root.ACCDSExclusionsView?.render(box,records,documentedExclusions,players,lang,pendingLinks);", "root.ACCDSExclusionsView?.render(box,records,documentedExclusions,players,lang,pendingLinks);")
p.write_text(s)

p=Path('/mnt/data/acc_fix_work/ds-manual-history.js');s=p.read_text()
needle="btn.onclick=()=>{btn.disabled=true;const form=node('form');"
replacement="""btn.onclick=()=>{
  // Saved battle plans already appear in the automatic archive. Never ask an
  // officer to recreate those 30 selections inside the manual recovery form.
  const saved=records.filter(r=>r.auto_plan&&Array.isArray(r.final_roster?.starters)&&r.final_roster.starters.length);
  if(saved.length){
    const latest=saved.sort((a,b)=>b.event_friday.localeCompare(a.event_friday))[0];
    const day=section.querySelector('.acc-history-week[data-week="'+latest.event_friday+'"]');
    if(day){day.hidden=false;day.open=true;const entry=[...day.querySelectorAll('.ds-history-entry')].find(x=>x.textContent.includes('Team '+latest.slot));entry?.querySelector('.acc-history-roster')?.setAttribute('open','');day.scrollIntoView({behavior:'smooth',block:'center'});return;}
  }
  btn.disabled=true;const form=node('form');"""
if needle not in s:raise RuntimeError('manual pattern not found')
s=s.replace(needle,replacement)
# For historical manual recovery without saved plans, remove the extra button: recover on date/slot change automatically.
start=s.index(' const recover=node(');end=s.index(" const group=node('select')",start)
s=s[:start]+''' const recovered=node('p');recovered.className='muted small';recovered.setAttribute('role','status');form.append(recovered);
 let recoveryToken=0;let populated=false;
 async function loadAutomatic(){
   const token=++recoveryToken;
   recovered.textContent='Controllo le formazioni salvate…';
   try{
     const api=root.ACCDSScoresVision;
     if(!api?.loadSavedRoster)throw Error('Modulo formazioni non disponibile');
     const loaded=await api.loadSavedRoster(ctx,date.value,slot.value,players);
     if(token!==recoveryToken)return;
     if(!loaded.all.length){recovered.textContent='Nessuna formazione salvata: usa questo modulo soltanto per battaglie precedenti non archiviate.';return}
     if(loaded.starters.length>20||loaded.reserves.length>10||new Set(loaded.all).size!==loaded.starters.length+loaded.reserves.length)throw Error('Formazione salvata non valida');
     st.clear();re.clear();loaded.starters.forEach(id=>st.add(id));loaded.reserves.forEach(id=>re.add(id));
     populated=true;recovered.textContent=`Formazione caricata automaticamente: ${st.size} titolari e ${re.size} riserve.`;
     show();
   }catch(e){if(token===recoveryToken)recovered.textContent='Impossibile caricare la formazione: '+(e.message||e)}
 }
 date.addEventListener('change',loadAutomatic);slot.addEventListener('change',loadAutomatic);
''' +s[end:]
s=s.replace("form.onsubmit=async e=>{", "loadAutomatic();form.onsubmit=async e=>{")
p.write_text(s)

p=Path('/mnt/data/acc_fix_work/index.html');s=p.read_text().replace('ds-history-view.js?v=685','ds-history-view.js?v=685-history-hotfix').replace('ds-manual-history.js?v=685','ds-manual-history.js?v=685-history-hotfix');p.write_text(s)
