from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json
root=Path(__file__).resolve().parents[1]/'dist'
catalog=json.loads((root/'docs/locales/catalog.json').read_text())
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch();ctx=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce');page=ctx.new_page()
        page.goto(base+'docs/index.html',wait_until='domcontentloaded')
        page.locator('[data-document-search] input').fill('idempotency')
        page.wait_for_function("document.querySelector('.search-results a')!==null")
        for route in ('docs/studio/start/first-project.html','docs/studio/editor/overview.html','docs/studio/advanced/submission-recovery.html','help/studio/create-project.html'):
            url=base+route;page.goto(url,wait_until='domcontentloaded')
            sel=page.locator('[data-doc-language-select]');page.wait_for_function("!document.querySelector('[data-doc-language-select]').disabled")
            sel.select_option('en');page.wait_for_function("document.documentElement.dataset.docLocale==='en'")
            original=page.locator('.markdown').inner_text();names=sel.locator('option').all_text_contents()
            assert len(original)>500 and names==[x['label'] for x in catalog['available']]
            for loc in catalog['available'][1:]:
                sel.select_option(loc['id']);page.wait_for_function("(id)=>document.documentElement.dataset.docLocale===id",arg=loc['id'],timeout=30000)
                assert page.url==url and len(ctx.pages)==1 and sel.locator('option').all_text_contents()==names
                assert page.locator('html').get_attribute('dir')==loc['dir'] and page.locator('.markdown').inner_text()!=original
            sel.select_option('en');page.wait_for_function("document.documentElement.dataset.docLocale==='en'")
            assert page.locator('.markdown').inner_text()==original
            page.set_viewport_size({'width':390,'height':844})
            assert sel.is_visible() and page.evaluate("document.querySelector('[data-doc-language-select]').getBoundingClientRect().right<=innerWidth")
            page.set_viewport_size({'width':1280,'height':900})
        browser.close()
finally:server.shutdown()
print(f'Documentation browser smoke checks passed: {len(catalog["available"])} available locales')
