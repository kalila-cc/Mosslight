import {canvas,pen,clamp} from '../../render/pen.js'
import {nib} from '../../render/nib.js'
import {floor,paper,beaches,beachCoast} from './terrain.js'
import {waterMotion} from './water.js'
import {scenery,motion,spots,crossingWater} from './scene.js'
import {districts,details} from './layout.js'
const W=1600,H=900,S=2
const el=document.querySelector('canvas'),c=el.getContext('2d',{alpha:false})
const {at,oval,line,box,path,txt,star}=pen(c),tint='#415e53',cream='#fff8e6',ink='#634735'
const {paint:inkFill,trace}=nib(c,ink,2.1,1.35)
// The surf and waterfall sit below buildings, foliage, rocks and jetties.
function layer(draw,alpha){
 const sheet=canvas(W*S,H*S),ctx=sheet.getContext('2d',{alpha})
 ctx.scale(S,S);draw(ctx)
 return sheet
}
const ground=layer(floor,false),objects=layer(scenery,true)
const grain=c.createPattern(paper(),'repeat'),drawWater=waterMotion(beaches,beachCoast,W,H)
const {sin}=Math
const camera={x:800,y:450,z:1},target={...camera}
let hover='',active='',t=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,drag=null,tracking='',moved=0
const toScreen=(x,y)=>[(x-camera.x)*camera.z+800,(y-camera.y)*camera.z+450]
const world=(x,y)=>[(x-800)/camera.z+camera.x,(y-450)/camera.z+camera.y]
const buttons={},hint=document.getElementById('hint')
function pad(x,y,w,h,key){
 const button=buttons[key]
 if(!button)return
 button.hidden=x<-w/2||x>W+w/2||y<-h/2||y>H+h/2
 if(button.hidden)return
 const st=button.style
 st.left=(x/W*100)+'%';st.top=(y/H*100)+'%';st.width=w/W*100+'%';st.height=h/H*100+'%'
}
function button(id,name,click){
 const el=document.createElement('button')
 el.ariaLabel=name;el.dataset.id=id
 el.onclick=click;buttons[id]=el;document.querySelector('main').append(el)
 el.addEventListener('mouseenter',()=>{hover=id;hint.innerText=name
 if(!districts.find(d=>d.id===id)){
 hint.style.left=el.style.left;hint.style.top=(parseFloat(el.style.top)-parseFloat(el.style.height)/2-1)+'%';hint.style.opacity=1
 }})
 el.addEventListener('mouseleave',()=>{hover='';hint.style.opacity=0})
 el.addEventListener('click',()=>{hint.style.opacity=0;el.blur()})
}
function pinIcon(id,dark){
 const stroke=dark?'#fff3c5':'#6b5140',gold=dark?'#ffd477':'#eca15e'
 if(id==='valley'){
  path('M-15 9 L-4 -11 Q-2 -16 1 -10 L13 9Z','#94b397',stroke,1.76)
  path('M-9 -2 L-4 -11 Q-2 -16 1 -10 L5 -4 L1 -2 L-2 -5 L-6 -1Z',cream,stroke,1.3)
  path('M0 9 L7 -3 L15 9Z','#7e9a8a',stroke,1.65)
 }else if(id==='town'){
  box(-10,-1,20,12,1.4,'#ffefbd',stroke,1.7)
  box(-2,4,5,7,1,'#b7885c',ink,1.3)
  path('M-14 0 L-2 -11 Q0 -13 2 -11 L14 0 L10 2 L0 -5 L-11 2Z',gold,stroke,1.85)
 }else{
  path('M-7 8 Q-18 0 -12 -6 Q-10 -9 -7 -7 Q-6 -13 0 -11 Q4 -14 7 -8 Q13 -9 13 -3 Q16 1 7 8 Q0 13 -7 8Z','#f4bd91',stroke,1.85)
  line('M-8 -5 L-4 4 M-2 -8 L-1 4 M5 -6 L2 4 M10 -3 L6 4',stroke,1.25)
 }
}
// Slightly buckled strips of paper. Only the paper stretches, never the type.
const slip='M-84 -14 Q-84 -23 -76 -22 Q-41 -24 -24 -22 Q-4 -21 19 -23 Q47 -25 75 -22 Q85 -22 84 -14 L83 -4 Q82 8 85 15 Q86 21 77 22 Q53 20 31 22 Q-10 26 -38 22 L-76 23 Q-86 23 -84 15 Q-81 1 -84 -14Z'
const angles={valley:-.036,town:.026,isle:-.052}
function pin(d){
 let [x,y]=toScreen(...d.pin)
 const hot=hover===d.id,sel=active===d.id,hi=hot||sel,w=d.name.length*25+72,h=49
 if(sel&&camera.z>1.3){x=800;y=52}
 pad(x,y,w+4,h+6,d.id)
 if(x<-90||x>W+90||y<-50||y>H+50)return
 at(x,y,()=>{
  const border=hi?'#304f44':ink
  at(0,0,()=>{
   at(1,3.3,()=>inkFill(slip,hi?'#789676':'#dbbc87',1.7,border))
   inkFill(slip,hi?'#42695c':cream,2.1,border)
   trace('M-77 -15 Q-58 -18 -47 -16 M-33 17 Q-22 18 -9 17 M44 16 Q62 14 74 16',1.52,hi?'#99b79b':'#edd5a9')
  },w/172,0,1)
  at(-w/2+28,-.5,()=>pinIcon(d.id,hi),1,-.07)
  txt(d.name,16,.5,23,hi?cream:ink,undefined,700)
 },hot?1.035:1,sel?0:angles[d.id])
}
function areaLabels(){
 if(!active||camera.z<1.25)return
 for(const item of details[active]){
  const [x,y,label]=Array.isArray(item)?item:[item.x,item.y,item.label]
  const [px,py]=toScreen(x,y)
  if(px<55||px>1540||py<90||py>875)continue
  at(px,py,()=>{
   const w=label.length*17+22
   c.globalAlpha=clamp((camera.z-1.25)*5)
   at(0,0,()=>inkFill(slip,'#fffaeaf5',2.1,'#a58361'),w/162,0,.61)
   txt(label,0,0,16.5,ink,undefined,600)
  },1,.027*sin(x*.2+y*.57))
 }
}
function identity(){
 at(30,27,()=>{
  const title='M-7 -2 Q-6 -9 11 -7 Q48 -5 92 -8 Q125 -10 147 -7 C195 -4 234 -11 276 -7 Q284 -7 282 1 Q280 16 284 47 Q287 59 277 60 Q223 63 159 60 Q87 66 57 62 Q21 60 -3 63 Q-11 64 -9 56 Q-4 34 -7 -2Z'
  at(1.5,3.6,()=>inkFill(title,'#dfc799',1.6))
  inkFill(title,cream,2.24)
  trace('M2 54 q13 -1 27 -1 M203 53 q30 -2 57 -1 M156 0 q9 1 16 0',1.6,'#edd6b0')
  at(29,27,()=>{
   path('M-20 3 C-25 -19 -4 -25 12 -17 Q26 -2 13 12 Q-14 31 -20 3Z','#dfebcc',null)
   path('M-12 13 Q0 10 10 -14 Q14 6 -4 12Z','#8bb681',tint,1.5)
   path('M-12 13 Q-17 -2 -8 -14 Q5 -13 -2 2Z','#689584',tint,1.7)
   line('M-12 14 Q-6 1 -7 -9 M-10 11 Q3 6 8 -6','#faf1be',1.42)
   star(8,-13,7,'#f3ae53')
  },1.22,-.08)
  txt('苔灯日和',117,29,27,tint,undefined,700)
  trace('M184 15 q-2 13 1 26',1.9,'#d3b685')
  txt('世界地图',231,30,18,'#8a6d4d')
 },.923,-.015)
}
function controls(){
 const icons={
 reset:'M-13 -5 v-6 h7 M6 -11 h7 v6 M13 5 v6 h-7 M-6 11 h-7 v-6 M0 -4 a4 4 0 1 0 .01 0',
 minus:'M-10 0 H10',plus:'M-10 0 H10 M0 -10 V10',pause:'M-5 -9 v18 M5 -9 v18'}
 at(1435,841,()=>{
  const toolbar='M-129 -16 Q-128 -29 -109 -28 C-62 -26 -29 -31 0 -28 Q42 -25 81 -28 L113 -27 Q129 -27 130 -15 L129 13 Q130 29 115 27 Q59 31 23 27 Q7 25 -33 28 L-111 28 Q-132 27 -130 15Z'
  at(0,3,()=>inkFill(toolbar,'#dcc291',1.7))
  inkFill(toolbar,cream,2.2)
  trace('M-63 -13 l-2 24 M-1 -11 q2 15 0 24 M65 -12 l-2 23',1.8,'#d6bd93')
  for(const [i,id] of ['pause','minus','plus','reset'].entries()){
   let x=-96+64*i;pad(x+1435,841,53,51,id)
   at(x,0,()=>{
    if(hover===id)oval(0,0,22,22,'#e4ebd6')
    if(id==='pause'&&paused)path('M-6 -10 L10 0 L-6 10 Z',tint,tint,2)
    else trace(icons[id],id==='pause'?4.25:3.24,id==='minus'&&camera.z===1?'#bda88c':tint)
   })
  }
 })
}
function arrange(){
 frozen=''
 const scale=Math.min(2,Math.max(1,el.getBoundingClientRect().width*devicePixelRatio/1600))
 el.width=Math.round(W*scale);el.height=Math.round(H*scale)
}
function clampView(v){v.x=clamp(v.x,800/v.z,W-800/v.z);v.y=clamp(v.y,450/v.z,H-450/v.z)}
function clear(){tracking='';active='';hint.style.opacity=0}
function reset(){clear();Object.assign(target,{x:800,y:450,z:1})}
function focus(d){if(active===d.id)return reset();clear();active=d.id;Object.assign(target,{x:d.center[0],y:d.center[1],z:d.zoom});clampView(target)}
function zoom(by,x=800,y=450){
 clear();const [a,b]=world(x,y)
 target.z=clamp(target.z*by,1,3.2)
 target.x=a-(x-800)/target.z;target.y=b-(y-450)/target.z;clampView(target)
}
let clockTime=new Date()
function pause(){paused=!paused;buttons.pause.ariaLabel=paused?'继续':'暂停'}
for(const d of districts)button(d.id,d.name,()=>focus(d))
button('reset','全景',reset);button('minus','缩小',()=>zoom(1/1.35));button('plus','放大',()=>zoom(1.35));button('pause',paused?'继续':'暂停',pause)
function coords(e){const b=el.getBoundingClientRect();return [(e.clientX-b.x)/b.width*W,(e.clientY-b.y)/b.height*H]}
function pick(x,y){
 const p=spots(t)
 if(Math.hypot(p.train.x-x,p.train.y-16-y)<45)return 'train'
 if(Math.hypot(p.boat.x-x,p.boat.y-12-y)<53)return 'boat'
 return ''
}
el.onpointerdown=e=>{
 if(e.button!==0)return
 const [x,y]=coords(e);drag={x,y,cx:camera.x,cy:camera.y};moved=0
 el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'
}
el.onpointermove=e=>{
 const [x,y]=coords(e)
 if(!drag){
 const h=pick(...world(x,y))
 el.style.cursor=h?'pointer':'grab'
 hint.style.opacity=h?'1':'0'
 if(h){hint.innerText=h==='train'?'跟随小火车':'跟随渡船';hint.style.left=(x/W*100)+'%';hint.style.top=(y/H*100-5)+'%'}
 return
 }
 const dx=x-drag.x,dy=y-drag.y
 moved=Math.max(moved,Math.hypot(dx,dy))
 if(moved>4){
 clear();Object.assign(target,{x:drag.cx-dx/camera.z,y:drag.cy-dy/camera.z,z:camera.z});clampView(target);Object.assign(camera,target)
 }
}
el.onpointerup=e=>{
 if(!drag)return
 drag=null;el.style.cursor='grab'
 const pos=world(...coords(e)),h=pick(...pos)
 if(moved<5&&h){if(tracking===h)return reset();clear();tracking=h;target.z=2.05}
}
el.onpointercancel=()=>{drag=null};el.onpointerleave=()=>{hint.style.opacity=0}
document.querySelector('main').onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0015,-.5,.5)),...coords(e))}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Home'||e.key==='0')reset()
 else if(e.key>='1'&&e.key<='3'&&e.key.length===1)focus(districts[Number(e.key)-1])
 else if(e.key==='='||e.key==='+')zoom(1.27)
 else if(e.key==='-')zoom(1/1.27)
 else if(e.code==='Space'&&e.target===document.body){e.preventDefault();pause()}
})
let last=performance.now(),frozen=''
function paint(now,initial=false){
 const dt=Math.min((now-last)*.001,.08)
 if(!initial&&dt<.031){requestAnimationFrame(paint);return}
 last=now
 if(!paused){t+=dt;clockTime=new Date()}
 const positions=spots(t)
 if(tracking){const v=positions[tracking];target.x=v.x;target.y=v.y-20;clampView(target)}
 for(const k of ['x','y','z']){camera[k]+=(target[k]-camera[k])*(1-Math.exp(-dt*8.7));if(Math.abs(target[k]-camera[k])<.0008)camera[k]=target[k]}
 clampView(camera)
 // Pausing stops both motion and repeated painting. Camera and button
 // changes can still redraw the same instant without advancing the tide.
 if(paused){
  const next=[camera.x,camera.y,camera.z,active,hover,tracking].join('|')
  if(next===frozen){requestAnimationFrame(paint);return}
  frozen=next
 }else frozen=''
 c.setTransform(el.width/W,0,0,el.height/H,0,0)
 c.save();c.translate(800,450);c.scale(camera.z,camera.z);c.translate(-camera.x,-camera.y)
 c.drawImage(ground,0,0,W,H)
 drawWater(c,t,camera)
 crossingWater(c,t,positions.boat)
 c.drawImage(objects,0,0,W,H)
 motion(c,t,clockTime,positions)
 c.restore()
 c.fillStyle='#fff3d90d';c.fillRect(0,0,W,H)
 c.fillStyle=grain;c.fillRect(0,0,W,H)
 areaLabels()
 for(const d of districts){
  if(!active||active===d.id)pin(d)
  else buttons[d.id].hidden=true
 }
 identity();controls()
 requestAnimationFrame(paint)
}
window.addEventListener('resize',arrange)
arrange();paint(last,true)
el.dataset.ready='true'
