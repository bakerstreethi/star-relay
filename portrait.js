let portraitUsage=null
const trellisHost='https://trellis-community-trellis.hf.space'
const studioSpace='https://huggingface.co/spaces/trellis-community/TRELLIS'
function textLine(t){const p=document.createElement('p');p.textContent=t;$('#panel').append(p);return p}
function studioAction(label,fn,primary=false){button('#buttons',label,fn,primary)}
function imagePreview(image){
 const pic=document.createElement('img')
 pic.src=image;pic.alt='全身造型';pic.style='display:block;margin:auto;max-height:36dvh;max-width:100%;border-radius:12px;-webkit-touch-callout:default;user-select:auto'
 $('#panel').append(pic)
}
function portraitPanel(ctx){
 const {image,usage:u,back}=ctx
 studioDialog('全身形象','这是二维造型参考图。三维重建会推测脸型和侧面，五官可能有差异。')
 imagePreview(image)
 if(u)textLine('本次 '+u.total+' tokens · 输入 '+u.input+'（文字 '+(u.text??'未知')+'，图片 '+(u.image??'未知')+'）· 输出 '+u.output+(Number.isFinite(u.usd)?' · 按标准价约 US$'+u.usd.toFixed(5):' · 请核对 API 账单'))
 else if(!ctx.uploaded)textLine('接口未返回用量，请以 OpenAI 账单为准。')
 textLine('最近的形象图保存在本机。免费建模只将这张全身图发往 Hugging Face 的 TRELLIS 社区演示。可能排队或额度不足，不自动转付费。')
 if(allowPaid&&!hfSession)studioAction('登录 Hugging Face 建模',()=>loginForModel(ctx),true)
 else if(hfSession)textLine('已登录 Hugging Face · 使用免费账户的 ZeroGPU 额度。付费账户请先检查超额计费设置。')
 studioAction('确认免费建模',()=>runTrellis(ctx),!allowPaid||!!hfSession)
 studioAction('保存全身图',()=>{const a=document.createElement('a');a.href=image;a.download='character.jpg';a.click()})
 studioAction('导入 GLB',()=>importPanel(ctx))
 if(!ctx.uploaded)studioAction('清除本机图片',async()=>{lastPortrait=null;await vault('studio-photo',null).catch(()=>{});back()})
 studioAction('返回',back)
}
function importPanel(ctx){
 studioDialog('导入人物','选择单人正面全身图，双手离开身体、双脚分开。已有模型可直接导入，最多 25 MB、15 万三角面，需内嵌贴图。')
 const input=document.createElement('input')
 input.type='file';input.hidden=true;$('#panel').append(input)
 function choose(type){input.accept=type;input.click()}
 studioAction('选择全身图',()=>choose('image/*'),true)
 studioAction('选择 GLB',()=>choose('.glb,model/gltf-binary'))
 studioAction('返回',ctx.image?()=>portraitPanel(ctx):ctx.back)
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.value=''
  try{
   if(file.size>25000000)throw Error()
   if(input.accept.startsWith('.glb'))return await modelReview(ctx,await file.arrayBuffer())
   const url=URL.createObjectURL(file)
   try{
    const im=await load(url),k=Math.min(1,1600/Math.max(im.width,im.height))
    const c=photoCanvas(Math.round(k*im.width),Math.round(k*im.height)),g=c.getContext('2d')
    g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height)
    if(input.isConnected)portraitPanel({...ctx,image:c.toDataURL('image/jpeg',.94),uploaded:true,usage:null})
   }finally{URL.revokeObjectURL(url)}
  }catch{textLine('读取失败，请检查文件大小和格式。')}
 }
}
async function trellisImage(blob,signal,progress,apiFetch=fetch){
 const base=trellisHost+'/gradio_api/',session=crypto.randomUUID().replaceAll('-','')
 async function get(path,opts={}){
  const headers={...opts.headers}
  if(hfSession)headers.Authorization='Bearer '+hfSession
  const r=await apiFetch(base+path,{...opts,headers,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal})
  if(!r.ok)throw Error(r.status===429?'quota':'network')
  return r
 }
 const conf=await (await apiFetch(trellisHost+'/config',{signal,credentials:'omit',referrerPolicy:'no-referrer'})).json()
 async function call(name,data){
  const fn=conf.dependencies.find(x=>x.api_name===name)
  if(!fn||fn.inputs.length!==data.length)throw Error('layout')
  const {event_id}=await (await get('queue/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fn_index:fn.id,session_hash:session,data})})).json()
  if(!event_id)throw Error('queue')
  const reader=(await get('queue/data?session_hash='+session)).body.getReader()
  const decoder=new TextDecoder()
  let buf=''
  try{
   for(;;){
    const {value,done}=await reader.read()
    if(done)throw Error('network')
    buf+=decoder.decode(value,{stream:true})
    const lines=buf.split('\n');buf=lines.pop()
    for(const line of lines){
     if(!line.startsWith('data: '))continue
     const e=JSON.parse(line.slice(6))
     if(e.event_id&&e.event_id!==event_id)continue
     if(e.msg==='estimation'&&e.rank>0)progress('排队中，前面还有 '+e.rank+' 个任务')
     if(e.msg==='process_starts'&&name!=='start_session')progress(name==='preprocess_image'?'正在分离人物和背景…':'正在重建立体轮廓和衣物纹理…')
     if(e.msg==='process_completed'){
      if(!e.success)throw Error(/quota|limit|gpu duration|subscribe/i.test(e.output?.error||'')?'quota':'service')
      return e.output.data
     }
    }
   }
  }finally{await reader.cancel().catch(()=>{})}
 }
 // TRELLIS creates the output directory on its Gradio load event.
 progress('正在准备模型文件夹…')
 await call('start_session',[])
 const form=new FormData();form.append('files',blob,'character.jpg')
 const [path]=await (await get('upload',{method:'POST',body:form})).json()
 const [image]=await call('preprocess_image',[{path,meta:{_type:'gradio.FileData'}}])
 const outputs=await call('generate_and_extract_glb',[image,[],false,42,7.5,12,3,12,'stochastic',.90,2048])
 const glb=outputs.find(x=>x?.url?.split('?')[0].endsWith('.glb'))
 if(!glb)throw Error('layout')
 const url=new URL(glb.url)
 if(url.origin!==trellisHost||!url.pathname.startsWith('/gradio_api/file=')||!url.pathname.endsWith('.glb'))throw Error('layout')
 progress('正在接收三维模型…')
 const res=await apiFetch(url.href,{signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
 if(!res.ok||+res.headers.get('content-length')>25000000)throw Error('network')
 const file=await res.arrayBuffer()
 const movie=outputs.find(x=>x?.video?.url)?.video?.url
 if(movie&&movie.startsWith(base+'file=')&&movie.endsWith('.mp4'))file.movie=movie
 return file
}
async function runTrellis(ctx){
 studioDialog('三维建模','仅使用演示的免费额度，不会再次调用 OpenAI。请保持页面打开。')
 const info=textLine('正在连接 TRELLIS…'),ctrl=new AbortController()
 const active=()=>dlg.open&&info.isConnected
 const timeout=setTimeout(()=>ctrl.abort(),240000)
 studioAction('停止等待',()=>{ctrl.abort();portraitPanel(ctx)})
 try{
  let file=await trellisImage(await (await fetch(ctx.image)).blob(),ctrl.signal,s=>info.textContent=s)
  if(active()){
   info.textContent='正在还原面部细节…'
   try{file=await detailModel(file,ctx.image)}catch{ctx={...ctx,missed:true}}
   if(!active())return
   if(storageReady&&!localMode)await vault('studio-model',{file,movie:file.movie,kind:ctx.kind}).catch(()=>{})
   await modelReview(ctx,file)
  }
 }catch(e){
  if(!active())return
  info.textContent=e.message==='quota'?(hfSession?'账号当前免费额度不足，请等额度恢复后再试。':!allowPaid?'免费额度暂时用完了。可以直接选房间人物、导入 GLB 或稍后再试。':'匿名额度不足。返回全身图，选「登录 Hugging Face 建模」后重试。'):'建模未完成，可能是网络、排队超时或演示服务暂不可用。'
  if(e.message!=='quota')textLine('当前步骤 · '+(e.message==='layout'?'模型输出格式':e.message==='service'?'服务端生成失败':e.message==='format'?'模型校验失败':e.name==='AbortError'?'等待超时':'连接或传输中断'))
  textLine('可以先保存全身图，再在已登录的网页生成，下载 GLB 后回这里导入。')
  $('#buttons').replaceChildren()
  studioAction('返回全身图',()=>portraitPanel(ctx),true)
  if(allowPaid)studioAction('打开 TRELLIS',()=>window.open(studioSpace,'_blank','noopener,noreferrer'))
  studioAction('导入模型',()=>importPanel(ctx))
 }finally{clearTimeout(timeout)}
}
async function modelReview(ctx,file){
 const {kind,apply,b,style,back}=ctx
 const standalone=typeof standaloneStudio!=='undefined'
 const job=ctx.storedId||crypto.randomUUID()
 const download=()=>save(new Blob([file],{type:'model/gltf-binary'}),'character.glb')
 const again=ctx.image?()=>portraitPanel(ctx):back
 const view=new DataView(file)
 if(file.byteLength<40||file.byteLength>25000000||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==file.byteLength)throw Error('format')
 studioDialog('三维人物',standalone?'旋转视频仅供参考。保存后先看游戏模型的脸，再决定是否加入。':'这是游戏实际加载的模型。左右拖动检查侧脸，轻点切换全身和面部。')
 const meta=new TextDecoder().decode(new Uint8Array(file,20,view.getUint32(12,true)))
 const model=JSON.parse(meta)
 let triangles=0
 for(const m of model.meshes)for(const part of m.primitives)triangles+=model.accessors[part.indices??part.attributes.POSITION].count/3
 textLine('GLB · '+Math.round(triangles).toLocaleString()+' 个三角面 · '+(file.byteLength/1048576).toFixed(2)+' MB · '+(model.images?.length||0)+' 张贴图')
 if(model.asset?.extras?.starDetail)textLine('已用全身图还原五官纹理。请转动检查正面和侧面。')
 else if(ctx.missed)textLine('面部未能可靠对齐，当前显示原始模型。')
 const marker=textLine('确认后模型存入游戏服务端，分享房间时其他成员可以看到。')
 const candidate={kind,meshId:job,generated:true,stature:1,build:1,face:null,look:null,profile:null,rig:null,hair:null,trim:null,outfit:null,coat:0,sculpt:null,mapped:false}
 if(standalone&&file.movie){
  const frame=document.createElement('div'),v=document.createElement('video')
  frame.style='margin:auto;max-width:290px;overflow:hidden;aspect-ratio:1;border-radius:16px;background:#141313'
  v.style='width:200%;max-width:none;display:block'
  v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.src=file.movie
  v.onclick=()=>v.paused?v.play():v.pause()
  v.onerror=()=>frame.hidden=true
  frame.append(v);$('#panel').append(frame)
 }
 let parts
 if(!standalone){
  try{
   parts=await readActorGLB(file)
   if(!marker.isConnected||!dlg.open)return
   characterMeshes.set(job,parts)
   const draw=inspectRig(candidate,undefined,true)
   const initial=ctx.repaired?Math.round(100*(style.stature||1)):100
   candidate.stature=initial/100
   if(initial!==100)draw()
   const height=studioScale('身高','标准',initial,88,112),refresh=height.oninput
   height.oninput=()=>{refresh();candidate.stature=Number(height.value)/100;draw()}
  }catch{
   marker.textContent='当前设备无法读取模型。可先保存文件，检查面数和内嵌贴图。'
   studioAction('保存 GLB',download);studioAction('返回',again);return
  }
 }
 let busy=false
 studioAction(standalone?'保存并去房间预览':b?'使用新形象':'加入房间',async()=>{
  if(busy)return
  busy=true
  try{
   const res=ctx.storedId?null:await fetch('/api/actor-file',{method:'POST',headers:{'content-type':'model/gltf-binary'},body:file})
   if(res&&!res.ok)throw Error()
   const {id}=ctx.storedId?{id:job}:await res.json()
   if(!marker.isConnected||!dlg.open)return
   if(standalone){
    try{sessionStorage.setItem('return-'+id,JSON.stringify({target:ctx.target,kind:ctx.kind,room:ctx.returnRoom}))}catch{}
    location.href='/'+(validRoom(ctx.returnRoom)?'?join='+ctx.returnRoom:'')+'#actor='+id;return}
   characterMeshes.delete(job);characterMeshes.set(id,parts)
   candidate.meshId=id;Object.assign(style,candidate);apply()
  }catch{busy=false;marker.textContent='保存失败，请下载 GLB 以免丢失。'}
 },true)
 studioAction('保存 GLB',download)
 studioAction('清除本机模型',async()=>{await vault('studio-model',null).catch(()=>{});again()})
 studioAction('返回',()=>{if(parts){characterMeshes.delete(job);for(const p of parts){gl.deleteBuffer(p.buf);gl.deleteBuffer(p.ibo);gl.deleteTexture(p.map);gl.deleteVertexArray(p.vao)}}again()})
}
async function resumeActor(){
 const id=location.hash?.match(/^#actor=([0-9a-f-]{36})$/)?.[1]
 if(!id)return
 try{
  if(failedRoom){toast('请先重新连接原房间');return}
  let next={}
  try{next=JSON.parse(sessionStorage.getItem('return-'+id)||'{}')}catch{}
  const b=next.room===roomId&&guests.find(g=>g.id===next.target&&!ownedElsewhere(g))
  const file=await meshFile(id),kind=next.kind===1?1:0,style={kind}
  await modelReview({kind,b,style,back:()=>guestMenu(b||null),storedId:id,apply:()=>{
   if(!b)return guestMenu(null,style)
   action(()=>Object.assign(b,style));selectedGuest=b;dlg.close();refresh()
  }},file)
  try{sessionStorage.removeItem('return-'+id)}catch{}
  history.replaceState(null,'',location.pathname+(roomId?'#'+roomId:''))
 }catch{toast('暂未加载三维模型，请稍后刷新')}
}

// Public OAuth client, authorization code + PKCE. Keep the access token in memory only.
const hfClient=''
let hfSession=''
async function loginForModel(ctx){
 try{
  const verifier=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
  const challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
  const state=crypto.randomUUID(),photo={target:ctx.b?.id||ctx.target,returnRoom:typeof roomId==='string'?roomId:ctx.returnRoom,image:ctx.image,usage:ctx.usage,uploaded:ctx.uploaded,kind:ctx.kind}
  await vault('studio-pending',photo)
  sessionStorage.setItem('hf-model',JSON.stringify({verifier,state,time:Date.now()}))
  const query=new URLSearchParams({client_id:hfClient,redirect_uri:location.origin+'/studio',response_type:'code',scope:'openid',state,code_challenge:challenge,code_challenge_method:'S256'})
  location.assign('https://huggingface.co/oauth/authorize?'+query)
 }catch{textLine('无法临时保存进度，请保存全身图后重试。')}
}
async function studioStart(){
 const q=new URLSearchParams(location.search)
 if(!q.has('code')&&!q.has('error'))return guestMenu()
 history.replaceState(null,'','/studio')
 let photo
 try{
  const auth=JSON.parse(sessionStorage.getItem('hf-model')||'null')
  sessionStorage.removeItem('hf-model')
  if(!auth||auth.state!==q.get('state')||Date.now()-auth.time>600000)throw Error()
  photo=await vault('studio-pending')
  if(validRoom(photo?.returnRoom))$('#exit').href='/?join='+photo.returnRoom
  await vault('studio-pending',null)
  if(!photo||!q.get('code'))throw Error()
  studioDialog('正在登录','正在连接 Hugging Face，尚未开始建模。')
  const body=new URLSearchParams({grant_type:'authorization_code',code:q.get('code'),client_id:hfClient,redirect_uri:location.origin+'/studio',code_verifier:auth.verifier})
  const r=await fetch('https://huggingface.co/oauth/token',{method:'POST',body,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw Error()
  const result=await r.json()
  if(!result.access_token)throw Error()
  hfSession=result.access_token
  portraitPanel({...photo,style:{kind:photo.kind},back:guestMenu})
 }catch{
  studioDialog('登录未完成','没有提交建模任务。可返回使用已有全身图重试。')
  studioAction('返回',()=>photo?portraitPanel({...photo,style:{kind:photo.kind},back:guestMenu}):guestMenu(),true)
 }
}
