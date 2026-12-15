const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const source=fs.readFileSync('src-v34/assets/client-3.js','utf8');
const ctx={gpu:{},elapsed:1};
vm.runInNewContext(source.slice(source.indexOf('const crewURLs55='),source.indexOf('function drawable48(')),ctx);
assert(source.includes('creatureMotion.x == -55.'));
for(let i=0;i<4;i++){
 const buf=Buffer.concat([0,1,2,3].map(j=>fs.readFileSync('src-v34/crew55/'+i+'-'+j+'.part')));
 const raw=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);
 const {verts,idx,image}=ctx.decodeCrew55(raw);
 assert(verts.every(Number.isFinite)&&idx.length%3===0&&image[0]===255&&image[1]===216);
 assert.throws(()=>ctx.decodeCrew55(raw.slice(0,-1)));
 const key='crewSuit55_'+i,b={slot:i,id:i+1},pose={heading:1,gait:1,move:1,x:2,y:6.5};
 assert.equal(ctx.crewActor55(b,pose).k,'crew0');
 ctx.gpu[key]=[{}];
 const o=ctx.crewActor55(b,pose);
 assert.equal(o.k,key);assert.equal(o.motion[0],-55);
 assert.equal(ctx.crewActor55({id:i+1},pose).k,key);
 const seat=ctx.crewActor55({...b,seat:{rot:.8,h:.48}},pose);
 assert.equal(seat.pose[3],.48);assert.equal(seat.motion[2],0);
 if(process.env.DUMP_CREW55){
  for(const [type,data] of Object.entries({verts,idx,image}))fs.writeFileSync('/tmp/'+type+i,Buffer.from(data.buffer,data.byteOffset,data.byteLength));
 }
 console.log(key,verts.length/8,idx.length/3);
}
