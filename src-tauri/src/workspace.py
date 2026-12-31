"""Project commands. All interactive execution is initiated by a user gesture."""
import json, os, re, subprocess as sp, sys, shutil, threading
from pathlib import Path

def language(root, path, data):
    ext = Path(path).suffix.lower()
    lang = {'.py':'python','.html':'html','.htm':'html','.css':'css','.json':'json',
            '.ts':'typescript','.js':'javascript','.tsx':'typescriptreact','.jsx':'javascriptreact'}.get(ext)
    if not lang: return []
    if lang == 'python':
        server = [sys.executable, '-I','-c','from jedi_language_server.cli import cli; cli()']
    else:
        modules = Path(data['storage'])/'language-tools'/'node_modules'
        if lang in ('html','css','json'):
            script = modules/'vscode-langservers-extracted'/'bin'/('vscode-'+lang+'-language-server')
        else:
            script = modules/'typescript-language-server'/'lib'/'cli.mjs'
        if not script.is_file(): return []
        server = [shutil.which('node') or 'node',str(script),'--stdio']
    proc = sp.Popen(server,cwd=Path(sys.executable).parent if lang=='python' else modules.parent,stdin=sp.PIPE,stdout=sp.PIPE,stderr=sp.DEVNULL)
    timer=threading.Timer(12,proc.kill)
    timer.start()
    def rpc(method,params,ident=None):
        msg=dict(jsonrpc="2.0",method=method,params=params)
        if ident: msg['id']=ident
        body=json.dumps(msg).encode()
        proc.stdin.write(b'Content-Length: %d\r\n\r\n'%len(body)+body)
        proc.stdin.flush()
        while ident:
            length=0
            while True:
                line=proc.stdout.readline()
                if not line: raise ValueError("Install the Python language server from Tools.")
                if line==b'\r\n':break
                if line.lower().startswith(b'content-length:'):length=int(line.split(b':')[1])
            response=json.loads(proc.stdout.read(length))
            if 'method' in response:
                if 'id' in response:
                    answer = json.dumps(dict(jsonrpc="2.0",id=response['id'],result=[{} for _ in response.get('params',{}).get('items',[])] if response['method']=='workspace/configuration' else None)).encode()
                    proc.stdin.write(b'Content-Length: %d\r\n\r\n'%len(answer)+answer)
                    proc.stdin.flush()
                continue
            if response.get('id')==ident:return response.get('result') or []
    try:
        uri=(root/path).as_uri()
        rpc('initialize',dict(processId=os.getpid(),rootUri=root.as_uri(),capabilities={},initializationOptions={'provideFormatter':False}),1)
        rpc('initialized',{})
        rpc('textDocument/didOpen',dict(textDocument=dict(uri=uri,version=1,languageId=lang,text=data['text'])))
        result=rpc('textDocument/completion',dict(textDocument=dict(uri=uri),position=data['position']),2)
        rpc('shutdown',None,3)
        rpc('exit',None)
        try:proc.wait(timeout=2)
        except sp.TimeoutExpired:pass
        return [x['label'] for x in (result if isinstance(result,list) else result['items'])][:200]
    finally:
        timer.cancel()
        if os.name=='nt' and proc.poll() is None and lang!='python':
            sp.run(['taskkill.exe','/PID',str(proc.pid),'/T','/F'], capture_output=True)
        proc.kill()
        proc.wait()

def operate(root,d):
    op=d['op']
    def run(*args,check=True):
        result=sp.run(args,cwd=root,capture_output=True,stdin=sp.DEVNULL,timeout=150,env={**os.environ,'GIT_TERMINAL_PROMPT':'0'})
        if result.returncode and check:raise ValueError(result.stderr.decode(errors='replace')[-2000:] or 'Command failed')
        return (result.stdout+ (b'' if check else result.stderr)).decode(errors='replace')
    def git(*args):
        return run('git',*(['--literal-pathspecs'] if op in ('stage','unstage') else []),'-c','core.fsmonitor=false',*args)
    value=d.get('value','').strip()
    if op=='clone':
        slug=re.fullmatch(r'(?:https://github\.com/)?([\w-]+)/([\w.-]+?)(?:\.git)?/?',value)
        if not slug or slug[2] in ('.','..'):raise ValueError('Enter owner/repository or its GitHub HTTPS URL.')
        root=Path(d['directory']).resolve(strict=True)
        target=root/slug[2]
        if target.exists():raise ValueError('Destination already exists.')
        git('clone','--','https://github.com/'+slug[1]+'/'+slug[2]+'.git',str(target))
        return str(target)
    if not root or not root.is_dir(): raise ValueError("Open a project first.")
    root=root.resolve(strict=True)
    if op=='terminal':
        return run(*(['cmd.exe','/d','/c'] if os.name=='nt' else ['/bin/sh','-c']),value,check=False)[-100000:]
    if op=='server':
        run(sys.executable,'-I','-m','pip','--isolated','install','--only-binary=:all:','jedi-language-server==0.45.1')
        return 'Python LSP installed. Use Ctrl+Space.'
    if op=='files':
        return git('ls-files','--cached','--others','--exclude-standard','-z').strip('\0').split('\0') if (root/'.git').exists() else [str(p.relative_to(root)).replace(os.sep,'/') for p in root.rglob('*') if p.is_file() and not set(p.parts)&{'.git','node_modules','.venv','target'}]
    if op in ('stage','unstage','compare','complete'):
        path=d['path']
        paths=[path]+([d['old']] if d.get('old') else [])
        for rel in paths:
            if Path(rel).drive or Path(rel).is_absolute() or '..' in Path(rel).parts or '.git' in [x.casefold() for x in Path(rel).parts] or not (root/rel).resolve().is_relative_to(root):raise ValueError('Invalid project path')
        if op=='complete':return language(root,path,d)
        if op=='compare':return git('show','HEAD:'+(d.get('old') or path))
        if op=='stage':return git('add','-A','--',*(paths if d.get('move') else paths[:1]))
        return git('reset','-q','--',*paths)
    if op in ('switch','branch'):
        if value.startswith('-') or not value:raise ValueError('Enter a branch name')
        git('check-ref-format','--branch',value)
        return git('switch',*(['-c'] if op=='branch' else []),value)
    if op=='commit' and value:return git('commit','-m',value)
    if op=='apply' and re.fullmatch(r'stash@\{\d+\}',value):return git('stash','apply',value)
    commands={'pull':['pull','--ff-only'],'fetch':['fetch'],'push':['push'],'graph':['log','--graph','--oneline','--decorate','--all','-200'],'branches':['branch','--list'],'stash':['stash','push','-u'],'stashes':['stash','list']}
    return git(*commands[op])

if __name__=='__main__':
    req=json.load(sys.stdin.buffer)
    try:print(json.dumps(dict(result=operate(Path(req['root']) if req.get('root') else None,dict(req['args'], storage=req['storage'])))))
    except Exception as err:print(json.dumps(dict(error=str(err))))
