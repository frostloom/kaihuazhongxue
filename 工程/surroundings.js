// 周边为外观参照。几何取自原总图 JMD、DLDW 及两块公开地图，坐标与场地同为米，X 东、Y 北。
// © OpenStreetMap contributors (ODbL 1.0) https://www.openstreetmap.org/copyright
// https://www.openstreetmap.org/way/486269661   https://www.openstreetmap.org/way/548880998
// 东北邻校建筑以图中 AD4、ADB、AE3、CC3、D20、E70、B82 为准。背景住宅
// 的长轴按 OSM 住宅轮廓拟合，临校侧另核对 CAD 16E7、16ED、16E9 等。
// 以上地图对象主要编辑于 2019–2022 年。墙面、坡屋顶、绿化及未标层数均为示意。
import {group,copy,face,box,beam,slab,rod,tube,tint,ring,unit,sub,add,pi,cos,sin,hypot,round,max,min,abs} from './mesh.js'
import {smooth} from './height.js'

const north=[[134,-4],[229,-4],[233,29],[240,84],[243,90],[286,113],[300,131],[317,165],[347,205],[328,220],[276,255],[246,299],[240,303],[181,303],[165,300],[145,285],[132,269],[118,252],[110,240],[110,222],[114,213],[121,193],[127,173],[134,147]]
const south=[[143,-222],[154,-216],[162,-198],[211,-161],[260,-159],[337,-224],[383,-231],[445,-235],[448,-243],[386,-462],[351,-449],[248,-385],[143,-319.5],[119,-306],[118,-246]]
// Center, principal length, width, orientation, floor count. The two short
// wings of no. 55 follow its bend. Use annotated eaves on nos. 53 and 55.
const housing=[
 [227.8,-358.1,30.2,15.2,-32,3],
 [197.3,-338.7,30.3,15.1,-32,3],
 [166.6,-319.6,30.1,15.2,-32.1,3],
 [383.8,-344.1,43.5,13.4,-15.8,6],
 [404.2,-281.5,43.5,13.3,-12.9,6],
 [400.3,-315.9,29.9,13.2,-14.2,6],
 [247.4,-238,46.4,14.1,0.5,6],
 [199.8,-237.2,31,13.6,-0.2,6],
 [350.3,-254.1,44.3,13.5,-5.1,6],
 [302.8,-248.8,26.4,13.2,-8.7,6],
 [325.7,-355,44.5,17.9,-10.2,3],
 [332.9,-330.4,44.6,17.9,-10.2,3],
 [339.9,-306,44.5,18,-10.2,3],
 [348,-280.6,44.5,17.9,-10.2,3],
 [275.9,-324.5,16.8,14.5,-8.6,3],
 [297.8,-328.4,16.8,14.5,-8.6,3],
 [305.5,-303.7,16.7,14.5,-8.6,3],
 [283.6,-299.8,16.7,14.5,-8.6,3],
 [312.3,-278,16.8,14.5,-8.6,3],
 [291.2,-274.7,16.8,14.5,-8.6,3],
 [285.7,-352.3,16.8,14.5,-10.6,3],
 [225.8,-323.3,17.3,16.9,-9.2,3],
 [248.3,-331.1,17.2,16.9,-9.2,3],
 [240,-300,44.5,15.9,-10.9,3],
 [244.6,-275.3,44.5,15.9,-10.9,3],
 [196.9,-268.9,44.5,15.9,-9.2,3],
 [191.6,-296,43.9,17.5,-12.2,3],
 [146.8,-288.1,17.5,11,89,3,10.87],
 [151.6,-269,17.6,11.6,67,3,10.87],
 [168.5,-224.9,30.3,12.8,75.3,3,10.68],
 [187.9,-188.6,47.5,12.9,37.1,6],
 [230.7,-171.2,36.2,12.8,0.5,6],
 [239.8,-205.1,57.7,13.9,0,6],
 [273.3,-386,30.3,15.1,-32,3],
 [303.8,-405.4,30.3,15.1,-32,3],
 [333.4,-423,30.2,15.1,-26.6,3],
 [363.6,-440,30.2,15.2,-26.7,3],
 [375.4,-374.5,43.5,13.4,-15.7,6],
 [365.1,-405.3,43.5,13.4,-15.7,6],
 [414.4,-247.6,46.3,13.2,-5.6,6],
 [329.9,-382.7,16.8,14.5,-10.6,3],
 [309.7,-376.9,16.7,14.5,-10.7,3]
]
const school=[
 [184,11.3,79.4,10.7,-0.45,6],
 [184,46,79.4,10.7,-0.45,6],
 [184,81,79.4,10.7,-0.45,6],
 [215,187.5,67.6,11.3,0,5],
 [215,223.5,67.6,11.3,0,5],
 [207,266.4,85.6,20.7,-0.4,5],
 [295.5,192.9,51,10.7,0,6],
 [283.9,222,28.2,10,0,6],
 [271.2,147.8,31.1,36,0,4],
 [263,122.2,28.6,14.5,0,3],
 [191.2,205.3,11.4,24.4,0,5],
 [184.5,242.58,5.2,26.95,0,5],
 [271.6,207.55,3.5,18.77,0,6]
]
const lanes=[
 [[124,-307],[128,-304],[129,-268],[131,-254],[145,-249],[158,-251],[169,-252]],
 [[169,-252],[172.9,-245],[179,-222],[186,-204],[210,-185],[247,-182],[266,-182]],
 [[169,-252],[183,-250],[253,-250],[269,-253],[285,-257],[319,-263],[366,-268],[375,-266],[385,-260],[426,-261]],
 [[334,-405],[345,-385],[353,-351],[360,-334],[365,-318],[372,-301],[376,-285],[374,-266]],
 [[169,-252],[163,-272],[161,-289],[164,-298],[167,-303],[221,-337],[254,-357],[264,-363],[327,-403],[337,-407],[379,-420]],
 [[237,-377],[253,-356],[260,-341],[267,-313],[283,-258]],
 [[249,-384],[263,-363]],
 [[257,-352],[266,-365],[319,-400]]
]
const drives=[
 [[138,-2],[138,28],[138,66],[138,148],[135,158],[127,188],[117,222],[117,236],[122,244],[130,255],[148,278],[164,291],[174,296],[221,296],[233,293],[247,288],[259,269],[256,183],[240,159],[231,147],[230,101],[229,65],[228,36],[225,29],[217,26],[138,26]],
 [[137,62],[229,62]],
 [[137,95],[228,95]],
 [[150,178],[247,177],[256,183]],
 [[196,242],[256,242]],
 [[200,205],[256,205]],
 [[256,205],[267,205]],
 [[276,205],[305,205],[305,226],[302,231],[261,231]],
 [[257,181],[272,176],[280,176],[294,180],[308,180]],
 [[231,147],[250,147]],
 [[241,93],[246,98],[279,113.35],[302,149],[328,193],[329,210],[309,221]],
 [[118,227],[152,227],[157,243],[157,278]],
 [[153,227],[153,178]]
]
function dist(p,a,b){
 const vx=b[0]-a[0],vy=b[1]-a[1],x=p[0]-a[0],y=p[1]-a[1]
 const t=min(1,max(0,(x*vx+y*vy)/(vx*vx+vy*vy||1)))
 return hypot(x-t*vx,y-t*vy)
}
function edgeDistance(p,poly){
 const [x,y]=p
 let d=Infinity,hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j]
  d=min(d,dist(p,a,b))
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit
 }
 return hit?-d:d
}
// A flat apron keeps even coarse triangles of the neighbouring terrain
// below the terraces. The edge returns to the existing hillside gradually.
export function districtMask(x,y){
 if(x<33||x>525||y< -538||y>379)return 0
 const outline=y< -80?south:north
 return 1-smooth(27,75,edgeDistance([x,y],outline))
}
export function surroundings(){
 residential()
 neighbouringSchool()
 grounds()
 gardens()
}
function residential(){
 group('清水湾 · 一品梧墅台地','context')
 slab(south,-3.8,-1.4,0x998e7b,0x828c63)
 slab([[120.3,-305.3],[124.8,-315.3],[131.3,-319.2],[127.3,-305.2]],-3.7,-1.365,0x938e84,0x85817c)
 pave(lanes,-1.4,true)
 group('清水湾 · 一品梧墅住宅','context')
 housing.forEach((spec,i)=>building(spec,i,-1.4,false))
}
function neighbouringSchool(){
 group('东北邻校 · 台地','context')
 slab(north,-3.8,.3,0x978e87,0x87916c)
 pave(drives,.3,false)
 group('东北邻校 · 教学与生活区','context')
 school.forEach((spec,i)=>building(spec,i,.3,true))
}

