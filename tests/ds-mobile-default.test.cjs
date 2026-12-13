const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../site/ds-lineups.js'), 'utf8');
const tactical = require('../site/ds-tactical');

function screen() {
  function element(tag) {
    return {tag, children: [], options: [], value: '', append(...items) {this.children.push(...items)},
      add(option) {this.options.push(option)}, replaceChildren() {this.children=[]; this.options=[];this.value=''},
      querySelectorAll() {return []}, setAttribute() {}};
  }
  const fields = Object.fromEntries(['ds-tactical-area','ds-tactical-strategy-a','ds-tactical-strategy-b'].map(id=>[id,element('select')]));
  const window = {ACCTactical:tactical, confirm(){throw Error('must not apply a strategy on render')}};
  const document = {getElementById:id=>fields[id], createElement:element, addEventListener() {}};
  function Option(text,value){Object.assign(this,{textContent:text,value})}
  const apiLine='root.ACCLineups={init,open,reset,translate,load,ensureLoaded,refreshStrategies:translateTactical};';
  assert.ok(source.includes(apiLine));
  vm.runInNewContext(source.replace(apiLine,apiLine+'root.renderAssist=simpleRenderStrategyAssist;'),{window,document,Option});
  return {fields,render:()=>{const host=element('div');window.renderAssist(host);return host.children[0].children[2].children[0]},
    refresh:window.ACCLineups.refreshStrategies};
}

test('new building assignments preselect Squadra Mobile without applying it',()=>{
  const {render,refresh,fields}=screen();
  const select=render();
  assert.equal(select.value,'mobile_disruption');
  assert.equal(select.options.find(o=>o.value===select.value).textContent,'Squadra Mobile');
  refresh();
  assert.equal(fields['ds-tactical-strategy-a'].value,'mobile_disruption');
  assert.equal(fields['ds-tactical-strategy-b'].value,'mobile_disruption');
});

test('manual strategy choices survive rerender and refresh',()=>{
  const {render,refresh,fields}=screen();
  const select=render();
  select.value='balanced'; select.onchange();
  assert.equal(render().value,'balanced');
  refresh();
  fields['ds-tactical-strategy-b'].value='hospital_defense';
  refresh();
  assert.equal(fields['ds-tactical-strategy-b'].value,'hospital_defense');
});
