const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm')
;(async()=>{
 const app=(await import('./dist/server/index.js')).default
 const stores={},rooms=new Map(),origin='https://test.invalid',id=crypto.randomUUID()
 let n=0
 const env={BUCKET:{
  async head(k){return rooms.has(k)},
  async get(k,{onlyIf:o}){const r=rooms.get(k);if(!r)return null
   return {body:o.etagDoesNotMatch!==r.v&&(!o.etagMatches||o.etagMatches===r.v),etag:r.v,json:async()=>JSON.parse(r.data)}},
  async put(k,data,{onlyIf:o}){const prev=rooms.get(k)
   if(prev&&prev.v!==o.etagMatches)return null
   const v=String(++n);rooms.set(k,{v,data});return {etag:v}}
 }}
 const client=user=>(path,options={})=>app.fetch(new Request(origin+path,{...options,headers:{origin,...options.headers}}),env)
 const user=client('friend')
 for(const path of ['/api/mesh','/api/avatar'])assert.equal((await user(path,{method:'POST'})).status,403)
 assert.equal((await (await user('/api/play')).json()).paid,false)
 const game=fs.readFileSync('together.js','utf8').split('function playlist')[0]
 const draft=fs.readFileSync('draft.js','utf8')
 const source=game+'\n'+draft.slice(draft.indexOf('async function resumeDraft'),draft.indexOf('function goRoom'))
 function device(name){
  const c=vm.createContext({crypto,localStorage:{getItem:()=>stores[name],setItem:(k,v)=>stores[name]=v},fetch:client(name),location:{search:'?join='+id,pathname:'/',hash:''},history:{replaceState(a,b,h){c.newURL=h}},validRoom:v=>v===id,URLSearchParams,
    openDrafts:async()=>{},vault:async()=>null,restoreLocal:async()=>{},remember(){},toast(){},setInterval(){},overview(){},saveDraft(){},document:{},dlg:{close(){this.open=false}},drag:null,fingers:new Map(),failedRoom:false,uploadBusy:false,
    guestMotion:new Map(),$(){return {setAttribute(){}}},restoreFurniture(){},refresh(){},selectedGuest:null,city:2,style:0,balls:[],wires:[],gifts:[],treeX:0,treeZ:0,lit:false,crown:0,tableX:0,tableZ:0,couchX:0,couchZ:0,fabric:0,finish:0,eye:{x:0}})
  vm.runInContext(source,c)
  return s=>vm.runInContext(s,c)
 }
 const a=device('a'),b=device('b')
 await a('roomId='+JSON.stringify(id)+';guests=[0,1].map(i=>({id:idOf(),kind:i,x:200,y:400,X:i,Z:1,sit:false}));request(snapshot(),null).then(r=>revision=r.v)')
 assert.equal((await user('/room',{method:'HEAD',headers:{'x-room':id}})).status,200)
 assert.equal((await user('/room',{method:'HEAD',headers:{'x-room':crypto.randomUUID()}})).status,404)
 assert(a('myPlayer.length===32'))
 assert(a('Array.from({length:1000},newRoomId).every(id=>id===codeId(roomCode(id).toLowerCase()))'))
 await b('resumeDraft(null)')
 assert.equal(b('roomId'),id);assert.equal(b('guests.length'),2)
 assert.notEqual(a('myPlayer'),b('myPlayer'))
 a('eye.x=-180;dlg.open=true;takeRole(guests[0])')
 b('eye.x=370;dlg.open=true;takeRole(guests[1])')
 for(let i=0;i<4;i++)await Promise.all([a('sync()'),b('sync()')])
 assert(b('ownedElsewhere(guests[0])'));assert(a('ownedElsewhere(guests[1])'))
 a('dlg.open=true;action(()=>guests[0].X=404);dlg.open=false')
 b('dlg.open=true;action(()=>guests[1].Z=-391);dlg.open=false')
 for(let i=0;i<4;i++)await Promise.all([a('sync()'),b('sync()')])
 assert.equal(a('eye.x'),-180);assert.equal(b('eye.x'),370)
 for(const x of [a,b]){
  assert.equal(x('guests[0].X'),404);assert.equal(x('guests[1].Z'),-391)
  assert(!x('"eye" in snapshot()'))
 }
 await assert.rejects(b('guests[0].X=0;request(snapshot(),revision)'),/423/)
 const again=device('b');await again('resumeDraft(null)')
 assert(again('guests[1].player===myPlayer'));assert.equal(again('guests[0].X'),404)
 console.log('Two-client link, role, movement merge, separate views, protected player, reload and paid endpoint checks passed')
})()
