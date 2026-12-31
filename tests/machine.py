import sys, pathlib, subprocess, time, tempfile, hashlib, zipfile, urllib.request
sys.path.insert(0,'src-tauri/src')
import vm
with tempfile.TemporaryDirectory() as folder:
    root=pathlib.Path(folder)
    archive=root/'fd.zip'
    urllib.request.urlretrieve('https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/distributions/1.4/FD14-FloppyEdition.zip',archive)
    assert hashlib.sha256(archive.read_bytes()).hexdigest()=='45b1fa7c52dd996c3bfa5e352ffcd410781b952a6ad629f15a4c9ec4bbaefc5a'
    floppy=zipfile.ZipFile(archive).extract('144m/x86BOOT.img',folder)
    data=dict(id='test-pc',gb=1,ram=64,cpu=1,media=floppy,snapshot='clean')
    def op(action): return vm.operate(root,dict(data,op=action))
    print(op('probe'),op('create'),op('save'),op('list'))
    cmd=vm.boot(vm.device(root,data),data)+['-display','none','-monitor','stdio']
    proc=subprocess.Popen(cmd,cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    time.sleep(12)
    log=proc.communicate(b'screendump guest.ppm\nquit\n',timeout=25)[0]
    print(log[-180:])
    import PIL.Image
    image=PIL.Image.open(root/'guest.ppm')
    image.save('guest.png')
    assert len(image.getcolors(100000))>=2
    print('Restoring',op('restore'))
