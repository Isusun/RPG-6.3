const testing=location.pathname.endsWith('/qa/run.html')
const prefix=testing?'wind.test.':'windletter.1.'
const storage={
 read(k){try{return JSON.parse(localStorage.getItem(prefix+k))}catch{return null}},
 write(k,v){try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{return false}}
}
const settings={music:0,sound:0,speed:1,guide:1,...storage.read('options')}
const held=new Set(),menuKeys=['道具','装備','旅の手帳','地図','セーブ','ロード','設定','タイトルへ']
let localClock=0,hero,mode='title',choice=0,backTo='title',dialog,talking=-1,echo,fade=null,toast='',ttl=0,
 trade=[],seller=0,slot=0,confirmKind='',walked=0,step=0,battle=null,returnPage,ambience=0
const maxHP=(h=hero)=>32+h.level*8,maxMP=(h=hero)=>9+h.level*3
const attack=()=>5+hero.level*2+stock[hero.weapon][3],defense=()=>hero.level+stock[hero.armor][3]
const need=(h=hero)=>8+h.level*4
const fresh=()=>({map:'valley',x:165,y:850,dir:3,level:1,hp:40,mp:12,xp:0,gold:35,bag:[3,2,1,1,0,0,1,0,0],weapon:3,armor:6,flags:{},seconds:0})
function enter(p,c=0){mode=p;choice=c;scene=0;step=0;ttl=0;if(p!=='talk')talking=-1}
function transition(work,len=.7){
 fade={work,len,t:0};held.clear()
}
function notice(s){toast=s;ttl=2.3}
function playTheme(){song(hero.map==='valley'?'valley':'town')}
function travel(map,x,y,dir,pan=false){
 fx('door')
 transition(()=>{
  Object.assign(hero,{map,x,y,dir});playTheme()
  if(pan){hero.flags.arrived=true;enter('arrival');fx('bell')}
  else enter('roam')
 },.82)
}
function start(){
 stamp=0;ambience=0;localClock=0
 transition(()=>{hero=fresh();enter('intro');song('opening');fx('wind')},1.25)
}
function introTalk(){
 hero.x=163;hero.y=849;hero.dir=3
 say(firstLetters,()=>{enter('roam');song('valley');fx('item')})
}
function finishScene(){
 hero.gold+=50;song('town')
 say([[-1,'「ありがとう。あの鐘があったから、\n霧の中でも、みんなの船が岸を見つけられたよ」'],[2,'……父さん。今日も、ちゃんと朝だよ。'],[0,'返事があるなら、お預かりします。'],[2,'たった今、送ったわ。町じゅうに響く、大きな音で。'],[-1,'第一便「鳴らない朝」　配達完了\n謝礼 50 G を受け取った。'],[-1,'この先も自由に探索できます。\n郵便局に戻ったら、ナナに報告してみよう。']])
}
function echoStart(key){
 echo={key,seq:key==='pier'?[2,1,0,2]:[0,2,1],at:0,delay:.65,heard:0,lit:-1,flash:0,fail:false}
 enter('echo');song('opening')
}
function ring(i){echo.lit=i;echo.flash=.52;fx(['low','middle','high'][i])}
function updateEcho(dt){
 const e=echo
 e.flash-=dt;e.delay-=dt
 if(e.delay<=0&&e.heard<e.seq.length){ring(e.seq[e.heard++]);e.delay=.85}
}
function listen(i){
 const e=echo
 if(e.delay>0||e.heard<e.seq.length)return
 ring(i)
 if(i!==e.seq[e.at]){
  fx('fail');Object.assign(e,{at:0,heard:0,delay:1.1,fail:true});return
 }
 if(++e.at===e.seq.length){
  hero.flags[e.key]=true;fx('bell');playTheme()
  say(e.key==='shrine'?[[0,'小さい頃、口笛の吹けない子がいてね……\nあれ？　今の、僕の声じゃない。'],[-1,'封の片側に、緑の光が宿った。森の音を写し取った！'],[0,'次は、みなも橋を東へ。川に沿って南東の桟橋へ行こう。']]:[[0,'風がやんだ。誰かがゆっくり、息を吸う音がする。'],[-1,'封に、青い光が宿った。湖の音を写し取った！'],[0,'あとは届けるだけ。北東の門から、街に入ろう。']])
 }
}
function shop(id){seller=id;trade=id===5?[4,5,7,8]:id===6?[0,1,2,7]:[2,0,1];enter('shop')}
function buy(){
 const id=trade[choice],item=stock[id]
 if(hero.gold<item[1]){fx('fail');return notice('お金が足りません')}
 if(hero.bag[id]>=(id<3?99:1)){fx('fail');return notice('これ以上は持てません')}
 hero.gold-=item[1];grant(id);notice(item[0]+' を購入した'+(id>=3?'　「装備」で変更できます':''))
}
function useItem(i){
 let [, , ,hp,mp]=stock[i]
 if(!hero.bag[i]){notice('持っていません');fx('fail');return false}
 if((!hp||hero.hp>=maxHP())&&(!mp||hero.mp>=maxMP())){notice('今は必要ありません');fx('fail');return false}
 hero.bag[i]--;hero.hp=Math.min(hero.hp+hp,maxHP());hero.mp=Math.min(hero.mp+mp,maxMP())
 fx('item');notice(stock[i][0]+' を使った');return true
}
function sleepInn(){
 if(hero.gold<10){fx('fail');return notice('宿泊には 10 G 必要です')}
 hero.gold-=10;fx('rest')
 transition(()=>{
  hero.hp=maxHP();hero.mp=maxMP()
  words(4,'おはよう！　いい風が吹いてるよ。\nHP と MP が全回復した。')
 },2.1)
}
function saveData(i){
 const d=storage.read('slot'+i)
 if(!d||d.version!==1||!d.flags||!Array.isArray(d.bag)||d.bag.length!==9||![0,1,2,3,4,5,'town','valley'].includes(d.map)||!Number.isFinite(d.x)||!Number.isFinite(d.y)||!d.hp||!stock[d.weapon]||!stock[d.armor])return null
 return d
}
function commit(){
 if(confirmKind==='save'){
  const v={...hero,version:1,date:new Date().toLocaleString('ja-JP',{hour12:false})}
  enter('save',slot)
  if(storage.write('slot'+slot,v)){fx('item');notice('記録 '+(slot+1)+' にセーブしました')}
  else {notice('保存できません。ブラウザの保存設定をご確認ください');fx('fail')}
 }else if(confirmKind==='load'){
  const load=saveData(slot)
  if(!load)return enter('load',slot)
  transition(()=>{hero=load;battle=null;playTheme();enter('roam');notice('記録 '+(slot+1)+' を読み込みました')})
 }else transition(()=>{hero=null;enter('title');song('title')})
}
function back(){
 fx('back')
 switch(mode){
 case 'settings':case 'load':enter(backTo,backTo==='title'?(mode==='load'?1:2):mode==='load'?5:6);break
 case 'album':enter('book',3);break
 case 'map':if(returnPage==='roam')enter('roam');else enter('menu',3);break
 case 'bag':case 'gear':case 'book':case 'save':enter('menu',['bag','gear','book','map','save'].indexOf(mode));break
 case 'confirm':if(confirmKind==='title')enter('menu',7);else enter(confirmKind,slot);break
 case 'echo':playTheme();enter('roam');break
 case 'menu':case 'shop':case 'challenge':case 'inn':enter('roam');break
 }
}
function select(total,delta){
 choice=(choice+total+delta)%total;fx('move');ttl=0
}
function adjust(delta){
 const k=['music','sound','speed','guide'][choice]
 if(!k)return
 settings[k]=choice<2?clamp(settings[k]+delta,0,10):(settings[k]+delta+(choice===2?3:2))%(choice===2?3:2)
 audioEngine.levels();storage.write('options',settings);fx('move')
}
const keyTable={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
 KeyZ:'ok',NumpadEnter:'ok',Enter:'ok',Space:'ok',KeyE:'ok',KeyX:'no',Escape:'no',KeyC:'no',KeyM:'map',ShiftLeft:'run',ShiftRight:'run'}
