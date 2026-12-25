import {smooth} from './fairway.js'
import {services} from './timetable.js'
import {breeze,sway,tug} from '../scenery/breeze.js'
import {wet} from './geography.js'

// Shared by the visit, the clapper, the arm and the sound. A second
// visitor can listen from a little further away without grabbing the cord.
export function withinReach(a,x,y){
 const distance=Math.abs(x-a.x),front=a.y-y
 const child=a.id==='lang'
 return distance>=25&&distance<=(child?33:42)&&front>=20&&front<=(child?32:44)&&
  !(a.id==='book'&&a.x<x)
}
export const strikeTime=1.11
export function bellPose(t,sky,o,life){
 const {x,y,k}=o,air=breeze(t,sky,x,y-98*k)
 const train=sky.train
 let pull=!o.v&&train?.here?.71*tug(services.rail.dwell-train.left-.14):0
 let reach=0,visitor
 if(!wet(sky))for(const a of life?.actors||[]){
  if(a.activity!=='bell'||a.species!=='human'||a.moving||a.reaction||a.state!=='idle'||!withinReach(a,x,y))continue
  const age=life.activityAge(a)
  if(!(age>=0&&age<6))continue
  const elapsed=age-strikeTime
  const lift=smooth((age-.18)/.56)
  const flick=elapsed<0?smooth(1+elapsed/.35):Math.cos(elapsed*5.89)*Math.exp(-1.24*elapsed)
  pull=flick*Math.sign(a.x-x)
  reach=lift*(1-smooth(elapsed/.59))
  visitor=a
  break
 }
 const rock=-.053*sway(air,1.93)*(1-reach)-.068*pull
 const clapper=-.14*sway(air,2.72,-.37)*(1-reach)-.073*pull
 const end=rock+clapper
 const knob={x:x-k*(20*Math.sin(rock)+60*Math.sin(end)),y:y+k*(-98+20*Math.cos(rock)+60*Math.cos(end))}
 const hand=reach>0?{x:knob.x-visitor.x,y:knob.y-visitor.y,angle:end,reach,d:Math.sign(x-visitor.x)}:null
 return {rock,clapper,visitor,hand}
}
