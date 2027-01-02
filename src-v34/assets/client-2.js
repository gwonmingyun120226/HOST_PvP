
'use strict';
const $=id=>document.getElementById(id), cv=$('view'),map=$('map'),mc=map.getContext('2d');
const W=cv.width,H=cv.height,TAU=Math.PI*2, labels={lobby:'회의실',medbay:'의무실 / 안전',control:'관제실 / 안전',cafeteria:'식당',office:'사무실',locker:'캐비닛실',storage:'창고',lab:'실험실',surgery:'수술실',server:'서버실',cold:'저온 저장고',hall:'백신 보관실',decon:'정화실 / 안전',containment:'격리실',power:'발전실',workshop:'정비실',cooling:'냉각실',shelter:'안전지대',cargo:'화물실',logistics:'물류실',comms:'통신실',dock:'도킹 탈출구',observe:'관측실',specimen:'검체 보관실'}, itemNames={key:'열쇠',crowbar:'빠루',pistol:'권총',hammer:'망치',capsule:'캡슐',cure:'치료제',stab:'안정제',vaccine:'백신',crossbow:'석궁',tranq:'마취제',maint79:'정비실 열쇠',research79:'연구동 암호키',catalyst79:'활성 촉매',energy92:'비상 에너지 팩'};
const cfg=[{n:'A',size:144,color:'#65c1e8',kinds:['lobby','medbay','office','control','cafeteria','storage','locker','office','observe','storage','comms','locker']},{n:'B',size:168,color:'#d9ba75',kinds:['lab','surgery','server','cold','hall','decon','lab','specimen','storage','office','lab','server']},{n:'C',size:144,color:'#e17675',kinds:['power','workshop','cooling','containment','storage','shelter','power','workshop','cargo','locker','cooling','storage']},{n:'D',size:204,color:'#76d5a3',kinds:['logistics','cargo','workshop','storage','comms','office','observe','shelter','dock','storage','cargo','locker']}];
const safeKinds=new Set(['medbay','shelter','decon','control']),tools=['key','crowbar','pistol','hammer'],mats=['capsule','cure','stab'];let rings=[],p,m,inv=[],selected=0,unlocked=new Set(),elapsed=0,mode='story',running=false,started=false,dead=false,won=false,loop=1,keys={},last=performance.now(),msgUntil=0,damage=0,notice='',liftCD=0,aiCD=0,stage=0,hidden=false,flash=false,hitCD=0,doorVersion=0,abilityCD=0,slowTimer=0,slowFired=false,revealTimer=0,roarTimer=0,mutateTimer=0,labWalk=false;
const wrap=(x,n)=>((x%n)+n)%n,delta=(a,b,n)=>wrap(a-b+n/2,n)-n/2,dist=(x,y,a,b,n)=>Math.hypot(delta(x,a,n),y-b),say=t=>{notice=t;msgUntil=performance.now()+4200;};
function complexDeck(r,f){return r;}
function irregularDeck(c,f){
 const n=c.size,g=Array.from({length:13},()=>Array(n).fill(1)),rooms=[],spots=[],racks=[],decor=[],lifts=[2.5,n/2+.5];
 const open=(x,y)=>{if(x>0&&x<n-1&&y>=0&&y<13)g[y][x]=0;};
 const starts=f===1?[6,19,33,45,60,73,86,100,114,128,141,154]:[6,16,26,80,91,102,114,126,138,150,162,174];
 const opposite=f===1?['lab','office','specimen','server','storage','lab']:['storage','logistics','cargo','office','comms','storage'];
 for(let y=5;y<=7;y++)for(let x=1;x<n-1;x++)open(x,y);
 for(let x=2;x<n-2;x++){open(x,0);open(x,12);}
 for(let j=0;j<24;j++){let i=j%12,upper=(i%2===0)===(j<12),kind=j<12?c.kinds[i]:opposite[i%6];
  let offset=(i*3+(upper?0:2))%3, width=(f===1?[8,9,7,10,8,9,8,10,7,9,8,8]:[8,7,8,8,8,7,9,8,7,9,8,9])[i];
  if(kind==='hall'){offset=0;width=9;} let x0=starts[i]+offset,x1=x0+width,y0=upper?1:8,y1=upper?4:11,doorY=upper?4:8,doorX=x0+(kind==='hall'?4:Math.min(width-3,2+(i+(upper?0:1))%4));
  let a={kind,x0,x1,y0,y1,doorX,doorY,f,safe:j<12&&safeKinds.has(kind),open:false,broken:false,anim:0};rooms.push(a);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<x1;x++)if(x>x0&&x<x1-1&&y!==doorY&&y!==(upper?1:11))open(x,y);
  g[doorY][doorX]=kind==='hall'?3:4;
  // Every room has a clear front aisle. Secondary doors provide alternate paths, never in protected rooms.
  if(!a.safe&&kind!=='hall'&&(i+j)%4!==0){let back=upper?1:11;open(x0+Math.floor(width/2),back);}
  let sy=upper?2.5:10.5;
  for(let [kind,x] of [['cabinet',x0+1.5],['drawer',x1-2.5]]){spots.push({x,y:sy,r:a,item:null,kind,searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});g[Math.floor(sy)][Math.floor(x)]=2;}
  if(kind==='office'&&width>=9){let x=x0+3.5;spots.push({x,y:sy,r:a,item:null,kind:'drawer',searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});g[Math.floor(sy)][Math.floor(x)]=2;}
  // Offset internal equipment / partition return, with a continuous walkable aisle next to the door.
  if(kind!=='hall'&&width>=8){let x=x0+Math.floor(width/2),y=upper?2:10;if(g[y][x]===0&&g[upper?1:11][x]!==0){g[y][x]=2;decor.push({x:x+.5,y:y+.5,kind:({lab:'bench',specimen:'cryotube',server:'serverrack',cold:'freezer',office:'desk',surgery:'optable',workshop:'workbench',cargo:'cratestack',logistics:'crate',storage:'shelf',comms:'console',observe:'sofa',dock:'crate',shelter:'bunk',decon:'medcab'})[kind]||'crate',rot:upper?0:Math.PI});}}
 }
 // Cross passages use real gaps, rather than boring repeated corridor rings.
 for(let x=2;x<n-2;x++){for(let y=1;y<=11;y++){if(!rooms.some(a=>x>=a.x0&&x<a.x1&&y>=a.y0&&y<=a.y1))open(x,y);}}
 // Staggered bulkheads alternate sides, producing dog-legs and shorter sight lines.
 for(let i=0;i<starts.length;i++){let x=starts[i]-1;if(x<5||lifts.some(l=>Math.abs(l-x)<4)||f===3&&x>=35&&x<=77)continue;let side=i%2===0?5:7;g[6][x]=1;g[side][x]=1;}
 // Close parts of the service lane to form dead ends and irregular loops, without touching the protected rooms.
 if(f===1)for(let [x,y] of [[15,0],[41,12],[57,0],[81,12],[108,0],[135,12],[150,0]])if(g[y][x]===0)g[y][x]=1;
 if(f===3){
  // Large high-bay distribution hall, 40 by 11 cells, with interleaved cross aisles and tall racks.
  for(let x=36;x<=76;x++)for(let y=1;y<=11;y++)open(x,y);
  for(let x=36;x<=76;x++){g[0][x]=1;g[12][x]=1;}
  const rows=[[2,[[38,45],[49,55],[60,66],[70,74]]],[4,[[39,43],[47,54],[59,65],[68,74]]],[8,[[38,46],[50,56],[61,65],[69,73]]],[10,[[40,45],[49,53],[57,64],[68,75]]]];
  for(let [y,ranges] of rows)for(let [a,b] of ranges)for(let x=a;x<=b;){let len=Math.min(2,b-x+1);for(let k=0;k<len;k++)g[y][x+k]=2;racks.push({x:x+len/2,y:y+.5,len,variant:(x+y)%4});x+=len;}
  // Freight staging islands near the hall entrances.
  for(let [x,y] of [[36,3],[37,9],[75,3],[76,9]]){g[y][x]=2;decor.push({x:x+.5,y:y+.5,kind:'cratestack',rot:0});}
 }
 for(let y=0;y<13;y++){g[y][0]=1;g[y][n-1]=1;}
 return {...c,complex:true,grid:g,rooms,spots,lifts,racks,decor,warehouse:f===3?[36,77]:null};
}
function enhanceDeck(r,f){
 const g=r.grid,n=r.size;
 if(f===1){
  for(let [i,a] of r.rooms.entries()){
   if(a.safe||a.kind==='hall'||i%3===2)continue;
   let upper=a.y0===1,back=upper?1:11,outer=upper?0:12;
   let left=a.x0+2,right=Math.min(a.x1-2,left+2+(i%3));
   if(i%2){right=a.x1-2;left=Math.max(a.x0+2,right-2-(i%3));}
   for(let x=left;x<=right;x++){g[back][x]=0;g[outer][x]=1;}
  }
  r.lifts=[16.5,98.5];
  for(let l of r.lifts)for(let x=Math.floor(l)-1;x<=Math.floor(l)+1;x++)for(let y=5;y<=7;y++)g[y][x]=0;
  const dividers=[[20,5],[28,7],[43,5],[56,7],[69,5],[82,7],[93,5],[103,7],[112,5],[125,7],[138,5],[152,7]];
  for(let [x,y] of dividers){if(r.rooms.some(a=>Math.abs(a.doorX-x)<=1&&a.doorY===(y===5?4:8)))continue;g[6][x]=1;g[y][x]=1;}
  for(let a of r.rooms)g[a.y0===1?5:7][a.doorX]=0;
 }else if(f===3){
  r.lifts=[40.5,72.5];
  for(let l of r.lifts)for(let x=Math.floor(l)-1;x<=Math.floor(l)+1;x++)for(let y=5;y<=7;y++)g[y][x]=0;
 }
 return r;
}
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
const INTERIOR_THEMES_V30={"lobby":["reception","sofa","plant","table_low"],"office":["desk","chair","plant","filing"],"lab":["bench","hood","medcab","cryotube"],"specimen":["cryotube","tankSmall","bench","medcab"],"surgery":["optable","gurney","medcab","ivstand"],"server":["serverrack","console","serverrack","filing"],"comms":["console","serverrack","chair","filing"],"control":["console","serverrack","chair","filing"],"cold":["freezer","tankSmall","freezer","medcab"],"storage":["shelf","cratestack","crate","filing"],"cargo":["cratestack","shelf","crate","cratestack"],"logistics":["shelf","workbench","cratestack","crate"],"workshop":["workbench","filing","crate","panel"],"power":["generator","transformer","panel","crate"],"cooling":["pump","transformer","pipeV","panel"],"locker":["lockerrow","bench_seat","filing","lockerrow"],"decon":["medcab","gurney","lockerrow","ivstand"],"cafeteria":["vending","table","chair_dine","counter"],"observe":["sofa","table_low","plant","planter"],"shelter":["bunk","sofa","medcab","bench_seat"],"containment":["cell","cryotube","console","tankSmall"],"dock":["console","cratestack","crate","panel"]},INTERIOR_SPECS_V30={"reception":{"cells":2,"sc":0.45544554885491806,"cx":0,"cz":0.02000001072883606,"cy":0,"w":1.84,"d":0.5556435554867315,"h":0.5920791917940573},"sofa":{"cells":1,"sc":0.38227931310678925,"cx":0,"cz":-0.010663390159606934,"cy":0,"w":0.84,"d":0.3358985857506528,"h":0.308877822189247},"plant":{"cells":1,"sc":0.5,"cx":-0.017118901014328003,"cz":-0.032061442732810974,"cy":0,"w":0.3271189033985138,"d":0.488452211022377,"h":0.5247789025306702},"table_low":{"cells":1,"sc":0.5,"cx":0,"cz":0,"cy":0.012000000104308128,"w":0.6000000238418579,"d":0.4000000059604645,"h":0.2589999856427312},"desk":{"cells":1,"sc":0.49411763319919716,"cx":0,"cz":0.00599999725818634,"cy":0,"w":0.84,"d":0.40122352133853234,"h":0.3755293965191169},"filing":{"cells":1,"sc":0.5,"cx":0,"cz":0.014999985694885254,"cy":0,"w":0.44999998807907104,"d":0.28999999165534973,"h":0.7802243232727051},"chair":{"cells":1,"sc":0.5,"cx":0,"cz":-0.004945501685142517,"cy":0.029999997466802597,"w":0.3146381378173828,"d":0.33005450665950775,"h":0.6399999726563692},"bench":{"cells":2,"sc":0.5,"cx":0,"cz":0,"cy":0,"w":1.7200000286102295,"d":0.550000011920929,"h":0.8374999761581421},"hood":{"cells":1,"sc":0.4666666790291118,"cx":0,"cz":0.01000000536441803,"cy":0,"w":0.84,"d":0.4293333385873725,"h":1.2833333673300575},"medcab":{"cells":1,"sc":0.5,"cx":0,"cz":0.019999995827674866,"cy":0,"w":0.699999988079071,"d":0.29500000178813934,"h":0.9700000286102295},"cryotube":{"cells":1,"sc":0.5,"cx":0,"cz":0.013499975204467773,"cy":0,"w":0.6700000166893005,"d":0.6834999918937683,"h":1.4795706272125244},"tankSmall":{"cells":1,"sc":0.5,"cx":0.005083739757537842,"cz":0,"cy":0,"w":0.4550837278366089,"d":0.44999998807907104,"h":1.3049999475479126},"optable":{"cells":1,"sc":0.36607142701288875,"cx":0.023750007152557373,"cz":0,"cy":0,"w":0.33037945327852686,"d":0.82,"h":0.3075000109097787},"gurney":{"cells":1,"sc":0.38704830321332073,"cx":-0.11013585329055786,"cz":0,"cy":0.004999998956918716,"w":0.84,"d":0.2786747893871317,"h":0.39630038351198116},"ivstand":{"cells":1,"sc":0.5,"cx":0.01900135725736618,"cz":0,"cy":0,"w":0.1953718438744545,"d":0.20542611181735992,"h":0.9439566731452942},"serverrack":{"cells":1,"sc":0.5,"cx":0,"cz":0.012499988079071045,"cy":0,"w":0.5,"d":0.612500011920929,"h":1.152500033378601},"console":{"cells":2,"sc":0.5,"cx":0,"cz":0.0014999955892562866,"cy":0,"w":1.6299999952316284,"d":0.4814999848604202,"h":0.7149319052696228},"freezer":{"cells":1,"sc":0.5,"cx":0,"cz":0.02249997854232788,"cy":-0.015000000596046448,"w":0.550000011920929,"d":0.5724999904632568,"h":1.0075000002980232},"shelf":{"cells":2,"sc":0.3956989369043413,"cx":0.02499997615814209,"cz":0.004999995231628418,"cy":0,"w":1.84,"d":0.4392258256243376,"h":1.028817198214496},"cratestack":{"cells":1,"sc":0.5,"cx":0.027500003576278687,"cz":0.001999989151954651,"cy":0,"w":0.7025000154972076,"d":0.3020000010728836,"h":0.4625000059604645},"crate":{"cells":1,"sc":0.5,"cx":0,"cz":0.009999990463256836,"cy":-0.010000050067901611,"w":0.6700000166893005,"d":0.6800000071525574,"h":0.6599999964237213},"workbench":{"cells":2,"sc":0.5,"cx":0,"cz":0.08750000596046448,"cy":0,"w":1.2999999523162842,"d":0.5374999940395355,"h":0.9200000166893005},"panel":{"cells":1,"sc":0.5,"cx":0,"cz":0.022499993443489075,"cy":0,"w":0.6499999761581421,"d":0.2474999874830246,"h":1.100000023841858},"generator":{"cells":2,"sc":0.31297711290740005,"cx":0,"cz":0,"cy":-0.004999995231628418,"w":1.7526718024336168,"d":0.8200000000000001,"h":0.8947784609006253},"transformer":{"cells":1,"sc":0.4159135466362055,"cx":0,"cz":-0.08578181266784668,"cy":0,"w":0.831827093272411,"d":0.82,"h":0.8443044877721152},"pump":{"cells":1,"sc":0.4666666790291118,"cx":0,"cz":0.050000011920928955,"cy":0,"w":0.84,"d":0.6533333395145559,"h":0.6766667068446134},"pipeV":{"cells":1,"sc":0.4999999859753781,"cx":0,"cz":0.015000000596046448,"cy":0,"w":0.1999999973703834,"d":0.21499999754569116,"h":1.7},"lockerrow":{"cells":2,"sc":0.368,"cx":0,"cz":0.009999990463256836,"cy":0,"w":1.8399999999999999,"d":0.22816000175476073,"h":0.736},"bench_seat":{"cells":2,"sc":0.5,"cx":0,"cz":0,"cy":0,"w":1.2999999523162842,"d":0.29903504252433777,"h":0.22201751172542572},"counter":{"cells":2,"sc":0.1825396839212969,"cx":0,"cz":0.017499983310699463,"cy":0,"w":1.84,"d":0.20353174931308013,"h":0.4015873133310236},"vending":{"cells":1,"sc":0.5,"cx":0,"cz":0.015000000596046448,"cy":0,"w":0.5,"d":0.4150000065565109,"h":0.949999988079071},"table":{"cells":2,"sc":0.5,"cx":0,"cz":0,"cy":-0.00010591745376586914,"w":1.2000000476837158,"d":0.44999998807907104,"h":0.38005295395851135},"chair_dine":{"cells":1,"sc":0.5,"cx":-7.450580596923828e-9,"cz":0.0017527788877487183,"cy":0.00015024840831756592,"w":0.22808334976434708,"d":0.2519589513540268,"h":0.44929996877908707},"planter":{"cells":2,"sc":0.5,"cx":-0.013893365859985352,"cz":-0.02216719090938568,"cy":0,"w":1.2288933992385864,"d":0.37618274986743927,"h":0.44415321946144104},"bunk":{"cells":1,"sc":0.4000000181652259,"cx":0,"cz":0.02969096601009369,"cy":0,"w":0.84,"d":0.40375278637535394,"h":0.7200000136239194},"cell":{"cells":2,"sc":0.23858015459818005,"cx":0,"cz":0.01849997043609619,"cy":0,"w":0.8588885338006716,"d":0.82,"h":0.6680244214985158}};
function relocateV32(rings){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],walk=t=>t===0||t===3||t===4;
 function flood(r){let n=r.size,g=r.grid,q=[6*n+Math.floor(r.lifts[0])],seen=new Set(q);for(let i=0;i<q.length;i++){let k=q[i],x=k%n,y=Math.floor(k/n);for(let [dx,dy] of dirs){let a=x+dx,b=y+dy;if(!r.complex)a=(a+n)%n;if(a<0||a>=n||b<0||b>=13||!walk(g[b][a]))continue;let z=b*n+a;if(!seen.has(z)){seen.add(z);q.push(z);}}}return seen;}
 function access(r,s,seen){let x=Math.floor(s.x),y=Math.floor(s.y),sign=s.r.y0===1?1:-1;return seen.has((y+sign)*r.size+x);}
 for(let r of rings){let g=r.grid,n=r.size;for(let a of r.rooms)if(a.kind==='lobby')g[a.y0===1?2:10][a.x0+4]=2;
  let seen=flood(r),protectedSpots=r.spots.filter(s=>access(r,s,seen));
  for(let a of r.rooms){if(a.kind==='medbay'||a.kind==='hall')continue;let up=a.y0===1,sg=up?1:-1,back=up?1:11,inner=back+sg,left=a.x0+(r.complex?1:0),right=a.x1-1-(r.complex?1:0),list=r.spots.filter(s=>s.r===a);
   for(let [si,s] of list.entries()){let ox=Math.floor(s.x),oy=Math.floor(s.y);if(g[oy][ox]!==2||list.some(q=>q!==s&&Math.floor(q.x)===ox&&Math.floor(q.y)===oy))continue;
    let backup=[s.x,s.y],preferred=s.kind==='cabinet'?left:right;
    g[oy][ox]=0;
    let cand=[];
    for(let y of [back,inner])for(let x=left;x<=right;x++){if(g[y][x]!==0||g[y+sg]?.[x]!==0||Math.abs(x-a.doorX)<1)continue;
     if(list.some(q=>q!==s&&Math.floor(q.x)===x&&Math.floor(q.y)===y))continue;
     if(s.kind==='cabinet'&&Math.min(x-left,right-x)>1)continue;
     let score=(y===back?0:30)+Math.abs(x-preferred)*4+(s.kind==='drawer'&&si>1?Math.abs(x-ox)*3:0);cand.push({x,y,score});}
    cand.sort((a,b)=>a.score-b.score||a.x-b.x);
    let moved=false;
    for(let c of cand){g[c.y][c.x]=2;s.x=c.x+.5;s.y=c.y+.5;let next=flood(r),key=c.y*n+c.x;
     if(!access(r,s,next)||protectedSpots.some(q=>!access(r,q,next))||[...seen].some(k=>k!==key&&!next.has(k))){g[c.y][c.x]=0;continue;}
     // Keep the cabinet exit at least a player radius away from every obstruction.
     if(s.kind==='cabinet'&&g[c.y+sg][c.x]!==0){g[c.y][c.x]=0;continue;}
     seen=next;moved=true;break;
    }
    if(!moved){s.x=backup[0];s.y=backup[1];g[oy][ox]=2;}
   }
  }
 }
}
function layoutV30(rings){layoutInteriorV34(rings,INTERIOR_THEMES_V30,INTERIOR_SPECS_V30);}
function layoutCratesV34(rings){layoutRackCratesV34(rings);}
function build(){rings=cfg.map((c,f)=>{if(f===1||f===3)return expandWarehouse(enhanceDeck(irregularDeck(c,f),f),f);const grid=Array.from({length:13},()=>Array(c.size).fill(1)),rooms=[],spots=[];for(let y=5;y<=7;y++)grid[y].fill(0);for(let i=0;i<12;i++){let x=6+i*(Math.floor((c.size-12)/36)*3),w=8,upper=(f===0?i%2!==0:i%2===0),y0=upper?1:8,y1=upper?4:11;const kind=c.kinds[i],r={kind,x0:x,x1:x+w,y0,y1,doorX:x+4,doorY:upper?4:8,f,safe:safeKinds.has(kind)};rooms.push(r);for(let yy=y0;yy<=y1;yy++)for(let xx=x;xx<x+w;xx++)grid[yy][xx]=0;for(let xx=x;xx<x+w;xx++)grid[r.doorY][xx]=1;grid[r.doorY][r.doorX]=kind==='hall'?3:0;grid[y0===1?2:10][x+1]=2;grid[y0===1?2:10][x+6]=2;spots.push({x:x+1.5,y:upper?2.5:10.5,r,item:null,kind:'cabinet',searched:false});spots.push({x:x+6.5,y:upper?2.5:10.5,r,item:null,kind:'drawer',searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});}for(let i=0;i<12;i++){let old=rooms[i],upper=old.y0!==1,x=old.x0,w=8,y0=upper?1:8,y1=upper?4:11;let kind=(f===0?['observe','office','locker','storage','office','cafeteria']:f===1?['lab','office','specimen','server','storage','lab']:f===2?['storage','workshop','cooling','power','locker','workshop']:['storage','logistics','cargo','office','comms','storage'])[i%6];let r={kind,x0:x,x1:x+w,y0,y1,doorX:x+4,doorY:upper?4:8,f,safe:false};rooms.push(r);for(let yy=y0;yy<=y1;yy++)for(let xx=x;xx<x+w;xx++)grid[yy][xx]=0;for(let xx=x;xx<x+w;xx++)grid[r.doorY][xx]=1;grid[r.doorY][r.doorX]=0;grid[upper?2:10][x+1]=2;grid[upper?2:10][x+6]=2;spots.push({x:x+1.5,y:upper?2.5:10.5,r,item:null,kind:'cabinet',searched:false},{x:x+6.5,y:upper?2.5:10.5,r,item:null,kind:'drawer',searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});}for(let a of rooms.filter(a=>a.kind==='office')){let x=a.x0+5.4,y=a.y0===1?1.75:11.25;spots.push({x,y,r:a,item:null,kind:'drawer',searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});grid[Math.floor(y)][Math.floor(x)]=2;}for(let a of rooms){a.open=a.kind==='hall'?false:(f===0&&a.x0===6);a.broken=false;a.anim=a.open?1:0;grid[a.doorY][a.doorX]=a.kind==='hall'?3:a.open?0:4;}return complexDeck({...c,grid,rooms,spots,lifts:[2.5,c.size/2+.5]},f);});plazaAdd91(rings);let place=(id,f,k,slot=1)=>{let r=rings[f].rooms[k];rings[f].spots.find(s=>s.r===r&&s.kind===(slot?'drawer':'cabinet')).item=id;};place('key',0,2);place('crowbar',2,1);place('pistol',0,3);place('hammer',3,2);place('capsule',1,4);place('cure',1,6);place('stab',3,1);place('crossbow',0,5);place('tranq',2,4);for(let a of rings[0].rooms.filter(a=>a.kind==='medbay'))for(let x=a.x0+2;x<=a.x0+5;x++){rings[0].grid[1][x]=2;rings[0].grid[2][x]=2;}relocateV32(rings);layoutV30(rings);layoutCratesV34(rings);buildFurnitureCollisionV34(rings,INTERIOR_SPECS_V30);plazaSupplies92(rings);}
let blackoutUntil=0,nextBlackout=55,blackoutOn=false,lightFlicker=.78,lightTarget=.78,nextFlicker=0;
let facilityGrid100=null,gridHelper100=null;
let facility78=null,opsHelper78=null,opsHud78=null,nextOpsHud78=0,access79=null,puzzles83=null,puzzleHud83=null,routes84=null,routeHud84=null,routeHUDAt84=0,winRoute84=null;
const matchMats79=()=>materials79(mats,access79);
function takeKey79(s){const key=takeAccess79(access79,s);if(key<0)return false;say(ACCESS_NAMES79[key]+" 획득 · 팀 공유");toneSfx("success");return true;}
function routeView84(){return net?.entered?netState?.routes84:viewRoutes84(routes84,mode==='hunter')}
function routeMarkers84(){
 if(!running||!p||p.life<=0)return [];const g=gridState100()?.floor?.[p.f],nodes=mode==='hunter'?[]:net?.entered?(netState?.routes84||[]).map(e=>e.node).filter(Boolean):(routes84||[]).map(routeNode84).filter(Boolean);
 if(g)nodes.push({f:p.f,x:g.x,y:g.y,grid100:true});return nodes;
}
function routeHUD84(){
 if(performance.now()<routeHUDAt84)return;routeHUDAt84=performance.now()+180;
 const state=running&&p.life>0&&!pursuit59&&!storyCutV35&&!storyModalV35&&$('overlay').style.display!=='flex'?routeView84():null;
 if(!state?.length){hudRouteNext96='';if(routeHud84)routeHud84.style.display='none';return}
 if(!routeHud84){routeHud84=document.createElement('div');$('routeDock95').append(routeHud84)}
 let rows='';hudRouteNext96='';
 for(const e of state){
  const n=e.node,label=ROUTE_NAMES84[e.id],progress=e.step+'/'+e.total;
  if(e.done){rows+=hudRow95(label,'완료',e.id==='evac'?'D링 도킹 탈출':e.id==='origin'?'치료 후 도킹에서 기원 선택':'',false,true);continue}
  if(mode==='hunter'){rows+=hudRow95(label,progress,e.workers?'작업 진행 · '+e.progress+'%':'');continue}
  if(n){if(!hudRouteNext96&&!e.block)hudRouteNext96=n.name+' · '+puzzleLocation83(n);const near=nearPuzzle83(world59(),p,n);rows+=hudRow95(label,progress,n.name+' · '+puzzleLocation83(n));
   if(e.block)rows+=hudSub95('잠김 · '+e.block);else if(near||e.workers)rows+=hudAction95(hudKey95(near?'K':'팀',near?'길게 누르기':'작업 중')+hudPills95([e.progress+'%',e.workers+'명']));
  }
 }
 hudSet95(routeHud84,hudSection95(mode==='hunter'?'생존팀 승리 경로':'승리 경로',hudSub95(mode==='hunter'?'진행을 저지하세요.':mode==='story'?'치료 귀환 또는 아래 임무':'치료 탈출 또는 아래 임무')+rows,'','hudRoute95'));routeHud84.style.display='block';
}
function localRoutes84(dt){
 if(!routes84||net?.entered||pursuit59||!running)return;
 const team=mode==='hunter'?squad:mode==='arena'?[p,...squad]:[p],h=mode==='hunter'?p:m;
 const held=!!keys.KeyK&&!keys.Digit5&&!keys.Digit6&&!keys.KeyX&&!keys.KeyY&&!keys.KeyB&&!keys.KeyW&&!keys.KeyA&&!keys.KeyS&&!keys.KeyD&&!keys.ArrowUp&&!keys.ArrowDown&&!cabState&&!liftRide&&!hidden&&!scare&&!medWake&&!p.seat;
 tickRoutes84(routes84,world59(),team,h,access79,campaignV35,dt,(q,e)=>q===p?held:q.goal?.type==='route84'&&q.goal.id===e.id&&q.moving<.2,(type,e,n)=>{
  if(!running||storyCutV35)return;
  if(type==='start'){sound51(h,n.f,n.x,n.y,'crate');if(mode==='hunter')say('시설 경보 · '+rings[n.f].n+'링 · '+ROUTE_NAMES84[e.id]);else toneSfx('click');return}
  toneSfx('success');say(ROUTE_NAMES84[e.id]+' · '+n.name+' 완료');
  if(type!=='done')return;
  if(e.id==='evac')say('구조선 출항 승인 · D링 도킹 구역에서 E');
  else if(e.id==='seal'){winRoute84='seal';finish(mode!=='hunter');}
  else if(e.id==='origin'){campaignV35.originReady84=true;storySaveV35();say('이중 숙주 교정 인증 완료 · 치료 후 도킹');}
  else storyEndingV35(e.id);
 });
}
function puzzleView83(){if(!isArena())return null;return net?.entered?netState?.puzzles83:viewPuzzles83(puzzles83,p)}
function puzzleNotice83(status,e,q){
 const label=PUZZLE_NAMES83[e.i],text={read:'단서 확보 · 팀 공유',known:'단서 이미 확보',need:'다른 링에서 단서 기록을 먼저 읽으세요',locked:'오답 경보 · 잠금 해제 대기',incomplete:'신호 6개를 입력하세요',done:'인증 완료 · 시설 잠금 해제',fail:'오답 · 경보 발생 / 단말 일시 잠금'}[status];
 if(status==='fail'){sound51(m,q.f,q.x,q.y,'crate',undefined,1.4);toneSfx('alarm')}else if(status==='done'||status==='read')toneSfx('success');else if(status==='change')toneSfx('click');
 if(text)say(label+' · '+text);
}
function puzzleKey83(e){
 if(!['KeyP','Digit7','Digit8','Digit9','Digit0','KeyU'].includes(e.code)||!isArena()||!enabledOps78()||mode==='hunter'||!readyOps78(p)||hidden||cabState||liftRide||scare||medWake)return false;
 const t=puzzleAt83(world59(),net?.entered?netState?.puzzles83:puzzles83,p);
 if(!t)return false;e.preventDefault();if(e.repeat)return true;
 const cmd=e.code==='KeyP'?(t.log?'read':'submit'):e.code==='KeyU'?'reset':String(['Digit7','Digit8','Digit9','Digit0'].indexOf(e.code));
 if(t.log&&cmd!=='read')return true;
 if(net?.entered)netQueue.push({seq:++netSeq,k:'puzzle83',sel:0,focus:{i:t.e.i,cmd}});
 else puzzleNotice83(actPuzzle83(puzzles83,access79,world59(),p,elapsed,cmd,t.e.i),t.e,p);
 nextOpsHud78=0;return true;
}
function puzzleLocation83(q){const r=rings[q.f],d=p.f===q.f?dist(p.x,p.y,q.x,q.y,r.size):null,a=d===null?0:delta(Math.atan2(q.y-p.y,delta(q.x,p.x,r.size)),p.a,TAU);
 return r.n+'링 '+(labels[q.room]||'복도')+(d===null?'':' '+Math.round(d)+'m '+(Math.abs(a)<.35?'정면':Math.abs(a)>2.5?'후방':a>0?'우측':'좌측'));}
