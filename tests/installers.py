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
    import os
    if os.name == 'nt' and os.environ.get('GITHUB_ACTIONS') == 'true':
        import socket, time, urllib.request
        from urllib.error import URLError
        php=call('php','install')
        assert 'result' in php, php
        executable=call('php','path')['result']
        root=Path(storage)/'site'
        root.mkdir()
        (root/'index.php').write_text('<?php echo 21*2; ?>')
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            addr='127.0.0.1:'+str(sock.getsockname()[1])
        server=subprocess.Popen([executable,'-S',addr,'-t',str(root)],cwd=root)
        try:
            for i in range(10):
                try:
                    with urllib.request.urlopen('http://'+addr+'/index.php',timeout=3) as r:
                        assert r.read()==b'42'
                    break
                except URLError:
                    if i==9: raise
                    time.sleep(.25)
            print('PASS PHP install and localhost response')
        finally:
            server.terminate()
            server.wait()
        qemu=call('qemu','check')
        if 'error' in qemu:
            qemu=call('qemu','install')
        assert 'result' in qemu,qemu
        print('PASS QEMU setup and version probe', qemu['result'])
