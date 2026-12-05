from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from html import escape
import json
import os
import re
from urllib.parse import urlsplit, urlunsplit
from markdown_it import MarkdownIt
from studio_desk import desk, channels
from studio_information import CONTACT_EMAIL, SUPPORT_EMAIL, contact_information, delivery_information
from agency_page import agency_page
from composed_home import composed_home
from legal_pages import POLICIES, VERSION as POLICY_VERSION, policy_page, policy_text
from project_blueprint import project_blueprint
from trust_pages import PILLARS, brief_form, case_study, handoff, project_tour, selected_work, trust_centre
from design_media import COVERS, HOME_REEL, SERVICE_MEDIA, STUDIO_MEDIA, REPLACED, asset
from site_content import COLLECTIONS, HELP_TOPICS, SERVICES, STAGES, STUDIES
from site_navigation import header, menu, menu_assets, menu_script, menu_trigger, policy_highlights, footer as studio_footer

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
CONTENT = ROOT / 'content'
MARKDOWN = MarkdownIt('commonmark', {'html': False}).enable('table')
INDEX = 'index.html'
SITE_URL = 'https://veloryzhere-prog.github.io/veloryz-studiov2/'

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

written_paths = set()


def save(path, html):
    source = DIST / path
    source.parent.mkdir(parents=True, exist_ok=True)
    if path.endswith('.html'):
        if 'class="studio-footer premium-footer"' in html:
            html = html.replace('</head>', f'<link rel="stylesheet" href="{relative(path, "premium-footer.css?v=live-ui-20261205")}"></head>', 1)
        if 'class="studio-footer premium-footer"' in html and 'studio-live-ui.css' not in html:
            html = html.replace('</head>', f'<link rel="stylesheet" href="{relative(path, "studio-live-ui.css?v=20261205-2")}"></head>', 1)
        html = add_share_metadata(path, html)
        updated_assets = dict.fromkeys(('atlas.js', 'studio-desk.js', 'studio-desk.css',
            'composed-home.js', 'catalog-page.js', 'scene.js', 'corridor.js', 'track-entry.js',
            'atlas.css', 'trust-pages.js'), 'trust-v2')
        updated_assets.update(dict.fromkeys(('composed-home.js', 'composed-home.css'), 'production-film'))
        if path == INDEX:
            updated_assets['composed-home.js'] = 'live-ui-20261205-r2'
        updated_assets.update(dict.fromkeys(('pointer.js', 'interaction.css'), 'native-20261204'))
        updated_assets['trust-pages.js']='milestone-20261204'
        def versioned(match):
            url = urlsplit(match.group(2))
            version = updated_assets.get(url.path.rsplit('/',1)[-1])
            if not version:
                return match.group(0)
            query = '&'.join(part for part in url.query.split('&') if part and not part.startswith('v='))
            query += ('&' if query else '') + 'v=' + version
            return match.group(1) + urlunsplit((url.scheme,url.netloc,url.path,query,url.fragment)) + match.group(3)
        html = re.sub(r'''(\b(?:src|href)=["'])([^"']+)(["'])''',versioned,html)
    source.write_text(html, encoding='utf-8')
    written_paths.add(path)

def h(value):
    return escape(str(value), quote=True)

def add_share_metadata(path, html):
    title = re.search(r'<title>(.*?)</title>', html, re.I | re.S)
    desc = re.search(r'<meta name="description" content="([^"]+)"', html, re.I)
    description = desc[1] if desc else h(routes.get(path, {}).get('desc') or (
        'Explore a credited live design reference in the VELORYZ Studio library.' if path.startswith('design/live/')
        else 'Explore VELORYZ Studio, an independent digital design and engineering studio based in India.'))
    title_text = title[1] if title else 'VELORYZ Studio'
    tags = '' if title else f'<title>{title_text}</title>'
    if not desc:
        tags += f'<meta name="description" content="{description}">'
    for prop, value in (
        ('og:type', 'website'), ('og:site_name', 'VELORYZ Studio'), ('og:title', title_text),
        ('og:description', description), ('og:url', SITE_URL + path.removesuffix('index.html')),
        ('og:image', SITE_URL + 'assets/frame-cut/scarf.jpg'),
        ('og:image:alt', 'VELORYZ Studio scarf and geometric mark'),
    ):
        if f'property="{prop}"' not in html:
            tags += f'<meta property="{prop}" content="{value}">'
    return html.replace('</head>', tags + '</head>', 1)

def relative(current, target):
    url = urlsplit(target)
    if url.scheme or url.netloc or not url.path:
        return target
    return urlunsplit(('', '', os.path.relpath(url.path, Path(current).parent), url.query, url.fragment))

routes = {}
for line in (CONTENT / 'routes.tsv').read_text().splitlines():
    if not line or line.startswith('#'):
        continue
    number, path, title, group, variant, label, desc = line.split('|')
    routes[path] = dict(number=int(number), path=path, title=title, group=group, variant=variant, label=label, desc=desc)

catalog = read_json(DIST/'assets/library/catalog.json')
listjs = (DIST/'assets/library/catalog.js').read_text().strip()
catalog_data = json.loads(listjs.removeprefix('window.VELORYZ_CATALOG = ').removesuffix(';'))
previews = set(catalog_data.get('localPreviews', []))
active = [item for item in catalog['items'] if item['enabled']]
reference_source = {item['id']: item for item in active}

def reference_badge(item):
    license_name = item.get('license', '')
    openly_licensed = re.match(r'^(?:MIT(?:$| \(| on template repos)|BSD-3-Clause|A?GPL-)', license_name)
    return 'Open-Source Reference' if openly_licensed and 'repo claim' not in license_name else 'Source Reference'

docs = {}
source_bodies = {}
source_references = {}
for source, key, convert in (
    ('project-docs.json', 'documents', lambda a: dict(path='/docs/'+a['id'], title=a['label'], category=a['category'], summary=a['description'], content=a['markdown'])),
    ('studio-docs.json', 'articles', lambda a: dict(path=a['path'], title=a['title'], category=a['category'], summary=a['summary'], content=a['markdown'])),
    ('knowledge.json', None, lambda a: dict(path=a['path'], title=a['title'], category=a['category'], summary=a['task'], content=a['body'])),
):
    data = read_json(CONTENT/source)
    for article in (data[key] if key else data):
        entry = convert(article)
        name = entry['path'].strip('/')
        entry['path'] = name+'.html'
        # Preserve the source articles associated with landing pages as dedicated references.
        if name+'/index.html' in routes or entry['path'] in routes:
            if name not in ('docs/studio','help/studio'):
                raise ValueError('Unexpected original article collision: '+name)
            entry['path']='docs/reference/'+('studio-home' if name=='docs/studio' else 'help-centre-home')+'.html'
        path=entry['path']
        source_bodies.setdefault(path,[]).append((source,entry['content']))
        refs=article.get('refs',[])
        related=article.get('related',[])
        if refs:
            reference_lines=[]
            for ref in refs:
                u=urlsplit(ref['url'])
                if u.scheme!='https' or not u.netloc:raise ValueError('Unsafe reference '+ref['url'])
                reference_lines.append('- ['+ref['title'].replace('[','\\[').replace(']','\\]')+']('+ref['url']+')')
            source_references[path]=refs
            entry['content']+='\n\n## Sources and further reading\n\n'+'\n'.join(reference_lines)
        if related:
            related_lines=[]
            for ref in related:
                target='/'+ref['canonical'].lstrip('/')
                related_lines.append('- ['+ref['title'].replace('[','\\[').replace(']','\\]')+']('+target+')')
            entry['content']+='\n\n## Related original guides\n\n'+'\n'.join(related_lines)
        if path in docs:
            prior=docs[path]['content']
            if prior!=entry['content']:
                entry['content']+='\n\n## Existing Studio operational reference\n\n'+prior
        docs[path]=entry

