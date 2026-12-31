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
            if (cmd === "engine") return "{}";
            if (cmd === "disk") {
              if (a.op === "list") return Object.keys(files).map(name=>[name,false]);
              if (a.op === "file") files[a.relative]="";
              if (a.op === "read") return files[a.relative];
            }
            return null;
          }
        };
    """)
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
    browser.close()
