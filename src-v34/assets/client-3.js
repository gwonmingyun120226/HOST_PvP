const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='WebGL2가 비활성화되어 있습니다. Chrome 또는 Edge의 그래픽 가속을 활성화하세요.';throw Error('WebGL2를 지원하는 브라우저가 필요합니다.');}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;layout(location=1) in vec3 norm;layout(location=2) in vec2 uv;layout(location=3) in vec4 instanceOriginYawV359;layout(location=4) in vec3 instanceScaleV359;uniform int instanceModeV359;
uniform mat4 VP;uniform vec3 origin,scale;uniform float ry,rad,rxV34;uniform vec3 pivotV34;uniform int meshMode;uniform vec4 creatureMotion,bodyPose;uniform vec3 jawUpper,jawLower,mouthTarget;uniform mat4 rigBonesV26[24];uniform int rigActiveV26;uniform int beastModeV375;uniform vec2 gazeV382;uniform float predatorPoseV37;uniform int bioVertexV37;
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
void main(){float yawV359=instanceModeV359==1?instanceOriginYawV359.w:ry;vec3 originV359=instanceModeV359==1?instanceOriginYawV359.xyz:origin;vec3 scaleV359=instanceModeV359==1?instanceScaleV359:scale;float c=cos(yawV359),s=sin(yawV359);vec3 animated=pos;vec3 animN=norm;bioPos=pos;if(beastModeV375==1){
 float st=clamp(creatureMotion.x,3.,5.),t=(st-3.)*.5,fore=.80+.07*t,rear=.72+.035*t,fz=.37+.08*t,rz=-.47-.08*t;
 float motion=clamp(creatureMotion.z,0.,1.),chase=clamp(bodyPose.w,0.,1.)*motion,phase=creatureMotion.y,group=floor(uv.x+.5);
 float idle=1.-smoothstep(.08,.45,motion),breathWave=.5+.5*sin(creatureMotion.w*2.5-1.570796);
 float b=(.018+.012*t)*sin(phase*2.)*motion-.095*chase+.015*motion*sin(phase);
 float breath=.018*idle*breathWave+.004*(1.-idle)*sin(creatureMotion.w*4.);
 if(group>=1.&&group<=8.){
  float k=mod(group-1.,4.),front=1.-step(1.5,k),side=mod(k,2.)<.5?-1.:1.;
  float h=mix(rear,fore,front),z=mix(rz,fz,front),ey=h*.52,ez=z+mix(.15,-.13,front),footZ=z+mix(-.13,.12,front);
  float injured=front*step(.5,side)*(1.-chase);
  float u=fract(phase/6.2831853+mod(k,2.)*.5+(1.-front)*mix(.40,.48,chase)+injured*.065),stance=mix(.67,.46,chase)+injured*.055,v=clamp((u-stance)/(1.-stance),0.,1.);
  float stride=(.19+.065*t+.12*chase)*motion*(1.-injured*.22),travel=u<stance?stride*(1.-2.*u/stance):stride*(-1.+2.*v*v*(3.-2.*v)),lift=u<stance?0.:(.13+.045*t+.07*chase)*sin(3.14159265*v)*motion*(1.-injured*.70);
  vec2 A=vec2(h,z),B=vec2(ey,ez),C=vec2(.09,footZ),AA=A+vec2(b-injured*.024*motion,0.),CC=C+vec2(lift,travel);
  float L1=length(B-A),L2=length(C-B),D=clamp(length(CC-AA),abs(L1-L2)+.001,L1+L2-.001);
  vec2 axis=normalize(CC-AA+vec2(.000001,0.));CC=AA+axis*D;
  float along=(L1*L1-L2*L2+D*D)/(2.*D),height=sqrt(max(0.,L1*L1-along*along));
  vec2 BB=AA+axis*along+vec2(-axis.y,axis.x)*height*mix(-1.,1.,front);
  bool lower=group>4.5;vec2 P=lower?B:A,Q=lower?C:B,PP=lower?BB:AA,QQ=lower?CC:BB;
  vec2 d0=normalize(Q-P),d1=normalize(QQ-PP);float co=dot(d0,d1),si=d0.x*d1.y-d0.y*d1.x;mat2 rot=mat2(co,si,-si,co);
  animated.yz=PP+rot*(pos.yz-P);animN.yz=rot*norm.yz;if(lower){float pad=1.-smoothstep(.07,.14,pos.y);animated.yz=mix(animated.yz,pos.yz+CC-C,pad);animN.yz=mix(animN.yz,norm.yz,pad);}
 }else{animated.y+=b+breath;if(group==0.){float chest=smoothstep(-.44,-.08,pos.z)*(1.-smoothstep(.32,.62,pos.z));animated.x*=1.+.075*idle*breathWave*chest;animated.y+=(pos.y-fore+.10)*.055*idle*breathWave*chest;}if(group==10.){float tail=smoothstep(.55,1.5,-pos.z);animated.x+=tail*.12*sin(phase*.72+pos.z*3.)*max(.2,motion);}}
 // Jaw rotation in the shared head frame, with skin-weighted hinge tissue.
 float jawW=group==11.?1.:group==12.?smoothstep(0.,1.,uv.y):0.;
 if(jawW>0.){vec2 hinge=vec2(fore-.24,mix(.66,.76,t)-.19);
 float angle=.055+.035*sin(creatureMotion.w*2.5)+.24*clamp(bodyPose.y,0.,1.);float cJ=cos(angle),sJ=sin(angle);mat2 jM=mat2(cJ,sJ,-sJ,cJ);
 vec2 rest=animated.yz-vec2(b+breath,0.);animated.yz=mix(rest,hinge+jM*(rest-hinge),jawW)+vec2(b+breath,0.);animN.yz=mix(animN.yz,jM*animN.yz,jawW);}
 float headW=(group==9.||group==11.||group==12.)?1.:group==0.?smoothstep(.38,.59,pos.z):0.;
 if(headW>0.){vec3 offset=vec3(0.,b+breath,0.),pivot=vec3(0.,fore-.10,mix(.66,.76,t)-.23);vec3 q=animated-offset-pivot;
 float cy=cos(gazeV382.x),sy=sin(gazeV382.x),cp=cos(gazeV382.y),sp=sin(gazeV382.y);mat2 pitchM=mat2(cp,-sp,sp,cp),yawM=mat2(cy,-sy,sy,cy);
 q.yz=pitchM*q.yz;q.xz=yawM*q.xz;vec3 rn=animN;rn.yz=pitchM*rn.yz;rn.xz=yawM*rn.xz;
 vec3 headOffset=vec3(0.,.008*sin(creatureMotion.w*1.7)+.035*bodyPose.y,.045*bodyPose.y);
 animated=mix(animated,pivot+q+offset+headOffset,headW);animN=normalize(mix(animN,rn,headW));}animated.y=max(.008,animated.y);
}else if(creatureMotion.x>0.){float st=creatureMotion.x-1.;float duck=clamp(bodyPose.x,0.,1.);float attack=clamp(bodyPose.y,0.,1.);float movement=clamp(creatureMotion.z,0.,1.45);float side=pos.x<0.?-1.:1.;float phase=creatureMotion.y+(side<0.?3.14159265:0.);float group=uv.x,weight=clamp(uv.y,0.,1.);float stride=sin(phase);float swing=smoothstep(0.,1.,max(0.,cos(phase)));float travel=min(1.,movement)*(1.-duck*.48);float pelvisDrop=(.24+.036*st)*duck+.035*min(movement,1.);vec3 hip=vec3(side*.12,.99,0.);vec3 knee=vec3(side*(.145+st*.0225),.54,.035+st*.024);vec3 ankle=vec3(side*(.15+st*.0275),.12,-.03-st*.01375);float l1=length((knee-hip).yz),l2=length((ankle-knee).yz);vec2 aim=vec2(.12+.105*swing*travel-(hip.y-pelvisDrop),ankle.z+.20*stride*travel);float d=clamp(length(aim),abs(l1-l2)+.003,l1+l2-.0003);float phi=atan(aim.y,-aim.x);float th=phi+acos(clamp((l1*l1+d*d-l2*l2)/(2.*l1*d),-1.,1.));float sh=th-acos(clamp((d*d-l1*l1-l2*l2)/(2.*l1*l2),-1.,1.));float rest1=atan(knee.z-hip.z,hip.y-knee.y),rest2=atan(ankle.z-knee.z,knee.y-ankle.y);float hipAngle=rest1-th,kneeAngle=rest2-sh-hipAngle;float kn=kneeAngle*(1.-smoothstep(.47,.65,pos.y));float an=-(hipAngle+kneeAngle)*(1.-smoothstep(.095,.185,pos.y));vec3 leg=bendX(bendX(bendX(pos,ankle,an),knee,kn),hip,hipAngle)-vec3(0,pelvisDrop,0);leg.y=max(.008,leg.y);vec3 legN=bendX(norm,vec3(0),hipAngle+kn+an);float spineAngle=1.16*duck+.13*attack;vec3 pelvis=vec3(0,.99,0.);vec3 upperPos=pos,upperN=norm;if(group>3.5&&group<4.5){float jawAngle=.60*smoothstep(.15,.66,bodyPose.z)*weight;vec3 jh=vec3(.00625*st,1.724+.027*st,.070+.038*st);upperPos=bendX(pos,jh,jawAngle);upperN=bendX(norm,vec3(0),jawAngle);}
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
 }if(rigActiveV26==1&&group<4.5){vec3 rp,rn;skinV26(pos,norm,group,weight,st,rp,rn);float rigMix=max(1.-smoothstep(.12,.65,max(duck,attack)),predatorPoseV37*(1.-attack));animated=mix(animated,rp,rigMix);animN=normalize(mix(animN,rn,rigMix));}if(group<4.5){float maturity=clamp(st/4.,0.,1.);float asym=smoothstep(.015,.12,pos.x);float arm=step(1.5,group)*(1.-step(2.5,group))*weight;float distal=(1.-smoothstep(.79,1.44,pos.y))*arm;float extension=(.025+.18*maturity)*asym*distal;animated.y-=extension*(1.-predatorPoseV37);animated.x+=asym*distal*(.025+.04*maturity)*(1.-predatorPoseV37);float trunk=smoothstep(1.03,1.38,pos.y)*(1.-smoothstep(1.49,1.66,pos.y))*(1.-arm);animated.x+=asym*trunk*maturity*.045;animated.z+=asym*trunk*maturity*.04;float pulse=sin(creatureMotion.w*2.2+pos.y*13.+pos.x*11.);if(bioVertexV37==1||bioVertexV37==3)animated+=animN*pulse*(.0008+.0022*maturity)*trunk;float crouchBlend=rigActiveV26==1?0.:predatorPoseV37*(1.-max(attack,bodyPose.z));if(crouchBlend>.001){float upper=smoothstep(.83,1.13,pos.y);vec3 pivot=vec3(0,.78,0);vec3 bent=bendX(animated,pivot,.68*crouchBlend*upper);animated=mix(animated,bent,upper);animN=normalize(mix(animN,bendX(animN,vec3(0),.68*crouchBlend),upper));animated.y-=.13*crouchBlend*upper;animated.z+=.12*crouchBlend*upper;float reach=arm*(1.-smoothstep(.73,1.35,pos.y));animated.y-=reach*.20*crouchBlend;animated.z+=reach*(.20+.14*sin(phase))*crouchBlend;}}animated.y=max(.005,animated.y);}
