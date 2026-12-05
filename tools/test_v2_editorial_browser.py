"""Exercise the actual non-home templates under the GitHub Pages base path."""
import os
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import json
import threading

from playwright.sync_api import expect, sync_playwright

from capture_v2 import BASE, Handler, ROUTES

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('VELORYZ_QA_DIR', ROOT / 'marketplace-qa'))
OUT.mkdir(exist_ok=True, parents=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT / 'dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}' + BASE

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('MARKETPLACE_CHROMIUM'),
                                          args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, reduced_motion='reduce')
    context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    page = context.new_page()
    page.goto(base+'create/index.html')
    page.locator('[data-field=projectName]').fill('QA responsive planner')
    page.locator('[data-field=goal]').fill('Use an offline local workspace to test a project brief.')
    page.locator('.bp-button-primary[type=submit]').tap()
    expect(page.locator('#bp-title')).to_have_text('Business')
    expect(page.locator('[data-field=businessName]')).to_be_visible()
    with page.expect_download() as event:
        page.locator('[data-action=save-exit]').tap()
        expect(page.get_by_role('dialog')).to_contain_text('Keep this brief?')
        page.get_by_role('button', name='Download copy', exact=True).tap()
    download = event.value
    draft = OUT / 'planner-roundtrip.json'
    download.save_as(draft)
    assert json.loads(draft.read_text())['draft']['projectName'] == 'QA responsive planner'
    page.keyboard.press('Escape')
    with page.expect_file_chooser() as event:
        page.get_by_role('button', name='Import project brief').tap()
    event.value.set_files(draft)
    page.get_by_role('button', name='Import this brief').tap()
    expect(page.locator('[data-field=projectName]')).to_have_value('QA responsive planner')
    expect(page.locator('.bp-button-primary[type=submit]')).to_be_in_viewport()
    page.screenshot(path=str(OUT / 'planner-import-mobile.png'))

    page.goto(base+'report-bug/index.html')
    for name, value in [('route','/design/'), ('device','Chromium emulation'), ('steps','Open catalogue'),
                        ('observed','Example only'), ('expected','Example expected state')]:
        page.locator(f'[name={name}]').fill(value)
    page.get_by_role('button', name='Review report').tap()
    expect(page.locator('#report-review')).to_be_focused()
    expect(page.locator('#report-copy')).to_contain_text('Open catalogue')
    assert page.locator('#report-email').get_attribute('href').startswith('mailto:help@veloryz.online')
    page.locator('[name=steps]').fill('Updated example')
    expect(page.locator('#report-review')).to_be_hidden()

    page.goto(base+'docs/customer-handbook.html')
    page.get_by_text('Browse customer guides').tap()
    expect(page.get_by_role('navigation', name='Documentation').get_by_text('All documentation')).to_be_visible()
    page.locator('.mobile-outline summary').tap()
    page.locator('.mobile-outline a').first.tap()
    assert '#' in page.url

    page.goto(base+'design/index.html')
    page.get_by_role('link', name='Menu', exact=True).tap()
    expect(page.get_by_role('dialog', name='Explore VELORYZ')).to_be_visible()
    page.get_by_role('button',name='Motion settings').tap()
    expect(page.get_by_role('dialog',name='Motion settings')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_role('button',name='Motion settings')).to_be_focused()
    page.keyboard.press('Escape')
    expect(page.get_by_role('link',name='Menu',exact=True)).to_be_focused()

    findings = []
    for width in (320, 360, 390, 480, 768, 1024, 1280, 1440, 1920, 2560):
        page.set_viewport_size({'width': width, 'height': 900})
        for name, route in ROUTES.items():
            page.goto(base+route, wait_until='domcontentloaded')
            if name in {'market','detail'}:
                page.locator('#market-app h1').wait_for()
            if name == 'planner':
                page.locator('#bp-title').wait_for()
            result = page.evaluate("() => ({width: innerWidth, scroll: document.documentElement.scrollWidth})")
            if result['scroll'] > result['width']+2:
                findings.append({'page': name, 'viewport': width, **result})
    (OUT/'responsive-shells.json').write_text(json.dumps({'viewport_checks': len(ROUTES)*10, 'overflow': findings}, indent=2))
    assert not findings, findings
    browser.close()
server.shutdown()
print(f'PASS: {len(ROUTES)*10} viewport checks, mobile draft import, report preview, article navigation and motion-menu focus.')
