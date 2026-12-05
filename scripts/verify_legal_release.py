import json
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlsplit, unquote
import re

root = Path(__file__).resolve().parents[1] / 'dist'
keys = ('privacy','terms','refunds','cancellation')
def soup(path):
    assert path.is_file(), f'Missing {path}'
    return BeautifulSoup(path.read_text(encoding='utf-8'), 'html.parser')
for key in keys:
    p = root / key / 'index.html'
    s = soup(p)
    options = [x.get('value') for x in s.select('#policy-language option')]
    catalog = json.loads((root/'legal/locales/catalog.json').read_text(encoding='utf-8'))
    assert options == [x['id'] for x in catalog['available']] and len(options)==len(set(options))
    assert len(options)>1 and 'en' in options
    assert not any('kota' in str(x).lower() for x in options)
    assert not s.select_one('#policy-language-search,[data-legal-translate],[data-hinglish-panel]')
    assert s.select_one('[data-legal-language-notice][hidden]') and s.select_one('#english-policy')
    assert s.html.get('data-legal-revision')==catalog['revision']
    assert len(s.select('nav.legal-tabs a')) == 4
    assert len(s.select('[data-legal-section]')) >= 8
    assert not re.search(r'\[(?:verified|insert actual|publication date|name, designation)', s.get_text(), re.I)
    assert (root/'legal/downloads'/f'{key}-v1.1.txt').is_file()
    for a in s.select('.legal-content a[href], .legal-tabs a[href]'):
        href = a['href']; u = urlsplit(href)
        if not u.scheme and not u.netloc and u.path:
            target = (p.parent / unquote(u.path)).resolve()
            assert target.exists(), (key,href)
for p in [root/'docs/customer-handbook.html',root/'docs/studio/technical-handbook.html',root/'docs/index.html']:
    soup(p)
assert len(list((root/'docs/customer').glob('chapter-*.html'))) == 12
assert len(list((root/'docs/technical').glob('chapter-*.html'))) == 12
assert 'customer-handbook.html' in (root/'guide-index.js').read_text()
assert 'technical-handbook.html' in (root/'guide-index.js').read_text()
assert 'V5' not in (root/'guide-index.js').read_text()
import verify_documentation_release  # full original documentation regression gate
print('Legal release checks passed: 4 pages, validated local language packs, downloads and local legal links.')
