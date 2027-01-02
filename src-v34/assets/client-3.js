const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='WebGL2가 비활성화되어 있습니다. Chrome 또는 Edge의 그래픽 가속을 활성화하세요.';throw Error('WebGL2를 지원하는 브라우저가 필요합니다.');}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;layout(location=1) in vec3 norm;layout(location=2) in vec2 uv;layout(location=3) in vec4 instanceOriginYawV359;layout(location=4) in vec3 instanceScaleV359;layout(location=5) in vec4 tripoRigV413;layout(location=6) in vec2 tripoTailV413;uniform int instanceModeV359;
uniform highp float self61;uniform mat3 handBasis85,handPose86;uniform vec3 handEye85,handPivot86;out float seam50;uniform vec4 tissue50;uniform highp float fade47;uniform vec4 joints55[19];uniform vec4 limits54,dynamics54;uniform vec4 life47,react47,feet47;uniform vec2 hind47;uniform mat4 VP;uniform vec3 origin,scale;uniform float ry,rad,rxV34;uniform vec3 pivotV34;uniform int meshMode;uniform vec4 creatureMotion,bodyPose;uniform vec3 jawUpper,jawLower,mouthTarget;uniform mat4 rigBonesV26[24];uniform int rigActiveV26;uniform int beastModeV375;uniform vec2 gazeV382;uniform float predatorPoseV37;uniform int bioVertexV37;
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
// A walking diagonal pair transitions into a staggered bound. Keep the
// contact path linear, then ease the paw back with a smooth clearance arc.
vec2 paw46(float phase,int k,float lag,float run,float motion,float reach){
 float side=float(k%2)*mix(.5,.145,run);
 float u=fract(phase/6.2831853+side+lag);
 float stance=mix(.68,.385,run);
 float swing=clamp((u-stance)/(1.-stance),0.,1.);
 float path=u<stance?1.-2.*u/stance:2.*smoothstep(0.,1.,swing)-1.-2.*(1.-stance)/stance*swing*(1.-swing)*(1.-2.*swing);
 float arc=sin(3.14159265*swing);
 float effort=motion*(1.-.48*bodyPose.x);
 return effort*vec2((.095+.122*run)*arc*arc,reach*(1.+.67*run)*path);
}
float root46(float phase,float motion,float run){
 float idle=.005*sin(creatureMotion.w*2.25)*(1.-motion);
 float walk=.015*motion*sin(2.*phase);
 float bound=-.038+.055*sin(phase-1.)+.021*sin(2.*phase+.3);
 return mix(walk,bound,run)+(idle-bodyPose.z);
}
void main(){seam50=0.;float yawV359=instanceModeV359==1?instanceOriginYawV359.w:ry;vec3 originV359=instanceModeV359==1?instanceOriginYawV359.xyz:origin;vec3 scaleV359=instanceModeV359==1?instanceScaleV359:scale;float c=cos(yawV359),s=sin(yawV359);vec3 animated=pos;vec3 animN=norm;bioPos=pos;tc=uv;
 if(self61>.5){
  vec3 q=handPose86*(pos-handPivot86)*scaleV359+originV359;
  wp=handEye85+handBasis85*q;wn=normalize(handBasis85*handPose86*norm);
  local=rad<10000.?vec3(rad*atan(wp.x,rad-wp.y),rad-length(vec2(wp.x,rad-wp.y)),wp.z):wp;
  gl_Position=VP*vec4(wp,1.);return;
 }
 if(beastModeV375==4){
 // V41.3: actual Stage 4 rest-pose vertices and separately weighted leg chains.
 vec3 r=pos/1.65+vec3(0.,.09,0.);float motion=clamp(creatureMotion.z,0.,1.),phase=creatureMotion.y,run=clamp(bodyPose.w,0.,1.)*motion;
 float bob=root46(phase,motion,run);
 vec3 result=pos+vec3(0.,bob,0.),nn=norm;vec2 accumulated=vec2(0.),normalDelta=vec2(0.);
 for(int k=0;k<6;k++){
   float w=k<4?tripoRigV413[clamp(k,0,3)]:tripoTailV413[clamp(k-4,0,1)];if(w<.0001)continue;
   bool front=k<2,middle=k>=2&&k<4;
   vec2 A=front?vec2(.53,.20):middle?vec2(.45,.04):vec2(.49,-.16);
   vec2 B=front?vec2(.215,.35):middle?vec2(.225,.10):vec2(.28,-.18);
   vec2 C=front?vec2(.10,.36):middle?vec2(.10,.08):vec2(.10,-.33);
   A=(A-vec2(.09,0.))*1.65;B=(B-vec2(.09,0.))*1.65;C=(C-vec2(.09,0.))*1.65;
   vec2 paw=paw46(phase,k,middle?mix(.50,.28,run):front?0.:mix(0.,.54,run),run,motion,.155);
   float ground47=k<4?feet47[min(k,3)]:hind47[clamp(k-4,0,1)];float lift=paw.x+ground47*(1.-min(.45,paw.x*2.)),travel=paw.y;
   vec2 AA=A+vec2(bob,0.),CC=C+vec2(lift,travel);
   float L1=length(B-A),L2=length(C-B);
   // Keep the floor contact height when the two bones must fold outward.
   float minReach=abs(L1-L2)+.0001,vertical=CC.x-AA.x;
   float spread=sqrt(max(0.,minReach*minReach-vertical*vertical));
   if(abs(CC.y-AA.y)<spread)CC.y=AA.y+(C.y>A.y?spread:-spread);
   float D=clamp(length(CC-AA),minReach,L1+L2-.0001);
   vec2 axis=normalize(CC-AA+vec2(.000001,0.));CC=AA+axis*D;
   float along=(L1*L1-L2*L2+D*D)/(2.*D),ht=sqrt(max(0.,L1*L1-along*along));
   vec2 perp=vec2(-axis.y,axis.x);float bendSign=dot(B-A,vec2(-(C-A).y,(C-A).x))>=0.?1.:-1.;
   vec2 BB=AA+axis*along+perp*ht*bendSign;
   vec2 u0=normalize(B-A),u1=normalize(BB-AA),l0=normalize(C-B),l1=normalize(CC-BB);
   float uc=dot(u0,u1),us=u0.x*u1.y-u0.y*u1.x,lc=dot(l0,l1),ls=l0.x*l1.y-l0.y*l1.x;
   mat2 UR=mat2(uc,us,-us,uc),LR=mat2(lc,ls,-ls,lc);
   float lower=1.-smoothstep(B.x-.065,B.x+.065,pos.y);
   vec2 pp=mix(AA+UR*(pos.yz-A),BB+LR*(pos.yz-B),lower),pn=mix(UR*norm.yz,LR*norm.yz,lower);
   float pad=1.-smoothstep(C.x+.012,C.x+.072,pos.y);pp=mix(pp,pos.yz+CC-C,pad);pn=mix(pn,norm.yz,pad);
   accumulated+=(pp-pos.yz-vec2(bob,0.))*w;normalDelta+=(pn-norm.yz)*w;
 }
 result.yz+=accumulated;nn=normalize(vec3(norm.x,norm.yz+normalDelta));
 // Progressive tail articulation: root stays at the pelvis; wave grows down its unfolded arc.
 float f=smoothstep(.30,.64,-r.z),tw=(1.-smoothstep(.075,.14,abs(r.x)))*smoothstep(.27,.38,-r.z),tailBend=tw*f*f;
 float tailPhase=phase*.68-f*4.5+creatureMotion.w*.6;
 float sway=(.12+.075*run)*(.3+.7*motion)*sin(tailPhase),lift=.052*(.4+.6*motion)*sin(tailPhase+.7);
 result.x+=sway*tailBend;result.y+=lift*tailBend;
 nn=normalize(nn+vec3(sway*.35*tw*f,0.,-lift*.2*tw*f));
 // Small lower-jaw movement from the source mouth region; head pitch and look remain blended.
 float jawW=smoothstep(.29,.39,r.z)*smoothstep(.55,.61,r.y)*(1.-smoothstep(.66,.72,r.y))*(1.-tw);
 float ja=.025+.15*clamp(bodyPose.y,0.,1.);mat2 jm=mat2(cos(ja),sin(ja),-sin(ja),cos(ja));vec2 jh=vec2(.65-.09,.34)*1.65;
 result.yz=mix(result.yz,jh+jm*(result.yz-jh),jawW);nn=normalize(vec3(nn.x,mix(nn.yz,jm*nn.yz,jawW)));
 float hw=smoothstep(.20,.36,r.z)*smoothstep(.52,.68,r.y)*(1.-tw);
 vec3 pivot=vec3(.02,.66-.09,.25)*1.65;pivot.y+=bob;vec3 q=result-pivot;float pitch=gazeV382.y+.065*bodyPose.y,yaw=gazeV382.x;
 mat2 pm=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch)),ym=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));vec3 nq=nn;
 q.yz=pm*q.yz;q.xz=ym*q.xz;nq.yz=pm*nq.yz;nq.xz=ym*nq.xz;
 result=mix(result,pivot+q+vec3(0.,.013*bodyPose.y,.035*bodyPose.y),hw);nn=normalize(mix(nn,nq,hw));
 animated=result;animated.y=max(.002,animated.y);animN=nn;
}else if(beastModeV375==3){
 // V41.3: actual Stage 4 rest-pose vertices and separately weighted leg chains.
 vec3 r=pos/1.4+vec3(.17,0.,0.);float motion=clamp(creatureMotion.z,0.,1.),phase=creatureMotion.y,run=clamp(bodyPose.w,0.,1.)*motion;
 float bob=root46(phase,motion,run);
 vec3 result=pos+vec3(0.,bob,0.),nn=norm;vec2 accumulated=vec2(0.),normalDelta=vec2(0.);
 for(int k=0;k<4;k++){
   float w=tripoRigV413[k];if(w<.0001)continue;
   bool front=k<2,side=(k%2)==1;
   vec2 A=front?vec2(.60,.18):side?vec2(.43,-.19):vec2(.43,-.20);
   vec2 B=front?vec2(.32,.15):side?vec2(.23,-.18):vec2(.24,-.25);
   vec2 C=front?(side?vec2(.14,.277):vec2(.16,.28)):(side?vec2(.045,-.109):vec2(.09,-.194));
   A*=1.4;B*=1.4;C*=1.4;
   float lowerRest=front?(side?.073:.095):(side?0.:.052);
   vec2 paw=paw46(phase,k,front?0.:mix(.38,.53,run),run,motion,.155);
   float ground47=k<4?feet47[min(k,3)]:hind47[clamp(k-4,0,1)];float lift=paw.x+ground47*(1.-min(.45,paw.x*2.)),travel=paw.y;
   // The imported paws start above the floor. Bind the lower chain to
   // its grounded ankle before solving IK, including the skin below B.
   vec2 bindPoint=pos.yz;
   bindPoint.x-=lowerRest*1.4*(1.-smoothstep(C.x,B.x,pos.y));
   C.x-=lowerRest*1.4;
   // Stage 4: compress the haunch in recovery, open the knee during push-off.
   float localBob61=bob;float thrust61=run*(1.-smoothstep(.02,.18,paw.x))*(1.-smoothstep(-.19,.09,travel));
   if(!front){
    float tuck61=(1.-thrust61)*(.042+.052*run);
    localBob61-=tuck61;
    travel-=.055*thrust61;
   }
   vec2 AA=A+vec2(localBob61,0.),CC=C+vec2(lift,travel);
   if(!front){
    float bound61=length(B-A)+length(C-B)-.001;
    float reach61=sqrt(max(0.,bound61*bound61-pow(abs(CC.x-AA.x),2.)));
    CC.y=AA.y+clamp(CC.y-AA.y,-reach61,reach61);
   }
   float L1=length(B-A),L2=length(C-B),D=clamp(length(CC-AA),abs(L1-L2)+.0001,L1+L2-.0001);
   vec2 axis=normalize(CC-AA+vec2(.000001,0.));CC=AA+axis*D;
   float along=(L1*L1-L2*L2+D*D)/(2.*D),ht=sqrt(max(0.,L1*L1-along*along));
   vec2 perp=vec2(-axis.y,axis.x);float bendSign=dot(B-A,vec2(-(C-A).y,(C-A).x))>=0.?1.:-1.;
   vec2 BB=AA+axis*along+perp*ht*bendSign;
   vec2 u0=normalize(B-A),u1=normalize(BB-AA),l0=normalize(C-B),l1=normalize(CC-BB);
   float uc=dot(u0,u1),us=u0.x*u1.y-u0.y*u1.x,lc=dot(l0,l1),ls=l0.x*l1.y-l0.y*l1.x;
   mat2 UR=mat2(uc,us,-us,uc),LR=mat2(lc,ls,-ls,lc);
   float lower=1.-smoothstep(B.x-.065,B.x+.065,pos.y);
   vec2 pp=mix(AA+UR*(pos.yz-A),BB+LR*(bindPoint-B),lower),pn=mix(UR*norm.yz,LR*norm.yz,lower);
   float pad=1.-smoothstep(C.x+.012,C.x+.072,bindPoint.x);pp=mix(pp,bindPoint+CC-C,pad);pn=mix(pn,norm.yz,pad);
   accumulated+=(pp-pos.yz-vec2(bob,0.))*w;normalDelta+=(pn-norm.yz)*w;
 }
 result.yz+=accumulated;nn=normalize(vec3(norm.x,norm.yz+normalDelta));
 // Progressive tail articulation: root stays at the pelvis; wave grows down its unfolded arc.
 float tw=tripoTailV413.x,f=tripoTailV413.y,tailBend=tw*f*f;
 float tailPhase=phase*.68-f*4.5+creatureMotion.w*.6;
 float sway=(.12+.075*run)*(.3+.7*motion)*sin(tailPhase),lift=.052*(.4+.6*motion)*sin(tailPhase+.7);
 result.x+=sway*tailBend;result.y+=lift*tailBend;
 nn=normalize(nn+vec3(sway*.35*tw*f,0.,-lift*.2*tw*f));
 // Small lower-jaw movement from the source mouth region; head pitch and look remain blended.
 float jawW=smoothstep(.34,.43,r.z)*smoothstep(.49,.55,r.y)*(1.-smoothstep(.59,.625,r.y))*(1.-tw);
 float ja=.025+.15*clamp(bodyPose.y,0.,1.);mat2 jm=mat2(cos(ja),sin(ja),-sin(ja),cos(ja));vec2 jh=vec2(.60,.34)*1.4;
 result.yz=mix(result.yz,jh+jm*(result.yz-jh),jawW);nn=normalize(vec3(nn.x,mix(nn.yz,jm*nn.yz,jawW)));
 float hw=smoothstep(.22,.39,r.z)*smoothstep(.40,.57,r.y)*(1.-tw);
 vec3 pivot=vec3(.02,.63,.23)*1.4;pivot.y+=bob;vec3 q=result-pivot;float pitch=gazeV382.y+.065*bodyPose.y,yaw=gazeV382.x;
 mat2 pm=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch)),ym=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));vec3 nq=nn;
 q.yz=pm*q.yz;q.xz=ym*q.xz;nq.yz=pm*nq.yz;nq.xz=ym*nq.xz;
 result=mix(result,pivot+q+vec3(0.,.013*bodyPose.y,.035*bodyPose.y),hw);nn=normalize(mix(nn,nq,hw));
 animated=result;animated.y=max(.002,animated.y);animN=nn;
}else if(beastModeV375==2){
 // V41.2: skin the actual Tripo rest vertices; UV remains independent.
 vec3 r=vec3(pos.z,pos.y,-pos.x)/1.70;
 float motion=clamp(creatureMotion.z,0.,1.),phase=creatureMotion.y,run=clamp(bodyPose.w,0.,1.)*motion;
 float bob=root46(phase,motion,run);
 float headW=smoothstep(.235,.36,r.x)*smoothstep(.255,.33,r.y);
 float tailW=(1.-smoothstep(-.39,-.19,r.x))*smoothstep(.135,.24,r.y)*(1.-smoothstep(.045,.095,abs(r.z)));
 vec3 result=pos+vec3(0,bob,0),nn=norm;
 // Four individual source-space joint chains, including the asymmetric posed feet.
 float best=0.;
 for(int k=0;k<4;k++){
  bool front=k<2;bool side=mod(float(k),2.)<.5;
  vec3 A0=front?(side?vec3(.19,.39,.079):vec3(.128,.37,-.071)):(side?vec3(-.135,.328,.064):vec3(-.065,.315,-.065));
  vec3 B0=front?(side?vec3(.257,.20,.106):vec3(.134,.18,-.081)):(side?vec3(-.235,.17,.073):vec3(-.103,.144,-.087));
  vec3 C0=front?(side?vec3(.310,.025,.122):vec3(.103,.025,-.108)):(side?vec3(-.285,.025,.090):vec3(-.043,.025,-.094));
  vec3 v1=B0-A0,v2=C0-B0;
  float d1=length(r-(A0+v1*clamp(dot(r-A0,v1)/dot(v1,v1),0.,1.)));
  float d2=length(r-(B0+v2*clamp(dot(r-B0,v2)/dot(v2,v2),0.,1.)));
  float root=1.-smoothstep(A0.y-.075,A0.y+.055,r.y);
  float nearLeg=(1.-smoothstep(.066,.125,min(d1,d2)))*root;
  if((side&&r.z<-.015)||(!side&&r.z>.015))nearLeg=0.;
  if(r.y<.12)nearLeg=max(nearLeg,(1.-smoothstep(.07,.12,d2))*step(0.,r.z*(side?1.:-1.)));
  if(nearLeg>best){
   best=nearLeg;
   vec2 A=A0.yx*1.70,B=B0.yx*1.70,C=C0.yx*1.70;
   vec2 paw=paw46(phase,k,front?0.:mix(.36,.52,run),run,motion,.18);
   float ground47=k<4?feet47[min(k,3)]:hind47[clamp(k-4,0,1)];float lift=paw.x+ground47*(1.-min(.45,paw.x*2.)),travel=paw.y;
   vec2 AA=A+vec2(bob,0),CC=C+vec2(lift,travel);
   float L1=length(B-A),L2=length(C-B),D=clamp(length(CC-AA),abs(L1-L2)+.0001,L1+L2-.0001);
   vec2 axis=normalize(CC-AA+vec2(.000001,0));CC=AA+axis*D;
   float along=(L1*L1-L2*L2+D*D)/(2.*D),ht=sqrt(max(0.,L1*L1-along*along));
   vec2 perp=vec2(-axis.y,axis.x);float bendSign=dot(B-A,vec2(-(C-A).y,(C-A).x))>=0.?1.:-1.;
   vec2 BB=AA+axis*along+perp*ht*bendSign;
   vec2 u0=normalize(B-A),u1=normalize(BB-AA),l0=normalize(C-B),l1=normalize(CC-BB);
   float uc=dot(u0,u1),us=u0.x*u1.y-u0.y*u1.x,lc=dot(l0,l1),ls=l0.x*l1.y-l0.y*l1.x;
   mat2 UR=mat2(uc,us,-us,uc),LR=mat2(lc,ls,-ls,lc);
   float lower=1.-smoothstep(B0.y-.040,B0.y+.040,r.y);
   vec2 pp=mix(AA+UR*(pos.yz-A),BB+LR*(pos.yz-B),lower);
   vec2 pn=mix(UR*norm.yz,LR*norm.yz,lower);
   float ground=1.-smoothstep(.025,.075,r.y);pp=mix(pp,pos.yz+CC-C,ground);pn=mix(pn,norm.yz,ground);
   result=vec3(pos.x,mix(pos.y+bob,pp.x,nearLeg*max(max(motion,bodyPose.x),smoothstep(0.,.035,ground47))),mix(pos.z,pp.y,nearLeg*max(max(motion,bodyPose.x),smoothstep(0.,.035,ground47))));nn=normalize(vec3(norm.x,mix(norm.yz,pn,nearLeg*max(max(motion,bodyPose.x),smoothstep(0.,.035,ground47)))));
  }
 }
 result.x+=tailW*(.11+.065*run)*sin(phase*.65+r.x*8.)*motion;
 vec3 pivot=vec3(0,.45,.24)*1.70;pivot.y+=bob;vec3 q=result-pivot;float pitch=gazeV382.y+.075*bodyPose.y,yaw=gazeV382.x;
 mat2 pm=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch)),ym=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
 vec3 nq=nn;q.yz=pm*q.yz;q.xz=ym*q.xz;nq.yz=pm*nq.yz;nq.xz=ym*nq.xz;
 result=mix(result,pivot+q+vec3(0,.014*bodyPose.y,.040*bodyPose.y),headW);nn=normalize(mix(nn,nq,headW));
 animated=result;animated.y=max(.002,animated.y);animN=nn;
}else if(beastModeV375==1){
 float st=clamp(creatureMotion.x,3.,5.),t=(st-3.)*.5,fore=st<3.5?1.03:st<4.5?.88:.85,rear=st<3.5?.74:st<4.5?.60:.65,fz=st<3.5?.39:st<4.5?.34:.42,rz=st<3.5?-.49:st<4.5?-.49:-.56,referenceHead=st<3.5?.81:st<4.5?.67:.80;
 float motion=clamp(creatureMotion.z,0.,1.),chase=clamp(bodyPose.w,0.,1.)*motion,phase=creatureMotion.y,group=floor(uv.x+.5);
 float idle=1.-smoothstep(.08,.45,motion),breathWave=.5+.5*sin(creatureMotion.w*2.5-1.570796);
 float b=root46(phase,motion,chase);
 float breath=.018*idle*breathWave+.004*(1.-idle)*sin(creatureMotion.w*4.);
 if(group>=1.&&group<=8.){
  float k=mod(group-1.,4.),front=1.-step(1.5,k),side=mod(k,2.)<.5?-1.:1.;
  float h=mix(rear,fore,front),z=mix(rz,fz,front),ey=h*.52,ez=z+mix(.15,-.13,front),footZ=z+mix(-.13,.12,front);
  float injured=front*step(.5,side)*(1.-chase);
  float u=fract(phase/6.2831853+mod(k,2.)*mix(.5,.145,chase)+(1.-front)*mix(.40,.53,chase)+injured*.065),stance=mix(.67,.46,chase)+injured*.055,v=clamp((u-stance)/(1.-stance),0.,1.);
  float stride=(.19+.065*t+.12*chase)*motion*(1.-injured*.22),travel=u<stance?stride*(1.-2.*u/stance):stride*(-1.+2.*v*v*(3.-2.*v)),lift=u<stance?0.:(.13+.045*t+.07*chase)*sin(3.14159265*v)*motion*(1.-injured*.70);
  vec2 A=vec2(h,z),B=vec2(ey,ez),C=vec2(.09,footZ),AA=A+vec2(b-injured*.024*motion,0.),CC=C+vec2(lift,travel);
  float L1=length(B-A),L2=length(C-B),D=clamp(length(CC-AA),abs(L1-L2)+.001,L1+L2-.001);
  vec2 axis=normalize(CC-AA+vec2(.000001,0.));CC=AA+axis*D;
  float along=(L1*L1-L2*L2+D*D)/(2.*D),height=sqrt(max(0.,L1*L1-along*along));
  vec2 BB=AA+axis*along+vec2(-axis.y,axis.x)*height*mix(-1.,1.,front);
  bool lower=group>4.5;
  vec2 u0=normalize(B-A),u1=normalize(BB-AA),l0=normalize(C-B),l1=normalize(CC-BB);
  float uc=dot(u0,u1),us=u0.x*u1.y-u0.y*u1.x,lc=dot(l0,l1),ls=l0.x*l1.y-l0.y*l1.x;
  mat2 upperRot=mat2(uc,us,-us,uc),lowerRot=mat2(lc,ls,-ls,lc);
  vec2 upperP=AA+upperRot*(pos.yz-A),lowerP=BB+lowerRot*(pos.yz-B);
  // A shared blend on BOTH meshes at the elbow prevents the seam opening under IK.
  float jointDistance=length(pos.yz-B);
  float jointBlend=smoothstep(.075,.175,jointDistance);
  float lowerWeight=mix(.5,lower?1.:0.,jointBlend);
  animated.yz=mix(upperP,lowerP,lowerWeight);
  animN.yz=mix(upperRot*norm.yz,lowerRot*norm.yz,lowerWeight);
  if(lower){float pad=1.-smoothstep(.07,.14,pos.y);animated.yz=mix(animated.yz,pos.yz+CC-C,pad);animN.yz=mix(animN.yz,norm.yz,pad);}
  // A soft root collar follows the chest instead of exposing an isolated shoulder cap.
  if(!lower){float rootWeight=1.-smoothstep(.065,.19,length(pos.yz-A));animated.yz=mix(animated.yz,pos.yz+vec2(b+breath,0.),rootWeight*.70);animN.yz=mix(animN.yz,norm.yz,rootWeight*.70);}
 }else{animated.y+=b+breath;if(group==0.){float chest=smoothstep(-.44,-.08,pos.z)*(1.-smoothstep(.32,.62,pos.z));animated.x*=1.+.075*idle*breathWave*chest;animated.y+=(pos.y-fore+.10)*.055*idle*breathWave*chest;}if(group==10.){float tail=smoothstep(.55,1.5,-pos.z);animated.x+=tail*.12*sin(phase*.72+pos.z*3.)*max(.2,motion);}}
 // Jaw rotation in the shared head frame, with skin-weighted hinge tissue.
 float jawW=group==11.?1.:group==12.?smoothstep(0.,1.,uv.y):0.;
 if(jawW>0.){vec2 hinge=vec2(fore-.24,referenceHead-.19);
 float angle=.055+.035*sin(creatureMotion.w*2.5)+.24*clamp(bodyPose.y,0.,1.);float cJ=cos(angle),sJ=sin(angle);mat2 jM=mat2(cJ,sJ,-sJ,cJ);
 vec2 rest=animated.yz-vec2(b+breath,0.);animated.yz=mix(rest,hinge+jM*(rest-hinge),jawW)+vec2(b+breath,0.);animN.yz=mix(animN.yz,jM*animN.yz,jawW);}
 float headZ=referenceHead;float headW=(group==9.||group==11.||group==12.)?1.:group==0.?smoothstep(headZ-.35,headZ-.09,pos.z):0.;
 if(headW>0.){vec3 offset=vec3(0.,b+breath,0.),pivot=vec3(0.,fore-.10,referenceHead-.23);vec3 q=animated-offset-pivot;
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
else if(creatureMotion.x == -55.){
 float height55=bodyPose.x, y55=pos.y/height55;
 float side55=sign(pos.x),swing55=sin(creatureMotion.y)*side55;
 float move55=clamp(creatureMotion.z,0.,1.25);
 float sit55=react47.w;
 float low56=clamp(react47.x+.30*react47.z+.46*feet47.w,0.,1.)*(1.-sit55);
 float fold56=1.15*low56+.52*react47.y;
 float stride56=swing55*life47.x;
 float reach56=feet47.z*step(0.,-side55);
 float cut55=.156-.044*smoothstep(.49,.65,y55);
 float width55=.008+.031*smoothstep(.55,.69,y55);
 float arm55=smoothstep(cut55-width55,cut55+width55,abs(pos.x)/height55)*smoothstep(.315,.389,y55)*(1.-smoothstep(.76,.84,y55));
 float leg55=(1.-smoothstep(.425,.55,y55))*(1.-arm55);
 if(height55<1.80 && height55>1.78)leg55*=mix(.34,1.,smoothstep(.015,.095,abs(pos.x))+(1.-smoothstep(.26,.34,y55))*(1.-smoothstep(.015,.095,abs(pos.x))))*(1.-sit55)+sit55;
 float hip55=mix((.55*stride56*move55-fold56),-1.48,sit55);
 float knee55=mix((2.*fold56+.65*max(0.,side55*cos(creatureMotion.y))*move55),1.48,sit55)*(1.-smoothstep(.245,.34,y55));
 vec3 upper55=vec3(0.,.51*height55,0.),lower55=vec3(0.,.265*height55,0.);
 vec3 limb55=bendX(bendX(pos,lower55,knee55),upper55,hip55);
 animated=mix(pos,limb55,leg55);
 animN=mix(norm,bendX(norm,vec3(0.),hip55+knee55),leg55);
 float reach55=-.38*stride56*move55-.47*sit55-.23*react47.y-reach56*(.84+.48*hind47.x)-.88*hind47.y;
 float elbow55=(-.19*move55-.64*sit55-.42*reach56-.41*hind47.y)*(1.-smoothstep(.59,.68,y55));
 vec3 hand55=bendX(bendX(pos,vec3(0.,.63*height55,0.),elbow55),vec3(0.,.79*height55,0.),reach55);
 hand55.x-=side55*sit55*.185*(1.-smoothstep(.43,.73,y55));
 animated=mix(animated,hand55,arm55);
 animN=mix(animN,bendX(norm,vec3(0.),elbow55+reach55),arm55);
 float torso55=smoothstep(.34,.69,y55);
 animated.y+=torso55*(.006*sin(creatureMotion.w*2.3)+.018*move55*abs(swing55));
 float foot56=side55<0.?feet47.x:feet47.y;
 float drop56=.51*height55*(1.-cos(fold56));
 animated.y+=sit55*(bodyPose.w-bodyPose.y)-drop56+foot56*(1.-smoothstep(.12,.53,y55));
 animated.x-=.185*life47.y*swing55*move55*leg55;
 float lean56=.09*life47.w+.18*low56+.52*feet47.w+.18*sin(sit55*3.14159);
 vec3 pivot56=vec3(0.,.48*height55-drop56,0.);
 animated=bendX(animated,pivot56,lean56*torso55);
 animN=bendX(animN,vec3(0.),lean56*torso55);
 animated.x-=torso55*(life47.z*.114+life47.y*.048*move55);
 animated.y=max(.003,animated.y);
 animated.x+=torso55*.012*move55*sin(creatureMotion.y);
 float injury59=bodyPose.z;
 if(injury59==1.){
  float limp59=move55*max(0.,sin(creatureMotion.y));
  animated.y=max(.003,animated.y-.067*limp59*torso55);
  animated.x+=.045*limp59*torso55;
  animated.z+=.06*leg55*step(0.,side55)*move55;
 }else if(injury59==2.){
  animated=bendX(animated,vec3(0.,.55*height55,0.),.13*torso55);
  animated.x-=side55*.075*arm55;
  animated.z+=.095*arm55;
 }else if(injury59==3. || injury59==5.){
  bool corpse59=injury59==5.;
  float angle59=corpse59?hind47.x:1.39;
  vec3 center59=vec3(0.,.50*height55,0.);
  vec3 prone59=pos;
  prone59.z+=arm55*(.13+.15*swing55*move55);
  prone59.y+=arm55*(corpse59?-.07:.46+.18*swing55*move55);
  prone59.x+=side55*(arm55*.049+leg55*.057);
  animated=bendX(prone59,center59,angle59);
  animN=bendX(norm,vec3(0.),angle59);
  animated.y=max(.008,animated.y-(.5*height55-(corpse59?.158:.249))*sin(angle59));
  if(corpse59&&dynamics54.w>1.5){
   int side61=pos.x<0.?3:9;
   vec3 hips61=joints55[0].xyz,shoulders61=joints55[1].xyz;
   vec3 spine61=mix(hips61,shoulders61,clamp((y55-.49)/.27,0.,1.));
   spine61=mix(spine61,joints55[2].xyz,clamp((y55-.76)/.15,0.,1.));
   vec3 base61=spine61+vec3(pos.x,-pos.z,(y55-clamp(y55,.49,.91))*height55);
   vec3 arm61=mix(joints55[side61].xyz,joints55[side61+1].xyz,clamp((.765-y55)/.15,0.,1.));
   arm61=mix(arm61,joints55[side61+2].xyz,clamp((.615-y55)/.175,0.,1.));
   arm61+=vec3(pos.x-side55*height55*mix(.125,.19,clamp((.765-y55)/.325,0.,1.)),-pos.z,(y55-clamp(y55,.44,.765))*height55);
   vec3 leg61=mix(joints55[side61+3].xyz,joints55[side61+4].xyz,clamp((.47-y55)/.215,0.,1.));
   leg61=mix(leg61,joints55[side61+5].xyz,clamp((.255-y55)/.20,0.,1.));
   leg61+=vec3(pos.x-side55*.072*height55,-pos.z,(y55-clamp(y55,.055,.47))*height55);
   animated=mix(mix(base61,leg61,1.-smoothstep(.39,.50,y55)),arm61,arm55);
   animated.y=max(.005,animated.y);
  }
 }else if(injury59==4.){
  animated=bendX(animated,vec3(0.,.49*height55,0.),.54*torso55);
  animated.y=max(.004,animated.y-.12*torso55*(1.+.32*sin(creatureMotion.w*11.)));
 }else if(injury59==6.){
  animated.x+=torso55*.115;animated.z+=arm55*.19;
 }

}else if(creatureMotion.x<0.){float st=max(0.,creatureMotion.x-1.);float step=creatureMotion.y;float wind=max(0.,-creatureMotion.z);float moving=clamp(creatureMotion.z,0.,1.45);float phase=creatureMotion.w;float side=pos.x<0.?-1.:1.;float ph=step+(side<0.?3.14159:0.)+(side>0.?st*.12:0.);float group=uv.x;float weight=clamp(uv.y,0.,1.);if(creatureMotion.x<0.){group=pos.y<.98?1.:abs(pos.x)>.23&&pos.y<1.55?2.:0.;weight=1.;}float hipA=sin(ph)*(.55+.025*st)*moving;float kneeA=max(0.,cos(ph))*.85*moving;vec3 hip=vec3(side*.12,.99,0.);vec3 knee=vec3(side*(.145+st*.0225),.54,.035+st*.024);if(group>.5&&group<1.5){float kn=kneeA*(1.-smoothstep(.49,.61,pos.y));vec3 v=bendX(pos,knee,-kn);v=bendX(v,hip,hipA);v.y=max(.004,v.y);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),hipA-kn),weight));}else if(group>1.5&&group<2.5&&(creatureMotion.x<0.||wind>0.)){float armA=-sin(ph+.14)*(.40-st*.038)*moving-wind*.75;vec3 shoulder=vec3(side*(.225+st*.01375),1.48+st*.0125,.035);vec3 elbow=vec3(side*(.30+(side>0.?st*.0375:st*.012)),1.12-(side>0.?st*.035:st*.012),.04+st*.014);float bend=(.15+.25*max(0.,sin(ph+.5)))*moving+wind*.35;float e=bend*(1.-smoothstep(elbow.y-.04,elbow.y+.06,pos.y));vec3 v=bendX(bendX(pos,elbow,e),shoulder,armA);animated=mix(pos,v,weight);animN=normalize(mix(norm,bendX(norm,vec3(0),e+armA),weight));}else if(group>2.5&&creatureMotion.x<0.){animated.z+=sin(phase*3.+pos.y*4.)*.055;animated.y+=cos(phase*3.+pos.x*4.)*.04;}float upper=smoothstep(.97,1.4,pos.y)*(creatureMotion.x<0.?1.:wind>0.?1.:0.);animated.y+=(.024*cos(step*2.)*moving+.009*sin(phase*2.5))*upper;animated.x+=sin(step)*.019*moving*upper;animated.z+=(.024*sin(phase*2.1)+.045*moving+.19*wind)*upper;float head=smoothstep(1.59,1.8,pos.y)*(creatureMotion.x<0.?1.:0.);animated.x+=sin(phase*1.7+st)*.018*head;animated.z+=cos(phase*1.9)*.015*head;}if(creatureMotion.x==-1.&&bodyPose.w>.01){float side=pos.x<0.?-1.:1.;vec3 hip=vec3(side*.12,.99,0.),knee=vec3(side*.145,.54,.035);float kn=1.52*(1.-smoothstep(.49,.62,pos.y));float leg=1.-smoothstep(.84,1.04,pos.y);vec3 v=bendX(bendX(pos,knee,kn),hip,-1.52);animated=mix(pos,v,leg)-vec3(0,.99-bodyPose.w,0);animated.y=max(.015,animated.y);animN=normalize(mix(norm,bendX(norm,vec3(0),kn-1.52),leg));}if(creatureMotion.x>0. && (beastModeV375>0 || rigActiveV26==1)){
 bool animal=creatureMotion.x>=3.;
 float root=smoothstep(.10,animal?.62:.91,pos.y);
 float chest=animal?smoothstep(-.24,.22,pos.z)*(1.-smoothstep(.36,.64,pos.z)):smoothstep(.97,1.30,pos.y)*(1.-smoothstep(1.45,1.62,pos.y));
 chest*=root*(1.-smoothstep(.16,.34,abs(pos.x)));
 float tail=(animal||creatureMotion.x==2.)?1.-smoothstep(-.87,-.23,pos.z):0.;
 float recoil=react47.x,weak=react47.y,revive=react47.z,surge=react47.w;
 float breath=life47.x*(1.-.68*weak)*.039+.092*surge;
 animated.x+=pos.x*chest*breath;
 animated.y+=chest*breath*.26;
 animated.z+=chest*breath*.35;
 float bank=root*(-(animal?.265:.19)*life47.y+.055*revive+.07*surge*sin(pos.y*8.));
 float bend=root*(-.13*life47.z+.09*life47.y*pos.z)+tail*(.42*life47.z-.16*life47.y);
 mat2 lean=mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
 mat2 twist=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
 vec2 pivot=vec2(0.,animal?.50:.96);
 animated.xy=pivot+lean*(animated.xy-pivot);animN.xy=lean*animN.xy;
 animated.xz=twist*animated.xz;animN.xz=twist*animN.xz;
 float reach=animal?smoothstep(-.18,.56,pos.z):smoothstep(.85,1.56,pos.y);
 float coil=max(0.,tissue50.w);
 animated.z-=coil*root*(.081-.045*reach);
 animated.y-=coil*root*reach*.047;
 // Brake pitch pivots above the planted feet. Turn propagates from neck to tail.
 float brake54=dynamics54.x,lead54=dynamics54.y;
 float head54=animal?smoothstep(.24,.68,pos.z):smoothstep(1.35,1.63,pos.y);
 float yaw54=root*(lead54*head54+.07*life47.z)-tail*dynamics54.z;
 float pitch54=-brake54*root*(.12+.11*reach);
 mat2 roll54=mat2(cos(yaw54),sin(yaw54),-sin(yaw54),cos(yaw54));
 mat2 tip54=mat2(cos(pitch54),sin(pitch54),-sin(pitch54),cos(pitch54));
 animated.xz=roll54*animated.xz;animN.xz=roll54*animN.xz;
 vec2 hip54=vec2(animal?.42:.85,0.);
 animated.yz=hip54+tip54*(animated.yz-hip54);animN.yz=tip54*animN.yz;
 animated.z+=brake54*root*.088;
 float drive=life47.w*(1.-weak);
 // Swipe, cross-body rake, low pounce, shoulder check and overhead slam.
 float hit54=drive*reach*root,flinch54=recoil*root;
 if(creatureMotion.x==1.){animated.x+=.13*hit54-.083*flinch54;animated.z+=.18*hit54*smoothstep(.12,.34,pos.x);}
 else if(creatureMotion.x==2.){animated.x-=.23*hit54-.12*flinch54;animated.y+=.12*hit54*sign(pos.x)*min(1.,abs(pos.x)*3.);}
 else if(creatureMotion.x==3.){animated.z+=.19*hit54;animated.y+=.105*hit54-.13*flinch54;}
 else if(creatureMotion.x==4.){animated.x+=.16*hit54+.11*flinch54;animated.z+=.21*hit54*smoothstep(-.2,.2,pos.x);}
 else{animated.y+=.16*root*reach*bodyPose.y-.26*hit54-.08*flinch54;animated.z-=.14*flinch54;}

 animated.z+=root*(.19*drive-.13*recoil+.04*revive)*(.45+.55*reach);
 animated.y+=root*reach*(.051*recoil-.066*drive-.064*weak+.028*revive);
 if(!animal){
  float leg=1.-smoothstep(.12,.67,pos.y);
  float rise=mix(feet47.x,feet47.y,step(0.,pos.x));
  float flex=clamp(rise+.23*weak+.085*bodyPose.x,0.,.36);
  // Symmetric two-link knee projection at the bent half-height.
  float knee=sqrt(max(0.,.46*.46-pow(.46-.5*flex,2.)));
  animated.z+=.70*knee*smoothstep(.11,.53,pos.y)*(1.-smoothstep(.53,.91,pos.y));
  animated.y+=leg*rise;
  animated.y-=root*(.23*weak+.085*bodyPose.x);
  animated.z+=.095*weak*sin(3.14159*clamp(pos.y/.95,0.,1.));
 }
 animated.y=max(.002,animated.y);
}
// Keep a bad skin transform local to its vertex, before applying world yaw.
if(creatureMotion.x>0.){
 if(!all(lessThan(abs(animated-pos),vec3(32.))))animated=pos;
 float len53=dot(animN,animN);
 if(!(len53>1e-12 && len53<1e10))animN=norm;
}
// Soft joint weights on the four original fingers and opposing thumb.
if(bodyPose.x == -58. && bodyPose.z>0.001){
 float digit=clamp(floor((pos.y+.048)/.024),0.,3.);
 float thumb=smoothstep(.026,.052,pos.y)*(1.-smoothstep(.014,.048,pos.z));
 float curl=bodyPose.z*mix(.76+digit*.085,.52,bodyPose.w);
 for(int joint=0;joint<3;joint++){
  float z0=-.008+float(joint)*.023;
  float w=smoothstep(z0-.012,z0+.012,pos.z);
  float turn=bodyPose.y*curl*w*(joint==0?.57:.43)*(1.-thumb);
  vec2 anchor=vec2(0.,z0);
  mat2 rot58=mat2(cos(turn),-sin(turn),sin(turn),cos(turn));
  animated.xz=anchor+rot58*(animated.xz-anchor);
  animN.xz=rot58*animN.xz;
 }
 float t58=thumb*bodyPose.z*.76;
 animated=bendX(animated,vec3(0.,.026,-.032),t58);
 animN=bendX(animN,vec3(0.),t58);
}
if(creatureMotion.x == -55.&&bodyPose.z!=5.){
 float upper61=smoothstep(.33,.74,pos.y/bodyPose.x);
 animated.x+=upper61*dynamics54.x*.11;
 animated.z-=upper61*dynamics54.y*.13;
 if(dynamics54.z>0.)animated.y+=upper61*dynamics54.z*.13;
}
if(creatureMotion.x>0. && creatureMotion.x<=5.){
 float grasp61=max(0.,dynamics54.w-1.);
 float drive61=clamp(life47.w,0.,1.);
 if(creatureMotion.x<3.){
  float arm61=step(1.5,uv.x)*(1.-step(2.5,uv.x))*clamp(uv.y,0.,1.);
  float hand61=(1.-smoothstep(.74,1.48,pos.y))*arm61;
  animated.x-=sign(pos.x)*hand61*(grasp61*.13+drive61*.07);
  animated.z+=hand61*(grasp61*.25+drive61*(creatureMotion.x==1.?.18:.12));
  animated.y+=hand61*(grasp61*.22+drive61*(creatureMotion.x==2.?.18:.08));
 }else{
  float paw61=smoothstep(.08,.35,pos.z)*(1.-smoothstep(.36,.8,pos.y));
  animated.x-=sign(pos.x)*paw61*.11*grasp61;
  animated.y+=paw61*(.12*grasp61+drive61*(creatureMotion.x==5.?.27:.14));
  animated.z+=paw61*drive61*(creatureMotion.x==3.?.21:.11);
 }
}
if(creatureMotion.x>0.&&dynamics54.w>=1.&&self61>.5){
 if(creatureMotion.x<3.){
  float arm61=step(1.5,floor(uv.x+.5))*(1.-step(2.5,floor(uv.x+.5)));
  float lift61=arm61*(1.-smoothstep(.78,1.48,pos.y));
  animated.z+=lift61*(.57+.06*bodyPose.y);
  animated.y+=lift61*(.49+.07*sin(creatureMotion.y+sign(pos.x)*1.57));
 }else{
  float front61=smoothstep(.03,.34,pos.z)*(1.-smoothstep(.48,.91,pos.y));
  animated.z+=.17*front61;
 }
}
vec3 q=animated*scaleV359;
 if(abs(fade47)>.5 && creatureMotion.x>0.){
  // An expanding front follows the ribs, then the neck, limbs and tail.
  float t=abs(fade47)-1.,dst=tissue50.y;
  float rib=sin(pos.y*21.+pos.z*11.-t*7.+pos.x*9.);
  float field;
  if(dst<1.5)field=.53*q.y+.15*abs(q.x);
  else if(dst<2.5)field=.64*abs(q.y-1.04)+.42*abs(q.x+.18)+.14*abs(q.z);
  else if(dst<3.5)field=.48*abs(q.y-.74)+.43*abs(q.z-.33)+.28*abs(q.x);
  else if(dst<4.5)field=.60*abs(q.y-1.08)+.32*abs(q.z+.24)+.05*cos(q.z*24.);
  else field=.46*abs(q.y-.72)+.38*abs(q.x)+.33*abs(q.z)+.09*sin(q.z*13.);
  seam50=1.54*t-.29-clamp(field+.042*rib+.06*sin(dst+pos.z*6.),0.,.96);
  float wave=1.-smoothstep(.01,.29,abs(seam50));
  float rot=wave*(.18+.035*dst)*sin(q.y*6.+t*5.);
  mat2 coil50=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
  q.xz=coil50*q.xz*(1.-.23*wave);
  animN.xz=coil50*animN.xz;
  q.y+=wave*(.82-q.y)*.14;
 }
 if(tissue50.w<0.){
  // Paired muscle bundles leave the sternum, wind in opposing directions
  // and contract back into the destination silhouette.
  float t=tissue50.x,dst=tissue50.y,src=tissue50.z;
  float i=pos.x,u=pos.y,dir=mod(i,2.)*2.-1.;
  float p=clamp((t-.008*i)*1.12,0.,1.);
  float grow=smoothstep(.015,.43,p),sink=smoothstep(.58,.985,p);
  float span=grow*(1.-sink);
  float a=i*2.39996+dir*(u*(4.6+dst*.72)-p*5.)+.32*sin(10.*u+src);
  float arc=sin(3.14159265*u);
  float seed=sin(i*13.4+dst);
  a+=seed*(u-.5)*2.9+.14*sin(18.*u+i*.7+p*6.);
  vec3 radial=vec3(cos(a),0.,sin(a));
  float beast=smoothstep(2.,3.,mix(src,dst,t));
  float r=span*arc*(.265+.024*dst+.057*seed+.05*sin(u*18.+i-p*9.));
  vec3 ctr=vec3(0.,.78-.09*beast,0.)+radial*r*vec3(1.,1.,1.+beast*.59);
  ctr.y+=span*((u-.5)*(1.24-.32*beast+.28*seed)+.082*sin(i+8.*u+p*5.)*arc);
  if(dst<1.5)ctr.y+=span*(p-.5)*.55;
  else if(dst<2.5)ctr.x-=span*.16*u;
  else if(dst<3.5)ctr.z+=span*.37*(u-.36);
  else if(dst<4.5)ctr.y+=span*.13*arc*abs(sin(a*2.));
  else ctr.z+=span*(floor(i/4.)-1.)*.29*arc;
  ctr.z+=beast*span*(u-.5)*.71;
  vec3 tangent=normalize(vec3(-radial.z,0.,radial.x)*dir*r*(4.6+dst*.72)+vec3(0.,1.3,.71*beast));
  vec3 binorm=normalize(cross(tangent,radial));
  animN=normalize(radial*norm.x+binorm*norm.y);
  q=ctr+animN*span*arc*(.017+.007*sin(i*3.+u*34.-p*20.)+.003*dst)*(.87+.47*seed);
  seam50=.5+.5*sin(i+u*32.-p*24.);
 }
if(creatureMotion.x>0. && limits54.x>0.){
 // Curl projecting extremities toward the body within sampled clearances.
 vec2 bound54=mix(limits54.xz,limits54.yw,step(vec2(0.),q.xz));
 vec2 excess54=max(vec2(0.),abs(q.xz)-bound54*.78);
 vec2 room54=bound54*.22;
 q.xz-=sign(q.xz)*excess54*excess54/(room54+excess54);
}
if(beastModeV375==3 && joints55[1].w>0. && tripoTailV413.x>0. && creatureMotion.x==4.){
 float coord55=clamp(-pos.z*8.,1.,17.999);
 int j55=int(coord55);
 vec4 a55=joints55[j55],b55=joints55[j55+1],p55=mix(a55,b55,fract(coord55));
 vec2 dir55=b55.xy-a55.xy;
 vec2 side55=vec2(-dir55.y,dir55.x)/max(.00001,length(dir55));
 float weight55=smoothstep(.04,.91,tripoTailV413.x);
 q.xz=mix(q.xz,p55.xy+side55*(pos.x-p55.z)*scaleV359.x,weight55);
 // Enforce clearance after skinning and yaw, including the actual tail thickness.
 vec2 axis56=vec2(-s,c);
 float worldZ56=dot(axis56,q.xz)+originV359.z;
 vec2 bounds56=joints55[0].xy;
 float safeZ56=clamp(worldZ56,bounds56.x,bounds56.y);
 q.xz+=axis56*(safeZ56-worldZ56)*smoothstep(.02,.45,tripoTailV413.x);
 animN.xz=mix(animN.xz,mat2(side55,vec2(-side55.y,side55.x))*norm.xz,weight55);
}
vec3 n=normalize(animN/scaleV359);if(abs(rxV34)>.00001){vec3 h=pivotV34*scale;float co=cos(rxV34),si=sin(rxV34);q-=h;q.yz=mat2(co,si,-si,co)*q.yz;q+=h;n.yz=mat2(co,si,-si,co)*n.yz;}vec3 v=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+originV359;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);local=v;if(meshMode==0&&rad<10000.){float a=v.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);wp=vec3(rad*sin(a),rad*(1.-cos(a)),v.z)+u*v.y;wn=normalize(t*n.x+u*n.y+vec3(0.,0.,n.z));}else{wp=v;wn=n;}gl_Position=VP*vec4(wp,1.);}`;
const FS=`#version 300 es
uniform highp float fade47;
precision highp float;
uniform float self61,footView87;in float seam50;in vec3 wp,wn,local,bioPos;in vec2 tc;out vec4 outColor;
uniform vec3 beam58,bulb58;uniform sampler2D baseTex,normTex,emTex,surfaceMicroV362,tripoMRV412;uniform int tripoMaterialV412;uniform int surfaceMicroReadyV362;uniform sampler2D shellKitMapV387;uniform int shellKitReadyV387;uniform float horrorLightV363,floorDeckV363,survivorWound82;uniform vec4 threatLightV385;uniform int creatureLightV381;uniform int ceilingFixtureV363,puddleSurfaceV365;uniform samplerCube reflTex;uniform vec4 base;uniform vec3 emit,cam,forward,accent,probe,probeT,probeU,probeHalf;uniform float power,rough,metal,stageDark,rad,blackout;uniform int pickPass;uniform vec3 pickColor;uniform int surfaceKind;uniform vec2 baySpan,plazaSpan91;uniform float alarmLight;uniform vec3 alarmPos;uniform int hasBase,hasNorm,hasEmit,flashOn,isGlow,infected,reflectOn,capturePass,unlit,bioKind,exterior;uniform vec4 creatureMotion;uniform int rayCountV35;uniform int giQualityV356;uniform int finishKindV354,finishQualityV354,wetZoneCountV354;uniform vec4 wetZonesV354[8];uniform vec4 rayMinV35[24],rayMaxV35[24];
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
vec3 fabricNormal(vec3 N,vec2 uv){vec3 a=dFdx(wp),b=dFdy(wp);vec2 x=dFdx(uv),y=dFdy(uv);vec3 T=cross(b,N)*x.x+cross(N,a)*y.x,B=cross(b,N)*x.y+cross(N,a)*y.y;float l=max(dot(T,T),dot(B,B));vec3 q=texture(normTex,uv).xyz*2.-1.;return l>1e-12?normalize(mat3(T*inversesqrt(l),B*inversesqrt(l),N)*vec3(q.xy*.57,max(.05,q.z))):N;}vec3 organicTile(vec2 uv,float tile){vec2 offset=vec2(mod(tile,2.),floor(tile*.5))*.5;vec2 q=offset+vec2(16./4096.)+fract(uv)*(2016./4096.);return textureGrad(baseTex,q,dFdx(uv)*(2016./4096.),dFdy(uv)*(2016./4096.)).rgb;}void main(){
 if(footView87>2.5){
  float cut=footView87<3.5?.31:footView87<4.5?.33:.32;
  float coverage=1.-smoothstep(cut-.075,cut-.012,bioPos.y);
  if(coverage<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
 }
 if(self61>.5){
  if(length(wp-cam)<.14)discard;
  if(creatureMotion.x<3.){
   if(bioPos.y>1.48&&abs(bioPos.x)<.235)discard;
  }else{
   float neck61=creatureMotion.x<3.5?.39:creatureMotion.x<4.5?.32:.31;
   if(bioPos.z>neck61&&bioPos.y>.47&&abs(bioPos.x)<.38)discard;
  }
 }
 if(abs(fade47)>.5&&creatureMotion.x>0.){
 float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if((fade47>0.)==(threshold>=smoothstep(-.105,.105,seam50)))discard;
}
vec4 mrV412=tripoMaterialV412==1?texture(tripoMRV412,tc):vec4(1.);float materialRoughV412=tripoMaterialV412==1?clamp(mrV412.g,.085,.96):rough;float materialMetalV412=tripoMaterialV412==1?mrV412.b:metal;if(pickPass>0){outColor=vec4(pickColor,1.);return;}vec4 b=base;if(hasBase==1&&bioKind==0){vec4 tx=texture(baseTex,tc);b*=vec4(pow(tx.rgb,vec3(2.2)),tx.a);}bool fixtureBay=rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y;float fixtureLive=ceilingFixtureV363==1?fixturePowerV363(local.x,local.z,fixtureBay):1.;if(unlit==1&&blackout<.5&&ceilingFixtureV363==0){outColor=vec4(pow(clamp(b.rgb,0.,1.),vec3(1./2.2)),b.a<.8?b.a:1.);return;}if(ceilingFixtureV363==1&&fixtureLive<.5)b.rgb*=.22;vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;if(hasNorm==1&&bioKind==0){vec3 dp1=dFdx(wp),dp2=dFdy(wp);vec2 du1=dFdx(tc),du2=dFdy(tc);vec3 t=cross(dp2,n)*du1.x+cross(n,dp1)*du2.x;vec3 bt=cross(dp2,n)*du1.y+cross(n,dp1)*du2.y;float mx=max(dot(t,t),dot(bt,bt));if(mx>0.000001)n=normalize(mat3(t*inversesqrt(mx),bt*inversesqrt(mx),n)*vec3((texture(normTex,tc).xy*2.-1.)*(tripoMaterialV412==1?1.:.48),texture(normTex,tc).z*2.-1.));}
float detailRough=0.;float microAO=1.;float bioWetV37=0.;
 if(survivorWound82>.5){
  vec3 q=bioPos;float leg=1.-smoothstep(.72,1.0,q.y),upper=smoothstep(.59,.87,q.y)*(1.-smoothstep(1.38,1.52,q.y));
  float mask=survivorWound82<1.5?leg:survivorWound82<2.5?upper:max(leg,upper);
  if(creatureMotion.x==0.)mask=survivorWound82>1.5?1.:.16;
  float stain=mask*smoothstep(.48,.70,noise3(q*vec3(8.,5.,9.))* .72+noise3(q*48.)*.28);
  b.rgb=mix(b.rgb,vec3(.105,.008,.012)*( .55+.45*noise3(q*20.)),stain*.85);detailRough-=stain*.09;
 }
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
  // Independent rest-space tissue masks, based on sampled reference palettes, not copied image pixels.
  float pores=noise3(bp*vec3(123.,101.,119.)),seamNoise=noise3(bp*vec3(17.,12.,21.));
  if(creatureMotion.x<3.5){
   if(bioKind==1){vec3 chalk=pow(vec3(191.,173.,158.)/255.,vec3(2.2)),ash=pow(vec3(151.,151.,146.)/255.,vec3(2.2)),rust=pow(vec3(123.,59.,44.)/255.,vec3(2.2));float stripe=sin(bp.z*31.+bp.y*17.+wide*4.);float patches=smoothstep(.68,.89,mid)*smoothstep(.25,.65,wide);float bands=smoothstep(.78,.96,stripe)*smoothstep(.47,.72,low);b.rgb=mix(mix(chalk,ash,wide),rust,max(patches,bands)*.62);float furrow=1.-smoothstep(.01,.05,abs(seamNoise-.5));hh+=.0012*(pores-.5)-furrow*.0011;R=mix(.66,.87,detail);bioWetV37=.04;microAO*=1.-furrow*.14;}
  }else if(creatureMotion.x<4.5){
   if(bioKind==1||bioKind==2){vec3 slate=pow(vec3(89.,98.,101.)/255.,vec3(2.2)),rose=pow(vec3(153.,126.,130.)/255.,vec3(2.2)),shadow=pow(vec3(69.,77.,77.)/255.,vec3(2.2));float belly=(1.-smoothstep(.35,.79,bp.y))*(.42+.58*smoothstep(.28,.70,wide));b.rgb=bioKind==2?mix(shadow,slate,mid):mix(slate,rose,belly);float wrinkle=1.-smoothstep(.012,.06,abs(seamNoise-.5));hh+=.0019*(pores-.5)-.0023*wrinkle;R=mix(.58,.85,detail);bioWetV37=.025;microAO*=1.-wrinkle*.23;}
  }else{
   if(bioKind==2||bioKind==3||bioKind==9){vec3 coal=pow(vec3(24.,22.,22.)/255.,vec3(2.2)),ridgeColor=pow(vec3(44.,40.,38.)/255.,vec3(2.2));float rib=sin(bp.z*92.+bp.y*38.+wide*3.);float ridgeMask=smoothstep(.05,.82,rib);float pits=smoothstep(.74,.94,pores)*aa;float channel=1.-smoothstep(.015,.075,abs(seamNoise-.5));b.rgb=mix(coal,ridgeColor,ridgeMask*.73+mid*.19);hh+=ridgeMask*.0022-channel*.0012-pits*.0006;microAO*=1.-channel*.26;R=mix(.53,.29,ridgeMask)*mix(.92,1.16,detail);bioWetV37=.10+.19*ridgeMask;}
  }
  detailRough=R-materialRoughV412;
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
// HOST_CREATURE_HD_V61: rest-space, derivative-filtered micro-surface.
float hdRoughV61=0.;
bool hdCreatureV61=creatureMotion.x>=1.&&creatureMotion.x<=5.&&
 (tripoMaterialV412==1||(bioKind>0&&bioKind<=10&&bioKind!=5&&bioKind!=6&&bioKind!=7));
if(hdCreatureV61&&capturePass==0){
 vec3 pHD=bioPos;
 float footprintHD=max(length(dFdx(pHD)),length(dFdy(pHD)));
 float nearHD=1.-smoothstep(.003,.018,footprintHD);
 float stHD=creatureMotion.x;
 // Skin, striated tissue, and carapace use distinct scales and strengths.
 vec3 bandsHD=stHD<2.5?vec3(58.,31.,56.):stHD<3.5?vec3(36.,65.,43.):vec3(69.,27.,54.);
 float reliefHD=noise3(pHD*bandsHD);
 float poresHD=noise3(pHD*(stHD<3.?123.:154.));
 float ridgeHD=abs(reliefHD-.50);
 float creaseHD=1.-smoothstep(.018,.073+fwidth(ridgeHD),ridgeHD);
 float organicHD=stHD<2.5?.70:stHD<3.5?.86:stHD<4.5?1.0:1.12;
 float poresFadeHD=1.-smoothstep(.0018,.008,footprintHD);
 float hHD=organicHD*(nearHD*(.00065*(reliefHD-.5)-.00035*creaseHD)+
      poresFadeHD*.00032*(poresHD-.5));
 vec3 dxHD=dFdx(wp),dyHD=dFdy(wp),txHD=cross(dyHD,n),tyHD=cross(n,dxHD);
 float detHD=dot(dxHD,txHD);
 if(abs(detHD)>1e-8){
  vec3 gradHD=(txHD*dFdx(hHD)+tyHD*dFdy(hHD))*sign(detHD)/max(abs(detHD),1e-8);
  n=normalize(n-gradHD*min(1.,.26/max(.0001,length(gradHD))));
 }
 // Preserve the source albedo, applying only restrained local contrast.
 b.rgb*=1.+nearHD*organicHD*(.13*(reliefHD-.5)-.11*creaseHD)+poresFadeHD*.07*(poresHD-.5);
 hdRoughV61=nearHD*(.075*(reliefHD-.5)+.034*creaseHD)-poresFadeHD*.025*(poresHD-.5);
}
if(exterior==1){vec3 sun=normalize(vec3(-.48,.72,.52));float lit=max(0.,dot(n,sun));vec3 ev=normalize(cam-wp);float shine=pow(max(0.,dot(n,normalize(sun+ev))),mix(75.,8.,materialRoughV412));vec3 c=b.rgb*(.08+lit*.78)+vec3(.36,.47,.62)*shine*.37+emit*power*.55;c=pow(tone(c),vec3(1./2.2));outColor=vec4(c,b.a);return;}float grain=0.;float finishRough=0.,wetFilm=0.,dropletHeight=0.;float mappedRoughV364=0.,surfaceAOV364=1.,metalSurfaceV364=0.;if(puddleSurfaceV365==1)wetFilm=.94;if(finishKindV354>0&&bioKind==0&&b.a>.95){
 vec3 q=local;float finishNoiseV354=noise3(q*vec3(5.3,7.2,5.7)),fine=noise3(q*vec3(38.,42.,36.));float horizontal=abs(dot(normalize(wn),rad>10000.?vec3(0.,1.,0.):vec3(-sin(q.x/rad),cos(q.x/rad),0.)));float dust=smoothstep(.38,.80,finishNoiseV354)*(.25+.75*horizontal);float handBand=exp(-16.*(q.y-1.05)*(q.y-1.05));float touch=finishKindV354==2?smoothstep(.38,.76,finishNoiseV354)*(.65+.35*fine):finishKindV354==1?handBand*smoothstep(.55,.83,finishNoiseV354):0.;float track=finishKindV354==3?exp(-q.z*q.z*.7225)*(.5+.5*finishNoiseV354):0.;float abrasion=smoothstep(.61,.88,fine)*(.35+.65*track);float cold=0.;for(int j=0;j<8;j++){if(j>=wetZoneCountV354)break;vec4 z=wetZonesV354[j];float inside=(1.-smoothstep(0.,.85,max(max(z.x-q.x,q.x-z.y),max(z.z-q.z,q.z-z.w))));cold=max(cold,inside);}float floorMask=finishKindV354==3?1.:0.;float wallMask=(finishKindV354==1||finishKindV354==2)?(1.-horizontal):0.;if(cold>.001){float pooling=smoothstep(.49,.73,noise3(q*vec3(3.4,1.,5.8))+.13*noise3(q*vec3(12.,1.,17.)));float runnel=smoothstep(.62,.85,noise3(q*vec3(31.,2.5,27.)));wetFilm=cold*max(floorMask*pooling,wallMask*(.24*pooling+.68*runnel));}wetFilm*=finishQualityV354==0?.72:1.;vec2 coord=vec2(q.x+q.z*.713,q.y)*vec2(110.,125.);float dropAA=max(.018,length(fwidth(coord))*.37);if(finishQualityV354>0&&cold>.02&&wallMask>.1){vec2 cell=floor(coord),fr=fract(coord);float seed=hash3(vec3(cell,3.4));vec2 center=vec2(.24+.52*seed,.25+.5*hash3(vec3(cell,8.6)));float radius=.10+.17*hash3(vec3(cell,4.2));float distDrop=length((fr-center)*vec2(1.,.78));float aa=dropAA;float drop=(1.-smoothstep(radius-aa,radius+aa,distDrop))*step(.69,seed)*cold*wallMask;dropletHeight=drop*.0016;wetFilm=max(wetFilm,drop*.95);}dust*=1.-max(touch,wetFilm)*.88;finishRough=dust*.27-touch*.22-track*.14-abrasion*.06; b.rgb*=1.-wetFilm*.22;b.rgb=mix(b.rgb,b.rgb*vec3(.79,.77,.71),dust*.23);b.rgb=mix(b.rgb,b.rgb*1.12,abrasion*.18);
}if(surfaceKind>0||finishKindV354>0){float coarse=noise3(local*vec3(3.,4.,3.));vec3 localDX=dFdx(local),localDY=dFdy(local),planeN=abs(cross(localDX,localDY));vec2 surfUV=planeN.y>=max(planeN.x,planeN.z)?local.xz:planeN.x>planeN.z?local.zy:local.xy;vec2 surfDX=planeN.y>=max(planeN.x,planeN.z)?localDX.xz:planeN.x>planeN.z?localDX.zy:localDX.xy;vec2 surfDY=planeN.y>=max(planeN.x,planeN.z)?localDY.xz:planeN.x>planeN.z?localDY.zy:localDY.xy;vec2 microRG=surfaceMicroReadyV362==1?textureGrad(surfaceMicroV362,surfUV*.85,surfDX*.85,surfDY*.85).rg:vec2(noise3(local*vec3(83.,95.,83.)),noise3(local*vec3(65.,5.,65.)));float micro=microRG.r;float streak=microRG.g;grain=coarse-.5;metalSurfaceV364=surfaceKind==2?0.:smoothstep(.22,.82,materialMetalV412);mappedRoughV364=((micro-.5)*.16+(streak-.5)*.10+(coarse-.5)*.075)*metalSurfaceV364;float stain=smoothstep(.53,.84,noise3(local*vec3(9.,2.,11.)));float footprint=max(length(localDX),length(localDY));float scratch=pow(max(0.,1.-abs(noise3(local*vec3(135.,8.,180.))-.5)*14.),5.)*smoothstep(.54,.82,coarse)*(1.-smoothstep(.002,.018,footprint));float seamAA=max(.003,fwidth(local.x*.5)*.65);float seam=1.-smoothstep(max(0.,.008-seamAA),.018+seamAA,abs(fract(local.x*.5)-.5));float floorWear=surfaceKind==3?exp(-local.z*local.z*.6084):0.;float wear=surfaceKind==2?(.77+.29*coarse+.10*micro):(.70+.42*coarse+.11*micro+.09*streak);b.rgb*=wear;if(surfaceKind!=2){b.rgb*=1.-stain*.17;b.rgb=mix(b.rgb,b.rgb*1.48,scratch*(.19+.26*floorWear));float grooveV364=seam*(surfaceKind==3?.37:surfaceKind==1?.53:.16);surfaceAOV364*=1.-grooveV364;b.rgb*=1.-grooveV364*.36;grain+=stain*.16-floorWear*.22-scratch*.12;mappedRoughV364+=(stain*.075-scratch*.045+seam*.06)*metalSurfaceV364;}float tread=surfaceKind==3?pow(max(0.,sin(local.x*94.+sin(local.z*76.)*.6)),14.)*pow(max(0.,sin(local.z*83.)),8.)*(1.-smoothstep(.003,.022,footprint)):0.;float hh=(micro-.5)*.0008+(streak-.5)*.0015+tread*.0012+dropletHeight;grain+=tread*.12;float treadAO=tread*.24;surfaceAOV364*=1.-treadAO;b.rgb*=1.-treadAO*.28;vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,n),ry=cross(n,dx);float det=dot(dx,rx);if(abs(det)>1e-8){vec3 bump=(rx*dFdx(hh)+ry*dFdy(hh))*sign(det)/max(abs(det),1e-8);n=normalize(n-bump*min(1.,.36/max(length(bump),.0001)));}}vec3 v=normalize(cam-wp);float d=length(cam-wp);float a=rad>10000.?0.:local.x/rad;vec3 t=vec3(cos(a),sin(a),0.),u=vec3(-sin(a),cos(a),0.);bool plaza91=rad>10000.&&local.x>=plazaSpan91.x&&local.x<plazaSpan91.y;float deckY91=plaza91?floor((local.y+.16)/3.25)*3.25:0.;bool bay=plaza91||(rad>10000.&&local.x>=baySpan.x&&local.x<baySpan.y);float flick=1.-blackout*.32;vec3 lightColor=(plaza91?vec3(.77,.94,1.):bay?vec3(1.,.85,.66):vec3(.78,.88,1.))*flick;lightColor*=mix(vec3(.87,.97,1.06),vec3(1.04,.93,.79),smoothstep(.18,.82,noise3(vec3(floor(local.x/9.),0.,local.z*.08))));float contact=mix(.49,1.,smoothstep(.015,.45,local.y-deckY91));if(surfaceKind==1||surfaceKind==3){float lowerEdge=surfaceKind==1?1.-smoothstep(.035,.24,local.y):0.;float sideEdge=surfaceKind==3&&rad<10000.?smoothstep(1.03,1.28,abs(local.z))*(1.-smoothstep(1.5,1.85,abs(local.z))):0.;surfaceAOV364*=1.-.25*lowerEdge-.20*sideEdge;}contact*=surfaceAOV364;float ambientScale=mix(1.,.13,horrorLightV363);vec3 col=b.rgb*(.047+.062*max(dot(n,u),0.))*flick*contact*ambientScale;col+=b.rgb*vec3(.045,.075,.105)*max(0.,dot(n,vec3(0.,0.,-sign(local.z+.0001))))/(1.+abs(local.z)*.55)*flick*mix(1.,.12,horrorLightV363);vec3 f0=mix(vec3(.055),max(b.rgb,vec3(.045,.06,.085)),materialMetalV412);float rr=clamp(materialRoughV412+grain*.18+finishRough+mappedRoughV364,.085,.96);rr=mix(rr,clamp(.085+.04*rr,.085,.125),wetFilm*.93);if(metalSurfaceV364>.01){vec3 nx=dFdx(n),ny=dFdy(n);float variance=min(.12,max(dot(nx,nx),dot(ny,ny))*.18);rr=sqrt(clamp(rr*rr+variance,.007225,.9216));}if(bioKind>0&&bioKind<=10){rr=clamp(materialRoughV412+detailRough,creatureMotion.x>=3.?.075:.13,.96);if(creatureMotion.x>=3.){vec3 nx38=dFdx(n),ny38=dFdy(n);rr=sqrt(clamp(rr*rr+min(.075,max(dot(nx38,nx38),dot(ny38,ny38))*.12),.005625,.9216));}}if(hdCreatureV61){rr=clamp(rr+hdRoughV61,.13,.94);
 // Geometric normal variance broadens tiny highlights rather than sparkling.
 vec3 hxHD=dFdx(n),hyHD=dFdy(n);
 rr=sqrt(clamp(rr*rr+min(.045,max(dot(hxHD,hxHD),dot(hyHD,hyHD))*.08),.0169,.8836));
}float ndv=max(.001,dot(n,v));
for(int k=-1;k<=1;k++){if(capturePass==1&&k!=0)continue;float center=bay?floor((local.x-1.5)/4.)*4.+1.5+float(k)*4.:floor(local.x/1.5)*1.5+.75+float(k)*1.5;for(int j=0;j<3;j++){if(!bay&&j==2)continue;float side=bay?(float(j)-1.)*5.:(j==0?-.43:.43);float circuitPower=fixturePowerV363(center,side,bay);
 if(creatureMotion.x>0.&&blackout<.5)circuitPower=mix(.80,1.,circuitPower);if(circuitPower<.01)continue;float aa=rad>10000.?0.:center/rad;vec3 uu=vec3(-sin(aa),cos(aa),0.);vec3 lp=(rad>10000.?vec3(center,0.,side):vec3(rad*sin(aa),rad*(1.-cos(aa)),side))+uu*(plaza91?deckY91+3.08:bay?3.28:1.91);vec3 lv=lp-wp;float l2=dot(lv,lv);vec3 l=normalize(lv);float ndl=max(0.,dot(n,l));vec3 h=normalize(v+l);float ndh=max(.0,dot(n,h));float spec=pow(ndh,mix(200.,12.,rr));float beamV363=smoothstep(.35,.88,max(0.,dot(l,uu)));float att=(bay?3.4:1.48)/(.35+l2)*circuitPower*mix(1.,beamV363*1.30,horrorLightV363);if(rayCountV35>0&&k==0&&j==0&&ndl>.02&&capturePass==0){vec3 localRay=vec3(dot(l,t),dot(l,u),l.z);vec3 localN=vec3(dot(n,t),dot(n,u),n.z);att*=rayOcclusionV35(local+localN*.045,localRay,sqrt(l2));}if(bioKind>0){float alpha=rr*rr,aa2=alpha*alpha;float den=ndh*ndh*(aa2-1.)+1.;float D=aa2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));float fdie=bioKind==5?.028:bioKind==6?.04:bioKind==4?.035:.041;vec3 F=fres(vec3(fdie),max(0.,dot(v,h)));vec3 sp=min(D*G*F/max(.02,4.*ndv*ndl),vec3(4.));float wrap=bioKind==1?.18:bioKind==3?.12:.035;float wrapL=max(0.,(dot(n,l)+wrap)/(1.+wrap));col+=lightColor*att*(b.rgb*wrapL*.43+sp*ndl*.83);if(bioWetV37>.05){float coatR=creatureMotion.x>=3.?mix(.15,.095,bioWetV37):.14,coatA=coatR*coatR,coatA2=coatA*coatA,coatDen=ndh*ndh*(coatA2-1.)+1.;float coatD=coatA2/max(.0001,3.14159*coatDen*coatDen);col+=lightColor*att*min(vec3(coatD)*fres(vec3(.024),max(0.,dot(v,h)))*G/max(.025,4.*ndv*ndl),vec3(2.5))*ndl*bioWetV37*.58;}if(bioKind==1||bioKind==3)col+=b.rgb*vec3(.78,.34,.22)*pow(max(0.,dot(-n,l)),2.)*att*(bioKind==3?.13:.095);if(bioKind==5)col+=lightColor*b.rgb*pow(1.-ndv,3.)*ndl*att*.10;}else{float alpha=rr*rr,alpha2=alpha*alpha;float den=ndh*ndh*(alpha2-1.)+1.;float D=alpha2/max(.0001,3.14159*den*den);float kg=(rr+1.)*(rr+1.)*.125;float G=(ndv/(ndv*(1.-kg)+kg))*(ndl/(ndl*(1.-kg)+kg));vec3 F=fres(f0,max(0.,dot(v,h)));vec3 sp=D*G*F/max(.025,4.*ndv*ndl);col+=lightColor*att*(b.rgb*(1.-materialMetalV412*.80)*ndl*.46*mix(.88,1.,surfaceAOV364)+min(sp,vec3(6.))*ndl*mix(.86,1.10,metalSurfaceV364)*mix(.68,1.,surfaceAOV364));if(wetFilm>.015){float wa=mix(.155,.115,wetFilm);wa*=wa;float wa2=wa*wa;float wd=ndh*ndh*(wa2-1.)+1.;float wD=wa2/max(.00001,3.14159*wd*wd);float wk=.155;float wG=ndv/(ndv*(1.-wk)+wk)*ndl/(ndl*(1.-wk)+wk);vec3 wF=fres(vec3(.0204),max(0.,dot(v,h)));col+=lightColor*att*min(wD*wG*wF/max(.025,4.*ndv*ndl),vec3(5.))*ndl*wetFilm*1.12*mix(.62,1.,surfaceAOV364);}}}}
if(reflectOn==1&&capturePass==0&&blackout<.5&&giQualityV356>0){vec3 tangentGI=normalize(cross(n,abs(n.y)>.92?vec3(1.,0.,0.):vec3(0.,1.,0.)));vec3 bitanGI=cross(n,tangentGI);vec3 incidentGI=pow(textureLod(reflTex,n,5.).rgb,vec3(2.2))*.55;incidentGI+=pow(textureLod(reflTex,normalize(n+tangentGI*.85),5.).rgb,vec3(2.2))*.225;incidentGI+=pow(textureLod(reflTex,normalize(n-tangentGI*.85),5.).rgb,vec3(2.2))*.225;float probeFade=1.-smoothstep(4.,12.,length(wp-probe));col+=b.rgb*incidentGI*(1.-materialMetalV412*.58)*contact*probeFade*.32*mix(1.,.48,horrorLightV363);}vec3 refl=reflect(-v,n);if(reflectOn==1&&(wetFilm>.015||materialMetalV412>.02||(bioKind>0&&bioKind!=5&&bioKind!=7))){vec3 q=wp-probe;vec3 lq=vec3(dot(q,probeT),dot(q,probeU),q.z);vec3 lr=vec3(dot(refl,probeT),dot(refl,probeU),refl.z);vec3 sg=sign(lr+vec3(.00001));vec3 div=sg*max(abs(lr),vec3(.0001));vec3 ts=(sg*probeHalf-lq)/div;float hit=min(ts.x,min(ts.y,ts.z));vec3 projected=normalize(q+refl*max(hit,.01));vec3 rd=mix(refl,projected,.7);vec3 envSample=textureLod(reflTex,rd,rr*5.0).rgb;vec3 env=pow(max(envSample,vec3(0.)),vec3(mix(3.6,2.65,metalSurfaceV364)));vec3 tint=mix(vec3(.75,.84,1.),max(b.rgb*2.5,vec3(.14,.20,.29)),.32);if(bioKind>0)col+=env*(bioKind==6?.40:bioKind==3||bioKind==8?.27:bioKind==2?.17:.12)*fres(vec3(.04),ndv)*(1.+bioWetV37*.55);else{col+=env*tint*(.38+materialMetalV412*1.52)*fres(vec3(.36)+materialMetalV412*.29,ndv)*mix(.30,1.,surfaceAOV364);if(wetFilm>.015)col+=env*fres(vec3(.0204),ndv)*wetFilm*1.08*surfaceAOV364;}}
float axis58=dot(normalize(wp-bulb58),beam58);float cone=creatureLightV381==2?smoothstep(.9063,.9781,axis58):smoothstep(.78,.96,axis58);float lamp=(flashOn==1?1.:0.)*cone/(.5+d*d*.08);if(blackout>.5){col=b.rgb*.00045;lamp=(flashOn==1?1.:0.)*smoothstep(.91,.985,axis58)/(.3+d*d*.15);}if(creatureLightV381==2&&rayCountV35>0&&lamp>.001){vec3 viewDir=vec3(dot(v,t),dot(v,u),v.z);lamp*=rayOcclusionV35(local+viewDir*.04,viewDir,max(.04,d-.05));}col+=b.rgb*lamp*1.45*max(.12,dot(n,v))*(creatureLightV381==2?vec3(.77,.90,1.):vec3(1.));if(bioWetV37>.01)col+=vec3(.74,.80,.82)*lamp*pow(max(0.,dot(n,v)),mix(24.,110.,bioWetV37))*bioWetV37*.26;if(bioKind==1||bioKind==3){float shin=pow(max(0.,dot(n,v)),mix(130.,22.,rr));col+=vec3(.78,.68,.52)*lamp*shin*.20;}col*=1.-stageDark*.7;vec3 e=emit;if(ceilingFixtureV363==1)e=(e+base.rgb*.65)*fixtureLive;if(hasEmit==1)e*=pow(texture(emTex,tc).rgb,vec3(2.2));if(isGlow==1)e=accent*(ceilingFixtureV363==1?fixtureLive:1.);col+=e*power*(isGlow==1?.21:.72);if(infected==1&&bioKind==0&&tripoMaterialV412==0)col=col*vec3(.91,.84,.80)+vec3(.012,.007,.004);if(bioKind>0&&bioKind<=10){float rim=pow(1.-ndv,2.);col+=b.rgb*(.068+.055*rim)*mix(1.,.25,horrorLightV363);if(bioKind==1){float thin=pow(1.-ndv,3.);col+=b.rgb*vec3(.092,.043,.024)*thin;}}if(blackout>.5){col=b.rgb*(blackout<.9?.035:.00015)+b.rgb*lamp*2.6*max(.10,dot(n,v));if(blackout<.9)col+=vec3(.016,.009,.006)*max(.10,dot(n,v))/(1.+d*.09);}if(alarmLight>0.){if(emit.r>1.&&emit.g<.03)col+=emit*.8;float ad=length(wp-alarmPos);col+=vec3(.48,.009,.004)*alarmLight/(.25+ad*ad)*(.25+.75*max(0.,dot(n,normalize(alarmPos-wp))));vec3 floorBounce=alarmPos-u*1.57;vec3 bounceDir=floorBounce-wp;float distBounce=length(bounceDir);float bounceFacing=max(0.,dot(n,bounceDir/max(.05,distBounce)));float diffuseRed=(.12+.88*bounceFacing)*max(0.,dot(u,-bounceDir/max(.05,distBounce)))*alarmLight/(.75+distBounce*distBounce);col+=b.rgb*vec3(.69,.022,.009)*diffuseRed*(1.-materialMetalV412*.45)*.64;}if(surfaceKind>0&&rad<10000.&&blackout<.5){float outer=smoothstep(1.05,1.48,abs(local.z))*(1.-smoothstep(1.9,5.5,abs(local.z)));float direction=max(0.,dot(n,normalize(vec3(-.48,.72,-.52))));col+=b.rgb*vec3(.36,.43,.54)*outer*direction*.13*mix(1.,.45,horrorLightV363);}if(surfaceKind>0&&blackout<.5){float haze=(1.-exp(-d*.018))*.16*mix(1.,.42,horrorLightV363);col=mix(col,vec3(.027,.038,.048),haze);}if(capturePass==0&&creatureLightV381==1&&(bioKind>0||tripoMaterialV412==1)){
 vec3 keyDir=normalize(v*.65+u*.85+t*.45),fillDir=normalize(v*.5+u*.25-t*.85),rimDir=normalize(-v*.65+u*.8+t*.12);
 float key=max(0.,dot(n,keyDir)),fill=max(0.,dot(n,fillDir)),rim=max(0.,dot(n,rimDir));
 vec3 hKey=normalize(keyDir+v),hFill=normalize(fillDir+v);float sp=pow(max(0.,dot(n,hKey)),mix(170.,8.,rr))*.25+pow(max(0.,dot(n,hFill)),mix(160.,8.,rr))*.10;
 col=b.rgb*(vec3(.19)+vec3(1.05,.98,.91)*(.92*key)+vec3(.77,.89,1.05)*(.30*fill)+vec3(.72,.87,1.05)*(.40*rim))+
  vec3(.96,.98,1.)*sp*(.60+.40*bioWetV37);
}else if(capturePass==0&&creatureLightV381==2&&blackout<.5){
 float station=mod(floor(local.x/5.),3.),redZone=1.-smoothstep(.3,2.1,abs(mod(local.x+2.5,5.)-2.5));
 vec3 redDir=normalize(u*.72+vec3(0.,0.,local.z>0.?-.7:.7));float redN=max(0.,dot(n,redDir));
 float redPower=redZone*(.30+.07*station);
 col+=b.rgb*vec3(.52,.022,.013)*redPower*(.15+.85*redN);
 if(bioKind>0){vec3 rimDir=normalize(-v*.75+u*.70+t*.24);float rim=pow(1.-ndv,2.4)*max(0.,dot(n,rimDir));float anatomy=bioKind==4?1.:bioKind==3||bioKind==8?.85:.20;col+=vec3(.31,.48,.72)*rim*anatomy*(.14+.24*bioWetV37)*(.35+.65*redZone);vec3 redH=normalize(redDir+v);float redSpec=pow(max(0.,dot(n,redH)),mix(160.,12.,rr));col+=vec3(.72,.035,.02)*redPower*redSpec*(.12+.45*bioWetV37);float coldSpec=pow(max(0.,dot(n,v)),mix(170.,14.,rr));col+=vec3(.62,.79,1.)*lamp*coldSpec*(.10+.42*bioWetV37);}
}
if(creatureMotion.x>0.&&blackout<.5&&capturePass==0){
 // Preserve surface contrast between ceiling lamps, before distance fog.
 if(!all(lessThan(abs(col),vec3(1e10))))col=b.rgb*.22;
 float facing52=clamp(abs(dot(n,v)),0.,1.);
 float near52=1.-smoothstep(7.,17.,d);
 vec3 fill52=b.rgb*(.09+.11*facing52)+vec3(.010,.014,.020)*(.5+1.4*(1.-facing52));
 col=max(col,fill52*mix(.29,1.,near52));
}
if(abs(fade47)>.5&&creatureMotion.x>0.)col+=vec3(.38,.036,.013)*(1.-smoothstep(.0,.085,abs(seam50)));
 if(fade47==.25)col+=vec3(.093,.009,.006)*(.12+.88*seam50);
 if(capturePass==1)col*=.82;col=pow(tone(col),vec3(1./2.2));float fog=blackout>.5?0.:1.-exp(-d*(bay?.020:.012));col=mix(col,(bay?vec3(.030,.027,.023):vec3(.018,.027,.042))*mix(1.,.36,horrorLightV363),fog);float reflectionMask=capturePass==0&&(surfaceKind==3||surfaceKind==1||finishKindV354>0||puddleSurfaceV365==1)&&(materialMetalV412>.35||wetFilm>.05)&&b.a>=.8&&blackout<.5?clamp(1.-max(materialMetalV412*(1.-rr)*.85,wetFilm*.78),.08,.98):b.a;outColor=vec4(col,creatureMotion.x>0.?1.:reflectionMask);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s)||'unknown GLSL error';const notice=document.getElementById('notice');if(notice)notice.textContent='그래픽 셰이더 초기화 오류: '+message.slice(0,350);console.error(message);gl.deleteShader(s);throw Error(message);}return s;}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const U={};for(let s of 'self61 beam58 bulb58 joints55[0] limits54 dynamics54 tissue50 life47 react47 feet47 hind47 fade47 VP origin scale ry rad rxV34 pivotV34 meshMode jawUpper jawLower mouthTarget rigBonesV26[0] rigActiveV26 beastModeV375 gazeV382 predatorPoseV37 bioVertexV37 baseTex normTex emTex tripoMRV412 tripoMaterialV412 base emit cam forward accent power rough metal stageDark hasBase hasNorm hasEmit flashOn isGlow infected reflTex probe probeT probeU probeHalf reflectOn capturePass unlit creatureMotion bodyPose bioKind exterior blackout pickPass pickColor alarmLight alarmPos surfaceKind baySpan plazaSpan91 rayCountV35 rayMinV35[0] rayMaxV35[0] finishKindV354 finishQualityV354 wetZoneCountV354 wetZonesV354[0] giQualityV356 instanceModeV359 surfaceMicroV362 surfaceMicroReadyV362 shellKitMapV387 shellKitReadyV387 horrorLightV363 floorDeckV363 threatLightV385 creatureLightV381 ceilingFixtureV363 puddleSurfaceV365 survivorWound82 handBasis85 handEye85 handPose86 handPivot86 footView87'.split(' '))U[s]=gl.getUniformLocation(prog,s);const i1=(k,v)=>gl.uniform1i(U[k],v),f1=(k,v)=>gl.uniform1f(U[k],v),v3=(k,v)=>gl.uniform3fv(U[k],v);f1('predatorPoseV37',0);i1('bioVertexV37',0);i1('baseTex',0);i1('normTex',1);i1('emTex',2);i1('tripoMRV412',13);i1('tripoMaterialV412',0);i1('reflTex',3);i1('surfaceMicroV362',11);i1('surfaceMicroReadyV362',0);i1('shellKitMapV387',12);i1('shellKitReadyV387',0);f1('horrorLightV363',0);i1('creatureLightV381',0);f1('floorDeckV363',0);i1('ceilingFixtureV363',0);i1('puddleSurfaceV365',0);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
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
 panel.textContent=['HOST V61 · F8','NASA SVS '+spacePhotoV35.map(q=>q.name+(q.ready?' OK':' ...')).join(' / '),'FPS (frame interval): '+(1000/Math.max(1,perfV28.ms)).toFixed(1),'Render: '+cv.width+' × '+cv.height,'Dynamic scale: '+Math.round(scalesV28[perfV28.level]*100)+'%','Draws: '+perfV28.draws.toLocaleString(),'Instancing: '+(enableInstancingV359?'ON':'SAFE FALLBACK'),'Instancing saved: '+(perfV28.savedDrawsV359||0).toLocaleString(),'Frame tail: '+(perfV28.tailMs||0).toFixed(1)+' ms','Budget: '+['HIGH','BALANCED','BALANCED LOW','PERFORMANCE','SAFE'][perfV28.level],'Submitted tris: '+perfV28.triangles.toLocaleString(),'Model buffers: '+((perfV28.indexBytes+perfV28.vertexBytes)/1048576).toFixed(1)+' MiB','Texture estimate: '+(perfV28.textureBytes/1048576).toFixed(1)+' MiB','Surface detail: '+(surfaceDetailSizeV362?surfaceDetailSizeV362+' px':'procedural fallback'),'AA: edge-adaptive spatial',infectedDetailLabel||'Infected not in view','Actor draws: '+submitted52+' / GPU: '+(submitted52?result52:'absent')].join('\n');
}
document.addEventListener('keydown',e=>{if(e.code!=='F8'||e.repeat)return;e.preventDefault();perfV28.show=!perfV28.show;let panel=document.getElementById('perfV28');if(panel&&!perfV28.show)panel.style.display='none';});

let labLightV381=0;document.addEventListener('keydown',e=>{if(e.code==='F7'&&!e.repeat&&mode==='lab'){e.preventDefault();labLightV381=(labLightV381+1)%3;say(['LAB · 기본 조명','LAB · 중립 스튜디오 조명','LAB · 호러 조명'][labLightV381]);}});
let asset=null,gpu={},textures=[],scene=[];let modelStageV359='다운로드';const loadTimingV361={start:performance.now(),downloaded:0,total:0};
function loadingNoticeV361(text){const n=$('notice');if(n)n.textContent=text;}
async function fetchModelV417(url,options){
 const meta=document.getElementById('model-data')?.dataset;
 const count=Number(meta?.parts);
 if(!Number.isInteger(count)||count<2||count>16||url!==meta.src)return fetch(url,options);
 try{
  const chunks=await Promise.all(Array.from({length:count},async(_,i)=>{
   const response=await fetch(url+'.part'+i,options);
   if(!response.ok)throw Error('Model chunk '+i);
   return response.blob();
  }));
  const blob=new Blob(chunks);
  if(blob.size!==Number(meta.bytes))throw Error('Model size mismatch');
  return new Response(blob,{headers:{'Content-Length':String(blob.size)}});
 }catch{return fetch(url,options)}
}
async function loadModelArchiveV359(url){
 let error;
 for(let attempt=0;attempt<3;attempt++){try{
  modelStageV359='다운로드 '+(attempt+1)+'/3';loadingNoticeV361('3D 모델 다운로드 준비…');
  const response=await fetchModelV417(url,{cache:attempt?'reload':'default'});if(!response.ok)throw Error('HTTP '+response.status);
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
const ready=(async()=>{const modelNode=document.getElementById('model-data');if(!modelNode?.dataset.src)throw Error('Model URL missing');const mainV361=loadModelArchiveV359(modelNode.dataset.src);const extrasV361=['external-models','lab-models'].map(id=>{const node=document.getElementById(id);return node?fetch(node.dataset.src,{priority:'low'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):Promise.resolve(null);});const buf=restoreModelArchiveV389(await mainV361);modelStageV359='모델 메타데이터';const h=new DataView(buf).getUint32(0,true);if(h<2||h>buf.byteLength-4)throw Error('Invalid archive header');const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,h))),start=4+h;asset=meta;modelStageV359='텍스처';gl.activeTexture(gl.TEXTURE0);await decodeTexturesV361(meta.images,(k,im)=>{gl.activeTexture(gl.TEXTURE0);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);let source=im,limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(im.width>limit||im.height>limit){let canvas=document.createElement("canvas"),r=Math.min(limit/im.width,limit/im.height);canvas.width=Math.max(1,Math.floor(im.width*r));canvas.height=Math.max(1,Math.floor(im.height*r));canvas.getContext("2d").drawImage(im,0,0,canvas.width,canvas.height);source=canvas;}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);perfV28.textureBytes+=Math.ceil(source.width*source.height*4*4/3);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let af=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.generateMipmap(gl.TEXTURE_2D);textures[k]=t;});modelStageV359='GPU 메시';meta.images=[];const modelEntriesV361=Object.entries(meta.models);let meshDoneV361=0,lastYieldV361=performance.now();for(const [name,m] of modelEntriesV361){gpu[name]=m.parts.map(([mat,v,idx,count])=>{let vao=gl.createVertexArray();gl.bindVertexArray(vao);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,brushCreatureV372(new Uint8Array(buf,start+v[0],v[1]),name,meta.mats[mat]),gl.STATIC_DRAW);perfV28.vertexBytes+=v[1];for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);let packedIndex=indexV28(buf,start+idx[0],idx[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,packedIndex.data,gl.STATIC_DRAW);perfV28.indexBytes+=packedIndex.data.byteLength;return {vao,mat,count,indexType:packedIndex.type};});meshDoneV361++;if(performance.now()-lastYieldV361>28){gl.bindVertexArray(null);loadingNoticeV361('3D 메시 준비 · '+meshDoneV361+' / '+modelEntriesV361.length);await new Promise(resolve=>setTimeout(resolve,0));lastYieldV361=performance.now();}}gl.bindVertexArray(null);modelStageV359='기본 장식물';initExtras();modelStageV359='Tripo 3단계 원본 모델';try{await initTripoStage3V412();}catch(e){console.error('Tripo model failed; procedural compatibility fallback',e);}modelStageV359='Tripo 4단계 원본 모델';try{await initTripoStage3V412(4);}catch(e){console.error('Tripo stage4 model failed; procedural compatibility fallback',e);}modelStageV359='Tripo 5단계 원본 모델';loadingNoticeV361('5단계 원본 GLB 및 6족 관절 준비…');await initTripoStage3V412(5);verifyStage5MeshV416();modelStageV359='CC0 외골격 텍스처';await initShellKitMapV387();modelStageV359='창고 모델';initStorageArtV34(meta,buf,start);modelStageV359='표본 및 선반';initSpecimenV34(meta,buf,start);initRackTracesV34();modelStageV359='추가 모델';loadingNoticeV361('추가 모델 및 연구시설 준비…');await initExternalModelsV34('external-models',extrasV361[0]);await initExternalModelsV34('lab-models',extrasV361[1]);modelNode.remove();$('notice').textContent='원본 모델 로딩 완료 · S5 GLB / 6족 IK · '+((performance.now()-loadTimingV361.start)/1000).toFixed(1)+'초';setRendererReady49(true);})().catch(e=>{$('notice').textContent='3D 모델 로딩 실패 ['+modelStageV359+']: '+e.message+' · 새로고침 후 재시도';document.documentElement.dataset.modelLoadError=e.message;console.error(e);});$('story').disabled=$('free').disabled=$('lab').disabled=true;$('notice').textContent='원본 3D 모델과 재질 로딩 중…';
// Baked geometry for the entire four-storey atrium. One mesh per material per level.
function initPlaza91(){
 const mats={};for(const [k,c,metal,rough,emit] of [
  ['floor',[.19,.24,.25,1],.62,.57],['steel',[.22,.30,.32,1],.82,.35],
  ['wall',[.20,.24,.25,1],.43,.72],['dark',[.043,.065,.073,1],.35,.82],
  ['trim',[.40,.31,.13,1],.66,.46],['lamp',[.50,.76,.79,1],.12,.29,[.47,.75,.79]],
  ['red',[.64,.12,.055,1],.12,.35,[.86,.13,.045]],['glass',[.19,.43,.42,.32],.04,.16,[.018,.055,.045]],
  ['sample',[.15,.26,.17,1],.05,.7,[.015,.048,.024]]
 ]){let m=addMat('arch35_plaza_'+k,c);Object.assign(asset.mats[m],{metal,rough,emit:emit||[0,0,0]});mats[k]=m}
 const H=PLAZA_HEIGHT91,W=PLAZA_WIDTH91,C=W/2;
 for(let f=0;f<4;f++){
  const groups={};
  function face(k,ps,ns,uv){const g=groups[k]||(groups[k]={v:[],i:[]}),a=g.v.length/8;for(let j=0;j<ps.length;j++){const q=ps[j],n=Array.isArray(ns[0])?ns[j]:ns;g.v.push(q[0]-C,q[1],q[2]-6.5,...n,...(uv?.[j]||[j%2,Math.floor(j/2)%2]))}for(let j=1;j<ps.length-1;j++)g.i.push(a,a+j,a+j+1)}
  function box(k,x,y,z,w,h,d){
   for(const [n,u,v] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,-1,0]]]){
    // Consistent outward winding and normals (the last two faces use the same basis as the engine).
    const U=u,V=v;
    const ps=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{let q=n.map((c,i)=>(c+a*U[i]+b*V[i])*.5);return [x+q[0]*w,y+q[1]*h,z+q[2]*d]});face(k,ps,n,[[0,0],[w,0],[w,d],[0,d]]);
   }
  }
  function cylinder(k,x,z,y0,y1,r0,r1,N=24){
   for(let j=0;j<N;j++){const a=j*TAU/N,b=(j+1)*TAU/N,pt=(t,y,r)=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r],na=[Math.cos(a),0,Math.sin(a)],nb=[Math.cos(b),0,Math.sin(b)];face(k,[pt(a,y0,r0),pt(a,y1,r1),pt(b,y1,r1),pt(b,y0,r0)],[na,na,nb,nb]);if(k!=='glass'){face(k,[[x,y1,z],pt(b,y1,r1),pt(a,y1,r1)],[0,1,0]);face(k,[[x,y0,z],pt(a,y0,r0),pt(b,y0,r0)],[0,-1,0])}}
  }
  const rail=(x,z,alongX,len,Y=0)=>{
   if(alongX){box('steel',x,Y+.95,z,len,.065,.075);box('steel',x,Y+.49,z,len,.038,.044);box('dark',x,Y+.10,z,len,.16,.08);box('trim',x,Y+.022,z,len,.026,.13)}
   else{box('steel',x,Y+.95,z,.075,.065,len);box('steel',x,Y+.49,z,.044,.038,len);box('dark',x,Y+.10,z,.08,.16,len);box('trim',x,Y+.022,z,.13,.026,len)}
   const n=Math.ceil(len/1.12);for(let j=0;j<=n;j++){let t=-len/2+j*len/n;box('steel',x+(alongX?t:0),Y+.48,z+(alongX?0:t),.055,.94,.055)}
  };
  // Floor decking is generated from exactly the same grid as collision.
  const slab=(x,y)=>{const c=plazaCell91(f,x,y);return c==='floor'||c==='equipment'||f===0&&c==='stair'};
  for(let y=1;y<12;y++)for(let x=0;x<W;){if(!slab(x,y)){x++;continue}let a=x;while(x<W&&slab(x,y)&&x-a<3)x++;let len=x-a;box('floor',a+len/2,-.125,y+.5,len-.018,.25,.982);box('dark',a+len/2,-.265,y+.5,len,.035,1)}
  // A railing on every main void edge and stairwell flank, matching the map's impassable cells.
  const railEdge=(x,y,dx,dy)=>{const c=plazaCell91(f,x+dx,y+dy),a=plazaCell91(f,x,y);return (a==='floor'||a==='equipment')&&(c==='void'||c==='stair'&&dy===0)};
  for(const dy of [-1,1])for(let y=1;y<12;y++)for(let x=1;x<W-1;){
   if(!railEdge(x,y,0,dy)){x++;continue}const a=x;while(x<W-1&&railEdge(x,y,0,dy))x++;rail((a+x)/2,y+.5+dy*.5,true,x-a)
  }
  for(const dx of [-1,1])for(let x=1;x<W-1;x++)for(let y=1;y<12;){
   if(!railEdge(x,y,dx,0)){y++;continue}const a=y;while(y<12&&railEdge(x,y,dx,0))y++;rail(x+.5+dx*.5,(a+y)/2,false,y-a)
  }
  // Recessed laboratory window panels, continuous floor-to-floor steel structure and exposed conduits.
  for(const side of [1,12]){
   const inward=side===1?1:-1,z=side-inward*.11;
   for(let x=1.5;x<W;x+=3){
    box('wall',x,H/2,z,2.99,H,.22);
    box('dark',x,1.69,z+inward*.145,2.63,1.65,.075);
    box('wall',x,.51,z+inward*.145,2.58,.73,.06);
    box('steel',x,2.65,z+inward*.22,2.7,.16,.19);
    for(let j=-1;j<=1;j++)box('steel',x+j*.86,1.69,z+inward*.205,.044,1.55,.06);
    box('lamp',x,2.69,z+inward*.35,1.50,.075,.12);
    if((Math.floor(x/3)+f)%3===0)box('red',x-.99,2.43,z+inward*.29,.20,.095,.10);
    for(let j of [-1,1])box('steel',x+j*1.46,H/2,z+inward*.19,.15,H,.25);
    box('dark',x,.16,z+inward*.18,2.85,.19,.13);
    box('steel',x,H-.20,z+inward*.27,2.96,.21,.28);
   }
  }
  // Four deck entrances each stay open over the entire three-metre corridor.
  for(const x of [.04,W-.04])for(const y of [3,10]){
   const lo=y===3?1:8,hi=y===3?5:12;
   box('wall',x,H/2,(lo+hi)/2,.18,H,hi-lo);
   box('steel',x,H-.16,(lo+hi)/2,.28,.28,hi-lo);
  }
  for(const x of [.14,W-.14]){for(const y of [5,8])box('steel',x,1.13,y,.34,2.26,.20);box('steel',x,(2.05+H)/2,6.5,.22,H-2.05,3);box('red',x,2.15,6.5,.17,.085,.55)}
  // Stair flights are stacked through the entire shaft, with railings along both sides.
  if(f<3)for(const s of PLAZA_STAIRS91){
   const N=18,start=s.dir===1?3.58:9.42,end=s.dir===1?9.42:3.58,len=Math.abs(end-start);
   for(let i=0;i<N;i++){let u=(i+.5)/N,y=start+(end-start)*u,z=H*(i+1)/N;box('floor',s.x,z-.095,y,2.12,.19,len/N+.014);box('trim',s.x,z+.012,y+s.dir*len/N*.42,2.13,.024,.043);
    for(const side of [-1,1]){box('steel',s.x+side*1.03,z+.44,y,.05,.88,.05);box('steel',s.x+side*1.03,z+.91,y,.075,.07,len/N+.035)}
   }
  }
  // Floor beams, warning strips and structural support under the balconies/bridges.
  for(const y of [3.82,9.18]){
   for(let x=1.5;x<W;x+=3){box('steel',x,-.31,y,2.94,.28,.19);box('lamp',x,-.46,y,1.25,.055,.12)}
  }
  if(f>0){const b=PLAZA_BRIDGES91[f];for(const x of [b+.10,b+1.90])box('steel',x,-.25,6.5,.15,.22,5);for(let y=4.5;y<9;y+=1)box('steel',b+1,-.29,y,1.85,.12,.09)}
  if(f===0){
   // Main central specimen vessel, a physical obstacle, not a picture.
   cylinder('steel',C+1.5,6.5,0,.32,1.29,1.20,32);cylinder('dark',C+1.5,6.5,.32,.64,1.21,1.05,32);
   cylinder('glass',C+1.5,6.5,.60,2.63,.96,.96,32);
   cylinder('steel',C+1.5,6.5,2.57,2.91,1.06,1.23,32);cylinder('dark',C+1.5,6.5,2.91,3.0,1.23,1.04,32);
   cylinder('sample',C+1.5,6.5,.65,1.18,.42,.34,16);cylinder('sample',C+1.5,6.5,1.18,1.88,.34,.46,16);cylinder('sample',C+1.5,6.5,1.88,2.2,.46,.18,16);
   for(let i=0;i<8;i++){let a=i*TAU/8,x=C+1.5+Math.cos(a)*1.035,y=6.5+Math.sin(a)*1.035;box('steel',x,1.58,y,.09,1.99,.09);box(i%2?'lamp':'red',x,2.68,y,.16,.10,.16)}
  }
  // Clutter is baked into the same material groups, not hundreds of separate draw calls.
  for(const [a,b,w,d,kind] of PLAZA_COVER92[f]){
   if(kind==='vessel')continue;
   const x=a+w/2,z=b+d/2,ww=w-.10,dd=d-.10;
   if(kind==='crate'){
    const h=(a+b+f)%2?1.18:.82;box('dark',x,h/2,z,ww,h,dd);box('steel',x,h-.035,z,ww+.025,.075,dd+.02);
    for(let j=0;j<w;j++){let q=a+j+.5;box('wall',q,h*.50,z, .82,h*.78,dd+.025);for(const side of [-1,1])box('trim',q+side*.35,h*.52,z,.065,h*.84,dd+.035)}
    for(const side of [-1,1])box('steel',x,h*.21,z+side*(dd/2+.012),ww,.075,.04);
   }else if(kind==='rack'){
    box('dark',x,.96,z,ww,1.92,dd*.86);box('steel',x,1.93,z,ww+.025,.085,dd);
    for(let j=0;j<w;j++){const q=a+j+.5;for(let n=0;n<5;n++){const y=.32+n*.28;box('wall',q,y,z,.80,.21,dd*.9);box('steel',q,y-.12,z,.86,.04,dd);box(n===2?'red':'lamp',q+.29,y,z+dd*.46,.075,.035,.032)}}
    for(const j of [-1,1])box('steel',x+j*(ww/2-.03),.96,z,.065,1.92,dd);
   }else{
    const h=kind==='console'?1.12:.88;
    box('steel',x,.40,z,ww,.78,dd*.86);box('dark',x,h,z,ww+.025,.10,dd);
    for(let j=0;j<w;j++){const q=a+j+.5;
     if(kind==='console'){box('steel',q,h+.24,z,.65,.43,.24);box('lamp',q,h+.25,z+dd*.19,.51,.29,.045);box('red',q+.29,h+.07,z+dd*.33,.065,.04,.08)}
     else{box('dark',q,h+.09,z,.45,.09,.42);for(let k=0;k<3;k++){box(k===1?'sample':'steel',q-.18+k*.18,h+.21,z-.16,.09,.22,.09);box('trim',q-.18+k*.18,h+.335,z-.16,.10,.04,.10)}}
    }
   }
  }
  if(f===3){ // overhead roof kept above level 4 and absent on all lower decks
   for(let x=1.5;x<W;x+=3){box('dark',x,H+.06,6.5,2.96,.17,11);box('steel',x,H-.18,6.5,.18,.25,11);for(const y of [3,6.5,10])box('lamp',x,H-.19,y,1.84,.10,.22)}
   for(const y of [2.1,10.9])box('steel',C,H-.31,y,W-.1,.23,.18);
  }
  gpu['arch35Plaza91_'+f]=Object.entries(groups).flatMap(([k,g])=>makeMesh(g.v,g.i,mats[k]));
 }
}
function addPlazaScene91(r,add){
 if(!r.plaza91)return;
 for(let level=0;level<4;level++){
  const y=(level-r.plaza91.f)*PLAZA_HEIGHT91,extra={plaza91:true,cosmeticV34:true};
  add('arch35Plaza91_'+level,r.plaza91.x0+PLAZA_WIDTH91/2,0,0,1,1,1,y,{...extra,plazaPick92:level===r.plaza91.f});
  // Searchable supply cabinets: only the player's floor carries dynamic drawer animations.
  if(level===r.plaza91.f){for(const s of r.spots)if(s.plaza92){
   if(s.kind==='drawer')drawStorageV32(null,s,s.rot,(...args)=>{args[8]={...args[8],plaza91:true};add(...args)});
   else if(s.kind==='scanner92'){const z=s.y-6.5+.26,ref={plaza91:true,pickSpot:s};add('doorpanelface29',s.x,z,0,.51,.28,.07,1.37,ref);add('doorpanellamp29',s.x,z+.045,0,.30,.11,.025,1.37,ref);}
  }}
  else for(const [x,z] of PLAZA_CACHES92[level])add('shaftbox',r.plaza91.x0+x+.5,z+.5-6.5,0,.93,.58,.60,y+.29,extra);
  const sign=makeSign('L'+(level+1),'RESEARCH ATRIUM',r.n);
  for(const z of [-5.24,5.24])add(sign,r.plaza91.x0+PLAZA_WIDTH91/2,z,z<0?0:Math.PI,2.9,.34,1,y+2.47,extra);
 }
}

function buildComplexShell(r,add){
 const n=r.size,g=r.grid,walk=(x,y)=>x>=0&&x<n&&y>=0&&y<13&&g[y][x]!==1,high=x=>r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1],height=x=>high(x)?3.35:1.94;
 const room=(x,y)=>r.rooms.find(a=>x>=a.x0&&x<a.x1&&y>=a.y0&&y<=a.y1);
 const wall=(x,z,rot,h)=>{add('buildingwall',x,z,rot,1.015,h,.085,h/2);add('shaftbox',x,z,rot,1.02,.10,.11,.075);add('shaftbox',x,z,rot,1.02,.09,.11,h-.06);};
 for(let y=0;y<13;y++)for(let x=0;x<n;){if(!walk(x,y)||plazaInside91(r,x)){x++;continue;}let st=x,H=height(x);while(x<n&&walk(x,y)&&!plazaInside91(r,x)&&height(x)===H&&x-st<2)x++;let len=x-st;add('buildingfloor',st+len/2,y-6,0,len+.015,.10,1.015,-.052);add('buildingceil',st+len/2,y-6,0,len+.015,.09,1.015,H+.05);}
 for(let y=0;y<13;y++)for(let x=0;x<n;x++){if(!walk(x,y)||plazaInside91(r,x))continue;let a=room(x,y),H=height(x);for(let [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){let xx=x+dx,yy=y+dy,b=room(xx,yy),xxc=x+.5+dx*.5,zz=y-6+dy*.5,rot=dx?Math.PI/2:0;if(!walk(xx,yy))wall(xxc,zz,rot,H);else if(H>height(xx)){let low=height(xx);add('buildingwall',xxc,zz,rot,1.02,H-low,.09,(H+low)/2);}}
 if(high(x)){if(x%4===1&&(y===1||y===6||y===11)){add('shaftlight',x+.5,y-6,0,1.5,.04,.13,H-.065);add('shaftbox',x+.5,y-6,0,1.6,.09,.22,H+.005);}if(x%6===0&&y===6)add('shaftbox',x+.5,0,0,.15,.19,11,H-.16);}
 else if(x%3===1&&(y===0||y===6||y===12||(!a&&y%3===0))){add('shaftlight',x+.5,y-6,0,.72,.035,.095,1.91);add('shaftbox',x+.5,y-6,0,.85,.055,.16,1.95);}
 if(y===6&&x%2===0&&g[y][x]===0){add('shaftyellow',x+.5,-.38,0,.70,.012,.025,.011);add('shaftyellow',x+.5,.38,0,.70,.012,.025,.011);}}
}
function buildDeckProps(r,add){for(let o of r.decor||[]){let B=asset.models[o.kind];if(!B)continue;let w=B.max[0]-B.min[0],d=B.max[2]-B.min[2],sc=Math.min(.5,.82/Math.max(w,.01),.82/Math.max(d,.01));add(o.kind,o.x,o.y-6.5,o.rot,sc,Math.min(.5,sc*1.2),sc);}
 for(let q of r.racks||[])add('rackV'+q.variant,q.x,q.y-6.5,0,q.len,1,1,0,{rackRefV34:q});
 if(r.warehouse){for(let [j,x] of [41.8,71.2].entries()){let k=makeSign('D-ENTRY'+(j+1),'HIGH BAY / LOGISTICS','D');add(k,x,-1.05,Math.PI/2,1.35,.21,1,2.22);add(k,x,1.05,-Math.PI/2,1.35,.21,1,2.22);}for(let [i,originalX] of [38,48,58,68,75,86,110,134,158,182].entries()){const x=plazaShift91(r,originalX);let k=makeSign('D-W'+(i+1),'HIGH BAY / AISLE '+(i+1),'D');add(k,x,0,Math.PI/2,2.05,.36,1,2.98);add('shaftbox',x,0,0,.06,.25,.06,3.23);}}
}
let sceneBinsV34=[],sceneEpochV34=0;
function indexSceneV34(){sceneEpochV34++;sceneBinsV34=scene.map((objects,f)=>{const bins=new Map(),n=rings[f].size;for(const o of objects){const k=Math.floor(wrap(o.x,n)/6);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}return bins;});}
function nearbySceneV34(f,x,radius){const ring=rings[f],bins=sceneBinsV34[f];if(!bins)return scene[f].filter(o=>Math.abs(delta(o.x,x,ring.size))<radius);const result=[],n=Math.ceil(ring.size/6),seen=new Set(),start=Math.floor((x-radius)/6),end=Math.floor((x+radius)/6);for(let j=start;j<=end;j++){let k=(j%n+n)%n;if(seen.has(k))continue;seen.add(k);for(const o of bins.get(k)||[])if(Math.abs(delta(o.x,x,ring.size))<(o.layerV357?Math.min(radius,quality===2?4:perfV28.level>=2?6:9):o.archDetailV35?Math.min(radius,quality===2?6:perfV28.level>=2?9:14):radius))result.push(o);}return result;}
function buildScene(){scene=rings.map((r,f)=>{let out=[];const add=(k,x,z,rot=0,sx=.5,sy=.5,sz=.5,y=0,extra={})=>{if(gpu[k]&&(!plazaInside91(r,x)||extra.plaza91))out.push({k,x,z,rot,sc:[sx,sy,sz],y,...extra});};if(r.complex){buildComplexShell(r,add);buildDeckProps(r,add);}else for(let x=0;x<r.size;x+=3){if(plazaInside91(r,x+1.5))continue;for(let side of [-1,1]){add('floorstripe',x,side*.44,0,3,.013,.026,.017);add('floorstripe',x+.25,side*1.25,0,.55,.011,.032,.018);}add('corr_core',x,0,0,.5,.5,1.5/2.35);for(let s of [-1,1]){let room=r.rooms.find(a=>(a.y0===1?-1:1)===s&&x+1.5>=a.x0&&x+1.5<a.x1),door=room&&room.doorX===x+1;let type=door?'wall_door':room?'wall_panel':'wall_window';add(type,s<0?x:x+3,0,s<0?0:Math.PI,.5,.5,1.5/2.35);}}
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
 if(!r.complex)for(let y=0;y<13;y++)for(let x=0;x<r.size;){if(r.grid[y][x]===1||plazaInside91(r,x)){x++;continue;}let start=x;while(x<r.size&&r.grid[y][x]!==1&&!plazaInside91(r,x)&&x-start<2)x++;add('buildingfloor',(start+x)/2,y-6,0,x-start+.025,.12,1.025,-.075);}
 for(let x of r.lifts){add('liftpod',x,0,0,.62,.60,.62,0,{liftPod:true,liftX:x});}
 // Functional overhead cable trays and coolant lines; cosmetic only, never change collision.
 for(let x=1.5;x<r.size-1;x+=3){if(plazaInside91(r,x)||r.grid[6]?.[Math.floor(x)]===1||r.lifts.some(l=>Math.abs(delta(l,x,r.size))<2.4))continue;const H=r.complex&&r.warehouse&&x>=r.warehouse[0]&&x<r.warehouse[1]?3.35:1.94;for(const side of [-1,1]){add('shaftbox',x,side*1.10,0,2.96,.065,.105,H-.12,{cosmeticV34:true});add('shaftbox',x,side*1.26,0,2.96,.045,.052,H-.19,{cosmeticV34:true});if(Math.floor(x/3)%3===0){add('shaftbox',x,side*1.17,0,.09,.17,.25,H-.13,{cosmeticV34:true});}}if(Math.floor(x/3)%4===0){add('shaftbox',x,0,0,.18,.12,1.95,H-.12,{cosmeticV34:true});}}architectureSceneV35(r,add);abandonedSceneV365(r,add,f);addPlazaScene91(r,add);out.forEach((o,i)=>o.recordIndexV34=i);indexRackDetailsV34(out,f);return out;});indexSceneV34();}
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
  let z=(u<stance?half*(1-2*u/stance):half*(-1+2*smooth(swingU)-2*(1-stance)/stance*swingU*(1-swingU)*(1-2*swingU)))-.24*quad;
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
let lastWound82=-1;
function drawPart(o,part,instancesV359=0){o=propTransformV34(o);const wound82=o.wound82||0;if(wound82!==lastWound82){f1('survivorWound82',wound82);lastWound82=wound82}if(o.crateV34){let b=o.crateV34,q=cratePoseV34(b),sign=Math.cos(b.rot);o={...o,x:q.x-sign*b.cx*b.sc,z:q.y-6.5-sign*b.cz*b.sc,y:q.bottom-b.cy*b.sc};}let m=asset.mats[part.mat];i1('beastModeV375',m.tripoStage5V415?4:m.tripoStage4V413?3:m.tripoV412?2:/^(beast375_|infected[3-5](L[1-3])?$)/.test(o.k)?1:0);i1('tripoMaterialV412',m.tripoV412?1:0);if(m.tripoV412){gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,textures[m.mrV412]);}gl.uniform2fv(U.gazeV382,o.gazeV382||[0,0]);f1('predatorPoseV37',o.predatorV37||0);i1('bioVertexV37',m.name==='bio_skin'?1:m.name==='bio_fiber'?3:0);gl.uniform4fv(U.creatureMotion,o.motion||[0,0,0,0]);gl.uniform4fv(U.bodyPose,o.pose||zero47);
 if(o.motion?.[0]>0||lastFade47!==(o.fade47||0)){lastFade47=o.fade47||0;gl.uniform1f(U.fade47,lastFade47);}
 if(lastTissue50!==(o.tissue50||null)){lastTissue50=o.tissue50||null;gl.uniform4fv(U.tissue50,lastTissue50||zero47)}
 if(o.motion?.[0]>0||o.motion?.[0]===-55){
  if(o.motion[0]===4||o.tail55)gl.uniform4fv(U['joints55[0]'],o.tail55||empty55);
  gl.uniform4fv(U.limits54,o.limits54||zero47);
  gl.uniform4fv(U.dynamics54,o.dynamics54||zero47);
  gl.uniform4fv(U.life47,o.life47||zero47);gl.uniform4fv(U.react47,o.react47||zero47);
  const ft=o.feet47||zero47;
  gl.uniform4f(U.feet47,ft[0],ft[1],ft[2],ft[3]);gl.uniform2f(U.hind47,ft[4]||0,ft[5]||0);
 }let rigEnabled=!!(o.motion?.[0]>0&&/^infected[1-2](L[1-3])?$/.test(o.k)&&!scare);i1("rigActiveV26",rigEnabled?1:0);if(rigEnabled){let st=o.motion[0]-1,cycle=mode==="lab"?.66+st*.045:.82+st*.07;if(!o.rigV26)o.rigV26=rigV26(o.motion,o.pose||[0,0,0,0],o.sc,cycle,o.predatorV37||0,o.gazeV382||[0,0]).matrices;if(lastRigV28!==o.rigV26){gl.uniformMatrix4fv(U["rigBonesV26[0]"],false,o.rigV26);lastRigV28=o.rigV26;}}if(o.motion?.[0]>0&&asset.mouthSockets){let j=asset.mouthSockets[Math.max(0,Math.min(4,Math.round(o.motion[0])-1))];v3('jawUpper',j[0]);v3('jawLower',j[1]);}let x=o.x,z=o.z,rot=o.rot;if(o.k==='secondaryMouthV21'){let dx=delta(p.x,x,rings[p.f].size),dz=p.y-6.5-z,co=Math.cos(rot),si=Math.sin(rot);v3('mouthTarget',[co*dx-si*dz,crouchY-o.y,si*dx+co*dz]);}if(o.doorRoom){let q=o.doorRoom;if(q.broken||q.breach97>0||q.breachView97>0){const v=doorPose97(q,rot);x+=v.x;z+=v.z;o={...o,y:o.y+v.y,rxV34:v.pitch,pivotV34:[0,asset.models[o.k]?.min?.[1]??0,0]}}else{let u=ease(q.anim??(q.open?1:0));x-=1.04*Math.cos(rot)*u;z+=1.04*Math.sin(rot)*u;}}if(o.drawerSpot){let arr=o.drawerSpot.anims||[o.drawerSpot.anim||0,0,0];let id=(o.drawerSlot??0);let u=ease(arr[id]||0)*drawerTravelV34(id);x+=Math.sin(rot)*u;z+=Math.cos(rot)*u;}if(o.swingSpotV33){let sp=o.swingSpotV33,[hx,hz]=o.hingeV33,px=sp.x+hx*Math.cos(rot)+hz*Math.sin(rot),pz=sp.y-6.5-hx*Math.sin(rot)+hz*Math.cos(rot);[x,z,rot]=swingPoseV33(x,z,rot,px,pz,ease(sp.anims?.[o.swingSlotV33]||0));}v3('origin',[x,o.y,z]);v3('scale',o.sc);const rx=o.rxV34||0;if(rx!==lastPropPitchV34){f1('rxV34',rx);lastPropPitchV34=rx;}if(rx)v3('pivotV34',o.pivotV34);f1('ry',rot-(o.cabSpot?cabOpening(o.cabSpot)*1.65:0));i1('meshMode',o.flat||0);i1('exterior',o.exterior?1:0);if(m.surfaceV358===undefined){m.surfaceV358=/^rack_(carton|pallet)/.test(m.name)?2:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/^(buildingwall|buildingceil|shaft_steel|rack_upright|rack_rail|k_(wall|trim|frame|pipe|ceil|gunmetal)|drawer|arch35_(paint|edge|steel|blue|copper))/.test(m.name)?1:0;m.finishV358=m.unlit||m.col[3]<.95||/^bio_|crew|rack_carton|rack_pallet|sign_|arch35_(paper|ink|led|amber|rubber|dark|yellow)/.test(m.name)?0:/^(buildingfloor|k_deck|k_grate)$/.test(m.name)?3:/handle|hinge|doorpanel|pipe|chrome|arch35_(steel|copper)/i.test(m.name)?2:/wall|ceil|panel|drawer|frame|trim|steel|gunmetal|arch35_(paint|edge|blue)/i.test(m.name)?1:0;}i1('surfaceKind',m.surfaceV358);i1('finishKindV354',m.finishV358);const identityMatV401=creatureMaterialV401(o.k,m);gl.uniform4fv(U.base,o.panelLamp?(o.panelRoom.broken?[.56,.35,.065,1]:o.panelRoom.open?[.08,.76,.35,1]:[.80,.12,.055,1]):identityMatV401?.col||m.col);let glowV33=o.eggOnV33&&PROP_EGGS_V33[o.k]?.[3]===2&&/screen|glow|led|light|emit/i.test(m.name);v3('emit',o.alertLight?[1.6*o.alertLight,.012,.006]:glowV33?[.06,.42,.26]:m.emit);f1('power',o.alertLight?2.4:glowV33?1.8:m.strength);if(m.pbrRoughV364===undefined){let r=m.rough,mt=m.metal;if(/^(buildingfloor|k_deck|k_grate)$/.test(m.name)){r=Math.max(.24,Math.min(.34,r*.82));mt=Math.max(.82,mt);}else if(/^(buildingwall|buildingceil|k_wall|k_ceil|arch35_(paint|blue))$/.test(m.name)){r=Math.max(.30,Math.min(.48,r*.90));mt=Math.max(.40,mt);}else if(/^(k_(trim|frame|pipe|chrome|gunmetal)|arch35_(edge|steel|copper|clamp)|shaft_steel|drawerhandle)$/.test(m.name)){r=Math.max(.19,Math.min(.30,r*.80));mt=Math.max(.78,mt);}m.pbrRoughV364=r;m.pbrMetalV364=mt;}f1('rough',identityMatV401?.rough??m.pbrRoughV364);f1('metal',m.pbrMetalV364);i1('puddleSurfaceV365',m.name==='arch35_coolant_puddle'?1:0);i1('ceilingFixtureV363',/^(shaft_light|arch35_led|k_glow)$/.test(m.name)&&(/^(shaftlight|arch35ceiling|corr_core|room_)/.test(o.k))?1:0);i1('unlit',m.unlit?1:0);i1('isGlow',m.name==='k_glow'?1:0);i1('infected',o.infected?1:0);i1('bioKind',m.name.startsWith('bio_')?({bio_skin:1,bio_shell:2,bio_fiber:3,bio_bone:4,bio_cloth:5,bio_eye:6,bio_dark:7,bio_edge38:8,bio_ankle38:9,bio_claw38:10}[m.name]||0):0);for(let [k,index,unit] of [['hasBase',m.tex,0],['hasNorm',m.normal,1],['hasEmit',m.etex,2]]){i1(k,index>=0?1:0);if(index>=0){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,textures[index]);}}gl.bindVertexArray(part.vao);if(instancesV359>0)gl.drawElementsInstanced(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0,instancesV359);else if((o.motion?.[0]>0||o.motion?.[0]===-55)&&part.count>61440){
 // Bound animated submissions on integrated GPUs. Offsets are bytes, counts are indices.
 const type=part.indexType||gl.UNSIGNED_INT,bytes=type===gl.UNSIGNED_SHORT?2:4;
 for(let i=0;i<part.count;i+=61440){
  gl.drawElements(gl.TRIANGLES,Math.min(61440,part.count-i),type,i*bytes);
  if(i)perfV28.draws++;
 }
}else gl.drawElements(gl.TRIANGLES,part.count,part.indexType||gl.UNSIGNED_INT,0);perfV28.draws++;perfV28.triangles+=part.count/3*Math.max(1,instancesV359);}

const english={lobby:'Crew Quarters',medbay:'Medical Bay / SAFE',control:'Control Room / SAFE',cafeteria:'Mess Hall',office:'Crew Office',locker:'Crew Lockers',storage:'Storage',lab:'Research Lab',surgery:'Surgery',server:'Server Room',cold:'Cold Storage',hall:'Vaccine Vault',decon:'Decontamination',containment:'Containment',power:'Power Plant',workshop:'Workshop',cooling:'Coolant Systems',shelter:'Safe Room',cargo:'Cargo Hold',logistics:'Logistics',comms:'Communications',dock:'Docking Bay',observe:'Observation Deck',specimen:'Specimen Storage'};
const signCache={};
function makeMesh(verts,inds,mat){
 const vertices=verts instanceof Float32Array?verts:new Float32Array(verts);
 // Preserve every index; use the smallest exact integer representation supported by WebGL2.
 let indices=inds;
 if(!(indices instanceof Uint16Array)){
  let fits=true;for(let i=0;i<indices.length;i++){if(!Number.isInteger(indices[i])||indices[i]<0||indices[i]>65535){fits=false;break;}}
  indices=fits?Uint16Array.from(indices):(indices instanceof Uint32Array?indices:new Uint32Array(indices));
 }
 const indexType=indices instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,j===0?0:j===1?12:24);}
 let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);gl.bindVertexArray(null);
 return [{vao,mat,count:indices.length,indexType}];
}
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
// V40.1 identity lock: human host -> pathological quadruped, not ornamental dragon.
const HOST_IDENTITY_V401=Object.freeze([
 {label:'HOST REMNANT',skin:[.35,.33,.29],shell:[.19,.18,.16],fiber:[.24,.12,.10],bone:[.54,.50,.40],cloth:[.11,.13,.13],rough:[.67,.64,.49,.58,.91]},
 {label:'OSTEAL SHIFT',skin:[.28,.27,.235],shell:[.12,.115,.10],fiber:[.20,.093,.078],bone:[.49,.44,.35],cloth:[.085,.10,.10],rough:[.65,.59,.45,.56,.89]},
 {label:'QUADRUPED HOST',skin:[.23,.24,.205],shell:[.083,.092,.083],fiber:[.17,.077,.063],bone:[.45,.41,.33],cloth:[.070,.087,.085],rough:[.61,.57,.43,.54,.90]},
 {label:'CARAPACE GROWTH',skin:[.17,.185,.16],shell:[.055,.068,.059],fiber:[.135,.060,.049],bone:[.41,.38,.30],cloth:[.058,.074,.073],rough:[.63,.54,.39,.52,.91]},
 {label:'APEX PARASITE',skin:[.12,.142,.125],shell:[.034,.045,.041],fiber:[.115,.047,.039],bone:[.39,.35,.27],cloth:[.043,.059,.058],rough:[.66,.51,.36,.50,.93]}
]);
const HOST_REGION_V401={bio_skin:0,bio_shell:1,bio_fiber:2,bio_bone:3,bio_cloth:4};
const HOST_PALETTE_V401=HOST_IDENTITY_V401.map(p=>[p.skin,p.shell,p.fiber,p.bone,p.cloth].map((col,i)=>({col:[...col,1],rough:p.rough[i]})));
function creatureMaterialV401(model,mat){
 const match=/^(?:infected|beast375_)([1-5])(?:L[1-3])?$/.exec(model),region=HOST_REGION_V401[mat.name];
 return match&&region!==undefined?HOST_PALETTE_V401[Number(match[1])-1][region]:null;
}
// V40.3 silhouette pass: shared continuous field, not scaled disconnected kit pieces.
// Preserve the YZ rest pivots and ground contacts from V40.2. Morph all materials and LODs alike.
const HOST_FORM_V403=Object.freeze([
 {shoulder:.075,waist:-.085,hip:.025,head:.035,muzzle:.065,crest:.018,limb:-.025},
 {shoulder:.17,waist:-.025,hip:.085,head:.085,muzzle:.115,crest:.038,limb:.035},
 {shoulder:.12,waist:-.12,hip:.055,head:.15,muzzle:.21,crest:.025,limb:.02}
]);
function shapeFieldV403(x,y,z,q,p){
 const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 const bell=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
 const trunk=sm(.34,.63,y),upper=sm(q.fore+.015,q.fore+.20,y);
 const shoulder=bell(z,q.frontZ-.045,.235),waist=bell(z,-.12,.25),hip=bell(z,q.rearZ,.21);
 const head=sm(q.headZ-.27,q.headZ-.02,z)*sm(.38,.56,y);
 const limb=(1-trunk)*sm(.12,.28,y)*(1-sm(.43,.63,y));
 const sx=1+trunk*(1-head)*(p.shoulder*shoulder+p.waist*waist+p.hip*hip)+p.head*head+p.limb*limb;
 const lift=p.crest*upper*shoulder*(1-head);
 const reach=p.muzzle*Math.max(0,z-(q.headZ-.09))*head;
 return [x*sx,y+lift,z+reach];
}
function applySilhouetteV403(parts,q,stage){
 const profile=HOST_FORM_V403[stage-3],bounds=()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],shoulder:0,waist:0,head:0,foot:Infinity}),before=bounds(),after=bounds();
 const measure=(b,x,y,z,g)=>{
  const p=[x,y,z];for(let k=0;k<3;k++){b.min[k]=Math.min(b.min[k],p[k]);b.max[k]=Math.max(b.max[k],p[k]);}
  if(g===0&&y>.56&&Math.abs(z-q.frontZ)<.18)b.shoulder=Math.max(b.shoulder,Math.abs(x));
  if(g===0&&y>.56&&Math.abs(z+.12)<.13)b.waist=Math.max(b.waist,Math.abs(x));
  if(g===9||g===11)b.head=Math.max(b.head,z);
  if(g>=5&&g<=8)b.foot=Math.min(b.foot,y);
 };
 let maxShift=0;
 for(const part of parts.values())for(let i=0;i<part.v.length;i+=8){
  const v=part.v,x=v[i],y=v[i+1],z=v[i+2],n=v.slice(i+3,i+6),g=v[i+6],e=.0001;
  measure(before,x,y,z,g);const p=shapeFieldV403(x,y,z,q,profile);
  // Inverse-transpose normal via Jacobian cofactors, including cross-axis derivatives.
  const dx=shapeFieldV403(x+e,y,z,q,profile).map((a,k)=>(a-p[k])/e),dy=shapeFieldV403(x,y+e,z,q,profile).map((a,k)=>(a-p[k])/e),dz=shapeFieldV403(x,y,z+e,q,profile).map((a,k)=>(a-p[k])/e);
  const a=cross(dy,dz),b=cross(dz,dx),c=cross(dx,dy);
  const nn=norm(a.map((a,k)=>a*n[0]+b[k]*n[1]+c[k]*n[2]));
  if(dot(dx,cross(dy,dz))<=.2||!p.every(Number.isFinite)||Math.hypot(...nn)<.98)throw Error('Silhouette field fold');
  for(let k=0;k<3;k++){v[i+k]=p[k];v[i+3+k]=nn[k];}
  maxShift=Math.max(maxShift,Math.hypot(p[0]-x,p[1]-y,p[2]-z));measure(after,...p,g);
 }
 return {before,after,maxShift};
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
// V38.8: geometry cut from actual external CC0 GLB and scan; neither is a generated primitive.
// Earth Dragon (OpenGameArt), source mirror oosawak/cc0-monsters, blob f963b503bd89e164a0f4124ad3c978d123fca853
// T. rex skull (Emily Hauf, Digital Atlas of Ancient Life / PRI, CC0), source mirror HybridMAS/differential-geometry-on-triangle-meshes, blob 4061aa6f984c2f8e1d92670463893c267f32571a
const HOST_KIT_V388={"dragonTrunk":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":3322,"sourceBounds":[[-1.6148475408554077,3.2546374797821045,-4.562139511108398],[1.7069188356399536,10.495748519897461,6.5955657958984375]],"lods":[{"p":[7616,2179,9402,6668,3244,9971,6587,3250,9900,7546,2234,9352,7782,4473,8901,7394,4091,9752,7796,3837,9641,8607,782,7029,8625,911,7543,8289,1041,7533,8314,926,7037,8349,3617,8785,8091,3265,9604,8457,2419,9325,8281,3830,7983,9082,2021,5940,8953,1389,5658,8581,1481,5196,8502,2132,5260,6607,3275,6596,8232,3176,6631,8999,3039,6343,6949,3233,6211,9575,2038,7297,9455,1482,7265,9449,1401,6991,9232,1212,6875,9076,1993,6405,9422,2773,6559,8609,2774,6874,8128,2485,4275,7986,1868,4136,7974,2662,3861,7969,2757,3052,7933,1997,3126,6646,3722,1912,8282,3576,2048,8859,3436,1589,7436,1339,2569,6955,1563,3073,6900,1724,2998,6660,1766,3631,6667,1881,3637,6876,1471,4261,7081,1194,4899,7724,985,5717,8489,716,6525,6410,3901,9883,6250,4568,9830,5199,3981,3610,5244,4000,4130,7075,3588,5905,5808,3507,5840,5000,3285,6185,5236,3660,4789,6928,3570,5267,8108,3642,5388,8101,3157,5198,6530,3291,5171,8173,3690,5760,8598,3335,6071,8588,3028,5781,6309,4285,2963,5802,4159,2981,6386,4128,3632,6340,4231,2552,7520,4148,2554,7468,4099,2978,7465,4078,3590,6904,3550,1296,5788,3747,872,5000,3532,1158,6814,3592,350,8640,3482,228,5229,3477,5248,5000,3297,5221,8001,3811,4309,7740,3476,4306,8386,4069,5627,9183,4773,5366,8672,4693,5620,8164,4039,5691,7667,3955,5771,7494,3728,5872,8081,4082,5467,7620,3997,5477,9146,5191,5352,9538,5396,5457,8650,4290,5426,8681,4819,5357,9254,5717,5382,9657,5963,5346,9130,5338,5620,8791,5086,5297,9044,4878,5580,8887,5118,5759,9463,5179,5565,9848,6412,5193,9300,5835,5562,9964,6746,5044,7347,3602,5464,8227,5206,4254,8781,5853,4109,8163,5883,4081,7636,5231,4226,7023,4578,4227,6756,4396,4335,6810,4292,4758,8270,4550,4087,8289,4257,4271,8250,4674,3868,7586,4609,3872,6895,4626,3856,7504,4270,4598,8850,6933,3715,9586,6923,3734,8818,5315,3998,9398,6062,3745,9401,5937,3949,8229,5474,3686,8783,6205,3529,9395,6187,3541,8814,5458,3699,8171,6223,3517,7644,5489,3674,8949,7617,3703,9312,8142,3722,9529,7570,3791,8124,6364,4225,8087,6958,4165,8113,6943,3697,8847,6460,4300,8081,6733,4573,9526,6471,3861,9653,6880,3976,9593,6427,4103,9307,8647,3653,9041,9137,3573,8713,8662,3967,8363,7603,4152,8645,8157,3723,8370,7619,3687,8947,7517,4160,9025,8371,3955,9533,7435,4012,9158,9795,3072,9467,9096,3527,8791,8624,3614,9001,9616,3368,8382,4080,4611,6336,4028,4826,6339,4203,4325,8101,4260,3800,6962,4643,2599,7041,5239,2511,6795,4565,2810,6462,4504,2658,6459,4504,2911,6884,4369,2620,6868,4341,2942,7398,5306,2468,7410,5850,2371,7358,6195,2292,7125,5855,2407,7386,6370,2159,7366,6668,2041,6541,3933,747,6309,3791,858,6873,3966,642,6940,4282,514,6865,3781,811,9101,948,6460,9179,948,7004,8044,2194,9433,9189,1335,8852,7086,3997,9932,7474,3518,9892,7991,825,5680,7497,1034,4845,7876,1059,4827,8539,961,5655,7582,1491,4237,7040,1654,3625,7427,1658,3626,7588,1554,2996,5689,3899,9834,5000,3906,9838,5000,3289,9901,5794,3269,9901,5000,2525,9842,5000,1762,9784,5935,1678,9671,6869,1595,9559,7687,1406,9181,8488,1169,8705,7550,874,7988,6784,542,8102,5892,297,8312,5000,274,8681,5000,26,7841,5000,0,7161,6670,406,6851,5919,661,8656,5935,1571,4268,5000,1585,4264,5000,1889,3639,5833,1885,3638,6353,831,5874,5000,641,6025,5000,1281,4888,6037,1256,4897,5950,1744,3020,5000,1763,3043,6156,1291,2416,5000,1124,2258,5000,528,1672,6324,886,2018,6864,966,8657,7613,1192,8669,6880,1351,9201,5940,1352,9336,5000,1352,9471,5000,943,9158,5945,1025,9000,7723,3841,8879,7641,3299,9823,7883,3749,8838,7904,1348,4750,8123,1318,5061,8602,1199,5656,8081,2152,5134,8846,3055,6144,7616,3048,6995,8216,2941,6795,8045,2021,4833,8048,2270,4777,7538,1869,3614,7545,2724,3714,7528,3636,3594,8036,3068,4927,7975,2634,2531,7829,1571,2799,8034,1513,2661,7956,3610,2426,7464,2786,3433,7614,1798,3148,7711,2735,2712,7672,3734,2631,7682,2754,3006,7571,3680,3135,9193,1838,8848,9252,1232,6160,8432,2891,5340,8689,2772,5389,8970,2821,6019,9032,2727,5822,8604,2874,6735,7974,3305,3812,8049,3176,4300,8334,2938,4783,8188,1739,2650,8447,1764,2567,8535,2543,2401,8603,3351,1910,8455,3329,2323,8678,3239,1955,7937,2102,3339,7950,3479,3012,6390,3514,5803,5786,3953,4310,5809,3771,4828,5687,3401,5369,6403,3516,5487,5216,4090,3127,5175,4049,2582,5776,4155,2624,5622,3677,490,5809,4155,3794,5219,3519,5839,5242,3707,827,5000,3832,4329,5000,3601,341,2384,2179,9402,2454,2234,9352,3413,3250,9900,3332,3244,9971,2218,4473,8901,2204,3837,9641,2606,4091,9752,1393,782,7029,1686,926,7037,1711,1041,7533,1375,911,7543,573,2973,8748,715,2396,8799,807,1838,8848,1543,2419,9325,1909,3265,9604,918,2021,5940,1498,2132,5260,1419,1481,5196,1047,1389,5658,3393,3275,6596,3051,3233,6211,1001,3039,6343,1768,3176,6631,1391,2774,6874,578,2773,6559,924,1993,6405,768,1212,6875,551,1401,6991,984,2684,7155,425,2038,7297,1872,2485,4275,2026,2662,3861,2014,1868,4136,1465,2543,2401,1210,2420,2221,1496,1755,2544,2031,2757,3052,2067,1997,3126,3354,3722,1912,1141,3436,1589,1718,3576,2048,2532,1311,2544,3100,1724,2998,3045,1563,3073,3333,1881,3637,3340,1766,3631,3124,1471,4261,2919,1194,4899,2276,985,5717,1511,716,6525,3590,3901,9883,3750,4568,9830,4634,4023,3691,4715,4004,4162,2925,3588,5905,4192,3507,5840,4696,3677,4787,3072,3570,5267,3470,3291,5171,1899,3157,5198,1892,3642,5388,1827,3690,5760,1412,3028,5781,1402,3335,6071,3691,4285,2963,3614,4128,3632,4198,4159,2981,3660,4231,2552,2480,4148,2554,2532,4099,2978,2535,4078,3590,3096,3550,1296,4212,3747,872,3186,3592,350,1360,3482,228,4542,3543,5264,1999,3811,4309,2260,3476,4306,1614,4069,5627,1836,4039,5691,1328,4693,5620,817,4773,5366,2333,3955,5771,2506,3728,5872,1919,4082,5467,2380,3997,5477,854,5191,5352,462,5396,5457,1350,4290,5426,1319,4819,5357,746,5717,5382,343,5963,5346,1209,5086,5297,870,5338,5620,956,4878,5580,1113,5118,5759,537,5179,5565,152,6412,5193,700,5835,5562,36,6746,5044,2653,3602,5464,1773,5206,4254,2364,5231,4226,1837,5883,4081,1219,5853,4109,2977,4578,4227,3190,4292,4758,3244,4396,4335,1730,4550,4087,1750,4674,3868,1711,4257,4271,2414,4609,3872,3105,4626,3856,2496,4270,4598,1150,6933,3715,414,6923,3734,1182,5315,3998,599,5937,3949,602,6062,3745,1771,5474,3686,1186,5458,3699,605,6187,3541,1217,6205,3529,2356,5489,3674,1829,6223,3517,1051,7617,3703,471,7570,3791,688,8142,3722,1876,6364,4225,1887,6943,3697,1913,6958,4165,1153,6460,4300,1919,6733,4573,474,6471,3861,407,6427,4103,347,6880,3976,693,8647,3653,1287,8662,3967,959,9137,3573,1637,7603,4152,1630,7619,3687,1355,8157,3723,1053,7517,4160,975,8371,3955,467,7435,4012,842,9795,3072,533,9096,3527,1209,8624,3614,999,9616,3368,1618,4080,4611,3664,4028,4826,3661,4203,4325,1899,4260,3800,3038,4643,2599,3205,4565,2810,2959,5239,2511,3538,4504,2658,3541,4504,2911,3116,4369,2620,3132,4341,2942,2602,5306,2468,2590,5850,2371,2642,6195,2292,2875,5855,2407,2614,6370,2159,2634,6668,2041,3034,4046,699,3459,3933,747,3691,3791,858,3082,3821,851,2898,4801,481,2625,4818,493,2596,4417,611,2597,4425,505,2954,4295,511,2655,5358,403,2921,4725,658,2649,4824,613,2845,5192,445,2847,5184,578,2666,5713,262,821,948,7004,899,948,6460,1956,2194,9433,847,1380,8859,2914,3997,9932,2526,3518,9892,2009,825,5680,1461,961,5655,2124,1059,4827,2503,1034,4845,2418,1491,4237,2573,1658,3626,2960,1654,3625,2412,1554,2996,4311,3899,9834,4206,3269,9901,1512,1169,8705,2313,1406,9181,3131,1595,9559,4065,1678,9671,2450,874,7988,3330,406,6851,4108,297,8312,3216,542,8102,4081,661,8656,4065,1571,4268,4167,1885,3638,3647,831,5874,3963,1256,4897,4050,1744,3020,3844,1291,2416,3676,886,2018,4064,779,1099,5000,817,0,5000,673,836,3136,966,8657,2387,1192,8669,3120,1351,9201,4060,1352,9336,4055,1025,9000,2277,3841,8879,2210,3775,8848,2359,3299,9823,1398,1199,5656,1877,1318,5061,2096,1348,4750,1919,2152,5134,1154,3055,6144,1784,2941,6795,2384,3048,6995,1955,2021,4833,1952,2270,4777,2462,1869,3614,2455,2724,3714,2472,3636,3594,1964,3068,4927,2025,2634,2531,1918,1511,2629,2171,1571,2799,2044,3610,2426,2536,2786,3433,2386,1798,3148,2289,2735,2712,2318,2754,3006,2328,3734,2631,2429,3680,3135,748,1232,6160,1311,2772,5389,1568,2891,5340,968,2727,5822,1030,2821,6019,1396,2874,6735,2026,3305,3812,1951,3176,4300,1666,2938,4783,1812,1739,2650,1397,3351,1910,1322,3239,1955,1545,3329,2323,2063,2102,3339,2050,3479,3012,3610,3514,5803,4214,3953,4310,4191,3771,4828,4313,3401,5369,3597,3516,5487,4604,4116,3093,4581,4106,2631,4224,4155,2624,4378,3677,490,4191,4155,3794,4562,3549,5814,4597,3722,781,5000,3286,6080,5000,3885,3587,1515,1596,2486,824,1257,7380,2355,4028,8907,2072,4200,8904,3003,4571,9844,2693,4489,9692,791,1037,7530,2158,4442,7821,1714,1134,8154,1712,1087,7843,4417,4528,9767,1938,1072,2436,3346,1650,3624,2882,1010,4862,2313,2125,9453,1022,1083,8844,2708,3749,717,3008,4210,3779,1544,3808,4842,2811,3809,4847,2893,4522,4551,2327,4560,4399,2034,3615,472,2330,1036,2431,1575,992,7856,5000,3746,1809,1095,3110,1967,3736,3318,6982,5000,3385,6945,5000,3335,6576,1377,1011,8863,9176,1257,7380,7967,4289,7875,7928,4200,8904,7645,4028,8907,7307,4489,9692,6997,4571,9844,9209,1037,7530,7790,4497,7880,8288,1087,7843,8286,1134,8154,5936,779,1099,5583,4528,9767,6654,1650,3624,7118,1010,4862,7687,2125,9453,8978,1083,8844,6992,4210,3779,7189,3809,4847,8456,3808,4842,7107,4522,4551,7673,4560,4399,7966,3615,472,8790,2420,2221,6264,3318,6982,8623,1011,8863],"i":[0,1,2,0,2,3,4,5,6,7,8,9,7,9,10,11,12,13,14,11,13,15,16,17,15,17,18,19,20,21,19,21,22,23,24,25,25,26,27,27,28,29,23,25,27,23,27,29,30,31,32,35,36,37,38,39,40,39,41,42,39,42,40,51,52,53,51,53,22,55,56,57,55,57,58,59,60,21,59,21,61,62,63,49,62,49,64,69,70,71,55,74,75,55,75,58,76,56,57,76,57,77,78,79,80,78,80,81,81,59,56,81,56,84,89,92,86,89,86,93,94,92,95,94,95,80,79,87,96,92,91,98,51,83,85,51,85,55,100,84,56,101,102,103,101,103,104,105,106,107,113,109,108,116,117,118,119,120,121,119,121,122,104,103,123,104,123,124,125,126,127,128,129,130,131,132,128,133,134,135,136,137,138,139,140,141,142,143,138,142,138,139,127,126,144,136,137,146,113,107,150,151,106,112,151,112,64,68,111,108,68,108,152,153,154,155,156,62,157,153,158,65,153,65,156,153,154,160,66,158,159,7,46,171,7,171,172,173,174,13,177,178,179,177,179,180,181,182,183,185,186,187,185,187,188,3,2,188,188,187,189,189,190,191,189,191,192,3,188,189,193,194,3,189,192,193,189,193,3,10,9,195,195,196,197,197,198,199,199,200,201,201,46,10,10,195,197,197,199,201,197,201,10,202,198,197,203,204,205,203,205,206,207,208,209,207,209,210,213,214,215,213,215,216,195,217,196,218,219,217,220,221,222,220,222,223,175,176,5,224,176,225,224,225,226,180,227,228,180,228,229,172,171,26,20,232,233,234,227,235,77,57,239,240,241,242,246,247,248,5,176,6,226,12,11,229,228,17,229,17,16,18,252,253,61,254,255,27,21,28,237,238,257,237,257,32,258,239,259,240,260,261,240,261,262,263,243,264,263,264,265,248,236,266,248,266,33,33,243,267,273,49,63,274,275,65,54,75,74,282,283,284,282,284,285,286,287,288,289,290,291,289,291,292,293,294,295,295,296,297,298,299,300,298,300,301,302,303,304,302,304,305,306,307,308,308,309,310,311,306,308,308,310,312,313,314,315,316,317,318,321,322,323,324,325,326,326,325,327,326,327,328,335,336,50,335,50,49,337,303,53,337,53,338,340,341,342,340,342,343,344,345,304,344,304,346,347,348,49,347,49,349,354,71,355,340,341,75,340,75,358,359,360,342,359,342,343,361,362,363,361,363,364,362,367,343,362,343,344,372,375,369,372,369,376,377,363,378,377,378,376,364,379,370,376,381,374,337,340,368,337,368,366,383,343,367,384,385,386,384,386,387,388,389,390,396,391,393,399,400,401,402,403,404,402,404,405,385,406,407,385,407,386,408,409,410,411,412,413,414,411,415,416,417,418,419,420,421,422,423,424,425,422,420,425,420,426,409,427,410,419,429,421,396,433,389,434,348,395,434,395,390,353,435,391,353,391,394,436,437,438,439,440,347,436,439,350,436,350,441,436,443,438,351,442,441,449,455,456,460,459,462,460,462,458,454,460,458,289,464,465,289,465,332,466,296,467,470,471,472,470,472,473,474,475,476,478,479,187,478,187,186,479,284,283,283,480,481,283,481,482,187,479,283,190,189,187,283,482,483,483,190,187,283,483,187,484,291,290,290,332,485,485,200,199,199,198,486,486,487,484,484,290,485,485,199,486,485,486,484,488,486,198,489,490,205,489,205,204,491,492,209,491,209,208,494,495,215,494,215,214,496,497,498,484,487,499,500,499,501,502,503,222,502,222,221,468,288,469,504,505,506,504,506,469,471,507,508,471,508,509,464,309,465,305,512,513,514,515,509,360,519,342,520,521,522,526,527,528,288,287,469,507,301,300,507,300,508,299,531,532,345,533,534,308,307,304,517,314,536,517,536,518,537,538,519,520,316,318,520,318,539,540,541,542,540,542,523,527,319,543,527,543,516,319,544,523,550,349,49,551,552,350,339,358,75,555,278,74,555,74,358,550,273,274,550,274,551,336,280,50,556,279,281,548,358,74,548,74,75,549,338,358,549,358,548,546,336,554,547,339,336,547,336,546,545,338,549,557,278,555,557,555,338,339,54,280,339,280,336,349,550,551,349,551,552,338,555,358,556,355,71,556,71,279,558,49,335,339,75,74,547,358,339,556,553,451,556,451,355,281,553,556,274,552,551,550,49,273,338,53,557,552,350,347,552,347,349,528,523,544,528,544,529,527,319,523,527,523,528,525,320,319,525,319,527,516,320,525,516,543,320,524,527,516,529,527,524,529,544,319,529,319,527,323,540,523,541,540,323,521,318,559,521,539,318,520,539,521,523,542,316,523,316,520,360,537,519,518,537,360,518,536,537,516,315,314,516,314,517,474,315,516,509,315,474,509,514,315,519,538,515,304,535,512,304,307,306,304,306,535,465,309,308,560,310,309,342,532,345,532,531,533,532,533,345,510,299,532,510,532,342,508,299,510,508,300,299,465,530,507,530,301,507,308,298,530,308,530,465,345,534,298,345,298,308,534,533,298,467,295,294,296,295,467,506,297,296,505,297,506,469,287,562,352,529,518,352,518,353,351,528,529,351,529,352,526,528,351,477,525,527,477,527,526,475,516,525,475,525,477,524,516,475,353,518,524,518,529,524,323,523,351,477,522,521,526,520,522,526,522,477,351,523,520,351,520,526,353,518,360,524,517,518,475,516,517,475,517,524,474,516,475,472,509,474,514,509,472,342,519,515,342,515,514,304,512,305,560,309,464,345,511,304,514,510,342,472,509,510,472,510,514,509,508,510,471,509,472,465,507,471,304,511,308,511,345,308,469,506,296,561,504,469,566,504,561,563,288,468,483,502,221,483,221,190,482,501,502,482,502,483,501,499,503,501,503,502,481,500,501,481,501,482,480,500,481,500,484,499,567,484,500,568,291,484,495,496,498,495,498,215,324,496,495,493,494,214,493,214,212,325,324,494,325,494,493,324,495,494,490,493,212,490,212,205,327,325,493,327,493,490,485,491,208,485,208,200,332,331,491,332,491,485,331,330,492,331,492,491,492,489,204,492,204,209,330,329,489,330,489,492,329,327,490,329,490,489,503,488,198,503,198,222,499,488,503,499,487,486,499,486,488,569,478,186,334,333,478,333,284,479,333,479,478,326,477,324,477,521,324,571,476,326,476,475,477,476,477,326,329,474,476,329,476,571,572,473,474,572,474,329,473,472,474,470,473,572,332,465,471,332,471,470,334,468,333,573,466,574,292,464,289,451,452,449,451,449,450,462,461,458,459,453,461,459,461,462,456,455,460,456,460,454,455,449,459,455,459,460,449,457,453,449,453,459,453,454,458,453,458,461,450,457,449,457,449,456,457,456,454,457,454,453,450,449,452,450,452,451,352,442,351,446,447,445,446,444,447,444,445,447,443,438,446,443,446,444,444,446,445,438,443,444,438,444,446,440,439,436,440,436,437,440,437,442,440,442,347,437,436,441,437,441,442,439,347,350,348,353,394,348,394,395,554,576,353,554,353,348,576,435,353,433,434,390,433,390,389,547,546,434,547,434,433,546,554,348,546,348,434,432,396,393,577,578,396,577,396,432,578,547,433,578,433,396,435,393,391,393,577,432,429,421,428,421,431,428,420,430,421,420,424,430,430,419,421,424,410,419,424,419,430,398,418,409,418,417,427,418,427,409,427,425,426,427,426,410,417,414,425,417,425,427,414,415,422,414,422,425,422,424,420,415,413,422,413,412,423,413,423,422,410,426,419,426,420,419,398,416,418,404,401,416,404,416,398,401,400,417,401,417,416,400,387,414,400,414,417,387,386,411,387,411,414,411,413,415,386,407,412,386,412,411,423,408,410,423,410,424,412,397,408,412,408,423,397,398,409,397,409,408,579,388,385,388,395,406,388,406,385,406,402,405,406,405,407,395,394,402,395,402,406,394,392,403,394,403,402,403,399,401,403,401,404,392,391,399,392,399,403,407,405,397,407,397,412,405,404,398,405,398,397,579,580,396,579,396,389,580,391,396,392,394,391,395,388,390,388,579,389,399,384,387,399,387,400,391,580,384,391,384,399,580,579,385,580,385,384,340,383,367,340,367,368,549,383,340,545,549,340,545,340,337,366,545,337,381,373,374,370,376,374,379,376,370,376,373,381,378,376,373,376,369,373,369,364,370,364,377,376,364,376,379,364,363,377,363,372,376,363,376,378,369,370,374,369,374,373,362,367,372,362,372,363,365,367,362,365,368,367,367,371,364,367,364,372,368,367,371,372,364,369,365,344,366,365,362,344,362,361,344,361,371,367,361,367,362,368,365,366,371,361,364,393,359,343,393,343,577,435,353,359,435,359,393,353,360,359,576,348,353,554,335,348,554,348,576,335,49,348,578,340,358,578,358,547,577,343,340,577,340,578,343,342,341,343,341,340,452,356,581,451,553,356,451,356,452,553,281,356,452,355,451,441,350,351,552,274,350,442,347,349,352,347,442,352,353,348,352,348,347,343,342,345,343,345,344,383,340,343,549,548,340,548,75,341,548,341,340,74,54,339,366,337,338,366,338,545,344,346,337,344,337,366,346,304,303,346,303,337,554,336,335,285,284,333,470,331,332,572,330,331,572,331,470,329,330,572,571,328,329,328,327,329,326,328,571,292,291,568,350,321,323,350,323,351,274,584,321,274,321,350,584,71,354,584,354,321,319,320,543,542,541,316,541,585,317,541,317,316,515,313,315,515,315,514,538,537,313,538,313,515,537,536,314,537,314,313,586,302,305,587,588,302,588,53,303,588,303,302,298,301,530,533,531,299,533,299,298,332,290,289,573,282,285,589,282,573,480,283,282,272,271,74,272,74,52,271,75,74,270,269,50,270,50,54,269,277,50,268,272,52,557,52,278,54,50,280,63,275,274,63,274,273,52,74,278,279,71,70,270,54,74,281,279,276,279,70,167,279,167,276,52,557,53,275,63,62,275,62,65,247,249,267,247,267,243,245,248,33,245,33,34,248,247,243,248,243,33,236,34,266,236,245,34,249,248,33,249,33,267,249,244,248,244,236,248,265,36,263,36,243,263,242,261,260,243,240,262,243,262,264,240,242,260,238,258,257,238,77,258,77,239,258,236,237,32,236,32,31,227,31,234,227,181,31,181,236,31,239,235,259,21,256,29,21,29,28,21,233,256,171,27,26,590,26,25,590,25,24,252,61,255,252,255,253,57,61,252,228,18,17,228,230,18,230,57,252,230,252,18,251,229,16,171,229,251,254,15,255,61,27,15,61,15,254,27,171,251,27,251,15,225,13,12,591,226,11,226,225,12,176,592,6,66,67,249,66,249,247,67,68,238,67,238,249,184,246,248,184,248,245,246,66,247,183,184,245,183,245,236,238,244,249,68,244,238,244,183,236,36,66,243,184,242,241,66,246,240,66,240,243,246,184,241,246,241,240,68,77,238,183,244,237,183,237,236,244,238,237,179,181,227,181,183,236,57,234,235,57,235,239,234,179,227,21,20,233,590,172,26,61,21,231,227,230,228,179,234,230,179,230,227,234,57,230,171,180,229,180,179,227,231,27,61,21,27,231,176,13,225,591,224,226,591,593,224,593,176,224,595,175,5,219,220,223,219,223,217,192,191,220,192,220,219,191,190,221,191,221,220,194,193,218,193,192,219,193,219,218,598,195,9,599,218,195,218,217,195,216,215,498,216,498,600,38,213,216,40,211,213,40,213,38,211,212,214,211,214,213,42,206,211,42,211,40,206,205,212,206,212,211,45,207,210,45,210,44,46,201,207,46,207,45,201,200,208,201,208,207,43,203,206,43,206,42,44,210,203,44,203,43,210,209,204,210,204,203,217,202,197,217,197,196,217,223,202,223,222,198,223,198,202,47,185,188,47,188,2,48,185,47,601,186,185,39,38,184,182,39,184,182,184,183,602,39,182,178,181,179,603,43,181,603,181,178,43,602,182,43,182,181,46,177,180,46,180,171,177,603,178,48,47,175,604,605,173,8,7,172,167,166,168,167,168,170,166,168,169,67,66,159,163,162,164,163,164,161,161,164,162,160,161,163,160,163,154,161,162,163,154,163,161,154,161,160,157,155,153,157,153,156,157,62,159,157,159,155,155,159,158,155,158,153,156,65,62,606,68,152,277,64,68,277,68,606,64,112,111,64,111,68,269,151,64,269,64,277,270,150,151,270,151,269,150,107,106,150,106,151,607,113,150,607,150,270,608,149,113,608,113,607,149,109,113,109,149,608,152,108,109,137,145,148,146,145,137,138,147,140,138,137,147,140,147,136,140,136,126,147,137,136,134,127,144,134,144,135,115,127,134,131,142,139,131,139,132,135,144,142,135,142,131,144,126,143,144,143,142,129,139,141,129,141,130,132,139,129,139,138,140,143,136,138,126,136,143,117,133,135,117,135,118,121,115,133,121,133,117,115,134,133,102,131,128,102,128,103,118,135,131,118,131,102,103,128,130,103,130,123,128,132,129,114,125,127,114,127,115,130,141,125,130,125,114,141,140,126,141,126,125,105,104,124,105,124,112,609,104,105,111,119,122,111,122,110,112,124,119,112,119,111,124,123,120,124,120,119,110,122,116,110,116,108,122,121,117,122,117,116,120,114,115,120,115,121,123,130,114,123,114,120,610,113,108,609,107,113,609,113,610,110,108,111,105,107,609,112,106,105,610,101,104,610,104,609,108,116,101,108,101,610,116,118,102,116,102,101,272,55,100,55,85,84,55,84,100,268,51,55,268,55,272,83,51,268,98,91,90,96,87,92,87,91,92,92,90,86,95,92,90,92,98,90,86,87,79,79,94,80,79,96,92,79,92,94,80,95,92,80,92,89,86,90,91,86,91,87,82,84,85,82,81,84,81,80,89,81,89,84,85,84,88,84,89,79,84,79,88,89,86,79,81,59,78,82,59,81,82,83,59,78,81,84,78,84,88,85,83,82,88,79,78,68,76,77,152,109,76,152,76,68,109,608,56,109,56,76,277,606,64,277,64,49,606,68,64,56,55,58,56,58,57,608,607,55,608,55,56,607,270,74,607,74,55,276,72,281,167,170,72,167,72,276,170,611,72,170,167,70,158,66,65,67,62,64,67,64,68,67,159,62,159,62,63,56,59,61,56,61,57,271,55,58,271,58,75,272,55,271,100,56,55,60,51,22,60,22,21,59,83,51,59,51,60,83,268,52,83,52,51,277,49,50,1,47,2,603,177,45,603,45,44,177,46,45,41,43,42,602,43,41,43,603,44,39,602,41,8,598,9,584,35,69,584,69,71,274,65,35,274,35,584,65,66,36,65,36,35,33,266,34,265,262,612,264,262,265,258,30,32,258,32,257,259,235,30,259,30,258,235,234,31,235,31,30,588,19,22,588,22,53,587,19,588,613,20,19,255,15,18,255,18,253,15,251,16,46,7,10,194,0,3,614,604,0,604,1,0]},{"p":[7688,2193,9398,6668,3244,9971,6587,3250,9900,7855,4336,8903,7657,3761,9731,8607,782,7029,8625,911,7543,8167,1058,7844,8314,926,7037,8349,3617,8785,7866,3282,9713,8642,2552,9226,8239,3973,7970,8646,2110,5396,8631,1199,5590,6607,3275,6596,8232,3176,6631,8933,2981,6185,6949,3233,6211,9575,2038,7297,9338,1272,6994,9303,2025,6420,9320,2821,6523,8607,2807,6828,8044,2121,4638,7838,2013,3621,7894,2887,3821,7837,2724,2857,7799,1872,3089,6505,3841,2176,8071,3662,2229,8859,3436,1589,7139,1481,2863,6900,1724,2998,6247,1826,3634,7274,1848,3619,7063,1286,4568,7959,1108,5430,8489,716,6525,6410,3901,9883,6250,4568,9830,5257,4002,3713,7333,3620,5961,5434,3433,6031,5000,3286,6143,5376,3766,4618,7046,3584,5403,7991,3809,5566,8101,3157,5198,6530,3291,5171,8598,3335,6071,8572,2975,5612,6073,4123,2865,5340,4041,2897,6408,4003,3536,7714,3717,2885,7462,3802,3289,7460,3768,3525,6865,3650,1164,5308,3656,1014,6872,3838,613,8640,3482,228,5450,3491,5405,5000,3297,5221,7739,3759,3675,7902,3651,4307,8743,4602,5453,8182,4350,5518,7945,3720,5879,8992,5315,5479,9456,5431,5462,9283,4804,5370,9729,6215,5263,9964,6746,5044,8007,5374,4311,8782,6029,3819,6887,4418,4494,8058,4510,3925,6975,4470,3831,7971,4398,4402,8850,6933,3715,9589,7040,3864,8817,5363,3898,9484,6252,3884,7837,5427,3801,8154,6232,3813,8707,7819,3803,9456,7930,3769,8105,6948,3853,8847,6460,4300,8081,6733,4573,8121,6251,4421,8903,8718,3719,9200,9207,3678,8967,9438,3555,8361,7598,4307,9240,9713,3126,9077,9876,3017,9416,8889,3562,8431,3899,4765,7246,3891,4804,5991,3913,4669,6339,4203,4325,6027,4251,3790,6968,4430,2749,7178,5341,2577,6324,4348,2784,7301,5427,2388,6978,4789,2469,7363,6232,2236,7366,6668,2041,6328,3837,735,6299,3800,925,6907,4261,553,9207,729,6482,9260,1245,8839,8365,2353,9374,7285,3826,9887,7803,1391,4552,7233,1656,3626,7870,1515,2787,5344,3902,9836,5265,3028,9881,5000,1762,9784,5935,1678,9671,6875,1473,9380,7687,1406,9181,8685,1186,8784,7537,791,7818,6784,542,8102,5892,297,8312,5000,274,8681,5000,26,7841,5000,0,7161,6670,406,6851,5919,661,8656,5986,1413,4582,5000,1433,4576,5000,1889,3639,6353,831,5874,5000,641,6025,5950,1744,3020,5000,1763,3043,6240,1088,2217,5000,1124,2258,5000,528,1672,6837,825,8472,7613,1192,8669,6891,1108,8842,5940,1352,9336,5000,1352,9471,5000,943,9158,5945,1025,9000,7744,3900,8878,9011,1983,6318,9083,985,6456,8081,2152,5134,9117,1141,7164,7976,2984,6875,7472,2764,3543,8042,3112,4676,9242,1945,8838,9252,1232,6160,8334,2938,4783,8193,2605,2491,8447,1764,2567,8593,3022,2165,8603,3351,1910,6308,3523,5604,6403,3516,5896,5332,3714,563,5395,4224,2875,2312,2193,9398,3413,3250,9900,3332,3244,9971,2145,4336,8903,2343,3761,9731,1393,782,7029,1686,926,7037,1833,1058,7844,1425,931,7621,573,2973,8748,729,2246,8812,1358,2552,9226,2134,3282,9713,1354,2110,5396,1369,1199,5590,3393,3275,6596,3051,3233,6211,1067,2981,6185,1768,3176,6631,1290,2777,6909,680,2821,6523,697,2025,6420,682,1237,6949,425,2038,7297,1956,2121,4638,2106,2887,3821,2162,2013,3621,1362,3035,2137,1267,2075,2347,1553,1764,2567,2163,2724,2857,2201,1872,3089,3495,3841,2176,1141,3436,1589,1929,3662,2229,2861,1481,2863,3100,1724,2998,2726,1848,3619,3753,1826,3634,2937,1286,4568,2041,1108,5430,1511,716,6525,3590,3901,9883,3750,4568,9830,4572,4053,3798,2667,3620,5961,4380,3437,5976,4553,3782,4613,2954,3584,5403,3470,3291,5171,1899,3157,5198,2009,3809,5566,1428,2975,5612,1402,3335,6071,3927,4123,2865,3592,4003,3536,4490,4068,2883,2286,3717,2885,2540,3768,3525,2538,3802,3289,3139,3770,1027,4452,3709,968,3046,3867,684,1360,3482,228,4377,3513,5436,2261,3759,3675,2098,3651,4307,1257,4602,5453,1818,4350,5518,2055,3720,5879,1008,5315,5479,544,5431,5462,717,4804,5370,271,6215,5263,36,6746,5044,1993,5374,4311,1218,6029,3819,3113,4418,4494,1942,4510,3925,3025,4470,3831,2029,4398,4402,1150,6933,3715,411,7040,3864,1183,5363,3898,516,6252,3884,2163,5427,3801,1846,6232,3813,1293,7819,3803,544,7930,3769,1895,6948,3853,1153,6460,4300,1879,6251,4421,1919,6733,4573,1097,8718,3719,1033,9438,3555,800,9207,3678,1639,7598,4307,760,9713,3126,923,9876,3017,584,8889,3562,1569,3899,4765,2754,3891,4804,4009,3913,4669,3661,4203,4325,3973,4251,3790,3032,4430,2749,2822,5341,2577,3676,4348,2784,2699,5427,2388,3022,4789,2469,2637,6232,2236,2634,6668,2041,2814,4600,576,3672,3837,735,3701,3800,925,2673,5492,351,793,729,6482,1635,2353,9374,740,1245,8839,2715,3826,9887,2197,1391,4552,2767,1656,3626,2108,1518,2770,4311,3899,9834,4206,3269,9901,1263,1233,8797,2313,1406,9181,3125,1473,9380,4065,1678,9671,2463,791,7818,3330,406,6851,4108,297,8312,3216,542,8102,4081,661,8656,4014,1413,4582,3647,831,5874,4050,1744,3020,3760,1088,2217,4064,779,1099,5000,817,0,5000,673,836,3163,825,8472,2387,1192,8669,3109,1108,8842,4060,1352,9336,4055,1025,9000,2302,3929,8886,989,1983,6318,917,985,6456,1919,2152,5134,883,1141,7164,2024,2984,6875,2528,2764,3543,1958,3112,4676,2133,1190,2426,856,1730,8859,748,1232,6160,1666,2938,4783,1807,2605,2491,1397,3351,1910,3692,3523,5604,3597,3516,5896,4447,3757,656,4474,4238,2863,5000,3907,2297,1515,1596,2486,2926,4550,9806,791,1037,7530,2158,4442,7821,4417,4528,9767,3346,1650,3624,2193,802,5689,2471,4201,2568,1650,3979,5571,2034,3615,472,3736,3318,6982,5000,3385,6945,9144,1730,8859,7865,4384,7855,7074,4550,9806,9209,1037,7530,5936,779,1099,7647,1243,2365,5583,4528,9767,6654,1650,3624,7807,802,5689,7529,4201,2568,8350,3979,5571,7966,3615,472,8790,2420,2221,6264,3318,6982],"i":[0,1,2,5,6,7,5,7,8,9,10,11,12,9,11,15,16,17,15,17,18,21,22,23,19,20,21,19,21,23,24,25,26,29,30,31,32,34,35,32,35,33,42,43,44,42,44,18,46,47,48,46,48,49,47,50,17,47,17,51,52,53,41,52,41,54,52,55,30,52,30,29,55,56,57,46,62,63,46,63,49,54,64,57,65,47,48,47,42,68,66,70,69,70,72,69,84,75,83,84,83,82,89,90,91,92,93,94,86,92,95,96,97,94,100,79,76,100,76,101,102,76,78,102,78,103,104,107,105,104,107,108,5,38,114,5,114,20,0,115,116,37,36,118,37,118,14,36,119,118,0,2,122,122,123,124,122,124,125,126,127,0,122,125,126,122,126,0,8,7,128,128,129,130,130,131,132,132,133,134,134,38,8,8,128,130,130,132,134,130,134,8,135,131,130,136,137,138,136,138,34,139,140,137,139,137,136,143,144,145,7,146,129,7,129,128,147,125,148,149,150,151,149,151,152,153,4,10,65,48,160,153,10,9,154,162,21,164,28,165,164,165,166,167,30,166,45,63,62,43,168,62,172,173,174,177,178,179,177,179,180,182,183,184,187,188,189,187,189,190,191,192,193,193,194,195,196,197,198,199,200,201,204,205,206,207,208,209,207,209,210,217,188,44,217,44,218,220,221,222,220,222,223,223,224,189,223,189,225,226,227,41,226,41,228,226,204,206,226,206,229,229,230,231,232,59,233,220,221,63,220,63,236,227,230,237,238,222,223,223,241,217,239,242,243,243,242,245,257,255,256,257,256,248,262,263,264,265,266,267,259,268,265,269,266,270,273,274,249,273,249,252,275,276,251,275,251,249,277,278,280,277,281,280,177,194,288,177,288,213,172,289,290,212,186,292,212,292,211,211,292,293,295,296,122,295,122,121,296,173,172,172,297,298,172,298,299,122,296,172,172,299,300,300,123,122,172,300,122,301,179,178,178,213,302,302,133,132,132,131,303,303,304,301,301,178,302,302,132,303,302,303,301,305,303,131,306,210,138,306,138,137,307,306,137,307,137,140,309,145,144,310,311,312,179,301,304,179,304,313,314,315,299,316,317,151,316,151,150,318,184,176,238,325,222,183,182,327,319,193,328,330,199,201,330,201,203,331,199,206,219,236,63,219,45,41,219,41,216,218,236,332,228,335,171,228,171,53,226,335,228,53,171,335,53,335,228,236,62,63,286,233,334,286,334,285,218,332,333,44,43,218,233,59,170,233,170,334,218,43,62,218,62,236,219,63,62,219,274,236,228,279,226,53,336,228,228,41,53,216,276,274,216,274,219,209,198,203,324,202,198,324,198,209,231,229,202,231,202,324,294,201,337,294,203,201,202,330,203,202,203,294,206,330,202,206,199,330,230,237,325,230,325,238,237,197,325,324,197,237,324,237,230,209,198,197,209,197,324,292,196,198,292,198,209,325,329,196,189,192,191,189,191,323,319,193,192,319,192,189,320,194,193,320,193,319,322,194,320,321,185,224,321,224,222,212,185,321,212,186,185,320,328,186,319,328,320,189,193,319,297,327,182,289,183,327,289,327,297,184,183,289,291,176,318,338,176,291,202,229,206,293,209,203,293,203,294,324,209,293,230,231,324,292,209,293,222,325,196,189,323,190,288,320,319,194,320,288,339,322,194,196,321,222,292,321,196,292,212,321,288,320,186,291,176,289,176,184,289,300,316,150,300,150,123,299,316,300,299,315,317,299,317,316,298,314,299,297,314,298,314,179,313,314,313,315,309,310,312,309,312,145,326,310,309,308,309,144,308,144,142,208,207,309,208,309,308,207,326,309,210,308,142,210,142,138,209,208,308,209,308,210,302,307,140,302,140,133,213,212,307,213,307,302,212,211,306,212,306,307,211,209,210,211,210,306,317,305,131,317,131,151,315,313,305,315,305,317,313,304,303,313,303,305,341,295,121,215,214,295,214,173,296,214,296,295,207,294,326,342,293,207,293,294,207,211,293,342,343,212,211,213,212,343,213,288,186,213,186,212,215,291,214,180,194,177,286,285,284,285,234,284,286,234,232,234,286,284,280,278,282,279,281,277,276,251,250,274,275,249,274,276,275,272,273,252,250,238,252,238,272,252,271,267,269,267,266,269,266,265,270,259,260,271,259,271,265,265,271,269,265,269,270,254,259,265,254,265,260,256,262,259,256,259,254,262,264,268,262,268,259,264,261,259,264,259,268,271,265,267,260,265,271,256,248,262,248,247,263,248,263,262,263,258,261,263,261,264,247,258,263,261,253,259,253,254,260,253,260,259,247,257,258,249,257,247,249,251,257,257,248,258,251,250,257,250,255,257,250,252,255,258,248,253,258,253,261,248,256,254,248,254,253,255,247,248,255,248,256,252,247,255,252,249,247,332,220,223,217,220,223,333,332,220,333,220,217,244,239,243,241,223,240,223,239,240,223,345,239,238,223,272,250,237,238,237,230,238,251,227,237,251,237,250,276,216,227,276,227,251,216,41,227,273,220,236,273,236,274,272,223,220,272,220,273,223,222,221,223,221,220,285,334,234,334,170,234,232,233,286,277,229,231,344,229,277,277,226,229,279,226,277,228,336,204,228,204,226,277,226,228,277,228,279,277,231,226,231,230,227,231,227,226,223,225,241,223,222,224,332,236,220,236,63,221,236,221,220,62,45,219,217,218,333,241,225,217,225,189,188,225,188,217,174,173,214,342,210,211,207,210,342,336,59,232,336,232,204,202,203,198,325,197,196,347,187,190,348,43,187,43,44,188,43,188,187,193,185,186,193,186,328,189,224,185,189,185,193,213,178,177,52,53,171,112,111,170,112,170,59,43,169,168,45,62,101,53,52,106,41,45,101,41,101,103,35,28,25,56,159,27,56,27,55,159,35,25,159,25,27,120,165,28,30,164,166,30,27,164,27,120,28,27,28,164,64,160,26,57,65,160,57,160,64,35,159,26,35,26,25,159,57,64,159,64,26,118,35,25,118,25,24,160,24,163,17,158,23,17,23,22,155,154,21,155,21,20,154,17,22,154,22,21,157,155,20,37,13,14,37,156,13,156,48,51,156,51,13,155,14,162,17,154,21,154,155,162,10,116,11,116,349,11,12,153,9,117,153,4,351,117,4,27,30,55,119,120,28,119,28,35,57,159,56,159,119,35,118,119,35,48,24,160,17,16,158,114,154,155,352,20,157,20,114,155,118,156,37,118,24,156,24,48,156,114,14,155,4,116,10,117,116,4,125,149,152,125,152,148,125,124,149,124,123,150,124,150,149,127,126,147,126,125,147,147,148,146,147,146,7,143,145,312,143,312,353,32,143,354,33,141,143,33,143,32,141,142,144,141,144,143,35,34,141,35,141,33,34,138,142,34,142,141,37,139,136,37,136,36,38,134,139,38,139,37,134,133,140,134,140,139,36,136,34,36,34,35,146,135,130,146,130,129,148,152,135,148,135,146,152,151,131,152,131,135,39,121,122,39,122,2,40,121,39,119,32,120,356,32,119,36,356,119,38,37,14,38,14,114,38,357,37,357,36,37,40,39,117,6,5,20,112,113,111,111,113,60,107,109,105,106,104,108,103,78,77,101,102,103,101,76,102,99,79,100,65,79,99,77,79,65,93,96,94,98,96,93,94,97,92,86,92,98,86,98,87,92,97,96,92,96,98,89,86,95,89,95,90,83,81,86,83,86,89,81,87,92,81,92,86,90,95,86,90,86,88,87,98,92,98,93,92,75,89,91,75,91,74,83,89,75,74,91,85,91,90,88,91,88,85,80,86,87,80,87,81,88,86,80,76,84,78,76,74,84,74,85,84,77,84,82,78,84,77,84,85,75,77,82,79,75,80,81,75,81,83,85,88,80,85,80,75,79,74,76,79,82,74,82,83,75,82,75,74,168,46,47,169,42,46,169,46,168,42,47,46,71,70,66,68,67,47,47,66,359,47,67,66,64,65,57,77,65,64,65,99,47,103,78,54,103,54,41,78,77,64,78,64,54,47,46,49,47,49,48,99,100,46,99,46,47,100,101,62,100,62,46,111,60,170,58,112,59,358,104,55,104,56,55,53,52,29,53,29,336,106,104,52,104,55,52,56,52,54,56,54,57,104,52,56,104,106,53,104,53,52,47,51,48,47,68,50,62,46,49,62,49,63,168,46,62,50,42,18,50,18,17,68,42,50,42,169,43,1,39,2,356,36,34,32,356,34,336,29,58,336,58,59,27,25,28,160,24,26,43,15,18,43,18,44,348,15,43,362,16,15,17,21,13,17,13,51,21,162,14,21,14,13,38,5,8]},{"p":[7348,1731,9359,7409,2862,9664,6323,3256,9900,7782,4473,8901,7427,3857,9634,7862,4018,9272,8490,901,7285,8016,3983,8309,8366,2631,9394,9092,1857,6230,8109,1703,4974,6607,3275,6596,8520,3067,6024,9045,2928,6228,6949,3233,6211,9288,1341,7097,8412,2874,6811,8035,2961,4109,7974,1927,3937,8118,2725,2678,8090,1725,2783,6646,3722,1912,8482,3495,1915,7309,1581,2937,6271,1718,3790,7310,1684,3889,7081,1194,4899,7724,985,5717,8389,795,6144,6266,3901,9873,6139,4561,9820,5000,3987,3856,7453,3763,5850,6099,3510,5821,5000,3286,6143,5000,3595,4988,7270,3951,5077,8267,3964,5337,8148,2864,5037,6530,3291,5171,8221,3773,5746,6064,4212,2824,5952,4085,3969,7262,4126,2818,7427,3838,3894,6904,3550,1296,6137,3801,812,5000,3585,1321,6875,3918,645,8303,3548,350,5000,3297,5221,8212,4218,4146,9268,5050,5386,8744,4834,5666,8709,4886,5342,9687,6133,5281,9171,5235,5604,9300,5835,5562,9964,6746,5044,8387,4878,3992,8445,6188,4041,7326,4758,3992,8389,7192,3873,9414,7304,3863,9484,6252,3884,9281,8417,3711,8081,6733,4573,9179,9176,3535,8716,8481,3768,9158,9795,3072,6002,3597,5198,7102,4997,2555,6461,4504,2742,7320,5956,2357,7386,6370,2159,7366,6668,2041,9101,948,6460,9189,978,7179,8044,2194,9433,9190,1536,8851,7307,1022,4853,7876,1059,4827,5000,3906,9838,5000,2907,9872,5000,1557,9627,5937,1515,9503,8438,1160,8567,7122,844,8279,5905,479,8484,5000,191,8401,5000,0,7161,6670,406,6851,5000,1737,3952,6353,831,5874,5000,641,6025,5000,1281,4888,6037,1256,4897,6019,1593,2819,5000,1550,2781,5000,528,1672,6324,886,2018,7613,1192,8669,5000,943,9158,5945,1025,9000,7723,3841,8879,8602,1199,5656,7616,3048,6995,7504,2755,3574,7953,3552,2687,7694,2746,2888,8706,3035,2022,5000,4082,2856,5000,3510,5905,5000,3690,716,2652,1731,9359,2591,2862,9664,3677,3256,9900,2218,4473,8901,2138,4018,9272,2573,3857,9634,1510,901,7285,668,2588,8782,834,1533,8855,1634,2631,9394,908,1857,6230,1891,1703,4974,3393,3275,6596,3051,3233,6211,955,2928,6228,1480,3067,6024,1588,2874,6811,729,1327,7081,984,2684,7155,1965,2961,4109,2026,1927,3937,1882,2725,2678,1294,3035,2022,1843,1694,2723,3354,3722,1912,1518,3495,1915,2677,1564,2916,2690,1684,3889,3729,1718,3790,2919,1194,4899,2276,985,5717,1611,795,6144,3734,3901,9873,3861,4561,9820,2547,3763,5850,3901,3510,5821,2730,3951,5077,3470,3291,5171,1852,2864,5037,1733,3964,5337,1779,3773,5746,3936,4212,2824,4048,4085,3969,2738,4126,2818,2573,3838,3894,3096,3550,1296,3863,3801,812,3011,4009,696,1697,3548,350,1788,4218,4146,1256,4834,5666,732,5050,5386,1291,4886,5342,313,6133,5281,829,5235,5604,700,5835,5562,36,6746,5044,1613,4878,3992,2674,4758,3992,1555,6188,4041,1611,7192,3873,586,7304,3863,516,6252,3884,719,8417,3711,1919,6733,4573,1284,8481,3768,821,9176,3535,842,9795,3072,3998,3597,5198,2898,4997,2555,3539,4504,2742,2680,5956,2357,2614,6370,2159,2634,6668,2041,2720,5065,485,2666,5713,262,811,978,7179,899,948,6460,1956,2194,9433,2124,1059,4827,2693,1022,4853,1562,1160,8567,4063,1515,9503,2878,844,8279,3330,406,6851,4095,479,8484,3647,831,5874,3963,1256,4897,3981,1593,2819,3676,886,2018,4064,779,1099,5000,745,418,2387,1192,8669,4055,1025,9000,2277,3841,8879,2193,3997,8506,1398,1199,5656,2384,3048,6995,2496,2755,3574,2047,3552,2687,2307,2746,2888,2926,4550,9806,1594,1044,8102,1938,1072,2436,1022,1083,8844,2893,4522,4551,2330,1036,2431,1095,3110,1967,3736,3318,6982,5000,3385,6945,7074,4550,9806,7790,4497,7880,8400,1062,8183,5936,779,1099,8978,1083,8844,7107,4522,4551,6264,3318,6982],"i":[0,1,2,3,4,5,11,12,13,11,13,14,9,13,16,15,9,16,23,24,25,32,33,34,32,34,14,36,37,38,36,38,39,40,13,12,41,31,42,45,46,47,36,35,50,36,50,39,51,37,38,51,38,44,40,52,53,54,56,52,56,55,57,59,60,61,61,44,36,36,51,59,59,60,64,65,67,68,63,65,68,63,68,62,42,44,61,44,61,59,44,59,51,71,43,41,71,41,72,6,28,76,6,76,77,78,79,8,28,80,81,29,82,83,29,83,2,83,84,85,83,85,0,1,2,83,0,86,1,83,0,1,89,90,91,91,28,6,6,87,88,88,89,91,88,91,6,93,94,95,93,95,96,97,98,99,97,99,100,101,0,87,85,84,102,85,102,103,104,4,1,104,1,7,28,10,105,77,76,15,12,106,16,105,10,9,107,44,17,22,108,19,22,19,110,109,25,18,109,18,19,111,31,41,114,115,116,117,118,119,126,127,128,126,128,129,130,128,124,132,130,124,135,136,137,140,141,142,148,127,34,148,34,149,150,151,152,150,152,153,154,129,128,155,156,31,159,47,160,150,151,50,150,50,35,163,158,152,163,152,153,154,164,165,166,165,168,168,169,167,171,172,173,172,150,158,150,171,163,171,176,173,177,179,180,175,174,179,175,179,177,156,172,158,158,163,171,158,171,172,183,184,155,183,155,157,120,190,191,120,191,145,192,123,122,145,193,194,146,116,83,146,83,82,115,195,114,83,116,115,115,114,196,196,84,83,115,196,83,120,145,198,198,90,89,197,120,198,198,89,199,198,199,197,200,201,95,200,95,94,202,203,99,202,99,98,206,197,114,196,207,102,196,102,84,208,209,115,208,115,119,145,210,125,190,131,191,129,130,211,210,124,125,212,133,158,139,136,135,139,135,213,214,135,134,214,134,141,111,155,31,182,35,50,182,149,35,182,35,31,182,31,156,34,112,149,149,112,35,113,160,47,214,135,213,214,213,157,140,137,135,140,135,214,141,137,140,141,134,137,212,214,141,157,214,212,157,213,135,157,135,214,158,133,152,141,134,133,141,133,212,125,134,141,191,131,124,152,128,129,191,124,210,129,128,124,209,123,115,158,157,212,139,213,157,214,135,137,214,137,140,193,125,141,128,130,129,145,125,193,191,210,145,119,115,123,209,208,119,114,197,207,114,207,196,195,206,114,195,197,206,216,120,197,203,204,205,203,205,99,140,204,203,140,203,202,142,202,98,142,98,92,141,140,202,141,202,142,198,200,94,198,94,90,145,144,200,145,200,198,144,143,201,144,201,200,201,142,92,201,92,95,143,141,142,143,142,201,207,199,89,207,89,102,197,199,207,147,146,82,194,193,141,147,119,146,114,192,218,184,183,157,184,157,155,182,156,158,182,158,150,153,150,163,176,173,175,173,178,174,173,174,175,174,175,177,174,177,179,219,172,150,172,171,150,149,182,150,149,150,148,165,168,167,164,168,167,165,164,168,164,166,168,154,153,166,154,166,164,148,153,154,148,150,153,153,165,166,153,154,165,150,35,182,153,152,151,153,151,150,160,113,161,157,158,156,157,156,155,153,152,129,153,129,154,182,50,151,182,151,150,154,128,127,154,127,148,115,116,146,194,143,144,194,144,145,141,143,194,155,138,139,155,139,157,111,47,138,111,138,155,47,159,138,135,137,134,152,133,134,152,134,125,222,126,129,223,112,126,112,34,127,112,127,126,128,152,125,128,125,124,70,35,33,70,50,35,70,42,31,70,31,35,34,33,112,33,35,112,113,47,46,23,109,19,23,19,20,109,43,108,109,108,19,25,20,18,25,23,20,43,109,19,43,19,108,43,107,109,107,25,109,44,38,17,25,107,17,25,17,18,10,25,18,76,9,15,38,12,13,76,105,9,12,9,13,7,1,8,44,107,43,22,43,108,109,23,20,109,20,19,81,25,10,13,12,16,76,28,105,28,81,10,4,8,1,7,4,104,0,85,103,0,103,87,86,0,101,226,87,6,86,101,87,100,99,205,100,205,227,23,97,100,25,24,97,25,97,23,24,92,98,24,98,97,27,93,96,27,96,26,28,91,93,28,93,27,91,90,94,91,94,93,26,96,24,26,24,25,96,95,92,96,92,24,87,103,88,103,102,89,103,89,88,30,82,29,80,25,81,30,29,4,0,228,78,72,41,43,72,43,71,70,36,44,70,44,42,37,51,36,60,63,62,60,62,66,64,63,60,62,68,65,62,65,63,61,36,59,229,36,61,33,32,36,33,36,70,52,55,56,53,56,55,52,56,53,53,56,54,32,37,36,32,40,37,40,53,54,40,54,37,37,54,52,37,52,40,37,36,39,37,39,38,36,70,35,46,48,113,43,41,42,43,42,44,37,40,12,37,12,38,70,36,39,70,39,50,40,32,14,40,14,13,1,29,2,80,28,27,80,27,26,25,80,26,47,21,45,111,41,21,111,21,47,41,43,22,41,22,21,19,18,20,38,10,18,38,18,17,112,11,14,112,14,34,223,11,112,230,12,11,13,9,10,13,10,38]},{"p":[7657,2734,9582,5700,2718,9843,7480,3978,9495,9045,1091,7159,7875,903,7628,8349,3617,8785,8641,2274,9206,7990,4247,7893,8887,2586,6040,8813,1004,6157,5241,3291,5678,8038,2935,5592,8849,2615,6945,7735,2368,4039,7698,2256,2950,5805,4176,2795,7334,4141,2706,8786,3451,1135,7512,1486,2803,5831,1847,3636,7415,1367,4475,7940,1070,5462,6097,4231,9844,5510,3928,4165,7823,3781,5633,5816,3491,5655,8805,4505,5479,7616,4222,4114,6927,3871,696,5789,3750,789,9544,5874,5348,9964,6746,5044,8012,5735,4019,9124,6044,3941,9087,7579,3824,8099,6895,4033,9115,8882,3642,9158,9795,3072,8431,3899,4765,7305,5811,2353,7366,6668,2041,8829,1201,8797,7199,1238,8942,5297,107,7772,5401,840,8997,5725,1469,4388,5677,736,5949,5475,1753,3032,5620,957,2091,7976,2984,6875,8334,2938,4783,8569,2584,2291,8603,3351,1910,2343,2734,9582,3774,2862,9843,2542,3988,9520,1009,1065,7190,2125,903,7628,1170,2360,9090,1113,2586,6040,1187,1004,6157,3431,3283,5884,1962,2935,5592,1117,2629,6987,2265,2368,4039,1394,2557,2280,2302,2256,2950,4011,4214,2811,1214,3451,1135,2666,4141,2706,2402,1441,2740,3753,1826,3634,2585,1367,4475,2060,1070,5462,3804,4261,9844,4354,3947,4243,2177,3781,5633,4021,3504,5658,1195,4505,5479,2384,4222,4114,2920,4243,665,3988,3787,807,456,5874,5348,36,6746,5044,1988,5735,4019,876,6044,3941,913,7579,3824,1901,6895,4033,885,8882,3642,842,9795,3072,1569,3899,4765,2695,5811,2353,2634,6668,2041,2673,5492,351,1147,1236,8806,2801,1238,8942,4108,297,8312,4065,1013,8997,3791,1492,4263,3647,831,5874,4050,1744,3020,3760,1088,2217,4064,779,1099,5312,757,645,2024,2984,6875,1666,2938,4783,1397,3351,1910,1515,1596,2486,2158,4442,7821,3736,3318,6982,5000,3385,6945,6264,3318,6982],"i":[5,0,6,7,5,6,10,11,8,12,3,8,15,16,17,18,19,13,18,13,14,24,25,10,24,10,11,24,26,8,27,24,11,33,35,32,0,41,6,21,20,9,42,41,0,1,42,0,27,11,13,2,0,5,52,16,51,23,10,25,61,62,59,59,56,63,67,68,69,70,66,64,70,64,71,76,62,10,76,10,77,76,61,62,76,59,78,67,75,23,80,29,81,76,61,10,79,62,76,85,84,87,53,58,94,73,60,72,74,54,1,74,1,22,53,94,95,1,54,53,53,95,54,43,44,96,57,43,96,97,96,44,98,71,19,98,19,45,99,98,45,99,45,46,79,64,62,106,65,69,75,77,10,77,25,10,75,10,25,67,23,15,69,66,64,70,65,107,70,66,65,69,65,66,59,63,104,60,56,59,73,59,62,73,60,59,72,64,66,72,66,70,79,69,64,59,104,62,72,62,64,72,73,62,55,53,58,54,97,44,54,44,1,95,97,54,101,102,103,101,103,48,70,102,101,100,101,48,100,48,47,66,70,101,66,101,100,71,100,47,71,47,19,64,66,100,64,100,71,57,99,46,57,46,43,60,73,99,60,99,57,73,72,98,73,98,99,72,64,71,72,71,98,95,57,96,95,96,97,98,72,70,85,87,86,79,85,84,84,85,86,84,86,87,79,76,90,79,76,77,79,77,75,69,79,75,69,75,67,76,62,59,77,10,61,77,61,76,25,23,75,78,59,62,78,62,76,53,54,74,70,71,98,15,29,80,15,80,67,109,61,62,110,25,61,25,10,62,25,62,61,60,57,56,16,13,14,18,51,14,16,14,51,8,49,12,9,8,3,21,8,9,21,11,8,7,2,5,20,18,14,20,14,13,27,13,16,8,11,49,20,11,21,20,13,11,2,6,0,42,1,44,14,47,48,14,48,18,13,19,47,13,47,14,21,46,45,21,45,20,9,4,46,9,46,21,4,43,46,20,45,19,20,19,13,42,44,43,42,43,4,45,18,20,33,34,35,27,32,33,32,35,34,32,34,33,27,38,24,27,23,25,27,25,24,16,15,23,16,23,27,24,8,11,26,24,11,26,11,8,0,22,1,18,45,19,15,28,29,25,10,11,110,10,25,111,11,10,9,3,4]}]},"dragonCrown":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":6732,"sourceBounds":[[-1.3582432270050049,8.550426483154297,5.052392482757568],[1.4503142833709717,11.380249977111816,9.250519752502441]],"lods":[{"p":[5482,278,3093,5000,376,3083,5895,3096,82,5000,4702,967,5711,4702,980,6026,6192,2877,5706,6258,2250,6821,5240,4987,6337,5289,4943,6178,4924,5761,6809,4845,5803,7076,1470,6086,7291,1330,5596,7229,3259,6024,5733,4562,7288,5000,4786,7278,6356,1074,6389,6243,785,6788,6140,429,6862,6079,1379,9522,5422,408,9882,6259,1420,9087,6360,2177,7885,6438,2149,8500,6431,3343,7402,6419,4395,7316,6388,2104,6859,6286,2397,7278,5766,4739,8509,5000,4950,8542,5000,5016,9059,5804,4847,8969,6615,3386,8467,6615,4421,8701,5815,1554,6195,6722,1596,6344,6702,1832,6403,5822,1817,6285,6305,3092,9219,6255,4031,9159,5736,3857,9563,5483,1513,9874,5000,1181,9978,5000,346,9881,5690,3176,9693,5912,2308,9623,5451,2288,9858,6415,4357,7952,6415,3368,7904,5708,4617,8005,5000,4877,8058,6555,1927,6638,6578,3235,6839,6218,2404,7748,6746,4756,6533,7222,4887,5927,6680,4983,5939,6230,5026,5911,5600,5038,6102,5000,5071,6719,5682,4796,7013,5683,972,6312,5000,966,6315,8301,4455,4493,8400,4911,3899,8393,5624,3892,8377,5319,4344,5659,5950,4881,6054,6006,4799,7841,5255,4687,7781,5678,4012,7112,5655,4250,7305,5190,5031,7860,4774,2919,7253,4240,3270,7435,5030,2088,7946,5514,1986,7982,3800,5344,7826,4497,5613,7839,3255,5474,7770,2908,4628,7791,2627,5165,7202,2015,4947,7226,4570,4024,7175,3172,3839,7118,2673,4274,7115,4164,4262,7225,5811,4014,7780,3860,3923,8334,4389,3812,8478,4006,3999,7798,3340,4137,7892,7230,1250,7824,7161,534,7359,7202,625,8366,5887,2811,8372,5258,2817,8458,5999,1884,8452,6627,1878,7855,6559,2903,8360,6516,2804,8447,7256,1872,7941,7300,1971,7349,5446,3012,7349,6603,3003,7435,7344,2070,7435,6187,2079,7164,6182,1402,7164,7293,1393,6893,7242,717,6893,6178,725,7655,5536,1313,7164,5072,1411,6893,5113,733,7364,5558,639,8141,6605,1209,8146,6001,1215,7834,6004,546,7829,6583,540,8532,798,3812,8143,420,4033,8922,1176,3590,8010,967,4969,8131,648,5306,7495,1081,5025,8080,370,5033,7949,396,5426,9267,2105,3190,9495,2012,2782,9056,2228,2717,8557,1371,4362,8558,983,4366,9244,1474,3636,9137,2129,3613,8621,1972,3907,8147,1134,4028,8151,1847,4023,8604,1590,3540,9270,2545,2101,9668,2550,1958,8755,1587,3120,8759,2272,3115,9053,1393,2723,9215,1332,3190,8751,903,3125,8903,928,2705,9495,1477,2788,9702,2711,1487,9520,2234,1464,9820,2820,1150,9217,2064,2017,9265,1548,2108,9635,2004,2079,9864,3242,937,9964,3689,460,6174,6890,2886,5839,6691,2835,6208,7083,2357,6527,7234,2673,5457,6835,3437,5635,6335,3409,5504,6838,3856,6126,6786,3778,6088,7250,3706,5572,7279,3685,6205,6125,3463,6257,6107,3804,6764,8553,2092,6903,8542,1528,6509,7480,2976,6879,7873,2479,6177,7905,2999,6508,7873,3015,6712,8478,2530,5842,7314,2909,5845,7937,2983,6215,8526,2506,6211,7804,2432,6745,8998,1197,6826,9201,733,6284,7907,1998,6287,8599,2069,6359,8673,1632,6356,8009,1564,6603,7499,1976,6280,7214,1926,6353,7345,1495,6662,7618,1543,6924,7973,2044,6970,7892,1590,6794,9145,366,6894,9764,179,6793,8516,857,6609,7988,1086,7077,9741,229,7068,9270,396,5000,5602,5117,5527,5672,4299,5000,5523,4151,5000,5285,5215,5679,5420,5651,5000,5454,5786,5000,5066,6312,6094,5740,5136,6074,5386,5516,6218,6218,4389,6060,5750,3952,5570,5729,3918,5000,5631,4008,5000,5960,3852,5585,6157,3863,5584,6217,4418,5656,6639,4260,6115,6662,4276,6124,1433,6186,6645,1013,6332,5000,646,6500,5573,678,6478,5730,319,6859,5000,305,6730,5000,1561,6153,6512,2103,8120,6594,1982,9022,6581,1967,8514,5646,840,9862,5642,2292,8101,5713,2178,8564,5662,2124,6711,5570,2405,7333,6458,1883,8948,5714,2049,8995,5472,1262,9405,5571,2363,7781,7874,3966,866,7674,3883,1226,7895,4332,345,7427,4306,1953,7378,3857,2009,7902,4376,1961,7767,4338,2521,7360,4441,1671,7925,3857,2064,7760,3907,2819,7508,3834,2490,8357,4378,1032,8416,4513,388,8413,4927,338,7941,4984,1052,8351,4999,958,8409,5342,289,7901,5409,383,7739,4431,1154,6916,1151,3672,6866,2493,3322,7433,1250,4426,6884,4870,2330,6823,4458,1573,6437,4594,994,6693,5203,2614,7147,5177,3336,6736,3760,1962,6676,2929,2246,6615,2314,2369,6567,3221,1615,6922,3066,2974,7309,3761,3077,6978,3638,2626,7305,4482,2547,7000,4562,2038,5000,5534,325,5000,5703,824,5000,6280,824,5704,5526,347,5613,6026,737,5724,4830,1122,6296,4783,1086,6678,5667,4161,6628,5756,3927,5000,5187,2561,5000,4836,1112,5475,5468,2601,5585,5063,1321,6115,5009,1292,6316,5510,2551,6469,5277,2590,6484,5923,3576,5626,5530,1918,5000,5787,1732,5683,5728,1656,5598,6151,2907,5998,5597,1981,5000,6155,2180,5639,6227,1564,5000,6131,1490,5658,5527,1040,7361,338,5533,7292,1574,4891,7232,1916,4328,7415,674,5346,7416,789,4500,7530,41,4637,7385,103,4731,5000,4985,9487,5460,4546,9520,5000,3726,9730,5000,2519,9980,5488,2463,9894,6162,4411,9247,6555,4755,8947,6881,3169,6305,6582,2523,6804,6980,4311,6523,6584,4047,7109,6698,3728,6785,7294,3911,5998,6913,3762,6324,7450,3106,5704,7499,4726,5811,8229,4216,4948,8198,3688,4918,8199,3594,4617,7960,4716,5321,8269,4865,4886,8288,5105,4703,7893,4916,5257,7481,1902,5604,6518,4243,7262,6509,3262,7088,7132,2233,6062,7444,4516,5857,7200,2661,6079,7411,4303,5909,6872,2464,6433,5491,248,2778,5963,278,3091,6790,3058,129,6611,3941,1023,6740,2060,2163,6917,2792,420,7099,3390,1152,6544,639,6529,6993,266,5942,6543,354,6716,5921,489,7161,5812,393,7319,6358,1243,6674,6116,784,7070,6307,2236,7382,6599,1457,8943,6564,1017,8879,6582,769,8755,6496,528,8696,6651,1705,6487,4518,278,3093,4105,3096,82,4289,4702,980,3974,6192,2877,4294,6258,2250,3179,5240,4987,3191,4845,5803,3822,4924,5761,3663,5289,4943,2924,1470,6086,2771,3259,6024,2709,1330,5596,4267,4562,7288,3644,1074,6389,3757,785,6788,3860,429,6862,3921,1379,9522,3741,1420,9087,4578,408,9882,3640,2177,7885,3562,2149,8500,3569,3343,7402,3581,4395,7316,3612,2104,6859,3714,2397,7278,4234,4739,8509,4196,4847,8969,3385,3386,8467,3385,4421,8701,4185,1554,6195,4178,1817,6285,3298,1832,6403,3278,1596,6344,3695,3092,9219,4264,3857,9563,3745,4031,9159,4517,1513,9874,4310,3176,9693,4088,2308,9623,4549,2288,9858,3585,3368,7904,3585,4357,7952,4292,4617,8005,3445,1927,6638,3422,3235,6839,3782,2404,7748,3320,4983,5939,2778,4887,5927,3254,4756,6533,4318,4796,7013,4400,5038,6102,3770,5026,5911,4317,972,6312,1699,4455,4493,1623,5319,4344,1607,5624,3892,1600,4911,3899,4341,5950,4881,3946,6006,4799,2159,5255,4687,2695,5190,5031,2888,5655,4250,2219,5678,4012,2140,4774,2919,2054,5514,1986,2565,5030,2088,2747,4240,3270,2018,3800,5344,2161,3255,5474,2174,4497,5613,2230,2908,4628,2798,2015,4947,2209,2627,5165,2774,4570,4024,2885,4164,4262,2882,2673,4274,2825,3172,3839,2775,5811,4014,2220,3860,3923,2202,3340,4137,1522,4006,3999,1666,4389,3812,2108,7230,1250,2641,7202,625,2176,7161,534,1634,5887,2811,1548,6627,1878,1542,5999,1884,1628,5258,2817,2145,6559,2903,2059,7300,1971,1553,7256,1872,1640,6516,2804,2651,5446,3012,2565,6187,2079,2565,7344,2070,2651,6603,3003,2836,6182,1402,3107,6178,725,3107,7242,717,2836,7293,1393,2345,5536,1313,2636,5558,639,3107,5113,733,2836,5072,1411,1859,6605,1209,2171,6583,540,2166,6004,546,1854,6001,1215,1468,798,3812,1078,1176,3590,1857,420,4033,1990,967,4969,1869,648,5306,2505,1081,5025,1920,370,5033,2051,396,5426,733,2105,3190,944,2228,2717,505,2012,2782,1443,1371,4362,863,2129,3613,756,1474,3636,1442,983,4366,1379,1972,3907,1853,1134,4028,1396,1590,3540,1849,1847,4023,730,2545,2101,332,2550,1958,1245,1587,3120,947,1393,2723,1241,2272,3115,785,1332,3190,1097,928,2705,1249,903,3125,505,1477,2788,298,2711,1487,180,2820,1150,480,2234,1464,783,2064,2017,735,1548,2108,365,2004,2079,136,3242,937,36,3689,460,3826,6890,2886,3473,7234,2673,3792,7083,2357,4161,6691,2835,4543,6835,3437,4496,6838,3856,4365,6335,3409,3874,6786,3778,3912,7250,3706,4428,7279,3685,3743,6107,3804,3795,6125,3463,3236,8553,2092,3097,8542,1528,3491,7480,2976,3121,7873,2479,3823,7905,2999,3288,8478,2530,3492,7873,3015,4158,7314,2909,3789,7804,2432,3785,8526,2506,4155,7937,2983,3255,8998,1197,3174,9201,733,3716,7907,1998,3644,8009,1564,3641,8673,1632,3713,8599,2069,3397,7499,1976,3338,7618,1543,3647,7345,1495,3719,7214,1926,3076,7973,2044,3030,7892,1590,3206,9145,366,3106,9764,179,3207,8516,857,3391,7988,1086,2923,9741,229,2932,9270,396,4473,5672,4299,4321,5420,5651,3906,5740,5136,3926,5386,5516,3782,6218,4389,3940,5750,3952,4430,5729,3918,4415,6157,3863,4416,6217,4418,4344,6639,4260,3885,6662,4276,3876,1433,6186,3355,1013,6332,4427,678,6478,4270,319,6859,3488,2103,8120,3406,1982,9022,3419,1967,8514,4354,840,9862,4358,2292,8101,4287,2178,8564,4338,2124,6711,4430,2405,7333,4286,2049,8995,3542,1883,8948,4528,1262,9405,4429,2363,7781,2126,3966,866,2105,4332,345,2326,3883,1226,2573,4306,1953,2622,3857,2009,2098,4376,1961,2233,4338,2521,2640,4441,1671,2075,3857,2064,2492,3834,2490,2240,3907,2819,1643,4378,1032,1587,4927,338,1584,4513,388,2059,4984,1052,2099,5409,383,1591,5342,289,1649,4999,958,2261,4431,1154,3084,1151,3672,2567,1250,4426,3134,2493,3322,3116,4870,2330,3307,5203,2614,3563,4594,994,3177,4458,1573,2853,5177,3336,3264,3760,1962,3433,3221,1615,3385,2314,2369,3324,2929,2246,3078,3066,2974,3022,3638,2626,2691,3761,3077,2695,4482,2547,3000,4562,2038,4296,5526,347,4387,6026,737,4276,4830,1122,3704,4783,1086,3322,5667,4161,3372,5756,3927,4525,5468,2601,4415,5063,1321,3885,5009,1292,3684,5510,2551,3531,5277,2590,3516,5923,3576,4374,5530,1918,4317,5728,1656,4402,6151,2907,4002,5597,1981,4361,6227,1564,4342,5527,1040,2639,338,5533,2708,1574,4891,2768,1916,4328,2585,674,5346,2584,789,4500,2470,41,4637,2615,103,4731,4540,4546,9520,4512,2463,9894,3838,4411,9247,3445,4755,8947,3119,3169,6305,3418,2523,6804,3020,4311,6523,3416,4047,7109,3302,3728,6785,2706,3911,5998,3087,3762,6324,2550,3106,5704,2501,4726,5811,1771,4216,4948,1801,3594,4617,1802,3688,4918,2040,4716,5321,2107,4916,5257,1712,5105,4703,1731,4865,4886,2519,1902,5604,3491,3262,7088,3482,4243,7262,2868,2233,6062,2556,4516,5857,2800,2661,6079,2589,4303,5909,3128,2464,6433,4509,248,2778,4037,278,3091,3210,3058,129,3389,3941,1023,3260,2060,2163,3083,2792,420,2901,3390,1152,3456,639,6529,3007,266,5942,3457,354,6716,4079,489,7161,4188,393,7319,3642,1243,6674,3884,784,7070,3693,2236,7382,3401,1457,8943,3436,1017,8879,3418,769,8755,3504,528,8696,3349,1705,6487,2888,327,5940,2949,418,5842,3121,2845,1580,2838,2642,1584,3255,1133,2772,3289,1119,3057,5000,261,2789,2323,2447,5588,1750,4624,5069,5000,2279,9957,2311,677,4516,2148,1377,4535,3985,6003,0,4407,6184,296,2449,3826,141,2449,4559,56,2019,4559,1721,1704,4450,1652,1699,3828,1726,5000,1815,6285,5000,2057,6680,5000,2354,7169,5000,2322,7485,5000,2275,7954,5000,2028,9007,5000,1252,9411,5000,2176,8561,4027,1101,9475,3651,5852,4446,4329,5863,5293,4358,7332,3468,3862,7284,3492,3860,6695,3434,1671,561,4612,1993,262,4567,2738,3549,3954,1661,3800,4308,7112,327,5940,7051,418,5842,6879,2845,1580,7162,2642,1584,6745,1133,2772,6711,1119,3057,6820,77,3473,7677,2447,5588,8250,4624,5069,7852,1377,4535,7689,677,4516,6015,6003,0,5593,6184,296,7551,3826,141,7551,4559,56,7981,4559,1721,8296,4450,1652,8301,3828,1726,5973,1101,9475,6349,5852,4446,5671,5863,5293,5642,7332,3468,6138,7284,3492,6140,6695,3434,8329,561,4612,8007,262,4567,7262,3549,3954,8339,3800,4308],"i":[2,3,4,7,8,9,7,9,10,11,12,13,17,16,18,19,20,21,28,29,30,28,30,31,34,35,36,34,36,37,38,39,40,41,42,43,41,43,20,45,44,46,45,46,41,24,47,48,54,55,56,56,57,58,60,25,54,54,56,58,58,59,60,58,60,54,63,64,65,63,65,66,69,70,71,69,71,72,73,74,75,73,75,76,77,78,79,80,81,12,80,12,82,83,84,85,83,85,86,70,87,71,88,89,90,88,90,91,92,93,94,95,96,97,95,97,98,99,100,101,99,101,102,103,104,105,103,105,106,107,108,109,107,109,110,111,112,113,111,113,114,115,116,117,115,117,118,127,128,129,130,131,132,130,132,133,135,136,134,135,134,137,140,141,129,140,129,142,143,144,145,143,145,142,127,143,146,127,146,128,147,148,149,147,149,153,155,156,157,155,157,158,159,160,161,160,165,166,169,158,170,171,172,173,174,175,176,174,176,177,180,181,182,180,182,183,184,185,186,184,186,187,188,189,168,192,178,179,168,192,179,196,197,198,196,198,199,200,201,202,200,202,58,203,204,9,203,9,8,205,206,166,207,208,209,207,209,210,211,212,210,211,205,213,211,213,212,161,162,163,161,163,164,214,35,11,35,16,215,61,62,216,61,216,217,22,53,221,43,224,20,36,35,11,225,22,23,225,23,226,227,26,27,227,27,228,226,23,229,226,229,230,231,21,20,231,20,43,228,27,53,228,53,232,238,240,236,241,242,243,244,245,246,247,248,249,247,249,250,251,247,250,251,250,235,252,253,85,252,85,254,255,256,257,255,257,258,74,259,71,74,71,86,260,261,262,260,262,263,264,84,85,264,85,253,243,265,266,236,256,268,269,270,271,274,275,257,274,257,4,258,276,71,278,279,3,207,208,198,207,198,197,280,281,279,280,279,278,281,282,274,283,277,284,206,207,208,283,285,277,166,207,206,286,287,288,289,5,6,290,288,6,286,289,291,288,272,273,288,273,292,292,273,271,293,270,269,126,123,122,296,297,85,296,85,82,295,124,298,124,254,299,31,30,302,31,302,303,40,304,305,40,305,306,309,315,313,309,313,52,13,314,315,13,315,309,316,78,317,318,319,320,318,320,63,321,322,323,321,323,324,81,325,12,52,326,327,13,328,11,311,329,317,36,310,51,13,330,328,313,314,331,313,331,311,52,313,312,333,334,0,10,55,317,311,25,326,14,59,15,335,257,336,338,336,339,340,215,17,341,35,11,26,27,347,222,223,229,23,22,223,348,349,350,35,51,352,223,22,221,349,350,351,354,355,3,358,359,360,358,360,361,362,363,364,367,368,366,369,370,371,378,379,30,378,30,29,382,383,384,382,384,385,386,387,388,389,371,43,389,43,42,391,389,392,391,392,390,374,393,394,399,400,401,401,375,402,403,404,399,399,401,402,402,59,403,402,403,399,406,407,408,406,408,409,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,423,424,364,423,364,425,426,427,428,426,428,429,415,414,430,431,432,433,431,433,434,435,436,437,438,439,440,438,440,441,442,443,444,442,444,445,446,447,448,446,448,449,450,451,452,450,452,453,454,455,456,454,456,457,458,459,460,458,460,461,470,471,472,473,474,475,473,475,476,478,479,477,478,477,480,483,484,471,483,471,485,486,484,487,486,487,488,470,472,489,470,489,486,490,491,492,490,496,491,498,499,500,498,500,501,502,503,504,504,508,509,512,513,499,514,515,516,517,518,519,517,519,520,523,524,525,523,525,526,527,528,529,527,529,530,531,511,532,535,522,521,511,522,535,196,198,539,540,403,202,540,202,201,541,361,360,541,360,542,543,508,544,545,546,209,545,209,208,547,546,548,547,548,549,547,549,543,503,507,506,503,506,505,550,362,385,385,551,366,405,552,216,405,216,62,372,554,398,43,371,557,384,362,385,558,559,373,558,373,372,560,561,377,560,377,376,559,562,563,559,563,373,564,43,371,564,371,370,561,565,398,561,398,377,571,569,573,574,575,576,577,578,579,580,581,582,580,582,583,584,567,581,584,581,580,585,586,428,585,428,587,588,589,590,588,590,591,419,427,414,419,414,592,593,594,595,593,595,596,597,587,428,597,428,429,575,598,599,569,601,591,604,355,590,604,590,605,589,414,606,545,539,198,545,198,208,608,278,279,608,279,609,609,604,610,611,612,607,544,208,545,611,607,613,508,544,545,614,615,287,616,357,356,617,357,615,614,291,616,615,618,603,615,603,602,618,271,603,469,465,466,621,424,428,621,428,622,620,623,467,467,624,586,379,627,302,379,302,30,387,628,305,387,305,304,631,397,635,631,635,637,363,631,637,363,637,636,638,639,422,640,406,641,640,641,642,643,644,645,643,645,646,425,364,647,397,648,649,363,362,650,633,639,651,384,396,632,363,650,652,635,633,653,635,653,636,397,634,635,655,353,656,359,639,400,633,649,375,365,15,59,657,658,590,660,661,658,662,367,551,663,362,385,376,669,377,555,563,556,373,556,372,670,672,671,385,674,396,556,554,372,671,672,673,670,671,370,396,385,384,555,670,563,563,670,370,368,665,666,368,666,553,367,667,366,367,366,551,550,366,367,385,362,551,662,664,368,675,551,362,368,367,662,385,676,663,385,362,620,385,620,676,594,677,659,658,677,594,658,661,678,658,678,677,595,659,679,595,679,680,594,659,595,590,658,594,403,360,404,59,202,403,402,365,59,375,365,402,375,649,365,401,633,375,400,633,401,400,639,633,399,359,400,404,360,359,404,359,399,681,1,353,631,654,632,631,632,397,363,652,654,363,654,631,652,650,654,635,634,633,636,653,363,654,384,632,650,384,654,650,362,384,633,651,653,634,649,633,653,651,363,651,639,363,397,649,634,632,396,648,632,648,397,421,425,647,421,647,682,642,425,421,642,641,425,422,643,646,422,646,683,422,639,644,422,644,643,683,646,640,646,645,406,646,406,640,421,638,422,682,647,638,682,638,421,647,364,638,637,635,636,684,305,628,684,628,392,304,305,684,388,629,630,388,630,381,387,629,388,627,387,304,627,304,302,390,628,387,630,629,379,629,387,627,629,627,379,364,620,362,685,624,625,686,586,624,686,624,685,465,467,586,465,586,686,467,621,622,467,622,624,467,364,621,364,424,621,623,620,364,623,364,467,622,428,586,622,586,624,620,467,465,620,465,469,270,619,602,270,602,269,287,615,619,287,619,270,293,270,271,291,287,270,291,270,293,618,293,271,618,357,293,357,291,293,619,615,602,357,618,615,608,614,616,608,616,504,614,287,291,509,356,617,509,617,611,356,357,617,509,616,356,504,616,509,616,291,357,617,615,614,509,508,545,509,545,504,508,607,544,509,613,508,613,607,508,611,613,509,617,610,611,614,609,610,614,610,617,608,609,614,504,545,608,610,612,611,609,279,604,545,208,278,545,278,608,607,545,544,607,606,539,607,539,545,208,198,278,612,589,606,612,606,607,610,605,589,610,589,612,605,590,589,604,605,610,279,3,355,279,355,604,271,688,603,688,602,603,602,688,687,573,591,570,573,570,569,591,593,570,569,591,573,572,600,569,600,601,569,576,599,600,576,600,572,575,599,576,570,593,598,570,598,575,598,597,429,598,429,599,593,596,597,593,597,598,596,595,587,596,587,597,591,590,594,591,594,593,600,419,592,599,429,419,599,419,600,429,428,427,429,427,419,601,588,591,600,592,588,600,588,601,592,414,589,592,589,588,680,585,587,680,587,595,567,689,566,566,689,690,566,690,567,571,584,580,571,580,691,570,568,584,570,584,571,568,566,567,568,567,584,691,580,583,691,583,692,692,577,693,692,583,577,583,582,578,583,578,577,570,575,574,571,573,691,692,571,691,571,572,569,693,574,571,693,571,692,574,576,572,574,572,571,571,569,570,691,573,569,691,569,571,574,566,568,574,568,570,693,577,566,693,566,574,577,579,567,577,567,566,556,373,563,383,560,376,383,376,384,694,695,560,694,560,383,696,697,561,697,698,565,697,565,561,562,564,370,562,370,563,699,700,564,699,564,562,700,43,564,701,699,562,701,562,559,695,696,561,695,561,560,565,558,372,565,372,398,698,558,565,698,701,559,698,559,558,376,396,384,372,398,377,702,369,555,371,557,369,371,369,702,382,550,220,385,550,382,552,553,219,552,219,216,366,368,553,366,553,552,366,552,405,550,385,366,548,503,505,548,505,549,411,547,543,410,547,411,546,503,548,209,546,503,546,504,503,539,547,410,198,208,547,198,547,539,208,209,546,208,546,547,508,504,546,539,545,208,539,208,198,606,544,545,606,545,539,544,508,546,544,546,545,549,505,508,703,543,544,703,544,606,411,543,703,543,549,508,411,541,542,411,703,541,703,606,361,703,361,541,704,540,201,541,542,540,541,540,704,542,360,403,542,403,540,410,196,539,704,201,196,704,196,410,201,202,199,201,199,196,522,533,534,535,533,522,522,534,537,522,537,538,522,538,535,511,535,532,521,522,511,528,536,529,532,535,536,532,536,528,524,535,521,524,521,525,529,536,535,529,535,524,536,535,522,535,538,533,538,537,534,538,534,533,515,510,531,515,531,513,510,511,531,499,527,530,499,530,500,513,531,527,513,527,499,531,532,528,531,528,527,518,523,526,518,526,519,500,530,523,500,523,518,530,529,524,530,524,523,525,521,511,502,517,520,502,520,705,504,501,517,504,517,502,501,500,518,501,518,517,705,514,516,705,516,706,705,520,514,520,519,515,520,515,514,707,512,499,706,516,512,706,512,707,516,515,513,516,513,512,519,526,510,519,510,515,526,525,511,526,511,510,504,509,707,706,506,507,706,507,705,707,505,506,707,506,706,707,509,505,509,508,505,705,507,502,507,503,502,504,498,501,707,499,498,707,498,504,493,490,481,494,492,490,494,490,493,492,491,496,492,496,490,481,490,482,482,490,495,472,495,489,472,482,495,484,494,487,489,495,494,489,494,484,484,493,481,484,481,471,487,494,493,487,493,484,495,490,492,495,492,494,474,470,486,474,486,475,463,486,488,463,488,462,475,486,463,486,489,484,479,483,485,479,485,477,462,488,483,462,483,479,488,487,484,488,484,483,471,481,482,471,482,472,685,478,480,685,480,686,464,462,479,464,479,478,686,477,473,686,480,477,480,477,474,477,474,473,477,485,470,477,470,474,485,471,470,709,468,708,473,465,686,476,465,473,708,468,465,708,465,476,468,469,466,468,466,465,709,462,464,708,476,462,708,462,709,476,475,463,476,463,462,439,458,461,439,461,440,444,435,458,444,458,439,435,437,459,435,459,458,417,454,457,417,457,418,440,461,454,440,454,417,461,460,455,461,455,454,447,450,453,447,453,448,418,457,450,418,450,447,457,456,451,457,451,450,426,446,449,426,449,430,710,419,446,710,446,426,419,418,447,419,447,446,415,442,445,415,445,408,430,449,442,430,442,415,449,448,443,449,443,442,409,438,441,409,441,434,408,445,438,408,438,409,445,444,439,445,439,438,443,435,444,448,453,435,448,435,443,453,452,436,453,436,435,710,429,431,429,428,432,429,432,431,434,433,409,426,429,710,430,414,427,430,427,426,711,423,425,711,425,641,433,432,423,433,423,711,432,428,424,432,424,423,640,420,422,640,422,683,642,421,420,642,420,640,431,416,419,431,419,710,434,441,416,434,416,431,441,440,417,441,417,416,407,412,415,407,415,408,645,644,412,645,412,407,644,639,413,644,413,412,541,704,410,541,410,411,711,406,409,711,409,433,641,406,711,406,645,407,553,368,367,382,405,62,382,62,220,385,366,405,385,405,382,385,384,376,385,376,396,365,395,50,365,50,15,375,394,395,375,395,365,374,394,375,377,398,393,377,393,374,386,391,390,386,390,387,555,369,391,555,391,386,369,557,389,369,389,391,392,628,390,392,389,42,392,42,684,389,557,371,380,386,388,380,388,381,556,555,386,556,386,380,381,630,379,220,694,383,220,383,382,393,380,381,393,381,394,398,554,380,398,380,393,554,556,380,395,378,29,395,29,50,394,381,378,394,378,395,381,379,378,648,374,375,648,375,649,396,376,374,396,374,648,376,377,374,555,563,369,563,370,369,364,363,638,363,639,638,606,358,361,414,413,358,414,358,606,413,639,359,413,359,358,657,590,355,348,21,349,51,36,35,222,229,348,229,21,348,18,218,344,18,344,343,17,16,345,17,215,16,214,17,16,35,215,11,340,18,342,712,11,215,18,340,17,35,713,295,35,295,11,35,341,713,336,714,715,336,715,339,336,263,714,263,337,714,262,717,716,262,716,337,717,718,716,257,263,336,263,262,337,59,58,202,58,57,9,25,14,326,25,60,14,60,59,14,55,311,317,55,54,311,54,25,311,57,56,10,57,10,9,56,55,10,681,0,1,330,332,328,13,309,332,13,332,330,309,52,310,309,310,332,313,311,312,314,13,331,328,36,11,328,332,36,332,310,36,312,311,326,311,331,329,329,13,317,331,13,329,310,52,327,310,327,51,52,312,326,319,81,320,319,79,81,79,719,325,79,325,81,78,321,324,78,324,317,78,720,322,78,322,321,322,318,63,322,63,323,720,318,322,325,316,12,719,79,316,719,316,325,79,78,316,315,314,313,684,46,306,684,306,305,40,39,307,39,33,308,39,308,307,44,40,306,303,302,304,303,304,40,307,31,303,307,303,40,308,31,307,12,11,295,721,722,299,721,299,254,722,300,299,122,721,254,122,254,124,12,296,82,124,296,12,124,299,297,124,297,296,298,124,12,298,12,295,297,299,254,297,254,85,295,126,122,295,122,124,287,270,294,287,294,288,270,269,272,270,272,294,6,293,291,6,292,293,292,271,293,6,288,292,294,272,288,286,291,287,280,160,289,280,289,286,5,290,6,165,283,290,165,290,5,289,6,291,160,165,289,165,5,289,290,286,288,166,206,277,165,160,207,165,207,166,285,166,277,165,166,285,290,283,282,283,165,285,286,290,282,286,282,281,160,280,207,280,286,281,282,283,284,281,274,279,207,280,278,207,278,208,277,207,197,277,197,276,277,206,207,275,258,257,282,284,258,282,258,275,284,277,276,284,276,258,279,274,4,279,4,3,274,282,275,724,273,272,271,273,724,272,723,724,256,237,260,240,236,237,240,237,256,267,236,268,239,236,267,236,240,256,242,239,267,242,267,265,237,243,266,237,266,260,243,242,265,261,264,253,261,253,262,260,266,264,260,264,261,266,265,84,266,84,264,256,260,263,256,263,257,84,74,86,84,86,85,265,267,74,265,74,84,267,259,74,259,255,258,259,258,71,267,268,255,267,255,259,268,256,255,717,262,253,717,253,252,235,233,725,233,235,726,233,726,725,234,251,235,234,235,233,237,238,251,237,251,234,238,727,247,238,247,251,727,728,248,727,248,247,248,244,246,248,246,249,728,244,248,728,729,244,237,241,243,238,236,239,728,727,238,727,240,238,241,238,239,241,239,242,729,728,238,729,238,241,727,238,236,727,236,240,238,237,236,244,233,235,244,235,245,729,241,233,729,233,244,241,237,234,241,234,233,223,229,23,694,37,227,694,227,695,37,36,26,37,26,227,697,228,232,697,232,698,696,228,697,700,231,43,699,230,231,699,231,700,230,229,21,230,21,231,701,226,230,701,230,699,695,227,228,695,228,696,698,225,226,698,226,701,698,232,225,232,53,22,232,22,225,26,36,51,22,27,53,20,730,19,20,19,224,730,222,19,35,34,214,34,220,214,16,217,218,16,218,18,217,216,219,217,219,218,16,61,217,214,16,35,212,213,162,212,162,161,67,68,211,68,205,211,210,161,160,209,210,161,210,212,161,208,211,210,208,210,209,198,197,211,198,211,208,197,67,211,166,210,160,206,207,210,206,210,166,276,197,207,276,207,206,197,198,208,197,208,207,213,166,162,205,166,213,68,731,205,731,276,206,731,206,205,731,203,8,731,8,276,68,203,731,68,203,204,204,200,58,204,58,9,203,732,200,203,200,204,732,201,200,732,67,196,732,196,201,67,197,196,192,179,190,179,191,190,179,194,191,179,192,195,179,195,194,178,168,179,168,189,192,189,187,193,189,193,192,187,186,193,193,192,179,186,183,192,186,192,193,183,182,178,183,178,192,195,190,191,195,191,194,192,190,195,167,188,168,173,170,188,173,188,167,188,184,187,188,187,189,170,158,184,170,184,188,158,157,185,158,185,184,185,180,183,185,183,186,157,177,180,157,180,185,177,176,181,177,181,180,182,168,178,156,174,177,156,177,157,160,159,174,160,174,156,159,733,175,159,175,174,175,171,173,175,173,176,733,171,175,733,734,172,733,172,171,172,169,170,172,170,173,734,735,169,734,169,172,735,158,169,181,167,168,181,168,182,176,173,167,176,167,181,160,735,165,734,733,164,734,164,163,165,162,166,735,162,165,735,734,163,735,163,162,164,159,161,733,159,164,735,160,155,735,155,158,160,156,155,148,147,153,148,153,149,151,150,147,151,147,148,150,138,147,138,139,147,139,152,147,128,152,139,128,146,152,146,142,151,146,151,152,142,145,151,145,142,150,145,150,151,142,129,138,142,138,150,152,151,148,152,148,147,133,132,143,133,143,127,143,142,146,132,121,143,121,119,144,121,144,143,144,140,142,144,142,145,119,137,140,119,140,144,137,134,141,137,141,140,129,128,139,129,139,138,120,135,137,120,137,119,722,721,136,722,136,135,136,134,133,721,134,136,721,130,134,134,130,133,141,127,129,134,133,127,134,127,141,737,736,125,130,721,122,125,122,123,125,123,126,736,131,122,736,122,125,131,130,122,131,119,121,131,121,132,736,737,119,736,119,131,737,120,119,92,115,118,92,118,93,101,98,115,101,115,92,98,97,116,98,116,115,116,111,114,116,114,117,97,76,111,97,111,116,76,75,112,76,112,111,112,107,110,112,110,113,75,106,107,75,107,112,106,105,108,106,108,107,74,103,106,74,106,75,738,83,103,738,103,74,83,87,104,83,104,103,104,99,102,104,102,105,87,70,99,87,99,104,70,65,100,70,100,99,100,95,98,100,98,101,65,64,95,65,95,100,64,89,96,64,96,95,108,92,94,108,94,109,105,102,92,105,92,108,102,101,92,84,88,91,84,91,85,738,88,84,89,64,90,87,83,86,87,86,71,83,738,84,91,80,82,91,82,85,90,739,80,90,80,91,739,320,81,739,81,80,319,318,77,319,77,79,318,720,78,318,78,77,96,73,76,96,76,97,89,88,73,89,73,96,88,738,74,88,74,73,324,69,72,324,72,317,323,66,69,323,69,324,66,65,70,66,70,69,203,68,67,203,67,732,63,66,323,320,739,63,739,90,64,739,64,63,218,17,18,35,34,61,35,61,16,34,220,62,34,62,61,35,51,26,35,26,36,25,14,49,25,49,47,14,15,50,14,50,49,27,24,48,27,48,53,24,25,47,19,45,41,19,41,224,222,38,45,222,45,19,38,40,44,38,44,45,46,44,306,41,20,224,46,684,42,46,42,41,223,32,38,223,38,222,32,33,39,32,39,38,33,31,308,220,34,37,220,37,694,221,32,223,53,48,32,53,32,221,48,47,33,48,33,32,33,28,31,47,49,28,47,28,33,49,50,29,49,29,28,26,24,27,51,327,24,51,24,26,327,326,25,327,25,24,229,19,21,222,19,229,13,316,317,13,12,316,72,7,10,72,10,317,71,276,7,71,7,72,276,8,7,335,4,257]},{"p":[5689,274,3047,5000,337,2985,5895,3096,82,5000,4876,1122,5878,4943,1228,5953,6143,3219,5760,6047,2352,6821,5240,4987,6337,5289,4943,5918,5057,5888,6864,4912,5888,6773,1417,6215,7394,3259,5860,5731,4539,7379,5000,4816,7603,5708,4595,7857,5935,1428,6231,6092,553,6903,6316,1113,6649,5887,1255,9565,5000,359,9891,5496,519,9838,6277,2225,7584,6568,1984,8564,6628,3218,6761,6455,4310,7576,6415,3362,7630,6255,2238,7064,5823,4849,8847,5000,5004,8817,6554,3321,8655,6615,4421,8701,7019,2183,6120,6001,4089,9371,5788,3140,9636,5000,1309,9802,5680,2356,9801,6513,2049,6732,6811,4693,6538,5000,5002,6772,5921,4677,7073,5000,1515,6199,8389,4920,4044,8393,5624,3892,5880,5926,4952,7661,5053,5065,7781,5678,4012,6748,5734,4036,7604,5110,2965,7589,3981,2908,7647,4730,2178,7690,5851,2032,8004,4158,5364,7408,4160,5924,7849,2923,5047,7742,2475,5118,7285,1357,5620,7202,2015,4947,7140,4254,4209,7197,3266,3868,7164,2370,4296,7780,3860,3923,8392,4118,3986,7798,3340,4137,7975,7022,1237,7671,6982,566,8366,5887,2811,8372,5258,2817,8458,5999,1884,8449,6942,1875,7602,6581,2953,8360,6516,2804,7688,7322,2020,7164,6182,1402,6803,7756,1340,6893,7242,717,6893,6178,725,7900,5769,1264,6657,4760,1180,6893,5113,733,7599,5781,592,8464,719,4079,7812,588,4362,8675,890,3335,8835,1386,3355,8262,619,4864,8296,1127,4701,7628,515,4997,7525,1162,5012,8839,2274,3348,9345,2060,3139,8786,1405,4120,9327,1407,3096,8468,1820,4069,7572,1238,4394,8151,1847,4023,9517,2283,2086,9572,2508,1603,8910,2241,2696,8904,1256,2702,9782,2969,1240,9368,1572,2285,9318,1739,1792,9903,3393,735,9969,3712,461,5919,6659,3357,6244,7149,2142,6792,7762,2238,5000,6726,3500,5899,6802,4059,5864,7484,3277,5000,7308,3605,5000,6934,3858,6738,8516,2311,6815,8662,1331,6508,7677,2995,6510,7088,2937,6251,8563,2287,6248,7856,2215,6935,9602,322,6359,8673,1632,6354,7677,1530,6811,8786,630,5000,5602,5117,5000,5860,4043,5000,5285,5215,5000,5250,6032,5985,5967,4058,6580,1528,6466,6468,655,6618,5000,512,6590,6424,2182,7869,6597,2011,9184,5713,2135,8708,7797,4197,1511,7809,4015,316,7625,4107,2210,6814,4206,1413,8333,4747,1198,8319,4081,1486,8416,4513,388,8411,5135,314,7989,4853,1265,7771,5011,331,7018,1167,3979,6866,2493,3322,6789,4983,2409,7199,3967,3138,7147,5177,3336,6717,3339,2164,6715,2111,2205,6708,3186,1532,6922,3066,2974,6992,3929,2153,5000,5985,616,5000,6368,969,5708,5932,450,5647,5372,252,5000,5356,227,5000,5258,2562,6468,5933,3604,5672,5771,1571,5000,5879,1492,5000,6155,2180,7453,250,5507,6946,487,5977,5524,4606,9427,5000,4995,9349,5000,3571,9724,5000,3752,9734,5000,2407,9935,6555,4755,8947,6778,3954,6739,7148,3249,6047,7086,3811,6035,7462,4735,5828,8220,4031,4878,8199,3594,4617,8269,4865,4886,7579,2175,5596,5755,4528,7197,6790,3011,180,7044,2714,508,5782,362,7418,6572,1444,8857,6555,696,8745,4311,274,3047,4105,3096,82,4122,4943,1228,4047,6143,3219,4240,6047,2352,3179,5240,4987,3136,4912,5888,4082,5057,5888,3663,5289,4943,3227,1417,6215,2606,3259,5860,4269,4539,7379,4292,4595,7857,4065,1428,6231,3908,553,6903,3684,1113,6649,4113,1255,9565,4504,519,9838,3723,2225,7584,3432,1984,8564,3372,3218,6761,3585,3362,7630,3545,4310,7576,3745,2238,7064,4177,4849,8847,3446,3321,8655,3385,4421,8701,2981,2183,6120,4212,3140,9636,3999,4089,9371,4320,2356,9801,3487,2049,6732,3189,4693,6538,4079,4677,7073,1611,4920,4044,1607,5624,3892,4120,5926,4952,2339,5053,5065,3252,5734,4036,2219,5678,4012,2396,5110,2965,2310,5851,2032,2353,4730,2178,2411,3981,2908,1996,4158,5364,2592,4160,5924,2151,2923,5047,2798,2015,4947,2715,1357,5620,2258,2475,5118,2860,4254,4209,2836,2370,4296,2803,3266,3868,2220,3860,3923,2202,3340,4137,1608,4118,3986,2025,7022,1237,2329,6982,566,1634,5887,2811,1551,6942,1875,1542,5999,1884,1628,5258,2817,2398,6581,2953,2312,7322,2020,1640,6516,2804,2836,6182,1402,3107,6178,725,3107,7242,717,3197,7756,1340,2100,5769,1264,2401,5781,592,3107,5113,733,3343,4760,1180,1536,719,4079,1165,1386,3355,1325,890,3335,2188,588,4362,1738,619,4864,2372,515,4997,1704,1127,4701,2475,1162,5012,1161,2274,3348,655,2060,3139,1214,1405,4120,673,1407,3096,1532,1820,4069,2428,1238,4394,1849,1847,4023,483,2283,2086,428,2508,1603,1096,1256,2702,1090,2241,2696,218,2969,1240,632,1572,2285,682,1739,1792,97,3393,735,31,3712,461,4081,6659,3357,3208,7762,2238,3756,7149,2142,4101,6802,4059,4136,7484,3277,3262,8516,2311,3185,8662,1331,3492,7677,2995,3490,7088,2937,3752,7856,2215,3749,8563,2287,3065,9602,322,3646,7677,1530,3641,8673,1632,3189,8786,630,4015,5967,4058,3420,1528,6466,3532,655,6618,3576,2182,7869,3403,2011,9184,4287,2135,8708,2203,4197,1511,2191,4015,316,2375,4107,2210,3186,4206,1413,1667,4747,1198,1589,5135,314,1584,4513,388,1681,4081,1486,2011,4853,1265,2229,5011,331,2982,1167,3979,3134,2493,3322,3211,4983,2409,2801,3967,3138,2853,5177,3336,3292,3186,1532,3285,2111,2205,3283,3339,2164,3078,3066,2974,3008,3929,2153,4292,5932,450,4353,5372,252,3532,5933,3604,4328,5771,1571,2547,250,5507,3054,487,5977,4476,4606,9427,3445,4755,8947,3222,3954,6739,2852,3249,6047,2914,3811,6035,2538,4735,5828,1780,4031,4878,1801,3594,4617,1731,4865,4886,2421,2175,5596,4245,4528,7197,3210,3011,180,2956,2714,508,4218,362,7418,3428,1444,8857,3445,696,8745,2838,2642,1584,3278,1124,2962,3244,1138,2677,2757,907,4421,4136,5363,1832,5000,2131,6802,5000,2291,7798,5000,2127,8710,2738,4706,3944,7162,2642,1584,6722,1124,2962,6756,1138,2677,6820,77,3473,7243,907,4421,5864,5363,1832,7262,4706,3944],"i":[2,3,4,7,8,9,7,9,10,13,14,15,16,11,17,19,20,21,24,25,26,16,11,32,30,33,34,15,14,29,38,10,9,9,39,40,9,40,38,45,46,47,48,49,50,48,50,51,52,53,12,54,55,56,54,56,57,58,59,60,61,62,63,66,67,68,66,68,69,70,71,69,70,69,72,48,70,72,48,72,51,73,74,75,73,75,76,77,78,79,77,79,80,64,77,80,64,80,65,81,82,83,81,83,84,85,86,87,91,92,90,93,91,90,93,90,89,94,95,89,94,89,84,84,89,98,84,98,99,84,83,99,84,99,92,101,102,96,105,106,107,110,111,112,110,112,109,115,116,107,110,115,113,110,117,118,118,117,120,118,120,121,107,106,121,107,121,74,107,74,114,114,119,122,123,124,125,44,9,8,109,127,5,127,124,108,127,108,105,124,127,109,22,27,37,22,37,131,22,23,133,136,134,137,138,139,140,138,140,141,142,138,141,142,141,143,134,142,143,144,145,60,147,148,47,147,47,58,137,149,150,137,150,151,152,59,60,152,60,145,136,49,147,136,147,153,136,50,146,136,146,147,153,137,146,6,4,3,6,3,159,6,160,47,6,47,146,6,5,163,161,156,155,162,154,158,164,88,56,164,56,165,88,60,57,56,11,165,168,169,170,54,179,56,24,172,25,173,32,11,173,11,12,172,53,175,38,172,25,40,39,180,182,137,151,165,11,129,37,11,128,187,188,3,191,192,193,191,193,194,197,198,14,199,200,195,202,203,20,206,207,208,199,213,195,211,214,215,198,29,14,192,218,219,219,39,193,219,193,192,223,224,225,226,227,228,226,228,229,230,196,231,232,233,234,232,234,235,236,237,238,239,240,241,244,245,246,244,246,247,248,249,245,248,245,250,226,227,249,226,249,248,251,252,253,251,253,254,255,256,257,255,257,258,242,243,256,242,256,255,259,260,261,259,261,262,263,264,265,269,268,270,271,267,268,271,268,269,272,260,267,272,267,273,260,276,277,260,277,267,260,270,276,260,276,261,279,274,280,283,284,285,287,286,112,287,112,111,290,284,291,287,288,290,287,292,293,292,295,296,292,296,293,284,254,295,284,295,285,284,289,254,289,297,294,222,194,193,286,189,298,298,283,108,298,108,124,124,286,298,204,301,217,204,217,209,204,303,205,306,307,304,308,309,310,308,310,311,312,313,309,312,309,308,304,313,312,314,237,315,317,236,224,317,224,318,307,319,320,307,320,321,322,315,237,322,237,238,306,323,317,306,317,229,306,317,316,306,316,228,323,316,307,190,159,3,190,3,188,190,316,224,190,224,326,190,163,189,327,155,324,328,329,234,328,234,266,266,233,237,234,329,195,232,234,339,206,208,332,333,196,195,333,195,213,332,335,231,218,332,208,219,340,39,342,319,307,329,300,195,217,299,195,302,344,205,205,301,204,200,201,299,200,299,300,299,201,199,199,201,200,300,299,329,329,299,195,307,319,346,258,307,319,341,307,258,39,126,193,332,208,340,332,340,219,218,332,219,192,335,218,335,332,218,333,196,231,213,196,333,333,213,217,333,217,206,213,195,217,231,335,196,336,337,235,336,235,232,230,223,338,231,335,223,231,223,230,339,234,196,333,334,231,231,334,332,333,206,332,333,332,334,167,169,168,215,331,212,330,168,169,330,169,167,215,214,168,215,168,330,214,216,170,214,170,168,210,330,167,210,167,29,331,215,330,331,330,210,272,264,262,266,237,272,266,234,233,264,328,266,272,237,349,272,349,264,237,314,349,162,327,325,162,325,158,162,154,155,327,162,155,327,190,162,190,163,162,327,324,325,350,327,190,327,162,163,327,163,190,189,224,298,189,326,224,190,326,189,350,188,190,188,316,190,189,298,190,298,124,159,298,159,190,188,258,316,154,324,155,307,323,306,306,228,323,228,316,323,323,322,238,323,238,317,321,322,323,321,320,315,321,315,322,323,307,321,317,318,316,238,236,317,316,258,307,318,224,316,347,314,315,347,315,320,304,305,313,304,306,311,312,306,304,308,228,306,308,306,312,311,306,228,311,228,308,311,310,305,311,305,304,199,209,217,199,217,213,41,351,209,41,209,199,351,352,204,351,204,209,303,202,205,353,35,202,353,202,303,35,20,202,352,353,303,352,303,204,202,302,205,199,200,130,199,130,41,199,299,200,195,299,199,124,112,286,124,108,112,124,298,222,298,189,283,298,224,194,298,194,222,222,193,126,222,123,124,222,126,123,126,125,123,289,297,254,295,289,296,295,254,289,288,289,284,285,295,292,189,283,287,283,285,292,283,292,287,287,293,288,283,290,291,287,290,283,290,288,284,293,296,289,293,289,288,283,286,287,283,189,286,287,111,108,287,108,283,111,112,108,291,284,283,275,278,274,268,274,279,268,279,270,270,279,276,276,274,277,276,279,274,279,280,275,279,275,274,274,275,280,277,274,268,262,272,273,262,261,260,262,260,272,266,271,269,266,269,265,272,273,271,272,271,266,273,267,271,265,269,263,267,277,268,265,264,266,264,259,262,263,269,259,263,259,264,269,270,260,269,260,259,245,242,255,245,255,246,227,255,258,227,258,228,246,255,227,227,251,254,227,254,249,228,258,251,228,251,227,258,257,252,258,252,251,354,226,248,354,248,224,238,229,226,238,226,354,229,228,227,229,227,226,225,248,250,225,250,221,224,248,225,220,244,247,220,247,241,221,250,244,221,244,220,250,245,244,249,242,245,249,254,242,254,253,243,254,243,242,238,237,240,238,240,239,354,236,238,224,236,354,241,232,235,241,235,337,241,240,232,240,237,233,240,233,232,336,230,338,336,232,230,232,339,196,232,196,230,239,226,229,239,229,238,241,247,226,241,226,239,247,246,227,247,227,226,220,223,225,220,225,221,338,223,220,337,336,220,337,220,241,336,338,220,217,301,207,302,202,216,302,216,214,216,202,35,216,35,170,211,215,212,205,302,214,205,214,211,212,331,210,207,211,212,207,212,208,301,211,207,301,205,211,198,210,29,208,212,210,208,210,198,217,207,206,340,197,14,340,14,39,208,197,340,208,198,197,195,196,234,224,191,194,224,223,191,223,335,192,223,192,191,341,258,188,132,23,184,23,22,131,17,128,18,17,129,128,128,16,18,16,17,18,129,165,128,165,11,128,137,151,355,150,356,357,78,151,137,181,78,137,39,9,126,172,40,180,172,180,25,175,38,172,10,38,175,38,40,172,32,173,12,173,53,12,173,24,37,173,37,32,32,37,11,53,12,175,176,54,55,176,55,177,53,52,45,53,45,175,52,178,45,179,12,56,173,53,174,53,172,174,173,174,172,173,172,24,33,31,171,34,168,170,34,170,36,33,166,168,33,168,34,166,167,169,166,169,168,171,28,166,171,166,33,28,29,167,28,167,166,94,82,87,88,57,56,88,94,60,87,88,164,60,359,144,94,87,359,94,359,60,162,158,157,162,157,161,6,162,163,6,161,162,161,155,162,161,157,156,161,6,163,161,163,162,360,6,161,5,127,47,5,47,160,4,6,146,360,6,4,6,5,160,127,6,159,127,159,124,5,6,127,4,146,78,154,155,156,137,136,153,50,153,146,136,153,50,149,152,145,149,145,150,149,153,152,153,147,59,153,59,152,153,149,137,59,147,58,147,146,148,148,146,47,146,137,78,356,150,145,356,145,144,134,143,135,134,139,136,138,142,136,138,136,50,142,134,136,139,138,50,139,50,136,139,134,135,139,135,140,41,16,27,41,27,351,16,32,37,16,37,27,351,27,22,351,22,352,35,19,20,353,133,19,353,19,35,133,23,19,352,22,133,352,133,353,19,23,132,16,41,130,16,130,17,16,17,128,11,16,128,124,109,112,124,44,127,127,105,5,127,44,8,127,8,47,44,126,9,44,123,126,44,124,123,114,74,122,121,114,74,121,120,114,113,107,114,106,118,121,105,110,118,105,118,106,5,105,110,110,113,117,115,107,113,110,105,115,105,116,115,117,113,114,117,114,120,105,110,109,105,109,5,110,105,108,110,108,111,116,105,107,97,96,100,90,92,101,90,101,96,92,99,101,101,96,97,101,97,102,99,96,101,99,98,96,96,102,97,98,90,96,82,94,84,82,84,83,82,94,95,95,93,89,94,88,93,94,93,95,88,86,91,88,91,93,86,85,91,89,90,98,86,88,87,91,81,84,91,84,92,85,87,81,85,81,91,87,82,81,69,68,77,69,77,64,68,51,77,51,50,78,51,78,77,78,73,76,78,76,79,50,51,73,50,73,78,51,72,74,51,74,73,49,48,51,49,51,50,59,361,48,59,48,49,361,47,70,361,70,48,47,46,70,46,43,71,46,71,70,71,66,69,43,42,66,43,66,71,42,62,67,42,67,66,74,64,65,74,65,75,72,64,74,72,69,64,59,61,63,59,63,60,47,361,58,361,59,58,63,54,57,63,57,60,62,54,63,62,177,55,62,55,54,54,52,12,54,12,179,176,52,54,176,178,52,67,48,51,67,51,68,62,61,48,62,48,67,61,59,49,61,49,48,178,42,45,42,43,46,42,46,45,176,42,178,177,62,42,177,42,176,37,26,131,132,34,36,132,36,19,36,170,35,36,35,19,23,30,34,23,34,132,30,31,33,31,28,171,131,30,23,131,26,30,26,25,31,26,31,30,25,15,28,25,28,31,15,29,28,37,24,26,25,13,15,25,180,13,180,39,14,180,14,13,11,56,12,45,7,10,45,10,175,47,7,45,47,8,7,181,4,78]},{"p":[5483,293,3028,5895,3096,82,4444,4822,1096,5667,4846,1121,5701,5854,3052,5616,6377,2213,6669,5715,4172,5981,4942,5844,7204,4440,5920,7005,1712,6022,7200,3222,6010,5728,4611,7178,4595,4699,7160,4639,4754,8039,5722,4631,8020,6374,876,6604,7132,756,5747,5995,532,6959,5439,530,9828,5652,1912,9682,6464,2078,8137,6636,3261,6763,6761,4170,6814,6444,4385,7982,6103,2309,7177,4475,4666,9262,5635,4599,9297,6515,3375,8117,6498,4438,8970,5879,1561,6153,6474,2020,6835,5136,5026,9059,6431,3192,9031,5589,3226,9688,4600,585,9820,6081,2310,7823,5763,5502,5554,5000,5094,6503,5365,1168,6242,8323,4387,4217,8093,5511,4161,5650,5811,4233,7305,5190,5031,7866,4249,2924,7329,4079,2922,7113,5577,1893,8020,5683,1728,7974,4465,5359,7856,3249,5371,7925,3421,4388,7710,2461,5353,7240,1855,4624,7170,4367,4143,7161,2936,4178,8122,7109,1755,7982,6889,871,7126,7222,671,8323,5516,3277,8107,6538,2854,6607,5613,3171,6789,7057,2972,6730,7346,1878,7050,5616,699,8038,5633,563,7870,754,4590,8600,877,3545,8967,1080,3067,7785,574,5267,9178,1941,3124,8786,1599,4118,8786,1017,4124,7909,1451,4398,8606,1947,3538,9456,2078,2021,9650,2740,1597,9890,3317,820,9946,3753,457,5796,6826,3424,5814,6629,4133,6710,8200,1904,6079,8122,2829,6644,8276,2691,6211,7804,2432,6901,9422,474,6734,8345,990,4396,5790,4227,4285,5489,5533,4561,1561,6153,6571,1844,8952,7983,4424,700,7832,4222,1988,7104,4357,1947,6787,923,3149,6866,2493,3322,7361,832,4553,6439,4444,1010,6747,3257,1820,6715,2111,2205,7093,3459,3127,5583,5616,548,5343,6335,667,4334,5817,3027,5649,5703,1774,6873,3124,494,5775,295,7507,6576,954,8838,6546,631,8714,4311,274,3047,4105,3096,82,4384,6377,2213,3331,5715,4172,2796,4440,5920,4019,4942,5844,2995,1712,6022,2800,3222,6010,3626,876,6604,2868,756,5747,3976,530,6972,4466,1921,9664,3536,2078,8137,3364,3261,6763,3556,4385,7982,3239,4170,6814,4086,2268,7104,3485,3375,8117,3502,4438,8970,3526,2020,6835,4864,5026,9059,3569,3192,9031,4460,3259,9690,4125,2294,7906,4270,1168,6242,1677,4387,4217,1907,5511,4161,2695,5190,5031,2134,4249,2924,1980,5683,1728,2887,5577,1893,2671,4079,2922,2026,4465,5359,2144,3249,5371,2075,3421,4388,2760,1855,4624,2290,2461,5353,2830,4367,4143,2839,2936,4178,1878,7109,1755,2874,7222,671,2018,6889,871,1677,5516,3277,1893,6538,2854,3393,5613,3171,3270,7346,1878,3211,7057,2972,2950,5616,699,1962,5633,563,2130,754,4590,1033,1080,3067,1400,877,3545,2215,574,5267,822,1941,3124,1214,1599,4118,1214,1017,4124,2091,1451,4398,1394,1947,3538,544,2078,2021,350,2740,1597,110,3317,820,54,3753,457,4204,6826,3424,4186,6629,4133,3290,8200,1904,3921,8122,2829,3356,8276,2691,3789,7804,2432,3099,9422,474,3266,8345,990,3429,1844,8952,2017,4424,700,2168,4222,1988,2896,4357,1947,3221,1134,3068,2639,832,4553,3134,2493,3322,3561,4444,1010,3253,3257,1820,3285,2111,2205,2907,3459,3127,4417,5616,548,4657,6335,667,4351,5703,1774,3127,3124,494,4225,295,7507,3424,954,8838,3454,631,8714],"i":[1,2,3,6,7,8,11,12,13,11,13,14,21,22,23,14,13,25,14,25,26,27,23,28,29,9,30,29,30,24,32,28,33,19,34,18,22,8,36,36,37,11,36,11,22,40,6,42,43,44,45,43,45,46,49,50,9,49,9,51,54,55,56,57,46,54,59,60,61,59,61,45,45,61,56,45,56,62,46,45,62,64,65,66,69,70,68,71,69,68,64,71,72,77,5,61,77,80,82,36,41,85,36,85,86,36,37,7,41,36,7,41,7,6,78,4,77,30,15,9,35,20,88,35,88,19,92,93,53,92,53,94,91,95,59,44,59,6,44,6,52,98,53,93,4,3,2,4,2,101,4,102,99,102,4,5,102,99,100,102,100,5,48,47,8,48,8,10,47,39,40,48,9,50,110,111,112,120,121,122,124,125,121,87,123,126,87,126,113,128,129,125,118,34,18,111,122,12,12,37,86,12,86,111,131,117,17,131,17,38,133,134,110,135,136,137,135,137,138,141,142,113,141,113,143,146,147,148,149,146,136,151,137,152,151,152,153,137,154,147,137,147,152,136,154,137,156,157,158,161,160,162,163,160,161,156,164,163,169,152,109,169,174,172,86,112,37,85,110,112,85,112,86,170,169,101,126,113,115,130,118,177,130,177,119,181,182,145,181,145,183,180,151,184,138,144,110,138,110,151,187,183,145,101,188,190,190,109,101,190,109,189,190,189,188,140,114,111,140,111,139,139,133,132,140,143,113,130,119,126,130,126,123,115,113,116,184,191,185,86,112,111,114,113,126,114,126,120,141,143,140,139,132,141,139,141,140,113,114,140,111,120,122,114,120,111,129,25,125,163,182,156,159,116,182,159,182,156,116,142,182,116,113,142,142,145,182,109,190,188,109,188,189,151,101,190,151,110,85,151,85,101,190,188,137,190,137,151,137,151,110,188,2,151,188,151,137,101,2,188,2,184,151,135,138,180,135,180,179,179,138,135,180,185,138,180,138,179,185,187,138,185,186,183,185,183,187,180,184,185,138,151,180,187,145,144,187,144,138,181,183,186,34,118,177,85,101,170,110,101,85,170,101,110,85,170,110,171,175,176,171,176,152,174,171,172,109,152,171,109,171,174,169,109,174,169,172,173,169,173,153,173,171,153,172,171,173,153,171,152,153,152,169,165,167,166,160,165,157,158,157,160,158,160,164,156,158,164,163,164,160,156,161,162,163,161,156,162,160,157,162,157,156,146,148,155,146,155,136,155,154,136,144,151,153,144,153,110,145,138,151,145,151,144,138,137,151,133,150,149,110,153,150,110,150,133,153,152,146,153,146,150,150,146,149,152,147,146,145,141,132,149,132,133,135,132,149,132,141,143,141,145,142,132,135,138,132,138,145,149,136,135,139,111,134,139,134,133,87,131,38,113,116,131,113,131,87,116,115,117,116,117,131,120,124,121,126,124,120,126,119,124,177,118,129,124,128,125,119,177,128,119,128,124,177,129,128,121,125,25,121,25,13,126,115,116,126,116,113,122,121,13,122,13,12,134,111,110,191,184,2,35,24,30,35,30,20,15,16,9,95,96,103,11,37,12,36,8,7,10,21,30,10,30,9,49,48,50,47,48,49,47,49,39,9,48,10,8,22,21,10,8,21,25,26,31,25,129,33,25,33,26,129,118,19,129,19,33,33,28,26,71,64,94,67,64,94,67,94,16,16,51,9,16,94,51,51,94,53,5,100,99,5,99,102,59,4,102,59,4,41,59,41,6,102,59,45,102,45,99,99,45,59,99,59,3,45,59,6,4,99,3,41,4,101,41,101,85,3,59,95,43,90,91,43,91,44,96,44,98,91,90,44,91,44,96,90,43,44,96,98,93,96,93,97,91,96,95,98,44,52,98,52,53,44,91,59,92,97,93,123,24,35,123,35,130,118,19,18,130,35,19,130,19,118,18,88,19,41,78,4,6,41,4,78,6,4,41,6,78,36,86,37,79,84,83,79,61,84,5,82,79,5,79,61,82,80,79,77,82,5,77,81,80,81,60,79,77,60,81,80,81,79,60,77,61,60,61,79,73,74,75,68,66,73,65,72,68,65,68,66,64,72,65,71,68,72,71,64,69,64,70,69,70,64,66,70,66,68,54,46,63,54,63,55,63,46,62,44,59,45,53,52,59,53,59,44,52,6,60,52,60,59,60,58,54,60,54,61,6,40,58,6,58,60,40,57,58,58,57,54,61,54,56,53,39,49,43,57,39,57,40,39,49,51,53,39,49,50,57,43,46,39,53,44,39,44,43,47,40,42,47,42,8,16,38,17,16,17,15,9,29,38,9,38,16,29,87,38,30,27,20,30,21,27,21,23,27,88,33,19,19,118,34,88,32,33,20,27,32,20,32,88,27,28,32,87,29,24,87,24,123,23,14,26,23,26,28,30,9,16,30,16,15,22,11,14,22,14,23,42,6,8,103,3,95]},{"p":[5000,285,3036,5000,3096,82,5000,5407,1006,6428,6862,3069,5000,6587,3024,6954,5114,5083,6423,1184,6617,7429,809,5087,7464,3098,5277,5000,4847,6843,5000,718,9774,6528,2128,8435,6435,2406,7184,6680,4288,6975,5000,4790,9108,6410,4434,8924,5000,648,6975,5000,2713,9517,8252,4641,4807,8350,4929,3537,5000,5715,4720,5000,6439,4301,7022,5131,3061,7077,4665,1295,7174,3367,2708,7011,7097,1186,8264,6740,1475,8263,4760,994,8360,6516,2804,8306,998,4544,9112,1454,2979,9096,2397,2847,9764,3092,1108,9427,1840,1808,6657,8427,2297,6847,9119,718,6175,6381,4336,5000,5715,3210,6557,1567,8705,5000,2290,7213,7032,3415,1193,6815,1097,2972,5000,6216,936,8234,3692,4690,3572,6862,3069,3046,5114,5083,3577,1184,6617,2536,3098,5277,2571,809,5087,3472,2128,8435,3565,2406,7184,3320,4288,6975,3590,4434,8924,1748,4641,4807,1650,4929,3537,2978,5131,3061,2923,4665,1295,2826,3367,2708,2989,7097,1186,1736,6740,1475,1737,4760,994,1640,6516,2804,1694,998,4544,888,1454,2979,904,2397,2847,236,3092,1108,573,1840,1808,3343,8427,2297,3153,9119,718,3825,6381,4336,3443,1567,8705,2968,3415,1193,3186,1301,2872,1766,3692,4690],"i":[6,7,8,11,15,17,12,13,15,13,5,9,8,18,5,24,19,8,19,27,26,3,28,26,3,26,25,29,31,30,30,31,32,4,34,3,25,34,35,34,3,25,36,5,22,21,36,3,21,3,4,16,12,39,23,40,24,41,24,8,41,8,7,12,5,13,46,47,48,49,17,52,50,52,51,45,51,9,47,45,53,57,47,54,54,59,60,44,58,59,44,59,61,62,63,64,63,65,64,4,44,67,58,68,67,67,58,44,69,55,45,21,4,44,21,44,69,16,39,50,56,57,71,72,48,47,72,47,57,50,51,45,71,72,57,45,47,50,47,46,50,17,14,52,4,2,42,37,4,42,37,42,2,2,4,37,55,37,2,55,2,56,44,37,55,44,4,37,55,45,20,55,20,37,2,42,58,57,47,45,57,45,55,60,56,71,71,57,64,71,64,65,60,54,56,54,55,56,65,64,54,65,54,60,64,57,55,64,55,54,65,60,71,16,50,46,17,10,49,39,17,49,39,49,50,10,70,49,37,4,21,20,37,21,55,44,4,55,4,37,45,55,37,45,37,20,69,44,55,45,9,20,63,65,66,60,59,56,59,58,56,55,56,58,55,58,44,55,44,61,55,61,54,61,59,54,55,57,54,54,45,55,55,45,47,55,47,57,54,47,73,73,47,53,53,45,54,45,20,21,45,21,69,73,53,54,51,52,14,51,14,9,49,70,17,70,10,17,50,49,52,71,56,2,40,24,41,5,12,8,8,12,6,17,15,14,3,37,4,3,22,37,22,23,2,22,2,37,22,37,20,22,20,5,2,25,42,24,22,5,24,5,8,27,40,23,40,32,31,40,31,24,19,23,22,27,23,19,31,19,22,31,22,24,32,27,19,32,19,31,32,40,27,16,6,12,17,11,10,39,12,11,39,11,17,10,38,11,22,37,4,22,4,3,5,20,37,5,37,22,36,22,3,5,20,9,30,33,32,26,23,25,27,23,26,22,3,25,22,25,23,22,19,28,22,28,3,28,19,26,22,19,24,19,22,5,22,24,8,22,8,5,19,43,8,43,18,8,18,19,5,5,36,21,5,21,20,43,19,18,13,9,14,13,14,15,38,17,10,11,17,38,12,15,11,40,2,23]}]},"dragonMandible":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":4638,"sourceBounds":[[-0.7773289680480957,7.536953449249268,6.418157577514648],[0.8693999648094177,8.742032051086426,9.411358833312988]],"lods":[{"p":[6819,6989,2351,8639,7337,2337,8656,6986,3209,6828,6290,3232,6743,7824,1277,8352,7961,1078,8621,7688,1466,7752,4696,4273,7860,5178,3894,8048,5214,3948,6911,3339,5537,7242,3776,4839,7105,3338,5557,6406,4804,7861,6538,4891,7371,6469,4816,7222,6209,3717,4582,7159,3342,4860,6080,3342,4851,5680,1513,6492,6360,1816,6488,6104,1351,6918,5543,605,6917,5948,2881,5459,6897,2881,5459,6634,2421,6059,5817,2421,6068,6256,6016,6988,5986,7319,6670,5955,6899,6505,6212,5857,6864,6004,7656,6000,6273,8416,5343,6012,7843,5398,5984,7371,5952,8212,6128,3652,8579,7056,3401,5699,1601,7467,6398,1904,7467,6711,2598,8017,5855,2598,8017,6562,7464,5976,6589,7065,6703,6755,7466,6001,5175,4141,9496,5117,3320,8830,5652,3248,8749,6206,3031,8505,6362,4196,8930,6164,4232,9333,6654,4057,8739,6642,5567,3508,8283,5915,3497,7910,4843,3784,6455,4843,3784,6367,4280,4181,7705,4290,4239,6315,8681,5399,6755,9005,4926,6579,2307,6528,6711,2830,6133,6113,3837,9138,6001,3772,8980,6246,7874,6291,6296,7292,6790,6641,6212,7211,6741,4905,7834,7059,5095,7525,6384,4806,8349,6586,4824,8563,6652,4920,8214,5230,4927,9851,6170,4872,9153,5664,4923,9759,6733,9058,5236,6532,8307,5436,5692,8353,5192,5000,8282,5223,5000,7704,5461,5506,7773,5429,5246,7334,5972,5000,6939,6497,5478,6919,6501,5662,4671,7671,5000,4682,7688,5000,4498,8152,5590,4501,8119,5606,5880,6862,5000,5902,6860,5000,4866,7224,5734,4841,7223,5202,4550,8679,5263,4649,9354,5878,4669,8788,8817,8155,2460,8790,8141,3151,9233,9932,1819,9445,8420,1863,9310,8516,1948,9097,8634,2057,9427,8432,2539,9183,8683,3185,9186,8684,2561,6179,8076,274,7358,8076,271,8083,8234,690,6541,8234,695,8451,9304,3663,6393,2239,6524,6507,7683,6019,6884,3110,5496,6451,2159,7455,6779,2827,7990,6384,3389,8468,5878,3796,8959,7091,4610,7432,5883,4084,9288,6630,4249,8478,7418,6371,4928,7112,8582,5113,6677,7921,5387,7073,5864,5196,6930,5402,5779,6787,4941,6363,6806,4037,6763,6823,5785,6999,6825,3133,7163,6884,3113,7898,7020,4296,7962,6935,3517,8238,6552,3693,8728,7869,7363,4410,7631,9241,4856,7762,6879,4661,6592,2391,7441,6250,1756,6917,7081,2976,7968,6585,3329,8487,7398,4164,4671,7583,4161,4714,6838,4378,7950,6407,6281,7136,5251,5200,9868,6258,8141,6089,6258,7618,6723,6258,8352,5759,6284,8764,5742,6446,5878,7252,6715,5785,7323,6601,6768,6965,6371,6813,6955,5851,4911,9330,6231,4884,8810,6632,5154,8169,6780,5325,7466,6756,5156,7719,6549,6802,7297,6425,6739,7111,5685,5193,9672,5704,5832,9619,5875,5156,9341,5941,5766,9237,6731,5798,7728,6303,5166,8723,6468,5196,8308,6111,5220,9072,6338,5766,8688,6251,8736,6348,6226,8738,6557,6051,5829,9122,5251,5794,9859,6422,7206,7227,6480,5691,8324,6557,5834,8269,6519,7063,7375,6313,7797,7116,6701,6158,7704,6225,8255,6633,5686,6002,9648,5251,6022,9855,3181,6989,2351,3172,6290,3232,1344,6986,3209,1361,7337,2337,3257,7824,1277,1379,7688,1466,1648,7961,1078,2248,4696,4273,1952,5214,3948,2140,5178,3894,3089,3339,5537,2895,3338,5557,2758,3776,4839,3594,4804,7861,3531,4816,7222,3462,4891,7371,3791,3717,4582,3920,3342,4851,2841,3342,4860,4320,1513,6492,4457,605,6917,3896,1351,6918,3640,1816,6488,4052,2881,5459,4183,2421,6068,3366,2421,6059,3103,2881,5459,3744,6016,6988,3788,5857,6864,4045,6899,6505,4014,7319,6670,3996,7656,6000,4016,7371,5952,3988,7843,5398,3727,8416,5343,1788,6128,3652,1421,7056,3401,4301,1601,7467,4145,2598,8017,3289,2598,8017,3602,1904,7467,3438,7464,5976,3245,7466,6001,3411,7065,6703,4649,4141,9496,4649,3465,8993,4348,3248,8749,3794,3031,8505,3638,4196,8930,3346,4057,8739,3836,4232,9333,3358,5567,3508,3545,4843,3784,2090,4843,3784,1717,5915,3497,3633,4280,4181,2295,4290,4239,3685,8681,5399,3245,9005,4926,3421,2307,6528,3289,2830,6133,3887,3837,9138,3999,3772,8980,3754,7874,6291,3704,7292,6790,3359,6212,7211,2941,5095,7525,3259,4905,7834,3348,4920,8214,3414,4824,8563,3616,4806,8349,4738,4941,9851,3830,4872,9153,4336,4923,9759,3267,9058,5236,3468,8307,5436,4308,8353,5192,4494,7773,5429,4508,7346,5965,4522,6919,6501,4338,4671,7671,4410,4501,8119,4394,5880,6862,4266,4841,7223,4596,4551,8671,4649,4649,9354,4122,4669,8788,1183,8155,2460,1210,8141,3151,767,9932,1819,690,8516,1948,555,8420,1863,903,8634,2057,573,8432,2539,814,8684,2561,817,8683,3185,3821,8076,274,3459,8234,695,1917,8234,690,2642,8076,271,1549,9304,3663,3607,2239,6524,3493,7683,6019,3116,3110,5496,3549,2159,7455,3221,2827,7990,3616,3389,8468,4122,3796,8959,2909,4610,7432,4117,4084,9288,3370,4249,8478,2582,6371,4928,2927,5864,5196,3323,7921,5387,2888,8582,5113,3070,5402,5779,3213,4941,6363,3194,4037,6763,3175,3133,7163,3177,5785,6999,3116,3113,7898,3065,3517,8238,2980,4296,7962,3448,3693,8728,2131,7363,4410,2238,6879,4661,2369,9241,4856,3408,2391,7441,3750,1756,6917,3415,3329,8487,2919,2976,7968,2602,4164,4671,2417,4161,4714,3162,4378,7950,3593,6281,7136,4749,5200,9868,3742,8141,6089,3742,7618,6723,3742,8352,5759,3716,8764,5742,3554,5878,7252,3285,5785,7323,3399,6768,6965,3629,6813,6955,4149,4911,9330,3769,4884,8810,3368,5154,8169,3220,5325,7466,3244,5156,7719,3451,6802,7297,3575,6739,7111,4315,5193,9672,4296,5832,9619,4059,5766,9237,4125,5156,9341,3269,5798,7728,3697,5166,8723,3532,5196,8308,3889,5220,9072,3662,5766,8688,3749,8736,6348,3774,8738,6557,3949,5829,9122,4749,5794,9859,3578,7206,7227,3520,5691,8324,3443,5834,8269,3481,7063,7375,3687,7797,7116,3299,6158,7704,3775,8255,6633,4314,6002,9648,4749,6022,9855,3628,9040,5836,3271,8867,5279,3495,8185,5758,3962,4821,9500,1555,7094,3395,1447,9187,3750,2560,9341,4852,2025,7847,4160,2205,9860,4620,1711,8512,3964,1831,7974,0,5000,8076,277,5000,8234,699,969,9017,3129,1004,8974,2583,592,8410,3289,420,8325,1779,413,10000,1772,733,9718,2908,1223,9291,3264,1156,8170,1769,4123,8933,4955,3504,9146,5133,0,8975,2508,129,8924,3174,5000,4843,3784,5000,4280,4181,5000,5594,3255,5000,5218,3520,5000,2598,8017,5000,0,6917,5000,1299,7467,5000,3342,4843,5000,2881,5459,5000,2421,6076,5000,1211,6497,5000,3717,4578,5000,7824,1281,5000,6641,2365,6372,9040,5836,6729,8867,5279,6505,8185,5758,6038,4821,9500,8553,9187,3750,8445,7094,3395,7440,9341,4852,7975,7847,4160,7795,9860,4620,8289,8512,3964,8169,7974,0,8996,8974,2583,9031,9017,3129,9580,8325,1779,9408,8410,3289,9587,10000,1772,9267,9718,2908,8777,9291,3264,8844,8170,1769,5877,8933,4955,6496,9146,5133,9871,8924,3174,10000,8975,2508],"i":[0,1,2,0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,11,17,16,17,18,19,20,21,19,21,22,23,24,25,23,25,26,27,28,29,27,29,30,31,32,33,31,33,34,37,38,39,37,39,40,41,42,43,48,49,50,51,52,53,51,53,54,57,58,32,65,66,67,66,68,69,66,69,70,74,32,75,76,77,78,76,78,79,80,81,82,83,84,85,83,85,86,87,88,89,87,89,90,94,95,2,94,2,1,96,97,98,100,101,102,103,104,105,103,105,106,107,36,2,108,21,20,109,75,63,110,60,25,110,25,24,111,112,39,111,39,38,113,114,46,113,46,47,66,115,67,66,67,70,49,117,69,49,69,72,35,8,53,35,53,52,118,119,120,118,120,121,122,43,42,122,42,123,124,125,115,124,115,126,127,128,50,127,50,129,130,50,49,130,49,61,131,132,133,113,127,136,113,136,137,138,7,139,140,117,50,140,50,128,145,57,146,42,144,64,154,155,148,63,64,144,145,32,57,65,149,156,158,160,161,158,161,159,152,69,163,152,163,165,157,65,156,64,171,175,64,144,175,162,65,176,143,177,167,157,156,171,180,181,182,180,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,196,198,192,199,200,201,199,201,202,203,204,205,203,205,206,207,208,209,207,209,210,211,212,213,211,213,214,217,218,219,217,219,220,221,222,223,224,225,45,224,45,44,228,229,230,231,232,233,231,233,234,237,214,238,245,246,247,247,248,249,247,249,250,254,255,214,256,257,78,256,78,77,258,259,81,258,81,80,260,261,85,260,85,84,262,263,89,262,89,88,264,265,92,264,92,91,267,183,182,267,182,268,269,270,271,273,274,275,276,277,278,276,278,279,280,182,216,281,202,201,282,243,255,283,206,205,283,205,240,284,220,219,284,219,285,286,227,226,286,226,287,247,248,246,247,246,288,230,252,249,230,249,290,215,234,233,215,233,189,291,292,293,291,293,294,295,296,223,295,223,222,297,298,288,297,288,299,300,301,229,300,229,302,303,241,230,303,230,229,304,305,306,286,309,310,286,310,300,311,312,187,313,302,229,313,229,290,318,319,237,223,244,317,327,321,328,243,317,244,318,237,214,245,329,322,331,332,333,331,333,334,325,336,249,325,338,336,330,329,245,244,348,344,244,348,317,335,349,245,316,340,350,330,344,329,344,347,329,317,350,316,317,316,243,334,333,342,334,342,338,243,316,350,243,350,317,321,335,245,328,335,321,336,338,334,338,342,333,338,333,334,337,345,346,337,346,326,326,346,345,326,345,337,314,330,245,316,340,319,316,319,318,340,353,319,340,341,350,324,334,252,334,338,252,252,338,325,325,336,334,325,334,324,253,331,334,253,334,324,324,334,331,324,331,253,250,337,326,250,326,248,334,333,332,334,332,331,249,325,250,322,323,244,322,329,330,322,330,323,323,330,314,255,214,237,355,318,214,355,214,255,243,316,318,243,318,355,247,328,246,248,247,328,193,328,247,252,325,249,210,244,317,243,244,210,246,321,327,246,328,321,320,321,327,247,248,193,250,248,249,193,248,250,253,324,356,255,237,354,324,252,356,266,325,324,322,244,223,320,314,245,320,245,321,288,302,313,192,312,311,287,242,286,242,241,309,242,309,286,357,216,358,244,223,299,300,310,307,360,304,361,188,187,304,188,304,360,187,305,304,216,215,362,216,362,358,215,188,360,215,360,362,301,303,229,310,309,303,310,303,301,309,241,303,298,300,302,298,302,288,308,307,300,308,300,298,307,310,301,307,301,300,296,297,299,296,299,223,240,239,297,240,297,296,239,308,298,239,298,297,292,295,222,292,222,293,192,191,295,192,295,292,191,240,296,191,296,295,305,291,294,305,294,306,187,312,291,187,291,305,312,192,292,312,292,291,294,354,359,293,255,354,293,354,294,189,233,236,189,236,187,357,216,215,216,182,234,216,234,215,228,230,290,253,252,230,289,253,230,287,226,289,313,247,288,290,247,313,290,249,248,290,248,247,300,285,286,285,219,227,285,227,286,299,245,244,288,245,299,288,246,245,307,284,285,307,285,300,308,201,284,308,284,307,201,220,284,190,283,240,192,283,190,192,198,206,192,206,283,221,282,255,221,255,293,244,282,221,244,243,282,281,201,308,240,205,202,240,202,281,187,236,192,187,192,311,280,216,357,279,278,363,364,365,277,364,277,276,274,366,275,270,272,274,272,367,274,273,275,368,369,271,273,271,270,274,271,274,273,269,272,270,370,271,369,368,275,371,268,182,372,367,267,268,272,373,267,272,267,367,373,185,183,373,183,267,269,373,272,324,266,250,251,265,266,251,266,324,71,92,265,71,265,251,261,264,91,261,91,85,250,266,264,250,264,261,266,265,264,259,262,88,259,88,81,209,208,262,209,262,259,208,194,263,208,263,262,263,260,84,263,84,89,194,193,260,194,260,263,193,250,261,193,261,260,257,258,80,257,80,78,213,212,258,213,258,257,212,209,259,212,259,258,374,256,77,238,214,256,214,213,257,214,257,256,324,252,253,324,253,251,250,252,324,250,249,252,193,247,250,314,245,247,210,244,245,210,245,314,214,255,243,369,273,376,273,368,377,289,241,242,289,242,287,230,241,289,281,239,240,308,239,281,214,237,375,232,235,236,232,236,233,378,379,235,378,235,232,181,231,234,181,234,182,380,381,231,380,231,181,381,378,232,381,232,231,290,229,228,218,226,227,218,227,219,382,45,226,382,226,218,45,225,226,251,224,44,251,44,71,253,289,224,253,224,251,289,226,225,289,225,224,221,223,244,293,222,221,200,217,220,200,220,201,383,384,217,383,217,200,384,382,218,384,218,217,189,188,215,243,211,214,210,211,243,210,209,212,210,212,211,314,207,210,247,195,207,247,207,314,195,194,208,195,208,207,197,203,206,197,206,198,385,386,203,385,203,197,386,387,204,386,204,203,204,199,202,204,202,205,387,388,199,387,199,204,388,383,200,388,200,199,235,196,192,235,192,236,379,389,196,379,196,235,389,385,197,389,197,196,193,195,247,240,191,190,277,184,186,277,186,278,365,390,184,365,184,277,184,180,183,184,183,185,390,391,180,390,180,184,391,380,181,391,181,180,171,156,174,144,63,143,144,143,177,160,165,169,160,169,161,63,144,177,63,177,143,155,148,162,148,65,162,165,160,161,165,161,169,163,160,165,164,153,173,164,173,172,153,164,172,153,172,173,141,65,157,167,146,392,143,145,146,143,146,167,167,177,168,160,72,165,151,72,160,72,152,165,152,151,160,152,160,163,73,151,160,73,160,158,151,73,158,151,158,160,68,70,153,68,153,164,160,158,159,160,159,161,69,68,152,149,64,150,149,150,157,149,157,156,150,141,157,75,32,57,63,394,145,63,145,143,394,75,32,394,32,145,70,66,155,66,67,155,13,66,155,72,69,152,28,64,144,63,28,64,67,148,155,67,154,148,147,154,148,66,13,70,68,69,70,13,68,70,73,395,151,75,393,57,151,395,72,93,151,152,149,42,64,147,148,65,147,65,141,115,140,128,11,138,139,62,113,137,62,137,61,114,113,62,397,396,36,64,125,42,127,134,136,7,131,133,9,399,131,9,131,7,399,400,131,35,401,399,35,399,9,36,396,401,36,401,35,137,130,61,136,129,130,136,130,137,129,50,130,134,127,129,134,129,136,135,126,127,135,127,134,126,115,128,126,128,127,59,124,126,59,126,135,60,123,124,60,124,59,123,42,125,123,125,124,12,122,123,12,123,60,11,121,122,11,122,12,121,120,43,121,43,122,139,118,121,139,121,11,7,133,118,7,118,139,133,132,119,133,119,118,120,119,393,120,393,75,119,398,393,8,7,56,8,56,53,36,35,52,36,52,2,397,35,36,73,49,72,48,117,49,114,116,46,116,49,73,117,66,70,117,70,69,117,140,66,140,115,66,112,113,47,112,47,39,127,113,112,115,65,67,115,125,65,125,64,65,21,111,38,135,134,111,135,111,21,134,127,112,134,112,111,11,110,24,11,24,17,11,10,110,10,60,110,64,109,63,64,41,109,41,120,75,41,75,109,60,108,20,60,20,25,108,135,21,7,138,11,7,11,56,107,397,36,104,402,105,364,103,106,364,106,365,99,102,403,98,102,99,102,101,404,97,100,102,97,102,98,405,100,97,100,406,101,96,98,99,407,405,97,406,408,101,95,409,2,410,94,1,410,1,6,99,403,94,99,94,410,403,95,94,96,99,410,71,151,93,71,93,92,151,68,93,93,91,92,68,86,91,68,91,93,86,85,91,30,87,90,30,90,15,29,82,87,29,87,30,82,81,88,82,88,87,13,83,86,13,86,68,15,90,83,15,83,13,90,89,84,90,84,83,34,80,82,34,82,29,33,79,80,33,80,34,79,78,80,32,76,79,32,79,33,58,76,32,411,77,76,68,72,69,68,151,72,151,71,73,151,73,72,13,68,66,28,141,65,28,65,64,141,66,65,32,63,75,100,413,406,405,414,100,49,116,61,116,114,62,116,62,61,135,108,59,108,60,59,32,412,57,378,54,55,378,55,379,54,53,56,54,56,55,381,51,54,381,54,378,380,3,51,380,51,381,3,2,52,3,52,51,117,48,50,382,40,46,382,46,45,40,39,47,40,47,46,116,44,45,116,45,46,73,71,44,73,44,116,120,41,43,41,64,42,384,37,40,384,40,382,383,22,37,383,37,384,22,21,38,22,38,37,8,35,9,28,31,34,28,34,29,28,63,31,63,32,31,14,27,30,14,30,15,66,141,27,66,27,14,141,28,27,386,23,26,386,26,387,385,18,23,385,23,386,18,17,24,18,24,23,388,19,22,388,22,383,387,26,19,387,19,388,26,25,20,26,20,19,389,16,18,389,18,385,379,55,16,379,16,389,55,56,11,55,11,16,13,66,14,60,10,12,365,106,4,365,4,390,106,105,5,106,5,4,391,0,3,391,3,380,390,4,0,390,0,391,4,6,1,4,1,0]},{"p":[6819,6989,2351,8639,7337,2337,8621,7004,3240,6828,6290,3232,6743,7824,1277,8487,7824,1272,7745,4592,4345,7898,5185,3905,6959,3338,5542,7277,3842,4795,6485,4869,8030,6492,4841,7272,6209,3717,4582,5340,1362,6494,6476,2224,6453,6104,1351,6918,5271,303,6917,5948,2881,5459,6890,2996,5478,5408,2421,6072,6504,6183,7178,6290,7194,6317,6250,7978,6240,6309,8128,5566,8199,6084,3610,8519,7079,3423,8346,6134,3708,5350,1450,7467,6386,2033,7213,6872,2979,7938,5855,2598,8017,6725,7238,6292,5351,4141,9496,5465,3514,8988,5302,3031,8505,6361,3202,8491,6220,3790,8854,6101,4025,9313,6642,5567,3508,7779,4748,4047,6426,4655,3917,7629,4127,4514,6332,8653,5454,6755,9005,4926,6820,2873,6142,6400,7033,7025,6825,4788,8012,6809,5237,7715,6740,6032,7246,6306,4836,8723,6699,4727,8495,5406,4908,9733,5978,4850,9390,6943,8781,5180,5692,8353,5192,5169,7920,5371,5242,7132,6235,5313,4588,7907,5303,5891,6861,5367,4853,7223,5639,4624,8816,8835,8165,1999,8790,8141,3151,9440,9973,1798,9313,8509,1942,9099,9905,1827,9067,8651,2072,9482,8625,2799,9068,8873,2866,6360,8155,484,7358,8076,271,8112,8147,460,8502,9245,3706,6638,2801,6127,7091,4610,7432,7418,6371,4928,6760,7922,5406,7073,5864,5196,6930,5402,5779,6787,4941,6363,6806,4037,6763,6833,5477,7370,6825,3133,7163,6740,4095,8499,6935,3517,8238,7815,7121,4536,7686,9447,4777,6740,2354,7439,5458,5326,9758,6289,7682,6923,6600,5295,7983,6584,5582,7376,5947,5366,9304,6248,8694,6361,6720,6073,7717,6290,5449,8739,6217,5928,8864,5993,5959,9192,6593,6008,8017,5477,5939,9737,3181,6989,2351,3172,6290,3232,1379,7004,3240,1361,7337,2337,3257,7824,1277,1513,7824,1272,2255,4592,4345,2102,5185,3905,3041,3338,5542,2723,3842,4795,3515,4869,8030,3508,4841,7272,3791,3717,4582,4320,1513,6492,4457,605,6917,3896,1351,6918,3524,2224,6453,4052,2881,5459,4183,2421,6068,3110,2996,5478,3496,6183,7178,3710,7194,6317,3750,7978,6240,3691,8128,5566,1801,6084,3610,1654,6134,3708,1481,7079,3423,4301,1601,7467,4145,2598,8017,3128,2979,7938,3614,2033,7213,3275,7238,6292,4474,4141,9496,4380,3531,8986,4397,3031,8505,3639,3202,8491,3780,3790,8854,3899,4025,9313,3358,5567,3508,3574,4655,3917,2221,4748,4047,2371,4127,4514,3668,8653,5454,3245,9005,4926,3180,2873,6142,3600,7033,7025,3260,6032,7246,3191,5237,7715,3175,4788,8012,3301,4727,8495,3694,4836,8723,4557,4919,9732,4022,4850,9390,3057,8781,5180,4308,8353,5192,4494,7773,5429,4515,7133,6233,4374,4586,7895,4394,5880,6862,4266,4841,7223,4255,4636,8838,1165,8165,1999,1210,8141,3151,560,9973,1798,687,8509,1942,901,9905,1827,933,8651,2072,518,8625,2799,932,8873,2866,3640,8155,484,1888,8147,460,2642,8076,271,1498,9245,3706,3362,2801,6127,2909,4610,7432,2582,6371,4928,2927,5864,5196,3240,7922,5406,3070,5402,5779,3213,4941,6363,3194,4037,6763,3175,3133,7163,3167,5477,7370,3065,3517,8238,3260,4095,8499,2185,7121,4536,2314,9447,4777,3260,2354,7439,4542,5326,9758,3711,7682,6923,3400,5295,7983,3416,5582,7376,4053,5366,9304,3752,8694,6361,3280,6073,7717,3710,5449,8739,3783,5928,8864,4007,5959,9192,3407,6008,8017,4523,5939,9737,3333,6688,6964,2560,9341,4852,2025,7847,4160,1711,8512,3964,5000,8155,488,420,8325,1779,733,9718,2908,1223,9291,3264,4123,8933,4955,5000,4655,3917,5000,3717,4578,5000,5594,3255,5000,5218,3520,5000,2598,8017,5000,2881,5459,5000,7824,1281,5000,6641,2365,6667,6688,6964,7440,9341,4852,7975,7847,4160,8289,8512,3964,9580,8325,1779,9267,9718,2908,8777,9291,3264,5877,8933,4955],"i":[0,1,2,0,2,3,13,14,15,13,15,16,17,18,14,17,14,19,22,23,21,24,25,26,27,28,29,27,29,30,34,35,33,38,24,39,38,39,40,40,39,41,40,41,12,20,46,47,20,47,48,10,49,50,10,50,46,61,62,2,61,2,1,65,64,66,69,70,71,22,23,42,18,73,14,48,21,45,46,74,47,37,52,51,37,51,32,49,50,52,24,7,39,39,6,41,75,53,76,75,76,77,78,31,79,80,81,74,80,74,82,29,46,83,29,83,84,36,29,35,9,6,41,91,90,47,22,45,89,10,49,95,10,95,90,91,81,47,49,52,92,49,92,95,52,49,95,52,95,92,98,47,94,48,20,98,48,98,94,90,95,98,95,92,97,95,97,96,100,101,102,100,102,103,113,114,115,113,115,116,117,118,116,117,116,119,122,121,123,124,125,126,127,128,129,127,129,130,132,133,33,132,33,32,134,133,135,138,139,140,138,140,124,139,112,141,139,141,140,120,146,147,120,147,148,110,148,149,110,149,150,154,155,55,158,159,59,158,59,58,160,151,51,160,51,60,161,103,102,161,102,162,165,166,164,169,170,171,122,142,123,119,116,173,146,145,121,148,147,174,137,132,151,137,151,152,150,152,149,124,140,107,140,141,106,175,176,177,175,177,153,178,179,131,180,181,174,180,174,182,129,183,184,129,184,148,136,135,129,109,141,106,191,147,190,122,189,145,110,190,195,110,195,150,191,147,182,150,195,192,150,192,152,152,192,195,152,195,150,198,194,147,146,194,198,146,198,120,190,198,195,195,196,197,195,197,192,190,198,194,190,194,147,182,194,146,147,194,182,191,198,147,120,198,191,146,120,145,122,193,142,192,197,196,192,196,195,151,152,192,151,188,192,150,152,151,152,192,188,152,188,151,110,190,147,110,147,148,150,190,110,150,195,190,148,147,190,148,190,110,150,110,148,149,150,148,160,150,151,120,145,200,146,145,200,148,184,150,121,131,182,153,177,123,129,187,130,202,185,186,107,106,185,107,185,202,126,125,203,126,203,172,125,107,202,125,202,203,183,136,184,129,136,183,135,136,137,181,129,148,181,148,174,130,129,181,187,129,183,179,180,182,179,182,131,144,116,180,144,180,179,116,130,181,116,181,180,176,178,131,176,131,177,109,108,178,109,178,176,108,144,179,108,179,178,185,175,153,185,153,186,106,141,175,106,175,185,141,109,176,141,176,175,123,142,153,126,102,124,136,137,152,136,133,137,133,132,137,136,135,133,182,146,121,174,146,182,174,147,146,108,119,173,109,119,108,121,145,122,116,115,130,172,102,126,164,168,167,164,166,168,205,164,167,163,164,205,167,168,206,162,102,207,168,161,162,166,161,168,161,105,103,165,161,166,160,110,150,157,160,60,157,60,57,110,160,157,156,158,58,156,58,56,121,120,158,121,158,156,120,111,159,120,159,158,159,157,57,159,57,59,111,110,157,111,157,159,155,156,56,155,56,55,123,121,156,123,156,155,208,154,55,143,142,154,142,123,155,142,155,154,160,152,151,150,152,160,120,148,110,116,144,173,209,210,112,209,112,139,101,138,124,101,124,102,211,212,138,211,138,101,212,209,139,212,139,138,150,136,137,150,137,152,150,184,136,128,134,135,128,135,129,213,34,134,213,134,128,34,33,133,34,133,134,151,132,32,151,32,51,123,177,121,177,131,121,114,127,130,114,130,115,16,27,127,16,127,114,27,213,128,27,128,127,107,125,124,120,121,145,110,111,120,112,117,119,112,119,109,210,214,117,210,117,112,214,19,118,214,118,117,118,113,116,19,13,113,19,113,118,13,16,114,13,114,113,112,109,141,173,144,108,140,106,107,169,104,105,169,105,170,204,215,104,204,104,169,104,100,103,104,103,105,215,216,100,215,100,104,216,211,101,216,101,100,90,47,94,90,94,98,47,81,94,81,48,94,20,91,98,91,47,98,48,20,45,22,42,93,92,95,96,92,96,97,51,52,92,51,92,88,49,51,52,52,51,88,52,88,92,49,90,95,49,10,90,10,46,47,10,47,90,46,10,90,46,90,47,49,46,10,50,46,49,60,51,49,20,217,45,48,217,45,46,49,83,21,81,31,53,23,76,29,28,87,7,219,85,7,85,6,219,86,85,26,220,219,26,219,7,25,72,220,25,220,26,35,36,37,29,84,36,84,83,36,87,29,84,28,82,29,82,74,46,82,46,29,14,80,82,14,82,28,44,79,80,44,80,14,79,31,81,79,81,80,8,78,79,8,79,44,9,77,78,9,78,8,77,76,31,77,31,78,41,75,77,41,77,9,6,85,75,6,75,41,85,86,53,85,53,75,23,53,42,25,24,2,33,37,32,36,37,33,36,52,37,36,33,35,74,48,47,74,81,48,81,21,48,9,8,18,8,73,18,21,22,45,14,28,15,72,25,2,64,68,66,64,67,68,221,67,64,63,221,64,67,222,68,62,223,2,61,1,5,66,68,61,68,62,61,65,66,61,60,49,10,10,57,60,20,58,59,20,59,11,21,56,58,21,58,20,11,59,57,11,57,10,23,55,56,23,56,21,42,54,55,42,55,23,43,54,42,224,55,54,49,60,52,60,51,52,20,10,46,14,73,44,209,40,12,209,12,210,212,38,40,212,40,209,211,3,38,211,38,212,3,2,24,3,24,38,49,36,83,49,52,37,49,37,36,213,30,34,30,29,35,30,35,34,76,21,31,23,21,76,27,30,213,16,15,28,16,28,27,7,24,26,10,20,11,20,45,21,214,17,19,210,12,17,210,17,214,12,9,18,12,18,17,19,14,13,12,41,9,73,8,44,39,7,6,204,69,4,204,4,215,69,71,5,69,5,4,216,0,3,216,3,211,215,4,0,215,0,216,4,5,1,4,1,0]},{"p":[6819,6989,2351,9115,8196,2038,8652,7009,3296,6828,6290,3232,6466,8090,684,7901,8092,500,6811,7688,1470,7847,4950,4011,6733,3427,5160,7397,3935,4703,6653,5083,7948,5000,1816,6354,6350,2082,6566,6086,1211,6917,5000,605,6812,6451,6625,6964,6270,7827,6433,6374,8314,5399,8332,6486,3528,5000,1934,7651,6507,2405,7635,5000,3803,9245,5000,3031,8505,6668,3448,8221,6132,3993,9105,6498,4959,3780,6434,8774,5342,6745,3108,6266,5000,5009,9774,6047,5036,9124,5000,8040,5321,5000,7338,5970,5000,6407,6680,5000,4627,7806,9099,8276,3220,9231,9149,2175,9152,9099,3190,8468,9268,3685,7689,4482,4407,7590,6625,4795,7532,9267,4863,7073,5864,5196,6859,5172,6071,7251,4534,7415,7869,7363,4410,6623,6198,7553,6255,8766,6301,6104,5870,9033,5000,5895,9796,6333,7762,7157,3181,6989,2351,3172,6290,3232,1348,7009,3296,885,8196,2038,3534,8090,684,3189,7688,1470,2099,8092,500,2153,4950,4011,3267,3427,5160,2603,3935,4703,3347,5083,7948,3914,1211,6917,3650,2082,6566,3549,6625,6964,3730,7827,6433,3626,8314,5399,1668,6486,3528,3493,2405,7635,3332,3448,8221,3868,3993,9105,3502,4959,3780,3566,8774,5342,3255,3108,6266,3953,5036,9124,901,8276,3220,769,9149,2175,848,9099,3190,1532,9268,3685,2311,4482,4407,2410,6625,4795,2927,5864,5196,2468,9267,4863,3141,5172,6071,2749,4534,7415,2131,7363,4410,3377,6198,7553,3745,8766,6301,3896,5870,9033,3667,7762,7157,1868,8180,4062,5000,8090,688,5000,5143,3573,5000,3508,4798,5000,1299,7467,5000,7688,1475,5000,6641,2365,8132,8180,4062],"i":[0,1,2,0,2,3,4,5,1,4,1,6,11,12,13,11,13,14,22,23,21,25,18,7,25,7,9,25,9,8,32,33,10,1,34,2,1,36,35,37,18,2,23,24,21,24,29,28,24,28,21,7,38,9,39,40,17,39,17,41,42,16,15,27,15,43,27,43,23,44,40,39,26,17,40,15,10,43,50,51,52,50,52,53,54,55,53,54,53,56,11,14,61,11,61,62,22,21,68,70,57,66,70,58,59,70,59,57,32,60,33,53,52,74,53,75,76,77,52,66,68,21,69,69,21,28,69,28,73,57,59,78,79,80,65,79,65,81,82,63,64,72,68,83,72,83,63,84,79,81,71,81,65,63,83,60,28,48,87,28,87,73,73,87,48,73,48,28,64,86,71,65,71,64,66,52,76,89,84,81,57,84,89,57,78,79,57,79,84,52,66,89,52,89,76,66,57,89,68,60,83,62,67,68,82,72,63,62,68,72,80,82,64,80,64,65,59,58,82,59,82,80,58,72,82,78,59,79,59,80,79,69,73,60,69,60,68,62,61,67,58,62,72,53,76,74,74,52,76,75,53,74,60,73,28,60,28,33,63,60,32,65,64,31,65,31,30,64,63,32,64,32,31,71,65,30,91,92,58,91,58,70,51,70,66,51,66,52,91,70,51,67,22,68,19,22,67,14,19,67,14,67,61,14,93,19,93,19,67,92,11,62,92,62,58,90,94,55,90,55,54,55,50,53,94,95,50,94,50,55,95,91,51,95,51,50,28,29,47,28,47,48,29,28,48,29,48,47,16,26,46,17,16,26,18,36,2,7,44,39,7,39,38,7,96,44,96,40,44,18,96,7,2,36,96,2,96,18,12,23,20,23,43,10,12,27,23,42,15,27,8,42,27,9,41,42,9,42,8,41,17,16,41,16,42,9,39,41,38,39,9,24,23,10,24,10,29,12,20,13,8,27,12,1,34,36,34,36,2,35,34,1,10,33,28,10,28,29,15,32,10,16,31,32,16,32,15,17,30,31,17,31,16,26,30,17,91,25,8,91,8,92,91,3,25,3,2,18,3,18,25,19,20,22,20,23,22,93,19,20,14,13,20,14,20,19,92,8,12,92,12,11,90,4,6,90,6,94,95,0,3,95,3,91,94,6,0,94,0,95,6,1,0]},{"p":[6825,6523,2938,8433,6716,3385,6743,7824,1277,8381,7874,848,7470,4581,4462,7493,5138,3808,8166,5564,3722,6985,3511,5081,6736,5351,7576,5000,1105,6959,6246,1681,6933,5000,3140,5160,6677,2653,7012,5000,2421,6071,6433,6994,7025,5000,7099,6580,6818,7563,5317,6451,8681,5433,5000,7475,5804,6374,3462,8634,5000,3352,8723,5000,5112,9610,6378,5123,8618,5000,8571,5103,5000,5137,7254,9067,8832,2903,9078,8947,1654,6859,8116,377,6250,8338,6239,5000,6016,9792,3175,6523,2938,1567,6716,3385,3257,7824,1277,1619,7874,848,2530,4581,4462,1834,5564,3722,2507,5138,3808,3015,3511,5081,3264,5351,7576,3754,1681,6933,3323,2653,7012,3567,6994,7025,3182,7563,5317,3549,8681,5433,3626,3462,8634,3622,5123,8618,933,8832,2903,922,8947,1654,3141,8116,377,3750,8338,6239,5000,8155,488,5000,5312,3453,5000,4280,4181,5000,7824,1281,5000,6641,2365],"i":[4,5,6,11,7,12,11,12,13,14,15,8,9,10,19,9,19,20,12,19,10,1,5,6,4,14,8,12,8,22,12,22,19,34,35,36,11,13,40,11,40,37,41,38,15,9,20,44,9,44,39,40,39,44,31,35,36,34,38,41,40,44,45,40,45,38,41,49,43,35,34,42,31,35,42,31,42,46,34,41,42,37,40,38,37,38,34,42,41,43,48,47,33,47,33,31,47,31,46,15,38,24,38,45,21,38,21,24,43,42,18,43,18,23,21,44,20,45,44,21,51,52,34,51,34,36,30,36,35,30,35,31,51,36,30,15,42,41,15,18,42,13,9,39,13,39,40,52,11,37,52,37,34,48,32,33,50,53,32,50,32,48,32,30,31,32,31,33,53,54,30,53,30,32,54,51,30,14,17,28,6,16,4,1,25,16,1,16,6,7,4,8,7,8,12,4,16,14,16,17,14,27,3,26,26,25,1,26,1,3,15,24,8,8,24,21,8,21,22,17,23,18,17,18,16,22,21,19,21,20,19,51,5,4,51,4,52,51,0,5,0,1,6,0,6,5,15,16,18,15,14,16,13,12,10,13,10,9,52,4,7,52,7,11,50,27,2,50,2,53,27,3,2,54,0,51,53,2,0,53,0,54,2,3,1,2,1,0]}]},"dragonForeFoot":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":837,"sourceBounds":[[2.291003942489624,0.17063206434249878,4.199771881103516],[3.414994478225708,1.0081852674484253,7.3096723556518555]],"lods":[{"p":[3806,6223,3781,4010,4731,3392,2939,5346,4477,2528,2712,4477,4010,2415,3392,4186,340,3991,2726,240,4680,5881,7784,3693,3098,7672,4346,5448,5745,4401,7880,5702,4250,7022,7813,3814,8569,4770,3395,6290,4751,3393,8505,2558,3760,8306,2869,4854,8623,132,4307,7250,2236,1094,7143,366,883,5494,2164,948,5841,4298,1273,5867,336,880,4966,4369,1652,7411,4336,1323,6284,4190,2430,8457,4409,3022,8007,4140,2235,4465,2376,2429,4448,4172,2429,6285,597,2430,4481,579,2429,8454,2273,3022,8451,138,3022,7987,2457,2235,7967,774,2235,1465,2328,6153,1394,103,5933,8438,5008,5584,2668,4494,6155,1206,4346,6445,5293,4172,6453,7163,4270,6456,9033,4369,6460,8638,2310,6168,6105,4196,7278,7526,4156,7691,5207,2137,6453,5880,347,5982,6018,567,7278,6062,2381,7278,7457,225,5877,7505,669,7593,9017,4170,7563,7211,2357,7665,4668,2149,6598,4751,4197,6598,4038,4195,7277,3884,2414,7342,1127,4164,7554,2552,4153,7689,2590,282,5882,2505,609,7546,2565,2345,7580,4380,252,6041,3787,643,7342,833,318,9289,688,2031,9135,9131,388,9474,1061,4139,8688,9050,4275,8636,7660,4273,8632,9344,2087,9145,7687,2189,8663,7905,105,8591,8693,2459,7711,8587,776,8054,2189,103,8440,1267,2472,7781,1389,827,7918,2476,4730,8439,2333,2417,8439,5895,436,4007,7579,391,4292,1487,70,4839,8586,32,5949,6835,8950,3747,4091,8925,4103,6185,8748,4134,4125,7882,3768,3070,8733,3841],"i":[0,1,2,3,4,5,3,5,6,7,8,2,7,2,9,9,10,12,9,12,13,14,15,16,19,22,20,20,23,17,20,17,19,37,10,9,9,2,38,38,40,41,41,42,37,37,9,38,38,41,37,43,37,42,41,40,44,41,44,45,46,47,48,46,48,49,43,42,52,43,52,53,54,55,56,54,56,57,38,39,58,38,58,59,35,60,61,35,61,62,60,63,64,60,64,61,53,49,48,53,48,51,62,59,58,69,70,71,72,73,67,74,52,69,74,69,71,51,75,67,51,67,73,53,51,73,53,73,72,45,70,69,59,58,68,61,76,65,77,78,65,77,65,66,62,59,79,62,79,80,62,61,77,77,61,78,47,50,84,50,16,84,60,6,81,81,82,50,60,81,50,50,47,63,50,63,60,88,8,89,88,89,86,8,88,86,88,7,87,88,87,86,87,11,85,7,11,87,81,6,5,6,60,36,6,36,83,50,82,16,82,81,16,58,62,77,64,57,62,64,62,61,57,56,59,57,59,62,61,62,80,61,80,76,58,77,66,58,66,68,78,61,65,59,68,79,51,74,75,51,53,74,53,52,74,44,49,53,44,53,45,49,48,51,49,51,53,52,45,69,45,53,72,45,72,70,75,74,71,75,71,67,70,72,67,70,67,71,68,66,65,76,80,66,76,66,65,80,79,68,80,68,66,52,45,53,45,44,49,45,49,53,39,35,62,39,62,58,35,36,60,55,38,59,55,59,56,40,38,55,63,54,57,63,57,64,63,46,54,46,40,55,46,55,54,50,43,53,50,53,51,84,43,50,47,50,51,47,51,48,40,46,49,40,49,44,46,63,47,42,41,45,42,45,52,16,15,43,16,43,84,15,10,37,15,37,43,38,35,39,2,3,35,2,35,38,3,83,36,3,36,35,25,31,33,25,33,26,31,32,34,31,34,33,12,14,31,12,31,25,14,16,32,14,32,31,32,29,34,16,81,29,16,29,32,81,5,30,81,30,29,5,4,27,5,27,30,4,1,28,4,28,27,24,25,26,1,13,24,1,24,28,13,12,25,13,25,24,23,17,18,19,17,18,19,18,21,28,24,20,28,20,22,24,26,23,24,23,20,30,27,19,30,19,21,27,28,22,27,22,19,34,29,21,34,21,18,29,30,21,26,33,17,26,17,23,33,34,18,33,18,17,12,10,14,10,15,14,0,9,13,0,13,1,88,7,9,88,9,0,7,11,10,7,10,9,11,7,9,11,9,10,88,8,7,3,6,83,2,1,4,2,4,3,8,0,2,8,88,0]},{"p":[3806,6223,3781,4010,4731,3392,2939,5346,4477,2528,2712,4477,4010,2415,3392,4186,340,3991,2726,240,4680,5881,7784,3693,3098,7672,4346,5448,5745,4401,7880,5702,4250,7022,7813,3814,8569,4770,3395,6290,4751,3393,8505,2558,3760,8306,2869,4854,8623,132,4307,7250,2236,1094,7143,366,883,5494,2164,948,5841,4298,1273,5867,336,880,4966,4369,1652,7411,4336,1323,6284,4190,2430,8457,4409,3022,8007,4140,2235,4465,2376,2429,4448,4172,2429,6285,597,2430,4481,579,2429,8454,2273,3022,8451,138,3022,7987,2457,2235,7967,774,2235,1465,2328,6153,1394,103,5933,8438,5008,5584,2668,4494,6155,1206,4346,6445,5293,4172,6453,7163,4270,6456,9033,4369,6460,8638,2310,6168,6105,4196,7278,7526,4156,7691,5207,2137,6453,5880,347,5982,6018,567,7278,6062,2381,7278,7457,225,5877,7505,669,7593,9017,4170,7563,7211,2357,7665,4668,2149,6598,4751,4197,6598,4038,4195,7277,3884,2414,7342,1127,4164,7554,2552,4153,7689,2590,282,5882,2505,609,7546,2565,2345,7580,4380,252,6041,3787,643,7342,833,318,9289,688,2031,9135,9131,388,9474,1061,4139,8688,9050,4275,8636,7660,4273,8632,9344,2087,9145,7687,2189,8663,7905,105,8591,8693,2459,7711,8587,776,8054,2189,103,8440,1267,2472,7781,1389,827,7918,2476,4730,8439,2333,2417,8439,5895,436,4007,7579,391,4292,1487,70,4839,8586,32,5949,6835,8950,3747,4091,8925,4103,6185,8748,4134,4125,7882,3768,3070,8733,3841],"i":[0,1,2,3,4,5,3,5,6,7,8,2,7,2,9,9,10,12,9,12,13,14,15,16,19,22,20,20,23,17,20,17,19,37,10,9,9,2,38,38,40,41,41,42,37,37,9,38,38,41,37,43,37,42,41,40,44,41,44,45,46,47,48,46,48,49,43,42,52,43,52,53,54,55,56,54,56,57,38,39,58,38,58,59,35,60,61,35,61,62,60,63,64,60,64,61,53,49,48,53,48,51,62,59,58,69,70,71,72,73,67,74,52,69,74,69,71,51,75,67,51,67,73,53,51,73,53,73,72,45,70,69,59,58,68,61,76,65,77,78,65,77,65,66,62,59,79,62,79,80,62,61,77,77,61,78,47,50,84,50,16,84,60,6,81,81,82,50,60,81,50,50,47,63,50,63,60,88,8,89,88,89,86,8,88,86,88,7,87,88,87,86,87,11,85,7,11,87,81,6,5,6,60,36,6,36,83,50,82,16,82,81,16,58,62,77,64,57,62,64,62,61,57,56,59,57,59,62,61,62,80,61,80,76,58,77,66,58,66,68,78,61,65,59,68,79,51,74,75,51,53,74,53,52,74,44,49,53,44,53,45,49,48,51,49,51,53,52,45,69,45,53,72,45,72,70,75,74,71,75,71,67,70,72,67,70,67,71,68,66,65,76,80,66,76,66,65,80,79,68,80,68,66,52,45,53,45,44,49,45,49,53,39,35,62,39,62,58,35,36,60,55,38,59,55,59,56,40,38,55,63,54,57,63,57,64,63,46,54,46,40,55,46,55,54,50,43,53,50,53,51,84,43,50,47,50,51,47,51,48,40,46,49,40,49,44,46,63,47,42,41,45,42,45,52,16,15,43,16,43,84,15,10,37,15,37,43,38,35,39,2,3,35,2,35,38,3,83,36,3,36,35,25,31,33,25,33,26,31,32,34,31,34,33,12,14,31,12,31,25,14,16,32,14,32,31,32,29,34,16,81,29,16,29,32,81,5,30,81,30,29,5,4,27,5,27,30,4,1,28,4,28,27,24,25,26,1,13,24,1,24,28,13,12,25,13,25,24,23,17,18,19,17,18,19,18,21,28,24,20,28,20,22,24,26,23,24,23,20,30,27,19,30,19,21,27,28,22,27,22,19,34,29,21,34,21,18,29,30,21,26,33,17,26,17,23,33,34,18,33,18,17,12,10,14,10,15,14,0,9,13,0,13,1,88,7,9,88,9,0,7,11,10,7,10,9,11,7,9,11,9,10,88,8,7,3,6,83,2,1,4,2,4,3,8,0,2,8,88,0]},{"p":[3309,5994,4211,3923,4170,3264,3918,725,3733,5928,6544,4227,7880,5702,4250,8440,4018,3495,6285,4501,3095,8265,685,3739,7884,1465,2103,6212,984,1077,6289,4236,1553,4676,4133,2066,7857,3755,2028,4652,1629,2149,6425,461,3893,1398,4134,6624,1777,971,6574,8438,5008,5584,3519,4213,6977,6474,4216,6892,8711,4055,6847,8191,897,6600,6263,911,6577,3729,732,6545,1227,1069,8682,8756,1069,8729,1449,4048,8176,8698,3988,8156,7082,1357,8049,6857,3938,7972,2902,1469,7893,3281,3738,7858,1983,70,4894,6498,8458,3796,3825,8560,3969,2034,2810,4839],"i":[3,4,5,3,5,6,9,11,10,6,5,12,6,12,10,2,1,11,2,11,13,14,2,13,14,13,9,17,4,3,3,0,15,19,20,17,17,3,15,15,18,19,15,19,17,23,18,15,23,15,16,20,19,29,20,29,27,22,28,29,22,21,25,22,25,28,21,20,27,30,31,26,30,26,24,23,18,31,16,24,26,18,15,26,23,2,14,23,14,22,3,0,34,3,34,33,16,32,2,16,2,23,7,22,14,7,21,22,18,26,31,16,23,30,16,30,24,15,16,26,23,31,30,21,27,25,19,22,29,29,28,25,29,25,27,20,19,22,20,22,21,22,19,18,22,18,23,7,5,20,7,20,21,5,4,17,5,17,20,0,35,15,35,32,16,35,16,15,5,7,8,5,8,12,7,14,9,7,9,8,1,6,10,1,10,11,13,11,9,12,8,9,12,9,10,0,3,6,0,6,1,3,33,4,35,1,2,35,2,32,0,1,35,0,1,2]},{"p":[3309,5994,4211,3923,4170,3264,3918,725,3733,5928,6544,4227,7880,5702,4250,8440,4018,3495,6285,4501,3095,8265,685,3739,7884,1465,2103,6212,984,1077,6289,4236,1553,4676,4133,2066,7857,3755,2028,4652,1629,2149,6425,461,3893,1398,4134,6624,1777,971,6574,8438,5008,5584,3519,4213,6977,6474,4216,6892,8711,4055,6847,8191,897,6600,6263,911,6577,3729,732,6545,1227,1069,8682,8756,1069,8729,1449,4048,8176,8698,3988,8156,7082,1357,8049,6857,3938,7972,2902,1469,7893,3281,3738,7858,1983,70,4894,6498,8458,3796,3825,8560,3969,2034,2810,4839],"i":[3,4,5,3,5,6,9,11,10,6,5,12,6,12,10,2,1,11,2,11,13,14,2,13,14,13,9,17,4,3,3,0,15,19,20,17,17,3,15,15,18,19,15,19,17,23,18,15,23,15,16,20,19,29,20,29,27,22,28,29,22,21,25,22,25,28,21,20,27,30,31,26,30,26,24,23,18,31,16,24,26,18,15,26,23,2,14,23,14,22,3,0,34,3,34,33,16,32,2,16,2,23,7,22,14,7,21,22,18,26,31,16,23,30,16,30,24,15,16,26,23,31,30,21,27,25,19,22,29,29,28,25,29,25,27,20,19,22,20,22,21,22,19,18,22,18,23,7,5,20,7,20,21,5,4,17,5,17,20,0,35,15,35,32,16,35,16,15,5,7,8,5,8,12,7,14,9,7,9,8,1,6,10,1,10,11,13,11,9,12,8,9,12,9,10,0,3,6,0,6,1,3,33,4,35,1,2,35,2,32,0,1,35,0,1,2]}]},"dragonRearFoot":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":825,"sourceBounds":[[1.7884745597839355,0.17063021659851074,-5.347008228302002],[2.9124650955200195,1.1363792419433594,-2.2371082305908203]],"lods":[{"p":[4823,9284,2548,6765,9284,2548,6942,8064,3642,5061,8163,3616,3555,407,5154,4750,299,3941,3551,4928,3948,4058,3946,3205,3813,2059,3386,3885,83,3429,2748,73,4115,4971,6467,4436,3059,6418,4441,2402,4687,5021,5170,4839,4847,7940,4985,3948,7174,5965,4572,7929,4734,5037,6003,5269,3511,8513,3980,3209,6286,3963,3207,6283,289,3712,8479,2095,3391,8431,2344,5219,8764,83,5219,8643,118,3760,7929,2134,2152,7907,645,2152,7372,120,1407,7416,2129,1407,5277,1896,1189,5240,3706,1209,6493,1684,368,6371,350,458,6286,629,2151,4665,614,2149,5314,86,1170,4643,2104,2149,4676,3585,2066,6286,3609,2151,7951,3624,2152,7461,4137,1407,6496,3528,1113,4282,3648,2646,8010,115,3573,1839,2315,5204,1425,80,5569,1364,99,6298,1253,1948,6298,1311,3710,6748,3234,3680,6751,4930,3640,6598,6167,3683,6795,8917,3729,6727,8807,1911,6314,7294,3681,6870,4739,1868,6657,5064,90,6371,6095,1914,6942,6533,128,6623,7885,83,6521,8403,1928,6865,1679,1911,6865,2134,125,6592,3586,130,6685,538,393,9725,410,1661,9489,9193,397,9732,3596,1938,6986,1553,1499,9122,1634,2910,9028,9315,2912,9030,8137,2911,9027,9440,1665,9497,8143,1501,9121,8149,91,9215,1472,89,9216,659,2908,9024,8904,2141,8054,9164,3697,7919,7801,561,7938,8738,419,8247,7819,2112,7974,7836,3766,8021,6561,3564,7719,6577,723,7664,6542,2153,7719,2197,3763,8020,959,3691,7912,2089,577,7948,1082,2136,8047,1112,413,8241,2074,2109,7973,3499,3563,7720,3392,2152,7720,3401,715,7535,2802,3647,7081,6590,7066,4289,6312,6593,3790,7226,6471,3614,7173,7146,3445,5467,7119,3452,3920,6629,3739,3264,8027,3649,1947,67,5078,7549,139,4953,5188,585,5181,6688,506,5206,3010,9455,3531,6957,9455,3531,4905,10000,3616,3026,8796,2790,2737,9772,2305],"i":[0,1,2,0,2,3,8,9,10,11,12,13,11,13,14,15,16,17,18,15,19,18,19,20,22,23,24,22,24,25,26,27,28,26,28,29,30,31,32,30,32,33,34,35,36,34,36,33,37,38,31,37,31,30,39,40,41,39,41,42,37,43,38,45,46,47,45,47,48,13,49,50,50,51,52,52,53,17,17,14,13,13,50,52,13,52,17,23,17,53,23,53,54,55,51,52,56,57,58,58,59,57,68,62,49,68,49,50,69,70,66,69,66,65,71,72,73,74,75,67,55,52,84,55,84,83,58,59,85,58,85,86,59,60,80,59,80,85,61,53,79,61,79,82,82,79,78,68,50,93,68,93,94,62,63,89,62,89,92,92,89,90,90,89,91,96,49,88,96,88,87,3,11,97,3,97,2,2,98,99,2,99,100,101,98,102,103,102,12,21,5,9,9,104,10,104,63,47,104,47,46,106,4,5,106,5,21,4,106,107,57,64,4,57,4,106,64,63,4,105,60,107,60,59,107,59,57,106,59,106,107,44,105,107,44,107,21,107,106,21,63,64,47,4,63,104,60,105,24,105,44,25,105,25,24,5,9,10,5,4,9,4,104,9,44,21,25,3,101,102,3,102,103,2,100,101,2,101,3,100,99,98,100,98,101,109,2,100,2,97,98,110,3,2,110,2,109,108,103,3,108,3,110,103,12,11,103,11,3,50,96,87,50,87,93,51,50,96,50,49,96,63,64,95,63,95,89,88,92,90,49,62,92,49,92,88,95,94,89,64,68,94,64,94,95,64,56,68,56,51,50,56,50,68,89,94,92,94,93,87,94,87,92,80,78,81,80,82,78,60,61,82,60,82,80,52,58,86,52,86,84,53,55,83,53,83,79,84,86,82,84,82,83,86,85,80,86,80,82,81,78,73,81,73,67,78,79,71,78,71,73,70,77,66,87,77,70,87,88,77,80,67,75,80,81,67,91,89,65,89,76,65,72,74,67,72,67,73,83,82,74,83,74,72,82,80,75,82,75,74,77,66,65,88,90,66,88,66,77,90,91,65,90,65,66,79,83,71,83,72,71,76,69,65,89,92,69,89,69,76,92,87,70,92,70,69,64,63,62,64,62,68,61,60,59,61,59,58,53,61,58,53,58,55,55,58,52,49,48,62,48,47,63,48,63,62,57,56,64,60,54,61,54,53,61,51,56,58,51,58,52,53,52,55,24,23,54,24,54,60,13,45,48,13,48,49,45,104,46,19,22,26,19,26,40,22,44,27,22,27,26,22,25,44,44,21,34,44,34,27,21,9,35,21,35,34,9,8,37,9,37,35,8,7,43,8,43,37,43,39,38,7,20,39,7,39,43,20,19,40,20,40,39,42,32,33,41,29,32,41,32,42,29,28,33,29,33,32,31,42,32,38,39,42,38,42,31,35,37,30,35,30,36,27,34,33,27,33,28,36,30,33,40,26,29,40,29,41,19,15,22,15,17,23,15,23,22,6,18,20,6,20,7,102,98,18,102,18,6,98,99,15,98,15,18,98,97,16,98,16,15,16,11,14,16,14,17,97,11,16,45,8,10,45,10,104,13,6,8,13,8,45,6,7,8,12,6,13,12,102,6,111,0,3,111,3,103,112,0,111,1,109,2]},{"p":[4864,9268,3167,6838,9202,3222,7074,7040,3650,5088,6752,3545,5046,500,4967,2955,5085,4493,4043,4480,3433,2528,2352,4477,4350,3041,2596,4321,709,2939,3119,249,5135,5126,5201,4755,7527,5360,4624,8255,4448,4611,6620,4703,3450,8569,4137,3395,7031,339,5015,8434,2332,4854,8478,101,4734,7177,2945,1603,6776,637,1023,5372,655,1007,5008,2695,1615,5121,4103,1403,6876,4129,1406,6698,3476,2493,8306,2902,2749,6600,310,3027,8337,553,2827,1644,2193,5569,1456,70,5204,1624,1184,7033,1862,4306,5569,1292,3158,7304,3072,3306,7389,5060,3367,6926,6972,3325,7385,8833,3128,7344,8372,1087,7050,4960,953,6790,7062,482,7111,2876,471,7096,885,638,9110,8937,653,9157,1123,2907,8354,8877,2911,8359,8917,4105,8438,7476,499,8194,7171,2657,8194,7421,4103,8435,1119,4100,8436,2340,508,8190,2707,2656,8197,2476,4102,8439,4904,7009,4299,6590,7066,4289,3583,7203,3679,3219,6952,4309,2969,9191,3224],"i":[0,1,2,0,2,3,7,8,9,7,9,10,27,9,21,27,21,20,25,27,20,25,20,19,29,30,31,13,12,11,11,5,32,32,33,34,34,35,36,36,37,13,13,11,32,32,34,36,32,36,13,17,13,37,17,37,38,41,31,33,41,33,34,45,48,49,45,49,46,36,48,45,36,40,47,36,47,48,40,38,43,40,43,47,33,31,42,33,42,44,34,33,44,0,54,55,0,55,1,56,57,58,18,27,28,10,41,31,10,31,30,10,4,16,10,4,39,10,39,41,40,16,18,40,18,38,4,16,40,4,40,39,16,27,18,1,55,2,58,57,54,58,54,0,34,44,52,31,41,51,31,51,42,41,34,52,41,52,51,41,35,34,39,35,41,52,44,50,52,50,53,38,37,45,38,45,43,40,37,38,35,39,40,35,40,36,37,36,45,53,50,44,49,48,43,49,43,45,48,47,43,50,44,42,51,52,42,52,53,44,52,44,42,39,41,34,39,34,35,37,40,36,36,40,39,36,39,35,18,17,38,17,12,13,32,29,31,32,31,33,5,7,29,5,29,32,7,30,29,26,28,27,26,27,25,9,8,22,9,22,21,8,25,19,8,19,22,6,14,25,6,25,8,14,15,26,14,26,25,24,19,20,22,19,20,22,20,21,23,24,19,23,19,22,22,19,24,22,24,23,26,17,18,26,18,28,15,13,17,15,17,26,9,27,4,27,16,4,3,14,6,3,2,14,14,12,13,14,13,15,2,12,14,2,55,12,55,54,11,55,11,12,54,57,5,54,5,11,7,10,30,5,6,8,5,8,7,57,56,5,56,3,6,56,6,5,10,9,4,58,0,3,58,3,56]},{"p":[4864,9268,3167,6838,9202,3222,7074,7040,3650,5088,6752,3545,5046,500,4967,2955,5085,4493,4043,4480,3433,2528,2352,4477,4350,3041,2596,4321,709,2939,3119,249,5135,5126,5201,4755,7527,5360,4624,8255,4448,4611,6620,4703,3450,8569,4137,3395,7031,339,5015,8434,2332,4854,8478,101,4734,7177,2945,1603,6776,637,1023,5372,655,1007,5008,2695,1615,5121,4103,1403,6876,4129,1406,6698,3476,2493,8306,2902,2749,6600,310,3027,8337,553,2827,1644,2193,5569,1456,70,5204,1624,1184,7033,1862,4306,5569,1292,3158,7304,3072,3306,7389,5060,3367,6926,6972,3325,7385,8833,3128,7344,8372,1087,7050,4960,953,6790,7062,482,7111,2876,471,7096,885,638,9110,8937,653,9157,1123,2907,8354,8877,2911,8359,8917,4105,8438,7476,499,8194,7171,2657,8194,7421,4103,8435,1119,4100,8436,2340,508,8190,2707,2656,8197,2476,4102,8439,4904,7009,4299,6590,7066,4289,3583,7203,3679,3219,6952,4309,2969,9191,3224],"i":[0,1,2,0,2,3,7,8,9,7,9,10,27,9,21,27,21,20,25,27,20,25,20,19,29,30,31,13,12,11,11,5,32,32,33,34,34,35,36,36,37,13,13,11,32,32,34,36,32,36,13,17,13,37,17,37,38,41,31,33,41,33,34,45,48,49,45,49,46,36,48,45,36,40,47,36,47,48,40,38,43,40,43,47,33,31,42,33,42,44,34,33,44,0,54,55,0,55,1,56,57,58,18,27,28,10,41,31,10,31,30,10,4,16,10,4,39,10,39,41,40,16,18,40,18,38,4,16,40,4,40,39,16,27,18,1,55,2,58,57,54,58,54,0,34,44,52,31,41,51,31,51,42,41,34,52,41,52,51,41,35,34,39,35,41,52,44,50,52,50,53,38,37,45,38,45,43,40,37,38,35,39,40,35,40,36,37,36,45,53,50,44,49,48,43,49,43,45,48,47,43,50,44,42,51,52,42,52,53,44,52,44,42,39,41,34,39,34,35,37,40,36,36,40,39,36,39,35,18,17,38,17,12,13,32,29,31,32,31,33,5,7,29,5,29,32,7,30,29,26,28,27,26,27,25,9,8,22,9,22,21,8,25,19,8,19,22,6,14,25,6,25,8,14,15,26,14,26,25,24,19,20,22,19,20,22,20,21,23,24,19,23,19,22,22,19,24,22,24,23,26,17,18,26,18,28,15,13,17,15,17,26,9,27,4,27,16,4,3,14,6,3,2,14,14,12,13,14,13,15,2,12,14,2,55,12,55,54,11,55,11,12,54,57,5,54,5,11,7,10,30,5,6,8,5,8,7,57,56,5,56,3,6,56,6,5,10,9,4,58,0,3,58,3,56]},{"p":[3734,8788,3463,6691,8531,3436,3947,680,3854,3696,6385,4027,3485,4279,3821,6493,6488,3935,5966,4171,3596,7717,5469,3771,8194,4319,3830,6498,352,4072,8390,945,3660,7860,1422,2070,6212,853,1077,6289,3674,1553,4676,3585,2066,7896,3615,2070,4652,1413,2149,1756,1013,6669,8688,3763,6840,1368,3759,6756,3447,3652,6985,6474,3656,6892,8252,949,6641,6310,722,6492,3785,609,6486,1234,990,8632,8750,999,8670,1457,3635,8225,8704,3590,8207,7011,1292,8006,6962,3715,8049,2996,1419,7858,3203,3585,7923,1907,853,4865,3714,9772,2305,6647,9772,2305],"i":[5,3,4,5,4,6,7,5,8,5,8,6,12,14,13,6,8,15,6,15,13,2,4,14,2,14,16,9,2,16,9,16,12,18,8,6,6,4,19,18,6,19,19,20,21,19,21,18,24,17,19,24,19,20,18,21,30,18,30,28,23,22,26,23,26,29,22,18,28,22,28,26,31,32,27,31,27,25,24,20,32,24,32,31,20,19,27,0,3,5,0,5,1,24,2,9,24,9,23,2,24,17,2,17,33,23,9,10,23,10,22,1,5,3,1,3,0,20,27,32,17,24,31,17,31,25,19,17,25,19,25,27,21,23,29,21,29,30,30,29,26,30,26,28,18,22,23,18,23,21,23,21,20,23,20,24,10,8,18,10,18,22,4,33,17,4,17,19,8,10,11,8,11,15,10,9,12,10,12,11,4,6,13,4,13,14,16,14,12,15,11,12,15,12,13,3,5,6,3,6,4,4,2,33,34,35,1,34,1,0]}]},"dragonTailArmor":{"sourceSha":"f963b503bd89e164a0f4124ad3c978d123fca853","sourceTriangles":2082,"sourceBounds":[[-0.6400203704833984,6.14858865737915,-9.648118019104004],[0.7320919036865234,9.864811897277832,-6.754784107208252]],"lods":[{"p":[6268,6374,3624,7054,6095,2520,6415,5709,2321,7122,3610,1036,7371,1686,292,9163,4480,2635,9066,3612,1106,6672,5495,4819,8776,5953,4162,7916,6447,5915,6094,6486,6176,8989,7034,4760,6068,8860,5595,4542,9000,5576,8568,7460,5741,7524,7478,5985,7472,8825,6134,8340,8937,6125,5747,7462,5778,7679,2967,4064,5841,2714,3695,5000,1620,3012,7775,3607,4216,8555,4003,4173,8513,2995,3827,9044,1620,3012,5845,7676,6978,4453,6445,6100,7426,7176,7275,8737,3609,6007,8318,3604,5192,8506,3270,5486,8325,3220,5197,8771,3868,6983,8044,6928,9283,8705,835,1206,9206,1971,921,7175,5663,1542,8582,5575,1610,7924,7448,4946,8345,6703,3296,4450,7470,5773,5963,3560,1302,4519,3564,1304,3868,5650,2263,4155,6237,3846,8784,5421,2453,9286,2580,2708,7163,9312,6991,8965,6362,5218,4452,7745,6987,6290,9205,7210,5000,2031,3099,5946,3787,3852,4444,3977,3785,4112,2768,3716,2946,6095,2520,2878,3610,1036,2629,1686,292,837,4480,2635,934,3612,1106,3328,5495,4819,2084,6447,5915,1224,5953,4162,1011,7034,4760,1432,7460,5741,2476,7478,5985,2532,8863,6130,1660,8937,6125,2321,2967,4064,2225,3607,4216,1445,4003,4173,1487,2995,3827,956,1620,3012,2574,7176,7275,1263,3609,6007,1682,3604,5192,1494,3270,5486,1675,3220,5197,1229,3868,6983,1956,6928,9283,1295,835,1206,794,1971,921,1418,5575,1610,2825,5663,1542,1655,6703,3296,2076,7448,4946,3779,179,1407,3907,1709,581,5547,1713,580,1216,5421,2453,714,2580,2708,2837,9312,6991,1035,6362,5218,4414,9267,7200,2560,107,1221,3721,7572,4919,2978,1620,3012,6279,7572,4919,7437,0,909,7022,1620,3012],"i":[0,1,2,7,8,9,7,9,10,19,20,21,9,10,27,19,24,23,19,23,22,22,29,23,35,4,36,3,37,38,3,38,6,1,39,15,1,15,40,18,41,13,18,13,12,15,18,16,42,43,44,42,44,2,0,45,41,0,41,18,6,38,46,46,23,5,6,46,5,14,49,8,26,18,15,26,15,28,20,52,21,18,27,10,20,53,54,20,54,55,45,44,56,61,27,62,61,62,63,69,21,55,69,70,71,69,71,72,70,71,75,81,82,58,57,60,83,57,83,84,56,85,66,56,66,86,66,67,41,87,88,89,60,90,83,90,59,71,60,59,90,65,63,93,50,74,66,50,66,41,55,21,52,52,20,55,41,66,27,54,70,69,54,69,55,92,50,94,62,93,63,66,65,93,66,93,62,86,64,65,86,65,66,64,63,65,63,64,86,71,63,90,92,74,50,50,74,67,50,67,66,74,92,67,85,63,86,85,86,66,83,90,63,83,63,85,71,91,72,71,59,91,83,90,59,88,43,89,58,57,43,58,43,88,57,44,43,95,58,88,96,86,66,96,66,41,41,67,13,44,56,86,44,86,96,84,56,44,84,83,85,84,85,56,58,82,60,58,60,57,72,71,70,71,77,75,71,69,78,71,78,77,78,76,75,78,75,77,69,70,76,69,76,78,70,75,76,74,66,62,66,62,27,72,97,69,70,61,63,70,63,71,54,45,61,54,61,70,45,27,61,91,59,60,91,60,82,84,56,57,56,44,57,96,41,45,96,45,44,41,18,26,41,26,50,18,10,15,18,41,27,53,20,19,53,19,22,48,51,26,50,26,51,50,51,94,9,8,49,11,14,8,39,15,14,39,14,11,15,9,49,15,49,14,8,39,11,23,46,8,48,26,28,28,16,48,26,15,16,26,16,28,38,40,8,38,8,46,40,15,39,40,39,8,23,47,5,23,24,47,38,46,5,2,44,45,2,45,0,3,42,2,4,42,3,89,43,42,98,18,15,98,15,39,18,12,16,37,1,40,37,40,38,37,2,1,2,98,39,2,39,1,4,3,6,4,6,36,24,22,23,23,31,32,23,32,19,23,29,31,19,32,30,19,30,22,32,31,29,32,29,30,22,30,29,28,15,9,15,10,9,53,22,54,24,19,100,45,7,10,45,10,27,54,22,7,54,7,45,22,23,8,22,8,7,47,36,6,47,6,5,1,3,2,37,3,1,98,2,0,98,0,18]},{"p":[6653,6478,3454,7013,5619,1621,6605,4659,3213,7122,3610,1036,7045,1410,492,8964,2927,3227,9335,3060,1164,8830,5302,1760,8830,5004,3030,6672,5495,4819,8566,5655,4627,8454,6992,5364,7312,7402,5502,8603,6521,3530,6991,8638,5729,5000,8716,5526,8126,8002,5832,8224,7471,7007,8190,8908,6361,5000,7647,5508,6850,2870,3761,5000,1702,3029,9026,1796,2826,5000,7196,6770,7242,7205,6940,8474,3440,4910,7651,3329,4145,8760,3742,6631,7811,6932,8592,8120,6943,9303,8862,1646,833,5000,3562,1303,5000,4643,3168,5000,6396,3729,7051,8880,6754,5000,8566,7112,5000,2946,3633,5000,3192,4082,3347,6478,3454,3395,4659,3213,2987,5619,1621,2878,3610,1036,2919,907,833,1036,2927,3227,1170,5004,3030,1170,5302,1760,665,3060,1164,3328,5495,4819,2688,7402,5502,1546,6992,5364,1434,5655,4627,1397,6521,3530,2985,8661,5721,1776,7471,7007,1874,8002,5832,1810,8908,6361,3150,2870,3761,974,1796,2826,2758,7205,6940,1526,3440,4910,2349,3329,4145,1240,3742,6631,2189,6932,8592,1880,6943,9303,1138,1646,833,5000,1718,580,2934,8898,6737,2978,1620,3012,5000,5495,4819,7022,1620,3012],"i":[0,1,2,5,6,7,5,7,8,9,10,11,9,11,12,11,16,17,24,23,19,24,19,12,20,5,25,20,25,26,3,1,7,3,7,6,0,12,11,0,11,13,12,14,16,12,16,11,24,11,17,36,21,20,32,20,26,32,26,2,36,20,37,38,39,40,43,44,45,43,45,46,47,48,49,47,49,50,49,53,54,58,48,19,58,19,23,56,60,59,56,59,43,41,46,45,41,45,40,38,51,49,38,49,48,48,49,54,48,54,52,58,53,49,36,56,21,32,39,60,32,60,56,36,37,56,36,32,56,66,58,23,66,23,35,58,49,48,52,58,66,52,54,53,52,53,58,57,43,46,57,46,64,49,48,52,45,44,51,39,38,33,39,33,32,38,48,19,38,19,33,42,31,65,42,41,31,41,39,32,41,32,31,19,48,52,19,52,15,40,45,51,40,51,38,42,64,41,64,46,41,63,58,62,53,58,63,59,44,43,60,39,44,60,44,59,43,67,56,44,49,51,44,50,49,39,47,50,39,50,44,32,68,47,32,47,39,68,19,48,68,48,47,40,39,41,36,20,32,34,35,23,34,23,24,24,12,11,14,24,17,14,17,16,14,34,24,22,30,6,22,6,5,11,14,12,7,13,8,0,33,19,0,19,12,2,32,33,2,33,0,3,31,32,3,32,2,4,31,3,4,65,31,19,14,12,19,15,14,1,0,13,1,13,7,30,3,6,4,3,30,17,29,24,29,28,24,25,5,8,26,25,8,26,8,2,5,20,69,8,11,10,8,13,11,68,9,12,68,12,19,32,2,9,32,9,68,2,8,10,2,10,9,1,3,2]},{"p":[6522,6323,3686,6512,5482,1874,6740,3587,1141,6753,1454,504,9152,3882,1472,8754,5986,3862,7919,6979,6299,6483,7065,6685,6588,8390,6425,3765,8410,6455,8026,8399,6086,5699,2056,3235,6422,3297,3868,8296,3480,3990,9068,1899,2883,3712,7036,6648,8707,3648,6172,7998,6970,8883,7317,7312,7574,9172,1845,1055,8578,5518,1881,6739,7610,4948,3550,3584,1169,3740,5471,1900,3816,6243,3820,8148,7519,4975,3795,3454,3843,2919,907,833,848,3882,1472,2081,6979,6299,1246,5986,3862,1974,8399,6086,3702,2154,3328,1704,3480,3990,932,1899,2883,1293,3648,6172,2002,6970,8883,2683,7312,7574,828,1845,1055,1422,5518,1881,3261,7610,4948,1852,7519,4975],"i":[0,5,6,0,6,7,6,17,7,7,17,18,0,21,10,0,10,5,2,22,23,2,23,1,0,24,15,0,15,7,13,14,19,24,15,29,24,29,30,29,15,36,15,37,36,24,30,31,24,31,40,33,38,34,11,26,32,11,12,26,9,31,29,9,29,15,39,28,33,31,41,29,41,30,29,30,41,31,39,33,30,27,22,3,40,31,9,23,39,24,39,30,24,22,28,39,22,39,23,27,38,28,27,28,22,33,32,26,33,34,32,9,15,40,26,24,30,26,30,33,38,33,28,40,15,24,7,9,15,9,7,8,8,7,6,8,6,10,20,13,4,25,6,5,10,6,25,5,10,25,20,5,13,1,23,24,1,24,0,3,22,2,21,8,10,20,0,5,1,0,20,3,2,4,3,4,19,2,1,20,2,20,4,13,11,14,13,12,11,8,21,7,24,0,7,24,7,15,26,12,0,26,0,24,12,13,5,12,5,0,19,4,13,21,0,7]},{"p":[5000,4924,4251,8548,4774,2055,5000,5148,2043,8774,1982,1606,8412,4246,5032,7638,7912,5948,5000,7661,5729,7992,3004,4134,5000,2740,3705,4864,1627,2052,5000,7940,7016,7604,7358,7927,8771,3868,6983,8345,6703,3296,1452,4774,2055,1344,1820,1582,1588,4246,5032,2368,7952,5952,2008,3004,4134,2396,7358,7927,1229,3868,6983,1655,6703,3296],"i":[0,1,2,7,8,9,1,5,13,10,6,5,10,5,11,0,2,14,18,9,8,14,21,17,10,19,17,10,17,6,6,17,0,0,16,18,0,18,8,21,16,17,14,16,21,16,15,18,16,14,15,15,14,2,15,2,9,2,14,17,2,17,6,19,17,16,17,16,0,6,0,2,6,0,5,0,8,7,0,7,4,1,13,4,13,5,4,4,3,1,4,7,3,3,2,1,2,6,5,2,5,1,11,5,4,5,0,4]}]},"scanBone":{"sourceSha":"4061aa6f984c2f8e1d92670463893c267f32571a","sourceTriangles":631,"sourceBounds":[[0.143608,-0.623444,0.0323565],[0.589754,0.421838,0.861077]],"lods":[{"p":[3146,7990,3271,5682,7216,3207,3477,933,2239,4012,587,3741,4814,1206,3166,521,1722,5187,757,1270,4971,9401,6166,9119,9121,5246,9079,7815,5143,9596,9323,5266,7695,9572,6648,7545,7773,6885,9621,8796,985,7224,9157,1163,6546,9019,1859,7453,8010,7310,8343,8482,1683,7439,9238,6239,6386,9032,5097,6516,6320,6107,9942,7727,670,6897,8483,7338,6487,6611,7732,8922,8750,1896,6893,6388,5346,9711,7859,589,5399,7959,1742,6549,8052,5129,6107,6622,7850,7590,5139,5137,9124,7616,1958,5087,8511,5594,7484,7401,5840,6722,7567,6525,4952,5420,6961,9409,6252,8260,6694,3780,5219,8955,5097,624,6415,6236,978,6194,4764,7786,8212,6926,1568,5118,5119,7520,8636,3772,6449,9437,4882,1873,8249,4940,1138,8088,6730,5289,4933,6274,594,4596,6597,8043,5426,4981,8653,7638,4159,7253,8985,5256,509,5142,6392,569,3698,6900,5931,6051,5752,8697,6014,7366,5612,3948,2726,5993,9195,7221,4915,5282,3817,2107,7465,2963,1886,6763,6254,1849,3569,6583,4847,3703,5844,6088,5340,3365,1031,6492,3417,7867,8040,6411,6890,3387,3087,383,7457,5701,7896,4296,2363,703,7670,5136,6082,4679,2187,435,6146,3206,5273,8499,2621,5447,8609,4607,9024,5032,1398,1213,7283,6587,5770,2646,5530,5416,3508,1970,5268,7892,5102,568,2176,2665,8545,7090,1989,6115,7615,3476,9422,5553,2073,1903,7185,1060,4949,7742,5218,6619,2244,5905,4705,2409,2845,9179,6286,1088,250,6771,4722,5947,3723,5131,2383,1958,5029,4971,2102,366,5733,8046,1697,2037,6332,1754,663,5471,1581,7676,7608,3620,6176,3373,3254,9048,3719,1820,6195,6617,3314,513,869,900,2373,6171,2519,9549,4313,3822,6595,4575,4607,2417,754,596,5280,7021,4517,2950,933,413,6489,6597,3249,7534,2470,760,8889,5715,4591,4909,943,335,8102,6069,3665,5517,2296,3574,2200,782,4559,6225,612,1392,9417,5134,3109,6028,2690,960,6365,5502,3678,6736,993,3693,5374,770,1821,9612,3296,4135,3090,287,2729,5870,1945,1442,8793,1986,1291,9387,2079,707,9744,3617,129,9770,612],"i":[2,3,4,10,7,8,10,11,7,8,7,9,13,14,15,12,7,16,11,16,7,9,7,12,18,11,10,10,19,18,9,12,20,14,13,21,16,23,12,15,17,21,14,24,15,22,11,18,15,21,13,15,14,27,24,27,14,26,24,14,17,15,27,23,16,29,14,21,26,28,19,10,11,29,16,25,9,20,9,25,30,12,23,20,24,26,31,28,10,32,32,10,33,18,19,34,20,23,35,36,11,22,31,27,24,37,25,20,29,11,36,28,32,33,21,17,39,35,23,40,17,27,39,30,25,37,41,27,31,26,21,38,35,40,42,37,20,43,27,41,39,20,35,43,19,28,46,36,22,48,22,18,34,21,39,38,23,29,49,50,35,42,26,38,51,28,33,53,53,46,28,31,26,52,48,22,34,49,40,23,36,48,54,26,51,47,19,46,55,37,43,56,57,28,46,38,51,39,55,34,19,39,41,51,45,59,44,52,26,47,58,44,59,41,31,60,52,60,31,43,35,50,61,55,46,46,53,62,59,45,63,51,41,47,50,42,64,34,55,65,63,45,66,42,40,64,67,48,34,68,45,44,29,36,54,45,68,66,43,50,64,49,29,54,73,54,48,44,58,74,69,46,62,65,55,75,76,61,46,77,37,71,69,62,53,75,55,61,40,49,79,46,69,76,41,60,47,37,72,71,64,80,43,77,71,72,65,67,34,81,49,54,78,60,52,58,59,82,79,64,40,47,4,51,56,43,80,60,4,47,37,83,72,83,37,56,65,75,84,67,65,1,85,75,61,79,49,86,74,58,82,68,87,66,86,49,81,68,44,74,69,88,76,78,89,60,48,67,73,89,4,60,76,85,90,90,85,61,76,90,61,80,91,56,73,81,54,70,63,66,70,63,93,72,83,77,94,80,64,65,84,1,63,70,59,87,70,66,82,59,92,0,67,1,83,56,91,64,79,94,51,4,3,88,69,95,6,59,70,0,96,67,67,96,73,75,85,84,59,6,92,97,80,77,83,77,97,80,77,83,88,95,76,74,82,99,81,73,100,99,82,92,95,69,101,90,76,95,6,70,93,78,102,89,92,5,99,103,97,83,80,105,91,80,94,105,4,89,2,1,84,106,92,6,5,100,73,96,78,98,102,94,79,107,85,90,108,102,104,89,94,107,109,89,111,2,90,95,110,112,84,85,79,86,113,113,86,81,105,97,103,79,113,107,105,115,97,89,102,111,102,104,111,106,0,1,106,84,116,85,108,112,84,112,116,95,114,110,100,96,118,108,90,117,105,94,109,104,102,119,104,119,111,90,110,117,114,120,110,81,100,113,95,120,114,0,106,121,110,120,117,122,96,0,113,100,123,122,0,121,100,118,123,96,122,118,124,122,121]},{"p":[3201,7104,2943,5401,7022,2891,3528,788,2761,5096,1002,2881,1011,1218,5210,8904,6700,8942,9167,5318,8900,9053,5332,7016,9097,6861,6856,7152,5216,9679,8836,1626,7055,6890,7189,9005,8935,2040,7210,6758,8027,8766,7065,1042,6641,8211,1505,5567,7263,1124,5060,8842,5250,5828,6826,7536,7316,4622,5215,9163,7361,5665,6302,7567,6525,4952,4833,7510,8591,7101,8140,6566,6996,5015,4989,5504,8429,7124,4821,1085,6991,3403,7308,8634,4881,1508,8247,7605,2216,5037,6597,8043,5426,5394,637,5016,6392,1147,3599,6735,5275,3458,3048,5295,8549,3243,2230,7314,3101,1048,6685,5431,6750,4840,6411,6890,3387,3109,8616,7011,5525,5898,4473,6364,2300,3556,4607,9024,5032,1455,818,6574,5232,5127,2868,1534,6537,8453,2997,9485,4933,1215,5133,8074,4727,4998,1139,4621,2755,1021,5543,2449,2488,863,7338,7363,1136,2353,6288,4937,6318,1262,952,5176,7337,3351,8784,3569,2216,5905,7195,4547,943,1101,3428,1124,1096,3822,6595,4575,1076,9153,5425,335,8102,6069,3428,5537,1250,3554,5512,2800,2064,6431,6477,960,6365,5502,3618,2308,673,3678,6736,993,1273,9581,2997,566,9444,1070],"i":[7,5,6,8,5,7,6,5,9,9,5,11,10,12,14,13,5,11,8,18,5,11,5,18,8,7,21,7,17,21,17,7,24,13,11,25,15,14,12,19,9,11,18,8,23,26,10,14,24,7,20,10,15,12,10,16,15,16,14,15,16,10,26,19,11,27,29,15,16,11,22,27,23,8,30,16,26,31,32,15,16,30,8,21,23,30,25,11,18,25,17,24,33,19,27,34,25,22,11,26,31,14,18,23,25,33,21,17,14,16,31,26,36,28,28,26,35,24,20,37,21,33,38,22,25,39,37,30,21,22,39,27,16,32,3,3,32,41,42,25,30,28,35,43,40,24,37,44,33,24,24,40,44,16,3,31,38,37,21,34,27,45,19,47,34,26,36,35,38,33,1,37,38,1,43,35,36,39,25,46,36,28,43,3,49,32,30,37,42,45,47,34,42,46,25,33,44,48,51,45,27,32,50,3,49,50,32,36,35,52,0,37,1,1,33,53,27,39,51,31,3,2,54,34,47,40,37,44,44,37,0,37,55,42,37,0,55,33,48,53,36,4,43,43,36,52,43,52,35,3,50,49,0,37,59,52,43,4,3,57,49,45,51,47,2,3,58,58,3,57,46,42,55,51,39,60,51,60,61,60,39,46,54,65,64,3,49,58,0,1,67,63,62,44,44,0,63,48,44,62,46,55,68,63,0,62,1,53,67,58,49,66,55,0,69,60,46,68,68,55,69]},{"p":[3310,8483,3639,6130,5853,3675,4223,626,3149,3783,1459,1174,1460,1287,6209,102,1376,4626,8910,5969,8860,8866,5921,6725,8565,1652,6653,6459,6503,9640,9004,1714,7631,6368,4901,9165,6118,7868,8389,6305,683,5983,8439,4801,6271,6374,8211,6465,6768,6278,6002,7768,6199,4873,3410,5526,8769,6436,1432,4068,5233,1494,8118,4164,1644,7992,4174,7952,8031,7221,4915,5282,3492,1100,6548,3670,4830,8611,6286,4644,3157,5701,7896,4296,2363,703,7670,1406,5492,8008,3903,6169,3397,5301,1721,1983,3321,9081,6026,5468,5528,2044,1581,7676,7608,5244,3689,1907,1228,4704,7954,1023,5719,6863,4455,3177,835,635,3688,6700,829,8803,5639,3866,5742,1112,1264,9678,3456,748,9430,1322],"i":[10,8,13,9,11,6,6,12,9,7,15,6,6,15,16,11,9,18,7,17,16,12,6,16,7,14,1,8,13,19,12,16,15,18,9,12,7,16,14,15,7,16,23,14,16,14,23,1,1,17,7,18,25,11,1,23,16,20,24,21,18,12,22,27,15,16,21,28,24,22,12,15,29,25,18,17,1,16,22,29,18,1,27,16,32,22,15,1,16,30,21,24,4,31,19,2,15,0,32,33,1,26,28,4,24,28,21,4,15,27,0,3,2,19,13,2,24,13,19,2,34,29,22,0,27,1,35,19,31,22,32,34,26,33,35,35,3,19,36,29,37,30,33,1,31,2,3,3,35,31,38,31,35,3,31,38,29,34,37,3,38,35,34,32,40,33,35,41,33,30,41,35,38,41,30,0,1,30,1,41,37,34,40,1,33,41,32,0,40,30,41,0,40,0,42,0,43,42]},{"p":[1875,8673,2192,4538,7028,2358,4570,2113,1448,5580,793,4821,1994,1332,5957,8934,5544,8310,7572,7389,8543,8760,1684,7233,7770,1520,5440,7885,5476,5453,4672,5427,9205,7650,7443,6028,5033,7825,8136,4437,1432,7719,5155,8420,4961,5440,5717,4442,1646,5264,7839,2148,1110,7238,1826,7681,7567,6885,4961,3117,4828,5201,1795,1687,9132,4979,1166,6285,5889,2966,6030,2089,3089,1296,665],"i":[5,6,10,6,5,11,11,5,9,10,6,12,3,8,7,12,6,14,6,11,14,8,3,2,10,12,18,14,9,20,20,9,19,9,14,11,13,17,4,18,16,10,14,20,1,18,12,21,15,20,9,21,12,14,0,14,1,23,20,15,0,21,14]}]}};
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
  const raw=(HOST_KIT_V388[id]||HOST_KIT_V387[id]).lods[lod],src=id==='tooth'&&lod===0?refinedTooth:raw,b=mesh(m),base=b.v.length/8,P=[],N=[];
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
 // Imported torso carapace is shaped to the existing four-contact skeleton. A smaller closed core seals clipped shoulder/hip boundaries.
 body(stage===3?skin:stage===4?fiber:shell,[[0,q.rear,-.70-.09*t,.004,.004],[0,q.rear+.01,-.61-.08*t,.12,.13],[0,q.rear+.04,-.40,.179,.145],[.012,q.rear+.075,-.17,.196,.166],[.025,q.fore-.025,.07,.225+.025*t,.198],[.025,q.fore,.28,.242+.03*t,.215],[.014,q.fore-.035,.46,.17,.15],[0,q.fore-.075,.55,.07,.075],[0,q.fore-.08,.59,.003,.003]],Math.max(10,S>>1));
 kit(stage===3?skin:shell,'dragonTrunk',0,(a,b,c)=>{const thorax=Math.sin(Math.PI*(.10+.80*c)),width=(.40+.16*thorax+.055*t)*(1-.22*Math.pow(Math.max(0,c-.65)/.35,2)),asym=.014*Math.sin(c*6)+(.009+.013*t)*Math.sin(c*9.1)*thorax,shoulder=Math.exp(-((c-.73)**2)/.045);return [(a-.5)*width+asym,q.rear-.25+b*(.48+.045*t+.045*shoulder)+(q.fore-q.rear)*c,-.64-.055*t+c*1.19];});
 body(fiber,[[0,q.rear-.13,-.49,.004,.004],[0,q.rear-.14,-.34,.12,.12],[0,q.fore-.17,-.02,.17,.16],[0,q.fore-.20,.24,.17,.15],[0,q.fore-.14,.43,.09,.10],[0,q.fore-.11,.49,.004,.004]],Math.max(8,S>>1));
 // Sculpted open oral silhouette: upper cranium, separate mandible, recessed palate and rooted dentition.
 const hy=q.fore-.11,hz=q.headZ,headMat=stage<5?bone:shell,med=Math.max(8,S>>1),small=Math.max(6,S>>2);
 // V40.2 continuous cervical core: overlaps the thorax and cranial base and uses the shared head-weight field.
 const cervical=[[.012,q.fore-.015,q.frontZ-.09,.105,.115],[.009,q.fore-.025,hz-.30,.145+.012*t,.132],[.004,hy+.018,hz-.23,.126,.113],[0,hy+.044,hz-.135,.097,.082],[0,hy+.046,hz-.078,.025,.026]];
 sweep(stage===3?skin:fiber,cervical,0,med,.026);
 // Keep the jaw hinge anchored to the same rest frame as the shader.
 const jawHinge=[q.fore-.24,hz-.19];
 const anatomy={neck:cervical.map(p=>p.slice()),jawHinge,limbs:[]};
 // Head crown: sculpted dragon topology, reprojected into the HOST eyeless cranial profile.
 sweep(headMat,[[0,hy+.035,hz-.35,.048,.044],[0,hy+.072,hz-.25,.108,.092],[0,hy+.10,hz-.09,.10+.012*t,.086],[.012,hy+.065,hz+.09,.085,.06],[.009,hy+.035,hz+.23,.05,.039],[0,hy+.022,hz+.28,.004,.004]],9,med,.018);
 kit(headMat,'dragonCrown',9,(a,b,c)=>{const crown=.86+.10*Math.sin(Math.PI*c);return [(a-.5)*(.31+.033*t)*(1-.32*c)+(.008+.006*t)*Math.sin(c*5),hy+.005+b*(.26+.028*t)*crown-.018*c,hz-.29+c*.58];});
 // Keep the dark inner throat behind the visible gap instead of filling the mouth with a solid volume.
 sweep(dark,[[0,hy-.085,hz-.26,.002,.002],[0,hy-.105,hz-.17,.091,.087],[0,hy-.115,hz-.095,.072,.071],[0,hy-.12,hz-.035,.003,.003]],9,med,.02);
 sweep(dark,[[0,hy-.047,hz-.12,.003,.003],[0,hy-.043,hz+.015,.091,.022],[0,hy-.034,hz+.17,.067,.017],[0,hy-.028,hz+.25,.003,.003]],9,med,.018);
 // The internal floor and tongue are recessed below the tooth crowns, with the mandible.
 sweep(dark,[[0,hy-.187,hz-.137,.006,.004],[0,hy-.204,hz-.04,.067,.016],[0,hy-.219,hz+.105,.059,.014],[0,hy-.175,hz+.21,.008,.006]],11,med,.018);
 sweep(fiber,[[0,hy-.187,hz-.125,.005,.005],[.006,hy-.184,hz-.055,.044,.014],[.013,hy-.192,hz+.045,.039,.011],[.008,hy-.179,hz+.115,.022,.008],[.006,hy-.171,hz+.143,.003,.003]],11,small,.018);
 // Group 11 is the jaw hinge; every lower tooth and gum follows it.
 sweep(stage===3?skin:shell,[[0,hy-.13,hz-.23,.038,.027],[0,hy-.184,hz-.105,.074,.038],[0,hy-.221,hz+.045,.065,.030],[0,hy-.208,hz+.17,.052,.023],[0,hy-.155,hz+.26,.004,.004]],11,med,.025);
 kit(stage===3?bone:shell,'dragonMandible',11,(a,b,c)=>[(a-.5)*(.19+.018*t)*(1-.27*c),hy-.245+b*.084+.045*c*c,hz-.13+c*.39]);
 for(const side of [-1,1]){
  const x=side;
  sweep(edge,[[x*.041,hy-.057,hz-.13,.004,.006],[x*.097,hy-.045,hz-.035,.019,.019],[x*.092,hy-.039,hz+.075,.018,.017],[x*.069,hy-.035,hz+.19,.015,.013],[x*.026,hy-.029,hz+.252,.004,.004]],9,med,.025);
  sweep(edge,[[x*.040,hy-.151,hz-.14,.006,.006],[x*.083,hy-.178,hz-.025,.016,.021],[x*.082,hy-.186,hz+.07,.018,.017],[x*.063,hy-.178,hz+.175,.014,.014],[x*.025,hy-.15,hz+.245,.004,.004]],11,med,.03);
  const teeth=6+stage-3;
  for(let j=0;j<teeth;j++){const u=j/(teeth-1),z=hz-.025+u*.241,xx=x*(.088-.046*u),len=(.041+.035*Math.sin(Math.PI*u)+.010*Math.sin(j*2.4+side))*(1+.12*t),r=.012+.004*Math.sin(Math.PI*u);
   // Actual anatomical canine crown/root transformed into each irregular tooth socket.
   const toothWarp=(lower)=> (a,b,c)=>{const taper=1-.68*Math.pow(c,2.2),w=r*2.02*taper,lean=.012*Math.sin(j*2.17+side*1.9+(lower?1.5:0)),tilt=.17*Math.sin(j*1.83+side),px=(a-.5)*w,pz=(b-.5)*w*.90,offset=lower?hy-.191+u*.026:hy-.030;return [xx*(1-.07*c)+px*Math.cos(tilt)-pz*Math.sin(tilt)+lean*c,offset+(lower?1:-1)*c*len*(lower?.86:1.17),z+pz*Math.cos(tilt)+px*Math.sin(tilt)+c*c*(.019+.008*Math.sin(j*1.3+side))];};
   kit(bone,'tooth',9,toothWarp(false));kit(bone,'tooth',11,toothWarp(true),true);
  }
  // Overlapping jaw hinge musculature remains behind the tooth row.
  for(let j=0;j<(lod<2?3:1);j++){const dz=j*.036;
   sweep(fiber,[[x*.073,hy+.015,hz-.215+dz,.012,.013,0],[x*.108,hy-.045,hz-.185+dz,.025,.020,.20],[x*.109,jawHinge[0]-.016,hz-.162+dz,.023,.018,.68],[x*.085,hy-.171,hz-.111+dz,.013,.011,1]],12,small,.024);
  }
 }
 // Real upper and lower gingiva, recessed inside the alien mouth rim; original rim remains a connective seam.
 kit(edge,'gumUpper',9,(a,b,c)=>[(a-.5)*(.174+.012*t)*(1-.40*c),hy-.068+b*.041,hz-.060+c*.302]);
 kit(edge,'gumLower',11,(a,b,c)=>[(a-.5)*(.152+.012*t)*(1-.38*c),hy-.218+b*.039+.043*c*c,hz-.055+c*.295]);
 // Authentic scan-derived ossified plates, flattened and mirrored into shoulder armor.
 for(const side of [-1,1])kit(stage===3?bone:shell,'scanBone',0,(a,b,c)=>[side*(.12+.19*a+.018*Math.sin(c*4)),q.fore+.005+b*(.125+.037*t)*(side>0?1:.82),q.frontZ-.22+c*.32],side<0);
 // Carapace contours are provided by the imported torso; preserve only two connective ribs per flank.
 for(const side of [-1,1])for(let j=0;j<2;j++){
 const z=-.22+j*.26,y=q.fore-.07,x=side*(.19+.015*j),w=.025+.008*t;
 sweep(edge,[[x*.76,y+.09,z-.025,.009,.009],[x*1.05,y+.04,z,.029,.055],[x*1.30,y-.015,z+.025,.024,.057],[x*1.19,y-.13,z+.065,.020,.043],[x*.95,y-.19,z+.09,.005,.006]],0,Math.max(8,S>>1),.03);
 sweep(stage===3?bone:shell,[[x*.65,y+.13,z-.03,.003,.003],[x,y+.09,z,w,.045],[x*1.35,y-.015,z+.025,w*.9,.051],[x*1.21,y-.13,z+.065,w*.65,.035],[x*.90,y-.21,z+.09,.003,.003]],0,Math.max(8,S>>1),.03);
 }
 // Stage 4 develops embedded shoulder ossification; stage 5 grows low pathological cranial ridges.
 if(stage>=4)for(const side of [-1,1]){
 const x=side*(q.frontX-.045),z=q.frontZ-.09;
 sweep(shell,[[x*.75,q.fore-.035,z-.17,.003,.003],[x,q.fore+.05,z-.10,.085,.08],[x*1.06,q.fore+.13,z,.07,.065],[x*1.10,q.fore+.155+.025*t,z-.07,.039,.036],[x*1.08,q.fore+.166+.045*t,z-.15,.002,.002]],0,Math.max(10,S>>1),.04);
 if(stage===5)sweep(shell,[[side*.10,hy+.05,q.headZ-.16,.04,.04],[side*.139,hy+.077,q.headZ-.18,.043,.025],[side*.151,hy+.087,q.headZ-.26,.028,.018],[side*.143,hy+.064,q.headZ-.34,.002,.002]],9,Math.max(8,S>>1));
 }

 // A single torn fabric strip and crew badge embedded in flank, not a human torso.
 if(stage<5)body(cloth,[[-.17,q.rear+.06,-.48,.004,.004],[-.21,q.rear+.08,-.30,.035,.12],[-.24,q.fore-.04,-.08,.024,.14],[-.21,q.fore-.08,.10,.003,.003]],Math.max(8,S>>1));
 // Limbs use their own rest coordinates: Y along the two connected segments, group 1..4, 5..8 for distal claws.
 for(let k=0;k<4;k++){
 const front=k<2,side=k%2?1:-1,x=side*(front?q.frontX:q.rearX),z=front?q.frontZ:q.rearZ,y=front?q.fore:q.rear,wide=front?(side>0?1.16:1):.83,r=.115*wide*(1+.13*t),g=k+1;
 const elbowY=y*.52,elbowZ=z+(front?-.13:.15),footZ=z+(front?.12:-.13);
 anatomy.limbs.push({root:[x,y,z],hinge:[x*1.10,elbowY,elbowZ],ankle:[x*1.12,.09,footZ],radius:r});
 // Short overlapping joint sleeve spans the two segment caps, deformed by the shared hinge field.
 sweep(stage===3?skin:fiber,[[x*1.08,elbowY+.055,elbowZ+(z-elbowZ)*.16,r*.52,r*.50,.70],[x*1.10,elbowY,elbowZ,r*.70,r*.71,1],[x*1.105,elbowY-.055,elbowZ+(footZ-elbowZ)*.16,r*.52,r*.50,1]],g,Math.max(6,S>>2),.018);
 sweep(stage===3?(front&&side>0?fiber:skin):stage===4&&side<0?skin:shell,[[x*.72,y+.055,z,.060,.067,0],[x,y,z,r,r*.96,0],[x*1.08,y*.78,(z+elbowZ)*.5,r*.84,r*.78,.48],[x*1.10,elbowY,elbowZ,r*.65,r*.69,1]],g,S,.04);
 sweep(stage===3?(front&&side>0?fiber:skin):stage===4&&front&&side>0?fiber:shell,[[x*1.10,elbowY,elbowZ,r*.65,r*.69,0],[x*1.12,elbowY*.60,(elbowZ+footZ)*.5,r*.47,r*.48,.5],[x*1.12,.09,footZ,r*.46,r*.46,1]],g+4,S,.035);
 // Imported anatomy is warped into the two limb bones; retain an embedded tendon at the hinge.
 if(front&&side>0){
  kit(fiber,'biceps',g,(a,b,c)=>[x*(1+.10*c)+r*.47+(a-.5)*r*1.78,y+.015+(elbowY-y-.015)*c,z+(elbowZ-z)*c+(b-.5)*r*1.90+.025*Math.sin(Math.PI*c)]);
  kit(fiber,'brachialis',g+4,(a,b,c)=>[x*(1.10+.02*c)+r*.27+(a-.5)*r*(1.24-.36*c),elbowY+(.102-elbowY)*c,elbowZ+(footZ-elbowZ)*c+(b-.5)*r*(1.42-.44*c)]);
  sweep(bone,[[x*1.10+r*.45,elbowY+.018,elbowZ,.008,.009],[x*1.12+r*.38,elbowY*.60,(elbowZ+footZ)*.5,.014,.012],[x*1.12+r*.23,.12,footZ,.004,.004]],g+4,Math.max(6,S>>2),.02);
 }
 // Actual dragon foot and digit topology, mirrored and fitted to each existing distal IK segment.
 sweep(ankle,[[x*1.12,.116,footZ-.027,.033*wide,.030,1],[x*1.12,.065,footZ,.055*wide,.044,1],[x*1.12,.055,footZ+.060,.049*wide,.030,1],[x*1.12,.04,footZ+.10,.004,.004,1]],g+4,Math.max(8,S>>1));
 kit(claw,front?'dragonForeFoot':'dragonRearFoot',g+4,(a,b,c)=>[x*1.12+side*(a-.5)*(.132*wide+.012*t),.013+b*.096,footZ-.065+c*(.25+.025*t)],side<0);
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
 // Straightened and reassembled source tail armor: a flexible closed core beneath overlapping imported segments.
 sweep(shell,[[0,q.rear+.015,-.45,.096,.092],[0,q.rear-.02,-.78,.060,.055],[.035,q.rear-.09,-1.00-.10*t,.035,.033],[.08,q.rear-.19,-1.12-.12*t,.019,.019],[.11,q.rear-.23,-1.26-.15*t,.002,.002]],10,Math.max(10,S>>1),.028);
 for(let j=0;j<4;j++){const u=j/3,scale=1-.62*u,z=-.65-u*(.49+.12*t);kit(shell,'dragonTailArmor',10,(a,b,c)=>[.085*u+(a-.5)*.18*scale,q.rear-.045-.17*u+(b-.5)*.20*scale,z+(c-.5)*(.29+.06*t)*scale]);}
 (asset.beastSilhouetteV403||={})[stage+':'+lod]=applySilhouetteV403(M,q,stage);
 // Measure conservative animated height envelope from every generated LOD, including head rotation.
 const pivotY=q.fore-.10,pivotZ=q.headZ-.23;let top=0;
 for(const part of M.values())for(let i=0;i<part.v.length;i+=8){const y=part.v[i+1],z=part.v[i+2],group=part.v[i+6];let bound=y+.085;if(group===9||group===11||group===12||(group===0&&z>q.headZ-.35))bound=pivotY+Math.hypot(y-pivotY,z-pivotZ)+.23;else if(group>=1&&group<=8)bound=y+.32;top=Math.max(top,bound);}
 (asset.beastHeightV384||={})[stage]=Math.max(asset.beastHeightV384[stage]||0,top);
 (asset.beastKitV387||={})[stage+':'+lod]=imported;
 (asset.beastAnatomyV402||={})[stage+':'+lod]=anatomy;
 const name='beast375_'+stage+(lod?'L'+lod:''),legacy='infected'+stage+(lod?'L'+lod:'');gpu[name]=Array.from(M.entries()).flatMap(([m,b])=>makeMesh(b.v,b.i,m));if(!gpu[name].length)throw Error('Beast mesh missing: '+name);gpu[legacy]=gpu[name];(asset.infectedLOD['beast375_'+stage]||=[])[lod]=gpu[name].reduce((n,p)=>n+p.count/3,0);asset.infectedLOD['infected'+stage][lod]=asset.infectedLOD['beast375_'+stage][lod];
 }
}

// V41: independently authored HOST quadrupeds. Every surface is generated from
// original anatomical control sections, not from the reference images or borrowed creature geometry.
// Eight-float vertex format and existing 0..12 animation groups remain intact.
// Reference-informed original reconstruction: hidden depth and unseen surfaces estimated.
function referenceSkeletonV411(stage){
 const v=[{fore:1.03,rear:.74,frontZ:.39,rearZ:-.49,frontX:.205,rearX:.18,headZ:.81},{fore:.88,rear:.60,frontZ:.34,rearZ:-.49,frontX:.31,rearX:.235,headZ:.67},{fore:.85,rear:.65,frontZ:.42,rearZ:-.56,frontX:.255,rearX:.205,headZ:.80}][stage-3];
 return {...v,t:(stage-3)/2};
}
function initBeastsV410(){
 const material=(name,col,rough)=>{let id=asset.mats.findIndex(m=>m.name===name);if(id<0){id=addMat(name,[...col,1]);asset.mats[id].rough=rough;}return id;};
 const skin=material('bio_skin',[.20,.21,.18],.64),shell=material('bio_shell',[.05,.06,.05],.59),fiber=material('bio_fiber',[.13,.045,.04],.43),bone=material('bio_bone',[.44,.40,.32],.54),cloth=material('bio_cloth',[.07,.08,.08],.91),dark=material('bio_dark',[.011,.009,.010],.78),edge=material('bio_edge38',[.09,.02,.021],.35),ankle=material('bio_ankle38',[.063,.054,.048],.75),claw=material('bio_claw38',[.027,.023,.020],.34);
 const designs=[
  {width:.83,depth:.74,shoulder:.94,waist:.78,head:.68,snout:.45,tail:1.37,armor:3,teeth:5,limb:.64,hip:.86},
  {width:1.38,depth:1.46,shoulder:1.51,waist:1.24,head:1.36,snout:.25,tail:1.44,armor:4,teeth:8,limb:1.46,hip:1.20},
  {width:.92,depth:.87,shoulder:1.02,waist:.63,head:.96,snout:.40,tail:1.72,armor:7,teeth:9,limb:.76,hip:.86}
 ];
 for(let stage=3;stage<=5;stage++)for(let lod=0;lod<4;lod++){
  const q=referenceSkeletonV411(stage),p=designs[stage-3],t=q.t,S=[28,20,12,8][lod],med=[16,12,8,6][lod],small=[8,7,6,5][lod],M=new Map(),features={};
  const mesh=m=>{if(!M.has(m))M.set(m,{v:[],i:[]});return M.get(m);};
  // Closed, variable elliptical section loft; transport the frame along the curve.
  // Vertex normals are accumulated from actual surface triangles, not sphere approximations.
  function loft(m,points,g=0,sides=S,texture=.025,feature='core',tooth=false){
   const b=mesh(m),P=[],N=[],I=[],rows=[],sub=lod===0&&sides>=24?2:1;
   const curve=(a,b,c,d,u,k)=>{const u2=u*u,u3=u2*u;const x=.5*(2*b[k]+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u2+(-a[k]+3*b[k]-3*c[k]+d[k])*u3);return k>=3?Math.max(.001,Math.min(Math.max(b[k],c[k])*1.15,x)):x;};
   for(let j=0;j<points.length-1;j++)for(let h=0;h<sub;h++){const a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)],u=h/sub;rows.push([...Array.from({length:5},(_,k)=>curve(a,b,c,d,u,k)),(b[5]||0)*(1-u)+(c[5]||0)*u]);}
   rows.push(points[points.length-1]);let U=null;
   for(let j=0;j<rows.length;j++){
    const v=rows[j],a=rows[Math.max(0,j-1)],c=rows[Math.min(rows.length-1,j+1)],axis=norm(c.slice(0,3).map((x,k)=>x-a[k]));
    const ref=Math.abs(axis[0])>.94?[0,0,1]:[1,0,0];
    U=U?norm(U.map((x,k)=>x-dot(U,axis)*axis[k])):norm(ref.map((x,k)=>x-dot(ref,axis)*axis[k]));
    if(Math.hypot(...U)<.5)U=norm(cross(axis,ref));const V=norm(cross(axis,U));
    for(let k=0;k<sides;k++){
     const ang=TAU*k/sides,f=j/Math.max(1,rows.length-1),co=Math.cos(ang),si=Math.sin(ang),r=1+texture*(.65*Math.sin(ang*3+f*5)+.40*Math.sin(ang*7-f*7)+.25*Math.cos(ang*11+f*9));
     P.push(v.slice(0,3).map((x,i)=>x+r*(U[i]*co*v[3]+V[i]*si*v[4])));N.push([0,0,0]);
    }
   }
   for(let j=0;j<rows.length-1;j++)for(let k=0;k<sides;k++){const a=j*sides+k,bb=j*sides+(k+1)%sides,c=a+sides,d=bb+sides;I.push(a,bb,c,bb,d,c);}
   const addCap=(j,first)=>{const k=P.length;P.push(rows[j].slice(0,3));N.push([0,0,0]);for(let s=0;s<sides;s++){const a=j*sides+s,b=j*sides+(s+1)%sides;I.push(k,first?b:a,first?a:b);}};
   addCap(0,true);addCap(rows.length-1,false);
   for(let i=0;i<I.length;i+=3){const [a,c,d]=I.slice(i,i+3),nn=cross(P[c].map((x,k)=>x-P[a][k]),P[d].map((x,k)=>x-P[a][k]));if(Math.hypot(...nn)<1e-12)continue;for(const j of [a,c,d])for(let k=0;k<3;k++)N[j][k]+=nn[k];}
   const base=b.v.length/8;
   for(let i=0;i<P.length;i++){const n=norm(N[i]);if(!P[i].every(Number.isFinite)||Math.hypot(...n)<.98)throw Error('Invalid original loft '+feature);const j=Math.min(rows.length-1,Math.floor(i/sides));b.v.push(...P[i],...n,g,tooth?1:(rows[j][5]||0));}
   for(let i=0;i<I.length;i+=3)b.i.push(base+I[i],base+I[i+1],base+I[i+2]);
   features[feature]=(features[feature]||0)+I.length/3;
  }
  const F=q.fore,R=q.rear,H=q.headZ,hy=F-.11,front=q.frontZ,rear=q.rearZ;
  const W=p.width,D=p.depth,head=p.head,tip=H+p.snout,root=H-.26;
  const eye=material('bio_eye',[.12,.085,.035],.30);
  const hide=stage===3?skin:stage===4?skin:shell,plate=stage===3?skin:shell;
  // One neck-to-pelvis envelope, with tucked abdomen and the high load-bearing thorax.
  loft(hide,[[0,R-.005,-.77,.009,.009],[0,R-.01,-.62,.15*p.hip,.12*D],[0,R+.025,-.43,.21*p.hip,.17*D],[.008,R-.04,-.21,.15*p.waist,.12*D],[.015,R-.015,-.03,.16*p.waist,.14*D],[.015,F-.005,.14,.24*W,.23*D],[.018,F+(stage===3?.09:stage===4?.12:.025),.30,.27*p.shoulder,.25*D],[.01,F+(stage===3?.04:stage===4?.02:-.025),.44,.19*W,.17*D],[.005,hy+.01,H-.23,.13*head,.12],[0,hy+.04,H-.12,.09*head,.075],[0,hy+.03,H-.07,.015,.015]],0,S,.055,'thorax');
  // Sternum/abdomen, integrated rib roots, and diagonal scapular attachments.
  loft(fiber,[[0,R-.10,-.51,.008,.008],[0,R-.15,-.31,.12*p.waist,.085],[0,F-.18,.03,.17*W,.13],[0,F-.19,.23,.18*W,.12],[0,hy-.09,H-.18,.078,.075],[0,hy-.075,H-.12,.005,.005]],0,med,.045,'sternum');
  for(const side of [-1,1]){
   for(let j=0;j<p.armor;j++){
    const u=j/(p.armor-1),z=.35-u*.64,y=F-.015-u*.095,xx=side*(.21*W*(1-.26*u)),r=(stage===3?.012:.025)+.022*(1-u),m=stage===3?skin:plate;
    loft(m,[[side*.035,y+.15,z-.08,.005,.005],[xx*.60,y+.14,z-.05,r*.72,.048],[xx,y+.075,z+.01,r,.062],[xx*1.13,y-.035,z+.045,r*.80,.052],[xx*.92,y-.13,z+.065,r*.48,.034],[xx*.54,y-.17,z+.08,.003,.003]],0,med,.065,'ribArmor');
   }
   const sx=side*q.frontX;
   loft(stage===3?fiber:plate,[[sx*.40,F+.04,front-.25,.009,.009],[sx*.72,F+.135,front-.18,.065*p.shoulder,.060],[sx,F+.15,front-.06,.083*p.shoulder,.075],[sx*1.12,F+.065,front+.045,.073,.065],[sx*1.02,F-.025,front+.12,.035,.035],[sx*.82,F-.07,front+.15,.004,.004]],0,med,.055,'scapula');
   loft(fiber,[[sx*.52,F-.02,front-.19,.009,.008],[sx*.83,F+.01,front-.10,.061,.055],[sx*1.11,F-.07,front+.03,.065,.045],[sx*1.06,F-.15,front+.12,.017,.015]],0,med,.04,'shoulderMuscle');
  }
  // Eyeless skull with a wedge-shaped brow, recessed palatal roof, paired jaw beams and an open oral silhouette.
  const skull=stage===3?[[0,hy+.09,root-.08,.045,.045],[0,hy+.115,root,.135*head,.105],[.006,hy+.13,H-.09,.148*head,.11],[.01,hy+.085,H+.08,.125*head,.083],[.006,hy+.015,H+.22,.10*head,.054],[0,hy-.025,tip-.055,.058*head,.036],[0,hy-.048,tip,.007,.006]]:
   stage===4?[[0,hy+.07,root-.08,.06,.06],[0,hy+.14,root,.13*head,.13],[0,hy+.17,H-.08,.15*head,.155],[.006,hy+.11,H+.045,.139*head,.116],[0,hy+.052,tip-.055,.105*head,.068],[0,hy+.012,tip,.06,.04]]:
   [[0,hy+.07,root-.13,.035,.045],[0,hy+.13,root-.035,.115*head,.10],[.006,hy+.18,H-.07,.145*head,.112],[.012,hy+.12,H+.07,.132*head,.092],[.006,hy+.045,H+.21,.092*head,.064],[0,hy+.005,tip-.05,.055,.038],[0,hy-.025,tip,.008,.008]];
  loft(stage===3?skin:shell,skull,9,S,.035,'cranium');
  if(stage===3)loft(claw,[[0,hy-.006,H+.25,.054,.036],[0,hy-.04,tip-.06,.046,.034],[0,hy-.066,tip+.025,.019,.014],[0,hy-.07,tip+.045,.003,.003]],9,med,.035,'rostrum');
  loft(dark,[[0,hy-.07,root,.012,.012],[0,hy-.09,H-.14,.082*head,.074],[0,hy-.057,H+.02,.091*head,.022],[0,hy-.045,tip-.035,.044,.013],[0,hy-.035,tip,.004,.004]],9,med,.025,'palate');
  loft(dark,[[0,hy-.146,root,.006,.006],[0,hy-.205,H-.07,.065*head,.038],[0,hy-.216,H+.10,.068*head,.026],[0,hy-.185,tip-.055,.036,.018],[0,hy-.145,tip-.012,.003,.003]],11,med,.02,'oralFloor');
  loft(fiber,[[0,hy-.182,H-.14,.009,.009],[.008,hy-.184,H-.01,.049*head,.018],[.012,hy-.19,H+.10,.040,.014],[0,hy-.167,tip-.085,.004,.004]],11,med,.035,'tongue');
  for(const side of [-1,1]){
   const x=side;
   if(stage<5){const ex=x*(stage===3?.076:.165),ey=hy+(stage===3?.061:.075),ez=H+(stage===3?.10:.085),er=stage===3?.017:.023;loft(dark,[[ex*.87,ey,ez-.034,.003,.003],[ex,ey,ez,.037,.030],[ex*.96,ey,ez+.035,.003,.003]],9,med,.015,'eyeSocket');loft(eye,[[ex,ey,ez-.017,.003,.003],[ex+x*.012,ey,ez,er,er*.72],[ex,ey,ez+.017,.003,.003]],9,small,.008,'eye');}
   loft(stage===3?skin:shell,[[x*.052,hy-.126,H-.215,.034,.036],[x*.104*head,hy-.168,H-.12,.047,.040],[x*.111*head,hy-.204,H+.045,.036,.032],[x*.083*head,hy-.19,H+.18,.026,.026],[x*.032,hy-.141,tip-.025,.017,.016],[0,hy-.137,tip-.005,.005,.005]],11,med,.045,'mandible');
   loft(edge,[[x*.065,hy-.052,H-.12,.014,.014],[x*.105*head,hy-.04,H+.015,.023,.019],[x*.09*head,hy-.035,H+.15,.021,.015],[x*.036,hy-.026,tip-.03,.008,.008]],9,med,.025,'upperGum');
   loft(edge,[[x*.065,hy-.148,H-.13,.014,.014],[x*.097*head,hy-.177,H+.015,.022,.020],[x*.084*head,hy-.169,H+.16,.019,.016],[x*.029,hy-.128,tip-.03,.008,.008]],11,med,.025,'lowerGum');
   loft(fiber,[[x*.065,hy+.04,H-.24,.014,.014,0],[x*.12*head,hy-.024,H-.185,.040,.024,.2],[x*.121*head,hy-.107,H-.151,.032,.023,.65],[x*.095*head,hy-.162,H-.10,.015,.013,1]],12,med,.04,'jawMuscle');
   // Tapered curved rooted enamel, staggered length and spacing; lower teeth inherit jaw group.
   for(let j=0;j<p.teeth;j++){
    const u=j/(p.teeth-1),z=H-.075+u*(p.snout+.041),xx=x*(.101*head*(1-.62*u)),r=(stage===3?.009:.013)+.005*Math.sin(Math.PI*u),len=(.044+.033*Math.sin(Math.PI*u)+.013*Math.cos(j*2.1+side))*(1+.10*t)*(stage===3?.62:1);
    for(const lower of [false,true]){
     const y=lower?hy-.179+.047*u:hy-.039+.013*u,d=lower?1:-1,L=len*(lower?.82:1);
     loft(bone,[[xx,y,z,r*.82,r*.82],[xx,y+d*L*.25,z+.002,r,r*.92],[xx*.98,y+d*L*.64,z+.009,r*.58,r*.54],[xx*.93,y+d*L,z+.018,.001,.001]],lower?11:9,small,.025,'teeth',true);
    }
   }
   // Original recessed cranial ridges, not ornamental horns.
   if(stage>=4)loft(shell,[[x*.042,hy+.105,H-.21,.008,.008],[x*.104*head,hy+.174,H-.11,.032,.037],[x*.105*head,hy+.145,H+.04,.033,.031],[x*.062,hy+.092,H+.19,.007,.008]],9,med,.055,'cranialRidge');
  }
  // Four articulated limbs: the rest pivots match the existing IK shader exactly.
  for(let k=0;k<4;k++){
   const isFront=k<2,side=k%2?1:-1,x=side*(isFront?q.frontX:q.rearX),y=isFront?F:R,z=isFront?front:rear,g=k+1,ey=y*.52,ez=z+(isFront?-.13:.15),fz=z+(isFront?.12:-.13),r=.118*p.limb*(isFront?(stage===4?1.26:1.09):.89)*(isFront&&side>0?1.10:1);
   const limbMat=stage===3?skin:stage===4?skin:shell;
   loft(limbMat,[[x*.66,y+.055,z,.049,.047],[x*.91,y+.025,z,r*.97,r],[x*1.05,y*.82,z+(ez-z)*.40,r*.95,r*.77],[x*1.10,ey+.075,ez+(z-ez)*.15,r*.71,r*.70],[x*1.10,ey,ez,r*.60,r*.64]],g,S,.05,'upperLimb');
   loft(limbMat,[[x*1.10,ey,ez,r*.60,r*.64],[x*1.10,ey-.075,ez+(fz-ez)*.20,r*.58,r*.56],[x*1.12,.23,fz+(ez-fz)*.40,r*.40,r*.42],[x*1.12,.115,fz,r*.36,r*.36],[x*1.12,.09,fz,r*.32,r*.32]],g+4,S,.035,'lowerLimb');
   loft(fiber,[[x*1.08,ey+.056,ez+(z-ez)*.13,r*.52,r*.52],[x*1.10,ey,ez,r*.69,r*.69],[x*1.11,ey-.055,ez+(fz-ez)*.13,r*.52,r*.52]],g,small,.04,'hinge');
   // Deep diagonal tendon on the upper and lower segments, anchored at the same pivots.
   loft(fiber,[[x*.90,y+.008,z-.045,.011,.012],[x+side*r*.62,y*.80,(z+ez)*.5,.038,.034],[x*1.10+side*r*.27,ey+.015,ez,.012,.012]],g,med,.035,'tendon');
   loft(ankle,[[x*1.10+side*r*.22,ey-.012,ez,.011,.012],[x*1.12+side*r*.25,.25,(ez+fz)*.5,.020,.018],[x*1.12,.105,fz-.018,.013,.012]],g+4,small,.035,'tendon');
   if(stage>=4)loft(shell,[[x*.97,y+.015,z-.02,.014,.014],[x+side*r*.44,y*.83,z+(ez-z)*.29,r*.65,r*.46],[x*1.12,ey+.045,ez,r*.30,r*.28]],g,med,.065,'limbPlate');
   loft(ankle,[[x*1.12,.115,fz-.025,.029,.032],[x*1.12,.064,fz+.015,.054*p.limb,.044],[x*1.12,.045,fz+.10,.055*p.limb,.026],[x*1.12,.035,fz+.13,.012,.013]],g+4,med,.035,'paw');
   // Distinct long load-bearing toes and hooked terminal claws, not a single solid foot.
   for(let j=0;j<4;j++){
    const o=(j-1.5)*.029*p.limb,xx=x*1.12+o,spread=o*1.32,reach=.125+.028*(1-Math.abs(j-1.5)/1.5);
    loft(ankle,[[xx,.051,fz+.056,.016,.018],[x*1.12+spread,.043,fz+.105,.019,.015],[x*1.12+spread,.035,fz+reach,.013,.011]],g+4,small,.035,'digits');
    loft(claw,[[x*1.12+spread,.036,fz+reach-.008,.013,.013],[x*1.12+spread,.04,fz+reach+.023,.011,.012],[x*1.12+spread,.012,fz+reach+.065,.001,.001]],g+4,small,.025,'claws');
   }
  }
  // Segmented, smoothly narrowing tail, integrated into the pelvis; only the tail group bends.
  loft(stage===3?skin:shell,[[0,R+.01,-.44,.105,.094],[0,R-.01,-.65,.079,.070],[.023,R-.04,-.85,.056,.052],[.054,R+(stage===5?.015:-.105),-1.02,.037,.037],[.09,R+(stage===5?.13:-.18),-p.tail+.10,.021,.020],[.12,R+(stage===5?.23:-.23),-p.tail,.003,.003]],10,med,.045,'tail');
  for(let j=0;j<(stage===3?3:stage===4?5:9);j++){const u=j/(stage===3?2:stage===4?4:8),z=-.67-u*(p.tail-.76),y=R-.02+(stage===5?.20*u*u:-.15*u),r=.071*(1-.63*u);loft(plate,[[.05*u,y,z+.06,r*.65,r*.52],[.075*u,y+.018,z,r,r*.70],[.095*u,y-.02,z-.065,r*.44,r*.47]],10,med,.05,'tailPlate');}
  // Low irregular neck crest, overlapping heavy dorsal shell or split bony spinal ridge.
  for(let k=0;k<(stage===3?4:stage===4?3:6);k++){
   const u=k/(stage===3?3:stage===4?2:5),z=.33-u*.75,y=F+(stage===3?.14:stage===4?.29:.13)-u*(F-R+.045),w=stage===3?.035:stage===4?.10:.042;
   loft(stage===3?skin:shell,[[0,y-.07,z-.075,w*.72,.04],[0,y+.025,z-.02,w,.056],[.008*Math.sin(k*2),y+(stage===3?.095:stage===4?.09:.075),z+.025,w*.38,.031],[0,y+.03,z+.071,.003,.003]],0,small,.06,'dorsalPlate');
  }
  if(stage===5)for(const side of [-1,1])for(let k=0;k<3;k++){
   const z=.29-k*.13,x=side*(.11+k*.025),y=F+.13-k*.035;
   loft(shell,[[x*.66,y-.035,z+.06,.019,.021],[x,y+.045,z,.038,.030],[x*1.07,y+.085,z-.08,.028,.021],[x*.99,y+.035,z-.13,.004,.004]],0,small,.05,'splitSpine');
  }
  // Host remnant: asymmetric surviving workwear, tapering into the torso rather than floating.
  if(stage===3)loft(cloth,[[-.12,R+.02,-.49,.012,.012],[-.19*p.hip,R+.04,-.34,.044,.075],[-.21*W,F-.04,-.13,.038,.095],[-.18*W,F-.09,.05,.005,.006]],0,med,.07,'hostRemnant');
  let top=0,triangles=0;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],groups=new Set();
  for(const b of M.values()){
   triangles+=b.i.length/3;for(let i=0;i<b.v.length;i+=8){const y=b.v[i+1],z=b.v[i+2],g=b.v[i+6];groups.add(g);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],b.v[i+k]);hi[k]=Math.max(hi[k],b.v[i+k]);}let bound=y+.085;if(g===9||g===11||g===12||g===0&&z>H-.35)bound=F-.10+Math.hypot(y-(F-.10),z-(H-.23))+.23;else if(g>=1&&g<=8)bound=y+.32;top=Math.max(top,bound);}
  }
  if(triangles>20000||groups.size!==13||lo[1]<0||!Number.isFinite(top))throw Error('Original creature budget or anatomy '+stage+':'+lod+' '+triangles);
  const name='beast375_'+stage+(lod?'L'+lod:''),legacy='infected'+stage+(lod?'L'+lod:'');
  gpu[name]=Array.from(M.entries()).flatMap(([m,b])=>makeMesh(b.v,b.i,m));gpu[legacy]=gpu[name];
  if(lod===1&&gpu[name][0]?.vao&&typeof beastFootPart87==='function'){const parts=[];let i=0;for(const b of M.values()){const part=gpu[name][i++],sub=beastFootPart87(b.v,b.i,part,stage,null,true);if(sub)parts.push(sub);}gpu['footView87_'+stage]=parts;}
  (asset.infectedLOD['beast375_'+stage]||=[])[lod]=triangles;(asset.infectedLOD['infected'+stage]||=[])[lod]=triangles;
  (asset.beastHeightV384||={})[stage]=Math.max(asset.beastHeightV384[stage]||0,top);
  (asset.beastOriginalV410||={})[stage+':'+lod]={triangles,features,lo,hi,top,groups:[...groups].sort((a,b)=>a-b),design:p,skeleton:q};
 }
}


async function initTripoStage3V412(stage=3){
 const node=document.getElementById('tripo-stage'+stage);if(!node)throw Error('Tripo GLB URL missing');
 let buf,lastError;
 for(let attempt=0;attempt<(stage===5?3:1);attempt++){
  try{const response=await fetch(node.dataset.src,{cache:attempt?'reload':'default'});if(!response.ok)throw Error('Tripo GLB HTTP '+response.status);buf=await response.arrayBuffer();if(buf.byteLength<20||(stage===5&&buf.byteLength!==20955148))throw Error('Tripo GLB incomplete');break;}catch(e){lastError=e;buf=null;}
 }
 if(!buf)throw lastError||Error('Tripo GLB unavailable');
 const dv=new DataView(buf);
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==buf.byteLength)throw Error('Tripo GLB header');
 const jsonSize=dv.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jsonSize))),bin=28+jsonSize;
 if(dv.getUint32(24+jsonSize,true)!==0x004e4942)throw Error('Tripo binary chunk');
 const primitive=doc.meshes[0].primitives[0],get=(id,Type)=>{const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3}[a.type];return new Type(buf,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*n);};
 const p=get(primitive.attributes.POSITION,Float32Array),n=get(primitive.attributes.NORMAL,Float32Array),uv=get(primitive.attributes.TEXCOORD_0,Float32Array),inds=get(primitive.indices,Uint32Array);
 const nv=stage===5?264252:stage===4?266137:114726,ni=stage===5?1503918:stage===4?1503738:614370;if(p.length!==nv*3||inds.length!==ni||uv.length!==nv*2)throw Error('Tripo original topology mismatch');
 const material=doc.materials[primitive.material],textureIds=[material.pbrMetallicRoughness.baseColorTexture.index,material.normalTexture.index,material.pbrMetallicRoughness.metallicRoughnessTexture.index];
 const tex=[];
 if(stage===5)for(let i=0;i<16&&gl.getError()!==gl.NO_ERROR;i++){}
 for(const id of textureIds){const im=doc.images[doc.textures[id].source],view=doc.bufferViews[im.bufferView];const bm=await createImageBitmap(new Blob([new Uint8Array(buf,bin+(view.byteOffset||0),view.byteLength)],{type:im.mimeType}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});gl.activeTexture(gl.TEXTURE0);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bm);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);setAnisoV362(gl.TEXTURE_2D,16);gl.generateMipmap(gl.TEXTURE_2D);perfV28.textureBytes+=Math.ceil(bm.width*bm.height*16/3);bm.close();tex.push(textures.push(t)-1);}
 if(stage===5){const error=gl.getError();if(error!==gl.NO_ERROR)throw Error('Stage5 texture GPU error '+error);}
 const rig=stage===5?globalThis.HOST_STAGE5_RIG_V415(p,n,uv,inds):stage===4?globalThis.HOST_STAGE4_RIG_V413(p,n,uv):null;const verts=rig?rig.verts:new Float32Array(p.length/3*8);
 if(!rig)for(let i=0;i<p.length/3;i++){let a=3*i,t=2*i,o=8*i;verts[o]=-p[a+2]*1.70;verts[o+1]=p[a+1]*1.70;verts[o+2]=p[a]*1.70;verts[o+3]=-n[a+2];verts[o+4]=n[a+1];verts[o+5]=n[a];verts[o+6]=uv[t];verts[o+7]=uv[t+1];}
 const mid=addMat('tripo_stage'+stage+'_original',[1,1,1,1],tex[0]);Object.assign(asset.mats[mid],{normal:tex[1],mrV412:tex[2],tripoV412:true,tripoStage4V413:stage===4,tripoStage5V415:stage===5,rough:.65,metal:0,finishV358:0,surfaceV358:0});
 const renderIndices=rig?.indices||inds,mesh=makeMesh(verts,renderIndices,mid);if(rig){const vao=mesh[0].vao;gl.bindVertexArray(vao);const wb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,wb);gl.bufferData(gl.ARRAY_BUFFER,rig.weights,gl.STATIC_DRAW);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,2,gl.FLOAT,false,24,16);gl.bindVertexArray(null);perfV28.vertexBytes+=rig.weights.byteLength;}perfV28.vertexBytes+=verts.byteLength;perfV28.indexBytes+=renderIndices.byteLength;
 if(stage===5){const error=gl.getError();if(error!==gl.NO_ERROR)throw Error('Stage5 mesh GPU error '+error);}
 try{const foot=beastFootPart87(verts,renderIndices,mesh[0],stage,rig?.weights,false);if(foot)gpu['footView87_'+stage]=[foot];}catch(e){gl.bindVertexArray(null);console.warn('HOST foot view fallback',e);}
 // Use uploaded creature at every LOD; Stage 5 display pedestal is excluded.
 for(let lod=0;lod<4;lod++){const tail=lod?'L'+lod:'';gpu['beast375_'+stage+tail]=mesh;gpu['infected'+stage+tail]=mesh;}
 asset.infectedLOD['beast375_'+stage]=asset.infectedLOD['infected'+stage]=Array(4).fill(renderIndices.length/3);
 // Measure only indexed surfaces (the stage 5 display base is excluded).
 let crown=0;
 for(const index of renderIndices)crown=Math.max(crown,verts[8*index+1]);
 (asset.crown46||={})[stage]=crown;
 asset.beastHeightV384[stage]=stage===5?1.43:stage===4?1.38:1.16;const info={vertices:p.length/3,triangles:renderIndices.length/3,textureMaps:3,rig:stage===5?'six source-matched two-bone chains; head and tail':'four source-matched two-bone chains; head and tail',...(rig?{unfoldedTailVertices:rig.tailVertices,tailLength:rig.sourceTailLength,tailTip:rig.tailTip,bounds:rig.bounds}: {})};if(stage===5){asset.tripoStage5V415={...info,legCounts:rig.legCounts,removedTriangles:rig.removedTriangles};}else if(stage===4)asset.tripoStage4V413=info;else asset.tripoStage3V412=info;console.info('HOST V41.6 Tripo original stage '+stage+' ready',info);
}

function verifyStage5MeshV416(){
 const info=asset.tripoStage5V415,mesh=gpu.beast375_5;
 if(!info||info.vertices!==264252||info.triangles!==357366||info.textureMaps!==3||!mesh?.length||!mesh.every(part=>asset.mats[part.mat]?.tripoStage5V415))throw Error('Stage5 original mesh not installed');
 for(let lod=0;lod<4;lod++){const suffix=lod?'L'+lod:'';if(gpu['beast375_5'+suffix]!==mesh||gpu['infected5'+suffix]!==mesh)throw Error('Stage5 LOD alias mismatch');}
 document.documentElement.dataset.stage5Model='original-glb-888f422b9c7fd19ae3d5';
 document.documentElement.dataset.stage5Triangles=String(info.triangles);
 return info;
}
function initBraid50(){
 const verts=[],faces=[],N=48,M=8;
 for(let i=0;i<12;i++)for(let j=0;j<=N;j++)for(let k=0;k<M;k++){
  const a=k*2*Math.PI/M,b=verts.length/8,c=b+(k+1)%M-k;
  verts.push(i,j/N,0,Math.cos(a),Math.sin(a),0,j/N,k/M);
  if(j<N)faces.push(b,c,b+M,c,c+M,b+M);
 }
 const mat=addMat('tissue50',[.52,.105,.095,1]);
 asset.mats[mat].rough=.29;
 gpu.tissue50=makeMesh(verts,faces,mat);
}
function puzzleGeometry83(){
 for(const [name,color] of [['puzzleplate83',[.065,.10,.12,1]],['puzzlelog83',[.64,.31,.96,1]],['puzzleconsole83',[.11,.85,1,1]],['routebeacon84',[1,.49,.12,1]]])gpu[name]=boxMesh(addMat(name,color,-1,name!=='puzzleplate83'));
}
function flameMesh98(mat){
 const v=[],indices=[],N=8,R=5;
 for(let j=0;j<=R;j++){const t=j/R,r=.48*Math.sin(Math.PI*(.17+.83*t))*(1-t*.42);for(let i=0;i<=N;i++){const a=i/N*TAU,c=Math.cos(a),d=Math.sin(a);v.push(r*c+.17*t*t,t,r*d,c,.15,d,i/N,t);if(j<R&&i<N){const k=j*(N+1)+i;indices.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}}return makeMesh(v,indices,mat)
}
function disasterObjects98(objects,ring){
 const e=eventOps78();if(!e||e.f!==p.f||dist(p.x,p.y,e.x,e.y,ring.size)>22)return;
 const x=e.x,z=e.y-6.5,active=elapsed>=e.start;
 if(mode!=='hunter'){
  objects.push({k:'puzzleplate83',x,z,y:.018,rot:0,sc:[.86,.028,.86]});
  for(const a of [-1,1])objects.push({k:'routebeacon84',x:x+a*.33,z,y:.038,rot:0,sc:[.055,.025,.65]},{k:'routebeacon84',x,z:z+a*.33,y:.038,rot:0,sc:[.65,.025,.055]});
 }
 if(e.kind!=='fire'||!active)return;
 const t=performance.now()*.005;
 for(let i=0;i<5;i++){const a=i*2.4,h=.47+.26*Math.sin(t*1.2+i*2.8),xx=x+.63+Math.cos(a)*.20,zz=z+.43+Math.sin(a)*.20;objects.push({k:i%2?'fireCore98':'fireFlame98',x:xx,z:zz,y:.04,rot:a+t*.08,sc:[.18+.07*Math.sin(t+i),h,.18]})}
}
function puzzleObjects83(objects,ring){
 disasterObjects98(objects,ring);
 for(const q of routeMarkers84())if(q.f===p.f&&dist(p.x,p.y,q.x,q.y,ring.size)<12){
  const x=q.x,z=q.y-6.5,k='routebeacon84';objects.push({k:'puzzleplate83',x,z,y:.018,rot:0,sc:[.78,.028,.78]});
  for(const s of [-1,1])objects.push({k,x:x+s*.3,z,y:.036,rot:.785,sc:[.06,.018,.23]},{k,x,z:z+s*.3,y:.036,rot:.785,sc:[.23,.018,.06]});
 }
 if(!isArena()||mode==='hunter'||!enabledOps78()||p.life<=0)return;
 const state=net?.entered?netState?.puzzles83:puzzles83;
 for(const e of state||[])if(!e.done){const q=e.seen?e.console:e.log;if(q.f!==p.f||dist(p.x,p.y,q.x,q.y,ring.size)>12)continue;
  const x=q.x,z=q.y-6.5,k=e.seen?'puzzleconsole83':'puzzlelog83';
  objects.push({k:'puzzleplate83',x,z,y:.017,rot:0,sc:[.76,.028,.76]});
  for(const side of [-1,1])objects.push({k,x:x+side*.31,z,y:.035,rot:0,sc:[.055,.016,.64]},{k,x,z:z+side*.31,y:.035,rot:0,sc:[.64,.016,.055]});
 }
}
function initExtras(){initPlaza91();initBraid50();refineEquipmentV35();initArchitectureV35();initLayersV357();if(!bloodMeshes82)initBlood82();initAbandonedPuddleV365();initSurfaceDetailV362();finishCreatureMaterialsV372();initBeastsV410();rackMesh();initInteriorV30();initPropVisualV34();puzzleGeometry83();gpu.fireFlame98=flameMesh98(addMat('fireFlame98',[1,.17,.025,1],-1,true));gpu.fireCore98=flameMesh98(addMat('fireCore98',[1,.72,.12,1],-1,true));
 for(let [name,c,metal,lit] of [['doorpanelcase29',[.095,.12,.14,1],.60,false],['doorpanelface29',[.22,.25,.26,1],.32,false],['doorpanellamp29',[.77,.095,.055,1],0,true],['doorpanelstripe29',[.63,.59,.42,1],.1,false]]){let id=addMat(name,c,-1,lit);asset.mats[id].metal=metal;asset.mats[id].rough=.47;gpu[name]=boxMesh(id);}
 makeSecondaryMouthV21();for(let [k,c,metal] of [['drawersteel',[.10,.13,.16,1],.55],['drawerfront',[.19,.24,.28,1],.48],['drawertray',[.085,.105,.12,1],.45],['drawerhandle',[.48,.50,.51,1],.8],['itemmetal',[.53,.56,.59,1],.65],['itemblue',[.08,.42,.66,1],.25],['itemamber',[.63,.33,.08,1],.2],['itemred',[.57,.09,.12,1],.25],['jawdark',[.09,.055,.05,1],.08],['jawbone',[.52,.40,.27,1],.04]]){let i=addMat(k,c);asset.mats[i].metal=metal;gpu[k]=k.startsWith('jaw')?taperedJaw(i):boxMesh(i);}let steel=addMat('shaft_steel',[.055,.075,.09,1]);asset.mats[steel].metal=.65;asset.mats[steel].rough=.38;gpu.shaftbox=boxMesh(steel);let mi=addMat('mouth_cavity',[.025,.016,.019,1]);let mr=addMat('mouth_rim',[.26,.19,.15,1]);gpu.mouthcavity=openMouthMesh(mi);gpu.mouthrim=mouthRimMesh(mr);for(let [key,c,metal] of [['buildingwall',[.16,.20,.24,1],.55],['buildingfloor',[.095,.12,.15,1],.70],['buildingceil',[.10,.13,.16,1],.5],['terminalcase',[.12,.18,.21,1],.5],['terminalface',[.08,.55,.48,1],.1],['liftred',[1,.025,.015,1],.1]]){let j=addMat(key,c);asset.mats[j].metal=metal;asset.mats[j].rough=.4;gpu[key]=boxMesh(j);}let light=addMat('shaft_light',[.61,.79,.92,1],-1,true);gpu.shaftlight=boxMesh(light);let yellow=addMat('shaft_yellow',[.75,.36,.025,1],-1,true);gpu.shaftyellow=boxMesh(yellow);let m=addMat('guide_yellow',[.97,.56,.018,1],-1,true);let vv=[],ii=[];for(let j=0;j<=12;j++){let x=j/12;vv.push(x,0,-.5,0,1,0,x,0,x,0,.5,0,1,0,x,1);if(j<12){let k=j*2;ii.push(k,k+3,k+2,k,k+1,k+3);}}gpu.floorstripe=makeMesh(vv,ii,m);}
function makeSign(code,label,ring){let key='sign_'+code;if(signCache[key])return key;let c=document.createElement('canvas');c.width=1024;c.height=160;let ctx=c.getContext('2d');ctx.fillStyle={A:'#1d354b',B:'#6b4f17',C:'#5c1d1d',D:'#245540'}[ring];ctx.fillRect(0,0,1024,160);ctx.strokeStyle='#edf7ff';ctx.lineWidth=8;ctx.strokeRect(11,11,1002,138);ctx.fillStyle='#f0f6ff';ctx.font='600 64px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(code+'  '+label,512,82,960);let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);let tex=textures.push(t)-1,m=addMat(key,[1,1,1,1],tex,true);gpu[key]=makeMesh([-.5,-.5,0,0,0,1,0,1, .5,-.5,0,0,0,1,1,1, .5,.5,0,0,0,1,1,0, -.5,.5,0,0,0,1,0,0],[0,1,2,0,2,3],m);signCache[key]=true;return key;}
let probeFloorV356=-1;let quality=1,pitch=0,crouchY=.82,probeKey='',probeFace=0,probeReady=false,probePos=[0,0,0],probeX=[1,0,0],probeY=[0,1,0],probeBox=[9,1.1,1.5],probeTarget=null,probeFront=0,probeCubes=[];
const faceDirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],faceUps=[[0,-1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,-1,0],[0,-1,0]];
const cubeSize=64,cubeFB=gl.createFramebuffer(),cubeDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,cubeDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,cubeSize,cubeSize);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,cubeDepth);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
for(let j=0;j<2;j++){let t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);for(let k=0;k<6;k++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,gl.RGBA,cubeSize,cubeSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeCubes.push(t);}
function cubePerspective(){let n=.035,f=65;return new Float32Array([1,0,0,0,0,1,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
let infectedDetailLabel='';
const clampV383=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(value)?value:0));
function beastScaleV384(stage){
 const big=[1.58,1.77,1.96][stage-3],top=asset.beastHeightV384?.[stage]||1.65;
 const k=Math.min(big*1.10,1.76/top,1.76/(asset.crown46?.[stage]||top));
 return asset.crown46?.[stage]?[k,k,k]:[big*1.10,k,big*1.10];
}
// pose.z carries vertical root displacement in mesh units, never a scale factor.
function beastPosture46(o,st){
 const sc=o.sc=beastScaleV384(st);
 if(!o.pose||!o.motion)return;
 const d=clampV383(o.pose[0],0,1),move=clampV383(o.motion[2],0,1);
 const fast=Math.max(o.pose[3]||0,clampV383((move-.52)/.45,0,1));
 const run=fast*move*(1-.74*d),phase=o.motion[1];
 const height=(asset.crown46?.[st]||asset.beastHeightV384?.[st]||1.65)*sc[1];
 const clearance=1.76-.50*d, jump=o.plazaAir91?0:Math.max(0,o.y||0);
 const fold=Math.min(.30*height,Math.max(.19*height*d,height+jump-clearance,0));
 // Limit visual jump travel when the legs cannot flex any further.
 if(!o.plazaAir91)o.y=Math.min(jump,Math.max(0,clearance-height+fold));
 const crouch=Math.max(d,clampV383(fold/Math.max(.01,.24*height),0,1));
 const neck=[.32,.36,.39][st-3]*sc[1];
 const bow=Math.asin(Math.min(.62,(.56*fold+.035*crouch)/neck));
 const [yaw,pitch]=o.gazeV382||[0,0];
 const nod=.066*run*Math.sin(phase+.55);
 const down=bow+nod-pitch*(1-.86*crouch);
 o.gazeV382=[yaw*(1-.35*crouch),asset.crown46?.[st]?down:-down];
 o.pose=[crouch,o.pose[1],fold/sc[1],fast*(1-.74*crouch)];
}
function selectInfectedLOD(o){if(!/^infected[1-5]$/.test(o.k))return;let base=o.k;if(/^infected[3-5]$/.test(base)){const beast='beast375_'+base[8];if(gpu[beast]){base=beast;beastPosture46(o,Number(base.slice(-1)));}}let d=Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5)),key=p.f+':'+base+':'+quality+':'+mode,forced=!!scare||mode==='lab',level=lodV28(d,lodHistoryV28.get(key),quality,forced),model=level?base+'L'+level:base;lodHistoryV28.set(key,level);if(!gpu[model]?.length&&gpu[base]?.length){level=0;model=base}if(gpu[model]?.length){o.k=model;infectedDetailLabel=(['HOST REMNANT','OSTEAL SHIFT','QUADRUPED HOST','CARAPACE GROWTH','APEX PARASITE'][Number(base.slice(-1))-1]||'HOST')+' · '+'LOD'+level+' · '+asset.infectedLOD[base][level].toLocaleString()+' tris';}}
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
// Animated meshes already have a selected LOD. Avoid a second prop detail pass.
// V55. Load each crew mesh on first use and keep the original until upload completes.
const crewEye55=.82,seatEye55=.36;
const crewURLs55=/*CREW_URLS_55*/[];
const crewPending55=new Map();
function decodeCrew55(buf){
 const head=new DataView(buf),count=head.getUint32(4,true),length=head.getUint32(8,true),bytes=head.getUint32(12,true);
 const at=16+13*count+(count%2);
 if(head.getUint32(0,true)!==0x35355648||!count||count>65535||!length||length%3||at+2*length+bytes!==buf.byteLength)throw Error('Bad survivor geometry');
 const pos=new Int16Array(buf,16,3*count),uv=new Uint16Array(buf,16+6*count,2*count),normal=new Int8Array(buf,16+10*count,3*count);
 const verts=new Float32Array(count*8),idx=new Uint16Array(buf,at,length);
 for(let i=0;i<count;i++){
  for(let k=0;k<3;k++){verts[i*8+k]=pos[3*i+k]/16000;verts[i*8+3+k]=normal[3*i+k]/127}
  verts[8*i+6]=uv[2*i]/65535;verts[8*i+7]=uv[2*i+1]/65535;
 }
 for(const n of idx)if(n>=count)throw Error('Bad survivor index');
 return {verts,idx,image:new Uint8Array(buf,at+2*length)};
}
async function loadCrew55(slot,key){
 const res=await fetch(crewURLs55[slot]);
 if(!res.ok)throw Error('Crew asset '+res.status);
 const {verts,idx,image}=decodeCrew55(await res.arrayBuffer());
 const bitmap=await createImageBitmap(new Blob([image],{type:'image/jpeg'}));
 const tex=gl.createTexture();
 try{
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  const mat=addMat(key,[1,1,1,1],textures.push(tex)-1);
  asset.mats[mat].rough=.65;
  gpu[key]=makeMesh(verts,idx,mat);
  const parts=splitCrew57(verts,idx,slot);
  gpu[key+'Body']=makeMesh(verts,parts.body,mat);
  for(let side=0;side<2;side++){
   const arm=parts.arms[side];
   gpu[key+'Arm'+side]=makeMesh(arm.verts,arm.idx,mat);
  }
  perfV28.textureBytes+=Math.ceil(bitmap.width*bitmap.height*16/3);
 }finally{bitmap.close()}
}
function crewActor55(b,pose){
 const slot=Number.isInteger(b.slot)&&b.slot>=0&&b.slot<4?b.slot:(Number(b.id)-1)&3;
 const key='crewSuit55_'+slot;
 if(!gpu[key]&&crewURLs55[slot]&&!crewPending55.has(slot)){
  crewPending55.set(slot,true);
  loadCrew55(slot,key).catch(e=>{console.warn('Crew fallback',slot,e);setTimeout(()=>crewPending55.delete(slot),30000)});
 }
 // Helmet centre is 0.164 below the crown in each packed mesh.
 const visor=[1.6399375,1.7115,1.5566875,1.662875][slot];
 const suit=!!gpu[key]?.length,s=suit?crewEye55/visor:.52;
 return {k:suit?key:'crew0',x:pose.x,z:pose.y-6.5,rot:b.seat?b.seat.rot:Math.PI/2-pose.heading,
  sc:[s,s,s],y:pose.jumpZ||0,wound82:b.stain82||b.inj59||0,motion:[suit?-55:-1,pose.gait||0,b.seat?0:pose.move??b.moving??0,elapsed],
  pose:[suit?[1.79,1.87,1.71,1.83][slot]:0,suit?visor-seatEye55/s:0,0,b.seat?b.seat.h/s:0]};
}

// V56. Presentation state only; physics, inventory and focus stay authoritative.
const actors56=new Map();
let local56=null;
function gesture56(kind){
 if(!p||mode==='hunter'||!running||scare||hidden||liftRide)return;
 const aim=focused&&focusValidV34(focusPositionV34)?focused:null;
 p.hands56={kind,start:performance.now()/1000,f:p.f,aim:aim?{x:aim.x,y:aim.y,a:p.a,tilt:pitch}:null};
}
function gestureFrame56(action,now){
 if(!action)return [0,0,0,0];
 const kind=action.kind,u=(now-action.start)/(kind==='service'?1.85:kind==='floor'?.86:.62);
 if(u<0||u>=1)return [0,0,0,0];
 const weight=ease(Math.min(1,u*4))*ease(Math.min(1,(1-u)*3.2));
 const pull=kind==='pull'||kind==='drawer'||kind==='floor';
 return [weight,weight*(pull?1-ease(u):ease(Math.min(1,u*1.7))),kind==='floor'?weight:0,kind==='service'?weight*(.65+.35*Math.sin(31*u)):0];
}
function sole56(r,x,y,z){
 let h=r.heightAt?.(x,y)??0;
 if(r.cratesV34?.length)for(const b of activeCratesV34(r)){
  if(b.age>=crateEndV34(b)&&b.h<=z+.18&&crateFootprintV34(r,b,x,y,b.tx,b.ty,.018))h=Math.max(h,b.h);
 }
 return Math.max(-.12,Math.min(.18,h-z));
}
function stride56(b,q,r,dt,now,local){
 const id=local?'self':'crew'+b.id,a=b.seat?Math.PI/2-b.seat.rot:(q.heading??p.a),z=q.jumpZ||0;
 let v=actors56.get(id);
 if(!v||v.owner!==p||v.r!==r||now-v.last>.32||Math.hypot(delta(q.x,v.x,r.size),q.y-v.y)>1.2){
  v={owner:p,r,x:q.x,y:q.y,z,last:now,yaw:a,phase:0,forward:0,side:0,move:0,turn:0,lean:0,low:0,air:0,land:0,fall:0,feet:[0,0],sit:b.seat?1:0,h:b.seat?.h||0,ev:b.ev56};
  actors56.set(id,v);
 }
 const blend=(x,t,k)=>x+(t-x)*(1-Math.exp(-dt*k)),cl=x=>Math.max(-1,Math.min(1,x));
 const dx=delta(q.x,v.x,r.size),dy=q.y-v.y,d=Math.hypot(dx,dy),speed=Math.min(3.9,d/dt);
 const turn=delta(a,v.yaw,TAU),c=Math.cos(a),s=Math.sin(a);
 v.yaw+=turn*(1-Math.exp(-dt*13));v.turn=blend(v.turn,cl(turn*2.6),12);
 const support=r.cratesV34?.length?crateSupportV34(r,{x:q.x,y:q.y,jumpZ:z}):0;
 const air=z>support+.014;
 if(air)v.fall=Math.max(v.fall,(v.z-z)/dt);
 else{if(v.fall>.35)v.land=Math.min(1.38,Math.pow(v.fall/3.9,1.5));v.fall=0}
 v.land*=Math.exp(-dt*9);v.air=blend(v.air,air?1:0,17);
 const seated=!!b.seat;
 if(!local&&typeof solid==="function"){
  v.brace=blend(v.brace||0,b.vault58>0?1:0,18);
  if(now>=(v.probe58||0)){
   v.probe58=now+.09;
   const near=x=>solid(b.f,wrap(q.x+.1*c-x*s,r.size),q.y+.1*s+x*c,false,z);
   v.shoulderTarget=Number(near(-.32))-Number(near(.32));
  }
  v.shoulder=blend(v.shoulder||0,v.shoulderTarget,10);
 }
 if(seated)v.h=b.seat.h;
 v.sit=blend(v.sit,seated?1:0,9);
 const m=seated||v.sit>.25||air?0:Math.min(1.25,speed/2.3);
 v.lean=blend(v.lean,cl((m-v.move)*1.35),10);
 v.move=blend(v.move,m,m>v.move?13:9);
 if(d>.0001&&!seated){
  v.forward=blend(v.forward,(dx*c+dy*s)/d,16);
  v.side=blend(v.side,(dy*c-dx*s)/d,16);
 }
 v.phase=(v.phase+dt*(7.2+v.move*5.4)*Math.min(1,v.move*4))%TAU;
 if(!local&&b.ev56!==v.ev){
  v.ev=b.ev56;
  if(b.act56)v.action={kind:b.act56,start:now};
 }
 const impulse61=Math.sin(Math.PI*(b.impact61||0)/.48);
 v.reaction61=[-(b.side61||0)*impulse61,(b.front61||1)*impulse61,b.grip61>0?1:0,0];
 v.injury59=b.carried59||b.haul59?6:b.down59?3:b.action59?4:b.inj59||0;
 const action=local?b.hands56:v.action;
 v.g=gestureFrame56(local&&action?.f!==p.f?null:action,now);
 const mark60=typeof markers60!=='undefined'&&markers60.find(t=>t.slot===(local?(net?.entered?netState?.me?.slot:-1):b.slot)&&t.until>elapsed+4.9);
 if(mark60&&!b.down59){const u=(mark60.until-elapsed-4.9)/1.1,w=Math.sin(Math.PI*u);v.g=[w,w*(mark60.danger?.55+.45*Math.sin(u*18):1),0,0]}
 if(typeof helper60!=='undefined'&&(local?keys.Digit5:b===helper60||b.working60)&&station60(world59(),b))v.g=[.85,.5+.45*Math.sin(now*10),.12,.4];
 if(b.action59){
  const press=b.action59==='revive'?.5+.5*Math.sin(now*11):.5+.3*Math.sin(now*6);
  v.g=[1,press,b.action59==='self'?.4:.75,.88];
 }
 v.low=blend(v.low,!seated&&((local?keys.KeyC:b.low56)||b.slideHop>0)?1:0,14);
 for(let j=0;j<2;j++){
  const sign=j?1:-1,step=sign*Math.sin(v.phase)*v.move*.14;
  const right=-sign*.066+step*v.side,along=step*v.forward+.035;
  const offset=air||seated?0:sole56(r,wrap(q.x+along*c-right*s,r.size),q.y+along*s+right*c,z);
  v.feet[j]=blend(v.feet[j],offset,19);
 }
 Object.assign(v,{last:now,x:q.x,y:q.y,z});
 return v;
}
function animateCrew56(o,v,self=false){
 if(o.motion[0]!==-55)return o;
 o.rot=Math.PI/2-v.yaw+.39*(v.shoulder||0);
 o.motion[1]=v.phase;o.motion[2]=v.move;
 o.pose[2]=v.injury59||0;o.dynamics54=v.reaction61;
 o.pose[3]=v.sit>.001?v.h/o.sc[1]:0;
 o.life47=[v.forward,v.side,v.turn,v.lean];
 o.react47=[v.low,v.air,v.land,v.sit];
 o.feet47=[v.feet[0]/o.sc[1],v.feet[1]/o.sc[1],Math.max(v.g[0],v.brace||0),v.g[2],v.g[1],v.g[3]];
 if(self)o.k+='Body';
 return o;
}
// Extract connected forearms below each sleeve cut. Weld UV seams for
// connectivity only; submitted triangles retain their original UVs and normals.
function splitCrew57(verts,idx,slot){
 const cut=[1.16,1.21,1.11,1.18][slot],n=verts.length/8;
 const parent=new Uint32Array(n),seams=new Map();
 for(let i=0;i<n;i++){
  const a=i*8;
  parent[i]=i;
  if(verts[a+1]>cut||verts[a+1]<.65)continue;
  const hash=(Math.round(verts[a]*16000)*65536+Math.round(verts[a+1]*16000))*65536+Math.round(verts[a+2]*16000);
  const prior=seams.get(hash);
  if(prior===undefined)seams.set(hash,i);else parent[i]=prior;
 }
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const below=j=>verts[idx[j]*8+1]<cut&&verts[idx[j+1]*8+1]<cut&&verts[idx[j+2]*8+1]<cut;
 for(let j=0;j<idx.length;j+=3)if(below(j)){
  const a=root(idx[j]);parent[root(idx[j+1])]=a;parent[root(idx[j+2])]=a;
 }
 const seed=[-1,1].map(sign=>{
  let best=Infinity,id=0;
  for(let i=0;i<n;i++){
   const a=i*8,d=(verts[a]*sign-.39)**2+(verts[a+1]-.84)**2+(verts[a+2]-.09)**2;
   if(d<best){best=d;id=i}
  }
  return root(id);
 });
 const body=[],arms=[[],[]];
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j],b=idx[j+1],c=idx[j+2];
  if(below(j)){
   const side=seed.indexOf(root(a));
   (side<0?body:arms[side]).push(a,b,c);
  }else{
   const upper=i=>verts[i*8+1]<cut+.14&&Math.abs(verts[i*8])<.183;
   if(upper(a)&&upper(b)&&upper(c))body.push(a,b,c);
  }
 }
 return {body,arms:arms.map(indices=>{
  const ids=Array.from(new Set(indices)),map=new Uint16Array(n);
  let low=cut;
  for(const i of ids)low=Math.min(low,verts[i*8+1]);
  function center(min,max){
   const v=[0,0,0];let count=0;
   for(const i of ids){
    const a=i*8;if(verts[a+1]<min||verts[a+1]>max)continue;
    for(let k=0;k<3;k++)v[k]+=verts[a+k];count++;
   }
   return v.map(x=>x/count);
  }
  const palm=center(low,low+.14),elbow=center(cut-.05,cut);
  const forward=norm(palm.map((x,k)=>x-elbow[k])),right=norm(cross([0,0,1],forward));
  const basis=[right,cross(forward,right),forward],out=new Float32Array(ids.length*8);
  ids.forEach((id,i)=>{
   map[id]=i;
   const a=id*8,b=i*8;
   for(let k=0;k<3;k++){
    const axis=basis[k];
    for(let j=0;j<3;j++){
     out[b+k]+=(verts[a+j]-palm[j])*axis[j];
     out[b+3+k]+=verts[a+3+j]*axis[j];
    }
   }
   out[b+6]=verts[a+6];out[b+7]=verts[a+7];
  });
  return {verts:out,idx:Uint16Array.from(indices,id=>map[id])};
 })};
}

function flashlight57(){
 if(gpu.light56)return;
 const bins=Array.from({length:4},()=>({v:[],i:[]}));
 function oval(k,x,y,z,w,h,d){
  const {v,i}=bins[k],base=v.length/8;
  for(let j=0;j<=8;j++)for(let l=0;l<=12;l++){
   const a=j*Math.PI/8,t=l*TAU/12,X=Math.sin(a)*Math.cos(t),Y=Math.cos(a),Z=Math.sin(a)*Math.sin(t);
   v.push(x+w*X,y+h*Y,z+d*Z,...norm([X/w,Y/h,Z/d]),l/12,j/8);
   const n=base+j*13+l;if(j&&l)i.push(n-14,n-13,n,n-14,n,n-1);
  }
 }
  oval(1,0,0,0,.021,.021,.084);oval(3,0,0,.061,.032,.032,.038);
  oval(2,0,0,.082,.033,.033,.008);oval(0,0,0,.09,.029,.029,.012);
  const colors=[[.85,.94,1],[.036,.049,.062],[.38,.43,.44],[.14,.17,.18]];
  gpu.light56=bins.flatMap(({v,i},j)=>makeMesh(v,i,addMat('light56_'+j,[...colors[j],1],-1,j===0)));
}
// Survivor presentation only. Local coordinates: camera right, up, forward.
let visor58=null;
function helmet58(v,dt,now){
 if(!v){if(visor58)visor58.hidden=true;return}
 if(!visor58){
  visor58=document.createElement('canvas');visor58.width=960;visor58.height=540;
  visor58.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
  visor58.setAttribute('aria-hidden','true');cv.after(visor58);
 }
 visor58.hidden=false;
 const effort=Math.min(1,Math.max(0,(v.move-.94)*3.1,1-(p.stam??STAMINA_MAX92)/STAMINA_MAX92));
 v.heat=(v.heat||0)+(effort-(v.heat||0))*(1-Math.exp(-dt*(effort>v.heat?1.25:.41)));
 const heat=v.heat,injured=p.life===1;
 if(now>=(v.breath||0)){
  v.breath=now+3.9-2.3*heat;
  noiseSfx(.74-.32*heat,.009+.019*heat,380,1320);
  noiseSfx(.9-.37*heat,.014+.023*heat,180,760,.39+(.42*(1-heat)));
  noiseSfx(.15,.006,1500,2800,.03);beep(186,132,.095,.003,.04);
 }
 if(now>=(v.beat||0)){
  v.beat=now+60/(65+69*heat+(injured?19:0));
  const gain=.005+.021*heat+(injured?.011:0);
  beep(84,42,.14,gain,0);beep(69,39,.12,gain*.68,.155);
 }
 if(now<(v.paint||0)&&v.injury===injured)return;
 v.paint=now+.065;v.injury=injured;
 const ctx=visor58.getContext('2d');if(!ctx)return;
 ctx.clearRect(0,0,960,540);
 ctx.beginPath();ctx.moveTo(0,94);ctx.quadraticCurveTo(5,15,132,4);
 ctx.quadraticCurveTo(480,-5,828,4);ctx.quadraticCurveTo(955,15,960,94);
 ctx.lineTo(960,426);ctx.quadraticCurveTo(949,512,819,530);ctx.quadraticCurveTo(480,546,141,530);
 ctx.quadraticCurveTo(11,512,0,426);ctx.closePath();
 ctx.save();ctx.shadowBlur=16;ctx.shadowColor='#02060a';ctx.strokeStyle='#090f15';ctx.lineWidth=17;ctx.stroke();
 ctx.strokeStyle='#43535e';ctx.lineWidth=3;ctx.stroke();ctx.restore();
 ctx.save();ctx.clip();
 const shine=ctx.createLinearGradient(0,0,0,140);
 shine.addColorStop(0,'rgba(155,206,233,'+(.064+.035*Math.sin(p.a*3)+(flash?.046:0))+')');
 shine.addColorStop(1,'rgba(154,201,227,0)');ctx.fillStyle=shine;ctx.fillRect(0,0,960,140);
 function line(x,y,X,Y,color,width){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 for(let j=0;j<28;j++){
  const x=j%2?24+j*37%105:830+j*31%102,y=25+j*97%450;
  line(x,y,x+4+j%14,y-7+j%12,'rgba(207,229,240,.13)',.68);
 }
 if(heat>.025){
  for(const x of [238,722]){
   const fog=ctx.createRadialGradient(x,565,8,x,565,182);
   fog.addColorStop(0,'rgba(207,229,240,'+heat*(.29+.088*Math.cos((v.breath-now)*TAU/(3.9-2.3*heat)))+')');
   fog.addColorStop(1,'rgba(185,213,220,0)');ctx.fillStyle=fog;ctx.fillRect(x-182,378,364,162);
  }
 }
 if(injured||damage>.1){
  for(let j=0;j<7;j++){
   let x=893,y=116;
   for(let k=0;k<5;k++){
    const a=j*.896+.27*Math.sin(j*7+k*4),X=x+Math.cos(a)*(14+j*2),Y=y+Math.sin(a)*18;
    line(x,y,X,Y,'rgba(207,235,244,.52)',1.4-k*.21);
    if(k===2)line(X,Y,X+19*Math.cos(a+.75),Y+19*Math.sin(a+.75),'#bcd6e361',.7);
    x=X;y=Y;
   }
  }
 }
 ctx.restore();
}
function grip58(item){
 if(!item)return 0;
 if(item==='key')return .36;
 if(['tranq','stab','vaccine'].includes(item))return .86;
 if(['hammer','crowbar','light'].includes(item))return .74;
 return .59;
}
// Two-link elbow solution in the shoulder-to-contact plane.
function reach58(x,y,z,side){
 const sx=.149*side,sy=-.145,sz=-.025;
 const dx=x-sx,dy=y-sy,dz=z-sz,flat=Math.hypot(dx,dz)||.001;
 const d=Math.hypot(flat,dy),a=.186,b=.223,L=Math.max(b-a+.001,Math.min(a+b-.001,d));
 const k=L/Math.max(.00001,d),angle=Math.atan2(dy,flat)+Math.acos(Math.max(-1,Math.min(1,(L*L+b*b-a*a)/(2*L*b))));
 return [sx+dx*k,sy+dy*k,sz+dz*k,-angle];
}
function equipment58(v,dt,now,r){
 const blend=(x,y,k)=>x+(y-x)*(1-Math.exp(-dt*k));
 const selectedItem=inv[selected]||null;
 if(v.equip===undefined){v.equip=selectedItem;v.swap=0;v.grip=grip58(selectedItem)}
 v.swap=blend(v.swap,v.equip===selectedItem?0:1,17);
 if(v.swap>.9)v.equip=selectedItem;
 v.grip=blend(v.grip,grip58(v.equip),16);
 v.leftGrip=blend(v.leftGrip||0,flash?.74:0,16);
 const c=Math.cos(p.a),s=Math.sin(p.a);
 if(now>=(v.probe58||0)){
  v.probe58=now+.045;
  const blocked=(z,x)=>solid(p.f,wrap(p.x+c*z-s*x,r.size),p.y+s*z+c*x,false,p.jumpZ||0);
  v.wallTarget=0;
  for(const z of [.25,.34,.44,.56])if(blocked(z,0)||blocked(z,.115)||blocked(z,-.115)){v.wallTarget=(.63-z)/.38;break}
  v.shoulderTarget=Number(blocked(.1,-.32))-Number(blocked(.1,.32));
 }
 v.wall=blend(v.wall||0,v.wallTarget,17);
 v.shoulder=blend(v.shoulder||0,v.shoulderTarget,10);
 const vault=Math.max(p.vault58||0,net?.entered?netState?.me?.vault58||0:0);
 v.brace=blend(v.brace||0,vault>0?1:0,18);
 const run=Math.max(0,(v.move-.89)*2.65)*(1-v.air)*(1-v.sit);
 v.stop=blend(v.stop||0,Math.max(0,-v.lean),14);
 v.bob=(p.inj59===1?-.026*Math.max(0,Math.sin(v.phase))*v.move:0)+.009*run*Math.sin(v.phase*2)-.017*v.stop;
 v.hands=[];
 for(const side of [-1,1]){
  const g=v.g,left=side<0,swap=left?0:v.swap,use=Math.max(left?g[3]:g[0],v.brace);
  const held=left?flash:v.equip,step=Math.sin(v.phase)*v.move;
  const avoid=v.wall*(1-use*.72);
  let x=side*(.137-.036*avoid)+.011*v.turn+.005*step+.024*v.shoulder;
  let y=-.102+(held?.035:0)-.022*v.land-.013*Math.max(0,-Math.sin(pitch))+.009*side*step+.006*Math.sin(now*2)-.12*swap-.026*avoid;
  let z=.254+.032*side*step+.019*v.lean-.105*avoid-.04*v.stop;
  let tx=side*(v.brace>.1?.104:g[3]>.01?.05:.012);
  let ty=-.012-.087*g[2]-.105*v.brace+.026*g[3];
  let tz=.277+.108*g[1]-.041*v.wall+.041*v.brace;
  const aim=p.hands56?.aim;
  if(aim&&use>.01&&v.brace<.1&&Number.isFinite(aim.x)&&Number.isFinite(aim.y)){
   const distance=Math.hypot(delta(aim.x,p.x,r.size),aim.y-p.y);
   const clamp=n=>Math.min(.095,Math.max(-.095,n));
   tx+=clamp(Math.sin(aim.a-p.a)*distance);
   ty+=clamp(Math.sin(aim.tilt-pitch)*distance);
   tz=Math.min(tz,Math.max(.145,distance/Math.max(.1,Math.cos(aim.tilt))-.04));
  }
  const ik=reach58(x+(tx-x)*use,y+(ty-y)*use,z+(tz-z)*use,side);
  ik[3]=(-.13+.48*avoid+.53*swap)*(1-use)+ik[3]*use;
  if(p.down59&&!p.carried59){
   ik[0]=side*.13;ik[1]=-.11+.025*step*side;ik[2]=.24+.055*side*step;ik[3]=-.05;
  }else if(p.action59==='revive'){
   ik[0]=side*.029;ik[1]=-.07+.025*Math.sin(now*11);ik[2]=.29;
  }else if(p.haul59||p.carried59){ik[0]=side*.18;ik[1]=-.073;ik[2]=.21}
  v.hands.push(ik);
 }
}

// Bounded, deck-local tracks. Preserve death coordinates while the camera spectates.
// A stride is integrated from travel, not key states. The head follows a filtered
// fraction of the shoulder wave. Phase offsets mirror the paw46 contact solver.
// Index-only extraction from the uploaded creature, retaining its source UVs and skinning.
function footIndices87(v,idx,st,weights,fallback){
 const cut=st===3?.31:st===4?.33:.32,ok=new Uint8Array(v.length/8),out=[];
 for(let i=0;i<ok.length;i++){
  const k=i*8,x=v[k],y=v[k+1],z=v[k+2];if(y>=cut||Math.abs(x)<.07)continue;
  if(fallback){const group=Math.round(v[k+6]);if(group<1||group>8)continue;}
  else if(weights){let sum=0;for(let j=0;j<(st===4?4:6);j++)sum+=weights[i*6+j];if(sum<.23||z<(st===4?-.85:-1))continue;}
  else if(z<-.68||!pads50[st].some(q=>(x-q[0])**2+(z-q[1])**2<.33**2))continue;
  ok[i]=1;
 }
 for(let i=0;i<idx.length;i+=3)if(ok[idx[i]]&&ok[idx[i+1]]&&ok[idx[i+2]])out.push(idx[i],idx[i+1],idx[i+2]);
 return Uint32Array.from(out);
}
function beastFootPart87(v,idx,part,st,weights,fallback){
 const indices=footIndices87(v,idx,st,weights,fallback);if(!indices.length)return null;
 gl.bindVertexArray(part.vao);const attrs=[];
 for(const i of [0,1,2,5,6,7,8])if(gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_ENABLED))attrs.push([i,gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_SIZE),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_TYPE),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(i,gl.VERTEX_ATTRIB_ARRAY_POINTER)]);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const [i,b,n,type,normalized,stride,offset] of attrs){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,normalized,stride,offset);}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);gl.bindVertexArray(null);perfV28.indexBytes+=indices.byteLength;
 return {vao,mat:part.mat,count:indices.length,indexType:gl.UNSIGNED_INT};
}
function hunterFeet87(v,q,ring,dt,now,look){
 if(!v||v.st<3||look>-.35||!gpu['footView87_'+v.st]?.length)return null;
 const st=v.st,duck=Math.max(keys.KeyC?.85:0,doorDuck({...p,lift:liftRide},ring)),reach=.13,grip=p.hold61>0?1:0;
 const o={k:'beast375_'+st,x:q.x-reach*Math.cos(p.a),z:q.y-6.5-reach*Math.sin(p.a),rot:Math.PI/2-p.a,y:p.jumpZ||0,plazaAir91:plazaInside91(ring,q.x),
  sc:beastScaleV384(st),motion:[st,v.phase,v.motion,now],pose:[duck,Math.max(v.strike,grip*.74,v.roar*.65),0,v.run],gazeV382:[0,0],life47:[Math.sin(now*2.7),v.bank*6,0,v.strike+grip*.52],react47:[0,0,0,0],dynamics54:[0,0,0,1+grip],limits54:[.59,.59,.42,.87],contacts47:v};
 beastPosture46(o,st);feet47(o,ring,dt,now);return o;
}
function drawHunterFeet87(o,sector=0){
 if(!o)return;
 const st=o.motion[0],key='footView87_'+st,want=sector===0?(perfV28.level>=3?2:1):2;
 let lod=want;while(lod>0&&!gpu[key+'L'+lod]?.length)lod--;
 const parts=gpu[key+(lod?'L'+lod:'')]||[],obj=lod?{...o,k:o.k+'L'+lod}:o;
 f1('footView87',st);try{for(const part of parts)drawPart(obj,part)}finally{f1('footView87',0)}
}
function hunterView61(q,r,dt,now){
 const st=stage+1,animal=st>=3;
 let v=p.view61;const wasAir=v?.air93,air=plazaInside91(r,p.x)&&(p.plazaAir93||p.plazaMotion91&&p.plazaMotion91.kind!=='stair');
 if(!v||v.st!==st||v.f!==p.f)v=p.view61={st,f:p.f,x:q.x,y:q.y,a:p.a,phase:0,motion:0,speed:0,bank:0,bob:0,nod:0};
 const travel=Math.hypot(delta(q.x,v.x,r.size),q.y-v.y),speed=air||Math.abs(p.jumpZ||0)>.10||travel>.95?0:Math.min(7,travel/Math.max(.001,dt));
 v.air93=!!air;v.land93=wasAir&&!air?.24:Math.max(0,(v.land93||0)-dt);
 const smooth=(x,y,k)=>x+(y-x)*(1-Math.exp(-dt*k));
 v.speed=smooth(v.speed,speed,14);
 v.motion=smooth(v.motion,Math.min(1,v.speed/1.7),16);
 v.bank=smooth(v.bank,clampV383(delta(p.a,v.a,TAU)/dt,-3,3)*.011,9);
 v.a=p.a;v.x=q.x;v.y=q.y;
 const run=clampV383((v.speed-1.35)/1.65,0,1),sc=animal?beastScaleV384(st)[2]:1;
 const length=animal?2*(st===3?.18:.155)*(1+.67*run)*sc/(.68-.295*run):.82+stage*.07;
 if(!air&&Math.abs(p.jumpZ||0)<.1)v.phase+=Math.min(26,TAU*v.speed/Math.max(.54,length))*dt;
 const a=v.phase,walk=v.motion,side=.5-.355*run;
 let taps=0,lateral=0;
 const lag=st===5?[0,.5-.22*run,.54*run]:[0,.38+.15*run];
 for(const pair of lag)for(const leg of [0,1]){
  const pulse=Math.max(0,Math.cos(a+TAU*(pair+side*leg)))**8;
  taps+=pulse;lateral+=pulse*(leg?1:-1);
 }
 const wave=animal?walk*((1-run)*.012*Math.sin(2*a)+run*(.031*Math.sin(a-1)+.009*Math.sin(2*a+.3))-.007*taps):.012*walk*Math.sin(2*a);
 const roar=Math.sin(Math.PI*(p.roar61||0)/1.25);
 const strike=Math.sin(Math.PI*(p.strike61||0)/.52);
 v.bob=smooth(v.bob,(air?0:wave+.004*Math.sin(now*2.7))-.026*strike-.095*Math.sin(Math.PI*(v.land93||0)/.24),21);
 v.nod=smooth(v.nod,(animal?-.32*wave+.007*run*Math.cos(a):0)+.042*roar-.034*strike,14);
 v.roll=v.bank+.008*lateral*walk;v.run=run;v.strike=strike;v.roar=roar;
 return v;
}
// Separate index-only views of the actual sculpted HOST models. Original VAO attributes,
 // colours, anatomical overlays, UVs, and material stay on the shared GPU buffers.
function hostHandGeometry86(v,idx,st,side,ref){
 const originalSide=-side,key=st===1?(ref?0:2):4;
 const [pivot,wrist,cut,turn]=[
  [[-.486,.902,-.10],[-.467,1.015,-.06],1.18,Math.PI/2],
  [[.433,.802,.235],[.408,.945,.17],1.12,0],
  [[-.306,.914,-.10],[-.299,1.015,-.05],1.18,Math.PI/2],
  [[.367,.794,.24],[.382,.945,.16],1.12,0],
  [[-.388,.765,.635],[-.435,.995,.565],1.17,-.22],
  [[.38,.66,.67],[.431,.939,.637],1.13,.22]
 ][key+(originalSide>0?1:0)];
 const Y=norm(pivot.map((q,i)=>q-wrist[i])),Z=norm(Y.map((q,i)=>(i===2?1:0)-q*Y[2])),X=cross(Y,Z);
 const c=Math.cos(turn),s=Math.sin(turn),A=X.map((x,i)=>c*x-s*Z[i]),B=X.map((x,i)=>s*x+c*Z[i]);
 const allowed=new Uint8Array(v.length/8);
 for(let i=0;i<allowed.length;i++)allowed[i]=v[i*8+6]*originalSide>.45&&v[i*8+1]<cut?1:0;
 const faces=[];for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];if(allowed[a]&&allowed[b]&&allowed[c])faces.push(a,b,c);}
 return {pivot,axes:[A,Y,B],indices:Uint32Array.from(faces)};
}
function initHostHands86(v,idx,part,st,ref){
 // Clone the original attribute bindings without copying any model vertex/texture data.
 gl.bindVertexArray(part.vao);
 const attributes=[];
 for(const i of [0,1,2,7,8,9])if(gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_ENABLED))attributes.push([i,gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_SIZE),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_TYPE),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(i,gl.VERTEX_ATTRIB_ARRAY_POINTER)]);
 for(const side of [-1,1]){
  const {pivot,axes,indices}=hostHandGeometry86(v,idx,st,side,ref);
  if(indices.length<300)continue;
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  for(const [i,buffer,size,type,normalized,stride,offset] of attributes){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,normalized,stride,offset);}
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gpu['hunterHand85_'+st+'_'+side]=[{vao,mat:part.mat,count:indices.length,indexType:gl.UNSIGNED_INT,pivot,axes}];
  perfV28.indexBytes+=indices.byteLength;
 }
 gl.bindVertexArray(null);
}
function hunterHandPose86(axes,side,wave,attack){
 // A rigid camera-space arm pose; original finger and claw geometry is untouched.
 const roll=side*(.20-.045*attack+.025*wave),pitch=-.19-.21*attack+.035*wave,yaw=side*(.06+.14*attack);
 const cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const rows=[[],[],[]];
 for(let k=0;k<3;k++){
  const x=axes[0][k],y=axes[1][k],z=axes[2][k],X=cr*x-sr*y,Y=sr*x+cr*y,H=cp*Y-sp*z,D=sp*Y+cp*z;
  rows[0].push(cy*X+sy*D);rows[1].push(H);rows[2].push(-sy*X+cy*D);
 }
 return [rows[0][0],rows[1][0],rows[2][0],rows[0][1],rows[1][1],rows[2][1],rows[0][2],rows[1][2],rows[2][2]];
}
function hunterHands85(v,eye,f,up,projection,now){
 if(v.st>2)return;
 const right=norm(cross(f,up)),vertical=norm(cross(right,f));
 gl.uniformMatrix3fv(U.handBasis85,false,[...right,...vertical,...f.map(x=>-x)]);
 v3('handEye85',eye);
 const aspect=projection[5]/projection[0],size=Math.min(1,Math.max(.31,aspect/.95))*(v.st===2?.82:1);
 const grip=p.hold61>0?1:0,attack=Math.max(v.strike,grip*.55);
 gl.depthRange(0,.025);gl.uniform1f(U.self61,1);
 try{
  for(const side of [-1,1]){
   const k='hunterHand85_'+v.st+'_'+side,part=gpu[k]?.[0];if(!part)continue;
   const wave=Math.sin(v.phase+(side>0?Math.PI:0))*v.motion;
   const depth=.53-.07*attack+.025*wave;
   const x=side*(.76-.18*attack)*depth/projection[0];
   const y=(-.57+(side<0?.10:0))*depth/projection[5]+size*(.014*wave+.006*Math.sin(now*2.5+side)+.034*attack+.018*v.roar);
   v3('handPivot86',part.pivot);
   gl.uniformMatrix3fv(U.handPose86,false,hunterHandPose86(part.axes,side,wave,attack));
   drawPart({k,x,y,z:-depth,rot:0,sc:[size,size,size],flat:1,motion:[v.st,0,0,0]},part);
  }
 }finally{gl.uniform1f(U.self61,0);gl.depthRange(0,1)}
}
// Position based ragdoll, in the rolled-out deck tangent plane, in metres.
function fallen61(b,o,ring,dt){
 const h=o.pose[0]*o.sc[1],c=Math.cos(b.heading),s=Math.sin(b.heading);
 let rig=b.rig61;
 if(!rig){
  const rest=[[0,.49],[0,.76],[0,.91]];
  for(const side of [-1,1])for(const [x,y] of [[.125,.765],[.17,.615],[.19,.44],[.065,.47],[.072,.255],[.08,.055]])rest.push([x*side,y]);
  const pts=rest.map(([x,y],i)=>{
   const z=(y-.49)*h,side=x*h;
   const v=[-s*side+c*z,.19+.09*y,c*side+s*z];
   return {v,prev:[v[0]-.008*c,v[1]-.004*(i%3),v[2]-.008*s],r:i<3?.086:.039};
  });
  const pairs=[[0,1],[1,2],[3,9],[6,12],[3,6],[9,12],[3,12],[6,9]];
  for(const i of [3,9])pairs.push([1,i],[i,i+1],[i+1,i+2],[0,i+3],[i+3,i+4],[i+4,i+5]);
  const edges=pairs.map(([i,j])=>[i,j,h*Math.hypot(rest[i][0]-rest[j][0],rest[i][1]-rest[j][1])]);
  rig=b.rig61={pts,edges,time:0,packed:new Float32Array(76)};
 }
 const {pts,edges,packed}=rig;
 const blocked=(x,z)=>solid(b.f,wrap(b.x+x,ring.size),b.y+z);
 function collide(a){
  const v=a.v,r=a.r;
  if(v[1]<r){v[1]=r;a.prev[1]=r;for(const j of [0,2])a.prev[j]+=(v[j]-a.prev[j])*.42}
  if(blocked(v[0],v[2])||blocked(v[0]+r,v[2])||blocked(v[0]-r,v[2])||blocked(v[0],v[2]+r)||blocked(v[0],v[2]-r)){
   let lo=0,hi=1;
   for(let j=0;j<7;j++){
    const t=(lo+hi)/2,x=v[0]*t,z=v[2]*t;
    if(blocked(x,z)||blocked(x+r,z)||blocked(x-r,z)||blocked(x,z+r)||blocked(x,z-r))hi=t;else lo=t;
   }
   for(const j of [0,2])a.prev[j]=v[j]*=lo;
  }
 }
 if(rig.time<2.2||rig.doors!==doorVersion){
  if(rig.doors!==doorVersion){rig.doors=doorVersion;rig.time=0}
  const steps=Math.max(1,Math.ceil(dt*60)),step=dt/steps;
  for(let n=0;n<steps;n++){
   for(const a of pts){
    for(let j=0;j<3;j++){
     const x=a.v[j];a.v[j]+=(x-a.prev[j])*Math.exp(-step*4)-(j===1?9.81*step*step:0);a.prev[j]=x;
    }
   }
   for(let pass=0;pass<5;pass++){
    for(const [i,j,len] of edges){
     const a=pts[i].v,b=pts[j].v,d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
     const k=.5*(d-len)/Math.max(.0001,d);
     for(let u=0;u<3;u++){const shift=(b[u]-a[u])*k;a[u]+=shift;b[u]-=shift}
    }
    if(pass===1||pass===4)for(const a of pts)collide(a);
   }
  }
  rig.time+=dt;
  pts.forEach(({v:[x,y,z]},i)=>packed.set([(-s*x+c*z)/o.sc[0],y/o.sc[1],(x*c+z*s)/o.sc[2],1],4*i));
 }
 o.tail55=packed;o.dynamics54=[0,0,0,2];o.feet47=[0,0,0,0,1.57,0];o.y=0;
}

// One generated 512² atlas, four stain shapes, shared wet/dried materials.
let bloodMeshes82=null,bloodGroups82=[],bloodCache82='',bloodNext82=0,bloodSource82=null;
function initBlood82(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
 for(let kind=0;kind<4;kind++){
  const r=rng78(824029+kind*4253);ctx.save();ctx.translate((kind%2)*256,Math.floor(kind/2)*256);ctx.beginPath();ctx.rect(2,2,252,252);ctx.clip();
  if(kind===0){bloodBlot82(ctx,r,126,129,38,47,.3,.98);for(let i=0;i<15;i++){const a=r()*TAU,d=38+r()*63,b=2+r()*8;bloodBlot82(ctx,r,128+Math.cos(a)*d,128+Math.sin(a)*d,b,b*(.45+r()),a,.62+r()*.3)}}
  if(kind===1){ctx.save();ctx.translate(128,128);ctx.rotate(-.07);bloodBlot82(ctx,r,0,-43,44,64,0,.94);bloodBlot82(ctx,r,3,61,31,39,.07,.83);ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.68)';for(let y=-90;y<92;y+=14){ctx.fillRect(-43,y,86,3+r()*3);ctx.fillRect(-6,y,6,10)}ctx.globalCompositeOperation='source-over';for(let i=0;i<14;i++)bloodBlot82(ctx,r,(r()-.5)*100,(r()-.5)*220,1+r()*4,2+r()*7,0,.55);ctx.restore()}
  if(kind===2){bloodBlot82(ctx,r,122,126,53,45,.38,.98);for(let i=0;i<12;i++){const a=r()*TAU,d=37+r()*24;bloodBlot82(ctx,r,122+Math.cos(a)*d,126+Math.sin(a)*d,4+r()*9,9+r()*24,a-Math.PI/2,.74+r()*.25)}for(let i=0;i<48;i++){const a=r()*TAU,d=43+r()*76,l=1+r()*5;bloodBlot82(ctx,r,122+Math.cos(a)*d,126+Math.sin(a)*d,l,l*(.55+r()*2.05),a-Math.PI/2,.48+r()*.5)}}
  if(kind===3){bloodBlot82(ctx,r,128,130,61,96,-.14,.94);for(let i=0;i<30;i++){const x=66+r()*124,y=42+r()*166;bloodBlot82(ctx,r,x,y,1+r()*4,12+r()*39,(r()-.5)*.20,.26+r()*.36)}}
  ctx.globalCompositeOperation='source-atop';for(let i=0;i<1300;i++){ctx.fillStyle=i%3?'rgba(29,9,9,.09)':'rgba(126,66,50,.07)';ctx.fillRect(r()*256,r()*256,.6+r()*1.7,.6+r()*1.7)}ctx.globalCompositeOperation='source-over';
  ctx.restore()
 }
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);perfV28.textureBytes+=Math.ceil(512*512*16/3);
 const ti=textures.push(tex)-1;bloodMeshes82=[];
 for(let dry=0;dry<2;dry++){
  const mat=addMat(dry?'blood82_dry':'blood82_wet',dry?[.56,.45,.40,.78]:[1,1,1,.79],ti);asset.mats[mat].rough=dry?.81:.25;
  for(let kind=0;kind<4;kind++){const u=(kind%2)*.5+1/512,v=Math.floor(kind/2)*.5+1/512,U=u+.5-2/512,V=v+.5-2/512;bloodMeshes82.push(makeMesh([-.5,0,-.5,0,1,0,u,v,.5,0,-.5,0,1,0,U,v,.5,0,.5,0,1,0,U,V,-.5,0,.5,0,1,0,u,V],[0,2,1,0,3,2],mat)[0])}
 }
}
function drawBlood82(ring,now){
 const source=net?.entered?netBlood82:blood82.marks;
 if(!source.length)return;if(!bloodMeshes82)initBlood82();
 const key=p.f+':'+(net?.entered?'n':'l')+':'+source.length+':'+source[0][0]+':'+source.at(-1)[0];
 if((!net?.entered&&bloodSource82!==source)||key!==bloodCache82||now>=bloodNext82){bloodSource82=source;bloodCache82=key;bloodNext82=now+.25;bloodGroups82=Array.from({length:8},()=>[]);
  const marks=source.filter(a=>a[1]===p.f&&elapsed-a[6]<=BLOOD_TTL82&&dist(p.x,p.y,a[2],a[3],ring.size)<17).slice(-(perfV28.level>=3?16:28));
  for(const [id,f,x,y,a,kind,t,size] of marks){const dry=elapsed-t>24,k=kind+(dry?4:0),wide=kind===1?.80:kind===3?.72:1;
   bloodGroups82[k].push({k:'blood82',x,z:y-6.5,y:.011+(id%5)*.0006,rot:Math.PI/2-a,sc:[size*wide,1,size]});
  }
 }
 gl.enable(gl.BLEND);gl.colorMask(true,true,true,false);gl.depthMask(false);try{for(let i=0;i<8;i++){const group=bloodGroups82[i],part=bloodMeshes82[i];if(group.length>1&&enableInstancingV359)drawBatchV359(part,group);else for(const o of group)drawPart(o,part)}}finally{gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND)}
}
function remainsPass59(objects,ring,now,dt){
 for(const b of remains59){
  if(b.f!==p.f||dist(b.x,b.y,p.x,p.y,ring.size)>14)continue;
  const o=crewActor55(b,b);
  if(o.motion[0]!==-55)continue;
  o.motion[2]=0;o.pose[2]=5;o.life47=[0,0,0,0];o.react47=[0,0,0,0];
  fallen61(b,o,ring,dt);
  objects.push(o);
 }
}

function firstPerson56(v,viewP,now,ring){
 const slot=net?.entered?(netState?.me?.slot??0):0;
 const q={x:viewP.x,y:viewP.y,heading:p.a,jumpZ:p.jumpZ};
 const body=animateCrew56(crewActor55({slot,seat:p.seat,stain82:p.stain82||p.inj59},q),v,true);
 const c=Math.cos(p.a),s=Math.sin(p.a),cp=Math.cos(pitch),sp=Math.sin(pitch);
 if(!p.down59&&pitch<-.28&&gpu[body.k]&&body.motion[0]===-55){
  const offset57=.082+.098*ease((-pitch-.55)/.85)*(1-v.sit);
  body.x-=c*offset57;body.z-=s*offset57;
  renderObjects([body]);
 }
 if(body.motion[0]!==-55)return;
 if(flash)flashlight57();
 const out=[],g=v.g;
 const held=v.equip;
 function place(k,right,height,depth,scale,angle=0){
  const f=cp*depth-sp*height;
  out.push({k,x:viewP.x+c*f-s*right,z:viewP.y-6.5+s*f+c*right,y:crouchY+v.bob+sp*depth+cp*height,
   rot:Math.PI/2-p.a,sc:scale,rxV34:-pitch+angle,pivotV34:[0,0,0]});
 }
 for(const side of [-1,1]){
  const use=Math.max(side>0?g[0]:g[3],v.brace);
  const [x,y,z,angle]=v.hands[side<0?0:1];
  // Positive model X is camera left. Both arms use the same scale as the torso.
  const arm='crewSuit55_'+slot+'Arm'+(side<0?1:0);
  place(arm,x,y,z,body.sc,angle);
  const curl=(side<0?v.leftGrip:v.grip)*(1-use*.88)*(1-v.brace);
  out[out.length-1].pose=[-58,side,curl,held==='key'&&side>0?1:0];out[out.length-1].wound82=p.stain82||p.inj59||0;
  if(side<0&&flash)place('light56',x,y+.018,z+.024,[1,1,1],angle+.13);
  if(side>0&&held&&use<.16&&!p.down59&&!p.haul59){
   const item=itemObjects({item:held,x:0,y:6.5},now)[0];
   if(gpu[item.k])place(item.k,x,y+(held==='key'?.013:.019),z+.022,item.sc.map(n=>n*.62),angle-.05);
  }
 }
 // Compress hand depth only. Keep the world depth buffer intact for the body.
 gl.depthRange(0,.025);
 try{renderObjects(out)}finally{gl.depthRange(0,1)}
}

function drawable48(o){
 if(o.motion?.[0]===-55)return gpu[o.k];
 if(o.k==="tissue50")return gpu.tissue50;
 if(o.motion?.[0]>0&&/^(infected[1-5]|beast375_[3-5])(L[1-3])?$/.test(o.k)){
  const base=o.k.replace(/L[1-3]$/,'');
  if(o.motion[0]===5&&asset.tripoStage5V415&&gpu.beast375_5?.length)return gpu.beast375_5;
  // Imported meshes share one rig. Always use the canonical VAO for every distance.
  if((asset.hostHeight42?.[o.motion[0]]||asset.crown46?.[o.motion[0]])&&gpu[base]?.length)return gpu[base];
  if(gpu[o.k]?.length)return gpu[o.k];
  if(gpu[base]?.length)return gpu[base];
 }
 return detailMeshV34(o);
}
// Draw moving infected once after opaque batches, before glass. Keep scene depth.
let query52=null,result52='pending',submitted52=0;
// Pose history belongs to this actor only. Never reuse position, stage or fade.
function guardPose53(o){
 const prev=m.pose?.valid53;
 for(const key of ['motion','pose','life47','react47','gazeV382','feet47','tissue50','dynamics54','limits54']){
  const values=o[key];
  if(!values)continue;
  for(let i=0;i<values.length;i++){
   if(!Number.isFinite(values[i]))values[i]=(prev?.motion[0]===o.motion[0]?prev[key]?.[i]:undefined)??0;
  }
 }
 if(m.pose&&!o.fade47&&!scare)m.pose.valid53=o;
}
function drawActors52(actors){
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.colorMask(true,true,true,true);
 i1('instanceModeV359',0);i1('pickPass',0);
 if(query52&&gl.getQueryParameter(query52,gl.QUERY_RESULT_AVAILABLE)){
  result52=gl.getQueryParameter(query52,gl.QUERY_RESULT)?'visible':'occluded';
  gl.deleteQuery(query52);query52=null;
 }
 let measuring=false;
 if(perfV28.show&&!query52){
  query52=gl.createQuery();
  if(query52){gl.beginQuery(gl.ANY_SAMPLES_PASSED,query52);measuring=true;}
 }
 submitted52=0;
 try{
  for(const o of actors){
   if(o.motion?.[0]>0&&o.k!=="secondaryMouthV21")guardPose53(o);
   for(const part of drawable48(o)){
    drawPart(o,part);submitted52++;
   }
  }
 }finally{
  if(measuring)gl.endQuery(gl.ANY_SAMPLES_PASSED);
 }
}
function renderObjects(objects){let glass=[],groups=new Map(),actors=null;gl.disable(gl.BLEND);gl.depthMask(true);i1('instanceModeV359',0);for(let o of objects){if(o.motion?.[0]>0||o.k==='tissue50'){(actors??=[]).push(o);continue;}
 const staticMesh=enableInstancingV359&&/^(arch35|buildingwall$|buildingfloor$|buildingceil$|shaftbox$|shaftlight$|shaftyellow$|floorstripe$|corr_core$|wall_panel$|wall_window$)/.test(o.k)&&!o.motion&&!o.exterior&&!o.rxV34&&!o.flat&&!o.alertLight&&!o.doorRoom&&!o.drawerSpot&&!o.cabSpot&&!o.swingSpotV33&&!o.crateV34&&!o.panelLamp&&!o.eggOnV33;for(let part of drawable48(o)){if(asset.mats[part.mat].col[3]<.8){glass.push([o,part]);continue;}if(staticMesh){let group=groups.get(part);if(!group){group=[];groups.set(part,group);}group.push(o);}else drawPart(o,part);}}for(const [part,group] of groups){if(!enableInstancingV359||group.length<2){for(const o of group)drawPart(o,part);continue;}drawBatchV359(part,group);}i1('instanceModeV359',0);if(actors)drawActors52(actors);gl.enable(gl.BLEND);gl.colorMask(true,true,true,false);gl.depthMask(false);glass.sort((a,b)=>{const distance=o=>Math.hypot(delta(o.x,p.x,rings[p.f].size),o.z-(p.y-6.5),o.y-crouchY);return distance(b[0])-distance(a[0]);});for(let [o,part] of glass)drawPart(o,part);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);}
function setCamera(eye,f,up,proj){gl.uniformMatrix4fv(U.VP,false,multiply(proj,view(eye,f,up)));v3('cam',eye);v3('forward',f);}
const skyV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const skyF=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform vec3 eye,front,right,up;uniform vec2 focal;uniform sampler2D earthMap,starMap,sunMap;uniform vec3 photoReady;
vec2 sphereUV35(vec3 n){return vec2(fract(atan(n.z,n.x)/6.2831853+.5),acos(clamp(n.y,-1.,1.))/3.14159265);}
float hash(vec3 a){return fract(sin(dot(a,vec3(127.1,311.7,74.7)))*43758.5453);}float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return no(p)*.52+no(p*2.05)*.25+no(p*4.2)*.13+no(p*8.4)*.067+no(p*16.8)*.033;}
void main(){vec2 xy=(uv*2.-1.)/focal;vec3 d=normalize(front+right*xy.x+up*xy.y);vec3 col=vec3(.003,.006,.014);vec3 star=d*185.;vec3 cell=floor(star);vec3 f=fract(star)-.5;float rnd=hash(cell);float spark=pow(max(0.,1.-length(f)*2.1),8.)*step(.978,rnd);col+=spark*vec3(.8,.87,1.)*(.7+hash(cell+7.)*1.8);col+=vec3(.015,.020,.035)*pow(fb(d*4.),3.);if(photoReady.y>.5){vec3 st=texture(starMap,sphereUV35(d)).rgb;col=pow(st,vec3(1.32))*.92;}vec3 sd=normalize(vec3(-.48,.72,-.52));float sunCos=dot(d,sd);float sunA=acos(clamp(sunCos,-1.,1.));col+=vec3(1.,.78,.47)*(.024*exp(-sunA*12.)+.22*exp(-sunA*95.));if(sunA<.012){vec3 sr=normalize(cross(sd,vec3(0.,0.,1.))),su=normalize(cross(sr,sd));vec2 uvSun=vec2(dot(d,sr),-dot(d,su))/.024*.92+.5;vec3 solar=photoReady.z>.5?texture(sunMap,uvSun).rgb:vec3(1.,.88,.63);col=mix(col,solar*1.6,(1.-smoothstep(.0105,.012,sunA)));}
vec3 ctr=vec3(18.,-31.,165.);float R=91.;vec3 oc=eye-ctr;float b=dot(oc,d),c=dot(oc,oc)-R*R,h=b*b-c;float atR=R*1.038;float ah=b*b-dot(oc,oc)+atR*atR;if(ah>0.&&b<0.)col+=vec3(.055,.28,.69)*pow(clamp(ah/(atR*atR-R*R),0.,1.),.55)*.38;if(h>0.&&b<0.){float t=-b-sqrt(h);vec3 n=normalize(eye+d*t-ctr);vec3 q=n*4.3+vec3(7.3,2.,-3.1);float land=fb(q)+.11*no(q*2.1);float coast=smoothstep(.46,.51,land);float mountain=no(q*8.);vec3 water=mix(vec3(.015,.070,.17),vec3(.035,.23,.39),smoothstep(.37,.51,land));vec3 ground=mix(vec3(.08,.23,.10),vec3(.35,.29,.13),smoothstep(.45,.75,land+mountain*.17));ground=mix(ground,vec3(.42,.39,.31),smoothstep(.7,.9,mountain));vec3 earth=mix(water,ground,coast);float ice=smoothstep(.77,.96,abs(n.y)+.05*no(q*6.));earth=mix(earth,vec3(.74,.84,.88),ice);float cloud=smoothstep(.53,.68,fb(q*2.8+vec3(11.,5.,2.))+.06*no(q*21.));if(photoReady.x>.5){vec3 en=normalize(vec3(-n.z,n.y,n.x));vec3 obs=texture(earthMap,sphereUV35(en)).rgb;earth=pow(obs,vec3(1.36));cloud=0.;coast=smoothstep(.02,.16,obs.g-obs.b+.05);}earth=mix(earth,vec3(.78,.84,.90),cloud*.70);vec3 sun=normalize(vec3(-.48,.72,-.52));float light=smoothstep(-.12,.88,dot(n,sun));float rim=pow(1.-max(0.,dot(n,-d)),3.);col=earth*(.12+.92*light)+vec3(.08,.33,.72)*rim*(.25+.6*light);if(photoReady.x<.5)col+=vec3(.35,.23,.09)*step(.76,no(q*49.))*coast*(1.-light)*.10;}
outColor=vec4(pow(clamp(col,0.,1.),vec3(.72)),1.);}`;
const skyProg=gl.createProgram();gl.attachShader(skyProg,shader(gl.VERTEX_SHADER,skyV));gl.attachShader(skyProg,shader(gl.FRAGMENT_SHADER,skyF));gl.linkProgram(skyProg);if(!gl.getProgramParameter(skyProg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProg));const skyVAO=gl.createVertexArray();
// NASA/Goddard SVS: Blue Marble 2915, Deep Star Maps 3895, SDO/HMI 3897. Optional textures, deterministic procedural fallback.
const spacePhotoV35=[{name:'earth',unit:6,file:'a002900/a002915/bluemarble-2048.png'},{name:'stars',unit:7,file:'a003800/a003895/starmap_4k.jpg'},{name:'sun',unit:8,file:'a003800/a003897/HMIsunspot.01900.jpg'}].map(q=>{
 const tex=gl.createTexture(),item={...q,tex,ready:0};
 gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,q.name==='sun'?gl.CLAMP_TO_EDGE:gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const sources=['/assets/nasa59-'+q.name+'.'+q.file.split('.').pop(),'/space-photo/'+q.name,'https://svs.gsfc.nasa.gov/vis/a000000/'+q.file];
 function request(attempt){
  const im=new Image();let done=false;
  function fail(){
   if(done)return;
   done=true;clearTimeout(timer);
   if(attempt<5)setTimeout(()=>request(attempt+1),attempt===2?4000:200);
   else console.warn('NASA SVS unavailable',q.name);
  }
  const timer=setTimeout(fail,14000);
  im.crossOrigin='anonymous';im.decoding='async';
  im.onerror=fail;
  im.onload=()=>{
   if(done)return;
   const active=gl.getParameter(gl.ACTIVE_TEXTURE);
   try{
    gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,tex);
    let src=im;
    if(q.name==='sun'&&im.width>1024){
     src=document.createElement('canvas');src.width=src.height=1024;
     const ctx=src.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,1024,1024);
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    done=true;clearTimeout(timer);item.ready=1;probeKey='';probeFace=6;
   }catch(e){fail()}finally{gl.activeTexture(active)}
  };
  im.src=sources[attempt%sources.length];
 }
 request(0);return item;
});
gl.activeTexture(gl.TEXTURE0);
function drawSky(eye,f,up,proj){gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProg);for(const [i,q] of spacePhotoV35.entries()){gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.uniform1i(gl.getUniformLocation(skyProg,['earthMap','starMap','sunMap'][i]),q.unit);}gl.uniform3fv(gl.getUniformLocation(skyProg,'photoReady'),spacePhotoV35.map(q=>q.ready));gl.activeTexture(gl.TEXTURE0);let rr=norm(cross(f,up)),uu=norm(cross(rr,f));for(let [k,v] of Object.entries({eye,front:f,right:rr,up:uu}))gl.uniform3fv(gl.getUniformLocation(skyProg,k),v);gl.uniform2f(gl.getUniformLocation(skyProg,'focal'),proj[0],proj[5]);gl.bindVertexArray(skyVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.useProgram(prog);}
function exteriorObjects(R){return [{k:'wheel_A',x:10,y:R+5,z:-83,rot:0,sc:[.88,.88,.88],flat:1,exterior:true},{k:'wheel_A',x:-22,y:R+15,z:91,rot:0,sc:[.62,.62,.62],flat:1,exterior:true},{k:'hub',x:10,y:R+5,z:-83,rot:0,sc:[.62,.62,.62],flat:1,exterior:true}];}
function updateProbe(ring,R){let inside=roomAt(p),x=inside?(inside.x0+inside.x1)/2:Math.floor(p.x/9)*9+4.5,z=inside?(inside.y0+inside.y1+1)/2-6.5:0,key=p.f+':'+x+':'+z+':'+stage+':'+unlocked.size+':'+doorVersion;if(key!==probeKey&&(probeFace>=6||!probeTarget||probeTarget.floor!==p.f)){probeKey=key;probeFace=0;let a=ring.complex?0:x/R;probeTarget={x,z,floor:p.f,pos:world(x,z,.86,R),t:[Math.cos(a),Math.sin(a),0],u:[-Math.sin(a),Math.cos(a),0],half:inside?[4.2,1.25,2.4]:[9,1.1,1.5]};}if(probeFace>=6||!probeTarget||probeTarget.floor!==p.f)return;const clock=performance.now();if(clock-(updateProbe.lastV34||0)<(perfV28.level>=2?1100:420))return;updateProbe.lastV34=clock;let dest=probeCubes[1-probeFront];gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.bindFramebuffer(gl.FRAMEBUFFER,cubeFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+probeFace,dest,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace=6;return;}gl.viewport(0,0,cubeSize,cubeSize);gl.clearColor(.015,.023,.038,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);i1('reflectOn',0);i1('capturePass',1);i1('flashOn',0);if(!ring.complex)drawSky(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());setCamera(probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],cubePerspective());renderObjects(cullVisualV358(expandRackObjectsV34(nearbySceneV34(p.f,probeTarget.x,14).filter(o=>!o.layerV357&&!(o.vault&&unlocked.size===4)),ring,p.x,p.y,false),probeTarget.pos,faceDirs[probeFace],faceUps[probeFace],R,cubePerspective()));gl.bindFramebuffer(gl.FRAMEBUFFER,null);probeFace++;if(probeFace===6){probeFront=1-probeFront;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);probeReady=true;probeFloorV356=p.f;probePos=probeTarget.pos;probeX=probeTarget.t;probeY=probeTarget.u;probeBox=probeTarget.half;}}
// Full-screen post-processing: soft multi-tap bloom around practical lamps, subtle vignette.
const postV=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const postF=`#version 300 es
precision highp float;in vec2 uv;out vec4 outColor;uniform sampler2D image,focusMask;uniform vec2 pixel;uniform int hasFocus;uniform float atmosphereTime,atmosphereStrength;uniform sampler2D sceneDepth;uniform vec2 projectionScale;uniform int cinemaQuality;uniform float exposureV356,giStrengthV356;uniform vec3 fogEyeV358,fogFrontV358,fogRightV358,fogUpV358;uniform vec2 fogBayV358;uniform float fogRadiusV358,fogStrengthV358,lensStrengthV358,sharpnessV358,horrorLightV363,floorDeckV363;uniform vec4 threatLightV385;uniform float injuryV82;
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
void main(){vec4 source=texture(image,uv);vec3 c=source.rgb;float z=depthAt(uv);if(cinemaQuality>0&&z<60.){vec3 pos=viewAt(uv,z);vec3 px=viewAt(uv+vec2(pixel.x,0.),depthAt(uv+vec2(pixel.x,0.)));vec3 py=viewAt(uv+vec2(0.,pixel.y),depthAt(uv+vec2(0.,pixel.y)));vec3 mx=viewAt(uv-vec2(pixel.x,0.),depthAt(uv-vec2(pixel.x,0.))),my=viewAt(uv-vec2(0.,pixel.y),depthAt(uv-vec2(0.,pixel.y)));vec3 dx=abs(px.z-pos.z)<abs(mx.z-pos.z)?px-pos:pos-mx,dy=abs(py.z-pos.z)<abs(my.z-pos.z)?py-pos:pos-my;vec3 N=normalize(cross(dx,dy)+vec3(0.,0.,1e-7));if(N.z<0.)N=-N;float occ=0.,weight=0.,microOcc=0.;vec3 bounce=vec3(0.);float radius=clamp(.20/z*projectionScale.y/pixel.y,2.,32.);for(int j=0;j<6;j++){if(cinemaQuality==1&&j>=4)break;float a=float(j)*(cinemaQuality==1?1.570796:1.047198);vec2 o=vec2(cos(a),sin(a))*pixel*radius;for(int k=1;k<=2;k++){if(cinemaQuality==1&&k==1)continue;vec2 q=uv+o*float(k)*.5;float zz=depthAt(q);vec3 D=viewAt(q,zz)-pos;float len=length(D);if(onScreen(q)&&len>.012&&len<.48){float w=1.-smoothstep(.04,.48,len);float facing=max(0.,dot(N,D/len)-.10);occ+=facing*w;bounce+=texture(image,q).rgb*facing*w;weight+=1.;}}}float smallRadius=clamp(.045/z*projectionScale.y/pixel.y,1.5,12.);for(int j=0;j<4;j++){float theta=float(j)*1.570796;vec2 q=uv+vec2(cos(theta),sin(theta))*pixel*smallRadius;vec3 D=viewAt(q,depthAt(q))-pos;float distM=length(D);if(onScreen(q)&&distM>.003&&distM<.12){float facing=max(0.,dot(N,D/max(.003,distM))-.07);microOcc+=facing*(1.-smoothstep(.012,.12,distM));}}float closeAO=1.-min(.42,microOcc*.29);c*=closeAO*(1.-min(.34,occ/max(4.,weight)*.92));c+=bounce/max(4.,weight)*.11*(1.-clamp(max(c.r,max(c.g,c.b)),0.,1.));if(giStrengthV356>.01&&z<30.){vec3 indirectGI=vec3(0.);float totalGI=0.;float sampleRadius=clamp(.90/z*projectionScale.y/pixel.y,5.,96.);for(int j=0;j<6;j++){float theta=float(j)*2.39996323;float shell=sqrt((float(j)+.5)/6.);vec2 q=uv+vec2(cos(theta),sin(theta))*pixel*sampleRadius*shell;if(!onScreen(q))continue;float sampleZ=depthAt(q);if(sampleZ>45.)continue;vec3 D=viewAt(q,sampleZ)-pos;float len=length(D);if(len<.035||len>2.0)continue;float recv=max(0.,dot(N,D/len)-.10);if(recv<.01)continue;vec3 sampleRGB=pow(max(texture(image,q).rgb,vec3(0.)),vec3(2.2));float distW=1./(1.+len*len*2.);float w=recv*distW*(1.-smoothstep(1.2,2.,len));indirectGI+=sampleRGB*w;totalGI+=w;}vec3 linearRGB=pow(max(c,vec3(0.)),vec3(2.2));vec3 receiveTint=mix(vec3(.52),clamp(linearRGB*2.,vec3(.18),vec3(1.)),.48);linearRGB+=min(indirectGI/max(3.,totalGI)*receiveTint*giStrengthV356,vec3(.12));c=pow(max(linearRGB,vec3(0.)),vec3(1./2.2));}if(cinemaQuality>1&&source.a<.99&&source.a>.04&&z<22.&&length(px-pos)<.35&&length(py-pos)<.35){vec3 ray=normalize(reflect(normalize(pos),N));vec3 start=pos+N*.035;float stepLen=.09;for(int i=0;i<10;i++){vec3 p=start+ray*stepLen;vec2 q=projectAt(p);if(p.z>-.05||!onScreen(q))break;float dz=depthAt(q);float gap=-p.z-dz;if(gap>=0.&&gap<.12+stepLen*.04&&stepLen>.17&&abs(dz-z)>.025){float edgeFade=smoothstep(0.,.12,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));float fresnel=.18+.82*pow(1.-abs(dot(N,normalize(-pos))),5.);float reflectivity=(1.-source.a)*edgeFade*fresnel*.48;c=mix(c,texture(image,q).rgb,reflectivity);break;}if(gap>.35+stepLen*.08)break;stepLen=stepLen*1.34+.045;}}}if(fogStrengthV358>.01&&z<60.){float hazeDepth=min(z,32.);float hazeDensity=mix(.012,.032,horrorLightV363)*fogStrengthV358;float haze=1.-exp(-hazeDepth*hazeDensity);c=mix(c,vec3(.047,.059,.068),haze*.62);c+=airScatterV358(z);}vec3 glow=vec3(0.);for(int i=0;i<4;i++){float ang=float(i)*1.570796+.785398;vec2 off=vec2(cos(ang),sin(ang))*pixel;vec3 b=texture(image,uv+off*4.).rgb,e=texture(image,uv+off*12.).rgb;glow+=max(b-vec3(.68),0.)*.11+max(e-vec3(.80),0.)*.065;}c+=glow*mix(.72,.56,horrorLightV363);if(lensStrengthV358>.01&&z<100.){float coc=clamp(abs(z-2.8)/max(.4,z)*.7,0.,1.)*lensStrengthV358;float farBlur=smoothstep(7.,24.,z);float nearBlur=1.-smoothstep(.10,.36,z);float blur=coc*max(farBlur,nearBlur);if(blur>.08){vec3 blurred=vec3(0.);float wBlur=0.;for(int i=0;i<4;i++){float ang=float(i)*1.570796;vec2 q=uv+vec2(cos(ang),sin(ang))*pixel*(1.+blur*2.2);float dz=depthAt(q);float wb=1.-smoothstep(.05,max(.12,z*.15),abs(dz-z));blurred+=texture(image,q).rgb*wb;wBlur+=wb;}if(wBlur>.01)c=mix(c,blurred/wBlur,blur*.30);}}vec2 ap=uv*vec2(86.,48.)+vec2(-atmosphereTime*.055,atmosphereTime*.085);vec2 ac=floor(ap);float ar=fract(sin(dot(ac,vec2(12.9898,78.233)))*43758.5453);float mote=exp(-length(fract(ap)-vec2(.32+.22*ar,.35))*44.)*step(.985,ar);c+=vec3(.60,.73,.81)*mote*atmosphereStrength*smoothstep(.16,.65,dot(c,vec3(.299,.587,.114)))*.24;float vign=1.-.18*smoothstep(.15,.72,length((uv-.5)*vec2(1.08,1.)));float edge=0.;if(hasFocus==1){float here=texture(focusMask,uv).r;for(int i=0;i<8;i++){float a=float(i)*.785398;edge=max(edge,texture(focusMask,uv+vec2(cos(a),sin(a))*pixel*2.6).r);}edge=max(0.,edge-here);}vec3 sceneLinear=pow(clamp(c,0.,1.),vec3(2.2));sceneLinear*=exposureV356;sceneLinear=sceneLinear/(1.+max(vec3(0.),sceneLinear-vec3(.72))*.65);c=pow(clamp(sceneLinear,0.,1.),vec3(1./2.2));{vec3 north=texture(image,uv+vec2(0.,pixel.y)).rgb,south=texture(image,uv-vec2(0.,pixel.y)).rgb,east=texture(image,uv+vec2(pixel.x,0.)).rgb,west=texture(image,uv-vec2(pixel.x,0.)).rgb;vec3 lumaWeights=vec3(.299,.587,.114);float lm=dot(source.rgb,lumaWeights),ln=dot(north,lumaWeights),ls=dot(south,lumaWeights),le=dot(east,lumaWeights),lw=dot(west,lumaWeights);float lmin=min(lm,min(min(ln,ls),min(le,lw))),lmax=max(lm,max(max(ln,ls),max(le,lw)));float range=lmax-lmin;vec3 avg=(north+south+east+west)*.25;float edgeStrength=smoothstep(.035,.15,range);if(range>max(.035,lmax*.11)){float gx=le-lw,gy=ln-ls;vec2 tangent=vec2(-gy,gx);float tangentLen=length(tangent);if(tangentLen>.015){vec2 dir=tangent/tangentLen*pixel*.75;vec3 edgeAA=(texture(image,uv+dir).rgb+texture(image,uv-dir).rgb)*.5;float subpixel=clamp(abs(dot(avg,lumaWeights)-lm)/max(.001,range),0.,1.);vec3 filtered=mix(edgeAA,avg,subpixel*.22);c+=(filtered-source.rgb)*(.50+.22*subpixel)*edgeStrength;}}vec3 deltaSharp=source.rgb-avg;c+=clamp(deltaSharp,vec3(-.055),vec3(.055))*sharpnessV358*(1.-edgeStrength);}float film=fract(sin(dot(gl_FragCoord.xy+floor(atmosphereTime*24.)*.713,vec2(12.9898,78.233)))*43758.5453)-.5;c+=film*.010*(.25+.75*(1.-smoothstep(.1,.8,dot(c,vec3(.2126,.7152,.0722)))))*lensStrengthV358;float gray=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(gray),c,.88)*vec3(.94,.98,1.035),horrorLightV363*.72);if(injuryV82>.005){float wound=injuryV82;vec2 q=(uv-.5)*vec2(1.04,1.);float r=length(q);float periphery=smoothstep(mix(.35,.12,wound),mix(.76,.53,wound),r);float pulse=.91+.09*sin(atmosphereTime*mix(5.,8.,wound));if(wound>.30&&periphery>.08&&cinemaQuality>0){vec2 off=normalize(q+vec2(.0001))*pixel*(1.+wound*3.1);vec3 smear=(texture(image,uv+off).rgb+texture(image,uv-off).rgb)*.5;c=mix(c,smear,periphery*wound*.32);}float luma=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(luma)*vec3(1.04,.94,.94),wound*(.18+.50*periphery));c*=1.-wound*(.13+.77*periphery)*pulse;c+=vec3(.03,.001,.004)*periphery*wound;}outColor=vec4(mix(clamp(c*vign,0.,1.),vec3(1.,.80,.05),edge),1.);}`;
const post=gl.createProgram();gl.attachShader(post,shader(gl.VERTEX_SHADER,postV));gl.attachShader(post,shader(gl.FRAGMENT_SHADER,postF));gl.linkProgram(post);if(!gl.getProgramParameter(post,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(post));const postUniforms=Object.fromEntries(['injuryV82','image','focusMask','hasFocus','pixel','atmosphereTime','atmosphereStrength','sceneDepth','projectionScale','cinemaQuality','exposureV356','giStrengthV356','fogEyeV358','fogFrontV358','fogRightV358','fogUpV358','fogBayV358','fogRadiusV358','fogStrengthV358','lensStrengthV358','sharpnessV358','horrorLightV363','floorDeckV363','threatLightV385'].map(k=>[k,gl.getUniformLocation(post,k)]));const postFB=gl.createFramebuffer(),postTex=gl.createTexture(),postDepth=gl.createTexture();let postW=0,postH=0,postOK=false;const postVAO=gl.createVertexArray(),pickFB=gl.createFramebuffer(),pickTex=gl.createTexture(),pickDepth=gl.createRenderbuffer(),maskFB=gl.createFramebuffer(),maskTex=gl.createTexture();let pickOK=false,maskOK=false;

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
  if(o.plazaPick92&&plazaInside91(ring,p.x)){near.push(o);continue;}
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
function doorDuck(o,ring){if(o.lift)return 1;let v=0;for(const a of ring.rooms){const dx=Math.abs(delta(o.x,a.doorX+.5,ring.size)),dy=Math.abs(o.y-(a.doorY+.5));let d=Math.max(dx*1.4,dy);if(d<2.2){
 const st=stage+1,top=st<3?[1.60,1.66][stage]:(asset.crown46?.[st]||asset.beastHeightV384?.[st]||1.65)*beastScaleV384(st)[1];
 const opening=(asset.models?.door?.max?.[1]||3.6)*.5;
 const margin=st<3?.10:.17;
 const need=Math.min(1,Math.max(0,(top+(o.jumpZ||0)+margin-opening)/(st<3?.33:.50)));
 v=Math.max(v,need*(1-ease((d-.82)/1.38)));
}}for(const x of ring.lifts){let d=Math.hypot(delta(o.x,x,ring.size),o.y-6.5);v=Math.max(v,1-ease((d-.75)/1.18));}return v;}
// V47 visual-only motion. No network, navigation or hitbox changes.
let lastTissue50=null,lastFade47=0;const zero47=new Float32Array(4);
function life47(a,o,dt,now){
 const st=o.motion[0],moving=Math.min(1,a.move),stun=m.stun>0,wind=m.wind>0;
 const v=a.life47??={st,heading:a.heading,turn:0,lag:0,wind:false,stun:false,hit:0,recover:0,strike:0,ready:0,fast:false,transition:0};
 const ease=(x,y,h)=>x+(y-x)*(1-Math.exp(-dt*h)),cap=x=>Math.max(-1,Math.min(1,x));
 if(st!==v.st){v.from=v.st;v.st=st;v.transition=1;v.strike=v.ready=0}
 const speed=cap(delta(a.heading,v.heading,TAU)/Math.max(.001,dt)*.21);
 v.heading=a.heading;
 const lean=speed*(.32+.68*moving)*(stun?0:1);
 v.turn=ease(v.turn,lean,Math.abs(lean)>.3?14:7);v.lag=ease(v.lag,v.turn,4);
 const fast=moving>(v.fast?.42:.68)||a.chaseV385>.42;
 const intent=!!a.intent50||m.dash>0;
 v.cool=Math.max(0,(v.cool||0)-dt);
 if(((fast&&!v.fast)||(intent&&!v.intent))&&!v.cool&&!stun&&!wind){
  v.ready=.46;v.cool=1.05;
 }
 v.intent=intent;
 if(stun&&!v.stun){v.hit=.36;v.strike=v.ready=v.recover=0}
 if(!stun&&v.stun)v.recover=.70;
 if(!stun&&v.wind&&!wind)v.strike=.42;
 v.fast=fast;v.wind=wind;v.stun=stun;
 const pulse=(t,d)=>Math.sin(Math.PI*t/d);
 const load=1-v.ready/.46;
 const prepare=Math.min(1,load*3.5,(1-load)*2.6);
 const release=Math.sin(Math.PI*Math.max(0,(load-.58)/.42));
 const hit=pulse(v.hit,.36),recover=pulse(v.recover,.70);
 const held61=m.hold61>0?1:0,roar61=Math.sin(Math.PI*(m.roar61||0)/1.25);
 const strike=Math.max(pulse(v.strike,.42),Math.sin(Math.PI*(m.strike61||0)/.52),held61*.7),mutation=Math.sin(Math.PI*v.transition);
 const collapse=ease(v.collapse||0,stun?1:0,stun?7:4);
 v.collapse=collapse;
 const brace=Math.max(.58*prepare,.75*collapse,.48*mutation,.24*a.attack);
 o.pose[0]=Math.max(o.pose[0],brace);
 o.pose[1]=Math.max(o.pose[1],strike,roar61);if(o.gazeV382)o.gazeV382[1]+=.24*roar61;
 o.motion[2]*=1-.64*prepare;
 o.pose[3]*=1-.87*prepare;
 o.life47=[Math.sin(now*[2.9,2.7,2.5,2.22,1.98][st-1]-1.57)*(.72+.28*moving),v.turn,v.lag,strike-.42*a.attack+.48*release];
 o.react47=[hit,collapse,recover,mutation];
 o.tissue50=[1-v.transition,st,v.from||st,prepare];
 if(v.transition>0){
  const t=1-v.transition;
  o.fade47=1+t;
  const prev={...o,k:'infected'+v.from,pose:o.pose.slice(),motion:o.motion.slice(),fade47:-1-t};
  prev.motion[0]=v.from;
  if(v.from<=2){
   const k=v.from===1?(asset.hostHeight42?.[1]?1.60/asset.hostHeight42[1]:.73):.76;
   prev.sc=[k,[1.60,1.66][v.from-1]/(asset.hostHeight42?.[v.from]||asset.models[prev.k].max[1]),k];
  }
  o.previous47=prev;
 }
 v.transition=Math.max(0,v.transition-dt/(1.28+.065*st));
 v.ready=Math.max(0,v.ready-dt);v.hit=Math.max(0,v.hit-dt);
 v.recover=Math.max(0,v.recover-dt);v.strike=Math.max(0,v.strike-dt);
 o.contacts47=v;
}
// Sample the same low crate surfaces as movement. Ring curvature is applied
// later by the world shader. Cache heights at 25 Hz and blend foot targets.
// Rest anchors in the same coordinates as the imported limb chains.
const pads50=[null,[[-.15,-.03],[.15,-.03]],[[-.1775,-.044],[.1775,-.044]],
 [[-.207,.527],[.184,.175],[-.153,-.485],[.160,-.073]],
 [[-.283,.392],[.294,.388],[-.312,-.272],[.301,-.153]],
 [[-.363,.594],[.355,.594],[-.429,.132],[.421,.132],[-.413,-.545],[.404,-.545]]];
function stride50(o,k){
 const [st,phase,movement]=o.motion,m=Math.min(1,movement),duck=o.pose[0];
 const human=st<3,run=human?(st===2?m*(1-duck)*(1-o.pose[1]):0):Math.min(1,o.pose[3])*m;
 const lag=human?(k===0?.5:0):(k%2)*(.5-.355*run)+(k<2?0:st===3?.36+.16*run:st===4?.38+.15*run:k<4?.5-.22*run:.54*run);
 const u=((phase/TAU+lag)%1+1)%1,stance=human?.62-.17*run:.68-.295*run;
 const swing=Math.max(0,(u-stance)/(1-stance)),path=u<stance?1-2*u/stance:2*swing*swing*(3-2*swing)-1-2*(1-stance)/stance*swing*(1-swing)*(1-2*swing);
 const cycle=(typeof mode!=='undefined'&&mode==='lab')?.66+.045*(st-1):.82+.07*(st-1);
 return path*m*(human?Math.min(.27,cycle*stance/(2*Math.max(.55,o.sc[2])))*(1-duck*.65):(st===3?.18:.155)*(1+.67*run)*(1-.48*duck));
}
function feet47(o,ring,dt,now){
 const v=o.contacts47,st=o.motion[0];
 if(!v)return;
 const n=st===5?6:st>=3?4:2;
 if(!v.targets||v.sampleStage!==st){
  v.targets=new Float32Array(6);v.feet=new Float32Array(6);v.next=0;v.sampleStage=st;
 }
 if(now>=v.next){
  v.next=now+.04;v.targets.fill(0);
  if(!v.air93&&ring.cratesV34?.length&&o.y<.32){
   const cs=Math.cos(o.rot),sn=Math.sin(o.rot),s=o.sc;
   for(let k=0;k<n;k++){
    const [lateral,forward]=pads50[st][k];
    const dx=lateral*s[0],dz=(forward+stride50(o,k))*s[2];
    const x=wrap(o.x+cs*dx+sn*dz,ring.size),y=o.z+6.5-sn*dx+cs*dz;
    // Ignore moving boxes and high obstacles. Sample the sole and toe separately.
    if(typeof activeCratesV34==='function'){
     let h=0;
     for(const box of activeCratesV34(ring)){
      if(box.h<=h||box.h>o.y+.32||box.age<crateEndV34(box))continue;
      if(crateFootprintV34(ring,box,x,y,box.tx,box.ty,.018)||
         crateFootprintV34(ring,box,wrap(x+.064*sn,ring.size),y+.064*cs,box.tx,box.ty))h=box.h;
     }
     v.targets[k]=Math.max(0,h-o.y)/s[1];
     continue;
    }
    let lo=0,hi=.32;
    if(!crateWallV34(ring,x,y,0)||crateWallV34(ring,x,y,hi))continue;
    for(let j=0;j<6;j++){const mid=(lo+hi)/2;if(crateWallV34(ring,x,y,mid))lo=mid;else hi=mid}
    v.targets[k]=Math.max(0,hi-o.y)/s[1];
   }
  }
 }
 for(let k=0;k<n;k++)v.feet[k]+=(v.targets[k]-v.feet[k])*(1-Math.exp(-dt*(v.targets[k]>v.feet[k]?42:19)));
 o.feet47=v.feet;
}

const empty55=new Float32Array(76);
// Stage 4 spine sampled every .125 mesh units. Each joint retains a world-space
// direction across turns. Project against wall faces, keeping tangential travel.
const spine55=[0,-.036,-.074,-.11,-.158,-.177,-.216,-.213,-.193,-.162,-.128,-.119,-.112,-.105,-.092,-.077,-.067,-.058,-.054];
function tail55(o,r,v,dt){
 const scale=o.sc[2],cs=Math.cos(o.rot),sn=Math.sin(o.rot),x0=o.x,z0=o.z+6.5;
 const state=v.chain55??={angles:new Float64Array(19),data:new Float32Array(76),fresh:true};
 const {angles,data}=state,steps=Math.ceil(dt*120),h=dt/steps;
 const smooth=state.smooth??=new Float64Array(38);
 const turn=delta(o.rot,state.rot??o.rot,TAU),dx=delta(x0,state.x??x0,r.size),dz=z0-(state.z??z0);
 if(Math.hypot(dx,dz)>1.2)state.fresh=true;
 const radius=scale*2.5+.35,walls=[];
 // Ring wall panels sit at +/-1.42, ahead of the grid boundary. Keep the
 // low tail inside the service rails even across an open side door until
 // the pelvis enters that doorway. Release only the side being crossed.
 const ring56=!r.complex,rail56=1.14;
 let low56=-10,high56=10;
 if(ring56&&Math.abs(o.z)<2.5){
  for(const side of [-1,1]){
   const depth=side*o.z;
   const gate=r.rooms?.some(a=>(a.y0===1?-1:1)===side&&
     Math.abs(delta(x0,a.doorX+.5,r.size))<.72&&(a.open||a.broken));
   const release=gate?Math.max(0,Math.min(1,(depth-.52)/.68)):0;
   if(depth>1.48||release>=1)continue;
   const edge=rail56+release*release*3.6;
   if(side<0)low56=-edge;else high56=edge;
  }
 }
 data[0]=low56;data[1]=high56;

 for(let y=Math.max(-1,Math.floor(z0-radius));y<=Math.min(13,z0+radius);y++){
  for(let x=Math.floor(x0-radius);x<=x0+radius;x++){
   const gx=wrap(x,r.size),cell=r.grid[y]?.[gx]??1;
   if(!cell||cell===2)continue;
   let lo=y,hi=y+1;
   if(!r.complex&&(cell===1||cell===4)){
    const room=r.rooms?.find(a=>a.doorY===y&&gx>=a.x0&&gx<a.x1);
    if(room){if(room.y0===1)lo=4.80;else hi=8.20}
   }
   if(ring56&&y===4)hi=6.5-rail56;
   if(ring56&&y===8)lo=6.5+rail56;
   walls.push([x,lo,x+1,hi]);
  }
 }
 // Solve continuous faces last so adjacent grid tiles cannot push a link through a seam.
 if(low56>-10)walls.push([x0-radius,0,x0+radius,6.5+low56]);
 if(high56<10)walls.push([x0-radius,6.5+high56,x0+radius,13]);
 for(let s=1;s<=steps;s++){
  const t=1-s/steps,rot=o.rot-turn*t;
  let x=x0-dx*t,z=z0-dz*t;
  for(let i=1;i<=18;i++){
   const lateral=spine55[i]-spine55[i-1],len=scale*Math.hypot(.125,lateral);
   const rest=-Math.PI/2-rot+Math.atan2(lateral,.125);
   const wave=.09*Math.sin(o.motion[1]*.68-i*.25+o.motion[3]*.6)*i/18;
   const follow=i<5?32:20-i*.73;
   let a=state.fresh?rest:angles[i]+delta(rest+wave,angles[i],TAU)*(1-Math.exp(-h*follow));
   if(i>1)a=angles[i-1]+Math.max(-.62,Math.min(.62,delta(a,angles[i-1],TAU)));
   const rad=scale*Math.max(.05,.165-.011*Math.max(0,i-7))+.024;
   let u=x+len*Math.cos(a),w=z+len*Math.sin(a);
   for(let j=0;j<walls.length;j++){
    const b=walls[j];
    if(u<b[0]-rad||u>b[2]+rad||w<b[1]-rad||w>b[3]+rad)continue;
    const nx=u-Math.max(b[0],Math.min(b[2],u)),nz=w-Math.max(b[1],Math.min(b[3],w)),dist=Math.hypot(nx,nz);
    if(dist>=rad)continue;
    if(dist<1e-6){u=x;w=z;continue}
    const ax=nx/dist,az=nz/dist;
    u+=ax*(rad-dist);w+=az*(rad-dist);
    const tangent=(w-z)*ax-(u-x)*az;
    const normal=(u-x)*ax+(w-z)*az;
    const slide=Math.sqrt(Math.max(0,len*len-normal*normal));
    const side=Math.abs(tangent)>.006?Math.sign(tangent):Math.sign(Math.sin(angles[i]-Math.atan2(az,ax)))||1;
    const amount=side*slide-tangent;
    u-=az*amount;w+=ax*amount;
   }
   if(ring56)w=Math.max(6.5+low56+rad,Math.min(6.5+high56-rad,w));
   if(Math.hypot(w-z,u-x)>.001)a=Math.atan2(w-z,u-x);
   angles[i]=a;x=u;z=w;
   if(s===steps){
    // Smooth the solved chain in world space, then enforce contact again at corners.
    const alpha=state.x===undefined||Math.hypot(dx,dz)>1.2?1:1-Math.exp(-dt*(68-2.4*i));
    let px=x-delta(x,smooth[2*i],r.size)*(1-alpha),pz=z+(smooth[2*i+1]-z)*(1-alpha);
    for(const b of walls){
     if(px<b[0]-rad||px>b[2]+rad||pz<b[1]-rad||pz>b[3]+rad)continue;
     const ex=px-Math.max(b[0],Math.min(b[2],px)),ez=pz-Math.max(b[1],Math.min(b[3],pz));
     const gap=Math.hypot(ex,ez);
     if(gap<.00001){px=x;pz=z;break}
     if(gap<rad){px+=ex*(rad/gap-1);pz+=ez*(rad/gap-1)}
    }
    if(ring56)pz=Math.max(6.5+low56+rad,Math.min(6.5+high56-rad,pz));
    smooth[2*i]=px;smooth[2*i+1]=pz;
    data[4*i]=cs*(px-x0)-sn*(pz-z0);data[4*i+1]=sn*(px-x0)+cs*(pz-z0);
    data[4*i+2]=spine55[i];data[4*i+3]=scale;
   }
  }
  state.fresh=false;
 }
 state.x=x0;state.z=z0;state.rot=o.rot;o.tail55=data;
}
function dynamics54(o,r,dt,now){
 const v=o.contacts47,st=o.motion[0],d=o.pose[0],mov=Math.min(1,o.motion[2]);
 const dx=delta(o.x,v.x54??o.x,r.size),dz=o.z-(v.z54??o.z);
 v.x54=o.x;v.z54=o.z;
 const travel=Math.hypot(dx,dz),speed=Math.min(8,travel/Math.max(.001,dt));
 const last=v.speed54??speed;
 v.speed54=last+(speed-last)*(1-Math.exp(-dt*17));
 const decay=Math.exp(-dt*9);
 v.brake54=Math.min(1,(v.brake54||0)*decay+Math.max(0,last-v.speed54-.035)*.35);
 v.rebound54=(v.rebound54||0)+(v.brake54-(v.rebound54||0))*(1-Math.exp(-dt*6));
 v.tail54=(v.tail54||0)+(v.lag-(v.tail54||0))*(1-Math.exp(-dt*5));
 o.dynamics54=[v.brake54-.78*v.rebound54,.22*v.turn,.31*v.tail54,0];
 // Match the stance segment in rigV26 / paw46 to visible travel, including network smoothing.
 if(v.stage54!==st){v.phase54=o.motion[1];v.rate55=0;v.chain55=null;v.stage54=st;v.next54=0}
 let rate55=0;
 if(travel<1.4&&o.y<.18&&mov>.025){
  const human=st<3,run=human?(st===2?mov*(1-d)*(1-o.pose[1]):0):mov*o.pose[3];
  const stance=human?.62-.17*run:.68-.295*run;
  const scale=o.sc[2],cycle=mode==='lab'?.66+.045*(st-1):.82+.07*(st-1);
  const reach=human?Math.min(.27,cycle*stance/(2*Math.max(.55,scale)))*(1-.65*d):(st===3?.18:.155)*(1+.67*run)*(1-.48*d);
  const length=2*reach*scale*Math.max(.35,mov)/stance;
  rate55=Math.min(38,TAU*travel/(dt*Math.max(.26,length)));
 }
 // Bridge intermittent network frames without resetting non-integer tail harmonics.
 if(!v.rate55&&rate55)v.rate55=rate55;
 else v.rate55+=(rate55-v.rate55)*(1-Math.exp(-dt*(rate55>0?18:12)));
 if(v.rate55<.015||travel>=1.4)v.rate55=0;
 v.phase54+=v.rate55*dt;
 o.motion[1]=v.phase54;
 if(!r.grid||typeof solid!=='function'||m.lift)return;
 if(st===4)tail55(o,r,v,dt);
 const cs=Math.cos(o.rot),sn=Math.sin(o.rot);
 if(now>=(v.next54||0)||Math.abs(delta(o.rot,v.angle54||0,TAU))>.16){
  v.angle54=o.rot;v.next54=now+.045;
  const limits=[3,3,3,3];
  for(let i=0;i<4;i++){
   const side=i<2,sign=i%2?1:-1,x=sign*(side?cs:sn),z=sign*(side?-sn:cs);
   const range=side?.95:st<3&&i===3?.96:2.5;
   for(let t=.18;t<range;t+=.15){
    if(solid(p.f,wrap(o.x+x*t,r.size),o.z+6.5+z*t,true,o.y+.32)){
     limits[i]=Math.max(.16,t-.16);break;
    }
   }
  }
  v.limits54=limits;
 }
 const prior=v.bounds54||v.limits54;
 o.limits54=v.bounds54=v.limits54.map((q,i)=>Math.max(prior[i]-dt*10,Math.min(q,prior[i]+dt*4)));
}
function safeDuck53(value,last){
 return Number.isFinite(value)?Math.max(0,Math.min(1,value)):last;
}
function smoothPose(o,dt,remote=false){let a=o.pose;
 const requested53=o.heading??o.a;
 const heading53=Number.isFinite(requested53)?requested53:(Number.isFinite(a?.heading)?a.heading:0);
 if(a&&!Number.isFinite(a.heading))a.heading=heading53;
if(!a||a.f!==o.f||Math.abs(delta(o.x,a.x,rings[o.f].size))>5||Math.abs(o.y-a.y)>5)a=o.pose={f:o.f,x:o.x,y:o.y,heading:heading53,gait:o.gait||0,move:0,duck:doorDuck(o,rings[o.f]),attack:0,jumpZ:o.jumpZ||0};let r=rings[o.f],k=1-Math.exp(-dt*19),kk=1-Math.exp(-dt*12);if(o===m){const target=stage>=2&&!o.stun&&!o.plazaAir93&&!(o.plazaMotion91&&o.plazaMotion91.kind!=='stair')&&(mode==='lab'?labWalk:(o.moving>.16||a.move>.16))?1:0;a.predatorV37=(a.predatorV37||0)+(target-(a.predatorV37||0))*(1-Math.exp(-dt*(target>0?3.2:4.5)));}a.x=remote?wrap(a.x+delta(o.x,a.x,r.size)*k,r.size):o.x;a.y=remote?a.y+(o.y-a.y)*k:o.y;if(o===m){
 const error=delta(heading53,a.heading,TAU);
 const lead=delta(heading53,a.head55??a.heading,TAU);
 a.head55=delta((a.head55??a.heading)+lead*(1-Math.exp(-dt*24)),0,TAU);
 const maxTurn=dt*(stage>=2?5.8:7.4);
 a.heading=delta(a.heading+Math.min(maxTurn,Math.max(-maxTurn,error*(1-Math.exp(-dt*9)))),0,TAU);
}else a.heading=delta(a.heading+delta(heading53,a.heading,TAU)*k,0,TAU);if(o===m){
  const target=Number.isFinite(o.gait)?o.gait:a.gait;
  const step=target-(a.rawGait48??a.gait);
  a.rawGait48=target;
  a.unwrapped48=(a.unwrapped48??a.gait)+Math.atan2(Math.sin(step),Math.cos(step));
  a.gait+=(a.unwrapped48-a.gait)*k;
 }else a.gait+=( (o.gait||0)-a.gait)*k;a.air93=!!(o.plazaAir93||o.plazaMotion91&&o.plazaMotion91.kind!=='stair');a.move+=((o.stun>0||a.air93?0:o.moving||0)-a.move)*kk;a.duck=safeDuck53(a.duck,0);const duckTarget=a.air93?.18:mode==='lab'&&labDuck?1:doorDuck({...o,x:a.x,y:a.y},r);
 if(o===m&&stage>=2){
  // Begin lowering before the shoulders cross the lintel. Recover more slowly.
  const lead=mode==='lab'?0:Math.min(1.05,.75*a.move);
  const ahead=lead?doorDuck({...o,x:a.x+lead*Math.cos(a.heading),y:a.y+lead*Math.sin(a.heading)},r):0;
  const goal=Math.max(safeDuck53(ahead,a.duck),safeDuck53(duckTarget,a.duck));
  a.duck+=(goal-a.duck)*(1-Math.exp(-dt*(goal>a.duck?19:8)));
 }else a.duck+=(safeDuck53(duckTarget,a.duck)-a.duck)*(1-Math.exp(-dt*13));a.jumpZ+=( (o.jumpZ||0)-(a.jumpZ||0))*k;a.attack+=((o.wind>0?Math.min(1,Math.max(0,o.wind*4)):0)-a.attack)*(1-Math.exp(-dt*15));return a;}

function itemObjects(s,now=performance.now()/1000){let id=s.item,rot=s.rot||0,op=s.kind==='drawer'?ease(s.anims?.[s.itemSlot||0]||0)*drawerTravelV34(s.itemSlot||0):0,profile=s.kind==='drawer'?storageProfileV32(s):null,slot=s.itemSlot||0,offset=profile?profile.xs[slot]:0,depthOffset=profile?.type==='kitchen'?.015:0,slide=profile?.type==='kitchen'?0:op,y=profile?.type==='kitchen'?1.022:profile?(profile.ys[slot]-profile.height*.40)*.72+.025:.08,x=s.x+Math.sin(rot)*(slide+depthOffset)+Math.cos(rot)*offset,z=s.y-6.5+Math.cos(rot)*(slide+depthOffset)-Math.sin(rot)*offset,a=[];const q=(k,dx,dy,dz,w,h,d)=>a.push({k,x:x+dx*Math.cos(rot)+dz*Math.sin(rot),z:z-dx*Math.sin(rot)+dz*Math.cos(rot),y:y+dy,rot,sc:[w,h,d],pickSpot:s,pickItem:true});const types={energy92:['pickupDeviceV34',.10,.065,.17],maint79:['pickupKeyV34',.19,.025,.14],research79:['pickupDeviceV34',.13,.04,.16],catalyst79:['pickupInjectorV34',.085,.07,.18],key:['pickupKeyV34',.18,.022,.13],hammer:['pickupHammerV34',.15,.085,.23],crowbar:['pickupBarV34',.13,.045,.26],pistol:['pickupDeviceV34',.12,.075,.21],crossbow:['pickupCrossbowV34',.23,.075,.24],tranq:['pickupInjectorV34',.07,.065,.19],stab:['pickupInjectorV34',.075,.065,.17]};const [kind,w,h,d]=types[id]||['pickupCapsuleV34',.075,.075,.17];let progress=1;if(s.kind==='drawer')progress=Math.max(0,((s.anims?.[slot]||0)-.25)/.75);else if(s.kind==='floor'){if(s.revealItemV34!==s.item){s.revealItemV34=s.item;s.revealAtV34=now;}progress=Math.min(1,(now-s.revealAtV34)/.38);}const pose=revealPoseV34(progress);q(kind,0,h*.5+pose.rise,0,w*pose.scale,h*pose.scale,d*pose.scale);a[0].rot+=pose.turn;return a;}
function monsterLiftOpen(l){return l.arrived?ease((l.t-(net?.entered?4.45:5))/1.05):1-ease(l.t/1.05);}
// Presentation-only interpolation: never change authoritative collision/interaction coordinates.
let viewPoseV34=null;
function viewPositionV34(dt,ring){
 if(p.ghost94||!net?.entered||scare||medWake||cabState||liftRide){viewPoseV34=null;return p;}
 let v=viewPoseV34,dx=v?delta(p.x,v.x,ring.size):0,dy=v?p.y-v.y:0;
 if(!v||v.f!==p.f||v.epoch!==sceneEpochV34||Math.hypot(dx,dy)>.75){viewPoseV34={f:p.f,x:p.x,y:p.y,epoch:sceneEpochV34};return viewPoseV34;}
 const k=1-Math.exp(-dt*25);let x=wrap(v.x+dx*k,ring.size),y=v.y+dy*k;
 if(dist(x,y,p.x,p.y,ring.size)>.22){const a=Math.atan2(dy,dx);x=wrap(p.x-Math.cos(a)*.22,ring.size);y=p.y-Math.sin(a)*.22;}
 if(solid(p.f,x,y,mode==='hunter',p.jumpZ||0)){x=p.x;y=p.y;}
 v.x=x;v.y=y;return v;
}
function renderSpectator94(){
 if(!spectator94()||!spec94)return render3D();
 const cam=spectatorPose94();if(!cam)return render3D();
 const prior={p,mode,pitch,hidden,cabState,liftRide,flash,fade61,keys};
 const hunter=spec94.kind==='hunter';p=cam;mode=hunter?'hunter':mode;pitch=cam.pitch||0;hidden=!!cam.hidden;cabState=cam.cab&&rings[cam.f].spots[cam.cab.i]?{...cam.cab,spot:rings[cam.f].spots[cam.cab.i]}:null;liftRide=cam.lift;flash=!!cam.light94;fade61=cam.ghost94?0:injuryVision82(cam);keys=cam.low56?{KeyC:true}:{};
 try{render3D()}finally{({p,mode,pitch,hidden,cabState,liftRide,flash,fade61,keys}=prior)}
}
function render3D(){if(!asset||!scene.length)return;submitted52=0;perfV28.savedDrawsV359=0;let now=performance.now()/1000,dt=Math.min(.10,Math.max(.001,now-(animClock||now-.016)));animClock=now;let adaptive=scalesV28[perfV28.level],ratio=Math.min(devicePixelRatio,mode==='lab'&&quality!==2?2:[1,1.15,.78][quality],(mode==='lab'&&quality!==2?2560:[1440,1600,1100][quality])/innerWidth,(mode==='lab'&&quality!==2?1440:[900,1080,720][quality])/innerHeight)*adaptive,w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}resizePost(w,h);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);let ring=rings[p.f],peek79=!scare&&!medWake?cabPeek79(cabState,p.a,pitch):null,lookA79=peek79?.yaw??p.a,viewP=peek79?{...p,x:peek79.x,y:peek79.y}:storyCameraV35(viewPositionV34(dt,ring)),inPlaza91=plazaInside91(ring,viewP.x,1.15),R=ring.complex||inPlaza91?100000:ring.size/TAU,a=R>10000?0:viewP.x/R,up=[-Math.sin(a),Math.cos(a),0],t=[Math.cos(a),Math.sin(a),0];local56=running&&mode!=='hunter'&&!scare&&!medWake&&!cabState&&!hidden&&!liftRide&&!storyCutV35&&!storyModalV35&&p.life>0&&!netState?.me?.escaped?stride56(p,{x:viewP.x,y:viewP.y,heading:p.a,jumpZ:p.jumpZ},ring,dt,now,true):null;
if(local56)equipment58(local56,dt,now,ring);
helmet58(local56,dt,now);
const head61=mode==='hunter'&&!liftRide&&!scare?hunterView61(viewP,ring,dt,now):null;
let eyeTarget=medWake?wakePose(medWake.t).height:mode==='hunter'?([1.38,1.44,1.23,1.27,1.32][stage]-(.43+stage*.025)*Math.max(keys.KeyC?.85:0,doorDuck({...p,lift:liftRide},ring))):scare?(.82-(scare.fatal?.44:0)*ease((scare.t-1.49)/.28)):cabState?.phase==='inside'?.77525:cabState?.phase==='enter'?.68:keys.KeyC?.55:crewEye55;if(p.seat&&!scare&&!medWake)eyeTarget=p.seat.h+seatEye55;if(local56&&p.down59)eyeTarget=p.carried59?.64:.226;
 if(local56&&p.action59)eyeTarget=.63;
 if(local56)eyeTarget-=.044*local56.land+.16*local56.g[2]+.032*Math.sin(local56.sit*Math.PI);
const jumpEye93=scare||medWake||cabState||liftRide?0:p.jumpZ||0;
if(head61&&inPlaza91&&!scare&&!medWake&&!liftRide&&(head61.air93||head61.land93>0||p.camAir93)){
 const target=p.f*PLAZA_HEIGHT91+jumpEye93,cam=p.camAir93||(p.camAir93={alt:target,head:eyeTarget});
 cam.alt=net?.entered?cam.alt+(target-cam.alt)*(1-Math.exp(-dt*35)):target;
 cam.head+=(eyeTarget-cam.head)*(1-Math.exp(-dt*19));crouchY=cam.head+cam.alt-p.f*PLAZA_HEIGHT91;
 if(!head61.air93&&head61.land93<=0&&Math.abs(cam.alt-target)<.012)p.camAir93=null;
}else{p.camAir93=null;eyeTarget+=jumpEye93;if(peek79)crouchY=peek79.height;else crouchY+=(eyeTarget-crouchY)*(1-Math.exp(-dt*19));}if(p.ghost94)crouchY=p.h;let shake=liftRide&&liftRide.t>LIFT_CLOSE&&!liftRide.arrived?Math.sin(liftRide.t*18)*.011*Math.sin(Math.PI*liftProgress()):0;const camPitch61=peek79?.pitch??(pitch+(head61?.nod||0)-.065*(p.front61||1)*Math.sin(Math.PI*(p.impact61||0)/.48));
let eye=world(viewP.x,viewP.y-6.5,crouchY+shake+(local56?.bob||0)+(head61?.bob||0),R),f=norm([t[0]*Math.cos(lookA79)*Math.cos(camPitch61)+up[0]*Math.sin(camPitch61),t[1]*Math.cos(lookA79)*Math.cos(camPitch61)+up[1]*Math.sin(camPitch61),Math.sin(lookA79)*Math.cos(camPitch61)]);const bank61=(head61?.roll||0)-.072*(p.side61||0)*Math.sin(Math.PI*(p.impact61||0)/.48);
if(bank61){const axis61=norm(cross(f,up));up=norm(up.map((x,i)=>x+bank61*axis61[i]))}
f1('rad',R);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,surfaceDetailTexV362||textures[0]||null);i1('surfaceMicroReadyV362',surfaceDetailTexV362?1:0);gl.activeTexture(gl.TEXTURE0);i1('giQualityV356',quality===2||perfV28.level>=2?0:1);i1('finishQualityV354',quality===2||perfV28.level>=2?0:1);const wetRoomsV354=ring.rooms.filter(q=>/cool|freez|cryo|cold|refrig/i.test(String(q.kind||'')+' '+String(q.name||'')+' '+String(q.label||''))).slice(0,8);const wetBoundsV354=new Float32Array(32);wetRoomsV354.forEach((q,i)=>wetBoundsV354.set([q.x0,q.x1,q.y0-6.5,q.y1-5.5],i*4));i1('wetZoneCountV354',wetRoomsV354.length);gl.uniform4fv(U['wetZonesV354[0]'],wetBoundsV354);gl.uniform2f(U.baySpan,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);gl.uniform2f(U.plazaSpan91,ring.plaza91?.x0??0,ring.plaza91?.x1??-1);v3('accent',[[.85,.56,.025],[.95,.65,.22],[1,.14,.16],[.12,.95,.55]][p.f]);f1('stageDark',(mode==='story'||isArena())?Math.min(.30,roarTimer*.055+mutateTimer*.055):0);f1('alarmLight',0);f1('blackout',Math.max(0.,1.-lightFlicker)*.35);const introLight=mode==='story'&&campaignV35?.episode===0&&(medWake||storyPendingV35||storyCutV35?.bright);const horrorLightV363=introLight||mode==='lab'?0:1;const threatRange=m.f===p.f?dist(p.x,p.y,m.x,m.y,ring.size):999;const threatOn=stage>=2&&horrorLightV363&&mode!=='hunter'&&m.stun!==Infinity&&!m.lift&&!blackoutActive()&&(mode!=='story'||storyHasThreatV35(campaignV35));const threatLightV385=[viewP.x+delta(m.x,viewP.x,ring.size),m.y-6.5,threatOn?Math.max(0,1-threatRange/12):0,now];gl.uniform4fv(U.threatLightV385,threatLightV385);f1('horrorLightV363',horrorLightV363);i1('creatureLightV381',mode==='lab'?labLightV381:(introLight?0:2));f1('floorDeckV363',p.f);const disaster=eventOps78(),smoke98=disaster?.kind==='fire'?hazardAt98(disaster,elapsed,world59(),viewP):0,exposure98=mode==='hunter'?0:p.hazard98||0;const filter='brightness('+((introLight?1.15:blackoutActive()?1:.82)*(postOK?1:1-fade61*.38)*(1-exposure98*.13-smoke98*.08))+') saturate('+((postOK?.94:.94-fade61*.48)*(1-exposure98*.28-smoke98*.17))+')'+(!postOK&&fade61>.28?' blur('+(fade61*1.5).toFixed(1)+'px)':'');if(cv.style.filter!==filter)cv.style.filter=filter;i1('rayCountV35',0);if(!inPlaza91&&!liftRide&&!scare&&!medWake&&!blackoutActive()&&!storyCutV35&&(perfV28.level<3||!probeReady||probeFloorV356!==p.f))updateProbe(ring,R);gl.bindFramebuffer(gl.FRAMEBUFFER,postOK?postFB:null);gl.viewport(0,0,w,h);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clearColor(.004,.006,.012,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let projection=perspective(w/h);if(storyCutV35){const zoom=1+.065*Math.sin(Math.PI*Math.min(1,storyCutV35.t/storyCutV35.total));projection[0]*=zoom;projection[5]*=zoom;}if(!scare&&!medWake&&!liftRide){const zoom=1-.085*Math.min(1,p.slideHop||0);projection[0]*=zoom;projection[5]*=zoom;}if(scare){let zoom=1+.085*ease(scare.t/.50);projection[0]*=zoom;projection[5]*=zoom;}let inShaft=liftRide&&liftRide.t>=LIFT_CLOSE&&!liftRide.arrived;if(!ring.complex&&!inShaft&&!inPlaza91)drawSky(eye,f,up,projection);setCamera(eye,f,up,projection);f1('blackout',introLight?0:blackoutActive()?(mode==='hunter'?.82:1):(1-lightFlicker)*.35);i1('capturePass',0);i1('reflectOn',!inPlaza91&&probeReady&&probeFloorV356===p.f?1:0);i1('flashOn',flash?1:0);
if(local56&&flash){
 const [x,y,z,ang]=local56.hands[0],right=norm(cross(f,up)),vertical=cross(right,f),tilt=ang+.13;
 const axis=f.map((n,i)=>n*Math.cos(tilt)-vertical[i]*Math.sin(tilt));
 v3('beam58',axis);v3('bulb58',eye.map((n,i)=>n+x*right[i]+(y+.018)*vertical[i]+(z+.024)*f[i]+.09*axis[i]));
}else{v3('beam58',f);v3('bulb58',eye)}v3('probe',probePos);v3('probeT',probeX);v3('probeU',probeY);v3('probeHalf',probeBox);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);if(!inShaft&&!ring.complex&&!inPlaza91)renderObjects(exteriorObjects(R));let objects=inShaft?scene[p.f].filter(o=>o.liftPod&&Math.abs(delta(o.x,p.x,ring.size))<1):nearbySceneV34(p.f,p.x,30).filter(o=>!(o.vault&&unlocked.size===4));for(let x of ring.lifts)if(Math.abs(delta(x,p.x,ring.size))<30&&(!inShaft||Math.abs(delta(x,p.x,ring.size))<1)){let warn=threatLift(ring,x),op=ring.liftDoorsV33?.[ring.lifts.indexOf(x)]??1;objects.push(...liftDoors(x,op,warn));if(warn&&dist(p.x,p.y,x,6.5,ring.size)<12&&performance.now()-liftWarnLast>480){liftWarnLast=performance.now();noiseSfx(.23,.065,65,650);beep(65,39,.26,.035,0,'triangle');say('경고 · 감염체 승강기 이동 중');}}let alarmX=ring.lifts.find(x=>threatLift(ring,x));if(alarmX!==undefined){f1('alarmLight',.62+.30*Math.sin(now*9));v3('alarmPos',world(alarmX,0,1.6,R));}if(inShaft)objects.push(...shaftObjects(p.x,liftRide));if(!inShaft&&scare){let c=scare,q=scareFrame(c),ca=Math.cos(c.angle),sa=Math.sin(c.angle),x=wrap(c.origin.x+ca*q.distance,ring.size),z=c.origin.y-6.5+sa*q.distance,rot=Math.PI/2-(c.angle+Math.PI);objects.push({k:'infected'+(c.stage+1),x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,0],infected:true});if(q.extension>.002&&c.stage<2){objects.push({k:'secondaryMouthV21',x,z,rot,sc:[q.sc,q.sy,q.sc],y:0,motion:[c.stage+1,0,0,now],pose:[q.duck,q.attack,q.grab,q.extension],infected:true});}}else if(!inShaft&&(mode==='story'||mode==='lab'||isArena())&&mode!=='hunter'&&p.f===m.f&&m.stun!==Infinity&&(!m.lift||m.lift.arrived||m.lift.t<1.05)){let sc=[.73,.76,.79,.82,.85][stage],tall=[1.60,1.66,1.72,1.77,1.82][stage]/asset.models['infected'+(stage+1)].max[1],pose=smoothPose(m,dt,!!net?.entered);
 if(stage===0&&asset.hostHeight42?.[1])sc=tall;
 const dx=delta(viewP.x,pose.x,ring.size),dz=viewP.y-pose.y,range=Math.hypot(dx,dz),face=range>.05?Math.atan2(dz,dx):pose.heading;
 pose.intent50=!m.scan51&&!m.stun&&(mode==='lab'?!!m.moving:(!hidden&&range<12&&clearLine(p.f,p.x,p.y,m.x,m.y)));
 const chaseTarget=!m.scan51&&stage>=2&&pose.move>.15&&(mode==='lab'?0:(pose.intent50||(!hidden&&range>=12&&range<13&&clearLine(p.f,p.x,p.y,m.x,m.y))||m.dash>0))?1:0;pose.chaseV385=(pose.chaseV385||0)+(chaseTarget-(pose.chaseV385||0))*(1-Math.exp(-dt*7));
 // Head-only gaze. Body heading remains the locomotion/path heading.
 const yawMax=(stage>=2?35:55)*Math.PI/180,downMax=(stage>=2?30:35)*Math.PI/180,upMax=(stage>=2?20:25)*Math.PI/180;
 const idleScan=stage>=2&&pose.move<.12&&!hidden&&!m.stun&&range>3&&mode!=='lab'&&!clearLine(p.f,p.x,p.y,m.x,m.y)?Math.sin(now*.85)*.16:0;
 const scan51=m.scan51||0;
 const yaw=clampV383(scan51?scan51*yawMax*(.68*Math.sin(now*2.35)+.28*Math.sin(now*4.1)):-delta(face,pose.heading,TAU)+idleScan,-yawMax,yawMax),headHeight=stage>=2?(.69+.035*(stage-2))*beastScaleV384(stage+1)[1]:[1.60,1.66][stage]*.91;
 const pitchAim=clampV383(Math.atan2(crouchY-(pose.jumpZ||0)-headHeight,Math.max(.32,range)),-downMax,upMax);
 const kLook=1-Math.exp(-dt*15);
 const turn55=clampV383(delta(pose.head55??pose.heading,pose.heading,TAU),-yawMax,yawMax);
 pose.lookYawV382=clampV383((pose.lookYawV382||0)+(clampV383(yaw*.85+turn55*.75,-yawMax,yawMax)-(pose.lookYawV382||0))*kLook,-yawMax,yawMax);
 pose.lookPitchV382=clampV383((pose.lookPitchV382||0)+(pitchAim-(pose.lookPitchV382||0))*kLook,-downMax,upMax);
 objects.push({k:'infected'+(stage+1),x:pose.x,z:pose.y-6.5,rot:Math.PI/2-pose.heading,sc:[sc,tall,sc],y:pose.jumpZ||0,plazaAir91:plazaInside91(ring,pose.x),motion:[stage+1,pose.gait,pose.move,now],pose:[pose.duck,pose.attack,0,pose.chaseV385||0],gazeV382:[pose.lookYawV382,pose.lookPitchV382],predatorV37:pose.predatorV37||0});
 const subject47=objects[objects.length-1];life47(pose,subject47,dt,now);
 if(subject47.previous47){
  if(gpu[subject47.previous47.k]?.length||gpu['beast375_'+subject47.previous47.motion[0]]?.length)objects.push(subject47.previous47);
  else subject47.fade47=0;
 };
 }
 if(inPlaza91&&!inShaft&&!scare&&mode!=='hunter'&&m.f>=0&&m.f!==p.f&&m.stun!==Infinity&&!m.lift&&plazaInside91(rings[m.f],m.x)){
  const pose=smoothPose(m,dt,!!net?.entered),sc=[.73,.76,.79,.82,.85][stage],tall=[1.60,1.66,1.72,1.77,1.82][stage]/asset.models['infected'+(stage+1)].max[1];
  objects.push({k:'infected'+(stage+1),x:plazaMapped91(rings,pose,p.f),z:pose.y-6.5,rot:Math.PI/2-pose.heading,sc:[sc,tall,sc],y:(m.f-p.f)*PLAZA_HEIGHT91+(pose.jumpZ||0),plazaAir91:true,motion:[stage+1,pose.gait,pose.move,now],pose:[pose.duck,pose.attack,0,0],gazeV382:[0,0]});
 }
 if(inPlaza91&&!inShaft&&(isArena()||net?.kind==='story'))for(const b of squad)if(b.f!==p.f&&!b.out&&!b.escaped&&plazaInside91(rings[b.f],b.x)){const pose=net?.entered?smoothPose(b,dt,true):b,actor=crewActor55(b,pose);actor.x=plazaMapped91(rings,b,p.f);actor.y+=(b.f-p.f)*PLAZA_HEIGHT91;objects.push(actor)}
 if(!inShaft&&(isArena()||mode==='story'||net?.kind==='story'))remainsPass59(objects,ring,now,dt);
 if((isArena()||net?.kind==='story')&&!inShaft)for(let b of squad.filter(b=>b.f===p.f&&!b.out&&!b.escaped&&dist(p.x,p.y,b.x,b.y,ring.size)>.35)){const pose=net?.entered?smoothPose(b,dt,true):b;objects.push(animateCrew56(crewActor55(b,pose),stride56(b,pose,ring,dt,now,false)));}for(let s of ring.spots)if(!inShaft&&s.item&&Math.abs(delta(s.x,p.x,ring.size))<12&&(s.kind==='floor'||s.kind==='drawer'&&(s.anims?.[s.itemSlot||0]||0)>.25))objects.push(...itemObjects(s,now));objects=expandRackObjectsV34(objects,ring,p.x,p.y,true);const decorations=propVisualObjectsV34(objects,now);objects=expandStoragePropsV34(objects,now);objects.push(...decorations);storyMarkerV35(objects,now);let live50;
 for(let o of objects){
  selectInfectedLOD(o);
  if(o.contacts47){dynamics54(o,ring,dt,now);if(m.hold61>0)o.dynamics54[3]=2;feet47(o,ring,dt,now);if(o.previous47&&o.fade47>1)live50=o;}
 }
 if(live50&&gpu.tissue50){
  const [t,to,from]=live50.tissue50;
  objects.push({k:'tissue50',x:live50.x,z:live50.z,y:live50.y,rot:live50.rot,sc:[1,1,1],fade47:.25,tissue50:[t,to,from,-1]});
 }if(!inShaft)puzzleObjects83(objects,ring);if(!inShaft&&!blackoutActive()&&quality===1&&perfV28.level<1)raySceneV35(objects,ring);const ownFeet87=!inShaft?hunterFeet87(head61,viewP,ring,dt,now,pitch):null;
 renderObjects(cullVisualV358(objects,eye,f,up,R,projection));i1('rayCountV35',0);if(!inShaft&&(isArena()||mode==='story'))drawBlood82(ring,now);drawHunterFeet87(ownFeet87);if(head61&&!inShaft)hunterHands85(head61,eye,f,up,projection,now);if(local56&&!inShaft)firstPerson56(local56,viewP,now,ring);focusPass(objects,ring,eye,f,up,projection,w,h,inShaft||liftRide||scare||medWake||cabState||hidden||p.seat||storyCutV35||storyModalV35||spec94||mode==='hunter');if(postOK){const exposureLock=!!(introLight||blackoutActive()||scare||medWake||storyCutV35||hidden||cabState);const currentExposure=updateExposureV356(now,dt,exposureLock);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.uniform1f(postUniforms.injuryV82,fade61);gl.uniform1f(postUniforms.exposureV356,horrorLightV363?Math.min(1.12,currentExposure):currentExposure);gl.uniform1f(postUniforms.horrorLightV363,horrorLightV363);gl.uniform1f(postUniforms.floorDeckV363,p.f);gl.uniform4fv(postUniforms.threatLightV385,threatLightV385);gl.uniform1f(postUniforms.giStrengthV356,blackoutActive()||quality===2||perfV28.level>=2?0:(quality===1&&perfV28.level===0?.50:.24)*(horrorLightV363?.55:1));const rightFog=norm(cross(f,up)),upFog=norm(cross(rightFog,f));gl.uniform3fv(postUniforms.fogEyeV358,eye);gl.uniform3fv(postUniforms.fogFrontV358,f);gl.uniform3fv(postUniforms.fogRightV358,rightFog);gl.uniform3fv(postUniforms.fogUpV358,upFog);gl.uniform2f(postUniforms.fogBayV358,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);gl.uniform1f(postUniforms.fogRadiusV358,R);gl.uniform1f(postUniforms.fogStrengthV358,Math.max((blackoutActive()||inShaft||perfV28.level>=3?0:quality===2?.22:perfV28.level>=1?.48:.78),blackoutActive()||inShaft||perfV28.level>=2?0:smoke98*1.65));gl.uniform1f(postUniforms.lensStrengthV358,blackoutActive()?0:storyCutV35||scare?1:perfV28.level>=2?.12:.38);gl.uniform1f(postUniforms.sharpnessV358,storyCutV35||scare?0:adaptive<.95?.28:.12);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,postTex);gl.uniform1i(postUniforms.image,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,maskTex);gl.uniform1i(postUniforms.focusMask,5);gl.uniform1i(postUniforms.hasFocus,focused&&maskOK?1:0);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,postDepth);gl.uniform1i(postUniforms.sceneDepth,9);gl.uniform2f(postUniforms.projectionScale,projection[0],projection[5]);gl.uniform1i(postUniforms.cinemaQuality,blackoutActive()?0:quality===1&&perfV28.level===0?2:1);gl.uniform1f(postUniforms.atmosphereTime,now);gl.uniform1f(postUniforms.atmosphereStrength,quality===2||blackoutActive()||perfV28.level>=2?0:.42);gl.uniform2f(postUniforms.pixel,1/w,1/h);gl.bindVertexArray(postVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);} $('hide3d').style.display=hidden?'block':'none';}

// The title gallery photographs the actual game world; no simulation, network or image assets.
const titleRooms89=[
 [0,'corridor','A RING · 중앙 연결 복도'],[0,'medbay','A RING · 의무실'],[0,'control','A RING · 관제실'],[0,'observe','A RING · 관측실'],
 [1,'plaza','B RING · 1–4층 연구광장'],[1,'specimen','B RING · 검체 보관실'],[1,'server','B RING · 서버실'],
 [2,'power','C RING · 동력실'],[2,'containment','C RING · 격리실'],[3,'warehouse','D RING · 대형 물류창고']
];
function titleClear89(r,x,y){
 for(const dx of [-.25,.25])for(const dy of [-.25,.25]){
  const t=r.grid[Math.floor(y+dy)]?.[Math.floor(x+dx)];
  if(t!==0&&t!==2)return false;
  if(typeof furnitureWallV34==='function'&&furnitureWallV34(r,x+dx,y+dy,t))return false;
 }
 return true;
}
function titleCameras89(decks){
 return titleRooms89.map(([floor,kind,label],i)=>{
  const r=decks[floor],room=r.rooms.find(q=>q.kind===kind);let x,y,tx,ty,height=1.31;
  if(kind==='corridor'){x=(r.rooms[0]?.doorX||10)-3.2;y=6.31;tx=x+13;ty=6.64;}
  else if(kind==='plaza'){x=r.plaza91.x0+8.5;y=3.45;tx=r.plaza91.x0+(r.plaza91.x1-r.plaza91.x0)*.65;ty=8.8;height=1.48;}
  else if(kind==='warehouse'){x=(r.warehouse?.[0]||40)+3.5;y=6.5;tx=x+15;ty=7.15;height=1.52;}
  else if(room){
   const cx=(room.x0+room.x1)/2,cy=(room.y0+room.y1+1)/2,dir=Math.sign(cy-(room.doorY+.5))||1;
   x=clampV383(room.doorX+.5,room.x0+.7,room.x1-.7);y=clampV383(room.doorY+.5+dir*1.05,room.y0+.65,room.y1+.35);
   tx=room.x0+(room.x1-room.x0)*(i%2?.76:.26);ty=clampV383(cy+dir*.68,room.y0+.45,room.y1+.55);
   if(Math.hypot(tx-x,ty-y)<1){tx=x+(x<cx?1.5:-1.5);ty=cy;}
   const candidates=[];
   for(let yy=room.y0+.65;yy<room.y1+.5;yy+=.5)for(let xx=room.x0+.65;xx<room.x1-.35;xx+=.5)if(titleClear89(r,xx,yy))candidates.push([xx,yy]);
   if(!titleClear89(r,x,y)&&candidates.length){candidates.sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y));[x,y]=candidates[0];}
  }else throw Error('Menu room missing: '+kind);
  if(!titleClear89(r,x,y)){
   const q=[];for(let xx=Math.max(1,x-3);xx<Math.min(r.size-1,x+3);xx+=.5)for(let yy=Math.max(.5,y-1);yy<Math.min(12.5,y+1);yy+=.5)if(titleClear89(r,xx,yy))q.push([xx,yy]);
   if(q.length){q.sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y));[x,y]=q[0];}
  }
  return {floor,kind,label,x,y,a:Math.atan2(ty-y,tx-x),height,tilt:kind==='plaza'?-.17:kind==='warehouse'?.065:-.055};
 });
}
const TITLE_INTERVAL90=4000,TITLE_SLIDE90=650;
let titleSlideUntil90=0,titleWorld89=null,titleIndex89=-1,titleNext89=0,titlePaused89=matchMedia('(prefers-reduced-motion: reduce)').matches,titleLayer89=0,titleLastSize89='',titleSeenSize89='',titleResizeAt89=0,titleFailed89=false;
function titleBuild89(){
 const before={rings,scene,sceneBinsV34,sceneEpochV34};
 try{build();buildScene();return {rings,scene,bins:sceneBinsV34,epoch:sceneEpochV34,cameras:titleCameras89(rings)};}
 finally{rings=before.rings;scene=before.scene;sceneBinsV34=before.sceneBinsV34;sceneEpochV34=before.sceneEpochV34;}
}
function titleRender89(q,destination,now){
 const before={rings,scene,sceneBinsV34,sceneEpochV34,p,m,quality,level:perfV28.level};
 try{
  rings=titleWorld89.rings;scene=titleWorld89.scene;sceneBinsV34=titleWorld89.bins;sceneEpochV34=titleWorld89.epoch;
  p={f:q.floor,x:q.x,y:q.y,a:q.a,life:2};m={pose:null};quality=1;perfV28.level=0;
  const ring=rings[q.floor],R=ring.complex?100000:ring.size/TAU,a=ring.complex?0:q.x/R,up=[-Math.sin(a),Math.cos(a),0],t=[Math.cos(a),Math.sin(a),0];
  const ratio=Math.min(devicePixelRatio||1,1600/innerWidth,1000/innerHeight),w=Math.max(2,Math.round(innerWidth*ratio)),h=Math.max(2,Math.round(innerHeight*ratio));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  resizePost(w,h);gl.useProgram(prog);if(typeof boundTex77!=='undefined')boundTex77.fill(-1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,postOK?postFB:null);gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clearColor(.004,.007,.009,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const eye=world(q.x,q.y-6.5,q.height,R),f=norm([t[0]*Math.cos(q.a)*Math.cos(q.tilt)+up[0]*Math.sin(q.tilt),t[1]*Math.cos(q.a)*Math.cos(q.tilt)+up[1]*Math.sin(q.tilt),Math.sin(q.a)*Math.cos(q.tilt)]),pr=perspective(w/h);
  f1('rad',R);v3('accent',[[.85,.56,.16],[.63,.87,.93],[1,.23,.16],[.22,.76,.60]][q.floor]);f1('stageDark',0);f1('blackout',.015);f1('alarmLight',q.kind==='containment'?.22:0);v3('alarmPos',world(q.x+3,q.y-6.5,1.6,R));
  f1('horrorLightV363',.62);f1('floorDeckV363',q.floor);i1('creatureLightV381',2);i1('renderBudget67',0);i1('giQualityV356',1);i1('finishQualityV354',1);
  gl.uniform4fv(U.threatLightV385,[q.x,q.y-6.5,0,now/1000]);gl.uniform2f(U.baySpan,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);gl.uniform2f(U.plazaSpan91,ring.plaza91?.x0??0,ring.plaza91?.x1??-1);i1('wetZoneCountV354',0);i1('rayCountV35',0);
  i1('capturePass',0);i1('reflectOn',0);i1('flashOn',0);i1('pickPass',0);i1('instanceModeV359',0);f1('footView87',0);f1('self61',0);
  gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,surfaceDetailTexV362||textures[0]||null);i1('surfaceMicroReadyV362',surfaceDetailTexV362?1:0);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_CUBE_MAP,probeCubes[probeFront]);gl.activeTexture(gl.TEXTURE0);
  v3('beam58',f);v3('bulb58',eye);
  if(!ring.complex)drawSky(eye,f,up,pr);setCamera(eye,f,up,pr);
  if(!ring.complex)renderObjects(exteriorObjects(R));
  let objects=nearbySceneV34(q.floor,q.x,23);
  objects=expandRackObjectsV34(objects,ring,q.x,q.y,false);const decor=propVisualObjectsV34(objects,now/1000);objects=expandStoragePropsV34(objects,now/1000);objects.push(...decor);
  if(q.kind==='corridor'&&gpu.beast375_3?.length){
   const nx=q.x+8.7,ny=q.y+.33;
   if(titleClear89(ring,nx,ny)){
    const actor={k:gpu.beast375_3L2?.length?'beast375_3L2':'beast375_3',x:nx,z:ny-6.5,y:0,rot:-Math.PI/2,sc:beastScaleV384(3),motion:[3,.35,0,0],pose:[.08,0,0,0],gazeV382:[0,0],life47:[0,0,0,0],react47:[0,0,0,0],dynamics54:[0,0,0,1],limits54:[.59,.59,.42,.87],feet47:[0,0,0,0,0,0]};
    beastPosture46(actor,3);objects.push(actor);
   }
  }
  renderObjects(cullVisualV358(objects,eye,f,up,R,pr));
  if(postOK){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);
   const one=(k,v)=>gl.uniform1f(postUniforms[k],v),integer=(k,v)=>gl.uniform1i(postUniforms[k],v);
   one('injuryV82',0);one('exposureV356',1.10);one('horrorLightV363',.62);one('floorDeckV363',q.floor);one('giStrengthV356',.30);one('fogRadiusV358',R);one('fogStrengthV358',.70);one('lensStrengthV358',.16);one('sharpnessV358',.18);one('atmosphereTime',now/1000);one('atmosphereStrength',.14);integer('cinemaQuality',1);integer('hasFocus',0);
   const right=norm(cross(f,up)),vertical=norm(cross(right,f));
   for(const [k,v] of Object.entries({fogEyeV358:eye,fogFrontV358:f,fogRightV358:right,fogUpV358:vertical}))gl.uniform3fv(postUniforms[k],v);
   gl.uniform4fv(postUniforms.threatLightV385,[q.x,q.y-6.5,0,now/1000]);gl.uniform2f(postUniforms.fogBayV358,ring.warehouse?.[0]??0,ring.warehouse?.[1]??-1);gl.uniform2f(postUniforms.projectionScale,pr[0],pr[5]);gl.uniform2f(postUniforms.pixel,1/w,1/h);
   for(const [unit,tex,key] of [[4,postTex,'image'],[5,maskTex,'focusMask'],[9,postDepth,'sceneDepth']]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);integer(key,unit);}
   gl.bindVertexArray(postVAO);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
  }
  // Copy before the non-preserved WebGL framebuffer is presented/cleared.
  destination.width=w;destination.height=h;destination.getContext('2d',{alpha:false}).drawImage(cv,0,0);
 }finally{
  rings=before.rings;scene=before.scene;sceneBinsV34=before.sceneBinsV34;sceneEpochV34=before.sceneEpochV34;p=before.p;m=before.m;quality=before.quality;perfV28.level=before.level;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 }
}
function titleStop89(){
 if(!document.body.classList.contains('title89'))return;
 document.body.classList.remove('title89');titleWorld89=null;titleIndex89=-1;titleNext89=0;titleLastSize89=titleSeenSize89='';titleResizeAt89=0;titleSlideUntil90=0;
 for(const id of ['menuShotA89','menuShotB89']){const c=$(id);c.classList.remove('shown89','leaving90','sliding90');c.width=c.height=1;}
 $('menuNext89').disabled=true;
}
function titleFrame89(now){
 if(started){titleStop89();return;}
 if(!rendererReady49||!asset||document.hidden||titleFailed89)return;
 if(now<titleSlideUntil90)return;
 if(titleSlideUntil90){titleSlideUntil90=0;$('menuNext89').disabled=false;}
 document.body.classList.add('title89');
 const size=innerWidth+'x'+innerHeight,resized=titleLastSize89!==size;
 if(size!==titleSeenSize89){titleSeenSize89=size;titleResizeAt89=now;}
 if(titleIndex89>=0&&resized&&now-titleResizeAt89<250)return;
 if(titleIndex89>=0&&!resized&&(titlePaused89||now<titleNext89))return;
 try{
  if(!titleWorld89)titleWorld89=titleBuild89();
  const next=titleIndex89<0?0:resized?titleIndex89:(titleIndex89+1)%titleWorld89.cameras.length,q=titleWorld89.cameras[next];
  const incoming=titleLayer89===0?$('menuShotB89'):$('menuShotA89'),outgoing=titleLayer89===0?$('menuShotA89'):$('menuShotB89');
  titleRender89(q,incoming,now);
  const slide=titleIndex89>=0&&!resized&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  incoming.classList.remove('shown89','leaving90','sliding90');outgoing.classList.remove('sliding90','leaving90');
  if(slide){
   // Reset the recycled layer off-screen before starting both synchronized transforms.
   void incoming.offsetWidth;incoming.classList.add('sliding90','shown89');outgoing.classList.add('sliding90','leaving90');
   titleSlideUntil90=performance.now()+TITLE_SLIDE90;
  }else incoming.classList.add('shown89');
  outgoing.classList.remove('shown89');titleLayer89=1-titleLayer89;titleIndex89=next;titleLastSize89=size;titleNext89=performance.now()+TITLE_INTERVAL90;
  $('menuSceneLabel89').textContent=q.label;$('menuSceneCount89').textContent=String(next+1).padStart(2,'0')+' / '+titleWorld89.cameras.length;
  $('menuPause89').disabled=false;$('menuNext89').disabled=slide;document.documentElement.dataset.menuShot89=String(next+1);
 }catch(e){titleFailed89=true;document.documentElement.dataset.menuError89=String(e.message||e);$('menuSceneLabel89').textContent='시설 배경을 불러오지 못했습니다';console.warn('Title gallery fallback',e);}
}
function titlePauseUI89(){const b=$('menuPause89');b.textContent=titlePaused89?'▶':'Ⅱ';b.setAttribute('aria-label',titlePaused89?'배경 자동 전환 재생':'배경 자동 전환 일시 정지');b.title=b.getAttribute('aria-label');}
$('menuPause89').disabled=$('menuNext89').disabled=true;titlePauseUI89();
$('menuPause89').onclick=()=>{titlePaused89=!titlePaused89;titleNext89=performance.now()+TITLE_INTERVAL90;titlePauseUI89();};
$('menuNext89').onclick=()=>{if(performance.now()<titleSlideUntil90)return;const paused=titlePaused89;titlePaused89=false;titleNext89=0;titleFrame89(performance.now());titlePaused89=paused;titlePauseUI89();};
