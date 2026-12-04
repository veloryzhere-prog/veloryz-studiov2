/* V2 public intake uses V1's private records. Public anonymous gateway key only. */
(()=>{
'use strict';
const ENDPOINT='https://vgxdfjlqstpbtezxmxtq.supabase.co/functions/v1/veloryz-v2-intake';
const ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZneGRmamxxc3RwYnRlenhteHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1NjQyNzIsImV4cCI6MjExMDE0MDI3Mn0.oq06su1V97mPRR3WOd-U4BxC2xOnB4g6EG4cJ93QUDI';
const KEY='veloryz.blueprint.submission.v1',DONE='veloryz.blueprint.receipt.v1';
const fields=['version','projectType','projectName','goal','currentSite','businessName','industry','businessStage','audience','businessDescription','style','palette','motion','references','referenceNotes','referenceId','materials','materialLink','pages','pageCount','features','answers','technology','technicalNotes','languages','futureScope','budgetMode','budget','timeline','deadline','priority','name','email','phone','company','preferredContact','notes','consent','scopeConfirmed'];
const snapshot=data=>Object.fromEntries(fields.map(k=>[k,data[k]]));
function read(key){try{const x=JSON.parse(sessionStorage.getItem(key)||'null');return x&&x.body&&x.body.version===1&&typeof x.body.requestId==='string'?x:null}catch{return null}}
function write(key,data){try{sessionStorage.setItem(key,JSON.stringify(data))}catch{throw Error('This browser cannot keep a safe retry reference. Enable session storage or download your brief and contact the studio.')}}
const pending=()=>read(KEY);
function remove(key){try{sessionStorage.removeItem(key)}catch{}}
async function post(record){
 let response,out;
 try{response=await fetch(ENDPOINT,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json',apikey:ANON,Authorization:'Bearer '+ANON},body:JSON.stringify(record.body),signal:AbortSignal.timeout(30000)});out=await response.json()}catch{throw Error('Submission was not confirmed. Your saved reference and original details are retained; retry safely.')}
 if(!response.ok||out.ok!==true){if([400,413,415,429].includes(response.status))remove(KEY);throw Error(out.error||'The studio could not confirm submission. Retry the same request.')}
 const expected='VZ-'+record.body.requestId.replaceAll('-','').slice(0,12).toUpperCase();
 if(out.reference!==expected||out.status!=='received')throw Error('The response did not confirm your reference. Retry the saved original request.');
 const result={reference:out.reference,status:out.status,receipt:out.receipt,workspace:out.workspace,requestId:record.body.requestId,submittedAt:out.registeredAt||new Date().toISOString(),clientWorkspaceUrl:'https://veloryz.online/client/'};
 // Keep a session-only receipt so repeat clicks/reloads do not create a second request.
 write(DONE,{body:record.body,result});remove(KEY);return result;
}
let active;
async function send(data,mode){
 if(active)return active;
 const brief=mode==='quick'?Object.fromEntries(['name','email','projectName','projectType','reference','timeline','budget','goal','consent'].map(k=>[k,data[k]])):snapshot(data),done=read(DONE);
 if(done?.result&&JSON.stringify(done.body.brief)===JSON.stringify(brief))return done.result;
 const old=pending();
 if(old&&JSON.stringify(old.body.brief)!==JSON.stringify(brief))throw Error('A previous submission is unconfirmed. Retry its saved original details before sending a changed brief.');
 const record=old||{body:{version:1,requestId:crypto.randomUUID(),website:'',...(mode==='quick'?{mode:'quick'}:{}),brief}};
 write(KEY,record);active=post(record);try{return await active}finally{active=null}
}
async function retry(){const record=pending();if(!record)throw Error('There is no unconfirmed submission.');if(active)return active;active=post(record);try{return await active}finally{active=null}}
function showReceipt(result){
 document.getElementById('vz-submission-receipt')?.remove();
 const d=document.createElement('dialog');d.id='vz-submission-receipt';d.setAttribute('aria-labelledby','vz-receipt-title');
 d.style.cssText='max-width:540px;width:calc(100% - 32px);padding:clamp(24px,5vw,44px);border:1px solid #dedbd3;border-top:4px solid #c83c24;border-radius:12px;background:#faf9f5;color:#252520;font-family:inherit;line-height:1.6;box-sizing:border-box;';
 const heading=document.createElement('h2');heading.id='vz-receipt-title';heading.textContent='Your project is registered.';heading.style.cssText='font-size:32px;line-height:1.1;margin:0 0 24px;letter-spacing:-1px';d.append(heading);
 const notice=result.receipt==='queued'?'You will receive one email with your project reference, private client login code and PDF brief summary. Your workspace is being prepared automatically. Check Inbox and Spam.':'Your brief is saved, but automatic email is unavailable. Keep your reference and contact help@veloryz.online.';
 for(const value of ['Reference: '+result.reference,notice,'Scope, quote and schedule remain pending review. No payment is due from registration.']){const p=document.createElement('p');p.textContent=value;d.append(p);}
 const link=document.createElement('a');link.href='https://veloryz.online/client/';link.textContent='Open client workspace';link.style.cssText='display:inline-block;padding:12px 18px;background:#22221f;color:white;text-decoration:none;margin:10px 12px 0 0;border-radius:5px';d.append(link);
 const close=document.createElement('button');close.type='button';close.textContent='Got it';close.style.cssText='font:inherit;padding:12px 18px;border:1px solid #bbb;background:transparent;border-radius:5px;cursor:pointer';close.onclick=()=>d.close();d.append(close);
 const prior=document.activeElement;d.addEventListener('close',()=>{d.remove();prior?.focus?.()},{once:true});document.body.append(d);d.showModal();close.focus();
}
function receipt(data,mode){const d=read(DONE);if(!d?.result||!data)return null;const brief=mode==='quick'?Object.fromEntries(['name','email','projectName','projectType','reference','timeline','budget','goal','consent'].map(k=>[k,data[k]])):snapshot(data);return JSON.stringify(d.body.brief)===JSON.stringify(brief)?d.result:null;}
window.VeloryzWorkflow={receipt,send,sendQuick:data=>send(data,'quick'),retry,pending,showReceipt,clientUrl:'https://veloryz.online/client/',adminUrl:'https://veloryz.online/admin/'};
})();
