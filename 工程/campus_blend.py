"""Blender 5.2, background mode. Build the editable project from the latest campus GLB."""
from pathlib import Path
import json
import struct
from collections import defaultdict
import bpy
import sys
sys.path.insert(0,str(Path(__file__).parent))
import studio,web_export,court_blender,rain,journey,ground_cover
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / '开化中学·校园.blend'
raw = (ROOT / '考据/过程截图/校园底稿.glb').read_bytes()
size = struct.unpack_from('<I', raw, 12)[0]
doc = json.loads(raw[20:20 + size])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = '浙江省开化中学 · 校园'
scene['地图数据'] = doc['asset']['copyright']
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'

def data(i):
    a = doc['accessors'][i]
    buf = doc['bufferViews'][a['bufferView']]
    off = 28 + size + buf.get('byteOffset', 0) + a.get('byteOffset', 0)
    dtype = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
    count = a['count']
    cols = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(raw, dtype, count * cols, off).reshape(count, cols)

def xyz(co):
    # glTF 的正 Y 向上，项目坐标的正 Z 向上。
    return np.ascontiguousarray(co[:, [0, 2, 1]] * [1, -1, 1], dtype='f')

sections = {}
def link(obj, label):
    if label not in sections:
        sections[label] = bpy.data.collections.new(label)
        scene.collection.children.link(sections[label])
    sections[label].objects.link(obj)
    return obj

def section(name, role):
    if role.startswith('forest') or role in ['mountain', 'context', 'river'] or '街树' in name:
        return '08 · 山林河流与周边'
    if role.startswith('hedge') or '树干' in name or '叶簇' in name:
        return '07 · 校园乔灌木'
    if any(s in name for s in ('门', '大道', '孔子', '石像', '校名', '雕像')) or role in ('granite', 'bronze', 'statue'):
        return '01 · 校门、银杏大道与地标'
    if '集成楼' in name or '副梯' in name:
        return '02 · 集成楼与副梯'
    if '馆' in name or '泳池' in name or '田径' in name or '球场' in name:
        return '04 · 文体场馆'
    if any(s in name for s in ('楼', '廊', '桥')):
        return '03 · 教学楼与连廊'
    if '苑' in name or '居' in name:
        return '05 · 生活区'
    return '06 · 地形道路与广场'