function puzzleOverview83(){const state=puzzleView83();if(!state?.length)return '';
 const done=state.filter(e=>e.done).length,next=state.find(e=>!e.done);if(next&&!hudOpsNext96)hudOpsNext96=PUZZLE_NAMES83[next.i]+' · '+puzzleLocation83(next.seen?next.console:next.log);const rows=state.map(e=>e.done?hudRow95(PUZZLE_NAMES83[e.i],'완료','',true,true):hudRow95(PUZZLE_NAMES83[e.i],e.seen?'인증 단말':'단서 기록',puzzleLocation83(e.seen?e.console:e.log),e!==next)).join('');
 return hudSection95('시설 인증',rows,done+'/'+state.length,'hudPuzzle95');
}
function puzzlePanel83(){
 const state=running&&mode!=='hunter'&&enabledOps78()&&p.life>0&&!p.down59&&!scare&&!medWake&&!hidden&&!cabState&&!liftRide&&$('overlay').style.display!=='flex'?puzzleView83():null;
 const t=state&&puzzleAt83(world59(),state,p);
 if(!t){if(puzzleHud83)puzzleHud83.style.display='none';return}
 if(!puzzleHud83){puzzleHud83=document.createElement('div');puzzleHud83.className='hudFloat95';puzzleHud83.style.cssText='position:fixed;bottom:18%;left:50%;transform:translateX(-50%);z-index:8;width:min(510px,90vw);pointer-events:none;box-shadow:0 6px 22px #0008';document.body.append(puzzleHud83)}
 const e=t.e;let body=hudHead95(PUZZLE_NAMES83[e.i],t.log?'기록 단말':'인증 단말');
 if(t.log)body+=hudSub95('기록을 팀에 전송하면 인증 단서를 공유합니다.')+hudAction95(hudKey95('P','데이터 전송'));
 else if(!e.seen)body+=hudRow95('단서 미확보','잠김',puzzleLocation83(e.log))+hudAction95(hudKey95('P','기록 단말에서 읽기'));
 else{
  body+=hudRow95('확보한 기록','',e.clue);if(e.hint)body+=hudRow95('공병 분석','',e.hint);
  const signal=(cells,six=false)=>'<div class="hudSignal95'+(six?' six95':'')+'">'+cells.join('')+'</div>';
  if(e.i===0)body+=signal(PUZZLE_KEYS83.map((k,j)=>'<span class="'+((e.value>>j)&1?'on95':'')+'">'+h95(k)+'<br>'+((e.value>>j)&1?'ON':'OFF')+'</span>'))+hudAction95(hudKeys95([['7','A+B'],['8','B+C'],['9','C+D'],['0','D']]));
  if(e.i===1)body+=signal(Array.from({length:6},(_,i)=>'<span>'+h95(PUZZLE_KEYS83[e.value[i]]||'—')+'</span>'),true)+hudAction95(hudKeys95([['7','A'],['8','B'],['9','C'],['0','D'],['U','전체 삭제']]));
  if(e.i===2)body+=signal(e.value.map((v,j)=>'<span>'+h95(PUZZLE_KEYS83[j])+'<br>'+h95(v)+'</span>'))+hudAction95(hudKeys95([['7','A'],['8','B'],['9','C'],['0','D']]))+hudSub95('압력 0–4 순환');
  body+=e.lock>elapsed?hudRow95('경보 잠금',Math.ceil(e.lock-elapsed)+'초'):hudAction95(hudKey95('P','제출')+hudPills95(['오답 '+e.fail+'회']));
 }
 hudSet95(puzzleHud83,body);puzzleHud83.style.display='block';
}
function accessHud79(){if(!access79)return '';const st=access79;
 let rows=hudGrid95(hudMeter95('열쇠',st.keys.filter(Boolean).length,2),hudMeter95('보안문',st.opened.filter(Boolean).length,2));
 const i=st.opened.findIndex(x=>!x);
 if(i<0){if(!arenaDelivered.has('catalyst79'))rows+=hudRow95('연구동 활성 촉매 회수','');}
 else{const q=st.keys[i]?st.gates[i]:i===0?st.clue:st.gates[0],a=rings[q.f].rooms[q.i],location=rings[q.f].n+'링 '+(labels[a.kind]||a.kind)+(st.keys[i]&&p.f===q.f?' · '+Math.round(dist(p.x,p.y,a.doorX+.5,6.5,rings[q.f].size))+'m':'');if(!st.keys[i])hudOpsNext96=ACCESS_NAMES79[i]+' · '+location;rows+=hudRow95(ACCESS_NAMES79[i],st.keys[i]?(puzzlePass83(st,i)?'개방':'인증 필요'):'탐색',location);}
 return hudSection95('보안 구역',rows);
}
const OP_LABEL78=OPS_NAMES98;
const OP_DESC78={power:'조명 차단 · 승강기 1기 정지 · 관제실 원격 복구',fire:'화재 9m 범위 · 연기 / 스태미나 소모',air:'해당 층 산소 부족 · 의무실·관제실 제외',lock:'일반 방호문 자동 폐쇄 · 관제실 원격 해제',cool:'이동 및 스태미나 회복 저하',scan:'주기적으로 생존자 위치 노출 · 웅크려 회피'};
function enabledOps78(){return (isArena()||mode==='story'&&storyHasThreatV35(campaignV35))&&!pursuit59&&(m?.stun!==Infinity)&&(net?.entered?!!netState?.ops78:!!facility78)}
function eventOps78(){return enabledOps78()?(net?.entered?netState.ops78.e:facility78.current):null}
function gridState100(){return enabledOps78()?(net?.entered?netState?.grid100:facilityGrid100):null}
function opsBlackout78(f){return activeOps78(eventOps78(),elapsed,f,'power')||powerLow100(gridState100(),f)}
const blackoutActive=(f=p?.f)=>!(p?.f===f&&safeRoom97(roomAt(p),4))&&(elapsed<blackoutUntil||opsBlackout78(f));
function disasterLift98(q,to){return availableLift98(world59(),q,to,eventOps78(),elapsed,gridState100())}
function localOps78(dt){
 if(net?.entered)return;
 const w=world59(),team=mode==='hunter'?squad:[p,...squad];
 if(!enabledOps78()){if(syncDisaster98(w,null,elapsed))doorVersion++;exposureTick98(w,null,elapsed,team,dt);return}
 const before=facility78.current;
 const humanHeld=!!keys.Digit6&&!keys.KeyK&&!keys.Digit5&&!keys.KeyX&&!keys.KeyY&&!keys.KeyB&&!keys.KeyW&&!keys.KeyA&&!keys.KeyS&&!keys.KeyD&&!keys.ArrowUp&&!keys.ArrowDown&&!cabState&&!liftRide&&!hidden&&!scare&&!medWake&&!p.seat;
 tickOps78(facility78,w,team,elapsed,dt,q=>q===p?humanHeld:q===opsHelper78&&q.goal?.type==='ops'&&q.moving<.2,(type,e,list)=>{
  if(type==='scan'){if(mode==='arena'||mode==='story')for(const q of list)if(q.f===e.f&&readyOps78(q)&&!q.low56&&!(q===p&&(keys.KeyC||hidden||cabState||liftRide)))sound51(m,q.f,q.x,q.y,'run');return}
  const label=rings[e.f].n+'링 · '+OP_LABEL78[e.kind];
  say(label+(type==='warning'?' · 14초 후 발생':type==='active'?' · 6 길게 눌러 복구':type==='repaired'?' · 복구 완료 / 감염체 위치 20초 공유':' · 사고 종료 / 미복구'));
  if(type==='warning'||type==='repaired')toneSfx(type==='warning'?'alarm':'success');
 });
 const e=facility78.current;
 if(syncDisaster98(w,e,elapsed,[p,m,...squad])){doorVersion++;toneSfx('doorclose');m.nav80=null;for(const b of squad)b.repath=0}
 exposureTick98(w,e,elapsed,team,dt,(q,e)=>{if(q===p){say(OP_LABEL78[e.kind]+' · 부상 / 안전구역으로 대피');damage=Math.max(damage,.55);toneSfx('hit')}},q=>q===p&&!!liftRide);
 // Assign at most one nearby, unladen AI teammate; mission carriers and medics retain priority.
 const eligible=q=>e&&q&&q.f===e.f&&readyOps78(q)&&!q.carry&&!q.help59&&q!==helper60;
 let chosen=eligible(opsHelper78)?opsHelper78:null;
 if(!chosen&&e){
  let best=Infinity;
  for(const q of squad)if(eligible(q)){const d=dist(q.x,q.y,e.x,e.y,rings[e.f].size);if(d/repairRate81(q)<best&&d<27){chosen=q;best=d/repairRate81(q)}}
 }
 if(chosen!==opsHelper78||before!==e){for(const q of [opsHelper78,chosen])if(q){q.goal=null;q.repath=0}opsHelper78=chosen}
}
function displayOps78(){
 routeHUD84();if(!enabledOps78()){hudOpsNext96=hudAlertText96='';if(puzzleHud83)puzzleHud83.style.display='none';if(opsHud78)opsHud78.style.display='none';return}
 const now=performance.now();if(now<nextOpsHud78&&opsHud78?.style.display==='block')return;nextOpsHud78=now+200;if(isArena())puzzlePanel83();
 const v=net?.entered?netState.ops78:viewOps78(facility78),e=v.e;
 if(!opsHud78){opsHud78=document.createElement('div');$('opsDock95').append(opsHud78)}
 let alert='',label='시설 경보',status='',kind='hudOps95';hudOpsNext96='';
 if(e){
  const warning=elapsed<e.start,remaining=Math.max(0,Math.ceil((warning?e.start:e.end)-elapsed)),ring=rings[e.f].n;
  label=ring+'링 · '+OP_LABEL78[e.kind];status=(warning?'발생 ':'종료 ')+remaining+'초';kind+=' '+(warning?'hudAlert95':'hudDanger95');
  if(!warning)alert+=hudSub95(OP_DESC78[e.kind]+(e.kind==='power'?' · '+(e.lift+1)+'번 정지':e.kind==='lock'?' · '+(e.locked?.length||0)+'개 폐쇄':''));
  if(mode==='hunter')alert+=hudSub95('생존팀의 복구를 방해하세요.');
  else{
   const local=p.f===e.f,dx=local?delta(e.x,p.x,rings[p.f].size):0,dy=e.y-p.y,d=local?Math.hypot(dx,dy):Infinity,angle=local?delta(Math.atan2(dy,dx),p.a,TAU):0;
   const dir=Math.abs(angle)<.35?'정면':Math.abs(angle)>2.5?'뒤':angle>0?'오른쪽':'왼쪽';
   alert+=hudRow95('비상 단말',local?Math.round(d)+'m '+dir:'층 이동',ring+'링 · '+(e.room==='corridor'?'복도':(labels[e.room]||e.room)+' 인근'));
   if(!warning){const remote=remoteOps98(e,world59(),p);alert+=hudAction95(hudKey95('6',remote?'길게 · 원격 복구':d<1.35?'길게 · 복구':'접근 후 길게')+hudPills95([v.progress+'%',v.workers+'명']));}
  }
 }else{status=v.next>elapsed?Math.ceil(v.next-elapsed)+'초 후':'대기';label='다음 시설 경보'}
 if(v.rewardUntil>elapsed&&mode!=='hunter')alert+=hudRow95('감염체 위치 공유',Math.ceil(v.rewardUntil-elapsed)+'초',rings[m.f]?.n+'링');
 alert+='<div class="hudPillLine95 hudExtra95">'+hudPills95(['복구 '+v.repaired,'미복구 '+v.missed])+'</div>';
 hudAlertText96=e||v.next>elapsed?label+' · '+status:'';if(e&&elapsed>=e.start&&mode!=='hunter'){const h=Math.round((p.hazard98||0)*100);if(h>0)hudAlertText96+=' · 노출 '+h+'%';if(opsWorkRate98(e,world59(),p)>0)hudAlertText96+=' · 6 복구 '+v.progress+'%';}
 let body='<div class="opsPage96">'+hudSection95(label,alert,status,kind)+(mode!=='hunter'?accessHud79():'')+'</div>';
 if(mode!=='hunter'&&isArena()){
  body+='<div class="authPage96">'+puzzleOverview83();
  const counts=rings.map(r=>r.spots.reduce((n,s)=>n+Number(!!s.item&&(tools.includes(s.item)&&!unlocked.has(s.item)||matchMats79().includes(s.item)&&!arenaDelivered.has(s.item)||accessKey79(s.item)>=0)),0));
  body+='<div class="hudExtra95">'+hudSection95('미회수 목표','<div class="hudPillLine95">'+hudPills95(counts.map((n,i)=>rings[i].n+'링 '+n))+'</div>',counts.reduce((a,b)=>a+b,0)+'개')+'</div></div>';
 }
 hudSet95(opsHud78,body);opsHud78.style.display='block';
}
function trackDirection99(q){const d=delta(Math.atan2(q.y-p.y,delta(q.x,p.x,rings[p.f].size)),p.a,TAU);return Math.abs(d)<.55?'전방':Math.abs(d)>2.60?'후방':d>0?'우측':'좌측'}
function mapOps78(project){
 const scan=gridState100()?.alarm;if(mode!=='hunter'&&scan?.f===p.f&&scan.until>elapsed){const q=project(scan.x,scan.y);if(q&&q[0]>4&&q[0]<236&&q[1]>4&&q[1]<236){mc.save();mc.strokeStyle='#f79574';mc.lineWidth=2;mc.setLineDash([3,3]);mc.beginPath();mc.arc(q[0],q[1],9,0,TAU);mc.stroke();mc.restore()}}
 if(mode==='hunter'&&p.track99?.f===p.f&&p.track99.until>elapsed){const q=project(p.track99.x,p.track99.y);if(q&&q[0]>4&&q[0]<236&&q[1]>4&&q[1]<236){mc.save();mc.strokeStyle='#ffa761';mc.lineWidth=2;mc.setLineDash([3,3]);mc.beginPath();mc.arc(q[0],q[1],10,0,TAU);mc.stroke();mc.restore()}}
 for(const n of routeMarkers84())if(n.f===p.f){const q=project(n.x,n.y);if(q&&q[0]>4&&q[0]<236&&q[1]>4&&q[1]<236){mc.save();mc.strokeStyle=n.grid100?'#65e8dc':'#ffbd65';mc.lineWidth=2;mc.strokeRect(q[0]-5,q[1]-5,10,10);mc.restore()}}
 if(!enabledOps78())return;
 const v=net?.entered?netState.ops78:viewOps78(facility78),e=v.e;
 const mark=(x,y,color,size)=>{const q=project(x,y);if(!q||q[0]<4||q[0]>236||q[1]<4||q[1]>236)return;mc.save();mc.strokeStyle=color;mc.lineWidth=2;mc.beginPath();mc.arc(q[0],q[1],size,0,TAU);mc.stroke();mc.restore()};
 if(e?.f===p.f){mark(e.x,e.y,'#ffbe59',7);if(elapsed>=e.start&&e.kind==='fire')mark(e.x,e.y,'#ff6543',12);if(elapsed>=e.start&&e.kind==='lock')for(const i of e.locked||[]){const a=rings[e.f].rooms[i];if(a?.lock98&&!a.broken)mark(a.doorX+.5,a.doorY+.5,'#ff6543',5)}}
 if(mode!=='hunter')for(const a of puzzleView83()||[])if(!a.done){const q=a.seen?a.console:a.log;if(q.f===p.f)mark(q.x,q.y,a.seen?'#66e7ff':'#cc9aff',8)}
 if(mode!=='hunter'&&access79)for(const [i,g] of access79.gates.entries())if(g.f===p.f&&!access79.opened[i]){const a=rings[g.f].rooms[g.i];mark(a.doorX+.5,a.doorY+.5,access79.keys[i]?'#79e8ea':'#e18d6f',5)}
 if(mode==='hunter'&&scanOps78(e,elapsed,p.f))for(const q of squad)if(q.f===p.f&&q.life>0&&!q.out&&!q.escaped&&!q.hidden&&!q.cab&&!q.lift&&!q.low56&&!safeRoom97(roomAt(q),4))mark(q.x,q.y,'#ff8358',6);
 for(const a of rings[p.f].rooms)if(a.security100&&!a.broken)mark(a.doorX+.5,a.doorY+.5,'#65e8dc',5);
 if(mode!=='hunter'&&v.rewardUntil>elapsed&&m.f===p.f&&m.stun!==Infinity)mark(m.x,m.y,'#ff5858',7);
}
function powerTick(){if((mode!=='story'&&!isArena())||(mode==='story'&&!storyHasThreatV35(campaignV35)))return;const op=eventOps78();if(!net?.entered&&op)nextBlackout=Math.max(nextBlackout,op.end+12);if(!net?.entered&&!op&&elapsed>=nextBlackout){blackoutUntil=elapsed+8;nextBlackout=elapsed+55+Math.random()*35;}let active=blackoutActive();if(active!==blackoutOn){blackoutOn=active;toneSfx(active?'poweroff':'poweron');say(active?(opsBlackout78(p.f)?'링 분전망 정전 · 비상단말 수리':'전력 차단 · 8초 / 손전등 사용'):'전력 복구');}}
function pickup(){if(p?.seat)return;if(net?.entered){netAction('v');return;}if(!running||mode==='hunter'||cabState||hidden||scare||liftRide||p.life<=0)return;let t=target(),s=t?.type==='spot'&&t.ref.item&&(t.item||t.ref.kind==='cabinet'||t.ref.r?.kind==='cafeteria'&&t.ref.kind==='drawer')&&(t.ref.kind!=='drawer'||drawerIsOpenV34(t.ref,t.ref.itemSlot||0))?t.ref:null;if(!s||s.r?.sealed79)return say('열린 서랍 칸이나 바닥의 아이템에 접근하세요.');if(access79&&s.r&&(accessKey79(s.item)>=0||s.item==='catalyst79')&&roomAt(p)!==s.r)return say('방 안에서 아이템을 회수하세요.');if(s.item==='energy92'){if(!plazaUseSupply92(p,s))return say('스태미나 충분 · 에너지 팩 보존');gesture56('drawer');toneSfx('pickup');say('에너지 팩 · 스태미나 최대 +48');return;}if(takeKey79(s)){gesture56('drawer');return;}if(inv.length>=3)return say('인벤토리가 가득 찼습니다.');inv.push(s.item);say(itemNames[s.item]+' 획득');s.item=null;s.searched=true;gesture56(s.kind==='floor'?'floor':'drawer');toneSfx('pickup');}
function stepVisual(dt){tickCratesV34(rings,dt,(f,b)=>{if(!net?.entered)sound51(m,f,b.tx,b.ty,"crate");if(p?.f===f&&dist(p.x,p.y,b.tx,b.ty,rings[f].size)<9){noiseSfx(.19,.095,45,450);beep(78,29,.22,.075,0,"triangle");}});for(let ring of rings){for(let a of ring.rooms){a.anim=Math.max(0,Math.min(1,(a.anim??(a.open?1:0))+(a.open?1:-1)*dt/.72));const t=a.breach97||0;a.breachView97=a.broken?DOOR_BREAK97:t?Math.min(t,(a.breachView97||0)+dt*1.3):0}for(let s of ring.spots)if(s.kind==='drawer'){s.openLevel=s.openLevel||0;s.anims=s.anims||[0,0,0];for(let i=0;i<3;i++){let target=drawerIsOpenV34(s,i)?1:0;s.anims[i]=Math.max(0,Math.min(1,(s.anims[i]??0)+Math.sign(target-s.anims[i])*Math.min(Math.abs(target-s.anims[i]),dt/.42)));}s.anim=s.anims[0]||0;}}lightFlicker+=(lightTarget-lightFlicker)*(1-Math.exp(-dt*9));if(mode==='story'&&campaignV35?.episode===0&&(medWake||storyPendingV35||storyCutV35?.bright)){lightTarget=.96;lightFlicker=Math.max(.94,lightFlicker);nextFlicker=performance.now()+1500;}else if(performance.now()>nextFlicker){let b=blackoutActive();if(b){lightTarget=.80;nextFlicker=performance.now()+600;}else if(lightTarget<.68){lightTarget=.84;nextFlicker=performance.now()+3500+Math.random()*6500;}else{lightTarget=.51+Math.random()*.10;nextFlicker=performance.now()+220+Math.random()*240;}} }
function beginMonsterLift(l,to){let r=rings[m.f],ix=r.lifts.indexOf(l.x);if(!rings[to]||Math.abs(to-m.f)!==1||ix<0||liftDisabled98(eventOps78(),elapsed,m.f,to,ix,gridState100())||liftRide&&liftRide.ix===ix&&[liftRide.from,liftRide.to].some(f=>f===m.f||f===to))return false;m.lift={from:m.f,to,ix,originX:l.x,t:0,arrived:false};m.x=l.x;m.y=6.5;m.nav80=null;m.path=[];m.moving=0;m.attackReady=false;m.wind=0;if(p.f===m.f)toneSfx('doorclose');return true;}
function monsterLiftTick(dt){let l=m.lift;if(!l)return false;l.t+=dt;m.moving=0;if(!l.arrived&&l.t>=5){if(liftRide&&(liftRide.to===l.to||liftRide.from===l.to)&&liftRide.ix===l.ix){l.t=5;return true;}l.arrived=true;m.f=l.to;m.x=rings[m.f].lifts[l.ix];m.y=6.5;m.pose=null;m.path=[];m.repath=0;if(p.f===m.f){toneSfx('dooropen');say('다른 승강기에서 움직임이 감지됩니다.');}}if(l.t>=6.05){m.lift=null;aiCD=1;hitCD=Math.max(hitCD,1.15);}return true;}
// Menu handlers exist before the renderer script and its asynchronous assets.
const lodHistoryV28=new Map();
let rendererReady49=false;
function setRendererReady49(value){
 rendererReady49=value;
 for(const id of ['storyNew','story','free','lab','windowtest','lifttest','pursuit59','arena','hunter','researchtest','warehousetest','plazatest','plazahunter']){
  const button=$(id);
  if(button)button.disabled=!value;
 }
}
setRendererReady49(false);
window.addEventListener('error',event=>{
 if(!rendererReady49&&event.target?.tagName==='SCRIPT'&&/\/client-3[.]/.test(event.target.src)){
  $('notice').textContent='3D 실행 파일을 불러오지 못했습니다. 새로고침해 주세요.';
 }
},true);
let pursuit59=false,aidPanel59=null;
const remains59=[];let blood82=bloodState82(),netBlood82=[];
function startChase59(level=2){
 if(net)return netSay('먼저 방에서 나가세요.');if(!rendererReady49)return;
 reset('arena',false,true);pursuit59=true;squad=[];p.job81=0;
 const r=rings[0];
 Object.assign(p,{f:0,x:15.5,y:6.5,a:0,life:2,stam:STAMINA_MAX92});
 Object.assign(m,{f:0,x:10.5,y:6.5,heading:0,stun:0,moving:1,wind:0,repath:0,path:[]});
 stage=level;elapsed=0;abilityCD=5;hitCD=0;arenaAttackCD=0;
 say('즉시 추격 · 뒤쪽 5m · Shift 달리기 · [ ] 단계 변경 · F6 재시작');
}
let team60={},power60=0,markers60=[],ping60=0,helper60=null,hud60=null,lights60=[],mic60=null,request60=0,play60={},lastPing60=0;
function active60(){return running&&p&&p.life>0&&mode!=='hunter'&&!pursuit59&&(mode==='arena'||net?.kind==='story')&&!scare&&!medWake&&!liftRide&&!hidden&&!storyCutV35&&!storyModalV35}
function stop60(){
 request60++;
 const mic=mic60;mic60=null;
 if(mic){mic.stream.getTracks().forEach(t=>t.stop());if(mic.node){mic.node.onaudioprocess=null;mic.node.disconnect()}mic.source?.disconnect()}
}
addEventListener('keyup',e=>{if(e.code==='KeyN')stop60()});
addEventListener('blur',stop60);
addEventListener('pagehide',stop60);
async function talk60(radio){
 if(!net?.entered)return say('음성 송신은 온라인 생존자 전용');
 if($('overlay').style.display==='flex')return;if(!audioEnabled)return say('H 키로 소리를 켜세요');
 const id=++request60;
 audioStart();
 try{
  if(!audioCtx)throw Error();
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});
  if(id!==request60||!keys.KeyN||!active60()||!ready60(p)){stream.getTracks().forEach(t=>t.stop());return}
  mic60={stream,radio,data:''};
  const source=mic60.source=audioCtx.createMediaStreamSource(stream),node=mic60.node=audioCtx.createScriptProcessor(2048,1,1);
  let phase=0,sum=0,n=0;
  node.onaudioprocess=e=>{
   if(!mic60||id!==request60)return;
   if(!keys.KeyN||!active60()||!ready60(p)||!audioEnabled||document.hidden||!net?.entered){stop60();return}
   let buf='';
   for(const x of e.inputBuffer.getChannelData(0)){
    sum+=x;n++;phase+=8000;
    if(phase>=audioCtx.sampleRate){
     phase-=audioCtx.sampleRate;
     const u=Math.max(-1,Math.min(1,sum/n*2));
     buf+=String.fromCharCode(128+Math.round(127*Math.sign(u)*Math.log1p(255*Math.abs(u))/Math.log(256)));
     sum=n=0;
    }
   }
   mic60.data=(mic60.data+buf).slice(-2400);
  };
  source.connect(node);node.connect(audioCtx.destination);
  if(radio)noiseSfx(.11,.025,400,2900);
 }catch{if(id===request60){stop60();say('마이크를 사용할 수 없습니다 · 권한 확인')}}
}
function send60(k){
 const packet={ping60};ping60=0;
 if(mic60&&k.KeyN&&mic60.data.length>=160&&active60()&&ready60(p)){
  packet.voice60={radio:mic60.radio,data:btoa(mic60.data)};mic60.data='';
 }
 return packet;
}
function receive60(t){
 if(!t||mode==='hunter')return;
 markers60=t.marks||[];team60=t.work||{};power60=t.power?elapsed+t.power:0;
 if(t.released)rings[0].rooms.find(a=>a.kind==='storage').released60=true;
 if(!audioCtx||!audioEnabled||audioCtx.state!=='running'||!running||p.life<=0||t.audio?.length>9)return;
 for(const v of t.audio||[]){
  const raw=atob(v.data),buf=audioCtx.createBuffer(1,raw.length,8000),out=buf.getChannelData(0);
  let last=0;
  for(let i=0;i<raw.length;i++){
   const z=(raw.charCodeAt(i)-128)/127,x=Math.sign(z)*Math.expm1(Math.abs(z)*Math.log(256))/255;
   out[i]=v.gain*(v.radio?.85*x-.52*last+.022*(Math.random()-.5):x);last=x;
  }
  const src=audioCtx.createBufferSource();src.buffer=buf;src.connect(bus61(audioCtx));
  const at=Math.max(audioCtx.currentTime+.012,play60[v.slot]||0);
  if(at-audioCtx.currentTime<.48){src.start(at);play60[v.slot]=at+buf.duration}
 }
}
function pingTeam60(danger){
 if(elapsed<lastPing60)return;
 lastPing60=elapsed+1;gesture56('point');beep(danger?440:840,danger?240:1060,.12,.04);
 if(net?.entered)ping60=danger?2:1;
 else markers60=[{slot:-1,f:p.f,x:p.x,y:p.y,danger,until:elapsed+6}];
 say(danger?'위험 위치 표시':'현재 위치 표시');
}
function localTeam60(dt){
 const key=active60()&&ready60(p)&&keys.Digit5&&station60(world59(),p);
 const allowed=key&&(key==='door'||elapsed>=power60);
 const cost=b=>Math.abs(p.f-b.f)*200+dist(b.x,b.y,p.x,p.y,rings[p.f].size)/repairRate81(b);
 const retain=helper60&&!helper60.out&&!helper60.escaped&&!helper60.down59&&!helper60.help59;
 const partner=allowed?(retain?helper60:squad.filter(b=>ready60(b)&&!b.help59).sort((a,b)=>cost(a)-cost(b))[0]):null;
 if(partner!==helper60){
  for(const b of [helper60,partner])if(b){b.goal=null;b.repath=0}
  helper60=partner;
 }
 work60(world59(),[p,...squad],dt,team60,q=>allowed&&(q===p||q===helper60),k=>{
  if(k==='door'){doorVersion++;toneSfx('dooropen');say('방호문 개방')}
  else{blackoutUntil=0;power60=elapsed+120;nextBlackout=Math.max(nextBlackout,power60);if(facility78?.current?.kind==='power')completeOps98(facility78,[p,...squad],elapsed);say('보조 전력 복구 · 120초')}
 });
}
function clear60(){
 stop60();team60={};power60=ping60=lastPing60=0;helper60=null;markers60=[];play60={};
 for(const el of [hud60,...lights60])if(el)el.style.display='none';
}
function display60(){
 for(const el of lights60)el.style.display='none';
 if(hud60)hud60.style.display='none';
 if(!active60()||netState?.me?.escaped)return;
 const make=css=>{const el=document.createElement('div');el.style.cssText='position:fixed;z-index:7;pointer-events:none;font:600 12px monospace;color:#cdffff;text-shadow:0 1px 3px black;'+css;document.body.appendChild(el);return el};
 hud60??=make('left:50%;bottom:11%;transform:translateX(-50%);background:#061822dc;padding:6px 11px;border-left:2px solid #6efcdf;max-width:85vw');
 const key=(net?.entered?squad.some(b=>!b.out&&!b.escaped&&b.life>0):squad.some(b=>!b.out&&!b.escaped))?station60(world59(),p):'',work=team60[key],parts=[];
 if(mic60)parts.push(mic60.radio?'무전 송신 중':'근접 송신 중');
 if(power60>elapsed)parts.push('전력 안정 '+Math.ceil(power60-elapsed)+'초');
 if(key&&keys.Digit5&&helper60&&helper60.f!==p.f)parts.push('동료 이동 중 · '+rings[helper60.f].n+'링');
 if(key&&(key==='door'||power60<=elapsed))parts.push((key==='door'?'방호문':'발전기 수리')+' · 5 길게 · '+(work?.n||0)+'/2 · '+Math.floor((work?.progress||0)*100)+'%');
 if(!parts.length&&elapsed<12)parts.push('4 위치 · Shift+4 위험 · 5 협동'+(net?.entered?' · N 근접 음성 · Shift+N 무전':''));
 let i=0;
 const n=rings[p.f].size;
 for(const b of [...squad,...markers60]){
  const mark=b.until!==undefined;
  if(mark?b.until<=elapsed:b.out||b.escaped||b.lift||b.life<=0)continue;
  const dx=delta(b.x,p.x,n),dy=b.y-p.y,d=Math.hypot(dx,dy),ang=delta(Math.atan2(dy,dx),p.a,TAU);
  const label=mark?(b.danger?'위험':'집결'):'S'+(Number.isInteger(b.slot)?b.slot+1:b.id);
  if(mark)parts.push((b.slot>=0?'S'+(b.slot+1)+' ':'')+label+' '+rings[b.f].n+(b.f===p.f?' '+Math.round(d)+'m '+(Math.abs(ang)<.25?'정면':Math.abs(ang)>2.65?'뒤':ang>0?'오른쪽':'왼쪽'):'링'));
  if(b.f!==p.f||d<.45||Math.abs(ang)>1.38||(!mark&&(d>14||!clearLine(p.f,p.x,p.y,b.x,b.y))))continue;
  const ahead=Math.cos(ang)*d,h=(b.down59?.46:1.07)-crouchY,depth=ahead*Math.cos(pitch)+h*Math.sin(pitch);
  if(depth<.2)continue;
  const t=innerHeight/(2*Math.tan(Math.PI/6.4)*depth),x=innerWidth/2+Math.sin(ang)*d*t,y=innerHeight/2-(h*Math.cos(pitch)-ahead*Math.sin(pitch))*t;
  if(x<12||x>innerWidth-12||y<10||y>innerHeight-10)continue;
  const el=lights60[i]??=make('transform:translate(-50%,-100%);border-bottom:3px solid currentColor;background:#08131da0;padding:2px 4px;box-shadow:0 3px 7px -3px currentColor');i++;
  el.style.display='block';el.style.left=x+'px';el.style.top=y+'px';el.style.color=b.danger||b.down59?'#ff7664':b.inj59?'#ffca74':'#70ffdf';el.textContent=label+(b.down59?' '+Math.ceil(b.down59)+'s':'');
 }
 hud60.classList.add('hudFloat95');hudSet95(hud60,'<div class="hudPillLine95">'+hudPills95(parts)+'</div>');hud60.style.display=parts.length?'block':'none';
}
function world59(){return {rings,roomAt,solid,delta,wrap,dist,clearLine,move}}
let hunterPreview61=false,watchIndex61=0,fade61=0,lensHit82=0,spec94=null;
function spectator94(){return running&&p?.life<=0&&p.deaths94>=2&&!p.respawn}
function spectatorEnter94(){
 if(spec94)return;spec94={kind:'free',index:0,cam:{f:p.f,x:p.x,y:p.y,a:p.a||0,h:1.55,pitch:0,life:0,ghost94:true}};
 keys={};pendingEV34=null;netQueue=[];stop60();hidden=false;cabState=liftRide=medWake=scare=null;pitch=fade61=lensHit82=0;damage=0;$('scarefx').style.opacity=0;probeReady=false;
}
function spectatorTargets94(){return squad.filter(b=>b.life>0&&!b.escaped&&!b.respawn)}
function spectatorPose94(){
 if(!spec94)return null;
 let q=spec94.kind==='hunter'&&m.f>=0&&m.stun!==Infinity?m:spec94.kind==='survivor'?spectatorTargets94()[spec94.index%Math.max(1,spectatorTargets94().length)]:null;
 if(!q){spec94.kind='free';return spec94.cam}
 const cam=spec94.cam,kind=spec94.kind;
 Object.assign(cam,public59(q),{f:q.f,x:q.x,y:q.y,a:q.heading??q.a??0,pitch:q.pitch94||0,h:1.55,life:q.life??2,ghost94:false,seat:q.seat||null,hidden:!!q.hidden,cab:q.cab||null,lift:q.lift&&typeof q.lift==='object'?q.lift:null,stam:q.stam??160,jumpZ:q.jumpZ||0,plazaAir93:!!q.plazaAir93||!!q.plazaMotion91&&q.plazaMotion91.kind!=='stair',low56:!!q.low56,gait:q.gait,moving:q.moving,light94:!!q.light94,name:kind==='hunter'?'감염체':q.name||'AI '+q.id});
 return cam
}
function spectatorSwitch94(kind,delta=0){
 spectatorEnter94();if(kind==='survivor'){const list=spectatorTargets94();if(!list.length){say('관전 가능한 생존자가 없습니다.');return}spec94.index=(spec94.index+delta+list.length)%list.length}
 if(kind==='hunter'&&(m.f<0||m.stun===Infinity)){say('관전 가능한 감염체가 없습니다.');return}
 spec94.kind=kind;spec94.cam.view61=null;spec94.cam.camAir93=null;spec94.cam.ghost94=kind==='free';if(kind==='free'){Object.assign(spec94.cam,{life:0,seat:null,cab:null,lift:null,hidden:false,jumpZ:0,light94:false,h:1.55});}
 probeReady=false;viewPoseV34=null;spectatorPose94();
}
function spectatorStep94(dt){
 spectatorEnter94();const q=spectatorPose94();if(spec94.kind!=='free'||$('overlay').style.display==='flex')return;
 q.ghost94=true;q.life=0;const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=Number(!!keys.KeyD)-Number(!!keys.KeyA),n=Math.max(1,Math.hypot(f,s)),v=dt*(keys.ShiftLeft||keys.ShiftRight?10:5.4),r=rings[q.f];
 if(keys.ArrowLeft)q.a-=dt*1.9;if(keys.ArrowRight)q.a+=dt*1.9;
 q.x=r.complex?Math.max(.3,Math.min(r.size-.3,q.x+v*(Math.cos(q.a)*f*Math.cos(q.pitch)-Math.sin(q.a)*s)/n)):wrap(q.x+v*(Math.cos(q.a)*f*Math.cos(q.pitch)-Math.sin(q.a)*s)/n,r.size);
 q.y=Math.max(.25,Math.min(12.75,q.y+v*(Math.sin(q.a)*f*Math.cos(q.pitch)+Math.cos(q.a)*s)/n));
 q.h+=v*(Number(!!keys.Space)-Number(!!keys.KeyC)+f*Math.sin(q.pitch)/n);
 const dir=q.h>PLAZA_HEIGHT91-.04?1:q.h<.15?-1:0;if(dir&&rings[q.f+dir]){const next=rings[q.f+dir];q.x=plazaInside91(r,q.x)?plazaMapped91(rings,q,q.f+dir):q.x/r.size*next.size;q.f+=dir;q.h-=dir*PLAZA_HEIGHT91;probeReady=false}
 q.h=Math.max(.15,Math.min(PLAZA_HEIGHT91-.04,q.h));
}
function spectatorKey94(e){
 if(!spectator94()&&!(p?.respawn>0))return false;e.preventDefault();if(p.respawn>0){if(e.code==='Escape'&&!e.repeat)pause();return true}
 spectatorEnter94();keys[e.code]=true;if(e.repeat)return true;
 if(e.code==='Digit1')spectatorSwitch94('free');
 else if(e.code==='Digit2')spectatorSwitch94('hunter');
 else if(e.code==='Digit3')spectatorSwitch94('survivor');
 else if(e.code==='BracketLeft'||e.code==='BracketRight')spectatorSwitch94('survivor',e.code==='BracketRight'?1:-1);
 else if(e.code==='Escape')pause();return true
}
// Generate irregular translucent blood material, never an external texture.
function bloodBlot82(c,r,x,y,rx,ry,angle=0,alpha=1){
 if(rx<=0||ry<=0)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);c.globalAlpha=alpha;
 const g=c.createRadialGradient(-.15,-.18,.06,0,0,1.12);g.addColorStop(0,'#36070c');g.addColorStop(.62,'#490b10');g.addColorStop(.88,'#64151b');g.addColorStop(1,'rgba(75,11,16,.32)');
 const pts=[];for(let i=0;i<26;i++){const a=i*TAU/26,k=.78+r()*.32;pts.push([Math.cos(a)*k,Math.sin(a)*k])}
 c.beginPath();c.moveTo((pts[25][0]+pts[0][0])/2,(pts[25][1]+pts[0][1])/2);
 for(let i=0;i<26;i++){const a=pts[i],b=pts[(i+1)%26];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.closePath();c.fillStyle=g;c.fill();c.restore()
}
function hitLens82(){
 const canvas=$('bloodLens82');if(!canvas)return;const c=canvas.getContext('2d'),r=rng78(Math.floor(Math.random()*4294967296));c.clearRect(0,0,640,360);
 for(let i=0;i<26;i++){const side=i%4,x=side===0?5+r()*105:side===1?535+r()*105:r()*640,y=side===2?r()*48:side===3?312+r()*48:r()*360;const rad=i<5?6+r()*15:1.2+r()*5;bloodBlot82(c,r,x,y,rad,rad*(.5+r()*.75),r()*TAU,.35+r()*.42)}
 lensHit82=1;canvas.style.opacity='.72';
}
const buses61=new WeakMap();
function bus61(ctx){
 if(!ctx.createGain)return ctx.destination;
 if(!buses61.has(ctx)){
  const gain=ctx.createGain();gain.connect(ctx.destination);buses61.set(ctx,gain);
 }
 return buses61.get(ctx);
}
function watch61(list){
 const alive=list.filter(q=>!q.out&&!q.escaped&&q.life>0);
 return alive[((watchIndex61%alive.length)+alive.length)%alive.length]||list.find(q=>!q.escaped&&q.life>0);
}
function reset61(){
 watchIndex61=0;spec94=null;hunterPreview61=false;fade61=lensHit82=0;cv.style.filter='';if($('bloodLens82'))$('bloodLens82').style.opacity='0';
 if(audioCtx&&buses61.has(audioCtx))buses61.get(audioCtx).gain.value=1;
}
function effects61(dt){
 const active=mode!=='hunter'&&!medWake&&!storyCutV35&&!scare&&!(net?.entered&&netState?.me?.escaped)&&p.life>0;
 if(active&&p.breath99>.62&&audioCtx&&elapsed>=(p.breathFx99||0)){p.breathFx99=elapsed+1.45;noiseSfx(.31,.018+Math.min(.018,p.breath99*.016),130,890)}
 const goal=active?injuryVision82(p):0;fade61+=(goal-fade61)*(1-Math.exp(-dt*(goal>fade61?8:4)));if(fade61<.004)fade61=0;
 const lens=$('bloodLens82');if(lens&&lensHit82>0){lensHit82=Math.max(0,lensHit82-dt*(p.inj59?.16:.52));lens.style.opacity=(active?lensHit82*.65:0).toFixed(2)}
 if(audioCtx&&buses61.has(audioCtx))buses61.get(audioCtx).gain.value=1-.70*Math.max(0,(fade61-.43)/.57);
}
function markDead59(q,slot){
 remains59.push({x:q.x,y:q.y,f:q.f,slot,stain82:Math.max(q.stain82||0,3),heading:q.heading??q.a??0,born:performance.now()/1000});
 if(remains59.length>8)remains59.shift();
}
function localHit59(q,enemy){
 if(!wound59(q,enemy,stage,world59()))return false;bloodHit82(blood82,world59(),q,enemy,elapsed);
 if(q===p){hitLens82();damage=1;hitCD=5;if(!pursuit59&&!p.down59){startScare(false);scare.injury59=true}toneSfx('hit');say(p.down59?'다운 · 구조 대기': '부상 · B 길게 눌러 자가 치료')}
 else q.immune=5;
 return true;
}
function rescueTick59(dt){
 const team=mode==='hunter'?squad:[p,...squad];
 const h=mode==='hunter'?p:m;
 for(const q of team)respawn94(q,dt,b=>{const at=medicalPoint(b===p?1:(b.id-1)&3);Object.assign(b,{f:0,x:at.x,y:at.y,a:Math.PI/2,heading:Math.PI/2,goal:null,route:[],repath:0,lift:0});if(b===p){pitch=0;hitCD=3;hidden=false;liftRide=cabState=null;keys={};spec94=null;probeReady=false;crouchY=crewEye55;say('의무실 부활 완료 · 마지막 생명')}else arenaNotice='AI '+b.id+' · 의무실 부활'});
 for(const k of ['strike61','roar61'])h[k]=Math.max(0,(h[k]||0)-dt);
 if(mode==='hunter'){p.stun=Math.max(0,(p.stun||0)-dt);p.immune=Math.max(0,(p.immune||0)-dt)}
 const prior=h.roar61;
 const patient=team.find(q=>q.down59>0)||team.find(q=>q.life>0&&q.bleed99>0&&q.blood99<55);
 const helper=patient?squad.filter(b=>b!==patient&&!b.out&&!b.down59&&!b.escaped&&b.f===patient.f&&!b.lift).sort((a,b)=>dist(a.x,a.y,patient.x,patient.y,rings[a.f].size)/medicalRate81(a)-dist(b.x,b.y,patient.x,patient.y,rings[b.f].size)/medicalRate81(b))[0]:null;
 for(const b of squad){
  const goal=b===helper?patient:null;
  if(b.help59!==goal){b.goal=null;b.repath=0;b.help59=goal}
 }
 const concealed=mode!=='hunter'&&(hidden||cabState||liftRide||medWake);if(concealed)p.trace82=null;bodyTick99(world59(),team,dt,elapsed,(q,k)=>{if(k==='breath'||k==='cough')sound51(h,q.f,q.x,q.y,k);else if(q===p)say(k==='collapse'?'과다출혈 · 구조 필요':k==='bandage'?'안전구역 · 지혈 완료':'의무실 · 부상 회복')},q=>q===p&&(concealed||p.seat));tickBlood82(blood82,world59(),concealed?squad:team,elapsed);medical59(team,world59(),dt,q=>q===p?{a:keys.KeyA,d:keys.KeyD,aid:keys.KeyX,haul:keys.KeyY,self:keys.KeyB}:{aid:q===helper},q=>{
  markDead59(q,q===p?0:(q.id-1)&3);
  if(q===p){
   if(!death94(p))return;keys={};pendingEV34=null;hidden=false;cabState=liftRide=medWake=scare=null;$('scarefx').style.opacity=0;stop60();
   for(const item of inv)rings[p.f].spots.push({x:p.x,y:p.y,item,kind:'floor',searched:true});
   inv=[];if(p.respawn>0)say('사망 · 의무실 부활까지 5초');else spectatorEnter94();
  }else{if(q.defense81){rings[q.f].spots.push({x:q.x,y:q.y,item:q.defense81,kind:'floor',searched:true});q.defense81=null}death94(q);q.out=true;q.moving=0;arenaNotice='AI '+q.id+(q.respawn?' · 5초 뒤 부활':' · 최종 사망')}
 },(q,k)=>{if(q===p){hitCD=4;if(k==='revive'||k==='escape'){liftRide=null;liftCD=.85;keys={};pitch=0;}}say(k==='escape'?'붙잡힘 탈출':k==='revive'?'동료 구조 성공':'치료 완료');toneSfx('success')});
 if(h.roar61>prior&&p.f===h.f)toneSfx('roar');
}
function panel59(){
 if(!aidPanel59){
  aidPanel59=document.createElement('div');
  aidPanel59.style.cssText='position:fixed;bottom:17%;left:50%;transform:translateX(-50%);z-index:12;pointer-events:none;color:#deeff5;background:#06141ee8;padding:8px 15px;border-left:3px solid #57dbcf;font:600 13px system-ui;text-align:center;white-space:pre-line';
  document.body.appendChild(aidPanel59);
 }
 let text='';
 if(running&&p&&mode!=='hunter'&&!medWake&&!scare&&!hidden&&!liftRide&&p.life>0){
  if(pursuit59)text='추격 S'+(stage+1)+' · '+(HUNT_LABEL80[m.state51]||'탐색')+'   ·   [ ] 단계   ·   F6 재시작\n';
  if(p.grip61>0)text+='붙잡힘 · A / D 번갈아 누르기  '+p.resist61+'/6   ·   '+p.grip61.toFixed(1)+'초';
  else if(squad.some(b=>b.grip61>0&&b.f===p.f&&dist(p.x,p.y,b.x,b.y,rings[p.f].size)<1.12))text+='X 길게 · 붙잡힌 동료 구출';
  else if(p.down59)text+=(p.drag59?'끌려가는 중':p.carried59?'동료가 운반 중':'다운 · WASD 기어가기')+'  '+Math.ceil(p.down59)+'초';
  else if(p.action59)text+=({self:'자가 치료',revive:'심폐소생',aid:'동료 치료'}[p.action59])+'  '+Math.floor(100*p.progress59)+'%';
  else if(p.haul59)text+='부축 중 · Y 놓기';
  else if(squad.some(b=>b.inj59&&b.life>0&&!b.out&&b.f===p.f&&dist(b.x,b.y,p.x,p.y,rings[p.f].size)<1.12))text+='X 길게 · 구조 / 치료     Y 길게 · 운반';
  else if(p.inj59)text+=(p.hazardInj98?'환경 손상':p.inj59===1?'다리 부상':'상체 부상')+(p.used59?' · 동료 치료 필요':' · B 길게 자가 치료');
 }
 if(running&&mode==='hunter'&&hunterPreview61)text='시점 테스트 S'+(stage+1)+' · [ ] 전환 · F6 자동 진화';
 if(running&&mode==='hunter'&&p.hold61>0)text='붙잡는 중 · '+p.hold61.toFixed(1)+'초';
 if(running&&p.respawn>0)text='의무실 부활 · '+Math.ceil(p.respawn)+'초';else if(spectator94())text='관전 · '+(spec94?.kind==='hunter'?'감염체 시점':spec94?.kind==='survivor'?(spec94.cam.name||'생존자')+' 시점':'자유 비행')+'\n1 자유 비행 / 2 감염체 / 3 생존자 / [ ] 전환\nWASD 이동 · SPACE 상승 · C 하강 · SHIFT 가속';
 aidPanel59.classList.add('hudFloat95','hudAid95');aidPanel59.hidden=!text;if(text){
 if(spectator94())hudSet95(aidPanel59,hudHead95('관전',spec94?.kind==='hunter'?'감염체 시점':spec94?.kind==='survivor'?(spec94.cam.name||'생존자'):'자유 비행')+hudAction95(hudKeys95(HUD_KEYS95.spectator)));
 else if(p.respawn>0)hudSet95(aidPanel59,hudHead95('의무실 부활',Math.ceil(p.respawn)+'초')+hudMeter95('이송 대기',Math.max(0,Math.floor(5-p.respawn)),5));
 else hudSet95(aidPanel59,text.split('\n').filter(Boolean).map(t=>'<div>'+hudPrompt95(t)+'</div>').join(''));
}
}