// A local frame per façade keeps the reveals and roof seams parallel.
function frame([x,y,w,d,degrees]){
 const a=degrees*pi/180,u=cos(a),v=sin(a)
 const p=(i,j,z)=>[x+i*u-j*v,y+i*v+j*u,z]
 const mass=(i,j,z,b,l,h,c)=>box(...p(i,j,z),b,l,h,c,a)
 return {p,mass}
}
function roof(p,w,d,z,h,col){
 const x=w/2,y=d/2,r=max(x-y*.7,.2),a=p(-x,-y,z),b=p(x,-y,z),c=p(x,y,z),e=p(-x,y,z),l=p(-r,0,z+h),t=p(r,0,z+h)
 face([a,b,t,l],col)
 face([b,c,t],tint(col,.87))
 face([c,e,l,t],tint(col,.95))
 face([e,a,l],tint(col,1.04))
 rod(l,t,.105,tint(col,1.13),4)
}
function building(spec,index,base,publicUse){
 const [,,length,depth,,levels,eaves]=spec,{p,mass}=frame(spec)
 const dorm=publicUse&&index<=2,link=publicUse&&index>=10,low=!publicUse&&levels<4
 const w=length-(publicUse?.14:1),d=depth-(publicUse?.12:1.65),z=base+.17
 const count=levels,height=eaves??count*(publicUse?(levels===6?3.33:3.93):3.08)
 const top=z+height,dz=height/count
 const wall=(publicUse?[0xd4cbb7,0xdad1bf,0xe2dacc,0xded8ca]:[0xd4c3a7,0xc5b49a,0xd8c9b3,0xcaba9f,0xcebea5])[index%(publicUse?4:5)]
 const stucco=tint(wall,1.095),shadow=tint(wall,.72),tile=[0x534c48,0x505052,0x56524c,0x655448][index%4]
 const stone=publicUse?0x997e69:0x94826f
 mass(0,0,base+.082,w+.84,d+.88,.2,0xbab5a8)
 mass(0,0,z+height/2-.03,w,d,height+.06,wall)
 mass(0,0,z+.44,w+.09,d+.08,.88,stone)
 if(!link){
  mass(0,0,top-.16,w+.37,d+.4,.29,shadow)
  mass(0,0,top+.03,w+.75,d+.75,.18,stucco)
 }
 for(let side of [-1,1]){
  // The side sign is the local Y direction. Flip X on the north wall.
  const panel=(x,z0,span,h,c,out=.034)=>{
   let u=x-span/2,v=x+span/2,j=side*(d/2+out)
   face([p(-side*u,j,z0),p(-side*v,j,z0),p(-side*v,j,z0+h),p(-side*u,j,z0+h)],c)
  }
  const n=max(1,round(w/(dorm?3.83:publicUse?4.36:low?3.97:3.67))),bay=(w-1.65)/n
  for(let floor=0;floor<count;floor++){
   const a=z+floor*dz
   if(!link)panel(0,a+dz-.49,w,.21,shadow,.06)
   for(let i=0;i<n;i++){
    const x=bay*(i-(n-1)/2),door=!floor&&i%(low?2:4)===1
    const u=bay*(publicUse?.72:door?.53:.59),v=door?dz*.79:dz*.52
    const s=a+(door?.03:dz*.29),glass=[0x4f6063,0x56686b,0x637371,0x526667,0x647878,0x819298][(i*13+floor*7+index*3+side+1)%6]
    panel(x,s,u,v,glass,.068)
    panel(x,s+v-.18,u,.18,0x3d4a49,.084)
    if(i%2===0||publicUse)panel(x,s,.092,v,0xb7b8ad,.09)
    if(i%3===1&&floor===0&&!link)panel(x,s+v+.11,u+.38,.15,stucco,.11)
   }
   if(!link&&side<0&&floor>0&&(publicUse||!low)){
    const length=publicUse?w-.94:w*.82
    mass(0,-d/2-.22,a+.16,length,.54,.21,stucco)
    panel(0,a+.3,length,.23,stone,.44)
    panel(0,a+.79,length,.071,0x56585a,.44)
   }
  }
  if(!link)for(let i=1;i<n;i+=low?2:5){
   const x=-side*(i-n/2)*bay
   mass(x,side*(d/2+.15),z+height*.5,.48,.35,height-.16,publicUse?0x9c715c:shadow)
  }
 }
 if(link)return
 for(let side of [-1,1]){
  const x=side*(w/2+.038)
  for(let k=0;k<count;k++){
   let a=z+dz*(k+.29)
   for(let offset of [-.25,.25]){
    const y=d*offset
    face([p(x,y-side*.69,a),p(x,y+side*.69,a),p(x,y+side*.69,a+1.54),p(x,y-side*.69,a+1.54)],0x667478)
   }
  }
 }
 if(publicUse){
  mass(0,0,top+.16,w-.32,d-.22,.18,0x888b87)
  for(let s of [-1,1]){
   mass(0,s*(d*.5-.11),top+.37,w,.21,.56,stucco)
   mass(s*(w*.5-.1),0,top+.37,.2,d,.56,stucco)
  }
  if(index!==9)for(let sign of [-1,1]){
   const ox=sign*w*.32
   mass(ox,1.3,top+1.27,4.46,4.3,2.28,wall)
   mass(ox,1.3,top+2.46,4.91,4.8,.22,0x93948c)
   if(dorm)mass(ox,1.3,top+2.64,4.3,4.14,.15,0x717a7a)
  }
 }else{
  roof(p,w+.88,d+.83,top+.118,min(3.15,d*.225),tile)
  const n=round(w/7.1)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*w/n
   if(low){
    const depth=1.2,cy=-d/2-depth*.5
    mass(x,cy,z+height*.49,2.96,depth,height*.98,stucco)
    for(let k=0;k<count;k++){
     let a=z+dz*(k+.24)
     face([p(x-1.23,cy-.63,a),p(x+1.23,cy-.63,a),p(x+1.23,cy-.63,a+1.78),p(x-1.23,cy-.63,a+1.78)],0x526668)
    }
    roof((i,j,a)=>p(x+i,cy+j,a),3.72,2.21,top-.24,.84,tile)
   }
   if(j%2===0)mass(x,.18,top+2.69,.79,.69,2.15,stone)
  }
 }
}

