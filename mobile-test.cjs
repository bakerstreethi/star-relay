;(async()=>{
const worker=(await import(process.cwd()+'/dist/server/index.js')).default
const retrieve=path=>worker.fetch(new Request('https://local.test'+path),{})
let html=await (await retrieve('/')).text()
let code=html.split('<script>')[1].split('</script>')[0]
const vm=require('vm'),fs=require('fs'),assert=require('assert')
const nodes={},noop=()=>{},node=()=>({style:{setProperty:noop},children:[],setAttribute:noop,replaceChildren(...arr){this.children=arr},append(...x){this.children.push(...x)},showModal(){this.open=true},close(){this.open=false}})
const g=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(40000)}),getProgramParameter:()=>true,getShaderParameter:()=>true,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let mock={crypto, setInterval:noop,window:{addEventListener:noop},document:{addEventListener:noop,documentElement:{outerHTML:html.slice(15)},querySelector:s=>nodes[s]??=node(),createElement:()=>({...node(),getContext:()=>g})},Image:class{width=100;height=100;set src(s){this.onload()}},Audio:class{async play(){}},navigator:{},location:{protocol:'https:'},File,requestAnimationFrame:noop,setTimeout:noop,console}
nodes.canvas={addEventListener:noop,getContext:()=>g};nodes['#parcel']={textContent:'null'}
const ctx=vm.createContext(mock),run=s=>vm.runInContext(s,ctx)
 nodes.main={classList:{add:noop,remove:noop},getBoundingClientRect:()=>({width:390,height:844})}
 nodes.canvas.focus=noop
