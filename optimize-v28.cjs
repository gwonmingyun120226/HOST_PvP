(function optimizeV28(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js'),wp=path.join(__dirname,'world.js');
let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('FINAL OPTIMIZATION · V28'))return;if(!html.includes('IMPACT SCARE · V27'))throw Error('V27 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V28 anchor '+a.slice(0,140));html=html.replace(a,()=>b);}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),worldHash=hash(fs.readFileSync(wp));
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),encoded=html.slice(a,b),digest=hash(encoded);
let bin=zlib.gunzipSync(Buffer.from(encoded,'base64')),n=bin.readUInt32LE(0),meta=JSON.parse(bin.toString('utf8',4,4+n)),base=4+n;
let stat={parts:0,shortParts:0,oldIndexBytes:0,newIndexBytes:0,vertexBytes:0,infectedParts:0,infectedShortParts:0,infectedOldIndexBytes:0,infectedNewIndexBytes:0,infectedVertexBytes:0,degenerateIndexTris:0,infectedTriangles:0};
for(let [name,m] of Object.entries(meta.models)){
 let infected=/^infected[1-5](L[1-3])?$/.test(name),total=0;
 for(let [material,v,i,count] of m.parts){
  if(!Number.isInteger(count)||count%3||count*4!==i[1]||v[1]%32||v[0]<0||i[0]<0||base+v[0]+v[1]>bin.length||base+i[0]+i[1]>bin.length||!meta.mats[material])throw Error('Invalid model part '+name);
  let nv=v[1]/32,max=0,iv=new DataView(bin.buffer,bin.byteOffset+base+i[0],i[1]);
  for(let j=0;j<count;j++){let x=iv.getUint32(j*4,true);if(x>=nv)throw Error('Index bounds '+name);max=Math.max(max,x);}
  let bytes=count*(max<=65535?2:4);stat.parts++;stat.shortParts+=max<=65535?1:0;stat.oldIndexBytes+=i[1];stat.newIndexBytes+=bytes;stat.vertexBytes+=v[1];total+=count/3;
  if(infected){stat.infectedParts++;stat.infectedShortParts+=max<=65535?1:0;stat.infectedOldIndexBytes+=i[1];stat.infectedNewIndexBytes+=bytes;stat.infectedVertexBytes+=v[1];stat.infectedTriangles+=count/3;
   let vv=new DataView(bin.buffer,bin.byteOffset+base+v[0],v[1]);for(let j=0;j<nv*8;j++)if(!Number.isFinite(vv.getFloat32(j*4,true)))throw Error('Nonfinite creature vertex '+name);
   for(let j=0;j<count;j+=3){let x=iv.getUint32(j*4,true),y=iv.getUint32((j+1)*4,true),z=iv.getUint32((j+2)*4,true);if(x===y||x===z||y===z)stat.degenerateIndexTris++;}
  }
 }
 if(infected){let q=/^(infected[1-5])(?:L([1-3]))?$/.exec(name);if(meta.infectedLOD[q[1]][+(q[2]||0)]!==total)throw Error('LOD count drift '+name);}
}
for(let c of Object.values(meta.infectedLOD))if(c.length!==4||c.some((v,i)=>i>0&&v>=c[i-1]))throw Error('Invalid LOD ordering');
const atlas=Buffer.from(meta.images[meta.materialV25.atlasIndex].split(',')[1],'base64');if(atlas.readUInt32BE(16)!==4096||atlas.readUInt32BE(20)!==4096)throw Error('Atlas lost');
const counts=meta.infectedLOD;bin=null;meta=null;
function lodV28(d,previous,quality,force){
 if(force)return 0;
 const limits=quality===2?[2.9,6.4,13.5]:[3.2,8,17],pad=[.45,.85,1.35];
 let target=d<limits[0]?0:d<limits[1]?1:d<limits[2]?2:3;
 if(previous===undefined||previous<0||previous>3)return target;
 let l=previous;while(l<3&&d>limits[l]+pad[l])l++;while(l>0&&d<limits[l-1]-pad[l-1])l--;return l;
}
function perfStepV28(s,raw,active,now){
 if(!Number.isFinite(raw)||raw<=0||raw>.25){s.slow=0;s.fast=0;return;}
 s.ms+= (raw*1000-s.ms)*.075;
 if(!active){s.slow=0;s.fast=0;return;}
 if(now-s.changed<1800)return;
 if(s.ms>23.5){s.slow+=raw;s.fast=0;if(s.slow>.85){s.level=Math.min(4,s.level+1);s.changed=now;s.slow=0;}}
 else if(s.ms<17.4){s.fast+=raw;s.slow=0;if(s.fast>3.2){s.level=Math.max(0,s.level-1);s.changed=now;s.fast=0;}}
 else{s.slow=0;s.fast=0;}
}
const helpers=lodV28.toString()+'\n'+perfStepV28.toString()+`
const perfV28={ms:16.67,level:0,slow:0,fast:0,changed:0,frames:0,draws:0,triangles:0,indexBytes:0,vertexBytes:0,textureBytes:0,hudAt:0,reportAt:0,show:false};
const scalesV28=[1,.90,.80,.72,.65];let lastRigV28=null;
function assetBytesV28(s){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function indexV28(buf,offset,bytes){let src=offset%4===0?new Uint32Array(buf,offset,bytes/4):new Uint32Array(buf.slice(offset,offset+bytes)),max=0;for(let v of src)max=Math.max(max,v);return max<=65535?{data:Uint16Array.from(src),type:gl.UNSIGNED_SHORT}:{data:src,type:gl.UNSIGNED_INT};}
function perfPanelV28(now){if(!perfV28.show)return;let panel=document.getElementById('perfV28');if(!panel){panel=document.createElement('div');panel.id='perfV28';panel.style.cssText='position:fixed;right:16px;top:110px;z-index:4;pointer-events:none;background:#081016dc;color:#bce6dc;padding:10px 14px;border:1px solid #4c7377;border-radius:5px;font:12px/1.55 monospace;white-space:pre';document.body.append(panel);}
 panel.style.display=scare||medWake?'none':'block';if(now-perfV28.reportAt<250)return;perfV28.reportAt=now;
 panel.textContent=['HOST V28 · F8','FPS (frame interval): '+(1000/Math.max(1,perfV28.ms)).toFixed(1),'Render: '+cv.width+' × '+cv.height,'Dynamic scale: '+Math.round((mode==='lab'?1:scalesV28[perfV28.level])*100)+'%','Draws: '+perfV28.draws.toLocaleString(),'Submitted tris: '+perfV28.triangles.toLocaleString(),'Model buffers: '+((perfV28.indexBytes+perfV28.vertexBytes)/1048576).toFixed(1)+' MiB','Texture estimate: '+(perfV28.textureBytes/1048576).toFixed(1)+' MiB',infectedDetailLabel||'Infected not in view'].join('\\n');
}
document.addEventListener('keydown',e=>{if(e.code!=='F8'||e.repeat)return;e.preventDefault();perfV28.show=!perfV28.show;let panel=document.getElementById('perfV28');if(panel&&!perfV28.show)panel.style.display='none';});
`;
H('let asset=null,gpu={},textures=[],scene=[];',helpers+'\nlet asset=null,gpu={},textures=[],scene=[];');
H("const raw=Uint8Array.from(atob(document.getElementById('model-data').textContent.trim()),c=>c.charCodeAt(0));","const modelNode=document.getElementById('model-data'),raw=assetBytesV28(modelNode.textContent.trim());");
H('asset=meta;await Promise.all(meta.images.map(async(src,k)=>{let im=new Image();im.src=src;await im.decode();','asset=meta;modelNode.remove();for(let k=0;k<meta.images.length;k++){let im=new Image();im.src=meta.images[k];await im.decode();');
H('gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);','let source=im,limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(im.width>limit||im.height>limit){let canvas=document.createElement("canvas"),r=Math.min(limit/im.width,limit/im.height);canvas.width=Math.max(1,Math.floor(im.width*r));canvas.height=Math.max(1,Math.floor(im.height*r));canvas.getContext("2d").drawImage(im,0,0,canvas.width,canvas.height);source=canvas;}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);perfV28.textureBytes+=Math.ceil(source.width*source.height*4*4/3);');
H('textures[k]=t;}));for(const [name,m] of Object.entries(meta.models))','textures[k]=t;}meta.images=[];for(const [name,m] of Object.entries(meta.models))');
H('gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,start+v[0],v[1]),gl.STATIC_DRAW);','gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,start+v[0],v[1]),gl.STATIC_DRAW);perfV28.vertexBytes+=v[1];');
H('gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,start+idx[0],idx[1]),gl.STATIC_DRAW);return {vao,mat,count};','let packedIndex=indexV28(buf,start+idx[0],idx[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,packedIndex.data,gl.STATIC_DRAW);perfV28.indexBytes+=packedIndex.data.byteLength;return {vao,mat,count,indexType:packedIndex.type};');
H('gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_INT,0);','gl.drawElements(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0);perfV28.draws++;perfV28.triangles+=part.count/3;');
H('gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);','if(lastRigV28!==o.rigV26){gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);lastRigV28=o.rigV26;}');
let lo=html.indexOf("let infectedDetailLabel='';function selectInfectedLOD(o){"),hi=html.indexOf('function renderObjects(objects){',lo);if(lo<0||hi<lo)throw Error('LOD source missing');
html=html.slice(0,lo)+`let infectedDetailLabel='',lodHistoryV28=new Map();
function selectInfectedLOD(o){if(!/^infected[1-5]$/.test(o.k))return;let base=o.k,d=Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5)),key=p.f+':'+base+':'+quality+':'+mode,forced=!!scare||mode==='lab',level=lodV28(d,lodHistoryV28.get(key),quality,forced),model=level?base+'L'+level:base;lodHistoryV28.set(key,level);if(gpu[model]){o.k=model;infectedDetailLabel='LOD'+level+' · '+asset.infectedLOD[base][level].toLocaleString()+' tris';}}
`+html.slice(hi);
H('function reset(which,keepLoop=false){','function reset(which,keepLoop=false){lodHistoryV28.clear();perfV28.level=0;perfV28.slow=perfV28.fast=0;perfV28.changed=performance.now();');
H('case \'KeyR\':quality=(quality+1)%3;','case \'KeyR\':quality=(quality+1)%3;lodHistoryV28.clear();perfV28.level=0;perfV28.slow=perfV28.fast=0;perfV28.changed=performance.now();');
H('let ratio=Math.min(devicePixelRatio,[1,1.5,.72][quality],[1440,1920,1024][quality]/innerWidth),w=Math.floor(innerWidth*ratio),h=Math.floor(innerHeight*ratio);','let adaptive=mode==="lab"?1:scalesV28[perfV28.level],ratio=Math.min(devicePixelRatio,[1,1.5,.72][quality],[1440,1920,1024][quality]/innerWidth)*adaptive,w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));');
H('render3D();ui();}requestAnimationFrame(frame);','perfV28.frames++;perfV28.draws=0;perfV28.triangles=0;perfStepV28(perfV28,raw,running&&mode!=="lab"&&!scare&&!medWake&&!document.hidden,now);render3D();if(now-perfV28.hudAt>=33||scare||medWake){ui();perfV28.hudAt=now;}perfPanelV28(now);}requestAnimationFrame(frame);');
H('d.version!==14','d.version!==28');
H('V14 서버가 아닙니다.','V28 서버가 아닙니다.');
H('IMPACT SCARE · V27','FINAL OPTIMIZATION · V28');
if(!server.includes("version:27,build:'27.0'"))throw Error('V27 health missing');
server=server.replace("version:27,build:'27.0'","version:28,build:'28.0'").replace('blackAt:1.20','blackAt:1.20,optimization:28');
const endA=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,endB=html.indexOf('</script>',endA);if(hash(html.slice(endA,endB))!==digest||hash(fs.readFileSync(wp))!==worldHash)throw Error('Asset or map changed');
let tests=0;for(let q of [0,1,2])for(let p of [undefined,0,1,2,3])for(let d of [0,2.9,3.2,4,6.4,8,13.5,17,50]){let l=lodV28(d,p,q,false);if(l<0||l>3||lodV28(d,p,q,true)!==0)throw Error('LOD policy');tests++;}
if(lodV28(3.25,0,1,false)!==0||lodV28(3.15,1,1,false)!==1||lodV28(3.8,0,1,false)!==1||lodV28(2.6,1,1,false)!==0)throw Error('LOD hysteresis');
let state={ms:16.67,level:0,slow:0,fast:0,changed:0};for(let i=0;i<360;i++)perfStepV28(state,1/30,true,i*1000/30);if(state.level!==4)throw Error('Adaptive downscale');let slow=state.level;for(let i=0;i<2400;i++)perfStepV28(state,1/60,true,12000+i*1000/60);if(state.level!==0)throw Error('Adaptive recovery');perfStepV28(state,1,false,60000);if(state.level!==0)throw Error('Inactive state');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V28 stage 6: '+JSON.stringify(stat)+'; '+tests+' LOD policy tests; adaptive scale '+slow+' to '+state.level+' recovery verified; model SHA256 unchanged '+digest+'; world unchanged; 4K atlas retained; JS syntax OK');
})();
