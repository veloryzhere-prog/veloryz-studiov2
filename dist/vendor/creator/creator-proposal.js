'use strict';
(()=>{
 const script=document.currentScript,root=new URL('./',script?.src||location.href);let module;
 const load=()=>module||(module=import(new URL('milestone-document.js?v=architectural-20261204',root).href));
 let preview;function draftIdentity(){if(preview)return preview;try{preview=JSON.parse(sessionStorage.getItem('veloryz.milestone-preview.v1')||'null')}catch{}if(!preview?.requestId||!preview?.issuedAt){preview={requestId:crypto.randomUUID(),issuedAt:new Date().toISOString()};try{sessionStorage.setItem('veloryz.milestone-preview.v1',JSON.stringify(preview))}catch{}}return preview;}
 window.VeloryzProposal={async download(input={}){const brief=input.brief||{},receipt=input.submission||window.VeloryzWorkflow?.receipt?.(brief,input.mode),normalized={...input,brief,requestId:receipt?.requestId||draftIdentity().requestId,canonicalReference:receipt?.reference||input.canonicalReference||'',issuedAt:receipt?.submittedAt||draftIdentity().issuedAt};return (await load()).download(normalized)}};
})();
