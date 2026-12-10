module.exports=function world(){
const cfg=[{n:'A',size:144,color:'#65c1e8',kinds:['lobby','medbay','office','control','cafeteria','storage','locker','office','observe','storage','comms','locker']},{n:'B',size:168,color:'#d9ba75',kinds:['lab','surgery','server','cold','hall','decon','lab','specimen','storage','office','lab','server']},{n:'C',size:144,color:'#e17675',kinds:['power','workshop','cooling','containment','storage','shelter','power','workshop','cargo','locker','cooling','storage']},{n:'D',size:204,color:'#76d5a3',kinds:['logistics','cargo','workshop','storage','comms','office','observe','shelter','dock','storage','cargo','locker']}];
const safeKinds=new Set(['medbay','shelter','decon','control']),tools=['key','crowbar','pistol','hammer'],mats=['capsule','cure','stab'];let rings=[],stage=0;
const wrap=(x,n)=>((x%n)+n)%n,delta=(a,b,n)=>wrap(a-b+n/2,n)-n/2,dist=(x,y,a,b,n)=>Math.hypot(delta(x,a,n),y-b);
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
function layoutV30(rings){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],allowed=t=>t===0||t===3||t===4;
 function flood(r){let n=r.size,g=r.grid,x=Math.floor(r.lifts[0]),q=[6*n+x],seen=new Set(q);for(let i=0;i<q.length;i++){let c=q[i],xx=c%n,yy=Math.floor(c/n);for(let [dx,dy] of dirs){let a=xx+dx,b=yy+dy;if(!r.complex)a=(a+n)%n;if(a<0||a>=n||b<0||b>=13||!allowed(g[b][a]))continue;let k=b*n+a;if(!seen.has(k)){seen.add(k);q.push(k);}}}return seen;}
 function access(r,s,seen){let x=Math.floor(s.x),y=Math.floor(s.y);return dirs.some(([dx,dy])=>seen.has((y+dy)*r.size+x+dx));}
 for(let r of rings){let g=r.grid,n=r.size;for(let a of r.rooms)if(a.kind==='lobby')g[a.y0===1?2:10][a.x0+4]=2;r.interiorV30=[];let original=flood(r),protectedSpots=r.spots.filter(s=>access(r,s,original));
 for(let [i,a] of r.rooms.entries()){
  if(a.kind==='medbay'||a.kind==='hall')continue;
  let up=a.y0===1,rot=up?0:Math.PI,theme=INTERIOR_THEMES_V30[a.kind]||['filing','crate'],spots=r.spots.filter(s=>s.r===a),old=(r.decor||[]).filter(o=>o.x>=a.x0&&o.x<a.x1&&o.y>=a.y0&&o.y<a.y1+1),back=up?1:11,inner=up?2:10,limit=r.complex?3:3;
  let placed=0,used=new Set(old.map(o=>o.kind));
  let order=theme.filter(k=>!used.has(k)).concat(theme.filter(k=>used.has(k)));
  // Group equipment along the rear and side walls; reserve the door-side aisle and existing interactive storage.
  for(let kind of order){if(placed>=limit)break;let m=INTERIOR_SPECS_V30[kind],candidates=[];
   for(let y of (r.complex?[back,inner]:[back]))for(let x=a.x0+(r.complex?1:0);x+m.cells<=a.x1-(r.complex?1:0);x++){
    let cells=Array.from({length:m.cells},(_,j)=>x+j),cx=x+m.cells/2;
    if(cells.some(c=>g[y][c]!==0)||Math.abs(cx-a.doorX-.5)<(r.complex?1.3:.8))continue;
    if(spots.some(s=>Math.abs(s.y-(y+.5))<.8&&Math.abs(s.x-cx)<m.cells/2+.52))continue;
    if(old.some(o=>Math.abs(o.y-(y+.5))<.8&&Math.abs(o.x-cx)<m.cells/2+.55))continue;
    let preference=(placed%2===0?cx-a.x0:a.x1-cx);if(i%2)preference=a.x1-a.x0-preference;
    candidates.push({x,y,cells,cx,score:(y===back?0:20)+preference});
   }
   candidates.sort((a,b)=>a.score-b.score||a.x-b.x);
   for(let c of candidates){for(let x of c.cells)g[c.y][x]=2;let next=flood(r),removed=new Set(c.cells.map(x=>c.y*n+x));
    // Never disconnect a pre-existing reachable tile, including door approaches, alternate exits or lifts.
    if([...original].some(k=>!removed.has(k)&&!next.has(k)&&g[Math.floor(k/n)][k%n]!==2)||protectedSpots.some(s=>!access(r,s,next))){for(let x of c.cells)g[c.y][x]=0;continue;}
    let z=c.y+.5-6.5,sign=up?1:-1;r.interiorV30.push({kind,x:c.cx-sign*m.cx*m.sc,z:z-sign*m.cz*m.sc,rot,sc:m.sc,y:-m.cy*m.sc,cells:c.cells.map(x=>[x,c.y]),room:i});
    original=next;placed++;used.add(kind);break;
   }
  }
 }
 }
}
function layoutCratesV34(rings){
 for(let [f,r] of rings.entries()){
  r.cratesV34=[];
  if(f!==3)continue;
  const m=INTERIOR_SPECS_V30.crate;
  if(!m)throw Error('Missing crate model');
  const n=r.size,g=r.grid,dirs=[[1,0],[-1,0],[0,1],[0,-1]],reserved=new Set();
  const sc=m.sc*Math.min(1,.56/m.w,.56/m.d,.43/m.h),w=m.w*sc/m.sc,d=m.d*sc/m.sc,h=m.h*sc/m.sc;
  function flood(extra){const root=6*n+Math.floor(r.lifts[0]),q=[root],seen=new Set(q);for(let i=0;i<q.length;i++){let k=q[i],x=k%n,y=Math.floor(k/n);for(let [dx,dy] of dirs){let X=x+dx,Y=y+dy,id=Y*n+X;if(X<0||X>=n||Y<0||Y>=13||seen.has(id)||reserved.has(id)||extra.has(id)||![0,3,4].includes(g[Y]?.[X]))continue;seen.add(id);q.push(id);}}return seen;}
  function access(s,seen){let x=Math.floor(s.x),y=Math.floor(s.y);return dirs.some(([dx,dy])=>seen.has((y+dy)*n+x+dx));}
  function safe(ids,before){let blocked=new Set(ids),after=flood(blocked);return ids.every(id=>before.has(id))&&[...before].every(id=>blocked.has(id)||after.has(id))&&r.spots.every(s=>!access(s,before)||access(s,after));}
  for(let [ri,a] of r.rooms.entries()){
   if(!['storage','cargo','logistics'].includes(a.kind))continue;
   let before=flood(new Set()),candidates=[];
   const inside=(x,y)=>x>a.x0&&x<a.x1-1&&y>=a.y0&&y<=a.y1&&g[y]?.[x]===0&&!reserved.has(y*n+x)&&Math.abs(x-a.doorX)>=2;
   const clear=(x,y)=>!r.spots.some(s=>s.r===a&&Math.hypot(s.x-x-.5,s.y-y-.5)<.9);
   const supports=r.interiorV30.filter(o=>o.room===ri&&['crate','cratestack'].includes(o.kind));
   for(let o of supports){let spec=INTERIOR_SPECS_V30[o.kind];if(spec.h>1.25||spec.w<w*.9||spec.d<d*.9)continue;let sx=o.cells.reduce((sum,c)=>sum+c[0]+.5,0)/o.cells.length,sy=o.cells[0][1]+.5;for(let [dx,dy] of dirs){let tx=sx+dx,ty=sy+dy,x=Math.floor(tx),y=Math.floor(ty);if(!inside(x,y)||!clear(x,y)||Math.abs(tx-x-.5)>.01)continue;candidates.push({sx,sy,tx,ty,raised:spec.h+.015,rot:o.rot,ids:[y*n+x],base:false});}}
   // Fallback: create a dedicated two-crate stack and adjacent landing tile, rather than requiring a pre-existing crate in the narrow storage layout.
   for(let y=a.y0;y<=a.y1;y++)for(let x=a.x0+1;x<a.x1-1;x++){if(!inside(x,y)||!clear(x,y))continue;for(let [dx,dy] of dirs){let X=x+dx,Y=y+dy;if(!inside(X,Y)||!clear(X,Y))continue;candidates.push({sx:x+.5,sy:y+.5,tx:X+.5,ty:Y+.5,raised:h+.015,rot:a.y0===1?0:Math.PI,ids:[y*n+x,Y*n+X],base:true});}}
   const c=candidates.find(c=>safe(c.ids,before));if(!c)continue;
   const {ids,...pos}=c,allIds=new Set(ids),landings=[{tx:c.tx,ty:c.ty}];
   for(let alt of candidates){if(alt.sx!==c.sx||alt.sy!==c.sy||alt.base!==c.base||landings.some(q=>q.tx===alt.tx&&q.ty===alt.ty))continue;let combined=[...new Set([...allIds,...alt.ids])];if(!safe(combined,before))continue;landings.push({tx:alt.tx,ty:alt.ty});for(let id of alt.ids)allIds.add(id);}
   r.cratesV34.push({i:r.cratesV34.length,...pos,landings,w,d,h,sc,cx:m.cx,cy:m.cy,cz:m.cz,age:-1});
   for(let id of allIds)reserved.add(id);
   if(c.base)g[Math.floor(c.sy)][Math.floor(c.sx)]=2;
  }
 }
}
function crateEndV34(b){return .18+Math.sqrt(2*b.raised/9.81);}
function cratePoseV34(b){let age=Math.max(0,b.age),u=Math.min(1,age/.18),t=Math.max(0,age-.18);return {x:b.sx+(b.tx-b.sx)*u,y:b.sy+(b.ty-b.sy)*u,bottom:Math.max(0,b.raised-4.905*t*t)};}
function crateWallV34(r,x,y){return (r.cratesV34||[]).some(b=>{if(b.age<0)return false;let q=cratePoseV34(b);const hit=(X,Y)=>{const dx=((x-X+r.size/2)%r.size+r.size)%r.size-r.size/2;return Math.abs(dx)<=b.w/2&&Math.abs(y-Y)<=b.d/2;};return hit(b.tx,b.ty)||(q.bottom<1.7&&hit(q.x,q.y));});}
function crateOccupiedV34(b,players,f,pos=b){const minX=Math.min(b.sx,pos.tx)-b.w/2-.24,maxX=Math.max(b.sx,pos.tx)+b.w/2+.24,minY=Math.min(b.sy,pos.ty)-b.d/2-.24,maxY=Math.max(b.sy,pos.ty)+b.d/2+.24;return players.some(q=>q&&q.f===f&&!(q.life<=0)&&!q.escaped&&!q.out&&!q.hidden&&q.x>minX&&q.x<maxX&&q.y>minY&&q.y<maxY);}
function startCrateV34(r,b,players,f){if(!b||b.age>=0)return false;let pos=(b.landings||[b]).find(q=>!crateOccupiedV34(b,players,f,q)&&!(r.cratesV34||[]).some(other=>other!==b&&other.age>=0&&Math.abs(other.tx-q.tx)<(other.w+b.w)/2&&Math.abs(other.ty-q.ty)<(other.d+b.d)/2));if(!pos)return false;b.tx=pos.tx;b.ty=pos.ty;b.age=0;return true;}
function tickCratesV34(rings,dt,onLand){for(let [f,r] of rings.entries())for(let b of r.cratesV34||[]){let end=crateEndV34(b);if(b.age<0||b.age>=end)continue;b.age=Math.min(end,b.age+dt);if(b.age>=end&&onLand)onLand(f,b);}}
function build(){rings=cfg.map((c,f)=>{if(f===1||f===3)return expandWarehouse(enhanceDeck(irregularDeck(c,f),f),f);const grid=Array.from({length:13},()=>Array(c.size).fill(1)),rooms=[],spots=[];for(let y=5;y<=7;y++)grid[y].fill(0);for(let i=0;i<12;i++){let x=6+i*(Math.floor((c.size-12)/36)*3),w=8,upper=(f===0?i%2!==0:i%2===0),y0=upper?1:8,y1=upper?4:11;const kind=c.kinds[i],r={kind,x0:x,x1:x+w,y0,y1,doorX:x+4,doorY:upper?4:8,f,safe:safeKinds.has(kind)};rooms.push(r);for(let yy=y0;yy<=y1;yy++)for(let xx=x;xx<x+w;xx++)grid[yy][xx]=0;for(let xx=x;xx<x+w;xx++)grid[r.doorY][xx]=1;grid[r.doorY][r.doorX]=kind==='hall'?3:0;grid[y0===1?2:10][x+1]=2;grid[y0===1?2:10][x+6]=2;spots.push({x:x+1.5,y:upper?2.5:10.5,r,item:null,kind:'cabinet',searched:false});spots.push({x:x+6.5,y:upper?2.5:10.5,r,item:null,kind:'drawer',searched:false});}for(let i=0;i<12;i++){let old=rooms[i],upper=old.y0!==1,x=old.x0,w=8,y0=upper?1:8,y1=upper?4:11;let kind=(f===0?['observe','office','locker','storage','office','cafeteria']:f===1?['lab','office','specimen','server','storage','lab']:f===2?['storage','workshop','cooling','power','locker','workshop']:['storage','logistics','cargo','office','comms','storage'])[i%6];let r={kind,x0:x,x1:x+w,y0,y1,doorX:x+4,doorY:upper?4:8,f,safe:false};rooms.push(r);for(let yy=y0;yy<=y1;yy++)for(let xx=x;xx<x+w;xx++)grid[yy][xx]=0;for(let xx=x;xx<x+w;xx++)grid[r.doorY][xx]=1;grid[r.doorY][r.doorX]=0;grid[upper?2:10][x+1]=2;grid[upper?2:10][x+6]=2;spots.push({x:x+1.5,y:upper?2.5:10.5,r,item:null,kind:'cabinet',searched:false},{x:x+6.5,y:upper?2.5:10.5,r,item:null,kind:'drawer',searched:false});}for(let a of rooms.filter(a=>a.kind==='office')){let x=a.x0+5.4,y=a.y0===1?1.75:11.25;spots.push({x,y,r:a,item:null,kind:'drawer',searched:false,openLevel:0,anims:[0,0,0],itemSlot:0,maxDrawers:3});grid[Math.floor(y)][Math.floor(x)]=2;}for(let a of rooms){a.open=a.kind==='hall'?false:(f===0&&a.x0===6);a.broken=false;grid[a.doorY][a.doorX]=a.kind==='hall'?3:a.open?0:4;}return complexDeck({...c,grid,rooms,spots,lifts:[2.5,c.size/2+.5]},f);});let place=(id,f,k,slot=1)=>{let r=rings[f].rooms[k];rings[f].spots.find(s=>s.r===r&&s.kind===(slot?'drawer':'cabinet')).item=id;};place('key',0,2);place('crowbar',2,1);place('pistol',0,3);place('hammer',3,2);place('capsule',1,4);place('cure',1,6);place('stab',3,1);place('crossbow',0,5);place('tranq',2,4);for(let a of rings[0].rooms.filter(a=>a.kind==='medbay'))for(let x=a.x0+2;x<=a.x0+5;x++){rings[0].grid[1][x]=2;rings[0].grid[2][x]=2;}relocateV32(rings);layoutV30(rings);layoutCratesV34(rings);for(let r of rings)for(let a of r.rooms){if(a.kind==='lobby')r.grid[a.y0===1?2:10][a.x0+4]=2;} }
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
function liftEdgeV33(r,x,y,dx,dy){for(let t of [.25,.5,.75,1])for(let ox of [-.19,.19])for(let oy of [-.19,.19])if(liftWallV33(r,x+t*dx+ox,y+t*dy+oy))return false;return true;}
function solid(f,x,y,monster=false){let r=rings[f];if(y<0||y>=13||liftWallV33(r,x,y)||crateWallV34(r,x,y))return true;let gx=Math.floor(wrap(x,r.size)),gy=Math.floor(y),t=r.grid[gy][gx];if(!r.complex&&(t===1||t===4)){let a=r.rooms.find(a=>a.doorY===gy&&gx>=a.x0&&gx<a.x1);if(a){let inside=a.y0===1?y<4.80:y>8.20;if(inside&&wrap(x,r.size)>a.x0+.15&&wrap(x,r.size)<a.x1-.15)t=0;}}if(t!==0&&!(monster&&t===4&&stage>=1))return true;if(monster&&stage<4&&r.rooms.some(a=>(a.safe||a.kind==='hall')&&x>=a.x0&&x<a.x1&&y>=a.y0&&y<a.y1+1))return true;return false;}
function move(o,dx,dy,monster=false){if(Math.max(Math.abs(dx),Math.abs(dy))>.035){let steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.035);for(let j=0;j<steps;j++)move(o,dx/steps,dy/steps,monster);return;}let n=rings[o.f].size,rad=.19;const ok=(x,y)=>!solid(o.f,x-rad,y-rad,monster)&&!solid(o.f,x+rad,y-rad,monster)&&!solid(o.f,x-rad,y+rad,monster)&&!solid(o.f,x+rad,y+rad,monster);let x=wrap(o.x+dx,n);if(ok(x,o.y))o.x=x;if(ok(o.x,o.y+dy))o.y+=dy;}
function roomAt(o){return rings[o.f].rooms.find(r=>o.x>=r.x0&&o.x<r.x1&&o.y>=r.y0&&o.y<r.y1+1);}
function nearestLift(o){const r=rings[o.f];return r.lifts.map(x=>({x,d:dist(o.x,o.y,x,6.5,r.size)})).sort((a,b)=>a.d-b.d)[0];}
function clearLine(f,x,y,xx,yy){let n=rings[f].size,dx=delta(xx,x,n),dy=yy-y,l=Math.hypot(dx,dy);for(let t=.04;t<l-.04;t+=.04)if(liftWallV33(rings[f],wrap(x+dx*t/l,n),y+dy*t/l))return false;for(let t=.2;t<l-.12;t+=.2)if(solid(f,wrap(x+dx*t/l,n),y+dy*t/l))return false;return true;}
build();return {rings,tools,mats,wrap,delta,dist,solid,move,roomAt,nearestLift,clearLine,setStage:s=>stage=s};};
