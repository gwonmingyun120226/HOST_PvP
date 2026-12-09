(function buildV22(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('CONTAINMENT SUIT · V22'))return;
if(!html.includes('MEDICAL RECOVERY · V21'))throw Error('V21 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V22 anchor '+a.slice(0,120));html=html.replace(a,()=>b);}
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const mat=Object.fromEntries(meta.mats.map((m,i)=>[m.name,i])),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2,sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),normal=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l);};
const cloth=meta.mats[mat.bio_cloth],shell=meta.mats[mat.bio_shell];
function material(base,color,rough,metal=0){let id=meta.mats.length;meta.mats.push({...base,col:[...color,1],rough,metal});return id;}
// Distinct material slots keep fabric, reinforced panels and hardware visually legible.
const suit=material(cloth,[.115,.139,.132],.86),yoke=material(cloth,[.057,.076,.077],.89),edge=material(cloth,[.163,.175,.144],.84),webbing=material(cloth,[.043,.053,.05],.90),patch=material(cloth,[.35,.265,.085],.83),hardware=material(shell,[.14,.16,.15],.51,.30);
Object.assign(meta.mats[mat.bio_skin],{col:[.275,.248,.209,1],rough:.56});Object.assign(shell,{col:[.047,.065,.058,1],rough:.45});Object.assign(cloth,{col:[.084,.11,.105,1],rough:.86});
const technicalFabric=JSON.parse(fs.readFileSync(path.join(__dirname,'technical-fabric-v22.json'),'utf8'));
const texIds=technicalFabric.images.map(q=>{let b=Buffer.from(q.data,'base64');if(b.readUInt32BE(16)!==256||b.readUInt32BE(20)!==256)throw Error('Invalid technical fabric texture');let i=meta.images.length;meta.images.push('data:image/png;base64,'+q.data);return i;});
for(let id of [mat.bio_cloth,suit,yoke,edge,webbing,patch])Object.assign(meta.mats[id],{tex:texIds[0],normal:texIds[1],etex:texIds[2],emit:[0,0,0],strength:0});
function raw(p){let vb=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),ib=Buffer.from(src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));return [new Float32Array(vb.buffer,vb.byteOffset,vb.length/4),new Uint32Array(ib.buffer,ib.byteOffset,ib.length/4)];}
let chunks=[],offset=0,models={},counts={},added={};
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
function pct(q,t,f){if(!q.length)return f;q.sort((a,b)=>a-b);return q[Math.floor(t*(q.length-1))];}
function tailor(m,st,lod){
 // Use the actual torso vertex envelope, not a fixed cylinder. Retain the stage-specific shoulder mutation.
 let pts=[];for(let p of m.parts){let name=meta.mats[p[0]].name;if(name!=='bio_skin'&&name!=='bio_cloth'&&name!=='bio_fiber')continue;let [v]=raw(p);for(let j=0;j<v.length;j+=8){let x=v[j],y=v[j+1],z=v[j+2],g=v[j+6];if(g<.5&&y>.91&&y<1.57&&Math.abs(x)<.29+.015*st)pts.push([x,y,z]);}}
 if(pts.length<50)throw Error('Insufficient garment fit points');
 const H=1.51+.007*st,L=.945,levels=Array.from({length:17},(_,i)=>mix(L,H,i/16)),profile=levels.map(y=>{
  let p=pts.filter(q=>Math.abs(q[1]-y)<.052);
  let width=pct(p.map(q=>Math.abs(q[0])),.96,.19+.009*st),front=pct(p.map(q=>q[2]),.96,.135+.009*st),back=pct(p.map(q=>q[2]),.04,-.105-.006*st);
  let neck=sm(1.40,H,y);width=clamp(width,.128,.285+.015*st);front=clamp(front,.09,.25);back=clamp(back,-.24,-.065);
  return [mix(width+.022,.080+.008*st,neck*.95),mix(front+.018,.068+.009*st,neck*.94),mix(back-.018,-.078-.006*st,neck*.90)];
 });
 // Smooth section transitions without changing the fitted garment size.
 for(let j=1;j<profile.length-1;j++)profile[j]=profile[j].map((x,k)=>.65*x+.175*(profile[j-1][k]+profile[j+1][k]));
 function radii(y){let t=clamp((y-L)/(H-L))*16,i=Math.min(15,Math.floor(t)),f=t-i;return profile[i].map((x,k)=>mix(x,profile[i+1][k],f));}
 function point(y,t,extra=0){let [rx,f,b]=radii(y),c=(f+b)*.5,rz=(f-b)*.5,s=Math.sin(t),co=Math.cos(t);
  let fold=(.0045*Math.sin(y*64+2.8*Math.sin(t*2))+.003*Math.sin(y*113-t*5))*(.3+.7*G(y,1.02,.17))+.0025*Math.sin(t*9+y*26);
  let flare=(1-sm(L,L+.055,y))*.012;let x=s*(rx+fold+extra+flare),z=c+co*(rz+fold+extra+flare);return [x,y,z];}
 let batches=new Map();function batch(m){if(!batches.has(m))batches.set(m,{v:[],i:[]});return batches.get(m);}
 function surface(m,ya,yb,ta,tb,rows,cols,extra=0,omit=null){let g=batch(m),o=g.v.length/8;for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){let y=mix(ya,yb,r/rows),t=mix(ta,tb,k/cols),p=point(y,t,extra),du=point(y,t+.0004,extra).map((v,i)=>v-p[i]),dv=point(y+.0004,t,extra).map((v,i)=>v-p[i]),no=normal([dv[1]*du[2]-dv[2]*du[1],dv[2]*du[0]-dv[0]*du[2],dv[0]*du[1]-dv[1]*du[0]]);if(no[0]*Math.sin(t)+no[2]*Math.cos(t)<0)no=no.map(x=>-x);g.v.push(...p,...no,0,1);}
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){if(omit&&omit(mix(ya,yb,(r+.5)/rows),mix(ta,tb,(k+.5)/cols)))continue;let i=o+r*(cols+1)+k;g.i.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);}}
 let rows=[44,26,15,10][lod],cols=[80,52,32,24][lod];
 // Expose just the asymmetrically affected shoulder; the abdomen stays clothed at every stage.
 let damaged=(y,t)=>{let angle=((t+Math.PI)%TAU+TAU)%TAU-Math.PI;return st>0&&angle>.48&&angle<1.57&&y>1.385-st*.012+.013*Math.sin(angle*21);};
 surface(suit,L,H,-Math.PI,Math.PI,rows,cols,.006,damaged);
 // Raised shoulder yoke, stand collar, double-stitched zipper placket, reinforced hem.
 surface(yoke,1.365,H,-Math.PI,Math.PI,Math.max(5,rows>>2),cols,.013,damaged);
 surface(edge,H-.027,H,-Math.PI,Math.PI,3,cols,.022,damaged);
 surface(webbing,L+.006,L+.062,-Math.PI,Math.PI,5,cols,.019);
 surface(edge,L+.064,1.365,-.042,.042,Math.max(8,rows>>1),3,.023);
 surface(webbing,L+.067,1.362,-.016,.016,Math.max(8,rows>>1),2,.028);
 // Padded fabric pockets and pocket flaps are separate layered surfaces.
 for(let side of [-1,1]){let lo=side<0?-.94:.27,hi=side<0?-.27:.94;
  if(side>0&&st>=3)hi=.69;
  surface(yoke,1.205,1.345,lo,hi,Math.max(5,rows>>2),Math.max(8,cols>>3),.018);
  surface(edge,1.326,1.356,lo-.02,hi+.02,3,Math.max(8,cols>>3),.024);
  surface(edge,1.207,1.218,lo,hi,2,Math.max(8,cols>>3),.024);
 }
 // Identification patch, faded industrial warning stripe and buckle.
 surface(patch,1.289,1.310,-.78,-.39,3,12,.027);
 surface(webbing,1.309,1.314,-.78,-.39,2,12,.028);
 surface(hardware,L+.017,L+.053,-.14,.14,3,8,.036);
 surface(webbing,L+.026,L+.044,-.096,.096,2,6,.039);
 if(lod<=1){for(let j=0;j<13;j++){let y=1.065+j*.022;surface(hardware,y,y+.003,-.021,.021,1,2,.031);}for(let j=0;j<9;j++){let t=-.92+j*.069;surface(edge,1.219,1.222,t,t+.022,1,2,.027);}}
 return [...batches].map(([m,g])=>[m,new Float32Array(g.v),new Uint32Array(g.i)]);
}
for(let [name,m] of Object.entries(meta.models)){
 let match=/^infected([1-5])(?:L([1-3]))?$/.exec(name);
 let parts=m.parts.map(p=>pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1])));
 if(!match){models[name]={...m,parts};continue;}let st=+match[1]-1,lod=+(match[2]||0),extra=0,min=m.min.slice(),max=m.max.slice();
 for(let [material,v,i] of tailor(meta.models['infected'+(st+1)],st,lod)){if(v.some(x=>!Number.isFinite(x))||i.some(x=>x>=v.length/8))throw Error('Invalid garment '+name);for(let j=0;j<v.length;j+=8)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[j+k]);max[k]=Math.max(max[k],v[j+k]);}parts.push(pack(material,v,i));extra+=i.length/3;}
 let total=parts.reduce((s,p)=>s+p[3]/3,0);if(extra<700||max[1]>m.max[1]+.01||min[1]<m.min[1]-.01)throw Error('Garment envelope '+name+' '+extra);
 models[name]={...m,parts,min,max};(counts['infected'+(st+1)]||=[])[lod]=total;(added['infected'+(st+1)]||=[])[lod]=extra;
}
for(let [name,c] of Object.entries(counts))if(c.some((v,i)=>i>0&&v>=c[i-1])||c[0]>145000)throw Error('Invalid LOD '+name+':'+c);
meta.models=models;meta.infectedLOD=counts;meta.infectedArt={...meta.infectedArt,suit:'independent fitted protective jacket, layered pockets, collar, waist webbing and hardware',garmentTriangles:added,fabricMaps:'Microsoft CC0 SheenCloth 256px tiled PBR'};
const h=Buffer.from(JSON.stringify(meta)),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);html=html.slice(0,a)+zlib.gzipSync(Buffer.concat([pre,h,...chunks]),{level:3}).toString('base64')+html.slice(b);
H('MEDICAL RECOVERY · V21','CONTAINMENT SUIT · V22');
H('opacity:0;z-index:5;background:radial-gradient(ellipse,transparent 24%,#17040499 68%,#050000 100%);box-shadow:inset 0 0 80px #781313','opacity:0;z-index:9999;background:#000;box-shadow:none');
// Attack length, camera and mouth use the same extension. Preserve the dental socket binding.
H("len=.035+.29*extension","len=.035+.43*extension");
H("let minimum=Math.max(bound+.16,tipZ+.17),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.04)/.80));","let contact=ease((t-1.22)/.28),minimum=Math.max(bound+.16,tipZ+(.17-.125*contact)),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.04)/.80));");
H("r=.030+.025*ext,len=.035+.29*ext;","r=.030+.071*ext,len=.035+.43*ext;");
H("String(ease((c.t-1.72)/.20))","String(c.t>=1.62?1:Math.max(.12*ease(c.t/.35),ease((c.t-1.35)/.08)))");
H("c.t>=1.72?'#020303':'radial-gradient(ellipse,transparent 42%,#14080888 80%,#050000 100%)'","c.t>=1.62?'#000':c.t>=1.35?mouthCoverV22(c.t):'radial-gradient(ellipse,transparent 42%,#08070666 82%,#000 100%)'");
H("function advanceScare(dt){","function mouthCoverV22(t){let u=ease((t-1.35)/.27),r=2+106*u;return 'radial-gradient(circle farthest-corner at 50% 50%, #000 0%, #000 '+r+'%, #17120d '+(r+1.8)+'%, #070605 '+(r+4)+'%, transparent '+(r+9)+'%)';}\nfunction advanceScare(dt){");

