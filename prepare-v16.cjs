'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const file=path.join(__dirname,'HOST_PvP.html'),fd=fs.openSync(file,'r'),head=Buffer.alloc(16384);let n=fs.readSync(fd,head,0,head.length,0);fs.closeSync(fd);
const text=head.subarray(0,n).toString('utf8');
function run(name,args=[]){let r=cp.spawnSync(process.execPath,[...args,path.join(__dirname,name)],{cwd:__dirname,stdio:'inherit'});if(r.status!==0)throw Error(name+' failed: '+r.status+' '+(r.signal||''));}
if(!text.includes('INFECTED REMASTER · V16')){
 if(!text.includes('CINEMATIC HIGH BAY · V15'))run('apply-v15.cjs',['--max-old-space-size=384']);
 run('remaster-v16.cjs',['--max-old-space-size=384']);
}else console.log('HOST V16 prebuilt assets ready');
