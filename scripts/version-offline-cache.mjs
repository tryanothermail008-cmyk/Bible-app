// Give every distinct production bundle its own atomic offline cache.
// Without this, a cache-first app could keep serving an old shell indefinitely.
import {createHash} from 'node:crypto';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join,relative} from 'node:path';
const root=new URL('../dist/',import.meta.url).pathname;
async function walk(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(path));else out.push(path)}return out;}
const hash=createHash('sha256');
for(const path of (await walk(root)).sort()){hash.update(relative(root,path));hash.update(await readFile(path));}
const version='abide-v5-'+hash.digest('hex').slice(0,16);
const path=join(root,'sw.js');const source=await readFile(path,'utf8');
if(!source.includes('const CACHE = "abide-v5";'))throw Error('Service worker cache version marker not found');
await writeFile(path,source.replace('const CACHE = "abide-v5";',`const CACHE = "${version}";`));
console.log('Versioned offline bundle:',version);
