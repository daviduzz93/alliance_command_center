const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync(require.resolve('../site/app.js'), 'utf8');

test('New launches start at Home, reloads remember only this tab and identity', () => {
  const values = new Map();
  const storage = {getItem:k=>values.get(k), setItem:(k,v)=>values.set(k,v)};
  const entry = {type:'navigate'};
  const ctx = {
    user:{id:'u'}, alliance:{id:'a'}, history:{state:null},
    window:{performance:{getEntriesByType:()=>[entry]}},
    localStorage:{getItem:()=>JSON.stringify({userId:'u',allianceId:'a',page:'members'})},
    sessionStorage:storage
  };
  vm.runInNewContext(src.slice(src.indexOf('const ACC_LAST_KEY'),src.indexOf('function showOnboard(')),ctx);
  ctx.accRememberPage('trains');
  assert.equal(ctx.accReloadPage('a'),'home');
  entry.type='reload';
  assert.equal(ctx.accReloadPage('a'),'trains');
  assert.equal(ctx.accReloadPage('b'),'home');
  ctx.history.state={accRoute:true,userId:'u',allianceId:'a',page:'calendar'};
  assert.equal(ctx.accReloadPage('a'),'calendar');
  entry.type='back_forward';
  assert.equal(ctx.accReloadPage('a'),'calendar');
  ctx.user.id='other';
  assert.equal(ctx.accReloadPage('a'),'home');
  ctx.user.id='u';
  entry.type='navigate';
  assert.equal(ctx.accReloadPage('a'),'home');
});
