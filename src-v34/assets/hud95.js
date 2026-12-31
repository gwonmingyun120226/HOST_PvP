'use strict';
const h95=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hudSet95(el,html){if(el&&el.dataset.h95!==html){el.innerHTML=html;el.dataset.h95=html}}
function hudText95(el,value){if(el&&el.textContent!==String(value??'')){el.textContent=String(value??'');delete el.dataset.h95}}
const hudKey95=(key,label)=>'<span class="hudKey95"><kbd>'+h95(key)+'</kbd><span>'+h95(label)+'</span></span>';
const hudKeys95=entries=>entries.map(([k,v])=>hudKey95(k,v)).join('');
const hudPills95=values=>values.filter(Boolean).map(x=>'<span class="hudPill95">'+h95(x)+'</span>').join('');
const hudHead95=(name,value='')=>'<div class="hudHead95"><strong>'+h95(name)+'</strong>'+(value!==''?'<span>'+h95(value)+'</span>':'')+'</div>';
const hudSub95=(s,detail=false)=>s?'<div class="hudSub95'+(detail?' hudExtra95':'')+'">'+h95(s)+'</div>':'';
const hudRow95=(name,value='',sub='',detail=false,done=false)=>'<div class="hudRow95'+(detail?' hudExtra95':'')+(done?' hudDone95':'')+'"><div class="hudRowHead95"><span>'+h95(name)+'</span>'+(value!==''?'<b>'+h95(value)+'</b>':'')+'</div>'+hudSub95(sub)+'</div>';
function hudMeter95(name,n,total){n=Number(n)||0;total=Number(total)||0;const pct=total>0?Math.max(0,Math.min(100,Math.round(n/total*100))):0;return '<div class="hudMeter95"><div class="hudRowHead95"><span>'+h95(name)+'</span><b>'+h95(n)+' / '+h95(total)+'</b></div><div class="hudTrack95"><i style="width:'+pct+'%"></i></div></div>'}
const hudGrid95=(...items)=>'<div class="hudGrid95">'+items.join('')+'</div>';
const hudSection95=(title,content,value='',kind='')=>'<section class="hudSection95 '+h95(kind)+'">'+hudHead95(title,value)+content+'</section>';
const hudAction95=(content)=>'<div class="hudActions95">'+content+'</div>';
function hudPrompt95(text){const words=String(text||'').replace(/^상호작용\s*\|\s*/,'').trim();if(!words)return '';const m=words.match(/^([A-Z0-9]+(?:\s*\/\s*[A-Z0-9]+)*)\s*·\s*(.+)$/);return m?hudKey95(m[1],m[2]):h95(words)}
const HUD_KEYS95={
 common:[['WASD','이동'],['SHIFT','달리기'],['C','웅크리기'],['SPACE','점프'],['L','손전등'],['E','상호작용'],['V','획득'],['TAB','임무 상세'],['ESC','메뉴']],
 extra:[['W+C→SPACE','슬라이드 홉'],['T','저지'],['F','백신'],['G','버리기'],['Q / Z','승강기'],['1–3','아이템 선택'],['M','HUD'],['R','화질'],['H','사운드']],
 coop:[['A / D','붙잡힘 탈출'],['X','구조·치료'],['Y','운반'],['B','자가 치료'],['4 / SHIFT+4','위치·위험'],['5','협동'],['6','비상 복구'],['K','승리 단말'],['P / 7–0 / U','인증']], 
 hunter:[['WASD','이동'],['SHIFT','달리기'],['C','웅크리기'],['SPACE','점프·슈퍼점프'],['E','공격'],['T','능력'],['Q / Z','승강기'],['TAB','임무 상세'],['ESC','메뉴']],
 spectator:[['1','자유 비행'],['2','감염체 시점'],['3','생존자 시점'],['[ / ]','생존자 전환'],['WASD','이동'],['SPACE','상승'],['C','하강'],['SHIFT','가속'],['ESC','메뉴']]
};
if(typeof module==='object'&&module.exports)module.exports={h95,hudSet95,hudText95,hudKey95,hudKeys95,hudPills95,hudHead95,hudSub95,hudRow95,hudMeter95,hudGrid95,hudSection95,hudAction95,hudPrompt95,HUD_KEYS95};
