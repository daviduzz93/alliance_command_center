const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../site/app.js'),'utf8');
function section(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i);
 assert(i>=0&&j>i);
 return source.slice(i,j);
}
function setup(){
 const requests=[],views=[],saved=[];
 const env={
  user:{id:'demo'},rankingProfile:null,window:{},membersRequest:0,inviteRequest:0,
  localStorage:{removeItem(){}},sessionStorage:{removeItem(){}},ACC_LAST_KEY:'last',ACC_VIEW_KEY:'view',
  sb:{from:()=>({select(){return this},eq(){return this},single(){
   return new Promise((resolve,reject)=>requests.push({ok:id=>resolve({data:{id}}),reject}));
  }})},
  showOnly:id=>views.push(id),accRememberAlliance:()=>saved.push(env.alliance.id),
  document:{dispatchEvent(){}},Event:class {},$:()=>({}),ACC_VALID_PAGES:new Set(['home']),
 };
 for(const key of ['accRefreshWeeklyEvents','accSyncCalendarAccess','inviteControls','showPage','updateUserLabel','loadEmblem','refreshAllianceSettings'])env[key]=()=>{};
 vm.runInNewContext(section('let allianceRequest=','function accReloadPage(')+
   section('async function enterAlliance(','async function renderAllianceChoices('),env);
 return {env,requests,views,saved};
}
for(const staleFirst of [true,false])test('only latest alliance applies, stale response first = '+staleFirst,async()=>{
 const {env,requests,views,saved}=setup();
 const a=env.enterAlliance('A','manager','R4'),b=env.enterAlliance('B','viewer','R2');
 if(staleFirst){requests[0].ok('A');assert.equal(await a,false);assert.deepEqual(views,[])}
 requests[1].ok('B');assert.equal(await b,true);
 if(!staleFirst){requests[0].ok('A');assert.equal(await a,false)}
 assert.deepEqual(saved,['B']);assert.deepEqual(views,['app']);
 assert.equal(env.memberRank,'R2');assert.equal(env.role,'viewer');
});
for(const account of [null,'demo','other'])test('pending selection invalidated after logout, next user = '+account,async()=>{
 const {env,requests,views,saved}=setup();
 const old=env.enterAlliance('A','manager','R4');
 env.accClearNavigation();
 env.user=account?{id:account}:null;
 requests[0].ok('A');
 assert.equal(await old,false);
 assert.deepEqual(views,[]);assert.deepEqual(saved,[]);assert.equal(env.alliance,undefined);
});
test('obsolete network error is ignored but current failure is reported',async()=>{
 const {env,requests}=setup();
 const a=env.enterAlliance('A','manager','R4'),b=env.enterAlliance('B','viewer','R2');
 requests[0].reject(new Error('old'));
 assert.equal(await a,false);
 requests[1].reject(new Error('current'));
 await assert.rejects(b,/current/);
});
test('French registration card describes a single choice',()=>{
 const dict=fs.readFileSync(require.resolve('../site/app-i18n.js'),'utf8');
 assert.match(dict,/"ds-card-registrations-desc": "Choisissez l’équipe A ou l’équipe B selon vos disponibilités\."/);
});
function picker(){
 const ctx=setup(),messages=[];
 Object.assign(ctx.env,{
  alliance:{id:'A'},memberRank:'R2',role:'viewer',returnToApp:true,
  setMsg:(id,text)=>messages.push([id,text]),
  localizedDbError:e=>e.message,$:()=>({scrollIntoView(){}})
 });
 return {...ctx,messages,choose:()=>ctx.env.selectAllianceChoice({alliance_id:'B',rank:'R4',role:'manager'})};
}
test('leaving the picker ignores a late selection or error and preserves the previous rank',async()=>{
 for(const success of [true,false]){
  const {env,requests,views,saved,messages,choose}=picker();
  const pending=choose();
  env.leaveAlliancePicker();
  if(success)requests[0].ok('B');else requests[0].reject(new Error('late'));
  await pending;
  assert.equal(env.alliance.id,'A');assert.equal(env.memberRank,'R2');
  assert.deepEqual(views,[]);assert.deepEqual(saved,[]);
  assert.equal(messages.at(-1)[1],'');
 }
});
test('failed choice reports an inline alert and retry clears it',async()=>{
 const {env,requests,saved,messages,choose}=picker();
 const failed=choose();
 requests[0].reject(new Error('offline'));await failed;
 assert.deepEqual(messages.at(-1),['alliance-choice-msg','offline']);
 assert.equal(env.alliance.id,'A');
 const retry=choose();
 assert.deepEqual(messages.at(-1),['alliance-choice-msg','']);
 requests[1].ok('B');await retry;
 assert.deepEqual(saved,['B']);
});
