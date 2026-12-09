(function install(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V15 anchor missing or ambiguous: '+a.slice(0,100));return s.replace(a,()=>b);};
if(read('HOST_PvP.html').includes('CINEMATIC HIGH BAY · V15'))return;
require('./apply-v141.cjs');
function expandWarehouse(r,f){
 if(f!==3)return r;
 const cut=r.warehouse[1],extra=124;
 for(let y=0;y<13;y++)r.grid[y].splice(cut,0,...Array(extra).fill(y===0||y===12?1:0));
 for(let a of r.rooms){if(a.x0>=cut){a.x0+=extra;a.x1+=extra;a.doorX+=extra;}else if(a.x1>cut)throw Error('Warehouse expansion overlaps a room');}
 for(let s of r.spots)if(s.x>=cut)s.x+=extra;
 for(let o of r.decor)if(o.x>=cut)o.x+=extra;
 r.size+=extra;r.warehouse[1]+=extra;
 r.lifts=[40.5,136.5];
 for(let [row,y] of [2,4,8,10].entries()){
  let x=cut+2,end=cut+extra-2;
  const clear=i=>{let d=i-cut;return d%16<3||(d+row*3)%11<2;};
  while(x<end){
   if(clear(x)){x++;continue;}
   let len=(!clear(x+1)&&x+1<end)?2:1;
   for(let j=0;j<len;j++)r.grid[y][x+j]=2;
   r.racks.push({x:x+len/2,y:y+.5,len,variant:(x+y+row)%4});
   x+=len;
  }
 }
 return r;
}
const mapPatch=s=>exact(exact(s,'function build(){',expandWarehouse.toString()+'\nfunction build(){'),'if(f===1||f===3)return enhanceDeck(irregularDeck(c,f),f);','if(f===1||f===3)return expandWarehouse(enhanceDeck(irregularDeck(c,f),f),f);');
let html=mapPatch(read('HOST_PvP.html')),world=mapPatch(read('world.js')),server=read('server.js');
html=exact(html,'HIGH BAY RESEARCH · V14.1','CINEMATIC HIGH BAY · V15');
html=exact(html,"'HIGH BAY / AISLE '+(i+1)","'HIGH BAY / AISLE '+(i+1)");
html=exact(html,'[38,48,58,68,75].entries()','[38,48,58,68,75,86,110,134,158,182].entries()');
html=exact(html,'let light=addMat(\'shaft_light\',[.12,.58,.85,1],-1,true);',"let light=addMat('shaft_light',[.61,.79,.92,1],-1,true);");
html=exact(html,"add('shaftlight',x+.5,y-6,0,1.5,.04,.13,H-.045);add('shaftbox',x+.5,y-6,0,1.6,.09,.22,H-.02);","add('shaftlight',x+.5,y-6,0,1.5,.04,.13,H-.065);add('shaftbox',x+.5,y-6,0,1.6,.09,.22,H+.005);");
html=exact(html,"pallet:addMat('rack_pallet',[.22,.16,.10,1])","pallet:addMat('rack_pallet',[.22,.16,.10,1]),label:addMat('rack_label',[.75,.73,.63,1]),ink:addMat('rack_label_ink',[.09,.11,.12,1])");
html=exact(html,"for(let zf of [-.36,.36])box('tape',x,y+.08+h*.70,zf,.10,.055,.008);","for(let zf of [z-.328,z+.328]){box('tape',x,y+.08+h*.70,zf,.10,.055,.006);box('label',x+.08,y+.08+h*.35,zf,.11,.07,.008);for(let j=0;j<3;j++)box('ink',x+.08,y+.08+h*.35+.018*(j-1),zf+Math.sign(zf-z)*.005,.076,.006,.002);}");
html=exact(html,"asset.mats[mats.steel].metal=.6;asset.mats[mats.rail].metal=.4;","asset.mats[mats.steel].metal=.68;asset.mats[mats.steel].rough=.46;asset.mats[mats.rail].metal=.52;asset.mats[mats.rail].rough=.52;for(let k of ['carton','carton2','pallet'])asset.mats[mats[k]].rough=.88;");
html=exact(html,"uniform int pickPass;uniform vec3 pickColor;","uniform int pickPass;uniform vec3 pickColor;uniform int surfaceKind;uniform vec2 baySpan;");
html=exact(html,"blackout pickPass pickColor alarmLight alarmPos'.split","blackout pickPass pickColor alarmLight alarmPos surfaceKind baySpan'.split");
html=exact(html,"i1('exterior',o.exterior?1:0);gl.uniform4fv(U.base,m.col);","i1('exterior',o.exterior?1:0);i1('surfaceKind',/^rack_(carton|pallet)/.test(m.name)?2:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/^(buildingwall|buildingceil|shaft_steel|rack_upright|rack_rail|k_(wall|trim|frame|pipe|ceil|gunmetal)|drawer)/.test(m.name)?1:0);gl.uniform4fv(U.base,m.col);");
html=exact(html,"glossy?Math.max(.035,m.rough*.15):m.rough","glossy?Math.max(.18,m.rough*.68):m.rough");
html=exact(html,"vec3 v=normalize(cam-wp);float d=length(cam-wp);","float grain=0.;if(surfaceKind>0){float coarse=noise3(local*vec3(3.,4.,3.));float micro=noise3(local*vec3(83.,95.,83.));float streak=noise3(local*vec3(65.,5.,65.));grain=coarse-.5;float wear=surfaceKind==2?(.77+.29*coarse+.10*micro):(.70+.42*coarse+.11*micro+.09*streak);b.rgb*=wear;float hh=(micro-.5)*.0008+(streak-.5)*.0015;vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8)n=normalize(n-(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8));}vec3 v=normalize(cam-wp);float d=length(cam-wp);");
html=exact(html,"float flick=1.-blackout*.32;vec3 lightColor=vec3(.64,.72,.84)*flick;vec3 col=b.rgb*(.02+.024*max(dot(n,u),0.))*flick;","bool bay=rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y;float flick=1.-blackout*.32;vec3 lightColor=(bay?vec3(.98,.86,.70):vec3(.72,.84,1.))*flick;float contact=mix(.54,1.,smoothstep(.025,.47,local.y));vec3 col=b.rgb*(.035+.048*max(dot(n,u),0.))*flick*contact;");
html=exact(html,"float rr=max(.035,rough);","float rr=clamp(rough+grain*.24,.055,.96);");
html=exact(html,"float center=floor(local.x/1.5)*1.5+.75+float(k)*1.5;for(int j=0;j<2;j++){float side=j==0?-.43:.43;","float center=bay?floor((local.x-1.5)/4.)*4.+1.5+float(k)*4.:floor(local.x/1.5)*1.5+.75+float(k)*1.5;for(int j=0;j<3;j++){if(!bay&&j==2)continue;float side=bay?(float(j)-1.)*5.:(j==0?-.43:.43);");
html=exact(html,"side))+uu*1.91;","side))+uu*(bay?3.28:1.91);");
html=exact(html,"float att=1.1/(.22+l2);","float att=(bay?3.2:1.35)/(.35+l2);");
html=exact(html,"else{col+=lightColor*att*(b.rgb*(1.-metal*.78)*ndl*.30+fres(f0,max(dot(v,h),0.))*spec*(1.4+metal*2.8));}","else{float alpha=rr*rr,alpha2=alpha*alpha;float den=ndh*ndh*(alpha2-1.)+1.;float D=alpha2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));vec3 F=fres(f0,max(0.,dot(v,h)));vec3 sp=D*G*F/max(.025,4.*ndv*ndl);col+=lightColor*att*(b.rgb*(1.-metal*.76)*ndl*.48+min(sp,vec3(6.))*ndl*.86);}");
html=exact(html,"float fog=blackout>.5?0.:1.-exp(-d*.008);col=mix(col,vec3(.012,.018,.028),fog);","float fog=blackout>.5?0.:1.-exp(-d*(bay?.020:.012));col=mix(col,bay?vec3(.030,.027,.023):vec3(.018,.027,.042),fog);");
html=exact(html,"f1('rad',R);v3('accent',","f1('rad',R);gl.uniform2f(U.baySpan,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);v3('accent',");
html=exact(html,"c+=glow*.58;float vign=1.-.20","c+=glow*.72;float vign=1.-.15");
server=exact(server,"version:14,build:'14.1',maps:mapProof","version:15,build:'15.0',maps:mapProof");
server=exact(server,"racks:r.racks?.length||0,complex:!!r.complex","racks:r.racks?.length||0,warehouse:r.warehouse||null,complex:!!r.complex");
new vm.Script(world);new vm.Script(server);for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);}
const mod={exports:{}};vm.runInNewContext(world,{module:mod});const w=mod.exports();
const a0=html.indexOf('const cfg='),b0=html.indexOf('let blackoutUntil=',a0),ctx={performance:{now:()=>0}};vm.createContext(ctx);vm.runInContext(html.slice(a0,b0)+'\nbuild();globalThis.r=rings;',ctx);
for(let f=0;f<4;f++){
 let r=w.rings[f],c=ctx.r[f];for(let key of ['size','lifts','racks','warehouse'])if(JSON.stringify(r[key])!==JSON.stringify(c[key]))throw Error('Client/server map mismatch '+f+' '+key);
 if(f===3&&JSON.stringify(r.grid)!==JSON.stringify(c.grid))throw Error('Warehouse collision mismatch');
}
let r=w.rings[3],n=r.size,g=r.grid;
const share=(r.warehouse[1]-r.warehouse[0])/n;
if(share<.49||share>.53||r.racks.length<180||g.some(row=>row.length!==n))throw Error('Warehouse coverage invalid');
for(let q of r.racks)for(let x=Math.round(q.x-q.len/2);x<Math.round(q.x+q.len/2);x++)if(g[Math.floor(q.y)][x]!==2)throw Error('Missing rack collision');
let q=[[Math.floor(r.lifts[0]),6]],seen=new Set([6*n+q[0][0]]);
for(let i=0;i<q.length;i++)for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let x=q[i][0]+dx,y=q[i][1]+dy,k=y*n+x;if(x<0||x>=n||y<0||y>=13||seen.has(k)||![0,4].includes(g[y][x]))continue;seen.add(k);q.push([x,y]);}
for(let x of r.lifts)if(!seen.has(6*n+Math.floor(x)))throw Error('Lift disconnected');
for(let a of r.rooms)if(!seen.has((a.y0===1?5:7)*n+a.doorX))throw Error('Room disconnected '+a.kind);
for(let s of r.spots.filter(s=>s.item))if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has((Math.floor(s.y)+dy)*n+Math.floor(s.x)+dx)))throw Error('Item disconnected '+s.item);
let placed=[];const sceneCode=html.slice(html.indexOf('function buildComplexShell'),html.indexOf('function buildScene')),vctx={asset:{models:{}},Math,makeSign:a=>a};vm.createContext(vctx);vm.runInContext(sceneCode+';globalThis.shell=buildComplexShell;globalThis.props=buildDeckProps;',vctx);vctx.shell(r,(...a)=>placed.push(a));vctx.props(r,(...a)=>placed.push(a));
if(placed.filter(o=>/^rackV/.test(o[0])).length!==r.racks.length)throw Error('Missing warehouse mesh');
for(let [name,content] of [['HOST_PvP.html',html],['world.js',world],['server.js',server]])fs.writeFileSync(path.join(__dirname,name),content);
console.log('HOST V15 verified: warehouse width '+(r.warehouse[1]-r.warehouse[0])+'/'+n+' ('+(share*100).toFixed(1)+'%); '+r.racks.length+' rack modules; collision and scene placement; JavaScript syntax OK');
})();
