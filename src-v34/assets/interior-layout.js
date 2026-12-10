'use strict';
// Shared deterministic room planner. Grid reservations and rendered furniture use the same plan.
function layoutInteriorV34(rings,themes,specs){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],allowed=t=>t===0||t===3||t===4;
 const central={server:['serverrack'],comms:['serverrack'],control:['serverrack'],power:['generator','transformer'],cooling:['pump','transformer'],lab:['bench','cryotube'],specimen:['cryotube','tankSmall'],surgery:['optable'],containment:['cell','cryotube','tankSmall'],cafeteria:['table'],observe:[],lobby:[]};
 const partners={chair:['desk','console'],chair_dine:['table'],table_low:['sofa'],ivstand:['optable','gurney']};
 function flood(r){const n=r.size,g=r.grid,q=[6*n+Math.floor(r.lifts[0])],seen=new Set(q);for(let j=0;j<q.length;j++){let x=q[j]%n,y=Math.floor(q[j]/n);for(const [dx,dy] of dirs){let X=x+dx,Y=y+dy;if(!r.complex)X=(X+n)%n;if(X<0||X>=n||Y<0||Y>=13||!allowed(g[Y][X]))continue;let k=Y*n+X;if(!seen.has(k)){seen.add(k);q.push(k);}}}return seen;}
 function access(r,s,seen){const x=Math.floor(s.x),y=Math.floor(s.y);return dirs.some(([dx,dy])=>seen.has((y+dy)*r.size+x+dx));}
 for(const r of rings){
  const g=r.grid,n=r.size;r.interiorV30=[];
  // Replace old ad-hoc room decor with a single planned layout; keep freight staging and fixed medical/vault fixtures.
  if(r.decor)r.decor=r.decor.filter(o=>{
   const a=r.rooms.find(a=>o.x>=a.x0&&o.x<a.x1&&o.y>=a.y0&&o.y<a.y1+1);
   if(!a||['medbay','hall'].includes(a.kind)||r.spots.some(s=>Math.floor(s.x)===Math.floor(o.x)&&Math.floor(s.y)===Math.floor(o.y)))return true;
   if(g[Math.floor(o.y)]?.[Math.floor(o.x)]===2)g[Math.floor(o.y)][Math.floor(o.x)]=0;
   return false;
  });
  for(const a of r.rooms)if(a.kind==='lobby')g[a.y0===1?2:10][a.x0+4]=2;
  let original=flood(r),protectedSpots=r.spots.filter(s=>access(r,s,original));
  for(const [ri,a] of r.rooms.entries()){
   if(a.kind==='medbay'||a.kind==='hall')continue;
   const up=a.y0===1,sg=up?1:-1,baseRot=up?0:Math.PI,spots=r.spots.filter(s=>s.r===a),theme=themes[a.kind]||['filing','crate'],limit=Math.min(7,Math.max(4,Math.floor((a.x1-a.x0)*.65))),placed=[];
   const isRoom=(x,y)=>x>=a.x0&&x<a.x1&&y>=a.y0&&y<=a.y1&&y!==a.doorY;
   const reserved=(x,y)=>spots.some(s=>Math.floor(s.x)===x&&(Math.floor(s.y)===y||Math.floor(s.y)+sg===y))||
    (Math.abs(x+.5-a.doorX-.5)<1.05&&Math.abs(y+.5-a.doorY-.5)<1.65)||
    (a.kind==='lobby'&&Math.abs(x+.5-(a.x0+4.5))<1.45&&Math.abs(y+.5-(6.5+(up?-3.9:3.9)))<.9);
   const free=(x,y)=>isRoom(x,y)&&g[y]?.[x]===0&&!reserved(x,y);
   const wall=(x,y,dx,dy)=>r.complex?g[y-dy]?.[x-dx]===1:!isRoom(x-dx,y-dy)||g[y-dy]?.[x-dx]===1;
   const canPlace=c=>c.cells.every(([x,y])=>free(x,y));
   function commit(kind,c,m){
    if(!canPlace(c))return false;
    for(const [x,y] of c.cells)g[y][x]=2;
    const next=flood(r),removed=new Set(c.cells.map(([x,y])=>y*n+x));
    if([...original].some(k=>!removed.has(k)&&!next.has(k))||protectedSpots.some(s=>!access(r,s,next))){for(const [x,y] of c.cells)g[y][x]=0;return false;}
    const co=Math.cos(c.rot),si=Math.sin(c.rot);
    const o={kind,x:c.cx-(m.cx*co+m.cz*si)*m.sc,z:c.cy-6.5-(-m.cx*si+m.cz*co)*m.sc,rot:c.rot,sc:m.sc,y:-m.cy*m.sc,cells:c.cells,room:ri,placement:c.placement,anchor:c.anchor??null,wallDir:c.wallDir??null,centerX:c.cx,centerY:c.cy};
    r.interiorV30.push(o);placed.push(o);original=next;return true;
   }
   // Main furniture first; dependent chairs, side tables, and stands follow their actual partner.
   const order=theme.filter(k=>!partners[k]).concat(theme.filter(k=>partners[k]),theme.filter(k=>!partners[k]&&!['cryotube','tankSmall','generator','optable','reception','table'].includes(k)));
   for(const kind of order){
    if(placed.length>=limit)break;const m=specs[kind];if(!m)continue;const candidates=[];
    const pair=partners[kind],anchors=pair?placed.filter(o=>pair.includes(o.kind)):[];
    if(pair){
     for(const o of anchors){
      if(placed.some(q=>q.anchor===o&&q.kind===kind))continue;
      const [dx,dy]=[Math.round(Math.sin(o.rot)),Math.round(Math.cos(o.rot))];
      const ox=Math.floor(o.centerX),oy=Math.floor(o.centerY);
      for(const [vx,vy] of [[dx,dy],[-dy,dx],[dy,-dx],[-dx,-dy]]){
       const x=ox+vx,y=oy+vy,rot=kind==='chair'||kind==='chair_dine'?Math.atan2(-vx,-vy):o.rot;
       if(!free(x,y))continue;
       candidates.push({cells:[[x,y]],cx:x+.5,cy:y+.5,rot,placement:'group',anchor:o,score:(vx===dx&&vy===dy?0:6)});
      }
     }
    }else{
     for(let y=a.y0;y<=a.y1;y++)for(let x=a.x0;x<a.x1;x++){
      // Flush to a real wall with front face directed into the room. Long furniture spans its wall.
      for(const [dx,dy] of [[0,sg],[1,0],[-1,0],[0,-sg]]){
       const cells=Array.from({length:m.cells},(_,j)=>[x+(dy?j:0),y+(dx?j:0)]);
       if(!cells.every(([X,Y])=>free(X,Y)&&wall(X,Y,dx,dy)))continue;
       // Service doors, back passages, and interactive furniture must keep approach space.
       if(!cells.some(([X,Y])=>g[Y+dy]?.[X+dx]===0&&!reserved(X+dx,Y+dy)))continue;
       let cx=x+(dy?m.cells/2:.5),cy=y+(dx?m.cells/2:.5),offset=.5-m.d/2-.065;
       cx-=dx*offset;cy-=dy*offset;
       const rot=Math.atan2(dx,dy),same=placed.filter(o=>o.kind===kind&&o.placement==='wall'&&Math.abs(o.rot-rot)<.01);
       const adjacent=same.length?Math.min(...same.map(o=>Math.hypot(cx-o.centerX,cy-o.centerY))):0;
       const sideBias=ri%2? a.x1-cx:cx-a.x0;
       candidates.push({cells,cx,cy,rot,placement:'wall',wallDir:[dx,dy],score:(dy===sg?0:dx?9:17)+sideBias*.25+adjacent*.45});
      }
      // Only purpose-built machinery and dining tables may occupy a central aisle island.
      if(!(central[a.kind]||[]).includes(kind))continue;
      const cells=Array.from({length:m.cells},(_,j)=>[x+j,y]);
      if(!cells.every(([X,Y])=>free(X,Y)))continue;
      if(cells.some(([X,Y])=>wall(X,Y,0,sg)||wall(X,Y,0,-sg)||wall(X,Y,1,0)||wall(X,Y,-1,0)))continue;
      if(!cells.every(([X,Y])=>g[Y+sg]?.[X]===0&&g[Y-sg]?.[X]===0))continue;
      const cx=x+m.cells/2,cy=y+.5,near=placed.filter(o=>o.kind===kind&&o.placement==='island');
      candidates.push({cells,cx,cy,rot:baseRot,placement:'island',score:(a.kind==='cafeteria'? -5:4)+Math.abs(cx-(a.x0+a.x1)/2)*.55+(near.length?Math.min(...near.map(o=>Math.hypot(cx-o.centerX,cy-o.centerY)))*.22:0)});
     }
    }
    candidates.sort((a,b)=>a.score-b.score||a.cy-b.cy||a.cx-b.cx);
    for(const c of candidates)if(commit(kind,c,m))break;
   }
  }
 }
}
if(typeof module==='object'&&module.exports)module.exports={layoutInteriorV34};
