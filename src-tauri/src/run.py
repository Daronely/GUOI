import os,sys,subprocess,tempfile,json,shutil
from pathlib import Path
request=json.load(sys.stdin.buffer)
file=Path(request['file'])
sys.stdout.reconfigure(encoding='utf-8')
def tool(name):
 resolved=shutil.which(name)
 if not resolved:raise FileNotFoundError(name)
 return resolved
def execute(*args):
 with tempfile.TemporaryFile() as output:
  p=subprocess.Popen(args,cwd=request['root'],stdout=output,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL)
  try:p.wait(timeout=30)
  except subprocess.TimeoutExpired:
   p.kill()
   p.wait()
   print('Stopped after 30 seconds.')
  size=output.tell()
  output.seek(0)
  print(output.read(65536).decode('utf-8','replace'),end='')
  if size>65536:print('\nOutput truncated.')
  if p.returncode:print('\nExit code',p.returncode)
  return not p.returncode
ext=file.suffix.lower()
with tempfile.TemporaryDirectory() as d:
 exe=Path(d)/'app.exe'
 if ext=='.py':execute(sys.executable,'-X','utf8',file)
 elif ext=='.java':execute(tool('java'),file)
 elif ext in ['.c','.cpp','.cc']:
  if execute(tool('gcc' if ext=='.c' else 'g++'),file,'-o',exe):execute(exe)
 elif ext=='.cs':
  if shutil.which('dotnet'):execute(tool('dotnet'),'run','--file',file)
  elif execute(tool('csc'),'/nologo','/out:'+str(exe),file):execute(exe)
 else:raise ValueError('Unsupported file')
