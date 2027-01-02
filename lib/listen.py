import soundfile as sf,sherpa_onnx as s,glob,json,subprocess
subprocess.run('ffmpeg -y -loglevel error -i work/3d/out.mp4 -ac 1 -ar 16000 work/3d/chk.wav',shell=True)
T=json.load(open('work/3d/timing.json'))['T'];a=glob.glob('dl/voice/*sense*')[0];r=s.OfflineRecognizer.from_sense_voice(model=a+'/model.int8.onnx',tokens=a+'/tokens.txt',language='ko')
x,q=sf.read('work/3d/chk.wav',dtype='float32')
for i in range(len(T)-1):
    t=r.create_stream();t.accept_waveform(q,x[int(T[i]*q):int(T[i+1]*q)]);r.decode_stream(t);print(i,t.result.text)
