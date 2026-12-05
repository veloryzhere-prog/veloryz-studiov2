from pathlib import Path
from html import escape
from urllib.parse import urlencode
from studio_desk import WA, channels, desk
from trust_pages import STUDIO_SUMMARY
from site_navigation import header, menu, menu_assets, menu_script, footer

FEATURED = (
    ('os-portfolio-and-agencies-8b-architecture','Architecture','Project photography and editorial hierarchy.'),
    ('os-dashboards-and-saas-refine','Product system','Navigation and dense data with a clear hierarchy.'),
    ('os-grocery-and-delivery-grilli-restaurant','Hospitality','Photography, menu presentation, and reservations.'),
    ('os-portfolio-and-agencies-svelte-gsap-site','Creative development','Scroll-led scenes and transitions between pages.'),
    ('os-publishing-and-blogs-wren-editorial','Publishing','A reading-first layout for long editorial work.'),
    ('os-commerce-and-b2b-nextfaster-ecommerce','Commerce','A storefront organized around browsing products.'),
)
SERVICES = (
    ('Websites & development','Editorial websites, commerce, and interactive experiences.','os-portfolio-and-agencies-8b-design-studio'),
    ('UI/UX & digital products','Product workflows, interface systems, and working prototypes.','os-dashboards-and-saas-refine'),
    ('Brand & creative direction','Positioning, identity, and the visual system around a launch.','os-portfolio-and-agencies-8b-creative-agency'),
    ('Motion & content','Interactive typography, scroll choreography, and motion direction.','os-portfolio-and-agencies-svelte-gsap-site'),
    ('Platforms & integrations','Content systems, infrastructure, and the tools that keep them running.','os-dashboards-and-saas-tabler'),
)
ROOMS = (
    ('corridor','Studio rooms','Explore four destinations with the camera or room controls.', 'motion/rooms/index.html'),
    ('scarf','Scarf timeline','Inspect the studio scarf across 1,000 frames.','motion/scarf/index.html'),
    ('field','Light field','Move the light with your pointer or adjust the intensity.','motion/field/index.html'),
)

ARROW_PATHS = {
    'out': 'M4 12 12 4M5 4h7v7',
    'down': 'M4 4l8 8m0-7v7H5',
    'back': 'M13 8H3m5-5L3 8l5 5',
    'next': 'M3 8h10m-5-5 5 5-5 5',
    'rotate': 'M13 6a5 5 0 1 0 0 4M13 2v4H9',
}


def arrow(direction='out'):
    return f'<span class="home-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="{ARROW_PATHS[direction]}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'


def e(value):
    return escape(str(value),quote=True)

def asset(key):
    return 'assets/library/'+key+'.webp'

def market_categories():
    topics = (
        ('Ecommerce & B2B', 'Storefronts', 'Products, collections and checkout flows.'),
        ('SaaS & Dashboards', 'Dashboards', 'Data, reporting and product workflows.'),
        ('Portfolio & Agency', 'Portfolios', 'Editorial sites and creative studios.'),
        ('Motion & Components', 'UI components', 'Interface patterns and motion libraries.'),
    )
    links = []
    for category, title, copy in topics:
        query = urlencode({'category': category})
        links.append(f'<a href="design/index.html?{e(query)}#browse-designs"><strong>{e(title)}</strong><span>{e(copy)}</span></a>')
    return ''.join(links)


def feature_cards(records):
    cards=[]
    for index,(key,category,desc) in enumerate(FEATURED):
        record=records[key]
        name=e(record['name'])
        hidden='' if 1 <= index <= 3 else ' hidden'
        cards.append(f'''<li class="project-file"{hidden} data-project data-title="{name}" data-category="{e(category)}" data-description="{e(desc)}" data-id="{e(key)}" data-reference-badge="{e(record["referenceBadge"])}">
  <a href="{e(record['path'])}" data-project-open><span class="project-thumb library-art"><img src="{asset(key)}" alt="" loading="lazy" width="500" height="315"></span>
  <span class="project-file-copy"><strong>{name}</strong><small>{e(category)}</small></span></a><a class="reference-credit" href="source-credits/index.html#{e(key)}">{e(record["referenceBadge"])}</a>
</li>''')
    return ''.join(cards)