// Continuous strips with mitred bends. Both the verge and the lane have
// a small vertical offset to keep the street surface clear of the terrace.
function pave(roads,base,home){
 for(const [j,line] of roads.entries()){
  const w=home?[5.7,3.1,4.4,2.1,3.1,3.2,3.1,3.1][j]:j===0?5.2:j===8?2.2:j===10?3.02:4.55
  const rails=line.map((point,i)=>{
   let a=unit(sub(point,line[i-1]||point)),b=unit(sub(line[i+1]||point,point))
   let u=unit(add(a,b)),v=i===0?b:a,k=max(.63,u[0]*v[0]+u[1]*v[1])
   return [point,[-u[1]/k,u[0]/k]]
  })
  for(const [width,level,col] of [[w*.5+.69,base+.02+j*.001,0xc2bbaa],[w*.5,base+.048+j*.002,home?0x85817c:0x797d7d]]){
   const points=rails.map(([p,n])=>[[...add(p,n,-width),level],[...add(p,n,width),level]])
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i]
    face([a,u,v,b],col)
   }
  }
 }
}
function gardens(){
 // The neighbouring grounds are kept in a separate material so the
 // educational campus remains readable in the viewer.
 let state=10493
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 const types=[1,3,4].map((kind,j)=>{
  const trunk=group('街树树干 · '+j,'context')
  tube(0,0,-.08,.152,.087,3.95,0x6c5746,5)
  const leaves=group('街树树冠 · '+j,'forest'+kind)
  const c=[0x5b8050,0x567447,0x568065][j],r=1.65+.18*j
  const a=ring(0,0,r,7),b=ring(.11,.06,r*.81,7,.26)
  for(let i=0;i<7;i++){
   a[i].push(3.13+random()*.58)
   b[i].push(4.87+random()*.42)
  }
  for(let i=0;i<7;i++){
   let k=(i+1)%7
   face([[0,0,1.94],a[k],a[i]],tint(c,.72))
   face([a[i],a[k],b[k],b[i]],tint(c,.86+random()*.15))
   face([b[i],b[k],[.15,0,6.4]],tint(c,1.02+random()*.12))
  }
  return [trunk,leaves]
 })
 for(let [plot,bldgs,roads,base,limit] of [[north,school,drives,.3,137],[south,housing,lanes,-1.4,176]]){
  const occupied=bldgs.map(([x,y,w,d,degrees])=>[x,y,w*.5,d*.5,cos(degrees*pi/180),sin(degrees*pi/180)])
  const all=[]
  function plant(x,y){
   if(all.length>=limit)return
   if(base<0&&hypot(x-117.3005,y+229.353)<24.6)x=142.18
   const q=[x,y]
   if(edgeDistance(q,plot)>-2.22)return
   if(base>0&&((x>141&&x<220&&y>96&&y<165)||(x>260&&x<292&&y>231&&y<251)||(x<186&&x>146&&y>164&&y<256)))return
   if(base<0&&x>266&&x<316&&y< -187&&y> -237)return
   if(occupied.some(([a,b,w,d,u,v])=>abs((x-a)*u+(y-b)*v)<w+2.6&&abs((y-b)*u-(x-a)*v)<d+2.6))return
   if(roads.some(road=>road.some((a,i)=>i&&dist(q,road[i-1],a)<3.53)))return
   if(all.some(([a,b])=>(x-a)**2+(y-b)**2<18))return
   const species=types[Math.floor(random()*types.length)],s=.66+random()*.53,theta=random()*pi
   for(let m of species)copy(m,x,y,base,s,theta,s,s*(.96+random()*.06))
   all.push(q)
  }
  for(const road of roads)for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],u=unit(sub(b,a)),n=[u[1],-u[0]]
   for(let k=2;k<hypot(...sub(a,b));k+=7.8)for(let s of [-1,1])plant(...add(add(a,u,k),n,s*4.8))
  }
  const X=plot.map(p=>p[0]),Y=plot.map(p=>p[1])
  for(let k=0;k<4800&&all.length<limit;k++)plant(min(...X)+random()*(max(...X)-min(...X)),min(...Y)+random()*(max(...Y)-min(...Y)))
  group('邻里 · 树池','context')
  for(const [x,y] of all)slab(ring(x,y,1.29,7),base+.012,base+.012,0x63744b)
 }
}
function grounds(){
 const sand=0xe6ded0
 group('东北邻校 · 广场与球场','context')
 slab([[133,218],[147,166],[181,166],[180,249],[161,250],[160,270],[142,267],[133,244]],.307,.307,0xbeb8aa)
 slab([[143,98],[217,97],[217,161],[144,162]],.304,.324,0x997569)
 // CAD C80 and OSM 548880992 show a single court block. Game lines 
 // inside the envelope are indicative.
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const x=154+17.52*i,y=114+31*j,z=.342
  box(x,y,.329,15,28,.009,0x648681)
  for(let s of [-1,1]){
   box(x+s*7.43,y,z,.12,28,.01,sand)
   box(x,y+13.92*s,z,15,.12,.01,sand)
   box(x,y+11.18*s,.338,4.9,5.48,.008,0x9b7160)
   box(x,y+8.46*s,z,5,.11,.01,sand)
   for(let h of [-1,1])box(x+h*2.42,y+11.17*s,z,.1,5.47,.01,sand)
   tube(x,y+s*14.69,.324,.108,.104,3.5,0x426462,5)
   box(x,y+s*14.63,3.77,1.77,.135,1.04,0xc9d1c9)
  }
  box(x,y,z,15,.12,.01,sand)
  const r=ring(x,y,1.87,18),t=ring(x,y,1.77,18)
  for(let k=0;k<18;k++){
   const next=(k+1)%18
   face([r[k],r[next],t[next],t[k]].map(p=>[...p,z+.01]),sand)
  }
 }
 const pond=[[264,242],[266,238],[271,234],[285,234],[288,238],[288,239],[285,240],[277,244],[270,249],[266,247]]
 slab(pond,.31,.35,0xb1aa92,0x557573)
 for(let i=0;i<pond.length;i++)beam(pond[i],pond[(i+1)%pond.length],.392,.54,.16,0xbbb098)
 group('一品梧墅 · 活动场','context')
 const f=frame([291.5,-212.8,37,18,-52])
 f.mass(0,0,-1.39,36,18,.032,0xa57862)
 f.mass(0,0,-1.37,28,15,.016,0x70867b)
 for(let s of [-1,1]){
  f.mass(s*13.91,0,-1.352,.105,15,.018,sand)
  f.mass(0,s*7.43,-1.352,28,.105,.018,sand)
  f.mass(s*14.31,0,.12,.15,.15,3.05,0x415556)
  f.mass(s*14.31,0,1.94,.12,1.8,1.16,0xc2c9c1)
 }
 f.mass(0,0,-1.352,.106,15,.018,sand)
}
