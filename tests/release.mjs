// Run locally, or compare a deployed Pages release with this checkout.
// Node only. No browser, credentials or development dependencies required.
import {readFile,readdir} from 'node:fs/promises';
import {strict as assert} from 'node:assert';

const base=new URL(process.env.GLOAM_SITE||'http://127.0.0.1:41853/gloam-wrangler/');
assert.ok(base.pathname.endsWith('/'),'Set GLOAM_SITE to a directory ending with /');
const root=new URL('../docs/',import.meta.url);
const mime={
  html:['text/html'],css:['text/css'],js:['text/javascript','application/javascript'],
  mp3:['audio/mpeg','audio/mp3'],mp4:['video/mp4'],vtt:['text/vtt'],
  wasm:['application/wasm'],svg:['image/svg+xml'],webp:['image/webp'],
  png:['image/png'],webmanifest:['application/manifest+json']
};
let count=0,size=0;
async function check(name){
  const file=await readFile(new URL(name,root));
  const address=new URL(name.replace(/index\.html$/,''),base);
  const response=await fetch(address,{signal:AbortSignal.timeout(60000)});
  assert.equal(response.status,200,name+' HTTP status');
  const type=response.headers.get('content-type')?.split(';')[0];
  const expected=mime[name.split('.').pop()];
  if(expected)assert.ok(expected.includes(type),name+' returned '+type);
  const body=Buffer.from(await response.arrayBuffer());
  assert.ok(body.equals(file),name+' differs from this checkout');
  if(/\.(mp4|mp3)$/.test(name)){
    const start=Math.floor(file.length/3),end=start+2047;
    const part=await fetch(address,{headers:{Range:'bytes='+start+'-'+end},signal:AbortSignal.timeout(30000)});
    assert.equal(part.status,206,name+' seek');
    const data=Buffer.from(await part.arrayBuffer());
    assert.ok(data.equals(file.subarray(start,end+1)),name+' seek returned the wrong bytes');
  }
  count++;size+=file.length;
}
async function walk(dir){
  for(const entry of await readdir(new URL(dir,root),{withFileTypes:true})){
    if(entry.name.startsWith('.'))continue; // .nojekyll is a deployment marker.
    const name=dir+entry.name;
    if(entry.isDirectory())await walk(name+'/');
    else if(entry.isFile())await check(name);
  }
}
await walk('');
console.log('PASS',count,'served files,',size,'bytes and all audio and video seeks');
