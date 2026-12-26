"""Camera tracks in campus coordinates (east, north, elevation in metres)."""
from math import sin,pi
FPS=25
FRAMES=120
LAP=20

def P(s,r,z):
    return (80.204-.49870129*s+.86677392*r,-178.267+.86677392*s+.49870129*r,z)

# Name, seasonal light preset, lens, two eyes and two look-at targets, midpoint arc offset.
shots=[
 ('清水湾畔',11,34,(350,-518,367),(261,-439,296),(18,-6,3),(5,-22,6),(-8,1,5)),
 ('南门',2,29,P(-54,8.5,3.05),P(-42,5.75,4.7),P(0,6.8,10.95),P(0,6.55,11.42),(0,0,-.15)),
 ('万世师表',3,34,P(4.78,10.42,1.52),P(6.28,12.59,1.94),P(12.42,6.52,2.46),P(12.92,6.54,2.54),(.22,-.12,0)),
 ('银杏大道',26,31,P(21.4,1.67,.84),P(30.4,2.39,1.72),P(65,3.05,1.24),P(87,1.74,5.5),(-.16,-.14,-.15)),
 ('教学楼副梯',4,26,P(32,-3.96,1.92),P(38.66,-3.83,3.78),P(49.35,-8.69,4.08),P(52.53,-8.52,5.05),(.35,.19,-.21)),
 ('二楼走廊',5,25,P(40,-13.91,6.39),P(46.79,-13.77,6.48),P(70,-14.52,6.41),P(72,-12.02,6.32),(.02,.01,0)),
 ('一层长廊',9,24,P(35,-14.73,1.64),P(42.4,-14.35,1.75),P(68,-14.1,1.82),P(69,-13.73,1.89),(0,0,-.04)),
 ('弘毅楼',13,32,(80.31,-163.04,2.11),(81.49,-162.94,2.72),(92.3,-157.42,3.34),(92.33,-157.21,3.55),(0,.1,.05)),
 ('崇文馆',6,22,(-68.7,6.81,3.01),(-75.71,9.05,5.52),(-116,-16.74,9.85),(-116.9,-17.45,9.97),(0,.3,-.3)),
 ('笃志楼',18,25,P(180,-7.68,1.73),P(174,-6.18,2.57),P(162,-12.9,3.45),P(161,-13.31,3.98),(.11,.14,-.06)),
 ('运动场',12,33,(99,186,3.65),(91,168,2.16),(21,142,4.42),(25,137,4.28),(-.8,0,-.4)),
 ('泳池畔',17,27,(-13.2,101.6,4.6),(-8.1,104.4,3.3),(-5.3,131,2.72),(-4.4,135,2.52),(.18,-.35,-.12)),
 ('大道一隅',21,28,(9.52,-25.7,1.71),(6.24,-19.52,1.62),(12,-12,1.73),(10.4,-11.4,1.69),(-.39,0,0)),
 ('崇化广场',6,25,(-45,-33.6,1.43),(-53,-36.12,2.85),(-93,-34.5,2.63),(-103,-24.2,4.16),(-.08,-.23,-.24)),
 ('思源楼',19,26,(41.35,-16.83,1.71),(47.22,-16.11,2.64),(61,-6.75,3.76),(63,-6.84,3.47),(0,-.33,0)),
 ('生活区',20,28,(48.42,-107.22,1.81),(53.16,-105.85,2.64),(68,-100,3.61),(69,-99,4.48),(0,-.23,-.18)),
 ('冬日大道',10,32,P(16.7,11.5,1.67),P(27.33,11.06,2.08),P(100,11.7,6.1),P(104,10.06,6.26),(.08,0,-.08)),
 ('山水之间',11,32,(-232,-321,265),(-348,-389,381),(8,6,2),(8,8,3),(-6,7,5)),
 ('江东南路',2,31,(143,-288,51),(126,-254,33),(108,-213,0),(93,-181,11),(-1,1,1)),
 ('林荫球场',4,30,(-143.1,63.33,2.18),(-148.9,58.46,3.12),(-149.7,44.01,3.06),(-152.61,43.2,3.29),(-.28,.48,0)),
 ('花墙',11,41,(-39.58,-202.94,1.63),(-37.5,-203.9,1.71),(-34.27,-203.65,1.56),(-33.37,-203.37,1.51),(-.18,-.16,.014)),
 ('公寓阳台',24,32,(78.5,-95,12.16),(84.21,-92.26,14.05),(89.6,-77.65,12.4),(95,-78.4,14.1),(-.27,-.43,.14)),
 ('寝室南侧石阶',29,29,(62.15,-127.49,1.46),(67.48,-127.17,2.19),(74.7,-126.73,2.91),(77.5,-126.56,3.52),(.0,.21,-.09))
]
order=[1,19,2,3,4,5,7,6,8,10,14,9,20,11,12,13,15,23,16,22,21,17,18]
def pose(shot,index):
    label,preset,lens,a,b,c,d,arc=shot
    t=index/(FRAMES-1)
    t=t-.26*sin(2*pi*t)/(2*pi)
    eye=[x+(y-x)*t+z*sin(pi*t) for x,y,z in zip(a,b,arc)]
    aim=[x+(y-x)*t for x,y in zip(c,d)]
    return eye,aim

