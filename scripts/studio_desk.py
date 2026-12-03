from urllib.parse import urlencode
from studio_information import CONTACT_EMAIL, SUPPORT_EMAIL

LIVE_CHAT = 'https://veloryz.online/help/assistant/'
EMAIL = 'mailto:' + CONTACT_EMAIL
SUPPORT = 'mailto:' + SUPPORT_EMAIL
WA = 'https://wa.me/919955326740?' + urlencode({'text': 'Hi VELORYZ Studio! I would like to discuss a project.'})

ICONS = {
    'chat': '<path d="M20 11.4a7.7 7.7 0 0 1-7.9 7.6 8 8 0 0 1-2.9-.5l-4.2 1 1.1-3.8a7.1 7.1 0 0 1-1.8-4.7 7.9 7.9 0 0 1 15.7.4Z"/><path d="m8.4 10 6.8.1M8.4 13.5h4.5"/>',
    'wa': '<path d="M20.3 11.7a8.3 8.3 0 0 1-8.4 8.1 8.8 8.8 0 0 1-3.5-.7l-4.3 1 1.1-4a7.9 7.9 0 0 1-1.5-4.5 8.3 8.3 0 0 1 16.6.1Z"/><path d="M9.8 8.1c-.2-.6-.5-.7-.9-.5-2.3.9.3 5.1 2 6.4 1.6 1.3 3.8 2.5 4.7.4.2-.4-.1-.7-.5-.9l-1.4-.7c-.3-.1-.7.2-1.1.7-1.1-.3-2.7-1.7-3.1-2.8.5-.4.8-.7.7-1Z"/>',
    'mail': '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m5 8 7 5 7-5"/>',
    'book': '<path d="M12 7a7 7 0 0 0-7-2v13a7 7 0 0 1 7 2 7 7 0 0 1 7-2V5a7 7 0 0 0-7 2v13"/>',
    'send': '<path d="M12 19V5m-5 5 5-5 5 5"/>',
    'close': '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
}
def icon(name):
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+ICONS[name]+'</svg>'

def channels(page, relative):
    return f'''<div class="studio-channels" aria-label="Studio contact options">
<a class="studio-channel studio-channel-wa" href="{WA}" target="_blank" rel="noopener noreferrer">{icon("wa")}<span><strong>WhatsApp the studio</strong><small>Message the VELORYZ team</small></span></a>
<a class="studio-channel" href="{EMAIL}">{icon("mail")}<span><strong>Projects &amp; collaborations</strong><small>{CONTACT_EMAIL}</small></span></a>
<a class="studio-channel" href="{SUPPORT}">{icon("mail")}<span><strong>Existing project support</strong><small>{SUPPORT_EMAIL}</small></span></a>
<a class="studio-channel" href="{relative(page,"help/studio/index.html")}">{icon("book")}<span><strong>Help centre</strong><small>Guides and answers</small></span></a>
</div>'''

def desk(page, base, relative):
    return f'''<button type="button" class="studio-desk-launch" aria-label="Studio desk" data-desk-open="assistant" aria-haspopup="dialog" aria-controls="studio-desk">{icon("chat")}<span>Studio desk</span></button>
<dialog class="studio-desk" id="studio-desk" data-lenis-prevent aria-labelledby="studio-desk-title">
  <header class="desk-header" data-cursor-tone="ink">
    <img src="{base}assets/brand/veloryz-mark.svg" width="38" height="38" alt="">
    <div><h2 id="studio-desk-title">Studio desk</h2><p>VELORYZ support</p></div>
    <button data-desk-close type="button" aria-label="Close studio desk">{icon("close")}</button>
  </header>
  <div class="desk-tabs" role="tablist" aria-label="Ways to get help">
    <button type="button" id="desk-tab-assistant" role="tab" aria-selected="true" aria-controls="desk-assistant" data-desk-tab="assistant">Assistant</button>
    <button type="button" id="desk-tab-contact" role="tab" aria-selected="false" aria-controls="desk-contact" data-desk-tab="contact" tabindex="-1">Contact</button>
  </div>
  <section id="desk-assistant" class="desk-panel" role="tabpanel" aria-labelledby="desk-tab-assistant">
    <div class="desk-log" data-lenis-prevent role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions text">
      <p class="desk-bubble desk-reply">How can I help? Ask about a project brief, design references, or finding a guide.</p>
    </div>
    <div class="desk-suggestions" aria-label="Suggested questions">
      <button type="button" data-desk-question="What should I put in my project brief?">Project brief</button>
      <button type="button" data-desk-question="How do I use a design reference?">Design references</button>
      <button type="button" data-desk-question="Where do I find my project files?">Project files</button>
    </div>
    <form class="desk-compose" data-desk-form>
      <label for="desk-question">Ask the studio guide</label><div><input name="question" id="desk-question" maxlength="300" placeholder="What would you like to know?" required><button type="submit" aria-label="Send question">{icon("send")}</button></div>
    </form>
    <p class="desk-note">Answers use the studio guides. <a href="{LIVE_CHAT}">Open the live assistant</a></p>
  </section>
  <section id="desk-contact" class="desk-panel desk-contact" role="tabpanel" aria-labelledby="desk-tab-contact" hidden>
    <p>Choose how you’d like to get in touch.</p>{channels(page,relative)}
    <a href="{relative(page,"support/index.html")}" class="desk-support-link">View all support options</a>
  </section>
</dialog>'''
