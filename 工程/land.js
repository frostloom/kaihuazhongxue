import {surroundings,districtMask} from './surroundings.js'
import {avenue,planting,local} from './avenue.js'
import {group,copy,rand,unit,cross,sub,mix,tint,ring,add,tube,slab,box,beam,face,rod,pi,pick,cos,sin,hypot,min,max,round,abs,edges,atan2} from './mesh.js'
import {ground,smooth} from './height.js'
import soil from './terrain.json'
import map from '../考据/地图/map.json'
import buildings from '../考据/cad/buildings.json'
const {boundary,trees,islands}=soil
function inside(x,y,points){
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
 let [a,b]=points[i],[c,d]=points[j]
 if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}

function crown(x,y,z,w,d,h,c,n=9,m=5,fuzz=.23){
 let rows=[]
 for(let j=0;j<=m;j++){
  let row=[];rows.push(row)
  for(let i=0;i<n;i++){
   const cap=j===0||j===m,t=(j+(cap?0:(rand()-.5)*.43))/m*pi-pi/2,a=2*pi*(i+(j%2)*.42)/n,r=cap?1:1+(rand()-.5)*fuzz*2
   let u=cos(a)*cos(t),v=sin(a)*cos(t),k=sin(t)
   row.push({p:[x+w*u*r,y+d*v*r,z+h*k*r],normal:unit([u+(rand()-.5)*.65,v+(rand()-.5)*.65,k+.13]),c:tint(c,(.86+.18*k)*(cap?1:.9+rand()*.2))})
  }
 }
 function tri(...v){face(v.map(a=>a.p),v.map(a=>a.c),v.map(a=>a.normal))}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  let a=rows[j][i],b=rows[j][(i+1)%n],c=rows[j+1][(i+1)%n],d=rows[j+1][i]
  if(j)tri(a,b,c)
  if(j<m-1)tri(a,c,d)
 }
}
function orchard(){
 const tree=planting()
 avenue(tree)
 const seen=[]
 for(let [x,y,kind] of trees.slice().sort((a,b)=>a[2].localeCompare(b[2]))){
  const [s,r]=local(x,y)
  if(kind==='new'||(s>4&&s<177&&r>-4&&r<16)||hypot(x-117.5,y+233.5)<24)continue
  const small=kind!=='gc122'
  if(small&&(rand()<.32||seen.some(([u,v])=>hypot(x-u,y-v)<5.5)))continue
  const k=pick([1,1,1,1,1,1,2,2,2,2,3,4,5,6,6])
  let size=(small?.72:.93)*(.76+rand()*.43)
  if(k===4||k===5)size*=.81
  tree(x,y,ground(x,y),k,size)
  seen.push([x,y])
 }
 console.log('Campus trees',47+seen.length)
 const hills=[]
 for(let i=0;i<5;i++){
   let g=group('山林_'+i,'forest'+i)
   crown(0,0,2.7,5.4,5.7,6.1,[0x46734c,0x5b8050,0x7c9950,0x567447,0x568065][i],7,4,.2)
   hills.push(g)
 }
 const forest=(x,y,z,s)=>districtMask(x,y)<.63&&distanceToLine(x,y,map.road)>10.6&&copy(pick(hills),x,y,z,s,rand()*6.28,s*(.85+rand()*.3),s*(.72+rand()*.42))
 for(let i=0;i<19400;i++){
  let x=rand()*1390-718,y=rand()*1400-640,z=ridges(x,y)
  if(z>-3.47&&z<128&&abs(.86*x-.66*y+211)>16)forest(x,y,z-1.55,.58+rand()*.87)
 }
 for(let i=1;i<map.road.length;i++){
  let a=map.road[i-1],b=map.road[i],L=hypot(...sub(b,a)),v=unit(sub(b,a)),n=[v[1],-v[0]]
  for(let t=3;t<L;t+=7.9){
   let [x,y]=add(add(a,v,t),n,11.5)
   if(y>410||y< -445||x>353)continue
   if(!inside(x,y,map.water))tree(x,y,-2.45,pick([1,1,2,6]),.73+rand()*.23)
   const [u,w]=add(add(a,v,t),n,17+rand()*5)
   if(!inside(u,w,map.water))forest(u,w,-3,.52+rand()*.27)
  }
 }
 // Follow the opposite bank so that the riparian trees stay clear of open water.
 for(let i=1;i<map.bankFar.length;i++){
  const a=map.bankFar[i-1],b=map.bankFar[i],len=hypot(...sub(b,a))
  for(let j=0;j<len;j+=4.7){
   const u=mix(a,b,j/len)
   for(let r=0;r<3;r++){
    const x=u[0]-7-r*9+rand()*8,y=u[1]+(u[1]>0?1:-1)*(8+r*9)-rand()*6
    if(!inside(x,y,map.water))forest(x,y,ridges(x,y)-.67,.55+rand()*.63)
   }
  }
 }
 for(let i=0;i<2400;i++){
   let x=rand()*850-532,y=rand()*860-413
   if(!inside(x,y,map.water)&&((y-x>498||x+y< -595||x< -405)||(x>136&&x<239&&y>3&&y<266&&[0,30,66,100,150,169,202,240,265].some(v=>abs(y-v)<5))))forest(x,y,ridges(x,y)-1.45,.42+rand()*.61)
 }
 for(let i=0;i<740;i++){
  let x=135+rand()*210,y=-191+rand()*542
  if(inside(x,y,boundary)||ridges(x,y)>-.5)continue
  if((x>240||y>270||y<-142||x<143||abs(y-115)<16)&&!inside(x,y,map.water))forest(x,y,-2.6,.56+rand()*.63)
 }
 let bushes=[]
 for(let i=0;i<3;i++){
  let g=group('色叶灌木_'+i,'hedge'+i)
  crown(0,0,.346,.81,.82,.424,[0x699444,0x8a3f48,0x98ab4c][i],7,3,.16)
  bushes.push(g)
 }
 for(let [p] of islands){
  for(let [a,b] of edges(p)){
   const v=sub(b,a),len=hypot(...v)
   if(len<6||rand()<.52)continue
   let u=unit(v),n=[u[1],-u[0]],spot=add(mix(a,b,.5),n,1.18)
   if(!inside(...spot,p))n=n.map(i=>-i)
   let g=pick(bushes)
   for(let i=1.5;i<len;i+=1.02){
    const [x,y]=add(add(a,u,i),n,1.21)
    const [s,r]=local(x,y);if(s>0&&s<172&&r>=-4&&r<=15)continue
    if(inside(x,y,p))copy(g,x,y,ground(x,y),.75+rand()*.27,rand()*pi)
   }
  }
 }
}
export function landscape(){land();scenery();wall();orchard()}

