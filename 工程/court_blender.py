"""Native Blender details for the sports centre, also exported to the offline GLB."""
import bpy,bmesh
from math import pi,cos,sin
from mathutils import Matrix,Vector
import numpy as np

def pool():
    # Micro-relief kept below the floating ropes and lane markings.
    x,y=np.meshgrid(np.linspace(-12.5,12.5,81),np.linspace(-25,25,161))
    x,y=x.ravel(),y.ravel()
    phase=5.3*y+2.1*np.sin(.87*x+1.1*y)
    z=1.213+.005*np.sin(phase)+.003*np.cos(5*x-.43*y)
    co=np.column_stack((x-5.24,y+134.39,z)).astype('f')
    f=np.arange(81*160).reshape(160,81)[:,:80].reshape(-1,1)
    tri=(f+[0,1,82,0,82,81]).ravel().astype('i')
    dx,dy=np.gradient(z.reshape(161,81),.3125)
    n=np.column_stack((-dy.ravel(),-dx.ravel(),np.ones(len(z))))
    n/=np.linalg.norm(n,axis=1)[:,None]
    light=.9+.15*np.cos(phase)+.15*np.sin(4*x+phase)**6
    col=np.column_stack((.056*light,.411*light,.563*light,np.ones(len(z))))
    return co,n.astype('f'),col.astype('f'),tri

def equipment(link,material):
    # Generate the stitched leather balls and paddles with Blender's mesh tools.
    bm=bmesh.new()
    color=bm.verts.layers.float_color.new('色彩')
    def paint(verts,c):
        for v in verts:v[color]=(*c,1)
    def sphere(p,r,c):
        verts=bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=18,radius=r,matrix=Matrix.Translation(p))['verts']
        paint(verts,c)
    def seam(p,r,rot):
        last=None
        for i in range(65):
            a=i*pi/32
            ring=[]
            for j in range(5):
                b=j*2*pi/5
                v=r+.0018*cos(b)
                ring.append(bm.verts.new(Vector(p)+rot@Vector((v*cos(a),v*sin(a),.0018*sin(b)))))
            paint(ring,(.018,.013,.01))
            if last:
                for j in range(5):bm.faces.new([last[j-1],ring[j-1],ring[j],last[j]])
            last=ring
    for p in [(-64.3,129.1,.891),(-64.79,130.24,.891)]:
        sphere(p,.12,(.56,.119,.022))
        turn=Matrix.Rotation(p[1],3,'Z')@Matrix.Rotation(.4,3,'X')
        for i in range(4):seam(p,.12,turn@Matrix.Rotation(pi*i/4,3,'Y'))
    for x,y,c in [(-55.4,161.96,(.53,.02,.014)),(-54.9,164.17,(.02,.017,.015))]:
        for z,r,tint in [(1.531,.083,(.45,.26,.1)),(1.537,.082,c)]:
            mat=Matrix.Translation((x,y,z))@Matrix.Diagonal((1.,1.09,1.,1.))
            paint(bmesh.ops.create_cone(bm,cap_ends=True,segments=28,radius1=r,radius2=r,depth=.008,matrix=mat)['verts'],tint)
        mat=Matrix.Translation((x+.126,y,1.532))@Matrix.Diagonal((.123,.031,.021,1.))
        paint(bmesh.ops.create_cube(bm,size=1,matrix=mat)['verts'],(.4,.23,.08))
    sphere((-55.27,162.11,1.542),.02,(1,.68,.11))
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    m=bpy.data.meshes.new('风雨馆 · 篮球与乒乓球拍')
    bm.to_mesh(m)
    bm.free()
    m.update()
    m['web_name']=m.name
    m['web_role']='solid'
    m.materials.append(material('solid',m.name))
    link(bpy.data.objects.new(m.name,m),'04 · 文体场馆')

def outdoor(link,material):
    """Linked stanchions in the 5 + 4 + 2 surveyed courts. Local +Y points outwards."""
    bm=bmesh.new()
    colors=bm.verts.layers.float_color.new('色彩')
    def paint(result,c):
        for v in result['verts']:v[colors]=(*c,1)
    green=(.019,.161,.124); pale=(.83,.86,.83); chrome=(.31,.36,.37);rim=(.88,.099,.01)
    def cube(x,y,z,w,d,h,c):
        mat=Matrix.Translation((x,y,z))@Matrix.Diagonal((w,d,h,1.))
        paint(bmesh.ops.create_cube(bm,size=1,matrix=mat),c)
    def pipe(a,b,r,c,k=8):
        a,b=Vector(a),Vector(b)
        q=(b-a).to_track_quat('Z','Y')
        mat=Matrix.Translation((a+b)/2)@q.to_matrix().to_4x4()
        paint(bmesh.ops.create_cone(bm,cap_ends=k>=8,segments=k,radius1=r,radius2=r,depth=(b-a).length,matrix=mat),c)
    cube(0,2.879,.946,.874,.861,.41,(.029,.091,.125))
    cube(0,2.82,1.89,.266,.305,1.95,green)
    cube(0,2.82,1.694,.36,.411,1.11,(.022,.119,.163))
    cube(0,2.61,1.911,.186,.014,.042,pale)
    for d in [-1,1]:
        pipe((d*.091,2.86,2.55),(d*.092,.47,3.81),.066,green)
        pipe((d*.09,2.84,3.01),(d*.09,.487,4.308),.068,green)
        pipe((d*.111,1.46,3.75),(d*.72,.49,4.59),.027,chrome)
        pipe((d*.11,1.55,3.27),(d*.72,.49,3.768),.031,green)
        cube(d*.885,.416,4.235,.046,.128,1.094,green)
        cube(d*.296,.346,4.095,.046,.022,.468,rim)
    cube(0,.42,4.235,1.79,.076,1.05,(.68,.77,.778))
    for h in [3.703,4.767]:cube(0,.416,h,1.80,.13,.046,green)
    for h in [3.87,4.318]:cube(0,.344,h,.638,.024,.043,rim)
    cube(0,.29,3.846,.214,.178,.043,rim)
    def cord(i,row):
        a=2*pi*(i+.5*row)/12
        r=[.23,.206,.177,.144,.14][row]
        return (r*cos(a),r*sin(a),3.85-row*.098)
    for i in range(32):
        p=lambda j:(.232*cos(2*pi*j/32),.232*sin(2*pi*j/32),3.85)
        pipe(p(i),p(i+1),.012,rim)
    for k in range(4):
        for i in range(12):
            for d in [0,-1]:pipe(cord(i,k),cord(i+d,k+1),.0047,pale,4)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    # The web exporter preserves hard edges and smooth cylinder normals at separate vertices.
    bmesh.ops.split_edges(bm,edges=list(bm.edges))
    m=bpy.data.meshes.new('室外篮球场 · 篮板篮网')
    bm.to_mesh(m);bm.free();m.update()
    m['web_name']=m.name;m['web_role']='solid'
    m.materials.append(material('solid',m.name))
    m.normals_split_custom_set_from_vertices([v.normal for v in m.vertices])
    for row,start in enumerate((0,1,3)):
        for col in range(start,5):
            for sign in [-1,1]:
                o=link(bpy.data.objects.new(m.name,m),'04 · 文体场馆')
                o.location=(-185.71+17*col,56.653+30.5*row+sign*11.755,0)
                o.rotation_euler.z=pi if sign<0 else 0
