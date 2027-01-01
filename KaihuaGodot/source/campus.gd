extends Node3D

# Real scene coordinates are those of the exported Y-up GLB, in metres.
var camera := Camera3D.new()
var sun := DirectionalLight3D.new()
var cuts: Array
var index := 2
var clock := 0.0
var touring := false
var caption: Label
var help: Label
var school: Label
var fade := ColorRect.new()
var ui := CanvasLayer.new()
var minimal := false
var drag := false
var velocity := Vector3.ZERO
var speed := 6.3
var textures := {}
var mats := {}
var total_instances := 0
var total_batches := 0
var qa := false
var command: PackedStringArray
var shader := Shader.new()
var water_shader := Shader.new()
var mirror := SubViewport.new()
var reflected := Camera3D.new()
var mirrors_on := true
var mirror_active := false
var bottom := TextureRect.new()

const SURFACE := """
shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
uniform sampler2D detail : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D foliage : repeat_disable, filter_linear_mipmap;
uniform int role=0;
uniform vec3 tint=vec3(1.);
varying vec3 wp;
varying vec3 wn;
varying float rnd;
void vertex(){
    wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
    wn=normalize(MODEL_NORMAL_MATRIX*NORMAL);
    rnd=fract(sin(dot(MODEL_MATRIX[3].xz,vec2(7.537,9.712)))*723.9);
}
void fragment(){
    if(CAMERA_POSITION_WORLD.y<-.05 && wp.y<.003) discard;
    vec3 col=COLOR.rgb*tint;
    vec2 q=wp.xz;
    if(abs(wn.y)<.63) q=abs(wn.x)>abs(wn.z)?wp.zy:wp.xy;
    float rough=.82;
    if(role==0){
        col*=clamp(texture(detail,q/3.4).g*1.24+.31,.58,1.18);
    }else if(role==1){
        vec3 paving=texture(detail,wp.xz*vec2(.276,.292)).rgb;
        col*=clamp(paving.g*1.84-.10,.29,1.25);
        rough=.56;
    }else if(role==2){
        float blades=texture(detail,wp.xz*.54).g;
        float stains=texture(detail,wp.zx*.071).g;
        col*=clamp((blades*1.85-.13)*(.35+stains*1.3),.17,1.38);
    }else if(role==3){
        vec4 leaf=texture(foliage,UV);
        if(leaf.a<mix(.39,.075,smoothstep(12.,110.,length(VERTEX)))) discard;
        col*=leaf.g*(.76+rnd*.38);
        if(!FRONT_FACING) NORMAL=-NORMAL;
        EMISSION=col*.065;
    }else if(role==4){
        col*=clamp(.19+texture(detail,q*vec2(.86,.32)).g*1.89,.23,1.2);
    }else if(role==5){
        col*=clamp(.13+texture(detail,q/5.8).g*1.89,.22,1.15)*(.74+rnd*.41);
    }else if(role==6){
        col*=clamp(.25+texture(detail,q*.041).g*1.29,.22,1.17);
    }else if(role==7){
        METALLIC=.43;rough=.19;
        col=mix(col,vec3(.085,.154,.215),.36);
    }else if(role==8){
        col*=clamp(.25+texture(detail,q*.84).g*1.45,.34,1.22);
    }else if(role==9){
        EMISSION=col*.19;
    }else if(role==10){
        float ripples=texture(detail,wp.xz*.4+vec2(.003,.012)*TIME).g;
        col*=.63+ripples*.52;
        rough=.1;
        METALLIC=.32;
    }else if(role==11){
        EMISSION=col*.62;
    }
    ALBEDO=col;ROUGHNESS=rough;
}
"""
const WATER := """
shader_type spatial;
render_mode cull_disabled, blend_mix, depth_draw_never;
varying vec3 wp;
uniform sampler2D panorama: source_color, repeat_enable, filter_linear_mipmap;
uniform sampler2D mirror_map: source_color, repeat_disable, filter_linear;
uniform bool reflected=false;
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
    vec3 view=normalize(CAMERA_POSITION_WORLD-wp);
    vec3 ray=reflect(-view,vec3(0.,1.,0.));
    float lip=smoothstep(.035,.55,COLOR.r);
    float fres=.12+.78*pow(1.-clamp(view.y,0.,1.),2.25);
    vec2 uv=vec2(.5+atan(ray.x,ray.z)/6.28318,.5-asin(clamp(ray.y,-1.,1.))/3.14159);
    vec3 sky=textureLod(panorama,uv,2.).rgb;
    if(reflected){
        vec2 ripple=vec2(sin(wp.x*23.+wp.z*14.),cos(wp.z*25.-wp.x*15.))*.00064;
        sky=texture(mirror_map,vec2(SCREEN_UV.x,1.-SCREEN_UV.y)+ripple).rgb;
    }
    ROUGHNESS=.06;
    ALBEDO=vec3(.032,.048,.061);
    EMISSION=sky*fres; ALPHA=lip*(.51+.44*fres);
}
"""
const TINT := {
    "ginkgo":Vector3(2.64,.61,.093), "green":Vector3(1.23,1.,.71),
    "maple":Vector3(1.22,.37,.19), "gold":Vector3(1.28,.84,.32),
    "bloom":Vector3(1.27,.66,.25), "pine":Vector3(.76,.87,.89),
    "grass":Vector3(1.15,.93,.67), "verge":Vector3(1.,.85,.58),
    "mountain":Vector3(1.05,1.,.89)
}
func texture_asset(key:String):
    if textures.has(key): return textures[key]
    var data=FileAccess.get_file_as_bytes("res://"+key+".bin")
    var img=Image.new()
    if key in ["fan","spray"]:
        img=Image.create_from_data(512,512,false,Image.FORMAT_RGBA8,data)
    else:
        var err=img.load_jpg_from_buffer(data)
        if err!=OK:push_error("Invalid texture "+key)
    img.generate_mipmaps()
    textures[key]=ImageTexture.create_from_image(img)
    return textures[key]

