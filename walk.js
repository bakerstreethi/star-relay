let roaming=false,previousView=null,walkWidth=540,walkHeight=960,walkFocal=590,panX=0
const eye={x:0,y:310,z:1030,dir:0,tilt:.08,fov:1,velocityX:0,velocityZ:0,step:0,goal:null,door:0}
const fingers=new Map(),keys=new Set()
let heightUntil=-1,pinchWalk=null,teachUntil=0,firstVisit=true
function resizeEditor(){
 let width=Math.max(1080,Math.min(1260,Math.ceil((canvas.clientWidth||360)*(window.devicePixelRatio||1)/9)*9))
 canvas.width=stage.width=width
 canvas.height=stage.height=width/9*16
 g.setTransform(width/540,0,0,width/540,0,0)
 g.imageSmoothingQuality='high'
 gl.viewport(0,0,stage.width,stage.height)
}
function resizeWalk(){
 if(!roaming)return
 const box=$('main').getBoundingClientRect()
 let ratio=Math.min(liveRoom?3.5:3,Math.max(liveRoom?810/Math.min(box.width,box.height):0,window.devicePixelRatio||1),1920/Math.max(box.width,box.height))
 walkWidth=Math.round(box.width*ratio);walkHeight=Math.round(box.height*ratio)
 if(!walkWidth||!walkHeight)return
 canvas.width=stage.width=walkWidth;canvas.height=stage.height=walkHeight
 gl.viewport(0,0,walkWidth,walkHeight)
 measureShelf()
 walkFocal=Math.max(walkHeight*.64,walkWidth*.49)*eye.fov
}
function stopWalking(){
 for(let f of fingers.values())if(f.gift){dropParcel(f.gift);[f.gift.x,f.gift.z]=f.origin}
 pull=null;eye.goal=null;keys.clear();for(let f of fingers.values())if(f.mode==="person")releasePerson(f,true);fingers.clear();pinchWalk=null;eye.velocityX=eye.velocityZ=0
}
function homeWalk(){
 stopWalking();Object.assign(eye,{base:315,stance:315,x:0,z:city===4?835:1020,y:315,dir:0,tilt:.075,step:0,fov:1,door:0})
 resizeWalk()
}
let freeWalk=false,liveRoom=false,full=false
function startRoom(){
 liveRoom=roaming=true
 previousView={panX,yaw,orbit,pitch,cy,shift,zoom,fire,wide}
 homeWalk();frameLiveTree()
}
function frameLiveTree(){
 if(!liveRoom)return
 stopWalking()
 const distance=clamp(height*1.53,720,1040)
 eye.x=treeX;eye.z=Math.min(city===4?794:1070*shellSizes[city][1],treeZ+distance)
 ensureWalkSpace()
 const depth=Math.max(240,D(eye.x-treeX,eye.z-treeZ))
 eye.dir=Math.atan2(treeX-eye.x,eye.z-treeZ)
 eye.base=eye.stance=eye.y=height*.5+14
 eye.tilt=Math.atan2(height*.092,depth)
 eye.fov=clamp(.54*depth/(height+50)/.64,.41,1.52)
 previousView.yaw=yaw-orbit;previousView.orbit=0
 resizeWalk();walkStep(0)
}
// A single opening composition on room change. All gestures remain active.
function roomArrival(){
 if(!liveRoom)return
 const [x,z,dir,tilt,fov]=({
  0:[0,1080,.078,.064,1.08],1:[-222,953,.327,.073,.94],
  3:[-398,1064,.26,.049,1.04],4:[-111,733,.32,.058,.707],
  5:[264,1080,-.394,-.087,.856],6:[-249,819,.375,.065,.87],7:[-106,884,.20,.055,.91]
 })[city]||[0,1030,0,.065,.95]
 if(Math.abs(treeX)>280||treeZ>150)return
 // Leave space for the tree's widest branches in narrow portrait frames.
 const framing=Math.min(1,560/height,232/treeWidths[style])
 Object.assign(eye,{x,z,dir,tilt,fov:fov*framing,base:292,stance:292,y:292})
 ensureWalkSpace();resizeWalk();walkStep(0)
}
function toggleScreen(on){
 if(!liveRoom||full===on)return
 if(!on&&lastTap&&now-lastTap.at<.36)eye.goal=null
 full=on;walkTray=false;lastTap=null
 const main=$('main')
 if(on){
  main.classList.add('tour')
  if(firstVisit)teachUntil=now+3.5
  firstVisit=false
  try{main.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})}catch{}
 }else{
  main.classList.remove('tour');teachUntil=0
  if(document.fullscreenElement===main)document.exitFullscreen?.().catch(()=>{})
 }
 resizeWalk()
}
function shelfOpen(){return walkTray||liveRoom&&!full&&!selectedGuest&&!reveal}
function baseHandle(){
 const [x,y,,k]=project([0,30,0])
 return [x,y+20*walkScale(),k]
}
function restoreMove(f){
 if(f.before){if(f.moved)install(f.before);f.before=null}
}
function enterWalk(free=false,preview=false){
 if(!ready||roaming||dlg.open||reveal||drag)return
 freeWalk=free===true
 previousView={panX,yaw,orbit,pitch,cy,shift,zoom,fire,wide}
 spin=0;roaming=true;musicOn();fire=false
 $('main').classList.add('tour')
 homeWalk();walkTray=false;lastTap=null
 if(freeWalk){
  eye.x=clamp(panX,-680,680);eye.z=city===4?835:1020
 }else{
 // Match the editor camera and crop the sides to the actual phone aspect.
 let d=1080*cos(pitch)
 let [ax,az]=rotation(panX-shift*1080/zoom,d,-orbit)
 eye.x=clamp(ax,-947,947);eye.z=clamp(az,-834,1110)
 eye.dir=orbit;eye.tilt=clamp(pitch,-.14,.14)
 // Keep the horizontal framing without inheriting the editor crane height.
 eye.fov=clamp(zoom/(960*.64),.78,3.4)
 if(city===4){eye.x=clamp(eye.x,-733,733);eye.z=clamp(eye.z,-498,913);eye.fov*=.87}
 if(!wide&&yaw===0&&orbit===0&&treeX===0&&treeZ===0&&Math.abs(zoom-480*1080/(height+50))<.1&&Math.abs(cy-height*.5-21)<.1&&panX===0&&shift===0){
  eye.z=Math.min(city===4?908:1080,817*height/560);eye.base=eye.stance=height*.5+8;eye.tilt=.07;eye.fov=Math.min(1,walkWidth/walkHeight*2.1)
 }
 resizeWalk()
 }
 ensureWalkSpace()
 teachUntil=firstVisit?now+5:0;firstVisit=false
 walkStep(0)
 room(city);upload(0)
 if(!preview)try{let r=$('main').requestFullscreen?.({navigationUI:'hide'});r?.catch(()=>{})}catch{}
 canvas.focus({preventScroll:true})
}
function exitWalk(){
 if(liveRoom){toggleScreen(false);return}
 if(!roaming)return
 roaming=false;lastTap=null;stopWalking();$('main').classList.remove('tour');openBox=reveal=null
 if(document.fullscreenElement===$('main'))document.exitFullscreen?.().catch(()=>{})
 ;({yaw,orbit,pitch,cy,shift,zoom,fire,wide}=previousView)
 resizeEditor()
 room(city);upload(0);refresh()
}
// Resolve the sight line against the actual glass openings before the
// floor behind them. A tap on a solid wall must not target another pane.
function walkToGlass(x,y){
 const u=(x-walkWidth*.5)/walkFocal,v=(y-walkHeight*.5)/walkFocal
 const [dx,dz]=rotation(u,(liveRoom?-1:v*sin(eye.tilt)-cos(eye.tilt)),-eye.dir)
 const down=(liveRoom?Math.tan(eye.tilt)+v:sin(eye.tilt)+v*cos(eye.tilt)),cottage=city===4
 const [sx,sz]=shellSizes[city]
 const front=dz<-.001?((cottage?-781:-1010)*sz-eye.z)/dz:Infinity
 const side=Math.abs(dx)>.001?((cottage?-879:Math.sign(dx)*1090)*sx-eye.x)/dx:Infinity
 const atFront=front<side||cottage&&dx>0,t=atFront?front:side
 if(!Number.isFinite(t)||t<=0)return false
 const h=eye.y-t*down,X=(eye.x+t*dx)/sx,Z=(eye.z+t*dz)/sz
 if(h<10||h>1000||Z>1250)return false
 let target
 if(city===7&&(atFront?X>288||h>1015-.34*Math.abs(X):dx>0||Z>387||h>628))return false
 if(atFront){
  if(cottage&&(X< -612||X> -18||h<188||h>549))return false
  if(city===6&&(X< -690||X>270||h<161||h>660))return false
  if((city===0||city===2)&&X>310)return false
  target=cottage?[clamp(X,-590,-46),-489]:[clamp(X,-896,885),-809]
 }else{
  if(city===6||dx>0&&city!==3&&city!==5)return false
  if(cottage&&(Z< -105||Z>429||h<188||h>549))return false
  target=cottage?[-711,clamp(Z,-80,405)]:[Math.sign(dx)*906,clamp(Z,-739,940)]
 }
 aimForFloor(target[0]*sx,target[1]*sz)
 if(liveRoom&&eye.goal){
  let end=eye.goal
  while(end.next)end=end.next
  end.pane=atFront?0:Math.sign(dx)*Math.PI/2
 }
 return true
}
function setLens(value){
 eye.fov=clamp(value,liveRoom?.32:.51,3.4)
 walkFocal=Math.max(walkHeight*.64,walkWidth*.49)*eye.fov
}
// A close-up can come from walking, from focal length, or both.
// Spend the wide end of a pinch on distance before stretching the perspective.
function userZoom(ratio,h){
 if(!(ratio>0&&Number.isFinite(ratio)))return
 eye.goal=null;eye.velocityX=eye.velocityZ=0
 let target=eye.fov*ratio
 const [sx,z]=rotation(treeX-eye.x,treeZ-eye.z,eye.dir),depth=-z
 if(h&&ratio>1.001)h.reframe=false
 const centred=depth>0&&Math.abs(sx)<depth*.72
 // At a side angle the tree may be behind us. Back up along the
 // viewing axis, without steering towards it or crossing furniture.
 if(liveRoom&&ratio<1&&target<.45&&(!centred||depth>=850)){
  const focus=clamp(h?.distance||430,220,700)
  const retreat=Math.min(650,focus*(Math.min(eye.fov,.45)/target-1))
  let moved=0
  while(moved<retreat){
   const step=Math.min(9,retreat-moved),x=eye.x-sin(eye.dir)*step,z=eye.z+cos(eye.dir)*step
   if(!canStand(x,z))break
   eye.x=x;eye.z=z;moved+=step
  }
  target*=1+moved/focus
 }
 if(liveRoom&&ratio<1&&target<.95&&centred&&depth<850){
  const limit=Math.min(850,depth*Math.min(eye.fov,.95)/target)
  let d=0
  while(d<limit-depth){
   const step=Math.min(10,limit-depth-d)
   const x=eye.x-sin(eye.dir)*step,Z=eye.z+cos(eye.dir)*step
   if(!canStand(x,Z))break
   eye.x=x;eye.z=Z;d+=step
  }
  target*=(depth+d)/depth
  if(d){
   const k=Math.min(1,d/Math.max(1,850-depth))
   eye.stance+=(height*.5+14-eye.stance)*k
   eye.tilt+=(Math.atan2(height*.092,depth+d)-eye.tilt)*k
  }
  // No room behind the viewer. Finish a deliberate pinch from a safe tree view.
  if(h&&target<.32&&depth+d<height*.58)h.reframe=true
 }
 setLens(target)
 if(liveRoom&&ratio<1&&centred&&Math.abs(sx)*walkFocal/depth<walkWidth*.45){
  const dist=-rotation(treeX-eye.x,treeZ-eye.z,eye.dir)[1]
  const bottom=full?walkHeight*.945:shelfCenter()-85*walkScale()
  const top=full?walkHeight*.045:walkHeight*.164
  const k=walkFocal/dist,mid=walkHeight/2
  const yTop=mid+(eye.stance-height-50)*k
  const yBase=mid+eye.stance*k
  // Correct framing only once the whole fir fits between the toolbars.
  if(yBase-yTop<=bottom-top){
   const shift=clamp(walkFocal*Math.tan(eye.tilt),yBase-bottom,yTop-top)
   eye.tilt=clamp(Math.atan(shift/walkFocal),-.42,.52)
  }else if(h&&target<.32)h.reframe=true
 }
}
function finishZoom(h){
 if(!liveRoom||!h)return
 if(h.atLimit&&h.span<h.startSpan*.78&&eye.fov<=.321&&D(eye.x-h.startX,eye.z-h.startZ)<2){
  roomOverview()
 }else if(h.reframe)frameLiveTree()
}
function roomOverview(){
 if(!ready||!liveRoom||dlg.open)return
 interruptLens();stopWalking()
 // Include the sofa and tree even when the player has moved either.
 const cx=clamp((treeX-300+sofaShift())*.5,-600,600),cz=(treeZ+couchZ)*.5
 const [sx,sz]=shellSizes[city]
 let best=null
 for(const row of [1100,990,875,770,660,540,415,290,160,0,-180,-360,-540,-720]){
  const z=Math.min(row*sz,city===7?855:city===4?907*sz:1140)
  for(let i=-9;i<=9;i++){
   const x=i*95*sx
   if(!canStand(x,z))continue
   const dir=Math.atan2(cx-x,z-cz)
   const [tx,tz]=rotation(treeX-x,treeZ-z,dir)
   const [ax,az]=rotation(sofaShift()-300-x,couchZ-z,dir)
   if(Math.max(tz,az)>=-150)continue
   const scale=Math.max(walkHeight*.64,walkWidth*.49)
   const fit=Math.min(.86,walkWidth*.45/scale*Math.min(-tz/(Math.abs(tx)+treeWidths[style]),-az/(Math.abs(ax)+240)),.5*walkHeight*(-tz)/scale/(height+55))
   const score=fit-.11*Math.abs(dir)+.00012*z
   if(!best||score>best.score)best={score,x,z,dir,fit}
  }
 }
 if(!best){frameLiveTree();setLens(eye.fov*.75);return}
 const y=height*.5+16
 Object.assign(eye,{x:best.x,z:best.z,dir:best.dir,tilt:.045,base:y,y,stance:y,step:0})
 setLens(best.fit);walkStep(0)
}
function cameraRadius(){
 return liveRoom?treeClearance()+(city===4?-67:32):treeClearance()-(city===4?106:32)
}
function aimForFloor(x,z){
 if(liveRoom&&D(x-treeX,z-treeZ)<cameraRadius()){
  const r=(cameraRadius()+70)/Math.max(1,D(eye.x-treeX,eye.z-treeZ))
  if(r>=1)return
  x=treeX+(eye.x-treeX)*r;z=treeZ+(eye.z-treeZ)*r
 }
 eye.goal=destination(x,z)
 let last=eye.goal
 while(last?.next)last=last.next
 footfall=last?{x:last.x,z:last.z,at:now}:null
}
$('#enter').onclick=()=>toggleScreen(true)
window.addEventListener('resize',()=>{if(roaming)resizeWalk();else if(ready)resizeEditor()})
document.addEventListener('fullscreenchange',()=>{if(full&&!document.fullscreenElement)toggleScreen(false);else resizeWalk()})
window.addEventListener('keydown',e=>{
 if(!roaming)return
 if(e.code==='Escape'){exitWalk();return}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);guard(e);eye.goal=null}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',stopWalking)
