"""Create an editor-native instance actor and import the campus surface maps."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from campus import *
# Flat source textures from the Blender project.
for p in bridge.glob('T_*.jpg'):
    if assets.does_asset_exist(base+'Textures/'+p.stem):continue
    t=u.AssetImportTask()
    t.filename=str(p)
    t.destination_path=base+'Textures'
    t.automated=True
    t.save=True
    tools.import_asset_tasks([t])
    assert assets.does_asset_exist(base+'Textures/'+p.stem)
sky=assets.load_asset(base+'Textures/T_sky4k')
sky.set_editor_property('never_stream',True)
assets.save_loaded_asset(sky,False)
bp_path=base+'BP_Grove'
if not assets.does_asset_exist(bp_path):
    factory=u.BlueprintFactory()
    factory.set_editor_property('parent_class',u.Actor)
    bp=tools.create_asset('BP_Grove',base[:-1],u.Blueprint,factory)
    subsystem=u.get_engine_subsystem(u.SubobjectDataSubsystem)
    root=subsystem.k2_gather_subobject_data_for_blueprint(bp)[0]
    handle,reason=subsystem.add_new_subobject(u.AddNewSubobjectParams(parent_handle=root,new_class=u.HierarchicalInstancedStaticMeshComponent,blueprint_context=bp))
    assert u.SubobjectDataBlueprintFunctionLibrary.is_handle_valid(handle),reason
    subsystem.rename_subobject(handle,u.Text('Instances'))
    u.BlueprintEditorLibrary.compile_blueprint(bp)
    assert assets.save_loaded_asset(bp,False)
cls=assets.load_blueprint_class(bp_path)
act=u.get_editor_subsystem(u.EditorActorSubsystem)
a=act.spawn_actor_from_class(cls,u.Vector(0,0,0))
comp=a.get_component_by_class(u.HierarchicalInstancedStaticMeshComponent)
comp.set_static_mesh(assets.load_asset(path(180)))
comp.add_instances([transform(n) for n in copies[180]],False,False,False)
assert comp.get_instance_count()==len(copies[180])
mark('Setup complete')
