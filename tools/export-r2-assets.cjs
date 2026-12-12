'use strict';
// Export only the game's fingerprinted public binaries, never repository sources or secrets.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const {isOffloadAsset}=require('../engine/static-http.cjs');
const root=path.resolve(__dirname,'..');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function exportAssets(pub,out){
 const routes=JSON.parse(fs.readFileSync(path.join(pub,'manifest.json'),'utf8')).routes;
 const objects=[];
 for(const [url,info] of Object.entries(routes)){
  if(!isOffloadAsset(url,info))continue;
  const key=url.slice(1),encoded=!!info.gzip;
  const body=fs.readFileSync(path.join(pub,encoded?info.gzip:info.file));
  const decoded=encoded?zlib.gunzipSync(body):body;
  const sha256=hash(decoded);if(!url.includes(sha256.slice(0,20)))throw Error('Fingerprint mismatch '+url);
  if(info.gzipOnly&&decoded.length!==info.identityBytes)throw Error('Identity length mismatch '+url);
  const object=path.join(out,key);fs.mkdirSync(path.dirname(object),{recursive:true});fs.writeFileSync(object,body);
  objects.push({key,bytes:body.length,identityBytes:decoded.length,sha256,storedSha256:hash(body),contentType:info.type,contentEncoding:encoded?'gzip':null,cacheControl:'public, max-age=31536000, immutable'});
 }
 if(!objects.length)throw Error('No binary assets found');
 fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,'upload-manifest.json'),JSON.stringify({objects},null,2));
 return objects;
}
if(require.main===module){
 const out=path.resolve(process.argv[2]||path.join(root,'.host-r2-export'));
 const objects=exportAssets(path.join(root,'.host-v34','public'),out);
 console.log(JSON.stringify({out,objects:objects.length,bytes:objects.reduce((n,o)=>n+o.bytes,0)},null,2));
}
module.exports={exportAssets};
