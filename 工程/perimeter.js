import {box,rod,tube,group,copy,face,add,sub,mix,unit,cross,tint,cos,sin,pi,atan2,hypot} from './mesh.js'
import {ground} from './height.js'
import survey from '../考据/cad/site.json'

// YL-16 标准段，图元 12F28A。360 方柱，净跨 3400，预制圆杆 Φ80 @195。
// 杆顶高出 70 × 140 横梁 280 mm。柱顶的饰球为白色预制混凝土。
const buff=0xe6d3a9,white=0xeeeae0
const posts=new Set()
let kit
function hardware(){
 if(kit)return kit
 const post=group('校园围墙 · 浅黄方柱与混凝土球')
 box(0,0,.934,.36,.36,2.132,buff)
 box(0,0,.103,.38,.38,.209,0xc8bca2)
 box(0,0,1.981,.371,.371,.038,0xf0e1c3)
 tube(0,0,2,.09,.136,.062,white,14)
 tube(0,0,2.062,.139,.132,.016,white,14)
 const normal=(i,j)=>[cos(i*pi/6)*cos(j*pi/8),sin(i*pi/6)*cos(j*pi/8),sin(j*pi/8)]
 for(let j=-3;j<4;j++)for(let i=0;i<12;i++){
  const ns=[normal(i,j),normal(i+1,j),normal(i+1,j+1),normal(i,j+1)]
  if(j===3)ns.pop()
  face(ns.map(n=>add([0,0,2.168],n,.09)),white,ns)
 }
 const base=group('校园围墙 · 砌体挡墙')
 box(.5,0,.5,1,.295,1,0xa69e8d)
 const span=group('校园围墙 · 透空式标准段')
 box(0,0,.215,3.41,.24,.743,buff)
 box(0,0,.047,3.41,.264,.216,0xbcaf93)
 box(0,0,.564,3.41,.268,.026,0xa99779)
 box(0,0,.589,3.41,.286,.033,0xf1e2c6)
 box(0,0,1.785,3.41,.14,.07,buff)
 for(let k=-8;k<=8;k++)tube(k*.195,0,.604,.04,.04,1.496,k%4?white:0xe4e2d9,7)
 kit={post,base,span}
 return kit
}

// The entrance uses the same profile, with its own surveyed elevations and openings.
export function wallRun(a,b,z=0){
 const L=hypot(...sub(a,b)),n=Math.max(1,Math.round(L/3.76))
 for(let i=0;i<n;i++)bay(mix(a,b,i/n),mix(a,b,(i+1)/n),z)
}
function bay(a,b,z){
 const {post,base,span}=hardware()
 const [dx,dy]=sub(b,a),angle=atan2(dy,dx),length=hypot(dx,dy),[x,y]=mix(a,b,.5)
 for(const p of [a,b]){
  const key=p.slice(0,2).map(q=>q.toFixed(2)).join('/')
  if(posts.has(key))continue
  copy(post,p[0],p[1],z,1,angle)
  posts.add(key)
 }
 // The outer pavement is lower than the school. Keep the supporting wall down to the terrain.
 copy(base,a[0],a[1],-3.36,length,angle,1,z+3.36)
 if(length>.46)copy(span,x,y,z,(length-.36)/3.4,angle,1,1)
 return angle
}

