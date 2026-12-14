// Run from the project root after the browser regression. No game save is read.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const read = file => fs.readFileSync(file,'utf8')
const sha = data => crypto.createHash('sha256').update(data).digest('hex')
const index = read('index.html')
const inline = s => s.replace(/<\/script/gi,'<\\/script')
const art = fs.readdirSync('art').filter(n=>n.endsWith('.png'))
const code = fs.readdirSync('src').filter(n=>n.endsWith('.js'))
const scripts = [...index.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length,3)
assert.doesNotMatch(index,/<script\s+src=|<link[^>]+href="(?!data:)/i)
assert.ok(scripts[0][1].includes(inline(read('vendor/pixi.min.js').split('//# sourceMappingURL')[0])))
assert.ok(scripts[0][1].includes(read('vendor/LICENSE.txt')))
const assets = JSON.parse(scripts[1][1].slice('const artFiles='.length))
assert.equal(Object.keys(assets).length,art.length)
for(const name of art)
 assert.equal(assets[name.slice(0,-4)],'data:image/png;base64,'+fs.readFileSync('art/'+name).toString('base64'),name)
for(const name of code)
 assert.ok(scripts[2][1].includes(inline(read('src/'+name))),name)
new Function(scripts[2][1])
console.log('Single HTML, PixiJS, MIT, '+art.length+' textures, '+code.length+' source files')
console.log('index.html SHA-256 '+sha(index))

const run = JSON.parse(read('qa/result.json'))
assert.equal(run.result,'PASS')
assert.deepEqual(run.errors,[])
assert.equal(run.captures.length,30)
const shots = new Set()
for(const [name] of run.captures){
 const data = fs.readFileSync('screenshots/'+name+'.png')
 assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
 assert.equal(data.readUInt32BE(16),1280)
 assert.equal(data.readUInt32BE(20),720)
 assert.ok(run.checks.includes('PNG '+name))
 shots.add(sha(data))
}
assert.equal(shots.size,30)
console.log('Browser checks '+run.checks.length+', '+shots.size+' distinct scene PNGs')

const scores = new Function(read('src/music.js')+'\nreturn scores')()
for (const [id,[,chords,melody]] of Object.entries(scores)){
 assert.equal(chords.length,melody.length,id)
 for(const notes of melody)assert.equal(notes.length,8,id+' '+notes)
}
console.log('Scores '+Object.keys(scores).join(', '))

// Check static reachability at a 4-unit interval from each entrance.
// This is independent of the live keyboard playthrough. Actors are sampled at t=0.
const geography = new Function('sin','cos','clamp','dist',
  'let hero,localClock=0;\n'+read('src/places.js')+
  '\nreturn {ground, doors, where, contactsAt(m){hero={map:m,flags:{}};return contacts()}}'
)(Math.sin,Math.cos,v=>Math.min(1,Math.max(0,v)),(a,b)=>Math.hypot(a.x-b.x,a.y-b.y))
const {ground,doors,contactsAt,where}=geography
let total=0
for(const map of ['valley','town',0,1,2,3,4,5]){
 const start=map==='valley'?[163,849]:map==='town'?[754,922]:[314,310]
 const todo=[start],seen=new Set(),all=contactsAt(map)
 assert.ok(ground(map,...start),where(map))
 for(let cursor=0;cursor<todo.length;cursor++){
  const [x,y]=todo[cursor]
  for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){
   const key=x+dx+(y+dy)*2048
   if(seen.has(key))continue
   seen.add(key)
   if(ground(map,x+dx,y+dy)&&ground(map,x+dx/2,y+dy/2))todo.push([x+dx,y+dy])
  }
 }
 for(const target of all){
  assert.ok(todo.some(([x,y])=>Math.hypot(x-target.x,y-target.y)<target.range),where(map)+' '+target.key)
 }
 total+=all.length
}
for(const [x,y] of doors)assert.ok(ground('town',x,y+32))
for(const [x,y] of [[285,449],[1025,548],[629,469],[1180,868],[161,849],[1344,271]])
 assert.ok(ground('valley',x,y),'return '+x+','+y)
console.log('Static contact radii reachable '+total+', all door, escape and return positions valid')
console.log('PASS')
