import parts from './markers.json'
import {box,rod,face,group,tube,pi,cos,sin,cross,sub,unit,add,tint,rand} from './mesh.js'
import {ground} from './height.js'
import {threshold,world as W} from './stairPlan.js'
// 北门甩项确认单仅保留旧门牌、伸缩门、景墙和石鼓，不放原方案的大置石。
export function landmarks(word){
 for(const [title,material,tint0,v,tris] of parts){
  const treatment=title.includes('斜顶景石')?'rock':material==='gold'?'gilding':material
  group(title+' · '+({bronze:'铜字',gilding:'萬世師表',statue:'石雕',rock:'天然石',granite:'芝麻灰'})[treatment],treatment)
  const norm=material==='statue'?v.map(()=>[0,0,0]):null
  if(norm){
   for(let tri of tris){
    let [a,b,c]=tri.map(i=>v[i]),n=cross(sub(b,a),sub(c,a))
    for(let i of tri)norm[i]=add(norm[i],n)
   }
  }
  // 南门校名墙 2022 实拍为浅色花岗岩墙面、金色铜字；斜顶景石加天然石面深浅变化。
  const col0=title.includes('南门校名墙')?(material==='bronze'?0xb5823f:tint(tint0,1.13)):tint0
  for(const [a,b,c] of tris){
   let col=col0
   if(treatment==='rock'){
    const p=[v[a],v[b],v[c]],m=unit(add(add(p[0],p[1]),p[2]))
    const k=.88+.16*sin(m[0]*11.3+m[1]*7.1+m[2]*5.7)+.1*sin(m[0]*23.1-m[2]*17.3)
    col=tint(tint0,k)
   }
   face([v[a],v[b],v[c]],col,norm?[a,b,c].map(i=>unit(norm[i])):null)
  }
 }
 court()
 group('北门 · 文化景墙')
 const a=pi+.212,X=cos(a),Y=sin(a)
 const P=(x,d,z)=>[-7.342+(x-3.4)*X+d*Y,234.102+(x-3.4)*Y-d*X,z+.97]
 const B=(x,d,z,w,t,h,c)=>box(...P(x,d,z),w,t,h,c,a)
 const paper=0xeee9df,wood=0x5a4335
 for(let [x,w,h] of [[.73,1.46,2.5],[3.15,3.38,2.0],[5.82,1.96,2.5]]){
  B(x,0,h/2,w,.28,h,paper)
  B(x,0,h-.042,w+.02,.354,.102,wood)
  B(x+w/2-.057,0,h/2,.113,.348,h,wood)
 }
 for(let z of [.46,.542,.631])B(2.41,.148,z,4.82,.027,.029,wood)
 B(.687,.155,1.47,.817,.06,.817,wood)
 for(let x of [.493,.881])for(let z of [1.276,1.664]){
  B(x,.183,z,.365,.033,.359,paper)
  for(let i=0;i<16;i++){
   const q=j=>P(x+cos(j*pi/8)*.162,.214,z+sin(j*pi/8)*.162)
   rod(q(i),q(i+1),.014,wood,5)
  }
  for(let t of [-1,1])rod(P(x-.162,.209,z+t*.162),P(x+.162,.209,z-t*.162),.013,wood,5)
 }
 for(let [x,z,w,h] of [[2.74,1.277,2.2,1],[5.82,1.01,.96,1.94]]){
  B(x,.142,z,w,.034,h,0xab9276)
  B(x,.168,z,w-.054,.023,h-.054,0xe3d7bd)
 }
 word('浙江省开化中学',...P(2.74,.189,1.28),.237,a,wood)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(4.03+.172*i,.15,1.4+j*.17,.103,.028,.103,wood)
 // Bind the upper terrace to Jiangdong South Road and follow its existing bend.
 group('北门 · 门前坡道','paving')
 for(let i=0;i<12;i++)for(let j=0;j<14;j++){
  function v(u,t){
   let x=-27+u*48-19*t,y=250.44+.391*(x+19*t)+t*25.3
   return [x,y,threshold(x,y)-.013]
  }
  let a=v(i/12,j/14),b=v((i+1)/12,j/14),c=v((i+1)/12,(j+1)/14),d=v(i/12,(j+1)/14)
  face([a,b,c],0xb6b4b0);face([a,c,d],0xb6b4b0)
 }
 group('北门 · 石鼓形挡车石','granite')
 for(let [x,y] of [[-2.104,258.423],[-1.206,257.220],[-.309,256.018],[.588,254.815],[-27.601,228.102],[-25.708,228.749],[-23.815,229.395],[-21.921,230.042],[-20.028,230.688]]){
  let z=Math.min(ground(x,y),threshold(x,y))-.06
  for(let [r,t,h] of [[.25,.25,.13],[.235,.18,.063],[.18,.242,.098],[.242,.25,.123],[.25,.20,.174],[.213,.213,.047],[.213,.192,.016]]){
   tube(x,y,z,r,t,h,0x99999a,24);z+=h
  }
 }
 group('北门 · 伸缩门')
 const steel=0x838788,slate=0x444b4b
 function at(x,z){return [-16.75+x*.931,244.06+x*.365,z+.97]}
 for(let j=0;j<11;j++){
  const x=j*.39
  for(let y of [-.15,.15])rod(add(at(x,.127),[0,y,0]),add(at(x,1.53),[0,y,0]),.03,steel,6)
  rod(add(at(x,1.53),[0,-.15,0]),add(at(x,1.53),[0,.15,0]),.034,steel)
  if(j<10)for(let z of [.24,.84]){
   rod(at(x,z),at(x+.39,z+.54),.021,slate,5)
   rod(at(x,z+.54),at(x+.39,z),.021,slate,5)
  }
  box(...at(x,.13),.116,.481,.19,slate,.386)
 }
 box(...at(4.14,.84),.434,.548,1.67,steel,.386)
 box(...at(4.14,1.15),.372,.562,.643,slate,.386)
 // 南门 · 伸缩门：海大 02 号实拍的不锈钢交叉格栅伸缩门，平时收拢停靠在东侧门柱内侧。
 group('南门 · 伸缩门')
 {
  const steel2=0xb2b8b9, dark=0x4d5456
  const A2=Math.atan2(W(0,1,0)[1]-W(0,0,0)[1],W(0,1,0)[0]-W(0,0,0)[0])
  const sLine=r=>-1.08+(r+4.12)*(1.30/19.45)+.42
  const at=(r,z)=>{const [x,y]=W(sLine(r),r,0);return [x,y,z]}
  const [gx,gy]=at(14,0),z0=ground(gx,gy)
  const put=(r,z,w,d,h,c)=>box(...at(r,z),w,d,h,c,A2)
  for(let k=0;k<7;k++){
   const r=13.30+k*.21
   for(const rr of [r,r+.21]){
    rod(at(rr,z0+.06),at(rr,z0+1.62),.031,steel2,6)
    put(rr,z0+.045,.09,.2,.09,dark)
   }
   for(const z of [.28,.74]){
    rod(at(r,z0+z),at(r+.21,z0+z+.52),.019,dark,5)
    rod(at(r,z0+z+.52),at(r+.21,z0+z),.019,dark,5)
   }
   put(r+.105,z0+.15,.2,.07,.24,dark)
   rod(at(r,z0+1.46),at(r+.21,z0+1.46),.024,steel2,5)
  }
  put(15.16,z0+.84,.62,.38,1.68,steel2)
  put(15.16,z0+1.70,.66,.42,.08,0xc9ced0)
  put(15.16,z0+.46,.54,.40,.92,dark)
  put(15.16,z0+1.80,.16,.16,.12,0xb6392e)
  for(const rr of [14.95,15.37])put(rr,z0+.09,.12,.42,.18,0x3a4042)
 }
 group('南门 · 树池坐凳')
 const cx=81.15,cy=-228.023,dir=.433
 const bench=(u,v,z,w,d,h,c)=>box(cx+cos(dir)*u-sin(dir)*v,cy+sin(dir)*u+cos(dir)*v,z,w,d,h,c,dir)
 // Stone frame, timber slats and corner returns at 1150F.
 bench(0,0,-1.16,3.93,3.93,.73,0x928e85)
 bench(0,0,-.781,3.76,3.76,.054,0x584835)
 for(const side of [-1,1]){
  bench(side*2.09,0,-.962,.51,4.69,.898,0xb9b3a6)
  bench(0,side*2.09,-.962,3.78,.51,.898,0xb9b3a6)
  bench(side*2.09,0,-.492,.545,4.72,.075,0xd5cfc5)
  bench(0,side*2.09,-.492,3.78,.545,.075,0xd5cfc5)
 }
 for(let i=-14;i<=14;i++){
  bench(i*.113,2.092,-.425,.098,.561,.072,0x906243)
  bench(2.092,i*.113,-.425,.561,.098,.072,0x906243)
 }
 group('南门 · 灯杆与石凳')
 for(let [x,y] of [[89.59,-230.81]]){
  tube(x,y,-1.34,.19,.075,9.76,0x54595a)
  tube(x,y,8.39,.63,.65,.11,0x454e4e,24)
  for(let i=0;i<6;i++){
   let u=x+.49*cos(i*pi/3),v=y+.49*sin(i*pi/3)
   box(u,v,8.1,.33,.22,.25,0x42494a,i*pi/3)
   box(u,v,7.97,.293,.182,.022,0xffedd0,i*pi/3)
  }
 }
 for(let [x,y,n] of [[78.71,-238.68,4],[71.61,-238.51,3],[87.71,-226.46,3]]){
  for(let i=0;i<n;i++){
   let t=(i-(n-1)/2)*1.23,xx=x+cos(.433)*t,yy=y+sin(.433)*t
   box(xx,yy,-1.154,1.06,.377,.39,0x87857b,.433)
   box(xx,yy,-.935,1.20,.47,.094,0xbeb7a8,.433)
  }
 }
}
function court(){
 group('大道入口 · 花木')
 function cycad(x,y,h,k){
  tube(x,y,h,.167*k,.196*k,.59*k,0x5a4c30,9)
  for(let j=0;j<24;j++){
   let a=j*2.398,L=(.74+rand()*.49)*k,up=.62+.86*(j%5)/5
   const point=(t,w=0,f=0)=>[x+L*t*cos(a)-w*sin(a),y+L*t*sin(a)+w*cos(a),h+.55*k+k*(t*up-.77*t*t)+f]
   let shade=tint(0x476138,.72+rand()*.64)
   for(let i=0;i<14;i++){
    let t=i/14
    const p=point(t),q=point(t+.039)
    if(i%5===0)rod(p,point(Math.min(1,t+5/14)),.007*k,0x4f552c,3)
    for(let side of [-1,1]){
     let w=side*(.054+.107*sin(t*pi))*k
     const r=point(t+.123,w,-.027)
     face([p,q,r],shade);face([r,q,p],shade)
    }
   }
  }
 }
 for(let [s,r,k] of [[-.47,16.28,1.02],[-1.02,19.75,1.42],[.23,18.44,.85],[-1.7,-1.49,.89],[-1.93,-6.86,.96]]){
  let [x,y]=W(s,r,0)
  tube(x,y,.016,.303,.422,.52,0x654330,18)
  tube(x,y,.519,.453,.453,.061,0x906447,18)
  cycad(x,y,.56,k)
 }
}
