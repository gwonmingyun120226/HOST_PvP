'use strict';
// Original animated leaf bodies remain in place. External front geometry is clipped once,
// then mapped onto the original leaf bounds so every slot keeps its existing animation.
const LAB_FACADES_V34={filing:'labFilingV34',medcab:'labMedcabV34',freezer:'labFreezerV34'};
const LAB_FACADE_KEYS_V34=new Set();
function labFrontMeshV34(source,bounds,slice=[0,1,0,1]){
 const groups={};for(const g of source.parts){const v=g.v,ix=g.ix;const out={v:[],ix:[]};
  for(let j=0;j<ix.length;j+=3){let p=Array.from(ix.slice(j,j+3),i=>Array.from(v.slice(i*8,i*8+8)));
   // Source accessory vertices are normalized to [-.5,.5].
   p=storagePartitionV34(p,[[2,.30,1],[0,slice[0]-.5,1],[0,slice[1]-.5,-1],[1,slice[2]-.5,1],[1,slice[3]-.5,-1]]).inside;
   for(let k=1;k<p.length-1;k++){const q=[p[0],p[k],p[k+1]],idx=out.v.length/8;for(const a of q){const u=[(a[0]+.5-slice[0])/(slice[1]-slice[0]),(a[1]+.5-slice[2])/(slice[3]-slice[2]),(a[2]-.30)/.20],sz=bounds.max.map((x,i)=>Math.max(.001,x-bounds.min[i]));const n=[a[3]*(slice[1]-slice[0])/sz[0],a[4]*(slice[3]-slice[2])/sz[1],a[5]*.20/sz[2]],len=Math.hypot(...n)||1;out.v.push(...u.map((x,i)=>bounds.min[i]+x*sz[i]),...n.map(x=>x/len),a[6],a[7]);}out.ix.push(idx,idx+1,idx+2);}
  }if(out.ix.length)groups[g.mat]=out;
 }return groups;
}
function initLabFacadesV34(){
 for(const [kind,src] of Object.entries(LAB_FACADES_V34)){const source=LAB_IMPORTED_V34[src];if(!source)continue;
  const keys=STORAGE_GPU_KEYS_V34[kind]||[],updates=[];
  for(const key of keys){const bounds=STORAGE_BOUNDS_V34[key];if(!bounds)continue;const i=Number(key.slice(key.lastIndexOf('_')+1));let slice=kind==='filing'?[0,1,i/3,(i+1)/3]:kind==='medcab'?[i%2/2,(i%2+1)/2,0,1]:[0,1,0,1];
   const groups=labFrontMeshV34(source,bounds,slice),parts=Object.entries(groups).flatMap(([mat,g])=>makeMesh(g.v,g.ix,Number(mat)));if(parts.length)updates.push([key,parts]);
  }
  if(updates.length===keys.length&&keys.length){for(const [key,parts] of updates)gpu[key]=parts;LAB_FACADE_KEYS_V34.add(kind);}
 }
 const source=LAB_IMPORTED_V34.labDrawerV34;
 if(source){const groups=labFrontMeshV34(source,{min:[-.5,-.5,-.5],max:[.5,.5,.5]},[0,1,.34,.50]);const mesh=Object.entries(groups).flatMap(([mat,g])=>makeMesh(g.v,g.ix,Number(mat)));if(mesh.length){for(const key of Object.keys(gpu))if(/^drawer30_.*_face$/.test(key))gpu[key]=mesh;LAB_FACADE_KEYS_V34.add('objective-drawer');}}
 // Free temporary CPU arrays after one-time conversion. GPU objects and source stats remain.
 for(const model of Object.values(LAB_IMPORTED_V34))delete model.parts;
}
function detailMeshV34(o){
 const k=o.k;if(!LAB_HIGH_V34.has(k)||!p||!rings[p.f])return gpu[k]||[];
 const dx=delta(o.x,p.x,rings[p.f].size),dy=o.z-(p.y-6.5),d2=dx*dx+dy*dy;
 // Keep full imported triangles in the interaction range, use old silhouette at a distance.
 const range=quality===0?8:quality===1?12:18;return gpu[d2<range*range?'labHigh_'+k:k]||gpu[k]||[];
}