function reset(which,keepLoop=false,practice78=false){if(!rendererReady49)return;const prior94=which==='story'&&keepLoop&&p?(p.deaths94||0):0;reset61();clear60();pursuit59=false;remains59.length=0;blood82=bloodState82();netBlood82=[];lodHistoryV28.clear();perfV28.level=0;perfV28.slow=perfV28.fast=0;perfV28.changed=performance.now();labDuck=false;blackoutUntil=0;nextBlackout=55+Math.random()*25;blackoutOn=false;lightFlicker=.84;lightTarget=.84;nextFlicker=performance.now()+3500+Math.random()*6500;if(net&&!net.entered){netSay('먼저 방에서 나가세요.');return;}cabState=null;scare=null;medWake=null;squad=[];arenaDelivered=new Set();arenaNotice='';footCD=0;ambientCD=0;mode=which;liftRide=null;build();facility78=!net?.entered&&!practice78&&(isArena()||which==='story')?createOps78(world59(),undefined,which==='story'):null;access79=facility78&&isArena()?setupAccess79(world59()):null;puzzles83=createPuzzles83(world59(),access79);routes84=facility78&&isArena()?createRoutes84(world59(),false,puzzles83):null;facilityGrid100=facility78?createFacility100(world59(),puzzles83,routes84):null;gridHelper100=null;winRoute84=null;routeHUDAt84=0;if(routeHud84)routeHud84.style.display='none';if(puzzleHud83)puzzleHud83.style.display='none';opsHelper78=null;nextOpsHud78=0;buildScene();doorVersion=0;probeKey="";probeFace=0;probeReady=false;pitch=0;const r=rings[0].rooms[0];p={f:0,x:r.doorX-2.2,y:6.5,a:0,life:prior94>=2?0:2,deaths94:prior94,stam:STAMINA_MAX92};resetHopV34(p);const r2=rings[2].rooms[3];m={f:2,x:r2.doorX+.5,y:6.5,stun:0,path:[],repath:0,heading:0,gait:0,moving:0};if(which==='lab'){m.f=p.f;m.x=p.x+3.3;m.y=p.y;m.heading=Math.PI;m.x=p.x+2.75;m.labOrigin=m.x;m.labDir=1;}inv=[];abilityCD=6;slowTimer=0;slowFired=false;revealTimer=roarTimer=mutateTimer=0;labWalk=false;unlocked=new Set();elapsed=0;stage=0;selected=0;dead=won=hidden=false;liftCD=aiCD=hitCD=damage=0;keys={};if(!keepLoop)loop=1;started=true;running=true;if(isArena())setupArena();else if(which==='story'&&!net?.entered)assignJobs81([p]);$('scarefx').style.opacity=0;$('overlay').style.display='none';say(which==='story'?'기록을 조사하고 시설의 비밀을 확인하세요.':which==='lab'?'[ / ] 키로 감염자 단계 전환':'자유 탐색 · Q/Z 승강기');audioStart();toneSfx(which==='story'?'alarm':'click');capture();storyResetV35(which,keepLoop);}
let lastMouse=null,lookEnabled=false,wasLocked=false,lookStatus='';
function capture(){lookEnabled=true;lastMouse=null;cv.style.cursor='crosshair';if(document.pointerLockElement===cv)return;try{if(!cv.requestPointerLock){lookStatus='대체 마우스 모드';return;}const q=cv.requestPointerLock();if(q?.catch)q.catch(()=>{lookStatus='대체 마우스 모드';});}catch(e){lookStatus='대체 마우스 모드';}}
function mouseLook(dx,dy){if(spectator94()){spectatorEnter94();if(spec94.kind==='free'){const q=spec94.cam;q.a=wrap(q.a+Math.max(-350,Math.min(350,dx))*.0028,TAU);q.pitch=Math.max(-1.49,Math.min(1.35,q.pitch-Math.max(-350,Math.min(350,dy))*.0028))}return}if(p?.respawn>0)return;if(stActive()&&(storyCutV35||storyModalV35))return;if(!Number.isFinite(dx)||!Number.isFinite(dy))return;p.a=wrap(p.a+Math.max(-350,Math.min(350,dx))*.0028,TAU);pitch=Math.max(mode==='hunter'?-1.35:-1.49,Math.min(1.35,pitch-Math.max(-350,Math.min(350,dy))*.0028));const peek=cabPeek79(cabState,p.a,pitch);if(peek){p.a=wrap(peek.yaw,TAU);pitch=peek.pitch;}}
function releaseLook(){lookEnabled=false;lastMouse=null;cv.style.cursor='default';if(document.pointerLockElement===cv)document.exitPointerLock?.();}
function liftWallV33(r,x,y){
 const z=Math.abs(y-6.5);if(z>.965)return false;
 for(let [ix,lx] of r.lifts.entries()){let dx=Math.abs(((x-lx+r.size/2)%r.size+r.size)%r.size-r.size/2);
  if(dx>.83)continue;
  // Model's side walls, .62 scale, inner 1.1 / outer 1.3, corner frame .24 thick.
  if(z>=.669&&z<=.821)return true;
  if(dx>=.669&&dx<=.821&&z>=.464&&z<=.821)return true;
  const op=r.liftDoorsV33?.[ix]??1;
  if(Math.abs(dx-.713)<=.025&&Math.abs(z-(.2325+.49*op))<=.233)return true;
 }return false;
}
function liftInsideV33(r,p,l){return Math.abs(((p.x-l.x+r.size/2)%r.size+r.size)%r.size-r.size/2)<=.47&&Math.abs(p.y-6.5)<=.40;}
function liftOpeningV33(l,f,ai=false){
 if(!l)return 1;
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 if(f!==l.from&&f!==l.to)return 1;
 if(l.arrived&&f===l.to)return smooth((l.t-(ai?5:4.45))/1.05);
 if(!l.arrived&&f===l.from)return 1-smooth(l.t/1.05);
 return 0;
}
function liftEdgeV33(r,x,y,dx,dy){if(Math.abs(y-6.5)>2||!r.lifts.some(l=>Math.abs(x-l)<2.1))return true;for(let t of [.25,.5,.75,1])for(let ox of [-.19,.19])for(let oy of [-.19,.19])if(liftWallV33(r,x+t*dx+ox,y+t*dy+oy))return false;return true;}
function solid(f,x,y,monster=false,height=0,planning=false){
 const r=rings[f];if(y<0||y>=13||liftWallV33(r,x,y)||crateWallV34(r,x,y,height))return true;
 let gx=Math.floor(wrap(x,r.size)),gy=Math.floor(y),t=r.grid[gy][gx];
 if(monster&&t===4){const a=r.rooms.find(a=>a.doorX===gx&&a.doorY===gy);if(!planning||!breakableDoor97(a,stage))return true;t=0}
 if(!r.complex&&(t===1||t===4)){let a=r.rooms.find(a=>a.doorY===gy&&gx>=a.x0&&gx<a.x1);if(a){let inside=a.y0===1?y<4.80:y>8.20;if(inside&&wrap(x,r.size)>a.x0+.15&&wrap(x,r.size)<a.x1-.15)t=0;}}
 if(furnitureWallV34(r,x,y,t))return true;if(t===2)t=0;return t!==0||monster&&safeAt97(r,x,y,stage)
}
function move(o,dx,dy,monster=false){if(Math.max(Math.abs(dx),Math.abs(dy))>.035){let steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.035);for(let j=0;j<steps;j++)move(o,dx/steps,dy/steps,monster);return;}let n=rings[o.f].size,rad=.19;const h=o.jumpZ||0,ok=(x,y)=>!solid(o.f,x-rad,y-rad,monster,h)&&!solid(o.f,x+rad,y-rad,monster,h)&&!solid(o.f,x-rad,y+rad,monster,h)&&!solid(o.f,x+rad,y+rad,monster,h);let x=wrap(o.x+dx,n);if(ok(x,o.y))o.x=x;if(ok(o.x,o.y+dy))o.y+=dy;}
function roomAt(o){return rings[o.f].rooms.find(r=>o.x>=r.x0&&o.x<r.x1&&o.y>=r.y0&&o.y<r.y1+1);}
function nearestLift(o){const r=rings[o.f];return r.lifts.map(x=>({x,d:dist(o.x,o.y,x,6.5,r.size)})).sort((a,b)=>a.d-b.d)[0];}
let liftRide=null;const LIFT_CLOSE=1.05,LIFT_TRAVEL=3.4,LIFT_OPEN=1.05,LIFT_TOTAL=LIFT_CLOSE+LIFT_TRAVEL+LIFT_OPEN;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function liftOpening(){if(!liftRide)return 1;let t=liftRide.t;return t<LIFT_CLOSE?1-ease(t/LIFT_CLOSE):t<LIFT_CLOSE+LIFT_TRAVEL?0:ease((t-LIFT_CLOSE-LIFT_TRAVEL)/LIFT_OPEN);}
function liftProgress(){return liftRide?ease((liftRide.t-LIFT_CLOSE)/LIFT_TRAVEL):0;}
function syncLiftWallsV33(){for(let [f,r] of rings.entries())r.liftDoorsV33=r.lifts.map((_,ix)=>{let vals=[];if(liftRide?.ix===ix&&(liftRide.from===f||liftRide.to===f))vals.push(liftOpeningV33(liftRide,f));if(m?.lift?.ix===ix&&(m.lift.from===f||m.lift.to===f)&&mode!=='hunter')vals.push(liftOpeningV33(m.lift,f,!net?.entered));if(net?.entered)for(let q of (netState?.players||[]))if(q.lift?.ix===ix&&(q.lift.from===f||q.lift.to===f))vals.push(liftOpeningV33(q.lift,f));return vals.length?Math.min(...vals):1;});}
function lift(d){if(p?.hold61>0||p?.down59||p?.carried59||p?.haul59||p?.action59||medWake||p?.seat)return;if(net?.entered){netAction(d>0?'q':'z');return;}if((mode==='arena'&&p.life<=0)||!running||hidden||cabState||scare||liftRide||liftCD>0)return;const l=nearestLift(p);if(mode==='story'&&m.lift&&rings[p.f].lifts[m.lift.ix]===l.x&&(m.lift.from===p.f||m.lift.to===p.f)){say('승강기 사용 중 · 다른 승강기를 이용하세요.');return;}if(!liftInsideV33(rings[p.f],p,l)){say('승강기 내부까지 들어가세요. 미니맵 청록색 표시.');return;}let f=p.f+d;if(f<0||f>3){say('연결된 링이 없습니다.');return;}const ix=l.x===rings[p.f].lifts[0]?0:1;if(liftDisabled98(eventOps78(),elapsed,p.f,f,ix,gridState100()))return say('승강기 전력 차단 · 다른 승강기 / 계단 이용');if(mode!=='hunter')sound51(m,p.f,l.x,6.5,'lift',f);liftRide={t:0,from:p.f,to:f,ix,originX:l.x,arrived:false,enterX:p.x,enterY:p.y};keys={};say('승강기 문 닫힘');toneSfx('doorclose');}
function tickLift(dt){if(!liftRide)return;let l=liftRide,prev=l.t;l.t+=dt;if(l.t<LIFT_CLOSE){let u=ease(l.t/.55);p.x=wrap(l.enterX+delta(l.originX,l.enterX,rings[p.f].size)*u,rings[p.f].size);p.y=l.enterY+(6.5-l.enterY)*u;}if(prev<LIFT_CLOSE&&l.t>=LIFT_CLOSE){p.x=l.originX;p.y=6.5;say(l.to>l.from?'승강기 하강 중':'승강기 상승 중');beep(68,46,1.3,.027,0,'triangle');beep(46,56,1.5,.027,1.3,'triangle');}if(!l.arrived&&l.t>=LIFT_CLOSE+LIFT_TRAVEL){l.arrived=true;p.f=l.to;p.x=rings[p.f].lifts[l.ix];p.y=6.5;probeKey='';probeFace=0;probeReady=false;toneSfx('success');toneSfx('dooropen');say(rings[p.f].n+' RING 도착 · 문 열림');}if(l.t>=LIFT_TOTAL){liftRide=null;liftCD=.7;keys={};say(rings[p.f].n+' RING 도착');}}
let focused=null,focusTime=0,focusAngle=0,focusPitch=0,focusFloor=-1;
function doorPanelV29(r,a,side){
 let s=a.y0===1?-1:1,plane=r.complex?a.doorY+.5:6.5+s*1.51;
 let x=a.doorX+.5-s*.82,y=plane+side*(r.complex?.585:.345);
 // Keep the panel on the opposite side of the moving leaf. In irregular rooms, prefer a clear approach.
 if(r.complex){let row=Math.floor(y),col=Math.floor(x),other=a.doorX+.5+s*.82;
 if(r.grid[row]?.[col]===1&&r.grid[row]?.[Math.floor(other)]!==1)x=other;}
 return {x,y,side};
}
const PROP_EGGS_V33={
 vending:['자판기','품절입니다. 동전을 돌려드립니다.','기계에 오래된 동전이 걸려 있습니다.',1],
 console:['제어 콘솔','터미널 부팅 · 격리 구역 접근 거부.','터미널 대기 모드.',2],
 serverrack:['서버랙','시스템 진단 · 네트워크 연결 실패.','팬 소음이 잦아듭니다.',2],
 screens:['모니터','기록 파일 07 · 마지막 교신 없음.','화면이 꺼집니다.',2],
 wallscreen:['안내 화면','비상 안내 · 직원은 격리 절차를 따르십시오.','안내 화면 대기 중.',2],
 cryotube:['보존 장치','검체 온도 기록: 센서 오류.','검체 보존 장치 대기.',2],
 tankSmall:['검체 탱크','탱크에서 낮은 기포음이 들립니다.','압력 표시가 안정됩니다.',2],
 hood:['흄후드','환기 팬이 잠깐 작동합니다.','환기 팬 정지.',2],
 bench:['실험대','실험 기록 · 검체 번호가 지워져 있습니다.','빈 검체 용기가 놓여 있습니다.',0],
 medcab:['약품장','응급 약품 목록 · 재고 없음.','사용 기한이 지난 약품 상자.',0],
 ivstand:['수액대','수액이 모두 비어 있습니다.','바퀴가 작게 삐걱거립니다.',0],
 optable:['수술대','수술대 높이 조절 버튼이 응답하지 않습니다.','오래된 수술 기록이 붙어 있습니다.',1],
 generator:['발전기','자가 진단 · 보조 전력 불안정.','진단 표시등 대기.',2],
 transformer:['변압기','낮은 전기 진동음이 울립니다.','부하 표시등 대기.',2],
 pump:['냉각 펌프','순환 펌프 · 압력 부족.','냉각 제어기 대기.',2],
 panel:['제어반','수동 시험 · 메인 계통 연결 끊김.','제어반 대기.',2],
 workbench:['작업대','공구가 가지런히 정리되어 있습니다.','작업 기록: 수리 보류.',0],
 desk:['책상','업무 기록 · 야간 근무 교대 취소.','오래된 메모지가 붙어 있습니다.',0],
 filing:['문서함','문서 라벨 · 내부 열람 제한.','낡은 보고서가 꽂혀 있습니다.',0],
 chair:['의자','의자가 가볍게 삐걱거립니다.','바퀴가 잠겨 있습니다.',0],
 chair_dine:['식당 의자','의자를 살짝 건드립니다.','의자에 이름이 새겨져 있습니다.',0],
 sofa:['소파','쿠션 아래에 낡은 승무원 배지가 있습니다.','빈 소파입니다.',0],
 table:['테이블','마시다 남은 커피 자국이 있습니다.','테이블에 긁힌 자국이 보입니다.',0],
 table_low:['테이블','누군가 남긴 메모: 돌아오지 마.','빈 테이블입니다.',0],
 shelf:['보관 선반','보관 물품과 재고 기록을 조사합니다.','선반을 정리했습니다.',0],
 lockerrow:['사물함','사물함의 개인 기록과 물품을 조사합니다.','사물함을 닫았습니다.',0],
 crate:['운송 상자','봉인 라벨 · 장비 반납용.','상자는 비어 있습니다.',0],
 cratestack:['적재 상자','운송 기록 · 목적지 미기재.','봉인이 단단히 닫혀 있습니다.',0],
 freezer:['냉동고','온도 조절기 · 냉각 오류.','온도 표시 대기.',2],
 counter:['조리대','오래된 식단표가 붙어 있습니다.','오늘의 메뉴는 없습니다.',0]
};
function drop(){if(net?.entered){netAction('g');return;}if(mode==='hunter'||(mode==='arena'&&p.life<=0)||!running||liftRide||hidden||!inv.length)return;let id=inv[selected];if(!id)return;let r=rings[p.f],near=r.spots.find(s=>s.kind!=='scanner92'&&!s.item&&dist(p.x,p.y,s.x,s.y,r.size)<2);if(!near){near={x:p.x,y:p.y,r:roomAt(p),kind:'floor',item:null,searched:true};r.spots.push(near);}near.item=id;inv.splice(selected,1);selected=Math.max(0,Math.min(selected,inv.length-1));toneSfx('drop');say(`${itemNames[id]} 내려놓음`);}
function clearLine(f,x,y,xx,yy){let n=rings[f].size,dx=delta(xx,x,n),dy=yy-y,l=Math.hypot(dx,dy);for(let t=.04;t<l-.04;t+=.04)if(liftWallV33(rings[f],wrap(x+dx*t/l,n),y+dy*t/l))return false;for(let t=.2;t<l-.12;t+=.2)if(!plazaSight91(rings[f],wrap(x+dx*t/l,n),y+dy*t/l)&&solid(f,wrap(x+dx*t/l,n),y+dy*t/l))return false;return true;}
let audioCtx=null,audioEnabled=true,heartCD=0;function audioStart(){if(!audioEnabled)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch(e){}}
function beep(freq,to,dur,vol,delay=0,type='sine'){if(!audioEnabled||!audioCtx||audioCtx.state!=='running')return;let t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus61(audioCtx));o.start(t);o.stop(t+dur+.03);}
let creatureNoiseV372=null;
function creatureVoiceV372(kind,level=1,pan=0,muffled=false,bearing=null,elevation=-.18){
 if(!audioEnabled||!audioCtx||audioCtx.state!=='running'||level<.005)return;
 try{
 const ctx=audioCtx,t=ctx.currentTime,dur=kind==='roar'?1.18:kind==='breath'?1.08:kind==='scare'?1.40:kind==='joint'?.19:kind==='scrape'?.31:kind==='wet'?.27:.23;
 const gain=ctx.createGain(),low=ctx.createBiquadFilter(),compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-22;compressor.knee.value=12;compressor.ratio.value=3;compressor.attack.value=.008;compressor.release.value=.18;low.type='lowpass';low.frequency.value=muffled?650:3800;gain.connect(low);low.connect(compressor);
 if(bearing!==null&&ctx.createPanner){const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.rolloffFactor=0;p.positionX.value=Math.sin(bearing);p.positionY.value=elevation;p.positionZ.value=-Math.cos(bearing);compressor.connect(p);p.connect(bus61(ctx));}else if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));compressor.connect(p);p.connect(bus61(ctx));}else compressor.connect(bus61(ctx));
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(level*(kind==='scare'?.32:kind==='roar'?.24:kind==='breath'?.075:kind==='scrape'?.055:kind==='wet'?.065:.13),t+(kind==='breath'?.20:.018));gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
 if(!creatureNoiseV372||creatureNoiseV372.sampleRate!==ctx.sampleRate){const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate),x=b.getChannelData(0);let last=0;for(let i=0;i<x.length;i++){last=.76*last+.24*(Math.random()*2-1);x[i]=last*2.8;}creatureNoiseV372=b;}
 const src=ctx.createBufferSource();src.buffer=creatureNoiseV372;const voice47=[1.23,1.08,.94,.78,.65][stage]||1;
 src.playbackRate.value=(.94+Math.random()*.10)*voice47;
 for(const [freq,Q,g] of kind==='breath'?[[210,1.4,.60],[780,2.3,.44],[1650,2,.20]]:kind==='joint'?[[380,2,.65],[1900,4,.43]]:kind==='step'?[[95,1.2,.8],[620,2,.32]]:kind==='scrape'?[[1100,2.2,.52],[2800,3,.40]]:kind==='wet'?[[160,1.4,.7],[560,3,.6],[1250,2,.25]]:[[130,1.7,.7],[480,2.8,.63],[1150,3.4,.42]]){
 const filter=ctx.createBiquadFilter(),mix=ctx.createGain();filter.type='bandpass';filter.frequency.value=freq*voice47;filter.Q.value=Q;mix.gain.value=g;src.connect(filter);filter.connect(mix);mix.connect(gain);
 }
 src.start(t,Math.random()*.30);src.stop(t+dur);
 if(kind==='roar'||kind==='scare'){const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type=['triangle','sawtooth','triangle','square','sawtooth'][stage]||'triangle';o.frequency.setValueAtTime([139,116,94,78,62][stage],t);o.frequency.exponentialRampToValueAtTime([86,104,71,60,53][stage],t+dur*.31);o.frequency.exponentialRampToValueAtTime([61,52,43,36,31][stage],t+dur);f.type='lowpass';f.frequency.value=210;g.gain.value=.22;o.connect(f);f.connect(g);g.connect(gain);o.start(t);o.stop(t+dur);}
 }catch(e){console.warn('Creature audio fallback',e);}
}
function toneSfx(k){
 if((k==='dooropen'||k==='doorclose')&&p&&m&&!net?.entered&&mode!=='hunter'&&!liftRide&&!m.lift)sound51(m,p.f,p.x,p.y,cabState?'cab':'door');
if(extraSfx(k))return;if(k==='roar'){creatureVoiceV372('roar');}else if(k==='hit'){beep(140,36,.33,.11,0,'triangle');}else if(k==='stun'){beep(700,100,.17,.035,0,'triangle');}else if(k==='success'){[220,330,440].forEach((f,i)=>beep(f,f,.22,.035,i*.14));}else if(k==='alarm'){beep(320,180,.28,.025);beep(320,180,.28,.025,.38);}else beep(440,210,.10,.018);}
function audioTick(dt){
 if(m.seq51&&m.seq51!==m.played51){
  m.played51=m.seq51;
  if(m.f===p.f&&!m.lift&&!m.stun&&m.cue51){
   const n=rings[p.f].size,level=Math.max(0,1-dist(m.x,m.y,p.x,p.y,n)/15);
   const dir=Math.atan2(m.y-p.y,delta(m.x,p.x,n))-p.a;
   const muffled=!clearLine(p.f,p.x,p.y,m.x,m.y);
   creatureVoiceV372(m.cue51,level*(muffled?.65:1),Math.sin(dir),muffled,dir,m.cue51==='scrape'&&stage>=2?1.3:-.18);
   if(m.cue51==='scrape'&&level>.05)noiseSfx(.52,.035*level*(muffled?.38:1),830,3200,.08,Math.sin(dir));
  }
 }
if((mode!=='story'&&!isArena())||mode==='hunter'||m.stun===Infinity||m.f!==p.f)return;let d=dist(p.x,p.y,m.x,m.y,rings[p.f].size);heartCD-=dt;if(d<15&&heartCD<=0){let strength=1-Math.min(1,d/15);heartCD=1.15-strength*.65;beep(63,38,.14,.014+.038*strength);beep(54,35,.12,.009+.027*strength,.17);}}
function stopCreature(){if(net?.entered){netAction('t');return;}if((mode==='arena'&&p.life<=0)||!running||liftRide||(!isArena()&&mode!=='story')||mode==='hunter'||hidden||m.stun===Infinity)return;let id=inv[selected];if(!['crossbow','tranq'].includes(id))return say('1~3 키로 석궁 또는 마취제를 선택하세요.');if(m.f!==p.f)return say('감염체가 다른 링에 있습니다.');let n=rings[p.f].size,d=dist(p.x,p.y,m.x,m.y,n),angle=Math.atan2(m.y-p.y,delta(m.x,p.x,n));if(d>(id==='crossbow'?9:3.5)||Math.abs(delta(angle,p.a,TAU))>.35||!clearLine(p.f,p.x,p.y,m.x,m.y))return say('감염체를 조준하고 사거리 내에서 사용하세요.');if((m.immune||0)>0)return say('감염체가 저지에 적응했습니다.');inv.splice(selected,1);selected=Math.max(0,Math.min(selected,inv.length-1));m.stun=stunTime81(p);m.immune=m.stun+12;m.wind=0;m.attackReady=false;m.dash=0;m.path=[];m.moving=0;toneSfx('stun');say('감염체 '+m.stun+'초간 저지 · 회복 이후 12초 내성');}
function vaccine(){if(net?.entered){netAction('f');return;}if((mode==='arena'&&p.life<=0)||mode==='hunter'||!running||liftRide||hidden||!inv.includes('vaccine'))return say('백신이 없습니다.');if(p.f===m.f&&dist(p.x,p.y,m.x,m.y,rings[p.f].size)<1.75&&clearLine(p.f,p.x,p.y,m.x,m.y)){inv.splice(inv.indexOf('vaccine'),1);m.stun=Infinity;toneSfx('success');say('감염자 치료 성공! D RING 도킹 구역으로 이동하세요.');if(stActive())storySubV35(['infected','알렉세이... 내 이름은 알렉세이야.','Alexei... my name is Alexei.'],5.5);}else say('감염자와 거리가 멉니다.');}
function path(f,sx,sy,tx,ty){let r=rings[f],n=r.size,idx=(x,y)=>y*n+x,from=idx(Math.floor(sx),Math.floor(sy)),to=idx(Math.floor(tx),Math.floor(ty)),prev=new Int32Array(n*13).fill(-1),q=[from];prev[from]=from;for(let i=0;i<q.length;i++){let z=q[i];if(z===to)break;let x=z%n,y=Math.floor(z/n);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=wrap(x+dx,n),b=y+dy;if(b<0||b>=13||solid(f,a+.5,b+.5,true)||!liftEdgeV33(r,x+.5,y+.5,dx,dy))continue;let k=idx(a,b);if(prev[k]!==-1)continue;prev[k]=z;q.push(k);}}if(prev[to]<0)return [];let result=[];for(let k=to;k!==from;k=prev[k])result.push({x:k%n+.5,y:Math.floor(k/n)+.5});return liftRoute591(r,sx,sy,tx,ty,result.reverse());}
function localHunt51(dt,list){
 p.light51=flash;p.low51=!!keys.KeyC;
 const plan=hunt51(m,stage,world59(),list,dt,blackoutActive(m.f),blood82,elapsed);
 if(pursuit59&&p.life>0&&!p.down59&&!hidden&&!liftRide&&p.f===m.f&&!plan.target&&!(m.brain51.memory?.until>m.brain51.time)){m.scan51=0;return {pace:1.03,target:p,goal:p,state:'pursue'};}
 return plan;
}
const HUNT_LABEL80={patrol:'순찰',pursue:'추격',charge:'돌진',stalk:'기습 접근',pounce:'기습',ambush:'매복','ambush-approach':'매복 위치',flank:'우회',predict:'경로 예측',anticipate:'학습 경로',cutoff:'차단',search:'수색',transfer:'층 이동',investigate:'소음·흔적 조사'};
function hunterSafe80(q){return safeRoom97(roomAt(q),stage)}
function hunterFace80(q,dt){if(!q)return;const r=rings[m.f],dx=dx80(world59(),r,q.x,m.x),dy=q.y-m.y;if(Math.hypot(dx,dy)>.04)m.heading+=delta(Math.atan2(dy,dx),m.heading,TAU)*(1-Math.exp(-dt*11))}
function breachTick97(dt){
 const h=mode==='hunter'?p:m,active=(mode==='hunter'||mode==='arena'||mode==='story'&&storyHasThreatV35(campaignV35)&&!p.down59)&&!(mode==='hunter'&&liftRide)&&m.stun!==Infinity;
 const a=tickDoorBreach97(world59(),h,stage,dt,(kind,door,f)=>{
  if(kind==='done')doorVersion++;
  if(p.f!==f||dist(p.x,p.y,door.doorX+.5,door.doorY+.5,rings[f].size)>11)return;
  if(kind==='start'){toneSfx('doorclose');say('문 파괴 중 · 2초')}
  else if(kind==='hit')noiseSfx(.14,.07,110,1700);
  else{noiseSfx(.30,.12,60,2100);beep(88,28,.20,.07,0,'triangle');say('감염체가 문을 무너뜨렸습니다.')}
 },active);
 return a
}
function advanceHunter80(plan,dt){
 const r=rings[m.f],w=world59();let goal=plan.goal;
 if(goal&&!goal.stair94&&Number.isInteger(plan.toFloor)){const ix=r.lifts.findIndex(x=>Math.abs(x-goal.x)<.1);if(liftDisabled98(eventOps78(),elapsed,m.f,plan.toFloor,ix,gridState100())){const l=disasterLift98(m,plan.toFloor);if(l){goal={x:l.x,y:6.5};plan={...plan,goal}}}}
 m.moving=0;
 if(m.breach97){const a=m.breach97.door;hunterFace80({x:a.doorX+.5,y:a.doorY+.5},dt);return}
 if(goal?.stair94&&Math.hypot(m.x-goal.x,m.y-goal.y)<.38&&plazaStartStair94(r,m,goal.dy,HUNT_SPEED80[stage]))m.heading=goal.dy*Math.PI/2;
 if(m.plazaMotion91||!goal?.stair94&&(plazaAiLeap91(r,m,plan.target,stage)||plazaAiDrop92(rings,m,plan.target))){
  const ox=m.x,oy=m.y;
  const a=plazaMotionStep91(rings,m,dt,{forward:0,side:0},HUNT_SPEED80[stage],true,stage);
  if(a){if(a.plaza==='stair'){m.gait+=Math.hypot(m.x-ox,m.y-oy)*TAU/.82;m.moving=1}else m.moving=0;return}
 }else m.plazaCD91=Math.max(0,(m.plazaCD91||0)-dt);
 if(Number.isInteger(plan.toFloor)&&!goal?.stair94&&aiCD<=0){const x=r.lifts.find(x=>Math.abs(dx80(w,r,x,goal.x))<.1);if(x!==undefined&&liftInsideV33(r,m,{x})&&beginMonsterLift({x},plan.toFloor))return}
 const pace=plan.pace||0;if(!pace){hunterFace80(goal,dt);return}
 const g=huntWaypoint80(m,w,goal,dt);if(!g)return;
 const dx=dx80(w,r,g.x,m.x),dy=g.y-m.y,len=Math.hypot(dx,dy);if(len<.001)return;
 m.paceV385=(m.paceV385??pace)+(pace-(m.paceV385??pace))*(1-Math.exp(-dt*8));hunterFace80(g,dt);
 const sp=Math.min(len,HUNT_SPEED80[stage]*dt*m.paceV385*Math.max(m.dash>0?1.55:1,evoSpeed100(m,elapsed))*(slowTimer>0?.8:1)),ox=m.x,oy=m.y;
 move(m,dx/len*sp,dy/len*sp,true);const d=dist(ox,oy,m.x,m.y,r.size);
 checkLiftStall591(m,dt,d,true);m.gait+=d*TAU/(.82+stage*.07);m.moving=Math.min(1.45,d/Math.max(.001,dt*1.8));
}
function hunterAbility80(plan,t){
 if(!t||abilityCD>0||stage===0)return;
 const d=distance80(world59(),rings[m.f],m,t);
 if((stage===1&&plan.state==='charge'||stage===4&&plan.state==='cutoff')&&d>3&&d<10){abilityCD=stage===1?13:13;m.dash=1.1;toneSfx('alarm');say('감염체 돌진')}
 else if(stage===2&&d<7){abilityCD=17;roarTimer=2.5;toneSfx('roar');if(t===p)p.stam=Math.max(0,p.stam-30);else t.lift=Math.max(t.lift||0,1.3)}
 else if(stage===3&&d<8){abilityCD=20;revealTimer=5;roarTimer=2;toneSfx('roar');say('감염체 감지 파동')}
}
function hunterStrike80(t,dt,arena){
 if(m.plazaMotion91)return false;
 const r=rings[m.f],w=world59(),eligible=t&&!hunterSafe80(t)&&validPrey80(t,m.f)&&(t===p?hitCD<=0:!(t.immune>0))&&(!arena||arenaAttackCD<=0)&&distance80(w,r,m,t)<HUNT_RANGE80[stage]&&clearLine(m.f,m.x,m.y,t.x,t.y);
 if(m.wind>0){m.wind=Math.max(0,m.wind-dt);m.moving=0;if(t===m.attackReady)hunterFace80(t,dt);if(m.wind>0)return true;
  const ready=m.attackReady;m.attackReady=false;if(eligible&&ready===t){if(arena)arenaAttackCD=1.15;if(t===p){localHit59(p,m);if(pursuit59&&p.down59)p.down59=3}else hurtBot(t);return true}return false
 }
 if(!eligible)return false;
 m.attackReady=t;m.wind=HUNT_WIND80[stage];m.moving=0;hunterFace80(t,dt);toneSfx('roar');return true
}
function updateAI(dt){
 if(mode!=='story'||!storyHasThreatV35(campaignV35)||m.f<0||m.stun===Infinity)return;
 if(monsterLiftTick(dt))return;
 aiCD-=dt;m.immune=Math.max(0,(m.immune||0)-dt);
 if(p.down59||m.stun>0){m.stun=Math.max(0,(m.stun||0)-dt);if(m.plazaMotion91&&m.plazaMotion91.kind!=='stair')plazaMotionStep91(rings,m,dt,{forward:0,side:0},0,true,stage);else plazaCancel91(m);m.wind=0;m.attackReady=false;m.moving=0;return}
 abilityCD-=dt;m.dash=Math.max(0,(m.dash||0)-dt);
 const plan=localHunt51(dt,p.life>0&&!hidden&&!liftRide&&!hunterSafe80(p)?[p]:[]),t=plan.target===p&&!hidden&&!liftRide&&!hunterSafe80(p)&&p.f===m.f?p:null;
 hunterAbility80(plan,t);if(hunterStrike80(t,dt,false))return;advanceHunter80(plan,dt)
}
function finish(win){if(routeHud84)routeHud84.style.display='none';reset61();clear60();if(storyFinishV35(win))return;if(scare){scare=null;$('scarefx').style.opacity=0;}toneSfx(win?'success':'alarm');running=false;releaseLook();dead=!win;won=win;document.exitPointerLock?.();$('overlay').style.display='flex';$('title').textContent=pursuit59?'추격 종료 · F6 재시작':win?'탈출 성공':'격리 실패';$('description').textContent=isArena()?(win?(mode==='hunter'?'감염체 승리 · 생존팀 격리 성공':'생존팀 승리 · 탈출 성공'):(mode==='hunter'?'생존팀이 감염체를 치료했습니다.':'감염체 승리 · 생존팀 패배')):win?'연구정거장을 탈출했습니다.':'10분 루프가 다시 시작됩니다. STORY MODE로 재시도하세요.';if(isArena()&&winRoute84)$('description').textContent=({cure:'감염체 치료 및 탈출',evac:'비상 구조선 탈출',seal:'감염체 봉쇄 성공',timeout:'제한 시간 종료 · 감염체 승리',eliminate:'생존자 전원 사망'})[winRoute84]||$('description').textContent;$('resume').style.display='none';}
function update(dt){if(running&&p)effects61(dt);if(net?.entered){onlineUpdate(dt);return;}if(!running)return;stepVisual(dt);if(storyTickV35(dt))return;powerTick();if(scare){tickScare(dt);return;}if(medWake){tickMedicalWake(dt);return;}if(cabState)tickCab(dt);liftCD=Math.max(0,liftCD-dt);hitCD=Math.max(0,hitCD-dt);damage=Math.max(0,damage-dt*2);slowTimer=Math.max(0,slowTimer-dt);revealTimer=Math.max(0,revealTimer-dt);roarTimer=Math.max(0,roarTimer-dt);mutateTimer=Math.max(0,mutateTimer-dt);if(mode==='lab'){m.moving=0;if(labWalk){let d=m.labDir||1,offset=delta(m.x,m.labOrigin,rings[m.f].size);if(offset>2.3)d=-1;if(offset<-.9)d=1;m.labDir=d;let before=m.x,spd=[.85,1,1.15,1.35,1.6][stage];m.heading+=delta(d===1?0:Math.PI,m.heading,TAU)*Math.min(1,dt*7);move(m,spd*dt*d,0,true);let step=Math.abs(delta(m.x,before,rings[m.f].size));m.gait+=step*TAU/(.66+stage*.045);m.moving=step>.0001?1:0;}}if(mode==='story'||isArena()){
 rescueTick59(dt);if(!running||medWake)return;if(mode==='arena'&&!pursuit59)localTeam60(dt);
 elapsed+=dt;localOps78(dt);localFacility100(dt);localRoutes84(dt);if(!running||storyCutV35)return;if(!slowFired&&elapsed>=360&&(mode!=='story'||storyHasThreatV35(campaignV35))){slowFired=true;slowTimer=6;say('격리 시스템 작동 · 감염체 6초간 둔화');toneSfx('click');}let next=(pursuit59||hunterPreview61)?stage:mode==='story'?storyAdvanceHuntV35(campaignV35,dt):Math.min(4,Math.floor(elapsed/120));if(next!==stage){stage=next;mutateTimer=2.5;toneSfx('roar');say(`감염자 진화 ${stage+1}/5 · ${['초기 감염','돌진','포효','감지 파동','최종 변이'][stage]}`);}if(!pursuit59&&mode!=='story'&&elapsed>=600){winRoute84='timeout';finish(mode==='hunter');return;}}breachTick97(dt);if(p.life<=0&&(mode==='story'||mode==='arena')){if(spectator94())spectatorStep94(dt);if(isArena())arenaTick(dt);else updateAI(dt);return;}if(liftRide){resetHopV34(p);tickLift(dt);if(isArena())arenaTick(dt);else updateAI(dt);return;}if(cabState){resetHopV34(p);if(isArena())arenaTick(dt);else updateAI(dt);audioTick(dt);return;}if(keys.ArrowLeft)p.a-=dt*1.9;if(keys.ArrowRight)p.a+=dt*1.9;if(keys.KeyI)pitch=Math.min(1.35,pitch+dt*1.2);if(keys.KeyO)pitch=Math.max(mode==='hunter'?-1.35:-1.49,pitch-dt*1.2);if(p.seat){p.move99=p.run99=false;p.stam=Math.min(STAMINA_MAX92,p.stam+dt*18);if(isArena())arenaTick(dt);else updateAI(dt);audioTick(dt);ambientTick(dt);return;}let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0),len=Math.hypot(forward,side)||1;let run=sprint92(p,(keys.ShiftLeft||keys.ShiftRight)&&forward>0&&!hidden&&!(p.stun>0)&&!p.plazaMotion91&&!keys.KeyC);const op78=mode==='hunter'?null:eventOps78();p.stam=Math.max(0,Math.min(STAMINA_MAX92,p.stam+staminaOps78(op78,elapsed,p.f,run,dt,p)));let ox=p.x,oy=p.y;if(!hidden&&!(mode==='arena'&&p.life<=0)){let speed=mode==='hunter'?[2,2.65,2.85,3.05,4.25][stage]*Math.max(hunterBoost>0?1.55:run?1.18:1,evoSpeed100(p,elapsed))*(keys.KeyC?.60:1):keys.KeyC?1.25:run?3.6:2.3;
speed*=p.stun>0?0:speed59(p)*speedOps78(op78,elapsed,p.f);const oldF91=p.f,special91=plazaMotionStep91(rings,p,dt,{forward,side},speed,mode==='hunter',stage);
let hop=special91||stepHopV34(p,dt,{forward,side,crouch:keys.KeyC,support:crateSupportV34(rings[p.f],p),probe58:(dx,dy)=>crateSupportV34(rings[p.f],{x:p.x+dx*.36,y:p.y+dy*.36,jumpZ:.58})},speed,mode==='hunter',stage);
if(!special91)move(p,hop.dx,hop.dy,mode==='hunter');
else{if(special91.started)say(special91.plaza==='leap'?'SUPER JUMP · 난간 도약':special91.plaza==='drop'?'DROP · 아래층 낙하':'RESEARCH PLAZA · 계단 이동');if(p.f!==oldF91){crouchY-=(p.f-oldF91)*PLAZA_HEIGHT91;probeKey='';probeFace=0;probeReady=false;ox=p.x;oy=p.y;say(special91.plaza==='drop'?'착지 · 1초 경직':'RESEARCH PLAZA · '+(p.f+1)+'F');}else if(special91.landed&&special91.plaza==='drop')say('착지 · 1초 경직');}
if(p.slideHop>0&&dist(p.x,p.y,ox,oy,rings[p.f].size)<Math.hypot(hop.dx,hop.dy)*.25)stopHopBoostV34(p);
if(hop.boosted){noiseSfx(.18,.045,160,2200);say('SLIDE HOP');}else if(hop.jumped)toneSfx('step');if(hop.landed){toneSfx('step');if(mode!=='hunter')sound51(m,p.f,p.x,p.y,'land');}}p.move99=dist(p.x,p.y,ox,oy,rings[p.f].size)>.003;p.run99=run&&p.move99;p.low99=!!keys.KeyC;if(!p.plazaMotion91&&Math.abs(p.jumpZ||0)<.08&&!(p.stun>0)&&dist(p.x,p.y,ox,oy,rings[p.f].size)>.003){footCD-=dt;if(footCD<=0){footCD=run?.27:keys.KeyC?.66:.43;if(mode!=='hunter')sound51(m,p.f,p.x,p.y,run?'run':'step',undefined,stepNoise99(p,run,!!keys.KeyC));toneSfx(run?'runstep':'step');}}if(isArena())arenaTick(dt);else updateAI(dt);audioTick(dt);ambientTick(dt);}
function drawMap(){let r=rings[p.f];if(r.complex||plazaInside91(r,p.x,1)){let zoom=5,ox=Math.max(0,Math.min(r.size-44,p.x-22)),oy=75;mc.fillStyle='#07121b';mc.fillRect(0,0,240,240);for(let y=0;y<13;y++)for(let x=Math.floor(ox);x<Math.min(r.size,ox+45);x++){let t=r.grid[y][x];if(t===1)continue;mc.fillStyle=t===4?'#b18c56':t===3?'#d3b56b':t===2?(r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1]?'#bd743d':'#38424c'):'#476779';mc.fillRect(10+(x-ox)*zoom,oy+y*zoom,zoom-.3,zoom-.3);}for(let x of r.lifts){if(x>=ox&&x<ox+44){mc.fillStyle='#65d5ed';mc.fillRect(10+(x-ox)*zoom-2,oy+6.5*zoom-2,5,5);}}mc.fillStyle='#fff';mc.beginPath();mc.arc(10+(p.x-ox)*zoom,oy+p.y*zoom,3.5,0,TAU);mc.fill();mc.textAlign='center';mc.font='bold 20px monospace';mc.fillStyle=r.color;mc.fillText(plazaInside91(r,p.x,1)?(p.f+1)+'F RESEARCH PLAZA':p.f===1?'2F RESEARCH':'B1 HIGH BAY',120,35);mc.font='11px monospace';mc.fillText(plazaInside91(r,p.x,1)?'STAIRS · 1–4F  /  VOID':'LOCAL FLOOR PLAN',120,160);if(plazaInside91(r,p.x,1)){for(const stair of PLAZA_STAIRS91){const x=10+(r.plaza91.x0+stair.x-ox)*zoom;mc.fillStyle='#98d9d6';mc.fillRect(x-2,oy+3*zoom,4,6);mc.fillRect(x-2,oy+9*zoom,4,6);}}
mapOps78((x,y)=>[10+(x-ox)*zoom,oy+y*zoom]);return;}let cx=120,cy=120,R=83;mc.fillStyle='#07121b';mc.fillRect(0,0,240,240);mc.strokeStyle='#476779';mc.lineWidth=14;mc.beginPath();mc.arc(cx,cy,R,0,TAU);mc.stroke();for(let a of r.rooms){let ang=(a.x0+4)/r.size*TAU-Math.PI/2,rad=a.y0===1?R-19:R+19;mc.fillStyle=a.safe?'#579c7f':a.kind==='hall'?'#d3b56b':a.kind==='dock'?'#64d5a1':a.kind==='containment'?'#a75463':'#344d5e';mc.save();mc.translate(cx+Math.cos(ang)*rad,cy+Math.sin(ang)*rad);mc.rotate(ang+Math.PI/2);mc.fillRect(-7,-8,14,16);mc.restore();}for(let x of r.lifts){let a=x/r.size*TAU-Math.PI/2;mc.fillStyle='#65d5ed';mc.fillRect(cx+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8);}let a=p.x/r.size*TAU-Math.PI/2,rad=R+(p.y-6.5)*3;mc.fillStyle='#fff';mc.beginPath();mc.arc(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,4,0,TAU);mc.fill();mc.textAlign='center';mc.font='bold 34px monospace';mc.fillStyle=r.color;mc.fillText(r.n,cx,cy+8);mc.font='11px monospace';mc.fillStyle='#9bb5c3';mc.fillText('RING '+(p.f+1)+'/4',cx,cy+24);if((mode==='story'||mode==='arena')&&m.f===p.f&&m.stun!==Infinity&&m.stun>0){let a=m.x/r.size*TAU-Math.PI/2,rr=R+(m.y-6.5)*3;mc.fillStyle=m.stun>0?'#73e5d8':'#e47b60';mc.beginPath();mc.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,5,0,TAU);mc.fill();}if(isArena()&&(mode==='arena'||revealTimer>0))for(let b of squad.filter(b=>!b.out&&!b.escaped&&b.f===p.f&&(mode!=='hunter'||!safeRoom97(roomAt(b),4)))){let a=b.x/r.size*TAU-Math.PI/2,rr=R+(b.y-6.5)*3;mc.fillStyle=mode==='hunter'?'#e47b60':'#79e3a7';mc.beginPath();mc.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,3,0,TAU);mc.fill();}mapOps78((x,y)=>{const a=x/r.size*TAU-Math.PI/2,rr=R+(y-6.5)*3;return [cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]});}
const JOB_LABEL81=[[MEDIC81,'의무병','구조·치료 속도 +60%'],[ENGINEER81,'공병','복구 기여도 +50%'],[SCOUT81,'정찰병','달리기 체력 소모 −25% · 발소리 범위 −30%'],[DEFENDER81,'제압병','석궁·마취제 저지 7.5초']];
let jobHudAt81=0;
function jobNames81(q,detail=false){return JOB_LABEL81.filter(([id])=>hasJob81(q,id)).map(([,name,effect])=>detail?name+' · '+effect:name).join(' / ')}
function jobHud81(){
 const panel=$('jobHud81');if(!panel)return;
 if(mode==='hunter'||pursuit59||!p?.job81||p.life<=0){panel.hidden=true;return}
 const now=performance.now();if(!panel.hidden&&now<jobHudAt81)return;jobHudAt81=now+350;panel.hidden=false;
 const own=JOB_LABEL81.filter(([id])=>hasJob81(p,id)).map(([,name,effect])=>hudRow95(name,'',effect)).join('');
 const team=squad.filter(q=>q.job81).map(q=>hudRow95(net?.entered?q.name:'AI '+q.id,q.life<=0?(q.respawn>0?'부활 대기':'사망'):q.escaped?'탈출':'',jobNames81(q))).join('');
 hudSet95($('jobOwn81'),hudSection95('내 직업',own));hudSet95($('jobTeam81'),team?'<div class="hudExtra95">'+hudSection95('팀 직업',team,'','hudTeam95')+'</div>':'');
}
let hudDetails95=false,hudPage96=0,hudOpsNext96='',hudRouteNext96='',hudAlertText96='',hudResize96;
const HUD_PAGES96=['임무 · 승리 조건','시설 경보 · 보안','시설 인증 · 미회수 목표','직업 · 팀원','조작법'];
function hudPages96(){
 const pages=[0];if(p.life>0&&opsHud78?.style.display==='block'){pages.push(1);if(mode!=='hunter')pages.push(2)}
 if(!$('jobHud81').hidden)pages.push(3);pages.push(4);return pages
}
function hudFit96(){const el=$('detail96');if(!el.hidden)el.style.setProperty('--detailScale96',Math.min(1,(innerHeight-24)/Math.max(1,el.offsetHeight),(innerWidth-20)/Math.max(1,el.offsetWidth)))}
function hudPageSet96(page){
 const pages=hudPages96();hudPage96=pages.includes(page)?page:0;
 if($('detail96').dataset.page!==String(hudPage96))$('detail96').dataset.page=String(hudPage96);hudText95($('detailTitle96'),HUD_PAGES96[hudPage96]);hudText95($('detailIndex96'),(pages.indexOf(hudPage96)+1)+' / '+pages.length)
}
function hudDetailShow96(open){
 hudDetails95=open;$('detail96').hidden=!open;document.body.classList.toggle('hudDetailed95',open);
 hudSet95($('hudToggle95'),'<kbd>Tab</kbd> '+(open?'닫기':'임무'));
 if(open){hudPageSet96(0);hudFit96();if(!hudResize96&&typeof ResizeObserver==='function'){hudResize96=new ResizeObserver(hudFit96);hudResize96.observe($('detail96'))}}
}
function hudDetailKey95(e){
 if(!running||$('overlay').style.display==='flex'||storyCutV35||storyModalV35)return false;
 if(e.code==='Tab'){e.preventDefault();if(!e.repeat)hudDetailShow96(!hudDetails95);return true}
 if(hudDetails95&&['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.code)){e.preventDefault();if(!e.repeat){const pages=hudPages96(),i=pages.indexOf(hudPage96),d=e.code==='ArrowLeft'||e.code==='PageUp'?-1:1;hudPageSet96(pages[(Math.max(0,i)+d+pages.length)%pages.length]);hudFit96()}return true}
 return false
}
function hudCompact96(){
 let summary='',goal='',alert='';
 if(p.life>0&&isArena()){
  summary='잠금 '+unlocked.size+'/4 · 재료 '+arenaDelivered.size+'/'+matchMats79().length;
  if(mode!=='hunter')goal=m.stun===Infinity?'D링 도킹 탈출':hudOpsNext96||hudRouteNext96;
 }else if(p.life>0&&stActive()){
  summary=stText('기록 ','Records ')+campaignV35.records.length+'/52 · '+stText('작업 ','Operations ')+campaignV35.operations.length+'/64';
  const q=storyTargetV35;if(q)goal=String.fromCharCode(65+q.task.f)+'링 '+(labels[q.task.room]||q.task.room)+' · '+stText(q.task.ko,q.task.en);
  else goal=hudRouteNext96;
 }
 if(p.life>0&&(mode==='arena'||mode==='hunter'||mode==='story'))alert=hudAlertText96;
 hudText95($('hudQuick96'),summary);hudText95($('hudGoal96'),goal);hudText95($('hudAlert96'),alert);
 if(hudDetails95)hudPageSet96(hudPage96)
}
window.addEventListener('resize',()=>{if(hudDetails95)hudFit96()});
let hudControlKey95='';
function hudControls95(){
 const key=mode+'|'+(p.life<=0?(p.respawn>0?'wait':'dead'):'alive')+'|'+!!net?.entered;if(key===hudControlKey95)return;hudControlKey95=key;
 const dead=p.life<=0,main=dead?(p.respawn>0?[['ESC','메뉴']]:HUD_KEYS95.spectator):mode==='hunter'?HUD_KEYS95.hunter:HUD_KEYS95.common;
 const extra=dead?[]:mode==='hunter'?[['7 / 8 / 9','S2 진화 분기'],['J','분기 능력'],['M','HUD'],['R','화질'],['H','사운드'],['F6 / [ ]','단계 테스트']]:[...HUD_KEYS95.extra,...((mode==='arena'||mode==='story')?HUD_KEYS95.coop:[]),...(net?.entered?[['N / SHIFT+N','근접 음성·무전']]:[]),...((mode==='arena'||mode==='story')?[['7','전력 복구'],['8','보안 봉쇄'],['9','관제실 층 선택']]:[]),...(mode==='story'?[['J','기록'],['U','자막']]:[])];
 hudSet95($('keys'),hudKeys95(main)+(extra.length?'<div class="hudExtra95">'+hudKeys95(extra)+'</div>':''));
}
function ui(){
 if(hudDetails95&&(!running||$('overlay').style.display==='flex'||storyCutV35||storyModalV35))hudDetailShow96(false);
 display60();panel59();jobHud81();hudControls95();
 const t=pursuit59?Math.floor(elapsed):mode==='story'?Math.floor(campaignV35?.seconds||0):isArena()?Math.max(0,Math.ceil(600-elapsed)):600;
 hudText95($('clock'),mode==='lab'?'INSPECT':mode==='free'?'FREE':String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'));
 if(p.life<=0&&(mode==='arena'||mode==='story')){
  const q=spec94?.cam||p,wait=p.respawn>0;
  hudSet95($('lives'),hudPills95([wait?'부활 대기 '+Math.ceil(p.respawn)+'초':'영구 사망']));
  hudText95($('ring'),(q.f+1)+'F · '+(wait?'의무실 이송 대기':'관전'));
  hudSet95($('stage'),hudPills95([wait?'첫 번째 사망':'두 번째 사망']));
  hudSet95($('objective'),hudSection95(wait?'의무실 부활':'관전 모드',hudSub95(wait?'5초 후 한 번만 부활합니다.':'1 자유 비행 · 2 감염체 · 3 생존자'),wait?Math.ceil(p.respawn)+'초':''));
  for(const a of [opsHud78,routeHud84,puzzleHud83])if(a)a.style.display='none';
  hudSet95($('storyObjective'),'');hudSet95($('hint'),'');hudText95($('log'),'');$('damage').style.opacity=0;$('stamina').style.width='0%';hudText95($('stamValue95'),'—');hudSet95($('slots'),'');$('body82').hidden=true;$('grid100').hidden=true;hudOpsNext96=hudRouteNext96=hudAlertText96='';hudCompact96();return;
 }
 const status=$('body82');if(status){const visible=mode==='hunter'||mode==='story'||mode==='arena';status.hidden=!visible;if(visible){hudText95(status,mode==='hunter'?(p.track99&&p.track99.f===p.f&&p.track99.until>elapsed?'추적 · '+({blood:'혈흔',heat:'체열',breath:'호흡',sound:'소음'}[p.track99.kind]||'흔적')+' · '+trackDirection99(p.track99)+(p.track99.age?' '+p.track99.age+'초 전':''):'추적 · 단서 없음'):bodyStatus82(p));status.style.color=mode==='hunter'?'#ffb580':p.down59?'#ff837a':p.inj59?'#ffc27c':'#a5dbcc'}}
 gridHud100();
 hudText95($('lookstatus'),lookStatus?lookStatus+' · ':'');
 hudText95($('ring'),liftRide?rings[liftRide.from].n+' → '+rings[liftRide.to].n+' 링 · 이동 중':(rings[p.f].complex?(p.f===1?'2F 연구실':'B1 물류창고'):rings[p.f].n+' RING')+' · '+(roomAt(p)?labels[roomAt(p).kind]:(rings[p.f].complex?'분기 복도':'순환 복도')));
 let stageTags=mode==='lab'?['S'+(stage+1),['초기 감염 · 잔존 인간형','비대칭 변이','유기 외골격','등 촉수 증식','다지형 최종 감염체'][stage]]:mode==='story'?['LOOP '+loop,'감염 S'+(stage+1)+'/5',m.stun>0&&m.stun!==Infinity?'저지 '+Math.ceil(m.stun)+'초':slowTimer>0?'둔화 '+Math.ceil(slowTimer)+'초':revealTimer>0?'감지 파동':'']:['자유 탐색'];
 let life=['체력 '+p.life+' / 2','부활 '+(p.deaths94?0:1)+' / 1'];
 if(isArena()){
  const living=squad.filter(b=>!b.out&&!b.escaped).length+(mode==='arena'&&p.life>0?1:0);
  stageTags=['1 vs 4',mode==='hunter'?'감염체':'생존자','S'+(stage+1),'생존 '+living+'/4'];
  if(mode==='hunter')life=['감염체','S'+(stage+1)];else if(!net?.entered)life.push('AI 동료 '+squad.filter(b=>!b.out).length+'/3');
  if(net?.entered&&net.kind!=='story'){stageTags=['온라인 PvP','S'+(stage+1),net.role==='hunter'?'감염체':'생존자','방 '+net.code];if(net.role!=='hunter')life.push('생존 '+netState.players.filter(q=>q.role==='survivor'&&q.life>0&&!q.escaped).length+'/4')}
  hudSet95($('objective'),hudSection95(mode==='hunter'?'생존팀 진행':'주요 임무',hudGrid95(hudMeter95('잠금 해제',unlocked.size,4),hudMeter95('재료 확보',arenaDelivered.size,matchMats79().length))+hudSub95(m.stun===Infinity?'감염체 치료 완료 · D링 도킹 탈출':arenaNotice||'팀원들과 협력하세요.')));
 }else if(mode==='lab')hudSet95($('objective'),hudSection95('감염체 관찰',hudAction95(hudKeys95([['[ / ]','단계'],['K','보행'],['J','숙이기'],['P','점프스케어']]))+hudSub95('24관절 리그 · '+(infectedDetailLabel||'LOD 준비 중'),true)));
 else if(mode==='free')hudSet95($('objective'),hudSection95('자유 탐색',hudAction95(hudKey95('Q / Z','승강기 층 이동'))));
 else if(mode!=='story')hudSet95($('objective'),hudSection95('주요 임무',hudSub95(m.stun===Infinity?'감염자 치료 완료 → D 링 도킹 구역 탈출':inv.includes('vaccine')?'백신을 감염자에게 사용 (F)':unlocked.size<4?'B 링 보관실 잠금 해제':'B 링 조합기에서 재료 수집')));
 if(mode!=='story')hudSet95($('storyObjective'),'');
 if(mode==='story'&&stActive()&&!storyHasThreatV35(campaignV35))stageTags=[stText('프롤로그','PROLOGUE'),stText('안전 탐색','SAFE EXPLORATION')];
 if(blackoutActive())stageTags.push('정전 '+Math.max(0,Math.ceil(Math.max(blackoutUntil,opsBlackout78(p.f)?eventOps78().end:0)-elapsed))+'초');
 hudSet95($('stage'),hudPills95(stageTags));hudSet95($('lives'),hudPills95(life));hudText95($('stamValue95'),Math.round(p.stam)+' / '+STAMINA_MAX92);$('stamina').style.width=100*Math.max(0,Math.min(1,p.stam/STAMINA_MAX92))+'%';$('damage').style.opacity=Math.min(.44,damage*.38);
 hudText95($('log'),performance.now()<msgUntil?notice:mode==='story'&&m.f===p.f&&m.stun!==Infinity&&dist(p.x,p.y,m.x,m.y,rings[p.f].size)<10?'경고: 감염체 접근 중':'');
 hudSet95($('slots'),Array.from({length:3},(_,i)=>'<div class="slot'+(i===selected?' selected95':'')+'"><kbd>'+(i+1)+'</kbd><b>'+h95(itemNames[inv[i]]||'비어 있음')+'</b></div>').join(''));
 let hint='',hintColor='';
 let t0=target(),l=nearestLift(p);hint=scare?'':cabState?(cabState.phase==='inside'?'E · 캐비닛에서 나오기':'캐비닛 이동 중'):mode==='hunter'?'E · 공격 / SPACE 점프 · T 특수 능력':liftRide?(liftRide.t<LIFT_CLOSE?'승강기 · 문 닫힘':liftRide.arrived?'승강기 · 문 열림':`${rings[liftRide.from].n} → ${rings[liftRide.to].n} RING · ${liftRide.to>liftRide.from?'하강':'상승'} ${Math.round(liftProgress()*100)}%`):hidden?'E · 캐비닛에서 나오기':liftInsideV33(rings[p.f],p,l)?(liftDisabled98(eventOps78(),elapsed,p.f,p.f,rings[p.f].lifts.indexOf(l.x),gridState100())?'승강기 정지 · 계단 / 다른 승강기':'Q / Z · 승강기 층 이동'):t0?t0.type==='spot'?`E · ${t0.ref.kind==='cabinet'?'캐비닛 조사 / 은신':t0.ref.kind==='floor'?'V · 아이템 획득':'E · '+['아래','가운데','위'][t0.slot??0]+' 서랍 '+(drawerIsOpenV34(t0.ref,t0.slot??0)?'닫기':'열기')}`:t0.type==='door'?(t0.ref.open?'E · 버튼을 눌러 문 닫기':'E · 버튼을 눌러 문 열기'):t0.type==='vault'?'E · 잠금장치 해제':t0.type==='craft'?'E · 백신 제작':'E · 도킹 탈출':'';if(t0?.type==='spot'&&t0.ref.kind==='floor'&&!cabState&&!liftRide&&!scare&&mode!=='hunter')hint='V · '+itemNames[t0.ref.item];if(t0?.type==='spot'&&t0.ref.kind==='cabinet'&&t0.ref.item&&!cabState&&!liftRide&&!scare&&mode!=='hunter')hint='V · '+itemNames[t0.ref.item];
 displayOps78();hudCompact96();if(performance.now()-(perfV28.mapAt||0)>100){perfV28.mapAt=performance.now();drawMap();}
 let ft=target();$('cross').style.color=ft?'#ffda30':'';if(ft&&!scare&&!cabState&&!liftRide&&mode!=='hunter'){let name=ft.type==='crate34'?'E · 상자 떨어뜨리기':ft.type==='prop'?(ft.seat!==undefined?'E · '+PROP_EGGS_V33[ft.ref.k][0]+' 앉기':'E · '+PROP_EGGS_V33[ft.ref.k][0]+' 조사'):ft.type==='spot'?(ft.ref.kind==='scanner92'?(ft.ref.searched?'스캔 완료':'E · 보급품 스캔 / 경보 발생'):ft.item||ft.ref.kind==='floor'?'V · '+(itemNames[ft.ref.item]||'아이템'):ft.ref.kind==='drawer'?(ft.ref.r?.kind==='cafeteria'?((ft.ref.item&&drawerIsOpenV34(ft.ref,ft.ref.itemSlot||0)?'V · 아이템 획득 / ':'')+'E · 서랍 개폐'):'E · 서랍 개폐'):ft.ref.item?'V · '+itemNames[ft.ref.item]:'E · 캐비닛 은신'):ft.type==='door'?(ft.ref.security100?'보안 봉쇄 · 전력 단말 8 해제':ft.ref.lock98?'격벽 폐쇄 · 6 복구':ft.ref.sealed79?'E · 보안문 / '+ACCESS_NAMES79[ft.ref.access79-1]:'E · 문 '+(ft.ref.open?'닫기':'열기')):ft.type==='vault'?'E · 잠금 해제':ft.type==='craft'?'E · 백신 제작':'E · 탈출';hint='상호작용 | '+name;hintColor='#ffda30';}else hintColor='';if(p.seat&&!scare){hint='착석 · E / SPACE 기립';hintColor='#d8d8c4';}if(mode==='hunter'&&!scare&&!liftRide){const a=rings[p.f].rooms.find(a=>a.breach97>0&&!a.broken&&dist(p.x,p.y,a.doorX+.5,a.doorY+.5,rings[p.f].size)<1.4);if(a){hint='문 파괴 · '+Math.max(0,DOOR_BREAK97-a.breach97).toFixed(1)+'초';hintColor='#ffad75';}}if(mode==='hunter'&&p.stun>0&&plazaInside91(rings[p.f],p.x)&&!scare){hint='경직 · '+p.stun.toFixed(1)+'s';hintColor='#ffad75';}if(p.slideHop>.12&&!scare&&!liftRide&&!cabState&&!ft){hint='SLIDE HOP · 가속';hintColor='#9ce8f6';}
 const e98=eventOps78();if(mode!=='hunter'&&!scare&&!liftRide&&!cabState&&e98&&elapsed>=e98.start&&opsWorkRate98(e98,world59(),p)>0){hint='6 · '+(remoteOps98(e98,world59(),p)?'관제실 원격 복구':'비상 단말 복구');hintColor='#ffbc65'}
 const storyNear=stActive()&&!storyCutV35&&!storyModalV35&&!scare&&!liftRide&&!medWake?storyCandidateV35():null;
 const h=$('hint');hudSet95(h,storyNear&&!hint.startsWith('6 ·')?hudKey95('E',stText(storyNear.task.ko,storyNear.task.en)):mode==='hunter'&&hint==='E · 공격 / SPACE 점프 · T 특수 능력'?hudKeys95([['E','공격'],['SPACE','점프'],['T','특수 능력']]):hudPrompt95(hint));h.style.color=hintColor;
}
let medWake=null;const WAKE_TIME=3.65;let cabState=null,scare=null,squad=[],arenaDelivered=new Set(),arenaNotice='',footCD=0,ambientCD=0,hunterBoost=0,hunterCD=0,arenaAttackCD=0;
const isArena=()=>mode==='arena'||mode==='hunter';
function cabOpening(s){let c=cabState;if(!c||c.spot!==s)return 0;if(c.phase==='inside')return 0;let t=c.t;return t<.35?ease(t/.35):t<.95?1:1-ease((t-.95)/.35);}
function enterCab(s){if(s.r&&roomAt(p)!==s.r)return say('캐비닛 앞쪽으로 이동하세요.');let sign=s.r?.y0===1?1:-1;let fx=s.x,fy=s.y+sign*.78;cabState={spot:s,phase:'enter',t:0,x:p.x,y:p.y,a:p.a,fx,fy,face:sign*Math.PI/2};keys={};toneSfx('dooropen');say('캐비닛 진입 중');}
function leaveCab(){if(!cabState)return;cabState.phase='exit';cabState.t=0;hidden=false;keys={};toneSfx('dooropen');}
function tickCab(dt){let c=cabState;if(c.phase==='inside'){p.x=c.spot.x;p.y=c.spot.y;return;}let prev=c.t;c.t+=dt;let u=ease((c.t-.35)/.60);let n=rings[p.f].size;if(c.phase==='enter'){let v=ease(c.t/.35);if(c.t<.35){p.x=wrap(c.x+delta(c.fx,c.x,n)*v,n);p.y=c.y+(c.fy-c.y)*v;}else{p.x=c.fx;p.y=c.fy+(c.spot.y-c.fy)*u;}p.a=c.a+delta(c.face,c.a,TAU)*ease(c.t/.85);}else{p.x=c.fx;p.y=c.spot.y+(c.fy-c.spot.y)*u;p.a=c.face;}if(prev<.95&&c.t>=.95)toneSfx('doorclose');if(c.t>=1.30){if(c.phase==='enter'){c.phase='inside';c.t=0;hidden=true;p.x=c.spot.x;p.y=c.spot.y;p.a=c.face;pitch=0;say('캐비닛 은신 중 · E로 나오기');}else{p.x=c.fx;p.y=c.fy;cabState=null;hidden=false;say('캐비닛에서 나왔습니다.');}keys={};}}
const SCARE_DURATION=2.05;
const IMPACT_V27=Object.freeze({approachEnd:.50,holdEnd:1.02,strikeStart:1.02,strikeEnd:1.15,coverStart:1.145,black:1.20,end:2.05});
function strikeV27(t){return ease((t-IMPACT_V27.strikeStart)/(IMPACT_V27.strikeEnd-IMPACT_V27.strikeStart));}
function coverV27(t){return ease((t-IMPACT_V27.coverStart)/(IMPACT_V27.black-IMPACT_V27.coverStart));}
function mouthCoverV27(t){let r=2+106*coverV27(t);return 'radial-gradient(circle farthest-corner at 50% 50%,#000 0%,#000 '+r+'%,#17120d '+(r+1.8)+'%,#070605 '+(r+4)+'%,transparent '+(r+9)+'%)';}
function scareAudioV27(c,prev){
 if(!c.growl&&prev<.22&&c.t>=.22){c.growl=true;noiseSfx(.25,.023,90,550);beep(58,42,.27,.025,0,'triangle');}
 if(!c.struck&&prev<IMPACT_V27.strikeStart&&c.t>=IMPACT_V27.strikeStart){c.struck=true;noiseSfx(.19,.12,240,3400);beep(340,95,.15,.065,0,'triangle');beep(105,42,.20,.075,0,'triangle');}
 if(!c.contact&&prev<IMPACT_V27.strikeEnd&&c.t>=IMPACT_V27.strikeEnd){c.contact=true;noiseSfx(.12,.08,120,1300);beep(65,30,.20,.07,0,'triangle');}
}

const SCARE_BOUNDS=[[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42536,0.43228,0.43918,0.44601,0.45272,0.4593,0.46576,0.47208,0.47828,0.48435,0.49028,0.49607,0.50174,0.50726,0.51264,0.51788,0.52298,0.52793,0.53274,0.53767,0.54307,0.54833,0.55343,0.55846,0.56334,0.56807],[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42002,0.42936,0.43862,0.44781,0.4569,0.46591,0.47483,0.48366,0.49239,0.50102,0.50956,0.51798,0.52631,0.53452,0.54263,0.55063,0.55858,0.5664,0.57411,0.5817,0.58916,0.59649,0.6037,0.61078,0.61773,0.62454,0.63121,0.63775,0.64415,0.6504,0.65652,0.66248,0.6683,0.67397,0.6795,0.68486,0.69008,0.69514,0.70005],[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42015,0.43068,0.44114,0.45153,0.46184,0.47206,0.4822,0.49225,0.5022,0.51207,0.52183,0.5315,0.54106,0.55052,0.55987,0.56911,0.57823,0.58724,0.59613,0.6049,0.61355,0.62207,0.63046,0.63872,0.64685,0.65484,0.66269,0.67041,0.67798,0.68541,0.69269,0.69982,0.70681,0.71364,0.72031,0.72684,0.7332,0.73941,0.74545,0.75133,0.75705,0.7626],[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42717,0.43862,0.45,0.46131,0.47254,0.48369,0.49476,0.50574,0.51662,0.52742,0.53812,0.54871,0.55921,0.5696,0.57988,0.59005,0.60012,0.61007,0.6199,0.6296,0.63918,0.64864,0.65796,0.66714,0.67619,0.68512,0.69391,0.70256,0.71108,0.71945,0.72767,0.73574,0.74366,0.75143,0.75905,0.76651,0.7738,0.78094,0.78792,0.79474,0.80138,0.80785,0.81414,0.82026,0.82622,0.83199],[0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42,0.42845,0.44097,0.45343,0.46582,0.47816,0.49042,0.50261,0.51473,0.52677,0.53873,0.55061,0.56239,0.57409,0.58568,0.59718,0.60858,0.61988,0.63106,0.64213,0.65309,0.66393,0.67465,0.68524,0.69571,0.70605,0.71625,0.72632,0.73625,0.74604,0.75569,0.76518,0.77453,0.78372,0.79276,0.80165,0.81037,0.81893,0.82732,0.83555,0.8436,0.85149,0.8592,0.86673,0.87409,0.88126,0.88826,0.89507,0.90169,0.90812,0.91437,0.92042]];
const SCARE_MOUTHS=[[0.0,1.6969900131225586,0.18796999752521515],[0.0062500000931322575,1.7168200016021729,0.22992999851703644],[0.012500000186264515,1.7414300441741943,0.270579993724823],[0.01875000074505806,1.7709699869155884,0.3080799877643585],[0.02500000037252903,1.8054399490356445,0.34132999181747437]];
function scareFrame(c){let t=c.t,st=c.stage,blend=ease((t-.035)/.465),duck=.80*blend,attack=.52*blend,grab=ease((t-.18)/.38),sc=[.73,.76,.79,.82,.85][st],sy=[1.60,1.66,1.72,1.77,1.82][st]/asset.models['infected'+(st+1)].max[1];let [u,l]=asset.mouthSockets[st],j=.60*ease((grab-.15)/.51),jy=1.724+.027*st,jz=.070+.038*st,ly=jy+Math.cos(j)*(l[1]-jy)-Math.sin(j)*(l[2]-jz),lz=jz+Math.sin(j)*(l[1]-jy)+Math.cos(j)*(l[2]-jz),mx=(u[0]+l[0])*.5*sc,my=(u[1]+ly)*.5,mz=(u[2]+lz)*.5-.012;let angle=1.16*duck+.13*attack,dy=my-.99;my=(.99+Math.cos(angle)*dy-Math.sin(angle)*mz-(.24+.036*st)*duck)*sy;mz=(Math.sin(angle)*dy+Math.cos(angle)*mz)*sc;let extension=strikeV27(t),len=.035+.43*extension,tipZ=mz+Math.cos(angle)*len*sc,tipY=my-Math.sin(angle)*len*sy;let tab=SCARE_BOUNDS[st],i=Math.min(59,Math.floor(blend*60)),k=blend*60-i,bound=tab[i]+(tab[i+1]-tab[i])*k;let minimum=Math.max(bound+.16,mz+.18),distance=Math.max(minimum,c.startDistance+(minimum-c.startDistance)*ease((t-.035)/.465));return {duck,attack,grab,distance,sc,sy,mx,my,mz,jaw:extension,extension,bound};}
function startScare(fatal,preview=false){if(scare)return;p.seat=null;resetHopV34(p);cabState=null;hidden=false;let n=rings[p.f].size,dx=delta(m.x,p.x,n),dy=m.y-p.y,angle=Math.hypot(dx,dy)>.025?Math.atan2(dy,dx):p.a;scare={t:0,fatal,preview,a:p.a,pitch,angle,stage,origin:{x:p.x,y:p.y,f:p.f},startDistance:Math.max(.78,Math.min(2.35,Math.hypot(dx,dy)))};keys={};m.wind=1.2;noiseSfx(.12,.018,100,650);$('scarefx').style.background='radial-gradient(ellipse,transparent 42%,#14080888 80%,#050000 100%)';$('scarefx').style.opacity=0;}
function mouthCoverV22(t){let u=ease((t-1.35)/.27),r=2+106*u;return 'radial-gradient(circle farthest-corner at 50% 50%, #000 0%, #000 '+r+'%, #17120d '+(r+1.8)+'%, #070605 '+(r+4)+'%, transparent '+(r+9)+'%)';}
function advanceScare(dt){let c=scare,prev=c.t;c.t+=dt;let q=scareFrame(c),aim=ease(c.t/.30),diff=delta(c.angle,c.a,TAU);
 p.a=wrap(c.a+diff*aim,TAU);let faceDist=Math.max(.055,q.distance-q.mz),facePitch=Math.atan2(q.my-crouchY,faceDist);
 p.a=wrap(p.a+Math.atan2(q.mx,faceDist)*aim,TAU);pitch=c.pitch+(facePitch-c.pitch)*aim;
 // The mouth axis remains camera-targeted; camera reaction occurs only as it reaches the viewer.
 let hit=coverV27(c.t)*(1-ease((c.t-1.23)/.13));pitch+=.026*hit;
 scareAudioV27(c,prev);
 let fx=$('scarefx');if(c.t>=IMPACT_V27.black){fx.style.opacity='1';fx.style.background='#000';}
 else if(c.t>=IMPACT_V27.coverStart){fx.style.opacity='1';fx.style.background=mouthCoverV27(c.t);}
 else{fx.style.opacity=String(.09*ease(c.t/.28));fx.style.background='radial-gradient(ellipse,transparent 47%,#08070666 82%,#000 100%)';}
 return c.t>=SCARE_DURATION;}
function medicalPoint(slot=1){let a=rings[0].rooms.find(a=>a.kind==='medbay');return {x:a.x0+2.5+Math.max(0,Math.min(3,slot)),y:3.55,headY:1.53};}
function wakePose(t){let q=medWake,up=ease((t-.58)/1.40),stand=ease((t-2.00)/1.15);return {x:q.x,y:q.headY+.63*up+(q.y-q.headY-.63)*stand,height:.72+.17*up-.07*stand,pitch:1.43*(1-up)-.22*up*(1-stand)};}
function beginMedicalWake(slot=1,remaining=WAKE_TIME,preview=false){p.inj59=p.stain82=0;p.trace82=null;resetBody99(p);let q=medicalPoint(slot);resetHopV34(p);p.seat=null;p.down59=p.drag59=0;p.carried59=p.haul59=false;p.action59='';liftCD=.85;medWake={...q,t:Math.max(0,WAKE_TIME-remaining),preview};p.f=0;p.x=q.x;p.y=q.headY;p.a=Math.PI/2;pitch=1.43;crouchY=.72;keys={};cabState=null;hidden=false;liftRide=null;hitCD=Math.max(hitCD,WAKE_TIME+2.2);probeKey='';probeReady=false;probeFace=0;$('scarefx').style.background='#020303';$('scarefx').style.opacity=1;beep(780,780,.16,.027);beep(780,780,.16,.027,.65);say('의무실 · 응급 회복 중');}
function tickMedicalWake(dt){let q=medWake;if(!q)return;q.t+=dt;let v=wakePose(q.t);p.f=0;p.x=v.x;p.y=v.y;p.a=Math.PI/2;pitch=v.pitch;keys={};$('scarefx').style.opacity=String(1-ease(q.t/.78));if(q.t>=WAKE_TIME){p.x=q.x;p.y=q.y;pitch=0;medWake=null;keys={};$('scarefx').style.opacity=0;hitCD=2.2;say(q.preview?'의무실 부활 테스트 완료':'응급 회복 완료 · 이동 가능');}}
function tickScare(dt){let c=scare;if(!advanceScare(dt))return;if(c.preview||c.injury59){scare=null;p.a=c.a;pitch=c.pitch;m.wind=0;$('scarefx').style.opacity=0;if(c.preview)say('점프스케어 테스트 완료');return;}scare=null;$('scarefx').style.opacity=0;pitch=0;if(c.fatal&&mode!=='arena'){finish(false);return;}for(let id of inv)rings[p.f].spots.push({x:p.x,y:p.y,item:id,kind:'floor',searched:true});inv=[];if(c.fatal&&mode==='arena'){let b=watch61(squad);if(!b){finish(false);return;}p.f=b.f;p.x=b.x;p.y=b.y;p.a=b.heading;say('사망 · 남은 AI 생존자 관전');}else{beginMedicalWake(1);}m.wind=0;}
function noiseSfx(dur,vol,lo,hi,delay=0,pan=0){if(!audioEnabled||!audioCtx||audioCtx.state!=='running')return;try{let sr=audioCtx.sampleRate,b=audioCtx.createBuffer(1,Math.ceil(sr*dur),sr),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,1.7);let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=b;f.type='bandpass';f.frequency.value=(lo+hi)/2;f.Q.value=Math.max(.15,(lo+hi)/2/(hi-lo));g.gain.value=vol;src.connect(f);f.connect(g);if(pan&&audioCtx.createStereoPanner){const side=audioCtx.createStereoPanner();side.pan.value=pan;g.connect(side);side.connect(bus61(audioCtx))}else g.connect(bus61(audioCtx));src.start(audioCtx.currentTime+delay);}catch(e){}}
function extraSfx(k){switch(k){case 'draweropen':case 'drawerclose':noiseSfx(.46,.045,170,1600);beep(100,65,.32,.019,0,'triangle');noiseSfx(.07,.045,220,2400,.45);return true;case 'poweroff':noiseSfx(.32,.08,90,3500);beep(180,28,.6,.055,0,'sawtooth');return true;case 'poweron':beep(55,110,.48,.035,0,'triangle');noiseSfx(.13,.03,300,2200);return true;case 'step':noiseSfx(.13,.045,100,900);beep(86,42,.095,.012);return true;case 'runstep':noiseSfx(.17,.072,95,1300);beep(100,42,.12,.022);return true;case 'pickup':beep(480,720,.10,.026);beep(740,850,.09,.018,.09);noiseSfx(.08,.02,500,2500);return true;case 'drop':noiseSfx(.19,.06,150,2300);beep(110,49,.10,.02);return true;case 'dooropen':case 'doorclose':noiseSfx(.35,.04,120,1500);beep(k==='dooropen'?94:120,k==='dooropen'?145:54,.28,.018,0,'triangle');noiseSfx(.09,.065,300,2800,.27);return true;case 'unlock':beep(420,530,.12,.035);beep(660,850,.13,.025,.13);return true;case 'switch':noiseSfx(.045,.035,900,4000);return true;case 'scare':creatureVoiceV372('scare');return true;case 'monsterstep':creatureVoiceV372('step',.75);return true;case 'ambient':beep(51,48,1.7,.006,0,'triangle');noiseSfx(1.2,.008,75,260);return true;default:return false;}}
function ambientTick(dt){
 ambientCD-=dt;if(ambientCD<0){ambientCD=2.8+Math.random()*2;toneSfx('ambient');}
 if(mode==='hunter'||m.f!==p.f||m.stun===Infinity||m.lift||mode==='story'&&!storyHasThreatV35(campaignV35)){m.audioGaitV385=null;return;}
 let n=rings[p.f].size,d=dist(p.x,p.y,m.x,m.y,n),bearing=Math.atan2(m.y-p.y,delta(m.x,p.x,n))-p.a,pan=Math.sin(bearing),level=Math.pow(Math.max(0,1-d/13),1.5);
 if(level<=.01){m.audioGaitV385=null;return;}
 const muffled=!clearLine(p.f,p.x,p.y,m.x,m.y);level*=muffled?.45:1;
 const quad=stage>=2,walking=m.moving>.15&&!m.stun,chase=quad&&walking&&(!muffled&&!hidden&&d<13||m.dash>0);
 const clock=performance.now()/1000,breathCycle=Math.floor(clock*[2.9,2.7,2.5,2.22,1.98][stage]/TAU);
 if(m.breathCycleV385!==breathCycle){m.breathCycleV385=breathCycle;creatureVoiceV372('breath',level*(chase?1.2:1),pan,muffled,bearing);}
 if(quad){if(walking){const phase=(m.gait||0)/TAU,old=m.audioGaitV385;
 if(old!==null&&old!==undefined&&phase>=old&&phase-old<1){for(let k=0;k<(stage===4?6:4);k++){const front=k<2,fast=chase||m.moving>.94,injured=k===1&&!fast,offset=(k%2)*(fast?.145:.5)+(front?0:stage===4?(k<4?(fast?.28:.5):(fast?.54:0)):(fast?.53:.38));
 if(Math.floor(phase+offset)>Math.floor(old+offset)){creatureVoiceV372('step',level*(front?1:.72),pan,muffled,bearing);if(injured)creatureVoiceV372('scrape',level*.75,pan,muffled,bearing);if(front)creatureVoiceV372('wet',level*.62,pan,muffled,bearing);}}}m.audioGaitV385=phase;
 }else m.audioGaitV385=null;
 }else{if(walking){m.stepCD=(m.stepCD||0)-dt;if(m.stepCD<=0){m.stepCD=.43;creatureVoiceV372('step',level,pan,muffled,bearing);}}}
}
function setupArena(){hunterBoost=hunterCD=arenaAttackCD=0;let n=mode==='hunter'?4:3;for(let i=0;i<n;i++)squad.push({id:i+1,f:0,x:9.5+i*.52,y:6.5+(i%2?.42:-.42),life:2,stam:STAMINA_MAX92,heading:0,gait:0,moving:0,carry:null,route:[],repath:0,lift:0,immune:0,out:false,escaped:false});if(mode==='hunter'){p.f=m.f;p.x=m.x;p.y=m.y;p.a=0;p.life=2;}if(!net?.entered)assignJobs81(mode==='hunter'?squad:[p,...squad]);arenaNotice='AI 동료가 잠금장치와 백신 재료를 확보합니다.';say(mode==='hunter'?'감염체 역할 · E 공격 · SPACE 점프 · T 능력':'생존자 역할 · AI 동료 3명과 협력');}
function walkableBot(f,x,y){let r=rings[f];if(crateWallV34(r,x,y))return false;if(y<0||y>=13)return false;let t=r.grid[Math.floor(y)][Math.floor(wrap(x,r.size))];return t===0||t===4&&!r.rooms.some(a=>(a.lock98||a.security100)&&a.doorX===Math.floor(wrap(x,r.size))&&a.doorY===Math.floor(y));}
function liftRoute591(r,sx,sy,tx,ty,route){
 const cx=Math.floor(sx)+.5,cy=Math.floor(sy)+.5;
 if(Math.abs(sy-6.5)<1.65&&r.lifts.some(x=>Math.abs(delta(sx,x,r.size))<2.1)){
  if(route.length&&Math.abs(route[0].x===cx?cx-sx:cy-sy)>.06)route.unshift({x:cx,y:cy});
  if(!route.length&&Math.floor(tx)===Math.floor(sx)&&Math.floor(ty)===Math.floor(sy))route.push({x:tx,y:ty});
 }
 return route;
}
function checkLiftStall591(q,dt,d,hunter){
 q.block591=d>.12*dt?0:(q.block591||0)+dt;
 if(q.block591<.65)return;
 q.block591=0;q.repath=0;
 if(nearestLift(q).d<1.8&&liftLanding591(q,world59(),hunter)){
  if(!hunter){q.goal=null;q.ignore591=1.1}
  if(m.brain51)m.brain51.memory=null;
 }
}
function botPath(f,sx,sy,tx,ty){let r=rings[f],n=r.size,from=Math.floor(sy)*n+Math.floor(wrap(sx,n)),to=Math.floor(ty)*n+Math.floor(wrap(tx,n)),prev=new Int32Array(n*13).fill(-1),q=[from];prev[from]=from;for(let i=0;i<q.length;i++){let z=q[i];if(z===to)break;let x=z%n,y=Math.floor(z/n);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=wrap(x+dx,n),b=y+dy;if(!walkableBot(f,a+.5,b+.5)||!liftEdgeV33(r,x+.5,y+.5,dx,dy))continue;let k=b*n+a;if(prev[k]>=0)continue;prev[k]=z;q.push(k);}}if(prev[to]<0)return [];let out=[];for(let k=to;k!==from;k=prev[k])out.push({x:k%n+.5,y:Math.floor(k/n)+.5});return liftRoute591(r,sx,sy,tx,ty,out.reverse());}
function spotAccess(f,s){let r=rings[f];let opts=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:wrap(Math.floor(s.x)+.5+dx,r.size),y:Math.floor(s.y)+.5+dy})).filter(t=>walkableBot(f,t.x,t.y));return opts[0]||{x:s.x,y:s.y};}
function allTasks(){let out=[];for(let f=0;f<4;f++)for(let s of rings[f].spots){if(s.item&&!s.r?.sealed79&&!s.r?.lock98&&!s.r?.security100&&(s.r?.kind!=='hall'||unlocked.size===4)&&((tools.includes(s.item)&&!unlocked.has(s.item))||(matchMats79().includes(s.item)&&!arenaDelivered.has(s.item)||accessKey79(s.item)>=0)))out.push({type:'item',f,s,...spotAccess(f,s)});}return out;}
function vaultGoal(){let a=rings[1].rooms.find(r=>r.kind==='hall');return {f:1,x:a.doorX+.5,y:5.5,type:'deliver'};}
function botGoal(b){if(b===helper60&&!b.help59)return {x:p.x,y:p.y,f:p.f,type:'rescue'};if(b.help59)return {...b.help59,type:'rescue'};if(b===gridHelper100&&!b.carry){const g=facilityGrid100?.floor[b.f];if(g&&g.p<45)return {f:b.f,x:g.x,y:g.y,type:'grid100'}}const hazard=eventOps78();if(b!==opsHelper78&&b.hazard98>.62&&hazardAt98(hazard,elapsed,world59(),b)>0){const f=b.f===0?1:b.f-1,l=disasterLift98(b,f);if(l)return {f,x:rings[f].lifts[l.i],y:6.5,type:'evacuate98'}}if(m.stun===Infinity||routeDone84(routes84,'evac')){let a=rings[3].rooms.find(r=>r.kind==='dock');return {f:3,x:a.doorX+.5,y:6.5,type:'exit'};}if(b.carry==='vaccine')return {f:m.f,x:m.x,y:m.y,type:'cure'};if(b.carry)return vaultGoal();const e=eventOps78();if(b===opsHelper78&&e)return {type:'ops',f:e.f,x:e.x,y:e.y};if(mode==='hunter'||p.life<=0){const job=puzzles83?.find(e=>!e.done&&!squad.some(q=>q!==b&&!q.out&&!q.down59&&q.goal?.type==='puzzle83'&&q.goal.i===e.i));if(job){const site=job.seen?job.console:job.log;return {...site,type:'puzzle83',i:job.i,log:!job.seen}}}if(mode==='hunter'||p.life<=0){const e=routes84?.find(e=>e.id==='evac'&&!e.done&&!routeBlock84(e,world59(),access79,null,mode==='hunter'?p:m));if(e&&!squad.some(q=>q!==b&&!q.out&&!q.down59&&q.goal?.type==='route84'&&q.goal.id===e.id))return {...routeNode84(e),type:'route84',id:e.id};}const security=accessGoal79(world59(),access79,squad,b);if(security)return security;
 if(hasJob81(b,DEFENDER81)&&!b.defense81){let best=null,cost=12;const r=rings[b.f];for(const s of r.spots){if(!['crossbow','tranq'].includes(s.item)||s.r?.sealed79||s.r?.kind==='hall'||s.r&&heavy60(r,s.r)||squad.some(q=>q!==b&&q.goal?.s===s))continue;const pos=spotAccess(b.f,s),d=dist(b.x,b.y,pos.x,pos.y,r.size);if(d<cost){cost=d;best={type:'defense81',f:b.f,s,...pos}}}if(best)return best}
 if(unlocked.size===4&&arenaDelivered.size===matchMats79().length&&puzzlePass83(access79,2)&&!squad.some(x=>x.carry==='vaccine')&&!inv.includes('vaccine'))return {...vaultGoal(),type:'craft'};let tasks=allTasks().filter(t=>!(mode==='arena'&&p.life>0&&t.f===0&&t.s.r&&heavy60(rings[0],t.s.r))&&!squad.some(other=>other!==b&&!other.out&&other.goal?.s===t.s));let score=t=>Math.abs(t.f-b.f)*40+dist(b.x,b.y,t.x,t.y,rings[b.f].size)-(accessKey79(t.s.item)>=0?100:0);tasks.sort((a,c)=>score(a)-score(c));if(tasks.length)return tasks[0];let x=wrap(b.x+8+b.id*3,rings[b.f].size);return {f:b.f,x,y:6.5,type:'patrol'};}
