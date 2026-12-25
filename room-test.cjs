const assert=require('assert')
;(async()=>{
const worker=(await import('./dist/server/index.js')).default
const getMedia=path=>worker.fetch(new Request('https://local.test'+path),{})
const index=await (await getMedia('/')).text()
console.log('Hosted page bytes',Buffer.byteLength(index))
assert(index.length<1000000)
const rigs=JSON.parse(index.match(/rigUrls=(\[.*?\]);/)[1])
assert.equal(rigs.length,2)
for(const path of rigs){
 const r=await getMedia(path)
 assert.equal(r.headers.get('content-type'),'application/octet-stream')
 const bytes=Buffer.from(await r.arrayBuffer())
 assert(bytes.length>300000&&bytes.readUInt32LE(0)>13000)
}
const paths=JSON.parse(index.match(/const art=(\[.*?\]), \$/)[1])
for(const path of paths.filter(Boolean)){
 const response=await getMedia(path)
 assert.equal(response.status,200)
 const data=Buffer.from(await response.arrayBuffer())
 assert(data.length>100)
 if(path.endsWith('.webp'))assert.equal(data.toString('ascii',8,12),'WEBP')
}
assert.equal((await getMedia('/media/missing')).status,404)
let record,v=0
let BUCKET={get:async(k,{onlyIf:o})=>record?{body:String(v)!==o.etagDoesNotMatch,etag:String(v),json:async()=>JSON.parse(record)}:null,put:async(k,b,{onlyIf:o})=>{if(record&&o.etagMatches!==String(v))return null;record=b;return {etag:String(++v)}}}
const request=(body,ver='')=>worker.fetch(new Request('https://local.test/room',{method:body?'POST':'GET',headers:{'x-room':'1'.repeat(36),'x-version':ver,origin:'https://local.test','content-type':'application/json'},body:body&&JSON.stringify(body)}),{BUCKET})
let d={balls:[],wires:[],guests:[],style:0,city:2}
assert.equal((await request({d})).status,200)
let old=await (await request()).json()
d.balls.push({id:'12345678',pin:[11,.6],i:0,angle:0})
let a=await Promise.all([request({...old,d}),request({...old,d})])
assert.deepEqual(a.map(x=>x.status).sort(),[200,409])
let state=await (await request()).json()
assert.equal(state.d.balls.length,1)
assert((await (await request(null,state.v)).json()).same)
state.d.guests.push({id:'123456789',kind:4,x:.5,y:.6,sit:true})
assert.equal((await request(state)).status,200)
assert.equal((await (await request()).json()).d.guests.length,1)
const portrait=await (await request()).json()
portrait.d.guests.push({id:'personal1',kind:1,x:20,y:10,sit:false,build:1.12,face:'data:image/jpeg;base64,AAAA',outfit:'data:image/jpeg;base64,BBBB',mapped:true})
assert.equal((await request(portrait)).status,200)
assert.deepEqual((await (await request()).json()).d.guests[1],portrait.d.guests[1])
portrait.d.guests[1].build=2
assert.equal((await request(portrait)).status,422)
console.log('Room creation, stale revision, changes and concurrent saves OK')
})()
