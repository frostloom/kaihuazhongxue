import {approachHeight,approaches,nearSteps} from './approachPlan.js'
export function smooth(a,b,v){let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// Project the long plaza stair onto its run and its outward normal.
const len=Math.hypot(63.1,21.9),ux=63.1/len,uy=21.9/len
export const stairOffset=(x,y)=>uy*(x+79.5)-ux*(y+40.2)
const along=(x,y)=>ux*(x+79.5)+uy*(y+40.2)
export function plazaStair(x,y,previous){
 const route=approachHeight(x,y,previous)
 if(route!==null)return route
 const d=stairOffset(x,y),u=along(x,y)
 if(d<-.31||d>=1.72||u<0||u>len)return null
 return d<=.02?.065:-.15*(1+Math.floor((d-.02)/.34))
}
export function outdoorPassable(x,y,previous){
 if(!(x>=33&&x<92&&y>-132&&y<36)||!nearSteps(x,y,1.4))return true
 // Do not fall through the suspended landing or walk onto a flight from the side.
 const z=approachHeight(x,y,previous)??ground(x,y)
 return Math.abs(z-previous)<.57
}
// Heights are relative to the CAD benchmark of the academic buildings.
export function ground(x,y){
 const east=smooth(0,39,x-.435*Math.max(0,-y-6)-12)*smooth(-185,-125,y)
 const terrace=3.65+.55*smooth(-122,-106,y)+1.95*smooth(-101,-73,y)+.3*smooth(-67,-38,y)+.20*smooth(145,171,x)
 const food=smooth(84,111,x)*4.2+.70
 const campus=(.65+.32*smooth(-31,-22,x))*smooth(5,50,y)-smooth(-71,-38,y)*smooth(-80,-118,x)*.2-1.05*smooth(-51,-77,x)*smooth(-69,-96,y)*smooth(-184,-154,y)
 // 崇化广场东南缘长阶梯：踏面下沿与前庭之间是一条低 0.9 m 的通道。
 const d=stairOffset(x,y),u=along(x,y)
 const swale=-.9*smooth(-.38,.37,d)*(1-smooth(4.7,7.1,d))*smooth(-2,0,u)*(1-smooth(len,len+2,u))
 let z=campus+(terrace*(1-smooth(-30,-9,y))+food*smooth(-30,-9,y)-campus)*east*(1-smooth(31,48,y))+swale
 const blend=(target,w)=>{z+=(target-z)*w}
 if(x<0){
  blend(-.46,smooth(-81,-77,x)*smooth(-65,-69,x)*smooth(-55,-50,y)*smooth(-46,-48,y))
 }else if(x>27&&x<107&&y>-142&&y<46){
  // The west/south forecourt is 1.10 m below the refectory floor. Keep it level below the stairs.
  blend(-.4,smooth(28,36,x)*smooth(46.9,41.2,x)*smooth(-15,-5,y)*smooth(41,31,y))
  blend(-.4,smooth(30,42,x)*smooth(79,67,x)*smooth(-24,-14,y)*smooth(-1.5,-4.2,y))
  blend(.01,smooth(67,79,x)*smooth(105,92,x)*smooth(-24,-17,y)*smooth(-9,-14,y))
  if(y< -48){
   let target=Infinity,weight=0
   for(const a of approaches){
    if(!a.fill||a.y> -60)continue
    const d=Math.abs(a.offset(x,y))-a.width/2,s=a.station(x,y)
    if(s< -4||s>a.length+4||d>4)continue
    // Interpolate the grade under the risers. Exact step heights are queried by the walker.
    let grade=s<0?a.base:a.top
    for(const p of a.segments)if(s>=p.start&&s<p.end){
     grade=p.z+(s-p.start)/(p.end-p.start)*p.r*a.rise;break
    }
    const q=Math.max(0,-s,s-a.length)
    const w=smooth(4,.7,d)*smooth(4,.65,q)
    // Blend below the first riser, not below the sidewalk in front of the landing.
    const cut=a.edge==='curb'&&a.base===.025?.025+.315*smooth(.72,1.46,s):.34
    const surface=grade-cut+cut*smooth(0,1.25,q)
    // At the bends use the lower of the coincident grades, otherwise a neighbouring
    // run can push the ground up through the stone of the previous landing.
    if(w>weight){weight=w;target=surface}
    else if(w===weight)target=Math.min(target,surface)
   }
   if(weight)blend(target,weight)
   // Never lift the avenue itself at the mouth of a dormitory stair.
   const r=(x-80.204)*.86677392+(y+178.267)*.49870129
   if(x>27&&y>-142&&r<15)blend(0,smooth(15,13.85,r))
  }
 }
 return z
}
