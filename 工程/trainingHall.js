// 风雨训练馆. Coordinates use the CAD east/north axes; all measures are in metres.
import {group,box,face,rod,tube,beam,copy,edges,pi,cos,sin,hypot,add,mix} from './mesh.js'
import buildings from '../考据/cad/buildings.json'

const white=0xf9f7ed,steel=0xbac4c7,navy=0x233e56,blue=0x204f81,red=0xbb4733
const floor=.76
function panel(x,y,z,w,h,c){
 face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],c)
}
function line(a,b,z,w,c){
 const len=hypot(b[0]-a[0],b[1]-a[1])
 const v=[(a[1]-b[1])*w/len/2,(b[0]-a[0])*w/len/2,0]
 const A=[...a,z],B=[...b,z]
 face([add(A,v,-1),add(B,v,-1),add(B,v),add(A,v)],c)
}
function arc(x,y,r,a,b,z,w,c,n){
 const point=i=>[x+r*cos(a+(b-a)*i/n),y+r*sin(a+(b-a)*i/n)]
 for(let i=0;i<n;i++)line(point(i),point(i+1),z,w,c)
}
function meshNet(span,h,z,step,colour){
 // Actual threads with a continuous white fabric tape across the head.
 const radius=step*.037,n=Math.round(span/step),m=Math.round(h/step)
 for(let j=0;j<=n;j++)box(span*(j/n-.5),0,z-h/2,radius,radius,h,colour)
 for(let j=0;j<=m;j++)box(0,0,z-j*h/m,span,radius,radius,colour)
 box(0,0,z-.21*step,span+.04,.014,.74*step,white)
}
function wallsAndRoof(){
 const plan=buildings.find(b=>b.id==='gym').pts
 const lintel=group('风雨馆 · 弧墙护垫和窗下格栅')
 // A repeatable glazing bay faces local +Y. The curved return follows the surveyed polyline.
 for(let x of [-.48,-.226,0,.226,.48])box(x,0,8.1,.012,.1,6.4,0x75818a)
 for(let z of [4.82,6.96,9.13,11.34])box(0,.018,z,.98,.114,.094,0x77888c)
 for(let z of [1.8,3.53,12.23])box(0,0,z,1,.145,.135,steel)
 box(-.49,.015,7.84,.028,.5,14.19,0xe8e7db)
 box(0,.033,1.36,.973,.087,1.18,0x3b7274)
 const window=group('风雨馆 · 高侧采光带','insidePane')
 box(0,-.067,8.09,.953,.035,6.47,0x83a2ad)
 const spans=[]
 for(let [a,b] of edges(plan)){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy)
  if(L<.5)continue
  const count=Math.max(1,Math.round(L/3.95)),angle=Math.atan2(dy,dx)
  for(let i=0;i<count;i++){
   const [x,y]=mix(a,b,(i+.5)/count),s=L/count
   const u=x-.339*dy/L,v=y+.339*dx/L
   if(L>120&&(Math.abs(y-84.8)<3.5||Math.abs(y-188.2)<3.5))continue
   copy(lintel,u,v,0,s,angle,1,1)
   copy(window,u,v,0,s,angle,1,1)
  }
 }
 // Transverse lattice trusses stay within the real curved outline. Their length varies at each bay.
 const truss=group('风雨馆 · 屋架下弦与腹杆')
 for(let z of [13.32,14.83])rod([0,0,z],[1,0,z],.088,steel)
 for(let k=0;k<30;k++){
  const a=[k/30,0,k%2?14.83:13.32],b=[(k+1)/30,0,k%2?13.32:14.83]
  for(let side of [-1,1]){
   const q=[a,b,b,a].map((p,i)=>add(p,[0,.043*side,i<2?-.07:.07]))
   face(side<0?q:q.reverse(),steel)
   const v=[a,b,b,a].map((p,i)=>add(p,[0,i<2?-.043:.043,.07*side]))
   face(side>0?v:v.reverse(),steel)
  }
 }
 const lamps=group('风雨馆 · 高杆吊灯')
 tube(0,0,12.68,.021,.021,2.58,navy,6)
 tube(0,0,12.621,.198,.153,.148,navy,9)
 tube(0,0,12.466,.327,.194,.157,steel,12)
 const diffuser=group('风雨馆 · 运动照明','classLight')
 tube(0,0,12.42,.295,.31,.046,white,12)
 for(let y=76;y<203;y+=5.8){
  const xs=[]
  for(let [a,b] of edges(plan))if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
  const lo=Math.min(...xs)+.27,hi=Math.max(...xs)-.24
  if(hi-lo<1)continue
  copy(truss,lo,y,0,hi-lo,0,1,1)
  spans.push({y,lo,hi})
  for(let x=-38;x>lo+1;x-=9){
   copy(lamps,x,y,0,1,0)
   copy(diffuser,x,y,0,1,0)
  }
 }
 group('风雨馆 · 屋面纵梁')
 for(let x=-35;x>=-91;x-=4){
  const rows=spans.filter(q=>x>q.lo&&x<q.hi)
  if(rows.length>1)box(x,(rows[0].y+rows.at(-1).y)/2,14.969,.112,rows.at(-1).y-rows[0].y,.17,0xb9bebc)
 }
}
function sprint(){
 // 国家体育总局报道明确馆内有 100 m 直道。按东侧唯一大于 100 m 的连续边布置。
 group('风雨馆 · 百米直道','track')
 const x=-41.57,y=87
 box(x+3.66,137,.753,8.5,116,.022,0xad4739)
 group('风雨馆 · 直道标线')
 for(let j=0;j<=6;j++){
  const u=x+j*1.22
  panel(u,137,.768,.054,116,white)
  if(!j)continue
  for(let i=1;i<10;i++)panel(u-.135,y+10*i,.769,.27,.053,i%2?white:0xfcc44f)
  for(const segment of ['bc','abdeg','abcdg','bcfg','acdfg','acdefg'][j-1]){
   const h='adg'.includes(segment)
   panel(u-.61+(h?0:'bc'.includes(segment)?.169:-.169),y-1.05+(segment==='g'?0:'abf'.includes(segment)?1:-1)*(h?.362:.181),.769,h?.38:.057,h?.061:.367,white)
  }
 }
 for(let v of [y,y+100])panel(x+3.66,v,.77,7.37,.065,white)
}
function hoops(){
 // Basket keyed to the basketball floor, one prototype rotated for the opposite end.
 const goal=group('风雨馆 · 移动篮球架和篮网')
 box(0,16.1,.324,1.58,1.76,.54,navy)
 for(let side of [-1,1]){
  box(side*.685,16.09,.222,.159,1.846,.122,0x406583)
  for(let y of [15.52,16.71])rod([side*.638,y,.113],[side*.797,y,.113],.109,0x34383a,10)
  rod([side*.555,15.65,.29],[side*.484,14.952,2.594],.089,steel)
  rod([side*.456,14.99,2.54],[side*.457,12.88,3.386],.086,steel)
  rod([side*.5,16.87,.593],[side*.471,14.96,2.538],.057,steel)
  box(side*.864,12.8,3.432,.072,.118,1.087,white)
 }
 box(0,14.928,1.392,1.287,.433,2.559,blue)
 box(0,13.978,2.571,1.219,2.287,.225,blue)
 box(0,12.8,3.436,1.79,.073,1.064,0x8fa8b2)
 for(let z of [2.918,3.935])box(0,12.755,z,1.8,.057,.064,white)
 for(let z of [3.026,3.477])box(0,12.745,z,.604,.04,.045,white)
 for(let x of [-.28,.28])box(x,12.745,3.25,.044,.04,.46,white)
 box(0,12.668,3.03,.17,.233,.084,red)
 const node=(i,t)=>[cos(i*pi/8)*(.233-t*.086),12.425+sin(i*pi/8)*(.233-t*.086),3.05-.41*t]
 for(let k=0;k<16;k++){
  rod(node(k,0),node(k+1,0),.015,0xd34317)
  for(let j=0;j<4;j++){
   for(let side of [-1,1])rod(node(k+j*.5,j/4),node(k+j*.5+side*.5,(j+1)/4),.0037,white,3)
  }
 }
 for(let angle of [0,pi])copy(goal,-60,136,.77,1,angle)
}
function basketball(){
 group('风雨馆 · 篮球场木地面','desks')
 box(-60,136,.757,20,35.6,.026,0xb78855)
 const maple=group('风雨馆 · 拼花枫木','desks')
 for(let k=0;k<20;k++){
  let y=-17.8
  const colours=[0xdcae71,0xe6b87e,0xd2a269,0xd8aa73,0xd5a16a,0xe2b176,0xe8ba80]
  for(let i=0;y<17.8;i++){
   const b=Math.min(17.8,y+(i===0?1.35+k*1.83%2.2:2.2))
   if(b>y+.01)panel(.1+.2*k,(y+b)/2,0,.1985,b-y-.003,colours[(k*17+i*13)%7])
   y=b
  }
 }
 for(let j=0;j<5;j++)copy(maple,-70+4*j,136,.772,1,0)
 group('风雨馆 · 篮球场边线与油漆区')
 const stripe=0xfff9ef,z=.781
 for(let side of [-1,1]){
  const end=136+14*side,basket=end-side*1.575,free=end-side*5.8
  panel(-60,end,z,15.04,.064,stripe)
  panel(-60+7.5*side,136,z,.064,28,stripe)
  panel(-60,end-2.9*side,.775,4.91,5.8,0xae5235)
  panel(-60,free,z,4.94,.067,stripe)
  arc(-60,free,1.8,0,2*pi,z,.056,stripe,42)
  const angle=Math.asin(6.6/6.75),mid=-side*pi/2
  arc(-60,basket,6.75,mid-angle,mid+angle,z,.062,stripe,60)
  arc(-60,basket,1.25,mid-pi/2,mid+pi/2,z,.054,stripe,20)
  for(let k of [-1,1]){
   panel(-60+2.45*k,end-2.9*side,z,.06,5.8,stripe)
   const delta=1.575+Math.sqrt(6.75**2-6.6**2)
   panel(-60+k*6.6,end-side*delta/2,z,.062,delta,stripe)
   for(let i=0;i<4;i++)panel(-60+2.53*k,end-side*(1.75+i*.93),z,.183,.053,stripe)
  }
 }
 panel(-60,136,z,15,.058,stripe)
 arc(-60,136,1.8,0,pi*2,z,.059,stripe,46)
 hoops()
}
function badminton(){
 const court=group('风雨馆 · 羽毛球场')
 box(0,0,.006,8.24,16.85,.023,0x327f74)
 for(let i=-8;i<=8;i++)panel(i*.49,0,.018,.008,16.85,0x3f887e)
 for(let side of [-1,1]){
  for(let x of [2.59,3.05])panel(side*x,0,.022,.042,13.43,white)
  for(let y of [1.98,5.94,6.7])panel(0,side*y,.022,6.14,.04,white)
  panel(0,4.34*side,.022,.041,4.72,white)
  const u=side*3.09
  box(u+side*.17,0,.092,.47,.52,.149,0x164682)
  box(u+side*.2,0,.153,.31,.49,.064,0x2263aa)
  tube(u,0,.137,.039,.035,1.439,0xf6bb37,8)
  rod([u,0,.78],[u+.36*side,0,.207],.024,0xdeb038)
 }
 meshNet(6.18,.761,1.571,.047,0x30353a)
 for(let x of [-69,-60,-51])copy(court,x,106,floor,1,0)
}
function pingPong(){
 const table=group('风雨馆 · 乒乓球台')
 for(let k of [-1,1]){
  box(0,k*.686,.74,1.525,1.368,.04,0x285794)
  box(0,k*.686,.679,1.499,1.349,.079,0x203d5f)
  panel(0,k*1.359,.762,1.524,.021,white)
  panel(k*.7525,0,.762,.02,2.74,white)
  box(0,k*.987,.196,1.276,.053,.067,red)
  box(0,k*.29,.128,1.23,.073,.084,0x25466e)
  for(let side of [-1,1]){
   const x=side*.558
   box(x,k*1.119,.325,.058,.071,.65,red)
   box(x,k*1.119,.031,.086,.094,.057,navy)
   box(x,k*.29,.376,.059,.074,.534,0x21406a)
   box(x,k*.612,.262,.052,.995,.041,0x353a46)
   rod([x,k*1.09,.179],[x,k*.3,.56],.023,steel)
   rod([x-.037,k*.29,.065],[x+.037,k*.29,.065],.064,0x323538,10)
   rod([x-.04,k*.29,.065],[x+.04,k*.29,.065],.031,steel,10)
  }
  tube(k*.89,0,.708,.013,.013,.211,navy,6)
  box(k*.795,0,.714,.216,.057,.035,navy)
 }
 panel(0,0,.762,.004,2.74,white)
 meshNet(1.782,.1525,.914,.018,0x182736)
 for(let y of [163,171])for(let x of [-67,-61,-55,-49])copy(table,x,y,floor,1,0)
 group('风雨馆 · 乒乓球训练区')
 panel(-58,167,.755,24,16,0x9e5041)
 for(let k=-5;k<=5;k++)panel(-58+k*2,167,.756,.009,16,0x894739)
 const divider=group('风雨馆 · 蓝色挡球板')
 box(0,0,.372,1.949,.018,.702,0x175593)
 box(0,0,.724,1.98,.038,.035,navy)
 box(0,-.012,.613,1.96,.007,.014,0x78b0c6)
 for(let k of [-.967,.967]){
  box(k,0,.38,.029,.035,.72,navy)
  box(k,0,.022,.044,.369,.043,navy)
 }
 for(let i=0;i<12;i++)copy(divider,-69+2*i,175,floor,1,0)
}
export function trainingHall(){
 wallsAndRoof()
 sprint()
 basketball()
 badminton()
 pingPong()
}

