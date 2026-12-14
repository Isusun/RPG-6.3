// Exercise the keyboard handlers in a real browser. Navigation uses only arrows.
// The fixed-step clock compresses walking and waits. Captures use the actual app canvas.
let frames=0,seenScenes=new Set()
const waitFrame=()=>new Promise(ok=>requestAnimationFrame(ok))
const codes={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',z:'KeyZ',x:'KeyX',m:'KeyM'}
const down=k=>window.dispatchEvent(new KeyboardEvent('keydown',{code:codes[k],cancelable:true}))
const up=k=>window.dispatchEvent(new KeyboardEvent('keyup',{code:codes[k]}))
function tap(keys){for(let k of keys){down(k);up(k);if(mode!=='talk'||dialog.reveal===0)show()}}
function tick(t){
 const n=Math.ceil(t*60)
 for(let i=0;i<n;i++){update(t/n);if(n>20&&i%35===12)show()}
}
const info=()=>[mode,choice,hero?.map,Math.round(hero?.x),Math.round(hero?.y),nearIf(),battle?.phase,fade?.t]
function nearIf(){return mode==='roam'?near()?.key:''}
function ok(value,what){
 if(!value)throw Error(what+' / '+JSON.stringify(info()))
 report.checks.push(what)
}
function show(){render();app.render();frames++;seenScenes.add(mode+(battle?' '+battle.phase:''))}
let quickView,sheet
async function snap(name){
 show()
 // Read WebGL in the same frame, before uploading a contact sheet can yield.
 const fullSize=new Promise(resolve=>app.canvas.toBlob(resolve,'image/png'))
 if(!quickView){
  quickView=document.createElement('canvas')
  quickView.width=1280;quickView.height=360*5;sheet=quickView.getContext('2d')
 }
 let i=report.captures.length
 sheet.drawImage(app.canvas,i%2*640,Math.floor((i%10)/2)*360,640,360)
 if(i%10===9){
  await upload('review-'+(Math.floor(i/10)+1)+'.png',await new Promise(ok=>quickView.toBlob(ok)))
  sheet.clearRect(0,0,1280,1800)
 }
 const data=await fullSize
 const img=await createImageBitmap(data)
 const check=document.createElement('canvas')
 check.width=320;check.height=180
 const ctx=check.getContext('2d')
 ctx.drawImage(img,0,0,320,180)
 const px=ctx.getImageData(0,0,320,180).data
 let light=0,dark=765
 for(let n=0;n<px.length;n+=4){
  const value=px[n]+px[n+1]+px[n+2]
  light=Math.max(light,value)
  dark=Math.min(dark,value)
 }
 ok(img.width===1280&&img.height===720&&light-dark>150,'PNG '+name)
 img.close()
 await upload(name+'.png',data)
 report.captures.push([name,...info()])
 document.title='風渡り 試験中 '+name
 await publish()
}
function dialogue(){
 for(let j=0;j<60&&mode==='talk';j++){tick(.21);tap('z')}
}
const directions=[[1,0,'r'],[-1,0,'l'],[0,1,'d'],[0,-1,'u'],[1,-1,'ru'],[1,1,'rd'],[-1,-1,'lu'],[-1,1,'ld']]
// Dijkstra path through the original geometry, without a shortcut through a portal.
function route(tx,ty,range){
 const blockers=actors(hero.map,localClock);const m=hero.map,x0=hero.x,y0=hero.y,D=4, queue=[[0,0]],came=new Map([[0,null]])
 let end=null,closest=1e5
 for(let j=0;j<queue.length;j++){
  const [a,b]=queue[j],x=x0+a*D,y=y0+b*D,idx=a+b*4096
  const d=Math.hypot(x-tx,y-ty);closest=Math.min(closest,d)
  if(d<range){end=idx;break}
  for(let k=0;k<directions.length;k++){
   const [dx,dy]=directions[k],key=idx+dx+4096*dy
   if(came.has(key))continue
   const xx=x+dx*D,yy=y+dy*D
   if(blockers.some(n=>((xx-n.x)/23)**2+((yy-n.y)/15)**2<1&&Math.hypot(xx-n.x,yy-n.y)<Math.hypot(x-n.x,y-n.y)))continue
   if(!ground(m,xx,y)||!ground(m,x,yy)||!ground(m,xx,yy)||!ground(m,(x+xx)/2,(y+yy)/2))continue
   if(m==='town'&&dy<0&&doors.some(([px,py])=>Math.abs(xx-px)<24&&Math.abs(yy-py)<10))continue
   if(m==='valley'&&!hero.flags.shrine&&xx>670)continue
   if(m==='valley'&&!hero.flags.b1&&tx>1250&&ty<430&&Math.hypot(xx-1142,yy-636)<45)continue
   came.set(key,[idx,k]);queue.push([a+dx,b+dy])
  }
 }
 if(end===null)throw Error('Unreachable '+[tx,ty,closest]+JSON.stringify(info()))
 const path=[]
 while(end!==0){const [last,dir]=came.get(end);path.push(dir);end=last}
 return path.reverse()
}
function moveKeys(keys,t){for(let k of keys)down(k);tick(t);for(let k of keys)up(k)}
function walk(x,y,rad=12){
 if(mode!=='roam'||fade)throw Error('walk outside map '+info())
 for(let tries=0;tries<40;tries++){
  if(Math.hypot(x-hero.x,y-hero.y)<rad)return
  const seq=route(x,y,rad)
  let count=0
  for(let k of seq){
   const [dx,dy,keys]=directions[k],a=hero.x,b=hero.y
   moveKeys(keys,Math.hypot(dx,dy)*4/128)
   if(fade||mode!=='roam')return
   if(Math.abs(hero.x-a-dx*4)>.01||Math.abs(hero.y-b-dy*4)>.01){
    if(++count>=1)break
   }
  }
  if(Math.hypot(x-hero.x,y-hero.y)<rad)return
  if(tries%3===1)tick(.48)
  if(tries>=35)report.events.push([x,y,hero.x,hero.y,localClock,seq.slice(0,6),near()])
 }
 throw Error('stuck en route '+[x,y,rad]+JSON.stringify(info()))
}
function interact(key){
 ok(nearIf()===key,'接触 '+key)
 tap('z');tick(.92)
}
async function fight(id,capture=false,run=false){
 tick(2)
 ok(mode==='battle'&&battle.id===id,'遭遇 '+id)
 if(id===0)await snap('19-acorn')
 if(id===1&&!run)await snap('20-wings')
 if(capture)await snap('04-battle')
 if(run){tap('lz');tick(.7);tap('z');tick(.83);ok(mode==='roam'&&!hero.flags['b'+id],'撤退');return}
 if(capture){
  tap('dz');tick(2.3)
  ok(battle.bonus>0&&hero.hp<maxHP(),'防御と被弾')
  const herbs=hero.bag[0];tap('rrrzz');tick(2.3)
  ok(hero.bag[0]===herbs-1,'戦闘で道具')
  tap('rzz');tick(.49);await snap('10-magic');tick(2)
 }
 for(let j=0;j<15&&battle.phase==='command';j++){
  tap(hero.mp>=3&&j%2===0?'rzz':'z');tick(2.65)
 }
 ok(battle.phase==='won'&&hero.flags['b'+id],'勝利 '+id)
 if(capture)await snap('11-victory')
 tap('z');tick(1);dialogue()
}
async function echoTest(k,seq){
 interact(k);dialogue();tick(5)
 ok(mode==='echo','音の記憶 '+k)
 if(k==='shrine'){tap('r');tick(5);ok(echo.fail,'聞き直し');await snap('28-echo')}
 tap(seq);dialogue()
 ok(hero.flags[k]&&mode==='roam','採音 '+k)
}
function room(n){
 const [x,y]=doors[n]
 walk(x,y+24,6)
 if(!fade)interact('door'+n);else tick(1)
 ok(hero.map===n,'入室 '+where(n))
}
function leave(){
 walk(314,332,6);interact('exit');ok(hero.map==='town','退室')
}
function host(){
 const p=actors(hero.map,localClock)[0];walk(p.x,p.y+29,9);interact('host')
}
function menuAt(n){tap('x'+'d'.repeat(n)+'z')}
async function audioCheck(){
 const buf=await audioEngine.audition(),samples=buf.getChannelData(0),len=samples.length
 const bytes=new ArrayBuffer(len*2+44),v=new DataView(bytes)
 function str(i,s){for(const c of s)v.setUint8(i++,c.charCodeAt(0))}
 str(0,'RIFF');v.setUint32(4,len*2+36,true);str(8,'WAVEfmt ')
 ;[[16,16],[20,65537],[24,22050],[28,44100],[32,1048578],[40,len*2]].forEach(([i,n])=>v.setUint32(i,n,true));str(36,'data')
 let peaks=Array(8).fill(0)
 for(let i=0;i<len;i++){v.setInt16(44+i*2,clamp(samples[i],-1,1)*32767,true);const j=Math.min(7,Math.floor(i/66150));peaks[j]=Math.max(peaks[j],Math.abs(samples[i]))}
 report.audioPeaks=peaks;ok(peaks.every(p=>p>.01&&p<1),'７曲と効果音の音声出力')
 await upload('audition.wav',bytes)
}
async function survey(){
 for(const m of ['valley','town']){
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1024
  const g=canvas.getContext('2d');g.drawImage(tex[m].source.resource,0,0)
  g.fillStyle='rgba(8,4,48,.57)'
  for(let y=0;y<1024;y+=3)for(let x=0;x<1536;x+=3)if(!ground(m,x,y))g.fillRect(x,y,3,3)
  await upload('path-'+m+'.png',await new Promise(ok=>canvas.toBlob(ok)))
 }
}
async function run(){
 await ready;await waitFrame();await waitFrame()
 app.stop()
 report.renderer=[PIXI.VERSION,app.renderer.gl.getParameter(app.renderer.gl.VERSION)]
 ok(report.renderer[1].includes('WebGL 2'),'WebGL 2')
 for(let i=0;i<3;i++)localStorage.removeItem(prefix+'slot'+i)
 tick(1);await snap('01-title')
 const startShot=app.canvas.toDataURL();tick(.5);show();ok(startShot!==app.canvas.toDataURL(),'タイトル・時間差描画')
 tap('dzz');ok(mode==='load'&&ttl>0,'空の記録は読み込まない');tap('xdz');await snap('21-settings')
 ok(settings.music===0&&settings.sound===0,'音楽・効果音の初期値はともに0%')
 const silent=await audioEngine.audition()
 ok(silent.getChannelData(0).every(sample=>sample===0),'初期設定で音楽・効果音の全サンプルが無音')
 tap('rrrrrr')
 ok(settings.music===6&&settings.sound===0,'音楽のみ音量変更')
 tap('drrrrrrr')
 const saved=storage.read('options')
 ok(settings.sound===7&&saved.music===6&&saved.sound===7,'効果音の音量変更と両方の保存')
 tap('xdz')
 tick(5.45);ok(mode==='intro','オープニング');await snap('02-opening')
 tick(3.25);ok(mode==='talk','冒頭の会話');await snap('07-dialogue');dialogue()
 ok(mode==='roam','自由移動')
 const startX=hero.x
 for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{key:'ArrowRight',code:'Unidentified'}))
 ok(hero.x===startX+4,'物理キーコードを伴わない短押し')
 tap('l');ok(hero.x===startX,'短押しで逆方向にも移動')
 walk(377,558);tick(.2);await snap('03-field')
 const firstField=app.canvas.toDataURL();tick(.42);show();ok(firstField!==app.canvas.toDataURL(),'谷・時間差描画')
 walk(642,477);moveKeys('r',.5)
 ok(mode==='talk'&&hero.x<674,'採音前は橋を越えられない');dialogue()
 walk(379,509);interact('stone');dialogue()
 walk(300,378);await fight(0)
 walk(236,244);await echoTest('shrine','lru')
 walk(579,501);interact('chest0');dialogue()
 const old=hero.bag.join();interact('chest0');dialogue();ok(hero.bag.join()===old,'宝箱の再取得を防止')
 menuAt(1);tap('ddddz');ok(hero.armor===7,'防具装備');tap('xx')
 walk(750,478);await fight(2,true)
 walk(806,477);await snap('29-bridge');interact('river');dialogue()
 walk(1139,637);await fight(1,false,true)
 walk(1139,637);await fight(1)
 walk(1360,695,12);interact('chest1');dialogue()
 walk(1232,693);interact('feather');dialogue()
 walk(1177,868);await snap('30-lake');await echoTest('pier','rulr')
 walk(1350,231);interact('city');tick(.45);ok(mode==='arrival','初訪問');await snap('05-town')
 tick(6);walk(755,684);tick(.4);await snap('12-plaza')
 const firstTown=app.canvas.toDataURL();tick(.63);show();ok(firstTown!==app.canvas.toDataURL(),'広場・時間差描画')
 tap('m');await snap('16-map');tap('x');ok(mode==='roam','地図の直帰');tap('x');await snap('08-menu');tap('x')
 walk(1149,355,29)
 room(1);await snap('06-interior');host();await snap('22-gant');dialogue()
 ok(mode==='shop','武器屋');await snap('09-shop')
 let g=hero.gold;tap('z');ok(hero.gold===g-32&&hero.bag[4]===1,'買い物')
 g=hero.gold;tap('z');ok(hero.gold===g,'同じ装備の重複購入を防止')
 tap('dz');ok(hero.gold===g&&toast==='お金が足りません','所持金不足の購入を防止')
 tap('x');menuAt(1);tap('dz');ok(hero.weapon===4,'武器装備');tap('xx');leave()
 room(3);await snap('23-chapel');host();dialogue();ok(hero.flags.letter,'手紙配達');leave()
 room(4);host();dialogue();host();dialogue();walk(480,306);interact('relic');dialogue();ok(hero.flags.sewBox,'屋内宝箱');leave()
 room(5);host();dialogue();ok(hero.flags.coat,'上着配達');leave()
 room(1);host();dialogue();ok(hero.flags.pin,'組紐修復');leave()
 room(3);host();dialogue();tick(2.5);await snap('13-bells');ok(spritePool.slice(0,sp).some(p=>p.texture===tex.rio00),'鐘楼の場面にリオ');tick(5);dialogue();leave()
 room(2);host();dialogue();const previous=hero.bag[0];tap('zx');ok(hero.bag[0]===previous+1,'薬草購入');leave()
 room(0);await snap('24-inn');host();dialogue();g=hero.gold;tap('z');tick(2.4);dialogue()
 ok(hero.gold===g-10&&hero.hp===maxHP()&&hero.mp===maxMP(),'宿泊')
 leave()
 menuAt(4);tap('z')
 const data=saveData(0);ok(data&&data.flags.finish&&data.gold===hero.gold,'保存')
 await snap('14-save')
 tap('xx');menuAt(7);tap('uz');tick(1)
 ok(mode==='title'&&!hero,'タイトル帰還')
 tap('dzz');tick(1)
 ok(mode==='roam'&&hero.x===data.x&&hero.y===data.y&&hero.gold===data.gold&&hero.weapon===4&&hero.flags.finish&&hero.bag.join()===data.bag.join(),'ロード')
 await snap('15-loaded')
 walk(169,753);interact('bench');dialogue()
 const girl=actors('town',localClock).find(n=>n.key==='lulu')
 walk(girl.x,girl.y+15,16)
 for(let i=0;i<8&&nearIf()!=='lulu';i++){
  const n=actors('town',localClock).find(n=>n.key==='lulu')
  walk(n.x,n.y+20,12)
 }
 interact('lulu');dialogue();ok(hero.flags.lulu,'青い羽根の配達')
 walk(1343,365);interact('laundry');dialogue()
 // Optional route, initiated by examining the brass globe after the bell.
 walk(526,226);interact('chest2');dialogue()
 walk(640,365);interact('cat');dialogue()
 walk(761,620);interact('well');dialogue()
 room(5);walk(153,301);interact('relic');dialogue();ok(hero.flags.stars,'番外便開始');leave()
 menuAt(1);tap('dddddz');ok(hero.armor===8,'配達報酬の装備');tap('xx')
 walk(752,705);moveKeys('u',2);ok(hero.y>=587&&hero.y<590,'噴水をすり抜けない')
 walk(753,935);interact('exit');ok(hero.map==='valley','谷へ帰還')
 walk(1176,865);interact('pier');dialogue();tap('uz');tick(2.8)
 ok(battle?.id===3,'星鯨に遭遇')
 await snap('17-night')
 // Exercise escape, field recovery and defeat in a separate save.
 tap('z');tick(2.3);tap('lz');tick(.9);tap('z');tick(.8)
 ok(mode==='roam'&&hero.hp<maxHP(),'逃走後に被弾を保持')
 menuAt(0);await snap('25-items');const hp=hero.hp;tap('zxx');ok(hero.hp>hp,'探索中の薬草')
 menuAt(4);tap('dzxx');const memo=saveData(1)
 ok(memo.map==='valley'&&!memo.flags.b3,'２枠目')
 interact('pier');dialogue();tap('uz');tick(2.8)
 for(let i=0;i<12&&battle.phase==='command';i++){tap('z');tick(2.5)}
 ok(battle.phase==='lost','戦闘不能');tap('z');tick(.9);dialogue()
 ok(mode==='roam'&&hero.x===161&&hero.hp===maxHP()&&hero.flags.finish,'敗北の救済と進行保持')
 menuAt(5);tap('dzuz');tick(.9);ok(hero.x===memo.x&&hero.flags.stars,'メニューからロード')
 interact('pier');dialogue();tap('uz');tick(2.8)
 for(let j=0;j<20&&battle.phase==='command';j++){
  tap(battle.turn%3===0?'dz':hero.hp<=22&&hero.mp>=4?'rzrz':hero.mp>=3?'rzz':'z')
  tick(2.7)
 }
 ok(battle.phase==='won'&&hero.flags.b3,'番外便の勝利')
 tap('z');tick(.9);dialogue()
 walk(230,834,10);interact('post');dialogue()
 walk(145,845);interact('home');dialogue();ok(hero.flags.returned,'帰局')
 await snap('18-home')
 menuAt(2);tap('uz');ok(mode==='album'&&Object.keys(postcards).every(k=>hero.flags[k]),'絵はがき全５種')
 await snap('26-postcards');tap('ddddxxx')
 menuAt(4);tap('ddz');ok(saveData(2).flags.returned,'３枠目');tap('uzx')
 ok(!saveData(1).flags.b3,'上書き中止')
 tap('zuz');ok(saveData(1).flags.b3,'上書き保存');tap('xx')
 menuAt(1);await snap('27-equipment');tap('xx')
 report.frames=frames;report.seenScenes=[...seenScenes]
 ok(app.renderer.gl.getError()===app.renderer.gl.NO_ERROR,'WebGL エラーなし')
 ok(report.errors.length===0,'未処理例外・console.error なし')
 await audioCheck();await survey()
 
 report.final=hero;report.result='PASS';await publish()
 document.title='風渡り 検証完了';doneTesting=true
}
run().catch(onError)