def service_interface(index):
    samples = (
        '<span class="vz-service-caption">Layout preview</span><div class="vz-sample-layout" data-demo-layout="grid"><i></i><i></i><i></i></div><button type="button" data-service-action="layout" aria-pressed="false">List view</button>',
        '<span class="vz-service-caption">Product state</span><div class="vz-sample-metric"><b>24</b><small>Open tasks</small></div><button type="button" data-service-action="product" aria-pressed="false">Complete one</button>',
        '<span class="vz-service-caption">Brand palette</span><div class="vz-sample-palette"><i></i><i></i><i></i></div><button type="button" data-service-action="palette" aria-pressed="false">Change palette</button>',
        '<span class="vz-service-caption">Motion sample</span><div class="vz-sample-motion"><i></i></div><button type="button" data-service-action="motion">Play transition</button>',
        '<span class="vz-service-caption">Integration state</span><div class="vz-sample-sync"><i></i><span>Ready</span></div><button type="button" data-service-action="sync">Test state</button>',
    )
    return '<div class="vz-service-demo" data-service-demo>'+samples[index]+'</div>'


def services(records):
    cards=[]
    for index,(title,copy,key) in enumerate(SERVICES):
        record=records[key]
        cards.append(f'''<li class="service-card" data-service-card>
  <div class="service-card-copy"><h3>{e(title)}</h3><p>{e(copy)}</p>
  <a class="text-link" href="{e(record['path'])}">View a reference {arrow()}</a>{service_interface(index)}</div>
  <a class="service-card-image" href="{e(record['path'])}" aria-label="Open {e(record['name'])}"><img src="{asset(key)}" alt="{e(record['name'])} source preview" loading="lazy" width="800" height="505"></a>
</li>''')
    return ''.join(cards)

EDITORIAL_REEL = (
    'os-portfolio-and-agencies-8b-design-studio',
    'os-dashboards-and-saas-tabler',
    'os-portfolio-and-agencies-8b-coworking',
    'os-grocery-and-delivery-8b-restaurant-site',
    'os-portfolio-and-agencies-8b-creative-agency',
)

def carousel_section(records):
    panels = ''.join(f'''<li class="depth-carousel-card" data-title="{e(records[key]['name'])}" data-file="{e(records[key]['path'])}">
      <a href="{e(records[key]['path'])}"><img src="{asset(key)}" alt="" width="640" height="405" loading="lazy" decoding="async"><span>{e(records[key]['name'])}</span></a></li>''' for key in EDITORIAL_REEL)
    return f'''<section id="carousel" aria-label="spatial reel" class="home-depth" data-cursor-tone="paper" data-home-carousel>
    <div class="wrap"><header class="chapter-heading"><div><p class="eyebrow">MOTION LAB / EDITORIAL REEL</p><h2>A different<br>point of view<span>.</span></h2></div><p>Explore five additional design references through a spatial interface. Open any design to see its original source and details.</p></header>
      <div class="depth-carousel-stage"><div class="depth-carousel-sticky">
        <div class="depth-carousel-viewport"><ol class="depth-carousel-wheel" aria-label="Additional design references">{panels}</ol></div>
        <div class="depth-carousel-caption"><div><button type="button" data-carousel-step="-1" aria-label="Previous design">{arrow('back')}</button><button type="button" data-carousel-step="1" aria-label="Next design">{arrow('next')}</button></div><strong data-carousel-name aria-live="polite">{e(records[EDITORIAL_REEL[0]]['name'])}</strong><a class="home-button gallery-open" data-carousel-open href="{e(records[EDITORIAL_REEL[0]]['path'])}">Inspect design {arrow()}</a></div>
      </div></div>
    </div></section>'''

def room_tabs():
    return ''.join(f'<button type="button" id="home-tab-{key}" data-home-room="{key}" role="tab" tabindex="{0 if i==0 else -1}" aria-selected="{str(i==0).lower()}" aria-controls="home-motion-current" data-destination="{route}"><strong>{e(label)}</strong><span>{e(copy)}</span></button>'
                   for i,(key,label,copy,route) in enumerate(ROOMS))

def local_studies():
    corridor_paths = (
        ('Design library',asset(FEATURED[0][0]),'design/index.html'),
        ('Studio',asset(FEATURED[1][0]),'studio/index.html'),
        ('Project creator',asset(FEATURED[3][0]),'create/index.html'),
        ('Help centre',asset(FEATURED[4][0]),'help/studio/index.html'),
    )
    buttons=''.join(f'<button type="button" data-room-slide data-image="{image}" data-title="{label}" data-href="{path}" aria-pressed="false">{label}</button>' for label,image,path in corridor_paths)
    return f'''<div class="inline-study" data-room-panel="corridor" hidden><div class="corridor">
 <div class="corridor-frame" tabindex="0" aria-label="Studio corridor, use the arrow keys to move"><canvas aria-hidden="true"></canvas>
 <img class="corridor-preview" src="{asset(FEATURED[0][0])}" alt="8B Architecture source preview" width="1000" height="650"></div>
 <div class="corridor-chapters">{buttons}</div>
 <div class="corridor-tools"><button type="button" data-room-step="-1">Previous room</button><output class="corridor-position" aria-live="polite"></output><button type="button" data-room-step="1">Next room</button><a class="corridor-visit" href="design/index.html">Open selected room</a></div>
</div></div>
<div class="inline-study" data-room-panel="field" hidden>
 <div class="inline-field"><img src="{asset(FEATURED[1][0])}" alt="Refine in the light field" width="1000" height="650"><canvas data-inline-field aria-hidden="true"></canvas></div>
 <label class="field-intensity">Intensity <input type="range" min="0" max="100" value="46" data-field-intensity></label>
</div>'''


