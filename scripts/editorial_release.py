"""Scoped first-party editorial enhancement and deterministic build inventory."""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import hashlib
import json
import re

GENERATED = {}
UTILITY = {'create/index.html'}
SCENE = {'motion-hub/index.html','design/preview/index.html','agency-experience.html','design-experience.html'}
def editorial_page(path, html, relative):
    # The homepage, upstream demos, handoffs and aliases retain their own owners.
    if path == 'index.html' or '<main>' not in html and '<main ' not in html and path not in UTILITY:
        return html
    if path in SCENE:
        return html
    if 'class="atlas-page' not in html and 'data-market=' not in html and path not in UTILITY:
        return html
    html = re.sub(r'<body\b', '<body data-editorial="precision"', html, count=1)
    css = escape(relative(path,'editorial-precision.css?v=1'),quote=True)
    return html.replace('</head>',f'<link rel="stylesheet" href="{css}"></head>',1)

class Inventory(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.links=[]; self.styles=[]; self.scripts=[]; self.footers=[]; self.headings=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='a' and 'href' in a: self.links.append(a['href'])
        if tag=='link' and a.get('rel')=='stylesheet': self.styles.append(a.get('href',''))
        if tag=='script' and 'src' in a: self.scripts.append(a['src'])
        if tag=='footer': self.footers.append(a.get('class',''))
        if tag=='h1': self.headings+=1

def record_generated(path,html):
    p=Inventory(); p.feed(html)
    GENERATED[path]={'sha256':hashlib.sha256(html.encode()).hexdigest(),'styles':p.styles,'scripts':p.scripts,'footers':p.footers,'h1':p.headings,'links':p.links,'duplicate_ids':sorted({i for i in p.ids if p.ids.count(i)>1}),'editorial':'data-editorial="precision"' in html}
def write_inventory(dist):
    output=dist/'build-inventory.json'
    output.write_text(json.dumps(GENERATED,sort_keys=True,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
