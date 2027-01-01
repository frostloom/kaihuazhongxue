"""Run against the saved autumn campus in background Blender. Never save over it."""
from pathlib import Path
import bpy,sys,shutil,random,math
source=Path(bpy.data.filepath).parent/'工程'
root=Path(__file__).resolve().parents[1]/'Bridge'
root.mkdir(exist_ok=True)
sys.path.insert(0,str(source))
import web_export
def woodland(mesh):
    """Break up the large low-poly treetops on the hills, keeping original bounds and placements."""
    from mathutils import Vector
    rng=random.Random(mesh['web_name'])
    verts=[v.co for v in mesh.vertices]
    hi=Vector(max(p[d] for p in verts) for d in range(3))
    lo=Vector(min(p[d] for p in verts) for d in range(3))
    mid=(lo+hi)*.5
    rad=(hi-lo)*.5
    c=mesh.color_attributes['色彩'].data
    base=[sum(v.color[k] for v in c)/len(c) for k in range(3)]
    pts,faces,tints=[],[],[]
    def point(x,y,z,light):
        pts.append(tuple(mid[k]+rad[k]*v for k,v in enumerate((x,y,z))))
        tints.append(tuple(b*light for b in base)+(1.,))
    def cluster(x,y,z,r,h):
        k=len(pts)
        shade=rng.uniform(.69,1.03)*(.82+.23*z)
        point(x,y,z-h,.52*shade)
        point(x+r*.13,y-r*.22,z+h,1.38*shade)
        for j in range(6):
            a=j*math.pi/3
            d=r*rng.uniform(.77,1.27)
            point(x+math.cos(a)*d,y+math.sin(a)*d,z+rng.uniform(-.31,.32)*h,shade*rng.uniform(.71,1.16))
            i=k+2+j
            ii=k+2+(j+1)%6
            faces.extend(((k,ii,i),(k+1,i,ii)))
    cluster(0,0,-.14,.83,1.05)
    for j in range(27):
        z=-.36+.043*j
        r=.72*math.sqrt(1-z*z)
        a=j*2.399963
        cluster(math.cos(a)*r,math.sin(a)*r,z,rng.uniform(.28,.43),rng.uniform(.32,.54))
    cluster(0,0,.72,.43,.47)
    mesh.clear_geometry()
    mesh.from_pydata(pts,[],faces)
    mesh.update()
    if '色彩' not in mesh.color_attributes:mesh.color_attributes.new('色彩','FLOAT_COLOR','POINT')
    mesh.color_attributes['色彩'].data.foreach_set('color',[v for row in tints for v in row])
    mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
# Keep the folded leaf blades and twigs instead of the web renderer's proxy.
for mesh in bpy.data.meshes:
    if 'web_lod' in mesh:del mesh['web_lod']
    if mesh.get('web_role','').startswith('forest'):woodland(mesh)
bpy.context.scene.frame_set(1)
web_export.export(root/'campus.glb')
for key in ['wall','lawn','bark','forest','pavement','sky4k']:
    shutil.copyfile(source/'textures'/(key+'.jpg'),root/('T_'+key+'.jpg'))
