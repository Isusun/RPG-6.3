// Build a network-independent game and a separate browser regression entry.
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const art=Object.fromEntries(fs.readdirSync('art').filter(n=>n.endsWith('.png')).map(name=>[name.slice(0,-4),'data:image/png;base64,'+fs.readFileSync('art/'+name).toString('base64')]))
const parts=['draw','pixels','music','places','story','game','world','ui','fight','main']
const head=`<!doctype html>
<html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>風渡りの郵便士　｜　第一便　鳴らない朝</title><link rel="icon" href="data:,">
<style>*{margin:0}html,body{height:100%;overflow:hidden;background:#071324;color:#ffebbd}body{display:grid;place-items:center;font:18px "Yu Mincho",serif}canvas{display:block;width:min(100vw,177.77778vh);height:auto;aspect-ratio:16/9;outline:0;touch-action:none}#msg{letter-spacing:.16em;position:absolute}#msg:empty{display:none}</style>
<body><div id="msg">風の便りを 集めています…</div>`
const foot='</body></html>'
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>\n'
const code=parts.map(n=>read('src/'+n+'.js')).join('\n')
new Function(code)
const license='/*!\n'+read('vendor/LICENSE.txt')+'\n*/\n'
fs.writeFileSync('index.html',head+script(license+read('vendor/pixi.min.js').split('//# sourceMappingURL')[0])+script('const artFiles='+JSON.stringify(art))+script("(()=>{\n'use strict';\n"+code+'\n})();')+foot)
const tag=src=>'<script src="'+src+'"></script>\n'
fs.writeFileSync('qa/run.html',head+tag('watch.js')+tag('../vendor/pixi.min.js')+script('const artFiles='+JSON.stringify(art,(k,v)=>typeof v==='string'?'../art/'+k+'.png':v))+parts.map(n=>tag('../src/'+n+'.js')).join('')+tag('play.js')+foot)
console.log('index.html',fs.statSync('index.html').size,'bytes')
