#version 300 es
uniform highp float photoBuild;
in highp float furFront;
in highp vec3 restPoint;
uniform highp vec4 facialMap;
uniform highp float headwear;
precision highp float;
precision highp sampler2D;
in vec3 p,c,treeSpace;
in float nearWall;
flat in int layer;
uniform float roomView;
precision highp int;uniform highp sampler3D density;uniform highp sampler2D lightAtlas;uniform bool hasGrid;uniform float sofaX;uniform vec3 decor;
in vec2 uv;
flat in int m;
out vec4 frag;
uniform vec4 view,lens,root,actor,pose;
uniform vec4 camera,viewport;uniform sampler2D hotel,garden;
uniform sampler2D host,lady,pets,seatTex;
uniform float appearance,knit;
uniform bool hasPortrait,generatedAtlas;
uniform sampler2D portrait;
uniform vec2 readingAt;
uniform vec3 shadeAt;
uniform vec4 contact[24];uniform int shadowCount;
uniform sampler2D detailMap;uniform sampler2D surfaceMap,vista,glass,custom,cabin,stock;
float hash(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec4 fetchLamp(int i){return texelFetch(lightAtlas,ivec2(i%512,i/512),0);}
float blocker(vec3 rel,vec3 ray,float length2,float radius){
 float t=clamp(dot(rel,ray)/length2,0.,1.);
 vec3 gap=rel-t*ray;
 return mix(1.,smoothstep(radius*.48,radius+1.1,length(gap)),smoothstep(.015,.13,t)*(1.-smoothstep(.88,.995,t)));
}
uniform vec3 shell;
uniform vec4 bounceLamps[24];
vec3 objectBounce(vec3 base,vec3 n,vec3 V){
 vec3 amount=vec3(0.);
 for(int j=0;j<24;j+=2){
  vec4 group=bounceLamps[j];
  if(group.w<=0.)continue;
  vec3 d=group.xyz-treeSpace;
  float d2=max(.01,dot(d,d));
  if(d2>=90000.)continue;
  vec3 L=d*inversesqrt(d2);
  float pool=pow(max(0.,1.-d2/90000.),2.)/(1.+d2*.000055);
  vec3 hue=bounceLamps[j+1].rgb;
  float gloss=pow(max(0.,dot(n,normalize(L+V))),m==2?22.:11.);
  float facing=.18+.82*max(0.,dot(n,L));
  amount+=pool*hue*hue*((base*.80+vec3(.072,.052,.026))*facing+gloss*(m==2||m==29?.32:.075));
 }
 return base+(1.-min(base,vec3(1.)))*amount/(1.+2.1*amount);
}
vec3 localLighting(vec3 albedo,vec3 n,vec3 sight){
 if(m==2||m==7||m==9||m==28||m==29||(m==4&&p.y<shell.z-23.))
  albedo=objectBounce(albedo,n,sight);
 ivec3 cell=ivec3(floor((treeSpace+vec3(384.,64.,384.))/32.));
 if(any(lessThan(cell,ivec3(0)))||any(greaterThan(cell,ivec3(23))))return albedo;
 int link=int(fetchLamp(cell.x+cell.y*24+cell.z*576).x);
 vec3 direct=vec3(0.);
 bool foliage=m==1;
 bool metal=m==2||m==4||m==29;
 for(int i=0;i<32;i++){
  if(link==0)break;
  vec2 entry=fetchLamp(link).xy;link=int(entry.y);
  int id=int(entry.x);
  vec4 lamp=fetchLamp(id);
  vec3 ray=lamp.xyz-treeSpace;
  bool photo=m==3||m==18;
  bool hanging=photo||m==28||m==29||m==2||m==7||m==9||m==4;
  float reach=hanging?lamp.w:fetchLamp(id+4).w;
  float d2=max(.001,dot(ray,ray)),rel=d2/(reach*reach);
  if(rel>=1.)continue;
  vec3 L=ray*inversesqrt(d2);
  float NdotL=dot(n,L);
  float diffuse=foliage?.19+.81*abs(NdotL):max(0.,NdotL);
  float att=470.*(1.-rel)*(1.-rel)/(d2+59.);
  vec4 ball=fetchLamp(id+2),stem=fetchLamp(id+3);
  float vis=1.;
  if(ball.w>0.)vis*=blocker(ball.xyz-treeSpace,ray,d2,ball.w);
  if(stem.w>0.){
   vec3 ab=fetchLamp(id+4).xyz,r=stem.xyz-treeSpace;
   float t=clamp(-dot(r,ab)/max(.001,dot(ab,ab)),0.,1.);
   float s=clamp(dot(r+t*ab,ray)/d2,0.,1.);
   t=clamp(dot(ray*s-r,ab)/max(.001,dot(ab,ab)),0.,1.);
   vis*=blocker(r+t*ab,ray,d2,stem.w);
  }
  vec3 energy=fetchLamp(id+1).rgb;
  float spec=pow(max(0.,dot(normalize(L+sight),n)),metal?58.:16.);
  // Small diffuse pools on needles, independent of their ambient shading.
  if(foliage){
   float fall=max(0.,1.-d2/1120.);
   vec3 pigment=mix(c,vec3(dot(c,vec3(.24,.64,.12))),.18);
   vec3 scatter=pigment*.66+vec3(.135,.086,.037);
   direct+=energy*vis*fall*fall*1340./(d2+135.)*scatter*diffuse;
   continue;
  }
  if(hanging){
   float wrap=.13+.87*diffuse;
   float rim=pow(1.-abs(dot(n,sight)),2.)*max(0.,-NdotL);
   float beam=1.-rel;
   float pool=vis*1350.*beam*beam/(d2+560.);
   direct+=energy*pool*((albedo*1.06+.052)*wrap+.41*rim+(photo?0.:(metal?2.35:.64)*spec));
   continue;
  }

  direct+=energy*vis*att*((albedo*1.6+vec3(.095,.068,.036))*diffuse+spec*(metal?1.75:.135));
 }
 if(m==3||m==18)direct/=1.+2.8*direct;
 if(foliage){
  // Preserve the green channel and the shadows between adjacent twigs.
  vec3 limit=vec3(.46,.33,.091)+albedo*.42;
  direct=direct*limit/(direct+limit);
 }
 return albedo+(1.-min(albedo,vec3(1.)))*(1.-exp(-direct));
}
in vec3 accessLight;
uniform vec3 treeFlux;
mat2 rotateXZ(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float source(vec3 n,vec3 ray,float falloff){
 return (.26+.74*max(0.,dot(n,normalize(ray))))/(.84+dot(ray,ray)*falloff);
}
vec3 roomLight(vec3 pos,vec3 n,vec2 base){
 vec3 fire=(root.w==7.?vec3(568.,168.,-563.):root.w==4.?vec3(480.*shell.x,147.,0.):vec3(680.,173.,-610.))-pos;
 vec3 sky=(root.w==4.?vec3(-356.*shell.x,372.,-755.*shell.y):vec3(-640.,680.,-880.))-pos;
 vec3 lamp=(root.w==7.?vec3(-581.,421.,-403.):vec3(-532.+sofaX,368.,decor.x-204.))-pos;
 vec3 bounce=vec3(base.x,250.,base.y)-pos;
 float festive=smoothstep(.18,.96,root.z);
 float indoors=.27+1.01*festive;
 vec3 irradiance=vec3(.184,.184,.189)+vec3(.125,.142,.173)*accessLight.z;
 irradiance+=vec3(.29,.193,.094)*festive*accessLight.z;
 vec3 star=vec3(base.x,shell.z,base.y)-pos;
 irradiance+=vec3(1.38,.787,.264)*smoothstep(0.,.41,root.z)*source(n,star,.000051);
 if(root.w!=1.&&root.w!=3.&&root.w!=5.&&root.w!=6.)irradiance+=vec3(1.19,.61,.245)*source(n,fire,.0000031)*accessLight.y*(.99+.031*sin(view.w*10.));
 irradiance+=(root.w==3.?vec3(1.,.83,.68):vec3(.50,.67,.98))*source(n,sky,.00000105)*accessLight.x;
 irradiance+=indoors*vec3(.98,.67,.37)*source(n,lamp,.0000044)*(.16+.84*accessLight.z);
 // Three linen pendants by the window, in the original suite only.
 if(root.w==5.){
  irradiance+=indoors*vec3(1.,.68,.33)*source(n,vec3(-650.,482.,-658.)-pos,.000005)*accessLight.z;
 }else if(root.w==6.){
  vec3 reading=vec3((pos.x< -220.?-590.:158.)*shell.x,276.,-934.*shell.y);
  irradiance+=indoors*vec3(1.12,.68,.32)*source(n,reading-pos,.000008)*accessLight.z;
 }else if(root.w==1.){
  irradiance+=indoors*vec3(1.2,.81,.43)*source(n,vec3(694.*shell.x,466.,-678.*shell.y)-pos,.000004)*accessLight.z;
 }else if(root.w==3.){
  irradiance+=indoors*vec3(.92,.68,.39)*source(n,vec3(-876.,438.,451.)-pos,.000005)*accessLight.z;
 }else if(root.w<3.){
  for(int j=0;j<3;j++){
   float i=float(j);
   vec3 bulb=vec3(-882.+120.*i,392.+92.*mod(i,2.)+27.*i,-666.+34.*i);
   irradiance+=indoors*vec3(.72,.44,.19)*source(n,bulb-pos,.000018)*accessLight.z;
  }
 }
 // Restrict extra warm pools to the actual fixtures.
 if(root.w!=3.&&root.w!=5.&&root.w!=1.&&root.w!=6.){
  vec3 mantel=(root.w==7.?vec3(560.,380.,-509.):root.w==4.?vec3(478.*shell.x,392.,0.):vec3(680.,428.,-626.))-pos;
  if(root.w==4.){
   mantel.z-=clamp(mantel.z,-210.,210.);
   irradiance+=indoors*vec3(1.24,.82,.39)*source(n,vec3(-469.*shell.x,296.,-664.*shell.y)-pos,.000022);
  }else mantel.x-=clamp(mantel.x,-210.,210.);
  irradiance+=indoors*vec3(.52,.29,.12)*source(n,mantel,.000024)*accessLight.y;
 }
 if(root.w!=4.){
  vec3 wallLamp=vec3((pos.x<0.?-466.:466.)*shell.x,395.,(root.w==7.?1043.:1176.)*shell.y)-pos;
  irradiance+=indoors*vec3(.86,.56,.28)*source(n,wallLamp,.000009)*accessLight.z;
 }else{
  irradiance+=vec3(.23,.34,.48)*source(n,vec3(-870.,355.,162.)-pos,.000002)*accessLight.z;
 }
 if(m==1){
  // A common diffuse response for the needles, with indirect light
  // attenuated by the actual canopy. Only exposed tips catch the room key.
  float openSky=accessLight.z;
  float tip=clamp(uv.y,0.,1.);
  float edge=max(0.,dot(n,normalize(sky)))*accessLight.x;
  vec3 diffuse=vec3(.42,.42,.43)+openSky*vec3(.52,.49,.41);
  vec3 reflected=irradiance/(1.+.57*irradiance);
  irradiance=diffuse+reflected*(.43+.20*tip)
             +vec3(.19,.27,.38)*edge*tip;
  irradiance*=.94+.06*festive;
  // Shade the interior of the canopy BEFORE adding the individual bulbs.
  // Use the existing needle-density volume so exposed edges keep sky light.
  float exposed=clamp(.68*openSky+.32*accessLight.x,0.,1.);
  float shelter=.32+.32*exposed*exposed+.10*edge*tip;
  irradiance*=shelter;
 }else if(layer==0&&p.y<shell.z-23.&&(m==0||m==2||m==4||m==7||m==9)){
  irradiance*=.52;
 }
 else irradiance+=vec3(.33,.29,.21)*treeFlux*source(n,bounce,.000019);
 return irradiance;
}
// Keep actual high-frequency landscape detail at the glass. Filter in
// source texels and limit overshoot at bright building and mountain edges.
vec3 viewDetail(sampler2D tex,vec2 q){
 vec2 dim=vec2(textureSize(tex,0)),pix=q*dim;
 vec2 dx=dFdx(pix),dy=dFdy(pix);
 if(max(dot(dx,dx),dot(dy,dy))>1.56)return texture(tex,q,-.38).rgb;
 // Nine bilinear reads evaluate a separable Catmull-Rom kernel at native
 // resolution. Keep edges crisp on close approach without tracing halos.
 vec2 center=floor(pix-.5)+.5,f=pix-center;
 vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f);
 vec2 c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),bc=b+c;
 vec2 lo=(center-1.)/dim,mid=(center+c/bc)/dim,hi=(center+2.)/dim;
 vec3 value=vec3(0.);
 for(int j=0;j<3;j++){
  float y=j==0?lo.y:j==1?mid.y:hi.y;
  float w=j==0?a.y:j==1?bc.y:d.y;
  value+=w*(a.x*textureLod(tex,vec2(lo.x,y),0.).rgb+
            bc.x*textureLod(tex,vec2(mid.x,y),0.).rgb+
            d.x*textureLod(tex,vec2(hi.x,y),0.).rgb);
 }
 vec3 avg=textureLod(tex,q,1.).rgb;
 vec3 detail=clamp((value-avg)*.48,vec3(-.054),vec3(.065));
 return clamp(value+detail,0.,1.);
}
// Ocean surface in perspective. Solve the sight-line intersection with three
// travelling wave trains. Only the water between the rocks and horizon moves.
vec3 coastWater(vec2 q,vec3 still){
 float shoreline=.53+.048*smoothstep(.43,.62,q.x)+.057*smoothstep(.65,.80,q.x);
 float mask=smoothstep(shoreline,shoreline+.047,q.y)*(1.-smoothstep(.76,.91,q.x))
          *(1.-smoothstep(1.24,1.31,q.x*.65+q.y))*smoothstep(.002,.04,q.x);
 if(mask<.001)return still;
 float h=q.y-.516,depth=1./h;
 vec2 slopes=vec2(0.);
 float swell=0.;
 for(int j=0;j<4;j++){
  vec2 xz=vec2((q.x-.32)*2.,1.)*depth;
  vec3 a=vec3(dot(xz,vec2(.86,4.1)),dot(xz,vec2(-2.3,6.3)),dot(xz,vec2(5.9,13.4)))+view.w*vec3(1.5,1.94,2.85);
  vec3 speed=cos(a)*vec3(.044,.021,.008);
  slopes=vec2(dot(speed,vec3(.86,-2.3,5.9)),dot(speed,vec3(4.1,6.3,13.4)));
  swell=dot(sin(a),vec3(.044,.021,.008));
  depth=(1.-swell)/h;
 }
 vec3 n=normalize(vec3(-slopes.x,1.,-slopes.y));
 float rip=noise(vec2(q.x*125.,depth*47.+view.w*1.6));
 float crest=smoothstep(.036,.071,swell+.017*(rip-.5));
 vec3 reflected=viewDetail(vista,q+vec2(n.x*.012,h*swell*.38));
 float sun=pow(max(0.,dot(n,normalize(vec3((q.x-.2)*1.8,1.,.21)))),85.);
 vec3 water=reflected*(.91+.52*n.z)+vec3(1.,.56,.27)*sun*(.09+.31*rip);
 return mix(still,water+vec3(.94,.83,.84)*crest*(.09+.46*rip),mask);
}
// Perspective boulevard in the night panorama. Cars advance in road
// distance; the view ray controls both the street plate and the new lanes.
vec3 avenue(vec2 q,vec3 plate,float t){
 vec2 p=q*vec2(2172.,724.);
 float depth=(p.y-306.)/418.;
 if(depth<.11||p.x<1480.||p.x>1760.)return plate;
 float centre=1771.-.419*(p.y-306.);
 float lateral=(p.x-centre)/depth;
 if(abs(lateral)>89.)return plate;
 float laneMask=smoothstep(.11,.38,depth)*(1.-smoothstep(66.,86.,abs(lateral)));
 float lane=floor(lateral/36.);
 float x=mod(lateral,36.)-18.;
 float dir=lane<0.?1.:-1.;
 float road=5.8/depth;
 float phase=road+t*dir*(.33+.16*hash(vec2(lane,12.)))+lane*2.43;
 float id=floor(phase);
 float seed=hash(vec2(id,lane));
 float y=(fract(phase)-.5)*65.+(seed-.5)*18.;
 x+=2.8*(seed-.5);
 float a=clamp(.48/depth,.6,3.2);
 float grain=noise(vec2(p.x*.82,p.y*.33));
 vec3 asphalt=vec3(.195,.164,.175)+vec3(.085,.056,.036)*grain;
 asphalt+=vec3(.29,.21,.14)*(1.-smoothstep(.2,1.5+a,abs(lateral)));
 asphalt+=vec3(.31,.25,.16)*(1.-smoothstep(.4,1.6+a,18.-abs(x)))*smoothstep(.5,.59,fract(road*2.));
 vec3 light=dir>0.?vec3(1.,.82,.56):vec3(1.,.12,.048);
 float row=y;
 float spread=abs(abs(x)-7.);
 float gloss=exp(-.057*spread*spread-.084*abs(row+17.))*(.23+.64*grain);
 float moving=smoothstep(.19,.27,seed);
 asphalt+=light*gloss*moving;
 vec2 box=abs(vec2(x,y))-vec2(9.4,12.+seed*2.);
 float body=1.-smoothstep(1.,2.+a,length(max(box,0.)));
 vec3 paint=mix(vec3(.085,.076,.092),vec3(.46,.427,.395),seed*seed);
 if(seed>.71&&seed<.79)paint=vec3(.68,.34,.075);
 paint*=.63+.41*smoothstep(-9.,2.,x);
 paint+=vec3(.12,.088,.061)*smoothstep(3.,8.,row);
 paint*=1.-.41*smoothstep(7.,11.,abs(x));
 paint*=1.-.47*smoothstep(8.,12.,-row);
 paint+=vec3(.22,.16,.11)*exp(-abs(row-2.)*1.1);
 paint=mix(paint,vec3(.058,.069,.105),.83*(1.-smoothstep(2.,3.+a,abs(row+4.5))));
 paint+=vec3(.17,.125,.08)*exp(-abs(x+8.)*.85);
 asphalt=mix(asphalt,paint,body*moving);
 vec2 head=vec2(spread,row+11.8);
 float rad=dot(head,head);
 asphalt+=light*moving*(1.14*exp(-rad/(4.8+a))+.52*exp(-rad*.021));
 vec3 wet=asphalt+plate*.165+vec3(.13,.084,.04)*(1.-depth);
 return mix(plate,wet,laneMask);
}

