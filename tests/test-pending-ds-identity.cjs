'use strict';
const assert=require('node:assert/strict');
const {project}=require('../site/ds-auto-history.js');
const date='2026-11-13', existing='050044d9-55d2-44d5-8587-fb2bbab0e74c', duplicate='7d21686a-6378-4f1e-bf0a-dce0941a20f4';
const base={
 plans:[{event_friday:date,team:'a',plan:{starters:[{id:existing}],reserves:[]}},{event_friday:date,team:'b',plan:{starters:[{id:'other-player'}],reserves:[]}}],
 registrations:[{event_friday:date,availability:'a',player_id:existing},{event_friday:date,availability:'a',player_id:duplicate}],
 exclusions:[]
};
const link=[{duplicate_id:duplicate,roster_id:existing,status:'pending_confirmation'}];
assert.equal(project(base).exclusions.some(x=>x.player_id===duplicate),true,'without link should flag signup');
assert.equal(project({...base,pendingLinks:link}).exclusions.some(x=>x.player_id===duplicate),false,'confirmed pending request suppresses phantom exclusion');
assert.equal(project({...base,pendingLinks:[{...link[0],status:'rejected'}]}).exclusions.some(x=>x.player_id===duplicate),true,'rejection is not an identity merge');
assert.equal(project({...base,pendingLinks:[{...link[0],duplicate_id:'some-other-account'}]}).exclusions.some(x=>x.player_id===duplicate),true,'only the matching duplicate suppressed');
assert.equal(project({...base,pendingLinks:link,exclusions:[{event_friday:date,player_id:duplicate}]}).exclusions.some(x=>x.player_id===duplicate),false,'previously saved phantom excluded row suppressed');
assert.equal(project({...base,pendingLinks:link,exclusions:[{event_friday:date,player_id:'real-excluded'}]}).exclusions.some(x=>x.player_id==='real-excluded'),true,'unrelated exclusion retained');
console.log('6/6 identity & exclusion regression tests passed');
