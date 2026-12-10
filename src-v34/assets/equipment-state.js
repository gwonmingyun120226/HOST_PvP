'use strict';
function drawerMaskV34(s){return Number.isInteger(s.drawerMask)?s.drawerMask&7:(1<<Math.max(0,Math.min(3,s.openLevel||0)))-1;}
function drawerIsOpenV34(s,i){return Number.isInteger(i)&&i>=0&&i<3&&!!(drawerMaskV34(s)&(1<<i));}
function toggleDrawerV34(s,i){if(!Number.isInteger(i)||i<0||i>2)return null;s.drawerMask=drawerMaskV34(s)^(1<<i);s.openLevel=[0,1,2].filter(j=>drawerIsOpenV34(s,j)).length;s.open=!!s.drawerMask;s.searched=true;return drawerIsOpenV34(s,i);}
function partProgressV34(state,now){if(!state)return 0;const t=Math.max(0,Math.min(1,(now-state.at)/460)),u=t*t*(3-2*t);return state.from+(Number(state.open)-state.from)*u;}
function togglePartV34(o,i,now){o.partStatesV34??={};const old=o.partStatesV34[i],open=!old?.open;o.partStatesV34[i]={open,from:partProgressV34(old,now),at:now};o.activePartV34=i;o.selectedOpenV34=open;o.eggOnV33=Object.values(o.partStatesV34).some(s=>s.open);return open;}
if(typeof module==='object'&&module.exports)module.exports={drawerMaskV34,drawerIsOpenV34,toggleDrawerV34,partProgressV34,togglePartV34};
