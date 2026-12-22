// Run only on a disposable deployment copy. Keep the original module files
// for dynamic loads, old tabs and debugging. Never cache config or user data.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');

function prepare(dir){
 const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
 const write=(name,data)=>fs.writeFileSync(path.join(dir,name),data);
 let html=read('index.html'),headers=read('_headers');
 const emitted=[];
 function emit(ext,body){
   if(ext==='js')new vm.Script(body);
   const name='acc-'+crypto.createHash('sha256').update(body).digest('hex').slice(0,20)+'.'+ext;
   emitted.push(name);
   write(name,body);
   return name;
 }
 // Only combine adjacent classic scripts with identical execution order.
 // Preserve separate parser-blocking and deferred groups and CSS cascade.
 for(const attr of [' defer','']){
   const tag='<script'+attr+' src="(?!config\\.js)[\\w-]+\\.js(?:\\?[^"]*)?"></script>';
   html=html.replace(new RegExp('(?:'+tag+'\\s*)+','g'),group=>{
     const files=[...group.matchAll(/src="([\w-]+\.js)/g)].map(m=>m[1]);
     const body=files.map(name=>'/* '+name+' */\n'+read(name)).join('\n;\n');
     return '<script'+attr+' src="'+emit('js',body)+'"></script>\n';
   });
 }
 html=html.replace(/(?:<link rel="stylesheet" href="[\w-]+\.css(?:\?[^"]*)?">\s*)+/g,group=>{
   const body=[...group.matchAll(/href="([\w-]+\.css)/g)].map(m=>read(m[1])).join('\n');
   return '<link rel="stylesheet" href="'+emit('css',body)+'">\n';
 });
 // Avoid overlapping Cache-Control rules on Pages. Keep revalidation for
 // every mutable JS/CSS file, including the service worker and lazy modules.
 for(const ext of ['js','css']){
   const rule='/*.'+ext+'\n  Cache-Control: public, max-age=0, must-revalidate';
   if(!headers.includes(rule))throw Error('Missing cache rule for '+ext);
   const mutable=fs.readdirSync(dir).filter(f=>f.endsWith('.'+ext)&&!emitted.includes(f)&&f!=='acc-push-sw.js');
   headers=headers.replace(rule,mutable.sort().map(f=>rule.replace('*.'+ext,f)).join('\n\n'));
 }
 if(!emitted.length||headers.split(/^\//m).length-1+emitted.length>100)throw Error('Invalid Pages header count');
 for(const name of emitted)headers+='\n/'+name+'\n  Cache-Control: public, max-age=31536000, immutable\n';
 write('_headers',headers);
 write('index.html',html);
 return emitted;
}
module.exports=prepare;
if(require.main===module)console.log(prepare(process.argv[2]));
