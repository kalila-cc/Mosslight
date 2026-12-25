import {animal,scaleFor,speciesName} from '../actors/cast.js'
import {animalRig,pawProjection} from '../actors/animalRig.js'
import {residents as people} from '../regions/network.js'
import {pen,tau,canvas} from '../render/pen.js'

const el=id=>document.getElementById(id)
const scene=el('scene'),c=scene.getContext('2d')
const cast=people.filter(p=>p.species!=='human')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let chosen=cast[0],motion='walk',auto=!reduced,playing=!reduced,bones=false
let time=0,distance=0,stepDistance=0,angle=35,drag=null

// Paint the garden once. Leave the full silhouette and contact area clear.
function garden(){
 const paper=canvas(scene.width,scene.height),ctx=paper.getContext('2d')
 ctx.scale(2,2)
 const {path,oval,at,line}=pen(ctx)
 ctx.fillStyle='#ecf3df'
 ctx.fillRect(0,0,720,410)
 path('M0 220 Q60 169 172 203 T423 200 T720 184 V410 H0Z','#dcebc9',null)
 path('M0 250 Q153 192 324 230 T720 215 V410 H0Z','#cddfac',null)
 path('M-5 337 Q63 297 168 308 Q206 268 370 272 Q506 269 593 310 Q691 324 730 291 V435 H-5Z','#f4e9c9',null)
 oval(352,333,198,17,'#e0cca450')
 function flower(x,y,size,colour){
  at(x,y,()=>{
   line('M0 0 Q-2 11 2 23','#729467',2)
   oval(-4,16,6,2.6,'#91b378',null,0,.55)
   oval(5,12,6,2.6,'#719967',null,0,-.7)
   for(let i=0;i<5;i++)at(0,0,()=>oval(0,-5,3.7,5,colour),1,i*tau/5)
   oval(0,0,3.7,3.5,'#eaba62')
  },size)
 }
 for(const [x,y,s] of [[25,282,1],[131,271,.65],[658,254,.8],[717,274,1],[91,412,1],[599,413,.9]]){
  at(x,y,()=>{
   for(let i=-3;i<4;i++)at(i*9,0,()=>oval(0,-24,12,31+7*Math.cos(i*5),'#97ba7f',null,0,i*.35),1,i*.12)
   for(let i=-2;i<3;i++)oval(i*13,0,12,27,'#b0cb84',null,0,i*.54)
  },s)
 }
 for(const [x,y,k] of [[70,249,1.1],[42,252,.74],[146,260,.9],[650,229,.88],[685,247,1.3],[90,363,1.2],[116,378,.8],[614,370,1.3],[573,383,.88]])flower(x,y,k,x%3?'#fffdf0':'#ffcfac')
 for(const [x,y] of [[97,291],[174,274],[207,302],[527,290],[594,256],[641,295],[681,277]])at(x,y,()=>line('M-7 -5 l4 5 M0 -8 v7 M7 -6 l-4 6','#99b775',2.6))
 return paper
}
const background=garden()

function skeleton(r){
 const {oval}=pen(c)
 function chain(colour,...points){
  c.beginPath()
  for(const {x,y} of points.filter(Boolean))c.lineTo(x,y)
  c.lineWidth=1.25
  c.strokeStyle=colour
  c.stroke()
  for(const {x,y} of points.filter(Boolean))oval(x,y,1.6,1.6,'#fffdf2',colour,.85)
 }
 for(const leg of r.legs)chain(leg.depth<0?'#ac6b4b':'#237875',leg.top,leg.bend,leg.hock,leg.foot)
 for(const wing of r.wings||[])chain('#668255',...wing)
 chain('#4c6260',r.hip,r.shoulder,r.neck?.root,r.neck?.atlas,r.head)
 if(r.neck)oval(r.neck.x,r.neck.y,2,2,'#fffdf2','#b27650',.88)
}

