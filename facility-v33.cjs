(function installV33(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),wp=path.join(__dirname,'world.js'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),world=fs.readFileSync(wp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('FACILITY INTERACTION · V33'))return;if(!html.includes('INTEGRATED STORAGE · V32'))throw Error('V32 required');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('V33 anchor '+a.slice(0,140));return s.replace(a,()=>b);}
const H=(a,b)=>{html=exact(html,a,b);},S=(a,b)=>{server=exact(server,a,b);},W=(a,b)=>{world=exact(world,a,b);};
const modelHash=()=>crypto.createHash('sha256').update(html.slice(html.indexOf('>',html.indexOf('<script id="model-data"'))+1,html.indexOf('</script>',html.indexOf('<script id="model-data"')))).digest('hex'),before=modelHash();
function liftWallV33(r,x,y){
 const z=Math.abs(y-6.5);if(z>.965)return false;
 for(let [ix,lx] of r.lifts.entries()){let dx=Math.abs(((x-lx+r.size/2)%r.size+r.size)%r.size-r.size/2);
  if(dx>.83)continue;
  // Model's side walls, .62 scale, inner 1.1 / outer 1.3, corner frame .24 thick.
  if(z>=.669&&z<=.821)return true;
  if(dx>=.669&&dx<=.821&&z>=.464&&z<=.821)return true;
  const op=r.liftDoorsV33?.[ix]??1;
  if(Math.abs(dx-.713)<=.025&&Math.abs(z-(.2325+.49*op))<=.233)return true;
 }return false;
}
function liftInsideV33(r,p,l){return Math.abs(((p.x-l.x+r.size/2)%r.size+r.size)%r.size-r.size/2)<=.47&&Math.abs(p.y-6.5)<=.40;}
function liftOpeningV33(l,f,ai=false){
 if(!l)return 1;
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 if(f!==l.from&&f!==l.to)return 1;
 if(l.arrived&&f===l.to)return smooth((l.t-(ai?5:4.45))/1.05);
 if(!l.arrived&&f===l.from)return 1-smooth(l.t/1.05);
 return 0;
}
function liftEdgeV33(r,x,y,dx,dy){for(let t of [.25,.5,.75,1])for(let ox of [-.19,.19])for(let oy of [-.19,.19])if(liftWallV33(r,x+t*dx+ox,y+t*dy+oy))return false;return true;}
const common=[liftWallV33,liftInsideV33,liftOpeningV33,liftEdgeV33].map(f=>f.toString()).join('\n')+'\n';
H('function solid(f,x,y,monster=false){',common+'function solid(f,x,y,monster=false){');W('function solid(f,x,y,monster=false){',common+'function solid(f,x,y,monster=false){');
H('if(y<0||y>=13)return true;let gx=','if(y<0||y>=13||liftWallV33(r,x,y))return true;let gx=');W('if(y<0||y>=13)return true;let gx=','if(y<0||y>=13||liftWallV33(r,x,y))return true;let gx=');
const moveStart='function move(o,dx,dy,monster=false){';
for(let f of [H,W])f(moveStart,moveStart+'if(Math.max(Math.abs(dx),Math.abs(dy))>.035){let steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.035);for(let j=0;j<steps;j++)move(o,dx/steps,dy/steps,monster);return;}');
H('if(l.d>.95){say(','if(!liftInsideV33(rings[p.f],p,l)){say(');
H('if(l.d<.6&&aiCD<=0)','if(liftInsideV33(r,m,l)&&aiCD<=0)');
H('if(b<0||b>=13||solid(f,a+.5,b+.5,true))continue;','if(b<0||b>=13||solid(f,a+.5,b+.5,true)||!liftEdgeV33(r,x+.5,y+.5,dx,dy))continue;');
for(let f of [H,W])f('for(let t=.2;t<l-.12;t+=.2)if(solid(f,wrap(x+dx*t/l,n),y+dy*t/l))return false;','for(let t=.04;t<l-.04;t+=.04)if(liftWallV33(rings[f],wrap(x+dx*t/l,n),y+dy*t/l))return false;for(let t=.2;t<l-.12;t+=.2)if(solid(f,wrap(x+dx*t/l,n),y+dy*t/l))return false;');
const serverCommon=[liftInsideV33,liftOpeningV33].map(f=>f.toString()).join('\n')+'\n';
S('function target(r,p,focus){',serverCommon+'function target(r,p,focus){');
S('if(l.d>.95||to<0||to>3)','if(!liftInsideV33(ring,p,l)||to<0||to>3||r.players.some(q=>q!==p&&q.lift?.ix===ring.lifts.indexOf(l.x)&&(q.lift.from===p.f||q.lift.to===p.f)))');
S('let {rings,wrap,delta,dist,move,roomAt}=r.w;for(let p of r.players)','let {rings,wrap,delta,dist,move,roomAt}=r.w;for(let [f,ring] of rings.entries())ring.liftDoorsV33=ring.lifts.map((_,ix)=>{let riders=r.players.filter(p=>p.lift&&p.lift.ix===ix&&(p.lift.from===f||p.lift.to===f));return riders.length?Math.min(...riders.map(p=>liftOpeningV33(p.lift,f))):1;});for(let p of r.players)');
const liftClient=`function syncLiftWallsV33(){for(let [f,r] of rings.entries())r.liftDoorsV33=r.lifts.map((_,ix)=>{let vals=[];if(liftRide?.ix===ix&&(liftRide.from===f||liftRide.to===f))vals.push(liftOpeningV33(liftRide,f));if(m?.lift?.ix===ix&&(m.lift.from===f||m.lift.to===f)&&mode!=='hunter')vals.push(liftOpeningV33(m.lift,f,!net?.entered));if(net?.entered)for(let q of (netState?.players||[]))if(q.lift?.ix===ix&&(q.lift.from===f||q.lift.to===f))vals.push(liftOpeningV33(q.lift,f));return vals.length?Math.min(...vals):1;});}
`;
H('function lift(d){',liftClient+'function lift(d){');
H('for(let left=dt;left>0;){','syncLiftWallsV33();for(let left=dt;left>0;){');
H("op=liftRide&&Math.abs(delta(x,p.x,ring.size))<1?liftOpening():warn?(warn.arrived?monsterLiftOpen(warn):warn.from===p.f?1-ease(warn.t/1.05):0):1;","op=ring.liftDoorsV33?.[ring.lifts.indexOf(x)]??1;");
H("l.d<1.5?'Q / Z · 승강기 층 이동'","liftInsideV33(rings[p.f],p,l)?'Q / Z · 승강기 층 이동'");
// Upper cabinet: separate stationary shelf and rotating leaves. Lower shelf is near eye level.
H("ys=type==='kitchen'?[1.47,1.47,1.47]","ys=type==='kitchen'?[1.16,1.16,1.16]");
H("box(body,0,1.04,-.33,.91,.43,.08);box(trim,0,1.47,-.31,.92,.39,.18);\n  box(body,0,1.665,-.10,.92,.045,.46);box(body,0,1.275,-.10,.92,.045,.46);\n  for(let x of [-.445,-.145,.145,.445])box(body,x,1.47,-.10,.03,.37,.43);","box(body,0,1.02,-.33,.91,.29,.05);box(body,0,1.355,-.10,.92,.035,.46);box(trim,0,.965,-.10,.92,.025,.46);box(body,0,1.16,-.315,.92,.38,.045);\n  for(let x of [-.445,-.145,.145,.445])box(body,x,1.16,-.10,.024,.37,.43);");
H("part('drawertray',x,y-h*.40,z,w-.045,.027,d-.04,i);",`if(type==='kitchen'){
   let hinge=x-w/2+.013,front=.132;
   const leaf=(kind,lx,ly,lz,W,H,D)=>add(kind,xx+lx*Math.cos(rot)+lz*Math.sin(rot),zz-lx*Math.sin(rot)+lz*Math.cos(rot),rot,W,H,D,ly,{swingSpotV33:spot,swingSlotV33:i,hingeV33:[hinge,front],pickSpot:spot});
   leaf(face,x,y,front,w-.017,.345,.034);
   leaf('drawerhandle',x+w*.29,y-.055,front+.031,.025,.115,.038);
   leaf(trim,x,y+.145,front+.019,w-.036,.019,.013);
   for(let hy of [y-.13,y+.13])box('drawerhandle',hinge,hy,front-.005,.022,.037,.026);
   continue;
  }
  part('drawertray',x,y-h*.40,z,w-.045,.027,d-.04,i);`);
