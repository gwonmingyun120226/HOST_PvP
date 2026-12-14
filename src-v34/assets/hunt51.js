'use strict';
// Shared between offline play and the authoritative co-op simulation.
// All memories belong to one hunter for the lifetime of this encounter.
function sound51(h,f,x,y,type){
 if(!h||h.f!==f||h.stun===Infinity)return;
 const events=h.noises51??=[];
 if(events.length>=10)events.shift();
 events.push({f,x,y,type,radius:{run:14,door:12,cab:10,crate:22}[type]});
}
function hearing51(r,h,q,w){
 const dx=w.delta(q.x,h.x,r.size),dy=q.y-h.y,d=Math.hypot(dx,dy);
 if(d>q.radius||q.f!==h.f)return 0;
 let strength=q.radius,last=0;
 for(let u=.18;u<d;u+=.28){
  const x=w.wrap(h.x+dx*u/d,r.size),y=h.y+dy*u/d;
  const cell=r.grid[Math.floor(y)]?.[Math.floor(x)];
  const material=cell===4?4:cell===1?1:0;
  if(material&&material!==last)strength*=material===4?.62:.36;
  last=material;
 }
 if(strength===q.radius&&!w.clearLine(h.f,h.x,h.y,q.x,q.y))strength*=.54;
 return Math.max(0,strength-d);
}
function hunt51(h,st,w,targets,dt,dark){
 const f=h.f,r=w.rings[f],n=r.size;
 if(h.brain51?.floor!==f)h.brain51={floor:f,time:0,next:0,stage:st,routes:new Map(),patrol:0,nextLook:0,nextPause:0};
 const b=h.brain51,t=b.time+=dt;
 if(t<b.next&&st===b.stage)return b.plan;
 b.stage=st;b.next=t+.10;
 const dx=x=>w.delta(x,h.x,n),distance=q=>Math.hypot(dx(q.x),q.y-h.y);
 function point(x,y){
  x=r.complex?Math.min(n-1.1,Math.max(1.1,x)):w.wrap(x,n);
  y=Math.max(.55,Math.min(12.45,y));
  return w.solid(f,x,y,true)?null:{x,y};
 }
 function plan(state,goal,pace,scan=0,cue=''){
  if(b.plan?.state!==state){h.pathCD=0;h.repath=0}
  if(!goal)goal={x:h.x,y:h.y};
  if(cue&&t>=(b.cueAt||0)){h.cue51=cue;h.seq51=(h.seq51||0)+1;b.cueAt=t+2.1}
  h.scan51=scan;h.state51=state;
  return b.plan={state,goal,pace,target:seen,scan};
 }
 let seen=null,d=Infinity,heard=null,loud=0;
 for(const q of h.noises51||[]){
  const level=hearing51(r,h,q,w);
  if(level>loud){loud=level;heard=q}
 }
 h.noises51=[];
 for(const q of targets){
  if(q.f!==f||q.hidden||q.cab||q.lift||q.escaped||q.out||q.life<=0)continue;
  const range=distance(q);
  if(range>=d||range>32)continue;
  const bearing=Math.atan2(q.y-h.y,dx(q.x))-(h.heading??h.a??0);
  const beam=q.light51&&Math.cos(Math.atan2(h.y-q.y,-dx(q.x))-(q.a||0))>.75;
  const brightness=dark?.21:.72+.28*Math.cos(q.x*Math.PI/2.5)**2;
  const reach=(13+st*3)*brightness*(q.low51?.68:1)+(beam?13:q.light51?5:0);
  if(range>reach||range>2.2&&Math.cos(bearing)<.31-.13*st)continue;
  if(w.clearLine(f,h.x,h.y,q.x,q.y)){seen=q;d=range}
 }
 if(seen){
  const old=b.last,continuous=old&&old.id===seen&&t-old.time<.5;
  const lag=continuous?Math.max(.05,t-old.time):1;
  const vx=continuous?w.delta(seen.x,old.x,n)/lag:0,vy=continuous?(seen.y-old.y)/lag:0;
  const speed=Math.hypot(vx,vy),key=(seen.id??"local")+":"+Math.floor(seen.x/4)+':'+Math.floor(seen.y/3);
  if(continuous&&old.key!==key&&speed<8){
   const row=b.routes.get(old.key)||new Map();
   const edge=row.get(key)||{count:0};
   row.set(key,{count:edge.count+1,x:seen.x+Math.sign(vx)*1.1,y:seen.y+Math.sign(vy)*.7});
   b.routes.set(old.key,row);
  }
  b.last={id:seen,x:seen.x,y:seen.y,time:t,key,vx,vy};
  b.memory={x:seen.x,y:seen.y,until:t+[4,11,13,16,19][st],kind:'sight'};
  b.arrived=0;b.retreat=null;
  if(!continuous&&d>7&&t>=b.nextLook){b.stare=t+1.45;b.nextLook=t+17}
  if(t<b.stare&&d>5)return plan('stare',b.memory,0);
  if(!b.chase)b.chase=t;
  if(t-b.chase>4&&d>5&&t>b.nextPause){b.pause=t+.86;b.nextPause=t+16}
  if(t<b.pause&&d>4)return plan('listen',b.memory,0,.78,'scrape');
  if(st===4&&d>3){
   const exits=b.routes.get(key);
   let best;
   for(const e of exits?.values()||[])if(e.count>=2&&(!best||e.count>best.count))best=e;
   const intercept=best&&point(best.x,best.y);
   if(intercept&&distance(intercept)>1&&t>=(b.retry||0)){b.cutEnd??=t+1.3;
    if(t<b.cutEnd)return plan('cutoff',intercept,1);
    b.retry=t+3;b.cutEnd=null;
   }
  }
  if(st>=2&&speed>.25&&speed<8&&d>2.5){
   const lead=Math.min(.24*(st-1),d*.095);
   const predicted=point(seen.x+vx*lead,seen.y+vy*lead);
   if(predicted)return plan('predict',predicted,1);
  }
  return plan('pursue',b.memory,1);
 }
 b.chase=0;b.stare=b.pause=0;
 if(heard){
  b.memory={x:heard.x,y:heard.y,until:t+5+st,kind:heard.type};
  b.retreat=null;b.arrived=0;
 }
 const mem=b.memory;
 if(mem&&t<mem.until){
  const age=t-(b.last?.time??-100);
  if(st>=3&&mem.kind==='sight'&&age<3.8){
   const l=b.last,speed=Math.hypot(l.vx,l.vy);
   const exit=speed>.25&&point(l.x+3*l.vx/speed,l.y+3*l.vy/speed);
   if(exit)return plan('ambush',exit,distance(exit)<1?0:.86,.35);
  }
  const goal=point(mem.x,mem.y)||point(mem.x,6.5);
  if(b.retreat)return plan('withdraw',b.retreat,.68,.25);
  if(!b.arrived&&goal&&distance(goal)>1.25)return plan('investigate',goal,.84,.24);
  b.arrived||=t;
  const wait=t-b.arrived;
  if(mem.kind==='door'){
   if(wait<1.65)return plan('door',mem,0,.42,'breath');
   b.retreat=point(h.x+(dx(mem.x)>0?-6:6),6.5)||point(h.x+4,6.5);
   return plan('withdraw',b.retreat,.64);
  }
  const k=Math.floor(wait/1.6),a=k*2.4+.8;
  const around=point(mem.x+Math.cos(a)*(1.6+k%3),mem.y+Math.sin(a)*1.55)||point(mem.x+Math.cos(a)*2,6.5);
  return plan('search',around,.34,.95,k===1?'scrape':'');
 }
 if(!b.way||distance(b.way)<1.2||t>b.patrol){
  b.patrol=t+7;
  const side=st===0&&Math.random()<.35?-1:1;
  b.way=point(h.x+side*(6+Math.random()*10),st?6.5:5.5+Math.random()*2)||point(h.x-6,6.5);
 }
 return plan('patrol',b.way,st?.67:.43+.18*Math.sin(t*2.7),.57);
}
if(typeof module==='object'&&module.exports)module.exports={sound51,hearing51,hunt51};
