import json
from pathlib import Path
from shapely.geometry import LineString, Polygon,Point,box
from shapely.ops import polygonize,unary_union
from PIL import Image, ImageDraw, ImageFont
D = Path(__file__).resolve().parents[1]
rows=json.loads((D/'考据/cad/site.json').read_text('utf8'))
b=Polygon(next(r[5] for r in rows if r[3]=='673'))
roads=[];jmd=[];trees=[]
for l,t,c,h,a,p in rows:
 if t=='INSERT' and l=='ZBTZ' and b.contains(Point(p[0])): trees.append([*p[0],a])
 if len(p)<2 or not b.intersects(LineString(p)):continue
 if l=='DLSS' and h not in ('5C1','5C7','5C9','5CB','5CE'): roads.append(LineString(p))
 if l=='JMD':jmd.append(LineString(p))
line=unary_union([b.exterior]+roads+jmd)
def parts(g):
 if g.geom_type=='Polygon': yield g
 elif hasattr(g,'geoms'):
  for sub in g.geoms:yield from parts(sub)
ps=sorted([p.buffer(.19,join_style=2).simplify(.15) for p in parts(b.difference(line.buffer(.19,quad_segs=2))) if p.area>15],key=lambda p:-p.area)
im=Image.new('RGB',(1920,2140),'#fcfcfc');d=ImageDraw.Draw(im)
def pt(p):return (round(4*(p[0]+215)),round(4*(275-p[1])))
f=ImageFont.truetype('arial.ttf',14)
for i,p in enumerate(ps):
 d.polygon([pt(u) for u in p.exterior.coords],fill=('#d9e7cc' if i%2 else '#dadff3'),outline='#638d84')
for p in jmd:d.line([pt(x) for x in p.coords],'#ae7a69',2)
for x,y,a in trees:d.circle(pt((x,y)),4,fill=('#399649' if a=='gc124' else '#9c54b1'))
for i,p in enumerate(ps):
 if p.area>27:d.text(pt(p.representative_point().coords[0]),str(i),font=f,fill='#131344',anchor='mm',stroke_width=1,stroke_fill='white')
im.save(D/'考据/总图/分区.png')
print(len(ps),[(i,round(p.area),list(map(round,p.bounds))) for i,p in enumerate(ps[:25])])

import shapely as sh,random,math
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
from shapely.affinity import translate,scale
random.seed(66)
bd=json.loads((D/'考据/cad/buildings.json').read_text('utf8'))
obstacles=unary_union([Polygon(item['pts']) for item in bd])
osm=json.loads((D/'考据/地图/map.json').read_text('utf8'))
road=LineString(osm['road'])
water=Polygon(osm['water'])
turf=[5,11,14,15,16,18,19,20,23,28,31,32,35,37,41,42,44,45,47,48,50,51,52,53,54,56,58,59,60,61,62,65,66,67,68,70,71,72,74,75,76,80,81,84,85,86,87,90,93,95,98,99,100,102,103,105,107,109,110,113,114,115,116,118,119,120,122,123,126,127,132,133,134,135,137,138,139,140,142,143,147,149,150,152,153,154,157,161,165,175]
# The CAD has several unclosed paths in the dining court and the north end of the avenue.
extras=[[(36,-15),(76,-16),(59,-39),(54,-56),(40,-68),(24,-39)],
 [(17,-27),(35,-68),(27,-69),(3,-27)],[(110,45),(123,39),(125,4),(111,1)],
 [(-16,204),(-14,168),(3,168),(3,204)], [(-21,102),(4,101),(2,73),(-21,73)],
 [(37,228),(65,228),(32,251),(-8,248),(-6,241),(37,239)],
 [(131,-1),(136,-7),(214,-9),(225,-15),(186,-12),(139,-13)]]
grass=unary_union([ps[i] for i in turf]+[Polygon(p).buffer(-.9).buffer(.9) for p in extras]).difference(obstacles.buffer(.8)).intersection(b)
# Use both edges of the avenue, including the bend towards the dining hall.
# The generic landscape patches otherwise run over the east footway.
seed_grass=grass
avenue=json.loads((D/'考据/银杏/avenue.json').read_text('utf8'))
plan={h:p for _,_,_,h,_,p in rows}
def avenue_point(s,r):
 return [a+s*u+r*v for a,u,v in zip(avenue['origin'],avenue['axis'],avenue['right'])]
