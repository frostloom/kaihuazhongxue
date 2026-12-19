"""Figure in the south end of the median. Executed from markers.py in Blender."""
def sage():
 global font
 for w,d,z,h,c in [(3.13,2.20,-.048,.303,0xc8c3b9),(1.69,1.1,.255,.159,0x605f5e),(1.59,1.02,.414,.057,0xc0bbaa),(1.50,.94,.471,.05,0x494542),(1.435,.89,.521,.609,0x53585a),(1.49,.967,1.130,.051,0x676b69),(1.566,1.04,1.181,.104,0x494d50),(1.481,.946,1.285,.153,0xaaa89f)]:
  section('孔子像石基',-w*.5,w*.5,[(-d*.5,z),(.5*d,z),(.5*d,z+h),(-.5*d,z+h)],c,.011)
 font=bpy.data.fonts.load('C:/Windows/Fonts/simkai.ttf')
 for i,ch in enumerate('萬世師表'):
  letter(ch,(i-1.5)*.317,-.449,.842,.303,'gold',0xefbd54,depth=.008)
 baseZ=1.421
 stone=0xaaa79c;recess=0x79786f;pale=0xb6b2a9;dark=0x66655e;fine=0x99978e
 def grid(name,rows,c,closed=True):
  n=len(rows[0]);faces=[]
  for i in range(1,len(rows)):
   for j in range(n if closed else n-1):
    k=(j+1)%n;u=(i-1)*n;faces.append([u+j,u+k,u+n+k,u+n+j])
  if closed:faces.extend([list(range(n)),list(range(n*(len(rows)-1),n*len(rows)))])
  mesh(name,[(x,y,z+baseZ) for row in rows for x,y,z in row],faces,'statue',c)
 def loft(name,profiles,c=stone,n=32,ridges=0):
  rows=[]
  for x,y,z,w,d in profiles:
   row=[]
   for i in range(n):
    a=i*2*pi/n;t=1+ridges*(.74*sin(12*a+z*1.8)+.35*cos(17*a-z))
    row.append((x+w*t*cos(a),y+d*t*sin(a),z))
   rows.append(row)
  grid(name,rows,c)
 def ell(x,y,z,w,d,h,c=stone,n=14):
  loft('细雕',[(x,y,z+h*sin(a),w*cos(a),d*cos(a)) for a in [-1.54,-1.29,-.91,-.48,0,.48,.91,1.29,1.54]],c,n)
 def line(points,r,c=pale,n=6):
  pts=[Vector(v) for v in points]
  rr=r if isinstance(r,list) else [r]*len(pts)
  rows=[];axis=Vector((1,0,0))
  for i,p in enumerate(pts):
   v=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
   if abs(v.dot(axis))>.96:axis=Vector((0,1,0))
   axis=(axis-v*v.dot(axis)).normalized()
   side=v.cross(axis)
   rows.append([p+rr[i]*(axis*cos(j*2*pi/n)+side*sin(j*2*pi/n)) for j in range(n)])
  grid('雕纹',rows,c)
 loft('曳地衣袍',[(0,.035,0,.584,.394),(0,.04,.062,.599,.403),(0,.063,.16,.511,.351),(0,.081,.41,.464,.327),(0,.082,.83,.401,.304),(0,.059,1.26,.37,.27),(0,.023,1.68,.379,.279),(0,-.01,2.08,.473,.272),(0,-.008,2.205,.469,.244),(0,-.01,2.274,.377,.232),(0,-.015,2.349,.171,.182)],stone,64,.058)
 for s in (-1,1):
  ell(s*.187,-.248,.068,.131,.181,.075,fine)
  for j in range(3):
   x=s*(.26+j*.088)
   line([(x*.66,-.108,1.26),(x*.84,-.15,.71),(x*.96,-.16,.27),(x*1.21,-.224,.067)],[.02,.04,.05,.011],pale)
  # Broad overlapping side skirts and rolled hems.
  rows=[]
  for i in range(13):
   t=i/12;row=[]
   for j in range(18):
    v=j/17;a=-1.22+3.18*v
    r=.36+.16*t**2+.029*sin(5*a+2*t)
    row.append((s*(.054+r*cos(a)),.009+r*.712*sin(a),1.62-1.25*t+.105*t*sin(3*a)-.041*v))
   rows.append(row)
  grid('下裳',rows,pale,False);grid('内襟',[r[::-1] for r in rows],fine,False);line(rows[-1],.016)
 loft('中襟',[(0,-.226,.279,.11,.031),(0,-.232,.345,.196,.038),(0,-.223,.803,.182,.041),(0,-.238,1.4,.174,.048),(0,-.239,1.91,.212,.056)],fine)
 for s in (-1,1):
  line([(s*.16,-.254,1.94),(s*.11,-.288,1.25),(s*.109,-.269,.81),(s*.094,-.27,.39)],.016)
  # Deep sleeves descend from the wrists, turn at the hem and meet the elbows.
  line([(s*.318,.004,2.141),(s*.441,-.045,2.038),(s*.441,-.162,1.815),(s*.348,-.331,1.922),(s*.125,-.492,2.041)],[.161,.162,.164,.145,.094],stone,18)
  rows=[]
  for i in range(22):
   t=i/21;row=[]
   for j in range(15):
    v=j/14
    x=s*(.113+.266*v+.120*sin(pi*v)+.112*t+.069*sin(3*pi*t)*t)
    y=-.517+.503*v+.096*t*sin(pi*v)-.088*t**4+.03*sin(3*pi*v+t*3.)
    z=2.041-.095*v-1.363*t+.28*t*v+.058*sin(3*pi*v+t)
    row.append((x,y,z))
   rows.append(row)
  grid('宽袖',rows,stone,False);grid('袖里',[r[::-1] for r in rows],fine,False)
  for j in [0,1,13]:line([r[j] for r in rows],.019 if j==1 else .027,pale)
  line(rows[-1],.018);line(rows[0],.013)
  for k in range(4):
   line([rows[min(21,2+k*3+j//4)][j] for j in range(15)],.011,fine)
  # Draped diagonal collar, sash, ornamental borders.
  line([(s*.186,-.089,2.291),(s*.29,-.241,2.233),(s*.215,-.327,2.076),(s*.111,-.35,1.841),(s*.125,-.328,1.543),(s*.224,-.267,1.097)],[.051,.051,.052,.074,.074,.038],pale,10)
  ell(s*.126,-.508,2.019,.115,.094,.092)
  ell(s*.052,-.55,2.064,.093,.058,.074,pale)
 for j in range(5):
  line([(-.094,-.578,2.101-j*.024),(-.025,-.614,2.082-j*.024),(.061,-.601,2.071-j*.024),(.106,-.58,2.084-j*.024)],[.011,.015,.014,.007],pale if j%2 else stone)
 # Head inclines toward the clasped hands.
 ell(0,-.083,2.334,.137,.145,.196)
 loft('面部',[(0,-.245,2.272,.074,.081),(0,-.227,2.33,.133,.142),(0,-.197,2.406,.172,.183),(0,-.191,2.487,.181,.182),(0,-.172,2.568,.174,.205),(0,-.162,2.643,.15,.179),(0,-.144,2.688,.113,.132),(0,-.139,2.705,.058,.074)],pale)
 ell(0,-.084,2.55,.184,.182,.177,fine,24)
 ell(0,.032,2.685,.105,.118,.084,fine)
 for s in [-1,1]:
  ell(s*.177,-.157,2.427,.033,.046,.067)
  ell(s*.18,-.178,2.427,.017,.031,.039,recess)
  ell(s*.092,-.336,2.428,.064,.027,.049)
  line([(s*.015,-.387,2.515),(s*.06,-.387,2.535),(s*.113,-.357,2.536),(s*.143,-.31,2.504)],[.012,.019,.018,.004],fine)
  line([(s*.032,-.381,2.478),(s*.065,-.381,2.482),(s*.117,-.345,2.481)],[.005,.008,.004],dark)
  line([(s*.033,-.379,2.464),(s*.075,-.372,2.461),(s*.119,-.342,2.472)],.006)
  for k in range(5):
   line([(s*(.02+k*.024),-.303,2.642-k*.01),(s*(.121+k*.009),-.185,2.711-k*.038),(s*(.132+k*.014),-.039,2.65-k*.039),(s*.069,.068,2.589-k*.033)],.008)
  line([(s*.014,-.415,2.375),(s*.065,-.423,2.362),(s*.111,-.421,2.321),(s*.127,-.452,2.228)],[.02,.025,.019,.005],fine)
 line([(0,-.37,2.51),(0,-.388,2.452),(0,-.411,2.415),(0,-.402,2.394)],[.019,.024,.033,.021],pale,12)
 for s in [-1,1]:ell(s*.031,-.391,2.401,.019,.023,.016)
 loft('长髯',[(0,-.513,2.064,.034,.026),(0,-.462,2.138,.115,.06),(0,-.398,2.24,.138,.064),(0,-.343,2.321,.142,.061),(0,-.307,2.36,.12,.043)],fine,30,.041)
 for j in range(-7,8):
  x=j*.017
  line([(x,-.402+.033*abs(j)/7,2.342),(x*.98,-.452,2.254),(x*.89+.01,-.51,2.171),(x*.75-.014,-.546,2.089+abs(j)*.007)],[.009,.013,.011,.002],stone if j%3 else pale)
sage()
