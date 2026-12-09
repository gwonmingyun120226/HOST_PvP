(function v23(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('ASYMMETRIC SUIT · V23'))return;
if(!html.includes('CONTAINMENT SUIT · V22'))throw Error('V22 required');
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const baseLimit=meta.mats.length-6,suit=baseLimit,yoke=baseLimit+1,edge=baseLimit+2,webbing=baseLimit+3,patch=baseLimit+4;
if(meta.mats[suit].name!=='bio_cloth'||meta.mats[yoke].name!=='bio_cloth'||meta.mats[patch].name!=='bio_cloth')throw Error('V22 garment slots missing');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),TAU=Math.PI*2;
function norm(x,y,z){let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}
function raw(p){let vb=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),ib=Buffer.from(src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));return [new Float32Array(vb.buffer,vb.byteOffset,vb.length/4),new Uint32Array(ib.buffer,ib.byteOffset,ib.length/4)];}
function shape(v,st){for(let j=0;j<v.length;j+=8){let x=v[j],y=v[j+1],z=v[j+2],g=v[j+6];if(x>=-.12||y<1.00||y>1.78||!((g>1.5&&g<2.5)||(g<.5&&x<-.22)))continue;
 // Flatten only the covered shoulder's extra protrusions, keeping the other shoulder and hands untouched.
 let f=sm(1.00,1.19,y)*(1-sm(1.71,1.78,y))*sm(.16,.25,-x),lim=.37+.024*st,back=-.115-.010*st,dx=x< -lim?f*.86*(-lim-x):0,dz=z<back?f*.76*(back-z):0;
 v[j]+=dx;v[j+2]+=dz;let nx=v[j+3]/(dx?1-.86*f:1),ny=v[j+4],nz=v[j+5]/(dz?1-.76*f:1);v.set(norm(nx,ny,nz),j+3);}
 return v;}
function isBody(p){return p[0]<baseLimit&&/^bio_/.test(meta.mats[p[0]].name);}
function armPoint(v,j){return v[j]<-.125&&v[j+6]>1.5&&v[j+6]<2.5&&v[j+1]>1.045&&v[j+1]<1.78;}
const fits=[];
function makeFit(st){let model=meta.models['infected'+(st+1)],pts=[];for(let p of model.parts)if(isBody(p)){let [v]=raw(p);shape(v,st);for(let j=0;j<v.length;j+=8)if(armPoint(v,j))pts.push([v[j],v[j+1],v[j+2]]);}
 if(pts.length<200)throw Error('Shoulder fit missing '+st);
 const bottom=1.12-.008*st,maxY=Math.max(...pts.map(p=>p[1])),top=maxY+.025;
 let rows=32,profile=[];
 for(let r=0;r<=rows;r++){let y=mix(bottom,top,r/rows),q=pts.filter(p=>Math.abs(p[1]-y)<.048);if(!q.length)q=pts.filter(p=>p[1]>maxY-.06);let xs=q.map(p=>p[0]),zs=q.map(p=>p[2]),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs),cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,rx=Math.max(.023,(maxX-minX)/2),rz=Math.max(.023,(maxZ-minZ)/2),ratio=Math.max(1,...q.map(p=>Math.hypot((p[0]-cx)/rx,(p[2]-cz)/rz)));
  rx=rx*ratio+.015;rz=rz*ratio+.015;
  if(r===rows){rx=.006;rz=.006;}profile.push([cx,cz,rx,rz]);}
 // Use a single shared fit across every LOD. Adjacent ring bounds are conservatively blended.
 for(let r=1;r<rows;r++){let q=profile[r],p=profile[r-1],k=profile[r+1];q[2]=Math.max(q[2],.60*q[2]+.20*p[2]+.20*k[2]);q[3]=Math.max(q[3],.60*q[3]+.20*p[3]+.20*k[3]);}
 function ring(y){let u=clamp((y-bottom)/(top-bottom))*rows,i=Math.min(rows-1,Math.floor(u)),f=u-i;return profile[i].map((v,k)=>mix(v,profile[i+1][k],f));}
 // Verify the conservative sleeve cross-section covers the actual upper arm points in rest pose.
 let covered=0,tested=0;for(let p of pts){if(p[1]<bottom+.015||p[1]>maxY-.012)continue;let [cx,cz,rx,rz]=ring(p[1]);tested++;if(Math.hypot((p[0]-cx)/rx,(p[2]-cz)/rz)<=1.02)covered++;}
 if(!tested||covered/tested<.94)throw Error('Sleeve fit coverage '+st+' '+covered+'/'+tested);
 return {bottom,top,maxY,ring,covered,tested};}
