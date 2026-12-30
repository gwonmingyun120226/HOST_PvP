'use strict';
// The four logical decks share this 30 x 11 m research atrium. A/B/C/D = levels 1/2/3/4.
const PLAZA_WIDTH91=30,PLAZA_HEIGHT91=3.25,PLAZA_CUTS91=[69,84,69,159],PLAZA_BRIDGES91=[-1,11,16,21],PLAZA_STAIRS91=[{x:3.5,dir:1},{x:26.5,dir:-1}];
function plazaCell91(f,x,y){
 if(x<0||x>=PLAZA_WIDTH91||y<1||y>=12||(x===0||x===29)&&(y<5||y>7))return 'wall';
 if(y>=4&&y<9&&((x>=2&&x<5)||(x>=25&&x<28)))return 'stair';
 if(f===0){if((x>=14&&x<17&&y>=5&&y<8)||([8,21].includes(x)&&[5,7].includes(y)))return 'equipment';return 'floor'}
 if(x>=6&&x<24&&y>=4&&y<9&&!(x>=PLAZA_BRIDGES91[f]&&x<PLAZA_BRIDGES91[f]+2))return 'void';
 return 'floor';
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
 if(x<6.65||x>23.35||x>b-.55&&x<b+2.55)return 0;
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
 p.slideHop=0;a.lastX=p.x;a.lastY=p.y;
 const landed=u>=1,previous=p.f;
 if(landed){p.x=rings[a.to].plaza91.x0+a.x1-r.plaza91.x0;p.y=a.y1;p.f=a.to;p.jumpZ=0;p.plazaMotion91=null;p.plazaCD91=a.kind==='leap'?.75:.20}
 return {dx:0,dy:0,jumped:started&&a.kind==='leap',landed,plaza:a.kind,started,previous};
}
function plazaAiLeap91(r,h,t,stage){
 if(!t||t.f!==h.f||!plazaInside91(r,t.x)||Math.abs(t.x-h.x)>3.0||Math.abs(t.y-h.y)<5||Math.abs(t.y-h.y)>8.5)return false;
 const dy=Math.sign(t.y-h.y);if(!plazaStartLeap91(r,h,stage,0,dy))return false;
 h.a=h.heading=dy*Math.PI/2;return true
}
if(typeof module==='object'&&module.exports)module.exports={PLAZA_WIDTH91,PLAZA_HEIGHT91,PLAZA_CUTS91,PLAZA_BRIDGES91,PLAZA_STAIRS91,plazaCell91,plazaInside91,plazaShift91,plazaAdd91,plazaSight91,plazaMapped91,plazaLeapSide91,plazaStartLeap91,plazaStairEntry91,plazaCancel91,plazaMotionStep91,plazaAiLeap91};
