"""Trace structures on the left-hand drawing of the project general plan.

Horizontal coordinates in metres, relative to drawing origin (410000, 3240000).
The 2D footprints follow the labelled JMD lines. Gaps in the floor perimeter,
internal joins of wings, entrance cabins and uncovered bridges are interpreted.
"""
from readcad import *
from shapely.geometry.polygon import orient
from shapely.ops import substring

curves = {h: p for l,t,c,h,a,p in linework(["JMD"])}
def knots(handle):
    r = handle.startswith("-")
    line = curves[handle.lstrip("-")]
    pts = list(line.simplify(.045).coords)
    return pts[::-1] if r else pts

def trace(*parts):
    out = []
    for part in parts:
        data = knots(part) if isinstance(part,str) else ([part] if isinstance(part,tuple) else part)
        for xy in data:
            if not out or np.linalg.norm(np.subtract(xy,out[-1]))>.085:
                out.append(xy)
    if np.linalg.norm(np.subtract(out[-1],out[0]))<.085: out.pop()
    p = Polygon(out)
    if not p.is_valid: raise ValueError(p)
    return p

B = []
def add(id,name,cat,floors,h,elev,*parts):
    p=parts[0] if isinstance(parts[0],Polygon) else trace(*parts)
    p=orient(p,1)
    pts=[[round(x,3),round(y,3)] for x,y in list(p.exterior.coords)[:-1]]
    assert Polygon(pts).is_valid
    B.append(dict(id=id,name=name,cat=cat,h=h,floors=floors,elev=elev,pts=pts))
    print(id,name,round(p.area),len(pts))

# Split the long teaching complex at the junctions with its diagonal wing.
def junction(line,pt):
    k=curves[line].interpolate(curves[line].project(Point(pt)))
    return tuple(k.coords[0])
cn=junction("1F93",(-23.07,-51.1))
cs=knots("23E7")[-1]
bn=knots("23E7")[0]
bs=knots("2187")[-1]
an=knots("2189")[-1]
ass=knots("218F")[-1]
ln=knots("2191")[0]
ls=knots("1F94")[-1]
add("C","笃志楼","teaching",5,20.4,0,
    "234F",cn,cs,knots("23E3")[1],(-68.501,-67.313),"-1F84","23E2","235E")
add("B","思齐楼","teaching",5,20.4,0,
    "23E5","-1B64","2178","-217D",knots("2186")[0],bs,bn)
add("A","致远楼","teaching",5,20.4,0,
    an,"218A","218B",(-34.46,-147.70),"217A","217B","-217C","218F")
add("lab","知行楼","teaching",5,20.4,0,
    "2191","-2192",ls)
add("admin","弘毅楼","teaching",5,20.4,0,
    "1E8B","-1E8C","-2439",knots("2498")[1])
add("spine","集成楼","spine",5,20.4,0,
    cn,"1F94",ln,ass,an,bs,bn,cs)
add("BC","笃志楼至思齐楼连廊","bridge",1,4.1,0,"23D8","-23D9")
add("AB","思齐楼至致远楼连廊","bridge",1,4.1,0,"2184","-2185")
add("SE","知行楼至弘毅楼连廊","bridge",1,4.1,0,
    ls,(68.62,-180.69),(96.45,-164.22),(98.45,-168.04))

# The southwest arts building rather than the curved south hall carries 9.90 m.
add("art","逸心阁","art",2,9.9,-1.05,
    "-23EA","-23EB","-2175","2176","1C53",(-80.56,-127.42))
add("lib3","崇文馆 · 北翼","library",3,13.2,-.2,"-242C","1F7C","1F7B")
add("lib4","崇文馆 · 中翼","library",4,17.1,-.2,
    "242B",knots("1F75")[0],"1F79","1F74","-242D")
add("lib5","崇文馆 · 南翼","library",5,21,-.2,
    "242F","-2430",knots("1F7E")[0],"-1F78","1F74","-242E")
arc=curves['1F7E']
lower=list(substring(arc,arc.project(Point(knots("2431")[1])),arc.length).simplify(.045).coords)
add("hall","崇文馆 · 报告厅","library",3,14.61,-.2,
    "2432","2433","1F80","-1F81",lower[::-1])
add("food2","思源楼 · 西区","canteen",2,8.1,.70,
    "1E88","6DB","-6DC",(46.52,-2.63))
add("food3","思源楼 · 东区","canteen",3,12.6,.70,
    "-6DB",knots("222F")[2:],"222D")

gymcircle=trace("2513")
gym=trace("734",(-57.346,76.758),"1F91").difference(gymcircle)
add("gym","风雨馆","gym",1,15,.65,gym)
add("rotunda","风雨馆 · 圆厅","gym",1,19,.65,gymcircle)

# Dormitory wall bodies. Sawtooth balconies and access stairs are separate details.
add("d1","文馨居1","dorm",5,16.5,4.2,
    "227C",knots("24E1")[1:-1],"-1DFE","-2487","-2497")
add("d2","文馨居2","dorm",5,16.5,6.15,
    "2276","-1DE3","1DFF",(136.58,-75.5),(140.14,-75.5),
    "-21A8",knots("21EB")[-1],knots("21EB")[0])
add("d3","文馨居3","dorm",5,16.5,6.45,
    "-1F82","1E74","1E73","-220D","21E4","21E1")
add("d4","兰馨苑1","dorm",5,16.5,4.4,
    "1E54","1E53","1E52",(235.76,-74.57),"-1BD4","1BD5","-1BD6","-1E50","-24B9","1E56")
add("d5","兰馨苑2","dorm",5,16.5,6.35,
    "-21B7","-21B2","21B1",knots("21B0")[-1],"1CAC","-1CAD",
    (232.04,-43.114),"-1E5D","-1E5E")
add("d6","兰馨苑3","dorm",5,16.5,6.65,
    knots("2144")[3::-1],"1CEC","-213F","213E","1CEB",
    "21AD","213A")
add("teacher","德馨楼","teacher",6,18.6,3.65,
    "1FA9","1FA7",knots("1FA8")[-1],"-1FB8")
add("gateS","西南门 · 门卫","gate",1,3.8,0,"198D")
add("gateN","西北门 · 圆亭","gate",1,3.8,.6,"1963")
for i,bd in enumerate(B):
    for earlier in B[:i]:
        a=Polygon(bd['pts']).intersection(Polygon(earlier['pts'])).area
        if a>.1:print("Overlap",bd['id'],earlier['id'],round(a,2))
Path('buildings.json').write_text(json.dumps(B,ensure_ascii=False,indent=1),encoding='utf-8')
