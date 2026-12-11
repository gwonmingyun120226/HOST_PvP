'use strict';
// V41.3: source-space, length-preserving tail unfolding, independent original UVs.
(function(){
const P=[[.12,.30,-.34],[.075,.25,-.425],[-.04,.222,-.463],[-.16,.215,-.45],[-.27,.185,-.425],[-.36,.160,-.35],[-.412,.137,-.25],[-.426,.122,-.15],[-.415,.124,-.05],[-.389,.136,.05],[-.354,.149,.15],[-.324,.148,.25],[-.313,.132,.325]];
const LEGS=[[[.015,.60,.18],[-.022,.32,.15],[-.032,.16,.28]],[[.32,.60,.18],[.372,.32,.15],[.38,.14,.277]],[[.025,.43,-.20],[-.045,.24,-.25],[-.053,.09,-.194]],[[.32,.43,-.19],[.36,.23,-.18],[.385,.045,-.109]]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const D=P.slice(1).map((p,i)=>sub(p,P[i])),L=D.map(norm),A=[0];for(const l of L)A.push(A.at(-1)+l);const total=A.at(-1),Q=[P[0].slice()];
for(let i=0;i<D.length;i++){const d=D[i],f=A[i]/total,th=-.42*Math.exp(-f*7)+.14*Math.sin(f*Math.PI),h=Math.hypot(d[0],d[2]),q=Q[i];Q.push([q[0]+Math.sin(th)*h,q[1]+d[1],q[2]-Math.cos(th)*h]);}
const T=pts=>pts.map((p,i)=>{const d=sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]),l=Math.hypot(d[0],d[2]);return [d[0]/l,d[2]/l];});
const U=T(P),V=T(Q),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
function closest(r,a,d){const off=sub(r,a),t=clamp(dot(off,d)/dot(d,d),0,1),x=off[0]-t*d[0],y=off[1]-t*d[1],z=off[2]-t*d[2];return [x*x+y*y+z*z,t];}
const legD=LEGS.map(l=>[sub(l[1],l[0]),sub(l[2],l[1])]);
function rigStage4V413(p,n,uv){
 if(p.length!==266137*3||n.length!==p.length||uv.length!==266137*2)throw Error('Stage4 input shape');
 const count=p.length/3,verts=new Float32Array(count*8),weights=new Float32Array(count*6),bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];let tailVertices=0,fullTail=0;
 for(let i=0;i<count;i++){
  const j=i*3,r=[p[j],p[j+1],p[j+2]],o=i*8,k=i*6;let best=Infinity,si=0,t=0;
  for(let a=0;a<D.length;a++){const q=closest(r,P[a],D[a]);if(q[0]<best){best=q[0];si=a;t=q[1];}}
  const f=(A[si]+t*L[si])/total,rad=.145*(1-f)+.053*f,w=sm(.025,.18,f)*(1-sm(rad,rad+.04,Math.sqrt(best)))*(1-sm(.29,.39,r[1])*(1-sm(.13,.35,f)));
  let x=r[0],y=r[1],z=r[2],nx=n[j],ny=n[j+1],nz=n[j+2];
  if(w>0){const a=mix(P[si],P[si+1],t),b=mix(Q[si],Q[si+1],t),u=mix(U[si],U[si+1],t),v=mix(V[si],V[si+1],t),un=norm(u),vn=norm(v),co=dot(u,v)/(un*vn),sn=(u[0]*v[1]-u[1]*v[0])/(un*vn),dx=x-a[0],dz=z-a[2];
   x+=(b[0]+co*dx-sn*dz-x)*w;y+=(b[1]+y-a[1]-y)*w;z+=(b[2]+sn*dx+co*dz-z)*w;
   const ox=nx,oz=nz;nx+=(co*ox-sn*oz-ox)*w;nz+=(sn*ox+co*oz-oz)*w;
   if(w>.01)tailVertices++;if(w>.99)fullTail++;
  }
  const nl=Math.hypot(nx,ny,nz)||1;verts.set([(x-.17)*1.4,y*1.4,z*1.4,nx/nl,ny/nl,nz/nl,uv[i*2],uv[i*2+1]],o);
  let sum=0;for(let a=0;a<4;a++){const l=LEGS[a],d=legD[a],d0=closest(r,l[0],d[0])[0],d1=closest(r,l[1],d[1])[0],front=a<2,side=a%2;
   const radius=front?.108:.102,root=1-sm(l[0][1]-.10,l[0][1]+.035,r[1]),sideW=side?sm(.145,.245,r[0]):1-sm(.10,.20,r[0]),legW=(1-sm(radius,radius+.075,Math.sqrt(Math.min(d0,d1))))*root*sideW*(1-w);
   weights[k+a]=legW;sum+=legW;
  }
  if(sum>1)for(let a=0;a<4;a++)weights[k+a]/=sum;
  weights[k+4]=w;weights[k+5]=f;
  for(let a=0;a<3;a++){bounds[a]=Math.min(bounds[a],verts[o+a]);bounds[a+3]=Math.max(bounds[a+3],verts[o+a]);}
 }
 return {verts,weights,bounds,tailVertices,fullTail,sourceTailLength:total,tailTip:Q.at(-1)};
}
if(typeof module!=='undefined'&&module.exports)module.exports={rigStage4V413};else globalThis.HOST_STAGE4_RIG_V413=rigStage4V413;
})();