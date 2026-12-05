"""Offline model inference; only a complete locale is written."""
from pathlib import Path
import argparse
from generate_legal_locales import load_engine,translate_all,romanize
from localize_legal import dump,read
p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--locale',required=True);a=p.parse_args()
source=read(a.source);loc=next(x for x in source['locales'] if x['id']==a.locale)
tok,translator,model,rev=load_engine(loc['engine'])
keys=list(source['strings']);mapping={}
for i in range(0,len(keys),100):
    subset={k:source['strings'][k] for k in keys[i:i+100]}
    mapping.update(translate_all(subset,tok,translator,loc['engine'],loc['target']))
    print(f'{loc["id"]}: {len(mapping)}/{len(keys)}',flush=True)
assert set(mapping)==set(source['strings'])
payload={'locale':loc['id'],'revision':source['revision'],'sourceModel':model,'modelRevision':rev,'review':'machine-unreviewed','strings':mapping}
dump(a.out/(loc['id']+'.json'),payload)
if loc['id']=='hi':
    roman={k:romanize(v) for k,v in mapping.items()}
    assert all(v.strip() for v in roman.values())
    dump(a.out/'hinglish.json',{**payload,'locale':'hinglish','review':'roman-hindi-machine-unreviewed','strings':roman})
