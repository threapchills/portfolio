from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1920,1080
CREAM=(244,236,220)
def tracked(draw, xy_center, text, font, track, fill):
    # draw text with letter tracking, centred on xy_center
    widths=[draw.textlength(c,font=font) for c in text]
    total=sum(widths)+track*(len(text)-1)
    x=xy_center[0]-total/2; y=xy_center[1]
    for c,w in zip(text,widths):
        draw.text((x,y),c,font=font,fill=fill,anchor='ls'); x+=w+track
    return total
def super_plate(text, out):
    f=ImageFont.truetype('fonts/cormorant-garamond-latin-500-normal.ttf',60)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(sh)
    tracked(d,(W/2,880),text,f,60*0.26,(0,0,0,255))
    sh=sh.filter(ImageFilter.GaussianBlur(14))
    # strengthen shadow
    a=sh.split()[3].point(lambda v:min(255,int(v*2.2))); sh.putalpha(a)
    im=Image.new('RGBA',(W,H),(0,0,0,0)); im.alpha_composite(sh)
    d=ImageDraw.Draw(im); tracked(d,(W/2,880),text,f,60*0.26,CREAM+(255,))
    im.save(out)
if __name__=='__main__':
    super_plate('AN EPIC DARK FANTASY','plates/s1.png')
    super_plate('HACK AND SLASH ACTION RPG','plates/s2.png')
    super_plate('SOLO-DEVELOPED IN UNREAL ENGINE','plates/s3.png')
