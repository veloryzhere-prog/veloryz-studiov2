"""Real Chromium UI regression. External frames are intercepted ONLY for the deterministic UI test."""
import contextlib, json, os, pathlib, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
CAT=json.loads((DIST/'assets/library/catalog.json').read_text())
CORE=[x for x in CAT['items'] if x['marketCore']]
OUT=ROOT/'marketplace-qa'
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(DIST),**kwargs)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
def mock(route):
    if route.request.url.startswith(base): route.continue_()
    elif route.request.resource_type=='fetch' and route.request.url.startswith('https://veloryz.online/'):
        route.fulfill(status=200,content_type='text/html',headers={'Access-Control-Allow-Origin':'*'},body='<!doctype html><html><head><title>QA fixture</title></head><body><main>Sandbox fixture for test only; not an original website.</main></body></html>')
    elif route.request.resource_type=='fetch':
        route.fulfill(status=200,content_type='text/html',headers={'Access-Control-Allow-Origin':'*'},body='<html><body>Network check fixture</body></html>')
    elif route.request.resource_type=='document':
        route.fulfill(status=200,content_type='text/html',body='<title>QA fixture — not original source</title><main>Sandbox fixture</main>')
    elif route.request.resource_type=='image' and 'raw.githubusercontent.com/nextorders/food/' in route.request.url:
        route.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60"/>')
    else: route.abort()
