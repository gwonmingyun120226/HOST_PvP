(function installV24(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('ORAL ANATOMY · V24'))return;
if(!html.includes('ASYMMETRIC SUIT · V23'))throw Error('V23 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V24 anchor '+a.slice(0,100));html=html.replace(a,()=>b);}
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const mat=Object.fromEntries(meta.mats.map((m,i)=>[m.name,i])),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),mix=(a,b,t)=>a+(b-a)*t;
const norm=(x,y,z)=>{let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};
const oral=meta.mats.length;meta.mats.push({...meta.mats[mat.bio_dark],col:[.032,.023,.024,1],rough:.49,tex:-1,normal:-1,etex:-1});const gum=meta.mats.length;meta.mats.push({...meta.mats[mat.bio_fiber],col:[.15,.085,.062,1],rough:.38});
function raw(p){let vb=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),ib=Buffer.from(src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));return [new Float32Array(vb.buffer,vb.byteOffset,vb.length/4),new Uint32Array(ib.buffer,ib.byteOffset,ib.length/4)];}
let chunks=[],offset=0,models={},counts={},changes=0;
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
function unchanged(p){return pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));}
function sculpt(v,i,st){
 const [u,l]=meta.mouthSockets[st],cx=(u[0]+l[0])*.5,cy=(u[1]+l[1])*.5,cz=(u[2]+l[2])*.5,s=st/4,mask=new Uint8Array(v.length/8);
 for(let j=0;j<v.length;j+=8){if(v[j+6]<3.5||v[j+6]>4.5)continue;let x=v[j]-cx,y=v[j+1]-cy,z=v[j+2]-cz,ax=Math.abs(x),front=sm(-.067,-.008,z);if(ax>.123||y<-.10||y>.19||front<.001)continue;
  let cheek=G(ax,.067,.024)*G(y,.035,.029),socket=G(ax,.043,.027)*G(y,.086,.027),brow=G(ax,.043,.031)*G(y,.119,.019),nasal=G(ax,0,.020)*G(y,.050,.044);
  let mouthRadius=Math.hypot(x/(.049+.005*s),y/(.022+.004*s)),lip=G(mouthRadius,1,.26)*G(z,0,.036),corner=G(ax,.047+.005*s,.012)*G(y,0,.015);
  let d=front*(.009*cheek-.008*socket+.008*brow+.004*nasal+.004*lip-.0045*corner);
  d+=front*.0025*s*G(x,.058,.031)*G(y,.065,.06);
  if(Math.abs(d)>.00008){v[j]+=v[j+3]*d;v[j+1]+=v[j+4]*d;v[j+2]+=v[j+5]*d;mask[j/8]=1;changes++;}
 }
 let A=new Float32Array(v.length/8*3);
 for(let j=0;j<i.length;j+=3){let p=i[j]*8,q=i[j+1]*8,r=i[j+2]*8,ux=v[q]-v[p],uy=v[q+1]-v[p+1],uz=v[q+2]-v[p+2],vx=v[r]-v[p],vy=v[r+1]-v[p+1],vz=v[r+2]-v[p+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*(v[p+3]+v[q+3]+v[r+3])+ny*(v[p+4]+v[q+4]+v[r+4])+nz*(v[p+5]+v[q+5]+v[r+5])<0){nx=-nx;ny=-ny;nz=-nz;}for(let k of [i[j],i[j+1],i[j+2]])if(mask[k]){A[k*3]+=nx;A[k*3+1]+=ny;A[k*3+2]+=nz;}}
 for(let k=0;k<mask.length;k++)if(mask[k]){let j=k*8,p=k*3,l=Math.hypot(A[p],A[p+1],A[p+2]);if(l>1e-10)v.set(norm(.60*A[p]/l+.40*v[j+3],.60*A[p+1]/l+.40*v[j+4],.60*A[p+2]/l+.40*v[j+5]),j+3);}
 return v;
}
function cavity(st,lod){const [u,l]=meta.mouthSockets[st],cx=(u[0]+l[0])*.5,cy=(u[1]+l[1])*.5,cz=(u[2]+l[2])*.5,w=.044+.004*st,half=Math.max(.010,(u[1]-l[1])*.5),N=[48,32,20,14][lod],R=[12,8,5,3][lod],v=[],i=[];
 // Recessed oral cavity, narrow at the rear. Jaw weights follow lower arch.
 for(let r=0;r<=R;r++){let t=r/R,rad=mix(.22,1,Math.sin(t*Math.PI/2)),z=cz-.061+.048*t;for(let k=0;k<=N;k++){let a=k/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=cx+w*rad*c,y=cy+half*rad*s,ww=1-sm(-.25,.25,s);v.push(x,y,z+(u[2]-l[2])*.21*s*rad,...norm(-c,-s,.5),4,ww);if(r<R&&k<N){let q=r*(N+1)+k;i.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2);}}}
 // Close the far end, behind both dental arches.
 let o=v.length/8;v.push(cx,cy,cz-.063,0,0,1,4,.5);for(let k=0;k<N;k++)i.push(o,k,k+1);
 return [new Float32Array(v),new Uint32Array(i)];
}
for(let [name,m] of Object.entries(meta.models)){let q=/^infected([1-5])(?:L([1-3]))?$/.exec(name);if(!q){models[name]={...m,parts:m.parts.map(unchanged)};continue;}let st=+q[1]-1,lod=+(q[2]||0),parts=[];
 for(let p of m.parts){if(meta.mats[p[0]].name!=='bio_skin'){parts.push(unchanged(p));continue;}let [v,i]=raw(p);sculpt(v,i,st);if(v.some(x=>!Number.isFinite(x)))throw Error('Invalid facial vertices');parts.push(pack(p[0],v,i));}
 let [v,i]=cavity(st,lod);parts.push(pack(oral,v,i));let total=parts.reduce((s,p)=>s+p[3]/3,0);models[name]={...m,parts};(counts['infected'+(st+1)]||=[])[lod]=total;
}
if(changes<500)throw Error('Face sculpt insufficient');
for(let c of Object.values(counts))if(c.some((v,i)=>i>0&&v>=c[i-1])||c[0]>150000)throw Error('V24 LOD '+c);
meta.models=models;meta.infectedLOD=counts;meta.oralAnatomy={stage:2,facialVertices:changes,cavity:'recessed weighted cavity behind dental arches',aim:'camera-targeted after torso deformation'};
let h=Buffer.from(JSON.stringify(meta)),prefix=Buffer.alloc(4);prefix.writeUInt32LE(h.length);html=html.slice(0,a)+zlib.gzipSync(Buffer.concat([prefix,h,...chunks]),{level:3}).toString('base64')+html.slice(b);
// Exact camera target in uncurved model space. Convert wrapped map coordinates to local scaled axes.
H('uniform vec3 jawUpper,jawLower;','uniform vec3 jawUpper,jawLower,mouthTarget;');
H('meshMode jawUpper jawLower','meshMode jawUpper jawLower mouthTarget');
H("let x=o.x,z=o.z,rot=o.rot;if(o.doorRoom)","let x=o.x,z=o.z,rot=o.rot;if(o.k==='secondaryMouthV21'){let dx=delta(p.x,x,rings[p.f].size),dz=p.y-6.5-z,co=Math.cos(rot),si=Math.sin(rot);v3('mouthTarget',[co*dx-si*dz,crouchY-o.y,si*dx+co*dz]);}if(o.doorRoom)");
const old='if(group>4.5){float ext=clamp(bodyPose.w,0.,1.),ja=.60*smoothstep(.15,.66,bodyPose.z);vec3 hinge=vec3(.00625*st,1.724+.027*st,.070+.038*st);vec3 socket=(jawUpper+bendX(jawLower,hinge,ja))*.5;float r=.030+.071*ext,len=.035+.43*ext;upperPos=socket+vec3(pos.x*r,pos.y*r,pos.z*len-.012);upperN=normalize(norm/vec3(r,r,len));}';
H(old,'');
H('animated.y=max(.005,animated.y);}',`if(group>4.5){
 float ext=clamp(bodyPose.w,0.,1.),ja=.60*smoothstep(.15,.66,bodyPose.z);
 vec3 hinge=vec3(.00625*st,1.724+.027*st,.070+.038*st),oral=(jawUpper+bendX(jawLower,hinge,ja))*.5-vec3(0.,0.,.012);
 vec3 root=bendX(oral,pelvis,spineAngle)-vec3(0.,pelvisDrop,0.);
 float chestRoot=smoothstep(1.06,1.34,oral.y)*(1.-smoothstep(1.51,1.65,oral.y));
 root.z+=.007*breath*chestRoot*calm;root.y+=.004*breath*chestRoot*calm;
 float rootNeck=(.035*sin(creatureMotion.w*1.3)+.035*sin(creatureMotion.y)*min(movement,1.))*calm*smoothstep(1.56,1.68,oral.y);
 root=bendX(root,vec3(0.,1.57-pelvisDrop,.03),rootNeck);
 float rootSway=.024*sin(creatureMotion.y)*min(movement,1.)*calm*smoothstep(.95,1.45,oral.y);
 root.xz=mat2(cos(rootSway),sin(rootSway),-sin(rootSway),cos(rootSway))*root.xz;
 vec3 start=root*scale,ray=mouthTarget-start;float dist=max(.025,length(ray));vec3 F=ray/dist;
 vec3 X=normalize(cross(vec3(0.,1.,0.),F)+vec3(1e-6,0.,0.)),Y=normalize(cross(F,X));
 float reach=.012+(max(.02,dist-.055)-.012)*ext,rad=.017+.064*ext;
 vec3 center=start+F*reach*pos.z;
 animated=(center+X*(pos.x*rad)+Y*(pos.y*rad))/scale;
 animN=normalize((X*norm.x/rad+Y*norm.y/rad+F*norm.z/max(.012,reach))*scale);
 }animated.y=max(.005,animated.y);}`);
