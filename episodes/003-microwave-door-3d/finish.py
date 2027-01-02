"""프레임에 자막을 얹고 음성·효과음·배경음악을 섞어 work/3d/out.mp4를 만든다."""
import json,os,sys,subprocess,numpy as np,soundfile as sf
from multiprocessing import Pool
from PIL import Image,ImageChops,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import CAP
import brand
D=json.load(open('work/3d/timing.json'));T=D['T'];N=len(D['amp']);sr=44100
F=lambda s:ImageFont.truetype('dl/fonts/bh.ttf',int(s))
def outlined(im,items,r):
    # 획이 겹친 글자는 글꼴 외곽선 기능(stroke_width)에서 테두리가 깨지므로, 글자 모양 자체를 둥글게 넓혀 테두리를 만든다
    m=Image.new('L',im.size,0);md=ImageDraw.Draw(m)
    for x,y,s,f,_ in items:md.text((x,y),s,font=f,fill=255,anchor='lm')
    b=m.getbbox();b=(max(0,b[0]-r-2),max(0,b[1]-r-2),min(im.width,b[2]+r+2),min(im.height,b[3]+r+2));g=m.crop(b);o=g.copy()
    for q in (r,r*.55):
        for a in np.linspace(0,2*np.pi,32,endpoint=False):o=ImageChops.lighter(o,ImageChops.offset(g,round(q*np.cos(a)),round(q*np.sin(a))))
    im.paste((16,20,34),b[:2],o);d=ImageDraw.Draw(im)
    for x,y,s,f,c in items:d.text((x,y),s,font=f,fill=c,anchor='lm')
def frame(n):
    t=n/30;k=max(i for i in range(len(CAP)) if t>=T[i]);u=min(1,(t-T[k])/.14);s=.8+.2*(1-(1-u)**3)+.06*np.sin(np.pi*u)
    im=Image.open(f'work/3d/frames/{n:05d}.jpg').convert('RGB');d=ImageDraw.Draw(im);w0=max(d.textlength(l.replace('*',''),font=F(118)) for l in CAP[k]);f=F(118*s*min(1,960/w0));y=270;items=[]
    for l in CAP[k]:
        q=l.split('*');x=540-sum(d.textlength(a,font=f) for a in q)/2
        for j,a in enumerate(q):
            if a:items.append((x,y,a,f,(255,221,51) if j%2 else 'white'));x+=d.textlength(a,font=f)
        y+=146
    outlined(im,items,14);outlined(im,[(40,1815,'AI 음성 사용',F(30),'white')],5);return im.tobytes()
def audio():
    v,_=sf.read('work/3d/voice.wav');L=len(v);m=np.zeros(L+sr*3);rng=np.random.default_rng(2)
    def add(t,x,g):i=int(t*sr);x=x[:len(m)-i];m[i:i+len(x)]+=x*g
    def tm(d):return np.arange(int(d*sr))/sr
    def swp(a,b,d):e=tm(d);return np.sin(2*np.pi*np.cumsum(np.geomspace(a,b,len(e)))/sr)*np.sin(np.pi*e/d)**.5
    def noise(d,lo,hi):
        n=int(d*sr);X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/sr);X[(f<lo)|(f>hi)]=0;x=np.fft.irfft(X,n);return x/abs(x).max()*np.sin(np.pi*np.arange(n)/n)
    def bell(f):e=tm(.9);return (np.sin(2*np.pi*f*e)+.4*np.sin(2*np.pi*f*2.76*e))*np.exp(-e*6)
    # 배경음악: 통통 튀는 리듬 (직접 합성)
    B=60/126/2;ch=[(130.8,(523,659,784)),(110,(440,523,659)),(87.3,(440,523,698)),(98,(494,587,784))]
    for b in range(int(L/sr/B)):
        r,c=ch[(b//8)%4];e=tm(.22)
        if b%4 in(0,3):add(b*B,np.sin(2*np.pi*r*e)*np.exp(-e*12),.11)
        if b%2:[add(b*B,np.sin(2*np.pi*q*e)*np.exp(-e*22),.022) for q in c]
        if b%8 in(2,5,7):add(b*B,np.sin(2*np.pi*c[b%3]*2*e)*np.exp(-e*18),.03)
        if b%4==2:add(b*B,noise(.05,2500,9000),.05)
    add(0,brand.siren(T[1]),.075);z=T[-2]+brand.STAMP;add(z,brand.stamp(),.5);add(z+.08,brand.tada(),.2)
    S=T[1:]  # 아래 효과음은 고정 시작 다음 문장부터 센다
    def thud(f):e=tm(.3);return np.sin(2*np.pi*(f*e+3*(1-np.exp(-e*25))))*np.exp(-e*13)
    def click():e=tm(.06);return np.sign(np.sin(2*np.pi*1500*e))*np.exp(-e*70)
    def hum(d):e=tm(d);return (np.sin(2*np.pi*60*e)+.5*np.sin(2*np.pi*120*e)+.2*np.sin(2*np.pi*240*e))*np.minimum(1,np.minimum(e/.2,(d-e)/.2))
    add(S[0]+.1,swp(500,1300,.18),.1);add(S[0],hum(S[2]-S[0]),.05)
    d=S[2]-S[1];[add(S[1]+d*(.45+i*.07),noise(.13,1500,8000),.2) for i in range(7)]
    d=S[3]-S[2];add(S[2]+d*.3,swp(1500,400,.7),.1);add(S[2]+d*.68,swp(300,1100,.4),.13);add(S[3]-.3,noise(.45,400,3000),.16)
    add(S[3]+.3,thud(60),.6);d=S[4]-S[3];add(S[3]+d*.62,swp(300,900,.16),.14)
    d=S[5]-S[4];add(S[4]+d*.12,bell(1568),.08);[(add(S[4]+d*q-.2,swp(200,600,.2),.12),add(S[4]+d*q,thud(95),.6),add(S[4]+d*q+.05,swp(700,200,.35),.12)) for q in(.6,.82)]
    d=S[6]-S[5];[add(S[5]+.2+i*.2,swp(1200+150*(i%4),2600,.12),.055) for i in range(int((d-.3)/.2))]
    d=S[7]-S[6];add(S[6]+d*.1,bell(988),.08);add(S[6]+d*.5,thud(120),.45);[add(S[6]+d*.6+i*.2,np.sign(swp(330,330,.13)),.06) for i in(0,1)]
    d=S[8]-S[7];[add(S[7]+d*.55+i*.09,bell(f),.08) for i,f in enumerate((784,988,1175,1568))]
    add(S[8]-.15,bell(2093),.2);add(S[8]+.15,noise(.9,600,5000),.14);add(S[9]-.5,swp(600,120,.5),.14)
    sf.write('work/3d/mix.wav',np.clip(v*.95+m[:L],-1,1),sr)
if __name__=='__main__':
    audio();c=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','work/3d/mix.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart','work/3d/out.mp4']
    p=subprocess.Popen(c,stdin=subprocess.PIPE)
    with Pool(4) as q:
        for b in q.imap(frame,range(N),chunksize=8):p.stdin.write(b)
    p.stdin.close();assert p.wait()==0
