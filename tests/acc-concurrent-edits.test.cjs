const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
function fixture(file,key,hook){
 const window={};
 const src=fs.readFileSync(path.join(__dirname,'../site',file+'.js'),'utf8');
 const marker='window.'+key+'={';
 vm.runInNewContext(src.replace(marker,hook+';'+marker),{
  window,console,confirm:()=>true,document:{documentElement:{lang:'it'},addEventListener(){}},Intl
 });
 return window;
}
test('train deletion compares the version for each departure, including null versions',async()=>{
 const w=fixture('acc-trains','ACCTrains',`window.remove=(db,old)=>{
  getCtx=()=>({rank:'R4',userId:'r4',allianceId:'f',lang:'it'});
  getClient=()=>db;assignments=[old];return removeTrain(old.train_date,old.departure)
 }`);
 for(const departure of [1,2])for(const version of [null,'v1'])for(const changed of [true,false]){
  const old={train_date:'2026-12-18',alliance_id:'f',departure,updated_at:version};
  const row={...old,updated_at:changed?'v2':version};
  let deleted=false,selected=false;
  await w.remove({from(table){
   assert.equal(table,departure===1?'acc_train_assignments':'acc_train_second_assignments');
   const filters=[];
   return {delete(){return this},eq(k,v){filters.push([k,v]);return this},is(k,v){return this.eq(k,v)},
    select(){selected=true;deleted=filters.every(([k,v])=>row[k]===v);return {data:deleted?[row]:[]}}};
  }},old);
  assert(selected);
  assert.equal(deleted,!changed);
 }
});
test('all duplicate Excel rows are blocked independently of order',async()=>{
 const w=fixture('roster','ACCRoster',`window.previewRows=records=>{
  context=()=>({rank:'R5',role:'owner',allianceId:'f',lang:'it'});getClient=()=>({});
  items=[{id:'p',game_name:'Demo',rank:'R3',t1_power:20000000,squad_type:'tank'}];
  window.ACCRosterXLSX={importRoster:async()=>records};
  previewExcel=async rows=>{window.preview=rows;return false};return importExcel({})
 }`);
 for(const powers of [[35,40],[40,35]]){
  await w.previewRows(['Demo',' DEMO ','Other'].map((game_name,i)=>({game_name,rank:'R3',t1_power:String(powers[i]||25)})));
  assert.deepEqual(Array.from(w.preview,r=>r.state),['blocked','blocked','new']);
 }
});
