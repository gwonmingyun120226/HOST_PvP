'use strict';
// Offline and co-op share the same perception, navigation goals and finite memories.
const huntProfile75=[
 [12,4,.82,.47,.42],
 [16,8.5,1,.70,.62],
 [19,12,1.08,.62,.53],
 [22,16,1.16,.67,.51],
 [25,19,1.22,.77,.70]
];
function sound51(h,f,x,y,type){
 if(!h||h.f!==f||h.stun===Infinity)return;
 const events=h.noises51??=[];
 if(events.length>=10)events.shift();
 events.push({f,x,y,type,radius:{run:14,door:12,cab:10,crate:22}[type]});
}
function hearing51(r,h,q,w,gain=1){
 const dx=w.delta(q.x,h.x,r.size),dy=q.y-h.y,d=Math.hypot(dx,dy),radius=q.radius*gain;
 if(d>radius||q.f!==h.f)return 0;
 let strength=radius,last=0;
 for(let u=.18;u<d;u+=.28){
  const x=w.wrap(h.x+dx*u/d,r.size),y=h.y+dy*u/d;
  const cell=r.grid[Math.floor(y)]?.[Math.floor(x)];
  const material=cell===4?4:cell===1?1:0;
  if(material&&material!==last)strength*=material===4?.62:.36;
  last=material;
 }
 if(strength===radius&&!w.clearLine(h.f,h.x,h.y,q.x,q.y))strength*=.54;
 return Math.max(0,strength-d);
}
function hunt51(h,st,w,targets,dt,dark){
 const f=h.f,r=w.rings[f],n=r.size,[sight,memory,ear,patrol,search]=huntProfile75[st];
 if(h.brain51?.floor!==f)h.brain51={floor:f,time:0,next:0,stage:st,routes:new Map(),patrol:0};
 const b=h.brain51,t=b.time+=dt;
 if(t<b.next&&st===b.stage)return b.plan;
 if(st!==b.stage){b.tactic=null;b.tacticUsed=false;b.rushUntil=0;b.rushCD=0;b.chargeUntil=0;b.chargeCD=0;b.way=null;b.arrived=0;}
 b.stage=st;b.next=t+.10;
 const dx=x=>w.delta(x,h.x,n),distance=q=>Math.hypot(dx(q.x),q.y-h.y);
 const between=(a,q)=>Math.hypot(w.delta(q.x,a.x,n),q.y-a.y);
 const id=q=>q.id??'local';
 const chase=s=>s==='pursue'||s==='charge'||s==='stalk'||s==='rush'||s==='predict'||s==='cutoff';
 let seen=null,d=Infinity,heard=null,loud=0,bestScore=Infinity;
 function point(x,y){
  x=r.complex?Math.min(n-1.1,Math.max(1.1,x)):w.wrap(x,n);
  y=Math.max(.55,Math.min(12.45,y));
  return w.solid(f,x,y,true)?null:{x,y};
 }
 function line(a,q){return w.clearLine(f,a.x,a.y,q.x,q.y)}
 function reachable(q){return q&&line(h,q)}
 function plan(state,goal,pace,scan=0,cue=''){
  if(b.plan?.state!==state&&!(chase(b.plan?.state)&&chase(state)&&seen)){h.pathCD=0;h.repath=0}
  if(!goal)goal={x:h.x,y:h.y};
  if(cue&&t>=(b.cueAt||0)){h.cue51=cue;h.seq51=(h.seq51||0)+1;b.cueAt=t+2.1}
  h.scan51=scan;h.state51=state;
  return b.plan={state,goal,pace,target:seen,scan};
 }
 function learn(old,key,seen,vx,vy){
  if(!old||old.key===key)return;
  let row=b.routes.get(old.key);
  if(!row){if(b.routes.size>=48)b.routes.delete(b.routes.keys().next().value);b.routes.set(old.key,row=new Map())}
  if(!row.has(key)&&row.size>=4)row.delete(row.keys().next().value);
  const e=row.get(key),next=point(seen.x+vx*.24,seen.y+vy*.24)||{x:seen.x,y:seen.y};
  row.set(key,{x:next.x,y:next.y,count:Math.min(8,(e?.count||0)+1)});
 }
 function leadPoint(l,meters){
  const speed=Math.hypot(l.vx,l.vy);
  if(speed<.25)return null;
  for(const scale of [1,.55]){
   const q=point(l.x+l.vx/speed*meters*scale,l.y+l.vy/speed*meters*scale);
   if(q&&line(l,q))return q;
  }
  return null;
 }
 function learnedExit(l){
  const row=b.routes.get(l.key),speed=Math.hypot(l.vx,l.vy);let best=null,score=-Infinity;
  for(const e of row?.values()||[]){
   const q=point(e.x,e.y);if(!q||e.count<2||between(l,q)>6||!line(l,q)||!reachable(q))continue;
   const advance=speed>.25?(w.delta(q.x,l.x,n)*l.vx+(q.y-l.y)*l.vy)/speed:0;
   if(speed>.25&&advance<.35)continue;
   const s=e.count+advance*.35-distance(q)*.12;
   if(s>score){score=s;best=q}
  }
  return best;
 }
 function ambushPoint(l){
  const lead=leadPoint(l,st===2?1.8:st===3?2.6:3.5);
  if(st===2)return reachable(lead)?lead:null;
  const exit=lead||point(l.x,l.y);
  if(!exit)return null;
  const vx=Math.hypot(l.vx,l.vy)>.25?l.vx:dx(l.x),vy=Math.hypot(l.vx,l.vy)>.25?l.vy:l.y-h.y;
  const speed=Math.hypot(vx,vy)||1,sx=-vy/speed,sy=vx/speed;
  // Bounded, observable alternatives around the last known position or its exit.
  let best=reachable(exit)?exit:null,score=best?-distance(best)*.16:-Infinity;
  function offer(q){
   if(!q||distance(q)<.45||between(q,l)>5.5||!(reachable(q)||line(h,l)&&line(l,q)))return;
   const cover=line(l,q)?0:1.5,s=cover-distance(q)*.16;
   if(s>score){score=s;best=q}
  }
  for(const side of [-1,1])offer(point(exit.x+sx*1.55*side,exit.y+sy*1.55*side));
  // If the player rounded a corner, a nearby doorway is useful even with no velocity estimate.
  for(const room of r.rooms||[]){
   if(!Number.isFinite(room.doorX)||!Number.isFinite(room.doorY)||Math.abs(w.delta(room.doorX+.5,l.x,n))>3.5||Math.abs(room.doorY+.5-l.y)>3)continue;
   for(const y of [-.75,.75])offer(point(room.doorX+.5,room.doorY+.5+y));
  }
  if(st===4){const q=learnedExit(l);if(q&&distance(q)>1)best=q}
  return best;
 }
 for(const q of h.noises51||[]){
  const level=hearing51(r,h,q,w,ear);
  if(level>loud){loud=level;heard=q}
 }
 h.noises51=[];
 for(const q of targets){
  if(q.f!==f||q.hidden||q.cab||q.lift||q.escaped||q.out||q.life<=0)continue;
  const range=distance(q);
  if(range>32)continue;
  const score=range*(st>=1&&b.last?.id===id(q)&&t-b.last.time<.8?.83:1);
  if(score>=bestScore)continue;
  const bearing=Math.atan2(q.y-h.y,dx(q.x))-(h.heading??h.a??0);
  const beam=q.light51&&Math.cos(Math.atan2(h.y-q.y,-dx(q.x))-(q.a||0))>.75;
  const brightness=dark?.21:.72+.28*Math.cos(q.x*Math.PI/2.5)**2;
  const reach=sight*brightness*(q.low51?.68:1)+(beam?13:q.light51?5:0);
  if(range>reach||range>2.2&&Math.cos(bearing)<.31-.13*st)continue;
  if(line(h,q)){seen=q;d=range;bestScore=score}
 }
 if(seen){
  const old=b.last,who=id(seen),same=old&&old.id===who,continuous=same&&t-old.time<.5;
  const lag=continuous?Math.max(.05,t-old.time):1;
  let vx=continuous?w.delta(seen.x,old.x,n)/lag:0,vy=continuous?(seen.y-old.y)/lag:0;
  // Teleports and deck transitions are not clues about player movement.
  if(Math.hypot(vx,vy)>8)vx=vy=0;
  else if(continuous){vx=.65*vx+.35*old.vx;vy=.65*vy+.35*old.vy}
  const speed=Math.hypot(vx,vy),key=who+':'+Math.floor(seen.x/4)+':'+Math.floor(seen.y/3);
  if(st>=2&&continuous&&speed>.25)learn(old,key,seen,vx,vy);
  const observed=b.last={id:who,x:seen.x,y:seen.y,time:t,key,vx,vy};
  b.memory={x:seen.x,y:seen.y,until:t+memory,kind:'sight'};
  b.arrived=0;b.retreat=null;b.tactic=null;b.tacticUsed=false;b.way=null;
  // Visible prey is always pursued; no scheduled pauses or involuntary crouch.
  if(st===0)return plan('pursue',b.memory,.96+.045*Math.sin(t*1.35)+.018*Math.sin(t*3.1));
  if(st===1){
   const ready=d>3.2&&d<11;
   if(ready&&t>=(b.chargeCD||0)){b.chargeUntil=t+1.35;b.chargeCD=t+4.8}
   const charge=ready&&(h.dash>0||h.boost>0||t<(b.chargeUntil||0));
   return plan(charge?'charge':'pursue',b.memory,h.dash>0||h.boost>0?1:charge?1.18:1);
  }
  if(st===2){
   if(t>=(b.rushCD||0)&&(d<6.2||speed>2.5||same&&!continuous)){b.rushUntil=t+2.4;b.rushCD=t+4.2}
   const rush=t<(b.rushUntil||0)||d<3.3;
   return plan(rush?'rush':'stalk',b.memory,rush?1.09:d>6.5?.85:.96);
  }
  if(d>3.2&&speed>.25){
   if(st===4){
    const exit=learnedExit(observed);
    if(exit&&distance(exit)>1.45)return plan('cutoff',exit,1.02);
   }
   const seconds=st===3?Math.min(.30,d*.045):Math.min(.85,d*.095);
   const q=leadPoint(observed,Math.min(3.4,speed*seconds));
   if(q&&distance(q)>1.45&&reachable(q))return plan('predict',q,1);
  }
  return plan('pursue',b.memory,1);
 }
 // A sound is a clue, never a live player coordinate. Higher stages retain recent sight.
 if(heard&&(!(st>=3&&b.memory?.kind==='sight'&&t-(b.last?.time??-100)<.85)||between(b.memory,heard)<3)){
  b.memory={x:heard.x,y:heard.y,until:t+5+st,kind:heard.type};
  b.retreat=null;b.arrived=0;b.tactic=null;b.tacticUsed=false;
 }
 const mem=b.memory;
 if(mem&&t<mem.until){
  const age=t-(b.last?.time??-100);
  if(st>=2&&mem.kind==='sight'&&(age<4.5||b.tactic&&t<b.tactic.end)){
   if(!b.tacticUsed){
    b.tacticUsed=true;
    const q=ambushPoint(b.last);
    if(q&&distance(q)>.45)b.tactic={goal:q,end:t+Math.min(7,Math.max(2.6,distance(q)/1.65+(st===2?.25:1.05))),arrive:0};
   }
   const a=b.tactic;
   if(a&&t<a.end){
    if(distance(a.goal)>.75&&!a.arrive)return plan(st===2?'stalk':'flank',a.goal,st===2?.83:st===3?.92:1,.20);
    a.arrive||=t;
    // A short, intentional ambush is only possible after losing sight.
    if(st>=3&&t-a.arrive<(st===3?.85:.55))return plan('ambush',a.goal,0,.40,'breath');
   }
   b.tactic=null;
  }
  const goal=point(mem.x,mem.y)||point(mem.x,6.5);
  if(b.retreat)return plan('withdraw',b.retreat,.68,.25);
  if(!b.arrived&&goal&&distance(goal)>1.25)return plan('investigate',goal,st===0?.71:st===1?.96:.87,.24);
  b.arrived||=t;
  const wait=t-b.arrived;
  if(mem.kind==='door'&&st<2){
   if(wait<1.1)return plan('door',mem,0,.42,'breath');
   b.retreat=point(h.x+(dx(mem.x)>0?-5:5),6.5)||point(h.x+4,6.5);
   return plan('withdraw',b.retreat,.64);
  }
  const interval=[2.1,1.5,1.7,1.5,1.2][st],k=Math.floor(wait/interval),a=k*2.4+.8,radius=st===0?1.2+k%2:1.8+k%3;
  const around=point(mem.x+Math.cos(a)*radius,mem.y+Math.sin(a)*(st===0?1.1:1.65))||point(mem.x+Math.cos(a)*2,6.5)||goal;
  return plan('search',around,search,.78,k===1?'scrape':'');
 }
 if(!b.way||distance(b.way)<1.2||t>b.patrol){
  b.patrol=t+(st===0?5:7);
  const side=Math.random()<.35?-1:1;
  b.way=point(h.x+side*(6+Math.random()*9),st===0?5.5+Math.random()*2:6.5)||point(h.x-6,6.5);
 }
 return plan('patrol',b.way,st===0?patrol+.055*Math.sin(t*1.3):patrol,.57);
}
if(typeof module==='object'&&module.exports)module.exports={sound51,hearing51,hunt51};
