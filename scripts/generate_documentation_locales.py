"""Offline model inference; only a complete locale is written."""
from pathlib import Path
import argparse,re
from generate_legal_locales import load_engine,translate_all,romanize,generate,fragments,preserved
from localize_legal import dump,read
def translate_checked(source,tok,translator,engine,target):
    """Retry only rejected strings, preserving immutable spans exactly."""
    try:
        return translate_all(source,tok,translator,engine,target)
    except RuntimeError as exc:
        if not any(x in str(exc) for x in ('Immutable token','Empty translated segment','Too much long-form text','Source segment exceeds')):
            raise
    keys=list(source)
    if len(keys)>1:
        mid=len(keys)//2
        return {**translate_checked({k:source[k] for k in keys[:mid]},tok,translator,engine,target),
                **translate_checked({k:source[k] for k in keys[mid:]},tok,translator,engine,target)}
    key=keys[0];value=source[key]
    def piece(s,depth=0):
        if not re.search(r'[A-Za-z]{2}',s):return s
        left=s[:len(s)-len(s.lstrip())];right=s[len(s.rstrip()):];body=s.strip()
        try:
            candidate=generate(tok,translator,engine,target,[body])[0]
            if candidate.strip() and preserved(body,candidate) and (len(body)<90 or candidate.casefold()!=body.casefold()):
                return left+candidate+right
        except RuntimeError:
            pass
        # Prefer punctuation or word boundaries; keep all separators verbatim.
        cuts=[m.start() for m in re.finditer(r'\s+',body)]
        if not cuts or depth>=8:raise RuntimeError(f'Cannot safely translate documentation segment {key}')
        cut=min(cuts,key=lambda i:abs(i-len(body)/2))
        return left+piece(body[:cut],depth+1)+piece(body[cut:],depth+1)+right
    result=''.join(s if protected else piece(s) for protected,s in fragments(value))
    if not result.strip() or not preserved(value,result) or (len(value)>90 and result.casefold()==value.casefold()):
        raise RuntimeError(f'Immutable token or numeric preservation check failed for {key}')
    return {key:result}

p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--locale',required=True);a=p.parse_args()
source=read(a.source);loc=next(x for x in source['locales'] if x['id']==a.locale)
tok,translator,model,rev=load_engine(loc['engine'])
keys=list(source['strings']);mapping={}
for i in range(0,len(keys),100):
    subset={k:source['strings'][k] for k in keys[i:i+100]}
    mapping.update(translate_checked(subset,tok,translator,loc['engine'],loc['target']))
    print(f'{loc["id"]}: {len(mapping)}/{len(keys)}',flush=True)
assert set(mapping)==set(source['strings'])
payload={'locale':loc['id'],'revision':source['revision'],'sourceModel':model,'modelRevision':rev,'review':'machine-unreviewed','strings':mapping}
dump(a.out/(loc['id']+'.json'),payload)
if loc['id']=='hi':
    roman={k:romanize(v) for k,v in mapping.items()}
    assert all(v.strip() for v in roman.values())
    dump(a.out/'hinglish.json',{**payload,'locale':'hinglish','review':'roman-hindi-machine-unreviewed','strings':roman})
