#version 300 es
uniform highp float photoBuild;
out highp float furFront;
precision highp float;
layout(location=0)in vec3 pt;
layout(location=1)in vec2 flex;
layout(location=2)in vec3 rgb;
layout(location=3)in vec3 tex;
uniform vec2 bend[96];
uniform bool upright;
uniform vec4 view,lens,camera,viewport;
uniform float selected;
// Sub-pixel shutter sample, focus distance and aperture in sensor pixels.
uniform vec4 shutter;
out vec3 c,p,treeSpace;
out float nearWall;
out vec2 uv;
flat out int m;
uniform float ground,attention,stride;
uniform vec4 root,actor,pose;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
uniform vec2 seatOffset;
uniform bool fitted;uniform vec3 idlePose;
uniform float relief[121];
uniform float bodyRatio;
out vec3 restPoint;
uniform float headwear,hairLength;
uniform highp vec3 identity;

vec3 animate(vec3 q,int bone){
 if(bodyRatio>0.&&bone<6&&bone!=1){
  float scale=(bodyRatio-1.)*(bone>=4?.60:1.)*smoothstep(.05,.48,q.y)*(1.-smoothstep(.765,.86,q.y));
  q.x*=1.+scale;q.z*=1.+.62*scale;
 }
 if(photoBuild>0.&&bone<6&&bone!=1){
  float width=bone==0?1.:bone>=4?.53:.64;
  q.x*=mix(1.,photoBuild,width*smoothstep(.12,.52,q.y)*(1.-smoothstep(.75,.86,q.y)));
  q.z*=mix(1.,photoBuild,.42*width);
 }
 if(bone==1&&flex.y>=0.&&fitted&&rgb.z>0.){
  vec2 d=(tex.yz*vec2(1536.,1024.)-vec2(288.,101.))/vec2(42.,46.);
  vec2 g=clamp(5.+5.*d,vec2(0.),vec2(9.999));
  int k=int(g.x)+int(g.y)*11;
  vec2 w=fract(g);
  float h=mix(mix(relief[k],relief[k+1],w.x),mix(relief[k+11],relief[k+12],w.x),w.y);
  q.z+=h*.001*smoothstep(.16,.72,rgb.z);
 }
 float time=view.w,seat=pose.x,squat=pose.y,wave=pose.z,walk=pose.w;
 time+=actor.x*.009;float phase=stride,leg=seat*(-1.45)+squat*(-1.65);
 leg-=ground*1.89;float shin=squat*.96-ground*1.15;
 float lower=(1.-cos(leg))*.232+(1.-cos(shin))*.245;
 float back=.232*sin(leg)+.245*sin(shin);
 // Solve hip and knee from a planted stance and a lifted return step.
 float drop=.036+.012*cos(2.*phase);
 lower+=walk*drop;
 if(bone==4||bone==5){
  leg+=seat*(bone==4?.064:-.046);
  float cycle=fract(phase/6.2831853+(bone==4?0.:.5))*2.;
  float swing=max(cycle-1.,0.);
  float z=cycle<1.?.165-.33*cycle:.33*smoothstep(0.,1.,swing)-.165;
  float down=.426-drop-.064*sin(3.141593*swing)*sin(3.141593*swing);
  float reach=clamp(length(vec2(down,z)),.05,.42599);
  float pitch=-atan(z,down);
  leg=mix(leg,pitch-acos(clamp((.016188+reach*reach)/(.464*reach),-1.,1.)),walk);
  shin=mix(shin,pitch+acos(clamp((reach*reach-.016188)/(.388*reach),-1.,1.)),walk);
  vec2 pivot=vec2(.49,0.);
  vec2 knee=vec2(.258,0.);
  vec2 a=pivot+spin(leg)*(q.yz-pivot);
  vec2 b=pivot+spin(leg)*(knee-pivot)+spin(shin)*(q.yz-knee);
  q.yz=mix(b,a,smoothstep(.232,.30,q.y));
  vec2 foot=pt.yz-vec2(.064,0.);
  q.yz+=walk*(1.-smoothstep(.04,.094,pt.y))*(spin(.24*sin(6.283185*swing))*foot-spin(shin)*foot);
  q.y=max(q.y,lower+.001);
 }else{
  float side=bone==2?-1.:1.;
  if(bone==2||bone==3){
   vec2 shoulder=vec2(.107*side,.774);
   bool slimArms=flex.x< -2.5&&tex.x==36.;
   float tilt=side*(-.193+.025*sin(2.*time)-.18*seat+.105*squat);
   if(slimArms)tilt=side*(.076+.013*sin(time*2.)+.025*seat);
   float f=1.-(slimArms?smoothstep(.585,.66,q.y):smoothstep(.62,.68,q.y));
   if(bone==2){
    vec2 elbow=vec2(-.15,.646);
    q.xy=mix(q.xy,elbow+spin(-1.64*wave)*(q.xy-elbow),f);
    tilt+=wave*(-1.04+.22*sin(time*8.));
    q.z+=wave*.14*f;
   }
   q.xy=mix(q.xy,shoulder+spin(tilt)*(q.xy-shoulder),1.-smoothstep(.76,.81,pt.y));
   float reach=-side*(slimArms?.18:.31)*walk*cos(phase-.18);
   q.yz=mix(q.yz,vec2(.774,0.)+spin(reach)*(q.yz-vec2(.774,0.)),1.-smoothstep(.74,.81,pt.y));
   q.yz=mix(q.yz,vec2(.65,0.)+spin(-.29*walk-.11*(1.-walk)*(1.-seat)*(1.-wave)-1.07*seat-.12*seat*sin(.85*time)-.88*squat-1.05*ground)*(q.yz-vec2(.65,0.)),f);
  }
  float readBook=idlePose.x,drink=idlePose.y;
  vec3 grip=vec3(.138-.088*drink,.636+.178*drink,.197-.094*drink);
  vec3 book=vec3(0.,.661,.201);
  if(bone==8){
   q.yz=spin(.58)*q.yz;
   q+=book;
  }
  if(bone==7){
   q.yz=spin(.22*drink)*q.yz;
   q+=grip;
  }
  if(bone==2||bone==3){
   float carry=bone==3&&drink>.01?1.:0.;
   float hold=max(readBook,carry);
   if(hold>0.){
    vec3 palm=mix(book+vec3(side*.112,-.023,-.031),grip,carry);
    vec3 shoulder=vec3(.107*side,.775,.005);
    vec3 elbow=vec3(.153*side,.615+.058*drink,.048+.062*drink);
    float upper=clamp((.775-pt.y)/.145,0.,1.);
    float fore=clamp((.630-pt.y)/.144,0.,1.);
    vec3 centre=mix(mix(shoulder,elbow,upper),palm,fore);
    float cx=mix(mix(.101,.153,upper),.217,fore);
    if(flex.x< -2.5&&tex.x==36.)cx=mix(.128,.117,fore);
    float radiusX=pt.x-side*cx+(side>0.?.007:0.);
    float flexion=smoothstep(.0,.55,fore);
    float angle=flexion*atan(palm.z-elbow.z,elbow.y-palm.y);
    vec2 section=spin(-angle)*vec2(pt.y-clamp(pt.y,.486,.775),pt.z-.013);
    vec3 arm=centre+vec3(radiusX,section);
    q=mix(q,arm,hold*(1.-smoothstep(.749,.8,pt.y)));
   }
  }
  if(bone==1||bone==6)q.yz=vec2(.838,0.)+spin(.29*readBook-.074*drink)*(q.yz-vec2(.838,0.));
  if(bone==1||bone==6)q.xz=spin(.085*sin(time*.94)+seat*.15*sin(.44*time)+.12*wave-attention)*q.xz;
  q.yz=vec2(.49,0.)+spin(.47*squat+.075*walk+.21*sin(3.14159*seat)+(.12+.045*sin(time))*seat+.115*ground+.016*sin(time*1.85))*(q.yz-vec2(.49,0.));
  float restAmount=(1.-seat)*(1.-squat)*(1.-ground)*(1.-walk);
  q.x+=restAmount*smoothstep(.16,.63,pt.y)*(.017+.005*sin(time*.69));
  if(bone==2||bone==3)q.z+=restAmount*(1.-max(readBook,drink))*(1.-wave)*(.022+.009*sin(time*.79+float(bone)*2.))*(1.-smoothstep(.49,.75,pt.y));
  // Shift weight over the planted foot and let shoulders counter-rotate.
  float torso=smoothstep(.48,.79,bone>=7?.487:pt.y);
  q.x+=.012*walk*sin(phase)*torso;
  q.xz=spin((-.092*walk*cos(phase)+.021*sin(.91*time)*(1.-walk))*torso)*q.xz;
  q.y+=torso*(-.023*sin(seat*3.14159));
  q.y+=.004*sin(time*2.)*smoothstep(.49,.8,q.y);
 }
 q.y-=lower;q.z+=back;
 // Rotate around the hip; the chair and its rider use the same world pivot.
 float hipHeight=.49-.232*(1.-cos(1.45));
 vec2 hip=vec2(hipHeight,-.232*sin(1.45));
 vec2 aligned=hip+spin(idlePose.z)*(q.yz-hip)+seatOffset/actor.z;
 float weight=(bone==4||bone==5)?smoothstep(.025,.245,pt.y):1.;
 q.yz=mix(q.yz,aligned,weight);
 q.xz=spin(-actor.w)*q.xz;
 return q*actor.z+vec3(actor.x,7.,actor.y);
}

