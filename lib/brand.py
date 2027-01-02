"""고정 시작·마무리의 자막과 효과음. 대사는 모든 편에서 바꾸지 않는다."""
import numpy as np
OPEN="아! 큰일 났다!"; CLOSE="오늘도, 다 알아냈다!"
OPEN_CAP=["아!!","*큰일 났다!!*"]; CLOSE_CAP=["오늘도","*다 알아냈다!*"]
STAMP=.38; HOLD=.25  # 마무리는 약 1.3초
sr=44100
def siren(d):
    e=np.arange(int(d*sr))/sr; f=780+230*np.sign(np.sin(2*np.pi*3.4*e)); p=2*np.pi*np.cumsum(f)/sr
    return (np.sin(p)+.35*np.sin(3*p))*np.minimum(1,np.minimum(e/.01,(d-e)/.08))
def stamp():
    e=np.arange(int(.5*sr))/sr; n=np.random.default_rng(5).standard_normal(len(e))
    return np.sin(2*np.pi*(55*e+4*(1-np.exp(-e*30))))*np.exp(-e*11)+.35*n*np.exp(-e*70)
def tada():
    e=np.arange(int(1.1*sr))/sr; o=np.zeros(len(e)+int(.2*sr))
    for i,f in enumerate((523,659,784,1047)):
        k=int(i*.055*sr); o[k:k+len(e)]+=(np.sin(2*np.pi*f*e)+.3*np.sin(4*np.pi*f*e))*np.exp(-e*4)
    return o/3
