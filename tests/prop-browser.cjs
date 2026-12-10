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
   reset('free');running=true;
   function visit(kind){for(let f=0;f<scene.length;f++){const o=scene[f].find(q=>q.k===kind);if(!o)continue;const dx=Math.sin(o.rot),dy=Math.cos(o.rot);for(const d of [.85,1.1,1.45,1.8]){const x=o.x+dx*d,y=o.z+6.5+dy*d;if(solid(f,x,y))continue;p.f=f;p.x=x;p.y=y;p.a=Math.atan2(o.z+6.5-y,o.x-x);pitch=-.08;return o;}}throw Error('No accessible '+kind);}
   const f=visit('filing');interactPropV33({ref:f});f.visualStartV34=performance.now()-360;
   let props=propVisualObjectsV34([f],performance.now()/1000);
   const docs=props.filter(o=>o.k==='propPaperV34').length;
   const tray=props.some(o=>o.k==='propTrayV34');
   const panel=document.getElementById('propDocumentV34');
   const documentVisible=panel?.style.display==='block';
   render3D();
   const transformer=visit('transformer');interactPropV33({ref:transformer});transformer.visualStartV34=performance.now()-90;
   props=propVisualObjectsV34([transformer],performance.now()/1000);
   const sparks=props.filter(o=>o.k==='propSparkV34'||o.k==='propBlueV34').length;
   render3D();
   const meshParts=Object.fromEntries(['propPaperV34','propCupV34','propTrayV34','propSparkV34','pickupKeyV34'].map(k=>[k,gpu[k]?.length||0]));
   return {docs,tray,documentVisible,sparks,meshParts,glError:gl.getError()};
  });
  console.log('WEBGL PROP SMOKE',JSON.stringify(results));
  assert.ok(results.docs>=2&&results.tray&&results.documentVisible);assert.ok(results.sparks>0);assert.ok(Object.values(results.meshParts).every(n=>n>=1));assert.equal(results.glError,0);assert.deepEqual(errors,[]);
  console.log('Browser smoke passed');
  // A screenshot is diagnostic only; software WebGL may be too slow to capture it.
  await page.evaluate(()=>{started=false;running=false;});
  try{fs.mkdirSync('browser-check',{recursive:true});await page.screenshot({path:'browser-check/prop-detail.png',timeout:10000});}catch(e){console.warn('Optional screenshot unavailable:',e.message);}
 }finally{if(browser)await browser.close();child.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
