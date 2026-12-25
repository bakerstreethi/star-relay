// Human originals are sent only after confirmation. Pet edits stay local.
const visionBase='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
async function poseScan(im){
 const {PoseLandmarker,FilesetResolver}=await import(visionBase+'/vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks(visionBase+'/wasm')
 const net=await PoseLandmarker.createFromOptions(files,{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
  runningMode:'IMAGE',numPoses:2})
 try{
  const poses=net.detect(im).landmarks
  if(poses.length!==1)return null
  return bodyPoints(poses[0])
 }finally{net.close()}
}
function bodyPoints(p){
 const visible=j=>p[j]&&p[j].visibility>.48&&p[j].x>0&&p[j].x<1&&p[j].y>0&&p[j].y<1
 if(![2,5,11,12].every(visible))return null
 const pair=(a,b)=>[a,b].map(i=>[p[i].x,p[i].y]).sort((a,b)=>a[0]-b[0])
 const eyes=pair(2,5)
 if(![23,24,25,26,27,28].every(visible))return {eyes}
 const points=[...pair(11,12),...pair(23,24),...pair(27,28)]
 if(points[2][1]-points[0][1]<.09||points[4][1]-points[2][1]<.14)return {eyes}
 return {eyes,points}
}
function photoCanvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function outfitTexture(im,pts){
 const out=photoCanvas(192,320),ctx=out.getContext('2d')
 // Sample between the two garment edges, following the tilt of the shoulders.
 const [l,r,h,j,a,b]=pts
 function strip(start,end,top,bottom,mid,span){
  for(let y=start;y<end;y++){
   const f=(y-start)/(end-start)
   const u=lerp(top[0],bottom[0],f),v=lerp(top[1],bottom[1],f)
   const center=lerp(u,v,mid),w=Math.max(.015,(v[0]-u[0])*span)
   ctx.drawImage(im,(center[0]-w/2)*im.width,center[1]*im.height,im.width*w,Math.max(1,im.height/500),0,y,192,1)
  }
 }
 strip(0,152,[l,r],[h,j],.5,.82)
 // Trace one trouser leg without sampling the gap between the legs.
 const leg=Math.max(.022,Math.abs(j[0]-h[0])*.43)
 for(let y=152;y<320;y++){
  const t=(y-152)/168
  for(let side=0;side<2;side++){
   const [x,v]=lerp(side?j:h,side?b:a,t),w=leg*(1.14-.45*t)
   ctx.drawImage(im,(x-w/2)*im.width,v*im.height,w*im.width,Math.max(1,im.height/500),side*96,y,96,1)
  }
 }
 const size=clamp((r[0]-l[0])*im.width/((a[1]+b[1]-l[1]-r[1])*.5*im.height)*4.15,.83,1.18)
 return {outfit:out.toDataURL('image/jpeg',.86),build:size}
}
function photoPoints(im,pet,scan,done,back){
 const scale=Math.min(820/im.height,720/im.width),c=photoCanvas(Math.round(im.width*scale),Math.round(im.height*scale))
 const w=c.width,h=c.height,k=Math.max(w,h)/400,ctx=c.getContext('2d')
 const points=pet?scan?.points||[[.5,.27],[.5,.55],[.48,.77]]:scan?.points||[[.33,.22],[.67,.22],[.39,.51],[.61,.51],[.4,.92],[.6,.92]]
 ask(pet?'采集毛色与面孔':'确认全身穿搭',pet?'将三个点分别拖到脸部中心、背部和胸口。下一步可单独对齐脸部。':'拖动圆点对准两肩、两侧腰胯和脚踝。选用正面站立、双臂自然下垂的照片效果更好。')
 const note=document.createElement('p')
 note.textContent=scan?.points||pet&&scan?'AI 已定位，可以微调。':'未能自动定位，请手动对齐。'
 c.style='position:static;display:block;touch-action:none;margin:auto;border-radius:12px;width:min(72vw,'+43*w/h+'dvh);height:auto'
 $('#panel').append(c,note)
 function paint(){
  ctx.drawImage(im,0,0,w,h)
  if(!pet){
   ctx.beginPath()
   for(let i of [0,1,3,2,0,2,4,2,3,5])ctx.lineTo(points[i][0]*w,points[i][1]*h)
   ctx.fillStyle='#ffd58922';ctx.fill();ctx.lineWidth=2*k;ctx.strokeStyle='#ffdf8b';ctx.stroke()
  }
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i];ctx.beginPath();ctx.arc(x*w,y*h,9*k,0,TAU)
   ctx.fillStyle='#ffdf98';ctx.fill();ctx.lineWidth=2*k;ctx.strokeStyle='#432915';ctx.stroke()
   if(pet){ctx.font='bold '+13*k+'px sans-serif';ctx.fillStyle='#261d15';ctx.textAlign='center';ctx.fillText(['脸','背','胸'][i],x*w,y*h+4*k)}
  }
 }
 let selected=-1,adjusted=false
 function at(e){const r=c.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width,.01,.99),clamp((e.clientY-r.top)/r.height,.01,.99)]}
 c.onpointerdown=e=>{
  const [x,y]=at(e)
  let best=Infinity
  points.forEach(([a,b],i)=>{const d=D((x-a)*w,(y-b)*h);if(d<best){best=d;selected=i}})
  c.setPointerCapture(e.pointerId)
 }
 c.onpointermove=e=>{if(selected>=0){if(selected>0)adjusted=true;points[selected]=at(e);paint()}}
 c.onpointerup=c.onpointercancel=()=>selected=-1;paint()
 button('#buttons','下一步 · 对齐脸部',()=>{
  if(!pet&&(points[0][0]>=points[1][0]||points[2][0]>=points[3][0]||[0,1,2,3].some(j=>points[j+2][1]<=points[j][1]+.03))){
   note.textContent='请按肩、胯、脚从上到下排列，左右两点不要交叉。';return
  }
  if(pet){
   const swatch=photoCanvas(12,12).getContext('2d')
   const sample=([x,y])=>{
    const r=.032*Math.min(im.width,im.height)
    swatch.drawImage(im,x*im.width-r,y*im.height-r,2*r,2*r,0,0,12,12)
    const p=swatch.getImageData(0,0,12,12).data
    return [0,1,2].map(i=>{let v=0;for(let j=i;j<p.length;j+=4)v+=p[j];return v/(144*255)})
   }
   done({fur:!adjusted&&scan?.fur||points.slice(1).flatMap(sample)},points[0])
  }else done(outfitTexture(im,points))
 },true)
 button('#buttons','重选',back)
}
// Fit the face in one pass. Do not silently choose a subject in a group photo.
async function scanFace(im){
 const {FaceLandmarker,FilesetResolver}=await import(visionBase+'/vision_bundle.mjs')
 const detector=await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(visionBase+'/wasm'),{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},
  runningMode:'IMAGE',numFaces:2})
 try{
  const list=detector.detect(im).faceLandmarks
  if(list.length>1)return {multiple:true}
  if(!list.length)return null
  const mesh=list[0]
  const eyes=[[33,133],[362,263]].map(pair=>['x','y'].map(k=>(mesh[pair[0]][k]+mesh[pair[1]][k])*.5)).sort((a,b)=>a[0]-b[0])
  return {eyes,mesh}
 }finally{detector.close()}
}
function autoFace(im,eyes,mesh){
 const [[x,y],[u,v]]=eyes,dx=(u-x)*im.width,dy=(v-y)*im.height
 const width=D(dx,dy)
 if(width<5||dx<=0)return null
 const scale=102/width,angle=Math.atan2(dy,dx)
 const cx=(x+u)*im.width/2,cy=(y+v)*im.height/2
 const canvas=photoCanvas(320,320),ctx=canvas.getContext('2d')
 ctx.fillStyle='#946751';ctx.fillRect(0,0,320,320)
 ctx.translate(160,128);ctx.rotate(-angle);ctx.scale(scale,scale);ctx.drawImage(im,-cx,-cy)
 const shape=localProfile(ctx.getImageData(0,0,320,320).data)
 if(mesh?.length>=468){
  const points=mesh.slice(0,468).map(p=>{
   const a=(p.x*im.width-cx)*scale,b=(p.y*im.height-cy)*scale
   return [160+a*cos(angle)+b*sin(angle),128+b*cos(angle)-a*sin(angle),-p.z*im.width*scale]
  })
  const baseline=(points[33][2]+points[263][2])*.5
  for(let i=0;i<121;i++){
   const s=(i%11-5)/5,t=(Math.floor(i/11)-5)/5
   let sum=0,total=0
   for(const [a,b,z] of points){
    const weight=Math.exp(-((160+s*117-a)**2+(160+t*138-b)**2)/510)
    sum+=weight*(z-baseline);total+=weight
   }
   if(total>.05)shape[i]=Math.round(100*clamp(shape[i]*.46+.13*sum/total*clamp(3*(1-D(s,t)),0,1),-9,9))/100
  }
 }
 return {face:canvas.toDataURL('image/jpeg',.93),sculpt:shape}
}
function localPortraitUpload(style,apply,b){
 const pet=style.kind>=4,input=$('#avatar'),camera=$('#avatarCamera')
 camera.setAttribute('capture',pet?'environment':'user')
 let mode='face'
 function pick(target,type){mode=type;target.click()}
 button('#buttons',pet?'上传猫狗照片':b?'AI 换脸':'AI 生成我的形象',()=>pick(input,'face'),true)
 button('#buttons','拍照',()=>pick(camera,'auto'))
 if(!pet)button('#buttons','全身照 · 保留穿搭',()=>pick(input,'body'))
 const tip=document.createElement('small')
 tip.textContent=(pet?'选择猫狗照片。':b?'选一张单人照，保留当前衣服和动作。':'选一张单人照，自动加入房间。')+'共享房间会同步裁剪脸照和外观。'
 $('#buttons').append(tip)
 camera.onchange=input.onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return
  const target=e.target===camera?camera:input,type=mode
  const retry=()=>pick(target,type)
  const url=URL.createObjectURL(f)
  ask(pet?'识别宠物':b?'正在换脸':'正在生成形象',pet?'正在识别毛色…':'正在识别五官，首次使用需要加载模型。')
  const current=document.createElement('small');$('#panel').append(current)
  const active=()=>current.isConnected&&dlg.open
  const cancel=()=>guestMenu(b,style)
  button('#buttons','取消',cancel)
  let timer
  try{
   const im=await load(url)
   if(!active())return
   let face,body
   async function finish(data,valid=active){
    for(const src of [data.face,data.outfit])if(src&&!faces.has(src))faces.set(src,await load(src))
    if(!valid())return
    Object.assign(style,data,{mapped:true});apply()
   }
   const align=(extras={},center)=>portraitCrop(im,(src,shape=null)=>finish({...extras,face:src,sculpt:shape},()=>dlg.open),retry,face?.eyes||body?.eyes,pet,center)
   async function detect(){
    if(pet)return petPalette(im,style.kind===4)
    const face=await scanFace(im).catch(()=>null)
    if(!active()||face?.multiple)return {face}
    const full=type==='body'||type==='auto'&&(!face||face.eyes[1][0]-face.eyes[0][0]<.11)
    const body=full||!face?await poseScan(im).catch(()=>null):null
    return {face,body}
   }
   const result=await Promise.race([detect().catch(()=>null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),15000)})])
   if(!active())return
   if(pet){photoPoints(im,true,result,align,retry);return}
   face=result?.face;body=result?.body
   if(face?.multiple){
    ask('照片里有多个人','请换一张单人照，或手动选中你想用的脸。')
    button('#buttons','重新选择',retry,true);button('#buttons','选一张脸',()=>align());return
   }
   const eyes=face?.eyes||body?.eyes
   if(type==='body'&&!body?.points){
    ask('未识别到完整站姿','可以只换脸，或手动标出穿搭。')
    button('#buttons','只换脸',async()=>{
     const data=eyes&&autoFace(im,eyes,face?.mesh)
     if(data)await finish(data,()=>dlg.open);else align()
    },true)
    button('#buttons','调整穿搭',()=>photoPoints(im,false,null,align,retry))
    button('#buttons','重选',retry);return
   }
   const outfit=body?.points&&type!=='face'?outfitTexture(im,body.points):{}
   const data=eyes&&autoFace(im,eyes,face?.mesh)
   if(!data){align(outfit);return}
   await finish({...outfit,...data})
  }catch{
   if(active()){ask('照片处理失败','请换一张清晰的单人或宠物照片。');button('#buttons','重新选择',retry,true);button('#buttons','返回',cancel)}
  }finally{clearTimeout(timer);URL.revokeObjectURL(url)}
 }
}

