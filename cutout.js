// Connected colour selection. Preserve original RGBA for reversible brush edits.
function clearPatch(a,w,h,start,limit){
 const n=w*h,stack=new Int32Array(n),seen=new Uint8Array(n)
 let top=0,i=start*4,r=a[i],g=a[i+1],b=a[i+2]
 function add(j){
  if(seen[j])return
  seen[j]=1
  let k=j*4
  if(a[k+3]&&(a[k]-r)**2+(a[k+1]-g)**2+(a[k+2]-b)**2<=limit*limit)stack[top++]=j
 }
 add(start)
 while(top){
  let j=stack[--top];a[j*4+3]=0
  if(j>=w)add(j-w)
  if(j<n-w)add(j+w)
  if(j%w)add(j-1)
  if(j%w!==w-1)add(j+1)
 }
}
function removeEdges(a,w,h,limit){
 let n=w*h
 for(let j of [0,w-1,n-w,n-1])if(a[j*4+3])clearPatch(a,w,h,j,limit)
}
function bounds(a,w,h){
 let x=w,y=h,r=-1,b=-1
 for(let j=0;j<w*h;j++)if(a[j*4+3]>60){
  let l=j%w,t=Math.floor(j/w)
  x=Math.min(x,l);y=Math.min(y,t);r=Math.max(r,l);b=Math.max(b,t)
 }
 return r<0?null:[x,y,r-x+1,b-y+1]
}
function squarePhoto(im,box){
 let c=document.createElement('canvas');c.width=c.height=768
 let ctx=c.getContext('2d');ctx.imageSmoothingQuality='high'
 let [x,y,w,h]=box||[0,0,im.width,im.height],k=(box?740/Math.max(w,h):768/Math.min(w,h))
 ctx.drawImage(im,x,y,w,h,(768-k*w)/2,(768-k*h)/2,w*k,h*k)
 return c
}
function encodePhoto(c,mask){
 for(let n of [768,640,512,400,320,256,200]){
  let s=c
  if(n!==768){
   s=document.createElement('canvas');s.width=s.height=n
   let ctx=s.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,n,n)
  }
  for(let q of [.93,.84,.75]){
   let src=s.toDataURL(mask?'image/webp':'image/jpeg',q)
   if(src.length<238000&&src.startsWith('data:image/'))return src
   if(src.startsWith('data:image/png'))break
  }
 }
 throw Error('size')
}
function refinePhoto(im,existing=-1,auto=true){
 return new Promise(resolve=>{
  ask('制作挂件','格子代表透明。点背景去掉相近颜色，也可以用手指擦除或补回。')
  dlg.className='cutout'
  const c=document.createElement('canvas'),k=Math.min(1,1024/Math.max(im.width,im.height))
  c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k))
  const w=c.width,h=c.height,ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h)
  let img=ctx.getImageData(0,0,w,h),a=img.data,source=a.slice(),history=[],last=null,mode=0
  const panel=$('#panel'),msg=document.createElement('div'),buttons=document.createElement('div')
  panel.append(c);panel.append(msg);buttons.className='options';panel.append(buttons)
  const tools=['点背景','擦除','补回'].map((title,i)=>{
   let b=document.createElement('button');b.textContent=title
   b.onclick=()=>{mode=i;tools.forEach((v,j)=>v.className=j===mode?'primary':'')};buttons.append(b);return b
  })
  tools[0].onclick()
  const slider=document.createElement('input');slider.type='range';slider.min=10;slider.max=130;slider.value=55
  let label=document.createElement('label');label.textContent='去背景强度';label.append(slider);panel.append(label)
  let row=document.createElement('div');row.className='options';panel.append(row)
  function op(t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;row.append(b)}
  function rememberMask(){
   let m=new Uint8Array(w*h)
   for(let i=0;i<m.length;i++)m[i]=a[4*i+3]
   history.push(m);if(history.length>10)history.shift()
  }
  function show(){
   ctx.putImageData(img,0,0)
   let changed=false,visible=false
   for(let j=3;j<a.length;j+=4){if(a[j]<128)changed=true;else visible=true;if(changed&&visible)break}
   msg.textContent=!visible?'主体也消失了，请撤销或调低强度':changed?'透明预览 · 保存时自动裁去空白':'背景还在，点一下要去掉的区域'
  }
  function detect(){a.set(source);removeEdges(a,w,h,+slider.value);show()}
  op('自动抠图',()=>{rememberMask();detect()})
  op('撤销',()=>{let m=history.pop();if(m)for(let i=0;i<m.length;i++)a[4*i+3]=m[i];show()})
  op('还原',()=>{rememberMask();a.set(source);show()})
  slider.onpointerdown=rememberMask
  slider.oninput=detect
  function paint(e){
   let b=c.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-b.left)*w/b.width),0,w-1),y=clamp(Math.floor((e.clientY-b.top)*h/b.height),0,h-1)
   if(!mode){clearPatch(a,w,h,y*w+x,+slider.value);show();return}
   let [u,v]=last||[x,y],r=Math.max(1,9*w/b.width),n=Math.max(1,Math.ceil(D(x-u,y-v)/(r*.45)))
   for(let i=1;i<=n;i++){
    let X=u+(x-u)*i/n,Y=v+(y-v)*i/n
    for(let j=Math.max(0,Math.floor(Y-r));j<=Math.min(h-1,Y+r);j++)
     for(let l=Math.max(0,Math.floor(X-r));l<=Math.min(w-1,X+r);l++){
      let id=4*(j*w+l)+3
      if((X-l)**2+(Y-j)**2<r*r)a[id]=mode===1?0:source[id]
     }
   }
   last=[x,y];ctx.putImageData(img,0,0)
  }
  c.onpointerdown=e=>{if(!e.isPrimary)return;c.setPointerCapture(e.pointerId);rememberMask();last=null;paint(e)}
  c.onpointermove=e=>{if(last&&c.hasPointerCapture(e.pointerId))paint(e)}
  c.onpointerup=c.onpointercancel=()=>{last=null;show()}
  function done(value){dismiss=null;dlg.close();resolve(value)}
  dismiss=()=>done(null)
  button('#buttons',existing<0?'做成挂件':'更新挂件',()=>{
   let box=bounds(a,w,h)
   if(!box){msg.textContent='请补回要保留的部分';return}
   done({canvas:squarePhoto(c,box),mask:true})
  },true)
  if(existing<0)button('#buttons','圆形照片',()=>done({canvas:squarePhoto(im),mask:false}))
  button('#buttons','取消',dismiss)
  if(auto){rememberMask();detect()}else show()
 })
}
async function rework(i){
 if(uploadBusy)return
 uploadBusy=true
 try{
  let result=await refinePhoto(photoImages[i],i,photoSlot(i).i===8)
  if(!result)return
  let src=encodePhoto(result.canvas,true),pic=await load(src)
  faces.set(src,pic)
  action(()=>{
   photos[i]=src;photoImages[i]=pic
   for(let b of balls)if(b.photo===i&&[8,18].includes(b.i))b.i=18
  })
  photoMap();showPhoto(i);saveDraft();toast('挂件已更新')
 }catch{toast('图片处理失败，请换一张试试')}finally{uploadBusy=false}
}
