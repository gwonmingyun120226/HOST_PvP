'use strict';
const MEDIC81=1,ENGINEER81=2,SCOUT81=4,DEFENDER81=8;
function hasJob81(q,job){return !!((q?.job81||0)&job)}
function assignJobs81(team,random=Math.random){
 const roster=shuffle78(team.slice(),random),jobs=shuffle78([MEDIC81,ENGINEER81,SCOUT81,DEFENDER81],random);
 if(!roster.length||roster.length>4)return;
 for(const q of roster)q.job81=0;
 for(let i=0;i<jobs.length;i++)roster[i%roster.length].job81|=jobs[i];
}
function medicalRate81(q){return hasJob81(q,MEDIC81)?1.6:1}
function repairRate81(q){return hasJob81(q,ENGINEER81)?1.5:1}
function footGain81(q){return hasJob81(q,SCOUT81)?.7:1}
function stunTime81(q){return hasJob81(q,DEFENDER81)?7.5:5}
if(typeof module==='object'&&module.exports)module.exports={MEDIC81,ENGINEER81,SCOUT81,DEFENDER81,hasJob81,assignJobs81,medicalRate81,repairRate81,footGain81,stunTime81};
// Shared player locomotion: deterministic gravity, grounded jump, crouch-release hop.
const STAMINA_MAX92=160;
function sprint92(p,want){if(p.stam<=0)p.exhaust92=true;if(p.exhaust92&&p.stam>=16)p.exhaust92=false;return !!want&&p.stam>0&&!p.exhaust92;}
const HOP_GRAVITY_V34=9.81, HOP_RELEASE_V34=.20, HOP_BUFFER_V34=.14, HOP_COST_V34=12;
function resetHopV34(p){const a=p.plazaMotion91;if(a){if(p.f===a.from&&Math.abs(p.x-a.lastX)<.01&&Math.abs(p.y-a.lastY)<.01){p.x=a.x0;p.y=a.y0}p.plazaMotion91=null}p.vault58=0;p.jumpZ=0;p.slideHop=0;p.hopV34={vz:0,charge:false,crouch:false,release:0,request:0,boost:0,dx:0,dy:0};}
function hopStateV34(p){if(!p.hopV34)resetHopV34(p);return p.hopV34;}
function hopEventV34(p,kind){
 const h=hopStateV34(p);
 if(kind==='crouch_on'){h.crouch=true;if(h.vz===0)h.charge=true;}
 else if(kind==='crouch_off'){if(h.crouch&&h.charge)h.release=HOP_RELEASE_V34;h.crouch=false;}
 else if(kind==='jump')h.request=HOP_BUFFER_V34;
}
function stepHopV34(p,dt,input,baseSpeed,hunter=false,stage=0){
 if(p.down59||p.carried59||p.haul59||p.action59){
  const state=hopStateV34(p);state.request=state.boost=0;input={...input,probe58:null};
 }
 const h=hopStateV34(p),support=Math.max(0,Number(input.support)||0),wasAir=p.jumpZ>support+.0001||h.vz>0;
 dt=Math.max(0,Math.min(.15,dt));
 if(!!input.crouch!==h.crouch)hopEventV34(p,input.crouch?'crouch_on':'crouch_off');
 if(h.crouch&&!wasAir)h.charge=true;
 const f=Number(input.forward)||0,s=Number(input.side)||0,len=Math.hypot(f,s)||1;
 const dx=(Math.cos(p.a)*f-Math.sin(p.a)*s)/len,dy=(Math.sin(p.a)*f+Math.cos(p.a)*s)/len;
 p.vault58=Math.max(0,(p.vault58||0)-dt);
 // Probe settled cargo only. The standard swept move still checks every wall.
 if(!hunter&&!wasAir&&!h.crouch&&f>0&&h.request<=0&&!p.vault58&&input.probe58){
  const ahead=input.probe58(dx,dy);
  const rise=ahead-support;
  if(rise>.025&&rise<=.58&&ahead<=.58){
   h.vz=Math.sqrt(2*HOP_GRAVITY_V34*(rise+.035));
   p.vault58=rise>.36?.41:0;
  }
 }
 let jumped=false,boosted=false,landed=false;
 if(h.request>0&&!wasAir&&(!h.crouch||!h.charge||h.request<=dt)){
  const canBoost=!h.crouch&&h.charge&&h.release>0&&f>0&&p.stam>=HOP_COST_V34;
  h.vz=hunter?3.80:3.95;
  if(canBoost){h.vz=hunter?4.0:4.15;h.boost=.60;h.dx=dx;h.dy=dy;p.stam-=HOP_COST_V34;boosted=true;}
  h.charge=false;h.release=0;h.request=0;jumped=true;
 }
 if(h.request>0)h.request=Math.max(0,h.request-dt);
 h.release=Math.max(0,h.release-dt);if(!h.crouch&&h.release===0)h.charge=false;
 if(wasAir||h.vz>0){
  const z=p.jumpZ+h.vz*dt-.5*HOP_GRAVITY_V34*dt*dt;
  h.vz-=HOP_GRAVITY_V34*dt;p.jumpZ=Math.max(support,z);
  if(z<=support&&h.vz<0){p.jumpZ=support;h.vz=0;landed=true;}
 }
 const weight=Math.min(1,h.boost/.60);p.slideHop=weight;
 const cap=hunter?7.2:6.4,boostSpeed=Math.max(baseSpeed,cap*(.66+.34*weight));
 let vx=dx*baseSpeed,vy=dy*baseSpeed;
 if(h.boost>0){vx=vx*.18+h.dx*boostSpeed*.82;vy=vy*.18+h.dy*boostSpeed*.82;h.boost=Math.max(0,h.boost-dt);}
 return {dx:vx*dt,dy:vy*dt,jumped,boosted,landed};
}
function stopHopBoostV34(p){if(p.hopV34)p.hopV34.boost=0;p.slideHop=0;}
// Shared V59 survivor simulation. Only send input intent over the network.
function wound59(q,enemy,stage,w){
 if(q.down59||q.life<=0||safeRoom97(w.roomAt?.(q),stage))return false;
 const rear=Math.cos(Math.atan2(enemy.y-q.y,w.delta(enemy.x,q.x,w.rings[q.f].size))-(q.a??q.heading??0))<0;
 q.front61=rear?-1:1;q.impact61=.48;q.side61=Math.sin(Math.atan2(enemy.y-q.y,w.delta(enemy.x,q.x,w.rings[q.f].size))-(q.a??q.heading??0));
 enemy.strike61=.52;
 const collapse=q.life===1||stage===4;
 q.life=1;q.hazardInj98='';q.inj59=collapse?3:rear?2:1;q.stain82=Math.max(q.stain82||0,q.inj59);q.blood99??=100;q.bleed99=Math.max(q.bleed99||0,[0,.65,1.05,1.55][q.inj59]);q.rest99=0;
 q.seat=null;q.progress59=0;q.action59='';q.haul59=false;q.carried59=false;
 if(collapse){
  q.grip61=2.5;q.resist61=q.help61=q.last61=0;q.captor61=enemy;enemy.hold61=2.5;
  q.down59=20;q.drag59=.85;q.pull59=Math.atan2(enemy.y-q.y,w.delta(enemy.x,q.x,w.rings[q.f].size));
  resetHopV34(q);
 }
 return true;
}
function speed59(q){
 if(q.hold61>0||q.grip61>0||q.drag59>0||q.carried59||q.action59)return 0;
 if(q.down59)return .19;
 if(q.haul59)return .51;
 return (q.inj59===1?.72:q.inj59?.86:1)*(1-.20*Math.max(0,60-(q.blood99??100))/60);
}
// Keep the standing capsule and its first step clear of the entire door sweep.
function liftLanding591(q,w,force=false){
 const r=w.rings[q.f],n=r.size;
 if(!r.lifts||!w.solid||Math.abs(q.y-6.5)>1.28)return false;
 for(const x of r.lifts){
  const dx=w.delta(q.x,x,n);
  if(Math.abs(dx)>1.20)continue;
  const side=dx<0?-1:1;
  for(const gap of [1.48,1.22])for(const dir of [side,-side]){
   const px=(x+dir*gap+n)%n;
   if([-.24,0,.24].some(u=>[-.24,0,.24].some(v=>w.solid(q.f,px+u,6.5+v,force))))continue;
   q.x=px;q.y=6.5;q.moving=0;q.repath=0;
   if(q.route)q.route=[];
   if(q.path)q.path=[];
   return true;
  }
 }
 return false;
}
function medical59(team,w,dt,input,expired,revived){
 const valid=q=>q.life>0&&!q.out&&!q.escaped&&!q.hidden&&!q.lift&&!q.cab&&!q.seat&&!(q.wake>0||q.respawn>0);
 const near=(a,b)=>a.f===b.f&&Math.abs((a.jumpZ||0)-(b.jumpZ||0))<.32&&w.dist(a.x,a.y,b.x,b.y,w.rings[a.f].size)<1.12&&w.clearLine(a.f,a.x,a.y,b.x,b.y);
 for(const a of team){
  a.impact61=Math.max(0,(a.impact61||0)-dt);
  a.haul59=false;a.carried59=false;
  if(a.grip61>0){
   const h=a.captor61,k=input(a)||{},side=k.a&&!k.d?-1:k.d&&!k.a?1:0;
   a.cool61=Math.max(0,(a.cool61||0)-dt);
   if(side&&side!==a.last61&&!a.cool61){a.last61=side;a.resist61++;a.cool61=.11}
   const helper=team.find(b=>b!==a&&valid(b)&&!b.down59&&!b.action59&&near(b,a)&&(input(b)?.aid||input(b)?.haul));
   a.help61=helper?a.help61+dt*medicalRate81(helper):0;
   const freed=a.resist61>=6||a.help61>=.65||h.stun>0||h.f!==a.f||h.lift;
   a.grip61=freed?0:Math.max(0,a.grip61-dt);h.hold61=a.grip61;
   if(!a.grip61){
    a.captor61=null;a.drag59=0;
    if(freed&&!(helper&&input(helper)?.haul&&!input(helper)?.aid)){
     a.down59=0;a.inj59=2;a.immune=4;treatBody99(a,'revive');h.stun=Math.max(h.stun||0,.85);
     liftLanding591(a,w);revived(a,'escape');
    }else if(!freed)h.roar61=1.25;
   }
  }
  if(a.drag59>0){
   a.drag59=Math.max(0,a.drag59-dt);
   const h=a.captor61;
   const step=h?Math.min(1.65*dt,Math.max(0,w.dist(a.x,a.y,h.x,h.y,w.rings[a.f].size)-.63)):dt*.46;
   w.move(a,Math.cos(a.pull59)*step,Math.sin(a.pull59)*step);
  }
 }
 const busy=new Set();
 for(const a of team){
  const k=input(a)||{};
  let target=null,kind='';
  if(valid(a)&&!a.down59&&!a.jumpZ){
   if(k.aid||k.haul){
    for(const b of team){
     if(a===b||b.grip61>0||!b.inj59||!valid(b)||b.drag59>0||busy.has(b)||!near(a,b))continue;
     if(!target||b.down59&&!target.down59)target=b;
    }
    if(target&&k.haul&&!k.aid){
     const angle=a.a??a.heading??0;
     const dx=w.delta(a.x,target.x,w.rings[a.f].size)+Math.sin(angle)*.32;
     const dy=a.y-target.y-Math.cos(angle)*.32;
     const factor=Math.min(1,dt*2.8/Math.max(.001,Math.hypot(dx,dy)));
     w.move(target,dx*factor,dy*factor);
     a.haul59=true;target.carried59=true;busy.add(target);target=null;
    }else if(target)kind=target.down59?'revive':'aid';
   }else if(k.self&&a.inj59&&!a.used59){target=a;kind='self'}
  }
  if(target){
   busy.add(target);
   const slot=team.indexOf(target);
   if(kind!==a.action59||slot!==a.patient59)a.progress59=0;
   a.patient59=slot;a.progress59=(a.progress59||0)+dt*medicalRate81(a)/(kind==='revive'?3.2:2.4);
   if(a.progress59>=1){
    if(kind==='self')a.used59=true;
    target.down59=target.drag59=0;target.life=kind==='revive'?1:2;
    target.inj59=kind==='revive'?2:0;target.immune=4;treatBody99(target,kind);if(kind==="revive"){resetHopV34(target);liftLanding591(target,w)}revived(target,kind);
    a.progress59=0;kind='';
   }
  }else a.progress59=0;
  a.action59=kind;
 }
 for(const b of team)if(b.down59>0){
  b.down59=Math.max(0,b.down59-dt);
  if(!b.down59){b.life=0;b.carried59=false;expired(b)}
 }
}
const BLOOD_TTL82=120,BLOOD_CAP82=80;
function injuryVision82(q){
 if(!q||q.life<=0||q.escaped||q.wake>0)return 0;
 if(q.down59>0)return Math.min(.97,.64+.31*(1-Math.min(20,q.down59)/20)+(q.grip61>0?.05:0));
 return Math.max(q.inj59===1?.20:q.inj59===2?.43:q.inj59===3?.64:0,Math.max(0,75-(q.blood99??100))*.009);
}
function bodyStatus82(q){
 if(!q||q.life<=0)return '사망';
 const base=q.down59>0?'위급 · 구조 필요':q.inj59&&q.hazardInj98?(q.hazardInj98==='air'?'저산소 손상 · 치료 필요':'열·연기 손상 · 치료 필요'):q.inj59===1?'다리 부상 · 출혈':q.inj59===2?'상체 부상 · 출혈':q.inj59===3?'중상 · 출혈':'정상';
 if(q.blood99===undefined||q.blood99>=100&&q.breath99<=.62||q.blood99>=100&&!q.breath99)return base;return (q.bleed99===0?base.replace('출혈','지혈'):base)+' · 혈액 '+Math.round(q.blood99)+'%'+(q.breath99>.62?' · 숨가쁨':'');
}
function bloodState82(){return {seq:0,marks:[]}}
function trimBlood82(s,t){while(s.marks.length&&(s.marks.length>BLOOD_CAP82||t-s.marks[0][6]>BLOOD_TTL82))s.marks.shift()}
function bloodMark82(s,w,f,x,y,angle,kind,t,size){
 const r=w.rings[f];if(!r||!Number.isFinite(x+y+angle+t+size)||r.complex&&(x<.15||x>r.size-.15)||y<.15||y>12.85)return;
 x=r.complex?x:w.wrap(x,r.size);if(w.solid(f,x,y,false))return;
 const round=n=>Math.round(n*100)/100;
 s.marks.push([++s.seq,f,round(x),round(y),round(angle),kind,round(t),round(size)]);trimBlood82(s,t);
}
function bloodHit82(s,w,q,h,t){
 if(!q.inj59||q.life<=0)return;
 const r=w.rings[q.f],a=Math.atan2(q.y-h.y,w.delta(q.x,h.x,r.size)),size=q.down59?.95:.60;
 bloodMark82(s,w,q.f,q.x,q.y,a,2,t,size);
 q.trace82={f:q.f,x:q.x,y:q.y,t,side:1,kind:2};
}
function tickBlood82(s,w,team,t){
 trimBlood82(s,t);
 for(const q of team){
  if(!q.inj59||q.bleed99===0||safeRoom97(w.roomAt?.(q),4)||q.hazardInj98||q.life<=0||q.out||q.escaped||q.hidden||q.cab||q.lift||q.wake>0||q.respawn>0||(q.jumpZ||0)>.09){q.trace82=null;continue}
  const r=w.rings[q.f];if(!r)continue;
  let last=q.trace82;if(!last||last.f!==q.f){q.trace82={f:q.f,x:q.x,y:q.y,t,side:1,kind:-1};continue}
  const dx=w.delta(q.x,last.x,r.size),dy=q.y-last.y,d=Math.hypot(dx,dy),age=t-last.t,down=q.down59>0;
  if(age<(down?.38:q.inj59===2?.48:.65)*(q.run99?.7:q.low99?1.6:1))continue;
  const moving=d>(down?.25:.52),pool=down&&!q.carried59&&!moving&&age>1.4&&last.kind!==3;
  if(!moving&&!pool&&!(age>3.2&&last.kind!==0&&last.kind!==3))continue;
  const a=moving?Math.atan2(dy,dx):(q.a??q.heading??0),side=-last.side,kind=down?(q.carried59?0:3):moving&&side>0?1:0;
  const off=kind===1?.09*side:0,size=down?(q.carried59?.28:moving?Math.min(.85,.35+d*.27):.74):kind===1?.38:q.inj59===2?.25:.17;
  bloodMark82(s,w,q.f,q.x-Math.sin(a)*off,q.y+Math.cos(a)*off,a,kind,t,size);
  q.trace82={f:q.f,x:q.x,y:q.y,t,side,kind};
 }
}
function viewBlood82(s,w,p,t){
 if(!s||!p||!w.rings[p.f])return [];
 const r=w.rings[p.f];return s.marks.filter(a=>a[1]===p.f&&t-a[6]<=BLOOD_TTL82&&w.dist(p.x,p.y,a[2],a[3],r.size)<19).slice(-28);
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{BLOOD_TTL82,BLOOD_CAP82,injuryVision82,bodyStatus82,bloodState82,bloodMark82,bloodHit82,tickBlood82,viewBlood82});
const RESPAWN94=5;
function death94(q){
 if(q.deaths94>=2||q.respawn>0)return false;
 q.deaths94=Math.min(2,(q.deaths94||0)+1);q.life=0;q.respawn=q.deaths94===1?RESPAWN94:0;
 if(q.captor61)q.captor61.hold61=0;q.captor61=null;q.grip61=q.drag59=q.down59=q.impact61=q.stun=q.wake=0;
 q.hidden=false;q.cab=q.lift=q.seat=null;q.haul59=q.carried59=false;q.action59='';q.keys={};q.moving=0;q.mark60=null;q.audio60=[];resetHopV34(q);return true
}
function respawn94(q,dt,spawn){
 if(!(q.respawn>0))return false;
 q.respawn=Math.max(0,q.respawn-dt);if(q.respawn<1e-6){q.respawn=0;q.life=2;q.inj59=q.stain82=0;q.hazardInj98='';q.trace82=null;q.used59=false;resetBody99(q);q.immune=3;q.stam=STAMINA_MAX92;q.out=false;spawn(q)}
 return true
}
function public59(q){
 return {deaths94:q.deaths94||0,respawn:q.respawn||0,stain82:q.stain82||0,front61:q.front61||0,grip61:q.grip61||0,resist61:q.resist61||0,help61:q.help61||0,hold61:q.hold61||0,impact61:q.impact61||0,side61:q.side61||0,strike61:q.strike61||0,roar61:q.roar61||0,inj59:q.inj59||0,down59:q.down59||0,drag59:q.drag59||0,action59:q.action59||'',progress59:q.progress59||0,haul59:!!q.haul59,carried59:!!q.carried59,used59:!!q.used59};
}

