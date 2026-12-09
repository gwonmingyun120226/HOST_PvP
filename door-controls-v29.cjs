(function installV29(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js'),wp=path.join(__dirname,'world.js');
let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('DOOR CONTROL · V29'))return;if(!html.includes('FINAL OPTIMIZATION · V28'))throw Error('V28 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V29 client anchor '+a.slice(0,100));html=html.replace(a,()=>b);}
function S(a,b){if(server.split(a).length!==2)throw Error('V29 server anchor '+a.slice(0,100));server=server.replace(a,()=>b);}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),worldHash=hash(fs.readFileSync(wp)),modelHash=()=>hash(html.slice(html.indexOf('>',html.indexOf('<script id="model-data"'))+1,html.indexOf('</script>',html.indexOf('<script id="model-data"')))),before=modelHash();
// Side is the physical face of the door, not the direction the leaf slides.
// On the normal rings the door is centered at the rendered wall, on complex decks it sits in the grid cell.
function doorPanelV29(r,a,side){
 let s=a.y0===1?-1:1,plane=r.complex?a.doorY+.5:6.5+s*1.51;
 let x=a.doorX+.5-s*.82,y=plane+side*(r.complex?.585:.345);
 // Keep the panel on the opposite side of the moving leaf. In irregular rooms, prefer a clear approach.
 if(r.complex){let row=Math.floor(y),col=Math.floor(x),other=a.doorX+.5+s*.82;
 if(r.grid[row]?.[col]===1&&r.grid[row]?.[Math.floor(other)]!==1)x=other;}
 return {x,y,side};
}
const helper=doorPanelV29.toString();
H('function focusRef(o,ring){',helper+'\nfunction focusRef(o,ring){if(o.doorRoom)return null;if(o.panelRoom){let rr=o.panelRoom,i=ring.rooms.indexOf(rr);if(i<0||rr.broken||rr.kind==="hall")return null;let q=doorPanelV29(ring,rr,o.panelSide);return {type:"door",ref:rr,i,x:q.x,y:q.y,panelSide:q.side,key:"door:"+i+":"+q.side};}');
H("if(a.kind!=='hall')add('door',a.doorX+.5,r.complex?a.doorY-6:s*1.51,s<0?0:Math.PI,.5,.5,.5,0,{doorRoom:a});",`if(a.kind!=='hall'){
 add('door',a.doorX+.5,r.complex?a.doorY-6:s*1.51,s<0?0:Math.PI,.5,.5,.5,0,{doorRoom:a});
 for(let side of [-1,1]){let q=doorPanelV29(r,a,side),x=q.x,z=q.y-6.5,ref={panelRoom:a,panelSide:side};
 // Fixed backplate, inset face and luminous push-button. The front projects away from the wall.
 add('doorpanelcase29',x,z,0,.32,.39,.068,1.02,ref);
 add('doorpanelface29',x,z+side*.045,0,.268,.324,.040,1.02,ref);
 add('doorpanellamp29',x,z+side*.079,0,.192,.194,.045,1.045,{...ref,panelLamp:true});
 add('doorpanelstripe29',x,z+side*.071,0,.15,.026,.024,.914,ref);
 }
 }`);
H('function initExtras(){rackMesh();',`function initExtras(){rackMesh();
 for(let [name,c,metal,lit] of [['doorpanelcase29',[.095,.12,.14,1],.60,false],['doorpanelface29',[.22,.25,.26,1],.32,false],['doorpanellamp29',[.77,.095,.055,1],0,true],['doorpanelstripe29',[.63,.59,.42,1],.1,false]]){let id=addMat(name,c,-1,lit);asset.mats[id].metal=metal;asset.mats[id].rough=.47;gpu[name]=boxMesh(id);}
 `);
