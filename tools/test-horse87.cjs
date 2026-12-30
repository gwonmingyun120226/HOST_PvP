'use strict';
// Regression: panorama was removed in V89; original foot geometry and the title gallery remain.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),world=require('../src-v34/world'),{furnitureWallV34}=require('../src-v34/assets/furniture-collision');
const src=fs.readFileSync(require.resolve('../src-v34/assets/client-3.js'),'utf8'),client=fs.readFileSync(require.resolve('../src-v34/assets/client-2.js'),'utf8'),html=fs.readFileSync(require.resolve('../src-v34/index.html'),'utf8');
for(const k of ['horseView87','horseProjection87','renderHorse87','horseScale88'])assert(!src.includes(k),'Retired panoramic path: '+k);
assert(src.includes('drawHunterFeet87(ownFeet87)'));assert(src.includes('hunterHands85(head61,eye,f,up,projection,now)'));
const pads50=[null,null,null,[[-.207,.527],[.184,.175],[-.153,-.485],[.160,-.073]],[[-.283,.392],[.294,.388],[-.312,-.272],[.301,-.153]],[[-.363,.594],[.355,.594],[-.429,.132],[.421,.132],[-.413,-.545],[.404,-.545]]];
const ctx={furnitureWallV34,pads50,clampV383:(n,a,b)=>Math.max(a,Math.min(b,n))};vm.createContext(ctx);
vm.runInContext(src.slice(src.indexOf('function footIndices87('),src.indexOf('function beastFootPart87(')),ctx);
for(let st=3;st<=5;st++){
 const v=new Float32Array(12*8),idx=Uint32Array.from([0,1,2,3,4,5,6,7,8,9,10,11]),weights=new Float32Array(12*6);
 for(let i=0;i<12;i++){const j=i*8;v[j]=i<6?-.24:.02;v[j+1]=i<3?.08:i<6?.7:.08;v[j+2]=.46;v[j+6]=i<3?5:10;weights[i*6]=i<3?1:0;}
 assert.deepEqual(Array.from(ctx.footIndices87(v,idx,st,st>=4?weights:null,false)),[0,1,2]);
}
const start=src.indexOf('const titleRooms89='),end=src.indexOf('const TITLE_INTERVAL90=',start);vm.runInContext(src.slice(start,end),ctx);
for(let i=0;i<10;i++){
 const w=world(),shots=ctx.titleCameras89(w.rings);
 assert.equal(shots.length,10);assert.equal(new Set(shots.map(q=>q.kind)).size,10);
 for(const q of shots){assert(ctx.titleClear89(w.rings[q.floor],q.x,q.y),q.kind);assert(Number.isFinite(q.a));}
}
const ids=['story','arena','hunter','free','resume','online89','netcreate','netjoin','netleave','storyCreate','storyJoin','storySettings','pursuit59','researchtest','warehousetest','lab','windowtest','lifttest','notice','menuShotA89','menuShotB89','menuPause89','menuNext89'];
for(const id of ids)assert(html.includes('id="'+id+'"'),id);
assert(client.includes('titleFrame89(now)'));assert(client.includes("$('online89').open=true"));
assert(src.includes('if(started){titleStop89();return;}'));assert(src.includes('TITLE_INTERVAL90=4000,TITLE_SLIDE90=650'));assert(src.includes("incoming.classList.add('sliding90','shown89')"));assert(src.includes("outgoing.classList.add('sliding90','leaving90')"));assert(html.includes('transition:transform .65s'));assert(html.includes('transform:translateX(-100%)'));assert(src.includes('if(now<titleSlideUntil90)return;'));assert(src.includes("destination.getContext('2d',{alpha:false}).drawImage(cv,0,0)"));
assert(src.includes('rings=before.rings;scene=before.scene;sceneBinsV34=before.sceneBinsV34;sceneEpochV34=before.sceneEpochV34;p=before.p;m=before.m;quality=before.quality;'));
console.log('Normal first-person restored, source foot extraction preserved; 100 real-map camera positions clear; menu controls and state restoration verified.');
