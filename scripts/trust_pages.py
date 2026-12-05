"""Public studio identity, project enquiry and proof-of-work pages."""

import json
from html import escape
from pathlib import Path
from urllib.parse import quote, urlencode, urlsplit

CONFIG = json.loads((Path(__file__).resolve().parents[1] / 'content/siteConfig.json').read_text())
CONTACT_EMAIL = CONFIG['contactEmail']
SUPPORT_EMAIL = CONFIG['supportEmail']
STUDIO_SUMMARY = 'Independent digital design and engineering studio based in India.'
ENTITY = 'VELORYZ Studio is an independent creative and software studio operating out of India.'
WHATSAPP = 'https://wa.me/' + CONFIG['whatsAppNumber']
WA = WHATSAPP + '?' + urlencode({'text': 'Hi VELORYZ Studio! I would like to discuss a project.'})
BOOKING = 'mailto:' + CONTACT_EMAIL + '?' + urlencode({'subject': 'VELORYZ Studio | 15-minute discovery call'})
SUPPORT = 'mailto:' + SUPPORT_EMAIL

PILLARS = (
    ('Semantic foundations', 'Semantic HTML and CSS give each page a clear reading order and a stable layout.'),
    ('Considered motion', 'Modern JavaScript and GSAP choreograph motion where it supports the task. Reduced-motion settings keep the same content and actions available.'),
    ('Responsive accessibility', 'Review keyboard navigation, focus, touch targets, responsive layouts and meaningful fallbacks during staging.'),
    ('Published architecture', 'Read how the site is built and see upstream licenses and notices alongside the source. Interactive work targets a 60 fps budget on supported devices.'),
)

MILESTONES = (
    ('30%', 'Kickoff deposit', 'Due after signing off on the written scope and before kickoff.'),
    ('35%', 'Interactive staging approval', 'Due after you review and approve the working staging build.'),
    ('35%', 'Code and domain handover', 'Due before the final repository and any agreed domain or deployment handover.'),
)

CONCEPTS = (
    ('motion-architecture', 'Interactive Motion Architecture',
     'Create a compact spatial experience that demonstrates how an interface can feel dimensional without requiring a 3D download.',
     'Semantic HTML, CSS 3D transforms and vanilla JavaScript. The controls update a live composition and respect reduced-motion preferences.',
     'Responsive prototype, three scene states, keyboard controls and a reduced-motion presentation.'),
    ('commerce-system', 'High-Speed Commerce System',
     'Test how quickly a shopper can find a product and build a basket on a small screen.',
     'Semantic HTML, CSS Grid and dependency-free JavaScript. Category filtering and the basket update in memory.',
     'Responsive product grid, category filtering, cart quantity controls, running total and an empty state.'),
)


def clean_url(value):
    return value if value and urlsplit(value).scheme == 'https' and urlsplit(value).netloc else ''


def link(page, relative, target, label, css=''):
    return f'<a class="{css}" href="{escape(relative(page, target), quote=True)}">{escape(label)}</a>'


def social_bar(page, relative):
    destinations = [(clean_url(CONFIG[key]), label) for key, label in (
        ('githubUrl', 'GitHub source and commits'), ('xUrl', 'Dev log on X'), ('instagramUrl', 'Dev log on Instagram'))]
    destinations += [
        ('motion/scarf/index.html', 'Scarf timeline'), ('motion-hub/index.html', 'Motion Hub'),
        (clean_url(CONFIG['bookingUrl']) or 'book/index.html', '15-minute discovery call'),
    ]
    return '<nav class="trust-proof" aria-label="Studio proof and booking">' + ''.join(
        link(page, relative, href, label) for href, label in destinations if href) + '</nav>'


def panel(title, body):
    return f'<article class="trust-card"><h2>{title}</h2>{body}</article>'


def milestone_cards():
    return '<ol class="trust-milestones">' + ''.join(
        f'<li><strong>{share}</strong><h3>{title}</h3><p>{description}</p></li>'
        for share, title, description in MILESTONES) + '</ol>'


