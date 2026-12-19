from pathlib import Path
import json
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
from shapely.geometry import Polygon
root=Path(__file__).resolve().parent
texts='崇理尚文厚德砺学中共浙江省开化中学总支部委员会卫生保健室沙孟海题核心状元亭浙江省杭州第二中学教育集团开化中学党的教育方针建设者和接班人结合，培养德智体美劳全面发展的社会主义为人民服务必须与生产劳动和社会实践教育必须为社会主义现代化建设服务社会主义价值观富强民主文明和谐自由平等公正法治爱国敬业诚信友善图书馆阅览室'
def glyph(c,face='simhei.ttf'):
 polys=TextPath((0,0),c,size=100,prop=FontProperties(fname='C:/Windows/Fonts/'+face)).to_polygons()
 part=Polygon()
 for p in polys:
  if len(p)>=3:part=part.symmetric_difference(Polygon(p).buffer(0))
 part=part.simplify(.39,preserve_topology=True)
 def coords(ring):
  return [[round(x/100-.5,4),round(y/100-.39,4)] for x,y in list(ring.coords)[:-1]]
 return [[coords(p.exterior),*[coords(q) for q in p.interiors]] for p in (part.geoms if hasattr(part,'geoms') else [part]) if p.area>.01]
(root/'titles.json').write_text(json.dumps({c:glyph(c) for c in sorted(set(texts))},ensure_ascii=False,separators=(',',':')),encoding='utf8')
(root/'calligraphy.json').write_text(json.dumps({c:glyph(c,'STXINGKA.TTF') for c in sorted(set('浙江省杭州第二中学教育集团开化中学沙孟海题今天我以开中为荣明天开中以我为荣'))},ensure_ascii=False,separators=(',',':')),encoding='utf8')
