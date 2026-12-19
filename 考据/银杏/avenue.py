import json,sys
from pathlib import Path
import numpy as np
import ezdxf
from ezdxf.path import from_hatch
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import polygonize,unary_union
sys.stdout.reconfigure(encoding='utf8')
here=Path(__file__).resolve().parent
base=here.parents[2]
rows=json.loads((here.parent/'cad/site.json').read_text(encoding='utf8'))
raw={h:pts for l,t,c,h,a,pts in rows}
def pc(p): return [round(float(u),3) for u in p]
o=np.array(raw['2287'][0]); v=np.subtract(raw['2287'][1],o); v=v/np.linalg.norm(v); n=np.array([v[1],-v[0]])
def sr(p):return pc([(np.array(p)-o)@k for k in (v,n)])
def xy(s,r):return pc(o+s*v+r*n)
def picks(ha,hb=None):
 return sorted((raw[f'{i:X}'][0] for i in range(int(ha,16),int(hb or ha,16)+1)),key=sr)
def loop(a,b,c,d):return [xy(a,b),xy(c,b),xy(c,d),xy(a,d)]
if __name__=='__main__':
 d=ezdxf.readfile(base/'kaihua_dl/tools/work/landscape.dxf')
 p=d.entitydb['E84C'].dxf.insert
 origin=np.array([p.x,p.y])-np.array([-35.688,-61.956])*1000
 shapes=[Polygon([(np.array([p.x,p.y])-origin)/1000 for p in q.flattening(5)]) for q in from_hatch(d.entitydb['12107'])]
 pits=sorted(shapes[1:],key=lambda p:sr(p.centroid.coords[0]))
 west=[pc(p.centroid.coords[0]) for p in pits]
 median=picks('1AD1','1ADF')
 east=picks('9A2','9A7')
 slope=picks('1AB2','1AB7')+picks('1AB9')+picks('1ABD')+picks('1ABF')
 north=picks('1ACE','1AD0')
 westernMarkers=picks('1AE0','1AF9')
 assert len(pits)==26 and all(p.contains(Point(q)) for p,q in zip(pits,westernMarkers))
 print('west',list(map(sr,west)))
 print('pits',min(p.area for p in pits),max(p.area for p in pits))
 print('distances',np.linalg.norm(np.diff(np.array(west),axis=0),axis=-1).round(2))
 print('island distances',np.linalg.norm(np.diff(np.array(median),axis=0),axis=-1).round(2))
 print('slope',list(map(sr,slope)), 'north',list(map(sr,north)))
 lines=[LineString(p) for l,t,c,h,a,p in rows if l=='DLSS' and ('22C7'<=h<='22D7' or '23AF'<=h<='23B6')]
 bedp=sorted(polygonize(unary_union(lines)),key=lambda p:sr(p.centroid.coords[0]))
 print('islands',len(bedp),[(round(p.area),sr(p.centroid.coords[0])) for p in bedp])
 for p in bedp:print([sr(q) for q in p.exterior.coords])
 def pts(p):return [pc(q) for q in list(p.exterior.coords)[:-1]]
 M={'origin':pc(o),'axis':v.tolist(),'right':n.tolist(),'west':west,'median':median,'east':east,'slope':slope,'north':north,
 'westMarkers':westernMarkers,'pits':list(map(pts,pits)),'beds':list(map(pts,bedp)),'forecourt':pts(shapes[0]),'roadWest':loop(0,0,191.4,4.84),'roadEast':loop(0,9.1,191.4,13.75)}
 (here/'avenue.json').write_text(json.dumps(M,indent=1,ensure_ascii=False),encoding='utf8')
