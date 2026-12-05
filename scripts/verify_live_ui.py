
"""Production UI checks; uses local static hosting, never submits a real enquiry."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
        page=context.new_page()
        homepage_errors=[]
        page.on('pageerror',lambda error:homepage_errors.append(str(error)))
        page.goto(base,wait_until='load')
        video=page.locator('#website-preview-video')
        assert video.is_visible() and video.evaluate('v=>v.loop && v.muted && v.playsInline')
        page.get_by_role('button',name='Play website preview').click()
        page.wait_for_function("document.querySelector('#website-preview-video').currentTime > .15")
        page.get_by_role('button',name='Pause website preview').click()
        assert video.evaluate('v=>v.paused')
        assert int(page.locator('[data-scarf-player]').get_attribute('data-frame-count'))>25
        assert page.locator('#scarf input[type=range]').count()==0
        assert page.locator('[data-scarf-toggle]').count()==1
        scarf=page.locator('[data-scarf-player]')
        scarf.scroll_into_view_if_needed()
        scarf.locator('[data-scarf-toggle]').click()
        page.wait_for_function("Number(document.querySelector('[data-scarf-player]').dataset.renderedFrames||0)>5",timeout=30000)
        assert scarf.locator('canvas').is_visible()
        assert scarf.locator('canvas').evaluate('c=>c.width>=1280 && c.height>=720')
        first_frame=int(scarf.get_attribute('data-current-frame'))
        page.wait_for_function("(start)=>Number(document.querySelector('[data-scarf-player]').dataset.currentFrame)>start+2",arg=first_frame,timeout=30000)
        scarf.locator('[data-scarf-toggle]').click()
        assert scarf.get_attribute('data-playback')=='paused'
        frozen=scarf.get_attribute('data-rendered-frames')
        page.wait_for_timeout(200)
        assert scarf.get_attribute('data-rendered-frames')==frozen
        page.get_by_role('tab',name='Project Creator').click()
        assert page.locator('#showcase-creator').is_visible()
        page.get_by_role('tab',name='Website Preview').click()
        assert video.is_visible()
        contact=page.locator('[data-contact-experience]')
        contact.scroll_into_view_if_needed()
        assert contact.locator('h2').inner_text().replace('\n',' ').strip().startswith('Let’s make something memorable')
        assert contact.locator('a.vc-primary').get_attribute('href')=='create/index.html'
        assert contact.locator('.studio-channels a').count()==4
        contact.locator('[data-contact-step="1"]').click()
        assert contact.locator('[data-contact-panel="1"]').is_visible()
        assert contact.locator('[data-contact-word]').inner_text()=='FORM'
        assert contact.locator('[data-contact-step="1"]').get_attribute('aria-pressed')=='true'
        contact.locator('[data-contact-next]').click()
        assert contact.locator('[data-contact-panel="2"]').is_visible()
        assert contact.locator('[data-contact-word]').inner_text()=='LIVE'
        contact.locator('[data-contact-step="2"]').press('ArrowRight')
        assert contact.locator('[data-contact-panel="0"]').is_visible()
        contact.locator('[data-contact-pause]').click()
        assert contact.get_attribute('data-contact-paused')=='true'
        contact.locator('[data-contact-pause]').click()
        assert contact.get_attribute('data-contact-paused')=='false'
        assert contact.get_attribute('data-contact-playing')=='false'
        contact.locator('[data-desk-open="assistant"]').click()
        assert page.locator('#studio-desk').is_visible()
        page.locator('[data-desk-close]').click()
        assert not homepage_errors,homepage_errors
        context.close()
        context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(base+'create/index.html',wait_until='load')
        assert page.url.endswith('/create/index.html'),(page.url,errors)
        field=page.locator('[data-field=projectName]')
        try:field.fill('Unsaved regression check')
        except Exception as exc:raise AssertionError((page.url,errors)) from exc
        page.reload(wait_until='domcontentloaded')
        assert field.input_value()==''
        field.fill('Saved regression check')
        page.locator('[data-action=save-draft]').click()
        page.reload(wait_until='domcontentloaded')
        assert field.input_value()==''
        page.locator('[data-action=resume-draft]').click()
        assert field.input_value()=='Saved regression check'
        page.locator('[data-action=restart]').click()
        assert field.input_value()==''
        field.fill('Second independent draft')
        page.locator('[data-action=save-draft]').click()
        page.reload(wait_until='domcontentloaded')
        assert page.locator('[data-saved-choice] option').count()==2
        assert field.input_value()==''
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.goto(base,wait_until='domcontentloaded')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        contact=page.locator('[data-contact-experience]')
        contact.scroll_into_view_if_needed()
        assert contact.locator('.vc-primary').is_visible()
        for width in (390, 320, 768):
            page.set_viewport_size({'width':width,'height':844})
            page.wait_for_timeout(100)
            overflow=contact.evaluate("""el=>({width:el.clientWidth,scroll:el.scrollWidth,children:[...el.querySelectorAll('*')].filter(n=>{const r=n.getBoundingClientRect();const b=el.getBoundingClientRect();return r.right>b.right+1&&r.width>0&&!n.closest('.vc-art')}).map(n=>({tag:n.tagName,cls:String(n.className),right:n.getBoundingClientRect().right,width:n.getBoundingClientRect().width})).slice(0,15)})""")
            assert overflow['scroll']<=overflow['width']+1,(width,overflow)
            assert contact.locator('.vc-stage').evaluate('(el)=>el.getBoundingClientRect().right<=innerWidth+1')
        page.set_viewport_size({'width':390,'height':844})
        contact.locator('[data-contact-step="2"]').click()
        assert contact.locator('[data-contact-panel="2"]').is_visible()
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()
print('Live interface controls, original scarf asset count, new/resume brief behavior and mobile layout checks passed.')
