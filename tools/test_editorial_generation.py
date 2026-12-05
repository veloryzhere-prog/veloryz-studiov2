"""Check editorial page ownership, approved footer links and the Work anchor."""
import json
from pathlib import Path

from bs4 import BeautifulSoup

root = Path('dist')
routes = (
    'work/index.html', 'work/studio-v2/index.html', 'services/index.html',
    'docs/index.html', 'design/index.html', 'create/index.html', 'refunds/index.html',
    'cancellation/index.html',
)
inventory = json.loads(Path('marketplace-qa/editorial-generated.json').read_text())
for route in routes:
    assert route in inventory, route
    page = BeautifulSoup((root / route).read_text(encoding='utf-8'), 'html.parser')
    assert page.body.get('data-v2-surface'), route
    if route != 'create/index.html':
        footer = page.select('footer.premium-footer')
        assert len(footer) == 1, route
        assert len(footer[0].select('nav.premium-footer-docs a')) == 4, route
        assert len(footer[0].select('a.premium-footer-policy')) == 4, route
home = BeautifulSoup((root / 'index.html').read_text(encoding='utf-8'), 'html.parser')
assert not home.body.has_attr('data-v2-surface')
work = BeautifulSoup((root / 'work/index.html').read_text(encoding='utf-8'), 'html.parser')
assert work.select_one('#studio-v2 a[href="studio-v2/index.html"]')
print('PASS: generated editorial shells, approved footer links, case-study anchor and homepage scope')