H("if(hasNorm==1){vec3 dp1=dFdx(wp)","if(hasNorm==1&&bioKind!=5){vec3 dp1=dFdx(wp)");
H("void main(){if(pickPass>0)","vec3 fabricNormal(vec3 N,vec2 uv){vec3 a=dFdx(wp),b=dFdy(wp);vec2 x=dFdx(uv),y=dFdy(uv);vec3 T=cross(b,N)*x.x+cross(N,a)*y.x,B=cross(b,N)*x.y+cross(N,a)*y.y;float l=max(dot(T,T),dot(B,B));vec3 q=texture(normTex,uv).xyz*2.-1.;return l>1e-12?normalize(mat3(T*inversesqrt(l),B*inversesqrt(l),N)*vec3(q.xy*.57,max(.05,q.z))):N;}void main(){if(pickPass>0)");
H("float tiling=bioKind==5?1.8:1.4;detailSample=texture(baseTex,bp.yz*tiling).rgb*blend.x+texture(baseTex,bp.xz*tiling).rgb*blend.y+texture(baseTex,bp.xy*tiling).rgb*blend.z;b.rgb*=mix(.64,1.34,detailSample.r);detailRough=(detailSample.g-.52)*.38;","float tiling=bioKind==5?28.:1.4;vec2 u0=bp.yz*tiling,u1=bp.xz*tiling,u2=bp.xy*tiling;detailSample=texture(baseTex,u0).rgb*blend.x+texture(baseTex,u1).rgb*blend.y+texture(baseTex,u2).rgb*blend.z;if(bioKind==5){float lum=dot(detailSample,vec3(.2126,.7152,.0722));b.rgb*=mix(.64,1.36,lum);if(hasNorm==1)n=normalize(fabricNormal(n,u0)*blend.x+fabricNormal(n,u1)*blend.y+fabricNormal(n,u2)*blend.z);if(hasEmit==1){vec3 orm=texture(emTex,u0).rgb*blend.x+texture(emTex,u1).rgb*blend.y+texture(emTex,u2).rgb*blend.z;detailRough=(orm.g-.6)*.25;b.rgb*=mix(.82,1.,orm.r);}detailSample.b=.5;}else{b.rgb*=mix(.64,1.34,detailSample.r);detailRough=(detailSample.g-.52)*.38;}");
H("hh=weave*.00055+folds*.0015+med*.001;","hh=weave*.00014+folds*.00085+med*.00055;");

