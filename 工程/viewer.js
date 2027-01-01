import {stairLevel,world as P,local,threshold} from './stairPlan.js'
import {southLevel} from './gatePlan.js'
import {wetSurface} from './rain.js'
import {daylight} from './light.js'
import {surfaceMaterial,panorama,panoramaLookup,texturesReady,sunDirection} from './surface.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {canopy,shadeMap,grove,fallingFans} from './foliage.js'
import {ground,plazaStair,outdoorPassable} from './height.js'
import {piers,desks} from './galleryPlan.js'
import buildings from '../考据/cad/buildings.json'
// 三栋教学楼西南角首层阶梯教室（与 classrooms.js lecture() 一致）：可经西墙门洞入内。
const rooms=buildings.filter(b=>['A','B','C'].includes(b.id)).map(o=>{
 const [,b,c,d,e,f]=o.pts.slice({C:0,B:1,A:2}[o.id])
 const junction=f[1]+(b[0]-f[0])*(e[1]-d[1])/(e[0]-d[0])
 const xW=Math.max(c[0],d[0])+.5,xE=Math.min(e[0],f[0])-.54
 const yS=Math.min(d[1],e[1])+.3,yN=Math.max(f[1],junction)-.3,yE=c[1]-.55
 const xF=b[0]+.5,pitch=(xE+.24-xF)/10,mid=(yS+yN)/2
 return {xF,pitch,jY:junction,
  contains:(x,y)=>x>xW&&x<xE&&y>yS+.2&&(y<yN-.21||(x<b[0]-.51&&y<yE)),
  inDoor:(x,y)=>x>c[0]-.71&&x<xW+.23&&y>c[1]-2.22&&y<c[1]-1.13,
  aisle:(x,y)=>x>=xF?Math.abs(y-mid)<.399:Math.abs(x-xW-1.62)>.56||Math.abs(y-mid)>.84}
})
// 崇文馆报告厅（与 library.js hall() 一致）：舞台在后场外端，座席向崇文馆方向升高，可经西南折角处次入口进出。
const hall=(()=>{
 const {pts}=buildings.find(b=>b.id==='hall'),cx=-75.6,cy=-3.25
 const tab=[[.44,93.45],[.478,93.42],[.516,93.38],[.554,93.33],[.592,93.28],[.63,93.21],[.668,93.14],[.706,93.07],[.744,92.98],[.767,80.11],[.8,81.39],[.833,82.45],[.867,83.28],[.901,83.89],[.936,84.28],[.97,84.44],[1.005,84.38],[1.04,84.08]]
 const rt=t=>{if(t<=tab[0][0])return tab[0][1];for(let i=1;i<tab.length;i++)if(t<=tab[i][0]){const [t0,r0]=tab[i-1],[t1,r1]=tab[i];return r0+(r1-r0)*(t-t0)/(t1-t0)}return tab[tab.length-1][1]}
 const a=pts[8],b=pts[9],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),X=dx/L,Y=dy/L,doorU=6.5
 const inPoly=(x,y)=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [ax,ay]=pts[i],[bx,by]=pts[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c}return c}
 const edgeDist=(x,y)=>{let d=1e9;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],ex=q[0]-p[0],ey=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*ex+(y-p[1])*ey)/(ex*ex+ey*ey)));d=Math.min(d,Math.hypot(x-p[0]-t*ex,y-p[1]-t*ey))}return d}
 const inDoor=(x,y)=>{const u=(x-a[0])*X+(y-a[1])*Y,d=(x-a[0])*Y-(y-a[1])*X;return u>doorU-1.55&&u<doorU+1.55&&d>-2.5&&d<1.2}
 const rFront=78.9,pitch=1.42,rise=.27,rows=13
 const height=(x,y)=>{
  const r=Math.hypot(x-cx,y-cy),t=Math.atan2(-(y-cy),-(x-cx))
  if(t>.47&&t<.72){
   if(r>=80.6&&r<=91)return 1.15
   if(r>79.1&&r<80.6&&Math.abs(t-.595)<.012)return Math.max(.02,1.15-.2825*(Math.floor((80.6-r)/.36)+1))
  }
  if(r>=rFront-rows*pitch&&r<rFront)return (Math.min(rows-1,Math.floor((rFront-r)/pitch))+1)*rise
  if(r>=49.6&&r<rFront-rows*pitch)return rows*rise
  return .02
 }
 return {inDoor,height,aisle:(x,y)=>{
  const r=Math.hypot(x-cx,y-cy),t=Math.atan2(-(y-cy),-(x-cx))
  if(r>=rFront-rows*pitch&&r<rFront)return Math.min(Math.abs(t-.595)*r/1.01,Math.abs(t-.796)*r/.8)<1
  if(r>79.1&&r<80.81&&t>.47&&t<.72)return Math.abs(t-.595)*r<.78
  return true
 },contains:(x,y)=>{
  const r=Math.hypot(x-cx,y-cy),t=Math.atan2(-(y-cy),-(x-cx))
  return r>49.6&&r<rt(t)-.6&&t>.465&&t<1.0&&inPoly(x,y)&&edgeDist(x,y)>.52&&!(t>.46&&t<.73&&r>89.9)
 }}
})()
const gymPlan=buildings.find(b=>b.id==='gym').pts
function inGym(x,y){
 if(x< -94||x> -28||y<60||y>210)return false
 let within=false
 for(let i=0,j=gymPlan.length-1;i<gymPlan.length;j=i++){
  const [a,b]=gymPlan[i],[c,d]=gymPlan[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)within=!within
 }
 return within
}
function gymDoor(x,y){return x> -32.65&&x< -28.95&&Math.min(Math.abs(y-84.8),Math.abs(y-188.2))<1.06}
function gymClear(x,y){
 if(Math.abs(x+60)<1.44&&Math.min(Math.abs(y-120),Math.abs(y-152))<1.11)return false
 if(Math.abs(y-106)<.25&&[-69,-60,-51].some(c=>Math.abs(c-x)<3.38))return false
 return !([163,171].some(t=>Math.abs(y-t)<1.62)&&[-67,-61,-55,-49].some(t=>Math.abs(x-t)<1.02))
}
function roomFloor(x,y){
 if(hall.contains(x,y)||hall.inDoor(x,y))return hall.height(x,y)
 for(const R of rooms)if(R.contains(x,y)){
  if(x<R.xF)return y>R.jY?.02:.2
  return Math.min(10,Math.floor((x-R.xF)/R.pitch)+1)*.2
 }
 return 0
}
function eyeBase(x,y,previous){if(inGym(x,y)||gymDoor(x,y))return .76;return rooms.some(R=>R.contains(x,y)||R.inDoor(x,y))||hall.contains(x,y)||hall.inDoor(x,y)?0:approach(x,y,previous)}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const icons={
 play:'M6 4.5a1 1 0 0 1 1.5-.86l12 7.5a1 1 0 0 1 0 1.72l-12 7.5a1 1 0 0 1-1.5-.86z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 fly:'M3 11L21 3L14 21L11 13Z M11 13L21 3',
 walk:'M13 6a2 2 0 1 1 .01-4A2 2 0 0 1 13 6zM5 13l2-4 5-2 4 5 4 .6M12 7l-2 7 5 3 1 5M10 14l-2 5-4 2',
 pin:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3.1 3.1 0 1 1 5 2.45Q12 12.6 12 14m0 3h.01',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M19 5L5 19',home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
 spring:'M12 10C3-1 21-1 12 10M14 12C25 3 25 21 14 12M12 14C21 25 3 25 12 14M10 12C-1 21-1 3 10 12M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 summer:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2m0-15.6-2.2 2.2M6.4 17.6l-2.2 2.2',
 autumn:'M5 18C-1 5 15 7 20 2c1 8 2 21-13 17M3 22l12-12M9 16l-1-5m2 4 5 .2',
 winter:'M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1'
}

