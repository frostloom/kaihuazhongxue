import {box,face,group,rod,tint,beam} from './mesh.js'
import {approaches} from './approachPlan.js'

const granite=0xd4cab8,lip=0xb1a99a,trim=0x696a64,wall=0xe1dfd1,iron=0x3e525d

// Swept section with plumb ends. Adjacent flights share the same landing elevations.
function strip(a,b,r1,r2,z1,z2,w,h,c){
 const lo=r1-w/2,hi=r1+w/2,m=r2-w/2,n=r2+w/2
 const corners=[a(lo,z1),b(m,z2),b(n,z2),a(hi,z1)]
 const bottom=corners.map(([x,y,z])=>[x,y,z-h])
 face(corners,c)
 face([...bottom].reverse(),c)
 for(let j=0;j<4;j++){
  const k=(j+1)%4
  face([bottom[j],bottom[k],corners[k],corners[j]],c)
 }
}
function stoneFlight(f,index){
 const {label,at,segments,rise,width,edge,fill}=f
 group(label)
 const half=width/2,solid=edge==='wall'||edge==='double'
 const prev=approaches[index-1],next=approaches[index+1]
 const joins=(a,b)=>(edge==='stone'||edge==='curb')&&a?.label===label&&b?.label===label&&
  Math.abs(a.station(b.x,b.y)-a.length)<1&&Math.abs(a.offset(b.x,b.y))<1
 for(const seg of segments){
  const {start,end,r,z,step}=seg,top=z+r*rise
  // A turn gets one trapezoidal slab, from the last riser to the next flight.
  // Two overlapping rectangular landings used to cut across the lower steps.
  if(!r&&!start&&joins(prev,f)&&prev.top===z)continue
  const turn=!r&&end===f.length&&joins(f,next)&&next.base===z
  const target=turn&&next.segments[0]
  const a=(d,h)=>at(start,d,h),b=(d,h)=>turn
   ?next.at(target.r?0:target.end,d*next.width/width,h):at(end,d,h)
  const surface=(s,t,l,h,H,c)=>face([at(s,l,H),at(t,l,H),at(t,h,H),at(s,h,H)],c)
  if(!fill||r)strip(a,b,0,0,z-.028,top-.028,width,.23,wall)
  if(!r){
   if(fill)strip(a,b,0,0,z-.012,z-.012,width,label.startsWith('思源楼')?1.18:.56,0xb3b0a3)
   if(turn)face([a(-half,z),b(-half,z),b(half,z),a(half,z)],granite)
   const n=Math.ceil((end-start)/1.16),pitch=(end-start)/n
   for(let i=0;!turn&&i<n;i++){
    const s=start+i*pitch,t=s+pitch
    surface(s,t,-half,half,z,tint(granite,i%2?.97:1))
    surface(t-.009,t,-half,half,z+.002,lip)
   }
   for(const [p,d] of [[a,half],[b,-half]])face([p(d,z-.06),p(-d,z-.06),p(-d,z),p(d,z)],lip)
   for(const d of [-half,half]){
    const rim=[a(d,z-.065),b(d,z-.065),b(d,z),a(d,z)]
    face(d<0?rim:rim.reverse(),lip)
   }
  }else{
   for(let i=0;i<r;i++){
    const s=start+step*i,h=z+rise*(i+1)
    face([at(s,half,h-.3),at(s,-half,h-.3),at(s,-half,h),at(s,half,h)],lip)
    if(label==='文馨居 · 南侧支路'){
     // The upper flight is seen from below. Give each stone tread a projecting
     // lip and a recessed joint so the risers remain readable from the avenue.
     box(...at(s-.007,0,h-.019),.041,width-.012,.036,0xd6cdbd,f.angle)
     box(...at(s-.002,0,h-.045),.009,width-.025,.013,0x847c71,f.angle)
     for(let k of [-1,1]){
      const y=k*width/6
      box(...at(s-.004,y,h-.5*rise),.011,.007,rise-.018,0x867e72,f.angle)
      if(i<r-1)surface(s+.014,s+step-.012,y-.004,y+.004,h+.002,lip)
     }
    }
    if(i===r-1)break
    surface(s-.014,s+step,-half,half,h,tint(granite,.967+.024*Math.cos(i*5)))
    surface(s+.025,s+.064,-half+.075,half-.075,h+.002,trim)
    if(width>3.5){
     const tiles=Math.round(width/1.28)
     for(let k=1;k<tiles;k++){
      const y=k*width/tiles-half
      surface(s,s+step,y-.005,y+.005,h+.003,lip)
     }
    }
   }
  }
  if(edge==='open')continue
  for(let side of [-1,1]){
   const d=side*(half+.085),head=solid?1.02:edge==='curb'?.04:.15
   strip(a,b,d,d,z+head,top+head,.176,head+(fill?.7:.36),wall)
   strip(a,b,d,d,z+head+.035,top+head+.035,.20,.043,lip)
   if(edge==='stone'&&(r||start>0&&end<f.length)){
    // Carry the rail across intermediate landings, leaving the entry and turns clear.
    const n=Math.ceil((end-start)/.99),pitch=(end-start)/n
    const bars=Math.max(1,Math.round(pitch/.105))
    for(let j=0;j<=n;j++){
     const s=start+j*pitch,h=z+(top-z)*j/n
     if(j<n||end===f.length||end===segments.at(-1).start){
      box(...at(s,d,h+.631),.057,.057,.931,iron,f.angle)
      box(...at(s,d,h+.207),.088,.088,.067,0x2e414e,f.angle)
     }
     if(j===n)break
     for(let k=1;k<bars;k++){
      const t=k/bars
      box(...at(s+pitch*t,d,h+.6+(top-z)*t/n),.017,.022,.68,iron,f.angle)
     }
    }
    for(let h of [.26,.94])strip(a,b,d,d,z+h+.017,top+h+.017,.047,.034,iron)
    rod(a(d,z+1.1),b(d,top+1.1),.036,0x2e414e,8)
   }
  }
  if(edge==='double'){
   strip(a,b,0,0,z+.135,top+.135,.098,.36,wall)
   rod(a(0,z+1.04),b(0,top+1.04),.039,iron,8)
   for(let j=0;j<(end-start)/.942;j++){
    const s=start+.942*j,h=z+(top-z)*(s-start)/(end-start)
    rod(at(s,0,h+.085),at(s,0,h+1.04),.022,iron,6)
   }
  }
 }
}
function doors(x,y,z,w){
 box(x,y,z+1.43,.18,w+.22,2.87,0x384b52)
 for(let i=0;i<4;i++){
  const u=y+(i-1.5)*w/4
  box(x-.097,u,z+1.27,.047,w/4-.041,2.41,0x58717c)
  box(x-.097,u,z+2.63,.047,w/4-.041,.25,0x99adb1)
  box(x-.136,u,z+.172,.048,w/4-.028,.24,0x75858a)
  box(x-.136,u,z+1.11,.049,w/4-.015,.071,0xb4bcb9)
 }
 for(let side of [-1,1]){
  box(x-.197,y+side*.093,z+1.21,.065,.038,.558,0xd3cec2)
  box(x-.097,y+side*(w/2+.17),z+1.48,.36,.23,2.96,wall)
 }
 box(x-.105,y,z+2.91,.36,w+.51,.14,wall)
}
export function outdoorSteps(){
 approaches.forEach(stoneFlight)
 group('思源楼 · 外梯梁柱与门廊')
 for(const [x,y,h] of [[38.14,19.29,6.74],[38.14,23.08,6.74],[40.27,21.14,6.74],[44.52,19.21,8.73],[44.52,23.07,4.8],[45.98,19.19,8.75],[45.98,23.06,4.85],[59.67,-4.60,2.2],[59.67,-8.64,2.2],[66.32,-8.62,4.82],[66.32,-4.60,4.82]]){
  box(x,y,(h-.57)/2,.34,.34,h+.57,wall)
  box(x,y,-.135,.414,.414,.53,0x9c9789)
 }
 for(const [a,b,z] of [
   [[38.01,19.24],[38.01,23.15],2.5],[[38.01,19.24],[38.01,23.15],6.85],
   [[38.02,19.24],[40.32,19.24],6.85],[[38.02,23.14],[40.32,23.14],6.85],
   [[44.41,19.24],[46.53,19.24],4.9],[[44.41,23.07],[46.53,23.07],4.9],
   [[44.41,19.24],[46.53,19.24],8.8],[[44.41,21.13],[46.53,21.13],8.8]]){
  beam(a,b,z+.34,.173,1.39,wall)
  beam(a,b,z+1.04,.198,.064,lip)
 }
 // Small door surrounds meet the landings rather than being painted on a blank wall.
 doors(46.11,21.16,4.9,2.95)
 doors(68.18,-6.59,4.90,3.03)
 doors(46.11,14.22,.70,3.16)
 doors(46.11,.83,.70,3.16)
 box(45.41,14.22,3.94,2.39,4.38,.24,wall)
 box(45.41,.83,3.94,2.39,4.38,.24,wall)
}
