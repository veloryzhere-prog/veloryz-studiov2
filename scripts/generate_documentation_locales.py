"""Translate documentation locally, preserving source hashes and retrying individual failures.
This is separate from legal-policy translation; no runtime translation service is used.
"""
from pathlib import Path
import argparse,re,unicodedata
from collections import Counter
from generate_legal_locales import load_engine,romanize,PROTECT
from localize_legal import dump,read
from huggingface_hub import snapshot_download
from transformers import AutoTokenizer
import ctranslate2,os

# Preserve routes, code-like tokens, exact numeric literals and names as well as the policy vocabulary.
SAFE=re.compile(r'(?<!\w)(?:[A-Za-z0-9_.-]+/)+[A-Za-z0-9_.-]+\.(?:js|ts|tsx|json|html|css|mjs|py|xml|md)\b|'+PROTECT.pattern+r'|(?<!\w)/(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]+/?|\b(?:[A-Za-z][A-Za-z0-9_-]*\.(?:js|ts|tsx|json|html|css|mjs|py|xml|md))\b')
def normalized(s):return ''.join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in s)
def protected(s):return Counter(m[0] for m in SAFE.finditer(normalized(s)))
def valid(src,dst):
    if not isinstance(dst,str) or not dst.strip():return False
    expected=protected(src);result=protected(dst)
    # Every immutable source value, including repetitions, must survive. Extra digits
    # (such as a model spelling "one" as 1) trigger a protected-span retry.
    return all(result[k]>=v for k,v in expected.items()) and all(k in expected or not re.search(r'\d',k) for k in result)
def parts(s):
    result=[];i=0
    for m in SAFE.finditer(s):
        if m.start()>i:result.append((False,s[i:m.start()]))
        result.append((True,m[0]));i=m.end()
    if i<len(s):result.append((False,s[i:]))
    return result
def split_text(s):
    # Preserve the exact source delimiters, split large prose for the encoder.
    return re.split(r'(?<=[.!?;])(\s+)(?=[A-Z])',s)
def engine_for(loc):
    engine,target=loc['engine'],loc['target']
    if loc['id']=='bho':
        # This dedicated English-to-Bhojpuri mBART checkpoint uses hi_IN
        # as its trained decoder token, not a generic Hindi translation model.
        model='nilayshenai/BART-English-to-Bhojpuri-Alpha2'
        local=snapshot_download(model,allow_patterns=['*.json','*.model','*.safetensors'])
        tok=AutoTokenizer.from_pretrained(local,local_files_only=True,trust_remote_code=False)
        if 'hi_IN' not in tok.lang_code_to_id:raise ValueError('Bhojpuri model decoder token unavailable')
        dest=Path('legal-models')/'docs-bho'
        if not (dest/'model.bin').exists():ctranslate2.converters.TransformersConverter(local).convert(str(dest),quantization='int8',force=True)
        tr=ctranslate2.Translator(str(dest),device='cpu',compute_type='int8',intra_threads=min(4,os.cpu_count() or 2))
        return tok,tr,model,Path(local).name,'mbart-bho','hi_IN'
    tok,tr,model,rev=load_engine(engine)
    if engine=='m2m':
        if target not in tok.lang_code_to_token:raise ValueError('Unsupported M2M100 language '+target)
        return tok,tr,model,rev,engine,target
    tags=set(getattr(tok,'supported_language_codes',[]))|set(tok.get_vocab())
    candidates=[target,target+'_Deva',target+'_Beng',target+'_Telu']
    tag=next((t for t in candidates if '>>'+t+'<<' in tags),None)
    if tag:return tok,tr,model,rev,engine,tag
    # Check another Marian multilingual model only when the actual vocabulary
    # proves an exact target tag exists; never substitute a neighbouring language.
    model='Helsinki-NLP/opus-mt-en-ine'
    if engine=='dravidian':raise ValueError('Missing target tag '+target+' in '+str(sorted(t for t in tags if t.startswith('>>'))))
    local=snapshot_download(model,allow_patterns=['*.json','*.model','*.spm','*.bin','*.safetensors'])
    tok=AutoTokenizer.from_pretrained(local,local_files_only=True,trust_remote_code=False)
    tags=set(getattr(tok,'supported_language_codes',[]))|set(tok.get_vocab())
    tag=next((t for t in candidates if '>>'+t+'<<' in tags),None)
    if not tag:raise ValueError('No verified model target for '+target)
    rev=Path(local).name;dest=Path('legal-models')/'docs-ine'
    if not (dest/'model.bin').exists():ctranslate2.converters.TransformersConverter(local).convert(str(dest),quantization='int8',force=True)
    tr=ctranslate2.Translator(str(dest),device='cpu',compute_type='int8',intra_threads=min(4,os.cpu_count() or 2))
    return tok,tr,model,rev,'indic',tag