else if(creatureMotion.x<0.){float st=max(0.,creatureMotion.x-1.);float step=creatureMotion.y;float wind=max(0.,-creatureMotion.z);float moving=clamp(creatureMotion.z,0.,1.45);float phase=creatureMotion.w;float side=pos.x<0.?-1.:1.;float ph=step+(side<0.?3.14159:0.)+(side>0.?st*.12:0.);float group=uv.x;float weight=clamp(uv.y,0.,1.);if(creatureMotion.x<0.){group=pos.y<.98?1.:abs(pos.x)>.23&&pos.y<1.55?2.:0.;weight=1.;}float hipA=sin(ph)*(.55+.025*st)*moving;float kneeA=max(0.,cos(ph))*.85*moving;vec3 hip=vec3(side*.12,.99,0.);vec3 knee=vec3(side*(.145+st*.0225),.54,.035+st*.024);if(group>.5&&group<1.5){float kn=kneeA*(1.-smoothstep(.49,.61,pos.y));vec3 v=bendX(pos,knee,-kn);v=bendX(v,hip,hipA);v.y=max(.004,v.y);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),hipA-kn),weight));}else if(group>1.5&&group<2.5&&(creatureMotion.x<0.||wind>0.)){float armA=-sin(ph+.14)*(.40-st*.038)*moving-wind*.75;vec3 shoulder=vec3(side*(.225+st*.01375),1.48+st*.0125,.035);vec3 elbow=vec3(side*(.30+(side>0.?st*.0375:st*.012)),1.12-(side>0.?st*.035:st*.012),.04+st*.014);float bend=(.15+.25*max(0.,sin(ph+.5)))*moving+wind*.35;float e=bend*(1.-smoothstep(elbow.y-.04,elbow.y+.06,pos.y));vec3 v=bendX(bendX(pos,elbow,e),shoulder,armA);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),e+armA),weight));}else if(group>2.5&&creatureMotion.x<0.){animated.z+=sin(phase*3.+pos.y*4.)*.055;animated.y+=cos(phase*3.+pos.x*4.)*.04;}float upper=smoothstep(.97,1.4,pos.y)*(creatureMotion.x<0.?1.:wind>0.?1.:0.);animated.y+=(.024*cos(step*2.)*moving+.009*sin(phase*2.5))*upper;animated.x+=sin(step)*.019*moving*upper;animated.z+=(.024*sin(phase*2.1)+.045*moving+.19*wind)*upper;float head=smoothstep(1.59,1.8,pos.y)*(creatureMotion.x<0.?1.:0.);animated.x+=sin(phase*1.7+st)*.018*head;animated.z+=cos(phase*1.9)*.015*head;}if(creatureMotion.x<0.&&bodyPose.w>.01){float side=pos.x<0.?-1.:1.;vec3 hip=vec3(side*.12,.99,0.),knee=vec3(side*.145,.54,.035);float kn=1.52*(1.-smoothstep(.49,.62,pos.y));float leg=1.-smoothstep(.84,1.04,pos.y);vec3 v=bendX(bendX(pos,knee,kn),hip,-1.52);animated=mix(pos,v,leg)-vec3(0,.99-bodyPose.w,0);animated.y=max(.015,animated.y);animN=normalize(mix(norm,bendX(norm,vec3(0),kn-1.52),leg));}vec3 q=animated*scaleV359;vec3 n=normalize(animN/scaleV359);if(abs(rxV34)>.00001){vec3 h=pivotV34*scale;float co=cos(rxV34),si=sin(rxV34);q-=h;q.yz=mat2(co,si,-si,co)*q.yz;q+=h;n.yz=mat2(co,si,-si,co)*n.yz;}vec3 v=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+originV359;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);local=v;if(meshMode==0&&rad<10000.){float a=v.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);wp=vec3(rad*sin(a),rad*(1.-cos(a)),v.z)+u*v.y;wn=normalize(t*n.x+u*n.y+vec3(0.,0.,n.z));}else{wp=v;wn=n;}tc=uv;gl_Position=VP*vec4(wp,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 wp,wn,local,bioPos;in vec2 tc;out vec4 outColor;
uniform sampler2D baseTex,normTex,emTex,surfaceMicroV362;uniform int surfaceMicroReadyV362;uniform sampler2D shellKitMapV387;uniform int shellKitReadyV387;uniform float horrorLightV363,floorDeckV363;uniform vec4 threatLightV385;uniform int creatureLightV381;uniform int ceilingFixtureV363,puddleSurfaceV365;uniform samplerCube reflTex;uniform vec4 base;uniform vec3 emit,cam,forward,accent,probe,probeT,probeU,probeHalf;uniform float power,rough,metal,stageDark,rad,blackout;uniform int pickPass;uniform vec3 pickColor;uniform int surfaceKind;uniform vec2 baySpan;uniform float alarmLight;uniform vec3 alarmPos;uniform int hasBase,hasNorm,hasEmit,flashOn,isGlow,infected,reflectOn,capturePass,unlit,bioKind,exterior;uniform vec4 creatureMotion;uniform int rayCountV35;uniform int giQualityV356;uniform int finishKindV354,finishQualityV354,wetZoneCountV354;uniform vec4 wetZonesV354[8];uniform vec4 rayMinV35[24],rayMaxV35[24];
float rayOcclusionV35(vec3 origin,vec3 dir,float lengthRay){vec3 inv=sign(dir+vec3(1e-7))/max(abs(dir),vec3(1e-6));float blocked=0.;for(int i=0;i<24;i++){if(i>=rayCountV35)break;vec3 a=(rayMinV35[i].xyz-origin)*inv,b=(rayMaxV35[i].xyz-origin)*inv;vec3 lo=min(a,b),hi=max(a,b);float enter=max(lo.x,max(lo.y,lo.z)),exit=min(hi.x,min(hi.y,hi.z));if(enter>.065&&exit>enter&&enter<lengthRay-.07){float softness=clamp((exit-enter)*6.,.15,1.);blocked=max(blocked,softness);}}return 1.-blocked*.73;}
float hash3(vec3 p){p=fract(p*.3183099+vec3(.11,.37,.73));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float circuitV363(float index,float side){float bank=floor(index/10.);float slot=mod(index+floor(mod(bank*7.+floorDeckV363*3.,10.)),10.);return (slot<2. && side<.5)||(slot>=5.&&slot<7.&&side>=.5&&side<1.5)||(slot>=8.&&side>=1.5)?1.:0.;}
float fixturePowerV363(float x,float z,bool bay){float index=bay?floor((x-1.5)/4.+.5):floor(x/1.5);float side=bay?clamp(floor(z/5.+1.5),0.,2.):step(0.,z);float power=mix(1.,circuitV363(index,side),horrorLightV363);
 float nearThreat=threatLightV385.z*(1.-smoothstep(2.,12.,length(vec2(x,z)-threatLightV385.xy)));
 float clock=threatLightV385.w,seed=index*2.39+side*5.7;
 float wave=sin(clock*5.1+seed)+.64*sin(clock*8.7+seed*1.7)+.35*sin(clock*2.3-seed);
 return power*mix(1.,.28,nearThreat*smoothstep(.65,1.60,wave));}
vec3 fres(vec3 f,float v){return f+(1.-f)*pow(1.-v,5.);}
vec3 tone(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 fabricNormal(vec3 N,vec2 uv){vec3 a=dFdx(wp),b=dFdy(wp);vec2 x=dFdx(uv),y=dFdy(uv);vec3 T=cross(b,N)*x.x+cross(N,a)*y.x,B=cross(b,N)*x.y+cross(N,a)*y.y;float l=max(dot(T,T),dot(B,B));vec3 q=texture(normTex,uv).xyz*2.-1.;return l>1e-12?normalize(mat3(T*inversesqrt(l),B*inversesqrt(l),N)*vec3(q.xy*.57,max(.05,q.z))):N;}vec3 organicTile(vec2 uv,float tile){vec2 offset=vec2(mod(tile,2.),floor(tile*.5))*.5;vec2 q=offset+vec2(16./4096.)+fract(uv)*(2016./4096.);return textureGrad(baseTex,q,dFdx(uv)*(2016./4096.),dFdy(uv)*(2016./4096.)).rgb;}void main(){if(pickPass>0){outColor=vec4(pickColor,1.);return;}vec4 b=base;if(hasBase==1&&bioKind==0){vec4 tx=texture(baseTex,tc);b*=vec4(pow(tx.rgb,vec3(2.2)),tx.a);}bool fixtureBay=rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y;float fixtureLive=ceilingFixtureV363==1?fixturePowerV363(local.x,local.z,fixtureBay):1.;if(unlit==1&&blackout<.5&&ceilingFixtureV363==0){outColor=vec4(pow(clamp(b.rgb,0.,1.),vec3(1./2.2)),b.a<.8?b.a:1.);return;}if(ceilingFixtureV363==1&&fixtureLive<.5)b.rgb*=.22;vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;if(hasNorm==1&&bioKind==0){vec3 dp1=dFdx(wp),dp2=dFdy(wp);vec2 du1=dFdx(tc),du2=dFdy(tc);vec3 t=cross(dp2,n)*du1.x+cross(n,dp1)*du2.x;vec3 bt=cross(dp2,n)*du1.y+cross(n,dp1)*du2.y;float mx=max(dot(t,t),dot(bt,bt));if(mx>0.000001)n=normalize(mat3(t*inversesqrt(mx),bt*inversesqrt(mx),n)*vec3((texture(normTex,tc).xy*2.-1.)*.48,texture(normTex,tc).z*2.-1.));}
float detailRough=0.;float microAO=1.;float bioWetV37=0.;
if(bioKind>0&&bioKind<=10){
 vec3 bp=bioPos,dp=cross(dFdx(bp),dFdy(bp));vec3 blend=abs(dp)/max(length(dp),1e-9);blend=pow(blend,vec3(4.));blend/=max(dot(blend,vec3(1.)),.0001);
 float low=noise3(bp*8.),mid=noise3(bp*29.),fine=noise3(bp*95.);float hh=0.;
 // Stage-3+ material pass: linear albedo, independent roughness and height fields.
 // Surface coordinates are rest-space and follow the animated mesh without swimming.
 if(creatureMotion.x>=3.&&bioKind!=5&&bioKind!=6&&bioKind!=7){
  float age=clamp((creatureMotion.x-3.)*.5,0.,1.);
  float aa=1.-smoothstep(.20,1.4,length(fwidth(bp))*95.);
  float wide=noise3(bp*vec3(7.,5.,8.)),detail=noise3(bp*vec3(47.,39.,53.));
  float ridge=abs(noise3(bp*vec3(24.,13.,27.))-.5);
  float groove=1.-smoothstep(.009,.032+fwidth(ridge),ridge);
  float R=.5;
  if(bioKind==4){
   vec3 ivory=pow(vec3(217.,210.,198.)/255.,vec3(2.2)),grey=pow(vec3(200.,193.,181.)/255.,vec3(2.2)),stain=pow(vec3(177.,163.,146.)/255.,vec3(2.2));
   float wear=smoothstep(.52,.83,mid),dirt=smoothstep(.47,.78,wide),pit=smoothstep(.77,.92,fine)*aa;
   float scratchLine=abs(sin(bp.z*192.+bp.x*17.+wide*5.));float scratch=(1.-smoothstep(.025,.12+fwidth(scratchLine),scratchLine))*smoothstep(.60,.80,detail)*aa;
   b.rgb=mix(mix(ivory,grey,wide),stain,dirt*.48);b.rgb=mix(b.rgb,pow(vec3(141.,132.,120.)/255.,vec3(2.2)),groove*.45+pit*.14);
   R=mix(.58,.72,detail);R=mix(R,.48,wear*.50);float damp=smoothstep(.65,.87,wide)*smoothstep(.58,.85,mid);R=mix(R,.38,damp);bioWetV37=damp*.26;
   hh=(fine-.5)*.00024*aa-groove*.00052-pit*.00033-scratch*.00018;microAO=1.-groove*.10;
   // Actual imported teeth carry an independent enamel surface marker, unlike skull bone.
   if(tc.y>.95&&(abs(tc.x-9.)<.1||abs(tc.x-11.)<.1)){vec3 enamel=pow(vec3(222.,214.,190.)/255.,vec3(2.2)),root=pow(vec3(133.,103.,80.)/255.,vec3(2.2));float str=sin(bp.y*240.+bp.z*31.);b.rgb=mix(enamel,root,dirt*.35+groove*.13);R=mix(.43,.64,detail);bioWetV37=.13+.17*damp;hh=(fine-.5)*.00010*aa+str*.00007*aa;microAO=1.-groove*.07;}
  }else if(bioKind==3||bioKind==8){
   float fibers=sin(bp.x*146.+bp.z*98.+noise3(bp*vec3(14.,5.,14.))*5.+.9*sin(bp.y*13.));
   float strand=smoothstep(.15,.88,fibers)*aa,channel=1.-smoothstep(.03,.09+fwidth(ridge),ridge);
   float fluid=smoothstep(.38,.78,wide*.57+mid*.43),clot=smoothstep(.46,.78,detail*.35+wide*.65);
   vec3 red=pow(vec3(142.,42.,42.)/255.,vec3(2.2)),deep=pow(vec3(58.,12.,15.)/255.,vec3(2.2)),fresh=pow(vec3(179.,58.,54.)/255.,vec3(2.2));
   b.rgb=mix(red,deep,channel*.52+clot*.22);b.rgb=mix(b.rgb,fresh,strand*.25);
   R=mix(.39,.19,fluid);bioWetV37=mix(.19,.56,fluid);
   hh=(mid-.5)*.00042+strand*.00065-channel*.00037;microAO=1.-channel*.12;
   if(bioKind==8){vec3 edgeColor=pow(vec3(74.,14.,18.)/255.,vec3(2.2)),rim=pow(vec3(161.,74.,74.)/255.,vec3(2.2));b.rgb=mix(mix(rim,edgeColor,clot),deep,channel*.24);R=mix(.48,.35,clot);R=mix(R,.16,fluid);bioWetV37=mix(.20,.68,fluid);hh+=(clot-.5)*.0007;}
  }else if(bioKind==1){
   vec3 pale=pow(vec3(207.,203.,197.)/255.,vec3(2.2)),ash=pow(vec3(190.,183.,175.)/255.,vec3(2.2)),vein=pow(vec3(109.,126.,143.)/255.,vec3(2.2)),bruise=pow(vec3(106.,90.,104.)/255.,vec3(2.2));
   float vline=abs(noise3(bp*vec3(16.,7.,17.))-.50);float veins=(1.-smoothstep(.012,.046+fwidth(vline),vline))*smoothstep(.40,.67,wide);
   float bruiseMask=smoothstep(.57,.84,wide)*smoothstep(.27,.68,mid);float wrinkles=sin(bp.y*105.+bp.z*32.+wide*6.);
   b.rgb=mix(mix(pale,ash,wide),vein,veins*.30);b.rgb=mix(b.rgb,bruise,bruiseMask*.26);
   float soft=smoothstep(.47,.80,mid);R=mix(.68,.52,detail);R=mix(R,.45,soft*.65);bioWetV37=.08+soft*.13;
   hh=(fine-.5)*.00023*aa+wrinkles*.00019*aa+veins*.00013;microAO=1.-groove*.04;
  }else if(bioKind==9||bioKind==10){
   vec3 keratin=pow(vec3(74.,67.,62.)/255.,vec3(2.2)),tip=pow(vec3(42.,37.,35.)/255.,vec3(2.2)),worn=pow(vec3(107.,98.,90.)/255.,vec3(2.2));
   float wear=smoothstep(.57,.85,mid),striation=sin(bp.x*175.+bp.y*18.+wide*4.)*aa;
   b.rgb=mix(bioKind==9?keratin:tip,worn,wear*.37);
   R=bioKind==9?mix(.68,.82,detail):mix(.28,.40,mid);if(bioKind==10)R=mix(R,.23,wear*.40);
   hh=bioKind==9?(detail-.5)*.0010-groove*.00046:(striation*.00020-groove*.00018);microAO=1.-groove*.09;bioWetV37=.04;
  }else{
   vec3 carapace=pow(vec3(57.,40.,39.)/255.,vec3(2.2)),blackShell=pow(vec3(30.,29.,28.)/255.,vec3(2.2));
   float wear=smoothstep(.55,.83,mid),pitting=smoothstep(.66,.89,fine)*aa,flake=abs(noise3(bp*vec3(21.,11.,18.))-.50);
   float fracture=1.-smoothstep(.012,.044+fwidth(flake),flake);
   b.rgb=mix(carapace,blackShell,age*.82);b.rgb*=mix(.70,1.22,detail);b.rgb*=1.-.24*fracture;
   R=mix(.50,.75,detail);R=mix(R,.50,wear*.45);bioWetV37=.0;
   hh=(detail-.5)*.0012-fracture*.00055-pitting*.00038;microAO=1.-fracture*.15;
   if(shellKitReadyV387==1){vec2 yz=bp.yz*3.6,xz=bp.xz*3.6,xy=bp.xy*3.6;
    vec2 map=textureGrad(shellKitMapV387,yz,dFdx(yz),dFdy(yz)).rg*blend.x+textureGrad(shellKitMapV387,xz,dFdx(xz),dFdy(xz)).rg*blend.y+textureGrad(shellKitMapV387,xy,dFdx(xy),dFdy(xy)).rg*blend.z;
    R=mix(R,.56+.30*map.g,.77);hh+=.0022*(map.r-.5);b.rgb*=mix(.84,1.18,map.r);
   }
  }
  detailRough=R-rough;
 }else if(bioKind==5){
  vec2 u0=bp.yz*28.,u1=bp.xz*28.,u2=bp.xy*28.;
  if(hasBase==1){vec3 tex=texture(baseTex,u0).rgb*blend.x+texture(baseTex,u1).rgb*blend.y+texture(baseTex,u2).rgb*blend.z;float l=dot(tex,vec3(.2126,.7152,.0722));b.rgb*=mix(.72,1.24,l);}
  if(hasNorm==1)n=normalize(fabricNormal(n,u0)*blend.x+fabricNormal(n,u1)*blend.y+fabricNormal(n,u2)*blend.z);
  if(hasEmit==1){vec3 orm=texture(emTex,u0).rgb*blend.x+texture(emTex,u1).rgb*blend.y+texture(emTex,u2).rgb*blend.z;detailRough=(orm.g-.65)*.24;microAO=mix(.84,1.,orm.r);}
  float dirt=smoothstep(.48,.79,noise3(bp*vec3(12.,8.,12.)))*(.36+.64*(1.-smoothstep(.25,1.25,bp.y)));
  float abrasion=smoothstep(.60,.85,mid)*smoothstep(.35,.70,low);
  b.rgb=mix(b.rgb,b.rgb*vec3(.48,.44,.34),dirt*.60);b.rgb=mix(b.rgb,b.rgb*1.32,abrasion*.38);
  float seam=(1.-smoothstep(.0015,.0045,abs(abs(bp.x)-(.19+.014*max(0.,creatureMotion.x-1.)))))*smoothstep(.15,.6,bp.y);
  float stitch=step(.38,sin(bp.y*410.));b.rgb=mix(b.rgb,vec3(.17,.18,.13),seam*stitch*.35);
  float folds=sin(bp.y*53.+noise3(bp*15.)*4.);hh=folds*.00023+(mid-.5)*.0003;float soaked=smoothstep(.48,.76,low)*smoothstep(.25,.85,mid);b.rgb*=mix(1.,.56,soaked);detailRough+=dirt*.08-soaked*.18;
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
   float growth=max(crown,temple)*face;float sideGrowth=smoothstep(.02,.095,bp.x)*smoothstep(.42,.78,low)*(.25+.55*clamp(st/4.,0.,1.));b.rgb=mix(b.rgb,b.rgb*vec3(.66,.83,.79),sideGrowth);bioWetV37=.12+.23*growth;b.rgb=mix(b.rgb,vec3(.055,.073,.063)*(.84+.16*mid),growth*.88);detailRough-=growth*.06;
   b.rgb*=1.-.32*socket;float crease=1.-smoothstep(.018,.065,abs(noise3(bp*vec3(18.,9.,21.))-.5));b.rgb*=1.-crease*.065;hh=(tex.b-.5)*.00060+(mid-.5)*.00013;microAO=1.-.13*socket;
  }else if(bioKind==2){
   b.rgb*=mix(.70,1.28,mid);float wear=smoothstep(.59,.86,low)*smoothstep(.5,.8,tex.b);b.rgb=mix(b.rgb,b.rgb*vec3(1.47,1.29,1.12),wear*.58);detailRough-=wear*.085;bioWetV37=.08+.22*wear;if(creatureMotion.x>=3.){float plates=smoothstep(.42,.72,noise3(bp*vec3(17.,9.,13.)));float maturity=clamp((creatureMotion.x-3.)*.5,0.,1.);b.rgb*=mix(vec3(.86,.88,.81),vec3(1.13,1.06,1.0),plates)*mix(1.,.70,maturity);detailRough+=mix(.07,-.11,maturity)*plates;bioWetV37+=maturity*.18*plates;}hh=(tex.b-.5)*.0015;microAO=mix(.78,1.,smoothstep(.22,.64,tex.b));
  }else if(bioKind==3){
   float wet=smoothstep(.38,.75,mid);bioWetV37=.35+.50*wet;b.rgb*=mix(.70,1.13,low);detailRough-=wet*.16;hh=(tex.b-.5)*.00095;microAO=mix(.83,1.,tex.b);if(creatureMotion.x>=3.){float fiberWave=sin(bp.x*142.+bp.z*115.+noise3(bp*18.)*5.);float strands=smoothstep(.25,.85,fiberWave);float aa=1.-smoothstep(.25,1.5,fwidth(bp.x*142.+bp.z*115.));hh+=strands*.0006*aa;b.rgb*=1.-.15*strands*aa;detailRough+=.07*strands*aa;}
  }else if(bioKind==4){
   b.rgb*=mix(vec3(.87,.82,.68),vec3(1.06,1.04,.98),low);detailRough*=.65;hh=(tex.b-.5)*.00020;if(creatureMotion.x>=3.){float line=abs(noise3(bp*vec3(36.,21.,31.))-.50),crack=1.-smoothstep(.009,.027+fwidth(line),line);b.rgb*=1.-.23*crack;hh-=crack*.00042;detailRough+=crack*.11;}
  }else if(bioKind==6){
   detailRough=-.055;hh=0.;b.rgb*=mix(.85,1.10,mid);
  }else{detailRough-=.06;hh=(tex.b-.5)*.00032;b.rgb*=mix(.55,.95,mid);}
 }
 vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);
 if(abs(det)>1e-8){vec3 bump=(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8);float mag=length(bump);n=normalize(n-bump*min(1.,.38/max(mag,.0001)));}
 b.rgb*=microAO;
}
if(exterior==1){vec3 sun=normalize(vec3(-.48,.72,.52));float lit=max(0.,dot(n,sun));vec3 ev=normalize(cam-wp);float shine=pow(max(0.,dot(n,normalize(sun+ev))),mix(75.,8.,rough));vec3 c=b.rgb*(.08+lit*.78)+vec3(.36,.47,.62)*shine*.37+emit*power*.55;c=pow(tone(c),vec3(1./2.2));outColor=vec4(c,b.a);return;}float grain=0.;float finishRough=0.,wetFilm=0.,dropletHeight=0.;float mappedRoughV364=0.,surfaceAOV364=1.,metalSurfaceV364=0.;if(puddleSurfaceV365==1)wetFilm=.94;if(finishKindV354>0&&bioKind==0&&b.a>.95){
 vec3 q=local;float finishNoiseV354=noise3(q*vec3(5.3,7.2,5.7)),fine=noise3(q*vec3(38.,42.,36.));float horizontal=abs(dot(normalize(wn),rad>10000.?vec3(0.,1.,0.):vec3(-sin(q.x/rad),cos(q.x/rad),0.)));float dust=smoothstep(.38,.80,finishNoiseV354)*(.25+.75*horizontal);float handBand=exp(-16.*(q.y-1.05)*(q.y-1.05));float touch=finishKindV354==2?smoothstep(.38,.76,finishNoiseV354)*(.65+.35*fine):finishKindV354==1?handBand*smoothstep(.55,.83,finishNoiseV354):0.;float track=finishKindV354==3?exp(-q.z*q.z*.7225)*(.5+.5*finishNoiseV354):0.;float abrasion=smoothstep(.61,.88,fine)*(.35+.65*track);float cold=0.;for(int j=0;j<8;j++){if(j>=wetZoneCountV354)break;vec4 z=wetZonesV354[j];float inside=(1.-smoothstep(0.,.85,max(max(z.x-q.x,q.x-z.y),max(z.z-q.z,q.z-z.w))));cold=max(cold,inside);}float floorMask=finishKindV354==3?1.:0.;float wallMask=(finishKindV354==1||finishKindV354==2)?(1.-horizontal):0.;if(cold>.001){float pooling=smoothstep(.49,.73,noise3(q*vec3(3.4,1.,5.8))+.13*noise3(q*vec3(12.,1.,17.)));float runnel=smoothstep(.62,.85,noise3(q*vec3(31.,2.5,27.)));wetFilm=cold*max(floorMask*pooling,wallMask*(.24*pooling+.68*runnel));}wetFilm*=finishQualityV354==0?.72:1.;vec2 coord=vec2(q.x+q.z*.713,q.y)*vec2(110.,125.);float dropAA=max(.018,length(fwidth(coord))*.37);if(finishQualityV354>0&&cold>.02&&wallMask>.1){vec2 cell=floor(coord),fr=fract(coord);float seed=hash3(vec3(cell,3.4));vec2 center=vec2(.24+.52*seed,.25+.5*hash3(vec3(cell,8.6)));float radius=.10+.17*hash3(vec3(cell,4.2));float distDrop=length((fr-center)*vec2(1.,.78));float aa=dropAA;float drop=(1.-smoothstep(radius-aa,radius+aa,distDrop))*step(.69,seed)*cold*wallMask;dropletHeight=drop*.0016;wetFilm=max(wetFilm,drop*.95);}dust*=1.-max(touch,wetFilm)*.88;finishRough=dust*.27-touch*.22-track*.14-abrasion*.06; b.rgb*=1.-wetFilm*.22;b.rgb=mix(b.rgb,b.rgb*vec3(.79,.77,.71),dust*.23);b.rgb=mix(b.rgb,b.rgb*1.12,abrasion*.18);
}if(surfaceKind>0||finishKindV354>0){float coarse=noise3(local*vec3(3.,4.,3.));vec3 localDX=dFdx(local),localDY=dFdy(local),planeN=abs(cross(localDX,localDY));vec2 surfUV=planeN.y>=max(planeN.x,planeN.z)?local.xz:planeN.x>planeN.z?local.zy:local.xy;vec2 surfDX=planeN.y>=max(planeN.x,planeN.z)?localDX.xz:planeN.x>planeN.z?localDX.zy:localDX.xy;vec2 surfDY=planeN.y>=max(planeN.x,planeN.z)?localDY.xz:planeN.x>planeN.z?localDY.zy:localDY.xy;vec2 microRG=surfaceMicroReadyV362==1?textureGrad(surfaceMicroV362,surfUV*.85,surfDX*.85,surfDY*.85).rg:vec2(noise3(local*vec3(83.,95.,83.)),noise3(local*vec3(65.,5.,65.)));float micro=microRG.r;float streak=microRG.g;grain=coarse-.5;metalSurfaceV364=surfaceKind==2?0.:smoothstep(.22,.82,metal);mappedRoughV364=((micro-.5)*.16+(streak-.5)*.10+(coarse-.5)*.075)*metalSurfaceV364;float stain=smoothstep(.53,.84,noise3(local*vec3(9.,2.,11.)));float footprint=max(length(localDX),length(localDY));float scratch=pow(max(0.,1.-abs(noise3(local*vec3(135.,8.,180.))-.5)*14.),5.)*smoothstep(.54,.82,coarse)*(1.-smoothstep(.002,.018,footprint));float seamAA=max(.003,fwidth(local.x*.5)*.65);float seam=1.-smoothstep(max(0.,.008-seamAA),.018+seamAA,abs(fract(local.x*.5)-.5));float floorWear=surfaceKind==3?exp(-local.z*local.z*.6084):0.;float wear=surfaceKind==2?(.77+.29*coarse+.10*micro):(.70+.42*coarse+.11*micro+.09*streak);b.rgb*=wear;if(surfaceKind!=2){b.rgb*=1.-stain*.17;b.rgb=mix(b.rgb,b.rgb*1.48,scratch*(.19+.26*floorWear));float grooveV364=seam*(surfaceKind==3?.37:surfaceKind==1?.53:.16);surfaceAOV364*=1.-grooveV364;b.rgb*=1.-grooveV364*.36;grain+=stain*.16-floorWear*.22-scratch*.12;mappedRoughV364+=(stain*.075-scratch*.045+seam*.06)*metalSurfaceV364;}float tread=surfaceKind==3?pow(max(0.,sin(local.x*94.+sin(local.z*76.)*.6)),14.)*pow(max(0.,sin(local.z*83.)),8.)*(1.-smoothstep(.003,.022,footprint)):0.;float hh=(micro-.5)*.0008+(streak-.5)*.0015+tread*.0012+dropletHeight;grain+=tread*.12;float treadAO=tread*.24;surfaceAOV364*=1.-treadAO;b.rgb*=1.-treadAO*.28;vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8){vec3 bump=(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8);n=normalize(n-bump*min(1.,.36/max(length(bump),.0001)));}}vec3 v=normalize(cam-wp);float d=length(cam-wp);float a=rad>10000.?0.:local.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);bool bay=rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y;float flick=1.-blackout*.32;vec3 lightColor=(bay?vec3(1.,.85,.66):vec3(.78,.88,1.))*flick;lightColor*=mix(vec3(.87,.97,1.06),vec3(1.04,.93,.79),smoothstep(.18,.82,noise3(vec3(floor(local.x/9.),0.,local.z*.08))));float contact=mix(.49,1.,smoothstep(.015,.45,local.y));if(surfaceKind==1||surfaceKind==3){float lowerEdge=surfaceKind==1?1.-smoothstep(.035,.24,local.y):0.;float sideEdge=surfaceKind==3&&rad<10000.?smoothstep(1.03,1.28,abs(local.z))*(1.-smoothstep(1.5,1.85,abs(local.z))):0.;surfaceAOV364*=1.-.25*lowerEdge-.20*sideEdge;}contact*=surfaceAOV364;float ambientScale=mix(1.,.13,horrorLightV363);vec3 col=b.rgb*(.047+.062*max(dot(n,u),0.))*flick*contact*ambientScale;col+=b.rgb*vec3(.045,.075,.105)*max(0.,dot(n,vec3(0.,0.,-sign(local.z+.0001))))/(1.+abs(local.z)*.55)*flick*mix(1.,.12,horrorLightV363);vec3 f0=mix(vec3(.055),max(b.rgb,vec3(.045,.06,.085)),metal);float rr=clamp(rough+grain*.18+finishRough+mappedRoughV364,.085,.96);rr=mix(rr,clamp(.085+.04*rr,.085,.125),wetFilm*.93);if(metalSurfaceV364>.01){vec3 nx=dFdx(n),ny=dFdy(n);float variance=min(.12,max(dot(nx,nx),dot(ny,ny))*.18);rr=sqrt(clamp(rr*rr+variance,.007225,.9216));}if(bioKind>0&&bioKind<=10){rr=clamp(rough+detailRough,creatureMotion.x>=3.?.075:.13,.96);if(creatureMotion.x>=3.){vec3 nx38=dFdx(n),ny38=dFdy(n);rr=sqrt(clamp(rr*rr+min(.075,max(dot(nx38,nx38),dot(ny38,ny38))*.12),.005625,.9216));}}float ndv=max(.001,dot(n,v));
for(int k=-1;k<=1;k++){if(capturePass==1&&k!=0)continue;float center=bay?floor((local.x-1.5)/4.)*4.+1.5+float(k)*4.:floor(local.x/1.5)*1.5+.75+float(k)*1.5;for(int j=0;j<3;j++){if(!bay&&j==2)continue;float side=bay?(float(j)-1.)*5.:(j==0?-.43:.43);float circuitPower=fixturePowerV363(center,side,bay);if(circuitPower<.01)continue;float aa=rad>10000.?0.:center/rad;vec3 uu=vec3(-sin(aa),cos(aa),0.);vec3 lp=(rad>10000.?vec3(center,0.,side):vec3(rad*sin(aa),rad*(1.-cos(aa)),side))+uu*(bay?3.28:1.91);vec3 lv=lp-wp;float l2=dot(lv,lv);vec3 l=normalize(lv);float ndl=max(0.,dot(n,l));vec3 h=normalize(v+l);float ndh=max(.0,dot(n,h));float spec=pow(ndh,mix(200.,12.,rr));float beamV363=smoothstep(.35,.88,max(0.,dot(l,uu)));float att=(bay?3.4:1.48)/(.35+l2)*circuitPower*mix(1.,beamV363*1.30,horrorLightV363);if(rayCountV35>0&&k==0&&j==0&&ndl>.02&&capturePass==0){vec3 localRay=vec3(dot(l,t),dot(l,u),l.z);vec3 localN=vec3(dot(n,t),dot(n,u),n.z);att*=rayOcclusionV35(local+localN*.045,localRay,sqrt(l2));}if(bioKind>0){float alpha=rr*rr,aa2=alpha*alpha;float den=ndh*ndh*(aa2-1.)+1.;float D=aa2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));float fdie=bioKind==5?.028:bioKind==6?.04:bioKind==4?.035:.041;vec3 F=fres(vec3(fdie),max(0.,dot(v,h)));vec3 sp=min(D*G*F/max(.02,4.*ndv*ndl),vec3(4.));float wrap=bioKind==1?.18:bioKind==3?.12:.035;float wrapL=max(0.,(dot(n,l)+wrap)/(1.+wrap));col+=lightColor*att*(b.rgb*wrapL*.43+sp*ndl*.83);if(bioWetV37>.05){float coatR=creatureMotion.x>=3.?mix(.15,.095,bioWetV37):.14,coatA=coatR*coatR,coatA2=coatA*coatA,coatDen=ndh*ndh*(coatA2-1.)+1.;float coatD=coatA2/max(.0001,3.14159*coatDen*coatDen);col+=lightColor*att*min(vec3(coatD)*fres(vec3(.024),max(0.,dot(v,h)))*G/max(.025,4.*ndv*ndl),vec3(2.5))*ndl*bioWetV37*.58;}if(bioKind==1||bioKind==3)col+=b.rgb*vec3(.78,.34,.22)*pow(max(0.,dot(-n,l)),2.)*att*(bioKind==3?.13:.095);if(bioKind==5)col+=lightColor*b.rgb*pow(1.-ndv,3.)*ndl*att*.10;}else{float alpha=rr*rr,alpha2=alpha*alpha;float den=ndh*ndh*(alpha2-1.)+1.;float D=alpha2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));vec3 F=fres(f0,max(0.,dot(v,h)));vec3 sp=D*G*F/max(.025,4.*ndv*ndl);col+=lightColor*att*(b.rgb*(1.-metal*.80)*ndl*.46*mix(.88,1.,surfaceAOV364)+min(sp,vec3(6.))*ndl*mix(.86,1.10,metalSurfaceV364)*mix(.68,1.,surfaceAOV364));if(wetFilm>.015){float wa=mix(.155,.115,wetFilm);wa*=wa;float wa2=wa*wa;float wd=ndh*ndh*(wa2-1.)+1.;float wD=wa2/max(.00001,3.14159*wd*wd);float wk=.155;float wG=ndv/(ndv*(1.-wk)+wk)*ndl/(ndl*(1.-wk)+wk);vec3 wF=fres(vec3(.0204),max(0.,dot(v,h)));col+=lightColor*att*min(wD*wG*wF/max(.025,4.*ndv*ndl),vec3(5.))*ndl*wetFilm*1.12*mix(.62,1.,surfaceAOV364);}}}}
if(reflectOn==1&&capturePass==0&&blackout<.5&&giQualityV356>0){vec3 tangentGI=normalize(cross(n,abs(n.y)>.92?vec3(1.,0.,0.):vec3(0.,1.,0.)));vec3 bitanGI=cross(n,tangentGI);vec3 incidentGI=pow(textureLod(reflTex,n,5.).rgb,vec3(2.2))*.55;incidentGI+=pow(textureLod(reflTex,normalize(n+tangentGI*.85),5.).rgb,vec3(2.2))*.225;incidentGI+=pow(textureLod(reflTex,normalize(n-tangentGI*.85),5.).rgb,vec3(2.2))*.225;float probeFade=1.-smoothstep(4.,12.,length(wp-probe));col+=b.rgb*incidentGI*(1.-metal*.58)*contact*probeFade*.32*mix(1.,.48,horrorLightV363);}vec3 refl=reflect(-v,n);if(reflectOn==1&&(wetFilm>.015||metal>.02||(bioKind>0&&bioKind!=5&&bioKind!=7))){vec3 q=wp-probe;vec3 lq=vec3(dot(q,probeT),dot(q,probeU),q.z);vec3 lr=vec3(dot(refl,probeT),dot(refl,probeU),refl.z);vec3 sg=sign(lr+vec3(.00001));vec3 div=sg*max(abs(lr),vec3(.0001));vec3 ts=(sg*probeHalf-lq)/div;float hit=min(ts.x,min(ts.y,ts.z));vec3 projected=normalize(q+refl*max(hit,.01));vec3 rd=mix(refl,projected,.7);vec3 envSample=textureLod(reflTex,rd,rr*5.0).rgb;vec3 env=pow(max(envSample,vec3(0.)),vec3(mix(3.6,2.65,metalSurfaceV364)));vec3 tint=mix(vec3(.75,.84,1.),max(b.rgb*2.5,vec3(.14,.20,.29)),.32);if(bioKind>0)col+=env*(bioKind==6?.40:bioKind==3||bioKind==8?.27:bioKind==2?.17:.12)*fres(vec3(.04),ndv)*(1.+bioWetV37*.55);else{col+=env*tint*(.38+metal*1.52)*fres(vec3(.36)+metal*.29,ndv)*mix(.30,1.,surfaceAOV364);if(wetFilm>.015)col+=env*fres(vec3(.0204),ndv)*wetFilm*1.08*surfaceAOV364;}}
float cone=creatureLightV381==2?smoothstep(.9063,.9781,dot(-v,forward)):smoothstep(.78,.96,dot(-v,forward));float lamp=(flashOn==1?1.:0.)*cone/(.5+d*d*.08);if(blackout>.5){col=b.rgb*.00045;lamp=(flashOn==1?1.:0.)*smoothstep(.91,.985,dot(-v,forward))/(.3+d*d*.15);}if(creatureLightV381==2&&rayCountV35>0&&lamp>.001){vec3 viewDir=vec3(dot(v,t),dot(v,u),v.z);lamp*=rayOcclusionV35(local+viewDir*.04,viewDir,max(.04,d-.05));}col+=b.rgb*lamp*1.45*max(.12,dot(n,v))*(creatureLightV381==2?vec3(.77,.90,1.):vec3(1.));if(bioWetV37>.01)col+=vec3(.74,.80,.82)*lamp*pow(max(0.,dot(n,v)),mix(24.,110.,bioWetV37))*bioWetV37*.26;if(bioKind==1||bioKind==3){float shin=pow(max(0.,dot(n,v)),mix(130.,22.,rr));col+=vec3(.78,.68,.52)*lamp*shin*.20;}col*=1.-stageDark*.7;vec3 e=emit;if(ceilingFixtureV363==1)e=(e+base.rgb*.65)*fixtureLive;if(hasEmit==1)e*=pow(texture(emTex,tc).rgb,vec3(2.2));if(isGlow==1)e=accent*(ceilingFixtureV363==1?fixtureLive:1.);col+=e*power*(isGlow==1?.21:.72);if(infected==1&&bioKind==0)col=col*vec3(.91,.84,.80)+vec3(.012,.007,.004);if(bioKind>0&&bioKind<=10){float rim=pow(1.-ndv,2.);col+=b.rgb*(.068+.055*rim)*mix(1.,.25,horrorLightV363);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.092,.043,.024)*thin;}}if(blackout>.5){col=b.rgb*(blackout<.9?.035:.00015)+b.rgb*lamp*2.6*max(.10,dot(n,v));if(blackout<.9)col+=vec3(.016,.009,.006)*max(.10,dot(n,v))/(1.+d*.09);}if(alarmLight>0.){if(emit.r>1.&&emit.g<.03)col+=emit*.8;float ad=length(wp-alarmPos);col+=vec3(.48,.009,.004)*alarmLight/(.25+ad*ad)*(.25+.75*max(0.,dot(n,normalize(alarmPos-wp))));vec3 floorBounce=alarmPos-u*1.57;vec3 bounceDir=floorBounce-wp;float distBounce=length(bounceDir);float bounceFacing=max(0.,dot(n,bounceDir/max(.05,distBounce)));float diffuseRed=(.12+.88*bounceFacing)*max(0.,dot(u,-bounceDir/max(.05,distBounce)))*alarmLight/(.75+distBounce*distBounce);col+=b.rgb*vec3(.69,.022,.009)*diffuseRed*(1.-metal*.45)*.64;}if(surfaceKind>0&&rad<10000.&&blackout<.5){float outer=smoothstep(1.05,1.48,abs(local.z))*(1.-smoothstep(1.9,5.5,abs(local.z)));float direction=max(0.,dot(n,normalize(vec3(-.48,.72,-.52))));col+=b.rgb*vec3(.36,.43,.54)*outer*direction*.13*mix(1.,.45,horrorLightV363);}if(surfaceKind>0&&blackout<.5){float haze=(1.-exp(-d*.018))*.16*mix(1.,.42,horrorLightV363);col=mix(col,vec3(.027,.038,.048),haze);}if(capturePass==0&&creatureLightV381==1&&bioKind>0){
 vec3 keyDir=normalize(v*.65+u*.85+t*.45),fillDir=normalize(v*.5+u*.25-t*.85),rimDir=normalize(-v*.65+u*.8+t*.12);
 float key=max(0.,dot(n,keyDir)),fill=max(0.,dot(n,fillDir)),rim=max(0.,dot(n,rimDir));
 vec3 hKey=normalize(keyDir+v),hFill=normalize(fillDir+v);float sp=pow(max(0.,dot(n,hKey)),mix(170.,8.,rr))*.25+pow(max(0.,dot(n,hFill)),mix(160.,8.,rr))*.10;
 col=b.rgb*(.23+.78*key+.30*fill+.27*rim)+vec3(sp*(.4+.6*bioWetV37));
}else if(capturePass==0&&creatureLightV381==2&&blackout<.5){
 float station=mod(floor(local.x/5.),3.),redZone=1.-smoothstep(.3,2.1,abs(mod(local.x+2.5,5.)-2.5));
 vec3 redDir=normalize(u*.72+vec3(0.,0.,local.z>0.?-.7:.7));float redN=max(0.,dot(n,redDir));
 float redPower=redZone*(.30+.07*station);
 col+=b.rgb*vec3(.52,.022,.013)*redPower*(.15+.85*redN);
 if(bioKind>0){vec3 rimDir=normalize(-v*.75+u*.70+t*.24);float rim=pow(1.-ndv,2.4)*max(0.,dot(n,rimDir));float anatomy=bioKind==4?1.:bioKind==3||bioKind==8?.85:.20;col+=vec3(.31,.48,.72)*rim*anatomy*(.14+.24*bioWetV37)*(.35+.65*redZone);vec3 redH=normalize(redDir+v);float redSpec=pow(max(0.,dot(n,redH)),mix(160.,12.,rr));col+=vec3(.72,.035,.02)*redPower*redSpec*(.12+.45*bioWetV37);float coldSpec=pow(max(0.,dot(n,v)),mix(170.,14.,rr));col+=vec3(.62,.79,1.)*lamp*coldSpec*(.10+.42*bioWetV37);}
}
if(capturePass==1)col*=.82;col=pow(tone(col),vec3(1./2.2));float fog=blackout>.5?0.:1.-exp(-d*(bay?.020:.012));col=mix(col,(bay?vec3(.030,.027,.023):vec3(.018,.027,.042))*mix(1.,.36,horrorLightV363),fog);float reflectionMask=capturePass==0&&(surfaceKind==3||surfaceKind==1||finishKindV354>0||puddleSurfaceV365==1)&&(metal>.35||wetFilm>.05)&&b.a>=.8&&blackout<.5?clamp(1.-max(metal*(1.-rr)*.85,wetFilm*.78),.08,.98):b.a;outColor=vec4(col,reflectionMask);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s)||'unknown GLSL error';const notice=document.getElementById('notice');if(notice)notice.textContent='그래픽 셰이더 초기화 오류: '+message.slice(0,350);console.error(message);gl.deleteShader(s);throw Error(message);}return s;}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const U={};for(let s of 'VP origin scale ry rad rxV34 pivotV34 meshMode jawUpper jawLower mouthTarget rigBonesV26[0] rigActiveV26 beastModeV375 gazeV382 predatorPoseV37 bioVertexV37 baseTex normTex emTex base emit cam forward accent power rough metal stageDark hasBase hasNorm hasEmit flashOn isGlow infected reflTex probe probeT probeU probeHalf reflectOn capturePass unlit creatureMotion bodyPose bioKind exterior blackout pickPass pickColor alarmLight alarmPos surfaceKind baySpan rayCountV35 rayMinV35[0] rayMaxV35[0] finishKindV354 finishQualityV354 wetZoneCountV354 wetZonesV354[0] giQualityV356 instanceModeV359 surfaceMicroV362 surfaceMicroReadyV362 shellKitMapV387 shellKitReadyV387 horrorLightV363 floorDeckV363 threatLightV385 creatureLightV381 ceilingFixtureV363 puddleSurfaceV365'.split(' '))U[s]=gl.getUniformLocation(prog,s);const i1=(k,v)=>gl.uniform1i(U[k],v),f1=(k,v)=>gl.uniform1f(U[k],v),v3=(k,v)=>gl.uniform3fv(U[k],v);f1('predatorPoseV37',0);i1('bioVertexV37',0);i1('baseTex',0);i1('normTex',1);i1('emTex',2);i1('reflTex',3);i1('surfaceMicroV362',11);i1('surfaceMicroReadyV362',0);i1('shellKitMapV387',12);i1('shellKitReadyV387',0);f1('horrorLightV363',0);i1('creatureLightV381',0);f1('floorDeckV363',0);i1('ceilingFixtureV363',0);i1('puddleSurfaceV365',0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
function lodV28(d,previous,quality,force){
 if(force)return 0;
 const limits=quality===2?[2.9,6.4,13.5]:[3.2,8,17],pad=[.45,.85,1.35];
 let target=d<limits[0]?0:d<limits[1]?1:d<limits[2]?2:3;
 if(previous===undefined||previous<0||previous>3)return target;
 let l=previous;while(l<3&&d>limits[l]+pad[l])l++;while(l>0&&d<limits[l-1]-pad[l-1])l--;return l;
}
function perfStepV28(s,raw,active,now){
 if(!Number.isFinite(raw)||raw<=0)return;raw=Math.min(raw,.25);
 s.ms+=(raw*1000-s.ms)*.10;s.tailMs=Math.max(raw*1000,(s.tailMs||16.67)*.97);
 if(!active){s.slow=0;s.fast=0;return;}
 if(now-s.changed<(s.ms>28?500:2200))return;
 if(s.ms>21.5||s.tailMs>55){s.slow+=raw;s.fast=0;if(s.slow>.32){s.level=Math.min(4,s.level+(s.ms>42?2:1));s.changed=now;s.slow=0;}}
 else if(s.ms<16.9&&s.tailMs<25){s.fast+=raw;s.slow=0;if(s.fast>8.0){s.level=Math.max(quality===1?0:1,s.level-1);s.changed=now;s.fast=0;}}
 else{s.slow=0;s.fast=0;}
}
const perfV28={ms:16.67,tailMs:16.67,level:1,slow:0,fast:0,changed:0,frames:0,draws:0,triangles:0,indexBytes:0,vertexBytes:0,textureBytes:0,hudAt:0,reportAt:0,show:false};
const scalesV28=[1,1,.90,.78,.66];let lastRigV28=null;
function assetBytesV28(s){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function indexV28(buf,offset,bytes){let src=offset%4===0?new Uint32Array(buf,offset,bytes/4):new Uint32Array(buf.slice(offset,offset+bytes)),max=0;for(let v of src)max=Math.max(max,v);return max<=65535?{data:Uint16Array.from(src),type:gl.UNSIGNED_SHORT}:{data:src,type:gl.UNSIGNED_INT};}
function perfPanelV28(now){if(!perfV28.show)return;let panel=document.getElementById('perfV28');if(!panel){panel=document.createElement('div');panel.id='perfV28';panel.style.cssText='position:fixed;right:16px;top:110px;z-index:4;pointer-events:none;background:#081016dc;color:#bce6dc;padding:10px 14px;border:1px solid #4c7377;border-radius:5px;font:12px/1.55 monospace;white-space:pre';document.body.append(panel);}
 panel.style.display=scare||medWake?'none':'block';if(now-perfV28.reportAt<250)return;perfV28.reportAt=now;
 panel.textContent=['HOST V38.7 RC2 · F8','FPS (frame interval): '+(1000/Math.max(1,perfV28.ms)).toFixed(1),'Render: '+cv.width+' × '+cv.height,'Dynamic scale: '+Math.round(scalesV28[perfV28.level]*100)+'%','Draws: '+perfV28.draws.toLocaleString(),'Instancing: '+(enableInstancingV359?'ON':'SAFE FALLBACK'),'Instancing saved: '+(perfV28.savedDrawsV359||0).toLocaleString(),'Frame tail: '+(perfV28.tailMs||0).toFixed(1)+' ms','Budget: '+['HIGH','BALANCED','BALANCED LOW','PERFORMANCE','SAFE'][perfV28.level],'Submitted tris: '+perfV28.triangles.toLocaleString(),'Model buffers: '+((perfV28.indexBytes+perfV28.vertexBytes)/1048576).toFixed(1)+' MiB','Texture estimate: '+(perfV28.textureBytes/1048576).toFixed(1)+' MiB','Surface detail: '+(surfaceDetailSizeV362?surfaceDetailSizeV362+' px':'procedural fallback'),'AA: edge-adaptive spatial',infectedDetailLabel||'Infected not in view'].join('\n');
}
document.addEventListener('keydown',e=>{if(e.code!=='F8'||e.repeat)return;e.preventDefault();perfV28.show=!perfV28.show;let panel=document.getElementById('perfV28');if(panel&&!perfV28.show)panel.style.display='none';});

let labLightV381=0;document.addEventListener('keydown',e=>{if(e.code==='F7'&&!e.repeat&&mode==='lab'){e.preventDefault();labLightV381=(labLightV381+1)%3;say(['LAB · 기본 조명','LAB · 중립 스튜디오 조명','LAB · 호러 조명'][labLightV381]);}});
let asset=null,gpu={},textures=[],scene=[];let modelStageV359='다운로드';const loadTimingV361={start:performance.now(),downloaded:0,total:0};
function loadingNoticeV361(text){const n=$('notice');if(n)n.textContent=text;}
async function loadModelArchiveV359(url){
 let error;
 for(let attempt=0;attempt<3;attempt++){try{
  modelStageV359='다운로드 '+(attempt+1)+'/3';loadingNoticeV361('3D 모델 다운로드 준비…');
  const response=await fetch(url,{cache:attempt?'reload':'default'});if(!response.ok)throw Error('HTTP '+response.status);
  loadTimingV361.total=Number(response.headers.get('Content-Length'))||0;loadTimingV361.downloaded=0;
  if(!response.body){const raw=new Uint8Array(await response.arrayBuffer());if(raw.length<4)throw Error('Empty archive');return raw[0]===31&&raw[1]===139?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw.buffer;}
  const reader=response.body.getReader();let first=await reader.read();if(first.done)throw Error('Empty model archive');
  while(first.value.length<2){const next=await reader.read();if(next.done)throw Error('Truncated model archive');const joined=new Uint8Array(first.value.length+next.value.length);joined.set(first.value);joined.set(next.value,first.value.length);first={value:joined,done:false};}
  const gzip=first.value[0]===31&&first.value[1]===139;let reportAt=0;
  const stream=new ReadableStream({start(controller){controller.enqueue(first.value);loadTimingV361.downloaded=first.value.byteLength;},async pull(controller){try{const r=await reader.read();if(r.done){controller.close();return;}loadTimingV361.downloaded+=r.value.byteLength;const now=performance.now();if(now-reportAt>180){reportAt=now;const total=loadTimingV361.total,bytes=loadTimingV361.downloaded;loadingNoticeV361('3D 모델 다운로드 · '+(bytes/1e6).toFixed(1)+' MB'+(total?' / '+(total/1e6).toFixed(1)+' MB ('+Math.min(100,Math.floor(bytes/total*100))+'%)':''));}controller.enqueue(r.value);}catch(e){controller.error(e);}},cancel(reason){return reader.cancel(reason);}});
  const buf=await new Response(gzip?stream.pipeThrough(new DecompressionStream('gzip')):stream).arrayBuffer();
  modelStageV359='압축 해제 완료';if(buf.byteLength<4)throw Error('Empty model archive');return buf;
 }catch(e){error=e;}}
 throw error;
}
async function decodeTexturesV361(sources,consume){
 const slots=3;let next=0,completed=0;
 async function worker(){while(next<sources.length){const k=next++;let im=new Image();im.src=sources[k];try{await im.decode();}catch(e){console.warn('Texture fallback',k,e);im=document.createElement('canvas');im.width=im.height=2;const ctx=im.getContext('2d');ctx.fillStyle='#808080';ctx.fillRect(0,0,2,2);}consume(k,im);completed++;if(completed%3===0||completed===sources.length){loadingNoticeV361('3D 재질 준비 · '+completed+' / '+sources.length);await new Promise(resolve=>setTimeout(resolve,0));}}}
 await Promise.all(Array.from({length:Math.min(slots,sources.length)},()=>worker()));
}
const ready=(async()=>{const modelNode=document.getElementById('model-data');if(!modelNode?.dataset.src)throw Error('Model URL missing');const mainV361=loadModelArchiveV359(modelNode.dataset.src);const extrasV361=['external-models','lab-models'].map(id=>{const node=document.getElementById(id);return node?fetch(node.dataset.src,{priority:'low'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):Promise.resolve(null);});const buf=await mainV361;modelStageV359='모델 메타데이터';const h=new DataView(buf).getUint32(0,true);if(h<2||h>buf.byteLength-4)throw Error('Invalid archive header');const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,h))),start=4+h;asset=meta;modelStageV359='텍스처';gl.activeTexture(gl.TEXTURE0);await decodeTexturesV361(meta.images,(k,im)=>{gl.activeTexture(gl.TEXTURE0);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);let source=im,limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(im.width>limit||im.height>limit){let canvas=document.createElement("canvas"),r=Math.min(limit/im.width,limit/im.height);canvas.width=Math.max(1,Math.floor(im.width*r));canvas.height=Math.max(1,Math.floor(im.height*r));canvas.getContext("2d").drawImage(im,0,0,canvas.width,canvas.height);source=canvas;}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);perfV28.textureBytes+=Math.ceil(source.width*source.height*4*4/3);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let af=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.generateMipmap(gl.TEXTURE_2D);textures[k]=t;});modelStageV359='GPU 메시';meta.images=[];const modelEntriesV361=Object.entries(meta.models);let meshDoneV361=0,lastYieldV361=performance.now();for(const [name,m] of modelEntriesV361){gpu[name]=m.parts.map(([mat,v,idx,count])=>{let vao=gl.createVertexArray();gl.bindVertexArray(vao);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,brushCreatureV372(new Uint8Array(buf,start+v[0],v[1]),name,meta.mats[mat]),gl.STATIC_DRAW);perfV28.vertexBytes+=v[1];for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);let packedIndex=indexV28(buf,start+idx[0],idx[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,packedIndex.data,gl.STATIC_DRAW);perfV28.indexBytes+=packedIndex.data.byteLength;return {vao,mat,count,indexType:packedIndex.type};});meshDoneV361++;if(performance.now()-lastYieldV361>28){gl.bindVertexArray(null);loadingNoticeV361('3D 메시 준비 · '+meshDoneV361+' / '+modelEntriesV361.length);await new Promise(resolve=>setTimeout(resolve,0));lastYieldV361=performance.now();}}gl.bindVertexArray(null);modelStageV359='기본 장식물';initExtras();modelStageV359='CC0 외골격 텍스처';await initShellKitMapV387();modelStageV359='창고 모델';initStorageArtV34(meta,buf,start);modelStageV359='표본 및 선반';initSpecimenV34(meta,buf,start);initRackTracesV34();modelStageV359='추가 모델';loadingNoticeV361('추가 모델 및 연구시설 준비…');await initExternalModelsV34('external-models',extrasV361[0]);await initExternalModelsV34('lab-models',extrasV361[1]);modelNode.remove();$('notice').textContent='원본 모델 로딩 완료 · '+((performance.now()-loadTimingV361.start)/1000).toFixed(1)+'초';$('storyNew').disabled=$('story').disabled=$('free').disabled=$('lab').disabled=$('windowtest').disabled=$('lifttest').disabled=$('arena').disabled=$('hunter').disabled=$('researchtest').disabled=$('warehousetest').disabled=false;})().catch(e=>{$('notice').textContent='3D 모델 로딩 실패 ['+modelStageV359+']: '+e.message;console.error(e);});$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='원본 3D 모델과 재질 로딩 중…';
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
function nearbySceneV34(f,x,radius){const ring=rings[f],bins=sceneBinsV34[f];if(!bins)return scene[f].filter(o=>Math.abs(delta(o.x,x,ring.size))<radius);const result=[],n=Math.ceil(ring.size/6),seen=new Set(),start=Math.floor((x-radius)/6),end=Math.floor((x+radius)/6);for(let j=start;j<=end;j++){let k=(j%n+n)%n;if(seen.has(k))continue;seen.add(k);for(const o of bins.get(k)||[])if(Math.abs(delta(o.x,x,ring.size))<(o.layerV357?Math.min(radius,quality===2?4:perfV28.level>=2?6:9):o.archDetailV35?Math.min(radius,quality===2?6:perfV28.level>=2?9:14):radius))result.push(o);}return result;}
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
 for(let x=1.5;x<r.size-1;x+=3){if(r.grid[6]?.[Math.floor(x)]===1||r.lifts.some(l=>Math.abs(delta(l,x,r.size))<2.4))continue;const H=r.complex&&r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1]?3.35:1.94;for(const side of [-1,1]){add('shaftbox',x,side*1.10,0,2.96,.065,.105,H-.12,{cosmeticV34:true});add('shaftbox',x,side*1.26,0,2.96,.045,.052,H-.19,{cosmeticV34:true});if(Math.floor(x/3)%3===0){add('shaftbox',x,side*1.17,0,.09,.17,.25,H-.13,{cosmeticV34:true});}}if(Math.floor(x/3)%4===0){add('shaftbox',x,0,0,.18,.12,1.95,H-.12,{cosmeticV34:true});}}architectureSceneV35(r,add);abandonedSceneV365(r,add,f);out.forEach((o,i)=>o.recordIndexV34=i);indexRackDetailsV34(out,f);return out;});indexSceneV34();}
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(a=>a/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0);function multiply(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function view(eye,front,up=[0,1,0]){let z=front.map(v=>-v),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
function perspective(aspect){let t=1/Math.tan(Math.PI/3.2/2),n=.035,f=450;return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function world(x,z,y,R){if(R>10000)return [x,y,z];let a=x/R;return [Math.sin(a)*(R-y),R-Math.cos(a)*(R-y),z];}
function rigV26(motion,pose,scale,cycle,predator=0,gaze=[0,0]){
 const N=24,st=Math.max(0,Math.min(4,motion[0]-1)),phase=motion[1],time=motion[3],mov=Math.max(0,Math.min(1,motion[2])),duck=Math.max(0,Math.min(1,pose[0])),atk=Math.max(0,Math.min(1,pose[1]));
 const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul=(A,B)=>{let C=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)C[c*4+r]+=A[k*4+r]*B[c*4+k];return C;};
 const T=(x,y,z)=>{let m=I();m[12]=x;m[13]=y;m[14]=z;return m;};
 const Rx=a=>{let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},Ry=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},Rz=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];};
 const B=Array(N),parents=[-1,0,1,2,3,4,5,4,7,8,9,4,11,12,13,1,15,16,17,1,19,20,21,6];
 function joint(i,p,rx=0,ry=0,rz=0){let local=mul(mul(T(...p),mul(Ry(ry),mul(Rz(rz),Rx(rx)))),T(-p[0],-p[1],-p[2]));B[i]=parents[i]<0?local:mul(B[parents[i]],local);}
 let run=st===1?mov*(1-duck)*(1-atk):0,step=phase,weight=mov*(1-duck*.65),breath=Math.sin(time*2.1+st*.3),drop=.043*mov+.012*(1-Math.cos(step*2))*mov+(.24+.036*st)*duck;
 const quad=Math.max(0,Math.min(1,predator))*(1-.22*duck)*(1-atk);drop+=(.43+.012*st)*quad;B[0]=I();B[1]=T(0,-drop,0);
 joint(2,[0,.99,0],.38*duck+.045*atk+.025*mov+.16*run-.73*quad,.045*Math.sin(step)*weight*(1-quad),.028*Math.sin(step)*weight*(1-quad));
 joint(3,[0,1.16,0],.38*duck+.024*atk-.51*quad,.037*Math.sin(step+.2)*weight*(1-quad),-.024*Math.sin(step)*weight*(1-quad));
 joint(4,[0,1.34,.015],.40*duck+.030*atk+.008*breath+.025*st-.29*quad,-.13*Math.sin(step+.12)*weight*(1-quad),(-.012*Math.sin(step)*weight+.018*st)*(1-quad));
 joint(5,[0,1.52,.03],-.09*duck-.018*Math.sin(step+.4)*weight+.57*quad,.025*Math.sin(time*.7)*(1-mov),0);
 joint(6,[.00625*st,1.62+.02*st,.06+.022*st],-.055*duck-.021*Math.sin(step+.4)*weight-gaze[1],-.018*Math.sin(step+.15)*weight+.035*Math.sin(time*.61)*(1-mov)+gaze[0],-.018*st);
 joint(23,[.00625*st,1.724+.027*st,.070+.038*st],.018+.022*(.5+.5*breath)+.12*atk);
 const feet=[];
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),smooth=t=>t*t*(3-2*t);
 for(let side of [-1,1]){
  let ia=side<0?7:11,il=side<0?15:19,ph=step+(side<0?Math.PI:0),swing=Math.sin(ph),sh=[side*(.225+st*.01375),1.48+st*.0125,.035],el=[side*(.30+(side>0?st*.0375:st*.012)),1.12-(side>0?st*.035:st*.012),.04+st*.014];
  let stretch=side<0?1.12-.08*st/4:1.16-.12*st/4;el[1]=sh[1]+(el[1]-sh[1])*stretch;let wrist=[el[0],el[1]-.32*stretch,el[2]+.015];
  joint(ia,[side*.072,1.45,.022],-.03*swing*weight,.045*side*swing*weight,.018*side*weight);
  joint(ia+1,sh,-(.27+.34*run)*swing*weight*(side>0?.78:1)-.40*duck-.73*atk,.065*side*weight,-.045*side*(1+.5*duck));
  joint(ia+2,el,.11*mov+.16*Math.max(0,-swing)*weight+.52*run+.23*duck+.32*atk,0,0);
  joint(ia+3,wrist,-.065*swing*weight+.08*atk,.035*side*Math.sin(ph-.5)*weight,0);
  if(quad>.001){
   const transform=(A,p)=>[A[0]*p[0]+A[4]*p[1]+A[8]*p[2]+A[12],A[1]*p[0]+A[5]*p[1]+A[9]*p[2]+A[13],A[2]*p[0]+A[6]*p[1]+A[10]*p[2]+A[14]];
   const root=transform(B[ia],sh),L1=Math.hypot(el[1]-sh[1],el[2]-sh[2]),L2=Math.hypot(wrist[1]-el[1],wrist[2]-el[2]);
   const u=((ph/(2*Math.PI)+.5)%1+1)%1,stance=.64,v=clamp((u-stance)/(1-stance),0,1),travel=.24*mov;
   const targetY=.075+(u<stance?0:.12*Math.sin(Math.PI*v)**2),targetZ=root[2]+.12+(u<stance?travel*(1-2*u/stance):travel*(-1+2*smooth(v)));
   const dy=targetY-root[1],dz=targetZ-root[2],len=clamp(Math.hypot(dy,dz),Math.abs(L1-L2)+.002,L1+L2-.002),angle=Math.atan2(dz,-dy),a1=angle-Math.acos(clamp((L1*L1+len*len-L2*L2)/(2*L1*len),-1,1)),a2=a1+Math.acos(clamp((len*len-L1*L1-L2*L2)/(2*L1*L2),-1,1));
   const parentPitch=Math.atan2(B[ia][6],B[ia][5]),rest1=Math.atan2(el[2]-sh[2],sh[1]-el[1]),rest2=Math.atan2(wrist[2]-el[2],el[1]-wrist[1]);
   const A=Math.max(-2.9,Math.min(2.9,rest1-a1-parentPitch)),E=Math.max(-2.65,Math.min(2.65,rest2-a2-parentPitch-A)),blend=quad;
   joint(ia+1,sh,(-.27*swing*weight-.40*duck-.73*atk)*(1-blend)+A*blend,0,0);
   joint(ia+2,el,(.11*mov+.16*Math.max(0,-swing)*weight+.23*duck+.32*atk)*(1-blend)+E*blend,0,0);
   joint(ia+3,wrist,Math.max(-1.1,Math.min(1.1,-parentPitch-A-E))*.64*blend,0,0);
  }
  let hip=[side*.12,.99,0],knee=[side*(.145+st*.0225),.54,.035+st*.024],ankle=[side*(.15+st*.0275),.12,-.03-st*.01375];
  let l1=Math.hypot(knee[1]-hip[1],knee[2]-hip[2]),l2=Math.hypot(ankle[1]-knee[1],ankle[2]-knee[2]),u=((ph/(2*Math.PI))%1+1)%1,stance=.62-.17*run,swingU=clamp((u-stance)/(1-stance),0,1);
  let half=Math.min(.27,cycle*stance/(2*Math.max(.55,scale[2])))*weight;
  let z=(u<stance?half*(1-2*u/stance):half*(-1+2*smooth(swingU)))-.24*quad;
  let lift=u<stance?0:(.09+.035*mov+.10*run)*Math.sin(Math.PI*swingU)**2*weight;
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
function drawPart(o,part,instancesV359=0){o=propTransformV34(o);if(o.crateV34){let b=o.crateV34,q=cratePoseV34(b),sign=Math.cos(b.rot);o={...o,x:q.x-sign*b.cx*b.sc,z:q.y-6.5-sign*b.cz*b.sc,y:q.bottom-b.cy*b.sc};}let m=asset.mats[part.mat];i1('beastModeV375',/^(beast375_|infected[3-5](L[1-3])?$)/.test(o.k)?1:0);gl.uniform2fv(U.gazeV382,o.gazeV382||[0,0]);f1('predatorPoseV37',o.predatorV37||0);i1('bioVertexV37',m.name==='bio_skin'?1:m.name==='bio_fiber'?3:0);gl.uniform4fv(U.creatureMotion,o.motion||[0,0,0,0]);gl.uniform4fv(U.bodyPose,o.pose||[0,0,0,0]);let rigEnabled=!!(o.motion?.[0]>0&&/^infected[1-2](L[1-3])?$/.test(o.k)&&!scare);i1("rigActiveV26",rigEnabled?1:0);if(rigEnabled){let st=o.motion[0]-1,cycle=mode==="lab"?.66+st*.045:.82+st*.07;if(!o.rigV26)o.rigV26=rigV26(o.motion,o.pose||[0,0,0,0],o.sc,cycle,o.predatorV37||0,o.gazeV382||[0,0]).matrices;if(lastRigV28!==o.rigV26){gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);lastRigV28=o.rigV26;}}if(o.motion?.[0]>0&&asset.mouthSockets){let j=asset.mouthSockets[Math.max(0,Math.min(4,Math.round(o.motion[0])-1))];v3('jawUpper',j[0]);v3('jawLower',j[1]);}let x=o.x,z=o.z,rot=o.rot;if(o.k==='secondaryMouthV21'){let dx=delta(p.x,x,rings[p.f].size),dz=p.y-6.5-z,co=Math.cos(rot),si=Math.sin(rot);v3('mouthTarget',[co*dx-si*dz,crouchY-o.y,si*dx+co*dz]);}if(o.doorRoom){let q=o.doorRoom,u=ease(q.anim??(q.open?1:0));x-=1.04*Math.cos(rot)*u;z+=1.04*Math.sin(rot)*u;}if(o.drawerSpot){let arr=o.drawerSpot.anims||[o.drawerSpot.anim||0,0,0];let id=(o.drawerSlot??0);let u=ease(arr[id]||0)*drawerTravelV34(id);x+=Math.sin(rot)*u;z+=Math.cos(rot)*u;}if(o.swingSpotV33){let sp=o.swingSpotV33,[hx,hz]=o.hingeV33,px=sp.x+hx*Math.cos(rot)+hz*Math.sin(rot),pz=sp.y-6.5-hx*Math.sin(rot)+hz*Math.cos(rot);[x,z,rot]=swingPoseV33(x,z,rot,px,pz,ease(sp.anims?.[o.swingSlotV33]||0));}v3('origin',[x,o.y,z]);v3('scale',o.sc);const rx=o.rxV34||0;if(rx!==lastPropPitchV34){f1('rxV34',rx);lastPropPitchV34=rx;}if(rx)v3('pivotV34',o.pivotV34);f1('ry',rot-(o.cabSpot?cabOpening(o.cabSpot)*1.65:0));i1('meshMode',o.flat||0);i1('exterior',o.exterior?1:0);if(m.surfaceV358===undefined){m.surfaceV358=/^rack_(carton|pallet)/.test(m.name)?2:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/^(buildingwall|buildingceil|shaft_steel|rack_upright|rack_rail|k_(wall|trim|frame|pipe|ceil|gunmetal)|drawer|arch35_(paint|edge|steel|blue|copper))/.test(m.name)?1:0;m.finishV358=m.unlit||m.col[3]<.95||/^bio_|crew|rack_carton|rack_pallet|sign_|arch35_(paper|ink|led|amber|rubber|dark|yellow)/.test(m.name)?0:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/handle|hinge|doorpanel|pipe|chrome|arch35_(steel|copper)/i.test(m.name)?2:/wall|ceil|panel|drawer|frame|trim|steel|gunmetal|arch35_(paint|edge|blue)/i.test(m.name)?1:0;}i1('surfaceKind',m.surfaceV358);i1('finishKindV354',m.finishV358);gl.uniform4fv(U.base,o.panelLamp?(o.panelRoom.broken?[.56,.35,.065,1]:o.panelRoom.open?[.08,.76,.35,1]:[.80,.12,.055,1]):m.col);let glowV33=o.eggOnV33&&PROP_EGGS_V33[o.k]?.[3]===2&&/screen|glow|led|light|emit/i.test(m.name);v3('emit',o.alertLight?[1.6*o.alertLight,.012,.006]:glowV33?[.06,.42,.26]:m.emit);f1('power',o.alertLight?2.4:glowV33?1.8:m.strength);if(m.pbrRoughV364===undefined){let r=m.rough,mt=m.metal;if(/^(buildingfloor|k_deck|k_grate)$/.test(m.name)){r=Math.max(.24,Math.min(.34,r*.82));mt=Math.max(.82,mt);}else if(/^(buildingwall|buildingceil|k_wall|k_ceil|arch35_(paint|blue))$/.test(m.name)){r=Math.max(.30,Math.min(.48,r*.90));mt=Math.max(.40,mt);}else if(/^(k_(trim|frame|pipe|chrome|gunmetal)|arch35_(edge|steel|copper|clamp)|shaft_steel|drawerhandle)$/.test(m.name)){r=Math.max(.19,Math.min(.30,r*.80));mt=Math.max(.78,mt);}m.pbrRoughV364=r;m.pbrMetalV364=mt;}f1('rough',m.pbrRoughV364);f1('metal',m.pbrMetalV364);i1('puddleSurfaceV365',m.name==='arch35_coolant_puddle'?1:0);i1('ceilingFixtureV363',/^(shaft_light|arch35_led|k_glow)$/.test(m.name)&&(/^(shaftlight|arch35ceiling|corr_core|room_)/.test(o.k))?1:0);i1('unlit',m.unlit?1:0);i1('isGlow',m.name==='k_glow'?1:0);i1('infected',o.infected?1:0);i1('bioKind',m.name.startsWith('bio_')?({bio_skin:1,bio_shell:2,bio_fiber:3,bio_bone:4,bio_cloth:5,bio_eye:6,bio_dark:7,bio_edge38:8,bio_ankle38:9,bio_claw38:10}[m.name]||0):0);for(let [k,index,unit] of [['hasBase',m.tex,0],['hasNorm',m.normal,1],['hasEmit',m.etex,2]]){i1(k,index>=0?1:0);if(index>=0){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,textures[index]);}}gl.bindVertexArray(part.vao);if(instancesV359>0)gl.drawElementsInstanced(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0,instancesV359);else gl.drawElements(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0);perfV28.draws++;perfV28.triangles+=part.count/3*Math.max(1,instancesV359);}

