#!/usr/bin/env python3
"""Thrive vault: the encrypted store behind peterhua.fyi/thrive/.

Every transcript and the analysis are AES-256-GCM encrypted with a key derived
from the team passphrase (PBKDF2-SHA256, 600,000 iterations, project salt in
thrive/data/meta.json). The browser page and this tool use the same format:
    {"v": 1, "iv": <base64 12 bytes>, "ct": <base64 ciphertext + 16-byte tag>}

Usage (the passphrase comes from the THRIVE_PASS environment variable):
    python3 thrive/tools/vault.py init                      # new salt + meta.json (only for a new vault)
    python3 thrive/tools/vault.py dump [out.json]           # decrypt every transcript + the analysis
    python3 thrive/tools/vault.py add  file.txt --title T --who W --date YYYY-MM-DD
    python3 thrive/tools/vault.py publish analysis.json     # check excerpts are verbatim, encrypt, write
Requires: pip install cryptography
"""
import argparse, base64, datetime, json, os, re, secrets, sys, time
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data'))
META = os.path.join(ROOT, 'meta.json')
TDIR = os.path.join(ROOT, 't')
ITER = 600_000
b64e = lambda b: base64.b64encode(b).decode()
b64d = base64.b64decode


def passphrase():
    p = os.environ.get('THRIVE_PASS')
    if not p: sys.exit('Set THRIVE_PASS to the team passphrase.')
    return p


def derive(p, salt):
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(p.encode())


def seal(key, obj):
    iv = secrets.token_bytes(12)
    return {'v': 1, 'iv': b64e(iv), 'ct': b64e(AESGCM(key).encrypt(iv, json.dumps(obj, ensure_ascii=False).encode(), None))}


def unseal(key, box):
    return json.loads(AESGCM(key).decrypt(b64d(box['iv']), b64d(box['ct']), None))


def load_key():
    meta = json.load(open(META))
    key = derive(passphrase(), b64d(meta['salt']))
    try:
        if unseal(key, meta['check']) != 'thrive': raise ValueError
    except Exception:
        sys.exit('Wrong passphrase.')
    return key


def norm(s):
    s = s.replace('‘', "'").replace('’', "'").replace('“', '"').replace('”', '"').replace('–', '-').replace('—', '-')
    return re.sub(r'\s+', ' ', s).strip().lower()


def transcripts(key):
    out = {}
    if os.path.isdir(TDIR):
        for f in sorted(os.listdir(TDIR)):
            if f.endswith('.enc'):
                t = unseal(key, json.load(open(os.path.join(TDIR, f))))
                out[f[:-4]] = t
    return out


def cmd_init(a):
    if os.path.exists(META) and not a.force: sys.exit('meta.json exists; --force replaces the salt and orphans existing files.')
    os.makedirs(TDIR, exist_ok=True)
    salt = secrets.token_bytes(16)
    key = derive(passphrase(), salt)
    json.dump({'v': 1, 'kdf': 'PBKDF2-SHA256', 'iter': ITER, 'salt': b64e(salt), 'check': seal(key, 'thrive')}, open(META, 'w'), indent=1)
    json.dump(seal(key, {'v': 1, 'updatedAt': None, 'codebook': [], 'interviews': {}, 'synthesis': None}), open(os.path.join(ROOT, 'analysis.enc'), 'w'))
    print('vault ready:', ROOT)


def cmd_dump(a):
    key = load_key()
    data = {'transcripts': transcripts(key)}
    ap = os.path.join(ROOT, 'analysis.enc')
    data['analysis'] = unseal(key, json.load(open(ap))) if os.path.exists(ap) else None
    s = json.dumps(data, ensure_ascii=False, indent=1)
    if a.out: open(a.out, 'w').write(s); print(f"{len(data['transcripts'])} transcripts ->", a.out)
    else: print(s)


def cmd_add(a):
    key = load_key()
    text = open(a.file, encoding='utf-8').read().strip()
    tid = time.strftime('%Y%m%d-%H%M%S') + '-' + secrets.token_hex(3)
    obj = {'id': tid, 'title': a.title or os.path.splitext(os.path.basename(a.file))[0], 'who': a.who or '', 'date': a.date or datetime.date.today().isoformat(),
           'text': text, 'words': len(text.split()), 'addedAt': int(time.time() * 1000), 'addedBy': 'chat'}
    os.makedirs(TDIR, exist_ok=True)
    json.dump(seal(key, obj), open(os.path.join(TDIR, tid + '.enc'), 'w'))
    print('added', tid)


def cmd_publish(a):
    key = load_key()
    an = json.load(open(a.file))
    ts = transcripts(key); cb = {t['id'] for t in an.get('codebook', [])}; bad = 0
    for tid, iv in an.get('interviews', {}).items():
        if tid not in ts: sys.exit(f'unknown transcript id {tid}')
        src = norm(ts[tid]['text'])
        for x in iv.get('excerpts', []):
            if norm(x['t']) not in src: print('NOT VERBATIM', tid, x['t'][:70]); bad += 1
            unknown = set(x.get('th', [])) - cb
            if unknown: sys.exit(f'unknown theme ids {unknown} in {tid}')
    if bad: sys.exit(f'{bad} excerpts are not verbatim; fix before publishing.')
    an['v'] = 1; an['updatedAt'] = int(time.time() * 1000)
    json.dump(seal(key, an), open(os.path.join(ROOT, 'analysis.enc'), 'w'))
    print('published analysis:', len(an.get('interviews', {})), 'interviews,', sum(len(i.get('excerpts', [])) for i in an['interviews'].values()), 'excerpts')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
    p = sp.add_parser('init'); p.add_argument('--force', action='store_true'); p.set_defaults(f=cmd_init)
    p = sp.add_parser('dump'); p.add_argument('out', nargs='?'); p.set_defaults(f=cmd_dump)
    p = sp.add_parser('add'); p.add_argument('file'); p.add_argument('--title'); p.add_argument('--who'); p.add_argument('--date'); p.set_defaults(f=cmd_add)
    p = sp.add_parser('publish'); p.add_argument('file'); p.set_defaults(f=cmd_publish)
    a = ap.parse_args(); a.f(a)
