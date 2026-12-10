const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='WebGL2가 비활성화되어 있습니다. Chrome 또는 Edge의 그래픽 가속을 활성화하세요.';throw Error('WebGL2를 지원하는 브라우저가 필요합니다.');}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;layout(location=1) in vec3 norm;layout(location=2) in vec2 uv;
uniform mat4 VP;uniform vec3 origin,scale;uniform float ry,rad,rxV34;uniform vec3 pivotV34;uniform int meshMode;uniform vec4 creatureMotion,bodyPose;uniform vec3 jawUpper,jawLower,mouthTarget;uniform mat4 rigBonesV26[24];uniform int rigActiveV26;
out vec3 wp,wn;out vec2 tc;out vec3 local;out vec3 bioPos;
vec3 bendX(vec3 v,vec3 pivot,float a){vec3 d=v-pivot;float c=cos(a),s=sin(a);return pivot+vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);}
mat4 mixRigV26(mat4 a,mat4 b,float t){return a*(1.-t)+b*t;}
void skinV26(vec3 p,vec3 n,float g,float w,float st,out vec3 P,out vec3 N){
 mat4 A=rigBonesV26[1];
 if(g>.5&&g<1.5){
  int j=p.x<0.?15:19;float kneeW=1.-smoothstep(.46,.63,p.y),ankleW=1.-smoothstep(.085,.19,p.y),toeW=(1.-smoothstep(.055,.12,p.y))*smoothstep(.045,.14,p.z);
  A=mixRigV26(rigBonesV26[j],rigBonesV26[j+1],kneeW);A=mixRigV26(A,rigBonesV26[j+2],ankleW);A=mixRigV26(A,rigBonesV26[j+3],toeW);
  A=mixRigV26(rigBonesV26[1],A,max(w,1.-smoothstep(.76,.99,p.y)));
 }else if(g>1.5&&g<2.5){
  int j=p.x<0.?7:11;float side=p.x<0.?-1.:1.,stretch=side<0.?1.12-.08*st/4.:1.16-.12*st/4.,shoulder=1.48+st*.0125,el=shoulder+(1.12-(side>0.?st*.035:st*.012)-shoulder)*stretch,wr=el-.32*stretch;
  float elbowW=1.-smoothstep(el-.065,el+.085,p.y),wristW=1.-smoothstep(wr-.045,wr+.055,p.y);
  A=mixRigV26(rigBonesV26[j],rigBonesV26[j+1],smoothstep(.10,.25,abs(p.x)));A=mixRigV26(A,rigBonesV26[j+2],elbowW);A=mixRigV26(A,rigBonesV26[j+3],wristW);
  A=mixRigV26(rigBonesV26[4],A,w);
 }else if(g>3.5&&g<4.5){A=mixRigV26(rigBonesV26[6],rigBonesV26[23],w);}
 else{
  A=mixRigV26(rigBonesV26[1],rigBonesV26[2],smoothstep(.92,1.10,p.y));A=mixRigV26(A,rigBonesV26[3],smoothstep(1.09,1.29,p.y));A=mixRigV26(A,rigBonesV26[4],smoothstep(1.27,1.45,p.y));A=mixRigV26(A,rigBonesV26[5],smoothstep(1.48,1.61,p.y));A=mixRigV26(A,rigBonesV26[6],smoothstep(1.59,1.72,p.y));
 }
 P=(A*vec4(p,1.)).xyz;N=normalize(mat3(A)*n);
}
void main(){float c=cos(ry),s=sin(ry);vec3 animated=pos;vec3 animN=norm;bioPos=pos;if(creatureMotion.x>0.){float st=creatureMotion.x-1.;float duck=clamp(bodyPose.x,0.,1.);float attack=clamp(bodyPose.y,0.,1.);float movement=clamp(creatureMotion.z,0.,1.45);float side=pos.x<0.?-1.:1.;float phase=creatureMotion.y+(side<0.?3.14159265:0.);float group=uv.x,weight=clamp(uv.y,0.,1.);float stride=sin(phase);float swing=smoothstep(0.,1.,max(0.,cos(phase)));float travel=min(1.,movement)*(1.-duck*.48);float pelvisDrop=(.24+.036*st)*duck+.035*min(movement,1.);vec3 hip=vec3(side*.12,.99,0.);vec3 knee=vec3(side*(.145+st*.0225),.54,.035+st*.024);vec3 ankle=vec3(side*(.15+st*.0275),.12,-.03-st*.01375);float l1=length((knee-hip).yz),l2=length((ankle-knee).yz);vec2 aim=vec2(.12+.105*swing*travel-(hip.y-pelvisDrop),ankle.z+.20*stride*travel);float d=clamp(length(aim),abs(l1-l2)+.003,l1+l2-.0003);float phi=atan(aim.y,-aim.x);float th=phi+acos(clamp((l1*l1+d*d-l2*l2)/(2.*l1*d),-1.,1.));float sh=th-acos(clamp((d*d-l1*l1-l2*l2)/(2.*l1*l2),-1.,1.));float rest1=atan(knee.z-hip.z,hip.y-knee.y),rest2=atan(ankle.z-knee.z,knee.y-ankle.y);float hipAngle=rest1-th,kneeAngle=rest2-sh-hipAngle;float kn=kneeAngle*(1.-smoothstep(.47,.65,pos.y));float an=-(hipAngle+kneeAngle)*(1.-smoothstep(.095,.185,pos.y));vec3 leg=bendX(bendX(bendX(pos,ankle,an),knee,kn),hip,hipAngle)-vec3(0,pelvisDrop,0);leg.y=max(.008,leg.y);vec3 legN=bendX(norm,vec3(0),hipAngle+kn+an);float spineAngle=1.16*duck+.13*attack;vec3 pelvis=vec3(0,.99,0.);vec3 upperPos=pos,upperN=norm;if(group>3.5&&group<4.5){float jawAngle=.60*smoothstep(.15,.66,bodyPose.z)*weight;vec3 jh=vec3(.00625*st,1.724+.027*st,.070+.038*st);upperPos=bendX(pos,jh,jawAngle);upperN=bendX(norm,vec3(0),jawAngle);}
if(group>1.5&&group<2.5){vec3 sh=vec3(side*(.225+st*.01375),1.48+st*.0125,.035);vec3 el=vec3(side*(.30+(side>0.?st*.0375:st*.012)),1.12-(side>0.?st*.035:st*.012),.04+st*.014);float armStretch=side<0.?1.12-.08*st/4.:1.16-.12*st/4.;el.y=sh.y+(el.y-sh.y)*armStretch;float grab=bodyPose.z;float ea=(.27*duck+.42*attack+.55*grab)*(1.-smoothstep(el.y-.05,el.y+.08,pos.y));float sa=-.48*duck-.82*attack-1.05*grab;vec3 wrist=vec3(el.x,el.y-.32*armStretch,el.z+.015);float wristA=(.16*attack+.27*grab+.035*sin(creatureMotion.w*2.))* (1.-smoothstep(wrist.y-.055,wrist.y+.04,pos.y));upperPos=mix(pos,bendX(bendX(bendX(pos,wrist,wristA),el,ea),sh,sa),weight);upperN=normalize(mix(norm,bendX(norm,vec3(0),wristA+ea+sa),weight));upperPos.x+=side*.11*grab*weight;upperPos.z+=.16*grab*weight;}
float torsoWeight=(group>1.5?1.:smoothstep(.88,1.12,pos.y));vec3 upper=bendX(upperPos,pelvis,spineAngle*torsoWeight)-vec3(0,pelvisDrop,0);upperN=bendX(upperN,vec3(0),spineAngle*torsoWeight);float legWeight=group>.5&&group<1.5?max(weight,1.-smoothstep(.76,.99,pos.y)):0.;animated=mix(upper,leg,legWeight);animN=normalize(mix(upperN,legN,legWeight));float calm=(1.-max(attack,bodyPose.z))*(1.-duck);float chest=smoothstep(1.06,1.34,pos.y)*(1.-smoothstep(1.51,1.65,pos.y))*(1.-legWeight);float breath=sin(creatureMotion.w*2.35+st*.2);animated.z+=.007*breath*chest*calm;animated.y+=.004*breath*chest*calm;float hw=smoothstep(1.56,1.68,pos.y)*(1.-legWeight);float neck=(.035*sin(creatureMotion.w*1.3)+.035*sin(creatureMotion.y)*min(movement,1.))*calm*hw;animated=bendX(animated,vec3(0,1.57-pelvisDrop,.03),neck);animN=bendX(animN,vec3(0),neck);float sway=.024*sin(creatureMotion.y)*min(movement,1.)*calm*smoothstep(.95,1.45,pos.y);float swc=cos(sway),sws=sin(sway);animated.xz=mat2(swc,sws,-sws,swc)*animated.xz;animN.xz=mat2(swc,sws,-sws,swc)*animN.xz;if(group>4.5){
 float ext=clamp(bodyPose.w,0.,1.),ja=.60*smoothstep(.15,.66,bodyPose.z);
 vec3 hinge=vec3(.00625*st,1.724+.027*st,.070+.038*st),oral=(jawUpper+bendX(jawLower,hinge,ja))*.5-vec3(0.,0.,.012);
 vec3 root=bendX(oral,pelvis,spineAngle)-vec3(0.,pelvisDrop,0.);
 float chestRoot=smoothstep(1.06,1.34,oral.y)*(1.-smoothstep(1.51,1.65,oral.y));
 root.z+=.007*breath*chestRoot*calm;root.y+=.004*breath*chestRoot*calm;
 float rootNeck=(.035*sin(creatureMotion.w*1.3)+.035*sin(creatureMotion.y)*min(movement,1.))*calm*smoothstep(1.56,1.68,oral.y);
 root=bendX(root,vec3(0.,1.57-pelvisDrop,.03),rootNeck);
 float rootSway=.024*sin(creatureMotion.y)*min(movement,1.)*calm*smoothstep(.95,1.45,oral.y);
 root.xz=mat2(cos(rootSway),sin(rootSway),-sin(rootSway),cos(rootSway))*root.xz;
 vec3 start=root*scale,ray=mouthTarget-start;float dist=max(.025,length(ray));vec3 F=ray/dist;
 vec3 X=normalize(cross(vec3(0.,1.,0.),F)+vec3(1e-6,0.,0.)),Y=normalize(cross(F,X));
 float reach=.012+(max(.02,dist-.055)-.012)*ext,rad=.017+.064*ext;
 vec3 center=start+F*reach*pos.z;
 animated=(center+X*(pos.x*rad)+Y*(pos.y*rad))/scale;
 animN=normalize((X*norm.x/rad+Y*norm.y/rad+F*norm.z/max(.012,reach))*scale);
 }if(rigActiveV26==1&&group<4.5){vec3 rp,rn;skinV26(pos,norm,group,weight,st,rp,rn);float rigMix=1.-smoothstep(.12,.65,max(duck,attack));animated=mix(animated,rp,rigMix);animN=normalize(mix(animN,rn,rigMix));}animated.y=max(.005,animated.y);}
else if(creatureMotion.x<0.){float st=max(0.,creatureMotion.x-1.);float step=creatureMotion.y;float wind=max(0.,-creatureMotion.z);float moving=clamp(creatureMotion.z,0.,1.45);float phase=creatureMotion.w;float side=pos.x<0.?-1.:1.;float ph=step+(side<0.?3.14159:0.)+(side>0.?st*.12:0.);float group=uv.x;float weight=clamp(uv.y,0.,1.);if(creatureMotion.x<0.){group=pos.y<.98?1.:abs(pos.x)>.23&&pos.y<1.55?2.:0.;weight=1.;}float hipA=sin(ph)*(.55+.025*st)*moving;float kneeA=max(0.,cos(ph))*.85*moving;vec3 hip=vec3(side*.12,.99,0.);vec3 knee=vec3(side*(.145+st*.0225),.54,.035+st*.024);if(group>.5&&group<1.5){float kn=kneeA*(1.-smoothstep(.49,.61,pos.y));vec3 v=bendX(pos,knee,-kn);v=bendX(v,hip,hipA);v.y=max(.004,v.y);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),hipA-kn),weight));}else if(group>1.5&&group<2.5&&(creatureMotion.x<0.||wind>0.)){float armA=-sin(ph+.14)*(.40-st*.038)*moving-wind*.75;vec3 shoulder=vec3(side*(.225+st*.01375),1.48+st*.0125,.035);vec3 elbow=vec3(side*(.30+(side>0.?st*.0375:st*.012)),1.12-(side>0.?st*.035:st*.012),.04+st*.014);float bend=(.15+.25*max(0.,sin(ph+.5)))*moving+wind*.35;float e=bend*(1.-smoothstep(elbow.y-.04,elbow.y+.06,pos.y));vec3 v=bendX(bendX(pos,elbow,e),shoulder,armA);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),e+armA),weight));}else if(group>2.5&&creatureMotion.x<0.){animated.z+=sin(phase*3.+pos.y*4.)*.055;animated.y+=cos(phase*3.+pos.x*4.)*.04;}float upper=smoothstep(.97,1.4,pos.y)*(creatureMotion.x<0.?1.:wind>0.?1.:0.);animated.y+=(.024*cos(step*2.)*moving+.009*sin(phase*2.5))*upper;animated.x+=sin(step)*.019*moving*upper;animated.z+=(.024*sin(phase*2.1)+.045*moving+.19*wind)*upper;float head=smoothstep(1.59,1.8,pos.y)*(creatureMotion.x<0.?1.:0.);animated.x+=sin(phase*1.7+st)*.018*head;animated.z+=cos(phase*1.9)*.015*head;}if(creatureMotion.x<0.&&bodyPose.w>.01){float side=pos.x<0.?-1.:1.;vec3 hip=vec3(side*.12,.99,0.),knee=vec3(side*.145,.54,.035);float kn=1.52*(1.-smoothstep(.49,.62,pos.y));float leg=1.-smoothstep(.84,1.04,pos.y);vec3 v=bendX(bendX(pos,knee,kn),hip,-1.52);animated=mix(pos,v,leg)-vec3(0,.99-bodyPose.w,0);animated.y=max(.015,animated.y);animN=normalize(mix(norm,bendX(norm,vec3(0),kn-1.52),leg));}vec3 q=animated*scale;vec3 n=normalize(animN/scale);if(abs(rxV34)>.00001){vec3 h=pivotV34*scale;float co=cos(rxV34),si=sin(rxV34);q-=h;q.yz=mat2(co,si,-si,co)*q.yz;q+=h;n.yz=mat2(co,si,-si,co)*n.yz;}vec3 v=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+origin;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);local=v;if(meshMode==0&&rad<10000.){float a=v.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);wp=vec3(rad*sin(a),rad*(1.-cos(a)),v.z)+u*v.y;wn=normalize(t*n.x+u*n.y+vec3(0.,0.,n.z));}else{wp=v;wn=n;}tc=uv;gl_Position=VP*vec4(wp,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 wp,wn,local,bioPos;in vec2 tc;out vec4 outColor;
uniform sampler2D baseTex,normTex,emTex;uniform samplerCube reflTex;uniform vec4 base;uniform vec3 emit,cam,forward,accent,probe,probeT,probeU,probeHalf;uniform float power,rough,metal,stageDark,rad,blackout;uniform int pickPass;uniform vec3 pickColor;uniform int surfaceKind;uniform vec2 baySpan;uniform float alarmLight;uniform vec3 alarmPos;uniform int hasBase,hasNorm,hasEmit,flashOn,isGlow,infected,reflectOn,capturePass,unlit,bioKind,exterior;uniform vec4 creatureMotion;uniform int rayCountV35;uniform vec4 rayMinV35[24],rayMaxV35[24];
float rayOcclusionV35(vec3 origin,vec3 dir,float lengthRay){vec3 inv=sign(dir+vec3(1e-7))/max(abs(dir),vec3(1e-6));float blocked=0.;for(int i=0;i<24;i++){if(i>=rayCountV35)break;vec3 a=(rayMinV35[i].xyz-origin)*inv,b=(rayMaxV35[i].xyz-origin)*inv;vec3 lo=min(a,b),hi=max(a,b);float enter=max(lo.x,max(lo.y,lo.z)),exit=min(hi.x,min(hi.y,hi.z));if(enter>.065&&exit>enter&&enter<lengthRay-.07){float softness=clamp((exit-enter)*6.,.15,1.);blocked=max(blocked,softness);}}return 1.-blocked*.73;}
float hash3(vec3 p){p=fract(p*.3183099+vec3(.11,.37,.73));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 fres(vec3 f,float v){return f+(1.-f)*pow(1.-v,5.);}
vec3 tone(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 fabricNormal(vec3 N,vec2 uv){vec3 a=dFdx(wp),b=dFdy(wp);vec2 x=dFdx(uv),y=dFdy(uv);vec3 T=cross(b,N)*x.x+cross(N,a)*y.x,B=cross(b,N)*x.y+cross(N,a)*y.y;float l=max(dot(T,T),dot(B,B));vec3 q=texture(normTex,uv).xyz*2.-1.;return l>1e-12?normalize(mat3(T*inversesqrt(l),B*inversesqrt(l),N)*vec3(q.xy*.57,max(.05,q.z))):N;}vec3 organicTile(vec2 uv,float tile){vec2 offset=vec2(mod(tile,2.),floor(tile*.5))*.5;vec2 q=offset+vec2(16./4096.)+fract(uv)*(2016./4096.);return textureGrad(baseTex,q,dFdx(uv)*(2016./4096.),dFdy(uv)*(2016./4096.)).rgb;}void main(){if(pickPass>0){outColor=vec4(pickColor,1.);return;}vec4 b=base;if(hasBase==1&&bioKind==0){vec4 tx=texture(baseTex,tc);b*=vec4(pow(tx.rgb,vec3(2.2)),tx.a);}if(unlit==1&&blackout<.5){outColor=vec4(pow(clamp(b.rgb,0.,1.),vec3(1./2.2)),b.a<.8?b.a:1.);return;}vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;if(hasNorm==1&&bioKind==0){vec3 dp1=dFdx(wp),dp2=dFdy(wp);vec2 du1=dFdx(tc),du2=dFdy(tc);vec3 t=cross(dp2,n)*du1.x+cross(n,dp1)*du2.x;vec3 bt=cross(dp2,n)*du1.y+cross(n,dp1)*du2.y;float mx=max(dot(t,t),dot(bt,bt));if(mx>0.000001)n=normalize(mat3(t*inversesqrt(mx),bt*inversesqrt(mx),n)*vec3((texture(normTex,tc).xy*2.-1.)*.48,texture(normTex,tc).z*2.-1.));}
float detailRough=0.;float microAO=1.;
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
if(exterior==1){vec3 sun=normalize(vec3(-.48,.72,.52));float lit=max(0.,dot(n,sun));vec3 ev=normalize(cam-wp);float shine=pow(max(0.,dot(n,normalize(sun+ev))),mix(75.,8.,rough));vec3 c=b.rgb*(.08+lit*.78)+vec3(.36,.47,.62)*shine*.37+emit*power*.55;c=pow(tone(c),vec3(1./2.2));outColor=vec4(c,b.a);return;}float grain=0.;if(surfaceKind>0){float coarse=noise3(local*vec3(3.,4.,3.));float micro=noise3(local*vec3(83.,95.,83.));float streak=noise3(local*vec3(65.,5.,65.));grain=coarse-.5;float stain=smoothstep(.53,.84,noise3(local*vec3(9.,2.,11.)));float scratch=pow(max(0.,1.-abs(noise3(local*vec3(135.,8.,180.))-.5)*14.),5.)*smoothstep(.54,.82,coarse);float seam=1.-smoothstep(.008,.018,abs(fract(local.x*.5)-.5));float floorWear=surfaceKind==3?exp(-pow(local.z*.78,2.)):0.;float wear=surfaceKind==2?(.77+.29*coarse+.10*micro):(.70+.42*coarse+.11*micro+.09*streak);b.rgb*=wear;if(surfaceKind!=2){b.rgb*=1.-stain*.17;b.rgb=mix(b.rgb,b.rgb*1.48,scratch*(.19+.26*floorWear));b.rgb*=1.-seam*.23;grain+=stain*.16-floorWear*.22-scratch*.12;}float tread=surfaceKind==3?pow(max(0.,sin(local.x*94.+sin(local.z*76.)*.6)),14.)*pow(max(0.,sin(local.z*83.)),8.):0.;float hh=(micro-.5)*.0008+(streak-.5)*.0015+tread*.0012;grain+=tread*.12;b.rgb*=1.-tread*.09;vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8){vec3 bump=(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8);n=normalize(n-bump*min(1.,.36/max(length(bump),.0001)));}}vec3 v=normalize(cam-wp);float d=length(cam-wp);float a=rad>10000.?0.:local.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);bool bay=rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y;float flick=1.-blackout*.32;vec3 lightColor=(bay?vec3(1.,.85,.66):vec3(.78,.88,1.))*flick;lightColor*=mix(vec3(.87,.97,1.06),vec3(1.04,.93,.79),smoothstep(.18,.82,noise3(vec3(floor(local.x/9.),0.,local.z*.08))));float contact=mix(.49,1.,smoothstep(.015,.45,local.y));vec3 col=b.rgb*(.047+.062*max(dot(n,u),0.))*flick*contact;col+=b.rgb*vec3(.045,.075,.105)*max(0.,dot(n,vec3(0.,0.,-sign(local.z+.0001))))/(1.+abs(local.z)*.55)*flick;vec3 f0=mix(vec3(.055),max(b.rgb,vec3(.045,.06,.085)),metal);float rr=clamp(rough+grain*.24,.055,.96);if(bioKind>0&&bioKind<8)rr=clamp(rough+detailRough,.13,.96);float ndv=max(.001,dot(n,v));
for(int k=-1;k<=1;k++){float center=bay?floor((local.x-1.5)/4.)*4.+1.5+float(k)*4.:floor(local.x/1.5)*1.5+.75+float(k)*1.5;for(int j=0;j<3;j++){if(!bay&&j==2)continue;float side=bay?(float(j)-1.)*5.:(j==0?-.43:.43);float aa=rad>10000.?0.:center/rad;vec3 uu=vec3(-sin(aa),cos(aa),0.);vec3 lp=(rad>10000.?vec3(center,0.,side):vec3(rad*sin(aa),rad*(1.-cos(aa)),side))+uu*(bay?3.28:1.91);vec3 lv=lp-wp;float l2=dot(lv,lv);vec3 l=normalize(lv);float ndl=max(0.,dot(n,l));vec3 h=normalize(v+l);float ndh=max(.0,dot(n,h));float spec=pow(ndh,mix(200.,12.,rr));float att=(bay?3.4:1.48)/(.35+l2);if(rayCountV35>0&&k==0&&ndl>.02&&capturePass==0){vec3 localRay=vec3(dot(l,t),dot(l,u),l.z);vec3 localN=vec3(dot(n,t),dot(n,u),n.z);att*=rayOcclusionV35(local+localN*.045,localRay,sqrt(l2));}if(bioKind>0){float alpha=rr*rr,aa2=alpha*alpha;float den=ndh*ndh*(aa2-1.)+1.;float D=aa2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));float fdie=bioKind==5?.028:bioKind==6?.04:bioKind==4?.035:.041;vec3 F=fres(vec3(fdie),max(0.,dot(v,h)));vec3 sp=min(D*G*F/max(.02,4.*ndv*ndl),vec3(4.));float wrap=bioKind==1?.18:bioKind==3?.12:.035;float wrapL=max(0.,(dot(n,l)+wrap)/(1.+wrap));col+=lightColor*att*(b.rgb*wrapL*.43+sp*ndl*.83);if(bioKind==1||bioKind==3)col+=b.rgb*vec3(.8,.36,.22)*pow(max(0.,dot(-n,l)),2.)*att*.075;if(bioKind==5)col+=lightColor*b.rgb*pow(1.-ndv,3.)*ndl*att*.10;}else{float alpha=rr*rr,alpha2=alpha*alpha;float den=ndh*ndh*(alpha2-1.)+1.;float D=alpha2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));vec3 F=fres(f0,max(0.,dot(v,h)));vec3 sp=D*G*F/max(.025,4.*ndv*ndl);col+=lightColor*att*(b.rgb*(1.-metal*.76)*ndl*.48+min(sp,vec3(6.))*ndl*.86);}}}
vec3 refl=reflect(-v,n);if(reflectOn==1&&(metal>.02||(bioKind>0&&bioKind!=5&&bioKind!=7))){vec3 q=wp-probe;vec3 lq=vec3(dot(q,probeT),dot(q,probeU),q.z);vec3 lr=vec3(dot(refl,probeT),dot(refl,probeU),refl.z);vec3 sg=sign(lr+vec3(.00001));vec3 div=sg*max(abs(lr),vec3(.0001));vec3 ts=(sg*probeHalf-lq)/div;float hit=min(ts.x,min(ts.y,ts.z));vec3 projected=normalize(q+refl*max(hit,.01));vec3 rd=mix(refl,projected,.7);vec3 env=pow(textureLod(reflTex,rd,rr*4.0).rgb,vec3(3.6));vec3 tint=mix(vec3(.75,.84,1.),max(b.rgb*2.5,vec3(.14,.20,.29)),.32);if(bioKind>0)col+=env*(bioKind==6?.40:bioKind==3?.27:bioKind==2?.17:.12)*fres(vec3(.04),ndv);else col+=env*tint*(.38+metal*1.52)*fres(vec3(.36)+metal*.29,ndv);}
float cone=smoothstep(.78,.96,dot(-v,forward));float lamp=(flashOn==1?1.:0.)*cone/(.5+d*d*.08);if(blackout>.5){col=b.rgb*.00045;lamp=(flashOn==1?1.:0.)*smoothstep(.91,.985,dot(-v,forward))/(.3+d*d*.15);}col+=b.rgb*lamp*1.45*max(.12,dot(n,v));if(bioKind==1||bioKind==3){float shin=pow(max(0.,dot(n,v)),mix(130.,22.,rr));col+=vec3(.78,.68,.52)*lamp*shin*.20;}col*=1.-stageDark*.7;vec3 e=emit;if(hasEmit==1)e*=pow(texture(emTex,tc).rgb,vec3(2.2));if(isGlow==1)e=accent;col+=e*power*(isGlow==1?.21:.72);if(infected==1&&bioKind==0)col=col*vec3(.91,.84,.80)+vec3(.012,.007,.004);if(bioKind>0&&bioKind<8){float rim=pow(1.-ndv,2.);col+=b.rgb*(.068+.055*rim);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.092,.043,.024)*thin;}}if(blackout>.5){col=b.rgb*(blackout<.9?.035:.00015)+b.rgb*lamp*2.6*max(.10,dot(n,v));if(blackout<.9)col+=vec3(.016,.009,.006)*max(.10,dot(n,v))/(1.+d*.09);}if(alarmLight>0.){if(emit.r>1.&&emit.g<.03)col+=emit*.8;float ad=length(wp-alarmPos);col+=vec3(.48,.009,.004)*alarmLight/(.25+ad*ad)*(.25+.75*max(0.,dot(n,normalize(alarmPos-wp))));}if(surfaceKind>0&&rad<10000.&&blackout<.5){float outer=smoothstep(1.05,1.48,abs(local.z))*(1.-smoothstep(1.9,5.5,abs(local.z)));float direction=max(0.,dot(n,normalize(vec3(-.48,.72,-.52))));col+=b.rgb*vec3(.36,.43,.54)*outer*direction*.13;}if(surfaceKind>0&&blackout<.5){float haze=(1.-exp(-d*.018))*.16;col=mix(col,vec3(.027,.038,.048),haze);}if(capturePass==1)col*=.82;col=pow(tone(col),vec3(1./2.2));float fog=blackout>.5?0.:1.-exp(-d*(bay?.020:.012));col=mix(col,bay?vec3(.030,.027,.023):vec3(.018,.027,.042),fog);float reflectionMask=capturePass==0&&(surfaceKind==3||surfaceKind==1)&&metal>.35&&b.a>=.8&&blackout<.5?clamp(1.-metal*(1.-rr)*.85,.08,.98):b.a;outColor=vec4(col,reflectionMask);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const U={};for(let s of 'VP origin scale ry rad rxV34 pivotV34 meshMode jawUpper jawLower mouthTarget rigBonesV26[0] rigActiveV26 baseTex normTex emTex base emit cam forward accent power rough metal stageDark hasBase hasNorm hasEmit flashOn isGlow infected reflTex probe probeT probeU probeHalf reflectOn capturePass unlit creatureMotion bodyPose bioKind exterior blackout pickPass pickColor alarmLight alarmPos surfaceKind baySpan rayCountV35 rayMinV35[0] rayMaxV35[0]'.split(' '))U[s]=gl.getUniformLocation(prog,s);const i1=(k,v)=>gl.uniform1i(U[k],v),f1=(k,v)=>gl.uniform1f(U[k],v),v3=(k,v)=>gl.uniform3fv(U[k],v);i1('baseTex',0);i1('normTex',1);i1('emTex',2);i1('reflTex',3);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
function lodV28(d,previous,quality,force){
 if(force)return 0;
 const limits=quality===2?[2.9,6.4,13.5]:[3.2,8,17],pad=[.45,.85,1.35];
 let target=d<limits[0]?0:d<limits[1]?1:d<limits[2]?2:3;
 if(previous===undefined||previous<0||previous>3)return target;
 let l=previous;while(l<3&&d>limits[l]+pad[l])l++;while(l>0&&d<limits[l-1]-pad[l-1])l--;return l;
}
function perfStepV28(s,raw,active,now){
 if(!Number.isFinite(raw)||raw<=0||raw>.25){s.slow=0;s.fast=0;return;}
 s.ms+= (raw*1000-s.ms)*.075;
 if(!active){s.slow=0;s.fast=0;return;}
 if(now-s.changed<1800)return;
 if(s.ms>23.5){s.slow+=raw;s.fast=0;if(s.slow>.85){s.level=Math.min(4,s.level+1);s.changed=now;s.slow=0;}}
 else if(s.ms<17.4){s.fast+=raw;s.slow=0;if(s.fast>3.2){s.level=Math.max(0,s.level-1);s.changed=now;s.fast=0;}}
 else{s.slow=0;s.fast=0;}
}
const perfV28={ms:16.67,level:0,slow:0,fast:0,changed:0,frames:0,draws:0,triangles:0,indexBytes:0,vertexBytes:0,textureBytes:0,hudAt:0,reportAt:0,show:false};
const scalesV28=[1,.90,.80,.72,.65];let lastRigV28=null;
function assetBytesV28(s){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function indexV28(buf,offset,bytes){let src=offset%4===0?new Uint32Array(buf,offset,bytes/4):new Uint32Array(buf.slice(offset,offset+bytes)),max=0;for(let v of src)max=Math.max(max,v);return max<=65535?{data:Uint16Array.from(src),type:gl.UNSIGNED_SHORT}:{data:src,type:gl.UNSIGNED_INT};}
function perfPanelV28(now){if(!perfV28.show)return;let panel=document.getElementById('perfV28');if(!panel){panel=document.createElement('div');panel.id='perfV28';panel.style.cssText='position:fixed;right:16px;top:110px;z-index:4;pointer-events:none;background:#081016dc;color:#bce6dc;padding:10px 14px;border:1px solid #4c7377;border-radius:5px;font:12px/1.55 monospace;white-space:pre';document.body.append(panel);}
 panel.style.display=scare||medWake?'none':'block';if(now-perfV28.reportAt<250)return;perfV28.reportAt=now;
 panel.textContent=['HOST V28 · F8','FPS (frame interval): '+(1000/Math.max(1,perfV28.ms)).toFixed(1),'Render: '+cv.width+' × '+cv.height,'Dynamic scale: '+Math.round((mode==='lab'?1:scalesV28[perfV28.level])*100)+'%','Draws: '+perfV28.draws.toLocaleString(),'Submitted tris: '+perfV28.triangles.toLocaleString(),'Model buffers: '+((perfV28.indexBytes+perfV28.vertexBytes)/1048576).toFixed(1)+' MiB','Texture estimate: '+(perfV28.textureBytes/1048576).toFixed(1)+' MiB',infectedDetailLabel||'Infected not in view'].join('\n');
}
document.addEventListener('keydown',e=>{if(e.code!=='F8'||e.repeat)return;e.preventDefault();perfV28.show=!perfV28.show;let panel=document.getElementById('perfV28');if(panel&&!perfV28.show)panel.style.display='none';});

let asset=null,gpu={},textures=[],scene=[];const ready=(async()=>{const modelNode=document.getElementById('model-data'),modelResponse=await fetch(modelNode.dataset.src);if(!modelResponse.ok)throw Error('Model download failed: '+modelResponse.status);const raw=new Uint8Array(await modelResponse.arrayBuffer());const buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const h=new DataView(buf).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,h))),start=4+h;asset=meta;modelNode.remove();for(let k=0;k<meta.images.length;k++){let im=new Image();im.src=meta.images[k];await im.decode();let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);let source=im,limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(im.width>limit||im.height>limit){let canvas=document.createElement("canvas"),r=Math.min(limit/im.width,limit/im.height);canvas.width=Math.max(1,Math.floor(im.width*r));canvas.height=Math.max(1,Math.floor(im.height*r));canvas.getContext("2d").drawImage(im,0,0,canvas.width,canvas.height);source=canvas;}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);perfV28.textureBytes+=Math.ceil(source.width*source.height*4*4/3);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let af=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");if(af&&k===meta.materialV25.atlasIndex)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.generateMipmap(gl.TEXTURE_2D);textures[k]=t;}meta.images=[];for(const [name,m] of Object.entries(meta.models)){gpu[name]=m.parts.map(([mat,v,idx,count])=>{let vao=gl.createVertexArray();gl.bindVertexArray(vao);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,start+v[0],v[1]),gl.STATIC_DRAW);perfV28.vertexBytes+=v[1];for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);let packedIndex=indexV28(buf,start+idx[0],idx[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,packedIndex.data,gl.STATIC_DRAW);perfV28.indexBytes+=packedIndex.data.byteLength;return {vao,mat,count,indexType:packedIndex.type};});}gl.bindVertexArray(null);initExtras();initStorageArtV34(meta,buf,start);initSpecimenV34(meta,buf,start);initRackTracesV34();await initExternalModelsV34();await initExternalModelsV34('lab-models');$('notice').textContent='원본 모델 로딩 완료 · 반사 렌더러 준비';$('storyNew').disabled=$('story').disabled=$('free').disabled=$('lab').disabled=$('windowtest').disabled=$('lifttest').disabled=$('arena').disabled=$('hunter').disabled=$('researchtest').disabled=$('warehousetest').disabled=false;})().catch(e=>{$('notice').textContent='3D 모델 로딩 실패: '+e.message;console.error(e);});$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='원본 3D 모델과 재질 로딩 중…';
function buildComplexShell(r,add){
 const n=r.size,g=r.grid,walk=(x,y)=>x>=0&&x<n&&y>=0&&y<13&&g[y][x]!==1,high=x=>r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1],height=x=>high(x)?3.35:1.94;
 const room=(x,y)=>r.rooms.find(a=>x>=a.x0&&x<a.x1&&y>=a.y0&&y<=a.y1);
 const wall=(x,z,rot,h)=>{add('buildingwall',x,z,rot,1.015,h,.085,h/2);add('shaftbox',x,z,rot,1.02,.10,.11,.075);add('shaftbox',x,z,rot,1.02,.09,.11,h-.06);};
 for(let y=0;y<13;y++)for(let x=0;x<n;){if(!walk(x,y)){x++;continue;}let st=x,H=height(x);while(x<n&&walk(x,y)&&height(x)===H&&x-st<2)x++;let len=x-st;add('buildingfloor',st+len/2,y-6,0,len+.015,.10,1.015,-.052);add('buildingceil',st+len/2,y-6,0,len+.015,.09,1.015,H+.05);}
 for(let y=0;y<13;y++)for(let x=0;x<n;x++){if(!walk(x,y))continue;let a=room(x,y),H=height(x);for(let [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){let xx=x+dx,yy=y+dy,b=room(xx,yy),xxc=x+.5+dx*.5,zz=y-6+dy*.5,rot=dx?Math.PI/2:0;if(!walk(xx,yy))wall(xxc,zz,rot,H);else if(H>height(xx)){let low=height(xx);add('buildingwall',xxc,zz,rot,1.02,H-low,.09,(H+low)/2);}}
 if(high(x)){if(x%4===1&&(y===1||y===6||y===11)){add('shaftlight',x+.5,y-6,0,1.5,.04,.13,H-.065);add('shaftbox',x+.5,y-6,0,1.6,.09,.22,H+.005);}if(x%6===0&&y===6)add('shaftbox',x+.5,0,0,.15,.19,11,H-.16);}
 else if(x%3===1&&(y===0||y===6||y===12||(!a&&y%3===0))){add('shaftlight',x+.5,y-6,0,.72,.035,.095,1.91);add('shaftbox',x+.5,y-6,0,.85,.055,.16,1.95);}
 if(y===6&&x%2===0&&g[y][x]===0){add('shaftyellow',x+.5,-.38,0,.70,.012,.025,.011);add('shaftyellow',x+.5,.38,0,.70,.012,.025,.011);}}
}
function buildDeckProps(r,add){for(let o of r.decor||[]){let B=asset.models[o.kind];if(!B)continue;let w=B.max[0]-B.min[0],d=B.max[2]-B.min[2],sc=Math.min(.5,.82/Math.max(w,.01),.82/Math.max(d,.01));add(o.kind,o.x,o.y-6.5,o.rot,sc,Math.min(.5,sc*1.2),sc);}
 for(let q of r.racks||[])add('rackV'+q.variant,q.x,q.y-6.5,0,q.len,1,1,0,{rackRefV34:q});
 if(r.warehouse){for(let [j,x] of [41.8,71.2].entries()){let k=makeSign('D-ENTRY'+(j+1),'HIGH BAY / LOGISTICS','D');add(k,x,-1.05,Math.PI/2,1.35,.21,1,2.22);add(k,x,1.05,-Math.PI/2,1.35,.21,1,2.22);}for(let [i,x] of [38,48,58,68,75,86,110,134,158,182].entries()){let k=makeSign('D-W'+(i+1),'HIGH BAY / AISLE '+(i+1),'D');add(k,x,0,Math.PI/2,2.05,.36,1,2.98);add('shaftbox',x,0,0,.06,.25,.06,3.23);}}
}
let sceneBinsV34=[],sceneEpochV34=0;
function indexSceneV34(){sceneEpochV34++;sceneBinsV34=scene.map((objects,f)=>{const bins=new Map(),n=rings[f].size;for(const o of objects){const k=Math.floor(wrap(o.x,n)/6);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}return bins;});}
function nearbySceneV34(f,x,radius){const ring=rings[f],bins=sceneBinsV34[f];if(!bins)return scene[f].filter(o=>Math.abs(delta(o.x,x,ring.size))<radius);const result=[],n=Math.ceil(ring.size/6),seen=new Set(),start=Math.floor((x-radius)/6),end=Math.floor((x+radius)/6);for(let j=start;j<=end;j++){let k=(j%n+n)%n;if(seen.has(k))continue;seen.add(k);for(const o of bins.get(k)||[])if(Math.abs(delta(o.x,x,ring.size))<(o.archDetailV35?Math.min(radius,quality===2?8:perfV28.level>=3?11:17):radius))result.push(o);}return result;}
function buildScene(){scene=rings.map((r,f)=>{let out=[];const add=(k,x,z,rot=0,sx=.5,sy=.5,sz=.5,y=0,extra={})=>{if(gpu[k])out.push({k,x,z,rot,sc:[sx,sy,sz],y,...extra});};if(r.complex){buildComplexShell(r,add);buildDeckProps(r,add);}else for(let x=0;x<r.size;x+=3){for(let side of [-1,1]){add('floorstripe',x,side*.44,0,3,.013,.026,.017);add('floorstripe',x+.25,side*1.25,0,.55,.011,.032,.018);}add('corr_core',x,0,0,.5,.5,1.5/2.35);for(let s of [-1,1]){let room=r.rooms.find(a=>(a.y0===1?-1:1)===s&&x+1.5>=a.x0&&x+1.5<a.x1),door=room&&room.doorX===x+1;let type=door?'wall_door':room?'wall_panel':'wall_window';add(type,s<0?x:x+3,0,s<0?0:Math.PI,.5,.5,1.5/2.35);}}
 const furniture={lobby:['reception','sofa','table_low','plant','wallscreen'],medbay:['bed','ivstand','medcab','gurney'],control:['console','screens','chair','serverrack'],office:['desk','chair','filing','deskset'],cafeteria:['table','chair_dine','counter','vending'],storage:['shelf','crate','cratestack'],locker:['lockerrow','bench_seat','lockerrow'],observe:['sofa','table_low','planter'],comms:['console','serverrack','screens'],lab:['bench','hood','glassware','cryotube'],surgery:['optable','surglamp','gurney','medcab'],server:['serverrack','serverrack','console'],cold:['freezer','tankSmall','shelf'],hall:['bench','cryotube','medcab'],decon:['gurney','medcab','lockerrow'],specimen:['tankSmall','cryotube','bench'],containment:['cell','cryotube','console'],power:['generator','transformer','panel'],workshop:['workbench','toolwall','crate'],cooling:['pump','pipeV','panel'],shelter:['bunk','sofa','medcab'],cargo:['crate','cratestack','shelf'],logistics:['shelf','crate','workbench'],dock:['console','crate','liftdoor']};
 for(let a of r.rooms){let s=a.y0===1?-1:1;let idx=r.rooms.indexOf(a),code=r.n+String(27+idx%12).padStart(2,'0')+(s<0?'N':'S');let sign=makeSign(code,english[a.kind]||a.kind,r.n);add(sign,a.doorX+.5,s*1.23,s<0?0:Math.PI,1.60,.25,1,1.48);if(a.kind!=='hall'){
 add('door',a.doorX+.5,r.complex?a.doorY-6:s*1.51,s<0?0:Math.PI,.5,.5,.5,0,{doorRoom:a});
 for(let side of [-1,1]){let q=doorPanelV29(r,a,side),x=q.x,z=q.y-6.5,ref={panelRoom:a,panelSide:side};
 // Fixed backplate, inset face and luminous push-button. The front projects away from the wall.
 add('doorpanelcase29',x,z,0,.32,.39,.068,1.02,ref);
 add('doorpanelface29',x,z+side*.045,0,.268,.324,.040,1.02,ref);
 add('doorpanellamp29',x,z+side*.079,0,.192,.194,.045,1.045,{...ref,panelLamp:true});
 add('doorpanelstripe29',x,z+side*.071,0,.15,.026,.024,.914,ref);
 }
 }let k=a.kind==='lobby'?'room_lobby':['observe','shelter'].includes(a.kind)?'room_w16_pano':'room_w16';if(!r.complex)add(k,(a.x0+a.x1)/2,s*.15,s<0?0:Math.PI,(a.x1-a.x0)/16,.5,4/7.85);let rot=s<0?0:Math.PI;let z=r.complex?s*3.65:s*4.75;let kinds=furniture[a.kind]||['desk','shelf'];if(a.kind==='medbay'){for(let i=0;i<4;i++)add('bed',a.x0+2.5+i,2.10-6.5,0,.77,.72,.78);add('medcab',a.x0+.65,1.55-6.5,0,.46,.46,.46);}for(let o of r.interiorV30||[])if(o.room===idx)add(o.kind,o.x,o.z,o.rot,o.sc,o.sc,o.sc,o.y);
 for(let spot of r.spots.filter(t=>t.r===a)){let kind=spot.kind==='cabinet'?'hidecab':'drawer';if(kind==='drawer'){drawStorageV32(a,spot,rot,add);}else add(kind,spot.x,spot.y-6.5,rot,.5,.5,.5,0,{pickSpot:spot});if(kind==='hidecab'){spot.rot=rot;add('hidecab_door',spot.x-.23*Math.cos(rot),spot.y-6.5+.23*Math.sin(rot)+.16*Math.cos(rot),rot,.5,.5,.5,0,{cabSpot:spot,pickSpot:spot});}}
 if(a.kind==='hall')add('vaultdoor',a.doorX+.5,r.complex?a.doorY-6:s*1.53,s<0?0:Math.PI,.33,.5,.5,0,{vault:true,pickRoom:a,pickType:'vault'});if(a.kind==='lobby'){add('table',a.x0+4.5,s*3.9,0,.55,.5,.5);for(let j of [-1,1])add('chair_dine',a.x0+4.5+j*.9,s*3.9,j>0?-Math.PI/2:Math.PI/2,.5,.5,.5);r.grid[s<0?2:10][a.x0+4]=2;}
 if(a.kind==='hall'){add('bench',a.x0+4.5,s*4.75,rot,.5,.5,.5);add('terminalcase',a.x0+4.5,-4,0,.48,.76,.32,.38,{pickRoom:a,pickType:'craft'});add('terminalface',a.x0+4.5,-3.825,0,.38,.24,.025,.61,{pickRoom:a,pickType:'craft'});}if(a.kind==='dock'){add('terminalcase',a.doorX+1.15,s*1.15,rot,.36,.78,.24,.39,{pickRoom:a,pickType:'dock'});add('terminalface',a.doorX+1.15,s*1.15+Math.cos(rot)*.135,rot,.29,.23,.025,.63,{pickRoom:a,pickType:'dock'});}}
 // Continuous backup deck under original ring meshes; covers walkable and door/furniture tiles.
 if(!r.complex)for(let y=0;y<13;y++)for(let x=0;x<r.size;){if(r.grid[y][x]===1){x++;continue;}let start=x;while(x<r.size&&r.grid[y][x]!==1&&x-start<2)x++;add('buildingfloor',(start+x)/2,y-6,0,x-start+.025,.12,1.025,-.075);}
 for(let x of r.lifts){add('liftpod',x,0,0,.62,.60,.62,0,{liftPod:true,liftX:x});}
 // Functional overhead cable trays and coolant lines; cosmetic only, never change collision.
 for(let x=1.5;x<r.size-1;x+=3){if(r.grid[6]?.[Math.floor(x)]===1||r.lifts.some(l=>Math.abs(delta(l,x,r.size))<2.4))continue;const H=r.complex&&r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1]?3.35:1.94;for(const side of [-1,1]){add('shaftbox',x,side*1.10,0,2.96,.065,.105,H-.12,{cosmeticV34:true});add('shaftbox',x,side*1.26,0,2.96,.045,.052,H-.19,{cosmeticV34:true});if(Math.floor(x/3)%3===0){add('shaftbox',x,side*1.17,0,.09,.17,.25,H-.13,{cosmeticV34:true});}}if(Math.floor(x/3)%4===0){add('shaftbox',x,0,0,.18,.12,1.95,H-.12,{cosmeticV34:true});}}architectureSceneV35(r,add);out.forEach((o,i)=>o.recordIndexV34=i);indexRackDetailsV34(out,f);return out;});indexSceneV34();}
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(a=>a/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0);function multiply(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function view(eye,front,up=[0,1,0]){let z=front.map(v=>-v),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
function perspective(aspect){let t=1/Math.tan(Math.PI/3.2/2),n=.035,f=450;return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function world(x,z,y,R){if(R>10000)return [x,y,z];let a=x/R;return [Math.sin(a)*(R-y),R-Math.cos(a)*(R-y),z];}
function rigV26(motion,pose,scale,cycle){
 const N=24,st=Math.max(0,Math.min(4,motion[0]-1)),phase=motion[1],time=motion[3],mov=Math.max(0,Math.min(1,motion[2])),duck=Math.max(0,Math.min(1,pose[0])),atk=Math.max(0,Math.min(1,pose[1]));
 const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul=(A,B)=>{let C=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)C[c*4+r]+=A[k*4+r]*B[c*4+k];return C;};
 const T=(x,y,z)=>{let m=I();m[12]=x;m[13]=y;m[14]=z;return m;};
 const Rx=a=>{let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},Ry=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},Rz=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];};
 const B=Array(N),parents=[-1,0,1,2,3,4,5,4,7,8,9,4,11,12,13,1,15,16,17,1,19,20,21,6];
 function joint(i,p,rx=0,ry=0,rz=0){let local=mul(mul(T(...p),mul(Ry(ry),mul(Rz(rz),Rx(rx)))),T(-p[0],-p[1],-p[2]));B[i]=parents[i]<0?local:mul(B[parents[i]],local);}
 let step=phase,weight=mov*(1-duck*.65),breath=Math.sin(time*2.1+st*.3),drop=.043*mov+.012*(1-Math.cos(step*2))*mov+(.24+.036*st)*duck;
 B[0]=I();B[1]=T(0,-drop,0);
 joint(2,[0,.99,0],.38*duck+.045*atk+.025*mov,.045*Math.sin(step)*weight,.028*Math.sin(step)*weight);
 joint(3,[0,1.16,0],.38*duck+.024*atk,.037*Math.sin(step+.2)*weight,-.024*Math.sin(step)*weight);
 joint(4,[0,1.34,.015],.40*duck+.030*atk+.008*breath,-.13*Math.sin(step+.12)*weight,-.012*Math.sin(step)*weight);
 joint(5,[0,1.52,.03],-.09*duck-.018*Math.sin(step+.4)*weight+.012*breath,.025*Math.sin(time*.7)*(1-mov),0);
 joint(6,[.00625*st,1.62+.02*st,.06+.022*st],-.055*duck-.021*Math.sin(step+.4)*weight,-.018*Math.sin(step+.15)*weight,0);
 joint(23,[.00625*st,1.724+.027*st,.070+.038*st],.018+.022*(.5+.5*breath)+.12*atk);
 const feet=[];
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),smooth=t=>t*t*(3-2*t);
 for(let side of [-1,1]){
  let ia=side<0?7:11,il=side<0?15:19,ph=step+(side<0?Math.PI:0),swing=Math.sin(ph),sh=[side*(.225+st*.01375),1.48+st*.0125,.035],el=[side*(.30+(side>0?st*.0375:st*.012)),1.12-(side>0?st*.035:st*.012),.04+st*.014];
  let stretch=side<0?1.12-.08*st/4:1.16-.12*st/4;el[1]=sh[1]+(el[1]-sh[1])*stretch;let wrist=[el[0],el[1]-.32*stretch,el[2]+.015];
  joint(ia,[side*.072,1.45,.022],-.03*swing*weight,.045*side*swing*weight,.018*side*weight);
  joint(ia+1,sh,-.27*swing*weight-.40*duck-.73*atk,.065*side*weight,-.045*side*(1+.5*duck));
  joint(ia+2,el,.11*mov+.16*Math.max(0,-swing)*weight+.23*duck+.32*atk,0,0);
  joint(ia+3,wrist,-.065*swing*weight+.08*atk,.035*side*Math.sin(ph-.5)*weight,0);
  let hip=[side*.12,.99,0],knee=[side*(.145+st*.0225),.54,.035+st*.024],ankle=[side*(.15+st*.0275),.12,-.03-st*.01375];
  let l1=Math.hypot(knee[1]-hip[1],knee[2]-hip[2]),l2=Math.hypot(ankle[1]-knee[1],ankle[2]-knee[2]),u=((ph/(2*Math.PI))%1+1)%1,stance=.62,swingU=clamp((u-stance)/(1-stance),0,1);
  let half=Math.min(.27,cycle*stance/(2*Math.max(.55,scale[2])))*weight;
  let z=u<stance?half*(1-2*u/stance):half*(-1+2*smooth(swingU));
  let lift=u<stance?0:(.09+.035*mov)*Math.sin(Math.PI*swingU)**2*weight;
  let dy=ankle[1]+lift-(hip[1]-drop),dz=ankle[2]+z,d=clamp(Math.hypot(dy,dz),Math.abs(l1-l2)+.003,l1+l2-.0003),phi=Math.atan2(dz,-dy),th=phi+Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),sh2=th-Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1));
  let rest1=Math.atan2(knee[2]-hip[2],hip[1]-knee[1]),rest2=Math.atan2(ankle[2]-knee[2],knee[1]-ankle[1]),ha=rest1-th,ka=rest2-sh2-ha;
  joint(il,hip,ha);joint(il+1,knee,ka);
  let footRoll=u<stance?0:.13*Math.sin(Math.PI*swingU)*weight;
  joint(il+2,ankle,-ha-ka+footRoll);
  joint(il+3,[ankle[0],.055,ankle[2]+.095],-.12*Math.sin(Math.PI*swingU)*weight);
  let a=B[il+2],actual=[a[0]*ankle[0]+a[4]*ankle[1]+a[8]*ankle[2]+a[12],a[1]*ankle[0]+a[5]*ankle[1]+a[9]*ankle[2]+a[13],a[2]*ankle[0]+a[6]*ankle[1]+a[10]*ankle[2]+a[14]];
  feet.push({actual,target:[ankle[0],ankle[1]+lift,ankle[2]+z],stance:u<stance,reachable:Math.hypot(dy,dz)<=l1+l2-.0003&&Math.hypot(dy,dz)>=Math.abs(l1-l2)+.003});
 }
 return {matrices:new Float32Array(B.flat()),feet,parents};
}
function swingPoseV33(x,z,rot,px,pz,u){let a=-1.78*u,c=Math.cos(a),s=Math.sin(a),dx=x-px,dz=z-pz;return [px+c*dx+s*dz,pz-s*dx+c*dz,rot+a];}
let lastPropPitchV34=NaN;
function drawPart(o,part){o=propTransformV34(o);if(o.crateV34){let b=o.crateV34,q=cratePoseV34(b),sign=Math.cos(b.rot);o={...o,x:q.x-sign*b.cx*b.sc,z:q.y-6.5-sign*b.cz*b.sc,y:q.bottom-b.cy*b.sc};}let m=asset.mats[part.mat];gl.uniform4fv(U.creatureMotion,o.motion||[0,0,0,0]);gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);let rigEnabled=!!(o.motion?.[0]>0&&/^infected[1-5](L[1-3])?$/.test(o.k)&&!scare);i1("rigActiveV26",rigEnabled?1:0);if(rigEnabled){let st=o.motion[0]-1,cycle=mode==="lab"?.66+st*.045:.82+st*.07;if(!o.rigV26)o.rigV26=rigV26(o.motion,o.pose||[0,0,0,0],o.sc,cycle).matrices;if(lastRigV28!==o.rigV26){gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);lastRigV28=o.rigV26;}}if(o.motion?.[0]>0&&asset.mouthSockets){let j=asset.mouthSockets[Math.max(0,Math.min(4,Math.round(o.motion[0])-1))];v3('jawUpper',j[0]);v3('jawLower',j[1]);}let x=o.x,z=o.z,rot=o.rot;if(o.k==='secondaryMouthV21'){let dx=delta(p.x,x,rings[p.f].size),dz=p.y-6.5-z,co=Math.cos(rot),si=Math.sin(rot);v3('mouthTarget',[co*dx-si*dz,crouchY-o.y,si*dx+co*dz]);}if(o.doorRoom){let q=o.doorRoom,u=ease(q.anim??(q.open?1:0));x-=1.04*Math.cos(rot)*u;z+=1.04*Math.sin(rot)*u;}if(o.drawerSpot){let arr=o.drawerSpot.anims||[o.drawerSpot.anim||0,0,0];let id=(o.drawerSlot??0);let u=ease(arr[id]||0)*drawerTravelV34(id);x+=Math.sin(rot)*u;z+=Math.cos(rot)*u;}if(o.swingSpotV33){let sp=o.swingSpotV33,[hx,hz]=o.hingeV33,px=sp.x+hx*Math.cos(rot)+hz*Math.sin(rot),pz=sp.y-6.5-hx*Math.sin(rot)+hz*Math.cos(rot);[x,z,rot]=swingPoseV33(x,z,rot,px,pz,ease(sp.anims?.[o.swingSlotV33]||0));}v3('origin',[x,o.y,z]);v3('scale',o.sc);const rx=o.rxV34||0;if(rx!==lastPropPitchV34){f1('rxV34',rx);lastPropPitchV34=rx;}if(rx)v3('pivotV34',o.pivotV34);f1('ry',rot-(o.cabSpot?cabOpening(o.cabSpot)*1.65:0));i1('meshMode',o.flat||0);i1('exterior',o.exterior?1:0);i1('surfaceKind',/^rack_(carton|pallet)/.test(m.name)?2:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/^(buildingwall|buildingceil|shaft_steel|rack_upright|rack_rail|k_(wall|trim|frame|pipe|ceil|gunmetal)|drawer|arch35_(paint|edge|steel|blue|copper))/.test(m.name)?1:0);gl.uniform4fv(U.base,o.panelLamp?(o.panelRoom.broken?[.56,.35,.065,1]:o.panelRoom.open?[.08,.76,.35,1]:[.80,.12,.055,1]):m.col);let glowV33=o.eggOnV33&&PROP_EGGS_V33[o.k]?.[3]===2&&/screen|glow|led|light|emit/i.test(m.name);v3('emit',o.alertLight?[1.6*o.alertLight,.012,.006]:glowV33?[.06,.42,.26]:m.emit);f1('power',o.alertLight?2.4:glowV33?1.8:m.strength);let glossy=/^k_(deck|trim|frame|wall|pipe|ceil|grate|chrome|gunmetal)$/.test(m.name);f1('rough',glossy?Math.max(.18,m.rough*.68):m.rough);f1('metal',glossy?Math.max(.72,m.metal):m.metal);i1('unlit',m.unlit?1:0);i1('isGlow',m.name==='k_glow'?1:0);i1('infected',o.infected?1:0);i1('bioKind',m.name.startsWith('bio_')?({bio_skin:1,bio_shell:2,bio_fiber:3,bio_bone:4,bio_cloth:5,bio_eye:6,bio_dark:7}[m.name]||0):0);for(let [k,index,unit] of [['hasBase',m.tex,0],['hasNorm',m.normal,1],['hasEmit',m.etex,2]]){i1(k,index>=0?1:0);if(index>=0){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,textures[index]);}}gl.bindVertexArray(part.vao);gl.drawElements(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0);perfV28.draws++;perfV28.triangles+=part.count/3;}

