"""Shared public contact details and concise service information."""
from html import escape

CONTACT_EMAIL = 'contact@veloryz.online'
SUPPORT_EMAIL = 'help@veloryz.online'
STUDIO_SUMMARY = 'Independent design and development for websites, digital products and brand experiences.'


def contact_information(page, relative):
    return f'''<section class="atlas-band studio-information" aria-labelledby="contact-information-title">
<header class="section-head"><h2 id="contact-information-title">The right conversation, from the start.</h2><p>Based in India. Enquiries, project planning and support have a clear point of contact.</p></header>
<div class="studio-information-grid">
<article class="studio-information-card"><p class="studio-information-label">Projects &amp; collaborations</p><h3>Talk about what’s next.</h3><p>For a new website, a redesign, product work or a creative partnership.</p><a class="studio-information-email" href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a><div class="studio-information-actions"><button type="button" class="atlas-button" data-copy-email="{CONTACT_EMAIL}" aria-describedby="copy-project-status">Copy email</button><output id="copy-project-status" role="status" aria-live="polite"></output></div></article>
<article class="studio-information-card"><p class="studio-information-label">Support &amp; existing projects</p><h3>Keep your project moving.</h3><p>For access, delivery, technical issues or a question about an active project. Include your project reference if you have one.</p><a class="studio-information-email" href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a><div class="studio-information-actions"><button type="button" class="atlas-button" data-copy-email="{SUPPORT_EMAIL}" aria-describedby="copy-support-status">Copy email</button><output id="copy-support-status" role="status" aria-live="polite"></output></div></article>
</div></section>
<section class="atlas-band studio-information"><div class="studio-information-grid">
<article class="studio-information-card"><h2>A useful first brief</h2><ul><li>Your business, audience and the outcome you need.</li><li>The pages, features or integrations you have in mind.</li><li>Any references, existing site, preferred timing and budget range.</li></ul><p>You do not need a finished specification. Share what you know; we can clarify the rest together.</p><a class="atlas-button solid" href="{escape(relative(page,'create/index.html'),quote=True)}">Prepare a project brief</a></article>
<article class="studio-information-card"><h2>What happens next</h2><p>We review the enquiry, clarify the requirements and discuss scope, timing and fees before work begins.</p><p>An enquiry is a conversation, not a confirmed booking. Email buttons open your email app; send the message there to deliver it.</p><p class="studio-information-note">Keep passwords, access codes, payment credentials and confidential customer records out of your first message.</p><a class="atlas-button" href="{escape(relative(page,'process/index.html'),quote=True)}">Explore the process</a></article>
</div></section>'''


def delivery_information(page, relative):
    return f'''<section class="atlas-band studio-information" aria-labelledby="delivery-information-title"><header class="section-head"><h2 id="delivery-information-title">Clear scope. Considered delivery.</h2><p>Each project has its own brief, responsibilities and review points.</p></header><div class="studio-information-grid studio-delivery-grid">
<article class="studio-information-card"><h3>Agree the scope</h3><p>Define the deliverables, content responsibilities, technical requirements, fees and target dates before kickoff.</p></article>
<article class="studio-information-card"><h3>Review the direction</h3><p>Discuss layouts, prototypes and key interactions. Consolidated feedback keeps the decisions clear.</p></article>
<article class="studio-information-card"><h3>Test the build</h3><p>Review the agreed pages and features on staging, including responsive layouts, keyboard access and motion settings.</p></article>
<article class="studio-information-card"><h3>Plan the handover</h3><p>Confirm the release, account access, agreed files, third-party licences and any included support.</p></article>
</div><p class="studio-information-note">Hosting, domains, paid assets, ongoing maintenance and third-party subscriptions are identified separately where relevant. Final inclusions and ownership are recorded in your agreement.</p><a class="atlas-button" href="{escape(relative(page,'contact/index.html'),quote=True)}">Discuss your project</a></section>'''
