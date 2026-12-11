'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto');
const build=path.resolve(__dirname,'../.host-v34');
test('real build separates and fingerprints assets',()=>{
  const pub=path.join(build,'public'),manifest=JSON.parse(fs.readFileSync(path.join(pub,'manifest.json'),'utf8'));
  const html=fs.readFileSync(path.join(pub,'index.html'),'utf8');
  const assets=Object.entries(manifest.routes).filter(([u])=>u.startsWith('/assets/'));
  assert.ok(assets.length>=3);
  assert.ok(Buffer.byteLength(html)<1000000,'HTML should no longer contain the model archive');
  for(const [url,info] of assets){
    const b=info.gzipOnly?zlib.gunzipSync(fs.readFileSync(path.join(pub,info.gzip))):fs.readFileSync(path.join(pub,info.file));
    if(info.gzipOnly){assert.equal(b.length,info.identityBytes);assert.ok(!fs.existsSync(path.join(pub,info.file)));assert.ok(fs.statSync(path.join(pub,info.gzip)).size<b.length);}
    assert.ok(url.includes(crypto.createHash('sha256').update(b).digest('hex').slice(0,20)));
    assert.ok(info.immutable);assert.ok(html.includes(url));
    if(info.gzip)assert.deepEqual(zlib.gunzipSync(fs.readFileSync(path.join(pub,info.gzip))),b);
  }
  const model=assets.find(([u])=>u.endsWith('.bin'));
  assert.ok(model);const bytes=fs.readFileSync(path.join(pub,model[1].file));
  assert.equal(bytes[0],0x1f);assert.equal(bytes[1],0x8b);
});
test('real game server responds and room API still works',async t=>{
  const {server}=require(path.join(build,'server.js'));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const health=await (await fetch(base+'/health')).json();
  assert.equal(health.version,34);assert.equal(health.renewal,true);
  const page=await fetch(base);assert.equal(page.status,200);await page.text();
  const post=async(route,body)=>{const r=await fetch(base+'/api/'+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,200);return r.json();};
  const created=await post('create',{role:'survivor',name:'test 1'});
  assert.equal(created.state.status,'waiting');
  const code=created.state.code;
  for(let i=2;i<=5;i++){
    const joined=await post('join',{code,role:i===5?'hunter':'survivor',name:'test '+i});
    assert.equal(joined.state.status,i===5?'playing':'waiting');
  }
  const state=await post('poll',{code,id:created.id,keys:{},actions:[]});
  assert.equal(state.players.length,5);
  assert.equal(state.status,'playing');
});

const {crateAimV34,crateEndV34,cratePoseV34,tickCratesV34,crateTestViewV34}=require('../src-v34/assets/warehouse-physics.js');

test('actual server accepts E action on a reachable warehouse crate',()=>{
 const {create,join,act,rooms}=require('../.host-v34/server.js');
 const r=create();
 try{
 const p=join(r,'survivor','physics test');for(let i=0;i<3;i++)join(r,'survivor','test '+i);join(r,'hunter','hunter');
 const ring=r.w.rings[3],view=crateTestViewV34(ring,(x,y)=>r.w.solid(3,x,y)),found=view?{b:ring.cratesV34[view.crateIndex],candidate:view}:null;
 assert.ok(found,'no reachable crate found');Object.assign(p,found.candidate,{wake:0,respawn:0,stun:0,cab:null,lift:null,hidden:false});
 for(const q of r.players)if(q!==p)q.f=0;
 act(r,p,'e',0,{type:'crate34',i:found.b.i,f:3});
 assert.equal(found.b.age,0);assert.equal(ring.activeCratesV34.length,1);assert.equal(require('../.host-v34/server.js').snapshot(r,p).rackCratesV34[3].length,1);tickCratesV34(r.w.rings,crateEndV34(found.b)+.1);assert.equal(cratePoseV34(found.b).bottom,0);
 }finally{rooms.delete(r.code);}
});

test('server applies jump and slide hop for both roles; snapshot carries height',()=>{
 const {create,join,act,tick,snapshot,rooms}=require('../.host-v34/server.js');const r=create();
 try{const a=join(r,'survivor','jump test');for(let i=0;i<3;i++)join(r,'survivor','test '+i);const b=join(r,'hunter','hunter');
 for(const p of [a,b]){p.keys={w:true,crouch:true};act(r,p,'crouch_on',0,null);}tick(r,.025);
 for(const p of [a,b]){p.keys={w:true,crouch:false};act(r,p,'crouch_off',0,null);act(r,p,'jump',0,null);}tick(r,.025);
 for(const p of [a,b]){assert.ok(p.jumpZ>0);assert.ok(p.slideHop>0);assert.ok(snapshot(r,p).me.jumpZ>0);}
 }finally{rooms.delete(r.code);}
});

