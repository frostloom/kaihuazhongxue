import {surroundings,districtMask} from './surroundings.js'
import {avenue,planting,local} from './avenue.js'
import {group,copy,rand,unit,cross,sub,mix,tint,ring,add,tube,slab,box,beam,face,rod,pi,pick,cos,sin,hypot,min,max,round,abs,edges,atan2} from './mesh.js'
import {ground,smooth} from './height.js'
import {nearSteps} from './approachPlan.js'
import {outdoorSteps} from './steps.js'
import {perimeter} from './perimeter.js'
import {southCourt} from './gateCourt.js'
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
  if(kind==='new'||(s>4&&s<177&&r>-4&&r<16)||hypot(x-117.3005,y+229.353)<24||nearSteps(x,y,.71))continue
  const small=kind!=='gc122'
  if(small&&(rand()<.32||seen.some(([u,v])=>hypot(x-u,y-v)<5.5)))continue
  const k=pick([1,1,1,1,1,1,2,2,2,2,3,4,5,6,6])
  let size=(small?.72:.93)*(.76+rand()*.43)
  if(k===4||k===5)size*=.81
  tree(x,y,ground(x,y),k,size)
  seen.push([x,y])
 }
 // The canopy on the orthophoto fills the wedges north of 崇文馆 and west of the court path.
 // Keep the diagonal path and its junctions free. Reuse the existing tree species.
 const grove=[[-142.4,36.7,1],[-137.5,35.6,2],[-126.8,37.7,1],[-122,36.1,1],[-118.8,30.5,2],
  [-114.7,34.1,1],[-112.4,28.9,6],[-166.8,33.7,1],[-178.1,33.8,2],[-190.2,35.7,1],
  [-97.2,96.8,2],[-94.9,104.4,1],[-96.7,117.5,1],[-97.4,134.6,2],[-95.6,153.8,1]]
 let added=0
 group('篮球场 · 林下树皮和白灰保护层')
 for(const [x,y,k] of grove){
  if(seen.some(([u,v])=>hypot(x-u,y-v)<3.4))continue
  const z=ground(x,y),size=.89+.083*sin(x*3.42)
  tree(x,y,z,k,size);added++
  tube(x,y,z,.168*size,.134*size,1.03,0xdddcd1,11)
 }
 console.log('Campus trees',47+seen.length+added)
 // Landscape plan 1150F, the tree at the corner of the L-shaped seat.
 tree(81.15,-228.023,-.963,1,.86)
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
    if(inside(x,y,p)&&!nearSteps(x,y,.64))copy(g,x,y,ground(x,y),.75+rand()*.27,rand()*pi)
   }
  }
 }
 // Restore omitted survey points first, then fill only the larger gaps on the garden plan.
 // A separate pass leaves the spacing of the two ginkgo rows unchanged.
 let filled=0
 // Orthophoto shows a wooded bank south of the dining terrace. Stagger the
 // understorey here and on the west side of the dormitory entrances.
 const bankTrees=[[79,-28],[86,-24],[96,-27],[102,-25],[91,-32],[73,-25],
  [53,-59],[59,-61],[51,-83],[57,-90],[61,-83],[68,-95],[65,-88],[49,-64]]
 for(const [x,y,kind] of [...trees,...bankTrees]){
  const [s,r]=local(x,y)
  if((s>-12&&s<181&&r>-5&&r<20)||nearSteps(x,y,2.25)||y< -198||
     (x>4&&x<133&&y>53&&y<223)||hypot(x-117.3,y+229.35)<25)continue
  if(seen.concat(grove).some(([u,v])=>hypot(x-u,y-v)<(kind==='new'?6.7:kind?4.65:3.45)))continue
  if(!islands.some(([p,...holes])=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>
    inside(x+a,y+b,p)&&!holes.some(h=>inside(x+a,y+b,h)))))continue
  tree(x,y,ground(x,y)+.04,pick([1,1,1,2,2,3,4,5,6]),.56+rand()*.28)
  seen.push([x,y]);filled++
 }
 console.log('Infill trees',filled)
 // Groups under the trees, concentrated on the bank south of 思源楼 and
 // along the wooded court margins. Only plant inside the lawn polygons.
 const clusters=[[78,-22],[88,-27],[96,-23],[102,-29],[48,-34],[39,-57],
  [53,-63],[60,-61],[50,-80],[56,-82],[63,-92],[64,-85],[70,-94],
  [56,-87],[71,-113],[92,-121],[60,-139],[120,-91],[-124,36],[-136,36],
  [-160,35],[-184,31],[-97,104],[-96,131],[-96,150],[-79,33],[-65,38]]
 for(const [cx,cy] of clusters){
  for(let j=0;j<32;j++){
   const x=cx+rand()*8-4,y=cy+rand()*4-2
   if(nearSteps(x,y,1.2)||!islands.some(([p,...holes])=>inside(x,y,p)&&!holes.some(h=>inside(x,y,h))))continue
   const h=.35+.58*rand()
   copy(bushes[j%7===0?1:j%3?0:2],x,y,ground(x,y)-.05,h,rand()*pi,h*.91,h*.95)
  }
 }
}
export function landscape(){land();outdoorSteps();scenery();perimeter();orchard()}