for(let el of $$('[data-icon]'))el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[el.dataset.icon]+'"/></svg>')
const canvas=$('#view')
canvas.addEventListener('webglcontextcreationerror',()=>{$('#load').textContent='请用支持 3D 加速的新版 Edge 或 Chrome 打开此文件。'})
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const draw=daylight(renderer)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.38,3600)
const controls=new OrbitControls(camera,canvas)
controls.enableDamping=true;controls.dampingFactor=.095;controls.maxPolarAngle=2.12
controls.minDistance=1.5;controls.maxDistance=910;controls.screenSpacePanning=false
controls.zoomToCursor=true;controls.zoomSpeed=1.25
const ambient=new T.HemisphereLight(0xddeaff,0xd3ccc4,1.85)
const fill=new T.PointLight(0xffebd3,0,38,1.85)
const second=new T.PointLight(0xffe9cf,0,32,1.85)
scene.add(fill,second)
const trunks=[],waterMeshes=[]
const sun=new T.DirectionalLight(0xfff2da,2.15)
sun.position.set(-245,340,226);sun.castShadow=true
const low=innerWidth<768||navigator.hardwareConcurrency<5
sun.shadow.mapSize.setScalar(low?2048:4096)
Object.assign(sun.shadow.camera,{left:-338,right:338,bottom:-340,top:340,near:8,far:960})
sun.shadow.normalBias=.145;sun.shadow.bias=-.00019;sun.shadow.camera.updateProjectionMatrix()
scene.add(sun,ambient,sun.target)
scene.fog=new T.FogExp2(0xd7e9ea,.00086)
const sky=new T.Mesh(new T.SphereGeometry(2820,48,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{skyPhoto:{value:panorama},top:{value:new T.Color()},base:{value:new T.Color()},light:sunDirection},
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray; uniform vec3 base,top,light;uniform sampler2D skyPhoto;
 ${panoramaLookup}
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*41375.5453);}
 float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 void main(){vec3 d=normalize(ray);float t=clamp(d.y,0.,1.);
 vec3 col=mix(base,top,smoothstep(0.,.72,pow(t,.67)));
 vec2 uv=d.xz/(.02+t)*2.;float f=noise(uv)*.56+noise(uv*2.36)*.26+noise(uv*5.1)*.13+noise(uv*11.)*.05;
 col=mix(col,vec3(1.,.992,.975),smoothstep(.51,.78,f)*smoothstep(.025,.22,t)*.85);
 vec2 polar=vec2(.596+(atan(d.z,d.x)-atan(light.z,light.x))*.159155,.5+asin(t)*.31831);
 vec3 photo=panoramaAt(skyPhoto,polar);
 col=mix(col,photo*1.19,smoothstep(.0,.24,t)*.76);
 float s=max(dot(d,light),0.);col+=vec3(1.,.83,.56)*(.32*pow(s,10.)+.86*pow(s,248.)+5.7*pow(s,11520.));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
let ambientMap
const frost={value:0}
const materials={},clickable=[],treeGroups=[],roseGroups=[]
const litter=[],groundTiles=[],falling=[]
// Tile Blender's plants so distant grass is culled in every reflection and shadow pass.
function groundCover(g,m,role,nodes,name){
 const cells=new Map(),matrix=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3()
 m.side=T.DoubleSide
 for(const node of nodes){
  const [x,,z]=node.translation,key=Math.floor(x/24)*100+Math.floor(z/24)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(node)
 }
 for(const list of cells.values()){
  const tile=new T.InstancedMesh(g,m,list.length)
  list.forEach((n,j)=>tile.setMatrixAt(j,matrix.compose(pos.fromArray(n.translation),rot.fromArray(n.rotation),scale.fromArray(n.scale))))
  tile.computeBoundingSphere()
  tile.receiveShadow=true;tile.castShadow=!low;tile.name=name
  groundTiles.push({tile,flower:role==='floret'})
  scene.add(tile)
 }
}
const tintPal={
 ginkgo:[0xa1bd54,0x719544,0xffa72e,0x856c47],
 camphor:[0x58854b,0x42633e,0x586d43,0x4d7265],
 green:[0x89aa4e,0x53873d,0xaba645,0x95a69a],
 gold:[0xa3c25e,0x659c42,0xd5a13b,0x96a9a1],
 bloom:[0xf7b4b6,0x5c8d41,0xc16536,0xe5e7e5],
 maple:[0xab5241,0x80413a,0xaa382b,0x9e7254],
 pine:[0x426f52,0x2f624e,0x4c7149,0x436663],
 grass:[0x96b968,0x769452,0x929857,0xe3e9e7],
 mountain:[0x6d9666,0x4d805d,0x667749,0xbccdcc],
 river:[0x4a7772,0x43716d,0x527773,0x7d9ea8],
 paving:[0xd4d0c5,0xd2cfc7,0xccc8bd,0xd9e2e2]
}
const originals={ginkgo:0x98b65a,hedge0:0x699444,hedge1:0x8a3f48,hedge2:0x98ab4c,forest0:0x46734c,forest1:0x5b8050,forest2:0x7c9950,forest3:0x567447,forest4:0x568065,camphor:0x578047,green:0x81a246,gold:0xa6bf5d,bloom:0xefafa9,maple:0xa54d3b,pine:0x3e7052}
for(let i=0;i<5;i++)tintPal['forest'+i]=[ [0x396850,0x63854f,0x79974e,0x527141,0x578460][i],i%2?0x4a7959:0x396845,[0x466548,0x627742,0x866c3d,0x6d733d,0x526c54][i],i%2===0?0xb8cbc9:0x819c98]
for(let i=0;i<3;i++)tintPal['hedge'+i]=[[0x699444,0x8a3f48,0x98ab4c][i],i===1?0x723845:0x688949,i===1?0x873630:i===0?0x728441:0x99a345,0xc1cec2]
function material(key){
 return materials[key]??=surfaceMaterial(key,ambientMap,frost)
}
// Read the embedded binary scene. The model reuses tree meshes, so repeated nodes
// are rendered as a single batch per species rather than thousands of draw calls.
function openModel(buffer){
 const view=new DataView(buffer),N=view.getUint32(12,true),start=28+N
 const gl=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,N)))
 setupFilm(gl.asset.extras.chapters)
 ambientMap=shadeMap(gl)
 const objects=gl.meshes.map(()=>[])
 for(const node of gl.nodes)if(node.mesh!==undefined)objects[node.mesh].push(node)
 const attr=i=>{
  const a=gl.accessors[i],b=gl.bufferViews[a.bufferView],s={VEC3:3,VEC4:4,SCALAR:1}[a.type],C={5120:Int8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  const offset=start+(b.byteOffset||0)+(a.byteOffset||0)
  if(b.byteStride){
   const stride=b.byteStride/C.BYTES_PER_ELEMENT
   return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new C(buffer,offset,a.count*stride),stride),s,0,!!a.normalized)
  }
  return new T.BufferAttribute(new C(buffer,offset,a.count*s),s,!!a.normalized)
 }
 gl.meshes.forEach((mesh,i)=>{
  let p=mesh.primitives[0],a=p.attributes,g=new T.BufferGeometry()
  g.setAttribute('position',attr(a.POSITION));g.setAttribute('color',attr(a.COLOR_0));g.setAttribute('normal',attr(a.NORMAL));g.setIndex(attr(p.indices))
  let role=gl.materials[p.material].name,m=material(role),o
  if(role==='verge'||role==='floret')return groundCover(g,m,role,objects[i],mesh.name)
  if(role==='rainWater'||role==='wetStone'){
   o=wetSurface(g,role==='rainWater'&&renderer.extensions.has('EXT_color_buffer_float'),low)
   waterMeshes.push(o);scene.add(o);return
  }
  if(role==='wood')for(const item of objects[i])if(item.translation)trunks.push([item.translation[0],-item.translation[2]])
  if(objects[i].length>1){
   o=new T.InstancedMesh(g,m,objects[i].length)
   let matrix=new T.Matrix4()
   objects[i].forEach((node,j)=>o.setMatrixAt(j,matrix.compose(new T.Vector3().fromArray(node.translation),new T.Quaternion().fromArray(node.rotation),new T.Vector3().fromArray(node.scale))))
   if(['ginkgo','bloom','maple','gold','green'].includes(role))treeGroups.push(o)
  }else{
   o=new T.Mesh(g,m)
   const node=objects[i][0]
   if(node.translation)o.position.fromArray(node.translation)
   if(node.rotation)o.quaternion.fromArray(node.rotation)
   if(node.scale)o.scale.fromArray(node.scale)
  }
  if(role in originals&&!role.startsWith('forest')&&!role.startsWith('hedge'))canopy(o,!low&&renderer.capabilities.maxSamples>1)
  if(role.startsWith('forest')||(low&&role.startsWith('hedge')))grove(o)
  else if(role.startsWith('hedge'))o.material.side=T.DoubleSide
  if(role==='fallen'){
   o.material.side=T.DoubleSide
   litter.push(o)
  }
  o.name=mesh.name
  if(o.name.startsWith('月季 · 花冠'))roseGroups.push(o)
  o.castShadow=['solid','bronze','granite','statue','gilding','rock','window','terrazzo','clipped','desks'].includes(role)||(role==='context'&&/住宅|教学与生活区/.test(o.name))||role==='wood'||(role in originals&&!role.startsWith('forest'))
  o.receiveShadow=role!=='mountain'&&role!=='river'&&!role.startsWith('forest')
  
  const attraction=/月季|蔷薇|宣传栏|布告栏|羽毛球场|乒乓球台|移动篮球架|室外篮球场|学生公寓 · 南阳台/.test(o.name)
  if(attraction||(!o.isInstancedMesh&&['solid','granite','bronze','statue','gilding','rock','window','terrazzo','desks','hallScreen','hardcourt','pool'].includes(role)))clickable.push(o)
  scene.add(o)
 })
 if(!low)for(const leaf of litter)falling.push(fallingFans(leaf,scene))
}

