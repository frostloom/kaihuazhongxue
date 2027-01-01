"""Convert the Blender exporter’s GLB to packed arrays for Godot 4.7.2.

Keep each reusable mesh once, group transforms by area for frustum/distance culling.
No Godot editor import of a hundred thousand individual Nodes is required.
"""
import json, struct, zlib, shutil, sys, hashlib
from pathlib import Path
from collections import defaultdict
import numpy as np
from scipy.spatial.transform import Rotation
here=Path(__file__).resolve().parent
origin=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent
source=here/'source'
buf=(origin/'开化中学.glb').read_bytes()
assert buf[:4]==b'glTF'
size=struct.unpack_from('<I',buf,12)[0]
g=json.loads(buf[20:20+size])
print('Blender GLB',hashlib.sha256(buf).hexdigest(),g['asset']['generator'])
(source/'cuts.json').write_text(json.dumps(g['asset']['extras']['chapters'],ensure_ascii=False),encoding='utf-8')
for tex in ('sky4k','forest','lawn','bark','wall','pavement'):
    shutil.copyfile(origin/('工程/textures/'+tex+'.jpg'),source/(tex+'.bin'))
rng=np.random.default_rng(584)
nodes=defaultdict(list)
for node in g['nodes']:
    if 'mesh' in node:nodes[node['mesh']].append(node)

def attr(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    count=a['count']; width={'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
    kind=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5120:'i1'}[a['componentType']])
    mat=np.ndarray((count,width),dtype=kind,buffer=buf,offset=28+size+v['byteOffset'],
                   strides=(v.get('byteStride',kind.itemsize*width),kind.itemsize))
    if a.get('normalized'):return mat.astype('f')/np.iinfo(kind).max
    return mat

def unit(a):
    return a/np.maximum(.00001,np.linalg.norm(a,axis=1,keepdims=True))

def shoots(p,col,fan):
    # The Blender leaf LOD consists of six-vertex terminal shoots. Orient leaf
    # clusters around their real branch axes as in the Three.js edition.
    assert len(p)%6==0
    start,end=(np.repeat(p[i::6],3 if fan else 2,axis=0) for i in (0,3))
    count=len(start)
    axis=unit(end-start)
    d=unit(rng.uniform(-1.,1.,size=(count,3)))
    u=unit(np.cross(d,axis));v=unit(np.cross(u,d))
    v[(v*axis).sum(axis=1)<0]*=-1.
    radius=rng.uniform(.74,1.22,(count,1))*(.56 if fan else .94)
    point=start*.53+end*.47
    center=point+d*radius*.43
    normal=point*[.6,.23,.6]+[0,.51-(6 if fan else 4.4)*.23,0]+d*.52
    newcol=np.repeat(col[::6],3 if fan else 2,axis=0)
    newcol[:,:3]*=rng.uniform(1.,1.52,(count,1))
    uv=np.array([[0,1],[1,1],[1,0],[0,0]],'f')
    offsets=u[:,None,:]*(uv[None,:,0:1]*2-1)+v[:,None,:]*(1-uv[None,:,1:2]*2)
    pos=(center[:,None,:]+offsets*radius[:,None,:]).reshape(-1,3)
    norm=unit((unit(normal)[:,None,:]+offsets*.42).reshape(-1,3))
    idx=(np.arange(count)[:,None]*4+[0,1,2,0,2,3]).reshape(-1,3)
    return pos,norm,np.repeat(newcol,4,axis=0),idx,np.tile(uv,(count,1))

def spray(fan):
    # Procedural opacity and per-leaf light texture for local branch cards.
    res=512
    a=np.zeros((res,res,4),'u1')
    for _ in range(32):
        angle=rng.random()*np.pi*2; radius=rng.uniform(.12,.8)
        x=res*(1+np.cos(angle)*radius)/2; y=res*(1+np.sin(angle)*radius)/2
        for j in range(13):
            theta=rng.uniform(0,2*np.pi); dist=rng.uniform(2,40)
            u=x+np.cos(theta)*dist;v=y+np.sin(theta)*dist
            scale=rng.uniform(14,25) if fan else rng.uniform(18,34)
            lim=int(scale+1)
            l,r=max(0,int(u)-lim),min(res,int(u)+lim)
            t,b=max(0,int(v)-lim),min(res,int(v)+lim)
            if l>=r or t>=b:continue
            yy,xx=np.mgrid[t:b,l:r];x0=(xx-u)/scale;y0=(yy-v)/scale
            dx=x0*np.cos(theta)+y0*np.sin(theta)
            dy=-x0*np.sin(theta)+y0*np.cos(theta)
            if fan:
                mask=(dx>abs(dy)*.78)&(dx*dx+dy*dy<(1-.17*np.exp(-np.abs(dy)*23))**2)
            else:mask=(np.abs(dx-.24)+np.abs(dy*2.)**1.45)<.74
            light=np.clip(rng.uniform(.54,.95)+dx*.1+np.sign(dy)*.06+.07*np.cos(10*dy),.35,1.)
            a[t:b,l:r,:3][mask]=np.rint(255*light[mask,None])
            a[t:b,l:r,3][mask]=255
    (source/('fan.bin' if fan else 'spray.bin')).write_bytes(a.tobytes())
spray(True);spray(False)
def integer(n):out.write(struct.pack('<I',n))
def string(s):
    b=s.encode()
    integer(len(b));out.write(b)
def packed(data,typ):
    # PackedInt32Array, PackedFloat32Array, PackedVector2Array, PackedVector3Array, PackedColorArray.
    data=data.astype('<i4' if typ==30 else '<f4',copy=False)
    count=data.size//{30:1,32:1,35:2,36:3,37:4}[typ]
    b=struct.pack('<II',typ,count)+data.tobytes()
    compressed=zlib.compress(b,3)
    integer(len(compressed));integer(len(b));out.write(compressed)
with open(source/'campus.bin','wb') as out:
    integer(len(g['meshes']))
    batches=0
    for i,m in enumerate(g['meshes']):
        assert len(m['primitives'])==1 and nodes[i]
        p=m['primitives'][0];role=g['materials'][p['material']]['name']
        pos,norm,col=(attr(p['attributes'][name]) for name in ('POSITION','NORMAL','COLOR_0'))
        idx=attr(p['indices']).reshape(-1,3)
        uv=None
        if role in ('ginkgo','camphor','green','maple','gold','bloom','pine'):
            pos,norm,col,idx,uv=shoots(pos,col,role=='ginkgo')
        string(m['name']);string(role)
        packed(pos,36);packed(norm,36);packed(col,37)
        # Godot uses clockwise front faces. glTF uses counter-clockwise.
        packed(idx[:,[0,2,1]],30)
        integer(int(uv is not None))
        if uv is not None:packed(uv,35)
        grouped=defaultdict(list)
        cell={'verge':22,'floret':22,'fallen':32,'wood':60}.get(role,70 if len(nodes[i])>50 else 0)
        if role.startswith('forest'):cell=330
        for n in nodes[i]:
            x,y,z=n['translation']
            grouped[(x//cell,z//cell) if cell else (0,0)].append(n)
        integer(len(grouped));batches+=len(grouped)
        for cluster in grouped.values():
            rot=Rotation.from_quat([n['rotation'] for n in cluster]).as_matrix()
            scl=np.array([n['scale'] for n in cluster])
            tr=np.array([n['translation'] for n in cluster])
            matrix=np.concatenate([rot*scl[:,None,:],tr[:,:,None]],axis=2)
            packed(matrix,32)
    print('meshes',len(nodes),'instances',sum(map(len,nodes.values())),'batches',batches,'bytes',out.tell())
