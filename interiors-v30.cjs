(function installV30(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),wp=path.join(__dirname,'world.js'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),world=fs.readFileSync(wp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('RESEARCH INTERIORS · V30'))return;
if(!html.includes('DOOR CONTROL · V29'))throw Error('V29 required');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('V30 anchor '+a.slice(0,150));return s.replace(a,()=>b);}
const H=(a,b)=>{html=exact(html,a,b);};
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),encoded=html.slice(a,b),bin=zlib.gunzipSync(Buffer.from(encoded,'base64')),n=bin.readUInt32LE(0),meta=JSON.parse(bin.toString('utf8',4,4+n));
const themes={
 lobby:['reception','sofa','plant','table_low'],office:['desk','filing','chair','plant'],lab:['bench','hood','medcab','cryotube'],specimen:['cryotube','tankSmall','bench','medcab'],surgery:['optable','gurney','medcab','ivstand'],server:['serverrack','console','serverrack','filing'],comms:['console','serverrack','chair','filing'],control:['console','serverrack','chair','filing'],cold:['freezer','tankSmall','freezer','medcab'],storage:['shelf','cratestack','crate','filing'],cargo:['cratestack','shelf','crate','cratestack'],logistics:['shelf','workbench','cratestack','crate'],workshop:['workbench','filing','crate','panel'],power:['generator','transformer','panel','crate'],cooling:['pump','transformer','pipeV','panel'],locker:['lockerrow','bench_seat','filing','lockerrow'],decon:['medcab','gurney','lockerrow','ivstand'],cafeteria:['counter','vending','table','chair_dine'],observe:['sofa','table_low','plant','planter'],shelter:['bunk','sofa','medcab','bench_seat'],containment:['cell','cryotube','console','tankSmall'],dock:['console','cratestack','crate','panel']
};
const specs={};for(let k of new Set(Object.values(themes).flat())){let m=meta.models[k];if(!m)throw Error('Missing furniture '+k);let w=m.max[0]-m.min[0],d=m.max[2]-m.min[2],h=m.max[1]-m.min[1],cells=w>2.35?2:1,sc=Math.min(.5,(cells-.16)/w,.82/d,1.70/h);specs[k]={cells,sc,cx:(m.min[0]+m.max[0])/2,cz:(m.min[2]+m.max[2])/2,cy:m.min[1],w:w*sc,d:d*sc,h:h*sc};}
function layoutV30(rings){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],allowed=t=>t===0||t===3||t===4;
 function flood(r){let n=r.size,g=r.grid,x=Math.floor(r.lifts[0]),q=[6*n+x],seen=new Set(q);for(let i=0;i<q.length;i++){let c=q[i],xx=c%n,yy=Math.floor(c/n);for(let [dx,dy] of dirs){let a=xx+dx,b=yy+dy;if(!r.complex)a=(a+n)%n;if(a<0||a>=n||b<0||b>=13||!allowed(g[b][a]))continue;let k=b*n+a;if(!seen.has(k)){seen.add(k);q.push(k);}}}return seen;}
 function access(r,s,seen){let x=Math.floor(s.x),y=Math.floor(s.y);return dirs.some(([dx,dy])=>seen.has((y+dy)*r.size+x+dx));}
 for(let r of rings){let g=r.grid,n=r.size;for(let a of r.rooms)if(a.kind==='lobby')g[a.y0===1?2:10][a.x0+4]=2;r.interiorV30=[];let original=flood(r),protectedSpots=r.spots.filter(s=>access(r,s,original));
 for(let [i,a] of r.rooms.entries()){
  if(a.kind==='medbay'||a.kind==='hall')continue;
  let up=a.y0===1,rot=up?0:Math.PI,theme=INTERIOR_THEMES_V30[a.kind]||['filing','crate'],spots=r.spots.filter(s=>s.r===a),old=(r.decor||[]).filter(o=>o.x>=a.x0&&o.x<a.x1&&o.y>=a.y0&&o.y<a.y1+1),back=up?1:11,inner=up?2:10,limit=r.complex?3:3;
  let placed=0,used=new Set(old.map(o=>o.kind));
  let order=theme.filter(k=>!used.has(k)).concat(theme.filter(k=>used.has(k)));
  // Group equipment along the rear and side walls; reserve the door-side aisle and existing interactive storage.
  for(let kind of order){if(placed>=limit)break;let m=INTERIOR_SPECS_V30[kind],candidates=[];
   for(let y of (r.complex?[back,inner]:[back]))for(let x=a.x0+(r.complex?1:0);x+m.cells<=a.x1-(r.complex?1:0);x++){
    let cells=Array.from({length:m.cells},(_,j)=>x+j),cx=x+m.cells/2;
    if(cells.some(c=>g[y][c]!==0)||Math.abs(cx-a.doorX-.5)<(r.complex?1.3:.8))continue;
    if(spots.some(s=>Math.abs(s.y-(y+.5))<.8&&Math.abs(s.x-cx)<m.cells/2+.52))continue;
    if(old.some(o=>Math.abs(o.y-(y+.5))<.8&&Math.abs(o.x-cx)<m.cells/2+.55))continue;
    let preference=(placed%2===0?cx-a.x0:a.x1-cx);if(i%2)preference=a.x1-a.x0-preference;
    candidates.push({x,y,cells,cx,score:(y===back?0:20)+preference});
   }
   candidates.sort((a,b)=>a.score-b.score||a.x-b.x);
   for(let c of candidates){for(let x of c.cells)g[c.y][x]=2;let next=flood(r),removed=new Set(c.cells.map(x=>c.y*n+x));
    // Never disconnect a pre-existing reachable tile, including door approaches, alternate exits or lifts.
    if([...original].some(k=>!removed.has(k)&&!next.has(k)&&g[Math.floor(k/n)][k%n]!==2)||protectedSpots.some(s=>!access(r,s,next))){for(let x of c.cells)g[c.y][x]=0;continue;}
    let z=c.y+.5-6.5,sign=up?1:-1;r.interiorV30.push({kind,x:c.cx-sign*m.cx*m.sc,z:z-sign*m.cz*m.sc,rot,sc:m.sc,y:-m.cy*m.sc,cells:c.cells.map(x=>[x,c.y]),room:i});
    original=next;placed++;used.add(kind);break;
   }
  }
 }
 }
}
const shared='const INTERIOR_THEMES_V30='+JSON.stringify(themes)+',INTERIOR_SPECS_V30='+JSON.stringify(specs)+';\n'+layoutV30.toString()+'\n';
H('function build(){',shared+'function build(){');world=exact(world,'function build(){',shared+'function build(){');
const bed="for(let a of rings[0].rooms.filter(a=>a.kind==='medbay'))for(let x=a.x0+2;x<=a.x0+5;x++){rings[0].grid[1][x]=2;rings[0].grid[2][x]=2;}";
H(bed,bed+"layoutV30(rings);");world=exact(world,bed,bed+"layoutV30(rings);");
// Remove only the obsolete room-wide prop loop, retaining the medical bed arrangement, door controls, terminals, shelves, and spot identities.
let q=html.indexOf("for(let i=0;!r.complex&&a.kind!=='medbay'&&i<kinds.length;i++)"),e=html.indexOf("for(let spot of r.spots.filter(t=>t.r===a))",q);
if(q<0||e<q)throw Error('Old furniture loop missing');
html=html.slice(0,q)+"for(let o of r.interiorV30||[])if(o.room===idx)add(o.kind,o.x,o.z,o.rot,o.sc,o.sc,o.sc,o.y);\n "+html.slice(e);
// Six visually distinct searchable drawer designs; the exact old drawer tray positions, three slots, movement and item data remain unchanged.
const styles={office:'file',lab:'lab',specimen:'lab',cold:'lab',containment:'lab',medbay:'medical',surgery:'medical',decon:'medical',shelter:'medical',workshop:'tool',power:'tool',cooling:'tool',storage:'cargo',cargo:'cargo',logistics:'cargo',dock:'cargo',server:'control',comms:'control',control:'control',locker:'file',cafeteria:'medical',lobby:'file',observe:'file'};
const palette={file:[[.23,.27,.29],[.42,.45,.45],[.29,.30,.29]],lab:[[.19,.29,.31],[.38,.49,.49],[.10,.23,.24]],medical:[[.35,.39,.38],[.58,.61,.56],[.20,.38,.35]],tool:[[.14,.16,.17],[.48,.24,.085],[.26,.19,.12]],cargo:[[.19,.22,.17],[.30,.35,.23],[.44,.34,.13]],control:[[.10,.15,.20],[.19,.26,.32],[.15,.35,.44]]};
const drawerSource=`const DRAWER_STYLE_V30=${JSON.stringify(styles)},DRAWER_PALETTE_V30=${JSON.stringify(palette)};
function initInteriorV30(){for(let [k,colors] of Object.entries(DRAWER_PALETTE_V30))for(let [i,name] of ['body','face','trim'].entries()){let key='drawer30_'+k+'_'+name,mat=addMat(key,[...colors[i],1]);asset.mats[mat].metal=i===2?.35:.42;asset.mats[mat].rough=i===2?.63:.55;gpu[key]=boxMesh(mat);}let m=addMat('drawer30_label',[.70,.69,.60,1]);asset.mats[m].rough=.86;gpu.drawer30_label=boxMesh(m);}
function drawStorageV30(a,spot,rot,add){
 const k=DRAWER_STYLE_V30[a.kind]||'file',body='drawer30_'+k+'_body',face='drawer30_'+k+'_face',trim='drawer30_'+k+'_trim',xx=spot.x,zz=spot.y-6.5;
 const part=(kind,x,y,z,w,h,d,moving=false,slot=-1)=>add(kind,xx+x*Math.cos(rot)+z*Math.sin(rot),zz-x*Math.sin(rot)+z*Math.cos(rot),rot,w,h,d,y,moving?{drawerSpot:spot,drawerSlot:slot,pickSpot:spot}:{pickSpot:spot});
 for(let side of [-1,1])part(body,side*.215,.40,0,.045,.80,.40);
 part(body,0,.78,0,.46,.05,.42);part(body,0,.40,-.19,.44,.80,.04);part(trim,0,.06,0,.45,.12,.40);
 const ys=[.19,.405,.62];
 for(let i=0;i<3;i++){let y=ys[i];
  part('drawertray',0,y-.065,0,.39,.025,.36,true,i);part(face,0,y,.185,.40,.18,.04,true,i);
  for(let side of [-1,1])part('drawertray',side*.185,y+.005,0,.025,.12,.35,true,i);part('drawertray',0,y+.005,-.17,.39,.12,.025,true,i);
  if(k==='tool'||k==='cargo'){part(trim,0,y+.045,.212,.35,.045,.023,true,i);part('drawerhandle',0,y+.045,.236,.26,.022,.035,true,i);part('drawer30_label',-.135,y-.038,.210,.085,.034,.009,true,i);}
  else if(k==='lab'||k==='medical'){part(trim,0,y+.04,.211,.34,.026,.017,true,i);part('drawerhandle',0,y-.015,.228,.18,.026,.04,true,i);part('drawer30_label',.126,y+.045,.226,.065,.023,.009,true,i);}
  else if(k==='control'){part(trim,-.135,y,.214,.08,.10,.021,true,i);for(let j=0;j<3;j++)part('drawerhandle',-.135,y+.027*(j-1),.229,.058,.007,.009,true,i);part('drawerhandle',.06,y+.015,.225,.16,.025,.05,true,i);}
  else{part('drawerhandle',0,y+.01,.225,.15,.027,.05,true,i);part(trim,0,y+.057,.213,.17,.04,.012,true,i);part('drawer30_label',0,y+.057,.221,.13,.025,.006,true,i);}
 }
 // Fixed top and side accents create recognizably different cabinets without changing their collision envelope.
 if(k==='medical'||k==='lab')part(trim,0,.808,0,.47,.025,.425);
 if(k==='tool'||k==='cargo')for(let s of [-1,1])part(trim,s*.215,.405,.21,.032,.68,.035);
 spot.rot=rot;
}
`;
H('function initExtras(){rackMesh();',drawerSource+'\nfunction initExtras(){rackMesh();initInteriorV30();');
let ds=html.indexOf("if(kind==='drawer'){let xx=spot.x,zz=spot.y-6.5;const part="),de=html.indexOf("else add(kind,spot.x,spot.y-6.5,rot,.5,.5,.5,0,{pickSpot:spot});",ds);
if(ds<0||de<0)throw Error('Drawer original missing');html=html.slice(0,ds)+"if(kind==='drawer'){drawStorageV30(a,spot,rot,add);}"+html.slice(de);
H('d.version!==29','d.version!==30');H('V29 서버가 아닙니다.','V30 서버가 아닙니다.');H('DOOR CONTROL · V29','RESEARCH INTERIORS · V30');
server=exact(server,"version:29,build:'29.0'","version:30,build:'30.0'");server=exact(server,'doorControls:29','doorControls:29,interior:30');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(world);new vm.Script(server);
const mod={exports:{}};vm.runInNewContext(world,{module:mod});const w=mod.exports(),ctx={performance:{now:()=>0}};vm.createContext(ctx);
const c0=html.indexOf('const cfg='),c1=html.indexOf('let blackoutUntil=',c0);vm.runInContext(html.slice(c0,c1)+'\nbuild();globalThis.r=rings;',ctx);
const baseWorld=fs.readFileSync(wp,'utf8'),oldMod={exports:{}};vm.runInNewContext(baseWorld,{module:oldMod});let original=oldMod.exports();
let total=0,types=new Set(),rooms=0,checks=0;
for(let [f,r] of w.rings.entries()){let c=ctx.r[f],old=original.rings[f];for(let k of ['grid','interiorV30','lifts','racks'])if(JSON.stringify(r[k])!==JSON.stringify(c[k]))throw Error('Client/server mismatch '+f+' '+k);
 if(JSON.stringify(r.spots.map(s=>[s.x,s.y,s.item,s.kind]))!==JSON.stringify(old.spots.map(s=>[s.x,s.y,s.item,s.kind])))throw Error('Item location drift '+f);
 if(r.rooms.length!==old.rooms.length)throw Error('Room drift');
 let roomSet=new Set();
 for(let o of r.interiorV30){total++;types.add(o.kind);roomSet.add(o.room);if(o.cells.some(([x,y])=>r.grid[y][x]!==2||old.grid[y][x]!==0))throw Error('Furniture collision drift');}
 rooms+=roomSet.size;
 // Test both panel approaches against final occupancy for each original door.
 for(let a of r.rooms){let s=a.y0===1?-1:1;let p={f,x:a.doorX+.5,y:a.doorY+.5},oldCell=r.grid[a.doorY][a.doorX];r.grid[a.doorY][a.doorX]=0;
 if(a.kind!=='hall'){for(let i=0;i<40;i++)w.move(p,0,s*.025);if(Math.abs(p.y-(a.doorY+.5+s))>.07)throw Error('Door path blocked '+f+' '+a.kind);for(let i=0;i<80;i++)w.move(p,0,-s*.025);if(Math.abs(p.y-(a.doorY+.5-s))>.07)throw Error('Reverse doorway blocked '+f+' '+a.kind);checks++;}
 r.grid[a.doorY][a.doorX]=oldCell;}
}
if(total<70||types.size<12)throw Error('Insufficient interiors '+total+' '+types.size);
if(html.slice(html.indexOf('>',html.indexOf('<script id="model-data"'))+1,html.indexOf('</script>',html.indexOf('<script id="model-data"')))!==encoded)throw Error('Asset changed');
fs.writeFileSync(hp,html);fs.writeFileSync(wp,world);fs.writeFileSync(sp,server);
console.log('HOST V30 interiors: '+total+' new furniture placements in '+rooms+' rooms; '+types.size+' furniture models; 6 drawer styles; '+checks+' door traversal tests; client/server grids identical; item coordinates and model blob unchanged; JS syntax OK');
})();
