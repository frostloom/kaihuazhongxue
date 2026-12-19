import {group,box,face,tint,pi,sin,cos,hypot,abs,max,min} from './mesh.js'

// Local (u, v) axes follow the surveyed base. The positive face looks toward -v.
function axes(x,y,a,ground){
 const X=cos(a),Y=sin(a)
 const xy=(u,v)=>[x+u*X-v*Y,y+u*Y+v*X]
 const point=(u,v,z)=>[...xy(u,v),z+ground]
 const block=(u,v,z,w,d,h,c)=>box(...point(u,v,z),w,d,h,c,a)
 return {a,point,block}
}

const coffee=0x4c3730,bean=0x362c29,bronze=0xb78a53,grout=0x85827b
// Ornamental screens, on planes parallel to the long or short axis.
function screen(frame,x,y,end=false){
 const P=([u,z],d)=>end?frame.point(x+d,y+u,z):frame.point(x+u,y-d,z)
 function bar(u,z,w,h,d=.048,c=coffee){
  frame.block(...(end?[x,y+u,z,d,w]:[x+u,y,z,w,d]),h,c)
 }
 function line(a,b,width=.018,c=coffee){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)
  if(len<.0001)return
  const ex=width*dz/(2*len),ez=-width*dx/(2*len)
  const q=[[a[0]+ex,a[1]+ez],[b[0]+ex,b[1]+ez],[b[0]-ex,b[1]-ez],[a[0]-ex,a[1]-ez]]
  face(q.map(v=>P(v,.009)),c)
  face(q.reverse().map(v=>P(v,-.009)),c)
 }
 function chain(points,w,c){
  for(let j=1;j<points.length;j++)line(points[j-1],points[j],w,c)
 }
 function trim(w){
  for(const s of [-1,1]){
   bar(s*(w/2-.03),1.925,.06,3.55,.08)
   bar(0,1.925+s*1.735,w,.08,.08)
  }
 }
 return {bar,line,chain,trim}
}

function shards(frame,s,d){
 const {trim,line}=screen(frame,s*4.9,d*1.525,true)
 trim(1)
 let nodes=[]
 for(let j=0;j<=19;j++){
  let row=[]
  for(let i=0;i<=5;i++){
   const p=[-.436+.1744*i+(i&&i<5?.061*sin(3.13*i+2.39*j):0),.23+j*3.39/19+(j&&j<19?.071*cos(5.73*j+2.27*i):0)]
   row.push(p)
   if(i)line(row[i-1],p,.017)
   if(j)line(nodes[i],p,.017)
   if(j&&i&&(i+3*j)%5<3){
    if(j%2)line(nodes[i-1],p,.016)
    else line(nodes[i],row[i-1],.016)
   }
  }
  nodes=row
 }
}

function finials(frame,s,x){
 const {trim,chain}=screen(frame,x,s*2.15)
 trim(.60)
 for(let j=0;j<32;j++){
  const z=.239+j*.105
  for(let i=0;i<3;i++){
   const u=(i-1)*.163
   for(let d of [-1,1])chain([[u-.081,z],[u-.042,z+d*.029],[u,z+d*.04],[u+.042,z+d*.029],[u+.081,z]],.014)
  }
 }
}

