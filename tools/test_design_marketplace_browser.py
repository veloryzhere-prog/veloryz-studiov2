"""Real Chromium UI regression. External frames are intercepted ONLY for the deterministic UI test."""
import contextlib, json, os, pathlib, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import expect, sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
CAT=json.loads((DIST/'assets/library/catalog.json').read_text())
ACTIVE=[x for x in CAT['items'] if x['enabled']]
CORE=[x for x in ACTIVE if x['marketCore']]
OUT=ROOT/'marketplace-qa'
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(DIST),**kwargs)
    def log_message(self,*args): pass
    def handle(self):
        with contextlib.suppress(BrokenPipeError, ConnectionResetError):
            super().handle()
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
    browser=pw.chromium.launch(headless=True, executable_path=os.environ.get('MARKETPLACE_CHROMIUM'),
                               args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    ctx=browser.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    ctx.route('**/*',mock)
    # Upstream frames can throw when their external dependencies are intentionally blocked.
    errors=[]
    ctx.add_init_script('''if (window === window.top) {
        window.addEventListener('error', event => {
            if (event.error) console.error('Studio QA: ' + event.error.stack);
        });
        window.addEventListener('unhandledrejection', event => console.error('Studio QA: ' + event.reason));
    }''')
    ctx.on('console',lambda message: errors.append(message.text) if message.text.startswith('Studio QA:') else None)
    page=ctx.new_page()
    page.goto(base+'design/index.html')
    page.wait_for_selector('.product')
    assert page.locator('.results-bar h2').inner_text()==f'{len(ACTIVE)} designs'
    assert page.locator('.product').count()==24
    assert page.locator('.hero').count()==0
    assert page.locator('.market-heading h1').inner_text()=='Design marketplace'
    page.screenshot(path=str(OUT/'catalogue-desktop.png'),full_page=True)
    page.get_by_role('button',name='Show more designs').click()
    assert page.locator('.product').count()==48
    page.locator('.product .save').first.click()
    assert page.locator('#saved-count').inner_text()=='1'
    page.locator('#saved-toggle').click()
    assert page.locator('.product').count()==1
    page.locator('#saved-toggle').click()

    page.locator('.compare-button').nth(0).click()
    page.locator('.compare-button').nth(1).click()
    page.get_by_role('button', name='Compare (2)', exact=True).click()
    comparison=page.get_by_role('dialog',name='Compare designs')
    assert comparison.is_visible()
    assert comparison.get_by_role('columnheader').count()==3
    assert comparison.get_by_role('rowheader',name='Recorded license').is_visible()
    page.keyboard.press('Escape')
    assert not comparison.is_visible()
    assert page.get_by_role('button',name='Compare (2)',exact=True).evaluate('(button) => button===document.activeElement')
    page.get_by_role('button',name='Remove ',exact=False).first.click()
    page.get_by_role('button',name='Remove ',exact=False).first.click()
    assert not page.locator('.compare-tray').is_visible()

    page.get_by_role('button',name='UI components',exact=True).click()
    assert 'Motion+%26+Components' in page.url
    expected=[item for item in ACTIVE if item['category']=='Motion & Components']
    assert page.locator('.results-bar h2').inner_text()==f'{len(expected)} designs'
    page.reload()
    assert page.get_by_role('button',name='UI components',exact=True).get_attribute('aria-pressed')=='true'
    page.get_by_role('searchbox',name='Search design marketplace').fill('magic ui')
    hits = sum('magic ui' in ' '.join((x['name'], x['category'], x['author'], x['description'])).lower() for x in expected)
    assert page.locator('.results-bar h2').inner_text() == f"{hits} {'design' if hits == 1 else 'designs'}"
    page.get_by_role('button',name='Remove category filter: Motion & Components').click()
    assert 'category=' not in page.url
    page.go_back()
    assert 'category=' in page.url
    page.get_by_role('button',name='Clear filters').click()
    assert page.locator('.results-bar h2').inner_text()==f'{len(ACTIVE)} designs'

    page.goto(base+'design/index.html?collection=core')
    assert page.locator('.results-bar h2').inner_text()==f'{len(CORE)} designs'
    page.get_by_role('button',name='Remove collection filter:',exact=False).click()
    assert page.locator('.results-bar h2').inner_text()==f'{len(ACTIVE)} designs'
    outside_core=next(x for x in ACTIVE if x not in CORE and x['name'] not in [y['name'] for y in CORE])
    page.get_by_role('searchbox', name='Search design marketplace').fill(outside_core['name'])
    assert page.locator('.product h3').get_by_role('link', name=outside_core['name'], exact=True).count()
    search = page.get_by_role('searchbox', name='Search design marketplace')
    page.get_by_role('button',name='Remove search filter:',exact=False).click()
    expect(search).to_be_focused()
    expect(search).to_have_value('')
    assert 'q=' not in page.url
    sorter = page.get_by_label('Sort by')
    sorter.select_option('low')
    expect(page.locator('.filter-count')).to_have_text('')
    page.get_by_role('button',name='Remove sort filter:',exact=False).click()
    expect(sorter).to_have_value('featured')
    assert 'sort=' not in page.url
    page.close()
    page=ctx.new_page()
    page.goto(base+'design/preview/index.html?design=unknown-record')
    expect(page.locator('#current-name')).to_have_text('Design not found')
    assert page.locator('#device iframe').count()==0
    assert page.locator('#use-design').is_hidden()

    for item in CORE:
        page.goto(base+'design/'+item['id']+'/index.html',wait_until='domcontentloaded')
        page.wait_for_selector('.info h1')
        assert page.locator('.info h1').inner_text()==item['name'],item['id']
        assert page.locator('.buybox a.primary').get_attribute('href')==base+'create/index.html?reference='+item['id']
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
    page.locator('#use-design').click()
    page.wait_for_url('**/create/index.html?reference=os-template-libraries-start-bootstrap-freelancer')
    expect(page.locator('[data-brief-reference]')).to_contain_text('Start Bootstrap Freelancer')
    expect(page.locator('[data-field=projectName]')).to_be_visible()
    sample=next(x for x in CORE if x.get('liveDemo') and not x.get('localSource') and not x.get('originalHtmlPath'))
    page.goto(base+'design/preview/index.html?design='+sample['id'])
    page.wait_for_selector('#device[data-state=unverified]')
    assert 'not independently verified' in page.locator('#status').inner_text()
    page.locator('#blank-preview').click()
    assert page.locator('#device').get_attribute('data-state')=='unavailable'
    assert page.locator('#device iframe').count()==0
    page.get_by_role('button',name='Try embedding anyway').click()
    page.wait_for_selector('#device[data-state=unverified]')
    page.goto(base+'design/preview/index.html?design='+sample['id']+'&review=1')
    page.wait_for_selector('#review-dialog[open]')
    page.locator('#review-notes').fill('Local QA review')
    page.locator('#review-save').click()
    assert 'saved' in page.locator('#review-status').inner_text().lower()
    page.locator('#review-dialog form button').click()
    page.locator('button[data-device=phone]').click()
    assert page.locator('#device').get_attribute('data-device')=='phone'
    page.locator('#source-address summary').click()
    page.locator('#url-tag').click()
    assert 'veloryz-studios' not in page.locator('#preview-address').input_value()
    page.locator('#source-address summary').press('Escape')
    assert not page.locator('#source-address').evaluate('(details) => details.open')
    page.screenshot(path=str(OUT/'preview-controls-desktop.png'))
    page.goto(base+'design/preview/index.html?design=os-dashboards-and-saas-tabler')
    page.locator('#show-screenshot').click()
    page.wait_for_selector('#device[data-state=screenshot] img')
    assert page.locator('#open-demo').is_visible()
    page.locator('#show-screenshot').click()
    page.wait_for_selector('#device[data-state=ready], #device[data-state=unverified]')

    page.close()
    for w,h in [(768,1024),(390,844),(320,720)]:
        page=ctx.new_page()
        page.set_viewport_size({'width':w,'height':h})
        page.goto(base+'design/index.html')
        page.wait_for_selector('.product')
        width(page)
        page.screenshot(path=str(OUT/f'catalogue-{w}.png'),full_page=True)
        page.goto(base+'design/'+sample['id']+'/index.html')
        page.wait_for_selector('.info h1')
        width(page)
        page.screenshot(path=str(OUT/f'detail-{w}.png'),full_page=True)
        page.goto(base)
        page.wait_for_selector('.home-market-categories')
        width(page)
        category_link=page.get_by_role('link',name='UI components Interface patterns and motion libraries.')
        expect(category_link).to_have_attribute('href','design/index.html?category=Motion+%26+Components#browse-designs')
        page.goto(base+category_link.get_attribute('href'),wait_until='domcontentloaded')
        expect(page.get_by_role('button',name='UI components',exact=True)).to_have_attribute('aria-pressed','true')
        page.wait_for_selector('.product')
        width(page)
        page.close()
    page=ctx.new_page()
    page.goto(base+'index.html')
    expect(page.get_by_role('tab',name='Website Preview')).to_have_attribute('aria-selected','true')
    page.get_by_role('tab',name='Project Creator').click()
    expect(page.get_by_role('tab',name='Project Creator')).to_have_attribute('aria-selected','true')
    expect(page.locator('#showcase-creator')).to_be_visible()
    page.close()
    page=ctx.new_page()
    page.goto(base+'work/index.html')
    page.locator('#studio-v2').get_by_role('link',name='Read case study').click()
    page.wait_for_url('**/work/studio-v2/index.html')
    expect(page.get_by_role('heading',name='VELORYZ Studio V2',exact=True)).to_be_visible()
    page.close()
    touch=browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    touch.route('**/*',mock)
    page=touch.new_page()
    page.goto(base)
    expect(page.locator('.premium-footer')).to_have_count(1)
    expect(page.locator('.premium-footer a[href="mailto:contact@veloryz.online"]')).to_have_count(1)
    page.locator('.home-directory .hero-directory a[href="design/index.html"]').tap()
    page.wait_for_url('**/design/index.html',wait_until='domcontentloaded')
    expect(page.locator('.premium-footer')).to_have_count(1)
    expect(page.locator('.premium-footer a[href="../privacy/index.html"]')).to_have_count(1)
    products=page.locator('.product')
    assert products.nth(1).bounding_box()['y'] > products.nth(0).bounding_box()['y']
    assert page.locator('.save').first.bounding_box()['height']>=44
    assert page.locator('.feature-wall').evaluate('(rail) => rail.scrollWidth > rail.clientWidth')
    page.locator('.filters summary').tap()
    panel=page.locator('.filter-fields').bounding_box()
    assert 0<=panel['x']<=panel['x']+panel['width']<=390
    page.get_by_text('Starting budget',exact=True).locator('..').locator('select').select_option('15000')
    assert 'budget=15000' in page.url
    page.get_by_role('button',name='Done',exact=True).tap()
    assert not page.locator('.filters').evaluate('(details) => details.open')

    page.goto(base+'design/preview/index.html?design=os-dashboards-and-saas-tabler')
    page.wait_for_selector('#device[data-state=unverified]')
    assert page.locator('#device').bounding_box()['height']>=300
    assert page.locator('#open-demo').bounding_box()['height']>=44
    page.locator('#browse').tap()
    expect(page.locator('#browse')).to_have_attribute('aria-expanded','true')
    assert page.locator('#canvas').evaluate('(stage) => stage.inert')
    page.keyboard.press('Shift+Tab')
    assert page.evaluate("document.activeElement.closest('#catalog') !== null")
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.id") == 'close-browse'
    page.locator('#browse-backdrop').tap(position={'x':377,'y':200})
    assert not page.locator('#canvas').evaluate('(stage) => stage.inert')
    page.locator('#source-address summary').tap()
    expect(page.locator('#preview-address')).to_be_visible()
    width(page)
    touch.close()
    assert not errors,errors
    browser.close()
server.shutdown()
print('PASS: 110 exact product/preview routes, comparison, filters, saving, quote handoff, URL tag, review, source image, distinct bundled archives, homepage links, desktop/tablet/mobile layout and touch controls. External content used test fixtures.')
