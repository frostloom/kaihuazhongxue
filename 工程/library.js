import {group,face,slab,beam,tube,rod,add,mix,tint,pi,sin,cos,abs,max} from './mesh.js'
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
export function library(frame,word){
 steps()
 gallery()
 frontage(frame,word)
 colonnade(frame,word)
 group('崇文馆 · 门前盆栽')
 for(const [t,r,h,s] of [[-.122,41.18,floor,1.08],[.095,41.86,floor,1.15],[.274,41.16,null,.95],[.476,41.61,null,.97],[.633,41.93,null,1.05]]){
  const p=P(t,r)
  cycad(...p,h??ground(...p)+.035,s)
 }
}
