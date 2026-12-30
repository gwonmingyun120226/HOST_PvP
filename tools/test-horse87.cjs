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
  const b=ctx.horseBasis87(front,up,p,sector),right=norm(cross(b.f,b.up)),z=dot(dir,b.f),pr=ctx.horseProjection87(sector),x=dot(dir,right)/z*pr[0],y=dot(dir,b.up)/z*pr[5];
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
assert.equal(r[0],.25);assert.equal(scissors.length,3);assert.equal(viewports.length,4);assert.deepEqual(viewports.at(-1),[0,0,1440,900]);assert.deepEqual(state.at(-1),['disable',1]);assert(renders.every(x=>x===scene));const pixels=scissors.reduce((a,x)=>a+x[2]*x[3],0);assert(pixels<1440*900*.9&&pixels>1440*900*.86);
console.log('Shared single atlas, '+(100*pixels/(1440*900)).toFixed(1)+'% of normal pixel raster area; viewport/scissor restored');
