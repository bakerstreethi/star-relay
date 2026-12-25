const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),arts=files=>JSON.stringify(files.map(f=>f&&'data:'+(f.endsWith('mp3')?'audio/mpeg':'image/webp')+';base64,'+fs.readFileSync(f).toString('base64')))
let files=['tree.webp','beads.webp',null,null]
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/photo.html',read('photo.html').replace('/*ART*/',()=>arts(files)))
files[0]='cabin.webp';files.push('snow.webp','night.webp','surfaces.webp','lodge.webp',null,null,null,null,null,'pets.webp','sofa.webp',null,'stand.webp','hotel.webp','host.webp','lady.webp','village.webp','coast.webp','garden.webp','library-view.webp','forest.webp','cabin-finish.webp','hearth.webp','coat.webp','noel.webp')
let html=read('game.html')
for(let [name,val] of Object.entries({MODEL:read('wool.js')+'\n'+read('walk-room.js')+'\n'+read("human-data.js")+"\n"+read("host.js")+'\n'+read('room25.js')+'\n'+read('model.js'),ENGINE:read('bough.js')+'\n'+read('engine.js'),CONTROLS:read('cutout.js')+'\n'+read('walk.js')+'\n'+read('shelf.js')+'\n'+read('draft.js')+'\n'+read('life.js')+'\n'+read('world.js')+'\n'+read('styling.js')+'\n'+read('detail.js')+'\n'+read('model3d.js')+'\n'+read('avatar.js')+'\n'+read('portrait.js')+'\n'+read('align.js')+'\n'+read('together.js')+'\n'+read('controls.js'),VERT:JSON.stringify(read('v.glsl')),FRAG:JSON.stringify(read('f.glsl')),ART:arts(files)}))html=html.replace('/*'+name+'*/',()=>val)
fs.writeFileSync('dist/index.html',html)
fs.mkdirSync('dist/server',{recursive:true})
const media={}
const urls=files.map(f=>{
 if(!f)return null
 const buf=fs.readFileSync(f)
 const key='/media/'+require('crypto').createHash('sha256').update(buf).digest('hex').slice(0,16)+'.'+f.split('.').pop()
 media[key]=buf.toString('base64')
 return key
})
const rigs=JSON.parse(read("human-data.js").split("const humanData=")[1].trim().slice(0,-1))
const rigUrls=rigs.map(data=>{
 const key='/media/'+require('crypto').createHash('sha256').update(data).digest('hex').slice(0,16)+'.rig'
 media[key]=data
 return key
})
const hosted=html.replace(arts(files),()=>JSON.stringify(urls)).replace(read('human-data.js'),()=> 'const humanData=[],rigUrls='+JSON.stringify(rigUrls)+';\n')
fs.writeFileSync('dist/server/index.js',read('worker/mesh.js')+'\n'+read('worker/generate.js')+'\n'+read('worker/index.js')+'\nconst media='+JSON.stringify(media)+';\nconst page='+JSON.stringify(hosted)+';\nconst legacy='+JSON.stringify(read('dist/photo.html')))
const studioScript=[read('draft.js').split('function remember()')[0],read('styling.js'),read('detail.js')+'\n'+read('model3d.js'),read('avatar.js'),read('portrait.js')].join('\n')
const studio=read('studio.html').replace('/*STUDIO*/',()=>studioScript)
new Function(studio.split('<script>')[1].split('</script>')[0])
fs.appendFileSync('dist/server/index.js',';\nconst studioPage='+JSON.stringify(studio)+';\nconst demoImage='+JSON.stringify(fs.readFileSync('demo.png').toString('base64'))+';\n')
