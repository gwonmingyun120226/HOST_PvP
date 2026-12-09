(function install(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const dir=__dirname,hp=path.join(dir,'HOST_PvP.html'),wp=path.join(dir,'world.js'),sp=path.join(dir,'server.js');
let html=fs.readFileSync(hp,'utf8'),world=fs.readFileSync(wp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('MEDICAL RECOVERY · V21'))return;
if(!html.includes('SCULPTED HOST · V19'))throw Error('V19 base required');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('V21 anchor '+a.slice(0,120));return s.replace(a,()=>b);}
function H(a,b){html=exact(html,a,b);}function S(a,b){server=exact(server,a,b);}
function span(s,a,b,replacement){let i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error('V21 span '+a);return s.slice(0,i)+replacement+s.slice(j);}
const oldSolid='let t=r.grid[Math.floor(y)][Math.floor(wrap(x,r.size))];if(t!==0&&!(monster&&t===4&&stage>=1))return true;';
const newSolid='let gx=Math.floor(wrap(x,r.size)),gy=Math.floor(y),t=r.grid[gy][gx];if(!r.complex&&(t===1||t===4)){let a=r.rooms.find(a=>a.doorY===gy&&gx>=a.x0&&gx<a.x1);if(a){let inside=a.y0===1?y<4.80:y>8.20;if(inside&&wrap(x,r.size)>a.x0+.15&&wrap(x,r.size)<a.x1-.15)t=0;}}if(t!==0&&!(monster&&t===4&&stage>=1))return true;';
H(oldSolid,newSolid);world=exact(world,oldSolid,newSolid);
const bedMap="for(let a of rings[0].rooms.filter(a=>a.kind==='medbay'))for(let x=a.x0+2;x<=a.x0+5;x++){rings[0].grid[1][x]=2;rings[0].grid[2][x]=2;}";
H("place('tranq',2,4);}","place('tranq',2,4);"+bedMap+"}");world=exact(world,"place('tranq',2,4);","place('tranq',2,4);"+bedMap);
H("for(let i=0;!r.complex&&i<kinds.length;i++)","if(a.kind==='medbay'){for(let i=0;i<4;i++)add('bed',a.x0+2.5+i,2.10-6.5,0,.77,.72,.78);add('medcab',a.x0+.65,1.55-6.5,0,.46,.46,.46);}for(let i=0;!r.complex&&a.kind!=='medbay'&&i<kinds.length;i++)");
H("if(o.doorRoom){let q=o.doorRoom,ang=1.48*ease(q.anim??(q.open?1:0)),h=.49;let rr=rot-ang;x+=-h*Math.cos(rot)+h*Math.cos(rr);z+=h*Math.sin(rot)-h*Math.sin(rr);rot=rr;}","if(o.doorRoom){let q=o.doorRoom,u=ease(q.anim??(q.open?1:0));x-=1.04*Math.cos(rot)*u;z+=1.04*Math.sin(rot)*u;}");
H("let cabState=null,scare=null,squad=[]","let medWake=null;const WAKE_TIME=3.65;let cabState=null,scare=null,squad=[]");
H("cabState=null;scare=null;squad=[];","cabState=null;scare=null;medWake=null;squad=[];");
const wake=`function medicalPoint(slot=1){let a=rings[0].rooms.find(a=>a.kind==='medbay');return {x:a.x0+2.5+Math.max(0,Math.min(3,slot)),y:3.55,headY:1.53};}
function wakePose(t){let q=medWake,up=ease((t-.58)/1.40),stand=ease((t-2.00)/1.15);return {x:q.x,y:q.headY+.63*up+(q.y-q.headY-.63)*stand,height:.72+.17*up-.07*stand,pitch:1.43*(1-up)-.22*up*(1-stand)};}
function beginMedicalWake(slot=1,remaining=WAKE_TIME,preview=false){let q=medicalPoint(slot);medWake={...q,t:Math.max(0,WAKE_TIME-remaining),preview};p.f=0;p.x=q.x;p.y=q.headY;p.a=Math.PI/2;pitch=1.43;crouchY=.72;keys={};cabState=null;hidden=false;liftRide=null;hitCD=Math.max(hitCD,WAKE_TIME+2.2);probeKey='';probeReady=false;probeFace=0;$('scarefx').style.background='#020303';$('scarefx').style.opacity=1;beep(780,780,.16,.027);beep(780,780,.16,.027,.65);say('의무실 · 응급 회복 중');}
function tickMedicalWake(dt){let q=medWake;if(!q)return;q.t+=dt;let v=wakePose(q.t);p.f=0;p.x=v.x;p.y=v.y;p.a=Math.PI/2;pitch=v.pitch;keys={};$('scarefx').style.opacity=String(1-ease(q.t/.78));if(q.t>=WAKE_TIME){p.x=q.x;p.y=q.y;pitch=0;medWake=null;keys={};$('scarefx').style.opacity=0;hitCD=2.2;say(q.preview?'의무실 부활 테스트 완료':'응급 회복 완료 · 이동 가능');}}
`;
H("function tickScare(dt){",wake+"function tickScare(dt){");
H("else{let a=rings[0].rooms[0];p.f=0;p.x=a.doorX+.5;p.y=6.5;hitCD=5;say('목숨 1개 손실 · A RING 복귀');}m.wind=0;","else{beginMedicalWake(1);}m.wind=0;");
H("if(scare){tickScare(dt);return;}if(cabState)","if(scare){tickScare(dt);return;}if(medWake){tickMedicalWake(dt);return;}if(cabState)");
H("if(!running||!lookEnabled||scare||","if(!running||!lookEnabled||scare||medWake||");
H("keys[e.code]=true;if(e.repeat||!running||scare)return;","if(medWake){e.preventDefault();return;}keys[e.code]=true;if(e.repeat||!running||scare)return;");
H("case 'KeyP':if(mode==='lab'&&!scare)","case 'KeyB':if((mode==='lab'||mode==='free')&&!scare){beginMedicalWake(1,WAKE_TIME,true);}break;case 'KeyP':if(mode==='lab'&&!scare)");
H("function netAction(k){if(net&&","function netAction(k){if(medWake||scare)return;if(net&&");
H("if(!scare){if(self.life<=0||self.escaped)","if(!scare&&!medWake&&self.wake>0&&self.life>0)beginMedicalWake(self.slot,Math.min(WAKE_TIME,self.wake));if(!scare&&!medWake){if(self.life<=0||self.escaped)");
H("net.entered&&!scare&&!$('overlay')","net.entered&&!scare&&!medWake&&!$('overlay')");
H("if(netState?.status==='ended')netApply(netState);}}else{if(keys.ArrowLeft)","if(netState?.status==='ended')netApply(netState);else if(netState?.me?.wake>0&&netState.me.life>0)beginMedicalWake(netState.me.slot,Math.min(WAKE_TIME,netState.me.wake));}}else if(medWake){tickMedicalWake(dt);}else{if(keys.ArrowLeft)");
H("let eyeTarget=mode==='hunter'?","let eyeTarget=medWake?wakePose(medWake.t).height:mode==='hunter'?");
H("inShaft||liftRide||scare||cabState||hidden||mode==='hunter'","inShaft||liftRide||scare||medWake||cabState||hidden||mode==='hunter'");
H("if(!liftRide&&!scare&&!blackoutActive())","if(!liftRide&&!scare&&!medWake&&!blackoutActive())");
S("function join(r,role,name){","function spawnMedical(r,p){let a=r.w.rings[0].rooms.find(a=>a.kind==='medbay');spawn(p);p.x=a.x0+2.5+p.slot;p.y=3.55;p.a=Math.PI/2;p.wake=3.65;p.immune=6;p.keys={};message(p,'의무실 · 응급 회복 중');}\nfunction join(r,role,name){");
S("a.respawn=1.85;a.immune=6;","a.respawn=2.05;a.immune=8.5;");
S("p.escaped||p.respawn>0)return;","p.escaped||p.respawn>0||p.wake>0)return;");
S("if(p.respawn<=0&&p.life>0)spawn(p);continue;}if(p.life<=0||p.escaped)","if(p.respawn<=0&&p.life>0)spawnMedical(r,p);continue;}if(p.wake>0){p.wake=Math.max(0,p.wake-dt);p.keys={};continue;}if(p.life<=0||p.escaped)");
S("respawn:p.respawn,attackPose:","respawn:p.respawn,wake:p.wake||0,slot:p.slot,attackPose:");
S("if(Number.isFinite(b.a)&&!p.cab)","if(Number.isFinite(b.a)&&!p.cab&&!(p.wake>0))");
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
let sockets=[];
for(let st=0;st<5;st++){let m=meta.models['infected'+(st+1)],sets=[[],[]];for(let p of m.parts){if(meta.mats[p[0]].name!=='bio_bone')continue;let buf=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),v=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);for(let j=0;j<v.length;j+=8)if(v[j+6]>3.5&&v[j+6]<4.5)sets[v[j+7]>.5?1:0].push([v[j],v[j+1],v[j+2]]);}
let out=sets.map(q=>{if(q.length<12)throw Error('Dental anchor missing '+st);let z=Math.max(...q.map(p=>p[2])),front=q.filter(p=>p[2]>z-.018&&Math.abs(p[0]-.00625*st)<.048);if(front.length<3)throw Error('Dental front missing '+st);return [0,1,2].map(k=>front.reduce((s,p)=>s+p[k],0)/front.length);});if(out.some(q=>q[1]<1.50||q[1]>m.max[1]-.025||!q.every(Number.isFinite)))throw Error('Dental anchor bounds '+st+' '+JSON.stringify(out));sockets.push(out);}
meta.mouthSockets=sockets;
let h=Buffer.from(JSON.stringify(meta)),prefix=Buffer.alloc(4);prefix.writeUInt32LE(h.length);html=html.slice(0,a)+zlib.gzipSync(Buffer.concat([prefix,h,src.subarray(start)]),{level:3}).toString('base64')+html.slice(b);
H("const SCARE_DURATION=1.80;","const SCARE_DURATION=2.05;");
html=span(html,"function scareFrame(c){","function startScare(",`function scareFrame(c){let t=c.t,st=c.stage,blend=ease((t-.06)/.66),duck=.80*blend,attack=.52*blend,grab=ease((t-.22)/.58),sc=[.73,.76,.79,.82,.85][st],sy=[1.60,1.66,1.72,1.77,1.82][st]/asset.models['infected'+(st+1)].max[1];let [u,l]=asset.mouthSockets[st],j=.60*ease((grab-.15)/.51),jy=1.724+.027*st,jz=.070+.038*st,ly=jy+Math.cos(j)*(l[1]-jy)-Math.sin(j)*(l[2]-jz),lz=jz+Math.sin(j)*(l[1]-jy)+Math.cos(j)*(l[2]-jz),mx=(u[0]+l[0])*.5*sc,my=(u[1]+ly)*.5,mz=(u[2]+lz)*.5-.012;let angle=1.16*duck+.13*attack,dy=my-.99;my=(.99+Math.cos(angle)*dy-Math.sin(angle)*mz-(.24+.036*st)*duck)*sy;mz=(Math.sin(angle)*dy+Math.cos(angle)*mz)*sc;let extension=ease((t-.82)/.40)*(.36+.64*ease((t-1.24)/.30)),len=.035+.29*extension,tipZ=mz+Math.cos(angle)*len*sc,tipY=my-Math.sin(angle)*len*sy;let tab=SCARE_BOUNDS[st],i=Math.min(59,Math.floor(blend*60)),k=blend*60-i,bound=tab[i]+(tab[i+1]-tab[i])*k;let minimum=Math.max(bound+.16,tipZ+.17),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.04)/.80));return {duck,attack,grab,distance,sc,sy,mx,my:my+(tipY-my)*extension*.48,mz:mz+(tipZ-mz)*extension*.48,jaw:extension,extension,bound};}
`);
H("String(ease((c.t-1.32)/.16))","String(ease((c.t-1.72)/.20))");H("c.t>=1.32?'#020303'","c.t>=1.72?'#020303'");
H("uniform vec4 creatureMotion,bodyPose;","uniform vec4 creatureMotion,bodyPose;uniform vec3 jawUpper,jawLower;");
H("if(group>3.5){float jawAngle=.36*smoothstep(.15,.66,bodyPose.z)*weight;","if(group>3.5&&group<4.5){float jawAngle=.60*smoothstep(.15,.66,bodyPose.z)*weight;");
H("float torsoWeight=(group>1.5?1.:smoothstep(.88,1.12,pos.y));","if(group>4.5){float ext=clamp(bodyPose.w,0.,1.),ja=.60*smoothstep(.15,.66,bodyPose.z);vec3 hinge=vec3(.00625*st,1.724+.027*st,.070+.038*st);vec3 socket=(jawUpper+bendX(jawLower,hinge,ja))*.5;float r=.030+.025*ext,len=.035+.29*ext;upperPos=socket+vec3(pos.x*r,pos.y*r,pos.z*len-.012);upperN=normalize(norm/vec3(r,r,len));}float torsoWeight=(group>1.5?1.:smoothstep(.88,1.12,pos.y));");
H("VP origin scale ry rad meshMode","VP origin scale ry rad meshMode jawUpper jawLower");
H("gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);","gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);if(o.motion?.[0]>0&&asset.mouthSockets){let j=asset.mouthSockets[Math.max(0,Math.min(4,Math.round(o.motion[0])-1))];v3('jawUpper',j[0]);v3('jawLower',j[1]);}");
const jawMesh=`function makeSecondaryMouthV21(){let v=[],ii=[],N=40,M=18;for(let j=0;j<=M;j++){let t=j/M,rr=.52+.42*Math.sin(t*Math.PI*.72);for(let k=0;k<=N;k++){let a=k/N*TAU,c=Math.cos(a),s=Math.sin(a),r=rr*(1+.045*Math.sin(a*9+t*16));v.push(r*c,.72*r*s,t,c,s,-.12,5,1);if(j<M&&k<N){let o=j*(N+1)+k;ii.push(o,o+1,o+N+1,o+1,o+N+2,o+N+1);}}}let skin=addMat('inner_jaw_chitin',[.095,.069,.051,1]);asset.mats[skin].rough=.31;let tooth=addMat('inner_jaw_enamel',[.55,.49,.34,1]);asset.mats[tooth].rough=.38;let vv=[],jj=[];for(let k=0;k<22;k++){let a=k/22*TAU,c=Math.cos(a),s=Math.sin(a),o=vv.length/8,r=.89;for(let h=0;h<9;h++){let b=h/8*TAU,dx=Math.cos(b)*.105,dy=Math.sin(b)*.082;vv.push(r*c+dx,.72*r*s+dy,.92,c,s,.1,5,1);}vv.push(.60*c,.43*s,1.045,c,s,.55,5,1);for(let h=0;h<8;h++)jj.push(o+h,o+h+1,o+9);}gpu.secondaryMouthV21=[...makeMesh(v,ii,skin),...makeMesh(vv,jj,tooth)];}
`;
H("function initExtras(){rackMesh();",jawMesh+"function initExtras(){rackMesh();makeSecondaryMouthV21();");
html=span(html,"if(q.jaw>.002){let lunge=","else if(!inShaft&&(mode==='story'","if(q.extension>.002){objects.push({k:'secondaryMouthV21',x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,q.extension],infected:true});}}");
H("SCULPTED HOST · V19","MEDICAL RECOVERY · V21");S("version:19,build:'19.0'","version:21,build:'21.0'");
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(world);new vm.Script(server);
fs.writeFileSync(hp,html);fs.writeFileSync(wp,world);fs.writeFileSync(sp,server);
const w=require(wp)();let doorCount=0;
for(let r of w.rings)for(let a of r.rooms){let d=a.y0===1?-1:1,y=a.doorY+.5,x=a.doorX+.5,old=r.grid[a.doorY][a.doorX];r.grid[a.doorY][a.doorX]=0;let p={f:a.f,x,y:y-d};for(let i=0;i<40;i++)w.move(p,0,d*.05);if(Math.abs(p.y-(y+d))>.06)throw Error('Door traversal failed '+r.n+' '+a.kind+' '+x+' '+p.y);for(let i=0;i<40;i++)w.move(p,0,-d*.05);if(Math.abs(p.y-(y-d))>.06)throw Error('Reverse doorway failed '+r.n+' '+a.kind);r.grid[a.doorY][a.doorX]=old;doorCount++;}
for(let k=0;k<4;k++){let a=w.rings[0].rooms.find(a=>a.kind==='medbay'),x=a.x0+2.5+k;if(w.solid(0,x,3.55)||!w.solid(0,x,2.1))throw Error('Medical bed/aisle invalid');}
console.log('HOST V21 verified '+doorCount+' bidirectional open door passages; four medical bed slots; dental sockets '+JSON.stringify(sockets)+'; JS syntax OK');
})();
