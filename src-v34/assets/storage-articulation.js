'use strict';
// Articulate original archive triangles. No replacement exterior model or new texture download.
const STORAGE_ART_V34={
 crate:{type:'lid',cut:1.22,hinge:[0,1.22,-.65],cavity:[0,.65,0,1.22,1.12,1.22]},
 cratestack:{type:'lid',cut:.67,minX:.025,hinge:[.38,.67,-.30],cavity:[.38,.34,0,.64,.60,.54]},
 desk:{type:'desk',centers:[.22,.44,.66],front:.37,depth:.66,width:.40},
 filing:{type:'drawer',centers:[.25,.65,1.05],front:.27,depth:.48,width:.82},
 lockerrow:{type:'door',centers:Array.from({length:8},(_,i)=>-2.1875+i*.625),front:.29,width:.58,ys:[.08,1.92]},
 medcab:{type:'med',front:.275,width:.67},
 freezer:{type:'freezer',front:.41,width:1.06}
};
const STORAGE_ART_NAMES_V34=Object.keys(STORAGE_ART_V34),STORAGE_GPU_KEYS_V34={},STORAGE_BOUNDS_V34={};
function storageComponentsV34(v,ix){
 const n=v.length/8,parent=Array.from({length:n},(_,i)=>i),root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},join=(a,b)=>{a=root(a);b=root(b);if(a!==b)parent[a]=b;},positions=new Map();
 for(let j=0;j<n;j++){let k=[0,1,2].map(i=>Math.round(v[j*8+i]*1e5)).join(',');if(positions.has(k))join(j,positions.get(k));else positions.set(k,j);}
 for(let j=0;j<ix.length;j+=3){join(ix[j],ix[j+1]);join(ix[j],ix[j+2]);}
 const groups=new Map();for(let j=0;j<ix.length;j+=3){let k=root(ix[j]),g=groups.get(k);if(!g){g={tri:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};groups.set(k,g);}g.tri.push(j);for(let t=0;t<3;t++)for(let a=0;a<3;a++){let p=v[ix[j+t]*8+a];g.min[a]=Math.min(g.min[a],p);g.max[a]=Math.max(g.max[a],p);}}
 return [...groups.values()];
}
function storageClipV34(poly,axis,bound,sign){
 const out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],A=(a[axis]-bound)*sign,B=(b[axis]-bound)*sign;if(A>=0)out.push(a);if((A<0&&B>0)||(A>0&&B<0)){let t=A/(A-B),p=a.map((x,j)=>x+(b[j]-x)*t);p[axis]=bound;let n=Math.hypot(p[3],p[4],p[5])||1;for(let j=3;j<6;j++)p[j]/=n;out.push(p);}}return out;
}
// Split a triangle by a convex region, preserving source UVs, material, and normals.
function storagePartitionV34(poly,planes){
 let inside=poly,out=[];for(const [axis,bound,sign] of planes){if(inside.length<3)break;if(inside.every(v=>Math.abs(v[axis]-bound)<1e-8))continue;const outside=storageClipV34(inside,axis,bound,-sign);if(outside.length>=3)out.push(outside);inside=storageClipV34(inside,axis,bound,sign);}
 return {inside:inside.length>=3?inside:[],outside:out};
}
function storagePartIndexV34(name,g,mat){
 const cx=(g.min[0]+g.max[0])/2,cy=(g.min[1]+g.max[1])/2;
 if(name==='desk'&&g.min[2]>=.365&&g.max[0]<-.35&&g.max[1]<.76&&mat!=='k_glow')return Math.max(0,Math.min(2,Math.round((cy-.22)/.22)));
 if(name==='filing'&&g.min[2]>=.264&&g.max[1]<1.28&&mat!=='k_frame')return Math.max(0,Math.min(2,Math.round((cy-.25)/.4)));
 if(name==='lockerrow'&&g.min[2]>=.285&&mat!=='k_frame')return Math.max(0,Math.min(7,Math.floor((cx+2.5)/.625)));
 if(name==='medcab'&&g.min[2]>=.269&&g.max[0]-g.min[0]<.85)return (cy>.855?2:0)+(cx>=0?1:0);
 if(name==='freezer'&&g.min[2]>=.408&&g.min[1]>.18&&mat!=='k_grate'&&!(mat==='k_black'&&g.max[1]<.3))return 0;
 return -1;
}
function storageApertureV34(name){
 if(name==='desk')return [[2,.325,1],[0,-.795,1],[0,-.405,-1],[1,.08,1],[1,.715,-1]];
 if(name==='filing')return [[2,.225,1],[0,-.415,1],[0,.415,-1],[1,.075,1],[1,1.225,-1]];
 if(name==='lockerrow')return [[2,.25,1],[0,-2.475,1],[0,2.475,-1],[1,.08,1],[1,1.92,-1]];
 if(name==='medcab')return [[2,.225,1],[0,-.665,1],[0,.665,-1],[1,.035,1],[1,1.85,-1]];
 if(name==='freezer')return [[2,.39,1],[0,-.51,1],[0,.51,-1],[1,.20,1],[1,1.91,-1]];
 return null;
}
function splitStorageMeshV34(name,parts){
 const info=STORAGE_ART_V34[name],result={body:{},parts:{}};
 function emit(target,mat,poly){if(poly.length<3)return;const g=target[mat]||(target[mat]={v:[],ix:[]});for(let j=1;j<poly.length-1;j++){const [a,b,c]=[poly[0],poly[j],poly[j+1]],u=b.slice(0,3).map((x,k)=>x-a[k]),v=c.slice(0,3).map((x,k)=>x-a[k]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-10)continue;let k=g.v.length/8;g.v.push(...a,...b,...c);g.ix.push(k,k+1,k+2);}}
 for(const {mat,material,v,ix} of parts){
  const groups=storageComponentsV34(v,ix);
  for(const g of groups){let slot=storagePartIndexV34(name,g,material);for(const k of g.tri){let poly=Array.from(ix.slice(k,k+3),j=>Array.from(v.slice(j*8,j*8+8)));
   if(info.type==='lid'){const planes=[[1,info.cut,1]];if(info.minX!==undefined)planes.push([0,info.minX,1]);let split=storagePartitionV34(poly,planes);for(const a of split.outside)emit(result.body,mat,a);emit(result.parts[0]||(result.parts[0]={}),mat,split.inside);}
   else if(slot>=0)emit(result.parts[slot]||(result.parts[slot]={}),mat,poly);
   else if((material==='k_frame'||name==='desk'&&material==='k_gunmetal'||name==='medcab'&&material==='k_white'||name==='freezer'&&material==='k_white')&&storageApertureV34(name)){
    const split=storagePartitionV34(poly,storageApertureV34(name));for(const a of split.outside)emit(result.body,mat,a);
   }else emit(result.body,mat,poly);
  }}
 }
 return result;
}
function initStorageArtV34(meta,buf,start){
 for(const name of STORAGE_ART_NAMES_V34){
  const model=meta.models[name];if(!model)continue;
  const parts=model.parts.map(([mat,v,idx])=>({mat,material:meta.mats[mat].name,v:new Float32Array(buf.slice(start+v[0],start+v[0]+v[1])),ix:new Uint32Array(buf.slice(start+idx[0],start+idx[0]+idx[1]))}));
  const split=splitStorageMeshV34(name,parts),upload=groups=>Object.entries(groups).flatMap(([mat,g])=>g.ix.length?makeMesh(g.v,g.ix,Number(mat)):[]);
  gpu['storage34_'+name+'_body']=upload(split.body);
  STORAGE_GPU_KEYS_V34[name]=[];for(const [i,g] of Object.entries(split.parts)){const k='storage34_'+name+'_'+i;gpu[k]=upload(g);if(gpu[k].length){STORAGE_GPU_KEYS_V34[name].push(k);const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const part of Object.values(g))for(let j=0;j<part.v.length;j+=8)for(let axis=0;axis<3;axis++){min[axis]=Math.min(min[axis],part.v[j+axis]);max[axis]=Math.max(max[axis],part.v[j+axis]);}STORAGE_BOUNDS_V34[k]={min,max};}}
 }
}
function storageSelectedV34(o,player,angle,lookPitch){
 const cfg=STORAGE_ART_V34[o.k];if(!cfg||cfg.type==='lid'||cfg.type==='freezer')return 0;
 const co=Math.cos(o.rot),si=Math.sin(o.rot),dx=player.x-o.x,dy=player.y-6.5-o.z,localX=(dx*co-dy*si)/o.sc[0],localZ=(dx*si+dy*co)/o.sc[2],dirX=(Math.cos(angle)*co-Math.sin(angle)*si)/o.sc[0],dirZ=(Math.cos(angle)*si+Math.sin(angle)*co)/o.sc[2],t=Math.abs(dirZ)>.001?Math.max(0,Math.min(2,(cfg.front-localZ)/dirZ)):0;
 const x=localX+dirX*t,y=((player.eyeV34??.82)+Math.tan(lookPitch)*t-o.y)/o.sc[1];
 if(cfg.type==='drawer')return Math.max(0,Math.min(2,Math.round((y-.25)/.4)));if(cfg.type==='desk')return Math.max(0,Math.min(2,Math.round((y-.22)/.22)));
 if(cfg.type==='door')return Math.max(0,Math.min(7,Math.floor((x+2.5)/.625)));
 return (y>.855?2:0)+(x>=0?1:0);
}
function storageHingePoseV34(o,px,pz,angle){
 const c=Math.cos(o.rot),s=Math.sin(o.rot),x=px*o.sc[0],z=pz*o.sc[2],rot=o.rot+angle,C=Math.cos(rot),S=Math.sin(rot);
 return {x:o.x+x*c+z*s-x*C-z*S,z:o.z-x*s+z*c+x*S-z*C,rot};
}
function articulatedStorageV34(o,now){
 const cfg=STORAGE_ART_V34[o.k],body='storage34_'+o.k+'_body';if(!cfg||!gpu[body]?.length||(!o.partStatesV34&&!LAB_FACADE_KEYS_V34.has(o.k)))return null;
 const open=Object.entries(o.partStatesV34||{}).map(([i,s])=>[Number(i),partProgressV34(s,now*1000)]).filter(([,u])=>u>.001);if(!open.length&&!LAB_FACADE_KEYS_V34.has(o.k))return null;
 const progress=new Map(open),co=Math.cos(o.rot),si=Math.sin(o.rot),parts=[{...o,k:body,propParentV34:o}];let slot=0;
 const put=(k,x,y,z,sx,sy,sz,rot=0)=>parts.push({k,x:o.x+x*co+z*si,z:o.z-x*si+z*co,y:o.y+y,rot:o.rot+rot,sc:[sx,sy,sz],propParentV34:o,propPartV34:slot});
 const partKeys=STORAGE_GPU_KEYS_V34[o.k]||[];
 for(const k of partKeys){let i=Number(k.slice(k.lastIndexOf('_')+1)),q={...o,k,propParentV34:o,propPartV34:i};const u=progress.get(i)||0;if(u>0){
   if(cfg.type==='lid'){q.rxV34=-u*1.62;q.pivotV34=cfg.hinge;}
   else if(cfg.type==='drawer'||cfg.type==='desk'){const d=.29*u;q.x+=si*d;q.z+=co*d;}
   else {let px=cfg.type==='door'?cfg.centers[i]-cfg.width/2:cfg.type==='med'?(i%2===0?-.685:.685):-.53;let a=u*(cfg.type==='med'&&i%2===1?1.57:-1.57);Object.assign(q,storageHingePoseV34(o,px,cfg.front,a));}
  }parts.push(q);}
 const [sx,sy,sz]=o.sc;
 for(const [part,u] of open){slot=part;
 if(cfg.type==='lid'){const [cx,cy,cz,w,h,d]=cfg.cavity;put('inspectPackingV34',cx*sx,(cy-.10)*sy,cz*sz,w*sx*.72,h*sy*.32,d*sz*.73);put('propPaperV34',(cx+.13)*sx,(cy+.18)*sy,cz*sz,w*sx*.38,.020,d*sz*.43,-.12);put('pickupCapsuleV34',(cx-.13)*sx,(cy+.14)*sy,(cz+.13)*sz,.053,.053,.11,.4);}
 else if(cfg.type==='drawer'||cfg.type==='desk'){
  const x=cfg.type==='desk'?-.60*sx:0,y=(cfg.centers[slot]-(cfg.type==='desk'?.06:.11))*sy,z=.03*sz+.29*u;
  put('propTrayV34',x,y,z,cfg.width*sx*.96,.10,cfg.depth*sz);
  put('propPaperV34',x,y+.055,z,.16,.018,.16,-.06);
  put('propPaperV34',x+.024,y+.066,z+.016,.15,.017,.15,.13);
 }else if(cfg.type==='door'){const x=cfg.centers[slot]*sx;put('propTrayV34',x,.31*sy,0,.52*sx,.035,.51*sz);put('propPaperV34',x,.31*sy+.03,.07*sz,.14,.018,.12,.1);put('pickupCapsuleV34',x,.19*sy,0,.048,.048,.10);}
 else if(cfg.type==='med'){const x=(slot%2===0?-.35:.35)*sx,y=(slot>=2?1.18:.40)*sy;put('propTrayV34',x,y,0,.59*sx,.026,.40*sz);put('pickupInjectorV34',x-.06*sx,y+.035,.02,.035,.035,.085,.4);put('pickupCapsuleV34',x+.07*sx,y+.038,-.035,.045,.045,.08);}
 else if(cfg.type==='freezer'){put('propTrayV34',0,.72*sy,0,.94*sx,.035,.75*sz);put('pickupCapsuleV34',0,.72*sy+.06,0,.055,.055,.13);}
 }
 return parts;
}
if(typeof module==='object'&&module.exports)module.exports={STORAGE_ART_V34,storageComponentsV34,storagePartitionV34,splitStorageMeshV34,storageHingePoseV34,storageSelectedV34};
