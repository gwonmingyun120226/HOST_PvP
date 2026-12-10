'use strict';
// Compatibility migration: keep V34 gameplay and protocol; change packaging only.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),vm=require('node:vm'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),dest=path.join(root,'.host-v34'),frozen=path.join(root,'src-v34');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const mkdir=p=>fs.mkdirSync(p,{recursive:true});
function write(p,data){mkdir(path.dirname(p));fs.writeFileSync(p,data);}
function exact(text,old,next){
  if(text.split(old).length!==2)throw Error('Unexpected V34 source anchor: '+old.slice(0,150));
  return text.replace(old,()=>next);
}
function migrate(html,server,world,source){
  const assets=path.join(source,'assets');
  let modelCount=0,scriptCount=0,styleCount=0;
  const original=html;
  html=html.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi,(whole,kind,attr,body)=>{
    if(kind.toLowerCase()==='style'){
      if(/url\(\s*['"]?(?!data:|https?:|\/|#)[^)'"]+/i.test(body))throw Error('Relative CSS URL requires review');
      const name='style-'+(++styleCount)+'.css';
      write(path.join(assets,name),body);
      return '<link rel="stylesheet" href="/assets/'+name+'"'+attr+'>';
    }
    if(/\bid\s*=\s*["']model-data["']/i.test(attr)){
      if(++modelCount!==1)throw Error('Multiple model data nodes');
      const encoded=body.trim();
      if(!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)||encoded.length%4!==0)throw Error('Invalid model base64');
      const bytes=Buffer.from(encoded,'base64');
      if(bytes.toString('base64')!==encoded)throw Error('Model payload changed during decoding');
      write(path.join(assets,'model.bin'),bytes);
      return '<script'+attr+' data-src="/assets/model.bin"></script>';
    }
    // Leave non-JavaScript data scripts and existing external scripts unchanged.
    if(/\bsrc\s*=/i.test(attr)||/\btype\s*=\s*["'](?!text\/javascript["']|application\/javascript["'])/i.test(attr))return whole;
    if(/document\.currentScript/.test(body))throw Error('Script relies on inline currentScript; review required');
    const anchor="const modelNode=document.getElementById('model-data'),raw=assetBytesV28(modelNode.textContent.trim());";
    if(body.includes(anchor))body=exact(body,anchor,"const modelNode=document.getElementById('model-data'),modelResponse=await fetch(modelNode.dataset.src);if(!modelResponse.ok)throw Error('Model download failed: '+modelResponse.status);const raw=new Uint8Array(await modelResponse.arrayBuffer());");
    new vm.Script(body,{filename:'client-'+(scriptCount+1)+'.js'});
    const name='client-'+(++scriptCount)+'.js';
    write(path.join(assets,name),body);
    return '<script'+attr+' src="/assets/'+name+'"></script>';
  });
  if(modelCount!==1||!scriptCount||!styleCount||!original.includes('WAREHOUSE PHYSICS · V34'))throw Error('V34 migration prerequisites missing');
  const loaders=fs.readdirSync(assets).filter(n=>n.endsWith('.js')).map(n=>fs.readFileSync(path.join(assets,n),'utf8')).filter(s=>s.includes("await fetch(modelNode.dataset.src)"));
  if(loaders.length!==1)throw Error('Expected exactly one binary model loader');
  server=exact(server,", game=fs.readFileSync(path.join(__dirname,'HOST_PvP.html'))","");
  const route="if(req.method==='GET'&&url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':game.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end(game);}";
  server=exact(server,route,"if(serveStatic(req,res,url.pathname))return;");
  server=exact(server,'const server=http.createServer', "const serveStatic=require('./static-http.cjs').createStaticHandler(path.join(__dirname,'public'));\nconst server=http.createServer");
  // Keep network protocol 34 so existing V34 client checks remain valid.
  server=exact(server,"version:34,build:'34.2'","version:34,build:'34.3-renewal',renewal:true");
  new vm.Script(server);new vm.Script(world);
  write(path.join(source,'index.html'),html);
  write(path.join(source,'server.js'),server);
  write(path.join(source,'world.js'),world);
  return {modelCount,scriptCount,styleCount,oldHtmlBytes:Buffer.byteLength(original)};
}
function packageSource(source,out){
  const pub=path.join(out,'public'),routes={};
  let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
  const type={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.bin':'application/octet-stream'};
  function emit(url,file,data,mime,immutable,compress){
    write(path.join(pub,file),data);
    const info={file,type:mime,immutable};
    if(compress){const gz=zlib.gzipSync(data,{level:6});if(gz.length<data.length){info.gzip=file+'.gz';write(path.join(pub,info.gzip),gz);}}
    routes[url]=info;
  }
  for(const name of fs.readdirSync(path.join(source,'assets')).sort()){
    const ext=path.extname(name);if(!type[ext]||!/^[-\w.]+$/.test(name))throw Error('Unsupported asset '+name);
    const b=fs.readFileSync(path.join(source,'assets',name));
    if(ext==='.js')new vm.Script(b.toString('utf8'),{filename:name});
    const file='assets/'+path.basename(name,ext)+'.'+hash(b).slice(0,20)+ext;
    const old='/assets/'+name;
    if(!html.includes(old))throw Error('Unreferenced asset '+name);
    html=html.replaceAll(old,'/'+file);
    emit('/'+file,file,b,type[ext],true,ext!=='.bin');
  }
  emit('/','index.html',Buffer.from(html),'text/html; charset=utf-8',false,true);
  routes['/index.html']=routes['/'];
  write(path.join(pub,'manifest.json'),JSON.stringify({routes},null,2));
  for(const name of ['server.js','world.js']){
    const content=fs.readFileSync(path.join(source,name),'utf8');new vm.Script(content);write(path.join(out,name),content);
  }
  fs.copyFileSync(path.join(root,'engine','static-http.cjs'),path.join(out,'static-http.cjs'));
  for(const name of ['warehouse-physics.js','movement.js','interior-layout.js','furniture-collision.js','equipment-state.js','seating.js','story-data.js']){const shared=path.join(source,'assets',name);if(fs.existsSync(shared))write(path.join(out,'assets',name),fs.readFileSync(shared));}
  return {indexBytes:Buffer.byteLength(html),assets:Object.entries(routes).filter(([u])=>u.startsWith('/assets/')).map(([url,v])=>({url,bytes:fs.statSync(path.join(pub,v.file)).size,wireBytes:fs.statSync(path.join(pub,v.gzip||v.file)).size}))};
}
function rootInputs(){
  return fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isFile()&&e.name!=='package-lock.json').map(e=>e.name).sort();
}
function fingerprint(){
  const h=crypto.createHash('sha256');
  function walk(dir,prefix){
    for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
      const p=path.join(dir,e.name),rel=prefix+e.name;
      if(e.isDirectory())walk(p,rel+'/');else if(e.isFile())add(p,rel);
    }
  }
  function add(p,name){h.update(name+'\0');h.update(crypto.createHash('sha256').update(fs.readFileSync(p)).digest());}
  add(__filename,'tools/build-v35.cjs');add(path.join(root,'engine/static-http.cjs'),'engine/static-http.cjs');
  if(fs.existsSync(frozen))walk(frozen,'src-v34/');else {for(const name of rootInputs())add(path.join(root,name),name);walk(path.join(root,'legacy-v34'),'legacy-v34/');}
  return h.digest('hex');
}
function main(){
  const freeze=process.argv.includes('--freeze');
  if(freeze&&fs.existsSync(frozen))throw Error('src-v34 already exists; refusing to overwrite editable sources');
  const key=fingerprint(),stamp=path.join(dest,'build-info.json');
  if(!freeze&&process.argv.includes('--if-needed')&&fs.existsSync(stamp)&&fs.existsSync(path.join(dest,'public','manifest.json'))&&fs.existsSync(path.join(dest,'server.js'))&&JSON.parse(fs.readFileSync(stamp,'utf8')).fingerprint===key){console.log('HOST V34 Renewal assets up to date');return;}
  const temp=fs.mkdtempSync(path.join(root,'.host-v34-tmp-'));
  try{
    let source=frozen,details={frozen:true};
    if(!fs.existsSync(frozen)){
      const legacy=path.join(temp,'legacy');mkdir(legacy);
      for(const name of rootInputs())fs.copyFileSync(path.join(root,name),path.join(legacy,name));
      for(const name of fs.readdirSync(path.join(root,'legacy-v34')))fs.copyFileSync(path.join(root,'legacy-v34',name),path.join(legacy,name));
      // One-time migration heap only; production never runs this chain after freezing.
      const heap=Number(process.env.HOST_MIGRATION_HEAP_MB||1536);
      if(!Number.isInteger(heap)||heap<512||heap>4096)throw Error('Invalid migration heap');
      for(const name of fs.readdirSync(legacy).filter(n=>/^prepare-v\d+\.cjs$/.test(n))){
        const file=path.join(legacy,name);
        fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('--max-old-space-size=384','--max-old-space-size='+heap));
      }
      const result=cp.spawnSync(process.execPath,['--max-old-space-size='+heap,path.join(legacy,'prepare-v34.cjs')],{cwd:legacy,stdio:'inherit'});
      if(result.status!==0)throw Error('V34 preparation failed: '+(result.error||result.signal||result.status));
      source=path.join(temp,'source');
      details=migrate(fs.readFileSync(path.join(legacy,'HOST_PvP.html'),'utf8'),fs.readFileSync(path.join(legacy,'server.js'),'utf8'),fs.readFileSync(path.join(legacy,'world.js'),'utf8'),source);
      fs.rmSync(legacy,{recursive:true,force:true});
    }
    const out=path.join(temp,'out'),report=packageSource(source,out);
    if(freeze)fs.cpSync(source,frozen,{recursive:true,errorOnExist:true,force:false});
    write(path.join(out,'build-info.json'),JSON.stringify({fingerprint:freeze?fingerprint():key,...details,...report},null,2));
    fs.rmSync(dest,{recursive:true,force:true});fs.renameSync(out,dest);
    console.log('HOST V34 Renewal build:',JSON.stringify({...details,...report}));
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
if(require.main===module)main();
module.exports={migrate,packageSource,exact};
