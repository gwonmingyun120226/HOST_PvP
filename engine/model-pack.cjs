'use strict';
// Streaming build-only repacker; never changes editable source assets.
const fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto');
const {Transform,Writable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const {MODEL_BLOCK_V389,modelShuffleBlockV389,restoreModelArchiveV389}=require('../src-v34/assets/model-codec.js');
function transformArchive(reverse=false){
  const header=Buffer.alloc(4),pending=Buffer.alloc(MODEL_BLOCK_V389);
  let head=0,meta=0,used=0,parsed=false;
  function emitBlock(stream){
    const out=Buffer.allocUnsafe(used);
    modelShuffleBlockV389(pending.subarray(0,used),out,reverse);
    stream.push(out);used=0;
  }
  return new Transform({
    transform(chunk,enc,done){
      try{
        let pos=0;
        if(!parsed){
          const n=Math.min(4-head,chunk.length);
          chunk.copy(header,head,0,n);head+=n;pos+=n;
          if(head<4)return done();
          const word=header.readUInt32LE(0),marked=!!(word>>>31);
          meta=word&0x7fffffff;
          if(marked!==reverse||meta<2||meta>128*1024*1024)throw Error('Unexpected model archive header');
          const out=Buffer.alloc(4);out.writeUInt32LE(reverse?meta:(meta|0x80000000)>>>0);this.push(out);parsed=true;
        }
        if(meta){
          const n=Math.min(meta,chunk.length-pos);
          if(n)this.push(chunk.subarray(pos,pos+n));meta-=n;pos+=n;
        }
        while(pos<chunk.length){
          const n=Math.min(pending.length-used,chunk.length-pos);
          chunk.copy(pending,used,pos,pos+n);pos+=n;used+=n;
          if(used===pending.length)emitBlock(this);
        }
        done();
      }catch(e){done(e);}
    },
    flush(done){
      try{if(!parsed||meta)throw Error('Truncated model archive');if(used)emitBlock(this);done();}catch(e){done(e);}
    }
  });
}
async function packModel(input,output){
  const before=fs.statSync(input).size,original=crypto.createHash('sha256'),restored=crypto.createHash('sha256');
  let rawBytes=0;
  const tap=new Transform({transform(b,e,cb){original.update(b);rawBytes+=b.length;cb(null,b);}});
  try{
    await pipeline(fs.createReadStream(input),zlib.createGunzip(),tap,transformArchive(),zlib.createGzip({level:9}),fs.createWriteStream(output));
    const candidate=fs.statSync(output).size;
    if(candidate>=before){fs.rmSync(output,{force:true});return {before,after:before,candidate,rawBytes,applied:false};}
    await pipeline(fs.createReadStream(output),zlib.createGunzip(),transformArchive(true),new Writable({write(b,e,cb){restored.update(b);cb();}}));
    if(original.digest('hex')!==restored.digest('hex'))throw Error('Packed archive SHA-256 verification failed');
    // Verify the exact browser codec on boundary and tail cases before accepting the candidate.
    const test=Buffer.alloc(4+3+MODEL_BLOCK_V389+7);test.writeUInt32LE(3,0);test.set(Buffer.from('[0]'),4);
    for(let i=7;i<test.length;i++)test[i]=(i*71+i%13)&255;
    const marked=Buffer.from(test);marked.writeUInt32LE(0x80000003,0);
    for(let off=7;off<test.length;off+=MODEL_BLOCK_V389){
      modelShuffleBlockV389(test.subarray(off,off+MODEL_BLOCK_V389),marked.subarray(off,off+MODEL_BLOCK_V389));
    }
    const restoredTest=Buffer.from(restoreModelArchiveV389(marked.buffer.slice(marked.byteOffset,marked.byteOffset+marked.length)));
    if(!restoredTest.equals(test))throw Error('Browser codec verification failed');
    return {before,after:candidate,rawBytes,applied:true,verified:'sha256'};
  }catch(e){fs.rmSync(output,{force:true});throw e;}
}
if(require.main===module)packModel(process.argv[2],process.argv[3]).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={packModel,transformArchive};
