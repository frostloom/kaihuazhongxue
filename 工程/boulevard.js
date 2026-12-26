import {box,rod,tube,face,group,copy,tint,cos,sin,pi,atan2} from './mesh.js'
import {axis,right,world as W} from './stairPlan.js'
import {ground} from './height.js'

// Local x runs along a sign, the front faces -y. Repeated objects share
// geometry in the viewer and in the exported scene.
const A=atan2(axis[1],axis[0]),R=atan2(right[1],right[0])
const dark=0x31343a,steel=0x99a5a7,navy=0x243b67,white=0xeeeae0
function install(g,s,r,a,scale=1){
 const [x,y]=W(s,r,0)
 copy(g,x,y,ground(x,y),scale,a,1,1)
}
function panel(x,y,z,w,h,c){
 face([[x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y,z+h/2],[x-w/2,y,z+h/2]],c)
}
function lights(word){
 const g=group('银杏大道 · 双臂路灯与蓝色道旗')
 tube(0,0,-.08,.169,.129,.801,0x6b7779)
 tube(0,0,.72,.107,.049,5.69,steel)
 tube(0,0,6.4,.051,.024,.83,steel,8)
 tube(0,0,7.23,.056,.025,.109,0x778991,8)
 for(let sign of [-1,1]){
  const arm=t=>[sign*(.052+1.586*t*t),0,5.285+2.563*t-1.056*t*t]
  const tie=t=>[sign*(.036+.954*t),0,7.139-1.45*t+.952*t*t]
  for(let i=0;i<10;i++){
   rod(arm(i/10),arm((i+1)/10),.049-.016*i/10,steel)
   rod(tie(i/10),tie((i+1)/10),.016,0x818d91,4)
  }
  rod(arm(1),[sign*2.076,0,6.947],.087,0x475152,8,.068)
  rod([sign*1.696,0,6.754],[sign*2.045,0,6.876],.052,0xf7f1d5,8)
  const x=sign*.513
  for(let z of [2.418,4.738])box(sign*.465,0,z,.978,.073,.055,dark)
  box(x,0,3.58,.785,.052,2.277,navy)
  // Both approaches see the paired vertical motto and a ginkgo medallion.
  for(let side of [-1,1]){
   let a=side===1?0:pi
   const p=(u,z,y=.038)=>[x+side*u,-side*y,z]
   panel(x,-side*.031,3.58,.727*side,2.189,[0x789ac9,0x789ac9,0xd2dff8,0xd2dff8])
   panel(x,-side*.034,2.644,.625*side,.018,navy)
   if(sign===-side){
    for(let k=0;k<2;k++){
     const text=k?'崇理尚文':'厚德砺学'
     for(let [i,ch] of [...text].entries())word(ch,...p(k?.132:-.132,4.33-i*.361-(1-k)*.242),.223,a,navy)
    }
   }else{
    rod(p(0,3.962,.034),p(0,3.962,.042),.292,navy,24)
    const point=(t,r)=>p(.224*sin(t)*r,3.862+.278*cos(t)*r,.048)
    for(let j=-6;j<6;j++){
     let t=j*.211,u=t+.198
     face([p(0,3.862,.048),point(u,j===-1?.78:1),point(t,j===0?.78:1)],0xf1d688)
    }
    rod(p(0,3.862,.048),p(-.062,3.752,.048),.008,0xf1d688,4)
    for(let [i,ch] of [...'开化中学'].entries())word(ch,...p(0,3.448-i*.202),.177,a,navy)
   }
  }
 }
 // In the six planted islands, between existing trees and clear of the statue.
 for(let s of [16.02,34.55,51.31,63.26,83.92,94.58,109.93,129.21,145.77,159.92])install(g,s,6.96,R)
}