func surface(role:String):
    if mats.has(role):return mats[role]
    var mat=ShaderMaterial.new()
    mats[role]=mat
    if role in ["wetStone","rainWater"]:
        mat.shader=water_shader
        mat.set_shader_parameter("panorama",texture_asset("sky4k"))
        return mat
    mat.shader=shader
    var kind=0
    var tex="wall"
    if role=="paving":kind=1;tex="pavement"
    elif role=="grass":kind=2;tex="lawn"
    elif role in ["ginkgo","green","gold","maple","bloom","camphor","pine"]:
        kind=3
        mat.set_shader_parameter("foliage",texture_asset("fan" if role=="ginkgo" else "spray"))
    elif role=="wood":kind=4;tex="bark"
    elif role.begins_with("forest"):kind=5;tex="forest"
    elif role=="mountain":kind=6;tex="forest"
    elif role in ["window","insidePane"]:kind=7
    elif role.begins_with("hedge") or role=="clipped":kind=8;tex="forest"
    elif role in ["verge","floret","fallen"]:kind=9
    elif role in ["river","pool"]:kind=10;tex="wall"
    elif role in ["classLight","hallLight","hallScreen"]:kind=11
    mat.set_shader_parameter("detail",texture_asset(tex))
    mat.set_shader_parameter("role",kind)
    mat.set_shader_parameter("tint",TINT.get(role,Vector3.ONE))
    return mat

func packed(f:FileAccess):
    var amount=f.get_32()
    var expected=f.get_32()
    var data=f.get_buffer(amount).decompress(expected,FileAccess.COMPRESSION_DEFLATE)
    return bytes_to_var(data)

