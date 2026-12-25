const fs=require('fs'),cast=Function(fs.readFileSync('room25.js','utf8')+';return room25Cast')()
for(let i=0;i<2;i++){
 let a=[]
 cast(i,(p,c,m,u,v,f)=>a.push([...p,...c,m-30,u,v]))
 fs.writeFileSync(process.argv[2]+'/cast'+i+'.json',JSON.stringify(a))
}
