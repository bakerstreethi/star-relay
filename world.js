const seats=[-392,-281,-170]
function lounge(){
 const X=u=>-281+(u-.5)*432
 function panel(l,r,t,b,y0,y1,z0,z1){
  let point=(u,v)=>vertex([X(u),v===t?y0:y1,v===t?z0:z1],white,23,u,v)
  point(l,t);point(r,t);point(r,b);point(l,t);point(r,b);point(l,b)
 }
 box(-281,98,-100,401,156,32,[.32,.145,.074],38)
 // Rolled backrest, rounded end caps and stitched hide on the wall side.
 tube([-481,172,-99],[-81,172,-99],22,22,[.425,.176,.09],38,32)
 for(let x of [-481,-81]){
  let s=x< -280?-1:1
  tube([x,172,-99],[x+s*3,172,-99],22,.2,[.34,.136,.067],38,28)
 }
 for(let n=0;n<=5;n++){
  let x=-478+n*79
  tube([x,34,-117],[x,153,-117],.9,.9,[.235,.082,.045],38,6)
 }
 box(-281,52,-26,357,64,113,[.28,.12,.06],24)
 if(fabric===0)panel(0,1,0,.46,201,96,-95,-68)
 else{
  for(let x of seats){
   let color=[.51,.26,.157],h=fabric===1?222:fabric===2?168:195
   box(x,h*.5+41,-69,109,h-82,38,color,38)
   tube([x-54,h-4,-69],[x+54,h-4,-69],19,19,color,38,22)
   for(let u of [-51,51])tube([x+u,104,-49],[x+u,h,-49],1.2,1.2,[.78,.54,.3],38,6)
   if(fabric===1)for(let y of [134,181])for(let dx of [-26,26])tube([x+dx,y,-50],[x+dx,y,-45],5,3,[.29,.19,.09],38,9)
  }
 }
 panel(.106,.894,.384,.518,105,99,-68,43)
 panel(.105,.895,.51,.998,99,4,44,44)
 for(let s of [-1,1]){
  let x=-281+s*181
  box(x,89,-30,37,122,130,[.32,.112,.048],38)
  tube([x,138,-84],[x,138,42],25,25,[.48,.205,.101],38,16)
  panel(s===-1?0:.89,s===-1?.11:1,.17,1,169,6,46,46)
 }
 for(let j of [0,2]){
  let x=seats[j]
  if(guests.some(o=>o.sit&&Math.abs(coords(o)[0]-x)<46))continue
  function pt(a,b,side=1){
   let f=(1-a*a)*(1-b*b)
   return [x+35*a+b*(j?8:-8),139+34*b-a*(j?8:-8)+2*f,-38-11*b+23*f*side]
  }
  for(let a=-4;a<4;a++)for(let b=-4;b<4;b++){
   let u=a/4,v=b/4
   for(let s of [-1,1])quad(pt(u,v,s),pt(u+.25,v,s),pt(u+.25,v+.25,s),pt(u,v+.25,s),mul(j?[.145,.29,.21]:[.69,.18,.115],.83+v*.22-u*.13),25)
  }
 }
 // Floor lamp with a pleated linen shade and brass stem.
 const x=-532,z=-204
 tube([x,7,z],[x,345,z],4,3,gold,4,10)
 tube([x,8,z],[x,17,z],38,33,[.35,.19,.067],4,24)
 tube([x,334,z],[x,403,z],66,43,[1,.68,.33],26,48)
 for(let [y,r] of [[334,66],[403,43]])tube([x,y,z],[x,y+2,z],r,r,gold,4,36)
}
let crown=0,treeX=0,treeZ=0,lightLevel=0,gifts=[],selectedGuest=null,bodyList=[],openBox=null,starTime=0
let giftHits=[],treeBase=[],guestMotion=new Map(),flakeSeed=0
const world=p=>project(p,orbit,true)
function floorPoint(x,y,free=false){
 if(roaming){
  const v=(y-walkHeight/2)/walkFocal,u=(x-walkWidth/2)/walkFocal
  const d=(eye.y-7)/Math.max(.035,(liveRoom?Math.tan(eye.tilt)+v:sin(eye.tilt)+v*cos(eye.tilt)))
  const [a,b]=rotation(u*d,((liveRoom?-1:sin(eye.tilt)*v-cos(eye.tilt)))*d,-eye.dir)
  return [eye.x+a,eye.z+b]
 }
 let h=7-cy,r=(y-430)/zoom
 let z=(r*(1080-h*sin(pitch))+h*cos(pitch))/Math.max(.06,sin(pitch)+r*cos(pitch))
 z=free?clamp(z,-1180,1060):clamp(z,-942,1040)
 let u=(x-270-shift)*(1080-z*cos(pitch)-h*sin(pitch))/zoom
 let [X,Z]=rotation(u+panX,z,-orbit)
 return free?[X,Z]:roomEdge(X,Z,51)
}
function focusTree(){
 let [x,z]=offset()
 zoom=480*(1080-z)/(height+50)
 shift=-x*zoom/(1080-z)
 cy=height*.5+21-z*.084
}
// Keep the canopy and its basket between the top controls and the tray.
function frameRoom(){
 const [x,z]=offset(),depth=1080-z
 pitch=.115;cy=height*.5+26-z*Math.tan(pitch)
 zoom=clamp(depth*418/(height+50),540,965)
 shift=clamp(26-x*zoom/depth,-178,178)
}
function treeSpot(x,z){action(()=>placeRoomTree(x,z));overview()}
function sceneMove(){
 ask('摆放圣诞树','拖动树脚，或选一个位置。')
 for(let [label,x,z] of [['靠窗',...(city===4?[-66,-1200]:city===6?[-116,-1200]:[-156,-1200])],[[0,2,4].includes(city)?'炉边':'窗侧',city===4?139:235,city===4?95:-149],['地毯中央',0,0]])button('#buttons',label,()=>{treeSpot(x,z);dlg.close()})
 button('#buttons','返回',()=>dlg.close())
}
const circleShadow=(x,z,w,d)=>{
 let [u,v,,k]=world([x,7,z])
 if(v<0||v>970)return
 g.save();g.translate(u,v);g.scale(1,d/w*.36);halo(0,0,w*k,'#080402',.82);g.restore()
}
function loadBody(){loadRig(true);loadRig(false)}
function loadRig(male){
 let v=courier(male).verts;idx=-2;F=0;count=0
 for(let i=0;i<v.length;i+=10)vertex([v[i],v[i+1],v[i+2]],[v[i+3],v[i+4],v[i+5]],v[i+9]+20,v[i+6],v[i+7],v[i+8])
 const rigEnd=count/11
 // Cup and hand are drawn in the same actor pass. The origin is the grip.
 const clay=[.67,.58,.435],from=count
 const ring=(y,r,Y,R,c)=>tube([-.042,y,0],[-.042,Y,0],r,R,c,24,28)
 ring(-.029,.001,-.028,.021,clay)
 ring(-.028,.021,-.023,.025,clay)
 ring(-.023,.025,.028,.028,clay)
 ring(.028,.028,.029,.025,[.924,.821,.629])
 ring(.029,.025,.023,.024,clay)
 ring(.023,.024,.0232,0,[.102,.052,.021])
 for(let j=0;j<16;j++){
  let pt=k=>[-.019+.019*sin(k*Math.PI/16),.017*cos(k*Math.PI/16),0]
  tube(pt(j),pt(j+1),.0038,.0038,clay,24,8)
 }
 for(let i=from;i<count;i+=11)buffer[i+4]=-8
 readingMesh()
 upload(male?4:3);meshes[male?4:3].rigEnd=rigEnd
}
const faceMaps=new Map()
function usePortrait(b){
 let img=(b.mapped||b.generated)&&faces.get(b.face)
 gl.uniform1i(loc('generatedAtlas'),img&&b.generated?1:0)
 const rig=img&&b.generated&&b.rig
 const customHead=!!(img&&b.generated&&(rig||b.profile?.length===120))
 gl.uniform3f(loc('identity'),rig?clamp(+rig.jaw||1,.85,1.15):1,rig?clamp(+rig.cheek||1,.88,1.12):1,rig?1:0)
 gl.uniform1f(loc('headwear'),b.trim===5?1:b.trim===4?2:0)
 gl.uniform1f(loc('hairLength'),b.hair===3?-.86:b.hair===1?.82:b.hair===4?.4:0)
 gl.uniform1f(loc('bodyRatio'),customHead?clamp(b.build||1,.8,1.2):0)
 const spans=b.profile
 const center=customHead&&!rig?clamp((spans[54]+spans[55]+spans[60]+spans[61])/4,269,301):288
 const wide=customHead&&!rig?clamp((spans[61]-spans[60])/132,.83,1.15):1
 if(rig)gl.uniform4f(loc('facialMap'),128+clamp(+rig.dx||0,-32,32),126+clamp(+rig.dy||0,-32,32),clamp(+rig.scale||1,.75,1.48),2)
 else gl.uniform4f(loc('facialMap'),center,customHead?(wide>1.04?78:87):b.kind%2?87:92,wide,customHead?1:0)
 gl.uniform1f(loc('photoBuild'),img&&faces.has(b.outfit)?b.build||1:0)
 const shape=img&&Array.isArray(b.sculpt)&&b.sculpt.length===121&&b.sculpt.every(v=>Number.isFinite(v)&&Math.abs(v)<=10)?b.sculpt:null
 gl.uniform1i(loc('fitted'),shape?1:0)
 if(shape)gl.uniform1fv(loc('relief[0]'),shape)
 gl.uniform1i(loc('hasPortrait'),img?1:0)
 if(!img){
  gl.activeTexture(gl.TEXTURE0+14);gl.bindTexture(gl.TEXTURE_2D,textures[b.kind%2?8:9])
  gl.uniform1i(loc('portrait'),14);return
 }
 const outfit=faces.get(b.outfit)
 const key=outfit?b.face+b.outfit:b.face
 let t=faceMaps.get(key)
 if(!t){
  if(faceMaps.size>=12){
   const key=faceMaps.keys().next().value
   gl.deleteTexture(faceMaps.get(key));faceMaps.delete(key)
  }
  if(outfit){
   const sheet=photoCanvas(512,320),ctx=sheet.getContext('2d')
   ctx.drawImage(img,0,0,320,320);ctx.drawImage(outfit,320,0,192,320);img=sheet
  }
  t=gl.createTexture();faceMaps.set(key,t)
  gl.activeTexture(gl.TEXTURE0+14);gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.generateMipmap(gl.TEXTURE_2D)
 }
 gl.activeTexture(gl.TEXTURE0+14);gl.bindTexture(gl.TEXTURE_2D,t)
 gl.uniform1i(loc('portrait'),14)
}
let petImages=[]
function bindPetImages(){
 const images=guests.map(o=>o.kind>=4&&o.mapped&&faces.get(o.face))
 if(!images.some(Boolean))return
 if(images.length!==petImages.length||images.some((im,i)=>im!==petImages[i])){
  const sheet=photoCanvas(768,576),ctx=sheet.getContext('2d')
  images.forEach((im,i)=>{if(im)ctx.drawImage(im,i%4*192,Math.floor(i/4)*192,192,192)})
  texture(14,sheet);petImages=images
 }else{
  gl.activeTexture(gl.TEXTURE0+14);gl.bindTexture(gl.TEXTURE_2D,textures[14])
  gl.uniform1i(loc('portrait'),14)
 }
}
function drawActors(){
 for(let {b,s,h} of bodyList){
  let m=meshes[3+b.kind%2];if(!m)continue
  gl.bindVertexArray(m.vao)
  const [x,z,dy,dz]=chairPlacement(s,h)
  gl.uniform4f(loc('actor'),x,z,h,s.a)
  gl.uniform2f(loc('seatOffset'),dy,dz)
  gl.uniform4f(loc('pose'),s.seat,s.squat,s.wave,s.walk)
  gl.uniform3f(loc('idlePose'),s.read||0,s.sip||0,s.rest||0)
  if(!b.meshId)usePortrait(b)
  else{
   gl.uniform1i(loc('fitted'),0);gl.uniform1f(loc('photoBuild'),0);gl.uniform1f(loc('bodyRatio'),0)
   gl.uniform3f(loc('identity'),1,1,0)
  }
  gl.uniform1f(loc('knit'),b.coat??(b.kind>=2?1:0))
  gl.uniform1f(loc('attention'),s.look||0)
  gl.uniform1f(loc('stride'),s.stride||0)
  gl.uniform1f(loc('appearance'),b.kind)
  gl.uniform1f(loc('ground'),s.ground)
  if(b.meshId){
   const parts=characterMeshes.get(b.meshId)
   if(!parts)continue
   gl.activeTexture(gl.TEXTURE0+14);gl.uniform1i(loc('portrait'),14)
   for(const part of parts){
    gl.bindVertexArray(part.vao);gl.bindTexture(gl.TEXTURE_2D,part.map)
    gl.drawElements(gl.TRIANGLES,part.n,gl.UNSIGNED_INT,0)
   }
   gl.bindVertexArray(m.vao)
   gl.drawArrays(gl.TRIANGLES,m.rigEnd,m.n-m.rigEnd)
  }else gl.drawArrays(gl.TRIANGLES,0,m.n)
 }
}
function coords(b){
 if(!Number.isFinite(b.X)){b.X=clamp((b.x-371)*1.27,-490,450);b.Z=b.sit?67:clamp((b.y-540)*2.1,-320,380)}
 return [b.X,b.Z]
}
// Store seat coordinates in sofa space so older shared rooms use the same seats.
function treeClearance(pet=false){return [374,349,378,403,310][style]-(pet?26:0)}
let couchX=null,couchZ=0,fabric=0,finish=0
function sofaShift(){return couchX??clamp(treeX+170-treeClearance()-9,-510,0)}
function restoreFurniture(d){
 couchX=d.couchX??null;couchZ=d.couchZ??0
 tableX=d.tableX??-244;tableZ=d.tableZ??365
 fabric=d.fabric??[0,0,0,3,1,0,2,3][city];finish=d.finish??0
}
function furnitureAt(x,y,hit=null){
 if(hit?.key){
  const key=hit.key,table=key==='table'
  const [a,b]=world([table?tableX:sofaShift()-281,7,table?tableZ:couchZ-26])
  return {key,anchor:[a-x,b-y],carried:table?gifts.filter(o=>onTable(o.x,o.z)):[]}
 }
 for(let key of ['table','couch']){
  let table=key==='table',X=table?tableX:-281+sofaShift(),Z=table?tableZ:couchZ-26
  let [u,v,,k]=world([X,table?82:96,Z])
  if(k>0&&Math.abs(x-u)<(table?134:210)*k&&Math.abs(y-v)<(table?52:94)*k){
   let [a,b]=world([X,7,Z])
   return {type:'furniture',key,anchor:[a-x,b-y],carried:table?gifts.filter(o=>onTable(o.x,o.z)):[]}
  }
 }
}
// Coordinates are room units. Only architecture is scaled, never the object footprint.
function roomEdge(x,z,r,d=r){
 const [sx,sz]=shellSizes[city],side=(city===4?804:1030)*sx-r
 return [clamp(x,-side,side),clamp(z,(city===4?-704:-942)*sz+d,(city===4?985:city===7?1040:1160)*sz-d)]
}
function clearWall(x,z,r){
 return !blockedByBuiltIn(x,z,r)&&!([0,2].includes(city)&&x>310-r&&z< -640+r)
}
function nearestRoomSpot(x,z,r,valid){
 const [a,b]=roomEdge(x,z,r)
 if(valid(a,b))return [a,b]
 for(let radius=14;radius<=840;radius+=14){
  const n=12+Math.ceil(radius/9)
  for(let i=0;i<n;i++){
   const t=TAU*i/n+Math.PI,[u,v]=roomEdge(a+radius*cos(t),b+radius*sin(t),r)
   if(valid(u,v))return [u,v]
  }
 }
 return null
}
function placeRoomTree(x,z){
 const r=treeWidths[style],sofa=sofaShift()
 const spot=nearestRoomSpot(x,z,r,(a,b)=>{
  const [u,v]=roomEdge(a,b,r)
  return a===u&&b===v&&clearWall(a,b,r*.82)
   &&D(Math.max(0,Math.abs(a+281-sofa)-234),Math.max(0,Math.abs(b-couchZ+26)-105))>r*.72
   &&D(a-tableX,b-tableZ)>r*.68+105
   &&(city<3||D(a-rocker[0],b-rocker[1]+76)>r*.8+105)
   &&(!roaming||D(eye.x-a,eye.z-b)>=cameraRadius())
 })
 if(spot){couchX=sofa;[treeX,treeZ]=spot}
}
function guestTarget(b,x,z){
 const r=treeClearance(b.kind>=4)
 return nearestRoomSpot(x,z,51,(a,c)=>actorClear(a,c,r))||standPoint(b,x,z)
}
function placeFurniture(d,x,y){
 let [a,b]=floorPoint(x+d.anchor[0],y+d.anchor[1],true)
 if(d.key==='table'){
  ;[a,b]=roomEdge(a,b,144,97)
  if(blockedByBuiltIn(a,b,138)||D(a-treeX,b-treeZ)<256||Math.abs(a+281-sofaShift())<380&&Math.abs(b-couchZ+26)<196)return
  for(let o of d.carried){o.x+=a-tableX;o.z+=b-tableZ}
  tableX=a;tableZ=b
 }else{
  ;[a,b]=roomEdge(a,b,271,150)
  const intersects=(x,z,w,d)=>Math.abs(a-x)<w&&Math.abs(b-z)<d
  const [rx,rz]=readingCorners[city]
  if(blockedByBuiltIn(a,b,120)&&intersects(rx,rz,320,200)||!clearWall(a,b,96)
    ||intersects(treeX,treeZ,218+treeWidths[style]*.66,100+treeWidths[style]*.66)
    ||intersects(tableX,tableZ,355,finish===2?225:175)
    ||city>=3&&intersects(rocker[0],rocker[1]-76,312,189))return
  couchX=a+281;couchZ=b+26
 }
}
function outsideTree(x,z,r){
 let dx=x-treeX,dz=z-treeZ,d=D(dx,dz)
 if(d<.001)return [treeX,treeZ+r]
 return d>=r?[x,z]:[treeX+dx*r/d,treeZ+dz*r/d]
}
function standPoint(b,x,z){
 let r=treeClearance(b.kind>=4)
 let ox=sofaShift()
 if(z<couchZ+88&&z>couchZ-176&&x>ox-555&&x<ox-29)z=couchZ+113
 let [X,Z]=outsideTree(x,z,r)
 // Keep the walkway in front of the table reachable on subsequent frames.
 const [edgeX,edgeZ]=roomEdge(X,Z,51)
 if(edgeX!==X||edgeZ!==Z)return nearestRoomSpot(edgeX,edgeZ,51,(a,c)=>actorClear(a,c,r))||[edgeX,edgeZ]
 if(Math.abs(X-tableX)<188&&Math.abs(Z-tableZ)<142){
  const options=[[X,tableZ+154],[X,tableZ-154],[tableX-195,Z],[tableX+195,Z]]
  const cost=([a,b])=>D(a-X,b-Z)
  const safe=options.filter(([a,b])=>D(a-treeX,b-treeZ)>=r)
  ;[X,Z]=safe.sort((a,b)=>cost(a)-cost(b))[0]||[treeX-r-10,tableZ+154]
 }
 if(Z<couchZ+101&&Z>couchZ-180&&X>ox-560&&X<ox-12){
  Z=couchZ+109;X=Math.min(X,treeX-Math.sqrt(Math.max(0,r*r-(Z-treeZ)**2)))
 }
 return [X,Z]
}
function routeGuest(s,x,z,r,ds){
 let dx=x-s.x,dz=z-s.z,len=D(dx,dz)
 if(len<.001)return
 let u=clamp(((treeX-s.x)*dx+(treeZ-s.z)*dz)/(len*len),0,1)
 if(D(s.x+dx*u-treeX,s.z+dz*u-treeZ)<r-.08){
  let a=Math.atan2(s.z-treeZ,s.x-treeX),b=Math.atan2(z-treeZ,x-treeX)
  let delta=Math.atan2(sin(b-a),cos(b-a))
  let d=D(s.x-treeX,s.z-treeZ)
  let tangent=a+Math.sign(delta)*Math.max(.085,Math.acos(clamp(r/d,0,1)))
  dx=treeX+r*cos(tangent)-s.x;dz=treeZ+r*sin(tangent)-s.z;len=D(dx,dz)
 }
 let k=Math.min(1,ds/Math.max(.001,len))
 ;[s.x,s.z]=outsideTree(s.x+dx*k,s.z+dz*k,r)
}
function motion(b){
 b.id??=idOf();let [x,z]=coords(b)
 if(b.sit){x+=sofaShift();z+=couchZ}else [x,z]=standPoint(b,x,z)
 if(!guestMotion.has(b.id))guestMotion.set(b.id,{x,z,room:city,a:0,seat:b.sit?1:0,ground:b.pose==='ground'?1:0,squat:b.pose==='squat'?1:0,wave:0,walk:0,last:now})
 return guestMotion.get(b.id)
}
function walkTo(b,x,z,mode='stand'){
 if(guestMotion.has(b.id))pauseLife(motion(b))
 ;[b.X,b.Z]=mode==='sofa'?[x,z]:guestTarget(b,x,z)
 b.pose=mode;b.sit=mode==='sofa'
}
// Raycast the upholstery in room coordinates, including back, cushion and arms.
function seatAt(x,y){
 const [dx,dz]=rotation((x-walkWidth/2)/walkFocal,-1,-eye.dir)
 const dy=(walkHeight/2-y)/walkFocal-Math.tan(eye.tilt)
 let best=null
 function test(key,X,Y,Z,w,h,d){
  let near=1,far=5000
  for(let [a,v,r] of [[X-eye.x,dx,w],[Y-eye.y,dy,h],[Z-eye.z,dz,d]]){
   if(Math.abs(v)<1e-7){if(Math.abs(a)>r)return;continue}
   const lo=(a-r)/v,hi=(a+r)/v
   near=Math.max(near,Math.min(lo,hi));far=Math.min(far,Math.max(lo,hi))
   if(near>far)return
  }
  if(!best||near<best.depth)best={key,depth:near,seatX:eye.x+near*dx-sofaShift()}
 }
 const cx=-281+sofaShift()
 test('couch',cx,63,couchZ-19,222,63,98)
 test('couch',cx,156,couchZ-84,222,81,52)
 for(let side of [-1,1])test('couch',cx+188*side,114,couchZ-20,34,69,92)
 if(city>=3){
  test('rock',rocker[0],75,rocker[1]-72,103,78,95)
  test('rock',rocker[0],194,rocker[1]-158,101,88,39)
 }
 test('table',tableX,56,tableZ,138,56,finish===2?131:82)
 return best
}
function seatGuest(b,preferred){
 const options=seats.filter(x=>!guests.some(o=>o!==b&&((o.sit&&Math.abs(coords(o)[0]-x)<50)||guestMotion.get(o.id)?.place===x)))
 if(Number.isFinite(preferred))options.sort((x,y)=>Math.abs(x-preferred)-Math.abs(y-preferred))
 const x=options.find(x=>actorClear(x+sofaShift(),couchZ+80,treeClearance()))
 if(x===undefined){toast(options.length?'沙发前需要留出通道':'沙发已满，试试坐地毯');return false}
 walkTo(b,x,80,'sofa')
 return true
}
function changePose(p){
 let b=selectedGuest;if(!b)return
 if(p==='edit'){guestMenu(b);return}
 if(p==='wave'){motion(b).hello=now+2.45;if(roomId)action(()=>b.signal=Date.now());return}
 action(()=>{
  if(p==='sofa'){if(b.sit)walkTo(b,b.X+sofaShift(),couchZ+148);else seatGuest(b)}
  else if(p==='group'){
   let actors=[b,...guests.filter(o=>o!==b&&o.kind<4&&!ownedElsewhere(o))]
   actors.forEach((o,i)=>{if(i<3)walkTo(o,seats[i],80,'sofa')
    else walkTo(o,-262+((i-3)%5)*111,215+Math.floor((i-3)/5)*111,'stand')})
   toast(actors.length>3?'沙发坐三人，其他人站在旁边':'坐到沙发上啦')
  }else walkTo(b,b.X+(b.sit?sofaShift():0),b.sit?136:b.Z,p)
 })
}
// Keep the grip offset from the feet. A preview destination never enters a room snapshot.
function personAt(x,y){
 const [u,v,,k]=project([0,0,0]),top=project([0,height,0])
 return guestRects.filter(o=>{
  if(ownedElsewhere(o.b)||o.w<=0||y>o.y||y<o.y-o.h||Math.abs(o.x-x)>o.w*.54)return false
  let t=(y-top[1])/(v-top[1]),depth=world([o.s.x,7,o.s.z])[2]
  if(k>0&&t>0&&t<.88&&depth<offset()[1]&&Math.abs(x-(top[0]+(u-top[0])*t))<k*(18+188*t))return false
  return true
 }).sort((a,b)=>Math.abs(a.x-x)/a.w-Math.abs(b.x-x)/b.w+.00012*(world([b.s.x,7,b.s.z])[2]-world([a.s.x,7,a.s.z])[2]))[0]
}
function gripPerson(f,o){
 pauseLife(o.s);f.b=o.b;f.grab=[o.x-f.x,o.y-f.y]
 o.s.glance=now+.9
}
function guidePerson(f){
 const b=f.b,s=motion(b),x=f.x+f.grab[0],y=f.y+f.grab[1]
 let [sx,sy,,k]=world([-287+sofaShift(),99,couchZ+3])
 f.sofa=b.kind<4&&k>0&&Math.abs(sx-f.x)<k*192&&Math.abs(sy-f.y)<k*84
 if(liveRoom&&b.kind<4){
  const seat=seatAt(f.x,f.y)
  f.sofa=seat?.key==='couch';f.rock=seat?.key==='rock';f.seatX=seat?.seatX
 }
 let X,Z
 if(roaming){
  let v=(y-walkHeight/2)/walkFocal,u=(x-walkWidth/2)/walkFocal
  let d=clamp((eye.y-7)/Math.max(.035,(liveRoom?Math.tan(pitch)+v:sin(pitch)+v*cos(pitch))),45,1850)
  let [a,c]=rotation(u*d,((liveRoom?-1:sin(pitch)*v-cos(pitch)))*d,-orbit)
  X=eye.x+a;Z=eye.z+c
 }else [X,Z]=floorPoint(x,y)
 s.lead=guestTarget(b,X,Z)
 if(f.rock)s.lead=chairFront()
 if(f.sofa)s.lead=standPoint(b,-287+sofaShift(),couchZ+145)
}
function guestActivity(b,job){
 const s=motion(b)
 pauseLife(s)
 Object.assign(s,{job,direct:true,started:now,until:now+16,sitPet:false})
}
function directGuest(f){
 const b=selectedGuest
 if(!b||!guests.includes(b))return false
 const s=motion(b)
 if(f.mode==='furniture'&&b.kind<4){
  if(f.key==='couch'){
   let ok=false;action(()=>{ok=seatGuest(b,f.seatX)})
   if(!ok)return true
   guestActivity(b,'book')
  }else{
   if(!b.sit)action(()=>walkTo(b,tableX+(s.x>tableX?200:-200),tableZ))
   guestActivity(b,'coffee')
  }
 }else if(f.mode==='rock'&&b.kind<4&&city>=3){
  action(()=>sitInRocker(b))
  if(s.job!=='chair')return true
 }else{
  let [x,z]=floorPoint(f.x,f.y,true)
  // A tap above the floor hits the first wall along the ray.
  for(const axis of [0,1]){
   const v=axis?z:x,edge=roomEdge(x,z,51)[axis],start=axis?eye.z:eye.x
   if(edge!==v&&v!==start){
    const t=clamp((edge-start)/(v-start),0,1)
    x=eye.x+(x-eye.x)*t;z=eye.z+(z-eye.z)*t
   }
  }
  s.sitPet=false
  action(()=>walkTo(b,x,z))
 }
 eye.goal=null;lastTap=null;selectedGuest=null;refresh()
 return true
}
function releasePerson(f,cancel=false){
 let s=motion(f.b),to=s.lead;s.lead=null
 if(cancel)return
 if(to){
  if(f.rock)sitInRocker(f.b)
  else if(f.sofa){if(seatGuest(f.b,f.seatX))guestActivity(f.b,'book')}
  else walkTo(f.b,...to)
 }else if(f.b.kind<4){
  if(roaming&&now-f.born>.53){
   if(f.b.sit)walkTo(f.b,f.b.X+sofaShift(),couchZ+148)
   else walkTo(f.b,f.b.X,f.b.Z,f.b.pose==='squat'?'stand':'squat')
  }else s.hello=now+1.65
 }else{s.sitPet=!s.sitPet;s.glance=now+2}
}

