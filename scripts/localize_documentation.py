"""Prepare first-party locale packs and a complete section-level search index."""
from pathlib import Path
from hashlib import sha256
from bs4 import BeautifulSoup,Comment
import json,argparse
from build_pages import docs,routes,DIST,CONTENT
from localize_legal import eligible,blocked,ATTRS,DYNAMIC,ident,dump,read

TARGETS=set('en hinglish hi bho bn mai mr gu pa ta te kn ml or ur as ne sa de fr es pt it ru ja zh ko ar tr id nl vi th pl sv fa'.split())
LOCALES=[x for x in read(CONTENT/'legal/locales.json') if x['id'] in TARGETS]
DYNAMIC_DOC=DYNAMIC+['Choose language','Translation unavailable','Search unavailable','No matching sections','More results','Results','Machine-generated translation; verify important instructions against the original English text.']
LANDING=[p for p,r in routes.items() if r['variant'] in {'docs','studio-docs','help','assistant','project-guides','field-guides'}]
def prepare(out):
    strings={};pages={};search=[]
    def add(v):
        v=v.strip();key=ident(v)
        if key in strings and strings[key]!=v:raise ValueError('Hash collision')
        strings[key]=v
        return key
    dynamic={s:add(s) for s in DYNAMIC_DOC}
    for page in sorted(set(docs)|set(LANDING)):
        path=DIST/page;soup=BeautifulSoup(path.read_text(encoding='utf-8'),'html.parser')
        shell=BeautifulSoup('<div class="doc-language-control"><span aria-hidden="true">◎</span><select data-doc-language-select aria-label="Choose language" disabled><option value="en" lang="en" translate="no">English</option></select><span role="status" data-doc-language-status></span></div><p class="doc-language-note" data-doc-language-note hidden>Machine-generated translation; verify important instructions against the original English text.</p>','html.parser')
        main=soup.select_one('main#main')
        assert main is not None,page
        for node in list(shell.contents):main.insert_before(node)
        keys=set(dynamic.values())
        for node in list(soup.body.find_all(string=True)):
            if isinstance(node,Comment) or blocked(node.parent) or not eligible(str(node)):continue
            key=add(str(node));keys.add(key);node.insert_before(Comment('vlz-doc:'+key))
        for el in soup.find_all(True):
            if blocked(el) and el.name!='select':continue
            attrs={}
            for a in ATTRS:
                value=el.get(a)
                if isinstance(value,str) and eligible(value):
                    key=add(value);keys.add(key);attrs[a]=key
            if attrs:el['data-doc-attrs']=json.dumps(attrs,separators=(',',':'))
        title=add(soup.title.get_text());keys.add(title);soup.html['data-doc-title']=title
        soup.html['data-doc-dynamic']=json.dumps(dynamic,separators=(',',':'))
        if page in docs:
            doc=docs[page];body=soup.select_one('.markdown');title=add(doc['title']);category=add(doc['category']);summary=add(doc['summary'])
            keys.update([title,category,summary])
            section={'anchor':'','heading':title,'parts':[summary],'literal':[]}
            def flush():
                if section['parts'] or section['literal']:search.append({'path':page,'title':title,'category':category,**section})
            for el in body.find_all(['h2','h3','h4','h5','p','li','tr','pre']):
                if el.find_parent(['li','tr','pre']):continue
                if el.name in ('h2','h3','h4','h5') and el.get('id'):
                    flush();section={'anchor':el['id'],'heading':add(el.get_text(' ',strip=True)),'parts':[],'literal':[]};keys.add(section['heading']);continue
                for node in el.find_all(string=True):
                    if isinstance(node,Comment) or not str(node).strip():continue
                    if blocked(node.parent) or not eligible(str(node)):
                        section['literal'].append(str(node).strip());continue
                    key=add(str(node));keys.add(key);section['parts'].append(key)
            flush()
        pages[page]=sorted(keys)
        path.write_text(str(soup),encoding='utf-8')
    revision=sha256(json.dumps(strings,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:20]
    for page in pages:
        p=DIST/page;s=p.read_text(encoding='utf-8');p.write_text(s.replace('<html ','<html data-doc-revision="'+revision+'" ',1),encoding='utf-8')
    dump(out/'source.json',{'revision':revision,'strings':strings,'pages':pages,'locales':LOCALES,'search':search})
    print(f'Documentation: {len(pages)} pages, {len(strings)} unique strings, {len(search)} indexed sections, revision {revision}')
def finalize(out,packs):
    source=read(out/'source.json');target=DIST/'docs/locales';target.mkdir(parents=True,exist_ok=True)
    for p in target.glob('*.json'):p.unlink()
    available=[]
    for loc in LOCALES:
        id=loc['id']
        if id=='en':mapping=source['strings']
        else:
            p=packs/(id+'.json')
            if not p.is_file():continue
            pack=read(p);mapping=pack.get('strings',{})
            if pack.get('locale')!=id or pack.get('revision')!=source['revision'] or set(mapping)!=set(source['strings']) or any(not isinstance(v,str) or not v.strip() for v in mapping.values()):continue
            dump(target/(id+'.json'),pack)
        available.append(loc)
        rows=[{'path':r['path'],'anchor':r['anchor'],'title':mapping[r['title']],'category':mapping[r['category']],'heading':mapping[r['heading']],'text':' '.join([*(mapping[p] for p in r['parts']),*r.get('literal',[])])} for r in source['search']]
        dump(target/('search-'+id+'.json'),{'revision':source['revision'],'rows':rows})
    for page in source['pages']:
        p=DIST/page;soup=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser');select=soup.select_one('[data-doc-language-select]');select.clear()
        for loc in available:
            opt=soup.new_tag('option',value=loc['id'],lang=loc['lang']);opt['translate']='no';opt['dir']='auto';opt['data-dir']=loc['dir'];opt.string=loc['label'];select.append(opt)
        p.write_text(str(soup),encoding='utf-8')
    dump(target/'catalog.json',{'revision':source['revision'],'available':available,'missing':[l['id'] for l in LOCALES if l not in available],'pageCount':len(source['pages']),'sectionCount':len(source['search'])})
    print(f'Complete documentation locales: {len(available)}/{len(LOCALES)}')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['prepare','finalize']);p.add_argument('--out',type=Path,default=Path('docs-build'));p.add_argument('--packs',type=Path,default=Path('docs-packs'));a=p.parse_args()
    if a.mode=='prepare':prepare(a.out)
    else:finalize(a.out,a.packs)