function press(k){
 if(fade||k==='run')return
 const dir=['down','left','up','right'].indexOf(k),delta=k==='up'||k==='left'?-1:1,ok=k==='ok',no=k==='no'
 if(mode==='intro'){if((ok&&scene>1)||no)introTalk();return}
 if(mode==='arrival'){if(ok||no)enter('roam');return}
 if(mode==='finale'){if((ok||no)&&scene>2)finishScene();return}
 if(mode==='talk'){if(ok)advance();else if(no)dialog.reveal=999;return}
 if(mode==='roam'){
  if(dir>=0)hero.dir=dir
  else if(ok)explore(near())
  else if(no||k==='map'){returnPage=no?'menu':'roam';enter(no?'menu':'map');fx('ok')}
  return
 }
 if(mode==='battle')return battleKey(k,dir)
 if(mode==='echo'){
  if(no)return back()
  if(k==='left'||k==='right'||k==='up')listen({left:0,up:1,right:2}[k])
  if(ok&&echo.delay<=0){echo.at=0;echo.heard=0;echo.delay=.38}
  return
 }
 if(no||mode==='map'&&k==='map')return back()
 const count={title:3,menu:menuKeys.length,save:3,load:3,settings:5,bag:3,gear:6,shop:trade.length,confirm:2,challenge:2,inn:2,book:4,album:5,map:2}[mode]
 if(dir>=0){
  if(mode==='settings'&&dir%2)adjust(delta)
  else if(count)select(count,delta)
  return
 }
 if(!ok)return
 fx('ok')
 switch(mode){
 case 'title':if(choice===0)start();else{backTo='title';enter(choice===1?'load':'settings')}break
 case 'menu':
  backTo='menu';returnPage='menu'
  if(choice===7){confirmKind='title';enter('confirm',1)}
  else enter(['bag','gear','book','map','save','load','settings'][choice])
  break
 case 'book':if(choice===3)enter('album');else back();break
 case 'album':case 'map':back();break
 case 'settings':if(choice===4)back();else adjust(1);break
 case 'save':case 'load':
  slot=choice;confirmKind=mode
  if(mode==='load'&&!saveData(slot)){fx('fail');notice('ここには冒険の記録がありません');break}
  if(mode==='save'&&!saveData(slot)||mode==='load'&&backTo==='title')commit()
  else enter('confirm',1)
  break
 case 'confirm':if(!choice)commit();else back();break
 case 'shop':buy();break
 case 'challenge':if(!choice)startBattle(3);else back();break
 case 'inn':if(!choice)sleepInn();else back();break
 case 'bag':useItem(choice);break
 case 'gear':{
  const i=gear[choice]
  if(!hero.bag[i]){fx('fail');notice('まだ持っていません');break}
  hero[stock[i][4]]=i;fx('item');notice(stock[i][0]+' を装備した');break
 }
 }
}
function move(dt){
 taps.clear()
 let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'))
 step=0
 if(!dx&&!dy)return
 const speed=(held.has('run')?215:128)*dt/Math.hypot(dx,dy)
 hero.dir=dy?(dy<0?2:0):dx>0?3:1
 const h=hero,m=h.map,pos={x:h.x,y:h.y},people=actors(m,localClock)
 const can=(x,y)=>ground(m,x,y)&&!people.some(n=>((x-n.x)/19)**2+((y-n.y)/11)**2<1&&Math.hypot(x-n.x,y-n.y)<dist(n,h))
 const iterations=Math.ceil(speed/2)
 for(let s=0;s<iterations;s++){
  const x=h.x+dx*speed/iterations,y=h.y+dy*speed/iterations
  const oldX=h.x,oldY=h.y
  if(can(x,h.y))h.x=x
  if(can(h.x,y))h.y=y
  // Follow a bend when holding a cardinal direction against a sloped verge.
  if(m==='valley'&&(!dx||!dy)&&h.x===oldX&&h.y===oldY){
   for(const sign of [-1,1]){
    const sx=dx+dy*sign,sy=dy+dx*sign,part=speed/iterations*.7
    if(can(h.x+sx*part,h.y+sy*part)&&can(h.x+sx*5,h.y+sy*5)){
     h.x+=sx*part;h.y+=sy*part;break
    }
   }
  }
 }
 if(dist(h,pos)>.1){walked+=dist(h,pos);step=[0,1,0,2][Math.floor(walked/9)%4]}
 if(m==='valley'){
  if(!h.flags.shrine&&h.x>=674){h.x=650;h.y=478;held.clear();words(0,'雷雲で橋の向こうが見えない。\n西に戻って、森の祠で音を聴こう。');return}
  for(let i of [0,2,1])if(!h.flags['b'+i]&&dist(h,creatures[i])<(i===2?57:38)){startBattle(i);return}
 }else if(m==='town'){
  if(h.y>966&&dy>0)travel('valley',1344,271,0)
  if(dy<0)doors.some(([x,y],i)=>{
   if(Math.abs(x-h.x)<23&&Math.abs(h.y-y)<9){travel(i,314,310,2);return true}
  })
 }else if(h.y>351&&dy>0)explore({key:'exit'})
}
function update(dt){
 time+=dt
 if(fade){
  fade.t+=dt
  if(fade.t>=fade.len/2&&fade.work){const fn=fade.work;fade.work=null;fn()}
  if(fade.t>=fade.len)fade=null
  return
 }
 scene+=dt;ttl-=dt
 if(hero&&mode!=='title')hero.seconds+=dt
 if(mode==='roam'){
  if(hero.map!=='town'||!actors('town',localClock).some(n=>dist(n,hero)<30))localClock+=dt
  move(dt)
 }
 else if(mode==='talk')dialog.reveal+=dt*[23,46,2000][settings.speed]
 else if(mode==='intro'){
  if(scene>2.6&&stamp===0){fx('chirp');stamp=1}
  if(scene>4.1&&stamp===1){fx('bell');stamp=2}
  if(scene>6.2)introTalk()
 }else if(mode==='arrival'&&scene>5.9)enter('roam')
 else if(mode==='echo')updateEcho(dt)
 else if(mode==='battle')battleUpdate(dt)
 else if(mode==='finale'){
  if(Math.floor(scene/1.6)>ambience){ambience++;fx('bell')}
  if(scene>7)finishScene()
 }
}