const english={lobby:'Crew Quarters',medbay:'Medical Bay',control:'Control Room',cafeteria:'Mess Hall',office:'Crew Office',locker:'Crew Lockers',storage:'Storage',lab:'Research Lab',surgery:'Surgery',server:'Server Room',cold:'Cold Storage',hall:'Vaccine Vault',decon:'Decontamination',containment:'Containment',power:'Power Plant',workshop:'Workshop',cooling:'Coolant Systems',shelter:'Safe Room',cargo:'Cargo Hold',logistics:'Logistics',comms:'Communications',dock:'Docking Bay',observe:'Observation Deck',specimen:'Specimen Storage'};
const signCache={};
function makeMesh(verts,inds,mat){let vao=gl.createVertexArray();gl.bindVertexArray(vao);let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(inds),gl.STATIC_DRAW);gl.bindVertexArray(null);return [{vao,mat,count:inds.length}];}
function addMat(name,col,tex=-1,unlit=false){let i=asset.mats.length;asset.mats.push({name,col,tex,normal:-1,etex:-1,rough:.5,metal:0,emit:[0,0,0],strength:1,unlit});return i;}
function boxMesh(mat){let v=[],idx=[];for(let [n,a,b] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,-1,0]]]){let start=v.length/8;for(let [u,w] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let p=n.map((x,i)=>(x+a[i]*u+b[i]*w)*.5);v.push(...p,...n,(u+1)/2,(w+1)/2);}idx.push(start,start+1,start+2,start,start+2,start+3);}return makeMesh(v,idx,mat);}
function taperedJaw(mat){let vv=[],ii=[],N=24,R=12;for(let j=0;j<=R;j++){let t=j/R,rr=.5*(.20+.80*Math.sin(Math.PI*(.12+.78*t)))*(1-.57*t);for(let i=0;i<=N;i++){let a=i/N*TAU,c=Math.cos(a),d=Math.sin(a);vv.push(rr*c,rr*d,t-.5,c,d,.22,i/N,t);if(j<R&&i<N){let k=j*(N+1)+i;ii.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}}}return makeMesh(vv,ii,mat);}
function openMouthMesh(mat){let v=[],ii=[],N=48,M=14;for(let j=0;j<=M;j++){let t=j/M,rr=.15+.35*Math.pow(t,.72),z=t-.5;for(let i=0;i<=N;i++){let a=i/N*TAU,c=Math.cos(a),s=Math.sin(a);v.push(rr*c,rr*s,z,c,s,-.32,i/N,t);if(j<M&&i<N){let k=j*(N+1)+i;ii.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}}}return makeMesh(v,ii,mat);}function mouthRimMesh(mat){let v=[],ii=[],N=48,M=12;for(let i=0;i<=N;i++){let a=i/N*TAU;for(let j=0;j<=M;j++){let b=j/M*TAU,rr=.445+(.055+.012*Math.sin(a*13))*Math.cos(b)+.012*Math.cos(a*9);v.push(rr*Math.cos(a),rr*Math.sin(a),(.055+.009*Math.cos(a*11))*Math.sin(b),Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b),i/N,j/M);if(i<N&&j<M){let k=i*(M+1)+j;ii.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);}}}return makeMesh(v,ii,mat);}function rackMesh(){const mats={steel:addMat('rack_upright',[.12,.24,.34,1]),rail:addMat('rack_rail',[.75,.26,.055,1]),carton:addMat('rack_carton',[.48,.34,.19,1]),carton2:addMat('rack_carton2',[.32,.24,.16,1]),tape:addMat('rack_tape',[.68,.56,.37,1]),pallet:addMat('rack_pallet',[.22,.16,.10,1]),label:addMat('rack_label',[.75,.73,.63,1]),ink:addMat('rack_label_ink',[.09,.11,.12,1])};asset.mats[mats.steel].metal=.68;asset.mats[mats.steel].rough=.46;asset.mats[mats.rail].metal=.52;asset.mats[mats.rail].rough=.52;for(let k of ['carton','carton2','pallet'])asset.mats[mats[k]].rough=.88;
 for(let variant=0;variant<4;variant++){
 let groups={},frame={},local=null,origin=null;
 const emit=(groups,k,x,y,z,w,h,d)=>{let a=groups[k]||(groups[k]={v:[],ix:[]});for(let [n,u,v] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,-1,0]]]){let st=a.v.length/8;for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let q=n.map((n,l)=>(n+u[l]*i+v[l]*j)*.5);a.v.push(x+q[0]*w,y+q[1]*h,z+q[2]*d,...n,(i+1)/2,(j+1)/2);}a.ix.push(st,st+1,st+2,st,st+2,st+3);}};
 const box=(k,x,y,z,w,h,d)=>{emit(groups,k,x,y,z,w,h,d);if(local)emit(local,k,x-origin.x,y-origin.y,z-origin.z,w,h,d);else emit(frame,k,x,y,z,w,h,d);};
 const meshes=g=>Object.entries(g).flatMap(([k,a])=>makeMesh(a.v,a.ix,mats[k]));
 for(let x of [-.46,.46])for(let z of [-.4,.4])box('steel',x,1.47,z,.045,2.94,.06);
 for(let y of [.13,.94,1.76,2.57]){for(let z of [-.39,.39])box('rail',0,y,z,.97,.09,.055);box('pallet',0,y+.045,0,.91,.055,.74);}
 for(const spec of rackCartonSpecsV34(variant)){
  const {x,y,z,w,h,d,slot,material}=spec;origin=spec;local={};
  box(material,x,y+h/2,z,w,h,d);box('tape',x,y+.002+h,z,.055,.008,.65);
  for(let zf of [z-.328,z+.328]){box('tape',x,y+h*.70,zf,.10,.055,.006);box('label',x+.08,y+h*.35,zf,.11,.07,.008);for(let j=0;j<3;j++)box('ink',x+.08,y+h*.35+.018*(j-1),zf+Math.sign(zf-z)*.005,.076,.006,.002);}
  gpu['rackCartonV'+variant+'_'+slot]=meshes(local);local=null;origin=null;
 }
 gpu['rackFrameV'+variant]=meshes(frame);gpu['rackV'+variant]=meshes(groups);
 for(let k of ['rail','carton','carton2','tape']){asset.mats[mats[k]].emit=k==='rail'?[.025,.008,.001]:[.014,.010,.006];asset.mats[mats[k]].strength=.65;}
 }

}
function makeSecondaryMouthV21(){
 let skin=addMat('bio_shell',[.091,.068,.055,1]),inside=addMat('bio_dark',[.022,.017,.018,1]),rim=addMat('bio_fiber',[.135,.088,.065,1]),tooth=addMat('bio_bone',[.54,.49,.36,1]);asset.mats[skin].rough=.48;asset.mats[inside].rough=.55;asset.mats[rim].rough=.43;asset.mats[tooth].rough=.46;for(let id of [skin,inside,rim,tooth])asset.mats[id].tex=asset.materialV25.atlasIndex;
 let parts=[],N=64;function sweep(m,R,point,flip=false){let v=[],i=[];for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){let t=j/R,a=k/N*TAU,p=point(t,a),A=point(t+.0001,a),B=point(t,a+.0001),u=A.map((x,i)=>x-p[i]),w=B.map((x,i)=>x-p[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;let sign=(n[0]*p[0]+n[1]*p[1]<0?-1:1)*(flip?-1:1);v.push(...p,...n.map(x=>x/l*sign),5,1);if(j<R&&k<N){let q=j*(N+1)+k;i.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1);}}parts.push(...makeMesh(v,i,m));}
 const shape=(t,a)=>{let radius=.41+.47*Math.sin(Math.PI*.54*t),flute=1+.065*Math.sin(a*7+t*14)+.027*Math.sin(a*13-t*21);return [radius*flute*Math.cos(a),radius*.76*flute*Math.sin(a),t*.91];};
 sweep(skin,26,shape);
 sweep(inside,18,(t,a)=>{let r=.19+.54*t;return [r*Math.cos(a),.70*r*Math.sin(a),.25+.66*t];},true);
 sweep(rim,14,(t,a)=>{let b=t*TAU,r=.80+.10*Math.cos(b),wave=1+.038*Math.sin(a*9);return [r*wave*Math.cos(a),r*.76*wave*Math.sin(a),.91+.045*Math.sin(b)];});
 let v=[],i=[];for(let side of [-1,1])for(let k=0;k<12;k++){let a=side*(.19+(k+.5)/12*(Math.PI-.38)),c=Math.cos(a),s=Math.sin(a),base=[.747*c,.54*s,.925],tip=[.57*c,.37*s,1.03+.025*Math.sin(k*2.1)],o=v.length/8;
 for(let j=0;j<=5;j++)for(let h=0;h<=10;h++){let t=j/5,b=h/10*TAU,r=.058*(1-t)**.8+.004,x=base[0]+(tip[0]-base[0])*t+r*Math.cos(b),y=base[1]+(tip[1]-base[1])*t+r*.75*Math.sin(b),z=base[2]+(tip[2]-base[2])*t;v.push(x,y,z,Math.cos(b),Math.sin(b),.23,5,1);if(j<5&&h<10){let q=o+j*11+h;i.push(q,q+1,q+11,q+1,q+12,q+11);}}}
 parts.push(...makeMesh(v,i,tooth));gpu.secondaryMouthV21=parts;
}
const DRAWER_STYLE_V30={"office":"file","lab":"lab","specimen":"lab","cold":"lab","containment":"lab","medbay":"medical","surgery":"medical","decon":"medical","shelter":"medical","workshop":"tool","power":"tool","cooling":"tool","storage":"cargo","cargo":"cargo","logistics":"cargo","dock":"cargo","server":"control","comms":"control","control":"control","locker":"file","cafeteria":"medical","lobby":"file","observe":"file"},DRAWER_PALETTE_V30={"file":[[0.23,0.27,0.29],[0.42,0.45,0.45],[0.29,0.3,0.29]],"lab":[[0.19,0.29,0.31],[0.38,0.49,0.49],[0.1,0.23,0.24]],"medical":[[0.35,0.39,0.38],[0.58,0.61,0.56],[0.2,0.38,0.35]],"tool":[[0.14,0.16,0.17],[0.48,0.24,0.085],[0.26,0.19,0.12]],"cargo":[[0.19,0.22,0.17],[0.3,0.35,0.23],[0.44,0.34,0.13]],"control":[[0.1,0.15,0.2],[0.19,0.26,0.32],[0.15,0.35,0.44]]};