uniform highp sampler3D density;
float transmit(vec3 q,vec3 direction){
 vec3 d=normalize(direction)/768.;
 float a=textureLod(density,q+d*9.,0.).r+textureLod(density,q+d*21.,0.).r;
 float b=textureLod(density,q+d*38.,0.).r+textureLod(density,q+d*62.,0.).r;
 return exp(-.64*a-.42*b);
}
out vec3 accessLight;
flat out int layer;
void main(){
 restPoint=vec3(0.);layer=flex.x== -2.?1:(flex.x== -3.?2:0);
 accessLight=vec3(1.);
 furFront=flex.y; p=pt;c=rgb;m=int(tex.x+.1);uv=tex.yz;
 if(m>=30&&m<=36){
  // Each vertex has a torso influence plus a head, arm or leg influence.
  // All triangles share the same positions at a joint, including material boundaries.
  if(flex.y>63.&&headwear<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  restPoint=pt*1000.;
  vec3 bindPoint=pt;
  if(flex.y>=0.&&identity.z>.5&&m==31){
   float jaw=mix(identity.x,identity.y,smoothstep(.88,.919,pt.y));
   bindPoint.x*=1.+(jaw-1.)*smoothstep(.85,.88,pt.y)*(1.-smoothstep(.914,.935,pt.y));
  }
  if(m==36&&flex.y>=0.&&flex.y<31.)bindPoint.y-=hairLength*.081*(1.-smoothstep(.845,.954,pt.y));
  float code=flex.y< -100.?-flex.y-101.:flex.y<0.?-flex.y-1.:mod(flex.y,32.);
  int joint=int(floor(code*.25));
  float weight=code-4.*float(joint);
  if(weight<=.001)p=animate(bindPoint,0);
  else if(weight>=.999)p=animate(bindPoint,joint);
  else p=mix(animate(bindPoint,0),animate(bindPoint,joint),weight);
 }
 if(m==24&&flex.y== -9.){
  if(idlePose.x<.93){gl_Position=vec4(2.,2.,2.,1.);return;}
  p=animate(pt,8);
 }
 if(m==24&&flex.y== -8.){
  if(idlePose.y<=.01){gl_Position=vec4(2.,2.,2.,1.);return;}
  p=animate(pt,7);
 }
 if(flex.x>=0.){
  vec2 force=bend[int(flex.x+.1)];
  p.y-=force.x*flex.y;p.x+=force.y*flex.y;
  if(abs(flex.x-selected)<.1)c+=vec3(.31,.18,.035)*flex.y;
 }
 bool roomActor=m>=30&&m<=36;
 if(roomActor)layer=1;
 float a=(roomActor||flex.x== -2.)?view.y:view.x;
 float x=cos(a)*p.x+sin(a)*p.z,z=-sin(a)*p.x+cos(a)*p.z;
 if(flex.x> -1.5){x+=root.x;z+=root.y;}
 if(roomActor||flex.x!= -3.)x-=lens.y*(1.-camera.w);
 treeSpace=p;
 if(flex.x< -1.5){
  vec2 v=vec2(x,z)-root.xy+vec2(lens.y*(1.-camera.w),0.);
  treeSpace.xz=spin(view.x)*v;
 }
 // Cut away only the foreground shell in the external inspection view.
 nearWall=(flex.x== -2.&&camera.w<.5&&m!=12&&m!=40&&m!=22&&m!=23&&!(m>=30&&m<=38))?z:-2000.;
 float y=p.y-lens.z;
 float d=1080.-(cos(view.z)*z+sin(view.z)*y);
 float h=cos(view.z)*y-sin(view.z)*z;
 gl_Position=vec4((x*lens.x+lens.w*d)/270.,(h*lens.x+50.*d)/480.,d*1.001-9.,d);
 if(camera.w>.5){
  float u=x-dot(vec2(cos(view.y),sin(view.y)),camera.xz);
  float v=z-dot(vec2(-sin(view.y),cos(view.y)),camera.xz);
  float b=p.y-camera.y;
  float depth=upright?-v:-cos(view.z)*v-sin(view.z)*b;
  gl_Position=vec4(2.*vec2(u,upright?b-tan(view.z)*v:cos(view.z)*b-sin(view.z)*v)*viewport.z/viewport.xy,depth*1.001-9.,depth);
 }
 if(m>=50&&m<=53){
  float focal=camera.w>.5?viewport.z:lens.x*viewport.x/540.;
  // Project the luminous front surface, clear of its own socket.
  gl_Position.z-=9.*min(2.5,flex.y)/max(6.,gl_Position.w);
  float floorRadius=(m==53?12.:1.29*flex.y/1.79)*clamp(viewport.y/1200.,.82,1.85)*max(0.,gl_Position.w)/max(1.,focal);
  vec2 delta=uv*max(flex.y,floorRadius)*(m==51?vec2(1.416):m==52?vec2(.75,1.755):vec2(1.));
  if(camera.w>.5)gl_Position.xy+=2.*delta*viewport.z/viewport.xy;
  else gl_Position.xy+=delta*lens.x/vec2(270.,480.);
 }
 if(shutter.z>0.&&gl_Position.w>0.){
  float defocus=clamp(1.-shutter.z/gl_Position.w,-2.,1.);
  vec2 jitter=shutter.xy+vec2(-shutter.y,shutter.x)*defocus*shutter.w;
  gl_Position.xy+=2.*gl_Position.w*jitter/viewport.xy;
 }
 if(m==1){
  vec2 base=spin(view.y)*root.xy;
  vec2 off=spin(view.y-view.x)*p.xz;
  mat2 inverseTree=spin(view.x-view.y);
  vec2 skyDir=inverseTree*((root.w==4.?vec2(-356.,-755.):vec2(-640.,-880.))-base-off);
  vec2 fireDir=inverseTree*((root.w==7.?vec2(568.,-563.):root.w==4.?vec2(442.,0.):vec2(680.,-610.))-base-off);
  vec3 volume=(pt+vec3(384.,0.,384.))/768.;
  accessLight=vec3(transmit(volume,vec3(skyDir.x,(root.w==4.?372.:680.)-p.y,skyDir.y)),
    transmit(volume,vec3(fireDir.x,(root.w==4.?147.:173.)-p.y,fireDir.y)),transmit(volume,vec3(0.,1.,0.)));
  c*=.86+.39*uv.y;
 }
}