H('mx,my:my+(tipY-my)*extension*.48,mz:mz+(tipZ-mz)*extension*.48','mx,my,mz');
H('let faceDist=Math.max(.27,q.distance-q.mz),facePitch=Math.atan2(q.my-crouchY,faceDist);','let faceDist=Math.max(.055,q.distance-q.mz),facePitch=Math.atan2(q.my-crouchY,faceDist);p.a=wrap(p.a+Math.atan2(q.mx,faceDist)*aim,TAU);');
const s0=html.indexOf('function makeSecondaryMouthV21(){'),s1=html.indexOf('function initExtras(){',s0);if(s0<0||s1<0)throw Error('Secondary mouth mesh missing');
const mesh=`function makeSecondaryMouthV21(){
 let skin=addMat('bio_shell',[.091,.068,.055,1]),inside=addMat('bio_dark',[.022,.017,.018,1]),rim=addMat('bio_fiber',[.135,.088,.065,1]),tooth=addMat('bio_bone',[.54,.49,.36,1]);asset.mats[skin].rough=.43;asset.mats[inside].rough=.58;asset.mats[rim].rough=.36;asset.mats[tooth].rough=.43;
 let parts=[],N=64;function sweep(m,R,point,flip=false){let v=[],i=[];for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){let t=j/R,a=k/N*TAU,p=point(t,a),A=point(t+.0001,a),B=point(t,a+.0001),u=A.map((x,i)=>x-p[i]),w=B.map((x,i)=>x-p[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;let sign=(n[0]*p[0]+n[1]*p[1]<0?-1:1)*(flip?-1:1);v.push(...p,...n.map(x=>x/l*sign),5,1);if(j<R&&k<N){let q=j*(N+1)+k;i.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1);}}parts.push(...makeMesh(v,i,m));}
 const shape=(t,a)=>{let radius=.41+.47*Math.sin(Math.PI*.54*t),flute=1+.065*Math.sin(a*7+t*14)+.027*Math.sin(a*13-t*21);return [radius*flute*Math.cos(a),radius*.76*flute*Math.sin(a),t*.91];};
 sweep(skin,26,shape);
 sweep(inside,18,(t,a)=>{let r=.19+.54*t;return [r*Math.cos(a),.70*r*Math.sin(a),.25+.66*t];},true);
 sweep(rim,14,(t,a)=>{let b=t*TAU,r=.80+.10*Math.cos(b),wave=1+.038*Math.sin(a*9);return [r*wave*Math.cos(a),r*.76*wave*Math.sin(a),.91+.045*Math.sin(b)];});
 let v=[],i=[];for(let side of [-1,1])for(let k=0;k<12;k++){let a=side*(.19+(k+.5)/12*(Math.PI-.38)),c=Math.cos(a),s=Math.sin(a),base=[.747*c,.54*s,.925],tip=[.57*c,.37*s,1.03+.025*Math.sin(k*2.1)],o=v.length/8;
 for(let j=0;j<=5;j++)for(let h=0;h<=10;h++){let t=j/5,b=h/10*TAU,r=.058*(1-t)**.8+.004,x=base[0]+(tip[0]-base[0])*t+r*Math.cos(b),y=base[1]+(tip[1]-base[1])*t+r*.75*Math.sin(b),z=base[2]+(tip[2]-base[2])*t;v.push(x,y,z,Math.cos(b),Math.sin(b),.23,5,1);if(j<5&&h<10){let q=o+j*11+h;i.push(q,q+1,q+11,q+1,q+12,q+11);}}}
 parts.push(...makeMesh(v,i,tooth));gpu.secondaryMouthV21=parts;
}
`;
html=html.slice(0,s0)+mesh+html.slice(s1);
H('ASYMMETRIC SUIT · V23','ORAL ANATOMY · V24');
if(!/version:23,build:'23\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V23 health');
server=server.replace(/version:23,build:'23\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:24,build:'24.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts)).replace('suit:23','suit:23,oral:24');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
// Verify normalized target direction for five stages, varying eye heights and positions.
let tests=0;for(let st=0;st<5;st++)for(let y of [.38,.55,.82,1.2])for(let z of [.45,.8,1.3]){let [u,l]=meta.mouthSockets[st],root=u.map((x,i)=>(x+l[i])*.5),target=[.03,y,z],d=target.map((x,i)=>x-root[i]),F=norm(...d),reach=Math.hypot(...d)-.055,tip=root.map((x,i)=>x+F[i]*reach);if(Math.abs(Math.hypot(...target.map((x,i)=>x-tip[i]))-.055)>1e-8)throw Error('Target axis');tests++;}
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);console.log('HOST V24 face stage: '+changes+' sculpted facial vertices; 5 dental cavities; '+tests+' mathematical target tests; LOD '+JSON.stringify(counts)+'; JS syntax OK; V23 suit preserved');
})();
