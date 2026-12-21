const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const env={window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../site/acc-history-pages.js'),'utf8'),env);
const read=env.window.ACCReadHistory;

function fixture(size,{cap=500,failAt,exact=true}={}){
 const rows=Array.from({length:size},(_,i)=>({id:i}));
 const calls=[];
 const db={from(table){
  const filters=[],order=[];
  let count;
  return {
   select(fields,opts){count=opts.count;return this},
   eq(k,v){filters.push([k,v]);return this},
   order(k,opts){order.push([k,opts.ascending]);return this},
   range(first,last){
    calls.push({table,first,last,count,filters,order});
    if(first===failAt)return {error:new Error('offline')};
    return {data:rows.slice(first,Math.min(first+cap,last+1)),count:exact&&count?size:null};
   }
  };
 }};
 return {db,calls,rows};
}
test('history reads past a server cap, retaining alliance, event and stable order on every page',async()=>{
 const {db,calls,rows}=fixture(1600,{cap:300});
 const result=await read(db,'team','acc_leaderboard_scores','*',['event_date','player_id'],()=>true,q=>q.eq('event_type','ds'));
 assert.deepEqual(Array.from(result.data),rows);
 assert.deepEqual(calls.map(x=>x.first),[0,300,600,900,1200,1500]);
 assert.equal(calls.filter(x=>x.count==='exact').length,1);
 for(const q of calls){
  assert.deepEqual(q.filters,[['alliance_id','team'],['event_type','ds']]);
  assert.deepEqual(q.order,[['event_date',false],['player_id',false]]);
 }
});
test('failed or obsolete requests never return half a history',async()=>{
 const {db}=fixture(1001,{failAt:500});
 const result=await read(db,'team','trains','*',['train_date'],()=>true);
 assert.equal(result.error.message,'offline');
 assert.equal(result.data,null);
 const other=fixture(501);
 const stale=await read(other.db,'team','trains','*',['train_date'],()=>!other.calls.length);
 assert.equal(stale.data,null);
 assert.equal(other.calls.length,1);
});
test('empty archives and exact page boundaries work without a count',async()=>{
 for(const size of [0,500,501,1000]){
  const {db,rows}=fixture(size,{exact:false});
  const result=await read(db,'team','trains','*',['train_date'],()=>true);
  assert.deepEqual(Array.from(result.data),rows);
 }
});
