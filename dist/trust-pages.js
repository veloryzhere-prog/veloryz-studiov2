(() => {
  const form = document.querySelector('[data-project-brief]');
  if (form) {
    const ref = new URLSearchParams(location.search).get('reference');
    if ([...form.elements.reference.options].some(option => option.value === ref)) form.elements.reference.value = ref;
    const status = form.querySelector('[data-brief-status]');
    const actions = form.querySelector('[data-brief-actions]');
    const open = form.querySelector('[data-brief-open]');
    let message = '';
    // Retired planners kept contact information in the tab or old portable draft.
    try { localStorage.removeItem('veloryz.creator.v4'); } catch {}
    form.hidden = false;
    form.addEventListener('input', () => {
      actions.hidden = true;
      status.textContent = '';
      message = '';
      open.removeAttribute('href');
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = 'VELORYZ Studio | Project enquiry';
      message = [
        'Hello VELORYZ Studio,', '', 'I’d like to discuss a new project.', '',
        ['Name or alias', data.get('name').trim()].join(': '),
        ['Work email', data.get('email').trim()].join(': '),
        ['Project', data.get('projectName').trim()].join(': '),
        ['Project type', data.get('projectType')].join(': '),
        ['Goal', data.get('goal').trim()].join(': '),
        ['Reference design ID', data.get('reference') || 'None'].join(': '),
        ['Target timeline', data.get('timeline')].join(': '),
        ['Budget range', data.get('budget')].join(': '),
      ].join('\n');
      const whatsapp = event.submitter?.value === 'whatsapp';
      if (!whatsapp) {
        const controls=[...form.querySelectorAll('input,select,textarea,button')];
        const states=controls.map(node=>node.disabled);controls.forEach(node=>node.disabled=true);
        status.textContent='Submitting securely…';form.setAttribute('aria-busy','true');
        try {
          if(!window.VeloryzWorkflow?.sendQuick)throw Error('The submission connection did not load. Reload; keep a copy of your brief.');
          const briefInput={name:data.get('name').trim(),email:data.get('email').trim(),projectName:data.get('projectName').trim(),projectType:data.get('projectType'),reference:data.get('reference'),timeline:data.get('timeline'),budget:data.get('budget'),goal:data.get('goal').trim(),consent:data.get('consent')==='on'};
          const result=await window.VeloryzWorkflow.sendQuick(briefInput);
          status.textContent='Project enquiry received. Reference: '+result.reference+'. Pending studio review; no payment is due. '+(result.receipt==='queued'?'One email will include your client login code and PDF brief summary. Check Inbox and Spam.':'Automatic email is not configured; keep your reference and contact the studio.');
          open.href='https://veloryz.online/client/';open.textContent='Open client workspace';open.removeAttribute('target');actions.hidden=false;window.VeloryzWorkflow.showReceipt(result);
          let pdf=form.querySelector('[data-milestone-pdf]');if(!pdf){pdf=document.createElement('button');pdf.type='button';pdf.dataset.milestonePdf='';pdf.className='atlas-button';pdf.textContent='Download milestone PDF';actions.append(pdf);}pdf.onclick=async()=>{pdf.disabled=true;try{if(!window.VeloryzProposal)throw Error('PDF loader missing');await window.VeloryzProposal.download({brief:briefInput,mode:'quick',submission:result});}catch{status.textContent='Your project is saved. PDF download could not finish; use the email attachment or contact help@veloryz.online.'}finally{pdf.disabled=false}};

        } catch(error) {
          status.textContent=error.message||'Submission was not confirmed. Your details remain here.';
          if(window.VeloryzWorkflow?.pending()&&!form.querySelector('[data-brief-retry]')){
            const retry=document.createElement('button');retry.type='button';retry.className='atlas-button';retry.dataset.briefRetry='';retry.textContent='Retry saved original submission';retry.onclick=async()=>{retry.disabled=true;try{const result=await window.VeloryzWorkflow.retry();status.textContent='Project enquiry received. Reference: '+result.reference+'. Pending studio review.';retry.remove();window.VeloryzWorkflow.showReceipt(result)}catch(error){status.textContent=error.message}finally{retry.disabled=false}};status.after(retry);
          }
        } finally {controls.forEach((node,index)=>node.disabled=states[index]);form.removeAttribute('aria-busy');}
        return;
      }
      const channel = whatsapp ? 'WhatsApp' : 'email';
      const body = encodeURIComponent(message);
      open.href = whatsapp ? form.dataset.whatsapp + '?text=' + body :
        'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + body;
      if (whatsapp) open.target = '_blank';
      else open.removeAttribute('target');
      open.textContent = 'Open ' + channel;
      status.textContent = 'Brief prepared. Open ' + channel + ' and send it there to deliver it.';
      actions.hidden = false;
      open.focus();
    });
    form.querySelector('[data-brief-copy]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message);
        status.textContent = 'Brief copied. Paste it into your message and send it.';
      } catch {
        status.textContent = 'Clipboard access is unavailable. Use the open-message link to continue.';
      }
    });
  }

  const scene = document.querySelector('[data-motion-concept]');
  if (scene) {
    const buttons = [...scene.querySelectorAll('button[data-angle]')];
    const status = scene.querySelector('[data-scene-status]');
    const descriptions = ['Compare the three faces of the structure.', 'See how the volumes overlap in depth.', 'Inspect the relationship between the two taller volumes.'];
    buttons.forEach(button => button.addEventListener('click', () => {
      scene.querySelector('.concept-scene').dataset.angle = button.dataset.angle;
      buttons.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      status.textContent = button.textContent + ' · ' + descriptions[Number(button.dataset.angle)];
    }));
  }

  const store = document.querySelector('[data-commerce-concept]');
  if (store) {
    const items = new Map();
    const list = store.querySelector('[data-basket]');
    const total = store.querySelector('[data-total]');
    const format = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
    const filters = [...store.querySelectorAll('[data-filter]')];
    filters.forEach(button => button.addEventListener('click', () => {
      filters.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      store.querySelectorAll('[data-kind]').forEach(card => {
        card.hidden = button.dataset.filter !== 'All' && button.dataset.filter !== card.dataset.kind;
      });
    }));
    function updateBasket(focusName) {
      let sum = 0;
      let focusTarget;
      list.replaceChildren();
      for (const [name, item] of items) {
        sum += item.quantity * item.price;
        const row = document.createElement('li');
        row.textContent = name + ' × ' + item.quantity + ' ';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'atlas-button';
        remove.textContent = 'Remove one';
        remove.setAttribute('aria-label', 'Remove one ' + name);
        remove.addEventListener('click', () => {
          item.quantity -= 1;
          if (!item.quantity) items.delete(name);
          updateBasket(name);
        });
        if (name === focusName) focusTarget = remove;
        row.append(remove);
        list.append(row);
      }
      total.textContent = items.size ? 'Total ' + format.format(sum) : 'Your basket is empty.';
      if (focusName) (focusTarget || store.querySelector('[data-filter][aria-pressed="true"]')).focus();
    }
    store.querySelectorAll('[data-product]').forEach(button => button.addEventListener('click', () => {
      const name = button.dataset.product;
      if (!items.has(name)) items.set(name, { price: Number(button.dataset.price), quantity: 0 });
      items.get(name).quantity += 1;
      updateBasket();
    }));
  }
})();

