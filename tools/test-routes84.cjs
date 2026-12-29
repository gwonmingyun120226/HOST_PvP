'use strict';
const assert=require('node:assert/strict'),M=require('../src-v34/assets/movement'),SD=require('../src-v34/assets/story-data'),world=require('../src-v34/world'),S=require('../src-v34/server');
const now=()=>Date.now()/1000;
for(let i=1;i<=60;i++){
 const w=world(),a=M.setupAccess79(w,i),p=M.createPuzzles83(w,a,i);
 for(const story of [false,true]){
  const r=M.createRoutes84(w,story,story?null:p,i);assert.equal(r.length,story?3:2);
  const sites=r.flatMap(e=>e.nodes).concat(story?[]:p.flatMap(e=>[e.log,e.console]));
  for(const e of r)for(const n of e.nodes){assert(!w.solid(n.f,n.x,n.y,false));assert(sites.every(q=>q===n||q.f!==n.f||w.dist(n.x,n.y,q.x,q.y,w.rings[n.f].size)>3.6-.0001));}
 }
}
console.log('60 seeds / reachable independent route stations / V83 spacing OK');
function pvp(){let r=S.create('pvp'),team=Array.from({length:4},(_,i)=>S.join(r,'survivor','Q'+i)),h=S.join(r,'hunter','H');return {r,team,h,p:team[0]}}
function story(){let r=S.create('story',1),p=S.join(r,'survivor','Q');r.story.episode=16;r.transition=0;r.routes84=M.createRoutes84(r.w,true,null,5);let h={role:'hunter',ai:true,life:2,f:0,x:10,y:6.5,keys:{},stun:0};r.players.push(h);p.wake=0;return {r,p,h,team:[p]}}
function setAt(p,n){Object.assign(p,{f:n.f,x:n.x,y:n.y,life:2,wake:0,jumpZ:0,stun:0,down59:0,keys:{route84:true},last:now()})}
function work(r,p,e,dt=.15){for(let i=0;i<Math.ceil(e.nodes[e.step].seconds/dt*1.1)+2&&r.status==='playing';i++){let step=e.step;p.last=now();S.routesTick84(r,dt);if(e.step!==step)break;}}
function solve(q,id){const {r,p,h}=q,e=r.routes84.find(e=>e.id===id);for(let j=0;j<e.nodes.length;j++){const n=M.routeNode84(e);setAt(p,n);if(n.range)setAt(h,n);work(r,p,e)}assert(e.done,JSON.stringify(e));return e}
function dock(r,p){const r3=r.w.rings[3],i=r3.rooms.findIndex(a=>a.kind==='dock'),a=r3.rooms[i];setAt(p,{f:3,x:a.doorX+1.15,y:6.5+(a.y0===1?-1:1)*1.15});p.a=0;S.act(r,p,'e',0,{type:'dock',f:3,i});}
{
 const {r,p,h,team}=pvp(),e=r.routes84[0],n=e.nodes[0];
 assert.equal(S.snapshot(r,p).routes84.length,2);assert(S.snapshot(r,h).routes84.every(e=>e.node===null));
 dock(r,p);assert(!p.escaped);
 setAt(p,{...n,f:(n.f+1)%4});S.routesTick84(r,.15);assert.equal(e.work,0);
 setAt(p,n);p.keys.w=true;S.routesTick84(r,.15);assert.equal(e.work,0);p.keys.w=false;
 p.down59=4;S.routesTick84(r,.15);assert.equal(e.work,0);p.down59=0;
 work(r,p,e);assert.equal(e.step,1);setAt(p,e.nodes[1]);S.routesTick84(r,.15);assert.equal(e.work,0);assert(e.block.includes('회로'));
 r.access79.passes83[0]=true;
 while(!e.done){setAt(p,M.routeNode84(e));work(r,p,e)}
 assert(!r.cured);for(const q of team)dock(r,q);assert.equal(r.winner,'survivor');assert.equal(r.winRoute84,'evac');assert(!r.cured);S.rooms.delete(r.code);
}
{
 const q=pvp(),{r,p,h}=q,e=r.routes84[1];r.access79.passes83[1]=true;
 for(let i=0;i<2;i++){setAt(p,M.routeNode84(e));work(r,p,e)}
 assert.equal(e.step,2);setAt(p,M.routeNode84(e));h.f=0;S.routesTick84(r,.15);assert.equal(e.work,0);assert(e.block.includes('유인'));
 setAt(h,M.routeNode84(e));work(r,p,e);assert.equal(r.winner,'survivor');assert.equal(r.winRoute84,'seal');assert(!r.cured);S.rooms.delete(r.code);
}
{
 const {r,team,p}=pvp();r.cured=true;for(const x of team)dock(r,x);assert.equal(r.winner,'survivor');assert.equal(r.winRoute84,'cure');S.rooms.delete(r.code);
 const a=pvp();a.r.start=now()-601;S.tick(a.r,.05);assert.equal(a.r.winner,'hunter');assert.equal(a.r.winRoute84,'timeout');S.rooms.delete(a.r.code);
 const b=pvp();for(const p of b.team){p.life=0;p.respawn=0}S.tick(b.r,.05);assert.equal(b.r.winner,'hunter');assert.equal(b.r.winRoute84,'eliminate');S.rooms.delete(b.r.code);
}
console.log('PvP cure, rescue without cure, physical containment, elimination and time, movement/down/remote validation OK');
for(const id of ['sacrifice','evolution']){
 const q=story();S.storyAction(q.r,q.p,{kind:'ending',id});assert.equal(q.r.status,'playing');solve(q,id);assert.equal(q.r.story.ending84,id);assert(q.r.story.completed);assert.equal(q.r.winner,'survivor');assert(!q.r.cured);S.rooms.delete(q.r.code)
}
{
 const q=story(),{r,p}=q,e=r.routes84.find(e=>e.id==='origin');
 setAt(p,e.nodes[0]);S.routesTick84(r,.15);assert.equal(e.work,0);assert(e.block.includes('원본'));assert.deepEqual(SD.storyChoicesV35(r.story),['escape']);
 // Final-loop original acquisition is still valid on the authoritative server.
 for(const t of SD.STORY_ORIGIN_V35){const room=SD.storyRoomV35(r.w.rings,t);setAt(p,{f:t.f,x:(room.x0+room.x1)/2,y:(room.y0+room.y1)/2});S.storyAction(r,p,{id:t.id});assert(r.story.records.includes(t.id));}
 solve(q,'origin');assert(r.story.originReady84);assert.deepEqual(SD.storyChoicesV35(r.story),['escape','origin']);
 S.storyAction(r,p,{kind:'ending',id:'origin'});assert.equal(r.status,'playing');r.cured=true;dock(r,p);assert(r.story.readyEnding);S.storyAction(r,p,{kind:'ending',id:'origin'});assert.equal(r.story.ending84,'origin');assert.equal(r.winner,'survivor');S.rooms.delete(r.code)
}
{
 const {r,p}=story();r.cured=true;dock(r,p);assert(r.story.readyEnding);S.storyAction(r,p,{kind:'ending',id:'sacrifice'});assert.equal(r.status,'playing');S.storyAction(r,p,{kind:'ending',id:'escape'});assert.equal(r.story.ending84,'escape');S.rooms.delete(r.code)
}
console.log('Story four distinct victory rules, original-record recovery in final loop, no ending bypass OK');
