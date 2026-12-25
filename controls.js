const tray=[197,307,418],Y=791
function icon(i,x,y,r,photo=activePhoto){
 if(i===18&&photoImages[photo]){g.drawImage(photoImages[photo],x-r,y-r,r*2,r*2);return}
 if(i>=15)return mini(i,x,y,r)
 if(i>=9)return jewelIcon(i,x,y,r)
 if(i<6)return renderBall({i,x,y,r,a:0,mode:'icon'})
 if(i===6)return star(x,y,r)
 if(i===7){
  g.save();g.translate(x,y)
  for(let j=0;j<6;j++){g.rotate(TAU/6);line(0,0,0,r,'#d9faff',3);for(let s of [-1,1])line(0,r*.54,r*.31*s,r*.79,'#d9faff',3)}
  g.restore()
 }else{
  circle(x,y,r,'#f8d38c');circle(x,y,r-3,'#413020')
  if(photo>=0){g.save();g.beginPath();g.arc(x,y,r-4,0,TAU);g.clip();g.drawImage(photoImages[photo],x-r,y-r,r*2,r*2);g.restore()}
  else{g.fillStyle='#ffeabe';g.font='32px sans-serif';g.textAlign='center';g.fillText('+',x,y+10)}
 }
}
function previewLight(x,y,c,r,j){
 let pulse=.5+.5*sin(now*1.68+j*.22)
 g.save();g.globalCompositeOperation='lighter'
 halo(x,y,r*(3.6+1.5*pulse),c,.17+.19*pulse)
 halo(x,y,r*2.2,c,.55)
 circle(x,y,r*.74,'#fffcea');g.restore()
}
function guideTag(text,x,y,w,highlight=false){
 g.save()
 g.beginPath();g.roundRect(x-w/2,y-18,w,36,18)
 g.fillStyle=highlight?'#ffe2ab':'#160f0bdd';g.fill()
 g.strokeStyle='#ffe5b75c';g.lineWidth=1;g.stroke()
 g.textAlign='center';g.font='500 18px system-ui';g.fillStyle=highlight?'#301805':'#fff0d4'
 g.fillText(text,x,y+6,w-18);g.restore()
}
function draw(card=false){
 render(card)
 g.save();g.globalCompositeOperation='lighter'
 for(let [x,y,r,c] of sparks)halo(x,y,r*3.85,c,.34)
 let [x,y,z,k]=project([0,height+23,0])
 halo(x,y,45*k,['#ffca51','#9cdbff','#ff4762'][crown],.32+lightLevel*.62)
 if(lightLevel>0)halo(x,y,108*k,'#ffbf54',.25*lightLevel)
 g.restore()
 markPeople()
 shade(0,190,'#0c0804c9','#00000000');shade(715,245,'#09050000','#0a060475')
 if(card||fire)return
 if(reveal){
  let {b,start}=reveal
  g.textAlign='center';g.fillStyle='#fff2c7';g.shadowColor='#130a00';g.shadowBlur=9
  g.font='bold 25px serif';g.fillText(b.title,270,220,475)
  g.font='22px serif';let message=Array.from(b.note||'圣诞快乐！')
  for(let i=0;i<message.length;i+=20)g.fillText(message.slice(i,i+20).join(''),270,544+30*i/20,474)
  g.shadowBlur=0;g.font='19px system-ui';g.fillText('轻点收好礼物',270,749);return
 }
 if((drag?.type==='top'&&!drag.moved&&!drag.fired)||now-burstAt<.68){
  let b=(now-burstAt)/.68,flash=b<1,t=flash?1:clamp((now-starTime)/.76,0,1),r=flash?94+105*b:69+25*t
  g.save();g.globalAlpha=flash?1-b:1;g.globalCompositeOperation='lighter'
  halo(x,y,r*1.44,'#ffa328',.19+.31*t)
  for(let i=0;i<40;i++){
   let a=i*TAU/40,d=r+9+(i%5===0?16:5)
   line(x+sin(a)*(r+6),y-cos(a)*(r+6),x+sin(a)*d,y-cos(a)*d,i/40<t?'#ffe69f':'#ffffff66',2)
  }
  g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*t);g.strokeStyle='#ffeb99';g.lineWidth=5;g.shadowColor='#ffad43';g.shadowBlur=9;g.stroke();g.restore()
 }
 treeBase=project([0,30,0])
 if(!selectedGuest&&(!drag||drag.type==='root')){
  let [u,v]=treeBase
  if(v<687&&v>120&&u>0&&u<540){
   let y=v+22
   if(drag) {
    g.save();g.beginPath();g.ellipse(u,v+10,59,15,0,0,TAU);g.lineWidth=2;g.strokeStyle='#ffdf95';g.stroke();g.restore()
   }else guideTag('✥',clamp(u,28,512),y,42,true)
  }
 }
 let mode=drag?.type
 let hint=mode==='person'&&drag.sofa?'松手坐下':mode==='ball'&&drag.old&&drag.y>710?'松手取下':''
 if(hint)guideTag(hint,270,selectedGuest?803:mode==='root'?186:702,Math.min(442,Array.from(hint).length*18+32))
 if(selectedGuest)return
 g.save();g.beginPath();g.roundRect(16,732,508,134,25);g.fillStyle='#171611df';g.fill()
 g.strokeStyle='#fff4cd38';g.lineWidth=1;g.stroke();line(90,755,90,844,'#fff1ce30',1);g.restore()
 if(wires.length){
  let p=project(onSurface(wires.at(-1).pins.at(-1)))
  if(p[2]>=0&&!drag){g.beginPath();g.arc(p[0],p[1],11,0,TAU);g.strokeStyle='#fff1b4';g.lineWidth=1.6;g.stroke()}
 }
 if(drag?.type==='wire'||drag?.type==='ball'){
  let d=drag,p=d.pin?project(hook(d.pin)):[d.x,d.y-47]
  if(d.type==='ball'){line(...p.slice(0,2),d.x,d.y+4,'#ffe6ac',2);icon(d.i,d.x,d.y+4,30,d.photo)}
  else{
   let q=d.pins.length?project(hook(d.pins.at(-1))):[52,Y]
   let prev=q,n=Math.max(2,Math.round(D(q[0]-p[0],q[1]-p[1])/23))
   for(let j=1;j<=n;j++){
    let t=j/n,xx=q[0]+(p[0]-q[0])*t,yy=q[1]+(p[1]-q[1])*t+70*t*(1-t)
    line(prev[0],prev[1],xx,yy,'#be9957',2);prev=[xx,yy]
    let colors=palettes[d.tone],c=colors[j%colors.length];previewLight(xx,yy,c,3.6,j)
   }
  }
  halo(p[0],p[1],24,'#ffd882');circle(p[0],p[1],d.pin?8:4,d.pin?'#fff3b4':'white')
 }

 drawShelf()
 if(!coilScreen||!wide){
 for(let j=0;j<(drag?.type==='wire'?1:3);j++){
  g.beginPath();g.ellipse(48,Y+j*5-5,30-j*3,17,.17*j,0,TAU);g.strokeStyle='#aa7941';g.lineWidth=2;g.stroke()
 }
 for(let j=0;j<(drag?.type==='wire'?4:12);j++){
  let x=48+cos(j*2.4)*(24+j%3*3),y=Y+sin(j*2.4)*18+j%4*3,c=palettes[tone][j%palettes[tone].length]
  previewLight(x,y,c,3,j)
 }
 }
 g.fillStyle='#ffdfaa';g.textAlign='center';g.font='16px system-ui';g.fillText('灯串',53,849)

}
function refresh(){
 $('#points').textContent=places[city]+' · '+treeNames[style]
 $('#marks').replaceChildren();$('#actions').replaceChildren()
 $('#hint').textContent=fire?'双指缩放 · 拖动环顾房间':balls.length||wires.length?'拖动挂件换枝 · 拖到下方取下 · 轻点拨动':'左右转树 · 双指缩放 · 把球或灯串拖上树'
 if(fire){button('#actions','回到树前',reset,true);return}
 let undoBtn=button('#marks','↶',undo)
 if(undoBtn){
  undoBtn.setAttribute('aria-label','撤回')
  undoBtn.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 5 3 11l6 6M4 11h10q7 0 7 8"/></svg>'
 }
 button('#marks','看树',frameLiveTree)
 button('#marks','树形',pickTree)
 button('#marks','拍照',captureRoom)
 button('#marks','清空树饰',clearTreeOnly)
 if(reveal){$('#hint').textContent='轻点画面，收好礼物';return}
 if(selectedGuest){
  $('#hint').textContent='拖动人物带路 · 点沙发坐下'
  if(selectedGuest.kind<4)for(let [label,key] of [[selectedGuest.sit?'站起':'坐沙发','sofa'],['坐一起','group'],[selectedGuest.pose==='squat'?'站起':'蹲下',selectedGuest.pose==='squat'?'stand':'squat'],['坐地毯','ground'],['挥手','wave']])button('#actions',label,()=>changePose(key))
  button('#actions','换脸换装',()=>changePose('edit'))
  button('#actions','好',()=>{selectedGuest=null;refresh()},true);return
 }
 $('#hint').textContent=wide?'拖树篮移动 · 点人物安排动作 · 长按树顶亮灯':'拖空白转房间 · 下拉拨枝 · 长按树顶亮灯'
 button('#actions','人物',()=>guestMenu())
 button('#actions','照片',choosePhoto)
 button('#actions','礼物',newGift)

 button('#actions','一起玩',share,true)
}
function reset(){
 panX=0;selectedGuest=null;wide=false;yaw=orbit=shift=spin=0;pitch=.084;fire=false;focusTree();if(liveRoom)frameLiveTree();refresh()
}
function next(){flip(1)}
let lampPreview=null,lampSize=1,lampPower=1,burstAt=-10,dismiss=null
let outside=false
function beyond(e){
 let b=dlg.getBoundingClientRect()
 return e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)
}
function hideSheet(){if(dismiss)dismiss();else dlg.close()}
let sheetY=null
dlg.onpointerdown=e=>{outside=beyond(e);sheetY=!outside&&dlg.className==='lamps'&&e.target.tagName!=='INPUT'?e.clientY:null}
dlg.onpointerup=e=>{
 if((outside&&beyond(e))||(sheetY!==null&&e.clientY-sheetY>45)){e.preventDefault();hideSheet()}
 outside=false;sheetY=null
}
dlg.oncancel=e=>{e.preventDefault();hideSheet()}
// Same normalized branch references as the four-tier reference render.
const firReference=[[[0,1571,1,0.57],[1,1454,1,0.43],[2,1272,0.9038254527563446,0.64],[5,1208,0.7933125446055665,0.59],[4,1063,0.6477517392646935,0.41],[1,946,1,0.43],[0,632,1,0.57],[1,757,1,0.43],[2,366,1,0.64],[0,664,0.5057073868575821,0.57],[5,340,1,0.59],[1,360,0.8866253508197228,0.43],[2,293,0.8865542876449545,0.64],[0,24,1,0.57],[3,246,1,0.48]],[[[1519,1],[1519,0.8762669806248601],[1514,0.7764008281299165],[1365,1],[1365,0.08108250936641798],[1362,1],[1380,0.5329074029269786],[1384,1],[1385,1]],[[949,1],[948,1],[1020,1],[938,1],[1044,1],[1031,1],[1113,1],[1137,0.6769309506480342],[1139,1]],[[632,1],[853,0.8101315808872741],[849,0.3443819249855837],[651,1],[657,0.9120428235296555],[757,1],[756,0.8303036502171622],[670,0.987059880874871],[682,1]],[[246,1],[233,1],[340,1],[332,1],[352,0.5554576473822808],[347,1],[375,0.38640775270898503],[378,1],[290,1]]]]
function clearTreeOnly(){
 if(!balls.length&&!wires.length&&!lit&&!crown){toast('树上已没有挂饰');return}
 action(()=>{balls=[];wires=[];lit=false;crown=0;lampPreview=null})
 page=0;refresh();toast('树饰已清空，可撤回')
}
function strandSettings(){
 const last=wires.at(-1)
 return {tone:last?.tone??tone,kind:last?.kind??bulbStyle,size:last?.size??lampSize,power:last?.power??lampPower,gap:26,sag:.13}
}
function stageLights(withDecor,replace=false){
 const spec=replace?{tone:0,kind:0,size:1,power:1,gap:26,sag:.13}:strandSettings()
 const [pieces,rows]=firReference
 reset()
 // Preset coordinates are authored in the canonical 540 x 960 projection.
 const canonical=roaming
 roaming=false
 // Other tree silhouettes use their own branch IDs at corresponding screen heights.
 const pinFor=(p,j,k)=>style===0?p.slice():nearest(270+(k-4)*(.25*(58+j*38))*([1,.83,1.1,1.1,.66][style]),287+j*79+22*(1-((k-4)/4)**2)+(k-4)*(j%2?-5.5:5.5))
 action(()=>{
  if(replace){
   changeTree(0);balls=[];crown=0;page=0;lampPreview=null;lightLevel=1
  }
  wires=rows.map((row,j)=>({id:idOf(),...spec,pins:row.map((p,k)=>pinFor(p,j,k)).filter(Boolean)})).filter(w=>w.pins.length)
  if(withDecor&&!balls.length){
   const xy=[[245,257],[301,295],[207,333],[263,364],[345,387],[202,408],[270,423],[307,452],[401,487],[238,484],[181,535],[287,535],[363,559],[424,570],[270,586]]
   pieces.forEach(([i,index,t,size],j)=>{
    const [x,y]=xy[j],pin=style===0?[index,t]:nearest(270+(x-270)*([1,.83,1.1,1.1,.66][style]),y)
    if(pin&&!balls.some(b=>dist(hook(b.pin),hook(pin))<17))balls.push({i,id:idOf(),pin,size,angle:0,w:0,a:.015})
   })
   lit=true
  }
 })
 roaming=canonical; tone=spec.tone;bulbStyle=spec.kind;lampSize=spec.size;lampPower=spec.power;refresh()
}
function traceLamp(d,pin){
 if(!pin||d.pins.length>=80)return
 const pts=d.pins,p=hook(pin),q=pts.at(-1)
 if(!q){pts.push(pin);return}
 const [x,y]=project(p),[u,v]=project(hook(q)),scale=roaming?walkScale():1
 // Passing branches on the way up should not lay a vertical tail.
 if(!d.wire&&pts.length===1&&!d.started&&y<v&&Math.abs(x-u)<23*scale){
  pts[0]=pin;return
 }
 if(dist(hook(q),p)<57||D(x-u,y-v)<43*scale)return
 if(pts.length>Math.max(1,d.wire?.pins.length||0)&&dist(hook(pts.at(-2)),p)<30){pts.pop();return}
 d.started=true;pts.push(pin);navigator.vibrate?.(5)
}
let strandIndex=-1
function lights(index=-1){
 strandIndex=index
 ask('灯串',wires.length?'':'预览 · 从左下角拉灯上树')
 dlg.className='lamps'
 let w=wires[index]||wires.at(-1),type=w?.kind??bulbStyle,palette=w?.tone??tone,size=w?.size??lampSize,power=w?.power??lampPower
 if(palette===3)palette=1
 let sample=wires.length?wires:[{pins:Array.from({length:11},(_,i)=>nearest(175+19*i,394+31*sin(i*.39))).filter(Boolean)}]
 const changes={}
 function preview(){
  lampPreview=sample.map((w,i)=>index<0||index===i?{...w,...changes}:w)
 }
 function commit(){
  if(!lampPreview||!Object.keys(changes).length)return
  if(index<0){tone=palette;bulbStyle=type;lampPower=power;lampSize=size}
  if(wires.length)action(()=>wires=lampPreview)
 }
 function row(items,current,fn){
  let row=document.createElement('div');row.className='options';$('#panel').append(row)
  let nodes=items.map((label,v)=>{
   let b=document.createElement('button');b.textContent=label;b.className=v===current?'primary':''
   b.onclick=()=>{nodes.forEach(q=>q.className='');b.className='primary';fn(v);preview();commit()}
   row.append(b);return b
  })
 }
 if(wires.length){
  const bar=document.createElement('div');bar.className='options';$('#panel').append(bar)
  const switchTo=i=>{close();lights(i)}
  for(let [name,i] of [['‹',index<0?wires.length-1:(index+wires.length-1)%wires.length],[index<0?'全部灯串':`第 ${index+1} / ${wires.length} 串`,index<0?0:-1],['›',(index+1)%wires.length]]){
   let b=document.createElement('button');b.textContent=name;b.onclick=()=>switchTo(i);bar.append(b)
  }
 }
 row(['暖白' ,'缤纷','冰蓝'],palette,v=>changes.tone=palette=v)
 row(['圆灯','垂星','冰凌'],type,v=>changes.kind=type=v)
 function slider(label,value,min,max,fn){
  let box=document.createElement('div'),el=document.createElement('input')
  box.className='options';box.textContent=label;el.type='range';el.min=min;el.max=max;el.step=.05;el.value=value
  el.setAttribute('aria-label',label);el.onchange=commit;el.oninput=()=>{fn(+el.value);preview()};box.append(el);$('#panel').append(box)
 }
 slider('亮度',power,.1,2.5,v=>changes.power=power=v);slider('大小',size,.35,2.5,v=>changes.size=size=v);preview()
 function close(){strandIndex=-1;lampPreview=null;dismiss=null;dlg.close()}
 dismiss=()=>{commit();close();refresh()}
 if(index>=0){
  button('#buttons','删除这串',()=>{close();action(()=>wires.splice(index,1));refresh();toast('已删除，可撤回')})
  button('#buttons','全部灯串',()=>{close();lights()})
  button('#buttons','完成',dismiss,true)
  return
 }
 button('#buttons','经典灯光' ,()=>{
  palette=type=0;size=power=1;Object.assign(changes,{tone:0,kind:0,size,power});preview();commit();close();refresh()
 })
 button('#buttons',balls.length?'换成四层灯串':wires.length?'换成节日布置':'一键节日布置',()=>{
  close();stageLights(!balls.length)
 },true)
 if(balls.length>1)button('#buttons','整理挂饰',()=>{
  close()
  let moved=0;action(()=>{moved=tidyTree()});refresh()
  toast(moved?'已错开 '+moved+' 件挂饰，可撤回':'当前视角没有可错开的挂饰')
 })
 if(wires.length)button('#buttons','收回末串',()=>{close();action(()=>wires.pop());refresh()})
}
const places=['雪岭木屋','云端公寓','壁炉暖冬','海景平层','英式乡村','北欧极光屋','城市书阁','林间木屋'],views=[4,5,4,21,20,4,5,24]
const loadingImages=new Map()
function mediaImage(i){
 if(!loadingImages.has(i))loadingImages.set(i,load(art[i]).catch(()=>load(art[i])).catch(e=>{loadingImages.delete(i);throw e}))
 return loadingImages.get(i)
}
function changeRoom(i){
 if(!images[views[i]]||i===7&&!images[25]){
  const pending=[views[i],...(i===7?[25]:[])]
  toast('正在布置房间…')
  Promise.all(pending.map(async n=>images[n]=await mediaImage(n))).then(()=>{
   if(city===i){texture(1,images[views[i]]);if(i===7)texture(6,images[25])}
  }).catch(()=>toast('窗景未载入，请重新选择场景'))
 }
if(i===7||city===7)texture(6,images[i===7?25:22]||images[22]);city=i;rocker.splice(0,2,...({3:[-570,-262],4:[348,-325],5:[572,16],6:[-411,-110],7:[703,52]}[i]||[475,86]));texture(1,images[views[i]]||images[4]);room(i);upload(0)}
const treeNames=['经典冷杉','落地蓝杉','圆冠矮松','蓬松雪杉','修长云杉']
function pickTree(){
 ask('选择树形','');dlg.className='trees'
 treeNames.forEach((name,i)=>{
  const b=button('#panel',name,()=>{dlg.close();action(()=>changeTree(i));refresh()})
  b.setAttribute('aria-pressed',String(i===style))
  const h=treeHeights[i]/9,w=treeWidths[i]/11
  let d=''
  for(let k=0;k<8;k++){
   let t=(k+1)/8,x=w*(t+.035)*(1+[0,0,.39,.22,.08][i]*sin(t*Math.PI)),y=79-h+(.22+.78*t)*h
   d+='M30 '+(y-17)+' Q'+(30+x*.5)+' '+(y-3)+' '+(30+x)+' '+y+' Q30 '+(y+4)+' '+(30-x)+' '+y+' Q'+(30-x*.5)+' '+(y-3)+' 30 '+(y-17)
  }
  b.innerHTML='<svg viewBox="0 0 60 86" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>'+name
 })
}
function changeTree(i){
 if(i!==style){
  let old=paths,before=style
  pine(i);upload(1)
  function map(pin){
   let o=old[pin[0]],h=lerp(o.a,o.b,pin[1]),best=Infinity,res
   const ratio=treeWidths[i]/treeWidths[before],u=(h[1]-treeFeet[before])/(treeHeights[before]-treeFeet[before]-64)
   let target=[h[0]*ratio,treeFeet[i]+u*(height-treeFeet[i]-64),h[2]*ratio]
   paths.forEach((p,n)=>{let d=dist(target,lerp(p.a,p.b,pin[1]));if(d<best){best=d;res=[n,pin[1]]}})
   return res
  }
  for(let b of balls)b.pin=map(b.pin)
  for(let w of wires)w.pins=w.pins.map(map)
 }
 reset()
}
// Sofa values are world centres here. Seat offsets stay local to the sofa.
const roomPlans={
 1:[544,-374,470,-57,2,2],  // lounge at the city corner
 3:[520,18,467,333,3,2],   // ocean-facing open floor on the left
 4:[-513,-209,-339,98,1,0],
 5:[-488,130,-474,408,3,1],
 6:[470,-243,408,59,1,1],7:[-528,54,-434,385,3,0]
}
function layoutFor(i){
 const plan=roomPlans[i]
 if(!plan){restoreFurniture({});return}
 const [x,z,tx,tz,cloth,top]=plan
 couchX=x+281;couchZ=z+26;tableX=tx;tableZ=tz;fabric=cloth;finish=top
 if(Math.abs(treeX-x)<418&&Math.abs(treeZ-z)<292)couchX=treeX<0?786:-225
 if(D(treeX-tableX,treeZ-tableZ)<256){tableX=treeX<0?390:-390;tableZ=378}
}
$('#scene').onclick=()=>{
 if(!ready)return
 ask('换个地方过圣诞','');dlg.className='places'
 // Keep legacy room IDs readable for existing drafts and shared rooms.
 for(const i of [0,1,3,4,5,6,7]){
  const title=places[i]
  const card=button('#panel',title,()=>{action(()=>{if(i!==city){
   layoutFor(i)
  }
  changeRoom(i)});dlg.close();overview();roomArrival()})
  card.setAttribute('aria-pressed',String(i===(city===2?0:city)))
  card.style.backgroundImage='linear-gradient(transparent 28%,#100909da),url('+art[i===6?23:views[i]]+')'
 }
 button('#buttons','树形 · '+treeNames[style],()=>{dlg.close();pickTree()})
 button('#buttons','摆放树',()=>{dlg.close();sceneMove()})
 button('#buttons','重置整个房间',()=>{dlg.close();clearDecor()})
}
function clearDecor(){
 action(()=>{
  balls=[];wires=[];gifts=[];guests=guests.filter(ownedElsewhere);selectedGuest=null;openBox=reveal=null
  crown=0;lit=false;treeX=treeZ=0;restoreFurniture({});layoutFor(city);lampPreview=null
  tone=bulbStyle=page=0;lampSize=lampPower=1
 })
 reset();toast('已清空，可撤回')
}
$('#reset').onclick=reset
function photoMap(){
 let c=document.createElement('canvas');c.width=c.height=2048
 photoImages.forEach((im,i)=>c.getContext('2d').drawImage(im,i%4*512,Math.floor(i/4)*512,512,512))
 texture(3,c)
}
function choosePhoto(){if(!uploadBusy)photoMenu()}
$('#file').onchange=$('#camera').onchange=importPhotos
async function exportCopy(){
 try{
  if(!art[0].startsWith('/'))return sendFile(pack())
  toast('正在打包…')
  let embedded=await Promise.all(art.map(async url=>{
   if(!url)return null
   let r=await fetch(url)
   if(!r.ok)throw Error('media')
   let blob=await r.blob()
   return new Promise((ok,no)=>{let reader=new FileReader();reader.onerror=no;reader.onload=()=>ok(reader.result);reader.readAsDataURL(blob)})
  }))
  sendFile(pack(html.replace(JSON.stringify(art),()=>JSON.stringify(embedded))))
 }catch{toast('下载未完成，请重试')}
}
function pack(source=html){
 let used=[...new Set(balls.filter(b=>[8,18].includes(b.i)).map(b=>b.photo))]
 let data={style,city,couchX,couchZ,tableX,tableZ,fabric,finish,yaw,orbit,guests,gifts,treeX,treeZ,lit,crown,photos:used.map(i=>photos[i]),wires,balls:balls.map(({pin,i,angle,photo,size})=>({pin,i,angle,size,photo:used.indexOf(photo)})),sender,wish}
 let page=source.replace(/application\/json">[^<]*</,()=> 'application/json">'+encodeURIComponent(JSON.stringify(data))+'<')
 return new File([page],'Christmas-Relay.html',{type:'text/html'})
}
function share(){
 ask('一起过圣诞',roomId?'房间 '+roomCode(roomId)+' · 人物与装饰共享，视角各自控制。':'创建共享房间后，已挂照片、人物头像及后续操作都会保存到站点，拿到房间码或链接的人能查看和共同编辑。也可以只保存贺卡。')
 if(location.protocol.startsWith('http'))button('#buttons',roomId?'邀请朋友':'创建共享房间',invite,true)
 if(location.protocol.startsWith('http')){
  button('#buttons','输入房间码',joinByCode)
  if(roomId)button('#buttons','回我的单人草稿',()=>goRoom(''))
 }
 let f=field('署名（可选）',sender,18),w=field('写一句祝福（可选）',wish,72)
 f.oninput=w.oninput=()=>{sender=f.value;wish=w.value}
 button('#buttons','下载副本',()=>{sender=f.value;wish=w.value;dlg.close();exportCopy()},true)
 button('#buttons','存贺卡',()=>{sender=f.value;wish=w.value;dlg.close();card()})
 button('#buttons','返回',()=>dlg.close())
}
function begin(x,y){
 if(reveal){reveal=openBox=null;refresh();return}
 originState=snapshot()
 spin=0;musicOn()
 drag={x,y,x0:x,y0:y,type:'orbit',born:now,moved:false,vx:0}
 if(fire)return
 let top=project([0,height+23,0])
 if(D(x-top[0],y-top[1])<38){drag.type='top';starTime=now;return}
 if(!selectedGuest&&treeBase.length&&(D((x-treeBase[0])*.56,y-treeBase[1])<31||Math.abs(x-clamp(treeBase[0],28,512))<28&&Math.abs(y-treeBase[1]-22)<20&&treeBase[1]<687)){
  drag.type='root';drag.tx=treeX;drag.tz=treeZ
  let foot=project([0,7,0]);drag.grab=[foot[0]-x,foot[1]-y];return
 }
 let gift=giftHits.slice().reverse().find(t=>D(x-t.x,y-t.y)<t.r&&y<726)
 if(gift){Object.assign(drag,{type:'gift',b:gift.b,oldX:gift.b.x,oldZ:gift.b.z});return}
 if(!selectedGuest&&((x<116&&y>696&&y<887)||(y>726&&y<864))){
  if(x<86){
   if(wires.length>=24){toast('先收回一串灯');drag=null;return}
   Object.assign(drag,{type:'wire',pins:[],...strandSettings()})
  }else if(x<155||x>=465){flip(x<155?-1:1);drag=null}
  else{
   let {i,photo,add}=slot(x<251?0:x<363?1:2)
   if(add||i==null){drag=null;choosePhoto();return}
   if(balls.length>=48){drag=null;toast('先取下一件挂饰');return}
   if(photo>=0)activePhoto=photo
   Object.assign(drag,{type:'ball',i,photo})
  }
  return
 }
 let person=personAt(x,y)
 if(person){drag.type='person';gripPerson(drag,person);return}
 let [rx,ry,,rk]=world([rocker[0],118,rocker[1]-76])
 if(city>=3&&rk>0&&Math.abs(rx-x)<92*rk&&Math.abs(ry-y)<126*rk){
  drag.type='rock';return
 }
 if(selectedGuest){
  let [sx,sy,,k]=world([-287+sofaShift(),115,couchZ-36])
  if(selectedGuest.kind<4&&Math.abs(x-sx)<190*k&&Math.abs(y-sy)<88*k){drag.type='sofa';return}
  drag.type='walk';return
 }
 let w=wires.at(-1)
 if(w){let [X,Y,Z]=project(onSurface(w.pins.at(-1)))
  if(Z>=0&&D(X-x,Y-y)<28){Object.assign(drag,{type:'wire',wire:w,pins:w.pins.slice(),tone:w.tone,kind:w.kind,gap:w.gap,sag:w.sag,size:w.size,power:w.power});return}}
 let target,score=Infinity
 for(let b of balls)if(b.c){
  let [X,Y,Z,K]=project(b.c),d=D(X-x,Y-y)
  if(Z> -10&&d<Math.max(26,K*26)&&d-Z*.08<score){score=d-Z*.08;target=b}
 }
 if(target){Object.assign(drag,{type:'ball',old:target,born:now,i:target.i,photo:target.photo,pin:target.pin});return}
 let [a,b]=project([0,height,0]),[,foot,,k]=project([0,0,0])
 if(y>b&&y<foot&&Math.abs(x-a)<k*(18+Math.max(...limbs.map(l=>l.R))*((y-b)/(foot-b))**.78))drag.type='tree'
 else if(wide)Object.assign(drag,furnitureAt(x,y)||{})
}
function move(x,y){
 let d=drag;if(!d||d.type==='pinch')return
 let dx=x-d.x,dy=y-d.y;d.vx=.54*d.vx+.46*dx;d.x=x;d.y=y
 if(!d.moved&&D(x-d.x0,y-d.y0)>6){
  // A quick sideways stroke crosses decorations. Hold first to relocate one.
  if(d.old&&now-d.born<.24&&Math.abs(x-d.x0)>1.2*Math.abs(y-d.y0)){
   d.type='tree';d.old=d.wire=d.pin=null;dx=x-d.x0;d.turned=true
  }
  d.moved=true
 }
 if(d.type==='furniture'){if(d.moved)placeFurniture(d,x,y);return}
 if(d.type==='root'){placeRoomTree(...floorPoint(x+d.grab[0],y+d.grab[1],true));return}
 if(d.type==='gift'){
  if(!d.mode&&d.moved)d.mode=(y<d.y0&&Math.abs(x-d.x0)<(d.y0-y)*.75)?'lift':'move'
  if(d.mode==='lift')openBox={id:d.b.id,lift:clamp((d.y0-y)/86,0,1)}
  else if(d.mode==='move')liftParcel(d.b,...surfaceTarget(x,y+22))
  return
 }
 if(d.type==='person'&&d.moved){guidePerson(d);return}
 if(d.type==='top'||d.type==='person')return
 if(d.type==='tree'&&!d.branch&&Math.abs(y-d.y0)>8&&Math.abs(y-d.y0)>Math.abs(x-d.x0)*1.25&&!d.turned)grabBranch(d)
 if(d.branch){tug(d);return}
 if(d.type==='tree'&&d.moved)d.turned=true
 if(d.type==='rock'&&d.moved)d.type='orbit'
 if(d.type==='walk'&&d.moved)d.type='orbit'
 if(d.type==='tree'||d.type==='orbit'){
  let turn=dx*.008*1040/zoom
  if(d.type==='tree')yaw+=turn
  else{
   // Carry the tree with the room, preserving its independent rotation.
   let angle=-dx*2.64/zoom,rel=yaw-orbit
   orbit=Math.atan2(sin(orbit+angle),cos(orbit+angle));yaw=rel+orbit
   turn=0
  }
  if(d.type==='orbit'){cy=clamp(cy+dy*1080/zoom,50,645)}
  if(turn)for(let b of balls)b.w=clamp(b.w-turn*2*cos(yaw-b.angle),-4,4)
  return
 }
 d.pin=nearest(x,y-(d.wire?0:47),d.type)
 
 if(d.type==='wire')traceLamp(d,d.pin)
}
function end(cancel=false){
 if(!cancel&&drag&&['tree','orbit','pinch'].includes(drag.type))saveDraft()
 let old=originState;originState=null
 if(drag?.type==='rock'){
  drag=null;chairAt=now
  let b=selectedGuest?.kind<4?selectedGuest:guests.find(g=>g.kind<4&&!g.sit)
  if(!cancel&&b){
   sitInRocker(b)
   record(old)
  }
  return
 }
 if(drag?.type==='furniture'){
  let d=drag;drag=null
  if(cancel){if(old)install(old);return}
  if(!d.moved){if(d.key==='table')finish=(finish+1)%3;else fabric=(fabric+1)%4}
  record(old);return
 }
 if(drag&&['top','root' ,'person','walk','gift','sofa'].includes(drag.type)){
  let d=drag;drag=null
  if(cancel){
   if(d.type==='person')releasePerson(d,true)
   if(d.type==='root'){treeX=d.tx;treeZ=d.tz}
   if(d.type==='gift'){dropParcel(d.b);d.b.x=d.oldX;d.b.z=d.oldZ;openBox=null}
   return
  }
  if(d.type==='root'&&d.moved){
   const [u,v]=project([0,30,0])
   if(u<35||u>505||v>685||treeZ< -275&&Math.abs(orbit)<.15){
    panX=0;wide=true;frameRoom();refresh()
   }
  }
  if(d.type==='root')for(let b of gifts)if(!canPlace(b,b.x,b.z))parkBox(b,b.x,b.z)
  if(d.type==='top'){
   if(!d.fired&&!d.moved){crown=(crown+1)%3;record(old);navigator.vibrate?.(8)}
   return
  }
  if(d.type==='person'){selectedGuest=d.moved?null:d.b;releasePerson(d);refresh()}
  if(d.type==='sofa'&&selectedGuest&&!d.moved&&!selectedGuest.sit)seatGuest(selectedGuest)
  if(d.type==='walk'&&selectedGuest){if(d.y>390)walkTo(selectedGuest,...floorPoint(d.x,d.y));else{selectedGuest=null;refresh()}}
  if(d.type==='gift'){dropParcel(d.b);if(d.mode==='lift'&&openBox?.lift>.58){openGift(d.b);refresh()}else{openBox=null;if(!d.moved)toast('向上拉开盒盖 · 横拖移动')}}
  record(old);return
 }
 finishDrag(cancel)
 if(!cancel)record(old)
}
function finishDrag(cancel=false){
 let d=drag;drag=null
 if(d?.type==='tree'&&(d.branch||!d.moved)){releaseTwig(d,cancel);return}
 if(!d||cancel)return
 if(d.type==='tree')spin=clamp(d.vx*.165,-2.9,2.9)
 if(d.type==='ball'){
  if(d.old&&!d.moved){d.old.w=3;d.old.size=(d.old.size||.55)<.48?.59:(d.old.size||.55)<.68?.77:.37;chime(.4);toast('轻点切换大、中、小');return}
  if(d.old&&d.y>714){balls.splice(balls.indexOf(d.old),1);refresh();return}
  if(!d.pin){toast('把挂环拖到松枝上再松手');return}
  d.pin=spacedHook({pin:d.pin,i:d.i,angle:yaw,size:d.old?.size||([8,18].includes(d.i)?.77:.55)},balls.filter(o=>o!==d.old),37)
  if(balls.some(b=>b!==d.old&&dist(hook(b.pin),hook(d.pin))<24)){toast('这里已有挂饰，试试旁边的枝条');return}
  let b={id:d.old?.id,size:d.old?.size||([8,18].includes(d.i)?.77:[.57,.43,.64,.48,.41,.59][d.i%6]),pin:d.pin,i:d.i,angle:yaw,a:clamp(d.vx*.018,-.66,.66),w:d.vx<0?-3:3,photo:d.photo}
  if(d.old)balls.splice(balls.indexOf(d.old),1)
  balls.push(b);let l=limbs[paths[d.pin[0]].id];l.speed+=65;l.v+=39
  chime(.8);navigator.vibrate?.(12)
 }
 if(d.type==='wire'){
  if(d.wire){
   if(!d.moved){lights(wires.indexOf(d.wire));return}
   d.pins=finishStrand(d);commitExtension(d,false);refresh();return
  }
  traceLamp(d,d.pin)
  if(!d.pins.length){if(!d.moved)lights();else toast('沿着松枝拉灯串');return}
  wires.push({id:d.wire?.id,tone:d.tone,kind:d.kind,gap:d.gap,sag:d.sag,size:d.size,power:d.power,pins:d.pins});chime(.47);navigator.vibrate?.(8)
 }
 refresh()
}
function boundView(){
 if(wide&&zoom<1000){shift=clamp(shift,-200,200);cy=clamp(cy,155,455);return}
 if(fire){cy=clamp(cy,90,430);shift=clamp(shift,-1.1*zoom,0);return}
 const pad=Math.max(0,(zoom-1030)*.14)
 let center=-offset()[0]*zoom/(1080-offset()[1]);shift=clamp(shift,center-pad,center+pad)
 const mid=height*.5+21-offset()[1]*.084,reach=28+Math.max(0,zoom-985)*.13
 cy=clamp(cy,mid-reach,mid+reach)
}
let touches=new Map()
function cancelGesture(){touches.clear();end(true);spin=0}
function guard(e){if(!dlg.open&&e.cancelable)e.preventDefault()}
for(let name of ['touchstart','touchmove','gesturestart','gesturechange','gestureend','contextmenu','dragstart'])
 canvas.addEventListener(name,guard,{passive:false})
document.addEventListener('touchmove',guard,{passive:false,capture:true})
document.addEventListener('visibilitychange',cancelGesture)
window.addEventListener('blur',cancelGesture)
function xy(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*540/r.width,(e.clientY-r.top)*960/r.height]}
function pinch(){
 if(drag?.branch)releaseTwig(drag,true)
 if(drag?.type==='person')releasePerson(drag,true)
 let [a,b]=touches.values(),p=lerp(a,b,.5),l=dist(a,b)
 if(drag?.type==='pinch'){
  let k=clamp(zoom*l/drag.l,wide?510:680,2530)/zoom
  panX=clamp(panX-(p[0]-drag.p[0])*1080/zoom,-545,545)
  shift=clamp(drag.p[0]-270-(drag.p[0]-270-shift)*k,-750,750);zoom*=k
  cy=clamp(cy+(p[1]-430-(drag.p[1]-430)*k)*1080/zoom,50,645)
 }
 boundView();drag={type:'pinch',p,l:Math.max(1,l)}
}
canvas.onpointerdown=e=>{
 if(nativePointer(e))return
 if(roaming)return walkDown(e)
 if(!ready||dlg.open||uploadBusy||failedRoom)return
 guard(e)
 if(touches.size&&(['root','gift','wire','ball','person','top','furniture'].includes(drag?.type)||!drag||touches.size>=2))return
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,xy(e))
 if(touches.size===1)begin(...xy(e));else pinch()
}
canvas.onpointermove=e=>{
 if(nativePointer(e))return
 if(roaming)return walkMove(e)
 if(!touches.has(e.pointerId))return
 guard(e)
 touches.set(e.pointerId,xy(e))
 if(touches.size>1)pinch();else move(...xy(e))
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(nativePointer(e))return
 if(roaming)return walkUp(e)
 if(!touches.delete(e.pointerId))return
 if(e.type!=='pointerup'){cancelGesture();return}
 if(!touches.size)end()
}
canvas.onwheel=e=>{e.preventDefault();if(roaming){userZoom(Math.exp(-e.deltaY*.0015));return}let [x,y]=xy(e),z=clamp(zoom*Math.exp(-e.deltaY*.001),700,2530)
 shift=clamp(x-270-(x-270-shift)*z/zoom,-750,750);cy=clamp(cy+(y-430)*(1-z/zoom)*1080/z,50,645);zoom=z;boundView()}
