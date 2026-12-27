// Apartments 1–6, campus survey coordinates. The folded south ends continue the balcony bays.
// Reuse a whole bay (including physical pickets) so the 30 floors share only a few meshes.
import {box,rod,group,copy,cos,sin} from './mesh.js'
const finish=0xebe6d2,white=0xf2efdf,iron=0x384f60,cap=0x2e414e
let profiles
function rail(left,right,height,y=0){
 const postCount=Math.ceil((right-left)/.98),span=(right-left)/postCount
 const centre=(left+right)/2
 box(centre,y,.066,right-left,.161,.132,0xd2cdbb)
 box(centre,y,.142,right-left,.178,.025,0xa79f8c)
 rod([left,y,height],[right,y,height],.039,cap,10)
 for(const h of [.209,height-.246])box(centre,y,h,right-left,.049,.034,iron)
 for(let i=0;i<=postCount;i++){
  const x=left+i*span
  box(x,y,height/2+.066,.057,.057,height-.132,iron)
  box(x,y,.184,.086,.086,.061,cap)
  if(i===postCount)continue
  const n=Math.round(span/.1)
  for(let j=1;j<n;j++)box(x+span*j/n,y,height/2-.019,.017,.022,height-.455,iron)
 }
}
function prototype(){
 const gallery=group('学生公寓 · 北廊铝合金栏杆')
 rail(.01,3.59,1.3)
 const balcony=group('学生公寓 · 南阳台与空调栏杆')
 rail(.043,2.28,1.3)
 rail(2.514,3.53,.96)
 // The narrower opening in the south elevation is a separate lower guard and equipment bay.
 box(2.401,.688,1.588,.19,1.424,3.196,finish)
 box(3.035,.34,.236,1.044,.768,.117,0xaba89c)
 box(3.025,.425,.658,.905,.462,.668,0xd6d4c4)
 box(3.023,.18,.651,.808,.039,.558,0x515958)
 rod([2.934,.162,.654],[2.934,.13,.654],.25,0x989b94,18)
 rod([2.934,.126,.654],[2.934,.112,.654],.207,0x495052,18)
 for(let k=0;k<13;k++)box(3.02,.103,.394+k*.043,.807,.023,.013,0xc5c4b9)
 box(3.312,.091,.832,.133,.017,.046,0x3c6570)
 box(1.16,.827,3.082,2.19,.056,.048,0xaaa69e)
 for(let i=0;i<2;i++)rod([.135+i*1.98,.823,3.083],[.135+i*1.98,.823,3.213],.016,iron,5)
 const end=group('学生公寓 · 端部铝合金栏杆')
 rail(0,1,1.26)
 const parapet=group('学生公寓 · 女儿墙顶栏')
 for(const x of [0,1])box(x,0,.197,.04,.042,.394,iron)
 box(.5,0,.395,1.03,.061,.054,iron)
 return {balcony,gallery,end,parapet}
}
export function dormRails(o,{P,L,A,B},floor,depth,n,width,balcony){
 if(!profiles){profiles=prototype();group(o.name)}
 for(let i=0;i<n;i++){
  const count=balcony?1:2
  for(let k=0;k<count;k++){
   const u=.13+width*(i+k/count)
   copy(balcony?profiles.balcony:profiles.gallery,...P(u,depth-.02,floor+.036),width/count/3.6,A,1,1)
  }
 }
 // Open ends have a guard across the short return, not a free-standing horizontal beam.
 for(const u of [.125,L-.125])copy(profiles.end,...P(u,.03,floor+.036),depth-.049,A-Math.PI/2,1,1)
 B(L/2,depth+.035,floor-.119,L,.194,.281,finish)
 B(L/2,depth+.132,floor-.177,L,.017,.034,0xbbb4a6)
 if(floor===o.elev){
  const bays=Math.ceil(L/1.04)
  for(let j=0;j<bays;j++)copy(profiles.parapet,...P(L*j/bays,-.093,o.elev+o.h+.96),L/bays,A,1,1)
 }
}

