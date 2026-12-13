// Transform only the packaged client. Model URLs are content hashed by build-v35.
function decodeHost42(buf,stage,angle,hipZ){
 const view=new DataView(buf),u=i=>view.getUint32(i,true);
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==buf.byteLength||u(16)!==0x4e4f534a)throw Error('Invalid GLB');
 const end=20+u(12),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,end-20)));
 const m=doc.meshes[0].primitives[0],a=m.attributes;
 function data(id){
  const x=doc.accessors[id],v=doc.bufferViews[x.bufferView],T=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[x.componentType];
  const n=({SCALAR:1,VEC3:3,VEC4:4})[x.type];
  if(!T||!n||v.byteStride&&v.byteStride!==n*T.BYTES_PER_ELEMENT)throw Error('Unsupported layout');
  return new T(buf,end+8+(v.byteOffset||0)+(x.byteOffset||0),x.count*n);
 }
 const p=data(a.POSITION),c=data(a.COLOR_0),idx=data(m.indices),N=p.length/3,C=c.length/N;
 if(![3,4].includes(C)||idx.length%3||N<3)throw Error('Missing geometry');
 let lo=Infinity,hi=-Infinity;
 for(let i=1;i<p.length;i+=3){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}
 if(!(hi>lo))throw Error('Height');
 const k=(stage===1?1.86:1.9)/(hi-lo),cs=Math.cos(angle),sn=Math.sin(angle);
 const v=new Float32Array(N*8),rgb=new Uint8Array(N*4);
 const smooth=(l,h,x)=>{let t=Math.max(0,Math.min(1,(x-l)/(h-l)));return t*t*(3-2*t)};
 for(let i=0;i<N;i++){
  const q=i*8,X=p[i*3],Z=p[i*3+2],y=v[q+1]=(p[i*3+1]-lo)*k;
  // Straighten the source lean and align the pelvis to the gameplay root.
  const x=v[q]=(X*cs+Z*sn)*k-(stage===1?.19*(y-1.09):.13+.16*(y-1));
  const z=v[q+2]=(Z*cs-X*sn-hipZ)*k;
  
  const arm=(stage===1?smooth(.16,.255,Math.abs(x)):Math.max(smooth(.15,.29,Math.abs(x))*smooth(.15,.34,z),smooth(.35,.50,z)))*smooth(.45,.65,y)*(1-smooth(1.40,1.66,y));
  const tail=stage===2?smooth(.27,.43,-z)*smooth(.31,.49,y)*(1-smooth(1.02,1.33,y)):0;
  if(stage===2 && arm>0)v[q]=x+Math.sign(x)*arm*.075;
  if(tail>0){v[q+6]=3;v[q+7]=tail}
  else if(arm>.01){v[q+6]=2;v[q+7]=arm}
  else if(y<1.01){v[q+6]=1;v[q+7]=1-smooth(.78,1.01,y)}
  for(let j=0;j<3;j++)rgb[4*i+j]=Math.round(Math.min(255,c[C*i+j]*(c instanceof Float32Array?255:1)));
  rgb[4*i+3]=0;
 }
 for(let t=0;t<idx.length;t+=3){
  const A=8*idx[t],B=8*idx[t+1],D=8*idx[t+2];
  if(Math.max(A,B,D)>=v.length)throw Error('Index');
  for(let j=0;j<3;j++){
   let r=(j+1)%3,s=(j+2)%3,n=(v[B+r]-v[A+r])*(v[D+s]-v[A+s])-(v[B+s]-v[A+s])*(v[D+r]-v[A+r]);
   v[A+3+j]+=n;v[B+3+j]+=n;v[D+3+j]+=n;
  }
 }
 for(let q=0;q<v.length;q+=8){
  let l=Math.hypot(v[q+3],v[q+4],v[q+5]);
  if(!l)v[q+4]=1;else for(let j=3;j<6;j++)v[q+j]/=l;
 }
 if(!v.every(Number.isFinite))throw Error('Bad vertices');
 return {v,rgb,idx};
}
async function loadHost42(stage,url,angle,hipZ){
 const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);
 const {v,rgb,idx}=decodeHost42(await res.arrayBuffer(),stage,angle,hipZ);
 const name='infected'+stage,mesh=makeMesh(v,idx,addMat('host42_'+stage,[1,1,1,1]));
 gl.bindVertexArray(mesh[0].vao);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,rgb,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.UNSIGNED_BYTE,true,0,0);gl.bindVertexArray(null);
 for(let i=0;i<4;i++)gpu[name+(i?'L'+i:'')]=mesh;
 (asset.hostHeight42||={})[stage]=stage===1?1.86:1.9;
 asset.infectedLOD[name]=Array(4).fill(idx.length/3);
 document.documentElement.dataset['hostStage'+stage]=String(idx.length/3);
}
function patch(src,models){
 const replace=(a,b)=>{if(!src.includes(a))throw Error('Missing '+a);src=src.replace(a,()=>b)};
 replace('out vec3 wp,wn;', 'layout(location=7) in vec4 hostColor;out vec4 skinColor;out vec3 wp,wn;');
 replace('bioPos=pos;', 'bioPos=pos;skinColor=vec4(hostColor.rgb,1.-hostColor.a);');
 replace('in vec3 wp,wn,local,bioPos;', 'in vec4 skinColor;in vec3 wp,wn,local,bioPos;');
 replace('vec4 b=base;', 'vec4 b=base;if(skinColor.a>.5)b.rgb=pow(skinColor.rgb,vec3(2.2));');
 replace('animated.y=max(.005,animated.y);}',`if(skinColor.a>.5&&group==3.){
 float t=smoothstep(.22,.87,-pos.z),wave=creatureMotion.w*2.3-3.1*t;
 float turn=weight*t*(.14*sin(wave)+travel*.21*sin(creatureMotion.y-2.8*t)+attack*.32);
 mat2 R=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
 vec3 tail=pos-vec3(0.,pelvisDrop*(1.-t),0.);
 tail.xz=R*tail.xz;tail.y+=t*(.055+.032*sin(wave)+.098*attack);
 animated=mix(animated,tail,weight);animN.xz=R*animN.xz;
 }animated.y=max(.005,animated.y);}`);
 replace("stage]/asset.models['infected'+(stage+1)].max[1]", "stage]/(asset.hostHeight42?.[stage+1]||asset.models['infected'+(stage+1)].max[1])");
 replace('initExtras();modelStageV359=', 'initExtras();Promise.allSettled('+JSON.stringify(models)+'.map(a=>loadHost42(...a).catch(e=>console.warn("HOST model fallback",e))));modelStageV359=');
 return src+'\n'+decodeHost42+'\n'+loadHost42+'\n';
}
module.exports={patch,decodeHost42};
