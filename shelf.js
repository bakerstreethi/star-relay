function shelfOffset(){return slideSign*37*(1-clamp((now-slideAt)/.25,0,1))**2}
const names=['节日玻璃球','冬日彩球','星光与照片','宝石与铃铛','糖果与礼盒','心意与玩偶']
const pages=()=>6+Math.ceil(photos.length/2)
let slideAt=-1,slideSign=1,uploadBusy=false
function slot(j){
 if(page<6){
  let i=page*3+j
  if(i!==8)return {i,photo:-1}
  if(!photos.length)return {add:true}
  return photoSlot(clamp(activePhoto,0,photos.length-1))
 }
 let ix=(page-6)*2+j
 if(j<2&&ix<photos.length)return photoSlot(ix)
 if(j===Math.min(2,photos.length-2*(page-6)))return {add:true}
 return {}
}
function photoSlot(n){return {i:/^data:image\/(webp|png)/.test(photos[n])?18:8,photo:n}}
function flip(direction){
 page=(page+direction+pages())%pages();slideAt=now;slideSign=direction
}
function showPhoto(n){
 activePhoto=n;page=6+Math.floor(n/2);slideAt=now;slideSign=1
}
// The tray is composited after WebGL. Its icons and drag previews must
// live on the same canvas as the other ornaments, never behind the tray.
function jewelIcon(i,x,y,r){
 g.save();g.translate(x,y);g.scale(r/33,r/33)
 const brass='#edbd66'
 if(i===13){
  g.rotate(.34);g.lineCap='round'
  const curve=()=>{g.beginPath();g.moveTo(8,28);g.lineTo(8,-14);g.arc(-3,-14,11,0,-Math.PI,true);g.stroke()}
  g.strokeStyle='#872027';g.lineWidth=12;curve()
  g.strokeStyle='#fff3da';g.lineWidth=10;curve()
  g.setLineDash([7,7]);g.lineCap='butt';g.strokeStyle='#cb1f2b';curve()
  g.setLineDash([]);line(5,25,5,-14,'#ffffff80',1.8)
 }else if(i===14){
  g.fillStyle='#087665';g.fillRect(-22,-13,44,39);g.fillStyle='#12ab8a';g.fillRect(-25,-18,50,12)
  g.fillStyle=brass;g.fillRect(-4,-18,8,44);g.fillRect(-22,5,44,5)
  for(const s of [-1,1]){g.beginPath();g.ellipse(s*8,-23,10,5,s*-.46,0,TAU);g.strokeStyle=brass;g.lineWidth=3;g.stroke()}
  line(-23,-17,23,-17,'#ffe1a3',1.6)
 }else{
  const profile=profiles[i-9],pal=[['#ff4168','#580723'],['#ffcc65','#823803'],['#39ccea','#10365c'],['#bb74e9','#43125c']][i-9]
  const fill=g.createRadialGradient(-9,-9,1,0,0,28)
  fill.addColorStop(0,'#fffbe2');fill.addColorStop(.32,pal[0]);fill.addColorStop(1,pal[1])
  g.fillStyle=fill;g.beginPath();g.moveTo(0,-profile[0][1])
  for(let [w,h] of profile)g.lineTo(w,-h)
  for(let j=profile.length-1;j>=0;j--)g.lineTo(-profile[j][0],-profile[j][1])
  g.closePath();g.fill();g.lineWidth=.9;g.strokeStyle='#fee4b8';g.stroke()
  if(i===10)line(-22,17,22,17,brass,3)
  else for(const s of [-1,1]){line(0,-24,s*10,-3,'#ffefc9ad',1);line(s*10,-3,0,24,'#ffefc9ad',1)}
  g.fillStyle=brass;g.fillRect(-4,-29,8,6)
 }
 g.restore()
}
function drawShelf(){
 let t=clamp((now-slideAt)/.23,0,1)
 g.textAlign='center'
 for(let j=0;j<3;j++){
  let o=slot(j),x=tray[j]+shelfOffset()*.45
  g.save();g.translate(x,Y-5);g.scale(.64,.64);g.translate(-x,-Y)
  if(o.add){
   g.save();circle(x,Y,35,'#281909de')
   g.lineWidth=2;g.strokeStyle='#ffd899';g.beginPath();g.arc(x,Y,35,0,TAU);g.stroke()
   line(x-15,Y,x+15,Y,'#ffe5ad',4);line(x,Y-15,x,Y+15,'#ffe5ad',4)
   g.restore()
  }else if(o.i===18){
   g.drawImage(photoImages[o.photo],x-39,Y-39,78,78)
  }else if(o.i!=null)icon(o.i,x,Y,37,o.photo)
  g.restore()
 }
 for(let s of [-1,1]){
  let x=s<0?127:486
  g.save();g.translate(x,Y);g.scale(s,1)
  circle(0,0,21,'#fff6da12')
  g.lineJoin=g.lineCap='round';g.lineWidth=3.2;g.strokeStyle='#fff0d2';g.beginPath()
  g.moveTo(-6,-12);g.lineTo(7,0);g.lineTo(-6,12);g.stroke();g.restore()
 }
 for(let j=0;j<pages();j++){
  circle(307+(j-(pages()-1)/2)*12,Y+31,j===page?3.2:2.1,j===page?'#ffe7ae':'#eed9b45c')
 }
}
function photoMenu(){
 cut=false
 ask('我的挂件 · '+photos.length+' / 16','单张上传可预览抠图。点已有照片下方的「抠图」也能修改树上的挂件。')
 let row=document.createElement('div');row.style='display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:12px';$('#panel').append(row)
 photoImages.forEach((im,i)=>{
  let b=document.createElement('button');b.style='padding:0;aspect-ratio:1;border-radius:14px;background:center/cover url('+photos[i]+')'
  b.setAttribute('aria-label','挂件 '+(i+1));b.onclick=()=>{showPhoto(i);dlg.close()}
  let cell=document.createElement('div');cell.style='display:grid;gap:3px'
  cell.append(b)
  let fix=document.createElement('button');fix.textContent='抠图';fix.style='padding:4px;font-size:13px';fix.onclick=()=>rework(i)
  cell.append(fix);row.append(cell)
 })
 if(photos.length<16){
  let add=document.createElement('button');add.style='padding:0;aspect-ratio:1;border-radius:14px;font-size:30px;border:2px dashed #a37b4a'
  add.setAttribute('aria-label','继续添加照片');add.textContent='＋';add.onclick=()=>pick('#file');row.append(add)
  function pick(id,mask=true){cut=mask;dlg.close();$(id).click()}
  button('#buttons','上传抠图',()=>pick('#file'),true)
  button('#buttons','拍照',()=>pick('#camera'))
  button('#buttons','批量圆形照片',()=>pick('#file',false))
 }
 if(photos.length)button('#buttons','整理',managePhotos)
 button('#buttons','返回',()=>dlg.close())
}
function managePhotos(){
 ask('移除未使用的照片','已挂上树的照片会保留。先将对应挂件拖回底部，就可以移除。')
 photoImages.forEach((im,i)=>{
  let used=balls.some(b=>[8,18].includes(b.i)&&b.photo===i)
  let btn=button('#buttons',used?'使用中':'移除',()=>{
   if(used)return
   let src=photos[i];photos.splice(i,1);photoImages.splice(i,1)
   for(let b of balls)if(b.photo>i)b.photo--
   if(!photos.includes(src))faces.delete(src)
   undoList=[];activePhoto=photos.length-1;page=photos.length?pages()-1:2
   photoMap();saveDraft();managePhotos()
  })
  btn.disabled=used;btn.style='background:linear-gradient(#0002,#000b),center/cover url('+photos[i]+');color:white;font-size:13px;height:70px;padding:10px;border-radius:14px'
 })
 button('#buttons','完成',photoMenu)
}
async function importPhotos(e){
 let files=Array.from(e.target.files||[]),mask=cut;cut=false;e.target.value=''
 if(uploadBusy||!files.length)return
 uploadBusy=true;let added=0,failed=0,full=false
 try{
  for(let file of files){
   if(photos.length>=16){full=true;break}
   let url=URL.createObjectURL(file)
   try{
    let im=await load(url)
    let result=mask?await refinePhoto(im):{canvas:squarePhoto(im),mask:false}
    if(!result)continue
    let src=encodePhoto(result.canvas,result.mask)
    let pic=await load(src);faces.set(src,pic);photoImages.push(pic);photos.push(src);added++
    photoMap();showPhoto(photos.length-1);saveDraft()
   }catch{failed++}finally{URL.revokeObjectURL(url)}
  }
  if(added||failed||full)toast('已添加 '+added+' 张'+(failed?'，'+failed+' 张无法读取':'')+(full?'，已到 16 张上限':added?' · 拖上树后长按看大图':''),2.6)
 }finally{uploadBusy=false}
}
