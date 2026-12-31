"""Install only named tools, outside the user's project."""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import sys

packages = {
    "qemu": ("SoftwareFreedomConservancy.QEMU", "qemu-system-x86_64"),
    "php": ("PHP.PHP.NTS.8.4", "php"),
    "dotnet": ("Microsoft.DotNet.SDK.10", "dotnet"),
    "node": ("OpenJS.NodeJS.LTS", "node"),
    "native": ("BrechtSanders.WinLibs.POSIX.UCRT", "gcc"),
    "git": ("Git.Git", "git"),
    "java": ("EclipseAdoptium.Temurin.21.JDK", "java"),
}


def run(args, cwd, timeout=600):
    proc = sp.run(args, cwd=cwd, stdin=sp.DEVNULL, capture_output=True, timeout=timeout)
    if proc.returncode:
        raise ValueError((proc.stderr or proc.stdout).decode(errors='replace')[-600:] or 'Setup failed')
    return proc.stdout.decode(errors='replace').strip()


# Pinned x64 artifacts from the publishers and the Microsoft WinGet manifests.
import hashlib
import tempfile
import urllib.request
import zipfile


def fetch(url, digest, dest):
    with urllib.request.urlopen(url, timeout=90) as response, dest.open('wb') as out:
        shutil.copyfileobj(response, out)
    with dest.open('rb') as src:
        if hashlib.file_digest(src, 'sha256').hexdigest() != digest:
            raise ValueError('Package verification failed. Nothing was installed.')


def private_php(storage):
    folder = storage/'php-8.4.29'
    if (folder/'php.exe').is_file():
        return folder/'php.exe'
    with tempfile.TemporaryDirectory(dir=storage) as temp:
        archive = Path(temp)/'php.zip'
        filename = 'php-8.4.29-nts-Win32-vs17-x64.zip'
        for prefix in ('','archives/'):
            try:
                fetch('https://downloads.php.net/~windows/releases/'+prefix+filename,
                      'ed349675f2a8d34dd19867285465ee594e24157c4969c1fe7538366892f0eaa6',archive)
                break
            except urllib.error.HTTPError as error:
                if prefix or error.code != 404:
                    raise
        unpacked = Path(temp)/'php'
        with zipfile.ZipFile(archive) as package:
            package.extractall(unpacked)
        run([str(unpacked/'php.exe'),'--version'],unpacked,30)
        unpacked.rename(folder)
    return folder/'php.exe'


def qemu_installer(storage):
    with tempfile.TemporaryDirectory(dir=storage) as temp:
        installer = Path(temp)/'qemu-setup.exe'
        fetch('https://qemu.weilnetz.de/w64/2026/qemu-w64-setup-20261218.exe',
              '43314f79211c787b33cbee2647fd7dadeb95d805643c34613279663177a1e64a', installer)
        # ShellExecute shows the normal Windows elevation prompt if needed.
        import ctypes
        if ctypes.windll.shell32.IsUserAnAdmin():
            run([str(installer),'/S'],temp,900)
        else:
            ps = Path(os.environ['SystemRoot'])/'System32/WindowsPowerShell/v1.0/powershell.exe'
            run([str(ps),'-NoProfile','-Command',
                 "$p=Start-Process -FilePath '.\\qemu-setup.exe' -Verb RunAs -ArgumentList '/S' -Wait -PassThru -ErrorAction Stop; exit $p.ExitCode"],temp,900)


def setup(storage, args):
    refresh_path()
    name = args['name']
    install = args['op'] == 'install'
    if name == 'python':
        return sys.version.split()[0]
    if name == 'jedi':
        if install:
            run([sys.executable,'-I','-m','pip','--isolated','install','--only-binary=:all:','jedi-language-server==0.45.1'], storage)
        if not importlib.util.find_spec('jedi_language_server'):
            raise ValueError('Install Jedi to enable Python completion.')
        return 'Jedi ready'
    if name == 'web':
        folder = storage/'language-tools'
        if install:
            if not shutil.which('npm'):
                setup(storage,dict(name='node',op='install'))
            folder.mkdir(exist_ok=True)
            run([shutil.which('npm') or 'npm','install','--ignore-scripts','--no-audit','--no-fund',
                 'vscode-langservers-extracted@4.10.0','typescript-language-server@5.1.3','typescript@5.9.3'], folder)
        if not all((folder/'node_modules'/path).exists() for path in
                   ['vscode-langservers-extracted/bin/vscode-html-language-server','typescript-language-server/lib/cli.mjs']):
            raise ValueError('Install the web language servers first.')
        return 'HTML · CSS · JSON · JS · TS ready'
    if name == 'php' and os.name == 'nt':
        private = storage/'php-8.4.29/php.exe'
        if install:
            try:
                private = private_php(storage)
            except (OSError,ValueError) as error:
                if 'verification failed' in str(error) or not shutil.which('winget'):
                    raise
                # WinGet can install the VC++ runtime dependency on clean PCs.
        if private.is_file():
            if args['op']=='path': return str(private)
            return run([str(private),'--version'],storage,30).splitlines()[0]
    pkg, exe = packages[name]
    if install and name=='qemu' and not shutil.which('winget') and os.name=='nt':
        qemu_installer(storage)
        refresh_path()
        install = False
    if install:
        winget = shutil.which('winget')
        if not winget:
            raise ValueError('Install or update Microsoft App Installer, then try again.')
        run([winget,'install','--id',pkg,'--exact','--source','winget','--silent',
             '--accept-source-agreements','--accept-package-agreements','--disable-interactivity'],storage,1200)
        refresh_path()
    path = shutil.which(exe)
    if not path:
        raise ValueError(f'{pkg} not found. Install it or restart GUOI after setup.')
    if name == 'php' and args['op'] == 'path':
        return path
    if name == 'native' and not shutil.which('g++'):
        raise ValueError('G++ not found. Check WinLibs and restart GUOI.')
    if name == 'dotnet':
        versions = run([path,'--list-sdks'],storage)
        if not any(row.startswith('10.') for row in versions.splitlines()):
            raise ValueError('Install the .NET 10 SDK for single-file C#.')
        return '.NET 10 SDK ready'
    return run([path,'--version'],storage,30).splitlines()[0][:94]


if __name__ == '__main__':
    req = json.load(sys.stdin.buffer)
    try:
        print(json.dumps({'result':setup(Path(req['storage']),req['args'])}))
    except Exception as error:
        print(json.dumps({'error':str(error)}))
