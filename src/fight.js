const orders=['攻撃','魔法','防御','道具','逃走']
function startBattle(i){
 held.clear();fx('hit')
 transition(()=>{
  battle={...creatures[i],id:i,total:creatures[i].hp,turn:1,phase:'intro',t:0,sub:'',bonus:0,dmg:0}
  enter('battle');song(i===3?'night':'battle')
 },i===3?1.35:.54)
}
function phase(p){battle.phase=p;battle.t=0}
function battleKey(k,dir){
 const b=battle,p=b.phase
 if(p==='won'||p==='lost'||p==='fled'){
  if(k==='ok'&&b.t>.4)transition(()=>{
   if(p==='lost'){
    Object.assign(hero,{x:161,y:849,hp:maxHP(),mp:maxMP(),dir:3})
    words(1,'危ないところだったね。配達鞄は無事だよ。\nしっかり休んだら、もう一度行っておいで。')
   }else if(p==='fled'){
    const [x,y]=[[285,449],[1025,548],[629,469],[1180,868]][b.id]
    Object.assign(hero,{x,y});enter('roam');notice('うまく距離を取った。準備を整えよう')
   }else if(b.id===3){
    say([[-1,'星鯨が身をひるがえすと、空一面の星が音を立てた。'],[0,'……風車が止まってる。ナナも聴いてるんだ。'],[-1,'赤い襟巻きに、小さな切手が一枚。\n消印には「明日」とだけ書いてある。'],[-1,'番外便「夜の渡し守」　完了\n星鯨の切手を手に入れた！']])
   }else if(b.id===2)words(0,'雲がほどけて、小さな鈴の音がした……。\n橋の向こうの分かれ道を、右下へ進もう。')
   else enter('roam')
   battle=null;playTheme()
  })
  return
 }
 if(p==='intro'){if(k==='ok')phase('command');return}
 if(p!=='command')return
 if(dir>=0){
  if(b.sub)select(b.sub==='magic'?2:3,dir===1||dir===2?-1:1)
  else{
   const order=[0,2,4,1,3]
   if(dir%2===0)choice=order[(order.indexOf(choice)+(dir===0?1:4))%5]
   else choice=(choice+(dir===3?1:4))%5
   fx('move');ttl=0
  }
  return
 }
 if(k==='no'&&b.sub){choice=b.sub==='magic'?1:3;b.sub='';ttl=0;fx('back');return}
 if(k!=='ok')return
 const hurt=d=>{b.dmg=d;b.hp=Math.max(0,b.hp-d);b.bonus=0}
 b.guard=false
 if(b.sub==='bag'){
  if(!useItem(choice))return
  b.message=stock[choice][0]+' を使った！';b.dmg=0;phase('heal')
 }else if(b.sub==='magic'){
  const cost=choice?4:3
  if(hero.mp<cost||choice&&hero.hp===maxHP()){fx('fail');notice(hero.mp<cost?'MP が足りない':'HP は満タンだ');return}
  hero.mp-=cost;fx('magic')
  if(choice){
   b.dmg=Math.min(maxHP()-hero.hp,24);hero.hp+=b.dmg
   b.message='そよぎの詩で HP が '+b.dmg+' 回復した！';phase('heal')
  }else{
   hurt(14+hero.level*4+b.bonus);b.message='風の魔法　翠のつばさ！';phase('magic')
  }
 }else if(choice===1||choice===3){b.sub=choice===1?'magic':'bag';choice=0;fx('ok');return}
 else if(choice===4){fx('wind');phase('fled')}
 else if(choice===2){b.guard=true;b.bonus=8;b.message='身を守り、次の一撃に力を込めた！';phase('guard');fx('guard')}
 else{hurt(attack()+b.bonus+(b.turn%3));b.message='リオの攻撃！';phase('strike');fx('slash')}
 b.sub='';ttl=0;choice=0
}
function victory(){
 const b=battle,h=hero
 phase('won');song('win');h.flags['b'+b.id]=true
 h.gold+=b.coin;h.xp+=b.xp;h.bag[0]++
 if(h.xp>=need()){h.xp-=need();h.level++;h.hp=maxHP();h.mp=maxMP();b.leveled=true;fx('item')}
}
function battleUpdate(dt){
 const b=battle;b.t+=dt
 if(b.phase==='intro'&&b.t>1.1)phase('command')
 else if(['strike','heal','magic','guard'].includes(b.phase)&&b.t>(b.phase==='magic'?1.25:.83)){
  if(!b.hp){phase('dissolve');fx('wind');return}
  const big=b.turn%3===0
  const amount=Math.max(1,b.power*(big?2:1)-defense()+b.turn%2)
  b.dmg=b.guard?Math.ceil(amount*.23):amount
  b.message=b.name+' の'+(big?b.move:'攻撃')+'！　'+b.dmg+' のダメージ'
  phase('enemy')
 }else if(b.phase==='enemy'){
  if(b.t>=.31&&!b.hit){b.hit=true;fx('hit');hero.hp=Math.max(0,hero.hp-b.dmg)}
  if(b.t>1.16){
   if(!hero.hp){phase('lost');song('opening')}
   else{b.hit=false;b.turn++;phase('command')}
  }
 }else if(b.phase==='dissolve'&&b.t>.75)victory()
}
function battleArt(){
 const b=battle,t=b.t,p=b.phase,dy=p==='enemy'&&t>.3&&t<.61?sin(t*125)*4:0
 pic(b.id===3?'night':'battle',-5,-5+dy,W+10,H+10)
 drift(44,1.7,true);pic('shade',0,0,W,H)
 const mx=320+(p==='strike'?sin(t*66)*7*(1-clamp(t*2)):0),dissolve=p==='dissolve'?clamp(t/.75):0
 const leap=p==='enemy'?sin(clamp(t/.58)*PI):0
 const size=b.size*(1+.14*leap)*(p==='intro'?.76+.24*ease(t/.4):1)
 const my=242+sin(time*3)*3-14*leap
 if(p!=='won'){
  oval(mx,231,size*.39,size*.063,0x241c34,.35*(1-dissolve))
  if(b.id===3){glow(mx,my-92,size*2,0x63b5ff,.45+.09*sin(time*4));for(let i=0;i<26;i++)spark(rng(i)*640,30+182*rng(i+1),clamp(cos(i+time*3))*4,mint)}
  if(b.turn%3===0)glow(mx,my-size*.41,size*1.8,0xff6235,.5+.16*sin(time*7))
  pic(b.id===3?'whale':'enemy'+b.id,mx,my,size*(b.id===3?tex.whale.width/tex.whale.height:1.133),size,1-dissolve,.5,1)
  if((p==='strike'||p==='magic')&&t<.48)pic(b.id===3?'whale':'enemy'+b.id,mx,my,size*(b.id===3?tex.whale.width/tex.whale.height:1.133),size,Math.abs(sin(t*17)),.5,1,0,0xffccb0,true)
  if(dissolve)for(let i=0;i<58;i++)spark(mx+(rng(i)-.5)*size,my-size*rng(i+35)-80*dissolve,5,cream,1-dissolve)
  frame(219,11,202,44,false,.91)
  label(b.name,320,27,14,cream,.5,'story',1,0,2);gauge(237,40,166,b.hp,b.total,0xf4986d)
  if(p==='command'&&b.turn%3===0)label('大技の気配　防御の好機！',320,69,12,gold,.5,'ui',1,3)
 }
 if(p==='strike'){
  const q=clamp(t*3),x=mx+115-q*230,y=66+q*157
  if(q<1){poly([x,y,x+135*q,y-109*q,x+23,y-6,x-14,y+10],0xfff9d6);glow(x,y,135,0xffde77,.92)}
 }
 if(p==='magic'||p==='heal'){
  const v=sin(clamp(t/1.2)*PI),cy=p==='magic'?163:277
  glow(mx,cy,320,0x4effcf,v*.8)
  for(let i=0;i<5;i++){
   const angle=i*PI*.4+t*8
   const trail=[]
   for(let j=0;j<20;j++)trail.push(mx+cos(angle-j*.06)*(44+74*v-j),cy+sin(angle-j*.06)*(49+j))
   line(trail,i%2?mint:cream,2,v)
   spark(trail[0],trail[1],10,mint,v)
  }
 }
 if(p==='guard'){glow(320,244,244,0x57cdff,.87);pen().circle(320,246,62+t*29).stroke({width:2,color:mint,alpha:1-t})}
 if(p==='strike'||p==='magic'||p==='enemy'&&t>.31){
  const u=p==='enemy'?t-.31:t
  if(p==='enemy')rect(0,0,W,H,0xff4040,.25*(1-clamp(u*4)))
  const color=p==='enemy'?red:cream
  label(b.dmg,p==='enemy'?486:398,(p==='enemy'?236:132)-30*Math.abs(sin(clamp(u*1.5)*PI)),29,color,.5,'en',clamp(2-u*1.9),5)
 }
 if(['won','lost','fled'].includes(p)){
  rect(0,0,W,H,navy,.38)
  const won=p==='won'
  if(won){glow(320,120,480,0xffc759,.36);drift(105,2,true)}
  frame(135,98,370,156)
  label(won?'勝　利':p==='lost'?'力尽きた……':'風にまぎれて逃げ出した',320,132,24,gold,.5,'story',1,2)
  rule(160,156,320)
  label(won?'経験値 '+b.xp+'　　'+b.coin+' G　　朝露の薬草 × 1':p==='lost'?'ナナの待つ郵便局へ戻ろう':'無事に逃げ切った！',320,180,14,cream,.5)
  if(b.leveled)label('レベル '+hero.level+' に上がった！　HP・MP 全回復',320,208,13,mint,.5)
  label('Ｚ　次へ',467,234,11,gold,1);return
 }
 frame(12,249,616,99)
 face(0,24,263,71)
 label('リオ',108,269,14,cream,0,'story');label('Lv. '+hero.level,209,269,12,gold,1,'en')
 vital(108,291,103)
 if(p==='command'){
  const list=b.sub==='magic'?['翠のつばさ　3 MP','そよぎの詩　4 MP']:b.sub==='bag'?items.map(i=>stock[i][0]+' ×'+hero.bag[i]):orders
  list.forEach((s,i)=>{
   const w=b.sub?180:109
   selectLine(233+i%2*(w+5),271+25*Math.floor(i/2),w,s,choice===i)
  })
  if(!b.sub){
   const lines=[b.bonus?'強化中　+8':'一撃を放つ','攻撃と回復','軽減 ＋ 反撃強化','回復の品を使う','確実に逃げる']
   label('第 '+b.turn+' ターン',538,276,14,gold,.5,'story')
   label(lines[choice],539,304,11,mint,.5)
   label('Ｚ 決定',539,326,10,pale,.5)
  }else label(b.sub==='magic'?(choice?'HP を 24 回復':'風で攻撃する'):'Ｘ　戻る',241,323,11,mint)
  if(ttl>0){rect(229,316,380,24,navy);label(toast,239,328,12,gold)}
 }else label(p==='intro'?b.name+' が立ちはだかった！':b.message||'',244,297,14,cream)
}
