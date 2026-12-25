const vm=require('vm'),fs=require('fs'),assert=require('assert')
const html=fs.readFileSync('dist/index.html','utf8'),code=html.split('<script>')[1].split('</script>')[0]
const nodes={},noop=()=>{},node=()=>({style:{setProperty:noop},children:[],setAttribute:noop,replaceChildren(...arr){this.children=arr},append(...x){this.children.push(...x)},showModal(){this.open=true},close(){this.open=false}})
const g=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(40000)}),getProgramParameter:()=>true,getShaderParameter:()=>true,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let mock={crypto, setInterval:noop,window:{addEventListener:noop},document:{addEventListener:noop,documentElement:{outerHTML:html.slice(15)},querySelector:s=>nodes[s]??=node(),createElement:()=>({...node(),getContext:()=>g})},Image:class{width=100;height=100;set src(s){this.onload()}},Audio:class{async play(){}},navigator:{},location:{protocol:'https:'},File,requestAnimationFrame:noop,setTimeout:noop,console}
nodes.canvas={addEventListener:noop,getContext:()=>g};nodes['#parcel']={textContent:'null'}
const ctx=vm.createContext(mock),run=s=>vm.runInContext(s,ctx)
run(code)
setImmediate(async()=>{
 assert(run("ready"))
 run(`{
 reset();draw()
 let a=nearest(278,444),[u,v]=project(hook(a))
 if(!canopy.some(x=>x))throw Error('no occlusion')
 begin(u,v);move(u,v+44)
 if(!pull)throw Error('missing pull')
 let l=pull.l,start=l.bend
 for(let i=0;i<32;i++)step(.008)
 if(l.bend<start+22)throw Error('no deflection')
 end()
 if(pull||!echo)throw Error('missing release')
 for(let j=0;j<320;j++)step(.008)
 if(Math.abs(l.bend-start)>1.5)throw Error('spring did not settle')
 for(let j=0;j<8;j++){
  begin(12,190);move(130,190);end()
  if(Math.abs(yaw-orbit)>.001)throw Error('detached tree')
 }
 reset()
 }`)
 console.log('Needle volume, direct bending, release, settling and full orbit OK')
 assert(run('ready'));run('draw();begin(265,250);move(185,248);end();spin=0')
 assert(run('yaw<0'))
 run('reset();begin(160,790);move(201,402);end();for(let j=0;j<45;j++)step(.008);draw()')
 assert(run('balls.length===1&&limbs[paths[balls[0].pin[0]].id].bend>23 && balls[0].a!==0'))
 run('let pos=project(balls[0].c);begin(pos[0],pos[1]);move(380,500);end();draw()')
 assert(run('balls.length===1&&project(balls[0].c)[0]>315'))
 run('begin(54,794);for(let x=135;x<390;x+=16)move(x,465+x*.23);end();draw()')
 assert(run('wires[0].pins.length>=3'))
 run('let startCount=wires[0].pins.length,ep=project(hook(wires[0].pins.at(-1)));begin(ep[0],ep[1]);move(271,350);end();draw()')
 assert(run('wires.length===1&&wires[0].pins.length>startCount'))
 run('changeRoom(1);changeTree(1);draw();changeTree(2);draw();photos=["data:test","data:real"];photoImages=[sheet,sheet];photoMap();page=2;activePhoto=1;begin(421,791);move(235,378);end();draw()')
 assert(run('balls.length===2&&balls[1].i===8'))
 let data=await run('pack()').text()
 let msg=JSON.parse(decodeURIComponent(data.match(/application\/json">([^<]+)/)[1]))
 assert(msg.photos.length===1&&msg.photos[0]==='data:real'&&msg.balls[1].photo===0&&msg.wires.length===1)
 run("let snap=snapshot(), both=patch(snap,{...snap,guests:[{id:123}]},{...snap,balls:[...snap.balls,{id:456}]});if(both.balls.length!==3||both.guests.length!==1)throw Error();for(let i=0;i<6;i++){page=i;draw()}");run("begin(160,790);move(192,498);end();undo();draw()")
 run(`canvas.setPointerCapture=()=>{};canvas.getBoundingClientRect=()=>({left:0,top:0,width:540,height:960});let prevented=0,ev=(x,y,pointerId=1)=>({clientX:x,clientY:y,pointerId,cancelable:true,preventDefault(){prevented++},type:'pointerup'})
 canvas.onpointerdown(ev(60,789));canvas.onpointerdown(ev(260,380,2));canvas.onpointermove(ev(240,400))
 if(touches.size!==1||drag.type!=='wire'||prevented!==3)throw Error('wire')
 cancelGesture();reset();canvas.onpointerdown(ev(90,200));canvas.onpointerdown(ev(430,200,2));canvas.onpointermove(ev(140,200));if(drag.type!=='pinch'||zoom>=1110)throw Error('pinch');cancelGesture();
 for(let n=0;n<3;n++){room(n);for(let i=0;i<count;i+=11)if(buffer[i+1]>10&&buffer[i+1]<600&&buffer[i+2]>705*shellSizes[n][1]&&Math.abs(buffer[i])<750*shellSizes[n][0]&&buffer[i+2]<1100*shellSizes[n][1])throw Error('orbit intersects wall')}
 overview();guests=[{kind:2,x:116,y:621,sit:true}];draw();if(!guestRects.length)throw Error('guest')`)
 run(`guests=[];balls=[];wires=[];changeRoom(2);reset();draw()
 let tip=project([0,height+23,0]);begin(tip[0],tip[1]);end();if(crown!==1)throw Error('tree top')
 begin(tip[0],tip[1]);frame((now+1)*1000);end();if(!lit)throw Error('lighting')
 overview();draw();begin(treeBase[0],treeBase[1]);move(385,553);end();if(treeX<=20)throw Error('tree');draw()
 gifts=[{id:idOf(),x:-153,z:225,color:2,title:'一束花',note:'节日快乐'}];draw()
 let hit=giftHits[0];begin(hit.x,hit.y);move(hit.x,hit.y-110);end();draw()
 if(!reveal||reveal.item!=='花束')throw Error('unbox')
 begin(200,200);guests=[{id:idOf(),kind:1,x:103,y:460,sit:false,X:-110,Z:168},{id:idOf(),kind:0,x:264,y:410,sit:false,X:388,Z:14}];draw()
 let h=guestRects[0];begin(h.x,h.y-80);end()
 if(selectedGuest!==guests[0])throw Error('selection')
 begin(471,663);end();for(let n=0;n<10;n++){now+=.04;draw()}
 if(motion(guests[0]).walk<.3)throw Error('walking')
 changePose('group');for(let n=0;n<185;n++){now+=.05;draw();if(bodyList.some(o=>inSofa(o.s.x,o.s.z)))throw Error('sofa crossing');if(bodyList.every(o=>o.s.seat>.94))break}
 if(bodyList.some(o=>D(o.s.x-treeX,o.s.z-treeZ)<treeClearance()-1))throw Error('tree collision');if(bodyList.some(o=>o.s.seat<.9))throw Error('circle')
 changePose('squat');changePose('sofa');changePose('wave')
 if(!guests[0].sit)throw Error('sofa')
 for(let j=0;j<3;j++){crown=j;wires=[{id:idOf(),pins:[[5,.5],[18,.9]],tone:0,kind:j,gap:26,sag:.13}];draw()}
 if(!Number.isFinite(buffer[11]))throw Error('mesh')`)
 console.log('Topper, lighting, tree relocation, unboxing, walking, group sofa seating, poses, three styles OK')
 run(`{
  const actor=guests[0],before=[actor.X,actor.Z,actor.sit]
  guestMenu(actor)
  $('#panel').children.at(-1).children[2].onclick()
  if(actor.coat!==2||!equal(before,[actor.X,actor.Z,actor.sit]))throw Error('wardrobe changed placement')
  guestMenu(actor,{kind:0,face:'data:image/jpeg;base64,AAAA',mapped:true,coat:2})
  $('#panel').children.at(-1).children[3].onclick()
  let restored=snapshot().guests[0]
  if(!restored.mapped||restored.coat!==3||!restored.face)throw Error('portrait lost')
  guestMenu(actor)
  $('#buttons').children.find(el=>el.textContent==='恢复原脸').onclick()
  if(actor.face||actor.mapped)throw Error('restore face')
  let s=motion(actor),f={x:230,y:540}
  gripPerson(f,{b:actor,s,x:230,y:620})
  f.x=401;f.y=608;guidePerson(f)
  if(!s.lead||!equal(before,[actor.X,actor.Z,actor.sit]))throw Error('premature walk commit')
  releasePerson(f,true)
  if(s.lead)throw Error('stuck lead')
  for(let male of [true,false]){
  let points=0,anchors=new Set()
  room25Cast(male,(p,n,m,u,v,f)=>{
   if(![...p,...n,u,v].every(Number.isFinite)||u<0||u>1||v<0||v>1)throw Error('Room 25 UVs')
   if((-f-102)/4!==m-30)throw Error('Room 25 joint')
   anchors.add(m);points++
  })
  if(points<24000||points%3||anchors.size!==7)throw Error('Room 25 mesh')
  let mesh=courier(male).verts
  if(mesh.length!==points*10||mesh.length<240000||mesh.some(v=>!Number.isFinite(v)))throw Error("invalid human mesh")
  for(let i=0;i<mesh.length;i+=10)if(mesh[i+8]!==-102-4*(mesh[i+9]-10))throw Error('wrong actor rig')
  for(let i=0;i<mesh.length;i+=30){
   let u=[mesh[i+6],mesh[i+16],mesh[i+26]]
   if(Math.max(...u)-Math.min(...u)>.15)throw Error('texture seam')
  }
  }
 }`)
 console.log('Portrait, clothes, pose preservation, drag cancel, UV seams OK')
 const saved={}
 ctx.localStorage={setItem:(k,v)=>saved[k]=v,getItem:k=>saved[k],removeItem:k=>delete saved[k]}
 ctx.URL={createObjectURL:()=>'',revokeObjectURL:noop}
 let index=0
 mock.document.createElement=()=>({...node(),isConnected:true,getContext:()=>g,toDataURL:type=>'data:'+type+';base64,AAAA'+(++index)})
 ctx.clearTimeout=noop
 run('globalThis.cloudUpload=avatarUpload;avatarUpload=localPortraitUpload;globalThis.origFace=scanFace;globalThis.origPose=poseScan;scanFace=poseScan=async()=>null')
 let prevFace=null
 for(let i=0;i<2;i++){
  await run("guestMenu(guests[0]);$('#avatar').onchange({target:{files:[{}]}})")
  await run("$('#buttons').children.find(b=>b.textContent==='使用这张脸').onclick()")
  const face=run("snapshot().guests[0].face")
  assert(face&&face!==prevFace&&run("guests[0].mapped&&faces.has(guests[0].face)"))
  prevFace=face
 }
 run(`{
  let img=new Uint8ClampedArray(320*320*4).fill(192),a=localProfile(img)
  for(let y=126;y<134;y++)for(let x of [92,226])img.fill(14,(y*320+x)*4,(y*320+x+14)*4)
  let b=localProfile(img)
  if(a.length!==121||!a.some((v,i)=>b[i]!==v)||b.some(v=>!Number.isFinite(v)||Math.abs(v)>10))throw Error("local face relief")
  guests[0].sculpt=b
  if(!equal(snapshot().guests[0].sculpt,b))throw Error("shape not saved")
  delete guests[0].sculpt
 }`)
 g.getImageData=()=>({data:new Uint8ClampedArray(320*320*4).fill(175)})
 await run("guestMenu(guests[0]);$('#avatar').onchange({target:{files:[{}]}})")
 await run("$('#buttons').children.find(b=>b.textContent==='使用这张脸').onclick()")
 assert(run("guests[0].sculpt?.length===121&&faces.has(guests[0].face)"))
 console.log("Local facial relief reacts to eye position, replacement and persistence OK")
 // Pose inference is mocked here. Exercise both upload paths including the
 // actual menu callbacks, crop records, animated draw and undo.
 ctx.clearTimeout=noop;nodes["#avatar"].click=noop
 const buttonNamed=label=>run("$('#buttons').children.find(o=>o.textContent==="+JSON.stringify(label)+").onclick()")
 const uploadTest=()=>run("$('#avatar').onchange({target:{files:[{}]}})")
 run(`{
  const p=Array.from({length:33},()=>({x:.5,y:.4,visibility:1}))
  for(const [i,x,y] of [[2,.47,.1],[5,.53,.1],[11,.4,.22],[12,.6,.22],[23,.42,.51],[24,.58,.51],[27,.42,.91],[28,.58,.91]])Object.assign(p[i],{x,y})
  const a=bodyPoints(p)
  if(a.points.length!==6||a.eyes.length!==2)throw Error('pose')
  p[27].visibility=0;if(bodyPoints(p).points)throw Error('partial body')
  poseScan=async()=>a;scanFace=async()=>({eyes:a.eyes,mesh:Array.from({length:478},()=>({x:.5,y:.1,z:0}))})
  guestMenu(guests[0])
 }`)
 let cameraOpened=false
 nodes['#avatarCamera'].click=()=>{cameraOpened=true}
 await buttonNamed('拍照');assert(cameraOpened)
 await run("$('#avatarCamera').onchange({target:Object.assign($('#avatarCamera'),{files:[{}]})})")
 assert(!nodes.dialog.open,'automatic camera fit')
 assert(run("guests[0].outfit&&faces.has(guests[0].outfit)&&snapshot().guests[0].build>=.83"))
 run('draw();guestMenu(guests[0])')
 const before=run('JSON.stringify([guests[0].outfit,guests[0].X,guests[0].Z,guests[0].pose])')
 const oldPortrait=run('guests[0].face')
 await buttonNamed('AI 换脸');await uploadTest()
 assert(!nodes.dialog.open&&run('guests[0].mapped&&guests[0].sculpt.length===121')&&oldPortrait!==run('guests[0].face'))
 assert.equal(before,run('JSON.stringify([guests[0].outfit,guests[0].X,guests[0].Z,guests[0].pose])'))
 const countBefore=run('guests.length')
 run('guestMenu()');await buttonNamed('AI 生成我的形象');await uploadTest()
 assert(!nodes.dialog.open&&run('guests.length')===countBefore+1&&run('guests.at(-1).mapped&&!guests.at(-1).outfit'))
 run('guests.pop();selectedGuest=null;scanFace=async()=>({multiple:true});guestMenu(guests[0])')
 await buttonNamed('AI 换脸');await uploadTest()
 assert(nodes.dialog.open&&nodes['#buttons'].children.some(o=>o.textContent==='选一张脸'))
 run('scanFace=origFace;poseScan=origPose;globalThis.origPet=petPalette;petPalette=async()=>null')
 for(const kind of [4,5]){
  run("guestMenu(null,{kind:"+kind+"})")
  await buttonNamed('上传猫狗照片');await uploadTest()
  await buttonNamed('下一步 · 对齐脸部');await buttonNamed('生成宠物');await buttonNamed('站在树旁')
  assert(run("guests.at(-1).mapped&&guests.at(-1).fur.length===6&&faces.has(guests.at(-1).face)"))
  run('draw();guests.pop();selectedGuest=null')
 }
 run('petPalette=origPet;avatarUpload=cloudUpload')
 ctx.AbortController=AbortController
 ctx.TextDecoder=TextDecoder;ctx.Blob=Blob
 let conversions=0
 run("trellisImage=async()=>{countFree();return fixture()}");ctx.countFree=()=>conversions++;ctx.fixture=require('./sample-mesh.cjs')
 
 ctx.fetch=async(path,o={})=>{
  if(path==='/api/actor-file')return Response.json({id:crypto.randomUUID()})
  if(path.startsWith('data:'))return new Response('portrait')
  if(path.includes('?id='))return new Response(require('./sample-mesh.cjs')())
  if(o.method==='POST'){assert.equal(o.headers['x-confirm'],'meshy-3d');conversions++;return Response.json({id:crypto.randomUUID()})}
  return Response.json({ready:true})
 }
 const confirmModel=async()=>{
  await new Promise(ok=>setImmediate(ok))
  const before=conversions
  await buttonNamed('确认免费建模')
  assert.equal(conversions,before+1)
 }
 run("globalThis.liveGeneration=generateCharacter;generateCharacter=async()=>'data:image/jpeg;base64,AAAA';guestMenu(guests[0])")
 run(`{
  const crop=studioCrop({width:720,height:620})
  const area=$('#panel').children.at(-2)
  area.getBoundingClientRect=()=>({left:0,top:0,width:720,height:620})
  area.setPointerCapture=()=>{}
  const finger=(id,x,y)=>({pointerId:id,clientX:x,clientY:y})
  area.onpointerdown(finger(1,220,88));area.onpointermove(finger(1,405,550));area.onpointerup(finger(1,405,550))
  const selected=crop()
  if(selected.width<190||selected.width>202||selected.height<480)throw Error('incorrect crop')
  area.onpointerdown(finger(1,300,300));area.onpointerdown(finger(2,390,300));area.onpointermove(finger(2,490,300))
  if(crop().width!==selected.width||crop().height!==selected.height)throw Error('pinch changed crop')
  guestMenu(guests[0])
 }`)
 const beforeAI=run("JSON.stringify([guests[0].X,guests[0].Z,guests[0].pose])")
 await buttonNamed('AI 更新形象');await uploadTest();await buttonNamed('下一步 · 选造型');await buttonNamed('确认生成')
 assert(!run("guests[0].generated"))
 assert.equal(conversions,0);await confirmModel();await buttonNamed('使用新形象')
 assert(run("guests[0].generated&&snapshot().guests[0].generated&&!guests[0].sculpt&&!guests[0].outfit"))
 assert.equal(beforeAI,run("JSON.stringify([guests[0].X,guests[0].Z,guests[0].pose])"))
 run('draw();guestMenu()')
 await buttonNamed('拍照');await uploadTest();await buttonNamed('下一步 · 选造型');await buttonNamed('确认生成');await confirmModel();await buttonNamed('加入房间')
 assert(run('guests.at(-1).generated&&snapshot().guests.at(-1).meshId&&!guests.at(-1).face'))
 run("guests.pop();selectedGuest=null;generateCharacter=async()=>{throw Error('credit')};guestMenu(guests[0])")
 await uploadTest();await buttonNamed('下一步 · 选造型');await buttonNamed('确认生成')
 assert(run("$('h2').textContent==='暂时无法生成'&&guests[0].generated"))
 run("generateCharacter=liveGeneration;dlg.close()")
 console.log('Simulated AI avatar confirmation, preview, placement, pose and error handling OK')
 console.log('Headshot, full-body garment fit and cat/dog uploads with simulated landmarks OK')
 await run('openDrafts()')
 run('selectedGuest=null;photos=[];photoImages=[];reset();page=0;begin(506,789);if(page!==1)throw Error("right arrow");begin(119,789);if(page!==0)throw Error("left arrow")')
 await run('importPhotos({target:{files:[{}, {}, {}]}})')
 assert(run('photos.length===3&&slot(0).photo===2&&slot(1).add===true&&page===7'))
 await run('importPhotos({target:{files:[{}]}})')
 assert(run('slot(0).photo===2&&slot(1).photo===3&&slot(2).add===true'))
 run('guests=[];gifts=[];balls=[];wires=[];treeX=treeZ=0;reset();begin(197,791);move(216,421);end();begin(307,791);move(353,532);end()')
 assert(run('balls.length===2&&balls[0].photo===2&&balls[1].photo===3'))
 run('guests.push({id:idOf(),kind:1,sit:true,x:126,y:600,X:-281,Z:80,pose:"sofa"});gifts.push({id:idOf(),title:"花",note:"祝福",x:134,z:121,color:0});overview()')
 await run('saveDraft()')
 run('photos=[];photoImages=[];guests=[];balls=[];gifts=[];reset()')
 await run('resumeDraft(null)')
 assert(run('photos.length===4&&guests[0].sit&&balls[1].photo===3&&gifts[0].note==="祝福"&&wide'))
 run('roomId=idOf()')
 await run('saveDraft()')
 assert(Object.keys(saved).length>=2)
 nodes.main={classList:{add:noop,remove:noop},getBoundingClientRect:()=>({width:390,height:844})}
 nodes.canvas.focus=noop
 run(`dlg.close();drag=null;reveal=null;enterWalk();if(!roaming||eye.z>1100||eye.goal)throw Error('enter')
 for(let i=0;i<68;i++){now+=.04;walkStep(.04)}
 if(eye.z>1100)throw Error('wrong entry')
 keys.add('KeyW');for(let j=0;j<18;j++)walkStep(.04);walkDraw()`)
 assert(run('eye.z<1100&&canvas.width===390&&!canStand(-281,0)&&!canStand(treeX,treeZ)'))
 run('exitWalk();if(roaming||canvas.width!==1080||!wide)throw Error("exit");roomId="";wires=[{pins:[[0,.5],[1,.6]],tone:0}];lights();draw()')
 nodes.dialog.getBoundingClientRect=()=>({left:10,right:360,top:400,bottom:780})
 let tap={clientX:33,clientY:60,target:nodes.dialog,preventDefault:noop}
 run("let sliderTest=$('#panel').children.at(-1).children[0];sliderTest.value='1.7';sliderTest.oninput();draw()")
 assert(run('lampPreview[0].size===1.7&&!wires[0].size'))
 nodes.dialog.onpointerdown(tap);nodes.dialog.onpointerup(tap)
 assert(run('!dlg.open&&snapshot().wires[0].size===1.7'))
 run('lights();if($("#buttons").children.some(b=>["完成","取消"].includes(b.textContent)))throw Error("unnecessary confirmation");hideSheet()')
 assert(run('!lampPreview&&wires[0].size===1.7'))
 run(`let sampleMask=new Uint8ClampedArray(8*6*4).fill(255)
 for(let y=1;y<=4;y++)for(let x=2;x<=5;x++)sampleMask[(y*8+x)*4]=0
 removeEdges(sampleMask,8,6,55)
 if(bounds(sampleMask,8,6).join()!=='2,1,4,4')throw Error("cut bounds")
 clearPatch(sampleMask,8,6,10,50)
 if(bounds(sampleMask,8,6)!==null)throw Error("tap clear")
 if(canvas.height!==1920||stage.width!==canvas.width)throw Error('HD')
 `)
 run(`{
 for(let z of [538,1380,1950]){
  for(let [dx,dy] of [[60,0],[-60,0],[0,50],[0,-50]]){
   reset();zoom=z;wide=z===538
   let pane=[-80,300,-880],before=world(pane)
   begin(dx<0?85:23,209);move((dx<0?85:23)+dx,209+dy);end()
   let after=world(pane)
   if((after[0]-before[0])*dx+(after[1]-before[1])*dy<=0||Math.abs(yaw-orbit)>.001)throw Error("window drag "+[z,dx,dy,before,after])
  }
 }
 reset()
 }
 reset();enterWalk();walkStep(.01);walkDraw()
 canvas.getBoundingClientRect=()=>({width:390,height:844,left:0,top:0});function finger(t,x,y,id=1){let e={pointerId:id,clientX:x,clientY:y,type:t};canvas['on'+t](e)}
 finger('pointerdown',30,92);finger('pointermove',120,92);finger('pointerup',120,92)
 if(eye.dir>=0||eye.x!==0)throw Error("scene right")
 for(let [dx,dy] of [[60,0],[-60,0],[0,50],[0,-50]]){
  homeWalk();walkStep(.01)
  let pane=[-80,300,-880],before=world(pane)
  finger('pointerdown',86,152);finger('pointermove',86+dx,152+dy);finger('pointerup',86+dx,152+dy);walkStep(.01)
  let after=world(pane)
  if((after[0]-before[0])*dx+(after[1]-before[1])*dy<=0)throw Error("walk window drag "+[dx,dy,before,after])
 }
 homeWalk()
 finger('pointerdown',65,666);finger('pointermove',65,541)
 for(let i=0;i<24;i++){now+=.04;walkStep(.04)}
 if(eye.z>=700||eye.fov!==1)throw Error("forward")
 finger('pointerdown',310,164,2);finger('pointermove',356,165,2)
 if(eye.dir>=0||eye.fov!==1)throw Error("walk and look")
 finger('pointerup',356,165,2);finger('pointerup',65,541)
 homeWalk();finger('pointerdown',71,666);finger('pointermove',169,666)
 for(let i=0;i<16;i++){now+=.04;walkStep(.04)}
 if(eye.x<150)throw Error("strafe")
 finger('pointerup',169,666)
 homeWalk()
 finger('pointerdown',60,610);finger('pointermove',60,724)
 for(let i=0;i<39;i++){now+=.04;walkStep(.04)}
 if(eye.z<1490)throw Error("hall")
 finger('pointerup',60,724)
 for(let [x,z] of [[0,770],[637,271],[620,-331],[0,-709],[-798,-532],[-782,331]]){
  eye.goal=destination(x,z)
  for(let n=0;n<245&&eye.goal;n++){now+=.025;walkStep(.025)}
  if(D(eye.x-x,eye.z-z)>30)throw Error('unreachable '+[x,z,eye.x,eye.z])
 }
 homeWalk();walkStep(.01)
 finger('pointerdown',195,384);finger('pointermove',234,384);finger('pointerup',234,384);walkStep(.01)
 if(yaw<=0||eye.x!==0)throw Error("turn")
 finger('pointerdown',30,155);finger('pointerdown',240,165,2);finger('pointermove',348,165,2)
 if(eye.fov<=1||eye.stance!==315||eye.tilt!==.075)throw Error("zoom")
 finger('pointerup',30,155);finger('pointerup',348,165,2)
 homeWalk()
 finger('pointerdown',35,205);finger('pointerdown',307,205,2)
 for(let i=1;i<=12;i++){finger('pointermove',35,205+i*17);finger('pointermove',307,205+i*17,2);walkStep(.03)}
 finger('pointerup',35,409);finger('pointerup',307,409,2)
 if(eye.y>140||eye.tilt!==.075||eye.fov!==1)throw Error('crouch drift')
 finger('pointerdown',370,180);finger('pointermove',370,544);finger('pointerup',370,544)
 if(eye.tilt>-.32)throw Error('low angle')
 finger('pointerdown',60,249);finger('pointerdown',306,249,2);finger('pointerup',60,249);finger('pointerup',306,249,2)
 if(eye.stance!==315||eye.tilt!==0)throw Error('stand reset')
 finger('pointerdown',60,450);finger('pointerdown',306,450,2)
 for(let n=1;n<=12;n++){finger('pointermove',60,450-n*17);finger('pointermove',306,450-n*17,2);walkStep(.03)}
 walkDraw();finger('pointerup',60,246);finger('pointerup',306,246,2)
 if(eye.y<470||eye.y>539||eye.tilt!==0)throw Error('high view')
 homeWalk()
 finger('pointerdown',117,830);finger('pointermove',117,741);finger('pointerup',117,741);walkDraw()
 page=3;walkDraw();page=0;if(!walkTray)throw Error("tray")
 for(let i=0;i<3;i++){finger('pointerdown',21,50);finger('pointerup',21,50);now+=.1}
 if(roaming)throw Error("double tap")
 `)
 console.log('Horizontal motion, tree drag, pinch, hidden inventory, double tap exit OK')
 run(`for(let s=0;s<3;s++){
   changeTree(s);treeX=0;treeZ=0
   let point=standPoint({kind:0},-224,311)
   let repeat=standPoint({kind:0},...point)
   if(D(point[0]-repeat[0],point[1]-repeat[1])>.01||point[0]>tableX+195)throw Error("table waypoint drift")
   let person={id:idOf(),kind:2,X:36,Z:48,sit:false},ms=motion(person),r=treeClearance()
   if(D(ms.x,ms.z)<r-.01)throw Error("legacy intersect")
   ms.x=-465;ms.z=0;person.X=451;person.Z=0
   for(let j=0;j<148;j++){now+=.04;advanceGuest(person,ms);if(D(ms.x,ms.z)<r-.02)throw Error("path inside tree")}
   if(ms.x<445)throw Error("path blocked")
 }
 lights();let pickLamp=$("#panel").children.at(-1).children[0];pickLamp.value='1.4';pickLamp.oninput();pickLamp.onchange()
 if(wires[0].size!==1.4)throw Error("not saved")
 dlg.onpointerdown({target:dlg,clientX:58,clientY:451});dlg.onpointerup({target:dlg,clientX:58,clientY:527,preventDefault(){}})
 if(dlg.open)throw Error('sheet stays')
 `)
 console.log('All tree clearances, collision routing, instant lamp commit and swipe-down OK')
 run(`guests=[];guestRects=[];balls=[];wires=[];gifts=[{id:idOf(),x:160,z:235,title:'星星',note:'',color:2}];treeX=0;treeZ=0;overview();draw()
 let boxTest=gifts[0],deskPoint=world([tableX,100,tableZ]),pickup=giftHits[0]
 begin(pickup.x,pickup.y);move(deskPoint[0],deskPoint[1]-22)
 if(!onTable(boxTest.x,boxTest.z))throw Error('missed table')
 for(let n=0;n<90;n++)step(.007)
 let body=parcelState(boxTest)
 if(body.h<120)throw Error('not lifted')
 end();let bounced=false
 for(let n=0;n<170;n++){step(.007);if(body.v>1)bounced=true}
 if(!bounced||body.h!==93)throw Error('table impact')
 if(canPlace({},tableX+32,tableZ))throw Error('overlap')
 liftParcel(boxTest,195,320);dropParcel(boxTest)
 for(let n=0;n<200;n++)step(.007)
 if(body.h!==0)throw Error('ground impact')
 eye.x=-240;eye.z=845
 let route=destination(-530,230)
 if(!route?.next)throw Error('table bypass')
 let total=(t,power)=>{now=t;spots=[];glowPass=[];count=0;idx=-1;bulb([0,220,85],'#ffd78b',0,0,1,power);return packEmitters()[cells*4+7]}
 const levels=Array.from({length:24},(_,i)=>total(i*.21,2))
 if(Math.max(...levels)>Math.min(...levels)*1.1||Math.min(...levels)<total(.6,.3)*4)throw Error('lamp range or excessive flicker')
 for(const size of [.35,1,2.5]){
  let reference
  for(const kind of [0,1,2]){
   glowPass=[];count=0;bulb([0,220,85],'#ffd78b',kind,0,size,2.5)
   const light=JSON.stringify([glowPass,buffer[4],buffer[5],buffer[6],buffer[7]])
   if(reference&&light!==reference)throw Error('shape changed the lamp power or area')
   reference=light
  }
 }
 function nearby(x,y,z){
  let a=packEmitters(),ptr=a[4*(Math.floor((x+384)/32)+24*Math.floor((y+64)/32)+576*Math.floor((z+384)/32))],ids=[]
  while(ptr){ids.push(a[ptr*4]);ptr=a[ptr*4+1]}
  return ids
 }
 glowPass=[];count=0
 bulb([-160,220,85],'#ffd78b',0,0,1,1)
 bulb([160,220,85],'#94deff',0,1,1,1)
 let left=nearby(-160,220,85),right=nearby(160,220,85)
 if(left.length!==1||right.length!==1||left[0]===right[0]||nearby(0,220,85).length)throw Error('lamp clusters')
 if(lightData[left[0]*4+19]>55||!nearby(-160,293,85).includes(left[0]))throw Error('classic lamp reach')
 if(count!==12*11)throw Error('unexpected socket geometry')
 if(lightData[left[0]*4+4]<=lightData[left[0]*4+6]||lightData[right[0]*4+4]>=lightData[right[0]*4+6])throw Error('lamp colors')
 bulb([-152,220,85],'#ffd78b',0,1,1,1)
 if(nearby(-160,220,85).length!==2||glowPass[0][1][0]===glowPass[2][1][0])throw Error('independent sources')
 {
  glowPass=[];count=0
  bulb([-80,height*.2,60],'#ffd78b',0,0,1,1)
  bulb([-80,height*.2,-60],'#ffd78b',1,1,1,1)
  const reflected=packBounce()
  if(!(reflected[10]>0&&reflected[26]<0&&reflected[12]>reflected[14]))throw Error('lamp bounce direction')
  glowPass=[]
  if(packBounce().some(Boolean))throw Error('stale lamp reflection')
  const savedCity=city
  let reference
  for(city=0;city<8;city++){
   count=0;glowPass=[]
   garland({pins:[[5,.5],[18,.9],[42,.6]],tone:0,sag:city<3?.13:.34})
   if(!glowPass.length||count!==glowPass.length*66)throw Error('visible cable geometry in room '+city)
   const data=JSON.stringify([glowPass,Array.from(buffer.subarray(0,count))])
   if(reference&&reference!==data)throw Error('lamp path changed with room '+city)
   reference=data
  }
  city=savedCity
 }
 console.log('Separate lamp records, empty space and independent phases OK')
 `)
 console.log('Surface picking, tabletop landing, floor bounce, path planning, local light response OK')
 run(`{
  for(let i=0;i<8;i++){changeRoom(i);if(city!==i||count<5000)throw Error("room variant")}
  changeRoom(4);restoreFurniture({});overview();draw()
  let p=world([tableX,82,tableZ]),d=furnitureAt(...p)
  if(!d||d.key!=='table')throw Error("table picking")
  let oldX=tableX;placeFurniture(d,p[0]-26,p[1]+18)
  if(oldX===tableX)throw Error("table placement")
  let human={id:idOf(),kind:1,X:-170,Z:80,sit:true},dog={id:idOf(),kind:5,X:200,Z:350,sit:false}
  guests=[human,dog];let s=motion(human);s.job='book';s.until=now+5
  draw();if(!s.read)throw Error('read')
  s.job='coffee';draw();if(!s.sip)throw Error('coffee')
  const savedRoom=snapshot();clearDecor()
  if(guests.length||gifts.length||wires.length||balls.length)throw Error('clear')
  undo();if(guests.length!==2||tableX!==savedRoom.tableX)throw Error('undo')
 }`)
 console.log('Rooms, furniture, guest activity, clear and undo OK')
 run(`{
  guests=[];guestRects=[];gifts=[];treeX=treeZ=0;selectedGuest=null;drag=null;dlg.close()
  for(let i of [2,4]){
   changeRoom(i);restoreFurniture({});reset();enterWalk(true)
   if(!roaming||!freeWalk)throw Error('walk mode')
   if(i===4&&canStand(654,-172))throw Error("entered stove")
   const start=eye.z
   finger('pointerdown',60,680);finger('pointermove',60,535)
   for(let n=0;n<12;n++){now+=.035;walkStep(.035)}
   finger('pointerup',60,535)
   if(eye.z>start-74)throw Error('joystick stalled')
   for(let [x,z] of [[-333,-467],i===4?[367,199]:[711,-193],[0,794]]){
    x*=shellSizes[i][0];z*=shellSizes[i][1]
    eye.goal=destination(x,z)
    for(let n=0;n<420&&eye.goal;n++){now+=.025;walkStep(.025)}
    if(D(eye.x-x,eye.z-z)>42)throw Error('walk blocked '+[i,x,z,eye.x,eye.z])
   }
   exitWalk()
  }
  console.log("Walk control and window-hearth-tree routes OK")
  changeRoom(0);changeTree(0);reset();balls=[];wires=[]
  lights();$('#buttons').children.find(b=>b.textContent==='一键节日布置').onclick()
  if(balls.length!==15||wires.length!==4||wires.some(w=>w.pins.length!==9))throw Error('sample layout '+balls.length)
  enterWalk()
  if(eye.z!==817||!roaming)throw Error('sample eye '+eye.z)
  exitWalk()
  const manual=wires.pop()
  enterWalk()
  if(eye.z!==817||!roaming)throw Error('hand-strung camera')
  wires.push(manual)
  exitWalk()
  {
   for(const b of balls){
    b.a=0;ornament(b)
    const q=suspension(b.pin,b.angle)
    if(q[1]<=b.c[1]||D(q[0]-b.c[0],q[2]-b.c[2])>.001)throw Error('not hanging under twig')
   }
   let heading=yaw
   for(const held of [false,true]){
    drag={type:'ball',x:270,y:410,x0:270,y0:410,vx:0,old:balls[0],born:now-(held?.38:0)}
    move(300,411)
    if(held?drag.type!=='ball':drag.type!=='tree'||yaw===heading||drag.old)throw Error('turn across ornament / hold to move')
    yaw=heading;drag=null
   }
   const before=balls[0].pin,clone={...balls[0],id:idOf(),i:8,photo:0,size:.77}
   balls.push(clone)
   if(!tidyTree()||clone.pin!==before||balls.length!==16||balls[0].pin===before)throw Error('keep the photo and separate neighbours')
   balls.pop();balls[0].pin=before
   glowPass=[];count=0;idx=-1;F=0
   for(let i=0;i<4;i++)bulb([0,220,160],'#ffd78b',0,0,1,1)
   let peak=glowPass[0][1][0],radius=buffer[4],cores=buffer.slice(0,count);balanceLamps()
   if(!cores.every((value,i)=>value===buffer[i]))throw Error('overlap dimmed the filaments')
   if(buffer[4]!==radius)throw Error('crowding changed bulb size')
   if(!glowPass.every(q=>q[1][0]<peak*.62&&q[1][0]>0))throw Error('overlapping lamps')
   if(sceneFocus()<.9)throw Error('tree not framed')
  }
  const original=snapshot().balls;stageLights(false)
  if(!equal(snapshot().balls,original))throw Error('ornaments changed')
  for(const i of [1,2,3,4]){
   changeTree(i);balls=[];stageLights(true)
   if(wires.length!==4||wires.some(w=>w.pins.some(p=>!paths[p[0]])))throw Error('shape variant '+i)
  }
  changeRoom(0);restoreFurniture({});treeX=treeZ=0
  for(let kind of [0,4,5]){
   const who={id:idOf(),kind,X:-516,Z:170,sit:false}
   const state=motion(who)
   state.x=-516;state.z=-270
   for(let j=0;j<210;j++){now+=.04;advanceGuest(who,state)
    if(inSofa(state.x,state.z))throw Error('inside sofa '+kind)
   }
   if(D(state.x+516,state.z-170)>6)throw Error('cannot walk around sofa '+kind)
  }
  console.log('Front-to-back sofa barrier for adults, cats and dogs OK')
  console.log("Sample arrangement, camera, preserved ornaments and five silhouettes OK")
 }`)
 run(`{
  changeRoom(0);changeTree(0);guests=[];treeSpot(-156,-592);draw()
  const h=project([0,0,0])[1]-project([0,height+23,0])[1]
  if(h<320||treeBase[1]>687)throw Error('small or hidden window tree '+h)
  begin(...treeBase);move(treeBase[0],treeBase[1]-80);end()
  if(treeZ!==roomEdge(0,-2000,treeWidths[style])[1])throw Error('window drag '+treeZ)
 }`)
 run(`{
  changeTree(1);stageLights(true,true)
  if(style!==0||balls.length!==15||wires.length!==4)throw Error('sample in room')
  const room=snapshot()
  clearTreeOnly()
  if(balls.length||wires.length||!equal(room.gifts,gifts)||treeZ!==room.treeZ)throw Error('tree-only clear')
 }`)
 await run('undo()')
 assert(run('balls.length===15&&wires.length===4'))
 run(`{let seen=[];const original=jewelIcon;jewelIcon=(i,...a)=>{seen.push(i);return original(i,...a)};for(const p of [3,4]){page=p;drawShelf()}jewelIcon=original;if(seen.join()!=='9,10,11,12,13,14')throw Error('tray gap '+seen)}`)
 run(`{
  guests=[];guestRects=[];gifts=[];balls=[];wires=[];drag=null;dlg.close();selectedGuest=null;ready=true
  startRoom()
  for(const i of [0,1,3,4,5,6,7]){
   changeRoom(i);layoutFor(i);treeX=treeZ=0;overview();walkDraw()
   roomArrival();walkDraw()
   if(!canStand(eye.x,eye.z)||!shelfOpen())throw Error('room arrival '+i)
   frameLiveTree();walkDraw()
   page=0
   const point=(type,x,y)=>finger('pointer'+type,390*x/walkWidth,844*y/walkHeight)
   const trayX=walkWidth/2-73*walkScale(),trayY=shelfCenter()
   point('down',trayX,trayY)
   point('move',walkWidth*.5,walkHeight*.48)
   point('up',walkWidth*.5,walkHeight*.48)
   if(balls.length!==1)throw Error('edit ornament '+i)
   walkDraw()
   const [bx,by]=project(balls[0].c)
   point('down',bx,by);now+=.35;point('move',trayX,trayY);point('up',trayX,trayY)
   if(balls.length)throw Error('detach '+i)
   const lx=walkWidth/2-223*walkScale()
   point('down',lx,trayY)
   for(let j=0;j<10;j++)point('move',(.32+j*.04)*walkWidth,.53*walkHeight)
   point('up',.68*walkWidth,.53*walkHeight)
   if(!wires.length||wires[0].pins.length<2)throw Error('edit lights '+i)
   const strand=wires[0],originalCount=strand.pins.length
   const [endX,endY]=project(onSurface(strand.pins.at(-1)))
   point('down',endX,endY)
   if(![...fingers.values()][0]?.wire)throw Error('connector missed '+i)
   point('move',.36*walkWidth,.54*walkHeight);point('up',.36*walkWidth,.54*walkHeight)
   if(wires.length!==1||wires[0]!==strand||strand.pins.length<=originalCount)throw Error('connector release '+i)
   const kept=strand.pins.length
   const [ex,ey]=project(onSurface(strand.pins.at(-1)))
   point('down',ex,ey);point('move',.5*walkWidth,.45*walkHeight);point('up',.5*walkWidth,.93*walkHeight)
   if(wires[0]!==strand||strand.pins.length<kept)throw Error('low release lost wire')
   wires=[]
   const beforeLight=lit,[starX,starY]=project([0,height+23,0])
   point('down',starX,starY);now+=.84;walkStep(.025);point('up',starX,starY)
   if(lit===beforeLight||full)throw Error('topper switch '+i)
   for(const expanded of [false,true]){
    toggleScreen(expanded)
    const initial=eye.fov
    finger('pointerdown',142,320);finger('pointerdown',248,480,2)
    finger('pointermove',142,267);finger('pointermove',248,552,2)
    if(eye.fov<initial*1.2)throw Error('no zoom in '+i)
    finger('pointermove',171,359);finger('pointermove',216,443,2)
    if(eye.fov>initial*.88)throw Error('no zoom out '+i)
    finger('pointerup',171,359);finger('pointerup',216,443,2)
    if(eye.goal)throw Error('pinch moved camera')
    toggleScreen(false);frameLiveTree()
   }
   const frameX=()=>world([-202,300,-760])[0]
   for(const immersive of [false,true]){
    toggleScreen(immersive)
    const before=frameX()
    finger('pointerdown',372,188);finger('pointermove',314,188);finger('pointerup',314,188);walkStep(0)
    if(frameX()>=before-8||eye.goal)throw Error('left drag reversed '+i)
    finger('pointerdown',372,188);finger('pointermove',430,188);finger('pointerup',430,188);walkStep(0)
    if(Math.abs(frameX()-before)>1)throw Error('right drag reversed '+i)
   }
   toggleScreen(false)
   for(const immerse of [false,true]){
    toggleScreen(immerse)
    const native=(...pts)=>lensTouch({touches:pts.map(([clientX,clientY])=>({clientX,clientY})),cancelable:true,preventDefault(){}})
    const near=[178,392],far=[222,492],init=eye.fov
    const scale=world([88,280,0])[3]
    finger('pointerdown',178,392)
    native(near,far);native([160,255],[251,780])
    if(eye.fov<init*1.7||world([88,280,0])[3]<scale*1.7)throw Error('touch lens did not enlarge scene')
    native([190,400],[210,451])
    if(eye.fov>=init*.9||world([88,280,0])[3]>=scale*.9)throw Error('touch lens did not shrink scene')
    native(near);native()
    if(fingers.size||touchLens||eye.goal)throw Error('touch lens failed to release')
    toggleScreen(false);frameLiveTree()
   }
   const entryZ=eye.z,initialLens=eye.fov
   const px=tableX<0?281:109;finger('pointerdown',px,623);finger('pointerup',px,623)
   if(!eye.goal||!footfall||full||!shelfOpen())throw Error('edit tap '+i)
   for(let n=0;n<130&&eye.goal;n++){now+=.03;walkStep(.03)}
   if(eye.fov!==initialLens||D(eye.x-treeX,eye.z-treeZ)<cameraRadius())throw Error('walking altered zoom or entered tree '+i)
   if(eye.z>entryZ-60)throw Error('edit did not walk '+[i,entryZ,eye.z])
   frameLiveTree();walkDraw()
   const [u,v]=baseHandle()
   if(v>walkHeight-170*walkScale())throw Error('tray covers root '+[i,v])
   finger('pointerdown',u*390/walkWidth,v*844/walkHeight);finger('pointermove',u*390/walkWidth+35,v*844/walkHeight-28);finger('pointerup',u*390/walkWidth+35,v*844/walkHeight-28)
   if(treeX<15||treeZ>=0)throw Error('cannot relocate '+[i,treeX,treeZ])
   const start=eye.z
   finger('pointerdown',59,560);finger('pointermove',59,477)
   for(let n=0;n<11;n++){now+=.03;walkStep(.03)}
   finger('pointerup',59,477)
   if(Math.abs(eye.z-start)>1)throw Error('drag caused walk '+i)
   const camera=()=>[eye.x,eye.y,eye.z,eye.dir,eye.tilt,eye.fov,yaw]
   const old=camera();toggleScreen(true);walkDraw()
   if(!full||!equal(old,camera()))throw Error('fullscreen moved camera')
   finger('pointerdown',62,656);finger('pointermove',155,656)
   for(let n=0;n<10;n++){now+=.03;walkStep(.03)}
   finger('pointerup',155,656)
   if(Math.abs(eye.x-old[0])>1)throw Error('hidden joystick '+i)
   finger('pointerdown',377,165);finger('pointermove',377,819);finger('pointerup',377,819)
   if(eye.tilt<-.30||eye.tilt>.46)throw Error('tilt limit '+i)
   finger('pointerdown',101,309);finger('pointerdown',240,309,2)
   finger('pointerup',101,309);finger('pointerup',240,309,2)
   if(eye.tilt!==0)throw Error('level '+i)
   let after=camera();toggleScreen(false)
   if(full||!equal(after,camera()))throw Error('exit reset')
   eye.x=tableX;eye.z=tableZ;ensureWalkSpace()
   if(!canStand(eye.x,eye.z))throw Error('stuck in table')
   treeX=treeZ=0;frameLiveTree()
   eye.x=0;eye.z=(i===4?860:1020)*shellSizes[i][1];eye.dir=0;eye.tilt=0;eye.fov=1;resizeWalk();walkStep(0);walkDraw()
   const [xw,yw]=world([(i===4?-490:-535)*shellSizes[i][0],366,(i===4?-781:-1010)*shellSizes[i][1]])
   point('down',xw,yw);point('up',xw,yw)
   if(!eye.goal||full||!shelfOpen())throw Error('glass tap '+i)
   for(let j=0;j<510&&eye.goal;j++){now+=.025;walkStep(.025)}
   if(eye.z>(i===4?-400:-705)*shellSizes[i][1])throw Error('blocked at '+[i,eye.x,eye.z])
   walkDraw()
   if(!canStand(eye.x,eye.z))throw Error('window '+i)
   if(Math.abs(eye.tilt)>.001||eye.fov<1.08)throw Error('not level at glass '+[i,eye.tilt,eye.fov])
   eye.tilt=.32;walkStep(0)
   const nearZ=eye.z-260,nearX=eye.x+46
   if(Math.abs(world([nearX,10,nearZ])[0]-world([nearX,450,nearZ])[0])>.01)throw Error('leaning post')
   const floor=world([nearX,7,nearZ]),hit=floorPoint(floor[0],floor[1],true)
   if(D(hit[0]-nearX,hit[1]-nearZ)>.1)throw Error('floor projection '+i)
  }
  console.log('All seven layouts pass live relocation, walking, full screen, window and collision tests')
 }`)
 console.log('HD, mask, trim, tap removal OK')
 console.log('Walk, collision, editor restoration, live lights and outside dismissal OK')
 console.log('Photo paging and append, multiple uploads, editable solo restore, room isolation OK')
 console.log('3D model, hanging, branch load, pendulum, relocation, wire continuation, tree and room change, photo inclusion verified')
})
setTimeout(()=>{},10)