def composed_home(records, relative):
    frames = sorted((Path(__file__).resolve().parents[1] / 'dist/assets/frame-cut/frames').glob('[0-9][0-9][0-9].webp'))
    frame_count = len(frames)
    assert frame_count > 25 and all(p.stem == f'{i:03d}' for i,p in enumerate(frames)), 'Full-resolution scarf frames must be contiguous'
    css_links=('vendor/lenis-vendored.css','studio-type.css','interaction.css','studio-desk.css','composed-home.css?layout=widescreen','scarf-scroll.css','home-refresh.css?edition=project-preview-1','studio-live-ui.css?v=scarf-hd-120-r1','contact-experience.css?v=3')
    scripts=('vendor/gsap.min.js','vendor/ScrollTrigger.min.js','vendor/Flip.min.js','vendor/SplitText.min.js',
             'vendor/Physics2DPlugin.min.js','vendor/lenis-studio.js','vendor/motion-clock.js','vendor/smooth-scroll.js',
             'guide-index.js','pointer.js','studio-desk.js','composed-home.js','home-gesture.js?v=1','studio-live-ui.js?v=scarf-hd-120-r1','contact-experience.js?v=3')
    links=''.join(f'<link rel="stylesheet" href="{path}">' for path in css_links)
    loads=''.join(f'<script defer src="{path}"></script>' for path in scripts)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>VELORYZ Studio · Design, development and motion</title>
