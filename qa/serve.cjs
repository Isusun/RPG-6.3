// A local-only game test runner. Only accepts named captures from the same origin.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const port=31876, host='127.0.0.1:'+port
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://'+host),p=url.pathname.slice(1)||'index.html'
 const end=(n,m='')=>{res.writeHead(n,{'Content-Type':'text/plain'});res.end(m)}
 if(req.headers.host!==host)return end(403)
 if(req.method==='POST' && req.headers.origin==='http://'+host && /^capture\/[a-z0-9-]+\.(png|json|wav)$/.test(p)){
   const chunks=[];let sz=0
   req.on('data',buf=>{if((sz+=buf.length)>12e6)return req.destroy();chunks.push(buf)})
   req.on('end',()=>{
     const data=Buffer.concat(chunks),name=path.basename(p)
     if(p.endsWith('.png')&&data.toString('hex',0,8)!=='89504e470d0a1a0a')return end(400)
     fs.writeFileSync((p.endsWith('.png')?'screenshots/':'qa/')+name,data)
     console.log(name,sz);end(200,'ok')
   });return
 }
 if(!/^(index\.html|qa\/[\w-]+\.(html|js)|vendor\/pixi.min.js|src\/[\w-]+\.js|art\/\w+\.png)$/.test(p)||!fs.existsSync(p))return end(404)
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':({'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','png':'image/png'})[p.split('.').pop()]})
 fs.createReadStream(p).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://'+host+'/qa/check.html'))
