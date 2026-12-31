"""Run with Playwright for Python against the local Vite server."""
import os
import shutil
from playwright.sync_api import sync_playwright


def check_labs(page):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    button("Skip tour").click()
    button("Save character").click()
    button("Labs").first.click()
    reader = page.locator(".labs textarea")
    voice = page.get_by_label("Voice", exact=True)
    draft = "سلام، این پیش‌نویس من است."
    reader.fill(draft)
    voice.select_option("speak")
    for destination, back in [("Models", "AI"), ("GUOI home", "Labs")]:
        button(destination).first.click()
        button(back).first.click()
        assert reader.input_value() == draft
        assert voice.input_value() == "speak"
    page.reload()
    button("Labs").first.click()
    assert reader.input_value() != draft


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1300, "height": 820})
    page.set_default_timeout(30000)
    page.add_init_script("""
        window.isTauri = true;
        window.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener(){}};
        window.__TAURI_INTERNALS__ = {
          metadata: {currentWindow: {label: "main"}},
          transformCallback: () => 1,
          invoke: async cmd => cmd === "engine" ? "{}" : null
        };
    """)
    page.goto(os.getenv("GUOI_URL", "http://localhost:5173"))
    check_labs(page)
    browser.close()
    print("PASS Labs session draft and voice")
