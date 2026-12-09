'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const dir=__dirname,file=path.join(dir,'HOST_PvP.html');
let html=fs.readFileSync(file,'utf8');
if(html.includes('CREATURE ART · V18'))process.exit(0);
if(!html.includes('ANATOMICAL REMASTER · V17'))throw Error('V17 required');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V18 anchor: '+a.slice(0,100));return s.replace(a,()=>b);};
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n;
const mat=Object.fromEntries(meta.mats.map((m,i)=>[m.name,i]));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);},G=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const palette={bio_skin:[[.295,.285,.244,1],.48],bio_shell:[[.047,.069,.065,1],.36],bio_fiber:[[.125,.082,.067,1],.36],bio_bone:[[.48,.445,.34,1],.43],bio_cloth:[[.073,.105,.101,1],.83],bio_dark:[[.012,.014,.016,1],.76],bio_eye:[[.26,.28,.215,1],.18]};
for(let [k,[col,rough]] of Object.entries(palette))Object.assign(meta.mats[mat[k]],{col,rough});
let chunks=[],offset=0,models={},counts={},bounds={};
function pack(m,v,i){let vb=Buffer.isBuffer(v)?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength),ib=Buffer.isBuffer(i)?i:Buffer.from(i.buffer,i.byteOffset,i.byteLength),p=[offset,vb.length];offset+=vb.length;chunks.push(vb);let q=[offset,ib.length];offset+=ib.length;chunks.push(ib);return [m,p,q,ib.length/4];}
function raw(p){let v=Buffer.from(src.subarray(start+p[1][0],start+p[1][0]+p[1][1])),i=Buffer.from(src.subarray(start+p[2][0],start+p[2][0]+p[2][1]));return [new Float32Array(v.buffer,v.byteOffset,v.length/4),new Uint32Array(i.buffer,i.byteOffset,i.length/4)];}
function compact(v,i){let remap=new Int32Array(v.length/8).fill(-1),vv=new Float32Array(v.length),ii=new Uint32Array(i.length),count=0;for(let j=0;j<i.length;j++){let k=i[j];if(remap[k]<0){remap[k]=count;vv.set(v.subarray(k*8,k*8+8),count*8);count++;}ii[j]=remap[k];}return [vv.slice(0,count*8),ii];}
function reshape(v,st){let s=st/4,sh=1.48+st*.0125;for(let i=0;i<v.length;i+=8){let x=v[i],y=v[i+1],z=v[i+2],g=v[i+6],w=clamp(v[i+7]);let sx=1,sy=1;
 if(g>1.5&&g<2.5){let f=x<0?1.12-.08*s:1.16-.12*s,amount=w*sm(0,.22,sh-y);sy=1+(f-1)*amount;v[i+1]=sh+(y-sh)*sy;}
 if(g<.5&&y>.88&&y<1.57){sx=1-.13*G(y,1.08,.16)*(1-sm(.17,.25,Math.abs(x)));sx+=.045*s*G(y,1.43,.1)*sm(.04,.19,Math.abs(x));v[i]=x*sx;}
 if(g>3.5){let cx=.00625*st,cy=[1.697,1.717,1.741,1.771,1.805][st];sx=1+.13*sm(cy+.012,cy+.10,y);v[i]=cx+(x-cx)*sx;}
 let nx=v[i+3]/sx,ny=v[i+4]/sy,nz=v[i+5],l=Math.hypot(nx,ny,nz)||1;v[i+3]=nx/l;v[i+4]=ny/l;v[i+5]=nz/l;
 }return v;}
