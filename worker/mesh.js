// No provider request is permitted without an explicitly confirmed conversion.
async function meshRoute(req,env,url){
 const secret=env.MESHY_API_KEY||req.headers.get('x-mesh-key')
 const ready=!!(env.BUCKET&&secret)
 const id=url.searchParams.get('id')
 if(req.method==='GET'&&!id)return json({ready})
 const root='https://api.meshy.ai/openapi/v2/'
 const auth={Authorization:'Bearer '+secret}
 const bucket=env.BUCKET
 try{
  if(req.method==='POST'){
   if(!ready)return json({error:'offline'},503)
   if(req.headers.get('origin')!==url.origin||req.headers.get('x-confirm')!=='meshy-3d'||req.headers.get('content-type')!=='image/jpeg')return json({},403)
   const photo=new Uint8Array(await req.arrayBuffer())
   if(photo.length>4000000||photo.length<256||photo[0]!==255||photo[1]!==216)return json({},400)
   const lock=await bucket.put('model-rate/'+Math.floor(Date.now()/60000),'1',{onlyIf:new Headers({'If-None-Match':'*'})})
   if(!lock)return json({error:'wait'},429)
   let raw=''
   for(let i=0;i<photo.length;i+=8192)raw+=String.fromCharCode(...photo.subarray(i,i+8192))
   const res=await fetch(root+'image-to-3d',{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({
    image_url:'data:image/jpeg;base64,'+btoa(raw),ai_model:'meshy-7.5',texture_model:'meshy-7',should_texture:true,texture_resolution:'2k',pose_mode:'a-pose',target_formats:['glb'],target_polycount:24000,should_remesh:true
   })})
   if(!res.ok)return json({error:'provider'},502)
   const job=await res.json()
   if(!safeId(job.id))return json({error:'provider'},502)
   const key=crypto.randomUUID()
   await bucket.put('actor-job/'+key,job.id)
   return json({id:key})
  }
  if(req.method!=='GET'||!safeId(id)||id.length!==36||!bucket)return json({},400)
  const path='actor-file/'+id
  const stored=await bucket.get(path)
  const headers={'content-type':'model/gltf-binary','cache-control':'private,max-age=86400'}
  if(stored)return new Response(stored.body,{headers})
  const record=await bucket.get('actor-job/'+id)
  if(!record||!ready)return json({},404)
  const task=await fetch(root+'tasks/'+encodeURIComponent(await record.text()),{headers:auth})
  if(!task.ok)return json({error:'status'},502)
  const job=await task.json()
  if(['FAILED','CANCELED','CANCELLED','EXPIRED'].includes(job.status))return json({error:'failed'},422)
  if(job.status!=='SUCCEEDED')return json({status:'processing'},202)
  const dest=new URL(job.output?.model_urls?.glb||job.output?.low_poly?.model_urls?.glb)
  if(dest.protocol!=='https:'||!dest.hostname.endsWith('.meshy.ai'))return json({},502)
  const file=await fetch(dest.href,{redirect:'error'})
  if(!file.ok||+file.headers.get('content-length')>25000000)return json({},502)
  const bytes=await file.arrayBuffer()
  if(bytes.byteLength>25000000||new DataView(bytes).getUint32(0,true)!==0x46546c67)return json({},502)
  await bucket.put(path,bytes)
  return new Response(bytes,{headers})
 }catch{return json({error:'service'},502)}
}
