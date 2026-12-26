import {box,rod,tube,group,slab,face,add,mix,hypot,atan2,pick,pi,cos,sin,tint} from './mesh.js'
import {stairs,flights,level,t4,t4End,world as P,axis} from './stairPlan.js'
import {piers,pots,desks} from './galleryPlan.js'
import {ShapeUtils,Vector2} from 'three'
const A=atan2(axis[1],axis[0]),white=0xe8e6de,shade=0xb9b8b0,metal=0x26425b,cap=0x253746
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
 if(len<.04)return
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
 const t3=w===1.5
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
  // T3: 14C3F/41 and 14B2F/31 are on the classroom side. The opposing
  // 240 mm edges (14C54/55 and 14B2C/2D) mask the steps in elevation.
  for(let side of [-1,1]){
   if(t3&&side===1){
    const y=r+w/2+.12
    stringer(a,b,y,z+1.10,end+1.10,.24,1.49,white)
    stringer(a,b,y,z+1.14,end+1.14,.261,.047,0xcac7bc)
    stringer(a,b,y,z-.296,end-.296,.244,.049,0xc6c3b9)
    continue
   }
   const width=t3?.12:.176,y=r+side*(w+width)/2
   stringer(a,b,y,z+.109,end+.109,width,.536,white)
   stringer(a,b,y,z+.123,end+.123,width+.014,.035,0xb6b5ad)
   rail([a,y,z+.119],[b,y,end+.119],1.1)
  }
 }
 let x=pos(len+mid/2),z=first*rise
 B(x,r,z-.168,mid+.02,w,.336,0xbab6ab)
 B(x,r,z-.016,mid+.008,w,.033,0xbf968e)
 for(let side of [-1,1]){
  if(t3&&side===1){
   const y=r+w/2+.12
   stringer(pos(len),pos(len+mid),y,z+1.10,z+rise+1.10,.24,1.49,white)
   stringer(pos(len),pos(len+mid),y,z+1.14,z+rise+1.14,.261,.047,0xcac7bc)
   continue
  }
  let width=t3?.12:.176,y=r+side*(w+width)/2
  B(x,y,z-.12,mid+.02,width,.476,white)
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
 B(C,(edge-11.5)/2,level+.009,hi-lo-.017,edge+11.5,.018,0xbf968e)
 B(C,edge+.589,level+.009,2.25,1.18,.018,0xbf968e)
 for(let x=-1;x<=1;x++)B(C+x*1.18,(edge-11.5)/2,level+.019,.011,edge+11.5,.005,0x918178)
 for(let v=-10.25;v<edge;v+=1.19)B(C,v,level+.019,hi-lo-.017,.011,.005,0x918178)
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
 // Return behind the end panel and the two piers under its lower beam.
 for(const u of [159.62,163.59]){
  B(u,-11.21,1.584,.498,.59,3.23,white)
  B(u,-11.21,.142,.548,.65,.284,0xa39f93)
 }
 B(163.685,-11.36,11.63,.37,.69,16.67,white)
 B(161.6,-11.39,3.27,4.53,.557,.448,white)
 text(161.5,13.10,'社会主义价值观',.524)
 ;['富强民主文明和谐','自由平等公正法治','爱国敬业诚信友善'].forEach((str,i)=>{
  Array.from(str).forEach((c,j)=>text(160.3+i*1.27,11.75-j*1.1,c,.77))
 })
}
// East elevation, title 24E69. Positions refer to the centres of 100 mm fins,
// referenced to the centre of the south T3 column at station 54.32.
function eastScreen(){
 group('集成楼 · 东立面分层竖片与砖红饰带')
 const lower=[[28.92,1],[29.67,5],[35.57,1],[36.32,5],[40.37,1],[41.12,5],
  [50.17,1],[50.92,5],[57.97,7],[69.62,12],[81.07,6],[95.67,6],
  [105.97,7],[117.62,12],[128.42,6],[138.77,4]]
 const middle=[[25.77,8],[32.72,6],[36.62,1],[39.72,3],[43.52,10],[61.62,6],
  [65.72,1],[76.27,7],[83.52,15],[97.52,6],[101.67,1],[108.97,6],
  [114.42,7],[124.27,6],[128.42,1],[130.87,7],[135.72,1],[136.37,5]]
 const upper=[[25.77,4],[33.07,4],[40.37,4],[47.67,4],[57.97,4],[66.37,4],
  [73.77,4],[81.07,4],[88.37,4],[95.67,4],[105.97,4],[114.42,4],
  [121.82,6],[129.12,5],[136.37,5]]
 for(const [l,h,runs] of [[level,8.7,lower],[8.7,12.6,middle],[12.6,16.5,upper],[16.5,20.4,[[18.37,4],...upper]]]){
  for(const [first,n] of runs)for(let j=0;j<n;j++){
   const s=first+.70*j
   B(s,-11.176,(l+h-.31)/2,.10,.368,h-l-.31,0xf2f0ea)
   B(s,-10.991,(l+h-.31)/2,.105,.021,h-l-.31,0xebebe5)
  }
  B(89.7,-11.17,h-.161,143.5,.19,.355,white)
 }
 const terra=0xc4937c
 for(let h of [level,12.6]){
  B(83.45,-11.007,h-.183,116.9,.34,.377,terra)
  B(83.45,-10.972,h+.009,116.91,.32,.044,0xe6c3ac)
  for(let s=26.1;s<141.9;s+=.606)B(s,-10.835,h-.184,.009,.008,.358,0x987566)
 }
 for(let s of [25.74,141.76])B(s,-10.985,8.49,.32,.337,8.25,terra)
 // 13FB1–8 and 13FD3/6. The roof frames finish against each stair head.
 for(let [x,w] of [[5.47,11.9],[17.47,40.1],[65.47,40.1],[113.47,40.1]]){
  B(x+w/2,-11.56,24.09,w,.43,.38,white)
  B(x+w/2,-11.52,24.34,w,.522,.12,0xaeaaa1)
 }
 for(let x of [57.07,105.07,153.32]){
  B(x+4.15,-12.09,22.71,8.30,1.42,4.58,white)
  B(x+4.15,-19.1,22.70,8.30,8.16,4.60,white)
  B(x+4.15,-16.51,24.89,8.34,13.36,.184,0xb3b4aa)
 }
}
export function spine(o,frame,word){
 // The survey traces the outside of the gallery. The actual classroom wall
 // sits 4.8 m behind this edge. Keep the central ground-floor passage open.
 const plan=(a,b)=>[[a,-26.19],[a,-16.25],[b,-16.25],[b,-26.19]].map(p=>P(...p,0).slice(0,2))
 for(let [l,h] of [[17.98,80.47],[87.37,161.42]])slab(plan(l,h),-.28,4.57,0xe4e2dc)
 slab(plan(17.98,161.42),4.57,20.4,0xe5e3da,0x929998)
 const heights=[0,4.75,8.7,12.6,16.5,20.4]
 for(let j=0;j<5;j++){
  let z=heights[j],fh=heights[j+1]-z
  if(j===1){
   // Leave the head of T4 open. The original continuous slab and timber ceiling cut through it.
   B((17.96+t4End)/2,-13.795,z-.17,t4End-17.96,5.13,.34,white)
   B((t4End+161.42)/2,-15.43,z-.17,161.42-t4End,1.82,.34,white)
   B((t4End+161.42)/2,-11.46,z-.17,161.42-t4End,.46,.34,white)
  }else if(j)B(89.69,-13.795,z-.17,143.46,5.13,.34,white)
  if(j)for(let [a,b] of j===1?[[18,54.04],[57.6,102.07],[105.6,147.1]]:[[18,161.4]]){
   B((a+b)/2,-11.55,z+.085,b-a,.24,.17,0xc0bcb1)
   rail([a,-11.55,z+.146],[b,-11.55,z+.146],1.13)
  }
  for(let i=0;i<30;i++){
   const u=20.38+i*4.78,door=i%3===1
   if(!j&&u>78.5&&u<89.3)continue
   for(let side of [1,-1]){
    if(!j&&side===1)continue
    const d=side===1?-16.23:-26.21
    let low=door&&side===1?.02:.955,w=door&&side===1?2.14:3.81,ht=fh-.77-low,y=z+low+ht/2
    // The pale tile dado ends at the classroom door frames.
    if(j===1&&side===1){
     const dado=(a,b,h)=>{
      B((a+b)/2,-16.219,z+h/2,b-a,.105,h,0xe9e6dc)
      B((a+b)/2,-16.147,z+h,b-a,.022,.024,0x575452)
      for(let v=.3;v<h;v+=.3)B((a+b)/2,-16.152,z+v,b-a,.009,.007,0xb9b7af)
     }
     for(const k of [-1,1]){
      const mid=u+k*(door?1.77:2.19),span=door?.615:.196
      dado(mid-span,mid+span,1.52)
     }
     if(!door)dado(u-1.99,u+1.99,.805)
    }
    B(u,d,y,w+.13,.115,ht+.15,0x586064)
    for(let m=0;m<4;m++){
     let s=u+(m-1.5)*w/4
     const glass=pick([0x516674,0x566b79,0x405561,0x637783])
     B(s,d+side*.06,y,w/4-.05,.028,ht-.052,glass)
     if(door&&j===1&&side===1){
      B(s,-16.124,level+1.16,w/4-.04,.048,2.275,0x915939)
      B(s,-16.094,level+1.755,w/4-.153,.025,.827,glass)
     }
    }
    B(u,d+side*.089,y+ht*.253,w,.052,.068,0x939a9c)
    if(low>.5)B(u,d+side*.06,y-ht/2-.052,w+.23,.25,.095,0xcccac2)
    else for(let sign of [-1,1])B(u+sign*.116,d+(j===1?.187:.121),z+1.07,.03,.052,.418,0xc1c4bc)
   }
  }
 }
 for(let u of [5.72,8.72,...piers]){
  B(u,-11.56,10.2,.55,.56,20.4,white)
  if(u<141){
   B(u,-13.97,24.09,.385,5.59,.38,white)
   B(u,-11.56,22.12,.47,.51,3.58,white)
  }
  if(u>17&&u<160){
   bar([u+.37,-16.0,.28],[u+.37,-16,20.2],.059,0xb9b9b0,8)
   for(let z of heights.slice(1))if(z!==level||u<t4End)B(u,-13.98,z-.322,.4,4.95,.46,white)
  }
 }
 B(83.45,-13.95,20.35,156.34,5.44,.38,white)
 B(89.7,-11.45,20.87,143.5,.24,1.04,white)
 B(89.7,-26.08,20.87,143.5,.25,1.04,white)
 eastScreen()
 longHall(word)
 upperGallery()
 facadeText(word)
 stairs.forEach(twin)
 group('集成楼 · 北端外梯 T4')
 flight(...t4)
 // Inclined east return of the guardrail, and a pair of posts beneath the landing.
 const p1=[t4End,-11.76,level],p2=[153.32,-7.64,level],p3=[147.1,-11.44,level]
 const bay=[p1,p2,p3,[147.1,-11.94,level],[t4End,-11.94,level]]
 slab(bay.map(q=>P(...q).slice(0,2)),level-.34,level+.029,white,0xbf968e)
 rail(p1,p2);rail(p2,p3)
 B(153.16,-8.32,2.222,.462,.462,4.52,white)
 B(153.16,-8.32,.136,.493,.493,.272,0x9f988e)
 B(153.16,-10.03,4.361,.452,3.83,.477,white)
 for(const u of [161,163.15])for(const r of [-14.39,-11.81])B(u,r,1.04,.24,.24,2.08,white)
}
function paving(z,width){
 const end=z?t4End:161.42
 const strip=(r,h,d,t,c)=>B((17.98+end)/2,r,h,end-17.98,d,t,c)
 const y=-16.15+width/2
 strip(y,z+.018,width,.036,0xbf968e)
 for(const edge of [-16.02,-16.28+width])strip(edge,z+.038,.26,.01,0x746965)
 for(let j=1;j<4;j++)strip(-16.15+j*width/4,z+.04,.008,.009,0x9e7e76)
 for(let s=18.04;s<end;s+=1.19)B(s,y,z+.04,.009,width-.49,.009,0x927e77)
}
function plant(s,r,z,i){
 const [x,y]=P(s,r,z),c=[0x835344,0x586555,0x445758][i%3]
 tube(x,y,z,.125,.18,.259,c,12)
 tube(x,y,z+.24,.189,.189,.04,tint(c,1.26),12)
 tube(x,y,z+.28,.17,.17,.008,0x4d3b31,12)
 const f=(i%4)*.055+.48
 for(let k=0;k<25;k++){
  const a=k*2.4,d=.095+.23*(k%7)/6,h=f*(1.74-d*2.85)+.059*sin(k+i)
  const v=(t,w,q)=>P(s+d*t*cos(a)-sin(a)*w,r+d*t*sin(a)+cos(a)*w,z+.275+h*t-d*t*t*.55+q)
  bar([s,r,z+.27],[s+d*.55*cos(a),r+d*.55*sin(a),z+.275+h*.55-d*.15],.005,0x4f6132,3)
  const color=[0x466431,0x557b45,0x5b7535,0x78944c][(k+i)%4]
  for(let sign of [-1,1]){
   const leaf=[v(.42,0,0),v(.76,.067*sign,-.038),v(1.24,0,-.048),v(.76,0,.009)]
   face(leaf,color);face(leaf.reverse(),color)
  }
 }
}
function upperGallery(){
 group('集成楼 · 二层外廊水磨石与吸顶灯')
 paving(level,4.76)
 B(89.7,-16.102,level+.138,143.45,.167,.214,0x6d6864)
 // The 2026 examination photo shows a red pipe with hangers and an adjacent conduit.
 B(89.7,-16.016,level+3.27,143.45,.122,.087,0xc6c0ac)
 bar([18,-15.64,7.811],[161.4,-15.64,7.811],.067,0xa6362b,12)
 bar([18,-15.82,7.781],[161.4,-15.82,7.781],.021,0x686865,8)
 for(let s=19.42;s<161;s+=2.87){
  B(s,-15.716,7.722,.045,.393,.035,0x565859)
  for(let r of [-15.89,-15.535])bar([s,r,7.71],[s,r,8.37],.011,0x535252)
  bar([s-.092,-15.64,7.811],[s-.02,-15.64,7.811],.081,0x803533,10)
 }
 for(let i=0;i<piers.length-1;i++){
  let a=piers[i],b=piers[i+1]
  if(b-a<2.9)continue
  const s=(a+b)/2,[x,y]=P(s,-13.72)
  // 2024 返校02，圆形吸顶灯，明线槽在靠教室一侧转至梁下。
  tube(x,y,8.283,.222,.206,.082,0x514b44,24)
  tube(x,y,8.239,.186,.202,.057,0xf6f4e8,24)
  bar([a,-15.93,8.10],[a,-15.93,8.336],.015,0x786f64)
  bar([a+.17,-15.93,8.324],[a+.17,-13.72,8.324],.017,0x857d70)
  bar([a+.17,-13.72,8.324],[s,-13.72,8.324],.017,0x857d70)
 }
 for(let [i,s] of [30.1,38.12,43.35,44,49.2,60.93,68.75,82.49,86.05,94.28,109.5,110.23,123.1,135,146.81].entries()){
  plant(s,-12.05,level+.04,i)
 }
 for(let s of [26.28,43.45,79.16,117.25,137.18]){
  // Light student chairs are against the classroom wall, clear of the passage.
  for(let q of [-1,1]){
   for(let t of [-1,1])bar([s+q*.178,-15.70+t*.185,level+.04],[s+q*.156,-15.70+t*.16,level+.475],.014,0x7e8483)
   bar([s+q*.156,-15.86,level+.45],[s+q*.156,-15.918,level+.856],.015,0x848887)
  }
  B(s,-15.70,level+.47,.399,.386,.037,0xbda06e)
  B(s,-15.913,level+.79,.39,.035,.153,0xc3a575)
 }
}
function arch(s){
 // Elliptical soffit across the gallery. Each side has a shallow contrasting reveal.
 const y=-13.84
 for(let j=0;j<28;j++){
  const v=(k,d,top=false)=>{
   const a=k*pi/28
   return P(s+d,y-2.06*cos(a),top?4.074:2.51+1.22*sin(a))
  }
  for(let d of [-.184,.184]){
   const q=[v(j,d),v(j+1,d),v(j+1,d,true),v(j,d,true)]
   face(d<0?q:q.reverse(),0xebe8e0)
   bar([s+d,y-2.06*cos(j*pi/28),2.533+1.22*sin(j*pi/28)],
       [s+d,y-2.06*cos((j+1)*pi/28),2.533+1.22*sin((j+1)*pi/28)],.021,0xbeb2a0,4)
  }
  face([v(j,-.184),v(j,.184),v(j+1,.184),v(j+1,-.184)],0xd3cfc5)
 }
 for(let r of [-15.929,-11.756])B(s,r,1.28,.368,.233,2.56,white)
}
function longHall(word){
 const grey=0x696c6b
 // Gallery floor, recessed ribs and lights, based on the photograph of the health office.
 group('集成楼 · 一层长廊')
 paving(0,4.78)
 for(const s of [54.32,57.32,65.12,102.32,105.32,113.12])arch(s)
 const span=t4End-18,centre=18+span/2
 B(centre,-14,4.134,span,4.61,.092,white)
 B(centre,-13.40,4.061,span,3.14,.076,0x29231e)
 for(let j=0;j<26;j++)B(centre,-14.88+j*.119,3.99,span,.053,.091,j%3?0x9c6e4d:0x855636)
 for(let j=0;j<24;j++){
  const s=20.47+5.79*j
  for(let r of [-13.75,-13.1]){
   const t=s+(r<-13.5?-.25:.25)
   B(t,r,3.94,.48,.59,.065,0xd2cfca)
   B(t,r,3.902,.43,.537,.021,0xfdf9ea)
  }
 }
 for(let [lo,hi] of [[18.01,80.46],[87.39,161.39]]){
  let u=(lo+hi)*.5,w=hi-lo
  B(u,-16.108,.58,w,.302,1.09,grey)
  B(u,-15.932,1.1,w,.077,.043,white)
  B(u,-15.916,.107,w,.089,.139,0x44423e)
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
   B(s-1.205,-16.03,2.03,.512,.437,.39,white)
   B(s-1.205,-15.794,1.981,.481,.032,.251,0x497493)
   if(i===4)word('卫生保健室',...P(s-1.205,-15.764,1.981),.076,A,white,1.03)
   B(s+.026,-15.71,.063,1.429,.327,.046,0x4b4843)
   B(s-.634,-15.709,1.495,.052,.053,2.792,0x483c36)
   B(s+.634,-15.709,1.495,.052,.053,2.792,0x483c36)
   B(s-.885,-15.895,.399,.288,.061,.114,0x357771)
   B(s-.885,-15.861,.399,.174,.01,.025,0xdbe9e2)
  }
  if(i%2===1){
   B(s+1.76,-16.112,2.19,.683,.232,1.204,0x6b473d)
   B(s+1.76,-15.976,2.19,.613,.065,1.131,0xe3dbbe)
   for(let k=0;k<10;k++)B(s+1.74,-15.935,2.49-k*.044,k%4?.419:.33,.013,.013,0x80775e)
  }
 }
 // Vertical ink panels and small seals. The original calligraphy is illegible.
 const stairPosts=[54.32,57.32,102.32,105.32]
 for(let [j,u] of piers.entries()){
  if(stairPosts.includes(u))continue
  B(u,-11.56,2.026,.594,.741,4.052,0xeeeae5)
  for(let side of [-1,1]){
   const x=u+side*.30
   B(x,-11.56,2.02,.014,.697,3.914,0xf1efeb)
   B(x+side*.009,-11.56,3.89,.009,.618,.013,0x996b5e)
   // Illustrative couplets drawn from the school motto. No attribution to a particular pier.
   const verse=['崇理','尚文','厚德','砺学'][(j+(side>0?2:0))%4]
   for(const [k,ch] of [...verse].entries())
    word(ch,...P(x+side*.016,-11.56,2.86-k*.56),.299,A+side*pi/2,0x403732,1,true)
   B(x+side*.012,-11.707,.851,.012,.072,.082,0xa34635)
   for(let k=0;k<3;k++){
    const p=(dy,z)=>P(x+side*(.014+.003*k),-11.56+dy,z)
    const q=[p(-.32,.067),p(.32,.067),p(.32,.149),p(.13-.16*k,.32+.11*k),p(-.32,.201)]
    face(side<0?q:q.reverse(),[0xcac6bf,0x9b938d,0x635c57][k])
   }
  }
 }
 // Keep movable items away from the main walkway and stair landings.
 for(let [i,u] of pots.entries()){
  const r=-11.98,c=[0x9c5a42,0x8a4f3c][i%2]
  group('集成楼 · 一层长廊')
  B(u,r,.10,.94,.48,.2,0x8d8981)
  B(u,r,.34,.82,.40,.52,c)
  B(u,r,.605,.88,.45,.06,0xb56d52)
  B(u,r,.64,.74,.32,.06,0x4b3c2e)
  for(let t of [-1,1])plant(u+t*.206,r,.445,i+(t+1)/2)
 }
 for(let u of desks){
  group('集成楼 · 一层长廊')
  const r=-12.71,top=.76,wood=0x9a6f4a
  B(u,r,top,1.5,.62,.07,wood)
  B(u,r,top+.05,1.34,.44,.03,0x8a6241)
  for(let k of [-1,1]){
   for(let s of [-1,1])B(u+s*.64,r+k*.24,top/2,.07,.07,top-.07,0x4c453e)
   B(u,r+k*.50,.23,1.34,.30,.04,wood)
   for(let s of [-1,1])B(u+s*.55,r+k*.50,.115,.07,.24,.20,0x4c453e)
  }
 }
}
