// Small embedded, indexed textured triangle to test conversion without paid calls.
module.exports=()=>{
 const webp=require('fs').readFileSync('beads.webp')
 const bin=Buffer.alloc(104+webp.length)
 const values=new Float32Array([-.2,0,0,.2,0,0,0,1,0,0,0,1,0,0,1,0,0,1,0,0,1,0,.5,1])
 Buffer.from(values.buffer).copy(bin);bin.writeUInt16LE(1,98);bin.writeUInt16LE(2,100);webp.copy(bin,104)
 const doc={asset:{version:'2.0'},scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{material:0,indices:3,attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2}}]}],
 materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0}}}],textures:[{source:0}],images:[{mimeType:'image/webp',bufferView:4}],buffers:[{byteLength:bin.length}],
 bufferViews:[[0,36],[36,36],[72,24],[96,6],[104,webp.length]].map(([byteOffset,byteLength])=>({buffer:0,byteOffset,byteLength})),
 accessors:['VEC3','VEC3','VEC2','SCALAR'].map((type,bufferView)=>({type,bufferView,count:3,componentType:bufferView===3?5123:5126}))}
 const j=JSON.stringify(doc),str=j.padEnd(Math.ceil(j.length/4)*4)
 const bytes=Buffer.alloc(28+str.length+bin.length)
 bytes.write('glTF');bytes.writeUInt32LE(2,4);bytes.writeUInt32LE(bytes.length,8);bytes.writeUInt32LE(str.length,12);bytes.write('JSON',16);bytes.write(str,20)
 bytes.writeUInt32LE(bin.length,20+str.length);bytes.write('BIN',24+str.length);bin.copy(bytes,28+str.length)
 return bytes.buffer
}
