"""Build self-contained, fictional HTML demos for the design catalogue."""
from hashlib import sha256
from html import escape

# Each profile has its own content, visual rhythm, and interactive workflow.
PROFILES = {
    'Template Collections': ('collection', 'Choose a starting point.', 'Explore a collection of ready-to-edit site directions.', 'Browse templates',
        ('All', 'Business', 'Portfolio', 'Editorial'), ('Daybreak', 'Field Notes', 'Studio North', 'The Review', 'Assembly', 'Common Room')),
    'Ecommerce & B2B': ('shop', 'Objects for everyday use.', 'A focused storefront with a working sample basket.', 'Shop the collection',
        ('All', 'Home', 'Studio', 'Travel'), ('Form lounge chair', 'Studio tray', 'Transit bag', 'Stone vessel', 'Arc table lamp', 'Everyday flask')),
    'Grocery & Delivery': ('grocery', 'Good food, close by.', 'Browse the menu and put together a sample order.', 'Explore the menu',
        ('All', 'Bakery', 'Produce', 'Pantry'), ('Country sourdough', 'Orchard box', 'Good morning granola', 'Sesame loaf', 'Market greens', 'Olive oil set')),
    'Logistics & Transport': ('tracking', 'Follow every mile.', 'Track a sample shipment across the delivery network.', 'Track a shipment',
        ('All', 'Warehouse', 'In transit', 'Delivered'), ('Packing complete', 'Collected at depot', 'On the regional route', 'Out for delivery', 'Arrived at destination', 'Proof of delivery')),
    'Project Management': ('board', 'Work in the open.', 'Move sample tasks through a project board.', 'Open the board',
        ('Inbox', 'In progress', 'Done'), ('Define launch scope', 'Review mobile layout', 'Confirm content', 'Check keyboard flow', 'Prepare release', 'Review analytics')),
    'SaaS & Dashboards': ('dashboard', 'See the whole picture.', 'Explore a dashboard with sample metrics and a working reporting period.', 'View the dashboard',
        ('7 days', '30 days', '90 days'), ('Visits', 'Conversions', 'New accounts', 'Returning users', 'Completed actions', 'Top channels')),
    'Portfolio & Agency': ('portfolio', 'Design with a point of view.', 'Explore selected projects and open each case study.', 'See selected work',
        ('All', 'Identity', 'Digital', 'Space'), ('Northline', 'Everyday Archive', 'Sola House', 'Atlas Editions', 'Room for More', 'Open Practice')),
    'Editorial & Publishing': ('editorial', 'A journal for the curious.', 'Read stories about places, people, and the work behind them.', 'Read the latest',
        ('All', 'Culture', 'Places', 'Ideas'), ('The work of looking', 'A quieter kind of city', 'What a good tool changes', 'Notes from an open studio', 'In the shade of the coast', 'A new way to gather')),
    'Education & Learning': ('learning', 'Start with one lesson.', 'Explore a short sample course and track your progress.', 'Open the course',
        ('All', 'Foundations', 'Practice', 'Review'), ('The starting point', 'Build your first layout', 'Review the example', 'Design with intent', 'Test your decisions', 'Your next steps')),
    'Travel & Hospitality': ('travel', 'Find somewhere to go.', 'Browse sample stays and try an enquiry with fictional data.', 'Explore stays',
        ('All', 'Coast', 'City', 'Retreat'), ('The Cove House', 'June Hotel', 'Quiet Ridge', 'Marina Rooms', 'Civic Suites', 'Pine Terrace')),
    'Real Estate': ('property', 'Find room to live.', 'Compare sample properties and explore the listing details.', 'Browse properties',
        ('All', 'Apartment', 'Townhouse', 'Studio'), ('North Garden', 'The Terrace', 'Paper Mill Loft', 'Cedar Court', 'Round House', 'Linden Studio')),
    'Jobs & Hiring': ('jobs', 'Find your next team.', 'Filter sample openings, read a role, and save it to a shortlist.', 'Browse open roles',
        ('All', 'Design', 'Engineering', 'Operations'), ('Product designer', 'Frontend engineer', 'Studio coordinator', 'Brand designer', 'Platform engineer', 'Project specialist')),
    'Community & Nonprofit': ('community', 'Make room for good work.', 'Browse community initiatives and register a sample interest.', 'Explore initiatives',
        ('All', 'Local', 'Research', 'Events'), ('Neighbourhood exchange', 'Open data notes', 'Make it together', 'Repair weekend', 'Community survey', 'Evening workshop')),
    'Healthcare & Forms': ('forms', 'A simpler way to get started.', 'Explore a fictional intake form with example information.', 'Open sample form',
        ('All', 'General', 'Forms', 'Records'), ('Welcome desk', 'Sample intake', 'Appointment request', 'Record enquiry', 'Feedback', 'Form review')),
    'Motion & Components': ('motion', 'Give the interface movement.', 'Try motion presets and adjust the playback speed.', 'Test the controls',
        ('Float', 'Orbit', 'Pulse'), ('Float', 'Orbit', 'Pulse', 'Stagger', 'Spring', 'Scroll')),
    'Inspiration Only': ('collection', 'Explore a design direction.', 'Browse an original sample inspired by the catalogue topic.', 'Open the collection',
        ('All', 'Featured', 'New', 'Archive'), ('Opening scene', 'Soft focus', 'Night edition', 'New perspective', 'The reference shelf', 'An alternative view')),
}
ART = {
    'collection': (1, 2, 5, 12), 'shop': (2, 12, 5), 'grocery': (3, 5), 'tracking': (4, 8), 'board': (11, 9),
    'dashboard': (11, 1), 'portfolio': (1, 8, 2, 11), 'editorial': (5, 7, 8), 'learning': (6, 9),
    'travel': (7, 8), 'property': (8, 2), 'jobs': (9, 6), 'community': (9, 7, 6), 'forms': (10, 9), 'motion': (11, 1),
}
PALETTES = (
    ('#f1ede4','#29251e','#9b412d','#e9b790'), ('#eeefe8','#20271f','#396647','#c8d5a8'),
    ('#f1edf4','#252036','#5f48a6','#d8c8fb'), ('#e8eff3','#142b39','#275f8a','#b5d9ed'),
    ('#f5eee5','#24221e','#9a4d12','#f2c37f'), ('#eeeae5','#27272e','#434787','#c7c8eb'),
    ('#e8eeee','#172e2b','#27665e','#a5dacd'), ('#f5e9e9','#30212a','#8c3d59','#efbbcd'),
)
BRANDS = ('Aster', 'Common Ground', 'Folio', 'Linden', 'Northstar', 'Juniper', 'Rook', 'Softline',
          'Marrow', 'Dovetail', 'Sundial', 'Morrow', 'Daymark', 'Pebble', 'Offset', 'Oriel',
          'Holloway', 'Cloudline', 'Orbit', 'Goodfield', 'Trestle', 'Forma')