// The four openings follow the circle, fan, square and hexagon noted in the elevation.
// The graphic motifs are interpretive, as no approved final pattern was supplied.
function bay(frame,s,k){
 const x=k*2.45,t=screen(frame,x,s*2.15),mid=1.925
 const type=(s+1)+(k+1)/2
 const size=[.505,.85,.50,.58][type]
 const span=u=>{
  let a=abs(u)/size
  if(type===0){let r=.50*Math.sqrt(max(0,1-a*a));return [-r,r]}
  if(type===1)return [-.44+max(0,a-.18)*.50,.44-.47*a*a]
  if(type===2)return [-.50,.50]
  const r=.5*min(1,2*(1-a))
  return [-r,r]
 }
 t.trim(3.45)
 for(let i=-45;i<=45;i++){
  let u=i*.0365
  if(abs(u)<size){
   const [lo,hi]=span(u)
   t.bar(u,(.23+mid+lo)/2,.021,mid+lo-.23)
   t.bar(u,(3.62+mid+hi)/2,.021,3.62-mid-hi)
  }else t.bar(u,mid,.021,3.39)
 }
 for(let v of [-.77,.77])t.bar(0,mid+v,3.38,.038,.059)
 const edge=[[],[]]
 for(let i=0;i<=48;i++){
  const u=size*(2*i/48-1)
  span(u).forEach((v,j)=>edge[j].push([u,mid+v]))
 }
 t.chain([...edge[0],...edge[1].reverse(),edge[0][0]],.049,bean)
 if(type===1){
  // Fish and ripples within the fan.
  for(let sign of [-1,1]){
   const pts=[[-.65,-.11],[-.48,-.01],[-.42,.11],[-.27,.20],[-.18,.18],[-.21,.09],[-.38,.04],[-.48,-.01],[-.47,-.21]]
   t.chain(pts.map(([u,v])=>[u*sign,mid+v]),.032,bean)
   t.chain([[-.36*sign,mid-.29],[-.20*sign,mid-.19],[0,mid-.24]],.024,bean)
   t.chain([[-.21*sign,mid-.4],[-.16*sign,mid-.31],[0,mid-.34]],.026,coffee)
  }
  t.chain([[0,mid-.18],[0,mid+.1],[.13,mid+.18],[0,mid+.26],[-.13,mid+.18],[0,mid+.1]],.024)
 }else if(type>=2){
  const dir=type===2?1:-1
  for(let j=0;j<3;j++){
   const u=-.27+j*.24
   t.chain([[u*dir,mid-.5],[(u+.07)*dir,mid-.06],[(u+.043)*dir,mid+.29],[(u+.03)*dir,mid+.5]],.027)
   for(const side of [-1,1]){
    const z=mid+(j-1)*.16+.07*side
    t.chain([[(u+.05)*dir,z],[(u+.14*side)*dir,z+.10],[(u+.24*side)*dir,z+.075]],.029)
   }
  }
 }
}

function shelter(word){
 const frame=axes(65.559,-236.414,.4328,-.085)
 const {a,point,block:B}=frame
 group('南门 · 状元亭')
 // The modelled approach slopes. The supporting plinth continues to grade.
 B(0,0,-.51,10.34,4.84,1.02,grout)
 B(0,0,.075,10.4,4.9,.15,0xb8b5ab)
 for(let i=0;i<13;i++)for(let j=0;j<7;j++){
  const c=tint(0xb8b5ad,1+.045*sin(4.12*i-j*2.74))
  B((i-6)*.8,(j-3)*.7,.153,.796,.696,.012,c)
 }
 for(let s of [-1,1]){
  const n=s===1?5:3
  for(let j=0;j<n;j++){
   const z=.15-.15*(j+1)
   B(s*(5.36+.32*j),0,(z-1.24)/2,.32,2.34,z+1.24,0xa8a69d)
   B(s*(5.36+.32*j),0,z,.336,2.36,.032,0xc0beb4)
  }
  for(let x of [-4.9,0,4.9]){
   B(x,s*2.15,1.925,.25,.25,3.55,coffee)
   B(x,s*2.15,.245,.265,.265,.19,bean)
   for(let d of [-1,1])B(x+.085*d,s*2.28,1.92,.016,.02,3.5,0x795a40)
  }
  for(const k of [-1,1]){
   bay(frame,s,k)
   shards(frame,s,k)
   for(const d of [-1,1])finials(frame,s,k*2.45+d*2.022)
  }
  B(s*4.91,0,3.4,.09,2.05,.60,bean)
  B(s*4.962,0,3.4,.02,1.95,.50,0x946b4f)
  for(const z of [3.105,3.695])B(s*4.972,0,z,.047,2.05,.019,bronze)
  word('状元亭',...point(s*4.984,0,3.4),.35,a+s*pi/2,0xf2c980,1.31)
 }
 B(0,0,3.725,11.4,5.9,.05,bean)
 B(0,0,3.85,11.20,5.70,.20,0xd7c9aa)
 B(0,0,3.975,11.4,5.9,.05,coffee)
 B(0,0,4.003,11.26,5.74,.009,0x6f5544)
 for(let x=-5;x<=5;x++)B(x,0,4.013,.022,5.73,.016,0x513b32)
}