function botDefense81(b){const h=mode==='hunter'?p:m;if(!b.defense81||h.f!==b.f||h.stun===Infinity||h.immune>0||h.lift||mode==='hunter'&&liftRide)return;const range=b.defense81==='crossbow'?6:3.5;if(dist(b.x,b.y,h.x,h.y,rings[b.f].size)>range||!clearLine(b.f,b.x,b.y,h.x,h.y))return;b.defense81=null;h.stun=stunTime81(b);h.immune=h.stun+12;h.wind=0;h.attackReady=false;h.dash=0;h.moving=0;if(mode==='hunter')hunterBoost=0;arenaNotice='AI '+b.id+' · 제압병 '+h.stun+'초 저지';if(p.f===b.f)toneSfx('stun')}
function botStep(b,dt){if(b.out||b.escaped){b.move99=b.run99=false;return;}b.ignore591=Math.max(0,(b.ignore591||0)-dt);b.immune=Math.max(0,b.immune-dt);b.lift=Math.max(0,b.lift-dt);b.moving=0;b.move99=b.run99=false;if(b.lift>0||b.down59||b.carried59||b.action59)return;b.stam=Math.min(STAMINA_MAX92,(b.stam??STAMINA_MAX92)+staminaOps78(eventOps78(),elapsed,b.f,false,dt,b));botDefense81(b);b.repath-=dt;if(b.repath<=0||!b.goal){b.goal=botGoal(b);b.repath=.72+b.id*.10;let t=b.goal;if(t.f!==b.f){let l=disasterLift98(b,b.f+Math.sign(t.f-b.f))||nearestLift(b);t={x:l.x,y:6.5};}b.route=botPath(b.f,b.x,b.y,t.x,t.y);}let goal=b.goal,r=rings[b.f],n=r.size;if(goal.f!==b.f){let f=b.f+Math.sign(goal.f-b.f),l=disasterLift98(b,f);if(l&&l.d<.42){if(isArena())sound51(mode==='hunter'?p:m,b.f,l.x,6.5,'lift',f);b.f=f;b.x=rings[f].lifts[l.x===r.lifts[0]?0:1];b.y=6.5;b.route=[];b.goal=null;b.block591=0;b.lift=2.3;b.repath=0;return;}}else if(dist(b.x,b.y,goal.x,goal.y,n)<(goal.type==='cure'?1.45:.63)){if(goal.type==='puzzle83'){const e=puzzles83?.[goal.i];if(e&&!e.done){if(!e.seen&&goal.log){actPuzzle83(puzzles83,access79,world59(),b,elapsed,'read',e.i);b.puzzle83=null;arenaNotice='AI '+b.id+' · 단서 확보'}else if(e.seen&&!goal.log){if(b.puzzle83?.i!==e.i||elapsed-b.puzzle83.last>1.2)b.puzzle83={i:e.i,t:elapsed,last:elapsed};b.puzzle83.last=elapsed;if(elapsed-b.puzzle83.t<(hasJob81(b,ENGINEER81)?8:12)){b.moving=0;b.repath=.4;return}finishPuzzle83(e,access79);arenaNotice='AI '+b.id+' · '+PUZZLE_NAMES83[e.i]+' 인증 완료';b.puzzle83=null;}}b.goal=null;b.repath=0;return}if(goal.type==='ops'||goal.type==='route84'||goal.type==='grid100'){b.moving=0;b.repath=.4;return;}if(goal.type==='defense81'){if(['crossbow','tranq'].includes(goal.s.item)&&!goal.s.r?.sealed79){b.defense81=goal.s.item;goal.s.item=null;goal.s.searched=true;arenaNotice='AI '+b.id+' · 제압 장비 확보';if(p.f===b.f)toneSfx('pickup')}}else if(goal.type==='security79'){if(openAccess79(access79,r,goal.room)){doorVersion++;arenaNotice='AI '+b.id+' · 보안문 개방';toneSfx('unlock');}}else if(goal.type==='item'&&goal.s.item&&!goal.s.r?.sealed79){if(takeAccess79(access79,goal.s)>=0){arenaNotice='AI '+b.id+' · 보안 열쇠 확보';toneSfx('success');b.goal=null;b.repath=0;return;}b.carry=goal.s.item;goal.s.item=null;goal.s.searched=true;arenaNotice='AI '+b.id+' · '+itemNames[b.carry]+' 확보';toneSfx('pickup');}else if(goal.type==='deliver'&&b.carry){if(tools.includes(b.carry)){unlocked.add(b.carry);if(unlocked.size===4){let a=rings[1].rooms.find(r=>r.kind==='hall');rings[1].grid[a.doorY][a.doorX]=0;doorVersion++;}}else if(matchMats79().includes(b.carry))arenaDelivered.add(b.carry);b.carry=null;arenaNotice='AI '+b.id+' · 팀 목표 진행';toneSfx('unlock');}else if(goal.type==='craft'&&unlocked.size===4&&arenaDelivered.size===matchMats79().length&&puzzlePass83(access79,2)){if(!squad.some(x=>x.carry==='vaccine')&&!inv.includes('vaccine')){b.carry='vaccine';arenaNotice='AI '+b.id+' · 백신 제작 완료';}}else if(goal.type==='cure'&&b.carry==='vaccine'&&clearLine(b.f,b.x,b.y,m.x,m.y)){m.stun=Infinity;b.carry=null;arenaNotice='감염체 치료 완료';toneSfx('success');if(mode==='hunter'){winRoute84='cure';finish(false);return;}}else if(goal.type==='exit'){b.escaped=true;arenaNotice='AI '+b.id+' 탈출 성공';winRoute84=m.stun===Infinity?'cure':'evac';if(mode==='arena'||mode==='hunter'){finish(mode==='arena');return;}}b.goal=null;b.repath=0;return;}let a=b.route[0];if(!a){if(goal.f!==b.f||goal.type!=='rescue')checkLiftStall591(b,dt,0,false);return;}let door=r.rooms.find(r0=>r0.doorX===Math.floor(a.x)&&r0.doorY===Math.floor(a.y)&&!r0.open&&r0.kind!=='hall');if(door?.lock98||door?.security100){b.route=[];b.goal=null;b.repath=0;return;}if(door&&heavy60(r,door)&&mode==='arena'&&p.life>0&&squad.some(q=>!q.out&&!q.escaped&&q.life>0)){
 if(b!==helper60){b.goal={type:'patrol',f:b.f,x:door.doorX+3.5,y:6.5};b.route=botPath(b.f,b.x,b.y,b.goal.x,b.goal.y);b.repath=2}
 return;}if(door){door.open=true;r.grid[door.doorY][door.doorX]=0;doorVersion++;sound51(mode==='hunter'?p:m,b.f,b.x,b.y,'door');if(b.f===p.f&&dist(p.x,p.y,b.x,b.y,n)<8)extraSfx('dooropen');}let dx=delta(a.x,b.x,n),dy=a.y-b.y,l=Math.hypot(dx,dy),sp=dt*(2.15+b.id*.055)*speed59(b)*speedOps78(eventOps78(),elapsed,b.f)*(b.stam<20?.72:1);if(l>.01)b.heading+=delta(Math.atan2(dy,dx),b.heading,TAU)*Math.min(1,dt*9);let ox=b.x,oy=b.y;if(l<=sp+.035){move(b,dx,dy);b.route.shift();}else move(b,dx/l*sp,dy/l*sp);let d=dist(ox,oy,b.x,b.y,n);checkLiftStall591(b,dt,d,false);b.gait+=d*TAU/.75;b.moving=Math.min(1,d/Math.max(.001,dt*1.8));b.move99=d>.002;if(isArena()&&b.move99&&elapsed>=(b.step80||0)){b.step80=elapsed+.58;sound51(mode==='hunter'?p:m,b.f,b.x,b.y,'step',undefined,stepNoise99(b,false,false))}}
