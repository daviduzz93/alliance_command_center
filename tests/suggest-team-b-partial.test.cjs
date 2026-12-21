const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname, '../site/ds-lineups.js'),'utf8');
const engine=require('../site/ds-lineups-engine.js');
assert.match(src,/const warnings=\[\.\.\.\(suggested\.guaranteeErrors\|\|\[\]\),\.\.\.\(suggested\.warnings\|\|\[\]\)\]\.join/);
assert.doesNotMatch(src,/if\(!suggested\.complete\)\{/);
assert.match(src,/automatic\.disabled=false/);
const rows=Array.from({length:38},(_,i)=>({id:'p'+i,game_name:'p'+i,t1_power:40e6-i*200000,availability:'b',group:i<2?'strong':'rotation',rotationAtRisk:i>29}));
const opts={starters:20,reserves:10,fixedStarters:rows.slice(0,12).map(p=>p.id),fixedReserves:rows.slice(12,15).map(p=>p.id)};
const r=engine.makeSingleTeam(rows,'b',opts);
assert.equal(r.starters.length,20);assert.equal(r.reserves.length,10);
assert.equal(r.addedStarters.length,8);assert.equal(r.addedReserves.length,7);
for(const id of opts.fixedStarters)assert.ok(r.starters.some(p=>p.id===id));
for(const id of opts.fixedReserves)assert.ok(r.reserves.some(p=>p.id===id));
console.log('PASS: team B incomplete preserves manual selections and fills 8+7 vacancies');

const test=require('node:test');
const vm=require('node:vm');
const canApply=vm.runInNewContext(src.slice(src.indexOf('function canApplySuggestion('),src.indexOf('function simpleRenderTeam('))+'\ncanApplySuggestion');
assert.match(src,/if\(!canApplySuggestion\(suggested\)\)/);
for(const side of ['a','b']){
 test('suggestions fill available places for Team '+side,()=>{
  for(let n=1;n<=40;n++){
   const pool=Array.from({length:n},(_,i)=>({id:'m'+i,t1_power:i===n-1?null:50e6-i*1e5,availability:side}));
   const result=engine.makeSingleTeam(pool,side);
   assert.ok(canApply(result),'eligible count '+n);
   assert.equal(result.starters.length,Math.min(n,20));
   assert.equal(result.reserves.length,Math.max(0,Math.min(n-20,10)));
   const ids=new Set([...result.starters,...result.reserves].map(p=>p.id));
   assert.equal(ids.size,Math.min(n,30));
   for(const [id,group] of engine.dynamicGroups(pool)){
    if(group==='core')assert.ok(result.starters.some(p=>p.id===id));
    if(group==='strong')assert.ok(ids.has(id));
   }
  }
 });
}
test('eligible pool excludes other team and preserves pinned roles even with vacant places',()=>{
 const pool=rows.slice(0,20).concat(rows[1],{id:'elsewhere',availability:'a'});
 const result=engine.makeSingleTeam(pool,'b',{fixedStarters:['p12'],fixedReserves:['p14'],excludedIds:['p18']});
 assert.ok(canApply(result));
 assert.equal(result.available,19);
 assert.equal(result.starters.length,18);
 assert.ok(result.starters.some(p=>p.id==='p12'));
 assert.deepEqual(result.reserves.map(p=>p.id),['p14']);
 assert.ok(!canApply({...result,available:20}));
 assert.ok(!canApply({...result,excluded:[rows[18]]}));
});
test('empty pool and core in reserve still block suggestion',()=>{
 assert.ok(!canApply(engine.makeSingleTeam([],'a')));
 const conflict=engine.makeSingleTeam(rows.slice(0,20),'b',{fixedReserves:['p0']});
 assert.ok(conflict.guaranteeErrors.includes('core-locked-in-reserves'));
 assert.ok(!canApply(conflict));
});
