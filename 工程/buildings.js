import {boulevard} from './boulevard.js'
import {library} from './library.js'
import calligraphy from './calligraphy.json'
import {spine} from './spine.js'
import {classrooms,entrance} from './classrooms.js'
import {landmarks} from './landmarks.js'
import {pavilion} from './pavilion.js'
import titles from './titles.json'
import {box,beam,face,edges,tube,slab,rod,pi,abs,cos,sin,round,rand,hypot,atan2,min,max,group,unit,pick,mix,sub,add,ring} from './mesh.js'
import {ShapeUtils,Vector2} from 'three'
import site from './terrain.json'
import buildings from '../考据/cad/buildings.json'

const ivory=0xefece1, white=0xfffdf4, stone=0xbab7aa, brick=0xae5941, railing=0x344551, graphite=0x56616a
const glass=[0x456273,0x577787,0x486b79,0x62747a,0x435863,0x53676b],roof=0x879195
const glyphs={}
function word(str,x,y,z,size,angle,colour,spacing=1.15,brush=false){
 const dx=cos(angle),dy=sin(angle)
 Array.from(str).forEach((ch,i)=>{
  const key=(brush?'ink':'')+ch
  let tris=glyphs[key]
  if(!tris){
   tris=[]
   for(const poly of (brush&&calligraphy[ch])||titles[ch]||site.chars[ch]||[]){
    const [outer,...holes]=poly.map(loop=>loop.map(p=>new Vector2(...p)))
    const points=[outer,...holes].flat()
    for(let tri of ShapeUtils.triangulateShape(outer,holes))tris.push(tri.map(j=>points[j]))
   }
   glyphs[key]=tris
  }
  for(let tri of tris)face(tri.map(p=>{
   const u=((i-(str.length-1)/2)*spacing+p.x)*size
   return [x+dx*u,y+dy*u,z+p.y*size]
  }),colour)
 })
}

