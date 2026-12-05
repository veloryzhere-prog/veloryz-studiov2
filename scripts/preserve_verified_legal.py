from pathlib import Path
from shutil import copy2,copytree
import argparse,subprocess,json,re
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
    # Preserve the verified legal body and locale metadata, not the obsolete site shell.
    target=dst/key/'index.html'
    current=target.read_text(encoding='utf-8')
    previous=source.read_text(encoding='utf-8')
    footer_pattern=r'<footer\b[^>]*\bclass="[^"]*\bstudio-footer\b[^"]*"[^>]*>[\s\S]*?</footer>'
    current_footers=re.findall(footer_pattern,current)
    assert len(current_footers)==1 and 'premium-footer-docs-main' in current_footers[0], (key,'Missing approved footer')
    css_pattern=r'<link\b[^>]*\bhref="[^"]*premium-footer\.css(?:\?[^"]*)?"[^>]*>'
    current_styles=re.findall(css_pattern,current)
    assert len(current_styles)==1,(key,'Missing approved footer stylesheet')
    previous,count=re.subn(footer_pattern,lambda _: current_footers[0],previous)
    assert count==1,(key,'Expected one previous studio footer')
    previous=re.sub(css_pattern,'',previous)
    assert '</head>' in previous,(key,'Missing head')
    previous=previous.replace('</head>',current_styles[0]+'</head>',1)
    # Guard against accidental legal revision changes or a stale restored footer.
    updated=BeautifulSoup(previous,'html.parser')
    assert updated.html.get('data-legal-revision')==catalog['revision']
    assert updated.select_one('#english-policy')==soup.select_one('#english-policy'),(key,'Legal body changed')
    assert len(updated.select('footer.studio-footer.premium-footer'))==1
    assert updated.select_one('footer .premium-footer-docs-main')
    target.write_text(previous,encoding='utf-8')
copytree(old/'legal',dst/'legal',dirs_exist_ok=True)
print(f'Preserved verified legal release with {len(catalog["available"])} languages from {a.revision}')