SUFFIX = {
    'collection':'Works','shop':'Supply','grocery':'Market','tracking':'Freight','board':'Projects',
    'dashboard':'Analytics','portfolio':'Studio','editorial':'Journal','learning':'School','travel':'Stays',
    'property':'Homes','jobs':'Careers','community':'Collective','forms':'Services','motion':'Motion',
}
DETAIL = {
    'collection':'Open this direction to explore its page structure and sample content.',
    'shop':'Part of the sample collection. Add it to your basket to try the interaction.',
    'grocery':'A sample menu item. Add it to your order to try the basket.',
    'portfolio':'A fictional case study. Explore the direction and compare the related work.',
    'editorial':'An independent sample story from the demo’s editorial collection.',
    'learning':'Work through the example, then mark this lesson complete.',
    'travel':'A fictional stay with sample availability and room details.',
    'property':'A sample listing with a flexible floor plan and a viewing enquiry.',
    'jobs':'An example role with a small collaborative team and space to take ownership.',
    'community':'A sample local initiative with an open invitation to participate.',
    'forms':'A sample service in this fictional demo.',
}
HEADLINES = {
    'collection': ('Find your next starting point.', 'A library worth browsing.', 'Start with a direction.'),
    'shop': ('Considered goods for daily life.', 'Find something well made.', 'The everyday edit.'),
    'grocery': ('Fresh from the market.', 'Your next good meal.', 'Made for sharing.'),
    'tracking': ('Know where it is.', 'Every delivery in view.', 'See the route ahead.'),
    'board': ('A clearer way to work.', 'Move work forward.', 'Organize the next release.'),
    'dashboard': ('Make sense of activity.', 'Check how things are moving.', 'Your reporting workspace.'),
    'portfolio': ('A selection of our work.', 'Make something worth seeing.', 'Ideas in practice.'),
    'editorial': ('Stories worth sitting with.', 'Notes on ordinary things.', 'A closer look at the world.'),
    'learning': ('Learn one step at a time.', 'Build something as you learn.', 'Make space to practice.'),
    'travel': ('Stay a little longer.', 'Plan your next quiet escape.', 'A different place to wake up.'),
    'property': ('Space for what comes next.', 'Take a look inside.', 'Find your kind of place.'),
    'jobs': ('Meet your next opportunity.', 'Do good work with good people.', 'See who’s hiring.'),
    'community': ('Small actions, shared effort.', 'Find a way to take part.', 'A place to work together.'),
    'forms': ('Start at the welcome desk.', 'Find the right next step.', 'A clearer intake experience.'),
    'motion': ('Try a new motion.', 'Explore how the pieces move.', 'Make a quiet interface move.'),
}
VARIATIONS = {
    'store': 'Ecommerce & B2B', 'gamic': 'Editorial & Publishing', 'magic-portfolio': 'Portfolio & Agency',
    'cruip': 'Portfolio & Agency', 'gsap-restricted': 'Motion & Components',
}