def install(scene,materials,sun):
    """An editable second scene. It shares buildings and leaves with the still cameras.
    A separate frame range keeps both sets of lighting/season keys independent.
    """
    import bpy
    from mathutils import Vector
    film=bpy.data.scenes.new('开化中学 · 宣传片分镜')
    for coll in scene.collection.children:film.collection.children.link(coll)
    film.world=scene.world.copy()
    film.world.node_tree.animation_data_clear()
    sky_angle=film.world.node_tree.nodes['天空朝向'].inputs['Angle']
    film.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=1.14
    film.render.engine='BLENDER_EEVEE'
    film.eevee.taa_render_samples=12
    film.eevee.shadow_pool_size='1024'
    film.eevee.use_raytracing=True
    film.render.resolution_x=1920
    film.render.resolution_y=1080
    film.render.resolution_percentage=100
    film.render.fps=FPS
    film.view_settings.view_transform='AgX'
    film.view_settings.look='AgX - Medium High Contrast'
    film.view_settings.exposure=.2
    film.render.filepath='//渲染输出/分镜_'
    film.frame_start=101
    film.frame_end=100+FRAMES*len(order)
    changes=[m.node_tree.nodes.get('季节叶色') for m in materials.values()]
    leaves=[o for o in scene.objects if o.name.startswith('叶簇') and o.animation_data]
    seasonal=[o for o in scene.objects if o.name.startswith(('月季 · 花冠','落银杏')) and o.animation_data]
    for ix,num in enumerate(order):
        shot=shots[num-1]
        scene.frame_set(shot[1])
        first=film.frame_start+ix*FRAMES
        name='镜头 %02d · '%(ix+1)+shot[0]
        cam=bpy.data.objects.new(name,bpy.data.cameras.new(name))
        film.collection.objects.link(cam)
        cam.data.lens=shot[2];cam.data.clip_start=.12;cam.data.clip_end=7000
        film.timeline_markers.new(name,frame=first).camera=cam
        if ix==0:film.camera=cam
        for f in list(range(0,FRAMES-1,4))+[FRAMES-1]:
            eye,aim=pose(shot,f)
            cam.location=eye
            cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler('XYZ',cam.rotation_euler)
            cam.keyframe_insert('location',frame=first+f)
            cam.keyframe_insert('rotation_euler',frame=first+f)
        for t in [first,first+FRAMES-1]:
            sky_angle.default_value=scene.world.node_tree.nodes['天空朝向'].inputs['Angle'].default_value
            sky_angle.keyframe_insert('default_value',frame=t)
            sun.keyframe_insert('rotation_euler',frame=t)
            sun.data.keyframe_insert('energy',frame=t)
            for node in changes:
                if node:node.inputs[2].keyframe_insert('default_value',frame=t)
        for ob in seasonal:
            ob.keyframe_insert('hide_render',frame=first)
        if ix==0 or shot[1]==10 or shots[order[ix-1]-1][1]==10:
            for ob in leaves:
                ob.hide_render=shot[1]==10
                ob.keyframe_insert('hide_render',frame=first)
    film.frame_set(film.frame_start)
    scene.frame_set(1)
    return film
