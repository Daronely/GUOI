"""Run against Vite with Playwright. No native window or real data required."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), ignore_default_args=["--hide-scrollbars"])
    page = browser.new_page()
    page.goto(os.getenv("GUOI_URL", "http://localhost:5173"))

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def capture(name):
        folder = os.getenv("GUOI_CAPTURE_DIR")
        if folder:
            page.screenshot(path=Path(folder) / (name + ".png"))

    click("Skip tour")
    click("Save character")
    for width, height in [(840, 540), (1300, 820)]:
        page.set_viewport_size({"width": width, "height": height})
        click("Widgets")
        for theme in ("dark", "light"):
            page.mouse.move(430, 40)
            page.wait_for_timeout(450)
            buttons = page.locator(".widgetGrid .primary")
            assert buttons.count() == 2
            assert abs(buttons.first.bounding_box()["y"] - buttons.last.bounding_box()["y"]) < 1
            capture(f"widgets-{theme}-{width}")
            for button in buttons.all():
                check = """el => getComputedStyle(el).boxShadow === 'none'
                    && Math.abs(el.getBoundingClientRect().top -
                    el.previousElementSibling.getBoundingClientRect().bottom - 12) < 1"""
                assert button.evaluate(check)
                button.hover()
                page.wait_for_timeout(200)
                assert button.evaluate(check)
            click("Switch theme")
        click("Connect to Notes")
        page.get_by_text("Create your first note", exact=True).wait_for()
        click("GUOI home")

    click("Widgets")
    click("Connect to Notes")
    click("Create your first note")
    page.get_by_label("Note title").fill("صبح آرام")
    assert page.locator(".noteItem").count() == 1
    click("GUOI home")
    page.evaluate("""() => {
        for (let k=0;k<34;k++) {
            const id=crypto.randomUUID();
            localStorage.setItem("guoi.note."+id, JSON.stringify({
                id, title:k%2 ? "یادداشت روزانه "+k : "Garden sketches "+k,
                text:"", at:k, tint:k%5, star:false, trash:false
            }))
        }
    }""")
    page.set_viewport_size({"width": 840, "height": 540})
    click("Widgets")
    click("Connect to Notes")
    picks = page.locator(".widgetPicks")
    assert picks.locator("button").count() == 35
    picks.hover()
    page.mouse.wheel(0, 280)
    page.wait_for_function("document.querySelector('.widgetPicks').scrollTop > 0")
    assert picks.evaluate("e => e.scrollWidth === e.clientWidth")
    page.wait_for_timeout(600)
    assert picks.evaluate("e => Math.abs(e.scrollTop % 43) < 1")
    capture("widgets-scroll")
    print("PASS button shadows, alignment, spacing, empty picker and long list")
