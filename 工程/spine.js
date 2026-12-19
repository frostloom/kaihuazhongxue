import {box,rod,tube,group,slab,face,add,mix,sub,unit,hypot,atan2,pick,pi} from './mesh.js'
import {stairs,flights,level,world as P,axis} from './stairPlan.js'
import {piers,pots,desks} from './galleryPlan.js'
import {ShapeUtils,Vector2} from 'three'
const A=atan2(axis[1],axis[0]),white=0xe8e6de,shade=0xb9b8b0,metal=0x374854,cap=0x647078
const B=(s,r,z,w,d,h,c)=>box(...P(s,r,z),w,d,h,c,A)
const bar=(a,b,w,c,n=6)=>rod(P(...a),P(...b),w,c,n)
// Rectangular section swept along a sloping straight line. Keep risers vertical.
function stringer(s,t,r,low,high,w,h,col){
 const p=(x,y,z)=>P(x,y,z)
 let q=[p(s,r-w/2,low),p(s,r+w/2,low),p(t,r+w/2,high),p(t,r-w/2,high)]
 if(t<s)q.reverse()
 let under=q.map(v=>add(v,[0,0,-h]))
 face(q,col);face(under.slice().reverse(),col)
 for(let i=0;i<4;i++){let j=(i+1)%4;face([under[i],under[j],q[j],q[i]],col)}
}
function rail(a,b,h=1.3){
 const len=hypot(b[0]-a[0],b[1]-a[1]),bays=Math.ceil(len-1e-6)
 const pt=(t,z)=>add(mix(a,b,t),[0,0,z])
 bar(pt(0,h-.025),pt(1,h-.025),.031,cap,8)
 for(let dz of [.16,h-.157])bar(pt(0,dz),pt(1,dz),.021,metal,4)
 for(let i=0;i<=bays;i++){
  let [x,y,z]=pt(i/bays,0)
  B(x,y,z+h/2,.065,.065,h,metal)
  B(x,y,z+.031,.14,.128,.054,cap)
  if(i===bays)break
  let count=Math.max(2,Math.round(len/bays*8))
  for(let j=1;j<count;j++){
   let t=(i+j/count)/bays
   bar(pt(t,.16),pt(t,h-.157),.0105,metal,4)
  }
 }
}
function flight(start,r,sign,first,w=1.5,mid=1.5,n=35){
 const rise=level/n,len=(first-1)*.3
 let pos=t=>start+sign*t
 for(let [t,k,m] of [[0,0,first],[len+mid,first,n-first]]){
  let a=pos(t),b=pos(t+(m-1)*.3),z=(k+1)*rise,end=(k+m)*rise
  stringer(a,b,r,z-.095,end-.095,w,.205,shade)
  for(let j=0;j<m-1;j++){
   let u=pos(t+j*.3),top=z+j*rise
   B(u+sign*.148,r,top-.119,.304,w,.203,0xaca99d)
   B(u+sign*.138,r,top-.019,.324,w+.012,.038,pick([0xcdaea0,0xc4a194,0xc7a293]))
   for(let d of [.014,.041])B(u+sign*d,r,top+.001,.011,w-.099,.003,0x636460)
  }
  for(let side of [-1,1]){
   const y=r+side*(w/2+.078)
   stringer(a,b,y,z+.109,end+.109,.176,.536,white)
   stringer(a,b,y,z+.123,end+.123,.19,.035,0xb6b5ad)
   rail([a,y,z+.119],[b,y,end+.119],1.1)
  }
 }
 let x=pos(len+mid/2),z=first*rise
 B(x,r,z-.168,mid+.02,w,.336,0xbab6ab)
 for(let side of [-1,1]){
  let y=r+side*(w/2+.078)
  B(x,y,z-.12,mid+.02,.176,.476,white)
  rail([pos(len),y,z+.119],[pos(len+mid),y,z+rise+.119],1.1)
 }
}
// 返校01、04：字母朝向银杏大道南端，字孔透出梁面。
function portalLetter(panel,isB){
 const arc=(x,y,r,start=-Math.PI/2,end=Math.PI/2)=>Array.from({length:13},(_,j)=>{
  const a=start+(end-start)*j/12
  return [x+r*Math.cos(a),y+r*Math.sin(a)]
 })
 const loop=y=>[[-.092,y-.057],...arc(.036,y,.057),[-.092,y+.057]].reverse()
 const contours=isB?[
  [[-.206,-.32],...arc(.035,-.144,.176,-Math.PI/2,1.01),...arc(.024,.154,.166,-.99),[-.206,.32]],
  loop(-.15),loop(.152)
 ]:[
  [[-.252,-.32],[-.123,-.32],[-.085,-.188],[.085,-.188],[.123,-.32],[.252,-.32],[.072,.32],[-.072,.32]],
  [[-.059,-.074],[0,.149],[.059,-.074]]
 ]
 const [outer,...holes]=contours.map(path=>path.map(p=>new Vector2(...p)))
 const front=contours.flat().map(([u,z])=>panel(u,z,.048))
 for(const tri of ShapeUtils.triangulateShape(outer,holes))face(tri.map(j=>front[j]),0x172441)
 for(const path of contours)for(let j=0;j<path.length;j++){
  const a=path[j],b=path[(j+1)%path.length]
  face([panel(...a,0),panel(...b,0),panel(...b,.048),panel(...a,.048)],0x101a2d)
 }
}
function portal(C,i){
 const r=-4.04,top=level+3.95,h=.8,z=top-h/2
 // 在原有的四根方柱上接梁，框内露天，北梯段在柱间落地。
 for(const side of [-1,1]){
  for(const end of [-1,1])B(C+1.5*side,r+1.5*end,(top-h+level)/2,.5,.5,top-h-level,white)
  B(C+1.5*side,r,z,.5,3.5,h,white)
  B(C,r+1.5*side,z,2.5,.5,h,white)
  B(C+1.5*side,r,top+.009,.502,3.504,.018,0xbab9ae)
  B(C,r+1.5*side,top+.009,2.498,.502,.018,0xbab9ae)
  const panel=(u,v,d)=>P(C+side*(1.75+d),r-side*u,z+v)
  const endPanel=(u,v,d)=>P(C+side*u,r+side*(1.75+d),z+v)
  // 不规则的雨水痕随梁顶部向下渐淡。
  for(const sideFace of [panel,endPanel]){
   for(let j=0;j<72;j++){
    const t=19.13*j+side*3.6+i*17+(sideFace===panel?0:7)
    const u=(j-35.5)*.048+.006*Math.sin(t)
    const w=.01+.011*Math.abs(Math.cos(t*7)),height=.07+.71*Math.sin(t)**4
    const p=(x,y)=>sideFace(x,y,.004)
    face([p(u-w*.62,.4-height),p(u+w*.56,.4-height*.78),p(u+w,.4),p(u-w,.4)],
     [white,white,j%3?0xb8b8a8:0x979b8c,0xaaa99c])
   }
  }
  if(side<0)portalLetter(panel,i===1)
 }
}
function twin(p,i){
 const [lo,hi,south,north,edge]=p,C=(lo+hi)/2
 group('集成楼 · '+(i?'北':'南')+'副梯 T3')
 const top=(s,r)=>[s,r,level]
 B(C,(edge-11.5)/2,level-.18,hi-lo,edge+11.5,.36,white)
 B(C,edge+.585,level-.18,2.3,1.23,.36,white)
 for(let u of [C-1.5,C+1.5]){
  B(u,(edge-11.5)/2,level-.445,.48,edge+11.5,.39,white)
  for(let r of [-11.54,-5.54,-2.54]){
   B(u,r,2.215,.50,.5,4.54,white)
   B(u,r,.17,.532,.532,.34,0x98958b)
  }
 }
 for(let f of flights(...p))flight(...f)
 for(let [s,r] of [[lo,south],[hi,north]]){
  rail(top(s,-11.21),top(s,r-.834));rail(top(s,r+.834),top(s,edge))
 }
 for(let k of [-1,1]){
  rail(top(C+k*1.15,edge),top(C+k*1.15,edge+1.18))
  rail(top(C+k*1.15,edge),top(k>0?hi:lo,edge))
 }
 rail(top(C-1.15,edge+1.18),top(C+1.15,edge+1.18))
 portal(C,i)
}
function facadeText(word){
 group('集成楼 · 东立面镂空框与题字')
 const panel=(a,b,low,high)=>B((a+b)/2,-11.08,(low+high)/2,b-a,.526,high-low,white)
 const text=(s,z,str,h)=>word(str,...P(s,-10.78,z),h,A,0x8f291d,1.04)
 panel(17.97,25.87,0,4.3);panel(17.97,23.63,4.3,12.3);panel(17.97,25.87,12.3,16.5)
 text(21.02,13.95,'党的教育方针',.59)
 for(let [s,z,str] of [[19.65,12.57,'建设者和接班人'],[20.74,12.57,'结合，培养德智体美劳全面发展的社会主义'],[21.83,12.57,'为人民服务，必须与生产劳动和社会实践'],[22.99,11.64,'教育必须为社会主义现代化建设服务，']]){
  Array.from(str).forEach((c,j)=>text(s,z-j*.635,c,.525))
 }
 panel(141.57,163.87,3.10,3.7);panel(141.57,163.87,19.9,22.8)
 panel(141.57,145.87,3.7,19.9);panel(159.37,163.87,3.7,19.9)
 text(161.5,13.10,'社会主义价值观',.524)
 ;['富强民主文明和谐','自由平等公正法治','爱国敬业诚信友善'].forEach((str,i)=>{
  Array.from(str).forEach((c,j)=>text(160.3+i*1.27,11.75-j*1.1,c,.77))
 })
}
export function spine(o,frame,word){
 const pts=o.pts
 // The survey traces the outside of the gallery. The actual classroom wall
 // sits 4.8 m behind this edge. Keep the central ground-floor passage open.
 const plan=(a,b)=>[[a,-26.19],[a,-16.25],[b,-16.25],[b,-26.19]].map(p=>P(...p,0).slice(0,2))
 for(let [l,h] of [[17.98,80.47],[87.37,161.42]])slab(plan(l,h),-.28,4.57,0xe4e2dc)
 slab(plan(17.98,161.42),4.57,20.4,0xe5e3da,0x929998)
 const heights=[0,4.75,8.7,12.6,16.5,20.4]
 for(let j=0;j<5;j++){
  let z=heights[j],fh=heights[j+1]-z
  if(j)B(89.69,-13.795,z-.17,143.46,5.13,.34,white)
  if(j)for(let [a,b] of j===1?[[18,54.04],[57.6,102.07],[105.6,155.7]]:[[18,161.4]])rail([a,-11.5,z],[b,-11.5,z],1.19)
  for(let i=0;i<30;i++){
   const u=20.38+i*4.78,door=i%3===1
   if(!j&&u>78.5&&u<89.3)continue
   for(let side of [1,-1]){
    if(!j&&side===1)continue
    const d=side===1?-16.23:-26.21
    let low=door&&side===1?.02:.955,w=door&&side===1?2.14:3.81,ht=fh-.77-low,y=z+low+ht/2
    B(u,d,y,w+.13,.115,ht+.15,0x586064)
    for(let m=0;m<4;m++){
     let s=u+(m-1.5)*w/4
     B(s,d+side*.06,y,w/4-.05,.028,ht-.052,pick([0x516674,0x566b79,0x405561,0x637783]))
    }
    B(u,d+side*.089,y+ht*.253,w,.052,.068,0x939a9c)
    if(low>.5)B(u,d+side*.06,y-ht/2-.052,w+.23,.25,.095,0xcccac2)
    else for(let sign of [-1,1])B(u+sign*.116,d+.121,z+1.07,.03,.052,.418,0xc1c4bc)
   }
  }
 }
 for(let u of [7.25,14.61,...piers]){
  B(u,-11.56,10.2,.55,.56,20.4,white)
  B(u,-13.97,22.94,.385,5.59,.42,white)
  B(u,-11.56,21.65,.47,.51,2.53,white)
  if(u>19&&u<141)for(let a=1;a<5;a++)B(u+a*.68,-11.47,12.475,.091,.43,15.74,white)
  if(u>17&&u<160){
   bar([u+.37,-16.0,.28],[u+.37,-16,20.2],.059,0xb9b9b0,8)
   for(let z of heights.slice(1))B(u,-13.98,z-.322,.4,4.95,.46,white)
  }
 }
 B(84.4,-11.56,22.94,154.44,.43,.42,white)
 B(84.4,-13.95,20.35,154.44,5.44,.38,white)
 B(89.7,-11.45,20.87,143.5,.24,1.04,white)
 B(89.7,-26.08,20.87,143.5,.25,1.04,white)
 for(let u of [21.68,69.68,117.68])B(u,-19.1,21.88,7.72,8.16,2.96,white)
 for(let u of [5.71,8.71])for(let r of [-11,-5.54,-2.54])B(u,r,2.28,.94,.94,4.64,white)
 B(7.21,-9.24,4.57,4.02,14.55,.36,white)
 for(let u of [5.23,9.19])rail([u,-11.44,level],[u,-2.08,level])
 rail([5.23,-2.08,level],[9.19,-2.08,level])
 longHall(word)
 facadeText(word)
 stairs.forEach(twin)
 group('知行楼 · 南端外梯 T7')
 flight(3.31,-12.61,1,18,2.14,2.,36)
 B(16.775,-13.65,level-.17,2.53,4.73,.34,white)
 group('集成楼 · 北端外梯 T4')
 flight(168.4,-13.1,-1,18,2.5,2.5,36)
}
function longHall(word){
 const claret=0xb28271,grey=0x626970,dark=0x3c3936
 // Gallery floor, recessed ribs and lights, based on the photograph of the health office.
 group('集成楼 · 一层长廊')
 B(89.7,-13.90,.027,143.46,4.74,.053,claret)
 for(let j=0;j<4;j++)B(89.7,-15.95+j*1.22,.06,143.46,j===0?.36:.012,.012,0x938580)
 for(let x=18.04;x<161;x+=1.19)B(x,-13.9,.061,.012,4.73,.01,0x88766a)
 B(89.7,-14,4.134,143.56,4.61,.092,white)
 B(89.7,-13.40,4.061,143.56,3.14,.076,0x29231e)
 for(let j=0;j<26;j++)B(89.7,-14.88+j*.119,3.99,143.56,.053,.091,j%3?0x9c6e4d:0x855636)
 for(let j=0;j<25;j++){
  const s=20.47+5.79*j
  for(let r of [-13.75,-13.1]){
   B(s,r,3.94,.48,.59,.065,0xd2cfca)
   B(s,r,3.902,.43,.537,.021,0xfdf9ea)
  }
 }
 for(let [lo,hi] of [[18.01,80.46],[87.39,161.39]]){
  let u=(lo+hi)*.5,w=hi-lo
  B(u,-16.108,.58,w,.302,1.09,grey)
  B(u,-15.93,1.1,w,.113,.087,white)
  B(u,-16.15,3.44,w,.23,.043,0xac885c)
 }
 for(let i=0;i<30;i++){
  let s=20.38+i*4.78
  if(s>78.5&&s<89.3)continue
  const door=i%3===1,mid=door?1.55:1.94,w=door?1.36:2.39,h=door?3:1.57
  B(s,-16.03,mid,w+.23,.46,h+.18,0xe6e5df)
  B(s,-15.786,mid,w,.046,h,grey)
  B(s,-15.753,mid-.14,w-.129,.038,h-.44,door?0x51463f:0x36454c)
  B(s,-15.742,mid+h/2-.175,w-.13,.027,.224,0x2d393b)
  if(!door){
   for(let t of [-.65,0,.65])B(s+t,-15.714,mid,.043,.041,h-.054,0x7d8586)
   B(s,-15.715,mid-h*.5,w+.25,.22,.051,white)
  }else{
   B(s+.47,-15.672,1.216,.047,.098,.176,0xc7c4b7)
   B(s-1.205,-16.03,2.03,.512,.437,.31,white)
   B(s-1.205,-15.794,2.03,.481,.032,.24,0x497493)
   if(i===4)word('卫生保健室',...P(s-1.205,-15.764,2.03),.076,A,white,1.03)
  }
  if(i%2===1){
   B(s+1.76,-16.112,2.19,.683,.232,1.204,0x6b473d)
   B(s+1.76,-15.976,2.19,.613,.065,1.131,0xe3dbbe)
   for(let k=0;k<10;k++)B(s+1.74,-15.935,2.49-k*.044,k%4?.419:.33,.013,.013,0x80775e)
  }
 }
 // Column panels. No invented portraits where the source is too small.
 const stairPosts=[54.32,57.32,102.32,105.32]
 for(let [j,u] of piers.entries()){
  if(stairPosts.includes(u))continue
  B(u,-11.56,2.026,.594,.741,4.052,0xeeeae5)
  for(let side of [-1,1]){
   let a=A+side*pi/2
   let str=['崇理尚文','厚德砺学','开化中学'][j%3]
   for(let k=0;k<str.length;k++)word(str[k],...P(u+side*.308,-11.56,3.18-k*.42),.217,a,0x313636)
   B(u+side*.309,-11.62,.31,.02,.19,.043,0xa44b3d)
  }
 }
 // Movable planters and timber desks between the piers, positions from the east elevation.
 for(let [i,u] of pots.entries()){
  const r=-11.98,c=[0x9c5a42,0x8a4f3c][i%2],leaf=[0x4f7a3d,0x5f8a46,0x456d39][i%3]
  group('集成楼 · 一层长廊')
  B(u,r,.10,.94,.48,.2,0x8d8981)
  B(u,r,.34,.82,.40,.52,c)
  B(u,r,.605,.88,.45,.06,0xb56d52)
  B(u,r,.64,.74,.32,.06,0x4b3c2e)
  const [x,y]=P(u,r,0)
  tube(x,y,.67,.25,.21,.44,leaf,9)
  tube(x-.28,y,.67,.17,.14,.30,leaf,8)
  tube(x+.28,y,.67,.17,.14,.30,leaf,8)
  tube(x,y-.16,.67,.16,.13,.28,leaf,8)
 }
 for(let u of desks){
  group('集成楼 · 一层长廊')
  const r=-13.35,top=.76,wood=0x9a6f4a
  B(u,r,top,1.5,.62,.07,wood)
  B(u,r,top+.05,1.34,.44,.03,0x8a6241)
  for(let k of [-1,1]){
   for(let s of [-1,1])B(u+s*.64,r+k*.24,top/2,.07,.07,top-.07,0x4c453e)
   B(u,r+k*.50,.23,1.34,.30,.04,wood)
   for(let s of [-1,1])B(u+s*.55,r+k*.50,.115,.07,.24,.20,0x4c453e)
  }
 }
}
