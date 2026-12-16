const assert=require('node:assert/strict'),s=require('../.host-v34/server.js');
async function run(){
 const r=s.create('pvp'),crew=Array.from({length:4},(_,i)=>s.join(r,'survivor','p'+i)),h=s.join(r,'hunter','hunter');
 const [a,b,c,d]=crew;
 await new Promise(resolve=>s.server.listen(0,'127.0.0.1',resolve));
 const poll=async(p,v={})=>{
  const result=await fetch('http://127.0.0.1:'+s.server.address().port+'/api/poll',{method:'POST',body:JSON.stringify({code:r.code,id:p.id,...v})});
  if(!result.ok)throw Error(await result.text());return result.json();
 };
 Object.assign(c,{f:2});Object.assign(d,{x:32});
 const voice60={data:Buffer.alloc(640,128).toString('base64'),radio:false};
 await poll(a,{ping60:2,voice60});
 const t=(await poll(b)).team60;
 assert(t.marks[0].danger&&t.audio.length===1&&t.audio[0].gain<1);
 assert.equal((await poll(c)).team60.audio.length,0);
 assert.equal((await poll(d)).team60.audio.length,0);
 assert.deepEqual((await poll(h)).team60,{});
 await poll(h,{ping60:1,voice60});assert.equal((await poll(b)).team60.audio.length,0);
 a.voiceAt60=0;await poll(a,{voice60:{...voice60,radio:true}});
 assert.equal((await poll(c)).team60.audio[0].radio,true);
 assert.deepEqual((await poll(h)).team60,{});
 const door=r.w.rings[0].rooms.find(t=>t.kind==='storage');
 for(const p of [a,b])Object.assign(p,{x:door.doorX+.5,y:5.5});
 const tick=n=>{while(n--)s.tick(r,.05)};
 const keys={work60:true};
 await poll(a,{keys});tick(35);assert(!door.open);
 await poll(b,{keys});tick(20);assert(!door.open);b.x=45;tick(2);b.x=55.5;tick(18);assert(!door.open);
 tick(16);assert(door.open&&door.released60&&r.w.rings[0].grid[4][55]===0);
 for(const p of [a,b])Object.assign(p,{f:2,x:10.5,y:3.5});
 r.blackoutUntil=r.elapsed+8;tick(85);
 assert(r.power60>r.elapsed+115&&r.blackoutUntil===0);
 r.start-=7;s.tick(r,.05);assert.equal(s.snapshot(r,a).team60.marks.length,0);
 console.log('PASS V60 private proximity/radio, danger expiry, door interruption, generator');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>s.server.close());