<meta name="description" content="{STUDIO_SUMMARY}">
<link rel="icon" href="assets/brand/veloryz-mark.svg">{links}{menu_assets('index.html',relative)}</head>
<body class="composition-page" data-root="./" data-source="8">
<a href="#main" class="home-skip">Skip to content</a>
<div class="home-progress" aria-hidden="true"></div>
{header('index.html', relative, primary=(('work/index.html', 'Work'), ('#services', 'Services'), ('design/index.html', 'Design marketplace'), ('docs/index.html', 'Docs')))}
<main id="main" tabindex="-1">
  <section id="hero" class="home-hero">
    <div class="wrap home-hero-grid">
      <div class="hero-editorial">
        <p class="eyebrow">INDEPENDENT CREATIVE STUDIO · INDIA</p>
        <h1 class="hero-word">Websites worth<br><span class="hero-word-focus">remembering.</span></h1>
        <p class="hero-description">We design and build websites, digital products and expressive interactive experiences — from first idea to launch.</p>
        <div class="hero-actions"><a href="create/index.html" class="home-button primary">Start a project {arrow()}</a><a href="#engineering-lab" class="home-button hero-link">Explore designs {arrow()}</a></div>
        <span class="hero-brand-signature" aria-hidden="true"><img src="assets/brand/veloryz-mark.svg" alt="" width="28" height="28"><span>Design × Engineering × Motion</span></span><p class="hero-index" aria-label="Studio commitments"><span>Written milestones</span><span>Staging reviews</span><span>Agreed code handover</span></p>
      </div>
      <div class="hero-art" data-hero-art>
        <div class="hero-showcase-tabs" role="tablist" aria-label="Explore the studio">
          <button type="button" role="tab" id="showcase-tab-preview" aria-controls="showcase-preview" aria-selected="true" tabindex="0">Website Preview</button>
          <button type="button" role="tab" id="showcase-tab-creator" aria-controls="showcase-creator" aria-selected="false" tabindex="-1">Project Creator</button>
          <button type="button" role="tab" id="showcase-tab-motion" aria-controls="showcase-motion" aria-selected="false" tabindex="-1">VELORYZ Studio</button>
        </div>
        <div class="showcase-panel" id="showcase-preview" role="tabpanel" aria-labelledby="showcase-tab-preview">
          <div class="showcase-preview-player">
            <video id="website-preview-video" class="showcase-preview-video" data-preview-src="assets/production/website-preview.mp4" poster="assets/production/website-preview-poster.webp" width="1280" height="720" muted loop playsinline preload="metadata" aria-label="VELORYZ website design previews for motion, e-commerce, portfolios and analytics"></video>
            <button type="button" class="showcase-preview-toggle" data-preview-toggle aria-label="Play website preview" aria-controls="website-preview-video" hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <path data-preview-play d="M8 5.5v13a1 1 0 0 0 1.55.84l9.5-6.5a1 1 0 0 0 0-1.68l-9.5-6.5A1 1 0 0 0 8 5.5Z"/>
                <path data-preview-pause d="M7 5h3v14H7zm7 0h3v14h-3z" hidden/>
              </svg>
            </button>
          </div>
          <a class="showcase-preview-cta" href="create/index.html">Create your project</a>
        </div>
        <div class="showcase-panel" id="showcase-creator" role="tabpanel" aria-labelledby="showcase-tab-creator" hidden>
          <div class="showcase-project">
            <div class="showcase-description">
              <h2>Turn an idea into a clear brief.</h2>
              <p>Define your project, design direction, scope and budget in the seven-step planner.</p>
              <a href="create/index.html">Open Project Creator {arrow()}</a>
            </div>
          </div>
        </div>
        <div class="showcase-panel" id="showcase-motion" role="tabpanel" aria-labelledby="showcase-tab-motion" hidden>
          <figure class="hero-card hero-card-main studio-film-player">
          <div class="hero-media">
            <video tabindex="-1" class="hero-film" data-studio-film="assets/production/VELORYZ-Studio-30s-Widescreen.mp4" poster="assets/production/widescreen-poster.webp" width="1920" height="1080" muted loop playsinline preload="none" aria-label="VELORYZ Studio widescreen film"></video>
          </div>
          <div class="studio-film-sound" data-film-controls hidden>
            <button type="button" data-film-sound aria-label="Unmute studio film" title="Unmute" aria-pressed="false">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5 5 9H2v6h3l5 4z"/><path data-sound-on d="M14 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" hidden/><path data-sound-off d="m15 9 6 6m0-6-6 6"/></svg>
              </button>
          </div>
          </figure>
          <div class="showcase-description showcase-film-links">
            <span class="hero-film-note">Design, code &amp; motion</span>
            <a href="motion-hub/index.html">Explore Motion Hub {arrow()}</a>
            <div class="hero-mark showcase-work-mark" tabindex="0" role="group" aria-label="Interactive VELORYZ mark. Drag or use the arrow keys to rotate and zoom." data-pointer-mode="Rotate">
              <img src="assets/brand/veloryz-mark.svg" width="56" height="56" alt=""><canvas data-model-canvas aria-hidden="true"></canvas>{arrow('rotate')}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="home-directory">
    <nav class="wrap hero-directory" aria-label="Popular destinations">
      <a href="design/index.html"><span><strong>Design marketplace</strong><small>Browse, save and compare designs</small></span>{arrow()}</a>
      <a href="docs/index.html"><span><strong>Documentation</strong><small>Project and studio guides</small></span>{arrow()}</a>
      <a href="help/studio/index.html"><span><strong>Help centre</strong><small>Answers and support</small></span>{arrow()}</a>
    </nav>
  </div>

  <section id="services" aria-label="capabilities" class="home-services">
    <div class="wrap home-services-grid">
      <header class="chapter-heading service-heading"><p class="eyebrow">What we do</p><h2>From direction<br>to delivery<span>.</span></h2><p>Design and engineering from the first layout through release.</p><a href="services/index.html" class="text-link">Explore services {arrow()}</a></header>
      <ol class="service-stack" data-onda-deck>{services(records)}</ol>
    </div>
  </section>

  <section id="engineering-lab" aria-label="design library" class="home-work" data-cursor-tone="paper">
    <div class="wrap"><span id="library" class="route-anchor"></span><span id="work" class="route-anchor"></span>
      <header class="chapter-heading work-heading"><div><p class="eyebrow">DESIGN LIBRARY / CURATED REFERENCES</p><h2>Find your<br>visual direction<span>.</span></h2></div><p>Browse credited independent design references. Explore the composition, compare directions and choose a starting point for your own brief.</p></header>
      <div class="home-gallery" data-home-gallery>
        <div class="gallery-toolbar">
          <div class="gallery-modes" role="group" aria-label="Gallery view"><button type="button" data-view-mode="reel" aria-pressed="false">Reel</button><button type="button" data-view-mode="orbit" aria-pressed="true">Orbit</button></div>
          <div class="gallery-navigation"><span class="gallery-position" data-gallery-position aria-hidden="true">1 / {len(FEATURED)}</span><button type="button" data-gallery-step="-1" aria-label="Previous project">{arrow('back')}</button><button type="button" data-gallery-step="1" aria-label="Next project">{arrow('next')}</button></div>
        </div>
        <div class="home-gallery-stage" data-gallery-mode="orbit" data-pointer-mode="Drag" tabindex="0" aria-label="Interactive design gallery" aria-describedby="gallery-gesture-instructions">
          <img class="gallery-neighbor gallery-neighbor-prev" alt="" aria-hidden="true" width="500" height="315" loading="lazy">
          <div class="gallery-art"><img src="{asset(FEATURED[0][0])}" alt="8B Architecture source preview" width="1200" height="750" decoding="async"></div>
          <img class="gallery-neighbor gallery-neighbor-next" alt="" aria-hidden="true" width="500" height="315" loading="lazy">
        </div>
