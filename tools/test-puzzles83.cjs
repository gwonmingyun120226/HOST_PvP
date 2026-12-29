'use strict';
const assert=require('node:assert/strict'),M=require('../src-v34/assets/movement'),world=require('../src-v34/world'),S=require('../src-v34/server');
const places=(w,s)=>({f:s.f,x:s.x,y:s.y,life:2,role:'survivor'});
for(let seed=1;seed<=81;seed++){
 const w=world(),a=M.setupAccess79(w,seed),state=M.createPuzzles83(w,a,seed);
 assert.equal(state.length,3);assert.deepEqual(a.passes83,[false,false,false]);
 const sites=state.flatMap(e=>[e.log,e.console]);
 for(const s of sites){assert(!w.solid(s.f,s.x,s.y,false));assert(w.clearLine(s.f,s.x,s.y,s.x,s.y));}
 for(const e of state){
  assert.notEqual(e.log.f,e.console.f);assert(!M.equalPuzzle83(e));
  const q=places(w,e.console);
  assert.equal(M.actPuzzle83(state,a,w,q,0,'submit',e.i),'need');
  assert.equal(M.actPuzzle83(state,a,w,q,0,'read',e.i),'');
  Object.assign(q,places(w,e.log));assert.equal(M.actPuzzle83(state,a,w,q,0,'read',e.i),'read');
  assert(M.viewPuzzles83(state,q)[e.i].clue);assert(!('answer' in M.viewPuzzles83(state,q)[e.i]));
  assert.equal(M.viewPuzzles83(state,{role:'hunter'}),null);
  Object.assign(q,places(w,e.console));
  if(e.i===0){
   // All 16 possible relay masks reachable by combinations of the four controls.
   const mask=Array.from({length:16},(_,i)=>M.RELAY_MASK83.reduce((v,m,j)=>v^((i>>j&1)?m:0),0));
   assert.equal(new Set(mask).size,16);
   const buttons=mask.indexOf(e.value^e.answer);for(let i=0;i<4;i++)if(buttons>>i&1)M.actPuzzle83(state,a,w,q,1,String(i),e.i);
  }else if(e.i===1){
   const [A,B,C,D,E,F]=e.answer;assert.equal(new Set([A,B,C,D]).size,4);assert.equal(E,e.answer[(A+1)%4]);assert.equal(F,e.answer[(D+2)%4]);
   assert.equal(M.actPuzzle83(state,a,w,q,1,'submit',e.i),'incomplete');
   for(const n of e.answer)M.actPuzzle83(state,a,w,q,1,String(n),e.i);
  }else{
   const [A,B,C,D]=e.answer;let count=0;
   for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++)for(let d=0;d<5;d++)if(a+b===A+B&&b+c===B+C&&c+d===C+D&&a-b===A-B)count++;
   assert.equal(count,1);
   for(let j=0;j<4;j++)for(let n=(e.answer[j]-e.value[j]+5)%5;n>0;n--)M.actPuzzle83(state,a,w,q,1,String(j),e.i);
  }
  assert(M.equalPuzzle83(e));assert.equal(M.actPuzzle83(state,a,w,q,1,'submit',e.i),'done');assert(M.puzzlePass83(a,e.i));
 }
}
console.log('81 randomized layouts, distinct floors, relay reachability, sequence rules, unique pressure solution OK');
const r=S.create('pvp'),team=Array.from({length:4},(_,i)=>S.join(r,'survivor','S'+i)),h=S.join(r,'hunter','H'),q=team[0],e=r.puzzles83[0],w=r.w;
assert(!('answer' in S.snapshot(r,q).puzzles83[0]));assert.equal(S.snapshot(r,q).puzzles83[0].clue,null);
assert.equal(S.snapshot(r,h).puzzles83,null);assert.equal(S.snapshot(r,team[1]).puzzles83[0].seen,false);
const gate=r.access79.gates[0],room=w.rings[gate.f].rooms[gate.i];r.access79.keys[0]=true;
assert(!M.openAccess79(r.access79,w.rings[gate.f],room));assert(room.sealed79);
const act=(p,cmd,i=0)=>S.act(r,p,'puzzle83',0,{i,cmd});
Object.assign(q,places(w,e.console));act(q,'read');assert(!e.seen);
Object.assign(h,places(w,e.log),{role:'hunter'});act(h,'read');assert(!e.seen);
Object.assign(q,places(w,e.log));act(q,'read');assert(e.seen);assert(S.snapshot(r,team[1]).puzzles83[0].clue);
const before=e.value;Object.assign(q,places(w,e.console),{down59:3});act(q,'0');assert.equal(e.value,before);q.down59=0;
r.elapsed=100;act(q,'submit');assert.equal(e.fail,1);assert(e.lock>100);assert.equal(h.event,'alarm');assert.equal(q.event,'alarm');
act(q,'0');assert.equal(e.value,before);
r.elapsed=e.lock;let combos=Array.from({length:16},(_,i)=>M.RELAY_MASK83.reduce((v,m,j)=>v^((i>>j&1)?m:0),0)),buttons=combos.indexOf(e.value^e.answer);
for(let j=0;j<4;j++)if(buttons>>j&1)act(q,String(j));act(q,'submit');assert(e.done);
assert(M.openAccess79(r.access79,w.rings[gate.f],room));assert(!room.sealed79);assert(S.snapshot(r,team[1]).puzzles83[0].done);
assert(!M.puzzlePass83(r.access79,2));
const hallRing=w.rings[1],hallIndex=hallRing.rooms.findIndex(a=>a.kind==='hall'),hall=hallRing.rooms[hallIndex];r.locks=new Set(w.tools);r.mats=new Set(M.MATS79);
Object.assign(q,{f:1,x:hall.x0+4.5,y:2.5,a:0,inv:[]});
const craft={type:'craft',f:1,i:hallIndex};S.act(r,q,'e',0,craft);assert(!q.inv.includes('vaccine')&&!r.crafted);
r.access79.passes83[2]=true;S.act(r,q,'e',0,craft);assert(q.inv.includes('vaccine')&&r.crafted);
const story=S.create('story',1),solo=S.join(story,'survivor','solo');assert.equal(S.snapshot(story,solo).puzzles83,null);
S.rooms.delete(story.code);S.rooms.delete(r.code);
console.log('Online authority, remote rejection, hunter privacy, team clue, wrong-answer lock/alarm, key+certificate and story isolation OK');
