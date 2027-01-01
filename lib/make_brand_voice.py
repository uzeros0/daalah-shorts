import sys,glob,numpy as np,soundfile as sf,sherpa_onnx as s
sys.path.insert(0,'lib');from brand import OPEN,CLOSE
d=glob.glob('dl/voice/*supertonic*')[0]
mc=s.OfflineTtsModelConfig();mc.supertonic=s.OfflineTtsSupertonicModelConfig(f'{d}/duration_predictor.int8.onnx',f'{d}/text_encoder.int8.onnx',f'{d}/vector_estimator.int8.onnx',f'{d}/vocoder.int8.onnx',f'{d}/tts.json',f'{d}/unicode_indexer.bin',f'{d}/voice.bin');mc.num_threads=4
c=s.OfflineTtsConfig();c.model=mc;t=s.OfflineTts(c)
a=glob.glob('dl/voice/*sense*')[0];r=s.OfflineRecognizer.from_sense_voice(model=a+'/model.int8.onnx',tokens=a+'/tokens.txt',language='ko')
def hear(x,sr):
    q=r.create_stream();q.accept_waveform(sr,x);r.decode_stream(q);return q.result.text.replace(' ','')
for name,l,want in (('open',OPEN,'아큰일났다'),('close',CLOSE,'오늘도다알아냈다')):
    ok=[]
    for i in range(10):
        g=s.GenerationConfig();g.sid=5;g.speed=1.25;g.num_steps=10;g.extra={'lang':'ko'};o=t.generate(l,g);x=np.array(o.samples,np.float32);sr=o.sample_rate
        nz=np.where(abs(x)>.01)[0];y=x[max(0,nz[0]-1500):nz[-1]+3500];h=hear(y,sr);print(name,i,round(len(y)/sr,2),h)
        if h.strip('.!?')==want:ok.append((len(y),x))
    ok.sort(key=lambda q:q[0]);sf.write(f'lib/{name}.wav',ok[len(ok)//2][1],sr);print('->',len(ok))
