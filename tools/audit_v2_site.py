"""Inventory the built V2 website, including routes omitted from the sitemap."""
import argparse
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BASE = '/veloryz-studiov2/'
HOST = 'veloryzhere-prog.github.io'


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.lang = ''
        self.surface = ''
        self.ids = Counter()
        self.refs = []
        self.headings = []
        self.actions = []
        self.footers = []
        self.mains = 0
        self.heading = None
        self.action = None
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get('class') or '').split()
        if tag == 'html':
            self.lang = attrs.get('lang', '')
        if tag == 'body':
            self.surface = attrs.get('data-v2-surface', '')
        if 'id' in attrs:
            self.ids[attrs['id']] += 1
        if tag == 'main':
            self.mains += 1
        if tag == 'footer':
            self.footers.append(' '.join(classes) or 'unclassed')
        if tag == 'h1':
            self.heading = []
        if tag == 'a' and ('primary' in classes or 'solid' in classes or 'premium-footer-cta' in classes):
            self.action = []
        for key in ('href', 'src', 'poster'):
            if attrs.get(key):
                self.refs.append((tag, key, attrs[key]))

    def handle_data(self, text):
        if self.heading is not None:
            self.heading.append(text)
        if self.action is not None:
            self.action.append(text)

    def handle_endtag(self, tag):
        if tag == 'h1' and self.heading is not None:
            self.headings.append(' '.join(''.join(self.heading).split()))
            self.heading = None
        if tag == 'a' and self.action is not None:
            self.actions.append(' '.join(''.join(self.action).split()))
            self.action = None


def target_for(page, raw):
    if raw.startswith(('/', '//')):
        resolved = urlsplit(urljoin('https://' + HOST + BASE + page, raw))
    else:
        specified = urlsplit(raw)
        if not specified.scheme and not specified.netloc:
            relative = posixpath.normpath(posixpath.join(posixpath.dirname(page), unquote(specified.path))) if specified.path else page
            if relative == '.' or specified.path.endswith('/'):
                relative = posixpath.join(relative, 'index.html')
            return relative, unquote(specified.fragment)
        resolved = specified
    if resolved.netloc != HOST or not resolved.path.startswith(BASE):
        return None
    relative = unquote(resolved.path.removeprefix(BASE))
    if not relative or relative.endswith('/'):
        relative += 'index.html'
    return relative, unquote(resolved.fragment)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dist', type=Path, default=ROOT / 'dist')
    parser.add_argument('--output', type=Path, required=True)
    opt = parser.parse_args()
    dist = opt.dist
    routes = {}
    for line in (ROOT / 'content/routes.tsv').read_text().splitlines():
        if line and not line.startswith('#'):
            _, path, title, section, variant, _, purpose = line.split('|')
            routes[path] = (title, section, variant, purpose)
    catalog = json.loads((dist / 'assets/library/catalog.json').read_text())['items']
    products = {'design/' + item['id'] + '/index.html': item for item in catalog if item['enabled']}
    sitemap = ElementTree.parse(dist / 'sitemap.xml')
    indexed = {urlsplit(loc.text).path.removeprefix('/') for loc in sitemap.iter() if loc.tag.endswith('}loc')}
    raw_pages = {file.relative_to(dist).as_posix(): file.read_text(encoding='utf-8', errors='replace')
                 for file in sorted(dist.rglob('*.html'))}
    parsed = {path: Page(source) for path, source in raw_pages.items()}
    inventory = []
    for path, page in parsed.items():
        source = raw_pages[path]
        redirect = re.search(r'const destination\s*=\s*new URL\((".*?")', source)
        variant = routes.get(path, ('', '', '', ''))[2]
        if path == 'index.html':
            owner, shell = 'scripts/composed_home.py', 'frozen-home'
        elif path in products:
            owner, shell = 'content/design-market-catalog.html', 'product'
        elif path in {'design/index.html', 'design/preview/index.html'}:
            shell = 'marketplace' if path == 'design/index.html' else 'viewer'
            owner = 'content/design-' + ('market-catalog' if shell == 'marketplace' else 'preview') + '.html'
        elif redirect:
            owner = 'scripts/build_pages.py'
            shell = 'authenticated-handoff' if 'veloryz.online' in redirect[1] else 'alias'
        elif path in routes or path == 'source-map.html':
            owner, shell = 'scripts/build_pages.py', page.surface or variant or 'standard'
        elif path in indexed and path.startswith('docs/'):
            owner, shell = 'scripts/build_pages.py', 'guide'
        elif 'locale' in path or page.lang not in ('', 'en', 'en-IN'):
            owner, shell = 'standalone or localized source', 'locale-or-source'
        else:
            owner, shell = 'standalone or upstream source', 'standalone'
        links, assets, missing, broken_fragments = set(), set(), set(), set()
        for tag, key, raw in page.refs:
            if tag == 'a' and key == 'href':
                links.add(raw)
            target = target_for(path, raw)
            if not target:
                continue
            relative, fragment = target
            if relative == path and not fragment:
                continue
            file = dist / relative
            if relative.startswith('../') or not file.exists():
                missing.add(raw)
                continue
            if fragment and relative in parsed and fragment not in parsed[relative].ids:
                broken_fragments.add(raw)
            if key != 'href' or tag == 'link':
                if file.is_file():
                    assets.add((relative, file.stat().st_size))
        canonical = target_for(path, json.loads(redirect[1])) if redirect else None
        item = products.get(path)
        inventory.append(dict(
            path=path, canonical=(canonical[0] if canonical else json.loads(redirect[1]) if redirect else path),
            owner=owner, shell=shell, purpose=routes.get(path, ('', '', '', item['description'] if item else ''))[3],
            h1=page.headings if not item else [item['name']], primary_actions=page.actions,
            css_js=[raw for tag, _, raw in page.refs if tag in {'link', 'script'} and urlsplit(raw).path.endswith(('.css', '.js'))],
            footer=page.footers, locale=page.lang, bytes=(dist / path).stat().st_size,
            assets=dict(sorted(assets)), links=sorted(links), missing=sorted(missing),
            broken_fragments=sorted(broken_fragments), duplicate_ids=sorted(id_ for id_, n in page.ids.items() if n > 1),
            mains=page.mains, status='audit' if missing or broken_fragments else 'present', evidence='static HTML parse'))
    opt.output.parent.mkdir(parents=True, exist_ok=True)
    opt.output.write_text(json.dumps(dict(
        counts=dict(Counter(row['shell'] for row in inventory)), routes=len(routes), catalogue=len(products),
        homepage_sha256=sha256((dist / 'index.html').read_bytes()).hexdigest(),
        missing_routes=sorted((set(routes) | set(products) | indexed) - set(parsed)),
        pages=inventory), ensure_ascii=False, indent=2) + '\n')
    print(f'Parsed {len(inventory)} HTML documents and {len(products)} product routes.')


if __name__ == '__main__':
    main()
