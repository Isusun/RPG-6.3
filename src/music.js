// Eight pulses per bar. Notes are semitone offsets from middle C.
// Slurs are expressed as rests within a melodic line. A trailing dot is silence.
const chords={C:[-12,0,4,7,14],G:[-17,-1,2,7,11],a:[-15,0,4,9,12],F:[-19,0,5,9,12],e:[-20,-1,4,7,11],d:[-22,0,5,9,14],B:[-14,-2,2,5,10],E:[-20,-1,4,8,14],D:[-22,2,6,9,14]}
const scores={
 title:[82,'CFaGCFdGaeeFGdGC',[
 '7..c.e.g','h..ge.c.','g.e..c9.','b.....57','c..eb.c.','9...5.79','a..952..','7....b..',
 'e..g.l.j','g..e..b.','7.b.e.g.','h...g.ec','e...d..b','9.5..79.','b.d.g..j','j..gc...']],
 opening:[69,'aFeadFGG',[
 'e...c..9','7.....5.','4...7..b','c.....e.','h..e.d.c','9....75.','7..bd...','b.......']],
 valley:[111,'CGeaFdGGCGeaFdGC',[
 '7.ce.g.e','d..b7..9','b.eg.e.b','c.9...79','c.9.5.79','a..95..2','7.79b.d.','b...7.79',
 'c.e.g..j','j.g.d.b.','e.gb..eg','l.j.ge.c','h.gec.9.','a..9c.52','7.9bd..b','c...7...']],
 town:[96,'FCGCdaGCFGeaFdGC',[
 '9..c9.5.','7.e.g.e.','d.b.7.9b','c...4.7.','5.9c.a.9','7.9ec.9.','b.d.g.db','c...7.79',
 'c..eh.ge','d..bg..d','e.g..be.','l..jg.e.','h.gec.9.','5.9c..95','7.9bd..b','c.......']],
 battle:[146,'aaFEaBdEaaFGdFEa',[
 '9.9ce.97','9.e.g.el','h.gec.9c','b.8.b.eg','l.jle.cl','m.h.d.a.','h.he.d.c','b.8.48be',
 '9ce.9ce.','l.j.g.e.','h.gec.95','7bd.g.jd','h.d.a.5a','chc.h.9c','be8eb.8b','9...9.79']],
 night:[106,'aFCGdaEEaFeGdFEa',[
 'e...g.el','h.e..c9.','g...e..c','d..bg..j','h.a.d.ch','e.c..97.','8.b.e.b.','k..b8...',
 'l.jle..c','h.e..c9.','g.e..b.7','d.b.7..b','h.d.a.5a','c.5.9.ce','e.b.8.b.','9.......']],
 win:[124,'CFGCC',['7.7.7.ce','h...e.h.','j.g.djgb','o.......','........']]
}
const audioEngine=(()=>{
 let ac,bus,music,sfx,echo,noise,now=0,index=0,track='title',waves=[],meter
 const freq=n=>261.625565*2**(n/12)
 function setup(context){
  ac=context;bus=ac.createDynamicsCompressor();bus.threshold.value=-13;bus.ratio.value=5;bus.connect(ac.destination)
  music=ac.createGain();sfx=ac.createGain();echo=ac.createDelay()
  echo.delayTime.value=.276
  let tail=ac.createGain();tail.gain.value=.17;echo.connect(tail);tail.connect(bus);tail.connect(echo)
  music.connect(bus);music.connect(echo);sfx.connect(bus)
  waves=[[0,1,.29,.08,.16,.02,.04],[0,1,.12,.04,.03],[0,1,.35,.34,.18,.16,.07,.05],[0,1,.015,.26,.02,.075,.055,.04,.02]].map(a=>ac.createPeriodicWave(new Float32Array(a.length),new Float32Array(a)))
  noise=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  levels();now=ac.currentTime+.045;index=0
 }
 function levels(){if(ac){music.gain.value=settings.music*.052;sfx.gain.value=settings.sound*.065}}
 function tone(n,t,len,vol,wave=0,dest=music,bend=0,attack=.014){
  const osc=ac.createOscillator(),env=ac.createGain()
  osc.setPeriodicWave(waves[wave]);osc.frequency.value=freq(n)
  if(bend){osc.frequency.setValueAtTime(freq(n),t);osc.frequency.exponentialRampToValueAtTime(freq(n+bend),t+len*.85)}
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(vol,t+attack)
  if(dest===music&&len>.32){
   // Sustain the bow or reed until the next note, leave room for a soft release.
   env.gain.exponentialRampToValueAtTime(vol*(wave===3?.19:.5),t+len*(wave===3?.32:.55))
  }
  env.gain.exponentialRampToValueAtTime(.0001,t+len+.03)
  osc.connect(env);env.connect(dest);osc.start(t);osc.stop(t+len+.055)
 }
 function brush(t,vol,d,cut,dest=music){
  let n=ac.createBufferSource(),env=ac.createGain(),filter=ac.createBiquadFilter()
  n.buffer=noise;filter.type='bandpass';filter.frequency.value=cut;filter.Q.value=.62
  env.gain.setValueAtTime(vol,t);env.gain.exponentialRampToValueAtTime(.0001,t+d)
  n.connect(filter);filter.connect(env);env.connect(dest);n.start(t);n.stop(t+d)
 }
 function playStep(id,i,t){
  const [bpm,sequence,lead]=scores[id],u=30/bpm,j=i%8,bar=Math.floor(i/8)%sequence.length
  if(id==='win'&&i>=sequence.length*8)return
  let c=chords[sequence[bar]],n=lead[bar][j]
  const fast=id==='battle'||id==='win',calm=id==='title'||id==='opening',waltz=id==='town'
  if(n&&n!=='.'){
   let key=parseInt(n,36),gap=1
   while(gap+j<8&&lead[bar][j+gap]==='.')gap++
   tone(key,t,u*(gap+.6),.135,fast?2:calm?1:0,music,0,calm?.032:.009)
   if(calm||id==='night'||id==='win')tone(key+12,t,u*(gap+1.6),.046,3)
   if(fast&&j%2===0)tone(key-12,t,u*1.8,.08,2)
  }
  if(j===0||j===4||fast&&j%2===0){
   tone(c[0]+(j===4&&waltz?7:0),t,u*(fast?2.35:4.6),.108,0)
   tone(c[0]-12,t,u*3,.08,1)
  }
  if(j===0||waltz&&j%4===2)for(let k of [1,2,3])tone(c[k],t,u*(waltz?1.9:9),.031,1,music,0,waltz?.01:.16)
  if(!waltz||j%2===1)tone(c[[1,2,3,4,2,3,4,3][j]],t,u*(calm?3.9:1.72),.082,3)
  if(id==='night'&&j%2===1)tone(c[1+(j%3)]+12,t,u*4.5,.058,3)
  if(!calm){
   if(j%4===0||fast&&j===3)tone(-20,t,.22,.2,1,music,-17,.003)
   if(j%4===2)brush(t,fast?.13:.053,.18,1550)
   if(j%2===1||fast)brush(t,.04,.065,7600)
  }
  return u
 }
 function pump(){
  if(!ac||ac.state!=='running')return
  if(now<ac.currentTime)now=ac.currentTime+.008
  while(now<ac.currentTime+.14){playStep(track,index++,now);now+=30/scores[track][0]}
 }
 function unlock(){
  if(!ac){if(!window.AudioContext)return;setup(new AudioContext());setInterval(pump,45)}
  if(ac.state==='suspended')ac.resume().then(pump)
  pump()
 }
 function song(id){if(id!==track){track=id;index=0;if(ac)now=ac.currentTime+.05}}
 function fx(id){
  if(!ac)return
  const t=ac.currentTime+.008
  if(['low','middle','high'].includes(id)){
   const n={low:0,middle:7,high:12}[id]
   tone(n,t,1.05,.27,1,sfx);tone(n+12,t,.7,.094,3,sfx);return
  }
  const arps={move:[14],ok:[12,19],back:[12,5],item:[7,12,16,19,24],magic:[0,4,7,11,14,19,24],bell:[7,19,23,26],door:[-5,2],page:[9,14],guard:[-2,5,10],fail:[-3,-8],rest:[0,4,7,12,16,19],chirp:[22,26,24]}
  if(id in arps)arps[id].forEach((n,i)=>tone(n,t+i*(id==='bell'?.08:id==='rest'?.14:.048),id==='bell'?3:id==='move'?.115:id==='rest'?.85:.38,id==='move'?.076:.14,id==='bell'?1:3,sfx))
  else if(id==='slash'){brush(t,.38,.22,3200,sfx);tone(10,t,.18,.2,2,sfx,-26)}
  else if(id==='hit'){brush(t,.37,.3,520,sfx);tone(-10,t,.24,.23,0,sfx,-16)}
  else if(id==='wind')brush(t,.21,.48,1050,sfx)
 }
 return {unlock,levels,song,fx,get track(){return track},get ctx(){return ac},
  async audition(){
   const old=[ac,bus,music,sfx,echo,noise,now,index,waves]
   const c=new OfflineAudioContext(1,22050*26,22050);setup(c)
   Object.keys(scores).forEach((key,n)=>{for(let i=0;i*30/scores[key][0]<2.8;i++)playStep(key,i,n*3+i*30/scores[key][0])})
   ;['ok','back','item','slash','hit','magic','low','middle','high'].forEach((id,i)=>{c.suspend(21+i*.5).then(()=>{fx(id);c.resume()})})
   const result=await c.startRendering()
   ;[ac,bus,music,sfx,echo,noise,now,index,waves]=old
   return result
  }}
})()
const fx=audioEngine.fx,song=audioEngine.song