materials = {}
def material(role, name):
    if role == 'gilding':
        role='gold'
    elif role == 'gold' and '叶簇' in name:
        role = 'goldleaf'
    if role=='rock': role='granite'
    if role in materials:
        return materials[role]
    names = {'solid':'建筑与结构','paving':'花岗岩铺装','grass':'草地','context':'周边建筑',
             'mountain':'山体','river':'溪水','granite':'芝麻灰','bronze':'铜字','statue':'石雕',
             'gold':'金字','wood':'枝干','ginkgo':'银杏','camphor':'香樟','green':'常绿叶',
             'pine':'松叶','maple':'枫叶','bloom':'花木','goldleaf':'金黄树冠'}
    names.update({'window':'蓝灰色玻璃','terrazzo':'走廊水磨石','pool':'泳池水面','track':'塑胶跑道','turf':'人造草坪','hallLight':'报告厅灯具','hallScreen':'舞台投影幕','classLight':'教室灯具','insidePane':'教室日光窗','desks':'桌椅木饰面'})
    names.update({'fallen':'银杏落叶','verge':'沿阶草','rainWater':'浅水倒影','wetStone':'雨后石面','hardcourt':'篮球场弹性面层'})
    names['floret']='草花 · 花瓣与花蕊'
    label = names.get(role, '山林' if role.startswith('forest') else '矮灌木')
    m = materials[role] = bpy.data.materials.new(label)
    m.use_nodes = True
    m['web_role']=role
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    col = nt.nodes.new('ShaderNodeVertexColor')
    col.layer_name = '色彩'
    col.location = (-400, 270)
    nt.links.new(col.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Metallic'].default_value = {'bronze':.72, 'gold':.83}.get(role,0)
    bs.inputs['Roughness'].default_value = {'bronze':.37, 'gold':.31,'river':.19,'statue':.57}.get(role,.78)
    if '叶簇' in name or role in ('verge','floret'):
        # Back lighting through the foliage.
        translucent=nt.nodes.new('ShaderNodeBsdfTranslucent')
        translucent.location=(30,-240)
        nt.links.new(col.outputs['Color'],translucent.inputs['Color'])
        mix=nt.nodes.new('ShaderNodeMixShader')
        mix.location=(370,180)
        mix.inputs[0].default_value=.24
        nt.links.new(bs.outputs[0],mix.inputs[1])
        nt.links.new(translucent.outputs[0],mix.inputs[2])
        nt.links.new(mix.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
    studio.shader(nt,bs,col,role)
    return m

def leaf_sprays(co, colors, fan):
    # The GLB records each branch tip as six vertices. In the native project
    # each tree species shares a mesh with real twigs and folded leaf blades.
    def unit(v):
        return v / np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-7)
    rng = np.random.default_rng(562+len(co)+int(abs(co[0,1])*1000))
    axis = unit(co[3::6]-co[::6])
    n = 9 if fan else 12
    tip = np.repeat(co[::6]*.59+co[3::6]*.41,n,axis=0)
    heading = np.repeat(axis,n,axis=0)
    d = unit(rng.normal(size=tip.shape)+.47*heading)
    span = rng.uniform(.21,.51,(len(tip),1)) * (1 if fan else 1.67)
    vec = d*span
    stem = unit(np.cross(d,rng.normal(size=d.shape))) * .0036
    twig = np.stack((tip-stem,tip+stem,tip+vec+.19*stem,tip+vec-.19*stem),axis=1).reshape(-1,3)
    idx = (np.arange(len(tip))[:,None]*4+[0,1,2,0,2,3]).ravel()
    # Alternate short shoots on each twig, with a shallow fold and varying tilt.
    k = 9
    a = np.repeat(rng.random(len(tip))*6.28,k) + np.tile(np.arange(k)*2.4,len(tip))
    t = np.tile(np.linspace(.23,1,k),len(tip))[:,None]
    start = np.repeat(tip,k,axis=0)+np.repeat(vec,k,axis=0)*t
    length = rng.uniform(.091,.155,(len(start),1))*(1 if fan else 1.56)
    direction = unit(np.stack((np.cos(a),np.sin(a),rng.uniform(-.78,.72,len(a))),axis=1)
                     +np.repeat(d,k,axis=0)*.42)
    cross = unit(np.cross(direction,np.column_stack((rng.normal(0,.42,(len(a),2)),np.ones(len(a))))))
    normal = unit(np.cross(cross,direction))
    profile = ([(0,0,0),(-.57,.72,.083),(-.31,.96,.044),(0,.84,0),(.31,.96,.044),(.57,.72,.083)] if fan
               else [(0,0,0),(-.26,.48,.088),(0,1,0),(.26,.48,.088)])
    count = len(profile)
    blade = np.stack([start+length*(cross*x+direction*y+normal*z) for x,y,z in profile],axis=1)
    tri = np.array([[0,j+1,j] for j in range(1,count-1)]).ravel()
    leaf_indices = len(twig)+(np.arange(len(start))[:,None]*count+tri).ravel()
    blade_colors = np.repeat(colors[::6],n*k,axis=0)
    blade_colors[:,:3] *= rng.uniform(.71,1.33,(len(start),1))
    vein = np.array([.66 if i==0 else 1.04 for i in range(count)])[None,:,None]
    rgba = np.repeat(blade_colors[:,None,:],count,axis=1)
    rgba[:,:,:3] *= vein
    stem_color = np.tile([.107,.078,.037,1],(len(twig),1))
    points = np.vstack((twig,blade.reshape(-1,3))).astype('f')
    norms = np.vstack((np.repeat(unit(np.cross(stem,d)),4,axis=0),np.repeat(normal,count,axis=0))).astype('f')
    shades = np.vstack((stem_color,rgba.reshape(-1,4))).astype('f')
    return points,norms,shades,np.concatenate((idx,leaf_indices)).astype('i')

def hedge_sprays(role,colors):
    # A shared rounded interior with a broken silhouette of individually tilted leaves.
    rng=np.random.default_rng(378+int(role[-1]))
    def unit(a):
        return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-7)
    def surface(a,h):
        r=np.sqrt(1-h*h)
        normal=np.column_stack([np.cos(a)*r,np.sin(a)*r,h])
        irregular=1+.043*np.sin(5*a+3*h)*r+.038*np.cos(8*a-4*h)*r
        p=normal*np.array([.744,.736,.405])*irregular[:,None]
        p[:,2]+=.349
        return p,unit(normal*np.array([1,1,1.55]))
    sectors=16
    h=np.sin(np.linspace(-np.pi/2,np.pi/2,8))
    a=np.tile(np.arange(sectors)*np.pi*2/sectors,len(h))
    p,n=surface(a,np.repeat(h,sectors))
    triangles=[]
    for j in range(len(h)-1):
        for i in range(sectors):
            k=j*sectors+i
            l=j*sectors+(i+1)%sectors
            if j:triangles.extend((k,l,l+sectors))
            if j<len(h)-2:triangles.extend((k,l+sectors,k+sectors))
    base=colors.mean(axis=0)[:3]
    shade=(.69+.24*n[:,2:3])*rng.uniform(.73,1.1,(len(n),1))
    count=254
    a=rng.uniform(0,2*np.pi,count)
    tip,out=surface(a,rng.uniform(-.68,1,count))
    tip+=out*rng.uniform(-.012,.049,(count,1))
    axis=unit(out+np.array([0,0,.48])+rng.normal(0,.48,tip.shape))
    across=unit(np.cross(axis,rng.normal(size=tip.shape)))*rng.uniform(.018,.039,(count,1))
    along=axis*rng.uniform(.043,.086,(count,1))
    blades=np.stack((tip-along,tip-across,tip+along,tip+across),axis=1)
    normal=unit(np.cross(along,across))
    normal[normal[:,2]<0]*=-1
    leaf=(1.14+out[:,2:3]*.22)*rng.uniform(.58,1.49,(count,1))
    shades=np.vstack((shade,(leaf*np.array([.57,.82,1.17,.99])).reshape(-1,1)))
    rgba=np.column_stack((base*shades,np.ones(len(shades))))
    faces=len(p)+(np.arange(count)[:,None]*4+np.array([0,1,2,0,2,3]))
    return (np.vstack((p,blades.reshape(-1,3))).astype('f'),
            np.vstack((n,np.repeat(normal,4,axis=0))).astype('f'),
            rgba.astype('f'),np.concatenate((triangles,faces.ravel())).astype('i'))

