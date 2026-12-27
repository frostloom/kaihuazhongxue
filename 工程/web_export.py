"""Export the current Blender campus, preserving editable instances and seasonal mesh names.
The viewer's compact glTF profile uses one primitive per mesh, vertex colours, no textures.
"""
import json,struct,sys
from collections import defaultdict
from pathlib import Path
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
if __name__=='__main__':
    sys.path.insert(0,str(Path(__file__).resolve().parent))
from journey import chapters

def array(data,prop,n,dtype='f'):
    a=np.empty(len(data)*n,dtype=dtype)
    data.foreach_get(prop,a)
    return a.reshape(-1,n)

def xyz(a):
    return np.ascontiguousarray(a[:,[0,2,1]]*[1,1,-1],dtype='<f4')

def shade(mesh,coords,tri,normals):
    # Soft contact darkening at reveals, beams, soffits, stair nosings and seat rows.
    # Use the actual Blender mesh for intersection, independent of time of day.
    if len(tri)<60 or mesh.get('web_role') not in ('solid','desks','statue','granite','rock'):
        return 1.
    bvh=BVHTree.FromPolygons(coords.tolist(),tri.tolist(),all_triangles=True)
    # One test per shared, quantized position and direction. Bias away from the surface.
    key=np.column_stack((np.rint(coords*30),np.rint(normals*3))).astype('i')
    _,idx,back=np.unique(key,axis=0,return_index=True,return_inverse=True)
    n=normals[idx]
    start=coords[idx]+n*.024
    shade=np.ones(len(n),dtype='f')
    for d in ((.615,.26,.74),(-.42,.71,.565),(-.22,-.67,.709)):
        direction=n*.87+np.array(d)
        direction-=n*np.minimum(0.,(direction*n).sum(axis=1,keepdims=True)-.13)
        length=np.fromiter((bvh.ray_cast(p,v,1.3)[3] or 1.3 for p,v in zip(start.tolist(),direction.tolist())),dtype='f',count=len(n))
        shade-=.084*(1-length/1.3)
    return shade[back.ravel(),None]

