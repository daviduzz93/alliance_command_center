const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const prepare=require('../scripts/prepare-pages.cjs');
const site=path.resolve(__dirname,'../site');
const source=fs.readFileSync(path.join(site,'app.js'),'utf8');

test('startup uses one membership query, with schema fallback only',async()=>{
 const calls=[],responses=[];
 const env={user:{id:'qa'},sb:{from:table=>({select:fields=>({eq:(key,id)=>{
   calls.push({table,fields,key,id});return responses.shift();
 }})})}};
 vm.runInNewContext(source.slice(source.indexOf('async function getMemberships('),source.indexOf('async function enterAlliance(')),env);
 const data=[{alliance_id:'G',rank:'R2',alliance:{id:'G'}}];
 responses.push({data});
 assert.equal(await env.getMemberships(),data);
 assert.equal(calls.length,1);
 assert.match(calls[0].fields,/alliance:alliances\(id,name,server_number\)/);
 responses.push({error:{code:'PGRST200'}},{data:[]});
 await env.getMemberships();
 assert.equal(calls.length,3);
 assert.ok(!calls[2].fields.includes('alliances('));
 responses.push({error:{code:'42501'}});
 await assert.rejects(env.getMemberships(),{code:'42501'});
 assert.equal(calls.length,4);
 assert.ok(calls.every(c=>c.table==='alliance_memberships'&&c.key==='user_id'&&c.id==='qa'));
});

test('Pages reuses only content-versioned assets and preserves source ordering',t=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'acc-assets-'));
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 function build(name,change){
  const dir=path.join(tmp,name);fs.mkdirSync(dir);
  for(const f of fs.readdirSync(site).filter(f=>/\.(css|js)$/.test(f)||['index.html','_headers'].includes(f)))
   fs.copyFileSync(path.join(site,f),path.join(dir,f));
  if(change)fs.appendFileSync(path.join(dir,'app.js'),'\n// updated');
  const files=prepare(dir),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
  const html=read('index.html'),headers=read('_headers');
  assert.match(html,/src="config.js"/);
  assert.doesNotMatch(html,/src="acc-guides\.js/);
  assert.match(headers,/\/\*\.js\n  Cache-Control: public, max-age=0, must-revalidate/);
  assert.match(headers,/\/dist\/\*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable/);
  assert.ok(headers.split(/^\//m).length-1<=25,'_headers rule count stays well below Cloudflare Pages 100-rule limit');
  for(const file of files){
   assert.ok(file.startsWith('dist/acc-'));
   assert.ok(html.includes('"'+file+'"'));
  }
  const css=files.filter(f=>f.endsWith('.css')).map(read).join('\n');
  assert.match(css,/url\(["']?\.\.\/assets\//);
  assert.doesNotMatch(css,/url\(["']?assets\//);
  const main=read(files.find(f=>f.endsWith('.js')&&read(f).includes('/* app.js */')));
  assert.ok(main.indexOf('/* app-i18n.js */')>=0&&main.indexOf('/* app-i18n.js */')<main.indexOf('/* app.js */'));
  return files;
 }
 const old=build('old',false),current=build('current',true);
 assert.equal(current.filter(f=>!old.includes(f)).length,1);
});

test('time zone selector validates external choices without formatting hundreds of known zones',()=>{
 const country={replaceChildren(){},add(){}},zone={replaceChildren(...values){this.options=values}};
 let checks=0;
 const env={window:{},Option:function(label,value){this.value=value},
  document:{getElementById:id=>id==='country'?country:zone},
  Intl:{supportedValuesOf:()=>Array.from({length:400},(_,i)=>'Known/'+i),
   DateTimeFormat:function(lang,opt){
    if(opt){checks++;if(opt.timeZone==='broken')throw Error('unknown')}
    return {resolvedOptions:()=>({timeZone:'Europe/Rome'}),format:()=>''};
   }}};
 vm.runInNewContext(fs.readFileSync(path.join(site,'acc-timezones.js'),'utf8'),env);
 const populate=value=>env.window.ACCTimezones.populate('country','zone','IT',value);
 populate('America/Toronto');
 assert.equal(zone.value,'America/Toronto');
 assert.ok(zone.options.some(o=>o.value===zone.value));
 populate('broken');
 assert.equal(zone.value,'Europe/Rome');
 assert.ok(!zone.options.some(o=>o.value==='broken'));
 assert.ok(checks<=4);
});
