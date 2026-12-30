'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),W=require('../src-v34/world'),P=require('../src-v34/assets/research-plaza'),M=require('../src-v34/assets/movement'),H=require('../src-v34/assets/hunt51'),S=require('../src-v34/server');
const w=W(),rings=w.rings;
function pvp(){const r=S.create('pvp');const crew=Array.from({length:4},(_,i)=>S.join(r,'survivor','S'+i));const hunter=S.join(r,'hunter','H');return {r,crew,hunter}}
const {r,crew,hunter}=pvp();let q=crew[0];
q.inv=['key'];q.down59=.01;S.tick(r,.025);assert.equal(q.life,0);assert.equal(q.deaths94,1);assert.equal(q.respawn,5);assert.equal(q.inv.length,0);assert(r.w.rings[q.f].spots.some(s=>s.kind==='floor'&&s.item==='key'));assert.equal(r.status,'playing');
const at={f:q.f,x:q.x,y:q.y};q.keys={w:true};S.act(r,q,'q');for(let i=0;i<199;i++)S.tick(r,.025);assert.equal(q.life,0);assert(Math.abs(q.respawn-.025)<1e-8);assert.deepEqual({f:q.f,x:q.x,y:q.y},at);
S.tick(r,.025);assert.equal(q.life,2);assert.equal(q.respawn,0);assert.equal(q.f,0);assert.equal(q.wake,0);assert(q.immune>2.9);assert.equal(q.stam,160);assert.equal(r.w.roomAt(q).kind,'medbay');assert.equal(S.snapshot(r,q).me.deaths94,1);
q.down59=.01;S.tick(r,.025);assert.equal(q.life,0);assert.equal(q.deaths94,2);assert.equal(q.respawn,0);for(let i=0;i<240;i++)S.tick(r,.025);assert.equal(q.life,0);assert.equal(r.status,'playing');
for(const b of crew.slice(1))b.down59=.01;S.tick(r,.025);assert.equal(r.status,'playing','pending first respawns cannot end match');for(let i=0;i<200;i++)S.tick(r,.025);assert(crew.slice(1).every(b=>b.life===2));for(const b of crew.slice(1))b.down59=.01;S.tick(r,.025);assert.equal(r.status,'ended');assert.equal(r.winner,'hunter');
S.rooms.clear();
// Both stair towers, all six adjacent directions and all stages.
let stairs=0;for(let stage=0;stage<5;stage++)for(let f=0;f<4;f++)for(const to of [f-1,f+1])if(rings[to])for(const tower of P.PLAZA_STAIRS91){
 const dy=Math.sign(to-f)*tower.dir,h={f,x:rings[f].plaza91.x0+tower.x,y:dy>0?3.50:9.50,a:dy*Math.PI/2,life:2,stam:160};
 const q={f:to,x:rings[to].plaza91.x0+tower.x,y:dy>0?9.50:3.50,life:2};
 const plan=H.hunt51(h,stage,w,[q],.025,false);assert(plan.goal.stair94);assert.equal(plan.toFloor,to);assert(P.plazaStartStair94(rings[f],h,plan.goal.dy,H.HUNT_SPEED80[stage]));
 for(let i=0;i<250&&h.plazaMotion91;i++)P.plazaMotionStep91(rings,h,.025,{forward:0,side:0},H.HUNT_SPEED80[stage],true,stage);
 assert.equal(h.f,to);assert.equal(h.jumpZ,0);assert(!h.plazaMotion91);assert(!w.solid(h.f,h.x,h.y,true));stairs++;
}
const story=S.create('story',2),a=S.join(story,'survivor','A'),b=S.join(story,'survivor','B');story.story.episode=1;story.transition=0;
const entry=rings[0].plaza91.x0+3.5;for(const q of [a,b])Object.assign(q,{f:1,x:story.w.rings[1].plaza91.x0+8,y:3.5,a:0,wake:0,immune:0,keys:{},last:Date.now()/1000});
S.tick(story,.025);const ai=story.players.find(q=>q.ai);Object.assign(ai,{f:0,x:entry+3,y:3.5,a:Math.PI,brain51:null,nav80:null,keys:{},stun:0});
for(let i=0;i<500&&ai.f===0;i++)S.tick(story,.025);assert.equal(ai.f,1,'server AI approaches and ascends stairs');assert(!ai.lift);S.rooms.clear();
// Exercise the actual browser spectator functions in an isolated state, without WebGL.
const c=fs.readFileSync('src-v34/assets/client-2.js','utf8'),renderer=fs.readFileSync('src-v34/assets/client-3.js','utf8');
const ctx={console,running:true,p:{f:1,x:rings[1].plaza91.x0+10,y:3.5,a:0,life:0,deaths94:2},m:{f:2,x:rings[2].plaza91.x0+12,y:3.5,heading:1,stun:0},squad:[{id:'b',name:'B',f:3,x:190,y:3.5,heading:2,life:2,pitch94:.4}],rings,keys:{},pendingEV34:null,netQueue:[],hidden:false,cabState:null,liftRide:null,medWake:null,scare:null,pitch:0,damage:0,probeReady:false,viewPoseV34:null,mode:'arena',flash:true,stop60(){},say(){},pause(){},$(){return {style:{display:'none'}}},wrap:(x,n)=>(x%n+n)%n,plazaInside91:P.plazaInside91,plazaMapped91:P.plazaMapped91,PLAZA_HEIGHT91:P.PLAZA_HEIGHT91,public59:M.public59,injuryVision82:M.injuryVision82,render3D(){ctx.rendered={...ctx.p,mode:ctx.mode}}};
vm.createContext(ctx);vm.runInContext(c.slice(c.indexOf('let hunterPreview61='),c.indexOf('function watch61')) .split('\nfunction watch61')[0].split('\nfunction bus61')[0].split('\nconst buses61')[0],ctx);
vm.runInContext('spectatorEnter94();spectatorStep94(0);keys.Space=true;spectatorStep94(.5);',ctx);assert.equal(vm.runInContext('spec94.kind',ctx),'free');assert.equal(vm.runInContext('spec94.cam.f',ctx),2);assert.equal(ctx.p.f,1,'camera must not move dead actor');vm.runInContext('keys={KeyC:true};for(let i=0;i<10;i++)spectatorStep94(.025)',ctx);assert.equal(vm.runInContext('spec94.cam.f',ctx),1,'normal downward flight crosses the floor boundary');
vm.runInContext("spectatorSwitch94('hunter');",ctx);assert.equal(vm.runInContext('spec94.cam.f',ctx),2);vm.runInContext("spectatorSwitch94('survivor');",ctx);assert.equal(vm.runInContext('spec94.cam.pitch',ctx),.4);
vm.runInContext(renderer.slice(renderer.indexOf('function renderSpectator94(){'),renderer.indexOf('function render3D(){if(!asset')),ctx);vm.runInContext('renderSpectator94()',ctx);assert.equal(ctx.p.f,1);assert.equal(ctx.mode,'arena');assert.equal(ctx.rendered.f,3);assert.equal(ctx.rendered.mode,'arena');vm.runInContext("spectatorSwitch94('hunter');renderSpectator94()",ctx);assert.equal(ctx.rendered.mode,'hunter');assert.equal(ctx.p.f,1);assert.equal(ctx.mode,'arena');
console.log('V94: '+stairs+' stairs across five stages, AI server approach, 5s once-only respawn, permanent death, no early match end, spectator camera switching and isolation passed');
