from readcad import *
from matplotlib import pyplot as plt
from matplotlib.collections import LineCollection
from matplotlib import rcParams
rcParams['font.family']='Microsoft YaHei'
fig, ax=plt.subplots(figsize=(13,13))
b=json.loads(Path('buildings.json').read_text(encoding='utf-8'))
for layer,color in [('DLSS','#b3cbcf'),('JMD','#5f6460')]:
 batch=LineCollection([p.coords[:] for l,t,c,h,a,p in linework([layer])],linewidth=.5,colors=color,zorder=3)
 ax.add_collection(batch)
for r in b:
 p=Polygon(r['pts'])
 ax.fill(*p.exterior.xy,color=plt.get_cmap('Set3')(sorted(set(i['cat'] for i in b)).index(r['cat'])),alpha=.85)
 a=p.representative_point()
 ax.text(a.x,a.y,r['name'].replace(' · ','\n') if r['cat']!='bridge' else '',fontsize=8,ha='center',va='center',color='#172833',zorder=5)
bd=Polygon([p for l,t,c,h,a,p in linework() if h=='673'][0])
ax.plot(*bd.exterior.xy,color='#ca5d22',linewidth=1.5)
ax.set(aspect='equal',xlim=(-228,267),ylim=(-248,270))
ax.set_xticks(range(-200,275,25)); ax.set_yticks(range(-225,275,25))
ax.grid(alpha=.18)
ax.set_title("浙江省开化中学  /  CAD 总平面与复原轮廓对照      单位：米",pad=10)
fig.savefig('check.png',bbox_inches='tight',dpi=120)
