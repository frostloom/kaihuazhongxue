from pathlib import Path
import sys,ezdxf,collections,json
from ezdxf.path import make_path
from shapely.geometry import Polygon, LineString
sys.stdout.reconfigure(encoding="utf-8")
src=Path("E:/视频/kaihua_dl/tools/work/")
def xy(p):
 return [round((p[0]-410000)/100,3),round((p[1]-3240000)/100,3)]
for name in ['site','landscape']:
 d=ezdxf.readfile(src/(name+'.dxf'));m=d.modelspace()
 entries=[]
 for e in m:
  l=e.dxf.layer
  t=e.dxftype()
  c=e.dxf.color
  if t=='INSERT':
   pts=[xy(e.dxf.insert)];a=e.dxf.name
  elif t in ('LINE','LWPOLYLINE','POLYLINE','ARC','CIRCLE'):
   pts=[xy(p) for p in make_path(e).flattening(1.2)]
   if len(pts)<2: continue
   a=e.dxf.linetype
  elif t in ('TEXT','MTEXT'):
   pts=[xy(e.dxf.insert)];a=e.plain_text()
  elif t=='HATCH':
   from ezdxf.path import from_hatch
   for p in from_hatch(e):
    pts=[xy(pt) for pt in p.flattening(1.2)]
    if pts and abs(pts[0][0])<400:entries.append((l,t,c,e.dxf.handle,e.dxf.pattern_name,pts))
   continue
  else:continue
  if abs(pts[0][0])<500:entries.append((l,t,c,e.dxf.handle,a,pts))
 (Path(name+'.json')).write_text(json.dumps(entries,ensure_ascii=False),encoding='utf-8')
 print(name,collections.Counter((l,c,a) for l,t,c,h,a,pts in entries if l in ('DLSS','JMD','0') and t in ('LINE','LWPOLYLINE','POLYLINE','ARC','CIRCLE')).most_common(30))
 for l,t,c,h,a,pts in entries:
  if (t=='HATCH' or t in ('LWPOLYLINE','POLYLINE') and pts[0]==pts[-1]) and len(pts)>=3:
   p=Polygon(pts)
   if p.area>600: print(l,t,c,h,a,round(p.area),tuple(round(v) for v in p.bounds))
