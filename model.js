const sum=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,t)=>a.map(v=>v*t),lerp=(a,b,t)=>sum(mul(a,1-t),mul(b,t)),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
let buffer=new Float32Array(10000000),count=0,idx=-2,F=0
const gold=[.98,.7,.29],dark=[.112,.07,.046],white=[1,1,1],amber=[1,.65,.18]
function vertex(p,c,m,u=0,v=0,f=F){
 if(count+11>buffer.length)throw Error('geometry')
 buffer[count++]=p[0];buffer[count++]=p[1];buffer[count++]=p[2];buffer[count++]=idx;buffer[count++]=f;buffer[count++]=c[0];buffer[count++]=c[1];buffer[count++]=c[2];buffer[count++]=m;buffer[count++]=u;buffer[count++]=v
}
function quad(a,b,c,d,color,m=0,w=1,h=1,f=F,ff=F){
 vertex(a,color,m,0,0,f);vertex(b,color,m,w,0,f);vertex(c,color,m,w,h,ff)
 vertex(a,color,m,0,0,f);vertex(c,color,m,w,h,ff);vertex(d,color,m,0,h,ff)
}
function box(x,y,z,w,h,d,color,m=17){
 let p=[x,y,z],a=[w,h,d]
 for(let k=0;k<3;k++)for(let l of [-1,1]){
  let j=k===0?2:0,v=k===1?2:1
  function point(u,t){let q=p.slice();q[k]+=l*a[k]/2;q[j]+=u*a[j]/2;q[v]-=t*a[v]/2;return q}
  quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),mul(color,(k===1?1.06:k===0?.73:.94)*(l===1?1:.85)),m)
 }
}
function tube(a,b,r,s,color,m=0,n=7,f=F,ff=F){
 let axis=sum(b,mul(a,-1)),l=Math.hypot(...axis)||1
 let [x,y,z]=mul(axis,1/l),r0=Math.hypot(x,z)||1
 let U=x||z?[z/r0,0,-x/r0]:[1,0,0],V=x||z?[-x*y/r0,r0,-z*y/r0]:[0,0,1]
 function edge(p,r,i){return sum(p,sum(mul(U,r*Math.cos(TAU*i/n)),mul(V,r*Math.sin(TAU*i/n))))}
 for(let i=0;i<n;i++)quad(edge(a,r,i),edge(a,r,i+1),edge(b,s,i+1),edge(b,s,i),mul(color,.79+.21*Math.sin(i/n*TAU)),m,1,1,f,ff)
}
// Only the architecture and integral fixtures change size. People, movable
// furniture, gifts and the tree keep their common metre scale.
const shellSizes=[[1,1,1],[.9,.9,.87],[1,1,1],[1,1,1],[.92,.89,1],[1,1,1],[.79,.76,.77],[.84,.81,1]]
function fitArchitecture(from,i){
 const [sx,sz,sy]=shellSizes[i]
 if(sx===1&&sz===1&&sy===1)return
 for(let j=from;j<count;j+=11){
  buffer[j]*=sx;buffer[j+2]*=sz
  // Keep the entry opening tall enough to walk through.
  if(buffer[j+1]>600)buffer[j+1]=600+(buffer[j+1]-600)*sy
 }
}
function room(city){tourRoom(city);decorateHome(city);winterHome(city);windowFurniture(city);fitArchitecture(0,city);readingCorner(city)}
let limbs=[],paths=[],tips=[],height=560,style=0
const treeHeights=[560,649,462,598,626],treeWidths=[232,207,222,257,161],treeFeet=[128,66,114,94,82]
function pine(type){
 pull=echo=null;style=type;count=0;idx=-1;F=0;paths=[];limbs=[];tips=[]
 let seed=9314+type*31,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 height=treeHeights[type]
 const levels=[13,14,10,14,13][type],maxR=treeWidths[type]
 // A low willow collar, closed over a recessed, dark stand.
 const floorTree=type===1||type===4
 if(!floorTree){
 const willow=[.40,.251,.14]
 tube([0,1,0],[0,65,0],65,77,willow,21,80)
 tube([0,64,0],[0,65,0],77,1,[.07,.041,.021],0,80)
 for(let [h,r] of [[8,67],[12,68],[59,76],[64,77]]){
  tube([0,h-2,0],[0,h,0],r,r+1.9,willow,21,80)
  tube([0,h,0],[0,h+2,0],r+1.9,r,willow,21,80)
 }
 }
 tube([0,floorTree?0:50,0],[0,height+6,0],14,1.1,[.097,.056,.031],0,10)
 // The skeleton and needle layer have separate seeds. Saved ornaments reference
 // the original 19 load-bearing spans per limb, independent of the foliage.
 let state=17221+type,noise=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 function sprig(a,b,s,e,wide,needles){
  if(idx>=0)(limbs[idx].twigs??=[]).push({a,b,f:s*s,g:e*e})
  for(let j=0;j<needles*6;j++)rnd()
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz)||.01,L=Math.hypot(h,dy)
  let X=dx/h,Z=dz/h,Y=dy/L,H=h/L
  let shoot=wide<1.8
  tube(a,b,wide*(shoot?.48:.72),shoot?.21:wide*.47,[.235,.138,.079],0,shoot?3:5,s*s,e*e)
  // Golden-angle phyllotaxis. Needles curl towards the upper side of each twig.
  let N=Math.ceil(L*(shoot?1.43:.73)*(type===3?.74:1)),phase=noise()*TAU
  let hue=noise(),vigor=.83+.34*noise()
  let base=[.193,.266,.111]
  for(let j=0;j<N;j++){
   let t=(j+.9*noise())/N,u=s*s+(e*e-s*s)*t,theta=j*2.39996+phase
   let c=Math.cos(theta),sn=Math.sin(theta),v=.55*sn+.32
   let length=(6.6+noise()*5.6)*vigor*(1-.27*t),along=length*(.49+.54*t+.24*noise())
   let px=a[0]+dx*t,py=a[1]+dy*t,pz=a[2]+dz*t
   let rad=length*(1-.44*t),forward=along*H-v*Y*rad
   let tx=px+X*forward+Z*c*rad,ty=py+along*Y+v*H*rad,tz=pz+Z*forward-X*c*rad
   let w=(.82+.55*noise())*(type===3?1.12:1),wx=(-Z*sn-X*c*Y)*w,wy=c*H*w,wz=(X*sn-Z*c*Y)*w
   let gain=(.56+noise()*.54)*(.70+.47*e)*(.94+.25*sn)
   let col=[(base[0]+.049*hue)*gain,base[1]*gain,(base[2]+.031*(1-hue))*gain]
   vertex([px-wx,py-wy,pz-wz],mul(col,.63),1,theta,0,u)
   vertex([px+wx,py+wy,pz+wz],mul(col,.92),1,theta,0,u)
   vertex([tx,ty,tz],mul(col,1.31),1,theta,1,u)
  }
 }
 for(let i=0;i<levels;i++){
  let frac=i/(levels-1),num=Math.round(8-3*frac)
  for(let j=0;j<num;j++){
   const ang=(j+.15*rnd())*TAU/num+i*2.41,dx=Math.sin(ang),dz=Math.cos(ang)
   let R=maxR*(.81+.31*rnd())*(1-.89*frac),y=treeFeet[type]+(height-treeFeet[type]-64)*frac+24*(rnd()-.5)
   if(type===2)R*=1+.39*Math.sin(frac*Math.PI)
   if(type===3)R*=1+.22*Math.sin(frac*Math.PI)
   if(type===4)R*=1-.13*Math.cos(frac*6.28)
   idx=limbs.length;limbs.push({bend:0,speed:0,sway:0,v:0,R,load:0})
   // Keep the random stream and branch indices for existing saved decorations.
   const tier=.5+.5*Math.cos(i*2.83),reach=R*(.91+.18*tier+.08*Math.sin(idx*8.1))+(type===1?25:15)*Math.sin(Math.PI*frac)**.65
   function point(t){
    const drift=Math.sin(idx*17.8)*t*t*reach*.09
    let rise=(7+frac*10+8*Math.sin(idx*15))*t-(15+5*tier)*Math.sin(t*3.14)*R/199
    return [dx*reach*t+dz*drift,y+rise+5*t*Math.sin(idx*9),dz*reach*t-dx*drift]
   }
   // Soft, upswept shoots. Retain the original seed and saved branch indices.
   const tip=point(1),fork=point(.79)
   // A longer tapering leader extends beyond each side fan.
   let leader=sum(tip,[dx*14,5+4*noise(),dz*14])
   sprig(tip,leader,1,1,1.05,0)
   tube(leader,sum(leader,[dx*3,1.7,dz*3]),1.18,.33,[.44,.237,.096],0,5,1,1)
   for(let side of [-1,1]){
    let w=6+.034*R,d=9+6*Math.sin(idx*17+side)
    sprig(fork,sum(tip,[dx*d+dz*w*side,1+d*.48,dz*d-dx*w*side]),.79,1,1,0)
   }
   if(frac>.48){
    // Secondary growth screens the trunk, without changing existing pin IDs.
    for(let dir of [-1,1]){
     const r=reach*.54+11,a=ang+.58*dir
     sprig(point(.07),[Math.sin(a)*r,y+16+8*Math.sin(idx*7+dir),Math.cos(a)*r],.07,.55,1,0)
    }
   }
   // Overlapping inner fans below each whorl, with no change to hook IDs,
   // branch lengths, or the random sequence for the original needle layer.
   if(frac<.87){
    const save=state
    for(let sign of [-1,1]){
     let angle=ang+sign*.29,ux=Math.sin(angle),uz=Math.cos(angle)
     let foot=point(.14),len=reach*(.53+.14*noise())
     let end=sum(foot,[ux*len,-14-13*noise(),uz*len])
     sprig(foot,end,.14,.71,1.27,0)
     for(let k=0;k<4;k++){
      let t=.26+.15*k,stem=lerp(foot,end,t),turn=angle+(k%2?.68:-.68)
      let l=8+len*(.32-.034*k)
      sprig(stem,sum(stem,[l*Math.sin(turn),4+11*noise(),l*Math.cos(turn)]),.14+.57*t,.72,1,0)
     }
    }
    state=save
   }
   let prev=point(0)
   for(let n=1;n<=6;n++){
    let a=(n-1)/6,b=n/6,next=point(b)
    sprig(prev,next,a,b,4-2*b,Math.ceil(R*.24))
    paths.push({id:idx,a:prev,b:next,s:a,e:b});prev=next
   }
   for(let k=0;k<13;k++){
    let t=.145+k*.064,h=(k%2?1:-1)*(.48+rnd()*.52),len=(1.04-t)*R*.42+15
    let a=point(t),b=sum(a,[Math.sin(ang+h)*len,len*(-.18+rnd()*.53),Math.cos(ang+h)*len]),e=Math.min(1,t+len/R*.76)
    sprig(a,b,t,e,1.65,Math.round(len*2.04))
    paths.push({id:idx,a,b,s:t,e})
    if(k%3===0)tips.push(paths.length-1)
    // Flattened fans split left and right off secondary twigs.
    for(let side of [-1,1]){
     const v=.35+noise()*.31,m=lerp(a,b,v),r=len*(.34+.21*noise())+6
     const phi=ang+h*.78+side*(.46+noise()*.41)
     const tip=sum(m,[Math.sin(phi)*r,3+r*(noise()*.38-.09),Math.cos(phi)*r])
     sprig(m,tip,Math.sqrt(t*t+(e*e-t*t)*v),e,.85,0)
    }
    if(len>39){
     let m=lerp(a,b,.51)
     sprig(m,sum(m,[dx*len*.4,9,dz*len*.4]),Math.sqrt(t*t*.49+e*e*.51),e,1,35)
    }
   }
  }
 }
 idx=-1
 sprig([0,height-49,0],[0,height+4,.1],.66,1,1.5,0)
 for(let j=0;j<13;j++){let a=j*2.4; sprig([0,height-47,0],[(9+j)*Math.sin(a),height-16-rnd()*28,(9+j)*Math.cos(a)],.52,.84,1,120)}
 bakeFir()
}

// Accumulate botanical density from the rest mesh, using one sample per
// needle and woody triangle. Lighting rays query this field in tree space.
const canopy=new Uint8Array(64**3)
function bakeFir(){
 canopy.fill(0)
 for(let i=0;i<count;i+=33){
  if(buffer[i+8]!==1&&buffer[i+8]!==0)continue
  let x=32+Math.floor((buffer[i]+buffer[i+22])/24)
  let y=Math.floor((buffer[i+1]+buffer[i+23])/24)
  let z=32+Math.floor((buffer[i+2]+buffer[i+24])/24)
  if(x<0||x>=64||y<0||y>=64||z<0||z>=64)continue
  let k=x+64*y+4096*z
  canopy[k]=Math.min(255,canopy[k]+(buffer[i+8]===1?11:16))
 }
}