H('gl.uniform4fv(U.base,m.col);','gl.uniform4fv(U.base,o.panelLamp?(o.panelRoom.broken?[.56,.35,.065,1]:o.panelRoom.open?[.08,.76,.35,1]:[.80,.12,.055,1]):m.col);');
H("t0.ref.open?'E · 문 닫기':'E · 문 열기'","t0.ref.open?'E · 버튼을 눌러 문 닫기':'E · 버튼을 눌러 문 열기'");
H('focus:t?{type:t.type,i:t.i,item:t.item||false,f:p.f}:null','focus:t?{type:t.type,i:t.i,item:t.item||false,f:p.f,panelSide:t.panelSide}:null');
S('function target(r,p,focus){',helper+'\nfunction target(r,p,focus){');
S("if(type==='door'&&a.kind!=='hall'&&!a.broken)t={type,a,x:a.doorX+.5,y:a.y0===1?4.98:8.02};","if(type==='door'&&a.kind!=='hall'&&!a.broken&&[1,-1].includes(focus.panelSide)){let q=doorPanelV29(ring,a,focus.panelSide);t={type,a,x:q.x,y:q.y,panelSide:q.side};}");
S("if(!t)return null;let dx=delta(t.x,p.x,ring.size),dy=t.y-p.y,d=Math.hypot(dx,dy);","if(!t)return null;if(t.type==='door'){let plane=ring.complex?t.a.doorY+.5:6.5+(t.a.y0===1?-1:1)*1.51;if((p.y-plane)*t.panelSide<-.06)return null;}let dx=delta(t.x,p.x,ring.size),dy=t.y-p.y,d=Math.hypot(dx,dy);");
S("if(a.open&&r.players.some(q=>q.f===p.f&&Math.floor(q.x)===a.doorX&&Math.floor(q.y)===a.doorY))return;","if(a.open&&r.players.some(q=>q.f===p.f&&q.life>0&&!q.escaped&&Math.floor(q.x)===a.doorX&&Math.floor(q.y)===a.doorY))return message(p,'문 사이에 사람이 있습니다. 잠시 물러나세요.');");
H('d.version!==28','d.version!==29');
H('V28 서버가 아닙니다.','V29 서버가 아닙니다.');
H('FINAL OPTIMIZATION · V28','DOOR CONTROL · V29');
S("version:28,build:'28.0'","version:29,build:'29.0'");S('optimization:28','optimization:28,doorControls:29');
if(modelHash()!==before||hash(fs.readFileSync(wp))!==worldHash)throw Error('Model or world changed');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
const w=require(wp)(),start=server.indexOf('function target(r,p,focus){'),end=server.indexOf('function ',start+9);
let ctx={};vm.createContext(ctx);vm.runInContext(helper+'\n'+server.slice(start,end)+'\nthis.check=target;',ctx);
let doors=0,tests=0,nearChecks=0;
for(let r of w.rings)for(let a of r.rooms){if(a.kind==='hall')continue;doors++;let i=r.rooms.indexOf(a),plane=r.complex?a.doorY+.5:6.5+(a.y0===1?-1:1)*1.51;
 for(let side of [-1,1]){let q=doorPanelV29(r,a,side);
 if(!Number.isFinite(q.x)||!Number.isFinite(q.y)||Math.abs(q.x-(a.doorX+.5))<.7||Math.sign(q.y-plane)!==side)throw Error('Panel placement '+r.n+' '+i);
 // Test the exact server target validator at a reachable point facing each fixed panel.
 let found=null;for(let d of [.45,.65,.85,1.05,1.25])for(let off of [0,-.25,.25,-.5,.5]){let p={f:a.f,x:q.x+off,y:q.y+side*d};if(w.solid(p.f,p.x,p.y))continue;p.a=Math.atan2(q.y-p.y,w.delta(q.x,p.x,r.size));if(ctx.check({w,locks:new Set()},p,{type:'door',i,f:a.f,panelSide:side})){found=p;break;}}
 if(!found)throw Error('No accessible door panel '+r.n+' '+i+' '+side+' '+JSON.stringify(q));nearChecks++;
 let was=a.open,broken=a.broken,cell=r.grid[a.doorY][a.doorX];
 for(let state of [false,true]){a.open=state;r.grid[a.doorY][a.doorX]=state?0:4;if(!ctx.check({w,locks:new Set()},found,{type:'door',i,f:a.f,panelSide:side}))throw Error('Panel unavailable when '+state);tests++;}
 a.broken=true;if(ctx.check({w,locks:new Set()},found,{type:'door',i,f:a.f,panelSide:side}))throw Error('Broken panel accepted');a.broken=broken;a.open=was;r.grid[a.doorY][a.doorX]=cell;
 }}
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V29: '+doors+' ordinary doors, '+nearChecks+' fixed control panel faces, '+tests+' open/closed server targeting tests; broken controls rejected; world and model hashes unchanged; JS syntax OK');
})();
