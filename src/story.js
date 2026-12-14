function objective(h=hero){
 const f=h.flags
 if(!f.shrine)return '北西の森の祠で音を聴く'
 if(!f.b2)return '東の橋で雷雲を晴らす'
 if(!f.pier)return '橋の南東、桟橋で音を聴く'
 if(h.map==='valley'&&!f.finish)return '北東の城門から湖都へ'
 if(!f.letter)return '北の教会でセナに手紙を渡す'
 if(!f.thread)return '東の仕立屋で鐘の組紐を探す'
 if(!f.pin)return '北東の武器屋で留め具を直す'
 if(!f.finish)return '教会でセナと朝の鐘を鳴らす'
 if(f.stars&&!f.b3)return h.map==='valley'?'南東の桟橋で星を待つ':'南門を出て谷の桟橋へ'
 if(!f.returned)return '南西の郵便局でナナに報告する'
 if(!f.stars)return '地図師の家で天球儀を調べる'
 return '配達完了　自由に旅を続けよう'
}
function journal(){
 const f=hero.flags
 return [
 ['第一便　鳴らない朝',objective(),f.finish?(f.b3?'星鯨に認められた。明日は空に手紙を届ける。':'鐘が鳴った。セナの返事を風にのせた。'):f.letter?'音をつなぐには、古い鐘の組紐が要る。':'旧市街から届いたセナ宛ての手紙。'],
 ['二つの音','森の祠　'+(f.shrine?'採取済み':'谷の北西')+'　　　湖の桟橋　'+(f.pier?'採取済み':'谷の南東'),'光った矢印を覚え、同じ順に鳴らす。'],
 ['小さな配達',f.lulu?'妹のルルに羽根を渡した。':f.feather?'広場の南西にいるルルに羽根を届ける。':'湖へ下る小道で、青い羽根を探そう。',f.coat?'仕立て直した上着を地図師に届けた。':f.parcel?'地図師の家へ仕立屋の包みを届ける。':'鐘の組紐を受け取ったら、もう一度仕立屋へ。'],
 [f.stars?'旅の記録　／　番外便「夜の渡し守」':'旅の記録','魔物　'+[0,1,2].filter(i=>f['b'+i]).length+' / 3　　　宝箱　'+['chest0','chest1','chest2','sewBox'].filter(k=>f[k]).length+' / 4','発見した絵はがき　'+['post','river','laundry','bench','star'].filter(k=>f[k]).length+' / 5'+(f.b3?'　　　星鯨の切手を獲得':'')]]
}
const firstLetters=[
 [1,'リオ！　ほら、集配箱の音を聞いてごらん。'],
 [0,'からっぽのはずだよ。今朝の便は、僕が……。'],
 [1,'ふふ。風が手紙を運んでくるのは、十年ぶりだね。'],
 [0,'「湖都エルネア、鐘守のセナへ」。\n局長、この消印……湖の底に沈んだ町のだ！'],
 [1,'あの日、最後の船を送ったのがセナのお父さんさ。\n以来、あの子は一度も朝の鐘を鳴らしていない。'],
 [0,'指でなぞると、封の中で何かが震えるよ。'],
 [1,'言いそびれたひと言が、風をつかまえたのさ。\n森と湖の音を重ねてごらん。声が戻ってくるよ。'],
 [0,'僕が届ける。今日から一人前の郵便士だもの。'],
 [1,'まず北西の森の祠へ。それから橋を渡って南東の桟橋。\n雷雲が力をためたら、身を守るんだよ。'],
 [-1,'セナ宛ての風便と、朝露の薬草を受け取った。\n方向キーで移動。近づいて Ｚ で調べる。Ｍ で地図。']]
