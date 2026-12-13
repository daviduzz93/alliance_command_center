const assert=require('node:assert/strict');
const hist=require('../site/ds-rotation-history.js');
const engine=require('../site/ds-lineups-engine.js');
const friday='2026-11-27';
const people=['BALERION','Fekops','Base64','SoSSaH','SASFR','NickyLarson31','A','B'].map(id=>({id,game_name:id,t1_power:35000000,availability:'b'}));
const item=id=>({id,name:id});
const plans=[
{event_friday:'2026-11-13',team:'a',plan:{starters:[item('A')],reserves:[]}},
{event_friday:'2026-11-13',team:'b',plan:{starters:[item('SASFR')],reserves:[item('Fekops'),item('SoSSaH')]}},
{event_friday:'2026-11-20',team:'a',plan:{starters:[item('A')],reserves:[]}},
{event_friday:'2026-11-20',team:'b',plan:{starters:[item('BALERION'),item('SoSSaH')],reserves:[item('Fekops'),item('SASFR')]}}
];
const exclusions=[{event_friday:'2026-11-13',player_id:'BALERION'},{event_friday:'2026-11-20',player_id:'Base64'}];
const registrations=[...['BALERION','Fekops','SASFR','SoSSaH','Base64'].flatMap(id=>['2026-11-13','2026-11-20'].map(date=>({event_friday:date,player_id:id,availability:'b'})))];
const h=hist.derive({plans,exclusions,registrations,players:people,friday});
assert.equal(h.verifiedPlans,4);
assert.equal(h.stats.get('BALERION').activeExclusions,0,'later starter compensates exclusion');
assert.equal(h.stats.get('Fekops').activeExclusions,0,'reserves are participation');
assert.equal(h.stats.get('Base64').activeExclusions,1,'recent unrecouped exclusion persists');
assert.equal(h.stats.get('SoSSaH').lastFour,2);
assert.equal(h.stats.get('NickyLarson31').eligibleWeeks,0);
assert.equal(h.lastFourComplete,false,'incomplete old weeks preserved but priorities still exist');
const picks=people.map(p=>({...p,...h.stats.get(p.id)}));
const result=engine.makeSingleTeam(picks,'b',{starters:2,reserves:2,mode:'competitive',honorExclusions:true});
assert(result.starters.some(p=>p.id==='Base64')||result.reserves.some(p=>p.id==='Base64'),'uncompensated exclusion prioritized');
console.log('PASS: plans, reserves, compensated exclusions, missing old weeks, prioritized selection');