def trust_centre(page, relative, count):
    credit = link(page, relative, 'source-credits/index.html', 'Source credits')
    payments = link(page, relative, 'payments/index.html', 'Payment instructions')
    return '<section class="atlas-band trust-stack" aria-label="Client safeguards">' + ''.join((
        panel('How we protect client funds', '<p>VELORYZ Studio never asks for 100% upfront payment. Review the written scope, milestone triggers and cancellation policy before paying.</p>' + milestone_cards()),
        panel('Payment security', '<p>Invoices and payments are handled outside this website through the verified provider named on your invoice. Depending on the project, that may be a hosted gateway, transfer provider or agreed escrow service. VELORYZ Studio does not process or store raw credit or debit card numbers on its servers.</p>' + payments),
        panel('Code and IP ownership', '<p>Once the final milestone clears, the client receives 100% ownership of the custom code and assets identified in the signed assignment, plus control of the agreed deployment repositories. Third-party licenses and disclosed pre-existing tools keep their own terms.</p>'),
        panel('Open-source attribution', f'<p>The library contains {count} credited third-party design references, including independently licensed open-source references. Each entry identifies its author, source and recorded license. References are separate from custom client builds.</p>{credit}'),
    )) + '</section>'


def handoff(mode, page, relative):
    email = link(page, relative, SUPPORT, SUPPORT_EMAIL, 'atlas-button solid')
    if mode == 'payments':
        return '<section class="atlas-band trust-stack">' + panel(
            'Pay against your project invoice',
            f'<p>Use the provider link and milestone stated in your project invoice. This page does not collect money or card information. Confirm unfamiliar payment instructions through {SUPPORT_EMAIL} before paying.</p>{milestone_cards()}{email} ' +
            link(page, relative, 'refunds/index.html', 'Refund and cancellation policy')) + '</section>'
    if mode == 'workspace':
        url = clean_url(CONFIG['clientWorkspaceUrl'])
        action = link(page, relative, url, 'Open project workspace', 'atlas-button solid') if url else email
        return '<section class="atlas-band trust-stack">' + panel(
            'Access an existing project',
            '<p>Open the private staging or workspace invitation supplied with your project. If you need a fresh invitation or help locating files, email support with your project reference. Keep credentials and access codes out of the message.</p>' + action) + '</section>'
    url = clean_url(CONFIG['bookingUrl'])
    return '<section class="atlas-band trust-stack">' + panel(
        '15-minute discovery call',
        '<p>Use audio or screen sharing to discuss your goals, timeline and the right first deliverable. Share your availability and time zone if requesting a slot by email. The studio confirms the time separately.</p>' +
        link(page, relative, url or BOOKING, 'Choose a call time' if url else 'Request a call by email', 'atlas-button solid')) + '</section>'


def brief_form(page, relative, references):
    def options(items):
        return ''.join(f'<option value="{escape(value, quote=True)}">{escape(label)}</option>' for value, label in items)
    ids = options((item['id'], item['name']) for item in sorted(references, key=lambda item: item['name'].casefold()))
    fields = (
        ('Project type', 'projectType', ('Website', 'Digital product', 'Design or brand', 'Motion', 'Integration')),
        ('Target timeline', 'timeline', ('Within 4 weeks', '1–2 months', '3 months or longer', 'Flexible')),
        ('Budget range', 'budget', ('Under ₹25,000', '₹25,000–₹75,000', '₹75,000–₹2,00,000', 'Above ₹2,00,000', 'To be discussed')),
    )
    selects = {name: f'<label>{label}<select name="{name}" required><option value="">Choose an option</option>'
        + options((value, value) for value in values) + '</select></label>' for label, name, values in fields}
    policy = link(page, relative, 'privacy/index.html', 'Privacy policy')
    direct = link(page, relative, 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL)
    return f'''<section class="atlas-band trust-enquiry">
<form class="trust-card trust-form" data-project-brief data-email="{CONTACT_EMAIL}" data-whatsapp="{WHATSAPP}" hidden>
<h2>Send a short project enquiry</h2>
<div class="trust-form-grid">
<label>Name or alias<input name="name" autocomplete="off" maxlength="80" pattern=".*[^ ]+.*" required></label>
<label>Work email<input name="email" type="email" autocomplete="off" maxlength="180" required></label>
<label>Project name<input name="projectName" minlength="2" maxlength="200" required></label>
{selects['projectType']}<label>Reference design (optional)<select name="reference"><option value="">No reference</option>{ids}</select></label>
{selects['timeline']}{selects['budget']}
</div>
<label>What would you like to build?<textarea name="goal" minlength="10" maxlength="1000" rows="5" required></textarea></label>
<label><input type="checkbox" name="consent" style="width:18px;height:18px;min-height:0;display:inline-block;vertical-align:middle;padding:0" required> I want VELORYZ to review this enquiry and contact me. I understand the {policy}. This is not a paid booking.</label>
<p>Submit registers your project and automatically prepares a private workspace. One email will include your client login code, project reference and PDF brief summary. Scope, quote and schedule remain subject to studio review. WhatsApp opens a message for you to send.</p>
<div class="atlas-actions"><button type="submit" class="atlas-button solid">Submit project enquiry</button><button type="submit" name="channel" value="whatsapp" class="atlas-button">Prepare WhatsApp message</button></div>
<p data-brief-status role="status" aria-live="polite"></p><div class="atlas-actions" data-brief-actions hidden><a data-brief-open class="atlas-button solid" rel="noopener noreferrer">Open message</a><button type="button" class="atlas-button" data-brief-copy>Copy brief</button></div>
</form><aside class="trust-card"><h2>Contact the studio directly</h2><p>Email {direct} for a project or collaboration. For a short audio or screen-share conversation, {link(page, relative, 'book/index.html', 'request a discovery call')}.</p>
<p>Share only what is needed for your first brief. Keep personal IDs, credentials and payment details out of the enquiry.</p></aside></section>'''


