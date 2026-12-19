"""Blender 5, local X along each inscription, front at negative Y."""
import bpy, bmesh, json, math, random
from pathlib import Path
from mathutils import Vector, Matrix, noise
from math import pi,sin,cos,atan
base=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
random.seed(461)
font=bpy.data.fonts.load('C:/Windows/Fonts/STXINGKA.TTF')
objects=[]
def mesh(name,points,faces,material,col,rounding=0):
 m=bpy.data.meshes.new(name)
 m.from_pydata(points,[],faces)
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(m);bm.free()
 m.update()
 ob=bpy.data.objects.new(name,m);scene.collection.objects.link(ob)
 if rounding:
  bevel=ob.modifiers.new('石板倒角','BEVEL');bevel.width=rounding;bevel.segments=2
 objects.append((ob,material,col))
 return ob
def letter(s,x,y,z,h,role,col,theta=pi/2,depth=.023):
 curve=bpy.data.curves.new(s,'FONT')
 curve.body=s;curve.font=font;curve.align_x='CENTER';curve.align_y='CENTER'
 curve.size=h;curve.extrude=depth;curve.resolution_u=3
 ob=bpy.data.objects.new(s,curve);scene.collection.objects.link(ob)
 ob.location=(x,y,z);ob.rotation_euler.x=theta
 objects.append((ob,role,col))
 return ob
def section(label,x1,x2,contour,c,bev=.0035):
 n=len(contour)
 faces=[list(range(n)),list(range(n,2*n))]
 for i in range(n):
  j=(i+1)%n;faces.append([i,j,n+j,n+i])
 return mesh(label,[(x,y,z) for x in (x1,x2) for y,z in contour],faces,'granite',c,bev)
def gate(south):
 w,d,count,edge=(10.2,1.30,21,.375) if south else (7.,1.4,14,.35)
 f=-d/2;back=d/2
 section('基层',-w/2+.016,w/2-.016,[(f+.017,-.14),(back-.02,-.14),(back-.02,1.98),(f+.317,1.98),(f+.017,.524)],0x6b6b64,0)
 palette=[0xbcbab0,0xb4b3ad,0xb4b3aa,0xbab8b3,0xb9b8af]
 # The inclined skin and its returns have separate joint patterns.
 for start,end,n in [(-w/2,-w/2+edge,1),(-w/2+edge,w/2-edge,count),(w/2-edge,w/2,1)]:
  step=(end-start)/n
  for i in range(n):
   a,b=start+step*i+.0035,start+step*(i+1)-.0035
   section('斜板',a,b,[(f,.534),(f+.043,.534),(f+.342,1.995),(f+.302,1.995)],random.choice(palette))
 for n,h1,h2,y,side in [(round(w/.9),-.016,.527,f,1),(round(w/.6),0,.996,back,-1),(round(w/.6),1.004,1.999,back,-1)]:
  for i in range(n):
   section('勒脚及背板',w*(i/n-.5)+.004,w*((i+1)/n-.5)-.004,[(y,h1),(y+.037*side,h1),(y+.037*side,h2),(y,h2)],random.choice(palette))
 for i in range(round(w/.6)):
  x=w*(i/round(w/.6)-.5)
  section('压顶',x+.004,x+w/round(w/.6)-.004,[(f+.298,1.961),(f+.308,2),(back,2),(back,1.961)],0xc8c6c1,.009)
 for k in [-1,1]:
  section('侧板',k*w/2,k*(w/2-.034),[(f,0),(back,0),(back,1.998),(f+.303,1.998),(f,.53)],0xb3b0a9,.007)
 theta=pi/2-atan(.30/1.47)
 for i,ch in enumerate('浙江省开化中学'):
  x=(i-3)*(1.008 if south else .873)-(.41 if south else 0)
  letter(ch,x,f+.083,1.02,1.04 if south else .881,'bronze',0x96522b,theta,.033)
 if south:
  for i,ch in enumerate('沙孟海'):
   z=1.30-i*.28
   letter(ch,3.84,f+(z-.53)*.204-.012,z,.285,'bronze',0x8b4c27,theta,.019)
