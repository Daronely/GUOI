"""Integration check for the optional language tools on a developer machine."""
import json, tempfile, subprocess, sys, shutil
from pathlib import Path
with tempfile.TemporaryDirectory() as d:
    examples = {
        "py": ("python", "print(42)"),
        "c": ("gcc", '#include <stdio.h>\nint main(void){printf("42");}'),
        "cpp": ("g++", '#include <iostream>\nint main(){std::cout << 42;}'),
        "java": ("java", "class Hello {public static void main(String[] args){System.out.println(42);}}"),
        "cs": ("dotnet", "System.Console.WriteLine(42);")
    }
    for ext, (name, code) in examples.items():
        if not shutil.which(name):
            print("SKIP", ext)
            continue
        file=Path(d)/("Hello."+ext)
        file.write_text(code, encoding="utf-8")
        out=subprocess.check_output([sys.executable,"-I","src-tauri/src/run.py"],input=json.dumps(dict(root=d,file=str(file))).encode())
        assert out.strip().endswith(b"42"), out[:400]
        print("PASS",ext)
