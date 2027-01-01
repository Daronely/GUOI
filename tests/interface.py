"""Run with Playwright for Python against the local Vite server."""
import os
import shutil
from playwright.sync_api import sync_playwright


def check_labs(page):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    button("Skip tour").click()
    for item, shades in [
        ("Hat", ["#ffcb5c", "#fc785f", "#6bea93", "#e3465c", "#ffcb5c", "#4ac6a5"]),
        ("Outfit", ["#fe8769", "#cd3157", "#ffffff", "#fc7ac2", "#fe8769"]),
    ]:
        for shade in shades:
            button("Next "+item).click()
            assert page.get_by_label(item+" color",exact=True).input_value() == shade
    button("Next Hair").click()
    button("Body Mint").click()
    assert page.get_by_label("Hair color",exact=True).input_value() == "#24897a"
    button("More colors").click()
    button("Body 7").click()
    assert page.get_by_label("Hair color",exact=True).input_value() not in ("#000000","#7043ba")
    button("More colors").click()
    for width,height in [(840,540),(1300,820)]:
        page.set_viewport_size(dict(width=width,height=height))
        for item, color in zip(("Hair","Hat","Outfit"), ("#c14296","#31c99f","#ffab62")):
            swatch = page.get_by_label(item+" color",exact=True)
            swatch.click(trial=True)
            assert swatch.evaluate("""el => {
                const b=el.getBoundingClientRect(), row=el.closest('.choice').getBoundingClientRect()
                return b.top>=row.top && b.bottom<=row.bottom && b.left>=row.left && b.right<=row.right
            }""")
            swatch.evaluate("""(el,value)=>{
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value)
                el.dispatchEvent(new Event('input',{bubbles:true}))
            }""",color)
            page.wait_for_function("value=>decodeURIComponent(document.querySelector('.sample img').src).includes(value)",arg=color)
    print("PASS independent character color controls at both sizes")
    button("Save character").click()
    button("Labs").first.click()
    reader = page.locator(".labs textarea")
    voice = page.get_by_label("Voice", exact=True)
    draft = "سلام، این پیش‌نویس من است."
    reader.fill(draft)
    voice.click(); button("Amir").click()
    for destination, back in [("Models", "AI"), ("GUOI home", "Labs")]:
        button(destination).first.click()
        button(back).first.click()
        assert reader.input_value() == draft
        assert voice.inner_text().strip() == "Amir"
    voice.click(); button("Gooya").click()
    button("Models").click()
    page.locator(".model").filter(has_text="Amir").get_by_role("button", name="Use").click()
    assert reader.is_visible(), "Use left the Persian reader hidden"
    assert reader.input_value() == draft and voice.inner_text().strip() == "Amir"
    page.evaluate("window.starts = 0;document.addEventListener('play', () => window.starts++, true)")
    button("Read aloud").click()
    player = page.locator("audio")
    player.wait_for(state="attached")
    page.wait_for_function("window.starts === 1")
    button("GUOI home").click()
    button("Labs").first.click()
    player.wait_for(state="attached")
    page.wait_for_timeout(600)
    print("play count after navigation", page.evaluate("window.starts"))
    assert page.evaluate("window.starts") == 1, "Previous audio restarted on returning to Labs"
    player.evaluate("element => element.play()")
    page.wait_for_function("window.starts === 2")
    reader.fill("متن بعدی")
    assert not player.count(), "Old audio is still marked ready for edited text"
    button("Read aloud").click()
    player.wait_for(state="attached")
    voice.click(); button("Gooya").click()
    assert not player.count(), "Old audio remains after switching voices"
    page.evaluate("window.delaySpeech = true")
    button("Read aloud").click()
    page.wait_for_function("!!window.completeSpeech")
    reader.fill("یک ویرایش تازه")
    page.evaluate("window.completeSpeech()")
    page.wait_for_function("!document.querySelector('.labs .actions button').disabled")
    assert not player.count(), "Late result replaced a newer draft"
    page.reload()
    button("Labs").first.click()
    assert reader.input_value() != draft
    saved = page.evaluate("JSON.parse(localStorage.character)")
    assert [saved[k] for k in ("hairColor","hatColor","outfitColor")] == ["#c14296","#31c99f","#ffab62"]


def check_gaze(page):
    page.get_by_label("Project Hub", exact=True).first.click()
    page.get_by_label("Plugins", exact=True).click()
    page.get_by_role("button", name="Install Pets").click()
    walker = page.locator(".walker")
    walker.wait_for()
    page.keyboard.press("Escape")
    # Advance only the patrol clock, leaving the pointer at the same coordinate.
    walker.evaluate("""node => {
        const patrol = node.getAnimations().find(a => a.animationName === "patrol");
        patrol.pause();
        patrol.currentTime = 0;
    }""")
    box = walker.bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] - 15)
    curious = page.locator(".walker.curious")
    curious.wait_for()
    walker.evaluate("""node => {
        const patrol = node.getAnimations().find(a => a.animationName === "patrol");
        patrol.currentTime = patrol.effect.getTiming().duration / 4;
    }""")
    curious.wait_for(state="detached", timeout=2500)
    walker.evaluate("node => node.getAnimations()[0].currentTime = 0")
    curious.wait_for(timeout=2500)
    page.emulate_media(reduced_motion="reduce")
    curious.wait_for(state="detached", timeout=2500)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1300, "height": 820})
    page.set_default_timeout(30000)
    page.add_init_script("""
        localStorage.motion="on";
        window.isTauri = true;
        window.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener(){}};
        window.__TAURI_INTERNALS__ = {
          metadata: {currentWindow: {label: "main"}},
          transformCallback: () => 1,
          invoke: async (cmd, args) => {
            if (cmd === "plugin_fetch") {
              const file = args.id ? args.id + "/plugin.json" : "index.json";
              return (await fetch("/plugins/" + file)).text();
            }
            if (cmd === "engine" && args.op !== "status") {
              if (window.delaySpeech) {
                await new Promise(resolve => { window.completeSpeech = resolve; });
              }
              return "UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
            }
            return cmd === "engine" ? JSON.stringify({speak:true, gooya:true}) : null;
          }
        };
    """)
    page.goto(os.getenv("GUOI_URL", "http://localhost:5173"))
    check_labs(page)
    check_gaze(page)
    print("PASS stationary pointer and reduced motion")
    browser.close()
    print("PASS Labs session draft and voice")
