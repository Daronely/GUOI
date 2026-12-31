"""GUOI optional local engines. Invoked with isolated Python, JSON on stdin."""
import sys, os, json, pathlib, hashlib, subprocess, tempfile, shutil, zipfile, urllib.request, base64, wave
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
req=json.loads(sys.stdin.buffer.read())
root=Path(req['root'])
root.mkdir(parents=True,exist_ok=True)
op=req['op']
voice=root/'amir.onnx'
model=root/'qwen.gguf'
engine=root/'llama'/'llama-completion.exe'
python=root/'voice'/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
def fetch(url,target,digest):
 def valid(p):
  h=hashlib.sha256()
  with p.open('rb') as f:
   for chunk in iter(lambda:f.read(1048576),b''): h.update(chunk)
  return h.hexdigest()==digest
 if target.exists() and valid(target):return
 with tempfile.TemporaryDirectory(dir=root) as folder:
  part=Path(folder)/'download'
  with urllib.request.urlopen(url,timeout=120) as r,part.open('wb') as out:
   shutil.copyfileobj(r,out,1048576)
  if not valid(part):raise ValueError("Downloaded file failed SHA-256 verification")
  part.replace(target)
def run(args,data='',timeout=180):
 proc=subprocess.run(args,input=data.encode(),stdout=subprocess.PIPE,timeout=timeout,check=True)
 return proc.stdout.decode('utf-8','replace')
if op=='installVoice':
 url='https://huggingface.co/rhasspy/piper-voices/resolve/main/fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx'
 fetch(url,voice,'e8c2f4c8381bec787bec81cedf6d0b32ddeb5eaeb136cc1c554014614eefe443')
 fetch(url+'.json',Path(str(voice)+'.json'),'fd8f253ea8b1233416d13fecc224ac72aede19e6eaf10a8ec9002dae46969130')
 run([sys.executable,'-I','-m','venv',python.parent.parent])
 run([python,'-I','-m','pip','--isolated','install','--only-binary=:all:','piper-tts==1.3.0'],timeout=600)
 run([python,'-I','-c','import piper'])
 (root/'voice.ready').touch()
elif op=='speak':
 with tempfile.TemporaryDirectory(dir=root) as d:
  out=Path(d)/'read.wav'
  run([python,'-I','-X','utf8','-m','piper','-m',voice,'-f',out],req['text'][:600])
  with wave.open(str(out)) as f:assert f.getnframes()>100
  print(base64.b64encode(out.read_bytes()).decode())
elif op=='installChat':
 archive=root/'llama.zip'
 fetch('https://github.com/ggml-org/llama.cpp/releases/download/b7690/llama-b7690-bin-win-cpu-x64.zip',archive,'aa546351ecc365c1d7e0d3400e1c1efdf0cffb566fbba1a816d6db86255fe9fb')
 with zipfile.ZipFile(archive) as z:z.extractall(engine.parent)
 fetch('https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf',model,'6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e')
elif op=='chat':
 prompt=''.join('<|im_start|>'+m['role']+'\n'+m['content']+'<|im_end|>\n' for m in req['messages'])+'<|im_start|>assistant\n'
 with tempfile.TemporaryDirectory(dir=root) as d:
  path=Path(d)/'prompt.txt'
  path.write_text(prompt,encoding='utf-8')
  print(run([engine,'-m',model,'-c','4096','-n','384','-f',path,'--no-display-prompt','--temp','0.25','--no-conversation','--no-warmup'],timeout=300).split('<|im_end|>')[0].strip())
else: raise ValueError('Unknown engine')
