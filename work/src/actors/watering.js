import {clamp} from '../render/pen.js'
import {rackGrip,canInHand} from '../render/watering.js'

const mix=(a,b,t)=>a+(b-a)*t
const ease=(x,a,b)=>{
 const u=clamp((x-a)/(b-a))
 return u*u*(3-2*u)
}

// The same hand stays on the handle from pickup to return. A single
// planting has its own time base, independent of the wallpaper frame rate.
export function wateringPose(w){
 const pour=w.stage==='pour'||w.stage==='lower',rack=w.stage==='take'||w.stage==='put'
 const age=w.time||0,p=w.progress||0,q=w.stage==='put'?1-p:p
 const reach=rack?ease(q,.09,.45):1
 const onBench=rack?1-ease(q,.55,.98):0
 const lift=pour?ease(p,.06,.32)*(1-ease(p,.75,.97))*(1-ease(w.release||0,0,1)):0
 const flow=w.stage==='pour'?ease(p,.26,.33)*(1-ease(p,.72,.8)):0
 const sway=Math.sin(age*2.26)*lift
 return {...w,pour,rack,reach,onBench,lift,flow,age,sway,visible:canInHand(w),
  bend:lift*(.26+.034*sway)+onBench*reach*.21,nod:.09*lift+.065*onBench*reach}
}

export function gripCan(arm,w,view,point,joint,t){
 if(arm.grip||arm.d!==w.hand)return
 const {dir,lift,flow,reach,onBench,sway}=w
 const {shoulder,elbow,wrist,hand}=arm
 // A hanging can clears the coat and swings less than a free arm.
 const carry=point(24*arm.d,14+1.65*Math.sin(4.25*t),-36.5+.64*Math.sin(3.7*t))
 const liftX=dir*(36+1.15*sway),liftY=-62.6-.77*sway
 const raised=w.pour?lift:onBench
 const gx=w.rack?w.x+rackGrip.x:liftX,gy=w.rack?w.y+rackGrip.y:liftY
 const target={x:mix(carry.x,gx,raised),y:mix(carry.y,gy,raised),
  z:mix(carry.z,shoulder.z-6,raised)}
 const hinge=joint(shoulder,target,14.4,17.3,-view.dx*.78)
 hinge.z=mix(shoulder.z,target.z,.54)
 for(const axis of ['x','y','z']){
  const end=mix(target[axis],hinge[axis],4.4/17.3)
  elbow[axis]=mix(elbow[axis],hinge[axis],reach)
  wrist[axis]=mix(wrist[axis],end,reach)
  hand[axis]=mix(hand[axis],target[axis],reach)
 }
 arm.angle=Math.atan2(wrist.x-hand.x,hand.y-wrist.y)
 arm.task='water'
 arm.direction=dir
 if(!w.visible)return
 const side=mix(clamp(view.dx*1.52,-1,1),w.rack?1:dir,raised)
 const tilt=mix(.052*Math.sin(t*3.15),(.48+.035*sway)*dir,lift)*(1-onBench)
 arm.can={x:hand.x,y:hand.y,side,angle:tilt,flow,age:w.age,
  soil:flow?{x:dir*80+4.5*sway,y:w.y-26+Math.sin(w.age*2.5)*1.3}:null}
}
