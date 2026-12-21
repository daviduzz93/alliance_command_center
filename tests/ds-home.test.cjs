const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../site/ds-registrations.js'), 'utf8');
const day = '2026-12-25';

function setup(side, {linked=true,locked=false,failed=false}={}) {
  const env = {
    window:{ACCTimezones:{valid:zone=>zone==='Asia/Tokyo'}},
    document:{getElementById:()=>null}, Intl, Date
  };
  const ctx={allianceId:'alliance',userId:'account',lang:'it',timeZone:'Asia/Tokyo'};
  const db={from(table){
    const filters={};
    return {
      select(){return this},
      eq(k,v){filters[k]=v;return this},
      is(k,v){return this.eq(k,v)},
      maybeSingle(){
        if(table==='alliance_members'){
          assert.deepEqual(filters,{alliance_id:'alliance',acc_user_id:'account',archived_at:null});
          return {data:linked?{id:'player'}:null};
        }
        assert.ok(linked);
        if(table==='acc_ds_week_locks'){
          assert.deepEqual(filters,{alliance_id:'alliance',event_friday:day});
          return {data:locked?{locked_at:'test'}:null};
        }
        assert.equal(table,'acc_ds_registrations');
        assert.deepEqual(filters,{alliance_id:'alliance',event_friday:day,player_id:'player'});
        return failed?{error:new Error('offline')}:{data:side?{availability:side}:null};
      }
    };
  }};
  env.ctx=ctx;env.db=db;
  vm.runInNewContext(source.replace('root.ACCDS={','getContext=()=>ctx;getClient=()=>db;root.ACCDS={'),env);
  return env.window.ACCDS.homeSignup(day);
}

test('Home shows the saved DS team with the local date even after closure',async()=>{
  const a=await setup('a');
  assert.equal(a.team,'Team A');
  assert.equal(a.server,'Ora server: 09:00');
  assert.equal(a.local,'Ora locale: 20:00');
  const b=await setup('b',{locked:true});
  assert.equal(b.locked,true);
  assert.equal(b.team,'Team B');
  assert.equal(b.server,'Ora server: 18:00');
  assert.match(b.local,/05:00 · sab.*26.*dic/);
});

test('Home does not infer a DS team from missing, cancelled or unreadable records',async()=>{
  assert.equal(await setup('a',{linked:false}),null);
  for(const value of [null,'none','both'])assert.equal((await setup(value)).team,undefined);
  await assert.rejects(setup('a',{failed:true}),/offline/);
});
