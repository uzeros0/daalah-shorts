"""음성을 이어 붙이고 장면 시간과 입 모양 크기를 계산한다."""
import json,os,sys,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import LINES,THIN,DEEP,PAUSE
from brand import HOLD
def eq(x,g):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/44100);y=np.fft.irfft(X*g(f),len(x)).astype(np.float32);return y*np.sqrt((x**2).mean()/(y**2).mean())
sr=44100;FPS=30;t=.1;parts=[np.zeros(int(.1*sr),np.float32)];T=[]
for i in range(len(LINES)):
    x,_=sf.read(f'work/3d/v5_{i}.wav',dtype='float32');nz=np.where(np.abs(x)>.01)[0];x=x[max(0,nz[0]-1500):nz[-1]+3500]
    if i in THIN:x=eq(x,lambda f:1/(1+(620/np.maximum(f,1))**6)/(1+(f/4200)**6))*.8
    if i in DEEP:x=eq(x,lambda f:1+1.1/(1+(f/260)**4))
    g=np.zeros(int((.13+PAUSE.get(i,0))*sr),np.float32);parts+=[x,g];T.append(t);t+=(len(x)+len(g))/sr
T[0]=0;T.append(t+HOLD);v=np.concatenate(parts);N=int(T[-1]*FPS);v=np.pad(v,(0,max(0,int(T[-1]*sr)-len(v))));v*=.85/abs(v).max()
a=np.array([np.sqrt((v[int(i/FPS*sr):int((i+1)/FPS*sr)]**2).mean()) for i in range(N)]);a=np.clip(a/np.percentile(a,92),0,1);a=np.convolve(a,[.25,.5,.25],'same')
json.dump({'fps':FPS,'T':T,'amp':[round(float(q),3) for q in a]},open('work/3d/timing.json','w'));sf.write('work/3d/voice.wav',v,sr);print([round(q,1) for q in T],N)
