import cv2, numpy as np, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Image.MAX_IMAGE_PIXELS=None
W,H,FPS,D=1920,1080,30,4.2
BAR=132
S='/mnt/user-data/uploads/portfolio/portfolio/SevenSerpents/'
src=[f for f in os.listdir(S) if 'red_dragon' in f][0]
im=Image.open(S+src).convert('RGB')           # 5376x3584
band_h=int(im.width*(H-2*BAR)/W)              # picture area aspect
top=int(im.height*0.035)
band=im.crop((0,top,im.width,top+band_h)).resize((2496,int(2496*(H-2*BAR)/W)),Image.LANCZOS)
bg=cv2.cvtColor(np.asarray(band),cv2.COLOR_RGB2BGR)
PH=H-2*BAR
def ease(x): x=max(0,min(1,x)); return 1-(1-x)**3
def lerp(a,b,x): return a+(b-a)*x
fT=ImageFont.truetype('fonts/cormorant-garamond-latin-500-normal.ttf',124)
fC=ImageFont.truetype('fonts/space-grotesk-latin-500-normal.ttf',25)
CREAM=(244,236,220); COPPER=(196,128,62)
def tracked(d,cx,y,text,font,track,fill):
    ws=[d.textlength(c,font=font) for c in text]; tot=sum(ws)+track*(len(text)-1); x=cx-tot/2
    for c,w in zip(text,ws): d.text((x,y),c,font=font,fill=fill,anchor='ls'); x+=w+track
    return tot
# static dark veil behind the title for legibility
veil=np.zeros((H,W),np.float32); yy=np.arange(H)[:,None]
veil[:]=np.exp(-((yy-540)/210.0)**2)*0.55
def frame(t):
    z=1.0+0.07*t/D
    M=cv2.getRotationMatrix2D((bg.shape[1]/2,bg.shape[0]/2),0,z*W/2400*1.0)
    M[0,2]+=W/2-bg.shape[1]/2; M[1,2]+=PH/2-bg.shape[0]/2
    pic=cv2.warpAffine(bg,M,(W,PH),flags=cv2.INTER_LINEAR)
    k=ease(t/0.9)*0.5                       # painting brightness
    if t>D-0.55: k*=max(0,(D-t)/0.55)
    f=np.zeros((H,W,3),np.uint8)
    f[BAR:BAR+PH]=cv2.convertScaleAbs(pic,alpha=k)
    f=(f.astype(np.float32)*(1-veil[...,None]*min(1,t/0.9))).astype(np.uint8)
    img=Image.fromarray(cv2.cvtColor(f,cv2.COLOR_BGR2RGB)).convert('RGBA')
    ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
    out=1.0 if t<D-0.55 else max(0,(D-t)/0.55)
    a=ease((t-0.35)/0.9)*out
    tr=lerp(0.46,0.27,ease((t-0.35)/1.6))*124
    if a>0:
        sh=Image.new('RGBA',(W,H),(0,0,0,0)); ds=ImageDraw.Draw(sh)
        tracked(ds,W/2,566,'SEVEN SERPENTS',fT,tr,(0,0,0,int(255*a)))
        ov.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16)))
        tracked(d,W/2,566,'SEVEN SERPENTS',fT,tr,CREAM+(int(255*a),))
    r=ease((t-0.9)/0.8)*out
    if r>0:
        half=250*r; d.line([(W/2-half,612),(W/2+half,612)],fill=COPPER+(int(255*out),),width=2)
    c=ease((t-1.4)/0.7)*out
    if c>0: tracked(d,W/2,668,'A GAME BY MIKE WHYLE',fC,25*0.36,CREAM+(int(215*c),))
    img.alpha_composite(ov)
    return np.asarray(img.convert('RGB'))
if len(sys.argv)>1 and sys.argv[1]=='test':
    for t in (0.6,1.2,2.4): Image.fromarray(frame(t)).save(f'chk/title_{t}.jpg',quality=88)
    sys.exit()
tmp='out/k_title.tmp.mp4'
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf',sys.argv[2] if len(sys.argv)>2 else '24','-preset','medium','-pix_fmt','yuv420p','-r','30','-video_track_timescale','15360','-an','-movflags','+faststart',tmp],stdin=subprocess.PIPE)
for i in range(int(D*FPS)): p.stdin.write(frame(i/FPS).tobytes())
p.stdin.close()
if p.wait()==0: os.replace(tmp,'out/k_title.mp4'); print('ok title')
