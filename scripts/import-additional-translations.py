"""Convert pinned Scrollmapper BSB/Darby/YLT downloads; see docs/ADDITIONAL-TRANSLATIONS.md."""
import json,pathlib,hashlib
root=pathlib.Path(__file__).resolve().parent.parent
canonical=json.loads((root/'public/asv.json').read_text())
for source,id in [('BSB','bsb'),('Darby','darby'),('YLT','ylt')]:
    path=root/'.cache/translation-sources'/f'{source}.json'
    books=json.loads(path.read_text())['books']
    assert len(books)==66
    output=[]
    for book,expected in zip(books,canonical):
        assert book['name']==expected['name'],(source,book['name'],expected['name'])
        assert len(book['chapters'])==len(expected['chapters'])
        chapters=[]
        for i,ch in enumerate(book['chapters'],1):
            assert ch['chapter']==i
            nums=[v['verse'] for v in ch['verses']]
            assert nums==sorted(set(nums)) and min(nums)>=1 and max(nums)<=176
            verses=['']*max(nums)
            for verse in ch['verses']:
                assert isinstance(verse['text'],str)
                verses[verse['verse']-1]=verse['text']
            chapters.append(verses)
        output.append({'name':expected['name'],'chapters':chapters})
    data=json.dumps(output,ensure_ascii=False,separators=(',',':')).encode()
    (root/'public'/f'{id}.json').write_bytes(data)
    print(id,len(output),sum(len(b['chapters']) for b in output),hashlib.sha256(data).hexdigest())
