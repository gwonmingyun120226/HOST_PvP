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
  
  if(stage===2){
   v[q]=x+.15;
  }
  for(let j=0;j<3;j++)rgb[4*i+j]=Math.round(Math.min(255,c[C*i+j]*(c instanceof Float32Array?255:1)));
  rgb[4*i+3]=0;
 }
 {
  // Flood connected surfaces below the shoulders and pelvis separately.
  // Signed weights encode which side owns the entire limb, including fingers.
  function limbs(cut,fade,arms){
   const parent=Int32Array.from({length:N},(_,i)=>i);
   function root(i){while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}return i}
   for(let j=0;j<idx.length;j+=3){
    for(let r=0;r<3;r++){
     const a=idx[j+r],b=idx[j+(r+1)%3];
     if(v[a*8+1]<cut&&v[b*8+1]<cut)parent[root(a)]=root(b);
    }
   }
   const stats=new Map();
   for(let i=0;i<N;i++){
    const q=i*8;if(v[q+1]>=cut)continue;
    const id=root(i);if(!stats.has(id))stats.set(id,[0,0,0]);
    const a=stats.get(id);a[0]+=v[q];a[1]+=v[q+2];a[2]++;
   }
   for(let i=0;i<N;i++){
    const q=i*8;if(v[q+1]>=cut)continue;
    const [x,z,count]=stats.get(root(i));
    if(stage===1?(arms?Math.abs(x/count)>.20:count>3000):(arms?z/count>.39:Math.abs(z/count)<.32&&count>1000)){
     v[q+(arms?6:7)]=Math.sign(x)*(1-smooth(fade,cut,v[q+1]));
    }
   }
  }
  if(stage===2){
   limbs(1.31,.95,true);
   limbs(.72,.47,false);
  }else{
   limbs(1.205,.79,true);
   limbs(.79,.59,false);
   for(let q=0;q<v.length;q+=8){
    let x=v[q],y=v[q+1],z=v[q+2],arm=v[q+6],leg=v[q+7];
    const a=Math.abs(arm),left=leg<0;
    // Realign each ankle in its own rest frame, keeping the toes attached.
    if(y<1.04 && !arm && (leg || y>=.79 || Math.abs(x)<.19)){
     const f=1-smooth(.63,1.04,y);
     const angle=-1.04*f+(left?.74:0)*(1-smooth(.14,.38,y));
     let dx=x,dz=z;
     if(left){
      const toe=1-smooth(.14,.38,y);
      dx+=.09*toe;dz-=.135*toe;
      x=dx*Math.cos(angle)+dz*Math.sin(angle)-.162*toe;
      z=dz*Math.cos(angle)-dx*Math.sin(angle)-.014*toe;
      y-=.061*(1-smooth(.13,.73,y));
     }else{
      x=dx*Math.cos(angle)+dz*Math.sin(angle);
      z=dz*Math.cos(angle)-dx*Math.sin(angle);
     }
     const sideWeight=2*smooth(-.10,.10,x)-1;
     v[q+7]=(leg?Math.sign(leg)+(sideWeight-Math.sign(leg))*smooth(.61,.79,y):sideWeight)*(1-smooth(.74,.98,y));
    }
    if(a){
     z-=arm*(arm>0?.17:.12);
     y+=(arm>0?.066:-.076)*a;
     x+=arm*.019;
    }
    // Center the cranium, shorten the projecting jaw and blend into the neck.
    const head=smooth(1.49,1.73,y),face=smooth(.13,.30,z)*smooth(1.50,1.60,y);
    x+=.05*head;
    z-=.058*head+.063*face*(1-smooth(1.60,1.74,y));
    y+=.016*face*(1-smooth(1.61,1.73,y));
    if(y>1.54){
     const mask=smooth(1.54,1.64,y);
     const g=(u,w)=>Math.exp(-u*u-w*w);
     const radius=.098-.026*(1-smooth(1.60,1.71,y));
     const h=(y-1.718)/.148;
     const depth=.103+.02*smooth(1.61,1.74,y);
     const dz=z-.104;
     const r=Math.sqrt((x/radius)**2+(dz/depth)**2+h*h);
     const scale=1+mask*.87*(1/Math.max(.62,r)-1);
     x*=scale;z=.104+dz*scale;y=1.718+(y-1.718)*scale;
     const front=mask*smooth(.116,.179,z);
     const u=Math.abs(x),eye=g((u-.042)/.025,(y-1.726)/.016);
     const ridge=g((u-.045)/.04,(y-1.747-.14*u)/.014);
     const nose=g(x/.016,(y-1.701)/.039)+.6*g(x/.02,(y-1.689)/.014);
     const lips=g(x/.047,(y-1.656-.15*u)/.009);
     const chin=g(x/.038,(y-1.634)/.023);
     z+=front*(.026*nose-.016*eye+.008*ridge-.011*lips+.012*chin);
     for(let j=0;j<3;j++){
      const k=q/2+j;
      const shade=1-front*(.84*eye+.68*lips+.14);
      rgb[k]=Math.min(255,Math.max(0,rgb[k]*shade));
     }
    }
    v[q]=x;v[q+1]=Math.max(.004,y);v[q+2]=z;
   }
  }
 }
 // Spread joint influence over adjacent triangles only. Keep close but separate surfaces independent.
 const colorMean=new Float32Array(N*4);
 const degree=new Float32Array(N),conductance=new Float32Array(idx.length),sum=new Float32Array(N*5);
 for(let j=0;j<idx.length;j++){if(idx[j]>=N)throw Error('Invalid index');const u=idx[j],w=idx[j%3===2?j-2:j+1];
   const d2=(v[8*u]-v[8*w])**2+(v[8*u+1]-v[8*w+1])**2+(v[8*u+2]-v[8*w+2])**2;
   degree[u]+=conductance[j]=1/Math.sqrt(1e-9+d2)}
 const passes=stage===1?6:18;
 for(let step=0;step<passes;step++){
  sum.fill(0);
  for(let j=0;j<idx.length;j+=3)for(let r=0;r<3;r++){
   const f=conductance[j+r],dst=5*idx[j+r],src=idx[j+(r+1)%3];
   sum[dst]+=f*v[8*src+6];sum[dst+1]+=f*v[8*src+7];
   if(step<6)for(let c=0;c<3;c++)sum[dst+2+c]+=f*(step?colorMean[4*src+c]:rgb[4*src+c]);
  }
  for(let i=0;i<N;i++){
   if(!degree[i])continue;
   const q=i*8,d=i*5,f=1/degree[i];
   for(let c=0;c<2;c++)if(stage===2||c===0)v[q+6+c]+=.61*(sum[d+c]*f-v[q+6+c]);
   if(step<6)for(let c=0;c<3;c++){
    const k=4*i+c;
    if(!step)colorMean[k]=rgb[k];
    colorMean[k]+=.62*(sum[d+c+2]*f-colorMean[k]);
    if(step===5)rgb[k]=Math.min(255,Math.max(0,Math.round(rgb[k]+.58*(rgb[k]-colorMean[k]))));
   }
  }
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
 replace('float detailRough=0.;',`float hostRough=.58;
 if(skinColor.a>.5){
  // Rest-space tissue relief with a distance cutoff to prevent sparkling.
  vec3 p=bioPos;float footprint=max(length(dFdx(p)),length(dFdy(p)));
  float detail=1.-smoothstep(.003,.016,footprint);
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
  float t=smoothstep(.29,.86,-pos.z),wave=creatureMotion.w*2.3-3.1*t;
  float turn=t*(.12*sin(wave)+clamp(creatureMotion.z,0.,1.)*.16*sin(creatureMotion.y-2.8*t)+bodyPose.y*.21);
  mat2 R=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
  if(rigActiveV26==1){
   mat4 root=rigBonesV26[1];
   mat4 body=mixRigV26(root,rigBonesV26[2],smoothstep(.92,1.12,y));
   body=mixRigV26(body,rigBonesV26[3],smoothstep(1.1,1.28,y));
   body=mixRigV26(body,rigBonesV26[4],smoothstep(1.25,1.42,y));
   float head=human?smoothstep(1.53,1.67,y):smoothstep(1.31,1.57,y)*smoothstep(.18,.56,pos.z);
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
    leg=mixRigV26(leg,mixRigV26(rigBonesV26[16],rigBonesV26[20],side),1.-smoothstep(human?.41:.34,human?.64:.56,y));
    leg=mixRigV26(leg,mixRigV26(rigBonesV26[17],rigBonesV26[21],side),.58*(1.-smoothstep(.065,.285,y)));
    vec3 rest=human?vec3(0.):vec3(0.,-.18,(side-.5)*.32+.07);
    leg[3].xyz+=(mat3(root)-mat3(leg))*rest;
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
 return src+'\n'+decodeHost42+'\n'+loadHost42+'\n';
}
module.exports={patch,decodeHost42};
