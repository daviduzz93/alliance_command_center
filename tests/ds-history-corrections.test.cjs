const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../site/ds-history-view.js'),'utf8');
const env={ACCDSAutoHistory:require('../site/ds-auto-history')};
vm.runInNewContext(source.replace('root.ACCDSHistoryView={open,','root.projectHistory=projectHistory;root.ACCDSHistoryView={open,'),env);
const event_friday='2026-12-11';
const roster=id=>({starters:['X'],reserves:[id],eligible:['X','Y','Z'],eligibility_complete:true});
const rows=(...data)=>({data});
const entry={id:'match',slot:'A',event_friday,final_roster:roster('Y')};
const input={b:rows(entry),m:rows(),e:rows(),p:rows(),plans:rows(),confirmed:rows(),linked:[],anchors:[],
 registrations:rows(...['X','Y','Z'].map(player_id=>({player_id,event_friday,availability:'a'})))};
test('latest correction updates result, reserve and excluded member without importing scores',()=>{
 for(const revisions of [['10','9'],['9','10']]){
  const c=rows(...revisions.map(revision=>({revision,source:'live',source_id:'match',
   outcome:revision==='10'?'victory':'defeat',final_roster:roster(revision==='10'?'Z':'Y')})));
  const {merged,official}=env.projectHistory({...input,c});
  assert.equal(merged[0].outcome,'victory');
  assert.equal(official.records[0].final_roster.reserves[0],'Z');
  assert.deepEqual(Array.from(official.exclusions,x=>x.player_id),['Y']);
 }
});
test('tactical preview alone does not count towards official rotation',()=>{
 const plans=rows({team:'a',event_friday,plan:roster('Y')});
 const {merged,official}=env.projectHistory({...input,b:rows(),plans,c:rows()});
 assert.equal(merged.length,1);
 assert.equal(official.records.length,0);
 assert.equal(official.exclusions.length,0);
});
