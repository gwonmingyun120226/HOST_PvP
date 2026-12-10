(function installV34(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const hp=path.join(__dirname,'HOST_PvP.html'),wp=path.join(__dirname,'world.js'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),world=fs.readFileSync(wp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('WAREHOUSE PHYSICS · V34'))return;
if(!html.includes('FACILITY INTERACTION · V33'))throw Error('V33 required');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('V34 anchor '+a.slice(0,140));return s.replace(a,()=>b);}
const H=(a,b)=>{html=exact(html,a,b);},W=(a,b)=>{world=exact(world,a,b);},S=(a,b)=>{server=exact(server,a,b);};
function layoutCratesV34(rings){
 for(let [f,r] of rings.entries()){
  r.cratesV34=[];
  if(f!==3)continue;
  const m=INTERIOR_SPECS_V30.crate;
  if(!m)throw Error('Missing crate model');
  const n=r.size,g=r.grid,dirs=[[1,0],[-1,0],[0,1],[0,-1]],reserved=new Set();
  const sc=m.sc*Math.min(1,.56/m.w,.56/m.d,.43/m.h),w=m.w*sc/m.sc,d=m.d*sc/m.sc,h=m.h*sc/m.sc;
  function flood(extra){const root=6*n+Math.floor(r.lifts[0]),q=[root],seen=new Set(q);for(let i=0;i<q.length;i++){let k=q[i],x=k%n,y=Math.floor(k/n);for(let [dx,dy] of dirs){let X=x+dx,Y=y+dy,id=Y*n+X;if(X<0||X>=n||Y<0||Y>=13||seen.has(id)||reserved.has(id)||extra.has(id)||![0,3,4].includes(g[Y]?.[X]))continue;seen.add(id);q.push(id);}}return seen;}
  function access(s,seen){let x=Math.floor(s.x),y=Math.floor(s.y);return dirs.some(([dx,dy])=>seen.has((y+dy)*n+x+dx));}
  function safe(ids,before){let blocked=new Set(ids),after=flood(blocked);return ids.every(id=>before.has(id))&&[...before].every(id=>blocked.has(id)||after.has(id))&&r.spots.every(s=>!access(s,before)||access(s,after));}
  for(let [ri,a] of r.rooms.entries()){
   if(!['storage','cargo','logistics'].includes(a.kind))continue;
   let before=flood(new Set()),candidates=[];
   const inside=(x,y)=>x>a.x0&&x<a.x1-1&&y>=a.y0&&y<=a.y1&&g[y]?.[x]===0&&!reserved.has(y*n+x)&&Math.abs(x-a.doorX)>=2;
   const clear=(x,y)=>!r.spots.some(s=>s.r===a&&Math.hypot(s.x-x-.5,s.y-y-.5)<.9);
   const supports=r.interiorV30.filter(o=>o.room===ri&&['crate','cratestack'].includes(o.kind));
   for(let o of supports){let spec=INTERIOR_SPECS_V30[o.kind];if(spec.h>1.25||spec.w<w*.9||spec.d<d*.9)continue;let sx=o.cells.reduce((sum,c)=>sum+c[0]+.5,0)/o.cells.length,sy=o.cells[0][1]+.5;for(let [dx,dy] of dirs){let tx=sx+dx,ty=sy+dy,x=Math.floor(tx),y=Math.floor(ty);if(!inside(x,y)||!clear(x,y)||Math.abs(tx-x-.5)>.01)continue;candidates.push({sx,sy,tx,ty,raised:spec.h+.015,rot:o.rot,ids:[y*n+x],base:false});}}
   // Fallback: create a dedicated two-crate stack and adjacent landing tile, rather than requiring a pre-existing crate in the narrow storage layout.
   for(let y=a.y0;y<=a.y1;y++)for(let x=a.x0+1;x<a.x1-1;x++){if(!inside(x,y)||!clear(x,y))continue;for(let [dx,dy] of dirs){let X=x+dx,Y=y+dy;if(!inside(X,Y)||!clear(X,Y))continue;candidates.push({sx:x+.5,sy:y+.5,tx:X+.5,ty:Y+.5,raised:h+.015,rot:a.y0===1?0:Math.PI,ids:[y*n+x,Y*n+X],base:true});}}
   const c=candidates.find(c=>safe(c.ids,before));if(!c)continue;
   const {ids,...pos}=c,allIds=new Set(ids),landings=[{tx:c.tx,ty:c.ty}];
   for(let alt of candidates){if(alt.sx!==c.sx||alt.sy!==c.sy||alt.base!==c.base||landings.some(q=>q.tx===alt.tx&&q.ty===alt.ty))continue;let combined=[...new Set([...allIds,...alt.ids])];if(!safe(combined,before))continue;landings.push({tx:alt.tx,ty:alt.ty});for(let id of alt.ids)allIds.add(id);}
   r.cratesV34.push({i:r.cratesV34.length,...pos,landings,w,d,h,sc,cx:m.cx,cy:m.cy,cz:m.cz,age:-1});
   for(let id of allIds)reserved.add(id);
   if(c.base)g[Math.floor(c.sy)][Math.floor(c.sx)]=2;
  }
 }
}
function crateEndV34(b){return .18+Math.sqrt(2*b.raised/9.81);}
function cratePoseV34(b){let age=Math.max(0,b.age),u=Math.min(1,age/.18),t=Math.max(0,age-.18);return {x:b.sx+(b.tx-b.sx)*u,y:b.sy+(b.ty-b.sy)*u,bottom:Math.max(0,b.raised-4.905*t*t)};}
function crateWallV34(r,x,y){return (r.cratesV34||[]).some(b=>{if(b.age<0)return false;let q=cratePoseV34(b);const hit=(X,Y)=>{const dx=((x-X+r.size/2)%r.size+r.size)%r.size-r.size/2;return Math.abs(dx)<=b.w/2&&Math.abs(y-Y)<=b.d/2;};return hit(b.tx,b.ty)||(q.bottom<1.7&&hit(q.x,q.y));});}
function crateOccupiedV34(b,players,f,pos=b){const minX=Math.min(b.sx,pos.tx)-b.w/2-.24,maxX=Math.max(b.sx,pos.tx)+b.w/2+.24,minY=Math.min(b.sy,pos.ty)-b.d/2-.24,maxY=Math.max(b.sy,pos.ty)+b.d/2+.24;return players.some(q=>q&&q.f===f&&!(q.life<=0)&&!q.escaped&&!q.out&&!q.hidden&&q.x>minX&&q.x<maxX&&q.y>minY&&q.y<maxY);}
function startCrateV34(r,b,players,f){if(!b||b.age>=0)return false;let pos=(b.landings||[b]).find(q=>!crateOccupiedV34(b,players,f,q)&&!(r.cratesV34||[]).some(other=>other!==b&&other.age>=0&&Math.abs(other.tx-q.tx)<(other.w+b.w)/2&&Math.abs(other.ty-q.ty)<(other.d+b.d)/2));if(!pos)return false;b.tx=pos.tx;b.ty=pos.ty;b.age=0;return true;}
function crateAimV34(r,p,pitch=null,only=null){
 let best=null,score=Infinity;
 if(!r||!p||!Number.isFinite(p.a))return null;
 for(let b of r.cratesV34||[]){
  if(b.age>=0||only&&b!==only)continue;
  const dx=((b.sx-p.x+r.size/2)%r.size+r.size)%r.size-r.size/2,dy=b.sy-p.y,d=Math.hypot(dx,dy);
  if(d>2.15||d<.05)continue;
  const a=Math.atan2(dy,dx)-p.a,ang=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
  if(d>.7&&ang>(only?1.15:d<1.0?1.05:.90))continue;
  const room=r.rooms.find(q=>b.sx>=q.x0&&b.sx<q.x1&&b.sy>=q.y0&&b.sy<q.y1+1);
  if(!room||p.x<room.x0||p.x>=room.x1||p.y<room.y0||p.y>=room.y1+1)continue;
  let blocked=false;
  for(let l=.15;l<d-.65;l+=.10){let x=Math.floor(((p.x+dx*l/d)%r.size+r.size)%r.size),y=Math.floor(p.y+dy*l/d);if([1,3,4].includes(r.grid[y]?.[x])){blocked=true;break;}}
  if(blocked)continue;
  const eye=p.eyeV34??.82,elev=Math.atan2(b.raised+b.h/2-eye,Math.max(.2,d)),err=Number.isFinite(pitch)?Math.abs(elev-pitch):0;
  if(err>(d<1.0?1.2:.95))continue;
  const sc=ang*2+err*.40+d*.25;if(sc<score){score=sc;best=b;}
 }
 return best;
}
function tickCratesV34(rings,dt,onLand){for(let [f,r] of rings.entries())for(let b of r.cratesV34||[]){let end=crateEndV34(b);if(b.age<0||b.age>=end)continue;b.age=Math.min(end,b.age+dt);if(b.age>=end&&onLand)onLand(f,b);}}
const shared=[layoutCratesV34,crateEndV34,cratePoseV34,crateWallV34,crateOccupiedV34,startCrateV34,tickCratesV34].map(fn=>fn.toString()).join('\n')+'\n';
for(const change of [H,W]){
 change('function build(){',shared+'function build(){');
 change('layoutV30(rings);','layoutV30(rings);layoutCratesV34(rings);');
 change('if(y<0||y>=13||liftWallV33(r,x,y))','if(y<0||y>=13||liftWallV33(r,x,y)||crateWallV34(r,x,y))');
}
H('for(let o of r.interiorV30||[])if(o.room===idx)add(o.kind,o.x,o.z,o.rot,o.sc,o.sc,o.sc,o.y);',
 'for(let o of r.interiorV30||[])if(o.room===idx)add(o.kind,o.x,o.z,o.rot,o.sc,o.sc,o.sc,o.y);for(let b of r.cratesV34||[])if(b.sx>=a.x0&&b.sx<a.x1&&b.sy>=a.y0&&b.sy<a.y1+1){if(b.base){let sign=Math.cos(b.rot);add("crate",b.sx-sign*b.cx*b.sc,b.sy-6.5-sign*b.cz*b.sc,b.rot,b.sc,b.sc,b.sc,-b.cy*b.sc);}add("crate",b.sx,b.sy-6.5,b.rot,b.sc,b.sc,b.sc,b.raised,{crateV34:b});}');
H('function drawPart(o,part){','function drawPart(o,part){if(o.crateV34){let b=o.crateV34,q=cratePoseV34(b),sign=Math.cos(b.rot);o={...o,x:q.x-sign*b.cx*b.sc,z:q.y-6.5-sign*b.cz*b.sc,y:q.bottom-b.cy*b.sc};}');
H('function focusRef(o,ring){','function focusRef(o,ring){if(o.crateV34){let b=o.crateV34;return b.age<0?{type:"crate34",ref:b,i:b.i,x:b.sx,y:b.sy,key:"crate34:"+b.i}:null;}');
H("if(t.type==='prop'){interactPropV33(t);return;}","if(t.type==='crate34'){if(startCrateV34(rings[p.f],t.ref,[p,m,...squad],p.f)){say('상자를 밀어 떨어뜨렸습니다.');noiseSfx(.16,.035,100,900);doorVersion++;}else say('상자가 떨어질 위치에서 물러나세요.');return;}if(t.type==='prop'){interactPropV33(t);return;}");
H("let name=ft.type==='prop'?","let name=ft.type==='crate34'?'E · 상자 떨어뜨리기':ft.type==='prop'?");
H('function stepVisual(dt){','function stepVisual(dt){tickCratesV34(rings,dt,(f,b)=>{if(p?.f===f&&dist(p.x,p.y,b.tx,b.ty,rings[f].size)<9){noiseSfx(.19,.095,45,450);beep(78,29,.22,.075,0,"triangle");}});');
H('let self=s.me,previous=p.f;','for(let [f,ages] of (s.cratesV34||[]).entries())for(let [i,state] of ages.entries()){let b=rings[f].cratesV34?.[i],age=Array.isArray(state)?state[0]:state;if(b&&age>=0){if(Array.isArray(state)){b.tx=state[1];b.ty=state[2];}let old=b.age,end=crateEndV34(b);b.age=Math.max(old,Math.min(end,age));if(old<end&&b.age>=end&&p?.f===f&&dist(p.x,p.y,b.tx,b.ty,rings[f].size)<9){noiseSfx(.19,.095,45,450);beep(78,29,.22,.075,0,"triangle");}}}let self=s.me,previous=p.f;');
H('function walkableBot(f,x,y){let r=rings[f];','function walkableBot(f,x,y){let r=rings[f];if(crateWallV34(r,x,y))return false;');
S('function act(r,p,k,sel,focus){', [crateEndV34,cratePoseV34,crateOccupiedV34,startCrateV34,crateAimV34,tickCratesV34].map(fn=>fn.toString()).join('\n')+'\nfunction act(r,p,k,sel,focus){');
S("if(p.lift)return;if(p.role==='hunter'){","if(p.lift)return;if(k==='e'&&p.role==='survivor'&&!p.cab&&!p.hidden&&!(p.stun>0)&&(!focus||focus.type==='crate34')){let b=null;if(focus){if(focus.f!==p.f||!Number.isInteger(focus.i))return;let requested=ring.cratesV34?.[focus.i];if(!requested||requested.age>=0)return;b=crateAimV34(ring,p,null,requested);if(!b)return message(p,'상자 정면으로 가까이 이동하세요.');}else b=crateAimV34(ring,p);if(b){if(startCrateV34(ring,b,r.players,p.f))message(p,'상자를 밀어 떨어뜨렸습니다.');else message(p,'상자가 떨어질 위치에서 물러나세요.');return;}}if(p.role==='hunter'){");
S("function tick(r,dt){if(r.status!=='playing')return;","function tick(r,dt){if(r.status!=='playing')return;tickCratesV34(r.w.rings,dt);");
S('doors:r.w.rings.map(r=>r.rooms.map(a=>[a.open,a.broken]))','cratesV34:r.w.rings.map(r=>(r.cratesV34||[]).map(b=>[b.age,b.tx,b.ty])),doors:r.w.rings.map(r=>r.rooms.map(a=>[a.open,a.broken]))');
H('function target(){',crateAimV34.toString()+'\nlet pendingEV34=null;function pressEV34(){if(cabState||mode==="hunter"||target()){interact();return;}pendingEV34={f:p.f,time:performance.now()};}function flushEV34(){let q=pendingEV34;pendingEV34=null;if(!q||!running||scare||liftRide||!p||q.f!==p.f||performance.now()-q.time>1000)return;interact();}function target(){');
H('if(!focused||!p||p.f!==focusFloor||performance.now()-focusTime>400||Math.abs(delta(p.a,focusAngle,TAU))>.065||Math.abs(pitch-focusPitch)>.065)return null;return focused;',
'if(!p)return null;let t=focused&&p.f===focusFloor&&performance.now()-focusTime<=400&&Math.abs(delta(p.a,focusAngle,TAU))<=.065&&Math.abs(pitch-focusPitch)<=.065?focused:null;if(t?.type==="crate34"&&t.ref.age>=0)t=null;if(running&&!liftRide&&!scare&&!cabState&&mode!=="hunter"&&(!t||t.type==="prop"&&["crate","cratestack","shelf"].includes(t.ref.k))){let b=crateAimV34(rings[p.f],{...p,eyeV34:keys.KeyC?.55:.82},pitch);if(b)return {type:"crate34",ref:b,i:b.i,x:b.sx,y:b.sy,key:"crate34:"+b.i};}return t;');
H("case 'KeyE':interact();break;","case 'KeyE':e.preventDefault();pressEV34();break;");
// Let the authoritative server recover a missing crate focus instead of dropping the E event.
H("if((k==='e'||k==='v')&&net.role!=='hunter'&&!cabState&&!t)return say('중앙 조준점을 상호작용 물체에 맞추세요.');","if((k==='v'||k==='e'&&!(rings[p.f].cratesV34||[]).some(b=>b.age<0&&dist(p.x,p.y,b.sx,b.sy,rings[p.f].size)<=2.25))&&net.role!=='hunter'&&!cabState&&!t)return say('중앙 조준점을 상호작용 물체에 맞추세요.');");
H('render3D();if(now-perfV28.hudAt>=33','render3D();flushEV34();if(now-perfV28.hudAt>=33');
H('d.version!==33','d.version!==34');H('V33 서버가 아닙니다.','V34 서버가 아닙니다.');H('FACILITY INTERACTION · V33','WAREHOUSE PHYSICS · V34');
S("version:33,build:'33.0'","version:34,build:'34.2'");S('liftCollision:true','liftCollision:true,warehousePhysics:34');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(world);new vm.Script(server);
const mod={exports:{}};vm.runInNewContext(world,{module:mod});const w=mod.exports(),ctx={performance:{now:()=>0}};vm.createContext(ctx);
let c0=html.indexOf('const cfg='),c1=html.indexOf('let blackoutUntil=',c0);
vm.runInContext(html.slice(c0,c1)+'\nbuild();globalThis.r=rings;',ctx);
let count=0;
for(let [f,r] of w.rings.entries()){
 if(JSON.stringify(r.cratesV34)!==JSON.stringify(ctx.r[f].cratesV34))throw Error('V34 client/server crate layout mismatch');
 for(let b of r.cratesV34){
  count++;
  if(w.solid(f,b.tx,b.ty,false)||w.solid(f,b.tx,b.ty,true))throw Error('Landing cell obstructed');
  if(startCrateV34(r,b,b.landings.map(q=>({f,x:q.tx,y:q.ty,life:2})),f))throw Error('Crate overlaps player');
  if(b.landings.length>1){let initial=b.landings[0];if(!startCrateV34(r,b,[{f,x:initial.tx,y:initial.ty,life:2}],f)||b.tx===initial.tx&&b.ty===initial.ty)throw Error('Alternate landing invalid');b.age=-1;b.tx=initial.tx;b.ty=initial.ty;}
  if(!startCrateV34(r,b,[],f)||startCrateV34(r,b,[],f))throw Error('Crate start invalid');
  let z=cratePoseV34(b);if(z.bottom!==b.raised)throw Error('Initial elevation');
  tickCratesV34([r],.25);if(cratePoseV34(b).bottom>=z.bottom)throw Error('Gravity invalid');
  tickCratesV34([r],1);let q=cratePoseV34(b);
  if(q.bottom>1e-8||q.x!==b.tx||q.y!==b.ty)throw Error('Floor settle invalid');
  for(let hunter of [false,true]){
   if(!w.solid(f,b.tx,b.ty,hunter))throw Error('Missing crate collision');
   let p={f,x:b.tx,y:b.ty+(b.sy<b.ty?1:-1)*.75};let dir=Math.sign(b.ty-p.y);
   if(!w.solid(f,p.x,p.y,hunter)){w.move(p,0,dir*.9,hunter);if(Math.abs(p.y-b.ty)<b.d/2+.18)throw Error('Player crossed crate');}
  }
  b.age=-1;
 }
}
if(count<1)throw Error('No safe B1 warehouse crate placements');
// Test the actual generated server handler, not just the physics helper.
const serverMod={exports:{}};
vm.runInNewContext(server,{module:serverMod,require:id=>id==='./world'?mod.exports:id==='fs'?{readFileSync:()=>''}:require(id),process,__dirname,setInterval:()=>({unref(){}})});
const testWorld=mod.exports();let actionTests=0;
for(let [f,r] of testWorld.rings.entries())for(let b of r.cratesV34||[]){
 let actor=null;
 for(let y=b.sy-2;y<=b.sy+2&&!actor;y+=.25)for(let x=b.sx-2;x<=b.sx+2&&!actor;x+=.25){
  if(Math.hypot(x-b.sx,y-b.sy)<.70||[[.19,.19],[.19,-.19],[-.19,.19],[-.19,-.19]].some(([dx,dy])=>testWorld.solid(f,x+dx,y+dy,false)))continue;
  let p={f,x,y,a:Math.atan2(b.sy-y,b.sx-x),life:2,role:'survivor',stun:0,respawn:0};
  if(crateAimV34(r,p,null)!==b||!b.landings.some(q=>!crateOccupiedV34(b,[p],f,q)))continue;actor=p;
 }
 if(!actor)throw Error('No reachable E-key crate position on floor '+f+' crate '+b.i);
 let match={status:'playing',w:testWorld,players:[actor]};
 for(let focus of [{type:'crate34',i:b.i,f},null]){
  serverMod.exports.act(match,actor,'e',0,focus);
  if(b.age!==0)throw Error('Server E action did not start crate '+b.i+' focus '+JSON.stringify(focus));
  serverMod.exports.act(match,actor,'e',0,focus);
  if(b.age!==0)throw Error('Repeated action changed crate');
  tickCratesV34(testWorld.rings,2);
  if(cratePoseV34(b).bottom>1e-8||!testWorld.solid(f,b.tx,b.ty,false)||!testWorld.solid(f,b.tx,b.ty,true))throw Error('Server E fall collision failed');
  b.age=-1;b.tx=b.landings[0].tx;b.ty=b.landings[0].ty;actionTests++;
 }
}
fs.writeFileSync(hp,html);fs.writeFileSync(wp,world);fs.writeFileSync(sp,server);
console.log('HOST V34.2: '+count+' gravity crates; '+actionTests+' actual server E-key dispatch tests; swept-path safety, alternate landing, floor settling, both role collision and JS syntax checks passed');
})();
