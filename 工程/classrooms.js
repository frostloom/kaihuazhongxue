import {slab,edges,rod,mix,tint,face,tube,box,group} from './mesh.js'

// Heights are metres above the academic buildings' ground floor. The 2026
// architectural set 24E51–24E66 shows the classrooms opening onto SOUTH galleries.
const floors=[0,4.8,8.7,12.6,16.5,20.4]
const white=0xf2efe6,cap=0xfbf8f0,gray=0xabaeab,paint=0xe6e3d9,stone=0xbcb6a9
const rust=0xa95844,ink=0x394d5c,aluminum=0x88979a,roof=0x939a99
const panes=[0x55747e,0x53707d,0x446273,0x557581,0x648592,0x476375,0x527383]

// All frames face outwards. One glass panel per light with a lower rail,
// lighter transom and a projecting stone sill.
function windowBay({Q,B},u,d,z,w,h,n,door=false){
 const bottom=z-h/2
 const transom=Math.min(.67,h*.24)
 Q(u,d+.012,z,w+.09,h+.11,0x384549)
 const j=Math.floor(Math.abs(u*19.38+z*5.39))
 for(let i=0;i<n;i++){
  const x=u+w*((i+.5)/n-.5)
  Q(x,d+.031,z-transom*.5,w/n-.067,h-transom-.088,panes[(j+i%3)%7])
  Q(x,d+.034,bottom+h-transom*.5,w/n-.063,transom-.054,panes[(j+4)%7])
 }
 Q(u,d+.055,bottom+h-transom,w,.052,aluminum)
 for(const s of [-1,1])Q(u+s*w*.5,d+.051,z,.042,h,aluminum)
 if(door){
  Q(u,d+.061,bottom+.203,w,.38,ink)
  for(const s of [-1,1])B(u+s*.105,d+.103,bottom+1.02,.038,.07,.52,0xb2bec1)
 }else B(u,d+.087,bottom-.053,w+.21,.235,.104,0xdedfd6)
}
function rail({B,Q},x0,x1,d,z){
 const w=x1-x0,m=(x1+x0)*.5
 if(w<.15)return
 B(m,d,z+.084,w,.142,.167,white)
 B(m,d,z+1.136,w,.091,.075,ink)
 for(const y of [.248,.912])Q(m,d+.023,z+y,w,.048,ink)
 let n=Math.ceil(w/.148)
 for(let i=0;i<n;i++){
  let x=x0+(i+.5)*w/n
  Q(x,d+.029,z+.644,.032,.948,ink)
  Q(x,d-.029,z+.644,-.032,.948,ink)
 }
}
function coping({B,L},z=20.4){
 B(L/2,-.065,z+.49,L+.08,.24,.98,white)
 B(L/2,-.07,z+.985,L+.095,.32,.084,cap)
}
function pipe({P,B},x,d,top){
 rod(P(x,d,.23),P(x,d,top),.064,0xd6d7cc,7)
 rod(P(x,d,.23),P(x,d+.162,.106),.066,0xc9cac0,7)
 for(let z of floors.slice(0,-1))if(z<top)B(x,d,z+.57,.15,.152,.038,aluminum)
}
function louver({B,Q},x,d,z,w=1.56,h=.92){
 B(x,d+.30,z,w,.61,h,gray)
 Q(x,d+.622,z,w-.08,h-.07,0x515e60)
 for(let j=.09;j<h-.07;j+=.098)Q(x,d+.63,z-h*.5+j,w-.087,.043,0xa3aaab)
 Q(x,d+.635,z,.043,h,0xb7bbb8)
}
function letters(F,word,name,u,d,z,s){
 word(name,...F.P(u+.022,d,z-.036),s,F.A,0x584943,1.12)
 word(name,...F.P(u,d+.026,z),s,F.A,0xa63628,1.12)
}
function base(F,start,end,d){
 const w=end-start,m=.5*(start+end)
 F.B(m,d,.18,w,.095,.37,0x9c9990)
 F.B(m,d+.025,.39,w,.116,.06,0xc6c5bd)
}
// The repeated northern facade has five paired bays with breaks for service
// platforms and a half-landing window at the west stair.
function rear(F,open){
 const {B,L}=F
 const a=.18,b=L-13.36,span=(b-a)/4
 for(let j=0;j<4;j++){
  const x=a+span*j
  for(let i=open?1:0;i<5;i++){
   const f=floors[i],height=i?2.56:3.28
   for(let sign of [-1,1])windowBay(F,x+span*(sign===-1?.313:.687),0,f+height/2+.84,span*.351,height,4)
   if(i>0&&i<4)louver(F,x+span-.05,0,f+.48,1.45,.859)
  }
  B(x+span,.247,10.98,.44,.65,12.94,white)
  B(x+span*.615,.24,17.102,span*.816,.66,.396,white)
  pipe(F,x+span-.29,.105,20.4)
 }
 // Windows of the stair and end service core are narrower than classroom glazing.
 for(let i=0;i<5;i++){
  let z=floors[i]
  windowBay(F,L-3.78,0,z+(i?2.42:2.96),5.196,1.56,7)
  if(i)windowBay(F,L-11.46,0,z+.19,2.99,2.27,4)
 }
 B(L-8.32,.055,10.19,.58,.21,20.38,gray)
 windowBay(F,L-9.08,.006,1.54,2.81,3.08,4,true)
 B(L-9.02,.63,3.49,4.05,1.57,.19,cap)
 B(L-9.02,.67,3.34,3.88,1.48,.12,gray)
 for(let j=0;j<3;j++)B(L-9.02,1.10-.19*j,.04+.086*j,3.99-j*.13,2.21-.38*j,.096,stone)
 if(!open)base(F,0,L-11.12,0)
 B(L/2,.015,20.227,L,.21,.423,cap)
}
// Lecture rooms extend to the south-west of the raised teaching blocks.
// These are one storey, with a parapet around the low roof.
// 三栋楼西南角的首层阶梯教室（120 人）：空心墙体、阶梯座席、讲台与黑板，可经西墙门洞进入。
function lecture(p,frame,label){
 group(label+' · 阶梯教室')
 const [,b,c,d,e,f]=p
 // The stair-room roof stops at the south gallery. Only the narrow return
 // next to the western wall extends as far north as the service core.
 const junction=[b[0],f[1]+(b[0]-f[0])*(e[1]-d[1])/(e[0]-d[0])]
 const low=[c,d,e,f,junction,b]
 const top=4.5,ceil=4.12
 slab(low,-1.06,.02,paint,0xc9c0af)
 const wallT=.3,wallTop=top-.004
 for(let i=0;i<low.length;i++){
  const a=low[i],b2=low[(i+1)%low.length],F=frame(a,b2),{L}=F
  const zm=(wallTop-.1)/2,hm=wallTop+.1
  if(i===0){
   // 西墙北段门洞（进入阶梯教室）；门扇向室内开启。
   const door0=1.0,door1=2.32,doorH=2.36
   F.B(door0/2,-wallT/2,zm,door0,wallT,hm,paint)
   F.B((door1+L)/2,-wallT/2,zm,L-door1,wallT,hm,paint)
   F.B((door0+door1)/2,-wallT/2,(doorH+wallTop)/2,door1-door0,wallT,wallTop-doorH,paint)
   const h0=F.P(door0,-wallT+.04),h1=F.P(door1,-wallT+.04)
   rod(P3(h0,.02),P3(h0,doorH),.04,0x6f5238,6);rod(P3(h1,.02),P3(h1,doorH),.04,0x6f5238,6)
   F.Q((door0+door1)/2,.012,doorH+.34,1.42,.3,0x2d4f68)
   F.Q((door0+door1)/2,.016,doorH+.34,1.3,.21,0x3f6785)
   for(const u of [door0-.048,door1+.048])F.B(u,.009,1.19,.09,.17,2.38,0x52483b)
   F.B(1.66,.019,2.388,1.52,.14,.084,0x52483b)
   F.B(1.66,-.114,.024,1.32,.42,.04,stone)
   const leaf=F.P(door0-.06,-.62)
   box(leaf[0],leaf[1],doorH/2,1.2,.055,doorH-.06,0x8a6846,F.A+Math.PI/2-.12)
  }else if(i===1){
   // The seven windows in the elevation share through openings in the south wall.
   F.B(L/2,-.15,.747,L,.30,1.65,paint)
   F.B(L/2,-.15,4.20,L,.30,.60,paint)
   let edge=0
   for(let j=0;j<7;j++){
    let u=2.74+1.605*j
    F.B((edge+u-.437)/2,-.15,2.741,u-.437-edge,.3,2.34,paint)
    edge=u+.437
   }
   F.B((edge+L)/2,-.15,2.741,L-edge,.3,2.34,paint)
  }else F.B(L/2,-wallT/2,zm,L,wallT,hm,paint)
 }
 slab(low,ceil,top,paint,roof)
 function P3(q,z){return [q[0],q[1],z]}
 // 室内：讲台、黑板、十排阶梯座席与顶灯。
 const xW=Math.max(c[0],d[0])+wallT,xE=Math.min(e[0],f[0])-wallT,xM=junction[0]
 const yS=Math.min(d[1],e[1])+wallT,yN=Math.max(f[1],junction[1])-wallT,yE=c[1]-wallT
 const xF=xM+.5,pitch=(xE-xF)/10,rows=10,seats=12,rise=.2
 // 讲台
 slab([[xW,yS],[xF,yS],[xF,yN+.36],[xW,yN+.36]],.02,rise,0x9c8b70,0xb6a184)
 // The working surfaces, central aisle and retractable writing board are aligned.
 const yc=(yN+yS)/2,steel=0x414544,trim=0xc8c6b8,edge=0x724628
 const podium=xW+1.82
 box(podium,yc,.719,.626,1.36,1.034,0x8c603d)
 box(podium,yc,1.254,.757,1.504,.063,0xb88c5c)
 box(podium+.314,yc,.776,.028,1.19,.784,0xa8784e)
 for(let i=-6;i<=6;i++)box(podium+.336,yc+i*.082,.779,.017,.025,.715,0x906343)
 box(podium,yc,.26,.665,1.4,.132,0x593f32)
 box(podium+.08,yc,1.302,.314,.488,.035,0x28323b)
 rod([podium,yc-.453,1.28],[podium-.13,yc-.422,1.56],.009,steel)
 rod([podium-.13,yc-.422,1.56],[podium-.18,yc-.413,1.585],.021,0x222629)
 box(xW+.043,yc,1.96,.072,5.96,1.79,steel)
 for(let i=-1;i<=1;i++){
  let u=yc+i*1.93
  box(xW+.092,u,1.96,.047,1.928,1.698,trim)
  box(xW+.121,u,1.96,.021,1.892,1.648,0x23483e)
 }
 box(xW+.15,yc,1.089,.205,5.996,.055,0xb3b8b6)
 box(xW+.172,yc+1.27,1.15,.09,.18,.065,0x915444)
 for(let k of [0,1,2])box(xW+.162,yc+.68+k*.096,1.128,.018,.079,.016,0xedeadd)
 for(const y of [yc-3.35,yc+3.35]){
  box(xW+.18,y,3.141,.301,.325,.483,0x313334)
  for(let j=0;j<9;j++)box(xW+.337,y,2.974+j*.041,.012,.299,.01,0x161718)
 }
 box(xW+.10,yc,3.14,.16,3.4,.137,0xdddcd3)
 for(let y of [yc-2.31,yc+2.31])box(xW+.46,y,3.588,.107,1.26,.065,0x888b8a)
 for(let k=0;k<rows;k++){
  const xa=xF+k*pitch,xb=xa+pitch,z=(k+1)*rise
  box((xa+xb)/2,yc,z/2,pitch,yN-yS,z,k%2?0xbfb3a3:0xc6bcae)
  for(let i of [.047,.077])box(xa+i,yc,z+.003,.012,yN-yS,.006,0x625c52)
  box((xa+xb)/2,yN-.06,z+.184,pitch,.115,.368,0x8b8680)
 }
 group(label+' · 阶梯教室桌椅','desks')
 for(let k=0;k<rows;k++){
  const xa=xF+k*pitch,xb=xa+pitch,z=(k+1)*rise
  const w=(yN-yS)/2-.89,dx=xa+.243
  for(let sign of [-1,1]){
   const middle=yc+sign*(.49+w/2)
   box(dx,middle,z+.752,.434,w,.042,0xbc905b)
   box(dx-.208,middle,z+.71,.021,w,.05,edge)
   box(dx-.168,middle,z+.553,.032,w-.033,.31,0xa37749)
   for(let l=-1;l<=1;l++)box(dx-.041,middle+l*(w/2-.06),z+.362,.24,.056,.725,steel)
   for(let j=0;j<seats/2;j++){
    let y=middle+(j-2.5)*w/6,tone=[0xb47c44,0xaf7d4c,0xb78451][(j+k)%3]
    box(xb-.419,y,z+.449,.388,.434,.051,tone)
    box(xb-.217,y,z+.712,.053,.45,.386,tone)
    box(xb-.18,y,z+.898,.054,.456,.031,edge)
    for(let h of [-.16,.16]){
     box(xb-.325,y+h,z+.226,.062,.04,.452,steel)
     box(xb-.231,y+h,z+.452,.041,.036,.555,steel)
     box(xb-.362,y+h,z+.029,.325,.048,.058,steel)
    }
   }
  }
 }
 group(label+' · 阶梯教室')
 for(let x=xW+.48;x<xE;x+=1.23)box(x,yc,ceil-.005,.01,yN-yS,.013,0x999a93)
 for(let y=yS+.45;y<yN;y+=1.22)box((xW+xE)/2,y,ceil-.005,xE-xW,.01,.013,0x999a93)
 const front=frame(d,e),{B,L}=front
 for(let i=0;i<7;i++){
  const x=2.74+i*1.605
  for(const k of [-.423,0,.423])B(x+k,-.162,2.74,.041,.309,2.32,0x525f61)
  for(const z of [1.59,3.341,3.90])B(x,-.173,z,.888,.281,.068,0x546163)
  B(x,-.16,1.548,1.02,.56,.058,stone)
  B(x,-.31,3.937,1.04,.106,.121,0xe7e1d2)
 }
 group(label+' · 阶梯教室南窗','insidePane')
 for(let i=0;i<7;i++)B(2.74+i*1.605,-.13,2.74,.854,.013,2.3,0x7a98aa)
 group(label+' · 阶梯教室灯具','classLight')
 for(const x of [xF-1.65,xF+1.74,xF+5*pitch,xF+8.4*pitch])for(const dy of [-1.85,1.85])
  for(let off of [-.065,.065])box(x,yc+dy+off,ceil-.055,1.15,.103,.062,0xf7f5ea)
 group(label+' · 阶梯教室')
 const side=frame(c,d)
 const end=frame(e,f)
 for(const F of [side,front,end]){
  F.B(F.L/2,-.079,5.14,F.L,.21,1.28,white)
  F.B(F.L/2,-.079,5.81,F.L,.31,.094,cap)
  F.B(F.L/2,-.056,6.236,F.L,.075,.087,ink)
  for(let t=.1;t<F.L;t+=1.38)F.Q(t,.013,6.03,.052,.445,ink)
  if(F===side){base(F,0,.98,0);base(F,2.34,F.L,0)}
  else base(F,0,F.L,0)
 }
 B(1.05,.024,2.94,1.762,.14,5.826,gray)
 B(L-1.39,.03,2.94,2.69,.16,5.82,white)
 for(let j=0;j<4;j++)louver(front,L-1.39,-.26,1.56+j*.84,1.92,.823)
 for(let u of [.235,L-.202])pipe(front,u,.204,5.55)
 windowBay(end,end.L-1.52,.005,1.552,2.23,3.1,2,true)
 B(L-1.39,-1.66,4.61,2.72,2.47,.2,gray)
 for(let j=0;j<3;j++)side.Q(2.26+j*3.81,.021,2.82,.026,5.21,gray)
}
function classroomsWing(o,frame,word){
 const p=o.pts.slice(),offset={C:0,B:1,A:2}[o.id]
 p.push(...p.splice(0,offset))
 const [nw,,,,,join,se,s1,n1,ne]=p
 const open=o.id!=='A',outer=frame(nw,ne),north=frame(ne,nw)
 const {L,P,B}=outer
 // The offset from the north datum to the front column line varies slightly
 // between surveyed outlines. Divide each wing at its own return corner.
 const D=(join[0]-nw[0])*outer.Y-(join[1]-nw[1])*outer.X
 const w=(join[0]-nw[0])*outer.X+(join[1]-nw[1])*outer.Y
 const C=D-3.04
 const J=P(w,C),endWall=P(L+.88,C)
 const endCorner=mix(s1,n1,3.04/11.9)
 const mass=[nw,ne,n1,endCorner,endWall,P(0,C)]
 const platform=[nw,ne,n1,s1,se,P(0,D)]
 const lower=[nw,P(w,0),J,P(0,C)]
 slab(mass,open?4.59:-1.05,20.38,paint,roof)
 if(open){
  slab(lower,-1.05,4.59,paint,gray)
  slab([ne,n1,endCorner,endWall,P(L,C)],-1.05,4.59,paint,gray)
 }
 slab(platform,-.14,.048,stone,0xbcbdb7)
 slab(platform,20.1,20.421,white,roof)
 for(const [a,b] of edges(platform))coping(frame(a,b))
 // The columns flanking each stair are spaced at 6.6 m, followed by eight
 // half-bays of 4.7 m. The five rows are offset for the taller ground floor.
 const bays=[.22,w*.5,w,...Array.from({length:8},(_,i)=>w+(L-w)*(i+1)/8)]
 const step=(L-w)/8
 for(let x of bays){
  B(x,D-.157,10.22,.43,.49,20.45,white)
  if(open&&x>w){
   B(x,.16,2.293,.48,.49,4.65,white)
   B(x,C-.16,2.293,.48,.49,4.65,white)
   for(let t of [.16,C-.16,D-.157])B(x,t,.284,.526,.538,.512,gray)
  }
 }
 for(let i=0;i<5;i++){
  const z=floors[i],next=floors[i+1]
  B(L*.5,D-1.439,next-.16,L,2.95,.316,0xcacac3)
  B(L*.5,D-.13,next-.218,L+.21,.468,.47,white)
  B(L*.5,D+.123,next-.415,L+.21,.064,.062,gray)
  if(i>0){
   for(let k=1;k<bays.length;k++){
    const a=bays[k-1]+.18,b=bays[k]-.18
    rail(outer,a,b,D-.102,z)
   }
  }
  if(i===0&&open)continue
  windowBay(outer,w*.251,C,z+2.363,4.875,1.325,6)
  windowBay(outer,w*.796,C,z+1.457,2.546,2.875,2,true)
  for(let k=0;k<4;k++){
   const x=w+step*2*k
   if(i===0){
    windowBay(outer,x+step,C,z+1.862,2*step-.45,3.672,8,k===1)
   }else{
    for(let m of [1.041,step*2-1.041])windowBay(outer,x+m,C,z+1.396,1.18,2.781,2,true)
    windowBay(outer,x+step,C,z+2.137,2*step-3.698,1.736,6)
   }
  }
 }
 // Recessed corner return between classroom bar and the spine.
 const turn=frame(se,s1)
 const inner=frame(endWall,endCorner)
 for(let i=0;i<5;i++){
  const f=floors[i]
  turn.B(turn.L/2,-1.56,floors[i+1]-.164,turn.L+.22,3.25,.329,white)
  if(i)rail(turn,.029,turn.L-.12,-.17,f)
  windowBay(inner,inner.L*.56,0,f+2.04,inner.L*.68,2.29,6)
 }
 for(let k=0;k<=2;k++)turn.B(turn.L*k/2,-.172,10.19,.429,.456,20.39,cap)
 for(let i=0;i<4;i++)turn.B(.527+i*.617,-.139,12.51,.132,.39,15.58,white)
 const back=frame(n1,ne)
 for(let i=0;i<5;i++)windowBay(back,back.L*.51,0,floors[i]+2.035,6.743,2.626,6)
 back.B(2.76,-3.62,22.202,5.31,7.42,3.69,paint)
 back.B(2.76,-3.62,24.07,5.53,7.643,.184,cap)
 for(let j=0;j<4;j++)back.Q(2.76,.113,22.05+j*.161,2.615,.088,ink)
 // End walls carry the horizontal name plates shown in the west elevation.
 const west=frame(nw,P(0,C))
 west.B(west.L*.5,.022,10.538,west.L,.096,21.11,0xcdcdc7)
 for(let i=0;i<5;i++){
  windowBay(west,west.L*.51,.089,floors[i]+2.46,5.42,1.332,6)
 }
 west.B(west.L*.5,.079,19.734,west.L-.324,.106,1.82,white)
 letters(west,word,o.name,west.L*.5,.159,19.738,1.062)
 const end=frame(P(0,C),P(0,D))
 for(let j=1;j<5;j++)rail(end,0,end.L,0,floors[j])
 pipe(west,.14,.206,20.1)
 for(const x of [w+.245,L-1.036])pipe(outer,x,D+.163,20.34)
 rear(north,open)
 lecture(p,frame,o.name)
}

