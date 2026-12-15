'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {stepHopV34,resetHopV34}=require('../src-v34/assets/movement.js');
const source=fs.readFileSync('src-v34/assets/client-3.js','utf8');
const p={x:0,y:6,a:0,f:0,life:2,stam:100},r={size:40};
const ctx={p,inv:['key','hammer'],selected:0,net:null,flash:true,wrap:(x,n)=>(x+n)%n,solid:()=>false,pitch:0};
vm.runInNewContext(source.slice(source.indexOf('function grip58('),source.indexOf('function firstPerson56(')),ctx);
for(const rate of [30,60,120]){
 const dt=1/rate;
 for(const [h,hunter,crouch,pass] of [[.31,false,false,true],[.44,false,false,true],[.57,false,false,true],[.65,false,false,false],[.31,true,false,false],[.31,false,true,false]]){
  resetHopV34(p);let x=0,braced=false;
  for(let i=0;i<rate;i++){
   const over=q=>q>=.55&&q<=1.4;
   const step=stepHopV34(p,dt,{forward:1,side:0,crouch,support:over(x)&&p.jumpZ>=h?h:0,probe58:dx=>over(x+.36*dx)?h:0},2.3,hunter);
   if(!over(x+step.dx)||p.jumpZ>=h)x+=step.dx;
   if(p.vault58>0)braced=true;
  }
  assert.equal(x>1.4,pass);assert.equal(braced,pass&&h>.36);
 }
 resetHopV34(p);ctx.solid=()=>false;ctx.selected=0;
 const v={move:1.25,air:0,sit:0,lean:0,turn:0,phase:1,g:[0,0,0,0],land:0};
 for(let i=0;i<rate;i++)ctx.equipment58(v,dt,i*dt,r);
 assert.equal(v.grip,.36);assert(v.leftGrip>.7);
 const before=v.hands[0][2];ctx.selected=1;ctx.solid=()=>true;
 for(let i=rate;i<2*rate;i++)ctx.equipment58(v,dt,i*dt,r);
 assert(v.grip>.7&&v.wall>.9&&v.hands[0][2]<before-.08);
 v.g=[1,1,0,0];ctx.equipment58(v,dt,2,r);
 assert(v.hands.flat().every(Number.isFinite));
 const [x,y,z]=v.hands[1];assert(Math.hypot(x-.149,y+.145,z+.025)<=.4091);
}
console.log('V58 traversal, reach, grip and wall proximity passed');
let lines=0,sounds=0;
const brush=new Proxy({},{get:(_,k)=>k==='lineTo'?()=>lines++:k.startsWith('create')?()=>({addColorStop(){}}):()=>{}});
const canvas={style:{},getContext:()=>brush,setAttribute(){}};
Object.assign(ctx,{cv:{after(){}},document:{createElement:()=>canvas},damage:0,TAU:2*Math.PI,noiseSfx:()=>sounds++,beep:()=>sounds++});
vm.runInNewContext(source.slice(source.indexOf('let visor58='),source.indexOf('function grip58(')),ctx);
const local={move:1.25};
ctx.helmet58(local,.1,10);const base=lines;lines=0;p.life=1;
ctx.helmet58(local,.1,10.1);assert(lines>base&&sounds>0&&local.heat>0);
ctx.helmet58(null,.1,11);assert(canvas.hidden);
console.log('V58 visor, audio scheduling and hide passed');
