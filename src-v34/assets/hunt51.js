'use strict';
// V80 perception, bounded route learning and capsule-aware navigation shared by all AI modes.
const PROFILE80=[
 [12,4,.82,.72,.64,19,.14],
 [17,8,1,.80,.76,16,.12],
 [20,11,1.08,.83,.79,14,.11],
 [23,15,1.15,.88,.83,12,.10],
 [26,18,1.22,.92,.88,10,.10]
];
const HUNT_SPEED80=[2,2.65,2.85,3.05,4.25],HUNT_RANGE80=[.85,1.05,1.3,1.7,2],HUNT_WIND80=[.5,.35,.43,.30,.26];
function dx80(w,r,x,a){return r.complex?x-a:w.delta(x,a,r.size)}
function distance80(w,r,a,b){return Math.hypot(dx80(w,r,a.x,b.x),a.y-b.y)}
function sound51(h,f,x,y,type,to,gain=1){
 if(!h||h.f!==f||h.stun===Infinity)return;
 const radius={step:5.3,run:14,door:12,cab:10,crate:22,lift:19,breath:7,cough:10,land:12}[type];if(!radius)return;
 const events=h.noises51??=[];if(events.length>=12)events.shift();
 events.push({f,x,y,type,radius:radius*gain,to});
}
function hearing51(r,h,q,w,gain=1){
 const dx=dx80(w,r,q.x,h.x),dy=q.y-h.y,d=Math.hypot(dx,dy),radius=q.radius*gain;
 if(d>radius||q.f!==h.f||safeTrack99(w,q))return 0;
 let strength=radius,last=0;
 for(let u=.18;u<d;u+=.3){
  const x=w.wrap(h.x+dx*u/d,r.size),y=h.y+dy*u/d,cell=r.grid[Math.floor(y)]?.[Math.floor(x)],material=cell===4?4:cell===1||cell===3?1:0;
  if(material&&material!==last)strength*=material===4?.62:.36;
  last=material;
 }
 if(strength===radius&&!w.clearLine(h.f,h.x,h.y,q.x,q.y))strength*=.54;
 return Math.max(0,strength-d);
}
function validPrey80(q,f){return q&&q.f===f&&q.life>0&&!q.hidden&&!q.cab&&!q.lift&&!q.escaped&&!q.out&&!q.down59&&!q.wake&&!q.respawn}
const huntSense100=typeof module==='object'&&module.exports?require('./movement.js').evoSense100:evoSense100;
const huntStair94=typeof module==='object'&&module.exports?require('./research-plaza.js').plazaStairGoal94:plazaStairGoal94;
function hunt51(h,stage,w,targets,dt,dark,blood=null,clock=0){
 const st=Math.max(0,Math.min(4,stage|0)),f=h.f,r=w.rings[f],n=r.size,[sight,retention,ear,patrol,search,roam,interval]=PROFILE80[st];
 const b=h.brain51??={floor:f,time:0,next:0,stage:st,routes:new Map(),observed:new Map(),visits:Array(w.rings.length).fill(-100),idle:0};
 b.time+=Math.min(30,Math.max(0,dt));const t=b.time;
 if(b.floor!==f){b.floor=f;b.next=0;b.memory=b.last=b.tactic=b.way=b.travel=null;b.idle=t;b.visits[f]=t;b.focus=null;h.nav80=null}
 if(st!==b.stage){b.stage=st;b.next=0;b.tactic=b.way=null;b.chargeAt=b.rushAt=0;b.idle=t}
 if(b.plan&&t<b.next&&(!b.plan.target||targets.includes(b.plan.target)&&validPrey80(b.plan.target,f)))return b.plan;
 b.visits[f]=Math.max(b.visits[f]??-100,t-.01);b.next=t+interval;
 const distance=q=>distance80(w,r,h,q),between=(a,q)=>distance80(w,r,a,q),dx=x=>dx80(w,r,x,h.x),id=q=>q.id??'local';
 const line=(a,q)=>w.clearLine(f,a.x,a.y,q.x,q.y);
 function point(x,y,avoid=false){x=r.complex?Math.max(.5,Math.min(n-.5,x)):w.wrap(x,n);y=Math.max(.45,Math.min(12.55,y));const q={x,y};return w.solid(f,x,y,true)||avoid&&b.bad?.until>t&&between(b.bad,q)<1.1?null:q}
 let seen=null,d=Infinity,heard=null,loud=0,score=Infinity;
 function plan(state,goal,pace,scan=0,cue='',toFloor=null){
  if(b.plan?.state!==state||b.plan?.toFloor!==toFloor){h.pathCD=0;h.repath=0}
  if(cue&&t>=(b.cueAt||0)){h.cue51=cue;h.seq51=(h.seq51||0)+1;b.cueAt=t+2.4}
  h.scan51=scan;h.state51=state;
  return b.plan={state,goal:goal||{x:h.x,y:h.y},pace,target:seen,scan,toFloor};
 }
 function learn(old,q){
  if(!old||old.key===q.key||old.f!==f||t-old.time>.55)return;
  let row=b.routes.get(old.key);if(!row){if(b.routes.size>=64)b.routes.delete(b.routes.keys().next().value);b.routes.set(old.key,row=new Map())}
  if(!row.has(q.key)&&row.size>=4)row.delete(row.keys().next().value);
  const e=row.get(q.key);row.set(q.key,{x:q.x,y:q.y,count:Math.min(8,(e?.count||0)+1),time:t});
 }
 function lead(q,meters){const v=Math.hypot(q.vx,q.vy);if(v<.3)return null;for(const k of [1,.65,.35]){const p=point(q.x+q.vx/v*meters*k,q.y+q.vy/v*meters*k,true);if(p&&line(q,p)&&line(h,p)&&distance(p)>1.1)return p}return null}
 function learned(q,ahead=true){let best=null,rank=-Infinity;const v=Math.hypot(q.vx,q.vy);for(const e of b.routes.get(q.key)?.values()||[]){if(e.count<2||t-e.time>180||between(q,e)>7)continue;const p=point(e.x,e.y,true);if(!p||!line(q,p)||!line(h,p))continue;const adv=v>.3?(dx80(w,r,p.x,q.x)*q.vx+(p.y-q.y)*q.vy)/v:0;if(ahead&&adv<.4)continue;const rank2=e.count+adv*.5-distance(p)*.12;if(rank2>rank){best=p;rank=rank2}}return best}
 function intercept(q){
  const speed=Math.hypot(q.vx,q.vy);if(speed<.4)return null;
  const vx=q.vx/speed,vy=q.vy/speed;let best=null,bestCost=Infinity;
  const test=(p,bonus=0)=>{if(!p||!line(q,p)||!line(h,p))return;const x=dx80(w,r,p.x,q.x),y=p.y-q.y,forward=x*vx+y*vy,cross=Math.abs(x*vy-y*vx);if(forward<.65||forward>6||cross>1.4)return;const arrival=distance(p)/(HUNT_SPEED80[st]*1.06),prey=forward/Math.max(.8,speed);if(arrival>prey+1.15)return;const cost=Math.abs(arrival-prey)*.75+cross*.35-forward*.13-bonus;if(cost<bestCost){bestCost=cost;best=p}};
  test(learned(q),.65);
  for(const m of [1.4,2.6,4.1,5.2])test(lead(q,m));
  for(const a of r.rooms||[]){if(a.sealed79||Math.abs(dx80(w,r,a.doorX+.5,q.x))>6||Math.abs(a.doorY+.5-q.y)>4)continue;test(point(a.doorX+.5,a.doorY+.5,true),.28)}
  return best;
 }
 function ambush(q){
  const p=st>=3?learned(q,false):null;if(p&&distance(p)>.65)return p;
  const ahead=lead(q,st===2?1.7:2.8);if(ahead)return ahead;
  let best=null,cost=Infinity;
  for(const a of r.rooms||[]){if(a.sealed79||Math.abs(dx80(w,r,a.doorX+.5,q.x))>3.8||Math.abs(a.doorY+.5-q.y)>2.8)continue;for(const off of [-.9,.9]){const p=point(a.doorX+.5,a.doorY+.5+off,true);if(!p||!line(h,p)||distance(p)<.45)continue;const rank=between(q,p)+distance(p)*.22;if(rank<cost){best=p;cost=rank}}}
  return best||point(q.x,q.y,true);
 }
 for(const q of h.noises51||[]){const v=hearing51(r,h,q,w,ear*huntSense100(h,clock));if(v>loud){loud=v;heard=q}}h.noises51=[];
 for(const q of targets){
  if(!validPrey80(q,f)||safeTrack99(w,q))continue;const range=distance(q);if(range>34)continue;
  const bearing=Math.atan2(q.y-h.y,dx(q.x))-(h.heading??h.a??0),beam=q.light51&&Math.cos(Math.atan2(h.y-q.y,-dx(q.x))-(q.a??q.heading??0))>.75;
  const brightness=dark?(st>=3?.42:.28):.78+.22*Math.cos(q.x*Math.PI/2.5)**2,reach=sight*brightness*(q.low51?.64:1)+(beam?12:q.light51?4:0);
  if(range>reach||range>2.1&&Math.cos(bearing)<.33-st*.14||!line(h,q))continue;
  const old=b.observed.get(id(q)),speed=old&&t-old.time<.6?between(q,old)/Math.max(.05,t-old.time):0;
  const v=range*(b.focus===id(q)?.73:1)*(st===4&&speed<1?.91:1);
  if(v<score){seen=q;d=range;score=v}
 }
 if(seen){
  const who=id(seen),old=b.observed.get(who),continuous=old?.f===f&&t-old.time<.55,lag=continuous?Math.max(.05,t-old.time):1;
  let vx=continuous?dx80(w,r,seen.x,old.x)/lag:0,vy=continuous?(seen.y-old.y)/lag:0;
  if(Math.hypot(vx,vy)>8)vx=vy=0;else if(continuous){vx=vx*.7+old.vx*.3;vy=vy*.7+old.vy*.3}
  const q={id:who,f,x:seen.x,y:seen.y,time:t,key:f+':'+who+':'+Math.floor(seen.x/4)+':'+Math.floor(seen.y/3),vx,vy};
  if(st>=2&&continuous&&Math.hypot(vx,vy)>.28)learn(old,q);
  if(!b.observed.has(who)&&b.observed.size>=8)b.observed.delete(b.observed.keys().next().value);
  b.observed.set(who,q);b.last=q;b.focus=who;b.idle=t;b.way=b.tactic=b.travel=null;b.memory={x:q.x,y:q.y,kind:'sight',until:t+retention,search:0};b.arrived=0;b.retreat=null;
  if(st===0)return plan('pursue',q,1);
  if(st===1){if(d>3.1&&d<11&&t>=(b.chargeAt||0)){b.chargeAt=t+5;b.chargeEnd=t+1.25}const charge=d>2.8&&t<(b.chargeEnd||0);return plan(charge?'charge':'pursue',q,charge?(h.dash>0||h.boost>0?1:1.22):1)}
  if(d<3.15)return plan('pursue',q,1.04);
  if(st===2){const speed=Math.hypot(vx,vy);if((d<6.3||speed>2.5)&&t>=(b.rushAt||0)){b.rushAt=t+4.4;b.rushEnd=t+2.1}const rush=t<(b.rushEnd||0),p=rush?lead(q,Math.min(1.9,speed*.4)):null;return plan(rush?'pounce':'stalk',p||q,rush?1.12:.95)}
  if(st===3){const learnedGoal=learned(q);if(learnedGoal&&distance(learnedGoal)>1.4)return plan('anticipate',learnedGoal,1.05);const p=lead(q,Math.min(2.7,Math.hypot(vx,vy)*.58));return plan(p?'predict':'pursue',p||q,1.02)}
  const p=intercept(q)||lead(q,Math.min(3.3,Math.hypot(vx,vy)*.75));return plan(p?'cutoff':'pursue',p||q,1.07);
 }
 // The open atrium exposes nearby movement on neighboring galleries.
 if(r.plaza91&&h.x>=r.plaza91.x0&&h.x<r.plaza91.x1){
  let other=null,best=Infinity;
  for(const q of targets){const z=w.rings[q.f]?.plaza91;if(q.f===f||!z||!validPrey80(q,q.f)||safeTrack99(w,q)||q.x<z.x0||q.x>=z.x1)continue;
   const x=r.plaza91.x0+q.x-z.x0,d=Math.hypot(x-h.x,q.y-h.y,(q.f-f)*3.25);
   if(d<=sight*(dark?.65:1.25)&&d<best){best=d;other={q,x}}
  }
  if(other){const g=huntStair94(r,h,other.q.f,other.x);if(g){b.travel={...g,until:t+35};b.idle=t;return plan('transfer',g,1.04,.10,'',g.to)}}
 }
 // Noise and vision leave coordinates, not a reference to a hidden player.
 if(heard&&(!(b.memory?.kind==='sight'&&t-(b.last?.time??-100)<.8)||between(b.memory,heard)<2.5||heard.type==='lift')){
  b.memory={x:heard.x,y:heard.y,kind:heard.type,until:t+[5,7,8,10,11][st],search:0};b.idle=t;b.arrived=0;b.tactic=b.travel=b.way=null;
  if(heard.type==='lift'&&Number.isInteger(heard.to)&&Math.abs(heard.to-f)===1&&w.rings[heard.to])b.travel={x:heard.x,y:6.5,to:heard.to,until:t+28};
 }
 if(!heard&&!(b.memory?.kind==='sight'&&t-(b.last?.time??-100)<1.8)){
  const e=traceEvidence99(h,st,w,targets,blood,clock,b.trailSeq99||0);
  if(e&&(!b.memory||b.memory.until<=t||b.memory.kind!=='sight'||distance(b.memory)<2)){b.memory={x:e.x,y:e.y,kind:e.kind,until:t+Math.min(9,4+st),search:0};b.idle=t;b.arrived=0;b.tactic=b.travel=b.way=null;if(e.seq)b.trailSeq99=e.seq}
 }
 if(b.travel&&t<b.travel.until)return plan('transfer',b.travel,Math.max(.82,patrol),.12,'',b.travel.to);
 b.travel=null;
 const mem=b.memory;
 if(mem&&t<mem.until){
  if(st>=2&&mem.kind==='sight'&&b.last&&!mem.tacticDone){
   if(!b.tactic){mem.tacticDone=true;const q=ambush(b.last);if(q)b.tactic={x:q.x,y:q.y,until:t+Math.min(6,Math.max(2,distance(q)/HUNT_SPEED80[st]+1.2)),arrive:0}}
  }
  const a=b.tactic;if(a&&t<a.until){
   if(distance(a)>.55&&!a.arrive)return plan(st===2?'ambush-approach':'flank',a,st===2?.91:1,.22);
   a.arrive||=t;if(t-a.arrive<(st===2?.62:st===3?.72:.46))return plan('ambush',a,0,.32,'breath');
  }
  b.tactic=null;
  const goal=point(mem.x,mem.y,true)||point(mem.x,6.5,true);
  if(!b.arrived&&goal&&distance(goal)>.65)return plan('investigate',goal,st===0?.76:st===1?.94:.92,.16);
  b.arrived||=t;
  // A bounded moving sweep; there is no pause loop or live coordinates for concealed prey.
  const k=Math.floor((t-b.arrived)/[1.6,1.3,1.2,1.1,.95][st])+(mem.search||0);
  let q=null;for(let j=0;j<6&&!q;j++){const a=(k+j)*2.399+.7,rad=1.6+((k+j)%3)*1.2;q=point(mem.x+Math.cos(a)*rad,mem.y+Math.sin(a)*1.3,true);if(q&&distance(q)<.6)q=null}
  return plan('search',q||point(h.x+(k%2?3:-3),6.5,true)||goal,search,.58,k===1?'scrape':'');
 }
 b.memory=b.tactic=null;b.focus=null;
 // No knowledge of other players' floors: investigate heard elevators or periodically sweep an adjacent deck.
 if(t-b.idle>roam&&w.rings.length>1&&r.lifts?.length){
  const choices=[f-1,f+1].filter(i=>w.rings[i]);choices.sort((a,c)=>(b.visits[a]??-100)-(b.visits[c]??-100));
  const lift=r.lifts.slice().sort((a,c)=>distance({x:a,y:6.5})-distance({x:c,y:6.5}))[0];
  if(choices.length&&Number.isFinite(lift)){const g=huntStair94(r,h,choices[0]);b.travel=g&&distance(g)<distance({x:lift,y:6.5})+5?{...g,until:t+38}:{x:lift,y:6.5,to:choices[0],until:t+38};b.idle=t;return plan('transfer',b.travel,patrol,.12,'',choices[0])}
 }
 if(!b.way||distance(b.way)<.65||t>(b.patrolUntil||0)||b.bad?.until>t&&between(b.bad,b.way)<1.1){
  b.way=null;b.patrolUntil=t+7;const sign=Math.random()<.5?-1:1;
  for(const off of [sign*(7+Math.random()*8),-sign*8,sign*4,-sign*4,sign*2]){const q=point(h.x+off,6.5,true);if(q&&distance(q)>1&&line(h,q)){b.way=q;break}}
  if(!b.way)for(const off of [sign*7,-sign*7,sign*3,-sign*3]){const q=point(h.x+off,6.5,true);if(q&&distance(q)>1){b.way=q;break}}
  b.way??=point(h.x,6.5,true);
 }
 return plan('patrol',b.way,patrol,.44);
}
// Continuous clearance uses exactly the actor's collision footprint. Cached route work is only needed near obstructions.
function pass80(w,f,x,y,planning=false){return !w.solid(f,x-.19,y-.19,true,0,planning)&&!w.solid(f,x+.19,y-.19,true,0,planning)&&!w.solid(f,x-.19,y+.19,true,0,planning)&&!w.solid(f,x+.19,y+.19,true,0,planning)}
function segment80(w,f,a,b,maxStep=.28,planning=false){const r=w.rings[f],dx=dx80(w,r,b.x,a.x),dy=b.y-a.y,d=Math.hypot(dx,dy),k=Math.max(1,Math.ceil(d/maxStep));for(let i=1;i<=k;i++){const x=a.x+dx*i/k,y=a.y+dy*i/k;if(!pass80(w,f,r.complex?x:w.wrap(x,r.size),y,planning))return false}return true}
function huntRoute80(h,w,goal){
 const f=h.f,r=w.rings[f],n=r.size,H=r.grid.length,lim=n*H,from=Math.floor(h.y)*n+Math.floor(w.wrap(h.x,n)),to=Math.floor(goal.y)*n+Math.floor(w.wrap(goal.x,n));
 if(from<0||from>=lim||to<0||to>=lim)return [];
 const prev=new Int32Array(lim).fill(-1),walk=new Int8Array(lim),q=[from];prev[from]=from;
 const at=k=>({x:k%n+.5,y:Math.floor(k/n)+.5});
 let best=from,rank=distance80(w,r,h,goal);
 for(let i=0;i<q.length;i++){
  const k=q[i],p=k===from?h:at(k),d=distance80(w,r,p,goal);if(d<rank){rank=d;best=k}
  if(k===to){best=k;break}
  const x=k%n,y=Math.floor(k/n);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const xx=r.complex?x+dx:w.wrap(x+dx,n),yy=y+dy;if(xx<0||xx>=n||yy<0||yy>=H)continue;
   const next=yy*n+xx;if(prev[next]>=0)continue;const v=at(next);
   if(!walk[next])walk[next]=pass80(w,f,v.x,v.y,true)?1:-1;
   if(walk[next]<0||!(k===from?segment80(w,f,p,v,.5,true):pass80(w,f,r.complex?(p.x+v.x)/2:w.wrap(p.x+dx80(w,r,v.x,p.x)*.5,n),(p.y+v.y)/2,true)))continue;
   prev[next]=k;q.push(next)
  }
 }
 const path=[];for(let k=best;k!==from;k=prev[k])path.push(at(k));path.reverse();
 const last=path.at(-1)||h;if(distance80(w,r,last,goal)<9&&distance80(w,r,last,goal)>.10&&segment80(w,f,last,goal,.28,true))path.push({x:goal.x,y:goal.y});
 return path;
}
function huntWaypoint80(h,w,goal,dt){
 if(!goal||!Number.isFinite(goal.x)||!Number.isFinite(goal.y))return null;
 const r=w.rings[h.f],d=(a,b)=>distance80(w,r,a,b);
 let nav=h.nav80;if(!nav||nav.f!==h.f)nav=h.nav80={f:h.f,time:0,next:0,path:[],goal:null,stuck:0};
 nav.time+=dt;const t=nav.time;
 if(nav.last&&nav.active){nav.stuck=d(h,nav.last)<Math.max(.001,dt*.14)?nav.stuck+dt:0}else nav.stuck=0;
 nav.last={x:h.x,y:h.y};nav.active=false;
 if(d(h,goal)<.12)return null;
 if(nav.stuck>.5){nav.next=0;nav.path=[];nav.stuck=0}
 if(!nav.goal||d(nav.goal,goal)>1.15||t>=nav.next){
  nav.goal={x:goal.x,y:goal.y};const dx=dx80(w,r,goal.x,h.x),dy=goal.y-h.y,len=Math.hypot(dx,dy),a=Math.min(1,8/len);
  const p={x:r.complex?h.x+dx*a:w.wrap(h.x+dx*a,r.size),y:h.y+dy*a};
  if(segment80(w,h.f,h,p,.28,true)){nav.path=[p];nav.next=t+.18}
  else{nav.path=huntRoute80(h,w,goal);nav.next=t+.72}
 }
 while(nav.path.length&&d(h,nav.path[0])<.14)nav.path.shift();
 if(!nav.path.length&&d(h,goal)>.14&&d(h,goal)<8&&segment80(w,h.f,h,goal,.28,true))nav.path=[{x:goal.x,y:goal.y}];
 if(!nav.path.length){
  if(h.brain51&&d(h,goal)>.5){const b=h.brain51;b.bad={x:goal.x,y:goal.y,until:b.time+2.1};b.way=b.tactic=null;if(b.memory)b.memory.search=(b.memory.search||0)+1}
  return null
 }
 // Shortcut only within the existing collision-safe route; no teleports or grid-center stops.
 if(nav.path.length>1&&t>=(nav.smoothAt||0)){nav.smoothAt=t+.18;for(let i=Math.min(4,nav.path.length-1);i>0;i--)if(segment80(w,h.f,h,nav.path[i],.28,true)){nav.path.splice(0,i);break}}
 nav.active=true;return nav.path[0];
}
if(typeof module==='object'&&module.exports)module.exports={sound51,hearing51,hunt51,validPrey80,huntRoute80,huntWaypoint80,HUNT_SPEED80,HUNT_RANGE80,HUNT_WIND80,distance80,segment80};