const english={lobby:'Crew Quarters',medbay:'Medical Bay',control:'Control Room',cafeteria:'Mess Hall',office:'Crew Office',locker:'Crew Lockers',storage:'Storage',lab:'Research Lab',surgery:'Surgery',server:'Server Room',cold:'Cold Storage',hall:'Vaccine Vault',decon:'Decontamination',containment:'Containment',power:'Power Plant',workshop:'Workshop',cooling:'Coolant Systems',shelter:'Safe Room',cargo:'Cargo Hold',logistics:'Logistics',comms:'Communications',dock:'Docking Bay',observe:'Observation Deck',specimen:'Specimen Storage'};
const signCache={};
function makeMesh(verts,inds,mat){let vao=gl.createVertexArray();gl.bindVertexArray(vao);let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(inds),gl.STATIC_DRAW);gl.bindVertexArray(null);return [{vao,mat,count:inds.length}];}
function addMat(name,col,tex=-1,unlit=false){let i=asset.mats.length;asset.mats.push({name,col,tex,normal:-1,etex:-1,rough:.5,metal:0,emit:[0,0,0],strength:1,unlit});return i;}
function boxMesh(mat){
 if(/^building(wall|floor|ceil)$|shaft_light|shaft_yellow|guide_yellow|doorpanellamp|terminalface|liftred|drawer30_label/.test(asset.mats[mat].name)){const vv=[],ii=[];for(const [n,a,b] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,-1,0]]]){const k=vv.length/8;for(const [u,w] of [[-1,-1],[1,-1],[1,1],[-1,1]])vv.push(...n.map((x,i)=>(x+a[i]*u+b[i]*w)*.5),...n,(u+1)/2,(w+1)/2);ii.push(k,k+1,k+2,k,k+2,k+3);}return makeMesh(vv,ii,mat);}
 const v=[],idx=[],r=.035,c=.5-r;
 const face=(ps,ns,uvs)=>{const k=v.length/8;for(let j=0;j<ps.length;j++)v.push(...ps[j],...ns[j],...(uvs?uvs[j]:[.5,.5]));for(let j=1;j<ps.length-1;j++)idx.push(k,k+j,k+j+1);};
 const basis=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,-1,0]]];
 for(const [n,a,b] of basis){const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];face(corners.map(([u,w])=>n.map((x,i)=>x*.5+a[i]*u*c+b[i]*w*c)),corners.map(()=>n),corners.map(([u,w])=>[.5+u*c,.5+w*c]));}
 for(let axis=0;axis<3;axis++){const j=(axis+1)%3,k=(axis+2)%3;for(const sj of [-1,1])for(const sk of [-1,1])for(let t=0;t<3;t++){const angles=[t*Math.PI/6,(t+1)*Math.PI/6];const pts=[],ns=[];for(const [u,a] of [[-1,angles[0]],[1,angles[0]],[1,angles[1]],[-1,angles[1]]]){let n=[0,0,0],p=[0,0,0];n[j]=sj*Math.cos(a);n[k]=sk*Math.sin(a);p[axis]=u*c;p[j]=sj*c+r*n[j];p[k]=sk*c+r*n[k];pts.push(p);ns.push(n);}face(pts,ns);}}
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){const q=[x,y,z],p=q.map(a=>a*c),N=[[x,0,0],[0,y,0],[0,0,z]],m=norm(q);for(let j=0;j<3;j++){const a=N[j],b=N[(j+1)%3],ab=norm(a.map((u,i)=>u+b[i]));for(const ns of [[a,ab,m],[ab,b,m]])face(ns.map(n=>p.map((u,i)=>u+r*n[i])),ns);}}
 return makeMesh(v,idx,mat);
}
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
 ['paint',[.23,.28,.32],.48,.58],['edge',[.37,.43,.47],.76,.31],['dark',[.045,.057,.065],.16,.83],['steel',[.31,.35,.38],.88,.27],['rubber',[.026,.031,.034],.03,.94],['blue',[.055,.18,.26],.54,.42],['yellow',[.61,.32,.04],.27,.56],['copper',[.34,.16,.075],.74,.40],['paper',[.63,.59,.47],0,.94],['ink',[.05,.065,.069],0,.92],['led',[.30,.61,.77],.04,.26,[.23,.60,.94]],['amber',[.78,.25,.025],.03,.36,[.7,.17,.018]],['wireblack',[.023,.027,.030],.02,.86],['wirered',[.27,.047,.036],.04,.71],['wireblue',[.035,.13,.24],.04,.68],['clamp',[.28,.31,.33],.72,.35],['toolred',[.29,.055,.034],.48,.48],['coolant',[.028,.055,.061],.12,.12]
 ]){const i=addMat('arch35_'+key,[...c,1]);Object.assign(asset.mats[i],{metal:m,rough:r,emit:e||[0,0,0],strength:e?1.4:1});mats[key]=i;}
 function kit(name,fn){
  const buffers={};function face(mat,ps,n){const q=buffers[mat]||(buffers[mat]={v:[],i:[]}),k=q.v.length/8;for(let j=0;j<ps.length;j++)q.v.push(...ps[j],...(Array.isArray(n[0])?n[j]:n),j%2,Math.floor(j/2)%2);for(let j=1;j<ps.length-1;j++)q.i.push(k,k+j,k+j+1);}
  function bevel(mat,x,y,z,w,h,d,b=.013){
   const X=w/2,Y=h/2,Z=d/2,cut=Math.min(b,X*.45,Y*.45,Z*.8),a=X-cut,c=Y-cut;
   const ring=(zz,k)=>[[-a,-Y+k], [a,-Y+k],[X-k,-c],[X-k,c],[a,Y-k],[-a,Y-k],[-X+k,c],[-X+k,-c]].map(p=>[p[0]+x,p[1]+y,zz+z]);
   const rs=[ring(-Z,cut),ring(-Z+cut*.30,cut*.32),ring(-Z+cut,0),ring(Z-cut,0),ring(Z-cut*.30,cut*.32),ring(Z,cut)];
   face(mat,rs[0].slice().reverse(),[0,0,-1]);face(mat,rs[5],[0,0,1]);
   for(let l=0;l<5;l++)for(let j=0;j<8;j++){const k=(j+1)%8,P=[rs[l][j],rs[l][k],rs[l+1][k],rs[l+1][j]],u=P[1].map((v,i)=>v-P[0][i]),v=P[3].map((v,i)=>v-P[0][i]);face(mat,P,norm(cross(u,v)));}
  }
  function tube(mat,A,B,r,N=8){
   const d=norm(B.map((v,i)=>v-A[i])),u=norm(cross(d,Math.abs(d[1])>.92?[1,0,0]:[0,1,0])),v=norm(cross(d,u)),pt=(p,t)=>p.map((v0,i)=>v0+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));
   const len=Math.hypot(...B.map((q,i)=>q-A[i])),e=Math.min(r*.18,len*.18),stations=[[0,r-e,-1],[e,r,0],[len-e,r,0],[len,r-e,1]];for(let l=0;l<3;l++)for(let j=0;j<N;j++){const a=j*TAU/N,b=(j+1)*TAU/N,ps=[],ns=[];for(const [st,t] of [[stations[l],a],[stations[l+1],a],[stations[l+1],b],[stations[l],b]]){const [h,rr,ax]=st,nn=u.map((q,i)=>q*Math.cos(t)+v[i]*Math.sin(t));ps.push(A.map((q,i)=>q+d[i]*h+nn[i]*rr));ns.push(norm(nn.map((q,i)=>q+d[i]*ax*.70)));}face(mat,ps,ns);}
  }
  function bolt(x,y,z,r=.019){tube('steel',[x,y,z],[x,y,z+.018],r,6);bevel('steel',x,y,z+.015,r*1.65,r*1.65,.012,.003);bevel('dark',x,y,z+.019,r*.9,.004,.003,.001);}
  function panel(x,y,w,h,z=.042){bevel('dark',x,y,z-.018,w+.026,h+.026,.035,.012);bevel('paint',x,y,z,w,h,.053,.016);for(const dx of [-1,1])for(const dy of [-1,1])bolt(x+dx*(w/2-.055),y+dy*(h/2-.055),z+.032,.013);}
  fn({bevel,tube,bolt,panel});
  gpu[name]=Object.entries(buffers).flatMap(([k,q])=>makeMesh(q.v,q.i,mats[k]));
 }
 kit('arch35wall',({bevel:B,tube:T,bolt:V,panel:P})=>{
  P(0,.53,.91,.91);P(0,1.40,.91,.71);B('dark',0,1.015,.036,.94,.036,.025,.004);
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
  B('dark',-.12,.58,.096,.49,.43,.045,.008);B('blue',-.12,.58,.116,.45,.39,.12);B('dark',-.12,.61,.185,.36,.22,.025);
  B('led',-.17,.65,.201,.22,.073,.008);B('amber',.01,.55,.202,.035,.035,.009);
  for(let j=0;j<3;j++){B('dark',-.23+j*.085,.51,.198,.070,.040,.012,.004);B('rubber',-.23+j*.085,.51,.204,.055,.025,.016);}
  for(let x of [-.30,.08]){T('steel',[x,.4,.12],[x,.32,.12],.037,10);T('blue',[x,.32,.12],[x,.22,.12],.022,10);T('blue',[x,.22,.12],[x-.05,.15,.12],.022,10);T('blue',[x-.05,.15,.12],[x-.05,.03,.12],.022,10);}
  V(-.30,.75,.183);V(.05,.75,.183);
 });
 kit('arch35duct',({bevel:B,tube:T})=>{
  B('dark',0,0,0,2.96,.10,.30);B('edge',0,-.05,0,2.90,.055,.26);
  for(let x of [-1.42,1.42])B('steel',x,-.01,0,.085,.16,.34);
  for(let z of [-.095,.095]){T('steel',[-1.48,-.16,z],[1.48,-.16,z],.035,10);for(let x of [-1.43,0,1.43])T('edge',[x-.035,-.16,z],[x+.035,-.16,z],.048,10);}
  T('copper',[-1.48,-.23,0],[1.48,-.23,0],.017,8);for(let j=0;j<4;j++){const z=-.19+j*.018;T(j===1?'wireblue':j===2?'wirered':'wireblack',[-1.48,-.12,z],[1.48,-.12,z],.006,6);}for(let x of [-1.40,-.47,.47,1.40]){B('clamp',x,-.12,-.164,.033,.037,.10,.004);B('dark',x,-.095,-.164,.044,.015,.11,.003);}
  for(let x of [-1.44,1.44])B('dark',x,.05,0,.06,.16,.39);
 });
 kit('arch35ceiling',({bevel:B})=>{
  B('edge',0,0,0,1.10,.065,1.20);B('dark',0,-.036,0,.99,.028,1.09);
  for(let j=0;j<6;j++){B('dark',0,-.043,-.37+j*.15,.84,.015,.072,.003);B('steel',0,-.052,-.37+j*.15,.78,.035,.042);}
  for(let z of [-.47,.47])B('led',0,-.043,z,.68,.018,.045);
 });
 kit('arch35viewport',({bevel:B,bolt:V})=>{for(let x of [-1.39,1.39]){B('edge',x,.98,.035,.10,1.80,.085);B('rubber',x*.95,.98,.081,.048,1.64,.025);for(let y of [.25,.65,1.1,1.65])V(x,y,.085,.014);}for(let y of [.13,1.83]){B('edge',0,y,.035,2.80,.10,.085);B('rubber',0,y<1?y+.07:y-.07,.078,2.62,.037,.022);}});
 for(let variant=0;variant<2;variant++)kit('arch35layerWall'+variant,({bevel:B,tube:T,bolt:V})=>{const y=variant===0?0:-.045;T('steel',[-.49,y,.033],[.49,y,.033],.038,12);T('copper',[-.49,y-.065,.023],[.49,y-.065,.023],.014,8);for(let j=0;j<4;j++){const z=.014+j*.013;T(j===1?'wireblue':j===2?'wirered':'wireblack',[-.49,y+.075,z],[.49,y+.075,z],.0065,6);}for(const x of [-.38,.37]){B('dark',x,y,.014,.062,.142,.027,.004);B('clamp',x,y,.042,.036,.092,.094,.006);B('clamp',x,y+.075,.035,.029,.041,.070,.004);V(x,y-.050,.062,.008);V(x,y+.100,.065,.007);}if(variant===1){B('blue',.20,y-.113,.05,.18,.11,.075,.009);B('edge',.20,y-.113,.091,.15,.085,.012,.003);for(const x of [.14,.26])V(x,y-.113,.098,.008);}});
 kit('arch35notes',({bevel:B})=>{
  B('dark',0,0,0,.53,.42,.045);B('paper',-.11,.035,.035,.24,.29,.008);
  B('paper',.13,-.035,.036,.17,.20,.008);B('yellow',-.11,.16,.044,.085,.026,.006);
  for(let j=0;j<6;j++)B('ink',-.11,.115-j*.032,.042,.15-(j%3)*.018,.006,.002,.001);
  for(let j=0;j<4;j++)B('ink',.13,.02-j*.035,.043,.11,.005,.002,.001);
 });
 kit('arch35abandonedToolbox',({bevel:B,tube:T})=>{
 B('dark',0,.027,0,.42,.045,.26,.008);B('toolred',0,.102,0,.40,.16,.25,.018);B('edge',0,.184,0,.415,.025,.26,.005);
 B('toolred',-.015,.224,-.035,.39,.045,.24,.008);B('dark',0,.242,-.035,.24,.018,.14,.004);
 for(const x of [-.13,.13]){B('steel',x,.155,.135,.055,.047,.018,.004);B('dark',x,.175,.142,.036,.023,.012,.003);}
 T('steel',[-.10,.263,-.035],[-.10,.305,-.035],.011,6);T('steel',[-.10,.305,-.035],[.10,.305,-.035],.011,6);T('steel',[.10,.305,-.035],[.10,.263,-.035],.011,6);
 T('steel',[.22,.025,.04],[.41,.025,.14],.014,6);T('rubber',[-.37,.026,-.13],[-.23,.026,-.06],.021,6);T('steel',[-.23,.026,-.06],[-.10,.026,.005],.009,6);
 });
 kit('arch35abandonedVent',({bevel:B,tube:T,bolt:V})=>{
 B('dark',0,0,0,.43,.30,.025,.006);B('edge',0,.145,.028,.43,.027,.04,.004);B('edge',-.20,0,.028,.03,.30,.04,.004);B('edge',0,-.145,.028,.43,.027,.04,.004);
 for(let j=0;j<6;j++){let y=-.105+j*.042;const bend=j===2||j===3?.085:j===4?.045:.025;T('steel',[-.18,y,.025],[.01,y-.009,bend],.012,6);T('steel',[.01,y-.009,bend],[.18,y-.02,.035],.012,6);}
 T('steel',[.20,.14,.027],[.215,-.025,.095],.014,6);T('steel',[.215,-.025,.095],[.20,-.14,.04],.014,6);V(-.18,.12,.038,.009);V(-.18,-.12,.038,.009);
 });
 kit('arch35abandonedCable',({tube:T,bevel:B})=>{
 const pts=[[-.33,.021,-.09],[-.18,.021,.04],[.02,.021,.13],[.21,.021,.06],[.25,.021,-.13],[.08,.021,-.18],[-.07,.021,-.08]];
 for(let j=1;j<pts.length;j++)T('wireblack',pts[j-1],pts[j],.014,6);
 for(let j=1;j<pts.length;j++)T('wireblue',pts[j-1].map((v,i)=>v+(i===2?.027:0)),pts[j].map((v,i)=>v+(i===2?.027:0)),.006,6);
 B('dark',-.35,.025,-.10,.065,.04,.05,.006);B('steel',-.392,.025,-.10,.03,.025,.03,.004);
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
    add(service?'arch35service':'arch35wall',cx,z,rot,1,h(x)/1.94,1,0,deco);layerPanelV357(add,cx,z,rot,h(x),x*131+y*23+dx*7+dy*11,service);
    if((x*11+y*7+dx)%19===0)add('arch35notes',cx-dx*.105,z-dy*.105,rot,.65,.65,.65,1.12,deco);
    if((x*7+y*11+dy)%23===0)add('arch35tool',cx-dx*.11,z-dy*.11,rot,.7,.7,.7,.92,deco);
  }}
 }else{
  for(let x=0;x<n;x+=3)for(const side of [-1,1]){
   const a=r.rooms.find(a=>(a.y0===1?-1:1)===side&&x+1.5>=a.x0&&x+1.5<a.x1);
   if(!a){add('arch35viewport',x+1.5,side*1.42,side<0?0:Math.PI,1,1,1,0,deco);continue;}if(a.doorX===x+1)continue;
   for(let j=0;j<3;j++){const cx=x+j+.5;if(Math.abs(cx-a.doorX-.5)<.75)continue;
    const rot=side<0?0:Math.PI,z=side*1.42;
    add(j===1&&x%9===0?'arch35service':'arch35wall',cx,z,rot,1,.94,1,0,deco);layerPanelV357(add,cx,z,rot,1.94*.94,(x+j)*131+side*23,j===1&&x%9===0);
    if(j===0&&x%12===0)add('arch35notes',cx,z-side*.13,rot,.64,.64,.64,1.15,deco);
   }
  }
 }
 for(let x=1.5;x<n-1;x+=3){if(!walk(Math.floor(x),6)||r.lifts.some(q=>Math.abs(delta(q,x,n))<2.5))continue;for(let side of [-1,1]){const y=6+side;if(!walk(Math.floor(x),y))continue;add('arch35duct',x,side*1.0,0,1,1,1,h(x)-.09,deco);}if(Math.floor(x/3)%2===0)add('arch35ceiling',x,0,0,1,1,1,h(x)-.06,deco);}
}


