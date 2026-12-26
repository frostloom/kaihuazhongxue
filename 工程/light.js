import * as T from 'three'
// A depth neighbourhood approximates contact shadows under eaves, shrubs and street furniture.
// Only render an additional pass at rest or on devices with hardware support for MSAA.
export function daylight(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples)})
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const size=new T.Vector2(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const fx=new T.ShaderMaterial({
  depthWrite:false,depthTest:false,
  uniforms:{solar:{value:new T.Vector3()},imageTex:{value:rt.texture},depth:{value:rt.depthTexture},size:{value:size},lens:{value:new T.Vector3()}},
  vertexShader:`varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;
  uniform sampler2D imageTex,depth;
  uniform vec2 size;
  uniform vec3 lens,solar;
  float dist(vec2 uv){
   float raw=texture2D(depth,uv).x;
   return lens.x*lens.y/(lens.y-raw*(lens.y-lens.x));
  }
  void main(){
   float z=dist(coord);
   vec3 rgb=texture2D(imageTex,coord).rgb;
   vec2 px=1./size;
   float span=z/lens.z;
   float radius=clamp(1.7/span,4.,26.);
   float ao=0.;
   if(z<680.){
    vec2 grad=vec2(dFdx(z),dFdy(z))/span;
    float planar=1.-smoothstep(3.,14.,length(grad));
    float rand=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec2 ray=vec2(cos(rand*3.14159),sin(rand*3.14159));
    for(int j=0;j<9;j++){
     float x=(float(j)+rand+.35)/9.5;
     vec2 d=ray*max(1.3,x*x*radius);
     float a=(z-dist(coord+px*d))/span;
     float b=(z-dist(coord-px*d))/span;
     float r=length(d);
     float lo=min(1.,r*.132);
     float u=max(0.,a+dot(grad,d)-lo);
     float v=max(0.,b-dot(grad,d)-lo);
     float falloff=min(5.3/span,3.5*radius);
     ao+=planar*min(1.,u/(u+r)*max(0.,1.-abs(a)/falloff)+v/(v+r)*max(0.,1.-abs(b)/falloff));
     ray=mat2(.087426,.996171,-.996171,.087426)*ray;
    }
   }
   float occlusion=1.-min(.49,ao*.098)*(1.-smoothstep(225.,680.,z));
   rgb*=occlusion;
   // Occlusion from the actual depth buffer breaks up the aureole behind branches and eaves.
   if(solar.z>0.){
    vec2 dir=solar.xy-coord;
    float radius=length(dir*vec2(size.x/size.y,1.));
    if(radius<.65){
     float light=0.;
     for(int i=0;i<14;i++){
      vec2 p=coord+dir*((float(i)+.5)/14.);
      light+=smoothstep(900.,1700.,dist(p));
     }
     vec3 glow=vec3(1.,.706,.36)*(light/14.)*exp(-6.7*radius)*solar.z;
     rgb+=glow*(.21+.062*exp(-24.*radius));
    }
   }
   vec2 d=coord-.5;
   rgb*=1.022-.28*dot(d,d);
   rgb=mix(vec3(dot(rgb,vec3(.2126,.7152,.0722))),rgb,.951);
   rgb=pow(max(rgb,vec3(.0015)),vec3(1.039));
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
  }`
 })
 const panel=new T.Mesh(new T.PlaneGeometry(2,2),fx)
 panel.frustumCulled=false
 return (scene,camera,preview,sun)=>{
  if(preview||!rt.samples){renderer.render(scene,camera);return}
  camera.updateMatrixWorld()
  const pos=fx.uniforms.solar.value
  pos.copy(sun).add(camera.position).project(camera)
  const visible=pos.z<1&&pos.z>0&&Math.abs(pos.x)<1&&Math.abs(pos.y)<1
  pos.set(.5+.5*pos.x,.5+.5*pos.y,visible?Math.min(1,6*(1-Math.max(Math.abs(pos.x),Math.abs(pos.y)))):0)
  renderer.getDrawingBufferSize(size)
  rt.setSize(size.x,size.y)
  fx.uniforms.lens.value.set(camera.near,camera.far,camera.projectionMatrix.elements[5]*size.y*.5)
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(panel,cam)
 }
}
