// Run from the project root with node tools/test-motion-v54.cjs.
const assert=require('node:assert/strict'),src=require('fs').readFileSync('src-v34/assets/client-3.js','utf8');
const TAU=2*Math.PI,wrap=(x,n)=>((x%n)+n)%n,delta=(x,y,n)=>wrap(x-y+n/2,n)-n/2;
const mode='story',m={},p={f:0},r={size:100,grid:[],rooms:[{doorX:2,doorY:4}],lifts:[]};
const solid=(f,x,z)=>z>7.1,asset={models:{door:{max:[1,4,1]}},crown46:{3:1.76,4:1.76,5:1.76}};
const beastScaleV384=()=>[1,1,1],ease=x=>Math.max(0,Math.min(1,x));
let stage=0;
eval(src.slice(src.indexOf('function doorDuck('),src.indexOf('let lastTissue50='))+
 src.slice(src.indexOf('function dynamics54('),src.indexOf('function safeDuck53('))+`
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
 assert(peak>.1&&low<0&&Math.abs(o.dynamics54[0])<.02);
}
`);
console.log('V54: stride, ring seam, clearance, obstacle and braking passed for five stages');
