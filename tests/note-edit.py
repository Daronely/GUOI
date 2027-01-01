"""Regression checks for editing filtered notes and mixed-direction Markdown."""
from playwright.sync_api import sync_playwright, expect
import os,shutil
with sync_playwright() as pw:
    p=pw.chromium.launch(executable_path=shutil.which("chromium")).new_page(viewport={'width':840,'height':540})
    p.goto(os.getenv("GUOI_URL","http://localhost:5173"))
    def click(name): p.get_by_role('button',name=name,exact=True).first.click()
    click('Skip tour')
    click('Save character')
    click('Notes')
    title=p.get_by_label('Note title')
    body=p.get_by_label('Note body')
    for name in ['Shared one','Shared two']:
        click('New note')
        title.fill(name)
    p.get_by_label('Search notes').fill('Shared')
    title.fill('Revised')
    assert title.input_value()=='Revised','Renaming a search result switched to a different note'
    body.fill('## Garden\n\nسلام دوست من\n\n- [ ] Tea')
    click('Preview')
    assert p.locator('.notePrint p').first.evaluate('e=>getComputedStyle(e).direction')=='rtl'
    if os.getenv('GUOI_CAPTURE_DIR'): p.screenshot(path=os.environ['GUOI_CAPTURE_DIR']+'/preview-note.png')
    click('Edit')
    p.evaluate("""()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('guoi.note.')) throw new Error('full');orig.call(this,k,v)};window.restoreStorage=()=>{Storage.prototype.setItem=orig}}""")
    body.fill('Keep this draft')
    assert body.input_value()=='Keep this draft'
    p.evaluate("window.restoreStorage()")
    click('Retry save')
    p.reload()
    click('Notes')
    expect(body).to_have_value('Keep this draft')
    print('PASS search edit, RTL paragraphs, storage failure and retry')
