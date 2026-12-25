const json=(d,s=200)=>Response.json(d,{status:s,headers:{'cache-control':'no-store'}})
const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{8,60}$/.test(x)
const jpg=v=>!v||typeof v==='string'&&v.length<240000&&/^data:image\/(jpeg|webp|png);base64,[a-zA-Z0-9+/=]+$/.test(v)
function valid(d){
 if(!d||!int(d.style,5)||!int(d.city,8))return false
 const pin=p=>Array.isArray(p)&&int(p[0],[86,91,65,91,86][d.style]*19)&&Number.isFinite(p[1])&&p[1]>=0&&p[1]<=1
 let seen=new Set()
 function list(k,n,check){return Array.isArray(d[k])&&d[k].length<=n&&d[k].every(b=>b&&safeId(b.id)&&!seen.has(b.id)&&seen.add(b.id)&&check(b))}
 if(d.gifts!==undefined&&!list('gifts',12,b=>Number.isFinite(b.x)&&Number.isFinite(b.z)&&int(b.color,4)&&typeof b.title==='string'&&b.title.length<=70&&typeof b.note==='string'&&b.note.length<=96))return false
 for(let k of ['treeX','treeZ'])if(d[k]!=null&&(!Number.isFinite(d[k])||Math.abs(d[k])>1100))return false
 if(d.crown!=null&&!int(d.crown,3))return false
 if(d.lit!=null&&typeof d.lit!=='boolean')return false
 for(let [key,a,b] of [['couchX',-510,1040],['couchZ',-770,1040],['tableX',-890,890],['tableZ',-850,1065],['fabric',0,3],['finish',0,2]])if(d[key]!=null&&(!Number.isFinite(d[key])||d[key]<a||d[key]>b))return false
 return list('balls',48,b=>pin(b.pin)&&(b.size==null||[.37,.41,.43,.48,.55,.57,.59,.64,.77].includes(b.size))&&int(b.i,19)&&Number.isFinite(b.angle)&&jpg(b.src)&&(![8,18].includes(b.i)||!!b.src))&&list('wires',24,w=>[w.power,w.size].every(n=>n==null||Number.isFinite(n)&&n>=.1&&n<=2.5)&&int(w.tone,4)&&(w.kind==null||int(w.kind,3))&&(w.gap==null||[17,26,42].includes(w.gap))&&(w.sag==null||[.025,.13,.34].includes(w.sag))&&Array.isArray(w.pins)&&w.pins.length&&w.pins.length<=80&&w.pins.every(pin))&&list('guests',12,g=>(g.meshId==null||safeId(g.meshId)&&g.meshId.length===36)&&jpg(g.look)&&(g.stature==null||Number.isFinite(g.stature)&&g.stature>=.88&&g.stature<=1.12)&&(g.profile==null||Array.isArray(g.profile)&&g.profile.length===120&&g.profile.every(x=>int(x,1536)))&&(g.generated==null||typeof g.generated==="boolean")&&jpg(g.outfit)&&(g.build==null||Number.isFinite(g.build)&&g.build>=.8&&g.build<=1.2)&&(g.fur==null||Array.isArray(g.fur)&&g.fur.length===6&&g.fur.every(v=>Number.isFinite(v)&&v>=0&&v<=1))&&(g.sculpt==null||Array.isArray(g.sculpt)&&g.sculpt.length===121&&g.sculpt.every(v=>Number.isFinite(v)&&Math.abs(v)<=10))&&int(g.kind,6)&&(g.coat==null||int(g.coat,5))&&(g.mapped==null||typeof g.mapped==="boolean")&&(g.X==null||Number.isFinite(g.X))&&(g.Z==null||Number.isFinite(g.Z))&&typeof g.sit==='boolean'&&Number.isFinite(g.x)&&Number.isFinite(g.y)&&jpg(g.face))&&new Set(d.balls.filter(b=>b.src).map(b=>b.src)).size<=16
}
async function tag(value){
 const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 return Array.from(new Uint8Array(data),v=>v.toString(16).padStart(2,'0')).join('')
}
async function canGenerate(req){
 const email=req.headers.get('oai-authenticated-user-email')
 return !!email&&await tag(email.trim().toLowerCase())==='0000000000000000000000000000000000000000000000000000000000000000'
}
function protectedPlayers(old,next,player){
 const people=next.guests
 if(people.filter(g=>g.player===player&&player).length>1)return false
 for(const g of people){
  if(g.signal!=null&&!Number.isSafeInteger(g.signal))return false
  if(g.player&&g.player!==player&&!old.guests.some(o=>o.id===g.id&&o.player===g.player))return false
 }
 for(const g of old.guests)if(g.player&&g.player!==player){
  const other=people.find(o=>o.id===g.id)
  if(!other||[...Object.keys(g),...Object.keys(other)].some(k=>JSON.stringify(g[k])!==JSON.stringify(other[k])))return false
 }
 return true
}
export default {async fetch(req,env){
 let url=new URL(req.url)
 if(url.pathname==='/api/play')return json({paid:await canGenerate(req)})
 if((url.pathname==='/api/avatar'||url.pathname==='/api/mesh'&&req.method==='POST')&&!await canGenerate(req))return json({error:'owner'},403)
 if(url.pathname==='/studio')return new Response(studioPage,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}})
 if(url.pathname==='/demo.png')return new Response(decodeMedia(demoImage),{headers:{'content-type':'image/png'}})
 if(url.pathname==='/api/actor-file'){
  if(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='model/gltf-binary'||!env.BUCKET)return json({},403)
  if(Number(req.headers.get('content-length'))>25000000)return json({},413)
  const file=await req.arrayBuffer()
  if(file.byteLength<40||file.byteLength>25000000)return json({},400)
  const view=new DataView(file)
  if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==file.byteLength)return json({},400)
  const id=crypto.randomUUID()
  await env.BUCKET.put('actor-file/'+id,file)
  return json({id})
 }
 if(url.pathname==='/api/mesh')return meshRoute(req,env,url)
 if(url.pathname==='/api/avatar')return generate(req,env,url)
 if(url.pathname.startsWith('/media/')){
  const data=media[url.pathname]
  if(!data)return new Response(null,{status:404})
  const audio=url.pathname.endsWith('.mp3')
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):decodeMedia(data)
  return new Response(bytes,{headers:{'content-type':url.pathname.endsWith('.rig')?'application/octet-stream':audio?'audio/mpeg':'image/webp','cache-control':'private,max-age=31536000,immutable'}})
 }
 if(url.pathname!=='/room')return new Response(url.pathname==='/photo.html'?legacy:page,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-cache','referrer-policy':'no-referrer'}})
 if(!env.BUCKET)return json({error:'storage'},503)
 let id=req.headers.get('x-room')
 if(!safeId(id)||id.length<30)return json({},400)
 const device=req.headers.get('x-device')
 const uid=device&&/^[0-9a-f-]{36}$/.test(device)?'browser:'+device:req.headers.get('oai-authenticated-user-id')
 const player=uid?(await tag(id+'|'+uid)).slice(0,32):''
 let key='trees/'+id+'.json'
 if(req.method==='HEAD')return new Response(null,{status:(await env.BUCKET.head(key))?200:404,headers:{'cache-control':'no-store'}})
 if(req.method==='GET'){
  let o=await env.BUCKET.get(key,{onlyIf:{etagDoesNotMatch:req.headers.get('x-version')||'none'}})
  if(!o)return json({},404)
  if(!o.body)return json({same:true,player})
  return json({player,v:o.etag,d:await o.json()})
 }
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return json({},403)
 if(+req.headers.get('content-length')>4000000)return json({},413)
 try{
  let {v,d}=await req.json()
  if(!valid(d))return json({},422)
  let prior={guests:[]}
  if(v){
   const prev=await env.BUCKET.get(key,{onlyIf:{etagMatches:v}})
   if(!prev?.body||prev.etag!==v)return json({},409)
   prior=await prev.json()
  }
  if(!protectedPlayers(prior,d,player))return json({error:'taken'},423)
  let body=JSON.stringify(d)
  if(body.length>4000000)return json({},413)
  let o=await env.BUCKET.put(key,body,{onlyIf:v?{etagMatches:v}:new Headers({'If-None-Match':'*'})})
  return o?json({player,v:o.etag}):json({},409)
 }catch{return json({},400)}
}}

function decodeMedia(encoded){
 const s=atob(encoded),bytes=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 return bytes
}
