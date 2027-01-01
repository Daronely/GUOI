import base64
import io
import math
import os
import shutil
import wave
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

with sync_playwright() as pw, TemporaryDirectory() as root:
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    page = browser.new_page(
        device_scale_factor=1, viewport={"width": 1300, "height": 820}
    )
    page.set_default_timeout(9000)
    page.on("pageerror", lambda e: print("SCRIPT ERROR", e, flush=True))
    page.add_init_script("""window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};localStorage.motion='on';window.isTauri=true;window.seq=0;window.events={};window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},transformCallback:cb=>{window.events[++window.seq]=cb;return window.seq},invoke:async(cmd,args)=>{if(cmd==='plugin:updater|check'){await new Promise(r=>setTimeout(r,230));return null}if(cmd==='plugin:dialog|open')return null;if(cmd==='plugin_fetch')return await (await fetch('/plugins/'+(args.id?args.id+'/plugin.json':'index.json'))).text();if(cmd==='character_file')return null;if(cmd==='plugin:event|listen'){window[args.event]=window.events[args.handler];return 1}
 if(cmd==='engine'){
 if(args.op==='status')return JSON.stringify({gooya:true,chat:true})
 if(args.op==='installVoice')return await new Promise(r=>window.endInstall=r)
 if(args.op==='chat')return 'Project Hub → Open project.'
 return window.wave}
 if(cmd==='connection'){
  if(args.action==='status')return !!window.savedConnection
  if(args.action==='delete')return window.savedConnection=false
  if(args.action==='verify')return window.savedConnection=true
 }
 if(cmd==='ask')return 'Select Open project from Project Hub.'
 if(cmd==='export_wave'){window.saved=args.audio;return true}return 1}}""")
    page.goto("http://localhost:5173/")
    L = page.locator

    def click(t):
        loc = L('[data-tip="' + t + '"]') if isinstance(t, str) else t
        loc.first.click()
        page.wait_for_timeout(170)

    def btn(t):
        click(page.get_by_role("button", name=t, exact=True))

    def cap(t):
        page.mouse.move(600, 510)
        page.wait_for_timeout(700)
        if os.getenv("GUOI_CAPTURE_DIR"):
            page.screenshot(
                path=os.path.join(os.environ["GUOI_CAPTURE_DIR"], t + ".png"),
                scale="css",
            )

    def size(w, h):
        page.set_viewport_size(dict(width=w, height=h))

    buf = io.BytesIO()
    with wave.open(buf, "wb") as out:
        out.setparams((1, 1, 8000, 0, "NONE", "NONE"))
        out.writeframes(
            bytes(
                128 + int(95 * math.sin(i * 0.18) * math.sin(i * 0.002))
                for i in range(64000)
            )
        )
    page.evaluate("s=>window.wave=s", base64.b64encode(buf.getvalue()).decode())
    btn("Skip tour")
    btn("Save character")
    for w, h, name in [(1300, 820, "home"), (840, 540, "small")]:
        size(w, h)
        cap(name)
        for selector in [".shelf button>span", ".shelf button strong"]:
            ys = L(selector).evaluate_all(
                "els=>els.map(e=>e.getBoundingClientRect().top)"
            )
            assert len(ys) >= 4 and max(ys) - min(ys) < 2, (selector, ys)
    size(1300, 820)
    click("Always on top")
    page.wait_for_timeout(1000)
    assert L("header .pinned").evaluate(
        "el=>getComputedStyle(el,'::before').opacity==='1'"
    )
    click("Unpin window")
    page.keyboard.press("Alt+3")
    size(840, 540)
    cap("miniEditor")
    size(1300, 820)
    page.keyboard.press("Alt+1")
    click("Editor")
    cap("desk")
    click("Editor plugins")
    cap("editorPlugins")
    click("Close dialog")
    btn("New folder")
    cap("create")
    click("Close dialog")
    click("VM")
    cap("vm")
    click("Labs")
    cap("voice")
    btn("Read aloud")
    cap("wave")
    assert (
        L(".peaks span").count() == 96 and L(".waveTrack").bounding_box()["height"] > 36
    )
    btn("Pause recording")
    L(".waveTrack input").click()
    btn("Mute")
    btn("Unmute")
    btn("Play recording")
    assert L("audio").evaluate("el=>el.currentTime>3")
    btn("Download WAV")
    assert page.evaluate("window.saved===window.wave")
    btn("Chat")
    cap("chat")
    L('[aria-label="Chat prompt"]').fill("Where can I open projects?")
    btn("Send message")
    cap("response")
    btn("Compare")
    L('[aria-label="Model ID 1"]').fill("local-demo")
    btn("Test & save")
    btn("Run benchmark")
    cap("bench")
    assert L(".modelRoom section").count() == 2
    L('[aria-label="Benchmark prompt"]').fill("A different question")
    assert L(".modelRoom section").count() == 0
    assert not page.get_by_text("Benchmark complete").count()
    btn("Models")
    cap("library")
    click("Plugins")
    btn("Install Pets")
    click("Close dialog")
    btn("Install Amir · Persian")
    page.evaluate(
        """()=>window["engine-progress"]({payload:{stage:"Downloading",file:"amir.onnx",done:23000000,total:63000000,speed:525000}})"""
    )
    cap("transfer")
    assert "36%" in L(".installStrip").inner_text()
    assert L("footer .installStrip").inner_text().find("36%") >= 0
    assert L(".walker").bounding_box()["y"] < L("footer .installStrip").bounding_box()["y"]
    page.evaluate(
        """()=>window["engine-progress"]({payload:{stage:"Preparing Python environment",file:"",done:0,total:0,speed:0}})"""
    )
    cap("setup")
    page.evaluate('()=>window.endInstall("")')
    click("Plugins")
    click(L(".package summary"))
    btn("Kitten")
    btn("Big cat")
    btn("Bird")
    click("Close dialog")
    btn("AI")
    cap("bird")
    bird = L(".bird")
    page.wait_for_function("document.querySelector('.bird').dataset.pose==='rest'")
    assert bird.locator(".wing").evaluate("w=>getComputedStyle(w).animationName==='none'")
    bird.click()
    L(".pipLove").wait_for()
    cap("heart")
    page.wait_for_function("document.querySelector('.bird').dataset.pose==='flight'", timeout=13000)
    page.wait_for_function("document.querySelector('.bird').dataset.pose==='rest'")
    for width,height in [(840,540),(1300,820)]:
        size(width,height)
        page.wait_for_timeout(400)
        box=bird.bounding_box()
        assert box['x']>=0 and box['x']+box['width']<=width
        assert L('.labTabs button').evaluate_all("""(els,b)=>els.some(e=>{
            const r=e.getBoundingClientRect()
            return Math.abs(r.top-b.y-b.height)<5 && r.left < b.x+20 && r.right>b.x+20
        })""",box),box
    print("PASS WAV export, studio, benchmark, download, bird")
