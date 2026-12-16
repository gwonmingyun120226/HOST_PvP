const assert=require('node:assert/strict');
const {wound59,medical59,public59,speed59}=require('../src-v34/assets/movement.js');
function setup(stage){
 const w={rings:[{size:80,lifts:[]}],delta:(a,b)=>a-b,dist:(a,b,c,d)=>Math.hypot(a-c,b-d),clearLine:()=>true,move:(q,x,y)=>{q.x+=x;q.y+=y}};
 const hero={f:0,x:10,y:6,life:stage===4?2:1,a:0};
 const hunter={f:0,x:9.2,y:6.1},mate={f:0,x:10.1,y:6,life:2};
 wound59(hero,hunter,stage,w);
 assert.equal(hero.front61,-1);assert(hero.grip61&&hunter.hold61);
 assert.equal(speed59(hero),0);assert.equal(speed59(hunter),0);
 assert(!JSON.stringify(public59(hero)).includes('captor'));
 function step(k={},help={},n=1){
  while(n--)medical59([hero,mate],w,.025,q=>q===hero?k:help,()=>{},()=>{});
 }
 return {step,hero,hunter,mate};
}
for(let st=0;st<5;st++){
 let {hero,hunter,step}=setup(st);
 step({a:true},{},14);assert.equal(hero.resist61,1);
 for(let j=0;j<5;j++)step({a:j%2===1,d:j%2===0},{},6);
 assert(!hero.down59&&!hunter.hold61&&hunter.stun>0&&hero.life===1);
 let b=setup(st);b.step({},{aid:true},28);assert(!b.hero.grip61&&!b.hero.down59&&b.hero.immune>0);
 let c=setup(st);c.mate.x=20;c.step({},{aid:true},102);assert(!c.hero.grip61&&c.hero.down59&&c.hunter.roar61);
}
console.log('V61 five stages, alternating inputs, rescues and timeouts passed');
