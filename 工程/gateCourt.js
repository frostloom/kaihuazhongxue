import {group,box,face,beam,slab,copy,rod,tube,add,sub,mix,unit,tint,pi,atan2,sin,cos,hypot} from './mesh.js'
import {wallRun} from './perimeter.js'
import {gateEdge,southLevel} from './gatePlan.js'
import line from './gateLines.json'

const white=0xf5f0dd,stone=0xd7d1bf,steel=0xb9c2c4,dark=0x45505a
const centre=[117.3005,-229.353]
const join=(...names)=>names.flatMap((h,i)=>{
 const p=h.startsWith('-')?line[h.slice(1)].slice().reverse():line[h]
 return i?p.slice(1):p
})
const grade=(x,y)=>Math.hypot(x-centre[0],y-centre[1])<10.66?-1.317:southLevel(x,y)??0
function paint(points,width,colour=white,dashed=false){
 let phase=0
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],len=hypot(...sub(b,a))
  const segments=Math.ceil(len/.6)
  for(let k=0;k<segments;k++){
   const u=mix(a,b,k/segments),v=mix(a,b,(k+1)/segments)
   phase+=len/segments
   if(dashed&&phase%2.95>1.53)continue
   const s=grade(...u)+.091,t=grade(...v)+.091,n=unit([u[1]-v[1],v[0]-u[0],0])
   face([add([...u,s],n,-width/2),add([...v,t],n,-width/2),add([...v,t],n,width/2),add([...u,s],n,width/2)],colour)
  }
 }
}
function trim(points,predicate){
 const out=[]
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length]
  const da=predicate(...a),db=predicate(...b)
  if(da>=0)out.push(a)
  if(da*db<0)out.push(mix(a,b,da/(da-db)))
 }
 return out
}
function approach(asphalt){
 // The forecourt slopes down to the roundabout. Clip the asphalt to narrow
 // grade bands, so the paving cannot bury the kerb and lane markings.
 for(let i=1;i<gateEdge.length;i++){
  const [a,b,r]=gateEdge[i-1],[u,v,w]=gateEdge[i]
  const count=Math.ceil((u-a)/2.4)
  const edge=x=>b+(v-b)*(x-a)/(u-a),foot=x=>edge(x)-r-(w-r)*(x-a)/(u-a)
  for(let j=0;j<count;j++){
   const l=a+(u-a)*j/count,h=a+(u-a)*(j+1)/count
   face([[l,edge(l),.014],[l,foot(l),-1.31],[h,foot(h),-1.31],[h,edge(h),.014]],0xb6b4ac)
   if(l<92||l>126)continue
   let p=trim(trim(asphalt,x=>x-l),x=>h-x)
   p=trim(trim(p,(x,y)=>y-foot(x)),(x,y)=>edge(x)-y)
   // The two long sides share the same section. Triangulate each clipped strip.
   if(p.length>2)for(let k=1;k<p.length-1;k++){
    const poly=[p[0],p[k],p[k+1]].map(([x,y])=>[x,y,grade(x,y)+.068])
    const [A,B,C]=poly
    const sign=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
    if(Math.abs(sign)>.000001)face(sign>0?poly:poly.reverse(),0x777c7c)
   }
  }
 }
}
function island(){
 const [cx,cy]=centre
 const point=(r,a,z)=>[cx+r*cos(a),cy+r*sin(a),z]
 const N=96
 group('校前环岛 · 铺砖与分块缘石','paving')
 tube(cx,cy,-1.311,10.65,10.65,.224,0xb9b4a3,N)
 tube(cx,cy,-1.089,10.174,10.174,.033,0xaf805d,N)
 for(let i=0;i<N;i++){
  const a=i*2*pi/N+.00068,b=(i+1)*2*pi/N-.00068
  face([point(10.16,a,-1.04),point(10.65,a,-1.04),point(10.65,b,-1.04),point(10.16,b,-1.04)],tint(stone,.97+.03*sin(i*14)))
  face([point(10.65,a,-1.12),point(10.65,b,-1.12),point(10.65,b,-1.04),point(10.65,a,-1.04)],0xc0bcb1)
  if(i%4===0)face([point(.62,a,-1.05),point(10.14,a,-1.05),point(10.14,a+.002,-1.05),point(.62,a+.002,-1.05)],0x967558)
 }
 for(let r of [.62,4.63,7.88,9.98])for(let i=0;i<N;i++){
  const a=i*2*pi/N,b=(i+1)*2*pi/N
  face([point(r,a,-1.048),point(r+.026,a,-1.048),point(r+.026,b,-1.048),point(r,b,-1.048)],0xd1a582)
 }
}
function planter(){
 const kit=group('南门 · 活动木花箱与底轮')
 const wood=0x774535
 box(0,0,.285,1.154,.354,.351,0x463f2d)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   box(0,s*.178,.148+i*.095,1.164,.027,.087,i%2?0x996445:0x8a553c)
   box(s*.574,0,.148+i*.095,.03,.35,.087,wood)
  }
  for(let x of [-.57,0,.57]){
   box(x,s*.167,.309,.044,.055,.45,wood)
   box(x,s*.167,.537,.047,.059,.027,0x653729)
   rod([x,s*.148,.047],[x,s*.118,.047],.043,dark,8)
  }
 }
 for(let i=0;i<21;i++){
  const x=.483*sin(i*2.341),y=.102*sin(i*14),h=.59+.13*cos(x*3.7)+.057*sin(i*.792)
  rod([x,y,.455],[x,y,h],.006,0x3c6124,4)
  for(let k=0;k<6;k++){
   const a=2.4*k+1.45*i,z=h-.037-k*.017
   const q=[[x,y,z],[x+.068*cos(a)-.034*sin(a),y+.068*sin(a)+.034*cos(a),z+.046],[x+.118*cos(a),y+.118*sin(a),z+.028],[x+.068*cos(a)+.034*sin(a),y+.068*sin(a)-.034*cos(a),z+.042]]
   face(q,0x49662c);face(q.reverse(),k%2?0x6d9636:0x7a9c41)
  }
  const c=i%3?0xb63737:0xf09191
  tube(x,y,h-.02,.028,.04,.034,c,6)
  tube(x,y,h+.014,.04,.019,.027,tint(c,1.12),6)
 }
 for(let i=0;i<10;i++){
  const [a,b,c]=line[(0x194ed+i).toString(16).toUpperCase()]
  const [x,y]=mix(a,c,.5),z=grade(x,y)+.09
  copy(kit,x,y,z,1,atan2(b[1]-a[1],b[0]-a[0]))
 }
}
function ringRoad(){
 const west=join('-B3A5','-B3A9','-B3A8','-B3AA','-B3A4','-B3AF','3DA8')
 const east=join('-B35D','-B36B','B369','-B36A')
 const path=[...west,[44.66,-257.19],[60.13,-266.24],...east,[117.778,-202.7],[113.517,-203.454],[112.301,-199.722],[100.186,-206.666]]
 group('校前环岛 · 江东南路接驳与校园出入口')
 slab(path,-1.249,-1.249,0x777c7c)
 approach(path)
 island()
 group('校前环岛 · 行车道分隔线与导流线')
 // B368 / 199F fixes the centre. The JT-02 lane line is dashed.
 paint(Array.from({length:145},(_,i)=>[centre[0]+14.6*cos(i*pi/72),centre[1]+14.6*sin(i*pi/72)]),.128,white,true)
 paint(join('163C7','163C3','16F78','164A3'),.132)
 paint(join('1623A').reverse().concat(line['163CB'].slice(1)),.127)
 paint(join('1623B').reverse().concat(line['164F1'].slice(1),line['164F0'].slice().reverse().slice(1)),.127,white,true)
 paint(join('16239','162EC'),.145,0xf3cf7f,true)
 paint(line['163CC'],.138)
 paint(line['16DB7'],.168)
 paint(line['16DCC'],.152)
 paint(line['164EF'],.144)
 for(let k=0x16290;k<=0x162a4;k++)paint(line[k.toString(16).toUpperCase()],.4)
 // Outer curb and white crossing, as seen on the north side of the ring in the aerial.
 for(let p of [east,west]){
  for(let j=p===west?2:1;j<p.length;j++){
   const a=p[j-1],b=p[j]
   const A=[...a,grade(...a)+.079],B=[...b,grade(...b)+.079]
   rod(A,B,.093,stone,5)
  }
 }
 for(let j=-4;j<=4;j++){
  const x=119.94+j*.719
  paint([[x,-209.3],[x,-207.25]],.345)
 }
 // Tapered yellow painted splitter at the fork, modelled with open hatching.
 for(let side of [-1,1])paint([[92.9,-245],[98.9-.41*side,-242.15+.922*side]],.162,0xefd28d)
 for(let i=1;i<=5;i++){
  const x=92.9+i*1.2,y=-245+i*.57
  paint([[x+.078*i,y-.18*i],[x-.078*i,y+.18*i]],.185,0xefd28d)
 }
 planter()
}
function retractable(){
 // The photographed silver gate is between the entrance monument and guard room.
 // Keep the gate partially retracted, with the motor on the leading post.
 group('南门 · 伸缩门机头与双排剪式格栅')
 const a=[112.283,-199.828],angle=.518,ux=cos(angle),uy=sin(angle)
 const point=(u,v,z)=>[a[0]-ux*u+uy*v,a[1]-uy*u-ux*v,z+.04]
 const B=(u,v,z,w,d,h,c)=>box(...point(u,v,z),w,d,h,c,angle)
 const pitch=.234,count=13,len=pitch*count
 for(let k=0;k<=count;k++){
  const u=k*pitch
  for(let s of [-1,1]){
   const v=s*.207
   B(u,v,.822,.046,.052,1.444,steel)
   B(u,v,1.558,.055,.063,.091,0xe4e9e4)
   B(u,v,1.587,.061,.069,.032,dark)
   B(u,v,.178,.065,.082,.183,dark)
   if(k<count){
    for(let z of [.253,.776])for(let sign of [-1,1]){
     const p=point(u,v+.024*sign,z+(sign<0?.52:0)),q=point(u+pitch,v+.024*sign,z+(sign>0?.52:0))
     rod(p,q,.024,steel,5)
    }
    rod(point(u,v,1.417),point(u+pitch,v,1.417),.019,dark,5)
   }
   if(k%2===0)rod(point(u,v-.04,.088),point(u,v+.04,.088),.086,0x33393c,8)
  }
  B(u,0,1.523,.045,.445,.052,steel)
  B(u,0,.167,.063,.446,.075,steel)
 }
 const m=len+.297
 B(m,0,.857,.573,.601,1.601,steel)
 B(m,0,1.681,.608,.64,.073,dark)
 B(m,0,1.725,.572,.602,.037,steel)
 B(m,0,.959,.58,.618,.926,dark)
 B(m,.317,1.082,.462,.02,.507,0x233842)
 B(m,.321,.67,.464,.027,.076,0xb4392c)
 B(m,0,1.794,.097,.145,.106,0xe45b42)
 for(let side of [-1,1])B(m+side*.187,0,.073,.127,.611,.145,0x30363b)
}
export function southCourt(){
 ringRoad()
 wallRun([78,-219.83],[84.84,-214.046])
 wallRun([126.17,-194.013],[143,-196.87])
 retractable()
}
