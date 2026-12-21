const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname, '../site/ds-lineups.js'),'utf8');
const anchor='root.ACCLineups={init,open,reset,translate,load,ensureLoaded,refreshStrategies:translateTactical};';
function setup(){
 let listener,reads=[],ctx={allianceId:'fixture',rank:'R4',lang:'it'};
 // These scenarios exercise sign-up validation before the Thursday cutoff.
 let now=Date.parse('2026-12-16T12:00:00Z');
 class FixtureDate extends Date {
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
 }
 const status={textContent:""};
 const env={Date:FixtureDate,document:{documentElement:{lang:"it"},addEventListener:(name,fn)=>{if(name==='acc:ds-registrations-updated')listener=fn},getElementById:id=>id==='ds-simple-status'?status:null},console};
 let query=()=>{let resolve;const promise=new Promise(r=>resolve=r);reads.push(resolve);const q={select:()=>q,eq:()=>q,then:promise.then.bind(promise)};return q};
 vm.runInNewContext(source.replace(anchor,anchor+`
 root.fx={
 seed(client,context){getClient=()=>client;getContext=context;week=getWeek();loadedAllianceId='fixture';schedule={server_utc_offset_minutes:-120};allRoster=loaded=[{id:'p1',game_name:'One',availability:'a'},{id:'p2',game_name:'Two',availability:'b'}];signupReviewed=signupStates([{player_id:'p1',availability:'a'},{player_id:'p2',availability:'b'}]);simplePicks={a:new Map([['p1','starter']]),b:new Map([['p2','starter']])};simpleTab='map';generated={result:{events:{a:{starters:[loaded[0]],reserves:[]},b:{starters:[loaded[1]],reserves:[]}}}};tacticalPlans={a:{}};return week;},
 state(){return {tab:simpleTab,a:simplePicks.a.size,b:simplePicks.b.size,generated:!!generated,tactics:!!tacticalPlans,pending:signupPending&&Object.fromEntries(signupPending),error:signupFailed}},
 save:saveBattlePlan, busy:()=>archiveBusy, refresh:syncAvailability,
 eligible:signupEligible,canEdit:side=>battleCanEdit(week,side),
 review:reviewSignups, permit:signupsPermitConfirmation
 };
 `),env);
 const week=env.fx.seed({from:query},()=>ctx);
 return {status,at:stamp=>{now=Date.parse(stamp);env.fx.refresh()},fx:env.fx,ping:(d={})=>listener({detail:{allianceId:'fixture',week,...d}}),reply:(i,data,error=null)=>reads[i]({data,error}),reads,recontext:()=>{ctx={...ctx,allianceId:'other'}}};
}
const old=[{player_id:'p1',availability:'a'},{player_id:'p2',availability:'b'}], newer=[{player_id:'p1',availability:'b'},{player_id:'p2',availability:'a'}];
const tick=()=>new Promise(setImmediate);
const keep={tab:'map',a:1,b:1,generated:true,tactics:true};
const state=(h)=>JSON.parse(JSON.stringify(h.fx.state()));
test('two sign-ups change: no reload and both teams plus tactics remain in memory',async()=>{
 const h=setup();h.ping();await tick();h.reply(0,newer);await tick();
 assert.equal(h.reads.length,1);assert.deepEqual(state(h),{...keep,pending:{p1:'b',p2:'a'},error:false});
});
test('a late response cannot overwrite a more recent registration update',async()=>{
 const h=setup();h.ping();h.ping();await tick();h.reply(1,newer);await tick();h.reply(0,old);await tick();
 assert.deepEqual(state(h).pending,{p1:'b',p2:'a'});
});
test('updates for another alliance are ignored even during a read',async()=>{
 const h=setup();h.ping({allianceId:'wrong'});assert.equal(h.reads.length,0);
 h.ping();await tick();h.recontext();h.reply(0,newer);await tick();assert.equal(state(h).pending,null);
});
test('fresh confirmation check catches a missed live update and guards invalid picks after review',async()=>{
 const h=setup();const pending=h.fx.permit('a',['p1']);await tick();h.reply(0,newer);assert.equal(await pending,false);
 h.fx.review();assert.deepEqual(state(h),{...keep,pending:null,error:false});
 const check=h.fx.permit('a',['p1']);await tick();h.reply(1,newer);assert.equal(await check,false);
 const good=h.fx.permit('a',['p2']);await tick();h.reply(2,newer);assert.equal(await good,true);
});
test('when sign-ups cannot be read, fail safely instead of confirming',async()=>{
 const h=setup();const p=h.fx.permit('a',['p1']);await tick();h.reply(0,null,{message:'offline'});assert.equal(await p,false);
 assert.deepEqual(state(h),{...keep,pending:null,error:true});
});

