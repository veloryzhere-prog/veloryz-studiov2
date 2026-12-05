
"""Production UI checks; uses local static hosting, never submits a real enquiry."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
        page=context.new_page()
        homepage_errors=[]
        page.on('pageerror',lambda error:homepage_errors.append(str(error)))
        page.goto(base,wait_until='load')
        assert page.locator('[data-live-preview]').count()==1
        assert page.locator('#showcase-preview video').count()==0
        page.locator('[data-live-select="2"]').click()
        page.locator('[data-demo-add]').click()
        assert page.locator('[data-demo-count]').inner_text()=='1'
        page.locator('[data-live-select="1"]').click()
        page.locator('[data-demo-range]').click()
        assert page.locator('[data-demo-metric]').inner_text()=='48,920'
        assert int(page.locator('[data-scarf-player]').get_attribute('data-frame-count'))>25
        assert page.locator('#scarf input[type=range]').count()==0
        assert page.locator('[data-scarf-toggle]').count()==1
        page.get_by_role('tab',name='Project Creator').click()
        assert page.locator('#showcase-creator').is_visible()
        page.get_by_role('tab',name='Website Preview').click()
        assert page.locator('[data-live-preview]').is_visible()
        assert not homepage_errors,homepage_errors
        context.close()
        context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(base+'create/index.html',wait_until='load')
        assert page.url.endswith('/create/index.html'),(page.url,errors)
        field=page.locator('[data-field=projectName]')
        try:field.fill('Unsaved regression check')
        except Exception as exc:raise AssertionError((page.url,errors)) from exc
        page.reload(wait_until='domcontentloaded')
        assert field.input_value()==''
        field.fill('Saved regression check')
        page.locator('[data-action=save-draft]').click()
        page.reload(wait_until='domcontentloaded')
        assert field.input_value()==''
        page.locator('[data-action=resume-draft]').click()
        assert field.input_value()=='Saved regression check'
        page.locator('[data-action=restart]').click()
        assert field.input_value()==''
        field.fill('Second independent draft')
        page.locator('[data-action=save-draft]').click()
        page.reload(wait_until='domcontentloaded')
        assert page.locator('[data-saved-choice] option').count()==2
        assert field.input_value()==''
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.goto(base,wait_until='domcontentloaded')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()
print('Live interface controls, original scarf asset count, new/resume brief behavior and mobile layout checks passed.')
