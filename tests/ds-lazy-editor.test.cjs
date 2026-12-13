const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname, '..', 'site',f),'utf8');

function harness(){
 const scripts=[], timers=new Map();let seq=0, ctx={rank:'R4',allianceId:'first'};
 const doc={documentElement:{lang:'it'},head:{append(s){scripts.push(s)}},
  createElement:tag=>({tag,remove(){this.removed=true}})};
 const sand={document:doc,ACCDSMap:undefined,ACCPreviewReadContext:()=>ctx,
  setTimeout:f=>{timers.set(++seq,f);return seq},clearTimeout:id=>timers.delete(id)};
 const src=read('ds-history-view.js').replace("root.ACCDSHistoryView={open,", "root.fixture={mountHistoryEditor,loadHistoryEditor};root.ACCDSHistoryView={open,");
 vm.runInNewContext(src,sand);return {sand,scripts,timers,reassign:c=>{ctx=c},ctx,
  mount:(row,override=ctx)=>sand.fixture.mountHistoryEditor(row,{final_roster:{starters:['1'],reserves:[]}},[],override,0)};
}
const row=()=>({isConnected:true,nodes:[],append(x){this.nodes.push(x)}});
const drain=()=>new Promise(resolve=>setImmediate(resolve));

test('no legacy map / history editor on initial document; active tactical module stays in place',()=>{
 const html=read('index.html');
 assert.doesNotMatch(html,/<script[^>]+src="(?:ds-map|ds-history-editor)\.js/);
 assert.match(html,/<script[^>]+src="ds-tactical\.js/);
 assert.match(read('ds-lineups.js'),/if\(simpleTab==='team'\)simpleRenderTeam\(rootNode\);else if\(simpleTab==='map'\)simpleRenderMap\(rootNode\)/);
});
test('editor stays unloaded for R1; one request mounts actual editor for officers in both rows',async()=>{
 const h=harness(), a=row(),b=row(),c=row();
 assert.equal(h.scripts.length,0);
 h.mount(c,{...h.ctx,rank:'R1'});assert.equal(h.scripts.length,0);
 h.mount(a);h.mount(b);assert.equal(h.scripts.length,1);
 assert.equal(h.scripts[0].src,'./ds-history-editor.js');
 vm.runInNewContext(read('ds-history-editor.js'),h.sand);
 h.scripts[0].onload();await drain();
 assert.deepEqual(a.nodes.map(x=>x.textContent),['Cambia data','Modifica']);
 assert.deepEqual(b.nodes.map(x=>x.textContent),['Cambia data','Modifica']);
 assert.equal(c.nodes.length,0);
 h.mount(row());assert.equal(h.scripts.length,1);
});
test('switching alliance while loading never mounts stale edit controls',async()=>{
 const h=harness(),a=row();h.mount(a);
 vm.runInNewContext(read('ds-history-editor.js'),h.sand);
 h.reassign({allianceId:'second',rank:'R4'});h.scripts[0].onload();
 await drain();assert.equal(a.nodes.length,0);
});
test('failed or timed out request leaves history available with a retry',async()=>{
 for(const failure of ['network','timer']){
  const h=harness(),a=row();h.mount(a);
  if(failure==='network')h.scripts[0].onerror();else [...h.timers.values()][0]();
  await drain();assert.equal(a.nodes[0].textContent,'Riprova a caricare la modifica');
  a.nodes[0].onclick();assert.equal(h.scripts.length,2);
  vm.runInNewContext(read('ds-history-editor.js'),h.sand);
  h.scripts[1].onload();await drain();
  assert.equal(a.nodes.at(-1).textContent,'Modifica');
 }
});