# Original documentation is the canonical collection; supplementary handbooks do not replace it.
original_docs = dict(docs)
for path, addition in read_json(CONTENT/'documentation/v2-updates.json').items():
    if path not in original_docs:
        raise ValueError('Unknown documentation update target: '+path)
    docs[path] = dict(docs[path], content=addition.strip()+'\n\n'+docs[path]['content'])

handbook_paths = {'customer': 'docs/customer-handbook.html', 'technical': 'docs/studio/technical-handbook.html'}
for kind, path in handbook_paths.items():
    source = (CONTENT / 'handbooks' / (kind + '-handbook.md')).read_text(encoding='utf-8')
    title = source.splitlines()[0].removeprefix('# ')
    docs[path] = dict(path=path, title=title, category='Customer guides' if kind=='customer' else 'Technical reference',
                      summary='Studio guidance and explicitly labelled implementation boundaries.', content=source)
    sections = list(re.finditer(r'^## (.+)$', source, re.M))
    for idx, match in enumerate(sections, 1):
        end = sections[idx].start() if idx < len(sections) else len(source)
        body = source[match.end():end]
        chapter = f'docs/{kind}/chapter-{idx:02d}.html'
        label = match[1]
        docs[chapter] = dict(path=chapter, title=label, category='Customer guides' if kind=='customer' else 'Technical reference',
                             summary=title, content=body.strip())


for entry in read_json(CONTENT/'documentation/advanced-guides.json'):
    if entry['path'] in docs or entry['path'] in routes:
        raise ValueError('Duplicate documentation path '+entry['path'])
    docs[entry['path']] = entry

for item in active:
    item['referenceBadge'] = reference_badge(item)
    item['path'] = 'design/'+item['id']+'/index.html'

path_map = {'/': 'index.html', '/designs': 'design/index.html', '/docs.html': 'docs/index.html',
            '/client': 'client-workspace/index.html', '/trust': 'trust-centre/index.html',
            '/start-a-project': 'create/index.html', '/security/':'trust-centre/index.html', '/security':'trust-centre/index.html', '/privacy/request/':'privacy/choices/index.html', '/privacy/request':'privacy/choices/index.html', '/copyright/':'docs/copyright.html', '/copyright':'docs/copyright.html'}
for legacy in ('client', 'trust', 'start-a-project'):
    path_map.update({f'/{legacy}/': path_map[f'/{legacy}'], f'/{legacy}/index.html': path_map[f'/{legacy}']})
legacy_markdown = {a['filename']: 'docs/'+a['id']+'.html' for a in read_json(CONTENT/'project-docs.json')['documents']}
for path in [*routes, *docs, *(item['path'] for item in active)]:
    stem = path.removesuffix('/index.html').removesuffix('.html')
    for key in ('/'+stem, '/'+stem+'/', '/'+path):
        path_map[key] = path

def a(page, url, label, classes='', extra=''):
    css = f' class="{classes}"' if classes else ''
    return f'<a{css} href="{h(relative(page, url))}" {extra}>{h(label)}</a>'

def credit_badge(page, item):
    return a(page, 'source-credits/index.html#' + item['id'], reference_badge(item), 'studio-reference-badge')

def source_credits(r):
    page = r['path']
    rows = []
    for item in sorted(active, key=lambda item: item['name'].casefold()):
        original = a(page, item['source'], 'Original source and license', extra='target=_blank rel=noopener')
        folder = 'design-source-previews/' + item['id'] + '/'
        bundled = ''.join(a(page, folder + filename, label, extra='target=_blank rel=noopener')
                          for filename, label in (('LICENSE', 'Bundled license'), ('CREDITS.md', 'Asset credits'))
                          if (DIST / folder / filename).is_file())
        rows.append(f'<article class="trust-card" id="{h(item["id"])}"><p class="atlas-kicker">{reference_badge(item)}</p>'
                    f'<h2>{h(item["name"])}</h2><p>{h(item.get("author") or "See the upstream publisher")}'
                    f' · {h(item.get("license") or "See publisher terms")}</p><div class="atlas-actions">{original}{bundled}</div></article>')
    return intro(r) + '<section class="atlas-band trust-stack"><p>Original upstream sources are linked where available; reference-only records do not substitute a fictional demo. The publishers retain their rights. Review the named license and any separate asset terms before reuse.</p>' + ''.join(rows) + '</section>'

def img(page, asset, alt='', extra=''):
    return f'<img src="{h(relative(page, asset))}" alt="{h(alt)}" {extra}>'

def icon(path):
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>'

LINES = [
    'M5 25h22M8 24V12l8-6 8 6v12M12 24v-7h8v7',
    'M5 8h22v16H5zM5 13h22M12 13v11M15 17h8M15 20h5',
    'M6 23c4-16 10-16 15-9 4 6 7 3 7-4M4 16h24',
    'M7 22h18V9H7zM10 18l4-4 3 3 2-2 3 3M10 25h12',
    'M6 6h20v20H6zM6 13h20M6 20h20M13 6v20M20 6v20',
    'M16 5a11 11 0 1 1 0 22 11 11 0 0 1 0-22Zm-4 8a4 4 0 1 1 6 3.5c-2 1-2 2-2 3M16 23v.2',
]

def source_key(route):
    return f' data-source="{route["number"]}"' if route.get('number') else ''

def doc_shell(r, content, *, scripts=(), extra_css=(), main_class=''):
    page = r['path']
    has_desk = r['variant'] in {'create','support','help','contact','assistant'}
    css = ('interaction.css','vendor/lenis-vendored.css','atlas.css',*extra_css,'studio-type.css','catalogue-transitions.css')
    if has_desk:
        css += ('studio-desk.css',)
    js = ('vendor/lenis-studio.js','vendor/motion-clock.js','vendor/smooth-scroll.js','pointer.js','atlas.js','experience-transitions.js',*scripts)
    if r['variant'] in {'docs','studio-docs','article','help','assistant','project-guides','field-guides'}:
        css += ('documentation-full.css?v=2',)
        js += ('documentation-reader.js?v=1',)
    if has_desk:
        js += ('studio-desk.js',) if r['variant'] in {'help','assistant'} else ('guide-index.js','studio-desk.js')
    links = ''.join(f'<link rel="stylesheet" href="{relative(page,x)}">' for x in css)
    loaded = ''.join(f'<script src="{relative(page,x)}" defer></script>' for x in js)
    base = relative(page, 'atlas.css').removesuffix('atlas.css') or './'
    curated = {'work', 'concept', 'case-study', 'studio', 'journey', 'services', 'process',
               'docs', 'studio-docs', 'article', 'help', 'assistant', 'project-guides', 'field-guides',
               'sitemap', 'contact', 'support', 'pricing', 'payments', 'workspace', 'booking',
               'platform', 'team', 'developers', 'report', 'handoff', 'trust', 'credits', 'sources'}
    surface = r['variant'] if r['variant'] in curated | {'policy'} else 'study'
    if surface not in {'study', 'policy'}:
        links += f'<link rel="stylesheet" href="{relative(page, "editorial.css?v=1")}">'
        loaded += f'<script src="{relative(page, "editorial.js?v=1")}" defer></script>'
    dark = ' data-cursor-tone="ink"' if r['variant'] in {'field','rooms','wire','posters','controls','corridor','seam','scarf','cinema','type-orbit'} else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{h(r["desc"])}"><title>{h(r["title"])} · VELORYZ Studio</title><link rel="icon" href="{base}assets/brand/veloryz-mark.svg">{links}{menu_assets(page,relative)}</head>
