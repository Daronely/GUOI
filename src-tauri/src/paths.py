import os
from pathlib import Path
def refresh_path():
    if os.name != 'nt':
        return
    import winreg
    extra = []
    for hive, key in [(winreg.HKEY_LOCAL_MACHINE, r'SYSTEM\CurrentControlSet\Control\Session Manager\Environment'),
                      (winreg.HKEY_CURRENT_USER, 'Environment')]:
        try:
            with winreg.OpenKey(hive, key) as handle:
                extra.append(os.path.expandvars(winreg.QueryValueEx(handle, 'Path')[0]))
        except OSError:
            pass
    base = Path(os.environ['ProgramFiles'])
    extra.extend(str(base / name) for name in ['qemu','dotnet','nodejs','Git/cmd'])
    extra.append(str(Path(os.environ['LOCALAPPDATA'])/'Microsoft/WinGet/Links'))
    os.environ['PATH'] = os.pathsep.join(extra + [os.environ['PATH']])


refresh_path()
