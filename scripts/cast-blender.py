# From game root: node scripts/cast-source.cjs /tmp && blender -b -t 2 -P scripts/cast-blender.py -- /tmp
import bpy,json,sys,base64,struct,math
from pathlib import Path
folder=Path(sys.argv[-1])
def cast(i):
 src=json.loads((folder/('cast%d.json'%i)).read_text())
 points={};faces=[];xyz=[]
 for v in src:
  x,y,z,n,u,c,j,s,t=v
  # Weld positions across texture islands, never between separate joints.
  key=(j,round(x,6),round(y,6),round(z,6))
  if key not in points:
   points[key]=len(xyz)
   if j==1:
    # Keep the jaw round. Do not squeeze it to fit the boundaries of a photograph.
    x*=1+.075*math.exp(-((y-.88)/.021)**2)
    z+=.004*math.exp(-((y-.875)/.018)**2)*max(c,0)
   if j==0 and y>.815:x*=1+.09*min(1,(y-.815)/.032)
   if j in (2,3) and .50<y<.78:
    x+=.004*math.sin((y-.5)/.28*math.pi)*(1 if x>0 else -1)
   xyz.append((x,-z,y))
  faces.append(points[key])
 mesh=bpy.data.meshes.new('Room25')
 mesh.from_pydata(xyz,[],[faces[n:n+3] for n in range(0,len(faces),3)])
 obj=bpy.data.objects.new('Actor',mesh);bpy.context.collection.objects.link(obj)
 smooth=obj.modifiers.new('Contour','SMOOTH');smooth.factor=.38;smooth.iterations=2
 bpy.context.view_layer.update()
 ev=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
 out=bytearray(struct.pack('<I',len(src)))
 for v,k in zip(src,faces):
  x,z,y=ev.vertices[k].co
  out.extend(struct.pack('<hhhbbbBHH',round(x*25000),round(y*25000),round(-z*25000),round(v[3]*125),round((v[4]-.5)*1000),round(v[5]*125),v[6],round(v[7]*65535),round(v[8]*65535)))
 print('Room25',i,len(src),len(out))
 return base64.b64encode(out).decode()
Path('human-data.js').write_text('// Room 25 meshes processed in Blender. See MODEL.md\nconst humanData='+json.dumps([cast(0),cast(1)],separators=(',',':'))+';\n')
