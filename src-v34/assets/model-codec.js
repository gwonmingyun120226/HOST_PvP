'use strict';
// V38.9 reversible byte-plane packing. Original Float32/Uint32 bits are preserved.
const MODEL_BLOCK_V389=65536;
function modelShuffleBlockV389(src,dst,reverse=false){
  const words=Math.floor(src.length/4),end=words*4;
  for(let lane=0;lane<4;lane++){
    for(let i=0;i<words;i++){
      if(reverse)dst[i*4+lane]=src[lane*words+i];
      else dst[lane*words+i]=src[i*4+lane];
    }
  }
  dst.set(src.subarray(end),end);
}
function restoreModelArchiveV389(buf){
  if(buf.byteLength<4)throw Error('Invalid model archive');
  const view=new DataView(buf),word=view.getUint32(0,true);
  if(!(word>>>31))return buf;
  const h=word&0x7fffffff,start=4+h;
  if(h<2||start>buf.byteLength)throw Error('Invalid packed model archive header');
  const bytes=new Uint8Array(buf),scratch=new Uint8Array(MODEL_BLOCK_V389);
  for(let off=start;off<bytes.length;off+=MODEL_BLOCK_V389){
    const block=bytes.subarray(off,Math.min(bytes.length,off+MODEL_BLOCK_V389));
    scratch.set(block);modelShuffleBlockV389(scratch.subarray(0,block.length),block,true);
  }
  view.setUint32(0,h,true);
  return buf;
}
if(typeof module!=='undefined'&&module.exports)module.exports={MODEL_BLOCK_V389,modelShuffleBlockV389,restoreModelArchiveV389};
