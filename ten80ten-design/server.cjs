// Local preview only: node server.cjs
const h=require('http'),f=require('fs'),p=require('path');
const t={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
h.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const x=p.join(__dirname,u==='/'?'index.html':u);
if(!x.startsWith(__dirname+p.sep)||!f.existsSync(x)||!f.statSync(x).isFile()){r.writeHead(404);return r.end('Not found')}
r.writeHead(200,{'Content-Type':t[p.extname(x)]||'application/octet-stream','Cache-Control':'no-store'});f.createReadStream(x).pipe(r)}).listen(4180,'127.0.0.1');