// The entrance facing the avenue, after the 2025 close-up of the foyer.
function officePortal(F,word){
 const {B,P,Q,A}=F
 const blue=0x35465a,wood=0x906040,ochre=0xbf844b,dark=0x302b28
 B(6.05,1.84,.33,8.08,3.68,1.14,0xc9c0ad)
 for(let i=0;i<5;i++){
  let h=.75-i*.15
  B(6.05,3.85+i*.36,(h-.20)/2,8.08,.365,h+.2,stone)
  B(6.05,4.01+i*.36,h+.003,8.075,.031,.006,0x827d74)
 }
 for(let i=-5;i<=5;i++)for(let j=0;j<5;j++)
  B(6.05+i*.724,.393+j*.727,.903,.72,.722,.01,(i+j)%3?0xc8b2a4:0xc4aa99)
 // Glazed side lights, raised lintel and flanking piers with enamel signs.
 windowBay(F,1.105,.15,3.038,1.927,3.834,3)
 windowBay(F,11.096,.15,3.038,1.894,3.834,3)
 B(6.05,1.281,6.848,7.983,2.499,2.655,paint)
 windowBay(F,6.05,2.534,6.819,6.728,2.19,6)
 for(let x of [2.473,9.627]){
  B(x,2.72,3.13,.777,.92,4.533,0xdedbc7)
  B(x,3.212,2.996,.383,.067,2.497,0x9b998e)
  Q(x,3.254,2.996,.359,2.466,0xfffdf5)
  const school=x<6,title=school?'浙江省开化中学':'中共浙江省开化中学总支委员会'
  rod(P(x,3.19,4.538),P(x,3.281,4.538),.102,0x908c81,20)
  rod(P(x,3.278,4.538),P(x,3.305,4.538),.081,0xf5f0d7,20)
  if(school){
   rod(P(x,3.257,4.004),P(x,3.268,4.004),.108,0x5b5650,32)
   rod(P(x,3.268,4.004),P(x,3.272,4.004),.097,0xf2eee2,32)
   for(let s of [-1,1])rod(P(x,3.278,4.065),P(x+s*.058,3.278,3.959),.012,dark)
   rod(P(x,3.278,3.981),P(x,3.278,4.056),.017,dark)
  }
  for(let [j,ch] of [...title].entries()){
   word(ch,...P(x,3.279,school?3.728-j*.296:4.057-j*.164),school?.262:.159,A,school?dark:0xac2634,1.15,school)
  }
  B(x,2.576,6.51,.133,.157,.154,blue)
  rod(P(x,2.586,6.526),P(x,4.845,5.512),.027,aluminum,7)
 }
 // Blue-grey suspended canopy with recessed downlights.
 B(6.05,3.731,5.417,8.535,2.853,.242,blue)
 B(6.05,3.731,5.557,8.607,2.914,.051,0x647485)
 for(let j=0;j<7;j++){
  const u=6.05+(j-3)*1.21
  for(let k=0;k<3;k++)B(u,2.812+k*.931,5.293,1.191,.912,.018,0x566171)
  tube(...P(u,4.016),5.258,.065,.063,.039,0xffefc6,10)
 }
 // Foyer wall, shadowed side passage and the timber slat landscape.
 // The passage behind the right end of the screen is visible in the May 2025 visit photograph.
 B(8.001,-2.28,.853,2.198,4.72,.097,0xbeac9e)
 B(8.005,-2.214,4.53,2.169,5.29,.17,paint)
 for(const u of [7.111,8.938]){
  B(u,-2.17,2.58,.135,4.76,3.64,paint)
  B(u,-2.17,1.423,.16,4.76,1.044,0xb1ada3)
  B(u,-2.17,1.01,.18,4.76,.21,0x78746d)
 }
 B(8,-4.392,2.58,2.04,.17,3.65,0xbbb6ac)
 B(8,-4.297,1.38,2.01,.042,1.09,0xa59e8e)
 B(7.785,-4.268,2.688,.732,.055,1.344,dark)
 B(7.785,-4.233,2.688,.683,.027,1.281,0xd5c8a7)
 for(let k=0;k<2;k++)for(let j=0;j<24;j++){
  const peak=i=>P(7.49+i*.024,-4.208+k*.01,2.32+.1*k+.144*Math.sin(i*.29+k)+.039*Math.cos(i*1.51))
  rod(peak(j),peak(j+1),.016,0x625e51,5)
 }
 tube(...P(7.59,-1.36),4.393,.128,.14,.054,0xf6f4e8,20)
 for(let i=0;i<12;i++){
  const u=3.02+i*.446,z=4.686+i*.136
  B(u,-.904,z,.445,1.622,.135,0xa09d94)
  rod(P(u,-.112,z),P(u,-.112,z+.91),.014,ink,6)
 }
 rod(P(2.805,-.111,5.526),P(8.18,-.111,7.165),.036,ink,8)
 rod(P(2.805,-.111,4.52),P(8.18,-.111,6.159),.083,0x767267,6)
 B(9.031,.758,2.685,.375,1.292,3.575,paint)
 B(4.946,.235,2.688,4.382,.19,3.559,wood)
 Q(4.946,.341,2.666,4.285,3.481,0xf4eee1)
 // Dark relief medallion visible in the May 2025 group portrait. No inferred lettering.
 for(const [r,d,c] of [[.274,.374,0x453832],[.253,.382,0x75645a],[.238,.389,0x443b36],[.179,.398,0x695a50],[.163,.406,0x3d342e]]){
  rod(P(4.946,d-.033,3.807),P(4.946,d,3.807),r,c,40)
 }
 for(let side of [-1,1]){
  rod(P(4.946+side*.115,.414,3.739),P(4.946,.414,3.912),.014,0x988777,7)
  rod(P(4.946+side*.067,.414,3.733),P(4.946,.414,3.865),.01,0x827367,7)
 }
 rod(P(4.946,.414,3.703),P(4.946,.414,3.871),.018,0x998677,7)
 word('崇理尚文',...P(4.349,.366,3.204),.392,A,dark,1.1)
 word('厚德砺学',...P(5.444,.366,2.764),.392,A,dark,1.1)
 B(6.05,.288,4.552,7.373,.454,.212,white)
 for(let j=0;j<67;j++)B(2.612+j*.106,.293,5.138,.038,.116,1.197,j%3?wood:0xab7451)
 rod(P(4.327,.357,5.268),P(4.327,.412,5.268),.13,ochre,18)
 for(let [x,z,w,h] of [[3.192,4.861,3.054,.271],[5.858,5.094,2.552,.325],[7.362,4.785,1.46,.169]]){
  const crest=[.065,.575,.681,.491,.87,1,.638,.756,.426,.454,.152]
  for(let j=0;j<10;j++){
   const point=(i,t)=>P(x+i*w/10,.412,z+h*t)
   face([point(j,0),point(j+1,0),point(j+1,crest[j+1]),point(j,crest[j])],ochre)
  }
 }
 for(let j=0;j<4;j++){
  const contour=i=>P(3.463+i*.073,.359,1.134+j*.186+.114*Math.sin(i*.65+j*.44)+.072*Math.cos(i*.28)+.052*Math.sin(i*.91))
  for(let i=0;i<49;i++)rod(contour(i),contour(i+1),.016,0x6b5745,4)
 }
 // A tapered wood sculpture with spreading roots and a row of small pots.
 rod(P(3.224,.773,.927),P(3.164,.759,3.588),.346,wood,10,.136)
 for(let j=0;j<8;j++){
  let a=j*Math.PI/4
  rod(P(3.214,.776,1.74),P(3.214+.613*Math.cos(a),.776+.356*Math.sin(a),.952),.169,j%2?wood:ochre,5,.06)
 }
 for(let j=0;j<6;j++){
  let x=4.024+j*.533
  tube(...P(x,.655),.9,.125,.166,.224,white,8)
  for(let side of [-1,0,1])rod(P(x,.655,1.093),P(x+side*.169,.686,1.45-.1*Math.abs(side)),.084,side?0x496439:0x5e7948,5,.017)
 }
}

