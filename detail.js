// Recover fine colour from the same frontal full-body reference in bind space.
// Bake only visible texels of the generated head. No extra draw, camera-facing
// layer, source photo or nonstandard extension travels with the saved GLB.
function registerHead(ref,atlas,points,tri){
 const W=ref.width,H=ref.height,d=ref.data,A=atlas.width,B=atlas.height
 const bg=[0,1,2].map(i=>d[4*(W*4+4)+i])
 let top=H,bottom=0
 for(let y=0;y<H;y++){
  let n=0
  for(let x=W>>2;x<.75*W;x+=2){
   const k=(y*W+x)*4
   if(Math.abs(d[k]-bg[0])+Math.abs(d[k+1]-bg[1])+Math.abs(d[k+2]-bg[2])>132)n++
  }
  if(n>W*.005){top=Math.min(top,y);bottom=y}
 }
 const height=bottom-top
 if(height<H*.56)throw Error('reference')
 const size=192,zbuf=new Float32Array(size*size).fill(-10),gray=new Float32Array(size*size)
 function raster(a,b,c,w,h,paint){
  const X=b[0]-a[0],Y=b[1]-a[1],U=c[0]-a[0],V=c[1]-a[1],det=X*V-Y*U
  if(Math.abs(det)<1e-7)return
  const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(w,Math.ceil(Math.max(a[0],b[0],c[0])))
  const start=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),end=Math.min(h,Math.ceil(Math.max(a[1],b[1],c[1])))
  for(let y=start;y<end;y++)for(let x=left;x<right;x++){
   const i=x+.5-a[0],j=y+.5-a[1],u=(i*V-j*U)/det,v=(X*j-Y*i)/det
   if(u>=0&&v>=0&&u+v<=1)paint(y*w+x,1-u-v,u,v)
  }
 }
 const front=[],smooth=t=>Math.max(0,Math.min(1,t))
 for(let j=0;j<tri.length;j+=3){
  const ids=[tri[j]*11,tri[j+1]*11,tri[j+2]*11]
  if(ids.some(i=>points[i+1]<.805)||ids.every(i=>points[i+2]<-.057))continue
  const [a,b,c]=ids.map(i=>[96+points[i]*1000,(1-points[i+1])*1000,points[i+2],points[i+9]*A,points[i+10]*B])
  if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))continue
  front.push([a,b,c])
  raster(a,b,c,size,size,(k,t,u,v)=>{
   const z=t*a[2]+u*b[2]+v*c[2]
   if(z<=zbuf[k])return
   zbuf[k]=z
   const l=4*(Math.floor(t*a[4]+u*b[4]+v*c[4])*A+Math.floor(t*a[3]+u*b[3]+v*c[3]))
   gray[k]=atlas.data[l+1]
  })
 }
 // Centre on the protruding nose. Register against luminance across the
 // eye sockets, cheeks, hairline and jaw with a constrained similarity fit.
 let cx=96,cy=83,best=-9
 for(let y=55;y<120;y++)for(let x=63;x<129;x++){
  const score=zbuf[y*size+x]-.000011*((x-96)**2+(y-84)**2)
  if(score>best){best=score;cx=x;cy=y}
 }
 const samples=[]
 for(let y=cy-55;y<=cy+44;y+=3)for(let x=cx-37;x<=cx+37;x+=3){
  const k=y*size+x
  if(zbuf[k]>best-.047)samples.push([x-cx,y-cy,gray[k]])
 }
 if(samples.length<250)throw Error('orientation')
 const N=samples.length,mean=samples.reduce((s,q)=>s+q[2],0)/N
 let energy=0
 for(const p of samples){p[2]-=mean;energy+=p[2]*p[2]}
 let fit={score:-1}
 function test(x,y,s){
  let sum=0,sq=0,dot=0
  for(const [i,j,l] of samples){
   const g=d[4*(Math.floor(y+j*s)*W+Math.floor(x+i*s))+1]
   sum+=g;sq+=g*g;dot+=g*l
  }
  const score=dot/Math.sqrt(energy*(sq-sum*sum/N)+1)
  if(score>fit.score)fit={x,y,s,score}
 }
 const step=height/1000
 for(let i=-40;i<=40;i+=4)for(let j=-32;j<=32;j+=4)for(let k=84;k<=116;k+=8)test(W/2+i*step,top+(cy+j)*step,step*k/100)
 const f=fit
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++)test(f.x+i*step,f.y+j*step,f.s+k*.02*step)
 if(fit.score<.41)throw Error('match')
 const mask=new Uint8Array(A*B),rgb=atlas.data
 let count=0,budget=24000000
 for(const vs of front){
  const [a,b,c]=vs,uv=vs.map(q=>q.slice(3))
  budget-=(Math.max(...uv.map(p=>p[0]))-Math.min(...uv.map(p=>p[0]))+1)*(Math.max(...uv.map(p=>p[1]))-Math.min(...uv.map(p=>p[1]))+1)
  if(budget<0)throw Error('uv')
  raster(...uv,A,B,(k,t,u,v)=>{
   const x=t*a[0]+u*b[0]+v*c[0],y=t*a[1]+u*b[1]+v*c[1],z=t*a[2]+u*b[2]+v*c[2]
   mask[k]=1
   if(x<1||y<1||x>=191||y>=191||z<zbuf[Math.floor(y)*size+Math.floor(x)]-.003)return
   const dx=x-cx,dy=y-cy
   let mix=smooth((1-Math.hypot(dx/42,(dy+6)/53))*4)*smooth((z-best+.045)/.019)
   if(!mix)return
   const px=fit.x+dx*fit.s-.5,py=fit.y+dy*fit.s-.5
   if(px<0||py<0||px>=W-1||py>=H-1)return
   const i=Math.floor(px),j=Math.floor(py),sx=px-i,sy=py-j
   for(let h=0;h<3;h++){
    const p=4*(j*W+i)+h,r=4*k+h
    const src=(d[p]*(1-sx)+d[p+4]*sx)*(1-sy)+(d[p+4*W]*(1-sx)+d[p+4*W+4]*sx)*sy
    rgb[r]+=mix*(src-rgb[r])
   }
   mask[k]=2;count++
  })
 }
 if(count<100)throw Error('empty')
 // Bleed the perimeter into the UV gutter for bilinear filtering.
 for(let k=A;k<mask.length-A;k++)if(mask[k]===2)for(const i of [k-1,k+1,k-A,k+A])if(!mask[i]){
  for(let h=0;h<3;h++)rgb[i*4+h]=rgb[k*4+h]
 }
 return {cx,cy,...fit,count}
}
function replaceHeadAtlas(file,doc,base,source,png){
 const align=n=>Math.ceil(n/4)*4,old=doc.buffers[0].byteLength,offset=align(old)
 const length=align(offset+png.length)
 if(old>file.byteLength-base||length>25000000)throw Error('size')
 doc.images[source]={mimeType:'image/png',bufferView:doc.bufferViews.length}
 doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:png.length})
 doc.buffers[0].byteLength=length
 doc.asset.extras={...doc.asset.extras,starDetail:1}
 const meta=new TextEncoder().encode(JSON.stringify(doc)),size=align(meta.length),start=28+size
 if(start+length>25000000)throw Error('size')
 const out=new Uint8Array(start+length),dv=new DataView(out.buffer)
 ;[0x46546c67,2,out.length,size,0x4e4f534a].forEach((v,i)=>dv.setUint32(i*4,v,true))
 out.fill(32,20,20+size);out.set(meta,20)
 dv.setUint32(start-8,length,true);dv.setUint32(start-4,0x004e4942,true)
 out.set(new Uint8Array(file,base,old),start);out.set(png,start+offset)
 return out.buffer
}
async function detailModel(file,image){
 return readActorGLB(file,async(doc,base,source,map,points,tri)=>{
  if(doc.images.length!==1||doc.asset.extras?.starDetail||doc.meshes.length!==1||doc.meshes[0].primitives.length!==1||Math.max(map.width,map.height)>2048)throw Error('layout')
  function surface(im,scale){
   const c=photoCanvas(Math.round(im.width*scale),Math.round(im.height*scale))
   const g=c.getContext('2d',{willReadFrequently:true})
   g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height)
   return {c,g,data:g.getImageData(0,0,c.width,c.height)}
  }
  const photo=await load(image),ref=surface(photo,Math.min(1,1800/Math.max(photo.width,photo.height)))
  const atlas=surface(map,Math.min(2,2048/Math.max(map.width,map.height)))
  registerHead(ref.data,atlas.data,points,tri)
  atlas.g.putImageData(atlas.data,0,0)
  const blob=await new Promise(ok=>atlas.c.toBlob(ok,'image/png'))
  return replaceHeadAtlas(file,doc,base,source,new Uint8Array(await blob.arrayBuffer()))
 })
}
async function repairGuest(ctx){
 studioDialog('修复面部','请核对这是当时建模用的全身图。修复在本机完成，预览满意后再替换。')
 const flag=textLine(''),active=()=>flag.isConnected&&dlg.open
 const run=async image=>{
  if(!active())return
  $('#buttons').replaceChildren()
  flag.textContent='正在对齐眉眼和嘴唇…'
  studioAction('返回',ctx.back)
  try{
   const file=await meshFile(ctx.style.meshId)
   if(!active())return
   const fixed=await detailModel(file,image)
   if(active())await modelReview({...ctx,repaired:true},fixed)
  }catch{if(active())flag.textContent='未能可靠对齐。请核对全身图和模型，原人物已保留。'}
 }
 if(lastPortrait?.image){
  const reference=lastPortrait.image
  imagePreview(reference)
  studioAction('用这张图修复',()=>run(reference),true)
 }
 const input=document.createElement('input')
 input.type='file';input.accept='image/*';input.hidden=true;$('#panel').append(input)
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return
  const url=URL.createObjectURL(f)
  try{await run(url)}finally{URL.revokeObjectURL(url)}
 }
 studioAction('选择原全身图',()=>input.click())
 studioAction('返回',ctx.back)
}