def project_tour(page, relative):
    steps = (
        ('Discover', 'Sample brief', 'A local retailer needs a phone-first catalog. Define the audience, pages, budget and target dates.'),
        ('Design', 'Review direction', 'Look through a working interface and agree on how visitors will browse and find the right item.'),
        ('Build', 'Review staging', 'Open the sample staging build. Try filtering products and adding an item to the basket.'),
        ('Deliver', 'Handover checklist', 'After approval and final payment, receive the agreed code, repository access and launch notes.'),
    )
    items = []
    for i, (name, heading, description) in enumerate(steps):
        example = link(page, relative, 'work/commerce-system/index.html', 'Open sample staging', 'atlas-button') if i == 2 else ''
        items.append(f'<details name="project-tour"{ " open" if i == 0 else ""}><summary>{name}</summary><h3>{heading}</h3><p>{description}</p>{example}</details>')
    return f'''<section class="trust-tour" data-project-tour aria-labelledby="project-tour-title">
<h2 id="project-tour-title">How a project works</h2><p>A 60-second tour from first brief to handover.</p>
<div class="trust-tour-controls" hidden><button type="button">Play tour</button><progress aria-label="Tour progress" max="60" value="0"></progress></div>
<div class="trust-tour-grid">{''.join(items)}</div>
</section><script src="{relative(page,'project-tour.js')}" defer></script>'''


def work_media(page, relative, filename, alt):
    return f'<figure class="ed-work-media"><img src="{escape(relative(page,"assets/home/"+filename),quote=True)}" alt="{escape(alt,quote=True)}" loading="lazy" decoding="async"><figcaption>{escape(alt)}</figcaption></figure>'


def selected_work(page, relative):
    records = [
        ('studio-v2', 'VELORYZ Studio V2', 'Published studio project', 'Design discovery / project planning', 'A direct route from design research to a considered project brief.', 'project-creator.webp', 'Actual V2 project creator interface'),
        *[(slug,title,'Original studio concept','Interactive prototype',brief,slug+'.webp','Studio concept interface: '+title) for slug,title,brief,architecture,deliverables in CONCEPTS]
    ]
    cards = []
    for i,(slug,title,status,discipline,brief,media,alt) in enumerate(records):
        target = 'work/'+slug+'/index.html'
        cards.append(f'<article id="{escape(slug,quote=True)}" class="ed-work-item{" ed-work-feature" if i==0 else ""}">{work_media(page,relative,media,alt)}<div class="ed-work-copy"><p class="ed-work-index">0{i+1} / {escape(status)}</p><h2>{escape(title)}</h2><p class="ed-work-discipline">{escape(discipline)}</p><p>{escape(brief)}</p>{link(page,relative,target,"Explore project ↗","ed-project-link")}</div></article>')
    return '<section class="atlas-band ed-work-grid" aria-label="Selected studio work">'+''.join(cards)+'</section><section class="atlas-band ed-next"><h2>Find a direction for your project.</h2>'+link(page,relative,'design/index.html','Explore the design marketplace ↗','ed-project-link')+'</section>'


