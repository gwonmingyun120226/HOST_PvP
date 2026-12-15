'use strict';
// Shared player locomotion: deterministic gravity, grounded jump, crouch-release hop.
const HOP_GRAVITY_V34=9.81, HOP_RELEASE_V34=.20, HOP_BUFFER_V34=.14, HOP_COST_V34=12;
function resetHopV34(p){p.vault58=0;p.jumpZ=0;p.slideHop=0;p.hopV34={vz:0,charge:false,crouch:false,release:0,request:0,boost:0,dx:0,dy:0};}
function hopStateV34(p){if(!p.hopV34)resetHopV34(p);return p.hopV34;}
function hopEventV34(p,kind){
 const h=hopStateV34(p);
 if(kind==='crouch_on'){h.crouch=true;if(h.vz===0)h.charge=true;}
 else if(kind==='crouch_off'){if(h.crouch&&h.charge)h.release=HOP_RELEASE_V34;h.crouch=false;}
 else if(kind==='jump')h.request=HOP_BUFFER_V34;
}
function stepHopV34(p,dt,input,baseSpeed,hunter=false,stage=0){
 const h=hopStateV34(p),support=Math.max(0,Number(input.support)||0),wasAir=p.jumpZ>support+.0001||h.vz>0;
 dt=Math.max(0,Math.min(.15,dt));
 if(!!input.crouch!==h.crouch)hopEventV34(p,input.crouch?'crouch_on':'crouch_off');
 if(h.crouch&&!wasAir)h.charge=true;
 const f=Number(input.forward)||0,s=Number(input.side)||0,len=Math.hypot(f,s)||1;
 const dx=(Math.cos(p.a)*f-Math.sin(p.a)*s)/len,dy=(Math.sin(p.a)*f+Math.cos(p.a)*s)/len;
 p.vault58=Math.max(0,(p.vault58||0)-dt);
 // Probe settled cargo only. The standard swept move still checks every wall.
 if(!hunter&&!wasAir&&!h.crouch&&f>0&&h.request<=0&&!p.vault58&&input.probe58){
  const ahead=input.probe58(dx,dy);
  const rise=ahead-support;
  if(rise>.025&&rise<=.58&&ahead<=.58){
   h.vz=Math.sqrt(2*HOP_GRAVITY_V34*(rise+.035));
   p.vault58=rise>.36?.41:0;
  }
 }
 let jumped=false,boosted=false,landed=false;
 if(h.request>0&&!wasAir&&(!h.crouch||!h.charge||h.request<=dt)){
  const canBoost=!h.crouch&&h.charge&&h.release>0&&f>0&&p.stam>=HOP_COST_V34;
  h.vz=hunter?3.80:3.95;
  if(canBoost){h.vz=hunter?4.0:4.15;h.boost=.60;h.dx=dx;h.dy=dy;p.stam-=HOP_COST_V34;boosted=true;}
  h.charge=false;h.release=0;h.request=0;jumped=true;
 }
 if(h.request>0)h.request=Math.max(0,h.request-dt);
 h.release=Math.max(0,h.release-dt);if(!h.crouch&&h.release===0)h.charge=false;
 if(wasAir||h.vz>0){
  const z=p.jumpZ+h.vz*dt-.5*HOP_GRAVITY_V34*dt*dt;
  h.vz-=HOP_GRAVITY_V34*dt;p.jumpZ=Math.max(support,z);
  if(z<=support&&h.vz<0){p.jumpZ=support;h.vz=0;landed=true;}
 }
 const weight=Math.min(1,h.boost/.60);p.slideHop=weight;
 const cap=hunter?7.2:6.4,boostSpeed=Math.max(baseSpeed,cap*(.66+.34*weight));
 let vx=dx*baseSpeed,vy=dy*baseSpeed;
 if(h.boost>0){vx=vx*.18+h.dx*boostSpeed*.82;vy=vy*.18+h.dy*boostSpeed*.82;h.boost=Math.max(0,h.boost-dt);}
 return {dx:vx*dt,dy:vy*dt,jumped,boosted,landed};
}
function stopHopBoostV34(p){if(p.hopV34)p.hopV34.boost=0;p.slideHop=0;}
if(typeof module==='object'&&module.exports)module.exports={resetHopV34,hopStateV34,hopEventV34,stepHopV34,stopHopBoostV34,HOP_COST_V34};
