'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require.resolve('../src-v34/assets/client-3.js'),'utf8');
const code=src.slice(src.indexOf('function initHunterHands85('),src.indexOf('// Position based ragdoll'));
const norm=q=>{const l=Math.hypot(...q);assert(l>0);return q.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const gpu={},asset={mats:[]},calls=[],draws=[];
const ctx={gpu,asset,norm,cross,TAU:Math.PI*2,Math,p:{hold61:0},U:{handBasis85:1,self61:2},v3:()=>{},gl:{uniformMatrix3fv(_,transpose,b){assert(!transpose);assert(Math.abs(b[0]*(b[4]*b[8]-b[5]*b[7])-b[3]*(b[1]*b[8]-b[2]*b[7])+b[6]*(b[1]*b[5]-b[2]*b[4])-1)<1e-6)},depthRange(...v){calls.push(v)},uniform1f(_,v){calls.push(v)}},addMat(name,col){return asset.mats.push({name,col})-1},makeMesh(v,i,mat){assert(v.every(Number.isFinite));assert(i.every(j=>Number.isInteger(j)&&j>=0&&j<v.length/8));return [{v,i,mat}]},drawPart(o,part){draws.push({o,part})}};
vm.createContext(ctx);vm.runInContext(code+'\ninitHunterHands85();',ctx);
assert.equal(Object.keys(gpu).length,4);
for(const [k,parts] of Object.entries(gpu)){
 const tris=parts.reduce((n,g)=>n+g.i.length/3,0);
 assert(tris<2200&&tris>800,k+' triangle budget '+tris);
 console.log(k,tris+' triangles');
}
for(const aspect of [.5625,1.33,1.78,2.4]){
 for(const st of [1,2,3,4,5])for(const strike of [0,1]){
  draws.length=calls.length=0;const t=1/Math.tan(Math.PI/6.4),pr=[t/aspect,0,0,0,0,t];
  ctx.hunterHands85({st,phase:.6,motion:.7,strike,roar:0},[1,2,3],[1,0,0],[0,1,0],pr,0);
  if(st>2){assert.equal(draws.length,0);assert.equal(calls.length,0);continue}
  assert.deepEqual(calls,[[0,.025],1,0,[0,1]]);
  const bounds={};
  for(const {o,part:{v}} of draws){
   const side=Number(o.k.split('_').at(-1)),b=bounds[side]??={left:Infinity,right:-Infinity,low:Infinity,high:-Infinity};
   for(let j=0;j<v.length;j+=8){
    const [X,Y,Z]=v.slice(j,j+3).map((x,i)=>x*o.sc[i]),c=Math.cos(o.rxV34),s=Math.sin(o.rxV34),y=Y*c-Z*s,z=Y*s+Z*c,C=Math.cos(o.rot),S=Math.sin(o.rot),depth=-(o.z-X*S+z*C),px=(o.x+X*C+z*S)*pr[0]/depth,py=(o.y+y)*pr[5]/depth;
    assert(depth>.12,'near camera clipping');b.left=Math.min(b.left,px);b.right=Math.max(b.right,px);b.low=Math.min(b.low,py);b.high=Math.max(b.high,py);
   }
  }
  for(const b of Object.values(bounds)){assert(b.left<1&&b.right>-1&&b.high>-.94&&b.low<1,'hand invisible');}
  if(!strike)assert(bounds[-1].right<.10&&bounds[1].left>-.10,'central view blocked');
 }
}
assert(!src.includes('function hunterBody61('));assert(src.includes('if(head61&&!inShaft)hunterHands85(head61,eye,f,up,projection,now)'));assert(src.includes("&&mode!=='hunter'&&p.f===m.f"));
console.log('Stages 1/2 isolated camera meshes; 3–5 no self draws; near-plane, aspect, animation and state restoration OK');