function initAbandonedPuddleV365(){
 const mat=addMat('arch35_coolant_puddle',[.034,.063,.070,1]);Object.assign(asset.mats[mat],{rough:.105,metal:.05});
 for(let variant=0;variant<3;variant++){const v=[0,0,0,0,1,0,.5,.5],ix=[],N=40;for(let j=0;j<=N;j++){const a=j*TAU/N,r=.80+.12*Math.sin(a*3+variant*1.7)+.08*Math.cos(a*7-variant);const x=Math.cos(a)*r*.5,z=Math.sin(a)*r*.5;v.push(x,0,z,0,1,0,x+.5,z+.5);if(j<N)ix.push(0,j+2,j+1);}gpu['arch35abandonedPuddle'+variant]=makeMesh(v,ix,mat);}
}
function abandonedSceneV365(r,add,f){
 const n=r.size,walk=(x,y)=>x>=0&&x<n&&y>=0&&y<13&&r.grid[y]?.[x]===0;
 const hash=(x,y,k)=>{let v=Math.imul(x+31,73856093)^Math.imul(y+17,19349663)^Math.imul(f+1,83492791)^Math.imul(k+1,1597334677);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;};
 const deco={cosmeticV34:true,archDetailV35:true,layerV357:true,storyMessV365:true};
 const clear=(x,z)=>!r.lifts.some(q=>Math.abs(delta(q,x,n))<3)&&!r.rooms.some(q=>Math.abs(q.doorX+.5-x)<1.5)&&!(r.spots||[]).some(q=>Math.hypot(delta(q.x,x,n),q.y-6.5-z)<1.0);
 // One maintenance incident per 12 m block, offset from the central walking route.
 for(let block=0;block<n;block+=12){
  const x=Math.min(n-2,block+2+Math.floor(hash(block,6,1)*8)),side=hash(block,6,2)<.5?-1:1,y=r.complex?6+side:6;
  if(!walk(x,y)||!walk(x,6))continue;const px=x+.5,pz=r.complex?y-6:side*.89;if(!clear(px,pz))continue;
  const rot=(hash(x,y,3)-.5)*2.4;
  add('arch35abandonedToolbox',px,pz,rot,.78,.78,.78,.004,deco);
  const offset=side*.25, puddleX=px+.56,puddleZ=pz-offset;
  if(walk(Math.floor(puddleX),y)&&clear(puddleX,puddleZ)){add('arch35abandonedPuddle'+Math.floor(hash(x,y,4)*3),puddleX,puddleZ,rot,.88,1,.57,.014,deco);if(walk(Math.floor(puddleX+.48),y)&&clear(puddleX+.48,puddleZ-.07))add('arch35abandonedPuddle'+Math.floor(hash(x,y,5)*3),puddleX+.48,puddleZ-.07,rot,.32,1,.18,.015,deco);}
  if(hash(x,y,6)<.58&&walk(x-1,y)&&clear(px-.48,pz))add('arch35abandonedCable',px-.48,pz,-rot,.62,.62,.62,.006,deco);
 }
 // Selected wall modules only, with a one-sided maintenance cluster.
 const wall=(cx,z,rot,x,y)=>{if(hash(x,y,8)>.12||!clear(cx,z))return;const off=(t,d)=>[cx+Math.cos(rot)*t+Math.sin(rot)*d,z-Math.sin(rot)*t+Math.cos(rot)*d];let p=off(.07,.115);add('arch35abandonedVent',p[0],p[1],rot,.85,.85,.85,.52,deco);p=off(-.15,.080);add('decal357_warn'+Math.floor(hash(x,y,9)*3),p[0],p[1],rot,.36,.18,1,1.48,deco);p=off(.12,.082);add('decal357_tape'+Math.floor(hash(x,y,10)*3),p[0],p[1],rot,.30,.13,1,1.18,deco);p=off(.12,.081);add('decal357_oil'+Math.floor(hash(x,y,11)*3),p[0],p[1],rot,.53,.52,1,.38,deco);};
 if(r.complex){for(let x=1;x<n-1;x+=2){const side=hash(x,6,7)<.5?-1:1;for(let step=0;step<4;step++){const y=6+side*step;if(!walk(x,y))break;if(y+side<0||y+side>=13||r.grid[y+side]?.[x]===1){wall(x+.5,y-6+side*.433,side<0?0:Math.PI,x,y);break;}}}}
 else{for(let x=1;x<n-1;x+=3){const side=hash(x,6,7)<.5?-1:1;const room=r.rooms.find(a=>(a.y0===1?-1:1)===side&&x+.5>=a.x0&&x+.5<a.x1);if(room&&Math.abs(x+.5-room.doorX-.5)>.9)wall(x+.5,side*1.42,side<0?0:Math.PI,x,6+side);}}
}
function initLayersV357(){
 const rng=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const kinds=['warn','oil','scratch','tape','soot','serial'];
 for(const kind of kinds)for(let variant=0;variant<3;variant++){
  const rand=rng(7731+variant*7159+kinds.indexOf(kind)*229),c=document.createElement('canvas');const decalScaleV362=kind==='warn'||kind==='serial'?4:2;c.width=256*decalScaleV362;c.height=128*decalScaleV362;const ctx=c.getContext('2d');ctx.scale(decalScaleV362,decalScaleV362);
  const cloud=(x,y,rx,ry,color,opacity)=>{ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+color+','+opacity+')');g.addColorStop(.5,'rgba('+color+','+(opacity*.60)+')');g.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();};
  if(kind==='oil'||kind==='soot'){for(let i=0;i<42;i++){let x=40+rand()*176,y=28+rand()*72;cloud(x,y,10+rand()*32,6+rand()*19,kind==='oil'?'35,27,15':'13,15,17',.12+rand()*.26);}if(kind==='oil'){for(let i=0;i<9;i++){const x=50+rand()*145,y=35+rand()*24;cloud(x,y+20,2+rand()*5,15+rand()*34,'47,32,14',.24+rand()*.18);}}}
  if(kind==='scratch'){for(let i=0;i<22;i++){let x=20+rand()*190,y=18+rand()*90,len=8+rand()*45;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y-6-rand()*13);ctx.strokeStyle='rgba(18,21,24,'+(.22+rand()*.40)+')';ctx.lineWidth=.9+rand()*1.7;ctx.stroke();ctx.beginPath();ctx.moveTo(x,y+1.4);ctx.lineTo(x+len,y-5-rand()*12);ctx.strokeStyle='rgba(178,183,185,'+(.15+rand()*.5)+')';ctx.lineWidth=.65+rand();ctx.stroke();}}
  if(kind==='tape'){ctx.save();ctx.translate(128,64);ctx.rotate((variant-1)*.14);ctx.fillStyle='rgba(148,131,91,.39)';ctx.fillRect(-89,-16,178,32);ctx.strokeStyle='rgba(48,42,31,.44)';ctx.lineWidth=2;ctx.strokeRect(-89,-16,178,32);for(let i=0;i<150;i++){ctx.fillStyle='rgba(64,53,34,'+rand()*.28+')';ctx.fillRect(-89+rand()*178,-16+rand()*32,1+rand()*4,1+rand()*2);}ctx.restore();}
  if(kind==='warn'||kind==='serial'){ctx.fillStyle=kind==='warn'?'#bca13f':'#b6b6a4';ctx.fillRect(15,13,226,102);ctx.strokeStyle='#292a25';ctx.lineWidth=3;ctx.strokeRect(19,17,218,94);ctx.fillStyle='#262823';ctx.fillRect(22,20,212,27);ctx.fillStyle=kind==='warn'?'#d4b754':'#d7d6c5';ctx.font='bold 17px Arial';ctx.textAlign='center';ctx.fillText(kind==='warn'?['CAUTION','HIGH VOLTAGE','PRESSURIZED'][variant]:['SERVICE PANEL','INSPECTION','SYSTEM ID'][variant],128,39);ctx.fillStyle='#282b28';ctx.font='bold 13px monospace';ctx.fillText(kind==='warn'?['AUTHORIZED CREW ONLY','ISOLATE BEFORE SERVICE','DO NOT OPEN UNDER LOAD'][variant]:['HOST / M-07','QC PASSED / 04','UNIT 03 - AUX'][variant],128,67);ctx.font='11px monospace';ctx.fillText('TECHNICAL OPERATIONS',128,89);for(let i=0;i<180;i++){let x=16+rand()*224,y=14+rand()*100;ctx.fillStyle='rgba(31,28,20,'+rand()*.22+')';ctx.fillRect(x,y,1+rand()*3,1+rand()*2);}ctx.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){let x=15+rand()*226,y=rand()>.5?13+rand()*4:111+rand()*4;ctx.fillRect(x,y,1+rand()*5,1+rand()*4);}ctx.globalCompositeOperation='source-over';}
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);setAnisoV362(gl.TEXTURE_2D,4);gl.generateMipmap(gl.TEXTURE_2D);perfV28.textureBytes+=Math.ceil(c.width*c.height*16/3);const ti=textures.push(tex)-1,m=addMat('decal357_'+kind,[1,1,1,.72],ti);Object.assign(asset.mats[m],{rough:kind==='oil'?.34:.86,metal:0,decalV357:true});gpu['decal357_'+kind+variant]=makeMesh([-.5,-.5,0,0,0,1,0,1,.5,-.5,0,0,0,1,1,1,.5,.5,0,0,0,1,1,0,-.5,.5,0,0,0,1,0,0],[0,1,2,0,2,3],m);
 }
}
function layerPanelV357(add,x,z,rot,height,seed,service){
 const deco={cosmeticV34:true,archDetailV35:true,layerV357:true};let hash=(v)=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;};
 const pick=(i)=>hash(seed*71+i*137),offset=(t,d)=>[x+Math.cos(rot)*t+Math.sin(rot)*d,z-Math.sin(rot)*t+Math.cos(rot)*d];
 const decal=(kind,i,tx,y,w,h)=>{const p=offset(tx,.071);add('decal357_'+kind+Math.floor(pick(i)*3),p[0],p[1],rot,w,h,1,y,deco);};
 if(!service){if(pick(1)<.34)decal('warn',2,-.14,height*.74,.29,.145);else if(pick(3)<.22)decal('serial',4,.12,height*.73,.23,.115);if(pick(5)<.66)decal('scratch',6,(pick(7)-.5)*.38,height*(.16+.34*pick(8)),.34,.17);if(pick(9)<.32)decal('tape',10,.14,height*.67,.22,.11);if(pick(11)<.44)decal('oil',12,-.12,height*.23,.42,.21);if(pick(13)<.14)decal('soot',14,.12,height*.81,.40,.20);}
 const p=offset(0,.105);
 if(pick(15)<.48)add('arch35layerWall'+Math.floor(pick(16)*2),p[0],p[1],rot,1,1,1,height-.22,deco);
}

