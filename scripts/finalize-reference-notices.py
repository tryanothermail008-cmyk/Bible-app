"""Embed notices inside each downloadable pack, so attribution is available offline."""
import pathlib,json,gzip,hashlib
root=pathlib.Path(__file__).resolve().parent.parent
folder=root/'public/reference-packs'
catalog=json.loads((root/'src/reference-catalog.json').read_text())
for p in catalog:
 path=folder/(p['id']+'.pack');data=json.loads(gzip.decompress(path.read_bytes()))
 notice=folder/(p['id']+'-notice.txt') if p['id'].startswith('strongs-') else folder/'NOTICES.txt'
 data['sourceNotice']=notice.read_text()
 encoded=gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)
 path.write_bytes(encoded);p['bytes']=len(encoded);p['sha256']=hashlib.sha256(encoded).hexdigest()
(root/'src/reference-catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
