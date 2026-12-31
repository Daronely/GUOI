"""Exercise the private interpreter, tool allowlist and real web servers."""
import json,sys,tempfile,subprocess
from pathlib import Path
script='\n'.join(Path('src-tauri/src',path).read_text(encoding='utf-8') for path in ['paths.py','setup.py'])
with tempfile.TemporaryDirectory() as storage:
    def call(name,op):
        return json.loads(subprocess.check_output([sys.executable,'-I','-c',script],input=json.dumps(dict(storage=storage,args=dict(name=name,op=op))).encode()))
    assert call('python','check')['result']==sys.version.split()[0]
    assert 'error' in call('unlisted','install')
    print('PASS Python runtime and package allowlist')
    web=call('web','install')
    assert 'result' in web,web
    subprocess.run([sys.executable,'tests/weblsp.py',storage],check=True)
    print('PASS web language server installation and completion')
