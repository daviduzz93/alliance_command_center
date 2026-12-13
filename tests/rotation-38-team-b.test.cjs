const assert=require('node:assert/strict');
const {makeSingleTeam}=require('../site/ds-lineups-engine.js');
const players=Array.from({length:38},(_,i)=>({id:`p${i}`,game_name:`Player ${i}`,availability:'b',group:'rotation',t1_power:40000000-i*400000,lastFourComplete:false,activeExclusions:i>=35?1:0,rotationDeficit:i>=30?1:0}));
const proposal=makeSingleTeam(players,'b',{starters:20,reserves:10,honorExclusions:true,mode:'balanced'});
assert.equal(proposal.starters.length,20);
assert.equal(proposal.reserves.length,10);
assert.equal(proposal.excluded.length,8);
for(let i=35;i<38;i++)assert([...proposal.starters,...proposal.reserves].some(p=>p.id===`p${i}`),'recent exclusions must have priority');
console.log('PASS 38 candidates / 20 starters / 10 reserves / 8 excluded; recent exclusions prioritized');
