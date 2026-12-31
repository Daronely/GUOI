"""GUOI QEMU backend. Only attach owned disks and read-only local installation media."""
from pathlib import Path
import json, os, re, shutil, subprocess, sys, time

def binary(tool):
    exe=Path(os.environ.get('ProgramFiles','C:/Program Files'))/'qemu'/(tool+'.exe')
    if exe.exists(): return str(exe)
    found=shutil.which(tool)
    if found: return found
    raise ValueError("Install QEMU for Windows, then reopen GUOI.")

def command(exe,*args):
    result=subprocess.run([binary(exe),*map(str,args)],capture_output=True,timeout=90)
    if result.returncode: raise ValueError(result.stderr.decode(errors='replace')[:500])
    return result.stdout.decode()

def number(n,low,high):
    n=int(n)
    if not low<=n<=high: raise ValueError('Outside hardware limits.')
    return str(n)

def device(root,data):
    tag=data['id']
    if not re.fullmatch('[a-z0-9-]{6,52}',tag):raise ValueError('Invalid machine')
    disk=root/(tag+'.qcow2')
    return disk

def boot(disk,data):
    args=[binary('qemu-system-x86_64'),'-name','GUOI '+disk.stem,'-m',number(data['ram'],16,32768),'-smp',number(data['cpu'],1,16),'-machine','pc,accel=tcg','-nic','none','-drive','if=ide,format=qcow2,file='+str(disk).replace(',',',,')]
    if data.get('media'):
        media=Path(data['media'])
        if not media.is_absolute() or not media.is_file() or media.suffix.lower() not in ('.iso','.img','.ima'):
            raise ValueError('Choose a local ISO or floppy disk image.')
        cd=media.suffix.lower()=='.iso'
        args+=['-drive',('media=cdrom' if cd else 'if=floppy')+',readonly=on,format=raw,file='+str(media).replace(',',',,'),'-boot','once='+('d' if cd else 'a')]
    return args

def operate(root,data):
    op=data['op']
    if op=='probe':return command('qemu-system-x86_64','--version').splitlines()[0]
    disk=device(root,data)
    if op=='create':
        root.mkdir(parents=True,exist_ok=True)
        if disk.exists():raise ValueError('That disk already exists.')
        command('qemu-img','create','-f','qcow2',disk,number(data['gb'],1,512)+'G')
        return 'Disk created'
    if not disk.exists(): raise ValueError('Disk unavailable')
    if op=='start':
        with disk.with_suffix('.log').open('wb') as log:
            proc=subprocess.Popen(boot(disk,data),stdin=subprocess.DEVNULL,stdout=log,stderr=log)
        time.sleep(1)
        if proc.poll() is not None:raise ValueError(disk.with_suffix('.log').read_text(errors='replace')[:500])
        return 'Running in QEMU. Shut down inside the guest before taking a snapshot.'
    if op=='list':
        return [x['name'] for x in json.loads(command('qemu-img','info','--output=json',disk)).get('snapshots',[])]
    if op in ('save','restore'):
        name=data['snapshot']
        if not re.fullmatch('[A-Za-z0-9][A-Za-z0-9_-]{0,39}',name):raise ValueError('Use letters, numbers, underscores or hyphens.')
        if op=='save' and name in operate(root,{**data,'op':'list'}):raise ValueError('Choose another snapshot name.')
        command('qemu-img','snapshot','-c' if op=='save' else '-a',name,disk)
        return 'Snapshot saved' if op=='save' else 'Disk restored'
    raise ValueError('Unknown machine operation.')

if __name__=='__main__':
    req=json.load(sys.stdin.buffer)
    try:print(json.dumps({'result':operate(Path(req['storage'])/'machines',req['args'])}))
    except Exception as e:print(json.dumps({'error':str(e)}))
