"""Exercise the native workspace helpers against an isolated repository."""
from pathlib import Path
import sys,subprocess,tempfile
sys.path.insert(0,'src-tauri/src')
from workspace import operate
with tempfile.TemporaryDirectory() as folder:
    root=Path(folder)
    def git(*args):subprocess.check_call(['git',*args],cwd=root)
    def call(op,**payload):return operate(root,dict(op=op,**payload))
    git('init','-b','main')
    git('config','user.email','test@example.org')
    git('config','user.name','Test')
    file=root/'first.py'
    file.write_text('print(2)\n')
    call('stage',path=file.name)
    call('unstage',path=file.name)
    call('stage',path=file.name)
    call('commit',value='first')
    assert 'first' in call('graph')
    call('branch',value='work')
    git('mv','first.py','last.py')
    assert call('compare',path='last.py',old='first.py').strip()=='print(2)'
    call('unstage',path='last.py',old='first.py')
    assert 'last.py' in call('files')
    call('stash')
    assert 'stash@{0}' in call('stashes')
    call('apply',value='stash@{0}')
    assert (root/'last.py').exists()
    assert 'ready' in call('terminal',value='echo ready')
    for op,path in [('stage','../outside'),('stage','.git/config'),('unstage','../secret')]:
        try:call(op,path=path)
        except ValueError:continue
        raise AssertionError('outside path')
    if '--lsp' in sys.argv:
        assert 'path' in call('complete',path='last.py',text='import os\nos.pa',position={'line':1,'character':5})
        print('PASS Jedi completion')
    print('PASS Git, shell and path checks')

# Push and pull only to a disposable bare repository on this computer.
with tempfile.TemporaryDirectory() as folder:
    base=Path(folder).resolve()
    root=base/'desk'
    root.mkdir()
    git('init','--bare','-b','main',str(base/'remote.git'))
    git('init','-b','main')
    git('config','user.email','test@example.org')
    git('config','user.name','Test')
    git('remote','add','origin',str(base/'remote.git'))
    (root/'x.md').write_text('first')
    call('stage',path='x.md')
    call('commit',value='start')
    git('push','-u','origin','main')
    (root/'x.md').rename(root/'second.md')
    call('stage',path='second.md',old='x.md',move=True)
    call('commit',value='rename')
    call('push')
    call('fetch')
    call('pull')
    assert 'rename' in call('graph')
    print('PASS local push, fetch, pull and stage move')
