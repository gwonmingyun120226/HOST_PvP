'use strict';
// Cosmetic room interaction, no gameplay rewards or electrical damage.
function drawerTravelV34(slot){return .26;}
const PROP_DOCS_V34={
 filing:['인사·격리 보고서','기록 번호 07 / 보안 등급 C','야간 근무 인원 전원 소집.','물류 구역의 이상 소음은 아직 확인되지 않았다.','다음 교대까지 출입 기록을 보존할 것.'],
 desk:['야간 근무 메모','교대 근무 기록','보조 전력이 불안정하다.','연구 구역에서 마지막 교신이 끊겼다.'],
 bench:['검체 실험 기록','연구 기록 12','냉각 장치 압력 저하.','검체 온도 기록이 누락되었다.'],
 workbench:['시설 정비 기록','정비 요청 04','변압기 점검 보류.','보조 회로를 다시 확인할 것.'],
 table_low:['찢어진 메모','개인 기록','돌아오지 마.'],
 counter:['식당 기록','급식 일정','비상 상황으로 배식이 중지되었다.']
};
const PROP_ELECTRIC_V34=new Set(['transformer','generator','panel','pump','console','serverrack','screens','wallscreen','cryotube','tankSmall','hood','freezer','vending']);
function propEffectKindV34(k){return PROP_DOCS_V34[k]?'document':PROP_ELECTRIC_V34.has(k)?'electric':['crate','cratestack','shelf','lockerrow','medcab'].includes(k)?'storage':'motion';}
function activatePropVisualV34(o,now){
 o.visualStartV34=now;
 const record=recordV34(o.k,p.f,o.x,o.z,o.recordIndexV34||0);
 if(record){
  let panel=document.getElementById('propDocumentV34');
  if(!panel){panel=document.createElement('div');panel.id='propDocumentV34';Object.assign(panel.style,{position:'fixed',right:'5%',top:'19%',width:'min(320px,42vw)',padding:'18px',background:'#e1d9c4',color:'#272a2a',border:'2px solid #a09886',boxShadow:'0 12px 40px #0009',zIndex:'30',font:'14px/1.65 sans-serif',whiteSpace:'pre-line',pointerEvents:'none'});document.body.append(panel);}
  panel.textContent=record.join('\n\n')+'\n\nE · 닫기';panel.style.display=o.eggOnV33?'block':'none';panel.dataset.until=String(now+8500);
 }
}
function initPropVisualV34(){
 const materials={};for(const [key,v] of Object.entries(PROP_MATERIALS_V34)){const id=addMat('detail34_'+key,v.color,-1,false);Object.assign(asset.mats[id],{rough:v.rough,metal:v.metal,emit:v.emit||[0,0,0],strength:v.emit?1.65:1});materials[key]=id;}
 for(const [name,parts] of Object.entries(propGeometryV34()))gpu[name]=Object.entries(parts).flatMap(([key,g])=>makeMesh(g.v,g.ix,materials[key]));
}
function propTransformV34(o){
 if(!o.eggOnV33&&!o.visualStartV34)return o;
 if(['chair','chair_dine','ivstand'].includes(o.k)){const k=o.eggOnV33?1:0;return {...o,x:o.x+.08*k*Math.sin(o.rot),z:o.z+.08*k*Math.cos(o.rot),rot:o.rot+.16*k};}
 if(o.k==='sofa'||o.k==='optable'){const u=Math.max(0,1-(performance.now()-(o.visualStartV34||0))/520);return {...o,y:o.y+.018*u*Math.sin(u*9)};}
 return o;
}
const PROP_CLUTTER_V34=new Set(['desk','bench','workbench','table','table_low','counter']);
const PROP_STORAGE_V34=new Set(['crate','cratestack','shelf','lockerrow','medcab','freezer']);
function propVisualObjectsV34(objects,now){
 const panel=document.getElementById('propDocumentV34');
 if(panel&&(performance.now()>Number(panel.dataset.until)||scare||medWake||liftRide||!running))panel.style.display='none';
 const out=[];
 for(const o of objects){
  if(!o||o.crateV34||!asset.models[o.k]||(!o.visualStartV34&&!PROP_CLUTTER_V34.has(o.k)))continue;const ddx=delta(o.x,p.x,rings[p.f].size),ddy=o.z-(p.y-6.5),d2=ddx*ddx+ddy*ddy;if(d2>100)continue;
  const B=asset.models[o.k],height=(B.max[1]-B.min[1])*o.sc[1],top=o.y+B.max[1]*o.sc[1],depth=(B.max[2]-B.min[2])*o.sc[2],front=B.max[2]*o.sc[2],age=now-(o.visualStartV34||-1000)/1000;
  const q=(k,x,y,z,w,h,d,rot=0)=>out.push({k,x:o.x+x*Math.cos(o.rot)+z*Math.sin(o.rot),z:o.z-x*Math.sin(o.rot)+z*Math.cos(o.rot),y,rot:o.rot+rot,sc:[w,h,d],cosmeticV34:true});
  if(d2<49&&PROP_CLUTTER_V34.has(o.k)){q('propPaperV34',-.15,top+.009,0,.19,.024,.25,.1);q('propCupV34',.14,top+.043,-.03,.075,.085,.075);}
  if(o.visualStartV34&&PROP_DOCS_V34[o.k]){
   const u=ease(Math.min(1,Math.max(0,age*3.5))),open=o.eggOnV33?u:1-u;
   if(open>.015){const filing=o.k==='filing',y=filing?o.y+height*.68:top+.02,z=filing?front-.10+.30*open:front*.45;
    if(filing)q('propTrayV34',0,y-.027,z,.34,.075,.32);
    q('propPaperV34',-.018,y+.004,z-.017,.23,.028,.26,-.06);
    q('propPaperV34',.013,y+.016,z+.025*open,.22,.021,.28,-.13*open);
   }
  }
  if(PROP_ELECTRIC_V34.has(o.k)&&o.visualStartV34){
   q(o.eggOnV33?'propLedV34':'propRedV34',.065,o.y+height*.72,front+.018,.058,.058,.042);q('propSwitchV34',-.064,o.y+height*.72,front+.018,.075,.095,.042,o.eggOnV33?0:Math.PI);
   if(['transformer','generator','panel','pump'].includes(o.k)&&age>=0&&age<.65){
    for(let j=0;j<7;j++){const t=j*2.399,life=.32+j%3*.12,fade=1-age/life;if(fade<=0)continue;
     const rad=.025+.52*age,dy=(.45+(j%4)*.30)*age-1.9*age*age;
     q(j%3?'propSparkV34':'propBlueV34',Math.sin(t)*rad,o.y+height*.78+dy,front+.025+Math.abs(Math.cos(t))*rad,.045*fade+.006,.095*fade+.018,.04*fade+.005,t+age*5);
    }
   }
  }
  if(o.visualStartV34&&o.k==='vending'){const u=storageOpenV34(o.eggOnV33,age);if(u>.02)q('inspectTokenV34',0,o.y+height*.20+.065*Math.sin(Math.PI*u),front+.11*u,.046,.018,.046,u*1.8);}
  if(o.visualStartV34&&PROP_STORAGE_V34.has(o.k)&&!['crate','cratestack'].includes(o.k)){
   const u=storageOpenV34(o.eggOnV33,age);
   if(u>.02){let y=o.y+height*.58,z=front-.08+.27*u; q('propTrayV34',0,y,z,.29,.08,.28);q('propPaperV34',-.045,y+.052,z,.13,.018,.17,-.13);q(o.k==='medcab'?'pickupInjectorV34':'pickupCapsuleV34',.065,y+.062+.04*Math.sin(Math.PI*u),z,.052,.05,.11,.4);}
  }
  if(o.visualStartV34&&['chair','chair_dine','ivstand','sofa','optable'].includes(o.k)&&o.eggOnV33){} 
 }
 return out;
}
// Replace the original closed decorative crate only while inspecting; original collision is unchanged.
function expandStoragePropsV34(objects,now){
 const out=[];
 for(const o of objects){
  if(!o.visualStartV34||!['crate','cratestack'].includes(o.k)){out.push(o);continue;}
  const u=storageOpenV34(o.eggOnV33,now-o.visualStartV34/1000),B=asset.models[o.k];if(u<.015||!B){out.push(o);continue;}
  const w=(B.max[0]-B.min[0])*o.sc[0],d=(B.max[2]-B.min[2])*o.sc[2],h=(B.max[1]-B.min[1])*o.sc[1],x0=(B.min[0]+B.max[0])*.5*o.sc[0],z0=(B.min[2]+B.max[2])*.5*o.sc[2],base=o.y+B.min[1]*o.sc[1],co=Math.cos(o.rot),si=Math.sin(o.rot),height=o.k==='cratestack'?h*.54:h;
  const put=(k,x,y,z,sx,sy,sz,rot=0)=>out.push({k,x:o.x+(x+x0)*co+(z+z0)*si,z:o.z-(x+x0)*si+(z+z0)*co,y,rot:o.rot+rot,sc:[sx,sy,sz],propParentV34:o});
  if(o.k==='cratestack'){put('inspectCrateBodyV34',0,base+(h-height)*.5,0,w,h-height,d);put('inspectCrateLidV34',0,base+h-height,0,w,h-height,d);}
  const cy=base+h-height*.50;put('inspectCrateBodyV34',0,cy,0,w,height,d);
  put('inspectPackingV34',0,cy+.02,0,w*.75,height*.70,d*.73);
  put('pickupCapsuleV34',-.09*w,cy+height*.24+.06*Math.sin(Math.PI*u),.03*d,w*.17,height*.15,d*.34,.45);
  put('propPaperV34',.16*w,cy+height*.26,.10*d,w*.35,.022,d*.48,-.18);
  put('inspectCrateLidV34',0,cy+height*.48+.13*u,-d*.68*u,w,height,d,.28*u);
 }
 return out;
}
if(typeof module==='object'&&module.exports)module.exports={drawerTravelV34,propEffectKindV34};