def export(output):
    gl={'asset':{'version':'2.0','generator':'Blender '+bpy.app.version_string+' / Kaihua Web','copyright':bpy.context.scene['地图数据']},
        'scene':0,'scenes':[{'name':'浙江省开化中学','nodes':[]}],
        'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],
        'nodes':[],'meshes':[],'materials':[],'bufferViews':[],'accessors':[]}
    gl['asset']['extras']={'chapters':chapters()}
    binary=bytearray()
    def attr(a,component,kind,**args):
        view={'buffer':0,'byteOffset':len(binary),'byteLength':a.nbytes}
        if component==5120:view.update(byteStride=4,target=34962)
        binary.extend(a.tobytes())
        binary.extend(bytes(-len(binary)%4))
        gl['accessors'].append(dict(bufferView=len(gl['bufferViews']),componentType=component,count=len(a),type=kind,**args))
        gl['bufferViews'].append(view)
        return len(gl['accessors'])-1
    mats={}
    def material(role,m):
        if role not in mats:
            mats[role]=len(gl['materials'])
            bs=m.node_tree.nodes.get('Principled BSDF')
            gl['materials'].append(dict(name=role,pbrMetallicRoughness=dict(
                metallicFactor=bs.inputs['Metallic'].default_value,roughnessFactor=bs.inputs['Roughness'].default_value)))
            if role.startswith('hedge') or role in ('verge','fallen','floret'):gl['materials'][-1]['doubleSided']=True
            if role in ('rainWater','wetStone'):
                # Red encodes depth. Tint and attenuate it for standard glTF viewers.
                water=gl['materials'][-1]
                water['alphaMode']='BLEND'
                water['pbrMetallicRoughness'].update(baseColorFactor=[.09,.82,.96,.56],roughnessFactor=.12)
        return mats[role]
    instances=defaultdict(list)
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH':continue
        m=obj.data
        if 'prototype' in m:
            pos=xyz(array(m.vertices,'co',3))
            angles=array(m.attributes['转角'].data,'vector',3)[:,2]/2
            scales=array(m.attributes['比例'].data,'vector',3)[:,[0,2,1]]
            for p,a,s in zip(pos,angles,scales):
                # Millimetre precision keeps the many grass transforms compact.
                instances[m['prototype']].append(dict(translation=[round(float(v),3) for v in p],
                    rotation=[0,round(float(np.sin(a)),7),0,round(float(np.cos(a)),7)],
                    scale=[round(float(v),4) for v in s]))
        elif 'web_role' in m and not obj.get('原型'):
            p,q,s=obj.matrix_world.decompose()
            instances[m].append(dict(translation=[p.x,p.z,-p.y],rotation=[q.x,q.z,-q.y,q.w],scale=[s.x,s.z,s.y]))
    for native,copies in instances.items():
        m=native.get('web_lod',native)
        name=native['web_name']
        co=array(m.vertices,'co',3)
        loops=array(m.loops,'vertex_index',1,'i').ravel()
        tri=loops.reshape(-1,3)
        normals=np.zeros_like(co)
        normals[loops]=array(m.corner_normals,'vector',3)
        lengths=np.linalg.norm(normals,axis=1,keepdims=True)
        normals/=np.maximum(lengths,1e-6)
        normals[lengths[:,0]<1e-6]=(0,0,1)
        rgba=array(m.color_attributes['色彩'].data,'color',4)
        rgba[:,:3]*=shade(native,co,tri,normals)
        colors=np.rint(rgba.clip(0,1)*65535).astype('<u2')
        slot=array(m.polygons,'material_index',1,'i').ravel()
        for k in np.unique(slot):
            role=native['web_role'] if k==0 else m.materials[k]['web_role']
            label=name if k==0 else name+(' · 玻璃' if role=='window' else ' · 磨石')
            ids,inds=np.unique(tri[slot==k].ravel(),return_inverse=True)
            pos=xyz(co[ids])
            norm=np.zeros((len(ids),4),dtype='i1')
            norm[:,:3]=np.rint(xyz(normals[ids]).clip(-1,1)*127).astype('i1')
            assert np.isfinite(pos).all() and np.isfinite(normals[ids]).all(),label
            small=len(ids)<65536
            attrs=dict(POSITION=attr(pos,5126,'VEC3',min=pos.min(0).tolist(),max=pos.max(0).tolist()),
                NORMAL=attr(norm,5120,'VEC3',normalized=True),COLOR_0=attr(colors[ids],5123,'VEC4',normalized=True))
            prim=dict(attributes=attrs,indices=attr(inds.ravel().astype('<u2' if small else '<u4'),5123 if small else 5125,'SCALAR'),
                material=material(role,m.materials[k]))
            root=gl['scenes'][0]['nodes']
            nodes=gl['nodes']
            gl['meshes'].append(dict(name=label,primitives=[prim]))
            first=len(nodes)
            for j,transform in enumerate(copies):
                nodes.append(dict(name=label if len(copies)==1 else label+'_'+str(j),mesh=len(gl['meshes'])-1,**transform))
            if len(copies)>1:
                root.append(len(nodes))
                nodes.append(dict(name=label,children=list(range(first,len(nodes)))))
            else:root.append(first)
    gl['buffers']=[dict(byteLength=len(binary))]
    desc=json.dumps(gl,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
    desc+=b' '*(-len(desc)%4)
    header=struct.pack('<5I',0x46546c67,2,len(desc)+len(binary)+28,len(desc),0x4e4f534a)
    output.write_bytes(header+desc+struct.pack('<2I',len(binary),0x004e4942)+binary)
    print('Blender GLB',len(gl['meshes']),'meshes',len(gl['nodes']),'nodes',output.stat().st_size,flush=True)

if __name__=='__main__':
    export(Path(bpy.data.filepath).with_name('开化中学.glb'))
