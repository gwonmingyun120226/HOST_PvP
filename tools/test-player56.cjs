const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('src-v34/assets/client-3.js','utf8');
const p={a:0,f:0},r={size:40},ctx={p,keys:{},TAU:2*Math.PI,ease:t=>t*t*(3-2*t),wrap:(a,n)=>(a+n)%n,delta:(a,b,n)=>(a-b+n*1.5)%n-n*.5};
vm.runInNewContext(src.slice(src.indexOf('const actors56='),src.indexOf('function splitCrew57(')),ctx);
for(const rate of [30,60,120]){
 let t=0,q={x:39.8,y:5,heading:0,jumpZ:0},v;
 const walk=(x,y,n=rate)=>{for(let i=0;i<n;i++){
  q.x=ctx.wrap(q.x+x/rate,40);q.y+=y/rate;
  v=ctx.stride56(p,q,r,1/rate,t+=1/rate,true);
  assert(Number.isFinite(v.phase)&&Number.isFinite(v.turn));
 }};
 walk(2.3,0);assert(v.forward>.98&&v.move>.98);
 walk(-2.3,0);assert(v.forward<-.98);
 walk(0,2.3);assert(v.side>.98);
 walk(3.6,0);assert(v.move>1.2);
 q.heading=1.2;walk(0,0,2);assert(v.turn>0&&v.move>0);
 ctx.keys.KeyC=true;walk(0,0);assert(v.low>.98&&v.move<.01);
 ctx.keys.KeyC=false;q.jumpZ=.25;walk(0,0);assert(v.air>.95);
 q.jumpZ=.13;walk(0,0,1);q.jumpZ=0;walk(0,0,1);assert(v.land>.4);
 p.seat={h:.41,rot:0};walk(0,0);assert(v.sit>.99);p.seat=null;walk(0,0);assert(v.sit<.01);
}
assert.equal(ctx.sole56({heightAt:(x,y)=>x*.02+y*.01},2,1,0),.05);
for(const kind of ['push','pull','floor','drawer','service']){
 const g=ctx.gestureFrame56({kind,start:1},kind==='service'?1.8:1.3);
 assert(g[0]>.8);assert.equal(g[2]>0,kind==='floor');assert.equal(g[3]>0,kind==='service');
 assert(ctx.gestureFrame56({kind,start:1},4).every(n=>n===0));
}
console.log('V56 movement and interactions passed');