if(typeof module==='object'&&module.exports)Object.assign(module.exports,{RESPAWN94,death94,respawn94,liftLanding591,wound59,speed59,medical59,public59,resetHopV34,hopStateV34,hopEventV34,stepHopV34,stopHopBoostV34,HOP_COST_V34,STAMINA_MAX92,sprint92});

// V60 cooperative stations. Only the first A storage shutter is reinforced.
function heavy60(r,a){return r.n==='A'&&a===r.rooms.find(t=>t.kind==='storage')&&!a.broken&&!a.released60}
function ready60(q){return q.life>0&&!q.down59&&!q.escaped&&!q.out&&!q.lift&&!q.hidden&&!q.cab&&!q.seat&&!q.wake&&!q.respawn&&!q.haul59&&!q.action59}
function station60(w,q){
 const r=w.rings[q.f];
 if(q.f===0){
  const a=r.rooms.find(t=>t.kind==='storage');
  if(a&&!a.open&&heavy60(r,a)&&Math.abs(q.x-a.doorX-.5)<1.55&&Math.abs(q.y-a.doorY-.5)<1.7)return 'door';
 }
 if(q.f===2&&w.roomAt(q)?.kind==='power')return 'power'+r.rooms.indexOf(w.roomAt(q));
 return '';
}
function work60(w,team,dt,state,held,done){
 const groups=new Map();
 for(const q of team){
  const key=ready60(q)&&held(q)&&station60(w,q);
  if(!key)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(q);
 }
 for(const key of Object.keys(state))if(!groups.has(key))delete state[key];
 for(const [key,list] of groups){
  const n=list.length;
  const progress=n<2?0:(state[key]?.progress||0)+dt*list.reduce((sum,q)=>sum+repairRate81(q),0)/n/(key==='door'?1.6:4);
  state[key]={n,progress};
  if(progress>=1){
   if(key==='door'){
    const r=w.rings[0],a=r.rooms.find(t=>t.kind==='storage');
    a.released60=a.open=true;r.grid[a.doorY][a.doorX]=0;
   }
   delete state[key];done(key,list);
  }
 }
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{heavy60,ready60,station60,work60});

