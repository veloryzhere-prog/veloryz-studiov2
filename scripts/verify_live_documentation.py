"""Do not call a build deployed until its exact revision is publicly served."""
import os,json,time,urllib.request,urllib.parse
from bs4 import BeautifulSoup
from xml.etree import ElementTree as ET
from pathlib import Path
base=os.environ['PAGE_URL'].rstrip('/')+'/'
expected=json.loads(Path('dist/docs/release.json').read_text())
def fetch(path):
    req=urllib.request.Request(base+path+('?' if '?' not in path else '&')+'release='+expected['commit'],headers={'Cache-Control':'no-cache','User-Agent':'VELORYZ V2 release verifier'})
    with urllib.request.urlopen(req,timeout=20) as r:return r.read()
for attempt in range(12):
    try:
        release=json.loads(fetch('docs/release.json'))
        assert release==expected,'Public deployment revision mismatch'
        index=BeautifulSoup(fetch('docs/'),'html.parser')
        assert len(index.select('#all-guides li a'))>=207
        assert all(x.has_attr('open') for x in index.select('#all-guides details'))
        article=BeautifulSoup(fetch('docs/studio/start/first-project.html'),'html.parser')
        assert 'Existing Studio operational reference' in article.get_text()
        assert 'Sources and further reading' in article.get_text()
        catalog=json.loads(fetch('docs/locales/catalog.json'))
        assert catalog==expected['catalog']
        assert {'en','id','nl','pl','sv'}<={x['id'] for x in catalog['available']}
        for loc in catalog['available']:
            assert json.loads(fetch('docs/locales/search-'+loc['id']+'.json'))['revision']==catalog['revision']
        sitemap=ET.fromstring(fetch('sitemap.xml'))
        urls=[x.text for x in sitemap.iter() if x.tag.endswith('}loc')]
        assert len(urls)>=1013 and all(x.startswith(base) for x in urls)
        print('Public V2 verification passed:',expected['commit'],len(index.select('#all-guides li a')),'guides,',len(catalog['available']),'complete locales,',len(urls),'sitemap URLs')
        break
    except Exception as exc:
        print(f'Public probe {attempt+1}: {exc}',flush=True)
        if attempt==11:raise
        time.sleep(5)