<body class="atlas-page page-{r["variant"]}" data-root="{base}" data-v2-surface="{surface}"{source_key(r)}{dark}><div class="atlas-progress" aria-hidden="true"></div><a class="atlas-skip" href="#main">Skip to content</a>{header(page,relative)}
<main id="main" class="{main_class}" tabindex="-1">{content}</main>{studio_footer(page,relative)}{desk(page,base,relative) if has_desk else ''}{menu(page,relative)}{loaded}{menu_script(page,relative)}</body></html>'''

def intro(r, actions='', extra=''):
    return (f'<section class="atlas-intro {extra}"><div class="intro-text"><p class="atlas-kicker">{h(r["group"])}</p>'
            f'<h1 data-page-title>{h(r["title"])}</h1><p class="atlas-lead">{h(r["desc"])}</p>{actions}</div></section>')

def group_links(r, rows, classes='quick-list'):
    return f'<div class="{classes}">' + ''.join(
        f'<a class="guide-tile" href="{h(relative(r["path"], path))}">{icon(LINES[i%len(LINES)])}<span><strong>{h(title)}</strong><small>{h(summary)}</small></span></a>'
        for i,(title, summary,path) in enumerate(rows)) + '</div>'

def search_ui(r, subset):
    page = r['path']
    return f'''<section class="guide-search" data-document-search="{subset}">
