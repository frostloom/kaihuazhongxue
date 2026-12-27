"""Render actual moving-camera frames in Blender. See 渲染说明.md."""
import sys,time,bpy
import numpy as np
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from journey import shots,pose,FPS,FRAMES
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
test='--proof' in args
dest=Path(bpy.data.filepath).parent/'考据/过程截图'/('v10分镜' if test else 'v10影片')
dest.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'
scene.render.use_persistent_data=True
scene.eevee.taa_render_samples=4 if test else 16
scene.eevee.shadow_pool_size='1024'
scene.eevee.shadow_ray_count=2
scene.eevee.use_raytracing=True
scene.eevee.shadow_resolution_scale=.82
scene.render.resolution_percentage=35 if test else 100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=97
scene.render.fps=FPS
scene.render.use_motion_blur=False
scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=1.14
if hasattr(scene.eevee,'use_fast_gi'):scene.eevee.use_fast_gi=True
if hasattr(scene.eevee,'fast_gi_method'):scene.eevee.fast_gi_method='AMBIENT_OCCLUSION_ONLY'
scene.timeline_markers.clear()
cam=bpy.data.objects.new('漫游镜头',bpy.data.cameras.new('漫游镜头'))
scene.collection.objects.link(cam)
cam.data.clip_start=.12
cam.data.clip_end=7000
# Work on temporary copies. A fixed radius around the whole move keeps the
# same plants visible for every frame, including reflective and shadow passes.
plants=[(ob,ob.data) for ob in scene.objects if ob.type=='MESH' and 'prototype' in ob.data
        and ob.data['prototype'].get('web_role') in ('floret','verge')]
def nearby(shot):
    midpoint=(Vector(shot[3])+Vector(shot[4]))*.5
    for obj,source in plants:
        points=np.empty((len(source.vertices),3),'f')
        source.vertices.foreach_get('co',points.ravel())
        keep=np.linalg.norm(points-np.array(midpoint),axis=1)<90
        prev=obj.data
        mesh=bpy.data.meshes.new(source.name+' · 近景')
        mesh.vertices.add(int(keep.sum()))
        mesh.vertices.foreach_set('co',points[keep].ravel())
        for key in ('转角','比例'):
            source.attributes[key].data.foreach_get('vector',points.ravel())
            mesh.attributes.new(key,'FLOAT_VECTOR','POINT').data.foreach_set('vector',points[keep].ravel())
        mesh.update()
        obj.data=mesh
        if prev!=source and not prev.users:bpy.data.meshes.remove(prev)

def avenue_cycles():
    prefs=bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type='CUDA'
        prefs.refresh_devices()
        for d in prefs.devices:d.use=(d.type=='CUDA')
        if not any(d.use for d in prefs.devices):return
    except (RuntimeError,TypeError):return
    scene.render.engine='CYCLES'
    scene.cycles.device='GPU'
    scene.cycles.samples=6 if test else 24
    scene.cycles.adaptive_threshold=.036
    scene.cycles.use_denoising=True

for n in [int(x) for x in args if x.isdecimal()] or range(1,len(shots)+1):
    shot=shots[n-1]
    scene.frame_set(shot[1])
    nearby(shot)
    scene.render.engine='BLENDER_EEVEE'
    if n==4:avenue_cycles()
    print('BEGIN',n,shot[0],scene.render.engine,flush=True)
    for lamp in scene.objects:
        if lamp.type!='LIGHT' or lamp.data.type=='SUN':continue
        lamp.hide_render=not (('弘毅楼' in lamp.name and n==8) or ('旗面' in lamp.name and n in (9,14)) or ('外廊' in lamp.name and n in (4,5,7,10,17)))
    # Use the full shadow pool only for nearby architecture.
    scene.eevee.use_raytracing=n not in (1,11,18)
    scene.eevee.shadow_resolution_scale=.46 if n in (1,18) else .82
    scene.camera=cam
    cam.data.lens=shot[2]
    t=time.time()
    for i in ([0,FRAMES//2,FRAMES-1] if test else range(FRAMES)):
        output=dest/('%02d_%03d.jpg'%(n,i))
        if not test and output.exists() and '--overwrite' not in args:continue
        eye,aim=pose(shot,i)
        cam.location=eye
        cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(output)
        bpy.ops.render.render(write_still=True)
    print('SHOT',n,shot[0],round(time.time()-t,1),flush=True)
