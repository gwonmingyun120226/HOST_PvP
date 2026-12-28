'use strict';
const assert=require('node:assert/strict');
const {hunt51,sound51,hearing51,huntWaypoint80,huntRoute80,HUNT_SPEED80,distance80}=require('../src-v34/assets/hunt51.js');
let h,p,r,w,passed=0;
function reset(){
 h={f:0,x:5,y:6,heading:0};p={id:'player',f:0,x:10,y:6,a:Math.PI,life:2};
 r={size:100,lifts:[20,70],rooms:[],grid:Array.from({length:13},()=>Array(100).fill(0))};
 w={rings:[r,{...r}],solid:(f,x,y)=>y<0||y>=13||[1,3].includes(r.grid[Math.floor(y)]?.[Math.floor((x+100)%100)]),delta:(x,y)=>x-y,wrap:(x,n)=>((x%n)+n)%n,clearLine:()=>true};
}
function tick(st=0,dt=.15,dark=false){return hunt51(h,st,w,[p],dt,dark)}
function check(name,f){reset();f();console.log(++passed,name)}
check('S1 sound investigation and moving patrol',()=>{p.hidden=true;assert.equal(tick().state,'patrol');sound51(h,0,11,6,'run');assert.equal(tick().state,'investigate');assert(tick().pace>0)});
check('S2 charge and bounded memory',()=>{assert.equal(tick(1).state,'charge');p.x=36;p.hidden=true;assert.equal(tick(1,6).goal.x,10);assert.equal(tick(1,6).state,'patrol')});
check('S3 short ambush, pounce, reacquire',()=>{assert.equal(tick(2).state,'pounce');p.x+=.3;tick(2);p.hidden=true;let q=tick(2);assert.equal(q.state,'ambush-approach');h.x=q.goal.x;h.y=q.goal.y;assert.equal(tick(2).state,'ambush');assert(tick(2,.8).pace>0);p.hidden=false;p.x=h.x+2;assert.equal(tick(2).target,p)});
check('S4 learns repeated movement',()=>{p.x=11.8;tick(3);for(const x of [12.2,11.8,12.2,11.8,12.2,11.8,12.2]){p.x=x;tick(3)}assert([...h.brain51.routes.values()].some(row=>[...row.values()].some(e=>e.count>=2)));p.x=11.8;tick(3);p.x=11.95;const q=tick(3);assert(['anticipate','predict','pursue'].includes(q.state))});
check('S5 predictive interception',()=>{h.x=8;p.x=12;tick(4);p.x+=.48;const q=tick(4);assert.equal(q.state,'cutoff');assert(q.goal.x>p.x);assert(q.pace>1)});
check('run, door, crate, footsteps and cabinet sounds',()=>{p.hidden=true;for(const type of ['run','door','crate','step','cab']){sound51(h,0,7,6,type);tick();assert.equal(h.brain51.memory.kind,type)}});
check('blackout and flashlight',()=>{p.x=11;assert(!tick(0,.15,true).target);p.light51=true;assert.equal(tick(0,.15,true).target,p);w.clearLine=()=>false;assert(!tick().target)});
check('wall and door attenuation',()=>{const q={f:0,x:11,y:6,radius:14},a=hearing51(r,h,q,w);r.grid[6][7]=4;const b=hearing51(r,h,q,w);r.grid[6][7]=1;assert(a>b&&b>hearing51(r,h,q,w))});
check('hidden and other-floor coordinates never used',()=>{tick(1);p.x=50;p.hidden=true;assert.equal(tick(1).goal.x,10);h.x=10;assert.equal(tick(1).state,'search');p.f=1;p.hidden=false;assert(!tick(1).target);sound51(h,0,20,6.5,'lift',1);const q=tick(1);assert.equal(q.state,'transfer');assert.equal(q.toFloor,1);assert.equal(q.goal.x,20);assert(!q.target)});
check('all stages keep concealed player hidden',()=>{for(let i=0;i<5;i++){p.hidden=true;const q=tick(i,1);assert(!q.target);assert(q.pace>0)}});
check('navigation avoids walls, reuses route',()=>{for(let y=4;y<=8;y++)r.grid[y][8]=1;h.y=6.5;h.x=5.5;p.y=6.5;p.x=11.5;const goal=p;let moved=0;for(let i=0;i<350;i++){const q=huntWaypoint80(h,w,goal,.05);if(!q)continue;const dx=q.x-h.x,dy=q.y-h.y,d=Math.hypot(dx,dy),s=Math.min(d,.12);h.x+=dx/d*s;h.y+=dy/d*s;assert(!w.solid(0,h.x,h.y));moved+=s;if(distance80(w,r,h,goal)<.2)break}assert(moved>6);assert(distance80(w,r,h,goal)<.2)});
{
 const real=require('../src-v34/world')();real.setStage(4);
 const t=performance.now();
 for(const [f,r] of real.rings.entries()){
  const h={f,x:r.lifts[0],y:6.5},goal={x:r.lifts[1],y:6.5};let max=0,moved=0;
  for(let i=0;i<5000;i++){
   const time=performance.now(),q=huntWaypoint80(h,real,goal,.05);max=Math.max(max,performance.now()-time);
   if(!q)continue;const dx=r.complex?q.x-h.x:real.delta(q.x,h.x,r.size),dy=q.y-h.y,d=Math.hypot(dx,dy);if(d<.001)continue;
   const ox=h.x,oy=h.y,sp=Math.min(d,HUNT_SPEED80[4]*.05);real.move(h,dx/d*sp,dy/d*sp,true);moved+=real.dist(h.x,h.y,ox,oy,r.size);
   if(distance80(real,r,h,goal)<.2)break;
  }
  assert(distance80(real,r,h,goal)<.2,'ring '+f+' lift route stalled '+JSON.stringify(h));console.log('ring',f,'route metres',moved.toFixed(1),'max ms',max.toFixed(2))
 }
 console.log('real ring nav total ms',(performance.now()-t).toFixed(1))
}
{
const s=require('../src-v34/server'),r=s.create('story',2),p=s.join(r,'survivor','one'),other=s.join(r,'survivor','two');
for(let i=0;i<30;i++)s.tick(r,.05);
assert.equal(r.players.length,2);
r.story.episode=1;r.transition=0;s.tick(r,.05);
const ai=r.players.find(q=>q.ai);assert(ai);
Object.assign(ai,{f:0,x:24.5,y:6.5,a:0,nav80:null});
Object.assign(p,{f:0,x:30.5,y:6.5,wake:0,immune:0,keys:{}});
Object.assign(other,{f:0,x:20.5,y:6.5,wake:0,hidden:true});
for(let i=0;i<6;i++)s.tick(r,.05);
assert.equal(ai.brain51.last.id,p.id);
assert(ai.x>24.5);
p.hidden=true;for(let i=0;i<60;i++)s.tick(r,.05);
assert(!ai.brain51.plan.target);
assert(!JSON.stringify(s.snapshot(r,p)).includes('brain51'));
console.log('co-op OK',ai.state51)
}
