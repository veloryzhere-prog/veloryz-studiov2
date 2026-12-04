from html import escape
from pathlib import Path
from studio_desk import WA, EMAIL, SUPPORT
from studio_information import CONTACT_EMAIL, SUPPORT_EMAIL, STUDIO_SUMMARY
from trust_pages import CONFIG, clean_url

PRIMARY = (
    ('work/index.html', 'Work'),
    ('design/index.html', 'Design library'),
    ('services/index.html', 'Services'),
    ('motion-hub/index.html', 'Motion'),
    ('docs/index.html', 'Docs'),
)
GROUPS = (
    ('Explore', (
        ('index.html', 'Home'), ('work/index.html', 'Selected work'),
        ('design/index.html', 'Design library'), ('motion-hub/index.html', 'Motion Hub'),
        ('studio/index.html', 'About the studio'), ('services/index.html', 'Services'),
        ('teamjob/index.html', 'Studio collective'), ('process/index.html', 'Process'),
        ('index.html#notes', 'Studio notes'),
        ('index.html#carousel', '3D design carousel'),
    )),
    ('Plan a project', (
        ('create/index.html', 'Start a project'), ('pricing/index.html', 'Pricing and scope'),
        ('book/index.html', 'Book a call'), ('client-workspace/index.html', 'Client workspace'),
    )),
    ('Docs and guides', (
        ('docs/index.html', 'All documentation'), ('docs/studio/index.html', 'Studio guides'),
        ('docs/project-guides/index.html', 'Project creator guides'), ('developers/index.html', 'Developer resources'),
    )),
    ('Get help', (
        ('help/studio/index.html', 'Help centre'), ('support/index.html', 'Support'),
        ('help/assistant/index.html', 'Help assistant'), ('contact/index.html', 'Contact the studio'),
        ('trust-centre/index.html', 'Trust centre'),
    )),
)
MENU_TILES = (
    ('design/index.html','Design library','library/os-portfolio-and-agencies-8b-architecture.webp'),
    ('motion/scarf/index.html','Scarf in motion','frame-cut/scarf.jpg'),
    ('docs/studio/index.html','Studio guides','library/os-dashboards-and-saas-refine.webp'),
)
PUBLIC_ROUTES = [line.split('|') for line in (Path(__file__).resolve().parents[1]/'content/routes.tsv').read_text().splitlines()
                 if line and not line.startswith('#')]

def link(page, path, title, relative, extra=''):
    current = ' aria-current="page"' if page == path else ''
    return f'<a href="{escape(relative(page,path),quote=True)}"{current}{extra}>{escape(title)}</a>'


def menu_trigger(page, relative, title='Menu', extra=''):
    label = f'<span>{escape(title)}</span><svg width="18" height="16" viewBox="0 0 18 16" fill="none" aria-hidden="true"><path d="M1 5h16M5 11h12" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>'
    return f'<a class="studio-menu-trigger" href="{relative(page,"sitemap/index.html")}" data-studio-menu-open aria-haspopup="dialog" aria-expanded="false" aria-controls="studio-menu"{extra}>{label}</a>'


def header(page, relative):
    wordmark = relative(page,'assets/brand/wordmark-dark.webp')
    main = ''.join(link(page,path,title,relative, ' class="studio-header-docs"' if title == 'Docs' else '') for path,title in PRIMARY)
    create = link(page,'create/index.html','Start a project',relative,' class="studio-header-project"')
    return f'''<header class="studio-header" data-cursor-tone="paper"><div class="studio-header-inner">
<a class="studio-header-logo" href="{relative(page,'index.html')}" aria-label="VELORYZ Studio home"><img src="{wordmark}" alt="VELORYZ" width="132" height="40"></a>
<nav aria-label="Primary" class="studio-primary-nav">{main}</nav>
<div class="studio-header-actions">{create}{menu_trigger(page,relative)}</div>
</div></header>'''


def menu(page, relative):
    groups = ''.join(f'<section><h3>{escape(title)}</h3><ul>'+''.join(
        '<li>'+link(page,path,label,relative)+'</li>' for path,label in entries)+'</ul></section>' for title,entries in GROUPS)
    tiles = ''.join(f'<a href="{relative(page,path)}"><img src="{relative(page,"assets/"+asset)}" alt="" width="360" height="200" loading="lazy"><span>{escape(label)}</span></a>' for path,label,asset in MENU_TILES)
    return f'''<dialog id="studio-menu" class="studio-menu" data-studio-menu data-cursor-tone="paper" data-lenis-prevent aria-labelledby="studio-menu-title">
<div class="studio-menu-heading"><h2 id="studio-menu-title">Explore VELORYZ</h2><button type="button" data-studio-menu-close autofocus>Close <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></div>
<nav aria-label="Featured destinations" class="studio-menu-tiles">{tiles}</nav>
<nav aria-label="Site menu" class="studio-menu-groups">{groups}</nav>
<div class="studio-menu-bottom">{link(page,'sitemap/index.html','All pages',relative)}{link(page,'source-credits/index.html','Source credits',relative)}</div>
</dialog>'''


