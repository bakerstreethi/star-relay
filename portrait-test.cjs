const assert=require('node:assert/strict'),fs=require('node:fs')
const trellis=Function(fs.readFileSync('portrait.js','utf8')+';return trellisImage')()
;(async()=>{
 const host='https://trellis-community-trellis.hf.space'
 const deps=[{api_name:'start_session',inputs:[],id:4},{api_name:'preprocess_image',inputs:[1],id:8},{api_name:'generate_and_extract_glb',inputs:Array(11).fill(0),id:11}]
 let fn=0,stage='ok',calls=[]
 async function fake(url,options){
  assert.equal(new URL(url).origin,host)
  assert.equal(options.credentials,'omit')
  if(url.endsWith('/config'))return Response.json({dependencies:deps})
  if(url.endsWith('/upload'))return Response.json(['/tmp/test.jpg'])
  if(url.endsWith('/queue/join')){
   fn=JSON.parse(options.body).fn_index;if(fn===11)assert.deepEqual(JSON.parse(options.body).data.slice(-2),[.9,2048]);calls.push(fn);return Response.json({event_id:'job'})
  }
  if(url.includes('/queue/data')){
   const data=fn===8?[{path:'/tmp/photo.png'}]:[null,null,{url:(stage==='bad'?'https://example.net':host)+'/gradio_api/file=/tmp/mesh.glb'}]
   const e={msg:'process_completed',success:stage!=='quota',output:{data,error:'ZeroGPU quota exceeded'}}
   return new Response('data: '+JSON.stringify(e)+'\n\n')
  }
  assert(url.endsWith('.glb'));return new Response(require('./sample-mesh.cjs')())
 }
 const test=()=>trellis(new Blob(['test']),new AbortController().signal,()=>{},fake)
 const glb=await test()
 assert.deepEqual(calls,[4,8,11])
 stage='quota';await assert.rejects(test(),/quota/)
 stage='bad';await assert.rejects(test(),/layout/)
 const worker=require('./test-owner.cjs')
 const origin='https://test.invalid',bucket=new Map()
 const env={OPENAI_API_KEY:'mock',BUCKET:{put:async(k,v)=>{bucket.set(k,v);return {}},get:async k=>({body:bucket.get(k)})}}
 const req=(path,opts={})=>worker.fetch(new Request(origin+path,opts),env)
 const put=await req('/api/actor-file',{method:'POST',headers:{origin,'content-type':'model/gltf-binary'},body:glb})
 const {id}=await put.json()
 assert.equal(id.length,36)
 assert.deepEqual(await (await req('/api/mesh?id='+id)).arrayBuffer(),glb)
 global.fetch=async()=>Response.json({data:[{b64_json:'/9j/'}],usage:{input_tokens_details:{text_tokens:416,image_tokens:600},input_tokens:1016,output_tokens:1372,total_tokens:2388}})
 const opts={method:'POST',headers:{origin,'content-type':'image/jpeg','x-character':'1'},body:new Uint8Array([255,216,255,...Array(400).fill(1)])}
 assert.equal((await req('/api/avatar',opts)).status,403)
 opts.headers['x-confirm']='one-portrait'
 const receipt=JSON.parse((await req('/api/avatar',opts)).headers.get('x-portrait-usage'))
 assert.equal(receipt.total,2388);assert.equal(receipt.usd,0.04804)
 console.log('Receipt, consent, transfer, quota, URL isolation, GLB storage and reload passed')
})()