func campus():
    var f=FileAccess.open("res://campus.bin",FileAccess.READ)
    var count=f.get_32()
    for i in count:
        var mesh_title=f.get_pascal_string()
        var role=f.get_pascal_string()
        var geom=ArrayMesh.new()
        geom.resource_name=mesh_title
        var a=[]
        a.resize(Mesh.ARRAY_MAX)
        a[Mesh.ARRAY_VERTEX]=packed(f)
        a[Mesh.ARRAY_NORMAL]=packed(f)
        a[Mesh.ARRAY_COLOR]=packed(f)
        a[Mesh.ARRAY_INDEX]=packed(f)
        if f.get_32():a[Mesh.ARRAY_TEX_UV]=packed(f)
        geom.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
        geom.surface_set_material(0,surface(role))
        var batches=f.get_32()
        for j in batches:
            var data=packed(f)
            var n=data.size()/12
            var mm=MultiMesh.new()
            mm.transform_format=MultiMesh.TRANSFORM_3D
            mm.mesh=geom
            mm.instance_count=n
            mm.buffer=data
            var item=MultiMeshInstance3D.new()
            item.multimesh=mm
            var tiny=role in ["verge","floret","fallen"]
            if tiny or role in ["rainWater","wetStone","paving","pool","grass","mountain","river","desks","classLight"] or role.begins_with("forest") or role.begins_with("hedge"):
                item.layers=2
            if tiny or role in ["wetStone","rainWater","pool","river","mountain","grass","paving"] or role.begins_with("forest"):
                item.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
            if tiny:item.visibility_range_end=51.0 if role!="fallen" else 75.0
            elif role.begins_with("hedge"):item.visibility_range_end=155.
            elif role in ["desks","classLight"]:item.visibility_range_end=85.
            add_child(item)
            total_instances+=n
            total_batches+=1
    print("CAMPUS meshes=",count," instances=",total_instances," groups=",total_batches," bytes=",f.get_position())
    f.close()

func illumination():
    var sky_material=PanoramaSkyMaterial.new()
    sky_material.panorama=texture_asset("sky4k")
    var sky=Sky.new()
    sky.sky_material=sky_material
    var env=Environment.new()
    env.background_mode=Environment.BG_SKY
    env.sky=sky
    env.background_energy_multiplier=1.07
    env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color=Color(.85,.9,1.)
    env.ambient_light_energy=.353
    env.reflected_light_source=Environment.REFLECTION_SOURCE_SKY
    env.fog_enabled=true
    env.fog_density=.00088
    env.fog_light_color=Color(.72,.81,.9)
    env.fog_light_energy=.76
    env.fog_sky_affect=.09
    env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
    env.tonemap_exposure=.96
    env.tonemap_white=4.
    var w=WorldEnvironment.new()
    w.environment=env;add_child(w)
    add_child(sun)
    sun.shadow_enabled=true
    sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
    sun.directional_shadow_max_distance=83.
    sun.directional_shadow_split_1=.23
    sun.directional_shadow_blend_splits=true
    sun.shadow_bias=.055
    sun.shadow_normal_bias=1.
    sun.light_color=Color(1.,.9,.776)
    sun.light_energy=1.96
    add_child(camera);camera.make_current()
    camera.near=.085
    camera.far=4300.

func mirror_setup():
    mirror.size=Vector2i(560,315)
    mirror.render_target_update_mode=SubViewport.UPDATE_DISABLED
    add_child(mirror)
    mirror.world_3d=get_world_3d()
    mirror.add_child(reflected)
    reflected.cull_mask=1
    reflected.near=.08
    reflected.far=205.
    reflected.make_current()
    mats["rainWater"].set_shader_parameter("mirror_map",mirror.get_texture())
    update_mirror()

func update_mirror():
    var p=camera.position
    var on=mirrors_on and p.y<7. and p.y>.25 and (absf(.86677*p.x-.49870*p.z+14.)<19. or p.distance_to(Vector3(-62.,0.,18.))<34.)
    if on!=mirror_active:
        mirror_active=on
        mirror.render_target_update_mode=SubViewport.UPDATE_ALWAYS if on else SubViewport.UPDATE_DISABLED
        mats["rainWater"].set_shader_parameter("reflected",on)
    if on:
        var ratio=get_viewport().get_visible_rect().size.aspect()
        mirror.size=Vector2i(560,roundi(560./ratio))
        reflected.fov=camera.fov
        var flip=Vector3(1.,-1.,1.)
        var b=camera.basis
        reflected.transform=Transform3D(Basis(b.x*flip,-b.y*flip,b.z*flip),p*flip+Vector3(0.,.01,0.))

func label_ui(size:int,left:float,top:float,txt:String)->Label:
    var l=Label.new()
    var font=SystemFont.new()
    font.font_names=PackedStringArray(["Microsoft YaHei UI","Microsoft YaHei","DengXian","Noto Sans CJK SC"])
    font.font_weight=500
    l.add_theme_font_override("font",font)
    l.add_theme_font_size_override("font_size",size)
    l.add_theme_color_override("font_shadow_color",Color(0,0,0,.47))
    l.add_theme_constant_override("shadow_outline_size",1)
    l.add_theme_constant_override("shadow_offset_y",1)
    l.add_theme_constant_override("shadow_offset_x",0)
    l.position=Vector2(left,top)
    l.text=txt
    l.mouse_filter=Control.MOUSE_FILTER_IGNORE
    ui.add_child(l)
    return l

