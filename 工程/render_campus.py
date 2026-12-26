"""Blender -b <campus.blend> -P render_campus.py -- 1 3 5 [--proof] [--cpu]"""
import bpy
import sys
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
scene=bpy.context.scene
root=Path(bpy.data.filepath).parent
test='--proof' in args
poster='--poster' in args
dest=root/('考据/过程截图/v8试光' if test else '预览/渲染')
dest.mkdir(exist_ok=True,parents=True)
if '--cpu' not in args:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for engine in ['CUDA','HIP','METAL']:
        try:
            prefs.compute_device_type=engine
            prefs.refresh_devices()
            if not any(d.type==engine for d in prefs.devices):continue
            for d in prefs.devices:d.use=(d.type==engine)
            scene.cycles.device='GPU'
            print('GPU',engine,flush=True)
            break
        except (TypeError,RuntimeError):
            pass
if poster:
    scene.render.resolution_x=3200
    scene.render.resolution_y=1800
    scene.render.resolution_percentage=100
    scene.cycles.samples=80
    scene.cycles.adaptive_threshold=.019
elif test:
    scene.render.resolution_percentage=40
    scene.cycles.samples=5
else:
    scene.cycles.samples=42
scene.render.use_persistent_data=True
scene.render.use_file_extension=True
cams={m.frame:m.camera for m in scene.timeline_markers if m.camera}
for f in ([30] if poster else [int(arg) for arg in args if arg.isdecimal()] or sorted(cams)):
    scene.frame_set(f)
    scene.camera=cams[f]
    out=root/'开化中学·金秋宣传图.png' if poster else dest/(cams[f].name.replace(' · ','_')+'.png')
    scene.render.filepath=str(out)
    print('Rendering',f,out,flush=True)
    try:
        bpy.ops.render.render(write_still=True)
    except RuntimeError:
        if scene.cycles.device!='GPU':raise
        scene.cycles.device='CPU'
        scene.render.use_persistent_data=False
        print('Retrying on CPU',flush=True)
        bpy.ops.render.render(write_still=True)
