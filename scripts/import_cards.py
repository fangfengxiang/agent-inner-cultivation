#!/usr/bin/env python3
"""Import independently drawn PNG cards into the course repo. Python 3.9+, no dependencies."""
import argparse, hashlib, json, pathlib, re, struct, subprocess, zlib

def png_meta(path):
    data = path.read_bytes()
    if not data.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError(f'{path}: not PNG')
    pos, size, ended, image_data = 8, None, False, False
    while pos + 12 <= len(data):
        n, kind = struct.unpack_from('>I4s', data, pos)
        end = pos + 12 + n
        if end > len(data): raise ValueError(f'{path}: truncated PNG')
        payload = data[pos+8:pos+8+n]
        if zlib.crc32(kind+payload) & 0xffffffff != struct.unpack_from('>I', data, pos+8+n)[0]:
            raise ValueError(f'{path}: bad PNG CRC')
        if pos == 8:
            if kind != b'IHDR' or n != 13: raise ValueError(f'{path}: invalid IHDR')
            size = struct.unpack_from('>II', payload)
        if kind == b'IDAT': image_data = True
        pos = end
        if kind == b'IEND':
            ended = n == 0 and pos == len(data)
            break
    if not ended or not image_data or size != (1056, 1408):
        raise ValueError(f'{path}: expected complete 1056x1408 PNG; got {size}')
    return data, hashlib.sha256(data).hexdigest(), size

def git(repo, *args):
    return subprocess.check_output(['git','-C',str(repo),*args],text=True).strip()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('repo',type=pathlib.Path,help='local course repository')
    p.add_argument('chapter',type=int,choices=range(1,15))
    p.add_argument('source',type=pathlib.Path,help='folder of numbered PNGs, e.g. 01.png')
    p.add_argument('--allow-partial',action='store_true',help='explicitly permit incomplete chapter')
    p.add_argument('--apply',action='store_true',help='write local files; default is dry-run')
    p.add_argument('--push',action='store_true',help='write, commit, and push main using local Git credentials')
    a=p.parse_args(); repo=a.repo.resolve(); source=a.source.resolve()
    chapter=sorted((repo/'chapters'/'round-01').glob(f'{a.chapter:02d}-*'))
    if len(chapter)!=1: p.error('cannot resolve chapter folder')
    root=chapter[0]/'knowledge-cards'; manifest=root/'cards.json'
    doc=json.loads(manifest.read_text(encoding='utf-8'))
    cards={str(c['id']):c for c in doc['cards']}
    if not source.is_dir(): p.error('source folder does not exist')
    files={f.stem:f for f in source.glob('*.png')}
    if not files or set(files)-set(cards): p.error('no PNG or unexpected card IDs')
    missing=set(cards)-set(files)
    if missing and not a.allow_partial: p.error('missing cards: '+', '.join(sorted(missing)))
    if a.push:
        if git(repo,'status','--porcelain'): p.error('working tree must be clean before push')
        if git(repo,'branch','--show-current')!='main': p.error('must be on main')
        remote=git(repo,'remote','get-url','origin')
        if not re.fullmatch(r'(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)fangfengxiang/agent-inner-cultivation(?:\.git)?/?',remote):
            p.error('unexpected origin; not the course repository')
    prepared=[]
    for id,f in sorted(files.items()):
        data,digest,(w,h)=png_meta(f)
        rel=f'cards/{id}-png-{digest[:12]}.png'; dest=root/rel
        if dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest()!=digest: p.error('asset path collision')
        edition={'file':rel,'sha256':digest,'width':w,'height':h,'provenance':'independent_png_import'}
        prepared.append((dest,data,id,edition))
        print(f'{id}: {cards[id]["title"]} -> {rel}')
    print(f'{len(prepared)}/{len(cards)} files validated; visual review is separate')
    if not (a.apply or a.push): print('Dry run: no files changed'); return
    for dest,data,id,edition in prepared:
        dest.parent.mkdir(parents=True,exist_ok=True); dest.write_bytes(data)
        cards[id]['pngEdition']=edition
    manifest.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    if a.push:
        paths=[str(x.relative_to(repo)) for x in [manifest,*[p[0] for p in prepared]]]
        git(repo,'add','--',*paths)
        if not git(repo,'diff','--cached','--name-only'):
            print('No changes to commit'); return
        print(git(repo,'commit','-m',f'cards: archive chapter {a.chapter:02d} independent PNG assets'))
        subprocess.run(['git','-C',str(repo),'push','origin','main'],check=True)
        print('Pushed:',git(repo,'rev-parse','HEAD'))

if __name__=='__main__': main()