export function poolEquipment(px,py){
 // The west rows meet the existing gallery. Lines 2592 and 2593 close against the gym wall.
 const ivory=0xf2eee3,steelBlue=0x5d8197
 group('游泳池 · 西侧柱廊与地坪')
 box(-25.88,136.67,1.009,11.43,56.73,.21,0xccc6b4)
 box(-20.06,136.67,7.377,.336,56.8,.368,ivory)
 const colonnade=group('游泳池 · 西侧遮阳格栅')
 box(0,0,4.252,.359,.392,6.301,ivory)
 box(-3.707,0,7.422,7.55,.274,.279,ivory)
 box(0,0,1.404,.437,.441,.617,steel)
 rod([0,0,5.66],[-2.7,0,7.333],.069,steelBlue)
 for(let j=0;j<12;j++)box(-3.707,.293+j*.577,7.614,7.71,.238,.143,ivory)
 for(let j=0;j<8;j++)copy(colonnade,-20.06,108.47+7.04*j,0,1,0)
 box(-20.06,164.79,4.252,.359,.392,6.301,ivory)
 // Light, open-sided, partly drawn shades are an estimate. The support cables continue over the uncovered bays.
 group('游泳池 · 张索与活动遮阳篷')
 const x0=px-13.45,x1=px+13.45
 for(let j=0;j<=6;j++){
  const y=py+8.6*(j-3)
  for(let x of [x0,x1]){
   box(x,y,1.23,.331,.331,.224,steelBlue)
   tube(x,y,1.338,.106,.085,4.967,ivory,9)
   tube(x,y,6.233,.119,.119,.115,steelBlue,9)
   for(let side of [-1,1])if(j+side>=0&&j+side<=6)rod([x,y,5.076],[x,y+side*1.54,6.206],.043,steelBlue)
  }
  for(let x of [x0,x1])if(j<6)rod([x,y,6.25],[x,y+8.6,6.25],.083,steelBlue)
  rod([x0,y,6.267],[x1,y,6.267],.026,steelBlue)
 }
 const fabric=group('游泳池 · 百叶遮阳布')
 const vertex=(i,j)=>[-13.45+26.9*i/20,j*8.6/16,6.22-.73*sin(pi*i/20)-.113*(j%2)]
 for(let i=0;i<20;i++)for(let j=0;j<16;j++){
  const cloth=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)]
  face(cloth,j<2||j>13?0x638b9e:0xe2ebea)
  face(cloth.reverse(),j<2||j>13?0x588399:0xcbd9dc)
 }
 for(let y of [0,8.6])for(let i=0;i<20;i++)rod(vertex(i,y?16:0),vertex(i+1,y?16:0),.029,steelBlue,4)
 for(let j of [0,2,3,5])copy(fabric,px,py+(j-3)*8.6,0,1,0)
 const flags=group('游泳池 · 仰泳转身标志绳')
 for(let k of [-1,1])tube(k*12.91,0,1.12,.043,.035,2.514,steel,8)
 const p=u=>[u,0,3.426+.174*(u/12.91)**2]
 for(let i=0;i<52;i++){
  const a=-12.91+i*25.82/52,b=a+25.82/52
  rod(p(a),p(b),.012,navy,4)
  const flag=[p(a+.037),p(b-.037),add(p((a+b)/2),[0,.058,-.36])]
  face(flag,i%2?white:blue)
  face(flag.reverse(),i%2?white:blue)
 }
 for(let side of [-1,1])copy(flags,px,py+side*20,0,1,0)
 const chair=group('游泳池 · 救生椅与浮圈')
 for(let y of [-.32,.32]){
  for(let side of [-1,1])rod([side*.462,y,0],[side*.263,y,1.976],.037,steel)
  rod([-.26,y,1.94],[.26,y,1.94],.039,steel)
 }
 for(let j=0;j<6;j++)box(-.43+.033*j,0,.227+.294*j,.145,.697,.05,white)
 box(0,0,1.592,.56,.682,.074,0xf47735)
 box(-.247,0,1.786,.057,.682,.47,0xe96626)
 const rim=i=>[-.438,.267*cos(i*pi/16),1.158+.267*sin(i*pi/16)]
 for(let i=0;i<32;i++)rod(rim(i),rim(i+1),.053,i%8<2?white:0xf27326,7)
 for(let side of [-1,1])copy(chair,px+side*13.42,py+side*6,1.12,1,side===1?pi:0)
}
