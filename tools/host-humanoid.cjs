// Transform only the packaged client. Model URLs are content hashed by build-v35.
function decodeHost42(buf,stage,angle,hipZ){
 const view=new DataView(buf),u=i=>view.getUint32(i,true);
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==buf.byteLength||u(16)!==0x4e4f534a)throw Error('Invalid GLB');
 const end=20+u(12),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,end-20)));
 const m=doc.meshes[0].primitives[0],a=m.attributes;
 function data(id){
  const x=doc.accessors[id],v=doc.bufferViews[x.bufferView],T=({5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[x.componentType];
  const n=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[x.type];
  if(!T||!n||v.byteStride&&v.byteStride!==n*T.BYTES_PER_ELEMENT)throw Error('Unsupported layout');
  return new T(buf,end+8+(v.byteOffset||0)+(x.byteOffset||0),x.count*n);
 }
 function normalized(id){
  const arr=data(id),x=doc.accessors[id];
  if(!x.normalized)return arr;
  return Float32Array.from(arr,q=>x.componentType===5122?Math.max(-1,q/32767):q/(x.componentType===5123?65535:255));
 }
 const p=data(a.POSITION),c=data(a.COLOR_0),idx=data(m.indices),N=p.length/3,C=c.length/N;
 if(![3,4].includes(C)||idx.length%3||N<3)throw Error('Missing geometry');
 const v=new Float32Array(N*8),rgb=new Uint8Array(c),weights=normalized(a._RIG),normals=a.NORMAL===undefined?null:normalized(a.NORMAL),uv=a.TEXCOORD_0===undefined?null:normalized(a.TEXCOORD_0);
 if(weights.length!==2*N||C!==4)throw Error('HOST 44 invalid rig');
 for(let i=0;i<N;i++){
  rgb[i*4+3]=0; // Game shader uses inverted alpha as the vertex color flag.
  v[8*i]=p[3*i];v[8*i+1]=p[3*i+1];v[8*i+2]=p[3*i+2];
  if(normals)for(let j=0;j<3;j++)v[8*i+3+j]=normals[3*i+j];
  v[8*i+6]=weights[2*i];v[8*i+7]=weights[2*i+1];
 }
 for(let t=0;t<idx.length;t+=3){
  const A=8*idx[t],B=8*idx[t+1],D=8*idx[t+2];
  if(Math.max(A,B,D)>=v.length)throw Error('Index');
  if(!normals)for(let j=0;j<3;j++){
   let r=(j+1)%3,s=(j+2)%3,n=(v[B+r]-v[A+r])*(v[D+s]-v[A+s])-(v[B+s]-v[A+s])*(v[D+r]-v[A+r]);
   v[A+3+j]+=n;v[B+3+j]+=n;v[D+3+j]+=n;
  }
 }
 for(let q=0;q<v.length;q+=8){
  let l=Math.hypot(v[q+3],v[q+4],v[q+5]);
  if(!l)v[q+4]=1;else for(let j=3;j<6;j++)v[q+j]/=l;
 }
 if(!v.every(Number.isFinite))throw Error('Bad vertices');
 let detail=null;
 if(uv){
  const im=doc.images?.[0],bv=im&&doc.bufferViews[im.bufferView];
  if(!normals||normals.length!==3*N||uv.length!==2*N||!uv.every(q=>q>=0&&q<=1)||!bv)throw Error('Invalid HOST surface layout');
  detail={bytes:new Uint8Array(buf,end+8+(bv.byteOffset||0),bv.byteLength),mimeType:im.mimeType};
 }
 return {v,rgb,idx,uv,detail};
}
async function loadHost42(stage,url,angle,hipZ){
 const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);
 const {v,rgb,idx,uv,detail}=decodeHost42(await res.arrayBuffer(),stage,angle,hipZ);
 let normal=-1;
 if(detail){
  const bm=await createImageBitmap(new Blob([detail.bytes],{type:detail.mimeType}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bm);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  setAnisoV362(gl.TEXTURE_2D,16);gl.generateMipmap(gl.TEXTURE_2D);
  perfV28.textureBytes+=Math.ceil(bm.width*bm.height*16/3);bm.close();normal=textures.push(tex)-1;
 }
 const name='infected'+stage,mid=addMat('host42_'+stage,[1,1,1,1]);
 asset.mats[mid].normal=normal;
 const mesh=makeMesh(v,idx,mid);
 gl.bindVertexArray(mesh[0].vao);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,rgb,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.UNSIGNED_BYTE,true,0,0);
 if(uv){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,2,gl.FLOAT,false,0,0);}
 gl.bindVertexArray(null);
 perfV28.vertexBytes+=v.byteLength+rgb.byteLength+(uv?.byteLength||0);perfV28.indexBytes+=idx.byteLength;
 for(let i=0;i<4;i++)gpu[name+(i?'L'+i:'')]=mesh;
 (asset.hostHeight42||={})[stage]=stage===1?1.86:1.9;
 asset.infectedLOD[name]=Array(4).fill(idx.length/3);
 document.documentElement.dataset['hostStage'+stage]=String(idx.length/3);
}
function patch(src,models){
 const replace=(a,b)=>{if(!src.includes(a))throw Error('Missing '+a);src=src.replace(a,()=>b)};
 replace('out vec3 wp,wn;', 'layout(location=7) in vec4 hostColor;layout(location=8) in vec2 hostSurfaceUV;out vec4 skinColor;out vec3 wp,wn;');
 replace('tc=uv;', 'tc=skinColor.a>.5?hostSurfaceUV:uv;');
 replace('bioPos=pos;', 'bioPos=pos;skinColor=vec4(hostColor.rgb,1.-hostColor.a);');
 replace('in vec3 wp,wn,local,bioPos;', 'in vec4 skinColor;in vec3 wp,wn,local,bioPos;');
 replace('vec4 b=base;', 'vec4 b=base;if(skinColor.a>.5){b.rgb=pow(skinColor.rgb,vec3(2.2));if(hasNorm==1)b.rgb*=texture(normTex,tc).a;}');
 replace('*(tripoMaterialV412==1?1.:.48)', '*(tripoMaterialV412==1||skinColor.a>.5?1.:.48)');
 replace('float detailRough=0.;',`float hostRough=.58;
 if(skinColor.a>.5){
  // Rest-space tissue relief with a distance cutoff to prevent sparkling.
  vec3 p=bioPos;float footprint=max(length(dFdx(p)),length(dFdy(p)));
  float detail=(1.-smoothstep(.003,.016,footprint))*(hasNorm==1?.30:1.);
  float red=smoothstep(.018,.2,skinColor.r-skinColor.g);
  float stria=noise3(p*vec3(79.,17.,63.));
  float pore=noise3(p*154.);
  float fold=noise3(p*vec3(21.,39.,25.));
  float cavity=1.-smoothstep(.015,.10,abs(fold-.47));
  float h=detail*(.0009*(pore-.5)+.0014*(stria-.5)-.00072*cavity);
  vec3 dx=dFdx(wp),dy=dFdy(wp),tx=cross(dy,n),ty=cross(n,dx);
  float det=dot(dx,tx);
  vec3 grad=(tx*dFdx(h)+ty*dFdy(h))*sign(det)/max(abs(det),1.e-9);
  n=normalize(n-grad*min(1.,.32/max(.001,length(grad))));
  b.rgb*=1.+detail*(.21*(stria-.5)+.14*(pore-.5)-.18*cavity);
  hostRough=clamp(.68-.29*red+detail*.13*(fold-.5),.33,.76);
 }
 float detailRough=0.;`);
 replace('rr=mix(rr,clamp(.085+', 'if(skinColor.a>.5)rr=hostRough;rr=mix(rr,clamp(.085+');
 replace('if(beastModeV375==4){',`if(skinColor.a>.5 && creatureMotion.x>=1. && creatureMotion.x<=2.){
  bool human=creatureMotion.x==1.;
  // Continuous blends prevent the old per-vertex limb switches across the face.
  float y=pos.y,side=step(0.,uv.x+uv.y);
  float tail=human?0.:smoothstep(.265,.415,-pos.z)*smoothstep(.34,.48,y)*(1.-smoothstep(.99,1.24,y));
  float t=smoothstep(.28,1.28,-pos.z),wave=creatureMotion.w*2.3-3.1*t;
  float turn=t*(.12*sin(wave)+clamp(creatureMotion.z,0.,1.)*.16*sin(creatureMotion.y-2.8*t)+bodyPose.y*.21);
  mat2 R=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
  if(rigActiveV26==1){
   mat4 root=rigBonesV26[1];
   mat4 body=mixRigV26(root,rigBonesV26[2],smoothstep(.92,1.12,y));
   body=mixRigV26(body,rigBonesV26[3],smoothstep(1.1,1.28,y));
   body=mixRigV26(body,rigBonesV26[4],smoothstep(1.25,1.42,y));
   float head=human?smoothstep(1.52,1.61,y):smoothstep(1.31,1.57,y)*smoothstep(.18,.56,pos.z);
   body=mixRigV26(body,rigBonesV26[5],max(head,smoothstep(1.43,1.64,y)));
   body=mixRigV26(body,rigBonesV26[6],max(head,smoothstep(1.57,1.76,y)));
   if(abs(uv.x)>0.){
    mat4 arm=mixRigV26(rigBonesV26[8],rigBonesV26[12],side);
    arm=mixRigV26(arm,mixRigV26(rigBonesV26[9],rigBonesV26[13],side),1.-smoothstep(human?.93:1.03,human?1.17:1.32,y));
    arm=mixRigV26(arm,mixRigV26(rigBonesV26[10],rigBonesV26[14],side),.55*(1.-smoothstep(.59,.9,y)));
    // Move the rotation axis from the generic human shoulder to the forward socket.
    vec3 offset=human?vec3(0.,-.065,.015):vec3(0.,-.13,.31);
    arm[3].xyz+=(mat3(rigBonesV26[4])-mat3(arm))*offset;
    body=mixRigV26(body,arm,abs(uv.x)*(human?.94:.69));
   }
   if(abs(uv.y)>0.){
    mat4 leg=mixRigV26(rigBonesV26[15],rigBonesV26[19],side);
    leg=mixRigV26(leg,mixRigV26(rigBonesV26[16],rigBonesV26[20],side),1.-smoothstep(.43,.66,y));
    leg=mixRigV26(leg,mixRigV26(rigBonesV26[17],rigBonesV26[21],side),.58*(1.-smoothstep(.065,.285,y)));
    body=mixRigV26(body,leg,abs(uv.y));
   }
   body=mixRigV26(body,root,tail);
   animated=(body*vec4(pos,1.)).xyz;
   animN=normalize(mat3(body)*norm);
  }
  animated.xz=mix(animated.xz,R*animated.xz,tail);
  animated.y=max(.005,animated.y+tail*t*(.036+.025*sin(wave)+.065*bodyPose.y));
  animN.xz=mix(animN.xz,R*animN.xz,tail);
 }else if(beastModeV375==4){`);
 replace("stage]/asset.models['infected'+(stage+1)].max[1]", "stage]/(asset.hostHeight42?.[stage+1]||asset.models['infected'+(stage+1)].max[1])");
 replace('initExtras();modelStageV359=', 'initExtras();Promise.allSettled('+JSON.stringify(models)+'.map(a=>loadHost42(...a).catch(e=>console.warn("HOST model fallback",e))));modelStageV359=');
 // The source renderer also supports non-humanoid fallback builds.
 if(src.includes('HOST_CREATURE_HD_V61')){
  replace(' (tripoMaterialV412==1||(bioKind>0', ' (skinColor.a>.5||tripoMaterialV412==1||(bioKind>0');
  replace('creatureLightV381==1&&(bioKind>0||tripoMaterialV412==1)', 'creatureLightV381==1&&(bioKind>0||tripoMaterialV412==1||skinColor.a>.5)');
 }
 return src+'\n'+decodeHost42+'\n'+loadHost42+'\n';
}
module.exports={patch,decodeHost42};
