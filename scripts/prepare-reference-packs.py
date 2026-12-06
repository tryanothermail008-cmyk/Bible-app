"""Fetch pinned reference witnesses from GitHub; emit gzip packs and source notices.
Only historical text fields are extracted, not upstream software or generated apparatus.
"""
import json,pathlib,subprocess,concurrent.futures,gzip,hashlib
root=pathlib.Path(__file__).resolve().parent.parent
cache=root/'.cache/reference-sources';cache.mkdir(parents=True,exist_ok=True)
out=root/'public/reference-packs';out.mkdir(parents=True,exist_ok=True)
rev='a09bef70799ca6bea6199e48fa4bd14c1d723a06'
def get(path):
 dest=cache/path
 if not dest.exists():
  dest.parent.mkdir(parents=True,exist_ok=True)
  r=subprocess.run(['gh','api','-H','Accept: application/vnd.github.raw+json',f'repos/OpenChristianData/open-christian-data/contents/{path}?ref={rev}'],capture_output=True,check=True)
  dest.write_bytes(r.stdout)
 return json.loads(dest.read_text())
tree=json.loads(subprocess.check_output(['gh','api',f'repos/OpenChristianData/open-christian-data/git/trees/{rev}?recursive=1']))['tree']
resources=[('henry','Matthew Henry commentary','Commentary','data/commentaries/matthew-henry/'),('clarke','Adam Clarke commentary','Commentary','data/commentaries/adam-clarke/'),('barnes',"Barnes’ New Testament Notes",'Commentary','data/commentaries/barnes/'),('wesley',"John Wesley’s Notes",'Commentary','data/commentaries/wesley/'),('easton',"Easton’s Bible Dictionary",'Dictionary','data/reference/eastons-bible-dictionary.json'),('smith',"Smith’s Bible Dictionary",'Dictionary','data/reference/smiths-bible-dictionary.json'),('nave',"Nave’s Topical Bible",'Topics','data/topical-reference/naves/naves-topical-bible.json')]
catalog=[]
for id,title,kind,prefix in resources:
 paths=[e['path'] for e in tree if (e['path'].startswith(prefix) if prefix.endswith('/') else e['path']==prefix) and e['path'].endswith('.json') and not e['path'].split('/')[-1].startswith('_')]
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: sources=list(pool.map(get,paths))
 entries=[];notices=[]
 for source in sources:
  meta=source.get('meta',{});notices.append({'file':paths[len(notices)],'metadata':meta})
  for item in source['data']:
   if kind=='Commentary':
    titleentry=f"{item.get('book','')} {item.get('chapter','')}:{item.get('verse_range','')}"
    text=item.get('commentary_text','')
   elif kind=='Dictionary':titleentry=item['term'];text='\n\n'.join(item['definition_blocks'])
   else:
    titleentry=item.get('topic',item.get('term',item.get('title','Topic')))
    text='\n\n'.join(sub.get('label','')+'\n'+'; '.join(ref.get('raw','') for ref in sub.get('references',[])) for sub in item.get('subtopics',[]))+'\n\nRelated topics: '+', '.join(str(t) for t in item.get('related_topics',[]))
   if text:entries.append({'title':titleentry,'text':text})
 payload={'id':id,'title':title,'entries':entries}
 raw=json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode();packed=gzip.compress(raw,mtime=0)
 (out/(id+'.pack')).write_bytes(packed)
 (cache/(id+'-metadata.json')).write_text(json.dumps(notices,ensure_ascii=False,indent=2))
 catalog.append({'id':id,'title':title,'kind':kind,'count':len(entries),'bytes':len(packed),'sha256':hashlib.sha256(packed).hexdigest(),'source':f'https://github.com/OpenChristianData/open-christian-data/tree/{rev}/{prefix}','notice':f'Historical reference via Open Christian Data. {len(paths)} source files. Commentary coverage may be partial; original numbering retained. Not a verified complete print edition. See source notices before redistribution.'})
 print(id,len(entries),len(packed),flush=True)
(root/'src/reference-catalog.json').write_text(json.dumps(catalog,indent=2))
