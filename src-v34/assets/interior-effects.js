'use strict';
// Cosmetic room interaction, no gameplay rewards or electrical damage.
function drawerTravelV34(slot){return [.67,.55,.44][Math.max(0,Math.min(2,slot|0))];}
const PROP_DOCS_V34={
 filing:['인사·격리 보고서','기록 번호 07 / 보안 등급 C','야간 근무 인원 전원 소집.','물류 구역의 이상 소음은 아직 확인되지 않았다.','다음 교대까지 출입 기록을 보존할 것.'],
 desk:['야간 근무 메모','교대 근무 기록','보조 전력이 불안정하다.','연구 구역에서 마지막 교신이 끊겼다.'],
 bench:['검체 실험 기록','연구 기록 12','냉각 장치 압력 저하.','검체 온도 기록이 누락되었다.'],
 workbench:['시설 정비 기록','정비 요청 04','변압기 점검 보류.','보조 회로를 다시 확인할 것.'],
 table_low:['찢어진 메모','개인 기록','돌아오지 마.'],
 counter:['식당 기록','급식 일정','비상 상황으로 배식이 중지되었다.']
};
const PROP_ELECTRIC_V34=new Set(['transformer','generator','panel','pump','console','serverrack','screens','wallscreen','cryotube','tankSmall','hood','freezer','vending']);
function propEffectKindV34(k){return PROP_DOCS_V34[k]?'document':PROP_ELECTRIC_V34.has(k)?'electric':'motion';}
function activatePropVisualV34(o,now){
 o.visualStartV34=now;
 if(PROP_DOCS_V34[o.k]){
  let panel=document.getElementById('propDocumentV34');
  if(!panel){panel=document.createElement('div');panel.id='propDocumentV34';Object.assign(panel.style,{position:'fixed',right:'5%',top:'19%',width:'min(320px,42vw)',padding:'18px',background:'#e1d9c4',color:'#272a2a',border:'2px solid #a09886',boxShadow:'0 12px 40px #0009',zIndex:'30',font:'14px/1.65 sans-serif',whiteSpace:'pre-line',pointerEvents:'none'});document.body.append(panel);}
  panel.textContent=PROP_DOCS_V34[o.k].join('\n\n')+'\n\nE · 문서 넣기';panel.style.display=o.eggOnV33?'block':'none';panel.dataset.until=String(now+8500);
 }
}
function initPropVisualV34(){
 for(const [name,color,emit] of [['propPaperV34',[.83,.80,.66,1],null],['propInkV34',[.15,.17,.18,1],null],['propTrayV34',[.25,.29,.30,1],null],['propSparkV34',[1,.80,.28,1],[2.3,1.2,.16]],['propBlueV34',[.55,.85,1,1],[1.4,2.0,2.6]],['propLedV34',[.17,.91,.49,1],[.25,1.6,.60]],['propRedV34',[.9,.12,.08,1],[1.3,.08,.04]],['propCupV34',[.30,.39,.43,1],null]]){
  const mat=addMat(name,color,-1,!!emit);if(emit){asset.mats[mat].emit=emit;asset.mats[mat].strength=1.7;}gpu[name]=boxMesh(mat);
 }
}
function propTransformV34(o){
 if(!o.eggOnV33&&!o.visualStartV34)return o;
 if(['chair','chair_dine','ivstand'].includes(o.k)){const k=o.eggOnV33?1:0;return {...o,x:o.x+.08*k*Math.sin(o.rot),z:o.z+.08*k*Math.cos(o.rot),rot:o.rot+.16*k};}
 if(o.k==='sofa'||o.k==='optable'){const u=Math.max(0,1-(performance.now()-(o.visualStartV34||0))/520);return {...o,y:o.y+.018*u*Math.sin(u*9)};}
 return o;
}
function propVisualObjectsV34(objects,now){
 const panel=document.getElementById('propDocumentV34');
 if(panel&&(performance.now()>Number(panel.dataset.until)||scare||medWake||liftRide||!running))panel.style.display='none';
 const out=[];
 for(const o of objects){
  if(!o||o.crateV34||!asset.models[o.k]||Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5))>13)continue;
  const B=asset.models[o.k],height=(B.max[1]-B.min[1])*o.sc[1],top=o.y+B.max[1]*o.sc[1],depth=(B.max[2]-B.min[2])*o.sc[2],front=Math.max(.15,depth/2),age=now-(o.visualStartV34||-1000)/1000;
  const q=(k,x,y,z,w,h,d,rot=0)=>out.push({k,x:o.x+x*Math.cos(o.rot)+z*Math.sin(o.rot),z:o.z-x*Math.sin(o.rot)+z*Math.cos(o.rot),y,rot:o.rot+rot,sc:[w,h,d]});
  if(['desk','bench','workbench','table','table_low','counter'].includes(o.k)){q('propPaperV34',-.15,top+.012,0,.19,.015,.25,.1);q('propCupV34',.14,top+.045,-.03,.075,.085,.075);}
  if(o.eggOnV33&&PROP_DOCS_V34[o.k]){
   const u=Math.min(1,Math.max(0,age*4)),y=o.k==='filing'?o.y+height*.68:top+.025,z=o.k==='filing'?front+.15*u:front*.45;
   if(o.k==='filing')q('propTrayV34',0,y-.04,z,.28,.055,.22);
   q('propPaperV34',0,y,z,.21,.014,.27,-.08);for(let j=0;j<4;j++)q('propInkV34',0,y+.009,z-.075+j*.045,.15,.004,.009,-.08);
  }
  if(PROP_ELECTRIC_V34.has(o.k)&&o.visualStartV34){
   q(o.eggOnV33?'propLedV34':'propRedV34',0,o.y+height*.72,front+.015,.065,.055,.026);
   if(['transformer','generator','panel','pump'].includes(o.k)&&age>=0&&age<.65){
    for(let j=0;j<9;j++){const t=age*12+j*1.73,fade=1-age/.65,rad=.06+.20*age;
     q(j%3?'propSparkV34':'propBlueV34',Math.sin(t)*rad,o.y+height*.78+.12*Math.sin(t*1.4)-age*.12,front+.05+Math.abs(Math.cos(t))*rad,.008+.015*fade,.035+.09*fade,.009,t);
    }
   }
  }
  if(o.eggOnV33&&o.k==='vending')q('propPaperV34',0,o.y+height*.20,front+.06,.09,.026,.10);
  if(o.eggOnV33&&['crate','cratestack','medcab','freezer'].includes(o.k))q('propTrayV34',0,o.y+height*.58,front+.12,.23,.04,.22);
 }
 return out;
}
if(typeof module==='object'&&module.exports)module.exports={drawerTravelV34,propEffectKindV34};