function inspectRig(candidate,texture,faceFirst=false){
 const preview=photoCanvas(470,650),ctx=preview.getContext('2d')
 preview.style='display:block;height:38dvh;max-width:100%;margin:auto;border-radius:14px;touch-action:none'
 preview.setAttribute('aria-label','左右拖动旋转人物，轻点切换近景')
 $('#panel').append(preview)
 let angle=0,near=faceFirst,start
 function draw(){
  const {kind,stature}=candidate
  const h=360*stature,w=Math.min(470,stage.width),height=Math.min(650,stage.height)
  const old=bodyList,had=faces.has(candidate.face)
  try{
   if(texture)faces.set(candidate.face,texture)
   bodyList=[{b:candidate,h,s:{a:angle,x:0,z:0,seat:0,squat:0,wave:0,walk:0,ground:0}}]
   gl.viewport(0,0,w,height)
   gl.clearColor(.16,.14,.13,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform4f(loc('camera'),0,near?h*(faceFirst?.891:.838)+7:184,near?h*(faceFirst?.325:.49):452,1)
   gl.uniform4f(loc('viewport'),w,height,height*.97,0)
   gl.uniform4f(loc('view'),0,0,0,1)
   gl.uniform4f(loc('root'),0,0,.84,1)
   gl.uniform1i(loc('hasGrid'),0)
   gl.uniform1i(loc('shadowCount'),0)
   gl.uniform1f(loc('roomView'),1)
   gl.uniform4f(loc('shutter'),0,0,0,0)
   drawActors()
   const fit=Math.min(470/w,650/height);ctx.clearRect(0,0,470,650);ctx.drawImage(stage,0,stage.height-height,w,height,(470-w*fit)/2,(650-height*fit)/2,w*fit,height*fit)
  }finally{
   bodyList=old
   if(texture&&!had)faces.delete(candidate.face)
   gl.viewport(0,0,stage.width,stage.height);gl.clearColor(.09,.056,.042,1)
  }
 }
 preview.onpointerdown=e=>{start=[e.clientX,angle];preview.setPointerCapture(e.pointerId)}
 preview.onpointermove=e=>{if(start){angle=start[1]+(e.clientX-start[0])*.018;draw()}}
 preview.onpointerup=e=>{if(start&&Math.abs(start[0]-e.clientX)<4){near=!near;draw()}start=null}
 preview.onpointercancel=()=>start=null
 draw()
 return draw
}

async function generateCharacter(im,kind,signal,options={}){
 const scale=Math.min(1,1440/Math.max(im.width,im.height))
 const input=photoCanvas(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)))
 input.getContext('2d').drawImage(im,0,0,input.width,input.height)
 const photo=await new Promise(resolve=>input.toBlob(resolve,'image/jpeg',.9))
 if(!photo)throw Error('photo')
 const res=await fetch('/api/avatar',{method:'POST',headers:{'content-type':'image/jpeg','x-confirm':'one-portrait','x-character':String(kind%2),...Object.fromEntries(Object.entries(options).map(([k,v])=>['x-'+k,String(v)]))},body:photo,signal})
 if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'service')
 if(!res.headers.get('content-type')?.startsWith('image/'))throw Error('config')
 portraitUsage=JSON.parse(res.headers.get('x-portrait-usage')||'null')
 const blob=await res.blob()
 return new Promise((ok,no)=>{
  const reader=new FileReader()
  reader.onload=()=>ok(reader.result);reader.onerror=()=>no(Error('photo'))
  reader.readAsDataURL(blob)
 })
}
let allowPaid=true
async function playAccess(){
 if(!location.origin?.startsWith('http'))return
 allowPaid=false
 try{allowPaid=(await (await fetch('/api/play',{cache:'no-store'})).json()).paid===true}catch{}
}
function avatarUpload(style,apply,b){
 if(style.kind>=4)return localPortraitUpload(style,apply,b)
 const input=$('#avatar'),camera=$('#avatarCamera')
 camera.setAttribute('capture','user')
 const back=()=>guestMenu(b,style)
 const pending=pendingActor()
 const ctx={kind:style.kind%2,apply,b,style,back}
 if(style.meshId&&typeof standaloneStudio==='undefined')button('#buttons','修复面部',()=>repairGuest(ctx),true)
 if(!allowPaid){
  textLine('可用自己的正面全身照免费建模，也可以导入 GLB。确认建模后，全身照将发送给 Hugging Face 社区演示。房间成员能看到加入的模型。')
  button('#buttons','上传全身照或模型',()=>importPanel(ctx),true)

 }
 if(lastPortrait)button('#buttons','继续上次的人物',()=>portraitPanel({...ctx,...lastPortrait}))
 if(typeof standaloneStudio==='undefined'&&pending?.id)button('#buttons','继续查看三维人物',()=>conversionPanel({job:pending.id,kind:pending.kind,apply,b,style,back}))
 if(allowPaid)button('#buttons',b?'AI 更新形象':'AI 生成我的形象',()=>input.click(),true)
 if(allowPaid)button('#buttons','拍照',()=>camera.click())
 if(storageReady&&!localMode){
  const box=$('#buttons'),badge=document.createElement('span')
  box.append(badge)
  vault('studio-model').then(record=>{
   if(!badge.isConnected||!record?.file)return
   button('#buttons','打开上次的三维人物',()=>{
    record.file.movie=record.movie
    modelReview({...ctx,kind:record.kind},record.file).catch(()=>toast('模型读取失败'))
   })
  }).catch(()=>{})
 }
 if(!allowPaid)return
 button('#buttons','已有全身图或模型',()=>importPanel(ctx))
 if(typeof standaloneStudio!=='undefined')button('#buttons','试用示例头像',async()=>{
  const demo=await load('/demo.png'),c=photoCanvas(Math.round(demo.width*.38),Math.round(demo.height*.25))
  c.getContext('2d').drawImage(demo,Math.round((c.width-demo.width)/2),0)
  selectPerson(c)
 })
 if(style.generated&&style.look)button('#buttons','AI 换装',async()=>{const im=await load(style.look);if(dlg.open)configure(im)})
 const tip=document.createElement('small')
 tip.textContent='支持自拍、全身照和合照。上传前可框选一人。'
 $('#buttons').append(tip)
 input.onchange=camera.onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return
  const url=URL.createObjectURL(f)
  let im
  try{im=await load(url)}catch{toast('请换一张清晰的照片');return}finally{URL.revokeObjectURL(url)}
  if(!dlg.open)return
  selectPerson(im)
 }
 function selectPerson(im){
  studioDialog('选择照片中的人','自拍请保留头发和下巴。合照可拖框选一人，双指缩放。只发送框内画面。')
  const crop=studioCrop(im)
  button('#buttons','下一步 · 选造型',()=>configure(crop(),im),true)
  button('#buttons','重选',()=>input.click());button('#buttons','返回',back)
 }
 function configure(im,original){
  studioDialog('设计全身形象')
  im.style='display:block;position:static;margin:auto;width:auto;height:21dvh;max-width:100%;object-fit:contain;border-radius:12px'
  $('#panel').append(im)
  const kind=style.kind%2
  const choices=styleOptions()
  const note=document.createElement('p');note.textContent='仅将选区与造型发送至 OpenAI。GPT Image 2 · 中等画质 · 1024 × 1536，单张估计约 US$0.06，按实际 token 计费。自拍的身形与服装由 AI 补全。下一步另行确认免费建模，额度有限，可能失败。';$('#panel').append(note)
  if(original)button('#buttons','重新框选',()=>selectPerson(original))
  button('#buttons','确认生成',async()=>{
   const ctrl=new AbortController()
   ask('正在生成形象','正在生成完整人物，请保持页面打开。')
   const note=document.createElement('small');$('#panel').append(note)
   const valid=()=>dlg.open&&note.isConnected&&!ctrl.signal.aborted
   button('#buttons','停止等待（可能已计费）',()=>{ctrl.abort();back()})
   try{
    const image=await generateCharacter(im,kind,ctrl.signal,choices())
    if(!valid())return
    lastPortrait={image,kind,usage:portraitUsage}
    if(typeof vault==='function'&&storageReady)await vault('studio-photo',lastPortrait).catch(()=>{})
    if(valid())portraitPanel({...ctx,...lastPortrait})
   }catch(err){
    if(!valid())return
    const reason={owner:'只有站点所有者可使用付费生图。可上传全身照免费建模。',credit:'API 额度不足，请检查项目余额。',busy:'生成服务繁忙，请稍后重试。',wait:'每分钟可提交一次，请稍后再试。',access:'项目暂时无法使用图像模型，请检查权限。',config:'请从已发布的游戏打开。',photo:'无法读取图片，请换一张单人照。',refused:'这张照片未能生成，请换一张单人照。',timeout:'生成超时，原角色已保留。',layout:'生成的姿势无法匹配房间动作，原角色已保留。'}
    ask('暂时无法生成',reason[err.message]||'网络或图像服务异常，原角色已保留。')
    button('#buttons','调整造型',()=>configure(im,original));button('#buttons','返回',back,true)
   }
  },true)
  button('#buttons','取消',back)
 }
}