<label for="guide-search">Search guides</label><input id="guide-search" type="search" autocomplete="off" placeholder="Try publishing, project brief, or animation" aria-controls="guide-results">
<p class="search-status" role="status"></p><div id="guide-results" class="search-results" hidden></div></section>
<script src="{relative(page, 'guide-index.js')}" defer></script>'''

def gallery_cards(r, records=STUDIES):
    page = r['path']
    cards = []
    for item, title, kind, copy in records:
        image = f'assets/library/{item}.webp'
        target = reference_source[item]['path']
        cards.append(f'<article class="atlas-card" data-gallery-card data-title="{h(title)}" data-label="{h(kind)}" data-deck="{h(copy)}" data-file="{relative(page,target)}">'
            f'<a class="card-image" href="{relative(page,target)}" data-file-open data-transition="pixels">{img(page,image,title+" source preview","loading=lazy decoding=async")}</a>'
            f'<div class="card-copy"><p class="atlas-kicker">{h(kind)}</p><h2>{a(page,target,title,extra="data-file-open")}</h2><p>{h(copy)}</p>{credit_badge(page,reference_source[item])}</div></article>')
    return ''.join(cards)

def faqs():
    return '<div class="atlas-faq">' + ''.join(f'<details><summary>{h(q)}</summary><p>{h(answer)}</p></details>' for q,answer in HELP_TOPICS) + '</div>'

def subheading(title, text=''):
    return f'<header class="section-head"><h2>{h(title)}</h2>{f"<p>{h(text)}</p>" if text else ""}</header>'

def topic_page(r):
    mode, page = r['variant'], r['path']
    result = intro(r)
    if mode in {'docs','studio-docs','help','assistant','project-guides','field-guides'}:
        help_mode = mode in {'help','assistant'}
        subset = {'studio-docs':'studio','project-guides':'project','field-guides':'field'}.get(mode,'help' if help_mode else 'all')
        paths = [('Create a project','help/studio/create-project.html'),('Preview and publish','help/studio/publish.html'),('Talk to support','support/index.html')] if help_mode else [('Start a first project','docs/studio/start/first-project.html'),('Explore the editor','docs/studio/editor/overview.html'),('Understand the project process','process/index.html')]
        list_items = ''.join('<li>'+a(page,url,label,extra='data-file-open data-transition="pixels"')+'</li>' for label,url in paths)
        rail = f'<aside class="docs-shortcut" aria-label="Common tasks"><h2>{"Common tasks" if help_mode else "Start here"}</h2><ul>{list_items}</ul></aside>'
        result = f'<div class="docs-lead-grid">{intro(r, search_ui(r, subset), "docs-intro")}{rail}</div>'
        if mode == 'help':
            result += f'<section class="atlas-band">{subheading("Popular questions")}{faqs()}</section>'
        if mode == 'assistant':
            result += f'<section class="atlas-band"><div class="atlas-callout"><h2>Studio help assistant</h2><p>Open the live assistant for questions that need the studio’s current services.</p>{a(page,"https://veloryz.online/help/assistant/","Open live help","atlas-button solid")}</div></section>'
        else:
            result += f'<section class="atlas-band">{subheading("Browse by topic")}{group_links(r,COLLECTIONS,"guide-grid")}</section>'
        if mode in {'docs','studio-docs','help','project-guides','field-guides'}:
            collection = {'studio-docs':'docs/studio/','help':'help/','field-guides':'docs/field-notes/','project-guides':'docs/'}.get(mode,'')
            known = [d for d in docs.values() if d['path'].startswith(collection) and (mode!='project-guides' or (d['path'].count('/')==1 and d['category']!='Customer guides'))]
            handbooks = ''
            if mode == 'docs':
                handbooks = f'<section class="atlas-band">{subheading("Companion handbooks","Additional references; the full original guide collection is above.")}{group_links(r,[("Customer handbook","Planning, payments and support.","docs/customer-handbook.html"),("Technical handbook","Architecture, integrations and release.","docs/studio/technical-handbook.html")],"guide-grid")}</section>'
            grouped = {}
            for entry in known: grouped.setdefault(entry['category'],[]).append(entry)
            groups = ''.join(f'<details open><summary>{h(name)} <small>{len(articles)}</small></summary><ul>' +
               ''.join(f'<li>{a(page,article["path"],article["title"],extra="data-file-open")}</li>' for article in articles) + '</ul></details>'
               for name,articles in sorted(grouped.items()))
            result += f'<section class="atlas-band document-index" id="all-guides">{subheading("All guides",f"{len(known)} individual guides across {len(grouped)} topics.")}{groups}</section>'+handbooks
    if mode in {'support','contact'}:
        if mode == 'contact':
            result += contact_information(page,relative)
        else:
            result += f'<section class="atlas-band atlas-callout contact-desk-band"><h2>{"Other ways to connect" if mode == "contact" else "Find the right support"}</h2><p>New work: {CONTACT_EMAIL}. Existing projects and technical help: {SUPPORT_EMAIL}.</p>{channels(page,relative)}<button class="desk-inline" data-desk-open="assistant" type="button">Ask the studio guide</button></section>'
    if mode == 'support':
        result += f'<section class="atlas-band">{group_links(r,[("Find an answer","Search the help centre.","help/studio/index.html"),("Report an issue","Prepare the details the studio needs to reproduce it.","report-bug/index.html"),("Get help with a project","Open the live client workspace.","client-workspace/index.html")],"guide-grid support-tiles")}</section>'
        result += f'<section class="atlas-band two-up"><div>{subheading("Contact the studio","For existing projects, include the project reference.")}{a(page,"mailto:help@veloryz.online","Email VELORYZ","atlas-button solid")}</div><div>{subheading("Common questions")}{faqs()}</div></section>'
    if mode == 'sitemap':
        for group in ('Studio','Work','Design','Motion','Docs','Help'):
            links = [entry for entry in routes.values() if entry['group']==group]
            result += f'<section class="atlas-band site-directory">{subheading(group)}<ul>' + ''.join(
                f'<li>{a(page,entry["path"],entry["label"],extra="data-file-open")}</li>' for entry in links) + '</ul></section>'
    if mode == 'trust':
        result += trust_centre(page, relative, len(active))
        result += '<section class="atlas-band">' + group_links(r, [
            ('Privacy policy', 'How enquiries and site data are handled.', 'privacy/index.html'),
            ('Terms of service', 'Scope, milestones and ownership.', 'terms/index.html'),
            ('Refunds', 'How completed work and unearned funds are assessed.', 'refunds/index.html'),
            ('Cancellation', 'How to end an enquiry or paid project.', 'cancellation/index.html'),
        ], 'guide-grid') + '</section>'
    if mode in {'developers','platform','team','pricing'}:
        rows = {
            'developers': [('Technical architecture','Read about the Studio application and its data flow.','docs/architecture.html'),('Motion accessibility','Review motion controls and performance guidance.','docs/studio/motion/accessibility-performance.html'),('Support','Report an integration issue.','support/index.html')],
            'platform': [('Project creator','Prepare a brief for a new project.','create/index.html'),('Design library','Choose an open-source reference.','design/index.html'),('Client workspace','Continue with an existing project.','client-workspace/index.html')],
            'team': [('About the studio','See the studio’s engineering workflow.','studio/index.html'),('Process','Review the stages and decisions for each project.','process/index.html'),('Contact','Discuss a project or collaboration.','contact/index.html')],
            'contact': [('New project','Tell us what you want to build.','create/index.html'),('Existing project','Open the live workspace.','client-workspace/index.html'),('Technical issue','Contact support or report a bug.','support/index.html')],
            'pricing': [('Prepare your scope','Define the goals, budget, and timing.','create/index.html'),('Planning and estimates','Read the studio’s guide to budgets and scope.','docs/pricing.html'),('Need a live quote?','Open the studio’s current pricing page.','https://veloryz.online/pricing/')],
        }[mode]
        if mode=='pricing': result += delivery_information(page,relative)
        result += f'<section class="atlas-band">{group_links(r,rows,"guide-grid")}</section>'
    if mode == 'team':
        result += f'<section class="atlas-band trust-stack"><img class="trust-brand-avatar" src="{relative(page,"assets/brand/veloryz-mark.svg")}" alt="VELORYZ Studio mark"><div class="trust-card"><h2>How the studio collaborates</h2><p>Design establishes the visual direction and interaction model. Engineering turns that direction into a working build. The project scope names the responsible contacts and identifies any agreed specialist collaboration.</p></div></section>'
    if mode in {'payments', 'workspace', 'booking'}:
        result += handoff(mode, page, relative)
    if mode == 'report':
        result += f"""<section class="atlas-band report-band"><form data-v2-report="{h(SUPPORT_EMAIL)}">
<label>Page or feature<input name="route" maxlength="240" required></label>
<label>Browser and device<input name="device" maxlength="160" required></label>
<label>Steps to reproduce<textarea name="steps" rows="3" maxlength="1200" required></textarea></label>
<label>What happened?<textarea name="observed" rows="3" maxlength="1200" required></textarea></label>
<label>What did you expect?<textarea name="expected" rows="3" maxlength="1200" required></textarea></label>
<p>Keep passwords, access tokens and customer records out of your report.</p>
<button class="atlas-button solid" type="submit">Review report</button>
</form><noscript><p>Email your report to <a href="mailto:{h(SUPPORT_EMAIL)}">{h(SUPPORT_EMAIL)}</a>.</p></noscript>
<section id="report-review" tabindex="-1" hidden><h2>Your report</h2><pre id="report-copy"></pre>
<p>Open your email app to send this report. Attach a screenshot there if it helps.</p>
<a id="report-email" class="atlas-button solid">Open email app</a></section></section>"""
    if mode == 'handoff':
        destination = 'https://veloryz.online/' + page.removesuffix('index.html')
        result += f'<section class="atlas-band"><div class="atlas-callout"><h2>Continue on VELORYZ</h2><p>{h(r["desc"])}</p>{a(page,destination,"Open the live page","atlas-button solid")}</div></section>'
    options = ('vendor/gsap.min.js','vendor/ScrollTrigger.min.js','vendor/Flip.min.js','vendor/SplitText.min.js','knowledge-motion.js?v=localized-heading-20261205') if mode in {'docs','studio-docs','sitemap','help','support'} else ()
    return doc_shell(r,result,scripts=options,extra_css=('scenes.css',) if options else ())

def market_page(item=None):
    template = (CONTENT / 'design-market-catalog.html').read_text(encoding='utf-8')
    values = {
        '__ROOT__': '../../' if item else '../',
        '__VIEW__': 'detail' if item else 'catalog',
        '__DESIGN_ID__': item['id'] if item else '',
        '__TITLE__': item['name'] if item else 'Design marketplace',
        '__DESCRIPTION__': item['description'] if item else (
            'Browse websites, storefronts, dashboards and UI components. Compare designs and build a brief with VELORYZ Studio.'),
    }
    markup = re.sub(r'__[A-Z_]+__', lambda match: h(values[match[0]]), template)
    page = item['path'] if item else 'design/index.html'
    return (markup.replace('<!-- STUDIO_HEADER -->', header(page, relative, actions=
                           '<button id="saved-toggle" type="button" aria-pressed="false">Saved <span id="saved-count">0</span></button>'))
            .replace('<!-- STUDIO_FOOTER -->', studio_footer(page, relative))
            .replace('<!-- STUDIO_MENU_ASSETS -->', menu_assets(page, relative))
            .replace('<!-- STUDIO_MENU -->', menu(page, relative) + menu_script(page, relative)))


def catalog_page(r):
    return market_page()

def build_preview():
    # The gallery never substitutes a fictional concept for an original.
    template = (CONTENT / 'design-preview.html').read_text(encoding='utf-8')
    save('design/preview/index.html', template)
    for item in active:
        destination = 'design/preview/index.html?design=' + item['id']
        old = 'design-source-previews/' + item['id'] + '/index.html'
        # Only archived catalogue entries declare this path as a legacy redirect.
        if item.get('v2Archive') and item.get('localSource') == '/' + old:
            save(old, alias(old, destination))
        page = 'design/live/' + item['id'] + '/index.html'
        save(page, alias(page, destination))


def design_file(item):
    return market_page(item)

def scene_page(r):
    page, mode = r['path'], r['variant']
    actions = ''
    art = ''
    sections = ''
    if mode == 'work':
        return doc_shell(r, intro(r) + selected_work(page, relative))
    if mode == 'studio':
        sections = '<section class="atlas-band trust-stack">' + ''.join(
            f'<article class="trust-card"><h2>{h(title)}</h2><p>{h(copy)}</p></article>' for title,copy in PILLARS) + '</section>'
        links = [('Studio collective','See how the studio collaborates.','teamjob/index.html'),
                 ('Process','See how a brief reaches staging and handover.','process/index.html'),
                 ('Trust centre','Review the payment schedule and ownership terms.','trust-centre/index.html')]
        mark = img(page, 'assets/brand/veloryz-mark.svg', 'VELORYZ Studio mark', 'class=trust-brand-avatar')
        return doc_shell(r, '<div class="scene-hero">' + intro(r) + mark + '</div>' + sections +
                         f'<section class="atlas-band">{group_links(r,links,"guide-grid")}</section>' + delivery_information(page,relative),
                         extra_css=('scenes.css',))
    if mode in {'wire','cinema','glass','type-orbit'}:
        key, name = COVERS[mode]
        additions = {'wire':'<span class="catalog-wire" aria-hidden="true"></span>',
                     'type-orbit':'<div class="glyph-orbit" aria-hidden="true"></div>'}
        art = (f'<figure class="atlas-object art-{mode}" data-object data-cursor-tone="ink">'
               f'{img(page,asset(key),name+" source preview")}{additions.get(mode,"")}</figure>')
        links = [('Open the design record','See the project and its upstream source.',reference_source[key]['path']),
                 ('Browse related designs','Open more projects from the design library.','design/index.html')]
        sections = f'<section class="atlas-band two-up">{subheading("About the design",r["desc"])}{group_links(r,links)}</section>'
    if mode == 'journey':
        sections = f'<section class="atlas-band">{project_tour(page,relative)}</section>'
        sections += '<ol class="atlas-band editorial-stages">'+''.join(f'<li>{subheading(name,copy)}</li>' for name,copy in STAGES)+'</ol>'
        sections += f'<section class="atlas-band case-copy">{a(page,"process/index.html","See the review and handoff process","atlas-button")}{a(page,"create/index.html","Prepare a brief","atlas-button solid")}</section>'
    if mode == 'rooms':
        room_links = [('The studio corridor','Walk through four design destinations.','motion/rooms/index.html'),('Motion Hub','Explore the original motion experiments.','motion-hub/index.html'),
                      ('The official mark','Drag, zoom, or rotate the studio mark.','motion/controls/index.html'),
                      ('Light bends here','Play with the studio’s pointer-responsive field.','motion/field/index.html')]
        art = f'<div class="room-plan" data-cursor-tone="ink">{img(page,"assets/brand/veloryz-mark.svg","")}<nav aria-label="Scene rooms">' + ''.join(
            a(page,target,name,'room-hotspot',extra=f'data-room="{index}"') for index,(name,description,target) in enumerate(room_links))+'</nav></div>'
        sections = f'<section class="atlas-band">{group_links(r,room_links,"guide-grid")}</section>'
    if mode == 'corridor':
        rooms = [(STUDIES[0],'Design library','design/index.html'),(STUDIES[1],'The studio','studio/index.html'),
                 (STUDIES[2],'Motion Hub','motion-hub/index.html'),(STUDIES[3],'Help centre','help/studio/index.html')]
        picks = ''.join(f'<button type="button" data-room-slide data-image="{relative(page,asset(record[0]))}" data-title="{h(label)}" data-href="{relative(page,path)}" aria-pressed="false">{h(label)}</button>' for record,label,path in rooms)
        art = f'<section class="atlas-band corridor" aria-label="Studio corridor"><div class="corridor-frame" tabindex="0" aria-label="Studio corridor, use the arrow keys to move"><canvas aria-hidden="true"></canvas>{img(page,asset(rooms[0][0][0]),"8B Architecture source preview","class=corridor-preview")}</div><div class="corridor-chapters">{picks}</div><div class="corridor-tools"><button type="button" data-room-step="-1">Previous room</button><output class="corridor-position" aria-live="polite"></output><button type="button" data-room-step="1">Next room</button>{a(page,"design/index.html","Open room","corridor-visit")}</div></section>'
    if mode == 'services':
        sections = '<section class="atlas-band services-stack" aria-label="Studio services">'+''.join(
            f'<article class="service-row"><h2>{h(name)}</h2><p>{h(copy)}</p>'
            f'<figure>{img(page,"assets/library/"+asset,name+" design reference","loading=lazy")}'
            '<figcaption>Third-party design reference</figcaption></figure></article>'
            for name,copy,asset in SERVICES)+'</section>'
        sections += f'<section class="atlas-band case-copy"><h2>Selected projects</h2>{a(page,"work/index.html","See the work","atlas-button")}</section>'
        sections += delivery_information(page,relative)
        sections += f'<section class="atlas-band case-copy">{a(page,"create/index.html","Start a project","atlas-button solid")}</section>'
    if mode == 'posters':
        entries = [('In motion','The studio scarf, linked to scroll.','motion/scarf/index.html','frame-cut/scarf.jpg'),
                   ('The shader field','A surface that responds to movement.','motion/field/index.html','library/'+COVERS['field'][0]+'.webp'),
                   ('Move the mark','The original V in an interactive scene.','motion/controls/index.html','brand/veloryz-mark.svg'),
                   ('At the seam','A marbled transition between two sections.','transitions/index.html','library/'+COVERS['studio'][0]+'.webp')]
        sections = '<section class="atlas-band posters-grid">'+''.join(
            f'<a class="motion-poster" data-file-open data-cursor-tone="ink" href="{relative(page,url)}">{img(page,"assets/"+asset,"", "loading=lazy")}<span><strong>{h(name)}</strong><small>{h(copy)}</small></span></a>'
            for name,copy,url,asset in entries)+'</section>'
    if mode == 'process':
        sections = '<ol class="atlas-band editorial-stages">'+''.join(
            f'<li><h2>{h(name)}</h2><p>{h(copy)}</p></li>' for name,copy in STAGES)+'</ol>'
        sections += delivery_information(page,relative)
        sections += f'<section class="atlas-band case-copy">{a(page,"create/index.html","Prepare your brief","atlas-button solid")}</section>'
    if mode == 'field':
        art = f'<div class="shader-deck" data-cursor-tone="ink">{img(page,asset(COVERS["field"][0]),"Refine source preview")}<canvas data-field aria-label="Pointer-responsive shader"></canvas></div>'
        sections = f'<section class="atlas-band atlas-callout"><h2>Shift the field</h2><label for="field-strength">Intensity</label><input type="range" id="field-strength" min="0" max="100" value="44"></section>'
    if mode == 'scarf':
        home = (CONTENT/'home.html').read_text()
        found = re.search(r'<section[^>]* id="scarf".*?</section>',home,re.S)
        assert found
        reel = re.sub(r'<div class="scarf-heading">.*?</div>','',found.group(0),count=1,flags=re.S)
        reel = re.sub(r'<(h2|div)[^>]*id="scarf-title".*?</\1>','',reel,count=1,flags=re.S)
        reel = reel.replace('aria-labelledby="scarf-title"','aria-label="Scarf scroll sequence"')
        reel = reel.replace('src="assets/','src="'+relative(page,'assets/ref').removesuffix('ref'))
        sections = reel
    if mode == 'controls':
        art = f'<div data-object class="atlas-object art-controls" data-cursor-tone="ink" tabindex="0" aria-label="Interactive VELORYZ mark, arrow keys rotate or zoom" data-pointer-mode="Rotate">{img(page,"assets/brand/veloryz-mark.svg","VELORYZ mark")}<canvas data-model-canvas aria-hidden="true"></canvas></div>'
        sections = '''<section class="atlas-band model-controls" aria-label="Mark controls"><button data-camera="ArrowLeft">Turn left</button><button data-camera="ArrowRight">Turn right</button><button data-camera="ArrowUp">Zoom in</button><button data-camera="ArrowDown">Zoom out</button><button data-camera="Home">Reset</button><p role="status" data-model-status>Loading the studio mark</p></section>'''
    if mode == 'seam':
        choices = ''.join(f'<option value="{key}">{key.title()}</option>' for key in ('marble','contour','craquelure','crumble','fray','ink','mist','roots','sediment','shavings','typeset'))
        actions = f'<label class="seam-choice">Seam effect <select data-seam-select>{choices}</select></label>'
        art = f'<figure class="seam-picture" id="seam-preview" data-seam data-cursor-tone="ink">{img(page,"assets/frame-cut/scarf.jpg","VELORYZ scarf texture")}</figure>'
        sections = f'<section class="atlas-band two-up seam-after"><div><h2 class="next__label">After the seam</h2><p class="next__text">The scarf’s colors carry into the next section as you scroll.</p></div>{a(page,"motion/scarf/index.html","Open the scarf sequence","atlas-button")}</section>'
    if mode in {'perspective','reel','ring','featured','compare'}:
        art = (f'<div class="gallery-stage" data-atlas-gallery data-mode="{mode}"><figure class="gallery-screen" data-cursor-tone="ink" tabindex="0" aria-label="Gallery preview. Left and right arrows change the selected design.">'
              f'<a href="{relative(page,reference_source[STUDIES[0][0]]["path"])}" data-gallery-open data-file-open>{img(page,"assets/library/"+STUDIES[0][0]+".webp",STUDIES[0][1]+" source preview","decoding=async")}</a>'
              '<div aria-hidden="true" class="gallery-type">'
              +'<span class="type__line"></span>'*5+'</div></figure><div class="gallery-bar"><button type="button" data-slide="-1">Previous</button><div><strong data-gallery-active aria-live="polite">8B Architecture</strong><p data-gallery-deck></p></div><button type="button" data-slide="1">Next</button></div></div>')
        sections = f'<section class="atlas-band study-grid">{gallery_cards(r,STUDIES[:4] if mode=="featured" else STUDIES)}</section>'
    if mode == 'depth':
        sections = f'<section class="atlas-band depth-grid">{gallery_cards(r)}</section>'
    if mode in {'studio','wire','cinema','glass','type-orbit','rooms','field','seam'}:
        content = '<div class="scene-hero">'+intro(r,actions)+art+'</div>'+sections
    else:
        content = intro(r,actions)+art+sections
    if mode in {'journey', 'process', 'services'}:
        return doc_shell(r, content, extra_css=('scenes.css',))
    return doc_shell(r, content, scripts=('vendor/gsap.min.js','vendor/ScrollTrigger.min.js','vendor/Flip.min.js','vendor/SplitText.min.js','vendor/motion.js')+(('corridor.js',) if mode=='corridor' else ('vendor/Physics2DPlugin.min.js','seam-picker.js') if mode=='seam' else ('scene.js',)),extra_css=('scenes.css','scarf-scroll.css') if mode=='scarf' else ('scenes.css',))

def legacy_assets(page, markup):
    return re.sub(r'\b(href|src)="([^"#][^"]*)"',lambda m: (
        m[1]+'="'+relative(page,m[2])+'"' if urlsplit(m[2]).path and not urlsplit(m[2]).scheme else m[0]),markup)

def project_page(r):
    return project_blueprint(r['path'], relative)

def article_url(page, raw):
    if raw in ('privacy.md','terms.md','refunds.md','cancellation.md'):
        return relative(page,raw.removesuffix('.md')+'/index.html')
    url = urlsplit(raw)
    if url.netloc == 'veloryz.online' and url.path in path_map and path_map[url.path] not in ('client-workspace/index.html',):
        return relative(page,path_map[url.path]) + (('#'+url.fragment) if url.fragment else '')
    if url.scheme or url.netloc or not url.path:
        return raw
    if url.path.startswith('/'):
        local = path_map.get(url.path)
    else:
        merged = '/'+os.path.normpath(str(Path(page).parent/url.path)).lstrip('/')
        local = path_map.get(merged)
    if not local and Path(url.path).name in legacy_markdown:
        candidate = legacy_markdown[Path(url.path).name]
        if candidate in docs:
            local = candidate
    if local:
        return relative(page,local)+(('#'+url.fragment) if url.fragment else '')
    if url.path.startswith('/'):
        return 'https://veloryz.online'+raw
    return None

def article_page(entry):
    page = entry['path']
    r = dict(path=page,title=entry['title'],desc=entry['summary'],group='Docs',variant='article')
    tokens = MARKDOWN.parse(entry['content'])
    output_tokens, toc = [], []
    seen = {}
    for i, token in enumerate(tokens):
        if token.type == 'heading_open' and i+1 < len(tokens):
            label = tokens[i+1].content
            name = re.sub(r'[^\w]+','-',label.lower()).strip('-') or 'section'
            seen[name] = seen.get(name,0)+1
            anchor = name+('-'+str(seen[name]) if seen[name]>1 else '')
            if token.tag == 'h1':
                token.tag = 'h2'; tokens[i+2].tag = 'h2'
            if token.tag == 'h2' and i==0 and label.casefold() == entry['title'].casefold():
                continue
            token.attrSet('id',anchor)
            if token.tag == 'h2':
                toc.append((anchor,label))
        if i in (1,2) and tokens[0].type == 'heading_open' and tokens[1].content.casefold() == entry['title'].casefold():
            continue
        if token.children:
            for child in token.children:
                if child.type == 'link_open':
                    raw = child.attrGet('href')
                    value = article_url(page,raw)
                    if value:
                        child.attrSet('href',value)
                    else:
                        child.attrSet('href','https://veloryz.online/'+page)
                    child.attrSet('data-file-open','')
                if child.type == 'image':
                    child.attrSet('src',article_url(page,child.attrGet('src')) or relative(page,'assets/brand/veloryz-mark.svg'))
        output_tokens.append(token)
    body = MARKDOWN.renderer.render(output_tokens, MARKDOWN.options, {})
    body = body.replace('<table>', '<div class="doc-table-wrap" tabindex="0" role="region" aria-label="Scrollable reference table"><table>').replace('</table>', '</table></div>')
    peers = [doc for doc in docs.values() if doc['category'] == entry['category']]
    position = peers.index(entry)
    nav_links = (a(page, 'docs/index.html', 'All documentation') + a(page,'help/studio/index.html','Help centre') +
                 ''.join(a(page, doc['path'], doc['title'], extra=
                           'aria-current="page"' if doc is entry else 'data-file-open') for doc in peers))
    sidebar = f'<aside class="article-nav"><nav aria-label="Documentation"><b>{h(entry["category"])}</b>{nav_links}</nav></aside>'
    mobile_nav = f'<details class="mobile-article-nav"><summary>Browse {h(entry["category"].lower())}</summary><nav aria-label="Documentation">{nav_links}</nav></details>'
    toc_links = ''.join(a(page, '#'+name, label) for name, label in toc)
    outline = f'<aside class="article-toc"><nav aria-label="On this page"><b>On this page</b>{toc_links}</nav></aside>' if toc else ''
    toc_mobile = f'<details class="mobile-outline"><summary>On this page</summary><nav aria-label="Article sections">{toc_links}</nav></details>' if toc else ''
    previous = a(page,peers[position-1]['path'],'Previous: '+peers[position-1]['title']) if position else ''
    following = a(page,peers[position+1]['path'],'Next: '+peers[position+1]['title']) if position+1<len(peers) else ''
    next_link = f'<nav class="article-next doc-neighbours" aria-label="Adjacent guides">{previous}{following}</nav>'
    breadcrumb = a(page, 'docs/index.html', 'Documentation')
    edition = ''
    if page in original_docs:
        edition = '<p class="doc-edition-note"><strong>Studio V2 edition note:</strong> The original detailed guide is retained in full. V5 previews and proposed features are historical or implementation guidance, not proof of current availability. '+a(page,'docs/customer-handbook.html','Customer handbook')+' · '+a(page,'docs/studio/technical-handbook.html','Technical handbook')+'</p>'
    word_count = len(entry['content'].split())
    minutes = max(1,(word_count+219)//220)
    edition_status = 'Original reference with historical implementation context' if page in original_docs else 'Supplementary Studio V2 guidance'
    related = [doc for doc in peers if doc is not entry][:4]
    related_html = '<section class="doc-related"><h2>Related documentation</h2><ul>'+''.join('<li>'+a(page,doc['path'],doc['title'])+'</li>' for doc in related)+'</ul></section>' if related else ''
    article = f"""<article class="doc-copy" data-document>{mobile_nav}
<nav class="breadcrumb" aria-label="Breadcrumb">{breadcrumb}</nav>
<header><p class="atlas-kicker">{h(entry["category"])}</p><h1>{h(entry["title"])}</h1><p class="atlas-lead">{h(entry["summary"])}</p><p class="doc-reading-meta">{word_count:,} words · {minutes} min read · {h(edition_status)}</p></header>
{edition}{toc_mobile}<div class="markdown">{body}</div>{related_html}{next_link}</article>"""
    return doc_shell(r, f'<div class="doc-layout">{sidebar}{article}{outline}</div>', extra_css=())

def replace_home_media(home):
    def poster(key, title, css=''):
        return f'<img class="{css}" alt="{h(title)} source preview" src="{asset(key)}" loading="lazy" decoding="async">'

    def reel(match):
        section = match[0].replace('Studio studies','Design in motion').replace(
            'A selection of VELORYZ studies in shape, material and motion.',
            'Explore six real projects from the catalog, from editorial websites to product dashboards.')
        items = ''.join(
            f'<li class="partner"><a class="partner__card" data-file-open href="{reference_source[key]["path"]}">'
            f'{poster(key,title,"partner__img")}<div class="partner__text"><span class="m-badge partner__year">{h(kind)}</span>'
            f'<h3 class="m-text-4 partner__name">{h(title)}</h3><p class="m-text partner__line">{h(copy)}</p></div></a></li>'
            for key,title,kind,copy in HOME_REEL)
        return re.sub(r'<ul class="again__wheel">.*?</ul>',lambda m:'<ul class="again__wheel">'+items+'</ul>',section,count=1,flags=re.S)
    home = re.sub(r'<section[^>]*id="again".*?</section>',reel,home,count=1,flags=re.S)

    media = iter(SERVICE_MEDIA)
    home = re.sub(r'(<div class="service__media"[^>]*>)<img[^>]*>',lambda m:m[1]+poster(*next(media)),home)
    examples = iter(STUDIO_MEDIA)
    home = re.sub(r'(<figure class="shot shot--(?:wide|tall)">)<img[^>]*>',lambda m:m[1]+poster(*next(examples)),home)
    home = home.replace('We’re VELORYZ, an independent studio building websites, brands, and digital experiences with a point of view.',
                        'VELORYZ designs and builds websites, digital products, and brand identities.')
    home = home.replace('We make the things','Design that makes').replace('people come back','people look twice')
    home = home.replace('people look twice&nbsp;to','people look twice').replace('people look twice to','people look twice')
    home = home.replace('We bring design, development and motion together to create websites and digital products people want to return to.',
                        'We bring design, development, and motion into one process, from the first prototype to release.')
    home = home.replace('Five practices and one team in the room, from the first workshop to the last release.',
                        'Design, development, and creative direction for every stage of a project.')
    home = home.replace('Ideas sized for culture and planned like a product roadmap, so the second month is better than the first.',
                        'Art direction, animation, and content for websites and campaigns.')
    home = home.replace('Positioning, naming and identity systems with enough range to stay interesting in year five.',
                        'Positioning, naming, and identity systems built to grow with the brand.')
    home = home.replace('Apps and platforms designed, engineered and measured by the same people who first sketched them.',
                        'Product workflows, interface design, prototypes, and design systems.')
    home = home.replace('<span class="m-text-7">Studio website</span><span class="m-text-6 role__place">VELORYZ</span>',
                        '<a href="studio/index.html" class="m-text-7">The studio</a>')
    home = home.replace('<span class="m-text-7">Studio docs</span><span class="m-text-6 role__place">Online</span>',
                        '<a href="docs/index.html" class="m-text-7">Documentation</a>')
    home = home.replace('<span class="m-text-7">Project enquiries</span><span class="m-text-6 role__place">Online</span>',
                        '<a href="create/index.html" class="m-text-7">Start a project</a>')
    corner = channels(INDEX,relative)+'<button class="desk-inline home-desk-help" type="button" data-desk-open="assistant">Ask the studio guide</button>'
    home = home.replace('<a class="contact__mail" href="start-project.html"><span>Start a project</span></a>',
                        '<a class="contact__mail" href="start-project.html"><span>Start a project</span></a>'+corner)
    # Keep scroll-linked emphasis visible even before the section enters.
    home = home.replace('{ opacity: 0.16 }, { opacity: 1, duration: 0.3, stagger: 0.06, ease: \'none\' }',
                        '{ color: "#5a4a61" }, { color: "#251b2d", duration: 0.3, stagger: 0.06, ease: \'none\', clearProps: "color" }')
    home = home.replace('timeline.fromTo(step, { opacity: 0.2 }, { opacity: 1, duration: 0.07 }',
                        'timeline.fromTo(step, { x: -7 }, { x: 0, duration: 0.07 }')
    home = home.replace('{ yPercent: 70, opacity: 0, duration: 0.8', '{ yPercent: 15, duration: 0.8')
    home = home.replace('{ opacity: 0.55 }, 0);','{ opacity: 0.07 }, 0);')
    return home


def refresh_home():
    home = (CONTENT/'home.html').read_text()
    home = home.replace('</head>','<link rel="stylesheet" href="interaction.css"><link rel="stylesheet" href="studio-type.css"><link rel="stylesheet" href="studio-desk.css"><link rel="stylesheet" href="home-polish.css"></head>')
    home = replace_home_media(home)
    home = home.replace('<body>','<body data-source="5" data-root="./">',1)
    home = home.replace('href="start-project.html"','href="create/index.html"')
    marker = home.index('<div class="library-head">')
    close = home.index('</div>', marker)
    home = home[:close] + a(INDEX,'design/index.html','Browse all designs','home-library-link') + home[close:]
    home = home.replace('href="https://veloryz.online/docs"','href="docs/index.html"')
    home = home.replace('href="https://veloryz.online/support"','href="support/index.html"')
    additions = f'<nav class="home-editions" aria-label="Studio pages">{a(INDEX,"work/index.html","Work")}{a(INDEX,"design/index.html","Design library")}{a(INDEX,"motion-hub/index.html","Motion")}{a(INDEX,"docs/index.html","Docs")}{a(INDEX,"help/studio/index.html","Help centre")}</nav>'
    home = re.sub(r'(<a class="m-btn nav__cta")',additions+r'\1',home,count=1)
    home = home.replace('class="m-link-2" href="#library">Design library</a></li></ul>', 'class="m-link-2" href="design/index.html">Design library</a></li></ul>')
    menu = home.index('<ul class="menu__list">')
    close = home.index('</ul>',menu)
    targets = [('motion-hub/index.html','Motion Hub'),('docs/index.html','Docs'),('help/studio/index.html','Help centre'),('create/index.html','Start a project')]
    menu_links = ''.join(f'<li><a class="menu__link" href="{href}"><span>{label}</span></a></li>' for href,label in targets)
    home = home[:close]+menu_links+home[close:]
    home = home.replace('<div class="footer__legal', '<div class="home-footer-pages">'+a(INDEX,'sitemap/index.html','Site map')+a(INDEX,'docs/index.html','Documentation')+a(INDEX,'help/studio/index.html','Help centre')+a(INDEX,'source-map.html','30 motion sources')+'</div><div class="footer__legal')
    home = home.replace('</body>',desk(INDEX,'./',relative)+'<script src="pointer.js" defer></script><script src="atlas.js" defer></script><script src="guide-index.js" defer></script><script src="studio-desk.js" defer></script></body>')
    return home

def motion_hub(r):
    page=r['path']
    content=(CONTENT/'motion-hub-v1.html').read_text()
    content = re.sub(r'((?:href|src)=")\.\./\.\./([^"]+)', lambda match:
                     match[1] + relative(page, match[2]), content)
    styles=''.join(f'<link rel="stylesheet" href="{relative(page,asset)}">' for asset in
                   ('motion-hub-v1.css?v=editorial-2','interaction.css','studio-type.css'))
    scripts=''.join(f'<script src="{relative(page,asset)}" defer></script>' for asset in
                    ('vendor/lenis-studio.js','motion-hub-v1.js','pointer.js'))
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="{h(r['desc'])}">
<title>{h(r['title'])} · VELORYZ Studio</title><link rel="icon" href="{relative(page,'assets/brand/veloryz-mark.svg')}">{styles}{menu_assets(page,relative)}</head>
<body class="studio-motion-hub" data-root="{relative(page, INDEX).removesuffix(INDEX)}"><a href="#main" class="skip">Skip to the Motion Hub</a>
{header(page,relative)}{content}{studio_footer(page,relative)}{menu(page,relative)}{scripts}{menu_script(page,relative)}</body></html>"""


def add_legacy_menu(page, markup):
    # The standalone source templates keep their original section navigation.
    action = menu_trigger(page,relative,'Studio menu').replace('class="studio-menu-trigger"','class="studio-menu-trigger studio-legacy-trigger"')
    if '<main>' in markup:
        markup = markup.replace('<main>', '<main id="main">', 1)
    if '</footer>' in markup:
        markup = re.sub(r'<footer\b[^>]*>[\s\S]*?</footer>', lambda _: studio_footer(page,relative), markup, count=1)
    return (markup.replace('</head>',menu_assets(page,relative)+'</head>',1)
            .replace('</body>',action+menu(page,relative)+menu_script(page,relative)+'</body>',1))

def workspace_handoff(kind):
    destination='https://veloryz.online/'+kind+'/'
    title='Studio admin' if kind=='admin' else 'Client workspace'
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>{title} · VELORYZ</title></head><body><main><h1>{title}</h1><p>Opening your existing secure VELORYZ workspace.</p><a href="{destination}">Continue to {title.lower()}</a></main><script>const destination=new URL({json.dumps(destination)});destination.search=location.search;destination.hash=location.hash;location.replace(destination.href);</script></body></html>'''

