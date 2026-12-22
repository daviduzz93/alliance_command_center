(function(root){'use strict';
const COUNTRIES={IT:['Italia','Europe/Rome'],FR:['France','Europe/Paris'],GB:['United Kingdom','Europe/London'],DE:['Deutschland','Europe/Berlin'],ES:['España','Europe/Madrid','Atlantic/Canary'],US:['United States','America/New_York','America/Chicago','America/Denver','America/Los_Angeles'],CA:['Canada','America/Toronto','America/Vancouver'],BR:['Brasil','America/Sao_Paulo'],JP:['日本','Asia/Tokyo'],AU:['Australia','Australia/Sydney','Australia/Perth'],IN:['India','Asia/Kolkata'],OTHER:['Altro / Other','UTC']};
const device=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const supported=()=>typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):Object.values(COUNTRIES).flatMap(x=>x.slice(1)).filter(valid);
function valid(zone){if(typeof zone!=='string'||!zone.trim())return false;try{new Intl.DateTimeFormat('en',{timeZone:zone}).format(new Date());return true}catch{return false}}
function populate(countryId,zoneId,countryValue,zoneValue){const c=document.getElementById(countryId),z=document.getElementById(zoneId);if(!c||!z)return;
 c.replaceChildren();for(const [code,details] of Object.entries(COUNTRIES))c.add(new Option(details[0],code));
 // The browser already validated its supported zones. Check only external values.
 const local=device(),saved=valid(zoneValue)?zoneValue:null;
 const zones=new Set(supported());zones.add('UTC');
 if(saved)zones.add(saved);
 if(!zones.has(local)&&valid(local))zones.add(local);
 const options=[...zones].sort().map(tz=>new Option(tz.replaceAll('_',' '),tz));
 z.replaceChildren(...options);
 const guessed=Object.entries(COUNTRIES).find(([code,list])=>code!=='OTHER'&&list.slice(1).includes(local))?.[0]||'OTHER';
 c.value=COUNTRIES[countryValue]?countryValue:guessed;
 z.value=saved||(zones.has(local)?local:COUNTRIES[c.value][1]);
 c.onchange=()=>{z.value=COUNTRIES[c.value][1]};}
function convert(friday,serverTime,serverOffset,zone,locale='it'){const match=String(serverTime).match(/^(\d{2}):(\d{2})(?::00)?$/);if(!match||!/^\d{4}-\d{2}-\d{2}$/.test(friday)||!Number.isInteger(serverOffset))throw Error('Invalid DS time');if(+match[1]>23||+match[2]>59||!valid(zone))throw Error('Invalid zone or time');const ms=Date.parse(friday+'T'+match[1]+':'+match[2]+':00Z')-serverOffset*60000;if(!Number.isFinite(ms))throw Error('Invalid date');return new Intl.DateTimeFormat(locale,{timeZone:zone,weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(ms))}
const metadata=(u)=>({country:u?.user_metadata?.acc_country||null,timeZone:u?.user_metadata?.acc_time_zone||device()});
root.ACCTimezones={COUNTRIES,device,valid,populate,convert,metadata};if(typeof module==='object'&&module.exports)module.exports=root.ACCTimezones;
})(typeof window!=='undefined'?window:globalThis);
