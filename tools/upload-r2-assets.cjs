'use strict';
// Requires the AWS CLI and R2-scoped credentials already configured locally.
// Does not make a bucket public or change billing. Never accepts secrets on argv.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const dir=path.resolve(process.argv[2]||'.host-r2-export'),bucket=process.env.HOST_R2_BUCKET,endpoint=process.env.HOST_R2_ENDPOINT;
if(!bucket||!endpoint||!/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com\/?$/.test(endpoint)||!/^[-a-z0-9]{3,63}$/.test(bucket))throw Error('Set HOST_R2_BUCKET and HOST_R2_ENDPOINT first');
const {objects}=JSON.parse(fs.readFileSync(path.join(dir,'upload-manifest.json'),'utf8'));
for(const o of objects){
 if(!/^assets\/[-\w]+\.[a-f0-9]{20}\.(bin|glb)$/.test(o.key))throw Error('Unexpected object key');
 const file=path.join(dir,o.key),body=fs.readFileSync(file);
 if(body.length!==o.bytes||crypto.createHash('sha256').update(body).digest('hex')!==o.storedSha256)throw Error('Object changed '+o.key);
 const args=['s3','cp',file,'s3://'+bucket+'/'+o.key,'--endpoint-url',endpoint,'--content-type',o.contentType,'--cache-control',o.cacheControl,'--only-show-errors'];
 if(o.contentEncoding)args.push('--content-encoding',o.contentEncoding);
 const result=cp.spawnSync('aws',args,{stdio:'inherit'});if(result.status!==0)throw Error('Upload failed '+o.key);
}
console.log('Uploaded '+objects.length+' immutable game assets. Verify public URLs before enabling HOST_ASSET_ORIGIN.');