function hurtBot(b){
 if(b.out||b.immune>0||b.down59||hunterSafe80(b))return;
 if(!localHit59(b,mode==='hunter'?p:m))return;
 if(b.carry){rings[b.f].spots.push({x:b.x,y:b.y,item:b.carry,kind:'floor',searched:true});b.carry=null}
 b.goal=null;b.repath=0;arenaNotice='AI '+b.id+(b.down59?' · 구조 필요':' · 부상');toneSfx('hit');
}
function hunterAttack(){if(net?.entered){netAction('e');return;}if(mode!=='hunter'||p.plazaMotion91||hunterCD>0||p.hold61>0||p.stun>0||liftRide||!running)return;p.strike61=.52;hunterCD=.85;toneSfx('roar');let r=rings[p.f];let candidates=squad.filter(b=>!b.lift&&!b.ignore591&&!b.out&&!b.down59&&!b.escaped&&!hunterSafe80(b)&&b.f===p.f&&dist(p.x,p.y,b.x,b.y,r.size)<[1.05,1.3,1.5,1.85,2.2][stage]&&Math.abs(delta(Math.atan2(b.y-p.y,delta(b.x,p.x,r.size)),p.a,TAU))<.9&&clearLine(p.f,p.x,p.y,b.x,b.y));if(candidates.length)hurtBot(candidates[0]);else say('공격 사거리 내 생존자가 없습니다.');}
function hunterAbility(){if(net?.entered){netAction('t');return;}if(mode!=='hunter'||p.stun>0||hunterBoost>0||abilityCD>0||stage<1)return say('특수 능력 준비 중');abilityCD=12;if(stage===1||stage===4){hunterBoost=1.25;say('돌진');}else if(stage===2){for(let b of squad)if(b.f===p.f&&!hunterSafe80(b)&&dist(p.x,p.y,b.x,b.y,rings[p.f].size)<6)b.lift=Math.max(b.lift,1.8);toneSfx('roar');say('포효 · 주변 생존자 경직');}else{revealTimer=5;say('감지 파동 · AI 생존자 위치 노출');} }
function arenaTick(dt){if(!running||scare)return;hunterCD=Math.max(0,hunterCD-dt);hunterBoost=Math.max(0,hunterBoost-dt);abilityCD-=dt;arenaAttackCD=Math.max(0,arenaAttackCD-dt);for(let b of squad){botStep(b,dt);if(!running)return;}if(mode==='hunter'){humanTrack99(p,stage,world59(),squad,blood82,elapsed,m.stun!==Infinity&&!liftRide);m.f=p.f;m.x=p.x;m.y=p.y;m.heading=p.a;if(squad.every(b=>b.out&&!b.respawn)){winRoute84='eliminate';finish(true);return;}return;}if(p.life<=0&&!p.respawn&&squad.every(b=>b.out&&!b.respawn||b.escaped)){finish(false);return;}
 if(monsterLiftTick(dt))return;aiCD-=dt;m.immune=Math.max(0,(m.immune||0)-dt);
 if(m.hold61>0||m.stun===Infinity){m.moving=0;return}
 if(m.stun>0){m.stun=Math.max(0,m.stun-dt);if(m.plazaMotion91&&m.plazaMotion91.kind!=='stair')plazaMotionStep91(rings,m,dt,{forward:0,side:0},0,true,stage);else plazaCancel91(m);m.wind=0;m.attackReady=false;m.moving=0;return}
 m.dash=Math.max(0,(m.dash||0)-dt);
 const list=squad.filter(b=>!b.lift&&!b.ignore591&&!b.out&&!b.down59&&!b.escaped&&!hunterSafe80(b));
 if(p.life>0&&!p.down59&&!hidden&&!liftRide&&!hunterSafe80(p))list.push(p);
 const plan=localHunt51(dt,list),t=list.includes(plan.target)&&plan.target.f===m.f?plan.target:null;
 hunterAbility80(plan,t);if(hunterStrike80(t,dt,true))return;advanceHunter80(plan,dt)
}

