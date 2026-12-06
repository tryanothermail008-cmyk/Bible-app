import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {catalog} from '../src/reference-packs.js';
assert.equal(catalog.length,9);
for(const pack of catalog){
 const bytes=await readFile(`public/reference-packs/${pack.id}.pack`);
 assert.equal(bytes.length,pack.bytes);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),pack.sha256);
 const data=JSON.parse(gunzipSync(bytes));assert.equal(data.id,pack.id);assert.equal(data.entries.length,pack.count);
 assert.ok(data.sourceNotice.length>100);
 for(const entry of data.entries){assert.equal(typeof entry.title,'string');assert.ok(entry.text.length>0);}
}
console.log('PASS: nine reference packs, hashes, counts, entry text and offline source notices.');
