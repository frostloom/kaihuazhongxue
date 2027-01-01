from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from campus import *
name='Render1080'
conf=assets.load_asset(base+name) if assets.does_asset_exist(base+name) else tools.create_asset(name,base[:-1],u.MoviePipelinePrimaryConfig,u.MoviePipelinePrimaryConfigFactory())
assert conf
out=conf.find_or_add_setting_by_class(u.MoviePipelineOutputSetting)
out.output_directory=u.DirectoryPath(path='{project_dir}/Saved/Frames')
out.file_name_format='KH_{frame_number}'
out.output_resolution=u.IntPoint(1920,1080)
out.zero_pad_frame_numbers=4
out.override_existing_output=True
out.use_custom_playback_range=False
conf.find_or_add_setting_by_class(u.MoviePipelineDeferredPassBase)
conf.find_or_add_setting_by_class(u.MoviePipelineImageSequenceOutput_PNG)
aa=conf.find_or_add_setting_by_class(u.MoviePipelineAntiAliasingSetting)
aa.temporal_sample_count=1
aa.spatial_sample_count=1
aa.override_anti_aliasing=True
aa.anti_aliasing_method=u.AntiAliasingMethod.AAM_TSR
aa.engine_warm_up_count=20
aa.render_warm_up_count=12
aa.render_warm_up_frames=True
assert assets.save_loaded_asset(conf,False)
mark('MRQ ready',out.output_directory)
