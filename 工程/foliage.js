import avenue from '../考据/银杏/avenue.json'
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
 return new T.CanvasTexture(ctx.canvas)
}
// Leaf sprays radiate from the terminal shoots in the exported bare geometry.
function leafTexture(ginkgo=false,single=false){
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
 if(single)leaf(256,315,0,205,240)
 else {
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
export function canopy(o){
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
   const factor=(fan?1.07:1.33)+rand()*.64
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
 let mat=new T.MeshLambertMaterial({map:clusters.get(fan),vertexColors:true,alphaTest:.36,side:T.DoubleSide})
 mat.color=m.color;mat.name=m.name
 for(let j=0;j<o.count;j++){
  let hue=rand(),gain=.69+rand()*.42
  let c=fan?new T.Color().setRGB(.74+hue*.39,1.12-hue*.37,.66+rand()*.77):new T.Color().setRGB(.78+rand()*.33,.84+rand()*.26,.82+rand()*.3)
  o.setColorAt(j,c.multiplyScalar(gain))
 }
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
   float farLod=smoothstep(22.,190.,length(vViewPosition));
   if(diffuseColor.a<mix(.35,.066,farLod))discard;
   diffuseColor.rgb*=1.+farLod*.47;
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.16;\n#include <opaque_fragment>')
 }
 o.geometry.dispose();o.geometry=g;o.material=mat
}
export function autumnFloor(){
 const mat=new T.MeshLambertMaterial({map:leafTexture(true,true),alphaTest:.45,side:T.DoubleSide})
 let mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,13900)
 let tmp=new T.Object3D()
 for(let j=0;j<mesh.count;j++){
  let t=rand()*155+11,l=rand()<.5
  let u=rand()<.78?(l?.2+rand()**3*1.5:4.92-rand()**3*2.2):rand()*5
  let x=80.204-.49870129*t+.86677392*u,y=-178.267+.86677392*t+.49870129*u,s=.108+rand()*.21
  tmp.position.set(x,.011+.006*rand(),-y)
  tmp.rotation.set(-1.572+.07*rand(),.035*rand(),rand()*6.28)
  tmp.scale.set(s,s,1);tmp.updateMatrix()
  mesh.setMatrixAt(j,tmp.matrix)
  mesh.setColorAt(j,new T.Color([0xebbc42,0xffc53a,0xfec83e,0xe5a123,0xc88c21,0xd9a046,0xf7d968][j%7]))
 }
 mesh.receiveShadow=true
 return mesh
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
// Fine ground cover confined to the surveyed planting islands.
export function verges(){
 const pos=[],normal=[],color=[],idx=[]
 function blade(x,y,z,w,h,t,shade){
  const k=pos.length/3,c=Math.cos(t),s=Math.sin(t),lean=h*(.31+rand()*.52)
  pos.push(x-w*c,y,z-w*s,x+w*c,y,z+w*s,x+w*.6*c-s*lean*.34,y+h*.79,z+w*.6*s+c*lean*.34,x-w*.6*c-s*lean*.34,y+h*.79,z-w*.6*s+c*lean*.34,x-s*lean,y+h,z+c*lean)
  for(let i=0;i<5;i++){
   normal.push(-s*.52,.86,c*.52)
   color.push(...shade.clone().multiplyScalar(i<2?.31:i===4?1.12:.8).toArray())
  }
  idx.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4)
 }
 for(let bed of avenue.beds.slice(0,6)){
  let range=bed.map(([x,y])=>(x-80.204)*-.49870129+(y+178.267)*.86677392)
  let start=Math.min(...range),end=Math.max(...range)
  for(let j=0;j<(end-start)*38;j++){
   const t=start+rand()*(end-start),r=5.19+rand()*3.54,x=80.204-.49870129*t+.86677392*r,y=-178.267+.86677392*t+.49870129*r
   let inside=false
   for(let i=0,k=bed.length-1;i<bed.length;k=i++){
    let [u,v]=bed[i],[a,b]=bed[k]
    if((v>y)!=(b>y)&&x<u+(a-u)*(y-v)/(b-v))inside=!inside
   }
   if(!inside)continue
   const tuft=((r<5.69||r>8.43)&&Math.sin(t*1.17)>-.51&&rand()<.38)
   const green=new T.Color(tuft?0x6e8c39:0x9eae54).multiplyScalar(.68+.65*rand())
   for(let i=0;i<(tuft?16:5);i++)blade(x+rand()*.13,.048,-y+rand()*.13,tuft?.012:.006,tuft?.145+rand()*.135:.043+rand()*.077,rand()*6.28,green)
  }
 }
 const g=new T.BufferGeometry()
 for(let [key,array] of [['position',pos],['normal',normal],['color',color]])g.setAttribute(key,new T.Float32BufferAttribute(array,3))
 g.setIndex(idx)
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const o=new T.Mesh(g,m);o.receiveShadow=true
 return o
}