function arena(o){
 let circle=o.id==='rotunda',p=o.pts,h=o.elev+o.h
 slab(p,.3,h-.58,0xdedfd6)
 for(let [a,b] of edges(p)){
  const {L,B,Q}=frame(a,b)
  if(L<.58)continue
  if(!circle&&L>120){
   // East elevation photographed from the sports field. Clearstory above a recessed colonnade.
   const w=L/17
   B(L/2,.054,8.17,L,.174,15.25,0xedeae1)
   for(let i=0;i<17;i++){
    let u=(i+.5)*w
    for(let z of i?[1.98,6.12,10.22]:[6.12]){
     B(u,.15,z,w-.46,.13,3.26,0x777672)
     for(let k=0;k<8;k++){
      const x=u+((k+.5)/8-.5)*(w-.61)
      Q(x,.232,z,(w-.61)/8-.049,3.07,pick([0x516271,0x435567,0x45596c]))
      Q(x,.244,z+.649,(w-.61)/8,.042,0xb0b5b7)
     }
     B(u,.27,z-1.65,w-.35,.45,.127,white)
    }
   }
   for(let i=0;i<=8;i++){
    let u=(4.5+i)*w
    B(u,2.18,7.47,.26,4.36,.34,white)
    B(u,4.26,3.97,.53,.53,7.14,white)
   }
   B(8.5*w,4.23,7.51,w*8+.54,.57,.48,white)
   B(8.5*w,4.21,7.12,w*8+.54,.3,.14,stone)
   continue
  }
  const bays=max(1,round(L/4.5))
  for(let i=0;i<bays;i++){
   let w=L/bays,u=(i+.5)*w
   Q(u,.052,circle?8.7:8.5,w-.14,circle?15:9,pick(glass))
   B(u-w/2,.18,h*.52,.17,.48,h*.94,ivory)
  }
  for(let z of (circle?[4.8,8.6,12.4,16.4]:[5,11.3,13.1]))B(L/2,.11,z,L+.04,.28,.32,ivory)
  B(L/2,.1,h-.5,L+.18,.78,1.14,white)
 }
 if(circle){
  tube(-57.34,76.76,h-.6,13.1,12.96,.68,ivory,64)
  tube(-57.34,76.76,h+.08,12.3,8.9,.94,0xb7c7c9,64)
  tube(-57.34,76.76,h+1.02,6.15,5.78,.36,0x84a5b2,48)
  for(let i=0;i<10;i++){
   const a=i*2*pi/10
   rod([-57.34+6.1*cos(a),76.76+6.1*sin(a),h+1.35],[-57.34+.6*cos(a),76.76+.6*sin(a),h+2.45],.075,0xd8dad6,5)
  }
  tube(-57.34,76.76,h+2.42,.52,.34,.22,0xc7cbc8,12)
  tube(-57.34,76.76,4.65,15.5,15.5,.38,ivory,52)
 }else{
  const SF=frame([-46.565,70.115],[-31.768,68.473])
  word('风雨馆',...SF.P(SF.L*.56,.52,15.16),.82,SF.A,0x24406b)
  // 2015 exterior and 2024 interior photographs: a long hall under a shallow
  // vaulted metal roof, ridge running north-south, fading to the eaves at both ends.
  const eave=h-.02,ridge=h+2.95,xr=-62,y0=68.3,y1=205.0,rows=46,cols=16
  const extent=y=>{
   let lo=Infinity,hi=-Infinity
   for(let [a,b] of edges(p)){
    if((a[1]>y)!==(b[1]>y)){
     const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])
     if(x<lo)lo=x
     if(x>hi)hi=x
    }
   }
   return [lo,hi]
  }
  const grid=[]
  for(let i=0;i<=rows;i++){
   const y=y0+(y1-y0)*i/rows
   let [lo,hi]=extent(y)
   if(!Number.isFinite(lo)){lo=hi=xr}
   const rx=min(hi,max(lo,xr)),hw=max(rx-lo,hi-rx,1),lift=(ridge-eave)*max(0,min(1,(hi-lo)/50))
   const row=[]
   for(let j=0;j<=cols;j++){
    const x=lo+(hi-lo)*j/cols,t=(x-rx)/hw
    row.push([x,y,eave+lift*(1-t*t)])
   }
   grid.push(row)
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j]
   face([a,b,c,d],(i+j)%2?0xebe9df:0xe5e2d7)
  }
  for(let i=1;i<rows;i++){
   const row=grid[i]
   for(let j=0;j<cols;j++)rod(row[j],row[j+1],.045,0xd2cfc3,4)
  }
 }
}
// 2026 site plan JMD 1963 (north-west circular gatehouse) and 199F–1A15 (south-west gatehouse).
function gate(o){
 const {id,pts:p,h,elev:z}=o
 group(o.name)
 if(id==='gateN'){
  const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length
  const R=Math.min(...p.map(q=>hypot(q[0]-cx,q[1]-cy)))+.14
  tube(cx,cy,z-1.2,R+.24,R+.24,h+.64,0xbcb8ab,40)
  tube(cx,cy,z+.62,R+.02,R+.02,h-.62,0xe7e3d7,40)
  tube(cx,cy,z+1.12,R+.055,R+.055,1.6,0x4a6573,40)
  tube(cx,cy,z+2.70,R+.07,R+.07,.2,0xdad7cc,40)
  for(let i=0;i<24;i++){
   const a=i*2*pi/24+pi/24
   box(cx+(R+.10)*cos(a),cy+(R+.10)*sin(a),z+2.06,.12,.16,1.72,ivory,a+pi/2)
  }
  const door=.26,w=1.36
  box(cx+(R+.07)*cos(door),cy+(R+.07)*sin(door),z+1.2,w,.10,2.34,0xbfc2b6,door+pi/2)
  box(cx+(R+.11)*cos(door),cy+(R+.11)*sin(door),z+1.2,w-.18,.05,2.16,0x354750,door+pi/2)
  for(let s of [-1,0,1])box(cx+(R+.14)*cos(door)+s*.32*sin(door),cy+(R+.14)*sin(door)-s*.32*cos(door),z+1.2,.045,.05,2.18,0x9aa3a0,door+pi/2)
  for(let s of [-1,1]){
   const a=door+s*w/R/2
   box(cx+(R+.15)*cos(a),cy+(R+.15)*sin(a),z+1.2,.14,.12,2.44,ivory,a+pi/2)
  }
  tube(cx,cy,z+h-.34,R+.42,R+.42,.36,white,40)
  tube(cx,cy,z+h+.02,R+.68,R+.52,.22,roof,40)
  tube(cx,cy,z+h+.24,R+.7,R+.64,.07,white,40)
  return
 }
 const ht=z+h,bg=0xe6e2d6
 slab(p,z-1.35,ht,bg,roof)
 for(let [i,[a,b]] of edges(p).entries()){
  const F=frame(a,b),{L,A,P,B,Q}=F
  if(L<.12)continue
  B(L/2,-.084,ht+.44,L+.07,.255,.93,ivory)
  B(L/2,-.087,ht+.91,L+.12,.35,.105,white)
  if(L<2.4)continue
  const low=z+1.05,high=z+3.02
  B(L/2,0,ht-.07,L+.3,.5,.25,white)
  Q(L/2,.034,(low+high)/2,L-.52,high-low,0x445d6f)
  const n=max(2,round((L-.52)/1.15))
  for(let k=0;k<=n;k++)Q(L/2-(L-.52)/2+(L-.52)*k/n,.07,(low+high)/2,.09,high-low+.06,0xd9d8cf)
  B(L/2,.06,low-.07,L-.44,.2,.1,white)
  B(L/2,.06,high+.07,L-.44,.2,.1,white)
  for(let m=0;m<4;m++)Q(L/2-(L-.52)/2+(L-.52)*(m+.5)/4,.048,(low+high)/2+.3,(L-.52)/4-.1,.5,0x6d8a98)
  if(i===2){
   const u=L*.5
   B(u,.095,z+1.2,1.32,.08,2.4,0x3d4a4f)
   B(u,.125,z+1.14,1.2,.06,2.2,0x34464f)
   B(u,.16,z+1.14,.045,.05,2.2,0xc5c9be)
  }
 }
}
// 知行楼屋面：西端天文台穹顶与条形采光带（z19 卫星图与校方宣传照）。
function labTop(){
 const ht=20.4,cx=10.5,cy=-192.3
 tube(cx,cy,ht-.06,2.32,2.32,.5,0xdfe2de,20)
 for(const [k,r] of [[0,2.24],[1,1.95],[2,1.55],[3,1.05],[4,.52]])tube(cx,cy,ht+.44+k*.3,r,r+.03,.31,k%2?0xeef0ec:0xd8dcd8,20)
 tube(cx,cy,ht+1.9,.24,.12,.22,0x9aa3a3,10)
 for(const [x0,x1,y] of [[14,41,-195.7],[14,39.5,-193.9],[15,41,-192.1],[17,36,-187.3],[15.5,33,-185.3],[18,37,-183.3]])
  box((x0+x1)/2,y,ht+.13,x1-x0,1.45,.32,0xe7e9e4)
}
export function architecture(){
 let hallPlan=null
 for(let o of buildings){
  if(o.cat==='gate'){gate(o);continue}
  if(o.id==='hall'){hallPlan=o;continue}
  group(o.name)
  if(o.cat==='teaching'){classrooms(o,frame,word);if(o.id==='lab')labTop()}
  else if(o.cat==='spine')spine(o,frame,word)
  else if(o.cat==='bridge')links(o)
  else if(o.cat==='gym')arena(o)
  else walls(o)
 }
 library(frame,word,hallPlan);landmarks(word);pavilion(word);boulevard(word)
}

