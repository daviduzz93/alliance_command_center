/* ACC v5.09 — graphical Desert Storm battle plan. Canvas is both preview and export source. */
(function(root){'use strict';
const W=1200, P=46, GOLD='#ff963e', BG='#171717', PANEL='#252525', GREY='#b9b9b9', WHITE='#f5f5f5';
const TIMING={it:['0–10 min','Dal minuto 10','Ultimi 5 min · se necessario','Titolari','Riserve'],en:['0–10 min','From minute 10','Last 5 min · if needed','Starters','Reserves'],fr:['0–10 min','À partir de 10 min','5 dernières min · si nécessaire','Titulaires','Réserves'],es:['0–10 min','Desde el minuto 10','Últimos 5 min · si es necesario','Titulares','Reservas'],de:['0–10 Min','Ab Minute 10','Letzte 5 Min · falls nötig','Starter','Reserve']};
function rounded(ctx,x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()}
function font(ctx,size,weight='400'){ctx.font=weight+' '+size+'px system-ui, -apple-system, Segoe UI, sans-serif'}
function lines(ctx,text,maxWidth){const out=[];for(const para of String(text||'').split('\n')){if(!para.trim()){out.push('');continue}let row='';for(const word of para.split(/\s+/)){const candidate=row?row+' '+word:word;if(ctx.measureText(candidate).width>maxWidth&&row){out.push(row);row=word}else row=candidate}out.push(row)}return out}
function write(ctx,text,x,y,width,size=20,color=WHITE,weight='400',lineHeight=29){font(ctx,size,weight);ctx.fillStyle=color;const chunks=lines(ctx,text,width);for(const row of chunks){ctx.fillText(row,x,y);y+=lineHeight}return y}
function ordered(groups){return Object.entries(groups||{}).sort((a,b)=>{const k=['Strikers','Hospital I','Hospital II','Hospital III','Hospital IV','Info Center','Science Hub','Oil Refinery I','Oil Refinery II','Nuclear Silo','Arsenal','Mercenary Factory','Supply Boxes'];return (k.indexOf(a[0])<0?999:k.indexOf(a[0]))-(k.indexOf(b[0])<0?999:k.indexOf(b[0]))})}
function draw(canvas,model){if(!canvas||!model)return;const lang=TIMING[model.language]?model.language:'it',tr=TIMING[lang];const ctx=canvas.getContext('2d');if(!ctx)return;
// First pass builds layout using the real canvas font metrics; second pass paints at its final height.
function paint(measure){let y=48;const x=P,cw=W-2*P,gap=14,col=(cw-gap)/2;
const fill=(a,b,c,d,e)=>{if(!measure)rounded(ctx,a,b,c,d,12,e)};
function heading(label,time,n){if(!measure){rounded(ctx,x,y,38,36,6,GOLD);write(ctx,String(n).padStart(2,'0'),x+9,y+26,30,18,BG,'700',24);write(ctx,label,x+52,y+25,805,23,WHITE,'700',30);font(ctx,16,'500');ctx.fillStyle=GREY;ctx.textAlign='right';ctx.fillText(time,W-P,y+24);ctx.textAlign='left'}y+=53}
function singleCard(name,names,xx,yy,ww){font(ctx,19,'400');const body=lines(ctx,names.join(', ')||'—',ww-32),h=55+body.length*28;if(!measure){fill(xx,yy,ww,h,PANEL);write(ctx,name,xx+16,yy+27,ww-32,19,GOLD,'700',27);write(ctx,names.join(', ')||'—',xx+16,yy+56,ww-32,19,WHITE,'400',28)}return h}
function cards(groups,two){const entries=ordered(groups);if(!entries.length){y+=32;if(!measure)write(ctx,model.none||'—',x,y-8,cw,18,GREY);return}if(two){const left=entries.filter((_,i)=>i%2===0),right=entries.filter((_,i)=>i%2===1);let a=y,b=y;for(const [n,arr] of left)a+=singleCard(n,arr,x,a,col)+gap;for(const [n,arr] of right)b+=singleCard(n,arr,x+col+gap,b,col)+gap;y=Math.max(a,b)-gap}else{for(const [n,arr] of entries)y+=singleCard(n,arr,x,y,cw)+gap;y-=gap}}
function note(text){if(!text)return;font(ctx,18,'400');const wrapped=lines(ctx,text,cw-42),h=27*wrapped.length+30;if(!measure){fill(x,y,cw,h,'#30251c');write(ctx,text,x+19,y+30,cw-40,18,'#f2d8bf','400',27)}y+=h}
if(!measure){ctx.fillStyle=BG;ctx.fillRect(0,0,W,canvas.height);write(ctx,'ALLIANCE COMMAND CENTER · DESERT STORM',x,y+12,cw,17,GOLD,'700',25)}y+=38;
if(!measure)write(ctx,model.title,x,y+36,cw,38,WHITE,'700',46);y+=66;
if(!measure){write(ctx,(model.alliance||'ACC')+' · TEAM '+model.side+' · '+(model.date||''),x,y+8,cw,20,GREY,'500',28);write(ctx,tr[3]+' '+model.starterCount+'   ·   '+tr[4]+' '+model.reserveCount,x,y+41,cw,18,GOLD,'600',26)}y+=76;
if(!measure){ctx.strokeStyle='#404040';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-P,y);ctx.stroke()}y+=28;
heading(model.phase1,tr[0],1);cards(model.first,true);y+=28;
if(!measure){ctx.strokeStyle='#404040';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-P,y);ctx.stroke()}y+=24;
heading(model.phase2,tr[1],2);cards(model.second,false);y+=27;
if(model.optional){if(!measure){ctx.strokeStyle='#404040';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-P,y);ctx.stroke()}y+=25;heading(model.phase3,tr[2],3);cards(model.third,false);y+=13;note(model.condition);y+=22}
if(!measure){ctx.strokeStyle='#404040';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-P,y);ctx.stroke()}y+=28;
if(!measure)write(ctx,model.reservesTitle+' · '+model.reserveCount,x,y+12,cw,23,GOLD,'700',30);y+=35;
const reserves=model.reserves||[];font(ctx,19,'400');const reserveText=reserves.join(', ')||'—';const reserveLines=lines(ctx,reserveText,cw-44);font(ctx,17,'400');const readyLines=lines(ctx,model.ready,cw-44);const rh=36+reserveLines.length*29+14+readyLines.length*25+20;if(!measure){fill(x,y,cw,rh,PANEL);let q=write(ctx,reserveText,x+21,y+32,cw-44,19,WHITE,'400',29)+9;write(ctx,model.ready,x+21,q+2,cw-44,17,'#e3e3e3','400',25)}y+=rh+20;
note(model.note);y+=37;
if(!measure){font(ctx,15,'500');ctx.fillStyle=GREY;ctx.textAlign='right';ctx.fillText('ACC · BATTLE PLAN',W-P,y-6);ctx.textAlign='left'}return y+10}
canvas.width=W;canvas.height=100;const h=Math.min(18000,Math.ceil(paint(true)));canvas.height=h;paint(false);canvas.setAttribute('aria-label',model.title+' · TEAM '+model.side);return h}
function download(canvas,type,filename){const mime=type==='jpg'?'image/jpeg':'image/png';const href=canvas.toDataURL(mime,type==='jpg'?0.94:undefined);const a=document.createElement('a');a.href=href;a.download=filename+'.'+(type==='jpg'?'jpg':'png');document.body.append(a);a.click();a.remove()}
root.ACCBattlePlanImage={draw,download};
})(window);