def e(value):
    return escape(str(value), quote=True)

def data_for(item):
    digest = sha256(item['id'].encode()).digest()
    group = item['category']
    if group == 'Inspiration Only':
        group = next((category for key, category in VARIATIONS.items() if key in item['id']), group)
    kind, heading, lead, cta, tabs, labels = PROFILES[group]
    variant = digest[0] % 4
    # Marketing starters and product apps need different experiences.
    if kind == 'dashboard' and any(word in item['name'].lower() for word in ('landing', 'boilerplate', 'starter')):
        kind, heading, lead, cta = 'portfolio', 'Give your next idea a home.', 'Explore a sample product launch with feature details.', 'Explore features'
        tabs, labels = ('All', 'Product', 'Team', 'Growth'), ('Workspace', 'Automation', 'Reports', 'Integrations', 'Collaboration', 'Launch kit')
    elif kind == 'forms' and 'dashboard' in item['id']:
        kind, heading, lead, cta, tabs, labels = PROFILES['SaaS & Dashboards']
        heading, labels = 'Manage the welcome desk.', ('Requests', 'Appointments', 'Open records', 'Follow-ups', 'Completed forms', 'Waiting list')
    if variant:
        heading = HEADLINES[kind][variant - 1]
    name = f'{BRANDS[digest[1] % len(BRANDS)]} {SUFFIX[kind]}'
    return kind, heading, lead, cta, tabs, labels, variant, name, digest

def button(label, **attributes):
    attrs = ''.join(f' {key.replace("_","-")}="{e(value)}"' for key, value in attributes.items())
    return f'<button type="button"{attrs}>{e(label)}</button>'

def toolbar(tabs):
    buttons = ''.join(button(label, data_filter=label, aria_pressed=str(index == 0).lower()) for index, label in enumerate(tabs))
    return f'<nav class="filters" aria-label="Filter examples">{buttons}</nav>'

def asset(n):
    return f'../../../assets/design-demos/photo-{n}.webp'

def cards(kind, tabs, labels, digest, variant):
    art = ART[kind]
    choices = tabs[1:]
    cards = []
    for index, title in enumerate(labels):
        tag = choices[index % len(choices)]
        price = 390 + (digest[4 + index] % 47) * 50
        order = (index + digest[3]) % len(art)
        description = DETAIL[kind]
        symbol = f'<span class="card-number" aria-hidden="true">{index+1:02}</span>'
        photo = f'<img src="{asset(art[order])}" alt="" loading="lazy" style="--position:{(29+index*9)%80}%">' if kind not in ('jobs','forms','learning','community') else symbol
        price_line = f'<span class="price">₹{price:,}</span>' if kind in ('shop','grocery') else ''
        action = {'shop': 'Add to basket','grocery':'Add to order','learning':'Start lesson','jobs':'View role','travel':'View stay','property':'View home','editorial':'Read story'}.get(kind,'Explore')
        cards.append(f'<article class="demo-item" data-group="{e(tag)}"><div class="card-media">{photo}</div>'
                     f'<div class="item-body"><span class="item-tag">{e(tag)}</span><h3>{e(title)}</h3>'
                     f'<p>{e(description)}</p><div class="card-actions">{price_line}'
                     f'{button(action, data_open=index, data_title=title, data_price=price)}</div></div></article>')
    return toolbar(tabs)+f'<div class="demo-grid" data-demo-grid data-variant="{variant}">'+''.join(cards)+'</div>'

