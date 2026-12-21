const assert=require('node:assert/strict');
const engine=require('../site/ds-lineups-engine.js');
// Snapshot drawn from TEST database 2026-11-27: T1 and prior saved plan participation.
// Simulation of documented prior participation, without assuming future signups.
const rows=[
['Vining',51.4,3,2],['Vigo phoenix wolf',46,2,2],['Solid',41.04,2,2],['joleenzy',40.88,3,2],['lucho656565656565',39.7,3,2],['Costi19',38.5,2,2],['daviduzz',37,2,2],['k O b U',36.12,2,2],['MonkeyDnika',36,3,2],['Base64',35.57,3,1],['LouxX',35.5,3,2],['ilaugh',35.01,2,2],['Johannes シ',34.7,0,0],['crEA',34.3,3,1],['Dottor Serpente',34.23,3,1],['GEORGE',34.2,3,2],['Jxmixx',34,3,1],['BananaGiò',33.8,3,1],['ayron nail',33.57,1,1],['Luli1108',33,0,0],['Knine911',32.73,2,1],['Valtordu',32.7,2,1],['zefgris',32.68,3,1],['Pixie',32.6,2,2],['1stFight',32.45,3,2],['YuriyRP',31.96,2,1],['Codex1926',31.77,3,2],['toretto111084',31.68,3,2],['Fekops',30.27,3,2],['SoSSah',30.07,3,2],['NickyLarson31',30,0,0],['WesaDjango',29.39,2,1],['SASFR',28.15,3,2],['Poupette Clara',27,2,2],['Horiale',26.44,3,1],['yflame',0,1,1],['Rocket36220',0,1,1],['BALERION',0,2,1]];
const players=rows.map(([name,power,registered,called],i)=>({id:'p'+i,game_name:name,availability:'b',t1_power:power*1e6,group:'rotation',rotationAtRisk:registered>called,rotationKnownMisses:registered-called,rotationDeficit:registered>called?1:0,lastDsRole:(i%2?'reserve':'starter')}));
const r=engine.makeSingleTeam(players,'b');
const selected=[...r.starters,...r.reserves];const names=new Set(selected.map(x=>x.game_name));
console.log(JSON.stringify({strong:[...players].sort((a,b)=>b.t1_power-a.t1_power).slice(0,12).map(p=>({name:p.game_name,selected:names.has(p.game_name)})),atRiskExcluded:r.atRiskExcluded.map(p=>p.game_name),errors:r.guaranteeErrors,counts:r.groupComposition,starter:r.starters.length,reserve:r.reserves.length},null,2));
assert.deepEqual(r.groupComposition,{core:3,strong:6,rotation:21});
assert.equal(selected.length,30);
for(const n of ['Vining','Vigo phoenix wolf','Solid','joleenzy','daviduzz','LouxX'])assert.ok(names.has(n),'unexpected Strong excluded: '+n);
assert.equal(r.atRiskExcluded.length,0,'documented 3/4 priority must not be ignored');
