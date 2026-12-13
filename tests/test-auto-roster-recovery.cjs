'use strict';
const assert=require('node:assert/strict');
const {project}=require('../site/ds-auto-history.js');
const {loadSavedRoster}=require('../site/ds-scores-vision.js');
(async()=>{
 const friday='2026-11-13',players=[];
 const plans=['a','b'].map((team,t)=>({event_friday:friday,team,plan:{starters:Array.from({length:20},(_,i)=>({id:`${team}-starter-${i}`,name:`${team} starter ${i}`})),reserves:Array.from({length:10},(_,i)=>({id:`${team}-reserve-${i}`,name:`${team} reserve ${i}`}))}}));
 const rec=project({records:[],plans,registrations:[],exclusions:[]}).records;
 assert.equal(rec.length,2);
 for(const r of rec){assert.equal(r.final_roster.starters.length,20);assert.equal(r.final_roster.reserves.length,10);assert.equal(r.auto_plan,true)}
 const ctx={allianceId:'test',client:{from:(table)=>({select:()=>({eq:()=>({eq:()=>({eq:()=>({maybeSingle:async()=>({data:{plan:plans[0].plan},error:null})})})})})})}};
 const loaded=await loadSavedRoster(ctx,friday,'A',players);
 assert.equal(loaded.starters.length,20);assert.equal(loaded.reserves.length,10);
 const source=require('node:fs').readFileSync(require('node:path').join(__dirname, '../site/ds-manual-history.js'),'utf8');
 assert.match(source,/loadAutomatic\(\);form\.onsubmit/);
 const view=require('node:fs').readFileSync(require('node:path').join(__dirname, '../site/ds-history-view.js'),'utf8');
 assert.match(view,/details\.open=true/);
 assert.match(view,/if\(plans\.error\)/);
 console.log('7/7 roster recovery, projection and visibility checks passed');
})().catch(e=>{console.error(e);process.exit(1)})