function storageProfileV32(s){
 let kind=s.r?.kind||'office',style=DRAWER_STYLE_V30[kind]||'file',type=kind==='cafeteria'?'kitchenlow':style==='file'?'desk':style==='lab'?'labbench':style==='tool'?'toolbench':style==='cargo'?'cases':style==='control'?'console':'medical';
 if(kind==='locker'||kind==='observe'||kind==='lobby')type='file';
 let xs=type==='kitchen'?[-.29,0,.29]:type==='desk'?[-.22,-.22,-.22]:type==='labbench'||type==='toolbench'?[.20,.20,.20]:[0,0,0];
 let ys=type==='cases'?[.18,.42,.66]:type==='medical'?[.20,.46,.72]:[.19,.405,.62];
 let width=type==='kitchen'?.265:type==='desk'||type==='labbench'||type==='toolbench'?.40:type==='cases'?.70:.60,depth=type==='cases'?.54:.40,height=type==='kitchen'?.34:type==='cases'||type==='medical'?.215:.18;
 return {type,style,xs,ys,width,depth,height};
}
function drawStorageV32(a,spot,rot,add){
 const p=storageProfileV32(spot),{type,style,xs,ys,width:w,depth:d,height:h}=p,body='drawer30_'+style+'_body',face='drawer30_'+style+'_face',trim='drawer30_'+style+'_trim',xx=spot.x,zz=spot.y-6.5;
 const part=(kind,x,y,z,W,H,D,slot=-1,pick=true)=>add(kind,xx+x*Math.cos(rot)+z*Math.sin(rot),zz-x*Math.sin(rot)+z*Math.cos(rot),rot,W,H*.72,D,y*.72,slot>=0?{drawerSpot:spot,drawerSlot:slot,pickSpot:spot}:pick?{pickSpot:spot}:{});
 const box=(k,x,y,z,W,H,D)=>part(k,x,y,z,W,H,D,-1);
 const work=type==='desk'||type==='labbench'||type==='toolbench';
 let cx=xs[0],top=ys[2]+h/2+.025,low=ys[0]-h/2-.025;
 if(type==='kitchen'){
  // Real lower worktop, backsplash and a separate three-bin overhead cabinet. Upper bins are searchable.
  box(body,0,.39,-.07,.91,.78,.58);box(trim,0,.805,-.05,.95,.065,.64);
  box(face,0,.38,.232,.84,.67,.035);box(trim,0,.10,.253,.83,.07,.027);
  for(let x of [-.22,.22])box('drawerhandle',x,.58,.265,.15,.028,.045);
  box(body,0,1.02,-.33,.91,.29,.05);box(body,0,1.355,-.10,.92,.035,.46);box(trim,0,.965,-.10,.92,.025,.46);box(body,0,1.16,-.315,.92,.38,.045);
  for(let x of [-.445,-.145,.145,.445])box(body,x,1.16,-.10,.024,.37,.43);
  box('drawer30_label',-.23,.848,-.12,.22,.02,.22);
 }else{
  const span=work?w+.06:w+.10,mid=(top+low)/2,hh=top-low;
  for(let sign of [-1,1])box(body,cx+sign*(span/2-.023),mid,0,.046,hh,d+.05);
  box(body,cx,mid,-d/2,span,hh,.04);box(trim,cx,low,0,span,.055,d+.05);
  if(work){
   let other=-Math.sign(cx)*.40;box(body,other,.40,0,.055,.78,.47);box(trim,0,.786,0,.94,.066,.58);box(body,0,.69,-.235,.90,.13,.035);
   if(type==='desk'){box('drawer30_label',.21,.828,.02,.24,.018,.21);box(trim,.20,1.01,-.17,.26,.30,.055);box(body,.20,.84,-.17,.07,.10,.12);}
   if(type==='labbench'){for(let i=0;i<3;i++){box(trim,-.26+i*.095,.895,-.12,.058,.14,.058);box('drawer30_label',-.26+i*.095,.978,-.12,.048,.028,.048);}box(body,-.28,.843,.065,.24,.055,.17);}
   if(type==='toolbench'){box(body,0,1.05,-.24,.90,.46,.045);for(let j=0;j<5;j++)box(trim,-.36+j*.17,1.07,-.20,.035,.23,.04);}
  }else{box(body,cx,top,0,span,.05,d+.05);if(type==='medical'){box(trim,0,.94,-.13,.64,.18,.14);box('drawer30_label',0,.94,-.05,.20,.08,.02);}if(type==='console'){box(body,0,.94,-.12,.69,.24,.28);box(trim,0,.95,.035,.55,.16,.027);for(let j=0;j<3;j++)box('drawer30_label',-.18+j*.18,.95,.054,.09,.035,.009);}}
 }
 for(let i=0;i<3;i++){let x=xs[i],y=ys[i],z=type==='kitchen'?-.10:0,front=z+d/2;
  if(type==='kitchen'){
   let hinge=x-w/2+.013,front=.132;
   const leaf=(kind,lx,ly,lz,W,H,D)=>add(kind,xx+lx*Math.cos(rot)+lz*Math.sin(rot),zz-lx*Math.sin(rot)+lz*Math.cos(rot),rot,W,H,D,ly,{swingSpotV33:spot,swingSlotV33:i,hingeV33:[hinge,front],pickSpot:spot});
   leaf(face,x,y,front,w-.017,.345,.034);
   leaf('drawerhandle',x+w*.29,y-.055,front+.031,.025,.115,.038);
   leaf(trim,x,y+.145,front+.019,w-.036,.019,.013);
   for(let hy of [y-.13,y+.13])box('drawerhandle',hinge,hy,front-.005,.022,.037,.026);
   continue;
  }
  part('drawertray',x,y-h*.40,z,w-.045,.027,d-.04,i);
  for(let s of [-1,1])part('drawertray',x+s*(w/2-.026),y-.015,z,.028,h*.72,d-.06,i);
  part('drawertray',x,y-.015,z-d/2+.025,w-.044,h*.72,.03,i);
  part(face,x,y,front,w-.015,h,.045,i);
  if(type==='cases'){for(let s of [-1,1]){part(trim,x+s*(w/2-.075),y,front+.025,.075,h*.8,.032,i);part('drawerhandle',x+s*(w/2-.075),y+.025,front+.05,.045,.055,.035,i);}part('drawerhandle',x,y+.02,front+.055,.24,.035,.05,i);}
  else if(type==='kitchen'){part('drawerhandle',x,y-.10,front+.043,.12,.028,.04,i);part(trim,x,y+.13,front+.024,w-.035,.027,.017,i);}
  else{part(trim,x,y+.048,front+.029,w*.68,.027,.018,i);part('drawerhandle',x,y-.015,front+.05,w*.42,.028,.045,i);part('drawer30_label',x+w*.30,y+.047,front+.044,.055,.024,.009,i);}
 }
 spot.rot=rot;
}

