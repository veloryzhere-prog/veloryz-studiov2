"""Accessible legal reading pages generated from versioned studio notices."""
from html import escape
from pathlib import Path
from urllib.parse import urlencode
import math
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.0'
EFFECTIVE = '4 December 2026'
POLICIES = {
    'privacy': {
        'label': 'Privacy Policy', 'theme': 'cyan', 'reference': 'VLZ-PRIVACY-1.0',
        'title': 'Your trust.', 'title_end': 'Our responsibility.',
        'description': 'Understand what stays on your device, what you choose to share, and how to ask us for help.',
        'summary': 'Your project deserves a clear explanation of how its information is handled.',
        'points': [('Local drafts', 'Saving in your browser is different from sending a message.'), ('Clear choices', 'Privacy questions, corrections and deletion requests have a direct contact.'), ('Real context', 'Hosting, email routing and third-party previews are explained here.')],
        'contact_subject': 'Privacy request — VELORYZ Studio', 'contact_label': 'Email a privacy request',
        'sources': [('MeitY: DPDP Rules and enforcement documents', 'https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa'), ('GitHub Pages: hosting and data collection', 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages'), ('Cloudflare: email routing', 'https://developers.cloudflare.com/email-service/get-started/route-emails/')],
    },
    'terms': {
        'label': 'Terms of Service', 'theme': 'violet', 'reference': 'VLZ-TERMS-1.0',
        'title': 'A clear start.', 'title_end': 'A better partnership.',
        'description': 'A considered foundation for planning, creating, reviewing and handing over your project.',
        'summary': 'Good work starts with a shared understanding of what is being made.',
        'points': [('Scope first', 'Deliverables, responsibilities, timing and fees are agreed in writing.'), ('Rights explained', 'Custom work and third-party licences have different ownership rules.'), ('No hidden agreement', 'An enquiry or a saved brief is not automatically a paid booking.')],
        'contact_subject': 'Question about studio terms — VELORYZ Studio', 'contact_label': 'Ask about these terms',
        'sources': [('Department of Consumer Affairs: acts and rules', 'https://consumeraffairs.gov.in/pages/consumer-protection-acts'), ('IP India: Copyright Act, section 19', 'https://ipindia.gov.in/acts/copyright-act-1957/section-19-2')],
    },
    'refunds': {
        'label': 'Refund & Cancellation Policy', 'theme': 'green', 'reference': 'VLZ-REFUNDS-1.0',
        'title': 'Fair by design.', 'title_end': 'Clear at every step.',
        'description': 'Know how cancellation, completed work, committed costs and approved refunds are handled.',
        'summary': 'A fair settlement should be understandable, itemised and supported by the work.',
        'points': [('Before kickoff', 'Unused advances are assessed without an arbitrary 24-hour cutoff.'), ('After work starts', 'Completed work and authorised costs are documented, not assumed.'), ('Your remedies', 'A digital deliverable does not erase mandatory consumer rights.')],
        'contact_subject': 'Refund or cancellation request — VELORYZ Studio', 'contact_label': 'Start a refund enquiry',
        'sources': [('Consumer Protection (E-Commerce) Rules, 2020', 'https://consumeraffairs.gov.in/public/upload/files/E%20commerce%20rules_1732703966.pdf'), ('Department of Consumer Affairs: consumer protection framework', 'https://consumeraffairs.gov.in/pages/consumer-protection-acts')],
    },
}


def slug(value):
    return re.sub(r'[^a-z0-9]+', '-', value.lower()).strip('-')


def policy_sections(key):
    source = (ROOT / 'content/legal' / (key + '.md')).read_text(encoding='utf-8')
    parts = re.split(r'^## (.+)$', source, flags=re.MULTILINE)
    return [(slug(parts[i]), parts[i].strip(), parts[i+1].strip()) for i in range(1,len(parts),2)]


def policy_page(key, page, relative, markdown):
    meta = POLICIES[key]
    sections = policy_sections(key)
    words = sum(len(re.findall(r'\b[\w’]+\b', title + ' ' + body)) for _,title,body in sections)
    minutes = max(1,math.ceil(words/220))
    safe = lambda value: escape(str(value),quote=True)
    route = lambda name: relative(page, name)
    tabs = ''.join(f'<a href="{safe(route(name+"/index.html"))}"'+(' aria-current="page"' if name==key else '')+f'>{safe(p["label"])}</a>' for name,p in POLICIES.items())
    overview = ''.join(f'<li><span class="legal-summary-mark" aria-hidden="true"></span><h2>{safe(title)}</h2><p>{safe(copy)}</p></li>' for title,copy in meta['points'])
    toc = ''.join(f'<li data-legal-toc-item><a href="#{ident}" data-legal-toc>{safe(title)}</a></li>' for ident,title,_ in sections)
    def body_markup(body):
        return markdown.render(body).replace('<table>', '<div class="legal-table-wrap"><table>').replace('</table>', '</table></div>')
    contents = ''.join(f'<section class="legal-section" id="{ident}" data-legal-section><span class="legal-chapter" aria-hidden="true">{number:02d}</span><h2>{safe(title)}</h2>{body_markup(body)}</section>' for number,(ident,title,body) in enumerate(sections,1))
    links = ''.join(f'<li><a href="{safe(url)}" target="_blank" rel="noopener noreferrer">{safe(label)}<span class="legal-external-label">Official source</span></a></li>' for label,url in meta['sources'])
    mail = 'mailto:help@veloryz.online?' + urlencode({'subject':meta['contact_subject']})
    downloads = safe(route('legal/downloads/'+key+'-v1.0.txt'))
    return f'''<div class="legal-reading-progress" aria-hidden="true"><span data-legal-progress></span></div>
<div class="legal-document" data-legal-reader data-policy-theme="{meta['theme']}">
<header class="legal-hero"><div class="legal-edition"><span>VELORYZ / POLICY LIBRARY</span><span>0{list(POLICIES).index(key)+1} — 03</span></div>
<nav class="legal-breadcrumb" aria-label="Breadcrumb"><a href="{safe(route('index.html'))}">VELORYZ</a><span aria-hidden="true">/</span><span>{safe(meta['label'])}</span></nav>
<div class="legal-hero-layout"><div><p class="legal-eyebrow">Studio policies · {safe(meta['label'])}</p><h1>{safe(meta['title'])}<span>{safe(meta['title_end'])}</span></h1><p class="legal-intro">{safe(meta['description'])}</p></div>
<div class="legal-document-stamp" aria-label="Document details"><span class="legal-stamp-symbol" aria-hidden="true"><i></i><i></i><i></i></span><p>VELORYZ<br><strong>{safe(meta['label'])}</strong></p><dl><div><dt>Effective</dt><dd>{EFFECTIVE}</dd></div><div><dt>Version</dt><dd>{VERSION}</dd></div><div><dt>Reading time</dt><dd>About {minutes} minutes</dd></div></dl></div></div>
<nav class="legal-tabs" aria-label="Studio policies">{tabs}</nav>
</header>
<section class="legal-overview" aria-label="Policy at a glance"><p class="legal-overview-intro">{safe(meta['summary'])}</p><ul>{overview}</ul><p class="legal-summary-note">A quick introduction. The complete policy below explains the details and any limits.</p></section>
<div class="legal-reader-layout">
<aside class="legal-toc"><div class="legal-toc-inner" data-lenis-prevent><label for="legal-section-search">Find a section</label><div class="legal-search-field"><input id="legal-section-search" type="search" placeholder="Search section titles" autocomplete="off" data-legal-search><span aria-hidden="true">/</span></div><p class="legal-search-status" role="status" data-legal-search-status></p><nav aria-label="Policy sections"><ol>{toc}</ol></nav><div class="legal-reader-actions"><button type="button" data-legal-print>Print policy</button><a href="{downloads}" download>Download text</a></div><p class="legal-reference">Document reference<br><strong>{meta['reference']}</strong></p></div></aside>
<article class="legal-content" aria-label="Complete {safe(meta['label'])}"><div class="legal-content-heading"><p>The complete document</p><span>Effective {EFFECTIVE}</span></div>{contents}
<section class="legal-sources" aria-labelledby="legal-sources-title"><p class="legal-eyebrow">Reference framework</p><h2 id="legal-sources-title">Read the original sources.</h2><p>These links explain the legal or provider context. They are references, not an endorsement, certification or statement that every provision applies to every engagement.</p><ul>{links}</ul></section>
<section class="legal-contact-panel" aria-labelledby="legal-contact-title"><div><p class="legal-eyebrow">A direct point of contact</p><h2 id="legal-contact-title">Questions deserve an answer.</h2><p>Write to help@veloryz.online about this policy. For a new project or collaboration, contact@veloryz.online is the main studio address.</p></div><a class="legal-primary-action" href="{safe(mail)}">{safe(meta['contact_label'])}</a></section>
<div class="legal-document-end"><a href="#main" data-legal-top>Back to top</a><span>{meta['reference']} · Version {VERSION}</span></div>
</article></div></div>'''


def policy_text(key):
    p = POLICIES[key]
    return f'VELORYZ STUDIO — {p["label"].upper()}\nEffective: {EFFECTIVE}\nVersion: {VERSION}\nReference: {p["reference"]}\nContact: help@veloryz.online\nNew projects: contact@veloryz.online\n\n' + '\n\n'.join(title.upper()+'\n'+body for _,title,body in policy_sections(key)) + '\n\nOFFICIAL REFERENCES\n'+'\n'.join(label+'\n'+url for label,url in p['sources'])+'\n'