test('saving the map stops waiting when signups change or another read wins',async()=>{
 for(const overlap of [true,false]){
  const h=setup(),saving=h.fx.save('a');await tick();
  assert.equal(h.fx.busy(),true);
  if(overlap){h.ping();await tick();h.reply(1,old);await tick()}
  h.reply(0,newer);await saving;
  assert.equal(h.fx.busy(),false);
  assert.match(h.status.textContent,overlap?/Riprova/:/Aggiorna disponibilità/);
  assert.deepEqual(state(h),{...keep,pending:overlap?null:{p1:'b',p2:'a'},error:false});
 }
});
test('editor stays open across cutoff and each team locks at its own start',async()=>{
 const h=setup();
 h.at('2026-12-17T01:59:59Z');assert(!h.fx.eligible('p2','a'));
 h.at('2026-12-17T02:00:00Z');assert(h.fx.eligible('p2','a'));
 const check=h.fx.permit('a',['p2']);await tick();h.reply(0,old);assert(await check);
 h.at('2026-12-18T11:00:00Z');assert(!h.fx.canEdit('a'));assert(h.fx.canEdit('b'));
 assert(h.fx.eligible('p1','b'));
 h.at('2026-12-18T20:00:00Z');assert(!h.fx.canEdit('b'));
 assert.deepEqual(state(h),{...keep,pending:null,error:false});
});
test('lock-only updates switch the manual pool without rebuilding tactics',async()=>{
 const h=setup();
 h.ping({locked:true});await tick();h.reply(0,old);await tick();
 assert(h.fx.eligible('p2','a'));
 h.ping({locked:false});await tick();h.reply(1,old);await tick();
 assert(!h.fx.eligible('p2','a'));assert.deepEqual(state(h),{...keep,pending:null,error:false});
});

test('resume only compatible picks with matching revisions for both resources',()=>{
 const env={console,document:{addEventListener(){},getElementById:()=>null}};
 vm.runInNewContext(source.replace(anchor,anchor+`
 root.resume=(draft)=>{
  loadedAllianceId='fixture';week=getWeek();battleRevisionIdentity='fixture|'+week;
  battleCanEdit=()=>true;
  allRoster=loaded=[{id:'one',availability:'both'},{id:'two',availability:'b'}];
  confirmedRevision={a:1,b:0};battleRevisions={a:2,b:0};
  simplePicks.b=new Map([['two','starter']]);
  return canAutoResume(draft)
 };`),env);
 const a={availability:'[]',picks:[['one','reserve']],confirmedRevision:1,battleRevision:2};
 const check=patch=>env.resume({sides:{a:{...a,...patch}}});
 assert.equal(check({}),true);
 for(const patch of [{availability:'changed'},{confirmedRevision:0},{battleRevision:1},{plan:{}},{picks:[]},
  {picks:[['missing','starter']]},{picks:[['one','starter'],['one','reserve']]},{picks:[['two','starter']]}]){
   assert.equal(check(patch),false);
 }
 assert.equal(env.resume({sides:{a,b:{...a,confirmedRevision:0,battleRevision:0}}}),false);
});
test('DS version check catches remote creation, edits and deletion without mutating local state',()=>{
 const env={};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../site/ds-sync.js'),'utf8'),env);
 const local={lineups:{a:1,b:0},plans:{a:0,b:2}};
 const changes=env.ACCDSSync.diff(local,[{data:[{team:'a',revision:2},{team:'b',revision:1}]},{data:[]}]);
 assert.equal(JSON.stringify(changes),JSON.stringify([{index:0,side:'a'},{index:0,side:'b'},{index:1,side:'b'}]));
 assert.equal(local.lineups.a,1);
 assert.throws(()=>env.ACCDSSync.diff({...local,plans:{}},[{data:[]},{data:[]}]));
});
test('a late preflight reports the newer pending signups instead of a network error',async()=>{
 const h=setup(),saving=h.fx.save('a');await tick();
 h.ping();await tick();h.reply(1,newer);await tick();h.reply(0,old);await saving;
 assert.match(h.status.textContent,/Aggiorna disponibilità/);
 assert.equal(h.fx.busy(),false);
 assert.deepEqual(state(h),{...keep,pending:{p1:'b',p2:'a'},error:false});
});
