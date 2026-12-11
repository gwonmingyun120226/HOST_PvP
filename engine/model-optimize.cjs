'use strict';
// V39: build-only texture and floating-point precision optimization.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const {Readable}=require('node:stream'),{pipeline}=require('node:stream/promises');
const {packModel}=require('./model-pack.cjs');
async function optimize(input,output){
  const sharp=require('sharp');sharp.cache(false);sharp.concurrency(1);
  const raw=output+'.raw',intermediate=output+'.gz',packed=output+'.packed';
  const stats={before:fs.statSync(input).size,textureBefore:0,textureAfter:0,converted:0,resized:0,atlasPixelsPreserved:true,vertices:0,changedFloats:0,maxPositionError:0,maxNormalUVError:0};
  try{
    await pipeline(fs.createReadStream(input),zlib.createGunzip(),fs.createWriteStream(raw));
    const fd=fs.openSync(raw,'r+');let meta,start;
    try{
      const head=Buffer.alloc(4);if(fs.readSync(fd,head,0,4,0)!==4)throw Error('Archive header');
      const n=head.readUInt32LE(0);start=4+n;
      const rawLength=fs.statSync(raw).size;
      if(n<2||start>rawLength||n>128*1024*1024)throw Error('Invalid metadata');
      const header=Buffer.alloc(n);if(fs.readSync(fd,header,0,n,4)!==n)throw Error('Metadata truncated');
      meta=JSON.parse(header.toString('utf8'));if(!Array.isArray(meta.images)||!meta.models||!Array.isArray(meta.mats))throw Error('Invalid metadata structure');
      const dataMaps=new Set(meta.mats.flatMap(m=>[m.normal,m.orm,m.roughnessMap,m.metallicMap,m.occlusionMap]).filter(Number.isInteger));
      const atlas=meta.materialV25?.atlasIndex;if(Number.isInteger(atlas))dataMaps.add(atlas);
      for(let i=0;i<meta.images.length;i++){
        const s=meta.images[i],match=typeof s==='string'&&s.match(/^data:image\/([\w.+-]+);base64,([\s\S]+)$/i);
        if(!match)continue;
        const b=Buffer.from(match[2],'base64');stats.textureBefore+=b.length;let selected=b;
        if(b.length>=8192){
          try{
            const md=await sharp(b).metadata();if(!md.width||!md.height||md.pages>1)throw Error('Unsupported texture');
            const cap=i===atlas?4096:2048;
            const resize=i!==atlas&&Math.max(md.width,md.height)>cap;
            let img=sharp(b);
            if(resize)img=img.resize({width:cap,height:cap,fit:'inside',withoutEnlargement:true});
            let candidate;
            if(dataMaps.has(i)){
              // Packed atlas and normal maps must not undergo YUV chroma subsampling.
              candidate=await img.webp({lossless:true,effort:4}).toBuffer();
            }else candidate=await img.webp({quality:86,alphaQuality:100,effort:4,smartSubsample:true}).toBuffer();
            const check=await sharp(candidate).metadata();
            if(!check.width||!check.height||!!md.hasAlpha!==!!check.hasAlpha||(i===atlas&&(check.width!==md.width||check.height!==md.height)))throw Error('Texture shape/alpha mismatch');
            if(candidate.length<b.length){
              selected=candidate;meta.images[i]='data:image/webp;base64,'+candidate.toString('base64');stats.converted++;
              if(check.width!==md.width||check.height!==md.height)stats.resized++;
            }
          }catch(e){console.error('Texture '+i+' unchanged: '+e.message);}
        }
        stats.textureAfter+=selected.length;
      }
      const ranges=new Map(),indexRanges=new Map();
      for(const [name,m] of Object.entries(meta.models)){
        if(!Array.isArray(m.parts))throw Error('Invalid model '+name);
        for(const [mat,v,ix,count] of m.parts){
          if(!Array.isArray(v)||!Array.isArray(ix)||!Number.isInteger(count)||count*4!==ix[1]||v[1]%32)throw Error('Invalid mesh '+name);
          for(const [off,len] of [v,ix])if(!Number.isSafeInteger(off)||!Number.isSafeInteger(len)||off<0||len<0||start+off+len>rawLength)throw Error('Mesh bounds '+name);
          ranges.set(v.join(':'),v);indexRanges.set(ix.join(':'),ix);
        }
      }
      const all=[...ranges.values()].map(v=>[...v,'v']).concat([...indexRanges.values()].map(v=>[...v,'i'])).filter(a=>a[1]).sort((a,b)=>a[0]-b[0]);
      for(let i=1;i<all.length;i++)if(all[i][0]<all[i-1][0]+all[i-1][1])throw Error('Overlapping archive ranges; refusing geometry changes');
      // Round only the lowest 10 IEEE754 mantissa bits (roughly 0.0061% relative).
      // Preserve all indices, material references, counts, bounds and the 32-byte vertex layout.
      const indexHash=crypto.createHash('sha256');
      for(const [off,len] of indexRanges.values()){
        const b=Buffer.allocUnsafe(len);if(fs.readSync(fd,b,0,len,start+off)!==len)throw Error('Index truncated');indexHash.update(b);
      }
      const beforeIndex=indexHash.digest('hex');
      for(const [off,len] of ranges.values()){
        const b=Buffer.allocUnsafe(len);if(fs.readSync(fd,b,0,len,start+off)!==len)throw Error('Vertex truncated');
        stats.vertices+=len/32;
        for(let j=0;j<len;j+=4){
          const bits=b.readUInt32LE(j),exp=(bits>>>23)&255;
          if(exp===255)throw Error('Nonfinite vertex');
          if(exp===0)continue;
          const next=((bits+512)&0xfffffc00)>>>0;if(next===bits||(next>>>23&255)===255)continue;
          const old=b.readFloatLE(j);b.writeUInt32LE(next,j);const delta=Math.abs(b.readFloatLE(j)-old);
          const pos=j%32<12;
          const limit=pos?0.00025:0.000125;
          if(delta>limit){b.writeUInt32LE(bits,j);continue;}
          if(pos)stats.maxPositionError=Math.max(stats.maxPositionError,delta);
          else stats.maxNormalUVError=Math.max(stats.maxNormalUVError,delta);
          stats.changedFloats++;
        }
        if(fs.writeSync(fd,b,0,len,start+off)!==len)throw Error('Vertex write truncated');
      }
      const afterHash=crypto.createHash('sha256');
      for(const [off,len] of indexRanges.values()){
        const b=Buffer.allocUnsafe(len);if(fs.readSync(fd,b,0,len,start+off)!==len)throw Error('Index truncated');afterHash.update(b);
      }
      if(afterHash.digest('hex')!==beforeIndex)throw Error('Index verification failed');
      stats.indicesVerified=true;stats.geometryBytes=rawLength-start;
    }finally{fs.closeSync(fd);}
    const encoded=Buffer.from(JSON.stringify(meta)),head=Buffer.alloc(4);head.writeUInt32LE(encoded.length);
    async function* archive(){yield head;yield encoded;yield* fs.createReadStream(raw,{start});}
    await pipeline(Readable.from(archive()),zlib.createGzip({level:9}),fs.createWriteStream(intermediate));
    const result=await packModel(intermediate,packed);
    const best=result.applied?packed:intermediate;
    stats.after=fs.statSync(best).size;stats.packed=result.applied;stats.verified=result.verified||'gzip';
    if(stats.after>=stats.before){stats.applied=false;stats.after=stats.before;return stats;}
    fs.renameSync(best,output);stats.applied=true;return stats;
  }finally{for(const p of [raw,intermediate,packed])fs.rmSync(p,{force:true});}
}
if(require.main===module)optimize(process.argv[2],process.argv[3]).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={optimize};