function initInteriorV30(){for(let [k,colors] of Object.entries(DRAWER_PALETTE_V30))for(let [i,name] of ['body','face','trim'].entries()){let key='drawer30_'+k+'_'+name,mat=addMat(key,[...colors[i],1]);asset.mats[mat].metal=i===2?.35:.42;asset.mats[mat].rough=i===2?.63:.55;gpu[key]=boxMesh(mat);}let m=addMat('drawer30_label',[.70,.69,.60,1]);asset.mats[m].rough=.86;gpu.drawer30_label=boxMesh(m);}
function drawStorageV30(a,spot,rot,add){
 const k=DRAWER_STYLE_V30[a.kind]||'file',body='drawer30_'+k+'_body',face='drawer30_'+k+'_face',trim='drawer30_'+k+'_trim',xx=spot.x,zz=spot.y-6.5;
 const part=(kind,x,y,z,w,h,d,moving=false,slot=-1)=>add(kind,xx+x*Math.cos(rot)+z*Math.sin(rot),zz-x*Math.sin(rot)+z*Math.cos(rot),rot,w,h,d,y,moving?{drawerSpot:spot,drawerSlot:slot,pickSpot:spot}:{pickSpot:spot});
 for(let side of [-1,1])part(body,side*.215,.40,0,.045,.80,.40);
 part(body,0,.78,0,.46,.05,.42);part(body,0,.40,-.19,.44,.80,.04);part(trim,0,.06,0,.45,.12,.40);
 const ys=[.19,.405,.62];
 for(let i=0;i<3;i++){let y=ys[i];
  part('drawertray',0,y-.065,0,.39,.025,.36,true,i);part(face,0,y,.185,.40,.18,.04,true,i);
  for(let side of [-1,1])part('drawertray',side*.185,y+.005,0,.025,.12,.35,true,i);part('drawertray',0,y+.005,-.17,.39,.12,.025,true,i);
  if(k==='tool'||k==='cargo'){part(trim,0,y+.045,.212,.35,.045,.023,true,i);part('drawerhandle',0,y+.045,.236,.26,.022,.035,true,i);part('drawer30_label',-.135,y-.038,.210,.085,.034,.009,true,i);}
  else if(k==='lab'||k==='medical'){part(trim,0,y+.04,.211,.34,.026,.017,true,i);part('drawerhandle',0,y-.015,.228,.18,.026,.04,true,i);part('drawer30_label',.126,y+.045,.226,.065,.023,.009,true,i);}
  else if(k==='control'){part(trim,-.135,y,.214,.08,.10,.021,true,i);for(let j=0;j<3;j++)part('drawerhandle',-.135,y+.027*(j-1),.229,.058,.007,.009,true,i);part('drawerhandle',.06,y+.015,.225,.16,.025,.05,true,i);}
  else{part('drawerhandle',0,y+.01,.225,.15,.027,.05,true,i);part(trim,0,y+.057,.213,.17,.04,.012,true,i);part('drawer30_label',0,y+.057,.221,.13,.025,.006,true,i);}
 }
 // Fixed top and side accents create recognizably different cabinets without changing their collision envelope.
 if(k==='medical'||k==='lab')part(trim,0,.808,0,.47,.025,.425);
 if(k==='tool'||k==='cargo')for(let s of [-1,1])part(trim,s*.215,.405,.21,.032,.68,.035);
 spot.rot=rot;
}


