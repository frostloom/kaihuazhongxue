import json,sys
from pathlib import Path
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union,polygonize
from collections import Counter
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
rows=json.loads(Path("site.json").read_text(encoding="utf-8"))
def linework(layer=None):
 for l,t,c,h,a,pts in rows:
  if layer and l not in layer or t not in ('LWPOLYLINE','LINE','POLYLINE','CIRCLE','ARC') or len(pts)<2:continue
  p=LineString(pts)
  yield l,t,c,h,a,p
if __name__=='__main__':
 for l,t,c,h,a,p in linework():
  if p.length>180 or l in ('GCD','ZJ','JZD','DLDW','road','JMD') and p.length>100:
   print(l,t,c,h,a,round(p.length),len(p.coords),tuple(round(v,1) for v in p.bounds))
 for l,t,c,h,a,pts in rows:
  if l=='JZD' or (t in ('TEXT','MTEXT') and '中学' in a and len(a)<30): print(l,h,a,pts[0])
