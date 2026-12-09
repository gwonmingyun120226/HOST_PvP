'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const dir=__dirname,file=path.join(dir,'HOST_PvP.html');
let html=fs.readFileSync(file,'utf8');if(html.includes('FULL BODY REBUILD · V20'))process.exit(0);if(!html.includes('SCULPTED HOST · V19'))throw Error('V19 required');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V20 anchor: '+a.slice(0,100));return s.replace(a,()=>b);};
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const data=JSON.parse(fs.readFileSync(path.join(dir,'anatomy-body-v20.json'),'utf8')),mat=Object.fromEntries(meta.mats.map((m,i)=>[m.name,i]));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),mix=(a,b,t)=>a+(b-a)*t,norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l);},dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),minus=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const centers=[[0,1.697,.188],[.00625,1.717,.230],[.0125,1.741,.271],[.01875,1.771,.308],[.025,1.805,.341]];
const palette={bio_skin:[[.315,.285,.231,1],.54],bio_shell:[[.058,.079,.071,1],.43],bio_fiber:[[.15,.106,.077,1],.49],bio_bone:[[.51,.47,.34,1],.48],bio_cloth:[[.075,.105,.102,1],.85],bio_eye:[[.49,.34,.11,1],.19],bio_dark:[[.018,.021,.023,1],.70]};
for(let [k,[col,rough]] of Object.entries(palette))Object.assign(meta.mats[mat[k]],{col,rough});
const mean=vs=>vs.reduce((r,p)=>r.map((x,i)=>x+p[i]/vs.length),[0,0,0]);
function subdiv({v,f}){
 let facePoints=f.map(q=>mean(q.map(i=>v[i]))),adj=Array.from({length:v.length},()=>[]),edge=new Map(),incident=Array.from({length:v.length},()=>[]);
 const ek=(x,y)=>x<y?x+':'+y:y+':'+x;
 for(let j=0;j<f.length;j++){let q=f[j];for(let k=0;k<q.length;k++){let x=q[k],y=q[(k+1)%q.length],key=ek(x,y);adj[x].push(j);if(!edge.has(key)){edge.set(key,{x,y,fs:[]});incident[x].push(key);incident[y].push(key);}edge.get(key).fs.push(j);}}
 let w=v.map((p,i)=>{let edges=incident[i],bd=edges.filter(k=>edge.get(k).fs.length===1).map(k=>{let e=edge.get(k);return v[e.x===i?e.y:e.x];});if(bd.length===2)return p.map((x,j)=>.75*x+.125*(bd[0][j]+bd[1][j]));let N=adj[i].length;if(N<3)return p.slice();let F=mean(adj[i].map(j=>facePoints[j])),R=mean(edges.map(k=>{let e=edge.get(k);return mean([v[e.x],v[e.y]]); }));return p.map((x,j)=>(F[j]+2*R[j]+(N-3)*x)/N);});
 for(let e of edge.values()){e.id=w.length;w.push(mean([v[e.x],v[e.y],...e.fs.map(j=>facePoints[j])]));}
 let fp=w.length;w.push(...facePoints);let q=[];for(let j=0;j<f.length;j++){let z=f[j];for(let k=0;k<z.length;k++){let x=z[k],y=z[(k+1)%z.length],p=z[(k+z.length-1)%z.length];q.push([x,edge.get(ek(x,y)).id,fp+j,edge.get(ek(p,x)).id]);}}return {v:w,f:q};
}

