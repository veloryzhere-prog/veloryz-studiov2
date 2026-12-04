from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json

root=Path(__file__).resolve().parents[1]/'dist'
catalog=json.loads((root/'legal/locales/catalog.json').read_text())
langs=catalog['available']
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
        external=[]
        page=context.new_page()
        page.on('request',lambda req:external.append(req.url) if 'translate.google' in req.url or 'translate.googleapis' in req.url else None)
        for route in ('privacy','terms','refunds','cancellation'):
            url=base+'/'+route+'/index.html'
            page.goto(url,wait_until='domcontentloaded')
            select=page.locator('#policy-language')
            page.wait_for_function("!document.querySelector('#policy-language').disabled")
            select.select_option('en')
            page.wait_for_function("document.documentElement.dataset.policyLocale==='en'")
            english=page.locator('.legal-content').inner_text()
            names=select.locator('option').all_text_contents()
            assert names==[l['label'] for l in langs],route
            for loc in langs[1:]:
                select.select_option(loc['id'])
                page.wait_for_function("(id)=>document.documentElement.dataset.policyLocale===id",arg=loc['id'],timeout=15000)
                assert page.url==url and len(context.pages)==1,(route,loc['id'],'navigation')
                assert select.locator('option').all_text_contents()==names,(route,loc['id'],'language names')
                assert page.locator('html').get_attribute('dir')==loc['dir']
                assert page.locator('html').get_attribute('lang')==loc['lang']
                assert page.locator('.legal-content').inner_text()!=english,(route,loc['id'],'unchanged')
                assert page.locator('[data-legal-language-notice]').is_visible()
            select.select_option('en')
            page.wait_for_function("document.documentElement.dataset.policyLocale==='en'")
            assert page.locator('.legal-content').inner_text()==english,(route,'English restoration')
            page.set_viewport_size({'width':390,'height':844})
            assert select.is_visible()
            assert page.evaluate("document.querySelector('#policy-language').getBoundingClientRect().right<=innerWidth")
            page.set_viewport_size({'width':1280,'height':900})
        assert not external,external
        browser.close()
finally:
    server.shutdown()
print(f'Browser tests passed for {len(langs)} locales across four policies; same URL, original restoration, native names, RTL and mobile selector.')
