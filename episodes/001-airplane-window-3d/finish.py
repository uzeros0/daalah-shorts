"""프레임에 자막을 얹고 음성·효과음·배경음악을 섞어 work/3d/out.mp4를 만든다."""
import json,os,sys,subprocess,numpy as np,soundfile as sf
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import CAP
D=json.load(open('work/3d/timing.json'));T=D['T'];N=len(D['amp']);sr=44100
F=lambda s:ImageFont.truetype('dl/fonts/bh.ttf',int(s))
def frame(n):
    t=n/30;k=max(i for i in range(9) if t>=T[i]);u=min(1,(t-T[k])/.14);s=.8+.2*(1-(1-u)**3)+.06*np.sin(np.pi*u)
    im=Image.open(f'work/3d/frames/{n:05d}.jpg').convert('RGB');d=ImageDraw.Draw(im);w0=max(d.textlength(l.replace('*',''),font=F(118)) for l in CAP[k]);f=F(118*s*min(1,960/w0));y=270
    for l in CAP[k]:
        q=l.split('*');x=540-sum(d.textlength(a,font=f) for a in q)/2
        for j,a in enumerate(q):
            if a:d.text((x,y),a,font=f,fill=(255,221,51) if j%2 else 'white',stroke_width=13,stroke_fill=(16,20,34),anchor='lm');x+=d.textlength(a,font=f)
        y+=146
    d.text((40,1800),'AI 음성 사용',font=F(30),fill='white',stroke_width=4,stroke_fill=(16,20,34));return im.tobytes()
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
    for i in range(4):add(.02+i*.3,np.sign(swp(880 if i%2 else 660,880 if i%2 else 660,.2)),.045)
    add(T[1]+.45,noise(T[2]-T[1]-.4,250,1600),.22);p=T[2]+(T[3]-T[2])*.54;add(p,swp(300,900,.16),.16)
    add(T[3]+.35,swp(300,1500,.8),.10);add(T[3]+(T[4]-T[3])*.6,noise(.8,500,4000),.2);add(T[4]+.5,swp(320,90,.22),.3)
    add(T[5],noise(.35,300,2500),.15);q=T[6]+(T[7]-T[6])*.56;[add(q+i*.08,bell(f),.09) for i,f in enumerate((784,988,1175))]
    add(T[7]+.2,noise(1.0,800,5000),.09)
    for i in range(4):add(T[7]+(T[8]-T[7])*.58+i*.27,swp(900+200*(i%2),1400,.14),.05)
    [add(T[8]+.3+i*.09,bell(f),.08) for i,f in enumerate((1047,1319,1568,2093))]
    sf.write('work/3d/mix.wav',np.clip(v*.95+m[:L],-1,1),sr)
if __name__=='__main__':
    audio();c=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','work/3d/mix.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart','work/3d/out.mp4']
    p=subprocess.Popen(c,stdin=subprocess.PIPE)
    with Pool(4) as q:
        for b in q.imap(frame,range(N),chunksize=8):p.stdin.write(b)
    p.stdin.close();assert p.wait()==0
