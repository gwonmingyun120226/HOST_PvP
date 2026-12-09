(function installV25(){
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm'),crypto=require('node:crypto');
const hp=path.join(__dirname,'HOST_PvP.html'),sp=path.join(__dirname,'server.js');
let html=fs.readFileSync(hp,'utf8'),server=fs.readFileSync(sp,'utf8');
if(html.includes('MATERIAL LAB · V25'))return;
if(!html.includes('ORAL ANATOMY · V24'))throw Error('V24 required');
function H(a,b){if(html.split(a).length!==2)throw Error('V25 anchor '+a.slice(0,120));html=html.replace(a,()=>b);}
const a=html.indexOf('>',html.indexOf('<script id="model-data"'))+1,b=html.indexOf('</script>',a),src=zlib.gunzipSync(Buffer.from(html.slice(a,b),'base64')),n=src.readUInt32LE(0),meta=JSON.parse(src.toString('utf8',4,4+n)),start=4+n,geo=src.subarray(start),digest=crypto.createHash('sha256').update(geo).digest('hex');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
function crc(buf){let c=0xffffffff;for(let x of buf){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(name,data){let tag=Buffer.from(name),h=Buffer.alloc(8),tail=Buffer.alloc(4);h.writeUInt32BE(data.length);tag.copy(h,4);tail.writeUInt32BE(crc(Buffer.concat([tag,data])));return Buffer.concat([h,data,tail]);}
// Four independently generated seamless material tiles. Packed RGB = tint / roughness / relief.
// 2048 x 2048 per quadrant, with 16 pixel periodic gutters for bilinear and mip filtering.
function atlas(){
 const W=4096,S=2048,P=16,U=S-2*P,stride=W*3+1,raw=Buffer.alloc(stride*W),stats=[];
 let seed=0x6b21fc81;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;}
 function field(N){let v=Float32Array.from({length:N*N},rand),ix=new Int32Array(S),fx=new Float32Array(S);
 for(let x=0;x<S;x++){let u=((x-P)%U+U)%U/U*N;ix[x]=Math.floor(u);fx[x]=smooth(u-ix[x]);}
 return {row(y){let a=ix[y]*N,b=((ix[y]+1)%N)*N,t=fx[y],r=new Float32Array(S);for(let x=0;x<S;x++){let i=ix[x],j=(i+1)%N; r[x]=mix(mix(v[a+i],v[a+j],fx[x]),mix(v[b+i],v[b+j],fx[x]),t);}return r;}};}
 for(let k=0;k<4;k++){
  let fields=[5,19,61,181,487].map(field),lo=[255,255,255],hi=[0,0,0],sum=[0,0,0];
  for(let y=0;y<S;y++){
   let [A,B,C,D,E]=fields.map(f=>f.row(y)),yy=((y-P)%U+U)%U/U,sy=Math.sin(yy*TAU*17);
   let row=(y+(k>>1)*S)*stride+1+(k%2)*S*3;
   for(let x=0;x<S;x++){
    let xx=((x-P)%U+U)%U/U,a=A[x],b=B[x],c=C[x],d=D[x],e=E[x],tone,rough,height;
    if(k===0){ // Skin: mottling, fine pores and subtle creases, not repetitive scales.
     let pore=Math.pow(clamp((e-.73)/.27),2),crease=Math.pow(clamp((.105-Math.abs(c-.5))/.105),2)*clamp((b-.30)*2),patch=smooth(clamp((a-.23)/.62));
     tone=.66+.17*patch+.075*(b-.5)-.11*pore-.055*crease;rough=.49+.19*a+.085*(d-.5)-.12*pore;height=.53+.11*(c-.5)+.075*(d-.5)-.24*pore-.10*crease;
    }else if(k===1){ // Keratin carapace: directional lamellae, dull recesses and worn ridges.
     let lam=.5+.5*Math.sin(TAU*(yy*26+xx*3)+b*3.7+c*.65),ridge=Math.pow(lam,3),pits=Math.pow(clamp((e-.70)/.30),2);
     tone=.38+.26*ridge+.17*a-.10*pits;rough=.64-.24*ridge+.10*b+.06*pits;height=.35+.31*ridge+.09*(d-.5)-.12*pits;
    }else if(k===2){ // Organic membrane: irregular fiber bundles, differing moisture in recessed areas.
     let ridge=.5+.5*Math.sin(TAU*(yy*12+xx*2)+a*4.6+b*1.2),fib=Math.pow(ridge,2.4),moist=clamp((c-.30)*1.65);
     tone=.45+.17*a+.18*fib-.07*moist;rough=.38+.20*b-.13*moist+.055*fib;height=.43+.20*fib+.09*(d-.5);
    }else{ // Mineral / enamel: finely layered ivory, slight wear, low amplitude relief.
     let stria=.5+.5*Math.sin(TAU*(xx*43+yy*2)+b*2.8),grain=Math.pow(stria,2);
     tone=.75+.13*a+.04*grain-.065*c;rough=.34+.23*b+.06*d;height=.50+.052*grain+.037*(d-.5);
    }
    let v=[tone,rough,height];for(let j=0;j<3;j++){let q=Math.round(clamp(v[j])*255);raw[row+x*3+j]=q;lo[j]=Math.min(lo[j],q);hi[j]=Math.max(hi[j],q);sum[j]+=q;}
   }
  }
  if(hi.some((v,j)=>v-lo[j]<12))throw Error('Material contrast '+k);stats.push({tile:k,resolution:S,range:lo.map((v,j)=>[v,hi[j]]),mean:sum.map(v=>Math.round(v/(S*S)))});
 }
 for(let y=0;y<W;y++){let o=y*stride;raw[o]=1;for(let x=stride-1;x>3;x--)raw[o+x]=(raw[o+x]-raw[o+x-3])&255;}
 let h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(W,4);h[8]=8;h[9]=2;
 let png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw,{level:4})),chunk('IEND',Buffer.alloc(0))]);
 if(png.readUInt32BE(16)!==4096||png.readUInt32BE(20)!==4096)throw Error('Atlas dimensions');return {png,stats};
}
const atlasData=atlas(),atlasIndex=meta.images.length;meta.images.push('data:image/png;base64,'+atlasData.png.toString('base64'));
const palette={bio_skin:[[.29,.255,.212],.55],bio_shell:[[.062,.077,.069],.48],bio_fiber:[[.14,.09,.068],.43],bio_bone:[[.55,.49,.37],.46],bio_eye:[[.34,.29,.125],.23],bio_dark:[[.019,.014,.015],.55]};
let changed=0,oldTex=new Set();
for(let m of meta.mats){if(palette[m.name]){let [col,rough]=palette[m.name];if(m.name==='bio_dark'&&m.col[0]>.025)col=[.034,.021,.022];if(m.name==='bio_fiber')col=m.col[0]<.11?[.11,.073,.055]:col;if(m.tex>=0)oldTex.add(m.tex);Object.assign(m,{col:[...col,1],rough,metal:0,tex:atlasIndex,normal:-1,etex:-1,emit:[0,0,0],strength:0});changed++;}else if(m.name==='bio_cloth'){m.rough=Math.max(.78,m.rough);m.metal=0;}}
if(changed<6)throw Error('Missing creature materials');
// Discard old unreferenced packed detail images without shifting any image IDs.
let tinyHeader=Buffer.alloc(13);tinyHeader.writeUInt32BE(1);tinyHeader.writeUInt32BE(1,4);tinyHeader[8]=8;tinyHeader[9]=2;let tiny=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',tinyHeader),chunk('IDAT',zlib.deflateSync(Buffer.from([0,128,128,128]))),chunk('IEND',Buffer.alloc(0))]);for(let id of oldTex)if(id>=0&&!meta.mats.some(m=>[m.tex,m.normal,m.etex].includes(id)))meta.images[id]='data:image/png;base64,'+tiny.toString('base64');
meta.materialV25={atlasIndex,resolution:4096,tileResolution:2048,channels:'R tint / G roughness / B height',tiles:['skin','keratin','membrane','enamel'],fabric:'existing CC0 technical fabric albedo normal ORM',geometrySHA256:digest};
const h=Buffer.from(JSON.stringify(meta)),prefix=Buffer.alloc(4);prefix.writeUInt32LE(h.length);const out=Buffer.concat([prefix,h,geo]);if(crypto.createHash('sha256').update(out.subarray(4+h.length)).digest('hex')!==digest)throw Error('Geometry changed');
html=html.slice(0,a)+zlib.gzipSync(out,{level:3}).toString('base64')+html.slice(b);
H('ORAL ANATOMY · V24','MATERIAL LAB · V25');
H('if(hasBase==1&&!(bioKind>0&&bioKind<6))','if(hasBase==1&&bioKind==0)');
H('if(hasNorm==1&&bioKind!=5)','if(hasNorm==1&&bioKind==0)');
H('void main(){if(pickPass>0)','vec3 organicTile(vec2 uv,float tile){vec2 offset=vec2(mod(tile,2.),floor(tile*.5))*.5;vec2 q=offset+vec2(16./4096.)+fract(uv)*(2016./4096.);return textureGrad(baseTex,q,dFdx(uv)*(2016./4096.),dFdy(uv)*(2016./4096.)).rgb;}void main(){if(pickPass>0)');
let A=html.indexOf('float detailRough=0.;if(bioKind>0&&bioKind<6)'),B=html.indexOf('if(exterior==1)',A);if(A<0||B<A)throw Error('V24 material block missing');
const materialBlock=`float detailRough=0.;float microAO=1.;
if(bioKind>0&&bioKind<8){
 vec3 bp=bioPos,dp=cross(dFdx(bp),dFdy(bp));vec3 blend=abs(dp)/max(length(dp),1e-9);blend=pow(blend,vec3(4.));blend/=max(dot(blend,vec3(1.)),.0001);
 float low=noise3(bp*8.),mid=noise3(bp*29.),fine=noise3(bp*95.);float hh=0.;
 if(bioKind==5){
  vec2 u0=bp.yz*28.,u1=bp.xz*28.,u2=bp.xy*28.;
  if(hasBase==1){vec3 tex=texture(baseTex,u0).rgb*blend.x+texture(baseTex,u1).rgb*blend.y+texture(baseTex,u2).rgb*blend.z;float l=dot(tex,vec3(.2126,.7152,.0722));b.rgb*=mix(.72,1.24,l);}
  if(hasNorm==1)n=normalize(fabricNormal(n,u0)*blend.x+fabricNormal(n,u1)*blend.y+fabricNormal(n,u2)*blend.z);
  if(hasEmit==1){vec3 orm=texture(emTex,u0).rgb*blend.x+texture(emTex,u1).rgb*blend.y+texture(emTex,u2).rgb*blend.z;detailRough=(orm.g-.65)*.24;microAO=mix(.84,1.,orm.r);}
  float dirt=smoothstep(.48,.79,noise3(bp*vec3(12.,8.,12.)))*(.36+.64*(1.-smoothstep(.25,1.25,bp.y)));
  float abrasion=smoothstep(.60,.85,mid)*smoothstep(.35,.70,low);
  b.rgb=mix(b.rgb,b.rgb*vec3(.48,.44,.34),dirt*.60);b.rgb=mix(b.rgb,b.rgb*1.32,abrasion*.38);
  float seam=(1.-smoothstep(.0015,.0045,abs(abs(bp.x)-(.19+.014*max(0.,creatureMotion.x-1.)))))*smoothstep(.15,.6,bp.y);
  float stitch=step(.38,sin(bp.y*410.));b.rgb=mix(b.rgb,vec3(.17,.18,.13),seam*stitch*.35);
  float folds=sin(bp.y*53.+noise3(bp*15.)*4.);hh=folds*.00023+(mid-.5)*.0003;detailRough+=dirt*.08;
 }else{
  float tile=bioKind==1?0.:bioKind==2?1.:(bioKind==3||bioKind==7)?2.:3.;
  float freq=bioKind==1?3.2:bioKind==2?2.7:bioKind==3?3.6:5.2;
  vec3 tex=vec3(.65,.5,.5);
  if(hasBase==1){tex=organicTile(bp.yz*freq,tile)*blend.x+organicTile(bp.xz*freq,tile)*blend.y+organicTile(bp.xy*freq,tile)*blend.z;}
  float tint=mix(.78,1.19,tex.r);b.rgb*=tint;detailRough=(tex.g-.5)*.42;
  if(bioKind==1){
   float st=max(0.,creatureMotion.x-1.),cy=1.697+.025*st,cz=.188+.03825*st,dy=bp.y-cy,ax=abs(bp.x-.00625*st),front=smoothstep(-.105,-.015,bp.z-cz),face=(1.-smoothstep(.125,.16,ax))*smoothstep(-.29,-.21,bp.z-cz)*smoothstep(-.09,-.04,dy);
   vec2 eye=vec2((ax-.045)/.028,(dy-.061)/.027);float socket=exp(-dot(eye,eye))*front*face;
   float pigment=smoothstep(.38,.77,low);b.rgb=mix(b.rgb*vec3(.83,.94,.92),b.rgb*vec3(1.10,.89,.77),pigment);
   float edge=.10-.022*st/4.-.023*smoothstep(.025,.10,ax)+.008*sin(bp.x*52.+bp.z*47.);float crown=smoothstep(edge-.012,edge+.012,dy)*(1.-smoothstep(-.03,.01,bp.z-cz))*smoothstep(.025,.07,ax);
   float temple=smoothstep(.063,.087,ax)*smoothstep(.005,.042,dy)*(1.-smoothstep(.115,.15,dy))*(1.-smoothstep(-.014,.006,bp.z-cz));
   float growth=max(crown,temple)*face;b.rgb=mix(b.rgb,vec3(.055,.073,.063)*(.84+.16*mid),growth*.88);detailRough-=growth*.06;
   b.rgb*=1.-.32*socket;float crease=1.-smoothstep(.018,.065,abs(noise3(bp*vec3(18.,9.,21.))-.5));b.rgb*=1.-crease*.065;hh=(tex.b-.5)*.00060+(mid-.5)*.00013;microAO=1.-.13*socket;
  }else if(bioKind==2){
   b.rgb*=mix(.70,1.28,mid);float wear=smoothstep(.59,.86,low)*smoothstep(.5,.8,tex.b);b.rgb=mix(b.rgb,b.rgb*vec3(1.47,1.29,1.12),wear*.58);detailRough-=wear*.085;hh=(tex.b-.5)*.0015;microAO=mix(.78,1.,smoothstep(.22,.64,tex.b));
  }else if(bioKind==3){
   float wet=smoothstep(.48,.78,mid);b.rgb*=mix(.83,1.14,low);detailRough-=wet*.12;hh=(tex.b-.5)*.00095;microAO=mix(.83,1.,tex.b);
  }else if(bioKind==4){
   b.rgb*=mix(vec3(.87,.82,.68),vec3(1.06,1.04,.98),low);detailRough*=.65;hh=(tex.b-.5)*.00020;
  }else if(bioKind==6){
   detailRough=-.055;hh=0.;b.rgb*=mix(.85,1.10,mid);
  }else{detailRough-=.06;hh=(tex.b-.5)*.00032;b.rgb*=mix(.55,.95,mid);}
 }
 vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);
 if(abs(det)>1e-8){vec3 bump=(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8);float mag=length(bump);n=normalize(n-bump*min(1.,.38/max(mag,.0001)));}
 b.rgb*=microAO;
}
`;
html=html.slice(0,A)+materialBlock+html.slice(B);
H('if(bioKind>0&&bioKind<6)rr=clamp(rough+detailRough+(noise3(bioPos*38.)-.5)*.24,.15,.95);','if(bioKind>0&&bioKind<8)rr=clamp(rough+detailRough,.13,.96);');
H('vec3 F=fres(vec3(.045),max(0.,dot(v,h)));vec3 sp=D*G*F/max(.02,4.*ndv*ndl);float wrapL=max(0.,(dot(n,l)+.24)/1.24);col+=lightColor*att*(b.rgb*wrapL*.39+sp*ndl*.87);if(bioKind==1||bioKind==3)col+=b.rgb*vec3(.9,.42,.24)*pow(max(0.,dot(-n,l)),2.)*att*.13;',
'float fdie=bioKind==5?.028:bioKind==6?.04:bioKind==4?.035:.041;vec3 F=fres(vec3(fdie),max(0.,dot(v,h)));vec3 sp=min(D*G*F/max(.02,4.*ndv*ndl),vec3(4.));float wrap=bioKind==1?.18:bioKind==3?.12:.035;float wrapL=max(0.,(dot(n,l)+wrap)/(1.+wrap));col+=lightColor*att*(b.rgb*wrapL*.43+sp*ndl*.83);if(bioKind==1||bioKind==3)col+=b.rgb*vec3(.8,.36,.22)*pow(max(0.,dot(-n,l)),2.)*att*.075;if(bioKind==5)col+=lightColor*b.rgb*pow(1.-ndv,3.)*ndl*att*.10;');
H('if(reflectOn==1&&(metal>.02||bioKind==1||bioKind==3))','if(reflectOn==1&&(metal>.02||(bioKind>0&&bioKind!=5&&bioKind!=7)))');
H('if(bioKind==1||bioKind==3)col+=env*(.22+metal*.35)*fres(vec3(.045),ndv);','if(bioKind>0)col+=env*(bioKind==6?.40:bioKind==3?.27:bioKind==2?.17:.12)*fres(vec3(.04),ndv);');
H('if(infected==1)col=col*vec3(.91,.84,.80)+vec3(.012,.007,.004);','if(infected==1&&bioKind==0)col=col*vec3(.91,.84,.80)+vec3(.012,.007,.004);');
H('if(bioKind>0&&bioKind<6){float rim=pow(1.-ndv,2.);col+=b.rgb*(.12+.10*rim);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.15,.065,.037)*thin;}}',
'if(bioKind>0&&bioKind<8){float rim=pow(1.-ndv,2.);col+=b.rgb*(.068+.055*rim);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.092,.043,.024)*thin;}}');
// Dynamically created secondary mouth shares the same material maps as the main model.
H('asset.mats[skin].rough=.43;asset.mats[inside].rough=.58;asset.mats[rim].rough=.36;asset.mats[tooth].rough=.43;',
'asset.mats[skin].rough=.48;asset.mats[inside].rough=.55;asset.mats[rim].rough=.43;asset.mats[tooth].rough=.46;for(let id of [skin,inside,rim,tooth])asset.mats[id].tex=asset.materialV25.atlasIndex;');
H('gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);textures[k]=t;',
'gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let af=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");if(af&&k===meta.materialV25.atlasIndex)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.generateMipmap(gl.TEXTURE_2D);textures[k]=t;');
if(!server.includes("version:24,build:'24.0'"))throw Error('V24 health missing');
server=server.replace("version:24,build:'24.0'","version:25,build:'25.0'").replace('oral:24','oral:24,material:25,materialAtlas:4096');
for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(!m[0].startsWith('<script id="model-data"'))new vm.Script(m[1]);new vm.Script(server);
fs.writeFileSync(hp,html);fs.writeFileSync(sp,server);
console.log('HOST V25 material stage: 4096x4096 packed atlas, four 2048 tiles; '+Math.round(atlasData.png.length/1024)+' KiB PNG; '+changed+' organic material slots; '+JSON.stringify(atlasData.stats)+'; geometry unchanged SHA256 '+digest+'; JS syntax OK');
})();
