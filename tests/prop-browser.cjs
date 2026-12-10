'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs');
(async()=>{
 const port=18765,url='http://127.0.0.1:'+port,child=spawn(process.execPath,['.host-v34/server.js'],{env:{...process.env,PORT:String(port)},stdio:'inherit'});let browser;
 try{
  for(let i=0;i<80;i++){try{if((await fetch(url+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log('Browser:',m.text().slice(0,500));});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>!document.getElementById('free').disabled,{timeout:120000});
  const results=await page.evaluate(()=>{
   reset('free');running=true;console.log('LAB_RUNTIME',Object.keys(LAB_IMPORTED_V34),[...LAB_FACADE_KEYS_V34]);if(Object.keys(LAB_IMPORTED_V34).length<7)throw Error('Lab asset pack not loaded');
   function visit(kind){for(let f=0;f<scene.length;f++){const o=scene[f].find(q=>q.k===kind);if(!o)continue;const dx=Math.sin(o.rot),dy=Math.cos(o.rot);for(const d of [.85,1.1,1.45,1.8]){const x=o.x+dx*d,y=o.z+6.5+dy*d;if(solid(f,x,y))continue;p.f=f;p.x=x;p.y=y;p.a=Math.atan2(o.z+6.5-y,o.x-x);pitch=-.08;return o;}}throw Error('No accessible '+kind);}
   const f=visit('filing');interactPropV33({ref:f});f.visualStartV34=performance.now()-650;f.partStatesV34[f.activePartV34].at=performance.now()-650;
   let props=expandStoragePropsV34([f],performance.now()/1000);
   const docs=props.filter(o=>o.k==='propPaperV34').length;
   const first=f.activePartV34;togglePartV34(f,(first+1)%3,performance.now()-600);props=expandStoragePropsV34([f],performance.now()/1000);const multi=props.filter(o=>o.k==='propTrayV34').length===2;const tray=props.some(o=>o.k==='propTrayV34')&&props.some(o=>o.k.startsWith('storage34_filing_')&&o.k!=='storage34_filing_body'&&(o.x!==f.x||o.z!==f.z));
   const panel=document.getElementById('propDocumentV34');
   const documentVisible=panel?.style.display==='block';
   render3D();
   const transformer=visit('transformer');interactPropV33({ref:transformer});transformer.visualStartV34=performance.now()-90;
   props=propVisualObjectsV34([transformer],performance.now()/1000);
   const sparks=props.filter(o=>o.k==='propSparkV34'||o.k==='propBlueV34').length;
   render3D();
   const box=visit('cratestack');interactPropV33({ref:box});box.visualStartV34=performance.now()-650;box.partStatesV34[0].at=performance.now()-650;const open=expandStoragePropsV34([box],performance.now()/1000);const storage={body:open.some(o=>o.k==='storage34_cratestack_body'),lid:open.some(o=>o.k==='storage34_cratestack_0'&&o.rxV34<0),contents:open.some(o=>o.k==='inspectPackingV34'),record:recordV34(box.k,p.f,box.x,box.z,box.recordIndexV34).join('')!==recordV34(f.k,0,f.x,f.z,f.recordIndexV34).join('')};const locker=visit('lockerrow');interactPropV33({ref:locker});locker.visualStartV34=performance.now()-650;locker.partStatesV34[locker.activePartV34].at=performance.now()-650;const leaves=expandStoragePropsV34([locker],performance.now()/1000);storage.locker=leaves.some(o=>o.k.startsWith('storage34_lockerrow_')&&Math.abs(o.rot-locker.rot)>1);storage.originalMaterials=['crate','cratestack','filing','lockerrow','medcab','freezer'].every(k=>gpu['storage34_'+k+'_body']?.length&&gpu['storage34_'+k+'_0']?.length);render3D();const meshParts=Object.fromEntries(['propPaperV34','propCupV34','propTrayV34','propSparkV34','pickupKeyV34'].map(k=>[k,gpu[k]?.length||0]));
   const freezer=visit('freezer');interactPropV33({ref:freezer,slot:0});freezer.partStatesV34[0].at=performance.now()-650;const fp=propVisualObjectsV34([freezer],performance.now()/1000).find(o=>o.k==='propSwitchV34');const leaf=expandStoragePropsV34([freezer],performance.now()/1000).find(o=>o.k==='storage34_freezer_0');storage.freezerControls=!!fp&&!!leaf&&Math.abs(fp.rot-leaf.rot)<.001;const cryo=visit('cryotube');const specimen=propVisualObjectsV34([cryo],performance.now()/1000).find(o=>o.k==='specimenV35');storage.specimen=!!specimen&&gpu.specimenV35?.length>0;const rack=visit('serverrack');const rv=propVisualObjectsV34([rack],performance.now()/1000);storage.rack=rv.some(o=>o.k===rack.rackPanelV34)&&rv.some(o=>o.k.startsWith('rackTraceV35_'));render3D();const gen=visit('generator');interactPropV33({ref:gen});gen.visualStartV34=performance.now()-800;const current=propVisualObjectsV34([gen],performance.now()/1000).some(o=>o.k==='equipmentArcV34');render3D();return {docs,tray,documentVisible,sparks,storage,multi,current,meshParts,asyncPick:!!focusReadBufferV34,glError:gl.getError()};
  });
  console.log('WEBGL PROP SMOKE',JSON.stringify(results));
  assert.ok(results.docs>=2&&results.tray&&results.documentVisible);assert.ok(results.sparks>0);assert.ok(Object.values(results.meshParts).every(n=>n>=1));assert.ok(Object.values(results.storage).every(Boolean));assert.ok(results.asyncPick&&results.multi&&results.current);assert.equal(results.glError,0);assert.deepEqual(errors,[]);
  const stats=await page.evaluate(async()=>{quality=2;const intervals=[];let prev=performance.now();for(let j=0;j<3;j++)await new Promise(resolve=>requestAnimationFrame(now=>{intervals.push(now-prev);prev=now;resolve();}));return {samples:intervals.length,medianMs:intervals.sort((a,b)=>a-b)[Math.floor(intervals.length/2)],draws:perfV28.draws,glError:gl.getError()};});console.log('FRAME SAMPLE (software GPU, not real hardware FPS)',JSON.stringify(stats));assert.equal(stats.glError,0);console.log('Browser smoke passed');
  // A screenshot is diagnostic only; software WebGL may be too slow to capture it.
  await page.evaluate(()=>{started=false;running=false;});
  try{fs.mkdirSync('browser-check',{recursive:true});await page.screenshot({path:'browser-check/prop-detail.png',timeout:10000});}catch(e){console.warn('Optional screenshot unavailable:',e.message);}
 }finally{if(browser)await browser.close();child.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
