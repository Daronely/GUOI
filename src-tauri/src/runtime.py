"""GUOI optional local engines. Invoked with isolated Python, JSON on stdin."""
import sys, os, json, pathlib, hashlib, subprocess, tempfile, shutil, zipfile, urllib.request, base64, wave
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
req=json.loads(sys.stdin.buffer.read())
root=Path(req['root'])
root.mkdir(parents=True,exist_ok=True)
op=req['op']
if op.startswith('install') and sys.version_info<(3,11):
 raise RuntimeError('Python 3.12 required')
voice=root/'amir.onnx'
model=root/'qwen.gguf'
engine=root/'llama'/'llama-completion.exe'
python=root/('voice312' if os.name=='nt' else 'voice')/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
import time, http.client, urllib.error
def report(stage, file='', done=0, total=0, speed=0):
 if req.get('progress'):
  print(json.dumps(dict(stage=stage,file=file,done=done,total=total,speed=speed)),flush=True)

def fetch(url,target,digest):
 def valid(p):
  report('Checking SHA-256',target.name)
  with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()==digest
 if target.exists() and valid(target):return
 part=target.with_suffix(target.suffix+'.part')
 if part.exists() and valid(part):
  part.replace(target)
  return
 for attempt in range(3):
  report('Connecting' if not attempt else 'Retrying connection',target.name)
  offset=part.stat().st_size if part.exists() else 0
  headers={'User-Agent':'GUOI desktop','Accept-Encoding':'identity'}
  if offset:headers['Range']=f'bytes={offset}-'
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=45) as r:
    if r.status==206:
     if not r.headers.get('Content-Range','').startswith(f'bytes {offset}-'):raise ValueError('Unexpected download range')
    else:offset=0
    size=int(r.headers.get('Content-Length',0))
    total=offset+size if size else 0
    if not total and '/' in r.headers.get('Content-Range',''):
     length=r.headers['Content-Range'].split('/')[-1]
     if length.isdigit():total=int(length)
    done=last=offset
    start=time.monotonic()
    report('Downloading',target.name,done,total)
    with part.open('ab' if offset else 'wb') as out:
     while chunk:=r.read(131072):
      out.write(chunk)
      done+=len(chunk)
      elapsed=time.monotonic()-start
      if elapsed>=.35 or done==total:
       report('Downloading',target.name,done,total,int((done-last)/max(elapsed,.01)))
       start=time.monotonic()
       last=done
    if last!=done:report('Downloading',target.name,done,total or done,int((done-last)/max(time.monotonic()-start,.01)))
    if total and done!=total:raise ConnectionError('Incomplete download')
   if not valid(part):
    part.unlink()
    if attempt==2:raise ValueError("Downloaded file failed SHA-256 verification")
    continue
   part.replace(target)
   return
  except (urllib.error.URLError,ConnectionError,TimeoutError,http.client.HTTPException) as error:
   if isinstance(error,urllib.error.HTTPError) and error.code==416:part.unlink(missing_ok=True)
   if attempt==2:raise
   time.sleep(1+attempt)
def run(args,data='',timeout=180):
 proc=subprocess.run(args,input=data.encode(),stdout=subprocess.PIPE,timeout=timeout,check=True)
 return proc.stdout.decode('utf-8','replace')
if op=='installGooya':
 base='https://huggingface.co/Reza2kn/Gooya-RizehPizeh-v2/resolve/main/gooya-rizehpizeh-v2.'
 fetch(base+'onnx',root/'gooya.onnx','3f85f450fc21415e1eddaa0aa894c667e76d14aa9a342c4e77f1f9009b96f170')
 fetch(base+'onnx.json',root/'gooya.onnx.json','981770210ac1aea618cb8134597127911051deabf9900824df3388f209a884fa')
 base='https://huggingface.co/Reza2kn/gooya-v1-ONNX-int4/resolve/d830a4d5d78f8122a962a0dfe12746fd268253c6/negara-g2p-v7/onnx/'
 for name,h in [('encoder_model.onnx','44d09029dc492e7ec9c08ef28086e062d9d11197e9f8cbb72d412ff6d5ad5f7d'),('decoder_model.onnx','6e481cc0eb9143b9368df558f25ee5f3907a0ebf9b93cbc0743b1959eb0af948')]:
  fetch(base+name,root/name,h)
 report('Preparing Python environment')
 if not python.exists(): run([sys.executable,'-I','-m','venv',python.parent.parent])
 report('Installing speech dependencies')
 run([python,'-I','-m','pip','--isolated','install','--timeout','45','--retries','4','--only-binary=:all:','onnxruntime==1.23.2','numpy==2.3.5'],timeout=600)
 run([python,'-I','-c','import numpy, onnxruntime'])
 (root/'gooya.ready').touch()
elif op=='installVoice':
 url='https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx'
 fetch(url,voice,'e8c2f4c8381bec787bec81cedf6d0b32ddeb5eaeb136cc1c554014614eefe443')
 fetch(url+'.json',Path(str(voice)+'.json'),'fd8f253ea8b1233416d13fecc224ac72aede19e6eaf10a8ec9002dae46969130')
 report('Preparing Python environment')
 if not python.exists(): run([sys.executable,'-I','-m','venv',python.parent.parent])
 report('Installing speech dependencies')
 run([python,'-I','-m','pip','--isolated','install','--timeout','45','--retries','4','--only-binary=:all:','piper-tts==1.3.0'],timeout=600)
 run([python,'-I','-c','import piper'])
 (root/'voice.ready').touch()
elif op in ['speak','gooya']:
 with tempfile.TemporaryDirectory(dir=root) as d:
  out=Path(d)/'read.wav'
  if op=='gooya':run([python,'-I','-X','utf8','-c',req['gooya'],root,out],req['text'][:600])
  else:run([python,'-I','-X','utf8','-m','piper','-m',voice,'-f',out],req['text'][:600])
  with wave.open(str(out)) as f:assert f.getnframes()>100
  print(base64.b64encode(out.read_bytes()).decode())
elif op=='installChat':
 archive=root/'llama.zip'
 fetch('https://github.com/ggml-org/llama.cpp/releases/download/b7690/llama-b7690-bin-win-cpu-x64.zip',archive,'aa546351ecc365c1d7e0d3400e1c1efdf0cffb566fbba1a816d6db86255fe9fb')
 report('Extracting llama.cpp')
 with zipfile.ZipFile(archive) as z:z.extractall(engine.parent)
 fetch('https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf',model,'6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e')
elif op=='chat':
 prompt=''.join('<|im_start|>'+m['role']+'\n'+m['content']+'<|im_end|>\n' for m in req['messages'])+'<|im_start|>assistant\n'
 with tempfile.TemporaryDirectory(dir=root) as d:
  path=Path(d)/'prompt.txt'
  path.write_text(prompt,encoding='utf-8')
  print(run([engine,'-m',model,'-c','4096','-n','384','-f',path,'--no-display-prompt','--temp','0.25','--no-conversation','--no-warmup'],timeout=300).split('<|im_end|>')[0].replace('[end of text]','').strip())
else: raise ValueError('Unknown engine')
