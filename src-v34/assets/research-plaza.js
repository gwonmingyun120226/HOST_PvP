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
function plazaLeapSide91(r,p,dx,dy){
 if(!r?.plaza91||r.plaza91.f===0||!plazaInside91(r,p.x)||Math.abs(dy)<.72)return 0;
 const x=p.x-r.plaza91.x0,b=PLAZA_BRIDGES91[r.plaza91.f];
 if(x<6.65||x>PLAZA_WIDTH91-6.65||x>b-.55&&x<b+2.55)return 0;
 return p.y>=3.05&&p.y<=3.82&&dy>0?1:p.y>=9.18&&p.y<=9.95&&dy<0?-1:0;
}
function plazaStartLeap91(r,p,stage,dx,dy){
 const side=plazaLeapSide91(r,p,dx,dy);if(!side||p.plazaMotion91||p.plazaCD91>0||p.stam!==undefined&&p.stam<18||Math.abs(p.jumpZ||0)>.06||p.stun>0||p.down59||p.hold61||p.grip61||p.action59||p.carried59||p.haul59)return false;
 const y=side>0?9.55:3.45,x=p.x;
 p.plazaMotion91={kind:'leap',from:p.f,to:p.f,x0:x,y0:p.y,x1:x,y1:y,t:0,duration:1.03-.055*Math.max(0,Math.min(4,stage)),lastX:x,lastY:p.y};
 if(p.stam!==undefined)p.stam-=18;if(p.hopV34){p.hopV34.request=0;p.hopV34.boost=0;p.hopV34.vz=0}
 p.slideHop=0;p.jumpZ=0;return true;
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
// Approach any open ledge (including the sides of a bridge) to vault down.
function plazaDropGoal92(rings,p,dx,dy){
 const r=rings[p.f];if(p.f===0||!plazaInside91(r,p.x)||Math.hypot(dx,dy)<.4)return null;
 const x=p.x-r.plaza91.x0,y=p.y;
 if(plazaCell91(p.f,Math.floor(x),Math.floor(y))!=='floor')return null;
 const axes=Math.abs(dx)>=Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)]]:[[0,Math.sign(dy)],[Math.sign(dx),0]];
 const cell=(f,a,b)=>plazaCell91(f,Math.floor(a),Math.floor(b)),open=(f,a,b)=>[-.23,.23].every(i=>[-.23,.23].every(j=>cell(f,a+i,b+j)==='floor'));
 for(const [sx,sy] of axes){
  if(Math.abs(sx?dx:dy)<.40)continue;
  if(cell(p.f,x+sx*.51,y+sy*.51)!=='void')continue;
  let xx=x+sx*.98,yy=y+sy*.98,tx=xx,ty=yy,to=-1;
  // Land on the first lower deck that has physical flooring under the trajectory.
  for(let k=p.f-1;k>=0;k--){
   const c=cell(k,xx,yy);if(c==='void'||c==='stair'&&k>0)continue;
   if(open(k,xx,yy)){to=k;break}
   let best=Infinity;
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const a=Math.floor(xx)+i+.5,b=Math.floor(yy)+j+.5,d=Math.hypot(a-xx,b-yy);
    if(d<best&&d<=2.7&&open(k,a,b)){best=d;tx=a;ty=b;to=k}
   }
   if(to>=0)break;
  }
  if(to>=0)return {to,x:r.plaza91.x0+xx,y:yy,tx:r.plaza91.x0+tx,ty};
 }return null;
}
function plazaStartDrop92(rings,p,dx,dy){
 if(p.plazaMotion91||p.stun>0||p.down59||p.hold61||p.grip61||p.action59||p.carried59||p.haul59||Math.abs(p.jumpZ||0)>.06)return false;
 const goal=plazaDropGoal92(rings,p,dx,dy);if(!goal)return false;
 p.plazaMotion91={kind:'drop',from:p.f,to:goal.to,x0:p.x,y0:p.y,x1:goal.tx,y1:goal.ty,edgeX:goal.x,edgeY:goal.y,t:0,duration:.40+Math.sqrt(2*((p.f-goal.to)*PLAZA_HEIGHT91+1.18)/13.8),lastX:p.x,lastY:p.y};
 if(p.hopV34){p.hopV34.request=0;p.hopV34.vz=0;p.hopV34.boost=0}
 p.jumpZ=0;p.slideHop=0;return true;
}
function plazaAiDrop92(rings,h,t){
 if(!t||t.f>=h.f||!plazaInside91(rings[h.f],h.x)||!plazaInside91(rings[t.f],t.x))return false;
 const r=rings[h.f],x=plazaMapped91(rings,t,h.f),dx=x-h.x,dy=t.y-h.y;
 if(Math.hypot(dx,dy)>9)return false;
 const n=Math.hypot(dx,dy)||1;return plazaStartDrop92(rings,h,dx/n,dy/n);
}
function plazaCancel91(p){
 const a=p.plazaMotion91;if(!a)return;
 // Do not overwrite a respawn/teleport performed by the caller before resetHop.
 if(p.f===a.from&&Math.abs(p.x-a.lastX)<.01&&Math.abs(p.y-a.lastY)<.01){p.x=a.x0;p.y=a.y0}
 p.plazaMotion91=null;p.jumpZ=0;p.slideHop=0;
}
function plazaMotionStep91(rings,p,dt,input,speed,hunter,stage){
 p.plazaCD91=Math.max(0,(p.plazaCD91||0)-dt);const r=rings[p.f];
 const f=Number(input.forward)||0,s=Number(input.side)||0,len=Math.hypot(f,s)||1,ang=p.a??p.heading??0,dx=(Math.cos(ang)*f-Math.sin(ang)*s)/len,dy=(Math.sin(ang)*f+Math.cos(ang)*s)/len;
 if(p.stun>0||p.down59||p.carried59||p.haul59||p.action59||p.grip61||p.hold61||p.life<=0){if(p.plazaMotion91)plazaCancel91(p);return null}
 let a=p.plazaMotion91,started=false;
 if(!a&&r?.plaza91&&plazaInside91(r,p.x)&&speed>0&&Math.abs(p.jumpZ||0)<.06){
  if(hunter&&p.hopV34?.request>0){const lx=f||s?dx:Math.cos(ang),ly=f||s?dy:Math.sin(ang);started=plazaStartLeap91(r,p,stage,lx,ly)}
  if(hunter&&!p.plazaMotion91&&(f||s))started=plazaStartDrop92(rings,p,dx,dy);
  if(!p.plazaMotion91){const stairs=plazaStairEntry91(r,p,dy);
   if(stairs){const x0=p.x,x1=r.plaza91.x0+stairs.x,y0=p.y,y1=stairs.dy>0?9.42:3.58;
    p.plazaMotion91={kind:'stair',from:p.f,to:stairs.to,x0,y0,x1,y1,t:0,duration:Math.hypot(y1-y0,PLAZA_HEIGHT91)/Math.max(1.35,Math.min(2.65,speed)),lastX:x0,lastY:y0};started=true;
    if(p.hopV34){p.hopV34.request=0;p.hopV34.vz=0;p.hopV34.boost=0}
   }
  }a=p.plazaMotion91;
 }
 if(!a)return null;
 if(a.from!==p.f){p.plazaMotion91=null;p.jumpZ=0;return null}
 a.t=Math.min(a.duration,a.t+dt);const u=a.t/a.duration;
 const travel=a.kind==='leap'?Math.max(0,Math.min(1,(u-.20)/.60)):u;
 p.x=a.x0+(a.x1-a.x0)*Math.min(1,u*5);p.y=a.y0+(a.y1-a.y0)*travel;
 p.jumpZ=a.kind==='leap'?1.62*4*u*(1-u):(a.to-a.from)*PLAZA_HEIGHT91*u;
 if(a.kind==='drop'){
  const vault=Math.min(1,a.t/.40),v=(a.t-.40)/(a.duration-.40);
  if(vault<1){const h=Math.max(0,(vault-.44)/.56);p.x=a.x0+(a.edgeX-a.x0)*h;p.y=a.y0+(a.edgeY-a.y0)*h;p.jumpZ=1.18*Math.min(1,vault/.44)}
  else{const u=Math.max(0,Math.min(1,v));p.x=a.edgeX+(a.x1-a.edgeX)*u;p.y=a.edgeY+(a.y1-a.edgeY)*u;p.jumpZ=1.18-((a.from-a.to)*PLAZA_HEIGHT91+1.18)*u*u}
 }
 p.slideHop=0;a.lastX=p.x;a.lastY=p.y;
 const landed=u>=1,previous=p.f;
 if(landed){p.x=rings[a.to].plaza91.x0+a.x1-r.plaza91.x0;p.y=a.y1;p.f=a.to;p.jumpZ=0;p.plazaMotion91=null;p.plazaCD91=a.kind==='leap'?.75:.20;if(a.kind==='drop'){p.stun=Math.max(p.stun||0,1)}}
 return {dx:0,dy:0,jumped:started&&a.kind==='leap',landed,plaza:a.kind,started,previous};
}
function plazaAiLeap91(r,h,t,stage){
 if(!t||t.f!==h.f||!plazaInside91(r,t.x)||Math.abs(t.x-h.x)>3.0||Math.abs(t.y-h.y)<5||Math.abs(t.y-h.y)>8.5)return false;
 const dy=Math.sign(t.y-h.y);if(!plazaStartLeap91(r,h,stage,0,dy))return false;
 h.a=h.heading=dy*Math.PI/2;return true
}
if(typeof module==='object'&&module.exports)module.exports={PLAZA_WIDTH91,PLAZA_HEIGHT91,PLAZA_COVER92,PLAZA_CACHES92,PLAZA_ITEMS92,plazaScan92,plazaSupplies92,plazaUseSupply92,plazaDropGoal92,plazaStartDrop92,plazaAiDrop92,PLAZA_CUTS91,PLAZA_BRIDGES91,PLAZA_STAIRS91,plazaCell91,plazaInside91,plazaShift91,plazaAdd91,plazaSight91,plazaMapped91,plazaLeapSide91,plazaStartLeap91,plazaStairEntry91,plazaCancel91,plazaMotionStep91,plazaAiLeap91};
