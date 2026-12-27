import * as T from 'three'
import lawn from './textures/lawn.jpg'
import wall from './textures/wall.jpg'
import bark from './textures/bark.jpg'
import pavement from './textures/pavement.jpg'
import panoramaSrc from './textures/sky4k.jpg'
import forest from './textures/forest.jpg'

const loader=new T.TextureLoader()
const reads=[]
function load(src){
 let done
 reads.push(new Promise(r=>done=r))
 let t=loader.load(src,done,undefined,done)
 t.wrapT=t.wrapS=T.RepeatWrapping;t.anisotropy=6
 return t
}
const tex={lawn:load(lawn),wall:load(wall),bark:load(bark),pavement:load(pavement),aerial:load(forest)}
export const panorama=load(panoramaSrc),texturesReady=Promise.all(reads)
panorama.colorSpace=T.SRGBColorSpace
// Keep the reflected panorama aligned with the visible sky in every season.
export const sunDirection={value:new T.Vector3(0,1,0)}
// Derivatives across the longitude seam must use the short way around.
export const panoramaLookup=`
 vec3 panoramaAt(sampler2D photo,vec2 uv){
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=round(dx.x);dy.x-=round(dy.x);
  return textureGrad(photo,uv,dx,dy).rgb;
 }
`
export const skyLookup=`
 ${panoramaLookup}
 uniform vec3 daylight;
 vec3 sampleSky(vec3 r){
  vec2 uv=vec2(.596+(atan(r.z,r.x)-atan(daylight.z,daylight.x))*.159155,.5+asin(clamp(r.y,-1.,1.))*.31831);
  return panoramaAt(skyTex,uv);
 }
`
// Coordinates are in metres, including the compass bearing of the school avenue.
const surface={
 hardcourt:`
 vec2 st=wp.xz;
 float grainFloor=texture2D(wall,st*.83).g;
 float dye=texture2D(wall,st*.047).g;
 if(vColor.g<.85)diffuseColor.rgb*=clamp(.98+.47*(grainFloor-.51)+.62*(dye-.515),.67,1.26);
 `,
 track:`
 vec2 q=wp.xz;
 float speckle=texture2D(wall,q*1.84).g-.52;
 diffuseColor.rgb*=clamp(.96+speckle*1.36+.23*(grain-.5),.58,1.32);
 `,
 turf:`
 float blade=texture2D(lawn,wp.xz*1.23).g;
 float strip=texture2D(aerial,wp.xz*.017).g;
 diffuseColor.rgb*=clamp(.93+(blade-.51)*1.44+.65*(strip-.37)+.157*(grain-.5),.57,1.41);
 `,
 pool:`
 vec3 eye=normalize(cameraPosition-wp);
 vec2 flow=texture2D(wall,wp.xz*vec2(.12,.68)).rg-.525;
 vec3 viewRay=reflect(-eye,normalize(vec3(flow.x,1.,flow.y)));
 vec3 reflected=sampleSky(viewRay);
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+flow.g*.77),reflected,.14+.49*pow(1.-max(eye.y,0.),3.));
 `,
 desks:`
 vec2 timber=vec2(wp.x*1.12+wp.y*.79,wp.z*.41);
 diffuseColor.rgb*=.74+.73*texture2D(bark,timber).g;
 `,
 statue:`
 vec2 planar=vec2(dot(wp.xz,vec2(.867,-.499)),wp.y);
 float stone=texture2D(wall,planar*2.1).g;
 diffuseColor.rgb*=.95+.648*stone+.12*(grain-.5);
 diffuseColor.rgb*=.95+texture2D(aerial,planar*1.97).r*.31;
 `,
 gilding:'diffuseColor.rgb=diffuseColor.rgb*1.25+vec3(.18,.097,.012);',
 rock:`
 vec2 p=vec2(dot(wp.xz, vec2(.904,-.426)),wp.y+.40*wp.z+.14*wp.x);
 vec2 weather=texture2D(wall,p*.53).rg-.52;
 float lines=texture2D(bark, p.yx*.42+weather*.134).g;
 float blotch=texture2D(aerial,p*.8).g-.34;
 float salt=texture2D(lawn,p*2.5).g-.52;
 float lode=smoothstep(.47,.58,lines+weather.x*.39);
 float damp=smoothstep(.015,.26,wp.y+weather.y*.3+.12*blotch);
 diffuseColor.rgb*=clamp(.768+weather.x+lines*.68+salt*.57+blotch*.88+.36*(grain-.5),.31,1.69);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.427,.356),lode*.48);
 diffuseColor.rgb*=mix(vec3(.41,.43,.34),vec3(1.),damp);
 `,
 granite:`
 vec3 norm=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec2 uv=norm.y>.62?wp.xz:vec2(wp.x*.856-wp.z*.52,wp.y);
 float blocks=texture2D(wall,uv*.41).g;
 float salt=texture2D(aerial,uv*.87).g;
 float pits=texture2D(lawn,uv*1.73).g;
 diffuseColor.rgb*=clamp(.94+(blocks-.526)*1.32+(salt-.37)*.82+(pits-.49)*.47+grain*.21,.44,1.63);
 `,
 bronze:`
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 r=reflect(normalize(wp-cameraPosition),n);
 diffuseColor.rgb+=vec3(.141,.078,.036)*pow(clamp(.65+r.y*.6,0.,1.),3.);
 `, 
 paving:`
 vec2 pav=mat2(-.498701,.866774,-.866774,-.498701)*wp.xz;
 bool plaza=(wp.x< -39.&&wp.x> -100.&&wp.z> -16.&&wp.z<40.);
 vec3 tile=texture2D(pavement,plaza?wp.xz/.96:pav/3.06).rgb;
 if(plaza)diffuseColor.rgb*=vec3(.91,.832,.76);
 vec3 grime=texture2D(wall,wp.xz/15.).rgb;
 diffuseColor.rgb*=clamp(pow(tile/vec3(.525,.482,.435),vec3(1.69)),.29,1.6)*(.4+.96*grime.g);
 vec3 paveView=normalize(wp-cameraPosition);
 vec2 pits=texture2D(wall,pav*.36).rg-.52;
 float damp=smoothstep(.405,.636,grime.g+.32*pits.y-.29*(tile.g-.5))*(1.-frost);
 vec3 rayPav=reflect(paveView,normalize(vec3(pits.x*.17,1.,pits.y*.17)));
 float grazing=pow(1.-abs(paveView.y),4.);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.55,.61,.63),damp);
 `,
 wood:`
 vec2 st=vec2(atan(localPoint.z,localPoint.x)*.15915,localPoint.y*.68);
 vec3 b=texture2D(bark,st).rgb;
 diffuseColor.rgb*=max(.12,b.g*2.68-.04)*mix(.6,1.,smoothstep(.0,.92,localPoint.y));
 `,
 grass:`
 vec3 l=texture2D(lawn,wp.xz*.47).rgb;
 vec3 b=texture2D(aerial,wp.zx/24.).rgb;
   float patchTone=texture2D(aerial,wp.zx/6.5+wp.xz*.063).g;
   diffuseColor.rgb*=mix(vec3(.48,.58,.37),vec3(1.06,.98,.77),smoothstep(.16,.79,patchTone));
 diffuseColor.rgb*=clamp((l.g*2.6-.29)*(.46+b.g*1.26),.21,1.62);
 diffuseColor.rgb+=vec3(.055,.012,0.)*max(0.,l.r-l.g);
 `,
 mountain:`
 vec3 a=texture2D(aerial,wp.xz/66.).rgb,b=texture2D(aerial,wp.zx/193.).rgb;
 diffuseColor.rgb*=clamp((.21+1.77*a.g)*(.49+1.13*b.g),.26,1.63);
 `,
 forest:`
 vec3 foliage=texture2D(aerial,wp.xz/12.+wp.y*.032).rgb;
 diffuseColor.rgb*=.35+1.66*foliage.g;
 `,
 clipped:`
 vec2 uv=vec2(dot(wp.xz,vec2(.499,.866))+.81*wp.y,dot(wp.xz,vec2(.866,-.499))+wp.y*1.19);
   vec2 drift=texture2D(aerial,wp.xz*.53).rg-.45;
   float m=texture2D(lawn,uv*1.64+.32*drift).g;
   float gaps=texture2D(aerial,uv*.84+.46*drift).r;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.153,.041),.46*smoothstep(.66,.75,wp.y));
 diffuseColor.rgb*=clamp((m*3.16-.65)*(.28+gaps*2.34),.23,2.39)*(.6+smoothstep(.08,.91,wp.y)*.72);
 `,
 hedge:`
 vec3 hedge=texture2D(lawn,wp.xz*.72+wp.y*.76).rgb;
 diffuseColor.rgb*=.18+1.5*hedge.g;
 `,
 river:`
 vec3 v=normalize(cameraPosition-wp);
 vec2 lake=wp.xz+13.*texture2D(wall,wp.xz*.0047).rg;
 float ripple=texture2D(wall,lake*vec2(.051,.284)).g-.525;
 float wave=(texture2D(aerial,lake*vec2(.029,.136)).g-.38)*2.1;
 float flow=texture2D(aerial,wp.zx*vec2(.017,.004)).g-.38;
 float fres=pow(1.-max(v.y,0.),2.);
 vec3 r=reflect(-v,normalize(vec3(ripple,.95,.07*wave)));
 vec3 env=sampleSky(r);
 diffuseColor.rgb=mix(diffuseColor.rgb,env,fres*.63+.17)+vec3(.054*ripple+.027*wave+.057*flow);
 `,
 solid:`
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float top=smoothstep(.74,.98,n.y);
 vec2 plane=abs(n.y)>.72?wp.xz:vec2(dot(wp.xz,vec2(-n.z,n.x)),wp.y);
 vec3 mineral=texture2D(wall,plane*.35).rgb;
 float water=texture2D(wall,plane*vec2(.44,.048)).g;
 float base=smoothstep(.05,2.,wp.y);
 float patina=mix(.70,1.,base)*clamp(.33+1.26*mineral.g+(water-.531)*.62,.6,1.37);
 diffuseColor.rgb*=patina;
 bool flecked=isTerrazzo||top>.82&&vColor.r>.45&&vColor.r<.58&&vColor.g>.25&&vColor.g<.36&&vColor.b>.2&&vColor.b<.33;
 if(flecked){
  float rock=texture2D(wall,plane*1.56).g;
  float chips=texture2D(lawn,plane*2.1).g;
  float flecks=smoothstep(.59,.72,chips)-smoothstep(.22,.36,1.-chips)*.34;
  vec3 ray=reflect(normalize(wp-cameraPosition),vec3(0,1,0));
  float glint=pow(1.-abs(ray.y),2.);
  diffuseColor.rgb*=clamp(1.+(rock-.52)*.88+flecks*.46+.099*(grain-.5),.51,1.67);
  diffuseColor.rgb+=vec3(.32,.30,.29)*glint;
 }else if(top>.1&&wp.y>3.){
  vec2 q=plane/2.7;
  vec2 lines=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.001));
  float line=1.-min(1.,min(lines.x,lines.y));
  diffuseColor.rgb*=(.87+.24*texture2D(pavement,plane/5.4).g-line*.16*exp(-3.*length(fwidth(q))));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.91,.96),frost*top*.84);
 }
 // Gloss depends on direction. Keep the mullions matte and darken the reveals.
 if(isGlass || (vColor.b>vColor.r*1.55 && vColor.r<.28 && vColor.b<.54 && vColor.b>0.075 && abs(n.y)<.22)){
  vec3 v=normalize(wp-cameraPosition);
  vec3 ray=reflect(v,n);
  float fres=pow(1.-abs(dot(v,n)),3.);
  float horizon=.065+texture2D(aerial,vec2(.5+atan(ray.z,ray.x)*.61,.25)).g*.15;
  vec3 sky=sampleSky(ray);
  vec3 tree=texture2D(aerial,vec2(.5+atan(ray.z,ray.x)*.78,ray.y*1.6)).rgb;
  vec3 reflected=mix(vec3(.105,.174,.164)*tree.g,sky*vec3(.67,.84,.97),smoothstep(horizon-.034,horizon+.062,ray.y));
  float curtains=fract(plane.x*.339+floor(wp.y/3.96)*.63);
  float sheer=.63+.27*pow(sin(plane.x*23.),2.);
  vec3 room=vColor.rgb*mix(.33,sheer,smoothstep(.64,.66,curtains));
  diffuseColor.rgb=mix(room,reflected,.35+.54*fres);
 }
 `
}
export function surfaceMaterial(key,ambientMap,frost){
 const m=new T.MeshLambertMaterial({vertexColors:true})
 m.name=key
 if(key==='hallLight'||key==='classLight')m.emissive.setHex(0xffedc9)
 if(key==='insidePane'){m.side=T.DoubleSide;m.emissive.setHex(0x8196a4)}
 if(key==='hallScreen')m.emissive.setHex(0x757069)
 const kind=key==='window'||key==='terrazzo'?'solid':key.startsWith('forest')?'forest':key.startsWith('hedge')?'hedge':key==='context'?'solid':key
 if(!(kind in surface))return m
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 wp,localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localPoint=position;
   vec4 point=vec4(position,1.);
   #ifdef USE_INSTANCING
    point=instanceMatrix*point;
   #endif
   wp=(modelMatrix*point).xyz;`)
  s.uniforms.aoMap={value:ambientMap};s.uniforms.frost=frost;s.uniforms.skyTex={value:panorama};s.uniforms.daylight=sunDirection
  for(let [k,v] of Object.entries(tex))s.uniforms[k]={value:v}
  s.fragmentShader='varying vec3 wp,localPoint;uniform sampler2D aoMap,lawn,wall,bark,pavement,aerial,skyTex;uniform float frost;\n'+skyLookup+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   const bool isGlass=${key==='window'?'true':'false'},isTerrazzo=${key==='terrazzo'?'true':'false'};
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   diffuseColor.rgb*=.962+grain*.076;
   `+surface[kind]+(['solid','paving','grass'].includes(kind)?`
   vec2 uvAO=vec2(.5)+vec2(wp.x,-wp.z)/640.;
   vec3 ground=texture2D(aoMap,uvAO).rgb;
   ${kind==='grass'?`
   float farCover=smoothstep(32.,76.,distance(cameraPosition,wp))*(1.-frost);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.61,.43),ground.g*farCover);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.67,.22),ground.b*farCover*.48);
   `:''}
   diffuseColor.rgb*=mix(1.,ground.r,smoothstep(0.,1.,1.-abs(wp.y)*.17)*.91);`:''))
  if(kind==='paving')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   // Limit glints to directly sunlit pieces of the paver. The darker soaked
   // grain and broad reflection of the sky remain visible in partial shade.
   float direct=clamp(reflectedLight.directDiffuse.r/max(.02,diffuseColor.r),0.,1.);
   float spec=pow(max(0.,dot(rayPav,daylight)),126.);
   vec3 wash=sampleSky(rayPav)*(.026+.16*grazing)*(.39+direct);
   outgoingLight+=damp*(wash+spec*direct*vec3(.72,.52,.29));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>key
 return m
}