function refineEquipmentV35(){for(const m of asset.mats){if(!m.name||/^bio_|crew|arch35_|sign_|rack_carton|rack_pallet/.test(m.name))continue;if(/glass|visor|window/i.test(m.name)){m.rough=Math.min(m.rough,.20);continue;}if(/chrome|steel|alumin|gunmetal|handle|hinge|metal|bolt|pipe|frame|trim/i.test(m.name)){m.metal=Math.max(m.metal,.68);m.rough=Math.min(.65,Math.max(.22,m.rough));}else if(/rubber|gasket|fabric|paper|foam/i.test(m.name)){m.metal=Math.min(m.metal,.05);m.rough=Math.max(m.rough,.78);}else if(/paint|panel|cabinet|case|wall/i.test(m.name)){m.rough=Math.max(.43,Math.min(.79,m.rough));}}}
let surfaceDetailTexV362=null,surfaceDetailSizeV362=0;
function setAnisoV362(target,requested=8){
 const ext=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
 if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(requested,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
function initSurfaceDetailV362(){
 const size=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));if(size<256)return;
 const data=new Uint8Array(size*size*2),rows=new Uint8Array(size);let seed=0x362f11;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>24;};const lattice=new Uint8Array(128*128);for(let i=0;i<lattice.length;i++)lattice[i]=rng();for(let y=0;y<size;y++)rows[y]=rng();
 for(let y=0;y<size;y++){const gy=y*128/size,iy=Math.floor(gy)&127,fy=gy-Math.floor(gy),sy=fy*fy*(3-2*fy);let stroke=rng();for(let x=0;x<size;x++){const k=(y*size+x)*2,gx=x*128/size,ix=Math.floor(gx)&127,fx=gx-Math.floor(gx),sx=fx*fx*(3-2*fx);const a=lattice[iy*128+ix]*(1-sx)+lattice[iy*128+((ix+1)&127)]*sx,b=lattice[((iy+1)&127)*128+ix]*(1-sx)+lattice[((iy+1)&127)*128+((ix+1)&127)]*sx;if((x&31)===0)stroke=rng();data[k]=Math.round((a*(1-sy)+b*sy)*.72+rng()*.28);data[k+1]=Math.round(rows[y]*.40+stroke*.28+(a*(1-sy)+b*sy)*.22+rng()*.10);}}
 try{gl.getError();const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,size,size,0,gl.RG,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);setAnisoV362(gl.TEXTURE_2D,8);gl.generateMipmap(gl.TEXTURE_2D);if(gl.getError()===gl.NO_ERROR){surfaceDetailTexV362=tex;surfaceDetailSizeV362=size;perfV28.textureBytes+=Math.ceil(size*size*2*4/3);}else gl.deleteTexture(tex);}catch(e){console.warn('Surface detail fallback',e);}finally{gl.activeTexture(gl.TEXTURE0);}
}
async function initShellKitMapV387(){
 // Offline vendored CC0 JPEGs: source displacement and roughness, packed in linear RG8.
 let tex=null;
 try{
  const decode=async s=>createImageBitmap(new Blob([assetBytesV28(s)],{type:'image/jpeg'}),{colorSpaceConversion:'none'});
  const images=await Promise.all([decode(HOST_SHELL_HEIGHT_V387),decode(HOST_SHELL_ROUGH_V387)]),size=Math.min(1024,gl.getParameter(gl.MAX_TEXTURE_SIZE)),canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),data=new Uint8Array(size*size*2);
  for(let j=0;j<2;j++){ctx.clearRect(0,0,size,size);ctx.drawImage(images[j],0,0,size,size);const pixels=ctx.getImageData(0,0,size,size).data;for(let i=0;i<size*size;i++)data[i*2+j]=pixels[i*4];images[j].close();}
  gl.useProgram(prog);gl.activeTexture(gl.TEXTURE12);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,size,size,0,gl.RG,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);setAnisoV362(gl.TEXTURE_2D,8);if(gl.getError()!==gl.NO_ERROR)throw Error('CC0 shell texture upload failed');i1('shellKitReadyV387',1);perfV28.textureBytes+=Math.ceil(data.length*4/3);
 }catch(e){console.warn('CC0 shell map decode failed',e);gl.useProgram(prog);i1('shellKitReadyV387',0);if(tex)gl.deleteTexture(tex);}finally{gl.activeTexture(gl.TEXTURE0);}
}
function finishCreatureMaterialsV372(){
 const palette={bio_skin:[[.245,.255,.218,1],.53],bio_shell:[[.045,.058,.054,1],.39],bio_fiber:[[.112,.067,.061,1],.34],bio_bone:[[.43,.40,.31,1],.48],bio_cloth:[[.064,.085,.082,1],.85]};
 for(const m of asset.mats)if(palette[m.name]){const [col,rough]=palette[m.name];Object.assign(m,{col,rough,metal:0});}
}
function brushCreatureV372(bytes,name,mat){
 if(!/^infected[1-5](L[1-3])?$/.test(name)||!/^bio_/.test(mat.name))return bytes;
 const v=new Float32Array(bytes.slice().buffer),stage=Number(name[8])-1,t=stage/4,lod=Number(name.split('L')[1]||0),detail=[1,.65,.25,0][lod];
 const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
 const field=(x,y,z,g,w)=>{
  const arm=g>1.5&&g<2.5,torso=g<.5,side=smooth(.015,.15,x);
  let d=0;
  if(torso)d+=(.010+.025*t)*Math.exp(-(((y-1.37)/.17)**2))*side*smooth(1.02,1.13,y)*(1-smooth(1.46,1.55,y));
  if(arm)d+=(.007+.016*t)*Math.sin(Math.PI*smooth(.70,1.48,y))*w*side;
  if(mat.name==='bio_cloth'){const fold=Math.sin(y*42+z*11+Math.sin(x*19)*.6);d+=detail*.0018*fold*Math.sin(y*13+x*9);}
  if(mat.name==='bio_shell'||mat.name==='bio_fiber')d+=detail*(.0015+.0018*t)*Math.sin(y*32+x*18)*Math.sin(z*24-y*11);
  return d;
 };
 for(let i=0;i<v.length;i+=8){
  const x=v[i],y=v[i+1],z=v[i+2],g=v[i+6],w=v[i+7],nx=v[i+3],ny=v[i+4],nz=v[i+5],d=field(x,y,z,g,w),e=.0015;
  const gx=(field(x+e,y,z,g,w)-field(x-e,y,z,g,w))/(2*e),gy=(field(x,y+e,z,g,w)-field(x,y-e,z,g,w))/(2*e),gz=(field(x,y,z+e,g,w)-field(x,y,z-e,g,w))/(2*e),along=gx*nx+gy*ny+gz*nz;
  const ax=nx-(gx-along*nx),ay=ny-(gy-along*ny),az=nz-(gz-along*nz),len=Math.hypot(ax,ay,az)||1;
  v[i]+=nx*d;v[i+1]+=ny*d;v[i+2]+=nz*d;v[i+3]=ax/len;v[i+4]=ay/len;v[i+5]=az/len;
 }
 return new Uint8Array(v.buffer);
}
function beastShapeV375(stage){
 const t=(stage-3)/2,fore=.80+.07*t,rear=.72+.035*t;
 return {t,fore,rear,frontZ:.37+.08*t,rearZ:-.47-.08*t,frontX:.24+.055*t,rearX:.20+.035*t,headZ:.66+.10*t};
}
// V38.7 creature release candidate: refine imported canine mesh without replacing its source.
function refineCanineV387(src){
 const P=Array.from({length:src.p.length/3},(_,i)=>src.p.slice(i*3,i*3+3).map(x=>x/10000)),edges=new Map(),neighbors=P.map(()=>new Set());
 const key=(a,b)=>a<b?a+':'+b:b+':'+a;
 const edge=(a,b,o)=>{const k=key(a,b);if(!edges.has(k))edges.set(k,{a,b,opp:[]});edges.get(k).opp.push(o);neighbors[a].add(b);neighbors[b].add(a);};
 for(let i=0;i<src.i.length;i+=3){const [a,b,c]=src.i.slice(i,i+3);edge(a,b,c);edge(b,c,a);edge(c,a,b);}
 // Bounded Loop-style smoothing preserves the tooth root and tapered crown.
 const Q=P.map((p,i)=>{const ns=[...neighbors[i]],boundary=ns.filter(j=>edges.get(key(i,j)).opp.length!==2);if(!ns.length||boundary.length)return p.slice();const beta=ns.length===3?3/16:3/(8*ns.length);return p.map((x,d)=>x*.65+.35*((1-ns.length*beta)*x+beta*ns.reduce((s,j)=>s+P[j][d],0)));});
 for(const e of edges.values()){e.index=Q.length;Q.push(P[e.a].map((x,d)=>{const midpoint=(x+P[e.b][d])*.5;return e.opp.length===2?midpoint*.45+.55*(.375*(x+P[e.b][d])+.125*(P[e.opp[0]][d]+P[e.opp[1]][d])):midpoint;}));}
 const I=[];for(let i=0;i<src.i.length;i+=3){const [a,b,c]=src.i.slice(i,i+3),ab=edges.get(key(a,b)).index,bc=edges.get(key(b,c)).index,ca=edges.get(key(c,a)).index;I.push(a,ab,ca,b,bc,ab,c,ca,bc,ab,bc,ca);}
 return {p:Q.flatMap(p=>p.map(x=>Math.round(x*10000))),i:I};
}
function initBeastsV375(){
 const mat=(n,c,r)=>{let i=asset.mats.findIndex(m=>m.name===n);if(i<0){i=addMat(n,[...c,1]);asset.mats[i].rough=r;}return i;};
 const shell=mat('bio_shell',[.045,.058,.054],.39),fiber=mat('bio_fiber',[.112,.067,.061],.34),cloth=mat('bio_cloth',[.064,.085,.082],.85),bone=mat('bio_bone',[.43,.40,.31],.48),dark=mat('bio_dark',[.012,.014,.016],.76),skin=mat('bio_skin',[.245,.255,.218],.53),edge=mat('bio_edge38',[.08,.018,.021],.32),ankle=mat('bio_ankle38',[.063,.054,.048],.75),claw=mat('bio_claw38',[.027,.023,.020],.34);
 // Cache the subdivided external canine once, not once per tooth instance.
 const refinedTooth=refineCanineV387(HOST_KIT_V387.tooth.lods[0]);
 for(let stage=3;stage<=5;stage++)for(let lod=0;lod<4;lod++){
 const q=beastShapeV375(stage),t=q.t,S=[24,18,12,8][lod],M=new Map();
 const mesh=m=>{if(!M.has(m))M.set(m,{v:[],i:[]});return M.get(m);};
 const imported={};
 function kit(m,id,group,warp,flip=false){
  const raw=HOST_KIT_V387[id].lods[lod],src=id==='tooth'&&lod===0?refinedTooth:raw,b=mesh(m),base=b.v.length/8,P=[],N=[];
  for(let i=0;i<src.p.length;i+=3){P.push(warp(src.p[i]/10000,src.p[i+1]/10000,src.p[i+2]/10000));N.push([0,0,0]);}
  let count=0;
  for(let i=0;i<src.i.length;i+=3){const a=src.i[i],c=src.i[i+(flip?2:1)],d=src.i[i+(flip?1:2)],nn=cross(P[c].map((v,k)=>v-P[a][k]),P[d].map((v,k)=>v-P[a][k]));if(Math.hypot(...nn)<1e-10)continue;for(const v of [a,c,d])for(let k=0;k<3;k++)N[v][k]+=nn[k];b.i.push(base+a,base+c,base+d);count++;}
  for(let i=0;i<P.length;i++){const n=norm(N[i]);b.v.push(...P[i],...(Math.hypot(...n)>.5?n:[0,1,0]),group,id==='tooth'?1:0);}
  if(!count)throw Error('Imported mesh empty: '+id);imported[id]=(imported[id]||0)+count;
 }
 // Swept organic volumes, using local tangent frames; surface lobes are continuous along each sweep.
 function sweep(m,points,group=0,sides=S,detail=.025){
 const b=mesh(m),base=b.v.length/8,rows=[],sub=lod===0&&sides>=14?2:1;
 // Interpolated control rings with bounded radii and continuous tangent frame.
 const sample=(a,b,c,d,t,k)=>{const t2=t*t,t3=t2*t;let v=.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);return k===3||k===4?Math.max(.001,Math.min(Math.max(b[k],c[k])*1.12,v)):v;};
 for(let j=0;j<points.length-1;j++)for(let z=0;z<sub;z++){let a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)],u=z/sub;rows.push([...Array.from({length:5},(_,k)=>sample(a,b,c,d,u,k)),(b[5]??0)*(1-u)+(c[5]??0)*u]);}rows.push(points[points.length-1]);
 const rings=[];let oldU=null;
 for(let j=0;j<rows.length;j++){
 const p=rows[j],a=rows[Math.max(0,j-1)],c=rows[Math.min(rows.length-1,j+1)],axis=norm(c.slice(0,3).map((x,k)=>x-a[k]));
 let U=oldU?norm(oldU.map((x,k)=>x-axis[k]*dot(oldU,axis))):norm(cross(axis,Math.abs(axis[0])>.94?[0,0,1]:[1,0,0]));
 if(Math.hypot(...U)<.5)U=norm(cross(axis,Math.abs(axis[0])>.94?[0,0,1]:[1,0,0]));oldU=U;const V=norm(cross(axis,U)),ring=[];
 for(let i=0;i<sides;i++){const ang=TAU*i/sides,co=Math.cos(ang),si=Math.sin(ang),f=j/sub,r=1+detail*(Math.sin(ang*5+f*.46)+.5*Math.cos(ang*9-f*.37));ring.push(p.slice(0,3).map((x,k)=>x+r*(U[k]*co*p[3]+V[k]*si*p[4])));}rings.push(ring);
 }
 // Surface normals from longitudinal and circumferential derivatives, including changing radius.
 for(let j=0;j<rows.length;j++)for(let i=0;i<=sides;i++){const k=i%sides,p=rings[j][k],l=rings[j][(k+sides-1)%sides],r=rings[j][(k+1)%sides],a=rings[Math.max(0,j-1)][k],c=rings[Math.min(rows.length-1,j+1)][k],normal=norm(cross(r.map((x,k)=>x-l[k]),c.map((x,k)=>x-a[k])));b.v.push(...p,...normal,group,rows[j][5]??0);}
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<sides;i++){const a=base+j*(sides+1)+i,c=a+sides+1;b.i.push(a,a+1,c,a+1,c+1,c);}
 // Close swept anatomy at both ends: no see-through holes at tips or separated joints.
 for(const end of [0,rows.length-1]){const start=end===0,p=rows[end],near=rows[start?1:end-1],n=norm(p.slice(0,3).map((x,k)=>x-near[k])),center=b.v.length/8;b.v.push(...p.slice(0,3),...n,group,p[5]??0);
 // Independent cap normals prevent specular pinching on sealed limb and oral junctions.
 const ring=b.v.length/8;for(let i=0;i<sides;i++)b.v.push(...rings[end][i],...n,group,p[5]??0);
 for(let i=0;i<sides;i++){const next=ring+(i+1)%sides;if(start)b.i.push(center,next,ring+i);else b.i.push(center,ring+i,next);}}
 }
 const body=(m,points,n=S)=>sweep(m,points,0,n,.035);
 // Horizontal trunk: narrower hips, deep thorax, tapering neck. Forward is +Z.
 body(stage===3?skin:stage===4?fiber:shell,[[0,q.rear,-.72-.09*t,.004,.004],[0,q.rear+.01,-.61-.08*t,.15,.18],[0,q.rear+.04,-.40,.21,.19],[.012,q.rear+.07,-.17,.23,.21],[.025,q.fore-.025,.07,.27+.035*t,.25],[.025,q.fore,.28,.29+.04*t,.27],[.014,q.fore-.035,.46,.21,.19],[0,q.fore-.075,.55,.09,.10],[0,q.fore-.08,.59,.003,.003]]);
 body(fiber,[[0,q.rear-.13,-.49,.004,.004],[0,q.rear-.14,-.34,.13,.15],[0,q.fore-.17,-.02,.19,.18],[0,q.fore-.20,.24,.20,.19],[0,q.fore-.14,.43,.11,.13],[0,q.fore-.11,.49,.004,.004]],Math.max(8,S>>1));
 // Sculpted open oral silhouette: upper cranium, separate mandible, recessed palate and rooted dentition.
 const hy=q.fore-.11,hz=q.headZ,headMat=stage<5?bone:shell,med=Math.max(8,S>>1),small=Math.max(6,S>>2);
 sweep(headMat,[[0,hy+.035,hz-.35,.003,.003],[0,hy+.072,hz-.25,.14,.12],[0,hy+.10,hz-.09,.16+.025*t,.13],[.012,hy+.065,hz+.09,.132,.095],[.009,hy+.035,hz+.23,.083,.057],[0,hy+.022,hz+.28,.004,.004]],9,S,.026);
 // Keep the dark inner throat behind the visible gap instead of filling the mouth with a solid volume.
 sweep(dark,[[0,hy-.085,hz-.26,.002,.002],[0,hy-.105,hz-.17,.091,.087],[0,hy-.115,hz-.095,.072,.071],[0,hy-.12,hz-.035,.003,.003]],9,med,.02);
 sweep(dark,[[0,hy-.047,hz-.12,.003,.003],[0,hy-.043,hz+.015,.091,.022],[0,hy-.034,hz+.17,.067,.017],[0,hy-.028,hz+.25,.003,.003]],9,med,.018);
 // The internal floor and tongue are recessed below the tooth crowns, with the mandible.
 sweep(dark,[[0,hy-.187,hz-.137,.006,.004],[0,hy-.204,hz-.04,.067,.016],[0,hy-.219,hz+.105,.059,.014],[0,hy-.175,hz+.21,.008,.006]],11,med,.018);
 sweep(fiber,[[0,hy-.187,hz-.125,.005,.005],[.006,hy-.184,hz-.055,.044,.014],[.013,hy-.192,hz+.045,.039,.011],[.008,hy-.179,hz+.115,.022,.008],[.006,hy-.171,hz+.143,.003,.003]],11,small,.018);
 // Group 11 is the jaw hinge; every lower tooth and gum follows it.
 sweep(stage===3?skin:shell,[[0,hy-.13,hz-.23,.004,.004],[0,hy-.184,hz-.105,.094,.042],[0,hy-.221,hz+.045,.093,.037],[0,hy-.208,hz+.17,.075,.030],[0,hy-.155,hz+.26,.004,.004]],11,med,.025);
 for(const side of [-1,1]){
  const x=side;
  sweep(edge,[[x*.041,hy-.057,hz-.13,.004,.006],[x*.097,hy-.045,hz-.035,.019,.019],[x*.092,hy-.039,hz+.075,.018,.017],[x*.069,hy-.035,hz+.19,.015,.013],[x*.026,hy-.029,hz+.252,.004,.004]],9,med,.025);
  sweep(edge,[[x*.040,hy-.151,hz-.14,.006,.006],[x*.083,hy-.178,hz-.025,.016,.021],[x*.082,hy-.186,hz+.07,.018,.017],[x*.063,hy-.178,hz+.175,.014,.014],[x*.025,hy-.15,hz+.245,.004,.004]],11,med,.03);
  // Low-profile asymmetrical cranial flanges blend into the skull rather than projecting as spheres.
  if(lod<3)sweep(headMat,[[x*.065,hy+.12,hz-.22,.006,.007],[x*.131,hy+.13,hz-.12,.023,.028],[x*.137,hy+.105,hz+.015,.019,.024],[x*.093,hy+.069,hz+.15,.009,.013],[x*.063,hy+.047,hz+.22,.003,.004]],9,small,.023);
  const teeth=6+stage-3;
  for(let j=0;j<teeth;j++){const u=j/(teeth-1),z=hz-.025+u*.241,xx=x*(.088-.046*u),len=(.041+.035*Math.sin(Math.PI*u)+.010*Math.sin(j*2.4+side))*(1+.12*t),r=.012+.004*Math.sin(Math.PI*u);
   // Actual anatomical canine crown/root transformed into each irregular tooth socket.
   const toothWarp=(lower)=> (a,b,c)=>{const taper=1-.68*Math.pow(c,2.2),w=r*2.02*taper,lean=.012*Math.sin(j*2.17+side*1.9+(lower?1.5:0)),tilt=.17*Math.sin(j*1.83+side),px=(a-.5)*w,pz=(b-.5)*w*.90,offset=lower?hy-.191+u*.026:hy-.030;return [xx*(1-.07*c)+px*Math.cos(tilt)-pz*Math.sin(tilt)+lean*c,offset+(lower?1:-1)*c*len*(lower?.86:1.17),z+pz*Math.cos(tilt)+px*Math.sin(tilt)+c*c*(.019+.008*Math.sin(j*1.3+side))];};
   kit(bone,'tooth',9,toothWarp(false));kit(bone,'tooth',11,toothWarp(true),true);
  }
  // Overlapping jaw hinge musculature remains behind the tooth row.
  for(let j=0;j<(lod<2?3:1);j++){const dz=j*.036;
   sweep(fiber,[[x*.073,hy+.015,hz-.215+dz,.008,.009,0],[x*.129,hy-.045,hz-.165+dz,.023,.016,.24],[x*.111,hy-.119,hz-.135+dz,.019,.013,.72],[x*.090,hy-.167,hz-.102+dz,.007,.007,1]],12,small,.024);
  }
 }
 // Real upper and lower gingiva, recessed inside the alien mouth rim; original rim remains a connective seam.
 kit(edge,'gumUpper',9,(a,b,c)=>[(a-.5)*(.174+.012*t)*(1-.40*c),hy-.068+b*.041,hz-.060+c*.302]);
 kit(edge,'gumLower',11,(a,b,c)=>[(a-.5)*(.152+.012*t)*(1-.38*c),hy-.218+b*.039+.043*c*c,hz-.055+c*.295]);
 // Back plates and tapered spines, increasingly alien by stage.
 for(let j=0;j<5+stage;j++){const z=-.48+j*.105,y=q.rear+.17+(q.fore-q.rear)*Math.min(1,j/7),x=.045*Math.sin(j*1.7);body(stage<5?bone:shell,[[x,y-.08,z,.065,.075],[x,y+.035,z-.015,.055,.065],[x+.018,y+.12+.06*t,z-.07,.028,.035],[x+.028,y+.16+.09*t,z-.12,.002,.002]],Math.max(6,S>>1));}
 // Layered rib-like carapace and connective tissue: stage 3 retains organic skin, later stages acquire thicker armour.
 for(const side of [-1,1])for(let j=0;j<4+stage-3;j++){
 const z=-.29+j*.13,y=q.fore-.07,x=side*(.17+.04*Math.sin(j*.8)),w=.028+.012*t;
 sweep(edge,[[x*.76,y+.09,z-.025,.009,.009],[x*1.05,y+.04,z,.041,.075],[x*1.37,y-.015,z+.025,.037,.079],[x*1.29,y-.13,z+.065,.032,.057],[x*.95,y-.19,z+.09,.005,.006]],0,Math.max(8,S>>1),.05);
 sweep(stage===3?bone:stage===4&&j%2===0?bone:shell,[[x*.65,y+.13,z-.03,.003,.003],[x,y+.09,z,w,.065],[x*1.37,y-.015,z+.025,w*1.08,.075],[x*1.29,y-.13,z+.065,w*.75,.046],[x*.90,y-.21,z+.09,.003,.003]],0,Math.max(8,S>>1),.045);
 }
 // Stage 4 develops a second shoulder carapace; stage 5 grows lateral horn ridges.
 if(stage>=4)for(const side of [-1,1]){
 const x=side*(q.frontX-.045),z=q.frontZ-.09;
 sweep(shell,[[x*.75,q.fore-.035,z-.17,.003,.003],[x,q.fore+.05,z-.10,.085,.08],[x*1.06,q.fore+.13,z,.07,.065],[x*1.13,q.fore+.20+.06*t,z-.07,.032,.032],[x*1.17,q.fore+.24+.10*t,z-.15,.002,.002]],0,Math.max(10,S>>1),.04);
 if(stage===5)sweep(shell,[[side*.10,hy+.05,q.headZ-.16,.04,.04],[side*.18,hy+.10,q.headZ-.18,.035,.031],[side*.22,hy+.14,q.headZ-.30,.018,.017],[side*.24,hy+.17,q.headZ-.42,.002,.002]],9,Math.max(8,S>>1));
 }

 // A single torn fabric strip and crew badge embedded in flank, not a human torso.
 if(stage<5)body(cloth,[[-.17,q.rear+.06,-.48,.004,.004],[-.21,q.rear+.08,-.30,.035,.12],[-.24,q.fore-.04,-.08,.024,.14],[-.21,q.fore-.08,.10,.003,.003]],Math.max(8,S>>1));
 // Limbs use their own rest coordinates: Y along the two connected segments, group 1..4, 5..8 for distal claws.
 for(let k=0;k<4;k++){
 const front=k<2,side=k%2?1:-1,x=side*(front?q.frontX:q.rearX),z=front?q.frontZ:q.rearZ,y=front?q.fore:q.rear,wide=front?(side>0?1.16:1):.83,r=.115*wide*(1+.13*t),g=k+1;
 const elbowY=y*.52,elbowZ=z+(front?-.13:.15),footZ=z+(front?.12:-.13);
 sweep(stage===3?(front&&side>0?fiber:skin):stage===4&&side<0?skin:shell,[[x*.85,y+.07,z,.045,.05,0],[x,y,z,r,r*.89,0],[x*1.08,y*.78,(z+elbowZ)*.5,r*.84,r*.78,.48],[x*1.10,elbowY,elbowZ,r*.62,r*.67,1]],g,S,.04);
 sweep(stage===3?(front&&side>0?fiber:skin):stage===4&&front&&side>0?fiber:shell,[[x*1.10,elbowY,elbowZ,r*.63,r*.68,0],[x*1.12,elbowY*.60,(elbowZ+footZ)*.5,r*.47,r*.48,.5],[x*1.12,.09,footZ,r*.39,r*.40,1]],g+4,S,.035);
 // Imported anatomy is warped into the two limb bones; retain an embedded tendon at the hinge.
 if(front&&side>0){
  kit(fiber,'biceps',g,(a,b,c)=>[x*(1+.10*c)+r*.47+(a-.5)*r*1.78,y+.015+(elbowY-y-.015)*c,z+(elbowZ-z)*c+(b-.5)*r*1.90+.025*Math.sin(Math.PI*c)]);
  kit(fiber,'brachialis',g+4,(a,b,c)=>[x*(1.10+.02*c)+r*.27+(a-.5)*r*(1.24-.36*c),elbowY+(.102-elbowY)*c,elbowZ+(footZ-elbowZ)*c+(b-.5)*r*(1.42-.44*c)]);
  sweep(bone,[[x*1.10+r*.45,elbowY+.018,elbowZ,.008,.009],[x*1.12+r*.38,elbowY*.60,(elbowZ+footZ)*.5,.014,.012],[x*1.12+r*.23,.12,footZ,.004,.004]],g+4,Math.max(6,S>>2),.02);
 }
 // Foot pads and three hooked claws are rigidly attached to the distal segment.
 sweep(ankle,[[x*1.12,.09,footZ-.055,.004,.004,1],[x*1.12,.065,footZ,.067*wide,.052,1],[x*1.12,.055,footZ+.085,.063*wide,.038,1],[x*1.12,.04,footZ+.12,.004,.004,1]],g+4,Math.max(8,S>>1));
 for(let j=-1;j<=1;j++)sweep(claw,[[x*1.12+j*.04,.056,footZ+.075,.019,.018,1],[x*1.12+j*.05,.038,footZ+.145,.013,.013,1],[x*1.12+j*.055,.012,footZ+.18+.02*t,.002,.002,1]],g+4,Math.max(6,S>>1));
 }
 // Surviving workwear is shaped around the upper leg and shoulder, with layered seam piping.
 if(stage<5)for(let k=0;k<4;k++){
 const front=k<2,side=k%2?1:-1;if(front&&side>0||stage===4&&side>0)continue;
 const x=side*(front?q.frontX:q.rearX),z=front?q.frontZ:q.rearZ,y=front?q.fore:q.rear,g=k+1,w=front?.134:.116;
 sweep(cloth,[[x*.88,y+.065,z,.025,.025],[x,y+.025,z,w*.92,w],[x*1.04,y-.07,z-.025,w,w*.94],[x*1.07,y-.17,z+(front?-.05:.05),w*.76,w*.70],[x*1.08,y-.20,z+(front?-.06:.06),.013,.016]],g,Math.max(10,S>>1),.055);
 if(lod<2&&side<0&&front)for(let j=0;j<2;j++)sweep(bone,[[x-.085,y-.07-j*.035,z-.055,.004,.004],[x-.118,y-.07-j*.035,z,.008,.008],[x-.09,y-.07-j*.035,z+.062,.004,.004]],g,8,.01);
 }
 // Imported deltoid anatomy bends around the back and shoulder while retaining the parasite outline.
 kit(fiber,'deltoid',0,(a,b,c)=>[q.frontX*.65+(a-.5)*.19+.10*Math.sin(Math.PI*c),q.fore+.055+(b-.5)*.16+.065*Math.sin(Math.PI*c),q.frontZ-.29+.41*c]);
 for(let j=0;j<2+stage-3;j++){
 const z=q.frontZ-.20+j*.055,x=q.frontX*.72+j*.012,y=q.fore+.10+.025*Math.sin(j*1.4);
 sweep(fiber,[[x*.65,y-.09,z-.13,.012,.013],[x,y,z-.095,.047+.01*t,.054],[x+.065,y+.09+.025*t,z-.015,.050+.014*t,.061],[x+.105,y+.045,z+.08,.043,.050],[x+.08,y-.045,z+.13,.023,.026],[x*.9,y-.10,z+.14,.004,.004]],0,Math.max(10,S>>1),.06);
 }
 // Long tapered stabilising tail; slight motion driven independently from trunk.
 sweep(shell,[[0,q.rear,-.55,.10,.10],[0,q.rear-.02,-.78,.075,.07],[.035,q.rear-.09,-1.00-.10*t,.05,.05],[.08,q.rear-.19,-1.19-.16*t,.027,.025],[.11,q.rear-.23,-1.38-.20*t,.002,.002]],10,S,.035);
 // Measure conservative animated height envelope from every generated LOD, including head rotation.
 const pivotY=q.fore-.10,pivotZ=q.headZ-.23;let top=0;
 for(const part of M.values())for(let i=0;i<part.v.length;i+=8){const y=part.v[i+1],z=part.v[i+2],group=part.v[i+6];let bound=y+.085;if(group===9||group===11||group===12||(group===0&&z>.38))bound=pivotY+Math.hypot(y-pivotY,z-pivotZ)+.23;else if(group>=1&&group<=8)bound=y+.32;top=Math.max(top,bound);}
 (asset.beastHeightV384||={})[stage]=Math.max(asset.beastHeightV384[stage]||0,top);
 (asset.beastKitV387||={})[stage+':'+lod]=imported;
 const name='beast375_'+stage+(lod?'L'+lod:''),legacy='infected'+stage+(lod?'L'+lod:'');gpu[name]=Array.from(M.entries()).flatMap(([m,b])=>makeMesh(b.v,b.i,m));if(!gpu[name].length)throw Error('Beast mesh missing: '+name);gpu[legacy]=gpu[name];(asset.infectedLOD['beast375_'+stage]||=[])[lod]=gpu[name].reduce((n,p)=>n+p.count/3,0);asset.infectedLOD['infected'+stage][lod]=asset.infectedLOD['beast375_'+stage][lod];
 }
}
function initExtras(){refineEquipmentV35();initArchitectureV35();initLayersV357();initAbandonedPuddleV365();initSurfaceDetailV362();finishCreatureMaterialsV372();initBeastsV375();rackMesh();initInteriorV30();initPropVisualV34();
 for(let [name,c,metal,lit] of [['doorpanelcase29',[.095,.12,.14,1],.60,false],['doorpanelface29',[.22,.25,.26,1],.32,false],['doorpanellamp29',[.77,.095,.055,1],0,true],['doorpanelstripe29',[.63,.59,.42,1],.1,false]]){let id=addMat(name,c,-1,lit);asset.mats[id].metal=metal;asset.mats[id].rough=.47;gpu[name]=boxMesh(id);}
 makeSecondaryMouthV21();for(let [k,c,metal] of [['drawersteel',[.10,.13,.16,1],.55],['drawerfront',[.19,.24,.28,1],.48],['drawertray',[.085,.105,.12,1],.45],['drawerhandle',[.48,.50,.51,1],.8],['itemmetal',[.53,.56,.59,1],.65],['itemblue',[.08,.42,.66,1],.25],['itemamber',[.63,.33,.08,1],.2],['itemred',[.57,.09,.12,1],.25],['jawdark',[.09,.055,.05,1],.08],['jawbone',[.52,.40,.27,1],.04]]){let i=addMat(k,c);asset.mats[i].metal=metal;gpu[k]=k.startsWith('jaw')?taperedJaw(i):boxMesh(i);}let steel=addMat('shaft_steel',[.055,.075,.09,1]);asset.mats[steel].metal=.65;asset.mats[steel].rough=.38;gpu.shaftbox=boxMesh(steel);let mi=addMat('mouth_cavity',[.025,.016,.019,1]);let mr=addMat('mouth_rim',[.26,.19,.15,1]);gpu.mouthcavity=openMouthMesh(mi);gpu.mouthrim=mouthRimMesh(mr);for(let [key,c,metal] of [['buildingwall',[.16,.20,.24,1],.55],['buildingfloor',[.095,.12,.15,1],.70],['buildingceil',[.10,.13,.16,1],.5],['terminalcase',[.12,.18,.21,1],.5],['terminalface',[.08,.55,.48,1],.1],['liftred',[1,.025,.015,1],.1]]){let j=addMat(key,c);asset.mats[j].metal=metal;asset.mats[j].rough=.4;gpu[key]=boxMesh(j);}let light=addMat('shaft_light',[.61,.79,.92,1],-1,true);gpu.shaftlight=boxMesh(light);let yellow=addMat('shaft_yellow',[.75,.36,.025,1],-1,true);gpu.shaftyellow=boxMesh(yellow);let m=addMat('guide_yellow',[.97,.56,.018,1],-1,true);let vv=[],ii=[];for(let j=0;j<=12;j++){let x=j/12;vv.push(x,0,-.5,0,1,0,x,0,x,0,.5,0,1,0,x,1);if(j<12){let k=j*2;ii.push(k,k+3,k+2,k,k+1,k+3);}}gpu.floorstripe=makeMesh(vv,ii,m);}
