import {stairGait} from './bather.js'
import {seatedArms,seatedLeg,holdCord} from './sitting.js'
import {castPose,gripRod} from './angling.js'
import {occupation} from './occupations.js'
import {responsePose,responseArm} from './reactions.js'
import {harvestPose,reachCrop} from './harvest.js'
import {wateringPose,gripCan} from './watering.js'
import {footwork,kickingFoot} from './football.js'
import {residentStyle} from './residentStyles.js'
import {residentStance} from './stride.js'
import {clamp} from '../render/pen.js'

function ease(x){
 x=clamp(x)
 return x*x*(3-2*x)
}

// Heading is measured on the screen from straight towards the viewer.
// Foot lift and stride weight must never rotate a face or squeeze its features.
const headings=new WeakMap()
function residentView(a,stride,t,pick,response,soak,sit,watering){
 const dir=a.dir||1
 const rest=dir*.92
 const walking=a.moving&&a.state!=='sleep'
 const idle=!walking&&!watering&&(a.state==='idle'||a.state==='rest')
 let target=stride&&(walking||idle&&dir===stride.facing)?Math.atan2(stride.dx,stride.dy):rest
 if(a.activity&&!walking&&!response&&!pick)target=dir*(a.activity==='camera'?.37:a.activity==='bath'?.12:.55)
 if(a.activity==='fishing'||a.activity==='watch-fish')target=-1.22
 if(pick)target=pick.dir*(.92+.42*pick.turn+.36*pick.bend)
 if(watering&&!walking)target=watering.dir*(watering.pour?2.13:2.02)
 if(a.id==='lang' && !walking){
  if(a.ball)target=dir*1.33
  else if(a.action==='向小船挥手')target=dir*2.58
  else if(stride?.inspect)target=dir*1.18
 }
 if(a.activity==='observing'&&!walking)target=Math.PI/2
 if(response)target=response.dir*response.heading
 // A new destination can arrive before the hands have left the ropes.
 if(sit&&!response&&(!walking||sit.reach>0))target=sit.heading
 if(soak)target=soak.heading
 let angle=target
 if(stride){
  const prev=headings.get(stride)
  const dt=prev?t-prev.t:1
  if(dt>=0&&dt<.38){
   const delta=target-prev.angle
   const arc=Math.atan2(Math.sin(delta),Math.cos(delta))
   // A stopped pedestrian looks up unhurriedly. While moving, trackSteps
   // already smooths the route, so only limit jumps when resuming a walk.
   const rate=walking||sit?5.55:3.4
   angle=prev.angle+clamp(arc*(walking?1:1-Math.exp(-dt*6.4)),-rate*dt,rate*dt)
  }
  headings.set(stride,{angle,t})
 }
 const dx=Math.sin(angle),deg=Math.acos(clamp(Math.cos(angle),-1,1))*180/Math.PI
 const sign=dx<0?-1:1
 const three=Math.sin(Math.min(90,deg)*Math.PI/180)
 const profile=ease((deg-61)/32)
 const away=ease((deg-95)/85)
 const back=ease((deg-68)/78)
 return {sign,deg,yaw:angle,front:Math.cos(angle),three,profile,away,back,
  side:sign*three*(1-away),dx}
}

// An orthographic two-link chain. The pole controls how much of the bend
// faces the camera. Keep the remaining component in depth, so a knee can
// bend forward without splaying sideways in a front view.
function joint(a,b,upper,lower,pole){
 const x=b.x-a.x,y=b.y-a.y
 const d=Math.max(.001,Math.hypot(x,y))
 const along=clamp((d*d+upper*upper-lower*lower)/(2*d),-upper,upper)
 const h=Math.sqrt(Math.max(0,upper*upper-along*along))
 const bend=clamp(pole,-1,1)
 return {x:a.x+(x*along+y*h*bend)/d,y:a.y+(y*along-x*h*bend)/d,z:h*Math.sqrt(1-bend*bend)}
}
function local(root,x,y,angle=0){
 const cos=Math.cos(angle),sin=Math.sin(angle)
 return {x:root.x+x*cos-y*sin,y:root.y+x*sin+y*cos}
}

// Rotate a local point about the spine. Positive depth is towards the
// viewer. A hand keeps its anatomical side even as it passes behind the body.
function project(root,roll,view,lateral,forward,height){
 const x=lateral*view.front+forward*view.dx
 const z=forward*view.front-lateral*view.dx
 return {...local(root,x,height+.128*z,roll),z}
}