vec3 litWindows(vec2 uv,vec3 base){
 float lit=smoothstep(.48,.84,base.r)*smoothstep(.035,.21,base.r-base.b);
 float phase=hash(floor(uv*vec2(113.,49.)))*6.283;
 return base+vec3(1.,.71,.26)*lit*(.043+.097*sin(view.w*1.31+phase));
}

void main(){
 vec3 dx=dFdx(treeSpace),dy=dFdy(treeSpace);
 vec3 normalTree=cross(dx,dy);
 normalTree*=inversesqrt(max(1.e-14,dot(normalTree,normalTree)));

 if(nearWall>550.&&p.y>6.1)discard;
 vec3 color=c;
 float time=view.w;
 if(m>=30&&m<=36&&furFront<0.){
  // Room 25 portrait pass. Imported characters always keep their own UVs.
  bool turnaround=furFront< -100.;
  bool male=mod(appearance,2.)>.5;
  color=restPoint.y>830.?viewDetail(portrait,uv):texture(portrait,uv,-.32).rgb;
  if(turnaround){
   // All saved people share one continuous head/neck silhouette. Only the
   // material source changes for an old three-view or garment atlas.
   bool single=generatedAtlas&&facialMap.w>1.5;
   bool fullSheet=generatedAtlas&&!single;
   if(fullSheet&&m==36&&abs(headwear-1.)>.1)discard;
   bool leg=m==34||m==35;
   if(hasPortrait&&!fullSheet)color=male?texture(host,uv).rgb:texture(lady,uv).rgb;
   if(fullSheet&&m==31&&c.z>0.){
    vec2 centre=vec2(male?304.:284.,90.);
    vec2 q=(uv*vec2(1536.,1024.)-centre)*vec2(facialMap.z,.976)+vec2(facialMap.x,84.);
    color=viewDetail(portrait,q/vec2(1536.,1024.));
   }
   if(m==31&&uv.y>.054&&uv.y<.144){
    vec2 sideUV=vec2(c.y,uv.y);
    vec3 side=hasPortrait&&!fullSheet?(male?texture(host,sideUV).rgb:texture(lady,sideUV).rgb):texture(portrait,sideUV).rgb;
    if(side.g<side.r*1.1)color=mix(color,side,.65*(1.-smoothstep(.0,.57,abs(c.z))));
   }
   float spill=color.g-max(color.r,color.b);
   if(spill>.015)color.g=min(color.r*.87,color.b*1.23);
   if(spill>.15)color=m==31?vec3(.16,.088,.056):m==36?vec3(.74,.12,.08):m>=34?vec3(.1,.08,.08):male?vec3(.77,.45,.25):vec3(.79,.69,.57);
   bool sleeve=(m==32||m==33)&&uv.y<(male?.444:.459);
   bool chest=m==30&&uv.y>.179-.014*abs(c.x)&&uv.y<(male?.391:.461);
   if(hasPortrait&&!fullSheet&&m==31&&c.z>0.){
    vec2 d=vec2(restPoint.x-(male?1.:4.),(male?918.:915.)-restPoint.y);
    vec2 q=single?(facialMap.xy+d*vec2(1.94,1.83)*clamp(facialMap.z,.85,1.14))/vec2(640.,768.):(.5+vec2(d.x,d.y-13.)*vec2(.00869,.00935))*vec2(photoBuild>0.?.625:1.,1.);
    vec3 saved=texture(portrait,q,-.25).rgb;
    float fade=smoothstep(.10,.62,c.z)*(1.-smoothstep(.85,1.07,length((d-vec2(0.,11.))/vec2(43.,48.))));
    fade*=1.-smoothstep(.025,.13,saved.g-max(saved.r,saved.b));
    color=mix(color,saved,fade);
   }
   if((single||photoBuild>0.)&&(sleeve||chest||(leg&&uv.y<.925))){
    float t=clamp((uv.y-(leg?.486:.176))/(leg?.446:.31),0.,1.);
    float x=m==30?.5+c.x*.46:m==32?.105:m==33?.895:(m==34?.245:.755)+c.x*.205;
    vec2 q=single?(leg?vec2(.19+c.x*.1,.42+.49*t):vec2(.43+x*.53,.055+.60*t)):vec2(.625+.375*x,leg?.486+t*.50:.012+.449*t);
    color=texture(portrait,q).rgb*(.84+.16*abs(c.z));
   }
   if(fullSheet&&m==30&&uv.y<.185){
    vec3 neck=texture(portrait,vec2(facialMap.x/1536.,.154)).rgb;
    color=mix(color,neck*(.79+.17*abs(c.z)),smoothstep(.814,.825,restPoint.y*.001));
   }
   if(fullSheet&&(m==32||m==33)&&!sleeve){
    vec3 hand=male?texture(host,uv).rgb:texture(lady,uv).rgb;
    if(hand.g>max(hand.r,hand.b)+.06)hand=vec3(.80,.54,.37);
    color=mix(hand,clamp(color,vec3(.35,.18,.08),vec3(.98,.84,.75)),.15);
   }
   if(knit>.5&&(chest||sleeve)){
    vec3 dye=knit<1.5?vec3(.73,.075,.091):knit<2.5?vec3(.049,.29,.224):knit<3.5?vec3(.138,.237,.388):vec3(.91,.79,.65);
    vec2 tile=vec2(uv.x*49.,(uv.y-.245)*30.);
    vec2 d=abs(fract(tile)-.5);
    if(knit<2.5&&(abs(tile.y-.5)<.47&&abs(d.x+d.y-.31)<.065||abs(abs(tile.y-.5)-.63)<.06))dye=vec3(.96,.83,.62);
    color=dye*(.81+.19*abs(c.z)+.048*sin(uv.y*1250.+sin(uv.x*1490.))+.047*noise(uv*640.)-.08*exp(-abs(uv.y-.385)*96.));
   }
  }
  vec3 V=normalize((camera.w>.5?camera.xyz:vec3(0.,lens.z,1080.))-p);
  vec3 N=normalize(cross(dFdx(p),dFdy(p))+V*1e-7);
  if(dot(N,V)<0.)N=-N;
  vec2 centre=rotateXZ(view.y)*root.xy;
  vec3 room=roomLight(p,N,centre);
  vec3 keyDir=normalize(vec3(-.72,.76,.35)+.65*V);
  float key=max(0.,dot(N,keyDir));
  float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  vec3 light=vec3(.91,.855,.825)+.16*key+.22*(clamp(room,vec3(.24),vec3(1.42))-.75);
  color=color*light+vec3(.103,.13,.166)*rim+vec3(.021,.009,.005);
  if(hasGrid)color=localLighting(color,normalTree,vec3(rotateXZ(view.y-view.x)*V.xz,V.y).xzy);
  frag=vec4(color,1.);return;
 }else if(m==6){
   vec2 thread=vec2(p.x+.64*p.z,p.y+.42*p.z);
   float weave=sin(thread.x*2.2)*sin(thread.y*2.9);
   color=c*(.95+.065*weave+.12*noise(thread*.79));
   if(root.w==4.)color*=1.-.09*step(.89,fract(thread.x/12.));
 }else if(m==22||m==23){
   vec4 pic=m==22?texture(pets,uv):texture(seatTex,uv);
   if(pic.a<.48)discard;
   color=pic.rgb;
 }else if(m==21){
   float row=p.y*.279;
   float turn=atan(p.z,p.x)*12.0957757;
   float weave=cos(3.14159*(turn+floor(row)));
   float strand=sin(fract(row)*3.14159);
   float rim=step(58.,p.y)+1.-step(15.,p.y);
   float light=.62+.19*sin(turn/12.0957757+.35)+.19*smoothstep(3.,16.,p.y);
   float fiber=.61+.34*strand+.18*weave+.16*noise(vec2(turn*2.,row*19.));
   color*=(.32+.68*smoothstep(4.,24.,p.y))*mix(fiber,.84+.12*cos(12.566*turn+row),rim)*light*(1.-.52*smoothstep(26.,67.,p.y));
 }else if(m==25){
   vec2 q=p.xy*.23;
   float plaid=step(.78,fract(q.x*.29))+.64*step(.83,fract(q.y*.29));
   color=color*(1.-.29*plaid)+vec3(.64,.45,.26)*.47*step(.91,fract(q.y*.51));
   color*=.82+.18*noise(p.xy*2.);
 }else if(m==26){
   float a=atan(p.x+532.-sofaX,p.z+204.-decor.x);
   color=vec3(1.,.73,.38)*(.76+.048*cos(a*48.)+.15*sin((p.y-334.)*.045));
 }else if(m==28||m==29||m==37||m==38){
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   vec3 cam=camera.w>.5?camera.xyz:vec3(lens.y*cos(view.y)-1080.*sin(view.y)*cos(view.z),lens.z+1080.*sin(view.z),lens.y*sin(view.y)+1080.*cos(view.y)*cos(view.z));
   vec3 v=normalize(cam-p);
   vec3 torch=normalize(vec3(666.,376.,-653.)-p),sky=normalize(vec3(-815.,592.,-918.)-p);
   vec3 key=normalize(vec3(-.56,.82,.32));
   float diffuse=1.;
   float spec=pow(max(0.,dot(n,normalize(key+v))),19.);
   float rim=pow(clamp(1.-dot(n,v),0.,1.),3.);
   if(m==28){
    vec2 a=uv*vec2(5.,4.);a.x+=.5*mod(floor(a.y),2.);
    vec2 d=abs(fract(a)-.5);
    float foil=1.-smoothstep(.014,.054,abs(d.x+d.y-.215));
    color=mix(c,vec3(.87,.60,.25),foil*.74)*diffuse+.046*noise(p.xy*2.)+.09*spec;
   }else if(m==29){
    vec3 refl=reflect(-v,n);
    float silk=.63+.28*cos(refl.x*11.+refl.z*7.)+.12*sin(uv.x*46.);
    color=c*(silk+.28*diffuse)+vec3(1.,.84,.58)*(.52*spec+.32*rim);
   }else if(m==37){
    vec2 a=abs(n.y)>.5?p.xz:vec2(p.x+p.z,p.y);
    vec3 grain=texture(surfaceMap,.003+.494*fract(a/vec2(352.,282.))).rgb;
    color=grain*vec3(.84,.68,.57)*diffuse+vec3(.29,.18,.087)*(spec+.35*rim);
    if(p.y>99.8&&p.y<100.2&&n.y>.9){
     for(int i=0;i<24;i++){
      if(i>=shadowCount)break;
      if(contact[i].z>=58.&&contact[i].z<147.){
       vec2 d=(p.xz-contact[i].xy)/contact[i].zw;
       color*=1.-exp(-dot(d,d)*1.5)*.65*58./contact[i].z;
      }
     }
    }
   }else{
    float leather=noise((p.xy+p.z*.52)*1.28);
    color=c*diffuse*(.82+.29*leather)+vec3(.29,.17,.083)*(spec+.28*rim);
   }
 }else if(m==27){
   color=vec3(.226,.254,.143)+vec3(.04,.029,.015)*sin(p.y*.3+p.x*.22);
 }else if(m==24){
   color*=.72+.23*noise(p.xy*.95)+.08*sin(uv.x*130.);
 }else if(m==49){
  vec3 fur=texture(portrait,uv).rgb;
  color=mix(c,fur,smoothstep(.32,.73,furFront))*(.91+.12*noise(p.xy*2.));
 }else if(m==39||m==19||m==8){
  vec2 strand=vec2(p.x+p.z*.63,p.y);
  float grain=noise(strand*vec2(4.5,.57)+noise(strand*.26)*2.);
  color=c*(.74+.35*grain+.15*noise(strand*.17));
  if(m!=39&&uv.y>0.){
   vec4 pic=texture(pets,uv,-.32);
   vec2 d=(uv-vec2(m==19?.3206:.671,m==19?.216:.142))*vec2(705.,352.);
   float mask=(1.-smoothstep(36.,52.,length(d)))*smoothstep(.45,.93,pic.a);
   vec3 coat=m==19?vec3(.71,.43,.22):vec3(.86,.59,.34);
   color=mix(color,pic.rgb*clamp(c/(.88*coat),vec3(.37),vec3(1.43)),mask);
  }
 }else if(m==40){
   vec2 q=p.xz/vec2(517.,434.);
   vec2 drift=vec2(.027*noise(p.xz*.091),.016*noise(p.xz*.046));
   vec3 planks=texture(surfaceMap,.002+.496*fract(q)).rgb;
   float glow=(root.w==3.||root.w==5.||root.w==6.||root.w==1.)?0.:exp(-length((p.xz-(root.w==4.?vec2(491.*shell.x,0.):root.w==7.?vec2(567.,-559.):vec2(683.,-638.)))*vec2(.0045,.003)));
   float pool=exp(-length((p.xz-vec2(-536.,-208.))*.0027));
   float sheen=pow(max(0.,1.-abs(sin(p.x*.0116))*.35),4.)*smoothstep(200.,966.,-p.z);
   color=planks*c*.79+float(p.y<7.)*(
   vec3(.087,.15,.23)*sheen+vec3(.48,.19,.036)*glow*(.86+.09*sin(time*8.)));
   if(p.y<7.){
    vec3 cam=camera.w>.5?camera.xyz:vec3(lens.y*cos(view.y)-1080.*sin(view.y)*cos(view.z),lens.z+1080.*sin(view.z),lens.y*sin(view.y)+1080.*cos(view.y)*cos(view.z));
    vec3 v=normalize(p-cam);
    float plane=(-1010.-p.z)/min(-.001,v.z);
    vec2 at=p.xy+vec2(v.x,-v.y)*plane;
    float mask=smoothstep(-1060.,-900.,at.x)*(1.-smoothstep(186.,320.,at.x))*smoothstep(0.,125.,at.y)*(1.-smoothstep(570.,790.,at.y));
    vec3 mirror=textureLod(vista,clamp(vec2(.52+.337*atan(v.x,-v.z),.535+v.y*.92)+drift,0.001,.999),3.).rgb;
    color+=mask*mirror*(.13+.12*noise(p.xz*.056))*smoothstep(-.05,.23,-v.z);
   }
 }else if(m==41){
   if(root.w<3.){
   vec3 cam=camera.w>.5?camera.xyz:vec3(lens.y*cos(view.y)-1080.*sin(view.y)*cos(view.z),lens.z+1080.*sin(view.z),1080.*cos(view.y)*cos(view.z));
   vec3 ray=normalize(p-cam);
   float bearing=atan(ray.x,-ray.z);
   if(bearing>1.7)bearing-=6.2831853;
   vec2 px=vec2(textureSize(vista,0));
   float angular=root.w==1.?.79:.70;
   vec2 q=vec2(.52+bearing*angular*px.y/px.x,.5);
   // Keep the horizon stable. Mirroring vertically inverts rooftops near
   // the bottom of a tall phone, so only wrap horizontal bearings.
   q.x=clamp(1.-abs(mod(q.x,2.)-1.),.002,.998);
   q.y=.50-angular*asin(clamp(ray.y,-1.,1.));
   float edgeDistance=abs(q.y-.5),start=.455,fade=.497-start;
   q.y=.5+sign(q.y-.5)*min(edgeDistance,start+fade);
   color=viewDetail(vista,q)*(root.w>1.5?vec3(.74,.79,.93):vec3(.96,.98,1.));

   color=litWindows(q,color);
   if(root.w==1.)color=avenue(q,color,time);
   color=mix(color,ray.y>0.?vec3(.036,.078,.156):vec3(.14,.18,.25),smoothstep(.462,.497,edgeDistance));
   for(int j=0;j<3;j++){
    float a=float(j);
    vec2 b=vec2(bearing,ray.y)*vec2(40.,48.)/(1.+a*.54)+vec2(sin(time*.48+a)*.57,time*(.92+a*.24));
    vec2 cell=floor(b);float val=hash(cell);
    float d=length(fract(b)-vec2(.2+.6*val,.2+.6*hash(cell+1.)));
    color+=vec3(.86,.91,1.)*(.76)*step(.89,val)*(1.-smoothstep(.01,.095,d))*(.36+.13*a);
   }
   }else{
   vec3 cam=camera.w>.5?camera.xyz:vec3(lens.y*cos(view.y)-1080.*sin(view.y)*cos(view.z),lens.z+1080.*sin(view.z),lens.y*sin(view.y)+1080.*cos(view.y)*cos(view.z));
   vec3 ray=normalize(p-cam);
   // Project the view ray onto one distant landscape shared by adjacent panes.
   float R=root.w==7.?2710.:root.w==4.?3920.:(root.w==1.?6400.:9800.);
   vec2 dir=ray.xz/max(length(ray.xz),.0001);
   float along=dot(dir,cam.xz);
   float travel=sqrt(R*R-dot(cam.xz,cam.xz)+along*along)-along;
   vec2 hit=cam.xz+dir*travel;
   float bearing=atan(hit.x,-hit.y);
   float elevation=atan(cam.y-310.+travel*ray.y/max(length(ray.xz),.0001),R);
   float y=.5-(root.w==6.?.77:.62)*elevation;
   // Roll off towards sky and ground without mirroring buildings overhead.
   float edge=abs(y-.5);
   float v=.5+sign(y-.5)*min(edge,.488);
   // Constant angular density at the side panes too. The seam is behind
   // the solid entry wall. Keep the optical scale matched on both axes.
   
   vec2 px=vec2(textureSize(vista,0));
   float u=.5+bearing*.62*px.y/px.x;
   vec2 q=vec2(u,v);
   if(root.w==4.)q=vec2(.588+.31*bearing,v);
   if(root.w==6.)q=vec2(.61+.257*bearing,v);
   q.x=1.-abs(mod(q.x,2.)-1.);
   color=viewDetail(vista,q);
   if(root.w==3.)color=coastWater(q,color);
   if(root.w==6.)color=avenue(q,litWindows(q,color),time);
   if(root.w==4.){
    float bank=.86-.071*smoothstep(.45,.69,q.x)+.16*smoothstep(.72,.83,q.x);
    float river=smoothstep(bank,bank+.045,q.y)*smoothstep(.22,.4,q.x);
    vec2 current=vec2(q.x*52.-time*1.2,q.y*166.+time*.47);
    vec2 ripple=vec2(.005,.018)*(noise(current)+.31*sin(current.y*1.4+time*2.)-.5);
    color=mix(color,viewDetail(vista,q+ripple),river);
    color=litWindows(q,color);
    vec2 side=vec2(clamp(.5-.31*(bearing+1.57),.006,.994),v);
    color=mix(color,viewDetail(garden,side),1.-smoothstep(-.99,-.71,bearing));
   }
   vec3 zenith=root.w==3.?vec3(.48,.65,.79):vec3(.036,.075,.17);
   vec3 horizon=ray.y>0.?zenith:(root.w==3.?vec3(.17,.34,.39):vec3(.12,.15,.21));
   color=mix(color,horizon,smoothstep(.451,.492,edge));
   if(root.w==5.){
    // Use a continuous celestial hemisphere above the mountain ridgeline.
    vec2 sky=ray.xz/max(.16,.65+ray.y);
    float curtain=0.;
    for(int k=0;k<3;k++){
     float a=float(k);
     float fold=.19*sin(4.9*sky.x+.32*view.w+a)+.06*sin(10.7*sky.x-.16*view.w);
     float d=sky.y+.51+fold-a*.38;
     float raylets=noise(vec2(117.*sky.x+a*9.+view.w*.79,1.7*sky.y));
     curtain+=smoothstep(-.03,.025,d)*exp(-max(d,0.)*8.)*(.39+.58*raylets);
    }
    vec2 grid=sky*202.;
    float stars=step(.978,hash(floor(grid)))*(1.-smoothstep(.045,.24,length(fract(grid)-.5)));
    vec3 night=vec3(.015,.041,.107)+vec3(.12,.84,.63)*curtain+vec3(.65,.82,1.)*stars;
    color=mix(color,night,smoothstep(.31,.605,ray.y));
   }
   color*=1.-.43*smoothstep(.51,1.22,-elevation);
   color*=root.w==2.?vec3(.55,.58,.76):root.w==3.?vec3(1.,.96,.92):root.w>1.5?vec3(1.04,1.02,1.06):vec3(.87,.87,.96);

   if(root.w!=3.)for(int j=0;j<3;j++){
    float a=float(j);
    // Near snow travels across the distant scenery as the viewer moves.
    vec3 flake=p+ray*(105.+a*297.);
    vec2 b=vec2(flake.x-flake.z,flake.y)/(47.+a*16.)+vec2(sin(time*.48+a)*.57,time*(.92+a*.24));
    vec2 cell=floor(b);float val=hash(cell);
    float d=length(fract(b)-vec2(.2+.6*val,.2+.6*hash(cell+1.)));
    color+=vec3(.86,.91,1.)*(.76)*step(.89,val)*(1.-smoothstep(.01,.095,d))*(.36+.13*a);
   }
   }
 }else if(m==42){
   vec2 q=vec2(.657,.098)+uv*vec2(.225,.524);
   vec2 delta=(q-vec2(.775,.517))*vec2(33.,12.);
   float mask=max(0.,1.-dot(delta,delta));
   float a=noise(q*vec2(135.,47.)+vec2(0.,time*3.6));
   q.y+=mask*.015*(a-.5);q.x+=mask*.004*sin(q.y*128.+time*6.);
   color=texture(cabin,q).rgb*.91;
   color+=vec3(.32,.13,.03)*exp(-dot(delta,delta)*.24)*(.36+.56*a);
 }else if(m>=50&&m<=53){
   float r=length(uv);
   if(m==53){
    // Optical bloom outside the emitter. Soft shoulder limits overlap in dense runs.
    float power=max(c.r,max(c.g,c.b));
    vec3 hue=c/max(.0001,power);
    // Tint the light scattered around the glass, leaving only the very
    // centre of a warm bulb close to white. Preserve coloured strands.
    float warmth=smoothstep(.015,.16,hue.r-hue.b);
    vec3 dye=mix(hue*hue,vec3(1.,.739,.30),warmth*smoothstep(.55,.81,hue.g));
    // The centre stays lit. A slow, independent breathing of the penumbra
    // and a short glint on just a few bulbs keep the strand from pulsing.
    float phase=dot(treeSpace,vec3(.183,.073,.159));
    float wave=sin(time*(1.35+.19*cos(phase))+phase);
    float gleam=pow(max(0.,cos(phase*3.7+time*1.82)),18.);
    float spread=r*r/(1.+.16*wave+.10*gleam);
    float halo=.067*exp(-9.*spread)+.49*exp(-32.*spread)+.82*exp(-108.*spread);
    vec2 ray=abs(mat2(.986,.167,-.167,.986)*uv);
    float glimmer=exp(-min(ray.x,ray.y)*82.-5.5*r);
    // Smooth the gain where many tiny lamps run across the same branch.
    float gain=.76*(1.-exp(-2.65*power))+.027*power;
    frag=vec4((dye*halo*(1.+.10*wave+.14*gleam)+(.16+.68*gleam)*dye*glimmer)*gain*(1.-smoothstep(.73,1.,r)),0.);
    return;
   }
   float radius=r;
   if(m==51&&r>.00001){
    float a=abs(mod(atan(uv.x,uv.y)+.6283185,1.256637)-.6283185);
    radius=r*(cos(a)+1.81*sin(a));
   }
   if(m==52)radius=length(vec2(uv.x/(.76+.54*uv.y),uv.y));
   if(radius>1.)discard;
   // Self-emission bypasses surface lighting, vignette and glass reflections.
   float power=max(c.r,max(c.g,c.b));
   vec3 hue=c/max(.0001,power);
   float drive=1.-exp(-power*1.15);
   // Same emitter response inside every silhouette. Additive spill is
   // depth-tested separately, retaining a warm rim at high settings.
   float pin=1.-smoothstep(.09,.70,radius);
   float warmth=smoothstep(.015,.16,hue.r-hue.b)*smoothstep(.55,.81,hue.g);
   vec3 edge=mix(hue,vec3(1.,.799,.355),warmth);
   vec3 filament=mix(edge,vec3(1.),(.06+.83*pin)*(.78+.22*drive));
   frag=vec4(filament*(.79+.19*drive+.12*pin),1.);
   return;
 }else if(m==47){
  color=c*(.83+.24*smoothstep(90.,710.,p.y)+.06*noise(p.xy*2.));
 }else if(m==48){
  color=vec3(1.,.72,.41)*(.94+.10*cos(uv.x*5.))+.22*vec3(1.,1.,.63);
 }else if(root.w==4.&&m==46){
   color=c*texture(vista,vec2((p.x<370.?.23:.62)+uv.x*.22,.29+uv.y*.48)).rgb;
 }else if(root.w==7.&&m>=43&&m<=46){
   vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
   vec3 face=abs(norm);
   vec2 plane=face.y>.69?p.xz:face.x>.7?p.zy:p.xy;
   vec2 q=plane/224.;
   vec2 quadrant=vec2(0.);
   if(m==43){
    q=plane/vec2(577.,238.);
    if(face.y>.69&&p.y>525.)q=q.yx;
    q.y+=.008*noise(plane*.013);
   }else if(m==44){
    quadrant.x=.5;
    q=plane/vec2(205.,187.);
   }else if(m==45){
    quadrant.y=.5;
    q=plane/118.;
   }else{
    quadrant=vec2(.5);
    q=(p.xz+vec2(630.,490.))/560.;
   }
   vec2 st=quadrant+.006+.488*(1.-abs(mod(q,2.)-1.));
   vec3 fibre=textureGrad(garden,st,dFdx(q)*.488,dFdy(q)*.488).rgb;
   if(m==44&&p.y>61.){
    vec2 coord=vec2((plane.x-237.)/670.,(799.-plane.y)/811.);
    vec2 q0=.005+.49*(1.-abs(mod(coord,2.)-1.));
    vec3 rock=textureGrad(detailMap,q0,.49*dFdx(coord),.49*dFdy(coord)).rgb;
    float l=dot(rock,vec3(.29,.58,.13));
    float relief=texture(detailMap,q0+vec2(.0,.002)).g-texture(detailMap,q0-vec2(0.,.002)).g;
    fibre=mix(vec3(l),rock,.67)*(.89+.44*relief);
   }
   if(m==43){
    float l=dot(fibre,vec3(.28,.55,.17));
    fibre=mix(vec3(l),fibre,.53)*vec3(.9,.93,.98);
   }
   color=fibre*c*(m==44?1.15:m==43?1.12:1.);
   if(m==45)color*=.83+.17*smoothstep(62.,160.,p.y);
   if(m==44)color*=.8+.2*smoothstep(.0,16.,abs(p.y-324.));
 }else if(m>=43){
   vec2 off=vec2(m==44||m==46?.5:0.,m==44||m==45?.5:0.);
   color=texture(hotel,off+.003+.494*uv).rgb*(.6+.31*sin(uv.y*3.14));
 }else if(m==9||m==18){
   vec4 leaf;
   if(m==9)leaf=texture(stock,uv);
   else leaf=texture(custom,uv,-.28);
   if(leaf.a<.42)discard;
   color=leaf.rgb*c;
 }else if(m==7){
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   vec3 look=vec3(-sin(view.x),0.,cos(view.x));
   vec3 refl=reflect(-look,n);
   vec3 env=texture(cabin,vec2(.5+atan(refl.x,refl.z)/6.283+view.x/6.283,.5-asin(clamp(refl.y,-1.,1.))/3.14159)).rgb;
   float rim=1.-abs(dot(n,look));
   color=c*(.36+.53*max(0.,n.y)+env*1.51)+env*.33+vec3(.66,.76,1.)*.42*rim*rim;
   color+=vec3(1.,.83,.44)*pow(max(0.,dot(refl,normalize(vec3(-.45,.71,.41)))),24.);
 }else if(m>=10){
  vec3 light=vec3(1.);
  if(m>=10&&m<=13){
    vec2 offset=vec2((m==11||m==13)?.5:0.,m>=12?.5:0.);
    color=texture(surfaceMap,offset+.002+fract(uv)*.496).rgb*c;
  }
  if(m==12&&(root.w==1.||root.w==3.||root.w==5.||root.w==6.)){
   vec2 d=p.xz-vec2(-74.,100.);
   vec2 weave=abs(fract(vec2(d.x+d.y,d.x-d.y)/116.)-.5);
   float motif=step(.46,max(weave.x,weave.y));
   vec3 wool=root.w==1.?vec3(.54,.49,.44):root.w==3.?vec3(.54,.62,.65):vec3(.17,.28,.24);
   color=wool*(.8+.12*motif+.09*noise(p.xz*.4));
   if(root.w==3.)color*=.82+.24*step(.28,fract(p.z/96.));
   if(root.w==6.)color+=.26*vec3(.94,.67,.37)*motif;
  }
  if(m==14){
    color=viewDetail(vista,clamp(uv,vec2(.002),vec2(.998)))*vec3(.82,.86,.9);
    color+=.024*noise(p.xy*.066);light=vec3(1.);
  }
  if(m==15){
    float y=1.-uv.y;
    vec2 a=vec2(uv.x*6.+sin(6.*y+time*4.)*.21,y*2.4-time*2.1);
    float fuel=1.-pow(abs(uv.x-.5)*2.,3.);
    float f=(.42*noise(a)+.25*noise(2.5*a)+.13*noise(6.*a)+.06*noise(11.*a)+.06)*fuel-y*.96;
    color=vec3(.074,.023,.008)+vec3(1.,.19,.005)*smoothstep(-.19,.08,f)+vec3(.95,.71,.16)*smoothstep(.045,.26,f)+vec3(.4,.39,.59)*smoothstep(.25,.39,f);
    if(root.w==4.||root.w==7.){
     vec2 q=vec2(.506,.006)+uv*.488;
     vec3 fuelBed=texture(detailMap,q).rgb;
     float ember=.91+.085*sin(time*5.4)+.051*sin(time*9.17);
     color=fuelBed*(ember+vec3(.28,.11,.06)*f)+color*.31*smoothstep(.41,.95,fuelBed.r);
     color*=.72+.28*smoothstep(0.,.14,min(uv.x,1.-uv.x));
    }
    light=vec3(1.);
  }
  if(m==16)light=vec3(1.36,1.14,.86);
  if(root.w==4.&&m==10){
   vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
   vec2 a=n.y>.71?p.xz:(n.x>.69?p.zy:p.xy);
   if(p.y<605.&&n.y<.42&&abs(p.x)>694.)a=a.yx;
   a/=vec2(448.,233.);
   color=textureGrad(detailMap,vec2(.006,.507)+.487*(1.-abs(mod(a,2.)-1.)),.487*dFdx(a),.487*dFdy(a)).rgb*1.13;
  }
  if(root.w==4.&&m==12)color=texture(detailMap,.506+.486*uv).rgb*.86;
  if(m==17){
    color*=.92+.07*noise(p.xy*.31);
    if(root.w==4.&&p.y>12.&&p.y<759.&&(abs(p.z+716.*shell.y)<1.||abs(p.x+814.*shell.x)<1.||abs(p.x-817.5*shell.x)<1.||abs(p.z-996.5*shell.y)<1.)){
     vec2 wall=vec2(abs(normalTree.y)<.5&&abs(p.x)>810.*shell.x?p.z:p.x,p.y);
     float row=floor(wall.y/33.);
     vec2 brick=vec2(wall.x/(67.+40.*hash(vec2(row,2.)))+hash(vec2(row,13.)),wall.y/33.);
     vec2 seam=abs(fract(brick)-.5);
     float grain=noise(wall*.13);
     float edge=max(seam.x,seam.y)+.021*grain;
     color*=.80+.18*hash(floor(brick))+.085*grain+.07*noise(wall*.47);
     color*=1.-.24*smoothstep(.437,.496,edge)+.30*smoothstep(.49,.51,edge);
     color*=1.-.45*smoothstep(574.,740.,p.y);
    }
   }
  color*=light;
  if(p.y<15.)color*=.83;
  if(m==12)color*=.88+.16*noise(p.xz*.95)+.055*sin(p.x*2.4);
  
 }else if(m==2){
   vec3 n=normalize(c);normalTree=n;
   float edge=abs(dot(n,vec3(-sin(view.x),0.,cos(view.x))));
   color=pow(texture(glass,uv,-.38).rgb,vec3(.86))*(.91+.27*edge)+.17*pow(1.-edge,3.);
   vec3 r=reflect(vec3(sin(view.x),0.,-cos(view.x)),n);
   vec2 windowDir=mat2(cos(view.x-view.y),sin(view.x-view.y),-sin(view.x-view.y),cos(view.x-view.y))*vec2(-.63,-.79);
   float glint=max(0.,dot(r,normalize(vec3(windowDir.x,.7,windowDir.y))));
   color+=vec3(.39,.55,.77)*pow(glint,34.);
 }else if(m==3){
   color=texture(custom,uv,-.28).rgb;
 }else if(m==4){
   color*=.82+.22*sin(p.y*2.)+.19*sin(uv.x*18.)+.12*cos(uv.x*6.+view.x*2.);
 }else if(m==5)color*=1.4;
 if(m==1){
  float luma=dot(color,vec3(.25,.65,.10));
  color=mix(color,vec3(luma),.29);
 }
 if((m==23||m==38)&&decor.y>.5){
  float value=dot(color,vec3(.39,.51,.10));
  vec3 dye=decor.y<1.5?vec3(.51,.92,.69):decor.y<2.5?vec3(.48,.75,1.07):vec3(1.66,1.43,1.16);
  color=value*dye*(1.08+.1*noise(p.xy*1.8));
 }
 if(m==37&&decor.z>.5)color=dot(color,vec3(.4,.48,.12))*(decor.z>1.5?vec3(1.6,1.33,1.):vec3(.37,.4,.43));
 if(m==12&&root.w>=3.&&root.w!=4.)color=dot(color,vec3(.4,.48,.12))*(root.w==3.?vec3(1.73,1.63,1.52):root.w==6.?vec3(.48,.61,.7):vec3(.93,1.19,1.47));
 if(m==40&&root.w==3.)color=mix(color,vec3(dot(color,vec3(.44,.42,.14))),.6)*1.48;
 if(m<48&&m!=5&&m!=14&&m!=15&&m!=16&&m!=20&&m!=26&&m!=41&&m!=42){
  vec2 base=rotateXZ(view.y)*root.xy;
  mat2 rot=rotateXZ(view.y-view.x);
  vec2 offset=rot*treeSpace.xz;
  vec2 nxz=rot*normalTree.xz;
  vec3 n=vec3(nxz.x,normalTree.y,nxz.y);
  if(m==1)n=normalize(n*.55+normalize(vec3(offset.x,39.,offset.y)));
  if(m>=30&&m<=36){
   vec2 face=rotateXZ(-actor.w)*c.xz;
   n=normalize(vec3(face.x,.10,face.y)+n*.31);
  }
  vec3 light=roomLight(vec3(base.x+offset.x,p.y,base.y+offset.y),n,base);
  if(root.w==7.&&layer==1){
    vec3 toFire=vec3(560.,160.,-573.)-p;
    float spill=(.88+.07*sin(time*4.2)+.06*sin(time*9.8))/(1.+dot(toFire,toFire)*.000014);
    
    vec3 moon=vec3(.18,.275,.43)*smoothstep(.0,860.,-p.z);
    vec3 ambient=vec3(.256,.251,.249)+vec3(.112,.083,.061)*root.z;
    light=ambient+moon+light*.18+vec3(1.27,.547,.158)*spill;
    light+=vec3(.63,.39,.225)*root.z*exp(-length(p-vec3(-581.,398.,-403.))*.0055);
    if(m==44){
      light*=.81+.14*smoothstep(-710.,-621.,p.z);
      light*=1.-.53*exp(-abs(p.y-303.)*.054);
      light+=vec3(1.48,.528,.101)*exp(-length((p.xy-vec2(554.,178.))*vec2(.0038,.006)));
    }
    if(p.y>505.)light*=1.-.47*smoothstep(505.,841.,p.y);
    if(m==43&&p.y>548.)light*=.84;
    if(m==40||m==46){
     float edge=min(911.-abs(p.x),min(820.+p.z,948.-p.z));
     light*=.59+.41*smoothstep(0.,197.,edge);
     light+=vec3(.46,.186,.059)*exp(-length((p.xz-vec2(556.,-487.))*vec2(.006,.003)));
    }
    if(m==6||m==45)light*=.64+.36*smoothstep(20.,166.,p.y);

    light*=.81+.19*smoothstep(4.,74.,p.y);
  }
  // Soft bounce for backlit guests. Preserve the colour of the room key
  // while rolling off highlights on light clothes and faces.
  if(m>=30&&m<=36){
   bool headDetail=m==36&&furFront<0.&&furFront> -100.&&restPoint.y>860.;
   vec3 fill=vec3(.63,.596,.575)+vec3(.16,.144,.127)*smoothstep(0.,.7,root.z);
   if(headDetail||m==31||(m==30&&restPoint.y>836.)){
    float key=smoothstep(-1.,1.,-.58*c.x+.7*c.z);
    fill+=vec3(.105,.086,.069)*key+vec3(.035,.046,.065)*pow(abs(c.x),4.);
   }
   vec3 eyeRay=normalize((camera.w>.5?camera.xyz:vec3(0.,lens.z,1080.))-p);
   float wrap=pow(1.-abs(clamp(dot(n,eyeRay),-1.,1.)),2.);
   vec3 pane=normalize(vec3(-620.,590.,-920.)-p);
   float windowKey=clamp(.4+.6*dot(n,pane),0.,1.);
   float facingTree=clamp(.46+.54*dot(n,normalize(vec3(base.x,276.,base.y)-p)),0.,1.);
   float distanceToTree=length(p.xz-base);
   vec3 blueEdge=vec3(.072,.116,.187)*wrap*windowKey;
   vec3 warmEdge=vec3(.26,.136,.053)*facingTree*treeFlux/(1.+.000011*distanceToTree*distanceToTree);
   light=mix(light,max(light,fill),(headDetail||m==31||(m==30&&restPoint.y>836.))?.88:.54);
   light+=blueEdge+warmEdge;
   float collar=smoothstep(.128,.183,uv.y);
   if(m==30)light*=1.-.19*(1.-smoothstep(822.,838.,restPoint.y))*(1.-collar)*(1.-smoothstep(.018,.07,abs(c.x)*.09));
   if(m==34||m==35)light*=.75+.25*smoothstep(7.,39.,p.y);
   if(m==31||(m==30&&restPoint.y>836.))color+=blueEdge*.17+warmEdge*.105;
   light=light/(1.+.55*max(light-1.14,vec3(0.)));
  }
  if(layer==0&&p.y<shell.z-23.&&(m==2||m==4||m==7||m==9))color*=.81;
  color*=mix(vec3(1.),light,(m==2||m==7||m==9||m==3||m==18)?.39:((m==4||m==29)?.58:1.));
 }
 if(shadowCount>0&&(m==12||m==40||(root.w==7.&&m==46))&&p.y<=6.1){
  vec2 at=p.xz;
  float shade=0.;
  for(int i=0;i<24;i++){if(i>=shadowCount)break;vec2 d=(at-contact[i].xy)/contact[i].zw;shade+=exp(-dot(d,d)*1.3);}
  vec2 centre=mat2(cos(view.y),sin(view.y),-sin(view.y),cos(view.y))*root.xy;
  vec2 shadow=(at-centre-vec2(-48.,53.))/vec2(208.,157.);
  float foot=1.-smoothstep(61.,90.,length(at-centre));
  color*=(1.-min(.82,shade*.68+.37*exp(-dot(shadow,shadow))))*(1.-.66*foot);
  if(length(at-centre)<445.){
   vec2 sky=mat2(cos(view.x-view.y),sin(view.x-view.y),-sin(view.x-view.y),cos(view.x-view.y))*vec2(-.55,-.89);
   float cover=0.;
   for(int j=0;j<7;j++){
    float y=84.+float(j)*29.;
    vec2 q=treeSpace.xz+sky*y;
    if(max(abs(q.x),abs(q.y))<370.)cover+=textureLod(density,(vec3(q.x,y,q.y)+vec3(384.,0.,384.))/768.,0.).r;
   }
   color*=1.-vec3(.24,.30,.34)*(1.-exp(-1.2*cover));
  }
 }
 if(hasGrid&&m<50&&m!=41){
  vec2 cam=camera.w>.5?vec2(dot(camera.xz,vec2(cos(view.y),sin(view.y))),dot(camera.xz,vec2(-sin(view.y),cos(view.y)))):vec2(lens.y,1080.*cos(view.z));
  vec2 a=mat2(cos(view.x),sin(view.x),-sin(view.x),cos(view.x))*(cam-root.xy);
  vec3 eyeLocal=vec3(a.x,camera.w>.5?camera.y:lens.z+1080.*sin(view.z),a.y);
  color=localLighting(color,normalTree,normalize(eyeLocal-treeSpace));
 }
 // Local exposure follows the subject. The room remains legible in free look.
 float key=.82+.18*(1.-roomView);
 if(layer==1){
  bool emitter=m==16||m==26||m==48||m==15;
  float background=m==42?.94:(m>=30&&m<=36?.96:.80);
  float gray=dot(color,vec3(.24,.66,.1));
  if(m==41){
   // Outdoor light is independent of tree lamps. Lift shadows without
   // blowing out snow or illuminated windows.
   vec3 sky=clamp(color,0.,1.);
   color=sky+.20*sky*(1.-sky);
  }else if(emitter&&m!=15){
   color*=mix(vec3(.41,.394,.39),vec3(1.29,1.18,1.04),smoothstep(.12,.72,root.z));
  }else if(!emitter){
   color=mix(color,vec3(gray),.10*key)*mix(1.,background,key);
   if(m!=42)color/=1.+key*.35*max(color-.48,vec3(0.));
  }
  if(!emitter&&m!=41&&m<30){
   // Cooler window bounce and warm reflected floor light on the room surfaces.
   float windowFade=1.-smoothstep(40.,460.,abs(p.z+920.*shell.y));
   color+=windowFade*vec3(.029,.046,.079)*(.27+color);
   color*=mix(vec3(1.06,1.01,.956),vec3(.94,.925,.93),smoothstep(50.,550.,p.y));
  }
  if((m==40||m==12)&&p.y<7.){
   float r=length(treeSpace.xz);
   color+=vec3(.165,.092,.035)*(.27*treeFlux+vec3(.73,.62,.4)*smoothstep(.3,1.,root.z))*exp(-r*r/42200.)*smoothstep(60.,110.,r);
  }
 }
 if(layer==1&&root.w==4.&&m!=15&&m!=41&&m!=16&&m!=26){
  color*=vec3(.84,.78,.74)*(.89+.11*smoothstep(2.,112.,p.y));
  if(p.y>510.)color*=1.-.30*smoothstep(510.,745.,p.y);
  color=color/(1.+.77*max(color-.52,vec3(.0)));
 }
 if(layer==1&&root.w==7.&&m!=41&&m!=15&&m!=16&&m!=26){
  color=max(vec3(.0),color);
  color=color/(1.+.63*max(color-.39,vec3(0.)));
 }
 // Shared film response for the whole scene.
 if(layer==1&&m!=41&&m!=16&&shadeAt.y>0.){
  vec3 dv=p-shadeAt;
  float warmth=1./(1.+dot(dv,dv)*.000063);
  if(m==26&&dot(dv,dv)<9000.)color=vec3(1.,.708,.34)*(.89+.17*warmth+.056*cos(atan(dv.x,dv.z)*36.));
  else color+=vec3(1.,.51,.155)*warmth*(.132+.41*color);
 }
// The reading table has narrow foot shadows inside a broader diffuse penumbra.
 if(layer==1&&m!=41&&p.y<300.&&distance(p.xz,readingAt)<220.){
  vec3 q=p-vec3(readingAt.x,0.,readingAt.y);
  float hand=sign(readingAt.x);
  q.x*=hand;
  if(p.y<7.){
   float rr=root.w==4.?63.:76.;
   for(int j=0;j<3;j++){
    float a=2.094395*float(j);
    vec2 v=q.xz-rr*vec2(sin(a),cos(a));
    color*=1.-.61*exp(-dot(v,v)/132.);
   }
  }
  if(abs(q.y-116.)<.5){
   vec2 v=q.xz-vec2(5.,-40.);
   vec2 d=max(abs(q.xz-vec2(-34.,23.))-vec2(33.,20.),0.);
   color*=1.-.68*exp(-dot(v,v)/790.);
   color*=1.-.51*exp(-dot(d,d)/108.);
   color*=1.-.55*exp(-dot(q.xz-vec2(17.,43.),q.xz-vec2(17.,43.))/374.);
  }
  if(m!=16&&q.y>80.){
   for(int j=0;j<2;j++){
    vec3 v=q-(j==0?vec3(-32.,174.,24.):vec3(17.,164.,43.));
    float pulse=.96+.029*sin(view.w*3.43+float(j)*4.)+.012*sin(view.w*7.1);
    color+=vec3(1.,.48,.13)*pulse*(.135+.66*color)/(1.+dot(v,v)*.0011);
   }
  }
  if(m==16&&q.y>156.)color=max(color,vec3(1.,.816,.457));
 }
 vec2 screen=gl_FragCoord.xy/viewport.xy-.5;
 color*=1.-(m==41?.04:.205)*dot(screen,screen);
 color+=.010*(hash(gl_FragCoord.xy)-.5);
 frag=vec4(color,1.);
}
