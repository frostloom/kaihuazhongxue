import survey from '../考据/银杏/avenue.json'
export const {axis,right,origin}=survey
export const world=(s,r,z)=>[origin[0]+s*axis[0]+r*right[0],origin[1]+s*axis[1]+r*right[1],z]
export function local(x,y){
 const dx=x-origin[0],dy=y-origin[1]
 return [axis[0]*dx+axis[1]*dy,right[0]*dx+right[1]*dy]
}
// Surveyed platform edges, the two offset flight axes and the projecting bay.
export const stairs=[[54.04,57.60,-9.92,-3.22,-2.21],[102.07,105.60,-9.83,-3.07,-2.10]]
export const level=4.75
// North T4, plan and section. Keep the cutout and the walking surface on the same stations.
export const t4=[168.4,-13.1,-1,18,2.5,2.5,36]
export const t4End=t4[0]-(t4[6]-2)*.30-t4[5]
export function flights(lo,hi,south,north){
 return [[lo-11.4,south,1,18],[hi+11.4,north,-1,17]]
}
export function stairLevel(x,y,previous){
 const [s,r]=local(x,y)
 const [start,centre,,lower,width,landing,n]=t4,t=start-s
 if(t>=0&&s>=t4End&&Math.abs(r-centre)<width/2+.15){
  const first=(lower-1)*.3
  const h=t<first?1+t/.3:t<first+landing?lower:lower+1+(t-first-landing)/.3
  const lift=Math.min(level,h*level/n)
  if(Math.abs(lift-previous)<.5&&Math.abs(r-centre)<width/2-.08)return lift
  if(previous<.2&&lift>2.33)return 0
  return null
 }
 for(let p of stairs){
  const [lo,hi,,,edge]=p
  if(previous>level-.56&&((s>lo-.1&&s<hi+.1&&r>=-11.55&&r<edge-.04)||(Math.abs(s-(lo+hi)/2)<1.01&&r>edge-.25&&r<edge+1.02)))return level
  for(const [start,c,sign,count] of flights(...p)){
   let t=(s-start)*sign
   if(t<-.02||t>11.43||Math.abs(r-c)>.74)continue
   let first=(count-1)*.3
   let y=t<first?t/.3+1:t<first+1.5?count:count+1+(t-first-1.5)/.3
   const z=Math.min(level,y*level/35)
   if(Math.abs(z-previous)<.49)return z
   if(previous<.2&&z>2.25)return 0
   return null
  }
  if(previous<.2&&s>lo&&s<hi&&r> -11.6&&r<edge)return 0
 }
 if(previous>level-.38&&s>17.92&&s<t4End+.01&&r< -11.28&&r> -15.6)return level
 return previous>.44?null:0
}
export function threshold(x,y){return .97-2.27*Math.min(1,Math.max(0,(y-.391*x-250.44)/26))}
