const vm=require('vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const coreScript=fs.readFileSync(path.join(__dirname, '..', 'site','acc-vision-import.js'),'utf8');
const context={window:{},console};context.window.window=context.window;vm.createContext(context);vm.runInContext(coreScript,context);
const core=context.window.ACCVisionCore;
function t(text,x,y,w=80){return {text,x,y,w,h:19}}
const tokens=[t('Cerca membri',40,620),t('R4',39,695),t('7/10',560,695),t('Vining',150,766),t('Online',561,766),t('Gestione',540,810),t('Potenza:',150,810),t('291.3M',234,810),t('Lv:32',367,810),t('Boumastic',150,875),t('Online',561,875),t('Potenza:',150,919),t('150.6M',235,919),t('Lv:30',368,919)];
const parsed=core.parseGeometry(tokens,{width:688,height:1536});
assert.equal(parsed.length,2);assert.equal(parsed[0].nickname,'Vining');assert.equal(parsed[0].rank,'R4');assert.equal(parsed[0].powerTotalM,291.3);assert.equal(parsed[0].level,32);assert.equal(parsed[1].nickname,'Boumastic');assert.equal(parsed[1].powerTotalM,150.6);
const roster=[{id:'player1',game_name:'Vining',rank:'R4'},{id:'player2',game_name:'Boumastic',rank:'R4'}];
const batch=core.reconcile([parsed,structuredClone(parsed)],[...roster]);
assert.equal(batch.records.length,2);assert.equal(batch.records[0].rosterId,'player1');assert.equal(batch.duplicateCount,2);
const altered=structuredClone(parsed);altered[0].powerTotalM=280;
const conflict=core.reconcile([parsed,altered],roster);assert.equal(conflict.records.find(x=>x.nickname==='Vining').status,'review');
const unknown=core.reconcile([[{nickname:'Custom warm',powerTotalM:150.2,rank:'R2',level:30}]],roster);assert.equal(unknown.records[0].status,'review');
console.log('Vision core: parsing, HQ, rank, de-duplication, conflicts and unknown members PASS');
const members=[
 {id:'a',game_name:'DeddaDrago',rank:'R3'},
 {id:'b',game_name:'Vining',rank:'R4'},
 {id:'c',game_name:'Solid',rank:'R4'},
 {id:'d',game_name:'Custom warm',rank:'R3'},
 {id:'e',game_name:'ZARI CUST',rank:'R2'}
];
const observation=(nickname)=>({nickname,powerTotalM:150,rank:'R3',level:32});
const unicode=core.reconcile([[observation('DèddaDragó'),observation('Ｖｉｎｉｎｇ'),observation('ꜱᴏʟɪᴅ')]],members);
assert.equal(unicode.records[0].rosterId,'a');
assert.equal(unicode.records[1].rosterId,'b');
assert.equal(unicode.records[2].rosterId,'c');
assert.equal(unicode.records[0].matchMethod,'unicode');
const knownAlias=core.reconcile([[observation('sΦLiD')]],members,[{id:'c',nickname:'sΦLiD'}]);
assert.equal(knownAlias.records[0].rosterId,'c');
assert.equal(knownAlias.records[0].matchMethod,'verified-alias');
const fuzzy=core.reconcile([[observation('Solld')]],members);
assert.equal(fuzzy.records[0].status,'review');
assert.equal(fuzzy.records[0].rosterId,undefined);
const distinct=core.reconcile([[observation('ZARI CUST'),observation('Custom warm')]],members);
assert.equal(distinct.records.length,2);
assert.notEqual(distinct.records[0].rosterId,distinct.records[1].rosterId);
const ambiguous=core.reconcile([[observation('DèddaDragó')]],members.concat({id:'f',game_name:'DêddaDrago'}));
assert.equal(ambiguous.records[0].status,'review');
assert.equal(ambiguous.records[0].rosterId,undefined);
console.log('Unicode: accents, fullwidth, small caps, verified aliases, ambiguous and distinct member cases PASS');
