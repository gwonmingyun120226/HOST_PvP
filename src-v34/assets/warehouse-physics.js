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
function activeCratesV34(r){return r.activeCratesV34||r.cratesV34||[];}
function crateFootprintV34(r,b,x,y,X,Y,rad=0){const dx=((x-X+r.size/2)%r.size+r.size)%r.size-r.size/2;return Math.abs(dx)<=b.w/2+rad&&Math.abs(y-Y)<=b.d/2+rad;}
function crateWallV34(r,x,y,height=0){return activeCratesV34(r).some(b=>{
 if(b.age<0)return false;
 if(b.age>=crateEndV34(b))return height+.0001<b.h&&crateFootprintV34(r,b,x,y,b.tx,b.ty);
 let q=cratePoseV34(b);return crateFootprintV34(r,b,x,y,b.tx,b.ty)||(q.bottom<1.7&&crateFootprintV34(r,b,x,y,q.x,q.y));
});}
function crateSupportV34(r,p){let top=0;for(const b of activeCratesV34(r))if(b.age>=crateEndV34(b)&&(p.jumpZ||0)+.0001>=b.h&&crateFootprintV34(r,b,p.x,p.y,b.tx,b.ty,.19))top=Math.max(top,b.h);return top;}
function crateOccupiedV34(b,players,f,pos=b){const minX=Math.min(b.sx,pos.tx)-b.w/2-.24,maxX=Math.max(b.sx,pos.tx)+b.w/2+.24,minY=Math.min(b.sy,pos.ty)-b.d/2-.24,maxY=Math.max(b.sy,pos.ty)+b.d/2+.24;return players.some(q=>q&&q.f===f&&!(q.life<=0)&&!q.escaped&&!q.out&&!q.hidden&&q.x>minX&&q.x<maxX&&q.y>minY&&q.y<maxY);}
function crateLandingsV34(b,actor){
 const list=(b.landings||[b]).slice();
 if(b.rackIndex!==undefined&&actor){
  const side=Math.sign(actor.y-b.sy);
  return list.filter(q=>Math.sign(q.ty-b.sy)===side);
 }
 return list;
}
function startCrateV34(r,b,players,f){
 if(!b||b.age>=0)return false;
 const actor=players[0],landings=crateLandingsV34(b,actor?.f===f?actor:null);
 const pos=landings.find(q=>!crateOccupiedV34(b,players,f,q)&&!activeCratesV34(r).some(other=>other!==b&&other.age>=0&&Math.abs(other.tx-q.tx)<(other.w+b.w)/2+.03&&Math.abs(other.ty-q.ty)<(other.d+b.d)/2+.03));
 if(!pos)return false;
 b.tx=pos.tx;b.ty=pos.ty;b.age=0;if(r.activeCratesV34)r.activeCratesV34.push(b);return true;
}
function tickCratesV34(rings,dt,onLand){for(let [f,r] of rings.entries())for(let b of activeCratesV34(r)){let end=crateEndV34(b);if(b.age<0||b.age>=end)continue;let previous=b.age;b.age=Math.min(end,b.age+Math.max(0,dt));if(previous<crateImpactV34(b)&&b.age>=crateImpactV34(b)&&onLand)onLand(f,b);}}
function crateAimV34(r,p,pitch=null,only=null){
 let best=null,score=Infinity;
 if(!r||!p||!Number.isFinite(p.a))return null;
 for(let b of only?[only]:(r.cratesV34||[])){
  if(b.age>=0||only&&b!==only)continue;
  const dx=((b.sx-p.x+r.size/2)%r.size+r.size)%r.size-r.size/2,dy=b.sy-p.y,d=Math.hypot(dx,dy);
  if(d>(b.rackIndex!==undefined?2.35:2.15)||d<.05)continue;if(b.rackIndex!==undefined&&!crateLandingsV34(b,p).length)continue;
  const a=Math.atan2(dy,dx)-p.a,ang=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
  if(d>.7&&ang>(only?1.15:d<1.0?1.05:.90))continue;
  const room=r.rooms.find(q=>b.sx>=q.x0&&b.sx<q.x1&&b.sy>=q.y0&&b.sy<q.y1+1);
  if(b.rackIndex===undefined&&(!room||p.x<room.x0||p.x>=room.x1||p.y<room.y0||p.y>=room.y1+1))continue;
  let blocked=false;
  for(let l=.15;l<d-.65;l+=.10){let x=Math.floor(((p.x+dx*l/d)%r.size+r.size)%r.size),y=Math.floor(p.y+dy*l/d);if([1,3,4].includes(r.grid[y]?.[x])||(r.grid[y]?.[x]===2&&b.rackIndex!==undefined&&!(y===Math.floor(b.rackY)&&Math.abs(x+.5-b.rackX)<b.rackLen/2+.01))){blocked=true;break;}}
  if(blocked)continue;
  const eye=p.eyeV34??.82,elev=Math.atan2(b.raised+b.h/2-eye,Math.max(.2,d)),err=Number.isFinite(pitch)?Math.abs(elev-pitch):0;
  if(err>(b.rackIndex!==undefined?(only?.42:.26):(d<1.0?1.2:.95)))continue;if(b.rackIndex!==undefined&&!only&&ang>.34)continue;
  const sc=ang*2+err*(b.rackIndex!==undefined?2:.40)+d*.25;if(sc<score){score=sc;best=b;}
 }
 return best;
}
// Find a collision-free, directly aimed test position without modifying crate state.
function crateTestViewV34(r,solid){
 for(const b of (r.cratesV34||[]).slice().sort((a,b)=>Math.abs(a.sx-43.5)+Math.abs(a.sy-6.5)*3+Math.abs(a.raised-1.02)-Math.abs(b.sx-43.5)-Math.abs(b.sy-6.5)*3-Math.abs(b.raised-1.02))){
  if(b.age>=0)continue;
  for(const d of [1.35,1.6,1.85,2.05])for(let k=0;k<32;k++){
   const a=k*Math.PI/16,x=b.sx-d*Math.cos(a),y=b.sy-d*Math.sin(a);
   if([[-.20,-.20],[-.20,.20],[.20,-.20],[.20,.20],[0,0]].some(([dx,dy])=>solid(x+dx,y+dy)))continue;
   const p={f:3,x,y,a,life:2},pitch=Math.atan2(b.raised+b.h/2-.82,d);
   if(crateAimV34(r,p,pitch,b)!==b)continue;
   if(!crateLandingsV34(b,p).some(q=>!crateOccupiedV34(b,[p],3,q)))continue;
   return {...p,pitch,crateIndex:b.i};
  }
 }
 return null;
}
// Exact original rack carton geometry, shared with rackMesh().
function rackCartonSpecsV34(variant){
 const specs=[];
 for(const y of [.13,.94,1.76,2.57])for(let j=0;j<2;j++){
  if((variant+Math.round(y*10)+j)%9===0)continue;
  specs.push({slot:specs.length,j,x:-.23+j*.46,y:y+.08,z:(j%2)*.06-.03,w:.41,h:.31+((variant+j+Math.round(y*10))%3)*.13,d:.65,material:(j+variant)%3?'carton':'carton2'});
 }
 return specs;
}
function layoutRackCratesV34(rings){
 for(const [f,r] of rings.entries()){
  r.cratesV34=[];r.activeCratesV34=[];
  if(f!==3)continue;
  for(const [rackIndex,rack] of (r.racks||[]).entries()){
   rack.cartonsV34=[];
   for(const spec of rackCartonSpecsV34(rack.variant)){
    const sx=rack.x+spec.x*rack.len,sy=rack.y+spec.z,w=spec.w*rack.len,d=spec.d,landings=[];
    for(const side of [-1,1]){
     const tx=sx,ty=rack.y+side*.99;
     // Entire landed carton footprint must be in open aisle, not inside a rack, wall, lift or item.
     if([[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].some(([a,b])=>r.grid[Math.floor(ty+b*d/2)]?.[Math.floor(tx+a*w/2)]!==0))continue;
     if((r.lifts||[]).some(x=>Math.abs(x-tx)<1.25&&Math.abs(ty-6.5)<1.25))continue;
     if((r.spots||[]).some(s=>Math.hypot(s.x-tx,s.y-ty)<.65))continue;
     landings.push({tx,ty});
    }
    const first=landings[0]||{tx:sx,ty:sy};
    const b={i:r.cratesV34.length,rackIndex,rackX:rack.x,rackY:rack.y,rackLen:rack.len,slot:spec.slot,variant:rack.variant,sx,sy,...first,landings,w,d,h:spec.h,raised:spec.y,rot:0,sc:1,cx:0,cy:0,cz:0,age:-1};
    rack.cartonsV34.push(b);r.cratesV34.push(b);
   }
  }
 }
}
if(typeof module==='object'&&module.exports)module.exports={crateSupportV34,layoutRackCratesV34,rackCartonSpecsV34,crateLandingsV34,activeCratesV34,crateImpactV34,crateTestViewV34,crateEndV34,cratePoseV34,crateWallV34,crateOccupiedV34,startCrateV34,tickCratesV34,crateAimV34};
