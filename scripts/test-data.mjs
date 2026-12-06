import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const books=JSON.parse(readFileSync(new URL('../public/asv.json',import.meta.url)));
assert.equal(books.length,66);
assert.equal(books.reduce((n,b)=>n+b.chapters.length,0),1189);
assert.equal(books.reduce((n,b)=>n+b.chapters.reduce((s,c)=>s+c.length,0),0),31102);
assert.equal(books[0].chapters[0][0],'In the beginning God created the heavens and the earth.');
assert.equal(books[18].name,'Psalms');
assert.equal(books[42].name,'John');
assert.ok(books[18].chapters[45][9].includes('Be still, and know that I am God'));
for(const b of books)for(const c of b.chapters)for(const v of c)assert.equal(typeof v,'string');
console.log('PASS: 66 books, 1189 chapters, 31102 verse entries; basic known-text checks.');
const kjv=JSON.parse(readFileSync(new URL('../public/kjv.json',import.meta.url)));
const oycb=JSON.parse(readFileSync(new URL('../public/oycb.json',import.meta.url)));
for(const edition of [kjv,oycb]){
 assert.equal(edition.length,66);
 assert.equal(edition.reduce((n,b)=>n+b.chapters.length,0),1189);
 for(const b of edition)for(const c of b.chapters)for(const v of c)assert.equal(typeof v,'string');
}
assert.equal(kjv.reduce((n,b)=>n+b.chapters.reduce((n,c)=>n+c.length,0),0),31102);
assert.equal(kjv[0].chapters[0][0],'In the beginning God created the heaven and the earth.');
assert.ok(kjv[42].chapters[2][15].includes('only begotten Son'));
assert.equal(oycb.reduce((n,b)=>n+b.chapters.reduce((n,c)=>n+c.filter(Boolean).length,0),0),31087);
assert.equal(oycb[0].chapters[0][0],'Ní ìbẹ̀rẹ̀ ohun gbogbo Ọlọ́run dá àwọn ọ̀run àti ayé.');
assert.ok(oycb[18].chapters[45][9].startsWith('Ẹ dúró jẹ́ẹ́'));
assert.ok(oycb[42].chapters[2][15].includes('Ọlọ́run fẹ́ aráyé'));
assert.ok(oycb[0].chapters[30][54]); // Reject the truncated parallel-corpus candidate.
assert.equal(oycb[63].chapters[0].length,15); // Preserve source's 3 John numbering.
assert.ok(oycb.some(b=>b.chapters.some(c=>c.includes('')))); // Omitted verses remain gaps.
console.log('PASS: KJV + OYCB structure, supplied verse counts, known passages, diacritics and numbering gaps.');

for(const id of ['bsb','darby','ylt']) {
 const edition=JSON.parse(readFileSync(new URL('../public/'+id+'.json',import.meta.url)));
 assert.equal(edition.length,66);
 assert.equal(edition.reduce((n,b)=>n+b.chapters.length,0),1189);
 for(let b=0;b<66;b++) {assert.equal(edition[b].name,books[b].name);assert.equal(edition[b].chapters.length,books[b].chapters.length);for(const c of edition[b].chapters)for(const v of c)assert.equal(typeof v,'string');}
 assert.ok(edition[42].chapters[2][15].length>40);
}
console.log('PASS: BSB/Darby/YLT book ordering, chapter coverage and verse text.');