function makeSign(code,label,ring){let key='sign_'+code;if(signCache[key])return key;let c=document.createElement('canvas');c.width=1024;c.height=160;let ctx=c.getContext('2d');ctx.fillStyle={A:'#1d354b',B:'#6b4f17',C:'#5c1d1d',D:'#245540'}[ring];ctx.fillRect(0,0,1024,160);ctx.strokeStyle='#edf7ff';ctx.lineWidth=8;ctx.strokeRect(11,11,1002,138);ctx.fillStyle='#f0f6ff';ctx.font='600 64px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(code+'  '+label,512,82,960);let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);let tex=textures.push(t)-1,m=addMat(key,[1,1,1,1],tex,true);gpu[key]=makeMesh([-.5,-.5,0,0,0,1,0,1, .5,-.5,0,0,0,1,1,1, .5,.5,0,0,0,1,1,0, -.5,.5,0,0,0,1,0,0],[0,1,2,0,2,3],m);signCache[key]=true;return key;}
let probeFloorV356=-1;let quality=1,pitch=0,crouchY=.82,probeKey='',probeFace=0,probeReady=false,probePos=[0,0,0],probeX=[1,0,0],probeY=[0,1,0],probeBox=[9,1.1,1.5],probeTarget=null,probeFront=0,probeCubes=[];
const faceDirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],faceUps=[[0,-1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,-1,0],[0,-1,0]];
const cubeSize=64,cubeFB=gl.createFramebuffer(),cubeDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,cubeDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,cubeSize,cubeSize);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,cubeDepth);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
for(let j=0;j<2;j++){let t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);for(let k=0;k<6;k++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,gl.RGBA,cubeSize,cubeSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeCubes.push(t);}
function cubePerspective(){let n=.035,f=65;return new Float32Array([1,0,0,0,0,1,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
let infectedDetailLabel='',lodHistoryV28=new Map();
const clampV383=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(value)?value:0));
function beastScaleV384(stage,duck=0,jump=0){
 const big=[1.58,1.77,1.96][stage-3],d=clampV383(duck,0,1),top=asset.beastHeightV384?.[stage]||1.65;
 // 1.94 m nominal corridor roof; leave clearance for beams and fixtures. Height is separate from length.
 const limit=Math.max(.40,1.60-.34*d-Math.max(0,jump||0));
 return [big*(1-.33*d),Math.min(big*(1-.31*d),limit/top),big*(1-.20*d)];
}
function selectInfectedLOD(o){if(!/^infected[1-5]$/.test(o.k))return;let base=o.k;if(/^infected[3-5]$/.test(base)){const beast='beast375_'+base[8];if(gpu[beast]){base=beast;o.sc=beastScaleV384(Number(base.slice(-1)),o.pose?.[0],o.y);}}let d=Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5)),key=p.f+':'+base+':'+quality+':'+mode,forced=!!scare||mode==='lab',level=lodV28(d,lodHistoryV28.get(key),quality,forced),model=level?base+'L'+level:base;lodHistoryV28.set(key,level);if(gpu[model]){o.k=model;infectedDetailLabel=(base.startsWith('beast375_')?'BEAST '+base.slice(-1)+' · ':'HUMANOID · ')+'LOD'+level+' · '+asset.infectedLOD[base][level].toLocaleString()+' tris';}}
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
function raySceneV35(objects,ring){const candidates=[];for(const o of objects){if(o.cosmeticV34||o.exterior||o.liftPod||o.infected||o.doorRoom||o.crateV34||o.motion||o.drawerSpot||o.cabSpot||!asset.models[o.k])continue;const m=asset.models[o.k];if(/^(room_|wall_|corr_|wheel_|hub|building|floor|lift|sign_|arch35)/.test(o.k))continue;const dx=delta(o.x,p.x,ring.size),dz=o.z-(p.y-6.5),d=Math.hypot(dx,dz);if(d>6.5)continue;const w=(m.max[0]-m.min[0])*o.sc[0],h=(m.max[1]-m.min[1])*o.sc[1],dep=(m.max[2]-m.min[2])*o.sc[2];if(w<.1||h<.18||dep<.1||w>4||dep>4)continue;let co=Math.cos(o.rot),si=Math.sin(o.rot),xs=[],zs=[];for(const xx of [m.min[0],m.max[0]])for(const zz of [m.min[2],m.max[2]]){xs.push(o.x+co*xx*o.sc[0]+si*zz*o.sc[2]);zs.push(o.z-si*xx*o.sc[0]+co*zz*o.sc[2]);}let y0=o.y+m.min[1]*o.sc[1],y1=o.y+m.max[1]*o.sc[1];if(![...xs,...zs,y0,y1].every(Number.isFinite))continue;const inset=.025;candidates.push({d,lo:[Math.min(...xs)+inset,y0+inset,Math.min(...zs)+inset,0],hi:[Math.max(...xs)-inset,y1-inset,Math.max(...zs)-inset,0]});}candidates.sort((a,b)=>a.d-b.d);const selected=candidates.slice(0,quality===1&&perfV28.level===0?6:3),lo=new Float32Array(96),hi=new Float32Array(96);selected.forEach((q,i)=>{lo.set(q.lo,i*4);hi.set(q.hi,i*4);});i1('rayCountV35',selected.length);gl.uniform4fv(U['rayMinV35[0]'],lo);gl.uniform4fv(U['rayMaxV35[0]'],hi);}
function cullVisualV358(objects,eye,front,up,R,projection){
 const right=norm(cross(front,up)),vertical=norm(cross(right,front)),result=[];
 for(const o of objects){
  if(!o.archDetailV35&&!/^building(wall|floor|ceil)$/.test(o.k)){result.push(o);continue;}
  const center=world(o.x,o.z,o.y+(o.archDetailV35&&/^arch35(wall|service|viewport)$/.test(o.k)?.85*o.sc[1]:0),R),v=center.map((q,i)=>q-eye[i]),r=o.archDetailV35?Math.max(1.1,Math.abs(o.sc[1])*1.1,Math.abs(o.sc[0])*.8):Math.hypot(...o.sc)*.55;
  const z=dot(v,front);if(z+r<-.25)continue;const limit=Math.max(.1,z+r);
  if(Math.abs(dot(v,right))>limit/Math.abs(projection[0])+r||Math.abs(dot(v,vertical))>limit/Math.abs(projection[5])+r)continue;result.push(o);
 }return result;
}
let enableInstancingV359=new URLSearchParams(location.search).get('instancing')!=='0'&&gl.getParameter(gl.MAX_VERTEX_ATTRIBS)>=5;let instanceValidatedV36=false;const instanceBufferV359=gl.createBuffer();let instanceDataV359=new Float32Array(4096*7),instanceCapacityV359=0;const instanceVAOsV359=new WeakSet();
function drawBatchV359(part,group){
 const count=group.length,needed=count*7;perfV28.savedDrawsV359=(perfV28.savedDrawsV359||0)+count-1;if(needed>instanceDataV359.length)instanceDataV359=new Float32Array(Math.ceil(needed/4096)*4096);
 for(let i=0;i<count;i++){const o=group[i],k=i*7;instanceDataV359[k]=o.x;instanceDataV359[k+1]=o.y;instanceDataV359[k+2]=o.z;instanceDataV359[k+3]=o.rot;instanceDataV359[k+4]=o.sc[0];instanceDataV359[k+5]=o.sc[1];instanceDataV359[k+6]=o.sc[2];}
 gl.bindVertexArray(part.vao);gl.bindBuffer(gl.ARRAY_BUFFER,instanceBufferV359);
 if(needed>instanceCapacityV359){instanceCapacityV359=instanceDataV359.length;gl.bufferData(gl.ARRAY_BUFFER,instanceCapacityV359*4,gl.DYNAMIC_DRAW);}
 gl.bufferSubData(gl.ARRAY_BUFFER,0,instanceDataV359,0,needed);
 if(!instanceVAOsV359.has(part.vao)){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,28,0);gl.vertexAttribDivisor(3,1);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,28,16);gl.vertexAttribDivisor(4,1);instanceVAOsV359.add(part.vao);}
 if(!instanceValidatedV36){gl.getError();}i1('instanceModeV359',1);try{drawPart(group[0],part,count);}finally{i1('instanceModeV359',0);gl.bindVertexArray(part.vao);gl.disableVertexAttribArray(3);gl.disableVertexAttribArray(4);gl.vertexAttribDivisor(3,0);gl.vertexAttribDivisor(4,0);instanceVAOsV359.delete(part.vao);}if(!instanceValidatedV36){instanceValidatedV36=true;if(gl.getError()!==gl.NO_ERROR){enableInstancingV359=false;for(const o of group)drawPart(o,part);}}
}
function renderObjects(objects){let glass=[],groups=new Map();gl.disable(gl.BLEND);gl.depthMask(true);i1('instanceModeV359',0);for(let o of objects)if(!o.doorRoom||!o.doorRoom.broken){const staticMesh=enableInstancingV359&&/^(arch35|buildingwall$|buildingfloor$|buildingceil$|shaftbox$|shaftlight$|shaftyellow$|floorstripe$|corr_core$|wall_panel$|wall_window$)/.test(o.k)&&!o.motion&&!o.exterior&&!o.rxV34&&!o.flat&&!o.alertLight&&!o.doorRoom&&!o.drawerSpot&&!o.cabSpot&&!o.swingSpotV33&&!o.crateV34&&!o.panelLamp&&!o.eggOnV33;for(let part of detailMeshV34(o)){if(asset.mats[part.mat].col[3]<.8){glass.push([o,part]);continue;}if(staticMesh){let group=groups.get(part);if(!group){group=[];groups.set(part,group);}group.push(o);}else drawPart(o,part);}}for(const [part,group] of groups){if(!enableInstancingV359||group.length<2){for(const o of group)drawPart(o,part);continue;}drawBatchV359(part,group);}i1('instanceModeV359',0);gl.enable(gl.BLEND);gl.colorMask(true,true,true,false);gl.depthMask(false);glass.sort((a,b)=>{const distance=o=>Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5),o.y-crouchY);return distance(b[0])-distance(a[0]);});for(let [o,part] of glass)drawPart(o,part);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);}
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
function updateProbe(ring,R){let inside=roomAt(p),x=inside?(inside.x0+inside.x1)/2:Math.floor(p.x/9)*9+4.5,z=inside?(inside.y0+inside.y1+1)/2-6.5:0,key=p.f+':'+x+':'+z+':'+stage+':'+unlocked.size+':'+doorVersion;if(key!==probeKey&&(probeFace>=6||!probeTarget||probeTarget.floor!==p.f)){probeKey=key;probeFace=0;let a=ring.complex?0:x/R;probeTarget={x,z,floor:p.f,pos:world(x,z,.86,R),t:[Math.cos(a),Math.sin(a),0],u:[-Math.sin(a),Math.cos(a),0],half:inside?[4.2,1.25,2.4]:[9,1.1,1.5]};}if(probeFace>=6||!probeTarget||probeTarget.floor!==p.f)return;const clock=performance.now();if(clock-(updateProbe.lastV34||0)<(perfV28.level>=2?1100:420))return;updateProbe.lastV34=clock;let dest=probeCubes[1-probeFront];gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+probeFace,dest,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace=6;return;}gl.viewport(0,0,cubeSize,cubeSize);gl.clearColor(.015,.023,.038,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);i1('reflectOn',0);i1('capturePass',1);i1('flashOn',0);if(!ring.complex)drawSky(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());setCamera(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());renderObjects(cullVisualV358(expandRackObjectsV34(nearbySceneV34(p.f,probeTarget.x,14).filter(o=>!o.layerV357&&!(o.vault&&unlocked.size===4)),ring,p.x,p.y,false),probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],R,cubePerspective()));gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace++;if(probeFace===6){probeFront=1-probeFront;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeReady=true;probeFloorV356=p.f;probePos=probeTarget.pos;probeX=probeTarget.t;probeY=probeTarget.u;probeBox=probeTarget.half;}}
// Full-screen post-processing: soft multi-tap bloom around practical lamps, subtle vignette.
const postV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const postF=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform sampler2D image,focusMask;uniform vec2 pixel;uniform int hasFocus;uniform float atmosphereTime,atmosphereStrength;uniform sampler2D sceneDepth;uniform vec2 projectionScale;uniform int cinemaQuality;uniform float exposureV356,giStrengthV356;uniform vec3 fogEyeV358,fogFrontV358,fogRightV358,fogUpV358;uniform vec2 fogBayV358;uniform float fogRadiusV358,fogStrengthV358,lensStrengthV358,sharpnessV358,horrorLightV363,floorDeckV363;uniform vec4 threatLightV385; 
float depthAt(vec2 q){float z=texture(sceneDepth,q).r*2.-1.;return .07*450./(450.+.035-z*(450.-.035));}
vec3 viewAt(vec2 q,float z){return vec3((q*2.-1.)/projectionScale*z,-z);}
vec2 projectAt(vec3 q){return .5+.5*q.xy*projectionScale/max(.035,-q.z);}
bool onScreen(vec2 q){return all(greaterThan(q,vec2(.003)))&&all(lessThan(q,vec2(.997)));}
float circuitV363(float index,float side){float bank=floor(index/10.);float slot=mod(index+floor(mod(bank*7.+floorDeckV363*3.,10.)),10.);return (slot<2. && side<.5)||(slot>=5.&&slot<7.&&side>=.5&&side<1.5)||(slot>=8.&&side>=1.5)?1.:0.;}
float fixturePowerV363(float x,float z,bool bay){float index=bay?floor((x-1.5)/4.+.5):floor(x/1.5);float side=bay?clamp(floor(z/5.+1.5),0.,2.):step(0.,z);float power=mix(1.,circuitV363(index,side),horrorLightV363);
 float nearThreat=threatLightV385.z*(1.-smoothstep(2.,12.,length(vec2(x,z)-threatLightV385.xy)));
 float clock=threatLightV385.w,seed=index*2.39+side*5.7;
 float wave=sin(clock*5.1+seed)+.64*sin(clock*8.7+seed*1.7)+.35*sin(clock*2.3-seed);
 return power*mix(1.,.28,nearThreat*smoothstep(.65,1.60,wave));}
