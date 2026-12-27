// CAD 1FF8, 2511, 251A, 251B. Include the empty apron north of the last court.
export const courtPad=[[-196.536,40.166],[-107.71,40.153],[-107.193,163.651],[-127.332,163.863],
  [-127.394,133.549],[-156.54,133.607],[-156.611,103.397],[-179.055,103.544],
  [-179.178,73.342],[-196.423,73.387]]
export const courtLevel=.65
export function onCourt(x,y){
 if(x< -197||x> -107||y<40||y>164)return false
 let inside=false
 for(let i=0,j=courtPad.length-1;i<courtPad.length;j=i++){
  const [a,b]=courtPad[i],[c,d]=courtPad[j]
  if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside
 }
 return inside
}
