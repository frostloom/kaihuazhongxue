// Outdoor stair profile shared by mesh generation and walking. Coordinates are in metres.
// Each pair is [end station, riser count]. Zero marks a landing.
export const approaches=[]
function run(label,x,y,angle,width,base,top,parts,edge='curb',fill=true){
 const u=Math.cos(angle),v=Math.sin(angle),count=parts.reduce((n,[,r])=>n+r,0)
 const rise=(top-base)/(count||1)
 let start=0,z=base
 const segments=parts.map(([end,r])=>{
  const segment={start,end,r,z,step:(end-start)/(r>1?r-1:1)}
  start=end;z+=r*rise
  return segment
 })
 const station=(X,Y)=>(X-x)*u+(Y-y)*v
 const offset=(X,Y)=>(Y-y)*u-(X-x)*v
 const at=(s,d,h)=>[x+s*u-d*v,y+s*v+d*u,h]
 const floor=s=>{
  for(const p of segments)if(s<p.end)return p.r?p.z+(Math.floor((s-p.start)/p.step)+1)*rise:p.z
  return top
 }
 approaches.push({label,x,y,angle,width,base,top,edge,fill,segments,rise,station,offset,at,floor,length:start})
}
const east=0,north=Math.PI/2,south=-north,west=Math.PI
// C entrance, 234A–234C. Start at plaza grade and meet the north wall (y ≈ −55.53).
run('笃志楼 · 北侧次入口',-73.15,-49.73,south,7.12,0,.315,[[.68,3],[5.90,0]],'curb')
// Raised terrace in front of the first-floor dining room, and two pairs of return flights.
const dining='思源楼 · 西门外梯'
run(dining,41.13,7.21,east,23.46,-.4,.7,[[1.5,6],[5.42,0]],'curb')
run(dining,39.15,13.41,north,2.0,-.4,2.50,[[5.94,19]],'wall',false)
run(dining,39.15,30.47,south,2.0,-.4,2.50,[[2.7,10],[4.7,0],[7.40,10]],'wall',false)
run(dining,38.04,21.21,east,3.72,2.50,2.50,[[2.21,0]],'open',false)
run(dining,40.25,20.17,east,1.65,2.50,4.90,[[4.2,15]],'wall',false)
run(dining,44.45,21.145,east,3.60,4.90,4.90,[[2.1,0]],'open',false)
run(dining,44.45,22.12,west,1.65,4.90,6.85,[[4.2,15]],'wall',false)
run(dining,38.04,21.21,east,3.72,6.85,6.85,[[2.21,0]],'open',false)
run(dining,40.25,20.17,east,1.65,6.85,8.80,[[4.2,15]],'wall',false)
run(dining,44.45,20.17,east,1.65,8.80,8.80,[[2.1,0]],'open',false)
// South elevation shows solid inclined sides. No evidence for a central metal handrail.
run('思源楼 · 南侧双列外梯',53.82,-6.62,east,4.04,-.4,4.90,[[4.8,17],[7.2,0],[12.3,18],[14.63,0]],'wall',false)
// 222A and 二层主入口 on the uphill side. The door is at +4.20 above the dining room.
run('思源楼 · 南侧门阶',86.25,-15.61,north,7.65,4.4,4.9,[[1.2,4],[5.71,0]],'curb')
// The site plan records the runs but not metal guards along the dormitory paths.
run('文馨居 · 一二号公寓通道',55.71,-107.73,.521,2.96,.025,4.2,
 [[3.68,0],[5.02,5],[7.89,0],[9.23,5],[15.17,0],[17.79,9],[19.84,0],[22.66,10],[26.16,0]])
run('文馨居 · 二三号公寓通道',37.725,-76.296,.496,4.96,.025,1.65,
 [[4.50,0],[6.1,6],[8.93,0],[10.25,5],[10.75,0]])
run('文馨居 · 二三号公寓通道',46.4,-71.42,east,4.35,1.65,3.43,[[1.66,0],[5.29,12],[5.95,0]])
run('文馨居 · 二三号公寓通道',51.75,-71.42,.231,3.10,3.43,4.15,[[1.1,0],[2.54,5],[6.23,0]])
run('文馨居 · 二三号公寓通道',57.45,-70.14,.523,3.02,4.15,6.15,[[2.33,8],[4.45,0],[6.51,7],[10,0]])
// Site correction from a student. The south branch has low stone edges and no railings.
run('文馨居 · 南侧支路',67.9,-127.14,.06,3.43,.025,3.68,[[1.2,0],[4.85,13],[6.17,0],[9.47,12],[12.11,0]],'curb')
run('文馨居 · 南侧支路',79.8,-126.43,.494,2.87,3.68,4.2,[[3.56,0],[4.76,4],[8.34,0]],'curb')
// Inter-block flights run at right angles to the three main paths.
run('文馨居 · 公寓间步道',76.16,-92.44,2.07,2,4.2,6.15,[[7.91,14],[9.35,0]])
run('文馨居 · 公寓间步道',67.13,-61.66,2.09,1.97,6.15,6.45,[[2.8,0],[3.6,3],[8.48,0]])

export function approachHeight(x,y,previous){
 let best=null
 for(const a of approaches){
  const s=a.station(x,y)
  if(s<-.025||s>a.length+.025||Math.abs(a.offset(x,y))>a.width/2+.04)continue
  const z=a.floor(Math.max(0,s))
  if(best===null||Math.abs(z-previous)<Math.abs(best-previous))best=z
 }
 return best
}
export function nearSteps(x,y,margin=.45){
 return approaches.some(a=>Math.abs(a.offset(x,y))<a.width/2+margin&&a.station(x,y)>-margin&&a.station(x,y)<a.length+margin)
}
