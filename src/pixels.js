// Atlas frame rectangles include their own margins. Register each stance at
// the centre of gravity, so moving fabric does not make the wearer slide.
const poses={}
function makePeople(){
 function pose(key,sheet,x,y,w,h,at,height){
  const dh=height*2,dw=round(w*dh/h)
  bitmap(key,dw,dh,g=>{
   g.imageSmoothingQuality='high'
   g.drawImage(tex[sheet].source.resource,x,y,w,h,0,0,dw,dh)
  })
  poses[key]=[dw/2,height,at/w]
 }
 for(let d=0;d<3;d++)for(let step=0;step<3;step++){
  const col=[1,0,2][step],ox=[33,440,846][col]
  pose('rio'+d+step,'courier',ox,[0,411,811][d],322,[step?404:392,395,420][d],d===1?190:188,step?59:57)
 }
 const heights=[29,51,55,42,52,57,51,59,53,54,42,52]
 for(let i=0;i<12;i++){
  const r=i>>2,top=i===0?116:[0,346,723][r],left=[41,382,735,1092][i%4]
  pose('villager'+i,'villagers',left,top,310,[344,721,1086][r]-top,155,heights[i])
 }
 const moving=[10,3,11,8,6,5]
 moving.forEach((id,r)=>{
  for(let j=0;j<3;j++){
   const col=[1,0,2][j],x=[126,401,680][col],y=[20,265,516,775,1021,1277][r]
   pose('step'+id+'-'+j,'stroll',x,y,205,[247,505,760,1010,1267,1522][r]-y,112,heights[id]+(j?1:0))
  }
 })
 makeChest()
}
function actor(id,x,y,dir,frame=0,main=id===0){
 const X=px(x),Y=py(y),z=lens.z
 if(X<-60||X>700||Y<-10||Y>460)return
 const side=dir%2===1&&poses['step'+id+'-0']
 const name=main?'rio'+(dir===3?1:dir)+frame:side?'step'+id+'-'+frame:'villager'+id
 const [w,h,anchor]=poses[name],flip=dir===1&&(main||side)?-1:1
 const radius=(id===3||id===10?12:16)*z
 oval(X,Y-2*z,radius*1.13,5.4*z,0x241434,.24)
 oval(X,Y-2*z,radius*.79,3.1*z,0x1a1122,.28)
 if(main)glow(X,Y-30*z,80*z,0xffedab,.17)
 const breath=frame?0:round(.67*sin(time*2.6+id))
 pic(name,X,Y,round(w*z)*flip,round(h*z)+breath,1,anchor,1)
}
function makeChest(){
 bitmap('coffer',20,16,g=>{
  const pal={x:'#241934',v:'#681f31',r:'#ba4335',h:'#fa8360',g:'#eca244',y:'#fff59f'}
  ;['  xxxxxxxxxxxxxxxx',' xgyyyyyyyyyyyyyygx',' xghhghhhhhhhghhhgx','xgrrrgrrrrrrrgrrrrgx','xgrrrgrrrrrrrgrrrrgx','xgvvvgvvvvvvvgvvvvgx','xggggggggggggggggggx','xxxxxxxxyyygxxxxxxxx','xgyyygyygxggygyyyygx','xgrrrgrrggggrgrrrrgx','xgrrrgrrrrrrrgrrrrgx','xgvvvgvvvvvvvgvvvvgx','xgvvvgvvvvvvvgvvvvgx','xggggggggggggggggggx',' xxxxxxxxxxxxxxxxxx '].forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}))
 })
}
