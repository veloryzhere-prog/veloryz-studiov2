"""Check the real heading after motion, and after switching locales with motion enabled."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from hashlib import sha256
import json,re,sys
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist').resolve()
catalog=json.loads((root/'docs/locales/catalog.json').read_text())
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for motion in ('no-preference','reduce'):
            ctx=browser.new_context(viewport={'width':1280,'height':900},reduced_motion=motion)
            page=ctx.new_page()
            page.goto(base+'docs/index.html',wait_until='domcontentloaded')
            sel=page.locator('[data-doc-language-select]')
            page.wait_for_function("!document.querySelector('[data-doc-language-select]').disabled")
            heading=page.locator('h1[data-page-title]')
            key=sha256(b'Documentation').hexdigest()[:20]
            assert heading.evaluate("(el)=>[...el.childNodes].some(n=>n.nodeType===8&&n.data==='vlz-doc:"+key+"')"), 'Localization marker removed by animation'
            page.wait_for_timeout(900)
            assert heading.inner_text().strip()=='Documentation',heading.inner_text()
            assert not re.search(r'vlz-(?:doc|l10n):[0-9a-f]{20}',page.locator('body').inner_text())
            for loc in catalog['available'][1:]:
                pack=json.loads((root/'docs/locales'/(loc['id']+'.json')).read_text())
                sel.select_option(loc['id'])
                page.wait_for_function("(id)=>document.documentElement.dataset.docLocale===id",arg=loc['id'],timeout=30000)
                assert heading.inner_text().strip()==pack['strings'][key],(loc['id'],heading.inner_text())
                assert not re.search(r'vlz-(?:doc|l10n):[0-9a-f]{20}',page.locator('body').inner_text())
            sel.select_option('en')
            page.wait_for_function("document.documentElement.dataset.docLocale==='en'")
            assert heading.inner_text().strip()=='Documentation'
            ctx.close()
        browser.close()
finally:server.shutdown()
print('Documentation heading verified in full and reduced motion, with all available languages.')
