'use strict';
// The four logical decks share this 48 x 11 m research atrium. A/B/C/D = levels 1/2/3/4.
const PLAZA_WIDTH91=48,PLAZA_HEIGHT91=3.25,PLAZA_CUTS91=[69,84,69,159],PLAZA_BRIDGES91=[-1,14,25,35],PLAZA_STAIRS91=[{x:3.5,dir:1},{x:44.5,dir:-1}];
// Cell-aligned cover; one source for geometry, pathing and collision.
const PLAZA_COVER92=[
 [[7,5,2,1,'crate'],[11,7,2,1,'bench'],[17,5,2,1,'rack'],[21,8,2,1,'console'],[29,4,2,1,'bench'],[33,7,2,1,'rack'],[38,5,2,1,'crate'],[39,9,2,1,'console'],[10,2,2,1,'rack'],[32,10,2,1,'crate'],[15,9,1,1,'crate'],[24,5,3,3,'vessel']],
 ...[1,2,3].map(f=>[[7+f,1,2,1,'rack'],[18+f,1,2,1,'console'],[30+f,2,2,1,'crate'],[10+f,10,2,1,'bench'],[21+f,11,2,1,'rack'],[37-f,11,2,1,'console'],[40,2,1,1,'crate']])
];
const PLAZA_CACHES92=[
 [[6,1],[16,1],[26,1],[35,11],[42,11],[19,10]],
 [[6,11],[12,1],[22,1],[28,11],[39,1],[42,11]],
 [[6,1],[15,11],[17,2],[29,1],[39,11],[42,1]],
 [[6,11],[13,1],[22,11],[29,1],[38,10],[42,11]]
];
const PLAZA_ITEMS92=[['energy92',null,null,'tranq',null,'energy92'],[null,'energy92',null,null,'energy92',null],['energy92',null,null,'crossbow',null,'energy92'],[null,'energy92',null,'energy92',null,null]];
function plazaCell91(f,x,y){
 if(x<0||x>=PLAZA_WIDTH91||y<1||y>=12||(x===0||x===PLAZA_WIDTH91-1)&&(y<5||y>7))return 'wall';
 if(y>=4&&y<9&&((x>=2&&x<5)||(x>=PLAZA_WIDTH91-5&&x<PLAZA_WIDTH91-2)))return 'stair';
 if(f>0&&x>=6&&x<PLAZA_WIDTH91-6&&y>=4&&y<9&&!(x>=PLAZA_BRIDGES91[f]&&x<PLAZA_BRIDGES91[f]+2))return 'void';
 if(PLAZA_COVER92[f].some(([a,b,w,d])=>x>=a&&x<a+w&&y>=b&&y<b+d)||PLAZA_CACHES92[f].some(([a,b])=>x===a&&y===b))return 'equipment';
 return 'floor';
}
function plazaSupplies92(rings){
 for(const [f,r] of rings.entries()){
  for(const [i,[x,y]] of PLAZA_CACHES92[f].entries()){
   const rot=y<6?0:Math.PI;
   r.spots.push({x:r.plaza91.x0+x+.5,y:y+.5,kind:'drawer',plaza92:true,rot,item:PLAZA_ITEMS92[f][i],searched:false,openLevel:0,anims:[0,0,0],itemSlot:(i+f)%3,maxDrawers:3});
  }
  const [x,y]=PLAZA_COVER92[f].find(q=>q[4]==='console');
  r.spots.push({x:r.plaza91.x0+x+.5,y:y+.5,kind:'scanner92',plaza92:true,item:null,searched:false});
 }
}
function plazaScan92(r,s){
 if(s.kind!=='scanner92'||s.searched)return null;
 s.searched=true;const counts=[0,0];for(const q of r.spots)if(q.plaza92&&q.kind==='drawer'&&q.item)counts[+(q.x>=r.plaza91.x0+PLAZA_WIDTH91/2)]++;
 return '보급 스캔 · 서쪽 '+counts[0]+' / 동쪽 '+counts[1]+' · 경보 발생';
}
function plazaUseSupply92(p,s){
 if(s?.item!=='energy92'||p.stam>=155)return false;
 p.stam=Math.min(160,(p.stam||0)+48);s.searched=true;s.item=null;return true;
}
function plazaInside91(r,x,pad=0){return !!r?.plaza91&&x>=r.plaza91.x0-pad&&x<r.plaza91.x1+pad}
function plazaShift91(r,x){return r.plaza91&&x>=r.plaza91.x0?x+PLAZA_WIDTH91:x}
function plazaAdd91(rings){
 for(const [f,r] of rings.entries()){
  const cut=PLAZA_CUTS91[f];if(r.rooms.some(a=>a.x0<cut&&a.x1>cut)||r.racks?.some(a=>a.x-a.len/2<cut&&a.x+a.len/2>cut))throw Error('Plaza insertion overlaps existing geometry');
  for(let y=0;y<13;y++)r.grid[y].splice(cut,0,...Array.from({length:PLAZA_WIDTH91},(_,x)=>plazaCell91(f,x,y)==='floor'?0:1));
  for(const a of r.rooms)if(a.x0>=cut){a.x0+=PLAZA_WIDTH91;a.x1+=PLAZA_WIDTH91;a.doorX+=PLAZA_WIDTH91}
  for(const list of [r.spots,r.decor||[],r.racks||[]])for(const a of list)if(a.x>=cut)a.x+=PLAZA_WIDTH91;
  r.lifts=r.lifts.map(x=>x>=cut?x+PLAZA_WIDTH91:x);
  if(r.warehouse)r.warehouse=r.warehouse.map(x=>x>=cut?x+PLAZA_WIDTH91:x);
  r.size+=PLAZA_WIDTH91;r.plaza91={x0:cut,x1:cut+PLAZA_WIDTH91,f};
  // Three-wide exits; preserve every existing room/door/loot ID.
  for(let y=5;y<=7;y++){r.grid[y][cut-1]=0;r.grid[y][cut+PLAZA_WIDTH91]=0}
 }
}
function plazaSight91(r,x,y){if(!plazaInside91(r,x))return false;const c=plazaCell91(r.plaza91.f,Math.floor(x-r.plaza91.x0),Math.floor(y));return c==='void'||c==='stair'}
function plazaMapped91(rings,p,to){return rings[to].plaza91.x0+p.x-rings[p.f].plaza91.x0}
// Shared light-weight swept body physics in the atrium (world metres, seconds).
const PLAZA_G93=9.81,PLAZA_R93=.19,PLAZA_RAIL93=.98;
const plazaAt93=(f,x,y)=>plazaCell91(f,Math.floor(x),Math.floor(y));
function plazaFoot93(f,x,y){
 const cells=[plazaAt93(f,x,y)];for(const i of [-PLAZA_R93,PLAZA_R93])for(const j of [-PLAZA_R93,PLAZA_R93])cells.push(plazaAt93(f,x+i,y+j));return cells
}
function plazaWalk93(f,x,y){return plazaFoot93(f,x,y).every(c=>c==='floor')}
function plazaRail93(c){return c.includes('void')&&c.some(t=>t==='floor'||t==='equipment')}
function plazaEdge93(r,p,dx,dy,reach=.76){
 if(!r?.plaza91||p.f===0||!plazaInside91(r,p.x))return null;
 const x=p.x-r.plaza91.x0,y=p.y,cx=Math.floor(x),cy=Math.floor(y);
 if(plazaAt93(p.f,x,y)!=='floor')return null;
 const axes=Math.abs(dx)>=Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)]]:[[0,Math.sign(dy)],[Math.sign(dx),0]];
 for(const [nx,ny] of axes){
  if(Math.abs(nx?dx:dy)<.38||plazaCell91(p.f,cx+nx,cy+ny)!=='void')continue;
  const line=nx?cx+(nx>0?1:0):cy+(ny>0?1:0),gap=nx?(line-x)*nx:(line-y)*ny;
  if(gap>=-.001&&gap<=reach)return {nx,ny,line,gap};
 }return null
}
function plazaClearHop93(p){if(p.hopV34){p.hopV34.request=0;p.hopV34.boost=0;p.hopV34.vz=0;p.hopV34.charge=false;p.hopV34.release=0}p.slideHop=0}
function plazaLeapSide91(r,p,dx,dy){const e=plazaEdge93(r,p,dx,dy);return e?.ny||0}
function plazaStartLeap91(r,p,stage,dx,dy){
 const old=p.plazaMotion91,late=old?.kind==='drop'&&!old.crossed&&old.t<=.44&&old.vz>0;
 if(old&&!late||p.plazaCD91>0||p.stam!==undefined&&p.stam<18||!late&&Math.abs(p.jumpZ||0)>.06||p.stun>0||p.down59||p.hold61||p.grip61||p.action59||p.carried59||p.haul59)return false;
 let edge=late?old.edge:plazaEdge93(r,p,dx,dy,.86);
 if(!edge&&!late){for(const [nx,ny] of [[0,1],[0,-1],[1,0],[-1,0]])if(dx*nx+dy*ny>=-.12){const e=plazaEdge93(r,p,nx,ny,.31);if(e&&(!edge||e.gap<edge.gap))edge=e}}
 if(!edge)return false;
 // Launch in the normal of the ledge; the far railing is cleared while airborne.
 const v=8.0+.10*Math.max(0,Math.min(4,stage)),z=p.jumpZ||0;
 p.plazaMotion91={kind:'leap',from:p.f,edge,x0:old?.x0??p.x,y0:old?.y0??p.y,t:0,vx:edge.nx*v,vy:edge.ny*v,vz:Math.sqrt(Math.max(3,5.9*5.9-2*PLAZA_G93*z)),z,crossed:false,brake:false,lastX:p.x,lastY:p.y};
 if(p.stam!==undefined)p.stam-=18;plazaClearHop93(p);return true
}
function plazaStairEntry91(r,p,dy){
 if(!r?.plaza91||Math.abs(dy)<.40)return null;
 for(const s of PLAZA_STAIRS91){if(Math.abs(p.x-r.plaza91.x0-s.x)>.68)continue;
  const north=p.y>=3.18&&p.y<=3.86&&dy>0,south=p.y>=9.14&&p.y<=9.82&&dy<0;
  if(!north&&!south)continue;
  const dir=(north?1:-1)*s.dir,to=p.f+dir;if(to<0||to>3)continue;
  return {to,x:s.x,dir,dy:north?1:-1};
 }return null
}
// Stair entries are real navigation nodes, not teleports.
function plazaStairGoal94(r,p,to,targetX){
 if(!r?.plaza91||to===p.f||to<0||to>3)return null;
 const dir=Math.sign(to-p.f),x0=r.plaza91.x0;
 return PLAZA_STAIRS91.map(s=>{const dy=dir*s.dir;return {x:x0+s.x,y:dy>0?3.50:9.50,dy,stair94:true,to:p.f+dir}})
 .sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)+(Number.isFinite(targetX)?(.22*(Math.abs(a.x-targetX)-Math.abs(b.x-targetX))):0))[0]
}
function plazaStartStair94(r,p,dy,speed){
 if(p.plazaMotion91||p.stun>0||p.life<=0||p.down59||p.hold61||p.grip61||p.action59||p.carried59||p.haul59||Math.abs(p.jumpZ||0)>.06)return false;
 const s=plazaStairEntry91(r,p,dy);if(!s)return false;
 const x0=p.x,x1=r.plaza91.x0+s.x,y0=p.y,y1=s.dy>0?9.42:3.58;
 p.plazaMotion91={kind:'stair',from:p.f,to:s.to,x0,y0,x1,y1,t:0,duration:Math.hypot(y1-y0,PLAZA_HEIGHT91)/Math.max(1.35,Math.min(2.65,speed)),lastX:x0,lastY:y0};plazaClearHop93(p);return true
}
// A fall begins at the rail, not at a preselected landing point. A short vault clears
// the metalwork and gravity/swept contacts determine which deck actually stops the body.
function plazaDropGoal92(rings,p,dx,dy){return plazaEdge93(rings[p.f],p,dx,dy,.60)}
function plazaStartDrop92(rings,p,dx,dy,speed=2.4,reach=.60){
 if(p.plazaMotion91||p.stun>0||p.down59||p.hold61||p.grip61||p.action59||p.carried59||p.haul59||Math.abs(p.jumpZ||0)>.06)return false;
 const edge=plazaEdge93(rings[p.f],p,dx,dy,reach);if(!edge)return false;
 const v=Math.max(1.9,Math.min(3.1,speed)),tx=edge.ny?dx*.68*v:edge.nx*v,ty=edge.nx?dy*.68*v:edge.ny*v;
 p.plazaMotion91={kind:'drop',from:p.f,edge,x0:p.x,y0:p.y,t:0,z:0,vx:tx,vy:ty,vz:4.95,crossed:false,brake:false,lastX:p.x,lastY:p.y};
 p.jumpZ=0;plazaClearHop93(p);return true
}
function plazaAiDrop92(rings,h,t){
 if(!t||t.f>=h.f||!plazaInside91(rings[h.f],h.x)||!plazaInside91(rings[t.f],t.x))return false;
 const x=plazaMapped91(rings,t,h.f),dx=x-h.x,dy=t.y-h.y,n=Math.hypot(dx,dy);
 if(n>9||n<.01)return false;return plazaStartDrop92(rings,h,dx/n,dy/n,2.4,.34)
}
function plazaEquipTop93(f,x,y){
 let h=0;for(const i of [-PLAZA_R93,PLAZA_R93])for(const j of [-PLAZA_R93,PLAZA_R93]){
  const a=x+i,b=y+j;if(plazaAt93(f,a,b)!=='equipment')continue;
  const q=PLAZA_COVER92[f].find(([X,Y,w,d])=>a>=X&&a<X+w&&b>=Y&&b<Y+d);
  h=Math.max(h,q?({vessel:3.0,rack:1.98,console:1.62,bench:1.24,crate:(q[0]+q[1]+f)%2?1.23:.87}[q[4]]||1.25):.74);
 }return h
}
function plazaAirBlock93(f,x,y,absolute){
 const cells=plazaFoot93(f,x,y),z=absolute-f*PLAZA_HEIGHT91;
 if(cells.includes('wall'))return true;
 if(z>=-.02&&z<PLAZA_HEIGHT91&&plazaEquipTop93(f,x,y)>z+.006)return true;
 return z>=-.02&&z<PLAZA_RAIL93+.045&&plazaRail93(cells)
}
// Contact on an equipment top or rail is resolved by a local lateral impulse, never by
// dragging the player to a chosen floor position. The capsule then falls off the obstacle.
function plazaEscape93(f,x,y,a,kind){
 let best=null,score=Infinity;for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
  if(!i&&!j)continue;const X=x+i*.20,Y=y+j*.20,c=plazaFoot93(f,X,Y);
  if(c.includes('wall')||c.includes('equipment')||plazaRail93(c)||c.includes('stair'))continue;
  if(kind==='rail'&&f===a.from&&!a.crossed&&c.includes('floor'))continue;
  const d=Math.hypot(i,j),s=d-(i*a.vx+j*a.vy)/Math.max(1,d)*.12;
  if(s<score){score=s;best=[i/d,j/d]}
 }return best||[a.edge.nx,a.edge.ny]
}
function plazaContact93(a,x,y,oldZ,newZ){
 const from=a.from*PLAZA_HEIGHT91,hi=oldZ+from,lo=newZ+from;
 for(let f=Math.min(a.from,3);f>=0;f--){
  const base=f*PLAZA_HEIGHT91,c=plazaFoot93(f,x,y),eq=plazaEquipTop93(f,x,y);
  let kind=null,top=base;
  if(eq>0){kind='equipment';top+=eq}
  else if(plazaRail93(c)){kind='rail';top+=PLAZA_RAIL93}
  else if(c.every(q=>q==='floor'))kind='floor';
  else if(f===0&&c.some(q=>q==='stair'||q==='floor')){kind='rim';top+=.04}
  if(kind&&hi>=top-.00001&&lo<=top)return {f,kind,z:top-from};
 }return null
}
function plazaAirStep93(rings,p,a,dt,dx,dy){
 const from=a.from,r=rings[from],offset=r.plaza91.x0,base=from*PLAZA_HEIGHT91;
 let x=p.x-offset,y=p.y,land=null;
 // Small fixed maximum steps prevent tunneling even on a 20 Hz server or a slow frame.
 for(let n=Math.max(1,Math.ceil(dt*120)),i=0;i<n;i++){
  const d=dt/n;a.t+=d;
  if(a.crossed&&a.kind==='drop'&&!a.contact){const drag=Math.exp(-.62*d);a.vx=a.vx*drag+dx*.55*d;a.vy=a.vy*drag+dy*.55*d}
  if(a.brake){const drag=Math.exp(-11*d);a.vx*=drag;a.vy*=drag}
  const oldZ=a.z,newZ=oldZ+a.vz*d-.5*PLAZA_G93*d*d;
  a.vz-=PLAZA_G93*d;
  const abs=base+newZ,f=Math.max(0,Math.min(3,Math.floor((abs+.00001)/PLAZA_HEIGHT91)));
  const blocked=(X,Y)=>plazaAirBlock93(f,X,Y,abs);
  let X=x+a.vx*d,Y=y+a.vy*d;
  // When a rail or prop is underneath the capsule, use its top as support during
  // the horizontal phase; otherwise prevent crossing the solid side face.
  const test=(X,Y)=>a.contact?plazaFoot93(f,X,Y).includes('wall'):blocked(X,Y);
  if(!test(X,y))x=X;else if(a.crossed)a.vx=0;
  if(!test(x,Y))y=Y;else if(a.crossed)a.vy=0;
  // Keep a body against the starting rail until its feet clear the rail top.
  const e=a.edge,signed=e.nx?(x-e.line)*e.nx:(y-e.line)*e.ny;
  if(!a.crossed&&signed>PLAZA_R93+.015)a.crossed=true;
  if(a.crossed&&a.kind==='leap'&&newZ>.02&&plazaWalk93(from,x,y))a.brake=true;
  const hit=a.vz<=0?plazaContact93(a,x,y,oldZ,newZ):null;
  if(hit){
   a.z=hit.z;a.vz=0;
   if(hit.kind==='floor'){land=hit;break}
   const key=hit.f+':'+hit.kind;
   if(a.contact!==key){a.escape=plazaEscape93(hit.f,x,y,a,hit.kind);a.contact=key}
   a.vx=a.escape[0]*2.35;a.vy=a.escape[1]*2.35;a.brake=false;
  }else{a.z=newZ;a.contact=null}
  // Ground is continuous. Last-resort contact recovery only for a numerical corner.
  if(a.z+base<-.06){
   const dir=plazaEscape93(0,x,y,a,'rim');a.z=-base+.04;a.vz=0;a.vx=dir[0]*2.35;a.vy=dir[1]*2.35;a.contact='0:rim';a.escape=dir;a.brake=false;
   if(plazaWalk93(0,x,y)){land={f:0,kind:'floor',z:-base};break}
  }
 }
 p.x=x+offset;p.y=y;p.jumpZ=a.z;a.lastX=p.x;a.lastY=p.y;
 if(land){
  p.f=land.f;p.x=rings[land.f].plaza91.x0+x;p.jumpZ=0;p.plazaMotion91=null;p.plazaCD91=.16;
  if(a.kind==='drop'||land.f<from)p.stun=Math.max(p.stun||0,1);
  return {landed:true,previous:from,plaza:land.f<from?'drop':a.kind}
 }
 return {landed:false,previous:from,plaza:a.kind}
}
function plazaCancel91(p){
 const a=p.plazaMotion91;if(!a)return;
 // Do not overwrite a respawn/teleport performed by the caller before resetHop.
 if(p.f===a.from&&Math.abs(p.x-a.lastX)<.01&&Math.abs(p.y-a.lastY)<.01){p.x=a.x0;p.y=a.y0}
 p.plazaMotion91=null;p.jumpZ=0;p.slideHop=0;
}
function plazaMotionStep91(rings,p,dt,input,speed,hunter,stage){
 dt=Math.max(0,Math.min(.15,Number(dt)||0));p.plazaCD91=Math.max(0,(p.plazaCD91||0)-dt);const r=rings[p.f];
 const f=Number(input.forward)||0,s=Number(input.side)||0,len=Math.hypot(f,s)||1,ang=p.a??p.heading??0,dx=(Math.cos(ang)*f-Math.sin(ang)*s)/len,dy=(Math.sin(ang)*f+Math.cos(ang)*s)/len;
 let a=p.plazaMotion91,started=false;
 if(p.down59||p.carried59||p.haul59||p.action59||p.grip61||p.hold61||p.life<=0||p.stun>0&&(!a||a.kind==='stair')){if(a)plazaCancel91(p);return null}
 if(hunter&&p.hopV34?.request>0&&(!a||a.kind==='drop')&&Math.abs(p.jumpZ||0)<2.2){
  const lx=f||s?dx:Math.cos(ang),ly=f||s?dy:Math.sin(ang);
  started=plazaStartLeap91(r,p,stage,lx,ly);if(started)a=p.plazaMotion91;
 }
 if(!a&&r?.plaza91&&plazaInside91(r,p.x)&&speed>0&&Math.abs(p.jumpZ||0)<.06){
  // Let normal locomotion come right up to the rail. SPACE wins, including a brief
  // grace window during the first upward vault, so no input is swallowed by a fall.
  if(hunter&&(f||s))started=plazaStartDrop92(rings,p,dx,dy,speed,Math.min(.38,PLAZA_R93+.028+speed*dt));
  if(!p.plazaMotion91)started=plazaStartStair94(r,p,dy,speed);a=p.plazaMotion91;
 }
 if(!a)return null;
 if(a.from!==p.f){p.plazaMotion91=null;p.jumpZ=0;return null}
 if(a.kind!=='stair'){
  const result=plazaAirStep93(rings,p,a,dt,p.stun>0?0:dx,p.stun>0?0:dy);
  if(p.hopV34?.request>0)p.hopV34.request=Math.max(0,p.hopV34.request-dt);
  p.slideHop=0;return {dx:0,dy:0,jumped:started&&a.kind==='leap',started,...result}
 }
 a.t=Math.min(a.duration,a.t+dt);const u=a.t/a.duration;
 p.x=a.x0+(a.x1-a.x0)*Math.min(1,u*5);p.y=a.y0+(a.y1-a.y0)*u;
 p.jumpZ=(a.to-a.from)*PLAZA_HEIGHT91*u;p.slideHop=0;a.lastX=p.x;a.lastY=p.y;
 const landed=u>=1,previous=p.f;
 if(landed){p.x=rings[a.to].plaza91.x0+a.x1-r.plaza91.x0;p.y=a.y1;p.f=a.to;p.jumpZ=0;p.plazaMotion91=null;p.plazaCD91=.20}
 return {dx:0,dy:0,jumped:false,landed,plaza:a.kind,started,previous};
}
function plazaAiLeap91(r,h,t,stage){
 if(!t||t.f!==h.f||!plazaInside91(r,t.x)||Math.abs(t.x-h.x)>3.0||Math.abs(t.y-h.y)<5||Math.abs(t.y-h.y)>8.5)return false;
 const dy=Math.sign(t.y-h.y);if(!plazaStartLeap91(r,h,stage,0,dy))return false;
 h.a=h.heading=dy*Math.PI/2;return true
}
if(typeof module==='object'&&module.exports)module.exports={PLAZA_WIDTH91,PLAZA_HEIGHT91,PLAZA_G93,PLAZA_R93,PLAZA_RAIL93,plazaEdge93,plazaWalk93,plazaFoot93,plazaAirStep93,PLAZA_COVER92,PLAZA_CACHES92,PLAZA_ITEMS92,plazaScan92,plazaSupplies92,plazaUseSupply92,plazaDropGoal92,plazaStartDrop92,plazaAiDrop92,PLAZA_CUTS91,PLAZA_BRIDGES91,PLAZA_STAIRS91,plazaCell91,plazaInside91,plazaShift91,plazaAdd91,plazaSight91,plazaMapped91,plazaLeapSide91,plazaStartLeap91,plazaStairEntry91,plazaCancel91,plazaMotionStep91,plazaAiLeap91,plazaStairGoal94,plazaStartStair94};