// The seal slides on flippers and the crab moves its articulated legs
// inside the shell. Neither has a quadruped spine to overlay.
const hasSkeleton=()=>!['seal','hermit'].includes(chosen.species)
function draw(){
 const walk=motion==='walk',yaw=angle*tau/360
 const a={...chosen,dir:1,moving:walk,state:motion,action:''}
 const dx=Math.sin(yaw),dy=Math.cos(yaw)
 const stride={yaw,dx,dy,weight:+walk,standing:+walk,facing:1,neck:0,spin:0,speed:35,
  distance,stepDistance,run:0,curl:+(motion==='sleep'),eat:+(motion==='eat'),look:1}
 c.drawImage(background,0,0)
 c.save()
 c.translate(720,645)
 c.scale(4.7,4.7)
 let pose
 animal(c,a,time,{stride,season:el('season').value,onRig:bones?r=>{pose=r}:undefined})
 if(bones&&walk&&hasSkeleton()){
  const k=scaleFor(a)
  c.scale(k,k)
  skeleton(pose??animalRig(a,k,time,stride))
 }
 c.restore()
 el('degrees').value=walk?Math.round(angle)+'°':'—'
 el('yaw').value=walk?Math.round(angle):0
}

function sync(){
 const walk=motion==='walk'
 const press=(node,on)=>node.setAttribute('aria-pressed',on)
 for(const node of el('cast').children)press(node,node.value===chosen.id)
 for(const node of el('action').children)press(node,node.value===motion)
 el('name').textContent=chosen.name
 el('species').textContent=speciesName[chosen.species]
 el('play').textContent=playing?'暂停':'播放'
 el('turn').textContent=walk&&auto?'自动转身':'固定角度'
 press(el('turn'),auto&&walk)
 el('turn').title=auto?'固定当前角度':'开始自动转身'
 for(const node of el('angle').querySelectorAll('input,button'))node.disabled=!walk
 scene.toggleAttribute('data-static',!walk)
 const available=walk&&hasSkeleton()
 el('bones').disabled=!available
 el('bones').title=hasSkeleton()?'查看骨架':'该动作使用独立的关节绘制'
 press(el('bones'),bones&&available)
 el('help').textContent=!walk?'切回走路可调整朝向':'左右拖动画面固定朝向，点击方向名称可精确定位'
 draw()
}
for(const a of cast){
 const button=document.createElement('button'),icon=canvas(180,156)
 const ctx=icon.getContext('2d')
 ctx.translate(90,148)
 ctx.scale(1.4,1.4)
 animal(ctx,{...a,dir:1,state:'idle'},0,{portrait:true})
 button.append(icon,a.name)
 button.value=a.id
 button.onclick=()=>{chosen=a;sync()}
 el('cast').append(button)
}
for(const node of el('action').children)node.onclick=()=>{motion=node.value;sync()}
function fix(degrees){
 angle=degrees
 auto=false
 sync()
}
const wrap=value=>((value+180)%360+360)%360-180
for(const node of el('ticks').children)node.onclick=()=>fix(+node.value)
el('season').onchange=draw
el('yaw').oninput=e=>fix(+e.target.value)
el('turn').onclick=()=>{auto=!auto;sync()}
el('bones').onclick=()=>{bones=!bones;sync()}
el('play').onclick=()=>{playing=!playing;sync()}
scene.onpointerdown=e=>{
 if(motion!=='walk'||e.button!==0)return
 scene.setPointerCapture(e.pointerId)
 drag={x:e.clientX,start:angle,id:e.pointerId}
 fix(angle)
}
scene.onpointermove=e=>{
 if(drag?.id===e.pointerId)fix(wrap(drag.start+(e.clientX-drag.x)*360/scene.clientWidth))
}
scene.onlostpointercapture=()=>{drag=null}
function advance(dt){
 time+=dt
 if(motion!=='walk')return
 if(auto)angle=wrap(angle+dt*32)
 // Integrate only new travel, so dragging a paused frame preserves the gait.
 const dy=Math.cos(angle*tau/360)
 const projection=chosen.species==='duck'?1-.33*dy*dy:pawProjection(dy,0)
 distance+=dt*35
 stepDistance+=dt*35/projection
}
el('next').onclick=()=>{playing=false;advance(1/60);sync()}
document.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input'))return
 if(e.code==='Space'||e.code==='ArrowRight'){
  e.preventDefault()
  el(e.code==='Space'?'play':'next').click()
 }
}
let stamp=performance.now()
function loop(now){
 if(playing){
  advance(Math.min(.05,(now-stamp)/1000)*Number(el('speed').value))
  draw()
 }
 stamp=now
 requestAnimationFrame(loop)
}
sync()
requestAnimationFrame(loop)
