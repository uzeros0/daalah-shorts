import sys,math,random,subprocess,numpy as np,soundfile as sf
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont,ImageFilter
SID=int(sys.argv[1]); FPS=30; W,H=1080,1920
# caption lines per narration line; *word* = highlight
CAP=[["비행기 창문의","*작은 구멍*, 보셨나요?"],["고장이 아니라","*일부러* 뚫은 구멍"],["비행기 창문은","보통 *세 겹*"],["구멍은","*가운데 창*에만!"],
["높이 올라가면","바깥 *기압이 뚝*"],["압력은","*바깥 창*이 버텨요"],["가운데 창은","만약을 위한 *예비용*"],["습기를 내보내","*김 서림*도 줄여요"],["다음에 창가에 앉으면","*꼭 찾아보세요*"]]
sr=44100; parts=[np.zeros(int(.15*sr),np.float32)]; T=[]; t=.15
for i in range(9):
    x,_=sf.read(f'work/v{SID}_{i}.wav',dtype='float32')
    nz=np.where(np.abs(x)>.01)[0]; x=x[max(0,nz[0]-1500):nz[-1]+4000]
    gap=np.zeros(int(.22*sr),np.float32); parts+=[x,gap]; T.append(t); t+=(len(x)+len(gap))/sr
T.append(t+.5); DUR=t+.5; N=int(DUR*FPS)
F=lambda s:ImageFont.truetype('dl/fonts/bh.ttf',s)
def Fn(s):
    f=ImageFont.truetype('dl/fonts/noto.ttf',s); f.set_variation_by_axes([700]); return f
