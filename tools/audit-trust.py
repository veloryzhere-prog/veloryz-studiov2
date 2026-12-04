"""Check Studio V2's generated routes and public trust requirements."""

from collections import Counter
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

from bs4 import BeautifulSoup

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
config = json.loads((root / 'content/siteConfig.json').read_text())
catalog = json.loads((dist / 'assets/library/catalog.json').read_text())
references = [item for item in catalog['items'] if item['enabled']]
problems = set()
counts = Counter()
allowed_contacts = {config['contactEmail'], config['supportEmail']}
metadata = ('og:type', 'og:title', 'og:description', 'og:url', 'og:image')
disallowed = re.compile(r'\blorem\s+ipsum\b|\bTODO\b|\b(?:pvt\.?\s*ltd|llc|inc\.|corporation|registered company|gstin?)\b|\bAryan Raj\b', re.I)
retired_paths = {'founder', 'reviews'}

def fail(page, message):
    problems.add(f'{page.relative_to(dist)} · {message}')


def check_link(page, href, document_ids):
    url = urlsplit(href)
    path = unquote(url.path)
    if any(segment in retired_paths for segment in path.split('/')):
        fail(page, f'link to a retired personal route {href}')
    if url.scheme == 'mailto':
        counts['contact email links'] += 1
        if path not in allowed_contacts:
            fail(page, f'unexpected contact address {path}')
    if url.netloc in {'wa.me','api.whatsapp.com'}:
        counts['WhatsApp links'] += 1
        if path != '/' + config['whatsAppNumber']:
            fail(page, f'unexpected WhatsApp destination {href}')
    if url.scheme or url.netloc:
        return
    if not path and url.fragment and unquote(url.fragment) not in document_ids:
        fail(page, f'missing navigation anchor {href}')
        return
    target = (dist / path.lstrip('/')) if path.startswith('/') else (page.parent / path)
    if not path:
        target = page
    if target.is_dir():
        target /= 'index.html'
    if not target.resolve().is_relative_to(dist) or not target.is_file():
        fail(page, f'broken internal link {href}')


for page in sorted(dist.rglob('*.html')):
    counts['HTML pages'] += 1
    html = page.read_text(encoding='utf-8')
    soup = BeautifulSoup(html, 'html.parser')
    if not (soup.title and soup.title.get_text(strip=True)):
        fail(page, 'missing title')
    for attr, value in (('name','description'), *(('property', key) for key in metadata)):
        node = soup.head.find('meta', {attr: value}) if soup.head else None
        if not (node and node.get('content', '').strip()):
            fail(page, f'missing {value} metadata')
    if match := disallowed.search(soup.get_text(' ',strip=True)):
        fail(page, f'placeholder, personal or corporate text {match.group()!r}')
    if soup.select_one('img[src*="/profile.png"]'):
        fail(page, 'personal profile image')
    navigation = set(map(id, soup.select(
        'header a[href], footer a[href], [data-studio-menu] a[href], #navigation a[href]')))
    document_ids = {node['id'] for node in soup.select('[id]')}
    for node in soup.select('a[href]'):
        href = node['href'].strip()
        if id(node) in navigation:
            counts['navigation links'] += 1
            check_link(page, href, document_ids)
        elif href.startswith(('mailto:', 'https://wa.me/', 'https://api.whatsapp.com/')):
            check_link(page, href, document_ids)

for path in retired_paths:
    if (dist / path / 'index.html').exists():
        fail(dist / path / 'index.html', 'retired route is still published')

for name in ('create', 'payments', 'client-workspace'):
    path = dist / name / 'index.html'
    soup = BeautifulSoup(path.read_text(), 'html.parser')
    forms = soup.select('main form')
    if name != 'create' and forms:
        fail(path, 'payment or workspace form is collecting direct input')
    if name == 'create':
        expected = {'name','email','projectType','reference','timeline','budget'}
        inputs = {field.get('name') for field in soup.select('main form input, main form select, main form textarea')}
        if len(forms) != 1 or inputs != expected:
            fail(path, f'unexpected enquiry fields {inputs}')

credit_page = dist / 'source-credits/index.html'
credits = BeautifulSoup(credit_page.read_text(), 'html.parser')
for item in references:
    item_id = item['id']
    demo = dist / f'design/live/{item_id}/index.html'
    record = dist / f'design/{item_id}/index.html'
    source = credits.find(id=item_id)
    if not demo.is_file() or not record.is_file() or not source or not source.find('a', href=item['source']):
        fail(credit_page, f'missing credit, design record or live HTML for {item_id}')
    else:
        counts['credited live design references'] += 1

for category, count in counts.items():
    print(f'{category}: {count}')
print(f'Findings: {len(problems)}')
for problem in sorted(problems):
    print(problem)
raise SystemExit(bool(problems))