function frame(now){let raw=Math.max(0,(now-last)/1000),dt=Math.min(.15,raw);last=now;if(started){const simStart67=performance.now();syncLiftWallsV33();for(let left=dt;left>0;){let step=Math.min(left,.025);update(step);left-=step;}const simElapsed67=performance.now()-simStart67;perfV28.sim67=perfV28.sim67==null?simElapsed67:perfV28.sim67*.9+simElapsed67*.1;perfV28.frames++;perfV28.draws=0;perfV28.triangles=0;perfStepV28(perfV28,raw,running&&!scare&&!medWake&&!document.hidden,now);renderSpectator94();flushEV34();if(now-perfV28.hudAt>=33||scare||medWake){ui();storyHudV35();perfV28.hudAt=now;}perfPanelV28(now);}if(typeof titleFrame89==="function")titleFrame89(now);requestAnimationFrame(frame);}requestAnimationFrame(frame);
function pause(){if(hudDetails95)hudDetailShow96(false);if(puzzleHud83)puzzleHud83.style.display='none';stop60();if(net?.entered){if(net.kind==='story')storyVoiceStopV35();if(netState?.status!=='playing')return;keys={};releaseLook();$('overlay').style.display='flex';$('title').textContent='ONLINE · 메뉴';$('description').textContent='온라인 경기는 일시정지되지 않습니다. CONTINUE로 복귀하세요.';$('resume').style.display='block';return;}if(!started||dead||won)return;running=false;if(stActive())document.body.classList.add('story-paused');storyVoiceStopV35();storySaveV35();releaseLook();keys={};$('overlay').style.display='flex';$('title').textContent='일시정지';$('description').textContent='CONTINUE를 선택하면 게임으로 돌아갑니다.';$('resume').style.display='block';} $('story').onclick=()=>reset('story');$('pursuit59').onclick=()=>startChase59();$('arena').onclick=()=>reset('arena');$('hunter').onclick=()=>reset('hunter');$('free').onclick=()=>reset('free');function previewDeck(f){if(net)return netSay('먼저 방에서 나가세요.');reset('free');p.f=f;p.x=f===1?17.5:43.5;p.y=6.5;p.a=f===1?-.65:.22;pitch=0;if(f===3){const view=crateTestViewV34(rings[3],(x,y)=>solid(3,x,y,false));if(view){p.x=view.x;p.y=view.y;p.a=view.a;pitch=view.pitch;}}probeKey='';probeFace=0;probeReady=false;say(f===1?'2층 연구시설 · 분기 통로 탐색':'지하 물류창고 · 적재 선반의 종이 상자를 조준하고 E키');} function previewPlaza91(hunter){if(net)return netSay('먼저 방에서 나가세요.');reset(hunter?'hunter':'free');const r=rings[1];p.f=1;p.x=r.plaza91.x0+9.5;p.y=3.50;p.a=Math.PI/2;pitch=-.12;if(hunter){hunterPreview61=true;stage=2;p.stam=STAMINA_MAX92;}probeKey='';probeFace=0;probeReady=false;say(hunter?'RESEARCH PLAZA · 난간 SPACE 슈퍼점프 · 난간 계속 전진: 자연 낙하 · [ ] 단계 전환':'RESEARCH PLAZA · E 서랍 조사 / V 획득 · 양쪽 계단으로 1~4층 이동');}
$('plazatest').onclick=()=>previewPlaza91(false);$('plazahunter').onclick=()=>previewPlaza91(true);$('researchtest').onclick=()=>previewDeck(1);$('warehousetest').onclick=()=>previewDeck(3);$('lab').onclick=()=>{reset('lab');if(new URLSearchParams(location.search).get('stage')==='5'){stage=4;say('S5 원본 GLB · 6족 관절');}};$('windowtest').onclick=()=>{reset('free');p.x=plazaShift91(rings[0],121.5);p.y=6.5;p.a=Math.PI/2;say('창문 밖 풍경 테스트 · 마우스로 양쪽 창문을 확인하세요.');};$('lifttest').onclick=()=>{reset('free');p.x=rings[0].lifts[0];p.y=6.5;p.a=0;say('Q 키: B RING 하강 · 도착 후 Z 키: A RING 상승');};$('resume').onclick=()=>{if(net&&netState?.status!=='playing')return;running=true;document.body.classList.remove('story-paused');$('overlay').style.display='none';capture();if(storySubtitleV35)storySpeakV35(storySubtitleV35.line);};cv.addEventListener('pointerdown',e=>{if(running){lastMouse=[e.clientX,e.clientY];lookEnabled=true;try{cv.setPointerCapture(e.pointerId);}catch(_){} }});cv.onclick=()=>{if(running)capture();};cv.addEventListener('pointerleave',()=>{lastMouse=null;});document.addEventListener('mousemove',e=>{if(!running||!lookEnabled||scare||medWake||cabState&&cabState.phase!=='inside')return;if(document.pointerLockElement===cv){mouseLook(e.movementX,e.movementY);return;}if(e.target!==cv){lastMouse=null;return;}if(lastMouse)mouseLook(e.clientX-lastMouse[0],e.clientY-lastMouse[1]);lastMouse=[e.clientX,e.clientY];});document.addEventListener('pointerlockerror',()=>{lookStatus='대체 마우스 모드';lastMouse=null;});document.addEventListener('pointerlockchange',()=>{let locked=document.pointerLockElement===cv;lookStatus=locked?'마우스 잠금':'대체 마우스 모드';cv.style.cursor=locked?'none':'crosshair';lastMouse=null;if(wasLocked&&!locked&&started&&running)pause();wasLocked=locked;});window.addEventListener('blur',()=>{keys={};if(running)pause();});document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(running&&mode==='arena'&&p.life<=0&&['BracketLeft','BracketRight'].includes(e.code)){if(!e.repeat)watchIndex61+=e.code==='BracketLeft'?-1:1;return}
if(running&&mode==='hunter'&&!net&&!liftRide&&!p.hold61&&['F6','BracketLeft','BracketRight'].includes(e.code)){
 e.preventDefault();if(e.repeat)return;
 hunterPreview61=e.code!=='F6';
 stage=hunterPreview61?(stage+(e.code==='BracketRight'?1:4))%5:Math.min(4,Math.floor(elapsed/120));
 p.view61=null;hunterBoost=0;say((hunterPreview61?'시점 테스트 · ':'자동 진화 · ')+(stage+1)+'단계');return;
}
if(pursuit59&&!net&&(!spectator94()||e.code==='F6')&&['F6','BracketLeft','BracketRight'].includes(e.code)){
 e.preventDefault();if(!e.repeat)startChase59((stage+(e.code==='F6'?0:e.code==='BracketRight'?1:4))%5);return;}