function swingPoseV33(x,z,rot,px,pz,u){let a=-1.78*u,c=Math.cos(a),s=Math.sin(a),dx=x-px,dz=z-pz;return [px+c*dx+s*dz,pz-s*dx+c*dz,rot+a];}
H('function drawPart(o,part){',swingPoseV33.toString()+'\nfunction drawPart(o,part){');
H("v3('origin',[x,o.y,z]);v3('scale',o.sc);",`if(o.swingSpotV33){let sp=o.swingSpotV33,[hx,hz]=o.hingeV33,px=sp.x+hx*Math.cos(rot)+hz*Math.sin(rot),pz=sp.y-6.5-hx*Math.sin(rot)+hz*Math.cos(rot);[x,z,rot]=swingPoseV33(x,z,rot,px,pz,ease(sp.anims?.[o.swingSlotV33]||0));}v3('origin',[x,o.y,z]);v3('scale',o.sc);`);
H("depthOffset=profile?.type==='kitchen'?-.10:0,y=profile?profile.ys[slot]-profile.height*.40+.025:.08,x=s.x+Math.sin(rot)*(op+depthOffset)+Math.cos(rot)*offset,z=s.y-6.5+Math.cos(rot)*(op+depthOffset)-Math.sin(rot)*offset","depthOffset=profile?.type==='kitchen'?.015:0,slide=profile?.type==='kitchen'?0:op,y=profile?.type==='kitchen'?1.022:profile?profile.ys[slot]-profile.height*.40+.025:.08,x=s.x+Math.sin(rot)*(slide+depthOffset)+Math.cos(rot)*offset,z=s.y-6.5+Math.cos(rot)*(slide+depthOffset)-Math.sin(rot)*offset");
H("say(['아래','가운데','위'][slot]+' 서랍을 '+(s.closing?'닫습니다.':'엽니다.'));","say((s.r?.kind==='cafeteria'?['왼쪽','가운데','오른쪽'][slot]+' 상부장 문':['아래','가운데','위'][slot]+' 서랍')+'을 '+(s.closing?'닫습니다.':'엽니다.'));");
// Aim at open upper cabinet or the item itself to pick it up; still require actual unlocked slot and actual item.
H("(t.item||t.ref.kind==='cabinet')","(t.item||t.ref.kind==='cabinet'||t.ref.r?.kind==='cafeteria'&&t.ref.kind==='drawer')");
S("(t.item||t.s.kind==='cabinet')","(t.item||t.s.kind==='cabinet'||t.s.r?.kind==='cafeteria'&&t.s.kind==='drawer')");
const props=`const PROP_EGGS_V33={
 vending:['자판기','품절입니다. 동전을 돌려드립니다.','기계에 오래된 동전이 걸려 있습니다.',1],
 console:['제어 콘솔','터미널 부팅 · 격리 구역 접근 거부.','터미널 대기 모드.',2],
 serverrack:['서버랙','시스템 진단 · 네트워크 연결 실패.','팬 소음이 잦아듭니다.',2],
 screens:['모니터','기록 파일 07 · 마지막 교신 없음.','화면이 꺼집니다.',2],
 wallscreen:['안내 화면','비상 안내 · 직원은 격리 절차를 따르십시오.','안내 화면 대기 중.',2],
 cryotube:['보존 장치','검체 온도 기록: 센서 오류.','검체 보존 장치 대기.',2],
 tankSmall:['검체 탱크','탱크에서 낮은 기포음이 들립니다.','압력 표시가 안정됩니다.',2],
 hood:['흄후드','환기 팬이 잠깐 작동합니다.','환기 팬 정지.',2],
 bench:['실험대','실험 기록 · 검체 번호가 지워져 있습니다.','빈 검체 용기가 놓여 있습니다.',0],
 medcab:['약품장','응급 약품 목록 · 재고 없음.','사용 기한이 지난 약품 상자.',0],
 ivstand:['수액대','수액이 모두 비어 있습니다.','바퀴가 작게 삐걱거립니다.',0],
 optable:['수술대','수술대 높이 조절 버튼이 응답하지 않습니다.','오래된 수술 기록이 붙어 있습니다.',1],
 generator:['발전기','자가 진단 · 보조 전력 불안정.','진단 표시등 대기.',2],
 transformer:['변압기','낮은 전기 진동음이 울립니다.','부하 표시등 대기.',2],
 pump:['냉각 펌프','순환 펌프 · 압력 부족.','냉각 제어기 대기.',2],
 panel:['제어반','수동 시험 · 메인 계통 연결 끊김.','제어반 대기.',2],
 workbench:['작업대','공구가 가지런히 정리되어 있습니다.','작업 기록: 수리 보류.',0],
 desk:['책상','업무 기록 · 야간 근무 교대 취소.','오래된 메모지가 붙어 있습니다.',0],
 filing:['문서함','문서 라벨 · 내부 열람 제한.','낡은 보고서가 꽂혀 있습니다.',0],
 chair:['의자','의자가 가볍게 삐걱거립니다.','바퀴가 잠겨 있습니다.',0],
 chair_dine:['식당 의자','의자를 살짝 건드립니다.','의자에 이름이 새겨져 있습니다.',0],
 sofa:['소파','쿠션 아래에 낡은 승무원 배지가 있습니다.','빈 소파입니다.',0],
 table:['테이블','마시다 남은 커피 자국이 있습니다.','테이블에 긁힌 자국이 보입니다.',0],
 table_low:['테이블','누군가 남긴 메모: 돌아오지 마.','빈 테이블입니다.',0],
 crate:['운송 상자','봉인 라벨 · 장비 반납용.','상자는 비어 있습니다.',0],
 cratestack:['적재 상자','운송 기록 · 목적지 미기재.','봉인이 단단히 닫혀 있습니다.',0],
 freezer:['냉동고','온도 조절기 · 냉각 오류.','온도 표시 대기.',2],
 counter:['조리대','오래된 식단표가 붙어 있습니다.','오늘의 메뉴는 없습니다.',0]
};
function propFocusV33(o,ring){let egg=PROP_EGGS_V33[o.k];if(!egg||o.pickSpot||o.pickRoom||o.doorRoom||o.panelRoom||o.liftPod||o.drawerSpot||o.swingSpotV33)return null;
 return {type:'prop',ref:o,x:o.x,y:o.z+6.5,key:'prop:'+o.k+':'+o.x.toFixed(4)+':'+o.z.toFixed(4)+':'+o.y.toFixed(3)};}
function interactPropV33(t){let o=t.ref,egg=PROP_EGGS_V33[o.k],now=performance.now();if(!egg||now-(o.eggAtV33??-1000)<550)return;
 o.eggAtV33=now;o.eggOnV33=!o.eggOnV33;say(o.eggOnV33?egg[1]:egg[2]);
 if(egg[3]===2){beep(o.eggOnV33?510:330,o.eggOnV33?780:190,.14,.028,0,'triangle');noiseSfx(.20,.012,90,450);}
 else if(egg[3]===1){beep(710,430,.12,.03,0,'triangle');noiseSfx(.13,.025,100,1900);}
 else noiseSfx(.12,.018,90,900);
}
`;
H('function focusRef(o,ring){',props+'\nfunction focusRef(o,ring){');
H("return {type,ref:rr,i,x,y,key:type+':'+i};}return null;}","return {type,ref:rr,i,x,y,key:type+':'+i};}return propFocusV33(o,ring);}");
H("if(!t){say('상호작용할 물체에 가까이 가세요.');return;}if(t.type==='spot')","if(!t){say('상호작용할 물체에 가까이 가세요.');return;}if(t.type==='prop'){interactPropV33(t);return;}if(t.type==='spot')");
H("if(net&&netState?.status==='playing'&&running){let t=target();","if(net&&netState?.status==='playing'&&running){let t=target();if(t?.type==='prop'&&(k==='e'||k==='v')&&net.role!=='hunter'&&!cabState&&!liftRide&&p.life>0){if(k==='e')interactPropV33(t);return;}");
H("let name=ft.type==='spot'?","let name=ft.type==='prop'?'E · '+PROP_EGGS_V33[ft.ref.k][0]+' 조사':ft.type==='spot'?");
H("ft.ref.kind==='drawer'?'E · 서랍 개폐'","ft.ref.kind==='drawer'?(ft.ref.r?.kind==='cafeteria'?((ft.ref.item&&(ft.ref.openLevel||0)>(ft.ref.itemSlot||0)?'V · 아이템 획득 / ':'')+'E · 상부장 개폐'):'E · 서랍 개폐')");
H("v3('emit',o.alertLight?[1.6*o.alertLight,.012,.006]:m.emit);f1('power',o.alertLight?2.4:m.strength);","let glowV33=o.eggOnV33&&PROP_EGGS_V33[o.k]?.[3]===2&&/screen|glow|led|light|emit/i.test(m.name);v3('emit',o.alertLight?[1.6*o.alertLight,.012,.006]:glowV33?[.06,.42,.26]:m.emit);f1('power',o.alertLight?2.4:glowV33?1.8:m.strength);");
H('d.version!==32','d.version!==33');H('V32 서버가 아닙니다.','V33 서버가 아닙니다.');H('INTEGRATED STORAGE · V32','FACILITY INTERACTION · V33');
S("version:32,build:'32.0'","version:33,build:'33.0'");S('integratedStorage:true','integratedStorage:true,facilityInteraction:33,liftCollision:true');
if(modelHash()!==before)throw Error('Creature assets modified');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(world);new vm.Script(server);
let mod={exports:{}};vm.runInNewContext(world,{module:mod});const w=mod.exports();
let lifts=0,tests=0;
for(let [f,r] of w.rings.entries())for(let [ix,x] of r.lifts.entries()){
 r.liftDoorsV33=r.lifts.map(()=>1);lifts++;
 for(let sign of [-1,1]){
  let p={f,x,y:6.5};w.move(p,0,sign*1.1);if(Math.abs(p.y-6.5)>.51)throw Error('Side wall escape '+f+' '+ix);tests++;
  p={f,x,y:6.5};w.move(p,sign*1.05,0);if(Math.abs(w.delta(p.x,x,r.size))<.95)throw Error('Open doorway blocked '+f+' '+ix);tests++;
  w.move(p,-sign*1.05,0);if(Math.abs(w.delta(p.x,x,r.size))>.05)throw Error('Cannot reenter '+f+' '+ix);tests++;
  r.liftDoorsV33[ix]=0;p={f,x,y:6.5};w.move(p,sign*1.05,0);if(Math.abs(w.delta(p.x,x,r.size))>.51)throw Error('Closed lift escape '+f+' '+ix);tests++;
  r.liftDoorsV33[ix]=1;
 }
}
let v={};vm.createContext(v);let j=html.indexOf('const DRAWER_STYLE_V30='),k=html.indexOf('function initInteriorV30(){',j);vm.runInContext(html.slice(j,k)+'\nthis.draw=drawStorageV32;this.profile=storageProfileV32;',v);
let doors=0,slots=0;for(let r of w.rings)for(let s of r.spots.filter(s=>s.kind==='drawer'&&s.r.kind==='cafeteria')){
 let out=[];v.draw(s.r,s,s.r.y0===1?0:Math.PI,(...a)=>out.push(a));let moving=out.filter(a=>a[8]?.swingSpotV33===s);
 if(moving.length!==9||out.some(a=>a[8]?.drawerSpot))throw Error('Upper cabinet not hinged');
 for(let i=0;i<3;i++){let o=moving.find(a=>a[8].swingSlotV33===i),rot=o[3],[hx,hz]=o[8].hingeV33,px=s.x+hx*Math.cos(rot)+hz*Math.sin(rot),pz=s.y-6.5-hx*Math.sin(rot)+hz*Math.cos(rot);
  let q=swingPoseV33(o[1],o[2],rot,px,pz,1);if(Math.abs(Math.hypot(q[0]-px,q[1]-pz)-Math.hypot(o[1]-px,o[2]-pz))>1e-6||Math.abs(q[2]-rot)<1.7)throw Error('Hinge math');slots++;}
 doors++;
}
if(doors!==3)throw Error('Missing kitchen cabinets '+doors);
const c0=html.indexOf('const PROP_EGGS_V33='),c1=html.indexOf('function focusRef(o,ring){',c0),e={performance:{now:()=>1000},say:()=>{},beep:()=>{},noiseSfx:()=>{}};vm.createContext(e);vm.runInContext(html.slice(c0,c1)+';this.eggs=PROP_EGGS_V33;this.pick=propFocusV33;this.interact=interactPropV33;',e);
let propsTest=0;for(let key of Object.keys(e.eggs)){let o={k:key,x:1,z:2,y:0};let t=e.pick(o,{});if(!t||e.pick({...o,pickSpot:{}},{}))throw Error('Prop focus invalid');e.interact(t);if(!o.eggOnV33)throw Error('Prop toggle invalid');propsTest++;}
fs.writeFileSync(hp,html);fs.writeFileSync(wp,world);fs.writeFileSync(sp,server);
console.log('HOST V33 verified: '+doors+' upper cabinets / '+slots+' hinged leaves; stationary item shelf; '+propsTest+' prop interaction types; '+lifts+' lifts / '+tests+' physical movement tests; model hash unchanged; JS syntax OK');
})();
