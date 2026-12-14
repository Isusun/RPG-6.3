// Map rendering stays in the same coordinate space as the collision survey.
const frac=x=>x-Math.floor(x),rng=i=>frac(sin(i*113.173+9.62)*57231.37)
let lens={x:0,y:0,z:1}
const px=x=>round((x-lens.x)*lens.z),py=y=>round((y-lens.y)*lens.z)
function look(map,x,y,z){
 let t=tex[map]
 lens.z=z
 const offset=(a,len,extent)=>extent*z<len?(extent-len/z)*.5:clamp(a-len/z*.5,0,extent-len/z)
 lens.x=offset(x,W,t.width);lens.y=offset(y,H,t.height)
 pic(map,px(0),py(0),round(t.width*z),round(t.height*z))
}
function steam(x,y){
 for(let i=0;i<7;i++){
  const f=frac(time*.21+i/7)
  const X=px(x+f*f*50+6*sin(f*10+time)*f),Y=py(y-84*f)
  const s=lens.z*(5+f*11)
  oval(X,Y,s,s*.73,0xfff9ef,.52*(1-f))
  oval(X-s*.45,Y+s*.35,s*.83,s*.68,0xf9e8dd,.26*(1-f))
 }
}
function river(x,y,w,h,n,fall=0){
 for(let i=0;i<n;i++){
  const a=rng(i+12),b=rng(i+31),u=frac(b+time*(fall||.033))
  let X=px(x+w*a+sin(time*2+i)*(fall?1:5)),Y=py(y+u*h)
  if(X<0||X>650||Y<0||Y>365)continue
  const power=clamp(.42+.54*sin(4*time+a*33))*sin(u*PI)
  if(fall)rect(X,Y,lens.z*1.5,(5+b*12)*lens.z,0xc4ffff,power*.8)
  else rect(X,Y,(1+9*b)*lens.z,lens.z*1.3,0xe5fffb,power)
  if(i%5===0)spark(X,Y,5*power*lens.z,cream,power)
 }
}
function butterfly(x,y,id){
 const X=px(x+30*cos(id+time*.86)),Y=py(y+14*sin(id+time*1.48)+2*sin(time*6))
 const n=(1+Math.abs(cos(time*12+id))*3)*lens.z
 for(let s of [-1,1]){
  oval(X+n/2*s,Y-2,n*.72,n,0x5d3152,.9)
  oval(X+n/2*s,Y-2,n*.57,n*.8,id%2?0xffbf49:0xf6fff9)
  oval(X+n/3*s,Y+1,n*.5,n*.55,id%2?0xff7929:0x8bdeff)
 }
}
// Procedural windblown stems set along the edges of the painted paths.
function verge(){
 const z=lens.z
 for(const [x,y,redFlower] of [[336,644,1],[290,589,0],[260,779,0],[359,712,1],[360,443,1],[438,480,0],[544,492,1],[660,430,0],[923,464,0],[1076,420,1],[1115,557,0],[1170,688,0],[1234,677,1],[1318,747,0],[1216,276,0]]){
  const X=px(x),Y=py(y)
  if(X<-16||X>656||Y<-16||Y>390)continue
  for(let i=0;i<7;i++){
   const ex=X+round((i-3)*4*z),ey=Y+round(sin(i*4+x)*5*z)
   const bend=round((sin(time*2.7+x+i*.35)+1)*1.45*z),height=round((5+rng(x+i)*7)*z)
   const sx=ex+bend,sy=ey-height
   rect(ex,ey-height*.48,z,height*.5,0x6f882c,.85)
   rect(ex+bend*.45,sy+height*.25,z,height*.34,0x89a33c,.85)
   rect(sx,sy,z,height*.33,0xaece53,.85)
   rect(ex-2*z,ey-3*z,2*z,z,0xd1d84c,.86)
   if(i%2){
    rect(sx-2*z,sy-z,5*z,3*z,redFlower?0xb83814:0xe8b66b)
    rect(sx-2*z,sy-2*z,4*z,3*z,redFlower?0xff5132:0xfffbe0)
    rect(sx-z,sy-3*z,2*z,2*z,redFlower?0xff9453:0xffffff)
    rect(sx,sy-1*z,2*z,2*z,0xffd158)
   }
  }
 }
}
function drift(n,wind=1,petals=false){
 for(let i=0;i<n;i++){
  const a=rng(i+300),b=rng(i+40),f=frac(rng(i)+time*(.011+a*.026)*wind)
  const x=round(700*f-30),y=round(400*b-20+12*sin(12*f+i)+cos(45*f)*2)
  const v=clamp((.62+.55*sin(i+time*2))*sin(PI*f))
  if(petals&&i%3===0)poly([x-3,y,x+1,y-2,x+4,y+cos(i+time*6)*2,x,y+2],i%2?0xffb9b7:0xffedc2,v)
  else if(i%6===0)spark(x,y,1+3*v,0xfff6bc,v)
  else rect(x,y,a*2+1,1.4,0xfffdd3,v)
 }
}
function birds(n,offset=0){
 for(let i=0;i<n;i++){
  const x=680*frac(.015*time+offset+i*.021)-22,y=64+sin(time*.56+i)*7+Math.abs(i-2)*5
  const p=3*sin(time*5+i)
  line([x-5,y+p,x-2,y-1,x,y+1,x+2,y-1,x+5,y+p],0x21314b,1.15,.84)
 }
}
function air(m){
 if(m==='valley'){
  verge();steam(57,676)
  river(748,36,62,133,58,.78);river(780,209,29,104,16,.3);river(748,346,27,87,20,.5)
  river(737,511,74,216,40,.29);river(634,807,374,120,94)
  for(const [x,y,i] of [[347,640,0],[456,464,1],[242,346,2],[1230,662,3],[1285,308,4],[547,530,5]])butterfly(x,y,i)
  for(let i=0;i<3;i++){
   const s=creatures[i]
   if(!hero.flags['b'+i]){
    const X=px(s.x),Y=py(s.y),z=lens.z
    oval(X,Y,21*z,6*z,0x1f0a30,.37)
    pic('enemy'+i,X,Y+sin(4*time)*2,62*z,55*z,1,.5,1)
    if(dist(hero,s)<104)label('!',X,Y-62*z,19,gold,.5,'en',1,3)
   }
  }
 }else if(m==='town'){
  steam(1266,112)
  river(701,500,100,37,33);river(728,435,45,48,22,.85)
  for(const x of [711,722,780,794])river(x,478,4,41,8,1.5)
  for(const x of [582,918])for(const y of [373,575])glow(px(x),py(y),65*lens.z,0xffbe52,.6+.2*sin(time*6+x))
  glow(px(1290),py(265),97*lens.z,0xff7523,.5+.28*sin(13*time))
  butterfly(1095,490,1);butterfly(512,737,0)
 }else{
  const [x,y]=[[109,145],[526,147],[304,142],[312,78],[226,112],[193,126]][m]
  glow(px(x),py(y),m<2?142:212,m===3?0x9bdfff:0xffab3a,m<2?.59+.18*sin(time*13):.34+.1*cos(time*3))
  if(m<2)for(let i=0;i<12;i++){
   const f=frac(i/12+time*.6)
   rect(px(x+sin(29*i+f*4)*19),py(y-43*f),2,3,0xffce52,1-f)
  }
 }
}
function points(m){
 for(const o of contacts()){
  if(o.kind==='person'||o.key.startsWith('door')||o.key==='exit')continue
  const {key:k}=o,X=px(o.x),Y=py(o.y),z=lens.z
  if(X<-25||X>670||Y<-15||Y>420)continue
  if(k.startsWith('chest')){
   if(m!== 'town'||k==='chest2'){
    oval(X,Y,21*z,6*z,navy,.38)
    pic('coffer',X,Y,40*z,32*z,1,.5,1,0,hero.flags[k]?0x8b7680:0xffffff)
    if(hero.flags[k]){
     rect(X-18*z,Y-23*z,36*z,10*z,0x301825)
     rect(X-17*z,Y-23*z,34*z,2*z,0x925238)
     rect(X-17*z,Y-14*z,34*z,2*z,0xd99344)
     rect(X-3*z,Y-13*z,6*z,5*z,0xffcf6a)
    }
   }
  }
  if(k==='cat'){
   const v=hero.flags.cat
   oval(X,Y,11*z,4*z,navy,.25);pic('villager0',X,Y,39*z,29*z,1,.5,1,0,v?0xf6daba:0xffffff)
  }
  if(!hero.flags[k]&&!['home','cat','well','apple','linen','city'].includes(k)){
   let s=(5+2*sin(time*4+o.x))*z
   glow(X,Y-22*z,s*7,0xffcd4c,.75);spark(X,Y-22*z,s,0xfff4b8)
  }
 }
}
function destination(map){
 const f=hero.flags
 if(map==='valley'){
  if(!f.shrine)return [237,236]
  if(!f.b2)return [762,480]
  if(f.b3&&f.returned)return null
  if(!f.pier||f.stars&&!f.b3)return [1168,868]
  if(f.finish&&!f.returned)return [183,840]
  return [1351,219]
 }
 if(map==='town'){
  if(f.stars&&!f.b3)return [752,951]
  if(f.finish)return !f.returned?[752,951]:!f.stars?doors[5]:null
  return doors[!f.letter||f.pin?3:f.thread?1:4]
 }
 return null
}
function routePin(x,y){
 y+=2*sin(time*3)
 glow(x,y,38,0xffcc59,.56)
 dia(x,y,9,navy);dia(x,y,7,gold);dia(x,y,4,0x056879);spark(x,y,4,cream)
}
function world(){
 const h=hero,m=h.map,out=m==='town'||m==='valley',name=out?m:'room'+m
 const intro=mode==='intro',opening=mode==='talk'&&dialog.lines===firstLetters
 let x=h.x,y=h.y-18,z=out?1:Math.min(1,H/tex[name].height)
 if(intro){
  const f=ease(scene/3.4)
  x=lerp(724,206,f);y=lerp(521,806,f);z=lerp(.71,1.32,f)
 }else if(opening){x=206;y=806;z=1.32}
 else if(mode==='arrival'){
  const f=ease((scene-2.4)/3.5);x=lerp(768,754,f);y=lerp(512,h.y-18,f);z=lerp(.3515625,1,f)
 }else if(mode==='finale'){
  const rise=ease(scene/5.2)
  look('town',lerp(750,853,rise),lerp(346,143,ease(scene/2.1)),lerp(.72,.825,rise));air('town')
  for(const [id,cx,cy] of [[1,614,373],[7,746,375],[4,508,357],[5,1033,361],[3,854,374],[10,894,364],[9,956,354],[8,671,375],[6,550,366],[2,798,290],[0,754,290]])actor(id,cx,cy,0,0,id===0)
  pic('shade',0,0,W,H,.64)
  for(let i=0;i<4;i++){let r=frac(scene/2.8+i/4);pen().circle(px(944),py(86),r*400).stroke({width:2,color:gold,alpha:(1-r)*.9})}
  glow(px(944),py(86),215,0xffea91,.46+.24*cos(scene*4));drift(140,3,true);birds(6,.32)
  rect(0,0,W,14,navy);rect(0,325,W,35,navy)
  label('十年ぶりに、朝が鳴った。',320,342,17,cream,.5,'story',ease((scene-1.5)/1.3),4,2)
  return
 }
 look(name,x,y,z)
 air(m);points(m)
 const walkers=actors(m,localClock)
 if(intro){
  let t=ease((scene-2.4)/2)
  walkers.push({id:0,x:lerp(123,163,t),y:lerp(839,849,t),dir:3,step:t>0&&t<1?[0,1,0,2][Math.floor(time*9)%4]:0})
 }else walkers.push({id:0,x:h.x,y:h.y,dir:h.dir,step})
 walkers.sort((a,b)=>a.y-b.y)
 for(let n of walkers){
  if(n.id===talking){
   const dx=h.x-n.x,dy=h.y-n.y
   n.dir=Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?0:2;n.step=0
  }
  if(n.id!==0&&n.id===talking)n.dir=0
  actor(n.id,n.x,n.y,n.dir,n.step,n.id===0)
 }
 if(m==='town'&&h.y<461&&Math.abs(h.x-751)<97){
  // Restore the upper tiers between the player and the plaza.
  if(!tex.crown)bitmap('crown',110,92,g=>{
   const p=new Path2D('M0 91V65L18 54V36L39 29L50 0H59L70 30L90 36V52L109 67V91Z')
   g.clip(p);g.drawImage(tex.town.source.resource,-697,-381)
  })
  pic('crown',px(697),py(381),110*z,92*z,.95)
 }
 if(m==='town'&&h.y>802&&h.y<937){
  if(!tex.arch)sub('arch','town',693,793,122,63)
  pic('arch',px(693),py(793),122*z,63*z,.68)
  if(h.y<865)routePin(px(h.x),py(h.y)-64)
 }
 if(intro&&scene>2.6){
  const t=ease((scene-2.6)/2.2),X=px(lerp(470,196,t)),Y=py(lerp(737,766,t)+9*sin(t*9))
  glow(X,Y,90,0xffe096,.78);emblem(X,Y,1.1,2*sin(time*10))
 }
 if(mode==='roam'&&out){
  const target=destination(m)
  if(target&&Math.hypot(h.x-target[0],h.y-target[1])>47)routePin(px(target[0]),py(target[1])-59)
 }
 drift(out?49:22,out?1:.32,m==='town')
 pic('shade',0,0,W,H,.75)
 if(intro||mode==='arrival'){
  const opacity=intro?1:1-ease((scene-2.5)/1.8)
  if(intro){rect(0,0,W,21,navy,opacity);rect(0,339,W,21,navy,opacity)}
  else if(scene<2.5){
   for(const cx of [25,615]){
    rect(cx-22,2,44,356,navy)
    for(const k of [-1,1])line([cx,180+k*20,cx,180+k*141,cx+6,180+k*149,cx,180+k*158,cx-6,180+k*149,cx,180+k*141],gold,1,.8)
    emblem(cx,180,.88);dia(cx,158,3);dia(cx,202,3)
   }
  }
  if(!intro||scene<3){
   const a=intro?1-ease((scene-2)/.9):opacity
   label(intro?'第一便　鳴らない朝':'湖都エルネア',320,268,25,cream,.5,'story',a,5,3)
   label(intro?'T H E   S I L E N T   D A W N':'E L N E A    /    C I T Y   O F   B E L L S',320,294,9,gold,.5,'en',a,3)
  }
 }
}
