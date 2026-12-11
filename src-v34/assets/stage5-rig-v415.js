'use strict';
(function(){
const chains=[[[.15,.53,.20],[.205,.215,.35],[.22,.10,.36]],[[.145,.53,.20],[.20,.215,.35],[.215,.10,.36]],[[.13,.45,.04],[.25,.225,.10],[.26,.10,.08]],[[.125,.45,.04],[.245,.225,.10],[.255,.10,.08]],[[.13,.49,-.16],[.20,.28,-.18],[.25,.10,-.33]],[[.125,.49,-.16],[.19,.28,-.18],[.245,.10,-.33]]].map((c,k)=>c.map(v=>[(k%2?1:-1)*v[0],v[1],v[2]]));
const P=[[0,.44,-.24],[0,.38,-.34],[0,.29,-.415],[0,.19,-.445],[.01,.10,-.43]],S=1.65,F=.09;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const sub=(a,b)=>a.map((x,k)=>x-b[k]),dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0),len=a=>Math.hypot(...a),mix=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
const D=P.slice(1).map((p,k)=>sub(p,P[k])),L=D.map(len),Q=[P[0].slice()],A=[0];
for(let k=0;k<L.length;k++){const a=.52-.08*k,q=Q[k];Q.push([q[0]+D[k][0],q[1]-Math.sin(a)*Math.hypot(D[k][1],D[k][2]),q[2]-Math.cos(a)*Math.hypot(D[k][1],D[k][2])]);A.push(A[k]+L[k]);}
const total=A.at(-1),directions=pts=>pts.map((p,k)=>{const d=sub(pts[Math.min(k+1,pts.length-1)],pts[Math.max(0,k-1)]),l=Math.hypot(d[1],d[2]);return [d[1]/l,d[2]/l];}),U=directions(P),V=directions(Q);
function near(r,a,d){const o=sub(r,a),t=clamp(dot(o,d)/dot(d,d),0,1),e=sub(o,d.map(x=>x*t));return [dot(e,e),t];}
const CD=chains.map(c=>[sub(c[1],c[0]),sub(c[2],c[1])]);
function rigStage5V415(p,n,uv,inds){
 const count=p.length/3;if(count!==264252||n.length!==p.length||uv.length!==count*2||inds.length!==1503918)throw Error('Stage5 source shape');
 const verts=new Float32Array(count*8),weights=new Float32Array(count*6),legCounts=Array(6).fill(0);let tailVertices=0;
 function keep(i){const x=p[3*i],y=p[3*i+1],z=p[3*i+2];if(y>=F)return true;if(y<.073)return false;return chains.some(c=>{const f=c[2];return ((x-f[0])/.067)**2+((z-(f[2]+.028))/.09)**2<1;});}
 const mask=new Uint8Array(count);for(let i=0;i<count;i++)mask[i]=keep(i)?1:0;
 const kept=[];for(let i=0;i<inds.length;i+=3){const a=inds[i],b=inds[i+1],c=inds[i+2];if(a>=count||b>=count||c>=count)throw Error('Stage5 index');if(mask[a]&&mask[b]&&mask[c])kept.push(a,b,c);}
 for(let i=0;i<count;i++){
  const j=i*3,k=i*6,o=i*8,r=[p[j],p[j+1],p[j+2]];let x=r[0],y=r[1],z=r[2],nx=n[j],ny=n[j+1],nz=n[j+2];
  let best=Infinity,si=0,t=0;for(let a=0;a<D.length;a++){const q=near(r,P[a],D[a]);if(q[0]<best){best=q[0];si=a;t=q[1];}}
  const f=(A[si]+t*L[si])/total,w=smooth(.04,.30,f)*(1-smooth(.07,.12,Math.sqrt(best)))*(1-smooth(.065,.13,Math.abs(x)));
  if(w>0){const a=mix(P[si],P[si+1],t),b=mix(Q[si],Q[si+1],t),u=mix(U[si],U[si+1],t),v=mix(V[si],V[si+1],t),ul=len(u),vl=len(v),co=dot(u,v)/(ul*vl),sn=(u[0]*v[1]-u[1]*v[0])/(ul*vl),dy=y-a[1],dz=z-a[2];y+=(b[1]+co*dy-sn*dz-y)*w;z+=(b[2]+sn*dy+co*dz-z)*w;const oy=ny,oz=nz;ny+=(co*oy-sn*oz-oy)*w;nz+=(sn*oy+co*oz-oz)*w;if(w>.05&&mask[i])tailVertices++;}
  const nl=Math.hypot(nx,ny,nz)||1;verts.set([x*S,Math.max(0,y-F)*S,z*S,nx/nl,ny/nl,nz/nl,uv[i*2],uv[i*2+1]],o);
  let sum=0;for(let a=0;a<6;a++){const c=chains[a],d=CD[a],side=a%2?1:-1,dist=Math.sqrt(Math.min(near(r,c[0],d[0])[0],near(r,c[1],d[1])[0]));const ww=(1-smooth(.058,.105,dist))*(1-smooth(c[0][1]-.07,c[0][1]+.045,r[1]))*smooth(.065,.14,r[0]*side)*(1-w);weights[k+a]=ww;sum+=ww;if(ww>.25&&mask[i])legCounts[a]++;}if(sum>1)for(let a=0;a<6;a++)weights[k+a]/=sum;
 }
 const bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];for(const i of kept)for(let a=0;a<3;a++){const v=verts[i*8+a];bounds[a]=Math.min(bounds[a],v);bounds[a+3]=Math.max(bounds[a+3],v);}
 return {verts,weights,indices:Uint32Array.from(kept),bounds,legCounts,tailVertices,sourceTailLength:total,tailTip:Q.at(-1),removedTriangles:(inds.length-kept.length)/3};
}
if(typeof module!=='undefined'&&module.exports)module.exports={rigStage5V415};else globalThis.HOST_STAGE5_RIG_V415=rigStage5V415;
})();
