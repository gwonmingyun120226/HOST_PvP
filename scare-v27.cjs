(function v27(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('IMPACT SCARE · V27'))return;if(!html.includes('SKELETAL MOTION · V26'))throw Error('V26 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V27 anchor '+a.slice(0,100));html=html.replace(a,()=>b);}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function modelHash(){let a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a);return sha(html.slice(a,b));}
const before=modelHash();
const timing=`const IMPACT_V27=Object.freeze({approachEnd:.50,holdEnd:1.02,strikeStart:1.02,strikeEnd:1.15,coverStart:1.145,black:1.20,end:2.05});
function strikeV27(t){return ease((t-IMPACT_V27.strikeStart)/(IMPACT_V27.strikeEnd-IMPACT_V27.strikeStart));}
function coverV27(t){return ease((t-IMPACT_V27.coverStart)/(IMPACT_V27.black-IMPACT_V27.coverStart));}
function mouthCoverV27(t){let r=2+106*coverV27(t);return 'radial-gradient(circle farthest-corner at 50% 50%,#000 0%,#000 '+r+'%,#17120d '+(r+1.8)+'%,#070605 '+(r+4)+'%,transparent '+(r+9)+'%)';}
function scareAudioV27(c,prev){
 if(!c.growl&&prev<.22&&c.t>=.22){c.growl=true;noiseSfx(.25,.023,90,550);beep(58,42,.27,.025,0,'triangle');}
 if(!c.struck&&prev<IMPACT_V27.strikeStart&&c.t>=IMPACT_V27.strikeStart){c.struck=true;noiseSfx(.19,.12,240,3400);beep(340,95,.15,.065,0,'triangle');beep(105,42,.20,.075,0,'triangle');}
 if(!c.contact&&prev<IMPACT_V27.strikeEnd&&c.t>=IMPACT_V27.strikeEnd){c.contact=true;noiseSfx(.12,.08,120,1300);beep(65,30,.20,.07,0,'triangle');}
}
`;
H('const SCARE_DURATION=2.05;', 'const SCARE_DURATION=2.05;\n'+timing);
H('blend=ease((t-.06)/.66),duck=.80*blend,attack=.52*blend,grab=ease((t-.22)/.58)','blend=ease((t-.035)/.465),duck=.80*blend,attack=.52*blend,grab=ease((t-.18)/.38)');
H('let extension=ease((t-.82)/.40)*(.36+.64*ease((t-1.24)/.30))','let extension=strikeV27(t)');
H('let contact=ease((t-1.22)/.28),minimum=Math.max(bound+.16,tipZ+(.17-.125*contact)),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.04)/.80));','let minimum=Math.max(bound+.16,mz+.18),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.035)/.465));');
H("m.wind=1.2;toneSfx('scare');","m.wind=1.2;noiseSfx(.12,.018,100,650);");
const s=html.indexOf('function advanceScare(dt){'),e=html.indexOf('return c.t>=SCARE_DURATION;}',s);if(s<0||e<s)throw Error('Advance scare missing');
const advance=`function advanceScare(dt){let c=scare,prev=c.t;c.t+=dt;let q=scareFrame(c),aim=ease(c.t/.30),diff=delta(c.angle,c.a,TAU);
 p.a=wrap(c.a+diff*aim,TAU);let faceDist=Math.max(.055,q.distance-q.mz),facePitch=Math.atan2(q.my-crouchY,faceDist);
 p.a=wrap(p.a+Math.atan2(q.mx,faceDist)*aim,TAU);pitch=c.pitch+(facePitch-c.pitch)*aim;
 // The mouth axis remains camera-targeted; camera reaction occurs only as it reaches the viewer.
 let hit=coverV27(c.t)*(1-ease((c.t-1.23)/.13));pitch+=.026*hit;
 scareAudioV27(c,prev);
 let fx=$('scarefx');if(c.t>=IMPACT_V27.black){fx.style.opacity='1';fx.style.background='#000';}
 else if(c.t>=IMPACT_V27.coverStart){fx.style.opacity='1';fx.style.background=mouthCoverV27(c.t);}
 else{fx.style.opacity=String(.09*ease(c.t/.28));fx.style.background='radial-gradient(ellipse,transparent 47%,#08070666 82%,#000 100%)';}
 return c.t>=SCARE_DURATION;}`;
html=html.slice(0,s)+advance+html.slice(e+'return c.t>=SCARE_DURATION;}'.length);
// Modest optical approach, with no flashing or extra HUD elements.
H('let projection=perspective(w/h),inShaft=','let projection=perspective(w/h);if(scare){let zoom=1+.085*ease(scare.t/.50);projection[0]*=zoom;projection[5]*=zoom;}let inShaft=');
H("SKELETAL MOTION · V26","IMPACT SCARE · V27");
if(!server.includes("version:26,build:'26.0'"))throw Error('V26 health missing');
server=server.replace("version:26,build:'26.0'","version:27,build:'27.0'").replace('joints:24','joints:24,scare:27,strikeSeconds:0.13,blackAt:1.20');
if(modelHash()!==before)throw Error('V26 model data changed');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
// Verify the actual functions inserted into the client for 30, 60, 144 Hz and a 15 FPS fallback.
// Keep server recovery time unchanged at 2.05 s.
const c={ease:t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},events:[],noiseSfx:()=>{},beep:()=>{}};
vm.createContext(c);vm.runInContext(timing+'\nthis.timing=IMPACT_V27;this.strike=strikeV27;this.cover=coverV27;this.mask=mouthCoverV27;this.audio=scareAudioV27;',c);
if(c.strike(1.02)!==0||c.strike(1.15)!==1||Math.abs(c.strike(1.085)-.5)>1e-8||c.cover(1.2)!==1||!c.mask(1.2).includes('#000 108%'))throw Error('Timing assertions');
let tests=[];for(let fps of [15,30,60,144]){let prev=0,v=0,frames=0,state={};for(let j=0;j<=Math.ceil(2.05*fps);j++){let t=j/fps,q=c.strike(t);if(q<v-1e-9)throw Error('Nonmonotonic strike');if(q>0&&q<1)frames++;state.t=t;c.audio(state,prev);prev=t;v=q;}if(!state.growl||!state.struck||!state.contact)throw Error('Missing audio cue');tests.push({fps,strikeFrames:frames});}
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V27 stage 5: strike 1.02-1.15s (130ms), full black 1.20s, total 2.05s; camera-targeted V24 jaw retained; timing tests '+JSON.stringify(tests)+'; V26 assets unchanged '+before+'; JS syntax OK');
})();
