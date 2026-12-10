'use strict';
// Identical warehouse physics in the browser and authoritative Node server.
// Slide off the support, free-fall at 9.81 m/s², then two damped impacts.
const CRATE_PUSH_TIME_V34=.18, CRATE_GRAVITY_V34=9.81, CRATE_RESTITUTION_V34=.24;
function crateImpactV34(b){return CRATE_PUSH_TIME_V34+Math.sqrt(2*Math.max(0,b.raised)/CRATE_GRAVITY_V34);}
function crateEndV34(b){const v=Math.sqrt(2*CRATE_GRAVITY_V34*Math.max(0,b.raised)),e=CRATE_RESTITUTION_V34;return crateImpactV34(b)+2*v*(e+e*e)/CRATE_GRAVITY_V34;}
function cratePoseV34(b){
 const age=Math.max(0,b.age),u=Math.min(1,age/CRATE_PUSH_TIME_V34),t=Math.max(0,age-CRATE_PUSH_TIME_V34),impact=crateImpactV34(b);
 let bottom=Math.max(0,b.raised-.5*CRATE_GRAVITY_V34*t*t);
 if(age>=impact){
  bottom=0;let elapsed=age-impact,v=Math.sqrt(2*CRATE_GRAVITY_V34*Math.max(0,b.raised))*CRATE_RESTITUTION_V34;
  for(let i=0;i<2&&age<crateEndV34(b);i++){
   const duration=2*v/CRATE_GRAVITY_V34;
   if(elapsed<duration){bottom=Math.max(0,v*elapsed-.5*CRATE_GRAVITY_V34*elapsed*elapsed);break;}
   elapsed-=duration;v*=CRATE_RESTITUTION_V34;
  }
 }
 return {x:b.sx+(b.tx-b.sx)*u,y:b.sy+(b.ty-b.sy)*u,bottom};
}
function crateWallV34(r,x,y){return (r.cratesV34||[]).some(b=>{if(b.age<0)return false;let q=cratePoseV34(b);const hit=(X,Y)=>{const dx=((x-X+r.size/2)%r.size+r.size)%r.size-r.size/2;return Math.abs(dx)<=b.w/2&&Math.abs(y-Y)<=b.d/2;};return hit(b.tx,b.ty)||(q.bottom<1.7&&hit(q.x,q.y));});}
function crateOccupiedV34(b,players,f,pos=b){const minX=Math.min(b.sx,pos.tx)-b.w/2-.24,maxX=Math.max(b.sx,pos.tx)+b.w/2+.24,minY=Math.min(b.sy,pos.ty)-b.d/2-.24,maxY=Math.max(b.sy,pos.ty)+b.d/2+.24;return players.some(q=>q&&q.f===f&&!(q.life<=0)&&!q.escaped&&!q.out&&!q.hidden&&q.x>minX&&q.x<maxX&&q.y>minY&&q.y<maxY);}
function startCrateV34(r,b,players,f){if(!b||b.age>=0)return false;let landings=(b.landings||[b]).slice();const actor=players[0];if(actor&&actor.f===f)landings.sort((a,c)=>Math.hypot(c.tx-actor.x,c.ty-actor.y)-Math.hypot(a.tx-actor.x,a.ty-actor.y));let pos=landings.find(q=>!crateOccupiedV34(b,players,f,q)&&!(r.cratesV34||[]).some(other=>other!==b&&other.age>=0&&Math.abs(other.tx-q.tx)<(other.w+b.w)/2&&Math.abs(other.ty-q.ty)<(other.d+b.d)/2));if(!pos)return false;b.tx=pos.tx;b.ty=pos.ty;b.age=0;return true;}
function tickCratesV34(rings,dt,onLand){for(let [f,r] of rings.entries())for(let b of r.cratesV34||[]){let end=crateEndV34(b);if(b.age<0||b.age>=end)continue;let previous=b.age;b.age=Math.min(end,b.age+Math.max(0,dt));if(previous<crateImpactV34(b)&&b.age>=crateImpactV34(b)&&onLand)onLand(f,b);}}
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
// Find a collision-free, directly aimed test position without modifying crate state.
function crateTestViewV34(r,solid){
 for(const b of r.cratesV34||[]){
  if(b.age>=0)continue;
  for(const d of [1.35,1.6,1.85,2.05])for(let k=0;k<32;k++){
   const a=k*Math.PI/16,x=b.sx-d*Math.cos(a),y=b.sy-d*Math.sin(a);
   if([[-.20,-.20],[-.20,.20],[.20,-.20],[.20,.20],[0,0]].some(([dx,dy])=>solid(x+dx,y+dy)))continue;
   const p={f:3,x,y,a,life:2},pitch=Math.atan2(b.raised+b.h/2-.82,d);
   if(crateAimV34(r,p,pitch,b)!==b)continue;
   if(!(b.landings||[b]).some(q=>!crateOccupiedV34(b,[p],3,q)))continue;
   return {...p,pitch,crateIndex:b.i};
  }
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports={crateImpactV34,crateTestViewV34,crateEndV34,cratePoseV34,crateWallV34,crateOccupiedV34,startCrateV34,tickCratesV34,crateAimV34};
