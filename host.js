// Decode the Blender-processed Room 25 turnarounds.
function courier(male=false){
 const src=humanData[+male],abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
 const bytes=typeof src==="string"?new Uint8Array(Math.floor(src.replace(/=+$/,'').length*6/8)):src
 let bits=0,n=0,k=0
 for(let i=0;typeof src==="string"&&i<src.length&&src[i]!=='=';i++){
  bits=(bits<<6)|abc.indexOf(src[i]);n+=6
  if(n>=8)bytes[k++]=(bits>>>(n-=8))&255
 }
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),size=data.getUint32(0,true)
 if(size%3||4+14*size!==bytes.length)throw Error('Invalid Room 25 mesh')
 const verts=new Float32Array(size*10)
 for(let j=0,a=4;j<verts.length;j+=10,a+=14){
  for(let k=0;k<3;k++)verts[j+k]=data.getInt16(a+2*k,true)/25000
  verts[j+3]=data.getInt8(a+6)/125;verts[j+4]=.5+data.getInt8(a+7)/1000;verts[j+5]=data.getInt8(a+8)/125
  verts[j+6]=data.getUint16(a+10,true)/65535;verts[j+7]=data.getUint16(a+12,true)/65535
  const bone=data.getUint8(a+9)
  verts[j+8]=-102-4*bone;verts[j+9]=10+bone
 }
 return {human:true,verts}
}