function inSofa(x,z){
 return Math.abs(x+281-sofaShift())<244&&z>couchZ-164&&z<couchZ+74
}
function actorClear(x,z,r,margin=0){
 const [a,b]=roomEdge(x,z,51)
 return a===x&&b===z&&clearWall(x,z,city===4?24:48)
  &&!inSofa(x,z)&&(Math.abs(x-tableX)>181+margin||Math.abs(z-tableZ)>125+margin)
  &&(city<3||Math.abs(x-rocker[0])>119||Math.abs(z-rocker[1]+76)>159)

  &&D(x-treeX,z-treeZ)>=r-.5
}
function advanceGuest(b,s){
 let dt=Math.min(.07,Math.max(0,now-s.last));s.last=now
 let r=treeClearance(b.kind>=4)
 activity(b,s)
 if(city>=3&&Math.abs(s.x-rocker[0])<=119&&Math.abs(s.z-rocker[1]+76)<=159){
  s.z=rocker[1]+94;s.routeKey=null
 }
 let [tx,tz]=s.lead||s.want||(b.sit?[b.X+sofaShift(),b.Z+couchZ]:standPoint(b,b.X,b.Z))
 if(!s.lead&&b.sit&&s.seat>.95&&s.docked){s.x=tx;s.z=tz}
 // Resolve old saves and furniture displaced onto a standing character.
 if(inSofa(s.x,s.z))s.z=couchZ+(s.z<couchZ-65?-168:80)
 if(b.sit&&!s.lead&&D(s.x-tx,s.z-tz)<2)s.docked=true
 if(!b.sit||s.lead)s.docked=false
 ;[s.x,s.z]=outsideTree(s.x,s.z,r)
 if(!actorClear(s.x,s.z,r)&&!b.sit){[s.x,s.z]=guestTarget(b,s.x,s.z);s.routeKey=null}
 let dx=tx-s.x,dz=tz-s.z
 let [gx,gz]=outsideTree(s.x+dx,s.z+dz,r)
 dx=gx-s.x;dz=gz-s.z
 let dist=D(dx,dz),moving=dist>1
 const blend=(key,target,k=7)=>s[key]+=(target-s[key])*(1-Math.exp(-dt*k))
 const chair=s.job==='chair',wantsSeat=b.sit||chair||s.job==='book'
 const aligned=Math.abs(Math.atan2(sin(s.a),cos(s.a)))<.09
 const sitting=!moving&&!s.lead&&wantsSeat&&s.squat+s.ground<.025&&(!chair||aligned)
 blend('seat',sitting?1:0)
 s.mount=chair&&sitting?s.seat:Math.min(s.mount||0,s.seat)
 animateLife(s,moving)
 blend("curl",!moving&&b.kind>=4&&(s.job==="hearth"||s.job==="home"||s.sitPet)?1:0,3)
 blend('squat',!moving&&!s.lead&&!wantsSeat&&s.seat<.025&&b.pose==='squat'?1:0)
 blend('ground',!moving&&!s.lead&&!wantsSeat&&s.seat<.025&&b.pose==='ground'?1:0)
 let walk=moving&&s.seat+s.ground+s.squat<.06
 blend('walk',walk?1:0,12)
 blend('wave',s.hello>now?1:0)
 if(walk){
  let ox=s.x,oz=s.z
  {
   let key=[city,gx,gz,treeX,treeZ,r,tableX,tableZ,couchZ,sofaShift(),s.job].join(',')
   if(s.routeKey!==key&&(!s.lead||!s.nextPlan||now>s.nextPlan)){
    s.nextPlan=now+.11
    s.routeKey=key
    s.path=destination(gx,gz,{x:s.x,z:s.z},(x,z)=>actorClear(x,z,r,
     D(x-s.x,z-s.z)>8&&D(x-gx,z-gz)>8?5:0))
   }
   while(s.path&&D(s.path.x-s.x,s.path.z-s.z)<.01)s.path=s.path.next
  }
  if(s.path){
   const stride=dt*(b.kind>=4?195:342)*(.38+.62*s.walk)
   routeGuest(s,s.path.x,s.path.z,r,stride)
   if(!actorClear(s.x,s.z,r)){
    if(actorClear(ox,s.z,r))s.x=ox
    else if(actorClear(s.x,oz,r))s.z=oz
    else{s.x=ox;s.z=oz}
    s.path=null;s.routeKey=null
   }
  }else s.walk*=Math.exp(-12*dt)
  dx=s.x-ox;dz=s.z-oz
  s.stride=((s.stride||0)+D(dx,dz)*Math.PI/(b.kind%2?127:119))%TAU
 }
 let facing=roaming?Math.atan2(eye.x-s.x,eye.z-s.z):Math.atan2(panX-s.x,1190-s.z)
 let angle=s.mount>.025?0:walk&&D(dx,dz)>.001&&dist>15?Math.atan2(dx,dz):s.job==='watch'?3.06:s.job==='chair'||s.job==='book'&&!b.sit?0:b.sit?.13*(-281-b.X)/111:b.kind>=4?facing:s.a
 s.look??=0
 let gaze=Math.atan2(sin(facing-s.a),cos(facing-s.a))
 blend('look',clamp(gaze,-.48,.48)*(s.glance>now?1:0),9)
 s.a+=Math.atan2(sin(angle-s.a),cos(angle-s.a))*(1-Math.exp(-dt*9))
}
let loungeKey='',loungeData=null
function roomGuests(){
 guestRects=[]
 const x=sofaShift()
 const key=[city,fabric,x,couchZ,...guests.filter(o=>o.sit).map(o=>o.X),...bodyList.filter(o=>o.b.sit).map(o=>Math.round(o.s.seat*12))].join('/')
 if(!loungeData||key!==loungeKey){
  const start=count
  if([1,3,4,5,6,7].includes(city))softLounge();else{lounge();sofaTrim()}sofaThrow()
  for(let i=start;i<count;i+=11){buffer[i]+=x;buffer[i+2]+=couchZ}
  loungeData=buffer.slice(start,count);loungeKey=key
 }else{buffer.set(loungeData,count);count+=loungeData.length}
 bodyList=[]
 for(let b of guests){
  let s=motion(b);advanceGuest(b,s)
  let pet=b.kind>=4,H=pet?(b.kind===4?89:120):(b.kind%2?385:360)*(b.generated?clamp(b.stature||1,.88,1.12):1)
  const [cx,cz]=chairPlacement(s,H)
  let [x,y,,k]=world([cx,7,cz])
  if(pet){
   companion(b,s,H)
  }else{bodyList.push({b,s,h:H})}
  let h=H*(1-.21*s.seat-.40*s.squat-.42*s.ground)
  let top=world([cx,h+7,cz])
  guestRects.push({x,y,depth:walkFocal/k,w:k*H*(pet?.86:.31),h:y-top[1],b,s})
 }
}
function markPeople(){
 if(fire)return
 for(let {x,y,w,h,b,s} of guestRects){
  if(b===selectedGuest||drag?.type==="person"&&drag.b===b){
   let target=s.lead||[b.X+(b.sit?sofaShift():0),b.Z+(b.sit?couchZ:0)]
   let [tx,ty]=world([target[0],7,target[1]])
   if(D(tx-x,ty-y)>10){line(x,y,tx,ty,'#ffdd9490',1.6);halo(tx,ty,19,'#ffd48c')}
   g.beginPath();g.ellipse(tx,ty,Math.max(20,.45*w),7,0,0,TAU);g.strokeStyle='#ffe39c';g.lineWidth=1.7;g.stroke()
  }
  if(!b.mapped&&b.kind<4&&b.face&&faces.has(b.face)){
   g.save();g.translate(x,y-h-20);circle(0,0,17,'#ffddb2');g.beginPath();g.arc(0,0,15,0,TAU);g.clip();g.drawImage(faces.get(b.face),-15,-15,30,30);g.restore()
  }
 }
}
function worldGeometry(){
 idx=-2;F=0;if(city!==4&&city!==7)foyerDoors();consoleTable();roomGuests();if(city>=3)rockingChair();giftHits=[]
 for(let b of gifts)parcelBox(b)
}
// The lounge table has a separate upper contact plane. Units are about 2 per cm.
let tableX=-244,tableZ=365
function onTable(x,z){return finish===2?D(x-tableX,z-tableZ)<101:Math.abs(x-tableX)<=106&&Math.abs(z-tableZ)<=52}
function support(x,z){return onTable(x,z)?93:0}
function surfaceTarget(x,y){
 function hit(H){
  if(!roaming){
   let h=H-cy,r=(y-430)/zoom
   let z=(r*(1080-h*sin(pitch))+h*cos(pitch))/Math.max(.045,sin(pitch)+r*cos(pitch))
   return rotation(panX+(x-270-shift)*(1080-z*cos(pitch)-h*sin(pitch))/zoom,z,-orbit)
  }
  let u=(x-walkWidth/2)/walkFocal,v=(y-walkHeight/2)/walkFocal
  let t=(eye.y-H)/Math.max(.05,(liveRoom?Math.tan(eye.tilt)+v:sin(eye.tilt)+v*cos(eye.tilt)))
  let [a,b]=rotation(u*t,((liveRoom?-1:v*sin(eye.tilt)-cos(eye.tilt)))*t,-eye.dir)
  return [eye.x+a,eye.z+b]
 }
 let [a,b]=hit(100)
 if(Math.abs(a-tableX)<138&&Math.abs(b-tableZ)<81)return [clamp(a,tableX-91,tableX+91),clamp(b,tableZ-38,tableZ+38)]
 let [x1,z1]=hit(7)
 return roomEdge(x1,z1,52)
}
function consoleTable(){
 const x=tableX,z=tableZ
 if(!gifts.some(o=>onTable(o.x,o.z))){
  if(city!==7){
   const side=city===4||city===5?-1:1
   const X=x+side*74,Z=z+13
   const glaze=[[.25,.32,.22],[.122,.2,.19],[.55,.104,.076],[.157,.35,.433],[.85,.781,.56],[.31,.32,.35],[.53,.27,.135]][city]
   tube([X,100,Z],[X,103,Z],42,43,[.49,.25,.128],10,28)
   tube([X,103,Z],[X,106,Z],24,30,[.868,.781,.64],17,24)
   tube([X,106,Z],[X,135,Z],14,18,glaze,17,22)
   tube([X,135,Z],[X,135.7,Z],18,16,gold,4,22)
   tube([X,134,Z],[X,134.2,Z],16,0,[.088,.04,.018],17,24)
   for(let j=0;j<10;j++){
    const pt=k=>[X+side*(15+11*sin(Math.PI*k/10)),121+10*cos(Math.PI*k/10),Z]
    tube(pt(j),pt(j+1),2.1,2.1,glaze,17,6)
   }
   if(city===0||city===2||city===3||city===5)bookPile(x-57*side,101,z,2)
   if(city===0||city===2){votive(x-1,101,z-22,10,57);votive(x+20,101,z-7,9,32)}
  }
  if(city===6||city===1)bookPile(x-46,101,z,3)
  if(city===3)ceramic(x+6,101,z-28,18,55,[.83,.77,.62])
  if(city===4||city===5){votive(x+54,101,z,13,38);votive(x+24,101,z+8,11,24)}
 }
 if(city===7&&finish===0){
  box(x,89,z,275,22,149,[.88,.8,.71],43)
  for(let s of [-1,1]){
   box(x+s*93,42,z,29,76,129,[.56,.49,.4],43)
   for(let j=0;j<32;j++)tube([x-137+j*8.56,89,z+s*73],[x-137+(j+1)*8.56,89,z+s*73],11+sin(j*.55+s)*3,11+sin((j+1)*.55+s)*3,[.265,.142,.079],17,10)
  }
  if(!gifts.some(o=>onTable(o.x,o.z))){
   bookPile(x-69,100,z,2)
   votive(x+84,100,z-21,13,29)
   votive(x+56,100,z-26,10,48)
   tube([x,100,z+12],[x,138,z+12],16,19,[.33,.215,.13],17,28)
   tube([x,137,z+12],[x,138,z+12],17,0,[.09,.042,.024],17,28)
  }
  return
 }
 if(city===4&&finish===0){
  for(let j=-2;j<=2;j++)box(x,94,z+j*31,266,12,30,[.56,.322,.172],10)
  for(let side of [-1,1]){
   box(x,74,z+side*61,236,30,9,[.39,.205,.096],10)
   for(let k of [-1,1]){
    let a=x+side*108,b=z+k*57
    for(let [lo,hi,r,R] of [[6,17,8,13],[17,27,13,7],[27,52,7,10],[52,65,14,12],[65,89,12,12]])
     tube([a,lo,b],[a,hi,b],r,R,[.43,.21,.10],10,12)
   }
  }
  ceramic(x-26,101,z-32,17,25,[.88,.77,.58])
  return
 }
 if(city===3&&finish===2){
  tube([x,86,z],[x,100,z],131,131,[.87,.827,.732],17,52)
  for(let j=0;j<38;j++){
   let a=j*TAU/38,u=x+65*cos(a),v=z+65*sin(a)
   tube([u,6,v],[u,86,v],6,6,[.59,.408,.25],10,7)
  }
  return
 }
 if(city===5&&finish===1){
  for(let i=-1;i<=1;i++)box(x,91,z+i*52,256,18,50,[.73,.54,.337],10)
  for(let side of [-1,1])box(x+side*91,44,z,26,78,139,[.59,.391,.21],10)
  return
 }
 if(finish===2){
  tube([x,82,z],[x,100,z],133,133,[.67,.56,.37],37,64)
  tube([x,80,z],[x,83,z],135,135,gold,4,64)
  tube([x,6,z],[x,81,z],64,49,[.21,.13,.09],37,48)
  return
 }
 const walnut=[.43,.225,.118],edge=[.67,.429,.202]
 box(x,93,z,271,14,160,walnut,37)
 box(x,86,z,265,3,156,edge,4)
 box(x,79,z,252,12,140,walnut,37)
 for(let i of [-1,1]){
  box(x,100.35,z+71*i,251,.6,1.5,edge,4)
  box(x+125*i,100.35,z,1.5,.6,143,edge,4)
  for(let j of [-1,1]){
   let a=x+i*110,b=z+j*57
   for(let [h,H,r,R,m] of [[6,11,9,10,4],[11,49,8,12,37],[49,56,13,10,4],[56,66,10,15,37],[66,75,15,12,37]]){
    tube([a,h,b],[a,H,b],r,R,m===4?edge:walnut,m,12)
   }
  }
 }
}
function sofaTrim(){
 let hide=[.39,.155,.083],seam=[.53,.26,.126]
 for(let s of [-1,1]){
  let x=-281+181*s
  for(let z of [-89,26]){
   tube([x,6,z],[x,30,z],7,11,[.21,.1,.042],37,10)
   tube([x,7,z],[x,11,z],8,8,gold,4,10)
  }
  for(let j=0;j<12;j++){
   let z=-83+j*10
   tube([x+19*s,115,z],[x+21*s,115,z],1.65,.9,gold,4,7)
  }
  for(let y of [37,111])tube([x+19*s,y,-92],[x+19*s,y,34],1,1,seam,38,6)
 }
 for(let y of [33,85,147])tube([-479,y,-117],[-83,y,-117],1,1,seam,38,5)
 for(let j=0;j<3;j++){
  let x=seats[j]
  let occupied=bodyList.find(o=>o.b.sit&&Math.abs(o.b.X-x)<50)
  let sink=occupied?7*occupied.s.seat:0
  function edge(k,t){
   let a=k*Math.PI/16,c=cos(a),s=sin(a)
   return [x+54*Math.sign(c)*Math.pow(Math.abs(c),.35),t,-13+55*Math.sign(s)*Math.pow(Math.abs(s),.35)]
  }
  for(let i=0;i<32;i++){
   let a=edge(i,102),b=edge(i+1,102)
   quad(edge(i,85),edge(i+1,85),b,a,mul(hide,.88+.15*sin(i*.2)),38)
   tube(a,b,1.05,1.05,seam,38,5)
   for(let p of [a,b,[x,109-sink,-13]])vertex(p,hide,38)
  }
 }
}
// Only settled x/z coordinates are shared. Spring and gravity stay local.
const parcelMotion=new WeakMap()
function parcelState(b){
 if(!parcelMotion.has(b))parcelMotion.set(b,{x:b.x,z:b.z,h:support(b.x,b.z),v:0,tilt:0,w:0,held:false})
 return parcelMotion.get(b)
}
function canPlace(b,x,z){
 const [u1,v1]=roomEdge(x,z,52)
 if(u1!==x||v1!==z||!clearWall(x,z,41)||D(x-treeX,z-treeZ)<181)return false
 let u=x-sofaShift()
 if(u> -539&&u< -24&&z>couchZ-166&&z<couchZ+92)return false
 if(!onTable(x,z)&&Math.abs(x-tableX)<174&&Math.abs(z-tableZ)<119)return false
 if(D(u+532,z+204-couchZ)<89)return false
 if(gifts.some(q=>q!==b&&Math.abs(q.x-x)<79&&Math.abs(q.z-z)<79))return false
 return !guestRects.some(({s})=>D(s.x-x,s.z-z)<94)
}
function parkBox(b,x,z){
 if(!canPlace(b,x,z)){
  for(let radius=12;radius<1280;radius+=12)for(let i=0;i<32;i++){
   let X=x+radius*sin(i*TAU/32),Z=z+radius*cos(i*TAU/32)
   if(canPlace(b,X,Z)){b.x=X;b.z=Z;return}
  }
 }else{b.x=x;b.z=z}
}
function liftParcel(b,x,z){
 let q=parcelState(b),dx=x-b.x,dz=z-b.z
 q.held=true;q.w=clamp(q.w+dx*.036,-1.7,1.7)
 if(!canPlace(b,b.x,b.z))parkBox(b,b.x,b.z)
 dx=x-b.x;dz=z-b.z
 if(onTable(x,z)&&canPlace(b,x,z)){b.x=x;b.z=z;return}
 let n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/6)
 for(let i=0;i<n;i++){
  if(onTable(b.x,b.z)&&!onTable(x,z)&&canPlace(b,x,z)){b.x=x;b.z=z;break}
  if(canPlace(b,b.x+dx/n,b.z))b.x+=dx/n
  if(canPlace(b,b.x,b.z+dz/n))b.z+=dz/n
 }
}
function dropParcel(b){
 let q=parcelState(b)
 q.held=false;q.v=Math.min(q.v,0)
}
function parcelStep(b,dt){
 let q=parcelState(b)
 let t=1-Math.exp(-dt*18)
 let x=q.x+(b.x-q.x)*t,z=q.z+(b.z-q.z)*t
 const over=(u,v)=>Math.abs(u-tableX)<172&&Math.abs(v-tableZ)<117
 let high=over(x,z)&&q.h<93&&support(b.x,b.z)>0
 if(!high){q.x=x;q.z=z}
 if(D(q.x-b.x,q.z-b.z)<.08){q.x=b.x;q.z=b.z}
 let floor=over(q.x,q.z)?93:0
 let near=Math.max(Math.abs(b.x-tableX)-175,Math.abs(b.z-tableZ)-120)
 let lift=46+99*clamp(1-near/88,0,1)
 if(q.held||high)q.v+=((lift-q.h)*286-29*q.v)*dt
 else if(q.h>0||q.v)q.v-=2010*dt
 q.h+=q.v*dt
 if(q.h<=floor){q.h=floor;q.v=q.v< -49?-q.v*.255:0}
 q.w+=(-78*q.tilt-8*q.w)*dt;q.tilt=clamp(q.tilt+q.w*dt,-.14,.14)
}
function parcelBox(b){
 let {x,z}=parcelState(b),h=51,w=69,c=[[.52,.027,.048],[.026,.29,.225],[.105,.19,.42],[.73,.405,.16]][b.color]
 let q=parcelState(b),start=count,amount=openBox?.id===b.id?openBox.lift:0
 let ribbon=b.color===3?[.65,.048,.067]:[.98,.68,.265]
 // Hollow box, folded rim and contrasting lining.
 box(x,10,z,w,6,w,c,28)
 for(let a of [-1,1]){
  box(x,34,z+a*33,69,46,3,c,28);box(x+a*33,34,z,3,46,63,c,28)
  box(x,57,z+a*33,69,2,3,gold,4);box(x+a*33,57,z,3,2,63,gold,4)
  box(x,32,z+a*35,10,51,1,ribbon,29);box(x+a*35,32,z,1,51,10,ribbon,29)
 }
 let lid=count,top=58
 box(x,top,z,74,11,74,c,28);box(x,top+6,z,10,1,75,ribbon,29);box(x,top+6,z,75,1,10,ribbon,29)
 for(let s of [-1,1]){
  box(x,top-4,z+s*37,74,1.3,1,gold,4);box(x+s*37,top-4,z,1,1.3,74,gold,4)
  for(let j=0;j<20;j++){
   let P=(t,k)=>[x+s*13*(1-cos(t)),top+11+6*sin(t)-3*cos(t),z+k*4+s*4*sin(t)]
   let a=j*TAU/20,d=(j+1)*TAU/20
   quad(P(a,-1),P(a,1),P(d,1),P(d,-1),mul(ribbon,.84+.18*sin(a)),29)
   for(let k of [-1,1])tube(P(a,k),P(d,k),.34,.34,gold,4,3)
  }
 }
 tube([x,top+11,z-5],[x,top+11,z+5],5,5,ribbon,29,10)
 let angle=amount*1.89,base=q.h+Math.abs(q.tilt)*35
 for(let i=start;i<count;i+=11){
  if(i>=lid){
   let y=buffer[i+1]-54,d=buffer[i+2]-z+36
   buffer[i+1]=54+y*cos(angle)+d*sin(angle);buffer[i+2]=z-36+d*cos(angle)-y*sin(angle)
  }
  let u=buffer[i]-x,v=buffer[i+1]-7
  buffer[i]=x+u*cos(q.tilt)-v*sin(q.tilt)
  buffer[i+1]=7+base+u*sin(q.tilt)+v*cos(q.tilt)
 }
 let [u,v,,k]=world([x,39+base,z]);if(k>0)giftHits.push({x:u,y:v,r:Math.max(roaming?30*walkScale():26,k*50),depth:walkFocal/k,b})
}
let giftDraft=['','']
function newGift(){
 if(gifts.length>=12){toast('已放好十二份礼物');return}
 ask('留在树下的惊喜','写下想送的礼物，自动配一个立体小物。支持花束、爱心、星星、水晶、铃铛和糖杖，其他描述会搭配一件彩色纪念物。')
 let name=field('比如，送给小满的一束粉色花',giftDraft[0],70),note=field('留一句祝福',giftDraft[1],96)
 name.oninput=note.oninput=()=>giftDraft=[name.value,note.value]
 button('#buttons','包起来',()=>{
  let title=name.value.trim()||'圣诞惊喜',i=gifts.length,angle=(i%5-2)*.61
  let b={id:idOf(),x:treeX+sin(angle)*(206+Math.floor(i/5)*85),z:treeZ+cos(angle)*(206+Math.floor(i/5)*85),title,note:note.value.trim(),color:i%4}
  giftDraft=['',''];action(()=>{parkBox(b,b.x,b.z);gifts.push(b);parcelState(b).h=support(b.x,b.z)+105});dlg.close();overview();toast('轻点开盒，拖动换位置',3)
 },true)
 button('#buttons','返回',()=>dlg.close())
}
function openGift(b){
 openBox={id:b.id,lift:1,until:now+4};chime()
 let t=b.title
 let item=/花|flower|rose/i.test(t)?'花束':/星|star/i.test(t)?'星星':/爱|心|heart/i.test(t)?'爱心':/铃|bell/i.test(t)?'铃铛':/糖|candy/i.test(t)?'糖杖':/晶|钻|diamond/i.test(t)?'水晶':'纪念物'
 let hue=Array.from(t).reduce((n,x)=>(n*37+x.codePointAt(0))%360,42)
 reveal={b,item,hue,start:now}
}
let reveal=null
function previewGift(){
 if(!reveal)return
 let {item,start,hue}=reveal,t=now-start
 let a=t*1.3,k=Math.min(1,t*2.4),d=490
 let p=(x,y,z)=>{let sc=2.5*k*d/zoom,X=-shift*d/zoom+(x*cos(a)+z*sin(a))*sc,h=40*d/zoom+y*sc,Z=1080-d+(z*cos(a)-x*sin(a))*sc
 let [u,v]=rotation(X,Z*cos(pitch)-h*sin(pitch),-yaw);return [u,cy+h*cos(pitch)+Z*sin(pitch),v]}
 idx=-3
 if(roaming){
  idx=-2;p=(x,y,z)=>[reveal.b.x+(x*cos(a)+z*sin(a))*k,69+130*k+y*k,reveal.b.z+(z*cos(a)-x*sin(a))*k]
 }
 if(item==='花束'){
  for(let j=0;j<9;j++){
   let x=sin(j*2.4)*Math.sqrt(j)*8,z=cos(j*2.4)*Math.sqrt(j)*8,y=23-j*2
   tube(p(0,-31,0),p(x,y,z),1,.6,[.16,.43,.17],0)
   for(let l=0;l<9;l++){
    let q=l*2.4,r=2+l*.65
    tube(p(x,y,z),p(x+cos(q)*r,y+11-l*.57,z+sin(q)*r),.4,3.6,[1,.08+.039*l,.15+.036*l],0,8)
   }
  }
 }else if(item==='爱心'||item==='星星'){
  let n=item==='星星'?10:50
  function point(i){let a=i*TAU/n,r=i%2?15:35;return item==='星星'?p(sin(a)*r,cos(a)*r,0):p(32*sin(a)**3,24*cos(a)-10*cos(2*a)-4*cos(3*a)-2*cos(4*a),0)}
  for(let i=0;i<n;i++)for(let z of [-12,12])for(let v of [p(0,0,z),point(i),point(i+1)])vertex(v,item==='星星'?gold:[1,.035,.12],7)
 }else jewel(item==='铃铛'?10:item==='糖杖'?13:item==='水晶'?11:[9,10,11,12,13,14][hue%6],p)
 idx=-1
}

