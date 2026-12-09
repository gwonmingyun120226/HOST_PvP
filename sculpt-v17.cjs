'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const dir=__dirname,file=path.join(dir,'HOST_PvP.html');
let html=fs.readFileSync(file,'utf8');
if(html.includes('ANATOMICAL REMASTER · V17'))process.exit(0);
if(!html.includes('INFECTED REMASTER · V16'))throw Error('V16 required');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V17 anchor: '+a.slice(0,100));return s.replace(a,()=>b);};
const anatomy=JSON.parse(fs.readFileSync(path.join(dir,'anatomy-head-v17.json'),'utf8'));
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const mat=Object.fromEntries(meta.mats.map((m,i)=>[m.name,i]));
for(let [name,col,rough] of [['bio_skin',[.245,.236,.213,1],.54],['bio_shell',[.080,.105,.096,1],.40],['bio_fiber',[.145,.111,.096,1],.43],['bio_bone',[.40,.365,.29,1],.50],['bio_cloth',[.075,.087,.081,1],.88],['bio_eye',[.19,.20,.17,1],.22],['bio_dark',[.014,.017,.019,1],.72]])Object.assign(meta.mats[mat[name]],{col,rough});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l);},mouth=[[0,1.697,.188],[.00625,1.717,.230],[.0125,1.741,.271],[.01875,1.771,.308],[.025,1.805,.341]];
let chunks=[],offset=0,models={},counts={};
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
function read(p){let v=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),i=Buffer.from(src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));return [new Float32Array(v.buffer,v.byteOffset,v.length/4),new Uint32Array(i.buffer,i.byteOffset,i.length/4)];}
const mean=vs=>vs.reduce((r,p)=>r.map((x,i)=>x+p[i]/vs.length),[0,0,0]);
function subdiv({v,f}){
 let facePoints=f.map(q=>mean(q.map(i=>v[i]))),adj=Array.from({length:v.length},()=>[]),edge=new Map(),incident=Array.from({length:v.length},()=>[]);
 const ek=(x,y)=>x<y?x+':'+y:y+':'+x;
 for(let j=0;j<f.length;j++){let q=f[j];for(let k=0;k<q.length;k++){let x=q[k],y=q[(k+1)%q.length],key=ek(x,y);adj[x].push(j);if(!edge.has(key)){edge.set(key,{x,y,fs:[]});incident[x].push(key);incident[y].push(key);}edge.get(key).fs.push(j);}}
 let w=v.map((p,i)=>{let edges=incident[i],bd=edges.filter(k=>edge.get(k).fs.length===1).map(k=>{let e=edge.get(k);return v[e.x===i?e.y:e.x];});if(bd.length===2)return p.map((x,j)=>.75*x+.125*(bd[0][j]+bd[1][j]));let N=adj[i].length;if(N<3)return p.slice();let F=mean(adj[i].map(j=>facePoints[j])),R=mean(edges.map(k=>{let e=edge.get(k);return mean([v[e.x],v[e.y]]); }));return p.map((x,j)=>(F[j]+2*R[j]+(N-3)*x)/N);});
 for(let e of edge.values()){e.id=w.length;w.push(mean([v[e.x],v[e.y],...e.fs.map(j=>facePoints[j])]));}
 let fp=w.length;w.push(...facePoints);let q=[];for(let j=0;j<f.length;j++){let z=f[j];for(let k=0;k<z.length;k++){let x=z[k],y=z[(k+1)%z.length],p=z[(k+z.length-1)%z.length];q.push([x,edge.get(ek(x,y)).id,fp+j,edge.get(ek(p,x)).id]);}}return {v:w,f:q};
}
const hi=Object.fromEntries(Object.entries(anatomy.groups).map(([k,q])=>[k,subdiv(q)]));
function sculpt(st,lod,maxY){
 const [cx,cy,cz]=mouth[st],s=st/4,groups=[],sy=Math.min(.115,(maxY-cy-.004)/(8.4913-6.70)),sx=.107+.013*s,sz=.106+.010*s;
 const jawW=(p,k)=>k==='helper-lower-teeth'?1:k==='helper-upper-teeth'||k.includes('eye')?0:(1-sm(6.62,6.83,p[1]))*sm(.45,1.05,p[2])*sm(5.78,6.09,p[1]);
 function morph(p,k){let [x,y,z]=p,w=jawW(p,k),ang=(.16+.42*s)*w,dy=y-6.94,dz=z-.48;let ny=6.94+dy*Math.cos(ang)-dz*Math.sin(ang),nz=.48+dy*Math.sin(ang)+dz*Math.cos(ang);
  if(k==='body'){let face=sm(.5,1.3,z),ax=Math.abs(x);nz+=face*(.11*G(ax,.36,.22)*G(y,7.56,.19)-.10*G(ax,.40,.24)*G(y,7.08,.22));x*=1+(.06+.10*s)*G(y,6.5,.48)+(x>0?.14*s:0)*G(y,7.35,.75);nz+=.14*s*G(x,.40,.24)*G(y,7.43,.52);ny+=.07*s*Math.sin(x*3)*G(y,7.6,.7);}
  if(k.includes('eye'))nz+=.035;
  let X=cx+x*sx,Y=cy+(ny-6.70)*sy,Z=cz+(nz-1.59)*sz;
  if(k==='body'){let neck=1-sm(5.7,6.25,y);Y-=neck*.075;Z=Z*(1-neck)+.018*neck;X*=1+neck*.20;}
  return [X,Y,Z,w];
 }
 for(let [k,q] of Object.entries(lod===0?hi:anatomy.groups)){
  let pos=q.v.map(p=>morph(p,k)),N=pos.map(()=>[0,0,0]),tri=[],materials=[];
  for(let f of q.f)for(let j=1;j<f.length-1;j++){let ids=[f[0],f[j],f[j+1]],p=pos[ids[0]],u=pos[ids[1]].map((v,i)=>v-p[i]),v=pos[ids[2]].map((v,i)=>v-p[i]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(let id of ids)for(let h=0;h<3;h++)N[id][h]+=cross[h];let p0=mean(ids.map(id=>q.v[id]));let m=k==='body'?mat.bio_skin:k.includes('eye')?mat.bio_eye:mat.bio_bone;if(k==='body'&&st>0&&p0[0]>.32&&p0[1]>6.4&&p0[1]<7.95&&p0[2]>.70){let ridge=Math.sin(p0[1]*19+p0[0]*8)+.55*Math.sin(p0[2]*14);if(p0[0]>.42-s*.10&&ridge>1.35-s*.65)m=mat.bio_shell;}tri.push(...ids);materials.push(m);}
  const V=new Float32Array(pos.length*8);for(let i=0;i<pos.length;i++){let p=pos[i],no=norm(N[i]),w=p[3];V.set([...p.slice(0,3),...no,4,w],i*8);}
  // Preserve all facial landmarks at distance. Cluster only the two distant head levels.
  for(let m of new Set(materials)){let ids=[];for(let j=0;j<materials.length;j++)if(materials[j]===m)ids.push(tri[j*3],tri[j*3+1],tri[j*3+2]);let vv=V,ii=new Uint32Array(ids);
   if(lod>=2&&k==='body'){let cell=lod===2?.004:.009,map=new Map(),remap=new Uint32Array(pos.length),p2=[],sum=[],cnt=[];for(let i=0;i<pos.length;i++){let p=pos[i],key=p.slice(0,3).map(x=>Math.floor(x/cell)).join(',')+':'+Math.round(p[3]*5);let j=map.get(key);if(j===undefined){j=cnt.length;map.set(key,j);cnt.push(0);sum.push(Array(8).fill(0));}remap[i]=j;cnt[j]++;for(let z=0;z<8;z++)sum[j][z]+=V[i*8+z];}for(let j=0;j<cnt.length;j++){let t=sum[j].map(x=>x/cnt[j]);t.splice(3,3,...norm(t.slice(3,6)));p2.push(...t);}let i2=[];for(let j=0;j<ii.length;j+=3){let x=remap[ii[j]],y=remap[ii[j+1]],z=remap[ii[j+2]];if(x!==y&&y!==z&&z!==x)i2.push(x,y,z);}vv=new Float32Array(p2);ii=new Uint32Array(i2);}
   if(ii.length)groups.push([m,vv,ii]);
  }
 }
 return groups;
}
function refineBody(v,m,st){let kind=meta.mats[m].name,s=st/4;for(let i=0;i<v.length;i+=8){let x=v[i],y=v[i+1],z=v[i+2],nx=v[i+3],ny=v[i+4],nz=v[i+5],gr=v[i+6],ax=Math.abs(x),d=0,front=z>0?1:.32;if(kind==='bio_skin'||kind==='bio_fiber'){if(gr<.5&&y>1&&y<1.57){d=.013*G(y,1.37,.10)*G(ax,.115,.065)*front-.007*G(ax,.016,.025)*G(y,1.34,.15);d+=.004*Math.sin(y*57+ax*14)*G(y,1.16,.15)*front;}if(gr>1.5){d+=.010*G(y,1.30,.12)*G(ax,.27+.05*s,.14)-.004*G(y,1.06,.055);d+=.004*Math.sin(y*66+z*21)*G(y,.94,.19);}}else if(kind==='bio_cloth'){let fold=Math.sin(y*96+Math.sign(x)*x*37+Math.sin(z*44)*1.2);d=.0035*fold*(G(y,.54,.105)+.65*G(y,.95,.095)+.4*G(y,1.29,.10));}else if(kind==='bio_shell')d=.0025*Math.sin(y*93+x*62)*Math.sin(z*81-y*33);v[i]+=nx*d;v[i+1]+=ny*d;v[i+2]+=nz*d;}return v;}
for(let [name,m] of Object.entries(meta.models)){let match=/^infected([1-5])(?:L([1-3]))?$/.exec(name);if(!match){models[name]={...m,parts:m.parts.map(p=>pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1])))};continue;}let st=+match[1]-1,lod=+(match[2]||0),[cx,cy]=mouth[st],parts=[],total=0;
 for(let p of m.parts){let [v,i]=read(p),name=meta.mats[p[0]].name,keep=new Uint32Array(i.length),j=0;for(let k=0;k<i.length;k+=3){let ids=[i[k],i[k+1],i[k+2]],head=ids.every(q=>v[q*8+1]>cy-.112&&Math.abs(v[q*8]-cx)<.145+st*.007&&v[q*8+6]<.5);if(head&&/^bio_/.test(name)&&name!=='bio_cloth')continue;keep.set(ids,j);j+=3;}if(j){parts.push(pack(p[0],refineBody(v,p[0],st),keep.subarray(0,j)));total+=j/3;}}
 for(let [material,v,i] of sculpt(st,lod,m.max[1])){if(v.some(x=>!Number.isFinite(x))||i.some(x=>x>=v.length/8))throw Error('Invalid head mesh');parts.push(pack(material,v,i));total+=i.length/3;}models[name]={...m,parts};(counts['infected'+(st+1)]||=[])[lod]=total;
}
for(let [key,c] of Object.entries(counts))if(c[0]<120000||c.some((v,i)=>i>0&&v>=c[i-1]))throw Error('V17 invalid LOD '+key+': '+c);
meta.models=models;meta.infectedLOD=counts;meta.infectedAnatomy='MakeHuman CC0 base head; HOST asymmetric anatomical morph, weighted jaw and original body';
let h=Buffer.from(JSON.stringify(meta)),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);const bin=Buffer.concat([pre,h,...chunks]);html=html.slice(0,a)+zlib.gzipSync(bin,{level:3}).toString('base64')+html.slice(b);
html=exact(html,'INFECTED REMASTER · V16','ANATOMICAL REMASTER · V17');
html=exact(html,'vec3 upperPos=pos,upperN=norm;','vec3 upperPos=pos,upperN=norm;if(group>3.5){float jawAngle=.36*smoothstep(.15,.66,bodyPose.z)*weight;vec3 jh=vec3(.00625*st,1.724+.027*st,.070+.038*st);upperPos=bendX(pos,jh,jawAngle);upperN=bendX(norm,vec3(0),jawAngle);}');
html=exact(html,'animated=mix(upper,leg,legWeight);animN=normalize(mix(upperN,legN,legWeight));animated.y=max(.005,animated.y);','animated=mix(upper,leg,legWeight);animN=normalize(mix(upperN,legN,legWeight));float calm=(1.-max(attack,bodyPose.z))*(1.-duck);float chest=smoothstep(1.06,1.34,pos.y)*(1.-smoothstep(1.51,1.65,pos.y))*(1.-legWeight);float breath=sin(creatureMotion.w*2.35+st*.2);animated.z+=.007*breath*chest*calm;animated.y+=.004*breath*chest*calm;float hw=smoothstep(1.56,1.68,pos.y)*(1.-legWeight);float neck=(.035*sin(creatureMotion.w*1.3)+.035*sin(creatureMotion.y)*min(movement,1.))*calm*hw;animated=bendX(animated,vec3(0,1.57-pelvisDrop,.03),neck);animN=bendX(animN,vec3(0),neck);animated.y=max(.005,animated.y);');
html=exact(html,'float mottled=mix(.65,1.27,low)*mix(.80,1.15,med);','float mottled=mix(.68,1.24,low)*mix(.82,1.14,med);float pores=smoothstep(.22,.80,noise3(bp*430.));float patches=noise3(bp*vec3(12.,19.,14.));b.rgb*=mix(.88,1.10,pores);if(bioKind==1)b.rgb=mix(b.rgb,b.rgb*vec3(.78,.88,.92),smoothstep(.55,.82,patches)*.40);');
html=exact(html,'hh=med*.0018+micro*.00065+stria*.00065-crease*.0007;','hh=med*.0015+micro*.00045+stria*.00055-crease*.0007+(pores-.5)*.0003;');
html=exact(html,'float weave=sin(bp.x*730.+bp.z*430.)*sin(bp.y*690.);','float weave=sin(bp.x*730.+bp.z*430.)*sin(bp.y*690.);float textile=abs(sin(bp.x*340.+bp.z*220.))*abs(sin(bp.y*355.));b.rgb*=.86+.20*textile;');
html=exact(html,'let minDistance=Math.max(bound+.26,mz+extension+.29)+.07;','let minDistance=Math.max(bound+.34,mz+extension+.34)+.07;');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);
let server=fs.readFileSync(path.join(dir,'server.js'),'utf8');if(!/version:16,build:'16\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V16 health missing');server=server.replace(/version:16,build:'16\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:17,build:'17.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts));new vm.Script(server);
fs.writeFileSync(file,html);fs.writeFileSync(path.join(dir,'server.js'),server);console.log('HOST V17 anatomical head and LOD validation '+JSON.stringify(counts)+'; '+Math.round(bin.length/1e6)+' MB; JavaScript syntax OK');
