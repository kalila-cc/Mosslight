// The stand, hit test, hand and feet all refer to the same eyepiece.
// Points are measured from the base of the tripod, before camera zoom.
export const barrelY=-75,tilt=-.34,stand=34,hinge=-69
export const eyepiece={x:-57*Math.cos(tilt),y:barrelY-57*Math.sin(tilt)}
export const focusKnob={x:eyepiece.x-1,y:eyepiece.y+22}
export function scopeStation(x,y,k){
 const at=p=>({x:x+k*p.x,y:y+k*p.y})
 const eye=at(eyepiece)
 // Profile eye relief plus the height of a slight forward lean. Both
 // sets of boots stay on the approach side of the tripod.
 return {
  adult:{x:eye.x-31,y:eye.y+83.5},child:{x:eye.x-24.2,y:eye.y+66.2},
  knob:at(focusKnob)
 }
}
