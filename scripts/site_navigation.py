from html import escape
from pathlib import Path
from studio_desk import WA, EMAIL, SUPPORT
from studio_information import CONTACT_EMAIL, SUPPORT_EMAIL, STUDIO_SUMMARY

PRIMARY = (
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
        ('index.html#notes', 'Studio notes'),
        ('index.html#carousel', '3D design carousel'),
    )),
    ('Plan a project', (
        ('create/index.html', 'Start a project'), ('pricing/index.html', 'Pricing and scope'),
        ('book/index.html', 'Book a call'), ('client/index.html', 'Client workspace'),
    )),
    ('Docs and guides', (
        ('docs/index.html', 'All documentation'), ('docs/studio/index.html', 'Studio guides'),
        ('docs/project-guides/index.html', 'Project creator guides'), ('developers/index.html', 'Developer resources'),
    )),
    ('Get help', (
        ('help/studio/index.html', 'Help centre'), ('support/index.html', 'Support'),
        ('help/assistant/index.html', 'Help assistant'), ('contact/index.html', 'Contact the studio'),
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
<div class="studio-menu-bottom">{link(page,'sitemap/index.html','All pages',relative)}{link(page,'source-map.html','Source credits',relative)}</div>
</dialog>'''


def footer(page, relative):
    groups = ''.join(f'<section><h2>{escape(title)}</h2>'+''.join(link(page,path,label,relative) for path,label in entries)+'</section>' for title,entries in GROUPS)
    directory = ''.join('<li>'+link(page,path,label,relative)+'</li>' for _,path,_,_,_,label,_ in PUBLIC_ROUTES)
    contacts = ('<div class="studio-footer-contact"><span>Projects &amp; collaborations</span>'+link(page,EMAIL,CONTACT_EMAIL,relative)+'</div>'
        +'<div class="studio-footer-contact"><span>Support &amp; existing projects</span>'+link(page,SUPPORT,SUPPORT_EMAIL,relative)+'</div>'
        +link(page,WA,'WhatsApp',relative,' target="_blank" rel="noopener noreferrer"'))
    legal = ''.join(link(page,path,label,relative) for path,label in (
        ('sitemap/index.html','Site map'),('source-map.html','Source credits'),('trust/index.html','Trust centre'),('privacy/index.html','Privacy'),('terms/index.html','Terms'),('cookies/index.html','Cookies')))
    return f'''<footer class="studio-footer" data-cursor-tone="ink"><div class="studio-footer-inner">
<div class="studio-footer-brand"><div class="studio-footer-identity"><a href="{relative(page,'index.html')}" aria-label="VELORYZ homepage"><img src="{relative(page,'assets/brand/wordmark.webp')}" alt="VELORYZ" width="174" height="53"></a><p>{escape(STUDIO_SUMMARY)}<span>Based in India.</span></p></div><div class="studio-footer-contact-list">{contacts}</div></div>
<nav class="studio-footer-groups" aria-label="Footer">{groups}</nav>
<details class="studio-footer-index"><summary>All public pages</summary><ul>{directory}</ul></details>
<div class="studio-footer-legal"><p>© 2026 VELORYZ Studio</p><nav aria-label="Site information">{legal}</nav></div>
</div></footer>'''


def menu_assets(page, relative):
    return f'<script src="{relative(page,"motion-settings.js?v=2")}"></script><link rel="stylesheet" href="{relative(page,"site-navigation.css")}">'


def menu_script(page, relative):
    return f'<script src="{relative(page,"site-navigation.js")}" defer></script>'
