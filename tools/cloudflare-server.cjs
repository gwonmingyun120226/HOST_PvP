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
if(fs.existsSync(base+'sculpt'))fs.cpSync(base+'sculpt',out+'sculpt',{recursive:true});
fs.writeFileSync(base+'worker.mjs',`
import instance from './edge-engine.cjs';
import {DurableObject} from 'cloudflare:workers';
const large=${JSON.stringify(large)};
export class Lobby extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.handle=instance()}
 fetch(req){return this.handle(req)}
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