if(hudDetailKey95(e))return;if(spectatorKey94(e))return;if(storyKeyV35(e)){e.preventDefault();return;}if(medWake){e.preventDefault();return;}keys[e.code]=true;if((p?.hold61>0||p?.stun>0||p?.down59||p?.haul59||p?.action59||p?.carried59)&&!['Escape','KeyL','KeyR','KeyH','KeyM'].includes(e.code))return;if(e.repeat||!running||scare)return;if(puzzleKey83(e))return;switch(e.code){case 'Digit7':if(mode==='hunter')gridKey100('evo1');break;case 'Digit8':gridKey100(mode==='hunter'?'evo2':'lock');break;case 'Digit9':gridKey100(mode==='hunter'?'evo3':'select');break;case 'KeyJ':if(mode==='hunter')gridKey100('skill');break;case 'Digit4':if(active60()&&ready60(p))pingTeam60(e.shiftKey);break;case 'KeyN':if(active60()&&ready60(p))talk60(e.shiftKey);break;case 'KeyE':e.preventDefault();pressEV34();break;case 'KeyV':pressEV34('v');break;case 'KeyQ':lift(1);break;case 'KeyZ':lift(-1);break;case 'KeyF':vaccine();break;case 'Space':sendHopInputV34('jump');break;case 'KeyC':sendHopInputV34('crouch_on');break;case 'KeyT':if(mode==='hunter')hunterAbility();else stopCreature();break;case 'KeyB':if((mode==='lab'||mode==='free')&&!scare){beginMedicalWake(1,WAKE_TIME,true);}break;case 'KeyP':if(mode==='lab'&&!scare){startScare(false,true);}break;case 'KeyK':if(mode==='lab'){labWalk=!labWalk;say(labWalk?'실제 복도 보행 테스트':'정지 외형 테스트');}break;case 'KeyH':audioEnabled=!audioEnabled;if(audioEnabled)audioStart();say(audioEnabled?'사운드 ON':'사운드 OFF');break;case 'KeyG':drop();break;case 'Digit1':selected=0;break;case 'Digit2':selected=1;break;case 'Digit3':selected=2;break;case 'KeyL':flash=!flash;toneSfx('switch');break;case 'KeyR':if(!rendererReady49)return;quality=(quality+1)%3;lodHistoryV28.clear();perfV28.level=0;perfV28.slow=perfV28.fast=0;perfV28.changed=performance.now();say(['그래픽: 균형','그래픽: 고화질','그래픽: 성능'][quality]);break;case 'KeyM':$('hud').style.visibility=$('hud').style.visibility==='hidden'?'visible':'hidden';break;case 'BracketLeft':if(mode==='lab'){stage=(stage+4)%5;say('감염자 '+(stage+1)+'단계');}break;case 'BracketRight':if(mode==='lab'){stage=(stage+1)%5;say('감염자 '+(stage+1)+'단계');}break;case 'Escape':pause();break;}});document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyC')sendHopInputV34('crouch_off');});
// Networked five-human mode. Local story/inspection remain available.
let net=null,netBusy=false,netTick=0,netQueue=[],netSeq=0,netHit=0,netMsg=0,netEv=0,netLast=0,netState=null,netScare=0,netLastStage=0,netGen=0;
const netPanel=$('netpanel'),netStatus=$('netstatus'),netCode=$('netcode'),netName=$('netname'),netRole=$('netrole');
function netSay(s){netStatus.textContent=s;}
// One outstanding poll, just like the HTTP path. Never replay a create or join.
function createRoomTransport(openSocket, clock=Date.now) {
 let socket=null, pending=null, retry=0, failures=0;
 function drop(ws, failed=true) {
  if(!ws || ws!==socket)return;
  socket=null;
  if(failed) retry=clock()+Math.min(60000,2000*2**Math.min(5,failures++));
  try{ws.close()}catch{}
  const old=pending;pending=null;
  if(old){clearTimeout(old.timer);old.resolve(null)}
 }
 function start() {
  if(socket || clock()<retry)return;
  let ws;
  try{ws=openSocket()}catch{retry=clock()+60000;return}
  socket=ws;
  const timer=setTimeout(()=>{if(ws.readyState!==1)drop(ws)},5000);
  ws.onopen=()=>clearTimeout(timer);
  ws.onclose=ws.onerror=()=>{clearTimeout(timer);drop(ws)};
  ws.onmessage=e=>{
   if(ws!==socket||!pending)return;
   let state;
   try{state=JSON.parse(e.data)}catch{return drop(ws)}
   if(!state||(!state.status&&!state.error))return drop(ws);
   failures=0;
   const old=pending;pending=null;clearTimeout(old.timer);
   if(state.error)old.reject(Error(state.error));else old.resolve(state);
  };
 }
 return {start,stop(){drop(socket,false);retry=failures=0},
  async poll(body,http) {
   start();
   const ws=socket;
   if(ws?.readyState!==1 || pending)return http(body);
   const result=await new Promise((resolve,reject)=>{
    pending={resolve,reject,timer:setTimeout(()=>drop(ws),1800)};
    try{ws.send(JSON.stringify(body))}catch{drop(ws)}
   });
   return result || http(body);
  }};
}
const roomWire=createRoomTransport(()=>{
 const url=new URL('/api/socket',location.href);
 url.protocol=location.protocol==='https:'?'wss:':'ws:';
 return new WebSocket(url);
});
let wireEnabled=false;
function pollRoom(body){
 const generation=netGen;
 const http=b=>generation===netGen?api('poll',b):null;
 return wireEnabled?roomWire.poll(body,http):http(body);
}
let serverReady=false;
const localFile=location.protocol==='file:';
function serverAddress(raw){try{let u=new URL(raw.trim());if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;return u.origin;}catch(_){return null;}}
function savedServer(){try{return localStorage.getItem('host.publicServer')||'';}catch(_){return '';}}
function saveServer(v){try{localStorage.setItem('host.publicServer',v);}catch(_){}}
function openServer(){let a=serverAddress($('serverurl').value);if(!a)return netSay('유효한 게임 서버 주소를 입력하세요.');saveServer(a);let u=new URL(a);let c=netCode.value.trim();if(/^[a-f0-9]{6}$/i.test(c))u.searchParams.set('room',c.toUpperCase());location.href=u.href;}
$('serveropen').onclick=openServer;
$('serverurl').value=savedServer();
async function checkServer(){if(localFile){$('serverstate').textContent='공용 서버 미연결 · 오프라인 게임은 사용 가능';$('serverconfig').style.display='block';return;}try{let r=await fetch('/health',{cache:'no-store',signal:AbortSignal.timeout(4500)}),d=await r.json();if(!r.ok||!d.ok||d.version!==34||d.plazaRevision!==100)throw Error('V100 게임 버전이 다릅니다. 새로고침하세요.');wireEnabled=d.roomSocket===1;serverReady=true;$('serverstate').textContent='온라인 서버 연결 완료 · 방 생성 및 참가 가능';$('serverstate').style.color='#8ee6bf';$('serverconfig').style.display='none';}catch(_){serverReady=false;$('serverstate').textContent='게임 서버 연결 실패 · 주소 또는 서버 상태를 확인하세요.';$('serverconfig').style.display='block';}}
if(localFile)checkServer();else $('serverstate').textContent='방 생성 또는 참가 시 서버에 연결합니다.';
const party=$('party'), inviteInput=$('inviteurl');
function partyView(s){party.style.display='block';$('partycounter').textContent=s.players.length+' / '+(s.capacity||5)+'  ·  '+s.code;let ss=s.players.filter(q=>q.role==='survivor'),hh=s.players.filter(q=>q.role==='hunter');let slots=$('partyslots');slots.replaceChildren();for(let [role,q] of [...Array.from({length:s.capacity||4},(_,i)=>['생존자 '+(i+1),ss[i]]),...(s.kind==='story'?[]:[['감염자',hh[0]]])]){let e=document.createElement('div');e.style.cssText='padding:7px;border:1px solid '+(q?'#5c8c9d':'#35464e')+';font-size:12px;color:'+(q?'#e1f3f9':'#889ba3');e.textContent=role+' · '+(q?q.name+(q.id==='me'?' (나)':''):'대기 중');slots.append(e);}let u=new URL(location.pathname,location.origin);u.searchParams.set('room',s.code);inviteInput.value=u.href;$('invitehint').textContent=location.hostname==='localhost'||location.hostname==='127.0.0.1'?'로컬 테스트 서버입니다. 외부 친구는 공개 서버 주소에서 접속해야 합니다.':'같은 게임 사이트에서는 6자리 코드만 공유해도 됩니다. 정원이 모두 접속하면 자동 시작합니다.';}
$('copyinvite').onclick=async()=>{inviteInput.select();try{await navigator.clipboard.writeText(inviteInput.value);$('invitehint').textContent='초대 링크 복사 완료';}catch(_){try{if(document.execCommand('copy')){$('invitehint').textContent='초대 링크 복사 완료';return;}}catch(_){}$('invitehint').textContent='Ctrl+C로 선택된 링크를 복사하세요.';}};
$('copycode').onclick=async()=>{if(!net)return;try{await navigator.clipboard.writeText(net.code);$('invitehint').textContent='방 코드 '+net.code+' 복사 완료';}catch(_){netSay('방 코드: '+net.code+' · 직접 복사하세요.');}};
const incomingRoom=new URLSearchParams(location.search).get('room');if(incomingRoom&&/^[A-Fa-f0-9]{6}$/.test(incomingRoom)){netCode.value=incomingRoom.toUpperCase();if($('online89'))$('online89').open=true;netSay('초대받은 방 '+netCode.value+' · 닉네임과 역할 선택 후 방 참가');}
function parseInvite(raw){let v=raw.trim();if(/^[a-f0-9]{6}$/i.test(v))return {code:v.toUpperCase()};try{let u=new URL(v);let c=u.searchParams.get('room');if(!['https:','http:'].includes(u.protocol)||!c||!/^[a-f0-9]{6}$/i.test(c)||u.username||u.password)return null;return {code:c.toUpperCase(),url:u};}catch(_){return null;}}
function lobbyButtons(){let inRoom=!!net;for(let id of ['netcreate','netjoin','storyCreate','storyJoin'])$(id).disabled=inRoom||netBusy; $('netleave').disabled=!inRoom;netRole.disabled=inRoom;netName.disabled=inRoom;netCode.disabled=inRoom;}lobbyButtons();
async function api(endpoint,body){const res=await fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(5000)}),data=await res.json();if(!res.ok)throw Error(data.error||'서버 오류');return data;}
async function netJoin(create,kind='pvp'){if(netBusy||net)return;let invite=create?null:parseInvite(netCode.value);if(!create&&!invite)return netSay('6자리 방 코드 또는 친구의 전체 초대 링크를 입력하세요.');if(invite?.url&&invite.url.origin!==location.origin){location.href=invite.url.href;return;}if(localFile){let a=serverAddress($('serverurl').value);if(a){let u=new URL(a);if(invite?.code)u.searchParams.set('room',invite.code);saveServer(a);location.href=u.href;return;}return netSay('공용 서버 주소 또는 친구의 전체 초대 링크가 필요합니다. 오프라인 게임은 그대로 이용 가능합니다.');}if(!serverReady){if(netBusy)return;netBusy=true;lobbyButtons();try{await checkServer();}finally{netBusy=false;lobbyButtons();}if(!serverReady)return netSay('공용 서버에 연결할 수 없습니다. 주소와 배포 상태를 확인하세요.');}if(!rendererReady49||!asset)return netSay('3D 모델 로딩이 끝난 뒤 다시 시도하세요.');netBusy=true;lobbyButtons();try{let r=await api(create?'create':'join',{code:invite?.code||'',name:netName.value,role:kind==='story'?'survivor':netRole.value,kind,capacity:Number($('storyCapacity').value),plazaRevision:100});net={id:r.id,code:r.state.code,role:r.state.me.role,kind:r.state.kind||'pvp'};netGen++;if(wireEnabled)roomWire.start();netQueue=[];netSeq=netHit=netMsg=netEv=netLastStage=0;netCode.value=net.code;netState=r.state;netLast=performance.now();netApply(r.state);}catch(e){netSay(e.message);}finally{netBusy=false;lobbyButtons();}}
async function netLeave(){reset61();clear60();if(!net)return;let old=net;if(old.kind==='story'){storyHideSubV35();storyCloseModalV35();storyCutV35=null;storyPendingV35=null;campaignV35=null;document.body.classList.remove('story-active','story-cinematic','story-paused');$('storyFade').style.opacity='0';$('storyChapter').classList.remove('visible');}net=null;netGen++;roomWire.stop();netState=null;netQueue=[];try{await api('leave',old);}catch(_){}running=false;started=false;releaseLook();$('overlay').style.display='flex';$('title').textContent='ONLINE PVP';$('resume').style.display='none';party.style.display='none';lobbyButtons();netSay('방에서 나왔습니다.');}
$('storyCreate').onclick=()=>netJoin(true,'story');$('storyJoin').onclick=()=>netJoin(false,'story');$('netcreate').onclick=()=>netJoin(true);$('netjoin').onclick=()=>netJoin(false);netCode.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();netJoin(false);}});$('netleave').onclick=()=>netLeave();
function sendHopInputV34(kind){if(p?.down59||p?.haul59||p?.carried59||p?.action59)return;if(p?.seat){if(kind==='jump')interact();return;}if(!p||!running||scare||medWake||liftRide||cabState||hidden||p.life<=0)return;if(net?.entered){if(netState?.status==='playing')netQueue.push({seq:++netSeq,k:kind,sel:0,focus:null});}else hopEventV34(p,kind);}
function storySendV35(focus){if(p?.life<=0||p?.respawn>0)return;if(net?.kind==='story'&&netState?.status==='playing')netQueue.push({seq:++netSeq,k:'story',sel:0,focus});}
function netAction(k){if(p?.life<=0||p?.respawn>0)return;if(p?.down59||p?.carried59||p?.haul59||p?.action59)return;if(medWake||scare||storyCutV35||storyModalV35||storyPendingV35)return;if(net?.kind==='story'&&k==='e'&&storyTryInteractV35())return;if(net&&netState?.status==='playing'&&running){if(p.seat){if(k==='e')netQueue.push({seq:++netSeq,k:'stand',sel:0,focus:null});return;}let t=target();if(k==='e'&&t?.seat!==undefined){netQueue.push({seq:++netSeq,k:'sit',sel:0,focus:{f:p.f,i:t.seat}});return;}if(k==='e'&&t?.type==='crate34'&&net.role!=='hunter'&&!liftRide&&!cabState&&p.life>0){netQueue.push({seq:++netSeq,k,sel:selected,focus:{type:'crate34',i:t.i,f:p.f}});return;}if(t?.type==='prop'&&(k==='e'||k==='v')&&net.role!=='hunter'&&!cabState&&!liftRide&&p.life>0){if(k==='e')interactPropV33(t);return;}if((k==='v'||k==='e'&&!(rings[p.f].cratesV34||[]).some(b=>b.age<0&&dist(p.x,p.y,b.sx,b.sy,rings[p.f].size)<=2.25))&&net.role!=='hunter'&&!cabState&&!t)return say('중앙 조준점을 상호작용 물체에 맞추세요.');netQueue.push({seq:++netSeq,k,sel:selected,focus:t?{type:t.type,i:t.i,item:t.item||false,f:p.f,panelSide:t.panelSide,slot:t.slot}:null});}}
function netApply(s){netState=s;netLast=performance.now();if(s.status==='waiting'){partyView(s);if(s.kind==='story'){netSay('스토리 방 '+s.code+' · '+s.players.length+'/'+s.capacity+'명 · 정원 충족 시 시작');return;}netSay('방 코드 '+s.code+' · 생존자 '+s.players.filter(q=>q.role==='survivor').length+'/4 · 감염자 '+s.players.filter(q=>q.role==='hunter').length+'/1 · 5명 접속 시 자동 시작\n'+s.players.map(q=>q.name+' ['+(q.role==='hunter'?'감염자':'생존자')+']').join(' / '));return;}if(s.status==='ended'){roomWire.stop();party.style.display='none';if(net.kind==='story'){storyHideSubV35();storyCloseModalV35();storyCutV35=null;storyPendingV35=null;document.body.classList.remove('story-cinematic','story-active');$('storyFade').style.opacity='0';$('storyChapter').classList.remove('visible');}if(scare)return;if(net.entered&&s.me?.hit>netHit){netHit=s.me.hit;if(s.me.hitFrom){m.f=s.me.hitFrom.f;m.x=s.me.hitFrom.x;m.y=s.me.hitFrom.y;}startScare(s.me.hitFatal);return;}running=false;releaseLook();$('overlay').style.display='flex';const ending=s.story?.ending84&&STORY_ENDINGS_V35[s.story.ending84];$('title').textContent=ending?stText(ending.ko,ending.en):s.winner?(s.winner===net.role?'VICTORY':'DEFEAT'):'MATCH VOID';$('description').textContent=ending?stText(ending.lines.at(-1)[1],ending.lines.at(-1)[2]):s.reason;$('resume').style.display='none';netSay('경기 종료 · 새 방을 만들려면 방 나가기');return;}
party.style.display='none';if(!started||!(net.kind==='story'?mode==='story':['arena','hunter'].includes(mode))||!net.entered){if(!rendererReady49||!asset){netSay('3D 모델 로딩 중 · 자동 시작 예정');return;}net.entered=true;reset(net.kind==='story'?'story':net.role==='hunter'?'hunter':'arena');squad=[];running=true;netSay('');}
for(const [f,states] of (s.rackCratesV34||[]).entries())for(const [i,age,tx,ty] of states){let r=rings[f],b=r.cratesV34?.[i];if(!b||age<0)continue;let old=b.age,end=crateEndV34(b),impact=crateImpactV34(b);if(old<0){r.activeCratesV34.push(b);doorVersion++;}b.tx=tx;b.ty=ty;b.age=Math.max(old,Math.min(end,age));if(old<impact&&b.age>=impact&&p?.f===f&&dist(p.x,p.y,b.tx,b.ty,r.size)<9){noiseSfx(.19,.095,45,450);beep(78,29,.22,.075,0,"triangle");}}
if(net.kind==='story'&&s.story){const old=campaignV35?.episode,task=campaignV35?.task,records=campaignV35?.records?.length,ops=campaignV35?.operations?.length;campaignV35=storyNormalizeV35(s.story);if(old!==undefined&&old!==campaignV35.episode){reset('story',true);}else if(task!==campaignV35.task||records!==campaignV35.records.length||ops!==campaignV35.operations.length)storyResolveV35();if(s.story.readyEnding&&!storyModalV35&&!storyCutV35&&!storyPendingV35){storyModalV35={type:'ending',options:storyChoicesV35(campaignV35)};storyDrawModalV35();keys={};}}let self=s.me,previous=p.f,previousX91=p.x;elapsed=s.elapsed;netBlood82=s.blood82||[];receive60(s.team60);blackoutUntil=s.blackoutUntil||0;stage=s.stage;unlocked=new Set(s.locks);arenaDelivered=new Set(s.mats);access79=s.access79||null;syncAccess79(world59(),access79);arenaNotice='ONLINE · '+s.code; if(stage!==netLastStage){netLastStage=stage;mutateTimer=2.5;}
for(let f=0;f<4;f++){let ring=rings[f];s.doors[f].forEach(([open,broken,breach=0,dir=1,security=false],i)=>{let a=ring.rooms[i];a.breach97=breach;a.breachDir97=dir;a.security100=!!security;const e=s.ops78?.e;a.lock98=!!(e?.f===f&&e.kind==='lock'&&elapsed>=e.start&&elapsed<e.end&&e.locked?.includes(i)&&!broken);if(a.open!==open||a.broken!==broken){a.open=open;a.broken=broken;doorVersion++;}ring.grid[a.doorY][a.doorX]=a.kind==='hall'?(unlocked.size===4?0:3):a.sealed79?3:open?0:4;});s.spots[f].forEach(([x,y,kind,item,searched,open,openLevel,closing,itemSlot,drawerMask],i)=>{let t=ring.spots[i];if(!t){t={x,y,kind};ring.spots.push(t);}t.item=item;t.searched=searched;t.open=!!open;if(kind==='drawer'){t.openLevel=openLevel??(open?1:0);t.drawerMask=drawerMask??((1<<t.openLevel)-1);t.closing=!!closing;t.itemSlot=itemSlot||0;}});}
let hunter=s.players.find(q=>q.role==='hunter');if(!hunter&&net.kind==='story')m.f=-1;if(hunter){if(hunter.roar61>0&&!m.roar61&&hunter.f===p.f)toneSfx('roar');Object.assign(m,public59(hunter));m.evo100=hunter.evo100||0;m.f=hunter.f;m.x=hunter.x;m.y=hunter.y;m.heading=hunter.a;m.scan51=hunter.scan51||0;m.seq51=hunter.seq51||0;m.cue51=hunter.cue51;m.gait=hunter.gait;m.moving=hunter.moving;m.stun=s.cured?Infinity:hunter.stun;m.wind=hunter.attackPose||0;m.lift=hunter.lift;m.jumpZ=hunter.jumpZ||0;m.plazaAir93=!!hunter.plazaAir93;m.pitch94=hunter.pitch94||0;m.light94=!!hunter.light94;}
for(const q of s.players)if(q.role==='survivor'&&q.id!=='me'&&q.life<=0&&squad.some(b=>b.id===q.id&&b.life>0))markDead59(q,q.slot);const oldCrew=new Map(squad.map(q=>[q.id,q.pose]));squad=s.players.filter(q=>q.role==='survivor'&&q.id!=='me').map(q=>({...q,...bodyFrom99(q.body99),pose:oldCrew.get(q.id),heading:q.a,out:q.life<=0||q.hidden||!!q.cab,escaped:q.escaped}));
if(self.hit>netHit&&self.inj59){netHit=self.hit;hitLens82();damage=1;toneSfx('hit')}if(self.hit>netHit){netHit=self.hit;netScare=SCARE_DURATION;p.life=self.life;if(self.hitFrom){m.f=self.hitFrom.f;m.x=self.hitFrom.x;m.y=self.hitFrom.y;}startScare(self.hitFatal);}
if(self.life<=0&&p.life>0&&self.role==='survivor'){markDead59(self,self.slot);keys={};netQueue=[];pendingEV34=null;scare=medWake=null;$('scarefx').style.opacity=0;stop60()}const returned94=p.life<=0&&self.life>0;
 Object.assign(p,public59(self),bodyFrom99(self.body99));p.track99=self.track99||null;p.evo100=self.evo100||0;p.evoCd100=self.evoCd100||0;p.gridFloor100=self.gridFloor100||0;p.job81=self.job81||0;p.life=self.life;p.seat=self.seat||null;p.stam=self.stam;p.hazard98=self.hazard98||0;p.hazardInj98=self.hazardInj98||'';p.stun=self.stun||0;p.jumpZ=self.jumpZ||0;p.plazaAir93=!!self.plazaAir93;p.slideHop=self.slideHop||0;inv=self.inv;selected=Math.min(selected,Math.max(0,inv.length-1));if(!scare&&!medWake&&self.wake>0&&self.life>0)beginMedicalWake(self.slot,Math.min(WAKE_TIME,self.wake));if(!scare&&!medWake){if(self.life<=0){p.f=self.f;p.x=self.x;p.y=self.y;if(spectator94())spectatorEnter94();}else if(self.escaped){let q=watch61(squad);if(q){p.f=q.f;p.x=q.x;p.y=q.y;p.a=q.heading;}}else{p.f=self.f;p.x=self.x;p.y=self.y;if(returned94){p.a=self.a;pitch=0;spec94=null;keys={};crouchY=crewEye55;probeReady=false;}if(self.cab&&self.cab.phase!=='inside')p.a=self.a;}}if(previous!==p.f){if(plazaInside91(rings[previous],previousX91)&&plazaInside91(rings[p.f],p.x)&&!self.lift)crouchY-=(p.f-previous)*PLAZA_HEIGHT91;probeKey='';probeReady=false;probeFace=0;}liftRide=self.lift;hidden=self.hidden;if(self.cab?.phase==='inside'&&cabState?.phase!=='inside'){p.a=self.cab.face;pitch=0;}cabState=self.cab?{...self.cab,spot:rings[self.f].spots[self.cab.i]}:null;revealTimer=self.reveal||0;if(self.msg&&self.msg!==netMsg){netMsg=self.msg;say(self.notice);}if(self.ev&&self.ev!==netEv){netEv=self.ev;if(self.act56)gesture56(self.act56);toneSfx(self.event);}
netQueue=netQueue.filter(a=>a.seq>self.actionSeq);}
async function netPoll(){if(!net||netBusy||netState?.status==='ended'||performance.now()-netTick<(netState?.status==='waiting'?300:75))return;netTick=performance.now();netBusy=true;let gen=netGen;try{let k=running&&net.entered&&p?.life>0&&!p.respawn&&!scare&&!medWake&&!storyCutV35&&!storyModalV35&&!storyPendingV35&&!$('overlay').style.display.includes('flex')?keys:{};let data=await pollRoom({...net,...send60(k),keys:{grid100:!!k.Digit7&&!(mode!=='hunter'&&puzzleAt83(world59(),netState?.puzzles83,p)),work60:!!k.Digit5,ops78:!!k.Digit6,route84:!!k.KeyK,w:k.KeyW||k.ArrowUp,s:k.KeyS||k.ArrowDown,a:k.KeyA,d:k.KeyD,run:k.ShiftLeft||k.ShiftRight,crouch:k.KeyC,aid:!!k.KeyX,haul:!!k.KeyY,self:!!k.KeyB,light51:!!flash},a:started&&p?p.a:0,pitch,actions:netQueue.slice(0,12)});if(net&&gen===netGen)netApply(data);}catch(e){netSay('연결 오류: '+e.message);if(performance.now()-netLast>5000){keys={};say('서버 연결 확인 중');}}finally{netBusy=false;lobbyButtons();}}
setInterval(netPoll,75);
function onlineUpdate(dt){if(!running)return;if(p.life<=0){stepVisual(dt);if(spectator94())spectatorStep94(dt);return;}damage=Math.max(0,damage-dt*2);stepVisual(dt);if(net?.kind==='story'&&!medWake&&storyTickV35(dt))return;powerTick();if(scare){if(advanceScare(dt)){scare=null;pitch=0;$('scarefx').style.opacity=0;if(netState?.status==='ended')netApply(netState);else if(netState?.me?.wake>0&&netState.me.life>0)beginMedicalWake(netState.me.slot,Math.min(WAKE_TIME,netState.me.wake));}}else if(medWake){tickMedicalWake(dt);}else{if(keys.ArrowLeft)p.a-=dt*1.9;if(keys.ArrowRight)p.a+=dt*1.9;if(keys.KeyI)pitch=Math.min(1.35,pitch+dt*1.2);if(keys.KeyO)pitch=Math.max(mode==='hunter'?-1.35:-1.49,pitch-dt*1.2);if((keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)&&!cabState&&!liftRide&&p.life>0&&!(p.stun>0)&&Math.abs(p.jumpZ||0)<.08){footCD-=dt;if(footCD<=0){footCD=.38;toneSfx('step');}}}mutateTimer=Math.max(0,mutateTimer-dt);audioTick(dt);ambientTick(dt);}

