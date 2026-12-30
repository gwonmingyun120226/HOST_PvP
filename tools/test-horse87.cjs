'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require.resolve('../src-v34/assets/client-3.js'),'utf8'),slice=src.slice(src.indexOf('function footIndices87('),src.indexOf('function hunterView61('));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=q=>{const n=Math.hypot(...q);assert(n>0);return q.map(x=>x/n)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const pads50=[null,null,null,[[-.207,.527],[.184,.175],[-.153,-.485],[.160,-.073]],[[-.283,.392],[.294,.388],[-.312,-.272],[.301,-.153]],[[-.363,.594],[.355,.594],[-.429,.132],[.421,.132],[-.413,-.545],[.404,-.545]]];
const ctx={dot,norm,cross,Math,pads50,perspective:()=>new Float32Array(16)};
vm.createContext(ctx);vm.runInContext(slice,ctx);
let rays=0,maxX=0,maxY=0;const angle=u=>Math.sign(u)*(1.20*Math.abs(u)+1.85432619*Math.abs(u)**3);
assert(Math.abs(angle(1)*180/Math.PI-175)<.001);assert(Math.abs(angle(-1)*180/Math.PI+175)<.001);
for(let i=-71;i<=71;i++)for(let j=-20;j<=20;j++)for(let k=-80;k<=80;k++){
 const p=i*.02,dy=Math.atan(j/20*.57),e=p+dy*Math.min(1,(dy>0?1.54-p:1.54+p)/Math.atan(.57)),theta=angle(k/80),a=Math.abs(theta),front=[Math.cos(p),Math.sin(p),0],up=[0,1,0],dir=[Math.cos(e)*Math.cos(theta),Math.sin(e),Math.cos(e)*Math.sin(theta)];
 // Camera right for +X front is +Z. Test both sectors in the seam overlap.
 const sectors=[];if(a<=47*Math.PI/180)sectors.push(0);if(a>=43*Math.PI/180)sectors.push(Math.sign(theta));
 for(const sector of sectors){
  const b=ctx.horseBasis87(front,up,p,sector),right=norm(cross(b.f,b.up)),z=dot(dir,b.f),pr=ctx.horseProjection87(sector,p),x=dot(dir,right)/z*pr[0],y=dot(dir,b.up)/z*pr[5];
  assert(z>.25,'ray behind face');assert(Math.abs(x)<1&&Math.abs(y)<1,'ray falls off atlas '+[p,e,theta,sector,x,y]);
  maxX=Math.max(maxX,Math.abs(x));maxY=Math.max(maxY,Math.abs(y));rays++;
 }
}
console.log('350° panorama mapping; '+rays+' rays, seam overlap, pitch extremes, max normalized sample',maxX.toFixed(3),maxY.toFixed(3));
for(const st of [3,4,5]){
 const v=new Float32Array(12*8),idx=Uint32Array.from([0,1,2,3,4,5,6,7,8,9,10,11]),weights=new Float32Array(12*6);
 for(let i=0;i<12;i++){const j=i*8;v[j]=i<6?-.24:.02;v[j+1]=i<3?.08:i<6?.7:.08;v[j+2]=.46;v[j+6]=i<3?5:10;weights[i*6]=i<3?1:0;}
 assert.deepEqual(Array.from(ctx.footIndices87(v,idx,st,st>=4?weights:null,false)),[0,1,2]);assert.deepEqual(Array.from(ctx.footIndices87(v,idx,st,null,true)),[0,1,2]);
}
assert(src.includes('head61&&head61.st>=3'));assert(src.includes('look>-.35'));assert(src.includes('if(horse87){'));assert(src.includes("gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h)"));assert(src.includes("if(horseView87.x>.5){outColor=vec4(horseVision87(),1.);return;}"));assert(src.includes("f1('footView87',0)"));console.log('Original foot extraction excludes torso/tail; first-person stages 3–5 only; state restoration OK');
const viewports=[],scissors=[],renders=[],state=[];
Object.assign(ctx,{gl:{SCISSOR_TEST:1,viewport(...v){viewports.push(v)},scissor(...v){scissors.push(v)},enable(x){state.push(['enable',x])},disable(x){state.push(['disable',x])}},quality:1,perfV28:{level:0},setCamera(){},i1(){},renderObjects(x){renders.push(x)},cullVisualV358:(o)=>o,isArena:()=>false,mode:'hunter'});
vm.runInContext('drawHunterFeet87=()=>{};',ctx);
const scene=[{k:'test'}];let r=ctx.renderHorse87(scene,{complex:true},[0,1,0],[1,0,0],[0,1,0],0,100001,1440,900,null,0);
assert.equal(r[0],.70);assert.equal(scissors.length,3);assert.equal(viewports.length,4);assert.deepEqual(viewports.at(-1),[0,0,1440,900]);assert.deepEqual(state.at(-1),['disable',1]);assert(renders.every(x=>x===scene));const pixels=scissors.reduce((a,x)=>a+x[2]*x[3],0);assert(pixels<1440*900&&pixels>1440*900*.97);
for(let level=0;level<5;level++){
 const a=ctx.horseLayout88(1440,900,level);
 const sum=a.rects.reduce((n,q)=>n+q[2]*q[3],0);assert(sum<=1440*900);
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const [x,y,w,h]=a.rects[i],[X,Y,W,H]=a.rects[j];assert(x+w<=X||X+W<=x||y+h<=Y||Y+H<=y);}
 assert(a.centerW>=1008);assert(a.sideW>=403);
 console.log('Tier '+level+': center '+a.centerW+' px, each side '+a.sideW+'×'+a.sideH+', '+(100*sum/(1440*900)).toFixed(1)+'% pixel area');
}
assert(src.includes('gl.viewport(0,0,cv.width,cv.height)'));assert(src.includes("gpu[key+'L'+lod]"));assert(src.includes('horseScale88'));
console.log('Packed atlas, viewport/scissor restoration and display upscaling passed');
const build=fs.readFileSync(require.resolve('./host-humanoid.cjs'),'utf8'),cull=build.slice(build.indexOf('function cullHost67('),build.indexOf('const wetCache67='));
let boundCalls=0,wallCalls=0;
Object.assign(ctx,{rings:[{complex:true}],p:{f:0},scare:false,bounds67:o=>{boundCalls++;return o.b},walls67:()=>[{axis:0,other:2,coord:2,range:[-20,20]}],blocked67:b=>{wallCalls++;return !!b.blocked},world:(x,z,y)=>[x,y,z]});
vm.runInContext(cull,ctx);
const objects=Array.from({length:500},(_,i)=>({k:'test',b:{c:[Math.sin(i*1.23)*25,Math.cos(i*.82)*3,Math.sin(i*2.37)*25],r:.35+(i%8)*.2,blocked:i%11===0}}));
objects.push({k:'unknown'},{k:'infected3',x:4,z:2,y:0,sc:[1,1,1],motion:[3]});
for(let p=-1.42;p<=1.42;p+=.1){
 const front=[Math.cos(p),Math.sin(p),0],up=[0,1,0],views=[-1,0,1].map(sector=>({...ctx.horseBasis87(front,up,p,sector),pr:ctx.horseProjection87(sector,p)}));
 boundCalls=wallCalls=0;const old=views.map(q=>ctx.cullHost67(objects,[0,1,0],q.f,q.up,100001,q.pr)),oldBounds=boundCalls,oldWalls=wallCalls;
 boundCalls=wallCalls=0;const result=ctx.cullHorse88(objects,[0,1,0],100001,views);
 for(let i=0;i<3;i++)assert.deepEqual(Array.from(result[i]),Array.from(old[i]));
 assert.equal(boundCalls*3,oldBounds);assert(wallCalls<=oldWalls);
}
console.log('Shared culling matches three independent conservative passes; 66.7% fewer bound lookups, no repeated wall tests');
