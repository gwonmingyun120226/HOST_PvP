(function installV32(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const hp=path.join(__dirname,'HOST_PvP.html'),wp=path.join(__dirname,'world.js'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),world=fs.readFileSync(wp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('INTEGRATED STORAGE · V32'))return;if(!html.includes('RESEARCH INTERIORS · V30'))throw Error('V30 required');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('V32 anchor '+a.slice(0,130));return s.replace(a,()=>b);}
const H=(a,b)=>{html=exact(html,a,b);};
function relocateV32(rings){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],walk=t=>t===0||t===3||t===4;
 function flood(r){let n=r.size,g=r.grid,q=[6*n+Math.floor(r.lifts[0])],seen=new Set(q);for(let i=0;i<q.length;i++){let k=q[i],x=k%n,y=Math.floor(k/n);for(let [dx,dy] of dirs){let a=x+dx,b=y+dy;if(!r.complex)a=(a+n)%n;if(a<0||a>=n||b<0||b>=13||!walk(g[b][a]))continue;let z=b*n+a;if(!seen.has(z)){seen.add(z);q.push(z);}}}return seen;}
 function access(r,s,seen){let x=Math.floor(s.x),y=Math.floor(s.y),sign=s.r.y0===1?1:-1;return seen.has((y+sign)*r.size+x);}
 for(let r of rings){let g=r.grid,n=r.size;for(let a of r.rooms)if(a.kind==='lobby')g[a.y0===1?2:10][a.x0+4]=2;
  let seen=flood(r),protectedSpots=r.spots.filter(s=>access(r,s,seen));
  for(let a of r.rooms){if(a.kind==='medbay'||a.kind==='hall')continue;let up=a.y0===1,sg=up?1:-1,back=up?1:11,inner=back+sg,left=a.x0+(r.complex?1:0),right=a.x1-1-(r.complex?1:0),list=r.spots.filter(s=>s.r===a);
   for(let [si,s] of list.entries()){let ox=Math.floor(s.x),oy=Math.floor(s.y);if(g[oy][ox]!==2||list.some(q=>q!==s&&Math.floor(q.x)===ox&&Math.floor(q.y)===oy))continue;
    let backup=[s.x,s.y],preferred=s.kind==='cabinet'?left:right;
    g[oy][ox]=0;
    let cand=[];
    for(let y of [back,inner])for(let x=left;x<=right;x++){if(g[y][x]!==0||g[y+sg]?.[x]!==0||Math.abs(x-a.doorX)<1)continue;
     if(list.some(q=>q!==s&&Math.floor(q.x)===x&&Math.floor(q.y)===y))continue;
     if(s.kind==='cabinet'&&Math.min(x-left,right-x)>1)continue;
     let score=(y===back?0:30)+Math.abs(x-preferred)*4+(s.kind==='drawer'&&si>1?Math.abs(x-ox)*3:0);cand.push({x,y,score});}
    cand.sort((a,b)=>a.score-b.score||a.x-b.x);
    let moved=false;
    for(let c of cand){g[c.y][c.x]=2;s.x=c.x+.5;s.y=c.y+.5;let next=flood(r),key=c.y*n+c.x;
     if(!access(r,s,next)||protectedSpots.some(q=>!access(r,q,next))||[...seen].some(k=>k!==key&&!next.has(k))){g[c.y][c.x]=0;continue;}
     // Keep the cabinet exit at least a player radius away from every obstruction.
     if(s.kind==='cabinet'&&g[c.y+sg][c.x]!==0){g[c.y][c.x]=0;continue;}
     seen=next;moved=true;break;
    }
    if(!moved){s.x=backup[0];s.y=backup[1];g[oy][ox]=2;}
   }
  }
 }
}
const shared=relocateV32.toString()+'\n';
H('function layoutV30(rings){',shared+'function layoutV30(rings){');world=exact(world,'function layoutV30(rings){',shared+'function layoutV30(rings){');
H('layoutV30(rings);','relocateV32(rings);layoutV30(rings);');world=exact(world,'layoutV30(rings);','relocateV32(rings);layoutV30(rings);');
// Favor real work areas next to the matching searchable unit, not a separate identical cabinet.
for(let [a,b] of [["office:['desk','filing','chair','plant']","office:['desk','chair','plant','filing']"],["cafeteria:['counter','vending','table','chair_dine']","cafeteria:['vending','table','chair_dine','counter']"]]){let sa=JSON.stringify(a);}
// JSON literal inserted by V30: use exact key strings to adjust ordering consistently.
for(let [a,b] of [['"office":["desk","filing","chair","plant"]','"office":["desk","chair","plant","filing"]'],['"cafeteria":["counter","vending","table","chair_dine"]','"cafeteria":["vending","table","chair_dine","counter"]']]){H(a,b);world=exact(world,a,b);}
const code=`
function storageProfileV32(s){
 let kind=s.r?.kind||'office',style=DRAWER_STYLE_V30[kind]||'file',type=kind==='cafeteria'?'kitchen':style==='file'?'desk':style==='lab'?'labbench':style==='tool'?'toolbench':style==='cargo'?'cases':style==='control'?'console':'medical';
 if(kind==='locker'||kind==='observe'||kind==='lobby')type='file';
 let xs=type==='kitchen'?[-.29,0,.29]:type==='desk'?[-.22,-.22,-.22]:type==='labbench'||type==='toolbench'?[.20,.20,.20]:[0,0,0];
 let ys=type==='kitchen'?[1.47,1.47,1.47]:type==='cases'?[.18,.42,.66]:type==='medical'?[.20,.46,.72]:[.19,.405,.62];
 let width=type==='kitchen'?.265:type==='desk'||type==='labbench'||type==='toolbench'?.40:type==='cases'?.70:.60,depth=type==='cases'?.54:.40,height=type==='kitchen'?.34:type==='cases'||type==='medical'?.215:.18;
 return {type,style,xs,ys,width,depth,height};
}
function drawStorageV32(a,spot,rot,add){
 const p=storageProfileV32(spot),{type,style,xs,ys,width:w,depth:d,height:h}=p,body='drawer30_'+style+'_body',face='drawer30_'+style+'_face',trim='drawer30_'+style+'_trim',xx=spot.x,zz=spot.y-6.5;
 const part=(kind,x,y,z,W,H,D,slot=-1,pick=true)=>add(kind,xx+x*Math.cos(rot)+z*Math.sin(rot),zz-x*Math.sin(rot)+z*Math.cos(rot),rot,W,H,D,y,slot>=0?{drawerSpot:spot,drawerSlot:slot,pickSpot:spot}:pick?{pickSpot:spot}:{});
 const box=(k,x,y,z,W,H,D)=>part(k,x,y,z,W,H,D,-1);
 const work=type==='desk'||type==='labbench'||type==='toolbench';
 let cx=xs[0],top=ys[2]+h/2+.025,low=ys[0]-h/2-.025;
 if(type==='kitchen'){
  // Real lower worktop, backsplash and a separate three-bin overhead cabinet. Upper bins are searchable.
  box(body,0,.39,-.07,.91,.78,.58);box(trim,0,.805,-.05,.95,.065,.64);
  box(face,0,.38,.232,.84,.67,.035);box(trim,0,.10,.253,.83,.07,.027);
  for(let x of [-.22,.22])box('drawerhandle',x,.58,.265,.15,.028,.045);
  box(body,0,1.04,-.33,.91,.43,.08);box(trim,0,1.47,-.31,.92,.39,.18);
  box(body,0,1.665,-.10,.92,.045,.46);box(body,0,1.275,-.10,.92,.045,.46);
  for(let x of [-.445,-.145,.145,.445])box(body,x,1.47,-.10,.03,.37,.43);
  box('drawer30_label',-.23,.848,-.12,.22,.02,.22);
 }else{
  const span=work?w+.06:w+.10,mid=(top+low)/2,hh=top-low;
  for(let sign of [-1,1])box(body,cx+sign*(span/2-.023),mid,0,.046,hh,d+.05);
  box(body,cx,mid,-d/2,span,hh,.04);box(trim,cx,low,0,span,.055,d+.05);
  if(work){
   let other=-Math.sign(cx)*.40;box(body,other,.40,0,.055,.78,.47);box(trim,0,.786,0,.94,.066,.58);box(body,0,.69,-.235,.90,.13,.035);
   if(type==='desk'){box('drawer30_label',.21,.828,.02,.24,.018,.21);box(trim,.20,1.01,-.17,.26,.30,.055);box(body,.20,.84,-.17,.07,.10,.12);}
   if(type==='labbench'){for(let i=0;i<3;i++){box(trim,-.26+i*.095,.895,-.12,.058,.14,.058);box('drawer30_label',-.26+i*.095,.978,-.12,.048,.028,.048);}box(body,-.28,.843,.065,.24,.055,.17);}
   if(type==='toolbench'){box(body,0,1.05,-.24,.90,.46,.045);for(let j=0;j<5;j++)box(trim,-.36+j*.17,1.07,-.20,.035,.23,.04);}
  }else{box(body,cx,top,0,span,.05,d+.05);if(type==='medical'){box(trim,0,.94,-.13,.64,.18,.14);box('drawer30_label',0,.94,-.05,.20,.08,.02);}if(type==='console'){box(body,0,.94,-.12,.69,.24,.28);box(trim,0,.95,.035,.55,.16,.027);for(let j=0;j<3;j++)box('drawer30_label',-.18+j*.18,.95,.054,.09,.035,.009);}}
 }
 for(let i=0;i<3;i++){let x=xs[i],y=ys[i],z=type==='kitchen'?-.10:0,front=z+d/2;
  part('drawertray',x,y-h*.40,z,w-.045,.027,d-.04,i);
  for(let s of [-1,1])part('drawertray',x+s*(w/2-.026),y-.015,z,.028,h*.72,d-.06,i);
  part('drawertray',x,y-.015,z-d/2+.025,w-.044,h*.72,.03,i);
  part(face,x,y,front,w-.015,h,.045,i);
  if(type==='cases'){for(let s of [-1,1]){part(trim,x+s*(w/2-.075),y,front+.025,.075,h*.8,.032,i);part('drawerhandle',x+s*(w/2-.075),y+.025,front+.05,.045,.055,.035,i);}part('drawerhandle',x,y+.02,front+.055,.24,.035,.05,i);}
  else if(type==='kitchen'){part('drawerhandle',x,y-.10,front+.043,.12,.028,.04,i);part(trim,x,y+.13,front+.024,w-.035,.027,.017,i);}
  else{part(trim,x,y+.048,front+.029,w*.68,.027,.018,i);part('drawerhandle',x,y-.015,front+.05,w*.42,.028,.045,i);part('drawer30_label',x+w*.30,y+.047,front+.044,.055,.024,.009,i);}
 }
 spot.rot=rot;
}
`;
H('function initInteriorV30(){',code+'\nfunction initInteriorV30(){');
H("if(kind==='drawer'){drawStorageV30(a,spot,rot,add);}","if(kind==='drawer'){drawStorageV32(a,spot,rot,add);}");
H("y=s.kind==='drawer'?[.19,.405,.62][s.itemSlot||0]-.035:.08,x=s.x+Math.sin(rot)*op,z=s.y-6.5+Math.cos(rot)*op,a=[];","profile=s.kind==='drawer'?storageProfileV32(s):null,slot=s.itemSlot||0,offset=profile?profile.xs[slot]:0,depthOffset=profile?.type==='kitchen'?-.10:0,y=profile?profile.ys[slot]-profile.height*.40+.025:.08,x=s.x+Math.sin(rot)*(op+depthOffset)+Math.cos(rot)*offset,z=s.y-6.5+Math.cos(rot)*(op+depthOffset)-Math.sin(rot)*offset,a=[];");
H('d.version!==30','d.version!==32');H('V30 서버가 아닙니다.','V32 서버가 아닙니다.');H('RESEARCH INTERIORS · V30','INTEGRATED STORAGE · V32');
server=exact(server,"version:30,build:'30.0'","version:32,build:'32.0'");server=exact(server,'interior:30','interior:32,integratedStorage:true');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(world);new vm.Script(server);
const load=s=>{let mod={exports:{}};vm.runInNewContext(s,{module:mod});return mod.exports();},w=load(world),old=load(fs.readFileSync(wp,'utf8')),ctx={performance:{now:()=>0}};vm.createContext(ctx);const c0=html.indexOf('const cfg='),c1=html.indexOf('let blackoutUntil=',c0);vm.runInContext(html.slice(c0,c1)+'\nbuild();globalThis.r=rings;',ctx);
const visual={};vm.createContext(visual);let j=html.indexOf('const DRAWER_STYLE_V30='),k=html.indexOf('function initInteriorV30(){',j);vm.runInContext(html.slice(j,k)+'\nthis.draw=drawStorageV32;this.profile=storageProfileV32;',visual);
let moved=0,cabinets=0,corners=0,drawers=0,kitchens=0,doors=0,types=new Set();
for(let [f,r] of w.rings.entries()){let prev=old.rings[f],c=ctx.r[f];for(let key of ['grid','interiorV30','lifts','racks'])if(JSON.stringify(r[key])!==JSON.stringify(c[key]))throw Error('Map mismatch '+f+' '+key);
 if(r.spots.length!==prev.spots.length||r.spots.some((s,i)=>s.item!==prev.spots[i].item||s.kind!==prev.spots[i].kind||s.r.kind!==prev.spots[i].r.kind))throw Error('Item identity drift');
 for(let [i,s] of r.spots.entries()){let o=prev.spots[i],q=c.spots[i];if(s.x!==q.x||s.y!==q.y)throw Error('Spot mismatch');if(s.x!==o.x||s.y!==o.y)moved++;
  if(s.kind==='cabinet'){cabinets++;if(Math.min(Math.floor(s.x)-s.r.x0,s.r.x1-1-Math.floor(s.x))<=(r.complex?2:1))corners++;continue;}
  if(s.kind!=='drawer')continue;drawers++;let p=visual.profile(s);types.add(p.type);if(p.type==='kitchen')kitchens++;let parts=[];visual.draw(s.r,s,s.r.y0===1?0:Math.PI,(...v)=>parts.push(v));if(parts.some(v=>v.slice(1,8).some(x=>!Number.isFinite(x)))||[0,1,2].some(j=>!parts.some(v=>v[8]?.drawerSlot===j&&v[8]?.drawerSpot===s)))throw Error('Drawer model invalid');}
 for(let a of r.rooms){if(a.kind==='hall')continue;let d=r.grid[a.doorY][a.doorX],s=a.y0===1?-1:1,p={f,x:a.doorX+.5,y:a.doorY+.5};r.grid[a.doorY][a.doorX]=0;for(let i=0;i<40;i++)w.move(p,0,s*.025);if(Math.abs(p.y-(a.doorY+.5+s))>.07)throw Error('Door blocked '+f+' '+a.kind);for(let i=0;i<80;i++)w.move(p,0,-s*.025);if(Math.abs(p.y-(a.doorY+.5-s))>.07)throw Error('Reverse blocked '+f+' '+a.kind);r.grid[a.doorY][a.doorX]=d;doors++;}
}
if(moved<20||kitchens<1||types.size<6)throw Error('Insufficient storage changes '+JSON.stringify({moved,kitchens,types:[...types]}));
fs.writeFileSync(hp,html);fs.writeFileSync(wp,world);fs.writeFileSync(sp,server);
console.log('HOST V32 integrated storage '+JSON.stringify({moved,cabinets,corners,drawers,kitchens,types:[...types],doors})+'; three moving bins per storage; client/server spot positions and maps identical; item identities unchanged; JS syntax OK');
})();
