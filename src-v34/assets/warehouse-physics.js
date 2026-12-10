'use strict';
// Identical warehouse physics in the browser and authoritative Node server.
function crateEndV34(b){return .18+Math.sqrt(2*b.raised/9.81);}
function cratePoseV34(b){let age=Math.max(0,b.age),u=Math.min(1,age/.18),t=Math.max(0,age-.18);return {x:b.sx+(b.tx-b.sx)*u,y:b.sy+(b.ty-b.sy)*u,bottom:age>=crateEndV34(b)?0:Math.max(0,b.raised-4.905*t*t)};}
function crateWallV34(r,x,y){return (r.cratesV34||[]).some(b=>{if(b.age<0)return false;let q=cratePoseV34(b);const hit=(X,Y)=>{const dx=((x-X+r.size/2)%r.size+r.size)%r.size-r.size/2;return Math.abs(dx)<=b.w/2&&Math.abs(y-Y)<=b.d/2;};return hit(b.tx,b.ty)||(q.bottom<1.7&&hit(q.x,q.y));});}
function crateOccupiedV34(b,players,f,pos=b){const minX=Math.min(b.sx,pos.tx)-b.w/2-.24,maxX=Math.max(b.sx,pos.tx)+b.w/2+.24,minY=Math.min(b.sy,pos.ty)-b.d/2-.24,maxY=Math.max(b.sy,pos.ty)+b.d/2+.24;return players.some(q=>q&&q.f===f&&!(q.life<=0)&&!q.escaped&&!q.out&&!q.hidden&&q.x>minX&&q.x<maxX&&q.y>minY&&q.y<maxY);}
function startCrateV34(r,b,players,f){if(!b||b.age>=0)return false;let pos=(b.landings||[b]).find(q=>!crateOccupiedV34(b,players,f,q)&&!(r.cratesV34||[]).some(other=>other!==b&&other.age>=0&&Math.abs(other.tx-q.tx)<(other.w+b.w)/2&&Math.abs(other.ty-q.ty)<(other.d+b.d)/2));if(!pos)return false;b.tx=pos.tx;b.ty=pos.ty;b.age=0;return true;}
function tickCratesV34(rings,dt,onLand){for(let [f,r] of rings.entries())for(let b of r.cratesV34||[]){let end=crateEndV34(b);if(b.age<0||b.age>=end)continue;b.age=Math.min(end,b.age+dt);if(b.age>=end&&onLand)onLand(f,b);}}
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
if(typeof module==='object'&&module.exports)module.exports={crateEndV34,cratePoseV34,crateWallV34,crateOccupiedV34,startCrateV34,tickCratesV34,crateAimV34};
