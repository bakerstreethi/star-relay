// Temporary forces act on the same limb used by mesh vertices, hooks and bulbs.
let pull=null,echo=null
function pluck(pin){
 if(!pin)return
 echo={p:hook(pin),at:now}
 const l=limbs[paths[pin[0]].id]
 l.speed+=pull?-78:163;l.v+=pull?-58:73
 for(const b of balls)if(paths[b.pin[0]].id===paths[pin[0]].id)b.w+=2.8
 navigator.vibrate?.(8)
}
function grabBranch(f){
 const pin=nearest(f.x0,f.y0)
 if(!pin)return false
 const l=limbs[paths[pin[0]].id]
 pull={pin,l,bend:l.bend,sway:l.sway,scale:Math.max(.28,project(hook(pin))[3])}
 f.branch=pin
 return true
}
function tug(f){
 if(!pull||pull.pin!==f.branch)return
 const d=pull
 d.dy=clamp((f.y-f.y0)/d.scale*1.3,-43,53)
 d.dx=clamp((f.x-f.x0)/d.scale*1.2,-41,41)*cos(yaw)
}
function releaseTwig(f,cancel){
 if(f.branch&&pull?.pin===f.branch){
  if(!cancel)pluck(f.branch)
  pull=null
 }else if(!cancel&&!f.moved)pluck(nearest(f.x,f.y))
}
