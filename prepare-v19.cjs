'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const file=path.join(__dirname,'HOST_PvP.html');
const head=()=>{let fd=fs.openSync(file,'r'),buf=Buffer.alloc(16384),n=fs.readSync(fd,buf,0,buf.length,0);fs.closeSync(fd);return buf.subarray(0,n).toString('utf8');};
function run(name){let r=cp.spawnSync(process.execPath,['--max-old-space-size=384',path.join(__dirname,name)],{cwd:__dirname,stdio:'inherit'});if(r.status!==0)throw Error(name+' failed: '+r.status+' '+(r.signal||''));}
if(!head().includes('SCULPTED HOST · V19')){
 if(!head().includes('CREATURE ART · V18'))run('prepare-v18.cjs');
 run('sculpt-v19.cjs');
}else console.log('HOST V19 prebuilt assets ready');

if(!fs.existsSync(path.join(__dirname,'sculpt','stage-5.png'))||!fs.existsSync(path.join(__dirname,'sculpt','index.html')))run('studio-v19.cjs');
