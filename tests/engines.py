import subprocess,sys,json,base64,io,wave,tempfile,pathlib
with tempfile.TemporaryDirectory() as root:
 def call(op,**args):
  data=json.dumps(dict(root=root,op=op,**args)).encode()
  return subprocess.check_output([sys.executable,'-I','src-tauri/src/runtime.py'],input=data).decode().strip()
 call('installGooya')
 data=call('gooya',text='سلام امیر. به گوی خوش آمدی.',gooya=pathlib.Path('src-tauri/src/gooya.py').read_text(encoding='utf-8'))
 with wave.open(io.BytesIO(base64.b64decode(data))) as f:
  print('Gooya frames',f.getnframes(),flush=True)
  assert f.getnframes()>10000
 call('installVoice')
 with wave.open(io.BytesIO(base64.b64decode(call('speak',text='سلام امیر. به گوی خوش آمدی.')))) as f:
  print('Voice frames',f.getnframes(),flush=True)
  assert f.getnframes()>10000
 call('installChat')
 out=call('chat',messages=[dict(role='system',content=pathlib.Path('src/companion.md').read_text(encoding='utf-8').split('For an explicit request')[0]+' No project is open. Answer in plain text. Never return JSON.'),dict(role='user',content='What is the name of the app for opening a project?')])
 print('Answer',out,flush=True)
 assert 'project hub' in out.lower() and 'actions' not in out
