import subprocess, sys, os
sys.path.insert(0,'.')
from edl import SCENES
ENC=['-c:v','libx264','-crf','24','-preset','medium','-pix_fmt','yuv420p','-r','30','-video_track_timescale','15360','-an','-movflags','+faststart']
BAR=132
SUPERS={'b_swamp':'plates/s1.png','c_stilts':'plates/s2.png','d_isle':'plates/s3.png'}
def chain(d,x):
    f=['fps=30','scale=1920:1080:force_original_aspect_ratio=increase','crop=1920:1080']
    if x.get('push'):
        p=x['push']
        f+=[f"scale=w='2*trunc(960*(1+{p}*t/{d}))':h='2*trunc(540*(1+{p}*t/{d}))':eval=frame:flags=bicubic",'crop=1920:1080']
    if x.get('shake'):
        f+=['scale=2016:1134',"crop=1920:1080:x='48+34*sin(53*t)*exp(-2.2*t)':y='27+24*sin(41*t+1)*exp(-2.2*t)'"]
    if x.get('shift'): f+=[f"crop=1920:{1080-x['shift']}:0:0",f"pad=1920:1080:0:{x['shift']}"]
    f+=['eq=contrast=1.08:saturation=1.07:gamma=0.97','vignette=angle=PI/5.6']
    if x.get('fadein'): f.append(f"fade=t=in:st=0:d={x['fadein']}")
    if x.get('flash'): f.append(f"fade=t=in:st=0:d={x['flash']}:color=white")
    if x.get('fadeout'): f.append(f"fade=t=out:st={d-x['fadeout']}:d={x['fadeout']}")
    f+=[f'drawbox=0:0:1920:{BAR}:black:fill',f'drawbox=0:{1080-BAR}:1920:{BAR}:black:fill']
    return ','.join(f)
only=sys.argv[1:]
for n,s,i,d,x in SCENES:
    if only and n not in only: continue
    tmp=f'out/{n}.tmp.mp4'; fin=f'out/{n}.mp4'
    cmd=['ffmpeg','-v','error','-y','-ss',str(i),'-t',str(d+0.2),'-i',s]
    if n in SUPERS:
        cmd+=['-framerate','30','-i',SUPERS[n]]
        fc=f"[0:v]{chain(d,x)}[v];[1:v]format=rgba,loop=-1:1,fade=t=in:st=0.3:d=0.45:alpha=1,fade=t=out:st={d-0.5}:d=0.4:alpha=1[t];[v][t]overlay=0:0[o]"
        cmd+=['-filter_complex',fc,'-map','[o]']
    else:
        cmd+=['-vf',chain(d,x)]
    cmd+=['-t',str(d)]+ENC+[tmp]
    r=subprocess.run(cmd)
    if r.returncode==0: os.replace(tmp,fin); print('ok',n,os.path.getsize(fin)//1024,'KB',flush=True)
    else: print('FAILED',n); sys.exit(1)
