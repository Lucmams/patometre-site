// Petit serveur local qui imite les adresses sans .html du .htaccess (pour le pré-rendu et les tests).
const http=require('http'),fs=require('fs'),path=require('path');
const TYPES={'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.ico':'image/x-icon'};
module.exports=racine=>new Promise(ok=>{const s=http.createServer((q,r)=>{
 let p=decodeURIComponent(new URL(q.url,'http://x').pathname);
 if(!fs.existsSync(path.join(racine,p.replace(/\/$/,'')+'.html'))&&/^\/(en|it|de|es|pt|ja|zh)\/(confidentialite|mentions-legales|conditions|a-propos|contact)\/?$/.test(p)||/^\/(ja|zh)\/?$/.test(p))p='/index.html';
 if(p.endsWith('/'))p+='index.html';
 let f=path.join(racine,p);if(!f.startsWith(racine)){r.writeHead(403).end();return}
 if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f+='.html';
 else if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){r.writeHead(404).end();return}
 r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 s.listen(0,'127.0.0.1',()=>ok({url:'http://127.0.0.1:'+s.address().port,stop:()=>s.close()}))});