// Add subtle face fill and soft material response only to infected shading; environment unaffected.
H("if(bioKind>0&&bioKind<6){col+=b.rgb*(.115+.13*pow(1.-ndv,2.));}","if(bioKind>0&&bioKind<6){float rim=pow(1.-ndv,2.);col+=b.rgb*(.12+.10*rim);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.15,.065,.037)*thin;}}");
if(!/version:21,build:'21\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V21 health anchor');
server=server.replace(/version:21,build:'21\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:22,build:'22.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts)).replace("sculptPass:19","sculptPass:19,suit:22");
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);
new vm.Script(server);
// Test all three points of the new full-screen transition mathematically.
let body=html.slice(html.indexOf('function mouthCoverV22'),html.indexOf('function advanceScare'));
let test={ease:x=>{x=clamp(x);return x*x*(3-2*x)}};vm.createContext(test);vm.runInContext(body+';globalThis.cover=mouthCoverV22;',test);
if(!test.cover(1.35).includes('#000 2%')||!test.cover(1.62).includes('#000 108%'))throw Error('Mouth cover timeline');
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);console.log('HOST V22 validated independent garment meshes '+JSON.stringify(added)+'; final LOD '+JSON.stringify(counts)+'; full-black mouth cover at 1.62s; JS syntax OK');
})();
