"""Regression gate: retain every original article and verify its rendered route and index."""
from bs4 import BeautifulSoup
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit
import json
from build_pages import docs, original_docs, source_bodies, source_references, article_url, CONTENT, DIST

expected = set(original_docs)
assert len(expected) >= 171, ('Original documentation library shrank',len(expected))
assert sum(map(len,source_bodies.values()))==323, 'Original source record inventory changed'
assert sum(map(len,source_references.values()))==1215, 'Original source references missing'
assert expected <= set(docs)
index_text=(DIST/'guide-index.js').read_text(encoding='utf-8').strip()
indexed={x['path'] for x in json.loads(index_text.removeprefix('window.VELORYZ_GUIDES = ').removesuffix(';'))}
assert expected <= indexed
sitemap={urlsplit(x.text).path.lstrip('/') for x in ET.parse(DIST/'sitemap.xml').getroot().iter() if x.tag.endswith('}loc')}
assert expected <= sitemap
words=0
for path in sorted(expected):
    entry=docs[path]
    original=original_docs[path]['content']
    assert entry['content'].endswith(original), (path,'Original article body replaced')
    p=DIST/path
    assert p.is_file(), (path,'Missing route')
    soup=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
    article=soup.select_one('article[data-document] .markdown')
    assert article is not None,(path,'Redirect or missing body')
    assert soup.select_one('.article-nav') and soup.select_one('.mobile-article-nav'),(path,'Missing article navigation')
    assert soup.select_one('article[data-document] h1').get_text(strip=True)==entry['title']
    for source, body in source_bodies[path]:
        assert body in entry['content'], (path,source,'Original source body lost')
    urls={a.get('href') for a in article.select('a[href]')}
    for ref in source_references.get(path,[]):
        assert article_url(path,ref['url']) in urls, (path,'Missing source reference',ref['url'])
    n=len(article.get_text(' ',strip=True).split())
    assert n>=int(len(original.split())*.70),(path,'Rendered content substantially shortened',n)
    assert not soup.select_one('meta[http-equiv=refresh]')
    ids={el['id'] for el in soup.select('[id]')}
    for link in soup.select('.article-toc a[href^="#"],.mobile-outline a[href^="#"]'):
        assert link['href'][1:] in ids,(path,'Broken heading link',link['href'])
    words+=n
landing=BeautifulSoup((DIST/'docs/index.html').read_text(encoding='utf-8'),'html.parser')
assert len({a.get('href') for a in landing.select('#all-guides a[href]')})>=len(expected)
assert len(docs)>=len(expected)+26
print(f'Documentation release passed: {len(expected)} original guides; {len(docs)} total; {words:,} rendered words in restored guides; original URLs, search, sitemap, article bodies and heading links verified.')

locale_catalog=json.loads((DIST/'docs/locales/catalog.json').read_text(encoding='utf-8'))
assert locale_catalog['pageCount']>=len(docs) and locale_catalog['sectionCount']>len(docs)
for locale in locale_catalog['available']:
    idx=json.loads((DIST/'docs/locales'/('search-'+locale['id']+'.json')).read_text(encoding='utf-8'))
    assert idx['revision']==locale_catalog['revision'] and len(idx['rows'])==locale_catalog['sectionCount']
    assert expected <= {r['path'] for r in idx['rows']}
print('Full-text index and locale catalog passed.')

# This exact corpus already passed five-locale Chromium verification. Do not downgrade it.
assert {'en','id','nl','pl','sv'} <= {x['id'] for x in locale_catalog['available']}, 'Previously verified documentation translations were lost'
print('All 323 original source bodies and 1,215 references retained, no verified locale regression.')

# Validate the actual staged public footer after old legal pages and locale packs are restored.
from build_pages import routes, active
from urllib.parse import unquote
required={'index.html','work/index.html','design/index.html','motion-hub/index.html','docs/index.html','help/studio/index.html','privacy/index.html','terms/index.html','refunds/index.html','cancellation/index.html'} | set(docs) | {x['path'] for x in active}
for path in sorted(required | set(routes)):
    p=DIST/path
    page=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
    footers=page.select('footer.studio-footer')
    if path not in required and not footers:
        continue # Dedicated workspace/redirect layouts have their own navigation.
    assert len(footers)==1 and 'premium-footer' in footers[0].get('class',[]),(path,'Missing approved footer')
    link=footers[0].select_one('a.premium-footer-docs-main[href]')
    assert link is not None,(path,'Missing View documentation link')
    assert (p.parent/unquote(urlsplit(link['href']).path)).resolve()==(DIST/'docs/index.html').resolve(),(path,'Incorrect documentation destination')
    assert any(urlsplit(a.get('href','')).path.endswith('premium-footer.css') for a in page.select('link[rel=stylesheet]')),(path,'Missing footer CSS')
print(f'Approved footer and documentation destination verified across {len(required)} required public routes.')