def width(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Horizontal overflow: '+page.url
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    ctx.route('**/*',mock)
    page=ctx.new_page()
    errors=[]
    upstream_errors=[]
    page.expose_binding('__qaReportHostError',lambda source, message: errors.append(message) if source['frame']==page.main_frame else upstream_errors.append(message))
    page.add_init_script("""window.addEventListener('error', e => {if(e.message) window.__qaReportHostError(e.message)});window.addEventListener('unhandledrejection', e => window.__qaReportHostError(String(e.reason)));""")
    # Upstream scripts run inside isolated frames; mocked network intentionally blocks their assets.
    # Keep their errors as evidence instead of treating them as marketplace shell exceptions.
    page.goto(base+'design/index.html')
    page.wait_for_selector('.product')
    assert page.locator('.results-bar h2').inner_text()=='110 designs'
    assert page.locator('.product').count()==24
    assert page.locator('.hero').count()==0
    assert page.locator('.market-heading h1').inner_text()=='Design Market'
    assert page.locator('.featured-spot').count()==1
    page.screenshot(path=str(OUT/'catalogue-desktop.png'),full_page=True)
    buttons = page.locator('.product .compare-toggle')
    for index in range(4):
        buttons.nth(index).click()
    assert page.locator('.compare-count').inner_text() == '3 of 3 selected'
    assert 'Remove a design' in page.locator('.compare-feedback').inner_text()
    page.get_by_role('button',name='Compare designs',exact=True).click()
    assert page.locator('.compare-dialog[open] th[scope=col]').count() == 3
    assert 'Recorded license' in page.locator('.compare-dialog').inner_text()
    page.locator('.compare-dialog').get_by_role('button',name='Close',exact=True).click()
    page.locator('.compare-bar').get_by_role('button',name='Clear',exact=True).click()
    page.get_by_label('Preview type').select_option('screenshot')
    assert page.locator('.product').count() >= 1
    assert page.locator('.product .state:not([data-kind=screenshot])').count() == 0
    page.get_by_role('button',name='Clear filters').click()
    page.get_by_role('button',name='Show more designs').click()
    assert page.locator('.product').count()==48
    page.locator('.product .save').first.click()
    assert page.locator('#saved-count').inner_text()=='1'
    page.locator('#saved-toggle').click()
    assert page.locator('.product').count()==1
    page.locator('#saved-toggle').click()
    for item in CORE:
        page.goto(base+'design/'+item['id']+'/index.html',wait_until='domcontentloaded')
        page.wait_for_selector('.info h1')
        assert page.locator('.info h1').inner_text()==item['name'],item['id']
        assert page.locator('.buybox a.primary').get_attribute('href').endswith('reference='+item['id'])
        assert page.locator('.media-panel a.primary').get_attribute('href').find('design='+item['id'])>=0
        assert '₹' in page.locator('.buybox .price').inner_text()
        width(page)
        page.goto(base+'design/preview/index.html?design='+item['id'],wait_until='domcontentloaded')
        page.wait_for_function('(name) => document.querySelector("#current-name").textContent===name',arg=item['name'])
        mapped=bool(item.get('localSource') or item.get('originalHtmlPath') or item.get('liveDemo') or item.get('originalChildren'))
        if mapped:
            page.wait_for_selector('#device iframe',state='attached')
            assert 'veloryz-studios' in page.locator('#preview-address').input_value()
        else:
            assert page.locator('#device').get_attribute('data-state')=='unavailable'
    # Known retired domain must never be navigated or framed.
    dead_requests=[]
    page.on('request',lambda req: dead_requests.append(req.url) if 'demo.nextorders.space' in req.url else None)
    page.goto(base+'design/preview/index.html?design=os-grocery-and-delivery-nextorders-food')
    page.wait_for_selector('#device[data-state=unavailable]')
    assert page.locator('#device iframe').count()==0
    page.wait_for_function("document.querySelector('#visible-preview-kind').textContent === 'Screenshot only'")
    assert 'Publisher demo unavailable' in page.locator('#status').inner_text()
    assert page.locator('#open-demo').get_attribute('href')=='https://github.com/nextorders/food'
    assert not dead_requests,dead_requests
    assert page.locator('#reload').is_disabled()
    assert 'raw.githubusercontent.com/nextorders/food/' in page.locator('.reference-screenshot').get_attribute('src')
    # Exact archived HTML, not a mock-generated demo. External assets are still intercepted.
    titles=[]
    for design_id in ('os-template-libraries-start-bootstrap-agency','os-template-libraries-start-bootstrap-freelancer'):
        page.goto(base+'design/preview/index.html?design='+design_id,wait_until='domcontentloaded')
        page.wait_for_selector('#device iframe',state='attached')
        frame=page.locator('#device iframe')
        assert 'allow-same-origin' not in frame.get_attribute('sandbox')
        assert 'srcdoc' in frame.evaluate('(n) => Array.from(n.attributes).map(a=>a.name)')
        inner=frame.element_handle().content_frame()
        inner.wait_for_load_state('domcontentloaded')
        title=inner.title()
        assert 'Bootstrap Theme' in title,title
        titles.append(title)
    assert titles[0]!=titles[1],titles
    sample=next(x for x in CORE if x.get('liveDemo') and not x.get('localSource') and not x.get('originalHtmlPath'))
    page.goto(base+'design/preview/index.html?design='+sample['id'])
    page.wait_for_selector('#device[data-state=unverified]')
    assert page.locator('#visible-preview-kind').inner_text() == 'Publisher demo · unverified'
    page.locator('#blank-preview').click()
    assert page.locator('#device').get_attribute('data-state')=='unavailable'
    assert page.locator('#device iframe').count()==0
    page.get_by_role('button',name='Try publisher preview').click()
    page.wait_for_selector('#device[data-state=unverified]')
    page.goto(base+'design/preview/index.html?design='+sample['id']+'&review=1')
    page.wait_for_selector('#review-dialog[open]')
    page.locator('#review-notes').fill('Local QA review')
    page.locator('#review-save').click()
    assert 'saved' in page.locator('#review-status').inner_text().lower()
    page.locator('#review-dialog form button').click()
    page.locator('button[data-device=phone]').click()
    assert page.locator('#device').get_attribute('data-device')=='phone'
    page.locator('.source-details summary').click()
    page.locator('#url-tag').click()
    assert 'veloryz-studios' not in page.locator('#preview-address').input_value()
    page.screenshot(path=str(OUT/'preview-controls-desktop.png'))
    for w,h in [(768,1024),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.goto(base+'design/index.html')
        page.wait_for_selector('.product')
        width(page)
        if w == 390:
            assert page.locator('.product').first.bounding_box()['y'] < h
        page.screenshot(path=str(OUT/f'catalogue-{w}.png'),full_page=True)
        page.goto(base+'design/'+sample['id']+'/index.html')
        page.wait_for_selector('.info h1')
        width(page)
        if w == 390:
            action = page.locator('.mobile-quote a')
            assert action.is_visible() and action.bounding_box()['y'] < h
            assert action.get_attribute('href').endswith('reference='+sample['id'])
            page.goto(base+'design/preview/index.html?design='+sample['id'])
            assert not page.locator('#catalog').is_visible()
            assert page.locator('#browse').is_visible()
            page.locator('#browse').click()
            assert page.locator('#catalog').is_visible()
            page.keyboard.press('Escape')
            assert not page.locator('#catalog').is_visible()
            page.goto(base+'design/'+sample['id']+'/index.html')
        page.screenshot(path=str(OUT/f'detail-{w}.png'),full_page=True)
    page.goto(base+'index.html')
    assert page.get_by_role('tab',name='Case study').get_attribute('aria-selected') == 'true'
    assert page.locator('#showcase-work').is_visible()
    assert not page.locator('#showcase-motion').is_visible()
    page.get_by_role('link',name='Read the case study').click()
    page.wait_for_url('**/work/index.html#studio-v2')
    page.locator('#studio-v2').wait_for(state='visible')
    (OUT/'mocked-upstream-script-errors.json').write_text(json.dumps(upstream_errors,indent=2))
    assert not errors,errors
    browser.close()
server.shutdown()
print('PASS: 110 exact product/preview routes, selection, quote handoff, saving, URL tag, review, desktop/tablet/mobile layout; external content was mocked, NOT verified.')
