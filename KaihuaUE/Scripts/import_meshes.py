from pathlib import Path
import sys,time
sys.path.insert(0,str(Path(__file__).parent))
from campus import *
start=time.time()
mark('Importing',gl['asset']['generator'])
for i,m in enumerate(gl['meshes']):
    if assets.does_asset_exist(path(i)):continue
    sm=make_mesh(i)
    mark(i,m['name'],sm.get_num_triangles(0),len(copies[i]),round(time.time()-start,2))
    if i%24==23:u.SystemLibrary.collect_garbage()
mark('COMPLETE',len(gl['meshes']),sum(map(len,copies.values())))