vec3 airScatterV358(float depth){vec2 xy=(uv*2.-1.)/projectionScale;vec3 dir=normalize(fogFrontV358+fogRightV358*xy.x+fogUpV358*xy.y);float len=min(14.,depth*length(vec3(xy,1.)));float stride=len/4.;vec3 sumLight=vec3(0.);float transmission=1.;for(int i=0;i<4;i++){vec3 wp=fogEyeV358+dir*((float(i)+.5)*stride);float arc=fogRadiusV358>10000.?wp.x:atan(wp.x,fogRadiusV358-wp.y)*fogRadiusV358;float height=fogRadiusV358>10000.?wp.y:fogRadiusV358-length(vec2(wp.x,fogRadiusV358-wp.y));bool bay=fogRadiusV358>10000.&&arc>=fogBayV358.x&&arc<fogBayV358.y;float ceiling=bay?3.28:1.91;float lampX=bay?floor((arc-1.5)/4.)*4.+1.5:floor(arc/1.5)*1.5+.75;float lampZ=bay?clamp(floor(wp.z/5.+.5)*5.,-5.,5.):(wp.z<0.?-.43:.43);vec3 toLight=vec3(lampX-arc,ceiling-height,lampZ-wp.z);float l2=dot(toLight,toLight);float beam=pow(max(0.,toLight.y*inversesqrt(max(.001,l2))),4.);float phase=.55+.45*pow(max(0.,dot(dir,normalize(toLight+vec3(.0001)))),2.);float density=mix(.022,.031,horrorLightV363)*(.78+.22*sin(arc*.43+height*1.8+wp.z*.62))*(1.+.48*smoothstep(.45,1.85,height));float atten=exp(-density*stride);sumLight+=transmission*(1.-atten)*beam*phase*fixturePowerV363(lampX,lampZ,bay)/(.30+l2)*(bay?vec3(.95,.75,.48):vec3(.65,.79,.96));transmission*=atten;}return sumLight*fogStrengthV358*.78;}
void main(){vec4 source=texture(image,uv);vec3 c=source.rgb;float z=depthAt(uv);if(cinemaQuality>0&&z<60.){vec3 pos=viewAt(uv,z);vec3 px=viewAt(uv+vec2(pixel.x,0.),depthAt(uv+vec2(pixel.x,0.)));vec3 py=viewAt(uv+vec2(0.,pixel.y),depthAt(uv+vec2(0.,pixel.y)));vec3 mx=viewAt(uv-vec2(pixel.x,0.),depthAt(uv-vec2(pixel.x,0.))),my=viewAt(uv-vec2(0.,pixel.y),depthAt(uv-vec2(0.,pixel.y)));vec3 dx=abs(px.z-pos.z)<abs(mx.z-pos.z)?px-pos:pos-mx,dy=abs(py.z-pos.z)<abs(my.z-pos.z)?py-pos:pos-my;vec3 N=normalize(cross(dx,dy)+vec3(0.,0.,1e-7));if(N.z<0.)N=-N;float occ=0.,weight=0.,microOcc=0.;vec3 bounce=vec3(0.);float radius=clamp(.20/z*projectionScale.y/pixel.y,2.,32.);for(int j=0;j<6;j++){if(cinemaQuality==1&&j>=4)break;float a=float(j)*(cinemaQuality==1?1.570796:1.047198);vec2 o=vec2(cos(a),sin(a))*pixel*radius;for(int k=1;k<=2;k++){if(cinemaQuality==1&&k==1)continue;vec2 q=uv+o*float(k)*.5;float zz=depthAt(q);vec3 D=viewAt(q,zz)-pos;float len=length(D);if(onScreen(q)&&len>.012&&len<.48){float w=1.-smoothstep(.04,.48,len);float facing=max(0.,dot(N,D/len)-.10);occ+=facing*w;bounce+=texture(image,q).rgb*facing*w;weight+=1.;}}}float smallRadius=clamp(.045/z*projectionScale.y/pixel.y,1.5,12.);for(int j=0;j<4;j++){float theta=float(j)*1.570796;vec2 q=uv+vec2(cos(theta),sin(theta))*pixel*smallRadius;vec3 D=viewAt(q,depthAt(q))-pos;float distM=length(D);if(onScreen(q)&&distM>.003&&distM<.12){float facing=max(0.,dot(N,D/max(.003,distM))-.07);microOcc+=facing*(1.-smoothstep(.012,.12,distM));}}float closeAO=1.-min(.42,microOcc*.29);c*=closeAO*(1.-min(.34,occ/max(4.,weight)*.92));c+=bounce/max(4.,weight)*.11*(1.-clamp(max(c.r,max(c.g,c.b)),0.,1.));if(giStrengthV356>.01&&z<30.){vec3 indirectGI=vec3(0.);float totalGI=0.;float sampleRadius=clamp(.90/z*projectionScale.y/pixel.y,5.,96.);for(int j=0;j<6;j++){float theta=float(j)*2.39996323;float shell=sqrt((float(j)+.5)/6.);vec2 q=uv+vec2(cos(theta),sin(theta))*pixel*sampleRadius*shell;if(!onScreen(q))continue;float sampleZ=depthAt(q);if(sampleZ>45.)continue;vec3 D=viewAt(q,sampleZ)-pos;float len=length(D);if(len<.035||len>2.0)continue;float recv=max(0.,dot(N,D/len)-.10);if(recv<.01)continue;vec3 sampleRGB=pow(max(texture(image,q).rgb,vec3(0.)),vec3(2.2));float distW=1./(1.+len*len*2.);float w=recv*distW*(1.-smoothstep(1.2,2.,len));indirectGI+=sampleRGB*w;totalGI+=w;}vec3 linearRGB=pow(max(c,vec3(0.)),vec3(2.2));vec3 receiveTint=mix(vec3(.52),clamp(linearRGB*2.,vec3(.18),vec3(1.)),.48);linearRGB+=min(indirectGI/max(3.,totalGI)*receiveTint*giStrengthV356,vec3(.12));c=pow(max(linearRGB,vec3(0.)),vec3(1./2.2));}if(cinemaQuality>1&&source.a<.99&&source.a>.04&&z<22.&&length(px-pos)<.35&&length(py-pos)<.35){vec3 ray=normalize(reflect(normalize(pos),N));vec3 start=pos+N*.035;float stepLen=.09;for(int i=0;i<10;i++){vec3 p=start+ray*stepLen;vec2 q=projectAt(p);if(p.z>-.05||!onScreen(q))break;float dz=depthAt(q);float gap=-p.z-dz;if(gap>=0.&&gap<.12+stepLen*.04&&stepLen>.17&&abs(dz-z)>.025){float edgeFade=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));float fresnel=.18+.82*pow(1.-abs(dot(N,normalize(-pos))),5.);float reflectivity=(1.-source.a)*edgeFade*fresnel*.48;c=mix(c,texture(image,q).rgb,reflectivity);break;}if(gap>.35+stepLen*.08)break;stepLen=stepLen*1.34+.045;}}}if(fogStrengthV358>.01&&z<60.){float hazeDepth=min(z,32.);float hazeDensity=mix(.012,.032,horrorLightV363)*fogStrengthV358;float haze=1.-exp(-hazeDepth*hazeDensity);c=mix(c,vec3(.047,.059,.068),haze*.62);c+=airScatterV358(z);}vec3 glow=vec3(0.);for(int i=0;i<4;i++){float ang=float(i)*1.570796+.785398;vec2 off=vec2(cos(ang),sin(ang))*pixel;vec3 b=texture(image,uv+off*4.).rgb,e=texture(image,uv+off*12.).rgb;glow+=max(b-vec3(.68),0.)*.11+max(e-vec3(.80),0.)*.065;}c+=glow*mix(.72,.56,horrorLightV363);if(lensStrengthV358>.01&&z<100.){float coc=clamp(abs(z-2.8)/max(.4,z)*.7,0.,1.)*lensStrengthV358;float farBlur=smoothstep(7.,24.,z);float nearBlur=1.-smoothstep(.10,.36,z);float blur=coc*max(farBlur,nearBlur);if(blur>.08){vec3 blurred=vec3(0.);float wBlur=0.;for(int i=0;i<4;i++){float ang=float(i)*1.570796;vec2 q=uv+vec2(cos(ang),sin(ang))*pixel*(1.+blur*2.2);float dz=depthAt(q);float wb=1.-smoothstep(.05,max(.12,z*.15),abs(dz-z));blurred+=texture(image,q).rgb*wb;wBlur+=wb;}if(wBlur>.01)c=mix(c,blurred/wBlur,blur*.30);}}vec2 ap=uv*vec2(86.,48.)+vec2(-atmosphereTime*.055,atmosphereTime*.085);vec2 ac=floor(ap);float ar=fract(sin(dot(ac,vec2(12.9898,78.233)))*43758.5453);float mote=exp(-length(fract(ap)-vec2(.32+.22*ar,.35))*44.)*step(.985,ar);c+=vec3(.60,.73,.81)*mote*atmosphereStrength*smoothstep(.16,.65,dot(c,vec3(.299,.587,.114)))*.24;float vign=1.-.18*smoothstep(.15,.72,length((uv-.5)*vec2(1.08,1.)));float edge=0.;if(hasFocus==1){float here=texture(focusMask,uv).r;for(int i=0;i<8;i++){float a=float(i)*.785398;edge=max(edge,texture(focusMask,uv+vec2(cos(a),sin(a))*pixel*2.6).r);}edge=max(0.,edge-here);}vec3 sceneLinear=pow(clamp(c,0.,1.),vec3(2.2));sceneLinear*=exposureV356;sceneLinear=sceneLinear/(1.+max(vec3(0.),sceneLinear-vec3(.72))*.65);c=pow(clamp(sceneLinear,0.,1.),vec3(1./2.2));{vec3 north=texture(image,uv+vec2(0.,pixel.y)).rgb,south=texture(image,uv-vec2(0.,pixel.y)).rgb,east=texture(image,uv+vec2(pixel.x,0.)).rgb,west=texture(image,uv-vec2(pixel.x,0.)).rgb;vec3 lumaWeights=vec3(.299,.587,.114);float lm=dot(source.rgb,lumaWeights),ln=dot(north,lumaWeights),ls=dot(south,lumaWeights),le=dot(east,lumaWeights),lw=dot(west,lumaWeights);float lmin=min(lm,min(min(ln,ls),min(le,lw))),lmax=max(lm,max(max(ln,ls),max(le,lw)));float range=lmax-lmin;vec3 avg=(north+south+east+west)*.25;float edgeStrength=smoothstep(.035,.15,range);if(range>max(.035,lmax*.11)){float gx=le-lw,gy=ln-ls;vec2 tangent=vec2(-gy,gx);float tangentLen=length(tangent);if(tangentLen>.015){vec2 dir=tangent/tangentLen*pixel*.75;vec3 edgeAA=(texture(image,uv+dir).rgb+texture(image,uv-dir).rgb)*.5;float subpixel=clamp(abs(dot(avg,lumaWeights)-lm)/max(.001,range),0.,1.);vec3 filtered=mix(edgeAA,avg,subpixel*.22);c+=(filtered-source.rgb)*(.50+.22*subpixel)*edgeStrength;}}vec3 deltaSharp=source.rgb-avg;c+=clamp(deltaSharp,vec3(-.055),vec3(.055))*sharpnessV358*(1.-edgeStrength);}float film=fract(sin(dot(gl_FragCoord.xy+floor(atmosphereTime*24.)*.713,vec2(12.9898,78.233)))*43758.5453)-.5;c+=film*.010*(.25+.75*(1.-smoothstep(.1,.8,dot(c,vec3(.2126,.7152,.0722)))))*lensStrengthV358;float gray=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(gray),c,.88)*vec3(.94,.98,1.035),horrorLightV363*.72);outColor=vec4(mix(clamp(c*vign,0.,1.),vec3(1.,.80,.05),edge),1.);}`;
const post=gl.createProgram();gl.attachShader(post,shader(gl.VERTEX_SHADER,postV));gl.attachShader(post,shader(gl.FRAGMENT_SHADER,postF));gl.linkProgram(post);if(!gl.getProgramParameter(post,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(post));const postUniforms=Object.fromEntries(['image','focusMask','hasFocus','pixel','atmosphereTime','atmosphereStrength','sceneDepth','projectionScale','cinemaQuality','exposureV356','giStrengthV356','fogEyeV358','fogFrontV358','fogRightV358','fogUpV358','fogBayV358','fogRadiusV358','fogStrengthV358','lensStrengthV358','sharpnessV358','horrorLightV363','floorDeckV363','threatLightV385'].map(k=>[k,gl.getUniformLocation(post,k)]));const postFB=gl.createFramebuffer(),postTex=gl.createTexture(),postDepth=gl.createTexture();let postW=0,postH=0,postOK=false;const postVAO=gl.createVertexArray(),pickFB=gl.createFramebuffer(),pickTex=gl.createTexture(),pickDepth=gl.createRenderbuffer(),maskFB=gl.createFramebuffer(),maskTex=gl.createTexture();let pickOK=false,maskOK=false;

const meterFragV356=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform sampler2D meterImage;
void main(){float accum=0.,weights=0.;for(int j=0;j<9;j++)for(int i=0;i<9;i++){vec2 q=(vec2(float(i),float(j))+.5)/9.;float w=.2+.8*exp(-dot(q-.5,q-.5)*9.);vec3 c=pow(texture(meterImage,q).rgb,vec3(2.2));float y=max(.001,dot(c,vec3(.2126,.7152,.0722)));accum+=log2(y)*w;weights+=w;}float meterValue=clamp((accum/weights+10.)/10.,0.,1.);outColor=vec4(meterValue,0.,0.,1.);}`;
const meterProgV356=gl.createProgram();
let meterOKV356=false;try{gl.attachShader(meterProgV356,shader(gl.VERTEX_SHADER,postV));gl.attachShader(meterProgV356,shader(gl.FRAGMENT_SHADER,meterFragV356));gl.linkProgram(meterProgV356);meterOKV356=gl.getProgramParameter(meterProgV356,gl.LINK_STATUS);}catch(e){console.warn('Exposure meter disabled',e);}
const meterFBV356=gl.createFramebuffer(),meterTexV356=gl.createTexture(),meterPBOV356=gl.createBuffer(),meterDataV356=new Uint8Array(4),meterLocV356=meterOKV356?gl.getUniformLocation(meterProgV356,'meterImage'):null;
gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,meterTexV356);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.bindFramebuffer(gl.FRAMEBUFFER,meterFBV356);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,meterTexV356,0);meterOKV356=meterOKV356&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,meterPBOV356);gl.bufferData(gl.PIXEL_PACK_BUFFER,4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
let meterFenceV356=null,meterNextV356=0,meterValueV356=.13,exposureV356=1,meterStartedV356=0;
function updateExposureV356(now,dt,locked){
 if(!meterOKV356)return 1;
 if(meterFenceV356){const status=gl.clientWaitSync(meterFenceV356,0,0);if(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,meterPBOV356);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,meterDataV356);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);meterValueV356=Math.pow(2,meterDataV356[0]/255*10-10);gl.deleteSync(meterFenceV356);meterFenceV356=null;}else if(status===gl.WAIT_FAILED||now-meterStartedV356>1){gl.deleteSync(meterFenceV356);meterFenceV356=null;}}
 if(!locked&&!meterFenceV356&&now>=meterNextV356){meterNextV356=now+.24;gl.bindFramebuffer(gl.FRAMEBUFFER,meterFBV356);gl.viewport(0,0,1,1);gl.disable(gl.DEPTH_TEST);gl.useProgram(meterProgV356);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,postTex);gl.uniform1i(meterLocV356,4);gl.bindVertexArray(postVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,meterPBOV356);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);meterFenceV356=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);meterStartedV356=now;gl.flush();}
 const target=locked?1:Math.max(.60,Math.min(1.65,Math.pow(.13/Math.max(.004,meterValueV356),.48)));
 const timeConstant=locked?.23:target<exposureV356?.36:2.1;
 exposureV356+=(target-exposureV356)*(1-Math.exp(-dt/timeConstant));return exposureV356;
}