func hud():
    add_child(ui)
    fade.color=Color(0.,0.,0.,0.)
    fade.mouse_filter=Control.MOUSE_FILTER_IGNORE
    ui.add_child(fade);fade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    var tex=GradientTexture2D.new()
    tex.gradient=Gradient.new()
    tex.gradient.colors=PackedColorArray([Color(.03,.07,.085,.76),Color(.03,.07,.085,0.)])
    tex.fill_from=Vector2(0.,1.)
    tex.fill_to=Vector2(0.,0.)
    bottom.texture=tex;bottom.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
    bottom.mouse_filter=Control.MOUSE_FILTER_IGNORE
    ui.add_child(bottom);bottom.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
    bottom.offset_top=-151.
    school=label_ui(22,30,21,"浙江省开化中学")
    caption=label_ui(21,30,-96,"")
    caption.anchor_top=1;caption.anchor_bottom=1
    help=label_ui(14,30,-53,"左键拖动环顾    WASD 飞行    Q / E 升降    Shift 加速    [  ] 换景    空格 巡游    F11 全屏    Esc 显示操作")
    help.anchor_top=1;help.anchor_bottom=1

func simple(value:bool):
    minimal=value;help.visible=!minimal;caption.visible=!minimal;bottom.visible=!minimal

func v(p):return Vector3(p[0],p[2],-p[1])
func view_at(frame:float):
    var path=cuts[index].track
    var k=mini(floori(frame),path.size()-2)
    var weight=clampf(frame-k,0.,1.)
    var eye=v(path[k][0]).lerp(v(path[k+1][0]),weight)
    var target=v(path[k][1]).lerp(v(path[k+1][1]),weight)
    camera.look_at_from_position(eye,target,Vector3.UP)

func go(i:int):
    index=posmod(i,cuts.size());clock=0.;velocity=Vector3.ZERO
    var cut=cuts[index]
    camera.fov=rad_to_deg(2.*atan(18./cut.lens*9./16.))
    sun.look_at(-v(cut.sun),Vector3.UP)
    caption.text="%02d   /   12     %s"%[index+1,cut.name]
    view_at(0. if touring else 51.)
    if not touring:simple(false)

func stop():
    touring=false
    fade.color.a=0.

func _input(e):
    if e is InputEventKey and e.pressed and not e.echo:
        var keys=[KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6,KEY_7,KEY_8,KEY_9,KEY_0,KEY_MINUS,KEY_EQUAL]
        if e.keycode in keys:stop();go(keys.find(e.keycode))
        elif e.keycode==KEY_BRACKETLEFT:stop();go(index-1)
        elif e.keycode==KEY_BRACKETRIGHT:stop();go(index+1)
        elif e.keycode==KEY_SPACE:
            if touring:stop();simple(false)
            else:touring=true;go(0);simple(true)
        elif e.keycode==KEY_ESCAPE:
            stop();simple(false);drag=false;Input.mouse_mode=Input.MOUSE_MODE_VISIBLE
        elif e.keycode==KEY_F11:
            var window=get_window()
            window.mode=Window.MODE_WINDOWED if window.mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
        elif e.keycode==KEY_R:
            mirrors_on=!mirrors_on
        elif e.keycode==KEY_HOME:
            stop();simple(false);velocity=Vector3.ZERO;caption.text="校园全景"
            camera.fov=46.;camera.look_at_from_position(Vector3(298,332,448),Vector3(0,3,0),Vector3.UP)
    if e is InputEventMouseButton:
        if e.button_index==MOUSE_BUTTON_LEFT:
            drag=e.pressed
        elif e.button_index==MOUSE_BUTTON_RIGHT and e.pressed:
            var capture=Input.mouse_mode!=Input.MOUSE_MODE_CAPTURED
            Input.mouse_mode=Input.MOUSE_MODE_CAPTURED if capture else Input.MOUSE_MODE_VISIBLE
            if capture:stop();simple(true)
        elif e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
            stop();simple(true)
            camera.fov=clampf(camera.fov+(-3. if e.button_index==MOUSE_BUTTON_WHEEL_UP else 3.),22.,85.)
    if e is InputEventMouseMotion and (drag or Input.mouse_mode==Input.MOUSE_MODE_CAPTURED):
        stop();simple(true)
        var delta=e.relative*.0022
        camera.rotation=Vector3(clampf(camera.rotation.x-delta.y,-1.52,1.52),camera.rotation.y-delta.x,0.)

