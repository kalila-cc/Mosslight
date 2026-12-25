import {pen,clamp} from '../render/pen.js'

const mix=(a,b,q)=>a+(b-a)*q
const point=(a,b,q)=>({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q),z:mix(a.z,b.z,q)})
const ink='#60402f'

// The hip sits on the support. Bend the thigh forward in depth, let the
// shin drop over the front edge, then swing just the untethered shoes.
export function seatedLeg(leg,sit,view,t,child,joint){
 const {d,hip,knee,shoe,foot}=leg,{q,board}=sit
 const flutter=board&&child?Math.sin(t*2.9+d*1.28):0
 const kick=board?board.phi*31+1.9*flutter:Math.sin(t*1.86+d)*(.48+(child?1.26:0))
 const x=hip.x+view.dx*16+d*2.15
 const y=hip.y+6.5-d*.68*view.dx
 const step=sit.steps[d<0?0:1],drop=step.y*(1-q)-step.lift
 // The body starts to rise before the trailing foot leaves the ground.
 shoe.x=mix(shoe.x+step.x,x+d*1.45+kick,q)
 shoe.y=mix(shoe.y+drop,y+(child?19.6:22.2)-.12*kick*kick-1.45*Math.max(0,flutter),q)
 shoe.angle=mix(shoe.angle,-kick*.052-.1*view.dx+.048*d,q)
 leg.ankle={x:shoe.x+5.7*Math.sin(shoe.angle),y:shoe.y-5.7*Math.cos(shoe.angle)}
 const bent=joint(hip,leg.ankle,15.3,15.3,.64*view.dx+d*.07)
 const bend=clamp(Math.abs(drop)/3)
 knee.x=mix(mix(knee.x,bent.x,bend),x,q)
 knee.y=mix(mix(knee.y,bent.y,bend),y,q)
 knee.z=mix(knee.z,hip.z+14,q)
 leg.foot={...foot,ground:mix(foot.ground+step.y,d*-2.1*view.dx,q),lift:mix(foot.lift+step.lift,7,q)}
}

// The palms travel out before lifting. Solve to each moving palm including
// the last few units of wrist, so the forearm never folds through the cuff.
function graspCord(arm,sit,joint,child){
 const {d}=arm,{board,scale,reach:q}=sit
 if(!q)return
 if(child)arm.raglan=q
 const {u,pull,height}=sit.grip
 const x=sit.cordX+scale*(d*(board.half-pull)+u*board.x)
 const angle=-Math.atan2(u*board.x-d*pull,u*(board.y-board.top))
 holdCord(arm,{x,y:-height,angle,reach:q},joint,child)
}

export function holdCord(arm,{x,y,angle,reach:q},joint,child,sideways=false){
 const {d,shoulder}=arm
 arm.grasp=q
 const arc=Math.sin(q*Math.PI)
 const hand=point(arm.hand,{x,y,z:12},q)
 hand.x+=d*(child?4:4.7)*arc
 // The swing cords are already pulled inwards. Let the elbows open
 // while the shoulders stay relaxed under the collar.
 if(child&&sideways){
  shoulder.x+=d*2.45*q
  shoulder.y-=1.25*q
 }
 // One hand pulling a cord or net folds more into the depth plane
 // than two outstretched hands supporting a rider on the swing.
 const length=sideways?(child?15:16.9):child?18.9:21.5
 const bent=joint(shoulder,hand,child?13.1:14.65,length,-d*(.92-.46*arc))
 if(sideways){
  // Seen obliquely, the elbow stays just outside the side seam. Part of
  // the forearm now points away from the camera towards the tie point.
  const advance=(hand.x-shoulder.x)*.41
  bent.x=shoulder.x+advance
  bent.y=shoulder.y+Math.sqrt(Math.max(0,(child?13.1:14.65)**2-advance**2))
 }
 const elbow=point(arm.elbow,bent,clamp(1.65*q))
 const resting=4.4/Math.max(4.4,Math.hypot(arm.hand.x-arm.elbow.x,arm.hand.y-arm.elbow.y))
 const wrist=point(hand,elbow,mix(resting,6.1/length,q))
 arm.hand=hand
 arm.elbow=elbow
 arm.wrist=wrist
 arm.angle=Math.atan2(wrist.x-hand.x,hand.y-wrist.y)
 arm.ropeAngle=angle
}

export function seatedArms(arms,sit,project,joint,child){
 const {q}=sit
 for(const arm of arms){
  const {d}=arm
  if(!arm.hand||arm.book||arm.task)continue
  if(sit.board){
   graspCord(arm,sit,joint,child)
   continue
  }
  const hand=project(10.2*d,22,-29)
  const wrist=project(14*d,19.5,-31.3)
  const elbow=project(d*21.5,5.1,-40.2)
  const angle=Math.atan2(wrist.x-hand.x,hand.y-wrist.y)
  arm.angle+=q*Math.atan2(Math.sin(angle-arm.angle),Math.cos(angle-arm.angle))
  arm.elbow=point(arm.elbow,elbow,q)
  arm.hand=point(arm.hand,hand,q)
  arm.wrist=point(arm.wrist,wrist,q)
 }
}

// A single mitt continues the wrist contour. Only the thumb and curled
// fingers follow the slant of the rope, independently of the forearm.
export function ropeHand(c,arm,border,size=1){
 const {at,path,line}=pen(c)
 const close=clamp((arm.grasp-.48)/.52)
 const skin=border?ink:'#ffebd4'
 at(arm.hand.x,arm.hand.y,()=>{
  const wrist=5.4-(1-size)*7
  const flat=arm.raglan?1-arm.grasp:0
  const base=-(7.2-1.9*flat)/size
  path(`M${-wrist} ${base} C${-wrist} -4.8 ${-6.8+flat} -2.1 ${-6.55+flat} .5 C${-6.36+flat} 8.2 ${5.84-flat} 8.55 ${6.43-flat} 1.1 Q${6.84-flat} -.7 ${wrist} -5.4 L${wrist} ${base}`,skin,ink,1.76)
  if(arm.raglan&&!border&&close<1){
   c.globalAlpha*=1-close
   path('M-5.3 -3.4 Q-8.3 -2.2 -6.9 .7 Q-5.82 2.1 -4.1 .16',skin,ink,1.32)
  }
 },arm.d*size,arm.angle,size)
 if(!close||border)return
 at(arm.hand.x,arm.hand.y,()=>{
  c.globalAlpha*=close
  // Show a short glimpse of rope disappearing behind the curled fingers.
  line('M0 -5.3 L.15 -2.8','#946440',3.52)
  line('M0 -5.9 L.1 -2.4','#f1cf8e',1.86)
  path('M-5.85 1.35 Q-6.65 -1.7 -5 -3.35 Q-3.72 -4.9 -.92 -3.35 L1.18 -2 Q2.68 -.22 1.12 .9 Q.1 1.6 -2.62 .46',skin,ink,1.38)
  line('M5.34 -1.7 Q4.04 -2.63 2.9 -2.42 M5.7 .93 Q4.2 -.21 2.79 .15','#a56b4c',1.08)
 },arm.d*size,arm.ropeAngle,size)
}