function armPose(d,shoulder,projectPoint,view,held,gesture,shift,pass,t,roll,task,direction,jog,ball,child,salute){
 if(held===d){
  // Keep the pole outside the temple as it passes the side seam.
  // Lean out at the shoulder, then back towards the ear in profile.
  const grip=projectPoint(26*d,5.2,-43.6)
  const wrist=projectPoint(29*d,1.8,-38.8)
  const elbow=projectPoint(22.2*d,-9.8,-38.8)
  const angle=.158*d*view.front-.059*view.dx+.005*Math.sin(t*1.9)+.008*shift+roll
  // As the elbow rounds the ribs it eclipses the cuff. Finish folding
  // before the hand and sleeve overlap in the rear three-quarter view.
  const fold=clamp((elbow.z-grip.z-1)/3.8)
  return {d,shoulder,elbow,wrist,grip,angle,fold}
 }
 if(task==='book'&&d===(held?-held:1)){
  // The book is braced against the chest. Keep the same carrying arm
  // through a turn, changing hands only to make room for an umbrella.
  const book=projectPoint(6*d,20.8,-41)
  book.yaw=view.yaw+.28*d
  book.angle=roll+.049*d*view.front+.02*shift
  const elbow=projectPoint(22*d,6.8,-38.8)
  const wrist=projectPoint(19*d,18.2,-37.8)
  const edge=projectPoint(15*d,21.8,-40.6)
  const angle=Math.atan2(wrist.x-edge.x,edge.y-wrist.y)
  const hand=local(wrist,0,4.4,angle)
  hand.z=edge.z
  return {d,shoulder,elbow,wrist,angle,hand,task,book}
 }
 // The interaction targets a fixed side of the path. Screen yaw can
 // cross zero on the way to that target without swapping hands.
 const free=held?-held:direction
 if(task&&task!=='book'&&d===free){
  const elbow=projectPoint(23*d,8,-42)
  const wrist=projectPoint(18*d,19,-46)
  const angle=Math.atan2(elbow.x-wrist.x,wrist.y-elbow.y)
  const hand=local(wrist,0,4.4,angle)
  hand.z=wrist.z+.26*(wrist.z-elbow.z)
  return {d,shoulder,elbow,wrist,angle,hand,task,direction}
 }
 const wave=d===free?gesture*(1.15+.22*Math.sin(4.6*t)):0
 const swing=d*(pass-.14*shift)
 const take=ball?.approach||0,reach=d===-direction?take:0
 const lift=d===-direction?salute:0
 const upper=(.275+.63*jog)*swing-.146-.15*jog+.32*reach+lift*1.37
 const lower=(.54+.36*jog)*swing+.35+.55*jog+.67*reach+lift*(1.89+.36*Math.sin(t*8))
 const spread=.316+wave-.14*jog+(ball?.strike||0)*.16
 const bicep=child?11.65+1.8*jog:14,forearm=child?10+2*jog:13
 const forward=bicep*Math.sin(upper)+forearm*Math.sin(lower)
 const drop=bicep*Math.cos(upper)+forearm*Math.cos(lower)
 const elbow=projectPoint(d*(16.2+bicep*Math.sin(spread+.044)),bicep*Math.sin(upper),-53.6+bicep*Math.cos(upper)*Math.cos(spread))
 const wrist=projectPoint(d*(16.2+drop*Math.sin(spread)),forward,-53.6+drop*Math.cos(spread))
 const angle=Math.atan2(elbow.x-wrist.x,wrist.y-elbow.y)
 const hand=local(wrist,0,4.4,angle)
 hand.z=wrist.z+.28*(wrist.z-elbow.z)
 return {d,shoulder,elbow,wrist,angle,hand}
}

// Lift the near hand in an arc, then curl it around the adjustment knob.
// The knob is fixed to the stand, so the wrist does not bob with the torso.
function adjustFocus(arm,scope,q,child){
 const {shoulder,hand,wrist,elbow}=arm
 const arc=Math.sin(q*Math.PI)
 hand.x+=(scope.x-hand.x)*q+7*arc
 hand.y+=(scope.y-hand.y)*q+2*arc
 hand.z+=(14-hand.z)*q
 const bent=joint(shoulder,hand,child?12.4:14,child?15.5:17.5,-.94)
 const flex=ease(q*2)
 elbow.x+=(bent.x-elbow.x)*flex
 elbow.y+=(bent.y-elbow.y)*flex
 elbow.z+=(17-elbow.z)*q
 const inset=(4.4+1.38*q)/Math.max(6,Math.hypot(elbow.x-hand.x,elbow.y-hand.y))
 for(const axis of ['x','y','z'])wrist[axis]=hand[axis]+(elbow[axis]-hand[axis])*inset
 arm.angle=Math.atan2(wrist.x-hand.x,hand.y-wrist.y)
}

