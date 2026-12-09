'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const file=path.join(__dirname,'HOST_PvP.html');
const head=()=>{let fd=fs.openSync(file,'r'),buf=Buffer.alloc(16384),n=fs.readSync(fd,buf,0,buf.length,0);fs.closeSync(fd);return buf.subarray(0,n).toString('utf8');};
function run(name){let r=cp.spawnSync(process.execPath,['--max-old-space-size=384',path.join(__dirname,name)],{cwd:__dirname,stdio:'inherit'});if(r.status!==0)throw Error(name+' failed: '+r.status+' '+(r.signal||''));}
if(!head().includes('ASYMMETRIC SUIT · V23')){
 if(!head().includes('CONTAINMENT SUIT · V22'))run('prepare-v22.cjs');
 run('sleeve-v23.cjs');
 run('studio-v23.cjs');
}else console.log('HOST V23 prebuilt assets ready');