function frame(t){
 now=t/1000;
 let held=roaming?[...fingers.values()].find(f=>!f.used&&f.ball&&!f.moved&&[8,18].includes(f.ball.i)&&now-f.born>.55):null
 if(held||drag?.old&&!drag.moved&&[8,18].includes(drag.i)&&now-drag.born>.55){
  let n=held?held.ball.photo:drag.photo;if(held)held.used=true;else cancelGesture();ask('照片细节','')
  let im=document.createElement('img');im.src=photos[n];im.style='display:block;width:100%;max-height:54dvh;object-fit:contain;margin-bottom:14px;border-radius:14px';$('#panel').append(im)
  button('#buttons','抠图',()=>rework(n),true);button('#buttons','收起',()=>dlg.close())
 }
 if(drag?.type==='tree'&&!drag.moved&&!drag.branch&&now-drag.born>.26)grabBranch(drag)
 if(drag?.type==='top'&&!drag.fired&&!drag.moved&&now-starTime>.76){
  burstAt=now;drag.fired=true;lit=!lit;record(originState);originState=null;chime();navigator.vibrate?.(22);toast(lit?'圣诞快乐，灯亮了':'恢复暮色')
 }
 let dt=Math.min(.06,now-last);last=now
 lightLevel=clamp(lightLevel+(lit?1:-1)*dt/1.08,0,1)
 if(roaming)walkStep(dt)
 while(dt>0){let h=Math.min(.009,dt);step(h);dt-=h}
 if(now>toastUntil&&toastUntil){$('#toast').replaceChildren();toastUntil=0}
 if(roaming)walkDraw();else draw();requestAnimationFrame(frame)
}
async function start(){
 let data=JSON.parse(decodeURIComponent($('#parcel').textContent))
 const first=data?.city??0,needed=[1,4,6,7,13,14,16,17,18,19,22,26,27,views[first],...(first===7?[25]:[])]
 images=await Promise.all(art.map((s,i)=>s&&!s.endsWith('.mp3')&&![2,3,9,10].includes(i)&&(!s.startsWith('/')||needed.includes(i))?mediaImage(i):null))
 if(typeof rigUrls!=='undefined')await Promise.all(rigUrls.map(async(url,i)=>{
  for(let attempt=0;attempt<2;attempt++){
   try{
    const r=await fetch(url)
    if(!r.ok)throw Error('角色资源')
    const bytes=new Uint8Array(await r.arrayBuffer())
    if(bytes.length<300000)throw Error('角色模型不完整')
    humanData[i]=bytes;return
   }catch(err){if(attempt)throw err}
  }
 }))
 sheet=images[1];$('#mist').style.backgroundImage='url('+art[0]+')'
 texture(6,images[22]);texture(15,images[26]);texture(12,images[17]);loadBody();texture(8,images[27]);texture(9,images[19]);texture(10,images[13]);texture(11,images[14]);prepareCast();images[16]=cropSheet(images[16],1,0,true);texture(7,images[16]);texture(5,images[7]);texture(0,images[6]);texture(2,sheet);texture(3,sheet);changeRoom(data?.city??0);pine(data?.style||0);upload(1);reset()
 if(data){
  restoreFurniture(data);photos=data.photos;photoImages=await Promise.all(photos.map(load));if(photos.length){photoMap();activePhoto=0}
  treeX=data.treeX||0;treeZ=data.treeZ||0;lit=!!data.lit;crown=data.crown||0;gifts=data.gifts||[];guests=data.guests||[];if(guests.length||gifts.length)overview();await prep({guests,balls:[]});balls=data.balls.map(b=>({...b,a:0,w:0}));wires=data.wires;sender=data.sender;wish=data.wish;yaw=data.yaw;orbit=data.orbit||0
  if(sender||wish){ask((sender||'朋友')+' 送来一棵圣诞树',wish);button('#buttons','接着装饰',()=>dlg.close(),true)}
 }
 await Promise.all([resumeDraft(data),playAccess()])
 ready=true;refresh();resumeActor()
 requestAnimationFrame(t=>{
  try{startRoom();if(!data&&!roomId&&treeX===0&&treeZ===0)roomArrival();frame(t);if(!gl.isContextLost?.())$('#boot').style.display='none'}catch(e){bootError(e)}
 })
}
start().catch(bootError)

