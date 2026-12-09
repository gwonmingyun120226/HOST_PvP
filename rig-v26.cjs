(function buildV26(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('SKELETAL MOTION · V26'))return;if(!html.includes('MATERIAL LAB · V25'))throw Error('V25 required');
const H=(a,b)=>{if(html.split(a).length!==2)throw Error('V26 anchor '+a.slice(0,120));html=html.replace(a,()=>b);};
const meshData=()=>{let a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a);return crypto.createHash('sha256').update(html.slice(a,b)).digest('hex');};
const original=meshData();
// Column-major transforms in mesh rest space. Children inherit parent transforms, including inverse bind pivot.
function rigV26(motion,pose,scale,cycle){
 const N=24,st=Math.max(0,Math.min(4,motion[0]-1)),phase=motion[1],time=motion[3],mov=Math.max(0,Math.min(1,motion[2])),duck=Math.max(0,Math.min(1,pose[0])),atk=Math.max(0,Math.min(1,pose[1]));
 const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul=(A,B)=>{let C=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)C[c*4+r]+=A[k*4+r]*B[c*4+k];return C;};
 const T=(x,y,z)=>{let m=I();m[12]=x;m[13]=y;m[14]=z;return m;};
 const Rx=a=>{let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},Ry=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},Rz=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];};
 const B=Array(N),parents=[-1,0,1,2,3,4,5,4,7,8,9,4,11,12,13,1,15,16,17,1,19,20,21,6];
 function joint(i,p,rx=0,ry=0,rz=0){let local=mul(mul(T(...p),mul(Ry(ry),mul(Rz(rz),Rx(rx)))),T(-p[0],-p[1],-p[2]));B[i]=parents[i]<0?local:mul(B[parents[i]],local);}
 let step=phase,weight=mov*(1-duck*.65),breath=Math.sin(time*2.1+st*.3),drop=.043*mov+.012*(1-Math.cos(step*2))*mov+(.24+.036*st)*duck;
 B[0]=I();B[1]=T(0,-drop,0);
 joint(2,[0,.99,0],.38*duck+.045*atk+.025*mov,.045*Math.sin(step)*weight,.028*Math.sin(step)*weight);
 joint(3,[0,1.16,0],.38*duck+.024*atk,.037*Math.sin(step+.2)*weight,-.024*Math.sin(step)*weight);
 joint(4,[0,1.34,.015],.40*duck+.030*atk+.008*breath,-.13*Math.sin(step+.12)*weight,-.012*Math.sin(step)*weight);
 joint(5,[0,1.52,.03],-.09*duck-.018*Math.sin(step+.4)*weight+.012*breath,.025*Math.sin(time*.7)*(1-mov),0);
 joint(6,[.00625*st,1.62+.02*st,.06+.022*st],-.055*duck-.021*Math.sin(step+.4)*weight,-.018*Math.sin(step+.15)*weight,0);
 joint(23,[.00625*st,1.724+.027*st,.070+.038*st],.018+.022*(.5+.5*breath)+.12*atk);
 const feet=[];
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),smooth=t=>t*t*(3-2*t);
 for(let side of [-1,1]){
  let ia=side<0?7:11,il=side<0?15:19,ph=step+(side<0?Math.PI:0),swing=Math.sin(ph),sh=[side*(.225+st*.01375),1.48+st*.0125,.035],el=[side*(.30+(side>0?st*.0375:st*.012)),1.12-(side>0?st*.035:st*.012),.04+st*.014];
  let stretch=side<0?1.12-.08*st/4:1.16-.12*st/4;el[1]=sh[1]+(el[1]-sh[1])*stretch;let wrist=[el[0],el[1]-.32*stretch,el[2]+.015];
  joint(ia,[side*.072,1.45,.022],-.03*swing*weight,.045*side*swing*weight,.018*side*weight);
  joint(ia+1,sh,-.27*swing*weight-.40*duck-.73*atk,.065*side*weight,-.045*side*(1+.5*duck));
  joint(ia+2,el,.11*mov+.16*Math.max(0,-swing)*weight+.23*duck+.32*atk,0,0);
  joint(ia+3,wrist,-.065*swing*weight+.08*atk,.035*side*Math.sin(ph-.5)*weight,0);
  let hip=[side*.12,.99,0],knee=[side*(.145+st*.0225),.54,.035+st*.024],ankle=[side*(.15+st*.0275),.12,-.03-st*.01375];
  let l1=Math.hypot(knee[1]-hip[1],knee[2]-hip[2]),l2=Math.hypot(ankle[1]-knee[1],ankle[2]-knee[2]),u=((ph/(2*Math.PI))%1+1)%1,stance=.62,swingU=clamp((u-stance)/(1-stance),0,1);
  let half=Math.min(.27,cycle*stance/(2*Math.max(.55,scale[2])))*weight;
  let z=u<stance?half*(1-2*u/stance):half*(-1+2*smooth(swingU));
  let lift=u<stance?0:(.09+.035*mov)*Math.sin(Math.PI*swingU)**2*weight;
  let dy=ankle[1]+lift-(hip[1]-drop),dz=ankle[2]+z,d=clamp(Math.hypot(dy,dz),Math.abs(l1-l2)+.003,l1+l2-.0003),phi=Math.atan2(dz,-dy),th=phi+Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),sh2=th-Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1));
  let rest1=Math.atan2(knee[2]-hip[2],hip[1]-knee[1]),rest2=Math.atan2(ankle[2]-knee[2],knee[1]-ankle[1]),ha=rest1-th,ka=rest2-sh2-ha;
  joint(il,hip,ha);joint(il+1,knee,ka);
  let footRoll=u<stance?0:.13*Math.sin(Math.PI*swingU)*weight;
  joint(il+2,ankle,-ha-ka+footRoll);
  joint(il+3,[ankle[0],.055,ankle[2]+.095],-.12*Math.sin(Math.PI*swingU)*weight);
  let a=B[il+2],actual=[a[0]*ankle[0]+a[4]*ankle[1]+a[8]*ankle[2]+a[12],a[1]*ankle[0]+a[5]*ankle[1]+a[9]*ankle[2]+a[13],a[2]*ankle[0]+a[6]*ankle[1]+a[10]*ankle[2]+a[14]];
  feet.push({actual,target:[ankle[0],ankle[1]+lift,ankle[2]+z],stance:u<stance,reachable:Math.hypot(dy,dz)<=l1+l2-.0003&&Math.hypot(dy,dz)>=Math.abs(l1-l2)+.003});
 }
 return {matrices:new Float32Array(B.flat()),feet,parents};
}
const rigSource=rigV26.toString();
H('uniform vec3 jawUpper,jawLower,mouthTarget;','uniform vec3 jawUpper,jawLower,mouthTarget;uniform mat4 rigBonesV26[24];uniform int rigActiveV26;');
H('meshMode jawUpper jawLower mouthTarget','meshMode jawUpper jawLower mouthTarget rigBonesV26[0] rigActiveV26');
const skin=`void skinV26(vec3 p,vec3 n,float g,float w,float st,out vec3 P,out vec3 N){
 mat4 A=rigBonesV26[1];
 if(g>.5&&g<1.5){
  int j=p.x<0.?15:19;float kneeW=1.-smoothstep(.46,.63,p.y),ankleW=1.-smoothstep(.085,.19,p.y),toeW=(1.-smoothstep(.055,.12,p.y))*smoothstep(.045,.14,p.z);
  A=mix(rigBonesV26[j],rigBonesV26[j+1],kneeW);A=mix(A,rigBonesV26[j+2],ankleW);A=mix(A,rigBonesV26[j+3],toeW);
  A=mix(rigBonesV26[1],A,max(w,1.-smoothstep(.76,.99,p.y)));
 }else if(g>1.5&&g<2.5){
  int j=p.x<0.?7:11;float side=p.x<0.?-1.:1.,stretch=side<0.?1.12-.08*st/4.:1.16-.12*st/4.,shoulder=1.48+st*.0125,el=shoulder+(1.12-(side>0.?st*.035:st*.012)-shoulder)*stretch,wr=el-.32*stretch;
  float elbowW=1.-smoothstep(el-.065,el+.085,p.y),wristW=1.-smoothstep(wr-.045,wr+.055,p.y);
  A=mix(rigBonesV26[j],rigBonesV26[j+1],smoothstep(.10,.25,abs(p.x)));A=mix(A,rigBonesV26[j+2],elbowW);A=mix(A,rigBonesV26[j+3],wristW);
  A=mix(rigBonesV26[4],A,w);
 }else if(g>3.5&&g<4.5){A=mix(rigBonesV26[6],rigBonesV26[23],w);}
 else{
  A=mix(rigBonesV26[1],rigBonesV26[2],smoothstep(.92,1.10,p.y));A=mix(A,rigBonesV26[3],smoothstep(1.09,1.29,p.y));A=mix(A,rigBonesV26[4],smoothstep(1.27,1.45,p.y));A=mix(A,rigBonesV26[5],smoothstep(1.48,1.61,p.y));A=mix(A,rigBonesV26[6],smoothstep(1.59,1.72,p.y));
 }
 P=(A*vec4(p,1.)).xyz;N=normalize(mat3(A)*n);
}`;
 // GLSL mix is not guaranteed for matrices; explicitly define component-wise interpolation.
