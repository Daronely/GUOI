from pathlib import Path
import sys
root=Path(sys.argv[1])
import numpy as np,onnxruntime as rt
opt=rt.SessionOptions()
opt.intra_op_num_threads=2
def session(f):return rt.InferenceSession(str(root/(f+'.onnx')),sess_options=opt,providers=['CPUExecutionProvider'])
enc,dec=session('encoder_model'),session('decoder_model')
def phonemes(text):
 ids=np.array([[b+3 for b in text.encode()]+[1]],np.int64)
 mask=np.ones_like(ids)
 state=enc.run(None,dict(input_ids=ids,attention_mask=mask))[0]
 out=[0]
 for _ in range(min(len(text)*4+20,300)):
  nxt=int(dec.run(['logits'],dict(encoder_attention_mask=mask,input_ids=np.array([out],np.int64),encoder_hidden_states=state))[0][0,-1].argmax())
  if nxt==1:break
  out.append(nxt)
 return bytes(b-3 for b in out if 3<=b<259).decode('utf-8','ignore')
import re,sys,json,wave
tts=session('gooya')
table=json.loads((root/'gooya.onnx.json').read_text(encoding='utf-8'))['phoneme_id_map']
text=sys.stdin.buffer.read().decode().strip()
audio=[]
for line in re.split(r'[.!؟?،؛\n]+',text):
 while line.strip():
  n=(line.rfind(' ',0,85) if len(line)>85 else len(line))
  if n<=0:n=85
  ph=phonemes(line[:n].strip())
  line=line[n:].strip()
  if not ph:continue
  ph=re.sub('^salAme ','salAm ',ph)
  ids=[1,0]
  for ch in ph+'.':
   if ch in table:ids+=table[ch]+[0]
  ids.append(2)
  waveform=tts.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([.56,1,.6],np.float32)})[0].flatten()
  audio.extend([waveform,np.zeros(3800)])
if not audio: raise ValueError('Enter Persian words')
x=np.concatenate(audio)
with wave.open(sys.argv[2],'wb') as f:
 f.setparams((1,2,22050,0,'NONE','NONE'))
 f.writeframes((x*(30500/max(.01,np.abs(x).max()))).astype('<i2').tobytes())