function history(word){
 const {a,point,block:B}=axes(75.826,-223.296,.702,-.155)
 group('南门 · 历史文化景墙')
 B(0,0,.02,20.34,.66,.61,grout)
 for(let i=-20;i<=20;i++)B(i*.497,0,.16,.491,.70,.32,tint(0x9b9993,1+.05*cos(i*2.39)))
 B(0,0,.358,20.29,.633,.084,0xb5b2a7)
 B(0,.063,1.375,20.06,.274,1.95,0xe3dfd4)
 B(0,0,2.425,20.36,.70,.15,0xf0ede4)
 for(let s of [-1,1])B(s*9.89,-.05,1.375,.28,.30,1.95,0xd9d5c9)
 // Recessed historical panels alternate with ink-wash ridges.
 for(let k=-6;k<=6;k++){
  const x=k*1.5,paint=abs(k)%2
  const y=paint?-.205:-.10
  B(x,paint?-.13:-.075,1.375,1.499,paint?.148:.048,1.943,paint?0xe9e5da:0xd8cbb0)
  const quad=(u,z,w,h,c,d=0)=>face([[u-w/2,z-h/2],[u+w/2,z-h/2],[u+w/2,z+h/2],[u-w/2,z+h/2]].map(([q,v])=>point(x+q,y-.006-d,v)),c)
  if(paint){
   for(let j=0;j<4;j++){
    const p=(i,z)=>point(x-.75+1.5*i/42,y-.006-j*.004,z)
    const height=i=>1.50-j*.25+.19*sin(i*.196+3*j+k)+.062*sin(.47*i+k*3.2)+.033*sin(i*2.5+j)
    for(let i=0;i<42;i++){
     const top=[0xb8c7bc,0x8ba49f,0x668584,0x3f5e63][j],mist=0xe9e5da
     face([p(i,.403),p(i+1,.403),p(i+1,height(i+1)),p(i,height(i))],[mist,mist,top,top])
    }
   }
   quad(.46,1.97,.084,.125,0xa7402e,.024)
  }else{
   for(let s of [-1,1]){
    quad(.661*s,1.375,.015,1.77,0x946643)
    quad(0,1.375+s*.884,1.335,.015,0x946643)
   }
   const ink=0x72402c
   if(!k){
    word('开中',...point(x,y-.019,1.61),.44,a,ink)
    word('浙江省开化中学',...point(x,y-.019,1.09),.12,a,ink)
   }else{
    // A graphic evocation of the unspecified exhibit artwork, without invented names or dates.
    for(let j=0;j<6;j++){
     const t=(j-2.5)*.162
     quad(t,1.412,.143,.443,0x685747)
     for(let h of [1.352,1.534])quad(t,h,.098,.108,0xcab993,.004)
    }
    quad(0,1.166,1.07,.043,ink)
    quad(0,1.653,1.07,.053,ink)
    const peak=(k%4===0?.09:.20)
    face([point(x-.57,y-.01,1.69),point(x+.57,y-.01,1.69),point(x,y-.01,1.69+peak)],ink)
    quad(0,.914,.91,.016,0x86614e)
    quad(0,.812,.72,.011,0x886d52)
    quad(.4,.657,.073,.081,0xa23d32)
   }
  }
 }
}

export function pavilion(word){
 shelter(word)
 history(word)
}
