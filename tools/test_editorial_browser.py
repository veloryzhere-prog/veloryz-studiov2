"""Representative browser screenshots and layout checks, using generated local V2."""
from http.server import ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

from capture_v2 import BASE, Handler

root=Path('dist').resolve()
out=Path('marketplace-qa/editorial');out.mkdir(exist_ok=True,parents=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'+BASE
routes=['work/index.html','work/studio-v2/index.html','work/motion-architecture/index.html','work/commerce-system/index.html','services/index.html','pricing/index.html','process/index.html','studio/index.html','contact/index.html','book/index.html','payments/index.html','client-workspace/index.html','docs/index.html','help/studio/index.html','support/index.html','refunds/index.html','cancellation/index.html','create/index.html','design/index.html']
checks=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MARKETPLACE_CHROMIUM'))
        for width,height in [(1440,960),(768,1024),(390,844),(320,720)]:
            ctx=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
            ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith(base) or r.request.url.startswith('data:') else r.abort())
            page=ctx.new_page()
            for route in routes:
                page.goto(base+route,wait_until='domcontentloaded')
                if route=='create/index.html': page.wait_for_selector('.bp-layout')
                if route=='design/index.html': page.wait_for_selector('.product')
                page.locator('h1').first.wait_for()
                page.evaluate('document.fonts.ready')
                overflow=page.evaluate('document.documentElement.scrollWidth > innerWidth+2')
                label=route.replace('/index.html','').replace('/','-')
                page.screenshot(path=str(out/f'{label}-{width}.png'))
                checks.append({'route':route,'width':width,'overflow':overflow})
            ctx.close()
        browser.close()
finally:
    server.shutdown()
    (out/'results.json').write_text(json.dumps(checks,indent=2))
assert not any(c['overflow'] for c in checks),[c for c in checks if c['overflow']]
print('PASS: representative first-party viewport captures and horizontal overflow checks')
