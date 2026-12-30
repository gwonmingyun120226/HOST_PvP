'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require.resolve('../src-v34/assets/client-3.js'),'utf8');
const code=src.slice(src.indexOf('function hostHandGeometry86('),src.indexOf('// Position based ragdoll'));
const norm=q=>{const l=Math.hypot(...q);assert(l>0);return q.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const gpu={},calls=[],draws=[],uploads=[],attrs=[],U={handBasis85:1,self61:2,handPose86:3},gl={UNSIGNED_INT:5125,VERTEX_ATTRIB_ARRAY_ENABLED:1,VERTEX_ATTRIB_ARRAY_BUFFER_BINDING:2,VERTEX_ATTRIB_ARRAY_SIZE:3,VERTEX_ATTRIB_ARRAY_TYPE:4,VERTEX_ATTRIB_ARRAY_NORMALIZED:5,VERTEX_ATTRIB_ARRAY_STRIDE:6,VERTEX_ATTRIB_ARRAY_POINTER:7,ARRAY_BUFFER:8,ELEMENT_ARRAY_BUFFER:9,STATIC_DRAW:10,bindVertexArray(){},createVertexArray:()=>({}),getVertexAttrib(i,k){return k===1?[0,1,2,7,8,9].includes(i):k===2?'buffer'+i:k===3?3:k===4?5126:0},getVertexAttribOffset:()=>0,bindBuffer(){},enableVertexAttribArray(i){attrs.push(i)},vertexAttribPointer(){},createBuffer:()=>({}),bufferData(target,data){assert.equal(target,9);uploads.push(data)},uniformMatrix3fv(_,transpose,b){assert(!transpose);assert(Math.abs(b[0]*(b[4]*b[8]-b[5]*b[7])-b[3]*(b[1]*b[8]-b[2]*b[7])+b[6]*(b[1]*b[5]-b[2]*b[4])-1)<1e-6)},depthRange(...v){calls.push(v)},uniform1f(_,v){calls.push(v)}};
const ctx={gpu,norm,cross,Math,p:{hold61:0},U,gl,perfV28:{indexBytes:0},v3:()=>{},drawPart(o,part){draws.push({o,part})}};
vm.createContext(ctx);vm.runInContext(code,ctx);
const v=new Float32Array(12*8);for(let i=0;i<12;i++){v[i*8+1]=i>=9?1.5:.85;v[i*8+6]=i<3?-1:i<6?1:i<9?0:1;}
const idx=Uint32Array.from([0,1,2,3,4,5,6,7,8,9,10,11,0,1,6,3,4,9]);
for(const st of [1,2])for(const side of [-1,1]){
 const {indices,axes}=ctx.hostHandGeometry86(v,idx,st,side,true);
 assert.deepEqual(Array.from(indices),side===1?[0,1,2]:[3,4,5]);assert.equal(axes.length,3);
}
const v2=new Float32Array(1200*8),idx2=new Uint32Array(1200);for(let i=0;i<1200;i++){v2[i*8+1]=.85;v2[i*8+6]=i<600?-1:1;idx2[i]=i;}
for(const st of [1,2])ctx.initHostHands86(v2,idx2,{vao:{},mat:st+5},st,st===1);
assert.equal(uploads.length,4);assert.equal(ctx.perfV28.indexBytes,9600);assert.equal(attrs.length,24);
for(const aspect of [.5625,1.33,1.78,2.4])for(const st of [1,2,3,4,5])for(const strike of [0,1]){
 draws.length=calls.length=0;const t=1/Math.tan(Math.PI/6.4),pr=[t/aspect,0,0,0,0,t];
 ctx.hunterHands85({st,phase:.6,motion:.7,strike,roar:0},[1,2,3],[1,0,0],[0,1,0],pr,0);
 if(st>2){assert.equal(draws.length,0);assert.equal(calls.length,0);continue}
 assert.deepEqual(calls,[[0,.025],1,0,[0,1]]);assert.equal(draws.length,2);
 for(const {o,part} of draws){assert.equal(part.mat,st+5);assert.equal(o.motion[0],st);assert(o.z<-.35);assert(part.count===600);}
}
assert(!src.includes('function hunterBody61('));assert(!src.includes('function initHunterHands85('));assert(src.includes('tc=uv;\n if(self61>.5)'));assert(src.includes('if(head61&&!inShaft)hunterHands85(head61,eye,f,up,projection,now)'));assert(src.includes("&&mode!=='hunter'&&p.f===m.f"));
console.log('Original-index-only arms, shared six attributes / materials, torso exclusion, stage isolation and pose matrix OK');
