/*! Embedded Noto fonts: SIL Open Font License 1.1. See ./OFL.txt. */
import 'regenerator-runtime/runtime.js';
import {PDFDocument,StandardFonts,rgb,PDFString} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {fontBase64} from './font-data.mjs';
import {milestoneModel} from './milestone-model.mjs';
import {renderMilestonePdf} from './milestone-pdf.mjs';
export async function download(input){
 const result=await renderMilestonePdf(input,{PDFDocument,StandardFonts,rgb,PDFString,fontkit,fontBase64});
 const blob=new Blob([result.bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='VELORYZ-'+result.model.projectReference+'-Milestone-Summary.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);return {pageCount:result.pageCount,reference:result.model.projectReference};
}
export {milestoneModel,renderMilestonePdf};