/* V35.1 architectural kit. Each module batches all pieces of the same material into one mesh. */
function initArchitectureV35(){
 const mats={};
 for(const [key,c,m,r,e] of [
 ['paint',[.23,.28,.32],.48,.58],['edge',[.37,.43,.47],.76,.31],['dark',[.045,.057,.065],.16,.83],['steel',[.31,.35,.38],.88,.27],['rubber',[.026,.031,.034],.03,.94],['blue',[.055,.18,.26],.54,.42],['yellow',[.61,.32,.04],.27,.56],['copper',[.34,.16,.075],.74,.40],['paper',[.63,.59,.47],0,.94],['ink',[.05,.065,.069],0,.92],['led',[.30,.61,.77],.04,.26,[.23,.60,.94]],['amber',[.78,.25,.025],.03,.36,[.7,.17,.018]]
 ]){const i=addMat('arch35_'+key,[...c,1]);Object.assign(asset.mats[i],{metal:m,rough:r,emit:e||[0,0,0],strength:e?1.4:1});mats[key]=i;}
 function kit(name,fn){
  const buffers={};function face(mat,ps,n){const q=buffers[mat]||(buffers[mat]={v:[],i:[]}),k=q.v.length/8;for(let j=0;j<ps.length;j++)q.v.push(...ps[j],...(Array.isArray(n[0])?n[j]:n),j%2,Math.floor(j/2)%2);for(let j=1;j<ps.length-1;j++)q.i.push(k,k+j,k+j+1);}
  function bevel(mat,x,y,z,w,h,d,b=.013){
   const X=w/2,Y=h/2,Z=d/2,cut=Math.min(b,X*.45,Y*.45,Z*.8),a=X-cut,c=Y-cut;
   const ring=(zz,k)=>[[-a,-Y+k], [a,-Y+k],[X-k,-c],[X-k,c],[a,Y-k],[-a,Y-k],[-X+k,c],[-X+k,-c]].map(p=>[p[0]+x,p[1]+y,zz+z]);
   const rs=[ring(-Z,cut),ring(-Z+cut,0),ring(Z-cut,0),ring(Z,cut)];
   face(mat,rs[0].slice().reverse(),[0,0,-1]);face(mat,rs[3],[0,0,1]);
   for(let l=0;l<3;l++)for(let j=0;j<8;j++){const k=(j+1)%8,P=[rs[l][j],rs[l][k],rs[l+1][k],rs[l+1][j]],u=P[1].map((v,i)=>v-P[0][i]),v=P[3].map((v,i)=>v-P[0][i]);face(mat,P,norm(cross(u,v)));}
  }
  function tube(mat,A,B,r,N=8){
   const d=norm(B.map((v,i)=>v-A[i])),u=norm(cross(d,Math.abs(d[1])>.92?[1,0,0]:[0,1,0])),v=norm(cross(d,u)),pt=(p,t)=>p.map((v0,i)=>v0+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));
   for(let j=0;j<N;j++){let a=j*TAU/N,b=(j+1)*TAU/N,na=u.map((q,i)=>q*Math.cos(a)+v[i]*Math.sin(a)),nb=u.map((q,i)=>q*Math.cos(b)+v[i]*Math.sin(b));face(mat,[pt(A,a),pt(B,a),pt(B,b),pt(A,b)],[na,na,nb,nb]);}
  }
  function bolt(x,y,z,r=.019){tube('steel',[x,y,z],[x,y,z+.018],r,6);bevel('steel',x,y,z+.015,r*1.65,r*1.65,.012,.003);bevel('dark',x,y,z+.019,r*.9,.004,.003,.001);}
  function panel(x,y,w,h,z=.042){bevel('dark',x,y,z-.018,w+.026,h+.026,.035,.012);bevel('paint',x,y,z,w,h,.053,.016);for(const dx of [-1,1])for(const dy of [-1,1])bolt(x+dx*(w/2-.055),y+dy*(h/2-.055),z+.032,.013);}
  fn({bevel,tube,bolt,panel});
  gpu[name]=Object.entries(buffers).flatMap(([k,q])=>makeMesh(q.v,q.i,mats[k]));
 }
 kit('arch35wall',({bevel:B,tube:T,bolt:V,panel:P})=>{
  P(0,.53,.91,.91);P(0,1.40,.91,.71);
  B('edge',0,.105,.071,.94,.075,.065);B('edge',0,1.845,.063,.94,.075,.062);
  B('rubber',0,1.00,.073,.88,.026,.035);
  for(const x of [-.35,.35])B('dark',x,.52,.078,.045,.65,.028);
  B('edge',0,.68,.082,.40,.035,.033);B('ink',0,1.60,.077,.27,.055,.015);
  for(let j=0;j<5;j++)B('paper',-.10+j*.05,1.60,.087,.015,.019,.004,.001);
 });
 kit('arch35service',({bevel:B,tube:T,bolt:V,panel:P})=>{
  P(0,.48,.91,.86);P(0,1.43,.91,.75);
  B('dark',0,1.34,.086,.78,.42,.06);B('edge',0,1.34,.12,.73,.37,.04);
  for(let j=0;j<7;j++)B('rubber',0,1.19+j*.045,.146,.62,.018,.019,.004);
  B('blue',-.12,.58,.116,.45,.39,.12);B('dark',-.12,.61,.185,.36,.22,.025);
  B('led',-.17,.65,.201,.22,.073,.008);B('amber',.01,.55,.202,.035,.035,.009);
  for(let j=0;j<3;j++)B('rubber',-.23+j*.085,.51,.204,.055,.025,.016);
  for(let x of [-.30,.08]){T('steel',[x,.4,.12],[x,.32,.12],.037,10);T('blue',[x,.32,.12],[x,.22,.12],.022,10);T('blue',[x,.22,.12],[x-.05,.15,.12],.022,10);T('blue',[x-.05,.15,.12],[x-.05,.03,.12],.022,10);}
  V(-.30,.75,.183);V(.05,.75,.183);
 });
 kit('arch35duct',({bevel:B,tube:T})=>{
  B('dark',0,0,0,2.96,.10,.30);B('edge',0,-.05,0,2.90,.055,.26);
  for(let x of [-1.42,1.42])B('steel',x,-.01,0,.085,.16,.34);
  for(let z of [-.095,.095]){T('steel',[-1.48,-.16,z],[1.48,-.16,z],.035,10);for(let x of [-1.43,0,1.43])T('edge',[x-.035,-.16,z],[x+.035,-.16,z],.048,10);}
  T('copper',[-1.48,-.23,0],[1.48,-.23,0],.017,8);
  for(let x of [-1.44,1.44])B('dark',x,.05,0,.06,.16,.39);
 });
 kit('arch35ceiling',({bevel:B})=>{
  B('edge',0,0,0,1.10,.065,1.20);B('dark',0,-.036,0,.99,.028,1.09);
  for(let j=0;j<6;j++)B('steel',0,-.052,-.37+j*.15,.78,.035,.042);
  for(let z of [-.47,.47])B('led',0,-.043,z,.68,.018,.045);
 });
 kit('arch35viewport',({bevel:B,bolt:V})=>{for(let x of [-1.39,1.39]){B('edge',x,.98,.035,.10,1.80,.085);B('rubber',x*.95,.98,.081,.048,1.64,.025);for(let y of [.25,.65,1.1,1.65])V(x,y,.085,.014);}for(let y of [.13,1.83]){B('edge',0,y,.035,2.80,.10,.085);B('rubber',0,y<1?y+.07:y-.07,.078,2.62,.037,.022);}});
 kit('arch35notes',({bevel:B})=>{
  B('dark',0,0,0,.53,.42,.045);B('paper',-.11,.035,.035,.24,.29,.008);
  B('paper',.13,-.035,.036,.17,.20,.008);B('yellow',-.11,.16,.044,.085,.026,.006);
  for(let j=0;j<6;j++)B('ink',-.11,.115-j*.032,.042,.15-(j%3)*.018,.006,.002,.001);
  for(let j=0;j<4;j++)B('ink',.13,.02-j*.035,.043,.11,.005,.002,.001);
 });
 kit('arch35tool',({bevel:B,tube:T})=>{
  B('dark',0,0,0,.53,.39,.04);B('yellow',0,.16,.04,.46,.035,.022);
  T('steel',[-.14,-.12,.05],[-.14,.11,.05],.021,10);
  T('steel',[-.14,.11,.05],[-.19,.15,.05],.018,8);T('steel',[-.14,.11,.05],[-.09,.15,.05],.018,8);
  T('rubber',[.03,-.14,.055],[.03,-.015,.055],.034,10);T('steel',[.03,-.015,.055],[.03,.14,.055],.012,8);
  B('blue',.17,-.06,.052,.07,.15,.06);
 });
}
function architectureSceneV35(r,add){
 const n=r.size,walk=(x,y)=>y>=0&&y<13&&x>=0&&x<n&&r.grid[y]?.[x]===0,high=x=>r.complex&&r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1],h=x=>high(x)?3.35:1.94;
 const deco={cosmeticV34:true,archDetailV35:true};
 if(r.complex){
  for(let y=0;y<13;y++)for(let x=0;x<n;x++){if(!walk(x,y))continue;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<n&&yy>=0&&yy<13&&r.grid[yy][xx]!==1)continue;
    const cx=x+.5+dx*.5-dx*.067,z=y-6+dy*.5-dy*.067,rot=dx?(-dx*Math.PI/2):(dy>0?Math.PI:0),service=(x*17+y*11+dx*3+dy*7)%7===0;
    add(service?'arch35service':'arch35wall',cx,z,rot,1,h(x)/1.94,1,0,deco);
    if((x*11+y*7+dx)%19===0)add('arch35notes',cx-dx*.105,z-dy*.105,rot,.65,.65,.65,1.12,deco);
    if((x*7+y*11+dy)%23===0)add('arch35tool',cx-dx*.11,z-dy*.11,rot,.7,.7,.7,.92,deco);
  }}
 }else{
  for(let x=0;x<n;x+=3)for(const side of [-1,1]){
   const a=r.rooms.find(a=>(a.y0===1?-1:1)===side&&x+1.5>=a.x0&&x+1.5<a.x1);
   if(!a){add('arch35viewport',x+1.5,side*1.42,side<0?0:Math.PI,1,1,1,0,deco);continue;}if(a.doorX===x+1)continue;
   for(let j=0;j<3;j++){const cx=x+j+.5;if(Math.abs(cx-a.doorX-.5)<.75)continue;
    const rot=side<0?0:Math.PI,z=side*1.42;
    add(j===1&&x%9===0?'arch35service':'arch35wall',cx,z,rot,1,.94,1,0,deco);
    if(j===0&&x%12===0)add('arch35notes',cx,z-side*.13,rot,.64,.64,.64,1.15,deco);
   }
  }
 }
 for(let x=1.5;x<n-1;x+=3){if(!walk(Math.floor(x),6)||r.lifts.some(q=>Math.abs(delta(q,x,n))<2.5))continue;for(let side of [-1,1]){const y=6+side;if(!walk(Math.floor(x),y))continue;add('arch35duct',x,side*1.0,0,1,1,1,h(x)-.09,deco);}if(Math.floor(x/3)%2===0)add('arch35ceiling',x,0,0,1,1,1,h(x)-.06,deco);}
}

