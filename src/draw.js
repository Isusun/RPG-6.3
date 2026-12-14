// Logical 640 × 360 stage, 2 device pixels per unit. Pool the Pixi display list.
const W=640,H=360,app=new PIXI.Application(),tex={},spritePool=[],typePool=[],inkPool=[]
const sin=Math.sin,cos=Math.cos,PI=Math.PI,round=Math.round
const clamp=(x,l=0,r=1)=>Math.min(r,Math.max(l,x)),lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const gold=0xffda83,cream=0xfff5d7,mint=0x86f6d4,pale=0xb7dadd,navy=0x08162c,red=0xff9784
const jp=['BIZ UDGothic','Meiryo','Yu Gothic','Noto Sans JP','sans-serif']
const serif=['Yu Mincho','BIZ UDMincho','MS PMincho','serif']
const roman=['Georgia','serif']
let sp,tx,ig,ink=null,time=0,scene=0,stamp=0
function begin(){
 app.stage.removeChildren()
 sp=tx=ig=0;ink=null
}
function pic(name,x,y,w,h,alpha=1,anchorX=0,anchorY=0,rotation=0,tint=0xffffff,add=false){
 const p=spritePool[sp]??=new PIXI.Sprite();sp++;ink=null
 p.texture=typeof name==='string'?tex[name]:name
 p.anchor.set(anchorX,anchorY);p.position.set(x,y)
 p.scale.set(w/p.texture.width,h/p.texture.height)
 p.rotation=rotation;p.alpha=clamp(alpha);p.tint=tint;p.blendMode=add?'add':'normal'
 app.stage.addChild(p)
 return p
}
function label(str,x,y,size=13,color=cream,a=0,style='ui',alpha=1,outline=0,space=0){
 str=String(str)
 const p=typePool[tx]??=new PIXI.Text({text:'',resolution:2});tx++;ink=null
 const id=[size,color,style,outline,space].join('-')
 if(p.sid!==id){
  p.sid=id;p.style={fontFamily:style==='ui'?jp:style==='en'?roman:serif,
   fontSize:size,fill:color,fontWeight:style==='ui'&&size<12?'normal':'bold',
   letterSpacing:space,lineHeight:Math.ceil(size*1.55),padding:4,
   stroke:outline?{color:0x09162d,width:outline,join:'round'}:undefined}
 }
 p.text=str;p.position.set(round(x*2)/2,round(y*2)/2);p.anchor.set(a,.5);p.alpha=clamp(alpha)
 app.stage.addChild(p);return p
}
function pen(){
 if(!ink){ink=inkPool[ig]??=new PIXI.Graphics();ig++;ink.clear();app.stage.addChild(ink)}
 return ink
}
function rect(x,y,w,h,c,a=1){if(w>0&&h>0&&a>0)pen().rect(x,y,w,h).fill({color:c,alpha:clamp(a)})}
function oval(x,y,w,h,c,a=1){pen().ellipse(x,y,w,h).fill({color:c,alpha:clamp(a)})}
function line(points,c=gold,w=1,a=1){pen().poly(points,false).stroke({width:w,color:c,alpha:clamp(a)})}
function poly(points,c,a=1){pen().poly(points).fill({color:c,alpha:clamp(a)})}
function dia(x,y,s,c=gold,a=1){poly([x,y-s,x+s,y,x,y+s,x-s,y],c,a)}
function glow(x,y,s,c=0xffdf86,a=.5,h=s){pic('glow',x,y,s,h,a,.5,.5,0,c,true)}
function spark(x,y,s,c=cream,a=1){
 poly([x,y-s,x+s*.18,y-s*.18,x+s*.8,y,x+s*.18,y+s*.18,x,y+s,x-s*.18,y+s*.18,x-s*.8,y,x-s*.18,y-s*.18],c,a)
}
function sub(key,parent,x,y,w,h){tex[key]=new PIXI.Texture({source:tex[parent].source,frame:new PIXI.Rectangle(x,y,w,h)})}
// Small procedural textures are authored on a pixel grid once, then batched as sprites.
function bitmap(key,w,h,paint,nearest=true){
 const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h
 const ctx=cvs.getContext('2d');paint(ctx)
 tex[key]=PIXI.Texture.from(cvs);tex[key].source.scaleMode=nearest?'nearest':'linear'
}
async function assets(){
 await Promise.all(Object.entries(artFiles).map(async([key,url])=>{
  const im=new Image();im.src=url;await im.decode()
  tex[key]=PIXI.Texture.from(im)
  tex[key].source.scaleMode=['town','valley','rooms'].includes(key)?'nearest':'linear'
 }))
 for(let i=0;i<12;i++)sub('face'+i,'faces',i%4*362+3,[0,360,724][Math.floor(i/4)],356,357)
 for(let i=0;i<6;i++)sub('room'+i,'rooms',i%2*627,[10,392,812][i>>1],627,[375,414,432][i>>1])
 // Texture masks along the whitespace between the three silhouettes in the atlas.
 const img=tex.foes.source.resource
 for(let i=0;i<3;i++)bitmap('enemy'+i,820,724,g=>{
  const x=[-80,600,1398][i]
  g.translate(-x,0)
  const p=new Path2D(['M0 0 H650 V480 L578 650 V724 H0Z','M650 0 H1450 V260 L1410 550 V724 H580 L650 480Z','M1450 0 H2172 V724 H1410 V550 L1450 260Z'][i])
  g.clip(p);g.drawImage(img,0,0)
 },false)
 bitmap('glow',128,128,g=>{
  let grad=g.createRadialGradient(64,64,0,64,64,64)
  ;[1,.58,.26,.10,.03,0].forEach((n,i)=>grad.addColorStop(i/5,'rgba(255,255,255,'+n+')'))
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 },false)
 bitmap('shade',128,128,g=>{
  const v=g.createRadialGradient(64,61,25,64,61,90)
  v.addColorStop(0,'#02092500');v.addColorStop(.62,'#02092524');v.addColorStop(1,'#020925b5')
  g.fillStyle=v;g.fillRect(0,0,128,128)
 },false)
 bitmap('panel',4,128,g=>{
  const grad=g.createLinearGradient(0,0,0,128)
  grad.addColorStop(0,'#183955');grad.addColorStop(.36,'#0f2742');grad.addColorStop(1,'#08152d')
  g.fillStyle=grad;g.fillRect(0,0,4,128)
 },false)
 makePeople();makeEmblem()
}
function face(id,x,y,s){
 rect(x-2,y-2,s+4,s+4,0x534631);rect(x-1,y-1,s+2,s+2,gold)
 pic('face'+id,x,y,s,s)
 for(let i of [0,1])for(let j of [0,1])dia(x+i*s,y+j*s,2)
}
function emblem(x,y,s=1,flap=0){
 for(let sign of [-1,1]){
  for(let i=0;i<3;i++){
   const px=x+sign*6*s,py=y+(i-1)*s*2
   const end=px+sign*(11-i*2.5)*s
   poly([px,py,end,py-(5+flap-i)*s,end-sign*2*s,py-(2+flap-i)*s,px,py+1.4*s],i===0?cream:gold)
  }
 }
 rect(x-6*s,y-4*s,s*12,s*8,0xffe2a4)
 line([x-6*s,y-4*s,x,y+s,x+6*s,y-4*s],0x8c5735,s)
 dia(x,y+s,2.4*s,0xb82e33)
}
function makeEmblem(){
 // Individual glyphs with metal shading and a stepped, enamelled edge.
 bitmap('titleMark',1100,240,g=>{
   let grad=g.createLinearGradient(0,29,0,195)
   ;['#ffe99c','#fffdeb','#fff0ab','#e6a242','#fff7ae'].forEach((v,i)=>grad.addColorStop(i/4,v))
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
   const glyphs=Array.from('風渡りの郵便士')
   for(const [stroke,thick,offset] of [['#101934',21,7],['#a26630',16,4],['#fff5b9',11,0],['#352543',8,0],[null,0,0]]){
    glyphs.forEach((ch,i)=>{
     g.font='900 '+[187,150,142,108,162,156,156][i]+'px "Yu Mincho","MS PMincho",serif'
     const x=[105,275,417,535,670,835,999][i],y=[118,123,130,136,118,123,124][i]+offset
     if(stroke){g.strokeStyle=stroke;g.lineWidth=thick;g.strokeText(ch,x,y)}
     else {g.fillStyle=grad;g.fillText(ch,x,y)}
    })
   }
 },false)
}
