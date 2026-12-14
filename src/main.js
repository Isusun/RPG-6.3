function render(){
 begin()
 if(mode==='battle')battleArt()
 else if(!hero||mode==='title')titleScreen()
 else world()
 ui()
}
function failure(e){
 const message=e?.message||String(e)
 document.getElementById('msg').textContent='起動できませんでした。WebGL2 対応ブラウザで開いてください。 '+message
 console.error(e)
}
// Some Windows virtual keyboards supply a key value but no physical scan code.
const taps=new Set()
function actionFor(e){
 const value=e.key||''
 const normalized=value.length===1?'Key'+value.toUpperCase():value
 return keyTable[e.code]||keyTable[normalized]||({' ':'ok',Shift:'run',Return:'ok'})[value]||
  ({13:'ok',27:'no',32:'ok',37:'left',38:'up',39:'right',40:'down',88:'no',90:'ok',77:'map'})[e.keyCode]
}
function audioOn(){
 try{audioEngine.unlock()}catch(e){console.warn('Audio unavailable',e)}
}
async function boot(){
 await app.init({width:W,height:H,resolution:2,preference:'webgl',preferWebGLVersion:2,antialias:false,background:0x03091e,autoStart:false,roundPixels:true})
 await assets()
 app.canvas.setAttribute('aria-label','風渡りの郵便士　方向キーで選択、Z で決定、X で戻る')
 document.body.appendChild(app.canvas);document.getElementById('msg').textContent=''
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const k=actionFor(e)
  if(!testing||e.isTrusted)audioOn()
  if(!k)return
  e.preventDefault()
  if(!e.repeat){
   if(mode==='roam'&&!fade&&['up','down','left','right'].includes(k))taps.add(k)
   held.add(k);press(k)
  }
 })
 addEventListener('keyup',e=>{
  const k=actionFor(e)
  // Preserve a tap that began and ended before the next animation frame.
  if(taps.delete(k)&&held.has(k)&&mode==='roam'&&!fade)move(1/32)
  held.delete(k)
 })
 addEventListener('blur',()=>{held.clear();taps.clear()})
 app.canvas.addEventListener('pointerdown',audioOn)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){held.clear();audioEngine.ctx?.suspend()}
  else audioEngine.ctx?.resume()
 })
 app.ticker.add(t=>{update(Math.min(.06,t.deltaMS/1000));render()})
 render();app.render();app.start()
 return true
}
const ready=boot().catch(e=>{failure(e);throw e})