function refineEquipmentV35(){for(const m of asset.mats){if(!m.name||/^bio_|crew|arch35_|sign_|rack_carton|rack_pallet/.test(m.name))continue;if(/glass|visor|window/i.test(m.name)){m.rough=Math.min(m.rough,.20);continue;}if(/chrome|steel|alumin|gunmetal|handle|hinge|metal|bolt|pipe|frame|trim/i.test(m.name)){m.metal=Math.max(m.metal,.68);m.rough=Math.min(.65,Math.max(.22,m.rough));}else if(/rubber|gasket|fabric|paper|foam/i.test(m.name)){m.metal=Math.min(m.metal,.05);m.rough=Math.max(m.rough,.78);}else if(/paint|panel|cabinet|case|wall/i.test(m.name)){m.rough=Math.max(.43,Math.min(.79,m.rough));}}}
function initExtras(){refineEquipmentV35();initArchitectureV35();rackMesh();initInteriorV30();initPropVisualV34();
 for(let [name,c,metal,lit] of [['doorpanelcase29',[.095,.12,.14,1],.60,false],['doorpanelface29',[.22,.25,.26,1],.32,false],['doorpanellamp29',[.77,.095,.055,1],0,true],['doorpanelstripe29',[.63,.59,.42,1],.1,false]]){let id=addMat(name,c,-1,lit);asset.mats[id].metal=metal;asset.mats[id].rough=.47;gpu[name]=boxMesh(id);}
 makeSecondaryMouthV21();for(let [k,c,metal] of [['drawersteel',[.10,.13,.16,1],.55],['drawerfront',[.19,.24,.28,1],.48],['drawertray',[.085,.105,.12,1],.45],['drawerhandle',[.48,.50,.51,1],.8],['itemmetal',[.53,.56,.59,1],.65],['itemblue',[.08,.42,.66,1],.25],['itemamber',[.63,.33,.08,1],.2],['itemred',[.57,.09,.12,1],.25],['jawdark',[.09,.055,.05,1],.08],['jawbone',[.52,.40,.27,1],.04]]){let i=addMat(k,c);asset.mats[i].metal=metal;gpu[k]=k.startsWith('jaw')?taperedJaw(i):boxMesh(i);}let steel=addMat('shaft_steel',[.055,.075,.09,1]);asset.mats[steel].metal=.65;asset.mats[steel].rough=.38;gpu.shaftbox=boxMesh(steel);let mi=addMat('mouth_cavity',[.025,.016,.019,1]);let mr=addMat('mouth_rim',[.26,.19,.15,1]);gpu.mouthcavity=openMouthMesh(mi);gpu.mouthrim=mouthRimMesh(mr);for(let [key,c,metal] of [['buildingwall',[.16,.20,.24,1],.55],['buildingfloor',[.095,.12,.15,1],.70],['buildingceil',[.10,.13,.16,1],.5],['terminalcase',[.12,.18,.21,1],.5],['terminalface',[.08,.55,.48,1],.1],['liftred',[1,.025,.015,1],.1]]){let j=addMat(key,c);asset.mats[j].metal=metal;asset.mats[j].rough=.4;gpu[key]=boxMesh(j);}let light=addMat('shaft_light',[.61,.79,.92,1],-1,true);gpu.shaftlight=boxMesh(light);let yellow=addMat('shaft_yellow',[.75,.36,.025,1],-1,true);gpu.shaftyellow=boxMesh(yellow);let m=addMat('guide_yellow',[.97,.56,.018,1],-1,true);let vv=[],ii=[];for(let j=0;j<=12;j++){let x=j/12;vv.push(x,0,-.5,0,1,0,x,0,x,0,.5,0,1,0,x,1);if(j<12){let k=j*2;ii.push(k,k+3,k+2,k,k+1,k+3);}}gpu.floorstripe=makeMesh(vv,ii,m);}