function cluster(v,i,cell){
 let nv=v.length/8,mp=new Map(),rm=new Uint32Array(nv),sum=new Float32Array(v.length),cnt=new Uint32Array(nv),k=0;
 for(let j=0;j<nv;j++){let p=j*8,nx=v[p+3],ny=v[p+4],nz=v[p+5],axis=Math.abs(nx)>Math.abs(ny)?(Math.abs(nx)>Math.abs(nz)?0:2):(Math.abs(ny)>Math.abs(nz)?1:2);let key=[Math.floor(v[p]/cell),Math.floor(v[p+1]/cell),Math.floor(v[p+2]/cell),Math.round(v[p+6]),Math.round(v[p+7]*6),axis,v[p+3+axis]<0?1:0].join(',');let id=mp.get(key);if(id===undefined){id=k++;mp.set(key,id);}rm[j]=id;cnt[id]++;for(let t=0;t<8;t++)sum[id*8+t]+=v[p+t];}
 for(let j=0;j<k;j++){let p=j*8;for(let t=0;t<8;t++)sum[p+t]/=cnt[j];let l=Math.hypot(sum[p+3],sum[p+4],sum[p+5])||1;for(let t=3;t<6;t++)sum[p+t]/=l;sum[p+6]=Math.round(sum[p+6]);}
 let ii=new Uint32Array(i.length),nn=0;for(let j=0;j<i.length;j+=3){let x=rm[i[j]],y=rm[i[j+1]],z=rm[i[j+2]];if(x===y||y===z||z===x)continue;ii[nn++]=x;ii[nn++]=y;ii[nn++]=z;}return compact(sum.subarray(0,k*8),ii.subarray(0,nn));
}
function simplify(v,i,target){if(i.length/3<=target*1.02)return [v,i];let lo=.0005,hi=.065,best=[v,i],err=Math.abs(i.length/3-target);for(let j=0;j<7;j++){let c=Math.sqrt(lo*hi),q=cluster(v,i,c),tri=q[1].length/3,e=Math.abs(tri-target);if(e<err){best=q;err=e;}if(tri>target)lo=c;else hi=c;if(e<target*.045)break;}return best;}
for(let [name,m] of Object.entries(meta.models)){let match=/^infected([1-5])(?:L([1-3]))?$/.exec(name);if(!match){models[name]={...m,parts:m.parts.map(p=>pack(p[0],src.subarray(start+p[1][0],start+p[1][0]+p[1][1]),src.subarray(start+p[2][0],start+p[2][0]+p[2][1])))};continue;}
 let st=+match[1]-1,lod=+(match[2]||0),parts=[],total=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],base=m.parts.map(p=>{let [v,i]=raw(p);[v,i]=compact(v,i);reshape(v,st);let head=true;for(let j=6;j<v.length;j+=8)if(v[j]<3.5){head=false;break;}return [p[0],v,i,head];});
 let headTotal=base.reduce((s,p)=>s+(p[3]?p[2].length/3:0),0),bodyTotal=base.reduce((s,p)=>s+(!p[3]?p[2].length/3:0),0),goal=[112000,57000,26000,12000][lod],headGoal=Math.min(headTotal,goal*.4),bodyGoal=Math.max(goal-headGoal,goal*.60);
 for(let [material,v,i,head] of base){let target=Math.max(48,(head?headGoal:bodyGoal)*i.length/3/Math.max(1,head?headTotal:bodyTotal)),[vv,ii]=simplify(v,i,target);if(!ii.length||vv.some(x=>!Number.isFinite(x))||ii.some(x=>x>=vv.length/8))throw Error('Invalid geometry '+name);for(let j=0;j<vv.length;j+=8)for(let k=0;k<3;k++){min[k]=Math.min(min[k],vv[j+k]);max[k]=Math.max(max[k],vv[j+k]);}parts.push(pack(material,vv,ii));total+=ii.length/3;}
 if(min[1]<-.03||max[1]>m.max[1]+.04||max[2]>m.max[2]+.035)throw Error('Unexpected model envelope '+name);
 models[name]={...m,parts,min,max:[max[0],m.max[1],max[2]]};(counts['infected'+(st+1)]||=[])[lod]=total;bounds[name]={min,max};
}
for(let [k,c] of Object.entries(counts))if(c[0]<80000||c[0]>123000||c.some((v,i)=>i>0&&v>=c[i-1]))throw Error('Invalid V18 LOD '+k+' '+c);
meta.models=models;meta.infectedLOD=counts;
// Two actual mipmapped 2K detailSample material detail textures; R = tint, G = roughness variation, B = micro-height.
function crc(buf){let c=0xffffffff;for(let x of buf){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(name,data){let tag=Buffer.from(name),h=Buffer.alloc(8),tail=Buffer.alloc(4);h.writeUInt32BE(data.length);tag.copy(h,4);tail.writeUInt32BE(crc(Buffer.concat([tag,data])));return Buffer.concat([h,data,tail]);}
function detailPNG(cloth){const S=2048,stride=S*3+1,raw=Buffer.alloc(stride*S),tau=2*Math.PI;
 let wave=Array.from({length:S},(_,x)=>[Math.sin(tau*x/S*5),Math.sin(tau*x/S*17),Math.sin(tau*x/S*59),Math.sin(tau*x/S*256)]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){let q=y*stride+x*3+1,[a,b,c,d]=wave[x],[e,f,g,h]=wave[y];let seed=Math.imul(x+73,374761393)^Math.imul(y+97,668265263);seed=Math.imul(seed^(seed>>>13),1274126177);let grain=((seed>>>24)&255)/255-.5,coarse=a*e*.5+b*f*.3+c*g*.2,texture=cloth?d*h*.65+coarse*.35:coarse*.65+Math.sin(tau*(x+y)/S*113+b*2)*.18+grain*.17;
 raw[q]=Math.round(clamp(.69+texture*.20+grain*.025)*255);raw[q+1]=Math.round(clamp(.52+coarse*.24+texture*.10)*255);raw[q+2]=Math.round(clamp(.5+texture*.32+grain*.035)*255);}
 let h=Buffer.alloc(13);h.writeUInt32BE(S,0);h.writeUInt32BE(S,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw,{level:3})),chunk('IEND',Buffer.alloc(0))]);}
