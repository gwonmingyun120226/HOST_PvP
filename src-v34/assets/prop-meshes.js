'use strict';
// Normalized, reusable triangle meshes. Every vertex is XYZ, normal XYZ, UV.
const PROP_MATERIALS_V34={
 paper:{color:[.79,.76,.64,1],rough:.88,metal:0},edge:{color:[.48,.43,.33,1],rough:.91,metal:0},fold:{color:[.91,.87,.75,1],rough:.81,metal:0},ink:{color:[.035,.043,.048,1],rough:.89,metal:0},stamp:{color:[.38,.065,.045,1],rough:.79,metal:0},
 steel:{color:[.35,.39,.42,1],rough:.29,metal:.88},dark:{color:[.055,.071,.083,1],rough:.61,metal:.25},tray:{color:[.14,.19,.22,1],rough:.38,metal:.55},rim:{color:[.29,.34,.37,1],rough:.33,metal:.65},
 ceramic:{color:[.24,.39,.43,1],rough:.24,metal:.04},glaze:{color:[.57,.69,.68,1],rough:.19,metal:.04},coffee:{color:[.08,.034,.017,1],rough:.30,metal:0},
 green:{color:[.09,.71,.32,1],rough:.20,metal:.12,emit:[.14,1.0,.35]},red:{color:[.75,.045,.018,1],rough:.22,metal:.12,emit:[1.2,.05,.018]},spark:{color:[1,.51,.10,1],rough:.25,metal:0,emit:[3.8,1.6,.17]},core:{color:[.63,.88,1,1],rough:.18,metal:0,emit:[2.0,3.1,4.4]},
 amber:{color:[.55,.30,.095,1],rough:.40,metal:.26},blue:{color:[.075,.29,.49,1],rough:.23,metal:.35},rubber:{color:[.055,.065,.072,1],rough:.86,metal:0}
};
function propGeometryV34(){
 const data={};let groups;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
 const begin=name=>groups=data[name]={};
 function tri(mat,a,b,c,hint){
  let n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-8)return;
  if(hint&&dot(n,hint)<0){[b,c]=[c,b];n=n.map(v=>-v);}
  n=n.map(v=>v/l);let g=groups[mat]||(groups[mat]={v:[],ix:[]}),i=g.v.length/8;
  for(const p of [a,b,c])g.v.push(...p,...n,p[0]+.5,p[2]+.5);
  g.ix.push(i,i+1,i+2);
 }
 const quad=(m,a,b,c,d,h)=>{tri(m,a,b,c,h);tri(m,a,c,d,h);};
 function bevel(m,x,y,z,w,h,d,b=.04,top=m){
  const cut=Math.min(b,w*.22,d*.22,h*.24),ring=(W,D,Y,C)=>[[-W+C,-D], [W-C,-D],[W,-D+C],[W,D-C],[W-C,D],[-W+C,D],[-W,D-C],[-W,-D+C]].map(([a,c])=>[x+a,Y,z+c]);
  const rings=[ring(w/2-cut,d/2-cut,y-h/2,cut*.55),ring(w/2,d/2,y-h/2+cut,cut),ring(w/2,d/2,y+h/2-cut,cut),ring(w/2-cut,d/2-cut,y+h/2,cut*.55)];
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){let k=(i+1)%8,a=rings[j][i],v=rings[j][k];quad(m,a,v,rings[j+1][k],rings[j+1][i],[(a[0]+v[0])/2-x, j===0?-.4:j===2?.4:0,(a[2]+v[2])/2-z]);}
  for(let i=0;i<8;i++){let k=(i+1)%8;tri(m,[x,y-h/2,z],rings[0][i],rings[0][k],[0,-1,0]);tri(top,[x,y+h/2,z],rings[3][i],rings[3][k],[0,1,0]);}
 }
 function lathe(profile,N=20,axis='y',offset=[0,0,0]){
  const point=(r,y,i)=>{let a=i*2*Math.PI/N,p=[r*Math.cos(a),y,r*Math.sin(a)];if(axis==='z')p=[p[0],-p[2],p[1]];return p.map((v,j)=>v+offset[j]);};
  for(let j=0;j<profile.length-1;j++){const [r,y,m]=profile[j],[s,Y]=profile[j+1];for(let i=0;i<N;i++)quad(m,point(r,y,i),point(s,Y,i),point(s,Y,i+1),point(r,y,i+1));}
 }
 function tube(mat,path,radii,N=8){
  const rings=path.map((p,j)=>{let v=sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]),l=Math.hypot(...v);v=v.map(x=>x/l);let u=cross(v,Math.abs(v[1])>.9?[1,0,0]:[0,1,0]),a=Math.hypot(...u);u=u.map(x=>x/a);let w=cross(v,u);return Array.from({length:N},(_,i)=>{let t=i*2*Math.PI/N;return p.map((x,k)=>x+radii[j]*(u[k]*Math.cos(t)+w[k]*Math.sin(t)));});});
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let k=(i+1)%N,a=rings[j][i],b=rings[j][k];quad(mat,a,b,rings[j+1][k],rings[j+1][i],sub(a,path[j]));}
  for(let i=0;i<N;i++){let k=(i+1)%N;tri(mat,path[0],rings[0][i],rings[0][k],sub(path[0],path[1]));let j=path.length-1;tri(mat,path[j],rings[j][i],rings[j][k],sub(path[j],path[j-1]));}
 }
 function sheet(m,x1,z1,x2,z2,y){quad(m,[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2],[0,1,0]);}
 begin('propPaperV34');
 // The main sheet is a chamfered thin stack, with a triangular folded corner.
 bevel('edge',0,-.20,0,.98,.33,.98,.018,'paper');
 const A=[-.49,.02,-.49],B=[.49,.02,-.49],C=[.49,.02,.27],D=[.24,.02,.49],E=[-.49,.02,.49],F=[.24,.42,.27];
 tri('paper',A,B,C,[0,1,0]);tri('paper',A,C,D,[0,1,0]);tri('paper',A,D,E,[0,1,0]);tri('fold',C,F,D,[0,1,0]);tri('edge',C,[.49,-.12,.27],D,[1,0,1]);
 sheet('ink',-.36,-.36,.26,-.31,.032);sheet('stamp',.30,-.39,.42,-.29,.033);
 for(let j=0;j<9;j++){let z=-.21+j*.055;sheet('ink',-.35,z,.23-(j%3)*.08,z+.012,.032);}
 // Small staple and printed registration bars.
 bevel('steel',-.405,.055,-.40,.085,.07,.016,.006);
 for(let j=0;j<8;j++)sheet('ink',-.34+j*.025,.34,-.33+j*.025+(j%2)*.008,.42,.032);
 begin('propTrayV34');
 bevel('tray',0,-.35,0,.96,.20,.96,.036,'dark');
 for(const side of [-1,1]){bevel('tray',side*.455,.035,0,.09,.80,.96,.025,'rim');bevel('rim',side*.45,.45,0,.095,.07,.95,.018);}
 bevel('tray',0,.05,-.455,.85,.80,.09,.025,'rim');bevel('tray',0,-.13,.455,.85,.36,.085,.025,'rim');
 bevel('steel',0,-.06,.505,.31,.15,.045,.018);bevel('dark',0,-.06,.531,.20,.065,.013,.004);
 for(const side of [-1,1])bevel('steel',side*.39,-.32,0,.045,.055,.88,.012);
 begin('propCupV34');
 // Closed ceramic body and inner cavity. Coffee is below the rim; handle is a curved tube.
 lathe([[0,-.48,'ceramic'],[.29,-.48,'ceramic'],[.34,-.43,'ceramic'],[.43,.32,'ceramic'],[.445,.43,'glaze'],[.405,.48,'glaze'],[.355,.43,'ceramic'],[.31,-.30,'ceramic'],[0,-.30,'ceramic']],24);
 lathe([[.345,.22,'coffee'],[0,.22,'coffee']],24);
 const handle=Array.from({length:13},(_,i)=>{let a=-Math.PI/2+i*Math.PI/12;return [.41+.25*Math.cos(a),.02+.31*Math.sin(a),0];});tube('glaze',handle,handle.map(()=>.065),8);
 for(const [name,mat] of [['propLedV34','green'],['propRedV34','red']]){
  begin(name);lathe([[0,-.45,'dark'],[.48,-.45,'dark'],[.48,-.24,'steel'],[.42,-.12,'steel'],[.36,-.04,mat],[.35,.22,mat],[.29,.39,mat],[.16,.48,mat],[0,.50,mat]],16,'z');
 }
 for(const [name,mat] of [['propSparkV34','spark'],['propBlueV34','core']]){
  begin(name);const p=[[0,-.50,0],[-.25,-.22,.10],[.12,.02,-.10],[-.13,.26,.07],[.24,.50,0]];
  tube(mat,p,[.018,.14,.085,.12,.005],4);
  tube('core',p,[.012,.046,.032,.041,.004],3);
 }
 begin('propSwitchV34');bevel('dark',0,0,-.21,.96,.96,.54,.09);bevel('steel',0,0,.10,.78,.80,.15,.045);bevel('rubber',0,.02,.27,.45,.62,.27,.09);bevel('rim',0,.14,.43,.31,.09,.06,.015);
 // Pickup tools use the same mesh pipeline instead of stacked box proxies.
 begin('pickupKeyV34');lathe([[.22,-.13,'steel'],[.39,-.13,'steel'],[.43,-.07,'steel'],[.43,.07,'steel'],[.39,.13,'steel'],[.22,.13,'steel'],[.20,.07,'steel'],[.20,-.07,'steel'],[.22,-.13,'steel']],16,'y',[-.05,0,.13]);
 bevel('steel',0,0,-.26,.20,.18,.53,.022);for(const z of [-.45,-.32])bevel('steel',.15,0,z,.22,.15,.10,.016);
 begin('pickupHammerV34');bevel('rubber',0,0,.12,.17,.20,.72,.04);bevel('steel',0,.02,-.32,.85,.31,.30,.055);bevel('steel',-.45,.02,-.32,.12,.38,.33,.035);bevel('dark',.27,0,-.32,.12,.20,.31,.025);
 begin('pickupBarV34');const bar=[[-.14,0,.47],[-.02,0,.35],[-.02,0,-.32],[.09,0,-.45],[.30,0,-.46]];tube('red',bar,[.025,.10,.10,.10,.024],6);
 begin('pickupCapsuleV34');lathe([[0,-.5,'steel'],[.40,-.5,'steel'],[.46,-.40,'steel'],[.46,-.25,'blue'],[.43,.26,'blue'],[.46,.28,'steel'],[.46,.40,'steel'],[.35,.48,'steel'],[0,.48,'steel']],16,'z');bevel('green',0,.44,0,.22,.06,.28,.01);
 begin('pickupInjectorV34');lathe([[0,-.49,'steel'],[.14,-.49,'steel'],[.14,-.31,'dark'],[.34,-.30,'dark'],[.34,.22,'amber'],[.22,.30,'steel'],[.13,.39,'steel'],[0,.49,'steel']],14,'z');bevel('steel',0,0,-.37,.72,.13,.09,.02);bevel('dark',0,0,-.46,.42,.17,.09,.02);
 begin('pickupDeviceV34');bevel('dark',0,0,-.06,.68,.54,.78,.09);bevel('steel',0,.05,.30,.45,.35,.30,.06);bevel('blue',0,.30,-.03,.34,.09,.38,.035);bevel('rubber',0,-.26,-.20,.45,.22,.34,.045);
 begin('pickupCrossbowV34');bevel('dark',0,.03,0,.22,.36,.94,.05);bevel('rubber',0,-.15,.14,.15,.25,.48,.04);tube('steel',[[-.48,.04,-.21],[-.25,.04,-.37],[0,.04,-.42],[.25,.04,-.37],[.48,.04,-.21]],[.035,.075,.075,.075,.035],6);tube('rim',[[-.48,.04,-.21],[0,.04,.09],[.48,.04,-.21]],[.013,.013,.013],4);
 begin('inspectCrateBodyV34');
 bevel('amber',0,-.44,0,.98,.12,.98,.035,'dark');
 for(const side of [-1,1]){bevel('amber',side*.45,.005,0,.10,.81,.98,.02);bevel('amber',0,.005,side*.45,.82,.81,.10,.02);for(const z of [-.28,.28])bevel('dark',side*.51,0,z,.018,.80,.075,.008);for(const x of [-.28,.28])bevel('dark',x,0,side*.51,.075,.80,.018,.008);}
 bevel('steel',0,.04,.51,.24,.105,.035,.013);bevel('dark',0,.04,.535,.15,.045,.014,.006);
 begin('inspectCrateLidV34');bevel('amber',0,0,0,1.03,.15,1.03,.03,'amber');for(const x of [-.31,.31])bevel('dark',x,.095,0,.08,.045,.98,.012);bevel('paper',0,.086,.12,.30,.022,.29,.006);
 begin('inspectPackingV34');for(let j=0;j<5;j++)bevel(j%2?'edge':'paper',Math.sin(j*2.4)*.29,-.20+(j%2)*.06,Math.cos(j*2.4)*.28,.32,.15,.25,.035);
 begin('inspectTokenV34');lathe([[0,-.14,'amber'],[.43,-.14,'amber'],[.50,-.06,'steel'],[.50,.06,'steel'],[.43,.14,'amber'],[0,.14,'amber']],24);bevel('dark',0,.153,0,.38,.018,.07,.007);
 begin('equipmentArcV34');
 const arc=[[-.50,0,0],[-.36,.13,.04],[-.22,-.17,-.05],[-.07,.35,.04],[.08,-.24,0],[.24,.19,-.03],[.39,-.12,.04],[.50,0,0]];
 tube('core',arc,arc.map((_,i)=>i===0||i===7?.021:.044),4);tube('spark',arc,arc.map((_,i)=>i===0||i===7?.012:.067),4);
 begin('equipmentPulseV34');lathe([[0,-.5,'core'],[.38,-.25,'core'],[.50,0,'core'],[.38,.25,'core'],[0,.5,'core']],8);
 begin('equipmentBubbleV34');lathe([[0,-.5,'glaze'],[.35,-.35,'glaze'],[.48,0,'blue'],[.35,.35,'glaze'],[0,.5,'glaze']],8);
 begin('equipmentScanV34');lathe([[.43,-.5,'core'],[.49,-.5,'core'],[.49,.5,'core'],[.43,.5,'core'],[.43,-.5,'core']],24);
 begin('equipmentAirV34');tube('core',[[0,-.5,0],[-.08,-.12,0],[.07,.23,0],[0,.5,0]],[.015,.09,.07,.012],3);
 begin('equipmentVialV34');lathe([[0,-.5,'steel'],[.41,-.5,'steel'],[.43,-.39,'blue'],[.43,.24,'blue'],[.32,.29,'steel'],[.32,.40,'steel'],[.41,.41,'dark'],[.41,.50,'rim'],[0,.50,'rim']],16);
 for(let frame=0;frame<8;frame++){begin('equipmentRotorV34_'+frame);lathe([[.41,-.18,'dark'],[.50,-.18,'steel'],[.50,.14,'steel'],[.41,.14,'dark'],[.41,-.18,'dark']],16,'z');lathe([[0,.05,'steel'],[.10,.05,'steel'],[.14,.16,'rim'],[0,.16,'rim']],10,'z');
  for(let j=0;j<5;j++){const a=(j/5+frame/40)*Math.PI*2,P=(r,t,z)=>[Math.cos(a+t)*r,Math.sin(a+t)*r,z];quad('rim',P(.11,-.15,.09),P(.39,-.15,.07),P(.40,.35,.035),P(.15,.28,.06),[0,0,1]);}
 }
 return data;
}
if(typeof module==='object'&&module.exports)module.exports={propGeometryV34,PROP_MATERIALS_V34};
