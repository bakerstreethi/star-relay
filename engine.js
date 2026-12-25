const stage=document.createElement('canvas'),gl=stage.getContext('webgl2',{alpha:false,antialias:false})
stage.addEventListener?.('webglcontextlost',e=>{e.preventDefault();bootError(Error('GPU context lost'))})
stage.width=540;stage.height=960
if(!gl){$('#hint').style.display='block';$('#hint').textContent='请在支持 WebGL 2 的浏览器中打开';throw Error('WebGL2')}
const pg=gl.createProgram(),loc=k=>gl.getUniformLocation(pg,k)
for(let [kind,src] of [[gl.VERTEX_SHADER,/*VERT*/],[gl.FRAGMENT_SHADER,/*FRAG*/]]){
 let sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(pg,sh)
}
gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
gl.useProgram(pg);gl.viewport(0,0,stage.width,stage.height);gl.enable(gl.DEPTH_TEST);gl.clearColor(.09,.056,.042,1)
const textures=[],meshes=[],forces=new Float32Array(192)
const sharpFilter=gl.getExtension('EXT_texture_filter_anisotropic')
function texture(i,img){
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]??=gl.createTexture())
 if(i===1||i===6){
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 if(sharpFilter&&[0,1,2,3,6,15].includes(i))gl.texParameterf(gl.TEXTURE_2D,sharpFilter.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(sharpFilter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
 gl.uniform1i(loc(['surfaceMap','vista','glass','custom','sprigs','cabin','garden','stock','host','lady','pets','seatTex','hotel','skyline','portrait','detailMap'][i]),i)
}
function upload(i){
 if(i===1){
  gl.activeTexture(gl.TEXTURE0+4)
  gl.bindTexture(gl.TEXTURE_3D,textures[4]??=gl.createTexture())
  gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,canopy)
  for(let t of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,t,gl.LINEAR)
  gl.uniform1i(loc('density'),4)
 }
 let m=meshes[i]??={vao:gl.createVertexArray(),buf:gl.createBuffer()}
 gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf)
 // Static fir data can be packed in-place after generation. Dynamic scenery
 // keeps full precision. WebGL2 consumes raw half-float bits from Uint16Array.
 const half=i===1&&typeof Float16Array==='function'
 let data=buffer.subarray(0,count)
 if(half){
  let packed=new Float16Array(buffer.buffer,0,count)
  for(let n=0;n<count;n++)packed[n]=buffer[n]
  data=new Uint16Array(buffer.buffer,0,count)
 }
 const bytes=half?2:4
 gl.bufferData(gl.ARRAY_BUFFER,data,i===2?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
 for(let j=0;j<4;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===1?2:3,half?gl.HALF_FLOAT:gl.FLOAT,false,11*bytes,[0,3,5,8][j]*bytes)}
 m.n=count/11
}
let yaw=0,orbit=0,pitch=.084,zoom=1040,cy=274,shift=0,city=0,fire=false,balls=[],wires=[],sparks=[],photoImages=[],photos=[],images=[],sheet,drag=null,last=0,now=0,ready=false,toastUntil=0,lit=false,enabled=true,page=0,spin=0,sender='',receiver='',wish='',activePhoto=-1
const sin=Math.sin,cos=Math.cos
function rotation(x,z,a){return [x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]}
function offset(){return rotation(treeX,treeZ,orbit)}
function project([X,Y,Z],a=yaw,world=false){
 let [tx,tz]=world?[0,0]:offset()

 let x=X*cos(a)+Z*sin(a)+tx,z=Z*cos(a)-X*sin(a)+tz,y=Y-cy,k=zoom/(1080-cos(pitch)*z-sin(pitch)*y)
 if(roaming){
  let [ax,az]=rotation(eye.x,eye.z,orbit)
  x-=ax;z-=az;y=Y-eye.y
  let d=liveRoom?-z:-cos(pitch)*z-sin(pitch)*y
  if(d<5)return [-9999,-9999,-1,-1]
  k=walkFocal/d
  return [walkWidth/2+x*k,walkHeight/2-(liveRoom?y-Math.tan(pitch)*z:cos(pitch)*y-sin(pitch)*z)*k,z-tz+az,k]
 }
 return [270+shift+(x-panX)*k,430-(cos(pitch)*y-sin(pitch)*z)*k,z-tz,k]
}
function hook([i,t]){
 let {a,b,id,s,e}=paths[i],l=limbs[id],f=s*s+(e*e-s*s)*t
 return sum(lerp(a,b,t),[l.sway*f,-l.bend*f,0])
}
// Walk outward from a proposed hook through the same density volume used
// for needle shadows. Disfavor locations hidden by foreground branches.
function coverAhead(p,u,drop){
 let cover=0
 for(let d=26;d<=122;d+=12){
  const x=32+Math.floor((p[0]-sin(u)*d)/12),z=32+Math.floor((p[2]+cos(u)*d)/12)
  const y=Math.floor((p[1]-drop)/12)
  if(x>=0&&x<64&&z>=0&&z<64&&y>=0&&y<64)cover+=canopy[x+64*y+4096*z]/255
 }
 return cover
}
function nearest(x,y,placement='',anchor=null){
 let best=Infinity,result=null
 paths.forEach(({s,e},i)=>{
  let A=project(hook([i,0])),B=project(hook([i,1])),u=B[0]-A[0],v=B[1]-A[1]
  let t=clamp(((x-A[0])*u+(y-A[1])*v)/(u*u+v*v||1),0,1),[X,Y,z]=lerp(A,B,t),d=D(X-x,Y-y)
  if(A[3]<=0||B[3]<=0||z< -17||d>(roaming?38*walkScale():38))return
  let score=d-z*.155-(s+t*(e-s))*11
  if(placement){
   let h=hook([i,t]),wire=placement==='wire'
   let unit=roaming?walkScale():1
   score+=Math.min(34,coverAhead(h,yaw,wire?5:29)*9)*unit
   if(wire){
    score+=Math.max(0,.70-s-t*(e-s))*22*unit
    if(anchor){
     const depth=project(hook(anchor))[2]
     score+=Math.min(35,Math.abs(z-depth)*.26)*unit
    }
   }
  }
  if(score<best){best=score;result=[i,t]}
 })
 return result
}
// Resolve an existing pin to sheltered wood on the same load-bearing limb.
const loops=new WeakMap()
function suspension(pin,u){
 const [i,t]=pin,path=paths[i],limb=limbs[path.id]
 let loop=loops.get(pin)
 if(!loop||loop.path!==path||loop.u!==u||loop.t!==t){
  const p=lerp(path.a,path.b,t),sx=sin(u),cz=cos(u)
  let best=Infinity
  for(const twig of limb.twigs){
   for(const k of [.63,.96]){
    const q=lerp(twig.a,twig.b,k),x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2]
    const side=x*cz+z*sx,front=z*cz-x*sx
    let loss=side*side*2.4+y*y*2.2+(front-29)**2
    if(loss>=best)continue
    loss+=coverAhead(q,u,28)*165
    if(loss<best){best=loss;loop={path,u,t,q,f:twig.f+(twig.g-twig.f)*k}}
   }
  }
  loops.set(pin,loop)
 }
 return sum(loop.q,[limb.sway*loop.f,-limb.bend*loop.f,0])
}
// Test the projected decoration rather than just the branch attachment.
function hangingBounds(b,pin=b.pin){
 const h=hook(pin),size=ornamentSize(b),u=b.angle??yaw
 const center=sum(suspension(pin,u),[0,-18-26*size,0])
 const [x,y,z,k]=project(center)
 return {h,x,y,z,k,r:k*((b.i>=16||b.i===8?30:25)*size+5)}
}
function spacedHook(b,others,limit){
 const start=hangingBounds(b),taken=others.map(o=>hangingBounds(o))
 if(start.k<=0||start.z< -25)return b.pin
 function loss(v){
  let total=0
  for(const q of taken){
   if(dist(q.h,v.h)<23)total+=150
   if(q.k<=0||q.z< -25)continue
   let gap=(v.r+q.r-D(q.x-v.x,q.y-v.y))/v.k
   if(gap>0)total+=30+gap*5
  }
  return total
 }
 let pin=b.pin,best=loss(start)
 if(!best)return pin
 for(let i=0;i<paths.length;i++){
  let path=paths[i]
  if(path.e<.58||Math.abs(path.b[1]-start.h[1])>limit+40)continue
  for(let t of [.42,.94]){
   let p=[i,t],v=hangingBounds(b,p)
   if(v.k<=0||v.z< -10||dist(v.h,start.h)>limit*1.55)continue
   let delta=D(v.x-start.x,v.y-start.y)/start.k
   if(delta>limit||v.h[1]<50)continue
   let score=loss(v)+delta*.63+Math.abs(v.z-start.z)*.12+(1-path.e)*15
   if(score<best){pin=p;best=score}
  }
 }
 return pin
}
function tidyTree(){
 const placed=[]
 let changed=0
 const priority=b=>([8,18].includes(b.i)?2:0)+(b.size||.55)
 for(let b of [...balls].sort((a,b)=>priority(b)-priority(a))){
  const pin=spacedHook(b,placed,98)
  if(pin!==b.pin){b.pin=pin;b.w=.75;changed++}
  placed.push(b)
 }
 return changed
}
function loadPin([i,t],mass){
 let {id,s,e}=paths[i];limbs[id].load+=mass*(.25+.75*(s+(e-s)*t))
}
function step(dt){
 for(let b of gifts)parcelStep(b,dt)
 for(let l of limbs)l.load=0
 for(let b of balls)if(drag?.old!==b)loadPin(b.pin,(b.i===8?46:b.i===7?19:34)*(.62+.66*(b.size||.55)))
 for(let w of wires)for(let p of w.pins)loadPin(p,7)
 if(drag?.type==='wire')for(let p of drag.pins)loadPin(p,7)
 for(let l of limbs){
  if(pull?.l===l){
   l.speed+=((pull.bend+(pull.dy||0)-l.bend)*510-33*l.speed)*dt
   l.v+=((pull.sway+(pull.dx||0)-l.sway)*510-33*l.v)*dt
   l.bend+=l.speed*dt;l.sway+=l.v*dt;continue
  }
  l.speed+=((37*Math.tanh(l.load/55)-l.bend)*102-6*l.speed)*dt;l.bend+=l.speed*dt
  l.v+=(-84*l.sway-5*l.v)*dt;l.sway+=l.v*dt
 }
 for(let b of balls){
  let size=b.size||.55,len=22+26*size
  b.w+=(-1790/len*sin(b.a)-(1.96-.84*size)*b.w)*dt;b.a+=b.w*dt
 }
 if(!drag){yaw+=spin*dt;spin*=Math.exp(-4*dt)}
}
const profiles=[
 [[0,27],[5,22],[9,10],[17,0],[19,-8],[16,-16],[11,-23],[0,-27]],
 [[0,23],[9,22],[15,15],[16,5],[18,-7],[24,-16],[24,-19],[7,-19],[6,-24],[0,-26]],
 [[0,26],[17,12],[21,3],[0,-28]],
 [[0,27],[5,23],[6,15],[18,11],[23,4],[23,-2],[19,-9],[8,-14],[4,-22],[0,-30]]
]
function jewel(i,point){
 if(i===13){
  let P=t=>t<12?point(10-2*t,-22+3*t,0):point(-2-12*cos((t-12)*Math.PI/12),14+12*sin((t-12)*Math.PI/12),0)
  // curved peppermint hook
  for(let j=0;j<24;j++)tube(P(j),P(j+1),5.7,5.7,(j>>1)%2?[1,.03,.045]:[1,.95,.83],7,9)
  return
 }
 if(i===14){
  for(let k=0;k<3;k++)for(let dir of [-1,1]){
   let corner=(x,y)=>{let q=[0,0,0];q[k]=dir*20;q[(k+1)%3]=x;q[(k+2)%3]=y;return point(...q)}
   quad(corner(-20,-20),corner(20,-20),corner(20,20),corner(-20,20),[.025,.72,.51],7)
   for(let a of [-1,1]){let pos=(x,y)=>{let q=[0,0,0];q[k]=dir*20.5;q[(k+1)%3]=a*x;q[(k+2)%3]=a*y;return point(...q)}
    quad(pos(-4,-20),pos(4,-20),pos(4,20),pos(-4,20),gold,4)
    quad(pos(-20,-4),pos(20,-4),pos(20,4),pos(-20,4),gold,4)}
  }
  for(let sign of [-1,1])for(let k=0;k<12;k++){let P=t=>point(sign*(8+8*cos(t*TAU/12)),24+5*sin(t*TAU/12),0);tube(P(k),P(k+1),2,2,gold,4,6)}
  return
 }
 let f=profiles[i-9],n=[32,32,8,36][i-9],color=[[1,.033,.32],[1,.58,.08],[.035,.72,1],[.64,.13,1]][i-9]
 function v(k,j){
  let [r,y]=f[k],t=j*TAU/n+(i===12?y*.029:0),R=r*(i===12&&j%2?.79:i===9&&j%2?.93:1)
  return point(R*sin(t),y,R*cos(t))
 }
 for(let k=0;k<f.length-1;k++)for(let j=0;j<n;j++){
  let rim=(i===10&&(k===5||k===7))||(i===12&&k===1)
  quad(v(k,j),v(k+1,j),v(k+1,j+1),v(k,j+1),rim?gold:color,rim?4:7)
 }
}
function ornamentSize(b){
 const size=b.size||.55
 if(roaming||!wide)return size
 const k=project(hook(b.pin))[3]
 return size*(1+.27*clamp((.82-k)/.28,0,1))
}
function ornament(b){
 let scale=ornamentSize(b),a=b.a||0,u=b.angle??0,p=suspension(b.pin,u)
 const d=[sin(a)*cos(u),-cos(a),sin(a)*sin(u)],c=b.c=sum(p,mul(d,18+26*scale)),r=(b.i===8||b.i>=16?27:23)*scale
 const clasp=sum(c,[0,r+3*scale,0])
 tube(p,clasp,.34,.29,[.65,.49,.27],0,5)
 tube(clasp,sum(c,[0,r-2*scale,0]),2.7*scale,4.3*scale,gold,4,10)
 let base=count
 const point=(x,y,z)=>sum(c,[x*cos(u)-z*sin(u),y,z*cos(u)+x*sin(u)])
 if(b.i===15){
  function edge(j,z){let t=j*TAU/44;return point(1.64*sin(t)**3*16,1.53*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)),z)}
  for(let j=0;j<44;j++)for(let s of [-1,1]){
   let tint=[1,.035+.08*sin(now*3+j*.22),.12]
   for(let v of [edge(j,0),edge(j+1,0),point(0,0,10*s)])vertex(v,tint,7)
  }
  let [x,y,z,k]=project(c)
  if(z>0)sparks.push([x+9*k,y-9*k,(3+1.5*sin(now*4))*k,'#ffe2bb'])
 }else if(b.i>=16){
  let u=b.i===18?b.photo%4*.25:b.i===16?.338:.672,v=b.i===18?Math.floor(b.photo/4)*.25:.502
  let W=b.i===18?.25:.321,H=b.i===18?.25:.492
  for(let layer of [-1,0,1]){
   let corner=(x,y)=>vertex(point(28*x,28*y,layer*1.6),layer?white:gold,b.i===18?18:9,u+(.5+.49*x)*W,v+(.5-.49*y)*H)
   corner(-1,1);corner(1,1);corner(-1,-1);corner(-1,-1);corner(1,1);corner(1,-1)
  }
 }else if(b.i>=9){jewel(b.i,point)}else if(b.i===6){
  for(let j=0;j<10;j++){
   function end(k){let t=k*TAU/10+a,R=k%2?12:29;return point(sin(t)*R,cos(t)*R,0)}
   for(let z of [-8,8])for(let q of [point(0,0,z),end(j),end(j+1)])vertex(q,mul(gold,j%2?1.3:.83),4)
  }
 }else if(b.i===7){
  for(let j=0;j<6;j++){
   let t=j*TAU/6+a,P=(x,y)=>point(x*cos(t)+y*sin(t),y*cos(t)-x*sin(t),0)
   tube(c,P(0,28),2,1.5,[.79,.95,1],4)
   for(let s of [-1,1])tube(P(0,13),P(s*8,21),1.7,1.3,white,4)
  }
 }else if(b.i===8){
  let P=(i,z)=>point(27*sin(i*TAU/32),27*cos(i*TAU/32),z)
  for(let i=0;i<32;i++){
   quad(P(i,3),P(i+1,3),P(i+1,-3),P(i,-3),gold,4)
   for(let z of [-3,3]){
    tube(P(i,z),P(i+1,z),2,2,gold,4,5)
    vertex(point(0,0,z),white,3,(b.photo%4+.5)/4,(Math.floor(b.photo/4)+.5)/4)
    for(let j of [i,i+1])vertex(P(j,z),white,3,(b.photo%4+.5+Math.sign(z)*.49*sin(j*TAU/32))/4,(Math.floor(b.photo/4)+.5-.49*cos(j*TAU/32))/4)
   }
  }
 }else{
  let [X,Y]=atlas[b.i]
  function pt(j,k){let t=j*TAU/24,v=k*Math.PI/14-Math.PI/2,x=sin(t)*cos(v),y=sin(v)
   const q=point(x*23,y*23,cos(t)*cos(v)*23)
   vertex(q,[(q[0]-c[0])/23,y,(q[2]-c[2])/23],2,(X+198*x)/1536,(Y-198*y)/1024)}
  for(let j=0;j<24;j++)for(let k=0;k<14;k++){pt(j,k);pt(j+1,k);pt(j,k+1);pt(j+1,k);pt(j,k+1);pt(j+1,k+1)}
 }
 for(let j=base;j<count;j+=11)for(let k=0;k<3;k++)buffer[j+k]=c[k]+(buffer[j+k]-c[k])*scale

}
const palettes=[['#ffd78b','#fff0ca'],['#ff584d','#ffd474','#70ffe6','#99bcff'],['#94deff','#f4eeff','#679cff'],['#ff2689','#ff883d','#ffe650','#24ffa7','#299fff','#a855ff']]
let tone=0,bulbStyle=0,spacing=26,slack=.13,spots=[]
function onSurface(pin){
 let p=hook(pin),r=Math.max(1,Math.hypot(p[0],p[2]));return sum(p,[p[0]*12/r,0,p[2]*12/r])
}
// The first 24^3 texels contain list heads only. No light is averaged across cells.
// Each record stores emitter position, flux, closest ornament and a woody branch.
const lightData=new Float32Array(512*1024*4),cells=24**3
let clusterTexture
function packEmitters(){
 lightData.fill(0,0,cells*4)
 let ptr=cells
 const stems=limbs.map((l,i)=>{
  let a=paths[i*19].a,b=hook([i*19+5,1])
  return {a,u:b[0]-a[0],v:b[1]-a[1],w:b[2]-a[2]}
 })
 for(const lamp of glowPass){
  const [p,,,radius]=lamp,tint=lamp.spill||lamp[1]
  let id=ptr;ptr+=5
  let reach=84
  lightData.set([...p,reach],4*id)
  let flux=Math.max(...tint)
  lightData.set([...tint.map(v=>v*v*v/(flux*flux)),flux],4*id+4)
  let nearestBall=1e5,nearestWood=1e5
  lightData.fill(0,4*id+8,4*id+20)
  for(let b of balls)if(b.c&&b!==drag?.old&&b.i<6){
   let d=(p[0]-b.c[0])**2+(p[1]-b.c[1])**2+(p[2]-b.c[2])**2
   if(d<nearestBall){nearestBall=d;lightData.set([...b.c,23*(b.size||.55)],4*id+8)}
  }
  for(let {a,u,v,w} of stems){
   if(Math.abs(a[1]-p[1])>85)continue
   let t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*v+(p[2]-a[2])*w)/(u*u+v*v+w*w+1e-5),0,1)
   let d=(p[0]-a[0]-u*t)**2+(p[1]-a[1]-v*t)**2+(p[2]-a[2]-w*t)**2
   if(d<nearestWood){nearestWood=d;lightData.set([...a,4-2*t,u,v,w,0],4*id+12)}
  }
  lightData[4*id+19]=Math.min(55,41+radius*.38)
  let X=p[0]+384,Y=p[1]+64,Z=p[2]+384
  for(let k=Math.max(0,Math.floor((Z-reach)/32));k<=Math.min(23,(Z+reach)/32);k++)
   for(let j=Math.max(0,Math.floor((Y-reach)/32));j<=Math.min(23,(Y+reach)/32);j++)
    for(let i=Math.max(0,Math.floor((X-reach)/32));i<=Math.min(23,(X+reach)/32);i++){
     let dx=Math.max(0,Math.abs(X-i*32-16)-16),dy=Math.max(0,Math.abs(Y-j*32-16)-16),dz=Math.max(0,Math.abs(Z-k*32-16)-16)
     if(dx*dx+dy*dy+dz*dz>reach*reach)continue
     let head=4*(i+24*j+576*k)
     if(ptr>=lightData.length/4||lightData[head+1]>=32)continue
     lightData[ptr*4]=id;lightData[ptr*4+1]=lightData[head]
     lightData[head]=ptr++;lightData[head+1]++
    }
 }
 return lightData.subarray(0,Math.ceil(ptr/512)*2048)
}
// Directional bounce for larger objects beyond a single bulb's near field.
// Bin by quadrant and height, without joining the front and back strands.
const bounceData=new Float32Array(12*8)
function packBounce(){
 bounceData.fill(0)
 for(const bulb of glowPass){
  const p=bulb[0],rgb=bulb.spill||bulb[1],w=Math.max(...rgb)
  const i=8*((p[0]<0?1:0)+(p[2]<0?2:0)+4*clamp(Math.floor(p[1]*3/height),0,2))
  for(let j=0;j<3;j++){bounceData[i+j]+=p[j]*w;bounceData[i+4+j]+=rgb[j]}
  bounceData[i+3]+=w
 }
 for(let i=0;i<bounceData.length;i+=8){
  const w=bounceData[i+3]
  if(!w)continue
  for(let j=0;j<3;j++){
   bounceData[i+j]/=w
   bounceData[i+4+j]*=1/(4+w)
  }
 }
 return bounceData
}
function bindLightGrid(){
 const flux=[0,0,0]
 for(let lamp of glowPass)for(let j=0;j<3;j++)flux[j]+=(lamp.spill||lamp[1])[j]
 gl.uniform3f(loc('treeFlux'),...flux.map(v=>1-Math.exp(-v/26)))
 gl.activeTexture(gl.TEXTURE0+13)
 if(!clusterTexture){
  clusterTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,clusterTexture)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,512,1024)
  for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
  gl.uniform1i(loc('lightAtlas'),13)
 }
 gl.uniform1i(loc('hasGrid'),glowPass.length?1:0)
 if(glowPass.length){
  gl.uniform4fv(loc('bounceLamps[0]'),packBounce())
  let a=packEmitters()
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,a.length/2048,gl.RGBA,gl.FLOAT,a)
 }
}
let glowPass=[]
// Estimate projected crowding on a continuous grid, so crossing strands share
// the same optical budget even when they lie at different depths.
function balanceLamps(){
 const unit=roaming?walkHeight/960:1
 const field=new Map(),samples=[]
 for(const lamp of glowPass){
  const [x,y,,k]=project(lamp[0])
  if(k<=0)continue
  const u=x/(24*unit),v=y/(24*unit),X=Math.floor(u),Y=Math.floor(v)
  const row=[]
  for(let i=X;i<=X+1;i++)for(let j=Y;j<=Y+1;j++){
   const key=i+65536*j,weight=(1-Math.abs(i-u))*(1-Math.abs(j-v))
   field.set(key,(field.get(key)||0)+weight)
   row.push([key,weight])
  }
  samples.push([lamp,row])
 }
 for(const [lamp,row] of samples){
  const crowd=row.reduce((s,[id,w])=>s+w*(field.get(id)-w),0)
  const fade=1/(1+1.12*crowd)
  // The physical spill is not the optical glow. Looking from another
  // direction must not change how much a given needle is illuminated.
  lamp.spill=lamp[1]
  lamp[1]=mul(lamp[1],fade)
  lamp[3]*=.66+.34*fade
  // Optical overlap affects spill only. Never dim the visible filament.
 }
}
function sceneFocus(){
 const [x,y,,k]=project([0,height*.48,0])
 if(k<=0||fire||reveal)return 0
 const w=roaming?walkWidth:540,h=roaming?walkHeight:960
 const d=D((x/w-.5)*1.55,(y/h-.5)*1.18)
 const t=clamp((.91-d)/.55,0,1)
 return t*t*(3-2*t)
}
function bulb(p,color,kind,j,size,power){
 // Phase follows the bulb index on the wire, never a region of the screen.
 let t=now*(1.56+.19*sin(j*2.46))+j*2.39996+.017*p[0]+.008*p[2]
 let pulse=.71+.032*sin(t)
 let c=color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
 let energy=1.16*pulse*(.09+1.64*Math.pow(power,1.36))
 if(echo&&now-echo.at<1.35){
  let phase=(dist(echo.p,p)-(now-echo.at)*486)/56
  energy+=2.1*Math.exp(-phase*phase)
 }
 // Equal projected area. A five-point star fills about half its disc.
 // Changing the lens never moves the source or changes the power budget.
 const radius=1.79*size,center=sum(p,[0,-1.35*radius,0])
 lampQuad(center,mul(c,energy),50+kind,radius)
 glowPass.push([center,mul(c,Math.pow(energy,.96)*.47),53,Math.min(45,Math.sqrt(radius*2.2)*(11.4+4.6*Math.sqrt(Math.min(energy,6))))])
}
function lampQuad(p,color,m,r){
 for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])vertex(p,color,m,x,y,r)
}
let strandHits=[]
function garland({pins,tone,kind=0,gap=26,sag=.13,size=1,power=1},index=-1){
 function emit(p){
  bulb(p,colors[j%colors.length],kind,j++,size,power)
  if(index>=0&&liveRoom){
   const [x,y,z,k]=project(p)
   if(z>=-10&&k>0)strandHits.push({index,x,y,z})
  }
 }
 // Normalize the extra slack saved by the first multi-room release.
 if(sag===.34)sag=.13
 let colors=palettes[tone],j=0,carry=0,budget=148
 if(!pins.length)return
 let prev=onSurface(pins[0])
 emit(prev)
 for(let i=1;i<pins.length;i++){
  let A=prev,B=onSurface(pins[i]),L=dist(A,B),n=clamp(Math.ceil(L/11),4,32)
  for(let k=1;k<=n;k++){
   let t=k/n,Q=lerp(A,B,t),h=4*t*(1-t)
   // Carry the span around the crown instead of cutting through it.
   let r=D(Q[0],Q[2]),outer=D(A[0],A[2])*(1-t)+D(B[0],B[2])*t
   let span=D(B[0]-A[0],B[2]-A[2])
   let bow=Math.min(25,Math.max(0,outer-r)*.65)+h*Math.min(6,span*.09)
   if(r>1){Q[0]+=Q[0]*bow/r;Q[2]+=Q[2]*bow/r}
   Q[1]-=h*Math.min(35,span*sag*1.59);Q[2]+=h*1.15*sin(now*1.64+i)

   let len=dist(prev,Q)
   while(budget>0&&len>.001&&carry+len>=gap){
    let R=lerp(prev,Q,(gap-carry)/len)
    emit(R)
    carry-=gap;budget--
   }
   carry+=len;prev=Q
  }
 }
 if(budget>0&&carry>gap*.51)emit(prev)
}
function topper(){
 let p=[0,height+23,0]
 tube([0,height-7,0],p,1.9,1.2,gold,4,8)
 if(crown===1){
  for(let i=0;i<6;i++){
   let a=i*TAU/6,P=(x,y)=>[x*cos(a)+y*sin(a),height+23+y*cos(a)-x*sin(a),0]
   tube(p,P(0,23),1.35,1.06,[.67,.91,1],5)
   for(let j of [-1,1])for(let r of [8,14])tube(P(0,r),P(6*j,r+5),1.15,.83,[.72,.91,1],5)
  }
  return
 }
 if(crown===2){
  const edge=j=>{let t=TAU*j/42;return [23*sin(t)**3,height+25+17*cos(t)-7*cos(2*t)-2.8*cos(3*t)-1.42*cos(4*t),0]}
  for(let j=0;j<42;j++)for(let s of [-1,1])for(let v of [edge(j),edge(j+1),[0,height+23,9*s]])vertex(v,[.99,.12+.14*lightLevel,.22],7)
  return
 }
 for(let i=0;i<10;i++){
  const tip=j=>sum(p,[sin(j*TAU/10)*(j%2?10:24),cos(j*TAU/10)*(j%2?10:24),0])
  for(let z of [10,-10])for(let q of [sum(p,[0,0,z]),tip(i),tip(i+1)])vertex(q,mul(gold,(i%2?.85:1.45)+lightLevel),4)
 }
}
let coilScreen=null
function floorCord(){
 // Wind the loose end on the rug. Keep the tray as a handle if it goes out of view.
 let a=orbit
 let z=(1080-(cy-11)*cos(pitch)*zoom/361+sin(pitch)*(cy-11))/(cos(pitch)+zoom*sin(pitch)/361)
 let x=(56-270-shift)*(1080-z*cos(pitch)+(cy-11)*sin(pitch))/zoom
 let k=project([x,11,z],0)[3]
 coilScreen=null
 if(fire||Math.abs(x)>670||Math.abs(z)>680||z<100||k<.7)return
 let center=[x*cos(a)-z*sin(a),11,x*sin(a)+z*cos(a)]
 idx=-2;coilScreen=project(center,a)
 let prev,colors=palettes[tone]
 for(let j=0;j<=(drag?.type==='wire'?32:112);j++){
  let angle=j*TAU/32,r=(39+4*sin(angle*2.25))/k
  let p=sum(center,[r*cos(angle),j*.074,r*sin(angle)])
  if(prev)tube(prev,p,1.46,1.46,[.59,.38,.145],4,5)
  prev=p
  if(j%7===0){
   let col=colors[(j/7)%colors.length],color=col.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
   tube(sum(p,[0,-4,0]),p,2,5,color,5,6);tube(p,sum(p,[0,5,0]),5,2,color,5,6)
   let [u,v]=project(p,a,true);sparks.push([u,v,4,col])
  }
 }
 idx=-1
}
function focalDistance(){
 // Focus on a visible person near the centre, otherwise the fir or the view.
 let [x,y,,k]=project([0,height*.48,0])
 let focus=k>0&&Math.abs(x/walkWidth-.5)<.39&&Math.abs(y/walkHeight-.5)<.39?walkFocal/k:1300
 let best=.34
 for(const {x,y,w,h,depth,b} of guestRects){
  const dx=x/walkWidth-.5,dy=(y-h*.75)/walkHeight-.5
  if(!(depth>0)||w<=0||h<=0||Math.abs(dx)>.49||Math.abs(dy)>.48)continue
  const score=b===selectedGuest ? -1 : Math.hypot(dx,dy)
  if(score<best){best=score;focus=depth}
 }
 return clamp(focus,95,1800)
}
// Keep all input in full canvas coordinates. Use a smaller viewport only
// while navigating, without reallocating the drawing buffer or moving the UI.
let drawW=0,drawH=0,navUntil=0,lastView=null
function sceneViewport(photo){
 const moving=roaming&&lastView&&(Math.abs(lastView.x-eye.x)+Math.abs(lastView.z-eye.z)+Math.abs(lastView.y-eye.y)>1||
 Math.abs(lastView.dir-eye.dir)+Math.abs(lastView.tilt-eye.tilt)+Math.abs(lastView.fov-eye.fov)>.001)
 if(moving||roaming&&fingers.size>1)navUntil=now+.16
 lastView={x:eye.x,y:eye.y,z:eye.z,dir:eye.dir,tilt:eye.tilt,fov:eye.fov}
 const scale=roaming&&!photo&&now<navUntil?Math.min(1,1200/Math.max(stage.width,stage.height)):1
 drawW=Math.round(stage.width*scale);drawH=Math.round(stage.height*scale)
 gl.viewport(0,0,drawW,drawH)
 gl.uniform4f(loc('viewport'),drawW,drawH,walkFocal*drawH/stage.height,eye.door)
}
function render(card,photo=false){
 count=0;idx=-1;F=0;sparks=[];spots=[];glowPass=[]
 topper();for(let b of balls)if(drag?.old!==b)ornament(b)
 const stretching=roaming?[...fingers.values()].find(f=>!f.used&&f.wire)?.wire:null
 strandHits=[];(lampPreview||wires).forEach((w,i)=>{if(drag?.wire!==w&&stretching!==w)garland(w,i)})
 if(drag?.type==='wire')garland(drag)
 if(roaming)for(const f of fingers.values())if(f.mode==='wire'&&!f.used)garland({...f,pins:finishStrand(f)})
 balanceLamps()
 gl.uniform1f(loc('roomView'),1-sceneFocus())
 worldGeometry();previewGift()
 if(!card&&!fire&&!reveal)coilScreen=null
 let opaque=count/11;idx=-1
 for(let lamp of glowPass)lampQuad(...lamp)
 upload(2)
 limbs.forEach((l,j)=>{forces[j*2]=l.bend;forces[j*2+1]=l.sway})
 bindLightGrid()
 gl.uniform1i(loc('upright'),+liveRoom);gl.uniform4f(loc('camera'),eye.x,eye.y,eye.z,+roaming)
 sceneViewport(photo)
 gl.uniform3f(loc('shell'),shellSizes[city][0],shellSizes[city][1],height+23)
 gl.uniform3f(loc('decor'),couchZ,fabric,finish);gl.uniform1f(loc('sofaX'),sofaShift());gl.uniform4f(loc('root'),...offset(),lightLevel,city);
 gl.uniform2fv(loc('bend[0]'),forces);gl.uniform4f(loc('view'),yaw,orbit,pitch,now)
 gl.uniform4f(loc('lens'),zoom,panX,cy,shift);const aim=roaming?[...fingers.values()].find(f=>!f.used&&f.pin)?.pin:drag?.pin
 gl.uniform1f(loc('selected'),aim?paths[aim[0]].id:-9)
 let floorSpots=new Float32Array(4*24)
 let n=0
 function contact(x,z,w,d){if(n<24){floorSpots.set([x,z,w,d],4*n);n++}}
 for(let {s,b} of guestRects){contact(s.x,s.z,b.kind<4?82:59,54);if(s.ground>.1)contact(s.x,s.z-115,91,86)}
 contact(tableX,tableZ,190,105)
 const [rx,rz]=readingCorners[city];contact(rx,rz,116,102)
 gl.uniform2f(loc("readingAt"),rx,rz)
 const [sx,sz,sy]=shellSizes[city];gl.uniform3f(loc("shadeAt"),[-519,-155,-519,-200,0,180,0,-507][city]*sx,[280,280,280,280,0,280,0,267][city]*sy,-962*sz)
 for(let b of gifts){
  let k=1+Math.max(0,parcelState(b).h-support(b.x,b.z))*.009
  let q=parcelState(b);contact(q.x,q.z,58*k,60*k)
 }
 contact(treeX,treeZ,178,151);contact(-532+sofaShift(),couchZ-204,49,51);contact(-287+sofaShift(),couchZ-30,244,113)
 // Keep furniture shadows first when the room is crowded.
 for(let {s,h} of bodyList){
  if(s.seat+s.ground+s.squat+s.walk>.1)continue
  for(let side of [-1,1]){
   const x=side*.069*h,z=.012*h
   contact(s.x+x*cos(s.a)+z*sin(s.a),s.z+z*cos(s.a)-x*sin(s.a),15,23)
  }
 }
 gl.uniform4fv(loc('contact[0]'),floorSpots);gl.uniform1i(loc('shadowCount'),n)
 if(!photo){drawExposure(opaque);return}
 // Reuse a single simulation tick and vertex upload for all four samples.
 // Accumulate directly on the display canvas without another full-size texture.
 const focus=focalDistance(),lens=loc('shutter')
 const taps=[[-.375,-.125],[.125,-.375],[.375,.125],[-.125,.375]]
 g.save()
 try{
  for(let i=0;i<taps.length;i++){
   gl.uniform4f(lens,...taps[i],focus,Math.min(3.4,walkWidth/275))
   g.globalAlpha=1/(i+1)
   drawExposure(opaque)
  }
 }finally{
  gl.uniform4f(lens,0,0,0,0)
  g.restore()
 }
}
function drawExposure(opaque){
 bindPetImages()
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 for(let m of meshes.slice(0,3)){gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m===meshes[2]?opaque:m.n)}
 drawActors()
 if(glowPass.length){
  gl.bindVertexArray(meshes[2].vao);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  gl.drawArrays(gl.TRIANGLES,opaque,glowPass.length*6)
  gl.disable(gl.BLEND);gl.depthMask(true)
 }
 g.drawImage(stage,0,stage.height-drawH,drawW,drawH,0,0,roaming?walkWidth:540,roaming?walkHeight:960)
}
