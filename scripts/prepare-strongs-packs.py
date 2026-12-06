import json,pathlib,gzip,hashlib,subprocess
root=pathlib.Path(__file__).resolve().parent.parent
catalog=json.loads((root/'src/reference-catalog.json').read_text())
rev='0acd2f251c2d35ff8db2dece4e0593979d3ac223'
for lang in ['greek','hebrew']:
 source=f'{lang}/strongs-{lang}-dictionary.js'
 raw=subprocess.check_output(['gh','api','-H','Accept: application/vnd.github.raw+json',f'repos/openscriptures/strongs/contents/{source}?ref={rev}']).decode()
 # Parse JSON literal only, never execute downloaded JavaScript.
 d=json.loads(raw[raw.index('= {')+2:raw.rindex('};')+1]);entries=[]
 for number,item in sorted(d.items(),key=lambda kv:int(kv[0][1:])):
  entries.append({'title':f"{number} · {item.get('lemma','')} · {item.get('translit',item.get('xlit',''))}",'text':'\n\n'.join(f'{k}: {v}' for k,v in item.items())})
 id='strongs-'+lang;payload={'id':id,'title':"Strong’s "+lang.title()+' Dictionary','entries':entries}
 packed=gzip.compress(json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)
 (root/'public/reference-packs'/f'{id}.pack').write_bytes(packed)
 (root/'public/reference-packs'/f'{id}-notice.txt').write_text(raw[:raw.index('var strongs')]+ '\nAdapted by Abide into searchable title/text entries. Dictionary data and adaptations retain the source CC-BY-SA terms. Source: https://github.com/openscriptures/strongs/tree/'+rev+'\nNo word-to-Bible-verse mapping is included.\n')
 catalog.append({'id':id,'title':payload['title'],'kind':'Lexicon','count':len(entries),'bytes':len(packed),'sha256':hashlib.sha256(packed).hexdigest(),'source':f'https://github.com/openscriptures/strongs/blob/{rev}/{source}','notice':'Historical Strong’s definitions; digital edition © Open Scriptures, CC-BY-SA. Adapted to plain entries; same terms retained. No word-to-verse alignment included.'})
(root/'src/reference-catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
