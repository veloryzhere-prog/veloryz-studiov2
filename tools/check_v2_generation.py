"""Check tracked Python-generated V2 output without rewriting upstream source assets."""
import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    options = parser.parse_args()
    files = {'dist/' + path for path in json.loads(options.manifest.read_text())}
    tracked = set(subprocess.check_output(['git', 'ls-files', '-z', '--', 'dist'], cwd=ROOT,
                                          text=True).rstrip('\0').split('\0'))
    changed = set(subprocess.check_output(['git', 'diff', '--name-only', '-z', 'HEAD', '--', 'dist'],
                                          cwd=ROOT, text=True).rstrip('\0').split('\0'))
    missing = files - tracked
    drift = files & changed
    for section, paths in [('Untracked generated output', missing), ('Generated output differs from HEAD', drift)]:
        for path in sorted(paths):
            print(f'{section}: {path}')
    if missing or drift:
        raise SystemExit(1)
    print(f'PASS: {len(files)} tracked Python-generated paths match the checked-out commit.')


if __name__ == '__main__':
    main()
