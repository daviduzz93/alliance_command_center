const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadProjection(){
 const read = name => fs.readFileSync(path.join(__dirname, '../site', name), 'utf8');
 const context = vm.createContext({});
 for(const f of ['ds-auto-history.js','ds-exclusions-view.js']) vm.runInContext(read(f), context);
 const source = read('ds-history-view.js').replace('root.ACCDSHistoryView={open,','root.ACCDSHistoryView={projectHistory,open,');
 vm.runInContext(source, context);
 return context;
}

test('weekly DS summary includes manually documented exclusions without an ACC signup',()=>{
 const context=loadProjection(), date='2026-12-18';
 const players=[{id:'omitted',game_name:'Missed signup'},{id:'assigned',game_name:'Starter'},{id:'reserve',game_name:'Reserve'},{id:'already',game_name:'Signed up'}];
 const event_friday=date;
 const {official}=context.ACCDSHistoryView.projectHistory({
  b:{data:[]},m:{data:[]},c:{data:[]},plans:{data:[]},
  confirmed:{data:[{event_friday,team:'a',lineup:{starters:['assigned'],reserves:['reserve']}}]},
  registrations:{data:[{event_friday,player_id:'already',availability:'a'}]},
  e:{data:['omitted','assigned','reserve','already','omitted'].map(player_id=>({event_friday,player_id}))},
  linked:[],p:{data:players},anchors:[]
 });
 const weeks=context.ACCDSExclusionsView.derive(official.records,official.exclusions,players);
 assert.equal(JSON.stringify(weeks.map(w=>[w.date,w.players.map(p=>p.id)])),JSON.stringify([[date,['omitted','already']]]));
});
