import {pen,clamp,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {ink,ivory,cream} from './coats.js'

const routes=[
 // id, height, left, right, left depth, rise, strides, walk, pause, offset
 ['cow',110,-278,-44,-36,23,9,12,9,5],
 ['lamb',85,119,318,-29,-20,10,10,7,20],
 ['chick',48,-234,-22,77,22,14,6.4,4.3,4],
 ['pip',48,36,245,114,-29,15,7.1,5.4,16]
]
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const mod=(n,d)=>((n%d)+d)%d
export function pastureAt(t,sky={}){
 return routes.map(([id,h,left,right,y0,rise,count,walk,pause,offset],i)=>{
  const half=walk+pause, clock=mod(t+offset,2*half),local=clock%half
  // Integrate a trapezoidal speed curve. Stop at a four-foot support pose.
  let q=clamp(local/walk),r=.1
  const u=(q<r?q*q/(2*r):q>1-r?1-r-(1-q)**2/(2*r):q-r/2)/(1-r)
  const forward=clock<half, p=forward?u:1-u, rest=local-walk
  // Alternate a turn towards the viewer with a turn through the back.
  const turn=smooth(1+(rest-pause+.12)/(i<2?1.65:1.15))
  const startYaw=(forward?.5:-.5)*Math.PI
  const yaw=startYaw-turn*Math.PI,dir=Math.sin(yaw)<0?-1:1
  const night=(sky.daylight??1)<.32
  const nap=night||Math.floor((t+offset)/half)%4===i
  const settle=smooth(rest/.87)*smooth((pause-rest-1.77)/.74)
  const time=t+offset*.74, peck=Math.sin(time*(i>1?10:3.8))
  return {id,h,x:left+(right-left)*p,y:y0+rise*p,dir,time,step:u*count,
   stride:(right-left)/count,slope:rise/(right-left), moving:Math.min(1,q/r,(1-q)/r),
   yaw,turn,pivot:Math.abs(Math.cos(yaw)),doze:nap?settle:0,
   dip:nap?0:settle*(i>1?.55+.45*peck:.92+.08*peck),
   shut:(nap&&settle>.55)||mod(time,3.36+i*.37)<.14}
 })
}

const soot='#625856',warm='#b78662',blush='#ebb29e',wool='#fff9e9'
export function drawPastureAnimal(c,a,t,sky){
 const {at,oval}=pen(c),{paint,trace}=nib(c,ink,2)
 const {time:s,dir,step,moving,dip,doze,shut}=a
 const cow=a.id==='cow',bird=a.id==='chick'||a.id==='pip'
 const sway=Math.sin(s*2.2),flick=Math.sin(s*16)*Math.max(0,Math.cos(s*1.87))**10
 const bounce=Math.cos(step*tau*2)*moving
 const yaw=a.yaw??dir*Math.PI/2, side=Math.sin(yaw),front=Math.cos(yaw)
 const bob=doze*5+.84*sway+bounce
 // The neck turns ahead of the shoulders. Walking animals glance slightly
 // towards the viewer, but the face stays centred at both poles.
 const look=yaw-side*.57-.17*Math.sin((a.turn||0)*tau)
 const face=Math.sin(look),gaze=Math.cos(look),profile=Math.abs(face)
 const width=Math.hypot(side,front*(cow?.65:bird?.94:.8))

 function eyes(gap,k=1){
  for(const d of [-1,1]){
   const visible=smooth((gaze-d*face*.68+.03)/.4)
   if(!visible)continue
   at((face*1.33+d*gaze)*gap,d*.21*face,()=>{
    oval(d*4*gaze,4,3.6,1.9,'#f0aa9596')
    if(shut)trace('M-3 -.2 Q-.5 2.6 3 0',1.85)
    else oval(0,0,2,2.32,ink)
   },k*visible,0,k)
  }
 }
 // Each foot has a longitudinal and transverse offset. During a pivot
 // alternate short planted intervals with swings to the next bearing.
 function foot(end,d){
  const phase=(step+(d>0?.5:0)+(end>0?.25:0))%1
  const support=bird?.56:.75,swing=clamp((phase-support)/(1-support))
  const dx=a.stride*(support/2-phase+smooth(swing))
  const length=cow?29:bird?0:18,hip=end*length-(cow?9:bird?0:5)
  const span=d*(cow?15:bird?5:11)
  const project=(angle,fwd)=>({
   x:fwd*Math.sin(angle)+span*Math.cos(angle),
   z:fwd*Math.cos(angle)-span*Math.sin(angle)
  })
  const joint=project(yaw,hip)
  const turn=a.turn||0
  const offset=(d<0)!==(end>0)?.5:0
  const beat=turn*4+offset
  const push=clamp((beat%1-.5)*2)
  const bearing=yaw+(beat%1-offset-smooth(push))*Math.PI/4
  const toe=project(bearing,hip+dx)
  const lift=Math.sin(Math.PI*swing)**2+Math.sin(Math.PI*push)**2
  return {end,x:toe.x,z:toe.z,root:joint.x,
   y:toe.z*.16-(bird?1:4)+dx*a.slope*Math.sin(bearing)-lift*(cow?6:4),lift}
 }
 function hoof({end,x,y,z,root,lift}){
  const far=z<0,k=cow?6:4.5
  const top=(cow?-34:-27)+bob-y
  const dx=root-x
  // Solve the knee in the projected limb plane, with opposite flexion
  // for the front knee and rear hock.
  const reach=Math.hypot(dx,top+4)||1
  const bend=end*side*Math.sqrt(Math.max(0,(cow?17:13.5)**2-reach**2/4))*(.33+.5*lift)
  const knee=dx/2-bend*(top+4)/reach,mid=(top-4)/2+bend*dx/reach
  at(x,y,()=>{
   const path=new Path2D()
   path.moveTo(dx-k-2,top)
   path.quadraticCurveTo(knee-k,mid,-k,-5)
   path.bezierCurveTo(-k,1,-k+1,1,k-1,0)
   path.quadraticCurveTo(k+2,0,k,-6)
   path.quadraticCurveTo(knee+k,mid,dx+k+2,top)
   path.closePath()
   c.fillStyle=far?(cow?'#e4d5bf':'#b98965'):(cow?ivory:'#ebbe8e')
   c.fill(path)
   c.save();c.clip(path);c.fillStyle=soot;c.fillRect(-10,-5,20,9);c.restore()
   c.strokeStyle=ink;c.lineWidth=1.86;c.stroke(path)
  })
 }
 // Sweep an opaque edge over the flank as the head or tail moves in front.
 const over=smooth((front+.61)/.34),tailOver=smooth(-front/.36)
 function overlay(draw,weight,back=false){
  if(!weight)return
  if(weight===1)return draw()
  const dir=(back?-1:1)*Math.sign(side)
  const reach=bird?18:cow?57:41
  const edge=dir*reach*(1-weight),mid=bird?3:cow?-46:-34
  c.save()
  c.beginPath()
  c.moveTo(edge,mid-120)
  c.quadraticCurveTo(edge-15*dir,mid,edge,mid+120)
  c.lineTo(dir*150,mid+120);c.lineTo(dir*150,mid-120)
  c.clip();draw();c.restore()
 }
 function chicken(){
  const gold=a.id==='chick',body=gold?'#ffe394':'#fff4cf'
  const dy=-20+doze*3+bounce*1.1
  for(const {x,y,root} of feet){
   c.beginPath();c.moveTo(root,dy+7);c.lineTo(x,y-1);c.lineTo(x+3*side,y)
   c.moveTo(x,y-1);c.lineTo(x-1.5,y)
   c.strokeStyle=ink;c.lineWidth=1.72;c.stroke()
  }
  function tail(){
   at(-15*side,-front*6,()=>paint('M-5 5 Q-9 -8 0 -4 Q8 -7 5 6',body,1.65),1,-side*.7)
  }
  function head(){
   at(side*(5+dip*5),-7+dip*11+doze*3+front*4,()=>{
    paint('M-4 -10 Q-9 -18 -2 -14 Q1 -20 3 -14 Q9 -15 5 -10','#e58b62',1.55)
    paint('M-13 0 Q-13 -12 0 -12 Q14 -12 14 1 Q15 11 1 11 Q-14 11 -13 0Z',body,1.78)
    if(gaze>-.25){
     eyes(5.5,.72)
     at(face*12,3,()=>paint('M-4 0 Q0 -3 4 0 Q0 6 -4 0Z','#f2a045',1.35),smooth((gaze+.25)/.45),0,1)
    }
   },1,face*(dip*.83+.08*sway))
  }
  at(0,dy,()=>{
   if(tailOver<1)tail()
   if(over<1)head()
   at(0,0,()=>paint('M-16 -1 C-13 -14 9 -13 14 -2 Q22 15 1 16 Q-21 16 -16 -1Z',body,1.8),width,0,1)
   for(const d of [-1,1]){
    const visible=smooth((.44-d*side)/.58)
    if(visible)at(-6*side+13*d*front,3,()=>paint('M5 -2 Q-1 -7 -7 0 Q-8 6 0 5 Q4 5 5 2',gold?'#ffce77':'#f8db9f',1.52),
     -d*visible*(.52+.48*Math.abs(side)),side*(.14*sway+.3*bounce),1)
   }
   overlay(head,over)
   overlay(tail,tailOver,true)
  })
 }
 function tail(){
  if(!cow)return at(-34*side,-32-front*7,()=>oval(0,0,7,6,wool,ink,1.85,.26*sway))
  at(-54*side,-57-front*8,()=>{
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-10*side,6,-9*side,22)
   c.strokeStyle=ink;c.lineWidth=3;c.stroke()
   at(-9*side,0,()=>paint('M0 19 Q-8 24 -2 32 Q6 29 0 19Z',soot,1.8))
  },1,.22*sway+.15*flick,1)
 }
 // Project markings in coat coordinates. At each height, the visible half
 // of a horizontal ellipse has its own tangent longitude. Clamp at that
 // tangent so a patch rolls over the silhouette instead of sliding off it.
 function patch(cx,cy,rx,ry,angle,longitude,spread,y,h,phase=0){
  const delta=Math.atan2(Math.sin(longitude+angle),Math.cos(longitude+angle))
  if(Math.abs(delta)>Math.PI/2+spread*1.3)return
  const path=new Path2D()
  for(let i=0;i<48;i++){
   const a=i*tau/48
   const r=1+.13*Math.sin(a*3+phase)+.07*Math.cos(a*5-phase)
   const lat=clamp(y+h*r*Math.sin(a),-1,1)
   const lon=clamp(delta+spread*r*Math.cos(a),-Math.PI/2,Math.PI/2)
   const x=cx+rx*Math.sqrt(Math.max(0,1-lat**4))*Math.sin(lon)
   path.lineTo(x,cy+lat*ry)
  }
  path.closePath();c.fillStyle=soot;c.fill(path)
 }
 const torso=cow?'M-59 -44 C-59 -69 -40 -79 -10 -77 C18 -79 39 -69 41 -42 Q44 -15 9 -15 C-21 -14 -61 -9 -59 -44Z':
  'M-36 -27 Q-44 -37 -36 -44 Q-37 -56 -25 -57 Q-21 -66 -10 -62 Q0 -69 9 -61 Q22 -64 24 -53 Q36 -47 31 -37 Q37 -24 24 -20 Q22 -9 9 -13 Q1 -6 -10 -12 Q-20 -7 -26 -15 Q-37 -14 -36 -27Z'
 const coatAngle=Math.atan2(side,front*(cow?.65:.8))
 const torsoX=(cow?9:3)*(width-side)
 function dairy(){
  paint(torso,ivory)
  c.save();c.clip(new Path2D(torso))
  const spot=(...args)=>patch(-9,-46,51,35,coatAngle,...args)
  spot(-2.47,.57,-.42,.57,1)
  spot(-1.23,.41,-.87,.56,2)
  spot(-1.57,.35,.87,.41,3)
  spot(-1.83,.084,.15,.1)
  spot(2.32,.51,-.49,.57,2)
  spot(1.25,.46,-.74,.52,1)
  spot(1.8,.38,.87,.48)
  spot(1.92,.085,.21,.11)
  c.restore();trace(torso)
 }
 const tilt=face*(cow?.028*sway+.38*dip+.14*doze:.065*sway+.43*dip+.19*doze)
 const skull=cow?'M-29 0 Q-28 -27 -2 -26 Q28 -28 30 1 Q33 25 4 25 Q-31 27 -29 0Z':
  'M-20 0 Q-20 -19 0 -18 Q21 -18 21 0 Q24 19 2 19 Q-21 20 -20 0Z'
 const hx=(cow?40+10*dip:24+8*dip)*side
 const hy=cow?-64+33*dip+doze*11+1.2*bounce+front*12:-46+22*dip+7*doze+bounce+front*9
 // A tapered throat connects the withers and lower jaw even while grazing.
 function neck(){
  const baseX=(cow?26:16)*side,baseY=cow?-42:-32
  const dx=hx-baseX,dy=hy-baseY
  const length=Math.hypot(dx,dy)
  if(length<1)return
  const r=cow?14:10
  at(baseX,baseY,()=>{
   const bridge=new Path2D()
   bridge.arc(0,0,r,Math.PI/2,-Math.PI/2)
   bridge.quadraticCurveTo(length*.5,-r*.78,length,-r)
   bridge.lineTo(length,r)
   bridge.quadraticCurveTo(length*.5,r*.78,0,r)
   c.fillStyle=cow?ivory:wool;c.fill(bridge)
  },1,Math.atan2(dy,dx))
 }
 function cowHead(){
  at(hx-(9+dip*8)*side,hy+24-14*dip,()=>{
   const collar={summer:'#7cb6ae',autumn:'#d88644',winter:'#ba5951'}[sky?.season]||'#c66d4e'
   paint('M-12 -13 Q-13 1 5 4 L9 -1 Q-7 -5 -6 -15Z',collar,1.6)
   if(sky?.season==='winter')trace('M-9 -12 Q-8 -2 2 1',1.7,cream)
   paint('M-4 4 Q-4 -3 2 -2 Q7 -2 7 4 L9 8 Q2 11 -6 8Z','#efbe5b',1.7)
   trace('M-2 6 L5 6',1.35)
  })
  at(hx,hy,()=>{
   for(const d of [-1,1]){
    at(d*(16-5*profile),-20-d*face*3,()=>paint('M-5 1 Q-7 -4 3 -12 Q6 -14 6 -9 Q6 2 1 4Z','#f2d19c',1.85),d,0,1)
    at(d*(23-6*profile)-face*6,-15-d*face*4,()=>{
     paint('M0 -2 Q7 -10 18 -3 Q19 6 8 7 Q3 7 0 3Z',soot)
     trace('M6 2 Q10 -1 14 1',2,blush)
    },d,.1*d*sway+(d<0?.32*flick:0),1)
   }
   const nose='M-18 0 Q-17 -10 0 -9 Q17 -10 18 0 Q19 11 0 11 Q-19 12 -18 0Z'
   const nx=(20+6*smooth((.55-gaze)/.55)-9*smooth(-gaze/.7))*face
   const ny=14-7*smooth(-gaze/.53)+.85*dip*Math.sin(s*9),nw=.68+.32*gaze
   function muzzle(){
    at(nx,ny,()=>{
     paint(nose,'#f5c4b6',1.86)
     for(const d of [-1,1])oval(7*d,-1,1.7,2.1,'#794c3c',null,0,d*.36)
     trace('M-3 4 Q0 6 3 4',1.45)
    },nw,0,1)
   }
   // When viewed from behind, the nose is visible only past the cheek.
   if(gaze<.28)muzzle()
   paint(skull,ivory)
   c.save();c.clip(new Path2D(skull))
   patch(0,0,30,29,look,-1.22,.61,-.77,.45)
   patch(0,0,30,29,look,1.19,.61,-.85,.5,2)
   c.restore();trace(skull)
   if(gaze>.3)at(face*14,0,()=>trace('M-5 -20 Q-3 -17 1 -19 M3 -19 L5 -21',1.4,'#ab9280'))
   at(0,-2,()=>eyes(12))
   if(gaze>=.28)muzzle()
   else if(gaze>-.12){
    c.save()
    const mask=new Path2D()
    mask.rect(-60,-60,120,120)
    const cheek=new Path2D(),scale=smooth((.28-gaze)/.4)
    cheek.addPath(new Path2D(skull),new DOMMatrix().scale(scale))
    mask.addPath(cheek)
    c.clip(mask,'evenodd');muzzle();c.restore()
    const rim=new Path2D()
    rim.addPath(new Path2D(nose),new DOMMatrix([nw,0,0,1,nx,ny]))
    c.save();c.clip(rim)
    c.strokeStyle=ink;c.lineWidth=1.86;c.stroke(cheek);c.restore()
   }
  },1,tilt)
 }
 function sheep(){
  paint(torso,wool)
  c.save();c.clip(new Path2D(torso))
  for(const [lon,y] of [[-2.38,-36],[-1.74,-25],[-1.86,-49],[1.29,-36],[1.77,-48],[2.17,-26],[3.14,-50],[0,-28]]){
   const z=Math.cos(lon+coatAngle)
   if(z>0)at(-3+31*Math.sin(lon+coatAngle),y,()=>trace('M-5 -2 Q0 4 5 -2',1.55,'#c9a985'),z,0,1)
  }
  c.restore()
 }
 function lambHead(){
  at(hx,hy,()=>{
   for(let d of [-1,1])at(d*(17-4*profile)-face*5,-8-d*face*4,()=>{
    paint('M-1 -3 Q11 -6 12 7 Q3 12 -1 4Z',warm,1.86)
    trace('M3 1 L7 4',1.6,blush)
   },d,d*.2*(sway+flick),1)
   paint(skull,wool)
   c.save();c.clip(new Path2D(skull))
   oval((1-gaze)*30*Math.sign(face),0,23+8*profile,23,'#edc596')
   c.restore();trace(skull)
   paint('M-19 -5 Q-28 -10 -20 -18 Q-20 -25 -11 -25 Q-6 -32 3 -27 Q14 -30 16 -22 Q25 -22 22 -12 Q23 -4 15 -5 Q10 0 4 -6 Q-4 0 -10 -6 Q-15 -2 -19 -5Z',wool)
   trace('M-8 -17 Q-6 -12 -1 -16 Q4 -20 0 -22',1.43,'#c3a37d')
   at(0,2,()=>eyes(8,.88))
   if(gaze<=-.3)return
   at(face*15,0,()=>trace('M-3 6 L0 8 L3 6 M0 8 L0 10 Q-2 13 -4 10 M0 10 Q2 13 4 10',1.65),smooth((gaze+.3)/.55),0,smooth((gaze+.3)/.4))
  },1,tilt)
 }
 const feet=[]
 for(const end of bird?[0]:[-1,1])for(const d of [-1,1])feet.push(foot(end,d))
 feet.sort((a,b)=>a.z-b.z)
 oval(0,-1,width*(cow?62:bird?19:40),cow?11:bird?5:8,'#6850362e')
 if(bird)return chicken()
 feet.forEach(hoof)
 at(0,bob,()=>{
  if(tailOver<1)tail()
  at(torsoX,0,cow?dairy:sheep,width,0,1)
  // The raised shoulder occludes progressively more of the throat and
  // cheek. Its boundary follows the same outline as the visible coat.
  const occlusion=smooth((-front-.22)/.52)
  c.save()
  const shoulder=new Path2D()
  if(occlusion){
   const x=(cow?9:3)*side,y=cow?46:36
   shoulder.addPath(new Path2D(torso),new DOMMatrix([width*occlusion,0,0,occlusion,
    torsoX*occlusion-x*(1-occlusion),-y*(1-occlusion)]))
   const mask=new Path2D(shoulder)
   mask.rect(-140,-150,280,200)
   c.clip(mask,'evenodd')
  }
  neck()
  if(cow)cowHead()
  else lambHead()
  c.restore()
  if(occlusion){
   const silhouette=new Path2D()
   silhouette.addPath(new Path2D(skull),new DOMMatrix().translate(hx,hy).rotate(tilt*360/tau))
   c.save();c.clip(silhouette)
   c.strokeStyle=ink;c.lineWidth=1.8;c.stroke(shoulder)
   c.restore()
  }
  overlay(tail,tailOver,true)
 })
}
