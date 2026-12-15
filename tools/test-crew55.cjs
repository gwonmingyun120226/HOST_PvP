const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const source=fs.readFileSync('src-v34/assets/client-3.js','utf8');
const ctx={gpu:{},elapsed:1,norm:v=>v.map(x=>x/Math.hypot(...v)),cross:([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]};
vm.runInNewContext(source.slice(source.indexOf('const crewEye55='),source.indexOf('function drawable48(')),ctx);
assert(source.includes('creatureMotion.x == -55.'));
for(let i=0;i<4;i++){
 const buf=Buffer.concat([0,1,2,3].map(j=>fs.readFileSync('src-v34/crew55/'+i+'-'+j+'.part')));
 const raw=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);
 const {verts,idx,image}=ctx.decodeCrew55(raw);
 assert(verts.every(Number.isFinite)&&idx.length%3===0&&image[0]===255&&image[1]===216);
 assert.throws(()=>ctx.decodeCrew55(raw.slice(0,-1)));
 const {body,arms}=ctx.splitCrew57(verts,idx,i);
 assert(body.length>140000&&body.some(k=>verts[k*8+1]<.005)&&body.some(k=>verts[k*8+1]>1.17));
 assert(body.every(k=>verts[k*8+1]<1.36));
 assert.equal(arms.length,2);
 for(const arm of arms){
  assert(arm.idx.length>9000&&arm.idx.length<33000&&arm.verts.every(Number.isFinite));
  assert(arm.idx.every(k=>k<arm.verts.length/8));
  assert(arm.verts.every((v,j)=>j%8>=3||Math.abs(v)<.5));
 }
 console.log('first person',i,body.length/3,arms.map(a=>a.idx.length/3));
 const key='crewSuit55_'+i,b={slot:i,id:i+1},pose={heading:1,gait:1,move:1,x:2,y:6.5};
 assert.equal(ctx.crewActor55(b,pose).k,'crew0');
 ctx.gpu[key]=[{}];
 const o=ctx.crewActor55(b,pose);
 assert.equal(o.k,key);assert.equal(o.motion[0],-55);
 assert.equal(ctx.crewActor55({id:i+1},pose).k,key);
 const seat=ctx.crewActor55({...b,seat:{rot:.8,h:.48}},pose);
 const crown=verts.reduce((m,v,j)=>j%8===1?Math.max(m,v):m,0),eye=crown-.164;
 assert(Math.abs(eye*o.sc[1]-.82)<.0001 && crown*o.sc[1]<.92);
 assert(o.sc.every(v=>v===o.sc[1]));
 assert(Math.abs((eye+seat.pose[3]-seat.pose[1])*seat.sc[1]-.84)<.0001);
 assert.equal(ctx.crewActor55(b,{...pose,jumpZ:.2}).y,.2);
 assert.equal(seat.motion[2],0);
 if(process.env.DUMP_CREW55){
  for(const [type,data] of Object.entries({verts,idx,image}))fs.writeFileSync('/tmp/'+type+i,Buffer.from(data.buffer,data.byteOffset,data.byteLength));
 }
 console.log(key,verts.length/8,idx.length/3);
}
