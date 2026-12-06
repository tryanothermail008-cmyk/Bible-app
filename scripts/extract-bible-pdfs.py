#!/usr/bin/env python3
"""Extract user-supplied PDFs with pypdf (BSD-3-Clause); NOT a verse importer.
Install: python3 -m pip install pypdf==7.2.0
Outputs page-delimited UTF-8 text, per-page JSONL and a provenance report.
No OCR, verse-number repair or missing text inference is performed.
"""
import argparse, hashlib, json
from pathlib import Path
import pypdf

p = argparse.ArgumentParser()
p.add_argument('pdfs', nargs='+', type=Path)
p.add_argument('--output', type=Path, default=Path('private-imports'))
a = p.parse_args()
a.output.mkdir(parents=True, exist_ok=True)
for source in a.pdfs:
    reader = pypdf.PdfReader(source)
    name = source.stem.replace(' ', '_')
    empty, total = [], 0
    with (a.output / (name + '.txt')).open('w', encoding='utf-8') as text, (a.output / (name + '.pages.jsonl')).open('w', encoding='utf-8') as pages:
        for i, page in enumerate(reader.pages, 1):
            value = page.extract_text() or ''
            total += len(value)
            if not value.strip(): empty.append(i)
            text.write(f'\n\n--- PDF PAGE {i} ---\n\n{value}')
            pages.write(json.dumps({'page': i, 'text': value}, ensure_ascii=False) + '\n')
    report = {'source': source.name, 'sha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'tool': 'pypdf', 'version': pypdf.__version__, 'pages': len(reader.pages), 'empty_pages': empty, 'characters': total, 'status': 'Raw extraction only; edition, completeness and chapter/verse alignment NOT validated. Not approved for public distribution.'}
    (a.output / (name + '.report.json')).write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report), flush=True)
