from readcad import *
import matplotlib.pyplot as plt,matplotlib
from matplotlib.ticker import MultipleLocator
matplotlib.rcParams['font.family']='Microsoft YaHei'
def plot(n,bb,grid=10,hs=False):
 x0,y0,x1,y1=bb
 fig,ax=plt.subplots(figsize=(15,(y1-y0)/(x1-x0)*15))
 for l,t,c,h,a,p in linework():
  if l not in ('JMD','DLSS','0'): continue
  if not (p.bounds[2]>x0 and p.bounds[0]<x1 and p.bounds[3]>y0 and p.bounds[1]<y1):continue
  col=('#99bcbb' if l=='DLSS' else '#935bad' if l=='0' else '#18315e' if a=='Continuous' else '#dc592e')
  ax.plot(*p.xy,color=col,linewidth=(1.2 if l=='JMD' else .5),zorder=3 if l=='JMD' else 1)
  if hs and l=='JMD' and p.length>7:
   pos=p.interpolate(.5,normalized=True)
   ax.text(pos.x,pos.y,h,fontsize=6,ha='center',va='center',color='red',clip_on=True)
 for l,t,c,h,a,pts in rows:
  if l not in ('JMD','DIM_ELEV') or t not in ('TEXT','MTEXT') or not (x0<pts[0][0]<x1 and y0<pts[0][1]<y1): continue
  if len(a)<17 and a not in ('砼','砖','棚'): ax.text(*pts[0],a,fontsize=7,color=('#683e03' if l=='JMD' else 'green'),clip_on=True)
 ax.set(aspect='equal',xlim=(x0,x1),ylim=(y0,y1))
 ax.xaxis.set_major_locator(MultipleLocator(grid));ax.yaxis.set_major_locator(MultipleLocator(grid));ax.grid(True,alpha=.24)
 plt.savefig(n+'.png',dpi=120,bbox_inches='tight');plt.close(fig)
plot('overview',(-215,-250,265,270),20)
plot('school',(-110,-210,145,-10),10,True)
plot('dorms',(30,-152,250,45),10,True)
plot('west',(-200,-170,-40,67),10,True)
plot('sport',(-115,25,39,214),10,True)
