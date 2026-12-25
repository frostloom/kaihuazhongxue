import {group,copy,face,slab,beam,tube,rod,box,add,mix,tint,pi,sin,cos,abs,max,hypot,atan2,round,unit,sub,cross} from './mesh.js'
import {ground} from './height.js'

// 图书馆一、二层平面及东立面；t 由北向南，r 从崇化广场向馆内增大。
const P=(t,r)=>[-75.6-r*cos(t),-3.25-r*sin(t)]
const pt=(t,r,z)=>[...P(t,r),z]
const floor=.70, upper=floor+4.75
const ivory=0xe3dfd2,white=0xf4f1e7,concrete=0xc1bfb3,metal=0xabb4b2,iron=0x343e44
const levels=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
function band(a,b,ri,ro,z0,z1,c,top=c,n=Math.ceil((b-a)*38)){
 const angles=levels(a,b,n)
 const edge=r=>angles.map(t=>P(t,typeof r==='function'?r(t):r))
 slab([...edge(ri),...edge(ro).reverse()],z0,z1,c,top)
}
// 在两条径线上放样斜板，供副梯、坡道及外侧混凝土栏板共用。
function slope(a,b,r,s,w,z,v,h,c,top=c){
 const p=[pt(a,r,z),pt(a,r+w,z),pt(b,s+w,v),pt(b,s,v)]
 const q=p.map(x=>add(x,[0,0,-h]))
 face(p,top)
 for(let j=0;j<4;j++){
  const k=(j+1)%4
  face([q[j],q[k],p[k],p[j]],c)
 }
 face(q.reverse(),c)
}

function steps(){
 group('崇文馆 · 广场弧形石阶与坡道')
 // 平面 270D5、270D8、270CD 的外缘由三段圆弧组成。
 const curve=t=>{
  const [x,y,c,branch]=t<.1446?[53.6618,-1.3921,-2671.19593,-1]:t<.5171?[19.3636,11.4729,-.4587,1]:[3.7425,1.4228,1668.68034,1]
  const p=x*cos(t)+y*sin(t)
  return p+branch*Math.sqrt(max(0,p*p+c))
 }
 band(-.28,.868,curve,49,-.52,floor,0x987d70,0xc1aa98,96)
 for(let j=0;j<6;j++){
  const z=floor-(5-j)*.15,r=t=>curve(t)-(6-j)*.3
  band(-.28,.868,r,t=>r(t)+.32,z-.39,z-.038,0x90685d,0xb18f7d,96)
  band(-.28,.868,t=>r(t)-.023,t=>r(t)+.301,z-.042,z,0xbf9b85,0xbd9b8a,96)
  for(let i=0;i<96;i++){
   const a=-.28+1.148*(i+.013)/96,b=-.28+1.148*(i+.987)/96
   const c=tint(0xc2a08e,1+.055*sin(i*23+j*13))
   face([pt(a,r(a)+.009,z+.003),pt(a,r(a)+.288,z+.003),pt(b,r(b)+.288,z+.003),pt(b,r(b)+.009,z+.003)],c)
  }
 }
 // 1:12 南坡道中部带缓冲平台。
 for(const [a,b,z,v] of [[.868,.998,floor,.30],[.998,1.027,.3,.3],[1.027,1.137,.3,-.105]]){
  const n=Math.ceil((b-a)*43)
  for(let i=0;i<n;i++){
   const t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n,r=44.5-2.5*(t-.868),s=44.5-2.5*(u-.868)
   const h=z+(v-z)*i/n,k=z+(v-z)*(i+1)/n
   slope(t,u,r,s,1.42,h,k,1.25,0xbfa797,0xc7b9a6)
   for(const d of [.035,1.385]){
    tube(...P(t,r+d),h,.027,.027,.92,metal,6)
    for(const f of [.67,.92])rod(pt(t,r+d,h+f),pt(u,s+d,k+f),.031,metal)
   }
  }
 }
 // 铺装随校内既有地形起伏，接至旗台外侧。
 group('崇化广场 · 馆前铺地','paving')
 const tile=(t,r)=>{const [x,y]=P(t,r);return [x,y,ground(x,y)+.044]}
 for(let i=0;i<64;i++){
  const a=-.233+i*.015,b=a+.015
  for(let j=0;j<15;j++){
   const r=26+j*1.31,s=r+1.31
   if(r>curve(a)-1.65)break
   face([tile(a,r),tile(a,s),tile(b,s),tile(b,r)],tint(j===8?0x99988c:0xc6c2b9,.99+.033*sin(51*i+91*j)))
  }
 }
}

