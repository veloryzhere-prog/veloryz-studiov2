const desk = document.querySelector('#studio-desk');
if (desk) {
  const tabs = [...desk.querySelectorAll('[data-desk-tab]')];
  const log = desk.querySelector('.desk-log');
  const form = desk.querySelector('[data-desk-form]');
  const base = document.body.dataset.root || './';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let opener;

  function select(name, focus = false) {
    for (const tab of tabs) {
      const active = tab.dataset.deskTab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      if (active && focus) tab.focus();
    }
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => select(tab.dataset.deskTab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : 1 - tabs.indexOf(tab);
      select(tabs[index].dataset.deskTab, true);
    });
  }

  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-desk-open]');
    if (!button) return;
    opener = button;
    if (!desk.open) desk.showModal();
    select(button.dataset.deskOpen, true);
    window.VeloryzScroll?.engine?.stop();
  });
  function close() { desk.close(); }
  desk.querySelector('[data-desk-close]').addEventListener('click', close);
  desk.addEventListener('click', event => {
    if (event.target !== desk) return;
    const { left, top, right, bottom } = desk.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) close();
  });
  desk.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) window.VeloryzScroll?.engine?.start();
    opener?.focus({ preventScroll: true });
  });

  const answers = [
    { words:['pricing','budget','estimate','quote','price','cost'], detail:'Choose a budget range if you already have one. Scope, content, integrations, and delivery dates affect the estimate. The studio confirms pricing after reviewing the brief.', links:[['Pricing and scope','pricing/index.html'],['Planning an estimate','docs/pricing.html']] },
    { words:['files','file','portal','workspace','invoice','milestones','access','invitation','client'], detail:'Open the client workspace with your project invitation or reference. For access questions, send the studio the project reference and describe what you need.', links:[['Client workspace','client/index.html'],['Client workspace guide','docs/client-portal.html']] },
    { words:['reference','references','template','catalog','catalogue','designs'], detail:'Open a design record from the library and choose Use as project reference. The brief carries forward the design title and source link so the studio can see the direction you chose.', links:[['Design library','design/index.html'],['Create a project','create/index.html']] },
    { words:['brief','scope','proposal','goals','project','draft','launch','service'], detail:'Describe the audience, the outcome you want, and anything the site must include. Add timing and budget if you know them. The review step lets you download your brief or continue to the studio enquiry.', links:[['Create a project','create/index.html'],['First project guide','docs/studio/start/first-project.html']] },
    { words:['broken','error','issue','problem','bug','report','wrong','failed'], detail:'Include the page address, device and browser, what you expected, and what happened. The report form puts those details into an email draft for the studio.', links:[['Report an issue','report-bug/index.html'],['Troubleshooting','help/studio/troubleshooting.html']] },
    { words:['contact','whatsapp','email','human','call','team','support','talk'], detail:'For new projects and collaborations, email contact@veloryz.online. For existing projects and technical help, use help@veloryz.online with your project reference. The Contact tab also offers WhatsApp and the help centre.', links:[['Contact the studio','contact/index.html'],['Support options','support/index.html']] },
  ];

  function getAnswer(question) {
    const words = new Set(question.toLowerCase().match(/[a-z]+/g) || []);
    const first = answers.map(answer=>({ answer, score:answer.words.filter(word=>words.has(word)).length }))
      .sort((a,b)=>b.score-a.score)[0];
    const glossary = (window.VELORYZ_GUIDES || []).map(guide => {
      const key = guide.title.toLowerCase();
      const score = [...words].filter(word=>word.length>3 && key.includes(word)).length;
      return { guide, score };
    }).filter(result=>result.score>0).sort((a,b)=>b.score-a.score);
    if (first.score) return first.answer;
    if (glossary.length) return {
      detail:'These studio guides may help with that question.',
      links:glossary.slice(0,3).map(({guide})=>[guide.title,guide.path]),
    };
    return {
      detail:'I couldn’t match that question to a studio guide. Try a topic such as design licensing, publishing, pricing, or project files. The Contact tab connects you with the studio.',
      links:[['Search all documentation','docs/index.html'],['Browse the help centre','help/studio/index.html']],
    };
  }

  function bubble(text, from, links = []) {
    const row = document.createElement('div');
    row.className = 'desk-bubble ' + (from === 'you' ? 'desk-message' : 'desk-reply');
    const message = document.createElement('p');
    message.textContent = text;
    row.append(message);
    if (links.length) {
      const list = document.createElement('ul');
      for (const [title,path] of links) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = base + path;
        link.dataset.fileOpen = '';
        link.textContent = title;
        item.append(link);
        list.append(item);
      }
      row.append(list);
    }
    log.append(row);
  }
  function ask(question) {
    const value=question.trim();
    if (!value) return;
    bubble(value,'you');
    const answer=getAnswer(value);
    bubble(answer.detail,'desk',answer.links);
    log.scrollTo({ top:log.scrollHeight, behavior:reduce.matches ? 'instant' : 'smooth' });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(form.elements.question.value);
    form.reset();
    form.elements.question.focus({preventScroll:true});
  });
  for (const button of desk.querySelectorAll('[data-desk-question]')) {
    button.addEventListener('click',()=>ask(button.dataset.deskQuestion));
  }
}
