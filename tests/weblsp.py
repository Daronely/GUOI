"""Install the web servers into the given app data folder before this test."""
import sys,tempfile
from pathlib import Path
sys.path.insert(0,'src-tauri/src')
from workspace import operate
with tempfile.TemporaryDirectory() as temp:
    for ext,text,expected in [('html','<di','div'),('css','body { col','color'),('ts','const item = { orchard: 1 }; item.','orchard'),('js','const item = { garden: 1 }; item.','garden'),
                               ('tsx','const item = { orchard: 1 }; item.','orchard'),
                               ('jsx','const item = { fruit: 1 }; item.','fruit'),
                               ('json','[{"orchard":1}, {"','orchard')]:
        options = operate(Path(temp),dict(storage=sys.argv[1],op='complete',path='demo.'+ext,text=text,position=dict(line=0,character=len(text))))
        print(ext,options[:4],flush=True)
        assert expected in options