const pending=[]
mock.fetch=retrieve
mock.Image=class {width=100;height=100;set src(s){pending.push(retrieve(s).then(async r=>{assert(r.ok);assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');this.onload()}))}}
let cb
mock.requestAnimationFrame=f=>{cb=f}
const listeners={}
mock.window.ontouchstart=null
mock.document.addEventListener=(k,fn)=>{(listeners[k]??=[]).push(fn)}
nodes.canvas.getBoundingClientRect=()=>({width:390,height:844,left:5,top:90})
run(code)
const wait=async()=>{await Promise.all(pending);await new Promise(ok=>setImmediate(ok))}
await wait()
assert(run('ready'))
cb(25)
assert.equal(nodes['#boot'].style.display,'none')
assert.equal(nodes['#marks'].children.length,5)
let shot=false
nodes.canvas.toBlob=(fn,type,quality)=>{shot=type==='image/jpeg'&&quality>.94;fn(new Blob(['test']))}
mock.URL=URL
mock.FileReader=class{readAsDataURL(){this.result='data:image/jpeg;base64,dGVzdA==';this.onload()}}
nodes.dialog.addEventListener=noop
const exposures=[]
g.getUniformLocation=(_,name)=>name
g.uniform4f=(key,...args)=>{if(key==='shutter')exposures.push(args)}
const beforeShot=run('JSON.stringify(eye)')
nodes['#marks'].children[3].onclick()
assert(shot&&nodes.dialog.open&&nodes.dialog.className==='snapshot'&&nodes['#panel'].children.at(-1).src.startsWith('data:image/jpeg;'))
assert.equal(beforeShot,run('JSON.stringify(eye)'))
const photo=nodes['#panel'].children.at(-1),downloadPhoto=nodes['#buttons'].children[1]
assert.equal(downloadPhoto.textContent,'下载照片')
const oldSave=run('save'),saved=[]
mock.checkDownload=(file,name)=>saved.push([file.type,name])
run('save=checkDownload')
const fingerOnPhoto={pointerId:3,clientX:80,clientY:105,button:0,timeStamp:20}
for(const cancel of ['onpointercancel','oncontextmenu','onpointerleave','onpointermove',null]){
 photo.onpointerdown(fingerOnPhoto)
 if(cancel)photo[cancel]({...fingerOnPhoto,clientY:150})
 photo.onpointerup({...fingerOnPhoto,timeStamp:cancel?610:120})
}
assert.equal(saved.length,0)
photo.onpointerdown(fingerOnPhoto)
photo.onpointerup({...fingerOnPhoto,timeStamp:600})
assert.equal(saved.length,1)
downloadPhoto.onclick()
assert.equal(saved.length,2)
assert(saved.every(([type,name])=>type==='image/jpeg'&&name.endsWith('.jpg')))
mock.restorePhotoSave=oldSave
run('save=restorePhotoSave')
console.log('JPEG download button, hold, short press, movement and native menu checks passed')
assert.equal(exposures.length,5)
assert(exposures.slice(0,4).every(v=>v[2]>0&&v[2]===exposures[0][2]))
assert.deepEqual(exposures.at(-1),[0,0,0,0])
nodes.dialog.close()
run('toggleScreen(true)')
const composed=run('JSON.stringify(eye)')
shot=false
nodes['#roomShutter'].onclick()
assert(shot&&nodes.dialog.open&&nodes.dialog.className==='snapshot'&&run('full'))
assert.equal(composed,run('JSON.stringify(eye)'))
nodes['#buttons'].children[0].onclick()
assert(!nodes.dialog.open&&run('full'))
run('toggleScreen(false)')
console.log('Fullscreen shutter captures a clean JPEG and returns to the same lens')
const send=(type,...points)=>{
 let e={target:nodes.canvas,touches:points.map(([x,y],identifier)=>({clientX:x+5,clientY:y+90,identifier})),cancelable:true,preventDefault:noop,type:'touch'+type}
 for(const listener of listeners[e.type])listener(e)
}
run('frameLiveTree();walkDraw()')
const startLamp=run('[(walkWidth/2-210*walkScale())*390/walkWidth,shelfCenter()*844/walkHeight]')
const initialWires=run('wires.length')
send('start',startLamp)
assert(run("fingers.get('screen')?.mode==='wire'"),'lamp selected')
for(const x of [116,142,176,203,235,264])send('move',[x,445+Math.sin(x*.02)*6])
run('walkDraw()')
const guide=run("JSON.stringify(finishStrand(fingers.get('screen')))")
send('end')
assert(run('wires.length')===initialWires+1&&JSON.parse(guide).length>=3,'stroke anchors')
assert.equal(guide,run('JSON.stringify(wires.at(-1).pins)'))
run('undo()')
assert.equal(initialWires,run('wires.length'))
console.log('Touch lamp stroke matches preview and undoes cleanly')
for(let i of [7,1,3,4,5,6,0]){
 run('changeRoom('+i+');layoutFor(city);treeX=treeZ=0;frameLiveTree();walkDraw()')
 await wait()
 for(let full of [false,true]){
  run('toggleScreen('+full+');frameLiveTree();walkDraw()')
  const dir=run('eye.dir'),zoom=run('eye.fov')
  send('start',[370,175]);send('move',[280,175]);send('end')
  assert(run('eye.dir')>dir+.1,'drag room from tree')
  send('start',[280,175]);send('move',[370,175]);send('end')
  assert(Math.abs(run('eye.dir')-dir)<.001)
  send('start',[145,385]);send('start',[145,385],[245,385])
  send('move',[95,385],[295,385]);assert(Math.abs(run('eye.fov')-2*zoom)<.001)
  send('move',[165,385],[225,385]);assert(run('eye.fov')<zoom)
  send('end',[165,385]);send('end')
  run('frameLiveTree()')
  // Zoom fully into the branches, lift both fingers, pinch again on the tree.
  const pinch=(a,b)=>{
   send('start',a[0]);send('start',...a);send('move',...b)
   send('end',b[1]);send('end')
  }
  const close=[[175,378],[215,388]],far=[[46,348],[344,418]]
  pinch(close,far)
  assert(run('eye.fov>3.3'),'maximum zoom')
  pinch(far,close)
  assert(run('eye.fov<.65&&!touchLens&&!fingers.size'),'pinch out after release '+i)
  run('frameLiveTree();eye.tilt=-.16;setLens(eye.fov*1.2);walkStep(0)')
  const base=run('project([0,0,0])[1]')
  pinch([[72,406],[318,406]],[[119,406],[271,406]])
  run('walkStep(0)')
  assert(run('project([0,0,0])[1]')<base,'base did not move up')
  assert(run('full||baseHandle()[1]<shelfCenter()-59*walkScale()'),'shelf hid base')
  run('frameLiveTree();eye.z=cameraRadius()+8;eye.x=0;eye.dir=0;ensureWalkSpace();setLens(.51);walkStep(0)')
  const scaleNear=run('project([0,280,0])[3]')
  pinch(far,close)
  run('walkStep(0)')
  assert(run('project([0,280,0])[3]')<scaleNear*.95,'stuck near tree '+i)
  assert(run('canStand(eye.x,eye.z)'),'backed into obstacle')
  run('frameLiveTree()')
  run('eye.dir+=1.25;setLens(.41);walkStep(0)')
  const sideStart=run('[eye.x,eye.z]')
  pinch([[80,390],[310,390]],[[119,390],[271,390]])
  assert(run('canStand(eye.x,eye.z)')&&(run('eye.fov<.41')||Math.hypot(run('eye.x')-sideStart[0],run('eye.z')-sideStart[1])>20),'side angle stuck '+i)
  run('roomOverview()')
  assert(run('canStand(eye.x,eye.z)&&!eye.goal&&[treeX,sofaShift()-300].every((a,j)=>{const q=world([a,240,j?couchZ:treeZ]);return q[0]>0&&q[0]<walkWidth})'),'overview '+i)
  run('frameLiveTree()')
  send('start',[75,390]);send('start',[75,390],[315,390])
  send('move',[105,390],[285,390])
  const tiltAfter=run('eye.tilt')
  send('move',[105,440],[285,440])
  assert(run('eye.tilt')<tiltAfter-.01,'pinch locked out pan '+i)
  send('end',[105,440]);send('end')
  run('frameLiveTree()')
  const spin=run('eye.dir')
  const pair=a=>[-1,1].map(j=>[190+70*j*Math.cos(a),395+70*j*Math.sin(a)])
  const pointer=(id,pt)=>nodes.canvas.onpointerdown({pointerType:'touch',pointerId:id,clientX:pt[0]+5,clientY:pt[1]+90})
  pointer(1,pair(3.1)[0])
  send('start',pair(3.1)[0])
  pointer(2,pair(3.1)[1])
  send('start',...pair(3.1))
  send('move',...pair(3.32))
  send('end',pair(3.32)[0]);send('end')
  assert(run('!fingers.size&&!touchLens&&singleTouch===null'))
  assert(Math.abs(run('eye.dir')-spin+.22)<.001,'signed twist')
  assert(Math.abs(run('eye.fov')-zoom)<.001,'rotation zoom drift')
  assert(run('canStand(eye.x,eye.z)'),'wall')
  run('frameLiveTree()')
  const measure=()=>run('walkStep(0);world([treeX,280,treeZ])[1]*844/walkHeight')
  const baseY=measure(),beforeHeight=run('eye.stance'),initialTilt=run('eye.tilt')
  send('start',[135,390],[255,390])
  send('move',[135,490],[255,490])
  assert(Math.abs(measure()-baseY-100)<.1&&run('eye.tilt')<initialTilt,'upward view')
  send('move',[135,290],[255,290])
  assert(Math.abs(measure()-baseY+100)<.1&&run('eye.tilt')>initialTilt,'downward view')
  assert(run('eye.stance')===beforeHeight&&run('eye.fov')===zoom,'unexpected height or zoom')
  send('end',[135,290]);send('end')
  send('start',[135,390],[255,390]);send('end',[255,390]);send('end')
  assert(run('eye.tilt===0&&eye.stance===315'),'level')
  run('frameLiveTree()')
  const start=run('eye.x')
  send('start',[145,385],[245,385]);send('move',[115,385],[215,385]);send('cancel')
  assert(run('eye.x')>start+5,'pan '+i)
  assert(run('!fingers.size&&!touchLens&&singleTouch===null'))
  run('frameLiveTree();walkDraw()')
  const px=run('tableX<0?281:109')
  send('start',[px,623]);send('end')
  assert(run('!!eye.goal'),'goal '+i)
  assert(run('(()=>{let start=eye.z;for(let j=0;j<30;j++){now+=.03;walkStep(.03)}return eye.z<start-25})()'),'walk '+i)
  run('frameLiveTree();walkDraw()')
  const yaw=run('previousView.yaw')
  send('start',[195,400]);run('now+=.4');send('move',[280,400]);send('end')
  assert(run('previousView.yaw')!==yaw,'hold to rotate tree '+i)
 }
}
for(const immersive of [false,true]){
 run(`{
  toggleScreen(${immersive});changeRoom(0);treeX=0;treeZ=-260;tableX=-390;tableZ=401;couchX=-103;couchZ=-15
  guests=[{id:idOf(),kind:1,X:355,Z:100,sit:false}]
  selectedGuest=null
  Object.assign(eye,{x:355,z:900,stance:310,y:310,base:310,dir:0,tilt:.1,goal:null})
  setLens(.91);walkStep(0);walkDraw()
 }`)
 const at=expr=>run('(()=>{const [x,y]='+expr+';return [390*x/walkWidth,844*y/walkHeight]})()')
 const actor=at('world([355,235,100])')
 const tap=p=>{send('start',p);send('end');run('now+=.43')}
 tap(actor)
 assert(run('selectedGuest===guests[0]&&!motion(selectedGuest).hello'),'select without waving')
 const target=at('world([486,7,212])')
 tap(target)
 assert(run('!selectedGuest&&guests[0].X>450&&!eye.goal'),'direct floor walk')
 send('start',actor);send('move',[actor[0]+40,actor[1]+8]);assert(run('!!motion(guests[0]).lead'),'quick actor drag');send('end')
 run('eye.x=-410;eye.z=913;eye.tilt=.21;setLens(.75);walkStep(0);walkDraw();selectedGuest=guests[0];refresh()')
 tap(at('world([-281+sofaShift(),96,couchZ-26])'))
 assert(run("guests[0].sit&&motion(guests[0]).job==='book'"),'choose sofa to read')
 run('selectedGuest=guests[0];refresh()')
 tap(at('world([tableX,82,tableZ])'))
 assert(run("motion(guests[0]).job==='coffee'"),'coffee from table')
 run("selectedGuest=guests[0];changePose('wave')")
 assert(run('motion(selectedGuest).hello>now'))
}
run(`{
 for(let i of [3,4,5,6,7]){
  changeRoom(i);layoutFor(i);treeX=treeZ=0;gifts=[]
  for(let kind of [0,1]){
   let [x,z]=chairFront(),h=kind?385:360
   const b={id:idOf(),kind,X:x,Z:z+100,pose:'ground',sit:false}
   guests=[b]
   let s=motion(b);s.x=x;s.z=z+78;s.a=2.7
   if(!chairAvailable(b))throw Error('blocked chair '+[i,x,z])
   sitInRocker(b)
   for(let j=0;j<165;j++){
    now+=.04;advanceGuest(b,s)
    if(s.ground>.03&&s.seat>.03)throw Error('mixed seat')
    if(s.mount>.9999){
     let [X,Z,dy,dz]=chairPlacement(s,h)
     let H=7+h*(.49-.232*(1-cos(1.45)))+dy
     let depth=Z-.232*sin(1.45)*h+dz-rocker[1]+76
     if(Math.abs(H*cos(s.rest)+depth*sin(s.rest)-123)>.12||Math.abs(depth*cos(s.rest)-H*sin(s.rest)-12)>.12)throw Error('off seat '+i)
    }
   }
   if(!(s.mount>.999&&s.sip>0))throw Error('not sitting '+[i,s.x,s.z,s.job,s.seat,s.mount])
   walkTo(b,x,z+150)
   for(let j=0;j<52;j++){now+=.04;advanceGuest(b,s)}
   if(s.mount>.01||s.seat>.01)throw Error('cannot leave chair')
  }
 }
 console.log('Rocking, seat contact, ground pose release and standing: 5 rooms x 2 heights OK')
}`)
console.log('Direct character interaction in both views OK')
for(let i of [0,1,3,4,5,6,7]){
 for(let chair of i>=3?[false,true]:[false])for(let dragIt of [false,true]){
  run(`{
   toggleScreen(${dragIt});changeRoom(${i});layoutFor(city);treeX=treeZ=0;guests=[];selectedGuest=null
   const b={id:idOf(),kind:1,X:112,Z:397,pose:'stand',sit:false}
   guests=[b];Object.assign(eye,{x:112,z:903,stance:310,y:310,base:310,dir:0,tilt:.11,goal:null})
   setLens(.68);walkStep(0);walkDraw()
  }`)
  const project=expr=>run('(()=>{const [x,y]='+expr+';return [390*x/walkWidth,844*y/walkHeight]})()')
  const actor=project('world([112,230,397])')
  send('start',actor)
  if(!dragIt){send('end');assert(run('selectedGuest===guests[0]'))}
  run('eye.dir=Math.atan2('+(chair?'rocker[0]-eye.x,eye.z-rocker[1]+76':'sofaShift()-281-eye.x,eye.z-couchZ')+');walkStep(0);walkDraw()')
  const pt=project(chair?'world([rocker[0],190,rocker[1]-157])':'world([-281+sofaShift(),151,couchZ-70])')
  send(dragIt?'move':'start',pt);send('end')
  run('for(let j=0;j<210;j++){now+=.045;advanceGuest(guests[0],motion(guests[0]))}')
  assert(run(chair?'motion(guests[0]).mount>.95':'guests[0].sit&&motion(guests[0]).seat>.95'),'seat '+[i,chair,dragIt,pt,run("motion(guests[0]).job")])
 }
}
console.log('24 sofa and rocker taps and drops reached seated pose')
console.log('two-finger twist, pan, pinch, touch start/move/end/cancel in all 14 room + screen combinations OK')
run(`{
 selectedGuest=null;guests=[];guestRects=[];gifts=[];treeX=treeZ=0
 changeRoom(0);layoutFor(0);stageLights(true,true);frameLiveTree();walkDraw()
 const chosen=wires[0].id,old=JSON.stringify(wires.slice(1))
 const f={mode:'wire',pins:[]},u=walkScale()
 for(let mode of ['wire','new']){
  f.mode=mode;f.item={i:0}
  aimBranch(f,walkWidth*.5,walkHeight*.5,u)
  if(f.layers.length<2)throw Error('no depth candidates '+mode)
  now+=.5;drawAim(f,u)
  const j=f.layer===0?1:0,pin=f.layers[j].pin
  aimBranch(f,f.ax+(j-f.layer)*39*u,f.ay,u)
  if(f.pin!==pin||mode==='wire'&&finishStrand(f).at(-1)!==pin)throw Error('depth lock '+mode)
 }
 lights(0)
 const panel=$('#panel').children
 const power=panel.at(-2).children[0]
 power.value='1.65';power.oninput();power.onchange()
 panel.at(-3).children[1].onclick()
 if(wires[0].kind!==1||wires[0].power!==1.65||JSON.stringify(wires.slice(1))!==old)throw Error('strand isolation')
 $('#buttons').children.find(o=>o.textContent==='删除这串').onclick()
 if(JSON.stringify(wires)!==old)throw Error('strand delete')
 undo()
 if(wires.length!==4||wires[0].id!==chosen||wires[0].kind!==1)throw Error('strand undo')
 for(const i of [0,1,2,3,4,5,6,7]){
  treeX=treeZ=0;changeRoom(i);layoutFor(i);eye.x=0;eye.z=930
  placeRoomTree(0,-1400)
  if(treeZ>roomEdge(0,-1400,treeWidths[style])[1]+20)throw Error('window tree '+[i,treeX,treeZ])
  const b={kind:0,id:idOf(),sit:false}
  walkTo(b,-415,-1500)
  if(b.Z>roomEdge(-415,-1400,51)[1]+130)throw Error('window guest '+[i,b.X,b.Z])
  treeX=treeZ=0
  for(const kind of [4,5]){
   const pet={kind,id:idOf(),X:40,Z:540,sit:false};guests=[pet]
   const s=motion(pet)
   for(let n=0;n<46;n++){now+=.04;advanceGuest(pet,s)}
   if(!s.job||D(s.x-40,s.z-540)<25)throw Error('pet idle '+[i,kind,s.job,s.x,s.z])
  }
 }
}`)
console.log('Overlapping hooks, individual strand edits, edge placement and autonomous pets OK')
for(const immersive of [false,true]){
 run(`{
  toggleScreen(${immersive});changeRoom(0);restoreFurniture({couchX:-126,couchZ:0,tableX:-410,tableZ:360})
  treeX=150;treeZ=-460;guests=[];balls=[];wires=[];selectedGuest=null;lastTap=null
  gifts=[{id:idOf(),x:-202,z:175,title:'铃铛',note:'平安',color:0}]
  Object.assign(eye,{x:-340,z:960,stance:310,y:310,base:310,dir:0,tilt:.16,goal:null})
  setLens(.87);walkStep(0);walkDraw()
 }`)
 const at=expr=>run('(()=>{const [x,y]='+expr+';return [390*x/walkWidth,844*y/walkHeight]})()')
 const fastDrag=(p,dx,dy)=>{send('start',p);send('move',[p[0]+dx,p[1]+dy]);send('end');run('now+=.5;walkDraw()')}
 const sofa=at('world([-425,169,-75])')
 send('start',sofa);send('end')
 assert.equal(run('fabric'),1)
 run('now+=.5')
 fastDrag(sofa,-39,0)
 assert(run('couchX<-158'),'sofa slide '+run('couchX'))
 fastDrag(at('world([tableX,82,tableZ])'),-43,0)
 assert(run('tableX<-440'),'table slide')
 const gift=at('[giftHits[0].x,giftHits[0].y]')
 send('start',gift);send('end')
 assert(run('reveal?.item==="铃铛"'),'tap parcel')
 run('now+=.5')
 send('start',gift);send('end');run('now+=.5')
 fastDrag(gift,31,0)
 assert(run('gifts[0].x>-180&&!reveal'),'slide parcel')
}
console.log('Immediate sofa, table and parcel gestures in both screen sizes OK')
})()