function say(lines,done=()=>enter('roam')){
 enter('talk');dialog={lines,at:0,done,reveal:0};fx('page')
}
function words(id,...strings){say(strings.map(s=>[id,s]))}
function advance(){
 const d=dialog,full=d.lines[d.at][1].length
 if(d.reveal<full){d.reveal=full;return}
 if(++d.at<d.lines.length){d.reveal=0;fx('page')}
 else{dialog=null;d.done()}
}
function grant(id,n=1){hero.bag[id]+=n;fx('item')}
function explore(o){
 if(!o){notice('気になる人や物に近づいてみよう');return}
 const k=o.key,f=hero.flags
 if(o.kind==='person')talking=o.id
 if(k.startsWith('door')){const i=+k[4];travel(i,314,310,2);return}
 if(k.startsWith('chest')||k==='relic'&&hero.map===4){
  const id=k==='relic'?'sewBox':k
  if(f[id])return words(-1,'宝箱の底に、小さく「よい旅を」と彫られている。')
  f[id]=true
  const loot={chest0:7,chest1:5,chest2:1,sewBox:2}[id]
  grant(loot);words(-1,stock[loot][0]+' を手に入れた！'+(loot>2?'\nメニューの「装備」から身につけられる。':''));return
 }
 switch(k){
 case 'exit':
  if(hero.map==='town')travel('valley',1344,271,0)
  else {const [x,y]=doors[hero.map];travel('town',x,y+32,0)}
  break
 case 'home':case 'nana':
  if(f.finish&&!f.returned){
   f.returned=true;hero.gold+=30
   say([[0,'ただいま。あの鐘、ここまで聞こえた？'],[1,'うん。風車がね、ちょっと回るのをやめたんだ。\nあの子も聞きたかったんだろうね。'],[1,'おかえり、リオ。初めてのお給金だよ。'],[-1,'配達料 30 G を受け取った。\n明日の便まで、もう少し寄り道していこう。']])
  }else{
   hero.hp=maxHP();hero.mp=maxMP()
   words(1,f.b3?'星鯨の切手じゃないか！　あたしも一枚、持ってるよ。\nこれで明日からあんたも、空の郵便士だね。':f.returned?'明日は海を渡る便があるよ。……船酔いの薬、要るかい？':'顔を見せてくれて、ほっとしたよ。\n温かいスープを飲んでいきな。','すっかり元気になったね。さあ、いってらっしゃい。')
  }break
 case 'cat':{
  if(f.cat)return words(-1,'三毛猫は袋の上で丸くなっている。しっぽがぱたり。')
  f.cat=true;grant(2);words(-1,'ミャッ。\n三毛猫がころころと蜜りんごを転がしてよこした。');break
 }
 case 'shrine':case 'pier':
  if(k==='pier'&&f.stars&&!f.b3){
   say([[0,'地図にない星が、水の底から昇ってくる。'],[-1,'水の匂いが薄れ、桟橋を夜の風が満たした。\n星の郵便船に、腕前を認めてもらおう。']],()=>enter('challenge',1));break
  }
  if(k==='pier'&&f.b3)return words(0,'あの星は今夜、どこの窓を照らすのかな。')
  if(f[k])return words(0,k==='shrine'?'あの人の口笛が、まだ枝に残ってる。':'水の底にも、朝日は届くんだね。')
  say(k==='shrine'?[[0,'聖堂の跡だ。屋根がなくなって、木漏れ日が降ってる。'],[-1,'風が三つの石の穴を通り、短い節を吹いた。\n鳴った音を、同じ順にたどってみよう。']]:[[0,'桟橋の下で、古い屋根の風見鶏がきらっと光った。'],[-1,'水面に、三色の波紋が広がる。\n森より少し長い旋律だ。同じ順に鳴らしてみよう。']],()=>echoStart(k));break
 case 'city':
  if(!f.pier||!f.shrine||!f.b2)return words(7,'その封はまだ冷たいな。森と湖の音はそろったか？',objective()+'。地図も活用するといい。')
  travel('town',754,922,2,!f.arrived);break
 case 'merchant':say([[11,'風車の丘はいい商売になるよ。何しろ帽子が飛ぶ！'],[11,'今日は薬もあるよ。橋の向こうは魔物の巣だからね。']],()=>shop(11));break
 case 'pierBoy':words(3,f.lulu?'妹の帽子、見たかい？　青い羽根がよく似合うだろ。':'大きな鳥がばさっと飛んで、妹の帽子の羽根が……。','この先、桟橋へ下りる小道の花の中、見てみてよ。');break
 case 'gate':words(7,'ここは湖都エルネアの南門だ。門の前で Ｚ を押すといい。','向こうの噴水はかつての広場と同じ形をしている。\n水の底に置いてきたものが多すぎたからな。');break
 case 'feather':
  if(f.feather)return words(-1,'柔らかな草が風にそよいでいる。')
  f.feather=true;fx('item');words(0,'青い羽根に「ルル」って刺繍がある。\n街で持ち主を探そう。');break
 case 'petals':
  if(f.herb)return words(0,'また咲くように、つぼみはそっと残しておこう。')
  f.herb=true;grant(0,2);words(-1,'薬草を２枚、摘み取った。');break
 case 'stone':words(-1,'北西　風聴きの祠　　　東　みなも橋・エルネア\n南　風車郵便局');break
 case 'ed':words(7,f.finish?'十年も磨いておいた甲冑だ。ようやく祝祭で着られるぞ。':'教会なら、噴水を回って北の階段を上がるんだ。','青い屋根は武器屋、緑のひさしは道具屋。\n赤い屋根でジョッキの看板があれば、そこが宿屋だ。');break
 case 'lulu':
  if(f.feather&&!f.lulu){
   f.lulu=true;hero.gold+=20
   say([[10,'わあっ！　わたしの羽根！　お兄ちゃんが見つけたの？'],[0,'お兄ちゃんが教えてくれたよ。花の中で、かくれんぼしてた。'],[10,'ありがとう、郵便屋さん。これ、わたしのへそくり！'],[-1,'小さな配達「青い羽根」を完了。20 G を受け取った。']])
  }else words(10,f.lulu?'ねえ見て！　風が吹くと、帽子が鳥みたいに飛ぶの。':'わたしの青い羽根、湖のほうまで飛んでっちゃった。\n拾ったらわたしに届けてね。')
  break
 case 'boy':words(3,'噴水の魚、夜になると水の階段をのぼるんだ。','うそじゃないよ。次の満月に、ここで待ち合わせよう！');break
 case 'market':say([[11,'さあ、蜜りんごだ！　ひと口かじれば舟酔いも忘れるよ。']],()=>shop(11));break
 case 'reader':words(8,'北の山を見てごらん。あそこには昔、海があった。','地図を描くときはね、いちばん最初に\n変わってほしくない場所を描くんだ。');break
 case 'flowers':words(6,'花を替えに来たの。今日は白い風見草。\nこの町で、帰りを待つ人のための花よ。');break
 case 'mason':words(5,'城門の一番下の石にだけ、貝殻が混ざってる。\n昔の町からみんなで運んだ、最初の一つさ。');break
 case 'baker':words(4,'うちのパンはちょっとしょっぱいよ。\n船乗りが旅先で海を恋しがらないようにね！');break
 case 'well':
  if(!f.wish){f.wish=true;grant(1);words(-1,'噴水の縁に古い文字が刻まれている。\n「旅する人よ、渇く前に飲みなさい」','水しぶきの中で 星砂の小瓶 を見つけた。')}
  else words(-1,f.finish?'水の底で小さな鐘が震え、虹がかかっている。':'水面に、鳴らない鐘楼が映っている。')
  break
 case 'apple':shop(11);break
 case 'linen':words(-1,'湖の水で染めた藍色の布。端に波の模様が刺してある。');break
 case 'host':resident(hero.map);break
 case 'relic':
  if(hero.map===5){
   if(f.finish&&!f.stars){
    f.star=true;f.stars=true;fx('bell')
    return say([[8,'そこ。地図にない星が動いているだろう？'],[8,'正体は星鯨。島から島へ手紙を運ぶ、空の郵便船だ。\n朝の鐘が、航路の目印になったんだな。'],[0,'セナのお父さんの便りも、あの子が運んできたのかな。'],[8,'谷の桟橋で夜を待ってごらん。姿を見せるのは夜だけ。\n強敵だぞ。装備と薬の用意をしていきなさい。'],[-1,'番外便「夜の渡し守」が手帳に加わった。\n天球儀の絵はがきを手に入れた。']])
   }
   return postcard('star')
  }
  words(-1,['薪がぱちりと鳴った。焼いたりんごの甘い匂いがする。','燃える石炭の横で、猫の足あとが煤に残っている。','小瓶のラベルはすべて点字でも書かれている。','色ガラスの下半分に、小さな家々と魚が描かれている。'][hero.map]);break
 default:postcard(k)
 }
}
const postcards={post:'朱い集配箱。いちばん下の傷は、僕が背伸びして\n最初の手紙を入れたときのものだ。',river:'橋の継ぎ目に、二人の小さな手形。\n片方の名前は、セナ。',bench:'「お父さんの船が、ここからなら見える」\nベンチの裏に、子どもの字。',laundry:'白いシャツが風をはらんで、小さな帆船の一団になった。',star:'星図にない星が一点、湖の上に打ってある。\n日付は明日の夜だ。'}
function postcard(k){
 const f=hero.flags,notes=postcards[k]
 if(!f[k]){f[k]=true;fx('item');words(-1,'絵はがきを手帳にはさんだ。\n'+notes)}
 else words(-1,notes)
}
function resident(m){
 const f=hero.flags
 switch(m){
 case 0:say([[4,'ようこそ、麦の月へ。窓際のベッドが空いてるよ。\n朝食は焼きたてのパンと、あまい湖苺のジャム！']],()=>enter('inn'));break
 case 1:
  if(f.thread&&!f.pin){
   f.pin=true;fx('bell')
   say([[5,'その組紐……おれが見習いの頃に作った留め具だ。'],[5,'あの日、親方は言ったよ。「下手くそでもいい。\n明日、直せるところにいろ」って。'],[0,'今なら、直せますか？'],[5,'おう。今日は師匠の分まで、しっかり。'],[-1,'鐘の組紐に新しい留め具がついた。教会へ戻ろう。']])
  }else say([[5,'青い炉へようこそ。装備は鞄にしまっておくと重いだけだぞ。']],()=>shop(5));break
 case 2:say([[6,'いらっしゃい。薬を包む紙にね、小さな詩を書いてるの。\n苦くても、ちょっと笑えるように。']],()=>shop(6));break
 case 3:
  if(!f.letter){
   f.letter=true;fx('bell')
   say([[2,'ごめんなさい。朝の鐘なら、もう鳴らしていないの。'],[0,'配達です。十年分、遅れてしまったけれど。'],[2,'この折り方、父さん……？　端がいつも少しだけ曲がるの。'],[-1,'封を切ると、森の口笛と桟橋の波音が重なった。'],[2,'「セナ。あの朝、最後まで鐘を鳴らしてくれて」……\nここで途切れてる。'],[2,'わたしが鳴らすと、みんな船に乗って行ってしまう。\n父さんだって……。だから、組紐を外したの。'],[0,'続きを聞こう。今度は、帰ってくるために鳴らそうよ。'],[2,'……うん。広場の東、花のアーチの家にイリさんがいる。\n古い組紐を預けたの。取ってきてくれる？']])
  }else if(!f.pin)words(2,f.thread?'留め具は教会の右隣、青い屋根の鍛冶屋さんに頼んでね。':'仕立屋のイリさんの家は、東の赤い屋根の北側よ。')
  else if(!f.finish)say([[0,'直りました。町のみんながつないでくれたよ。'],[2,'手が、震えてる。リオ、一緒に引いてくれる？'],[0,'うん。せえのっ！']],()=>{f.finish=true;enter('finale');song('opening');fx('bell')})
  else words(2,'この音が届いた先から、次の手紙が来るのね。\n今度はわたしが、誰かの帰りを待ってる。')
  break
 case 4:
  if(f.letter&&!f.thread){
   f.thread=true;fx('item')
   say([[9,'セナが、もう一度鐘を？　待ってた。ずっと。'],[9,'ほら、家ごとに糸を一本ずつ持ち寄ったの。\n魚屋さんだけ釣り糸をくれてね、編むのに苦労したわ。'],[0,'あれ。先っぽの金具が割れてる。'],[9,'北の鍛冶屋に持っていって。あの人の最初の仕事なの。'],[-1,'七色の組紐を受け取った。']])
  }else if(f.thread&&!f.parcel){
   f.parcel=true;words(9,'下の家の地図師さんに、この上着をお願い。\n星を見てばかりで、受け取りに来ないんだもの。')
  }else words(9,f.coat?'今日も先生は星空とにらめっこかしら。':'祭りの服、みんな少しずつ大きく直しているの。\nこの十年、誰も祭りを諦めなかったから。')
  break
 case 5:
  if(f.parcel&&!f.coat){
   f.coat=true;grant(8)
   say([[8,'おお、儂の上着。これで星の夜も寒くない。'],[8,'旅の君には、こちらが役に立つだろう。'],[-1,'小さな配達「星待ちの上着」を完了。白波の胸当てを得た！']])
  }else words(8,'望遠鏡を湖に向けてみたら、星がひとつ多かった。','明日の夜、この街の真上に空の島が通る。\n郵便士どの、空を渡る支度はあるかね？')
 }
}
