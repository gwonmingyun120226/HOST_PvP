// Run after npm ci and npm run build, then npx wrangler@4 deploy -c wrangler.host.json
const fs=require('node:fs'),z=require('node:zlib'),path=require('node:path');
const base='.host-v34/',pub=base+'public/',out=base+'edge-static/';
const source=fs.readFileSync(base+'server.js','utf8');
function part(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start+a.length);
 if(start<0||end<0)throw Error('Unexpected server layout: '+a);
 return source.slice(start,end);
}
const engine=part("const http=","let staticHandler;")
 .replace("http=require('http'),fs=require('fs'),path=require('path'),","")
 .replace("const rooms=new Map(), port=Number(process.env.PORT||8080);","const rooms=new Map();");
const api=part("if(req.method==='GET'&&url.pathname==='/health')","let previous=now()")
 .replace("if(serveStatic(req,res,url.pathname))return;","")
 .replace("ok:true,version:34","ok:true,roomSocket:1,version:34")
 .replace("!!process.env.HOST_ASSET_ORIGIN","false").trim().replace(/\}\);$/, '');
const step=part("let previous=now()",",50).unref()").replace("setInterval(()=>{","function step(){");
fs.writeFileSync(base+'edge-engine.cjs',`
const {Buffer}=require('node:buffer');
${part('const spaceSourcesV35','const server=http')}
module.exports=function instance(){
${engine}
${step}
let timer;
function run(){
 step();
 if(rooms.size) timer=setTimeout(run,50); else timer=null;
}
async function handle(req,res){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/space-photo/'))return spacePhotoV35(url.pathname.slice(13),res);
 try{${api}
}
return async request=>{
 let status=200,headers,data;
 const res={writeHead(s,h){status=s;headers=h},end(body){data=body}};
 const req={method:request.method,url:request.url,async *[Symbol.asyncIterator](){
 if(request.body)yield* request.body.pipeThrough(new TextDecoderStream());
 }};
 await handle(req,res);
 if(!timer&&rooms.size){previous=now();timer=setTimeout(run,50)}
 return new Response(data,{status,headers});
};
};
`);
const {routes}=JSON.parse(fs.readFileSync(pub+'manifest.json'));
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'assets',{recursive:true});
const large={};
for(const [url,item] of Object.entries(routes)){
 if(url==='/')continue;
 const data=item.gzipOnly?z.gunzipSync(fs.readFileSync(pub+item.gzip)):fs.readFileSync(pub+item.file);
 if(data.length<=24*1024*1024)fs.writeFileSync(out+url.slice(1),data);
 else{
 const files=[];
 for(let i=0;i<data.length;i+=16777216){
 const name=url+'.part'+files.length;files.push(name);
 fs.writeFileSync(out+name.slice(1),data.subarray(i,i+16777216));
 }
 large[url]={files,type:item.type,size:data.length};
 }
}
// Let browsers read static parts without invoking a Worker to assemble them.
for(const [url,info] of Object.entries(large)){
 if(!url.startsWith('/assets/model.'))continue;
 const page=out+'index.html',html=fs.readFileSync(page,'utf8');
 const tag='id="model-data"';
 if(html.includes(tag))fs.writeFileSync(page,html.replace(tag,tag+' data-parts="'+info.files.length+'" data-bytes="'+info.size+'"'));
}
if(fs.existsSync(base+'sculpt'))fs.cpSync(base+'sculpt',out+'sculpt',{recursive:true});
fs.writeFileSync(base+'worker.mjs',`
import instance from './edge-engine.cjs';
import {DurableObject} from 'cloudflare:workers';
const large=${JSON.stringify(large)};
function openRoomSocket(request,handle){
 const url=new URL(request.url);
 if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket'||request.headers.get('Origin')!==url.origin)
  return new Response('WebSocket required',{status:403});
 const [client,server]=Object.values(new WebSocketPair());
 server.accept();
 let busy=false,closed=false;
 const idle=setTimeout(()=>{if(!closed)server.close(1000,'idle')},15000);
 server.addEventListener('close',()=>{closed=true;clearTimeout(idle);try{server.close()}catch{}});
 server.addEventListener('message',async event=>{
  if(closed)return;
  if(busy||typeof event.data!=='string'||event.data.length>15000){
   server.close(1008,'Invalid poll');return;
  }
  clearTimeout(idle);busy=true;
  try{
   const result=await handle(new Request(new URL('/api/poll',url),{method:'POST',body:event.data}));
   const data=await result.text();
   if(!closed)server.send(data);
  }catch{if(!closed)server.close(1011,'Retry via HTTP')}
  finally{busy=false}
 });
 return new Response(null,{status:101,webSocket:client});
}
export class Lobby extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.handle=instance()}
 fetch(req){
  if(new URL(req.url).pathname==='/api/socket')return openRoomSocket(req,this.handle);
  return this.handle(req)
 }
}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname.startsWith('/api/')||u.pathname==='/health'||u.pathname.startsWith('/space-photo/'))
 return env.GAME.get(env.GAME.idFromName('host-v417')).fetch(req);
 if(Object.hasOwn(large,u.pathname)){
 const {files,type,size}=large[u.pathname];
 const parts=await Promise.all(files.map(f=>env.ASSETS.fetch(new URL(f,u).href)));
 if(parts.some(p=>!p.ok))return new Response('Missing asset',{status:503});
 const stream=new FixedLengthStream(size),writer=stream.writable.getWriter();
 (async()=>{try{for(const p of parts)for await(const chunk of p.body)await writer.write(chunk);await writer.close()}catch(e){await writer.abort(e)}})();
 return new Response(stream.readable,{headers:{'Content-Type':type,'Cache-Control':'public,max-age=31536000,immutable'}});
 }
 return env.ASSETS.fetch(req);
}};
`);
fs.writeFileSync('wrangler.host.json',JSON.stringify({
 name:'host-pvp',main:base+'worker.mjs',compatibility_date:'2026-01-01',compatibility_flags:['nodejs_compat'],
 workers_dev:true,assets:{directory:out,binding:'ASSETS'},
 durable_objects:{bindings:[{name:'GAME',class_name:'Lobby'}]},
 migrations:[{tag:'v1',new_sqlite_classes:['Lobby']}]
},null,2));

