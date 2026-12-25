const vm=require('vm'),fs=require('fs'),assert=require('assert')
const html=fs.readFileSync('dist/photo.html','utf8'),code=html.split('<script>')[1].split('</script>')[0]
const nodes={},noop=()=>{},node=()=>({style:{},children:[],setAttribute:noop,replaceChildren(...arr){this.children=arr},append(x){this.children.push(x)},showModal(){this.open=true},close(){this.open=false}})
const g=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
let mock={document:{documentElement:{outerHTML:html.slice(15)},querySelector:s=>nodes[s]??=node(),createElement:node},Image:class{set src(s){this.onload()}},Audio:class{async play(){}},navigator:{},File,requestAnimationFrame:noop,setTimeout:noop,console}
nodes.canvas={getContext:()=>g};nodes['#parcel']={textContent:'null'}
const ctx=vm.createContext(mock),run=s=>vm.runInContext(s,ctx)
run(code)
function attach(i,x,y){run('begin(bs['+i+'].x,bs['+i+'].y,1);moveDrag('+x+','+(y+54)+');for(let i=0;i<72;i++)step(.008);end();draw()')}
setImmediate(async()=>{
 assert(run('ready'))
 run('begin(103,814,1);moveDrag(7,110);end();for(let i=0;i<300;i++)step(.008)');assert(run('miss===1&&bs[0].mode==="table"'))
 attach(0,213,136);attach(1,383,227);attach(2,167,361)
 assert(run('turn===1'));let data=await run('pack()').text()
 let msg=JSON.parse(decodeURIComponent(data.match(/application\/json">([^<]+)/)[1]))
 ctx.msg=msg;run('init(msg)');assert(run('phase===1&&hung().length===3'))
 attach(3,442,303);attach(4,265,535);attach(5,83,524)
 assert(run('turn===2'));run('begin(270,95,1);for(let n=0;n<127;n++)step(.008);draw()')
 assert(run('turn===3&&lit'))
 run('begin(bs[0].x,bs[0].y,1);moveDrag(290,200);end()');assert(run('Math.abs(bs[0].w)>1'))
 console.log('Verified fall, handoff, 6 hooks, star light')
})
