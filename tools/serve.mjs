import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const ports = Number(process.env.PORT || 41853);
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.wasm':'application/wasm', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png',
  '.woff2':'font/woff2', '.mp3':'audio/mpeg', '.mp4':'video/mp4', '.vtt':'text/vtt; charset=utf-8',
  '.json':'application/json', '.txt':'text/plain; charset=utf-8',
  '.webmanifest':'application/manifest+json'
};
createServer((req,res)=>{
  try {
    let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (name === '/gloam-wrangler') { res.writeHead(302,{Location:'/gloam-wrangler/'});res.end();return; }
    name=name.replace(/^\/gloam-wrangler\//,'/');
    if(name.endsWith('/'))name+='index.html';
    const file=resolve(root,'.'+name);
    if(!file.startsWith(resolve(root)+sep))throw Error('Outside public root');
    const stat=statSync(file);
    if(stat.isDirectory()){res.writeHead(302,{Location:req.url.split('?')[0]+'/'});res.end();return;}
    const headers={'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
    let start=0,end=stat.size-1,code=200;
    const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if(match) {
      start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));
      if(start>end){res.writeHead(416);res.end();return;}
      headers['Content-Range']='bytes '+start+'-'+end+'/'+stat.size;code=206;
    }
    headers['Content-Length']=end-start+1;
    res.writeHead(code,headers);
    if(req.method==='HEAD'||!stat.size)res.end();else createReadStream(file,{start,end}).pipe(res);
  }catch{res.writeHead(404);res.end('Missing file');}
}).listen(ports,'127.0.0.1',()=>console.log('Gloam Wrangler at http://127.0.0.1:'+ports+'/gloam-wrangler/'));
