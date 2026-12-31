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
  limit=150 if ext=='.cs' else 30
  try:p.wait(timeout=limit)
  except subprocess.TimeoutExpired:
   if os.name=='nt':subprocess.run(['taskkill.exe','/PID',str(p.pid),'/T','/F'],capture_output=True)
   p.kill()
   p.wait()
   print(f'Stopped after {limit} seconds.')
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
  if shutil.which('dotnet'):
   os.environ.update(DOTNET_NOLOGO='1',DOTNET_CLI_TELEMETRY_OPTOUT='1',DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='1')
   execute(tool('dotnet'),'run','--file',file)
  elif execute(tool('csc'),'/nologo','/out:'+str(exe),file):execute(exe)
 else:raise ValueError('Unsupported file')