const trackSafeRoom99=typeof module==='object'&&module.exports?require('./movement.js').safeRoom97:safeRoom97;
function safeTrack99(w,q){return !!w.roomAt&&trackSafeRoom99(w.roomAt(q),4)}
function traceEvidence99(h,st,w,targets,blood,t,after=0){
 const r=w.rings[h.f];if(!r)return null;let best=null;const sense=huntSense100(h,t);
 const test=(q,kind,age,score,seq=0)=>{const d=distance80(w,r,h,q);if(d<.65||!w.clearLine(h.f,h.x,h.y,q.x,q.y)||safeTrack99(w,q))return;score-=d*.045;if(!best||score>best.score)best={kind,x:q.x,y:q.y,age,score,seq}};
 for(const a of blood?.marks||[]){const age=t-a[6];if(a[0]<=after||a[1]!==h.f||age<0||age>[14,22,35,48,65][st]*sense)continue;const q={f:a[1],x:a[2],y:a[3]};if(distance80(w,r,h,q)>[5,8,11,14,17][st]*sense)continue;test(q,'blood',age,1.2-age*.009+a[7]*.5,a[0])}
 if(st>=2)for(const q of targets){const heat=q.heat99||0;if(!validPrey80(q,h.f)||heat<[0,0,.55,.42,.28][st]||distance80(w,r,h,q)>[0,0,8,12,16][st]*(.6+.4*heat)*sense)continue;test(q,'heat',0,heat+.4)}
 return best
}
function humanTrack99(h,st,w,targets,blood,t,enabled=true){
 if(!h||!enabled||h.stun>0||h.lift){if(h){h.track99=null;h.noises51=[]}return}
 if(h.track99&&(t>h.track99.until||h.track99.f!==h.f))h.track99=null;
 if(t<(h.trackAt99||0))return;h.trackAt99=t+.25;
 const r=w.rings[h.f];if(!r)return;
 let best=null,rank=0;
 for(const q of h.noises51||[]){const score=hearing51(r,h,q,w,PROFILE80[st][2]*huntSense100(h,t));if(score>rank){rank=score;best={...q,kind:q.type==='breath'||q.type==='cough'?'breath':'sound',age:0}}}
 h.noises51=[];
 const e=traceEvidence99(h,st,w,targets,blood,t,h.trackSeq99||0);if(!best&&e)best=e;
 if(!best)return;
 const grid=st>=3?2:3,x=Math.floor(best.x/grid)*grid+grid/2,y=Math.max(.5,Math.min(12.5,Math.floor(best.y/grid)*grid+grid/2));
 h.track99={kind:best.kind,f:h.f,x:r.complex?Math.min(r.size-.5,x):w.wrap(x,r.size),y,until:t+3,age:Math.round(best.age||0)};
 if(best.seq)h.trackSeq99=best.seq;
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{humanTrack99,traceEvidence99});
