"""한 문장만 여러 번 다시 읽혀 또렷한 것을 고른다: python3 lib/retake.py <편 폴더> <문장 번호> <꼭 들려야 할 말>"""
import sys,glob,numpy as np,soundfile as sf,sherpa_onnx as s
E,n,want=sys.argv[1],int(sys.argv[2]),sys.argv[3];sys.path.insert(0,E);from lines import LINES
d=glob.glob('dl/voice/*supertonic*')[0]
mc=s.OfflineTtsModelConfig();mc.supertonic=s.OfflineTtsSupertonicModelConfig(f'{d}/duration_predictor.int8.onnx',f'{d}/text_encoder.int8.onnx',f'{d}/vector_estimator.int8.onnx',f'{d}/vocoder.int8.onnx',f'{d}/tts.json',f'{d}/unicode_indexer.bin',f'{d}/voice.bin');mc.num_threads=4
c=s.OfflineTtsConfig();c.model=mc;t=s.OfflineTts(c)
a=glob.glob('dl/voice/*sense*')[0];r=s.OfflineRecognizer.from_sense_voice(model=a+'/model.int8.onnx',tokens=a+'/tokens.txt',language='ko')
for i in range(8):
    g=s.GenerationConfig();g.sid=5;g.speed=1.25;g.num_steps=10;g.extra={'lang':'ko'};o=t.generate(LINES[n],g);x=np.array(o.samples,np.float32)
    q=r.create_stream();q.accept_waveform(o.sample_rate,x);r.decode_stream(q);h=q.result.text.replace(' ','');print(i,h)
    if want in h:sf.write(f'work/3d/v5_{n}.wav',x,o.sample_rate);print('선택',i);break
else:sys.exit('또렷한 음성이 없음')