const geo=new T.BufferGeometry(),dots=new Float32Array(480*3),seeds=Float32Array.from({length:dots.length},()=>Math.random())
geo.setAttribute('position',new T.BufferAttribute(dots,3))
const dust=new T.Points(geo,new T.PointsMaterial({transparent:true,opacity:.82,size:.105,depthWrite:false}))
dust.material.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 q=gl_PointCoord-.5;
 float a=length(vec2(q.x+q.y*.4,q.y*.87));
 diffuseColor.a*=1.-smoothstep(.23,.46,a);`)
}
dust.frustumCulled=false;scene.add(dust)
let season=0,weatherClock=0
const seasonButtons=$$('footer button')
const afternoon=new Set([6,7,32,33,34,42,45,46,48])
function setSeason(i,filmSun){
 season=i;frost.value=i===3?1:0
 seasonButtons.forEach((b,k)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',k===i)})
 for(let [role,m] of Object.entries(materials)){
  const pal=tintPal[role]
  if(pal){
   let base=new T.Color(originals[role]||pal[0]),target=new T.Color(pal[i])
   m.color.setRGB(target.r/base.r,target.g/base.g,target.b/base.b)
  }
 }
 for(let o of treeGroups)o.visible=i!==3
 for(let o of roseGroups)o.visible=i!==3&&(!o.name.startsWith('月季 · 花冠 · 春')||i===0)
 for(const leaf of litter)leaf.visible=i===2
 materials.verge.color.setHex([0xeaffdf,0xc8f3cc,0xffefcf,0xc3b997][i])
 let key=sky.material.uniforms
 key.top.value.setHex([0x5cabe6,0x398ed2,0x639bca,0x8faec9][i]);key.base.value.setHex([0xe6f1f2,0xdaf0f4,0xd9e4e8,0xf0f5fa][i])
 scene.fog.color.copy(key.base.value)
 sun.color.setHex([0xfff4df,0xfffbe8,0xffe3b9,0xf6faff][i])
 sunVector.set(...[[316,335,112],[225,429,165],[354,292,73],[259,249,204]][i])
 if(i===2&&afternoon.has(selected))sunVector.set(-207,316,244)
 // The film and the sunset preset share a viewpoint but have different sunlight.
 const sunset=selected===40&&i!==3&&!filmSun
 if(sunset)sunVector.set(-177,72,-245)
 if(filmSun)sunVector.copy(V(...filmSun)).setLength(450)
 key.light.value.copy(sunVector).normalize()
 sun.position.copy(sun.target.position).add(sunVector)
 sun.intensity=[2.62,2.79,3.02,1.99][i]
 ambient.intensity=[1.42,1.47,1.46,1.79][i]
 if(filmSun&&selected===40)sun.intensity=3.8
 if(sunset){
  key.top.value.setHex(0x658eaf);key.base.value.setHex(0xffebc7)
  sun.color.setHex(0xffd5a3);sun.intensity=4.29;ambient.intensity=1.38
  scene.fog.color.setHex(0xffedcd)
 }
 dust.material.color.setHex([0xffd3da,0xffefb6,0xf4952b,0xffffff][i])
 dust.material.size=[.095,.043,.12,.078][i]
 renderer.shadowMap.needsUpdate=true;dirty=true
}
seasonButtons.forEach((b,k)=>b.onclick=()=>setSeason(k))
let extent=0
const sunVector=new T.Vector3()
function shadowFocus(){
 let h=camera.position.y
 let radius=h<10?50:h<37?112:340
 let center=radius===340?new T.Vector3():camera.getWorldDirection(new T.Vector3()).multiplyScalar(radius*.34).add(camera.position)
 center.y=0
 if(extent===radius&&center.distanceTo(sun.target.position)<radius*.37)return
 extent=radius
 sun.target.position.copy(center);sun.position.copy(center).add(sunVector)
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,bottom:-radius,top:radius})
 sun.shadow.normalBias=.00034*radius;sun.shadow.bias=-.00000058*radius
 sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true
}
const V=(x,y,h)=>new T.Vector3(x,h,-y)
import {boundary as campus} from './terrain.json'
const places=[
 ['校园全景','清水湾畔',[298,-448,332],[10,3,3],[72,-157,3],[-19,17,6]],
 ['银杏大道','集成楼',[70.68,-155.93,2.92],[49.6,-119.64,1.02],[71.90,-158.82,2],[38.48,-100.75,9.1]],
 ['教学区','笃志 · 思齐 · 致远',[-163,-202,104],[-21,-110,6],[-61,-87,2],[-49,-60,8]],
 ['崇文馆','崇化广场',[-20,-25,32],[-128,-16,6],[-76,-14,2],[-125,-15,6]],
 ['风雨馆','游泳池',[53,54,61],[-40,125,6],[-39,52,2],[-58,85,6]],
 ['田径场','足球场',[163,7,103],[64,139,2],[54,49,2],[67,144,6]],
 ['思源楼','食堂',[9,-59,43],[76,10,5],[36,-7,2],[74,11,5]],
 ['公寓区','文馨居 · 兰馨苑',[242,-224,105],[153,-66,10],[154,-107,2],[146,-23,12]],
 ['逸心阁','艺术楼',[-149,-193,50],[-94,-126,5],[-138,-121,2],[-80,-133,5]],
 ['南门','江东南路',P(-46.8,6.4,3.9),P(0,6.7,12.52),[98.8,-199.7,2],[85.5,-177.16,12.9]],
 ['沿江远眺','马金溪 · 清水湾',[-347,-383,436],[20,-33,3],[-110,-45,2],[-119,-14,6]],
 ['校园周边','邻校 · 一品梧墅',[646,-203,375],[84,-56,0],[73,-163,2],[42,-109,6]],
 ['教学楼副梯','双跑错位 · T3',P(35.68,-4.68,2.45),P(50.5,-8.24,4.64),P(39.6,-9.92,2),P(57,-9.92,6.5)],
 ['南门校名石','铜字 · 沙孟海',[95.88,-222.73,1.4],[89.36,-211.73,1.47],[95,-222,1],[89.36,-211.73,1.64]],
 ['状元亭','历史文化景墙',[78.35,-240.25,2.85],[65.56,-236.41,1.84],[72,-239,1],[65.56,-236.41,1.81]],
 ['北门','校名墙 · 文化景墙',[-16.1,260.6,3.84],[-8.3,247.16,2.7],[-13.3,257.8,1],[-7.6,247.2,2.2]],
 ['二层外廊','从平台看银杏',P(54.6,-6.5,6.52),P(96,6,6.68),P(55.83,-6.5,6.51),P(96,6,6.7)],
 ['孔子像','萬世師表',P(5.17,11.21,1.39),P(12.55,6.96,2.18),P(-4.1,6.5,1.74),P(13,7,2.45)],
 ['操场看台','风雨馆东侧',[132,134,34],[42,134,2],[68,134,2],[5,134,8]],
 ['斜顶景石','南门内侧',P(-8.35,14.3,1.73),P(-2.68,17.92,1.12),P(-5,15,1.7),P(-2.68,17.92,1.12)],
 ['一层长廊','集成楼',P(36.25,-14.42,1.68),P(70,-13.96,1.79),P(36.25,-14.42,1.68),P(70,-13.96,1.79)],
 ['图书馆门厅','崇文馆弧廊',[-89.74,1.25,2.58],[-121.75,-2.59,7.85],[-102,-5,2.1],[-121.75,-5.1,5.3]],
 ['弘毅楼入口','校训墙',[81.42,-162.89,2.12],[92.6,-157.48,4.34],[82.2,-162.49,2],[92.6,-157.48,2.91]],
 ['B 栋副梯','二层平台',P(94,-10,11),P(103.835,-4.04,6.6),P(88,-9.83,2),P(104,-9.83,6.5)],
 ['大道东侧','双臂灯 · 宣传栏',P(16.8,11.27,1.72),P(103,11.56,6.44),P(16.8,11.27,1.72),P(103,11.56,6.44)],
 ['阶梯教室','思齐楼 · 120 座',[-46.17,-113.257,3.42],[-61.35,-113.257,1.79],[-46.17,-113.257],[-61.35,-113.257,1.93]],
 ['报告厅','崇文馆 · 会议厅',[-122.8,-35.19,6.85],[-146.83,-51.46,4.0],[-122.803,-35.142],[-146.83,-51.46,2.46]],
 ['二楼走廊','集成楼 · 教室外侧',P(41,-14.1,6.42),P(70,-13.8,6.25),P(41,-14.1,6.42),P(70,-13.8,6.25)],
 ['绿茵场边','风雨馆 · 主看台',[96,179,2.87],[21,141,4.2],[96,179],[21,141,4.2]],
 ['广场南缘','崇文馆前',[-46,-33.3,1.78],[-85,-33.5,1.82],[-46,-33.3],[-61,-20,1.82]],
 ['校前广场','树池 · 状元亭',[94,-245.3,2.14],[78.04,-229.89,1.02],[91,-240],[76,-228,1.3]],
 ['C 栋北梯','笃志楼 · 崇化广场',P(177,-6,2.3),P(161,-13.1,3.16),P(170.6,-13.1,1.76),P(155,-13.1,5.8)],
 ['食堂西梯','思源楼 · 西门',[28,7,2.2],[43,19,3.28],[39.15,10.4],[39.15,23,5.25]],
 ['食堂南梯','思源楼 · 二楼入口',[44,-16,1.8],[62,-7,3],[50,-7.7],[68,-7.7,5.5]],
 ['公寓台阶','文馨居 · 中段',[49,-107,1.95],[70,-99,4],[53,-109.288],[76.2,-95.975,5.75]],
 ['大道布告栏','食堂前岔口',[7.7,-19.35,1.65],[12.15,-11.2,1.62],[7.7,-19.35],[12.15,-11.2,1.62]],
 ['游泳池','泳道 · 遮阳棚',[-12.4,102,4.38],[-6.5,133,3.4],[-22,104],[-22,136,2.5]],
 ['馆内篮球场','风雨馆 · 布局推定',[-69.7,118.5,4.5],[-59,141,3.55],[-69.7,118.5],[-59,141,3.55]],
 ['羽毛球场','风雨馆 · 布局推定',[-70,96,3.4],[-56.5,108,2.5],[-70,96],[-56.5,108,2.5]],
 ['乒乓球区','风雨馆 · 布局推定',[-63,158,2.57],[-55,166,1.75],[-63,158],[-55,166,1.75]],
 ['雨后大道','路面倒影',P(22.4,1.31,1.04),P(38.4,2.1,1.35),P(22,1.42,1.76),P(38.4,2.72,.68)],
 ['室外篮球场','马金溪畔',[-149,62.83,2.43],[-151.85,44.2,3.18],[-149,62.83],[-151.85,44.2,3.18]],
 ['公寓阳台','文馨居 · 南面',[81.5,-93.8,13],[92,-78.4,13.4],[72,-95.5],[93,-77.6,15]],
 ['场边树影','崇文馆北翼',[-124.42,40.57,2.51],[-144.5,31.5,3.04],[-124.42,40.57],[-144.5,31.5,3.04]],
 ['南门环岛','江东南路',[143,-288,51],[105,-207,5],[91,-240],[114,-229,1.6]],
 ['公寓门廊','文馨居 · 入口',[33,-79,1.96],[51,-69,4.8],[33,-79],[51,-69,4.8]],
 ['蔷薇花墙','江东南路',[-38.58,-203.70,1.74],[-34.88,-202.81,1.45],[-35.22,-200.22],[-30,-204.8,1.6]],
 ['南门门卫','江东南路 · 伸缩门',[109,-216,2.1],[119.5,-201,2.3],[109,-216],[119.5,-201,2.3]],
 ['寝室南侧石阶','银杏大道 · 文馨居',[62.4,-127.47,1.67],[74.7,-126.73,2.73],[66.1,-127.25],[78.5,-126.5,4.1]]
]
const tags=[
 ['斜顶景石',19,...P(-.92,17.79,2.2)],['孔子像',17,...P(12,7,4.3)],['南门校名墙',13,89.36,-211.73,2.4],['状元亭',14,65.56,-236.41,4.2],['北门校名墙',15,-7.65,247.21,3.4],['A 栋副梯',12,...P(55.82,-6,6.36)],['B 栋副梯',23,...P(103.83,-6,6.36)],['银杏大道',1,59,-128,11],['集成楼',1,30,-107,26],['笃志楼',2,-59,-58,25],['思齐楼',2,-30,-102,24],['致远楼',2,-5,-143,24],['知行楼',2,25,-190,24],['弘毅楼',22,112,-148,25],
 ['崇文馆',3,-139,-8,25],['崇化广场',3,-62,-12,3],['图书馆',21,-121,-5,6],['风雨馆',4,-60,143,25],['游泳池',36,-5,121,4],['田径场',5,67,140,4],['思源楼',6,78,16,18],['兰馨苑',7,199,-55,27],['文馨居',7,101,-65,26],['德馨楼',7,193,-128,25],['逸心阁',8,-98,-127,14],['南门',9,100,-207,7],['篮球场',41,-151,84,6],['一品梧墅',11,246,-286,18],['崇化高级中学',11,246,159,27],['马金溪',10,-290,-48,0],['阶梯教室',25,-53.3,-111.3,6.0],['报告厅',26,-129.7,-50.7,19]
]
let walkLift=0,selected=0,tween=null,walking=false,flying=false,dirty=true,labels=false,ready=false
let yaw=0,pitch=0,down=null,activeKeys=new Set(),prevTime=performance.now()
const placesUI=$('#places')
for(let [i,[name,sub]] of places.entries()){
 let el=document.createElement('button')
 el.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name+'<span>'+sub+'</span>'
 el.onclick=()=>go(i);placesUI.append(el)
}
for(let t of tags){
 let el=document.createElement('button');el.className='tag';el.innerText=t[0];el.onclick=()=>go(t[1]);$('#tags').append(el);t.push(el)
}
function updateOverlay(){
 $('#tags').hidden=!labels||walking
 if(!labels||walking)return
 let taken=[]
 for(let [name,id,x,y,z,el] of tags){
  let v=V(x,y,z).project(camera),a=(v.x+1)*innerWidth/2,b=(1-v.y)*innerHeight/2
  let skip=v.z>1||v.z<0||a<50||a>innerWidth-50||b<100||b>innerHeight-90||taken.some(p=>Math.abs(p[0]-a)<85&&Math.abs(p[1]-b)<38)
  el.hidden=skip
  if(!skip){taken.push([a,b]);el.style.left=a+'px';el.style.top=b+'px'}
 }
}
let immersive=false
function setImmersive(next){
 if(immersive===next)return
 immersive=next
 document.body.classList.toggle('immersive',next)
 if(next){
  placesUI.hidden=true;$('#menu').classList.remove('on')
  document.activeElement?.blur()
 }else{
  activeKeys.clear()
  flightVelocity.set(0,0,0)
 }
 for(const el of document.querySelectorAll('nav,footer,.tools,#places,#tags,#credit'))el.inert=next
}
function viewText(){
 $('#spot strong').textContent=flying?'自由飞行':places[selected][0]+(walking?' · 漫游':'')
 $('#spot div').textContent=walking?(matchMedia('(pointer:coarse)').matches?'拖动环顾 · 轻点唤回控件':flying?'WASD 移动 · E 升 Q 降 · Esc 唤回':'方向键移动 · Esc 唤回控件'):matchMedia('(pointer:coarse)').matches?'单指旋转 · 双指缩放或平移':'拖动旋转 · 滚轮缩放 · 右键平移'
 $$('#places button').forEach((el,i)=>el.classList.toggle('on',i===selected))
 $('#walk').classList.toggle('on',walking&&!flying);$('#fly').classList.toggle('on',flying);$('#alt').hidden=!flying;$('#pad').hidden=!walking
 $('#plus').hidden=$('#minus').hidden=walking
}
window.__go=(x,y,z,tx,ty,tz)=>{tween=null;walking=false;camera.position.copy(V(x,y,z));controls.target.copy(V(tx,ty,tz));controls.update();dirty=true}
window.__walkAt=(x,y,a)=>{tween=null;walking=true;controls.enabled=false;camera.fov=57;camera.updateProjectionMatrix();camera.position.copy(V(x,y,eyeBase(x,y)+1.76+walkLift+roomFloor(x,y)));yaw=a;pitch=0;viewText();dirty=true}
window.__pos=()=>{const p=camera.position;return [+p.x.toFixed(2),+p.y.toFixed(2),+(-p.z).toFixed(2)]}
function go(i,immediate=false){
 setImmersive(false)
 const relight=selected===40||i===40||filmLight||afternoon.has(selected)!==afternoon.has(i)
 filmLight=false
 selected=i
 if(relight)setSeason(season)
 placesUI.hidden=true;$('#menu').classList.remove('on')
 flying=false;walking=false;activeKeys.clear();down=null;controls.enabled=true
 controls.enableDamping=false;controls.update();controls.enableDamping=true
 let pos=V(...places[i][2]),target=V(...places[i][3])
 let ratio=innerWidth/innerHeight
 if(ratio<.88&&i===0)pos.set(192,515,306)
 if(ratio<.88&&i===1)pos.set(71.83,2.42,158.52)
 const closeUp=i>=31||[1,9,12,13,14,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30].includes(i)
 if(ratio<.88&&i===9){pos.copy(V(...P(-48,3.95,3.8)));target.copy(V(...P(0,3.8,10.48)))}
 const interior=i===25||i===26||i>=37&&i<=39
 if(interior){
  // Spin near the observer rather than swinging through the roof or rear wall.
  target.sub(pos).setLength(1.62).add(pos)
  immediate=true
 }
 controls.minDistance=interior?.45:1.5
 camera.fov=closeUp?Math.min(80,(interior?54:42)*Math.max(1,.88/ratio)):42
 camera.updateProjectionMatrix()
 pos.sub(target).multiplyScalar(closeUp?1:Math.max(1,(i===0?(ratio<.88?1.02:1.18):.93)/ratio)).add(target)
 controls.maxDistance=interior?2.1:Math.max(910,pos.distanceTo(target)*1.14)
 if(immediate){
  camera.position.copy(pos);controls.target.copy(target);controls.update();tween=null
 }else tween={from:camera.position.clone(),start:controls.target.clone(),pos,target,t:performance.now(),lift:Math.min(90,camera.position.distanceTo(pos)*.26)}
 viewText();dirty=true
}
import {onCourt,courtLevel} from './courtPlan.js'
function approach(x,y,previous){
 if(onCourt(x,y))return courtLevel
 if(x> -38&&x<21&&y>.391*x+250.44)return threshold(x,y)
 if(x>52&&x<72&&y> -241.6&&y< -231.5)return .065
 const entrance=southLevel(x,y)
 if(entrance!=null)return entrance
 return plazaStair(x,y,previous)??ground(x,y)
}
const flightVelocity=new T.Vector3()
function toggleFlight(){
 if(flying)return go(selected,true)
 const forward=camera.getWorldDirection(new T.Vector3())
 yaw=Math.atan2(-forward.x,-forward.z);pitch=Math.asin(T.MathUtils.clamp(forward.y,-1,1))
 tween=null;walking=flying=true;controls.enabled=false;activeKeys.clear();flightVelocity.set(0,0,0)
 camera.fov=innerWidth<innerHeight?67:52;camera.updateProjectionMatrix()
 placesUI.hidden=true;$('#menu').classList.remove('on')
 viewText();dirty=true
}
function toggleWalk(){
 if(walking&&!flying)return go(selected)
 flying=false;activeKeys.clear()
 tween=null;controls.enabled=false;camera.fov=innerWidth<innerHeight?68:57;camera.updateProjectionMatrix()
 const [x,y]=places[selected][4],target=V(...places[selected][5])
 walkLift=[16,27].includes(selected)?4.75:0
 camera.position.copy(V(x,y,eyeBase(x,y)+1.76+walkLift+roomFloor(x,y)))
 let v=target.sub(camera.position).normalize()
 yaw=Math.atan2(-v.x,-v.z);pitch=Math.asin(v.y)
 walking=true;viewText();dirty=true
}
function step(dt){
 let A=activeKeys,fb=Number(A.has('KeyW')||A.has('ArrowUp'))-Number(A.has('KeyS')||A.has('ArrowDown')),side=Number(A.has('KeyD')||A.has('ArrowRight'))-Number(A.has('KeyA')||A.has('ArrowLeft'))
 camera.rotation.set(pitch,yaw,0,'YXZ')
 if(flying){
  const p=camera.position
  const speed=(A.has('ShiftLeft')||A.has('ShiftRight')?3.2:1)*T.MathUtils.clamp(6+p.y*.25,6,45)
  const target=new T.Vector3(side,0,-fb).applyQuaternion(camera.quaternion)
  target.y+=Number(A.has('KeyE'))-Number(A.has('KeyQ'))
  flightVelocity.lerp(target.normalize().multiplyScalar(speed),1-Math.exp(-dt*9))
  if(flightVelocity.lengthSq()>.0001){
   setImmersive(true)
   p.addScaledVector(flightVelocity,dt)
   p.x=T.MathUtils.clamp(p.x,-810,810);p.z=T.MathUtils.clamp(p.z,-810,810)
   p.y=T.MathUtils.clamp(p.y,ground(p.x,-p.z)+.5,720)
   dirty=true
  }
  return
 }
 const d=dt*(A.has('ShiftLeft')||A.has('ShiftRight')?10:4.7)/Math.max(1,Math.hypot(fb,side))
 const p=camera.position
 function open(x,y){
  if(gymDoor(x,y))return true
  if(x< -107&&x> -197&&y>40&&y<134)for(let r=0;r<3;r++){
   const c=Math.round((x+185.71)/17)
   if(c>=[0,1,3][r]&&c<5&&Math.abs(x+185.71-17*c)<.66&&Math.abs(Math.abs(y-56.653-30.5*r)-14.634)<.69)return false
  }
  if(inGym(x,y))return (inGym(p.x,-p.z)||gymDoor(p.x,-p.z))&&gymClear(x,y)
  if(inGym(p.x,-p.z)&&!gymDoor(p.x,-p.z))return false
  for(const R of rooms){
   if(R.inDoor(x,y))return true
   if(R.contains(x,y))return R.aisle(x,y)
  }
  if(hall.inDoor(x,y))return true
  if(hall.contains(x,y))return hall.aisle(x,y)
  if(x>-20&&x<10&&y>105&&y<164)return false
  let within=false
  for(let j=campus.length-1,i=0;i<campus.length;j=i++){
    let [a,b]=campus[i],[c,d]=campus[j]
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)within=!within
  }
  if(!within&&!(x>55&&x<117&&y> -248&&y< -194)&&!(y>238&&y<267&&x> -30&&x<13))return false
  let [s,r]=local(x,y)
  if(!outdoorPassable(x,y,p.y-1.76-walkLift))return false
  if(s>154&&s<165&&r>14.35&&r<15.52)return false
  if(stairLevel(x,y,walkLift)===null)return false
  if(r> -12.05&&r< -10.99&&piers.some(u=>Math.abs(s-u)<.421))return false
  if(walkLift<.2){
   if(r> -13.51&&r< -11.95&&desks.some(u=>Math.abs(s-u)<.846))return false
   if(trunks.some(([u,v])=>Math.abs(x-u)<.39&&(x-u)**2+(y-v)**2<.14))return false
   if((x-81.15)**2+(y+228.023)**2<6.4)return false
   // Keep the visitor outside the plinth, entrance monument and school name walls.
   if(Math.abs(s-12.55)<1.22&&Math.abs(r-6.96)<1.66)return false
   if(Math.abs(s+2.7)<.61&&Math.abs(r-17.79)<1.39)return false
   if(Math.abs(x-77.17)<3&&Math.abs(y+181.26)<3){
    const [ds,dr]=local(77.17,-181.26)
    if(Math.abs(s-ds)<1.77&&Math.abs(r-dr)<1.94)return false
   }
   for(const [cx,cy,c,d,w] of [[89.36,-211.73,.868,.496,5.21],[-7.65,247.21,.926,.377,3.61]]){
    let a=x-cx,b=y-cy
    if(Math.abs(a*c+b*d)<w&&Math.abs(b*c-a*d)<.82)return false
   }
  }
  for(let {id,cat,pts} of buildings){
   if(id==='food3'&&x<68.45&&y< -3.5)continue
   if(cat==='bridge'||(id==='spine'&&(r> -15.66||Math.abs(s-83.93)<3.05||s<17.96)))continue
   if((id==='B'&&x> -44.25&&x< -5.05)||(id==='C'&&x> -68.18&&x< -28.85))continue
   let inPoly=false
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    let [a,b]=pts[i],[c,e]=pts[j]
    if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)inPoly=!inPoly
   }
   if(inPoly)return false
  }
  return true
 }
 if(fb||side){
  setImmersive(true)
  const steps=Math.ceil(d/.32)||1
  for(let k=0;k<steps;k++){
  let x=p.x+d/steps*(side*Math.cos(yaw)-fb*Math.sin(yaw)),y=-p.z+d/steps*(fb*Math.cos(yaw)+side*Math.sin(yaw))
  if(open(x,y)){p.x=x;p.z=-y}
  else if(open(x,-p.z))p.x=x
  else if(open(p.x,y))p.z=-y
  walkLift=stairLevel(p.x,-p.z,walkLift)??walkLift
  }
  p.y=eyeBase(p.x,-p.z,p.y-1.76-walkLift)+1.76+walkLift+roomFloor(p.x,-p.z);dirty=true
 }
}
controls.addEventListener('start',()=>{tween=null})
controls.addEventListener('change',()=>{dirty=true})
canvas.addEventListener('pointerdown',e=>{
 placesUI.hidden=true;$('#menu').classList.remove('on')
 down={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,drag:false}
 if(walking)canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove',e=>{
 if(!down||!walking||down.id!==e.pointerId)return
 if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){down.drag=true;setImmersive(true)}
 yaw=down.yaw-(e.clientX-down.x)*.0045;pitch=T.MathUtils.clamp(down.pitch-(e.clientY-down.y)*.004,-1.32,1.42);dirty=true
})
canvas.addEventListener('pointerup',e=>{
 const old=down;down=null
 if(old&&walking&&immersive&&!old.drag&&old.id===e.pointerId&&Math.hypot(old.x-e.clientX,old.y-e.clientY)<7)setImmersive(false)
 if(!old||walking||e.button!==0||Math.hypot(old.x-e.clientX,old.y-e.clientY)>5)return
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObjects(clickable,false).find(h=>h.object.visible)
 if(hit){
 let s=hit.object.name
 const t=tags.find(t=>s.includes(t[0]))
 if(/月季|蔷薇/.test(s))go(46)
 else if(/南门.*(门卫|伸缩门)/.test(s))go(47)
 else if(/环岛|疏导/.test(s))go(44)
 else if(/文馨居.*步道门廊/.test(s))go(45)
 else if(/文馨居|兰馨苑|学生公寓/.test(s)&&/阳台|机位/.test(s))go(42)
 else if(/室外篮球场|场边休息凳|篮球场 · 硅胶/.test(s))go(41)
 else if(s.includes('报告厅'))go(26)
 else if(s.includes('阶梯教室'))go(25)
 else if(s.includes('二层外廊水磨石'))go(27)
 else if(/北端外梯 T4|北侧次入口/.test(s))go(31)
 else if(/思源楼.*南侧(双列外梯|门阶)/.test(s))go(33)
 else if(/思源楼.*西门外梯/.test(s))go(32)
 else if(/文馨居.*南侧支路/.test(s))go(48)
 else if(/文馨居.*(公寓通道|公寓间步道)/.test(s))go(34)
 else if(/游泳池|泳道/.test(s))go(36)
 else if(/乒乓/.test(s))go(39)
 else if(/羽毛/.test(s))go(38)
 else if(/风雨馆.*篮球/.test(s))go(37)
 else if(/布告栏|宣传栏/.test(s)&&hit.point.z<40)go(35)
 else if(s.includes('东南铺装带'))go(29)
 else if(s.includes('树池坐凳'))go(30)
 else if(s.includes('崇文馆')&&s.includes('副梯'))go(21)
 else if(/玻璃门厅|图书馆/.test(s))go(21)
 else if(/双臂路灯|宣传栏/.test(s))go(24)
 else if(s.includes('孔子像'))go(17)
 else if(s.includes('斜顶景石'))go(19)
 else if(s.includes('副梯'))go(local(hit.point.x,-hit.point.z)[0]>80?23:12)
 else if(s.includes('一层长廊'))go(20)
 else if(t)go(t[1])
 else if(/篮球场/.test(s))go(41)
 else if(/足球|看台|跑道/.test(s))go(5)
 else if(/门卫|校名/.test(s))go(9)
 }
})
for(let b of $$('#pad button,#alt button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);activeKeys.add(b.dataset.key)}
 b.onpointerup=b.onlostpointercapture=()=>activeKeys.delete(b.dataset.key)
}
window.addEventListener('keydown',e=>{
 if(cinema.open)return
 if(e.code==='Escape'){
  if(e.repeat)return
  if(immersive){setImmersive(false);return}
  if(!$('#help').hidden)$('#help').hidden=true
  else if(!placesUI.hidden){placesUI.hidden=true;$('#menu').classList.remove('on')}
  else if(walking)go(selected,flying)
 }else if(walking&&$('#help').hidden&&placesUI.hidden&&!e.repeat){
  if(e.code.startsWith('Arrow'))e.preventDefault()
  activeKeys.add(e.code)
 }
})
window.addEventListener('keyup',e=>activeKeys.delete(e.code))
window.addEventListener('blur',()=>activeKeys.clear())
$('#menu').onclick=()=>{$('#menu').classList.toggle('on',placesUI.hidden);placesUI.hidden=!placesUI.hidden}
$('#home').onclick=()=>go(0)
const cinema=$('#cinema'),movie=$('#movie'),chapter=$('#chapter')
let filmLight=false
function setupFilm(chapters){
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 chapters.forEach(({name,start},i)=>chapter.add(new Option(stamp(start)+'　'+name,i)))
 const current=()=>chapters.findLastIndex(c=>c.start<=movie.currentTime)
 const versions=$$('#versions button'),missing=$('#missing')
 const folder=decodeURIComponent(location.pathname).endsWith('/开化中学.html')?'开化中学重建/':''
 const files=['开化中学·清水湾的风.mp4','开化中学·清水湾的风·UE5.mp4']
 const sources=files.map(name=>folder+name)
 let version=0,resumeAt=0,playing=true
 chapter.disabled=$('#here').disabled=true
 function loadVersion(i){
  // Keep the last good position even when a local file is missing or still loading.
  if(!chapter.disabled){
   resumeAt=movie.currentTime
   playing=!movie.paused
  }
  version=i
  versions.forEach((button,k)=>button.setAttribute('aria-pressed',k===i))
  chapter.disabled=$('#here').disabled=true
  movie.pause()
  movie.hidden=false;missing.hidden=true
  movie.preload='auto';movie.src=sources[i]
  if(playing)movie.play().catch(()=>{})
 }
 versions.forEach((button,i)=>button.onclick=()=>{
  if(version!==i||movie.error)loadVersion(i)
 })
 $('#film').onclick=()=>{
  activeKeys.clear();placesUI.hidden=true;$('#menu').classList.remove('on')
  cinema.showModal()
  if(!movie.src||movie.error)loadVersion(0)
  else movie.play().catch(()=>{})
 }
 movie.onerror=()=>{
  movie.hidden=true;missing.hidden=false
  $('#missing span').textContent='无法打开「'+files[version]+'」。可切换版本，或选择本地影片。'
  chapter.disabled=$('#here').disabled=true
 }
 movie.onloadedmetadata=()=>{
  if(resumeAt)movie.currentTime=Math.min(resumeAt,movie.duration)
  chapter.disabled=$('#here').disabled=false
  chapter.selectedIndex=current()
 }
 $('#localFilm').onchange=e=>{
  const file=e.target.files[0]
  if(!file)return
  if(sources[version].startsWith('blob:'))URL.revokeObjectURL(sources[version])
  sources[version]=URL.createObjectURL(file)
  e.target.value=''
  loadVersion(version)
 }
 movie.ontimeupdate=()=>{if(!chapter.disabled&&document.activeElement!==chapter)chapter.selectedIndex=current()}
 chapter.onblur=()=>{chapter.selectedIndex=current()}
 chapter.onchange=()=>{
  const i=chapter.selectedIndex
  movie.currentTime=chapters[i].start+(i ? .42 : 0)
  movie.focus()
 }
 $('#here').onclick=()=>{
  movie.pause()
  const {place,track,lens,first,fps,sun:light}=chapters[current()]
  const frame=T.MathUtils.clamp(Math.floor(movie.currentTime*fps)-first,0,track.length-1)
  const [eye,aim]=track[frame]
  cinema.close();go(place,true);setSeason(2,light)
  camera.position.copy(V(...eye));controls.target.copy(V(...aim))
  // Blender uses a 36 mm gate. Retain the vertical field in wider windows.
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(18/(lens*T.MathUtils.clamp(camera.aspect,1,16/9))))
  camera.updateProjectionMatrix();controls.update()
  filmLight=true
 }
 $('#return').onclick=()=>cinema.close()
 cinema.onclose=()=>{movie.pause();dirty=true}
}
$('#walk').onclick=toggleWalk
$('#fly').onclick=toggleFlight
$('#lab').onclick=()=>{labels=!labels;$('#lab').classList.toggle('on',labels);dirty=true}
$('#info').onclick=()=>{$('#help').hidden=false;activeKeys.clear()}
$('#close').onclick=()=>$('#help').hidden=true
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}}
if(!document.fullscreenEnabled)$('#full').hidden=true
function zoom(k){tween=null;camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);controls.update();dirty=true}
$('#plus').onclick=()=>zoom(.73);$('#minus').onclick=()=>zoom(1.37)

function resize(){
 renderer.setPixelRatio(Math.min(low?1.35:1.75,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true
}
window.addEventListener('resize',()=>{
 const portrait=camera.aspect<.88
 resize()
 if(ready&&!walking&&portrait!==(camera.aspect<.88))go(selected,true)
})
function animate(now){
 requestAnimationFrame(animate)
 if(cinema.open){prevTime=now;return}
 let dt=Math.min(.12,(now-prevTime)/1000)
 prevTime=now
 if(walking)step(dt)
 else{
 if(tween){
  const {from,pos,start,target,t,lift}=tween
  let q=T.MathUtils.clamp((now-t)/1250,0,1),r=q*q*(3-2*q)
  camera.position.lerpVectors(from,pos,r);camera.position.y+=lift*Math.sin(r*Math.PI)
  controls.target.lerpVectors(start,target,r)
  if(q===1)tween=null
  dirty=true
 }
 controls.target.x=T.MathUtils.clamp(controls.target.x,-222,268)
 controls.target.z=T.MathUtils.clamp(controls.target.z,-275,245)
 controls.target.y=ground(controls.target.x,-controls.target.z)+Math.min(23,Math.max(.2,controls.target.y-ground(controls.target.x,-controls.target.z)))
 camera.position.y=Math.max(approach(camera.position.x,-camera.position.z)+(selected===40?.96:1.42),camera.position.y)
 controls.update()
 }
 const close=(walking&&!flying)||camera.position.y<50
 const p0=camera.position,x=p0.x,y=-p0.z
 const inHall=p0.y<12.47&&(hall.contains(x,y)||hall.inDoor(x,y))
 const room=p0.y<4.15&&rooms.find(r=>r.contains(x,y)||r.inDoor(x,y))
 const sportsInside=p0.y<13.2&&inGym(x,y)
 if(sportsInside){
  fill.position.set(-60,9,-y+7);fill.intensity=99
  second.position.set(-57,9,-y-12);second.intensity=123
 }else if(inHall){
  fill.position.set(-144.3,9.4,49.7);fill.intensity=123
  second.position.set(-130.6,10.8,44.28);second.intensity=99
 }else if(room){
  fill.position.set(room.xF+1.2,3.77,-room.jY+4.18);fill.intensity=18
  second.position.set(room.xF+9.6,3.85,-room.jY+4.16);second.intensity=9
 }else fill.intensity=second.intensity=0
 const weather=close&&!sportsInside&&!inHall&&!room&&!low&&!matchMedia('(prefers-reduced-motion:reduce)').matches
 dust.visible=weather&&season!==2
 const [along,across]=local(x,y)
 const leaves=weather&&season===2&&p0.y<24&&along> -46&&along<231&&Math.abs(across-4)<68
 if(dust.visible||leaves){weatherClock+=dt;dirty=true}
 for(const update of falling)update(weatherClock,leaves)
 if(dust.visible){
  const p=camera.position
  for(let i=0;i<dots.length;i+=3){
   let s=seeds[i],a=s*12+weatherClock*(1+s)
   dots[i]=p.x+((s*68+Math.sin(a)*.55-p.x+680)%68)-34
   dots[i+2]=p.z+((seeds[i+2]*68+Math.cos(a)*.7-p.z+680)%68)-34
   dots[i+1]=p.y+((seeds[i+1]*32+3200-weatherClock*(season===1?-.08:.72+s*.69)-p.y)%32)-9
  }
  geo.attributes.position.needsUpdate=true
 }
 if(!dirty)return
 let near=walking&&(!flying||camera.position.y<18)?.12:Math.min(7,Math.max(.23,camera.position.y*.032))
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
 scene.fog.density=walking&&!flying?.00126:Math.min(.00039,.33/Math.max(1,camera.position.y))+Math.min(.00079,Math.max(0,(241-camera.position.y)*.0000042))
 sky.position.copy(camera.position)
 for(const {tile,flower} of groundTiles){
  const sphere=tile.boundingSphere
  tile.visible=!(flower&&season===3)&&sphere.center.distanceTo(p0)<sphere.radius+(low?36:68)
 }
 for(const water of waterMeshes)water.visible=season!==3&&p0.y<64&&!inHall&&!sportsInside&&!room&&!(low&&tween)
 shadowFocus();draw(scene,camera,low,sunVector)
 updateOverlay();dirty=false
 if(!ready){ready=true;document.body.classList.add('ready');$('#load').hidden=true}
}
async function boot(){
 resize()
 const elem=$('#asset'),data=atob(elem.textContent.trim());elem.remove()
 const bytes=new Uint8Array(data.length)
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
 const glb=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 await texturesReady;openModel(glb);setSeason(2);go(1,true)
 requestAnimationFrame(animate)
}
boot().catch(e=>{$('#load').textContent='打开失败，请使用新版 Edge 或 Chrome';console.error(e)})


