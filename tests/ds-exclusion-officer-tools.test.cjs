const assert = require('node:assert/strict');
const {test} = require('node:test');
const {recentWeeks,currentFriday}=require('../site/ds-exclusions-view.js');
require('../site/ds-history-stats.js');
const {derive}=require('../site/ds-rotation-history.js');
test('bulk copy covers the current DS week plus the prior three calendar weeks, not the last four nonempty weeks',()=>{
 const friday=currentFriday(new Date('2026-12-17T17:36:00Z'));
 assert.equal(friday,'2026-12-18');
 const dates=['2026-12-25','2026-12-18','2026-12-11','2026-11-27','2026-11-20','2026-11-13'];
 const selected=recentWeeks(dates.map(date=>({date})),friday);
 assert.deepEqual(selected.map(w=>w.date),['2026-12-18','2026-12-11','2026-11-27']);
 assert.equal(currentFriday(new Date('2026-12-21T01:59:59Z')),friday);
 assert.equal(currentFriday(new Date('2026-12-21T02:00:00Z')),'2026-12-25');
});
test('a saved exclusion supplies rotation evidence without an ACC registration',()=>{
 const history=derive({friday:'2026-12-25',players:[{id:'p'},{id:'r'}],exclusions:[{event_friday:'2026-12-18',player_id:'p'},{event_friday:'2026-12-18',player_id:'r'}],plans:[{event_friday:'2026-12-18',team:'a',plan:{starters:['s'],reserves:['r']}}]});
 assert.equal(history.stats.get('p').rotationKnownMisses,1);
 assert.equal(history.stats.get('r').activeExclusions,0);
});
