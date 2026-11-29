#!/usr/bin/env python3
"""Convert downloaded source files; never fetch/ingest unapproved translations.
Usage: python3 scripts/import-open-translations.py KJV_SOURCE_JSON OYCB_SNAPSHOT_DIR
See docs/TRANSLATIONS.md for pinned source revisions, rights and transformations.
"""
import json, sys, pathlib, hashlib
root = pathlib.Path(__file__).resolve().parent.parent
kjv = json.loads(pathlib.Path(sys.argv[1]).read_text())['books']
canonical = json.loads((root/'public/asv.json').read_text())
codes = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split()
assert len(kjv) == len(canonical) == len(codes) == 66
out_kjv = []
for source, expected in zip(kjv, canonical):
    assert source['name'] == expected['name']
    chapters = []
    for i, c in enumerate(source['chapters'], 1):
        assert c['chapter'] == i
        assert [v['verse'] for v in c['verses']] == list(range(1, len(c['verses'])+1))
        chapters.append([v['text'] for v in c['verses']])
    out_kjv.append({'name': source['name'], 'chapters': chapters})
oycb = []
verse_count = 0
for code, english in zip(codes, canonical):
    path = pathlib.Path(sys.argv[2])/'yoruba-bible'/code/(code+'.json')
    source = json.loads(path.read_text())
    assert source['bookInfo']['id'] == code
    chapters = []
    for i in range(1, source['bookInfo']['numberOfChapters']+1):
        data = source['chapters'][str(i)]
        assert data['translation']['id'] == 'yor_bib'
        assert data['chapter']['number'] == i
        entries = [v for v in data['chapter']['content'] if v['type']=='verse']
        numbers = [v['number'] for v in entries]
        assert numbers == sorted(set(numbers))
        # Preserve original verse numbers; gaps are explicit empty slots, never filled with another translation.
        verses = [''] * max(numbers)
        for verse in entries:
            parts = []
            for part in verse['content']:
                if isinstance(part, str): parts.append(part)
                elif 'text' in part: parts.append(part['text'])
                elif part.get('lineBreak'): parts.append('\n')
                elif 'noteId' in part: continue
                else: raise ValueError(f'Unknown verse component: {part}')
            verses[verse['number']-1] = ' '.join(parts).strip()
            assert verses[verse['number']-1]
            verse_count += 1
        chapters.append(verses)
    assert len(chapters) == len(english['chapters'])
    oycb.append({'name':source['bookInfo']['name'], 'englishName':english['name'], 'chapters':chapters})
assert verse_count == 31087, verse_count
for filename, data in [('kjv.json',out_kjv), ('oycb.json',oycb)]:
    content = json.dumps(data, ensure_ascii=False, separators=(',',':')).encode()
    (root/'public'/filename).write_bytes(content)
    print(filename, len(content), hashlib.sha256(content).hexdigest())
print('OYCB:',len(oycb),'books;',sum(len(b['chapters']) for b in oycb),'chapters;',verse_count,'populated verses')
