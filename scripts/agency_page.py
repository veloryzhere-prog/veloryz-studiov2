from pathlib import Path
from bs4 import BeautifulSoup
from studio_desk import desk, EMAIL, WA
from trust_pages import STUDIO_SUMMARY


def agency_page(content: Path, reference_source, home_reel, relative):
    document = BeautifulSoup((content/'creative-agency.html').read_text(), 'html.parser')
    def set_text(selector, value):
        document.select_one(selector).string = value
    def append_markup(target, markup):
        target.append(BeautifulSoup(markup, 'html.parser'))
    def media(node, path, description, eager=False):
        width, height = (1440,810) if path.endswith('scarf.jpg') else (1200,750)
        node.attrs.pop('srcset',None)
        node.attrs.pop('sizes',None)
        node.attrs.update(dict(src=path, alt=description, width=width, height=height,
                          loading='eager' if eager else 'lazy', decoding='async'))
        if eager:
            node['fetchpriority'] = 'high'
    def route(node, url, label):
        node['href']=url
        node.attrs.pop('data-8b-placeholder',None)
        span=node.select_one('span')
        if span: span.string=label
        else: node.string=label

    document.title.string='VELORYZ Studio — Design and creative technology'
    desc='VELORYZ designs and builds websites, digital products, and brand identities.'
    document.select_one('meta[name=description]')['content']=desc
    document.select_one('meta[property="og:title"]')['content']=document.title.string
    document.select_one('meta[property="og:description"]')['content']=desc
    document.select_one('meta[property="og:image"]').decompose()
    document.select_one('meta[name="twitter:card"]')['content']='summary'
    document.select_one('link[rel=icon]')['href']='assets/brand/veloryz-mark.svg'
    document.select_one('link[rel=icon]').attrs.pop('data-8b-placeholder',None)
    for node in document.select('head link[href*="fonts.gstatic.com"]'):
        node.decompose()
    for style in document.select('head style'):
        if 'fonts.gstatic.com' in str(style.string):
            style.decompose()
    append_markup(document.head, '<link rel="stylesheet" href="studio-type.css"><link rel="stylesheet" href="interaction.css"><link rel="stylesheet" href="studio-desk.css"><link rel="stylesheet" href="agency.css"><link rel="stylesheet" href="catalogue-transitions.css">')
    document.body['data-source']='8'
    document.body['data-root']='./'
    document.body['class']=['veloryz-agency']
    for node in document.select('.nav__menu-head .m-text-3, .footer__mark .u-hidden'):
        node.string='VELORYZ'
    for node in document.select('.hero__title .m-mark, .footer__mark .m-mark'):
        node.clear()
        node['style']='--len:7'
        for i,char in enumerate('VELORYZ'):
            append_markup(node,f'<span class="m-mark__glyph" style="--hero-i:{i}"><span class="m-mark__ink" data-glyph="{char}">{char}</span></span>')
    brand = document.select_one('.nav__bar > a[href="#hero"]')
    if brand:
        brand['href']='index.html'
        brand['aria-label']='VELORYZ Studio home'
        brand.clear()
        append_markup(brand,'<img src="assets/brand/wordmark-dark.webp" alt="VELORYZ" width="122" height="37">')
    for node in document.select('#navigation li a, .nav__menu-list a'):
        dest={'#works':('#works','Work'),'#expertise':('services/index.html','Services'),
              '#method':('design-experience.html','Design experience'),'#studio':('motion/index.html','Motion rooms'),
              '#crew':('docs/index.html','Docs'),'#contact':('create/index.html','Start a project')}.get(node.get('href'))
        if dest: route(node,*dest)
    email=document.select_one('.nav__menu-foot a')
    if email: route(email,EMAIL,'Email the studio')
    phone=document.select_one('.nav__menu-foot a[data-8b-placeholder="phone"]')
    if phone: route(phone,WA,'WhatsApp')
    set_text('.hero__title .u-hidden','VELORYZ Studio')
    info=document.select('.hero__info p')
    info[0].string='Design + creative technology'
    info[1].string='Websites, products, brands, and motion.'
    media(document.select_one('.hero__media img'),'assets/frame-cut/scarf.jpg','The official VELORYZ scarf',True)
    document.select_one('.hero__caption').clear()
    append_markup(document.select_one('.hero__caption'), '<a href="motion/scarf/index.html" data-file-open>VELORYZ scarf · Explore the scroll sequence</a>')

    for node,line in zip(document.select('.manifesto__line'),('Built to','be explored.','Made to','be remembered.')):
        node.string=line
        node['style']=f'--len:{len(line)}'
    set_text('.manifesto__lead',STUDIO_SUMMARY)
    for node,line in zip(document.select('.manifesto__copy p'),('We design websites, digital products and identities with a point of view.','Design, development and motion share one process, from the first prototype to the final release.')):
        node.string=line
    for node,line in zip(document.select('.manifesto__verbs span'),('Research','Design','Build','Animate','Test','Release')):
        node.string=line

    works=document.select_one('#works')
    set_text('.works__head h2','Design library')
    set_text('.works__head p','Eight credited design references selected from the VELORYZ library.')
    filters=document.select('.works__bar .m-btn-3__label')
    for node,label in zip(filters,('All','Sites','Product','Motion','Editorial','Commerce')):
        node.string=label
    extras=[
        ('os-commerce-and-b2b-nextfaster-ecommerce','NextFaster','Commerce',''),
        ('os-dashboards-and-saas-tabler','Tabler','Product systems',''),
    ]
    records=[*home_reel,*extras]
    for i,(card,(key,title,kind,_)) in enumerate(zip(works.select('.works__card'),records)):
        card['data-tags']=['campaign','factory','activation','film','social','campaign','activation','factory'][i]
        media(card.img,'assets/library/'+key+'.webp',title+' source preview')
        card.p.string=kind
        card.h3.clear()
        a = document.new_tag('a',href=reference_source[key]['path'])
        a['data-file-open']=''
        a['data-transition']='pixels' if i%2==0 else 'type'
        a.string=title
        card.h3.append(a)
        frame=card.select_one('.works__frame')
        frame.name='a'
        frame['href']=reference_source[key]['path']
        frame['aria-label']='Open '+title
        frame['data-file-open']=''
        frame['data-transition']=a['data-transition']
        frame['data-look-effect']=['glass','lift','channel','liquid','reach','melt','peel','shadow-first'][i]
    route(document.select_one('.works__more a'),'design/index.html','Browse the full library')
    append_markup(document.select_one('.works__more'), '<button type="button" class="m-btn" data-work-layout aria-pressed="false"><span class="m-btn__label">Change grid layout</span></button>')
    append_markup(document.select_one('.works__more'), '<a class="m-btn" href="design-experience.html#work"><span class="m-btn__label">Open the ONDA experience</span></a>')

    work_anchor=document.new_tag('div',id='library')
    works.insert(0,work_anchor)
    feature=document.select_one('#feature')
    media(feature.img,'assets/library/os-portfolio-and-agencies-svelte-gsap-site.webp','Svelte GSAP site source preview')
    set_text('.feature__tags','Creative development · Source reference')
    set_text('.feature__title','Svelte GSAP')
    document.select_one('.feature__title')['style']='--len:11'
    set_text('.feature__client','Scroll-linked scenes, animated typography, and page transitions.')
    for node,label in zip(document.select('.feature__credits li'),('Explore the source','Compare directions','Bring a reference into a brief','Browse the motion studies')):
        node.string=label
    route(feature.select_one('.feature__cta'),'design/scroll-study/index.html','Explore the design')

    galleries=[]
    keys=('reel','orbit')
    for mode,label in zip(keys,('The linear reel','The circular gallery')):
        initial=records[0]
        href=reference_source[initial[0]]['path']
        galleries.append(f'<article class="agency-gallery" data-agency-gallery="{mode}"><h3>{label}</h3><div class="agency-gallery__stage" tabindex="0" aria-label="{label}. Use arrow keys to change the design."><a data-agency-selected data-file-open href="{href}"><img src="assets/library/{initial[0]}.webp" alt="{initial[1]} source preview" width="1200" height="750" loading="lazy"></a></div><div class="agency-gallery__controls"><button data-gallery-advance="-1">Previous</button><output aria-live="polite">{initial[1]}</output><button data-gallery-advance="1">Next</button></div></article>')
    feature.insert_after(BeautifulSoup('<section class="motion-catalogue" aria-labelledby="motion-catalogue-title"><h2 id="motion-catalogue-title" class="m-text-2" data-type-study="swipe">Browse in motion</h2><p>Two ways to move through the same designs.</p><div class="agency-galleries">'+''.join(galleries)+'</div></section>','html.parser'))
    workbench = document.select_one('.motion-catalogue')
    views=[
        ('Design rooms','motion/rooms/index.html','ITom camera choreography'),
        ('Motion Hub','motion-hub/index.html','Original VELORYZ motion studies'),
        ('Light field','motion/field/index.html','GIATS-inspired light and depth'),
    ]
    buttons=''.join(f'<a href="{path}" class="experience-tile" data-experience-title="{title}"><strong>{title}</strong><span>{category}</span></a>' for title,path,category in views)
    append_markup(workbench,'<div class="agency-experience"><h3>Enter a motion study</h3><div class="agency-experience-grid">'+buttons+'</div></div>')
    append_markup(document.body,'<dialog class="agency-motion-dialog" data-lenis-prevent aria-label="Motion study"><div><h2></h2><a data-experience-full>Open full page</a><button type="button" data-experience-close>Close</button></div><iframe title="Motion study" allow="fullscreen"></iframe></dialog>')
    set_text('.clients__head h2','Ways to explore')
    set_text('.clients__head p','Move from curated references to interactive galleries and experiments.')
    document.select_one('.clients__track')['aria-label']='Studio motion routes'
    experiences=[('Reel','design/reel/index.html'),('Circular gallery','design/orbit/index.html'),('Design rooms','motion/index.html'),
                 ('Motion Hub','motion-hub/index.html'),('Folds','motion/scarf/index.html'),('Perspective','design/perspective/index.html'),
                 ('Seams','transitions/index.html'),('Light field','motion/field/index.html'),
                 ('Compare','design/compare/index.html'),('Type studies','design/editorial-study/index.html')]
    for node,(label,path) in zip(document.select('.clients__name'),experiences):
        node.clear()
        append_markup(node,f'<a href="{path}">{label}</a>')
    set_text('.expertise__head h2','What we do')
    set_text('.expertise__head p','Build and ship considered digital experiences, with the studio involved from direction to delivery.')
    media(document.select_one('.expertise__portrait img'),'assets/library/os-portfolio-and-agencies-8b-creative-agency.webp','Creative agency design reference')
    services=[('Websites',('Web design','Development','Commerce')),('Digital products',('Workflows','Prototypes','Design systems')),('Brand identity',('Direction','Identity','Guidelines')),('Motion',('Interactive type','Transitions','3D')),('Platforms',('CMS','Integrations','Handoff'))]
    for row,(title,tags) in zip(document.select('.expertise__row'),services):
        row.h3.string=title
        taglist=row.select_one('.expertise__tags')
        taglist.clear()
        for tag in tags: append_markup(taglist,'<li>'+tag+'</li>')
    set_text('.method__head h2','How we work')
    method_paragraph=document.select_one('.method__head p')
    if method_paragraph: method_paragraph.string='Four stages from a clear brief to a tested release.'
    phases=[('Discover','Define the audience and the result you are after.'),('Design','Prototype the parts that matter and test how they feel.'),('Build','Develop the design and carry its motion through the whole experience.'),('Deliver','Review accessibility, performance, and the handoff.')]
    for row,(title,copy),(key,name,_,_) in zip(document.select('.method__frame'),phases,records):
        media(row.img,'assets/library/'+key+'.webp',name+' source preview')
        row.h3.string=title
        row.select_one('.method__text .m-text-7').string=copy

    media(document.select_one('.studio__photo img'),'assets/library/os-portfolio-and-agencies-8b-design-studio.webp','Open-source 8B design studio preview')
    set_text('.studio__text h2','The studio')
    set_text('.studio__text > p','Independent design, development and motion.')
    actions=[('Project creator','Build a brief and save an estimate.','create/index.html'),('Design library','Browse real source designs.','design/index.html'),
             ('Documentation','Read project and implementation guides.','docs/index.html'),('Help','Ask the studio guide or contact us.','help/studio/index.html'),
             ('ONDA experience','Explore the alternate 8B composition.','design-experience.html')]
    for row,(label,copy,path) in zip(document.select('.studio__spec'),actions):
        row.dt.clear()
        append_markup(row.dt,f'<a href="{path}">{label}</a>')
        row.dd.string=copy
    route(document.select_one('.studio__text .m-btn'),'create/index.html','Start a project')

    set_text('.crew__head h2','Motion studies')
    set_text('.crew__head p','Try the underlying techniques with the studio’s own artwork and catalog references.')
    routes=[('Design rooms','Spatial navigation','motion/index.html'),('Motion Hub','Fourteen interactive motion studies','motion-hub/index.html'),
            ('Seams','Scroll-linked transitions','transitions/index.html'),('The reel','Linear shader gallery','design/reel/index.html'),
            ('The orbit','Circular shader gallery','design/orbit/index.html'),('Typography','Kinetic letterforms','design/editorial-study/index.html')]
    for card,(title,category,path),(key,name,_,_) in zip(document.select('.crew__card'),routes,records):
        media(card.img,'assets/library/'+key+'.webp',name+' source preview')
        card.h3.clear()
        append_markup(card.h3,f'<a href="{path}">{title}</a>')
        card.select_one('p').string=category
    document.select_one('.crew__more').clear()
    append_markup(document.select_one('.crew__more'),'<a class="m-link" href="motion-hub/index.html">Explore the Motion Hub</a>')

    set_text('.contact h2','Let’s talk')
    route(document.select_one('.contact__mail'),EMAIL,'contact@veloryz.online')
    document.select_one('.contact__mail')['style']='--len:22'
    contacts=[('New projects','Prepare a project enquiry.','create/index.html','Start a project'),('Studio contact','Speak directly with the studio.',WA,'WhatsApp'),
              ('Project support','Find guides and get help.','support/index.html','Support centre'),('Client workspace','Continue with an existing project.','client-workspace/index.html','Open workspace')]
    for block,(title,copy,path,label) in zip(document.select('.contact__desk'),contacts):
        heading=block.h3
        heading.string=title
        for element in list(block.children):
            if getattr(element,'name',None) and element is not heading: element.extract()
        append_markup(block,f'<p>{copy}</p><a class="m-link" href="{path}">{label}</a>')

    footer=document.select_one('.footer__row p')
    footer.contents[0].replace_with('© 2026 VELORYZ Studio · Design: ')
    for node,(path,label) in zip(document.select('.footer__links a'),[('sitemap/index.html','Site map'),('docs/index.html','Docs'),('source-map.html','Motion sources')]):
        route(node,path,label)
    scripts=document.select('body script[src]')
    for node,source in zip(scripts,('vendor/gsap.min.js','vendor/ScrollTrigger.min.js','vendor/lenis-studio.js')):
        node['src']=source
    append_markup(document.body,'<script src="vendor/Flip.min.js" defer></script><script src="vendor/SplitText.min.js" defer></script>')
    scripts[2].insert_after(BeautifulSoup('<script src="vendor/motion-clock.js"></script><script src="vendor/smooth-scroll.js"></script>','html.parser'))
    init=document.select_one('[data-8b-part=page-init]')
    code=str(init.string)
    init.string=code[:code.index('gsap.matchMedia()')]+'''window.VeloryzMotionClock.subscribeScroll(ScrollTrigger.update);
'''
    for item in document.select('script[data-8b-part]'):
        text=str(item.string or '')
        if 'window.lenis?.' in text:
            item.string=text.replace('window.lenis?.','window.VeloryzScroll?.engine?.')
    append_markup(document.body,desk('index.html','./',relative))
    append_markup(document.body,'<script src="vendor/Physics2DPlugin.min.js" defer></script><script src="pointer.js" defer></script><script src="guide-index.js" defer></script><script src="studio-desk.js" defer></script><script src="agency.js" defer></script><script src="experience-transitions.js" defer></script>')
    return str(document)