function walkPoint(e){
 let q=canvas.getBoundingClientRect()
 return [(e.clientX-q.left)*walkWidth/q.width,(e.clientY-q.top)*walkHeight/q.height]
}
let footfall=null,lastTap=null,walkFlash=-5,walkTray=false
function walkScale(){return Math.min(walkWidth/540,walkHeight/650)}
let shelfInset=0
function measureShelf(){
 const frame=canvas.getBoundingClientRect?.(),bar=$('footer')?.getBoundingClientRect?.()
 const css=frame?.height||844
 const free=bar?.height>0?frame.top+css-bar.top:62
 shelfInset=(free+10)*walkHeight/css
}
function shelfCenter(){return walkHeight-shelfInset-43*walkScale()}
function trayXY(x,y){let k=walkScale();return [270+(x-walkWidth/2)/k,Y+(y-shelfCenter())/k]}

// Native touch lists include contacts on both the 3D canvas and the floating UI.
// A pinch owns the whole gesture until all fingers lift, even after a pointercancel.
let touchLens=null,ignorePinchClick=0
function lensStart(){
 const held=[...fingers.keys()]
 for(let pointerId of held)walkUp({type:'pointercancel',pointerId})
 pinchWalk=null;lastTap=null;treeTap=null;footfall=null;eye.goal=null
 eye.velocityX=eye.velocityZ=0
}
// A phone sends both Touch and Pointer events. Only one stream may own a drag.
let treeTap=null,singleTouch=null
function nativePointer(e){return liveRoom&&e.pointerType==='touch'&&(singleTouch!==null||touchLens)}
function surfaceTouch(t,type){
 return {type,pointerId:'screen',clientX:t.clientX,clientY:t.clientY}
}
// Use screen-space translation, scale and signed twist independently.
function pairStart(x,y,span,angle){
 const [side,depth]=rotation(treeX-eye.x,treeZ-eye.z,eye.dir)
 const distance=depth<0&&Math.abs(side)<-depth*.35?-depth:430
 return {x,y,startSpan:span,atLimit:eye.fov<=.321,startX:eye.x,startZ:eye.z,span:Math.max(8,span),angle,at:now,distance:clamp(distance,220,1050)}
}
function trackPair(h,x,y,r,angle){
 const span=Math.max(8,r)
 let turn=Math.atan2(sin(angle-h.angle),cos(angle-h.angle))
 let dx=x-h.x,dy=y-h.y
 if(!h.twisting&&Math.abs(turn)>.045)h.twisting=true
 if(!h.scaling&&Math.abs(span-h.span)>Math.max(2,h.span*.015))h.scaling=true
 if(!h.panning&&D(dx,dy)>5)h.panning=true
 if(!h.twisting&&!h.scaling&&!h.panning)return
 h.kind='transform'
 if(h.scaling){
  userZoom(span/h.span,h)
  h.span=span
 }
 // Close fingertips can cross or wobble. Do not turn the room around.
 if(span<28){
  h.x=x;h.y=y;h.angle=angle
  return
 }
 if(!h.twisting)turn=0
 else h.angle=angle
 if(!h.panning)dx=dy=0
 else {h.x=x;h.y=y}
 const screenUnit=walkHeight/(canvas.getBoundingClientRect().height*walkFocal)
 const gain=h.distance*screenUnit
 const fromX=eye.x,fromZ=eye.z
 // Keep the horizon level even if the orbit meets a wall.
 const n=Math.max(1,Math.ceil((Math.abs(turn)*h.distance+Math.abs(dx*gain))/12))
 for(let i=0;i<n;i++){
  const old=eye.dir
  eye.dir-=turn/n
  const u=h.distance*(sin(old)-sin(eye.dir))-dx*gain*cos(eye.dir)/n
  const v=h.distance*(cos(eye.dir)-cos(old))-dx*gain*sin(eye.dir)/n
  if(canStand(eye.x+u,eye.z+v)){eye.x+=u;eye.z+=v}
  else if(canStand(eye.x+u,eye.z))eye.x+=u
  else if(canStand(eye.x,eye.z+v))eye.z+=v
 }
 // The upright projection shifts the horizon by focal * tan(tilt).
 // Pan by exactly the finger delta. Only use height beyond the pitch limits.
 if(dy){
  const desired=Math.tan(eye.tilt)-dy*screenUnit
  eye.tilt=clamp(Math.atan(desired),-.42,.52)
  const remaining=Math.tan(eye.tilt)-desired
  if(Math.abs(remaining)>1e-6)eye.stance=clamp(eye.stance+remaining*h.distance,155,415)
 }
 // When furniture blocks a sidestep, follow the remaining drag by turning.
 if(dx&&!turn){
  const moved=(eye.x-fromX)*cos(eye.dir)+(eye.z-fromZ)*sin(eye.dir)
  const residual=dx*screenUnit+moved/h.distance
  if(Math.abs(residual)>.00001)eye.dir-=Math.atan(residual)
 }
}
function lensTouch(e){
 if(!liveRoom||dlg.open||!ready)return
 const points=e.touches
 if(e.type==='touchstart'&&points.length===1){
  if(touchLens||singleTouch!==null)interruptLens()
  if(e.target!==canvas)return
  guard(e)
  singleTouch=points[0].identifier
  const held=fingers.size===1&&fingers.values().next().value
  if(held&&held.touch){
   fingers.clear()
   fingers.set('screen',held)
  }else{
   if(fingers.size)lensStart()
   walkDown(surfaceTouch(points[0],'pointerdown'))
  }
  return
 }
 if(points.length<2&&!touchLens){
  if(singleTouch===null)return
  guard(e)
  if(points.length)walkMove(surfaceTouch(points[0],'pointermove'))
  else{
   singleTouch=null
   const end=e.changedTouches?.[0]
   if(end&&e.type==='touchend')walkMove(surfaceTouch(end,'pointermove'))
   walkUp({pointerId:'screen',type:e.type==='touchend'?'pointerup':'pointercancel'})
  }
  return
 }
 guard(e)
 if(points.length<2){
  if(!points.length){
   if(e.type!=='touchcancel'&&!touchLens.kind&&now-touchLens.at<.32){eye.tilt=0;eye.stance=315}
   const done=touchLens
   touchLens=null;ignorePinchClick=Date.now()+200
   if(e.type!=='touchcancel')finishZoom(done)
  }else touchLens.waiting=true
  return
 }
 const swapped=points[0].identifier>points[1].identifier
 const a=points[swapped?1:0],b=points[swapped?0:1]
 const angle=Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX)
 const span=Math.max(8,D(a.clientX-b.clientX,a.clientY-b.clientY))
 const x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2
 if(!touchLens||touchLens.waiting){
  singleTouch=null;lensStart()
  touchLens=pairStart(x,y,span,angle)
 }else trackPair(touchLens,x,y,span,angle)
}
for(const name of ['touchstart','touchmove','touchend','touchcancel'])
 document.addEventListener(name,lensTouch,{capture:true,passive:false})