// Pose a resident once. Feet, trousers, cuffs and props all use these same
// joint positions in canvas units, relative to the character's ground point.
export function residentRig(a,t,dy,options,g){
 const soak=options.soak,sit=options.portrait||soak||options.fishing||a.reaction||a.harvest||a.watering?null:options.sit
 const cast=options.fishing&&!options.portrait&&!options.umbrellaSide&&!a.moving?castPose(options.fishing):null
 const scope=!options.portrait&&!a.moving&&options.scope
 const task=scope||soak||cast||sit?.swing?null:options.onGiftHand?'gift':a.id==='book'&&!a.watering&&a.state!=='sleep'?'book':null
 const pick=a.harvest&&!a.moving&&a.state==='idle'&&!task&&!options.portrait?harvestPose(a.harvest,options.umbrellaSide):null
 const watering=a.watering&&!options.portrait&&!task&&!soak?wateringPose(a.watering):null
 const response=a.reaction&&!a.moving&&a.state==='idle'&&!pick&&!watering&&!options.portrait&&!options.onGiftHand
  ?responsePose(a,options.umbrellaSide):null
 const view=residentView(a,options.stride,t,pick,response,soak,sit,watering),{side,dx}=view
 if(soak?.changed){g=stairGait(soak,view,a.id==='lang');dy=g.bob}
 const dir=soak?.changed?1:options.stride?.facing??a.dir??1
 const shift=(g?.shift||0)*dir,pass=(g?.pass||0)*dir
 const sleeping=a.state==='sleep'
 const held=(!options.portrait&&!sleeping&&options.umbrellaSide)||0
 const gesture=a.state==='chat'?(options.gesture||0):0
 const child=a.id==='lang'
 const jog=child&&!held?(options.stride?.jog??(a.running?1:0))*(g?.w||0):0
 const ball=response?.kick||(child&&!options.portrait?footwork(a):null)
 const beach=child&&!scope&&!sit&&!cast&&!response&&!ball&&!held&&!options.portrait
 const inspect=beach?ease(options.stride?.inspect||0)*(.87+.13*Math.sin(t*2.1)):0
 const salute=beach?ease(options.stride?.wave||0):0
 // Plant both feet and turn first. The neck counters the bend from the
 // hips, keeping the pupil on the sloping optical axis at full reach.
 const settle=scope?ease(Math.min((scope.age-.54)/.86,options.remaining/.85))*ease((dx-.55)/.42):0
 const brace=scope?ease(Math.min((scope.age-.36)/.46,(options.remaining-.18)/.46))*ease((dx-.13)/.78):0
 const focus=settle*(child?.17:.245)
 const resting=sit?.q||0
 const relax=sit?.frame.type==='parasol'?-.24:-.046
 const lean=((sit?.board?.phi||0)*-.71+(sit?.slot||0)*.033)*resting+(Math.sin(Math.PI*resting)*.21+relax*resting+(cast?.lean||0)+.17*jog+(ball?.lean||0)+.26*inspect)*dx
 const root={x:(g?.sway||0)*dir-27*lean,y:dy+(sleeping?2:0)+5.8*inspect+3*(soak?.bend||0)}
 const folded=cast?.seat||0,seated=folded||resting
 const bend=pick?.bend||watering?.bend||.64*(soak?.bend||0)
 // Bend from the hips while the boots stay planted in town space.
 const roll=focus+(g?.roll||0)*dir+.023*dx*(g?.w||0)+lean+bend*dx*.46
 if(settle){
  root.x-=25*Math.sin(focus)
  root.y+=settle*((child?0:2.35)-dy)-29*(1-Math.cos(focus))
 }
 if(pick||watering){
  root.x-=21*Math.sin(.46*dx*bend)
  root.y+=6*bend-29*(1-Math.cos(.46*dx*bend))
 }
 if(resting){
  root.y+=resting*(-dy*.85-29*(1-Math.cos(roll)))
 }
 if(folded){
  // Keep the pelvis on the unfolded canvas, with a shorter drop for Lang.
  root.x+=17.7*seated
  root.y+=seated*((child?5.6:8.4)-dy*.86-29*(1-Math.cos(roll)))
 }
 const torso=(x,y)=>local(root,x,y,roll)
 const pelvis=torso(0,-29),chest=torso(0,-53)
 // Shoulder turn follows the advancing arm while the feet and gaze keep
 // their heading. The waist takes up the twist below the shoulder girdle.
 const twist=-.072*(pass-.14*shift)
 const yaw=view.yaw+twist
 const upper={twist,dx:Math.sin(yaw),front:Math.cos(yaw)}
 const nod=soak?.settle?soak.settle*(.1+.048*Math.sin(soak.age*1.7)):sleeping?.15+.04*Math.sin(t*2):gesture*(.075+.07*Math.sin(4*t))
 const tilt=-focus-.195*settle+(cast?.w||0)*dx*.113+(response?.nod||0)*(a.dir||1)+(pick?.nod||watering?.nod||0)*dx+.165*inspect*dx-.054*salute*dx-(.107-.072*view.profile)*side+nod*side+.009*(g?.flick||0)-.006*shift
 // The head pivots on a short neck, not the body origin. Keep the two
 // endpoints in jacket space for the cloth and in world space for the rig.
 const neck={x:.75*upper.dx,y:-61.3,tilt}
 neck.top=local(neck,0,child?-1.45:-6.45,.63*tilt)
 const collar=torso(neck.x,neck.y)
 const head=torso(neck.top.x,neck.top.y)
 head.scale=child?1.065:1
 head.angle=roll+tilt+(ball?dx*(.055+.095*clamp((45-ball.height)/36)):0)
 const feet=ball?[-1,1].map(d=>kickingFoot(d,dir,view,ball)):g?.feet||[-1,1].map(d=>{
  const {x,y}=residentStance(d,view.dx,view.front)
  return {side:d*dir,x:x*dir,y,ground:y,lift:0,angle:0}
 })
 const legs=feet.map(foot=>{
  const d=foot.side*dir
  const hip=project(pelvis,roll,view,8.25*d,0,0)
  const rock=(foot.rock||0)*dir
  const pivot=(rock*view.sign<0?-5.3:8.2)*view.sign
  const shoe={x:foot.x*dir+pivot*(1-Math.cos(rock)),y:foot.y-pivot*Math.sin(rock),
   angle:rock+foot.angle*dir}
  // Take one short step back for balance, leaving the near foot planted.
  if(brace&&d>0){
   shoe.x-=(child?10:11.5)*brace
   shoe.y-=3.4*Math.sin(brace*Math.PI)
   shoe.angle+=.07*Math.sin(brace*Math.PI)
  }
  if(folded){
   const advance=seated*(d<0?6:3)
   shoe.x-=advance
   shoe.y-=seated*(child?3.1:0)
   shoe.angle-=seated*(child?.16:.045)
  }
  const ankle=local(shoe,0,-5.7,shoe.angle)
  const lift=clamp(foot.lift/5+Math.abs(rock)*.55)
  const knee=joint(hip,ankle,15.3,15.3,dx*(.21+.52*lift+.51*bend)+.06*d)
  if(folded){
   // Both thighs turn towards the water. The lower legs fold down,
   // with the far shoe a little farther out from under the knee.
   knee.x+=(hip.x-18.2+d*.8-knee.x)*seated
   knee.y+=(hip.y+1.2+d*.95-knee.y)*seated
  }
  const leg={d,hip,knee,ankle,shoe,foot}
  if(sit)seatedLeg(leg,sit,view,t,child,joint)
  return leg
 })
 // The near hip determines trouser occlusion in profile. On a forward
 // step the distance to the planted shoe matters more than the hip.
 const legDepth=l=>l.hip.z*.67+l.foot.ground
 legs.sort((a,b)=>legDepth(a)-legDepth(b))
 // Keep the wrist swing in the travel plane. Only the shoulder follows
 // the collar, or a second turn would carry the hand across the belt.
 const point=(x,z,y)=>project(root,roll,view,x,z,y)
 const arms=[-1,1].map(d=>{
  const shoulder=project(root,roll,upper,16.2*d,-.8,-53.6)
  const arm=armPose(d,shoulder,point,view,held,gesture,shift,pass,t,roll,task,a.dir||1,jog,ball,child,salute)
  if(settle&&d===-1&&arm.hand)adjustFocus(arm,scope,settle,child)
  if(scope&&arm.grip)arm.angle-=focus
  if(pick)reachCrop(arm,pick,view)
  if(watering)gripCan(arm,watering,view,point,joint,t)
  if(response)responseArm(arm,response,head,view)
  return arm
 })
 // The teacher tucks the book under the umbrella arm before
 // freeing her other hand to eat or wave.
 if(response&&held&&task==='book'&&!response.kick){
  const reader=arms.find(arm=>arm.book),holder=arms.find(arm=>arm.grip)
  const book=reader.book,k=response.weight
  book.x+=(holder.grip.x*.65-book.x)*k
  book.y+=(holder.grip.y+6-book.y)*k
  book.z+=(holder.grip.z-2-book.z)*k
  reader.book=null
  holder.tucked=book
 }
 if(sit)seatedArms(arms,sit,point,joint,child)
 const cord=options.cord
 if(cord?.reach&&!held&&!response&&!options.portrait){
  const arm=arms.find(arm=>arm.d===cord.d)
  if(arm.hand&&!arm.task)holdCord(arm,cord,joint,child,true)
 }
 arms.sort((a,b)=>a.elbow.z-b.elbow.z)
 const pose={id:a.id,time:t,seated,jog,ball,response,style:residentStyle(a.id,options.season),root,roll,pelvis,chest,collar,neck,head,arms,legs,view,upper,shift}
 if(cast)gripRod(pose,cast,point,joint)
 else if(!scope&&!cord&&!soak&&!sit&&!watering)occupation(a,options,pose,point)
 return pose
}
