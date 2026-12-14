'use strict';
const assert=require('node:assert/strict');
const {hunt51,sound51,hearing51}=require('../src-v34/assets/hunt51.js');
let h,p,r,w,passed=0;
function reset(){
 h={f:0,x:5,y:6,heading:0};p={f:0,x:10,y:6,a:Math.PI,life:2};
 r={size:100,grid:Array.from({length:13},()=>Array(100).fill(0))};
 w={rings:[r],solid:()=>false,delta:(x,y)=>x-y,wrap:(x,n)=>(x+n)%n,clearLine:()=>true};
}
function tick(st=0,dt=.12,dark=false){return hunt51(h,st,w,[p],dt,dark)}
function check(name,f){reset();f();console.log(++passed,name)}
check('wander and startle',()=>{p.hidden=true;assert.equal(tick().state,'patrol');sound51(h,0,11,6,'run');assert.equal(tick().state,'investigate')});
check('remember sight',()=>{tick(1);p.x=36;p.hidden=true;assert.equal(tick(1,6).goal.x,10);assert.equal(tick(1,6).state,'patrol')});
check('predict',()=>{tick(2);p.x+=.3;assert(tick(2).goal.x>p.x)});
check('ambush',()=>{tick(3);p.x+=.3;tick(3);p.hidden=true;const q=tick(3);assert.equal(q.state,'ambush');h.x=q.goal.x;assert.equal(tick(3).pace,0)});
check('learn repeated exits',()=>{for(const x of [11.8,12.1,11.8,12.1,11.8]){p.x=x;tick(4)}assert.equal(h.state51,'cutoff')});
check('run, door and crate events',()=>{p.hidden=true;for(const type of ['run','door','crate']){sound51(h,0,9,6,type);tick();assert.equal(h.brain51.memory.kind,type)}});
check('blackout and flashlight',()=>{p.x=11;assert(!tick(0,.13,true).target);p.light51=true;assert.equal(tick(0,.13,true).target,p);w.clearLine=()=>false;assert(!tick().target)});
check('wall and door attenuation',()=>{const q={f:0,x:11,y:6,radius:14},a=hearing51(r,h,q,w);r.grid[6][7]=4;const b=hearing51(r,h,q,w);r.grid[6][7]=1;assert(a>b&&b>hearing51(r,h,q,w))});
check('search last sight',()=>{tick(1);h.x=10;p.x=50;p.hidden=true;assert.equal(tick(1).state,'search');assert.equal(h.brain51.memory.x,10)});
check('head sweep',()=>{p.hidden=true;assert(tick().scan>0)});
check('corridor stare',()=>{p.x=14;assert.equal(tick(2).state,'stare');assert(tick(2,2).pace>0)});
check('break pursuit',()=>{p.x=11;tick(2);assert.equal(tick(2,4.3).state,'listen');assert(tick(2,1).pace>0)});
check('breathe then withdraw',()=>{p.hidden=true;sound51(h,0,5.2,6,'door');tick();assert.equal(h.cue51,'breath');assert.equal(tick(0,2).state,'withdraw')});
check('slow cabinet search',()=>{p.hidden=true;sound51(h,0,5.4,6,'cab');const q=tick();assert(q.pace<.5&&!q.target&&q.state==='search')});
check('scrape',()=>{p.hidden=true;sound51(h,0,5.4,6,'cab');tick(3);tick(3,1.7);assert.equal(h.cue51,'scrape')});
{
const s=require("../src-v34/server"),r=s.create('story',2),p=s.join(r,'survivor','one'),other=s.join(r,'survivor','two');
for(let i=0;i<30;i++)s.tick(r,.05);
assert.equal(r.players.length,2);
r.story.episode=1;r.transition=0;s.tick(r,.05);
const ai=r.players.find(q=>q.ai);assert(ai);
Object.assign(ai,{f:0,x:24.5,y:6.5,a:0,path:[],pathCD:0});
Object.assign(p,{f:0,x:30.5,y:6.5,wake:0,keys:{light51:true}});
Object.assign(other,{f:0,x:20.5,y:6.5,wake:0,hidden:true});
for(let i=0;i<4;i++)s.tick(r,.05);
assert.equal(ai.brain51.last.id,p);
p.hidden=true;for(let i=0;i<60;i++)s.tick(r,.05);
assert(!ai.brain51.plan.target);
assert(!JSON.stringify(s.snapshot(r,p)).includes('brain51'));
console.log('co-op OK',ai.state51)
}
