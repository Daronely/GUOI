"""Reopen a different note while the notebook is already on screen."""
from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as pw:
    p = pw.chromium.launch(executable_path=shutil.which("chromium")).new_page()
    p.add_init_script("""window.isTauri=true;
    window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
    window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},
    transformCallback:fn=>fn,invoke:async(c,a)=>{
        if(c==='plugin:event|listen'&&a.event==='tray-action')window.fromWidget=a.handler;
        if(c==='engine')return '{}';
        return null;
    }}""")
    p.goto("http://localhost:5173")
    def click(name):
        p.get_by_role("button",name=name,exact=True).first.click()
    click("Skip tour")
    click("Save character")
    click("Notes")
    click("New note")
    title = p.get_by_label("Note title")
    title.fill("Original")
    source = p.evaluate("localStorage.lastNote")
    click("New note")
    title.fill("Other")
    p.get_by_label("Search notes").fill("Other")
    click("Preview")
    p.evaluate("id=>window.fromWidget({payload:'note:'+id})",source)
    p.wait_for_timeout(400)
    print("Opened",title.input_value())
    assert title.input_value() == "Original"
    assert p.get_by_label("Note body").is_visible()
    print("PASS source, search and preview")