// Rounded, separate seat pads and bolsters with woven upholstery.
function softLounge(){
 const country=city===4,sea=city===3||city===5
 const colour=city===5?[.36,.47,.49]:country?[.81,.665,.48]:sea?[.84,.833,.75]:[.245,.315,.36]
 const cloth=city===7?[[.43,.23,.135],[.35,.386,.27],[.28,.32,.36],[.87,.81,.716]][fabric]:city===6?[[.53,.238,.11],[.25,.37,.26],[.37,.114,.082],[.62,.47,.32]][fabric]:
  fabric===[0,2,0,3,1,3][city]?colour:[[.50,.23,.14],[.34,.45,.28],[.24,.36,.49],[.81,.745,.59]][fabric]
 function pad(x,y,z,w,h,d,base,tilt=0,mat=6){
  const soft=v=>Math.sign(v)*Math.abs(v)**.36
  const pt=(i,j)=>{
   const a=i*TAU/20,b=(j/10-.5)*Math.PI
   let X=w*soft(cos(a)*cos(b)),Y=h*soft(sin(b)),Z=d*soft(sin(a)*cos(b))
   return [x+X,y+Y*cos(tilt)+Z*sin(tilt),z-Y*sin(tilt)+Z*cos(tilt)]
  }
  for(let i=0;i<20;i++)for(let j=0;j<10;j++){
   let gain=.72+.23*sin(((j+.5)/10-.5)*Math.PI)+.11*cos(i*TAU/20)
   quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),mul(base,gain),mat)
  }
 }
 const oak=[.44,.24,.126],birch=[.76,.581,.366],ink=[.115,.12,.13]
 // Keep the three sitting anchors, including the height of the seat, across designs.
 if(city===7){
  pad(-281,41,-25,210,33,84,mul(cloth,.67))
  pad(-281,117,-90,209,90,31,cloth)
  for(let x of seats){
   const fill=guests.some(b=>b.sit&&Math.abs(b.X-x)<50)
   pad(x,85,-11,56,fill?17:24,70,cloth)
   pad(x,149,-62,57,64,30,cloth,.22)
   if(!fill&&x!==-281)pad(x,141,-1,46,44,21,x<-281?[.46,.168,.086]:[.76,.623,.48],.32,45)
  }
  for(let x of [-465,-97])pad(x,101,-26,24,50,85,cloth)
  for(let j=0;j<20;j++)for(let k=0;k<26;k++){
   const pt=(u,v)=>[-485+4*u,151+7*cos(u*1.75)-Math.max(0,v-15)*10,-44+7*Math.min(v,15)+sin(u*1.75)*3]
   quad(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),[.77,.62,.48],45)
  }
  return
 }
 if(city===6){
  // Three individually upholstered reading seats with high wing backs.
  for(let x of seats){
   for(let side of [-1,1]){
    for(let z of [-80,31])tube([x+side*49,6,z],[x+side*43,68,z],5,8,oak,10,10)
    pad(x+side*50,167,-58,6,72,33,cloth,.18)
    tube([x+side*51,121,-65],[x+side*51,121,40],6,8,oak,10,12)
    tube([x+side*51,54,32],[x+side*51,121,32],5,4,oak,10,9)
    for(let y=126;y<228;y+=14)tube([x+side*50,y,-25-(y-167)*.18],[x+side*50,y,-21-(y-167)*.18],2,2,gold,4,6)
   }
   pad(x,78,-20,50,29,65,cloth)
   pad(x,165,-73,49,84,21,cloth,.18)
   for(let y of [151,191,227])for(let u of [-22,0,22])tube([x+u,y,-58-(y-165)*.18],[x+u,y,-49-(y-165)*.18],4,3,mul(cloth,.51),6,8)
  }
  return
 }
 if(city===3){
  // Low curved island sofa with a recessed plinth and cylindrical end bolsters.
  pad(-281,26,-24,179,21,63,[.54,.396,.205],0,10)
  pad(-281,72,-24,211,36,83,cloth)
  pad(-281,118,-84,201,44,30,cloth,.14)
  for(let s of [-1,1]){
   let x=-281+s*183
   tube([x,117,-73],[x,117,34],25,25,cloth,6,28)
   pad(x,117,33,24,24,7,[.23,.47,.51])
   pad(x-s*43,135,-29,28,35,18,[.186,.36,.42],.25)
  }
  return
 }
 if(city===5){
  for(let z of [-82,33])for(let x of [-461,-101])tube([x,5,z],[x,63,z],8,12,birch,10,10)
  box(-281,55,-29,416,19,157,birch,10)
  for(let x=-479;x<-75;x+=22)tube([x,59,-90],[x,192,-113],5,4,birch,10,9)
  tube([-482,193,-114],[-80,193,-114],8,8,birch,10,12)
  for(let x of seats){
   pad(x,86,-11,55,22,60,cloth)
   pad(x,144,-66,55,52,21,cloth,.19)
  }
  for(let x of [-469,-93]){
   box(x,99,34,14,85,14,birch,10)
   box(x,137,-31,26,13,151,birch,10)
  }
  return
 }
 for(let x of [-464,-98])for(let z of [-87,20])tube([x,6,z],[x,42,z],6,10,country?oak:gold,country?10:4,9)
 if(country){
  // Gathered valance, piped cushions, and turned bun feet.
  for(let j=0;j<48;j++)box(-481+j*8.5,42,40+3*cos(j*1.57),9,50,9,mul(cloth,.78+.13*sin(j*1.57)),6)
  for(let x of [-470,-92])tube([x,8,21],[x,26,21],12,17,oak,10,16)
 }else{
  box(-281,33,-29,409,15,150,ink)
  box(-281,43,-29,412,5,151,gold,4)
 }
 pad(-281,57,-30,199,19,75,cloth)
 pad(-281,110,-88,198,66,23,mul(cloth,.83))
 for(let x of seats){
  pad(x,87,-11,55,21,59,cloth)
  if(country){
   pad(x,159,-57,56,63,24,cloth,.16)
   tube([x-47,89,48],[x+47,89,48],1.5,1.5,mul(cloth,.73),6,7)
  }else for(let j=-2;j<=2;j++)pad(x+j*22,144,-60,11,51,24,cloth,.12)
 }
 for(let s of [-1,1]){
  const x=-281+s*185
  pad(x,country?97:84,-25,20,country?66:46,77,cloth)
  if(country)tube([x,150,-91],[x,150,45],21,21,cloth,6,18)
  if(!guests.some(b=>b.sit&&Math.abs(b.X+281-s*111)<51))
   pad(-281+s*127,143,0,37,39,17,country?(s>0?[.26,.35,.19]:[.47,.102,.076]):sea?[.14,.32,.49]:[.65,.42,.25],.28,country?25:6)
 }
}

function sofaThrow(){
 if(city===7||city===6)return
 const side=sofaShift()<-50?-1:1,arm=[162,131,162,142,170,143][city]
 const x=-281+side*185,tint=city===4?[.45,.105,.075]:city===3?[.27,.428,.49]:[.872,.764,.613]
 const [vertices,faces]=wovenThrow
 const pts=vertices.map(([u,v,w])=>[x+side*(u+2),v*arm/160,w-6])
 for(const [a,b,c,d,l,edge] of faces)quad(pts[a],pts[b],pts[c],pts[d],mul(edge?[.46,.284,.156]:tint,l/100),6)
 for(let n=210;n<231;n++){
  const [a,b,c]=pts[n]
  tube([a,b,c],[a+side*4,b-12-3*sin(n),c+2*sin(n)],1.4,.8,tint,6,6)
 }
}
