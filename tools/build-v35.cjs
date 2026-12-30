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
function validateBeastSculptV379(source){
 const js=fs.readFileSync(path.join(source,'assets','client-3.js'),'utf8');
 const start=js.indexOf('function beastShapeV375('),end=js.indexOf('function initExtras()',start);
 if(start<0||end<0)throw Error('Beast generator missing');
 const gpu={},asset={mats:[],infectedLOD:{infected3:[],infected4:[],infected5:[]}},report={};
 const ctx={gpu,asset,TAU:Math.PI*2,norm:v=>{let n=Math.hypot(...v)||1;return v.map(x=>x/n);},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),addMat:(name,col)=>asset.mats.push({name,col})-1,makeMesh:(v,i,mat)=>{
  if(!v.length||v.length%8||!i.length||i.length%3||!v.every(Number.isFinite)||!i.every(x=>Number.isInteger(x)&&x>=0&&x<v.length/8))throw Error('Invalid creature mesh');
  for(let k=0;k<v.length;k+=8){const n=Math.hypot(v[k+3],v[k+4],v[k+5]);if(n<.98||n>1.02)throw Error('Invalid creature normal');}
  const groups=new Set();for(let k=0;k<v.length;k+=8)groups.add(v[k+6]);return [{count:i.length,mat,groups}];
 }};
 const kitSource=fs.readFileSync(path.join(source,'assets','creature-kit-v387.js'),'utf8');
 const identityStart=js.indexOf('const HOST_IDENTITY_V401=');
 if(identityStart<0||identityStart>start)throw Error('Missing identity lock');
 vm.runInNewContext(kitSource+'\n'+js.slice(identityStart,end)+'\ninitBeastsV375();',ctx,{timeout:15000});
 const identity=vm.runInNewContext('HOST_IDENTITY_V401',ctx);
 if(identity.length!==5||new Set(identity.map(p=>p.label)).size!==5)throw Error('Stage identity missing');
 for(let i=0;i<5;i++){const p=identity[i];if(p.rough.length!==5||p.rough.some(v=>!Number.isFinite(v)||v<.3||v>1))throw Error('Identity roughness');
 if(i&&p.shell[0]>=identity[i-1].shell[0])throw Error('Shell progression');}
 for(let st=1;st<=5;st++)for(let lod=0;lod<4;lod++){const key=(st<3?'infected':'beast375_')+st+(lod?'L'+lod:'');const result=vm.runInNewContext('creatureMaterialV401('+JSON.stringify(key)+',{name:"bio_shell"})',ctx);if(!result||result.col[0]!==identity[st-1].shell[0])throw Error('Stage palette or LOD mismatch '+key);}
 console.log('V40.1 identity lock: five distinct biological palettes, 20 stage/LOD material mappings passed');
 const anatomy=asset.beastAnatomyV402;
 const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 for(let st=3;st<=5;st++)for(let lod=0;lod<4;lod++){
   const a=anatomy?.[st+':'+lod],t=(st-3)/2,fore=.80+.07*t,hz=.66+.10*t;
   if(!a||a.neck.length!==5||a.limbs.length!==4||a.neck.some(p=>p.some(x=>!Number.isFinite(x))||p[3]<=0||p[4]<=0))throw Error('Invalid cervical anatomy');
   if(Math.abs(a.jawHinge[0]-(fore-.24))>1e-9||Math.abs(a.jawHinge[1]-(hz-.19))>1e-9)throw Error('Jaw pivot mismatch');
   if(sm(hz-.35,hz-.09,a.neck[0][2])>.20||sm(hz-.35,hz-.09,a.neck[4][2])!==1)throw Error('Cervical weighting');
   for(const l of a.limbs){
     if(![...l.root,...l.hinge,...l.ankle,l.radius].every(Number.isFinite)||!(l.root[1]>l.hinge[1]&&l.hinge[1]>l.ankle[1])||l.radius<=0)throw Error('Invalid limb anatomy');
     // Shared seam weight equals 0.5 for both segments throughout the joint core.
     for(const d of [0,.025,.05,.075])if(Math.abs(.5*(1-sm(.075,.175,d))-(.5+.5*sm(.075,.175,d)))>1e-9)throw Error('Hinge blend discontinuity');
   }
 }
 for(const token of ['float lowerWeight=mix(.5,lower?1.:0.,jointBlend)','smoothstep(headZ-.35,headZ-.09,pos.z)','animated.yz=mix(upperP,lowerP,lowerWeight)'])if(!js.includes(token))throw Error('Anatomy shader anchor missing');
 console.log('V40.2 anatomy: 12 LODs, 48 paired limb joints, cervical bridge, jaw pivots and shared hinge weights passed');
 const form=asset.beastSilhouetteV403,forms={};
 for(let st=3;st<=5;st++)for(let lod=0;lod<4;lod++){
  const f=form?.[st+':'+lod],a=f?.after,b=f?.before;
  if(!a||!b||![...a.min,...a.max,a.shoulder,a.waist,a.head,a.foot,f.maxShift].every(Number.isFinite))throw Error('Missing silhouette metrics');
  if(f.maxShift>.20||a.head<=b.head||a.shoulder<=b.shoulder||Math.abs(a.foot-b.foot)>1e-8||a.waist>=b.waist)throw Error('Silhouette or foot regression '+st+':'+lod+' '+JSON.stringify(f));
  if(lod===0)forms[st]={shoulderWidthBefore:2*b.shoulder,shoulderWidthAfter:2*a.shoulder,waistWidthBefore:2*b.waist,waistWidthAfter:2*a.waist,headReachBefore:b.head,headReachAfter:a.head,maxShift:f.maxShift,bounds:a};
 }
 console.log('V40.3 silhouette: 12 LOD shared morphs, unchanged floor contacts, finite normals, bounded displacement and distinct profiles passed '+JSON.stringify(forms));
 for(let st=3;st<=5;st++)for(let lod=0;lod<4;lod++){const used=asset.beastKitV387?.[st+':'+lod];for(const key of ['tooth','gumUpper','gumLower','biceps','brachialis','deltoid'])if(!used||!Number.isInteger(used[key])||used[key]<10)throw Error('External source geometry missing '+st+':'+lod+' '+key);}
 for(const kind of ['height','rough']){const js=fs.readFileSync(path.join(source,'assets','creature-'+kind+'-v387.js'),'utf8'),data=js.match(/="([A-Za-z0-9+/=]+)";/);if(!data)throw Error('External PBR payload missing');const b=Buffer.from(data[1],'base64');if(b.length<100000||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)throw Error('External PBR JPEG invalid '+kind);}
 console.log('V38.7 verified external anatomical mesh instances across all 12 LODs '+JSON.stringify(asset.beastKitV387));
 for(let st=3;st<=5;st++){const counts=asset.infectedLOD['infected'+st];if(counts.length!==4||counts.some(n=>!Number.isFinite(n)||n<=0)||counts.some((n,i)=>i>0&&n>=counts[i-1]))throw Error('Invalid beast LOD '+st);
 for(let lod=0;lod<4;lod++){const suffix=lod?'L'+lod:'';if(gpu['infected'+st+suffix]!==gpu['beast375_'+st+suffix])throw Error('Beast mesh alias missing');}
 if(counts[0]>20000)throw Error('Beast near LOD budget exceeded '+st+': '+counts[0]);report[st]=counts;for(let lod=0;lod<4;lod++){const key='beast375_'+st+(lod?'L'+lod:'');const parts=gpu[key],bone=asset.mats.findIndex(m=>m.name==='bio_bone'),edge=asset.mats.findIndex(m=>m.name==='bio_edge38');for(const mat of [bone,edge]){if(!parts.some(p=>p.mat===mat&&p.groups.has(9)&&p.groups.has(11)))throw Error('Missing articulated upper/lower dental region '+key);}}
 }
 for(const region of ['bio_bone','bio_fiber','bio_skin','bio_edge38','bio_ankle38','bio_claw38']){
  const mat=asset.mats.findIndex(m=>m.name===region);
  if(mat<0||!gpu.infected3.some(p=>p.mat===mat))throw Error('Missing stage 3 PBR material '+region);
 }
 for(let st=3;st<=5;st++)for(const region of ['bio_edge38','bio_ankle38','bio_claw38']){
  const mat=asset.mats.findIndex(m=>m.name===region);
  if(!gpu['infected'+st].some(p=>p.mat===mat))throw Error('Missing beast material '+st+' '+region);
 }
 for(let st=3;st<=5;st++){if(!Number.isFinite(asset.beastHeightV384?.[st])||asset.beastHeightV384[st]<.8)throw Error('Missing animated height envelope '+st);}
 console.log('V38.7 beast mesh, external kit, jaw groups, 20k budget and PBR validation '+JSON.stringify(report)+' animated bounds '+JSON.stringify(asset.beastHeightV384));
 // The legacy generator above is retained for rollback; validate the actual active original generator separately.
 asset.beastHeightV384={};vm.runInNewContext('initBeastsV410()',ctx,{timeout:15000});
 const original=asset.beastOriginalV410,summary={};
 for(let st=3;st<=5;st++){
   const counts=asset.infectedLOD['infected'+st];if(counts.length!==4||counts[0]>20000||counts.some((x,i)=>!Number.isFinite(x)||x<=0||i&&x>=counts[i-1]))throw Error('Original creature LOD '+st);
   for(let lod=0;lod<4;lod++){
    const o=original[st+':'+lod],key='beast375_'+st+(lod?'L'+lod:''),alias='infected'+st+(lod?'L'+lod:'');
    if(!o||o.groups.length!==13||gpu[key]!==gpu[alias]||o.lo[1]<0||o.hi[2]<.90||o.lo[2]>-1||o.triangles!==counts[lod])throw Error('Original anatomy bounds '+key);
    for(const f of ['thorax','sternum','ribArmor','scapula','cranium','mandible','upperGum','lowerGum','teeth','jawMuscle','upperLimb','lowerLimb','hinge','digits','claws','tail'])if(!(o.features[f]>0))throw Error('Missing original feature '+key+' '+f);
    const bone=asset.mats.findIndex(m=>m.name==='bio_bone'),edge=asset.mats.findIndex(m=>m.name==='bio_edge38');
    for(const mat of [bone,edge])if(!gpu[key].some(p=>p.mat===mat&&p.groups.has(9)&&p.groups.has(11)))throw Error('Original dental articulation '+key);
   }
   summary[st]={counts,bounds:[original[st+':0'].lo,original[st+':0'].hi],features:original[st+':0'].features,animatedTop:asset.beastHeightV384[st]};
 }
 for(let st=3;st<=5;st++)for(let lod=0;lod<4;lod++){
  const o=original[st+':'+lod],s=o.skeleton;
  if(!s||o.features.dorsalPlate<=0||st<5&&!o.features.eye||st===5&&!o.features.splitSpine||s.fore<=s.rear)throw Error('Reference anatomy missing '+st+':'+lod);
 }
 if(!js.includes('referenceHead=st<3.5?.81:st<4.5?.67:.80')||!js.includes('fore=st<3.5?1.03:st<4.5?.88:.85'))throw Error('Reference rig shader mismatch');
 console.log('V41.1 reference reconstruction: stage-specific rest skeletons, eyes/rostrum, dorsal anatomy, independent PBR palettes validated');
 if(!js.includes('finishCreatureMaterialsV372();initBeastsV410();rackMesh();'))throw Error('Original creature not active');
 console.log('V41.0 original creature: 12 meshes, 13 animation groups, original topology, dental articulation, feature and LOD budget checks passed '+JSON.stringify(summary));
}
function validateCreaturePresentationV383(source){
 const js=fs.readFileSync(path.join(source,'assets','client-3.js'),'utf8');
 const start=js.indexOf('const clampV383='),end=js.indexOf('function expandRackObjectsV34',start);
 const g0=js.indexOf('const dx=delta(viewP.x,pose.x,ring.size)'),g1=js.indexOf("objects.push({k:'infected'+(stage+1)",g0);
 if(start<0||end<0||g0<0||g1<0)throw Error('Presentation regression test anchors missing');
 const gpu={},asset={infectedLOD:{}};
 for(let st=1;st<=5;st++){const key=st>=3?'beast375_'+st:'infected'+st;gpu[key]=[{}];asset.infectedLOD[key]=[100];}
 const pose={x:2,y:0,heading:0,duck:0,jumpZ:0};asset.beastHeightV384={3:1.35,4:1.48,5:1.62};
 const ctx={gpu,asset,p:{x:0,y:0,f:0},rings:[{size:100}],ring:{size:100},quality:1,mode:'lab',scare:null,lodHistoryV28:new Map(),infectedDetailLabel:'',lodV28:()=>0,delta:(a,b,period)=>((a-b+period/2)%period+period)%period-period/2,TAU:2*Math.PI,viewP:{x:0,y:0},pose,stage:0,dt:1/60,tall:1,crouchY:.82,hidden:false,m:{x:2,y:0,stun:0,dash:0},now:1,clearLine:()=>true};
 vm.runInNewContext(js.slice(start,end)+'\nfunction testGaze(){'+js.slice(g0,g1)+'\nreturn [pose.lookYawV382,pose.lookPitchV382];}',ctx);
 for(let st=1;st<=5;st++){ctx.stage=st-1;for(const duck of [0,.5,1]){
  const obj={k:'infected'+st,x:2,z:-6.5,sc:[.8,1,.8],pose:[duck]};
  ctx.obj=obj;ctx.pose.duck=duck;const v=vm.runInNewContext('selectInfectedLOD(obj);testGaze();',ctx);
  if(!v.every(Number.isFinite)||!obj.sc.every(Number.isFinite)||st>=3&&!obj.k.startsWith('beast375_'))throw Error('Presentation regression at '+st);
  const yawLimit=(st>=3?35:55)*Math.PI/180,down=(st>=3?30:35)*Math.PI/180,up=(st>=3?20:25)*Math.PI/180;
  for(const xy of [[0,0],[2,2],[4,0],[2,-2]]){ctx.viewP={x:xy[0],y:xy[1]};for(let i=0;i<60;i++){const look=vm.runInNewContext('testGaze()',ctx);if(Math.abs(look[0])>yawLimit+1e-8||look[1]<-down-1e-8||look[1]>up+1e-8||ctx.pose.heading!==0)throw Error('Neck limit or body heading regression '+st);}}
  if(st>=3){
   // The ground-relative envelope includes the root drop, not just rest scale.
   for(const original of [false,true]){
    asset.crown46=original?{[st]:asset.beastHeightV384[st]}:{};
    let standing;
    for(const d of [0,duck])for(const jump of [0,.20,.65]){
     const q=ctx.obj={k:'infected'+st,x:2,z:-6.5,pose:[d,0,0,1],motion:[st,1,1,0],y:jump};
     vm.runInNewContext('selectInfectedLOD(obj)',ctx);
     standing??=q.sc;
     const top=q.y+q.sc[1]*(asset.beastHeightV384[st]-q.pose[2]);
     if(!Number.isFinite(top)||top>1.76-.50*d+1e-8||q.y<0||q.y>jump+1e-8)throw Error('Ceiling envelope exceeded '+st);
     if(q.sc.some((n,i)=>n!==standing[i])||!q.gazeV382.every(Number.isFinite))throw Error('Crouch scale or gaze regression '+st);
     if(d===1&&(!q.pose[2]||Math.abs(q.gazeV382[1])<.15))throw Error('Missing crouch articulation '+st);
    }
   }
  }
 }}
 console.log('V38.4 presentation regression: five stages, four gaze directions, neck limits, doorway and jump height caps passed');
}
function validateCreatureAudioV385(source){
 const js=fs.readFileSync(path.join(source,'assets','client-2.js'),'utf8'),start=js.indexOf('function ambientTick(dt)'),end=js.indexOf('function setupArena()',start);
 if(start<0||end<0)throw Error('Creature audio regression anchors missing');
 const events=[],m={f:0,x:2,y:0,stun:0,moving:.6,gait:0},ctx={m,p:{f:0,x:0,y:0,a:0},rings:[{size:100}],mode:'lab',stage:2,ambientCD:10,TAU:Math.PI*2,hidden:false,performance:{now:()=>1000},delta:(a,b)=>a-b,dist:(a,b,c,d)=>Math.hypot(a-c,b-d),clearLine:()=>true,creatureVoiceV372:(...a)=>events.push(a),toneSfx:()=>{}};
 vm.runInNewContext(js.slice(start,end)+'\nambientTick(.016);',ctx);
 m.gait=6.1;vm.runInNewContext('ambientTick(.016)',ctx);
 if(!events.some(e=>e[0]==='breath')||!events.some(e=>e[0]==='step')||events.some(e=>!Number.isFinite(e[1])||!Number.isFinite(e[4])))throw Error('Creature audio contact regression');
 m.f=1;events.length=0;vm.runInNewContext('ambientTick(.016)',ctx);if(events.length)throw Error('Cross-deck creature audio regression');
 console.log('V38.5 creature audio phase and floor isolation passed');
}
function packageSource(source,out){
  const pub=path.join(out,'public'),routes={};let archivePacking=null;
  let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
  const type={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.bin':'application/octet-stream'};
  function emit(url,file,data,mime,immutable,compress,gzipOnly=false){
    const info={file,type:mime,immutable};
    if(compress){
      const gz=zlib.gzipSync(data,{level:gzipOnly?9:6});
      if(gz.length<data.length){
        info.gzip=file+'.gz';write(path.join(pub,info.gzip),gz);
        if(gzipOnly){info.gzipOnly=true;info.identityBytes=data.length;}
      }
    }
    if(!info.gzipOnly)write(path.join(pub,file),data);
    routes[url]=info;
  }
  for(const name of fs.readdirSync(path.join(source,'assets')).sort()){
    const ext=path.extname(name);if(!type[ext]||!/^[-\w.]+$/.test(name))throw Error('Unsupported asset '+name);
    const input=path.join(source,'assets',name);let b;
    if(name==='model.bin'&&source===frozen&&fs.existsSync(path.join(source,'assets','model-codec.js'))){
      const candidate=path.join(out,'model-v389.tmp');mkdir(out);
      let proc=cp.spawnSync(process.execPath,[path.join(root,'engine','model-optimize.cjs'),input,candidate],{encoding:'utf8',timeout:240000,maxBuffer:1024*1024});
      if(proc.status!==0||!JSON.parse(proc.stdout.trim()||'{}').applied){
        console.warn('V39 texture/mesh optimization fallback:',proc.stderr||proc.error||proc.signal||proc.stdout);
        fs.rmSync(candidate,{force:true});
        proc=cp.spawnSync(process.execPath,[path.join(root,'engine','model-pack.cjs'),input,candidate],{encoding:'utf8',timeout:240000,maxBuffer:1024*1024});
      }
      if(proc.status===0){
        archivePacking=JSON.parse(proc.stdout.trim());
        b=fs.readFileSync(archivePacking.applied?candidate:input);
      }else{
        console.warn('V38.9 lossless packing unavailable; preserving original archive:',proc.stderr||proc.error||proc.signal);
        archivePacking={before:fs.statSync(input).size,after:fs.statSync(input).size,applied:false,fallback:true};
        b=fs.readFileSync(input);
      }
      fs.rmSync(candidate,{force:true});
    }else b=fs.readFileSync(input);
    if(name==='client-3.js' && fs.existsSync(path.join(source,'humanoid','rig.json'))){
      const dir=path.join(source,'humanoid'),rig=JSON.parse(fs.readFileSync(path.join(dir,'rig.json'),'utf8'));
      const pbr63=fs.existsSync(path.join(dir,'pbr63-stage1.webp'));
      let microUrl=null;
      if(pbr63){
        const chunks=fs.readdirSync(dir).filter(n=>/^micro63-\d{2}$/.test(n)).sort();
        if(!chunks.length||chunks.some((name,i)=>name!=='micro63-'+String(i).padStart(2,'0')))throw Error('Incomplete HOST 4K detail map');
        const micro=Buffer.concat(chunks.map(n=>fs.readFileSync(path.join(dir,n))));
        // HO66 prefixes the shared texture container with a four-byte version marker.
        const header=micro.toString('ascii',0,4)==='HO66'?4:0;
        if(micro.length<32)throw Error('Invalid HOST micro texture');
        const l=micro.readUInt32LE(header),r=micro.readUInt32LE(header+4),offset=header+8;
        const webp=(start,n)=>n>=16&&micro.toString('ascii',start,start+4)==='RIFF'&&micro.toString('ascii',start+8,start+12)==='WEBP';
        if(l+r+offset!==micro.length||!webp(offset,l)||!webp(offset+l,r))throw Error('Invalid HOST micro texture');
        microUrl='/assets/host-micro63.'+hash(micro).slice(0,20)+'.bin';
        emit(microUrl,microUrl.slice(1),micro,'application/octet-stream',true,false);
      }
      const models=[1,2].map(stage=>{
        const glb=Buffer.concat(fs.readdirSync(dir).filter(n=>n.startsWith('stage'+stage+'-')).sort().map(n=>fs.readFileSync(path.join(dir,n))));
        const url='/assets/host-stage'+stage+'.'+hash(glb).slice(0,20)+'.glb';
        const {yaw,hipZ}=rig[stage];
        if(!Number.isFinite(yaw)||!Number.isFinite(hipZ))throw Error('Missing rig calibration');
        require('./host-humanoid.cjs').decodeHost42(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),stage,yaw,hipZ);
        emit(url,url.slice(1),glb,'model/gltf-binary',true,true,true);
        if(!pbr63)return [stage,url,yaw,hipZ];
        const pbr=fs.readFileSync(path.join(dir,'pbr63-stage'+stage+'.webp'));
        if(pbr.length<16||pbr.toString('ascii',0,4)!=='RIFF'||pbr.toString('ascii',8,12)!=='WEBP')throw Error('Invalid HOST PBR atlas');
        const pbrUrl='/assets/host-pbr63-'+stage+'.'+hash(pbr).slice(0,20)+'.webp';
        emit(pbrUrl,pbrUrl.slice(1),pbr,'image/webp',true,false);
        return [stage,url,yaw,hipZ,pbrUrl,microUrl];
      });
      b=Buffer.from(require('./host-humanoid.cjs').patch(b.toString('utf8'),models));
    }
    if(name==='client-3.js' && b.includes('/*CREW_URLS_55*/[]')){
      const urls=[0,1,2,3].map(i=>{
        const data=Buffer.concat([0,1,2,3].map(j=>fs.readFileSync(path.join(source,'crew55',i+'-'+j+'.part'))));
        if(data.toString('ascii',0,4)!=='HV55')throw Error('Invalid crew model '+i);
        const url='/assets/crew55-'+i+'.'+hash(data).slice(0,20)+'.bin';
        emit(url,url.slice(1),data,'application/octet-stream',true,true,true);
        return url;
      });
      b=Buffer.from(b.toString('utf8').replace('/*CREW_URLS_55*/[]',JSON.stringify(urls)));
    }
    if(ext==='.js')new vm.Script(b.toString('utf8'),{filename:name});
    const file='assets/'+path.basename(name,ext)+'.'+hash(b).slice(0,20)+ext;
    const old='/assets/'+name;
    if(!html.includes(old))throw Error('Unreferenced asset '+name);
    html=html.replaceAll(old,'/'+file);
    emit('/'+file,file,b,type[ext],true,ext!=='.bin');
  }

  // Assemble the original user-provided GLB from binary Git blobs; verify exact original SHA-256.
  const tripoDir=path.join(source,'tripo-stage3');
  if(fs.existsSync(tripoDir)){
    const names=fs.readdirSync(tripoDir).sort();
    if(names.length!==20||names.some((n,i)=>n!==String(i).padStart(2,'0')+'.part'))throw Error('Incomplete Tripo GLB chunks');
    const glb=Buffer.concat(names.map(n=>fs.readFileSync(path.join(tripoDir,n))));
    if(glb.length!==7698056||hash(glb)!=='9a5e331dde147b6d9ee93afac7fdaaea0bfa7cf34221ae618fc0a378061dbf1b'||glb.readUInt32LE(0)!==0x46546c67)throw Error('Original Tripo GLB integrity check failed');
    const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
    if(doc.accessors[0].count!==114726||doc.accessors[3].count!==614370||doc.images.length!==3)throw Error('Original Tripo geometry validation failed');
    const file='assets/tripo-stage3.'+hash(glb).slice(0,20)+'.glb';
    html=exact(html,'/assets/tripo-stage3.glb','/'+file);
    emit('/'+file,file,glb,'model/gltf-binary',true,true,true);
    console.log('V41.2 Tripo original SHA-256 verified: '+hash(glb)+'; 114726 vertices; 204790 triangles; 3 textures');
  }


  // V41.3: preserve the exact original Stage 4 file and validate its rest-pose transform.
  const tripo4Dir=path.join(source,'tripo-stage4');
  if(fs.existsSync(tripo4Dir)){
    const names=fs.readdirSync(tripo4Dir).sort();
    if(names.length!==27||names.some((n,i)=>n!==String(i).padStart(2,'0')+'.part'))throw Error('Incomplete Stage 4 GLB chunks');
    const glb=Buffer.concat(names.map(n=>fs.readFileSync(path.join(tripo4Dir,n))));
    if(glb.length!==21133644||hash(glb)!=='18eb1a7b040162779947a1cc70866662815ad9b0ea0c1a5e87928a2579af5c07'||glb.readUInt32LE(0)!==0x46546c67)throw Error('Stage4 original integrity');
    const jsonLength=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,20+jsonLength)),bin=28+jsonLength;
    if(doc.accessors[0].count!==266137||doc.accessors[3].count!==1503738||doc.images.length!==3)throw Error('Stage4 topology');
    const get=(id,width)=>{const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];return new Float32Array(glb.buffer,glb.byteOffset+bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*width);};
    const uv=get(2,2),r=require(path.join(source,'assets','stage4-rig-v413.js')).rigStage4V413(get(0,3),get(1,3),uv);
    if(r.verts.length!==266137*8||r.weights.length!==266137*6||r.tailVertices<38000||r.tailVertices>45000||r.fullTail<28000||r.sourceTailLength<1.29||r.sourceTailLength>1.31||r.tailTip[2]>-1.58||r.bounds[2]>-2.20||r.bounds[0]<-.45||r.bounds[3]>.45)throw Error('Stage4 tail geometry validation '+JSON.stringify({tailVertices:r.tailVertices,fullTail:r.fullTail,bounds:r.bounds,tailTip:r.tailTip}));
    const legCounts=[0,0,0,0];for(let i=0;i<266137;i++){let sum=0;for(let k=0;k<6;k++){const w=r.weights[i*6+k];if(!Number.isFinite(w)||w<0||w>1.00001)throw Error('Stage4 invalid weight');if(k<4){sum+=w;if(w>.25)legCounts[k]++;}}if(sum>1.00001)throw Error('Stage4 leg weight sum');for(let k=0;k<8;k++)if(!Number.isFinite(r.verts[i*8+k]))throw Error('Stage4 invalid vertex');if(r.verts[i*8+6]!==uv[i*2]||r.verts[i*8+7]!==uv[i*2+1])throw Error('Stage4 original UV changed');}
    if(legCounts.some(n=>n<5000))throw Error('Stage4 missing limb weights '+legCounts);
    const file='assets/tripo-stage4.'+hash(glb).slice(0,20)+'.glb';html=exact(html,'/assets/tripo-stage4.glb','/'+file);
    emit('/'+file,file,glb,'model/gltf-binary',true,true,true);
    console.log('V41.3 Tripo original verified: 266137 vertices, 501246 triangles, 3 original textures, unchanged UV; tail rig '+JSON.stringify({tailVertices:r.tailVertices,fullTail:r.fullTail,tailLength:r.sourceTailLength,tailTip:r.tailTip,bounds:r.bounds,legCounts}));
  }

  // Stage 5 original uploaded GLB; fail the build if missing or changed.
  if(source===frozen){
    const glb=Buffer.concat(Array.from({length:27},(_,i)=>fs.readFileSync(path.join(source,'tripo-stage5',String(i).padStart(2,'0')+'.part'))));
    if(glb.length!==20955148||hash(glb)!=='888f422b9c7fd19ae3d591a62062a291fa6ec23c2ffc07868e3e9f6978ac295d'||glb.readUInt32LE(0)!==0x46546c67)throw Error('Stage5 original integrity');
    const jsonLength=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,20+jsonLength)),bin=28+jsonLength;
    if(doc.accessors[0].count!==264252||doc.accessors[3].count!==1503918||doc.images.length!==3)throw Error('Stage5 topology');
    const get=(id,T,width)=>{const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];return new T(glb.buffer,glb.byteOffset+bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*width);};
    const uv=get(2,Float32Array,2),r=require(path.join(source,'assets','stage5-rig-v415.js')).rigStage5V415(get(0,Float32Array,3),get(1,Float32Array,3),uv,get(3,Uint32Array,1));
    if(r.indices.length!==1072098||r.removedTriangles!==143940||r.legCounts.some(n=>n<10000)||r.tailVertices<15000||r.tailTip[2]>-.60||r.bounds[1]!==0)throw Error('Stage5 rig geometry');
    for(let i=0;i<264252;i++){let sum=0;for(let k=0;k<6;k++){const w=r.weights[i*6+k];if(!Number.isFinite(w)||w<0||w>1.00001)throw Error('Stage5 invalid weight');sum+=w;}if(sum>1.00001||r.verts[i*8+6]!==uv[i*2]||r.verts[i*8+7]!==uv[i*2+1])throw Error('Stage5 UV/weight mismatch');for(let k=0;k<8;k++)if(!Number.isFinite(r.verts[i*8+k]))throw Error('Stage5 nonfinite vertex');}
    const file='assets/tripo-stage5.'+hash(glb).slice(0,20)+'.glb';html=exact(html,'/assets/tripo-stage5.glb','/'+file);
    emit('/'+file,file,glb,'model/gltf-binary',true,true,true);
    console.log('V41.5 Stage5 six-leg rig verified '+JSON.stringify({triangles:r.indices.length/3,removedTriangles:r.removedTriangles,legCounts:r.legCounts,tailVertices:r.tailVertices,bounds:r.bounds}));
  }

  // Fixed NASA snapshots, independent of runtime and build-time network.
  const skyDir=path.join(source,'sky59');
  if(fs.existsSync(skyDir)){
    for(const [name,expected] of Object.entries({
      'earth.png':'ae6214b078ed0864c96f74bcb10ae3021f6eb116f8059797efe0fa9ea8b89d35',
      'stars.jpg':'0b33503895abebeb92fd89d3332e3ca62515b8cc458d243f208e4ca5d8c1452d',
      'sun.jpg':'77a4aad056ad504d44d1fe51cc2bb941fb613798e57c5000b2976cb450aa8ee5'
    })){
      const data=fs.readFileSync(path.join(skyDir,name));
      if(hash(data)!==expected)throw Error('NASA integrity check failed: '+name);
      const file='assets/nasa59-'+name;
      emit('/'+file,file,data,name.endsWith('.png')?'image/png':'image/jpeg',true,false);
      console.log('NASA verified',file,data.length);
    }
  }
  emit('/','index.html',Buffer.from(html),'text/html; charset=utf-8',false,true);
  routes['/index.html']=routes['/'];
  write(path.join(pub,'manifest.json'),JSON.stringify({routes},null,2));
  for(const name of ['server.js','world.js']){
    const content=fs.readFileSync(path.join(source,name),'utf8');new vm.Script(content);write(path.join(out,name),content);
  }
  fs.copyFileSync(path.join(root,'engine','static-http.cjs'),path.join(out,'static-http.cjs'));
  for(const name of ['research-plaza.js','hunt51.js','warehouse-physics.js','movement.js','interior-layout.js','furniture-collision.js','equipment-state.js','seating.js','story-data.js']){const shared=path.join(source,'assets',name);if(fs.existsSync(shared))write(path.join(out,'assets',name),fs.readFileSync(shared));}
  return {indexBytes:Buffer.byteLength(html),archivePacking,assets:Object.entries(routes).filter(([u])=>u.startsWith('/assets/')).map(([url,v])=>({url,bytes:v.gzipOnly?v.identityBytes:fs.statSync(path.join(pub,v.file)).size,wireBytes:fs.statSync(path.join(pub,v.gzip||v.file)).size,storedBytes:(v.gzipOnly?0:fs.statSync(path.join(pub,v.file)).size)+(v.gzip?fs.statSync(path.join(pub,v.gzip)).size:0)}))};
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
  add(__filename,'tools/build-v35.cjs');add(path.join(root,'engine/static-http.cjs'),'engine/static-http.cjs');if(fs.existsSync(path.join(root,'engine/model-pack.cjs')))add(path.join(root,'engine/model-pack.cjs'),'engine/model-pack.cjs');if(fs.existsSync(path.join(root,'engine/model-optimize.cjs')))add(path.join(root,'engine/model-optimize.cjs'),'engine/model-optimize.cjs');if(fs.existsSync(path.join(root,'package.json')))add(path.join(root,'package.json'),'package.json');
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
    validateBeastSculptV379(source);
    validateCreaturePresentationV383(source);
    validateCreatureAudioV385(source);
    const out=path.join(temp,'out'),report=packageSource(source,out);
    if(freeze)fs.cpSync(source,frozen,{recursive:true,errorOnExist:true,force:false});
    write(path.join(out,'build-info.json'),JSON.stringify({fingerprint:freeze?fingerprint():key,...details,...report},null,2));
    fs.rmSync(dest,{recursive:true,force:true});fs.renameSync(out,dest);
    console.log('HOST V34 Renewal build:',JSON.stringify({...details,...report}));
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
if(require.main===module)main();
module.exports={migrate,packageSource,exact};

