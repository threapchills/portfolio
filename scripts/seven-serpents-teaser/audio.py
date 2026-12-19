import subprocess, sys, os
sys.path.insert(0,'.')
from edl import SCENES
os.makedirs('aud',exist_ok=True)
parts=[]
for n,s,i,d,x in SCENES:
    out=f'aud/{n}.wav'
    has=subprocess.run(['ffprobe','-v','error','-select_streams','a','-show_entries','stream=index','-of','csv=p=0',s],capture_output=True,text=True).stdout.strip()
    fi=x.get('fadein',0.04); fo=x.get('fadeout',0.04)
    if has:
        cmd=['ffmpeg','-v','error','-y','-ss',str(i),'-t',str(d),'-i',s,'-vn','-af',f'aresample=48000,apad=whole_dur={d},atrim=0:{d},afade=t=in:st=0:d={fi},afade=t=out:st={d-fo}:d={fo}','-ac','2','-c:a','pcm_s16le',out]
    else:
        cmd=['ffmpeg','-v','error','-y','-f','lavfi','-t',str(d),'-i','anullsrc=r=48000:cl=stereo','-c:a','pcm_s16le',out]
    subprocess.run(cmd,check=True); parts.append(out)
    v=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',out,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    mv=[l.split(': ')[1] for l in v.splitlines() if 'mean_volume' in l or 'max_volume' in l]
    print(f'{n:10s} {d:4.1f}s  audio={"yes" if has else "none"}  mean/max {mv}')
open('alist.txt','w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','alist.txt','-af','apad=whole_dur=29.4','-c:a','pcm_s16le','native.wav'],check=True)
