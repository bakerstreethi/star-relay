let guests=[],undoList=[],roomId='',revision='',wide=false,queue=[],busy=false,ticket=0,originState=null,activeTrack=0
let myPlayer='',deviceSeed=''
function deviceKey(){
 if(deviceSeed)return deviceSeed
 try{deviceSeed=localStorage.getItem('fir-player')||crypto.randomUUID();localStorage.setItem('fir-player',deviceSeed)}
 catch{deviceSeed=crypto.randomUUID()}
 return deviceSeed
}
// Twelve unambiguous base-32 characters carry 60 random bits. Older room
// UUIDs remain valid without exposing a directory of private rooms.
const codeAlphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
function codeId(s){
 const code=s.trim().toUpperCase().replace(/[\s-]/g,'')
 if(/^[A-F0-9]{32}$/.test(code))return code.toLowerCase().replace(/^(........)(....)(....)(....)(............)$/,'$1-$2-$3-$4-$5')
 if(code.length!==12||[...code].some(c=>!codeAlphabet.includes(c)))return ''
 let n=0n
 for(const c of code)n=n*32n+BigInt(codeAlphabet.indexOf(c))
 const h=n.toString(16).padStart(15,'0')
 return '73746172-726f-4f6d-8'+h.slice(0,3)+'-'+h.slice(3)
}
function roomCode(id){
 if(!id.startsWith('73746172-726f-4f6d-8'))return id
 let n=BigInt('0x'+id.slice(20).replace('-','')),s=''
 for(let i=0;i<12;i++){s=codeAlphabet[Number(n%32n)]+s;n/=32n}
 return s.match(/.{4}/g).join('-')
}
function newRoomId(){
 return codeId(Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>codeAlphabet[x%32]).join(''))
}
function joinByCode(){
 ask('加入朋友的房间','输入朋友发来的房间码，或粘贴完整邀请链接。')
 const code=field('房间码或链接','',512),msg=textLine('')
 code.autocapitalize='characters';code.autocomplete='off'
 let loading=false
 async function enter(){
  if(loading)return
  let raw=code.value.trim()
  try{const link=new URL(raw);raw=link.searchParams.get('join')||link.hash.slice(1)}catch{}
  const id=codeId(raw)
  if(!id){msg.textContent='请检查房间码，大小写都可以。';return}
  if(id===roomId&&!failedRoom){dlg.close();toast('已经在这个房间里');return}
  loading=true;msg.textContent='正在确认房间…'
  try{
   const res=await fetch('/room',{method:'HEAD',headers:{'x-room':id},cache:'no-store'})
   if(!res.ok){msg.textContent=res.status===404?'房间不存在，请核对房间码。':'暂时无法连接，请重试。';return}
   if(!msg.isConnected||!dlg.open)return
   await saveDraft();if(msg.isConnected&&dlg.open)location.assign('/?join='+id)
  }catch{msg.textContent='网络未连接，请重试。'}finally{loading=false}
 }
 code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enter()}}
 button('#buttons','进入房间',enter,true)
 button('#buttons','返回',share)
 code.focus()
}
const ownedElsewhere=b=>!!(roomId&&b?.player&&b.player!==myPlayer)
function takeRole(b){
 if(!myPlayer||ownedElsewhere(b))return
 action(()=>{
  const release=b.player===myPlayer
  for(const x of guests)if(x.player===myPlayer)delete x.player
  if(!release)b.player=myPlayer
 })
 dlg.close();selectedGuest=b;refresh()
 toast(b.player?'已选择自己的角色 · 轻点地面带路':'已交还角色')
}
let faces=new Map(),guestRects=[],cast=[],setPhoto=null
const idOf=()=>crypto.randomUUID(),lists=['balls','wires','guests','gifts']
function snapshot(){
 for(let item of [...balls,...wires,...guests])item.id??=idOf()
 return {city,style,couchX,couchZ,tableX,tableZ,fabric,finish,treeX,treeZ,lit,crown,gifts:gifts.map(b=>({...b})),balls:balls.map(({id,i,pin,angle,photo,size})=>({id,i,pin,angle,size,src:[8,18].includes(i)?photos[photo]:null})),wires:wires.map(({id,pins,tone,kind,gap,sag,size,power})=>({id,pins,tone,kind,gap,sag,size,power})),guests:guests.map(({id,player,signal,x,y,sit,kind,meshId,rig,hair,trim,fur,outfit,build,face,generated,look,profile,stature,mapped,sculpt,coat,X,Z,pose})=>({id,player,signal,x,y,sit,kind,meshId,rig,hair,trim,fur,outfit,build,face,generated,look,profile,stature,mapped,sculpt,coat,X,Z,pose}))}
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function patch(from,to,base){
 let out={...base}
 for(let k of ['city','style','couchX','couchZ','tableX','tableZ','fabric','finish','treeX','treeZ','lit','crown'])if(from[k]!==to[k])out[k]=to[k]
 for(let k of lists){
  const by=(s,id)=>s[k].find(o=>o.id===id)
  out[k]=base[k].filter(x=>!by(from,x.id)||by(to,x.id)).map(x=>by(to,x.id)&&!equal(by(from,x.id),by(to,x.id))?by(to,x.id):x)
  for(let x of to[k])if(!by(from,x.id)&&!by(base,x.id)){
   // Restore a removed strand in its former drawing order, even on undo.
   const next=to[k].slice(to[k].indexOf(x)+1).find(o=>out[k].some(v=>v.id===o.id))
   if(k==='wires'&&next)out[k].splice(out[k].findIndex(v=>v.id===next.id),0,x)
   else out[k].push(x)
  }
 }
 return out
}
function record(from){
 if(!from)return
 let to=snapshot();if(equal(from,to))return
 undoList.push([from,to]);if(undoList.length>32)undoList.shift()
 if(roomId){queue.push([from,to]);indicate("同步中");sync()}
 saveDraft()
}
function action(fn){let old=snapshot();fn();record(old)}
async function prep(d){
 for(const guest of d.guests)if(guest.meshId)await restoreMesh(guest.meshId)
 for(let x of [...d.balls,...d.guests]){
  if(x.outfit&&!faces.has(x.outfit))faces.set(x.outfit,await load(x.outfit))
  let src=x.face||x.src
  if(!src||faces.has(src))continue
  faces.set(src,await load(src))
 }
}
function install(d){
 treeX=d.treeX||0;treeZ=d.treeZ||0;lit=!!d.lit;crown=d.crown||0;gifts=(d.gifts||[]).map(b=>({...b}))

 if(d.city!==city)changeRoom(d.city)
 restoreFurniture(d)
 if(d.style!==style){pine(d.style);upload(1);reset()}
 let changed=false
 let used=new Set(d.balls.map(b=>b.src).filter(Boolean))
 for(let src of used)if(!photos.includes(src)){
  let i=photos.length<16?photos.length:photos.findIndex(p=>!used.has(p))
  if(i<0)continue
  photos[i]=src;photoImages[i]=faces.get(src);changed=true
 }
 if(changed)photoMap()
 balls=d.balls.map(x=>({...x,a:0,w:0,photo:x.src?photos.indexOf(x.src):-1}))
 wires=d.wires.map(w=>({...w}));const prior=guests
 guests=d.guests.map(x=>({...x}))
 for(const b of guests){
  const old=prior.find(x=>x.id===b.id)
  if(!roomId||!old)continue
  const s=guestMotion.get(b.id)
  if(s&&(old.X!==b.X||old.Z!==b.Z||old.pose!==b.pose||old.player!==b.player))pauseLife(s)
  if(b.signal&&old.signal!==b.signal&&Date.now()-b.signal<10000)motion(b).hello=now+2.45
 }
 selectedGuest=guests.find(b=>b.id===selectedGuest?.id&&!ownedElsewhere(b))||null
 if(!roomId&&!roaming&&!wide&&!fire)focusTree()
 refresh()
}
async function undo(){
 if(!undoList.length){toast('还没有可撤回的操作');return}
 let [a,b]=undoList.pop(),before=snapshot(),after=patch(b,a,before)
 install(after)
 if(roomId){queue.push([before,after]);sync()}
 saveDraft()
 toast('已撤回上一步')
}
function indicate(label){$('#state').title=label;$('#state').setAttribute('aria-label',label+'，保存和最近的房间')}
async function request(d,v){
 let r=await fetch('/room',{method:d?'POST':'GET',headers:{'x-room':roomId,'x-device':deviceKey(),'x-version':v||'','content-type':'application/json'},body:d?JSON.stringify({v,d}):undefined,cache:'no-store'})
 if(r.status===409)return null
 if(!r.ok)throw Error(String(r.status))
 const data=await r.json()
 if(typeof data.player==='string')myPlayer=data.player
 return data
}
async function sync(){
 if(busy||!roomId||drag||fingers.size||document.hidden||dlg.open||failedRoom||uploadBusy)return
 busy=true
 try{
  let remote=await request(null,revision)
  if(!remote.same){
   await prep(remote.d)
   if(drag||fingers.size||dlg.open||uploadBusy)return
   let merged=remote.d;merged.gifts??=[]
   for(let [a,b] of queue){
    if(a.style!==merged.style){
     queue=[];undoList=[];install(remote.d);revision=remote.v;saveDraft();toast('伙伴刚换了树，已同步新树，请重新挂一次');return
    }
    merged=patch(a,b,merged)
   }
   // Preserve a concurrent claim even if a stale drag was queued locally.
   for(const other of remote.d.guests.filter(ownedElsewhere)){
    const i=merged.guests.findIndex(o=>o.id===other.id)
    if(i<0)merged.guests.push(other)
    else if(!equal(merged.guests[i],other)){merged.guests[i]=other;toast('朋友已选择这个角色，已保留对方的位置')}
   }
   if(style!==merged.style)undoList=[]
   install(merged);revision=remote.v;saveDraft()
  }
  if(queue.length){
   if(drag||fingers.size||dlg.open||uploadBusy)return
   let size=queue.length
   let result=await request(snapshot(),revision)
   if(!result){indicate('合并中');return}
   revision=result.v;queue.splice(0,size);saveDraft()
  }
  indicate(queue.length?'同步中':'共同装饰中')
 }catch(e){
  if(e.message==='423'){revision='';indicate('正在重新核对角色');return}
  indicate(e.message==='413'||e.message==='422'?'房间已满，请撤回':'同步暂停 · 重试中')}
 finally{busy=false}
}
async function invite(){
 if(failedRoom){toast('请先重新连接房间');return}
 if(!roomId){
  if(busy)return
  busy=true;roomId=newRoomId()
  try{
   let data=await request(snapshot(),null)
   if(!data)throw Error()
   revision=data.v;history.replaceState(null,'','#'+roomId);indicate('共同装饰中');undoList=[];embedded=false;remember();saveDraft()
  }catch{roomId='';toast('未能建立房间，请检查网络和站点权限');return}
  finally{busy=false}
 }
 ask('共享房间 · '+roomCode(roomId),'朋友用同一条链接进入，核对房间号。每人可以添加人物，或点现有人物 → 衣服图标 → 这是我。各自控制镜头，人物位置、树和摆设共享。只发给信任的人。')
 let box=field('',location.origin+'/?join='+roomId,512);box.readOnly=true
 button('#buttons','复制房间码',async()=>{try{await navigator.clipboard.writeText(roomCode(roomId));toast('房间码已复制')}catch{box.value=roomCode(roomId);box.select()}})
 button('#buttons','复制链接',async()=>{try{await navigator.clipboard.writeText(box.value);dlg.close();toast('已复制房间链接')}catch{box.select()}},true)
 if(navigator.share)button('#buttons','分享',()=>navigator.share({url:location.origin+'/?join='+roomId,title:'和我一起装饰圣诞树',text:'房间码 '+roomCode(roomId)}).catch(()=>{}))
 button('#buttons','返回',()=>dlg.close())
}
function playlist(){
 ask('房间音乐','音乐只在你的设备上切换。')
 ;['壁炉爵士','雪夜钢琴','节日派对'].forEach((v,i)=>button('#buttons',v,()=>{activeTrack=i;music.src=art[[3,9,10][i]];enabled=true;music.play().catch(()=>{});dlg.close();$('#wave').setAttribute('d','M16 9q3 3 0 6M19 6q6 6 0 12')},enabled&&activeTrack===i))
 button('#buttons','静音',()=>{enabled=false;music.pause();sound.pause();$('#wave').setAttribute('d','M17 9l5 6m0-6-5 6');dlg.close()})
 button('#buttons','关闭',()=>dlg.close())
}
$('#sound').onclick=playlist
function overview(){
 reset();wide=true;frameRoom();refresh()
}
// Offline parametric relief. The crop guides provide a prior in face UV space.
function localProfile(pixels,alignment=null){
 const light=new Float32Array(80*80)
 for(let y=0;y<320;y++)for(let x=0;x<320;x++){
  const k=4*(x+y*320)
  light[(x>>2)+(y>>2)*80]+=(pixels[k]*.26+pixels[k+1]*.62+pixels[k+2]*.12)/16
 }
 // Locate dark details relative to nearby skin, avoiding global exposure bias.
 function feature(px,py,rx,ry,red=false){
  let sx=0,sy=0,total=0
  for(let y=py-ry;y<=py+ry;y++)for(let x=px-rx;x<=px+rx;x++){
   let k=x+y*80,i=(x+y*320)*16
   let contrast=.5*(light[k-400]+light[k+400])-light[k]
   let score=Math.max(0,contrast+(red?.28*(pixels[i]-pixels[i+1]):0)-5)
   let w=score*score*Math.exp(-1.65*(((x-px)/rx)**2+((y-py)/ry)**2))
   sx+=w*x;sy+=w*y;total+=w
  }
  return [(sx+px*1500)/(total+1500),(sy+py*1500)/(total+1500)]
 }
 const fit=(x,y,i)=>{
  const [u,v]=feature(x,y,i===2?5:9,6,i===3)
  return refineFeature(light,(x+u)*.5,(y+v)*.5,i)
 }
 const l=fit(27,32,0),r=fit(53,32,1),tip=fit(40,44,2),lips=fit(40,54,3)
 const span=clamp((r[0]-l[0])/26,.82,1.18)
 if(alignment)Object.assign(alignment,{x:(l[0]+r[0])*2,y:(l[1]+r[1])*2,angle:clamp(Math.atan2(r[1]-l[1],r[0]-l[0]),-.14,.14),scale:clamp(1/span,.92,1.08)})
 const depth=[]
 for(let j=0;j<=10;j++)for(let i=0;i<=10;i++){
  const x=(i-5)/5,y=(j-5)/5,u=40+x*29.2,v=40+y*34.4
  const bump=(a,b,w,h)=>Math.exp(-(((u-a)/w)**2+((v-b)/h)**2))
  const nose=5*bump(tip[0],tip[1]-2,5,5)+2.4*bump(40,36,4,11)
  const cheek=3.6*(bump(l[0],l[1]+10,9,9)+bump(r[0],r[1]+10,9,9))
  const eyes=-3.1*(bump(...l,7,4)+bump(...r,7,4))
  const profile=nose+eyes+cheek+2.8*bump(...lips,10,4)+2*bump(40,lips[1]+10,10,7)+24*(span-1)*x*x
  depth.push(Math.round(clamp(profile,-9,9)*clamp((1-D(x,y))*4,0,1)*100)/100)
 }
 return depth
}
function portraitCrop(im,commit,back,eyes,pet=false,center){
 ask(pet?'对齐脸部':'请帮忙选中脸部',pet?'拖动和缩放，让眼睛靠近短线、鼻子位于中间。':'没有可靠识别到正脸。拖动照片，让眼睛靠近短线。')
 let c=document.createElement('canvas'),slider=document.createElement('input')
 c.width=c.height=320;c.style='display:block;position:static;width:min(65vw,32dvh);height:auto;aspect-ratio:1;margin:auto;border-radius:18px;touch-action:none'
 slider.type='range';slider.min=1;slider.max=32;slider.step=.01;slider.value=1;slider.setAttribute('aria-label','缩放照片')
 $('#panel').append(c,slider)
 let ctx=c.getContext('2d'),x=160,y=160,down
 if(eyes||center){
  const [u,v]=center||lerp(eyes[0],eyes[1],.5)
  const base=Math.max(320/im.width,320/im.height)
  slider.value=clamp(eyes?102/Math.max(1,(eyes[1][0]-eyes[0][0])*im.width*base):2.3,1,32)
  x=160-u*im.width*base*slider.value;y=(eyes?128:160)-v*im.height*base*slider.value
 }
 function paint(mask=true){
  let k=Math.max(320/im.width,320/im.height)*slider.value,w=k*im.width,h=k*im.height
  x=clamp(x,320-w/2,w/2);y=clamp(y,320-h/2,h/2)
  ctx.drawImage(im,x-w/2,y-h/2,w,h)
  if(!mask)return
  ctx.beginPath();ctx.rect(0,0,320,320);ctx.ellipse(160,160,116,137,0,0,TAU);ctx.fillStyle='#140d08aa';ctx.fill('evenodd')
  ctx.beginPath();ctx.ellipse(160,160,116,137,0,0,TAU)
  for(let u of [109,211]){ctx.moveTo(u-22,129);ctx.lineTo(u+22,129)}
  ctx.lineWidth=2;ctx.strokeStyle='#ffefc9';ctx.stroke()
 }
 slider.oninput=()=>paint()
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,x,y]}
 c.onpointermove=e=>{if(!down)return;let k=320/c.getBoundingClientRect().width;x=down[2]+k*(e.clientX-down[0]);y=down[3]+k*(e.clientY-down[1]);paint()}
 c.onpointerup=c.onpointercancel=()=>down=null
 paint()
 let note=document.createElement('p');$('#panel').append(note)
 if(!pet){const fit=button('#buttons','使用这张脸',async()=>{
  if(fit.disabled)return
  fit.disabled=true
  try{
   paint(false)
   const align={}
   localProfile(ctx.getImageData(0,0,320,320).data,align)
   // Reproject the source image, then estimate relief in the aligned UV space.
   ctx.save()
   try{
    ctx.translate(160,128);ctx.rotate(-align.angle);ctx.scale(align.scale,align.scale)
    ctx.translate(-align.x,-align.y);paint(false)
   }finally{ctx.restore()}
   const shape=localProfile(ctx.getImageData(0,0,320,320).data)
   const url=c.toDataURL('image/jpeg',.94)
   faces.set(url,await load(url))
   if(dlg.open&&c.isConnected)await commit(url,shape)
  }catch{note.textContent='无法读取这张图片，请重选清晰正脸。'}
  finally{fit.disabled=false;paint()}
 },true)
 }
 if(pet)button('#buttons','生成宠物',async()=>{paint(false);let url=c.toDataURL('image/jpeg',.9);paint();faces.set(url,await load(url));if(dlg.open&&c.isConnected)await commit(url)})
 button('#buttons','重选',back)
}
function guestMenu(b,draft){
 let style=draft||{meshId:b?.meshId,rig:b?.rig,hair:b?.hair,trim:b?.trim,stature:b?.stature,look:b?.look,profile:b?.profile,generated:!!b?.generated,kind:b&&b.kind<4?b.kind%2:b?.kind??guests.length%2,fur:b?.fur||null,outfit:b?.outfit||null,build:b?.build||1,face:b?.face||null,mapped:!!b?.mapped,sculpt:b?.sculpt||null,coat:b?.coat??(b?.kind>=2?1:0)}
 function apply(){
  if(!b)return guestMenu(null,style)
  let target=guests.find(o=>o.id===b.id)
  if(target){
   action(()=>{Object.assign(target,style);if(style.kind>=4&&target.sit)walkTo(target,target.X+sofaShift(),150)})
   selectedGuest=target;refresh()
  }
  dlg.close()
 }
 ask(b?'换装与面孔':'一起过圣诞',b?'更换外观会保留人物的位置。':'选一个角色，再安排位置。')
 dlg.className='wardrobe'
 const row=(label,items,key,colors=[])=>{
  let box=document.createElement('div');box.className='choices'
  let title=document.createElement('small');title.textContent=label;$('#panel').append(title,box)
  items.forEach(([name,v],i)=>{
   let el=document.createElement('button');el.textContent=name;el.setAttribute('aria-pressed',String(v===style[key]))
   if(colors[i])el.style.setProperty('--swatch',colors[i])
   el.onclick=()=>{
    if(key==='kind'&&(style.kind>=4)!==(v>=4))Object.assign(style,{face:null,meshId:null,rig:null,profile:null,look:null,stature:1,generated:false,mapped:false,sculpt:null,outfit:null,build:1,fur:null})
    if(key==='coat'){style.outfit=null;if(!style.generated)style.build=1}
    style[key]=v;if(key==='kind'){guestMenu(b,style)}else apply()};box.append(el)
  })
 }
 if(roomId&&myPlayer&&b&&b.kind<4){
  if(ownedElsewhere(b)){textLine('这位朋友正在自己操作。');button('#buttons','返回',()=>dlg.close());return}
  button('#buttons',b.player?'交还角色':'这是我',()=>takeRole(b),true)
 }
 row('角色',[['她',0],['他',1],['猫',4],['狗',5]],'kind')
 if(style.kind<4){
  if(!style.meshId)  row('服装',[[style.kind===1&&!style.face?'电梯原版':'原色',0],['红菱纹',1],['松绿纹',2],['藏蓝',3],['燕麦',4]],'coat',['#bb896a','#a62c32','#235c51','#344968','#ead4ab'])
  if(style.outfit){let tag=document.createElement("small");tag.textContent="照片穿搭 · 选毛衣可替换";$("#buttons").append(tag)}
  if(style.face){
   let pic=document.createElement('img');pic.src=style.look||style.face;pic.style=style.generated?(style.look?'width:42px;height:64px;object-fit:cover;border-radius:10px':'display:none'):'width:46px;height:46px;border-radius:50%;object-fit:cover'
   $('#buttons').append(pic);if(style.generated){let tag=document.createElement("small");tag.textContent="AI 生成形象";$("#buttons").append(tag)}else if(style.sculpt){let tag=document.createElement('small');tag.textContent='3D 已拟合';$('#buttons').append(tag)}
   button('#buttons',style.outfit||style.generated?'恢复原形象':'恢复原脸',()=>{style.face=null;style.rig=null;style.look=null;style.profile=null;style.stature=1;style.generated=false;style.sculpt=null;style.mapped=false;style.outfit=null;style.build=1;apply()})
  }
 }
 if(style.kind>=4&&style.face)button('#buttons','恢复原毛色',()=>{style.face=null;style.fur=null;style.mapped=false;apply()})
 avatarUpload(style,()=>b||style.kind>=4?apply():place(false),b)
 if(b){
  if(style.kind!==(b.kind<4?b.kind%2:b.kind))button('#buttons','换成这个角色',apply,true)
  button('#buttons','移出房间',()=>{action(()=>guests=guests.filter(o=>o.id!==b.id));selectedGuest=null;refresh();dlg.close()})
  return
 }
 function place(sit){
  if(guests.length>=12){toast('房间已满');return}
  if(sit&&!seats.some(x=>!guests.some(o=>o.sit&&Math.abs(coords(o)[0]-x)<49))){toast('沙发坐满了');return}
  let o={...style,id:idOf(),x:235,y:660,sit:false}
  if(roomId&&myPlayer&&style.kind<4&&!guests.some(x=>x.player===myPlayer))o.player=myPlayer
  action(()=>{
   guests.push(o)
   if(sit)seatGuest(o)
   else walkTo(o,guests.length%2?-380:384,170+Math.floor(guests.length/2)*58)
  })
  dlg.close();if(!roomId)overview();selectedGuest=o;refresh();if(o.player)toast('这是你的角色 · 轻点地面带路')
 }
 if(style.kind<4)button('#buttons','坐上沙发',()=>place(true))
 button('#buttons','站在树旁',()=>place(false),true)
}
function cropSheet(im,n,i,white=false){
 let c=document.createElement('canvas');c.width=Math.floor(im.width/n);c.height=im.height
 let ctx=c.getContext('2d');ctx.drawImage(im,-i*c.width,0)
 if(white)cutBG(c,34)
 return c
}
function cutBG(c,limit=58){
 let ctx=c.getContext('2d'),w=c.width,h=c.height,p=ctx.getImageData(0,0,w,h),a=p.data
 let visited=new Uint8Array(w*h)
 for(let start of [0,w-1,w*(h-1),w*h-1]){
  let stack=[start],R=a[start*4],G=a[start*4+1],B=a[start*4+2]
  while(stack.length){
   let j=stack.pop(),k=j*4
   if(visited[j]||Math.hypot(a[k]-R,a[k+1]-G,a[k+2]-B)>limit)continue
   visited[j]=1;a[k+3]=0
   if(j>=w)stack.push(j-w)
   if(j<w*(h-1))stack.push(j+w)
   if(j%w)stack.push(j-1)
   if((j+1)%w)stack.push(j+1)
  }
 }
 ctx.putImageData(p,0,0)
}
function mini(i,x,y,r){
 if(i===15){
  g.save();g.translate(x,y);g.scale(r/26,r/26);g.beginPath();g.moveTo(0,24)
  g.bezierCurveTo(-55,-12,-14,-34,0,-14);g.bezierCurveTo(14,-34,55,-12,0,24)
  let grad=g.createRadialGradient(-10,-12,1,0,0,27);grad.addColorStop(0,'#fff');grad.addColorStop(.27,'#ff2c57');grad.addColorStop(1,'#82052e');g.fillStyle=grad;g.fill();g.restore()
 }else if(i===18){
  if(activePhoto>=0)g.drawImage(photoImages[activePhoto],x-r,y-r,2*r,2*r)
 }else{
  let c=images[16];g.drawImage(c,(i-15)*c.width/3,c.height/2,c.width/3,c.height/2,x-r,y-r,r*2,r*2)
 }
}
function prepareCast(){
 cast=new Array(8)
 for(let j=0;j<2;j++)cast.push(cropSheet(images[13],2,j))
 for(let i=0;i<4;i++){
  let im=images[i%2===0?19:18],c=document.createElement('canvas');c.width=410;c.height=850
  let ctx=c.getContext('2d');ctx.drawImage(im,77,0,416,866,0,0,410,850)
  let d=ctx.getImageData(0,0,410,850),pix=d.data
  for(let k=0;k<pix.length;k+=4){
   if(pix[k+1]>pix[k]*1.36&&pix[k+1]>pix[k+2]*1.28)pix[k+3]=0
   else if(i>=2&&k>410*4*159&&k<410*4*494){
    if(i===2){pix[k]*=.72;pix[k+1]*=.3;pix[k+2]*=.26}
    else{pix[k+1]=pix[k]*.63;pix[k+2]=pix[k]*.58;pix[k]*=.27}
   }
  }
  ctx.putImageData(d,0,0);cast[i]=c
 }
}
let cut=false