// V78 match operations; deterministic, shared between local play and the authoritative room.
function rng78(seed){let n=(seed>>>0)||0xa341316c;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296}}
function shuffle78(a,random){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function loot78(w,random){
 // Only reuse proven, occupied storage locations. Preserve the vault's access dependency.
 const tasks=[],defense=[];
 for(const r of w.rings)for(const s of r.spots)if(s.item&&s.r?.kind!=='hall'){
  if(['key','crowbar','pistol','hammer','capsule','cure','stab'].includes(s.item))tasks.push(s);
  else if(['crossbow','tranq'].includes(s.item))defense.push(s);
 }
 for(const group of [tasks,defense]){
  const ids=shuffle78(group.map(s=>s.item),random);
  group.forEach((s,i)=>{s.item=ids[i];if(s.kind==='drawer'&&s.maxDrawers>1&&s.maxDrawers<=3)s.itemSlot=Math.floor(random()*s.maxDrawers)});
 }
 const exposed=shuffle78(w.rings.slice(1).map(r=>shuffle78(r.spots.filter(s=>s.plaza92&&s.kind==='drawer'&&!s.item),random)[0]).filter(Boolean),random);
 const moved=shuffle78(tasks.filter(s=>s.r?.kind!=='hall'),random);
 exposed.forEach((s,i)=>{const old=moved[i];if(old){s.item=old.item;old.item=null;s.itemSlot=Math.floor(random()*3)}});
}
function station78(w,f,kind,random,override=null,avoid=[]){
 const r=w.rings[f],preferred=override||(kind==='power'?['power','server','comms','control']:kind==='cool'?['cooling','cold','workshop','lab']:kind==='fire'?['workshop','power','storage','lab']:kind==='air'?['decon','cooling','lab','cold']:kind==='lock'?['office','lab','locker','storage']:['control','comms','server','office']);
 const rooms=shuffle78(r.rooms.filter(a=>a.kind!=='hall'&&preferred.includes(a.kind)),random);
 const reach=new Set(),queue=[];
 const pass=(x,y)=>[0,4].includes(r.grid[y]?.[x])&&(r.grid[y][x]===4||!w.solid(f,x+.5,y+.5,false));
 const add=(x,y)=>{if(!r.complex)x=(x+r.size)%r.size;const k=y*r.size+x;if(x>=0&&x<r.size&&y>=0&&y<r.grid.length&&!reach.has(k)&&pass(x,y)){reach.add(k);queue.push([x,y])}};
 for(const x of r.lifts)add(Math.floor(x),6);
 for(let i=0;i<queue.length;i++){const [x,y]=queue[i];add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1)}
 const clear=x=>avoid.every(q=>q.f!==f||w.dist(x,6.5,q.x,q.y,r.size)>3.6)&&reach.has(6*r.size+Math.floor(x))&&r.grid[6]?.[Math.floor(x)]===0&&!r.lifts.some(l=>w.dist(x,6.5,l,6.5,r.size)<2)&&[-.24,.24].every(dx=>[-.24,.24].every(dy=>!w.solid(f,x+dx,6.5+dy,false)));
 for(const a of rooms)for(const off of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){const x=a.doorX+.5+off;if(x>1&&x<r.size-1&&clear(x))return {x,y:6.5,room:a.kind}}
 for(let x=5.5;x<r.size-1;x++)if(clear(x))return {x,y:6.5,room:'corridor'};
 return null;
}
const OPS_NAMES98={power:'분전망 정전',fire:'전기 화재',air:'산소 누출',lock:'긴급 격벽 폐쇄',cool:'냉각계통 이상',scan:'보안 센서 과부하'};
function createOps78(w,seed=Math.floor(Math.random()*4294967296),story=false,offset=0){
 const random=rng78(seed);if(!story)loot78(w,random);
 const floors=shuffle78([0,1,2,3],random),kinds=shuffle78(['power','fire','air','lock'],random).concat(shuffle78(['cool','scan'],random)),plan=[];
 let warning=offset+(story?20:30)+Math.floor(random()*9);
 for(let i=0;i<kinds.length;i++){
  const f=floors[i%4],kind=kinds[i],site=station78(w,f,kind,random),start=warning+14;
  if(site)plan.push({id:i+1,f,kind,...site,warning,start,end:start+({power:36,fire:42,air:42,lock:38,cool:43,scan:43}[kind]),...(kind==='power'?{lift:Math.floor(random()*2)}:{})});
  warning+=86+Math.floor(random()*9);
 }
 return {plan,i:0,current:null,progress:0,workers:0,repaired:0,missed:0,rewardUntil:0,started:false,pulse:-1};
}
function activeOps78(e,t,f,kind){return !!(e&&e.kind===kind&&e.f===f&&t>=e.start&&t<e.end)}
function scanOps78(e,t,f){return activeOps78(e,t,f,'scan')&&(t-e.start)%12<3}
function nearOps78(e,w,q){return !!(e&&q&&q.f===e.f&&w.dist(q.x,q.y,e.x,e.y,w.rings[e.f].size)<1.35&&w.clearLine(e.f,q.x,q.y,e.x,e.y))}
function readyOps78(q){return ready60(q)&&!(q.stun>0)&&!(q.grip61>0)&&!(q.jumpZ>.12)&&!q.carried59}
function remoteOps98(e,w,q){return !!(e&&(e.kind==='power'||e.kind==='lock')&&q?.f===0&&w.roomAt?.(q)?.kind==='control')}
function opsWorkRate98(e,w,q){return nearOps78(e,w,q)?repairRate81(q):remoteOps98(e,w,q)?repairRate81(q)*.55:0}
function completeOps98(s,team,t,notify=()=>{}){
 if(!s?.current||t<s.current.start||t>=s.current.end)return false;
 const e=s.current;s.repaired++;s.i++;s.current=null;s.progress=s.workers=0;s.rewardUntil=t+20;
 for(const q of team)if(q.life>0&&!q.escaped&&Number.isFinite(q.stam))q.stam=Math.min(STAMINA_MAX92,q.stam+20);
 notify('repaired',e,team);return true
}
function liftDisabled98(e,t,f,to,ix,g=null){if(e?.kind==='power'&&t>=e.start&&t<e.end&&(e.f===f||e.f===to))return e.lift===ix;return ix===1&&(powerLow100(g,f)||powerLow100(g,to))}
function availableLift98(w,q,to,e,t,g=null){
 const r=w.rings[q.f];return r.lifts.map((x,i)=>({x,i,d:w.dist(q.x,q.y,x,6.5,r.size)})).filter(l=>!liftDisabled98(e,t,q.f,to,l.i,g)).sort((a,b)=>a.d-b.d)[0]
}
function syncDisaster98(w,e,t,actors=[]){
 let changed=false;const active=e?.kind==='lock'&&t>=e.start&&t<e.end;
 for(let f=0;f<w.rings.length;f++){
  const r=w.rings[f],id=active&&f===e.f?e.id:0;
  if((r.disaster98||0)===id)continue;
  if(r.disaster98)for(const a of r.rooms)if(a.lock98){a.lock98=false;if(!a.broken&&!a.sealed79){a.open=!!a.wasOpen98;r.grid[a.doorY][a.doorX]=a.open?0:4}delete a.wasOpen98;changed=true}
  r.disaster98=id;
  if(!id)continue;
  const candidates=r.rooms.filter(a=>!a.safe&&!a.security100&&!a.broken&&!a.sealed79&&!a.access79&&!heavy60(r,a)&&['office','locker','lab','workshop','storage'].includes(a.kind)&&!actors.some(q=>q&&q.life!==0&&!q.escaped&&q.f===f&&(w.roomAt(q)===a||w.dist(q.x,q.y,a.doorX+.5,a.doorY+.5,r.size)<1.4))).sort((a,b)=>Math.abs(a.doorX+.5-e.x)-Math.abs(b.doorX+.5-e.x)).slice(0,3);
  e.locked=[];
  for(const a of candidates){a.wasOpen98=a.open;a.lock98=true;a.open=false;r.grid[a.doorY][a.doorX]=4;e.locked.push(r.rooms.indexOf(a));changed=true}
 }
 return changed
}
function hazardAt98(e,t,w,q){
 if(!q||!e||q.f!==e.f||q.life<=0||q.escaped||q.lift||q.wake||q.respawn||safeRoom97(w.roomAt?.(q),4)||t<e.start||t>=e.end)return 0;
 return e.kind==='air'?1:e.kind==='fire'?Math.max(0,Math.min(1,(9-w.dist(q.x,q.y,e.x,e.y,w.rings[q.f].size))/3)):0
}
function exposureTick98(w,e,t,team,dt,notify=()=>{},skip=()=>false){
 dt=Math.max(0,Math.min(.15,dt));
 for(const q of team){
  if(!q)continue;const h=skip(q)?0:hazardAt98(e,t,w,q);
  if(!h){q.hazard98=Math.max(0,(q.hazard98||0)-dt*.32);continue}
  if(q.exposureEvent98!==e.id){q.exposureEvent98=e.id;q.hazard98=0;q.exposureHurt98=false}
  q.hazard98=Math.min(1,(q.hazard98||0)+dt*h/(e.kind==='fire'?9:16));
  if(Number.isFinite(q.stam))q.stam=Math.max(0,q.stam-dt*h*(e.kind==='fire'?24:22));
  if(q.hazard98>=1&&!q.exposureHurt98){q.exposureHurt98=true;if(q.life>1){q.life=1;q.inj59=2;q.hazardInj98=e.kind;notify(q,e)}}
 }
}
function tickOps78(s,w,team,t,dt,held,notify=()=>{}){
 if(!s)return;
 if(!s.current){const e=s.plan[s.i];if(!e||t<e.warning)return;s.current=e;s.progress=s.workers=0;s.started=false;s.pulse=-1;notify('warning',e,team)}
 const e=s.current;
 if(t>=e.end){s.missed++;s.i++;s.current=null;s.progress=s.workers=0;notify('missed',e,team);return}
 if(t<e.start)return;
 if(!s.started){s.started=true;notify('active',e,team)}
 if(e.kind==='scan'&&scanOps78(e,t,e.f)){
  const p=Math.floor((t-e.start)/12);
  if(p!==s.pulse){s.pulse=p;notify('scan',e,team)}
 }
 let n=0,bonus=0;
 for(const q of team)if(held(q)&&readyOps78(q)){const v=opsWorkRate98(e,w,q);if(v>0){n++;bonus+=v-1}}
 s.workers=n;s.progress=Math.max(0,s.progress+Math.min(.15,Math.max(0,dt))*(n?Math.min(2.4,1+(n-1)*.85+bonus)/5:-.28));
 if(s.progress>=1)completeOps98(s,team,t,notify);
}
function viewOps78(s){return s?{e:s.current,progress:Math.min(100,Math.round(s.progress*100)),workers:s.workers,repaired:s.repaired,missed:s.missed,rewardUntil:s.rewardUntil,next:s.plan[s.i]?.warning??0}:null}
function staminaOps78(e,t,f,run,dt,q){const loss=Math.max(0,75-(q?.blood99??100))/75;return (run?-(activeOps78(e,t,f,'cool')?21:16)*(hasJob81(q,SCOUT81)?.75:1)*(1+loss*.65):(activeOps78(e,t,f,'cool')?10:18)*(1-loss*.55))*dt}
function speedOps78(e,t,f){return activeOps78(e,t,f,'cool')?.84:1}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{OPS_NAMES98,rng78,loot78,createOps78,station78,activeOps78,scanOps78,nearOps78,readyOps78,tickOps78,viewOps78,staminaOps78,speedOps78,remoteOps98,opsWorkRate98,completeOps98,liftDisabled98,availableLift98,syncDisaster98,hazardAt98,exposureTick98});

