const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
test('train history searches both slots beyond the first eight weeks',()=>{
 const env={window:{},console};
 const src=fs.readFileSync(require('node:path').join(__dirname,'../site/acc-trains.js'),'utf8');
 vm.runInNewContext(src.replace('window.ACCTrains={',`
 window.preview=(query,limit)=>{
  archiveLimit=limit;
  getCtx=()=>({lang:'it',rank:'R4'});
  rules=defRules();
  allRoster=[{id:'test',game_name:'Orione'}];
  assignments=Array.from({length:10},(_,i)=>({train_date:addDays('2026-01-05',7*i),departure:i?1:2,player_id:i?null:'test',criterion:'rotation',status:'assigned'}));
  return trainWeeks(query)
 };
 window.ACCTrains={`),env);
 const first=env.window.preview('',8);
 assert.equal(first.match(/<details/g).length,8);
 assert.match(first,/archive-more/);
 assert.doesNotMatch(first,/Orione/);
 assert.match(env.window.preview('orione',8),/Orione/);
 assert.equal(env.window.preview('',16).match(/<details/g).length,10);
});