// 校园外围铁艺栏杆：矮墙压顶、白色方管栏杆，顶部每开间装金色五瓣花饰。
function wall(){
 const M=group('校园围墙 · 铁艺花饰栏杆模块')
 const iron=0xe2e4de,iron2=0xcfd3cd,gold=0xd9aa50,gold2=0xc25a3a
 box(1.5,0,.19,3.0,.26,.46,0x98968c)
 box(1.5,0,.44,3.0,.32,.06,0xb8b5aa)
 box(0,0,1.0,.17,.17,2.0,iron)
 box(0,0,2.03,.22,.22,.07,0xf1f0e8)
 tube(0,0,2.06,.07,.02,.18,gold,8)
 box(1.5,0,1.9,2.84,.055,.055,iron)
 box(1.5,0,.62,2.84,.045,.045,iron)
 for(let k=0;k<11;k++){
  const x=.26+k*.248
  box(x,0,1.28,.032,.032,1.28,iron)
  tube(x,0,1.92,.03,.004,.15,iron2,4)
 }
 for(const x of [.82,1.5,2.18]){
  rod([x,0,1.92],[x,0,2.07],.013,0xb9944a,5)
  const cz=2.17
  for(let j=0;j<5;j++){
   const a=j*2*pi/5+pi/2,ca=cos(a),sa=sin(a),px=-sa*.046,pz=ca*.046
   const tip=[x+ca*.135,0,cz+sa*.135],l=[x+ca*.052+px,0,cz+sa*.052+pz],r=[x+ca*.052-px,0,cz+sa*.052-pz]
   face([[x,.016,cz],add(l,[0,.016,0]),add(tip,[0,.016,0]),add(r,[0,.016,0])],j%2?gold:tint(gold,.94))
   face([[x,-.016,cz],add(r,[0,-.016,0]),add(tip,[0,-.016,0]),add(l,[0,-.016,0])],j%2?tint(gold,.92):gold)
  }
  for(const s of [1,-1]){
   const p=Array.from({length:8},(_,i)=>[x+cos(i*pi/4)*.038,s*.022,cz+sin(i*pi/4)*.038])
   face(s>0?p:p.reverse(),gold2)
  }
 }
 group('校园围墙')
 const gaps=[[95.5,-208.5,12.6],[-4.4,248.7,8]]
 for(const [a,b] of edges(boundary)){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy),ux=dx/L,uy=dy/L,ang=atan2(dy,dx)
  const n=max(1,round(L/3)),step=L/n
  for(let i=0;i<n;i++){
   const x=a[0]+ux*i*step,y=a[1]+uy*i*step,mx=x+ux*step*.5,my=y+uy*step*.5
   if(gaps.some(([gx,gy,r])=>hypot(mx-gx,my-gy)<r))continue
   copy(M,x,y,ground(mx,my)-.03,step/3,ang)
  }
 }
}

