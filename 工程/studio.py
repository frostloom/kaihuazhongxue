"""Cycles material detail and photograph viewpoints for the Kaihua campus."""
from pathlib import Path
import math
import bpy
import numpy as np
from mathutils import Vector

HERE=Path(__file__).parent
def load_texture(file, colour=False):
    im=bpy.data.images.get(file)
    if im is None:
        im=bpy.data.images.load(str(HERE/'textures'/file))
        if not colour:
            im.colorspace_settings.name='Non-Color'
        im.pack()
        im.filepath='//工程/textures/'+file
    return im

def node(tree, kind, x, y):
    n=tree.nodes.new('ShaderNode'+kind)
    n.location=(x,y)
    return n

def shader(nt, bs, col, role):
    # Numeric texture channels modulate the surveyed surface colour. Projection is in metres.
    specs={
      'paving':('pavement.jpg',3.1,.92,.013,.36),
      'solid':('wall.jpg',3.9,.45,.004,.19),
      'grass':('lawn.jpg',2.15,.89,.041,.59),
      'clipped':('forest.jpg',.82,.68,.017,.48),
      'wood':('bark.jpg',1.06,.72,.021,.61),
      'mountain':('forest.jpg',125,.87,.3,.5),
      'turf':('lawn.jpg',1.35,.45,.006,.46),
      'track':('wall.jpg',.68,.41,.002,.35),
      'desks':('bark.jpg',1.7,.22,.001,.17),
      'granite':('wall.jpg',1.3,.55,.003,.27),
      'statue':('wall.jpg',.64,.4,.0025,.36),
      'terrazzo':('wall.jpg',2.9,.27,.001,.17),
      'pool':('wall.jpg',1.47,.17,.014,.72),
      'river':('wall.jpg',8.7,.21,.037,.65)
    }
    link=nt.links.new
    bs.location=(130,260)
    nt.nodes.get('Material Output').location=(750,220)
    base=col.outputs[0]
    if role in ['ginkgo','bloom','maple','goldleaf','green','camphor','pine','grass']:
        tone=node(nt,'MixRGB',-255,580)
        tone.blend_type='MULTIPLY'
        tone.name=tone.label='季节叶色'
        tone.inputs[0].default_value=1
        link(base,tone.inputs[1])
        base=tone.outputs[0]
        link(base,bs.inputs['Base Color'])
        if nt.nodes.get('Translucent BSDF'):
            link(base,nt.nodes.get('Translucent BSDF').inputs[0])
    if role.startswith(('forest','hedge')):
        specs[role]=('forest.jpg',7. if role.startswith('forest') else 1.4,.88,.27 if role.startswith('forest') else .034,.68)
    if role in specs:
        file,metres,factor,depth,strength=specs[role]
        coord=node(nt,'TexCoord',-1370,-180)
        scale=node(nt,'VectorMath',-1150,-180)
        scale.operation='SCALE'
        scale.inputs['Scale'].default_value=1/metres
        link(coord.outputs['Object'],scale.inputs[0])
        tex=node(nt,'TexImage',-950,-180)
        tex.image=load_texture(file)
        tex.projection='BOX'
        tex.projection_blend=.25
        link(scale.outputs[0],tex.inputs['Vector'])
        bias=node(nt,'VectorMath',-605,-100)
        bias.operation='SCALE'
        bias.inputs['Scale'].default_value={'wood':2.46,'clipped':2.42,'paving':1.9,'mountain':2.38}.get(role,1.88)
        link(tex.outputs['Color'],bias.inputs[0])
        mix=node(nt,'MixRGB',-137,96)
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=factor
        link(base,mix.inputs[1])
        link(bias.outputs[0],mix.inputs[2])
        link(mix.outputs[0],bs.inputs['Base Color'])
        signal=tex.outputs[0]
        if role in ('statue','granite','terrazzo'):
            fine=node(nt,'TexNoise',-635,-425)
            fine.inputs['Scale'].default_value=155 if role!='terrazzo' else 290
            fine.inputs['Detail'].default_value=3
            link(coord.outputs['Object'],fine.inputs['Vector'])
            signal=fine.outputs['Fac']
        bump=node(nt,'Bump',-125,-245)
        bump.inputs['Distance'].default_value=depth
        bump.inputs['Strength'].default_value=strength
        link(signal,bump.inputs['Height'])
        link(bump.outputs[0],bs.inputs['Normal'])
    # Aerial perspective on the forested slopes. Only camera rays see the haze.
    if role.startswith('forest') or role=='mountain':
        distance=node(nt,'CameraData',-800,855)
        falloff=node(nt,'MapRange',-535,815)
        low,high=(235,1050) if role.startswith('forest') else (170,890)
        for i,value in enumerate((low,high,0,.64),1):falloff.inputs[i].default_value=value
        link(distance.outputs['View Distance'],falloff.inputs[0])
        rays=node(nt,'LightPath',-530,1250)
        weight=node(nt,'Math',-180,830)
        weight.operation='MULTIPLY'
        link(rays.outputs['Is Camera Ray'],weight.inputs[0])
        link(falloff.outputs[0],weight.inputs[1])
        haze=node(nt,'Emission',100,720)
        haze.inputs[0].default_value=(.46,.62,.79,1)
        mix=node(nt,'MixShader',480,460)
        link(weight.outputs[0],mix.inputs[0])
        link(bs.outputs[0],mix.inputs[1])
        link(haze.outputs[0],mix.inputs[2])
        link(mix.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
    if role in ['hallLight','hallScreen','classLight','insidePane']:
        bs.inputs['Emission Color'].default_value=(.78,.88,1,1) if role=='insidePane' else (1,.91,.76,1)
        bs.inputs['Emission Strength'].default_value={'hallLight':3.4,'hallScreen':.32,'classLight':5,'insidePane':1.25}[role]
    if role in ('pool','river','window','terrazzo','desks','paving'):
        bs.inputs['Roughness'].default_value={'pool':.12,'river':.14,'window':.095,'terrazzo':.31,'desks':.39,'paving':.63}[role]
        if role=='window':
            bs.inputs['Metallic'].default_value=.46
            bs.inputs['Coat Weight'].default_value=.85
            bs.inputs['Coat Roughness'].default_value=.087
        if role in ('river','pool'):
            bs.inputs['IOR'].default_value=1.335
            bs.inputs['Coat Weight'].default_value=.7

def facade_materials(m,co,normal,colors,index,material,role,name):
    if role!='solid' or not any(keyword in name for keyword in ('楼','馆','门','苑','居','阁','长廊','廊道','廊内','走廊')):
        return
    face=index.reshape(-1,3)
    idx=face[:,0]
    r,g,b=colors[idx,:3].T
    side=np.abs(normal[idx,2])<.24
    area=np.linalg.norm(np.cross(co[face[:,1]]-co[idx],co[face[:,2]]-co[idx]),axis=1)
    glass=side & (area>.042) & (b>r*1.45) & (b>.072) & (b<.55) & (g>r*1.21)
    stone=(normal[idx,2]>.85) & (r>.355) & (r<.66) & (g>.19) & (g<.39) & (b>.12) & (b<.36)
    slots=np.zeros(len(idx),dtype='i')
    for mask,kind in [(glass,'window'),(stone,'terrazzo')]:
        if mask.any():
            slots[mask]=len(m.materials)
            m.materials.append(material(kind,name))
    m.polygons.foreach_set('material_index',slots)

def area(link, name, pos, size, power, rgb, at=None, width=None):
    data=bpy.data.lights.new(name,'AREA')
    data.shape='RECTANGLE'
    data.size=size
    data.size_y=width or size
    data.energy=power
    data.color=rgb
    obj=link(bpy.data.objects.new(name,data),'00 · 室内照明')
    obj.location=pos
    if at:
        obj.rotation_euler=(Vector(at)-Vector(pos)).to_track_quat('-Z','Y').to_euler()

def interior(link):
    area(link,'弘毅楼 · 檐下天光',(85.32,-161.02,4.19),6.4,402,(.86,.925,1),(92.6,-157.48,2.83),2.25)
    area(link,'崇化广场 · 旗面天光',(-93,-5.2,17.2),4,335,(1,.96,.91),(-92,-9.74,15.9))
    for j in range(25):
        s,r=20.47+5.79*j,-13.45
        area(link,'一层外廊 · 灯组 %02d'%(j+1),(80.204-.49870129*s+.86677392*r,-178.267+.86677392*s+.49870129*r,3.83),.8,54,(1,.94,.82))
    # Fixtures illuminate the aisles and the rostrum independently.
    point=lambda r,t,z:(-75.6-r*math.cos(t),-3.25-r*math.sin(t),z)
    for i,r in enumerate((59,68,76,85)):
        for j,t in enumerate((.51,.635,.743)):
            if r==85 and j==2:continue
            area(link,'报告厅 · 分区照明 %d-%d'%(i+1,j+1),point(r,t,10.55),5.4,405 if r<80 else 485,(1,.91,.81))
    for i,t in enumerate((.52,.65)):
        area(link,'舞台 · 侧光 '+str(i+1),point(78,t,9.1),3.5,735,(1,.93,.82),point(85,.592,2.6))
    for x,y in [(-85.59,-71.5),(-61.67,-113.28),(-37.83,-154.94)]:
        for dx in (3,8,13):
            area(link,'阶梯教室 · 吸顶灯',(x+dx,y,4.01),3.2,122,(1,.95,.86),width=5.3)
        area(link,'阶梯教室 · 窗侧天光',(x+7.4,y-3.51,3.05),8.8,320,(.74,.85,1),(x+7.4,y,1.4),1.55)

def sky_light(scene,link):
    world=scene.world=bpy.data.worlds.new('江南晴空')
    world.use_nodes=True
    nt=world.node_tree
    bg=nt.nodes.get('Background')
    env=node(nt,'TexEnvironment',-480,220)
    env.image=load_texture('sky4k.jpg',True)
    bg.inputs['Strength'].default_value=1.54
    nt.links.new(env.outputs[0],bg.inputs[0])
    sun=link(bpy.data.objects.new('上午日照',bpy.data.lights.new('太阳','SUN')),'00 · 相机和日照')
    sun.data.angle=.036
    sun.data.color=(1,.875,.69)
    sun.data.energy=3.75
    sun.location=(195,-128,183)
    sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    return sun

def presets(scene,camera,P,materials,sun):
    shots=[
      ('银杏大道',P(22.5,2.95,1.72),P(78,2.65,5.22),31,'秋'),
      ('南门',P(-46.8,6.4,3.5),P(0,6.7,10.97),28,'夏'),
      ('孔子像',P(5.17,11.21,1.47),P(12.55,6.96,2.22),32,'秋'),
      ('教学楼副梯',P(33.3,-4.3,2.05),P(50.55,-8.1,4),25,'春'),
      ('二楼走廊',P(41,-14.1,6.42),P(70,-13.8,6.25),23,'秋'),
      ('崇文馆',(-74.7,7.77,2.83),(-117,-17.45,9.68),22,'夏'),
      ('报告厅',(-122.80,-35.19,6.85),(-146.83,-51.46,4),26,'夏'),
      ('阶梯教室',(-46.17,-113.12,3.38),(-61.35,-113.13,1.78),21,'夏'),
      ('一层长廊',P(36.25,-14.42,1.68),P(70,-13.96,1.79),23,'夏'),
      ('冬日大道',P(16.8,11.27,1.66),P(100,11.56,6.12),31,'冬'),
      ('校园全景',(348,-520,387),(15,-9,5),31,'春'),
      ('运动场',(96,179,2.87),(21,141,4.2),33,'夏'),
      ('弘毅楼入口',(81.42,-162.89,2.37),(92.6,-157.48,3.26),34,'夏')
    ]
    fall={'ginkgo':(2.9,1.05,.058),'maple':(2.2,.21,.15),'goldleaf':(1.85,.68,.16),'green':(1.15,.75,.42),'grass':(.92,.66,.48)}
    summer={'ginkgo':(.49,.68,.77),'camphor':(.72,.83,.66),'bloom':(.29,1.15,.2),'grass':(.69,.88,.85)}
    scene.frame_start=1
    scene.frame_end=len(shots)
    for f,(label,eye,at,lens,season) in enumerate(shots,1):
        title='%02d · %s · %s'%(f,label,season)
        c=camera(title,eye,at,lens)
        scene.timeline_markers.new(title,frame=f).camera=c
        if f==1:scene.camera=c
        for role,mat in materials.items():
            s=mat.node_tree.nodes.get('季节叶色')
            if s:
                factor={'夏':summer,'秋':fall,'冬':{'grass':(1,.69,.54)}}.get(season,{}).get(role,(1,1,1))
                s.inputs[2].default_value=(*factor,1)
                s.inputs[2].keyframe_insert('default_value',frame=f)
        sun.data.energy={'夏':3.25,'秋':4.1,'春':3.7,'冬':1.78}[season]
        sun.data.keyframe_insert('energy',frame=f)
        sun.location={'夏':(214,-193,245),'秋':(256,-62,146),'春':(223,-87,165),'冬':(173,-113,112)}[season]
        sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
        sun.keyframe_insert('rotation_euler',frame=f)
    for ob in scene.objects:
        if ob.name.startswith('叶簇') and any(x in ob.name for x in ('ginkgo','bloom','maple','gold','green')):
            for f,state in [(1,False),(10,True),(11,False)]:
                ob.hide_render=state
                ob.keyframe_insert('hide_render',frame=f)
    scene.frame_set(1)
    scene.render.filepath='//渲染输出/校园_'
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGB'
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.034
    scene.cycles.samples=64
    scene.cycles.max_bounces=5
    scene.cycles.diffuse_bounces=3
    scene.cycles.glossy_bounces=3
    scene.cycles.sample_clamp_indirect=6
    scene.view_settings.exposure=.2
    scene['渲染操作']='在时间轴选择 1 至 13 帧，再按 F12。图像菜单可另存为 PNG。'
