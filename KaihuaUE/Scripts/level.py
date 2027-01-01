"""Build a non-partitioned UE map from the native Blender campus and its camera data."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from surfaces import *
ls=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
grove=assets.load_blueprint_class(base+'BP_Grove')
worldpath=base+'Campus'
chapters=gl['asset']['extras']['chapters']
zero=u.Vector(0,0,0)
def make(typ,label,group,loc=zero,rot=u.Rotator()):
    a=actors.spawn_actor_from_class(typ,loc,rot)
    assert a,label
    a.set_actor_label(label)
    a.set_folder_path(group)
    return a
def moveable(comp):
    comp.set_mobility(u.ComponentMobility.MOVABLE)
def setprops(obj,**props):
    for k,v in props.items():obj.set_editor_property(k,v)
def material(r):
    mat=assets.load_asset(matpath(r))
    assert mat,r
    return mat
def lights():
    sky=make(u.StaticMeshActor,'Clouds | 清水湾天光','00_Light')
    sc=sky.static_mesh_component
    sc.set_static_mesh(assets.load_asset('/Engine/BasicShapes/Sphere'))
    sc.set_material(0,material('sky'))
    sc.set_collision_profile_name('NoCollision')
    sc.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
    sky.set_actor_enable_collision(False)
    sc.set_cast_shadow(False)
    sky.set_actor_scale3d(u.Vector(5000,5000,5000))
    key=make(u.DirectionalLight,'Autumn | 银杏午后','00_Light',u.Vector(0,0,3500),u.Rotator(pitch=-32,yaw=-61))
    comp=key.get_component_by_class(u.DirectionalLightComponent)
    moveable(comp)
    comp.set_intensity(4.35)
    comp.set_light_color(u.LinearColor(1.,.812,.57,1.))
    setprops(comp,dynamic_shadow_distance_movable_light=14500.,dynamic_shadow_cascades=4,light_source_angle=1.45,shadow_bias=.36,contact_shadow_length=.035)
    sky_actor=make(u.SkyLight,'Sky fill | 天空漫射','00_Light',u.Vector(0,0,1200))
    c=sky_actor.get_component_by_class(u.SkyLightComponent)
    moveable(c)
    setprops(c,sky_distance_threshold=120000.,lower_hemisphere_is_black=True,lower_hemisphere_color=u.LinearColor(.48,.40,.33,1.))
    c.set_light_color(u.LinearColor(1.,.93,.82,1.))
    c.set_intensity(1.24)
    c.set_editor_property('real_time_capture',True)
    mist=make(u.ExponentialHeightFog,'Mist | 远山薄雾','00_Light',u.Vector(0,0,50))
    c=mist.get_component_by_class(u.ExponentialHeightFogComponent)
    c.set_fog_density(.017)
    c.set_fog_height_falloff(.19)
    c.set_start_distance(3000.)
    post=make(u.PostProcessVolume,'Autumn film | 金秋','00_Light')
    post.set_editor_property('unbound',True)
    s=post.get_editor_property('settings')
    for k,v in dict(auto_exposure_method=u.AutoExposureMethod.AEM_MANUAL,auto_exposure_apply_physical_camera_exposure=False,auto_exposure_bias=.0,ambient_occlusion_intensity=.85,bloom_intensity=.25,vignette_intensity=.21,screen_space_reflection_intensity=95.,motion_blur_amount=0.).items():
        setattr(s,'override_'+k,True)
        setattr(s,k,v)
    post.set_editor_property('settings',s)
def pose(p):
    pos=xyz(p[0])
    return pos,u.MathLibrary.find_look_at_rotation(pos,xyz(p[1]))
def views():
    for i,ch in enumerate(chapters):
        pos,rot=pose(ch['track'][0])
        cam=make(u.CineCameraActor,'KH%02d · '%(i+1)+ch['name'],'01_Cameras',pos,rot)
        cc=cam.get_cine_camera_component()
        fs=cc.get_editor_property('filmback')
        fs.sensor_width=36.
        fs.sensor_height=20.25
        focus=cc.get_editor_property('focus_settings')
        focus.focus_method=u.CameraFocusMethod.DISABLE
        setprops(cc,filmback=fs,focus_settings=focus,current_focal_length=float(ch['lens']))
    pos,rot=pose(chapters[2]['track'][45])
    pos.z=170.
    make(u.PlayerStart,'Start | 银杏大道','01_Cameras',pos,u.Rotator(yaw=rot.yaw))
def place():
    for i,item in enumerate(gl['meshes']):
        r=role(i)
        sm=assets.load_asset(path(i))
        assert sm,path(i)
        mat=material(r)
        if sm.get_material(0)!=mat:
            sm.set_material(0,mat)
            assert assets.save_loaded_asset(sm,False)
        batch=copies[i]
        label='%03d '%i+item['name']
        if len(batch)==1:
            a=make(u.StaticMeshActor,label,'02_Campus/'+r)
            c=a.static_mesh_component
            c.set_static_mesh(sm)
            a.set_actor_transform(transform(batch[0]),False,True)
        else:
            a=make(grove,label,'03_Instances/'+r)
            c=a.get_component_by_class(u.HierarchicalInstancedStaticMeshComponent)
            c.set_static_mesh(sm)
            c.add_instances([transform(n) for n in batch],False,False,False)
            assert c.get_instance_count()==len(batch)
        # A merged campus mesh can enclose the entire avenue in one convex hull.
        c.set_collision_profile_name('NoCollision')
        c.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
        if r in ('fallen','rainWater','wetStone','verge','floret','pool','river','window','insidePane') or r.startswith('forest'):
            c.set_cast_shadow(False)
        if r in ('verge','floret'):c.set_cull_distances(6000,9300)
        if r=='fallen':c.set_cull_distances(4500,7800)
        if i%50==0:mark('Placed',i,label,mat.get_name())
    mark('All placed')
if __name__=='__main__':
    if not assets.does_asset_exist(worldpath):
        assert ls.new_level(worldpath)
    else:
        assert ls.load_level(worldpath)
        for a in actors.get_all_level_actors():
            if str(a.get_folder_path()).startswith(('00_','01_','02_','03_')):actors.destroy_actor(a)
    lights()
    views()
    place()
    assert ls.save_current_level()
    mark('Saved map',len(actors.get_all_level_actors()))
