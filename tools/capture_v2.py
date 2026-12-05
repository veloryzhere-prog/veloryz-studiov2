"""Capture actual browser views for the V2 design review."""
import argparse
import contextlib
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

BASE = '/veloryz-studiov2/'
ROUTES = {
    'market': 'design/index.html', 'detail': 'design/os-dashboards-and-saas-tabler/index.html',
    'viewer': 'design/preview/index.html?design=os-dashboards-and-saas-tabler',
    'work': 'work/index.html', 'case-study': 'work/motion-architecture/index.html',
    'services': 'services/index.html', 'process': 'process/index.html', 'contact': 'contact/index.html',
    'planner': 'create/index.html', 'docs': 'docs/index.html', 'article': 'docs/customer-handbook.html',
    'legal': 'refunds/index.html', 'motion': 'motion-hub/index.html',
    'study': 'motion/scarf/index.html', 'legacy': 'agency-experience.html',
}


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.startswith(BASE):
            path = '/' + path[len(BASE):]
        return super().translate_path(path)

    def log_message(self, *_):
        pass

    def handle(self):
        with contextlib.suppress(BrokenPipeError, ConnectionResetError):
            super().handle()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('dist', type=Path)
    ap.add_argument('output', type=Path)
    ap.add_argument('--chromium')
    opt = ap.parse_args()
    opt.output.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(opt.dist)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}' + BASE
    records = {}
    dependencies = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=opt.chromium, args=['--no-sandbox', '--enable-unsafe-swiftshader'])
        for width in (320, 390, 768, 1024, 1440, 1920):
            for motion in ('reduce', 'no-preference'):
                routes = {'home': 'index.html'}
                if motion == 'reduce' and width in (390, 768, 1440):
                    routes.update(ROUTES)
                context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion=motion)
                context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
                for name, path in routes.items():
                    page = context.new_page()
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    if name == 'home':
                        def asset(response):
                            if not response.url.startswith(base) or not response.ok:
                                return
                            rel = unquote(urlsplit(response.url).path.removeprefix(BASE))
                            file = opt.dist / rel
                            if file.is_file():
                                dependencies[rel] = sha256(file.read_bytes()).hexdigest()
                        page.on('response', asset)
                    page.goto(base + path, wait_until='load', timeout=25000)
                    page.evaluate('document.fonts.ready')
                    first = name + '-' + str(width) + '-' + motion
                    if name == 'home':
                        page.screenshot(path=opt.output / (first + '.jpg'), type='jpeg', quality=81,
                                        mask=[page.locator('video')], timeout=15000)
                    else:
                        page.screenshot(path=opt.output / (first + '.jpg'), type='jpeg', quality=81, timeout=15000)
                    records[first] = page.evaluate("""() => ({
                        title: document.title, heading: document.querySelector('h1')?.textContent?.trim(),
                        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
                        scrollHeight: document.documentElement.scrollHeight,
                        main: document.querySelector('main')?.getBoundingClientRect().toJSON(),
                        footer: document.querySelector('footer')?.getBoundingClientRect().toJSON()
                        })""") | {'errors': errors}
                    page.close()
                context.close()
        browser.close()
    (opt.output / 'screenshots.json').write_text(json.dumps(records, indent=2) + '\n')
    (opt.output / 'home-dependencies.json').write_text(json.dumps(dependencies, indent=2, sort_keys=True) + '\n')


if __name__ == '__main__':
    main()
