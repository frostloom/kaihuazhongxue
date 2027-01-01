"""UE material graphs. Colour and local occlusion originate on the Blender vertices."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from campus import *
ed=u.MaterialEditingLibrary
prop=u.MaterialProperty
folder=base+'Surfaces'
def family(r):
    if r.startswith('forest'):return 'forest'
    if r.startswith('hedge'):return 'hedge'
    return {'insidePane':'window','gold':'goldleaf','pine':'green','camphor':'green','wetStone':'rainWater',
            'context':'solid','desks':'solid','rock':'granite','statue':'granite','hallScreen':'solid','hallLight':'classLight',
            'gilding':'bronze','hardcourt':'track'}.get(r,r)
def matpath(r):return folder+'/M_'+family(r)
def surface(key):
    path=matpath(key)
    mat=assets.load_asset(path) if assets.does_asset_exist(path) else tools.create_asset('M_'+key,folder,u.Material,u.MaterialFactoryNew())
    ed.delete_all_material_expressions(mat)
    vegetation=key in ('hedge','ginkgo','bloom','green','maple','goldleaf','floret','verge','fallen','forest','clipped')
    skydome=key=='sky'
    mat.set_editor_property('two_sided',True)
    if skydome:
        mat.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
        mat.set_editor_property('is_sky',True)
    if vegetation:mat.set_editor_property('shading_model',u.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE)
    def node(cls,x,y,**cfg):
        n=ed.create_material_expression(mat,getattr(u,'MaterialExpression'+cls),x,y)
        for k,v in cfg.items():n.set_editor_property(k,v)
        return n
    def scalar(value,y):return node('Constant',-275,y,r=value)
    def feed(a,b,k):assert ed.connect_material_expressions(a,'',b,k),(key,a,b,k)
    def send(x,p):assert ed.connect_material_property(x,'',getattr(prop,'MP_'+p)),(x,p)
    def code(name,x,y,s,inputs,kind='FLOAT3'):
        a=[u.CustomInput() for k in inputs]
        for v,k in zip(a,inputs):v.set_editor_property('input_name',k)
        n=node('Custom',x,y,description=name,inputs=a,code=s,output_type=getattr(u.CustomMaterialOutputType,'CMOT_'+kind))
        for k,v in inputs.items():feed(v,n,k)
        return n
    def tex(t,x,y):
        img=assets.load_asset(base+'Textures/T_'+t)
        assert img
        return node('TextureSample',x,y,texture=img)
    if skydome:
        d=node('CameraVectorWS',-1350,0)
        uv=code('Equirectangular',-1060,0,'float3 v=-ViewRay.xyz; return float2(0.47+atan2(v.y,v.x)*.15915494,.5-asin(clamp(v.z,-1.,1.))*.31830989);',{'ViewRay':d},'FLOAT2')
        t=tex('sky4k',-800,0)
        feed(uv,t,'UVs')
        lum=code('Daylight',-450,0,'return SkyColor.rgb*2.35;',{'SkyColor':t})
        send(lum,'EMISSIVE_COLOR')
    else:
        col=node('VertexColor',-1300,-120)
        inputs={'BaseTint':col}
        tone={'ginkgo':(2.96,.65,.044),'maple':(2.1,.24,.18),'bloom':(.55,.85,.17),'goldleaf':(1.87,.78,.25),'grass':(.82,.83,.63),'verge':(1.1,.91,.66),'paving':(.79,.75,.71)}.get(key,(1.,1.,1.))
        body='float3 c=BaseTint.rgb*float3(%g,%g,%g);'%tone
        maps={'paving':'pavement','terrazzo':'pavement','grass':'lawn','turf':'lawn','solid':'wall','granite':'wall','wood':'bark','clipped':'forest','hedge':'forest','mountain':'forest','forest':'forest','track':'wall'}
        if key in maps:
            inputs['Pattern']=tex(maps[key],-1250,160)
            strength,center={'solid':(.63,.53),'track':(.5,.53),'grass':(2.8,.22),'turf':(1.5,.22),'wood':(2.9,.13),'paving':(1.85,.28),'terrazzo':(1.35,.28),'granite':(1.2,.53)}.get(key,(2.3,.15))
            body+='c*=clamp(1.+(Pattern.g-%g)*%g,.46,1.5);'%(center,strength)
        if key=='rainWater':
            inputs['Paver']=tex('pavement',-1250,190)
            body+='c=lerp(float3(.28,.265,.25)*(.65+Paver.g),float3(.046,.063,.075),smoothstep(.08,.88,c.r));'
        if key=='window':body+='c*=float3(.66,.78,.78);'
        if key in ('mountain','forest'):
            body+='c=c*float3(.69,.63,.72)+float3(.018,.024,.035);'
        if key=='turf':body+='c*=float3(.69,.72,.76);'
        color=code('Autumn palette',-690,-40,body+'return saturate(c);',inputs)
        send(color,'BASE_COLOR')
        rough={'window':.13,'rainWater':.065,'pool':.12,'river':.21,'bronze':.28,'terrazzo':.34,'paving':.57}.get(key,.75)
        if key=='rainWater':
            uv=node('TextureCoordinate',-1300,530)
            depth=code('Water depth',-455,240,'return lerp(.58,.072,smoothstep(.02,.63,C.r));',{'C':col},'FLOAT1')
            send(depth,'ROUGHNESS')
            wave=code('Capillary waves',-640,620,'float2 p=Coord.xy*31.; float w=sin(p.y*1.36+p.x*.83+cos(p.x*.5)); return normalize(float3(.002*w,.0035*w+.0018*sin(p.y*2.3),1.));',{'Coord':uv})
            send(wave,'NORMAL')
        else:send(scalar(rough,245),'ROUGHNESS')
        metallic={'bronze':.68,'window':.46,'rainWater':.38,'pool':.16,'river':.17}.get(key)
        if key=='rainWater':
            send(code('Wet perimeter',-420,415,'return .36*smoothstep(.05,.72,C.r);',{'C':col},'FLOAT1'),'METALLIC')
        elif metallic:send(scalar(metallic,340),'METALLIC')
        if vegetation:
            subs=code('Leaf transmission',-305,460,'return LeafTint.rgb * .68;',{'LeafTint':color})
            send(subs,'SUBSURFACE_COLOR')
        if key=='classLight':send(color,'EMISSIVE_COLOR')
    ed.set_material_usage(mat,u.MaterialUsage.MATUSAGE_INSTANCED_STATIC_MESHES)
    ed.recompile_material(mat)
    assert assets.save_loaded_asset(mat,False)
    mark('Material created',key)
if __name__=='__main__':
    for key in ['sky']+sorted({family(role(i)) for i in copies}):surface(key)
