"""Mouse and resize regression checks using a deterministic Tauri test double."""

from playwright.sync_api import sync_playwright
import os, shutil

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 840, "height": 540})
    p.set_default_timeout(60000)
    p.on("pageerror", lambda e: print("ERROR", e))
    p.add_init_script(
        """window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};window.isTauri=true;window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},transformCallback:()=>1,invoke:async(c,a)=>{if(c==='plugin:updater|check'||c==='character_file')return null;if(c==='engine')return '{}';if(['connection','ask'].includes(c)){if(c==='ask'||a.action==='verify')await new Promise(r=>setTimeout(r,1250));const res=await window.native(c,a);if(res.Err)throw res.Err;return res.Ok}return 1}}"""
    )
    # Fixtures below never contact a public endpoint or store a secret on disk.
    keys = {}

    def native(c, a):
        slot = a["endpoint"], a["model"]
        if c == "ask":
            assert "key" not in a
            return (
                {"Ok": "Hello from the test model."}
                if slot in keys
                else {"Err": "Unverified"}
            )
        if a["action"] == "status":
            return {"Ok": slot in keys}
        if a["action"] == "delete":
            keys.pop(slot, None)
            return {"Ok": False}
        if a["action"] == "reveal":
            return {"Ok": keys[slot]}
        if "18678" in a["endpoint"]:
            return {
                "Err": "Cannot reach provider. Check your internet connection, server and URL."
            }
        if (
            a["key"] if a.get("key") is not None else keys.get(slot)
        ) != "fixture-secret":
            return {"Err": "API key rejected (401). Check the key and try again."}
        keys[slot] = "fixture-secret"
        return {"Ok": True}

    p.expose_function("native", native)
    p.goto(os.getenv("GUOI_URL", "http://localhost:5173"))
    L = p.locator

    def btn(s):
        p.get_by_role("button", name=s, exact=True).first.click()

    def fill(s, t):
        p.get_by_label(s, exact=True).fill(t)

    def size(w, h):
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_timeout(320)

    def cap(n):
        p.mouse.move(75, 360)
        p.wait_for_timeout(280)
        assert not p.locator(".keyPanel input[type=text]").evaluate_all(
            "els=>els.some(el=>el.value==='fixture-secret')"
        )
        if os.getenv("GUOI_CAPTURE_DIR"):
            p.screenshot(
                path=os.path.join(os.environ["GUOI_CAPTURE_DIR"], n + ".png"),
                scale="css",
            )
        print(n, flush=True)

    def wait(s):
        p.get_by_text(s, exact=False).first.wait_for()

    url = "http://127.0.0.1:18677/v1/chat/completions"
    key = "fixture-secret"
    btn("Skip tour")
    btn("Save character")
    btn("My character")
    btn("Provider")
    btn("Groq")
    cap("groq")
    btn("Provider")
    btn("Custom")
    fill("Endpoint", url)
    fill("Model", "guoi")
    fill("API key", "invalid-sample")
    btn("Show key")
    cap("revealDummy")
    btn("Hide key")
    btn("Test & save")
    wait("API key rejected")
    cap("invalid")
    fill("Endpoint", url.replace("18677", "18678"))
    fill("API key", "invalid")
    btn("Test & save")
    wait("Cannot reach")
    cap("offline")
    fill("Endpoint", url)
    fill("API key", key)
    btn("Test & save")
    cap("checking")
    assert (
        L(".chat form").bounding_box()["y"] + L(".chat form").bounding_box()["height"]
        < 519
    )
    wait("API key verified")
    cap("accepted")
    btn("Retest")
    wait("Connection verified")
    fill("API key", "invalid-replacement")
    btn("Test & save")
    wait("API key rejected")
    cap("failedReplacement")
    btn("Cancel changes")
    wait("Saved in Windows")
    btn("Show key")
    p.wait_for_function("key => document.querySelector('.keyPanel input').value===key", arg=key)
    p.wait_for_function(
        "document.querySelector('.keyPanel input').type==='password'", timeout=18000
    )
    assert key not in p.evaluate(
        "JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"
    )
    fill("Message", "Say hello in two short sentences.")
    btn("Send")
    cap("thinking")
    L(".conversation .assistant").first.wait_for()
    cap("characterReply")
    btn("Close dialog")
    btn("Labs")
    btn("Chat")
    L("summary").first.click()
    btn("Use Custom A")
    fill("Endpoint 0", url)
    fill("Model ID 0", "guoi")
    wait("Saved in Windows")
    cap("restored")
    size(1300, 820)
    fill("Chat prompt", "Name three flowers.")
    btn("Send message")
    cap("labWait")
    L(".bubble.assistant").wait_for()
    cap("labReply")
    btn("Compare")
    fill("Endpoint 1", url)
    fill("Model ID 1", "guoi")
    cap("pair")
    fill("API key B", "pending-draft")
    btn("Retest")
    wait("Connection verified")
    p.wait_for_timeout(320)
    assert p.get_by_label("API key B", exact=True).input_value() == "pending-draft", "Retesting A erased the draft in B"
    btn("Cancel changes B")
    p.get_by_role("button", name="Run benchmark").wait_for()
    btn("Run benchmark")
    cap("testing")
    wait("Benchmark complete")
    cap("compared")
    size(840, 540)
    cap("compactCompare")
    btn("Switch theme")
    cap("dayCompare")
    btn("Chat")
    btn("Remove key A")
    wait("Removed from Windows")
    cap("removed")
    assert not keys
    for w, h in [(840, 540), (1060, 690), (1536, 940)]:
        size(w, h)
        for view in ["GUOI home", "Project Hub", "Editor", "VM", "Labs"]:
            btn(view)
            cap(view + str(w))
        for tab in ["AI", "Models", "Chat", "Compare"]:
            btn(tab)
            cap(tab + str(w))
            assert L(".labs").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        btn("Switch theme")
    print("PASS")