// The administrative and laboratory elevations share a gate frontage. The
// southeast passage and the freestanding vertical school name are modelled
// separately. Position-specific openings here follow drawings 24E68/2AA6B.
function gateWings(o,frame,word){
 const p=o.pts,lab=o.id==='lab'
 const side=i=>frame(p[i],p[(i+1)%p.length])
 if(lab)slab(p,-1.12,20.4,paint,roof)
 else{
  const {P}=side(7)
  // Recess the ground floor so the entrance is not blocked by a full-height end wall.
  slab([...p,P(7,0),P(7,-4.64),P(9.02,-4.64),P(9.02,0)],-1.12,5.62,paint,roof)
  slab(p,5.62,20.4,paint,roof)
 }
 for(let i=0;i<p.length;i++){
  const F=side(i)
  if(lab&&i===7)continue
  const {B,L}=F
  coping(F)
  base(F,0,L,0)
  if(L<3.75)continue
  if(lab&&(i===5||i===6)||!lab&&i===1)continue
  if(lab&&i===2||!lab&&(i===0||i===2||i===7)){
   const end=i===7||i===2
   if(!lab&&i===7){
    B(3.5,.058,10.51,7,.142,21.02,white)
    B((9.02+L)/2,.058,10.51,L-9.02,.142,21.02,white)
    B(8.01,.058,13.32,2.02,.142,15.4,white)
   }else B(L*.5,.058,10.51,L,.142,21.02,white)
   if(end)letters(F,word,o.name,L*.5,.172,19.828,1.075)
   if(!lab&&i===7)officePortal(F,word)
   for(let j=0;j<5;j++){
    if(!lab&&i===2&&j<2)continue
    if(!lab&&i===7&&(j<2||j===4))continue
    let w=lab?.61:j===1||j===2?.78:.395
    windowBay(F,L*.5,.142,floors[j]+2.213,L*w,2.362,j===1||j===2?7:4)
   }
   pipe(F,L-.33,.259,20.4)
   continue
  }
  const count=Math.max(1,Math.round(L/5.58)),step=(L-.42)/count
  for(let j=0;j<5;j++){
   for(let k=0;k<count;k++){
    const u=.21+step*(k+.5)
    const door=j===0&&k===Math.floor(count/2)
    windowBay(F,u,0,floors[j]+(door?1.6:2.06),step*.736,door?3.2:2.43,4,door)
   }
   B(L/2,.112,floors[j+1]-.164,L,.28,.348,white)
  }
  for(let j=0;j<=count;j++)B(.21+step*j,.183,10.23,.368,.42,20.45,white)
  if(L>13)pipe(F,.437,.41,20.24)
 }
 if(lab){
  const F=side(5),{B,L}=F
  // Three-storey glazed bay at the east end of the laboratory wing.
  const m=L/7
  for(let i=0;i<5;i++){
   const f=floors[i]
   for(let k=0;k<7;k++){
    if(k>=5&&i>0&&i<4)continue
    windowBay(F,m*(k+.5),0,f+2.162,m-.57,i?2.532:3.27,5)
   }
   B(m*2.5,.093,floors[i+1]-.24,m*5,.279,.433,white)
  }
  for(let k=0;k<=5;k++)B(Math.max(.21,m*k),.32,10.36,.518,.814,20.66,white)
  for(let i=0;i<8;i++){
   windowBay(F,m*6,.147,5.75+i*1.4,m*2-.94,1.354,6)
  }
  for(let x of [m*5+.1,L-.13])B(x,.18,10.4,.494,.57,20.69,white)
  for(let y of [4.922,16.433])B(m*6,.214,y,m*2,.539,.48,white)
  for(let i=1;i<4;i++)for(let j=1;j<5;j++)louver(F,j*m,.341,floors[i]+.62,1.02,.942)
  const turn=side(6)
  turn.B(3.63,.046,10.31,6.988,.196,20.74,rust)
  for(let i=0;i<5;i++){
   // 二、三层东段为开敞柱廊（2021 年校门实拍：白柱深梁、内退玻璃与栏杆）。
   const open=i===1||i===2
   windowBay(turn,3.237,.178,floors[i]+2.164,2.16,2.54,2)
   windowBay(turn,12.051,.04,floors[i]+2.211,5.61,2.581,5)
   windowBay(turn,20.35,.04,floors[i]+2.211,5.61,2.581,5)
   if(open)for(const t of [12.051,20.35]){
    turn.B(t,.2,floors[i]+1.1,5.3,.1,.085,ink)
    turn.B(t,.2,floors[i]+.84,5.3,.06,.05,ink)
    for(const k of [-2.6,0,2.6])turn.B(t+k,.2,floors[i]+1.05,.34,.34,2.1,white)
   }
  }
  for(let t of [7.28,16.273,25.61,turn.L-.261])turn.B(t,.168,10.16,.437,.51,20.614,white)
  for(let f of [4.8,8.7,12.6,16.5])turn.B(17.9,.065,f-.23,21.54,.25,.458,white)
  turn.B(10.479,-3.742,22.38,4.928,6.98,3.96,white)
  turn.B(10.479,-3.742,24.37,5.053,7.17,.17,cap)
 }else{
  const F=side(1),{B,L}=F
  const bay=(L-.48)/7
  for(let j=0;j<5;j++){
   const z=floors[j]
   for(let k=0;k<7;k++){
    let u=.242+(k+.5)*bay
    const door=j===0&&k===5
    windowBay(F,u,.015,z+(door?1.74:2.026),bay-.582,door?3.465:2.688,5,door)
   }
   B(L*.5,.117,floors[j+1]-.18,L,.324,.382,white)
  }
  for(let i=0;i<=7;i++)B(.24+bay*i,.162,10.278,.44,.463,20.616,white)
  // Inclined access towards the original raised entrance and the two landings
  // on the administrative side. Brick-faced planters follow the outer edge.
  const run=27.8,depth=2.178
  for(let i=0;i<5;i++){
   const x=i*run/5,n=6
   for(let j=0;j<n;j++){
    const u=x+.167+.334*j,h=.16*(i*n+j+1)
    B(u,1.442,h*.5,.34,depth,h,stone)
   }
   const h=.96*(i+1),len=run/5-.334*n
   B(x+2.004+len*.5,1.442,h*.5,len,depth,h,stone)
   B(x+2.004+len*.5,2.705,h+.328,len,.61,.64,rust)
   B(x+2.004+len*.5,2.705,h+.688,len+.085,.713,.087,cap)
   B(x+2.004+len*.5,2.705,h+.763,len-.17,.54,.112,0x596b40)
  }
  B(run+1.86,1.45,2.4,3.728,2.19,4.8,stone)
  windowBay(F,run+1.74,.081,6.284,3.99,2.966,4,true)
  B(14.82,1.409,7.782,30.375,3.162,.634,white)
  B(14.82,1.409,12.491,30.375,3.162,1.06,white)
  for(let i=0;i<=5;i++){
   let x=.175+i*5.94
   B(x,2.983,6.006,.426,.451,12.227,white)
   if(i<5)rail(F,x+.21,x+5.732,2.944,8.121)
  }
  B(L-2.637,.278,10.244,4.353,.671,20.52,rust)
  for(let i=0;i<5;i++)louver(F,L-2.631,.373,floors[i]+2.474,1.92,1.334)
  B(L-5.33,-4.04,22.904,6.585,7.233,5.036,white)
  B(L-5.33,-4.04,25.47,6.714,7.456,.181,cap)
 }
}
export function classrooms(o,frame,word){
 if(o.id==='lab'||o.id==='admin')gateWings(o,frame,word)
 else classroomsWing(o,frame,word)
}
// The gate photograph takes precedence over schematic elevation colours.
// The plaque and the opposing pier use survey footprints 1F9A–1F9D and
// the SE abutments. Local positive d faces the entry plaza to the south-east.
export function entrance(o,frame,word){
 const p=o.pts,F=frame(p[0],p[1]),back=frame(p[2],p[3])
 const {B,P,L,A,Q}=F
 const mark=7.127,front=2.377,left=mark-1.8,right=mark+1.8,col=26.59
 const last=col-.464,m=(last+right)/2
 const steel=0x34434a,cream=0xece4d8,grout=0x9e968a,granite=0xc6bdb3
 const bronze=0x283a4a
 // Square ashlar piers carrying the bridge. The two support lines align
 // with the courtyard and exterior faces rather than a single wall.
 function pier(x,d,w,h){
  B(x,d,h*.5-.084,w,.938,h+.168,cream)
  B(x,d,.174,w+.032,.996,.388,granite)
  for(let z=.982;z<h-.1;z+=1.124){
   Q(x,d+.476,z,w,.021,grout)
   for(let side of [-1,1])B(x+side*w*.5,d,z,.009,.934,.021,grout)
  }
  B(x,d,h-.175,w+.158,1.062,.35,0xd3cabc)
 }
 for(let x of [.25,col,L-.25]){
  pier(x,x===col?-.465:-.426,.914,14.92)
  pier(x,-3.65,.73,14.918)
 }
 pier(mark,-3.67,.76,14.88)
 // Lower passage, handrails, ventilated soffit and LED board.
 slab(p,7.57,8.692,cream,0xc6c6bf)
 B(L/2,.01,8.159,L,.14,1.06,granite)
 B(L/2,.05,8.694,L+.084,.21,.092,white)
 B(L/2,.038,7.572,L+.106,.214,.077,0x8a847d)
 for(let j=0;j<14;j++)Q((j+.5)*L/14,.09,8.051,.012,.898,grout)
 for(let [a,b] of [[.702,left],[right,last],[col+.47,L-.7]]){
  rail(back,back.L-b,back.L-a,-.131,8.69)
  rail(F,a,b,-.119,8.69)
 }
 B(m,.141,8.13,last-right,.263,1.146,0x2c2828)
 Q(m,.282,8.132,last-right-.151,.968,0x1f1415)
 for(let i=0;i<13;i++)Q(m,.293,7.693+.073*i,last-right-.179,.011,0x432323)
 const terms='富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善'.split(' ')
 for(let j=0;j<terms.length;j++){
  word(terms[j],...P(m+(j-5.5)*1.399,.329,8.153),.584,A,0xff9259,1.07)
 }
 // Red lanterns flank the opening below the cross-beam.
 function lantern(x,y){
  const pole=(z,r,t,h,c,n=12)=>tube(...P(x,y),z,r,t,h,c,n)
  pole(7.108,.018,.018,.496,steel,5)
  pole(7.081,.178,.149,.086,0xd5ad5d)
  const radii=[.121,.273,.387,.466,.489,.466,.387,.273,.121]
  for(let i=0;i<8;i++){
   const z=6.423+i*.083
   pole(z,radii[i],radii[i+1],.0833,i>3?0xcf212a:0xb71e24,20)
   for(let k=0;k<14;k++){
    const angle=k*Math.PI/7
    const pt=(r,h)=>P(x+r*Math.cos(angle),y+r*Math.sin(angle),h)
    rod(pt(radii[i],z),pt(radii[i+1],z+.083),.008,0x8f211e,3)
   }
  }
  pole(6.344,.123,.16,.087,0xd39c49)
  pole(6.224,.019,.019,.122,0xc72c21)
  pole(5.997,.071,.019,.244,0xb82424)
 }
 lantern(11.087,-.693);lantern(23.98,-.693)
 // The northern upper corridor is glazed between the original piers.
 slab(p,14.922,20.4,paint,roof)
 for(let [a,b] of [[.479,5.457],[5.922,11.249],[11.733,17.153],[17.662,23.008],[23.513,L-.648]]){
  windowBay(back,(a+b)*.5,.068,18.211,b-a,3.071,4)
 }
 for(let x of [.121,5.674,11.492,17.406,23.26,L-.189])back.B(x,.118,18.191,.347,.299,5.621,white)
 back.B(back.L*.5,.036,20.917,back.L,.209,1.056,white)
 // Glazed bridge seen in the frontal gate photographs. The spandrel has perforated metal panels below
 // three tiers of blue glazing with a few awning windows tilted open.
 const centre=16.873
 const arc=()=>.91
 const top=()=>20.986
 const arcP=(x,d,z)=>P(x,arc(x)+d,z)
 const glass=[0x789099,0x6d8794,0x8698a4,0x748f9c,0x66818f,0x718895]
 const n=36,dx=1.39
 for(let j=0;j<n;j++){
  let a=centre+(j-n/2)*dx,b=a+dx,c=(a+b)*.5
  const G=frame(arcP(a,0),arcP(b,0)),w=G.L,zc=top(c)
  const z0=14.903,z1=zc-4.34
  G.B(w*.5,-.118,(zc+z0)/2,w+.01,.223,zc-z0,0x3e4d55)
  G.B(w*.5,.038,z0+.067,w+.027,.185,.134,0xb3ada1)
  G.B(w*.5,.019,z1-.019,w+.018,.071,.084,0x9a9c93)
  const low=z0+.103
  G.Q(w*.5,.024,(z1+low)/2,w-.04,z1-low-.035,0x5a6262)
  for(let t=low+.078;t<z1-.072;t+=.114)G.Q(w*.5,.032,t,w-.062,.028,0x363e42)
  for(let i=0;i<3;i++){
   const h=(zc-z1-.155)/3,z=z1+(i+.5)*h
   const open=i===1&&[6,13,25,29].includes(j)
   G.Q(w*.5,.024,z,w-.048,h-.054,open?0x222931:glass[(5*j+i+(j%3===0?1:0))%6])
   if(open){
    const a=G.P(.03,.06,z+h*.5-.026),b=G.P(w-.03,.06,z+h*.5-.026)
    const c=G.P(w-.03,.416,z-h*.5+.35),e=G.P(.03,.416,z-h*.5+.35)
    face([e,c,b,a],0x60808c)
    rod(e,c,.037,0x36454c,4);rod(c,b,.034,steel,4);rod(a,e,.034,steel,4)
   }
   G.B(w*.5,.043,z-h*.5,w+.018,.075,.042,0x424e54)
  }
  G.B(.016,.029,(zc+z0)/2,.055,.108,zc-z0,0x505c60)
  G.B(w*.5,.062,zc-.103,w+.036,.218,.184,0xe7ddc8)
  for(let h of [.045,.267,.493,.715])G.B(w*.5,.047,zc+h,w+.016,.111,.064,0xe0ddd2)
  G.B(.016,.034,zc+.34,.057,.089,.781,0x9b9e99)
  // Close the roof to the existing
  // building and line its underside with a modular, recessed panel grid.
  const roofZ=20.421
  face([P(a,-4.04,roofZ),P(a,arc(a),roofZ),P(b,arc(b),roofZ),P(b,-4.04,roofZ)],0x8c9493)
  face([P(a,-.19,20.39),P(a,-.19,top(a)),P(b,-.19,top(b)),P(b,-.19,20.39)],cream)
  face([P(a,-.19,top(a)),arcP(a,.043,top(a)),arcP(b,.043,top(b)),P(b,-.19,top(b))],white)
  if(a>L||b<0)continue
  const x=Math.max(0,a),y=Math.min(L,b)
  const plan=(q,f,z)=>P(q,-4.055+(4.055+arc(q))*f,z)
  for(let i=0;i<7;i++){
   const u=i/7,v=(i+1)/7
   face([plan(x,u,14.886),plan(y,u,14.886),plan(y,v,14.886),plan(x,v,14.886)],tint(0x8a857e,.93+((i*3+j*5)%8)*.018))
   face([plan(x,u,14.876),plan(y,u,14.876),plan(y,u+.003,14.876),plan(x,u+.003,14.876)],0x423e3a)
   if(i===3&&j%3===1){
    let [cx,cy,z]=plan(c,(u+v)*.5,14.833)
    tube(cx,cy,z,.079,.079,.042,0x484443,8)
    tube(cx,cy,z-.018,.051,.051,.022,0xffefcb,8)
   }
  }
  B(x,(-4.055+arc(x))*.5,14.867,.019,4.055+arc(x),.026,0x49413b)
 }
 // Circular crest and individual letters. Only the silhouette is discernible.
 const badge=(dx,z,d)=>arcP(centre-17.77+dx,d,top()+1.7+z)
 rod(badge(0,0,-.08),badge(0,0,.06),1.04,0xe8e4d9,48)
 rod(badge(0,0,.061),badge(0,0,.086),.76,0x175958,48)
 for(let i=0;i<48;i++){
  const q=t=>badge(.91*Math.sin(t*Math.PI/24),.91*Math.cos(t*Math.PI/24),.072)
  rod(q(i),q(i+1),.028,0x3c6e69,5)
 }
 for(let k of [-1,1]){
  rod(badge(.55*k,-.215,.099),badge(0,.36,.099),.064,0xf7f5df,6)
  rod(badge(.48*k,-.287,.099),badge(0,-.21,.099),.05,0xf7f5df,6)
 }
 B(centre-17.77,.758,top()+.8,.089,.074,1.59,steel)
 const school='浙江省杭州第二中学教育集团开化中学'
 for(let [i,ch] of [...school].entries()){
  const u=centre+(i-8.2)*1.815
  const angle=A
  const z=top(u)+1.758
  B(u,arc(u)-.142,top(u)+.821,.052,.053,1.556,0x4f5a5c)
  word(ch,...arcP(u+.039,-.012,z-.054),1.689,angle,0x4e5964,1.15,true)
  word(ch,...arcP(u,.078,z),1.689,angle,0x1b345b,1.15,true)
 }
 // The main plaque has its own red sandstone footprint, a sheltered
 // upper face and three square openwork panels on the inward return.
 const redStone=0xce976c,clay=0xae805e
 B(mark,.747,10.026,3.6,3.26,20.738,redStone)
 B(mark,.746,20.378,3.67,3.329,.121,clay)
 B(mark,.745,.083,3.632,3.296,.19,0x946047)
 for(let i=1;i<27;i++)Q(mark,front+.005,.745*i,3.6,.012,clay)
 const side=frame(P(right,front),P(right,front-3.26))
 for(let z of [3.672,7.871,12.055]){
  side.Q(1.629,.013,z,2.72,2.63,0xb77354)
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   let x=.654+j*.648,h=z-.972+k*.648
   side.B(x,.064,h,.51,.132,.505,0xe8d7c4)
   side.Q(x,.139,h,.348,.348,0x765440)
   for(let a of [-.082,.082])for(let b of [-.082,.082]){
    side.Q(x+a,.142,h+b,.142,.142,0xfff4da)
    side.Q(x+a,.145,h+b,.067,.067,0xc6af96)
   }
  }
 }
 const inscription=(ch,x,z,size)=>{
  word(ch,...P(x+.043,front+.026,z-.057),size,A,0x594536,1.15,true)
  word(ch,...P(x,front+.13,z),size,A,bronze,1.15,true)
 }
 // Individual brush characters, with the smaller signature down the left edge.
 for(let [j,ch] of [...'浙江省开化中学'].entries()){
  inscription(ch,mark+.274+[0,-.055,.081,-.062,.011,-.032,.029][j],17.233-[0,1.745,3.327,5.069,6.756,8.781,10.916][j],[1.747,1.61,1.892,1.76,1.79,2.036,2.092][j])
 }
 for(let [i,ch] of [...'沙孟海题'].entries())inscription(ch,mark-.998,11.841-i*.85,.736)
 Q(mark-.934,front+.052,8.387,.343,.377,0x9b3b29)
 Q(mark-.934,front+.060,8.387,.274,.302,0xde9273)
 Q(mark-.934,front+.068,8.387,.224,.254,0xa74932)
 // Freestanding white information panel on the eastern side of the opening.
 const x=(L+col)*.5
 B(x,.093,7.777,L-col-.63,.213,4.078,0xa49c94)
 Q(x,.212,7.777,L-col-.773,3.954,0xf0eee4)
 for(let i=0;i<3;i++)Q(x,.218,7.937-i*.744,L-col-.956,.641,0xe8e3dc)
 word('社会主义核心价值观',...P(x,.253,9.112),.411,A,0x374142,1)
 for(let i=0;i<12;i++)word(terms[i],...P(x+(i%4-1.5)*1.092,.254,8.166-Math.floor(i/4)*.805),.495,A,0x9a3531,1.006)
 B(x,.229,.235,L-col-.65,.994,.558,0xac6749)
 B(x,.234,.522,L-col-.598,1.036,.067,0xb6a194)
 B(x,.232,.576,L-col-.73,.847,.076,0x62673d)
}
