"""Verify generated artifact inventory and byte reproducibility; static HTML is generated at release time."""
import argparse,json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('manifest',type=Path);p.add_argument('--compare',type=Path);a=p.parse_args()
    inventory=json.loads(a.manifest.read_text())
    assert len(inventory)>900, 'Incomplete generated output inventory'
    for path,digest in inventory.items():
        f=(ROOT/'dist'/path).resolve()
        assert f.is_relative_to(ROOT/'dist') and f.is_file(),path
        assert hashlib.sha256(f.read_bytes()).hexdigest()==digest,('Generated output digest mismatch',path)
    if a.compare:
        assert inventory==json.loads(a.compare.read_text()),'Build is not deterministic'
    print(f'PASS: {len(inventory)} generated artifacts match their manifest'+(' and the independent rebuild.' if a.compare else '.'))
if __name__=='__main__':main()
