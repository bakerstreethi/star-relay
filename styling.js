// All selection coordinates stay in source pixels. Pinching moves the
// viewport independently of the rectangle that will actually be submitted.
function studioCrop(im){
 const c=photoCanvas(720,620),g=c.getContext('2d'),W=im.width,H=im.height
 c.className='cropWindow'
 c.setAttribute('aria-label','拖动四角框选一人，双指缩放照片')
 const fit=Math.min(680/W,580/H),pointers=new Map()
 let panOnly=false,z=fit,x=(720-W*z)/2,y=(620-H*z)/2,box=[0,0,W,H],drag
 const local=([u,v])=>[clamp((u-x)/z,0,W),clamp((v-y)/z,0,H)]
 function paint(){
  g.fillStyle='#211e19';g.fillRect(0,0,720,620)
  g.drawImage(im,x,y,W*z,H*z)
  const [l,t,r,b]=box,L=x+l*z,T=y+t*z,R=x+r*z,B=y+b*z
  g.beginPath();g.rect(0,0,720,620);g.rect(L,T,R-L,B-T);g.fillStyle='#100c08a8';g.fill('evenodd')
  g.strokeStyle='#ffe4ad';g.lineWidth=3;g.strokeRect(L,T,R-L,B-T)
  for(let a of [L,R])for(let d of [T,B]){
   g.beginPath();g.arc(a,d,12,0,Math.PI*2);g.fillStyle='#fff4d9';g.fill()
  }
 }
 const point=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*620/r.height]}
 const pair=()=>{const [a,b]=pointers.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1]))]}
 const pan=()=>{x=clamp(x,Math.min(20,360-W*z),Math.max(360,700-W*z));y=clamp(y,Math.min(20,310-H*z),Math.max(310,600-H*z))}
 c.onpointerdown=e=>{
  c.setPointerCapture(e.pointerId)
  const pt=point(e);pointers.set(e.pointerId,pt)
  if(pointers.size>=2){drag={pair:pair(),x,y,z};return}
  const [u,v]=local(pt),[l,t,r,b]=box
  const a=Math.abs(u-l)<Math.abs(u-r)?0:2,d=Math.abs(v-t)<Math.abs(v-b)?1:3
  const corner=!panOnly&&Math.hypot(pt[0]-x-z*box[a],pt[1]-y-z*box[d])<52
  const moving=!panOnly&&u>=l&&u<=r&&v>=t&&v<=b&&(r-l<W||b-t<H)
  drag={panOnly,pt,u,v,box:[...box],corner,moving,a,d,x,y}
 }
 c.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!drag)return
  const pt=point(e);pointers.set(e.pointerId,pt)
  if(pointers.size>=2){
   const [a,b,D]=pair(),[u,v,d]=drag.pair
   z=clamp(drag.z*D/d,fit,fit*10)
   x=a-(u-drag.x)*z/drag.z;y=b-(v-drag.y)*z/drag.z;pan()
  }else if(!drag.pair){
   const [u,v]=local(pt),[l,t,r,b]=drag.box
   if(drag.corner){
    box[drag.a]=drag.a===0?Math.min(u,r-W*.025):Math.max(u,l+W*.025)
    box[drag.d]=drag.d===1?Math.min(v,b-H*.025):Math.max(v,t+H*.025)
   }else if(drag.moving){
    const dx=clamp(u-drag.u,-l,W-r),dy=clamp(v-drag.v,-t,H-b)
    box=[l+dx,t+dy,r+dx,b+dy]
   }else if(drag.panOnly){
    x=drag.x+pt[0]-drag.pt[0];y=drag.y+pt[1]-drag.pt[1];pan()
   }else if(Math.abs(u-drag.u)>W*.025&&Math.abs(v-drag.v)>H*.025){
    box=[Math.min(u,drag.u),Math.min(v,drag.v),Math.max(u,drag.u),Math.max(v,drag.v)]
   }
  }
  paint()
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))drag=null}
 c.onwheel=e=>{
  e.preventDefault();const [u,v]=point(e),prev=z
  z=clamp(z*Math.exp(-e.deltaY*.002),fit,fit*10);x=u-(u-x)*z/prev;y=v-(v-y)*z/prev;pan();paint()
 }
 function frame(all){
  if(all)box=[0,0,W,H]
  const [l,t,r,b]=box
  z=Math.min(fit*10,680/(r-l),580/(b-t));x=360-(l+r)*z/2;y=310-(t+b)*z/2;paint()
 }
 $('#panel').append(c)
 const row=document.createElement('div');row.className='cropActions'
 const toggle=document.createElement('button');toggle.textContent='移动照片'
 toggle.onclick=()=>{panOnly=!panOnly;toggle.textContent=panOnly?'继续框选':'移动照片'};row.append(toggle)
 for(let [label,fn] of [['放大选区',()=>frame(false)],['重置',()=>frame(true)]]){
  let el=document.createElement('button');el.textContent=label;el.onclick=fn;row.append(el)
 }
 $('#panel').append(row);paint()
 return ()=>{
  const [l,t,r,b]=box,w=r-l,h=b-t,k=Math.min(1,1600/Math.max(w,h))
  const pic=photoCanvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)))
  pic.getContext('2d').drawImage(im,l,t,w,h,0,0,pic.width,pic.height)
  return pic
 }
}
function studioSelect(label,items,initial=0){
 const row=document.createElement('label'),sel=document.createElement('select')
 row.textContent=label;row.className='studioLine'
 items.forEach((name,i)=>{const o=document.createElement('option');o.value=i;o.textContent=name;sel.append(o)})
 sel.value=String(initial);row.append(sel);$('#panel').append(row);return sel
}
function studioScale(label,n,value,min,max){
 const row=document.createElement('label'),slider=document.createElement('input'),out=document.createElement('span')
 row.className='studioLine';row.textContent=label
 Object.assign(slider,{type:'range',min,max,step:1,value})
 const refresh=()=>out.textContent=Number(slider.value)===100?n:slider.value+'%'
 slider.oninput=refresh;refresh();row.append(slider,out);$('#panel').append(row)
 return slider
}
function styleOptions(){
 const mood=studioSelect('风格',['自然写实','暖调胶片','北欧日常','圣诞写真','冬日电影'])
 const figure=studioSelect('体型',['参考照片','纤细','匀称','健壮','丰盈'])
 const clothes=studioSelect('穿搭',['参考原照','燕麦绞花毛衣 · 蓝牛仔裤','酒红提花衫 · 深棕长裤','炭灰羊绒衫 · 直筒裤','奶油色开衫 · 灯芯绒裤','雪夜藏蓝 · 格纹围巾','焦糖皮夹克 · 黑牛仔裤','圣诞雪花毛衣 · 羊毛裤','红绿格纹衬衫 · 卡其裤'])
 const surprise=document.createElement('button')
 surprise.textContent='随机搭配';surprise.onclick=()=>{let i=+clothes.value;clothes.value=String(i?1+(i+Math.floor(Math.random()*7))%8:1+Math.floor(Math.random()*8))}
 clothes.parentNode?.append(surprise)
 const hair=studioSelect('发型',['参考原照','自然披发','低马尾','微卷短发','半扎发'])
 const trim=studioSelect('发饰',['参考原照','不戴发饰','丝绒蝴蝶结','珍珠发夹','针织帽','圣诞帽'])
 return ()=>({figure:+figure.value,mood:+mood.value,outfit:+clothes.value,hair:+hair.value,trim:+trim.value})
}
// Sample continuous silhouettes, avoiding detached pompoms and isolated noise.
function measureViews(rgba){
 function run(y,center,radius){
  const i=y*1536
  let start=-1,best=-1,pair=null
  for(let x=center-radius;x<=center+radius;x++){
   if(x<center+radius&&rgba[(i+x)*4+3]>128){if(start<0)start=x;continue}
   if(start>=0){
    const score=x-start-.65*Math.abs((x+start)/2-center)
    if(score>best&&x-start>4){best=score;pair=[start,x-1]}
    start=-1
   }
  }
  return pair
 }
 const sections=[]
 for(let [cx,r] of [[284,102],[754,98],[1243,108]]){
  let last=[cx-7,cx+7],rows=[]
  for(let k=0;k<20;k++){
   let y=Math.round(9+149*k/19)
   const span=run(y,cx,r)||run(y+3,cx,r)||last
   last=span;rows.push(span)
  }
  if(rows.slice(6,14).filter(([l,r])=>r-l>=50).length<5)throw Error('layout')
  sections.push(rows.map((pair,i)=>pair.map((x,j)=>Math.round((x*2+rows[Math.max(0,i-1)][j]+rows[Math.min(i+1,19)][j])/4))))
 }
 let profile=[]
 for(let k=0;k<20;k++)for(const rows of sections)profile.push(...rows[k])
 const torso=[320,353,381,417].map(y=>run(y,284,148)).filter(Boolean).map(([l,r])=>r-l).sort((a,b)=>a-b)
 return {profile,build:clamp((torso[Math.floor(torso.length/2)]||180)/180,.82,1.18)}
}
function studioDialog(title,desc){
 ask(title,desc);dlg.className='studio';dlg.scrollTop=0
}