func _ready():
    command=OS.get_cmdline_user_args()
    qa=command.has("--check")
    shader.code=SURFACE
    water_shader.code=WATER
    cuts=JSON.parse_string(FileAccess.get_file_as_string("res://cuts.json"))
    illumination();hud();campus();go(2);mirror_setup()
    print("READY cuts=",cuts.size()," camera=",camera.position)
    if qa:test()

func _process(dt):
    if not qa:move(dt)
    update_mirror()

func move(dt):
    var h=Input
    var local=Vector3(int(h.is_physical_key_pressed(KEY_D))-int(h.is_physical_key_pressed(KEY_A)),0.,int(h.is_physical_key_pressed(KEY_S))-int(h.is_physical_key_pressed(KEY_W)))
    var world=camera.global_basis*local
    world.y+=int(h.is_physical_key_pressed(KEY_E))-int(h.is_physical_key_pressed(KEY_Q))
    if world.length_squared()>.001:
        stop();simple(true)
    if touring:
        clock+=minf(dt,.1)
        var t=clock/4.8
        if t>=1.:
            go(index+1);t=0.
        fade.color.a=1.-smoothstep(0.,.085,minf(t,1.-t))
        view_at(119.*t)
        return
    var target=world.normalized()*speed*(4. if h.is_key_pressed(KEY_SHIFT) else 1.)
    velocity=velocity.lerp(target,1.-exp(-14.*dt))
    camera.position+=velocity*minf(.09,dt)
    camera.position.y=clampf(camera.position.y,.35,620.)

func test():
    for i in 12:
        var key=InputEventKey.new()
        key.keycode=[KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6,KEY_7,KEY_8,KEY_9,KEY_0,KEY_MINUS,KEY_EQUAL][i]
        key.pressed=true
        _input(key)
        if index!=i:
            push_error("Invalid key for "+str(i))
            get_tree().quit(1);return
    var event=InputEventKey.new()
    event.keycode=KEY_SPACE;event.pressed=true;_input(event)
    for i in 12:
        if index!=i or not touring:
            push_error("Tour stalled at "+str(i));get_tree().quit(1);return
        clock=4.79;move(.04)
    event.keycode=KEY_ESCAPE;_input(event)
    if minimal or touring:
        push_error("Escape failed");get_tree().quit(1);return
    go(2)
    var start=camera.position
    var forward=InputEventKey.new()
    forward.physical_keycode=KEY_W
    forward.pressed=true
    Input.parse_input_event(forward)
    Input.flush_buffered_events()
    for i in 30:move(1./60.)
    forward=forward.duplicate()
    forward.pressed=false;Input.parse_input_event(forward);Input.flush_buffered_events()
    if not minimal or camera.position.distance_to(start)<1.:
        push_error("Movement failed");get_tree().quit(1);return
    print("INPUT OK ",start," -> ",camera.position)
    if DisplayServer.get_name()=="headless" or command.find("--check")+1>=command.size():
        print("Headless ready")
        get_tree().quit()
        return
    var path=command[command.find("--check")+1]
    for i in [2,0,1,3,4,5,6,7,8,9,10,11]:
        go(i)
        simple(i!=2)
        for j in 4:await RenderingServer.frame_post_draw
        if i==2:
            var begin=Time.get_ticks_msec()
            for j in 24:
                view_at(28.+j)
                await RenderingServer.frame_post_draw
            print("Avenue 24 frames ms ",Time.get_ticks_msec()-begin)
        var img=get_viewport().get_texture().get_image()
        print("VIEW ",i+1," ",cuts[i].name," draw calls ",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," triangles ",Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)," VRAM MiB ",int(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED)/1048576.))
        img.save_png(path.path_join("%02d.png"%(i+1)))
    print("QA OK")
    get_tree().quit()
