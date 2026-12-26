import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {panorama,sunDirection,skyLookup} from './surface.js'

// All grade-zero pools share one reflected view. The sloped terraces sample the sky.
export function wetSurface(geometry,level,low){
 const mirror=level
 const shader={
  name:'雨后浅水',
  uniforms:{tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()},color:{value:null},skyTex:{value:panorama},daylight:sunDirection},
  vertexShader:`
   uniform mat4 textureMatrix;
   attribute vec4 color;
   varying vec4 uvMirror;
   varying vec3 point;
   varying float depth;
   void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    depth=color.r;
    uvMirror=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   uniform sampler2D tDiffuse,skyTex;
   ${skyLookup}
   varying vec3 point;
   varying vec4 uvMirror;
   varying float depth;
   void main(){
    vec3 eye=normalize(cameraPosition-point);
    vec2 p=point.xz;
    float wave=sin(17.*p.x+13.*p.y+sin(4.*p.y))*sin(12.*p.y-21.*p.x);
    float wet=clamp(depth+.046*wave+.021*sin(p.y*123.+p.x*16.),0.,1.);
    vec2 ripple=(.00083+.0022*(1.-wet))*vec2(sin(p.x*14.+p.y*27.)+.4*cos(p.x*63.),sin(p.y*56.+1.3*sin(18.*p.x)));
    float film=smoothstep(.16,.74,wet);
    vec3 ray=reflect(-eye,normalize(vec3(ripple.x,1.,ripple.y)));
    vec3 sky=sampleSky(ray);
    vec3 image=sky*.68;
    #ifdef PLANAR
     vec2 uv=uvMirror.xy/uvMirror.w+ripple;
     vec2 b=(.00082+.0029*(1.-film))*vec2(1.,1.6);
     image=.5*texture2D(tDiffuse,uv).rgb+.125*(texture2D(tDiffuse,uv+b).rgb+texture2D(tDiffuse,uv-b).rgb
       +texture2D(tDiffuse,uv+vec2(b.x,-b.y)).rgb+texture2D(tDiffuse,uv+vec2(-b.x,b.y)).rgb);
     image=mix(image,sky,.046);
    #endif
    float fr=.062+.93*pow(1.-clamp(eye.y,0.,1.),3.);
    vec3 col=mix(vec3(.021,.033,.042),image*1.08,film*(.13+fr*.82));
    float fade=1.-smoothstep(38.,85.,distance(point,cameraPosition));
    gl_FragColor=vec4(col,smoothstep(.012,.165,wet)*(.34+film*(.23+.31*fr))*fade);
    #include <colorspace_fragment>
   }`
 }
 let water
 if(mirror){
  // Reflector projects its local +Z plane. Rotate the mesh back into world coordinates.
  geometry.translate(0,-.005,0).rotateX(Math.PI/2)
  water=new Reflector(geometry,{shader,textureWidth:low?384:832,textureHeight:low?240:512,multisample:0,clipBias:.0001})
  water.material.uniforms.skyTex.value=panorama
  water.material.uniforms.daylight=sunDirection
  water.material.defines={PLANAR:1}
  water.rotation.x=-Math.PI/2;water.position.y=.005
 }else water=new T.Mesh(geometry,new T.ShaderMaterial(shader))
 water.material.transparent=true;water.material.depthWrite=false
 water.renderOrder=2
 return water
}