CF,LF,SF=F(104),Fn(42),Fn(28)
YEL=(255,214,64)
def ease(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def grad(w,h,a,b):
    k=np.linspace(0,1,h)[:,None,None]; return Image.fromarray(np.broadcast_to((np.array(a)*(1-k)+np.array(b)*k),(h,w,3)).astype('uint8'))
S=2
def front():
    random.seed(4)
    sky=grad(3000,3840,(38,104,196),(190,224,248)); c=Image.new('L',sky.size,0); d=ImageDraw.Draw(c)
    for _ in range(26):
        x,y=random.randint(0,3000),random.randint(1950,2900)
        for _ in range(9):
            r=random.randint(50,150); xx=x+random.randint(-230,230); yy=y+random.randint(-40,40); d.ellipse((xx-r,yy-r*.6,xx+r,yy+r*.6),fill=random.randint(150,235))
    sky.paste((255,255,255),(0,0),c.filter(ImageFilter.GaussianBlur(22)))
    wall=grad(W*S,H*S,(226,229,235),(196,201,211)).convert('RGBA'); d=ImageDraw.Draw(wall)
    box=lambda m:((250-m)*S,(640-m)*S,(830+m)*S,(1480+m)*S)
    sh=Image.new('RGBA',wall.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle(box(62),radius=310*S,fill=(50,60,80,120)); wall.alpha_composite(sh.filter(ImageFilter.GaussianBlur(30)))
    d.rounded_rectangle(box(52),radius=310*S,fill=(243,245,248)); d.rounded_rectangle(box(26),radius=290*S,fill=(212,217,226)); d.rounded_rectangle(box(12),radius=280*S,fill=(170,177,190))
    m=Image.new('L',wall.size,255); ImageDraw.Draw(m).rounded_rectangle(box(0),radius=270*S,fill=0)
    wall.putalpha(m)
    g=Image.new('RGBA',wall.size,(0,0,0,0)); gd=ImageDraw.Draw(g)
    gd.polygon([(360*S,640*S),(470*S,640*S),(250*S,1200*S),(250*S,960*S)],fill=(255,255,255,34))
    hx,hy=540*S,1390*S
    gd.ellipse((hx-26,hy-26,hx+26,hy+26),fill=(255,255,255,150)); gd.ellipse((hx-18,hy-18,hx+18,hy+18),fill=(28,44,72,255))
    g.alpha_composite(wall); return sky,g
SKY,WIN=front()
def frontframe(t,z,fog):
    cx,cy=540,1390; w,h=W/z,H/z
    x0=(cx-w/2)*(1 if z<=1 else 1); y0=min(max(cy-h*(1390/1920+(.52-1390/1920)*ease((z-1)/1.6)),0),H-h); x0=min(max(x0,0),W-w)
    b=(int(x0*S),int(y0*S),int((x0+w)*S),int((y0+h)*S)); off=int(t*14)
    im=SKY.crop((b[0]+off,b[1],b[2]+off,b[3])).resize((W,H),Image.BILINEAR)
    px,py=(cx-x0)*z,(cy-y0)*z
    if fog is not None:
        f=Image.new('L',(W//4,H//4),205); r=(20+fog*1150)/4; ImageDraw.Draw(f).ellipse((px/4-r,py/4-r,px/4+r,py/4+r),fill=0)
        im.paste((232,238,244),(0,0),f.filter(ImageFilter.GaussianBlur(14)).resize((W,H)))
    im=im.convert('RGBA'); im.alpha_composite(WIN.crop(b).resize((W,H),Image.BILINEAR)); return im,px,py
random.seed(9); P=[(random.random(),random.random(),random.random()) for _ in range(70)]
X={'in':(300,322),'mid':(500,534),'out':(740,790)}; Y0,Y1,HY=690,1480,1290
def side(t,k,lt):
    d2=Image.new('RGBA',(W,H),(255,236,212,255)); im=d2
    high=1 if k>4 else ease(lt/1.6) if k==4 else 0
    a=np.array((120,186,236))*(1-high)+np.array((22,40,92))*high
    im.paste(tuple(int(v) for v in a),(790,0,W,H)); im.paste((214,232,244),(322,0,790,H))
    d=ImageDraw.Draw(im,'RGBA')
    for (a_,b_,c_) in P:   # air molecules: dense in cabin/gap, thin outside
        x=(a_*300+10*math.sin(t*2+c_*9)); y=(b_*H+t*30*(c_-.5))%H; d.ellipse((x-7,y-7,x+7,y+7),fill=(233,140,70,150))
        x=555+a_*165; d.ellipse((x-6,y-6,x+6,y+6),fill=(233,140,70,130))
        x=340+a_*145; d.ellipse((x-6,y-6,x+6,y+6),fill=(233,140,70,130))
        if c_>high*.8: x=810+a_*260; d.ellipse((x-6,y-6,x+6,y+6),fill=(255,255,255,120))
    hl={2:('in','mid','out'),3:('mid',),4:(),5:('out',),6:('mid',)}[k]
    for n,(a_,b_) in X.items():
        on=n in hl; 
        if k==2: on=lt>.5+.45*('in','mid','out').index(n)
        d.rectangle((a_,0,b_,H),fill=(255,214,64,255) if on else (126,164,196,255)); d.rectangle((a_,0,a_+5,H),fill=(255,255,255,130))
    a_,b_=X['mid']; d.rectangle((a_,HY-24,b_,HY+24),fill=(214,232,244,255))
    if k>=3:
        if k==3:
            r=62+8*math.sin(t*7); c=(517,HY); d.ellipse((c[0]-r,c[1]-r,c[0]+r,c[1]+r),outline=(235,64,52,255),width=9)
        else:
            for j in range(6):
                u=(t*.7+j/6)%1; x=400+u*240; al=int(255*math.sin(u*math.pi)); d.ellipse((x-9,HY-9,x+9,HY+9),fill=(226,88,34,al))
    if k in(5,6):
        for y in(850,1010,1170):
            s=10*math.sin(t*6); d.line((590+s,y,695+s,y),fill=(226,60,44,255),width=16); d.polygon([(690+s,y-30),(732+s,y),(690+s,y+30)],fill=(226,60,44,255))
    def lab(x,y,s,bg=(24,34,56,235),fg='white'):
        w=d.textlength(s,font=LF); d.rounded_rectangle((x-w/2-20,y-34,x+w/2+20,y+34),radius=18,fill=bg); d.text((x,y),s,font=LF,fill=fg,anchor='mm')
    lab(150,770,'객실'); lab(925,770,'하늘')
    if k>=2: lab(250,1480,'안쪽 창'); lab(517,1400 if k!=3 else 1480,'가운데 창'); lab(800,1480,'바깥 창')
    return im
def caption(im,k,lt):
    d=ImageDraw.Draw(im,'RGBA'); s=.86+.14*ease(lt/.16); f=F(int(104*s)); y=300
    fit=min(1,960/max(d.textlength(l.replace('*',''),font=CF) for l in CAP[k])); f=F(int(104*s*fit))
    for l in CAP[k]:
        seg=l.split('*'); w=sum(d.textlength(q,font=f) for q in seg); x=540-w/2
        for j,q in enumerate(seg):
            if q: d.text((x,y),q,font=f,fill=YEL if j%2 else 'white',stroke_width=11,stroke_fill=(16,22,38),anchor='lm'); x+=d.textlength(q,font=f)
        y+=134
def frame(n):
    t=n/FPS; k=max(i for i in range(9) if t>=T[i] or i==0); lt=t-T[k]
    if k in(0,1,7,8):
        if k==0: z=1+1.6*ease((lt-1.0)/1.4)
        elif k==1: z=2.6
        elif k==7: z=1.0
        else: z=1+.08*ease(lt/4)
        fog=None if k!=7 else ease((lt-1.8)/3.2)*.75
        im,px,py=frontframe(t,z,fog)
        if k!=7 or lt<2.2:
            r=(26+7*math.sin(t*7))*(.8+z*.5); d=ImageDraw.Draw(im,'RGBA'); d.ellipse((px-r,py-r,px+r,py+r),outline=(235,64,52,255),width=8)
    else: im=side(t,k,lt)
    caption(im,k,lt); d=ImageDraw.Draw(im,'RGBA')
    d.text((40,1800),'AI 음성 사용',font=SF,fill=(255,255,255,230),stroke_width=3,stroke_fill=(16,22,38))
    return im.convert('RGB').tobytes()
def audio():
    v=np.concatenate(parts); L=int(DUR*sr); v=np.pad(v,(0,max(0,L-len(v))))[:L]; v*=.85/np.abs(v).max()
    m=np.zeros(L+sr*2); ch=[(261.6,329.6,392,493.9),(220,261.6,329.6,392),(174.6,220,261.6,329.6),(196,246.9,293.7,392)]
    e=np.arange(int(1.2*sr))/sr
    for b in range(int(DUR/.3)):
        q=ch[(b//8)%4][(0,2,1,3,2,1,3,2)[b%8]]*2; n=np.sin(2*np.pi*q*e)*np.exp(-e*5)+.3*np.sin(4*np.pi*q*e)*np.exp(-e*8); i=int(b*.3*sr); m[i:i+len(n)]+=n[:len(m)-i]
    m=m[:L]*.045; fade=np.minimum(1,(L-np.arange(L))/sr); sf.write('work/mix.wav',np.clip(v+m*fade,-1,1),sr)
if __name__=='__main__':
    audio(); print('dur',DUR,N,[round(x,1) for x in T])
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','work/mix.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart','work/out.mp4'],stdin=subprocess.PIPE)
    with Pool(4) as q:
        for b in q.imap(frame,range(N),chunksize=8): p.stdin.write(b)
    p.stdin.close(); assert p.wait()==0
