'use strict';
// Optional, separately cached CC0 pack; the original archive remains the fallback.
const LAB_HIGH_V34=new Set(),LAB_IMPORTED_V34={};
async function initExternalModelsV34(nodeId='external-models',prefetched=null){
 const node=document.getElementById(nodeId);if(!node)return;try{
 let raw=prefetched?await prefetched:null;if(!raw){const res=await fetch(node.dataset.src);if(!res.ok)return;raw=await res.arrayBuffer();}
 const buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(buf).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),start=4+n;
 const images=[];for(const src of meta.images){let im=new Image();im.src=src;await im.decode();let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(typeof setAnisoV362==='function')setAnisoV362(gl.TEXTURE_2D,8);gl.generateMipmap(gl.TEXTURE_2D);images.push(textures.push(tex)-1);perfV28.textureBytes+=Math.ceil(im.width*im.height*16/3);}
 for(const [key,model] of Object.entries(meta.models)){
  const lab=nodeId==='lab-models',B=asset.models[key]||{min:[-.5,-.5,-.5],max:[.5,.5,.5]},parts=[],sourceParts=[];
  for(const g of model.parts){const v=new Float32Array(buf.slice(start+g.v[0],start+g.v[0]+g.v[1])),ix=new Uint32Array(buf.slice(start+g.i[0],start+g.i[0]+g.i[1])),scale=B.max.map((x,j)=>Math.max(.0001,x-B.min[j]));
   for(let j=0;j<v.length;j+=8){for(let k=0;k<3;k++){v[j+k]=B.min[k]+v[j+k]*scale[k];v[j+3+k]/=scale[k];}const l=Math.hypot(v[j+3],v[j+4],v[j+5])||1;for(let k=3;k<6;k++)v[j+k]/=l;}
   const mat=addMat('external34_'+key,g.color,g.tex<0?-1:images[g.tex]);asset.mats[mat].rough=g.rough;asset.mats[mat].metal=g.metal;parts.push(...makeMesh(v,ix,mat));if(lab)sourceParts.push({mat,v,ix});
  }if(parts.length){if(lab&&asset.models[key]&&gpu[key]){gpu['labHigh_'+key]=parts;LAB_HIGH_V34.add(key);}else gpu[key]=parts;if(!asset.models[key])asset.models[key]=B;if(lab)LAB_IMPORTED_V34[key]={source:model.source,triangles:model.triangles,parts:sourceParts};}
 }
 if(nodeId==='lab-models'){initLabFacadesV34();console.log('LAB IMPORTS',JSON.stringify(Object.fromEntries(Object.entries(LAB_IMPORTED_V34).map(([k,v])=>[k,v.triangles]))),JSON.stringify(meta.failures||{}));}else console.log('CC0 furniture loaded',Object.keys(meta.models));
 }catch(err){console.warn('Optional furniture pack unavailable',err.message);}
}
