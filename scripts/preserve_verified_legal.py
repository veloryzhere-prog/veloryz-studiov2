from pathlib import Path
from shutil import copy2,copytree
import argparse,subprocess,json
from bs4 import BeautifulSoup
p=argparse.ArgumentParser();p.add_argument('previous',type=Path);p.add_argument('revision');a=p.parse_args()
paths=['content/legal','scripts/legal_pages.py','scripts/localize_legal.py','scripts/generate_legal_locales.py','dist/legal-languages.js','dist/legal-languages.css','dist/legal-reader.js','dist/legal.css']
subprocess.run(['git','diff','--exit-code',a.revision,'HEAD','--',*paths],check=True)
old=a.previous;dst=Path('dist')
catalog=json.loads((old/'legal/locales/catalog.json').read_text())
assert len(catalog['available'])>1
for key in ('privacy','terms','refunds','cancellation'):
    source=old/key/'index.html'
    soup=BeautifulSoup(source.read_text(encoding='utf-8'),'html.parser')
    assert soup.html.get('data-legal-revision')==catalog['revision']
    copy2(source,dst/key/'index.html')
copytree(old/'legal',dst/'legal',dirs_exist_ok=True)
print(f'Preserved verified legal release with {len(catalog["available"])} languages from {a.revision}')