for(let st=0;st<5;st++)fits.push(makeFit(st));
function sleeve(st,lod){const f=fits[st],{bottom,top,ring}=f,batches=new Map();
 function batch(m){if(!batches.has(m))batches.set(m,{v:[],i:[]});return batches.get(m);}
 function weight(x,y){return sm(.125,.245,-x)*(.74+.26*(1-sm(1.48,1.67,y)));}
 function emit(m,point,rows,cols,normalHint){let o=batch(m),base=o.v.length/8;for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){let u=r/rows,t=k/cols,p=point(u,t),A=point(u+.0001,t),B=point(u,t+.0001),ax=A[0]-p[0],ay=A[1]-p[1],az=A[2]-p[2],bx=B[0]-p[0],by=B[1]-p[1],bz=B[2]-p[2],N=norm(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx),h=normalHint(p,u,t);if(N[0]*h[0]+N[1]*h[1]+N[2]*h[2]<0)N=N.map(v=>-v);o.v.push(...p,...N,2,weight(p[0],p[1]));}
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){let a=base+r*(cols+1)+k,c=a+cols+1;o.i.push(a,a+1,c,a+1,c+1,c);}}
 function p(y,t,extra=0){let [cx,cz,rx,rz]=ring(y),fold=(.0032*Math.sin(y*74+Math.sin(t*2)*2)+.002*Math.sin(y*105-t*4))*G(y,bottom+.055,.12)*(1-sm(top-.075,top,y));return [cx+Math.cos(t)*(rx+extra+fold),y,cz+Math.sin(t)*(rz+extra+fold)];}
 const out=(P,u,t)=>{let r=ring(P[1]);return [P[0]-r[0],.08,P[2]-r[1]];};
 const tube=(m,lo,hi,ta,tb,R,C,ex=0)=>emit(m,(u,t)=>p(mix(lo,hi,u),mix(ta,tb,t),ex),R,C,out);
 let R=[42,24,14,9][lod],C=[72,44,28,20][lod];
 tube(suit,bottom,top,0,TAU,R,C,.006);
 emit(suit,(u,t)=>{let [cx,cz]=ring(top),r=.012*u;return [cx+r*Math.cos(t*TAU),top,cz+r*Math.sin(t*TAU)];},2,C,()=>[0,1,0]);
 emit(webbing,(u,t)=>p(bottom,t*TAU,mix(-.007,.014,u)),3,C,()=>[0,-1,0]);
 // Rounded closed shoulder dome and raised shoulder seam, reinforced upper-arm panel and sleeve cuff.
 const shoulderY=top-.09;
 tube(yoke,shoulderY-.016,shoulderY+.024,0,TAU,5,C,.012);
 tube(edge,shoulderY+.016,shoulderY+.024,0,TAU,2,C,.016);
 tube(webbing,bottom,bottom+.041,0,TAU,5,C,.014);
 tube(edge,bottom+.033,bottom+.043,0,TAU,2,C,.018);
 tube(yoke,bottom+.065,Math.min(bottom+.22,shoulderY-.025),.44,2.70,Math.max(5,R>>2),Math.max(12,C>>1),.013);
 // Identification stripe on the outward-facing portion of the sleeve (negative x).
 tube(patch,bottom+.105,bottom+.127,2.75,3.53,3,Math.max(8,C>>3),.019);
 tube(webbing,bottom+.128,bottom+.134,2.75,3.53,2,Math.max(8,C>>3),.020);
 // Continuous shoulder yoke: bridge collar and sleeve across the clavicle, with a raised seam.
 const shoulder=ring(top-.075),outer=shoulder[0]-.025,neckY=1.51+.007*st;
 function bridge(u,t,extra=0){let theta=mix(-Math.PI/2,Math.PI/2,t),x=mix(-.067-.006*st,outer,u),cy=mix(neckY,top-.010,u),w=mix(.083+.005*st,shoulder[3]+.012,u),z=mix(.004,shoulder[1],u)+w*Math.sin(theta),drop=mix(.070,.15,u),y=cy-drop*(1-Math.cos(theta))+.004*Math.sin(u*Math.PI)*Math.cos(theta*2)+extra;return [x,y,z];}
 emit(yoke,(u,t)=>bridge(u,t,.006),Math.max(12,R>>1),Math.max(18,C>>1),(p,u,t)=>[0,Math.cos((t-.5)*Math.PI),Math.sin((t-.5)*Math.PI)]);
 emit(edge,(u,t)=>bridge(u,mix(.46,.54,t),.012),Math.max(10,R>>1),3,()=>[0,1,0]);
 if(lod<=1)for(let i=0;i<12;i++){let y=bottom+.008+i*.0025;tube(edge,y,y+.0009,2.75,3.53,1,6,.020);}
 return [...batches].map(([m,o])=>[m,new Float32Array(o.v),new Uint32Array(o.i)]);
}
let chunks=[],offset=0,models={},counts={},extras={};
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
function compact(v,indices){let map=new Int32Array(v.length/8).fill(-1),out=new Float32Array(v.length),i=new Uint32Array(indices.length),n=0;for(let j=0;j<i.length;j++){let k=indices[j];if(map[k]===-1){map[k]=n;out.set(v.subarray(k*8,k*8+8),n*8);n++;}i[j]=map[k];}return [out.slice(0,n*8),i];}
function unchanged(p){return pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));}
for(let [name,m] of Object.entries(meta.models)){let q=/^infected([1-5])(?:L([1-3]))?$/.exec(name);if(!q){models[name]={...m,parts:m.parts.map(unchanged)};continue;}
 let st=+q[1]-1,lod=+(q[2]||0),f=fits[st],parts=[],min=m.min.slice(),max=m.max.slice();
 for(let p of m.parts){if(!isBody(p)){parts.push(unchanged(p));continue;}let [v,i]=raw(p);shape(v,st);let clothFaces=[],other=[];for(let j=0;j<i.length;j+=3){let ids=[i[j],i[j+1],i[j+2]],cover=ids.every(k=>{let o=k*8;return v[o]<-.135&&v[o+1]>f.bottom-.015&&v[o+1]<f.top+.005&&v[o+6]>1.5&&v[o+6]<2.5;});(cover?clothFaces:other).push(...ids);}
 if(!clothFaces.length){parts.push(pack(p[0],v,i));continue;}if(other.length)parts.push(pack(p[0],...compact(v,other)));parts.push(pack(suit,...compact(v,clothFaces)));
 }
 let extra=0;for(let [m,v,i] of sleeve(st,lod)){if(!i.length||v.some(x=>!Number.isFinite(x))||i.some(x=>x>=v.length/8))throw Error('Invalid sleeve '+name);for(let j=0;j<v.length;j+=8)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[j+k]);max[k]=Math.max(max[k],v[j+k]);}parts.push(pack(m,v,i));extra+=i.length/3;}
 let count=parts.reduce((a,p)=>a+p[3]/3,0);if(extra<400||count>155000||max[1]>m.max[1]+.025||min[1]<m.min[1]-.025)throw Error('Sleeve bounds '+name+' '+JSON.stringify({extra,min,max}));
 models[name]={...m,parts,min,max};(counts['infected'+(st+1)]||=[])[lod]=count;(extras['infected'+(st+1)]||=[])[lod]=extra;
}
for(let c of Object.values(counts))if(c.some((v,i)=>i>0&&v>=c[i-1]))throw Error('Non-decreasing LOD '+c);
meta.models=models;meta.infectedLOD=counts;meta.infectedArt={...meta.infectedArt,shoulderSleeve:'negative-X fitted closed shoulder sleeve, collar yoke, cuff and asymmetric silhouette',sleeveTriangles:extras};
const h=Buffer.from(JSON.stringify(meta)),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);html=html.slice(0,a)+zlib.gzipSync(Buffer.concat([pre,h,...chunks]),{level:3}).toString('base64')+html.slice(b);
html=html.replace('CONTAINMENT SUIT · V22','ASYMMETRIC SUIT · V23');
if(!/version:22,build:'22\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V22 health missing');
server=server.replace(/version:22,build:'22\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:23,build:'23.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts)).replace('suit:22','suit:23');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V23 stage 1: sleeve fit '+JSON.stringify(fits.map(f=>({coverage:f.covered/f.tested,points:f.tested})))+'; garment triangles '+JSON.stringify(extras)+'; final LOD '+JSON.stringify(counts)+'; JS syntax OK; gameplay unchanged');
})();
