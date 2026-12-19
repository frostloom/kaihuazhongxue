export function smooth(a,b,v){let t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// Heights are relative to the CAD benchmark of the academic buildings.
export function ground(x,y){
 const east=smooth(0,39,x-.435*Math.max(0,-y-6)-12)*smooth(-185,-125,y)
 const terrace=3.65+.55*smooth(-122,-106,y)+1.95*smooth(-101,-73,y)+.3*smooth(-67,-38,y)+.20*smooth(145,171,x)
 const food=smooth(84,111,x)*4.2+.70
 const campus=(.65+.32*smooth(-31,-22,x))*smooth(5,50,y)-smooth(-71,-38,y)*smooth(-80,-118,x)*.2-1.05*smooth(-51,-77,x)*smooth(-69,-96,y)*smooth(-184,-154,y)
 return campus+(terrace*(1-smooth(-30,-9,y))+food*smooth(-30,-9,y)-campus)*east*(1-smooth(31,48,y))
}
