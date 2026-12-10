'use strict';
// Shared pose math; no new binary asset. Only cosmetic objects use these transforms.
function freezerAttachmentV34(o,x,z,now){
 const angle=-1.57*partProgressV34(o.partStatesV34?.[0],now*1000),h=storageHingePoseV34(o,-.53,STORAGE_ART_V34.freezer.front,angle),c=Math.cos(h.rot),s=Math.sin(h.rot);
 return {x:h.x+x*c+z*s,z:h.z-x*s+z*c,rot:h.rot};
}
const RACK_MODES_V34=[
 {name:'CORE SWITCH',status:'SYS ONLINE',diagnostic:'백본 연결 정상 · 패킷 교환 중',kind:'flow'},
 {name:'THERMAL CONTROL',status:'THERMAL ALERT',diagnostic:'열 부하 92% · 냉각 계통 확인 필요',kind:'thermal'},
 {name:'BIO-SIGNAL ARCHIVE',status:'ACCESS RESTRICTED',diagnostic:'격리 생체 신호 보관소 · 접근 거부',kind:'pulse'},
 {name:'RECOVERY NODE',status:'LINK LOST',diagnostic:'포트 응답 없음 · 복구 대기',kind:'fault'},
 {name:'SPECIMEN ANALYSIS',status:'TRANSFER ACTIVE',diagnostic:'검체 데이터 분석 · 전송 중',kind:'scan'}
];
function rackIdentityV34(f,index){const n=Math.max(0,index|0),mode=(n+f*2)%RACK_MODES_V34.length;return {...RACK_MODES_V34[mode],mode,id:String.fromCharCode(65+f)+'-NODE-'+String(n+1).padStart(3,'0')};}
function rackTraceV34(mode,frame){const t=frame%12,points=[];if(mode===0){for(let j=0;j<10;j++)points.push([-.45+j*.10,-.17,.065,.13+.22*((j+t)%5)/4]);}
 else if(mode===1){for(let j=0;j<10;j++)points.push([-.45+j*.10,-.23,.063,.16+.31*Math.abs(Math.sin(j*.8+t*.52))]);}
 else if(mode===2){for(let j=0;j<12;j++){const p=(j+t)%12,y=p===5?.25:p===6?-.20:p===7?.13:0;points.push([-.46+j*.082,y,.077,.026]);}}
 else if(mode===3){for(let j=0;j<8;j++)if((j*7+t*3)%11<4)points.push([-.43+j*.12,((j%3)-1)*.16,.10,.045]);}
 else {points.push([-.46+t*.083,0,.025,.48]);for(let j=0;j<4;j++)points.push([0,-.19+j*.12,.91,.012]);}return points;}