for(let cloth of [false,true]){let png=detailPNG(cloth);if(png.readUInt32BE(16)!==2048||png.readUInt32BE(20)!==2048)throw Error('Texture size');let idx=meta.images.length;meta.images.push('data:image/png;base64,'+png.toString('base64'));for(let k of cloth?['bio_cloth']:['bio_skin','bio_shell','bio_fiber','bio_bone'])meta.mats[mat[k]].tex=idx;}
meta.infectedArt={detailMaps:2,textureSize:2048,projection:'triplanar',channels:'tint/roughness/height',rig:'existing weighted limb IK, articulated jaw and additional wrist/spine motion'};
let h=Buffer.from(JSON.stringify(meta)),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);let bin=Buffer.concat([pre,h,...chunks]);html=html.slice(0,a)+zlib.gzipSync(bin,{level:3}).toString('base64')+html.slice(b);
html=exact(html,'ANATOMICAL REMASTER · V17','CREATURE ART · V18');
html=exact(html,'if(hasBase==1){vec4 tx=texture(baseTex,tc);','if(hasBase==1&&!(bioKind>0&&bioKind<6)){vec4 tx=texture(baseTex,tc);');
html=exact(html,'if(bioKind>0&&bioKind<6){vec3 bp=bioPos;','float detailRough=0.;if(bioKind>0&&bioKind<6){vec3 bp=bioPos;vec3 detailSample=vec3(.69,.52,.5);if(hasBase==1){vec3 dp=cross(dFdx(bp),dFdy(bp));vec3 blend=abs(dp)/max(length(dp),1e-9);blend=pow(blend,vec3(3.));blend/=max(dot(blend,vec3(1.)),.0001);float tiling=bioKind==5?1.8:1.4;detailSample=texture(baseTex,bp.yz*tiling).rgb*blend.x+texture(baseTex,bp.xz*tiling).rgb*blend.y+texture(baseTex,bp.xy*tiling).rgb*blend.z;b.rgb*=mix(.64,1.34,detailSample.r);detailRough=(detailSample.g-.52)*.38;}');
html=exact(html,'vec3 dx=dFdx(wp),dy=dFdy(wp);vec3 rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8)n=normalize(n-(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8));}','hh+=(detailSample.b-.5)*(bioKind==5?.0011:.0017);vec3 dx=dFdx(wp),dy=dFdy(wp);vec3 rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8)n=normalize(n-(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8));}');
html=exact(html,"rr=clamp(rough+(noise3(bioPos*38.)-.5)*.32,.15,.95)","rr=clamp(rough+detailRough+(noise3(bioPos*38.)-.5)*.24,.15,.95)");
html=exact(html,'float grab=bodyPose.z;float ea=', 'float armStretch=side<0.?1.12-.08*st/4.:1.16-.12*st/4.;el.y=sh.y+(el.y-sh.y)*armStretch;float grab=bodyPose.z;float ea=');
html=exact(html,'upperPos=mix(pos,bendX(bendX(pos,el,ea),sh,sa),weight);upperN=normalize(mix(norm,bendX(norm,vec3(0),ea+sa),weight));','vec3 wrist=vec3(el.x,el.y-.32*armStretch,el.z+.015);float wristA=(.16*attack+.27*grab+.035*sin(creatureMotion.w*2.))* (1.-smoothstep(wrist.y-.055,wrist.y+.04,pos.y));upperPos=mix(pos,bendX(bendX(bendX(pos,wrist,wristA),el,ea),sh,sa),weight);upperN=normalize(mix(norm,bendX(norm,vec3(0),wristA+ea+sa),weight));');
html=exact(html,'animated.y=max(.005,animated.y);}', 'float sway=.024*sin(creatureMotion.y)*min(movement,1.)*calm*smoothstep(.95,1.45,pos.y);float swc=cos(sway),sws=sin(sway);animated.xz=mat2(swc,sws,-sws,swc)*animated.xz;animN.xz=mat2(swc,sws,-sws,swc)*animN.xz;animated.y=max(.005,animated.y);}');
html=exact(html,'let minDistance=Math.max(bound+.34,mz+extension+.34)+.07;','let minDistance=Math.max(bound+.44,mz+extension+.34)+.07;');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);
let server=fs.readFileSync(path.join(dir,'server.js'),'utf8');if(!/version:17,build:'17\.0',maps:mapProof,infectedLOD:\{[^}]+\}/.test(server))throw Error('V17 health missing');server=server.replace(/version:17,build:'17\.0',maps:mapProof,infectedLOD:\{[^}]+\}/,"version:18,build:'18.0',maps:mapProof,infectedLOD:"+JSON.stringify(counts)+",infectedArt:{detailMaps:2,textureSize:2048}");new vm.Script(server);
fs.writeFileSync(file,html);fs.writeFileSync(path.join(dir,'server.js'),server);console.log('HOST V18 validated '+JSON.stringify(counts)+'; 2 x 2048 detailSample detail maps; '+Math.round(bin.length/1e6)+' MB uncompressed; JS syntax OK');
