(function install(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=__dirname;
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V14.1 anchor missing or ambiguous: '+a.slice(0,90));return s.replace(a,()=>b);};
if(read('HOST_PvP.html').includes('HIGH BAY RESEARCH · V14.1')){console.log('HOST V14.1 already installed');return;}
if(!read('HOST_PvP.html').includes('HIGH BAY RESEARCH · V14'))require('./apply-v14.cjs');
function enhanceDeck(r,f){
 const g=r.grid,n=r.size;
 if(f===1){
  for(let [i,a] of r.rooms.entries()){
   if(a.safe||a.kind==='hall'||i%3===2)continue;
   let upper=a.y0===1,back=upper?1:11,outer=upper?0:12;
   let left=a.x0+2,right=Math.min(a.x1-2,left+2+(i%3));
   if(i%2){right=a.x1-2;left=Math.max(a.x0+2,right-2-(i%3));}
   for(let x=left;x<=right;x++){g[back][x]=0;g[outer][x]=1;}
  }
  r.lifts=[16.5,98.5];
  for(let l of r.lifts)for(let x=Math.floor(l)-1;x<=Math.floor(l)+1;x++)for(let y=5;y<=7;y++)g[y][x]=0;
  const dividers=[[20,5],[28,7],[43,5],[56,7],[69,5],[82,7],[93,5],[103,7],[112,5],[125,7],[138,5],[152,7]];
  for(let [x,y] of dividers){if(r.rooms.some(a=>Math.abs(a.doorX-x)<=1&&a.doorY===(y===5?4:8)))continue;g[6][x]=1;g[y][x]=1;}
  for(let a of r.rooms)g[a.y0===1?5:7][a.doorX]=0;
 }else if(f===3){
  r.lifts=[40.5,72.5];
  for(let l of r.lifts)for(let x=Math.floor(l)-1;x<=Math.floor(l)+1;x++)for(let y=5;y<=7;y++)g[y][x]=0;
 }
 return r;
}
const enhancement=enhanceDeck.toString()+'\n';
function mapPatch(s){return exact(exact(s,'function build(){',enhancement+'function build(){'),'if(f===1||f===3)return irregularDeck(c,f);','if(f===1||f===3)return enhanceDeck(irregularDeck(c,f),f);');}
let html=mapPatch(read('HOST_PvP.html')),world=mapPatch(read('world.js')),server=read('server.js');
html=exact(html,'HIGH BAY RESEARCH · V14','HIGH BAY RESEARCH · V14.1');
html=exact(html,'네 개의 원형 연구 구역을 탐색하고','네 개의 연구·물류 구역을 탐색하고');
html=exact(html,'</small></button><button id="lab">INFECTED INSPECTION','</small></button><button id="researchtest" disabled>2F RESEARCH EXPLORATION<small>불규칙한 연구시설 바로 탐색</small></button><button id="warehousetest" disabled>B1 HIGH BAY EXPLORATION<small>대형 물류창고 바로 탐색</small></button><button id="lab">INFECTED INSPECTION');
html=exact(html,"$('free').onclick=()=>reset('free');","$('free').onclick=()=>reset('free');function previewDeck(f){if(net)return netSay('먼저 방에서 나가세요.');reset('free');p.f=f;p.x=f===1?17.5:43.5;p.y=6.5;p.a=f===1?-.65:.22;pitch=0;probeKey='';probeFace=0;probeReady=false;say(f===1?'2층 연구시설 · 분기 통로 탐색':'지하 물류창고 · 고적재 선반 구역');} $('researchtest').onclick=()=>previewDeck(1);$('warehousetest').onclick=()=>previewDeck(3);");
html=exact(html,"$('hunter').disabled=false;})().catch", "$('hunter').disabled=$('researchtest').disabled=$('warehousetest').disabled=false;})().catch");
html=exact(html,"gpu['rackV'+variant]=Object.entries(groups).flatMap(([k,a])=>makeMesh(a.v,a.ix,mats[k]));","gpu['rackV'+variant]=Object.entries(groups).flatMap(([k,a])=>makeMesh(a.v,a.ix,mats[k]));for(let k of ['rail','carton','carton2','tape']){asset.mats[mats[k]].emit=k==='rail'?[.025,.008,.001]:[.014,.010,.006];asset.mats[mats[k]].strength=.65;}");
html=exact(html,"if(r.warehouse){for(let [i,x] of [38,48,58,68,75].entries())", "if(r.warehouse){for(let [j,x] of [41.8,71.2].entries()){let k=makeSign('D-ENTRY'+(j+1),'HIGH BAY / LOGISTICS','D');add(k,x,-1.05,Math.PI/2,1.35,.21,1,2.22);add(k,x,1.05,-Math.PI/2,1.35,.21,1,2.22);}for(let [i,x] of [38,48,58,68,75].entries())");
html=exact(html,"mc.fillStyle=t===4?'#b18c56':t===3?'#d3b56b':t===2?'#38424c':'#476779';", "mc.fillStyle=t===4?'#b18c56':t===3?'#d3b56b':t===2?(r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1]?'#bd743d':'#38424c'):'#476779';");
server=exact(server,"JSON.stringify({ok:true,version:14})","JSON.stringify({ok:true,version:14,build:'14.1',maps:mapProof})");
server=exact(server,"const now=()=>Date.now()/1000", "const mapProof=world().rings.map(r=>({deck:r.n,size:r.size,lifts:r.lifts,racks:r.racks?.length||0,complex:!!r.complex}));\nconst now=()=>Date.now()/1000");
new vm.Script(world);new vm.Script(server);for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);}
const mod={exports:{}};vm.runInNewContext(world,{module:mod});const w=mod.exports();
const a0=html.indexOf('const cfg='),b0=html.indexOf('let blackoutUntil=',a0),ctx={performance:{now:()=>0}};vm.createContext(ctx);vm.runInContext(html.slice(a0,b0)+'\nbuild();globalThis.r=rings;',ctx);
for(let f of [1,3]){
 let r=w.rings[f],g=r.grid,n=r.size,c=ctx.r[f];
 for(let key of ['grid','lifts','racks'])if(JSON.stringify(r[key])!==JSON.stringify(c[key]))throw Error('Client/server mismatch: '+f+' '+key);
 const flood=(x,y,doors)=>{let q=[[x,y]],seen=new Set([y*n+x]);for(let i=0;i<q.length;i++){let [a,b]=q[i];for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let c=a+dx,d=b+dy,k=d*n+c;if(c<0||c>=n||d<0||d>=13||seen.has(k)||!(g[d][c]===0||doors&&g[d][c]===4))continue;seen.add(k);q.push([c,d]);}}return seen;};
 let reach=flood(Math.floor(r.lifts[0]),6,true);
 for(let x of r.lifts)if(!reach.has(6*n+Math.floor(x)))throw Error('Lift disconnected: '+f);
 for(let a of r.rooms)if(!reach.has((a.y0===1?5:7)*n+a.doorX))throw Error('Room approach disconnected: '+f+' '+a.kind);
 for(let a of r.rooms.filter(a=>a.kind==='hall'))if(reach.has((a.y0+1)*n+a.doorX))throw Error('Vault reachable while locked');
 if(f===3&&(!r.racks.length||r.lifts.some(x=>x<r.warehouse[0]||x>=r.warehouse[1])))throw Error('Missing warehouse arrival');
}
for(let [f,x] of [[1,17.5],[3,43.5]])for(let dx of [-.19,.19])for(let dy of [-.19,.19])if(w.solid(f,x+dx,6.5+dy))throw Error('Preview spawn obstructed: '+f);
const sceneCode=html.slice(html.indexOf('function buildComplexShell'),html.indexOf('function buildScene'));
const vctx={asset:{models:{}},Math,makeSign:(a)=>a};vm.createContext(vctx);vm.runInContext(sceneCode+';globalThis.shell=buildComplexShell;globalThis.props=buildDeckProps;',vctx);
let placed=[];vctx.shell(w.rings[3],(...a)=>placed.push(a));vctx.props(w.rings[3],(...a)=>placed.push(a));
if(placed.filter(o=>/^rackV/.test(o[0])).length!==59)throw Error('Warehouse scene missing racks');
for(let [name,content] of [['HOST_PvP.html',html],['world.js',world],['server.js',server]])fs.writeFileSync(path.join(dir,name),content);
console.log('HOST V14.1 verified: client/server maps identical; research junctions; 59 warehouse racks; two lift arrivals in high bay; direct exploration modes');
})();
