"""Exercise the compact Editor using a temporary in-memory Tauri bridge."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 840, "height": 540})
    page.add_init_script("""
        window.isTauri = true;
        window.starts = 0;
        window.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener(){}};
        const files = {};
        window.__TAURI_INTERNALS__ = {
          metadata: {currentWindow: {label: "main"}},
          transformCallback: () => 1,
          invoke: async (cmd, a) => {
            if (cmd === "plugin:dialog|open") return "C:/Garden";
            if (cmd === "inspect") return {path:"C:/Garden", repo:false, changes:[], history:[], branches:[]};
            if (cmd === "terminal" && a.op === "start") window.starts++;
            if (cmd === "plugin_fetch")
              return (await fetch("/plugins/"+(a.id?a.id+"/plugin.json":"index.json"))).text();
            if (cmd === "web_preview") throw "Install PHP from Tool setup first.";
            if (cmd === "utility" && a.kind === "setup")
                return new Promise(r=>window.phpDone=()=>r("PHP 8.4"));
            if (cmd === "engine") return "{}";
            if (cmd === "disk") {
              if (a.op === "list") return Object.keys(files).map(name=>[name,false]);
              if (a.op === "save") files[a.relative]=a.text;
              if (a.op === "file") files[a.relative]="";
              if (a.op === "read") return files[a.relative];
            }
            return null;
          }
        };
    """)
    page.on("dialog",lambda d:d.accept())
    page.goto(os.getenv("GUOI_URL", "http://localhost:5173"))

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def create(name, code):
        click("New file (Ctrl + N)")
        page.fill("form input", name)
        page.locator("form button").first.click()
        page.locator(".cm-content").first.click()
        page.keyboard.insert_text(code)
        expect(page.locator(".editor .bar .dot")).to_be_visible()

    click("Skip tour")
    click("Save character")
    page.locator(".shelf").get_by_role("button", name="Editor", exact=True).click()
    page.locator(".codeStart .primary").click()
    create("a-very-long-dashboard-name-for-an-invoice.html", "<h1>Preview</h1>")
    click("Live preview")
    click("Terminal")
    shell = page.locator(".xterm").element_handle()
    click("Quiet mode")
    expect(page.locator("iframe")).to_be_hidden()
    assert not shell.is_visible()
    page.keyboard.press("Escape")
    expect(page.locator("iframe")).to_be_visible()
    assert shell.is_visible()
    click("Commands")
    page.locator(".palette").get_by_role("button", name="Terminal").click()
    expect(page.locator(".palette")).to_have_count(0)
    expect(page.locator(".docked textarea")).to_be_focused()
    assert page.evaluate("window.starts") == 1 and shell.is_visible()
    print("PASS Quiet mode, preview restoration and terminal reuse")
    click("Terminal")
    click("Live preview")
    for n in range(3):
        create(f"page-{n}-dashboard-invoice-comments-current-module.css", "body{}")
    tabs = page.locator(".tabrow button")
    expect(tabs).to_have_count(4)
    assert tabs.evaluate_all("""els => els.every(e =>
        e.scrollWidth <= e.clientWidth+1 && e.querySelector('b') &&
        e.querySelector('span').scrollWidth > e.querySelector('span').clientWidth)""")
    tabs.last.click()
    assert tabs.first.get_attribute("data-tip").endswith(".html")
    print("PASS long filenames, unsaved markers and tab switching")
    def capture(name):
        if os.getenv("GUOI_CAPTURE_DIR"):
            page.mouse.move(40,430)
            page.wait_for_timeout(360)
            page.screenshot(path=os.path.join(os.environ["GUOI_CAPTURE_DIR"],name+".png"))

    click("File menu")
    capture("menu")
    page.get_by_role("menuitem", name="Save", exact=False).click()
    expect(page.locator(".bar .dot")).to_have_count(0)
    click("Editor menu")
    page.keyboard.press("Escape")
    expect(page.locator(".menuList")).to_have_count(0)
    create("index.php", "<?php echo 42; ?>")
    click("Run file")
    expect(page.locator(".package")).to_have_count(1)
    expect(page.locator(".package")).to_contain_text("Web Lens")
    capture("php")
    click("PHP 8.4 · Open Tool setup")
    capture("tools")
    click("PHP & CSS → Web Lens")
    click("Install Web Lens")
    expect(page.get_by_label("Remove Web Lens")).to_be_visible()
    click("Close dialog")
    click("Run file")
    expect(page.locator(".phpIntro")).to_be_visible()
    click("Install PHP")
    status=page.locator("footer .installStrip")
    expect(status).to_contain_text("PHP")
    assert status.evaluate("""el=>{const b=el.getBoundingClientRect(),f=el.closest('footer').getBoundingClientRect();
        return b.top>=f.top && b.bottom<=f.bottom && b.right<=f.right && b.width>110}""")
    capture("php-install")
    page.evaluate("window.phpDone()")
    expect(status).to_have_count(0)
    click("Close dialog")
    click("Plugins")
    expect(page.get_by_label("Install Pets")).to_be_visible()
    page.get_by_label("Search plugins").fill("php")
    expect(page.get_by_label("Remove Web Lens")).to_be_visible()
    page.get_by_label("Search plugins").fill("Pip")
    click("Install Pets")
    page.locator(".package summary").click()
    capture("pets")
    click("Bird")
    click("Close dialog")
    page.evaluate("window.dispatchEvent(new CustomEvent('activity',{detail:'Five active minutes'}))")
    expect(page.locator(".sessionTime")).to_have_count(0)
    page.evaluate("window.dispatchEvent(new CustomEvent('activity',{detail:'Success'}))")
    page.wait_for_function("""()=>{const e=document.querySelector('.sessionTime'),bird=document.querySelector('.bird');
      if(!e || !bird)return false;
      const a=e.getBoundingClientRect(),b=bird.getBoundingClientRect();
      return Math.abs(a.top-b.bottom)<4 && b.left>a.left-12 && b.right<a.right+12}""", timeout=5000)
    capture("perch")
    click("Settings (Ctrl + ,)")
    capture("settings")
    click("Close dialog")
    click("Labs")
    click("Labs menu")
    page.get_by_role("menuitem",name="Benchmark").click()
    capture("benchmark")
    expect(page.locator(".modelRoom .setups fieldset")).to_have_count(2)
    print("PASS menu save, PHP discovery, global Pets, perch and benchmark")
    browser.close()
