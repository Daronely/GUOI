"""Check both Editor entry points against a simulated file picker."""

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
            if (cmd === "plugin:dialog|open") return a.options.directory ? "C:/Garden" : "C:/Garden/hello.md";
            if (cmd === "create_directory") window.created=a;
            if (cmd === "inspect") window.loaded=a;
            if (cmd === "disk" && a.op==="read" && a.relative==="hello.md") return "A little garden";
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

    click("Skip tour")
    click("Save character")
    page.locator(".shelf").get_by_role("button", name="Editor", exact=True).click()
    page.locator(".codeStart").get_by_role("button", name="New folder").click()
    page.fill("[role=dialog] form input", "Snow")
    page.locator("[role=dialog] form button").first.click()
    page.wait_for_function("window.loaded?.path==='C:/Garden/Snow'")
    assert page.evaluate(
        "window.created.name==='Snow' && window.created.parent==='C:/Garden'"
    )
    page.reload()
    page.locator(".shelf").get_by_role("button", name="Editor", exact=True).click()
    page.locator(".codeStart").get_by_role("button", name="Open file").click()
    expect(page.locator(".cm-content").first).to_have_text("A little garden")
    click("GUOI home")
    click("File menu")
    page.get_by_role("menuitem",name="Open file",exact=True).click()
    expect(page.locator(".cm-content").first).to_have_text("A little garden")
    assert page.evaluate("window.loaded.action === 'browse'")
    print("PASS new folder, Editor file and Home file menu")