const safeSkin=skin.replaceAll('mix(','mixRigV26(');
H('void main(){float c=cos(ry),s=sin(ry);','mat4 mixRigV26(mat4 a,mat4 b,float t){return a*(1.-t)+b*t;}\n'+safeSkin+'\nvoid main(){float c=cos(ry),s=sin(ry);');
H('}animated.y=max(.005,animated.y);}','}if(rigActiveV26==1&&group<4.5){vec3 rp,rn;skinV26(pos,norm,group,weight,st,rp,rn);float rigMix=1.-smoothstep(.12,.65,max(duck,attack));animated=mix(animated,rp,rigMix);animN=normalize(mix(animN,rn,rigMix));}animated.y=max(.005,animated.y);}');
H('function drawPart(o,part){',rigSource+'\nfunction drawPart(o,part){');
H('gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);','gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);let rigEnabled=!!(o.motion?.[0]>0&&/^infected[1-5](L[1-3])?$/.test(o.k)&&!scare);i1("rigActiveV26",rigEnabled?1:0);if(rigEnabled){let st=o.motion[0]-1,cycle=mode==="lab"?.66+st*.045:.82+st*.07;if(!o.rigV26)o.rigV26=rigV26(o.motion,o.pose||[0,0,0,0],o.sc,cycle).matrices;gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);}');
H('MATERIAL LAB · V25','SKELETAL MOTION · V26');
H('K 보행 · J 숙이기','K 보행 · J 숙이기 · 24관절 리그');
if(!server.includes("version:25,build:'25.0'"))throw Error('V25 health');
server=server.replace("version:25,build:'25.0'","version:26,build:'26.0'").replace('materialAtlas:4096','materialAtlas:4096,rig:26,joints:24');
let cases=0,feet=0,maxErr=0;for(let st=0;st<5;st++)for(let p=0;p<96;p++)for(let move of [0,.5,1,1.45])for(let duck of [0,.2,1]){
 let r=rigV26([st+1,p*Math.PI/48,move,p*.03],[duck,0,0,0],[.73+.03*st,.82,.73+.03*st],.82+.07*st);
 if(r.matrices.length!==24*16||r.matrices.some(x=>!Number.isFinite(x))||r.parents.some((v,i)=>v>=i))throw Error('Invalid skeletal transform');
 for(let f of r.feet){if(f.reachable){let err=Math.hypot(...f.actual.map((v,i)=>v-f.target[i])); // X is deliberately preserved by sagittal-plane IK; rest lateral offsets are included.
 if(err>.00001)throw Error('IK target error '+err);maxErr=Math.max(err,maxErr);feet++;}}cases++;
}
if(original!==meshData())throw Error('V25 assets changed');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V26 stage 4: 24 hierarchical joints, GPU matrix skinning; '+cases+' pose samples; '+feet+' reachable foot targets, max error '+maxErr+'; V25 assets SHA256 unchanged '+original+'; legacy deep crouch and scare retained; JS syntax OK');
})();