def infer(tok,tr,engine,target,texts,beam=2):
    if not texts:return []
    prefix=None
    if engine=='m2m':
        tok.src_lang='en';prefix=[tok.lang_code_to_token[target]]
        inputs=[tok.convert_ids_to_tokens(tok.encode(x)) for x in texts]
    elif engine=='mbart-bho':
        tok.src_lang='en_XX';prefix=[target]
        inputs=[tok.convert_ids_to_tokens(tok.encode(x)) for x in texts]
    else:inputs=[tok.convert_ids_to_tokens(tok.encode('>>'+target+'<< '+x)) for x in texts]
    if max(map(len,inputs))>1000:raise ValueError('Input too long')
    kw=dict(beam_size=beam,num_hypotheses=beam,max_batch_size=768,batch_type='tokens',max_input_length=1024,max_decoding_length=1024)
    if prefix:kw['target_prefix']=[prefix for _ in inputs]
    rows=tr.translate_batch(inputs,**kw)
    result=[]
    for row in rows:
        candidates=[]
        for t in row.hypotheses:
            if prefix and t[:1]==prefix:t=t[1:]
            x=tok.decode(tok.convert_tokens_to_ids(t),skip_special_tokens=True).strip().replace('\x00','')
            if x:candidates.append(x)
        result.append(candidates)
    return result
def translate(source,tok,tr,engine,target):
    cache={}
    def attempt(texts,beam=2):
        result=[]
        for i in range(0,len(texts),24):
            chunk=texts[i:i+24]
            try:result.extend(infer(tok,tr,engine,target,chunk,beam))
            except Exception:
                for x in chunk:
                    try:result.extend(infer(tok,tr,engine,target,[x],beam))
                    except Exception:result.append([])
        return result
    values=list(source.values());keys=list(source)
    for text,options in zip(values,attempt(values)):
        good=next((x for x in options if valid(text,x) and (len(text)<90 or x.casefold()!=text.casefold())),None)
        if good:cache[text]=good
    # Retry only failed texts, with all immutable spans removed from model input.
    def fragments_for(s):
        result=[]
        for keep,p in parts(s):
            if keep or not re.search('[A-Za-z]{2}',p):result.append((True,p));continue
            for i,q in enumerate(split_text(p)):
                if i%2 or not re.search('[A-Za-z]{2}',q):result.append((True,q));continue
                m=re.match(r'(\s*)(.*?)(\s*)$',q,re.S)
                result.append((False,(m[1],m[2],m[3])))
        return result
    pending={s:fragments_for(s) for s in values if s not in cache}
    fragment_texts=list(dict.fromkeys(p[1] for seq in pending.values() for keep,p in seq if not keep))
    fragments_cache={}
    for text,options in zip(fragment_texts,attempt(fragment_texts,4)):
        good=next((x for x in options if valid(text,x) and (len(text)<90 or x.casefold()!=text.casefold())),None)
        if good:fragments_cache[text]=good
    for s,seq in pending.items():
        if all(keep or p[1] in fragments_cache for keep,p in seq):
            text=''.join(p if keep else p[0]+fragments_cache[p[1]]+p[2] for keep,p in seq)
            if valid(s,text) and (len(s)<90 or text.casefold()!=s.casefold()):cache[s]=text
    failed=[k for k,v in source.items() if v not in cache]
    return {k:cache[v] for k,v in source.items() if v in cache},failed
