from html import escape
from studio_desk import WA, channels, desk
from trust_pages import STUDIO_SUMMARY
from site_navigation import header, menu, menu_assets, menu_script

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

def services(records):
    cards=[]
    for title,copy,key in SERVICES:
        record=records[key]
        cards.append(f'''<li class="service-card" data-service-card>
  <div class="service-card-copy"><h3>{e(title)}</h3><p>{e(copy)}</p>
  <a class="text-link" href="{e(record['path'])}">View a reference {arrow()}</a></div>
  <a class="service-card-image" href="{e(record['path'])}" aria-label="Open {e(record['name'])}"><img src="{asset(key)}" alt="{e(record['name'])} source preview" loading="lazy" width="800" height="505"></a>
</li>''')
    return ''.join(cards)

def carousel_section(records):
    panels = ''.join(f'''<li class="depth-carousel-card" data-title="{e(records[key]['name'])}" data-file="{e(records[key]['path'])}">
      <a href="{e(records[key]['path'])}"><img src="{asset(key)}" alt="" width="640" height="405" loading="lazy" decoding="async"><span>{e(records[key]['name'])}</span></a></li>''' for key,*_ in FEATURED)
    return f'''<section id="carousel" class="home-depth" data-cursor-tone="paper" data-home-carousel>
    <div class="wrap"><header class="chapter-heading"><div><p class="eyebrow">THE EDITORIAL REEL</p><h2>Six perspectives.<br>One next idea<span>.</span></h2></div><p>Scroll through six design references, then open one to inspect its layout.</p></header>
      <div class="depth-carousel-stage"><div class="depth-carousel-sticky">
        <div class="depth-carousel-viewport"><ol class="depth-carousel-wheel" aria-label="Featured designs">{panels}</ol></div>
        <div class="depth-carousel-caption"><div><button type="button" data-carousel-step="-1" aria-label="Previous design">{arrow('back')}</button><button type="button" data-carousel-step="1" aria-label="Next design">{arrow('next')}</button></div><strong data-carousel-name aria-live="polite">{e(records[FEATURED[0][0]]['name'])}</strong><a class="home-button gallery-open" data-carousel-open href="{e(records[FEATURED[0][0]]['path'])}">Inspect design {arrow()}</a></div>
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
    css_links=('vendor/lenis-vendored.css','studio-type.css','interaction.css','studio-desk.css','composed-home.css?layout=widescreen','scarf-scroll.css','home-refresh.css?edition=studio-film-3')
    scripts=('vendor/gsap.min.js','vendor/ScrollTrigger.min.js','vendor/Flip.min.js','vendor/SplitText.min.js',
             'vendor/Physics2DPlugin.min.js','vendor/lenis-studio.js','vendor/motion-clock.js','vendor/smooth-scroll.js',
             'guide-index.js','pointer.js','studio-desk.js','composed-home.js')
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
{header('index.html', relative, primary=(('#selected-work', 'Work'), ('#services', 'Services'), ('#process', 'Process'), ('design/index.html', 'Design library'), ('docs/index.html', 'Docs')))}
<main id="main" tabindex="-1">
  <section id="hero" class="home-hero">
    <div class="wrap home-hero-grid">
      <div class="hero-editorial">
        <p class="eyebrow">VELORYZ STUDIO · DIGITAL DESIGN &amp; ENGINEERING · INDIA</p>
        <h1 class="hero-word">Websites worth<br><span class="hero-word-focus">remembering.</span></h1>
        <p class="hero-description">Considered design and production-ready engineering, from your first brief through launch and agreed code handover.</p>
        <div class="hero-actions"><a href="create/index.html" class="home-button primary">Start a project {arrow()}</a><a href="#selected-work" class="home-button hero-link">Explore studio work {arrow()}</a></div>
        <p class="hero-index" aria-label="Studio commitments"><span>Written milestones</span><span>Staging reviews</span><span>Agreed code handover</span></p>
      </div>
      <div class="hero-art" data-hero-art>
        <div class="hero-showcase-tabs" role="tablist" aria-label="Explore the studio">
          <button type="button" role="tab" id="showcase-tab-work" aria-controls="showcase-work" aria-selected="false" tabindex="-1">01 / Studio work</button>
          <button type="button" role="tab" id="showcase-tab-creator" aria-controls="showcase-creator" aria-selected="false" tabindex="-1">02 / Project creator</button>
          <button type="button" role="tab" id="showcase-tab-motion" aria-controls="showcase-motion" aria-selected="true" tabindex="0">03 / Valory Studio</button>
        </div>
        <div class="showcase-panel" id="showcase-work" role="tabpanel" aria-labelledby="showcase-tab-work" hidden>
          <div class="showcase-project">
            <div class="showcase-spatial"><img src="assets/home/motion-architecture.webp" alt="Three geometric panels in the Interactive Motion Architecture demo" width="885" height="417"></div>
            <div class="showcase-description">
              <h2>Interactive Motion Architecture</h2>
              <p>Three spatial scene states, keyboard controls and a reduced-motion path.</p>
              <a href="work/motion-architecture/index.html">Explore the working concept {arrow()}</a>
            </div>
          </div>
        </div>
        <div class="showcase-panel" id="showcase-creator" role="tabpanel" aria-labelledby="showcase-tab-creator" hidden>
          <div class="showcase-project">
            <div class="showcase-spatial showcase-planner"><img src="assets/home/project-creator.webp" alt="The first project planner step with business website and online store options" width="867" height="271"></div>
            <div class="showcase-description">
              <h2>Turn an idea into a clear brief.</h2>
              <p>Define your project, design direction, scope and budget in the seven-step planner.</p>
              <a href="create/planner/index.html">Open the detailed planner {arrow()}</a>
            </div>
          </div>
        </div>
        <div class="showcase-panel" id="showcase-motion" role="tabpanel" aria-labelledby="showcase-tab-motion">
          <figure class="hero-card hero-card-main studio-film-player">
          <div class="hero-media">
            <video tabindex="-1" class="hero-film" data-studio-film="assets/production/VELORYZ-Studio-30s-Widescreen.mp4" poster="assets/production/widescreen-poster.webp" width="1920" height="1080" muted loop playsinline preload="none" aria-label="VELORYZ Studio widescreen film"></video>
            <span class="studio-film-badge" aria-hidden="true">Studio film</span>
          </div>
          <figcaption data-film-controls hidden>
            <div class="studio-film-chrome" role="group" aria-label="Film controls">
              <div class="studio-film-scrub">
                <input type="range" min="0" max="1" step=".1" value="0" aria-label="Seek through the studio film" data-film-seek disabled>
              </div>
              <div class="hero-film-controls">
              <button type="button" data-film-play aria-label="Play film" title="Play film">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path data-play-icon d="m9 5 11 7-11 7z"/><path data-pause-icon d="M9 5v14m6-14v14" stroke-linecap="round" hidden/></svg>
              </button>
              <button type="button" data-film-sound aria-label="Film sound" title="Turn sound on" aria-pressed="false">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5 5 9H2v6h3l5 4z"/><path data-sound-on d="M14 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" hidden/><path data-sound-off d="m15 9 6 6m0-6-6 6"/></svg>
              </button>
                <span class="studio-film-time" data-film-time aria-hidden="true">0:00</span>
              </div>
            </div>
            <div class="hero-mark" tabindex="0" role="group" aria-label="Interactive VELORYZ mark. Drag or use the arrow keys to rotate and zoom." data-pointer-mode="Rotate">
              <img src="assets/brand/veloryz-mark.svg" width="56" height="56" alt=""><canvas data-model-canvas aria-hidden="true"></canvas>{arrow('rotate')}
            </div>
          </figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>

  <div class="home-directory">
    <nav class="wrap hero-directory" aria-label="Popular destinations">
      <a href="design/index.html"><span><strong>Design library</strong><small>110 credited design references</small></span>{arrow()}</a>
      <a href="docs/index.html"><span><strong>Documentation</strong><small>Project and studio guides</small></span>{arrow()}</a>
      <a href="help/studio/index.html"><span><strong>Help centre</strong><small>Answers and support</small></span>{arrow()}</a>
    </nav>
  </div>

  <section id="services" class="home-services">
    <div class="wrap home-services-grid">
      <header class="chapter-heading service-heading"><p class="eyebrow">What we do</p><h2>From direction<br>to delivery<span>.</span></h2><p>Design and engineering from the first layout through release.</p><a href="services/index.html" class="text-link">Explore services {arrow()}</a></header>
      <ol class="service-stack" data-onda-deck>{services(records)}</ol>
    </div>
  </section>

  <section id="selected-work" class="home-selected">
      <div class="wrap">
      <header class="chapter-heading">
      <div>
      <p class="eyebrow">ORIGINAL STUDIO WORK</p>
      <h2>Ideas made interactive<span>.</span>
      </h2>
      </div>
      <p>Working concepts created by the studio. Explore the actual builds and their controls.</p>
      </header>
      <div class="selected-grid">
      <article class="selected-card"><div class="selected-art selected-art-motion"><span>01 / SPATIAL EXPERIENCE</span><img src="assets/home/motion-architecture.webp" alt="" width="885" height="417" loading="lazy"></div><div class="selected-body"><p class="eyebrow">INTERACTIVE PROTOTYPE</p><h3>Interactive Motion Architecture</h3><dl><div><dt>Challenge</dt><dd>Make spatial navigation readable and usable across inputs.</dd></div><div><dt>Built</dt><dd>Three scene states with keyboard access and a reduced-motion option.</dd></div></dl><a href="work/motion-architecture/index.html">Try the concept {arrow()}</a></div></article>
      <article class="selected-card"><div class="selected-art selected-art-commerce"><span>02 / COMMERCE SYSTEM</span><img src="assets/home/commerce-system.webp" alt="" width="972" height="700" loading="lazy"></div><div class="selected-body"><p class="eyebrow">INTERACTIVE PROTOTYPE</p><h3>High-Speed Commerce System</h3><dl><div><dt>Challenge</dt><dd>Give shoppers a clear path from filtering to cart review.</dd></div><div><dt>Built</dt><dd>A responsive product grid, category filters, cart controls and a running total.</dd></div></dl><a href="work/commerce-system/index.html">Try the concept {arrow()}</a></div></article></div><a class="text-link" href="work/index.html">View the studio work index {arrow()}</a></div></section>

  <section id="starting-prices" class="home-capabilities">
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

  <section id="process" class="home-process">
    <span id="studio" class="route-anchor"></span>
    <div class="wrap">
      <header class="chapter-heading"><div><p class="eyebrow">THE PROCESS</p><h2>Clear decisions from<br>brief to handover<span>.</span></h2></div><p>Clear decisions from the first conversation through launch.</p></header>
      <ol class="process-grid">
        <li><span class="process-number">01</span><h3>Discover</h3><p>Agree on audience, goals, deliverables, budget and timing.</p><details><summary>Written scope and milestone schedule</summary><p>Define what is included, the launch target and who approves each milestone.</p></details></li>
        <li><span class="process-number">02</span><h3>Design</h3><p>Review the visual direction, responsive layouts and key flows.</p><details><summary>Reviewable design direction</summary><p>Review priority screens and give consolidated feedback before the build.</p></details></li>
        <li><span class="process-number">03</span><h3>Build</h3><p>Test the agreed features on staging across devices and input methods.</p><details><summary>Live staging build</summary><p>Check responsive layout, keyboard access and the integrations included in your scope.</p></details></li>
        <li><span class="process-number">04</span><h3>Deliver</h3><p>Confirm launch, agreed files, account access and documentation.</p><details><summary>Launch and handover pack</summary><p>After approval and final payment, receive the agreed repository access, files and launch notes.</p></details></li>
      </ol>
      <a href="process/index.html" class="text-link">Explore the full process {arrow()}</a>
    </div>
  </section>

  <section id="engineering-lab" class="home-work" data-cursor-tone="paper">
    <div class="wrap"><span id="library" class="route-anchor"></span><span id="work" class="route-anchor"></span>
      <header class="chapter-heading work-heading"><div><p class="eyebrow">ENGINEERING LAB / DESIGN LIBRARY</p><h2>Explore. Test.<br>Choose a direction<span>.</span></h2></div><p>Explore 110 credited open-source references for your brief, then try the studio’s experiments in scroll, light and interaction.</p></header>
      <div class="home-gallery" data-home-gallery>
        <div class="gallery-toolbar">
          <div class="gallery-modes" role="group" aria-label="Gallery view"><button type="button" data-view-mode="reel" aria-pressed="false">Reel</button><button type="button" data-view-mode="orbit" aria-pressed="true">Orbit</button></div>
          <div class="gallery-navigation"><span class="gallery-position" data-gallery-position aria-hidden="true">1 / {len(FEATURED)}</span><button type="button" data-gallery-step="-1" aria-label="Previous project">{arrow('back')}</button><button type="button" data-gallery-step="1" aria-label="Next project">{arrow('next')}</button></div>
        </div>
        <div class="home-gallery-stage" data-gallery-mode="orbit" data-pointer-mode="Drag" tabindex="0" aria-label="Design gallery. Use left and right arrows to change the design.">
          <img class="gallery-neighbor gallery-neighbor-prev" alt="" aria-hidden="true" width="500" height="315" loading="lazy">
          <div class="gallery-art"><img src="{asset(FEATURED[0][0])}" alt="8B Architecture source preview" width="1200" height="750" decoding="async"></div>
          <img class="gallery-neighbor gallery-neighbor-next" alt="" aria-hidden="true" width="500" height="315" loading="lazy">
        </div>
        <div class="gallery-caption"><div><p class="eyebrow" data-gallery-category>Architecture</p><h3 data-gallery-name aria-live="polite">{e(records[FEATURED[0][0]]['name'])}</h3></div><a href="{e(records[FEATURED[0][0]]['path'])}" data-gallery-open data-project-open class="home-button gallery-open">Open design {arrow()}</a></div>
      </div>
      <div class="project-index">
        <div class="project-index-head"><h3>Three directions to explore</h3><div role="group" aria-label="Project index layout"><button type="button" data-project-layout="grid" aria-pressed="true">Grid</button><button type="button" data-project-layout="list" aria-pressed="false">List</button></div></div>
        <ol class="project-files" data-layout="grid">{feature_cards(records)}</ol>
      </div>
      <a class="text-link all-designs" href="design/index.html">Browse the full design library {arrow()}</a>
    </div>
  </section>

  {carousel_section(records)}

  <section id="motion" class="home-motion">
    <div class="wrap">
      <header class="chapter-heading"><div><p class="eyebrow">Interactive studies</p><h2>Step inside<span>.</span></h2></div><p>Walk through the rooms, turn the scarf, or try the light field.</p></header>
      <div class="room-workbench">
        <div class="room-tabs" role="tablist" aria-label="Motion studies" aria-orientation="vertical">{room_tabs()}</div>
        <div id="home-motion-current" class="room-frame" role="tabpanel" aria-labelledby="home-tab-corridor" data-cursor-tone="ink">
          <div class="room-preview"><img src="{asset(FEATURED[0][0])}" alt="Architecture design used in the studio rooms" width="1200" height="750" loading="lazy"><div><h3>Studio rooms</h3><button class="home-button room-launch" type="button" data-open-study>Enter the room {arrow()}</button></div></div>
          {local_studies()}
        </div>
      </div>
      <div class="motion-footer-links"><a href="motion-hub/index.html" class="text-link">Motion hub {arrow()}</a><a href="transitions/index.html" class="text-link">Explore the seam effects {arrow()}</a></div>
    </div>
  </section>

  <section id="scarf" class="home-scarf" data-cursor-tone="ink">
    <div class="wrap">
      <header class="chapter-heading scarf-heading"><div><p class="eyebrow">Motion study</p><h2>In motion<span>.</span></h2></div><p>Scroll through the scarf’s folds, or use the timeline to inspect a frame.</p></header>
      <div class="scarf-scroll" data-scarf-scroll>
        <figure class="scarf-sticky">
          <div class="scarf-fabric" data-pointer-mode="Scrub"><img src="assets/frame-cut/frames/000.webp" id="scarf-frame" alt="The VELORYZ scarf suspended in space" width="1440" height="810" loading="lazy"></div>
          <figcaption class="scarf-toolbar"><label for="scarf-scrub">Scarf timeline</label><input type="range" id="scarf-scrub" min="0" max="999" step="1" value="0" aria-valuetext="Frame 1 of 1000"><button type="button" data-scarf-play aria-label="Play scarf sequence" hidden>Play</button><span class="scarf-position" aria-hidden="true">1 / 1000</span></figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section id="trust" class="home-trust">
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

  <section id="contact" class="home-contact" data-cursor-tone="ink">
    <div class="wrap home-contact-grid" data-sillage-desks>
      <div><p class="eyebrow">Start a conversation</p><h2>Have a project in mind?<br>Let’s scope it clearly<span>.</span></h2><p>Share what you want to build, who it is for, your ideal timeline and your budget range. For new projects and collaborations, write to <a href="mailto:contact@veloryz.online">contact@veloryz.online</a>.</p><a class="home-button white" href="create/index.html">Start a project {arrow()}</a></div>
      <div class="contact-channels">{channels('index.html',relative)}<button type="button" data-desk-open="assistant" class="text-link">Ask the studio guide {arrow()}</button></div>
    </div>
  </section>
</main>
<footer class="studio-footer home-footer">
      <div class="studio-footer-inner">
      <div class="studio-footer-brand">
      <div class="studio-footer-identity">
      <a href="index.html" aria-label="VELORYZ homepage">
      <img src="assets/brand/wordmark.webp" alt="VELORYZ" width="174" height="53">
      </a>
      <p>Independent digital design and engineering studio · India.</p>
      </div>
      <div class="studio-footer-contact-list">
      <a href="mailto:contact@veloryz.online">contact@veloryz.online</a>
      <a href="mailto:help@veloryz.online">help@veloryz.online</a>
      </div>
      </div>
      <nav class="studio-footer-groups" aria-label="Footer">
      <section>
      <h2>Studio</h2>
      <a href="#selected-work">Studio work</a>
      <a href="#services">Services</a>
      <a href="#process">Process</a>
      <a href="studio/index.html">About</a>
      </section>
      <section>
      <h2>Explore</h2>
      <a href="design/index.html">Design library</a>
      <a href="#engineering-lab">Engineering lab</a>
      <a href="docs/index.html">Documentation</a>
      <a href="pricing/index.html">Pricing &amp; scope</a>
      </section>
      <section>
      <h2>Legal &amp; trust</h2>
      <a href="trust-centre/index.html">Trust centre</a>
      <a href="privacy/index.html">Privacy policy</a>
      <a href="terms/index.html">Terms of service</a>
      <a href="refunds/index.html">Refunds &amp; cancellations</a>
      <a href="source-credits/index.html">Source credits</a>
      </section>
      <section>
      <h2>Contact</h2>
      <a href="{WA}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="help/studio/index.html">Help centre</a>
      <a href="book/index.html">Book a call</a>
      <a href="create/index.html">Start a project</a>
      </section>
      </nav>
      <div class="studio-footer-legal">
      <p>© 2026 VELORYZ Studio</p>
      <a href="sitemap/index.html">Site map</a>
      </div>
    <nav class="footer-policies" aria-label="Highlighted policies">
      <a href="privacy/index.html">Privacy policy {arrow()}</a>
      <a href="terms/index.html">Terms of service {arrow()}</a>
      <a href="refunds/index.html">Refunds &amp; cancellations {arrow()}</a>
    </nav>
  </div></footer>

<dialog id="project-preview" class="home-preview-dialog" aria-labelledby="preview-title" data-lenis-prevent>
  <div class="dialog-top"><p class="eyebrow" data-preview-category>Design reference</p><button type="button" data-preview-dismiss>Close</button></div>
  <div class="preview-body"><figure class="preview-cover"><img src="{asset(FEATURED[0][0])}" alt="" width="1200" height="750"></figure><div class="preview-copy"><h2 id="preview-title">Design reference</h2><p data-preview-description></p><a class="studio-reference-badge" data-preview-credit href="source-credits/index.html">Source Reference</a><div class="preview-actions"><a href="design/index.html" data-preview-record class="home-button primary">Open catalog record {arrow()}</a><a href="create/index.html" data-preview-brief class="text-link">Use as a reference {arrow()}</a></div></div></div>
  <div class="preview-transition" aria-hidden="true"></div>
</dialog>
{desk('index.html','./',relative)}{menu('index.html',relative)}{loads}{menu_script('index.html',relative)}</body></html>'''