const hi=Object.fromEntries(Object.entries(data.groups).map(([k,q])=>[k,subdiv(q)]));
function curve(x,points){let j=0;while(j<points.length-2&&x>points[j+1][0])j++;let [a,b]=points[j],[c,d]=points[j+1];return mix(b,d,(x-a)/(c-a));}
function frame(a,b){let z=norm(minus(b,a)),x=norm(cross([0,0,1],z));if(Math.hypot(...x)<.01)x=[1,0,0];return [x,norm(cross(z,x)),z];}
function transform(p,A,B,C,D,rad){let ab=minus(B,A),cd=minus(D,C),f=frame(A,B),g=frame(C,D),q=minus(p,A),t=dot(q,f[2])/Math.hypot(...ab);return add(add(C,mul(cd,t)),add(mul(g[0],dot(q,f[0])*rad),mul(g[1],dot(q,f[1])*rad)));}
function morph(p,k,st,top){
 let [x,y,z]=p,side=x<0?-1:1,ax=Math.abs(x),s=st/4,[cx,cy,cz]=centers[st];
 let Y=curve(y,[[-8.168,.015],[-7.45,.11],[-3.695,.54],[.486,.99],[2.8,1.245],[5.246,1.48+.0125*st],[5.9,1.56+.012*st]]),
 X=x*(.108+.010*s),Z=(z-.12)*(.112+.012*s);
 // Keep knees and ankles aligned to the existing foot planting / IK pivots.
 if(y<.6){let center=curve(y,[[-8.168,2.198],[-7.45,2.198],[-3.695,1.581],[.486,1.104]]),target=curve(y,[[-8.168,.18+.019*st],[-7.45,.18+.019*st],[-3.695,.145+.0225*st],[.486,.12]]);X=side*(target+(ax-center)*(.106+.012*s));let centerZ=curve(y,[[-8.168,.20],[-7.45,-.009],[-3.695,.32],[.486,.123]]),targetZ=curve(y,[[-8.168,.014],[-7.45,0],[-3.695,.035+.024*st],[.486,0]]);Z=targetZ+(z-centerZ)*(.112+.011*s);
 // Smooth protective coverall across the pelvis, no anatomical detail beneath clothing.
 if(y>-.95&&ax<.75&&z>0)Z=mix(Z,.085+.007*s+.018*(ax/.75),G(y,-.15,.65)*(1-sm(.35,.75,ax)));}
 // Long, natural arm segments. Each bone transform uses the anatomical source axis.
 let armMask=sm(1.38,1.99,ax)*sm(.1,.85,y)*(1-sm(5.25,5.95,y));
 if(armMask>0){let A=[1.677,5.246,.146],B=[3.129,3.493,.131],C=[4.312,2.452,1.756],D=[4.72,1.36,2.88],T0=[.225+.01375*st,1.48+.0125*st,.035],T1=[.30+st*(side>0?.0375:.012),1.12-st*(side>0?.035:.012),.04+.014*st];let stretch=side<0?1.12-.08*s:1.16-.12*s;T1[1]=T0[1]+(T1[1]-T0[1])*stretch;let T2=[T1[0]+.025+.01*s,T1[1]-.31*stretch,T1[2]+.025],T3=[T2[0]+.013,T2[1]-.16*(1+.19*s),T2[2]+.045];let q=[ax,y,z],radius=.103*(1+.12*s+(side>0?.15*s:0));let up=transform(q,A,B,T0,T1,radius),lo=transform(q,B,C,T1,T2,radius),hand=transform(q,C,D,T2,T3,.102*(1+.12*s));let el=dot(minus(q,B),norm(minus(C,A))),wr=dot(minus(q,C),norm(minus(D,B)));let out=up.map((v,i)=>mix(v,lo[i],sm(-.35,.35,el)));out=out.map((v,i)=>mix(v,hand[i],sm(-.27,.26,wr)));X=mix(X,side*out[0],armMask);Y=mix(Y,out[1],armMask);Z=mix(Z,out[2],armMask);}
 // Contiguous head / neck, including eyelids, ears and inner mouth.
 let neck=sm(5.35,6.14,y);let jw=k==='helper-lower-teeth'?1:k==='helper-upper-teeth'||k.includes('eye')?0:(1-sm(6.60,6.82,y))*sm(.45,1.05,z)*sm(5.78,6.09,y);
 if(neck>0||k!=='body'){let ang=(.20+.32*s)*jw,dy=y-6.94,dz=z-.48,ny=6.94+dy*Math.cos(ang)-dz*Math.sin(ang),nz=.48+dy*Math.sin(ang)+dz*Math.cos(ang),hx=x;
 if(k==='body'){let front=sm(.5,1.3,z);nz+=front*(.12*G(ax,.37,.23)*G(y,7.56,.18)-.08*G(ax,.40,.25)*G(y,7.15,.21));hx*=1-.10*G(y,6.5,.36)+(.10+.13*s)*G(y,7.8,.68);nz+=.11*s*G(x,.40,.24)*G(y,7.43,.52);ny+=.055*s*Math.sin(x*3)*G(y,7.6,.7);}
 if(k.includes('eye'))nz+=.07;
 let H=[cx+hx*(.105+.008*s),cy+(ny-6.70)*Math.min(.114,(top-cy-.008)/1.792),cz+(nz-1.59)*(.106+.008*s)];
 X=mix(X,H[0],neck);Y=mix(Y,H[1],neck);Z=mix(Z,H[2],neck);}
 // Broad clavicle, narrow waist, and a single continuous asymmetric carapace.
 if(k==='body'&&y<5.45&&y>.5&&armMask<.6){let upper=G(y,4.65,.85),waist=G(y,1.65,.82);X*=1-.10*waist+.055*upper+.15*s*upper*(x>0?1:.25);Z*=1+.10*upper;let chest=G(y,4.0,.65)*G(ax,.95,.55);Z+=.012*chest*sm(.25,.95,z);let sideShell=G(y,4.9,.62)*G(x,1.38,.5)*(x>0?1:.20);Z+=.045*s*sideShell*sm(.15,1.0,z);Y+=.045*s*sideShell;}
 let group=y>6.0?4:armMask>.55?2:y<.6?1:0,weight=group===4?jw:group===2?sm(1.4,2.22,ax):group===1?1-sm(-.05,.6,y):1;
 if(k!=='body'){group=4;weight=jw;}
 return [X,Y,Z,group,weight];
}
function material(p,k,st){let [x,y,z]=p,ax=Math.abs(x),s=st/4;if(k.includes('eye')){let a=Math.abs(x)-.3078,dy=y-7.284;if(z>1.36&&a*a+dy*dy<.035*.035)return mat.bio_dark;return mat.bio_eye;}if(k.includes('teeth'))return mat.bio_bone;
 if(y>6.08){let edge=7.75-.33*s+.15*Math.sin(x*7+z*3);if(y>edge&&x>.10&&z<1.38&&st>0)return mat.bio_shell;return mat.bio_skin;}
 if(y>5.35&&ax<.85)return mat.bio_skin;
 if(y< -7.0)return mat.bio_shell;
 if(y<.7)return mat.bio_cloth;
 if(ax>4.12&&y<3.05)return mat.bio_skin;
 if(x>0&&st>0&&y>3.9&&ax>1.02&&y<5.5)return mat.bio_shell;
 if(x>0&&st>=2&&ax>2.4&&y<4.3)return (st>=3?mat.bio_shell:mat.bio_skin);
 if(ax>3.65&&y<3.25)return mat.bio_skin;
 return mat.bio_cloth;
}
function simplify(v,i,cell){let remap=new Uint32Array(v.length/8),map=new Map(),sum=[],cnt=[];for(let j=0;j<remap.length;j++){let p=j*8,key=[Math.floor(v[p]/cell),Math.floor(v[p+1]/cell),Math.floor(v[p+2]/cell),Math.round(v[p+6]),Math.round(v[p+7]*8),Math.sign(v[p+5])].join(','),id=map.get(key);if(id===undefined){id=cnt.length;map.set(key,id);cnt.push(0);sum.push(new Float32Array(8));}cnt[id]++;for(let t=0;t<8;t++)sum[id][t]+=v[p+t];remap[j]=id;}let vv=new Float32Array(cnt.length*8);for(let j=0;j<cnt.length;j++){let q=Array.from(sum[j],x=>x/cnt[j]);q.splice(3,3,...norm(q.slice(3,6)));q[6]=Math.round(q[6]);vv.set(q,j*8);}let ii=[];for(let j=0;j<i.length;j+=3){let a=remap[i[j]],b=remap[i[j+1]],c=remap[i[j+2]];if(a!==b&&b!==c&&a!==c)ii.push(a,b,c);}return [vv,new Uint32Array(ii)];}
function mesh(st,lod,top){let result=[];for(let [k,q] of Object.entries(lod===0?hi:data.groups)){let P=q.v.map(p=>morph(p,k,st,top)),N=P.map(()=>[0,0,0]),tris=[],mats=[];
 for(let f of q.f)for(let j=1;j<f.length-1;j++){let ids=[f[0],f[j],f[j+1]],p=P[ids[0]],u=minus(P[ids[1]].slice(0,3),p.slice(0,3)),v=minus(P[ids[2]].slice(0,3),p.slice(0,3)),c=cross(u,v);for(let id of ids)N[id]=add(N[id],c);tris.push(ids);mats.push(material(mean(ids.map(i=>q.v[i])),k,st));}
 // Displace along the shared vertex normal, before splitting by material, so seams stay joined.
 let V=new Float32Array(P.length*8);for(let j=0;j<P.length;j++){let p=P[j],n=norm(N[j]),[x,y,z]=p,[rx,ry,rz]=q.v[j],m=material(q.v[j],k,st),d=0;
 if(k==='body'&&m===mat.bio_cloth){d=.0030+.0032*Math.sin(y*83+x*37+Math.sin(z*23))* (G(y,.54,.12)+.7*G(y,.99,.10)+.45*G(y,1.32,.16));d+=.0035*G(Math.abs(x),.16,.018)*G(y,.72,.26);}
 if(k==='body'&&m===mat.bio_shell&&ry>0){let taper=sm(0,.5,st);d=.007*taper+(.009+.004*st)*G(y,1.43,.13)*(1+.25*Math.sin(y*82+x*44));}
 if(k==='body'&&m===mat.bio_skin&&ry>6.1)d+=.0012*Math.sin(x*103+y*74)*Math.sin(z*96+y*54);
 V.set([x+n[0]*d,y+n[1]*d,z+n[2]*d,...n,p[3],p[4]],j*8);}
 for(let m of new Set(mats)){let remap=new Map(),v=[],i=[];for(let j=0;j<tris.length;j++)if(mats[j]===m)for(let old of tris[j]){let id=remap.get(old);if(id===undefined){id=v.length/8;remap.set(old,id);v.push(...V.subarray(old*8,old*8+8));}i.push(id);}let vv=new Float32Array(v),ii=new Uint32Array(i);if(lod>=2&&k==='body')[vv,ii]=simplify(vv,ii,lod===2?.009:.017);if(ii.length)result.push([m,vv,ii]);}
 }return result;}
