'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto');
const build=path.resolve(__dirname,'../.host-v35');
test('real build separates and fingerprints assets',()=>{
  const pub=path.join(build,'public'),manifest=JSON.parse(fs.readFileSync(path.join(pub,'manifest.json'),'utf8'));
  const html=fs.readFileSync(path.join(pub,'index.html'),'utf8');
  const assets=Object.entries(manifest.routes).filter(([u])=>u.startsWith('/assets/'));
  assert.ok(assets.length>=3);
  assert.ok(Buffer.byteLength(html)<1000000,'HTML should no longer contain the model archive');
  for(const [url,info] of assets){
    const b=fs.readFileSync(path.join(pub,info.file));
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
  assert.equal(health.version,34);assert.equal(health.optimizationVersion,35);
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
