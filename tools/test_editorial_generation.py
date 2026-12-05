"""Check freshly built output, inventory and home isolation (not upstream pages)."""
import json
from pathlib import Path
root=Path('dist')
inventory=json.loads((root/'build-inventory.json').read_text())
assert 'index.html' in inventory
assert not inventory['index.html']['editorial']
assert 'editorial-precision.css' not in (root/'index.html').read_text()
for route in ('work/index.html','work/studio-v2/index.html','services/index.html','docs/index.html','design/index.html','create/index.html','refunds/index.html','cancellation/index.html'):
    assert route in inventory,route
    assert inventory[route]['editorial'],route
    assert (root/route).is_file(),route
    if route!='create/index.html':
        assert sum('premium-footer' in x for x in inventory[route]['footers'])==1,route
assert 'ed-work-feature' in (root/'work/index.html').read_text()
assert 'Actual V2 project planner interface' in (root/'work/studio-v2/index.html').read_text()
for route,entry in inventory.items():
    if entry['editorial'] and route!='create/index.html':
        assert sum('premium-footer' in x for x in entry['footers'])==1,route
print('PASS: generated editorial inventory, selected route shell consistency, case study and homepage exclusion')