test('actual world movement vaults landed cartons but not the rack or walls',()=>{
 const world=require('../src-v34/world.js'),{startCrateV34,tickCratesV34,crateEndV34,crateSupportV34}=require('../src-v34/assets/warehouse-physics.js');
 for(const hunter of [false,true]){const w=world(),r=w.rings[3],b=r.cratesV34.find(b=>b.landings.length&&b.h>=.56);assert.ok(b);assert.ok(startCrateV34(r,b,[],3));tickCratesV34(w.rings,crateEndV34(b)+1);
 assert.equal(w.solid(3,b.tx,b.ty,hunter,0),true);assert.equal(w.solid(3,b.tx,b.ty,hunter,.75),false);
 assert.equal(w.solid(3,b.rackX,b.rackY,hunter,.75),true);assert.equal(w.solid(3,b.tx,-.1,hunter,.75),true);
 assert.equal(crateSupportV34(r,{x:b.tx,y:b.ty,jumpZ:.75}),b.h);
 }
});

test('lowered drawer extension, cosmetic effects, and extra furniture',()=>{
 const {drawerTravelV34,propEffectKindV34}=require('../src-v34/assets/interior-effects.js');
 assert.equal(drawerTravelV34(0),.26);assert.equal(drawerTravelV34(1),.26);assert.equal(drawerTravelV34(2),.26);
 assert.equal(propEffectKindV34('filing'),'document');assert.equal(propEffectKindV34('transformer'),'electric');assert.equal(propEffectKindV34('chair'),'motion');
 const w=require('../src-v34/world.js')();assert.ok(w.rings.some(r=>r.rooms.some((a,i)=>r.interiorV30.filter(o=>o.room===i).length>3)));
});

test('room layouts use wall-aligned furniture and purposeful paired/island groups',()=>{
 const w=require('../src-v34/world.js')();
 const allowed={server:['serverrack'],comms:['serverrack'],control:['serverrack'],power:['generator','transformer'],cooling:['pump','transformer'],lab:['bench','cryotube'],specimen:['cryotube','tankSmall'],surgery:['optable'],containment:['cell','cryotube','tankSmall'],cafeteria:['table']};
 let total=0,wall=0,group=0;
 for(const r of w.rings)for(const o of r.interiorV30){total++;const a=r.rooms[o.room];assert.ok(o.cells.every(([x,y])=>r.grid[y][x]===2));if(o.placement==='wall'){wall++;const [dx,dy]=o.wallDir;assert.ok(Math.abs(Math.sin(o.rot)-dx)<1e-8&&Math.abs(Math.cos(o.rot)-dy)<1e-8);if(r.complex)assert.ok(o.cells.every(([x,y])=>r.grid[y-dy][x-dx]===1));}else if(o.placement==='group'){group++;assert.ok(o.anchor&&o.anchor.room===o.room);}else{assert.equal(o.placement,'island');assert.ok(allowed[a.kind]?.includes(o.kind));}}
 assert.ok(total>150);assert.ok(wall>total*.7);assert.ok(group>0);
});

test('built page loads detailed prop geometry before effects and preserves pickable inventory items',()=>{
 const fs=require('node:fs'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'../src-v34/index.html'),'utf8'),client=fs.readFileSync(path.join(__dirname,'../src-v34/assets/client-3.js'),'utf8');
 assert.ok(src.indexOf('/assets/prop-meshes.js')<src.indexOf('/assets/interior-effects.js'));assert.ok(client.includes('pickSpot:s,pickItem:true'));assert.ok(client.includes('o.cosmeticV34'));assert.ok(client.includes('pickupKeyV34'));
});

test('render pipeline uses asynchronous GPU focus and spatial scene lookup',()=>{
 const fs=require('node:fs'),c=fs.readFileSync('src-v34/assets/client-3.js','utf8');assert.ok(c.includes('gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)'));assert.ok(c.includes('gl.getBufferSubData(gl.PIXEL_PACK_BUFFER'));assert.ok(!c.includes('gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)'));assert.ok(c.includes('nearbySceneV34(p.f,p.x,30)'));assert.ok(c.includes('expandStoragePropsV34(objects,now)'));
});

test('furniture collision follows its actual footprint, not entire navigation cells',()=>{
 const w=require('../src-v34/world.js')(),{furnitureWallV34}=require('../src-v34/assets/furniture-collision.js');
 let freed=0,blocked=0;
 for(const r of w.rings)for(const o of r.interiorV30){const x=o.centerX,y=o.centerY,t=r.grid[Math.floor(y)][Math.floor(x)];assert.ok(furnitureWallV34(r,x,y,t));blocked++;for(const [a,b] of o.cells)for(const dx of [.04,.96])for(const dy of [.04,.96])if(!furnitureWallV34(r,a+dx,b+dy,2))freed++;}
 assert.ok(blocked>200);assert.ok(freed>100);
});

