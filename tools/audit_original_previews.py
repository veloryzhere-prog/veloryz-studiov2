"""Read-only real browser probe of actual upstream frames; no forms or sign-ins."""
import json, os, pathlib, re, threading, concurrent.futures
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]; DIST=ROOT/'dist'
CAT=json.loads((DIST/'assets/library/catalog.json').read_text()); CORE=[x for x in CAT['items'] if x['marketCore']]
OUT=ROOT/'marketplace-qa'; OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(DIST),**kw)
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{server.server_port}/'
def group(records):
    out=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True, executable_path=os.environ.get('MARKETPLACE_CHROMIUM'), args=['--no-sandbox'])
        for x in records:
            result={'id':x['id'],'name':x['name'],'status':'unverified'}
            page=browser.new_page(viewport={'width':1280,'height':900})
            try:
                page.goto(BASE+'design/preview/index.html?design='+x['id'],wait_until='domcontentloaded',timeout=15000)
                page.wait_for_function('(name) => document.querySelector("#current-name").textContent === name',arg=x['name'],timeout=8000)
                select=page.locator('#source-mode')
                options=select.locator('option').all_text_contents()
                result['attempts']=[]
                for idx in range(len(options)):
                    if idx: select.select_option(index=idx)
                    address=page.locator('#preview-address').input_value()
                    if not address: continue
                    attempt={'source':options[idx],'url':address,'status':'not_rendered'}
                    result['attempts'].append(attempt)
                    try:
                        fr=page.locator('#device iframe').element_handle(timeout=5000).content_frame()
                        fr.wait_for_load_state('domcontentloaded',timeout=12000)
                        fr.wait_for_timeout(2200)
                        title=fr.title()
                        body=fr.locator('body').inner_text(timeout=3000)
                        size=fr.locator('body').evaluate('(b) => ({w:b.scrollWidth,h:b.scrollHeight,children:b.children.length})')
                        attempt.update(title=title,body_chars=len(body.strip()),size=size,final_url=fr.url)
                        bad=re.search(r'(404|403|access denied|refused to connect|site can.t be reached|domain for sale|sign in to continue|deployment not found|vercel authentication)',(title+' '+body[:500]),re.I)
                        if (fr.url.startswith('http') or fr.url=='about:srcdoc') and not bad and size['children']>1 and (len(body.strip())>60 or size['h']>400):
                            attempt['status']='render_candidate'
                            page.locator('#device').screenshot(path=str(OUT/(x['id']+'.png')),timeout=5000)
                            result['status']='render_candidate'
                            break
                    except Exception as exc:attempt['error']=str(exc)[:240]
                if not options:result['status']='reference_only'
            except Exception as exc:result['error']=str(exc)[:300]
            finally:page.close()
            out.append(result)
        browser.close()
    return out
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results=[r for batch in pool.map(group,[CORE[i::4] for i in range(4)]) for r in batch]
server.shutdown()
(OUT/'original-preview-audit.json').write_text(json.dumps(results,indent=2))
from collections import Counter
print(dict(Counter(r['status'] for r in results)))
print('Render candidate is only a preliminary browser signal. Screenshots require visual review; no full interaction or license certification.')
