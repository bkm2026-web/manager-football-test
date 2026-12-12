#!/usr/bin/env python3
"""Import additive CX overlay. Dry-run by default; never patch game renderers."""
import argparse, hashlib, json, os, sys
from pathlib import Path, PurePosixPath
ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'MFW-CX-MANIFEST.json'
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def target_path(repo, rel):
    q=PurePosixPath(rel)
    if q.is_absolute() or '..' in q.parts or '\\' in rel or not q.parts:
        raise ValueError(f'Unsafe path: {rel}')
    p=repo
    for part in q.parts:
        p=p/part
        if p.is_symlink(): raise ValueError(f'Symlink not allowed: {p}')
    return p

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--repo', required=True, type=Path)
    ap.add_argument('--apply', action='store_true', help='Copy only new, verified files; default is dry-run.')
    args=ap.parse_args(); repo=args.repo.resolve()
    if not repo.is_dir() or not (repo/'index.html').is_file() or not (repo/'package.json').is_file():
        raise ValueError('Choose the existing MFW repository root (index.html and package.json required).')
    if repo==ROOT or ROOT in repo.parents or repo in ROOT.parents:
        raise ValueError('Extract patch outside the destination repository before importing.')
    entries=json.loads(MANIFEST.read_text(encoding='utf-8'))['files']
    todo=[]; same=[]; conflicts=[]
    for rel, expected in sorted(entries.items()):
        src=target_path(ROOT,rel); dst=target_path(repo,rel)
        if not src.is_file() or sha(src)!=expected: raise ValueError(f'Invalid source SHA-256: {rel}')
        if dst.exists():
            if dst.is_file() and sha(dst)==expected: same.append(rel)
            else: conflicts.append(rel)
        else:
            if any(p.exists() and not p.is_dir() for p in dst.parents if p!=repo): conflicts.append(rel)
            else: todo.append((src,dst))
    print(json.dumps({'mode':'apply' if args.apply else 'dry-run','new':len(todo),'identical':len(same),'conflicts':conflicts,'activation':'manual renderer mapping required'},ensure_ascii=False))
    if conflicts: return 2
    if not args.apply: return 0
    created=[]
    try:
        for src,dst in todo:
            dst.parent.mkdir(parents=True,exist_ok=True)
            with dst.open('xb') as f:
                created.append(dst); f.write(src.read_bytes())
    except Exception:
        for dst in reversed(created): dst.unlink(missing_ok=True)
        raise
    print('Overlay imported. Existing application files, storage and HTML not changed.')
    return 0
if __name__=='__main__':
    try: sys.exit(main())
    except Exception as e: print(f'BLOCKED: {e}',file=sys.stderr); sys.exit(2)
