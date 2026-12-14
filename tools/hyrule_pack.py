#!/usr/bin/env python3
"""Package Hyrule v11 export locally. No network, no publishing."""
import argparse, gzip, hashlib, json, pathlib, shutil, tempfile
def encode(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode('utf-8')
def rows(p):
    with p.open(encoding='utf-8') as f:
        for line in f:
            if line.strip(): yield json.loads(line)
def sha(p):
    with p.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--source',default='hyrule_v11_export_101')
    p.add_argument('--out',default='hyrule_v11_package')
    a=p.parse_args()
    src=pathlib.Path(a.source).resolve(); out=pathlib.Path(a.out).resolve()
    if out.exists() or src==out or src in out.parents: raise SystemExit('Choose a new output folder outside the export.')
    report=json.loads((src/'report.json').read_text())
    if not report['complete'] or report['errors'] or report['limited']: raise SystemExit('Incomplete export')
    for item in report['files'].values():
        if sha(src/item['name'])!=item['sha256']: raise SystemExit('Hash mismatch: '+item['name'])
    stage=pathlib.Path(tempfile.mkdtemp(prefix=out.name+'.',dir=out.parent))
    try:
        (stage/'articles').mkdir()
        seen=set(); total=0; raw=0
        with (stage/'catalog.jsonl').open('wb') as f:
            for row in rows(src/'articles.jsonl'):
                slug=row['slug']
                if slug in seen: raise ValueError('Duplicate slug: '+slug)
                seen.add(slug)
                key=hashlib.sha256(slug.encode()).hexdigest()
                path='articles/'+key+'.json.gz'
                data=encode(row)
                zipped=gzip.compress(data,compresslevel=9,mtime=0)
                (stage/path).write_bytes(zipped)
                if gzip.decompress(zipped)!=data: raise ValueError('Compression verification failed')
                meta={k:row[k] for k in ('slug','title','summary','category','branch','games','source_url','license','content_hash') if k in row}
                meta.update(content=[],approved=False,body_path=path,body_bytes=len(zipped),body_sha256=hashlib.sha256(zipped).hexdigest())
                f.write(encode(meta)+b'\n')
                total+=len(zipped); raw+=len(data)
                if len(seen)%500==0: print(f'{len(seen)}/{report["articles"]}',flush=True)
        if len(seen)!=report['articles']: raise ValueError('Article count mismatch')
        for name in ('assets.jsonl','article_assets.jsonl','aliases.jsonl'):
            shutil.copy2(src/name,stage/name)
        count=0; asset_bytes=0
        for asset in rows(src/'assets.jsonl'):
            original=(src/'assets'/asset['object_path']).resolve()
            if not original.is_relative_to(src/'assets'): raise ValueError('Unsafe asset path')
            if sha(original)!=asset['sha256']: raise ValueError('Asset hash mismatch: '+str(original))
            count+=1; asset_bytes+=original.stat().st_size
        result=dict(articles=len(seen),article_raw_bytes=raw,article_gzip_bytes=total,asset_count=count,asset_bytes=asset_bytes,asset_source=str(src/'assets'),catalog_bytes=(stage/'catalog.jsonl').stat().st_size,uploads_performed=False,approved_articles=0)
        (stage/'report.json').write_text(json.dumps(result,indent=2))
        stage.rename(out)
        print(json.dumps(result,indent=2))
    except BaseException:
        shutil.rmtree(stage,ignore_errors=True)
        raise
if __name__=='__main__': main()
