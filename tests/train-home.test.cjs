const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../site/acc-trains.js'),'utf8');
const me={player_id:'mine',status:'assigned'},other={player_id:'other',status:'assigned'};
async function notice(rank,first,second,member={id:'mine'}){
 const env={window:{},console};
 vm.runInNewContext(source,env);
 const db={from(table){
  const values={acc_train_assignments:first,acc_train_second_assignments:second,alliance_members:member};
  const filters={};
  return {select(){return this},eq(k,v){filters[k]=v;return this},is(k,v){return this.eq(k,v)},maybeSingle(){
   assert.ok(Object.hasOwn(values,table));
   assert.deepEqual(filters,table==='alliance_members'?{alliance_id:'a',acc_user_id:'u',archived_at:null}:{alliance_id:'a',train_date:'2026-12-20'});
   return values[table]==='error'?{error:{code:'offline'}}:{data:values[table]};
  }};
 }};
 vm.runInNewContext("Date.now=()=>Date.parse('2026-12-21T01:59:00Z');",env);
 // Supply the public init context without a browser or database.
 env.document={getElementById:()=>null};
 env.window.ACCTrains.init({context:()=>({rank,allianceId:'a',userId:'u'}),client:()=>db});
 return JSON.parse(JSON.stringify(await env.window.ACCTrains.todayNotice()));
}
test('Home members only see their own saved trains',async()=>{
 for(const r of ['R1','R2','R3']){
  assert.equal(await notice(r,null,null),null);
  assert.equal(await notice(r,other,other),null);
  assert.equal(await notice(r,me,null,null),null);
  assert.equal(await notice(r,{...me,status:'cancelled'},null),null);
  assert.deepEqual(await notice(r,null,me),{mine:[2],missing:[]});
  assert.deepEqual(await notice(r,me,me),{mine:[1,2],missing:[]});
 }
});
test('Home officers see missing drivers without treating failed reads as empty',async()=>{
 for(const r of ['R4','R5']){
  assert.deepEqual(await notice(r,null,null),{mine:[],missing:[1,2]});
  assert.deepEqual(await notice(r,other,null),{mine:[],missing:[2]});
  assert.deepEqual(await notice(r,null,me),{mine:[2],missing:[1]});
  assert.equal(await notice(r,other,other),null);
  assert.equal(await notice(r,'error',other),null);
 }
});
