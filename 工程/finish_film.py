"""Dissolve native Blender frames, title, score, and encode the H.264 master."""
from pathlib import Path
import os,shutil,subprocess
from functools import lru_cache
import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from journey import FRAMES,FPS,LAP,shots,order,chapters,label as shot_label
from score import write_mix

ROOT=Path(__file__).resolve().parents[1]
work=ROOT/'考据/过程截图'
src=work/'v10影片'
dest=ROOT/'开化中学·清水湾的风.mp4'
ffmpeg=os.getenv('FFMPEG') or shutil.which('ffmpeg')
if not ffmpeg:
    from imageio_ffmpeg import get_ffmpeg_exe
    ffmpeg=get_ffmpeg_exe()
fonts=Path(os.getenv('WINDIR','C:/Windows'))/'Fonts'
book=os.getenv('CAMPUS_TITLE_FONT',str(fonts/'STKAITI.TTF'))
sans=os.getenv('CAMPUS_TEXT_FONT',str(fonts/'msyh.ttc'))
count=len(order)*(FRAMES-LAP)+LAP
W,H=1920,1080
audio=work/'清水湾的风.wav'
def ease(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
def read(n,i):
    path=src/('%02d_%03d.jpg'%(n,i))
    frame=cv2.imdecode(np.fromfile(path,np.uint8),cv2.IMREAD_COLOR)
    if frame is None or frame.shape!=(H,W,3):raise ValueError(path)
    return frame
def text(draw,label,x,y,font,gap,colour):
    for c in label:
        draw.text((x,y),c,fill=colour,font=font,anchor='lm')
        x+=draw.textlength(c,font=font)+gap
def spaced_width(font,label,spacing):
    return sum(font.getlength(c) for c in label)+spacing*(len(label)-1)
@lru_cache(None)
def caption(n):
    # Text and linework live on separate transparent title cards, rendered at double scale.
    mask=Image.new('RGBA',(W*2,460))
    d=ImageDraw.Draw(mask)
    white=(255,254,247,255)
    gold=(246,209,136,255)
    if n==1 or n==18:
        label='浙江省开化中学' if n==1 else '崇理尚文　厚德砺学'
        sub='清水湾的风    ·    金秋' if n==1 else '浙江省开化中学    /    清水湾的风'
        f=ImageFont.truetype(book,206 if n==1 else 165)
        small=ImageFont.truetype(sans,42)
        width=spaced_width(f,label,26)
        text(d,label,W-width/2,138,f,26,white)
        d.line((W-96,282,W+96,282),fill=gold,width=5)
        text(d,sub,W-spaced_width(small,sub,12)/2,355,small,12,white)
        y=413
    else:
        label=shot_label(n)
        f=ImageFont.truetype(book,113)
        d.line((198,214,198,310),fill=gold,width=6)
        text(d,label,241,261,f,10,white)
        y=808
    v=np.asarray(mask.resize((W,230),Image.Resampling.LANCZOS))
    return y,v[:,:,2::-1].astype('f'),v[:,:,3:4].astype('f')/255
def title(frame,n,i):
    a=ease((i-11)/21)*ease((FRAMES-i-12)/21)
    if a<.001:return
    y,rgb,alpha=caption(n)
    main=n in (1,18)
    if main:
        frame[:]=cv2.convertScaleAbs(frame,alpha=1-.34*a)
    else:
        ramp=np.linspace(0,1,320,dtype='f')[:,None]
        falloff=np.minimum(1,np.maximum(0,1.32-np.arange(930)/690)).astype('f')[None,:]
        frame[-320:,:930]=(frame[-320:,:930]*(1-.53*a*(ramp*falloff)[:,:,None])).astype('uint8')
    roi=frame[y:y+230]
    opacity=alpha*a
    roi[:]=(roi*(1-opacity)+rgb*opacity).astype('uint8')
    if n==18:
        credit=frame[995:1040,90:780]
        text_layer=credit.copy()
        cv2.putText(text_layer,'3D  /  KAIHUA      Map data (c) OpenStreetMap contributors',(16,26),
                    cv2.FONT_HERSHEY_SIMPLEX,.48,(198,198,198),1,cv2.LINE_AA)
        cv2.addWeighted(text_layer,a,credit,1-a,0.,dst=credit)

def main():
    cv2.setNumThreads(4)
    for n in order:
        assert all((src/('%02d_%03d.jpg'%(n,i))).is_file() for i in range(FRAMES)),n
    write_mix(count/FPS,audio)
    # Also expose the same chapter marks in players that support MP4 navigation.
    marks=chapters()
    lines=[';FFMETADATA1']
    for i,ch in enumerate(marks):
        end=marks[i+1]['start'] if i+1<len(marks) else count/FPS
        lines.extend(['[CHAPTER]','TIMEBASE=1/1000','START='+str(round(ch['start']*1000)),
                      'END='+str(round(end*1000)),'title='+ch['name']])
    index=work/'金秋章节.txt'
    index.write_text('\n'.join(lines)+'\n',encoding='utf8',newline='\n')
    out=work/'film_master.mp4'
    cmd=[ffmpeg,'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24',
         '-video_size','1920x1080','-framerate',str(FPS),'-i','-','-i',str(audio),
         '-f','ffmetadata','-i',str(index),'-map','0:v','-map','1:a','-map_chapters','2',
         '-vf','eq=contrast=1.035:saturation=1.05:brightness=0.003,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
         '-c:v','libx264','-preset','medium','-threads','8','-crf','17','-maxrate','6510k','-bufsize','10M',
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k',
         '-movflags','+faststart','-metadata','title=清水湾的风 · 金秋 · 浙江省开化中学',str(out)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        for t in range(count):
            k=min(t//(FRAMES-LAP),len(order)-1)
            n=order[k];i=t-k*(FRAMES-LAP)
            f=read(n,i)
            # Include captions and shadow ramps in both sides of the dissolve.
            title(f,n,i)
            if i<LAP and k:
                a=ease((i+1)/(LAP+1))
                prev=read(order[k-1],FRAMES-LAP+i)
                title(prev,order[k-1],FRAMES-LAP+i)
                f=cv2.addWeighted(prev,1-a,f,a,0.)
            if i==0:print('Sequence',k+1,shots[n-1][0],flush=True)
            if t<18 or count-1-t<25:
                f=cv2.convertScaleAbs(f,alpha=ease(t/18)*ease((count-1-t)/25))
            encoder.stdin.write(f.tobytes())
        encoder.stdin.close()
        if encoder.wait():raise RuntimeError('FFmpeg encode failed')
    check=cv2.VideoCapture(str(out))
    assert round(check.get(cv2.CAP_PROP_FRAME_COUNT))==count
    assert round(check.get(cv2.CAP_PROP_FPS))==FPS
    check.release()
    out.replace(dest)
    print(dest,count,count/FPS,dest.stat().st_size,flush=True)
if __name__=='__main__':main()
