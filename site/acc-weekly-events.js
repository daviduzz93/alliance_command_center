/* ACC v5.42: alliance-private weekly calendar. Requires sql/ACC_V542_WEEKLY_EVENTS.sql. */
(function(root){'use strict';
const TEXT={
 it:{homeNext:'Prossimi eventi',homeEmpty:'Nessun evento nei prossimi 7 giorni.',monthEmpty:'Nessun evento in questo giorno.',dayAdd:'Programma per questo giorno',todayButton:'Oggi',prevMonth:'Precedente',nextMonth:'Successivo',dayEvents:'Eventi del giorno',monthHint:'Tutti gli eventi del mese sono indicati nel calendario. Tocca una data per visualizzarli o programmarne uno.',shortDays:['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],title:'Eventi di oggi',noToday:'Nessun evento programmato per oggi.',calendar:'Calendario alleanza',subtitle:'Consulta gli eventi della tua alleanza.',new:'Nuovo evento',edit:'Modifica',remove:'Elimina',confirmDelete:'Eliminare questo evento?',name:'Nome evento',type:'Tipo',day:'Giorno',time:'Ora server (UTC−2)',duration:'Durata (minuti)',notes:'Note',repeat:'Ripetizione',weekly:'Ogni settimana',once:'Una volta',interval:'Ogni N giorni',date:'Prima data / data singola (server)',every:'Intervallo in giorni',end:'Ultima data (facoltativa)',save:'Salva evento',cancel:'Annulla',saved:'Evento salvato.',deleted:'Evento eliminato.',error:'Impossibile caricare o salvare gli eventi. Controlla la migrazione SQL e i permessi.',upcoming:'In programma',ongoing:'In corso',ended:'Concluso',marshal:'Maresciallo',siege:'Assedio Zombie',general:'Prova del Generale',canyon:'Canyon Storm',glacieradon:'Glaciaredon',titleHint:'Il nome è assegnato automaticamente. Solo gli eventi personalizzati richiedono un titolo.',custom:'Personalizzato',weekdays:['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica']},
 en:{homeNext:'Upcoming events',homeEmpty:'No events over the next 7 days.',monthEmpty:'No events on this day.',dayAdd:'Schedule for this day',todayButton:'Today',prevMonth:'Previous',nextMonth:'Next',dayEvents:'Events on selected day',monthHint:'Events are marked in the calendar. Select a date to view or schedule them.',shortDays:['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],title:'Today’s events',noToday:'No events scheduled today.',calendar:'Alliance calendar',subtitle:'View your alliance schedule.',new:'Add event',edit:'Edit',remove:'Delete',confirmDelete:'Delete this event?',name:'Event name',type:'Type',day:'Day',time:'Server time (UTC−2)',duration:'Duration (minutes)',notes:'Notes',repeat:'Repeat',weekly:'Every week',once:'Once',interval:'Every N days',date:'First / single date (server)',every:'Interval (days)',end:'Last date (optional)',save:'Save event',cancel:'Cancel',saved:'Event saved.',deleted:'Event deleted.',error:'Could not load or save events. Check SQL migration and permissions.',upcoming:'Upcoming',ongoing:'In progress',ended:'Finished',marshal:'Marshal',siege:'Zombie Siege',general:'General’s Trial',canyon:'Canyon Storm',glacieradon:'Glacieradon',titleHint:'The event name is automatic. Only custom events need a title.',custom:'Custom',weekdays:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']},
 fr:{homeNext:'Prochains événements',homeEmpty:'Aucun événement dans les 7 prochains jours.',monthEmpty:'Aucun événement ce jour.',dayAdd:'Programmer ce jour',todayButton:'Aujourd’hui',prevMonth:'Précédent',nextMonth:'Suivant',dayEvents:'Événements du jour',monthHint:'Les événements sont indiqués dans le calendrier. Choisissez une date pour les voir ou les programmer.',shortDays:['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],title:'Événements du jour',noToday:'Aucun événement prévu aujourd’hui.',calendar:'Calendrier alliance',subtitle:'Consultez les événements de votre alliance.',new:'Ajouter',edit:'Modifier',remove:'Supprimer',confirmDelete:'Supprimer cet événement ?',name:'Nom',type:'Type',day:'Jour',time:'Heure serveur (UTC−2)',duration:'Durée (minutes)',notes:'Notes',repeat:'Récurrence',weekly:'Hebdomadaire',once:'Une fois',interval:'Tous les N jours',date:'Première date / date unique',every:'Intervalle (jours)',end:'Dernière date (facultatif)',save:'Enregistrer',cancel:'Annuler',saved:'Événement enregistré.',deleted:'Événement supprimé.',error:'Impossible de charger/enregistrer. Vérifiez la migration SQL.',upcoming:'À venir',ongoing:'En cours',ended:'Terminé',marshal:'Maréchal',siege:'Siège zombie',general:'Épreuve du général',canyon:'Canyon Storm',glacieradon:'Glacieradon',titleHint:'Le nom est automatique. Seuls les événements personnalisés nécessitent un nom.',custom:'Personnalisé',weekdays:['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']},
 es:{homeNext:'Próximos eventos',homeEmpty:'Sin eventos en los próximos 7 días.',monthEmpty:'No hay eventos este día.',dayAdd:'Programar este día',todayButton:'Hoy',prevMonth:'Anterior',nextMonth:'Siguiente',dayEvents:'Eventos del día',monthHint:'Los eventos aparecen en el calendario. Selecciona una fecha para verlos o programarlos.',shortDays:['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],title:'Eventos de hoy',noToday:'No hay eventos programados para hoy.',calendar:'Calendario de alianza',subtitle:'Consulta los eventos de tu alianza.',new:'Añadir evento',edit:'Editar',remove:'Eliminar',confirmDelete:'¿Eliminar evento?',name:'Nombre',type:'Tipo',day:'Día',time:'Hora servidor (UTC−2)',duration:'Duración (minutos)',notes:'Notas',repeat:'Repetición',weekly:'Semanal',once:'Una vez',interval:'Cada N días',date:'Fecha inicial / única',every:'Intervalo (días)',end:'Última fecha (opcional)',save:'Guardar',cancel:'Cancelar',saved:'Evento guardado.',deleted:'Evento eliminado.',error:'No se pudieron cargar/guardar los eventos. Comprueba la migración SQL.',upcoming:'Próximo',ongoing:'En curso',ended:'Finalizado',marshal:'Mariscal',siege:'Asedio zombi',general:'Prueba del General',canyon:'Canyon Storm',glacieradon:'Glacieradon',titleHint:'El nombre se asigna automáticamente. Solo los eventos personalizados necesitan un título.',custom:'Personalizado',weekdays:['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']},
 de:{homeNext:'Nächste Ereignisse',homeEmpty:'Keine Ereignisse in den nächsten 7 Tagen.',monthEmpty:'Keine Ereignisse an diesem Tag.',dayAdd:'Für diesen Tag planen',todayButton:'Heute',prevMonth:'Zurück',nextMonth:'Weiter',dayEvents:'Ereignisse am Tag',monthHint:'Ereignisse sind im Kalender markiert. Wähle einen Tag zum Ansehen oder Planen.',shortDays:['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],title:'Heutige Ereignisse',noToday:'Heute keine Ereignisse geplant.',calendar:'Allianzkalender',subtitle:'Allianzereignisse ansehen.',new:'Ereignis hinzufügen',edit:'Bearbeiten',remove:'Löschen',confirmDelete:'Ereignis löschen?',name:'Name',type:'Typ',day:'Wochentag',time:'Serverzeit (UTC−2)',duration:'Dauer (Minuten)',notes:'Notizen',repeat:'Wiederholung',weekly:'Wöchentlich',once:'Einmal',interval:'Alle N Tage',date:'Start- / Einzeldatum',every:'Intervall (Tage)',end:'Letztes Datum (optional)',save:'Speichern',cancel:'Abbrechen',saved:'Gespeichert.',deleted:'Gelöscht.',error:'Ereignisse konnten nicht geladen oder gespeichert werden.',upcoming:'Geplant',ongoing:'Läuft',ended:'Beendet',marshal:'Marschall',siege:'Zombie-Belagerung',general:'Generalsprüfung',canyon:'Canyon Storm',glacieradon:'Glacieradon',titleHint:'Der Name wird automatisch vergeben. Nur eigene Ereignisse benötigen einen Titel.',custom:'Individuell',weekdays:['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']}}
;
const types=['marshal','siege','general','glacieradon','custom'];
const canonicalNames={marshal:'Marshal',siege:'Zombie Siege',general:'General’s Trial',glacieradon:'Glacieradon',canyon:'Canyon Storm'};
const nameFor=(event,t)=>event.event_type!=='custom'&&canonicalNames[event.event_type]?t[event.event_type]||canonicalNames[event.event_type]:event.title;

const elements=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e;};
const civil=(iso)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||''))return NaN;const d=Date.parse(iso+'T00:00:00Z');return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===iso?d:NaN;};
const dayIdx=ms=>(new Date(ms).getUTCDay()+6)%7;
const serverDate=ms=>new Date(ms-2*3600000).toISOString().slice(0,10);
const fmtTime=(d,zone,lang)=>new Intl.DateTimeFormat(lang,{timeZone:zone,hour:'2-digit',minute:'2-digit'}).format(d);
function scheduleMatch(event,serverDay){const d=civil(serverDay),anchor=civil(event.start_date);if(!Number.isFinite(d))return false;if(event.start_date&&Number.isFinite(anchor)&&d<anchor)return false;if(event.end_date&&Number.isFinite(civil(event.end_date))&&d>civil(event.end_date))return false;if(event.recurrence==='once')return d===anchor;if(event.recurrence==='interval')return Number.isFinite(anchor)&&Number.isInteger(event.interval_days)&&event.interval_days>=1&&(d-anchor)%(event.interval_days*86400000)===0;return dayIdx(d)+1===Number(event.weekday);}
function occurrences(events,now,zone){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const today=parts.find(x=>x.type==='year').value+'-'+parts.find(x=>x.type==='month').value+'-'+parts.find(x=>x.type==='day').value;const out=[];const center=civil(serverDate(now.getTime()));for(let shift=-2;shift<=2;shift++){const date=new Date(center+shift*86400000).toISOString().slice(0,10);for(const e of events){if(e.enabled===false||!scheduleMatch(e,date))continue;const [h,m]=(e.server_time||'').split(':').map(Number);if(!Number.isInteger(h)||!Number.isInteger(m))continue;const start=new Date(civil(date)+(h+2)*3600000+m*60000);const end=new Date(start.getTime()+Number(e.duration_minutes||30)*60000);const startDateParts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(start);const localDate=startDateParts.find(x=>x.type==='year').value+'-'+startDateParts.find(x=>x.type==='month').value+'-'+startDateParts.find(x=>x.type==='day').value;if(localDate===today)out.push({event:e,start,end});}}return out.sort((a,b)=>a.start-b.start);}
let current={allianceId:'',records:[],serial:0,loadError:false};
let calendarView={allianceId:'',selected:'',month:''};
function syncCalendarView(allianceId){if(calendarView.allianceId===allianceId&&calendarView.selected)return;const today=serverDate(Date.now());calendarView={allianceId:allianceId||'',selected:today,month:today.slice(0,7)};}
function selectDate(date,allianceId){if(!Number.isFinite(civil(date)))return false;calendarView={allianceId:allianceId||current.allianceId,selected:date,month:date.slice(0,7)};return true;}
function eventsOnDay(date){return current.records.filter(e=>e.enabled!==false&&scheduleMatch(e,date)).sort((a,b)=>String(a.server_time).localeCompare(String(b.server_time)));}
function isoMonthShift(month,delta){const y=Number(month.slice(0,4)),m=Number(month.slice(5,7));return new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7);}

async function load(opts){const id=opts.allianceId?.();const sb=opts.sb?.();if(!id||!sb){current={allianceId:id||'',records:[],serial:current.serial+1,loadError:false};return;}
 const serial=current.serial+1;current={allianceId:id,records:[],serial,loadError:false};const {data,error}=await sb.from('acc_alliance_weekly_events').select('id,alliance_id,title,event_type,weekday,server_time,duration_minutes,notes,recurrence,start_date,end_date,interval_days,enabled').eq('alliance_id',id).order('weekday').order('server_time');if(serial!==current.serial)return;current.records=error?[]:(data||[]);current.loadError=!!error;}
function get(opts){return TEXT[opts.lang?.()]||TEXT.it;}
function canEdit(opts){return ['R4','R5'].includes(opts.rank?.());}
function upcomingEvents(events,now,limitDays=7){
 const entries=[];const base=civil(serverDate(now.getTime()));
 for(let n=0;n<limitDays;n++){
  const date=new Date(base+n*86400000).toISOString().slice(0,10);
  for(const event of events){if(event.enabled===false||!scheduleMatch(event,date))continue;
   const [hour,minute]=String(event.server_time||'').slice(0,5).split(':').map(Number);
   if(!Number.isInteger(hour)||!Number.isInteger(minute)||hour<0||hour>23||minute<0||minute>59)continue;
   const start=new Date(civil(date)+(hour+2)*3600000+minute*60000);
   const end=new Date(start.getTime()+Number(event.duration_minutes||30)*60000);
   if(end>now)entries.push({event,start,end,date});
  }
 }
 return entries.sort((a,b)=>a.start-b.start);
}
function renderToday(host,opts){
 if(!host)return;const t=get(opts),now=new Date();let zone=opts.zone?.()||'UTC';
 try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{zone='UTC'}
 const items=upcomingEvents(current.records,now).slice(0,6);
 host.hidden=!current.loadError&&!items.length;
 host.replaceChildren();
 if(host.hidden)return;
 host.append(elements('h3',null,t.homeNext));
 if(current.loadError){host.append(elements('p','acc-week-muted',t.error));return;}
 for(const {event,start,end,date} of items){
  const row=elements('button','acc-week-today-row acc-week-home-link');row.type='button';
  const dateText=new Intl.DateTimeFormat(opts.lang?.()||'it',{day:'numeric',month:'short',timeZone:zone}).format(start);
  const timeText=fmtTime(start,zone,opts.lang?.()||'it');
  const at=elements('div','acc-week-time',dateText+' · '+timeText);
  const info=elements('div','acc-week-info');const title=elements('strong',null,nameFor(event,t));
  const status=now<start?t.upcoming:now<end?t.ongoing:t.ended;
  info.append(title,elements('small',null,status+' · '+Number(event.duration_minutes||30)+' min'));
  if(event.notes)info.append(elements('p',null,event.notes));row.append(at,info);
  row.addEventListener('click',()=>opts.openCalendar?.(date));host.append(row);
 }
}
function field(parent,label,tag,kind,val){const w=elements('label','acc-week-field');w.append(elements('span',null,label));const input=document.createElement(tag);if(tag==='input')input.type=kind||'text';if(val!=null)input.value=val;w.append(input);parent.append(w);return input;}
const clockLabels={
 it:['Orario evento','Ora server','Ora locale','Tocca l’orario che vuoi modificare.','Orario non disponibile in questa giornata server.','Ora ripetuta. Scegli l’orario server corrispondente.','Scegli prima la data server.','La ripetizione segue l’ora server. L’ora locale può cambiare con l’ora legale.'],
 en:['Event time','Server time','Local time','Tap the time you want to edit.','Time unavailable on this server day.','Repeated time. Choose the corresponding server time.','Choose the server date first.','Repeats follow server time. Local time may change with daylight saving time.'],
 fr:['Heure de l’événement','Heure serveur','Heure locale','Touchez l’heure à modifier.','Heure indisponible pour cette date serveur.','Heure répétée. Choisissez l’heure serveur correspondante.','Choisissez d’abord la date serveur.','Les répétitions suivent l’heure serveur. L’heure locale peut varier lors du changement d’heure.'],
 es:['Hora del evento','Hora del servidor','Hora local','Toca la hora que quieras modificar.','Hora no disponible para esta fecha del servidor.','Hora repetida. Elige la hora del servidor correspondiente.','Elige primero la fecha del servidor.','Las repeticiones siguen la hora del servidor. La hora local puede variar con el cambio de horario.'],
 de:['Ereigniszeit','Serverzeit','Ortszeit','Tippe auf die Uhrzeit, die du ändern möchtest.','Diese Uhrzeit ist am gewählten Servertag nicht verfügbar.','Doppelte Uhrzeit. Wähle die passende Serverzeit.','Wähle zuerst das Serverdatum.','Wiederholungen folgen der Serverzeit. Die Ortszeit kann sich bei der Zeitumstellung ändern.']
};
// A server day starts at 02:00 UTC. A local minute may occur twice or
// not at all. Build this index only when local editing is requested.
function serverSlots(day,formatter){
 const midnight=civil(day)+2*3600000;
 const index=new Map();
 for(let i=0;i<1440;i++){
  const local=formatter.format(midnight+i*60000);
  const server=String(Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
  if(!index.has(local))index.set(local,[]);
  index.get(local).push(server);
 }
 return index;
}
function clockField(grid,t,opts,initial,referenceDay){
 const lang=(opts.lang?.()||'it').slice(0,2);
 const [title,server,localLabel,reminder,unavailable,repeatedTime,chooseDay,repeatHint]=clockLabels[lang]||clockLabels.en;
 const [hh,mm,clear,set,missing]=({
 it:['Ore','Minuti','Cancella','Imposta','Seleziona un orario'],
 en:['Hours','Minutes','Clear','Set','Choose a time'],
 fr:['Heures','Minutes','Effacer','Valider','Choisir une heure'],
 es:['Horas','Minutos','Borrar','Aceptar','Elige la hora'],
 de:['Stunden','Minuten','Löschen','OK','Uhrzeit wählen']
 })[lang]||['Hours','Minutes','Clear','Set','Choose a time'];
 const box=elements('div','acc-week-field dual-clock');
 let selectedTime=initial;
 const button=(label,cls='secondary')=>{const b=elements('button','acc-action acc-action--'+cls,label);b.type='button';return b};

 const dialog=elements('dialog','cal-clock');dialog.setAttribute('aria-label',title);
 const columns=elements('div','clock-columns');
 const pad=n=>String(n).padStart(2,'0');
 function column(name,limit){
  const area=elements('div','clock-part'),label=elements('label',null,name),input=elements('input');
  input.type='text';input.inputMode='numeric';input.maxLength=2;input.autocomplete='off';input.id='clock-'+limit;label.htmlFor=input.id;
  const plus=button('+'),minus=button('−');
  for(const [b,step] of [[plus,1],[minus,-1]]){
   b.setAttribute('aria-label',name+' '+(step>0?'+1':'−1'));
   b.onclick=()=>{input.value=pad((Number(input.value)+limit+step)%limit);validate()};
  }
  input.onfocus=()=>input.select();
  input.oninput=()=>{input.value=input.value.replace(/\D/g,'').slice(0,2);validate()};
  input.onblur=()=>{if(input.value)input.value=pad(input.value)};
  area.append(label,plus,input,minus);columns.append(area);return input;
 }
 const hours=column(hh,24),mins=column(mm,60);
 const actions=elements('div','clock-actions'),erase=button(clear,'ghost'),cancel=button(t.cancel),save=button(set,'primary');
 function validate(){
  for(const [i,limit] of [[hours,24],[mins,60]])i.setAttribute('aria-invalid',String(i.value===''||+i.value>=limit));
  save.disabled=!!columns.querySelector('[aria-invalid=true]'); preview();
 }
 let zone=opts.zone?.()||'UTC';
 if(root.ACCTimezones?.valid(zone)===false)zone=root.ACCTimezones.device()||'UTC';
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const dayFmt=new Intl.DateTimeFormat(lang,{timeZone:zone,day:'numeric',month:'short'});
 const serverFmt=new Intl.DateTimeFormat(lang,{timeZone:'UTC',day:'numeric',month:'short'});
 const instant=(day,v)=>new Date(civil(day)+(Number(v.slice(0,2))+2)*3600000+Number(v.slice(3))*60000);
 const names=[server,localLabel];
 const baseDate=elements('small','base-date');
 const hint=elements('small','clock-hint');
 const problem=elements('div','clock-alert');problem.setAttribute('role','status');
 const choices=elements('div','clock-choice');
 const pair=(inside)=>{
  const group=elements('div','time-pair');
  names.forEach((name,i)=>{
   const b=button('');b.className='time-side';
   if(!inside)b.setAttribute('aria-haspopup','dialog');
   b.append(elements('small',null,name),elements('strong'),elements('small'));
   b.onclick=()=>inside?switchSide(i):open(i);
   group.append(b);
  });
  return group;
 };
 const formPair=pair(false),modalPair=pair(true);
 let side=0,draft='',slotIndex,normalHint='';

 function paint(group,v){
  const hasDay=Number.isFinite(civil(referenceDay)),dt=v&&hasDay?instant(referenceDay,v):null;
  const serverLabel=hasDay?serverFmt.format(new Date(civil(referenceDay))):'—';
  [...group.children].forEach((b,i)=>{
   b.children[1].textContent=(i?(dt?fmt.format(dt):''):v)||'—';
   b.children[2].textContent=i?(dt?dayFmt.format(dt):'—'):serverLabel;
   if(group===modalPair)b.setAttribute('aria-pressed',String(i===side));
  });
 }
 function candidates(v){
  if(!slotIndex)slotIndex=serverSlots(referenceDay,fmt);
  return slotIndex.get(v)||[];
 }
 function preview(){
  const v=pad(hours.value)+':'+pad(mins.value);
  const options=save.disabled?[]:side?candidates(v):[v];
  choices.replaceChildren();problem.textContent='';
  if(!save.disabled&&!options.length)problem.textContent=unavailable;
  draft=options.includes(draft)?draft:options.length===1?options[0]:'';
  if(options.length>1){
   problem.textContent=repeatedTime;
   for(const s of options){
    const b=button(s);b.setAttribute('aria-pressed',String(s===draft));b.onclick=()=>{draft=s;validate();choices.querySelector('[aria-pressed=true]')?.focus()};choices.append(b);
   }
  }
  paint(modalPair,draft);
  if(!draft)modalPair.children[side].children[1].textContent=hours.value&&mins.value?v:'—';
  save.disabled=!draft;
 }
 function switchSide(i){
  if(!draft&&dialog.open){if(side===i)return;draft=selectedTime||'00:00'}
  side=i;
  const v=side?fmt.format(instant(referenceDay,draft)):draft;
  [hours.value,mins.value]=v.split(':');validate();
 }
 function open(i){
  draft=selectedTime||'00:00';switchSide(i);dialog.showModal();
 }
 function apply(v){
  selectedTime=v;paint(formPair,v);hint.textContent=v?normalHint:missing;
  dialog.close();
 }
 erase.onclick=()=>apply('');cancel.onclick=()=>dialog.close();
 save.onclick=()=>{validate();if(!save.disabled)apply(draft)};
 dialog.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();save.click()}};
 actions.append(erase,cancel,save);
 dialog.append(elements('h3',null,title),baseDate,modalPair,problem,choices,columns,actions);
 box.append(elements('span',null,title),formPair,hint,dialog);grid.append(box);
 return {get value(){return selectedTime},focus:()=>formPair.firstChild.focus(),refresh(day,repeated){
  referenceDay=day;slotIndex=null;
  const valid=Number.isFinite(civil(day));
  for(const b of formPair.children)b.disabled=!valid;
  baseDate.textContent='UTC−2 · '+zone;
  normalHint=!valid?chooseDay:repeated?repeatHint:reminder;
  hint.textContent=normalHint;
  paint(formPair,selectedTime);
 }};
}
// Keep the editor in memory only for the current membership.
let editor=null;
function resetEditor(){editor=null}
function editorKey(opts){return JSON.stringify([opts.userId?.(),opts.allianceId?.()])}
function makeForm(host,opts,record,prefillDay,draft){
 const session=draft||{key:editorKey(opts),record,prefillDay};
 editor=session;
 const t=get(opts),form=elements('form','acc-week-form');const grid=elements('div','acc-week-form-grid');form.append(grid);const name=field(grid,t.name,'input','text',record?.event_type==='custom'?record.title:'');name.maxLength=80;
 const eventType=field(grid,t.type,'select');for(const k of types){const opt=elements('option',null,t[k]);opt.value=k;eventType.append(opt);}if(record?.event_type==='canyon'){const o=elements('option',null,t.canyon);o.value='canyon';eventType.append(o);}
 eventType.value=(record?.event_type&&[...types,'canyon'].includes(record.event_type))?record.event_type:'marshal';
 const nameHint=elements('small','acc-week-muted',t.titleHint);name.parentElement.append(nameHint);
 function syncName(){const custom=eventType.value==='custom';name.parentElement.hidden=!custom;name.required=custom;name.placeholder=custom?t.name:'';}
 eventType.addEventListener('change',syncName);syncName();
 const weekday=field(grid,t.day,'select');t.weekdays.forEach((day,i)=>{const opt=elements('option',null,day);opt.value=i+1;weekday.append(opt)});weekday.value=String(record?.weekday||(prefillDay?dayIdx(civil(prefillDay))+1:1));
 const time=clockField(grid,t,opts,session.time??(record?.server_time?.slice(0,5)||'18:00'),prefillDay||calendarView.selected);const duration=field(grid,t.duration,'input','number',record?.duration_minutes??30);duration.min='5';duration.max='1440';duration.required=true;
 const recurrence=field(grid,t.repeat,'select');for(const [key,text] of [['weekly',t.weekly],['once',t.once],['interval',t.interval]]){const o=elements('option',null,text);o.value=key;recurrence.append(o);}recurrence.value=record?.recurrence||(prefillDay?'once':'weekly');const start=field(grid,t.date,'input','date',record?.start_date||prefillDay||'');const every=field(grid,t.every,'input','number',record?.interval_days??7);every.min='1';every.max='365';const end=field(grid,t.end,'input','date',record?.end_date||'');const notes=field(form,t.notes,'textarea',null,record?.notes||'');notes.maxLength=500;notes.rows=2;
 function update(){weekday.parentElement.hidden=recurrence.value!=='weekly';start.parentElement.hidden=recurrence.value==='weekly';every.parentElement.hidden=recurrence.value!=='interval';end.parentElement.hidden=recurrence.value==='once';start.required=recurrence.value!=='weekly';}function refreshTime(){
 const day=prefillDay||calendarView.selected;
 const weekDate=new Date(civil(day)+(Number(weekday.value)-1-dayIdx(civil(day)))*86400000).toISOString().slice(0,10);
 const sameInterval=recurrence.value==='interval'&&record?.recurrence==='interval'&&record.start_date===start.value&&record.interval_days===Number(every.value);
 const reference=recurrence.value==='weekly'?weekDate:sameInterval?day:start.value;
 time.refresh(reference,recurrence.value!=='once');
 }
 const fields={eventType,name,weekday,duration,recurrence,start,every,end,notes};
 if(session.values){
  for(const [key,input] of Object.entries(fields))input.value=session.values[key];
  syncName();
 }
 session.snapshot=()=>{
  session.values=Object.fromEntries(Object.entries(fields).map(([k,input])=>[k,input.value]));
  session.time=time.value;
 };
 recurrence.onchange=()=>{update();refreshTime()};weekday.onchange=start.onchange=every.onchange=refreshTime;update();refreshTime();const actions=elements('div','acc-week-actions');const save=elements('button','acc-action acc-action--primary',t.save);save.type='submit';const cancel=elements('button','acc-action acc-action--secondary',t.cancel);cancel.type='button';actions.append(save,cancel);form.append(actions);const message=elements('p','acc-week-message');form.append(message);cancel.onclick=()=>{resetEditor();renderCalendar(host,opts)};
 form.onsubmit=async e=>{e.preventDefault();if(!canEdit(opts)||editor!==session||session.saving||session.key!==editorKey(opts))return;if(!time.value){time.focus();return}const title=eventType.value==='custom'?name.value.trim():canonicalNames[eventType.value];if(!title||title.length<2||title.length>80)return;const dur=Number(duration.value);if(!Number.isInteger(dur)||dur<5||dur>1440)return;const rep=recurrence.value,days=Number(every.value);if(rep==='interval'&&(!Number.isInteger(days)||days<1||days>365))return;if(rep!=='weekly'&&!Number.isFinite(civil(start.value)))return;
 const payload={title,event_type:eventType.value,weekday:rep==='weekly'?Number(weekday.value):null,server_time:time.value,duration_minutes:dur,notes:notes.value.trim(),recurrence:rep,start_date:rep==='weekly'?null:start.value,end_date:rep==='once'?null:end.value||null,interval_days:rep==='interval'?days:null,enabled:true};if(record)payload.id=record.id;else payload.alliance_id=opts.allianceId?.();save.disabled=true;session.saving=true;try{const sb=opts.sb?.();const result=record?await sb.from('acc_alliance_weekly_events').update(payload).eq('id',record.id).eq('alliance_id',opts.allianceId?.()).select('id'):await sb.from('acc_alliance_weekly_events').insert(payload).select('id');if(result.error)throw result.error;
 if(editor!==session||session.key!==editorKey(opts))return;
 resetEditor();await refresh(opts);renderCalendar(host,opts);opts.refreshHome?.();}catch(err){session.saving=false;message.textContent=t.error;save.disabled=false;console.warn('ACC calendar save failed',err);}};
 host.replaceChildren(elements('h3',null,t.calendar),form);}
function appendTimes(primary,item,date,opts,t){
 if(!/^([01]\d|2[0-3]):[0-5]\d/.test(item.server_time||''))return;
 const [hour,minute]=item.server_time.split(':').map(Number);
 const instant=new Date(civil(date)+(hour+2)*3600000+minute*60000);
 const lang=opts.lang?.()||'it';
 let zone=opts.zone?.()||'UTC';
 if(root.ACCTimezones?.valid(zone)===false)zone=root.ACCTimezones.device()||'UTC';
 const label=({it:'Ora locale',en:'Local time',fr:'Heure locale',es:'Hora local',de:'Ortszeit'})[lang]||'Local time';
 const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(instant);
 const suffix=localDay===date?'':' · '+new Intl.DateTimeFormat(lang,{timeZone:zone,day:'numeric',month:'short'}).format(instant);
 const times=elements('div','cal-times');
 for(const [text,value] of [[t.time,item.server_time.slice(0,5)],[label,fmtTime(instant,zone,lang)+suffix]]){
  const box=elements('div');box.append(elements('small',null,text),elements('b',null,value));times.append(box);
 }
 primary.append(times);
}
function renderCalendar(host,opts){
 if(editor&&(!canEdit(opts)||editor.key!==editorKey(opts)))resetEditor();
 if(host&&editor){
  if(editor.saving)return;
  editor.snapshot();
  return makeForm(host,opts,editor.record,editor.prefillDay,editor);
 }
 if(!host)return;const t=get(opts);host.replaceChildren();
 syncCalendarView(opts.allianceId?.());
 if(current.loadError){host.append(elements('p','acc-week-muted',t.error));return;}
 const nav=elements('div','acc-month-nav');const prev=elements('button','acc-action acc-action--secondary','‹');const next=elements('button','acc-action acc-action--secondary','›');prev.type=next.type='button';prev.setAttribute('aria-label',t.prevMonth);next.setAttribute('aria-label',t.nextMonth);
 const dateLabel=elements('h3',null,new Intl.DateTimeFormat(opts.lang?.()||'it',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(calendarView.month+'-01T12:00:00Z')));
 const today=elements('button','acc-action acc-action--ghost',t.todayButton);today.type='button';today.onclick=()=>{calendarView.selected=serverDate(Date.now());calendarView.month=calendarView.selected.slice(0,7);renderCalendar(host,opts);};
 function shiftMonth(delta){
  const month=isoMonthShift(calendarView.month,delta),now=serverDate(Date.now());
  selectDate(now.startsWith(month)?now:month+'-01',opts.allianceId?.());
  renderCalendar(host,opts);
  host.querySelectorAll('.acc-month-nav button')[delta<0?0:1]?.focus({preventScroll:true});
 }
 prev.onclick=()=>shiftMonth(-1);
 next.onclick=()=>shiftMonth(1);
 nav.append(prev,dateLabel,next,today);host.append(nav);
 const grid=elements('div','acc-month-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',dateLabel.textContent);
 for(const d of t.shortDays||[]){const lbl=elements('span','acc-month-weekday',d);grid.append(lbl);}
 const first=civil(calendarView.month+'-01');const offset=dayIdx(first);const days=new Date(Date.UTC(Number(calendarView.month.slice(0,4)),Number(calendarView.month.slice(5,7)),0)).getUTCDate();
 for(let i=0;i<offset;i++){const cell=elements('span','acc-month-spacer');cell.setAttribute('aria-hidden','true');grid.append(cell)}
 const todayIso=serverDate(Date.now());
 for(let day=1;day<=days;day++){const date=calendarView.month+'-'+String(day).padStart(2,'0');const scheduled=eventsOnDay(date);const btn=elements('button','acc-month-day');btn.type='button';btn.append(elements('span','acc-month-number',day));if(scheduled.length)btn.append(elements('span','acc-month-indicator',String(scheduled.length)));
  if(date===calendarView.selected)btn.classList.add('is-selected');if(date===todayIso)btn.classList.add('is-today');if(civil(date)<civil(todayIso))btn.classList.add('is-past');btn.setAttribute('aria-pressed',String(date===calendarView.selected));btn.setAttribute('aria-label',date+' · '+scheduled.length+' '+t.dayEvents);btn.onclick=()=>{calendarView.selected=date;renderCalendar(host,opts);host.querySelector('.is-selected')?.focus({preventScroll:true})};grid.append(btn);}
 host.append(grid);
 const section=elements('section','acc-month-selected');const caption=elements('div','acc-month-selected-heading');const longDate=new Intl.DateTimeFormat(opts.lang?.()||'it',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(calendarView.selected+'T12:00:00Z'));caption.setAttribute('aria-live','polite');caption.append(elements('h3',null,longDate));if(canEdit(opts)){const add=elements('button','acc-action acc-action--primary',(opts.lang?.()==='it'?'+ Evento':t.dayAdd));add.type='button';add.onclick=()=>makeForm(host,opts,null,calendarView.selected);caption.append(add);}section.append(caption);
 const items=eventsOnDay(calendarView.selected);if(!items.length)section.append(elements('p','acc-week-muted',t.monthEmpty));
 for(const item of items){const row=elements('article','acc-week-manage-row');const primary=elements('div','acc-week-row-main');primary.append(elements('strong',null,nameFor(item,t)),elements('small',null,(item.duration_minutes||30)+' min · '+(item.recurrence==='once'?t.once:item.recurrence==='interval'?t.interval:t.weekly)));appendTimes(primary,item,calendarView.selected,opts,t);if(item.notes)primary.append(elements('p','acc-week-muted',item.notes));const actions=elements('div','acc-week-row-actions');const edit=elements('button','acc-action acc-action--secondary',t.edit),del=elements('button','acc-action acc-action--ghost',t.remove);edit.type=del.type='button';edit.onclick=()=>makeForm(host,opts,item);del.onclick=async()=>{if(!canEdit(opts)||!window.confirm(t.confirmDelete))return;del.disabled=true;const {error}=await opts.sb?.().from('acc_alliance_weekly_events').delete().eq('alliance_id',opts.allianceId?.()).eq('id',item.id);if(error){del.disabled=false;window.alert(t.error);return;}await refresh(opts);renderCalendar(host,opts);opts.refreshHome?.();};if(canEdit(opts)){actions.append(edit,del);row.append(primary,actions);}else row.append(primary);section.append(row)}host.append(section);
}
async function refresh(opts){if(current.allianceId!==opts.allianceId?.()){current={allianceId:opts.allianceId?.()||'',records:[],serial:current.serial+1,loadError:false};renderToday(document.getElementById('acc-weekly-today'),opts);}await load(opts);renderToday(document.getElementById('acc-weekly-today'),opts);if(opts.rank&&document.getElementById('page-calendar')&&!document.getElementById('page-calendar').classList.contains('hidden'))renderCalendar(document.getElementById('acc-weekly-calendar'),opts);}
root.ACCWeeklyEvents={resetEditor,refresh,renderToday,renderCalendar,occurrences,upcomingEvents,scheduleMatch,serverDate,selectDate};
if(typeof module==='object'&&module.exports)module.exports=root.ACCWeeklyEvents;
})(typeof window==='undefined'?globalThis:window);
