'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {propGeometryV34,PROP_MATERIALS_V34}=require('../src-v34/assets/prop-meshes.js');
const meshes=propGeometryV34();
test('detailed meshes use WebGL vertex stride, finite normalized normals, correct winding and nonzero triangles',()=>{
 let count=0;for(const [name,parts] of Object.entries(meshes))for(const [mat,g] of Object.entries(parts)){
  assert.ok(PROP_MATERIALS_V34[mat],name+' material');assert.equal(g.v.length%8,0);assert.equal(g.ix.length%3,0);
  assert.ok(g.v.every(Number.isFinite));assert.ok(g.ix.every(i=>Number.isInteger(i)&&i>=0&&i<g.v.length/8));
  for(let i=0;i<g.v.length;i+=8)assert.ok(Math.abs(Math.hypot(...g.v.slice(i+3,i+6))-1)<1e-6);
  for(let i=0;i<g.ix.length;i+=3){const [a,b,c]=g.ix.slice(i,i+3).map(j=>g.v.slice(j*8,j*8+8));const u=b.slice(0,3).map((v,j)=>v-a[j]),v=c.slice(0,3).map((x,j)=>x-a[j]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert.ok(Math.hypot(...n)>1e-8);assert.ok(n.reduce((s,x,j)=>s+x*a[3+j],0)>0);}
  count+=g.ix.length/3;
 }assert.ok(count>1800&&count<12000);console.log('Prop triangle count:',count);
});
test('paper, cup, hollow tray, electrical effects and pickup tools have independent surface materials',()=>{
 for(const [name,keys] of Object.entries({propPaperV34:['paper','edge','fold','ink','stamp','steel'],propCupV34:['ceramic','coffee','glaze'],propTrayV34:['tray','dark','steel','rim'],propLedV34:['green','steel','dark'],propSparkV34:['spark','core'],pickupKeyV34:['steel'],pickupHammerV34:['rubber','steel'],pickupCapsuleV34:['blue','green','steel']}))for(const key of keys)assert.ok(meshes[name][key],name+' '+key);
 for(const name of Object.keys(meshes))assert.ok(Object.values(meshes[name]).reduce((n,g)=>n+g.ix.length/3,0)>12,name);
 assert.ok(PROP_MATERIALS_V34.steel.metal>.75);assert.ok(PROP_MATERIALS_V34.paper.rough>.75);assert.ok(PROP_MATERIALS_V34.core.emit[2]>1);
});