function setupPick(){gl.bindTexture(gl.TEXTURE_2D,pickTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindRenderbuffer(gl.RENDERBUFFER,pickDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,pickFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pickTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,pickDepth);pickOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}setupPick();
// Asynchronous one-pixel readback. Never stall the frame waiting for the GPU.
const focusReadBufferV34=gl.createBuffer(),focusPixelV34=new Uint8Array(4);
let focusJobV34=null,focusNextV34=0,focusEpochV34=-1,focusPositionV34=null;
gl.bindBuffer(gl.PIXEL_PACK_BUFFER,focusReadBufferV34);gl.bufferData(gl.PIXEL_PACK_BUFFER,4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
function focusValidV34(v){return v&&v.epoch===sceneEpochV34&&v.floor===p.f&&performance.now()-v.time<360&&Math.abs(delta(p.a,v.a,TAU))<.065&&Math.abs(pitch-v.pitch)<.065&&dist(p.x,p.y,v.x,v.y,rings[p.f].size)<.28;}
function focusPass(objects,ring,eye,f,up,projection,w,h,disabled){i1('instanceModeV359',0);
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
function smoothPose(o,dt,remote=false){let a=o.pose;if(!a||a.f!==o.f||Math.abs(delta(o.x,a.x,rings[o.f].size))>5||Math.abs(o.y-a.y)>5)a=o.pose={f:o.f,x:o.x,y:o.y,heading:o.heading??o.a??0,gait:o.gait||0,move:0,duck:doorDuck(o,rings[o.f]),attack:0,jumpZ:o.jumpZ||0};let r=rings[o.f],k=1-Math.exp(-dt*19),kk=1-Math.exp(-dt*12);if(o===m){const target=stage>=2&&!o.stun&&(mode==='lab'?labWalk:(o.moving>.16||a.move>.16))?1:0;a.predatorV37=(a.predatorV37||0)+(target-(a.predatorV37||0))*(1-Math.exp(-dt*(target>0?3.2:4.5)));}a.x=remote?wrap(a.x+delta(o.x,a.x,r.size)*k,r.size):o.x;a.y=remote?a.y+(o.y-a.y)*k:o.y;a.heading+=delta(o.heading??o.a??0,a.heading,TAU)*k;a.gait+=( (o.gait||0)-a.gait)*k;a.move+=((o.stun>0?0:o.moving||0)-a.move)*kk;a.duck+=((mode==='lab'&&labDuck?1:doorDuck({...o,x:a.x,y:a.y},r))-a.duck)*(1-Math.exp(-dt*13));a.jumpZ+=( (o.jumpZ||0)-(a.jumpZ||0))*k;a.attack+=((o.wind>0?Math.min(1,Math.max(0,o.wind*4)):0)-a.attack)*(1-Math.exp(-dt*15));return a;}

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
function render3D(){if(!asset||!scene.length)return;perfV28.savedDrawsV359=0;let now=performance.now()/1000,dt=Math.min(.10,Math.max(.001,now-(animClock||now-.016)));animClock=now;let adaptive=scalesV28[perfV28.level],ratio=Math.min(devicePixelRatio,[1,1.15,.78][quality],[1440,1600,1100][quality]/innerWidth,[900,1080,720][quality]/innerHeight)*adaptive,w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}resizePost(w,h);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);let ring=rings[p.f],viewP=storyCameraV35(viewPositionV34(dt,ring)),R=ring.complex?100000:ring.size/TAU,a=ring.complex?0:viewP.x/R,up=[-Math.sin(a),Math.cos(a),0],t=[Math.cos(a),Math.sin(a),0];let eyeTarget=medWake?wakePose(medWake.t).height:mode==='hunter'?([1.38,1.44,1.50,1.55,1.60][stage]-(.43+stage*.025)*Math.max(keys.KeyC?.85:0,doorDuck({...p,lift:liftRide},ring))):scare?(.82-(scare.fatal?.44:0)*ease((scare.t-1.49)/.28)):cabState?.phase==='inside'?.68:cabState?.phase==='enter'?.68:keys.KeyC?.55:.82;if(p.seat&&!scare&&!medWake)eyeTarget=p.seat.h+.36;eyeTarget+=scare||medWake||cabState||liftRide?0:p.jumpZ||0;crouchY+=(eyeTarget-crouchY)*(1-Math.exp(-dt*19));let shake=liftRide&&liftRide.t>LIFT_CLOSE&&!liftRide.arrived?Math.sin(liftRide.t*18)*.011*Math.sin(Math.PI*liftProgress()):0;let eye=world(viewP.x,viewP.y-6.5,crouchY+shake,R),f=norm([t[0]*Math.cos(p.a)*Math.cos(pitch)+up[0]*Math.sin(pitch),t[1]*Math.cos(p.a)*Math.cos(pitch)+up[1]*Math.sin(pitch),Math.sin(p.a)*Math.cos(pitch)]);f1('rad',R);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,surfaceDetailTexV362||textures[0]||null);i1('surfaceMicroReadyV362',surfaceDetailTexV362?1:0);gl.activeTexture(gl.TEXTURE0);i1('giQualityV356',quality===2||perfV28.level>=2?0:1);i1('finishQualityV354',quality===2||perfV28.level>=2?0:1);const wetRoomsV354=ring.rooms.filter(q=>/cool|freez|cryo|cold|refrig/i.test(String(q.kind||'')+' '+String(q.name||'')+' '+String(q.label||''))).slice(0,8);const wetBoundsV354=new Float32Array(32);wetRoomsV354.forEach((q,i)=>wetBoundsV354.set([q.x0,q.x1,q.y0-6.5,q.y1-5.5],i*4));i1('wetZoneCountV354',wetRoomsV354.length);gl.uniform4fv(U['wetZonesV354[0]'],wetBoundsV354);gl.uniform2f(U.baySpan,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);v3('accent',[[.85,.56,.025],[.95,.65,.22],[1,.14,.16],[.12,.95,.55]][p.f]);f1('stageDark',(mode==='story'||isArena())?Math.min(.65,stage*.08+roarTimer*.055+mutateTimer*.055):0);f1('alarmLight',0);f1('blackout',Math.max(0.,1.-lightFlicker)*.35);const introLight=mode==='story'&&campaignV35?.episode===0&&(medWake||storyPendingV35||storyCutV35?.bright);const horrorLightV363=introLight||mode==='lab'?0:1;const threatRange=m.f===p.f?dist(p.x,p.y,m.x,m.y,ring.size):999;const threatOn=stage>=2&&horrorLightV363&&mode!=='hunter'&&m.stun!==Infinity&&!m.lift&&!blackoutActive()&&(mode!=='story'||storyHasThreatV35(campaignV35));const threatLightV385=[viewP.x+delta(m.x,viewP.x,ring.size),m.y-6.5,threatOn?Math.max(0,1-threatRange/12):0,now];gl.uniform4fv(U.threatLightV385,threatLightV385);f1('horrorLightV363',horrorLightV363);i1('creatureLightV381',mode==='lab'?labLightV381:(introLight?0:2));f1('floorDeckV363',p.f);const filter='brightness('+(introLight?1.15:blackoutActive()?1:Math.round(lightFlicker*95)/100)+') saturate(0.94)';if(cv.style.filter!==filter)cv.style.filter=filter;i1('rayCountV35',0);if(!liftRide&&!scare&&!medWake&&!blackoutActive()&&!storyCutV35&&(perfV28.level<3||!probeReady||probeFloorV356!==p.f))updateProbe(ring,R);gl.bindFramebuffer(gl.FRAMEBUFFER,postOK?postFB:null);gl.viewport(0,0,w,h);gl.clearColor(.004,.006,.012,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let projection=perspective(w/h);if(storyCutV35){const zoom=1+.065*Math.sin(Math.PI*Math.min(1,storyCutV35.t/storyCutV35.total));projection[0]*=zoom;projection[5]*=zoom;}if(!scare&&!medWake&&!liftRide){const zoom=1-.085*Math.min(1,p.slideHop||0);projection[0]*=zoom;projection[5]*=zoom;}if(scare){let zoom=1+.085*ease(scare.t/.50);projection[0]*=zoom;projection[5]*=zoom;}let inShaft=liftRide&&liftRide.t>=LIFT_CLOSE&&!liftRide.arrived;if(!ring.complex&&!inShaft)drawSky(eye,f,up,projection);setCamera(eye,f,up,projection);f1('blackout',introLight?0:blackoutActive()?(mode==='hunter'?.82:1):(1-lightFlicker)*.35);i1('capturePass',0);i1('reflectOn',probeReady&&probeFloorV356===p.f?1:0);i1('flashOn',flash?1:0);v3('probe',probePos);v3('probeT',probeX);v3('probeU',probeY);v3('probeHalf',probeBox);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);if(!inShaft&&!ring.complex)renderObjects(exteriorObjects(R));let objects=inShaft?scene[p.f].filter(o=>o.liftPod&&Math.abs(delta(o.x,p.x,ring.size))<1):nearbySceneV34(p.f,p.x,30).filter(o=>!(o.vault&&unlocked.size===4));for(let x of ring.lifts)if(Math.abs(delta(x,p.x,ring.size))<30&&(!inShaft||Math.abs(delta(x,p.x,ring.size))<1)){let warn=threatLift(ring,x),op=ring.liftDoorsV33?.[ring.lifts.indexOf(x)]??1;objects.push(...liftDoors(x,op,warn));if(warn&&dist(p.x,p.y,x,6.5,ring.size)<12&&performance.now()-liftWarnLast>480){liftWarnLast=performance.now();noiseSfx(.23,.065,65,650);beep(65,39,.26,.035,0,'triangle');say('경고 · 감염체 승강기 이동 중');}}let alarmX=ring.lifts.find(x=>threatLift(ring,x));if(alarmX!==undefined){f1('alarmLight',.62+.30*Math.sin(now*9));v3('alarmPos',world(alarmX,0,1.6,R));}if(inShaft)objects.push(...shaftObjects(p.x,liftRide));if(!inShaft&&scare){let c=scare,q=scareFrame(c),ca=Math.cos(c.angle),sa=Math.sin(c.angle),x=wrap(c.origin.x+ca*q.distance,ring.size),z=c.origin.y-6.5+sa*q.distance,rot=Math.PI/2-(c.angle+Math.PI);objects.push({k:'infected'+(c.stage+1),x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,0],infected:true});if(q.extension>.002&&c.stage<2){objects.push({k:'secondaryMouthV21',x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,q.extension],infected:true});}}else if(!inShaft&&(mode==='story'||mode==='lab'||isArena())&&mode!=='hunter'&&p.f===m.f&&m.stun!==Infinity&&(!m.lift||m.lift.arrived||m.lift.t<1.05)){let sc=[.73,.76,.79,.82,.85][stage],tall=[1.60,1.66,1.72,1.77,1.82][stage]/asset.models['infected'+(stage+1)].max[1],pose=smoothPose(m,dt,!!net?.entered);
 const dx=delta(viewP.x,pose.x,ring.size),dz=viewP.y-pose.y,range=Math.hypot(dx,dz),face=range>.05?Math.atan2(dz,dx):pose.heading;
 const chaseTarget=stage>=2&&pose.move>.15&&(mode==='lab'?0:(!hidden&&range<13&&clearLine(p.f,p.x,p.y,m.x,m.y)||m.dash>0))?1:0;pose.chaseV385=(pose.chaseV385||0)+(chaseTarget-(pose.chaseV385||0))*(1-Math.exp(-dt*7));
 // Head-only gaze. Body heading remains the locomotion/path heading.
 const yawMax=(stage>=2?35:55)*Math.PI/180,downMax=(stage>=2?30:35)*Math.PI/180,upMax=(stage>=2?20:25)*Math.PI/180;
 const idleScan=stage>=2&&pose.move<.12&&!hidden&&!m.stun&&range>3&&mode!=='lab'&&!clearLine(p.f,p.x,p.y,m.x,m.y)?Math.sin(now*.85)*.16:0;
 const yaw=clampV383(-delta(face,pose.heading,TAU)+idleScan,-yawMax,yawMax),headHeight=stage>=2?(.69+.035*(stage-2))*beastScaleV384(stage+1,pose.duck,pose.jumpZ)[1]:[1.60,1.66][stage]*.91;
 const pitchAim=clampV383(Math.atan2(crouchY-(pose.jumpZ||0)-headHeight,Math.max(.32,range)),-downMax,upMax);
 const kLook=1-Math.exp(-dt*10);
 pose.lookYawV382=clampV383((pose.lookYawV382||0)+(yaw-(pose.lookYawV382||0))*kLook,-yawMax,yawMax);
 pose.lookPitchV382=clampV383((pose.lookPitchV382||0)+(pitchAim-(pose.lookPitchV382||0))*kLook,-downMax,upMax);
 objects.push({k:'infected'+(stage+1),x:pose.x,z:pose.y-6.5,rot:Math.PI/2-pose.heading,sc:[sc,tall,sc],y:pose.jumpZ||0,motion:[stage+1,pose.gait,pose.move,now],pose:[pose.duck,pose.attack,0,pose.chaseV385||0],gazeV382:[pose.lookYawV382,pose.lookPitchV382],predatorV37:pose.predatorV37||0});}if((isArena()||net?.kind==='story')&&!inShaft)for(let b of squad.filter(b=>b.f===p.f&&!b.out&&!b.escaped&&dist(p.x,p.y,b.x,b.y,ring.size)>.35)){const pose=net?.entered?smoothPose(b,dt,true):b;objects.push({k:'crew0',x:pose.x,z:pose.y-6.5,rot:b.seat?b.seat.rot:Math.PI/2-pose.heading,sc:[.52,.52,.52],y:pose.jumpZ||0,motion:[-1,pose.gait,b.seat?0:pose.move??b.moving??0,elapsed],pose:[0,0,0,b.seat?b.seat.h/.52:0]});}for(let s of ring.spots)if(!inShaft&&s.item&&Math.abs(delta(s.x,p.x,ring.size))<12&&(s.kind==='floor'||s.kind==='drawer'&&(s.anims?.[s.itemSlot||0]||0)>.25))objects.push(...itemObjects(s,now));objects=expandRackObjectsV34(objects,ring,p.x,p.y,true);const decorations=propVisualObjectsV34(objects,now);objects=expandStoragePropsV34(objects,now);objects.push(...decorations);storyMarkerV35(objects,now);for(let o of objects)selectInfectedLOD(o);if(!inShaft&&!blackoutActive()&&quality===1&&perfV28.level<1)raySceneV35(objects,ring);renderObjects(cullVisualV358(objects,eye,f,up,R,projection));i1('rayCountV35',0);focusPass(objects,ring,eye,f,up,projection,w,h,inShaft||liftRide||scare||medWake||cabState||hidden||p.seat||storyCutV35||storyModalV35||mode==='hunter');if(postOK){const exposureLock=!!(introLight||blackoutActive()||scare||medWake||storyCutV35||hidden||cabState);const currentExposure=updateExposureV356(now,dt,exposureLock);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.uniform1f(postUniforms.exposureV356,horrorLightV363?Math.min(1.12,currentExposure):currentExposure);gl.uniform1f(postUniforms.horrorLightV363,horrorLightV363);gl.uniform1f(postUniforms.floorDeckV363,p.f);gl.uniform4fv(postUniforms.threatLightV385,threatLightV385);gl.uniform1f(postUniforms.giStrengthV356,blackoutActive()||quality===2||perfV28.level>=2?0:(quality===1&&perfV28.level===0?.50:.24)*(horrorLightV363?.55:1));const rightFog=norm(cross(f,up)),upFog=norm(cross(rightFog,f));gl.uniform3fv(postUniforms.fogEyeV358,eye);gl.uniform3fv(postUniforms.fogFrontV358,f);gl.uniform3fv(postUniforms.fogRightV358,rightFog);gl.uniform3fv(postUniforms.fogUpV358,upFog);gl.uniform2f(postUniforms.fogBayV358,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);gl.uniform1f(postUniforms.fogRadiusV358,R);gl.uniform1f(postUniforms.fogStrengthV358,blackoutActive()||inShaft||perfV28.level>=3?0:quality===2?.22:perfV28.level>=1?.48:.78);gl.uniform1f(postUniforms.lensStrengthV358,blackoutActive()?0:storyCutV35||scare?1:perfV28.level>=2?.12:.38);gl.uniform1f(postUniforms.sharpnessV358,storyCutV35||scare?0:adaptive<.95?.28:.12);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,postTex);gl.uniform1i(postUniforms.image,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,maskTex);gl.uniform1i(postUniforms.focusMask,5);gl.uniform1i(postUniforms.hasFocus,focused&&maskOK?1:0);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,postDepth);gl.uniform1i(postUniforms.sceneDepth,9);gl.uniform2f(postUniforms.projectionScale,projection[0],projection[5]);gl.uniform1i(postUniforms.cinemaQuality,blackoutActive()?0:quality===1&&perfV28.level===0?2:1);gl.uniform1f(postUniforms.atmosphereTime,now);gl.uniform1f(postUniforms.atmosphereStrength,quality===2||blackoutActive()||perfV28.level>=2?0:.42);gl.uniform2f(postUniforms.pixel,1/w,1/h);gl.bindVertexArray(postVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);} $('hide3d').style.display=hidden?'block':'none';}
