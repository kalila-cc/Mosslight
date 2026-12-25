import {clamp,pen,hash} from '../../render/pen.js'
import {benchSlope} from '../../scenery/wayside.js'
import {seat} from './furniture.js'
import {spring} from '../geography.js'

function smooth(v){v=clamp(v);return v*v*(3-2*v)}

// Distances are projected onto the water surface. Feet stay at the
// navigation anchor on the bank, even while the visual rig is on the steps.
export function bathPose(a,age,remaining){
 const {x,y,seat,change,steps}=spring
 const side=Math.sign(a.x-x)||1,dir=-side
 const u=Math.min(age,remaining),enter=age<=remaining
 const window=(start,end)=>smooth((u-start)/(end-start))
 const walk=window(1.78,5.18),shift=window(1.86,4.73)
 const settle=window(4.78,steps)
 const wet=window(2.54,4.94),depth=21*wet+19.6*settle
 const angle=enter?.32+2.60*window(1.18,2.18)-2.66*window(4.42,5.74):.26
 const phase=age+hash(a.id)%37,breath=Math.sin(1.63*phase+side*2)
 const soak={
  side,enter,age,u,walk,settle,wet,depth,changed:u>=change,
  heading:dir*(angle+.14*settle*Math.sin(phase*.72+side)),
  bend:window(.12,.95)*(1-window(1.16,1.78)),
  mist:window(.63,change)*(1-window(change,1.78)),
  fold:window(change-.33,change+.36),
  bob:settle*(breath*.8+.28*Math.sin(2.91*age))
 }
 return {x:a.x+(x+side*seat-a.x)*shift,y:a.y+(y+17+side*7-a.y)*walk,soak,bath:wet,perch:0}
}

// The simulation keeps a clear patch of ground to dismount onto. Project
// the rider onto the actual plank separately, including its scale, tilt
// and movement. A changed command can interrupt any part of the transfer.
export function sittingPose(a,step,target,age,remaining,dt,k,leaving){
 const previous=step.sit
 if(!target&&!previous)return
 const human=a.species==='human'
 // Leave time to lower raised arms when a new destination cuts a swing short.
 const u=target?clamp(Math.min((age-.1)/(human?1.24:.88),remaining/.84)):
  Math.max(0,previous.u-dt*(previous.board?1.5:2.65))
 if(!target&&!u){delete step.sit;return}
 const frame=target||leaving||previous.frame
 const {type,v,seed}=frame,swing=type==='swing',bench=type==='bench'
 const slot=target?a.seat.slot:previous.slot
 const board=swing?seat(v):null
 // Leave shoulder room for winter coats, broad hats and bigger animals.
 const width=human?45.5:Math.max(38,37*k)
 const px=bench?slot*Math.max(40,width/frame.k):swing?board.x:type==='parasol'?7:-4
 const py=bench?-24+px*benchSlope(v,seed):swing?board.y-6:type==='parasol'?-20:-39
 const x=frame.x+px*frame.k,y=frame.y+py*frame.k
 const hip=human?26*k:0
 const sit={frame,u,slot,swing,board,scale:frame.k/k,
  heading:bench?-slot*.36:type==='parasol'?-.72:swing?0:.74}
 step.sit=sit
 if(!human){
  const q=sit.q=smooth((u-.13)/.87)
  const hop=Math.sin(q*Math.PI)*(swing?26:19)
  return {x:a.x+(x-a.x)*q,y:a.y+(y-a.y)*q-hop,sit,hip}
 }
 // Two small backwards steps. The palms close around the cords while
 // the soles are still planted. Reverse this order on the way down.
 const lead=smooth((u-.025)/.23),trail=smooth((u-.16)/.31),close=smooth((u-.37)/.19)
 const feet=[.57*lead+.43*close,trail]
 const walk=(feet[0]+feet[1])/2
 const q=sit.q=smooth((u-.54)/.44)
 const crouch=Math.sin(Math.PI*smooth((u-.39)/.34))*4.5
 const rise=Math.sin(q*Math.PI)*(swing?7:type==='fishing'?4:0)
 const floor=frame.y+(bench?px*benchSlope(v,seed)*frame.k:0)+(swing?1:6)
 const cx=a.x+(x-a.x)*walk
 const cy=a.y+(floor-a.y)*walk+(y+hip-floor)*q+(crouch-rise)*k
 sit.steps=feet.map((f,i)=>({x:(a.x+(x-a.x)*f-cx)/k,y:(a.y+(floor-a.y)*f-cy)/k,
  lift:i?Math.sin(Math.PI*trail)*3.5:Math.sin(Math.PI*lead)*2.7+Math.sin(Math.PI*close)*1.9}))
 if(board){
  sit.reach=smooth((u-.26)/.27)
  sit.cordX=(frame.x-cx)/k
  sit.cordY=(frame.y+board.y*frame.k-cy)/k
  // A shorter rider draws the cords slightly inward. Work in the
  // plank's frame so the taut sections and fingers share each contact.
  const child=a.id==='lang',limit=child?6:12
  const height=(child?62:61.8)-limit*Math.tanh((y+hip-cy)/(k*limit))
  const lift=sit.cordY+height
  const along=1-lift/((board.y-board.top)*sit.scale)
  const pull=child?5.85*smooth(sit.reach)*smooth(lift/32):0
  sit.grip={u:along,pull,height}
 }
 return {x:cx,y:cy,sit,hip}
}

