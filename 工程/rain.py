"""Shallow irregular patches of rainwater, fitted to the campus hardscape in Blender."""
from math import sin,cos,pi
from random import Random
import bpy
from mathutils.bvhtree import BVHTree

def after_rain(link,material,P):
    rng=Random(81)
    scene=bpy.context.scene
    ground=[]
    for ob in scene.objects:
        if ob.name in ('硬质铺地','铺装 · 校道与崇化广场'):
            m=ob.data
            ground.append(BVHTree.FromPolygons([v.co[:] for v in m.vertices],[p.vertices[:] for p in m.polygons],all_triangles=True))
    def height(x,y):
        for tree in ground:
            hit,n,_,_=tree.ray_cast((x,y,11),(0,0,-1))
            if hit is not None and n.z>.99998:return hit.z
        return None
    # Distribute small pools beside kerbs, keeping the centre clear for walking.
    spots=[(*P(s,r,0)[:2],2.095,L) for s,r,L in [
        (-26,1.2,2.7),(-15,11,2.28),(3,3.4,1.47),(8,12,.97),(20,-3.2,1.4),(29,1.46,2.47),(31,3.34,1.08),
        (37.9,-4.91,1.42),(45.6,-3,1.94),(58,2.97,1.77),(74,-4.25,1.5),(95,1.3,2.42),(114,-5,1.51),
        (133,2.84,1.79),(154,2.94,1.95),(174,-6.44,1.08),(179,-1.4,1.78),(161,11.5,2.04),(145,10.61,1.94)]]
    spots.extend([(-72,-4,.4,3.55),(-83,-16,.36,2.3),(-69,-24,.29,2.51),(-61,-21,.44,1.35),
                  (-46,-7,.38,1.9),(9,-17,.45,1.35),(14,-15,.33,1.9),(40.3,-13,.07,1.89),
                  (50,-9,.05,1.28),(35,9,1.6,1.46),(51,-108,.49,1.19),(-4,-31,.4,1.48)])
    # Sample additional level faces in the outer courtyards. Exclude buildings, training areas and the pool.
    for _ in range(460):
        x,y=rng.uniform(-115,206),rng.uniform(-200,219)
        if -90<x<160 and y>53:continue
        if any((x-u)**2+(y-v)**2<155 for u,v,_,_ in spots):continue
        if height(x,y) is not None:spots.append((x,y,rng.random()*pi,rng.uniform(.41,1.58)))
    for flat in [True,False]:
        verts=[];faces=[];cols=[]
        def patch(x,y,z,a,L,ratio):
            start=len(verts)
            d=rng.random()*6.28
            pts=[]
            N=88 if L>1.0 else 28
            for j in range(N):
                t=2*pi*j/N
                r=1+.197*sin(3*t+d)+.131*sin(5*t+2*d)+.064*sin(9*t)+.048*cos(15*t-d)+.045*rng.uniform(-1,1)
                u=L*r*cos(t);v=L*r*ratio*sin(t)
                X=x+u*cos(a)-v*sin(a);Y=y+u*sin(a)+v*cos(a)
                h=height(X,Y)
                if h is None or abs(h-z)>.003:return
                pts.append((X,Y))
            # The red channel measures retained water. A damp border extends beyond the mirror.
            verts.append((x,y,z+.005));cols.append((.99,.137,.135,1))
            for k,(factor,wet) in enumerate(((.66,.95),(.85,.64),(.948,.27),(1.11,.105),(1.24,0))):
                for X,Y in pts:
                    f=factor+(rng.uniform(-.048,.048) if k else 0)
                    verts.append((x+(X-x)*f,y+(Y-y)*f,z+.005))
                    cols.append((wet,.111,.105,1))
                for j in range(N):
                    l=start+j+1+k*N;r=start+(j+1)%N+1+k*N
                    if not k:faces.append((start,l,r))
                    else:faces.extend([(l-N,l,r),(l-N,r,r-N)])
        for x,y,a,L in spots:
            z=height(x,y)
            if z is None or flat!=(abs(z)<.002):continue
            patch(x,y,z,a,L,rng.uniform(.23,.48))
            for off in (1.53,-1.49):
                patch(x+L*off*cos(a),y+L*off*sin(a),z,a,L*rng.uniform(.09,.26),.41)
        if not verts:continue
        role='rainWater' if flat else 'wetStone'
        m=bpy.data.meshes.new('雨后 · '+('大道与广场浅水' if flat else '院落积水'))
        m.from_pydata(verts,[],faces)
        m.update()
        m['web_name']=m.name;m['web_role']=role
        c=m.color_attributes.new(name='色彩',type='FLOAT_COLOR',domain='POINT')
        c.data.foreach_set('color',[v for row in cols for v in row])
        m.color_attributes.active_color=c
        m.normals_split_custom_set_from_vertices([(0,0,1)]*len(verts))
        m.materials.append(material(role,m.name))
        link(bpy.data.objects.new(m.name,m),'06 · 地形道路与广场')
        print(role,len(verts),flush=True)