function gallery(){
 group('崇文馆 · 三跑弧形副梯与二层外廊')
 const R=t=>44.75-2.19*(t-.34)**2
 const base=ground(...P(-.426,45))+.035, rise=(upper-base)/37
 // 图纸 28562–2856E、286B3–286BF、286C0–286CA。两道休息平台。
 const sections=[[-.426,-.344,13],[-.344,-.296,0],[-.296,-.214,13],[-.214,-.166,0],[-.166,-.092,11],[-.092,1.034,0]]
 let h=base
 for(const [start,end,count] of sections){
  const gallery=start===-.092,n=count||Math.ceil((end-start)*40)
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n,r=R(a),s=R(b)
   const z=h+(count?rise:0)
   const w=gallery?4.55:2.76
   slope(a,b,r+.06,s+.06,w,h-.05,z-.05,.24,concrete)
   slope(a,b,r+.06,s+.06,w,z,z,count?.235:.09,0xb9ac99,0xc5bcb0)
   for(const d of gallery?[0]:[0,2.71]){
    slope(a,b,r+d,s+d,.17,h+.92,z+.92,1.49,ivory)
    slope(a,b,r+d-.015,s+d-.015,.2,h+.97,z+.97,.055,0xbebdb0)
    rod(pt(a,r+d+.08,h+1.18),pt(b,s+d+.08,z+1.18),.035,metal,8)
    if(!count||i%3===0)tube(...P(a,r+d+.08),h+.94,.022,.022,.24,metal,6)
   }
   // 可研实拍栏板滴水沿和风化色差。
   for(let j=0;j<5;j++){
    const u=(j+.19+.14*sin(i+j*7))/5,k=.013+.075*abs(sin(i*2.43+j*7)),w=.17+.81*abs(sin(i*1.1+j*5))
    const p=x=>mix(pt(a,r-.006,h+.915),pt(b,s-.006,z+.915),x)
    const l=p(u),m=p(u+k)
    face([l,m,add(m,[0,0,-w*.67]),add(l,[0,0,-w])],[0xbab9ab,0xadad9f,ivory,ivory])
   }
   h=z
  }
 }
 // 两个平台下方的支承墙，与主楼之间的通道保持敞开。
 for(const t of [-.319,-.19]){const z=base+(t<-.3?13:26)*rise-.28;beam(P(t,R(t)+.16),P(t,R(t)+2.75),(z-.4)/2,.32,z+.4,ivory)}
}

// 入口、阅览室与上层转角窗。玻璃按窗扇分格，门扇内退，窗帘只覆盖实拍可见的几跨。
function glazing(F,z,h,panes,curtain=false,entry=false){
 const {P,B,Q,L}=F,step=L/panes
 B(L/2,.062,z+h/2,L,.129,h,iron)
 if(!entry)B(L/2,.132,z-.075,L+.14,.24,.15,0xd6d3c5)
 for(let i=0;i<panes;i++){
  const u=(i+.5)*step,w=step-.077
  const color=tint(entry?0x2c414d:0x47606d,.88+.13*cos(i*29+z*3))
  const top=tint(color,1.34)
  face([P(u-w/2,.14,z+.04),P(u+w/2,.14,z+.04),P(u+w/2,.14,z+h-.04),P(u-w/2,.14,z+h-.04)],[color,color,top,top])
  if(curtain){
   for(let j=0;j<8;j++)Q(u+w*((j+.5)/8-.5),.151,z+.41*h,w/8+.001,.77*h,tint(0xbdb3a3,.94+.1*cos(j*2.3+i)))
  }else if(i%3===1)Q(u-.28*w,.151,z+h/2,.035,h-.17,tint(top,1.15))
  if(i>0)B(i*step,.169,z+h/2,.057,.082,h,iron)
  if(entry){
   const x=u+(i%2?-.34:.34)*step
   tube(...P(x,.288),z+.8,.022,.022,.78,metal,8)
   for(const y of [.87,1.5])rod(P(x,.163,z+y),P(x,.288,z+y),.017,metal)
   Q(u,.162,z+.15,w,.17,0x76878a)
  }
 }
 for(const f of (entry?[.84]:[.3,.77]))B(L/2,.168,z+h*f,L,.09,.058,iron)
}