for(const id of ['story','arena','hunter','free','lab','windowtest','lifttest'])$(id).addEventListener('click',e=>{if(net){e.stopImmediatePropagation();netSay('먼저 방에서 나가세요.');}},true);

function gridNotice100(q,kind,f){const name=(f+1)+'F · '+({restore:'전력 +45% 복구',low:'비상 전력 · 2번 승강기 정지',lock:'보안 봉쇄 16초',release:'보안 봉쇄 해제',detect:'보안 센서 · 감염체 감지',sabotage:'감염체 전력 교란'}[kind]||'');if(kind==='detect'&&mode==='hunter')return;if(mode==='hunter'&&kind==='restore'){const g=facilityGrid100?.floor[f];if(g)sound51(p,f,g.x,g.y,'door');return;}say(name);if(kind==='restore'||kind==='detect'||kind==='sabotage'||kind==='lock')toneSfx(kind==='restore'?'success':'alarm');if(kind==='restore'){const g=facilityGrid100?.floor[f];if(g)sound51(mode==='hunter'?p:m,f,g.x,g.y,'door')}}
function gridKey100(cmd){const s=gridState100();if(!s||p.life<=0||p.stun>0||hidden||cabState||liftRide||medWake||p.seat)return;if(net?.entered){netAction('grid:'+cmd);return}
 if(mode==='hunter'){if(cmd==='skill'){say(useEvo100(s,world59(),p,stage,elapsed,gridNotice100));return}const n=Number(cmd.slice(3));say(chooseEvo100(p,stage,n)?'진화 확정 · '+EVO_NAMES100[n]:'S2부터 한 분기만 선택 가능');return}
 say(gridAct100(s,world59(),p,elapsed,cmd,gridNotice100))
}
function localFacility100(dt){
 if(net?.entered||!facilityGrid100)return;
 const w=world59(),h=mode==='hunter'?p:m,team=mode==='hunter'?squad:[p,...squad],enabled=enabledOps78();
 const noWork=keys.KeyK||keys.Digit6||keys.Digit5||keys.KeyX||keys.KeyY||keys.KeyB||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown;
 const eligible=b=>b&&!b.carry&&!b.help59&&b!==helper60&&b!==opsHelper78&&readyOps78(b)&&facilityGrid100.floor[b.f].p<35&&dist(b.x,b.y,facilityGrid100.floor[b.f].x,facilityGrid100.floor[b.f].y,rings[b.f].size)<24;
 const old=gridHelper100;gridHelper100=enabled?(eligible(old)?old:squad.find(eligible)||null):null;if(old!==gridHelper100)for(const b of [old,gridHelper100])if(b){b.goal=null;b.repath=0}
 if(enabled&&mode!=='hunter')autoEvo100(facilityGrid100,w,h,stage,elapsed,gridNotice100,msg=>say(msg));
 if(facilityTick100(facilityGrid100,w,team,h,elapsed,dt,eventOps78(),q=>q===p?!!keys.Digit7&&!noWork&&!(isArena()&&puzzleAt83(w,puzzles83,p)):q===gridHelper100&&q.goal?.type==='grid100'&&q.moving<.2,gridNotice100,enabled,q=>q===p&&(cabState||liftRide||hidden||medWake||scare||p.seat))){doorVersion++;h.nav80=null;for(const b of squad)b.repath=0}
}
function gridHud100(){
 const el=$('grid100'),s=gridState100();el.hidden=!s||p.life<=0;if(el.hidden)return;
 const w=world59(),f=mode==='hunter'?p.f:(control100(w,p)?p.gridFloor100|0:p.f),g=s.floor[f],near=mode==='hunter'?nearGrid100(s,w,p):gridTarget100(s,w,p)>=0;
 if(!g){el.hidden=true;return}let label=(f+1)+'F 전력 '+Math.floor(g.p)+'%'+(g.sec>elapsed?' · 봉쇄 '+Math.ceil(g.sec-elapsed)+'초':g.fault>elapsed?' · 교란 '+Math.ceil(g.fault-elapsed)+'초':powerLow100(s,f)?' · 비상':'');
 if(mode==='hunter'){label+=' · '+(p.evo100?EVO_NAMES100[p.evo100]+' / J '+(p.evoCd100>elapsed?Math.ceil(p.evoCd100-elapsed)+'초':p.evo100===3&&!near?'단말 접근':'준비'):stage>=1?'7 추적 · 8 돌격 · 9 교란':'S2 진화 선택')}
 else{const work=net?.entered?g.work:Math.floor(g.work*100);label+=near?' · 7 복구'+(work?' '+work+'%':'')+' / 8 '+(g.sec>elapsed?'해제':'봉쇄')+(control100(w,p)?' / 9 층':''):' · 단말 '+Math.round(dist(p.x,p.y,g.x,g.y,rings[p.f].size))+'m '+trackDirection99(g);if(s.alarm?.until>elapsed)label+=' · '+(s.alarm.f+1)+'F 감지'}
 hudText95(el,label);el.style.color=powerLow100(s,f)?'#ff9b77':'#85dcd1'
}
