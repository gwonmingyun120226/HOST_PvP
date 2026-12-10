'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {resetHopV34,hopEventV34,stepHopV34,stopHopBoostV34}=require('../src-v34/assets/movement.js');
const player=()=>({a:0,stam:100});
const step=(p,crouch=false,forward=1,hunter=false,dt=.025)=>stepHopV34(p,dt,{crouch,forward,side:0},hunter?3:2.3,hunter);
test('both roles jump and return to the floor; no double jump',()=>{
 for(const hunter of [false,true]){
 const p=player();resetHopV34(p);hopEventV34(p,'jump');let q=step(p,false,1,hunter);assert.ok(q.jumped&&p.jumpZ>0);let peak=p.jumpZ;
 hopEventV34(p,'jump');for(let i=0;i<60;i++){q=step(p,false,1,hunter);assert.equal(q.jumped,false);peak=Math.max(peak,p.jumpZ);}
 assert.equal(p.jumpZ,0);assert.ok(peak>.65&&peak<.9);
 }
});
test('release crouch and jump gives forward impulse with stamina cost',()=>{
 for(const hunter of [false,true]){
 const p=player();resetHopV34(p);hopEventV34(p,'crouch_on');step(p,true,1,hunter);hopEventV34(p,'crouch_off');hopEventV34(p,'jump');const q=step(p,false,1,hunter);assert.ok(q.boosted);assert.ok(q.dx/.025>5);assert.equal(p.stam,88);assert.equal(p.slideHop,1);
 stopHopBoostV34(p);assert.equal(p.slideHop,0);assert.ok(step(p,false,1,hunter).dx/.025<4);
 }
});
test('jump before release within the same input window, delayed release, and no forward input',()=>{
 let p=player();resetHopV34(p);hopEventV34(p,'crouch_on');step(p,true);hopEventV34(p,'jump');assert.equal(step(p,true).jumped,false);hopEventV34(p,'crouch_off');assert.ok(step(p).boosted);
 p=player();hopEventV34(p,'crouch_on');step(p,true);hopEventV34(p,'crouch_off');for(let i=0;i<12;i++)step(p);hopEventV34(p,'jump');assert.equal(step(p).boosted,false);
 p=player();hopEventV34(p,'crouch_on');step(p,true);hopEventV34(p,'crouch_off');hopEventV34(p,'jump');assert.equal(step(p,false,0).boosted,false);
});
test('low stamina cannot activate the boost',()=>{const p=player();p.stam=5;hopEventV34(p,'crouch_on');step(p,true);hopEventV34(p,'crouch_off');hopEventV34(p,'jump');const q=step(p);assert.ok(q.jumped);assert.equal(q.boosted,false);assert.equal(p.stam,5);});

test('jump lands on a crate then walks off and returns to floor',()=>{
 const p=player();hopEventV34(p,'jump');for(let j=0;j<16;j++)step(p);
 assert.ok(p.jumpZ>.57);
 for(let j=0;j<30;j++)stepHopV34(p,.025,{forward:1,side:0,support:.57},2.3);
 assert.equal(p.jumpZ,.57);
 for(let j=0;j<30;j++)step(p);assert.equal(p.jumpZ,0);
});
