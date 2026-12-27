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
      'clipped':('forest.jpg',.82,.79,.009,.31),
      'wood':('bark.jpg',1.06,.72,.021,.61),
      'mountain':('forest.jpg',125,.87,.3,.5),
      'turf':('lawn.jpg',1.35,.45,.006,.46),
      'hardcourt':('wall.jpg',1.17,.28,.002,.23),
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
    if role in ['ginkgo','bloom','maple','goldleaf','green','camphor','pine','grass','verge']:
        tone=node(nt,'MixRGB',-255,580)
        tone.blend_type='MULTIPLY'
        tone.name=tone.label='季节叶色'
        tone.inputs[0].default_value=1
        link(base,tone.inputs[1])
        base=tone.outputs[0]
        link(base,bs.inputs['Base Color'])
        if nt.nodes.get('Translucent BSDF'):
            link(base,nt.nodes.get('Translucent BSDF').inputs[0])
    if role in ('clipped','hedge0','hedge1','hedge2'):
        bs.inputs['Specular IOR Level'].default_value=.19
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
        if role=='grass':
            # Blend the blades into the mottled soil at both walking and aerial scales.
            noise=node(nt,'TexNoise',-812,-645)
            noise.inputs['Scale'].default_value=.84
            noise.inputs['Detail'].default_value=6.5
            noise.inputs['Roughness'].default_value=.71
            link(coord.outputs['Object'],noise.inputs['Vector'])
            patch=node(nt,'ValToRGB',-427,-647)
            lo,hi=patch.color_ramp.elements
            lo.position=.29
            lo.color=(.29,.40,.25,1)
            hi.position=.72
            hi.color=(1.03,.91,.69,1)
            link(noise.outputs['Fac'],patch.inputs[0])
            tint=node(nt,'MixRGB',-17,560)
            tint.blend_type='MULTIPLY'
            tint.inputs[0].default_value=.91
            link(mix.outputs[0],tint.inputs[1])
            link(patch.outputs[0],tint.inputs[2])
            link(tint.outputs[0],bs.inputs['Base Color'])
        if role=='paving':
            # Dry mineral, dark capillary patches and barely wet reflective grain.
            damp=node(nt,'TexNoise',-1080,-655)
            link(coord.outputs['Object'],damp.inputs['Vector'])
            damp.inputs['Scale'].default_value=.43
            damp.inputs['Detail'].default_value=5
            damp.inputs['Roughness'].default_value=.62
            wet=node(nt,'ValToRGB',-752,-692)
            wet.color_ramp.interpolation='EASE'
            for e,x in zip(wet.color_ramp.elements,(.37,.62)):e.position=x
            link(damp.outputs['Fac'],wet.inputs[0])
            tone=node(nt,'MixRGB',-60,471)
            tone.blend_type='MULTIPLY'
            tone.inputs[2].default_value=(.56,.60,.63,1)
            link(wet.outputs[0],tone.inputs[0])
            link(mix.outputs[0],tone.inputs[1])
            link(tone.outputs[0],bs.inputs['Base Color'])
            rough=node(nt,'Math',-413,-581)
            rough.operation='MULTIPLY_ADD'
            rough.inputs[1].default_value=-.334
            rough.inputs[2].default_value=.69
            link(wet.outputs[0],rough.inputs[0])
            link(rough.outputs[0],bs.inputs['Roughness'])
            coat=node(nt,'Math',-403,-819)
            coat.operation='MULTIPLY'
            coat.inputs[1].default_value=.21
            link(wet.outputs[0],coat.inputs[0])
            link(coat.outputs[0],bs.inputs['Coat Weight'])
            bs.inputs['Coat Roughness'].default_value=.248
            bs.inputs['Coat IOR'].default_value=1.337
            link(bump.outputs[0],bs.inputs['Coat Normal'])
    # Aerial perspective on the forested slopes. Only camera rays see the haze.
    if role.startswith('forest') or role in ('mountain','river'):
        # Keep both banks at the same contrast as their surroundings at aerial heights.
        distance=node(nt,'CameraData',-1260,865)
        loc=node(nt,'NewGeometry',-1450,1180)
        radius=node(nt,'VectorMath',-1120,1150)
        radius.operation='LENGTH'
        link(loc.outputs['Position'],radius.inputs[0])
        span=node(nt,'Math',-812,881)
        span.operation='MINIMUM'
        link(radius.outputs['Value'],span.inputs[0])
        link(distance.outputs['View Distance'],span.inputs[1])
        falloff=node(nt,'MapRange',-535,815)
        falloff.interpolation_type='SMOOTHSTEP'
        for i,value in enumerate((240,1450,0,.48),1):falloff.inputs[i].default_value=value
        link(span.outputs[0],falloff.inputs[0])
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
    if role in ('rainWater','wetStone'):
        # Leave the paver and its incident shadows visible through the film of rain.
        separate=node(nt,'SeparateColor',-745,645)
        link(base,separate.inputs[0])
        depth=separate.outputs[0]
        uv=node(nt,'TexCoord',-1220,10)
        noise=node(nt,'TexNoise',-981,34)
        link(uv.outputs['Object'],noise.inputs['Vector'])
        noise.inputs['Scale'].default_value=16
        noise.inputs['Detail'].default_value=3
        bump=node(nt,'Bump',-328,-110)
        bump.inputs['Distance'].default_value=.003
        bump.inputs['Strength'].default_value=.32
        link(noise.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs[0],bs.inputs['Normal'])
        ramp=node(nt,'ValToRGB',-479,671)
        ramp.color_ramp.elements[0].position=.05
        ramp.color_ramp.elements[0].color=(.39,.39,.39,1)
        ramp.color_ramp.elements[1].position=.67
        ramp.color_ramp.elements[1].color=(.052,.052,.052,1)
        link(depth,ramp.inputs['Fac'])
        link(ramp.outputs[0],bs.inputs['Roughness'])
        nt.links.remove(bs.inputs['Base Color'].links[0])
        bs.inputs['Base Color'].default_value=(.026,.036,.042,1)
        bs.inputs['IOR'].default_value=1.338
        bs.inputs['Coat Weight'].default_value=.72
        link(ramp.outputs[0],bs.inputs['Coat Roughness'])
        veil=node(nt,'BsdfTransparent',205,640)
        opacity=node(nt,'ValToRGB',-90,933)
        opacity.color_ramp.elements[0].color=(0,0,0,1)
        opacity.color_ramp.elements[1].color=(.70,.70,.70,1)
        opacity.color_ramp.elements.new(.109).color=(.34,.34,.34,1)
        link(depth,opacity.inputs[0])
        blend=node(nt,'MixShader',550,540)
        link(opacity.outputs[0],blend.inputs[0])
        link(veil.outputs[0],blend.inputs[1])
        link(bs.outputs[0],blend.inputs[2])
        link(blend.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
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
    for x,ys in [(-54,(98,114,130,146,162,178)),(-68,(98,114,130,146,162,178)),(-41,(90,110,130,150,170,190)),(-82,(118,136,154))]:
        for y in ys:area(link,'风雨馆 · 场地照明',(x,y,11.7),8,1380,(.98,.985,1))
    area(link,'弘毅楼 · 檐下天光',(85.32,-161.02,4.19),6.4,402,(.86,.925,1),(92.6,-157.48,2.83),2.25)
    area(link,'崇化广场 · 旗面天光',(-93,-5.2,17.2),4,335,(1,.96,.91),(-92,-9.74,15.9))
    for j in range(24):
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
    # The brightest sky patch is at 59.646% of the equirectangular width.
    sky_axis=node(nt,'VectorRotate',-761,216)
    sky_axis.name=sky_axis.label='天空朝向'
    sky_axis.rotation_type='Z_AXIS'
    origin=node(nt,'TexCoord',-1020,216)
    nt.links.new(origin.outputs['Generated'],sky_axis.inputs['Vector'])
    nt.links.new(sky_axis.outputs[0],env.inputs[0])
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
      ('弘毅楼入口',(81.42,-162.89,2.37),(92.6,-157.48,3.26),34,'夏'),
      ('馆内篮球场',(-69.7,118.5,4.5),(-59,141,3.55),23,'夏'),
      ('羽毛球场',(-70,96,3.4),(-56.5,108,2.5),24,'夏'),
      ('乒乓球区',(-63,158,2.57),(-55,166,1.75),26,'夏'),
      ('游泳池',(-12.4,102,4.38),(-6.5,133,3.4),24,'夏'),
      ('C栋北梯',P(177,-6,2.3),P(161,-13.1,3.16),25,'秋'),
      ('食堂南梯',(44,-16,1.8),(62,-7,3),26,'秋'),
      ('公寓台阶',(49,-107,1.95),(70,-99,4),27,'春'),
      ('大道布告栏',(7.7,-19.35,1.65),(12.15,-11.2,1.62),25,'秋'),
      ('食堂西梯',(28,7,2.2),(43,19,3.28),24,'秋'),
      ('室外篮球场',(-146.9,58.53,2.31),(-151.75,44.26,3.42),29,'夏'),
      ('文馨居',(81.5,-93.8,13),(92,-78.4,13.4),31,'春'),
      ('南门环岛',(143,-288,51),(105,-208,5),31,'夏'),
      ('雨后大道',P(22.4,1.31,1.08),P(38.4,2.1,1.34),29,'秋'),
      ('蔷薇花墙',(-38.58,-203.7,1.74),(-34.88,-202.81,1.45),30,'春'),
      ('南门门卫',(109,-216,2.1),(119.5,-201,2.3),31,'夏'),
      ('寝室南侧石阶',(62.4,-127.47,1.67),(74.7,-126.73,2.73),30,'秋'),
      ('秋日银杏大道',P(22.4,1.24,1.22),P(44,2.46,1.67),27,'秋')
    ]
    fall={'ginkgo':(2.9,1.05,.058),'maple':(2.2,.21,.15),'goldleaf':(1.85,.68,.16),'green':(1.15,.75,.42),'grass':(.81,.78,.59),'bloom':(.52,.91,.18)}
    summer={'ginkgo':(.49,.68,.77),'camphor':(.72,.83,.66),'bloom':(.29,1.15,.2),'grass':(.69,.88,.85)}
    fall['verge']=(1.13,.91,.66)
    summer['verge']=(.73,.92,.78)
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
                factor={'夏':summer,'秋':fall,'冬':{'grass':(1,.69,.54),'verge':(.85,.66,.47)}}.get(season,{}).get(role,(1,1,1))
                s.inputs[2].default_value=(*factor,1)
                s.inputs[2].keyframe_insert('default_value',frame=f)
        sun.data.energy={'夏':3.25,'秋':4.1,'春':3.7,'冬':1.78}[season]
        if label=='雨后大道':sun.data.energy=6.15
        if label=='秋日银杏大道':sun.data.energy=5.15
        sun.data.keyframe_insert('energy',frame=f)
        sun.location={'夏':(214,-193,245),'秋':(256,-62,146),'春':(223,-87,165),'冬':(173,-113,112)}[season]
        if label=='雨后大道':sun.location=(-177,245,64)
        if label=='秋日银杏大道':sun.location=(188,186,142)
        if label=='寝室南侧石阶':sun.location=(-171,-202,261)
        sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
        sun.keyframe_insert('rotation_euler',frame=f)
        sky_angle=scene.world.node_tree.nodes['天空朝向'].inputs['Angle']
        sky_angle.default_value=(.5-.59646)*2*math.pi-math.atan2(sun.location.y,sun.location.x)
        sky_angle.keyframe_insert('default_value',frame=f)
    for ob in scene.objects:
        if ob.name.startswith('落银杏') and '分布' in ob.name:
            for f,shot in enumerate(shots,1):
                ob.hide_render=shot[-1]!='秋'
                ob.keyframe_insert('hide_render',frame=f)
        if ob.name.startswith('月季 · 花冠') or (ob.name.startswith('花境') and '分布' in ob.name):
            spring=ob.name.startswith('月季 · 花冠 · 春')
            for f,shot in enumerate(shots,1):
                ob.hide_render=shot[-1]=='冬' or (spring and shot[-1]!='春')
                ob.keyframe_insert('hide_render',frame=f)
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
    scene['渲染操作']='在时间轴选择 1 至 30 帧，再按 F12。图像菜单可另存为 PNG。'