test('original triangle partition retains material indices and hinge axis',()=>{
 const {storagePartitionV34,storageHingePoseV34,splitStorageMeshV34}=require('../src-v34/assets/storage-articulation.js');
 const poly=[[0,0,0,0,0,1,0,0],[1,2,0,0,0,1,1,1],[0,2,0,0,0,1,0,1]],s=storagePartitionV34(poly,[[1,1,1]]);assert.ok(s.inside.every(v=>v[1]>=1)&&s.outside.flat().every(v=>v[1]<=1));
 const a=storageHingePoseV34({x:3,z:4,rot:0,sc:[.5,.5,.5]},-.5,.3,Math.PI/2),x=-.25,z=.15;assert.ok(Math.abs(a.x+z- (3+x))<1e-8);assert.ok(Math.abs(a.z-x-(4+z))<1e-8);
 const mesh=splitStorageMeshV34('crate',[{mat:2,material:'k_frame',v:new Float32Array(poly.flat()),ix:new Uint32Array([0,1,2])}]);assert.ok(mesh.body[2].ix.length&&mesh.parts[0][2].ix.length);
});

test('survivor seating is exclusive, reversible and server validated',()=>{const {create,join,act,snapshot,rooms}=require('../.host-v34/server.js'),{seatListV34}=require('../src-v34/assets/seating.js');const r=create();try{const a=join(r,'survivor','seat A'),b=join(r,'survivor','seat B');join(r,'survivor','C');join(r,'survivor','D');const h=join(r,'hunter','H');let found;for(let f=0;f<4&&!found;f++)for(const s of seatListV34(r.w.rings[f]))for(const d of [.65,.9,1.15]){let x=s.cx+Math.sin(s.rot)*d,y=s.cy+Math.cos(s.rot)*d;if([[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].some(([dx,dy])=>r.w.solid(f,x+dx,y+dy)))continue;found={f,s,x,y};break;}assert.ok(found);const {f,s,x,y}=found;for(const p of [a,b,h])Object.assign(p,{f,x,y,a:Math.atan2(s.cy-y,s.cx-x),wake:0,respawn:0,stun:0,hidden:false,cab:null,lift:null,jumpZ:0});act(r,h,'sit',0,{f,i:s.i});assert.equal(h.seat,null);act(r,a,'sit',0,{f,i:s.i});assert.equal(a.seat.i,s.i);assert.equal(snapshot(r,a).me.seat.i,s.i);act(r,b,'sit',0,{f,i:s.i});assert.equal(b.seat,null);b.f=(f+1)%4;h.f=b.f;act(r,a,'stand',0,null);assert.equal(a.seat,null);}finally{rooms.delete(r.code);}});

test('laboratory pack has licensed source metadata and a bounded archive',()=>{const fs=require('node:fs'),z=require('node:zlib');const p='src-v34/assets/lab-models.bin';assert.ok(fs.existsSync(p));const b=fs.readFileSync(p),raw=z.gunzipSync(b),n=raw.readUInt32LE(0),meta=JSON.parse(raw.subarray(4,4+n));assert.ok(b.length<22000000);assert.ok(Object.keys(meta.models).length>=7);for(const v of Object.values(meta.models)){assert.ok(v.source.startsWith('https://')&&v.triangles>0&&v.parts.length);}});

test('server rack labels and diagnostics are deterministic and distinct',()=>{const {rackIdentityV34,rackTraceV34,specimenVertexV34}=require('../src-v34/assets/facility-detail.js');let ids=new Set;for(let f=0;f<4;f++)for(let n=0;n<25;n++){const a=rackIdentityV34(f,n);assert.ok(!ids.has(a.id));ids.add(a.id);assert.deepEqual(a,rackIdentityV34(f,n));}assert.equal(new Set(Array.from({length:5},(_,i)=>rackIdentityV34(0,i).status)).size,5);for(let m=0;m<5;m++){assert.notDeepEqual(rackTraceV34(m,0),rackTraceV34(m,3));assert.ok(rackTraceV34(m,3).flat().every(Number.isFinite));}const a=specimenVertexV34([.12,.45,.03],[0,1,0],1,1);assert.notDeepEqual(a.p,[.12,.45,.03]);assert.ok(Math.abs(Math.hypot(...a.n)-1)<1e-7);});

test('story assets are separate and gated',()=>{const fs=require('node:fs'),h=fs.readFileSync('src-v34/index.html','utf8'),c=fs.readFileSync('src-v34/assets/story-campaign.js','utf8');assert.ok(h.includes('/assets/story-data.js')&&h.includes('/assets/story-campaign.js')&&h.includes('/assets/story.css'));assert.ok(c.includes("mode==='story'&&!net?.entered"));assert.ok(c.includes('speechSynthesis')&&c.includes('storyChoicesV35'));});

test('Korean voice pack contains authored clips and bounded Opus data',()=>{const fs=require('node:fs'),p='src-v34/assets/story-voice.bin';assert.ok(fs.existsSync(p));const b=fs.readFileSync(p),n=b.readUInt32LE(0),meta=JSON.parse(b.subarray(4,4+n));assert.ok(b.length<8000000&&Object.keys(meta.clips).length>=100);for(const [offset,size,duration] of Object.values(meta.clips)){assert.ok(size>100&&duration>0&&offset+size<=b.length-4-n);assert.equal(b.subarray(4+n+offset,4+n+offset+4).toString(),'OggS');}});

test('Tripo GLB lossless compressed-only routes preserve exact originals and both HTTP representations',async t=>{
  const pub=path.join(build,'public'),manifest=JSON.parse(fs.readFileSync(path.join(pub,'manifest.json'),'utf8'));
  const {createStaticHandler}=require('../engine/static-http.cjs');
  const serve=createStaticHandler(pub),http=require('node:http'),server=http.createServer((req,res)=>{if(!serve(req,res,req.url)){res.writeHead(404);res.end();}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const get=(url,encoding,method='GET')=>new Promise((resolve,reject)=>{
    const req=http.request({host:'127.0.0.1',port:server.address().port,path:url,method,headers:{'Accept-Encoding':encoding}},res=>{
      const chunks=[];res.on('data',c=>chunks.push(c));res.on('error',reject);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));
    });req.on('error',reject);req.end();
  });
  for(const [stage,expected,size] of [[3,'9a5e331dde147b6d9ee93afac7fdaaea0bfa7cf34221ae618fc0a378061dbf1b',7698056],[4,'18eb1a7b040162779947a1cc70866662815ad9b0ea0c1a5e87928a2579af5c07',21133644]]){
    const [url,info]=Object.entries(manifest.routes).find(([url])=>url.startsWith('/assets/tripo-stage'+stage+'.')&&url.endsWith('.glb'));
    assert.ok(info.gzipOnly);assert.equal(info.identityBytes,size);
    const compressed=await get(url,'gzip'),identity=await get(url,'identity'),head=await get(url,'gzip','HEAD');
    assert.equal(compressed.status,200);assert.equal(identity.status,200);assert.equal(head.status,200);
    assert.equal(compressed.headers['content-encoding'],'gzip');assert.equal(identity.headers['content-encoding'],undefined);
    assert.equal(compressed.headers.vary,'Accept-Encoding');assert.equal(identity.headers.vary,'Accept-Encoding');
    assert.equal(Number(compressed.headers['content-length']),compressed.body.length);
    assert.equal(Number(identity.headers['content-length']),size);
    assert.equal(head.headers['content-length'],compressed.headers['content-length']);assert.equal(head.body.length,0);
    assert.ok(compressed.body.length<size);
    const original=zlib.gunzipSync(compressed.body);assert.equal(crypto.createHash('sha256').update(original).digest('hex'),expected);
    assert.deepEqual(original,identity.body);
    console.log('Stage '+stage+' GLB: '+size+' -> '+compressed.body.length+' bytes; '+(100*(1-compressed.body.length/size)).toFixed(1)+'% reduction, exact SHA-256');
  }
});

test('GPU mesh upload avoids redundant typed array copies and preserves exact index values',()=>{
  const js=fs.readFileSync(path.resolve(__dirname,'../src-v34/assets/client-3.js'),'utf8');
  const start=js.indexOf('function makeMesh(verts,inds,mat){'),end=js.indexOf('\nfunction addMat',start);
  assert.ok(start>=0&&end>start);
  const uploads=[],gl={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,STATIC_DRAW:3,FLOAT:4,UNSIGNED_SHORT:5123,UNSIGNED_INT:5125,
    createVertexArray:()=>({}),createBuffer:()=>({}),bindVertexArray(){},bindBuffer(){},enableVertexAttribArray(){},vertexAttribPointer(){},bufferData(target,data){uploads.push({target,data});}};
  const make=require('node:vm').runInNewContext(js.slice(start,end)+'\nmakeMesh',{gl,Float32Array,Uint16Array,Uint32Array});
  const vertices=new Float32Array(8),small=new Uint32Array([0,1,65535]),large=new Uint32Array([0,1,65536]);
  assert.equal(make(vertices,small,7)[0].indexType,gl.UNSIGNED_SHORT);
  assert.strictEqual(uploads[0].data,vertices);assert.ok(uploads[1].data instanceof Uint16Array);assert.deepEqual([...uploads[1].data],[...small]);
  assert.equal(make(vertices,large,7)[0].indexType,gl.UNSIGNED_INT);
  assert.strictEqual(uploads[2].data,vertices);assert.strictEqual(uploads[3].data,large);
});
