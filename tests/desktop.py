"""Check the desktop menus, update telemetry and settings with a local Tauri fixture."""
import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = browser.new_page(viewport={"width":840,"height":540})
    p.set_default_timeout(60000)
    p.add_init_script("""window.isTauri=true;window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
    window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},transformCallback:()=>1,invoke:async(cmd,a)=>{
      if(cmd==='plugin:updater|check')return {rid:11,version:'1.64.52'};
      if(cmd==='plugin:updater|download'){
        a.onEvent.onmessage({event:'Started',data:{contentLength:8388608}});
        a.onEvent.onmessage({event:'Progress',data:{chunkLength:3145728}});
        await new Promise(r=>window.finishUpdate=r);return 12;
      }
      if(cmd==='engine')return '{}';
      return null;
    }}""")
    p.goto(os.getenv("GUOI_URL","http://localhost:5173"))
    def snap(name):
        p.wait_for_timeout(390)
        if os.getenv("GUOI_CAPTURE_DIR"):
            p.screenshot(path=os.path.join(os.environ["GUOI_CAPTURE_DIR"],name+".png"))
    def btn(name):
        p.get_by_role("button",name=name,exact=True).first.click()
    p.get_by_text("37%",exact=True).wait_for()
    assert "3.00 MiB / 8.00 MiB" in p.locator(".launchStatus").inner_text()
    snap("updating")
    p.evaluate("window.finishUpdate()")
    btn("Skip tour")
    btn("Save character")
    btn("Settings (Ctrl + ,)")
    btn("Check for updates")
    p.locator("footer .installStrip").get_by_text("37%").wait_for()
    label=p.locator(".loading").inner_text()
    assert "/s" in label and "%" not in label,label
    snap("manual-update")
    p.evaluate("window.finishUpdate()")
    p.locator(".loading").wait_for(state="hidden")
    for w,h in ((840,540),(960,630),(1300,820)):
        p.set_viewport_size({"width":w,"height":h})
        p.wait_for_timeout(450)
        for view in ["GUOI home","Editor","Project Hub","VM","Labs","Notes","Widgets","Music"]:
            btn(view)
            p.wait_for_timeout(240)
            assert p.evaluate("""()=>document.querySelector('.menuBar').getBoundingClientRect().right <
                document.querySelector('header .caption').getBoundingClientRect().left"""), (view,w)
        btn("Help menu")
        snap("help"+str(w))
        p.get_by_role("menuitem",name="Keyboard shortcuts").click()
        btn("Close dialog")
        btn("Tools menu")
        p.get_by_role("menuitem",name="Settings").click()
        p.locator(".settingsLinks").scroll_into_view_if_needed()
        snap("settings"+str(w))
        assert p.locator(".settingsLinks button").evaluate_all("els=>els.length===3 && new Set(els.map(el=>el.getBoundingClientRect().left)).size===1")
        btn("Close dialog")
        btn("Go menu")
        p.get_by_role("menuitem",name="GUOI home").click()
        p.get_by_role("button",name="View menu").press("ArrowDown")
        p.get_by_role("menuitem").first.press("ArrowRight")
        p.get_by_role("menu",name="Go").wait_for()
        p.keyboard.press("Escape")
        btn("Switch theme")
        print("PASS",w,flush=True)
