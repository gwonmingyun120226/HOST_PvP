const s=require('../src-v34/server.js'), assert=require('node:assert/strict'),r=s.create('pvp'),crew=Array.from({length:4},(_,i)=>s.join(r,'survivor','p'+i)),h=s.join(r,'hunter','enemy');
const a=crew[0],b=crew.find(q=>q!==a&&!(q.job81&1));
Object.assign(h,{f:0,x:14.7,y:6.5,a:0});
Object.assign(a,{f:0,x:15.5,y:6.5,immune:0});
Object.assign(b,{f:0,x:16,y:6.5});
function hit(){h.cd=a.immune=0;s.act(r,h,'e',0,null)}
function advance(n,keys){b.keys=keys;while(n--)s.tick(r,.05)}
hit();assert(a.inj59);hit();assert(a.down59>0);
advance(23,{haul:true});assert(b.haul59&&a.carried59);advance(1,{});assert(!a.carried59);
advance(85,{aid:true});assert(!a.down59);assert.equal(a.life,1);
advance(55,{aid:true});assert.equal(a.life,2);
Object.assign(a,{x:15.5,y:6.5});hit();hit();assert(a.down59>0);
advance(410,{});assert.equal(a.life,0);
console.log('V59 online rescue, carry, treatment and bleedout passed');
