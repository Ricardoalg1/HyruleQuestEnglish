#!/usr/bin/env python3
"""Private Hyrule v11 upload. Python 3.11+, standard library only."""
import argparse, pathlib, json, hashlib, urllib.request, urllib.error, urllib.parse, getpass, time, sqlite3, gzip, concurrent.futures
BASE='https://gfuhbsorsvhbilijkixu.supabase.co'
BUCKET='hyrule-wiki'
def rows(p):
    with p.open(encoding='utf-8') as f:
        return [json.loads(l) for l in f if l.strip()]
def sha(b): return hashlib.sha256(b).hexdigest()
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--package',default='hyrule_v11_package')
    p.add_argument('--upload',action='store_true')
    p.add_argument('--limit',type=int)
    a=p.parse_args()
    root=pathlib.Path(a.package).resolve()
    report=json.loads((root/'report.json').read_text())
    arts=rows(root/'catalog.jsonl'); assets=rows(root/'assets.jsonl')
    aliases=rows(root/'aliases.jsonl'); rels=rows(root/'article_assets.jsonl')
    assert len(arts)==report['articles'] and len(assets)==report['asset_count']
    assert len({r['slug'] for r in arts})==len(arts)
    assert len({r['sha256'] for r in assets})==len(assets)
    assert all(r.get('approved') is False and r.get('content')==[] for r in arts)
    if a.limit is not None:
        if a.limit<1: raise ValueError('Invalid limit')
        arts=arts[:a.limit]
    slugs={r['slug'] for r in arts}
    aliases=[r for r in aliases if r['slug'] in slugs]
    rels=[r for r in rels if r['slug'] in slugs]
    if a.limit is not None:
        hashes={r['sha256'] for r in rels}
        assets=[r for r in assets if r['sha256'] in hashes]
    assert {r['sha256'] for r in rels}<={r['sha256'] for r in assets}
    files=[]
    def local(base, name):
        f=(base/name).resolve()
        if not f.is_relative_to(base): raise ValueError('Unsafe path')
        return f
    for r in arts:
        f=local(root,r['body_path'])
        b=f.read_bytes()
        assert sha(b)==r['body_sha256'] and len(b)==r['body_bytes']
        assert json.loads(gzip.decompress(b))['slug']==r['slug']
        files.append((r['body_path'],f,r['body_sha256'],'application/gzip'))
    assetroot=pathlib.Path(report['asset_source']).resolve()
    for r in assets:
        f=local(assetroot,r['object_path'])
        b=f.read_bytes()
        assert sha(b)==r['sha256']
        r['object_path']='assets/'+r['object_path'].removeprefix('assets/')
        r['bytes']=len(b);r['approved']=False
        files.append((r['object_path'],f,r['sha256'],r['mime']))
    print('Validated',len(arts),'articles,',len(assets),'images,',len(rels),'relations',flush=True)
    if not a.upload: return
    key=getpass.getpass('Supabase secret/service_role key (hidden): ').strip()
    if not key: raise ValueError('Missing key')
    headers={'apikey':key}
    if not key.startswith('sb_secret_'): headers['Authorization']='Bearer '+key
    def request(method,path,data=None,extra=None):
        for attempt in range(3):
            try:
                req=urllib.request.Request(BASE+path,data=data,headers={**headers,**(extra or {})},method=method)
                with urllib.request.urlopen(req,timeout=60) as res: return res.read()
            except urllib.error.HTTPError as e:
                if e.code not in (429,500,502,503,504) or attempt==2:
                    raise RuntimeError(f'{method} {path}: HTTP {e.code}') from None
            except (TimeoutError,urllib.error.URLError):
                if attempt==2: raise
            time.sleep(2**attempt)
    bucket=json.loads(request('GET','/storage/v1/bucket/'+BUCKET))
    if bucket.get('public') is not False: raise ValueError('Bucket not private')
    # Every object is verified by downloading it after upload.
    # Checkpoints are local and specific to project, path and hash.
    db=sqlite3.connect(root/'upload_checkpoint.sqlite')
    db.execute('create table if not exists done(path text primary key, hash text not null)')
    def send(item):
        path,f,h,mime=item
        b=f.read_bytes()
        if sha(b)!=h: raise ValueError('Local file changed')
        url='/storage/v1/object/'+BUCKET+'/'+urllib.parse.quote(path,safe='/')
        request('POST',url,b,{'Content-Type':mime,'x-upsert':'true'})
        verified=request('GET','/storage/v1/object/authenticated/'+BUCKET+'/'+urllib.parse.quote(path,safe='/'))
        if sha(verified)!=h: raise ValueError('Remote hash mismatch: '+path)
        return path,h
    todo=[f for f in files if db.execute('select 1 from done where path=? and hash=?',(BASE+'/'+f[0],f[2])).fetchone() is None]
    print('Objects remaining:',len(todo),'of',len(files),flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for i,(path,h) in enumerate(pool.map(send,todo),1):
            db.execute('insert or replace into done values (?,?)',(BASE+'/'+path,h));db.commit()
            if i%100==0 or i==len(todo): print('Storage',i,'/',len(todo),flush=True)
    def insert(table,data,keys,allowed):
        for start in range(0,len(data),200):
            batch=[{k:r[k] for k in allowed if k in r} for r in data[start:start+200]]
            # Group by keys to avoid mixed JSON row shapes.
            groups={}
            for row in batch: groups.setdefault(tuple(sorted(row)),[]).append(row)
            for group in groups.values():
                request('POST','/rest/v1/'+table+'?on_conflict='+urllib.parse.quote(keys),json.dumps(group,ensure_ascii=False).encode(),{'Content-Type':'application/json','Prefer':'resolution=ignore-duplicates,return=minimal'})
            if start%2000==0: print(table,min(start+200,len(data)),'/',len(data),flush=True)
    insert('hyrule_wiki_articles',arts,'slug','slug title summary content category branch games source_url license content_hash approved body_path body_bytes body_sha256'.split())
    insert('hyrule_wiki_assets',assets,'sha256','sha256 object_path mime bytes source_url license approved'.split())
    insert('hyrule_wiki_aliases',aliases,'alias,slug',['alias','slug'])
    insert('hyrule_wiki_article_assets',rels,'slug,sha256',['slug','sha256','alt'])
    print('Upload completed; records submitted:',len(arts),len(assets),len(aliases),len(rels),flush=True)
if __name__=='__main__': main()