function makeSign(code,label,ring){let key='sign_'+code;if(signCache[key])return key;let c=document.createElement('canvas');c.width=1024;c.height=160;let ctx=c.getContext('2d');ctx.fillStyle={A:'#1d354b',B:'#6b4f17',C:'#5c1d1d',D:'#245540'}[ring];ctx.fillRect(0,0,1024,160);ctx.strokeStyle='#edf7ff';ctx.lineWidth=8;ctx.strokeRect(11,11,1002,138);ctx.fillStyle='#f0f6ff';ctx.font='600 64px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(code+'  '+label,512,82,960);let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);let tex=textures.push(t)-1,m=addMat(key,[1,1,1,1],tex,true);gpu[key]=makeMesh([-.5,-.5,0,0,0,1,0,1, .5,-.5,0,0,0,1,1,1, .5,.5,0,0,0,1,1,0, -.5,.5,0,0,0,1,0,0],[0,1,2,0,2,3],m);signCache[key]=true;return key;}
let quality=1,pitch=0,crouchY=.82,probeKey='',probeFace=0,probeReady=false,probePos=[0,0,0],probeX=[1,0,0],probeY=[0,1,0],probeBox=[9,1.1,1.5],probeTarget=null,probeFront=0,probeCubes=[];
const faceDirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],faceUps=[[0,-1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,-1,0],[0,-1,0]];
const cubeSize=128,cubeFB=gl.createFramebuffer(),cubeDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,cubeDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,cubeSize,cubeSize);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,cubeDepth);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
for(let j=0;j<2;j++){let t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);for(let k=0;k<6;k++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,gl.RGBA,cubeSize,cubeSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeCubes.push(t);}
function cubePerspective(){let n=.035,f=65;return new Float32Array([1,0,0,0,0,1,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
let infectedDetailLabel='',lodHistoryV28=new Map();
function selectInfectedLOD(o){if(!/^infected[1-5]$/.test(o.k))return;let base=o.k,d=Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5)),key=p.f+':'+base+':'+quality+':'+mode,forced=!!scare||mode==='lab',level=lodV28(d,lodHistoryV28.get(key),quality,forced),model=level?base+'L'+level:base;lodHistoryV28.set(key,level);if(gpu[model]){o.k=model;infectedDetailLabel='LOD'+level+' · '+asset.infectedLOD[base][level].toLocaleString()+' tris';}}
function expandRackObjectsV34(objects,ring,nearX,nearY,forPicking){
 const out=[];
 for(const o of objects){
  const rack=o.rackRefV34,boxes=rack?.cartonsV34;
  if(!boxes?.length||(!boxes.some(b=>b.age>=0)&&!(forPicking&&dist(nearX,nearY,rack.x,rack.y,ring.size)<3.8))){out.push(o);continue;}
  out.push({...o,k:'rackFrameV'+rack.variant,rackRefV34:null});
  for(const b of boxes){
   const q=cratePoseV34(b);
   out.push({k:'rackCartonV'+b.variant+'_'+b.slot,x:q.x,z:q.y-6.5,y:q.bottom,rot:0,sc:[rack.len,1,1],crateV34:b});
  }
 }
 return out;
}
function raySceneV35(objects,ring){const candidates=[];for(const o of objects){if(o.cosmeticV34||o.exterior||o.liftPod||o.infected||o.doorRoom||o.crateV34||o.motion||o.drawerSpot||o.cabSpot||!asset.models[o.k])continue;const m=asset.models[o.k];if(/^(room_|wall_|corr_|wheel_|hub|building|floor|lift|sign_|arch35)/.test(o.k))continue;const dx=delta(o.x,p.x,ring.size),dz=o.z-(p.y-6.5),d=Math.hypot(dx,dz);if(d>6.5)continue;const w=(m.max[0]-m.min[0])*o.sc[0],h=(m.max[1]-m.min[1])*o.sc[1],dep=(m.max[2]-m.min[2])*o.sc[2];if(w<.1||h<.18||dep<.1||w>4||dep>4)continue;let co=Math.cos(o.rot),si=Math.sin(o.rot),xs=[],zs=[];for(const xx of [m.min[0],m.max[0]])for(const zz of [m.min[2],m.max[2]]){xs.push(o.x+co*xx*o.sc[0]+si*zz*o.sc[2]);zs.push(o.z-si*xx*o.sc[0]+co*zz*o.sc[2]);}let y0=o.y+m.min[1]*o.sc[1],y1=o.y+m.max[1]*o.sc[1];if(![...xs,...zs,y0,y1].every(Number.isFinite))continue;const inset=.025;candidates.push({d,lo:[Math.min(...xs)+inset,y0+inset,Math.min(...zs)+inset,0],hi:[Math.max(...xs)-inset,y1-inset,Math.max(...zs)-inset,0]});}candidates.sort((a,b)=>a.d-b.d);const selected=candidates.slice(0,quality===1&&perfV28.level===0?20:10),lo=new Float32Array(96),hi=new Float32Array(96);selected.forEach((q,i)=>{lo.set(q.lo,i*4);hi.set(q.hi,i*4);});i1('rayCountV35',selected.length);gl.uniform4fv(U['rayMinV35[0]'],lo);gl.uniform4fv(U['rayMaxV35[0]'],hi);}
function renderObjects(objects){let glass=[];gl.disable(gl.BLEND);gl.depthMask(true);for(let o of objects)if(!o.doorRoom||!o.doorRoom.broken)for(let part of detailMeshV34(o)){if(asset.mats[part.mat].col[3]<.8)glass.push([o,part]);else drawPart(o,part);}gl.enable(gl.BLEND);gl.colorMask(true,true,true,false);gl.depthMask(false);for(let [o,part] of glass)drawPart(o,part);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);}
function setCamera(eye,f,up,proj){gl.uniformMatrix4fv(U.VP,false,multiply(proj,view(eye,f,up)));v3('cam',eye);v3('forward',f);}
const skyV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const skyF=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform vec3 eye,front,right,up;uniform vec2 focal;uniform sampler2D earthMap,starMap,sunMap;uniform vec3 photoReady;
vec2 sphereUV35(vec3 n){return vec2(fract(atan(n.z,n.x)/6.2831853+.5),acos(clamp(n.y,-1.,1.))/3.14159265);}
float hash(vec3 a){return fract(sin(dot(a,vec3(127.1,311.7,74.7)))*43758.5453);}float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return no(p)*.52+no(p*2.05)*.25+no(p*4.2)*.13+no(p*8.4)*.067+no(p*16.8)*.033;}
void main(){vec2 xy=(uv*2.-1.)/focal;vec3 d=normalize(front+right*xy.x+up*xy.y);vec3 col=vec3(.003,.006,.014);vec3 star=d*185.;vec3 cell=floor(star);vec3 f=fract(star)-.5;float rnd=hash(cell);float spark=pow(max(0.,1.-length(f)*2.1),8.)*step(.978,rnd);col+=spark*vec3(.8,.87,1.)*(.7+hash(cell+7.)*1.8);col+=vec3(.015,.020,.035)*pow(fb(d*4.),3.);if(photoReady.y>.5){vec3 st=texture(starMap,sphereUV35(d)).rgb;col=pow(st,vec3(1.6))*.62+spark*.22;}vec3 sd=normalize(vec3(-.48,.72,-.52));float sunCos=dot(d,sd);float sunA=acos(clamp(sunCos,-1.,1.));col+=vec3(1.,.78,.47)*(.024*exp(-sunA*12.)+.22*exp(-sunA*95.));if(sunA<.012){vec3 sr=normalize(cross(sd,vec3(0.,0.,1.))),su=normalize(cross(sr,sd));vec2 uvSun=vec2(dot(d,sr),-dot(d,su))/.024*.92+.5;vec3 solar=photoReady.z>.5?texture(sunMap,uvSun).rgb:vec3(1.,.88,.63);col=mix(col,solar*1.6,(1.-smoothstep(.0105,.012,sunA)));}
vec3 ctr=vec3(18.,-31.,165.);float R=91.;vec3 oc=eye-ctr;float b=dot(oc,d),c=dot(oc,oc)-R*R,h=b*b-c;float atR=R*1.038;float ah=b*b-dot(oc,oc)+atR*atR;if(ah>0.&&b<0.)col+=vec3(.055,.28,.69)*pow(clamp(ah/(atR*atR-R*R),0.,1.),.55)*.38;if(h>0.&&b<0.){float t=-b-sqrt(h);vec3 n=normalize(eye+d*t-ctr);vec3 q=n*4.3+vec3(7.3,2.,-3.1);float land=fb(q)+.11*no(q*2.1);float coast=smoothstep(.46,.51,land);float mountain=no(q*8.);vec3 water=mix(vec3(.015,.070,.17),vec3(.035,.23,.39),smoothstep(.37,.51,land));vec3 ground=mix(vec3(.08,.23,.10),vec3(.35,.29,.13),smoothstep(.45,.75,land+mountain*.17));ground=mix(ground,vec3(.42,.39,.31),smoothstep(.7,.9,mountain));vec3 earth=mix(water,ground,coast);float ice=smoothstep(.77,.96,abs(n.y)+.05*no(q*6.));earth=mix(earth,vec3(.74,.84,.88),ice);float cloud=smoothstep(.53,.68,fb(q*2.8+vec3(11.,5.,2.))+.06*no(q*21.));if(photoReady.x>.5){vec3 en=normalize(vec3(n.x,n.z,-n.y));vec3 obs=texture(earthMap,sphereUV35(en)).rgb;earth=pow(obs,vec3(1.65))*.94+vec3(.012,.025,.045);coast=smoothstep(.02,.16,obs.g-obs.b+.05);}earth=mix(earth,vec3(.78,.84,.90),cloud*.70);vec3 sun=normalize(vec3(-.48,.72,-.52));float light=smoothstep(-.12,.88,dot(n,sun));float rim=pow(1.-max(0.,dot(n,-d)),3.);col=earth*(.12+.92*light)+vec3(.08,.33,.72)*rim*(.25+.6*light);col+=vec3(.35,.23,.09)*step(.76,no(q*49.))*coast*(1.-light)*.10;}
outColor=vec4(pow(clamp(col,0.,1.),vec3(.72)),1.);}`;
const skyProg=gl.createProgram();gl.attachShader(skyProg,shader(gl.VERTEX_SHADER,skyV));gl.attachShader(skyProg,shader(gl.FRAGMENT_SHADER,skyF));gl.linkProgram(skyProg);if(!gl.getProgramParameter(skyProg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProg));const skyVAO=gl.createVertexArray();
// NASA/Goddard SVS: Blue Marble 2915, Deep Star Maps 3895, SDO/HMI 3897. Optional textures, deterministic procedural fallback.
const spacePhotoV35=[{name:'earth',unit:6},{name:'stars',unit:7},{name:'sun',unit:8}].map(q=>{const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,q.name==='sun'?gl.CLAMP_TO_EDGE:gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const item={...q,tex,ready:0};const im=new Image();im.onload=()=>{try{gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);item.ready=1;}catch(e){console.warn('Space image fallback',q.name,e);}};im.onerror=()=>console.warn('Space image unavailable',q.name);im.src='/space-photo/'+q.name;return item;});gl.activeTexture(gl.TEXTURE0);
function drawSky(eye,f,up,proj){gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProg);for(const [i,q] of spacePhotoV35.entries()){gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.uniform1i(gl.getUniformLocation(skyProg,['earthMap','starMap','sunMap'][i]),q.unit);}gl.uniform3fv(gl.getUniformLocation(skyProg,'photoReady'),spacePhotoV35.map(q=>q.ready));gl.activeTexture(gl.TEXTURE0);let rr=norm(cross(f,up)),uu=norm(cross(rr,f));for(let [k,v] of Object.entries({eye,front:f,right:rr,up:uu}))gl.uniform3fv(gl.getUniformLocation(skyProg,k),v);gl.uniform2f(gl.getUniformLocation(skyProg,'focal'),proj[0],proj[5]);gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.useProgram(prog);}
function exteriorObjects(R){return [{k:'wheel_A',x:10,y:R+5,z:-83,rot:0,sc:[.88,.88,.88],flat:1,exterior:true},{k:'wheel_A',x:-22,y:R+15,z:91,rot:0,sc:[.62,.62,.62],flat:1,exterior:true},{k:'hub',x:10,y:R+5,z:-83,rot:0,sc:[.62,.62,.62],flat:1,exterior:true}];}
function updateProbe(ring,R){let inside=roomAt(p),x=inside?(inside.x0+inside.x1)/2:Math.floor(p.x/6)*6+3,z=inside?(inside.y0+inside.y1+1)/2-6.5:0,key=p.f+':'+x+':'+z+':'+stage+':'+unlocked.size+':'+doorVersion;if(key!==probeKey){probeKey=key;probeFace=0;let a=ring.complex?0:x/R;probeTarget={x,z,pos:world(x,z,.86,R),t:[Math.cos(a),Math.sin(a),0],u:[-Math.sin(a),Math.cos(a),0],half:inside?[4.2,1.25,2.4]:[9,1.1,1.5]};}if(probeFace>=6)return;const clock=performance.now();if(clock-(updateProbe.lastV34||0)<115)return;updateProbe.lastV34=clock;let dest=probeCubes[1-probeFront];gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+probeFace,dest,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace=6;return;}gl.viewport(0,0,cubeSize,cubeSize);gl.clearColor(.015,.023,.038,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);i1('reflectOn',0);i1('capturePass',1);i1('flashOn',0);if(!ring.complex)drawSky(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());setCamera(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());renderObjects(expandRackObjectsV34(nearbySceneV34(p.f,probeTarget.x,18).filter(o=>!(o.vault&&unlocked.size===4)),ring,p.x,p.y,false));gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace++;if(probeFace===6){probeFront=1-probeFront;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeReady=true;probePos=probeTarget.pos;probeX=probeTarget.t;probeY=probeTarget.u;probeBox=probeTarget.half;}}
// Full-screen post-processing: soft multi-tap bloom around practical lamps, subtle vignette.
const postV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const postF=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform sampler2D image,focusMask;uniform vec2 pixel;uniform int hasFocus;uniform float atmosphereTime,atmosphereStrength;uniform sampler2D sceneDepth;uniform vec2 projectionScale;uniform int cinemaQuality; 
float depthAt(vec2 q){float z=texture(sceneDepth,q).r*2.-1.;return .07*450./(450.+.035-z*(450.-.035));}
vec3 viewAt(vec2 q,float z){return vec3((q*2.-1.)/projectionScale*z,-z);}
vec2 projectAt(vec3 q){return .5+.5*q.xy*projectionScale/max(.035,-q.z);}
bool onScreen(vec2 q){return all(greaterThan(q,vec2(.003)))&&all(lessThan(q,vec2(.997)));}
void main(){vec4 source=texture(image,uv);vec3 c=source.rgb;float z=depthAt(uv);if(cinemaQuality>0&&z<60.){vec3 pos=viewAt(uv,z);vec3 px=viewAt(uv+vec2(pixel.x,0.),depthAt(uv+vec2(pixel.x,0.)));vec3 py=viewAt(uv+vec2(0.,pixel.y),depthAt(uv+vec2(0.,pixel.y)));vec3 N=normalize(cross(px-pos,py-pos)+vec3(0.,0.,1e-7));if(N.z<0.)N=-N;float occ=0.,weight=0.;vec3 bounce=vec3(0.);float radius=clamp(.20/z*projectionScale.y/pixel.y,2.,32.);for(int j=0;j<8;j++){float a=float(j)*.785398;vec2 o=vec2(cos(a),sin(a))*pixel*radius;for(int k=1;k<=2;k++){vec2 q=uv+o*float(k)*.5;float zz=depthAt(q);vec3 D=viewAt(q,zz)-pos;float len=length(D);if(onScreen(q)&&len>.012&&len<.48){float w=1.-smoothstep(.04,.48,len);float facing=max(0.,dot(N,D/len)-.10);occ+=facing*w;bounce+=texture(image,q).rgb*facing*w;weight+=1.;}}}c*=1.-min(.32,occ/max(4.,weight)*.85);c+=bounce/max(4.,weight)*.11*(1.-clamp(max(c.r,max(c.g,c.b)),0.,1.));if(cinemaQuality>1&&source.a<.99&&source.a>.04&&z<22.&&length(px-pos)<.35&&length(py-pos)<.35){vec3 ray=normalize(reflect(normalize(pos),N));vec3 start=pos+N*.035;float stepLen=.09;for(int i=0;i<20;i++){vec3 p=start+ray*stepLen;vec2 q=projectAt(p);if(p.z>-.05||!onScreen(q))break;float dz=depthAt(q);float gap=-p.z-dz;if(gap>=0.&&gap<.12+stepLen*.04&&stepLen>.17&&abs(dz-z)>.025){float edgeFade=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));float fresnel=.18+.82*pow(1.-abs(dot(N,normalize(-pos))),5.);float reflectivity=(1.-source.a)*edgeFade*fresnel*.48;c=mix(c,texture(image,q).rgb,reflectivity);break;}if(gap>.35+stepLen*.08)break;stepLen=stepLen*1.20+.035;}}}vec3 glow=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5235988;vec2 d=vec2(cos(a),sin(a))*pixel;vec3 b=texture(image,uv+d*4.).rgb;vec3 e=texture(image,uv+d*11.).rgb;glow+=max(b-vec3(.67),0.)*.075+max(e-vec3(.78),0.)*.045;}c+=glow*.62;vec2 ap=uv*vec2(86.,48.)+vec2(-atmosphereTime*.055,atmosphereTime*.085);vec2 ac=floor(ap);float ar=fract(sin(dot(ac,vec2(12.9898,78.233)))*43758.5453);float mote=exp(-length(fract(ap)-vec2(.32+.22*ar,.35))*44.)*step(.985,ar);c+=vec3(.60,.73,.81)*mote*atmosphereStrength*smoothstep(.16,.65,dot(c,vec3(.299,.587,.114)))*.24;float vign=1.-.15*pow(length((uv-.5)*vec2(1.1,1.)),1.4);float edge=0.;if(hasFocus==1){float here=texture(focusMask,uv).r;for(int i=0;i<8;i++){float a=float(i)*.785398;edge=max(edge,texture(focusMask,uv+vec2(cos(a),sin(a))*pixel*2.6).r);}edge=max(0.,edge-here);}outColor=vec4(mix(c*vign,vec3(1.,.80,.05),edge),1.);}`;
const post=gl.createProgram();gl.attachShader(post,shader(gl.VERTEX_SHADER,postV));gl.attachShader(post,shader(gl.FRAGMENT_SHADER,postF));gl.linkProgram(post);if(!gl.getProgramParameter(post,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(post));const postUniforms=Object.fromEntries(['image','focusMask','hasFocus','pixel','atmosphereTime','atmosphereStrength','sceneDepth','projectionScale','cinemaQuality'].map(k=>[k,gl.getUniformLocation(post,k)]));const postFB=gl.createFramebuffer(),postTex=gl.createTexture(),postDepth=gl.createTexture();let postW=0,postH=0,postOK=false;const postVAO=gl.createVertexArray(),pickFB=gl.createFramebuffer(),pickTex=gl.createTexture(),pickDepth=gl.createRenderbuffer(),maskFB=gl.createFramebuffer(),maskTex=gl.createTexture();let pickOK=false,maskOK=false;
function setupPick(){gl.bindTexture(gl.TEXTURE_2D,pickTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindRenderbuffer(gl.RENDERBUFFER,pickDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,pickFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pickTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,pickDepth);pickOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}setupPick();
// Asynchronous one-pixel readback. Never stall the frame waiting for the GPU.
const focusReadBufferV34=gl.createBuffer(),focusPixelV34=new Uint8Array(4);
let focusJobV34=null,focusNextV34=0,focusEpochV34=-1,focusPositionV34=null;
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,focusReadBufferV34);gl.bufferData(gl.PIXEL_PACK_BUFFER,4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
function focusValidV34(v){return v&&v.epoch===sceneEpochV34&&v.floor===p.f&&performance.now()-v.time<360&&Math.abs(delta(p.a,v.a,TAU))<.065&&Math.abs(pitch-v.pitch)<.065&&dist(p.x,p.y,v.x,v.y,rings[p.f].size)<.28;}
function focusPass(objects,ring,eye,f,up,projection,w,h,disabled){
 const now=performance.now();if(focusEpochV34!==sceneEpochV34){focused=null;focusPositionV34=null;focusEpochV34=sceneEpochV34;}
 if(focusJobV34){const job=focusJobV34,status=gl.clientWaitSync(job.sync,0,0);
  if(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,focusReadBufferV34);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,focusPixelV34);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteSync(job.sync);focusJobV34=null;
   if(!disabled&&running&&focusValidV34(job)){focused=job.lookup[focusPixelV34[0]+256*focusPixelV34[1]]||null;focusPositionV34=job;focusTime=job.time;focusFloor=job.floor;focusAngle=job.a;focusPitch=job.pitch;}
  }else if(status===gl.WAIT_FAILED||now-job.time>1000){gl.deleteSync(job.sync);focusJobV34=null;}
 }
 if(disabled||!running||!pickOK){focused=null;focusPositionV34=null;return;}
 if(!focusValidV34(focusPositionV34))focused=null;
 const lookup=[null],refs=new Map(),groups=new Map(),ids=new Map(),near=[];
 for(const o of objects){
  if(o.cosmeticV34||o.doorRoom?.broken)continue;
  const dx=delta(o.x,p.x,ring.size),dy=o.z-(p.y-6.5);if(Math.abs(dx)>12||Math.abs(dy)>9)continue;
  const B=asset.models[o.k],rx=B?Math.max(Math.abs(B.min[0]),Math.abs(B.max[0]))*o.sc[0]:Math.abs(o.sc[0]),rz=B?Math.max(Math.abs(B.min[2]),Math.abs(B.max[2]))*o.sc[2]:Math.abs(o.sc[2]);
  if(Math.hypot(dx,dy)>3.1+Math.hypot(rx,rz))continue;near.push(o);
  const ref=focusRef(o,ring);if(!ref||dist(p.x,p.y,ref.x,ref.y,ring.size)>(ref.type==='crate34'?2.35:2.05))continue;
  if(!refs.has(ref.key)){refs.set(ref.key,lookup.length);lookup.push(ref);groups.set(ref.key,[]);}ids.set(o,refs.get(ref.key));groups.get(ref.key).push(o);
 }
 if(lookup.length===1){focused=null;return;}
 if(!focusJobV34&&(now>=focusNextV34||pendingEV34)){
  focusNextV34=now+65;gl.bindFramebuffer(gl.FRAMEBUFFER,pickFB);gl.viewport(0,0,1,1);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DITHER);let narrow=new Float32Array(projection);narrow[0]*=w;narrow[5]*=h;setCamera(eye,f,up,narrow);i1('pickPass',1);
  for(const o of near){const id=ids.get(o)||0;v3('pickColor',[(id&255)/255,((id>>8)&255)/255,0]);for(const part of gpu[o.k]||[])if(asset.mats[part.mat].col[3]>=.8)drawPart(o,part);}
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,focusReadBufferV34);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(sync)focusJobV34={sync,lookup,epoch:sceneEpochV34,time:now,floor:p.f,a:p.a,pitch,x:p.x,y:p.y};gl.enable(gl.DITHER);i1('pickPass',0);setCamera(eye,f,up,projection);
 }
 const group=focused&&groups.get(focused.key);if(!group)focused=null;
 if(group&&postOK&&maskOK){gl.bindFramebuffer(gl.FRAMEBUFFER,maskFB);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);i1('pickPass',1);v3('pickColor',[1,1,1]);for(const o of group)for(const part of gpu[o.k]||[])if(asset.mats[part.mat].col[3]>=.8)drawPart(o,part);i1('pickPass',0);gl.depthFunc(gl.LESS);gl.depthMask(true);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,postOK?postFB:null);gl.viewport(0,0,w,h);
}


