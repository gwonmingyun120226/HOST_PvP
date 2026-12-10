'use strict';
// Layout cells remain reserved for the AI and placement solver. Player collision is physical.
function buildFurnitureCollisionV34(rings,specs){
 for(const r of rings){
  const bins=new Map(),managed=new Set(),key=(x,y)=>y*r.size+((x%r.size+r.size)%r.size);
  function add(x,y,rot,w,d,cells,kind,spot=null){
   const o={x,y,rot,w,d,kind,spot,c:Math.cos(rot),s:Math.sin(rot)};
   for(const [a,b] of cells)if(r.grid[b]?.[a]===2)managed.add(key(a,b));
   const rx=Math.abs(o.c)*w/2+Math.abs(o.s)*d/2+.29,ry=Math.abs(o.s)*w/2+Math.abs(o.c)*d/2+.29;
   for(let Y=Math.max(0,Math.floor(y-ry));Y<=Math.min(12,Math.floor(y+ry));Y++)for(let X=Math.floor(x-rx);X<=Math.floor(x+rx);X++){const k=key(X,Y);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}
  }
  for(const o of r.interiorV30||[]){const m=specs[o.kind];if(!m)continue;add(o.centerX,o.centerY,o.rot,Math.max(.06,m.w-.012),Math.max(.06,m.d-.012),o.cells,o.kind);}
  for(const s of r.spots||[]){if(s.kind!=='cabinet'&&s.kind!=='drawer')continue;const x=Math.floor(s.x),y=Math.floor(s.y);if(r.grid[y]?.[x]!==2)continue;
   const up=s.r?.y0===1,rot=up?0:Math.PI,kind=s.r?.kind||'office',work=['office','lab','specimen','workshop','cooling','power'].includes(kind),cargo=['cargo','storage','logistics','dock'].includes(kind);
   const w=s.kind==='cabinet'?.50:work?.94:cargo?.80:kind==='cafeteria'?.70:.70,d=s.kind==='cabinet'?.307:cargo?.59:work?.58:.45;
   add(s.x,s.y,rot,w,d,[[x,y]],s.kind,s);
  }
  // Fixed lobby table and chairs use the same dimensions as buildScene().
  for(const a of r.rooms)if(a.kind==='lobby'){const up=a.y0===1,x=a.x0+4.5,y=6.5+(up?-3.9:3.9);add(x,y,0,1.32,.45,[[a.x0+4,up?2:10]],'table');for(const j of [-1,1])add(x+j*.9,y,j>0?-Math.PI/2:Math.PI/2,.228,.252,[],'chair_dine');}
  // Keep fixed beds, lift structures, and warehouse racks on their existing colliders.
  r.furnitureCollisionV34={bins,managed};
 }
}
function furnitureWallV34(r,x,y,t){
 const q=r.furnitureCollisionV34;if(!q)return t===2;
 const gx=((Math.floor(x)%r.size)+r.size)%r.size,gy=Math.floor(y),key=gy*r.size+gx;
 if(t===2&&!q.managed.has(key))return true;
 for(const b of q.bins.get(key)||[]){const dx=((x-b.x+r.size/2)%r.size+r.size)%r.size-r.size/2,dy=y-b.y,lx=dx*b.c-dy*b.s,lz=dx*b.s+dy*b.c;
  if(Math.abs(lx)<=b.w/2&&Math.abs(lz)<=b.d/2)return true;
  if(b.spot?.kind==='drawer'&&b.spot.openLevel>0&&Math.abs(lx)<=b.w/2-.02&&lz>b.d/2&&lz<b.d/2+.26)return true;
 }
 return false;
}
if(typeof module==='object'&&module.exports)module.exports={buildFurnitureCollisionV34,furnitureWallV34};
