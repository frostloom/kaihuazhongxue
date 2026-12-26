// Entrance control points follow the edge of the terrain mesh. Ramp run is
// interpolated: full depth at the pavilion, shorter in front of the guard room.
export const gateEdge=[
 [29.386,-221.883,14],[55.996,-238.752,14],[80.081,-217.486,14],
 [94.068,-210.413,11],[105.45,-204.658,8],[118.123,-202.234,7.3],
 [125.314,-201.326,7.3],[138.803,-200.98,12]
]
export function southLevel(x,y){
 if(x<29.386||x>146||y> -200||y< -311)return null
 if(x>138.803)return -1.3
 for(let i=1;i<gateEdge.length;i++){
  const [u,v,d]=gateEdge[i-1],[a,b,w]=gateEdge[i]
  if(x>a)continue
  const t=(x-u)/(a-u),edge=v+(b-v)*t
  if(y>edge)return null
  if(Math.hypot(x-117.3005,y+229.353)<10.65)return -1.061
  return -1.317*Math.min(1,(edge-y)/(d+(w-d)*t))
 }
}
