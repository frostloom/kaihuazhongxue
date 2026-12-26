"""Small plants rooted in surveyed beds, actual fan leaves on the avenue."""
import bpy
import json
import numpy as np
from math import sin,cos,pi
from random import Random
from mathutils.bvhtree import BVHTree

def planting(root,P,material,link,scatter,templates):
    rng=Random(218)
    plan=json.loads((root/'考据/银杏/avenue.json').read_text(encoding='utf8'))
    def faces_of(name):
        m=bpy.data.objects[name].data
        return BVHTree.FromPolygons([v.co[:] for v in m.vertices],[p.vertices[:] for p in m.polygons],all_triangles=True)
    beds=faces_of('绿地 · 庭院')
    paving=faces_of('铺装 · 校道与崇化广场')
    def level(tree,x,y):
        p,n,_,_=tree.ray_cast((x,y,12),(0,0,-1))
        if p is not None and abs(n.z)>.58:return p.z

    # Three small clumps and three colourways of the notched ginkgo fan.
    points=[[] for i in range(6)]
    def put(i,x,y,z,w,h):
        points[i].append(((x,y,z),(0,0,rng.random()*2*pi),(w,w*rng.uniform(.8,1.19),h)))

    # Skirt the two runs, keeping the treads and the lip of the turn clear.
    for x,y,a,length,width in [(67.9,-127.14,.06,11.96,3.43),(79.8,-126.43,.494,8.34,2.87)]:
        for side in (-1,1):
            for j in range(int(length*39)):
                t=rng.uniform(.04,length)
                d=(width*.5+.28+rng.random()**1.68*1.85)*side
                u,v=x+t*cos(a)-d*sin(a),y+t*sin(a)+d*cos(a)
                z=level(beds,u,v)
                if z is not None:
                    put(1 if j%5 else 2,u,v,z-.018,rng.uniform(.68,1.21),rng.uniform(.64,1.22))
    # Low infill between the larger tufts, with small uncut pockets in the slope.
    for _ in range(2190):
        u,v=rng.uniform(67.5,81),rng.uniform(-132.9,-120.9)
        edge=abs(v+127.14-(u-67.9)*.06007)
        if edge<1.99 or (u>78 and v>-127 and edge<3):continue
        z=level(beds,u,v)
        if z is not None:
            h=.48+.15*sin(3.2*u+v)+.12*cos(v*2.7)
            put(0,u,v,z-.008,rng.uniform(.51,1.24),h*rng.uniform(.6,1.55))
    # Ground cover on the bank between the avenue and residence courts.
    for j in range(1650):
        t=rng.uniform(23,128)
        x,y,_=P(t,rng.uniform(15.2,24.8),0)
        z=level(beds,x,y)
        if z is not None:
            put(j%3,x,y,z-.014,rng.uniform(.58,1.29),rng.uniform(.47,1.19))

    # Along kerbs the planting is discontinuous, with shorter blades toward the road.
    for j in range(2900):
        t=rng.uniform(13.8,169.0)
        if sin(t*1.6)+.55*cos(t*2.64)<-.67:continue
        d=rng.choice((4.98,8.87))+rng.uniform(-.066,.056)
        x,y,_=P(t,d,0)
        z=level(beds,x,y)
        if z is not None:put(j%2,x,y,z-.01,rng.uniform(.53,1.08),rng.uniform(.81,1.48))

    for x,y in plan['west']:
        for patch in range(13):
            a=rng.random()*2*pi
            for j in range(rng.randint(2,6)):
                k=a+rng.uniform(-.18,.18)
                r=rng.uniform(.32,.64)
                put(1 if patch%4 else 0,x+cos(k)*r,y+sin(k)*r,.064,rng.uniform(.43,.91),rng.uniform(.46,.86))
    # Select a few broken patches in other open lawns instead of a solid grass carpet.
    for _ in range(1750):
        x,y=rng.uniform(-150,211),rng.uniform(-191,180)
        for j in range(6):
            u,v=x+rng.uniform(-.55,.55),y+rng.uniform(-.55,.55)
            z=level(beds,u,v)
            if z is not None:put(j%2,u,v,z-.01,rng.uniform(.51,1.09),rng.uniform(.47,1.03))

    # Light autumn drift. Keep the centre of the two paths relatively clear.
    for j in range(6100):
        t=rng.uniform(11.8,170)
        side=rng.random()
        if side<.4:d=.1+rng.random()**2.4*1.48
        elif side<.68:d=4.75-rng.random()**2.22*1.42
        elif side<.85:d=9.18+rng.random()**2*1.98
        else:d=rng.uniform(.23,4.68)
        x,y,_=P(t,d,0)
        z=level(paving,x,y)
        if z is None or abs(z)>.05:continue
        w=rng.uniform(.63,1.37)
        put(3+j%3,x,y,z+rng.uniform(.006,.009),w,w)

    def add_mesh(name,role,index,verts,faces,colors):
        m=bpy.data.meshes.new(name)
        m.from_pydata(verts,[],faces)
        m.update()
        m['web_name']=name
        m['web_role']=role
        c=m.color_attributes.new(name='色彩',type='FLOAT_COLOR',domain='POINT')
        c.data.foreach_set('color',np.asarray(colors,dtype='f').ravel())
        m.color_attributes.active_color=c
        m.materials.append(material(role,name))
        original=link(bpy.data.objects.new(name,m),'09 · 山林灌木原型')
        original['原型']=True
        original.hide_render=True
        templates.append(original)
        loc,rotation,scale=np.array(points[index],dtype='f').transpose(1,0,2).copy()
        scatter(original,loc,rotation,scale,'07 · 校园乔灌木')
        print(name,len(points[index]),'clusters',flush=True)

    for i in range(3):
        v=[];f=[];c=[]
        for j in range((21,27,17)[i]):
            a=2.399963*j+rng.uniform(-.21,.21)
            x,y=cos(a),sin(a)
            radius=rng.uniform(.001,.068)
            w=rng.uniform(.004,.010) if i!=1 else rng.uniform(.009,.016)
            h=(.116,.21,.284)[i]*rng.uniform(.56,1.22)
            spread=h*rng.uniform(.22,.91)
            curl=rng.uniform(.1,.48)
            shade=[(.185,.277,.071),(.12,.233,.055),(.275,.325,.101)][i]
            k=len(v)
            # Root, knee, shoulder and point form a narrow curling ribbon.
            for t,b in [(0,1),(.49,.84),(.81,.48),(1,0)]:
                u=radius+spread*t*t
                for s in ((-1,1) if b else (0,)):
                    q=s*w*b+.017*sin(pi*t)
                    v.append((x*u-y*q,y*u+x*q,h*(t-curl*t**4)))
                    c.append((*[p*(.37+1.09*t)*rng.uniform(.88,1.16) for p in shade],1))
            f.extend((k+a,k+b,k+d) for a,b,d in [(0,1,2),(2,1,3),(2,3,4),(4,3,5),(4,5,6)])
        add_mesh('沿阶草 · '+('短草','丛叶','秋草')[i],'verge',i,v,f,c)

    for i,col in enumerate(((.88,.443,.042),(.68,.264,.025),(.91,.615,.062))):
        v=[(0,-.022,.0006),(-.001,-.052,.002),(.001,-.052,.002)]
        f=[(0,1,2)]
        c=[(*col,1)]*3
        for j in range(19):
            a=(j-9)*.134
            r=rng.uniform(.075,.081)*(.79 if j==9 else 1)
            v.append((r*sin(a),r*cos(a)-.022,.002+.005*abs(sin(a))+.001*sin(5*j)))
            c.append((*[q*(.81+.18*(j%2)) for q in col],1))
            if j:f.append((0,j+3,j+2))
        add_mesh('落银杏 · '+('金黄','琥珀','浅黄')[i],'fallen',3+i,v,f,c)
