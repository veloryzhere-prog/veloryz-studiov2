const {JSDOM}=require('jsdom');
const fs=require('node:fs');const assert=require('node:assert/strict');const path=require('node:path');
const folder=process.env.VELORYZ_TEST_DIST||path.resolve(__dirname,'../dist');
function boot(saved,contacts){const dom=new JSDOM(fs.readFileSync(folder+'/create/planner/index.html','utf8'),{url:'https://studio.example/create/',runScripts:'outside-only'});const w=dom.window;const requests=[];w.fetch=async(url,options)=>{const body=JSON.parse(options.body);requests.push({url,body});return {ok:true,status:201,json:async()=>({ok:true,status:'received',reference:'VZ-'+body.requestId.replaceAll('-','').slice(0,12).toUpperCase(),receipt:'queued',workspace:'pending-studio-review'})}};w.scrollTo=()=>{};w.CSS={escape:x=>String(x).replace(/"/g,'\\"')};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.Blob=Blob;w.TextEncoder=TextEncoder;const blobs=[],pdfCalls=[];w.URL.createObjectURL=b=>{blobs.push(b);return 'blob:blueprint-test'};w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){};if(saved)w.localStorage.setItem('veloryz.blueprint.v5',JSON.stringify(saved));if(contacts)w.sessionStorage.setItem('veloryz.blueprint.contact.v5',JSON.stringify(contacts));for(const file of ['assets/library/catalog.js','vendor/creator/planner-model.js','vendor/creator/creator-proposal.js','workflow-transport.js','project-blueprint.js'])w.eval(fs.readFileSync(folder+'/'+file,'utf8'));w.VeloryzProposal={download:async input=>{pdfCalls.push(input);return {pageCount:2}}};return {w,dom,blobs,requests,pdfCalls};}
const {w,dom,blobs,requests,pdfCalls}=boot();const d=w.document;
function el(sel){const e=d.querySelector(sel);assert(e,'Missing '+sel);return e;}
function click(sel){el(sel).click();}
function fill(key,v){const e=el('[data-field="'+key+'"]'+(key==='budget'?'[type=number]':''));e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));if(e.tagName==='SELECT')e.dispatchEvent(new w.Event('change',{bubbles:true}));}
function next(){el('#bp-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));}
function title(){return el('#bp-title').textContent}
(async()=>{
 assert.match(title(),/What are we creating/);
 next();assert.match(el('#bp-errors').textContent,/name of at least two/);
 click('[data-step="6"]');assert.match(title(),/What are we creating/,'Cannot skip required project details');
 fill('projectName','Atlas project');fill('goal','Help architects book a discovery meeting.');next();assert.match(title(),/your world/);
 fill('businessName','Atlas Studio');fill('audience','Independent architects and design teams');next();assert.match(title(),/direction/);
 fill('references','javascript:alert(1)');next();assert.match(el('#bp-errors').textContent,/HTTP or HTTPS/);
 fill('references','https://example.com');next();assert.match(title(),/first release/);
 assert.equal(el('[data-field="pageCount"]').value,'4','Correct numeric allowance selected');
 const booking=el('[data-list="features"][value="Booking workflow"]');booking.checked=true;booking.dispatchEvent(new w.Event('change',{bubbles:true}));assert(el('[data-answer="Booking workflow"]'));
 next();assert.match(title(),/realistic/);assert.match(d.querySelector('.bp-right').textContent,/₹/);
 click('[data-pick="budgetMode"][data-value="Set a preference"]');fill('budget','-5');next();assert.match(el('#bp-errors').textContent,/₹6,000/);
 fill('budget','55000');fill('timeline','Specific date');fill('deadline','2020-01-01');next();assert.match(el('#bp-errors').textContent,/current or future/);
 fill('timeline','Flexible');next();assert.match(title(),/speak with/);
 fill('name','Test Client');fill('email','wrong');next();assert.match(el('#bp-errors').textContent,/email address/);
 fill('email','client@example.com');next();assert.match(title(),/ready to review/);
 next();assert.match(el('#bp-errors').textContent,/acknowledgement/);
 const consent=el('[data-field="consent"]');consent.checked=true;consent.dispatchEvent(new w.Event('change',{bubbles:true}));next();await new Promise(r=>setTimeout(r,0));assert.equal(el('#bp-dialog').open,true);assert.match(el('#bp-dialog').textContent,/registered/);
 assert.equal(requests.length,1);assert.equal(requests[0].body.brief.projectName,'Atlas project');assert.equal(requests[0].body.brief.email,'client@example.com');assert.match(el('#bp-dialog').textContent,/VZ-/);assert.equal(el('#bp-dialog a').href,'https://veloryz.online/client/');
 click('[data-action="download-full"]');assert.match(await blobs.at(-1).text(),/Atlas Studio/);assert.match(await blobs.at(-1).text(),/client@example.com/);
 click('[data-action="close-dialog"]');click('[data-action="download-json"]');const exported=JSON.parse(await blobs.at(-1).text());assert.equal(exported.format,'veloryz-studio-blueprint');assert(!('email' in exported.draft));assert(!('name' in exported.draft));assert(!('consent' in exported.draft));assert.equal(exported.draft.projectName,'Atlas project');
 const saved=JSON.parse(w.localStorage.getItem('veloryz.blueprint.v5'));assert(!('email' in saved));assert(!('notes' in saved));assert.equal(JSON.parse(w.sessionStorage.getItem('veloryz.blueprint.contact.v5')).email,'client@example.com');
 click('[data-action="download-pdf"]');await new Promise(r=>setTimeout(r,0));assert.equal(pdfCalls.length,1);assert.equal(pdfCalls[0].brief.projectName,'Atlas project');assert.equal(pdfCalls[0].brief.email,'client@example.com');
 click('[data-step="0"]');fill('projectName','Updated project');click('[data-step="6"]');assert.equal(el('[data-field="consent"]').checked,false,'Editing invalidates acknowledgement');
 const restored=boot(saved);assert.match(restored.w.document.querySelector('#bp-app').textContent,/Welcome back/);assert(!restored.w.document.querySelector('#bp-app').textContent.includes('client@example.com'));restored.dom.window.close();
 // Import a newly exported draft and verify that its contact details and acknowledgement are cleared.
 const upload=(payload)=>{const text=JSON.stringify(payload);Object.defineProperty(el('#bp-import'),'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});el('#bp-import').dispatchEvent(new w.Event('change',{bubbles:true}));};
 upload(exported);await new Promise(r=>setTimeout(r,0));assert.equal(el('#bp-dialog').open,true);click('#bp-confirm-import');assert.match(title(),/What are we creating/);assert.equal(el('[data-field="projectName"]').value,'Atlas project');assert.equal(JSON.parse(w.sessionStorage.getItem('veloryz.blueprint.contact.v5')).email,'');assert.equal(JSON.parse(w.sessionStorage.getItem('veloryz.blueprint.contact.v5')).consent,false);
 upload({format:'veloryz-project-brief',version:1,draft:{category:'Ecommerce',businessName:'Legacy store',goal:'Launch the store',pages:6,pageNames:['Home','About','Contact'],features:['Product catalogue'],style:'Minimal',palette:'Warm ivory',budget:100000}});await new Promise(r=>setTimeout(r,0));click('#bp-confirm-import');assert.equal(el('[data-field="projectName"]').value,'Legacy store');assert.equal(el('[data-type="Online store"]').getAttribute('aria-checked'),'true');
 upload({format:'untrusted',draft:{projectName:'Bad'}});await new Promise(r=>setTimeout(r,0));assert.match(el('#bp-toast').textContent,/Choose a VELORYZ/);assert.equal(el('[data-field="projectName"]').value,'Legacy store');
 // A hostile draft is rendered only as plain text, and a dangerous reference URL is rejected.
 const hostile={...saved,step:0,projectName:'<img src=x onerror=alert(1)>',referenceId:'javascript:bad'};const h=boot(hostile);assert.equal(h.w.document.querySelector('[data-field="projectName"]').value,hostile.projectName);assert.equal(h.w.document.querySelector('img[src=x]'),null);h.dom.window.close();
 console.log('PASS: seven-stage flow, forward validation, URL safety, budget/date/email validation, conditional scope, review edits, consent, connected submission, draft privacy, text/JSON/PDF downloads, restore, V5/V1 imports, invalid import rejection and escaping.');dom.window.close();
})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1});