def geometry(name, prim, role, lod=False):
    attr = prim['attributes']
    co = xyz(data(attr['POSITION']))
    normal = xyz(data(attr['NORMAL']))
    colors = data(attr['COLOR_0']).astype('f')/65535
    index = data(prim['indices']).astype('i').reshape(-1)
    proxy=None
    if role=='pool':
        co,normal,colors,index=court_blender.pool()
    if role.startswith('hedge'):
        co,normal,colors,index=hedge_sprays(role,colors)
    if not lod and name.startswith('叶簇 · '):
        proxy=geometry(name,prim,role,True)
        co,normal,colors,index=leaf_sprays(co,colors,role=='ginkgo')
    m = bpy.data.meshes.new(name+' · 网页枝梢' if lod else name)
    m['web_name']=name
    m['web_role']=role
    if proxy:m['web_lod']=proxy
    m.vertices.add(len(co))
    m.vertices.foreach_set('co', co.ravel())
    m.loops.add(len(index))
    m.loops.foreach_set('vertex_index', index)
    m.polygons.add(len(index)//3)
    m.polygons.foreach_set('loop_start', np.arange(0,len(index),3,dtype='i'))
    m.update(calc_edges=True)
    m.polygons.foreach_set('use_smooth', np.ones(len(index)//3, dtype=bool))
    m.normals_split_custom_set_from_vertices(normal)
    color = m.color_attributes.new(name='色彩', type='FLOAT_COLOR', domain='POINT')
    color.data.foreach_set('color', colors.ravel())
    m.color_attributes.active_color = color
    m.materials.append(material(role,name))
    studio.facade_materials(m,co,normal,colors,index,material,role,name)
    return m

def scatter(prototype, points, yaw, scales, label):
    # 山林和灌木只存可编辑的散布点。同种共享一棵树，避免数万条大纲项目。
    m = bpy.data.meshes.new(prototype.name+' · 分布')
    m['prototype']=prototype.data
    m.vertices.add(len(points))
    m.vertices.foreach_set('co',points.ravel())
    for k, values in [('转角',yaw),('比例',scales)]:
        m.attributes.new(k,'FLOAT_VECTOR','POINT').data.foreach_set('vector',values.ravel())
    m.update()
    o = link(bpy.data.objects.new(m.name,m),label)
    nt = bpy.data.node_groups.new(prototype.name+' · 实例','GeometryNodeTree')
    nt.interface.new_socket(name='分布',in_out='INPUT',socket_type='NodeSocketGeometry')
    nt.interface.new_socket(name='树木',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    def node(kind,x,y):
        n = nt.nodes.new(kind)
        n.location = (x,y)
        return n
    src = node('NodeGroupInput',-500,200)
    tree = node('GeometryNodeObjectInfo',-500,0)
    tree.inputs['Object'].default_value = prototype
    inst = node('GeometryNodeInstanceOnPoints',50,200)
    dest = node('NodeGroupOutput',350,200)
    nt.links.new(src.outputs[0],inst.inputs['Points'])
    nt.links.new(tree.outputs['Geometry'],inst.inputs['Instance'])
    nt.links.new(inst.outputs[0],dest.inputs[0])
    for k, socket, y in [('转角','Rotation',-240),('比例','Scale',-420)]:
        n = node('GeometryNodeInputNamedAttribute',-500,y)
        n.data_type = 'FLOAT_VECTOR'
        n.inputs['Name'].default_value = k
        nt.links.new(n.outputs[0],inst.inputs[socket])
    o.modifiers.new('散布 · 编辑顶点可移树','NODES').node_group = nt

copies = defaultdict(list)
for node in doc['nodes']:
    if 'mesh' in node:
        copies[node['mesh']].append(node)
templates = []
for idx, spec in enumerate(doc['meshes']):
    name = spec['name']
    prim, = spec['primitives']
    role = doc['materials'][prim['material']]['name']
    label = section(name,role)
    m = geometry(name,prim,role)
    instances = copies[idx]
    pos = xyz(np.array([o.get('translation',[0,0,0]) for o in instances]))
    scales = np.array([o.get('scale',[1,1,1]) for o in instances],dtype='f')[:,[0,2,1]].copy()
    rot = np.array([o.get('rotation',[0,0,0,1]) for o in instances])
    assert np.allclose(rot[:,[0,2]],0)
    yaw = np.zeros_like(pos)
    yaw[:,2] = 2*np.arctan2(rot[:,1],rot[:,3])
    if len(instances)>500:
        proto = link(bpy.data.objects.new(name,m),'09 · 山林灌木原型')
        proto['原型']=True
        proto.hide_render = True
        templates.append(proto)
        scatter(proto,pos,yaw,scales,label)
    else:
        for j,item in enumerate(instances):
            o = link(bpy.data.objects.new(item['name'],m),label)
            o.location, o.rotation_euler, o.scale = pos[j],yaw[j],scales[j]

court_blender.equipment(link,material)
court_blender.outdoor(link,material)
sun=studio.sky_light(scene,link)
studio.interior(link)

def P(s,r,z):
    return (80.204-.49870129*s+.86677392*r,-178.267+.86677392*s+.49870129*r,z)
def camera(name, eye, at, lens):
    c = link(bpy.data.objects.new(name,bpy.data.cameras.new(name)),'00 · 相机和日照')
    c.location = eye
    c.rotation_euler = (Vector(at)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    c.data.clip_start = .06
    c.data.clip_end = 7200
    c.data.lens = lens
    c.data.display_size = .75
    return c

rain.after_rain(link,material,P)
ground_cover.planting(ROOT,P,material,link,scatter,templates)
studio.presets(scene,camera,P,materials,sun)
journey.install(scene,materials,sun)
bpy.context.view_layer.update()
for o in templates:
    o.hide_set(True)
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            view = a.spaces.active
            view.clip_start = .05
            view.clip_end = 7200
            view.camera = scene.camera
            view.region_3d.view_perspective = 'CAMERA'
            view.region_3d.view_camera_zoom = 7
            view.region_3d.view_distance = 42
            view.region_3d.view_location = P(45,2.95,4)
            view.shading.type = 'SOLID'
            view.shading.color_type = 'VERTEX'
            view.shading.show_cavity = True
            view.shading.cavity_type = 'WORLD'
            view.overlay.show_overlays = False
print('Campus',len(scene.objects),'objects',len(scene.collection.children),'collections',flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(FILE),compress=True)
web_export.export(ROOT / '开化中学.glb')
