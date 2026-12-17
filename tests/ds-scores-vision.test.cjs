const assert=require('node:assert/strict');
const x=require('../site/ds-scores-vision.js');
assert.deepEqual(x.parseText('1 [LADG]take a chill PHIL\n4030767\n2 [LADG]Great Iraq1\n3592738').map(r=>r.score),[4030767,3592738]);
assert.equal(x.parseText('[LADG]Jxmix\n929080')[0].readName,'Jxmix');
assert.equal(x.parsePaste('1; PHIL; 4.030.767\n2; Great Iraq1; 3592738').length,2);
const players=[{id:'x1',game_name:'take a chill PHIL'},{id:'x2',game_name:'Great Iraq1'},{id:'x3',game_name:'Directorul 93'}];
let rows=x.matchPlayers(x.parsePaste('1; PHIL; 4030767\n2; Great Iraq1; 3592738'),players);
assert.deepEqual(rows.map(r=>r.playerId),['x1','x2']);assert(x.validate(rows));
assert(!x.validate([...rows,rows[0]]));
assert.equal(x.matchPlayers([{readName:'Directorul92',rank:3,score:100}],players)[0].playerId,'x3');
console.log('DS OCR parsing and validation PASS');

const mixed='1 [ABC]FintoUno\n2 [XYZ]FintoDue\n1,234,567\n3 [A B C]FintoTre 2.345.678';
assert.deepEqual(x.parseText(mixed,'abc').map(r=>[r.readName,r.score]),[['FintoTre',2345678]]);
assert.deepEqual(x.parseText(mixed).map(r=>r.readName),['FintoDue','FintoTre']);
assert.equal(x.parseText('[ABC]FintoUno\n2 [XYZ]FintoDue\n1234567','ABC').length,0);
assert.equal(x.parsePaste('1; [ABC]FintoUno; 1234567')[0].readName,'FintoUno');
