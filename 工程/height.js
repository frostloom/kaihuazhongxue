export function smooth(a,b,v){let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// Project the long plaza stair onto its run and its outward normal.
const len=Math.hypot(63.1,21.9),ux=63.1/len,uy=21.9/len
export const stairOffset=(x,y)=>uy*(x+79.5)-ux*(y+40.2)
const along=(x,y)=>ux*(x+79.5)+uy*(y+40.2)
export function plazaStair(x,y){
 const d=stairOffset(x,y),u=along(x,y)
 if(d<-.31||d>=1.72||u<0||u>len)return null
 return d<=.02?.065:-.15*(1+Math.floor((d-.02)/.34))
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
 return campus+(terrace*(1-smooth(-30,-9,y))+food*smooth(-30,-9,y)-campus)*east*(1-smooth(31,48,y))+swale
}
