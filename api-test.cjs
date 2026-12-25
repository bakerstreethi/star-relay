const assert=require('node:assert/strict')
;(async()=>{
 const worker=require('./test-owner.cjs')
 const origin='https://local.test'
 const send=(env,from=origin)=>worker.fetch(new Request(origin+'/api/avatar',{method:'POST',headers:{origin:from,'content-type':'image/jpeg','x-confirm':'one-portrait','x-character':'0','x-outfit':'7','x-hair':'3','x-trim':'5','x-mood':'2'},body:new Uint8Array([255,216,255,...Array(360).fill(0)])}),env)
 assert.equal((await send({},'https://wrong.test')).status,403)
 assert.equal((await send({})).status,503)
 const env={OPENAI_API_KEY:'mock',BUCKET:{put:async()=>({})}}
 global.fetch=async(url,{headers,body})=>{
  assert.equal(url,'https://api.openai.com/v1/images/edits')
  assert.equal(headers.Authorization,'Bearer mock')
  assert.match(body.get('prompt'),/Scandinavian/);assert.match(body.get('prompt'),/snowflake/);assert.match(body.get('prompt'),/softly waved hair/);assert.match(body.get('prompt'),/red velvet Santa hat/)
  const inputs=body.getAll('image[]')
  assert.equal(inputs.length,1)
  assert.equal(inputs[0].size,363)
  assert.equal(inputs[0].name,'reference.jpg')
  assert.equal(body.get('size'),'1024x1536')
  assert.equal(body.get('model'),'gpt-image-2')
  return Response.json({data:[{b64_json:'/9j/'}]})
 }
 const res=await send(env)
 assert.equal(res.status,200)
 assert.equal(res.headers.get('content-type'),'image/jpeg')
 global.fetch=async()=>Response.json({error:{code:'insufficient_quota'}},{status:429})
 assert.equal((await (await send(env)).json()).error,'credit')
 env.BUCKET.put=async()=>null
 assert.equal((await send(env)).status,429)
 const objects=new Map()
 const meshEnv={BUCKET:{
   put:async(k,v)=>{objects.set(k,v);return {}},
   get:async k=>objects.has(k)?{text:async()=>objects.get(k),body:objects.get(k)}:null
 }}
 const meshURL=origin+'/api/mesh'
 let charges=0
 global.fetch=async(url,options)=>{
  if(String(url).startsWith('https://assets.meshy.ai/'))return new Response(require('./sample-mesh.cjs')())
  if(url.endsWith('/image-to-3d')){
   charges++
   assert.equal(options.headers.Authorization,'Bearer mock')
   assert.equal(JSON.parse(options.body).texture_resolution,'2k')
   return Response.json({id:'test-model-001'})
  }
  return Response.json({status:'SUCCEEDED',output:{model_urls:{glb:'https://assets.meshy.ai/test.glb'}}})
 }
 const convert=confirm=>worker.fetch(new Request(meshURL,{method:'POST',headers:{origin,'content-type':'image/jpeg','x-mesh-key':'mock','x-confirm':confirm},body:new Uint8Array([255,216,...Array(340).fill(0)])}),meshEnv)
 assert.equal((await convert('')).status,403);assert.equal(charges,0)
 const job=await (await convert('meshy-3d')).json()
 const completed=await worker.fetch(new Request(meshURL+'?id='+job.id,{headers:{'x-mesh-key':'mock'}}),meshEnv)
 assert.equal(completed.headers.get('content-type'),'model/gltf-binary')
 const reload=await worker.fetch(new Request(meshURL+'?id='+job.id),meshEnv)
 assert.equal(reload.status,200);assert.equal(charges,1)
 assert.deepEqual(Buffer.from(await reload.arrayBuffer()),Buffer.from(await completed.arrayBuffer()))
 console.log('Avatar worker checks passed using mock provider')
})()
