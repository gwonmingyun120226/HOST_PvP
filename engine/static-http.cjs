'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {pipeline}=require('node:stream');

function acceptsGzip(header=''){
  const entries=String(header).split(',').map(item=>{
    const [name,...params]=item.trim().split(';');
    const q=params.find(p=>/^\s*q\s*=/i.test(p));
    return [name.toLowerCase(),q?Number(q.split('=')[1]):1];
  });
  const value=entries.find(([n])=>n==='gzip')||entries.find(([n])=>n==='*');
  return !!value&&value[1]>0;
}
function assetOrigin(value){
  if(!value)return null;
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('HOST_ASSET_ORIGIN must be an HTTPS origin without a path');
  return u.origin;
}
function isOffloadAsset(url,info){return !!info.immutable&&/^\/assets\/[-\w]+\.[a-f0-9]{20}\.(?:bin|glb)$/.test(url);}
function createStaticHandler(root,options={}){
  const origin=assetOrigin(options.assetOrigin??process.env.HOST_ASSET_ORIGIN);
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
  const routes=new Map(Object.entries(manifest.routes).map(([url,info])=>{
    const file=path.resolve(root,info.file);
    if(!file.startsWith(path.resolve(root)+path.sep))throw Error('Invalid static asset path');
    const gzip=info.gzip?path.resolve(root,info.gzip):null;
    if(gzip&&!gzip.startsWith(path.resolve(root)+path.sep))throw Error('Invalid gzip path');
    if(info.gzipOnly&&(!gzip||!Number.isSafeInteger(info.identityBytes)||info.identityBytes<=0))throw Error('Invalid compressed-only asset');
    return [url,{...info,file,gzip,size:info.gzipOnly?info.identityBytes:fs.statSync(file).size,gzipSize:gzip?fs.statSync(gzip).size:0}];
  }));
  return function serve(req,res,pathname){
    if(req.method!=='GET'&&req.method!=='HEAD')return false;
    const item=routes.get(pathname);
    if(!item)return false;
    if(origin&&isOffloadAsset(pathname,item)){
      res.writeHead(307,{'Location':origin+pathname,'Cache-Control':'no-store','Content-Length':0});
      res.end();return true;
    }
    const gz=!!item.gzip&&acceptsGzip(req.headers['accept-encoding']);
    const headers={'Content-Type':item.type,'Content-Length':gz?item.gzipSize:item.size,
      'Cache-Control':item.immutable?'public, max-age=31536000, immutable':'no-store',
      'X-Content-Type-Options':'nosniff'};
    if(item.gzip)headers.Vary='Accept-Encoding';
    if(gz)headers['Content-Encoding']='gzip';
    res.writeHead(200,headers);
    if(req.method==='HEAD'){res.end();return true;}
    const stream=fs.createReadStream(gz||item.gzipOnly?item.gzip:item.file);
    if(item.gzipOnly&&!gz){
      pipeline(stream,zlib.createGunzip(),res,err=>{if(err&&!res.destroyed)res.destroy(err);});
    }else{
      stream.on('error',err=>res.destroy(err));
      res.on('close',()=>stream.destroy());
      stream.pipe(res);
    }
    return true;
  };
}
module.exports={createStaticHandler,acceptsGzip,assetOrigin,isOffloadAsset};