// A tiled ridge with curved end caps and two rows of overlapping ceramic rolls.
function roof(x,w,z){
 const edge=w/2+.12,n=Math.ceil(edge*2/.137)
 box(x,0,z+.048,w+.18,.673,.102,dark)
 for(let side of [-1,1]){
  let u=x+side*edge
  face([[u,-side*.365,z+.077],[u,side*.365,z+.077],[u,0,z+.303]],dark)
  const e=side*.369
  const at=(u,f)=>[x+u,e*f,z+.302-.315*f+.082*f*f]
  let tile=[at(-edge,0),at(edge,0),at(edge,1),at(-edge,1)]
  face(side>0?tile:tile.reverse(),0x383b41)
  for(let j=0;j<n;j++){
   const u=(j+.5)*2*edge/n-edge
   rod(at(u,0),at(u,1),.047,j%3?0x44464a:0x515254,6)
  }
  rod([x+side*(edge-.104),0,z+.315],[x+side*(edge+.079),0,z+.401],.059,dark,8)
 }
 rod([x-edge,0,z+.315],[x+edge,0,z+.315],.065,dark,8)
}
// Bay axes run left to right when facing the glass. Posts and frames are separate
// so long runs share columns and end at a pair of upturned ridge caps.
const bay=2.76,brick=0x535051
function noticeCase(){
 const frame=group('银杏大道 · 宣传栏悬挂展框与板瓦')
 // Round tiles over a shallow concave gable, with light catching the eave beads.
 const edge=bay/2
 box(0,0,2.518,bay,.616,.092,0x42454a)
 for(const side of [-1,1]){
  const p=(x,t)=>[x,side*.426*t,2.81-.393*t+.113*t*t]
  for(let i=0;i<3;i++){
   const a=i/3,b=(i+1)/3,q=[p(-edge,a),p(edge,a),p(edge,b),p(-edge,b)]
   if(side<0)q.reverse()
   face(q,0x383b41)
   face(q.reverse(),0x494c50)
  }
  for(let i=0;i<21;i++){
   const x=(i-10)*bay/21,c=[0x4f535a,0x45474b,0x505254,0x3f444a][i%4]
   rod(p(x,0),p(x,.55),.043,c,6)
   rod(p(x,.55),p(x,1),.043,c,6,.049)
   rod(p(x,.984),p(x,1.027),.052,0x55585d,8)
  }
  box(0,side*.324,2.503,bay,.047,.056,0x787b7d)
  box(0,side*.229,2.433,bay,.116,.086,0x393b41)
 }
 rod([-edge,0,2.808],[edge,0,2.808],.072,dark,10)
 // Vents between the lintel, the concealed suspenders and the metal sill.
 for(const z of [.729,2.391])box(0,0,z,bay,.092,.062,0x777e80)
 for(const x of [-.826,.826])for(const z of [.811,2.337])box(x,0,z,.053,.05,.159,dark)
 box(0,0,1.564,2.494,.122,1.434,0x454a51)
 for(const k of [-1,1]){
  panel(0,-k*.062,1.564,k*2.409,1.36,[0xa4b0b3,0xd9dede,0xd1dbde,0x87959c])
  panel(0,-k*.065,1.564,k*2.353,1.302,0x343b40)
  for(const z of [.861,2.265])box(0,-k*.063,z,2.496,.038,.031,0x89939a)
  box(k*1.219,0,1.564,.038,.147,1.39,0x878d91)
  for(const z of [1.075,2.051]){
   box(k*1.251,0,z,.045,.134,.092,0x989a97)
   rod([k*1.251,-.071,z],[k*1.251,-.085,z],.012,0x414349,6)
  }
  for(const x of [-.76,.76])rod([x-.069,-k*.081,2.244],[x+.069,-k*.081,2.244],.016,0x666970,6)
 }
 return frame
}
function noticePillar(){
 const pier=group('银杏大道 · 宣传栏灰砖立柱')
 box(0,0,1.115,.182,.182,2.69,0x928d86)
 for(let i=-2;i<35;i++){
  const z=.035+i*.0703,c=[0x565556,0x49484a,0x5f5b55,0x514f50,0x47474a][(i+5)%5]
  box(0,0,z,.19,.19,.066,c)
 }
 box(0,0,-.022,.278,.278,.184,0x89837b)
 box(0,0,2.454,.25,.446,.112,dark)
 return pier
}
function ridgeEnd(){
 const end=group('银杏大道 · 宣传栏山花与翘脊')
 for(const k of [-1,1]){
  const x=.056*k,p=[[x,-.406,2.509],[x,.406,2.509],[x,0,2.807]]
  face(k>0?p:p.reverse(),0x626467)
  rod([0,k*.478,2.497],[0,0,2.834],.061,0x3d4249,8)
 }
 rod([-.121,0,2.806],[.154,0,2.907],.084,0x33373e,8,.061)
 rod([.154,0,2.907],[.188,0,2.98],.062,0x44474a,8,.04)
 return end
}
// Public photographs show portrait grids, printed rolls and coloured schedules.
// Use non-identifying shapes for all names, small type and portraits.
function noticePrint(word,style){
 const g=group('银杏大道 · 布告栏版面 '+(style+1))
 const c=[0x13746f,0x9f332b,0x305780,0x8c3543,0x357045][style]
 const bg=[0xd9efe8,0xffefd9,0xe1edf5,0xf7e6e4,0xe5efe3][style]
 const q=(x,z,w,h,col,d=0)=>panel(x,-.069-.002*d,z,w,h,col)
 q(0,1.564,2.328,1.28,[bg,bg,0xf8faf9,0xf4f7f8])
 q(0,2.074,2.29,.193,[c,c,tint(c,1.26),c],1)
 word(['浙江省开化中学','开化中学','崇理尚文  厚德砺学','浙江省开化中学','开化中学'][style],0,-.079,2.077,.109,0,0xfcf6dc,1.18)
 q(0,1.954,2.282,.015,c,1)
 if(style===0){
  for(let i=0;i<19;i++)for(let j=0;j<4;j++){
   const x=(i-9)*.117,z=1.822-j*.203
   q(x,z,.096,.138,0xf8faf7,1)
   q(x,z,.086,.127,[0xad4546,0x904247,0xa65055][(i+j)%3],2)
   q(x,z+.011,.044,.063,0xf0cabc,3)
   q(x,z+.039,.054,.023,0x473c39,4)
   q(x,z-.048,.074,.035,[0x55536a,0x64777a,0xf3ead5][(j+i*2)%3],4)
   q(x,z-.087,.075,.011,0x757477,1)
  }
 }else if(style===1){
  for(let i=0;i<10;i++){
   const x=(i-4.5)*.223
   q(x,1.873,.197,.052,0xc99b69,1)
   q(x-.104,1.475,.005,.864,0xccb189,1)
   for(let j=0;j<27;j++)q(x,1.811-j*.028,.13+.05*cos(i*4+j),.008,0x887462,1)
  }
 }else{
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.553
   q(x+.005,1.481,.513,.852,0xb3bab5,1)
   q(x,1.487,.508,.848,0xfbf8f0,2)
   q(x,1.844,.359,.036,c,3)
   for(let j=0;j<13;j++){
    if(style===4&&j<5)continue
    const w=.377+.044*cos(i*2+j*5)
    q(x-.209+w/2,1.774-j*.053,w,.012,j%6?0x838383:c,3)
    if(style===3&&j%4===2)q(x,1.751-j*.053,.413,.017,0xd3abab,3)
   }
   if(style===4){
    q(x,1.68,.425,.213,[0x47826c,0x6c936f,0x96c4db,0xd4e0ec],3)
    for(let j=-2;j<=2;j++)q(x+j*.074,1.63,.069,.067+.027*cos(i+j),0xefe0c9,4)
   }
   for(const s of [-1,1])q(x+s*.209,1.895,.021,.021,0xa1473a,3)
  }
 }
 for(let j=0;j<3;j++){
  const p=(i,high)=>[(i-10)*.115,-.079-.001*j,high?.995+.026*sin(i*.52+j)+.014*cos(i*.88):.934]
  for(let i=0;i<20;i++)face([p(i),p(i+1),p(i+1,1),p(i,1)],tint(c,1.45-.33*j))
 }
 return g
}
function boards(word){
 const frame=noticeCase(),pier=noticePillar(),end=ridgeEnd()
 const prints=Array.from({length:5},(_,i)=>noticePrint(word,i))
 const wall=group('银杏大道 · 宣传栏校名墙')
 box(0,0,.26,1.04,.36,.75,brick)
 box(0,0,.03,1.08,.4,.104,0x424142)
 box(0,0,1.67,1.012,.311,2.116,white)
 for(const s of [-1,1]){
  box(s*.457,0,1.537,.091,.353,2.411,brick)
  for(let j=1;j<=7;j++)box(0,s*.18,.057+j*.073,1.047,.01,.005,0x8b8881)
 }
 roof(0,1.003,2.72)
 for(let [i,ch] of [...'浙江省开化中学'].entries())word(ch,0,-.162,2.42-i*.244,.207,0,navy,1.15,true)
 for(let [i,ch] of [...'崇理尚文厚德砺学'].entries())word(ch,i<4?.153:-.153,.162,2.1-(i%4)*.292,.219,pi,navy)
 function row(p,a,width,styles){
  const [x,y]=p,n=styles.length,z=ground(x,y)+.026
  const at=(g,u,turn=0,scale=1)=>copy(g,x+u*cos(a),y+u*sin(a),z,scale,a+turn,1,1)
  for(let i=0;i<=n;i++){
   const t=(i-n/2)*width
   at(pier,t)
   if(i===0||i===n)at(end,t,i===0?pi:0)
   if(i===n)break
   const mid=t+width/2
   at(frame,mid,0,width/bay)
   at(prints[styles[i]],mid,0,width/bay)
   at(prints[(styles[i]+2)%5],mid,pi,width/bay)
  }
 }
 // 返校03：孔子像斜对面是两对展框，校名墙在南端。
 install(wall,10.2,-4.13,A)
 row(W(13.83,-4.13),A,2.876,[0,0])
 row(W(19.98,-4.13),A,2.876,[3,2])
 // 返校01、调研02：有树的外侧展架退后，保留三个通往公寓的梯道口。
 install(wall,23,16.18,A+pi)
 row(W(27.72,16.18),A+pi,2.51,[3,0,1])
 row(W(35.89,16.18),A+pi,2.51,[1,2,4])
 row(W(41.47,16.18),A+pi,2.63,[1])
 for(const [s,styles] of [[60.02,[1,4,2]],[67.23,[0,3]],[81.53,[4,3,1]],
  [89.69,[2,1,0]],[97.85,[3,4,1]],[120.01,[0,4,2]],[128.16,[1,3,4]]]){
  row(W(s,14.96),A+pi,2.57,styles)
 }
 // 返校04：文馨居往北、通往运动场的支路两边各一排，留出横穿步道。
 row(W(158.97,15.00),A+pi,2.942,[4,2,0])
 install(wall,164.21,15,A+pi)
 const turn=atan2(3.678,10.87)
 row([12.618,-10.622],turn,2.87,[2,4,3,0])
 copy(wall,6.402,-12.725,.029,1,turn)
}

