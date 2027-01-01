"""Check every rendered PNG and decode the distribution master. Archive the twelve clean stills."""
from pathlib import Path
import sys,cv2,numpy as np,os,subprocess,shutil,json
root=Path(__file__).resolve().parents[1]
repo=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root.parent
sys.path.insert(0,str(repo/'工程'))
from journey import chapters,FRAMES,FPS,LAP
names='南门 孔子像 银杏大道 致远楼 二层外廊 笃志楼北梯 广场南缘 崇文馆 田径场 游泳池 大道布告栏 食堂西门'.split()
marks=chapters()
assert [c['name'] for c in marks]==names
movie=repo/'开化中学·清水湾的风·UE5.mp4'
samples=[66,61,35,32,23,60,65,45,28,82,63,30]
out=root/'Proofs'/'Originals'
out.mkdir(parents=True,exist_ok=True)
def small(img):
    assert img.shape[:2]==(1080,1920)
    return cv2.resize(img[:770],(164,64),interpolation=cv2.INTER_AREA).astype('f')
def src(i):return root/'Saved'/'Frames'/f'KH_{i:04d}.png'
prev=None
diff=[]
record=[]
for j,name in enumerate(names):
    prev=None
    for f in range(FRAMES):
        i=j*FRAMES+f
        x=small(cv2.imdecode(np.fromfile(src(i),np.uint8),cv2.IMREAD_COLOR))
        assert 15<x.mean()<246,i
        if prev is not None:diff.append(abs(x-prev).mean())
        prev=x
    shutil.copyfile(src(j*FRAMES+samples[j]),out/f'{j+1:02}_{name}.png')
    record.append([name,round(float(min(diff[-119:])),3),round(float(max(diff[-119:])),3)])
    print(record[-1],flush=True)
assert min(diff)>0
cap=cv2.VideoCapture(str(movie))
assert cap.get(cv2.CAP_PROP_FPS)==FPS
prev=None
errors=[]
for i in range(1220):
    ok,frame=cap.read()
    assert ok,i
    x=small(frame)
    if prev is not None:assert abs(x-prev).mean()>.01,i
    if 25<=i%100<82:
        idx=(i//100)*FRAMES+i%100
        if idx<1440 and i%10==0:
            exp=small(cv2.imdecode(np.fromfile(src(idx),np.uint8),cv2.IMREAD_COLOR))
            errors.append(float(abs(x-exp).mean()))
    prev=x
assert not cap.read()[0]
assert max(errors)<12,max(errors)
cap.release()
proc=subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-hide_banner','-i',str(movie),'-vn','-af','volumedetect','-f','null','-'],stderr=subprocess.PIPE,check=True)
s=proc.stderr.decode('utf8',errors='replace')
meta=s.partition('Stream mapping:')[0]
assert meta.count('Chapter #')==12 and '48000 Hz, stereo' in meta
for j,item in enumerate(marks):
    segment=meta.split('Chapter #')[j+1]
    assert item['name'] in segment and f"start {item['start']:.6f}," in segment
print('Verified 1440 UE originals, 1220 movie frames, 12 matched cuts. Mean brightness error upper bound',max(errors),[l for l in s.splitlines() if 'volume:' in l])
