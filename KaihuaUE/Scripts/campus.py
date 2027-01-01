"""Read the Blender export in metres. UE axes are north, east, up in centimetres."""
from pathlib import Path
import unreal as u,json,struct,math
from collections import defaultdict
ROOT=Path(__file__).resolve().parents[1]
(ROOT/'Logs').mkdir(exist_ok=True)
bridge=ROOT/'Bridge'
assets=u.EditorAssetLibrary
tools=u.AssetToolsHelpers.get_asset_tools()
base='/Game/Kaihua/'
def read_scene():
    with (bridge/'campus.glb').open('rb') as f:
        header=struct.unpack('<5I',f.read(20))
        assert header[0]==0x46546c67 and header[1]==2
        gl=json.loads(f.read(header[3]))
        assert gl['asset']['generator'].startswith('Blender ')
        f.read(8)
        return gl,f.read()
gl,binary=read_scene()
copies=defaultdict(list)
for obj in gl['nodes']:
    if 'mesh' in obj: copies[obj['mesh']].append(obj)
def role(i):
    return gl['materials'][gl['meshes'][i]['primitives'][0]['material']]['name']
def path(i):
    return base+'Geometry/SM_%03d_'%i+role(i)+('_Crown' if role(i).startswith('forest') else '')
def mark(*info):
    with (ROOT/'Logs'/'build.log').open('a',encoding='utf8') as f:print(*info,file=f)
def xyz(p):return u.Vector(p[1]*100,p[0]*100,p[2]*100)
def unpack(index,code):
    a=gl['accessors'][index]
    view=gl['bufferViews'][a['bufferView']]
    start=view['byteOffset']
    return struct.iter_unpack('<'+code,memoryview(binary)[start:start+view['byteLength']])
def transform(node):
    x,y,z=node['translation']
    a,b,c,w=node['rotation']
    i,j,k=node['scale']
    assert abs(a)+abs(c)<.00001
    return u.Transform(location=[-z*100,x*100,y*100],rotation=u.Rotator(yaw=-math.degrees(2*math.atan2(b,w))),scale=[k,i,j])
def make_mesh(i):
    kind=role(i)
    p=gl['meshes'][i]['primitives'][0]
    a=p['attributes']
    points=[(-z*100,x*100,y*100) for x,y,z in unpack(a['POSITION'],'3f')]
    normals=[(-z/127,x/127,y/127) for x,y,z in unpack(a['NORMAL'],'3b1x')]
    # The Blender exporter already includes local ambient occlusion in COLOR_0.
    colors=[(r/65535,g/65535,b/65535,1) for r,g,b,_ in unpack(a['COLOR_0'],'4H')]
    scale={'paving':470,'grass':210,'wood':115,'mountain':4600,'turf':380,'granite':140,'clipped':86}.get(kind,380)
    uv=[]
    for (x,y,z),(nx,ny,nz) in zip(points,normals):
        if abs(nz)>.62:uv.append((y/scale,-x/scale))
        elif abs(nx)>abs(ny):uv.append((y/scale,-z/scale))
        else:uv.append((x/scale,-z/scale))
    fmt='3H' if gl['accessors'][p['indices']]['componentType']==5123 else '3I'
    triangles=list(unpack(p['indices'],fmt))
    # GLB is right-handed. Axis exchange also yields Unreal's clockwise front faces.
    mesh=u.DynamicMesh()
    mesh.append_buffers_to_mesh(u.GeometryScriptSimpleMeshBuffers(vertices=points,triangles=triangles,uv0=uv,normals=normals,vertex_colors=colors))
    if mesh.get_triangle_count()!=len(triangles):mark('triangle count',i,mesh.get_triangle_count(),len(triangles))
    assert mesh.get_triangle_count()>0
    coll=kind in ('solid','paving','grass','granite','track','hardcourt','terrazzo','turf','rock','statue','desks')
    opts=u.GeometryScriptCreateNewStaticMeshAssetOptions(enable_collision=coll,enable_recompute_tangents=True,enable_recompute_normals=False,collision_mode=u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
    obj,status=u.GeometryScript_NewAssetUtils.create_new_static_mesh_asset_from_mesh(mesh,path(i),opts)
    assert obj is not None,(path(i),status)
    assets.set_metadata_tag(obj,'BlenderMesh',gl['meshes'][i]['name'])
    assets.set_metadata_tag(obj,'Surface',kind)
    assert assets.save_loaded_asset(obj,False)
    mesh.reset()
    return obj