// V79: real two-key interlock chain; clearance is permanent and shared by the survivor team.
const ACCESS_KEYS79=['maint79','research79'],ACCESS_NAMES79=['정비실 열쇠','연구동 암호키'],MATS79=['capsule','cure','stab','catalyst79'];
function materials79(base,state){return state?MATS79:base}
function accessKey79(id){return ACCESS_KEYS79.indexOf(id)}
function setupAccess79(w,seed=Math.floor(Math.random()*4294967296)){
 const rand=rng78(seed),pick=(f,ids)=>{
  const r=w.rings[f],pool=ids.flatMap(i=>r.spots.filter(s=>s.r===r.rooms[i]&&s.kind==='drawer'&&!s.item&&(s.maxDrawers||3)>=1).map(s=>({f,i,s})));
  return pool[Math.floor(rand()*pool.length)];
 };
 const a=pick(0,[2,13,16]),b=pick(2,[13,17,23]),c=pick(1,[2,15,20]);
 if(!a||!b||!c)return null;
 for(const [q,id] of [[a,ACCESS_KEYS79[0]],[b,ACCESS_KEYS79[1]],[c,'catalyst79']]){
  q.s.item=id;q.s.itemSlot=Math.floor(rand()*Math.max(1,Math.min(3,q.s.maxDrawers||1)));
 }
 const state={keys:[false,false],opened:[false,false],gates:[{f:b.f,i:b.i},{f:c.f,i:c.i}],clue:{f:a.f,i:a.i}};
 syncAccess79(w,state);
 for(const g of state.gates){const r=w.rings[g.f],room=r.rooms[g.i];room.open=false;room.anim=0;r.grid[room.doorY][room.doorX]=3}
 return state;
}
function syncAccess79(w,state){if(!state)return;state.gates.forEach((g,i)=>{const a=w.rings[g.f]?.rooms[g.i];if(a){a.access79=i+1;a.sealed79=!state.opened[i]}})}
function takeAccess79(state,spot){
 const i=accessKey79(spot?.item);if(!state||i<0)return -1;
 state.keys[i]=true;spot.item=null;spot.searched=true;return i;
}
function openAccess79(state,ring,room){
 const i=(room?.access79||0)-1;if(!state||i<0||!state.keys[i]||!puzzlePass83(state,i))return false;
 state.opened[i]=true;room.sealed79=false;room.open=true;ring.grid[room.doorY][room.doorX]=0;return true;
}
function accessGoal79(w,state,team,bot){
 if(!state)return null;
 for(const [i,g] of state.gates.entries())if(state.keys[i]&&puzzlePass83(state,i)&&!state.opened[i]&&!team.some(q=>q!==bot&&ready60(q)&&!q.help59&&q.goal?.type==='security79'&&q.goal.i===i)){
  const a=w.rings[g.f].rooms[g.i];return {type:'security79',i,f:g.f,x:a.doorX+.5,y:6.5,room:a}
 }
 return null;
}
// Verified slit centers are 0.73975, 0.77525, 0.81025, 0.84525 world units.
function cabPeek79(c,a,pitch){if(c?.phase!=='inside'||!c.spot||!Number.isFinite(c.face))return null;const face=c.face,delta=((a-face+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return {x:c.spot.x,y:c.spot.y+Math.sin(face)*.075,height:.77525,yaw:face+Math.max(-.48,Math.min(.48,delta)),pitch:Math.max(-.075,Math.min(.075,pitch||0))}}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{ACCESS_KEYS79,ACCESS_NAMES79,MATS79,materials79,accessKey79,setupAccess79,syncAccess79,takeAccess79,openAccess79,accessGoal79,cabPeek79});

// V83 facility interlocks; hidden solutions stay in the room simulation.
const PUZZLE_NAMES83=['전력 위상 회로','격리 통신 인증','백신 압력 교정'],PUZZLE_KEYS83=['A','B','C','D'],RELAY_MASK83=[3,6,12,8];
function createPuzzles83(w,access,seed=Math.floor(Math.random()*4294967296)){
 if(!access)return null;
 const random=rng78(seed),used=[],site=(f,kind)=>{
  for(let i=0;i<30;i++){const p=station78(w,f,kind,random);if(p&&used.every(q=>q.f!==f||w.dist(q.x,q.y,p.x,p.y,w.rings[f].size)>3)){const q={...p,f};used.push(q);return q}}
  return null;
 },n=max=>Math.floor(random()*max),out=[];
 for(let i=0;i<3;i++){
  const console=site([2,1,1][i],['power','scan','cool'][i]),log=site([0,3,2][i],['scan','power','scan'][i]);
  if(!console||!log)return null;
  let answer,value,clue;
  if(i===0){
   answer=n(16);value=answer^(1+n(15));const b=PUZZLE_KEYS83.map((_,j)=>(answer>>j)&1);
   clue='A '+(b[0]?'통전':'차단')+' / '+[1,2,3].map(j=>PUZZLE_KEYS83[j]+'는 '+PUZZLE_KEYS83[j-1]+'와 '+(b[j]===b[j-1]?'같음':'반대')).join(' / ');
  }else if(i===1){
   const a=shuffle78([0,1,2,3],random);answer=a.concat([a[(a[0]+1)%4],a[(a[3]+2)%4]]);value=[];
   const k=j=>PUZZLE_KEYS83[a[j]];
   clue='첫 네 신호는 중복 없음. '+k(0)+'는 '+k(2)+'보다 앞 / '+k(1)+' 바로 뒤는 '+k(2)+' / '+k(3)+'는 '+k(1)+'보다 뒤. 5번째 = (첫 문자의 번호+1)%4 위치 신호, 6번째 = (넷째 문자의 번호+2)%4 위치 신호. A=0,B=1,C=2,D=3, 위치는 0부터.';
  }else{
   answer=Array.from({length:4},()=>n(5));value=answer.map(v=>(v+1+n(4))%5);
   // Three sums and a diagonal anchor give exactly one integer solution.
   clue='A+B='+ (answer[0]+answer[1])+' / B+C='+(answer[1]+answer[2])+' / C+D='+(answer[2]+answer[3])+' / A−B='+(answer[0]-answer[1])+' (각 0~4)';
  }
  out.push({i,console,log,answer,value,clue,seen:false,done:false,lock:0,fail:0});
 }
 access.passes83=[false,false,false];return out;
}
function puzzlePass83(access,i){return !access?.passes83||!!access.passes83[i]}
function nearPuzzle83(w,q,site){return !!(q&&site&&q.f===site.f&&w.dist(q.x,q.y,site.x,site.y,w.rings[q.f].size)<1.75&&w.clearLine(q.f,q.x,q.y,site.x,site.y))}
function puzzleAt83(w,list,q){if(!list)return null;for(const e of list)if(!e.done){if(!e.seen&&nearPuzzle83(w,q,e.log))return {e,log:true};if(nearPuzzle83(w,q,e.console))return {e,log:false}}return null}
function equalPuzzle83(e){return e.i===0?e.value===e.answer:e.value.length===e.answer.length&&e.value.every((n,i)=>n===e.answer[i])}
function finishPuzzle83(e,access){e.done=true;e.lock=0;access.passes83[e.i]=true}
function actPuzzle83(list,access,w,q,t,cmd,index){
 if(!readyOps78(q)||!Number.isInteger(index)||!list?.[index]||q.role==='hunter')return '';
 const e=list[index];if(e.done)return '';
 if(cmd==='read'){
  if(!nearPuzzle83(w,q,e.log))return '';
  if(e.seen)return 'known';e.seen=true;return 'read';
 }
 if(!nearPuzzle83(w,q,e.console))return '';
 if(!e.seen)return 'need';if(t<e.lock)return 'locked';
 if(cmd==='reset'){if(e.i===1)e.value=[];return 'change'}
 if(cmd==='submit'){
  if(e.i===1&&e.value.length!==6)return 'incomplete';
  if(equalPuzzle83(e)){finishPuzzle83(e,access);return 'done'}
  e.fail++;e.lock=t+(hasJob81(q,ENGINEER81)?7:12);if(e.i===1)e.value=[];return 'fail';
 }
 const j=['0','1','2','3'].indexOf(cmd);
 if(j<0)return '';
 if(e.i===0)e.value^=RELAY_MASK83[j];else if(e.i===1){if(e.value.length<6)e.value.push(j)}else e.value[j]=(e.value[j]+1)%5;
 return 'change';
}
function viewPuzzles83(list,q){
 if(!list||q?.role==='hunter')return null;
 return list.map(({i,console,log,value,clue,seen,done,lock,fail,answer})=>({i,console,log,value:Array.isArray(value)?value.slice():value,clue:seen?clue:null,seen,done,lock,fail,hint:seen&&hasJob81(q,ENGINEER81)?(i===0?'A 목표: '+((answer&1)?'ON':'OFF'):i===1?'첫 신호: '+PUZZLE_KEYS83[answer[0]]:'A 목표: '+answer[0]):null}));
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{PUZZLE_NAMES83,PUZZLE_KEYS83,RELAY_MASK83,createPuzzles83,puzzlePass83,nearPuzzle83,puzzleAt83,equalPuzzle83,finishPuzzle83,actPuzzle83,viewPuzzles83});

// V84 independent victory routes, identical local and authoritative simulation.
const ROUTE_NAMES84={evac:'비상 구조',seal:'감염체 봉쇄',sacrifice:'격리 엔딩',evolution:'공생 엔딩',origin:'기원 엔딩'};
const ROUTE_STEPS84={
 evac:[[0,'통신 중계 복원',14,['comms','control']],[2,'비상 동력 연결',16,['power','workshop']],[3,'구조선 유도 신호',18,['comms','logistics']]],
 seal:[[1,'격리용 검체 분석',12,['lab','specimen']],[2,'봉쇄 회로 충전',16,['power','cooling']],[2,'격리장 가동',5,['containment'],6]],
 sacrifice:[[3,'외부 기록 송신',13,['comms']],[2,'독립 격리 전력',14,['power']],[2,'격리 프로토콜 확정',5,['containment'],6]],
 evolution:[[1,'공생 파형 분석',12,['lab','specimen']],[1,'생체 신호 동조',15,['server']],[2,'숙주 공생 연결',5,['containment'],4]],
 origin:[[0,'자기 교정 혈청 검증',11,['medbay','control']],[1,'이중 숙주 교정',14,['lab','surgery']]]
};
function createRoutes84(w,story=false,puzzles=null,seed=Math.floor(Math.random()*4294967296)){
 const random=rng78(seed),used=(puzzles||[]).flatMap(e=>[e.console,e.log]),routes=[];
 for(const id of story?['sacrifice','evolution','origin']:['evac','seal']){
  const nodes=[];
  for(const [f,name,seconds,rooms,range] of ROUTE_STEPS84[id]){
   const site=station78(w,f,'scan',random,rooms,used);if(!site)return null;
   const node={...site,f,name,seconds,range:range||0};nodes.push(node);used.push(node);
  }
  routes.push({id,nodes,step:0,work:0,workers:0,done:false,announced:false,block:''});
 }
 return routes;
}
function routeDone84(routes,id){return !!routes?.find(e=>e.id===id)?.done}
function routeNode84(e){return e&&!e.done?e.nodes[e.step]:null}
function routeBlock84(e,w,access,story,h){
 const n=routeNode84(e);if(!n)return '';
 if(e.id==='evac'&&e.step>=1&&!puzzlePass83(access,0))return '전력 위상 회로 인증 필요';
 if(e.id==='seal'&&e.step>=1&&!puzzlePass83(access,1))return '격리 통신 인증 필요';
 if(e.id==='origin'&&!['O1','O2','O3','O4'].every(id=>story?.records?.includes(id)))return '원본 기록 4개 필요';
 if(n.range&&(!h||h.f!==n.f||h.lift||w.dist(h.x,h.y,n.x,n.y,w.rings[n.f].size)>n.range||!w.clearLine(n.f,h.x,h.y,n.x,n.y)))return '감염체를 '+n.range+'m 이내로 유인';
 return '';
}
function tickRoutes84(routes,w,team,h,access,story,dt,held,notify=()=>{}){
 if(!routes)return;
 dt=Math.max(0,Math.min(.15,dt));
 for(const e of routes){
  const n=routeNode84(e);if(!n)continue;
  e.block=routeBlock84(e,w,access,story,h);
  const list=e.block?[]:team.filter(q=>q.role!=='hunter'&&readyOps78(q)&&held(q,e)&&nearPuzzle83(w,q,n));
  e.workers=list.length;
  if(list.length){
   if(!e.announced){e.announced=true;notify('start',e,n,list)}
   const rate=Math.min(2.5,1+(list.length-1)*.55+list.reduce((s,q)=>s+repairRate81(q)-1,0));
   e.work+=dt*rate/n.seconds;
  }else e.work=Math.max(0,e.work-dt*.12);
  if(e.work>=1){e.step++;e.work=0;e.workers=0;e.announced=false;e.done=e.step===e.nodes.length;notify(e.done?'done':'step',e,n,list);}
 }
}
function viewRoutes84(routes,hunter=false){
 return routes?routes.map(e=>({id:e.id,step:e.step,total:e.nodes.length,done:e.done,progress:Math.min(100,Math.floor(e.work*100)),workers:e.workers,node:hunter?null:routeNode84(e),block:hunter?'':e.block})):null;
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{ROUTE_NAMES84,ROUTE_STEPS84,createRoutes84,routeDone84,routeNode84,routeBlock84,tickRoutes84,viewRoutes84});


// V97: permanent medical/control protection and deterministic door breach.
const DOOR_BREAK97=2;
function safeRoom97(a,stage){return !!a&&(a.kind==='medbay'||a.kind==='control'||stage<4&&(a.safe||a.kind==='hall'))}
function safeAt97(r,x,y,stage){x=((x%r.size)+r.size)%r.size;return r.rooms.some(a=>safeRoom97(a,stage)&&x>=a.x0&&x<a.x1&&y>=a.y0&&y<a.y1+1)}
function breakableDoor97(a,stage){return !!a&&stage>=1&&!a.open&&!a.broken&&!a.sealed79&&a.kind!=='hall'&&!safeRoom97(a,stage)}
function breachCancel97(h){const a=h?.breach97?.door;if(a&&!a.broken)a.breach97=0;if(h)h.breach97=null}
function tickDoorBreach97(w,h,stage,dt,notify=()=>{},enabled=true){
 if(!h||!enabled||h.life===0||h.stun>0||h.hold61>0||h.lift||h.plazaMotion91||h.seat||h.hidden){breachCancel97(h);return null}
 const r=w.rings[h.f];if(!r){breachCancel97(h);return null}
 const near=a=>Math.hypot(w.delta(h.x,a.doorX+.5,r.size),h.y-a.doorY-.5);
 let b=h.breach97;
 if(b&&(b.f!==h.f||!r.rooms.includes(b.door)||!breakableDoor97(b.door,stage)||near(b.door)>1.08)){breachCancel97(h);b=null}
 if(!b){
  let a=null,d=1.03;
  for(const q of r.rooms)if(breakableDoor97(q,stage)){const n=near(q);if(n<d){a=q;d=n}}
  if(!a)return null;
  a.breach97=0;a.breachDir97=h.y<a.doorY+.5?1:-1;b=h.breach97={door:a,f:h.f};notify('start',a,h.f)
 }
 const a=b.door,old=a.breach97||0,t=Math.min(DOOR_BREAK97,old+Math.max(0,dt));
 a.breach97=t;
 if(old===0||Math.floor(old/.6+1e-6)!==Math.floor(t/.6+1e-6)){h.strike61=Math.max(h.strike61||0,.4);if(old>0&&t<DOOR_BREAK97)notify('hit',a,h.f)}
 if(t>=DOOR_BREAK97-1e-8){a.breach97=DOOR_BREAK97;a.open=a.broken=true;r.grid[a.doorY][a.doorX]=0;h.breach97=null;h.nav80=null;notify('done',a,h.f);return null}
 return a
}
function doorPose97(a,rot){
 const t=a.broken?DOOR_BREAK97:Math.max(0,Math.min(DOOR_BREAK97,a.breachView97??a.breach97??0)),u=Math.max(0,Math.min(1,(t-1.32)/.68)),fall=u*u*(3-2*u),dir=a.breachDir97===-1?-1:1;
 const shake=Math.sin(t*43)*.022*(1-fall)*Math.min(1,t*6);
 return {x:shake*Math.cos(rot),z:dir*(Math.abs(shake)*.36+.13*fall),y:.055*fall,pitch:dir*(Math.cos(rot)<0?-1:1)*(fall*1.52+Math.sin(t*37)*.018*(1-fall))}
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{DOOR_BREAK97,safeRoom97,safeAt97,breakableDoor97,breachCancel97,tickDoorBreach97,doorPose97});

function resetBody99(q){Object.assign(q,{blood99:100,bleed99:0,breath99:0,heat99:.14,rest99:0,breathAt99:0,move99:false,run99:false,low99:false})}
function treatBody99(q,kind){q.blood99=Math.min(100,Math.max(q.blood99??100,kind==='revive'?45:65)+(kind==='revive'?0:20));q.bleed99=kind==='revive'?.18:0;q.rest99=0;q.hazardInj98='';q.trace82=null}
function viewBody99(q){return [Math.round(q.blood99??100),Math.round((q.bleed99||0)*100),Math.round((q.breath99||0)*100),Math.round((q.heat99??.14)*100),Math.round((q.rest99||0)*10)]}
function bodyFrom99(v){return {blood99:v?.[0]??100,bleed99:(v?.[1]||0)/100,breath99:(v?.[2]||0)/100,heat99:(v?.[3]??14)/100,rest99:(v?.[4]||0)/10}}
function stepNoise99(q,run,low){return footGain81(q)*(low?.24:run?1.12:1)*(q.inj59===1?1.32:1)*(1+.25*(q.breath99||0))}
function bodyTick99(w,team,dt,t,notify=()=>{},concealed=()=>false){
 dt=Math.min(.15,Math.max(0,dt));
 for(const q of team){
  if(q.life<=0||q.out||q.escaped||q.wake>0||q.respawn>0)continue;
  q.blood99??=100;q.bleed99??=0;q.breath99??=0;q.heat99??=.14;
  const room=w.roomAt?.(q),safe=safeRoom97(room,4),quiet=concealed(q)||q.hidden||q.lift||q.cab||q.seat,walk=!quiet&&!!q.move99,run=walk&&q.run99,low=q.low99;
  const exert=run?1:walk?low?.15:.4:0;
  const stress=Math.min(1,exert*.82+Math.max(0,65-q.blood99)/90+(q.hazard98||0)*.28);
  q.breath99+=(stress-q.breath99)*Math.min(1,dt*(stress>q.breath99?1.3:.48));
  const heat=Math.min(1,.14+exert*.75+q.breath99*.22+(q.hazard98||0)*.2);
  q.heat99+=(heat-q.heat99)*Math.min(1,dt*(heat>q.heat99?.38:.16));
  if(safe&&!walk&&!q.down59){q.rest99=Math.min(12,(q.rest99||0)+dt);if(q.rest99>=3&&q.bleed99>0){q.bleed99=0;q.trace82=null;notify(q,'bandage')}if(room.kind==='medbay'&&q.rest99>=8&&q.inj59){q.inj59=0;q.hazardInj98='';q.life=2;q.trace82=null;notify(q,'restore')}if(!q.bleed99)q.blood99=Math.min(100,q.blood99+dt*(room.kind==='medbay'?3.2:.65))}
  else q.rest99=0;
  if(!safe&&!q.down59&&q.bleed99>0){q.blood99=Math.max(0,q.blood99-dt*q.bleed99*(run?1.8:walk?low?.62:1.15:.72));if(q.blood99<=25){q.life=1;q.inj59=3;q.down59=20;q.drag59=q.grip61=0;q.action59='';q.seat=null;resetHopV34(q);notify(q,'collapse')}}
  if(!safe&&!quiet&&!q.down59&&q.breath99>.60&&t>=(q.breathAt99||0)){q.breathAt99=t+(run?1.4:2.4);notify(q,q.hazard98>.6?'cough':'breath')}
 }
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{resetBody99,treatBody99,viewBody99,bodyFrom99,stepNoise99,bodyTick99});

const EVO_NAMES100=['','추적형','돌격형','교란형'];
function createFacility100(w,puzzles=[],routes=[]){
 const avoid=[...(puzzles||[]).flatMap(e=>[e.log,e.console]),...(routes||[]).flatMap(e=>e.nodes||[])].filter(q=>q&&Number.isFinite(q.x+q.y));
 return {floor:w.rings.map((r,f)=>{const q=station78(w,f,'power',rng78(100+f),null,avoid)||station78(w,f,'power',rng78(100+f));return {x:q?.x??r.lifts[0],y:q?.y??6.5,p:85,sec:0,ready:0,work:0,fault:0,locked:[],on:false}}),alarm:null};
}
function powerLow100(s,f){return !!s?.floor?.[f]&&s.floor[f].p<25}
function control100(w,q){return !!q&&q.f===0&&w.roomAt?.(q)?.kind==='control'}
function nearGrid100(s,w,q){const g=s?.floor?.[q.f];return !!g&&w.dist(q.x,q.y,g.x,g.y,w.rings[q.f].size)<1.65&&w.clearLine(q.f,q.x,q.y,g.x,g.y)}
function gridTarget100(s,w,q){return control100(w,q)?Math.max(0,Math.min(3,q.gridFloor100|0)):nearGrid100(s,w,q)?q.f:-1}
function viewFacility100(s,hunter=false){return s?{floor:s.floor.map(g=>({x:g.x,y:g.y,p:Math.floor(g.p),sec:g.sec,ready:g.ready,work:Math.floor(g.work*100),fault:g.fault})),alarm:hunter?null:s.alarm}:null}
function gridAct100(s,w,q,t,cmd,notify=()=>{}){
 if(!s||!readyOps78(q))return '시설 단말 이용 불가';
 if(cmd==='select'){if(!control100(w,q))return '관제실에서 9 · 원격 층 선택';q.gridFloor100=((q.gridFloor100|0)+1)%4;return '원격 제어 · '+(q.gridFloor100+1)+'F'}
 const f=gridTarget100(s,w,q),g=s.floor[f];if(!g)return '전력 단말 또는 관제실에 접근하세요.';
 if(cmd!=='lock')return '';
 if(g.sec>t){g.sec=0;notify(q,'release',f);return '보안 봉쇄 해제'}
 if(g.ready>t)return '보안 재충전 · '+Math.ceil(g.ready-t)+'초';
 if(g.p<40||g.fault>t)return '전력 부족 · 7 길게 복구';
 g.p-=12;g.sec=t+16;g.ready=t+30;notify(q,'lock',f);return (f+1)+'F · 16초 보안 봉쇄'
}
function syncSecurity100(w,s,t,actors,enabled=true){
 let changed=false;
 for(let f=0;f<w.rings.length;f++){const r=w.rings[f],g=s.floor[f],on=enabled&&g.sec>t&&g.p>=25&&g.fault<=t;
  if(on===g.on)continue;g.on=on;
  if(!on){g.sec=0;for(const i of g.locked){const a=r.rooms[i];a.security100=false;if(!a.broken&&!a.lock98&&!a.sealed79){a.open=!!a.secWas100;r.grid[a.doorY][a.doorX]=a.open?0:4}delete a.secWas100;changed=true}g.locked=[];continue}
  const candidates=r.rooms.filter(a=>!a.safe&&!safeRoom97(a,4)&&!a.broken&&!a.sealed79&&!a.access79&&!a.lock98&&!heavy60(r,a)&&['office','locker','lab','workshop','storage'].includes(a.kind)&&!actors.some(q=>q&&q.life!==0&&!q.out&&!q.escaped&&q.f===f&&(w.roomAt?.(q)===a||w.dist(q.x,q.y,a.doorX+.5,a.doorY+.5,r.size)<1.5))).sort((a,b)=>Math.abs(w.delta(a.doorX+.5,g.x,r.size))-Math.abs(w.delta(b.doorX+.5,g.x,r.size))).slice(0,3);
  for(const a of candidates){a.secWas100=a.open;a.security100=true;a.open=false;r.grid[a.doorY][a.doorX]=4;g.locked.push(r.rooms.indexOf(a));changed=true}
 }
 return changed
}
function facilityTick100(s,w,team,h,t,dt,e,held,notify=()=>{},enabled=true,concealed=()=>false){
 if(!s)return false;dt=Math.max(0,Math.min(.15,dt));
 if(s.alarm&&s.alarm.until<=t)s.alarm=null;
 if(!enabled){s.alarm=null;return syncSecurity100(w,s,t,[...team,h],false)}
 const rates=[0,0,0,0];
 for(const q of team)if(!concealed(q)&&readyOps78(q)&&held(q)){const f=gridTarget100(s,w,q);if(f>=0)rates[f]+=repairRate81(q)*(control100(w,q)?.65:1)}
 for(let f=0;f<s.floor.length;f++){
  const g=s.floor[f],old=g.p,active=g.sec>t&&g.fault<=t&&g.p>=25;
  g.p=Math.max(0,g.p-dt*(.075+(active?1.15:0)+(activeOps78(e,t,f,'power')?1.8:0)+(g.fault>t?.72:0)));
  if(rates[f]&&(g.p<99||g.fault>t)){g.work=Math.min(1,g.work+dt*Math.min(2.4,rates[f])/4);if(g.work>=1){g.work=0;g.p=Math.min(100,g.p+45);g.fault=0;notify(null,'restore',f)}}
  else g.work=Math.max(0,g.work-dt*.35);
  if(g.p<25||g.fault>t)g.sec=0;
  if(old>=25&&g.p<25)notify(null,'low',f);
  if(g.sec>t&&t>=(g.scanAt||0)){g.scanAt=t+1.2;if(h&&h.f===f&&h.life!==0&&!h.lift&&!h.hidden&&!h.plazaMotion91&&!safeRoom97(w.roomAt?.(h),4)&&w.dist(h.x,h.y,g.x,g.y,w.rings[f].size)<14&&w.clearLine(f,g.x,g.y,h.x,h.y)){const x=Math.min(w.rings[f].size-.5,Math.floor(h.x/3)*3+1.5),y=Math.max(.5,Math.min(12.5,Math.floor(h.y/3)*3+1.5));if(!s.alarm||s.alarm.f!==f)notify(null,'detect',f);s.alarm={f,x,y,until:t+3.2}}}
 }
 return syncSecurity100(w,s,t,[...team,h])
}
function chooseEvo100(h,stage,n){if(!h||stage<1||h.evo100||!Number.isInteger(n)||n<1||n>3)return false;h.evo100=n;return true}
function evoSense100(h,t){return h?.evo100===1?(h.evoPulse100>t?1.65:1.24):1}
function evoSpeed100(h,t){return h?.evo100===2?(h.evoRush100>t?1.62:1.09):1}
function useEvo100(s,w,h,stage,t,notify=()=>{}){
 if(!h||stage<1||!h.evo100)return 'S2부터 진화 분기 선택';
 if(h.life===0||h.stun>0||h.lift||h.hidden||h.hold61>0||h.plazaMotion91)return '능력 사용 불가';
 if(h.evoCd100>t)return '분기 능력 · '+Math.ceil(h.evoCd100-t)+'초';
 if(h.evo100===1){h.evoPulse100=t+8;h.evoCd100=t+20;return '추적 집중 · 8초 감지 강화'}
 if(h.evo100===2){h.evoRush100=t+1.5;h.evoCd100=t+16;return '돌격 폭주 · 1.5초'}
 const g=s?.floor?.[h.f];if(!g||!nearGrid100(s,w,h)||safeRoom97(w.roomAt?.(h),4))return '전력 단말 가까이 접근하세요';
 if(g.fault>t)return '이미 전력 교란 중';
 g.p=Math.max(0,g.p-42);g.fault=t+18;g.sec=0;h.evoCd100=t+28;notify(h,'sabotage',h.f);return '전력 교란 · 18초 / 보안 해제'
}
function autoEvo100(s,w,h,stage,t,notify=()=>{},tell=()=>{}){
 if(!h||stage<1||h.stun>0||h.lift||h.hold61>0||h.plazaMotion91)return;
 if(!h.evo100){const memory=h.brain51?.memory?.kind,n=memory==='blood'||memory==='breath'?1:1+Math.floor(Math.random()*3);chooseEvo100(h,stage,n);tell('감염체 진화 · '+EVO_NAMES100[n])}
 if(t<(h.evoCd100||0))return;
 const target=h.brain51?.plan?.target,d=target&&target.f===h.f?w.dist(h.x,h.y,target.x,target.y,w.rings[h.f].size):0;
 if(h.evo100===1&&h.brain51?.memory&&!target||h.evo100===2&&d>3&&d<10||h.evo100===3&&s?.floor[h.f]?.p>35&&nearGrid100(s,w,h)){const msg=useEvo100(s,w,h,stage,t,notify);if(h.evoCd100>t)tell(msg)}
}
if(typeof module==='object'&&module.exports)Object.assign(module.exports,{EVO_NAMES100,createFacility100,powerLow100,control100,nearGrid100,gridTarget100,viewFacility100,gridAct100,syncSecurity100,facilityTick100,chooseEvo100,evoSense100,evoSpeed100,useEvo100,autoEvo100});