main=Polygon(plan['2287']+plan['237F'][1:]+[plan['2288'][-1]]+plan['2320'][:19]+plan['231A'][6:]+[plan['1FAD'][1],avenue_point(-14,0)])
beds=unary_union([Polygon(p) for p in avenue['beds']])
forecourt=Polygon(avenue['forecourt'])
# Frame the stair openings with planting on the dormitory side.
slope=Polygon([plan['233C'][-1],avenue_point(74.88,24),avenue_point(171.9,24)]+plan['231A'][6:-1])
stairs=Polygon(plan['232A']+plan['232B'][::-1])
# The open ends of 2343 and 227D border planted banks, not concrete slopes.
# Leave the two dormitory approaches and the cross-path at the top unobstructed.
dorm_bank=Polygon([(42,-74), (60,-101.6), *plan['2343'][:2],
                   (62.35,-73.2),(56.95,-71.93),(53.2,-73.6)])
dorm_upper=Polygon([(43,-68.7),(46,-55),(52.4,-48.3),plan['227D'][1],
                    plan['227D'][0],(58,-68.1),(51.5,-69),(45.6,-69.3)])
grass=unary_union([grass,dorm_bank,dorm_upper]).difference(obstacles.buffer(.75))
# Close the open edge of the planted corner opposite the dining hall.
dining=Polygon([avenue_point(197,14.1)]+plan['2320'][1:]+[avenue_point(197,17)])
grass=unary_union([grass,slope,dining]).difference(unary_union([main,forecourt,stairs]).buffer(.025)).union(beds)
plaza=Polygon([(-99,38),(-39,19),(-15,-29),(-45,-45),(-79,-44),(-98,-41)])
paving=unary_union([plaza,main,forecourt,stairs,box(-76,-168,3,-43).intersection(ps[3]),ps[26],ps[29],box(38,-17,110,39),box(-29,66,20,205),box(54,-202,140,-173),ps[10],ps[7],ps[1]]).intersection(b).difference(grass)
def coords(line):
 return [[round(x,3),round(y,3)] for x,y in line.coords]
def planes(q):
 return [[coords(r.exterior)[:-1]]+[coords(h)[:-1] for h in r.interiors] for r in parts(q.simplify(.12)) if r.area>1]
# Overlay a regular subdivision for the sloped paths. All terrain uses the same height function.
def triangles(q):
 out=[]
 for r in parts(q):
  for a in sh.constrained_delaunay_triangles(r.simplify(.10)).geoms:
   out.append(coords(a.exterior)[:3])
 return out
def streets(q,dist):
 return planes(q.buffer(dist,join_style='round',quad_segs=4))
cadtrees=[(x,y,code) for x,y,code in trees if not obstacles.buffer(.35).covers(Point(x,y))]
added=[]
for g in parts(seed_grass.buffer(-1.6)):
 for _ in range(int(g.area/32)):
  x,y=[round(random.uniform(a,b),2) for a,b in zip(g.bounds[:2],g.bounds[2:])]
  if g.contains(Point(x,y)) and all((x-u)**2+(y-v)**2>24 for u,v,_ in cadtrees+added):added.append((x,y,'new'))
added=[p for p in added if grass.contains(Point(p[:2])) and not main.contains(Point(p[:2]))]
def glyph(ch):
 lines=TextPath((0,0),ch,size=1,prop=FontProperties(family='KaiTi')).to_polygons()
 shape=Polygon()
 for l in lines:
  if len(l)>2:shape=shape.symmetric_difference(Polygon(l).buffer(0))
 shape=shape.simplify(.003)
 return [[[[round(x-.5,4),round(y-.39,4)] for x,y in list(a.coords)[:-1]] for a in [p.exterior,*p.interiors]] for p in parts(shape)]
chars={ch:glyph(ch) for ch in set('今天我以开中为荣明天开中以我为荣浙江省开化中学崇文馆思源楼笃志楼思齐楼致远楼弘毅楼知行楼集成楼风雨馆逸心阁德馨楼文馨居兰馨苑123')}
data=dict(boundary=coords(b.exterior)[:-1],trees=cadtrees+added,greens=triangles(grass),islands=planes(grass),paving=triangles(paving),yard=triangles(b.difference(unary_union([grass,paving]))),
 road=streets(road,7.2),shoulder=streets(road,9.8),river=planes(water),bank=planes(water.buffer(2.8)),chars=chars)
print('trees',len(cadtrees),len(added),'ground',len(data['yard']),len(data['paving']),len(data['greens']))
(D/'工程/terrain.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False),'utf8')

