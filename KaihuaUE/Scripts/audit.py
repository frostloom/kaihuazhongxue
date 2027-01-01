"""Reload actual packages, check transforms, materials, cameras, cuts and placements."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from level import *
assert ls.load_level(worldpath)
all_objects=actors.get_all_level_actors()
sky,=[a for a in all_objects if a.get_actor_label().startswith('Clouds |')]
assert not sky.get_actor_enable_collision()
cams=sorted([a for a in all_objects if isinstance(a,u.CineCameraActor)],key=lambda a:a.get_actor_label())
assert len(cams)==len(chapters)==12
counts={}
tris=0
report=[]
for a in all_objects:
    name=a.get_actor_label()
    if not name[:3].isdigit():continue
    i=int(name[:3])
    c=a.get_component_by_class(u.StaticMeshComponent)
    assert c.get_collision_enabled()==u.CollisionEnabled.NO_COLLISION,name
    sm=c.get_editor_property('static_mesh')
    assert sm==assets.load_asset(path(i)) and c.get_material(0)==material(role(i)),name
    size=c.get_instance_count() if isinstance(c,u.InstancedStaticMeshComponent) else 1
    assert len(copies[i])==size,(name,len(copies[i]),size)
    counts[i]=size
    for j in set([0,size//2,size-1]):
        t=c.get_instance_transform(j,True) if size>1 else a.get_actor_transform()
        expect=transform(copies[i][j])
        assert (t.translation-expect.translation).length()<.1,(name,j,t.translation,expect.translation)
    faces=sm.get_num_triangles(0)
    assert faces>0,name
    tris+=faces*size
    report.append([i,name,role(i),size,faces])
mark('Reopened',len(counts),sum(counts.values()),tris)
assert len(counts)==len(gl['meshes']) and sum(counts.values())==107077
rushes=assets.load_asset(base+'LS_Rushes')
assert rushes.get_playback_end()==1440 and len(rushes.get_bindings())==12
assert assets.load_asset(base+'Render1080')
assert len(rushes.get_tracks()[0].get_sections())==12
for j,cut in enumerate(rushes.get_tracks()[0].get_sections()):
    assert cut.get_start_frame()==j*120 and cut.get_end_frame()==(j+1)*120
    b=next(x for x in rushes.get_bindings() if str(x.get_display_name())==cams[j].get_actor_label())
    assert cut.get_camera_binding_id().export_text()==rushes.get_binding_id(b).export_text()
seq=assets.load_asset(base+'LS_Kaihua')
assert seq.get_playback_end()==1220 and len(seq.get_bindings())==12
cuts=seq.get_tracks()[0].get_sections()
assert len(cuts)==12
for j,cut in enumerate(cuts):
    assert cut.get_start_frame()==round(chapters[j]['start']*25)
    ident=cut.get_camera_binding_id().export_text()
    b=next(x for x in seq.get_bindings() if str(x.get_display_name())==cams[j].get_actor_label())
    mark('Cut',j,cams[j].get_actor_label(),b.get_display_name(),ident,seq.get_binding_id(b).export_text())
    assert ident==seq.get_binding_id(b).export_text() and len(ident)>20
result=dict(engine=u.SystemLibrary.get_engine_version(),generator=gl['asset']['generator'],actors=len(all_objects),meshes=len(counts),instances=sum(counts.values()),triangles=tris,cameras=[c.get_actor_label() for c in cams],cuts=[s.get_start_frame() for s in cuts],frames=seq.get_playback_end(),geometry=sorted(report))
(ROOT/'Proofs').mkdir(exist_ok=True)
(ROOT/'Proofs'/'Audit.json').write_text(json.dumps(result,indent=1,ensure_ascii=False),encoding='utf8')
mark('Audit OK')
