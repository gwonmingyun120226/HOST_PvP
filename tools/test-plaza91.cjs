'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const world=require('../src-v34/world'),P=require('../src-v34/assets/research-plaza'),M=require('../src-v34/assets/movement'),S=require('../src-v34/server');
const w=world(),rings=w.rings;
const client=fs.readFileSync(require.resolve('../src-v34/assets/client-2.js'),'utf8'),renderer=fs.readFileSync(require.resolve('../src-v34/assets/client-3.js'),'utf8');
const ctx={...P,...require('../src-v34/assets/interior-layout'),...require('../src-v34/assets/furniture-collision'),...require('../src-v34/assets/warehouse-physics'),performance:{now:()=>0}};
const browserRings=vm.runInNewContext(client.slice(client.indexOf('const cfg='),client.indexOf('let blackoutUntil='))+'\nbuild();rings',ctx);
for(let f=0;f<4;f++){
 const r=rings[f],b=browserRings[f],x=r.plaza91.x0;
 assert.equal(r.size,[192,216,192,376][f]);assert.equal(b.size,r.size);
 assert.equal(JSON.stringify(b.plaza91),JSON.stringify(r.plaza91));
 assert.equal(JSON.stringify(b.grid),JSON.stringify(r.grid),'client/server grid parity');
 assert.equal(JSON.stringify(b.rooms.map(q=>[q.kind,q.x0,q.x1,q.doorX])),JSON.stringify(r.rooms.map(q=>[q.kind,q.x0,q.x1,q.doorX])));
 assert.equal(JSON.stringify(b.spots.map(q=>[q.x,q.y,q.item])),JSON.stringify(r.spots.map(q=>[q.x,q.y,q.item])));
 const pass=(X,Y)=>!w.solid(f,X+.5,Y+.5,false),q=[[x,6]],seen=new Set([x+':6']);
 for(let k=0;k<q.length;k++){const [a,y]=q[k];for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const X=a+dx,Y=y+dy,key=X+':'+Y;if(X<x||X>=x+P.PLAZA_WIDTH91||Y<1||Y>=12||seen.has(key)||!pass(X,Y))continue;seen.add(key);q.push([X,Y])}}
 assert(seen.has((x+P.PLAZA_WIDTH91-1)+':6'),'both legacy exits connected');
 for(let i=0;i<P.PLAZA_WIDTH91;i++)for(let y=1;y<12;y++)if(P.plazaCell91(f,i,y)==='floor')assert(seen.has((x+i)+':'+y),'accessible balcony '+f+'/'+i+'/'+y);
 for(const a of P.PLAZA_STAIRS91)for(const y of [3,9])assert(!w.solid(f,x+a.x,y+.55,false),'clear staircase landing');
 if(f>0){assert(w.solid(f,x+9.5,6.5,false));assert(w.solid(f,x+9.5,6.5,true,1.6));assert(w.clearLine(f,x+9.5,3.4,x+9.5,9.6));}
}
function travel(p,stage,hunter,heading,dt=.025){let max=-Infinity,min=Infinity,rail=Infinity,done;for(let i=0;i<500;i++){const a=P.plazaMotionStep91(rings,p,dt,{forward:1,side:0},2.4,hunter,stage);if(!a)throw Error('Traversal did not start');max=Math.max(max,p.jumpZ);min=Math.min(min,p.jumpZ);if(a.plaza==='leap'&&(Math.abs(p.y-4)<.20||Math.abs(p.y-9)<.20))rail=Math.min(rail,p.jumpZ);if(a.landed){done=a;break}}assert(done);return {max,min,rail,done}}
for(let f=1;f<4;f++)for(let stage=0;stage<5;stage++)for(const dir of [-1,1]){
 const x=rings[f].plaza91.x0+9.5,p={f,x,y:dir>0?3.5:9.5,a:dir*Math.PI/2,life:2,stam:100};M.resetHopV34(p);M.hopEventV34(p,'jump');
 const a=travel(p,stage,true,p.a);assert.equal(p.f,f);assert(Math.abs(p.x-x)<.02);assert(dir>0?p.y>9.19&&p.y<10.8:p.y<3.81&&p.y>2.2);assert(a.max>1.74&&a.max<1.80);assert(a.rail>.96||a.rail===Infinity,'clears rail');assert.equal(p.stam,82);assert(!w.solid(f,p.x,p.y,true));assert.equal(p.jumpZ,0);
}
for(const f of [0,1,2,3])for(const s of P.PLAZA_STAIRS91)for(const dir of [-1,1]){
 const to=f+dir;if(to<0||to>3)continue;const dy=dir*s.dir,p={f,x:rings[f].plaza91.x0+s.x,y:dy>0?3.55:9.45,a:dy*Math.PI/2,life:2,stam:100};
 M.resetHopV34(p);travel(p,0,false,p.a);assert.equal(p.f,to);assert.equal(p.x,rings[to].plaza91.x0+s.x);assert(!w.solid(to,p.x,p.y,false));assert.equal(p.jumpZ,0)
}
let p={f:1,x:rings[1].plaza91.x0+9.5,y:3.5,a:Math.PI/2,life:2,stam:100};M.resetHopV34(p);M.hopEventV34(p,'jump');assert.equal(P.plazaMotionStep91(rings,p,.025,{forward:1},2.3,false,0),null);w.move(p,0,6,false);assert(p.y<4);M.resetHopV34(p);M.hopEventV34(p,'jump');assert(P.plazaMotionStep91(rings,p,.025,{forward:1},2.3,true,0));for(let i=0;i<20;i++)P.plazaMotionStep91(rings,p,.025,{forward:1},2.3,true,0);M.resetHopV34(p);assert(!w.solid(p.f,p.x,p.y,true));assert.equal(p.jumpZ,0);assert(!p.plazaMotion91);
const gpu={},mats=[],geometry={...P,gpu,asset:{mats},TAU:Math.PI*2,addMat:(n,c)=>mats.push({n,c})-1,makeMesh:(v,i,m)=>{assert(v.length%8===0&&v.every(Number.isFinite));assert(i.length%3===0&&i.every(a=>Number.isInteger(a)&&a>=0&&a<v.length/8));for(let j=3;j<v.length;j+=8)assert(Math.abs(Math.hypot(v[j],v[j+1],v[j+2])-1)<1e-6);return [{count:i.length,mat:m}]}};
vm.runInNewContext(renderer.slice(renderer.indexOf('function initPlaza91()'),renderer.indexOf('function buildComplexShell('))+'\ninitPlaza91()',geometry);
const parts=Object.values(gpu).flat(),triangles=parts.reduce((a,b)=>a+b.count/3,0);assert.equal(Object.keys(gpu).length,4);assert(triangles<85000&&parts.length<=36);
const room=S.create('pvp'),team=Array.from({length:4},(_,i)=>S.join(room,'survivor','S'+i)),h=S.join(room,'hunter','H');
Object.assign(h,{f:1,x:room.w.rings[1].plaza91.x0+9.5,y:3.5,a:Math.PI/2,keys:{w:true},stam:100});
S.act(room,h,'jump',0,null);for(let i=0;i<55;i++)S.tick(room,.025);
assert(h.y>9&&h.jumpZ===0&&h.f===1,'server-authoritative infected leap');
Object.assign(team[0],{f:1,x:room.w.rings[1].plaza91.x0+3.5,y:3.55,a:Math.PI/2,keys:{w:true}});
for(let i=0;i<150;i++)S.tick(room,.025);
assert.equal(team[0].f,2,'server-authoritative stairs');assert(S.snapshot(room,team[0]).me.f===2);
S.rooms.clear();
console.log('V93 plaza parity: four connected floors, 30 superjumps, 12 stair connections, safe abort, server traversal, '+parts.length+' mesh parts / '+triangles+' triangles');
