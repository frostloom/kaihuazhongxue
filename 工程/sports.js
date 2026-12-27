import {trainingHall,poolEquipment} from './trainingHall.js'
import {ShapeUtils,Vector2} from 'three'
import {courtPad,courtLevel} from './courtPlan.js'
// CAD metres. East and north are the two plan axes, Z is relative to 121.80 m.
export function sports({group,box,beam,slab,tube,rod,face}) {
  const pi=Math.PI, white=0xfff9eb, metal=0x516878, iron=0xb4c5c7;
  const block=(x,y,z,w,l,h,c)=>box(x,y,z+h/2,w,l,h,c);
  const stripe=(a,b,z,w=.12,c=white)=>beam(a,b,z+.015,w,.03,c);
  function arc(x,y,r,a,b,n) {
    return Array.from({length:n+1},(_,i)=>{
      const t=a+(b-a)*i/n;
      return [x+r*Math.cos(t),y+r*Math.sin(t)];
    });
  }
  // Two half rings avoid a zero-width seam in triangulated full circles.
  function curve(x,y,r,a,b,n,z,w=.12,c=white) {
    if (Math.abs(b-a)>1.999*pi) {
      const m=(a+b)/2;
      curve(x,y,r,a,m,n/2,z,w,c);
      curve(x,y,r,m,b,n/2,z,w,c);
      return;
    }
    slab([...arc(x,y,r+w/2,a,b,n),...arc(x,y,r-w/2,b,a,n)],z,z+.03,c);
  }
  function rail(a,b,h,c=metal,r=.042) {
    rod([a[0],a[1],h],[b[0],b[1],h],r,c);
  }
  group('田径场 · 塑胶跑道','track');
  // The two CAD bends have an inner radius of about 36.52 m. The straight
  // sprint extension runs along the west side towards the south, beside the pool.
  const X=68.12, Y=134.05, N=176.25, S=91.85, R=36.51, lane=1.22, red=0xb95249;
  const oval=r=>[...arc(X,N,r,0,pi,44),...arc(X,S,r,pi,2*pi,44)];
  slab(oval(R+8*lane+.12),.97,1.099,red);
  slab([[21.8,60.5],[24.08,60.38],[29.15,56.42],[31.85,55.29],[31.85,S],[21.8,S]],.97,1.103,red);
  group('田径场 · 内场草皮','turf');
  slab(oval(R),1.099,1.115,0x467a39);
  group('田径场 · 跑道标线');
  for(let i=0;i<=8;i++){
    const r=R+lane*i;
    for(const sign of [-1,1]) {
      const x=X+sign*r;
      stripe([x,sign<0?60.5:S],[x,N],1.107,.065);
      const t=sign>0?0:pi;
      curve(X,sign>0?N:S,r,t,t+pi,44,1.107,.065);
    }
    if(i===8)continue;
    // Staggered starts and relay ticks.
    const a=pi+2*pi*lane*i/r;
    stripe(...[r+.06,r+lane-.06].map(d=>[X+d*Math.cos(a),S+d*Math.sin(a)]),1.109,.10);
    for(const y of [82,91.85,115.4,120.4,125.4,150,166]){
      const x=X-r-.61;
      stripe([x-.22,y],[x+.22,y],1.109,.082,y===150?0xe7c66a:white);
    }
  }
  for(const y of [N-100,N])stripe([X-R-8*lane,y],[X-R,y],1.116,.099);
  // Paint lane numbers. Straight dash direction is from north to south.
  const digit=['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'];
  for(let i=0;i<8;i++){
    const x=X-R-lane*(i+.5),y=N+1.01;
    for(let t of digit[i]){
      let vertical='bcef'.includes(t);
      let u=x+(vertical?('bc'.includes(t)?1:-1)*.232:0);
      let v=y+(t==='g'?0:'abf'.includes(t)?1:-1)*(vertical?.249:.5);
      block(u,v,1.106,vertical?.093:.551,vertical?.562:.082,.018,white);
    }
  }
  // 2285-2286 in the surveyed southern bend. Each ring has its own sector.
  group('田径场 · 铅球投掷区');
  for(const [x,y,angle] of [[42.51,72.43,-.007],[94.495,72.24,pi-.006]]){
    const sign=x<X?-1:1,last=angle+sign*.6;
    const end=(a,d)=>[x+d*Math.cos(a),y+d*Math.sin(a)];
    const fan=[[x,y],...arc(x,y,24.986,angle,last,25)];
    slab(fan,1.116,1.124,0x628749);
    for(const a of [angle,last])stripe(end(a,1.06),end(a,24.986),1.127,.064);
    curve(x,y,24.98,angle,last,25,1.127,.063);
    tube(x,y,1.112,1.08,1.08,.033,0xc5c0af,48);
    curve(x,y,1.05,0,2*pi,48,1.145,.049,0x78837f);
    curve(x,y,1.13,angle-sign*.24,last+sign*.24,14,1.145,.134);
    curve(x,y,1.13,angle-sign*.24,last+sign*.24,14,1.175,.135);
  }
  group('足球场 · 双色草皮','turf');
  const W=34, L=52.5, turf=1.15, mark=1.18;
  const bands=22;
  for(let i=0;i<bands;i++){
    block(X,Y-L+(i+.5)*2*L/bands,1.115,2*W,2*L/bands,.035,i%2?0x508133:0x8cba46);
  }
  group('足球场 · 白线与球门');
  stripe([X-W,Y],[X+W,Y],turf,.14);
  curve(X,Y,9.15,0,2*pi,44,mark,.16);
  tube(X,Y,turf,.25,.25,.04,white);
  for(const s of [-1,1]) {
    const y=Y+s*L;
    stripe([X+s*W,Y-L],[X+s*W,Y+L],turf,.16);
    stripe([X-W,y],[X+W,y],mark,.16);
    for(const [w,d] of [[20.16,16.5],[9.16,5.5]]) {
      for(const j of [-1,1]) stripe([X+w*j,y],[X+w*j,y-d*s],turf,.14);
      stripe([X-w,y-d*s],[X+w,y-d*s],turf,.14);
    }
    const u=Math.acos(5.5/9.15);
    curve(X,y-s*11,9.15,-s*pi/2-u,-s*pi/2+u,20,mark,.14);
    tube(X,y-s*11,turf,.23,.23,.045,white);
    for(const j of [-1,1]) {
      const x=X+j*W, t=Math.atan2(-s,-j);
      curve(x,y,1,t-pi/4,t+pi/4,7,mark+.03,.12);
      tube(x,y,mark,.049,.039,1.62,white,6);
      block(x+j*.31,y,mark+1.20,.6,.04,.4,0xffb833);
    }
    const back=y+s*2.1, top=turf+2.44, net=0xe9eee0;
    for(const j of [-1,1]) {
      const x=X+j*3.66;
      tube(x,y,turf,.075,.075,2.44,white,8);
      rod([x,y,top],[x,back,top-.62],.05,white);
      rod([x,back,turf],[x,back,top-.62],.05,white);
      rail([x,y],[x,back],turf+.05,white,.05);
      for(let k=1;k<=8;k++)rail([x,y],[x,back],turf+k*.201,net,.007);
      for(let k=1;k<9;k++)rod([x,y+s*k*.21,turf],[x,y+s*k*.21,top-k*.062],.007,net,4);
    }
    rail([X-3.66,y],[X+3.66,y],top,white,.076);
    for(let k=0;k<=9;k++)rail([X-3.66,back],[X+3.66,back],turf+1.82*k/9,net,k===9?.044:.007);
    for(let k=1;k<=9;k++)rail([X-3.66,y+s*k*.21],[X+3.66,y+s*k*.21],top-k*.062,net,.007);
    for(let k=-17;k<=17;k++) {
      const x=X+.205*k;
      rod([x,back,turf],[x,back,top-.62],.007,net,4);
      rod([x,y,top],[x,back,top-.62],.007,net,4);
    }
  }

  // East stand CAD group 2256 to 226E: three 15-step terraces.
  function eastStand(){
    const step=.503,rise=.205;
    for(const [a,b] of [[88.39,113.03],[116.32,140.83],[144.27,168.97]]){
      const y=(a+b)/2,x=118.82+(y-88.4)*.0032;
      for(let i=0;i<15;i++){
        const z=.97+(i+1)*rise;
        block(x+(i+.5)*step,y,.97,step,b-a,z-.97,i%2?0xebe6d9:0xe4dccb);
        block(x+(i+.5)*step,y,z,step+.006,b-a,.028,i%2?0xc5beae:0x679783);
        block(x+i*step,y,z-.028,.036,b-a,.051,0xf3ecdb);
      }
      const xx=x+15*step-.08,z=.97+15*rise;
      for(let i=0;i<=16;i++)tube(xx,a+.12+(b-a-.24)*i/16,z,.029,.029,1.09,metal);
      for(let h of [.195,.653,1.07])rail([xx,a],[xx,b],z+h,metal,.032);
      for(let v of [a+.092,b-.092]){
        for(let i=0;i<16;i+=3)tube(x+.498*i,v,.97+i*rise,.029,.029,1.126,metal);
        for(let h of [.46,1.08])rod([x,v,.97+h],[xx,v,z+h],.035,metal);
      }
    }
    // Rear access drawn at 105.6 m, behind the southernmost section.
    for(let j=0;j<10;j++)block(126.55+(j+.5)*.6,105.63,.953,.603,1.98,.019+(10-j)*.302,0xc7c5ba);
    for(let y of [104.72,106.54]){
      rod([126.52,y,5.026],[132.43,y,2.266],.04,metal);
      for(let j=0;j<5;j++)tube(126.63+j*1.23,y,3.927-j*.602,.03,.03,1.17,metal);
    }
  }
  // West stand. The long front/back edges are 255C and 25BA in the survey.
  // The press photograph shows a continuous green terrace, four vomitories
  // and a white, four-peaked canopy. The temporary event stage is omitted.
  function westStand() {
    const lo=83,hi=185.5,mid=(lo+hi)/2,front=19.02,rear=9.06;
    const mint=0x39745a, cream=0xf2f0e5, steel=0xe2e6e2, dark=0x536767;
    const rows=10,run=(front-rear)/rows,rise=.413,z0=1.04;
    const tier=z0+rows*rise;
    const gates=[98.2,118.25,150.25,170.3];
    block(19.844,mid,.97,1.646,hi-lo,.111,cream);
    // White concrete skirting and dark rails are visible in the September photo.
    function parapet(x,a,b,z,h){
      block(x,(a+b)/2,z,.244,b-a,h,cream);
      block(x,(a+b)/2,z+h,.278,b-a,.056,0xdcd9cb);
      const n=Math.ceil((b-a)/1.62);
      for(let j=0;j<=n;j++)tube(x,a+.044+j*(b-a-.088)/n,z+h,.022,.022,.347,dark,5);
      rail([x,a],[x,b],z+h+.349,dark,.028);
    }
    for(let [a,b] of [[lo,96.06],[100.34,116.11],[120.39,mid-11.83],[mid+11.83,148.11],[152.39,168.16],[172.44,hi]]){
      parapet(front+.076,a,b,1.066,.857);
      parapet(front-4.04,a,b,2.524,.856);
    }
    for(let i=0;i<rows;i++){
      const x=front-run*(i+.5),height=(i+1)*rise,z=z0+height;
      for(const sign of [-1,1]){
        const side=gates.filter(y=>(y-mid)*sign>0);
        let a=sign<0?lo:mid+11.83,b=sign<0?mid-11.83:hi;
        const ends=[a,...(i<6?side.flatMap(y=>[y-2.14,y+2.14]):[]),b];
        for(let j=0;j<ends.length;j+=2) {
          const y=(ends[j]+ends[j+1])/2,w=ends[j+1]-ends[j];
          block(x,y,.952,run+.005,w,z-.952,i<2?cream:i<5?0x88b989:mint);
          block(x,y,z,run+.016,w,.049,i<2?cream:i<5?0xb2d3ae:i%2===0?0x4b926b:0x42825d);
          block(x+run*.5-.015,y,z-.046,.058,w,.071,i===5||i<2?cream:0x88b592);
          // Hairline joints in the long horizontal concrete seating strips.
          for(let q=ends[j]+2.53;q<ends[j+1]-.01;q+=2.53){
            block(x,q,z+.049,run-.01,.016,.004,0x678e7c);
          }
        }
      }
    }
    for(const y of gates){
      // White concrete cheeks around the lower flights, recessed dark entry.
      for(const side of [-1,1]){
        let yp=y+side*1.865;
        for(let i=0;i<6;i++)block(front-(i+.5)*run,yp,.955,run+.01,.55,.55+rise*(i+1),cream);
        block(15.04,yp,.97,2.671,.51,3.114,cream);
        block(16.51,yp,1.039,4.619,.135,1.485,cream);
        rod([16.42,yp,3.72],[18.966,yp,2.412],.030,dark);
        for(let i=0;i<=4;i++)tube(16.42+i*.637,yp,2.465-i*.185,.024,.024,1.255-.142*i,dark);

      }
      block(13.189,y,.978,.37,3.24,2.778,0x546363);
      block(13.389,y,1.02,.041,2.985,2.483,0x313e40);
      for(let k=-5;k<=5;k++)block(13.422,y+.281*k,1.11,.026,.021,2.366,0x78847e);
      for(let v of [-1,1]){
        block(14.663,y+v*1.57,1.041,2.99,.084,2.58,0xaeaea1);
        rod([14.28,y+1.38*v,2.692],[18.99,y+1.38*v,2.117],.033,dark);
        for(let j=0;j<5;j++)tube(14.29+j*1.168,y+1.38*v,1.706-.142*j,.027,.027,.984,dark,5);
      }
      block(14.518,y,3.58,2.965,4.279,.541,cream);
      block(16.031,y,3.992,.094,4.314,.101,steel);
      for(let j=0;j<6;j++)block(18.867-j*.319,y,.97,.322,3.183,.175+j*.111,0xd9d8cc);
      block(15.204,y,.97,3.803,3.18,.731,0xc8c2ac);
    }
    for(const a of [lo-2.6,hi]){
      for(let i=0;i<20;i++)block(front-(i+.5)*run/2,a+1.3,.969,run/2,2.6,.077+rise*(i+1)/2,cream);
      for(let y of [a+.124,a+2.469]){
        rod([front,y,2.146],[rear,y,tier+1.001],.043,steel);
        for(let i=0;i<=10;i++)tube(front-.011-(i+.011)*run,y,z0+i*rise,.037,.037,1.086,steel,6);
      }
    }
    for(let sign of [-1,1]){
      let y=mid+sign*31.536;
      block(rear+.266,y,tier,.54,39.429,1.052,cream);
      block(rear+.27,y,tier+1.052,.61,39.466,.084,steel);
      for(let i=0;i<6;i++){
        // Only the panel colour and spacing can be verified. Use sports icons.
        const u=mid+sign*(16.54+i*4.84),x=rear+.552;
        block(x,u,tier+.017,.054,1.262,1.015,0x25569a);
        const v=(a,b)=>[x+.046,u+a,tier+b];
        const pose=i%2?1:-1;
        rod(v(.13*pose,.807),[x+.086,u+.13,tier+.807],.087,white,9);
        for(const [a,b,c,d] of [[-.13,.37,.07,.68],[.07,.68,.205,.51],[.205,.51,.407,.61],[.07,.68,-.172,.696],[-.172,.696,-.314,.584],[-.13,.37,.126,.356],[.126,.356,.217,.157],[-.13,.37,-.26,.198],[-.26,.198,-.437,.178]]){
          rod(v(a*pose,b),v(c*pose,d),.033,white,5);
        }
      }
      const lampY=mid+sign*22.75;
      tube(9.85,lampY,tier,.072,.049,4.47,steel);
      for(const side of [-1,1]){
        for(let i=0;i<6;i++){
          const pt=t=>[9.85,lampY+side*1.67*(1-Math.cos(pi*.5*t)),tier+3.21+1.27*Math.sin(pi*.5*t)];
          rod(pt(i/6),pt((i+1)/6),.038,steel);
        }
        block(9.85,lampY+side*1.693,tier+4.412,.25,.67,.109,dark);
      }
    }
    // Central platform and two stair aisles.
    block(13.69,mid,.963,9.262,19.51,3.396,cream);
    block(13.754,mid,4.359,9.491,19.62,.121,0xc3bdb1);
    block(13.873,mid,4.48,7.686,18.887,.121,0xc8bfb2);
    block(9.286,mid,4.442,.484,19.81,4.639,cream);
    for(let s of [-1,1]){
      const y=mid+s*10.783;
      for(let j=0;j<20;j++)block(19.196-(j+.5)*.342,y,.954,.348,2.101,.118+(j+1)*.17,0xe1dfd2);
      block(10.719,y,.954,3.356,2.101,3.52,cream);
      for(let side of [-1,1]){
        const v=y+side*.993;
        rod([19.21,v,2.14],[12.36,v,5.531],.049,steel);
        for(let j=0;j<=5;j++)tube(19.186-j*1.364,v,1.106+j*.678,.037,.037,1.044,steel,5);
        rail([12.36,v],[9.133,v],5.531,steel,.049);
      }
    }
    // Tensile roof modules, double-sided membrane with a raised central boss.
    const span=5.944,depth=10.424,cx=14.538;
    for(let j=0;j<=4;j++){
      const y=mid+(j-2)*span;
      tube(9.58,y,4.351,.129,.095,5.195,steel,10);
      rod([9.58,y,7.385],[15.093,y,9.447],.079,steel,8);
      rod([9.58,y,9.342],[19.756,y,9.212],.093,steel,8);
      // Exposed lattice girders beneath the membrane.
      const rib=0x657379;
      rod([9.58,y,8.641],[19.747,y,8.641],.065,rib);
      for(let i=0;i<12;i++){
        const a=9.58+i*.847,b=a+.847;
        rod([a,y,8.64],[b,y,9.213],.033,rib);
        rod([a,y,8.64],[a,y,9.213],.033,rib);
      }
      if(j===0||j===4)tube(18.096,y,1.124,.102,.089,8.166,steel,9);
      if(j===4)continue;
      const cy=y+span/2;
      for(let i=0;i<6;i++){
        const x=9.58+i*2.033;
        rod([x,y,8.645],[x,y+span,8.645],.051,rib);
        for(let v=0;v<8;v++)rod([x,y+span*v/8,8.645],[x,y+span*(v+1)/8,9.211],.025,rib);
      }
      function node(u,v){
        const h=(1-Math.pow(Math.abs(u),.663))*(1-Math.pow(Math.abs(v),.686));
        return [cx+u*depth/2,cy+v*span/2,9.239+2.274*h+.103*(1-u*u)+.051*(1-v*v)];
      }
      for(let u=-6;u<6;u++)for(let v=-6;v<6;v++){
        const q=[node(u/6,v/6),node((u+1)/6,v/6),node((u+1)/6,(v+1)/6),node(u/6,(v+1)/6)];
        face(q,0xfffdf7);face(q.reverse(),0xece9df);
      }
      tube(cx,cy,9.162,.067,.049,2.538,steel,8);
      tube(cx,cy,11.637,.139,.075,.095,white,9);
      // The four mast heads and stays can be seen above the membrane at the 2024 celebration.
      tube(cx,cy,11.704,.064,.041,.524,steel,10);
      tube(cx,cy,12.2,.098,.091,.082,white,10);
      for(const side of [-1,1])for(const end of [-1,1]){
        const top=[cx,cy,12.149],foot=[cx+side*depth*.5,cy+end*span*.5,9.249];
        rod(top,foot,.018,steel,5);
      }
      if(j>0)rod([cx,cy-span,12.198],[cx,cy,12.198],.018,steel,6);
      for(let side of [-1,1]){
        rail([cx+side*depth*.5,y],[cx+side*depth*.5,y+span],9.213,steel,.062);
        block(cx+side*depth*.5,cy,9.017,.065,span,.215,cream);
        rod([9.55,y+(side+1)*span/2,9.193],[cx,cy,9.193],.057,steel);
      }
    }
  }
  group('田径场看台');
  westStand();
  group('田径场 · 东看台');
  eastStand();

  group('游泳池');
  const px=-5.24, py=134.39;
  block(px,py,.97,28.45,57.4,.15,0xe9dfcd);
  block(px,py,1.12,25.44,50.44,.06,0xafd8dc);
  group('游泳池 · 水面','pool');
  block(px,py,1.18,25,50,.04,0x4db4c9);
  group('游泳池 · 分道线与出发台');
  // Tiled coping, narrow stainless drain and inset access ladders.
  for(const side of [-1,1]){
    const sx=px+side*12.58;
    block(sx,py,1.18,.201,50.47,.105,0xf2ede2);
    block(px,py+side*25.134,1.182,25.46,.237,.102,0xf2ede2);
    block(sx+side*.19,py,1.134,.246,50.432,.054,0x889fa3);
    for(let i=-99;i<=99;i++){
      block(sx+.188*side,py+i*.253,1.187,.229,.026,.012,0xd5d8d2);
      if(i%2===0)block(sx,py+i*.253,1.285,.2,.012,.005,0xb0b5b3);
    }
    for(let i=-24;i<=24;i++)block(px+i*.504,py+side*25.137,1.284,.012,.218,.005,0xb0b5b3);
    for(let offset of [-18.4,18.4]){
      let yy=py+offset;
      for(let k of [-1,1]){
        let y=yy+k*.325;
        tube(sx-side*.239,y,1.224,.031,.031,.726,iron);
        tube(sx+side*.529,y,1.117,.031,.031,.833,iron);
        const pt=t=>[sx+side*(.145+.384*Math.cos(t)),y,1.95+.287*Math.sin(t)];
        for(let i=0;i<10;i++)rod(pt(i*pi/10),pt((i+1)*pi/10),.031,iron);
      }
      rail([sx-side*.24,yy-.33],[sx-side*.24,yy+.33],1.257,iron);
    }
  }
  for(let j=0;j<10;j++){
    const x=px+(j-4.5)*2.5;
    block(x,py,1.22,.18,46,.03,0x2687a8);
    for(const s of [-1,1]){
      block(x,py+23*s,1.25,1.05,.19,.03,0x2687a8);
      block(x,py+s*25.57,1.12,.4,.52,.52,white);
      block(x,py+s*25.57,1.64,.73,.78,.13,0x316e9a);
      block(x,py+s*25.57,1.614,.749,.801,.041,white);
      rail([x-.227,py+s*25.144],[x+.227,py+s*25.144],1.455,iron,.026);
      for(let w of [-.22,.22])rod([x+w,py+s*25.144,1.455],[x+w,py+s*25.542,1.655],.025,iron);
    }
    if(j===9) continue;
    const rope=j===4?0xf2d56b:(j%2?0x2269a4:white);
    for(const [at,len,c] of [[-22.5,5,red],[0,40,rope],[22.5,5,red]])
      rail([x+1.25,py+at-len/2],[x+1.25,py+at+len/2],1.31,c,.078);
    for(let k=-3;k<=3;k++) block(x+1.25,py+5*k,1.24,.18,.38,.17,white);
  }
  for(const s of [-1,1]) {
    const x=px+s*13.95;
    for(let i=0;i<=20;i++) tube(x,py-28+i*2.8,1.12,.045,.045,1.1,iron,6);
    for(const h of [1.55,2.22]) rail([x,py-28],[x,py+28],h,iron);
  }

  poolEquipment(px,py);
  trainingHall();
  group('风雨馆 · 门厅与侧门');
  const glass=0x354b5b,frame=0x9b9f99;
  // Main doors face the southern approach off the rotunda.
  function door(cx,cy,a,span,open=false){
    const u=Math.cos(a),v=Math.sin(a);
    function at(x,d,z,w,t,h,c){box(cx+u*x+v*d,cy+v*x-u*d,z,w,t,h,c,a)}
    if(open)at(0,.006,4.047,span,.217,.831,frame);
    else at(0,.006,2.56,span,.217,3.832,frame);
    at(0,.131,4.047,span-.16,.059,.653,glass);
    at(0,.236,4.431,span+.21,.584,.104,white);
    at(0,.396,.736,span+.343,.989,.146,0xc3b9aa);
    for(let side of [-1,1]){
      if(open){
        at(side*1.445,-.151,2.214,.141,.774,2.938,frame);
        at(side*1.354,.785,2.215,.096,1.36,2.894,frame);
        at(side*1.354,.785,2.215,.125,1.213,2.73,glass);
        at(side*1.254,1.295,2.099,.041,.042,.827,iron);
        for(const z of [1.716,2.488])at(side*1.273,1.295,z,.08,.047,.046,iron);
        continue;
      }
      const x=side*(span*.25-.016);
      at(x,.134,2.228,span*.48,.096,2.931,0x7a8489);
      at(x,.194,2.304,span*.48-.119,.042,2.624,glass);
      at(side*.165,.272,2.069,.039,.041,.913,iron);
      for(let z of [1.648,2.474])at(side*.165,.231,z,.04,.093,.04,iron);
      at(x,.218,2.168,span*.48-.128,.019,.075,0xb1c6cb);
    }
  }
  for(let i=-1;i<=1;i++){
    const a=i*.223;
    door(-57.34+13.031*Math.sin(a),76.76-13.031*Math.cos(a),a,2.79);
  }
  for(let y of [84.8,188.2]){
    const x=-31.768+.329*(y-68.473)/136.408;
    door(x+.332,y,pi/2,3.06,true);
    block(x+1.153,y,4.512,2.54,4.27,.205,0xe6e2d5);
    for(let k of [-1,1])rod([x+.28,y+k*1.835,5.55],[x+2.389,y+k*1.835,4.687],.032,metal);
  }
  group('篮球场 · 硅胶面层','hardcourt');
  // The eleven 90-degree dop_02110402 inserts use 15 by 28 metre courts,
  // a trapezoidal key and a 6.255 m arc. The model follows those dimensions.
  // Cut the courts out of one level wearing course. Stacking coloured boxes
  // left a 75 mm lip at every sideline, particularly visible in grazing light.
  const surrounds=[]
  const atFloor=pts=>pts.map(([x,y])=>[x,y,courtLevel])
  const rect=(x,y,w,h)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]]
  function inlay(boundary,holes,tint){
    const ring=p=>p.map(([x,y])=>new Vector2(x,y))
    const points=atFloor(boundary.concat(...holes))
    for(const tri of ShapeUtils.triangulateShape(ring(boundary),holes.map(ring)))
      face(tri.map(i=>points[i]),tint)
  }
  for(let i=0;i<courtPad.length;i++){
    const a=courtPad[i],b=courtPad[(i+1)%courtPad.length]
    face([[...a,.27],[...b,.27],[...b,courtLevel],[...a,courtLevel]],0x657d75)
  }
  function line(a,b,w=.064,c=white,z=courtLevel+.004){
    const dx=b[0]-a[0],dy=b[1]-a[1],scale=w/2/Math.hypot(dx,dy)
    const at=(p,k)=>[p[0]-dy*scale*k,p[1]+dx*scale*k,z]
    face([at(a,-1),at(b,-1),at(b,1),at(a,1)],c)
  }
  function arcLine(x,y,r,a,b,n){
    const edge=arc(x,y,r,a,b,n)
    for(let i=0;i<n;i++)line(edge[i],edge[i+1])
  }
  for(let row=0;row<3;row++) for(let col=[0,1,3][row];col<5;col++){
    const x=-185.71+17*col, y=56.653+30.5*row;
    const edge=rect(x,y,7.94,14.54),court=rect(x,y,7.5,14)
    surrounds.push(edge)
    inlay(edge,[court],0x407f82)
    const field=[]
    line([x-7.5,y],[x+7.5,y]);
    arcLine(x,y,1.8,0,2*pi,48)
    for(const s of [-1,1]){
      const end=y+14*s, free=y+8.537*s, basket=y+11.755*s
      const key=[[x-2.625,end],[x+2.625,end],[x+1.8,free],[x-1.8,free]]
      if(s===1)key.reverse()
      face(atFloor(key),0xc97b58)
      field.push([x+s*7.5,end],[x+s*2.625,end],[x+s*1.8,free],
                 [x-s*1.8,free],[x-s*2.625,end],[x-s*7.5,end])
      line([x+s*7.5,y-14],[x+s*7.5,y+14])
      line([x-7.5,end],[x+7.5,end])
      for(const j of [-1,1]){
        line([x+j*2.625,end],[x+j*1.8,free])
        line([x+j*6.25,end],[x+j*6.25,y+s*11.5])
        for(let i=1;i<=4;i++){
          const px=x+j*(2.625-i*.137),py=end-i*.91*s
          line([px,py],[px+.23*j,py],.052)
        }
      }
      line([x-1.8,free],[x+1.8,free])
      arcLine(x,free,1.8,-s*pi/2-pi/2,-s*pi/2+pi/2,24)
      for(let i=0;i<12;i++)arcLine(x,free,1.8,s*pi/2-pi/2+i*pi/12,s*pi/2-pi/2+(i+.55)*pi/12,2)
      arcLine(x,basket,6.255,-s*pi/2-1.53,-s*pi/2+1.53,52)
      // Stanchions, nets, and boards are one linked Blender mesh, placed after import.
    }
    inlay(field,[],0x588da2)
  }
  inlay(courtPad,surrounds,0x588b7b)
  group('篮球场 · 边沟和场边休息凳')
  // Follow the survey's slight skew. Keep the grates just inside the pad.
  function sideX(i,y){
    const [x0,y0]=courtPad[i],[x1,y1]=courtPad[(i+1)%courtPad.length]
    return x0+(y-y0)*(x1-x0)/(y1-y0)
  }
  for(const i of [1,3,5,7,9]){
    const a=Math.min(courtPad[i][1],courtPad[(i+1)%courtPad.length][1])+.32
    const b=Math.max(courtPad[i][1],courtPad[(i+1)%courtPad.length][1])-.32
    const at=y=>[sideX(i,y)+(i===1?-.25:.25),y]
    line(at(a),at(b),.294,0x3d4c4b,courtLevel+.002)
    const n=Math.ceil((b-a)/.8),pitch=(b-a)/n
    for(let k=0;k<n;k++){
      const y=a+(k+.5)*pitch
      line(at(y-pitch*.49),at(y+pitch*.49),.266,0x889492,courtLevel+.004)
      for(const u of [-.065,.065]){
        const slot=v=>[at(v)[0]+u,v]
        line(slot(y-pitch*.41),slot(y+pitch*.41),.035,0x384645,courtLevel+.006)
      }
    }
  }
  // CAD 4A5 and 5D2 mark the eastern strip as a fire lane. Keep it clear.
  for(const y of [50,66,87,102,115,130,147]){
    const x=sideX(1,y)-.99
    for(const k of [-1,1]){
      block(x,y+.86*k,courtLevel,.475,.126,.39,0x707c78)
      block(x,y+.86*k,courtLevel+.39,.514,.132,.038,0x495956)
    }
    for(let k=-2;k<=2;k++){
      block(x+k*.106,y,courtLevel+.428,.094,2.38,.046,k%2?0xa3704e:0x995b3d)
      for(const s of [-1,1])tube(x+k*.106,y+s*.86,courtLevel+.473,.009,.009,.003,iron,6)
    }
  }
}