function groundFace(p,c,dz=0){
 // Bisect long edges in the sloped sections to match the graded lawns.
 let [a,b,c1]=p,large=0,i=0
 for(let j=0;j<3;j++){
  const u=p[j],v=p[(j+1)%3]
  const d=hypot(...sub(u,v))
  if(d>large){large=d;i=j}
 }
 if(large>5.2){
  const u=p[i],v=p[(i+1)%3],w=p[(i+2)%3],m=mix(u,v,.5)
  if(large>32||abs(ground(...u)-ground(...v))>.03||abs(ground(...m)-ground(...u))>.025){
   groundFace([u,m,w],c,dz);groundFace([m,v,w],c,dz);return
  }
 }
 if(abs((b[0]-a[0])*(c1[1]-a[1])-(b[1]-a[1])*(c1[0]-a[0]))<1e-7)return
 let P=p.map(([x,y])=>[x,y,ground(x,y)+dz])
 if(cross(sub(P[1],P[0]),sub(P[2],P[0]))[2]<0)P.reverse()
 face(P,c)
}
function contour(A,B,e,depth,w,c){
 let L=hypot(...sub(B,A)),n=Math.ceil(L/4)
 for(let i=0;i<n;i++){
  let a=mix(A,B,i/n),b=mix(A,B,(i+1)/n)
  rod([...a,ground(...a)+e],[...b,ground(...b)+e],w,c,depth)
 }
}
function land(){
 group('地形 · 校园台地')
 slab(boundary,-3.6,-1.32,0xadab90,0x9eaa97)
 for(let [a,b] of edges(boundary)){
  let n=Math.ceil(hypot(...sub(a,b))/5)
  for(let i=0;i<n;i++){
   let u=mix(a,b,i/n),v=mix(a,b,(i+1)/n)
   face([[...u,-1.5],[...v,-1.5],[...v,ground(...v)],[...u,ground(...u)]],0xaaa793)
  }
 }
 group('硬质铺地','paving')
 for(let p of soil.yard)groundFace(p,0xa9aaa7)
 group('铺装 · 校道与崇化广场','paving')
 for(let p of soil.paving)groundFace(p,0xc6c6bd)
 group('绿地 · 庭院','grass')
 for(let p of soil.greens)groundFace(p,0x92b26a,.055)
 group('路缘石')
 for(let [p] of islands)for(let [a,b] of edges(p))if((local(...a)[0]>170||local(...a)[1]<4||local(...a)[1]>10)&&hypot(...sub(b,a))>.36)contour(a,b,.055,5,.127,0xd2cdbb)
 // Stone inlays in the square and the two rows of planting beds along the avenue.
 group('崇化广场 · 旗台')
 // Diagonal stair-edge of the square: trim the inlay grid so it stops at the stair line.
 const stairY=x=>-42+.338*(x+77)
 for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){
  let x=-65,y=-12
  if(j===0){
   const ya=max(-36,stairY(x+i*7)+.45)
   if(ya<12)box(x+i*7,(ya+12)/2,.011,.16,12-ya,.021,0x81949c)
  }else{
   const yy=y+i*6
   const xb=yy<stairY(-37)?min(-37,(yy+42)/.338-77-.45):-37
   if(xb>-93)box((-93+xb)/2,yy,.014,xb+93,.15,.019,0x81949c)
  }
 }
 for(const [r,c,h] of [[9,0xb4b4ac,.036],[8.5,0xe5d8c6,.052],[6.4,0xa9b4b7,.075],[6.1,0xd3ccbb,.092]])tube(-65,-12,.019,r,r,h,c,48)
 // Flag-raising platform: stone podium with east steps, maroon panel balustrade and cream posts/top rail (cf. 可研 p-20 photo).
 {
  const fx0=-96.8,fx1=-91.9,fy0=-14.6,fy1=-3.4,zt=.975,maroon=0x7b3b32,cream=0xe8dfca
  box((fx0+fx1)/2,(fy0+fy1)/2,(zt-.05)/2,fx1-fx0,fy1-fy0,zt+.05,0xd2cbbb)
  box((fx0+fx1)/2,(fy0+fy1)/2,zt-.02,fx1-fx0-.24,fy1-fy0-.24,.04,0xdcd5c5)
  box((fx0+fx1)/2,(fy0+fy1)/2,zt+.002,fx1-fx0-.9,fy1-fy0-1.2,.012,0xc79a8e)
  for(let k=0;k<4;k++){
   const sx=fx1+(k+.5)*.32,top=zt-.195*(k+1)
   box(sx,-9,(top-.22)/2+.01,.32,3.2,top+.22,0xc9c2b2)
   box(sx+.13,-9,top+.004,.05,3.2,.014,0xb3ac9c)
  }
  const rail=(ax,ay,bx,by)=>{
   const dx=bx-ax,dy=by-ay,L=hypot(dx,dy),ang=atan2(dy,dx),n=max(1,round(L/1.38))
   for(let i=0;i<=n;i++){
    const t=i/n,x=ax+dx*t,y=ay+dy*t
    box(x,y,zt+.58,.15,.15,1.16,cream,ang)
    box(x,y,zt+1.19,.2,.2,.07,tint(cream,1.05),ang)
    tube(x,y,zt+1.22,.09,.02,.1,0xd9b25a,8)
   }
   box((ax+bx)/2,(ay+by)/2,zt+.07,.1,L,.14,0xbfb8a8,ang)
   box((ax+bx)/2,(ay+by)/2,zt+.47,.055,L-.1,.68,maroon,ang)
   box((ax+bx)/2,(ay+by)/2,zt+.47,.085,L-.14,.1,tint(maroon,.82),ang)
   box((ax+bx)/2,(ay+by)/2,zt+.92,.16,L+.16,.1,cream,ang)
  }
  const rx0=fx0+.12,rx1=fx1-.12,ry0=fy0+.12,ry1=fy1-.12
  rail(rx0,ry0,rx1,ry0);rail(rx1,ry1,rx0,ry1);rail(rx0,ry1,rx0,ry0)
  rail(rx1,ry0,rx1,-10.6);rail(rx1,-7.4,rx1,ry1)
  for(const sy of [-10.6,-7.4]){
   rod([rx1,sy,zt+.95],[fx1+1.24,sy,.74],.032,cream,6)
   box(rx1,sy,zt+.5,.13,.13,1.0,cream)
   box(fx1+1.24,sy,.36,.1,.1,.72,cream)
  }
 }
 for(let j=-1;j<=1;j++)tube(-94,-9+j*2,.96,.125,.068,16-abs(j),0xd9e0e1)
 // Long stair from 崇化广场 down to the teaching-building forecourt (satellite: white band along the SE edge of the square).
 group('崇化广场 · 东南长阶梯')
 {
  const A=[-77,-42],B=[-16.1,-21.4],ang=atan2(B[1]-A[1],B[0]-A[0]),len=hypot(B[0]-A[0],B[1]-A[1])
  const nx=(B[1]-A[1])/len,ny=-(B[0]-A[0])/len
  for(let k=0;k<4;k++){
   const d0=.02+k*.34,cx=A[0]+(B[0]-A[0])*.5+nx*(d0+.17),cy=A[1]+(B[1]-A[1])*.5+ny*(d0+.17),top=-.15*(k+1)
   box(cx,cy,top-.11,len,.34,.22,0xe6e2d8,ang)
   box(cx,cy,top+.006,len,.07,.022,0xc6c1b5,ang)
  }
  {
   const mx=(A[0]+B[0])*.5-nx*.16,my=(A[1]+B[1])*.5-ny*.16
   box(mx,my,.0,len,.32,.11,0xf2efe6,ang)
  }
  for(const [px,py] of [A,B]){
   const cx=px+nx*.72,cy=py+ny*.72
   box(cx,cy,-.08,.3,1.86,.86,0xe6e3d8,ang)
   box(cx,cy,.36,.36,1.9,.06,0xf0ede4,ang)
  }
 }
 for(let i=0;i<12;i++){
  let a=[-94+i*.32,-9+.18*sin(i*.63),16.7-.04*i],b=[-94+(i+1)*.32,-9+.18*sin((i+1)*.63),16.7-.04*(i+1)]
  let p=[a,b,add(b,[0,0,-2.4]),add(a,[0,0,-2.4])]
  face(p,0xe13223);face(p.reverse(),0xe13223)
 }
 const star=(x,y,z,r)=>{
  const points=Array.from({length:10},(_,i)=>[x+sin(i*pi/5)*r*(i%2?.39:1),y,z+cos(i*pi/5)*r*(i%2?.39:1)])
  for(let i=0;i<10;i++){let a=points[i],b=points[(i+1)%10];face([[x,y,z],a,b],0xffdd4f);face([[x,y,z],b,a],0xffdd4f)}
 }
 for(let s of [-1,1]){
 star(-93.4,-8.84+s*.07,16.04,.35)
 for(let i=0;i<4;i++)star(-92.86+.34*sin(i*pi/3),-8.92+s*.16,16.45-i*.32,.106)
 }
}
function distanceToLine(x,y,line){
 let best=1e12
 for(let i=1;i<line.length;i++){
  let [u,v]=line[i-1],dx=line[i][0]-u,dy=line[i][1]-v
  const t=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
  const ax=x-u-t*dx,ay=y-v-t*dy
  best=min(best,ax*ax+ay*ay)
 }
 return Math.sqrt(best)
}
function ridges(x,y){
 let d=max((x-275)*.94+y*.077,(y-308)*.9+(x-230)*.16,-x-468,-y-527,(-x+y-500)*.67,(-x-y-642)*.66)
 let noise=sin(x*.018+y*.006)*14+sin(y*.025-x*.009)*16+sin(x*.04+y*.04)*7+cos(x*.066-y*.032)*4
 if(d<=-2||inside(x,y,map.water))return -3.48
 const shoulder=min(distanceToLine(x,y,map.water)-23,distanceToLine(x,y,map.road)-31)
 return -3.48+smooth(0,119,shoulder)*(1-districtMask(x,y))*(smooth(-2,286,d)*(88+noise*.84)+smooth(255,750,d)*(62+21*sin(y*.011)+noise*.65+3*sin(.145*x+.232*y)))
}
function scenery(){
 group('挂榜山 · 远山','mountain')
 let g=[],N=214
 for(let i=-N/2;i<=N/2;i++){
  let row=[];g.push(row)
  for(let j=-N/2;j<=N/2;j++){
   let x=i*13+(rand()-.5)*8,y=j*13+(rand()-.5)*8
   row.push([x,y,ridges(x,y)])
  }
 }
 const col=([x,y,h])=>tint(0x4e785d,1+.049*sin(x*.04+y*.046)+.09*cos(x*.017-y*.01)-.12*smooth(40,144,h))
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  let a=g[i][j],b=g[i+1][j],c=g[i+1][j+1],d=g[i][j+1]
  const normal=([x,y,z])=>unit([z-ridges(x+.4,y),z-ridges(x,y+.4),.4])
  for(let p of [[a,b,c],[a,c,d]])face(p,p.map(col),p.map(normal))
 }
 group('江东南路')
 for(let [p] of soil.shoulder)slab(p,-3.2,-1.35,0xc1bba9)
 for(let [p] of soil.road)slab(p,-1.35,-1.27,0x838b8c)
 for(let i=1;i<map.road.length;i++){
  const a=map.road[i-1],b=map.road[i],L=hypot(...sub(b,a)),v=unit(sub(b,a)),n=[v[1],-v[0]]
  beam(a,b,-1.235,.19,.03,0xf0d28e)
  for(let s of [-1,1]){
   beam(add(a,n,6.55*s),add(b,n,6.55*s),-1.22,.17,.03,0xeae7d4)
   for(let j=0;j+3<L;j+=7)beam(add(add(a,n,3.4*s),v,j),add(add(a,n,3.4*s),v,j+3),-1.23,.18,.03,0xf4edd2)
  }
 }
 // 海大 02 号校门实拍：江东南路校门段设银白色人行道护栏。
 const fence=group('江东南路 · 护栏模块')
 box(0,0,.62,.085,.085,1.24,0xd3d7d8)
 box(0,0,1.26,.115,.115,.05,0xc4cacc)
 box(1.55,0,1.12,3.1,.05,.06,0xdfe2e2)
 box(1.55,0,.94,3.1,.04,.045,0xd5d9da)
 box(1.55,0,.2,3.1,.05,.05,0xd5d9da)
 for(let i=1;i<20;i++)box(i*3.1/20,0,.57,.03,.03,.74,0xdadddd)
 group('江东南路 · 校门段人行道护栏')
 for(let i=1;i<map.road.length;i++){
  const a=map.road[i-1],b=map.road[i],L=hypot(...sub(b,a)),v=unit(sub(b,a)),n=[-v[1],v[0]]
  if(L<5)continue
  for(let t=0;t<L;t+=3.1){
   const p=add(add(a,v,t),n,8.2)
   if(p[0]<16||p[0]>172||(p[0]>103&&p[0]<122))continue
   copy(fence,p[0],p[1],-1.27,1,atan2(v[1],v[0]))
  }
 }
 group('校前广场')
 // A gently sloped transition around the road bend.
 for(let i=0;i<2;i++){
  const a=[82-i*6,-217-i*3.7],b=[97-i*7,-210-i*3.9]
  beam(a,b,-.13-.44*i,2.45,.3,0xb8b5aa)
 }
 const apron=[[13,-236],[35,-255],[108,-304],[155,-252],[146,-212],[143,-200],[105,-204],[80,-217],[56,-238.75],[29,-221]]
 slab(apron,-3.47,-1.33,0xb0b0a7)
 for(let [a,b] of edges(boundary).slice(24,31)){
   const u=add(a,[0,-14]),v=add(b,[0,-14])
   face([[...a,.014],[...b,.014],[...v,-1.31],[...u,-1.31]],0xb6b4ac)
 }
 // 校前广场 z19 卫星图：大环岛（沥青环道、土黄色中央圆岛、白色标线、北口斑马线），
 // 南侧为放射状扇形铺装。原小型绿岛与球形灌木予以移除。
 group('校前广场 · 环岛与扇形铺装','paving')
 {
  const Z=-1.33,cx=117.5,cy=-233.5,R=22.4,ri=11.0
  const ring=(r0,r1,z,c,n=64)=>{
   for(let i=0;i<n;i++){
    const a=i/n*2*pi,b=(i+1)/n*2*pi
    face([[cx+r0*cos(a),cy+r0*sin(a),z],[cx+r1*cos(a),cy+r1*sin(a),z],[cx+r1*cos(b),cy+r1*sin(b),z],[cx+r0*cos(b),cy+r0*sin(b),z]],c)
   }
  }
  ring(R,R+.5,Z+.075,0xc2beb2)
  ring(ri+1.05,R,Z+.07,0x7c807e)
  ring(ri,ri+1.05,Z+.13,0xd8d2c4,56)
  ring(ri-.55,ri,Z+.19,0xcdbfa6,56)
  ring(0,ri-.55,Z+.21,0xb78c62,56)
  ring(0,.65,Z+.22,0xa67a52,16)
  for(const [r,n] of [[15.3,40],[18.7,48]])for(let i=0;i<n;i++){
   const a=i/n*2*pi,b=a+(2*pi/n)*.46,z=Z+.083
   face([[cx+r*cos(a),cy+r*sin(a),z],[cx+(r+.17)*cos(a),cy+(r+.17)*sin(a),z],[cx+(r+.17)*cos(b),cy+(r+.17)*sin(b),z],[cx+r*cos(b),cy+r*sin(b),z]],0xe9e7df)
  }
  for(const r of [11.9,21.5])ring(r,r+.15,Z+.082,0xe6e4dc)
  for(let i=0;i<12;i++)box(112.9+i*1.08,-207.6,Z+.085,.5,3.6,.012,0xeceae2)
  const fx=98.7,fy=-275.5,fz=Z+.08
  const fan=(r0,r1,a0,a1,c,n=1)=>{for(let i=0;i<n;i++){
   const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n
   face([[fx+r0*cos(a),fy+r0*sin(a),fz],[fx+r1*cos(a),fy+r1*sin(a),fz],[fx+r1*cos(b),fy+r1*sin(b),fz],[fx+r0*cos(b),fy+r0*sin(b),fz]],c)
  }}
  fan(5.4,23.2,0,pi,0xc9bda4,26)
  for(let i=0;i<13;i+=2)fan(5.4,23.2,i*pi/13,(i+1)*pi/13,0xd9cfb6)
  for(let i=0;i<26;i++){
   const a=i*pi/26,b=a+.012,z=fz+.012
   face([[fx+5.4*cos(a),fy+5.4*sin(a),z],[fx+23.2*cos(a),fy+23.2*sin(a),z],[fx+23.2*cos(b),fy+23.2*sin(b),z],[fx+5.4*cos(b),fy+5.4*sin(b),z]],0xa99f8a)
  }
  fan(2.3,5.4,0,2*pi,0xd8d1c0,28)
  fan(0,2.3,0,2*pi,0xb9ad95,20)
 }
 for(let [x,y] of [[65,-259],[53,-251],[42,-243]])for(let i=0;i<9;i++)box(x+i*.72,y+i*1.12,-1.229,3.8,.62,.038,0xf1f0df,-.56)
 group('马金溪 · 岸线')
 for(let [p] of soil.bank)slab(p,-3.48,-2.72,0xbeb9a3)
 group('马金溪','river')
 for(let [p] of soil.river)slab(p,-2.72,-2.58,0x4a7271)
 surroundings()
}
