'use strict';
// A bounded set of reusable local-space effects; no per-frame geometry or texture upload.
const ACTIVE_EQUIPMENT_V34=new Set(['generator','transformer','pump','cryotube','tankSmall','hood','bench']);
function equipmentMotionV34(kind,age,w,h,d,front,cx=0,cz=0){
 const list=[],put=(k,x,y,z,W,H,D,rot=0)=>list.push({k,x,y,z,w:W,h:H,d:D,rot}),t=Math.max(0,age),ramp=Math.min(1,t/.36),phase=x=>((x%1)+1)%1;
 if(['generator','transformer','pump'].includes(kind)){
  // Two short arcs around the terminals, with flowing luminous pulses rather than random flashing.
  const y=h*(kind==='generator'?.65:.79),span=w*.52;
  put('equipmentArcV34',cx,y,front+.028,span,.12*h,.045,0);
  for(let j=0;j<3;j++){const u=phase(t*.85+j/3),x=cx+(u-.5)*span;put('equipmentPulseV34',x,y+.035*h*Math.sin(u*12),front+.048,.055,.045,.028);}
  put('equipmentRotorV34_'+Math.floor(phase(t*2.5)*8),cx-w*.29,h*.40,front+.018,.18*w,.18*h,.025);
 }else if(kind==='cryotube'||kind==='tankSmall'){
  // Ascending bubbles through the existing translucent enclosure, with a slow scanning band.
  for(let j=0;j<6;j++){let u=phase(t*(.34+j*.019)+j*.163),ang=j*2.399+t*.5;put('equipmentBubbleV34',cx+Math.sin(ang)*w*.19,h*(.18+.65*u),cz+Math.cos(ang)*d*.19,.021+.009*(j%3),.027+.009*(j%3),.022);}
  put('equipmentScanV34',cx,h*(.22+.52*(.5+.5*Math.sin(t*1.8))),cz,w*.58,.018,d*.57);
  put('equipmentPulseV34',cx,h*.86,front+.012,.05,.035,.024);
 }else if(kind==='hood'){
  put('equipmentRotorV34_'+Math.floor(phase(t*2.1)*8),cx,h*.85,front+.018,w*.20,h*.14,.025);
  for(let j=0;j<4;j++){let u=phase(t*.62+j*.25);put('equipmentAirV34',cx+(j-1.5)*w*.13,h*(.38+.35*u),front-.055,.014,.07+.035*Math.sin(Math.PI*u),.012);}
  put('equipmentScanV34',cx,h*.62,front-.05,w*.61,.017,.045);
 }else if(kind==='bench'){
  const u=.5+.5*Math.sin(t*2.8);
  put('equipmentVialV34',cx+w*.12,h+.067+.018*u,cz+d*.10,.075,.125,.075,t*.85);
  put('equipmentVialV34',cx+w*.24,h+.050,cz-d*.08,.064,.100,.064,-.15);
  put('equipmentScanV34',cx+w*.12,h+.03+.09*u,cz+d*.10,.13,.012,.13);
 }
 return list.map(o=>({...o,h:o.h*(.8+.2*ramp)}));
}
if(typeof module==='object'&&module.exports)module.exports={equipmentMotionV34,ACTIVE_EQUIPMENT_V34};
