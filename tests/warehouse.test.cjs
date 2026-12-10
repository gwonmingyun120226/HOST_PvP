'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {crateEndV34,cratePoseV34,crateWallV34,startCrateV34,tickCratesV34,crateAimV34}=require('../src-v34/assets/warehouse-physics.js');
const world=require('../src-v34/world.js');
test('actual warehouse crates fall and block both roles',()=>{
 const w=world(),r=w.rings[3];
 assert.ok(r.cratesV34.length>0);
 let b=r.cratesV34[0];assert.equal(b.age,-1);
 assert.ok(startCrateV34(r,b,[],3));
 const before=cratePoseV34(b);assert.ok(before.bottom>0);
 tickCratesV34(w.rings,crateEndV34(b)+1);
 const after=cratePoseV34(b);assert.equal(after.bottom,0);assert.equal(after.x,b.tx);assert.equal(after.y,b.ty);
 assert.ok(crateWallV34(r,b.tx,b.ty));assert.ok(w.solid(3,b.tx,b.ty,false));assert.ok(w.solid(3,b.tx,b.ty,true));
 assert.equal(startCrateV34(r,b,[],3),false);
});
test('warehouse targeting and occupied landing protection',()=>{
 const r={size:20,rooms:[{x0:1,x1:12,y0:1,y1:11}],grid:Array.from({length:13},()=>Array(20).fill(0)),cratesV34:[]};
 const b={sx:5.5,sy:5.5,tx:6.5,ty:5.5,w:.5,d:.5,h:.5,raised:.5,age:-1};r.cratesV34.push(b);
 const p={f:3,x:4.5,y:5.5,a:0,life:2};
 assert.equal(crateAimV34(r,p),b);assert.equal(crateAimV34(r,{...p,a:Math.PI}),null);
 assert.equal(startCrateV34(r,b,[{f:3,x:6.5,y:5.5,life:2}],3),false);
 assert.ok(startCrateV34(r,b,[p],3));
});
