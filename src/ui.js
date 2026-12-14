// Postal stationery: triple rules, clipped corners, brass inlay and turquoise.
function frame(x,y,w,h,ornate=true,a=.968){
 rect(x+2,y+4,w,h,0x02081b,.48*a)
 rect(x-1,y-1,w+2,h+2,0x231933,a)
 rect(x,y,w,h,0x976139,a);rect(x+1,y+1,w-2,h-2,0xffe39c,a)
 rect(x+2,y+2,w-4,h-4,navy,a)
 pic('panel',x+3,y+3,w-6,h-6,a)
 if(!ornate)return
 for(let u of [-1,1])for(let v of [-1,1]){
  const cx=u===1?x+4:x+w-4,cy=v===1?y+4:y+h-4
  line([cx,cy+v*13,cx,cy+v*5,cx+u*5,cy,cx+u*17,cy],gold,1,.8)
  dia(cx,cy,3,0x845831);dia(cx,cy,2,gold);dia(cx+u*5,cy+v*5,1.6,0x8ad9c3)
 }
}
function rule(x,y,w){
 rect(x,y,w,1,0xa8d4c5,.38);dia(x,y,1.5,gold);dia(x+w,y,1.5,gold)
}
function selectLine(x,y,w,labelText,on,right='',dim=false){
 if(on){
  rect(x,y-11,w,22,0x237379,.95);rect(x,y-11,w,1,0x68d6c8);rect(x,y+10,w,1,0x67c6b3)
  const u=x+7+sin(time*6)*1.5
  poly([u,y-5,u+8,y,u,y+5,u+2,y],gold)
 }
 label(labelText,x+21,y,13,dim?0x889aaa:on?0xffedac:cream)
 if(right!=='')label(right,x+w-8,y,12,dim?0x91a3ae:on?cream:mint,1)
}
function ribbon(x,y,s,side=false){
 const w=s.length*12+39
 frame(x,y,w,24,false,.88);dia(x+13,y+12,5,side?gold:mint);dia(x+13,y+12,2,navy)
 label(s,x+24,y+12,11.5,side?gold:cream)
}
function footer(str='↑↓ 選ぶ　　 Ｚ 決定　　 Ｘ 戻る'){
 label(str,320,340,11.5,cream,.5,'ui',1,3)
}
function titleScreen(){
 pic('title',0,0,W,H)
 pic('shade',0,0,W,H,.76)
 glow(101,126,156,0xffdb82,.35+.09*sin(time*2))
 for(let i=0;i<32;i++){
  const a=rng(i+40),b=rng(i+15)
  spark(188+a*300,239+42*b,clamp(sin(time*2.3+i*8))*3.3,0xfffee1,.9)
 }
 birds(4,.62);drift(62,1.3,true)
 if(mode!=='title')return
 const dy=sin(time*.8)*1.25
 for(const s of [-1,1]){
  const cy=30+dy
  line([320+s*20,cy,320+s*69,cy,320+s*76,cy-3,320+s*93,cy-3],0x17254b,2.5,.68)
  line([320+s*20,cy,320+s*69,cy,320+s*76,cy-3,320+s*93,cy-3],gold,.9)
  dia(320+s*65,cy,2);spark(320+s*96,cy-3,3)
 }
 glow(320,30+dy,94,0xffdf8b,.45);emblem(320,30+dy,1.32,sin(time*2.8))
 pic('titleMark',320,79+dy,395,86,1,.5,.5)
 for(let i=0;i<3;i++)spark([173,375,487][i],[52,88,63][i]+dy,6*clamp(sin(time*2+i*4)),cream)
 label('LETTERS ON THE WIND',320,124+dy,12,cream,.5,'en',1,2.8,3.5)
 frame(235,209,170,99,true,.94)
 for(let i=0;i<3;i++){
  const y=231+27*i
  if(i===choice){
   rect(246,y-11,148,23,0x21717b,.87)
   line([246,y-11,394,y-11],0x75cdc6,.8);line([246,y+12,394,y+12],0x75cdc6,.8)
   for(let d of [-1,1]){const u=320+d*(58+sin(time*4)*1.8);dia(u,y,4);dia(u,y,1.8,navy)}
  }
  label(['はじめから','つづきから','設　定'][i],320,y,15,i===choice?gold:cream,.5,'story',1,1.5,1.8)
 }
 const hint=!settings.music&&!settings.sound?'　　 音量は「設定」で変更':settings.music&&!audioEngine.ctx?'　　 キー入力で音楽開始':''
 label('↑ ↓　選択　　 Ｚ / Enter　決定'+hint,320,338,11,cream,.5,'ui',1,3)
}
function hud(){
 const o=near(),m=hero.map
 ribbon(10,10,where(m))
 if(settings.guide){
  const goal=objective()
  frame(630-(goal.length*11+39),10,goal.length*11+39,24,false,.9)
  emblem(610-goal.length*11,22,.66)
  label(goal,620,22,10.5,gold,1)
 }
 if(ttl>0)return
 if(settings.guide){
  const loc=destination(m)
  if(loc){
   const x=px(loc[0]),y=py(loc[1])-59
   if(x<10||x>630||y<35||y>340){
    const dx=x-320,dy=y-180,angle=Math.atan2(dy,dx)
    const k=Math.min(302/Math.abs(dx),124/Math.abs(dy))
    const u=320+dx*k,v=180+dy*k
    oval(u,v,10,10,navy,.84)
    const ray=(a,r)=>[u+r*cos(a),v+r*sin(a)]
    poly([...ray(angle,8),...ray(angle+2.35,7),u,v,...ray(angle-2.35,7)],gold)
   }
  }
  if(m==='town')doors.forEach(([x,y],i)=>{
   const d=Math.hypot(x-hero.x,y-hero.y)
   if(d<156&&d>=53&&py(y)>87){
    const n=['宿屋','武器屋','道具屋','教会','仕立屋','地図師'][i]
    const w=n.length*11+14
    rect(px(x)-w/2,py(y)-54,w,19,navy,.86);label(n,px(x),py(y)-44,11,cream,.5)
   }
  })
 }
 if(o){
  const w=o.title.length*13+54
  frame(320-w/2,313,w,31,false)
  rect(330-w/2,320,19,17,gold)
  label('Z',339-w/2,329,13,navy,.5,'en')
  label(o.title,360-w/2,329,13,cream)
  const x=clamp(px(o.x),16,624),y=clamp(Math.min(py(o.y)-(o.kind==='person'?63:36),Math.abs(o.x-hero.x)<34?py(hero.y)-66:300),47,285)+sin(time*5)*2
  poly([x-6,y-2,x+6,y-2,x,y+5],navy);poly([x-4,y-2,x+4,y-2,x,y+2],gold)
 }else if(settings.guide){
  const text=hero.seconds<65?'方向キー 移動　 Shift 走る　 Ｚ 調べる　 Ｍ 地図　 Ｘ メニュー':'Ｍ 地図　 Ｘ メニュー'
  label(text,622,340,11,cream,1,'ui',.97,3)
 }
}
function speech(){
 const [id,str]=dialog.lines[dialog.at],isPerson=id>=0
 let y=244
 if(mode==='talk'&&py(hero.y)>246&&dialog.lines!==firstLetters)y=17
 frame(20,y,600,100)
 if(isPerson)face(id,32,y+12,76)
 const x=isPerson?122:45
 label(isPerson?names[id]:'風の便り',x,y+20,14,gold,0,'story',1,0,1.2)
 rule(x,y+34,593-x)
 str.slice(0,Math.floor(dialog.reveal)).split('\n').forEach((s,i)=>label(s,x,y+52+i*23,14,cream))
 if(dialog.reveal>=str.length){
  const v=y+82+sin(time*5)*2
  poly([592,v-3,602,v-3,597,v+3],gold)
 }
 label('Ｚ',580,y+82,10,pale,.5)
}
function gauge(x,y,w,val,max,c){
 rect(x-1,y-1,w+2,7,0x474458);rect(x,y,w,5,0x020a21)
 const l=round(w*clamp(val/max))
 rect(x,y,l,5,c);rect(x,y,l,1,cream,.74);rect(x,y+4,l,1,navy,.4)
}
function vital(x,y,w){
 for(let i=0;i<2;i++){
  const yy=y+27*i,v=i?hero.mp:hero.hp,m=i?maxMP():maxHP(),c=i?0x6dbdff:v/m<.3?0xff735b:0x63ecc0
  label(i?'MP':'HP',x,yy,12,c,0,'en');label(v+' / '+m,x+w,yy,13,cream,1,'en')
  gauge(x,yy+9,w,v,m,c)
 }
}
function modal(title,x=142,y=62,w=356,h=230){
 frame(x,y,w,h);label(title,x+19,y+24,17,gold,0,'story',1,0,1)
 rule(x+16,y+42,w-32)
}
function subMenu(){
 modal('旅の支度',52,32,157,282)
 menuKeys.forEach((s,i)=>selectLine(63,96+i*28,135,s,choice===i))
 frame(218,32,370,282)
 face(0,236,51,94)
 label('リオ',348,61,21,cream,0,'story',1,0,3)
 label('Lv. '+hero.level,563,63,16,gold,1,'en')
 vital(348,94,213)
 rule(237,159,332)
 label('攻撃力  '+attack()+'　　 防御力  '+defense(),238,179,12.5,cream)
 label('次の Lv. まで  '+(need()-hero.xp),566,179,12.5,pale,1)
 label('武器',238,206,12,gold);label(stock[hero.weapon][0],287,206)
 label('防具',238,230,12,gold);label(stock[hero.armor][0],287,230)
 label(hero.gold+' G',562,224,20,gold,1,'en')
 rule(237,249,332);emblem(255,279,1)
 label(objective(),283,279,12,mint)
 footer()
}
function inventory(){
 const equip=mode==='gear',list=equip?gear:items
 modal(equip?'装　備':'道　具',72,26,496,288)
 face(0,92,86,80);label('リオ',132,181,15,cream,.5,'story')
 vital(93,209,82)
 list.forEach((n,i)=>{
  const a=stock[n],active=hero[a[4]]===n
  selectLine(198,95+i*25,352,a[0],i===choice,equip?(active?'装備中　':hero.bag[n]?'所持　':'未所持　')+(n<6?'攻撃 +':'防御 +')+a[3]:'× '+hero.bag[n],!hero.bag[n])
 })
 rule(93,266,452)
 label(stock[list[choice]][2],95,287,12,cream)
 footer(equip?'↑↓ 選ぶ　　 Ｚ 装備する　　 Ｘ 戻る':'↑↓ 選ぶ　　 Ｚ 使う　　 Ｘ 戻る')
}
function buying(){
 modal(where(hero.map)==='風見の谷'||seller===11?'行商人の荷車':where(hero.map),67,41,506,267)
 label(hero.gold+' G',551,65,17,gold,1,'en')
 face(seller,90,108,88);label(names[seller],134,217,12,cream,.5)
 trade.forEach((id,i)=>{
  selectLine(200,110+i*31,349,stock[id][0],choice===i,(id>=3?(hero.bag[id]?'所持　':''):'× '+hero.bag[id]+'　　')+stock[id][1]+' G',hero.gold<stock[id][1])
 })
 const n=trade[choice],p=stock[n]
 rule(89,244,459)
 label(p[2],91,265,12)
 if(n>2)label((n<6?'攻撃力':'防御力')+'　'+(n<6?attack():defense())+' → '+((n<6?attack():defense())-stock[hero[p[4]]][3]+p[3]),91,285,12,mint)
 footer('↑↓ 選ぶ　　 Ｚ １つ買う　　 Ｘ 店を出る')
}
function options(){
 modal('設　定')
 ;['音楽','効果音','文字の速さ','道案内','戻る'].forEach((s,i)=>{
  const v=i?settings.sound:settings.music,y=126+i*31
  selectLine(157,y,326,s,i===choice,i<2?v*10+'%':i===2?['ゆっくり','ふつう','一括表示'][settings.speed]:i===3?settings.guide?'表示':'非表示':'')
  if(i<2)for(let j=0;j<10;j++)rect(306+j*11,y-4,8,9,j<v?mint:0x445574)
 })
 footer('↑↓ 選ぶ　　 ← → 変更　　 Ｘ 戻る')
}
function records(){
 modal(mode==='save'?'セーブ':'ロード',92,33,456,273)
 for(let i=0;i<3;i++){
  const y=92+68*i,d=saveData(i)
  if(i===choice){rect(105,y-6,430,59,0x236574);dia(118,y+23,5)}
  if(d){
   face(0,132,y,44)
   label('0'+(i+1)+'　リオ　Lv. '+d.level+'　 '+where(d.map),191,y+10,12.5,gold)
   label(d.date+'　　'+d.gold+' G',191,y+33,11,pale)
  }else label('0'+(i+1)+'　　記録なし',145,y+23,13,i===choice?gold:pale)
 }
 footer()
}
function confirmBox(){
 const inn=mode==='inn',night=mode==='challenge'
 modal(night?'番外便　夜の渡し守':inn?'宿屋・麦の月':confirmKind==='title'?'タイトルへ戻る':confirmKind==='save'?'上書き保存':'冒険の再開',120,86,400,180)
 label(night?'桟橋で夜を待ち、星鯨の試練に挑みますか？':inn?'一晩 10 G で休みますか？　 所持金 '+hero.gold+' G':confirmKind==='save'?'記録 '+(slot+1)+' に上書きしますか？':'保存していない冒険の内容は失われます。',142,153,12.5)
 selectLine(145,195,350,night?'夜を待つ':inn?'泊まる':confirmKind==='load'?'読み込む':'はい',choice===0)
 selectLine(145,227,350,night?'今はやめておく':inn?'また今度':'いいえ',choice===1)
 footer()
}
function atlas(){
 const town=choice===0?hero.map!=='valley':hero.map==='valley',m=town?'town':'valley'
 frame(30,12,580,310)
 pic(m,43,25,426,284)
 const pts=town?[[0,'宿'],[1,'武器'],[2,'道具'],[3,'教会'],[4,'仕立屋'],[5,'地図師']].map(([i,s])=>[...doors[i],s]):[[240,235,'森の祠'],[1170,868,'桟橋'],[1350,219,'湖都'],[164,835,'郵便局'],[764,477,'橋']]
 const X=x=>43+x*426/1536,Y=y=>25+y*284/1024
 for(const [x,y,s] of pts)label(s,X(x),Y(y)-9,11.5,cream,.5,'ui',1,3)
 if((hero.map!=='valley')===town){
  const [x,y]=typeof hero.map==='number'?doors[hero.map]:[hero.x,hero.y]
  oval(X(x),Y(y),6,6,navy);oval(X(x),Y(y),4.5,4.5,mint)
 }
 const at=destination(m)
 if(at)routePin(X(at[0]),Y(at[1])+5)
 label(town?'湖都案内':'風見の谷',484,52,15,gold,0,'story')
 rule(486,73,104)
 oval(493,99,5,5,mint);label('現在地',508,99,12)
 dia(493,126,5);label('目的地',508,126,12)
 label('配達メモ',486,170,13,gold)
 objective().match(/.{1,8}/g).forEach((s,i)=>label(s,486,199+i*21,12))
 footer('← → 地図を切替　　 Ｘ 戻る')
}
function notebook(){
 modal('旅の手帳',56,29,528,280)
 const list=journal()
 list.forEach(([s],i)=>selectLine(77,98+i*29,485,s,choice===i))
 rule(79,214,480)
 label(list[choice][1],79,241,13,mint);label(list[choice][2],79,270,12,cream)
 footer(choice===3?'Ｚ 絵はがきを見る　　 Ｘ 戻る':'↑↓ 読む　　 Ｘ 戻る')
}
function album(){
 const k=Object.keys(postcards)[choice],open=hero.flags[k]
 modal('絵はがき帖',74,24,492,282)
 const places=['集配箱','みなも橋','町はずれのベンチ','洗濯物','天球儀']
 for(let i=0;i<5;i++)selectLine(91,97+i*34,168,places[i],i===choice,hero.flags[Object.keys(postcards)[i]]?'◆':'',!hero.flags[Object.keys(postcards)[i]])
 const name='card'+choice
 rect(277,80,267,207,0xfbeda9)
 if(open){
  const [source,x,y]=[['valley',14,666],['valley',551,338],['town',10,587],['town',1127,273],['rooms',649,837]][choice]
  if(!tex[name])sub(name,source,x,y,403,215)
  pic(name,284,87,253,128)
  postcards[k].split('\n').forEach((s,i)=>label(s,284,236+19*i,10,navy))
  emblem(503,274,.75)
 }else{
  label('まだ見つかっていない',410,170,13,navy,.5,'story')
  label(['谷の南西','谷の橋','露店の南','東の花壇','地図師の家'][choice],410,199,11,0x61392c,.5)
 }
 footer()
}
function echoUI(){
 const e=echo,listening=e.heard<e.seq.length||e.delay>0
 modal(e.key==='shrine'?'風の記憶':'湖の記憶',114,77,412,202)
 label(listening?e.fail?'もう一度、よく聴こう':'音の順を覚えよう':'聴いた順に矢印キーを押そう',320,145,14,cream,.5)
 for(let i=0;i<3;i++){
  const x=230+90*i,c=[mint,gold,0x91caff][i],lit=e.flash>0&&i===e.lit
  if(lit)glow(x,202,127,c,.9)
  dia(x,202,lit?31:24,c);dia(x,202,lit?28:22,lit?c:navy)
  label(['←','↑','→'][i],x,202,20,lit?navy:c,.5)
 }
 e.seq.forEach((n,i)=>{
  const x=320+(i-(e.seq.length-1)*.5)*36
  if(i<e.at||e.fail&&!listening)label(['←','↑','→'][n],x,252,15,i<e.at?mint:cream,.5)
  else dia(x,252,4,listening&&i<e.heard?gold:0x718492)
 })
 footer('Ｚ もう一度聴く　　 Ｘ 後にする')
}
function ui(){
 if(mode==='roam')hud()
 else if(mode==='talk')speech()
 else if(mode==='echo')echoUI()
 else if(['menu','map','book','album','save','load','bag','gear','settings','shop','inn','challenge','confirm'].includes(mode)){
  rect(0,0,W,H,0x020c21,.56)
  ;({menu:subMenu,map:atlas,book:notebook,album,save:records,load:records,bag:inventory,gear:inventory,settings:options,shop:buying,inn:confirmBox,challenge:confirmBox,confirm:confirmBox})[mode]()
 }
 if(ttl>0&&mode!=='battle'){
  rect(0,323,640,37,navy);label(toast,320,341,13,gold,.5)
 }
 if(fade)rect(0,0,640,360,0x060f21,clamp(1.2-Math.abs(fade.t*2/fade.len-1)*1.3))
}
