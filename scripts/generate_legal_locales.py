"""Build-time offline inference. No user data or live translation API is involved."""
from pathlib import Path
from collections import Counter
import argparse,json,re,unicodedata,os
import ctranslate2
from transformers import AutoTokenizer
from huggingface_hub import snapshot_download
from indic_transliteration import sanscript

MODELS={
    'm2m':('facebook/m2m100_418M','194da8a8e3f4e55c0f7aca2eb727b38bb488c47e'),
    'indic':('Helsinki-NLP/opus-mt-en-inc','27e9217'),
    'dravidian':('Helsinki-NLP/opus-mt-en-dra','2d8aed1e0a5e453fe07ceb3b356eb50dea8dd89b'),
}
# Financial amounts, percentages, references, email, domains and provider names are immutable.
PROTECT=re.compile(r'https?://[^\s,;]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|veloryz\.online|VLZ-[A-Z-]+[\d.]+|VELORYZ(?: Studio)?|GitHub(?: Pages)?|Supabase|Cloudflare|WhatsApp|Gmail|₹?\d+(?:[,.]\d+)*%?|\b(?:UPI|OTP|API|PDF|DPDP|SSL|DNS|GST|IP)\b')
def fragments(s):
    chunks=[];last=0
    for m in PROTECT.finditer(s):
        if m.start()>last:chunks.append((False,s[last:m.start()]))
        chunks.append((True,m[0]));last=m.end()
    if last<len(s):chunks.append((False,s[last:]))
    return chunks
def digits(s):
    return Counter(re.sub(r'\D','',m) for m in re.findall(r'\d+(?:[,.]\d+)*',s))
def preserved(src,dst):
    def normalized(s):return ''.join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in s)
    src,dst=normalized(src),normalized(dst)
    if digits(src)!=digits(dst):return False
    for m in PROTECT.finditer(src):
        if not re.search(r'\d',m[0]) and m[0] not in dst:return False
    return all(m[0] in dst for m in re.finditer(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}',src))
def romanize(s):
    # Roman Hindi with stable English legal/technical vocabulary, not Fiji Hindi.
    glossary={'गोपनीयता':'privacy','नीति':'policy','नियम':'terms','शर्तें':'conditions','भुगतान':'payment','परियोजना':'project','रिफंड':'refund','ग्राहक':'client','सहायता':'support','समर्थन':'support','रद्दीकरण':'cancellation','सूचना':'information','वेबसाइट':'website','ईमेल':'email','डेटा':'data','डिजिटल':'digital','अनुवाद':'translation'}
    for k,v in glossary.items():s=s.replace(k,v)
    s=sanscript.transliterate(s,sanscript.DEVANAGARI,sanscript.IAST)
    s=s.replace('ś','sh').replace('ṣ','sh').replace('ṛ','ri').replace('ṃ','n').replace('ñ','ny').replace('ṅ','n')
    return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c))
def clean(s):
    return s.strip().replace('\u0000','')
def load_engine(engine):
    model,revision=MODELS[engine]
    local=snapshot_download(model,revision=revision,allow_patterns=['*.json','*.model','*.spm','*.bin','*.safetensors'])
    tokenizer=AutoTokenizer.from_pretrained(local,local_files_only=True,trust_remote_code=False)
    converted=Path('legal-models')/engine
    if not (converted/'model.bin').exists():
        converted.parent.mkdir(parents=True,exist_ok=True)
        ctranslate2.converters.TransformersConverter(local).convert(str(converted),quantization='int8',force=True)
    translator=ctranslate2.Translator(str(converted),device='cpu',compute_type='int8',inter_threads=1,intra_threads=min(4,os.cpu_count() or 2))
    return tokenizer,translator,model,revision
