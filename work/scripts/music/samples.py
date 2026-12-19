"""Pinned single-note recordings. Only --fetch contacts the public repositories."""
import hashlib
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
BANK = ROOT / '.cache' / 'bridge-instruments'
files = {}
for row in Path(__file__).with_suffix('.txt').read_text(encoding='utf8').splitlines():
    if not row or row.startswith('#'):
        continue
    digest, name, location = row.split('|')
    files[name] = digest, location
manifest = [k for k in files if '/' not in k]
extra = [k for k in files if k.startswith('sketches/')]


def check(fetch=False):
    def valid(data, key):
        return hashlib.sha256(data).hexdigest() == files[key][0]

    def verify(key):
        dest = BANK / key
        if dest.is_file() and valid(dest.read_bytes(), key):
            return
        if not fetch:
            raise RuntimeError(f'Missing or invalid sample {key}. Run python -B scripts/music/render.py --fetch')
        url = 'https://raw.githubusercontent.com/' + quote(files[key][1])
        for attempt in range(3):
            try:
                with urlopen(url, timeout=30) as response:
                    data = response.read()
                if not valid(data, key):
                    raise ValueError('Sample checksum mismatch: ' + key)
                dest.parent.mkdir(exist_ok=True, parents=True)
                temp = dest.with_suffix('.part')
                temp.write_bytes(data)
                temp.replace(dest)
                return
            except (ValueError, OSError):
                if attempt == 2:
                    raise
                time.sleep(attempt + 1)

    with ThreadPoolExecutor(5) as pool:
        list(pool.map(verify, files))