// CFB5 / CFC0. Narrow guard opening and framed board on the end facing the courtyard.
export function dormEnd(o,{L,A,Y,P,B,Q},word){
 if(Y>-.82||L<8||L>10.4)return false
 if(!profiles){profiles=prototype();group(o.name)}
 const z=o.elev,top=z+o.h,fh=o.h/o.floors
 const entrance=o.id==='d2'||o.id==='d3'||o.id==='d5'||o.id==='d6'
 for(let j=0;j<o.floors;j++){
  const floor=z+j*fh
  B(L/2,.017,floor-.02,L,.021,.019,0xa9a696)
  if(j===0&&entrance)continue
  B(1.21,.026,floor+1.504,1.162,.127,2.946,0xa49e90)
  Q(1.21,.093,floor+1.489,.949,2.766,0x354551)
  B(1.21,.144,floor+.131,1.132,.411,.19,white)
  copy(profiles.end,...P(.704,.27,floor+.175),1.013,A,1,1)
 }
 if(entrance){
  B(1.94,.027,z+1.43,3.27,.188,2.91,0x354553)
  for(let j=0;j<3;j++)Q(1.01+j*.934,.124,z+1.445,.865,2.689,0x455865)
  B(1.96,.896,z+2.899,3.814,1.91,.186,finish)
  B(1.96,1.818,z+2.921,3.824,.089,.147,0xaca590)
  B(6.49,.086,z+1.415,4.737,.165,1.251,0xbcb7a9)
  Q(6.49,.174,z+1.437,4.59,1.11,0x395264)
  B(6.49,.328,z+2.171,4.854,.69,.123,0xb9ad92)
 }
 word(o.name.slice(0,3),...P(L*.768,.058,top-.405),.52,A,0x293849,1.15)
 word(o.name.slice(-1),...P(L*.768,.06,top-.904),.325,A,0x293849)
 const w=L*.713,mid=L*.585,h=top-3.82
 B(mid,.076,h,w+.209,.145,2.881,0xa19d93)
 B(mid,.159,h,w,.071,2.69,0xe2e6e4)
 // Text is not legible in the view of the student residences. Use the border and tone blocks.
 for(let j=0;j<31;j++){
  B(mid+(j-15)*w/33,.20,h-.996+.064*sin(j*.39),w/33,.013,.239+.079*cos(j*.54),0x6f9485)
  B(mid+(j-15)*w/33,.20,h+.264,.048,.012,1.035+.212*cos(j*.72),0xadb6bf)
 }
 B(mid,.214,h+1.015,w*.32,.016,.115,0x7b8a93)
 return true
}

// 1号南、2号南、2号北. A raised stair head at the east end and four
// square openings per floor on the closed return of the north corridor.
export function dormCore(o,{L,X,Y,B,Q}){
 const roof=o.elev+o.h
 if(X>.99&&L>3.38&&L<3.65&&['d1','d2','d3'].includes(o.id)){
  B(L-4.28,-3.43,roof+1.46,8.56,6.86,3.08,finish)
  B(L-4.28,-3.43,roof+3.05,8.76,7.07,.15,white)
  B(L/2,.06,roof+1.24,L-.32,.18,2.54,0xd3d0c1)
  Q(L/2,.159,roof+1.32,L-.66,1.86,0x596d77)
  for(let i=1;i<4;i++)B(.33+(L-.66)*i/4,.18,roof+1.32,.065,.084,1.86,finish)
  for(let j=0;j<o.floors;j++){
   const floor=o.elev+j*3.3
   for(let k=0;k<5;k++)B(L/2,.053,floor+.24+k*.61,L,.126,.103,0xd4d1c2)
   B(L/2,.078,floor+1.64,L-.72,.16,1.04,0x475760)
   for(let i=0;i<3;i++)Q(L/2+(i-1)*.84,.17,floor+1.64,.76,.87,0x617782)
   B(L/2,.18,floor+1.64,L-.72,.09,.052,white)
  }
  return true
 }
 if(X>-.8||Y>.14||L<7.1||L>7.65)return false
 for(let j=0;j<o.floors;j++){
  const floor=o.elev+j*3.3
  B(L/2,.016,floor,L,.038,.033,0xbebcad)
  for(const dx of [-.46,.46])for(const dz of [-.38,.38]){
   const u=L*.73+dx,z=floor+1.67+dz
   B(u,.029,z,.441,.115,.441,0x888b80)
   Q(u,.092,z,.309,.309,0x3d4b4f)
   B(u,.088,z-.214,.48,.159,.061,white)
  }
 }
 return true
}

// The two residential entrance screens are aligned to the surveyed stair paths.
export function dormGates(){
 group('文馨居 · 步道门廊')
 for(const [x,y,z,l,r] of [[76.89,-95.56,4.2,12.85,8.92],[67.62,-64.48,6.15,12.38,8.21]]){
  const a=2.084,u=cos(a),v=sin(a)
  const B=(d,w,h,b,c)=>box(x+d*u,y+d*v,z+h,w,b,.235,c,a)
  for(const s of [-1,1]){
   const outer=s>0?l:r,n=Math.ceil((outer-2.38)/.71)
   box(x+2.144*s*u,y+2.144*s*v,z+1.674,.371,.862,3.858,0xc4b69a,a)
   for(let j=0;j<=n;j++){
    const d=s*(2.496+(outer-2.496)*j/n)
    box(x+d*u,y+d*v,z+.279,.178,.389,5.144,finish,a)
   }
   B(s*(2.31+outer)/2,outer-2.31,2.885,.414,finish)
  }
  box(x,y,z+3.553,4.688,.884,.602,0xb99c75,a)
  box(x,y,z+3.895,4.796,.943,.096,0xe0d7c3,a)
  for(const s of [-1,1])rod([x+s*u,y+s*v,z+3.249],[x+s*u,y+s*v,z+3.212],.081,0xf7e8c7,10)
 }
}
