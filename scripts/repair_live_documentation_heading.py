"""Patch only the known published documentation heading animation, refusing stale artifacts."""
from pathlib import Path
import urllib.request,os,re,sys
from hashlib import sha256
base=os.environ['PAGES_BASE_URL'].rstrip('/')+'/'
root=Path('dist')
fingerprints=['index.html','docs/index.html','docs/locales/catalog.json','sitemap.xml','knowledge-motion.js']
def fetch(path):
    request=urllib.request.Request(base+path+'?heading-hotfix='+os.environ['GITHUB_SHA'],headers={'Cache-Control':'no-cache','User-Agent':'VELORYZ documentation hotfix verifier'})
    with urllib.request.urlopen(request,timeout=30) as response:return response.read()
if sys.argv[1]=='check':
    for p in fingerprints:
        expected=(root/p).read_bytes()
        actual=fetch(p)
        assert sha256(actual).digest()==sha256(expected).digest(),f'Published site no longer matches verified artifact: {p}; refusing rollback'
    print('Live website matches verified baseline; scoped heading patch allowed.')
elif sys.argv[1]=='patch':
    p=root/'knowledge-motion.js'
    old=p.read_text(encoding='utf-8')
    new=Path('fixed-knowledge-motion.js').read_text(encoding='utf-8')
    assert 'e.textContent=t.firstChild.textContent,t.firstChild.replaceWith(e)' in old
    assert 'data-doc-revision' in new
    p.write_text(new,encoding='utf-8')
    pattern=r'(src="(?:\.\./)*knowledge-motion\.js)(?:\?[^"]*)?"'
    count=0
    for prefix in ('docs','help'):
        for html in (root/prefix).rglob('*.html'):
            source=html.read_text(encoding='utf-8')
            changed,n=re.subn(pattern,lambda m:m[1]+'?v=localized-heading-20261205"',source)
            if n:html.write_text(changed,encoding='utf-8');count+=n
    assert count>0,'No documentation script references updated'
    print(f'Updated only heading animation bundle and {count} documentation script URLs.')
else:raise ValueError('Unknown mode')
