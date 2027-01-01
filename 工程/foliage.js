import * as T from 'three'
import buildings from '../考据/cad/buildings.json'
let n=1739
const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
function canvas(size){
 const c=document.createElement('canvas');c.width=c.height=size
 return c.getContext('2d')
}
export function shadeMap(gl){
 const ctx=canvas(2048)
 ctx.fillStyle='white';ctx.fillRect(0,0,2048,2048);ctx.translate(1024,1024);ctx.scale(3.2,-3.2)
 for(let blur of [5,1.6,.6]){
  ctx.filter='blur('+blur*3.2+'px)'
  ctx.fillStyle='rgba(10,15,17,.33)'
  for(let b of buildings){
   if(b.cat==='bridge')continue
   ctx.beginPath()
   for(let p of b.pts)ctx.lineTo(...p)
   ctx.closePath();ctx.fill()
  }
 }
 ctx.filter='none'
 for(let node of gl.nodes){
  if(!node.translation)continue
  const key=gl.materials[gl.meshes[node.mesh].primitives[0].material].name
  if(key!=='wood'&&!key.startsWith('hedge'))continue
  const [x,z,y]=node.translation,r=node.scale[0]*(key==='wood'?3.2:1.4)
  let f=ctx.createRadialGradient(x,-y,0,x,-y,r)
  f.addColorStop(0,'#000a');f.addColorStop(.24,'#0005');f.addColorStop(1,'#0000')
  ctx.fillStyle=f;ctx.fillRect(x-r,-y-r,r*2,r*2)
 }
 // Keep occlusion in red. Rasterise the GLB ground cover into the two free
 // channels so that patches survive as mipmaps beyond the mesh draw distance.
 const image=ctx.getImageData(0,0,2048,2048),pixels=image.data
 for(let i=0;i<pixels.length;i+=4)pixels[i+1]=pixels[i+2]=0
 const footprints=gl.meshes.map(mesh=>{
  const p=mesh.primitives[0],key=gl.materials[p.material].name
  if(key!=='verge'&&key!=='floret')return
  const {min,max}=gl.accessors[p.attributes.POSITION]
  return {channel:key==='verge'?1:2,radius:.25*(max[0]-min[0]+max[2]-min[2])}
 })
 for(const node of gl.nodes){
  const shape=footprints[node.mesh]
  if(!shape)continue
  const u=1024+3.2*node.translation[0],v=1024+3.2*node.translation[2]
  const r=.52+1.6*shape.radius*(node.scale[0]+node.scale[2])
  for(let y=Math.max(0,Math.floor(v-r));y<Math.min(2048,v+r);y++)
   for(let x=Math.max(0,Math.floor(u-r));x<Math.min(2048,u+r);x++){
    const w=1-((x+.5-u)**2+(y+.5-v)**2)/(r*r)
    if(w>0)pixels[(y*2048+x)*4+shape.channel]+=255*w*w
   }
 }
 ctx.putImageData(image,0,0)
 return new T.CanvasTexture(ctx.canvas)
}
// Leaf sprays radiate from the terminal shoots in the exported bare geometry.
function leafTexture(ginkgo=false){
 const ctx=canvas(512)
 function leaf(x,y,a,s,b){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s*(.48+.54*rand()),s)
  ctx.strokeStyle='#887755';ctx.lineWidth=.045;ctx.beginPath();ctx.moveTo(0,.6);ctx.lineTo(0,0);ctx.stroke()
  const tone=ctx.createLinearGradient(-.53,0,.67,-.73)
  tone.addColorStop(0,'rgb('+[b*.65,b*.69,b*.62].join(',')+')')
  tone.addColorStop(.62,'rgb('+[b,b*.99,b*.92].join(',')+')')
  tone.addColorStop(1,'rgb('+[b*1.2,b*1.14,b].join(',')+')')
  ctx.beginPath();ctx.moveTo(0,0)
  if(ginkgo){
   ctx.quadraticCurveTo(-.31,-.35,-.79,-.53)
   for(let i=-8;i<=8;i++){
    let a=i*.109,r=(i===0?.69:1)*(.939+rand()*.123)
    ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
   }
   ctx.quadraticCurveTo(.29,-.35,0,0)
  }else{
   ctx.bezierCurveTo(.65,-.25,.29,-.92,0,-1.32);ctx.bezierCurveTo(-.43,-.78,-.44,-.28,0,0)
  }
  ctx.fillStyle=tone;ctx.fill()
  ctx.lineWidth=.015;ctx.strokeStyle='#fff5c14a'
  for(let t of (ginkgo?[-.71,-.54,-.39,-.2,.18,.38,.58,.71]:[0])){
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.sin(t)*.93,-Math.cos(t)*.91);ctx.stroke()
  }
  ctx.restore()
 }
 {
  for(let j=0;j<(ginkgo?15:21);j++){
   let a=j*2.399+rand()*.35,r=40+145*Math.sqrt(rand()),x=256+r*Math.sin(a),y=252+r*Math.cos(a)
   ctx.strokeStyle='#554532';ctx.beginPath();ctx.lineWidth=1.7;ctx.moveTo(256,375);ctx.quadraticCurveTo(262,282,x,y);ctx.stroke()
   for(let k=0;k<9;k++){
    let t=rand()*6.28,l=6+rand()*35
    leaf(x+l*Math.sin(t),y-l*Math.cos(t),t+rand()-.5,(ginkgo?21:30)*(rand()*.73+.66),133+rand()*136)
   }
  }
 }
 const map=new T.CanvasTexture(ctx.canvas)
 map.anisotropy=4
 return map
}
const clusters=new Map()
export function canopy(o,coverage){
 const m=o.material, fan=m.name==='ginkgo'
 if(!clusters.has(fan))clusters.set(fan,leafTexture(fan))
 const positions=[],normals=[],colors=[],uvs=[],indices=[],a=o.geometry.attributes
 const P=new T.Vector3(),N=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3(),D=new T.Vector3()
 const at=i=>new T.Vector3().fromBufferAttribute(a.position,i)
 for(let i=0;i<a.position.count;i+=6){
  const a0=at(i),a1=at(i+3)
  P.copy(a0).lerp(a1,.47)
  let axis=a1.clone().sub(a0).normalize()
  for(let j=0;j<(fan?3:2);j++){
   const radius=(fan?.571:.95)*(.76+rand()*.49),k=positions.length/3
   D.set(rand()-.5,rand()-.5,rand()-.5).normalize()
   U.crossVectors(D,axis).normalize()
   V.crossVectors(U,D).normalize()
   if(V.dot(axis)<0)V.negate()
   N.set(P.x*.6,.51+(P.y-(fan?6:4.4))*.23,P.z*.6).addScaledVector(D,.52).normalize()
   const factor=((fan?1.07:1.33)+rand()*.64)*(.79+.25*T.MathUtils.smoothstep(P.y,2,fan?10:8))
   const center=P.clone().addScaledVector(D,radius*.43)
   for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const p=center.clone().addScaledVector(U,x*radius).addScaledVector(V,y*radius)
    positions.push(...p.toArray());normals.push(...N.clone().addScaledVector(U,x*.43).addScaledVector(V,y*.42).normalize().toArray())
    colors.push(a.color.getX(i)*factor,a.color.getY(i)*factor,a.color.getZ(i)*factor)
    uvs.push(x*.5+.5,y*.5+.5)
   }
   indices.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 const g=new T.BufferGeometry()
 for(let [key,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uvs,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(indices)
 let mat=new T.MeshLambertMaterial({map:clusters.get(fan),vertexColors:true,alphaTest:.36,alphaToCoverage:coverage,side:T.DoubleSide})
 mat.color=m.color;mat.name=m.name
 for(let j=0;j<o.count;j++){
  let hue=rand(),gain=.69+rand()*.42
  let c=fan?new T.Color().setRGB(.74+hue*.39,1.12-hue*.37,.66+rand()*.77):new T.Color().setRGB(.78+rand()*.33,.84+rand()*.26,.82+rand()*.3)
  o.setColorAt(j,c.multiplyScalar(gain))
 }
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
   float farLod=smoothstep(22.,190.,length(vViewPosition));
   float cutoff=mix(.35,.066,farLod);
   #ifdef ALPHA_TO_COVERAGE
    float width=clamp(fwidth(diffuseColor.a)*.42,.002,cutoff*.85);
    diffuseColor.a=smoothstep(cutoff-width,cutoff+width,diffuseColor.a);
    if(diffuseColor.a<=.01)discard;
   #else
    if(diffuseColor.a<cutoff)discard;
   #endif
   diffuseColor.rgb*=1.+farLod*.21;
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   #if NUM_DIR_LIGHTS > 0
    vec3 lightDir=directionalLights[0].direction;
    float through=max(0.,dot(-normalize(vViewPosition),lightDir));
    float back=smoothstep(-.1,.86,-dot(normal,lightDir));
    outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(.018+.105*back*through*through);
   #endif
   #include <opaque_fragment>`)
 }
 o.geometry.dispose();o.geometry=g;o.material=mat
}
// Each falling fan comes to rest on an actual Blender leaf on the avenue.
export function fallingFans(source,scene){
 const count=24,leaf=new T.Object3D()
 const batch=new T.InstancedMesh(source.geometry,source.material,count)
 batch.receiveShadow=true;batch.frustumCulled=false
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(batch)
 const paths=Array.from({length:count},(_,i)=>{
  const matrix=new T.Matrix4()
  source.getMatrixAt(Math.floor((i+.5)*source.count/count),matrix)
  matrix.decompose(leaf.position,leaf.quaternion,leaf.scale)
  return {end:leaf.position.clone(),scale:leaf.scale.clone(),rest:leaf.quaternion.clone(),
          phase:rand(),rate:.11+rand()*.07,height:4+rand()*3}
 })
 return (time,visible)=>{
  batch.visible=visible
  if(!visible)return
  paths.forEach(({end,scale,rest,phase,rate,height},i)=>{
   const t=(time*rate+phase)%1,angle=6.283*phase+t*15
   const drift=T.MathUtils.smoothstep(1-t,0,.23)
   leaf.position.set(end.x+drift*(.64*Math.sin(angle)-1+t),
    end.y+height*(1-t)+.1*drift*Math.sin(2*angle),end.z+.51*drift*Math.cos(.74*angle))
   leaf.rotation.set(Math.sin(angle)*.94,angle*.47,Math.cos(angle*1.18)*.66,'YXZ')
   leaf.quaternion.slerp(rest,1-drift)
   leaf.scale.copy(scale).multiplyScalar(T.MathUtils.smoothstep(t,0,.085))
   leaf.updateMatrix();batch.setMatrixAt(i,leaf.matrix)
  })
  batch.instanceMatrix.needsUpdate=true
 }
}
// Compact distant foliage. Each tree contains overlapping textured boughs
// at several angles so its outline holds up both at eye level and from above.
function thicketMap(){
 const ctx=canvas(384)
 const tufts=[]
 for(let j=0;j<98;j++){
  const a=rand()*6.283,d=Math.sqrt(rand())*142
  tufts.push([192+d*Math.sin(a),192+d*Math.cos(a),rand()*26+17])
 }
 tufts.sort((a,b)=>b[1]-a[1])
 for(const [x,y,r] of tufts){
  const base=122+rand()*48+.18*(192-y)
  for(let k=0;k<100;k++){
   let t=rand()*6.283,d=Math.sqrt(rand())*r,u=d*Math.sin(t),v=d*Math.cos(t)
   let l=Math.min(252,Math.round(base+rand()*65-31-64*v/r))
   ctx.fillStyle='rgb('+[l,l,l].join(',')+')'
   ctx.beginPath();ctx.ellipse(x+u,y+v,2+rand()*6,2+rand()*4,t,0,6.284);ctx.fill()
  }
 }
 return new T.CanvasTexture(ctx.canvas)
}
export function grove(o){
 if(!clusters.has('grove'))clusters.set('grove',thicketMap())
 let pos=[],col=[],norm=[],uv=[],idx=[]
 const g=o.geometry
 g.computeBoundingBox()
 const center=g.boundingBox.getCenter(new T.Vector3()),sz=g.boundingBox.getSize(new T.Vector3())
 const avg=new T.Color(0,0,0),cs=g.attributes.color
 for(let i=0;i<cs.count;i++)avg.add(new T.Color().fromBufferAttribute(cs,i))
 avg.multiplyScalar(1.75/cs.count)
 for(let j=0;j<11;j++){
  const a=j*2.4,v=j<7?(j/7-.3):.84,h=j<7?.23:.06
  let p=new T.Vector3(Math.cos(a)*sz.x*h,v*sz.y*.46,Math.sin(a)*sz.z*h).add(center)
  let u=new T.Vector3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(sz.x*(j<7?.345:.44))
  let w=new T.Vector3(Math.cos(a)*(j<7?.20:.94),j<7?.92:.25,Math.sin(a)*(j<7?.20:.94)).multiplyScalar(sz.y*(j<7?.39:.29))
  const k=pos.length/3
  for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   let q=p.clone().addScaledVector(u,x).addScaledVector(w,y)
   pos.push(...q.toArray())
   norm.push(...q.clone().sub(center).normalize().add(new T.Vector3(0,.84,0)).normalize().toArray())
   col.push(...avg.clone().multiplyScalar(.95+.22*y+rand()*.25).toArray())
   uv.push((x+1)/2,(y+1)/2)
  }
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 let geom=new T.BufferGeometry()
 for(const [k,arr,n] of [['position',pos,3],['normal',norm,3],['color',col,3],['uv',uv,2]])geom.setAttribute(k,new T.Float32BufferAttribute(arr,n))
 geom.setIndex(idx)
 const m=new T.MeshLambertMaterial({map:clusters.get('grove'),side:T.DoubleSide,alphaTest:.33,vertexColors:true})
 m.color=o.material.color;m.name=o.material.name
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')}
 g.dispose();o.geometry=geom;o.material=m
}
