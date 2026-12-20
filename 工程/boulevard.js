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
function boards(word){
 // 实拍：灰砖方柱之间夹独立玻璃展框，每开间各有一樘筒瓦小硬山，
 // 檐口白封板、屋脊两端起翘；不再是一道连续白墙。
 const g=group('银杏大道 · 砖柱瓦顶宣传栏')
 const span=2.246,left=-3.011,bw=span-.44,brick=0x7a7470,plinth=0x55514e
 // 三连展框以局部原点居中，校名墙另成模块，便于整排南端先立校名墙再接展框。
 const mid=left+span*1.5
 for(let i=0;i<=3;i++){
  const x=left+i*span-mid
  box(x,0,1.17,.4,.4,2.34,brick)
  box(x,0,.15,.5,.5,.3,plinth)
  box(x,0,2.39,.46,.46,.11,0x3c3f43)
 }
 for(let k=0;k<3;k++){
  const x=left+(k+.5)*span-mid
  roof(x,span,2.42)
  box(x,0,2.47,span+.3,.8,.065,white)
  box(x,0,2.3,bw+.12,.24,.06,0x6f7676)
  box(x,0,.78,bw+.12,.24,.06,0x6f7676)
  box(x,0,1.54,bw,.17,1.52,0xb7bcb8)
  panel(x,-.088,1.54,bw-.12,1.4,0xd9dedb)
  panel(x,-.094,1.54,bw-.2,1.32,0xe7ebe8)
  panel(x,-.099,1.02,bw-.3,.13,[0x41959c,0x387184,0x93b9bf,0x93b9bf])
  word(k===1?'崇理尚文厚德砺学':'浙江省开化中学',x,-.106,1.93,.124,0,0x982b2f,1.13)
  // Coloured blocks and rule lines stand in for the changing notices.
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const u=x+(i-1.5)*.443,z=1.72-j*.215
   panel(u,-.11,z,.406,.14,k===2?0xb9cfcc:0xc7d1df)
   panel(u,-.114,z+.04,.37,.028,(k+i+j)%3?0xa56667:0x657f91)
   for(let h of [0,.04])panel(u,-.114,z-.013-h,.31-h,.012,0x899295)
  }
 }
 const wall=group('银杏大道 · 宣传栏校名墙')
 box(0,0,.27,.9,.36,.66,brick)
 box(0,0,.03,.96,.4,.1,plinth)
 for(const s of [-1,1])box(s*.37,0,1.56,.13,.34,2.62,brick)
 box(0,0,1.6,.64,.34,2.08,white)
 roof(0,.851,2.72)
 for(let [i,ch] of [...'浙江省开化中学'].entries())word(ch,0,-.177,2.357-i*.228,.191,0,navy,1.15,true)
 // 孔子像对面（集成楼前）：校名墙起头，向北接两组展框（返校 03 号实拍）。
 install(wall,10.2,-4.13,A)
 for(let s of [14.31,21.67])install(g,s,-4.13,A)
 // 大道东侧：校名墙在全排南端，展框向北延伸至第一段绿岛末端；绿岛以北为绿地，不再布设。
 install(wall,23.0,16.15,A+pi)
 for(let [s,r] of [[27.96,16.15],[36.11,16.15],[44.26,16.15],[59.01,14.91],[67.17,14.91],[81.53,14.91],[89.69,14.91],[97.85,14.91],[120.01,14.91],[128.16,14.91]])install(g,s,r,A+pi)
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
  face([[x-.038,y-.036,z-.041],[x+.048,y-.029,z],[x+.034,y+.036,z+.016],[x-.021,y+.032,z]],tint(0x73823f,.73+noise(i+81)*.55))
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
  const h=.02+.05*noise(i*76),w=.118/Math.max(.27,cos(t))
  face([p(-w,-.057,0),p(.012,-.047,h*.9),p(w,.072,h),p(-.038,.073,-.024)],tint(0x516635,.75+.23*s+.45*noise(i*58)))
 }
 tube(0,0,0,.057,.084,.42,0x51442e)
 for(let s of [21.77,26.44,32.09,37.52,44.28,57.31,69.87,81.31,87.23,97.03,117.83,122.68,131.45,140.36,151.01,158.83,166.41])install(shrub,s,7.013,A)
}
export function boulevard(word){
 lights(word)
 boards(word)
 hedges()
}