document.addEventListener('click',e=>{
 if(!dlg.open&&(touchLens||Date.now()<ignorePinchClick)&&e.detail){
  e.preventDefault();e.stopImmediatePropagation()
 }
},true)
let safariZoom=0
for(const name of ['gesturestart','gesturechange','gestureend']){
 document.addEventListener(name,e=>{
  if(!liveRoom||dlg.open)return
  guard(e)
  if(name==='gestureend'){safariZoom=0;return}
  if(touchLens||pinchWalk||!Number.isFinite(e.scale)||e.scale<=0)return
  if(name==='gesturestart'||!safariZoom){lensStart();safariZoom=1}
  userZoom(e.scale/safariZoom);safariZoom=e.scale
 },{capture:true,passive:false})
}
function interruptLens(){
 if(liveRoom)lensStart()
 touchLens=null;singleTouch=null;safariZoom=0
}
window.addEventListener('blur',interruptLens)
document.addEventListener('visibilitychange',interruptLens)
function walkDown(e){
 guard(e)
 if(touchLens||fingers.size>=2||dlg.open||uploadBusy||failedRoom)return
 musicOn()
 let [x,y]=walkPoint(e),unit=walkScale()
 if(!fingers.size&&full&&lastTap&&now-lastTap.at<.36&&D(x-lastTap.x,y-lastTap.y)<52*unit){toggleScreen(false);return}
 if(e.pointerId!=='screen'&&e.pointerType!=='touch')try{canvas.setPointerCapture(e.pointerId)}catch{}
 let f={x,y,x0:x,y0:y,born:now,mode:'look',touch:e.pointerType==='touch'}
 fingers.set(e.pointerId,f)
 if(fingers.size===2){
  let [a,b]=fingers.values()
  if(!liveRoom&&a.joystick&&a.moved){b.mode='aim';return}
  if(a.branch)releaseTwig(a,true)
  restoreMove(a)
  if(a.mode==='person')releasePerson(a,true)
  pinchWalk={r:Math.max(1,D(a.x-b.x,a.y-b.y)),z:eye.fov,base:eye.stance,
   ay:a.y,by:b.y,ax:a.x,bx:b.x,tap:!a.moved,born:now}
  lastTap=null;a.used=b.used=true;eye.goal=null;eye.velocityX=eye.velocityZ=0;footfall=null;return
 }
 const tail=wires.at(-1)
 if(liveRoom&&tail?.pins.length){
  const [u,v,z,k]=project(onSurface(tail.pins.at(-1)))
  if(k>0&&z>=-48&&D(u-x,v-y)<24*unit){
   Object.assign(f,{mode:'wire',wire:tail,pins:tail.pins.slice(),...strandSettings(),gap:tail.gap??26,sag:tail.sag??.13});return
  }
 }
 let [u,v]=trayXY(x,y)
 if(shelfOpen()&&Math.abs(v-Y)<=44&&u>=12&&u<=528){
  if(u<88){Object.assign(f,{mode:'wire',pins:[],...strandSettings()})}
  else if(u<155||u>=465){f.mode='page';f.step=u<155?-1:1}
  else{
   let o=slot(u<251?0:u<363?1:2)
   if(o.i!=null){f.mode='new';f.item=o}
   else{f.mode='upload'}
  }
  return
 }
 if(walkTray){walkTray=false;f.used=true;return}
 // Leave a thumb-sized strip of floor free even in a crowded room.
 if(!liveRoom&&y>walkHeight-42*unit){f.mode='edge';return}
 if(liveRoom&&!selectedGuest){
  const [u,v,k]=baseHandle()
  if(k>0&&D((u-x)*.68,v-y)<35*unit){
   let [a,b]=project([0,7,0])
   Object.assign(f,{mode:'root',before:snapshot(),grab:[a-x,b-y]});eye.goal=null;return
  }
 }
 if(!liveRoom&&y>walkHeight*.57&&x<walkWidth*.29){f.joystick=true;return}
 let person=personAt(x,y)
 if(person){
  f.mode='person';eye.goal=null;eye.velocityX=eye.velocityZ=0
  gripPerson(f,person);return
 }
 const hit=liveRoom?seatAt(x,y):null
 const parcel=giftHits.filter(o=>D(o.x-x,o.y-y)<o.r).sort((a,b)=>a.depth-b.depth)[0]
 if(parcel&&(!hit||parcel.depth-55<hit.depth||hit.key==='table'&&onTable(parcel.b.x,parcel.b.z))){
  const b=parcel.b,[u,v]=world([b.x,7+support(b.x,b.z),b.z])
  Object.assign(f,{mode:'gift',gift:b,origin:[b.x,b.z],anchor:[u-x,v-y]})
  eye.goal=null;return
 }
 if(hit&&selectedGuest?.kind<4){Object.assign(f,hit,{mode:'seatTarget'});return}
 function grabObject(){
  eye.goal=null;eye.velocityX=eye.velocityZ=0
  if(hit.key==='rock')f.mode='rock'
  else Object.assign(f,furnitureAt(x,y,hit),{mode:'furniture',before:snapshot()})
 }
 const treeDepth=walkFocal/project([0,0,0])[3]
 if(hit&&(treeDepth<=0||hit.depth<treeDepth-55)){grabObject();return}
 let [a,b,,k]=project([0,height+23,0])
 if(k>0&&D(x-a,y-b)<Math.max(35*unit,k*29)){f.mode='star';return}
 let best=Infinity
 for(let ball of balls)if(ball.c){
  let [X,Y,Z,K]=project(ball.c),d=D(X-x,Y-y)
  if(Z>=-10&&K>0&&d<Math.max(19*unit,22*K)&&d<best){best=d;f.ball=ball;f.mode='ornament'}
 }
 if(f.ball)return
 if(liveRoom&&!selectedGuest){
  let limit=17*unit
  for(const p of strandHits){
   const d=D(p.x-x,p.y-y)
   if(d<limit){limit=d;f.strand=p.index}
  }
 }
 let [tx,ty,,scale]=project([0,0,0])
 if(k>0&&scale>0&&y>b&&y<ty){
  let p=(y-b)/(ty-b)
  if(Math.abs(x-a-(tx-a)*p)<scale*(24+Math.max(...limbs.map(l=>l.R))*p**.77)){f.mode='tree';return}
 }
 if(hit){delete f.strand;grabObject();return}
 if(x>walkWidth*.91&&y<walkHeight*.52)f.mode='aim'
}
// A stroke starts where the finger turns across the tree. Keep the
// last span live until release, then store the same branch references.
// Rank actual projected hook positions. A stationary finger freezes this list
// so choosing another depth cannot silently move to a different part of the tree.
function hangingChoices(f,x,y,unit){
 const wire=f.mode==='wire',list=[]
 for(let i=0;i<paths.length;i++){
  const A=project(hook([i,0])),B=project(hook([i,1]))
  if(A[3]<=0||B[3]<=0)continue
  const u=B[0]-A[0],v=B[1]-A[1]
  let t=clamp(((x-A[0])*u+(y-A[1])*v)/(u*u+v*v||1),0,1)
  if(D(A[0]+u*t-x,A[1]+v*t-y)>42*unit+45*A[3])continue
  t=t*A[3]/((1-t)*B[3]+t*A[3])
  const pin=[i,t],p=wire?onSurface(pin):suspension(pin,yaw)
  const [a,b,z,k]=project(p),d=D(x-a,y-b)/unit
  if(k<=0||d>35||z< -48)continue
  const score=d+Math.min(9,coverAhead(p,yaw,wire?4:28)*2)-.034*z
  list.push({pin,score,z,d})
 }
 list.sort((a,b)=>a.score-b.score)
 const layers=[]
 for(const q of list){
  if(layers.length&&q.d>Math.max(17,layers[0].d+5))continue
  if(!layers.some(p=>Math.abs(p.z-q.z)<18))layers.push(q)
  if(layers.length===5)break
 }
 return layers.sort((a,b)=>b.z-a.z)
}
function aimBranch(f,x,y,unit){
 if(f.lock&&Math.abs(y-f.ay)<36*unit){
  const i=clamp(f.lock.initial+Math.round((x-f.ax)/(39*unit)),0,f.layers.length-1)
  f.layer=i;f.pin=f.layers[i].pin
  if(f.mode==='wire'&&f.lock.last&&f.pins.at(-1)===f.lock.last){f.pins[f.pins.length-1]=f.pin;f.lock.last=f.pin}
  return
 }
 if(!f.layers||f.lock||D(x-f.ax,y-f.ay)>5*unit){
  f.ax=x;f.ay=y;f.still=now;f.lock=null
 }
 f.layers=hangingChoices(f,x,y,unit)
 if(!f.layers.length){if(f.mode!=='wire')f.pin=null;return}
 const best=f.layers.reduce((a,b)=>a.score<b.score?a:b)
 f.layer=f.layers.indexOf(best)
 if(f.mode==='wire')drape(f,x,y,unit,best.pin)
 else f.pin=best.pin
}
function occupied(f){
 return f.mode!=='wire'&&balls.some(o=>o!==f.ball&&dist(suspension(o.pin,o.angle??yaw),suspension(f.pin,yaw))<22)
}
function drawAim(f,unit){
 const wire=f.mode==='wire',pin=f.pin
 const [x,y]=project(wire?onSurface(pin):suspension(pin,yaw))
 const ink=occupied(f)?'#ff8973':'#ffe1a2'
 const i=pin[0],A=project(hook([i,0])),B=project(hook([i,1]))
 g.save();g.lineCap='round'
 for(const [w,c] of [[5,'#251605bf'],[2,ink]]){
  g.lineWidth=w*unit;g.strokeStyle=c;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(x,y);g.stroke()
  g.beginPath();g.arc(x,y,8*unit,0,TAU);g.stroke()
 }
 if(!wire){
  const o=f.ball||f.item,size=o.size||([8,18].includes(o.i)?.77:.55)
  const v=hangingBounds({...o,size,angle:yaw,pin})
  line(x,y,v.x,v.y,ink,unit)
  icon(o.i,v.x,v.y,v.k*size*(o.i>=16||o.i===8?27:23),o.photo)
 }
 if(f.layers?.length>1&&now-f.still>.38){
  f.lock??={initial:f.layer,last:f.pins?.at(-1)===pin?pin:null}
  const n=f.layers.length,w=(n*39+71)*unit,c=clamp(f.ax,w/2+5,walkWidth-w/2-5),b=Math.max(28*unit,f.ay-76*unit)
  g.beginPath();g.roundRect(c-w/2,b-22*unit,w,44*unit,22*unit);g.fillStyle='#211810eb';g.fill()
  g.font=15*unit+'px sans-serif';g.textAlign='center';g.fillStyle='#fff0d8'
  g.fillText('外',c-w/2+22*unit,b+5*unit);g.fillText('里',c+w/2-22*unit,b+5*unit)
  for(let j=0;j<n;j++)circle(c+(j-(n-1)/2)*39*unit,b,(j===f.layer?8:4)*unit,j===f.layer?ink:'#fff8')
 }
 g.restore()
}
function commitExtension(f,remember){
 const w=wires.find(w=>w===f.wire||f.wire.id&&f.wire.id===w.id)
 if(!w||!equal(w.pins,f.wire.pins)){toast('灯串有变化，请重新拖动');return}
 if(f.pins.length<=w.pins.length){toast(w.pins.length>=80?'这串已满，请另起一串':'靠近另一枝再松手，原串已保留');return}
 const save=()=>{w.pins=f.pins.slice()}
 if(remember)action(save);else save()
 navigator.vibrate?.(8);chime(.47)
}
function finishStrand(f){
 const pins=f.pins
 if(!f.pin||!pins.length||pins.length>=80)return pins
 const a=project(hook(pins.at(-1))),b=project(hook(f.pin))
 if(f.pin===pins.at(-1)||dist(onSurface(f.pin),onSurface(pins.at(-1)))<4)return pins
 if(D(a[0]-b[0],a[1]-b[1])<12*walkScale()&&!f.wire)return [...pins.slice(0,-1),f.pin]
 return [...pins,f.pin]
}
function drape(f,x,y,unit,pin){
 const pts=f.pins
 let last=pts.at(-1)
 pin??=nearest(x,y,'wire',last)
 if(!pin)return
 f.pin=pin
 if(!last){pts.push(pin);f.startAt=[x,y];return}
 const [u,v]=project(hook(last))
 if(!f.wire&&!f.started){
  const [a,b]=f.startAt
  if(Math.abs(x-a)<30*unit){
   if(y<b){pts[0]=pin;f.startAt=[x,y]}
   return
  }
  f.started=true
 }
 const [px,py]=project(hook(pin))
 const span=D(px-u,py-v)/unit
 if(span<52||pts.length>=80)return
 if(pts.length>Math.max(1,f.wire?.pins.length||0)){
  const [a,b]=project(hook(pts.at(-2)))
  if(D(a-px,b-py)<31*unit){pts.pop();return}
 }
 // Fill fast swipes on the outer canopy. Reject jumps across the trunk.
 const steps=Math.min(8,Math.ceil(span/78))
 for(let j=1;j<steps&&pts.length<79;j++){
  const t=j/steps
  const mid=nearest(u+(px-u)*t,v+(py-v)*t+10*unit*4*t*(1-t),'wire',pts.at(-1))
  if(mid&&dist(hook(mid),hook(pts.at(-1)))>26&&dist(hook(mid),hook(pin))>26)pts.push(mid)
 }
 pts.push(pin)
}
function walkMove(e){
 let f=fingers.get(e.pointerId);if(!f)return
 guard(e)
 let [x,y]=walkPoint(e),dx=x-f.x,dy=y-f.y,unit=walkScale()
 f.x=x;f.y=y
 if(!f.moved&&D(f.x0-x,f.y0-y)>7*unit){
  f.moved=true
  dx=x-f.x0;dy=y-f.y0
  if(liveRoom&&!pinchWalk&&!f.used){
   eye.goal=null;eye.velocityX=eye.velocityZ=0
   if(now-f.born<.25&&['ornament','rock','star'].includes(f.mode)){
    Object.assign(f,{mode:'look',before:null,ball:null,gift:null})
   }else if(f.mode==='tree'&&now-f.born>=.25&&Math.abs(dy)>Math.abs(dx))grabBranch(f)
  }
 }
 if(!f.moved&&!pinchWalk||!dx&&!dy)return
 if(pinchWalk&&fingers.size===2){
  let [a,b]=fingers.values()
  const h=pinchWalk,da=a.y-h.ay,db=b.y-h.by
  const span=D(a.x-b.x,a.y-b.y),delta=span-h.r
  if(Math.max(D(a.x-h.ax,da),D(b.x-h.bx,db))>7*unit)h.tap=false
  if(liveRoom){
   const k=canvas.getBoundingClientRect().height/walkHeight
   h.pair??=pairStart((h.ax+h.bx)*k/2,(h.ay+h.by)*k/2,h.r*k,Math.atan2(h.by-h.ay,h.bx-h.ax))
   trackPair(h.pair,(a.x+b.x)*k/2,(a.y+b.y)*k/2,span*k,Math.atan2(b.y-a.y,b.x-a.x))
   if(h.pair.kind)h.tap=false
   return
  }
  // Only displacement shared by both fingertips changes eye height.
  const shared=da*db>0?Math.sign(da)*Math.min(Math.abs(da),Math.abs(db)):0
  const ax=a.x-h.ax,bx=b.x-h.bx,slide=ax*bx>0?Math.sign(ax)*Math.min(Math.abs(ax),Math.abs(bx)):0
  const radial=Math.abs(delta),common=D(shared,slide)
  if(radial>4*unit&&radial>common*.58&&(radial>20*unit||D(ax,da)*D(bx,db)>0||now-h.born>.08)){
   h.mode='zoom';h.tap=false
  }
  if(!h.mode){
   if(Math.abs(slide)>10*unit&&Math.abs(slide)>Math.max(Math.abs(shared),Math.abs(delta)*.8))h.mode='slide'
   else if(Math.abs(shared)>10*unit&&Math.abs(shared)>Math.abs(delta)*.72)h.mode='height'
   else if(Math.abs(delta)>12*unit&&(Math.abs((a.x-b.x)-(h.ax-h.bx))>9*unit||da*db<0||Math.abs(delta)>32*unit&&now-h.born>.09))h.mode='zoom'
  }
  if(h.mode==='slide'){
   const delta=slide-(h.slide||0);h.slide=slide;eye.goal=null
   let [dx,dz]=rotation(-delta*740/walkFocal,0,-eye.dir)
   const n=Math.ceil(D(dx,dz)/10)
   for(let i=0;i<n;i++){
    if(!canStand(eye.x+dx/n,eye.z+dz/n))break
    eye.x+=dx/n;eye.z+=dz/n
   }
  }
  if(h.mode==='height'){
   const level=h.base-1020*shared/walkHeight
   eye.stance=clamp(Math.abs(level-315)<18?315:level,liveRoom?171:82,liveRoom?395:535)
   heightUntil=now+.78
  }
  if(h.mode==='zoom'){
   setLens(h.z*span/h.r)
   h.z=eye.fov;h.r=Math.max(1,span)
  }
  walkFocal=Math.max(walkHeight*.64,walkWidth*.49)*eye.fov
  return
 }
 if(f.used)return
 if(f.mode==="page"||f.mode==="upload")return
 if(f.mode==='root'){
  const [a,b]=floorPoint(x+f.grab[0],y+f.grab[1],true)
  placeRoomTree(a,b)
  return
 }
 if(f.mode==='seatTarget'&&f.key!=='rock'){
  Object.assign(f,furnitureAt(f.x0,f.y0,f),{mode:'furniture',before:snapshot()})
 }
 if(f.mode==='furniture'){placeFurniture(f,x,y);return}
 if(f.branch){tug(f);return}
 if(f.mode==='person'){guidePerson(f);return}
 if(f.mode==='edge'){if(f.y0-y>37*unit){walkTray=true;f.used=true}return}
 if(!f.axis){
  if(f.mode==='ornament'&&now-f.born<.24&&Math.abs(x-f.x0)>1.2*Math.abs(y-f.y0)){
   f.mode='tree';f.ball=null;dx=x-f.x0
  }
  f.axis=Math.abs(y-f.y0)>Math.abs(x-f.x0)?'vertical':'horizontal'
  if(f.axis==='vertical'&&f.mode==='tree'&&!f.branch)f.mode='look'
 }
 if(f.mode==='tree'){
  eye.goal=null
  let turn=dx*3.65/walkFocal
  previousView.yaw+=turn
  for(let b of balls)b.w=clamp(b.w-turn*2,-4,4)
  return
 }
 if(['new','ornament','wire'].includes(f.mode)){
  aimBranch(f,x,y-(f.wire?0:54*unit),unit)
  return
 }
 if(f.mode==='gift'){
  f.method='move'
  liftParcel(f.gift,...surfaceTarget(x+f.anchor[0],y+f.anchor[1]))
  return
 }
 eye.goal=null
 if(f.joystick){teachUntil=0;return}
 dragLook(dx,dy)
}
function dragLook(dx,dy){
 // Camera rotation has the opposite sign from the dragged scenery.
 if(liveRoom){
  const lens=Math.max(walkHeight*.55,walkFocal)
  eye.dir-=dx/lens*1.32
  if(dy)eye.tilt=clamp(eye.tilt-dy/lens*.78,Math.min(-.29,eye.tilt),Math.max(.46,eye.tilt))
  return
 }
 eye.dir-=Math.atan(dx/walkFocal)*1.16
 eye.tilt=clamp(eye.tilt-Math.atan(dy/walkFocal)*.87,-1.16,1.08)
}
function walkUp(e){
 let f=fingers.get(e.pointerId)
 if(!f)return
 if(pinchWalk?.tap&&now-pinchWalk.born<.32&&e.type==='pointerup'){
  eye.stance=315;eye.tilt=0;lastTap=null;heightUntil=now+.78
 }
 const finishedPair=pinchWalk?.pair
 fingers.delete(e.pointerId);if(fingers.size<2)pinchWalk=null
 if(e.type==='pointerup'&&finishedPair?.kind){finishZoom(finishedPair);return}
 if(f.mode==='seatTarget'&&!f.moved&&e.type==='pointerup'&&!f.used){
  directGuest({...f,mode:f.key==='rock'?'rock':'furniture'});return
 }
 if(liveRoom&&selectedGuest&&!f.moved&&!f.used&&e.type==='pointerup'&&['look','aim','furniture','rock'].includes(f.mode)){
  if(directGuest(f))return
 }
 if(e.type==='pointerup'&&!f.moved&&!f.used&&f.strand!=null){lights(f.strand);return}
 if(f.before){
  if(e.type!=='pointerup'||f.used){restoreMove(f);return}
  if(f.mode==='furniture'&&!f.moved){if(f.key==='table')finish=(finish+1)%3;else fabric=(fabric+1)%4}
  if(f.mode==='root')for(let b of gifts)if(!canPlace(b,b.x,b.z))parkBox(b,b.x,b.z)
  if(f.mode==='furniture'&&f.moved){
   if(f.key==='table'?f.before.tableX===tableX&&f.before.tableZ===tableZ:f.before.couchX===couchX&&f.before.couchZ===couchZ)toast('这边空间不够，试试拖到空地')
   for(const b of gifts)if(!canPlace(b,b.x,b.z))parkBox(b,b.x,b.z)
  }
  record(f.before);return
 }
 if(f.mode==='rock'&&!f.moved&&!f.used&&e.type==='pointerup'){
  const old=originState;originState=snapshot();drag={type:'rock'};end();originState=old;return
 }
 if(liveRoom&&!f.used&&!f.moved&&e.type==='pointerup'&&f.mode==='tree'){
  if(treeTap&&now-treeTap.at<.38&&D(f.x-treeTap.x,f.y-treeTap.y)<60*walkScale()){
   treeTap=null;lastTap=null;frameLiveTree();return
  }
  treeTap={x:f.x,y:f.y,at:now}
 }
 if(f.mode==='tree'&&(f.branch||!f.moved)){
  releaseTwig(f,e.type!=='pointerup'||f.used);return
 }
 if(f.mode==='person'){
  if(e.type!=='pointerup'||f.used)releasePerson(f,true)
  else if(liveRoom){
   lastTap=null;treeTap=null
   if(f.moved){
    action(()=>releasePerson(f))
    selectedGuest=null
   }else if(selectedGuest===f.b){
    const b=f.b
    if(b.kind>=4)releasePerson(f)
    else if(b.sit)changePose('sofa')
    else changePose(b.pose==='stand'||!b.pose?'squat':'stand')
    selectedGuest=null
   }else{
    selectedGuest=f.b
    const s=motion(f.b)
    s.hello=0;s.glance=now+3
    if(f.b.kind>=4)releasePerson(f)
   }
   refresh()
  }else action(()=>releasePerson(f))
  return
 }
 if(e.type!=='pointerup'||f.used){if(f.gift){dropParcel(f.gift);[f.gift.x,f.gift.z]=f.origin;openBox=null}return}
 if(f.mode==='page'||f.mode==='upload'){
  if(!f.moved){if(f.mode==='page')flip(f.step);else choosePhoto()}
  return
 }
 let {x,y,mode,ball,pin}=f
 if(mode==='wire'||mode==='new'||mode==='ornament'){
  if(mode==='wire'&&!f.moved){exitWalk();lights(f.wire?wires.indexOf(f.wire):-1);return}
  if(ball&&!f.moved){if(liveRoom)action(()=>ball.size=(ball.size||.55)<.48?.59:(ball.size||.55)<.58?.77:.43);ball.w=3.8;chime(.5);return}
  if(ball&&y>(full?walkHeight-70*walkScale():shelfCenter()-43*walkScale())){action(()=>balls.splice(balls.indexOf(ball),1));return}
  if(mode==='wire'){
   f.pins=finishStrand(f)
   if(f.wire)commitExtension(f,true)
   else if(f.pins.length&&wires.length<24)action(()=>wires.push({id:idOf(),pins:f.pins,...strandSettings()}))
  }else if(pin&&occupied(f)){toast('这里已有挂饰，请换一根枝条')}else if(pin){
   if(ball)action(()=>Object.assign(ball,{pin,angle:yaw,w:3}))
   else if(balls.length<48)action(()=>balls.push({...f.item,id:idOf(),pin,angle:yaw,size:[8,18].includes(f.item.i)?.77:.55,w:3,a:0}))
   chime(.5)
  }else if(ball&&y>walkHeight-50*walkScale())action(()=>balls.splice(balls.indexOf(ball),1))
  walkTray=false;return
 }
 if(f.gift&&f.method==='move'){
  let end=[f.gift.x,f.gift.z];[f.gift.x,f.gift.z]=f.origin
  action(()=>{[f.gift.x,f.gift.z]=end});dropParcel(f.gift);return
 }
 if(f.gift){
  if(reveal?.b===f.gift)reveal=openBox=null
  else openGift(f.gift)
  return
 }
 if(f.mode==='aim'&&f.moved)return
 if(f.moved){
  if(f.joystick&&now-f.born<.24&&fingers.size===0){
   // A short flick still moves a useful distance on a low frame-rate phone.
   let [a,b]=rotation(x-f.x0,y-f.y0,-eye.dir)
   let gain=Math.min(310/Math.max(D(a,b),1),2.5/walkScale())
   eye.goal=destination(eye.x+a*gain,eye.z+b*gain)
  }
  lastTap=null;return
 }
 if(liveRoom&&selectedGuest){selectedGuest=null;refresh()}
 if((!liveRoom||full)&&lastTap&&now-lastTap.at<.36&&D(x-lastTap.x,y-lastTap.y)<52*walkScale()){exitWalk();return}
 lastTap={x,y,at:now}
 if(mode==='star'){action(()=>crown=(crown+1)%3);return}
 if(mode==='tree')return
 ensureWalkSpace()
 if(walkToGlass(x,y))return
 const v=(y-walkHeight/2)/walkFocal
 if((liveRoom?Math.tan(eye.tilt)+v:sin(eye.tilt)+v*cos(eye.tilt))>.016)aimForFloor(...floorPoint(x,y,true))
}
// Grid navigation, with the hotel room's straight-line shortcut between visible cells.
function destination(x,z,start={x:eye.x,z:eye.z},free=canStand){
 const cell=city===4?(free===canStand?27:18):47,todo=[start],seen=new Set(['0,0'])
 function clear(a,b){
  let n=Math.ceil(D(a.x-b.x,a.z-b.z)/(free===canStand?22:4))
  for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,true))return false
  return true
 }
 function score(a){return D(a.x-x,a.z-z)}
 if(clear(start,{x,z}))return {x,z}
 let best=start
 for(let p of todo){
  if(score(p)<score(best))best=p
  if(score(best)<cell*.73)break
  for(let [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   let i=(p.i||0)+u,j=(p.j||0)+v,key=i+','+j
   if(seen.has(key))continue
   let q={x:start.x+i*cell,z:start.z+j*cell,parent:p,i,j}
   if(clear(p,q)){todo.push(q);seen.add(key)}
  }
 }
 let next=clear(best,{x,z})?{x,z}:null
 while(best!==start){
  let p=best.parent
  while(p.parent&&clear(best,p.parent))p=p.parent
  next={x:best.x,z:best.z,next};best=p
 }
 return next
}
function canStand(x,z,plan=false){
 if(city===7&&z>868)return false
 if(blockedByBuiltIn(x,z,58))return false
 if(city>=3&&D(x-rocker[0],z-rocker[1]+76)<(city===4?125:139))return false
 if(Math.abs(x-tableX)<186&&Math.abs(z-tableZ)<123)return false
 if(gifts.some(b=>D(b.x-x,b.z-z)<78))return false
 const [sx,sz]=shellSizes[city],wx=x/sx,wz=z/sz
 if(city===4&&(Math.abs(wx)>750||wz< -516||wz>925))return false
 if(Math.abs(wx)>957||wz< -852||wz>1805)return false
 if(wz>1150&&(Math.abs(wx)>212||!plan&&eye.door<.88))return false
 if(city===1&&wx>264&&wz< -799||city===6&&wz< -791&&Math.abs(wx+210)>441)return false
 if(x>250&&z< -574&&(city===0||city===2))return false
 if(x> -569+sofaShift()&&x< -33+sofaShift()&&z>couchZ-212&&z<couchZ+134)return false
 if(D(x-treeX,z-treeZ)<cameraRadius())return false
 if(D(x+532-sofaShift(),z+204-couchZ)<95)return false
 for(let {s,b} of guestRects)if(D(x-s.x,z-s.z)<(b.kind<4?87:50))return false
 return true
}
// A rotated editor camera or newly moved furniture can place the viewer
// inside a collider. Find the nearest valid floor before taking a step.
function ensureWalkSpace(){
 if(canStand(eye.x,eye.z))return
 for(let r=14;r<=1800;r+=14){
  const n=Math.ceil(r*.28)+8
  for(let i=0;i<n;i++){
   const a=TAU*i/n,x=eye.x+r*sin(a),z=eye.z-r*cos(a)
   if(z<=1140&&canStand(x,z)){
    eye.x=x;eye.z=z;eye.velocityX=eye.velocityZ=0;return
   }
  }
 }
}
function walkStep(dt){
 if(!liveRoom)for(let f of fingers.values())if(!f.used&&!f.branch&&!f.moved&&f.mode==='tree'&&now-f.born>.26)grabBranch(f)
 for(let f of fingers.values())if(!f.used&&!f.moved&&f.mode==='star'&&now-f.born>.76){
  f.used=true;walkFlash=lit?-5:now;action(()=>lit=!lit);chime();navigator.vibrate?.(22)
 }
 if(openBox?.until<now)openBox=reveal=null
 let forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
 let side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 eye.dir+=dt*1.65*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
 for(let f of fingers.values())if(f.joystick&&f.moved&&!f.used){
  let r=Math.min(walkWidth,walkHeight)*.135
  side+=(f.x-f.x0)/r;forward+=(f.y0-f.y)/r
 }
 if(side||forward||eye.goal)ensureWalkSpace()
 let [vx,vz]=rotation(side,-forward,-eye.dir)
 if(side||forward){eye.goal=null;footfall=null}
 if(!liveRoom&&full&&lastTap&&now-lastTap.at<.36&&!side&&!forward)eye.velocityX=eye.velocityZ=0
 else if(eye.goal){
  vx=eye.goal.x-eye.x;vz=eye.goal.z-eye.z;let d=D(vx,vz)
  if(eye.goal.pane!=null){
   const turn=eye.goal.pane-eye.dir,k=d<20?1:1-Math.exp(-dt*5)
   eye.dir+=Math.atan2(sin(turn),cos(turn))*k
   eye.tilt*=1-k
   if(eye.fov<1.09)setLens(eye.fov+(1.09-eye.fov)*k)
  }
  if(d<20){eye.goal=eye.goal.next||null;vx=vz=0}
  else{vx/=Math.max(d,91);vz/=Math.max(d,91)}
 }
 let gain=420/Math.max(1,D(vx,vz)),k=1-Math.exp(-dt*10)
 eye.velocityX+=(gain*vx-eye.velocityX)*k;eye.velocityZ+=(gain*vz-eye.velocityZ)*k
 let x=eye.x+eye.velocityX*dt,z=eye.z+eye.velocityZ*dt,oldX=eye.x,oldZ=eye.z
 // Follow the crown's tangent when walking into a fir, instead of getting stuck.
 let radius=cameraRadius()
 if(!eye.goal&&D(x-treeX,z-treeZ)<radius&&D(vx,vz)>.1){
  let nx=eye.x-treeX,nz=eye.z-treeZ,d=Math.max(1,D(nx,nz))
  nx/=d;nz/=d
  let t=vx*nz-vz*nx,sign=Math.abs(t)<.08?1:Math.sign(t)
  let along=sign*dt*D(eye.velocityX,eye.velocityZ)*Math.max(.63,Math.min(1,Math.abs(t)))
  x=eye.x+along*nz;z=eye.z-along*nx
 }
 if(canStand(x,z)){eye.x=x;eye.z=z}
 else{
  if(canStand(x,eye.z))eye.x=x
  if(canStand(eye.x,z))eye.z=z
 }
 let advance=D(eye.x-oldX,eye.z-oldZ)
 if(eye.goal&&!(eye.z>900*shellSizes[city][1]&&eye.door<.88)&&advance<.05&&dt>.005&&D(eye.velocityX,eye.velocityZ)>35)eye.goal=null
 eye.step+=advance*.029
 eye.base+=(eye.stance-eye.base)*(1-Math.exp(-dt*16))
 eye.y=eye.base+sin(eye.step)*Math.min(3,advance*.65)
 eye.door+=((eye.z>924*shellSizes[city][1]&&Math.abs(eye.x)<355?1:0)-eye.door)*(1-Math.exp(-dt*6))
 orbit=eye.dir;yaw=previousView.yaw-previousView.orbit+orbit;pitch=eye.tilt
}
function walkDraw(clean=false){
 render(true,clean)
 g.save();g.globalCompositeOperation='lighter'
 for(let [x,y,r,c] of sparks)if(r>0&&r<60&&x>0&&x<walkWidth&&y>0&&y<walkHeight)halo(x,y,r*3.5,c,.34)
 let [x,y,z,k]=project([0,height+23,0])
 if(k>0&&k<10)halo(x,y,58*k,'#ffbd54',.35+.39*lightLevel)
 g.restore()
 if(clean)return
 if(strandIndex>=0&&dlg.open){
  g.save();g.strokeStyle='#ffe7af';g.lineWidth=1.3*walkScale()
  for(const p of strandHits)if(p.index===strandIndex){
   g.beginPath();g.arc(p.x,p.y,7*walkScale(),0,TAU);g.stroke()
  }
  g.restore()
 }
 let unit=walkScale()
 if(!liveRoom&&!walkTray&&(heightUntil>now||pinchWalk?.mode==='height')){
  const x=walkWidth-32*unit,y=walkHeight*.5,range=198*unit
  const level=h=>y+(315-h)*range/453
  g.save();g.globalAlpha=pinchWalk?.mode==='height'?1:clamp((heightUntil-now)*3,0,1)
  g.shadowColor='#180e06';g.shadowBlur=5*unit;g.strokeStyle='#fff4d7bf';g.lineWidth=2*unit
  g.beginPath();g.moveTo(x,level(82));g.lineTo(x,level(535))
  for(let h of [82,315,535]){g.moveTo(x-6*unit,level(h));g.lineTo(x+6*unit,level(h))}
  g.stroke();circle(x,level(eye.stance),7*unit,'#ffdf99')
  g.font='500 '+18*unit+'px system-ui';g.textAlign='right';g.fillStyle='#fff4db'
  g.fillText(eye.stance===315?'站立':eye.stance>315?'高位':'低位',x-15*unit,level(eye.stance)+6*unit)
  g.restore()
 }
 if(teachUntil>now&&!walkTray&&!fingers.size){
  g.save();g.globalAlpha=Math.min(1,teachUntil-now);g.textAlign='center';g.shadowColor='#120a02';g.shadowBlur=7;g.fillStyle='#fff2d4'
  g.font='500 '+Math.min(20*unit,walkWidth/22)+'px system-ui'
  g.fillText('双指旋转 · 平移 · 缩放',walkWidth/2,walkHeight*.86)
  g.fillText('点地面走动 · 双击空白退出',walkWidth/2,walkHeight*.90)
  g.restore()
 }
 if(!liveRoom&&footfall&&now-footfall.at<1.05&&eye.goal){
  const t=(now-footfall.at)/1.05
  const [a,b,,k]=world([footfall.x,9,footfall.z])
  if(k>0){
   g.save();g.globalAlpha=1-t;g.lineWidth=2*unit;g.strokeStyle='#ffe6ab'
   g.beginPath();g.ellipse(a,b,(15+28*t)*unit,(6+11*t)*unit,0,0,TAU);g.stroke()
   circle(a,b,4*unit,'#fff1bf');g.restore()
  }
 }
 if(liveRoom&&full&&selectedGuest)markPeople()
 if(liveRoom&&!full&&!reveal){
  const [a,b,k]=baseHandle()
  if(k>0&&!selectedGuest&&b<shelfCenter()-59*unit&&b>120*unit){
   g.save();g.translate(a,b);g.scale(unit,unit);guideTag('✥',0,0,46,true);g.restore()
  }
  markPeople()
  if(!fingers.size&&wires.at(-1)?.pins.length){
   const [u,v,z,k]=project(onSurface(wires.at(-1).pins.at(-1)))
   if(k>0&&z>=-48){g.beginPath();g.arc(u,v,11*unit,0,TAU);g.strokeStyle='#fff1b4';g.lineWidth=1.6*unit;g.stroke()}
  }
 }
 if(!liveRoom&&(freeWalk||teachUntil>now)&&!walkTray&&![...fingers.values()].some(f=>f.joystick)){
  let x=.16*walkWidth,y=(liveRoom&&!full?.665:.795)*walkHeight
  g.save();g.beginPath();g.arc(x,y,42*unit,0,TAU);g.strokeStyle='#fff0c68c';g.lineWidth=1.5*unit;g.stroke()
  circle(x,y,14*unit,'#fff0c689');g.restore()
 }
 for(let f of fingers.values()){
  if(f.used)continue
  if(f.joystick&&f.moved){
   let r=Math.min(walkWidth,walkHeight)*.135,dx=f.x-f.x0,dy=f.y-f.y0,t=r/Math.max(r,D(dx,dy))
   g.save();g.lineWidth=2*unit;g.strokeStyle='#ffe6bcad';g.beginPath();g.arc(f.x0,f.y0,r,0,TAU);g.stroke()
   circle(f.x0+dx*t,f.y0+dy*t,12*unit,'#fff0cdba');g.restore()
  }
  if(f.mode==='person'&&f.moved){
   let to=motion(f.b).lead
   if(to){let [u,v]=world([to[0],7,to[1]]);halo(u,v,26*unit,'#ffc575');circle(u,v,4*unit,'#ffe8bd')}
  }
  if(f.mode==='star'&&!f.moved&&k>0){
   g.beginPath();g.arc(x,y,unit*80,-Math.PI/2,-Math.PI/2+TAU*clamp((now-f.born)/.76,0,1));g.strokeStyle='#ffdf90';g.lineWidth=5*unit;g.stroke()
  }
  if(f.pin)drawAim(f,unit)
  else if(f.moved&&(f.item||f.ball)){const o=f.item||f.ball;icon(o.i,f.x,f.y,24*unit,o.photo)}
 }
 if(now-walkFlash<.63&&k>0)halo(x,y,unit*(140+200*(now-walkFlash)),'#ffd880',.78*(1-(now-walkFlash)/.63))
 if(reveal){
  g.save();g.textAlign='center';g.shadowColor='black';g.shadowBlur=9;g.fillStyle='#fff5dc';g.font=22*unit+'px serif'
  g.fillText(reveal.b.note||reveal.b.title,walkWidth/2,walkHeight*.79,walkWidth*.89);g.restore()
 }
 if(shelfOpen()&&![...fingers.values()].some(f=>f.moved)){
  g.save();g.translate(walkWidth/2-270*unit,shelfCenter()-Y*unit);g.scale(unit,unit)
  g.beginPath();g.roundRect(22,Y-42,496,84,25);g.fillStyle='rgba(26,21,17,.88)';g.fill()
  g.lineWidth=1;g.strokeStyle='#f4d9b243';g.stroke();g.clip()
  drawShelf()
  for(let i=0;i<10;i++)previewLight(60+19*cos(i*.628),Y+10*sin(i*.628),palettes[tone][i%palettes[tone].length],2.45,i)
  line(96,Y-21,96,Y+21,'#eedabc36',1.3)
  g.restore()
 }
}