/* Optional smoke test against the existing production deployment before rollout.
   Run manually with --check-live, or opt in on a single CI commit. */
async function smoke(){
 const url='https://host-pvp.gwonmingyun120226.workers.dev';
 async function call(path,body){
  const r=await fetch(url+path,{signal:AbortSignal.timeout(12000),redirect:'error',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  if(!r.ok)throw Error(path+' HTTP '+r.status);
  return r;
 }
 const users=[];let code;
 try{
  for(let i=0;i<5;i++){
   const j=await (await call(i?'/api/join':'/api/create',{code,role:'auto',name:'CHECK'+i,plazaRevision:100})).json();
   code=j.state.code;users.push({code,id:j.id});
  }
  const health=await (await call('/health')).json();
  if(health.roomSocket!==1)throw Error('Socket support not advertised');
  const page=await (await call('/')).text();
  if(!page.includes('data-parts="2"'))throw Error('Model parts missing');
  const checkSocket=user=>new Promise((resolve,reject)=>{
   const ws=new WebSocket(url.replace('https:', 'wss:')+'/api/socket',{headers:{Origin:url}});
   let count=0;
   const timeout=setTimeout(()=>done(Error('WebSocket timeout')),12000);
   function done(err){
    clearTimeout(timeout);ws.onclose=ws.onerror=ws.onmessage=null;
    ws.close();if(err)reject(err);else resolve();
   }
   const send=()=>ws.send(JSON.stringify({...user,keys:{},actions:[]}));
   ws.onopen=send;
   ws.onerror=()=>done(Error('WebSocket error'));
   ws.onclose=e=>done(Error('WebSocket closed '+e.code));
   ws.onmessage=e=>{
    try{
     const s=JSON.parse(e.data);
     if(s.code!==code||s.status!=='playing'||s.players.length!==5)throw Error('Unexpected room state');
     if(++count===10)return done();
     setTimeout(()=>{if(ws.readyState===1)send()},75);
    }catch(err){done(err)}
   };
  });
  await Promise.all(users.map(checkSocket));
  console.log('HOST-LIVE WebSocket 5/5 players, 50 replies OK');
  const state=await (await call('/api/poll',users[0])).json();
  if(state.status==='waiting'||state.players.length!==5)throw Error('Match start failed');
  console.log('HOST-LIVE 5/5 '+state.status);
 }finally{
  for(const user of users)await call('/api/leave',user).catch(()=>null);
  console.log('HOST-LIVE cleanup '+users.length);
 }
 for(const [u,info] of Object.entries(routes)){
  if(!/\.(bin|glb)$/.test(u))continue;
  const files=large[u]?.files||[u];
  const body=Buffer.concat(await Promise.all(files.map(async f=>Buffer.from(await (await call(f)).arrayBuffer()))));
  const digest=require('node:crypto').createHash('sha256').update(body).digest('hex');
  if(!u.includes(digest.slice(0,20)))throw Error('Live asset mismatch '+u);
  console.log('HOST-LIVE SHA256 OK '+u+' '+body.length);
 }
}
if(process.argv.includes('--check-live')||(process.env.WORKERS_CI||process.env.CI)&&require('node:child_process').spawnSync('git',['log','-1','--format=%s'],{encoding:'utf8'}).stdout?.trim()==='Verify Cloudflare V41.7 production [host-live-test]'){
 smoke().catch(e=>{console.error('HOST-LIVE test failed',e);process.exitCode=1});
}
