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
// HOST V64: R roughness, G wet film, B fabric, A logarithmic ray-baked tissue thickness; shared 4K RG8 microdetail.
var hostMicro63Promise;
async function hostTexture63(url,micro=false){
 const response=await fetch(url);if(!response.ok)throw Error('HOST PBR HTTP '+response.status);
 let bm=null,tex=null,bytes=0;
 try{
  if(micro){
   const data=await response.arrayBuffer(),v=new DataView(data),l=v.getUint32(0,true),r=v.getUint32(4,true);
   if(l<16||r<16||8+l+r!==data.byteLength)throw Error('HOST micro map layout');
   const decode=(start,size)=>createImageBitmap(new Blob([new Uint8Array(data,start,size)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
   const images=await Promise.all([decode(8,l),decode(8+l,r)]);
   try{
    if(images.some(im=>im.width!==4096||im.height!==4096))throw Error('HOST micro map size');
    const size=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)),canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('HOST map decode');
    const rg=new Uint8Array(size*size*2);
    for(let j=0;j<2;j++){ctx.drawImage(images[j],0,0,size,size);const px=ctx.getImageData(0,0,size,size).data;for(let i=0;i<size*size;i++)rg[2*i+j]=px[4*i];}
    canvas.width=canvas.height=1;
    tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,size,size,0,gl.RG,gl.UNSIGNED_BYTE,rg);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    bytes=Math.ceil(rg.byteLength*4/3);
    document.documentElement.dataset.hostMicro63=String(size);
   }finally{images.forEach(im=>im.close());}
  }else{
   bm=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
   if(bm.width!==2048||bm.height!==2048)throw Error('HOST material atlas size');
   tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bm);bytes=Math.ceil(bm.width*bm.height*16/3);
  }
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,micro?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,micro?gl.REPEAT:gl.CLAMP_TO_EDGE);
  setAnisoV362(gl.TEXTURE_2D,8);gl.generateMipmap(gl.TEXTURE_2D);
  perfV28.textureBytes+=bytes;return textures.push(tex)-1;
 }catch(e){if(tex)gl.deleteTexture(tex);throw e;}finally{if(bm)bm.close();gl.activeTexture(gl.TEXTURE0);}
}
async function loadHost42(stage,url,angle,hipZ,pbrUrl,microUrl){
 const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);
 const safe=p=>p.catch(e=>{console.warn('HOST PBR map fallback',e);return -1;});
 const pbr=pbrUrl?safe(hostTexture63(pbrUrl)):Promise.resolve(-1);
 const micro=microUrl?(hostMicro63Promise??=safe(hostTexture63(microUrl,true))):Promise.resolve(-1);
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
 pbr.then(index=>{if(index>=0){asset.mats[mid].tex=index;document.documentElement.dataset['hostPbrStage'+stage]='2048';}});
 micro.then(index=>{if(index>=0)asset.mats[mid].etex=index;});
}
function patch(src,models){
 const replace=(a,b)=>{if(!src.includes(a))throw Error('Missing '+a);src=src.replace(a,()=>b)};
 replace('out vec3 wp,wn;', 'layout(location=7) in vec4 hostColor;layout(location=8) in vec2 hostSurfaceUV;out vec4 skinColor;out vec3 wp,wn;');
 replace('tc=uv;', 'tc=skinColor.a>.5?hostSurfaceUV:uv;');
 replace('bioPos=pos;', 'bioPos=pos;skinColor=vec4(hostColor.rgb,1.-hostColor.a);');
 replace('in vec3 wp,wn,local,bioPos;', 'in vec4 skinColor;in vec3 wp,wn,local,bioPos;');
 replace('vec4 b=base;', 'vec4 b=base;bool hostPBRActive=skinColor.a>.5&&hasBase==1;vec3 hostPBR=vec3(.58,0.,0.);float hostDepth64=.16;if(hostPBRActive){vec4 hostAtlas64=texture(baseTex,tc);hostPBR=hostAtlas64.rgb;hostDepth64=.002*pow(80.,hostAtlas64.a);}if(skinColor.a>.5){b.rgb=pow(skinColor.rgb,vec3(2.2));if(hasNorm==1)b.rgb*=texture(normTex,tc).a;}');
 replace('vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;', 'vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;vec3 hostGeo64=n;');
 replace('if(hasBase==1&&bioKind==0)', 'if(hasBase==1&&bioKind==0&&skinColor.a<.5)');
 replace('if(hasEmit==1)e*=pow', 'if(hasEmit==1&&skinColor.a<.5)e*=pow');
 replace('float rayOcclusionV35(vec3 origin', `// Dielectric GGX/Smith-Schlick response used for HOST PBR inspection and flashlight.
 float hostSpecV63(vec3 n,vec3 v,vec3 l,float r,float f0){
  float nl=max(0.,dot(n,l)),nv=max(.001,dot(n,v));vec3 h=normalize(v+l+vec3(1e-6));
  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h)),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)*.125;
  float D=a2/max(1e-6,3.14159265*d*d),G=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k),F=f0+(1.-f0)*pow(1.-vh,5.);
  return min(4.,D*G*F/max(.025,4.*nv*nl))*nl;
 }
 // V64: a lightweight directional diffusion + thickness-dependent transmission profile.
 // Inward rays are baked in rest space (metres). Red wavelengths have longer effective diffusion lengths.
 float hostSkinMask64(float cloth,float rough){
  return (1.-smoothstep(.12,.78,cloth))*(1.-.92*smoothstep(.72,.88,rough));
 }
 vec3 hostScatter64(vec3 geo,vec3 viewDir,vec3 lightDir,vec3 albedo,float depth,float tissue,float wet){
  if(tissue<.015)return vec3(0.);
  float nl=clamp(dot(geo,lightDir),-1.,1.);
  float direct=max(0.,nl),wrap=clamp((nl+.34)/1.34,0.,1.);
  float spread=max(0.,wrap-direct);
  vec3 skin=sqrt(clamp(albedo,vec3(.001),vec3(1.)));
  // Small warm diffuse shoulder at the terminator; normal-map microfacets do not drive transmission.
  vec3 lateral=skin*vec3(.46,.19,.095)*spread*(.80+.20*wet);
  float back=smoothstep(.02,.83,-nl),alignment=pow(max(0.,dot(viewDir,-lightDir)),2.);
  float path=depth/max(.38,-nl);
  vec3 attenuation=exp(-path/vec3(.018,.0065,.0034));
  float density=.32+.68*sqrt(clamp(dot(albedo,vec3(.2126,.7152,.0722)),0.,1.));
  vec3 through=attenuation*vec3(.92,.34,.16)*back*(.32+.68*alignment)*density*(.86+.14*wet);
  return tissue*(lateral+through*.76);
 }
 float rayOcclusionV35(vec3 origin`);
 replace('*(tripoMaterialV412==1?1.:.48)', '*(tripoMaterialV412==1||skinColor.a>.5?1.:.48)');
 replace('float detailRough=0.;',`float hostRough=.58,hostWet=0.,hostCloth=0.;
 if(skinColor.a>.5){
  // Rest-space tissue relief with a distance cutoff to prevent sparkling.
  vec3 p=bioPos;float footprint=max(length(dFdx(p)),length(dFdy(p)));
  float detail=(1.-smoothstep(.003,.016,footprint))*(hasNorm==1?.30:1.);
  if(hostPBRActive){
   hostRough=clamp(hostPBR.r,.10,.92);hostWet=hostPBR.g;hostCloth=hostPBR.b;
   float dry=smoothstep(.72,.85,hostRough)*(1.-hostCloth);
   // Stable rest-space triplanar sampling, independent of fragmented model UV islands.
   if(hasEmit==1){
    vec3 dp=cross(dFdx(p),dFdy(p)),blend=pow(abs(dp)/max(length(dp),1e-9),vec3(4.));
    blend/=max(1e-6,dot(blend,vec3(1.)));
    vec2 m=texture(emTex,p.yz*3.2).rg*blend.x+texture(emTex,p.xz*3.2).rg*blend.y+texture(emTex,p.xy*3.2).rg*blend.z;
    float aa=1.-smoothstep(.0008,.006,footprint);
    float thread=dot(blend,vec3(sin(p.y*1710.)*sin(p.z*1550.),sin(p.x*1650.)*sin(p.z*1550.),sin(p.x*1650.)*sin(p.y*1710.)));
    float relief=mix((m.r-.5)*mix(.00038,.00067,dry),.00020*thread+(m.r-.5)*.00019,hostCloth);
    float h=aa*relief*(1.-.55*hostWet);
    vec3 dx=dFdx(wp),dy=dFdy(wp),tx=cross(dy,n),ty=cross(n,dx);float det=dot(dx,tx);
    if(abs(det)>1e-9){vec3 grad=(tx*dFdx(h)+ty*dFdy(h))*sign(det)/max(abs(det),1.e-9);n=normalize(n-grad*min(1.,.30/max(.001,length(grad))));}
    float vein=m.g*(1.-hostCloth)*(1.-hostWet)*(1.-.7*dry);
    b.rgb*=mix(vec3(1.),vec3(.75,.88,1.04),vein*.38);
    b.rgb*=1.+aa*(m.r-.5)*mix(.20,.36,dry+hostCloth*.30);
    b.rgb*=1.+aa*hostCloth*thread*.055;
    hostRough=clamp(hostRough+aa*(m.r-.5)*.065,.10,.92);
   }
   // Damp tissue absorbs more light; dry scales retain soft chalky diffuse response.
   b.rgb*=mix(1.,.85,hostWet);
   b.rgb=mix(b.rgb,mix(b.rgb,vec3(dot(b.rgb,vec3(.2126,.7152,.0722))),.21)*1.06,dry*.55);
  }else{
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
 }
 float hostTissue64=hostPBRActive?hostSkinMask64(hostCloth,hostRough):0.;
 float detailRough=0.;`);
 replace('if(rayCountV35>0&&k==0&&j==0&&ndl>.02&&capturePass==0)', 'if(rayCountV35>0&&k==0&&j==0&&(ndl>.02||(hostTissue64>.015&&dot(hostGeo64,l)<0.))&&capturePass==0)');
 replace('if(bioKind>0){float alpha=rr*rr,aa2=alpha*alpha;', 'if(hostTissue64>.015&&capturePass==0)col+=lightColor*att*hostScatter64(hostGeo64,v,l,b.rgb,hostDepth64,hostTissue64,hostWet)*.76;if(bioKind>0){float alpha=rr*rr,aa2=alpha*alpha;');
 replace('c=pow(tone(c),vec3(1./2.2));outColor=vec4(c,b.a);return;}float grain', 'if(hostTissue64>.015)c+=hostScatter64(hostGeo64,ev,sun,b.rgb,hostDepth64,hostTissue64,hostWet)*.78;c=pow(tone(c),vec3(1./2.2));outColor=vec4(c,b.a);return;}float grain');
 replace('vec3 f0=mix(vec3(.055),max(b.rgb,vec3(.045,.06,.085)),materialMetalV412);','if(hostPBRActive)wetFilm=hostWet;vec3 f0=mix(vec3(.055),max(b.rgb,vec3(.045,.06,.085)),materialMetalV412);if(hostPBRActive)f0=vec3(mix(.041,.027,hostCloth));');
 replace('rr=mix(rr,clamp(.085+.04*rr,.085,.125),wetFilm*.93);','if(skinColor.a>.5)rr=hostRough;if(!hostPBRActive)rr=mix(rr,clamp(.085+.04*rr,.085,.125),wetFilm*.93);else{vec3 nx=dFdx(n),ny=dFdy(n);rr=sqrt(clamp(rr*rr+min(.035,max(dot(nx,nx),dot(ny,ny))*.06),.01,.8464));}');
 replace('if(reflectOn==1&&(wetFilm>.015||','if(reflectOn==1&&(hostPBRActive||wetFilm>.015||');
 replace('if(bioKind>0)col+=env*','if(hostPBRActive)col+=env*fres(vec3(.041),ndv)*mix(.22,1.1,hostWet)*(1.-.72*hostCloth);else if(bioKind>0)col+=env*');
 replace('if(alarmLight>0.){if(emit.r>1.','if(hostPBRActive&&lamp>0.){vec3 hl=normalize(bulb58-wp);col+=vec3(.96,.97,1.)*lamp*hostSpecV63(n,v,hl,rr,mix(.041,.027,hostCloth))*.95;if(hostWet>.015)col+=vec3(1.)*lamp*hostWet*hostSpecV63(n,v,hl,.14,.0204)*.45;col+=vec3(.96,.98,1.)*lamp*hostScatter64(hostGeo64,v,hl,b.rgb,hostDepth64,hostTissue64,hostWet);}if(alarmLight>0.){if(emit.r>1.');
 replace('col=b.rgb*(vec3(.19)+vec3(1.05,.98,.91)', 'if(hostPBRActive){sp=hostSpecV63(n,v,keyDir,rr,mix(.041,.027,hostCloth))*.92+hostSpecV63(n,v,fillDir,rr,.041)*.30+hostWet*hostSpecV63(n,v,keyDir,.14,.0204)*.55;}col=b.rgb*(vec3(.19)+vec3(1.05,.98,.91)');
 replace('sp*(.60+.40*bioWetV37);', 'sp*(.60+.40*(hostPBRActive?hostWet:bioWetV37));if(hostTissue64>.015){col+=vec3(1.05,.98,.91)*.92*hostScatter64(hostGeo64,v,keyDir,b.rgb,hostDepth64,hostTissue64,hostWet);col+=vec3(.77,.89,1.05)*.30*hostScatter64(hostGeo64,v,fillDir,b.rgb,hostDepth64,hostTissue64,hostWet);col+=vec3(.72,.87,1.05)*.70*hostScatter64(hostGeo64,v,rimDir,b.rgb,hostDepth64,hostTissue64,hostWet);}');
 replace('col+=b.rgb*vec3(.52,.022,.013)*redPower*(.15+.85*redN);', 'col+=b.rgb*vec3(.52,.022,.013)*redPower*(.15+.85*redN);if(hostTissue64>.015)col+=vec3(.72,.075,.042)*redPower*hostScatter64(hostGeo64,v,redDir,b.rgb,hostDepth64,hostTissue64,hostWet);');
 replace('float ad=length(wp-alarmPos);col+=vec3(.48,.009,.004)', 'float ad=length(wp-alarmPos);if(hostTissue64>.015)col+=vec3(.48,.055,.025)*alarmLight/(.25+ad*ad)*hostScatter64(hostGeo64,v,normalize(alarmPos-wp),b.rgb,hostDepth64,hostTissue64,hostWet);col+=vec3(.48,.009,.004)');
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
  replace('if(hdCreatureV61&&capturePass==0)', 'if(hdCreatureV61&&capturePass==0&&!hostPBRActive)');
  replace('if(hdCreatureV61){rr=', 'if(hdCreatureV61&&!hostPBRActive){rr=');
  replace('creatureLightV381==1&&(bioKind>0||tripoMaterialV412==1)', 'creatureLightV381==1&&(bioKind>0||tripoMaterialV412==1||skinColor.a>.5)');
 }
 return src+'\n'+decodeHost42+'\nvar hostMicro63Promise;\n'+hostTexture63+'\n'+loadHost42+'\n';
}
module.exports={patch,decodeHost42};
