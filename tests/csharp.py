"""Cold and warm C# launches on a clean Windows runner."""
import json,subprocess,sys,tempfile,time
from pathlib import Path
with tempfile.TemporaryDirectory() as root:
    file=Path(root)/'hello.cs'
    file.write_text('System.Console.WriteLine("CSharp42");',encoding='utf-8')
    script='\n'.join(Path('src-tauri/src',path).read_text(encoding='utf-8') for path in ['paths.py','run.py'])
    for attempt in range(3):
        start=time.monotonic()
        result=subprocess.check_output([sys.executable,'-I','-X','utf8','-c',script],input=json.dumps(dict(root=root,file=str(file))).encode(),timeout=175)
        assert result.strip().endswith(b'CSharp42'),result[-800:]
        print('PASS .NET 10 run',attempt+1,round(time.monotonic()-start,1),'s')
