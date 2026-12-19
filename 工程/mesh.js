import { ShapeUtils, Vector2 } from 'three'
import {writeFileSync} from 'node:fs'
export const {PI:pi,abs,sqrt,round,sin,cos,hypot,atan2,max,min,pow}=Math
let state=42161
export const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
export const pick=a=>a[Math.floor(rand()*a.length)]
export const tint=(c,k)=>((min(255,(c>>16)*k)|0)<<16)|((min(255,((c>>8)&255)*k)|0)<<8)|(min(255,(c&255)*k)|0)
export const sub=(a,b)=>a.map((x,i)=>x-b[i])
export const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k)
export const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
export const unit=a=>a.map(x=>x/(hypot(...a)||1))
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const ring=(x,y,r,n=36,start=0,arc=2*pi)=>Array.from({length:n},(_,i)=>[x+r*cos(start+arc*i/n),y+r*sin(start+arc*i/n)])
export const edges=p=>p.map((v,i)=>[v,p[(i+1)%p.length]])
const groups=new Map()
let g
export function group(name,role='solid'){
 if(!groups.has(name))groups.set(name,{name,role,p:[],n:[],c:[],i:[],copies:[]})
 g=groups.get(name);return g
}
export function copy(geo,x,y,z,s,angle,sy=s,sz=s){geo.copies.push({translation:[x,z,-y],rotation:[0,sin(angle/2),0,cos(angle/2)],scale:[s,sz,sy]})}
const lut=Array.from({length:256},(_,i)=>round(65535*(i<=10?i/3294.6:pow((i/255+.055)/1.055,2.4))))
function vertex([x,y,z],n,c){
 g.p.push(x,z,-y);g.n.push(n[0],n[2],-n[1])
 g.c.push(lut[c>>16&255],lut[c>>8&255],lut[c&255],65535)
}
export function face(p,c,normals=null){
 const n=normals?null:unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),k=g.p.length/3
 for(let i=0;i<p.length;i++)vertex(p[i],normals?normals[i]:n,Array.isArray(c)?c[i]:c)
 for(let j=2;j<p.length;j++)g.i.push(k,k+j-1,k+j)
}
export function slab(pts,z0,z1,c,top=c){
 let p=pts.map(([x,y])=>new Vector2(x,y))
 if(ShapeUtils.isClockWise(p))p.reverse()
 let tris=ShapeUtils.triangulateShape(p,[]), a=p.map(({x,y})=>[x,y,z0]),b=p.map(({x,y})=>[x,y,z1])
 for(let [i,j,k] of tris){face([b[i],b[j],b[k]],top);if(z1>z0)face([a[k],a[j],a[i]],c)}
 if(z1>z0)for(let i=0;i<p.length;i++){let j=(i+1)%p.length;face([a[i],a[j],b[j],b[i]],c)}
}
export function box(x,y,z,w,d,h,c,angle=0){
 const u=cos(angle),v=sin(angle),a=[],b=[]
 for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
 const X=x+(w*i*u-d*j*v)/2,Y=y+(w*i*v+d*j*u)/2
 a.push([X,Y,z-h/2]);b.push([X,Y,z+h/2])}
 face(a.slice().reverse(),c);face(b,c)
 for(let i=0;i<4;i++){let j=(i+1)%4;face([a[i],a[j],b[j],b[i]],c)}
}
export function beam(a,b,z,w,h,c){box(...mix(a,b,.5).slice(0,2),z,hypot(b[0]-a[0],b[1]-a[1]),w,h,c,atan2(b[1]-a[1],b[0]-a[0]))}
export function rod(a,b,r,c,n=6,rt=r){
 const ax=unit(sub(b,a)),u=unit(cross(ax,abs(ax[2])<.95?[0,0,1]:[1,0,0])),v=cross(ax,u)
 let A=[],B=[],N=[]
 for(let i=0;i<n;i++){let q=2*pi*i/n,k=u.map((x,j)=>x*cos(q)+v[j]*sin(q));N.push(k);A.push(add(a,k,r));B.push(add(b,k,rt))}
 for(let i=0;i<n;i++){let j=(i+1)%n;face([A[i],A[j],B[j],B[i]],c,[N[i],N[j],N[j],N[i]])}
 face(A.reverse(),c);face(B,c)
}
export function tube(x,y,z,r,rt,h,c,n=12){rod([x,y,z],[x,y,z+h],r,c,n,rt)}
export function exportGLB(file){
 let buffers=[],size=0
 let gl={asset:{version:'2.0',generator:'Kaihua • 校园四季',copyright:'Map context © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright'},scene:0,scenes:[{name:'浙江省开化中学',nodes:[]}],buffers:[],bufferViews:[],accessors:[],meshes:[],nodes:[],materials:[]}
 function attr(view,componentType,type,n,flags={},stride){
 const buf=Buffer.from(view.buffer),id=gl.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.length,...(stride?{byteStride:stride}:{})})-1
 buffers.push(buf);size+=buf.length
 if(size%4){buffers.push(Buffer.alloc(4-size%4));size+=4-size%4}
 return gl.accessors.push({bufferView:id,componentType,count:n,type,...flags})-1
 }
 let faces=0
 for(let m of groups.values()){
 if(!m.i.length)continue
 const n=m.p.length/3,low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
 const P=new Float32Array(m.p)
 for(let i=0;i<P.length;i++){let a=i%3;if(!Number.isFinite(P[i]))throw Error(m.name+' NaN');low[a]=min(low[a],P[i]);high[a]=max(high[a],P[i])}
 const attributes={POSITION:attr(P,5126,'VEC3',n,{min:low,max:high}),NORMAL:attr(new Float32Array(m.n),5126,'VEC3',n),COLOR_0:attr(new Uint16Array(m.c),5123,'VEC4',n,{normalized:true})}
 const indices=attr(n<65536?new Uint16Array(m.i):new Uint32Array(m.i),n<65536?5123:5125,'SCALAR',m.i.length)
 let material=gl.materials.findIndex(o=>o.name===m.role)
 if(material<0)material=gl.materials.push({name:m.role,doubleSided:false,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:m.role==='river'?.24:.87}})-1
 let mesh=gl.meshes.push({name:m.name,primitives:[{attributes,indices,material}]})-1
 let copies=m.copies.length?m.copies:[{}];faces+=copies.length*m.i.length/3
 let ids=copies.map((o,i)=>gl.nodes.push({name:m.name+(copies.length===1?'':'_'+i),mesh,...o})-1)
 gl.scenes[0].nodes.push(ids.length===1?ids[0]:gl.nodes.push({name:m.name,children:ids})-1)
 }
 gl.buffers.push({byteLength:size})
 const json=Buffer.from(JSON.stringify(gl)),jsonSize=(json.length+3)&~3,header=Buffer.alloc(20+jsonSize+8,32)
 ;[0x46546c67,2,header.length+size,jsonSize,0x4e4f534a].forEach((x,i)=>header.writeUInt32LE(x,i*4))
 header.writeUInt32LE(size,jsonSize+20);header.writeUInt32LE(0x004e4942,jsonSize+24)
 json.copy(header,20)
 const bin=Buffer.concat([header,...buffers]);writeFileSync(file,bin)
 console.log(gl.meshes.length,'meshes',gl.nodes.length,'nodes',faces,'triangles',bin.length,'bytes')
 return bin
}
