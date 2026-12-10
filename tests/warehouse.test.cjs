'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {crateEndV34,cratePoseV34,crateWallV34,startCrateV34,tickCratesV34,crateAimV34}=require('../src-v34/assets/warehouse-physics.js');
const world=require('../src-v34/world.js');
test('actual warehouse crates fall and block both roles',()=>{
 const w=world(),r=w.rings[3];
 assert.ok(r.cratesV34.length>1000);assert.ok(r.cratesV34.every(b=>b.rackIndex!==undefined));
 let b=r.cratesV34.find(b=>b.landings.length);assert.equal(b.age,-1);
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

const {crateImpactV34,crateTestViewV34}=require('../src-v34/assets/warehouse-physics.js');
test('gravity and damped bounces settle exactly; impact fires once',()=>{
 const b={sx:0,sy:0,tx:1,ty:0,raised:1,w:.5,d:.5,age:0},r={cratesV34:[b],size:20};
 let hits=0;const advance=dt=>tickCratesV34([r],dt,()=>hits++);
 advance(.28);assert.ok(cratePoseV34(b).bottom<1&&cratePoseV34(b).bottom>0);
 advance(crateImpactV34(b)-b.age+.02);assert.equal(hits,1);assert.ok(cratePoseV34(b).bottom>0);
 advance(10);assert.equal(cratePoseV34(b).bottom,0);assert.equal(hits,1);
});
test('warehouse preview starts directly in front of a reachable physical crate',()=>{
 const w=world(),r=w.rings[3],view=crateTestViewV34(r,(x,y)=>w.solid(3,x,y,false));
 assert.ok(view);const b=r.cratesV34[view.crateIndex];
 assert.equal(crateAimV34(r,view,view.pitch,b),b);
 assert.ok(startCrateV34(r,b,[view],3));
 assert.ok(w.solid(3,b.tx,b.ty,false));assert.ok(w.solid(3,b.tx,b.ty,true));
});

test('original shelf carton count, dimensions, and valid aisle landings',()=>{
 const {rackCartonSpecsV34,crateLandingsV34}=require('../src-v34/assets/warehouse-physics.js');
 const w=world(),r=w.rings[3];
 assert.equal(r.cratesV34.length,r.racks.reduce((n,q)=>n+rackCartonSpecsV34(q.variant).length,0));
 assert.ok(r.racks.every(q=>q.cartonsV34.length>0));
 for(const b of r.cratesV34){const rack=r.racks[b.rackIndex],spec=rackCartonSpecsV34(rack.variant)[b.slot];assert.equal(b.sx,rack.x+spec.x*rack.len);assert.equal(b.raised,spec.y);assert.equal(b.w,spec.w*rack.len);for(const pos of b.landings)assert.equal(r.grid[Math.floor(pos.ty)][Math.floor(pos.tx)],0);}
 assert.ok(r.cratesV34.filter(b=>b.landings.length).length>500);
 const v=crateTestViewV34(r,(x,y)=>w.solid(3,x,y));assert.ok(v);const b=r.cratesV34[v.crateIndex];assert.ok(crateLandingsV34(b,v).length);
 assert.ok(startCrateV34(r,b,[v],3));assert.equal(r.activeCratesV34.length,1);assert.equal(Math.sign(b.ty-b.sy),Math.sign(v.y-b.sy));
});
