'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const M=require('../src-v34/assets/movement'),H=require('../src-v34/assets/hunt51'),S=require('../src-v34/server');
const {MEDIC81,ENGINEER81,SCOUT81,DEFENDER81,assignJobs81,medicalRate81,repairRate81,footGain81,stunTime81,medical59,work60,tickOps78,staminaOps78}=M;
const count=x=>[1,2,4,8].filter(k=>x&k).length;
function layout(team,n){
 const jobs=team.map(q=>q.job81);
 assert.equal(jobs.reduce((a,b)=>a|b,0),15);
 assert.equal(jobs.reduce((a,b)=>a+b,0),15);
 assert.deepEqual(jobs.map(count).sort((a,b)=>b-a),[[4],[2,2],[2,1,1],[1,1,1,1]][n-1]);
}
for(let n=1;n<=4;n++){
 for(let i=0;i<100;i++){const team=Array.from({length:n},()=>({}));assignJobs81(team);layout(team,n)}
 const r=S.create('story',n),team=Array.from({length:n},(_,i)=>S.join(r,'survivor','S'+i));
 layout(team,n);const initial=team.map(q=>q.job81);
 for(const q of team){const view=S.snapshot(r,q);assert.equal(view.me.job81,q.job81);layout(view.players,n)}
 r.story.episode=1;r.transition=0;S.tick(r,.05);
 assert.deepEqual(team.map(q=>q.job81),initial);assert(!r.players.find(q=>q.ai).job81);
 S.rooms.delete(r.code);
 console.log('story',n,'players / stable unique allocation OK');
}
const r=S.create('pvp'),crew=Array.from({length:4},(_,i)=>S.join(r,'survivor','S'+i)),h=S.join(r,'hunter','H');
layout(crew,4);assert(!h.job81);assert(S.snapshot(r,h).players.every(q=>q.job81===undefined));
const defender=crew.find(q=>q.job81===DEFENDER81),regular=crew.find(q=>q!==defender);
for(const q of [regular,defender]){Object.assign(q,{f:0,x:24.5,y:6.5,a:0,inv:['crossbow']});Object.assign(h,{f:0,x:27.5,y:6.5,stun:0,immune:0});S.act(r,q,'t',0,null);assert.equal(h.stun,q===defender?7.5:5);assert.equal(h.immune,h.stun+12);assert.equal(q.inv.length,0)}
console.log('PvP allocation / hunter privacy / authoritative stun duration OK');
const world={rings:[{size:100}],dist:(x,y,a,b)=>Math.hypot(x-a,y-b),clearLine:()=>true,move:()=>{},roomAt:()=>null};
for(const job of [0,MEDIC81]){
 const q={job81:job,f:0,x:5,y:6.5,life:2},target={f:0,x:5.4,y:6.5,life:1,inj59:2};
 for(let i=0;i<31;i++)medical59([q,target],world,.05,p=>({aid:p===q}),()=>{},()=>{});
 assert.equal(target.life,job?2:1);
}
console.log('medic actual treatment speed OK');
const wr=require('../src-v34/world')();
const door=wr.rings[0].rooms.find(q=>q.kind==='storage'),a={f:0,x:door.doorX+.5,y:5.5,life:2,job81:ENGINEER81},b={...a,job81:0};
const state={};for(let i=0;i<40;i++)work60(wr,[a],.05,state,()=>true,()=>{});assert(!door.open);
for(let i=0;i<26;i++)work60(wr,[a,b],.05,state,()=>true,()=>{});assert(door.open&&door.released60);
const e={id:1,f:0,kind:'cool',x:24.5,y:6.5,warning:0,start:1,end:60};
function ops(job){const s={plan:[e],i:0,current:null,progress:0,workers:0,repaired:0,missed:0};const q={job81:job,f:0,x:e.x,y:e.y,life:2};for(let i=0;i<70;i++)tickOps78(s,world,[q],2+i*.05,.05,()=>true);return s}
assert.equal(ops(ENGINEER81).repaired,1);assert.equal(ops(0).repaired,0);
console.log('engineer actual co-op progress / solo requirement / operations OK');
assert.equal(staminaOps78(null,0,0,true,1,{job81:SCOUT81}),-15);assert.equal(staminaOps78(null,0,0,true,1,{}),-20);
const enemy={f:0},q={job81:SCOUT81};H.sound51(enemy,0,5,6,'run',undefined,footGain81(q));assert(Math.abs(enemy.noises51[0].radius-9.8)<1e-6);
console.log('scout endurance / quieter AI sound OK');
const client=fs.readFileSync(require.resolve('../src-v34/assets/client-2.js'),'utf8');
const span=(a,b)=>client.slice(client.indexOf(a),client.indexOf(b,client.indexOf(a)));
const bot={f:0,x:3,y:0,job81:DEFENDER81,defense81:'tranq',life:2},infected={f:0,x:5,y:0,stun:0,immune:0};
const ctx={b:bot,p:{f:0},m:infected,mode:'arena',rings:[{size:100}],dist:(x,y,a,b)=>Math.hypot(x-a,y-b),clearLine:()=>true,stunTime81,toneSfx:()=>{},arenaNotice:''};
vm.runInNewContext(span('function botDefense81','function botStep')+'\nbotDefense81(b)',ctx);
assert.equal(infected.stun,7.5);assert.equal(bot.defense81,null);
console.log('offline AI specialist uses stun item OK');
S.rooms.delete(r.code);
