"""Dissolve Blender or Unreal frames with identical chapter timing and score."""
from pathlib import Path
import os,shutil,subprocess,argparse
from functools import lru_cache
import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from journey import FRAMES,FPS,LAP,order,chapters,label as shot_label
from score import write_mix

ROOT=Path(__file__).resolve().parents[1]
work=ROOT/'考据/过程截图'
ffmpeg=os.getenv('FFMPEG') or shutil.which('ffmpeg')
if not ffmpeg:
    from imageio_ffmpeg import get_ffmpeg_exe
    ffmpeg=get_ffmpeg_exe()
fonts=Path(os.getenv('WINDIR','C:/Windows'))/'Fonts'
book=os.getenv('CAMPUS_TITLE_FONT',str(fonts/'STKAITI.TTF'))
count=len(order)*(FRAMES-LAP)+LAP
W,H=1920,1080
audio=work/'清水湾的风.wav'
def ease(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
def read(path):
    frame=cv2.imdecode(np.fromfile(path,np.uint8),cv2.IMREAD_COLOR)
    if frame is None or frame.shape!=(H,W,3):raise ValueError(path)
    return frame
def text(draw,label,x,y,font,gap,colour):
    for c in label:
        draw.text((x,y),c,fill=colour,font=font,anchor='lm')
        x+=draw.textlength(c,font=font)+gap
@lru_cache(None)
def caption(n):
    # Only a small location caption, including on the first and last shots.
    mask=Image.new('RGBA',(W*2,460))
    d=ImageDraw.Draw(mask)
    white=(255,254,247,255)
    gold=(246,209,136,255)
    f=ImageFont.truetype(book,113)
    d.line((198,214,198,310),fill=gold,width=6)
    text(d,shot_label(n),241,261,f,10,white)
    v=np.asarray(mask.resize((W,230),Image.Resampling.LANCZOS))
    return v[:,:,2::-1].astype('f'),v[:,:,3:4].astype('f')/255
def title(frame,n,i):
    a=ease((i-11)/21)*ease((FRAMES-i-12)/21)
    if a<.001:return
    rgb,alpha=caption(n)
    ramp=np.linspace(0,1,320,dtype='f')[:,None]
    falloff=np.minimum(1,np.maximum(0,1.32-np.arange(930)/690)).astype('f')[None,:]
    frame[-320:,:930]=(frame[-320:,:930]*(1-.53*a*(ramp*falloff)[:,:,None])).astype('uint8')
    roi=frame[808:1038]
    opacity=alpha*a
    roi[:]=(roi*(1-opacity)+rgb*opacity).astype('uint8')

def main(unreal_frames=None):
    cv2.setNumThreads(4)
    suffix='·UE5' if unreal_frames else ''
    dest=ROOT/f'开化中学·清水湾的风{suffix}.mp4'
    def source(n,i):
        if unreal_frames:
            return unreal_frames/f'KH_{order.index(n)*FRAMES+i:04d}.png'
        return work/'v10影片'/f'{n:02d}_{i:03d}.jpg'
    for n in order:
        assert all(source(n,i).is_file() for i in range(FRAMES)),n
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
    out=work/f'film_master{suffix}.mp4'
    cmd=[ffmpeg,'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24',
         '-video_size','1920x1080','-framerate',str(FPS),'-i','-','-i',str(audio),
         '-f','ffmetadata','-i',str(index),'-map','0:v','-map','1:a','-map_chapters','2',
         '-vf','eq=contrast=1.035:saturation=1.05:brightness=0.003,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
         '-c:v','libx264','-preset','medium','-threads','8','-crf','17','-maxrate','13000k','-bufsize','20M',
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k',
         '-movflags','+faststart','-metadata','comment=Map data © OpenStreetMap contributors, https://www.openstreetmap.org/copyright',str(out)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        for t in range(count):
            k=min(t//(FRAMES-LAP),len(order)-1)
            n=order[k];i=t-k*(FRAMES-LAP)
            f=read(source(n,i))
            # Include captions and shadow ramps in both sides of the dissolve.
            title(f,n,i)
            if i<LAP and k:
                a=ease((i+1)/(LAP+1))
                prev=read(source(order[k-1],FRAMES-LAP+i))
                title(prev,order[k-1],FRAMES-LAP+i)
                f=cv2.addWeighted(prev,1-a,f,a,0.)
            if i==0:print('Sequence',k+1,shot_label(n),flush=True)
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
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--unreal-frames',type=Path,help='UE Movie Render Queue PNG directory')
    main(parser.parse_args().unreal_frames)
