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
    "git": ("Git.Git", "git"),
    "java": ("EclipseAdoptium.Temurin.21.JDK", "java"),
}


def run(args, cwd, timeout=600):
    proc = sp.run(args, cwd=cwd, stdin=sp.DEVNULL, capture_output=True, timeout=timeout)
    if proc.returncode:
        raise ValueError((proc.stderr or proc.stdout).decode(errors='replace')[-600:] or 'Setup failed')
    return proc.stdout.decode(errors='replace').strip()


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
    pkg, exe = packages[name]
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