function hedges(){
 const g=group('银杏大道 · 修剪绿篱','clipped')
 // 实拍：绿岛上是整幅平顶修剪绿篱，饱满近方块，而非两条窄篱夹球。
 const profile=[[-1.84,.016],[-1.92,.5],[-1.86,.68],[-1.62,.742],[1.62,.742],[1.86,.68],[1.92,.5],[1.84,.016]]
 const band=[0x2e4127,0x3d5030,0x53623a,0x65723f,0x576837,0x42552f,0x2f4329]
 const noise=t=>.5+.5*sin(t*135.516+sin(t*57.21)*7)
 const pt=(i,j)=>[-.503+i*.1006,profile[j][0]+.02*(noise(i+j*16)-.5),profile[j][1]+.014*(noise(i*22+j)-.5)]
 for(let i=0;i<10;i++)for(let j=0;j<7;j++){
  const c=tint(band[j],.913+.196*noise(i*11+j))
  face([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],c)
 }
 face(profile.map((_,j)=>pt(0,j)),0x3d512d)
 face(profile.map((_,j)=>pt(10,j)).reverse(),0x3e542d)
 for(let i=0;i<150;i++){
  let x=noise(i)-.5,y=(noise(i+131)-.5)*3.4,z=.744+.022*noise(i+3)
  const a=noise(i*5.8)*2*pi,w=.023+.017*noise(i*3.1)
  const blade=(u,v,h)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+h]
  face([blade(-.049,0,-.021),blade(0,-w,0),blade(.053,0,.014),blade(0,w,-.009)],tint(0x73823f,.73+noise(i+81)*.55))
 }
 // Individual leaves break up the vertical edges of the clipped hedges.
 for(const side of [-1,1])for(let i=1;i<186;i++){
  const x=noise(i*9)-.5,z=.17+noise(97+i*13)*.56
  const y=side*(1.885+.047*noise(i*.63)-.13*Math.max(0,z-.58))
  const a=(noise(i+65)-.5)*.88,w=.026+.048*noise(12*i)
  let leaf=[[x-w,y-side*.021,z-a*w],[x-.007,y+side*.017,z-.034],[x+w,y,z+a*w+.028],[x,y-side*.019,z+.029]]
  if(side>0)leaf.reverse()
  face(leaf,tint(z>.65?0x6c7d40:0x3f562d,.75+.55*noise(i*5)))
 }
 // Each bed holds one block, set in from the sloping ends.
 for(let [a,b] of [[14.6,52.0],[56.0,70.9],[76.0,102.3],[107.7,134.9],[139.9,152.8],[156.9,168.3]]){
  const n=Math.ceil(b-a),w=(b-a)/n
  for(let i=0;i<n;i++)install(g,a+(i+.5)*w,6.96,A,w)
 }
 const shrub=group('银杏大道 · 球形灌木','clipped')
 const p=(i,j)=>{
  const t=i*pi/7,z=j*pi/12,r=.736*cos(z)*(1+.051*noise(i+j*12))
  return [r*cos(t),r*sin(t),.653+.625*sin(z)]
 }
 for(let i=0;i<14;i++)for(let j=-3;j<6;j++){
  const colour=tint(0x415632,1+.032*j+.136*noise(i+j*28))
  const v=[p(i,j),p(i+1,j),p(i+1,j+1)]
  if(j<5)v.push(p(i,j+1))
  face(v,colour)
 }
 for(let i=1;i<=540;i++){
  const a=i*2.39996,s=.00279*i-.51,t=Math.asin(Math.min(.999,s))
  const p=(u,k,h)=>[(.735+h)*cos(t+k)*cos(a+u),(.735+h)*cos(t+k)*sin(a+u),.653+(.625+h)*sin(t+k)]
  const h=.015+.043*noise(i*76),w=.033+.029*noise(i*317),angle=2*pi*noise(3.49*i)
  const blade=(u,v,d)=>p((u*cos(angle)-v*sin(angle))/Math.max(.26,cos(t)),u*sin(angle)+v*cos(angle),d)
  face([blade(-.092,0,-.015),blade(0,-w,h*.6),blade(.109,0,h),blade(0,w,.002)],tint(0x516635,.75+.23*s+.45*noise(i*58)))
 }
 tube(0,0,0,.057,.084,.42,0x51442e)
 for(let s of [21.77,26.44,32.09,37.52,44.28,57.31,69.87,81.31,87.23,97.03,117.83,122.68,131.45,140.36,151.01,158.83,166.41])install(shrub,s,7.013,A)
}
export function boulevard(word){
 lights(word)
 boards(word)
 hedges()
}
