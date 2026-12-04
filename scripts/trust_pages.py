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
<h2>Prepare your brief</h2>
<div class="trust-form-grid">
<label>Name or alias<input name="name" autocomplete="off" maxlength="80" pattern=".*[^ ]+.*" required></label>
<label>Work email<input name="email" type="email" autocomplete="off" maxlength="180" required></label>
{selects['projectType']}<label>Reference design (optional)<select name="reference"><option value="">No reference</option>{ids}</select></label>
{selects['timeline']}{selects['budget']}
</div>
<p>Your answers stay on this page until you choose to open your email or WhatsApp app. {policy}</p>
<div class="atlas-actions"><button type="submit" class="atlas-button solid">Prepare email</button><button type="submit" name="channel" value="whatsapp" class="atlas-button">Prepare WhatsApp message</button></div>
<p data-brief-status role="status" aria-live="polite"></p><div class="atlas-actions" data-brief-actions hidden><a data-brief-open class="atlas-button solid" rel="noopener noreferrer">Open message</a><button type="button" class="atlas-button" data-brief-copy>Copy brief</button></div>
</form><aside class="trust-card"><h2>Contact the studio directly</h2><p>Email {direct} for a project or collaboration. For a short audio or screen-share conversation, {link(page, relative, 'book/index.html', 'request a discovery call')}.</p>
<p>Share only what is needed for your first brief. Keep personal IDs, credentials and payment details out of the enquiry.</p></aside></section>'''


def project_tour(page, relative):
    steps = (
        ('Discover', 'Project brief', 'Agree on the goal and the first deliverable.', 'A local retailer needs a site that works well on phones. The brief sets out the audience, what visitors need to do and a budget range.', 'Target audience', 'Mobile shoppers', 'Next decision', 'Approve the scope'),
        ('Design', 'Design direction', 'Review a working direction before development.', 'Agree on layout, type and navigation. The studio shows what the design does on a small screen so feedback can focus on the flow.', 'Review', 'Responsive prototype', 'Next decision', 'Approve the direction'),
        ('Build', 'Staging review', 'Try the interaction in a working build.', 'Use the sample staging storefront to filter the catalog and add an item to the basket. Review the agreed behavior before sign-off.', 'Environment', 'Working sample', 'Next decision', 'Approve staging'),
        ('Deliver', 'Handover', 'Take control of the agreed deliverables.', 'Receive the custom code, repository access and launch notes after final approval and payment. The handover identifies ongoing maintenance and any third-party costs.', 'Delivery', 'Code and launch notes', 'Next decision', 'Confirm receipt'),
    )
    stage_id = 'project-tour'
    tabs = ''.join(f'<button type="button" id="{stage_id}-tab-{i}" role="tab" aria-controls="{stage_id}-panel-{i}" aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}"><span>0{i+1}</span>{name}</button>'
                   for i,(name,*_) in enumerate(steps))
    panels = []
    for i, (name, heading, lead, desc, first, first_value, last, last_value) in enumerate(steps):
        demo = link(page, relative, 'work/commerce-system/index.html', 'Open sample staging', 'atlas-button solid tour-demo') if i == 2 else ''
        panels.append(f"""<section class="tour-stage" id="{stage_id}-panel-{i}" role="tabpanel" aria-labelledby="{stage_id}-tab-{i}" tabindex="0"{' hidden' if i else ''}>
<div class="tour-copy"><p class="tour-stage-label">{heading}</p><h3>{lead}</h3><p>{desc}</p>{demo}</div>
<div class="tour-output"><h4>{heading}</h4><dl><div><dt>{first}</dt><dd>{first_value}</dd></div><div><dt>{last}</dt><dd>{last_value}</dd></div></dl><div class="tour-output-mark" aria-hidden="true"><img src="{relative(page,'assets/brand/veloryz-mark.svg')}" loading="lazy" alt="" width="96" height="96"></div></div>
</section>""")
    return f"""<section class="studio-tour" data-project-tour aria-labelledby="{stage_id}-title">
<header class="tour-head"><div><p class="eyebrow">Project walkthrough</p><h2 id="{stage_id}-title">Brief to handover</h2></div><p>Play the 60-second guide or pick a stage to explore a sample project.</p></header>
<div class="tour-interface"><div class="tour-tabs" role="tablist" aria-label="Project stages">{tabs}</div>
{''.join(panels)}
<div class="tour-controls"><button type="button" data-tour-prev>Previous</button><progress data-tour-progress aria-label="Tour progress" max="60" value="0"></progress><output data-tour-count aria-live="polite">1 of 4</output><button type="button" data-tour-play>Play tour</button><button type="button" data-tour-next>Next</button></div></div>
</section>"""


def selected_work(page, relative):
    cards = []
    for slug, title, brief, architecture, deliverables in CONCEPTS:
        action = link(page, relative, 'work/' + slug + '/index.html', 'Open interactive preview', 'atlas-button solid')
        cards.append(f'<article class="trust-card trust-concept"><p class="atlas-kicker">Original studio concept</p><h2>{title}</h2><dl>'
            f'<dt>Problem / brief</dt><dd>{brief}</dd><dt>Technical architecture</dt><dd>{architecture}</dd>'
            f'<dt>Deliverables included</dt><dd>{deliverables}</dd></dl>{action}</article>')
    return '<section class="atlas-band trust-stack" aria-label="Original concept builds">' + ''.join(cards) + (
        '<p>Looking for third-party inspiration? ' + link(page, relative, 'design/index.html', 'Browse the design library') + '.</p></section>')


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