function resizePost(w,h){if(w===postW&&h===postH)return;postW=w;postH=h;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,postTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,postDepth);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,postFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,postTex,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,postDepth,0);postOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,maskTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,maskFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,maskTex,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,postDepth,0);maskOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
let liftWarnLast=0;
function threatLift(ring,x){let l=m?.lift;return mode!=='hunter'&&l&&l.ix===ring.lifts.indexOf(x)&&(l.to===p.f||l.from===p.f)&&l.t<6.1?l:null;}
function liftDoors(x,op,warn=null){let a=[];for(let side of [-1,1])for(let leaf of [-1,1])a.push({k:'liftdoor',x:x+side*.713,y:.006,z:leaf*(.2325+op*.49),rot:leaf<0?Math.PI:0,sc:[.62,.60,.62]});if(warn){let j=Math.sin(warn.t*24)*.016;for(let o of a){o.x+=j;o.y+=Math.abs(j)*.5;}let pulse=.65+.35*Math.sin(warn.t*9);for(let side of [-1,1])a.push({k:'liftred',x:x+side*.76,y:1.59,z:0,rot:Math.PI/2,sc:[.35,.065,.04],alertLight:pulse});}return a;}
function shaftObjects(x,ride){let a=[];const o=(k,xx,y,z,sx,sy,sz)=>a.push({k,x:xx,y,z,rot:0,sc:[sx,sy,sz]});let phase=liftProgress()*24*(ride.to>ride.from?1:-1);for(let s of [-1,1]){o('shaftbox',x,1.3,s*1.55,3.8,8,.24);o('shaftbox',x+s*1.9,1.3,0,.24,8,3.2);for(let i=-5;i<=5;i++){let y=i*1.0+((phase%1)+1)%1;for(let q of [-1,1]){o('shaftbox',x,y,s*1.43,3.65,.10,.16);o('shaftlight',x+q*.73,y+.19,s*1.39,.13,.43,.06);o('shaftyellow',x+s*1.76,y,q*.92,.07,.075,.45);}}}return a;}
let animClock=0,labDuck=false;
document.addEventListener("keydown",e=>{if(mode==="lab"&&started&&e.code==="KeyJ"&&!e.repeat){labDuck=!labDuck;say(labDuck?"감염체 숙이기 테스트":"감염체 일어서기 테스트");}});
function doorDuck(o,ring){if(o.lift)return 1;let v=0;for(const a of ring.rooms){const dx=Math.abs(delta(o.x,a.doorX+.5,ring.size)),dy=Math.abs(o.y-(a.doorY+.5));let d=Math.max(dx*1.4,dy);v=Math.max(v,1-ease((d-.82)/1.38));}for(const x of ring.lifts){let d=Math.hypot(delta(o.x,x,ring.size),o.y-6.5);v=Math.max(v,1-ease((d-.75)/1.18));}return v;}
function smoothPose(o,dt,remote=false){let a=o.pose;if(!a||a.f!==o.f||Math.abs(delta(o.x,a.x,rings[o.f].size))>5||Math.abs(o.y-a.y)>5)a=o.pose={f:o.f,x:o.x,y:o.y,heading:o.heading??o.a??0,gait:o.gait||0,move:0,duck:doorDuck(o,rings[o.f]),attack:0,jumpZ:o.jumpZ||0};let r=rings[o.f],k=1-Math.exp(-dt*19),kk=1-Math.exp(-dt*12);a.x=remote?wrap(a.x+delta(o.x,a.x,r.size)*k,r.size):o.x;a.y=remote?a.y+(o.y-a.y)*k:o.y;a.heading+=delta(o.heading??o.a??0,a.heading,TAU)*k;a.gait+=( (o.gait||0)-a.gait)*k;a.move+=((o.stun>0?0:o.moving||0)-a.move)*kk;a.duck+=((mode==='lab'&&labDuck?1:doorDuck({...o,x:a.x,y:a.y},r))-a.duck)*(1-Math.exp(-dt*13));a.jumpZ+=( (o.jumpZ||0)-(a.jumpZ||0))*k;a.attack+=((o.wind>0?Math.min(1,Math.max(0,o.wind*4)):0)-a.attack)*(1-Math.exp(-dt*15));return a;}

function itemObjects(s,now=performance.now()/1000){let id=s.item,rot=s.rot||0,op=s.kind==='drawer'?ease(s.anims?.[s.itemSlot||0]||0)*drawerTravelV34(s.itemSlot||0):0,profile=s.kind==='drawer'?storageProfileV32(s):null,slot=s.itemSlot||0,offset=profile?profile.xs[slot]:0,depthOffset=profile?.type==='kitchen'?.015:0,slide=profile?.type==='kitchen'?0:op,y=profile?.type==='kitchen'?1.022:profile?(profile.ys[slot]-profile.height*.40)*.72+.025:.08,x=s.x+Math.sin(rot)*(slide+depthOffset)+Math.cos(rot)*offset,z=s.y-6.5+Math.cos(rot)*(slide+depthOffset)-Math.sin(rot)*offset,a=[];const q=(k,dx,dy,dz,w,h,d)=>a.push({k,x:x+dx*Math.cos(rot)+dz*Math.sin(rot),z:z-dx*Math.sin(rot)+dz*Math.cos(rot),y:y+dy,rot,sc:[w,h,d],pickSpot:s,pickItem:true});const types={key:['pickupKeyV34',.18,.022,.13],hammer:['pickupHammerV34',.15,.085,.23],crowbar:['pickupBarV34',.13,.045,.26],pistol:['pickupDeviceV34',.12,.075,.21],crossbow:['pickupCrossbowV34',.23,.075,.24],tranq:['pickupInjectorV34',.07,.065,.19],stab:['pickupInjectorV34',.075,.065,.17]};const [kind,w,h,d]=types[id]||['pickupCapsuleV34',.075,.075,.17];let progress=1;if(s.kind==='drawer')progress=Math.max(0,((s.anims?.[slot]||0)-.25)/.75);else if(s.kind==='floor'){if(s.revealItemV34!==s.item){s.revealItemV34=s.item;s.revealAtV34=now;}progress=Math.min(1,(now-s.revealAtV34)/.38);}const pose=revealPoseV34(progress);q(kind,0,h*.5+pose.rise,0,w*pose.scale,h*pose.scale,d*pose.scale);a[0].rot+=pose.turn;return a;}
function monsterLiftOpen(l){return l.arrived?ease((l.t-(net?.entered?4.45:5))/1.05):1-ease(l.t/1.05);}
// Presentation-only interpolation: never change authoritative collision/interaction coordinates.
let viewPoseV34=null;
function viewPositionV34(dt,ring){
 if(!net?.entered||scare||medWake||cabState||liftRide){viewPoseV34=null;return p;}
 let v=viewPoseV34,dx=v?delta(p.x,v.x,ring.size):0,dy=v?p.y-v.y:0;
 if(!v||v.f!==p.f||v.epoch!==sceneEpochV34||Math.hypot(dx,dy)>.75){viewPoseV34={f:p.f,x:p.x,y:p.y,epoch:sceneEpochV34};return viewPoseV34;}
 const k=1-Math.exp(-dt*25);let x=wrap(v.x+dx*k,ring.size),y=v.y+dy*k;
 if(dist(x,y,p.x,p.y,ring.size)>.22){const a=Math.atan2(dy,dx);x=wrap(p.x-Math.cos(a)*.22,ring.size);y=p.y-Math.sin(a)*.22;}
 if(solid(p.f,x,y,mode==='hunter',p.jumpZ||0)){x=p.x;y=p.y;}
 v.x=x;v.y=y;return v;
}
function render3D(){if(!asset||!scene.length)return;let now=performance.now()/1000,dt=Math.min(.10,Math.max(.001,now-(animClock||now-.016)));animClock=now;let adaptive=mode==="lab"?1:scalesV28[perfV28.level],ratio=Math.min(devicePixelRatio,[1,1.5,.72][quality],[1440,1920,1024][quality]/innerWidth)*adaptive,w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}resizePost(w,h);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);let ring=rings[p.f],viewP=storyCameraV35(viewPositionV34(dt,ring)),R=ring.complex?100000:ring.size/TAU,a=ring.complex?0:viewP.x/R,up=[-Math.sin(a),Math.cos(a),0],t=[Math.cos(a),Math.sin(a),0];let eyeTarget=medWake?wakePose(medWake.t).height:mode==='hunter'?([1.38,1.44,1.50,1.55,1.60][stage]-(.43+stage*.025)*Math.max(keys.KeyC?.85:0,doorDuck({...p,lift:liftRide},ring))):scare?(.82-(scare.fatal?.44:0)*ease((scare.t-1.49)/.28)):cabState?.phase==='inside'?.68:cabState?.phase==='enter'?.68:keys.KeyC?.55:.82;if(p.seat&&!scare&&!medWake)eyeTarget=p.seat.h+.36;eyeTarget+=scare||medWake||cabState||liftRide?0:p.jumpZ||0;crouchY+=(eyeTarget-crouchY)*(1-Math.exp(-dt*19));let shake=liftRide&&liftRide.t>LIFT_CLOSE&&!liftRide.arrived?Math.sin(liftRide.t*18)*.011*Math.sin(Math.PI*liftProgress()):0;let eye=world(viewP.x,viewP.y-6.5,crouchY+shake,R),f=norm([t[0]*Math.cos(p.a)*Math.cos(pitch)+up[0]*Math.sin(pitch),t[1]*Math.cos(p.a)*Math.cos(pitch)+up[1]*Math.sin(pitch),Math.sin(p.a)*Math.cos(pitch)]);f1('rad',R);gl.uniform2f(U.baySpan,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);v3('accent',[[.85,.56,.025],[.95,.65,.22],[1,.14,.16],[.12,.95,.55]][p.f]);f1('stageDark',(mode==='story'||isArena())?Math.min(.65,stage*.08+roarTimer*.055+mutateTimer*.055):0);f1('alarmLight',0);f1('blackout',Math.max(0.,1.-lightFlicker)*.35);const introLight=mode==='story'&&campaignV35?.episode===0&&(medWake||storyPendingV35||storyCutV35?.bright);const filter='brightness('+(introLight?1.15:blackoutActive()?1:Math.round(lightFlicker*95)/100)+') saturate(0.94)';if(cv.style.filter!==filter)cv.style.filter=filter;i1('rayCountV35',0);if(!liftRide&&!scare&&!medWake&&!blackoutActive()&&!storyCutV35)updateProbe(ring,R);gl.bindFramebuffer(gl.FRAMEBUFFER,postOK?postFB:null);gl.viewport(0,0,w,h);gl.clearColor(.004,.006,.012,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let projection=perspective(w/h);if(storyCutV35){const zoom=1+.065*Math.sin(Math.PI*Math.min(1,storyCutV35.t/storyCutV35.total));projection[0]*=zoom;projection[5]*=zoom;}if(!scare&&!medWake&&!liftRide){const zoom=1-.085*Math.min(1,p.slideHop||0);projection[0]*=zoom;projection[5]*=zoom;}if(scare){let zoom=1+.085*ease(scare.t/.50);projection[0]*=zoom;projection[5]*=zoom;}let inShaft=liftRide&&liftRide.t>=LIFT_CLOSE&&!liftRide.arrived;if(!ring.complex&&!inShaft)drawSky(eye,f,up,projection);setCamera(eye,f,up,projection);f1('blackout',introLight?0:blackoutActive()?(mode==='hunter'?.82:1):(1-lightFlicker)*.35);i1('capturePass',0);i1('reflectOn',probeReady?1:0);i1('flashOn',flash?1:0);v3('probe',probePos);v3('probeT',probeX);v3('probeU',probeY);v3('probeHalf',probeBox);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);if(!inShaft&&!ring.complex)renderObjects(exteriorObjects(R));let objects=inShaft?scene[p.f].filter(o=>o.liftPod&&Math.abs(delta(o.x,p.x,ring.size))<1):nearbySceneV34(p.f,p.x,30).filter(o=>!(o.vault&&unlocked.size===4));for(let x of ring.lifts)if(Math.abs(delta(x,p.x,ring.size))<30&&(!inShaft||Math.abs(delta(x,p.x,ring.size))<1)){let warn=threatLift(ring,x),op=ring.liftDoorsV33?.[ring.lifts.indexOf(x)]??1;objects.push(...liftDoors(x,op,warn));if(warn&&dist(p.x,p.y,x,6.5,ring.size)<12&&performance.now()-liftWarnLast>480){liftWarnLast=performance.now();noiseSfx(.23,.065,65,650);beep(65,39,.26,.035,0,'triangle');say('경고 · 감염체 승강기 이동 중');}}let alarmX=ring.lifts.find(x=>threatLift(ring,x));if(alarmX!==undefined){f1('alarmLight',.62+.30*Math.sin(now*9));v3('alarmPos',world(alarmX,0,1.6,R));}if(inShaft)objects.push(...shaftObjects(p.x,liftRide));if(!inShaft&&scare){let c=scare,q=scareFrame(c),ca=Math.cos(c.angle),sa=Math.sin(c.angle),x=wrap(c.origin.x+ca*q.distance,ring.size),z=c.origin.y-6.5+sa*q.distance,rot=Math.PI/2-(c.angle+Math.PI);objects.push({k:'infected'+(c.stage+1),x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,0],infected:true});if(q.extension>.002){objects.push({k:'secondaryMouthV21',x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,q.extension],infected:true});}}else if(!inShaft&&(mode==='story'||mode==='lab'||isArena())&&mode!=='hunter'&&p.f===m.f&&m.stun!==Infinity&&(!m.lift||m.lift.arrived||m.lift.t<1.05)){let sc=[.73,.76,.79,.82,.85][stage],tall=[1.60,1.66,1.72,1.77,1.82][stage]/asset.models['infected'+(stage+1)].max[1],pose=smoothPose(m,dt,!!net?.entered);objects.push({k:'infected'+(stage+1),x:pose.x,z:pose.y-6.5,rot:Math.PI/2-pose.heading,sc:[sc,tall,sc],y:pose.jumpZ||0,motion:[stage+1,pose.gait,pose.move,now],pose:[pose.duck,pose.attack,0,0]});}if((isArena()||net?.kind==='story')&&!inShaft)for(let b of squad.filter(b=>b.f===p.f&&!b.out&&!b.escaped&&dist(p.x,p.y,b.x,b.y,ring.size)>.35)){const pose=net?.entered?smoothPose(b,dt,true):b;objects.push({k:'crew0',x:pose.x,z:pose.y-6.5,rot:b.seat?b.seat.rot:Math.PI/2-pose.heading,sc:[.52,.52,.52],y:pose.jumpZ||0,motion:[-1,pose.gait,b.seat?0:pose.move??b.moving??0,elapsed],pose:[0,0,0,b.seat?b.seat.h/.52:0]});}for(let s of ring.spots)if(!inShaft&&s.item&&Math.abs(delta(s.x,p.x,ring.size))<12&&(s.kind==='floor'||s.kind==='drawer'&&(s.anims?.[s.itemSlot||0]||0)>.25))objects.push(...itemObjects(s,now));objects=expandRackObjectsV34(objects,ring,p.x,p.y,true);const decorations=propVisualObjectsV34(objects,now);objects=expandStoragePropsV34(objects,now);objects.push(...decorations);storyMarkerV35(objects,now);for(let o of objects)selectInfectedLOD(o);if(!inShaft&&!blackoutActive()&&quality!==2&&perfV28.level<3)raySceneV35(objects,ring);renderObjects(objects);i1('rayCountV35',0);focusPass(objects,ring,eye,f,up,projection,w,h,inShaft||liftRide||scare||medWake||cabState||hidden||p.seat||storyCutV35||storyModalV35||mode==='hunter');if(postOK){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,postTex);gl.uniform1i(postUniforms.image,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,maskTex);gl.uniform1i(postUniforms.focusMask,5);gl.uniform1i(postUniforms.hasFocus,focused&&maskOK?1:0);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,postDepth);gl.uniform1i(postUniforms.sceneDepth,9);gl.uniform2f(postUniforms.projectionScale,projection[0],projection[5]);gl.uniform1i(postUniforms.cinemaQuality,blackoutActive()||quality===2?0:quality===1&&perfV28.level<2?2:1);gl.uniform1f(postUniforms.atmosphereTime,now);gl.uniform1f(postUniforms.atmosphereStrength,quality===2||blackoutActive()?0:.65);gl.uniform2f(postUniforms.pixel,1/w,1/h);gl.bindVertexArray(postVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);} $('hide3d').style.display=hidden?'block':'none';}
