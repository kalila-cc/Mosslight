import {clamp} from '../render/pen.js'

// Wind is sampled at a fixed point in the world, never at the camera or
// from a frame counter. A lull and the following gust cross a whole street.
const strength={spring:.54,summer:.46,autumn:.68,winter:.55}
const weather={clear:1,cloud:1.1,fog:.34,rain:1.25,storm:1.72,snow:.84}
export function breeze(t,sky={},x=0,y=0){
 const wet=sky.kind==='rain'||sky.kind==='storm',frost=sky.kind==='snow'
 const time=t-(x+.29*y)/324
 const phase=time*.93+.43*Math.sin(.32*time)+.31*Math.sin(time*.51)
 const gust=.5+.32*Math.sin(phase)+.18*Math.cos(phase*1.84+.52)
 const day=.82+.18*(sky.daylight??1)
 const force=(strength[sky.season]??.52)*(weather[sky.kind]??1)
 const speed=clamp(force*day*(.36+1.29*gust),0,1)
 const cloth=speed*(wet?.74:frost?.81:1)
 // The arm and cups use a phase, not time multiplied by a changing speed.
 // This curve has a positive derivative, including in the quiet intervals.
 const turn=time-.35*Math.cos(phase)+.106*Math.sin(phase*1.84+.52)
 return {time,phase,gust,speed,cloth,wet,frost,turn,drive:.14+1.58*clamp(day*force,0,.94),side:windSide(sky,x)}
}

// The east beach gets the onshore wind from the bay. Fade through a
// sheltered strip before reaching the inland streets.
export function windSide(sky,x){
 if(sky.region&&sky.region!=='town')return 1
 const coast=clamp((x-4640)/488)
 return 1-2*coast*coast*(3-2*coast)
}

// Positive deflection is downwind. A pendulum passes through vertical
// on the return stroke. Length and a small phase offset separate neighbours.
export function sway(air,rate=2.9,offset=0){
 const t=air.time*rate+offset
 return air.side*air.speed*(.43+.55*Math.sin(t+.38*Math.cos(air.phase))+.21*Math.sin(t*1.53+.6))
}

// Integrate a change of weather over elapsed time. A heavier mill takes
// longer than the wind cups to catch up. No fixed steps, wrap or reset
// when the camera changes or a new weather report arrives.
export function spin(frame,air,inertia){
 const dt=air.time-frame.lastTime
 if(!(dt>=0)){
  frame.rotation=air.turn*air.drive
  frame.rate=air.drive
 }else if(dt>0){
  const eased=-Math.expm1(-dt/inertia)
  const mean=air.drive+(frame.rate-air.drive)*inertia*eased/dt
  frame.rotation+=(air.turn-frame.lastTurn)*mean
  frame.rate+=(air.drive-frame.rate)*eased
 }
 frame.lastTurn=air.turn;frame.lastTime=air.time
 return frame.rotation
}

// Summer eaves and the small sound sources share one set of hooks.
const eaves={
 tent:[[-84,-134,1.01]],mill:[[-80,-121,.86]],stall:[[92,-101,.94]],
 shop:[
  [[-157,-104,.91],[157,-104,.76]],[[-168,-130,1.18]],
  [[-165,-124,1.06],[162,-124,.9]],[[-153,-131,1.13],[153,-131,.9]]
 ]
}
export const glassHooks=(type,v)=>type==='shop'?eaves.shop[v]:eaves[type]
export const striker=air=>sway(air,4.85,.34)

// An impulse starts from rest, then decays even while the visitor stays.
export function tug(age){
 if(!(age>0&&age<5))return 0
 return Math.sin(age*5.9)*Math.exp(-age*1.09)*Math.min(1,age*9)
}
