"""Offline regression tests for resumable engine transfers."""
import ast
import hashlib
import http.client
import io
import tempfile
import time
import unittest
import urllib.request
import urllib.error
from pathlib import Path
from unittest.mock import patch

# Isolate the same fetch function that runs in the embedded Python script.
script = Path("src-tauri/src/runtime.py")
tree = ast.parse(script.read_text(encoding="utf-8"))
tree.body = [node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == "fetch"]
exec(compile(tree, str(script), "exec"))
events = []


def report(*args):
    events.append(args)


class Response(io.BytesIO):
    def __init__(self, data, offset):
        super().__init__(data[offset:])
        self.status = 206 if offset else 200
        self.headers = {"Content-Length": str(len(data)-offset),
                        "Content-Range": f"bytes {offset}-{len(data)-1}/{len(data)}"}


class Transfers(unittest.TestCase):
    def test_interrupted(self):
        data = bytes(range(256))*2048
        for offset in (0, 12345):
            events.clear()
            with self.subTest(offset=offset), tempfile.TemporaryDirectory() as root:
                target = Path(root)/"model.onnx"
                part = target.with_suffix(".onnx.part")
                part.write_bytes(data[:12345])
                with patch.object(urllib.request, "urlopen", return_value=Response(data,offset)) as download:
                    fetch("https://example.invalid", target, hashlib.sha256(data).hexdigest())
                    self.assertEqual(download.call_args.args[0].get_header("Range"),"bytes=12345-")
                self.assertEqual(target.read_bytes(),data)
                self.assertFalse(part.exists())
                self.assertTrue(any(e[0]=="Downloading" and e[2:4]==(len(data),len(data)) for e in events))

    def test_corruption(self):
        with tempfile.TemporaryDirectory() as root, patch.object(urllib.request, "urlopen", side_effect=lambda *a,**k:Response(b"corrupt",0)):
            target=Path(root)/"model.onnx"
            with self.assertRaisesRegex(ValueError,"verification"):
                fetch("https://example.invalid",target,hashlib.sha256(b"good").hexdigest())
            self.assertFalse(target.exists())


if __name__ == "__main__":
    unittest.main()