def workspace(kind, tabs, labels, digest):
    if kind == 'board':
        lanes = []
        for index, lane in enumerate(tabs):
            tasks = ''.join(f'<li data-task><strong>{e(labels[j])}</strong>{button("Move task",data_move="",aria_label="Move "+labels[j])}</li>'
                            for j in range(index, len(labels), len(tabs)))
            lanes.append(f'<section class="lane"><h3>{e(lane)}</h3><ul>{tasks}</ul></section>')
        return '<div class="board">'+''.join(lanes)+'</div>'
    if kind == 'dashboard':
        metrics = ''.join(f'<article class="metric"><p>{e(label)}</p><strong data-metric="{180+digest[5+i]*9}">{180+digest[5+i]*9:,}</strong></article>' for i,label in enumerate(labels[:4]))
        bars = ''.join(f'<i data-bar="{16+digest[11+n]%78}" style="--bar:{16+digest[11+n]%78}%"></i>' for n in range(14))
        return toolbar(tabs)+f'<div class="metrics">{metrics}</div><div class="chart"><h3>Activity</h3><div class="bars" aria-hidden="true">{bars}</div></div>'
    if kind == 'tracking':
        events = ''.join(f'<li>{e(label)}</li>' for label in labels)
        return f'<div class="control-surface"><label>Shipment reference <input id="tracking-id" value="DEMO-101" autocomplete="off"></label>{button("Find sample shipment",data_track="")}<p data-track-message role="status"></p><ol data-tracking hidden>{events}</ol></div>'
    if kind == 'motion':
        return toolbar(tabs)+'''<div class="motion-surface" data-motion-demo data-effect="float"><div class="motion-object" aria-hidden="true"><i></i><i></i><i></i></div></div>
          <div class="motion-controls"><button type="button" data-toggle-motion aria-pressed="false">Pause</button><label>Speed <input data-speed type="range" min="0.4" max="2" step="0.1" value="1"></label><output data-speed-label>1×</output></div>'''
    return None

def render_demo(item):
    kind, heading, lead, cta, tabs, labels, variant, brand, digest = data_for(item)
    paper, ink, accent, tint = PALETTES[digest[2] % len(PALETTES)]
    art = ART[kind][digest[3] % len(ART[kind])]
    examples = workspace(kind, tabs, labels, digest) or cards(kind, tabs, labels, digest, variant)
    subhead = {'board':'Project board','dashboard':'Overview','tracking':'Shipment timeline','motion':'Motion playground','jobs':'Open roles','learning':'Course lessons','editorial':'Latest stories'}.get(kind,'Explore the collection')
    basket = button('Basket · 0', data_basket='') if kind in ('shop','grocery') else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>{e(brand)} · HTML demo</title>
<link rel="stylesheet" href="../../../assets/design-demos/demo.css?v=1"><script src="../../../assets/design-demos/demo.js?v=1" defer></script></head>
<body class="demo {kind} layout-{variant}" data-demo-id="{e(item['id'])}" style="--paper:{paper};--ink:{ink};--accent:{accent};--tint:{tint}">
<a class="skip" href="#examples">Skip to demo</a>
<header class="site-header"><a href="#top" class="brand"><span aria-hidden="true"></span>{e(brand)}</a>
<nav aria-label="Demo navigation"><a href="#examples">{e(subhead)}</a><a href="#about">About</a>{basket}</nav></header>
<main id="top"><section class="hero"><div class="hero-copy"><p class="eyebrow">{e(item['category'])}</p>
<h1>{e(heading)}</h1><p class="lead">{e(lead)}</p><a class="primary" href="#examples">{e(cta)}</a></div>
<div class="hero-media"><img src="{asset(art)}" alt="" fetchpriority="high"><span aria-hidden="true">{e(brand)}</span></div></section>
<section class="examples" id="examples"><header><h2>{e(subhead)}</h2><p>{e(item['description'])}</p></header>{examples}
<p class="status" data-action-status aria-live="polite"></p></section>
<section class="about" id="about"><h2>About this demo</h2><p>This original Veloryz example uses fictional content to demonstrate the {e(item['name'])} design direction.</p><a href="#top">Back to top ↑</a></section></main>
<footer class="site-footer"><strong>{e(brand)}</strong><span>Veloryz Studio · Sample experience</span></footer>
<dialog class="demo-dialog" aria-labelledby="dialog-title"><div class="dialog-bar"><h2 id="dialog-title"></h2><button type="button" data-close aria-label="Close">×</button></div><div data-dialog-content></div></dialog>
</body></html>
'''