function groundFace(p,c,dz=0){
 // Bisect long edges in the sloped sections to match the graded lawns.
 let [a,b,c1]=p,large=0,i=0
 for(let j=0;j<3;j++){
  const u=p[j],v=p[(j+1)%3]
  const d=hypot(...sub(u,v))
  if(d>large){large=d;i=j}
 }
 // Match the subdivision on shared edges. Using the triangle centroid could leave
 // an open seam opposite the first flight of steps on the sloped dormitory paths.
 let refine=0
 if(large>1.38&&max(a[0],b[0],c1[0])>30&&min(a[0],b[0],c1[0])<105&&
    max(a[1],b[1],c1[1])>-140&&min(a[1],b[1],c1[1])<40){
  for(let j=0;j<3;j++){
   const u=p[j],v=p[(j+1)%3],length=hypot(...sub(u,v))
   if(length>Math.max(1.38,refine)&&nearSteps(...mix(u,v,.5),length*.5+1.5)){
    i=j;refine=length
   }
  }
 }
 if(large>5.2||refine){
  const u=p[i],v=p[(i+1)%3],w=p[(i+2)%3],m=mix(u,v,.5)
  if(refine||large>32||abs(ground(...u)-ground(...v))>.03||abs(ground(...m)-ground(...u))>.025){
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
  if(nearSteps(...mix(a,b,.5),1.5))continue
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
 for(let p of soil.greens)groundFace(p,0x7c9952,.055)
 group('路缘石')
 for(let [p] of islands)for(let [a,b] of edges(p))if((local(...a)[0]>170||local(...a)[1]<4||local(...a)[1]>10)&&hypot(...sub(b,a))>.36)contour(a,b,.055,5,.127,0xd2cdbb)
 // 图 1054D–10552 的平行铺装线与卫星影像的浅色斜带。总图未标长阶或高差。
 // 让东南侧与 C 栋前场齐平，保留分块石材和可研第 13 页可见的灰色分隔线。
 group('崇化广场 · 东南铺装带','paving')
 const A=[-79.5,-40.2],B=[-16.4,-18.3],ang=atan2(B[1]-A[1],B[0]-A[0])
 const nx=sin(ang),ny=-cos(ang),segs=27,segL=hypot(...sub(B,A))/segs
 for(let i=0;i<segs;i++){
  const [x,y]=mix(A,B,(i+.5)/segs)
  for(const d of [.34,1.02,1.7]){
   box(x+d*nx,y+d*ny,-.019,segL-.012,.673,.054,tint(0xd9d6cc,1+.031*sin(i*13+d*7)),ang)
  }
 }
 const borderY=x=>A[1]+(x-A[0])*nx/-ny
 for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){
  let x=-65,y=-12
  if(j===0){
   const ya=max(-36,borderY(x+i*7)+.05)
   if(ya<12)box(x+i*7,(ya+12)/2,-.014,.16,12-ya,.039,0x81949c)
  }else{
   const yy=y+i*6
   const xb=min(-37,A[0]-(yy-A[1])*ny/nx-.21)
   if(xb>-93)box((-93+xb)/2,yy,-.013,xb+93,.15,.039,0x81949c)
  }
 }
 group('崇化广场 · 旗台')
 // Flag-raising platform（2026 总图：4.74 × 2.97 m 旋转台体，长轴 SSE，北、西、南三面短台阶；
 // 可研 p-20 实拍：暗红板饰台身 + 深色勒脚、浅色石栏杆与柱头、白石踏步与斜扶手、白旗杆）。
 {
  const cx=-94.44,cy=-9.74,lx=.352,ly=-.937,ex=.937,ey=.352,ang=atan2(ly,lx)
  const W=(u,v,z)=>[cx+u*lx+v*ex,cy+u*ly+v*ey,z]
  const B=(u,v,z,w,d,h,c)=>box(cx+u*lx+v*ex,cy+u*ly+v*ey,z,w,d,h,c,ang)
  const zd=.90,maroon=0x6e392f,stoneC=0xd6d3c9,Z0=zd+.08
  B(0,0,.06,4.80,3.03,.12,0x3b3835)
  B(0,0,(zd-.10)/2,4.74,2.97,zd+.10,maroon)
  for(let k=-2;k<=2;k++)for(const s of [-1,1]){
   B(k*.95,s*1.495,zd*.5,.035,.03,zd-.22,tint(maroon,.72))
   if(k<2)B(k*.95+.475,s*1.495,zd*.5,.03,.03,zd-.22,tint(maroon,.72))
  }
  for(let k=-1;k<=1;k++)for(const s of [-1,1]){
   B(s*2.38,k*.99,zd*.5,.03,.035,zd-.22,tint(maroon,.72))
   if(k<1)B(s*2.38,k*.99+.495,zd*.5,.03,.035,zd-.22,tint(maroon,.72))
  }
  B(0,0,zd+.03,4.86,3.09,.08,stoneC)
  B(0,0,zd+.073,4.6,2.83,.014,0xcfcabd)
  // 北台阶（u−，5 级，宽 2.62 m）
  for(let k=0;k<4;k++)B(-2.37-(k+.5)*.27,-.17,zd-.18*(k+1)-.12,.27,2.62,.24,stoneC)
  // 西台阶（v−，4 级，宽 2.0 m）
  for(let k=0;k<3;k++)B(-.05,-1.49-(k+.5)*.35,zd-.225*(k+1)-.14,2.0,.35,.28,stoneC)
  // 南台阶（u+，4 级，宽 1.46 m）
  for(let k=0;k<3;k++)B(2.37+(k+.5)*.35,.76,zd-.225*(k+1)-.14,.35,1.46,.28,stoneC)
  // 台阶两侧斜扶手与下端立柱
  const slopeRail=(a,b)=>{
   rod(a,b,.038,0xdedbd1,8)
   rod(add(a,[0,0,-.22]),add(b,[0,0,-.22]),.026,0xdedbd1,6)
  }
  for(const u of [-1.12,1.02]){
   slopeRail(W(u,-1.52,zd+.86),W(u,-2.58,.43))
   B(u,-2.56,.21,.09,.09,.46,stoneC)
  }
  for(const v of [-.05,1.56]){
   slopeRail(W(2.40,v,zd+.86),W(3.46,v,.43))
   B(3.44,v,.21,.09,.09,.46,stoneC)
  }
  for(const v of [-1.50,1.16]){
   slopeRail(W(-2.40,v,zd+.86),W(-3.50,v,.43))
   B(-3.48,v,.21,.09,.09,.46,stoneC)
  }
  // 台面石栏杆：朝广场一侧（v+）整段；西、南两侧在台阶处留口。
  const deckRail=(a,b)=>{
   const [wx0,wy0]=W(a[0],a[1],0),[wx1,wy1]=W(b[0],b[1],0)
   const dx=wx1-wx0,dy=wy1-wy0,L=hypot(dx,dy),ra=atan2(dy,dx),n=max(1,round(L/1.15))
   for(let i=0;i<=n;i++){
    const x=wx0+dx*i/n,y=wy0+dy*i/n
    box(x,y,Z0+.44,.17,.17,.88,stoneC,ra)
    box(x,y,Z0+.91,.23,.23,.06,0xe2dfd5,ra)
    tube(x,y,Z0+.94,.078,.02,.1,0xe6e3d9,8)
   }
   box((wx0+wx1)/2,(wy0+wy1)/2,Z0+.86,L,.15,.13,0xdedbd1,ra)
   box((wx0+wx1)/2,(wy0+wy1)/2,Z0+.14,L,.085,.075,stoneC,ra)
   for(let i=0;i<n;i++)for(const f of [.25,.5,.75]){
    const x=wx0+dx*(i+f)/n,y=wy0+dy*(i+f)/n
    box(x,y,Z0+.5,.055,.055,.72,stoneC,ra)
   }
  }
  deckRail([-2.30,1.42],[2.30,1.42])
  deckRail([-2.30,-1.42],[-1.12,-1.42])
  deckRail([1.02,-1.42],[2.30,-1.42])
  deckRail([2.30,-1.42],[2.30,-.04])
  deckRail([-2.30,1.14],[-2.30,1.42])
  // 三根白色旗杆（中杆最高），中杆挂国旗
  const poles=[]
  for(const [u,hh] of [[-2,14.7],[0,15.9],[2,14.7]]){
   const [px,py]=W(u,-.2,0)
   tube(px,py,zd+.55,.17,.17,.44,0xc9cccc,14)
   tube(px,py,zd+.95,.1,.06,hh,0xe9ecec,12)
   tube(px,py,zd+.95+hh-.02,.068,.02,.15,0xd9b25a,8)
   poles.push([px,py,zd+.95+hh])
  }
  const [fx,fy,fz]=poles[1],ft=fz-.25
  // Both faces and the five stars follow the same folded 30 by 20 grid.
  const cloth=(u,v,side)=>[fx+.12*u,fy+.157*sin(.245*u)+side,ft-.12*v-.014*u]
  for(const side of [-1,1]){
   for(let i=0;i<60;i++){
    const a=i/2,b=a+.5,d=.003*side
    const p=[cloth(a,0,d),cloth(b,0,d),cloth(b,20,d),cloth(a,20,d)]
    face(side>0?p:p.reverse(),0xe13223)
   }
   const star=(u,v,r,tilt)=>{
    const point=(i,t)=>{
     const a=tilt+i*pi/5,len=(i%2?.382:1)*r*t
     return cloth(u+sin(a)*len,v-cos(a)*len,.014*side)
    }
    for(let i=0;i<10;i++)for(let j=0;j<4;j++){
     const p=[point(i,j/4),point(i,(j+1)/4),point(i+1,(j+1)/4)]
     if(j)p.push(point(i+1,j/4))
     face(side>0?p:p.reverse(),0xffdd4f)
    }
   }
   star(5,5,3,0)
   for(const [u,v] of [[10,2],[12,4],[12,7],[10,9]])star(u,v,1,atan2(5-u,v-5))
  }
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
// Past the two clipped OSM endpoints, carry the water out of the aerial framing.
// Only the short seam on each polygon is surveyed. The distant bends are scenic.
const extensions=[
 [[200.45,833.79],[367.88,804.81],[416,887],[478,980],[540,1105],[650,1410],[493,1410],[399,1150],[330,1020],[271,947],[224,887]],
 [[807.65,-621.42],[802.24,-792.6],[934,-821],[1044,-887],[1206,-956],[1420,-979],[1420,-830],[1260,-808],[1098,-751],[956,-666]]
]
function ridges(x,y){
 let d=max((x-275)*.94+y*.077,(y-308)*.9+(x-230)*.16,-x-468,-y-527,(-x+y-500)*.67,(-x-y-642)*.66)
 let noise=sin(x*.018+y*.006)*14+sin(y*.025-x*.009)*16+sin(x*.04+y*.04)*7+cos(x*.066-y*.032)*4
 if(d<=-2||inside(x,y,map.water))return -3.48
 let shoulder=min(distanceToLine(x,y,map.water)-23,distanceToLine(x,y,map.road)-31)
 if(y>690||x>670){
  const bank=y>690?extensions[0]:extensions[1]
  if(inside(x,y,bank))return -3.48
  shoulder=min(shoulder,distanceToLine(x,y,bank)-23)
 }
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
   if(p[0]<16||p[0]>172||(p[0]>38&&p[0]<69))continue
   copy(fence,p[0],p[1],-1.27,1,atan2(v[1],v[0]))
  }
 }
 group('校前广场')
 // A gently sloped transition around the road bend.
 for(let i=0;i<2;i++){
  const a=[82-i*6,-217-i*3.7],b=i?[90,-213.9]:[93.66,-210.72]
  beam(a,b,-.13-.44*i,2.45,.3,0xb8b5aa)
 }
 const apron=[[13,-236],[35,-255],[108,-304],[155,-252],[146,-212],[143,-200],[105,-204],[80,-217],[56,-238.75],[29,-221]]
 slab(apron,-3.47,-1.33,0xb0b0a7)
 southCourt()
 group('校前广场 · 扇形铺装','paving')
 {
  const Z=-1.33
  const fx=98.7,fy=-275.5,fz=Z+.08
  const fan=(r0,r1,a0,a1,c,n=1)=>{for(let i=0;i<n;i++){
   const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n
   face([[fx+r0*cos(a),fy+r0*sin(a),fz],[fx+r1*cos(a),fy+r1*sin(a),fz],[fx+r1*cos(b),fy+r1*sin(b),fz],[fx+r0*cos(b),fy+r0*sin(b),fz]],c)
  }}
  // One face per sector. Overlapping inlays produce black wedges in Cycles.
  for(let i=0;i<26;i++)fan(5.4,23.2,i*pi/26,(i+1)*pi/26,Math.floor(i/2)%2?0xc9bda4:0xd9cfb6)
  for(let i=0;i<26;i++){
   const a=i*pi/26,b=a+.012,z=fz+.012
   face([[fx+5.4*cos(a),fy+5.4*sin(a),z],[fx+23.2*cos(a),fy+23.2*sin(a),z],[fx+23.2*cos(b),fy+23.2*sin(b),z],[fx+5.4*cos(b),fy+5.4*sin(b),z]],0xa99f8a)
  }
  fan(2.3,5.4,0,2*pi,0xd8d1c0,28)
  fan(0,2.3,0,2*pi,0xb9ad95,20)
 }
 group('马金溪 · 岸线')
 for(let [p] of soil.bank)slab(p,-3.48,-2.72,0xbeb9a3)
 group('马金溪','river')
 for(let [p] of soil.river)slab(p,-2.72,-2.58,0x4a7271)
 for(const p of extensions)slab(p,-2.72,-2.58,0x4a7271)
 surroundings()
}
