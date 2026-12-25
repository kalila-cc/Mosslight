// Local review sheet. It runs the same actor, stride tracker and rig as the wallpaper.
import {residents as people} from '../regions/network.js'
import {animal,scaleFor} from '../actors/cast.js'
import {residentRig} from '../actors/residentRig.js'
import {stridePose,humanPeriod} from '../actors/stride.js'
import {trackSteps} from '../actors/motion.js'
import {hash,pen} from '../render/pen.js'

const $=s=>document.querySelector(s)
const canvas=$('canvas'),c=canvas.getContext('2d')
const resolution=Math.min(2,window.devicePixelRatio||1)
canvas.width=900*resolution
canvas.height=440*resolution
c.scale(resolution,resolution)
const step=trackSteps()
// Each actor keeps a separate contact history, even when off screen.
const residents=people.filter(a=>a.species==='human').map(person=>({
 a:{...person,dir:1,state:'walk',action:'',x:0,y:0,moving:true},id:hash(person.id)
}))
let selected=residents.find(({a})=>a.id==='post')
let frame=-1,paused=false,route='turn',rain=false,grid=true,overlay=false,elapsed=0,last=0
let manual=0,run=false
for(const resident of residents){
 const button=document.createElement('button')
 button.dataset.id=resident.a.id
 button.textContent=resident.a.name
 button.style.setProperty('--scarf',resident.a.scarf)
 button.onclick=()=>{selectResident(resident)}
 $('#residents').append(button)
 resident.button=button
}
$('#all').onclick=()=>{selectResident(selected?null:previous)}
let previous=selected
function angle(n){
 if(route==='manual')return 90-manual
 if(route!=='turn')return +route
 const keys=[[0,0],[16,0],[31,-20],[48,-20],[64,-45],[82,-45],[115,-135],[129,-135],[151,-180],[164,-180],[184,-225],[202,-225],[225,-315],[243,-315],[262,-360],[270,-360]]
 const t=n%270
 for(let i=1;i<keys.length;i++){
  const [to,b]=keys[i],[from,a]=keys[i-1]
  if(t<=to){
   const u=(t-from)/(to-from)
   return a+(b-a)*u*u*(3-2*u)
  }
 }
}
function bones(r){
 const {oval,line}=pen(c)
 const chain=(color,...points)=>{
  line(points.map(({x,y},i)=>(i?'L':'M')+x+' '+y).join(' '),color,2)
  for(const p of points)oval(p.x,p.y,2.05,2.05,'#fff9e9',color,1.12)
 }
 // Lang's chin anchors a taller crown than the adult heads.
 const child=r.id==='lang',scale=r.head.scale
 const offset=(child?26:20)*scale
 const h={x:r.head.x+offset*Math.sin(r.head.angle),y:r.head.y-offset*Math.cos(r.head.angle)}
 oval(h.x,h.y,(child?27:26)*scale,(child?26:23)*scale,null,'#ac8b6d',.78,r.head.angle)
 chain('#826450',r.pelvis,r.chest,r.collar,r.head,h)
 for(const arm of r.arms){
  const leg=r.legs.find(l=>l.d===arm.d)
  const ink=arm.d===1?'#c06c44':'#38766b'
  chain(ink,r.chest,arm.shoulder,arm.elbow,arm.wrist,arm.hand||arm.grip)
  chain(ink,r.pelvis,leg.hip,leg.knee,leg.ankle,leg.shoe)
 }
}
function renderPose({a,id,stride}){
 const t=frame/30
 // Inspect one instant of the cycle without rotating past plant history.
 const r=manual*Math.PI/180
 let sample=route==='manual'?{...stride,dx:Math.sin(r),dy:Math.cos(r),facing:Math.sin(r)<0?-1:1,soles:null}:stride
 // A frozen frame can change weather or gait before the tracker steps.
 // Resample its cycle without reusing the old gait's planted feet.
 if(a.id==='lang'&&(rain&&stride.jog>0||paused&&a.running!==(run&&!rain))){
  const jogging=run&&!rain
  sample={...sample,jog:jogging?1:0,speed:jogging?74:30,soles:null}
 }
 const g=stridePose('human',scaleFor(a),sample.facing,id,t,sample)
 const mood=$('#mood').value
 const options={stride:sample,season:$('#season').value,umbrellaSide:rain?Number($('#side').value):0,
  happy:mood==='happy',eyesClosed:mood==='auto'?undefined:mood==='blink'}
 const rig=residentRig(a,t,g.bob+Math.sin((t+(id%113)*.127)*2.32)*.21,options,g)
 return {a,t,options,rig}
}
function panel({a,t,options,rig},left,top,width,height,skeleton,small){
 const {at,oval}=pen(c)
 c.save()
 c.beginPath();c.roundRect(left,top,width,height,small?16:23);c.clip()
 c.fillStyle=skeleton?'#f4e8d6':'#eef0da';c.fillRect(left,top,width,height)
 const x=left+width/2,y=top+height-(small?38:rain?39:57)
 const k=small?(rain?.76:1.0):rain?1.84:grid?2.28:2.48
 if(!small)for(let i=-9;i<=9;i++)for(let j=-5;j<=5;j++){
  const xx=x+(i*31-a.x%62+((j+10)%2)*15.5)*k,yy=y+(j*20-a.y%40)*k
  if(yy>y-44&&yy<y+47)oval(xx,yy,4,1.5,'#90794a28')
 }
 at(x,y,()=>{
  if(skeleton)c.globalAlpha=.22
  animal(c,a,t,options)
  c.globalAlpha=1
  if(skeleton)at(0,0,()=>bones(rig),scaleFor(a))
 },k)
 if(small){
  c.fillStyle='#58412f';c.font='15px "Microsoft YaHei UI",sans-serif';c.textAlign='center'
  c.fillText(a.name,x,top+height-10)
 }
 c.restore()
}
function draw(){
 const h=selected?440:8+192*Math.ceil(residents.length/4)
 if(canvas.height!==Math.floor(h*resolution)){
  canvas.height=h*resolution
  c.setTransform(resolution,0,0,resolution,0,0)
 }
 c.fillStyle='#fffaf0';c.fillRect(0,0,900,h)
 const poses=residents.map(renderPose)
 const current=selected?poses[residents.indexOf(selected)]:poses[0]
 if(selected){
  panel(current,10,10,grid?435:880,420,false,false)
  if(grid)panel(current,455,10,435,420,true,false)
 }else{
  poses.forEach((pose,i)=>{
   const row=Math.floor(i/4),count=Math.min(4,poses.length-row*4)
   panel(pose,(900-count*222)/2+4+i%4*222,8+192*row,214,184,overlay,true)
  })
 }
 const {view}=current.rig
 const heading=route==='manual'?manual:Math.round(Math.atan2(view.dx,view.front)*180/Math.PI)
 $('#yaw').value=heading
 $('#degrees').textContent=heading+'°'
 $('#counter').textContent=String(frame%270+1).padStart(3,'0')+' / 270'
}
function advance(){
 frame++
 const r=angle(frame)*Math.PI/180
 for(const resident of residents){
  const {a}=resident
  if(a.id==='lang')a.running=run&&!rain
  const walk=(rain?27:30)*humanPeriod(Math.sin(r))/humanPeriod(0)
  const distance=(a.id==='lang'?(a.running?74:walk):34)/30
  a.x+=Math.cos(r)*distance;a.y+=Math.sin(r)*distance
  if(Math.abs(Math.cos(r))>.17)a.dir=Math.sign(Math.cos(r))
  resident.stride=step(a,frame*1000/30)
 }
}
function pause(value){
 paused=value
 $('#play').textContent=paused?'播放':'暂停'
}
function tick(now){
 if(!paused){
  elapsed+=Math.min(100,now-(last||now))*Number($('#speed').value)
  if(elapsed>=1000/30){
   while(elapsed>=1000/30){advance();elapsed-=1000/30}
   draw()
  }
 }
 last=now
 requestAnimationFrame(tick)
}
$('#play').onclick=()=>pause(!paused)
$('#step').onclick=()=>{pause(true);advance();draw()}
function inspect(degrees){
 manual=Math.round(Math.max(-180,Math.min(180,degrees)))
 route=$('#route').value='manual'
 pause(true)
 draw()
}
$('#route').onchange=e=>{
 if(e.target.value==='manual')inspect(Number($('#yaw').value))
 else{route=e.target.value;pause(false)}
}
$('#yaw').oninput=e=>inspect(Number(e.target.value))
let drag=null
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,yaw:Number($('#yaw').value)}
 inspect(drag.yaw)
}
canvas.onpointermove=e=>{
 if(!drag)return
 const n=drag.yaw+(e.clientX-drag.x)*360/canvas.clientWidth
 inspect(((n+540)%360)-180)
}
canvas.onlostpointercapture=()=>{drag=null}
$('#mood').onchange=draw
$('#season').onchange=draw
function updateRun(){
 const button=$('#run')
 button.hidden=!!selected&&selected.a.id!=='lang'
 button.disabled=rain
 button.setAttribute('aria-pressed',String(run&&!rain))
 button.title=rain?'收伞后可切换跑步':'切换阿浪的跑步和散步动作'
 canvas.setAttribute('aria-label',(selected?.a.name||'全体居民')+'的动作预览')
}
function setRain(value){
 rain=value
 $('#rain').setAttribute('aria-pressed',String(rain))
 updateRun()
 draw()
}
$('#side').onchange=()=>setRain(true)
$('#run').onclick=()=>{run=!run;updateRun();draw()}
function selectResident(resident){
 selected=resident
 if(selected)previous=selected
 for(const item of residents)item.button.setAttribute('aria-pressed',String(item===selected))
 $('#all').setAttribute('aria-pressed',String(!selected))
 $('#bones').setAttribute('aria-pressed',String(selected?grid:overlay))
 updateRun()
 draw()
}
$('#rain').onclick=()=>setRain(!rain)
$('#bones').onclick=()=>{
 if(selected)grid=!grid
 else overlay=!overlay
 selectResident(selected)
}
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT'||(e.target.tagName==='INPUT'&&e.code!=='Space'))return
 if(e.code==='Space'||e.code==='ArrowRight'){
  e.preventDefault()
  $(e.code==='Space'?'#play':'#step').click()
 }
})
advance()
selectResident(selected)
requestAnimationFrame(tick)
