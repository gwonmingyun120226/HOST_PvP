'use strict';
// Run from the repository or copy this file next to a complete .host-v34 directory.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=__dirname;
const game=path.join(root,'.host-v34');
const build=path.join(root,'tools','build-v35.cjs');
if(fs.existsSync(build)){
 const run=spawnSync(process.execPath,[build,'--if-needed'],{cwd:root,stdio:'inherit'});
 if(run.status!==0)process.exit(1);
}
if(!fs.existsSync(path.join(game,'public','manifest.json')))throw Error('Build the game first with npm install and npm run build.');
delete process.env.HOST_ASSET_ORIGIN;
let interfaces={};
try{interfaces=os.networkInterfaces()}catch{console.warn('Network adapters unavailable, local only.')}
const addresses=Object.values(interfaces).flat().filter(n=>n.family==='IPv4'&&!n.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address);
const requested=process.argv[2];
if(requested&&requested!=='127.0.0.1'&&!addresses.includes(requested))throw Error('Choose one of: 127.0.0.1, '+addresses.join(', '));
const ip=requested||(addresses.length===1?addresses[0]:'127.0.0.1');
if(!requested&&addresses.length>1)console.log('Multiple adapters. Select one with node host-lan.cjs <IP>:',addresses);
const {server}=require('./.host-v34/server.js');
server.listen(Number(process.env.PORT||8080),ip,()=>{
 console.log('HOST PvP  http://'+ip+':'+server.address().port);
 console.log(ip==='127.0.0.1'?'Local only':'Share this address on your private LAN. Ctrl+C to stop.');
});