function initRackTracesV34(){
 const mat=addMat('rackDiagnosticV35',[.09,.52,.40,1],-1,false);Object.assign(asset.mats[mat],{rough:.7,metal:0,emit:[.08,.34,.23],strength:.8});
 for(let mode=0;mode<5;mode++)for(let frame=0;frame<12;frame++){const v=[],ix=[];for(const [x,y,w,h] of rackTraceV34(mode,frame)){const n=v.length/8;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])v.push(x+a*w/2,y+b*h/2,0,0,0,1,(a+1)/2,(b+1)/2);ix.push(n,n+1,n+2,n,n+2,n+3);}gpu['rackTraceV35_'+mode+'_'+frame]=makeMesh(v,ix,mat);}
}
function rackPanelV34(identity){
 const k='rackPanelV35_'+identity.id;if(gpu[k])return k;
 const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');
 g.fillStyle='#101c20';g.fillRect(0,0,256,96);g.strokeStyle='#52646a';g.lineWidth=3;g.strokeRect(2,2,252,92);g.fillStyle='#c1c9c5';g.font='bold 21px monospace';g.fillText(identity.id,10,25);g.font='bold 15px monospace';g.fillText(identity.name,10,49,236);g.font='14px monospace';g.fillStyle='#89baae';g.fillText(identity.status,10,77,236);
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 const m=addMat(k,[.66,.76,.72,1],textures.push(tex)-1,true);perfV28.textureBytes+=Math.ceil(c.width*c.height*16/3);gpu[k]=makeMesh([-.5,-.5,0,0,0,1,0,1,.5,-.5,0,0,0,1,1,1,.5,.5,0,0,0,1,1,0,-.5,.5,0,0,0,1,0,0],[0,1,2,0,2,3],m);return k;
}
function indexRackDetailsV34(objects,f){let n=0;for(const o of objects)if(o.k==='serverrack'){o.rackIdentityV34=rackIdentityV34(f,n++);o.rackPanelV34=rackPanelV34(o.rackIdentityV34);}}
function rackVisualV34(o,B,now,q){
 const info=o.rackIdentityV34;if(!info)return;
 const w=(B.max[0]-B.min[0])*o.sc[0],h=(B.max[1]-B.min[1])*o.sc[1],z=B.max[2]*o.sc[2],x=(B.min[0]+B.max[0])*.5*o.sc[0],base=o.y+B.min[1]*o.sc[1];
 q(o.rackPanelV34,x,base+h*.91,z+.014,w*.79,h*.105,.015);
 const frame=Math.floor(now*(o.eggOnV33?12:5)+info.mode*3)%12;
 q('rackTraceV35_'+info.mode+'_'+frame,x,base+h*.73,z+.018,w*.73,h*.092,.012);
 if(info.mode===1&&o.eggOnV33&&Math.floor(now*3)%5===0)q('propSparkV34',x+w*.31,base+h*.57,z+.035,.026,.055,.020,now*3);
}
// Transform the existing creature archive mesh into a compact fetal pose, preserving detailed geometry.
function specimenVertexV34(p,n,group,weight){
 const side=p[0]<0?-1:1,blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
 const bend=(v,pivot,a)=>{const y=v[1]-pivot[1],z=v[2]-pivot[2],c=Math.cos(a),s=Math.sin(a);return [v[0],pivot[1]+y*c-z*s,pivot[2]+y*s+z*c];};
 let v=p.slice(),N=n.slice();const rotate=(pivot,a)=>{v=bend(v,pivot,a);N=bend(N,[0,0,0],a);};
 if(group>.5&&group<1.5){const knee=1.94*(1-smooth((p[1]-.46)/.18));rotate([side*.145,.54,.035],knee);rotate([side*.12,.99,0],-1.52);}
 else if(group>1.5&&group<2.5){const elbow=1.48*(1-smooth((p[1]-1.02)/.20));rotate([side*.30,1.12,.04],elbow);rotate([side*.225,1.48,.035],-1.12);v[0]*=.76;rotate([0,.99,0],.65);}
 else {rotate([0,.99,0],.65*smooth((p[1]-.85)/.30));if(p[1]>1.57)rotate([0,1.57,.03],.30);}
 const w=clamp(weight);if(group>.5&&group<2.5){v=blend(p,v,Math.max(.85,w));N=blend(n,N,Math.max(.85,w));}
 const len=Math.hypot(...N)||1;return {p:v,n:N.map(x=>x/len)};
}
function initSpecimenV34(meta,buf,start){
 const key=['infected3L2','infected2L2','infected3L1','infected2L1'].find(k=>meta.models[k]);if(!key)return;
 const model=meta.models[key],prepared=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const [mat,vo,io] of model.parts){const v=new Float32Array(buf.slice(start+vo[0],start+vo[0]+vo[1])),ix=new Uint32Array(buf.slice(start+io[0],start+io[0]+io[1]));
  for(let j=0;j<v.length;j+=8){const p=Array.from(v.slice(j,j+3)),n=Array.from(v.slice(j+3,j+6)),a=specimenVertexV34(p,n,v[j+6],v[j+7]);for(let i=0;i<3;i++){v[j+i]=a.p[i];v[j+3+i]=a.n[i];lo[i]=Math.min(lo[i],a.p[i]);hi[i]=Math.max(hi[i],a.p[i]);}}
  prepared.push({mat,v,ix});
 }
 const scale=hi.map((x,i)=>Math.max(.001,x-lo[i]));const parts=[];
 for(const {mat,v,ix} of prepared){for(let j=0;j<v.length;j+=8){for(let i=0;i<3;i++){v[j+i]=(v[j+i]-lo[i])/scale[i]-.5;v[j+3+i]*=scale[i];}const len=Math.hypot(v[j+3],v[j+4],v[j+5])||1;for(let i=3;i<6;i++)v[j+i]/=len;}
  const original=asset.mats[mat],id=asset.mats.length,shade=original.name==='bio_skin'?[.40,.54,.48,1]:original.name==='bio_bone'?[.56,.66,.60,1]:original.name==='bio_eye'?[.025,.12,.10,1]:[.17,.27,.24,1];
  asset.mats.push({...original,col:shade,rough:Math.max(.45,original.rough),metal:0,emit:[.018,.032,.025],strength:.5});parts.push(...makeMesh(v,ix,id));
 }
 if(parts.length){gpu.specimenV35=parts;asset.models.specimenV35={min:[-.5,-.5,-.5],max:[.5,.5,.5]};}
 // Clear the original opaque placeholder inside the capsule; retain transparent wall and all frame geometry.
 const cryo=meta.models.cryotube;if(!cryo)return;const cx=(cryo.min[0]+cryo.max[0])/2,cz=(cryo.min[2]+cryo.max[2])/2,w=cryo.max[0]-cryo.min[0],d=cryo.max[2]-cryo.min[2],h=cryo.max[1]-cryo.min[1];let removed=0;const shell=[];
 for(let j=0;j<cryo.parts.length;j++){const [mat,vo,io]=cryo.parts[j],m=asset.mats[mat],v=new Float32Array(buf.slice(start+vo[0],start+vo[0]+vo[1])),ix=new Uint32Array(buf.slice(start+io[0],start+io[0]+io[1])),groups=storageComponentsV34(v,ix);
  const glass=/glass|liquid|fluid/i.test(m.name)||m.col[3]<.8;
  if(glass){const id=asset.mats.length;asset.mats.push({...m,col:[m.col[0]*.70,m.col[1]*.85,m.col[2]*.85,Math.min(m.col[3],.25)],emit:[0,0,0],strength:0});shell.push({...gpu.cryotube[j],mat:id});continue;}
  const keep=[];for(const g of groups){const central=g.min[0]>cx-w*.38&&g.max[0]<cx+w*.38&&g.min[2]>cz-d*.36&&g.max[2]<cz+d*.36&&g.min[1]>cryo.min[1]+h*.10&&g.max[1]<cryo.max[1]-h*.10&&g.max[1]-g.min[1]>h*.18;if(central){removed+=g.tri.length;continue;}for(const k of g.tri)keep.push(ix[k],ix[k+1],ix[k+2]);}
  if(keep.length===ix.length)shell.push(gpu.cryotube[j]);else if(keep.length)shell.push(...makeMesh(v,keep,mat));
 }if(shell.length)gpu.cryotube=shell;console.log('SPECIMEN ARCHIVE',key,'triangles',parts.reduce((s,p)=>s+p.count/3,0),'removed placeholder triangles',removed);
}
if(typeof module==='object'&&module.exports)module.exports={rackIdentityV34,rackTraceV34,specimenVertexV34};
