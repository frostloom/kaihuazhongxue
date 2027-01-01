"""Author a native Sequencer with the twelve movable cameras from the cut."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from level import *
assert ls.load_level(worldpath)
all_objects=actors.get_all_level_actors()
cams=sorted([a for a in all_objects if isinstance(a,u.CineCameraActor)],key=lambda a:a.get_actor_label())
assert len(cams)==len(chapters)==12
def build_cut(rushes):
    seqname='LS_Rushes' if rushes else 'LS_Kaihua'
    seqpath=base+seqname
    if assets.does_asset_exist(seqpath):
        seq=assets.load_asset(seqpath)
        for track in list(seq.get_tracks()):seq.remove_track(track)
        for b in list(seq.get_bindings()):b.remove()
    else:
        seq=tools.create_asset(seqname,base[:-1],u.LevelSequence,u.LevelSequenceFactoryNew())
    seq.set_display_rate(u.FrameRate(25,1))
    seq.set_playback_start(0)
    seq.set_playback_end(1440 if rushes else 1220)
    cuts=seq.add_track(u.MovieSceneCameraCutTrack)
    times=list(range(0,1441,120)) if rushes else [round(ch['start']*25) for ch in chapters]+[1220]
    for j,(cam,ch) in enumerate(zip(cams,chapters)):
        assert ch['name'] in cam.get_actor_label()
        binding=seq.add_possessable(cam)
        section=binding.add_track(u.MovieScene3DTransformTrack).add_section()
        first=j*120 if rushes else ch['first']
        section.set_range(first,first+120)
        channels=section.get_channels_by_type(u.MovieSceneScriptingDoubleChannel)
        assert len(channels)>=9
        last=None
        for i,p in enumerate(ch['track']):
            v,r=pose(p)
            yaw=r.yaw
            if last!=None:yaw+=round((last-yaw)/360.)*360.
            last=yaw
            for k,value in enumerate([v.x,v.y,v.z,0.,r.pitch,yaw]):
                channels[k].add_key(u.FrameNumber(first+i),float(value),interpolation=u.MovieSceneKeyInterpolation.LINEAR)
        for channel in channels[6:9]:channel.set_default(1.)
        cut=cuts.add_section()
        cut.set_range(times[j],times[j+1])
        cut.set_camera_binding_id(seq.get_binding_id(binding))
        mark('Keyed',ch['name'],times[j],times[j+1])
    assert assets.save_loaded_asset(seq,False)
    mark('Saved sequence',len(cuts.get_sections()))

build_cut(False)
build_cut(True)
