'use strict';
// Seat IDs are derived from the same deterministic room layout on server and client.
const SEAT_KIND_V34=new Set(['chair','chair_dine','sofa']);
function seatListV34(r){
 if(r.seatsV34)return r.seatsV34;const list=[];
 for(const o of r.interiorV30||[])if(SEAT_KIND_V34.has(o.kind))list.push({kind:o.kind,x:o.x,z:o.z,rot:o.rot,cx:o.centerX,cy:o.centerY,h:o.kind==='chair'?.30:o.kind==='sofa'?.17:.23});
 for(const a of r.rooms)if(a.kind==='lobby')for(const j of [-1,1]){const x=a.x0+4.5+j*.9,y=6.5+(a.y0===1?-3.9:3.9);list.push({kind:'chair_dine',x,z:y-6.5,rot:j>0?-Math.PI/2:Math.PI/2,cx:x,cy:y,h:.23});}
 return r.seatsV34=list.map((o,i)=>({...o,i}));
}
function seatRefV34(r,o){return seatListV34(r).find(s=>s.kind===o.k&&Math.abs(s.x-o.x)<.015&&Math.abs(s.z-o.z)<.015&&Math.abs(Math.sin(s.rot-o.rot))<.01);}
function seatCanV34(r,p,seat,players,dist,delta){if(!seat||p.role==='hunter'||p.life<=0||p.seat||p.cab||p.lift||p.hidden||p.jumpZ>.025||p.stun>0)return false;
 const d=dist(p.x,p.y,seat.cx,seat.cy,r.size);if(d>1.40||Math.abs(delta(Math.atan2(seat.cy-p.y,delta(seat.cx,p.x,r.size)),p.a,Math.PI*2))>1.2)return false;
 return !players.some(q=>q!==p&&q.life>0&&q.f===p.f&&q.seat?.i===seat.i);
}
function sitV34(p,s){p.seat={i:s.i,f:p.f,h:s.h,rot:s.rot,exitX:p.x,exitY:p.y};p.x=s.cx+Math.sin(s.rot)*.035;p.y=s.cy+Math.cos(s.rot)*.035;p.a=Math.atan2(Math.cos(s.rot),Math.sin(s.rot));return p.seat;}
function standV34(p,ring,solid,players=[]){if(!p.seat)return true;const s=seatListV34(ring)[p.seat.i];if(!s){p.seat=null;return true;}const options=[[p.seat.exitX,p.seat.exitY]];for(const rad of [.48,.64,.80])for(let j=0;j<8;j++){const a=s.rot+j*Math.PI/4;options.push([s.cx+Math.sin(a)*rad,s.cy+Math.cos(a)*rad]);}
 for(const [x,y] of options){if([[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].some(([dx,dy])=>solid(p.f,x+dx,y+dy,false,0)))continue;if(players.some(q=>q!==p&&q.life>0&&q.f===p.f&&Math.hypot(q.x-x,q.y-y)<.35))continue;p.x=x;p.y=y;p.seat=null;return true;}return false;}
if(typeof module==='object'&&module.exports)module.exports={SEAT_KIND_V34,seatListV34,seatRefV34,seatCanV34,sitV34,standV34};
