// Local activity never edits the shared design. Direct gestures interrupt the idle loop.
let chairAt=-50
const rocker=[475,86]
// Walk to the open floor in front. The rendered pelvis then slides back onto the cushion.
function chairFront(){return [rocker[0],rocker[1]+94]}
function chairAvailable(b){
 const [x,z]=chairFront()
 return city>=3&&b.kind<4&&actorClear(x,z,treeClearance())&&
  !guests.some(g=>g!==b&&(guestMotion.get(g.id)?.job==='chair'||guestMotion.get(g.id)?.mount>.03))
}
function sitInRocker(b){
 if(!chairAvailable(b)){toast('摇椅旁需要留些空间');return}
 if(roomId)walkTo(b,...chairFront(),'rocker')
 else if(b.sit||b.pose==='ground'||b.pose==='squat')walkTo(b,...chairFront())
 guestActivity(b,'chair')
 const s=motion(b)
 s.want=chairFront();s.until=now+20
}
function chairPlacement(s,h){
 const amount=s.mount||0
 if(!amount)return [s.x,s.z,0,0]
 const theta=s.rest||0
 const back=.232*Math.sin(1.45)
 const baseZ=rocker[1]-76
 // Cushion top is 104 above the floor. The pelvis sits one thigh radius higher.
 const lift=123-7-(.49-.232*(1-Math.cos(1.45)))*h
 const hipZ=baseZ+12
 const y=123*Math.cos(theta)-12*Math.sin(theta)
 const z=baseZ+123*Math.sin(theta)+12*Math.cos(theta)
 return [s.x+(rocker[0]-s.x)*amount,s.z+(hipZ+back*h-s.z)*amount,
  (lift+y-123)*amount,(z-hipZ)*amount]
}
function pauseLife(s){
 s.direct=false;s.hello=0;s.until=now+9;s.job=null;s.want=null;s.read=s.sip=0;s.rest=0
}
function activity(b,s){
 if(!guests.includes(b))return
 if(s.job==='chair'&&(city<3||!actorClear(...chairFront(),treeClearance())))pauseLife(s)
 if(s.direct&&now<s.until){s.want=s.job==='chair'?chairFront():null;return}
 s.direct=false
 if(s.room!==city){s.room=city;s.outing=null;if(s.job)pauseLife(s)}
 const pet=b.kind>=4
 // In a shared room, preserve the chosen destination between gestures.
 if(roomId&&!pet){
  s.outing=null;s.place=null;s.want=null
  s.job=b.pose==='rocker'?'chair':b.sit?'book':b.pose==='squat'||b.pose==='ground'?null:'coffee'
  if(s.job==='chair')s.want=chairFront()
  return
 }
 if(s.until==null)s.until=now+(pet?.65:1.6)+.37*guests.indexOf(b)
 if(s.lead||drag?.b===b||[...fingers.values()].some(f=>f.b===b)){pauseLife(s);return}
 if(now>s.until){
  let choices=pet?['hearth','watch','home']:b.sit?['book','coffee']:['coffee','watch','chair','book','home']
  let options=choices.filter(k=>k!==s.job&&(k!=='chair'||chairAvailable(b)))
  let job=options[Math.floor(Math.random()*options.length)]
  if(!s.job&&pet)job='watch'
  s.outing=null
  if(job==='watch'||job==='hearth'){
   const side=s.x>0?-1:1
   s.outing=job==='watch'?guestTarget(b,side*(305+guests.indexOf(b)*39),pet?310:-860):guestTarget(b,side*554,-448)
  }
  let seat=seats.find(x=>!guests.some(g=>g!==b&&(g.sit&&g.X===x||guestMotion.get(g.id)?.place===x)))
  if(job==='book'&&!b.sit&&!seat)job='coffee'
  s.place=job==='book'&&!b.sit?seat:null
  s.job=job;s.started=now;s.until=now+8+Math.random()*5
  if(job==='home'&&!pet)s.hello=now+2
 }
 s.want=null
 if(!b.sit){
  if(s.job==='chair')s.want=chairFront()
  if(s.job==='book')s.want=[s.place+sofaShift(),80+couchZ]
  if(s.job==='watch'||s.job==='hearth')s.want=s.outing
 }
}
function animateLife(s,moving){
 const t=now-(s.started||0)
 s.rest=sin(now*1.9)*.053*(s.mount||0)
 s.read=!moving&&s.job==='book'?s.seat:0
 s.sip=!moving&&(s.job==='coffee'||s.job==='chair'&&s.mount>.96)?.15+.85*Math.pow(.5+.5*cos(t*1.35),3):0
}
function rockingChair(){
 const s=bodyList.find(o=>o.s.mount>.001||o.s.job==='chair')?.s
 let angle=s?.rest??.028*sin(now*1.75)+.165*sin((now-chairAt)*3.8)*Math.exp(-(now-chairAt)*.73)
 let wood=[.42,.21,.086],linen=city===4?[.83,.477,.07]:[.73,.51,.32],first=count
 for(let x of [-86,86]){
  for(let i=-7;i<7;i++)tube([x,10+i*i*.52,i*16],[x,10+(i+1)**2*.52,(i+1)*16],6,6,wood,24,8)
  for(let z of [-55,41])tube([x,14,z],[x,143,z],6,5,wood,24,8)
  tube([x,144,-78],[x,144,57],9,9,wood,24,12)
  tube([x,75,-60],[x,274,-99],8,7,wood,24,12)
 }
 for(let i=-5;i<=5;i++)tube([15*i,84,-62],[15*i,261,-94],3.7,4,wood,24,8)
 tube([-91,264,-98],[91,264,-98],12,12,wood,24,14)
 box(0,78,-10,173,14,152,wood,24);box(0,94,-8,162,20,142,linen,25)
 if(city===4){
  for(let j=-4;j<=4;j++)tube([j*18,101,-54],[j*18,246-2*j*j,-86],16,16,linen,6,14)
  for(let x of [-84,84])tube([x,141,-59],[x,141,48],19,19,linen,6,18)
 }
 for(let i=first;i<count;i+=11){
  let y=buffer[i+1],z=buffer[i+2]
  buffer[i]+=rocker[0];buffer[i+1]=cos(angle)*y-sin(angle)*z
  buffer[i+2]=rocker[1]-76+sin(angle)*y+cos(angle)*z
 }
}
// Build one open book in actor units. Spine, pages and cover share a rigid frame.
function readingMesh(){
 const start=count
 const wine=[.32,.048,.035],paper=[.94,.84,.66],ink=[.37,.27,.19]
 for(const side of [-1,1]){
  const point=(x,y,z)=>[side*x,y,z-.021*x/.115]
  function panel(x1,x2,y1,y2,z,c){
   quad(point(x1,y1,z),point(x2,y1,z),point(x2,y2,z),point(x1,y2,z),c,24)
  }
  panel(0,.118,-.076,.076,.009,wine)
  panel(0,.114,-.073,.073,-.004,paper)
  for(let y of [-.073,.073])quad(point(0,y,-.004),point(.114,y,-.004),point(.114,y,.009),point(0,y,.009),paper,24)
  quad(point(.114,-.073,-.004),point(.114,.073,-.004),point(.114,.073,.009),point(.114,-.073,.009),paper,24)
  for(let j=0;j<13;j++){
   const y=.053-j*.009
   panel(.014,j%5===4?.073:.099,y,y+.001,-.005,ink)
  }
  for(let y of [-.066,.066])panel(.006,.111,y,y+.002,.010,[.83,.57,.23])
 }
 tube([0,-.077,.004],[0,.077,.004],.007,.007,wine,24,10)
 for(let i=start;i<count;i+=11)buffer[i+4]=-9
}
// Articulated companion built in local coordinates. Fur palettes are saved, source photos stay local.
function companion(b,s,H){
 let cat=b.kind===4,fur=b.fur?.length===6?b.fur:(cat?[.71,.43,.22,.94,.79,.59]:[.86,.59,.34,1,.86,.67])
 let dark=fur.slice(0,3),light=fur.slice(3),a=s.a,k=H/117
 let step=(s.stride||0)*1.9,m=s.walk,v=s.curl||0,t=now+.011*s.x
 let head=91+6*v+1.7*sin(t*2.3)+m*3*cos(step*2),z=40-26*v
 let yaw=.22*sin(t*1.2)+s.look*.3
 function pt(x,y,d){return [s.x+k*(x*cos(a)+d*sin(a)),7+k*y,s.z+k*(d*cos(a)-x*sin(a))]}
 function part(x,y,d,W,h,L,color,face=false){
  function sample(i,j){
   let u=i*Math.PI/11-1.5707963,r=j*TAU/18
   let X=x+W*cos(u)*sin(r),Y=y+h*sin(u),Z=d+L*cos(u)*cos(r)
   return face?pt(X*cos(yaw)+Z*sin(yaw),head+Y,z+Z*cos(yaw)-X*sin(yaw)):pt(X,Y,Z)
  }
  for(let i=0;i<11;i++)for(let j=0;j<18;j++)quad(sample(i,j),sample(i+1,j),sample(i+1,j+1),sample(i,j+1),mul(color,.65+i*.045),39)
 }
 part(0,57-21*v,-12,25,28,49-12*v,dark)
 part(0,64,22-13*v,24,33,23,light)
 for(let side of [-1,1]){
  for(let sign of [-1,1]){
   let swing=sin(step)*side*sign*m,y=Math.max(0,swing)*13,x=side*14
   let d=sign>0?27-4*v:-39+26*v
   let knee=pt(x,27+y*.6,d+10*swing-sign*5)
   tube(pt(x,52-(sign<0?23*v:0),d),knee,12,7,sign>0?light:dark,39,12)
   tube(knee,pt(x,6+y,d+18*swing),7,5.5,light,39,12)
   part(x,6+y,d+5+18*swing,8,6,12,light)
   if(sign<0)part(x,36-17*v,d,12,18,19,dark)
  }
 }
 let prev=pt(0,57-21*v,-45)
 for(let i=1;i<=9;i++){
  let q=i/9,next=pt(q*(v*42+sin(t*(cat?2:6)+q)*21),57-21*v+q*(cat?53:24)+q*7*sin(t*3),-45-49*q+q*q*(cat?36:4))
  tube(prev,next,8-q*4,7.5-q*4,dark,39,8);prev=next
 }
 // Sculpt a single tapered head. Wrap the original pet portraits over the
 // muzzle, cheeks and brow; use coat colour on the rear hemisphere.
 const nod=clamp((roaming?eye.y:cy)-head,0,330)*.00155+.085*sin(t*.88)
 const skull=(x,y,d)=>{let f=d*cos(nod)-y*sin(nod);return pt(x*cos(yaw)+f*sin(yaw),head+cos(nod)*y+d*sin(nod),z+f*cos(yaw)-x*sin(yaw))}
 const blink=Math.max(0,1-Math.abs((t%4.4)-2)*11)
 const w=cat?24:25
 function headV(i,j){
  const phi=(i/24-.5)*Math.PI,a=j*TAU/36,front=cos(a)
  let y=24*sin(phi),x=w*cos(phi)*sin(a)*(1-.16*Math.max(0,-sin(phi)))
  const snout=Math.exp(-x*x/138-(y+5)*(y+5)/90)
  const d=21*cos(phi)*front+(cat?5:9)*snout*Math.max(0,front)
  let u=x*(cat?2.03:2.18),v=(5-y)*(cat?2.02:2.18)
  v+=Math.sign(v)*blink*5*Math.exp(-v*v/42)*Math.exp(-((Math.abs(x)-9)**2)/27)
  let turn=cat?-.348:.30
  const U=((cat?226:473)+u*cos(turn)-v*sin(turn))/705
  const V=((cat?76:50)+v*cos(turn)+u*sin(turn))/352.5
  if(b.mapped&&faces.has(b.face)){
   const n=guests.indexOf(b)
   vertex(skull(x,y,d),mul(dark,.81+.16*sin(phi)+.09*front),49,(n%4+.5+x/56)/4,(Math.floor(n/4)+.5-y/56)/3,front)
  }else vertex(skull(x,y,d),mul(dark,.81+.16*sin(phi)+.09*front),cat?19:8,U,front<0?-Math.abs(V):V)
 }
 for(let i=0;i<24;i++)for(let j=0;j<36;j++){
  headV(i,j);headV(i+1,j);headV(i+1,j+1);headV(i,j);headV(i+1,j+1);headV(i,j+1)
 }
 for(let r of [-1,1]){
  if(cat){
   tube(skull(r*13,13,-2),skull(r*21,32,-4),10,.7,dark,39,15)
   for(const p of [skull(r*9,17,6),skull(r*20,30,-2),skull(r*21,12,6)])vertex(p,[.54,.30,.245],39)
   for(let j=0;j<4;j++)tube(skull(r*8,-6-j,23),skull(r*(24+j*2),-7-j*2,21),.24,.07,[.79,.70,.58],39,3)
  }else part(r*23,-5,-2,9,21,13,mul(dark,.69),true)
 }
 tube(pt(0,head-26,z-4),pt(0,head-21,z-4),22,21,[.38,.04,.025],24,20)
 part(0,-26,19,3.3,4,2,gold,true)
}
async function petPalette(im,cat){
 const path=visionBase
 const {ImageSegmenter,FilesetResolver}=await import(path+'/vision_bundle.mjs')
 const net=await ImageSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(path+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/deeplab_v3/float32/1/deeplab_v3.tflite'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false})
 let result
 try{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=384
  const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0,384,384)
  result=net.segment(canvas)
  const mask=result.categoryMask,labels=mask.getAsUint8Array(),pixels=ctx.getImageData(0,0,384,384).data,samples=[]
  for(let i=0;i<labels.length;i+=4)if(labels[i]===(cat?8:12)){
   let at=(Math.floor(i/mask.width*384/mask.height)*384+Math.floor(i%mask.width*384/mask.width))*4
   samples.push([pixels[at],pixels[at+1],pixels[at+2]])
  }
  if(samples.length<60)throw Error('small')
  const l=c=>c[0]+c[1]+c[2];samples.sort((a,b)=>l(a)-l(b))
  const fur=[.36,.81].flatMap(q=>samples[Math.floor(q*samples.length)].map(a=>a/255))
  let minX=1,minY=1,maxX=0,maxY=0
  for(let i=0;i<labels.length;i++)if(labels[i]===(cat?8:12)){
   const x=(i%mask.width)/mask.width,y=Math.floor(i/mask.width)/mask.height
   minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)
  }
  return {fur,points:[.22,.49,.68].map(t=>[(minX+maxX)/2,minY+(maxY-minY)*t])}
 }finally{result?.close();net.close()}
}
