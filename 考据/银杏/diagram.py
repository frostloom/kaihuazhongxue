from avenue import *
from matplotlib import pyplot as plt, rcParams
from matplotlib.collections import PolyCollection, LineCollection
from matplotlib.lines import Line2D
from matplotlib.ticker import MultipleLocator
from shapely.ops import unary_union
rcParams.update({'font.family':'Microsoft YaHei','axes.unicode_minus':False})
av=json.loads((here/'avenue.json').read_text(encoding='utf8'))
t=json.loads((here.parents[1]/'工程/terrain.json').read_text(encoding='utf8'))
gr=unary_union([Polygon(p) for p in t['greens']])
assert all(gr.intersection(Polygon(av[k])).area<.001 for k in ['roadWest','roadEast'])
assert all(gr.covers(Point(p)) for k in ['median','slope','east','north'] for p in av[k])
assert all(not gr.covers(Point(p)) for p in av['west'])
assert all(not (Polygon(av['roadWest']).covers(Point(p[:2])) or Polygon(av['roadEast']).covers(Point(p[:2]))) for p in t['trees'])
for key in ['median','west','east','north','slope']:
 print(key,'points:',len(av[key]))
fig,axs=plt.subplots(2,1,figsize=(14,5.75),gridspec_kw={'hspace':.10},facecolor='#fffefa')
for i,ax in enumerate(axs):
 for key,col in [('yard','#d4d8da'),('paving','#ece8df'),('greens','#c3d7ab')]:
  ax.add_collection(PolyCollection([[sr(q) for q in p] for p in t[key]],fc=col,ec=col,lw=.3))
 buildings=json.loads((here.parent/'cad/buildings.json').read_text(encoding='utf8'))
 ax.add_collection(PolyCollection([[sr(q) for q in p['pts']] for p in buildings],fc='#c4b4a8',ec='#7d7367',lw=.6))
 for key,col in [('DLSS','#55716e'),('JMD','#897765')]:
  ax.add_collection(LineCollection([[sr(q) for q in pts] for l,t1,c,h,a,pts in rows if l==key and t1 in ['LINE','LWPOLYLINE','ARC','CIRCLE'] and h not in ['5C1','5C7','5C9','5CB','5CE']],lw=.43,colors=col,alpha=.74))
 ax.add_collection(PolyCollection([[sr(q) for q in p] for p in av['pits']],fc='#796d5b',ec='#796d5b',lw=.5))
 for key,col,fill in [('median','#a27415',False),('west','#ebac1f',True),('east','#2a635d',True),('north','#a27415',False),('slope','#3a7144',False)]:
  ax.scatter(*zip(*[sr(p) for p in av[key]]),s=26,facecolors=col if fill else 'none',edgecolors=col,lw=1.4,zorder=6)
 ax.set(xlim=((-4,176) if i==0 else (104,284)),ylim=(-14,27),aspect='equal')
 ax.set_yticks([-10,0,5,9,14,20]);ax.set_ylabel('横距 r（米）',fontsize=9)
 ax.xaxis.set_major_locator(MultipleLocator(10));ax.tick_params(labelsize=8,length=2,colors='#465461')
 ax.set_axisbelow(False);ax.grid(alpha=.15,ls='--',color='#465461')
 for q in ax.spines.values():q.set_visible(False)
 for c,r,label in ([(36,-12.5,'集成楼'),(83,-12.5,'通道'),(106,2.5,'教学楼侧 约 5 m'),(106,11.5,'宿舍侧 约 5 m'),(95,22,'宿舍方向')] if i==0 else [(220,-9,'崇化广场'),(177,6,'过街开口'),(249,22,'风雨馆方向')]):
  ax.text(c,r,label,color='#27353a',ha='center',va='center',fontsize=8)
axs[1].set_xlabel('沿线里程 s（米）       南门方向  ←                     →  风雨馆方向',fontsize=9)
fig.text(.122,.934,'开化中学   /   中央大道树池与绿岛',fontsize=15,fontweight='bold',color='#162c36')
legend=[Line2D([0],[0],marker='o',linestyle='',markerfacecolor=col if fill else 'none',markeredgecolor=col,label=label,markersize=5.5,markeredgewidth=1.4)
        for label,col,fill in [('树池中心 26','#ebac1f',True),('中央绿岛参考点 15＋3','#a27415',False),('散树符号 6','#2a635d',True),('坡地参考点 9','#3a7144',False)]]
fig.legend(handles=legend,loc='upper right',bbox_to_anchor=(.91,.98),ncol=4,frameon=False,fontsize=8.5)
fig.text(.122,.008,'总平面图 2287 线段南端为里程零点。局部坐标图旋转后以宿舍侧朝上。空心符号依据花圃标记布置，树种和冠幅由建模估算。',fontsize=8,color='#58645b')
fig.savefig(here/'中央大道.png',dpi=127,bbox_inches='tight')