function frontage(frame,word){
 group('崇文馆 · 玻璃门厅和阅览室')
 const F=(a,b,r=46.24)=>frame(P(b,r),P(a,r))
 // 新表皮与总图三段馆体搭接，.256 至 .420 为贯通的底层廊道。
 for(const [a,b,r,z] of [[-.324,-.134,47.03,13.91],[-.134,.054,46.64,17.82],[.054,.256,46.24,21.71],[.42,1.011,46.97,15.33]]){
  band(a,b,r,48.72,-.39,z,ivory,0xb8b7ad)
  band(a,b,r-.085,48.7,z,z+.087,white)
  for(let h of [5.42,9.64,13.79,17.88])if(h<z-.4)band(a,b,r-.021,r+.04,h,h+.024,0xa6a797)
 }
 // 2层廊桥跨过门洞，上方不封实。
 band(.255,.421,46.91,53.7,5.05,5.418,concrete)
 for(const t of [.266,.409])beam(P(t,46.88),P(t,53.7),5.043,.36,.44,ivory)
 for(const [a,b,r,panes,curtain] of [[-.086,-.015,46.59,4,false],[.086,.152,46.21,3,false],[.163,.249,46.21,5,true],[.449,.534,46.94,4,true],[.665,.744,46.94,4,false],[.752,.825,46.94,4,false],[.842,.92,46.94,4,true]]){
  glazing(F(a,b,r),floor+.065,4.12,panes,curtain)
  glazing(F(a,b,r),upper+.145,3.66,panes)
 }
 for(const [a,b,r,main] of [[-.009,.079,46.11,true],[.559,.641,46.81,false]]){
  const f=F(a,b,r),{B,P,L,A}=f
  B(L/2,-.17,2.9,L+.35,.47,4.43,ivory)
  for(const u of [-.17,L+.17])B(u,.134,2.82,.34,.47,4.31,0xd3cdb9)
  B(L/2,.18,floor+3.48,L,.45,1.35,0xe1dbcb)
  B(L/2,.28,floor+.034,L+.37,.62,.067,0xb7b3a7)
  glazing(f,floor+.056,2.76,4,false,true)
  if(main)word('图书馆',...P(L/2,.43),floor+3.44,.5,A,0x313539,1.6)
 }
 glazing(F(-.007,.048,46.60),upper+.145,3.66,3)
 glazing(F(.059,.141,46.207),upper+.145,3.66,4)
 for(const [a,b,r,n] of [[.059,.115,46.20,3],[-.13,-.069,46.60,2],[-.316,-.274,46.99,1]]){
  for(let j=0;j<n;j++){
   const z=10.05+j*3.95,f=F(a,b,r),{L,B}=f
   glazing(f,z,3.32,3,j===1&&a<0)
   for(let i=0;i<=20;i++)B(i*L/20,.24,z+.4,.022,.032,.8,iron)
   B(L/2,.24,z+.803,L,.046,.045,iron)
  }
 }
 word('崇文馆',...P(.195,46.155),20.14,.95,pi/2+.195,0x3a3e42,1.42)
}