<div class="gallery-gesture" data-gallery-gesture>
  <span class="gallery-gesture-visual" aria-hidden="true"><svg class="gallery-gesture-fallback" viewBox="0 0 64 48" width="64" height="48" fill="none"><path d="M8 10h48M8 10l6-5M8 10l6 5M56 10l-6-5m6 5-6 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 31V18a3 3 0 0 1 6 0v10l2-3a3 3 0 0 1 5 2 3 3 0 0 1 5 3 3 3 0 0 1 5 3v3c0 6-4 10-10 10h-6c-4 0-7-2-9-5l-6-8a3 3 0 0 1 5-3l3 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><video class="gallery-gesture-video" muted playsinline preload="none" tabindex="-1" data-gesture-src="https://assets-v2.lottiefiles.com/a/42e8382a-118a-11ee-af82-63232fbe2b1c/bTfY8vRiEn.mp4" aria-hidden="true"></video></span>
  <div class="gallery-gesture-copy"><strong data-gesture-title>Drag left or right to rotate</strong><span id="gallery-gesture-instructions">Swipe, drag, or use the left and right arrow keys.</span></div>

</div>
        <div class="gallery-caption"><div><p class="eyebrow" data-gallery-category>Architecture</p><h3 data-gallery-name aria-live="polite">{e(records[FEATURED[0][0]]['name'])}</h3></div><a href="{e(records[FEATURED[0][0]]['path'])}" data-gallery-open data-project-open class="home-button gallery-open">Open design {arrow()}</a></div>
      </div>
      <div class="project-index">
        <div class="project-index-head"><h3>Explore the collection</h3><div role="group" aria-label="Project index layout"><button type="button" data-project-layout="grid" aria-pressed="true">Grid</button><button type="button" data-project-layout="list" aria-pressed="false">List</button></div></div>
        <ol class="project-files" data-layout="grid">{feature_cards(records)}</ol>
      </div>
      <section class="home-market-categories" aria-labelledby="home-market-title">
        <div class="home-market-heading"><h3 id="home-market-title">Find a design for your project</h3><a href="design/index.html">Open marketplace</a></div>
        <nav aria-label="Marketplace categories">{market_categories()}</nav>
      </section>
    </div>
  </section>

  <section id="process" aria-label="project journey" class="home-process">
    <span id="studio" class="route-anchor"></span>
    <div class="wrap">
      <header class="chapter-heading"><div><p class="eyebrow">THE PROCESS</p><h2>Clear decisions from<br>brief to handover<span>.</span></h2></div><p>Four reviewable milestones, with clear decisions and deliverables at each step.</p></header>
      <ol class="process-grid">
        <li><span class="process-number">01</span><h3>Discover</h3><p>Agree on audience, goals, deliverables, budget and timing.</p><details><summary>Written scope and milestone schedule</summary><p>Define what is included, the launch target and who approves each milestone.</p></details></li>
        <li><span class="process-number">02</span><h3>Design</h3><p>Review the visual direction, responsive layouts and key flows.</p><details><summary>Reviewable design direction</summary><p>Review priority screens and give consolidated feedback before the build.</p></details></li>
        <li><span class="process-number">03</span><h3>Build</h3><p>Test the agreed features on staging across devices and input methods.</p><details><summary>Live staging build</summary><p>Check responsive layout, keyboard access and the integrations included in your scope.</p></details></li>
        <li><span class="process-number">04</span><h3>Deliver</h3><p>Confirm launch, agreed files, account access and documentation.</p><details><summary>Launch and handover pack</summary><p>After approval and final payment, receive the agreed repository access, files and launch notes.</p></details></li>
      </ol>
      <a href="process/index.html" class="text-link">Explore the full process {arrow()}</a>
    </div>
  </section>

  <section id="starting-prices" aria-label="investment" class="home-capabilities">
      <div class="wrap">
      <header class="chapter-heading">
      <div>
      <p class="eyebrow">BUDGET &amp; TIMELINE</p>
      <h2>What it takes<br>to get started<span>.</span>
      </h2>
      </div>
      <p>Every engagement begins with a written scope and an estimate based on the actual work.</p>
      </header>
      <div class="capability-grid">
      <article><span>01</span>
      <h3>Websites &amp; launches</h3><strong class="price-anchor">Indicative from ₹25,000</strong><small class="service-timeline">Estimated 2–4 weeks</small>
      <p>Marketing websites, editorial experiences and commerce frontends with responsive design and accessible interactions.</p>
      <a href="services/index.html">Explore services {arrow()}</a>
      </article>
      <article><span>02</span>
      <h3>Digital products</h3><strong class="price-anchor">Indicative from ₹45,000</strong><small class="service-timeline">Estimated 4–6 weeks</small>
      <p>Product flows, dashboards, customer portals and reusable interface systems.</p>
      <a href="create/index.html">Plan a product {arrow()}</a>
      </article>
      <article><span>03</span>
      <h3>Platforms &amp; integrations</h3><strong class="price-anchor">Indicative from ₹60,000</strong><small class="service-timeline">Estimated 5–8 weeks</small>
      <p>Authenticated workflows, content systems, databases and practical owner tools where the project calls for them.</p>
      <a href="pricing/index.html">How scope is priced {arrow()}</a>
      </article>
      <article><span>04</span>
      <h3>Motion &amp; interaction</h3><strong class="price-anchor">Custom scope</strong>
      <p>Scroll choreography, spatial studies and tactile details with a usable reduced-motion path.</p>
      <a href="#engineering-lab">Explore the lab {arrow()}</a>
      </article>
      </div>
      <p class="capability-note">Pricing and delivery dates are confirmed in your project proposal, after scope review. Milestone terms are documented before kickoff.</p>
      </div>
      </section>

  <section id="scarf" aria-label="signature motion" class="home-scarf" data-cursor-tone="ink">
    <div class="wrap">
      <header class="chapter-heading scarf-heading"><div><p class="eyebrow">Motion study</p><h2>In motion<span>.</span></h2></div><p>A signature study in form, rhythm and material. An uninterrupted study of the original scarf.</p></header>
      <figure class="vz-scarf-player" data-scarf-player data-frame-count="{frame_count}" data-render-fps="120" data-frame-base="assets/frame-cut/frames/">
        <img data-scarf-poster src="assets/frame-cut/frames/000.webp" alt="The original VELORYZ scarf suspended in space" width="1440" height="810" loading="lazy" decoding="async">
        <canvas data-scarf-canvas width="1440" height="810" aria-hidden="true" hidden></canvas>
        <button class="vz-scarf-toggle" type="button" data-scarf-toggle aria-label="Pause scarf" aria-pressed="false"><span aria-hidden="true">Ⅱ</span></button>
      </figure>
    </div>
  </section>

  <section id="motion" aria-label="interactive research" class="home-motion">
    <div class="wrap">
      <header class="chapter-heading"><div><p class="eyebrow">Interactive studies</p><h2>Step inside<span>.</span></h2></div><p>Explore the studio’s interactive research in space, light and movement.</p></header>
      <div class="vz-studies-scroll" data-scroll-studies><div class="room-workbench">
        <div class="room-tabs" role="tablist" aria-label="Motion studies" aria-orientation="vertical">{room_tabs()}</div>
        <div id="home-motion-current" class="room-frame" role="tabpanel" aria-labelledby="home-tab-corridor" data-cursor-tone="ink">
          <div class="room-preview"><img src="{asset(FEATURED[0][0])}" alt="Architecture design used in the studio rooms" width="1200" height="750" loading="lazy"><div><h3>Studio rooms</h3><button class="home-button room-launch" type="button" data-open-study>Enter the room {arrow()}</button></div></div>
          {local_studies()}
        </div>
      </div>
      <div class="vz-study-progress" aria-hidden="true"><span></span></div></div>
      <div class="motion-footer-links"><a href="motion-hub/index.html" class="text-link">Motion hub {arrow()}</a><a href="transitions/index.html" class="text-link">Explore the seam effects {arrow()}</a></div>
    </div>
  </section>

  {carousel_section(records)}

  <section id="trust" aria-label="studio commitments" class="home-trust">
      <div class="wrap">
      <header class="chapter-heading">
      <div>
      <p class="eyebrow">TRUST &amp; TRANSPARENCY</p>
      <h2>Built on clear terms<span>.</span>
      </h2>
      </div>
      <p>Know what happens to your brief, how milestones work, and what is included in handover.</p>
      </header>
      <div class="trust-grid">
      <article><span>01 / OWNERSHIP</span>
      <h3>Agreed work, handed over</h3>
      <p>Ownership and licence terms for custom work are recorded in your agreement. Third-party assets keep their original licences.</p>
      </article>
      <article><span>02 / MILESTONES</span>
      <h3>Defined payment stages</h3>
      <p>Payment triggers and deliverables are shown in the written proposal. Refunds for unused funds follow the published policy.</p>
      </article>
      <article><span>03 / CONTACT</span>
      <h3>A direct studio channel</h3>
      <p>Project enquiries: <a href="mailto:contact@veloryz.online">contact@veloryz.online</a>. Support: <a href="mailto:help@veloryz.online">help@veloryz.online</a>.</p>
      </article>
      </div>
      <a class="text-link" href="trust-centre/index.html">Read the trust centre {arrow()}</a>
      </div>
      </section>

  <section id="contact" aria-labelledby="contact-title" class="home-contact vz-contact-experience" data-cursor-tone="ink" data-contact-experience>
    <div class="wrap vc-shell">
      <div class="vc-topline" data-contact-reveal><span><i aria-hidden="true"></i> VELORYZ / STUDIO</span><span>Design · Development · Motion</span><span>Independent creative studio</span></div>
      <div class="vc-main">
        <div class="vc-intro">
          <p class="eyebrow vc-eyebrow" data-contact-reveal><span aria-hidden="true"></span> Start a conversation</p>
          <h2 id="contact-title"><span class="vc-title-line" data-contact-reveal>Let’s make</span><span class="vc-title-line" data-contact-reveal>something</span><em class="vc-title-line" data-contact-reveal>memorable<span>.</span><svg viewBox="0 0 500 19" preserveAspectRatio="none" aria-hidden="true"><path d="M3 15Q222 -4 497 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" pathLength="1"/></svg></em></h2>
          <p class="vc-lead" data-contact-reveal>Good work starts with a good conversation. Tell us what you’re building. We’ll help you work out the rest.</p>
          <div class="vc-actions" data-contact-reveal>
            <a class="vc-primary vc-magnetic" href="create/index.html"><span>Start your brief</span><span class="vc-arrow" aria-hidden="true">↗</span></a>
            <a class="vc-secondary" href="mailto:contact@veloryz.online"><span>Email the studio</span><span aria-hidden="true">↗</span></a>
          </div>
          <p class="vc-note" data-contact-reveal><span aria-hidden="true">✳</span> A first conversation, not a commitment.</p>
        </div>
        <div class="vc-stage" data-contact-stage data-contact-reveal>
          <div class="vc-stage-top"><span>IN MOTION / 01—03</span><button type="button" class="vc-pause" data-contact-pause aria-pressed="false" aria-label="Pause journey animation"><span data-contact-pause-icon aria-hidden="true">Ⅱ</span><span data-contact-pause-label>Pause</span></button></div>
          <div class="vc-art" aria-hidden="true">
            <div class="vc-grid"></div>
            <svg class="vc-paths" viewBox="0 0 560 360" preserveAspectRatio="xMidYMid meet">
              <defs><pattern id="vc-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="7" stroke="#fbebe0" stroke-opacity=".28" stroke-width="1"/></pattern></defs>
              <g class="vc-figure vc-figure-one"><circle cx="280" cy="180" r="128" fill="none" stroke="#f7c5a9" stroke-width="1"/><circle cx="280" cy="180" r="92" fill="url(#vc-hatch)" stroke="#f7c5a9"/><path d="M152 180H408M280 52V308M190 90L370 270M370 90L190 270" stroke="#f7c5a9" stroke-opacity=".75" stroke-width="1"/><circle cx="280" cy="180" r="7" fill="#fff3d5"/></g>
              <g class="vc-figure vc-figure-two"><path d="M175 80H385V280H175Z M210 45H420V245H210Z M175 80L210 45M385 80L420 45M385 280L420 245M175 280L210 245" fill="none" stroke="#f7c5a9" stroke-width="1.2"/><path d="M190 95H370V265H190Z" fill="url(#vc-hatch)"/><path d="M210 145H350M210 165H312M210 215H350" stroke="#fff3d5" stroke-width="5"/></g>
              <g class="vc-figure vc-figure-three"><path d="M130 268L225 174 288 235 420 95M353 95H420V162" fill="none" stroke="#fff3d5" stroke-width="3"/><path d="M150 295H410M175 65V295" fill="none" stroke="#f7c5a9"/><circle cx="225" cy="174" r="9" fill="#fff3d5"/><circle cx="288" cy="235" r="9" fill="#fff3d5"/></g>
              <path class="vc-orbit-line" d="M30 180H530" stroke="#fff3d5" stroke-opacity=".28" stroke-dasharray="3 6"/>
            </svg>
            <div class="vc-art-word" data-contact-word>IDEA</div>
            <div class="vc-art-mark"><img src="assets/brand/veloryz-mark.svg" alt="" width="36" height="36"></div>
          </div>
          <div class="vc-interface">
            <div class="vc-interface-top"><span class="vc-live-dot" aria-hidden="true"></span><span>THE PROJECT JOURNEY</span><span class="vc-count" data-contact-count>01 / 03</span></div>
            <div class="vc-panels" id="contact-journey-panel">
              <div class="vc-panel" data-contact-panel="0"><span class="vc-panel-kicker">01 / DISCOVERY</span><h3>Tell us the idea.</h3><p>Start with your goals, audience and the project you have in mind.</p><div class="vc-mini vc-mini-brief" aria-hidden="true"><span><i></i> Project type</span><span><i></i> Goals &amp; audience</span><span><i></i> Inspiration</span></div></div>
              <div class="vc-panel" data-contact-panel="1" hidden><span class="vc-panel-kicker">02 / DIRECTION</span><h3>Shape the scope.</h3><p>Explore design, pages, features and a realistic investment.</p><div class="vc-mini vc-mini-scope" aria-hidden="true"><span><b></b><b></b></span><span><b></b><b></b><b></b></span><span><b></b><b></b></span></div></div>
              <div class="vc-panel" data-contact-panel="2" hidden><span class="vc-panel-kicker">03 / PREPARATION</span><h3>Plan the launch.</h3><p>Review the brief and agree on milestones with the studio.</p><div class="vc-mini vc-mini-launch" aria-hidden="true"><span><i></i> Brief</span><span><i></i> Scope</span><span><i></i> Launch plan</span></div></div>
            </div>
            <div class="vc-interface-bottom"><div class="vc-meter" aria-hidden="true"><span data-contact-meter></span></div><button type="button" data-contact-next aria-label="Next project stage">Next <span aria-hidden="true">→</span></button></div>
          </div>
          <span class="vc-stage-caption">Select a stage below to explore.</span>
        </div>
      </div>
      <div class="vc-process" role="group" aria-label="Explore project stages" data-contact-reveal>
        <button type="button" data-contact-step="0" aria-pressed="true" aria-controls="contact-journey-panel"><span class="vc-step-number">01</span><span><strong>Tell us the idea</strong><small>Goals, audience &amp; vision</small></span><span class="vc-step-arrow" aria-hidden="true">↗</span></button>
        <button type="button" data-contact-step="1" aria-pressed="false" aria-controls="contact-journey-panel"><span class="vc-step-number">02</span><span><strong>Review the scope</strong><small>Design, features &amp; investment</small></span><span class="vc-step-arrow" aria-hidden="true">↗</span></button>
        <button type="button" data-contact-step="2" aria-pressed="false" aria-controls="contact-journey-panel"><span class="vc-step-number">03</span><span><strong>Plan the launch</strong><small>Brief, milestones &amp; delivery</small></span><span class="vc-step-arrow" aria-hidden="true">↗</span></button>
      </div>
      <div class="vc-channels" data-contact-reveal>
        <div class="vc-channels-heading"><span>CONTACT THE STUDIO</span><button type="button" data-desk-open="assistant" class="vc-guide">Ask the studio guide {arrow()}</button></div>
        {channels('index.html',relative)}
      </div>
    </div>
  </section>
</main>
{footer('index.html',relative)}

<dialog id="project-preview" class="home-preview-dialog" aria-labelledby="preview-title" data-lenis-prevent>
  <div class="dialog-top"><p class="eyebrow" data-preview-category>Design reference</p><button type="button" data-preview-dismiss>Close</button></div>
  <div class="preview-body"><figure class="preview-cover"><img src="{asset(FEATURED[0][0])}" alt="" width="1200" height="750"></figure><div class="preview-copy"><h2 id="preview-title">Design reference</h2><p data-preview-description></p><a class="studio-reference-badge" data-preview-credit href="source-credits/index.html">Source Reference</a><div class="preview-actions"><a href="design/index.html" data-preview-record class="home-button primary">Open catalog record {arrow()}</a><a href="create/index.html" data-preview-brief class="text-link">Use as a reference {arrow()}</a></div></div></div>
  <div class="preview-transition" aria-hidden="true"></div>
</dialog>
{desk('index.html','./',relative)}{menu('index.html',relative)}{loads}{menu_script('index.html',relative)}</body></html>'''