// Local x follows a bay. The vines root on the school side and arch through the rail.
function climber(index){
 let seed=1902+index*147
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const stems=group('月季 · 藤枝和复叶 '+index)
 const flowers=[]
 function sheet(p,col){
  face(p,col)
  face(p.reverse(),Array.isArray(col)?col.reverse():tint(col,.85))
 }
 function leaflet(start,d,hue){
  const u=unit(cross(d,[0,-.91,.24])),mid=add(start,d,.48),tip=add(start,d)
  const width=hypot(...d)*.307
  for(const side of [-1,1]){
   const e=f=>add(add(add(start,d,f),u,width*side),[0,0,-width*.34])
   sheet([mid,start,e(.29),e(.62),tip],[hue,tint(hue,.65),tint(hue,.85),hue,tint(hue,1.23)])
  }
 }
 for(let k=0;k<6;k++){
  const sx=(k-2.5)*.442,lean=(rand()-.5)*.76
  const high=1.62+rand()*.75
  const stem=t=>[sx+lean*t+.089*sin(7*t+k),.302-.615*Math.min(1,t*high-.073)+.05*sin(t*7+k),.024+t*high]
  for(let j=0;j<8;j++)rod(stem(j/8),stem((j+1)/8),.012-j*.00085,0x625532,4)
  for(let j=0;j<8;j++){
   const t=.22+j*.105,p=stem(t),side=(j+k)%2?1:-1
   const a=(j%3-1)*.71+rand()*.46
   const v=[side*(.18+.26*rand()),.14*sin(a)-(t>.46?.069:0),.137+.18*rand()]
   if(j>5)v[2]-=.17
   const bud=add(p,v)
   rod(p,bud,.0045,0x706837,3,.0027)
   for(let n=0;n<5;n++){
    const d=n%2?1:-1,h=.088+.074*rand(),ang=a+d*1.12
    const u=[side*cos(ang)*h,sin(ang)*h,.087*(rand()-.22)]
    const col=tint([0x3e622f,0x567733,0x5a803d,0x355e33][(k+n)%4],.8+.34*rand())
    leaflet(add(p,v,.28+n*.136),u,col)
   }
   if(j>=2&&rand()<.91)flowers.push([bud,.052+rand()*.024])
  }
 }
 // Layered, cupped petals. Two bloom sets allow a shorter flowering season in the viewer.
 const groups=['常','春'].map(label=>group('月季 · 花冠 · '+label+' '+index))
 for(const [i,[center,r]] of flowers.entries()){
  group(groups[i%3?1:0].name)
  const normal=unit([rand()-.5,-.77,rand()*.94+.13])
  const u=unit(cross([0,0,1],normal)),v=cross(normal,u)
  const c=[0xe26176,0xf8a3ae,0xd63861,0xf3a6a9,0xc73558][(i+index)%5]
  const p=(a,rad,h)=>add(add(add(center,u,r*rad*cos(a)),v,r*rad*sin(a)),normal,r*h)
  for(let j=0;j<10;j++){
   const inner=j>=5,a=(j%5+inner*.45)*2*pi/5,rad=inner?.61:1,h=inner?.64:.32
   const col=tint(c,(inner?.91:1.06)*(.92+.14*rand()))
   const base=p(a,.08,inner?.26:0),edge=p(a,rad,h-.03)
   for(const s of [-1,1]){
    const l=p(a+s*.82,rad*.61,h*.8),m=p(a+s*.49,rad*.94,h+.079)
    sheet([base,l,m,edge],[tint(col,.63),col,tint(col,1.13),col])
   }
  }
  sheet(Array.from({length:6},(_,i)=>p(i*pi/3,.227,.398)),0xe4b358)
 }
 // Inner mass of the climbing rose, with fresh tips and older shadowed foliage.
 const leaves=group('月季 · 攀援叶 '+index)
 const radius=j=>.414+.109*sin(j*1.8+index)+.068*cos(j*.88)
 const mass=(j,t,h=0)=>[(j-9)*.154,-.038+(.214+h)*cos(t),1.114+(radius(j)+h)*sin(t)]
 for(let j=0;j<18;j++){
  for(let k=0;k<9;k++){
   const a=2*pi*k/9,b=2*pi*(k+1)/9
   const col=tint(0x294326,.92+.21*sin(a)+rand()*.18)
   sheet([mass(j,a),mass(j,b),mass(j+1,b),mass(j+1,a)],col)
  }
  for(let k=0;k<22;k++){
   const a=rand()*2*pi,root=mass(j+rand(),a,-.016)
   const d=[.135*(rand()-.5),.123*cos(a),.118*sin(a)+.089*(rand()-.4)]
   const col=tint([0x426725,0x588037,0x52712d,0x345324][k%4],1.01+.16*sin(a)+rand()*.27)
   leaflet(root,d,col)
  }
 }
 for(let j of [0,18])sheet(Array.from({length:9},(_,i)=>mass(j,i*2*pi/9)),0x3e5c35)
 return [stems,leaves,...groups]
}

export function perimeter(){
 const line=Object.fromEntries(survey.filter(e=>e[0]==='JMD').map(e=>[e[3],e[5]]))
 const vines=[climber(0),climber(1),climber(2)]
 const path=group('江东南路 · 临街墙边步道','paving')
 const facing=group('校园围墙 · 临街勒脚')
 box(-1.88,0,-.75,.37,.367,1.75,0xa79681)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const x=(j-1.5)*.94
  box(x,-.157,-.15-i*.344,.933,.042,.338,tint(0xb7ae9e,.94+.047*sin(i*7+j)))
 }
 // Set out equal bays by accumulated distance, rather than one panel per survey sample.
 function run(points,street=false){
  const s=[0]
  for(let i=1;i<points.length;i++)s.push(s[i-1]+hypot(...sub(points[i],points[i-1])))
  const L=s.at(-1),n=Math.max(1,Math.round(L/3.76))
  let j=1,a=points[0]
  for(let i=1;i<=n;i++){
   const d=i*L/n
   while(j<s.length-1&&s[j]<d)j++
   const b=i===n?points.at(-1):mix(points[j-1],points[j],(d-s[j-1])/(s[j]-s[j-1]))
   const [x,y]=mix(a,b,.5),z=ground(x,y),angle=bay(a,b,z)
   if(street){
    const len=hypot(...sub(b,a)),u=sin(angle),v=-cos(angle)
    copy(facing,x,y,z,len/3.76,angle)
    group(path.name)
    box(x+u*1.97,y+v*1.97,-1.525,len+.27,4.08,.376,0xc0bfb4,angle)
    // Pockets along the public frontage. Keep the gate courts open.
    const planting=(y< -178&&x<17&&x> -65)||(x< -172&&y<81&&y> -64)||(x> -136&&x< -77&&y>140)
    if(planting&&sin(i*1.78+.41)>-.55){
     const scale=.89+.12*sin(i*2.34)
     for(const g of vines[(i*7+Math.floor(i/4))%3])copy(g,x,y,z,Math.min(1.09,len/3.51),angle,1,scale)
    }
   }
   a=b
  }
 }
 // The JMD wall polylines do not coincide with the site limit (673). The circular
 // guardhouse, existing retractable gate, east access and south portal are not fenced over.
 run(line['1961'].slice(0,3))
 run([line['1961'][2],...line['2135'].slice(1)],true)
 run(line['2083'],true)
 run(line['2031'].slice(0,2),true)
 run(line['2031'].slice(1,3))
 run([line['2031'][2],line['9B1'][1]])
 run([line['9B1'][1],[78,-219.83]])
 run([[143,-196.87],line['1608'][1]])
 run(line['1608'].slice(1))
 run(line['1901'].slice(0,3))
 run(line['1901'].slice(2))
 run([line['1901'].at(-1),...line.B75.slice(33)])
 run(line.B43.slice(0,2))
 run(line.B43.slice(1,36))
 run(line.B43.slice(35,66))
 run([line.B43[65],line['138C'][1]])
}