def footer(page, relative):
    directory = ''.join('<li>'+link(page,path,label,relative)+'</li>' for _,path,_,_,_,label,_ in PUBLIC_ROUTES)
    groups = (
        ('Explore', (('work/index.html','Selected work'),('design/index.html','Design library'),('motion-hub/index.html','Motion Hub'),('process/index.html','Project process'))),
        ('Studio', (('studio/index.html','About the studio'),('trust-centre/index.html','Trust centre'),('client-workspace/index.html','Client workspace'),('support/index.html','Support'),(CONFIG['githubUrl'],'Source on GitHub'))),
    )
    columns = ''.join(f'<nav aria-label="{title}"><h3>{title}</h3>'+''.join(link(page,path,label,relative) for path,label in entries if path)+'</nav>' for title,entries in groups)
    for key,label in (('xUrl','Studio log on X'),('instagramUrl','Studio on Instagram')):
        if url := clean_url(CONFIG[key]):
            columns = columns.replace('</nav>',link(page,url,label,relative)+'</nav>',1)
    contacts = (f'<section><h3>Contact</h3>{link(page,WA,"WhatsApp",relative," target=_blank rel=noopener")}'
        f'<span class="footer-channel-label">Projects</span>{link(page,EMAIL,CONTACT_EMAIL,relative)}'
        f'<span class="footer-channel-label">Existing project support</span>{link(page,SUPPORT,SUPPORT_EMAIL,relative)}</section>')
    policies = ''.join(link(page,path,label,relative) for path,label in (
        ('privacy/index.html','Privacy'),('terms/index.html','Terms'),('refunds/index.html','Refunds'),
        ('cookies/index.html','Cookies'),('source-credits/index.html','Source credits')))
    create = link(page,'create/index.html','Start a project',relative,' class="footer-project"')
    book = link(page,'book/index.html','Book a discovery call',relative,' class="footer-book"')
    return f"""<footer class="studio-footer studio-footer-v2" data-cursor-tone="ink"><div class="studio-footer-inner">
<div class="studio-footer-lead"><div><h2>Let’s build<span>.</span></h2><p>{escape(STUDIO_SUMMARY)}</p></div><div class="footer-next">{create}{book}</div></div>
<div class="studio-footer-core"><section><a href="{relative(page,'index.html')}" aria-label="VELORYZ Studio home"><img class="studio-footer-brand-mark" src="{relative(page,'assets/brand/wordmark.webp')}" alt="VELORYZ" width="174" height="53" loading="lazy"></a>{link(page,'index.html#main','Back to home',relative)}</section>{columns}{contacts}</div>
<div class="studio-footer-baseline"><details class="studio-footer-index"><summary>All public pages</summary><ul>{directory}</ul></details><div class="studio-footer-legal"><p>© 2026 VELORYZ Studio</p><nav aria-label="Policies and credits">{policies}</nav></div></div>
</div></footer>"""


def policy_highlights(page, relative):
    policies = (
        ('privacy/index.html', 'Privacy Policy', 'Your information, enquiry handoff and choices.', 'privacy'),
        ('terms/index.html', 'Terms of Service', 'Scope, responsibilities, delivery and ownership.', 'terms'),
        ('refunds/index.html', 'Refunds & cancellations', 'Completed work, unused funds and next steps.', 'refunds'),
    )
    cards = ''.join(f'<a class="studio-policy-card studio-policy-{kind}" href="{escape(relative(page,path),quote=True)}" data-policy-card'+(' aria-current="page"' if page==path else '')+f'><span class="studio-policy-symbol" aria-hidden="true"><svg width="23" height="27" viewBox="0 0 23 27" fill="none"><path d="M4 1.5h10l5.5 5.7V25H4V1.5Zm10 0v6h5.5M7.5 13h8M7.5 17h8M7.5 21h5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="studio-policy-copy"><strong>{escape(label)}</strong><small>{escape(copy)}</small><span class="studio-policy-read">Read policy</span></span></a>' for path,label,copy,kind in policies)
    return f'<section class="studio-policy-highlights" aria-label="Highlighted studio policies" data-policy-highlights><div class="studio-policy-heading"><p>The fine print, made clear</p><h2>Built on clarity.</h2><span>Your information. Our agreement. A fair way forward.</span></div><nav class="studio-policy-cards" aria-label="Privacy, terms and refunds">{cards}</nav></section>'


def menu_assets(page, relative):
    return f'<script src="{relative(page,"motion-settings.js?v=trust-v2")}"></script><link rel="stylesheet" href="{relative(page,"trust-pages.css?v=1")}"><link rel="stylesheet" href="{relative(page,"site-navigation.css?v=trust-v2")}"><script src="{relative(page,"studio-direction.js?v=1")}"></script><link rel="stylesheet" href="{relative(page,"studio-direction.css?v=1")}">'


def menu_script(page, relative):
    return f'<script src="{relative(page,"site-navigation.js?v=legal-editorial-20261204")}" defer></script><script src="{relative(page,"studio-review.js?v=1")}" defer></script>'
