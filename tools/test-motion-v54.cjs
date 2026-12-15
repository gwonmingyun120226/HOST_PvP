// Run from the project root with node tools/test-motion-v54.cjs.
const assert=require('node:assert/strict'),src=require('fs').readFileSync('src-v34/assets/client-3.js','utf8');
const TAU=2*Math.PI,wrap=(x,n)=>((x%n)+n)%n,delta=(x,y,n)=>wrap(x-y+n/2,n)-n/2;
const mode='story',m={},p={f:0},r={size:100,grid:[],rooms:[{doorX:2,doorY:4}],lifts:[]};
const solid=(f,x,z)=>z>7.1,asset={models:{door:{max:[1,4,1]}},crown46:{3:1.76,4:1.76,5:1.76}};
const beastScaleV384=()=>[1,1,1],ease=x=>Math.max(0,Math.min(1,x));
let stage=0;
eval(src.slice(src.indexOf('function doorDuck('),src.indexOf('let lastTissue50='))+
 src.slice(src.indexOf('const spine55='),src.indexOf('function safeDuck53('))+`
for(const fps of [30,60,120]){
 const r={size:64,complex:true,grid:Array.from({length:13},(_,y)=>Array.from({length:64},(_,x)=>y<4||x>=19?1:0))};
 const v={},o={x:14,z:-1.5,sc:[1.28,1.28,1.28],motion:[4,0,1,0]};
 let min=9,max=0,prev=null,where=0;
 for(let i=0;i<fps*6;i++){
 const t=i/fps;o.x=14+.65*t;o.rot=1.85*t;o.motion[1]=t*10;o.motion[3]=t;
 tail55(o,r,v,1/fps);
 const a=o.tail55,c=Math.cos(o.rot),s=Math.sin(o.rot);
 for(let j=5;j<=18;j++){
 let x=o.x+c*a[4*j]+s*a[4*j+1],z=o.z+6.5-s*a[4*j]+c*a[4*j+1];
 min=Math.min(min,z-4,19-x);
 if(j===18){if(prev){let step=Math.hypot(x-prev[0],z-prev[1]);if(step>max){max=step;where=t}}prev=[x,z]}
 }
 }
 assert(min>.08 && max*fps<10, [fps,min,max,where].join(","));
}

// Ring inspection spawn has two aligned open doors. Grid-only tests miss the rails.
for(const fps of [30,60,120]){
 const ring={size:144,rooms:[{doorX:10,y0:1,doorY:4,open:true},{doorX:10,y0:8,doorY:8,open:true}],
  grid:Array.from({length:13},(_,y)=>Array.from({length:144},(_,x)=>(y===4||y===8)&&x!==10?1:0))};
 const v={},o={x:10.55,z:0,sc:[1.275,1.275,1.275],motion:[4,0,0,0]};
 for(let i=0;i<fps*4;i++){
  o.rot=i*TAU/fps;o.motion[3]=i/fps;
  tail55(o,ring,v,1/fps);
  for(let j=5;j<=18;j++){
   const z=-Math.sin(o.rot)*o.tail55[4*j]+Math.cos(o.rot)*o.tail55[4*j+1];
   assert(Math.abs(z)<1.14);
  }
 }
 o.z=1.3;o.rot=Math.PI;
 tail55(o,ring,v,1/fps);
 assert(o.tail55[1]>2 && o.tail55[0]>-1.15);
}
for(stage=0;stage<5;stage++){
 const st=stage+1,a={x:2.5,y:4.5};
 asset.models.door.max[1]=4;
 assert.equal(doorDuck(a,r),0);
 asset.models.door.max[1]=2.9;
 assert(doorDuck(a,r)>.45);
 const v={turn:1,lag:.4},o={motion:[st,0,1,0],pose:[0,0,0,0],rot:0,x:99.8,y:0,z:0,sc:[1,1,1],contacts47:v};
 let peak=0,low=0;
 for(let i=0;i<90;i++){
  if(i<30)o.x=wrap(o.x+.04,100);
  dynamics54(o,r,1/60,i/60);
  assert(o.limits54[3]<.61 && o.limits54[2]>2);
  assert(o.dynamics54.every(Number.isFinite));
  if(i===1){
   const stance=st===2?.45:st===1?.62:.68;
   const reach=st<3?Math.min(.27,(.82+.07*stage)*stance/2):st===3?.18:.155;
   assert(Math.abs(o.motion[1]*2*reach/(TAU*stance)-.04)<1e-6);
  }
  if(i>=30){peak=Math.max(peak,o.dynamics54[0]);low=Math.min(low,o.dynamics54[0]);}
 }
 assert(Math.abs(o.dynamics54[0])<.02);
 // Sparse updates should still advance the gait between samples.
 for(let j=0;j<60;j++){
  if(j%3===0)o.x+=.09;
  const before=o.motion[1];
  dynamics54(o,r,1/60,2+j/60);
  assert(o.motion[1]>before && o.motion[1]-before<.65);
 }
 assert(peak>.1&&low<0);
}
`);
console.log('V54: stride, ring seam, clearance, obstacle and braking passed for five stages');
