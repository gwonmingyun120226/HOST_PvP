'use strict';
// Run after node tools/cloudflare-server.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const handle=require('../.host-v34/edge-engine.cjs')();
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const client=read('src-v34/assets/client-2.js'),model=read('src-v34/assets/client-3.js'),worker=read('.host-v34/worker.mjs');
const get=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const origin='https://test.invalid';
const env={setTimeout,clearTimeout,URL,Request,Response,Blob,console};
const transport=vm.runInNewContext(get(client,'function createRoomTransport','const roomWire')+';createRoomTransport',env);
let count=0,wsCount=0;
function openSocket(){
 const browser={readyState:1,send(data){wsCount++;listeners.message({data})},close(){listeners.close()}};
 const listeners={};
 const peer={accept(){},addEventListener(k,f){listeners[k]=f},send(data){queueMicrotask(()=>browser.onmessage({data}))},close(){}};
 const open=vm.runInNewContext(get(worker,'function openRoomSocket','export class Lobby')+';openRoomSocket',{
  ...env,WebSocketPair:class{constructor(){return [browser,peer]}},Response:class{constructor(_,init){return init}}
 });
 const result=open(new Request(origin+'/api/socket',{headers:{Upgrade:'websocket',Origin:origin}}),handle);
 assert.equal(result.status,101);return result.webSocket;
}
async function api(route,b){
 count++;
 const r=await handle(new Request(origin+'/api/'+route,{method:'POST',body:JSON.stringify(b)}));
 const state=await r.json();assert.ok(r.ok,state.error);return state;
}
async function match(kind,n){
 let code;const clients=[];
 for(let i=0;i<n;i++){
  const player=await api(i?'join':'create',{kind,capacity:n,name:'P'+i,code,role:'auto'});
  code=player.state.code;
  let sock;const wire=transport(()=>sock=openSocket());
  wire.start();clients.push({wire,sock,body:{id:player.id,code,keys:{},actions:[]}});
 }
 const before=count;
 for(let i=0;i<10;i++){
  await new Promise(r=>setTimeout(r,75));
  for(const {wire,body} of clients){
   const state=await wire.poll(body,b=>api('poll',b));
   assert.equal(state.code,code);assert.equal(state.status,'playing');
   assert.equal(state.players.length,n);
   if(kind==='story')assert.ok(state.story);
  }
 }
 assert.equal(count,before);
 const {wire,sock,body}=clients[0];
 sock.send=()=>sock.onerror();
 const recovered=await wire.poll(body,b=>api('poll',b));
 assert.equal(recovered.code,code);assert.equal(count,before+1);
 for(const x of clients){x.wire.stop();await api('leave',x.body)}
 console.log(kind,n,'players; HTTP polls during connected test: 0; fallback OK');
}
async function assets(){
 const bytes=Buffer.from([31,139,1,2,3,4]),src='/assets/model.test.bin';
 let broken=false,fallback=0;
 const fn=vm.runInNewContext(get(model,'async function fetchModelV417','async function loadModelArchiveV359')+';fetchModelV417',{
  ...env,document:{getElementById:()=>({dataset:{src,parts:'2',bytes:'6'}})},
  fetch:async u=>{if(u===src){fallback++;return new Response(bytes)}
   if(broken)return new Response(null,{status:404});
   return new Response(u.endsWith('0')?bytes.subarray(0,3):bytes.subarray(3))}
 });
 for(broken of [false,true]){
  assert.deepEqual(Buffer.from(await (await fn(src,{})).arrayBuffer()),bytes);
  assert.equal(fallback,Number(broken));
 }
 console.log('model split and fallback OK');
}
(async()=>{await match('pvp',5);await match('story',2);await assets();console.log(wsCount,'socket messages');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