def alias(page, destination):
    target = relative(page,destination)
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Continue to VELORYZ</title><script>
const destination = new URL({json.dumps(target)}, location.href); for(const [key,value] of new URLSearchParams(location.search)) if(!destination.searchParams.has(key)) destination.searchParams.set(key,value); destination.hash = location.hash; location.replace(destination);
</script></head><body><a href="{h(target)}">Continue to VELORYZ</a></body></html>'''

def main():
    parser = ArgumentParser(description='Generate the static VELORYZ Studio V2 pages.')
    parser.add_argument('--manifest', type=Path, help='Write generated paths and SHA-256 hashes outside the published site.')
    options = parser.parse_args()
    for page,r in routes.items():
        mode=r['variant']
        if mode=='home': html=add_legacy_menu(page,refresh_home())
        elif mode=='agency': html=composed_home(reference_source,relative)
        elif mode=='sillage': html=add_legacy_menu(page,agency_page(CONTENT,reference_source,HOME_REEL,relative).replace('data-source="8"','',1))
        elif mode=='motion-hub': html=motion_hub(r)
        elif mode=='create': html=project_page(r)
        elif mode=='policy':
            key=page.split('/')[0]
            html=doc_shell(r,policy_page(key,page,relative,MARKDOWN),scripts=('legal-reader.js?v=1','legal-languages.js?v=4'),extra_css=('legal.css?v=minimal-3','legal-languages.css?v=4'),main_class='legal-page')
        elif mode=='library': html=catalog_page(r)
        elif mode=='credits': html=doc_shell(r,source_credits(r))
        elif mode in {'concept', 'case-study'}: html=doc_shell(r,case_study(Path(page).parent.name,page,relative),scripts=('trust-pages.js',))
        elif mode in {'work','studio','journey','rooms','services','posters','process','wire','field','scarf','controls','corridor','cinema','seam','perspective','depth','reel','ring','glass','type-orbit','featured','compare'}:
            html=scene_page(r)
        else: html=topic_page(r)
        save(page,html)
    aliases = {'start-a-project/index.html':'create/index.html',
               'trust/index.html':'trust-centre/index.html', **REPLACED}
    aliases['drive.html'] = 'motion-hub/index.html'
    for old,new in aliases.items(): save(old,alias(old,new))
    save('client/index.html', workspace_handoff('client'))
    save('create/planner/index.html',alias('create/planner/index.html','create/index.html'))
    for retired in ('founder/index.html','reviews/index.html'):
        (DIST / retired).unlink(missing_ok=True)
    for item in catalog_data['items']:
        item['referenceBadge'] = reference_badge(item)
    save('assets/library/catalog.js','window.VELORYZ_CATALOG = '+json.dumps(catalog_data,ensure_ascii=False)+';')
    for key in POLICIES:
        save(f'legal/downloads/{key}-v{POLICY_VERSION}.txt',policy_text(key))
        (DIST / f'legal/downloads/{key}-v1.0.txt').unlink(missing_ok=True)
    for doc in docs.values(): save(doc['path'],article_page(doc))
    for item in active: save(item['path'],design_file(item))
    build_preview()
    payload = [dict(path=entry['path'],title=entry['title'],category=entry['category'],summary=entry['summary']) for entry in docs.values()]
    save('guide-index.js','window.VELORYZ_GUIDES = '+json.dumps(payload,ensure_ascii=True)+';')
    save('start-project.html',alias('start-project.html','create/index.html'))
    save('designs/index.html',alias('designs/index.html','design/index.html'))
    save('docs/read/help-centre-home.html',alias('docs/read/help-centre-home.html','docs/reference/help-centre-home.html'))
    save('docs/read/studio-home.html',alias('docs/read/studio-home.html','docs/reference/studio-home.html'))
    admin = dict(path='admin/index.html',title='Studio access',desc='Official access for the VELORYZ Studio team.',group='Studio',variant='handoff')
    save(admin['path'],workspace_handoff('admin'))
    sources={int(n):(name,url,kind.strip()) for n,name,url,kind in re.findall(r'^\| (\d+) \| \[(.*?)\]\((.*?)\) \|.*?\| (.*?) \|$',(ROOT/'SOURCES.md').read_text(),re.M)}
    source_page=dict(path='source-map.html',title='Motion sources',desc='Trace the source code and techniques behind the homepage and the motion studies.',group='Motion',variant='sources')
    homepage_sources = (
        ('hero','Poster hero and interactive mark','Craféx, GIATS and Naresh Khatri'),
        ('work','Design library and previews','Bizarro, Codrops Lookbook, Pixel Transition and Kinetic Type'),
        ('carousel','Scroll-driven 3D carousel','Codrops On-Scroll 3D Carousel and Lenis'),
        ('services','Service cards','ONDA Design Studio'),
        ('scarf','Scroll-driven scarf','Astro Immersive Starter and Seam Transitions'),
        ('motion','Interactive studies','ITom, the original VELORYZ Motion Hub and GIATS'),
        ('studio','Studio process','Muhammad Asad and Content Layout Transition'),
        ('contact','Contact desks','8B Creative Agency'),
    )
    home_rows = ''.join(f'<li><div>{a("source-map.html","index.html#"+anchor,title)}<small>{h(label)}</small></div></li>' for anchor,title,label in homepage_sources)
    rows = []
    for route in sorted(routes.values(),key=lambda route:route['number']):
        number = route['number']
        if not number: continue
        path, label = ('agency-experience.html','Agency experience') if number == 8 else (route['path'],route['label'])
        example = a('source-map.html',path,label,extra='data-file-open')
        reference = a('source-map.html',sources[number][1],sources[number][0],'source-reference',extra='target=_blank rel=noopener')
        rows.append(f'<li><div>{example}<small>{h(route["group"])}</small></div>{reference}</li>')
    home_section = f'<section class="atlas-band"><h2>On the homepage</h2><ol class="source-list">{home_rows}</ol></section>'
    full_directory = f'<section class="atlas-band"><h2>Motion source index</h2><ol class="source-list">{"".join(rows)}</ol></section>'
    save('source-map.html',doc_shell(source_page,intro(source_page)+home_section+full_directory))
    indexed=[*routes,*docs,*(item['path'] for item in active),'source-map.html']
    xml=''.join(f'<url><loc>https://veloryz.online/{h(path)}</loc></url>' for path in indexed)
    save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+xml+'</urlset>')
    if options.manifest:
        manifest = {path: sha256((DIST / path).read_bytes()).hexdigest() for path in sorted(written_paths)}
        options.manifest.parent.mkdir(parents=True, exist_ok=True)
        options.manifest.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    print(f'Generated {len(routes)} public pages, {len(docs)} guide pages and {len(active)} design records.')

if __name__ == '__main__': main()