// Snapshot the live lens before gesture guides, names and selection controls.
let capturingRoom=false
$('#roomShutter').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols['拍照']+'"/></svg>'
$('#roomShutter').onclick=()=>{lastTap=null;captureRoom()}
function captureRoom(){
 if(capturingRoom||dlg.open||!ready)return
 if(!roaming||drag||fingers.size){toast('请先松开手指再拍照');return}
 capturingRoom=true
 try{
  walkDraw(true)
  canvas.toBlob(blob=>{
   capturingRoom=false
   if(!blob){toast('未能保存照片，请重试');return}
   if(dlg.open)return
   const file=new File([blob],'枝上星光-'+Date.now()+'.jpg',{type:'image/jpeg'})
   const img=document.createElement('img')
   // Use an ordinary JPEG image for the native photo callout in WebKit.
   const reader=new FileReader()
   reader.onload=()=>{img.src=reader.result}
   reader.onerror=()=>{img.src=URL.createObjectURL(file)}
   reader.readAsDataURL(file)
   img.alt='房间快照'
   const download=()=>save(file,file.name)
   // Keep the OS image menu when available. In embedded viewers that omit
   // it, finish a stationary press on release, within the user's gesture.
   let held=null
   const cancelHold=()=>{held=null}
   img.onpointerdown=e=>{
    if(e.button!==0||e.isPrimary===false){cancelHold();return}
    held={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
   }
   img.onpointermove=e=>{
    if(held&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>10)cancelHold()
   }
   img.onpointerleave=img.onpointercancel=img.oncontextmenu=cancelHold
   img.onpointerup=e=>{
    const start=held
    cancelHold()
    if(start&&e.pointerId===start.id&&e.timeStamp-start.time>=450&&
       Math.hypot(e.clientX-start.x,e.clientY-start.y)<=10&&dlg.open)download()
   }
   dlg.addEventListener('close',()=>{
    cancelHold()
    if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src)
   },{once:true})
   ask('房间快照','长按照片保存，或轻点「下载照片」')
   dlg.className='snapshot'
   $('#panel').append(img)
   button('#buttons','返回',()=>dlg.close())
   button('#buttons','下载照片',download,true)
   if(navigator.canShare?.({files:[file]}))button('#buttons','分享',()=>sendFile(file))
  },'image/jpeg',.97)
 }catch(e){capturingRoom=false;toast('未能拍照，请重试')}
}