// Keep a real ground anchor for navigation and depth, and a separate
// projected position for following, pointing, labels and light.
export function restPose(a,step,remaining,dt,furniture,age=step.age){
 const branch=a.species==='panda'&&a.activity==='perch'&&!a.moving
 const bath=a.activity==='bath'&&!a.moving
 if(bath){
  if(a.species==='human')return bathPose(a,age,remaining)
  // Only a reserved bath visit projects paws over the lip. The route
  // ends on dry ground and is also the landing if the visit is cut short.
  const q=smooth(Math.min(age,remaining)/.84),side=Math.sign(a.x-spring.x)
  const x=a.x+(spring.x+side*33-a.x)*q
  const y=a.y+(spring.bank-1-a.y)*q-14*Math.sin(Math.PI*q)
  return {x,y,bath:smooth((q-.71)/.29),perch:0}
 }
 const bed=a.activity==='hammock-seat'&&furniture.hammock
 const reach=branch?1.64:.97
 // The world clock knows when the visitor sat down. An offscreen stride
 // history may be empty when the camera returns or the app wakes.
 const q=smooth(Math.min(age,remaining)/reach)
 if(branch||bed){
  const target=branch?{x:4187,y:1134}:bed
  const anchor=branch?{x:0,y:0}:{x:bed.dx||0,y:-34+(bed.dy||0)}
  const k=target.k||1,lean=Math.sin(Math.PI*q)
  step.branchX=(target.x+k*anchor.x-a.x)*q-(branch?22:0)*lean
  step.branchY=(target.y+k*anchor.y-a.y)*(branch?smooth((q-.11)/.8):q)-(branch?17:27)*lean
  step.branchQ=q
  step.furniture=target.type
  step.frame=target
 }else{
  const f=Math.max(0,(step.branchQ||0)-dt*2.4)
  const down=f/(step.branchQ||1)
  step.branchX=(step.branchX||0)*down
  step.branchY=(step.branchY||0)*down
  step.branchQ=f
 }
 return {
  x:a.x+step.branchX,y:a.y+step.branchY,perch:step.branchQ,
  bed:step.furniture==='hammock'?step.branchQ:0,frame:step.frame,bath:0
 }
}

export function ripples(c,a,t,amount){
 if(amount<=.015)return
 const {at,oval,line}=pen(c)
 c.save();c.globalAlpha*=amount
 oval(0,-.6,32,3.6,'#85c7baad')
 for(let j=0;j<2;j++){
  const u=(t*.66+j/2)%1
  at(0,0,()=>{
   c.globalAlpha*=1-u
   line('M-18 0 Q-12 5 -5 4 M3 4 Q18 4 20 -.5','#fffee2',1.6)
  },1+u*.45,0,.56+u*.31)
 }
 c.restore()
}