def generate(tokenizer,translator,engine,target,texts):
    if not texts:return []
    inputs=[];prefix=None
    if engine=='m2m':
        tokenizer.src_lang='en'
        prefix=[tokenizer.lang_code_to_token[target]]
        inputs=[tokenizer.convert_ids_to_tokens(tokenizer.encode(s)) for s in texts]
    else:
        tag='>>'+target+'<<'
        assert tag in tokenizer.supported_language_codes or tag in tokenizer.get_vocab(), f'Unsupported target {tag}'
        inputs=[tokenizer.convert_ids_to_tokens(tokenizer.encode(tag+' '+s)) for s in texts]
    if max(map(len,inputs))>1000:raise RuntimeError('Source segment exceeds translation limit')
    kw={'beam_size':2,'max_batch_size':768,'batch_type':'tokens','max_input_length':1024,'max_decoding_length':1024}
    if prefix:kw['target_prefix']=[prefix for _ in inputs]
    result=translator.translate_batch(inputs,**kw)
    translated=[]
    for item in result:
        tokens=item.hypotheses[0]
        if prefix and tokens[:1]==prefix:tokens=tokens[1:]
        text=clean(tokenizer.decode(tokenizer.convert_tokens_to_ids(tokens),skip_special_tokens=True))
        if not text:raise RuntimeError('Empty translated segment')
        translated.append(text)
    return translated
def translate_all(source,tokenizer,translator,engine,target):
    keys=list(source);values=[source[k] for k in keys]
    def batch(texts):
        out=[]
        for start in range(0,len(texts),48):out.extend(generate(tokenizer,translator,engine,target,texts[start:start+48]))
        return out
    out=batch(values)
    # Retry immutable-token discrepancies with protected spans, never silently omit a number.
    pending={}
    pieces=[]
    for i,(src,dst) in enumerate(zip(values,out)):
        if preserved(src,dst):continue
        sequence=[]
        for protected,part in fragments(src):
            if protected or not re.search('[A-Za-z]{2}',part):sequence.append(part);continue
            left=part[:len(part)-len(part.lstrip())];right=part[len(part.rstrip()):]
            sequence.append((len(pieces),left,right));pieces.append(part.strip())
        pending[i]=sequence
    fixed=batch(pieces)
    for i,sequence in pending.items():
        out[i]=''.join(v if isinstance(v,str) else v[1]+fixed[v[0]]+v[2] for v in sequence)
    if len(out)!=len(values) or any(not v.strip() or not preserved(src,v) for src,v in zip(values,out)):raise RuntimeError('Immutable token or numeric preservation check failed')
    long=[(a,b) for a,b in zip(values,out) if len(a)>90]
    if long and sum(a.casefold()==b.casefold() for a,b in long)>max(2,len(long)//10):raise RuntimeError('Too much long-form text remains untranslated')
    return dict(zip(keys,out))
def run(args):
    manifest=json.loads(args.source.read_text(encoding='utf-8'))
    all_loc=manifest['locales'];source=manifest['strings']
    engine=args.group.split('-')[0];idx=int(args.group.split('-')[1])
    locales=[x for x in all_loc if x['engine']==engine]
    shards=12 if engine=='m2m' else 2 if engine=='indic' else 1
    selected=locales[idx::shards]
    args.out.mkdir(parents=True,exist_ok=True)
    tok,translator,model,rev=load_engine(engine)
    failures=[]
    for loc in selected:
        try:
            strings=translate_all(source,tok,translator,engine,loc['target'])
            if not all(isinstance(v,str) and v.strip() for v in strings.values()):raise ValueError('Missing text')
            payload={'locale':loc['id'],'revision':manifest['revision'],'sourceModel':model,'modelRevision':rev,'review':'machine-unreviewed','strings':strings}
            (args.out/(loc['id']+'.json')).write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
            print('Complete',loc['id'],len(strings),flush=True)
            if loc['id']=='hi':
                hing={k:romanize(v) for k,v in strings.items()}
                if any(not v.strip() for v in hing.values()):raise ValueError('Empty Roman Hindi value')
                payload.update(locale='hinglish',strings=hing,review='roman-hindi-machine-unreviewed')
                (args.out/'hinglish.json').write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
                print('Complete Hinglish (Roman Hindi + English terms)',flush=True)
        except Exception as exc:
            failures.append({'locale':loc['id'],'error':str(exc)});print('Unavailable',loc['id'],str(exc),flush=True)
    (args.out/(args.group+'-report.json')).write_text(json.dumps(failures,ensure_ascii=False),encoding='utf-8')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--group',required=True);run(p.parse_args())
