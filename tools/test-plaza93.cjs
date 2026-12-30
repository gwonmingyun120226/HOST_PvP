'use strict';
const assert=require('node:assert/strict'),P=require('../src-v34/assets/research-plaza'),M=require('../src-v34/assets/movement'),W=require('../src-v34/world'),S=require('../src-v34/server');
const w=W(),rings=w.rings;
function actor(f,x,y,a){const p={f,x:rings[f].plaza91.x0+x,y,a,life:2,stam:160,stun:0};M.resetHopV34(p);return p}
const step=(p,dt,speed=3,stage=0,forward=1)=>P.plazaMotionStep91(rings,p,dt,{forward},speed,true,stage);
function finish(p,dt=.025,speed=3,stage=0,forward=1){let i=0;for(;p.plazaMotion91&&i<Math.ceil(4/dt);i++)step(p,dt,speed,stage,forward);assert(!p.plazaMotion91,'airborne motion must end');assert(P.plazaWalk93(p.f,p.x-rings[p.f].plaza91.x0,p.y));assert.equal(p.jumpZ,0);return i*dt}
let q=actor(3,9.5,3.78,Math.PI/2);assert(P.plazaStartDrop92(rings,q,0,1,3));
const start=q.y,vz=q.plazaMotion91.vz;step(q,.1);
assert(Math.abs(q.jumpZ-(vz*.1-.5*P.PLAZA_G93*.1**2))<1e-9);assert(Math.abs(q.plazaMotion91.vz-(vz-.1*P.PLAZA_G93))<1e-9);
assert(q.y-start<.04,'starting rail blocks premature horizontal travel');assert(!('x1' in q.plazaMotion91)&&!('to' in q.plazaMotion91));
finish(q);assert(q.f<3);assert.equal(q.stun,1);
const results=[];
for(const speed of [2,4.25])for(const dt of [.016,.05,.1]){
 const p=actor(3,9.5,3.78,Math.PI/2);assert(P.plazaStartDrop92(rings,p,0,1,speed));const t=finish(p,dt,speed);assert.equal(p.f,0);assert.equal(p.stun,1);results.push({speed,dt,t,y:p.y});
}
assert(Math.abs(results[0].y-results[2].y)<.06);assert(Math.abs(results[3].y-results[5].y)<.06);assert(results[3].y-results[0].y>.8);
let count=0;
for(let f=1;f<=3;f++)for(let x=0;x<48;x++)for(let y=1;y<12;y++)for(const dy of [-1,1]){
 if(P.plazaCell91(f,x,y)!=='floor'||P.plazaCell91(f,x,y+dy)!=='void')continue;
 for(const gap of [.191,.23,.50,.78])for(const stage of [0,4]){
  const p=actor(f,x+.5,y+(dy>0?1-gap:gap),dy*Math.PI/2);M.hopEventV34(p,'jump');
  const r=step(p,.025,3,stage,0);assert(r?.jumped,'stationary SPACE at ledge '+[f,x,y,dy,gap,stage]);assert.equal(p.stam,142);finish(p,.025,3,stage,0);count++;
 }
}
const side=actor(3,9.5,3.78,0);M.hopEventV34(side,'jump');assert(step(side,.025,3,0,0).jumped,'sideways-facing capsule touching railing');finish(side,.025,3,0,0);
const low=actor(3,9.5,3.78,Math.PI/2);low.stam=17;M.hopEventV34(low,'jump');assert.equal(step(low,.025,3,0,0),null);assert.equal(low.stam,17);
const room=S.create('pvp');for(let i=0;i<4;i++)S.join(room,'survivor','S'+i);const h=S.join(room,'hunter','H');
Object.assign(h,actor(3,9.5,3.78,Math.PI/2),{keys:{w:true},last:Date.now()/1000});
for(let i=0;i<5;i++)S.tick(room,.025);assert.equal(h.plazaMotion91.kind,'drop');assert(!h.plazaMotion91.crossed);
S.act(room,h,'jump');S.tick(room,.025);assert.equal(h.plazaMotion91.kind,'leap');assert.equal(h.stam,142);
S.act(room,h,'jump');S.tick(room,.025);assert(h.stam>=142&&h.stam<=143);
for(let i=0;i<150&&h.plazaMotion91;i++)S.tick(room,.025);assert(!h.plazaMotion91);assert.equal(h.f,3);assert(h.y>9);assert.equal(h.stun,0);
S.rooms.clear();console.log('V93 gravity, swept rail contact, speed and timestep invariance, '+count+' edge SPACE starts, sideways rail contact, stamina and authoritative late SPACE passed');
