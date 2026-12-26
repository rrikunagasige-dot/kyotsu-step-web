"""Assemble verified Pages assets into a fresh directory, without executing site content."""
import argparse, concurrent.futures, hashlib, json, re, shutil, subprocess
from pathlib import Path, PurePosixPath
from urllib.parse import quote

SITE = 'https://rrikunagasige-dot.github.io/kyotsu-step-web/'
HERE = Path(__file__).resolve().parent
SECTION = 'review/social-practice'
def sha(data):
    return hashlib.sha256(data).hexdigest()

def catalog(directory):
    items = {}
    for f in directory.rglob('*'):
        if f.is_symlink():
            raise ValueError('Unexpected symlink')
        if f.is_file():
            items[f.relative_to(directory).as_posix()] = sha(f.read_bytes())
    return items

def safe(name):
    if not re.fullmatch(r'[\w./-]+',name) or any(s.startswith('.') for s in name.split('/')) or str(PurePosixPath(name)) != name or name.startswith('/'):
        raise ValueError(name)

def run():
    parser = argparse.ArgumentParser()
    parser.add_argument('destination', type=Path)
    parser.add_argument('--seed', type=Path)
    parser.add_argument('--addition', type=Path)
    args = parser.parse_args()
    base = json.loads((HERE/'previous.json').read_text())
    if len(base)!=1036:
        raise ValueError('Wrong base asset count')
    out = args.destination
    out.mkdir(parents=True,exist_ok=False)
    grouped = {}
    for name, digest in base.items():
        safe(name)
        grouped.setdefault(digest, []).append(name)

    def restore(item):
        digest, paths = item
        name = paths[0]
        if args.seed:
            raw = (args.seed/name).read_bytes()
        else:
            raw = subprocess.check_output(['curl','--retry','3','-fsS','--max-time','120',SITE+quote(name)])
        if sha(raw) != digest:
            raise ValueError('Changed asset: '+name)
        for path in paths:
            f = out/path
            f.parent.mkdir(parents=True,exist_ok=True)
            f.write_bytes(raw)

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(restore,grouped.items()))
    expected = dict(base)
    if args.addition:
        extra = catalog(args.addition)
        fixed = json.loads((HERE/'social.json').read_text())
        if not extra or 'index.html' not in extra or extra!=fixed:
            raise ValueError('Social build did not match reviewed file list')
        for name, digest in extra.items():
            safe(name)
            if Path(name).suffix.lower() not in {'.png','.jpg','.webp','.jpeg','.html','.css','.js','.json','.svg','.woff2','.ico','.ttf','.woff','.mjs','.txt','.whl','.py','.wasm','.zip'}:
                raise ValueError('Unexpected file: '+name)
            if Path(name).suffix.lower() in {'.whl','.zip','.py','.wasm','.txt'} and base.get(name)!=digest:
                raise ValueError('Unexpected runtime asset: '+name)
            expected[SECTION+'/'+name] = digest
        shutil.copytree(args.addition,out/SECTION,symlinks=True)
    if catalog(out) != expected:
        raise ValueError('Incorrect combined contents')
    print(len(base),'previous assets preserved and',len(expected)-len(base),'new assets verified')

if __name__ == '__main__':
    run()
