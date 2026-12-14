const TAU=Math.PI*2
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert')
const build=fs.readFileSync('tools/build-v35.cjs','utf8')
eval(build.slice(build.indexOf('function validateCreaturePresentationV383'),build.indexOf('function packageSource'))+";validateCreaturePresentationV383('src-v34');validateCreatureAudioV385('src-v34')")
const m={wind:0,stun:0},a={heading:0,move:0,attack:0},asset={hostHeight42:{1:1.86,2:1.9}},wrap=x=>x,delta=(x,y)=>x-y,crateWallV34=(r,x,y,h)=>h<.20
const src=fs.readFileSync('src-v34/assets/client-3.js','utf8')
eval(src.slice(src.indexOf('const zero47='),src.indexOf('function smoothPose('))+`
for(let st=1;st<=5;st++){
 let peaks=Array(8).fill(0)
 for(let j=0;j<240;j++){
  m.wind=j>=42&&j<63?1:0;m.stun=j>=86&&j<137?1:0;a.attack=m.wind;a.heading+=j<60?.06:0;a.move=j>12?1:0
  let o={motion:[st,j*.2,a.move,j/60],pose:[0,0,0,0],rot:0,x:1,z:0,y:0,sc:[1,1,1]}
  life47(a,o,1/60,j/60);feet47(o,{size:99,cratesV34:[{}]},1/60,j/60)
  let data=o.life47.concat(o.react47);assert(data.every(Number.isFinite));peaks=data.map((d,i)=>Math.max(peaks[i],d))
  if(j===2&&st>1)assert(o.previous47.motion[0]===st-1)
  if(j>100)assert(!o.previous47)
  if(j>20)assert(Math.abs(o.feet47[0]-.20)<.006)
 }
 assert(peaks.slice(0,7).every(n=>n>.25));if(st>1)assert(peaks[7]>.9)
}
`)
console.log('V47 state tests OK')
