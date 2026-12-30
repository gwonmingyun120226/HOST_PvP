'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../src-v34/assets/research-plaza'),M=require('../src-v34/assets/movement'),W=require('../src-v34/world'),S=require('../src-v34/server'),w=W(),rings=w.rings;
assert.equal(P.PLAZA_WIDTH91,48);
function player(f,x,y,a){return {f,x:rings[f].plaza91.x0+x,y,a,life:2,stam:160,stun:0}}
const count=Array(4).fill(0),landings=new Set();
for(let f=1;f<=3;f++)for(let x=0;x<48;x++)for(let y=1;y<12;y++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(P.plazaCell91(f,x,y)!=='floor'||P.plazaCell91(f,x+dx,y+dy)!=='void')continue;
 const a=Math.atan2(dy,dx),p=player(f,x+.5,y+.5,a);assert(!w.solid(f,p.x,p.y,true));
 for(const stage of [0,1,2,3,4]){
  const q={...p};M.resetHopV34(q);const goal=P.plazaDropGoal92(rings,q,dx,dy);assert(goal,'every open ledge can drop '+[f,x,y,dx,dy]);assert(P.plazaStartDrop92(rings,q,dx,dy));
  let done=false;for(let i=0;i<150;i++){const r=P.plazaMotionStep91(rings,q,.025,{forward:1},3,true,stage);assert(r);assert(Number.isFinite(q.jumpZ));if(r.landed){done=true;break}}
  assert(done&&q.f===goal.to&&q.f<f);assert.equal(q.stun,1);assert.equal(q.jumpZ,0);
  for(const xx of [-.19,.19])for(const yy of [-.19,.19])assert(!w.solid(q.f,q.x+xx,q.y+yy,true),'clear landing footprint');
  assert.equal(P.plazaMotionStep91(rings,q,.025,{forward:1},3,true,stage),null);landings.add(f+'>'+q.f);count[f]++;
 }
 // Survivor cannot walk off the same ledge.
 const q={...p};M.resetHopV34(q);assert.equal(P.plazaMotionStep91(rings,q,.025,{forward:1},3,false,0),null);w.move(q,dx*1.1,dy*1.1,false);assert.equal(q.f,f);assert(P.plazaCell91(f,Math.floor(q.x-rings[f].plaza91.x0),Math.floor(q.y))==='floor');
}
assert.deepEqual([...landings].sort(),['1>0','2>0','2>1','3>0','3>1','3>2']);
for(let f=0;f<4;f++){
 const r=rings[f],s=r.spots.filter(s=>s.plaza92);assert.equal(s.filter(s=>s.kind==='drawer').length,6);assert.equal(s.filter(s=>s.kind==='scanner92').length,1);
 for(const q of s){assert(w.solid(f,q.x,q.y));assert([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>!w.solid(f,q.x+x,q.y+y)));if(q.kind==='drawer')assert(!w.solid(f,q.x,q.y+(q.y<6?1:-1)),'drawer front accessible '+[f,q.x,q.y]);}
}
for(let seed=1;seed<=15;seed++){
 const w=W();M.loot78(w,M.rng78(seed));
 const spots=w.rings.flatMap(r=>r.spots),required=['key','crowbar','pistol','hammer','capsule','cure','stab'];
 for(const id of required)assert.equal(spots.filter(s=>s.item===id).length,1);
 assert.equal(spots.filter(s=>s.plaza92&&required.includes(s.item)).length,3);
 assert.equal(spots.filter(s=>s.item==='energy92').length,8);
 assert(M.setupAccess79(w,seed));
}
assert.equal(M.STAMINA_MAX92,160);assert.equal(M.staminaOps78(null,0,0,true,1,{}),-16);assert.equal(M.staminaOps78(null,0,0,false,1,{}),18);
const test={stam:0};assert(!M.sprint92(test,true));test.stam=15;assert(!M.sprint92(test,true));test.stam=16;assert(M.sprint92(test,true));
const room=S.create('pvp'),crew=Array.from({length:4},(_,i)=>S.join(room,'survivor','S'+i)),h=S.join(room,'hunter','H');
assert(crew.every(p=>p.stam===160)&&h.stam===160);
Object.assign(h,player(3,9.5,3.5,Math.PI/2),{keys:{w:true},last:Date.now()/1000});
for(let i=0;i<150&&h.f===3;i++)S.tick(room,.025);
assert.equal(h.f,0);assert.equal(h.stun,1);let x=h.x,y=h.y;
for(let i=0;i<39;i++)S.tick(room,.025);assert.equal(h.x,x);assert.equal(h.y,y);assert(h.stun>0);
h.a=0;h.keys={w:true};h.last=Date.now()/1000;S.tick(room,.025);S.tick(room,.025);assert.equal(h.stun,0);assert(h.x>x);
const c=crew[0],r=room.w.rings[0],s=r.spots.find(s=>s.plaza92&&s.item==='energy92'),i=r.spots.indexOf(s);
Object.assign(c,{f:0,x:s.x,y:s.y+(s.y<6?1:-1),a:s.y<6?-Math.PI/2:Math.PI/2,stam:65,keys:{}});
const focus={f:0,i,type:'spot',slot:s.itemSlot,item:false};
S.act(room,c,'v',0,{...focus,item:true});assert.equal(c.stam,65);
S.act(room,c,'e',0,focus);assert(s.drawerMask&(1<<s.itemSlot));
S.act(room,c,'v',0,{...focus,item:true});assert.equal(c.stam,113);assert.equal(s.item,null);assert(!c.inv.includes('energy92'));
S.act(room,c,'v',0,{...focus,item:true});assert.equal(c.stam,113);
const scan=r.spots.find(s=>s.kind==='scanner92'),si=r.spots.indexOf(scan);Object.assign(c,{x:scan.x,y:scan.y+1.05,a:-Math.PI/2});
S.act(room,c,'e',0,{type:'spot',f:0,i:si});assert(scan.searched);assert(c.notice.includes('보급 스캔'));assert(h.notice.includes('경보'));
S.act(room,c,'e',0,{type:'spot',f:0,i:si});assert(c.notice.includes('이미'));
S.rooms.clear();
console.log('V92: '+count.reduce((a,b)=>a+b)+' edge drop traversals, '+landings.size+' floor pairs, survivor rails, supply scan, looting, 160 stamina, one-second server stun.');
