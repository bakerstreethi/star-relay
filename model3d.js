// Read the embedded GLB, retaining its own face, hair, outfit, normals and UVs.
// No external resource references are resolved.
const characterMeshes=new Map()
async function readActorGLB(data,bake){
 const dv=new DataView(data),u32=i=>dv.getUint32(i,true)
 if(u32(0)!==0x46546c67||u32(4)!==2||u32(8)!==data.byteLength||u32(16)!==0x4e4f534a)throw Error('format')
 const jsonLen=u32(12),base=28+jsonLen
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jsonLen)))
 if(u32(base-4)!==0x004e4942)throw Error('format')
 function read(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
  const type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  const width={SCALAR:1,VEC2:2,VEC3:3}[a.type],step=type.BYTES_PER_ELEMENT
  if(v.buffer!==0||!width||a.count>500000||v.extensions?.EXT_meshopt_compression)throw Error('format')
  const start=base+(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||step*width
  const raw=new type(data,start,((a.count-1)*stride/step)+width)
  return Array.from({length:a.count},(_,k)=>Array.from(raw.subarray(k*stride/step,k*stride/step+width),x=>a.normalized?x/(2**(8*step)-1):x))
 }
 const chunks=[],seen=new Set()
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x),total=0
 function walk(id,parent){
  if(seen.has(id))throw Error('format')
  seen.add(id)
  const node=doc.nodes[id],mat=node.matrix
  const [x,y,z,w]=node.rotation||[0,0,0,1],s=node.scale||[1,1,1],t=node.translation||[0,0,0]
  function transform(v,n=false){
   if(mat)return parent([0,1,2].map(i=>v[0]*mat[i]+v[1]*mat[i+4]+v[2]*mat[i+8]+(n?0:mat[i+12])),n)
   const [a,b,c]=v.map((q,i)=>n?q/s[i]:q*s[i])
   const u=2*(y*c-z*b),h=2*(z*a-x*c),j=2*(x*b-y*a)
   return parent([a+w*u+y*j-z*h,b+w*h+z*u-x*j,c+w*j+x*h-y*u].map((q,i)=>q+(n?0:t[i])),n)
  }
  if(node.mesh!=null)for(const part of doc.meshes[node.mesh].primitives){
   if((part.mode??4)!==4)continue
   const A=part.attributes,pos=read(A.POSITION).map(q=>transform(q)),uv=read(A.TEXCOORD_0),normal=A.NORMAL==null?pos.map(()=>[0,0,0]):read(A.NORMAL).map(q=>transform(q,true))
   const indices=part.indices==null?pos.map((_,i)=>i):read(part.indices).flat()
   if(indices.length%3||indices.some(i=>!Number.isInteger(i)||i<0||i>=pos.length)||normal.length!==pos.length||uv.length!==pos.length)throw Error('format')
   if((total+=indices.length)>450000||chunks.length>25)throw Error('format')
   if(A.NORMAL==null)for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=indices.slice(i,i+3),u=pos[b].map((v,k)=>v-pos[a][k]),w=pos[c].map((v,k)=>v-pos[a][k])
    for(const j of [a,b,c])for(let k=0;k<3;k++)normal[j][k]+=u[(k+1)%3]*w[(k+2)%3]-u[(k+2)%3]*w[(k+1)%3]
   }
   for(const p of pos)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}
   const tex=doc.materials[part.material].pbrMetallicRoughness.baseColorTexture.index
   chunks.push({pos,uv,normal,indices,source:doc.textures[tex].extensions?.EXT_texture_webp?.source??doc.textures[tex].source})
  }
  for(const child of node.children||[])walk(child,transform)
 }
 for(const id of doc.scenes[doc.scene||0].nodes)walk(id,v=>v)
 const height=hi[1]-lo[1]
 if(!chunks.length||!Number.isFinite(height)||height<=0)throw Error('format')
 const maps=new Map()
 for(const chunk of chunks){
  if(maps.has(chunk.source))continue
  const im=doc.images[chunk.source],v=doc.bufferViews[im.bufferView]
  if(!['image/jpeg','image/png','image/webp'].includes(im.mimeType))throw Error('format')
  const url=URL.createObjectURL(new Blob([new Uint8Array(data,base+(v.byteOffset||0),v.byteLength)],{type:im.mimeType}))
  try{maps.set(chunk.source,await load(url))}finally{URL.revokeObjectURL(url)}
 }
 const parts=[]
 const narrow=(hi[0]-lo[0])/height<.401
 for(const {pos,normal,uv,indices,source} of chunks){
  const packed=new Float32Array(pos.length*11)
  for(let i=0;i<pos.length;i++){
   let [x,y,z]=pos[i].map((v,k)=>(v-(k===1?lo[k]:(hi[k]+lo[k])/2))/height)
   let side=x>0?1:0,ax=Math.abs(x)
   // A-pose influences follow the generated mesh in normalized bind space.
   const sat=x=>Math.max(0,Math.min(1,x))
   let joint=0,weight=0
   if(y>.828){joint=1;weight=sat((y-.828)/.046)}
   else if(narrow&&y>.386&&y<.81&&ax>.073){
    // Sleeves descend close to the hip. Track the wrist as it comes forward.
    const hand=sat((.54-y)/.073)
    const split=.102-.016*hand*sat((z-.012)/.026)
    if(ax>split&&(y>.505||z>-.008-(ax-.1)*.4)){
     joint=2+side;weight=y<.61?1:sat((ax-split)/.006)*sat((.814-y)/.094)
    }else if(y<.52){joint=4+side;weight=sat((.52-y)/.081)}
   }else if(!narrow&&ax>.106+Math.max(0,.74-y)*.094&&y>.325){
    joint=2+side;weight=sat((ax-.106-Math.max(0,.74-y)*.094)/.03)*sat((.822-y)/.077)
   }else if(y<.52){joint=4+side;weight=sat((.52-y)/.081)}
   const len=Math.hypot(...normal[i])||1
   packed.set([x,y,z,narrow?-3:-2,-1-4*joint-weight,...normal[i].map(c=>c/len),36,...uv[i]],i*11)
  }
  // Prevent tiny hand-to-thigh bridges in reconstructed meshes stretching across a seated lap.
  if(narrow){
   // Flood labels along the mesh (merge the UV seam duplicates), not through the air.
   const vertices=new Map(),index=[]
   for(let j=0;j<pos.length;j++){
    const k=j*11,x=packed[k],y=packed[k+1],z=packed[k+2]
    const key=[x,y,z].map(v=>Math.round(v*1e5)).join('/')
    if(!vertices.has(key))vertices.set(key,{x,y,z,arm:-packed[k+4]>=9&&-packed[k+4]<=14,links:new Set()})
    index.push(vertices.get(key))
   }
   for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
    const a=index[indices[i+j]],b=index[indices[i+(j+1)%3]]
    if(a.y<.636&&b.y<.636){a.links.add(b);b.links.add(a)}
   }
   const queue=[]
   for(const v of vertices.values()){
    if(v.y>=.636)continue
    if(v.y<.365||Math.abs(v.x)<.066||Math.abs(v.x)>.128){
     v.arm=v.y>=.365&&Math.abs(v.x)>.128;v.seed=true;queue.push(v)
    }
   }
   for(let i=0;i<queue.length;i++){
    const v=queue[i]
    for(const u of v.links)if(!u.seed){u.seed=true;u.arm=v.arm;queue.push(u)}
   }
   for(let i=0;i<index.length;i++){
    const v=index[i],side=v.x>0?1:0
    if(v.y>=.636)continue
    packed[i*11+4]=v.arm?-10-4*side:v.y<.52?-17-4*side-Math.min(1,(.52-v.y)/.081):-1
   }
   let count=0
   for(let k=0;k<indices.length;k+=3){
    let arms=0,top=0
    for(let j=k;j<k+3;j++){
     const q=indices[j]*11,code=-packed[q+4]
     if(code>=9&&code<=14)arms++
     top=Math.max(top,packed[q+1])
    }
    if(arms&&arms<3&&top<.614)continue
    for(let j=0;j<3;j++)indices[count++]=indices[k+j]
   }
   indices.length=count
  }
  if(bake)return bake(doc,base,source,maps.get(source),packed,indices)
  const vao=gl.createVertexArray();gl.bindVertexArray(vao)
  const buf=gl.createBuffer(),ibo=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW)
  for(let k=0;k<4;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,k===1?2:3,gl.FLOAT,false,44,[0,12,20,32][k])}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW)
  const map=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0+14);gl.bindTexture(gl.TEXTURE_2D,map)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maps.get(source));gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  if(typeof sharpFilter!=='undefined'&&sharpFilter)gl.texParameterf(gl.TEXTURE_2D,sharpFilter.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(sharpFilter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  parts.push({vao,buf,ibo,map,n:indices.length})
 }
 return parts
}
async function meshFile(id,signal,key=''){
 if(!/^[a-z0-9-]{36}$/i.test(id))throw Error('format')
 const res=await fetch('/api/mesh?id='+encodeURIComponent(id),{signal,headers:key?{'x-mesh-key':key}:{}})
 if(res.status===202)return null
 if(!res.ok)throw Error(res.status===422?'failed':'status')
 return res.arrayBuffer()
}
async function restoreMesh(id){
 if(characterMeshes.has(id))return
 try{const file=await meshFile(id);if(file)characterMeshes.set(id,await readActorGLB(file))}
 catch{toast('三维角色暂未载入，请重新打开房间')}
}
let lastPortrait=null
const pendingActorKey='starrelay-mesh-pending'
function pendingActor(){
 try{return JSON.parse(localStorage.getItem(pendingActorKey)||'null')}catch{return null}
}
function rememberActor(value){
 try{if(value)localStorage.setItem(pendingActorKey,JSON.stringify(value));else localStorage.removeItem(pendingActorKey)}catch{}
}
async function requestMeshKey(){
 const result=await fetch('/api/mesh')
 if(!result.ok)throw Error('status')
 return (await result.json()).ready
}
function conversionPanel({image,job,kind,apply,back,b,style}){
 studioDialog(job?'继续载入角色':'AI 全身形象',job?'只查询已有任务，不重新扣费。':'长按可保存全身图。确认建模后，仅将这张生成图发给 Meshy。模型会保存在游戏服务端，加入共享房间后房间成员可见。')
 const panel=$('#panel')
 if(image){
  const pic=document.createElement('img')
  pic.src=image;pic.style='display:block;margin:auto;max-height:35dvh;max-width:100%;border-radius:12px;-webkit-touch-callout:default;user-select:auto'
  panel.append(pic)
  button('#buttons','保存全身图',()=>{const a=document.createElement('a');a.href=image;a.download='character.jpg';a.click()})
 }
 const input=document.createElement('input')
 input.type='password';input.autocomplete='off';input.placeholder='Meshy API Key';input.setAttribute('aria-label','Meshy API Key')
 input.style='font-size:16px;width:100%;padding:10px;border-radius:10px;box-sizing:border-box'
 const info=document.createElement('p')
 info.textContent='检查三维服务…';panel.append(info)
 const label=document.createElement('p')
 if(!job){label.textContent='Meshy 7.5 · 2K 贴图 · 预计 30 积分，实际以 Meshy 账单为准。';panel.append(label)}
 let busy=false,configured=false
 const submit=async()=>{
  if(busy||(!configured&&!input.value.trim())){if(!busy)input.focus();return}
  busy=true
  const key=configured?'':input.value.trim()
  input.value='';input.hidden=true
  const active=()=>dlg.open&&info.isConnected
  try{
   if(!job){
    info.textContent='正在提交一次建模任务…'
    const file=await (await fetch(image)).blob()
    const res=await fetch('/api/mesh',{method:'POST',headers:{'content-type':'image/jpeg','x-confirm':'meshy-3d','x-mesh-key':key},body:file})
    if(!res.ok)throw Error(res.status===429?'wait':'provider')
    job=(await res.json()).id
    rememberActor({id:job,kind});lastPortrait=null
   }
   info.textContent='三维建模中，可返回房间，稍后在人物菜单继续查看。'
   let file
   for(let i=0;i<150&&active();i++){
    file=await meshFile(job,undefined,key)
    if(file)break
    await new Promise(ok=>setTimeout(ok,5000))
   }
   if(!active())return
   if(!file)throw Error('status')
   let parts=characterMeshes.get(job)
   if(!parts){
    try{parts=await readActorGLB(file)}catch{
     info.textContent='模型已生成，但当前设备无法加载。可以先保存 GLB 文件，不需要重复付费。'
     button('#buttons','保存 GLB',()=>save(new Blob([file],{type:'model/gltf-binary'}),'character.glb'))
     return
    }
   }
   if(!active())return
   characterMeshes.set(job,parts)
   studioDialog('三维人物','左右拖动转身，轻点切换全身和近景。')
   const candidate={kind,meshId:job,generated:true,stature:1,build:1,face:null,look:null,profile:null,rig:null,hair:null,trim:null,outfit:null,coat:0,sculpt:null,mapped:false}
   const draw=inspectRig(candidate)
   const height=studioScale('身高','标准',100,88,112),refresh=height.oninput
   height.oninput=()=>{refresh();candidate.stature=Number(height.value)/100;draw()}
   button('#buttons',b?'使用新形象':'加入房间',()=>{
    Object.assign(style,candidate);apply()
    if(pendingActor()?.id===job)rememberActor(null)
   },true)
   button('#buttons','保存 GLB',()=>save(new Blob([file],{type:'model/gltf-binary'}),'character.glb'))
   button('#buttons','返回',back)
  }catch(err){
   if(!active())return
   if(err.message==='failed')rememberActor(null)
   info.textContent=err.message==='failed'?'建模失败。原有角色已保留。':job?'暂未载入，请从人物菜单继续查看，不要重复生成。':err.message==='wait'?'本分钟已提交过建模，请稍后再试。':'提交未确认，请先在 Meshy 检查任务和余额，避免重复扣费。'
  }
 }
 requestMeshKey().then(ready=>{
  if(!info.isConnected)return
  configured=ready
  info.textContent=ready?'已连接三维服务。':'密钥经游戏后端用于本次提交及查询，不写入存档。'
  if(!ready){
   const link=document.createElement('a')
   link.href='https://www.meshy.ai/developers/keys';link.target='_blank';link.rel='noreferrer';link.textContent='打开 Meshy 密钥页'
   link.style='display:inline-block;padding:8px 0;color:#235b48'
   panel.append(input,link)
  }
  button('#buttons',job?'查询已有模型':'确认建模 · 约 30 积分',submit,true)
 }).catch(()=>{info.textContent='无法连接三维服务，请先保存全身图。'})
 button('#buttons','返回',back)
}
