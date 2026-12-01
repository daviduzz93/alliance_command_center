/* ACC v6.67: documented DS exclusions by Friday. Read-only; no inferred absences. */
(function(root){'use strict';
const id=x=>typeof x==='string'?x:(x?.id||x?.player_id||null);
function derive(records=[],exclusions=[],players=[],pendingLinks=[]){
 const aliases=new Map();
 for(const link of pendingLinks){if(!['pending','pending_confirmation'].includes(link?.status))continue;
  if(typeof link?.duplicate_id==='string'&&typeof link?.roster_id==='string'&&link.duplicate_id!==link.roster_id)aliases.set(link.duplicate_id,link.roster_id);}
 const canonical=pid=>aliases.get(pid)||pid;
 const assigned=new Map(),confirmed=new Map(),valid=/^\d{4}-\d{2}-\d{2}$/;
 for(const r of records){const day=r?.event_friday,roster=r?.final_roster;if(!valid.test(day||'')||!roster)continue;
  if(!assigned.has(day))assigned.set(day,new Set());
  for(const kind of ['starters','reserves'])for(const x of Array.isArray(roster[kind])?roster[kind]:[]){const pid=id(x);if(pid)assigned.get(day).add(canonical(pid))}
 }
 const note=(day,pid)=>{if(!valid.test(day||'')||!pid)return;if(!confirmed.has(day))confirmed.set(day,new Set());confirmed.get(day).add(pid)};
 for(const e of exclusions)note(e?.event_friday,e?.player_id||e?.id);
 for(const r of records){const roster=r?.final_roster;if(roster?.eligibility_complete!==true||!Array.isArray(roster.eligible))continue;
  for(const entry of roster.eligible)note(r.event_friday,id(entry));
 }
 const names=new Map(players.map(p=>[p.id,p.game_name||p.name||p.id]));
 return [...confirmed.entries()].map(([date,ids])=>({date,players:[...ids].filter(pid=>!assigned.get(date)?.has(canonical(pid))).map(pid=>({id:pid,name:names.get(pid)||pid})).sort((a,b)=>a.name.localeCompare(b.name))})).filter(x=>x.players.length).sort((a,b)=>b.date.localeCompare(a.date));
}
const labels={it:['Esclusi per settimana','Solo esclusioni documentate: i titolari e le riserve non sono conteggiati.','Copia settimana','Copia elenco completo','Copiato','Impossibile copiare','Nessuna esclusione documentata','esclusi'],en:['Excluded by week','Only documented exclusions: starters and reserves are not counted.','Copy week','Copy full list','Copied','Unable to copy','No documented exclusions','excluded'],fr:['Exclus par semaine','Uniquement les exclusions vérifiées; titulaires et réserves sont exclus du calcul.','Copier la semaine','Tout copier','Copié','Copie impossible','Aucune exclusion documentée','exclus'],es:['Excluidos por semana','Solo exclusiones documentadas; titulares y reservas no se cuentan.','Copiar semana','Copiar todo','Copiado','Error al copiar','No hay exclusiones documentadas','excluidos'],de:['Ausgeschlossene nach Woche','Nur dokumentierte Ausschlüsse; Starter und Reservisten zählen nicht dazu.','Woche kopieren','Alles kopieren','Kopiert','Kopieren fehlgeschlagen','Keine dokumentierten Ausschlüsse','ausgeschlossen']};
function render(container,records,exclusions,players,lang='it',pendingLinks=[]){
 const words=labels[lang]||labels.it,weeks=derive(records,exclusions,players,pendingLinks);const section=document.createElement('details');section.className='ds-history-section acc-history-card acc-ds-excluded-by-week';
 const head=document.createElement('summary');head.className='acc-ds-excluded-header';const h=document.createElement('strong');h.textContent=words[0];const meta=document.createElement('small');meta.className='muted';meta.textContent=weeks.reduce((n,w)=>n+w.players.length,0)+' '+words[7];head.append(h,meta);section.append(head);
 const content=document.createElement('div');content.className='acc-ds-excluded-content';const caption=document.createElement('p');caption.className='muted small';caption.textContent=words[1];content.append(caption);
 const feedback=document.createElement('span');feedback.className='muted small';feedback.setAttribute('role','status');
 const asText=x=>x.map(w=>`${w.date} (${w.players.length})\n${w.players.map(p=>p.name).join(', ')}`).join('\n\n');
 function copyButton(text,value){const b=document.createElement('button');b.type='button';b.className='acc-action acc-action--secondary';b.textContent=text;b.addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(value);ok=true}catch(_){const a=document.createElement('textarea');a.value=value;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}feedback.textContent=ok?words[4]:words[5]});return b}
 if(!weeks.length){const empty=document.createElement('p');empty.className='muted small';empty.textContent=words[6];content.append(empty)}
 else{
  content.append(copyButton(words[3],asText(weeks)));
  for(const week of weeks){const detail=document.createElement('details');detail.className='acc-history-week';detail.open=false;
   const sum=document.createElement('summary');sum.className='acc-history-week-head';const title=document.createElement('strong');title.textContent=week.date;const count=document.createElement('small');count.className='muted';count.textContent=week.players.length+' '+words[7];sum.append(title,count);detail.append(sum);
   const weekContent=document.createElement('div');weekContent.className='acc-history-week-content';const nameList=document.createElement('p');nameList.className='acc-ds-exclusion-names';nameList.textContent=week.players.map(p=>p.name).join(' · ');weekContent.append(nameList,copyButton(words[2],asText([week])));detail.append(weekContent);content.append(detail)
  }
 }
 content.append(feedback);section.append(content);container.append(section);return section;
}
const api={derive,render};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSExclusionsView=api;
})(typeof window!=='undefined'?window:globalThis);
