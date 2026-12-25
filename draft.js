let draftDB,localMode=false,saveProblem=false,storageReady=false,recentRooms=[],saveCount=0,embedded=false,failedRoom=false
const validRoom=s=>/^[0-9a-f-]{36}$/i.test(s)
const firStudio=location.hash==='#fir'
const localKey=()=>roomId?'room:'+roomId:firStudio?'fir-study':'solo'
async function openDrafts(){
 try{
  draftDB=await new Promise((ok,no)=>{
   let req=indexedDB.open('fir-workshop',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('trees')
   req.onsuccess=()=>ok(req.result);req.onerror=req.onblocked=()=>no()
  })
 }catch{
  if(typeof localStorage==='undefined')throw Error('storage')
  localMode=true
 }
 storageReady=true
 try{lastPortrait=await vault('studio-photo')||null}catch{}
}
function vault(k,v){
 if(localMode){
  if(v===undefined)return Promise.resolve(JSON.parse(localStorage.getItem('fir:'+k)||'null'))
  if(v===null)localStorage.removeItem('fir:'+k)
  else localStorage.setItem('fir:'+k,JSON.stringify(v))
  return Promise.resolve()
 }
 return new Promise((ok,no)=>{
  let tx=draftDB.transaction('trees',v===undefined?'readonly':'readwrite'),s=tx.objectStore('trees')
  let op=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k)
  tx.oncomplete=()=>ok(op.result);tx.onabort=tx.onerror=no
 })
}
function remember(){
 if(!storageReady||!validRoom(roomId))return
 recentRooms=[{id:roomId,time:Date.now()},...recentRooms.filter(x=>x.id!==roomId)].slice(0,10)
 try{vault('recent',recentRooms).catch(()=>{})}catch{}
}
async function saveDraft(){
 if(!storageReady||failedRoom||embedded||fire)return
 let n=++saveCount
 try{
  let state={cameraVersion:3,d:snapshot(),time:Date.now(),photos:[...photos],activePhoto,page,revision,queue:roomId?queue.slice():[],view:roaming?previousView:{wide,panX,orbit,yaw,zoom,pitch,cy,shift}}
  await vault(localKey(),state)
  if(n!==saveCount)return
  saveProblem=false
  if(!roomId)indicate('已存本机')
 }catch{
  saveProblem=true;indicate('本机未保存')
 }
}
async function restoreLocal(entry){
 if(!entry?.d)return
 photos=entry.photos.slice();photoImages=await Promise.all(photos.map(load));photoImages.forEach((im,i)=>faces.set(photos[i],im))
 activePhoto=entry.activePhoto;if(photos.length)photoMap()
 await prep(entry.d);install(entry.d)
 if(entry.view&&!entry.cameraVersion&&city<3&&entry.d.fabric!=null){fabric=finish=0;if(entry.view.wide)overview();else reset()}
 else if(entry.view){
  let v=entry.view;panX=v.panX||0;wide=v.wide;orbit=v.orbit||0;yaw=v.yaw;zoom=v.zoom;pitch=v.pitch;cy=v.cy;shift=v.shift;if(wide&&city<3&&entry.cameraVersion===2&&orbit===0&&[538,614].includes(zoom))frameRoom()
  if(!wide&&zoom===[1280,1170,1160][style])focusTree()
 }
 page=clamp(entry.page||0,0,pages()-1)
 refresh()
}
async function resumeDraft(data){
 embedded=!!data
 if(embedded){indicate('文件副本');return}
 let id=location.hash?.slice(1)
 const join=location.search?new URLSearchParams(location.search).get('join'):null
 if(validRoom(id))roomId=id
 else if(validRoom(join)){
  roomId=join
  if(!id?.startsWith('actor='))history.replaceState(null,'',location.pathname+'#'+roomId)
 }
 let entry
 try{
  await openDrafts()
  recentRooms=(await vault('recent')||[]).filter(x=>validRoom(x.id))
  entry=await vault(localKey())
  await restoreLocal(entry)
  indicate(entry?'已存本机':'自动保存')
 }catch{saveProblem=true;indicate('本机未保存')}
 if(!roomId){
  if(!entry&&(firStudio||storageReady||art[0].startsWith("/"))){
   stageLights(true);lightLevel=1;undoList=[]
  }
  if(entry)toast('已恢复上次的树',1.5)
  if(location.protocol.startsWith('http'))setInterval(sync,1250)
  return
 }
 if(entry){queue=entry.queue||[];revision=entry.revision||''}
 try{
  if(!entry){
   let remote=await request(null,'')
   await prep(remote.d);install(remote.d);revision=remote.v
   if(guests.length||gifts.length||treeX||treeZ)overview()
   indicate('共同装饰中');saveDraft()
  }else await sync()
  remember()
  if(!failedRoom)toast('共享房间 · '+roomCode(roomId)+' · 各自拖动画面看四周',3.6)
 }catch{
  failedRoom=true;indicate('房间未连接');toast('暂时无法读取房间，点「房间未连接」重试',5)
 }
 setInterval(()=>{if(!failedRoom)sync()},1250)
}
function goRoom(id){
 let link=new URL(location.href);link.searchParams.delete('join');link.hash=id
 location.replace(link.href);location.reload()
}
function draftMenu(){
 if(!ready)return
 let info=embedded?'这是独立副本。通过「一起玩」重新下载，保留本次修改。':failedRoom?'没有读取到这个房间。请检查链接和访问权限。':roomId?'已挂物件与人物、礼物会同步给房间成员。未挂照片和镜头只留在当前浏览器。':'单人草稿自动保存在当前浏览器。再次打开本站即可接着做。清除网站数据会删除草稿。'
 if(saveProblem)info+=' 本机保存不可用，请下载副本。'
 ask('保存与继续',info)
 if(failedRoom)button('#buttons','重新连接',()=>location.reload(),true)
 else{
  button('#buttons','下载可编辑副本',()=>{dlg.close();exportCopy()},true)
  if(!embedded&&location.protocol.startsWith('http'))button('#buttons',roomId?'复制邀请链接':'创建共享房间',()=>{dlg.close();share()})
 }
 if(!embedded&&location.protocol.startsWith('http'))button('#buttons','输入房间码',joinByCode)
 if(roomId)button('#buttons','回单人草稿',()=>goRoom(''))
 if(!embedded)for(let r of recentRooms.filter(r=>r.id!==roomId))button('#buttons','继续房间 · '+roomCode(r.id)+' · '+new Date(r.time).toLocaleDateString(),()=>goRoom(r.id))
 button('#buttons','返回',()=>dlg.close())
}
$('#state').onclick=draftMenu
window.addEventListener('hashchange',()=>{if(!embedded&&(location.hash.slice(1)!==roomId||firStudio&&!location.hash))location.reload()})
