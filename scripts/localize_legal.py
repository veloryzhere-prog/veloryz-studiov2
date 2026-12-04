"""Create and validate same-origin legal localization packs without runtime translation services."""
from pathlib import Path
from bs4 import BeautifulSoup, Comment, NavigableString
from hashlib import sha256
import argparse
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
POLICIES = ('privacy','terms','refunds','cancellation')
LOCALES = json.loads((ROOT/'content/legal/locales.json').read_text(encoding='utf-8'))
SKIP = {'script','style','noscript','template','svg','select','option','textarea','code','pre'}
ATTRS = ('aria-label','placeholder','title','alt')
DYNAMIC = ['Motion on','Motion off','Motion settings','Full motion','Reduced motion','Use device setting','Close',
           'Choose how this website animates. Your device currently requests reduced motion. Current site mode: Full motion.',
           'Choose how this website animates. Your device currently requests reduced motion. Current site mode: Reduced motion.',
           'Choose how this website animates. Your device currently allows full motion. Current site mode: Full motion.',
           'Choose how this website animates. Your device currently allows full motion. Current site mode: Reduced motion.',
           'Language unavailable']
def dump(path,obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':')),encoding='utf-8')
def read(path):
    return json.loads(path.read_text(encoding='utf-8'))
def ident(text):
    return sha256(text.encode()).hexdigest()[:20]
def eligible(s):
    s=s.strip()
    return bool(re.search(r'[A-Za-z]{2}',s)) and not re.fullmatch(r'(?:https?://\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]+|VELORYZ(?: Studio)?|WhatsApp|GitHub|Supabase|Cloudflare|Gmail|UPI|OTP|AI|PDF|API|VLZ-[A-Z-]+[\d.]+)',s)
def blocked(el):
    return el is None or el.name in SKIP or el.find_parent(SKIP) is not None or el.get('translate')=='no' or el.find_parent(attrs={'translate':'no'}) is not None
def prepare(out):
    strings={}
    pages={}
    def add(s):
        s=s.strip()
        key=ident(s)
        if key in strings and strings[key]!=s: raise ValueError('Hash collision')
        strings[key]=s
        return key
    dynamic={s:add(s) for s in DYNAMIC}
    soups={}
    for key in POLICIES:
        path=DIST/key/'index.html'
        soup=BeautifulSoup(path.read_text(encoding='utf-8'),'html.parser')
        assert not soup.select_one('#policy-language-search,[data-legal-translate],[data-hinglish-panel]')
        page_keys=set(dynamic.values())
        for node in list(soup.body.find_all(string=True)):
            if isinstance(node,Comment) or blocked(node.parent) or not eligible(str(node)):continue
            k=add(str(node)); page_keys.add(k)
            node.insert_before(Comment('vlz-l10n:'+k))
        for el in soup.find_all(True):
            if blocked(el) and el.name!='select':continue
            attrs={}
            for a in ATTRS:
                val=el.get(a)
                if isinstance(val,str) and eligible(val):
                    k=add(val);attrs[a]=k;page_keys.add(k)
            if el.name=='meta' and el.get('name')=='description' and eligible(el.get('content','')):
                k=add(el['content']);attrs['content']=k;page_keys.add(k)
            if attrs:el['data-vlz-l10n-attrs']=json.dumps(attrs,separators=(',',':'))
        title=add(soup.title.get_text());page_keys.add(title)
        soup.html['data-legal-title']=title
        soup.html['data-legal-dynamic']=json.dumps(dynamic,separators=(',',':'))
        soup.html['data-legal-error']=dynamic['Language unavailable']
        pages[key]=sorted(page_keys)
        soups[key]=soup
    revision=sha256(json.dumps(strings,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:20]
    for key,soup in soups.items():
        soup.html['data-legal-revision']=revision
        (DIST/key/'index.html').write_text(str(soup),encoding='utf-8')
    manifest={'revision':revision,'strings':strings,'pages':pages,'locales':LOCALES}
    dump(out/'source.json',manifest)
    print(f'Extracted {len(strings)} unique policy and interface strings; revision {revision}')
def finalize(out,packs):
    source=read(out/'source.json')
    available=[LOCALES[0]]
    target=DIST/'legal/locales'
    target.mkdir(parents=True,exist_ok=True)
    for stale in target.glob('*.json'):stale.unlink()
    for locale in LOCALES[1:]:
        key=locale['id'];p=packs/(key+'.json')
        if not p.is_file():continue
        pack=read(p)
        if pack.get('revision')!=source['revision'] or pack.get('locale')!=key:raise ValueError('Stale language pack '+key)
        strings=pack.get('strings',{})
        if set(strings)!=set(source['strings']) or any(not isinstance(v,str) or not v.strip() for v in strings.values()):raise ValueError('Incomplete pack '+key)
        shutil.copyfile(p,target/p.name);available.append(locale)
    # Fail closed: no locale is advertised before its complete pack exists.
    if len(available)<2:raise RuntimeError('No complete translated locale; do not publish')
    for key in POLICIES:
        path=DIST/key/'index.html'
        soup=BeautifulSoup(path.read_text(encoding='utf-8'),'html.parser')
        select=soup.select_one('#policy-language')
        select.clear()
        for loc in available:
            option=soup.new_tag('option',value=loc['id'],lang=loc['lang'])
            option['translate']='no';option['data-dir']=loc['dir'];option['dir']='auto'
            option.string=loc['label'];select.append(option)
        path.write_text(str(soup),encoding='utf-8')
    missing=[x['id'] for x in LOCALES if x['id'] not in {a['id'] for a in available}]
    dump(target/'catalog.json',{'revision':source['revision'],'available':available,'missing':missing})
    print('Complete local language packs:',len(available),'Unavailable:',','.join(missing) or 'none')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['prepare','finalize']);p.add_argument('--out',type=Path,default=Path('legal-build'));p.add_argument('--packs',type=Path,default=Path('legal-packs'));a=p.parse_args()
    if a.mode=='prepare':prepare(a.out)
    else:finalize(a.out,a.packs)