function colonnade(frame,word){
 group('崇文馆 · 圆柱和放射梁')
 const columns=[-.307,-.113,.078,.268,.457,.648,.839,1.032]
 for(let t of columns){
  const p=P(t,42),z=t>-.14&&t<.14?floor:ground(...p)
  tube(...p,z-.14,.416,.416,.24,0x978f84,20)
  tube(...p,z+.1,.362,.362,.38,0xc4bdb0,20)
  tube(...p,z+.48,.34,.302,9.06-z,white,20)
  for(let h of [2.68,5.0,7.43,9.28]){
   const r=.35-.004*h
   tube(...p,h,r,r,.03,0xa09f97,20)
  }
  tube(...p,9.39,.365,.365,.18,ivory,20)
 }
 for(let i=0;i<=14;i++){
  const t=i%2?(columns[(i-1)/2]+columns[(i+1)/2])/2:columns[i/2]
  beam(P(t,41.83),P(t,47.64),9.49,i%2?.32:.52,.61,ivory)
 }
 band(-.311,1.035,46.35,47.2,9.17,9.79,ivory)
 // 实拍可见的分格铝单板及红色书法字。
 group('崇文馆 · 弧形标语墙')
 const mid=.3625, pitch=.0415,r=41.54
 band(mid-pitch*17.5,mid+pitch*17.5,r,42.34,8.91,11.16,0x7d8585,0xc3c7c4)
 band(mid-pitch*17.5,mid+pitch*17.5,r-.11,42.4,11.16,11.25,white)
 for(let i=-17;i<=17;i++){
  const t=mid+i*pitch,f=frame(P(t+pitch/2,r),P(t-pitch/2,r))
  for(const [j,z,h] of [[0,9.102,.36],[1,10.034,1.467],[2,10.971,.364]]){
   f.B(f.L/2,.019,z,f.L-.017,.106,h,tint(0xe8e9e4,.992+.021*sin(i*45+j*23)))
  }
  f.B(f.L/2,.035,8.901,f.L,.186,.06,0xb4b5ae)
 }
 const motto='今天我以开中为荣明天开中以我为荣'
 Array.from(motto).forEach((ch,i)=>{
  const t=mid+(8-i-(i>=8?1:0))*pitch*2
  word(ch,...P(t,r-.119),10.03,1.42,pi/2+t,0xa42523,1.15,true)
 })
 // 可研照片可辨圆形双圈，内部图案未核清。
 for(const [d,radius,c] of [[.08,.675,iron],[.103,.653,white],[.114,.529,iron],[.126,.501,white]]){
  rod(pt(mid,r-d,10.04),pt(mid,r-d-.012,10.04),radius,c,40)
 }
}

