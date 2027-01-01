import sys,glob,numpy as np,soundfile as sf,sherpa_onnx as s
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lines import LINES
d=glob.glob('dl/voice/*supertonic*')[0]
m=s.OfflineTtsSupertonicModelConfig(f'{d}/duration_predictor.int8.onnx',f'{d}/text_encoder.int8.onnx',f'{d}/vector_estimator.int8.onnx',f'{d}/vocoder.int8.onnx',f'{d}/tts.json',f'{d}/unicode_indexer.bin',f'{d}/voice.bin')
mc=s.OfflineTtsModelConfig(); mc.supertonic=m; mc.num_threads=4
c=s.OfflineTtsConfig(); c.model=mc
t=s.OfflineTts(c); print('speakers',t.num_speakers,t.sample_rate)
a=glob.glob('dl/voice/*sense*')[0]
r=s.OfflineRecognizer.from_sense_voice(model=f'{a}/model.int8.onnx',tokens=f'{a}/tokens.txt',language='ko',use_itn=False,num_threads=4)
for sid in [5]:
  tot=0
  for i,l in enumerate(LINES):
    g=s.GenerationConfig(); g.sid=sid; g.speed=1.25; g.num_steps=10; g.extra={'lang':'ko'}
    o=t.generate(l,g); x=np.array(o.samples,dtype=np.float32)
    if i in (0,len(LINES)-1):x,_=sf.read('lib/open.wav' if i==0 else 'lib/close.wav',dtype='float32')  # 고정 대사는 저장해 둔 음성을 쓴다
    sf.write(f'work/3d/v{sid}_{i}.wav',x,o.sample_rate); tot+=len(x)/o.sample_rate
    st=r.create_stream(); st.accept_waveform(o.sample_rate,x); r.decode_stream(st)
    print(sid,i,round(len(x)/o.sample_rate,2),st.result.text)
  print('TOTAL',sid,round(tot,1))