// Edge-local coordinates. Positive depth points outward from a counter-clockwise plan.
function frame(a,b){
 const [dx,dy]=sub(b,a),L=hypot(dx,dy),A=atan2(dy,dx),X=dx/L,Y=dy/L
 const P=(u,d=0,z)=>[a[0]+u*X+d*Y,a[1]+u*Y-d*X,...(z===undefined?[]:[z])]
 const B=(u,d,z,w,t,h,c)=>box(...P(u,d),z,w,t,h,c,A)
 const Q=(u,d,z,w,h,c)=>face([P(u-w/2,d,z-h/2),P(u+w/2,d,z-h/2),P(u+w/2,d,z+h/2),P(u-w/2,d,z+h/2)],c)
 return {L,A,X,Y,P,B,Q}
}
function walls(o){
 let {pts:p,floors:f,h,elev:z,cat:k,id}=o
 const isDorm=k==='dorm',isLib=k==='library',isFood=k==='canteen',isArt=k==='art'
 const ht=z+h, bg=isFood?0xc3cbb6:isDorm?0xe9e4cf:isLib?0xe5e2d7:0xe6e2d6
 const levels=isFood?[0,4.2,8.1,12.6]:Array.from({length:f+1},(_,j)=>j*h/f)
 let base=z-1.35
 if(isDorm&&[2,3,5,6].includes(+id[1]))base=z-2.5
 // 思源楼改造图：西区为原砖红色面砖屋面，东区为浅灰屋面（卫星图可见成排集热板）。
  const roofC=isFood&&id==='food2'?0x9b5c4c:isFood?0xa7aca5:isDorm?0xbcbcb0:roof
 slab(p,base,ht,bg,roofC)
 for(let [a,b] of edges(p)){
  let F=frame(a,b),{L,A,X,Y,P,B,Q}=F
  if(L<.12)continue
  B(L/2,-.084,ht+.44,L+.07,.255,.93,ivory)
  B(L/2,-.087,ht+.91,L+.12,.35,.105,white)
  if(L<2)continue
  const long=L>24
  // 公寓山墙端：实墙、成组带形窗、角部开敞阳台和楼名牌（据 20/21 号实拍）。
  if(isDorm&&((X>.45&&X<.97&&Y>.3&&Y<.75&&L>11)||(X<.05&&X>-.05&&Y<-.95&&L>7&&L<12))){
   const fh=h/f, w=Math.min(2,L*.16), uu=L*.82
   for(let j=2;j<f;j++){
    const mid=z+levels[j]+1.95
    B(L*.36,.035,mid,L*.36,2.05,1.12,0x707a76)
    Q(L*.36,.085,mid,L*.36-.16,.96,pick([0x5a727c,0x4d6670,0x44596a]))
    Q(L*.36,.105,mid,.07,.98,0xc0c3bb)
   }
   for(let j=1;j<f;j++){
    const floor=z+levels[j]
    Q(uu,.04,floor+1.62,w,fh-.56,0x2e3d45)
    B(uu,.1,floor+1.1,w+.12,.09,.08,railing)
    B(uu,.1,floor+.85,w+.12,.052,.045,railing)
    for(let k=0;k<6;k++)Q(uu-w/2+(k+.5)*w/6,.08,floor+.95,.032,.34,railing)
   }
   for(const s of [-1,1])B(uu+s*(w/2+.17),.09,z+h/2,.34,.36,h,ivory)
   Q(L*.36,.06,z+1.42,2.1,2.72,0x3d4f55)
   ;[...o.name.slice(0,3)].forEach((t,i)=>word(t,...P(L*.36+(i-1)*.88,.11),ht-.42,.7,A,0x3d4444,1.2))
   const bw=Math.min(5.4,L*.36), bz=z+levels[3]+.7
   B(L*.36,.06,bz,bw+.24,.1,1.56,0x8c9894)
   B(L*.36,.095,bz,bw,.13,1.36,0xe3e9e6)
   word('崇理尚文厚德砺学',...P(L*.36,.17),bz+.32,.22,A,0x2e6f86,1.06)
   word('浙江省开化中学',...P(L*.36,.17),bz-.04,.205,A,0x3e8a6c,1.1)
   B(L*.36,.17,bz-.48,bw*.88,.03,.075,0x5aa08f)
   continue
  }
  let balcony=isDorm&&X>.55&&L>10
  const gallery=(isDorm&&X<-.72&&long)||(isFood&&X<-.72&&L>28)
  let depth=gallery?1.68:balcony?1.42:.26
  const n=max(1,round((L-.22)/(gallery&&isDorm?7.2:isDorm?3.6:isFood?4.2:4)))
  const width=(L-.26)/n
  B(L/2,0,ht-.07,L+.35,depth*2+.18,.27,white)
  if(L<2.85&&!isLib)continue
  for(let j=0;j<f;j++){
   let floor=z+levels[j],fh=levels[j+1]-levels[j],wc=floor+fh*.535,wh=min(2.53,fh*.62)
   if(j>0)B(L/2,depth/2,floor-.12,L+.04,depth+.16,.29,white)
   if(j>0&&(gallery||balcony)){
    B(L/2,depth+.01,floor+1.065,L,.092,.082,railing)
    B(L/2,depth+.01,floor+.83,L,.052,.043,railing)
    B(L/2,depth+.01,floor+.286,L,.058,.054,railing)
    B(L/2,depth+.02,floor+.11,L,.155,.22,ivory)
    for(let x=.13;x<L;x+=.207){
     const post=.033
     Q(x,depth+.025,floor+.646,post,.828,railing)
    }
   }
   for(let i=0;i<n;i++){
    const u=.13+width*(i+.5),w=width*(balcony?.74:gallery?.84:isDorm?.7:isFood?.92:.8)
    let door=j===0&&(i===Math.floor(n/2))&&L>10||balcony
    let mid=door?floor+fh*.385:wc,hh=door?fh*.765:wh
    Q(u,.031,mid,w+.10,hh+.12,railing)
    const panes=width>5.5?4:w>2.8?3:2
    for(let m=0;m<panes;m++){
     let t=u+w*((m+.5)/panes-.5)
     Q(t,.052,mid,w/panes-.072,hh-.064,pick(glass))
     Q(t,.061,mid+hh*.372,w/panes-.071,hh*.204,0x88a5af)
     if(m>0)Q(t-w/panes/2,.069,mid,.058,hh,0xaab4b0)
    }
    Q(u,.077,mid+hh*.255,w,.065,0xc5c9bf)
    if(door){
     B(u,.088,mid,.075,.12,hh,0xc0c9c6)
     if(j===0){
      B(u+.18,.154,floor+1.05,.043,.065,.58,0xdddcd0)
      B(u-.18,.154,floor+1.05,.043,.065,.58,0xdddcd0)
      Q(u,.09,floor+.18,w,.29,0x728384)
     }
    }
    if(!door)B(u,.095,mid-hh/2-.055,w+.18,.23,.13,0xe9e6d8)
    if(balcony){
     B(u,depth/2,floor-.024,width,depth,.19,white)
     B(u-width/2,depth/2,floor+fh/2,.16,depth,fh,ivory)
     B(u+width*.36,depth*.53,floor+fh/2,.18,depth*.9,fh,0xd0cebd)
     // 公寓南立面东段密排白色竖向格栅（实拍 20/21 号）。
     if(isDorm&&L>30&&i>=Math.floor(n*.42))
      for(let k=0;k<7;k++)B(u-width*.43+k*width*.86/6,depth+.09,floor+fh*.5+.03,.085,.3,fh-.34,ivory)
    }
   }
  }
  if(isFood&&L>14&&!gallery){
   // 思源楼改造图：浅墨绿色墙面之间夹砖红色面砖壁柱。
   for(let i=0;i<=n;i+=2)B(.13+width*i,.03,z+(ht-z)/2,.58,.28,ht-z,0xa55843)
  }
  if((isDorm||isFood)&&L>14){
   for(let u of [1.04,L-1.04,...(L>48?[L*.498]:[])]){
    const d=depth+.2
    rod(P(u,d,z+.38),P(u,d,ht+.26),.074,0xd4d2c5,8)
    rod(P(u,d,z+.38),P(u,d+.17,z+.17),.079,0xc6c4bb,8)
    for(let dh of levels.slice(0,-1))B(u,d,z+dh+1.35,.17,.17,.04,0x8b8c84)
   }
  }
  if(long||gallery||balcony){
   for(let i=0;i<=n;i++){
    const u=.13+width*i,t=gallery?.43:balcony?.21:.29
    B(u,depth-.1,z+h/2,t,balcony?.28:gallery?.5:.25,h,ivory)
   }
   if(isDorm&&balcony&&L>31){
    if(base<z-2)for(let i=0;i<n;i++)Q((i+.5)*L/n,.06,z-1.18,L/n-.39,2.07,0x4b5758)
    if(id==='d2'||id==='d5'){
     // 屋面白色开敞构架（实拍 21 号图远处屋顶）。
     const a=L*.3,b=L*.6,d0=-2.6,d1=-7.4,top=ht+2.3
     for(const u of [a,b])for(const d of [d0,d1])B(u,d,ht+1.15,.36,.36,2.3,ivory)
     for(const d of [d0,d1])B((a+b)/2,d,top+.15,b-a+.7,.34,.3,ivory)
     for(const u of [a,b])B(u,(d0+d1)/2,top+.36,.34,d0-d1+.7,.26,white)
     for(let k=1;k<5;k++)B(a+(b-a)*k/5,(d0+d1)/2,top+.12,.2,d0-d1,.2,ivory)
    }
   }
   if(isArt&&X>.56&&L>46){
    for(let dh of [0,1.13])rod(P(1,1.6,z+dh),P(L-1,1.6,z+4.95+dh),dh?.067:.26,dh?railing:stone)
    for(let i=0;i<46;i++)B(1+i*(L-2)/46,1,z+4.95*i/46,(L-2)/46,2,.23,ivory)
   }
  }
  if(id==='art'&&X>.67&&L>30){
    const u=width*.56+.13,plate=width*.96
    B(u,.47,ht-3.65,plate,.38,9.12,0x99634e)
    ;[...o.name.slice(0,3)].forEach((t,i)=>word(t,...P(u,.68),ht-1.12-i*2.38,1.53,A,0xfff2cd))
    B(L/2,1.27,z+3.55,min(L*.36,10),3,.27,ivory)
    for(let r=0;r<3;r++)B(L/2,2-r*.23,z+.05+r*.105,9-r*.18,4-r*.46,.13,stone)
  }
  if(isFood&&id==='food3'&&X>.95&&L>29){
   // 南立面入口挑檐与台阶（改造图）。原竖幅红底楼名在实拍与图纸中均无依据，予以移除。
   B(L/2,1.27,z+3.55,min(L*.3,9),3,.27,ivory)
   for(let r=0;r<3;r++)B(L/2,2-r*.23,z+.05+r*.105,8-r*.18,4-r*.46,.13,stone)
  }
 }
 if(k==='teacher'){
   for(let i=0;i<3;i++){
    box(176+18*i,-129,ht+1.32,5,5.25,2.64,0xdad9cb)
    box(176+18*i,-129,ht+2.69,5.52,5.74,.24,ivory)
   }
 }
 if(k==='library'&&id==='lib5'){
  box(-147,-10,ht+1.9,8.7,5.6,3.8,0xd9d8cd,.12)
  box(-147,-10,ht+3.89,9,6,.21,ivory,.12)
 }
 // 思源楼屋面（z19 卫星图）：西区北翼条带为蓝色/砖红色彩钢屋面；
 // 东区为成排白色彩光板/集热板，中部与东端留有检修通道和露台。
 if(isFood&&id==='food2'){
  box(69.2,30.35,ht+.12,15.6,6.0,.24,0x3c6db0)
  box(66.6,30.35,ht+.25,5.4,3.6,.08,0x6c9fd6)
  box(79.4,30.35,ht+.12,3.9,6.0,.24,0x9b5c4c)
  box(69.2,27.45,ht+.16,15.8,.22,.3,0x2f5c9a)
  box(79.4,27.45,ht+.14,4.1,.2,.26,0x8a4f41)
 }
 if(isFood&&id==='food3'){
  const rows=14,y0=-8.9,pitch=2.52
  for(let i=0;i<rows;i++){
   const y=y0+i*pitch
   // 西列
   for(const [x0,x1] of (i>=8&&i<=10?[[76.6,84.3]]:[[61.4,84.3]])){
    box((x0+x1)/2,y,ht+.2,x1-x0,1.4,.36,0xe8e9e1)
    box((x0+x1)/2,y-.82,ht+.06,x1-x0,.72,.1,0x5c6461)
   }
   // 东列（北端为屋面露台，不设板列）
   if(i>=10)continue
   for(const [x0,x1] of [[86.6,90.4],[92.3,104.1]]){
    box((x0+x1)/2,y,ht+.2,x1-x0,1.4,.36,0xe8e9e1)
    box((x0+x1)/2,y-.82,ht+.06,x1-x0,.72,.1,0x5c6461)
   }
  }
  box(97.2,22.2,ht+.05,13.2,7.6,.1,0xc4c6bd)
 }
}
function links(o){
 const {pts:p,id}=o
 if(id==='SE')return entrance(o,frame,word)
 slab(p,4.49,4.80,ivory,0xb2b4af)
 for(let [a,b] of edges(p)){
  let {B,L}=frame(a,b)
  if(L<6)continue
  for(let j=0;j<=3;j++){
   B(.23+(L-.46)*j/3,-.24,2.2,.46,.46,4.5,ivory)
   B(.23+(L-.46)*j/3,-.24,.23,.51,.51,.48,stone)
  }
  B(L/2,-.13,4.38,L,.28,.31,white)
  B(L/2,-.06,4.91,L,.14,.24,ivory)
 }
}