def rock():
 # Catmull-Rom section loft based on the two summits and the narrowing foot of yl-24.
 ctrl=[(-1.06,-.16),(-1.36,.31),(-1.77,.76),(-2.17,1.21),(-2.42,1.80),(-2.31,2.13),(-1.99,2.34),(-1.46,2.74),(-1.16,2.68),(-.87,2.77),(-.44,2.70),(-.15,2.62),(.34,2.51),(.75,2.45),(1.17,2.59),(1.87,2.68),(2.29,2.36),(2.42,1.84),(2.37,1.20),(2.19,.53),(2.04,-.12),(.68,-.22),(-.37,-.20)]
 pts=[];polys=[]
 for i in range(len(ctrl)):
  p,a,b,q=(Vector(ctrl[j%len(ctrl)]) for j in [i-1,i,i+1,i+2])
  for k in range(5):
   t=k/5
   pts.append(a+.5*((b-p)*t+(2*p-5*a+4*b-q)*t*t+(-p+3*a-3*b+q)*t*t*t))
 n=len(pts);verts=[]
 for idx,(s,y) in enumerate([(.11,-1.002),(.39,-1.004),(.6,-1.0),(.76,-.992),(.82,-.96),(.9,-.829),(.95,-.62),(.99,-.37),(1.,-.12),(1.,.11),(.965,.42),(.90,.70),(.79,.93),(.61,1.06),(.41,1.10),(.25,1.13)]):
  for j,(x,z) in enumerate(pts):
   p=Vector((x*s,y,1.36+(z-1.36)*s))
   t=noise.noise_vector(p*2.1)+.42*noise.noise_vector(p*5.1)+.15*noise.noise_vector(p*13.2)
   p+=t*(.0028 if idx<4 else .072)
   if idx>4:p.x+=.09*y
   verts.append(p)
   if idx:
    a=(idx-1)*n+j;b=(idx-1)*n+(j+1)%n;polys.append([a,b,b+n,a+n])
 polys.extend([list(range(n)),list(range(15*n,16*n))])
 obj=mesh('北门河滩石',verts,polys,'boulder',0xa89780)
 curve=letter('浙江省开化中学',-.35,-1.007,1.33,.328,'lacquer',0xc22b18,depth=.05)
 bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get()
 cutting=bpy.data.objects.new('阴刻刀具',bpy.data.meshes.new_from_object(curve.evaluated_get(dg)))
 scene.collection.objects.link(cutting);cutting.matrix_world=curve.matrix_world.copy()
 mod=obj.modifiers.new('阴刻','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=cutting
 bpy.context.view_layer.objects.active=obj
 bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.data.objects.remove(cutting,do_unlink=True)
 curve.location.y=-.957;curve.data.extrude=.005
 if len(obj.data.vertices)<1900:raise RuntimeError('engraving failed')
 print('engraved',len(obj.data.vertices),'vertices')
def savepart(title,position,angle):
 bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get()
 transform=Matrix.Translation(Vector(position))@Matrix.Rotation(angle,4,'Z')
 for ob,role,col in objects:
  o=ob.evaluated_get(dg);m=o.to_mesh();m.calc_loop_triangles()
  trans=transform@o.matrix_world
  vs=[[round(v,5) for v in trans@point.co] for point in m.vertices]
  fs=[list(f.vertices) for f in m.loop_triangles if f.area>1e-10]
  parts.append([title,role,col,vs,fs])
  o.to_mesh_clear()
 objects.clear()
def court():
 # Sloping monolith on the administration side of the gate. Only its outline is legible.
 verts=[];faces=[]
 outline=[(-1.22,-.27),(-1.1,-.405),(-.68,-.51),(.28,-.49),(1.14,-.38),(1.29,-.18),(1.24,.28),(.87,.43),(-.63,.38),(-1.25,.24)]
 for j,t in enumerate([0,.11,.29,.57,.85,.96,1]):
  for i,(u,v) in enumerate(outline):
   x=u+.078*t+random.uniform(-.046,.046)
   y=v+random.uniform(-.034,.034)
   z=-.072+t*(1.20+.29*x)+random.uniform(-.032,.032)
   verts.append((x,y,z))
   if j:
    k=len(outline);a=j*k+i;b=j*k+(i+1)%k
    faces.append([a-k,b-k,b,a])
 faces.extend([list(range(10)),list(range(60,70))])
 mesh('斜顶景石',verts,faces,'granite',0x898680,.019)
 # Three stepped plinth mouldings, a chamfered stone pedestal, then the tapering shaft.
parts=[]
gate(True);savepart('南门校名墙',(89.36,-211.73,.026),.519)
gate(False);savepart('北门校名墙',(-7.65,247.21,.992),pi+.387)
def site(s,r):
 return (80.204-.49870129*s+.86677392*r,-178.267+.86677392*s+.49870129*r,.019)
court();savepart('南门内侧斜顶景石',site(-2.7,17.79),.44)
exec(compile((base/'sage.py').read_text('utf8'),'sage.py','exec'))
savepart('大道入口孔子像',site(12.55,6.96),.522)
# Retain the cancelled scheme as a separate study, outside the present-day campus.
actual=parts;parts=[]
rock();savepart('北门大置石 · 已取消方案',(0,0,0),0)
(base.parent/'考据/景石/已取消方案模型.json').write_text(json.dumps(parts,ensure_ascii=False,separators=(',',':')),encoding='utf8')
parts=actual
(base/'markers.json').write_text(json.dumps(parts,ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(len(parts),'parts',sum(len(p[-1]) for p in parts),'triangles')