def studio_case_study(page, relative):
    sections = (
        ('01 / Context','From reference to scope','Visitors need to inspect a design direction before committing to a project. V2 connects the catalogue, the isolated previewer and the project planner.'),
        ('02 / Direction','Evidence before decoration','The interface combines a film-led studio identity with a reference-led marketplace and a focused seven-stage project planner.'),
        ('03 / Engineering','A connected static experience','A design ID is carried from the catalogue through the preview and into the project brief. Python generates public routes and JavaScript handles local interaction.'),
        ('04 / Delivery','What shipped','Design records, responsive preview controls and a live brief summary are available. Publisher availability is separate from local browser tests. The planner prepares a handoff; it does not itself confirm delivery.')
    )
    return '<section class="atlas-band ed-case">'+work_media(page,relative,'project-creator.webp','Actual V2 project planner interface')+'<dl class="ed-case-meta"><div><dt>Status</dt><dd>Published studio project</dd></div><div><dt>Scope</dt><dd>Design catalogue, previewer, project planning</dd></div><div><dt>Technology</dt><dd>HTML, CSS, JavaScript, Python</dd></div></dl>'+''.join(f'<section class="ed-case-section"><p class="ed-work-index">{escape(label)}</p><div><h2>{escape(title)}</h2><p>{escape(copy)}</p></div></section>' for label,title,copy in sections)+'<div class="atlas-actions">'+link(page,relative,'design/index.html','Explore marketplace','atlas-button solid')+link(page,relative,'create/index.html','Try project creator','atlas-button')+link(page,relative,'work/index.html','All work','atlas-button')+'</div></section>'


def concept_context(page, relative, slug):
    record = next((r for r in CONCEPTS if r[0]==slug),None)
    if not record: return ''
    _,title,brief,architecture,deliverables=record
    return '<section class="atlas-band ed-case">'+work_media(page,relative,slug+'.webp','Studio concept interface: '+title)+'<dl class="ed-case-meta"><div><dt>Status</dt><dd>Original studio concept — not client work</dd></div><div><dt>Intent</dt><dd>'+escape(brief)+'</dd></div></dl><section class="ed-case-section"><p class="ed-work-index">01 / Architecture</p><div><h2>How it works</h2><p>'+escape(architecture)+'</p></div></section><section class="ed-case-section"><p class="ed-work-index">02 / Scope</p><div><h2>What this demonstrates</h2><p>'+escape(deliverables)+'</p></div></section>'+link(page,relative,'work/index.html','Back to selected work ↗','ed-project-link')+'</section>'


def concept_demo(slug):
    if slug == 'motion-architecture':
        return '''<section class="atlas-band trust-card concept-motion" data-motion-concept><h2>Assembly study</h2>
<div class="concept-scene" data-angle="0" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="atlas-actions" aria-label="Scene views"><button type="button" class="atlas-button" data-angle="0" aria-pressed="true">Elevation</button>
<button type="button" class="atlas-button" data-angle="1" aria-pressed="false">Perspective</button>
<button type="button" class="atlas-button" data-angle="2" aria-pressed="false">Detail</button></div>
<p role="status" data-scene-status>Elevation · Compare the three faces of the structure.</p></section>'''
    products = (('Stone tray','Objects',1200),('Oak desk stand','Objects',1850),('Grid notebook','Paper',350),('Field cards','Paper',480))
    cards = ''.join(f'<article class="trust-product" data-kind="{category}"><div class="trust-product-art" aria-hidden="true"></div>'
        f'<p>{category}</p><h3>{name}</h3><p>₹{price:,}</p><button type="button" class="atlas-button" data-product="{name}" data-price="{price}" aria-label="Add {name} to basket">Add to basket</button></article>'
        for name, category, price in products)
    return f'''<section class="atlas-band trust-card" data-commerce-concept><h2>Field Supply</h2><p>Sample storefront and basket.</p>
<div class="atlas-actions" aria-label="Product categories"><button type="button" class="atlas-button" data-filter="All" aria-pressed="true">All items</button>
<button type="button" class="atlas-button" data-filter="Objects" aria-pressed="false">Objects</button>
<button type="button" class="atlas-button" data-filter="Paper" aria-pressed="false">Paper</button></div>
<div class="trust-product-grid">{cards}</div><h3>Basket</h3><ul data-basket></ul><p data-total role="status">Your basket is empty.</p></section>'''

