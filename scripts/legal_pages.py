"""Accessible legal reading pages generated from versioned studio notices."""
from html import escape
from pathlib import Path
from urllib.parse import urlencode
import math
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = '2.0'
EFFECTIVE = 'Pending approval — review draft 5 December 2026'
POLICIES = {
    'privacy': {
        'label': 'Privacy Policy', 'theme': 'cyan', 'reference': 'VLZ-PRIVACY-2.0',
        'title': 'Your trust.', 'title_end': 'Our responsibility.',
        'description': 'Understand what stays on your device, what you choose to share, and how to ask us for help.',
        'summary': 'Your project deserves a clear explanation of how its information is handled.',
        'points': [('Brief handoff', 'You decide when to send your enquiry from your messaging app.'), ('Clear choices', 'Privacy questions, corrections and deletion requests have a direct contact.'), ('Real context', 'Hosting, email routing and third-party previews are explained here.')],
        'contact_subject': 'Privacy request — VELORYZ Studio', 'contact_label': 'Email a privacy request',
        'sources': [('MeitY: DPDP Rules and enforcement documents', 'https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa'), ('GitHub Pages: hosting and data collection', 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages'), ('Cloudflare: email routing', 'https://developers.cloudflare.com/email-service/get-started/route-emails/')],
    },
    'terms': {
        'label': 'Terms and Conditions', 'theme': 'violet', 'reference': 'VLZ-TERMS-2.0',
        'title': 'A clear start.', 'title_end': 'A better partnership.',
        'description': 'A considered foundation for planning, creating, reviewing and handing over your project.',
        'summary': 'Good work starts with a shared understanding of what is being made.',
        'points': [('Scope first', 'Deliverables, responsibilities, timing and fees are agreed in writing.'), ('Rights explained', 'Custom work and third-party licences have different ownership rules.'), ('No hidden agreement', 'Preparing an enquiry is not automatically a paid booking.')],
        'contact_subject': 'Question about studio terms — VELORYZ Studio', 'contact_label': 'Ask about these terms',
        'sources': [('Department of Consumer Affairs: acts and rules', 'https://consumeraffairs.gov.in/pages/consumer-protection-acts'), ('IP India: Copyright Act, section 19', 'https://ipindia.gov.in/acts/copyright-act-1957/section-19-2')],
    },
    'refunds': {
        'label': 'Refund Policy', 'theme': 'green', 'reference': 'VLZ-REFUNDS-2.0',
        'title': 'Fair by design.', 'title_end': 'Clear at every step.',
        'description': 'Know how cancellation, completed work, committed costs and approved refunds are handled.',
        'summary': 'A fair settlement should be understandable, itemised and supported by the work.',
        'points': [('Before kickoff', 'Unused advances are assessed without an arbitrary 24-hour cutoff.'), ('After work starts', 'Completed work and authorised costs are documented, not assumed.'), ('Your remedies', 'A digital deliverable does not erase mandatory consumer rights.')],
        'contact_subject': 'Refund or cancellation request — VELORYZ Studio', 'contact_label': 'Start a refund enquiry',
        'sources': [('Consumer Protection (E-Commerce) Rules, 2020', 'https://consumeraffairs.gov.in/public/upload/files/E%20commerce%20rules_1732703966.pdf'), ('Department of Consumer Affairs: consumer protection framework', 'https://consumeraffairs.gov.in/pages/consumer-protection-acts')],
    },
    'cancellation': {
        'label': 'Cancellation Policy', 'theme': 'green', 'reference': 'VLZ-CANCELLATION-2.0',
        'summary': 'A clear process for ending an enquiry or project.',
        'points': [('Notify the studio', 'Use an established support channel.'), ('Fair settlement', 'Review completed work and authorized costs.'), ('Handover', 'Agree files, access and remaining obligations.')],
        'contact_subject': 'Cancellation request — VELORYZ Studio', 'contact_label': 'Request cancellation',
        'sources': [('National Consumer Helpline', 'https://consumerhelpline.gov.in/')],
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
        body = re.sub(r'\]\((privacy|terms|refunds|cancellation)\.md\)', lambda m: ']('+route(m[1]+'/index.html')+')', body)
        return markdown.render(body).replace('<table>', '<div class="legal-table-wrap"><table>').replace('</table>', '</table></div>')
    contents = ''.join(f'<section class="legal-section" id="{ident}" data-legal-section><span class="legal-chapter" aria-hidden="true">{number:02d}</span><h2>{safe(title)}</h2>{body_markup(body)}</section>' for number,(ident,title,body) in enumerate(sections,1))
    links = ''.join(f'<li><a href="{safe(url)}" target="_blank" rel="noopener noreferrer">{safe(label)}<span class="legal-external-label">Official source</span></a></li>' for label,url in meta['sources'])
    mail = 'mailto:help@veloryz.online?' + urlencode({'subject':meta['contact_subject']})
    downloads = safe(route(f'legal/downloads/{key}-v{VERSION}.txt'))
    title = {'privacy':'Privacy Policy','terms':'Terms and Conditions','refunds':'Refund Policy','cancellation':'Cancellation Policy'}[key]
    controls = ''
    if key == 'privacy':
        controls = '<div class="legal-privacy-actions"><h3>Your information. Your choices.</h3><p>Send a request directly to the studio. We may need to verify your identity before acting.</p><a href="mailto:help@veloryz.online?subject=Personal%20data%20access%20request">Request your data</a><a href="mailto:help@veloryz.online?subject=Personal%20data%20deletion%20request">Request deletion</a><a href="'+safe(route('cookies/index.html'))+'">Cookie &amp; browser storage notice</a></div>'
    return f'''<div class="legal-reading-progress" aria-hidden="true"><span data-legal-progress></span></div>
<div class="legal-document" data-legal-reader data-policy-theme="{meta['theme']}">
<header class="legal-hero">
<nav class="legal-breadcrumb" aria-label="Breadcrumb"><a href="{safe(route('index.html'))}">VELORYZ</a><span aria-hidden="true">/</span><span>Studio policies</span></nav>
<div class="legal-language-bar" data-legal-language><label for="policy-language">Read in your language</label><select id="policy-language" data-legal-language-select aria-describedby="policy-language-note"><option value="en">English — Original</option><optgroup label="Indian and regional languages"><option value="hi">हिन्दी — Hindi</option><option value="bho">भोजपुरी — Bhojpuri</option><option value="bn">বাংলা — Bangla</option><option value="mai">मैथिली — Maithili</option><option value="ur">اردو — Urdu</option><option value="pa">ਪੰਜਾਬੀ — Punjabi</option><option value="gu">ગુજરાતી — Gujarati</option><option value="mr">मराठी — Marathi</option><option value="or">ଓଡ଼ିଆ — Odia</option><option value="as">অসমীয়া — Assamese</option><option value="ta">தமிழ் — Tamil</option><option value="te">తెలుగు — Telugu</option><option value="kn">ಕನ್ನಡ — Kannada</option><option value="ml">മലയാളം — Malayalam</option><option value="ne">नेपाली — Nepali</option><option value="request-kota">Kota — request assistance</option></optgroup><optgroup label="International languages"><option value="de">Deutsch — German</option><option value="fr">Français — French</option><option value="es">Español — Spanish</option><option value="pt">Português — Portuguese</option><option value="it">Italiano — Italian</option><option value="nl">Nederlands — Dutch</option><option value="ar">العربية — Arabic</option><option value="ru">Русский — Russian</option><option value="zh-CN">简体中文 — Chinese</option><option value="ja">日本語 — Japanese</option><option value="ko">한국어 — Korean</option><option value="id">Bahasa Indonesia</option><option value="tr">Türkçe — Turkish</option></optgroup></select><button type="button" data-legal-translate>Open translation ↗</button><p id="policy-language-note">Optional external machine translation via Google Translate. The public policy URL is shared only when you choose to open a translation. Translations may contain errors and are not independently reviewed. Applicable law and mandatory rights prevail. Kota translation assistance can be requested by email.</p><a href="mailto:help@veloryz.online?subject=Policy%20language%20assistance">Request language assistance</a><noscript><p>Enable JavaScript for the language selector, or use your browser’s translation feature.</p></noscript><p role="status" data-legal-language-status></p></div>
<h1>{title}</h1>
<p class="legal-draft-notice"><strong>Review draft — not effective.</strong> This version requires verified business identity, contact disclosures, operational approval and a confirmed effective date before publication. The existing published terms remain in effect.</p>
<p class="legal-metadata">Status: {EFFECTIVE}<span aria-hidden="true"> · </span>Version {VERSION}<span aria-hidden="true"> · </span>{minutes} min read</p>
<nav class="legal-tabs" aria-label="Studio policies">{tabs}</nav>
</header>
<div class="legal-reader-layout">
<aside class="legal-toc"><div class="legal-toc-inner" data-lenis-prevent>
<h2>Table of contents</h2>
<label class="legal-search-label" for="legal-section-search">Find a section</label><div class="legal-search-field"><input id="legal-section-search" type="search" placeholder="Find a section…" autocomplete="off" data-legal-search></div><p class="legal-search-status" role="status" data-legal-search-status></p>
<nav aria-label="Policy sections"><ol>{toc}</ol></nav>
<div class="legal-reader-actions"><a href="#main" data-legal-top>Back to top</a><button type="button" data-legal-print>Print</button><a href="{downloads}" download>Download</a></div>
{controls}
<p class="legal-reference">{meta['reference']}<br>Status: {EFFECTIVE}</p>
</div></aside>
<article class="legal-content" aria-label="Complete {safe(meta['label'])}">
<p class="legal-lead">{safe(meta['summary'])}</p>
<section class="legal-overview" aria-label="Policy at a glance"><h2>At a glance</h2><ul>{overview}</ul><p class="legal-summary-note">A plain-language introduction. The full policy below explains the details and limits.</p></section>
{contents}
<section class="legal-sources" aria-labelledby="legal-sources-title"><h2 id="legal-sources-title">Sources &amp; references</h2><p>Original legal and provider sources for further reading. These references do not imply endorsement, certification or that every provision applies to every engagement.</p><ul>{links}</ul></section>
<div class="legal-inline-privacy">{controls}</div>
<section class="legal-contact-panel" aria-labelledby="legal-contact-title"><h2 id="legal-contact-title">Let's make it clear.</h2><p>Questions about this policy? Write to help@veloryz.online. For new projects and collaborations, use contact@veloryz.online.</p><a class="legal-primary-action" href="{safe(mail)}">{safe(meta['contact_label'])}</a></section>
<div class="legal-document-end"><a href="#main" data-legal-top>Back to top</a><span>{meta['reference']} · Version {VERSION}</span></div>
</article></div></div>'''



def policy_text(key):
    p = POLICIES[key]
    return f'VELORYZ STUDIO — {p["label"].upper()}\nStatus: {EFFECTIVE}\nVersion: {VERSION}\nReference: {p["reference"]}\nContact: help@veloryz.online\nNew projects: contact@veloryz.online\n\n' + '\n\n'.join(title.upper()+'\n'+body for _,title,body in policy_sections(key)) + '\n\nOFFICIAL REFERENCES\n'+'\n'.join(label+'\n'+url for label,url in p['sources'])+'\n'