function cycad(x,y,z,s){
 const pot=0x62483b
 const part=(base,r1,r2,h,c)=>tube(x,y,z+s*base,s*r1,s*r2,s*h,c,14)
 part(0,.26,.27,.11,0x4e3d36)
 part(.11,.25,.393,.49,pot)
 part(.59,.415,.42,.07,0x876654)
 part(.657,.38,.38,.014,0x382e25)
 part(.66,.085,.127,.29,0x625038)
 for(let i=0;i<21;i++){
  const t=i*2.39996+x,u=cos(t),v=sin(t),spread=.49+.37*sin(i*35)**2,rise=.28+.56*cos(i*2)**2
  const axis=k=>[x+s*spread*k*u,y+s*spread*k*v,z+s*(.92+rise*k+.27*sin(k*pi)-.35*k*k)]
  const c=tint(0x537734,.9+.27*sin(i*73))
  const leaf=p=>{face(p,c);face(p.reverse(),tint(c,.75))}
  for(let j=0;j<3;j++){
   const a=axis(j/3),b=axis((j+1)/3),w=.016*s
   leaf([add(a,[-v*w,u*w,0]),add(a,[v*w,-u*w,0]),b])
  }
  for(let j=1;j<=11;j++){
   const k=j/12,a=axis(k),b=axis(k+.069),w=.16*s*sin(k*pi)
   for(const m of [-1,1])leaf([a,b,add(b,[(u*.41-m*v)*w,(v*.41+m*u)*w,-w*.34])])
  }
 }
}
function chair(warm){
 // 共享椅架，局部正 Y 指向靠背。两档绒面色将相邻排分开。
 const g=group('崇文馆 · 报告厅座椅 · '+(warm?'朱红':'枣红'))
 const velvet=warm?0xa14440:0x97393b,wood=0x875639,frame=0x352e2b
 box(0,.017,.023,.37,.304,.045,frame)
 box(0,.027,.197,.109,.15,.343,frame)
 box(0,0,.338,.427,.34,.051,0x554037)
 // 弧顶软垫和弯曲的木背板。
 const back=(x,h,y)=>[x,.208+.102*(h-.40)-.64*x*x+y,h]
 for(let i=-4;i<4;i++){
  let x=i*.056,y=x+.056
  const h=x=>1.18-.083*(x/.224)**4
  const loop=x=>[back(x,.343,-.042),back(x,.399,-.081),back(x,h(x)-.052,-.076),back(x,h(x),-.042),back(x,h(x),.008),back(x,h(x)-.034,.039),back(x,.37,.039)]
  const a=loop(x),b=loop(y)
  if(i===-4)face(a,wood)
  if(i===3)face(b.slice().reverse(),wood)
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   face([a[j],b[j],b[k],a[k]],j===5?wood:j===6?frame:tint(velvet,.96+.126*sin(i*.5+j)))
  }
 }
 box(0,-.032,.401,.435,.397,.115,velvet)
 rod([-.215,-.228,.4],[.215,-.228,.4],.057,velvet,10)
 for(const s of [-1,1]){
  box(.244*s,.026,.494,.028,.303,.28,frame)
  box(.244*s,-.004,.655,.06,.423,.053,wood)
  box(.244*s,.03,.693,.06,.347,.028,velvet)
 }
 return g
}
// 崇文馆南翼 · 报告厅。三层、高 14.61 m，西南折角处的次入口来自总图。
// 保留项目现有后场舞台与 13 排观众席，座席及饰面按照片和空间估算。
function hall(o){
 const pts=o.pts,ht=o.elev+o.h,cc=P(0,0)
 const rs=pts.map(([x,y])=>{const dx=x-cc[0],dy=y-cc[1];return [atan2(-dy,-dx),hypot(dx,dy)]})
 const seg=(a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy),A=atan2(dy,dx),X=dx/L,Y=dy/L
  const T=(u,d=0,z)=>[a[0]+u*X+d*Y,a[1]+u*Y-d*X,...(z===undefined?[]:[z])]
  const B=(u,d,z,w,t,h,c)=>box(...T(u,d),z,w,t,h,c,A)
  const Q=(u,d,z,w,h,c)=>face([T(u-w/2,d,z-h/2),T(u+w/2,d,z-h/2),T(u+w/2,d,z+h/2),T(u-w/2,d,z+h/2)],c)
  return {L,A,X,Y,T,B,Q}
 }
 const wall=0xe0dbce,plinth=0xb3ad9f,trim=0xece9dd,glass0=0x35474f,stone=0xd6d3c9
 const doorEdge=8,doorU=6.5,dw=1.6,dh=3.35
 group('崇文馆 · 报告厅')
 // 外墙
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length],ra=rs[i],rb=rs[(i+1)%pts.length]
  if(ra[1]<49.5&&rb[1]<49.5)continue
  const f=seg(a,b),{L,A,X,Y,T,B,Q}=f,isDoor=i===doorEdge
  if(isDoor){
   const d0=doorU-dw,d1=doorU+dw
   B(d0/2,-.2,(ht-2)/2,d0,.4,ht+2,wall)
   B((d1+L)/2,-.2,(ht-2)/2,L-d1,.4,ht+2,wall)
   B(doorU,-.2,(dh+ht)/2,d1-d0,.4,ht-dh,wall)
  }else B(L/2,-.2,(ht-2)/2,L,.4,ht+2,wall)
  // 门洞内不得有通长墙裙，入口两侧落地玻璃的窗台另做。
  if(!isDoor)B(L/2,.035,-.15,L+.04,.15,2.7,plinth)
  B(L/2,.08,ht+.17,L+.26,.66,.34,trim)
  B(L/2,.04,ht-.36,L+.08,.12,.2,tint(wall,.86))
  const bays=max(1,round(L/5.4))
  for(let j=0;j<=bays;j++){
   const u=L*j/bays
   if(isDoor&&abs(u-doorU)<2.6)continue
   B(u,.14,(ht+1.15)/2,.62,.32,ht-1.15,0xe9e5d8)
  }
  // 同校讲座可见浅木色竖槽墙板。内衬落在外墙的内侧并绕开次入口。
  if(!isDoor){
   const count=Math.ceil(L/.6),w=L/count
   for(let j=0;j<count;j++){
    const u=(j+.5)*w
    B(u,-.45,6.23,w-.009,.13,12.47,tint(0xc99e73,.96+.073*sin(13*j+3*i)))
    for(let k=-3;k<=3;k++)B(u+k*w/7,-.517,6.24,.011,.007,12.38,0x835b40)
   }
   for(let z of [1.12,4.8,7.72,10.57])B(L/2,-.52,z,L,.037,.064,0x73543c)
  }
  if(isDoor){
   // 门厅玻璃、门套与向两侧开启的玻璃门扇
   for(const [u0,u1] of [[.15,doorU-dw-.25],[doorU+dw+.25,L-.15]]){
    const w=u1-u0,uc=(u0+u1)/2,m=round(w/1.3)
    B(uc,.05,1.78,w,.16,3.2,0x2c3d46)
    for(let k=0;k<=m;k++)B(u0+w*k/m,.09,1.78,.08,.1,3.2,0x9aa5a2)
    B(uc,.09,3.42,w,.12,.1,trim)
    B(uc,.09,.12,w,.14,.24,plinth)
   }
   for(const s of [-1,1])B(doorU+s*(dw+.05),.02,dh/2,.26,.56,dh+.1,trim)
   B(doorU,.02,dh+.05,2*dw+.36,.56,.28,trim)
   const n=[Y,-X]
   for(const s of [-1,1]){
    const a1=s<0?cos(1.3):-cos(1.3),b1=sin(1.3)
    const dx=a1*X+b1*n[0],dy=a1*Y+b1*n[1],hx=doorU+s*dw
    const lx=a[0]+hx*X+dx*.78,ly=a[1]+hx*Y+dy*.78,la=atan2(dy,dx)
    box(lx,ly,1.66,1.5,.06,3.1,0x2b3940,la)
    for(const side of [-1,1]){
     box(lx+side*dx*.738,ly+side*dy*.738,1.65,.059,.087,3.19,metal,la)
     box(lx,ly,1.65+side*1.56,1.53,.09,.091,metal,la)
     const gx=lx+dx*.58-side*dy*.1,gy=ly+dy*.58+side*dx*.1
     tube(gx,gy,.79,.017,.017,.77,metal,8)
     for(const z of [.85,1.49])rod([gx,gy,z],[gx+side*dy*.1,gy-side*dx*.1,z],.013,metal,6)
    }
    box(lx,ly,1.67,1.5,.069,.058,0x8f9a98,la)
   }
   B(doorU,-.16,-.075,dw*2,.85,.19,stone)
   // 顺折角墙的入口宽台阶（总图次入口）
   for(let k=0;k<2;k++){
    const top=.02-.12*(k+1)
    B(doorU,.03+(k+.5)*.4,top-.22,11.2,.4,.44,stone)
   }
   for(const s of [-1,1])B(doorU+s*5.72,.6,-.04,.3,1.5,.52,0xdedbd1)
   continue
  }
  if(L>=2.6)for(let j=0;j<bays;j++){
   const u=(j+.5)*L/bays,w=Math.min(2.3,L/bays-1.8)
   if(w<.7)continue
   Q(u,.026,6.4,w,4.2,glass0)
   Q(u,.034,8.05,w,.9,tint(glass0,1.42))
   Q(u,.045,6.4,.07,4.2,0x9aa5a2);Q(u,.045,7.55,w,.075,0x9aa5a2)
   B(u,.08,4.16,w+.28,.2,.12,0xd9d4c6)
   Q(u,.026,11.35,w,2.3,tint(glass0,1.06))
   Q(u,.045,11.35,.07,2.3,0x9aa5a2)
  }
 }
 // 深色四坡屋面：檐口外挑 0.55 m，内弧贴崇文馆立面顶；檐口白色封边。
 {
  const rg1=pt(.705,57,ht+3.1),rg2=pt(.735,91,ht+3.0),roofC=0x474d50
  const out=pts.map((p1,i)=>{
   const p0=pts[(i+pts.length-1)%pts.length],p2=pts[(i+1)%pts.length]
   const e1=[p1[0]-p0[0],p1[1]-p0[1]],e2=[p2[0]-p1[0],p2[1]-p1[1]],l1=hypot(...e1),l2=hypot(...e2)
   const n1=[e1[1]/l1,-e1[0]/l1],n2=[e2[1]/l2,-e2[0]/l2]
   let m=[n1[0]+n2[0],n1[1]+n2[1]];const ml=hypot(...m);m=[m[0]/ml,m[1]/ml]
   const k=rs[i][1]<50?0:.55/max(.35,m[0]*n1[0]+m[1]*n1[1])
   return [p1[0]+m[0]*k,p1[1]+m[1]*k,rs[i][1]<50?15.5:ht+.02]
  })
  const near=p=>hypot(p[0]-rg1[0],p[1]-rg1[1])<hypot(p[0]-rg2[0],p[1]-rg2[1])?rg1:rg2
  const tri=(p,q,r,i)=>{
   const n=unit(cross(sub(q,p),sub(r,p))),c=tint(roofC,.93+.09*sin(i*37+p[0]*.7))
   if(n[2]<0)face([p,r,q],c);else face([p,q,r],c)
  }
  for(let i=0;i<pts.length;i++){
   const j=(i+1)%pts.length
   if(rs[i][1]<50&&rs[j][1]<50)continue
   const a=out[i],b=out[j],ra=near(a),rb=near(b)
   if(ra===rb)tri(a,b,ra,i)
   else{tri(a,b,rb,i);tri(a,rb,ra,i)}
   const p=[out[i][0],out[i][1],ht-.3],q=[out[j][0],out[j][1],ht-.3]
   const fa=[p,q,[q[0],q[1],out[j][2]],[p[0],p[1],out[i][2]]]
   face(fa,0xdcd8cc);face(fa.slice().reverse(),0xdcd8cc)
  }
  rod(rg1.map((v,k)=>k<2?v:v+.18),rg2.map((v,k)=>k<2?v:v+.18),.21,0x3b4144,6)
 }
 // 室内
 const inset=dr=>pts.map((p,i)=>{const [t,r]=rs[i];return P(t,r<50?r:r+dr)})
 group('崇文馆 · 报告厅室内')
 slab(inset(-.3),-.5,.02,0x6b5a4b,0x93806b)
 slab(inset(-.3),12.5,12.8,0x2b3134,0x24292c)
 // 舞台（后场深区）与台口
 const aisle=.595
 // 台面和登台踏步、漫游高度采用同一圆心，避免台口直弦掩住最上一级。
 band(.47,.72,80.6,91,-.1,1.15,0x614334,0xaa7951,42)
 band(.47,.72,80.56,80.61,1.087,1.15,0xcc9866,0xc18c61,42)
 for(let i=1;i<36;i++){
  const r=80.6+i*.26
  band(.47,.72,r,r+.011,1.15,1.153,0x8d6446,0x815738,42)
 }
 band(.47,.72,80.6,81.6,9.6,12.5,0xc4986a,0xcfcabd)
 for(let i=0;i<118;i++){
  const t=.47+.25*(i+.5)/118
  box(...pt(t,80.551,11.13),.162,.10,2.74,tint(0xc69969,.91+.084*sin(i*11)),t-pi/2)
 }
 band(.47,.72,80.034,80.58,9.75,9.88,0x482f24)
 band(.475,.715,80.12,80.55,8.86,9.8,0x8a2429)
 for(const t of [.47,.72]){
  const [px,py]=P(t,80.85)
  box(px,py,6.25,.56,1.55,12.5,0xe3dfd2,t-pi/2)
  box(px,py,6.25,.7,1.6,.3,0xd3cdb9,t-pi/2)
 }
 // 连续褶皱的檐幕和侧幕，银幕为内凹框内的单独一块平面。
 group('崇文馆 · 报告厅舞台')
 function cloth(a,b,r,base,top,n,depth){
  function panel(i,z){
   const t=a+(b-a)*i/(n*8)
   return pt(t,r+depth*sin(i*pi/4)+.035*cos(i*.1)*(z-base)/(top-base),z)
  }
  for(let i=0;i<n*8;i++){
   const c=j=>tint(0xa72831,.775+.205*sin(j*pi/4)+.082*cos(j*pi/4))
   const p=[panel(i,base),panel(i+1,base),panel(i+1,top),panel(i,top)]
   face(p.reverse(),[c(i),c(i+1),tint(c(i+1),.74),tint(c(i),.74)])
  }
 }
 cloth(.476,.714,90.63,1.15,11.31,55,.098)
 cloth(.477,.713,80.02,8.84,9.82,52,.088)
 for(let t of [.477,.691]){
  cloth(t,t+.022,81.51,1.15,9.51,6,.149)
  cloth(t,t+.022,85.09,1.15,9.51,6,.149)
 }
 const at=(u,r,z)=>add(pt(aisle,r,z),[u*sin(aisle),-u*cos(aisle),0])
 box(...at(0,89.67,5.76),14.61,.21,5.78,0x282327,aisle-pi/2)
 group('崇文馆 · 报告厅银幕','hallScreen')
 box(...at(0,89.548,5.76),14.1,.045,5.34,0xf4f1e7,aisle-pi/2)
 group('崇文馆 · 报告厅舞台')
 // 台口吊装音箱。
 for(const side of [-1,1]){
  const t=aisle+side*.134
  for(let k=0;k<5;k++){
   const z=8.8-.345*k,r=79.86+.022*k*k
   box(...pt(t,r,z),.855,.57,.334,0x252325,t-pi/2)
   box(...pt(t,r-.291,z),.79,.025,.285,0x39363b,t-pi/2)
  }
  for(const du of [-.004,.004])rod(pt(t+du,79.87,8.94),pt(t+du,79.87,12.52),.015,0x34303b)
 }
 // 舞台踏步（中间过道正对台口）
 for(let k=0;k<3;k++){
  const top=1.15-.2825*(k+1),[px,py]=P(aisle,80.6-(k+.5)*.36)
  box(px,py,(top+.02)/2,1.7,.36,top-.02,0xbfa98c,aisle-pi/2)
 }
 const seats=[chair(false),chair(true)]
 group('崇文馆 · 报告厅观众区')
 // 13 排扇形升起座席：靠舞台为第一排，逐排向崇文馆方向升高
 const rFront=78.9,pitch=1.42,rise=.27,rows=13
 for(let k=0;k<rows;k++){
  const rb=rFront-k*pitch,ra=rb-pitch,z=(k+1)*rise
  band(.455,1.0,ra,rb,z-.3,z,0x6d5c4c,tint(0x8b7762,1+.018*k))
  // 中央和侧边过道按米控制宽度。侧翼也留出一条纵向通道。
  const rr=rb-.63,dt=.57/rr
  for(let t=.48;t<.993;t+=dt){
   if(abs(t-aisle)*rr<1.48||abs(t-.796)*rr<1.17)continue
   // 两翼略朝向台口，偏转后仍留足扶手间距。
   const turn=.24*Math.tanh(8*(aisle-t))
   copy(seats[k%2],...pt(t,rr,z),1,t-pi/2+turn)
  }
  for(const a of [aisle,.796]){
   band(a-.87/rr,a+.87/rr,ra,rb,z+.002,z+.008,0x71423e,0x833f3c)
   band(a-.87/rr,a+.87/rr,rb-.056,rb,z+.008,z+.014,0xb88156)
  }
 }
 // 末排之后的后区走道
 band(.455,1.0,49.2,rFront-rows*pitch,3.2,rows*rise,0x5d4f42,0x8a7762)
 band(.437,1.006,48.7,49.23,3.18,12.52,0x694e3e)
 for(let j=0;j<63;j++){
  const t=.437+.569*(j+.5)/63
  box(...pt(t,49.26,7.989),.429,.09,8.98,tint(0xc69c74,.94+.07*cos(7*j)),t-pi/2)
 }
 for(let z of [4.74,7.72,10.57])band(.436,1.006,49.28,49.34,z,z+.063,0x73543c)
 // 带暗槽的弧形天花和筒灯，向观众一侧收口。
 group('崇文馆 · 报告厅吊顶')
 for(let r of [54,60,66,72,78]){
  band(.465,.998,r-2.47,r+2.72,12.24,12.51,0x847d74,0xaba59c)
  band(.465,.998,r-2.42,r+2.67,12.197,12.25,0xede5d9)
  for(let t=.481;t<.99;t+=.041)tube(...P(t,r),12.132,.215,.215,.07,0x39342f,12)
 }
 for(const r of [83,87]){
  band(.474,.714,r-.39,r+.39,12.18,12.51,0x423c37)
  for(let t=.50;t<.704;t+=.031)tube(...P(t,r),11.86,.219,.186,.323,0x2b2a26)
 }
 group('崇文馆 · 报告厅灯具','hallLight')
 for(let r of [54,60,66,72,78]){
  band(.466,.997,r-2.82,r-2.59,12.25,12.5,0xffe4be)
  for(let t=.481;t<.99;t+=.041)tube(...P(t,r),12.126,.16,.16,.011,0xfff0d7,12)
 }
 for(let r of [83,87])for(let t=.50;t<.704;t+=.031)tube(...P(t,r),11.85,.181,.181,.015,0xffe0af)
 for(let k=0;k<rows;k++)for(let a of [aisle,.796])for(let s of [-1,1]){
  let rb=rFront-k*pitch
  box(...pt(a+s*.72/rb,rb+.008,(k+1)*rise-.082),.154,.022,.036,0xffce8a,a-pi/2)
 }
}

export function library(frame,word,hallPlan){
 steps()
 gallery()
 frontage(frame,word)
 colonnade(frame,word)
 if(hallPlan)hall(hallPlan)
 group('崇文馆 · 门前盆栽')
 for(const [t,r,h,s] of [[-.122,41.18,floor,1.08],[.095,41.86,floor,1.15],[.274,41.16,null,.95],[.476,41.61,null,.97],[.633,41.93,null,1.05]]){
  const p=P(t,r)
  cycad(...p,h??ground(...p)+.035,s)
 }
}
