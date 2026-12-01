/* ACC v5.34: recover a Desert Storm without registration or battle plan. */
(function(root){'use strict';
const texts={
it:{add:'Registra DS mancante',date:'Venerdì',result:'Risultato',win:'Vittoria',lose:'Sconfitta',starters:'Titolari',reserves:'Riserve',search:'Cerca un giocatore…',bulk:'Incolla nickname (uno per riga o separati da virgola)',apply:'Aggiungi nomi',hint:'Scegli a quale gruppo assegnare i nomi incollati.',missing:'Non trovati o ambigui',save:'Salva nello storico',cancel:'Annulla',known:'Conosco anche gli iscritti esclusi',eligible:'Altri iscritti esclusi (solo se verificati)',empty:'Seleziona almeno un titolare; massimo 20 titolari e 10 riserve.',invalid:'Scegli un venerdì già iniziato e non ancora registrato.',duplicate:'Già registrato per questo Team/venerdì.',saved:'DS registrato nello storico.',error:'Salvataggio non riuscito',occupied:'Già inserito nell’altro gruppo',clear:'Rimuovi',ready:'Selezionati',explain:'I giocatori inseriti contano per le statistiche anche senza piano o iscrizioni. Gli esclusi restano sconosciuti se non li specifichi.'},
en:{add:'Record missing DS',date:'Friday',result:'Result',win:'Victory',lose:'Defeat',starters:'Starters',reserves:'Reserves',search:'Search player…',bulk:'Paste names (new lines or commas)',apply:'Add names',hint:'Choose the group for pasted names.',missing:'Missing or ambiguous',save:'Save to history',cancel:'Cancel',known:'I know the excluded registered players',eligible:'Other confirmed registered players',empty:'Choose at least one starter; max 20 starters and 10 reserves.',invalid:'Choose a Friday on or before today that is not yet recorded.',duplicate:'Already recorded for this team and Friday.',saved:'DS saved.',error:'Could not save',occupied:'Already in the other group',clear:'Remove',ready:'Selected',explain:'Selected players count in statistics even without a plan or registrations. Exclusions stay unknown unless confirmed.'},
fr:{add:'Ajouter un DS manquant',date:'Vendredi',result:'Résultat',win:'Victoire',lose:'Défaite',starters:'Titulaires',reserves:'Réserves',search:'Rechercher…',bulk:'Coller les noms (lignes ou virgules)',apply:'Ajouter',hint:'Choisir le groupe pour les noms.',missing:'Introuvables ou ambigus',save:'Enregistrer',cancel:'Annuler',known:'Je connais les inscrits exclus',eligible:'Autres inscrits confirmés',empty:'Au moins un titulaire; maximum 20 titulaires et 10 réserves.',invalid:'Choisir un vendredi déjà commencé.',duplicate:'DS déjà enregistré.',saved:'DS enregistré.',error:'Enregistrement impossible',occupied:'Déjà dans l’autre groupe',clear:'Retirer',ready:'Choisis',explain:'Les joueurs sélectionnés comptent dans les statistiques; les exclusions inconnues restent inconnues.'},
es:{add:'Registrar DS pendiente',date:'Viernes',result:'Resultado',win:'Victoria',lose:'Derrota',starters:'Titulares',reserves:'Reservas',search:'Buscar jugador…',bulk:'Pegar nombres (líneas o comas)',apply:'Añadir',hint:'Elige el grupo de los nombres.',missing:'No encontrados o ambiguos',save:'Guardar',cancel:'Cancelar',known:'Conozco los inscritos excluidos',eligible:'Otros inscritos confirmados',empty:'Mínimo un titular; máximo 20 titulares y 10 reservas.',invalid:'Elige un viernes ya iniciado.',duplicate:'DS ya registrado.',saved:'DS guardado.',error:'No se pudo guardar',occupied:'Ya está en otro grupo',clear:'Quitar',ready:'Seleccionados',explain:'Los jugadores cuentan para estadísticas incluso sin plan ni inscripciones.'},
de:{add:'Fehlende DS eintragen',date:'Freitag',result:'Ergebnis',win:'Sieg',lose:'Niederlage',starters:'Starter',reserves:'Reserve',search:'Spieler suchen…',bulk:'Namen einfügen (Zeilen oder Kommas)',apply:'Namen hinzufügen',hint:'Gruppe für eingefügte Namen auswählen.',missing:'Nicht gefunden oder mehrdeutig',save:'Speichern',cancel:'Abbrechen',known:'Ausgeschlossene angemeldete Spieler sind bekannt',eligible:'Weitere bestätigte Anmeldungen',empty:'Mindestens ein Starter; höchstens 20 Starter und 10 Reserven.',invalid:'Bereits begonnenen Freitag wählen.',duplicate:'DS bereits erfasst.',saved:'DS gespeichert.',error:'Speichern fehlgeschlagen',occupied:'Bereits in anderer Gruppe',clear:'Entfernen',ready:'Ausgewählt',explain:'Ausgewählte Spieler zählen auch ohne Plan zur Statistik.'}};
const node=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el};
function dateValid(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00Z');return !isNaN(+d)&&d.toISOString().slice(0,10)===value&&d.getUTCDay()===5&&value<=new Date().toISOString().slice(0,10)}
function validate(date,slot,st,re,eligible,records){if(!dateValid(date))return 'date';if(records.some(r=>r.event_friday===date&&String(r.slot).toUpperCase()===slot))return 'duplicate';if(!st.length||st.length>20||re.length>10||new Set([...st,...re]).size!==st.length+re.length||[...st,...re].some(id=>!eligible.includes(id)))return 'roster';return null}
function mount(section,ctx,players,records,onSaved){if(!section||!players.length||!['R4','R5'].includes(ctx.rank))return;
 const w=texts[document.documentElement.lang?.slice(0,2)]||texts.it;
 const btn=node('button',w.add);btn.type='button';btn.className='acc-action acc-action--secondary acc-history-insert';section.append(btn);
 btn.onclick=()=>{
  // Saved battle plans already appear in the automatic archive. Never ask an
  // officer to recreate those 30 selections inside the manual recovery form.
  const saved=records.filter(r=>r.auto_plan&&Array.isArray(r.final_roster?.starters)&&r.final_roster.starters.length);
  if(saved.length){
    const latest=saved.sort((a,b)=>b.event_friday.localeCompare(a.event_friday))[0];
    const day=section.querySelector('.acc-history-week[data-week="'+latest.event_friday+'"]');
    if(day){day.hidden=false;day.open=true;const entry=[...day.querySelectorAll('.ds-history-entry')].find(x=>x.textContent.includes('Team '+latest.slot));entry?.querySelector('.acc-history-roster')?.setAttribute('open','');day.scrollIntoView({behavior:'smooth',block:'center'});return;}
  }
  btn.disabled=true;const form=node('form');form.className='ds-manual-form';const status=node('p');status.setAttribute('role','status');const st=new Set(),re=new Set(),ex=new Set();let focusGroup='starters';
 const label=(text,control)=>{const l=node('label',text+' ');l.append(control);form.append(l);return l};
 const date=node('input');date.type='date';date.required=true;date.max=new Date().toISOString().slice(0,10);let recent=new Date();recent.setUTCDate(recent.getUTCDate()-((recent.getUTCDay()+2)%7));date.value=recent.toISOString().slice(0,10);label(w.date,date);
 const slot=node('select');for(const v of ['A','B'])slot.add(new Option('Team '+v,v));label('Team',slot);
 const result=node('select');result.add(new Option(w.win,'victory'));result.add(new Option(w.lose,'defeat'));label(w.result,result);
 const guide=node('p',w.explain);guide.className='muted small';form.append(guide);
 const recovered=node('p');recovered.className='muted small';recovered.setAttribute('role','status');form.append(recovered);
 let recoveryToken=0;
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
     recovered.textContent=`Formazione caricata automaticamente: ${st.size} titolari e ${re.size} riserve.`;
     show();
   }catch(e){if(token===recoveryToken)recovered.textContent='Impossibile caricare la formazione: '+(e.message||e)}
 }
 date.addEventListener('change',loadAutomatic);slot.addEventListener('change',loadAutomatic);
 const group=node('select');group.add(new Option(w.starters,'starters'));group.add(new Option(w.reserves,'reserves'));group.onchange=()=>focusGroup=group.value;label(w.hint,group);
 const bulk=node('textarea');bulk.rows=3;bulk.placeholder=w.bulk;form.append(bulk);const add=node('button',w.apply);add.type='button';add.className='acc-action acc-action--secondary';form.append(add);
 const query=node('input');query.type='search';query.placeholder=w.search;query.setAttribute('aria-label',w.search);form.append(query);
 const summary=node('p');summary.className='muted small';form.append(summary);
 const list=node('div');list.className='ds-manual-players ds-manual-quick-list';list.style.maxHeight='300px';list.style.overflowY='auto';form.append(list);
 const chosen=node('div');chosen.className='ds-manual-picked';form.append(chosen);
 const knownLabel=node('label');const known=node('input');known.type='checkbox';knownLabel.append(known,document.createTextNode(' '+w.known));form.append(knownLabel);
 const extra=node('details');extra.hidden=true;extra.append(node('summary',w.eligible));const extraList=node('div');extraList.className='ds-manual-players';extra.append(extraList);form.append(extra);
 const save=node('button',w.save);save.type='submit';save.className='acc-action acc-action--primary';const cancel=node('button',w.cancel);cancel.type='button';cancel.className='acc-action acc-action--secondary';cancel.onclick=()=>{form.remove();btn.disabled=false};form.append(status,save,cancel);section.append(form);
 function show(){summary.textContent=`${w.starters}: ${st.size}/20 · ${w.reserves}: ${re.size}/10`;
  const term=query.value.trim().toLocaleLowerCase();list.replaceChildren();for(const p of players){const name=p.game_name||p.id;if(term&&!name.toLocaleLowerCase().includes(term))continue;const row=node('div');row.className='ds-manual-quick-row';row.style.display='flex';row.style.alignItems='center';row.style.gap='8px';row.style.flexWrap='wrap';const nameEl=node('span',name);nameEl.style.flex='1';nameEl.style.minWidth='100px';row.append(nameEl);
   for(const [key,s,max] of [['starters',st,20],['reserves',re,10]]){const b=node('button',(s.has(p.id)?'✓ ':'')+(key==='starters'?w.starters:w.reserves));b.type='button';b.className='acc-action '+(s.has(p.id)?'acc-action--primary':'acc-action--secondary');b.style.padding='4px 8px';b.disabled=!s.has(p.id)&&s.size>=max;b.onclick=()=>{if(s.has(p.id))s.delete(p.id);else{(key==='starters'?re:st).delete(p.id);s.add(p.id)}status.textContent='';show()};row.append(b)}list.append(row)}
  chosen.replaceChildren();for(const [kind,s] of [[w.starters,st],[w.reserves,re]]){if(!s.size)continue;const h=node('strong',kind+' ('+s.size+')');chosen.append(h);const chips=node('div');chips.style.display='flex';chips.style.flexWrap='wrap';chips.style.gap='5px';for(const id of s){const p=players.find(p=>p.id===id),chip=node('button',(p?.game_name||id)+' ×');chip.type='button';chip.className='acc-action acc-action--secondary';chip.style.padding='4px 8px';chip.onclick=()=>{s.delete(id);show()};chips.append(chip)}chosen.append(chips)}
  if(known.checked){extra.hidden=false;extraList.replaceChildren();for(const p of players.filter(p=>!st.has(p.id)&&!re.has(p.id))){const l=node('label');const cb=node('input');cb.type='checkbox';cb.checked=ex.has(p.id);cb.onchange=()=>{cb.checked?ex.add(p.id):ex.delete(p.id)};l.append(cb,document.createTextNode(' '+(p.game_name||p.id)));extraList.append(l)}}else extra.hidden=true;
 }
 known.onchange=()=>{if(!known.checked)ex.clear();show()};query.oninput=show;
 const normalize=s=>s.normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
 add.onclick=()=>{const target=focusGroup==='starters'?st:re,other=focusGroup==='starters'?re:st,max=focusGroup==='starters'?20:10;const missing=[];let changed=0;for(const piece of bulk.value.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean)){const matches=players.filter(p=>normalize(p.game_name||'')===normalize(piece));if(matches.length!==1){missing.push(piece);continue}const id=matches[0].id;if(!target.has(id)&&target.size>=max){missing.push(piece);continue}other.delete(id);if(!target.has(id))changed++;target.add(id)}bulk.value=missing.join('\n');status.textContent=missing.length?w.missing+': '+missing.join(', '):`${w.ready}: +${changed}`;show()};
 loadAutomatic();form.onsubmit=async e=>{e.preventDefault();const starters=[...st],reserves=[...re];const eligible=[...new Set([...starters,...reserves,...(known.checked?[...ex]:[])])];const err=validate(date.value,slot.value,starters,reserves,eligible,records);if(err){status.textContent=err==='date'?w.invalid:err==='duplicate'?w.duplicate:w.empty;return}save.disabled=true;const {error}=await ctx.client.rpc('acc_ds_insert_manual_history',{p_alliance_id:ctx.allianceId,p_event_friday:date.value,p_slot:slot.value,p_outcome:result.value,p_roster:{schema_version:1,starters,reserves,eligible,eligibility_complete:known.checked}});if(error){console.error('[ACC manual DS]',error);status.textContent=w.error+': '+(error.message||'');save.disabled=false;return}status.textContent=w.saved;await onSaved()};show();};
}
const api={mount,validate};if(typeof module==='object'&&module.exports)module.exports=api;root.ACCDSManualHistory=api;
})(typeof window!=='undefined'?window:globalThis);
