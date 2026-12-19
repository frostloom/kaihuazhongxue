import {group,copy,rand,cos,sin,pi,unit,sub,add,mix,cross,tint,pick,edges,box,beam,slab,face,rod,tube,hypot} from './mesh.js'
import {ground} from './height.js'
import survey from '../考据/银杏/avenue.json'
const {origin,axis,right}=survey
export function avenuePoint(s,r){return add(add(origin,axis,s),right,r)}
export function local(x,y){
 const [a,b]=sub([x,y],origin)
 return [a*axis[0]+b*axis[1],a*right[0]+b*right[1]]
}
const along=(p,a,r,z)=>[...add(add(p,axis,a),right,r),z]
const treeColors={ginkgo:0x98b65a,camphor:0x578047,green:0x81a246,gold:0xa6bf5d,bloom:0xefafa9,maple:0xa54d3b,pine:0x3e7052}
// Tapered bark and sets of small terminal shoots. No opaque central crown.
function sapling(key,index){
 const g=key==='ginkgo',pine=key==='pine',base=treeColors[key]
 const bark=group('树干与枝杈 · '+key+index,'wood')
 const shoots=[]
 const color=pick([0x726657,0x66584a,0x796f63,0x605948])
 function limb(a,b,r,t,n=4){
  const z=unit(sub(b,a)),x=unit(cross(z,[0,1,0])),y=cross(z,x)
  const overlap=Math.min(r*.51,hypot(...sub(a,b))*.17)
  a=add(a,z,-overlap);b=add(b,z,overlap)
  const norm=i=>add(x.map(k=>k*cos(2*pi*i/n)),y,sin(2*pi*i/n))
  for(let j=0;j<n;j++){
   let u=norm(j),v=norm(j+1)
   face([add(a,u,r),add(a,v,r),add(b,v,t),add(b,u,t)],color,[u,v,v,u])
  }
 }
 const polar=(p,a,d,h)=>add(p,[cos(a)*d,sin(a)*d,h])
 let height=g?10.6+rand()*1.35:pine?9.5:7.6+rand()*1.4
 const foot=g?2.7:pine?1.6:2.32,thick=g?.169:.167
 const branches=g?17:pine?19:11
 let start=[0,0,-.24],r=thick*1.61
 for(let i=0;i<(g?8:4);i++){
  let a=2.4*i
  limb([0,0,.27+rand()*.21],polar([0,0,-.057],a,.29+rand()*.27,0),.077+rand()*.052,.028,6)
 }
 const from=[rand()*.13-.065,rand()*.13-.065,foot],tip=polar(from,rand()*6.28,g?.25:.68,height-foot)
 for(let [z,r2] of [[.16,thick*1.14],[1.4,thick],[foot,thick*.83]]){
  const end=mix([0,0,0],from,z/foot)
  limb(start,end,r,r2,g?14:9);start=end;r=r2
 }
 for(let j=0;j<branches;j++){
  const t=j/branches,a=j*2.40+rand()*.56
  const end=polar(mix(from,tip,(j+1)/branches),a,.042+rand()*.06,0),r2=.011+thick*.79*(1-(j+1)/branches)
  limb(start,end,r,r2,g?8:5)
  const reach=(g?2.14*(1-.76*t*t):pine?2.18*(1-t):2.45*(1-.72*t*t))*(.73+rand()*.44)
  const rise=(g?2.68:pine?.42:2.15)*(.6+rand()*.58)*(1-t*.89)
  const mid=polar(start,a,reach*.44,rise*.36),outer=polar(mid,a+rand()*.4-.2,reach*.56,rise*.64)
  const rootR=(g?.082:.074)*(1-.85*t)
  limb(start,mid,rootR,rootR*.61,5);limb(mid,outer,rootR*.66,.009)
  const forks=g?7:pine?4:6
  for(let k=0;k<forks;k++){
   let f=(k+.3)/forks,pt=f<.5?mix(start,mid,f*2):mix(mid,outer,f*2-1)
   let dir=a+(k%2?1:-1)*(.48+rand()*1.17),D=(g?.41:.65)*(.63+rand()*.83)*(1-t*.44)
   let e=polar(pt,dir,D,pine?.15+rand()*.22:(.17+rand()*.86)*(1-t*.65))
   limb(pt,e,rootR*(1-f*.62)*.37,.005,3)
   let tinting=(.79+rand()*.23+.16*t+.08*f)
   shoots.push([e,unit(sub(e,pt)),tinting])
   if(g||k%2===0){
    let q=mix(pt,e,.52),e2=polar(q,dir+2.2,.24+rand()*.23,.11+rand()*.38)
    if(g)limb(q,e2,.012,.003,3)
    shoots.push([e2,unit(sub(e2,q)),tinting*.96])
   }
  }
  start=end;r=r2
 }
 const leaves=group('叶簇 · '+key+index,key)
 for(let [p,dir,k] of shoots){
  const len=(g?.49:.77)*(.7+.5*rand()),a=rand()*6.28
  let u=unit(cross(dir,[cos(a),sin(a),.1])),v=unit(cross(dir,u))
  const c=tint(base,k)
  // Six vertices per shoot. Their tips also anchor the fine, cut-out leaves in the viewer.
  face([add(p,dir,-len*.61),add(p,u,len*.54),add(add(p,u,len*.34),dir,len*.62),add(add(p,v,len*.28),dir,len*.88),add(add(p,u,-len*.48),dir,len*.54),add(p,u,-len*.61)],c)
 }
 return [bark,leaves]
}
export function planting(){
 const species=Object.keys(treeColors).map(key=>Array.from({length:key==='ginkgo'?4:1},(_,i)=>sapling(key,i)))
 return (x,y,z,k,s)=>{
  const a=rand()*2*pi,w=s*(.9+rand()*.2),h=s*(.89+rand()*.19)
  for(let g of pick(species[k]))copy(g,x,y,z,s,a,w,h)
 }
}
export function avenue(tree){
 const {pits,west,median,east}=survey
 for(let [x,y] of [...west,...median])tree(x,y,ground(x,y),0,.89+rand()*.19)
 for(let [x,y] of east)tree(x,y,ground(x,y),1,.72+rand()*.18)
 group('银杏大道 · 树池与石质收边')
 for(let i=0;i<pits.length;i++){
  let p=pits[i],c=west[i],z=ground(...c)
  slab(p,z-.05,z+.074,0x544434,0x605440)
  for(let [a,b] of edges(p)){
   beam(a,b,z+.077,.129,.152,0xaaa79b)
   beam(mix(a,c,.095),mix(b,c,.095),z+.084,.021,.024,0x6a6456)
  }
  for(let j=0;j<34;j++){
   let q=along(c,rand()*1.3-.65,rand()*1.3-.65,z+.078)
   if(hypot(...sub(c,q))<.32)continue
   face([q,add(q,[.036,.014,.058]),add(q,[.012,-.011,0])],pick([0x836946,0x978864,0x4c5336]))
  }
 }
 // Segment the kerbstone at joints. Breaks between beds remain open.
 group('银杏大道 · 路沿与排水')
 for(let p of survey.beds){
  for(let [a,b] of edges(p)){
   let n=Math.ceil(hypot(...sub(a,b))/1.27)
   for(let j=0;j<n;j++){
    let u=mix(a,b,(j+.008)/n),v=mix(a,b,(j+.992)/n)
    beam(u,v,ground(...mix(u,v,.5))+.084,.175,.18,tint(0xb0ada3,.945+.102*rand()))
   }
  }
 }
 for(let s=16;s<171;s+=18){
  for(let d of [.21,13.5]){
   let p=avenuePoint(s,d),z=ground(...p)
   beam(add(p,axis,-.31),add(p,axis,.31),z+.016,.37,.038,0x484642)
   for(let k=-6;k<=6;k++)beam(add(add(p,axis,k*.046),right,-.17),add(add(p,axis,k*.046),right,.17),z+.039,.024,.015,0x7d7b70)
  }
 }
 group('银杏大道 · 步道灯及休息座椅')
 for(let s=19.7;s<171;s+=18){
  if(Math.abs(s-55.82)<2||Math.abs(s-103.83)<2)continue
  if(s<40||s>156)continue
  let c=avenuePoint(s-4.9,-1.12),h=ground(...c)
  for(let r of [-.20,-.10,0,.10,.20])beam(add(add(c,right,r),axis,-.95),add(add(c,right,r),axis,.95),h+.461,.088,.062,0x976744)
  for(let y of [-.68,.68]){
   let d=add(c,axis,y)
   beam(add(d,right,-.236),add(d,right,.236),h+.42,.073,.056,0x424944)
   for(let r of [-.19,.19])rod([...add(d,right,r),h],[...add(d,right,r*.78),h+.41],.039,0x525854)
  }
 }
}
