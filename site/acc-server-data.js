/* ACC server registry v4.96: read-only metadata. Never infer unknown dates. */
(function(global){
  'use strict';
  const dateOnly = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value||'')) ? String(value) : null;
  function serverDay(openedOn, date=new Date()){
    const start=dateOnly(openedOn);
    if(!start || Number.isNaN(date.getTime())) return null;
    const epoch=Date.parse(start+'T00:00:00Z');
    if(!Number.isFinite(epoch))return null;
    const now=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
    const days=Math.floor((now-epoch)/86400000)+1;
    return days>0?days:null;
  }
  function describe(row,now=new Date()){
    if(!row)return {status:'unknown',serverDay:null,season:null,region:null};
    return {status:row.verified_at?'verified':'unverified',serverNumber:row.server_number,
      serverDay:serverDay(row.opened_on,now),season:row.current_season??null,
      seasonDay:serverDay(row.season_started_on,now),region:row.region||null,
      source:row.source_url||null,verifiedAt:row.verified_at||null};
  }
  async function fetchServer(client,serverNumber){
    const n=Number(serverNumber);
    if(!Number.isInteger(n)||n<1||n>999999) throw new Error('Invalid server number');
    if(!client || typeof client.from!=='function') throw new Error('Supabase client unavailable');
    const {data,error}=await client.from('acc_server_registry').select('server_number,opened_on,region,current_season,season_started_on,preseason_started_on,utc_offset_minutes,source_url,verified_at').eq('server_number',n).maybeSingle();
    if(error)throw error;
    return data||null;
  }
  global.ACCServerData=Object.freeze({serverDay,describe,fetchServer});
})(typeof window!=='undefined'?window:globalThis);