def main():
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--locale',required=True);p.add_argument('--reuse',type=Path,default=Path('recovered-docs-packs'));a=p.parse_args()
    source=read(a.source);loc=next(x for x in source['locales'] if x['id']==a.locale);a.out.mkdir(parents=True,exist_ok=True)
    tok,tr,model,rev,engine,target=engine_for(loc)
    cachefile=a.out/(loc['id']+'-checkpoint.json')
    mapping={}
    # Reuse hash-identical translations from previous complete packs, never from a different source string.
    for f in (a.reuse/(loc['id']+'.json'),a.reuse/(loc['id']+'-checkpoint.json'),cachefile):
        if f.is_file():
            old=read(f)
            if old.get('locale')==loc['id']:
                mapping.update({k:v for k,v in old.get('strings',{}).items() if k in source['strings'] and valid(source['strings'][k],v)})
    # File paths and other fully protected identifiers must remain exactly as written.
    for k,v in source['strings'].items():
        if SAFE.fullmatch(v):mapping[k]=v
    keys=[k for k in source['strings'] if k not in mapping]
    failures=[]
    for i in range(0,len(keys),100):
        subset={k:source['strings'][k] for k in keys[i:i+100]}
        translated,failed=translate(subset,tok,tr,engine,target);mapping.update(translated);failures.extend(failed)
        dump(cachefile,{'locale':loc['id'],'strings':mapping})
        print(f'{loc["id"]}: {len(mapping)}/{len(source["strings"])}; {len(failures)} unresolved',flush=True)
    # Apply reviewed, hash-addressed repairs if present. No untranslated prose is accepted as a repair.
    overrides=Path('content/documentation/translation-repairs')/(loc['id']+'.json')
    if overrides.is_file():
        for k,v in read(overrides).items():
            if k in source['strings'] and k not in mapping and valid(source['strings'][k],v) and v.strip()!=source['strings'][k].strip():
                mapping[k]=v
        failures=[k for k in failures if k not in mapping]
    # One further attempt using individual sentences to isolate an encoder failure.
    for k in failures[:]:
        s=source['strings'][k]
        split=split_text(s)
        if len(split)>1:
            chunks={str(i):v for i,v in enumerate(split) if i%2==0 and v.strip()}
            out,missing=translate(chunks,tok,tr,engine,target)
            if not missing:
                x=''.join(out.get(str(i),v) for i,v in enumerate(split))
                if valid(s,x):mapping[k]=x;failures.remove(k)
    # Retain recursive retries without relaxing the immutable-source checks.
    def piece(s,depth=0):
        if not re.search('[A-Za-z]{2}',s):return s
        m=re.match(r'(\s*)(.*?)(\s*)$',s,re.S);body=m[2]
        try:
            choices=infer(tok,tr,engine,target,[body],4)[0]
            good=next((x for x in choices if valid(body,x) and (len(body)<90 or x.casefold()!=body.casefold())),None)
            if good:return m[1]+good+m[3]
        except Exception:pass
        cuts=[x.start() for x in re.finditer(r'\s+',body)]
        if not cuts or depth>=8:raise RuntimeError('Unresolved source fragment')
        cut=min(cuts,key=lambda i:abs(i-len(body)/2))
        return m[1]+piece(body[:cut],depth+1)+piece(body[cut:],depth+1)+m[3]
    for k in failures:
        if k in mapping:continue
        s=source['strings'][k]
        try:
            result=''.join(p if keep else piece(p) for keep,p in parts(s))
            if valid(s,result) and (len(s)<90 or s.casefold()!=result.casefold()):mapping[k]=result
        except Exception:pass
    dump(cachefile,{'locale':loc['id'],'strings':mapping})
    if set(mapping)!=set(source['strings']):
        unresolved={k:source['strings'][k] for k in source['strings'] if k not in mapping}
        dump(a.out/(loc['id']+'-unresolved.json'),{'locale':loc['id'],'strings':unresolved})
        for key,value in unresolved.items():print('UNRESOLVED',key,repr(value),flush=True)
        raise RuntimeError(f'{loc["id"]}: {len(source["strings"])-len(mapping)} unresolved strings; partial locale is not published')
    long=[(v,mapping[k]) for k,v in source['strings'].items() if len(v)>90]
    if long and sum(x.casefold()==y.casefold() for x,y in long)>max(2,len(long)//10):raise RuntimeError('Long-form coverage insufficient')
    payload={'locale':loc['id'],'revision':source['revision'],'sourceModel':model,'modelRevision':rev,'review':'machine-unreviewed','strings':mapping}
    dump(a.out/(loc['id']+'.json'),payload)
    if loc['id']=='hi':
        roman={k:romanize(v) for k,v in mapping.items()}
        assert all(v.strip() for v in roman.values())
        dump(a.out/'hinglish.json',{**payload,'locale':'hinglish','review':'roman-hindi-machine-unreviewed','strings':roman})
if __name__=='__main__':main()