let chunks=[],offset=0,models={},counts={},details={};
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
for(let [name,m] of Object.entries(meta.models)){let match=/^infected([1-5])(?:L([1-3]))?$/.exec(name);if(!match){models[name]={...m,parts:m.parts.map(p=>pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1])))};continue;}
 let st=+match[1]-1,lod=+(match[2]||0),parts=[],total=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let [material,v,i] of mesh(st,lod,meta.models['infected'+(st+1)].max[1])){if(v.some(x=>!Number.isFinite(x))||i.some(x=>x>=v.length/8))throw Error('Invalid anatomical mesh '+name);for(let j=0;j<v.length;j+=8)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[j+k]);max[k]=Math.max(max[k],v[j+k]);}parts.push(pack(material,v,i));total+=i.length/3;}
 if(min[1]<-.085||max[1]>meta.models['infected'+(st+1)].max[1]+.06||Math.max(Math.abs(min[0]),max[0])>.95)throw Error('Body envelope '+name+' '+JSON.stringify({min,max}));
 models[name]={...m,parts,min,max:[max[0],Math.max(max[1],meta.models['infected'+(st+1)].max[1]),max[2]]};(counts['infected'+(st+1)]||=[])[lod]=total;details[name]={min,max};
}
for(let [k,c] of Object.entries(counts))if(c[0]<85000||c[0]>125000||c.some((v,i)=>i>0&&v>=c[i-1]))throw Error('Invalid LOD '+k+' '+c);
meta.models=models;meta.infectedLOD=counts;meta.infectedAnatomy='CC0 MakeHuman full body; new continuous mesh, coverall materials, staged asymmetry; existing weighted animation interface';
let h=Buffer.from(JSON.stringify(meta)),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);let bin=Buffer.concat([pre,h,...chunks]);html=html.slice(0,a)+zlib.gzipSync(bin,{level:3}).toString('base64')+html.slice(b);
html=exact(html,'SCULPTED HOST · V19','FULL BODY REBUILD · V20');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);
let server=fs.readFileSync(path.join(dir,'server.js'),'utf8');if(!/version:19,build:'19\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V19 health missing');server=server.replace(/version:19,build:'19\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:20,build:'20.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts)).replace('sculptPass:19','sculptPass:20');new vm.Script(server);
fs.writeFileSync(file,html);fs.writeFileSync(path.join(dir,'server.js'),server);console.log('HOST V20 full body topology verified '+JSON.stringify(counts)+'; '+Math.round(bin.length/1e6)+' MB; bounds '+JSON.stringify(details.infected5));
