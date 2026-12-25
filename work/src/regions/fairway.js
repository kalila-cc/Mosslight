import {clamp} from '../render/pen.js'
import {measure} from '../render/measure.js'
import {terminals} from './geography.js'
import {boardingMs,disembarkMs,landingTime,maxLandingMs,services} from './timetable.js'

export const seaSpan=7300
export const smooth=v=>{const p=clamp(v);return p*p*(3-2*p)}
// Smoothly open the throttle, cruise, then idle into the berth. The wake
// and atlas use this speed. Its integral lands exactly at either gangway.
const ramp=.16
export const passageSpeed=u=>smooth(Math.min(u,1-u)/ramp)
export function passageFraction(u){
 const q=clamp(u)
 if(q>.5)return 1-passageFraction(1-q)
 const t=q/ramp
 return (q<ramp?q*t*t*(1-.5*t):q-.5*ramp)/(1-ramp)
}
// The cabin centre is slightly to port of the hull centre. The atlas
// and full-size deck must agree on which seat belongs to each traveller.
const seatAt=(count,i)=>count===1?-9:i===0?-45:29
// Time runs from shore to seat. On arrival reverse only the path: riders
// stand up facing the pier, without backing out through the gate.
export function aboard(ids,member,u=1,landing=false,duration=boardingMs){
 const ms=clamp(u)*duration
 return ids.map((id,i)=>{
  const delay=i*310
  const start=(landing?300:650)+delay
  const end=duration-(landing?1530:2130)+delay
  const walk=(ms-start)/(end-start)
  const pivot=landing?0:smooth((ms-end+138)/843)
  const sit=smooth((ms-end-(landing?5:662))/490)
  return {a:member(id),seat:seatAt(ids.length,i),paired:ids.length===2,seated:passageFraction(walk),
   face:smooth((ms-start+(landing?300:640))/(landing?675:805)),
   stand:smooth((ms-start+(landing?280:620))/385)*(1-sit),
   umbrella:smooth((start+(landing?200:-118)-ms)/(landing?500:515)),
   settle:1-smooth(ms/265),weight:passageSpeed(walk),pivot,sit}
 })
}
// Waiting spots can extend well beyond the two boarding posts. Bend on
// the planks first, then cross the gap. Measure the curve so each stride
// covers the same distance even at the corner. Reverse it on arrival.
const ramps=new WeakMap()
function approach(a,cx,y,seat,count,landing){
 const x=cx+seat
 const room=count===1||landing&&a.y-y>135?0:Math.sign(seat)*(landing?7:12)
 let route=ramps.get(a)
 if(!route||route.ax!==a.x||route.ay!==a.y||route.x!==x||route.y!==y||route.room!==room){
  const dx=x-a.x,dy=y-a.y
  // Nearby marks lead straight aboard. More distant starts have both
  // control points over the turn, well inside the width of the plank.
  const s=(1-smooth((Math.abs(dx)-15)/48))/3
  const d=`M${a.x} ${a.y} C${x-2*dx*s+room} ${a.y+dy*s} ${x-dx*s+room} ${a.y+2*dy*s} ${x} ${y}`
  const path=measure(d),length=path.getTotalLength()
  const ground=[0],samples=48
  let last=a
  for(let i=1;i<=samples;i++){
   const p=path.getPointAtLength(length*i/samples)
   ground.push(ground[i-1]+Math.hypot((p.x-last.x)*.58,p.y-last.y))
   last=p
  }
  const first=path.getPointAtLength(10)
  const entry=Math.atan2(a.x-first.x,a.y-first.y)+Math.PI
  route={ax:a.x,ay:a.y,x,y,room,path,length,ground,entry}
  ramps.set(a,route)
 }
 return route
}
// Measure the actual route once. Horizontal steps cover more screen space
// than steps into the scene. The farther companion sets the travel clock.
export function gangwayDuration(port,ids,member,landing=false){
 const routes=ids.map((id,i)=>approach(member(id),port.x,port.berthY,seatAt(ids.length,i),ids.length,landing))
 const excess=Math.max(0,...routes.map(r=>r.ground.at(-1)-118))
 const extra=Math.round(excess/27*1000)
 return landing?Math.min(maxLandingMs,disembarkMs+extra):boardingMs+extra
}
export function gangwayPose(boat,passenger){
 const {a,seat,seated}=passenger
 const route=approach(a,boat.x,boat.y,seat,boat.passengers.length,boat.landing)
 const {path,length,ground}=route
 // Advance in ground space so a horizontal start doesn't cause a sprint
 // down the steep last stretch. Interpolate between the stored samples.
 const target=seated*ground.at(-1)
 let j=1
 while(j<ground.length-1&&ground[j]<target)j++
 const d=(j-1+(target-ground[j-1])/(ground[j]-ground[j-1]||1))*length/(ground.length-1)
 const p=path.getPointAtLength(d),before=path.getPointAtLength(d-10),after=path.getPointAtLength(d+10)
 return {x:p.x,y:p.y,dx:after.x-before.x,dy:after.y-before.y,
  progress:clamp((a.y-p.y)/(a.y-boat.y)),walked:boat.landing?length-d:d,route}
}

// The ramp belongs to the berth. While moored keep it down for the
// return party, including the frame when the two tickets change hands.
const openMs=605,closeMs=710
export function gateAtBerth(pulse){
 if(!pulse.here||pulse.leg||!Number.isFinite(pulse.left))return 0
 return clamp(Math.min((services.sea.dwell-pulse.left)*1000/openMs,pulse.left*1000/closeMs))
}
export function ferryPose(site,pulse,now){
 const home=site.id==='town',port=terminals[site.id].sea
 const offset=passageFraction(pulse.travel)*seaSpan
 const along=home?offset:seaSpan-offset
 const sign=home?1:-1,dir=sign*(pulse.back?-1:1)
 const speed=passageSpeed(pulse.travel)
 const gap=Math.min(along,seaSpan-along)
 const lift=clamp(gap/638)
 const y=-269*(1-(1-lift)**2)+52*Math.sin(along*.0022)*smooth(gap/800)
 const leg=pulse.leg,arrival=pulse.here&&site.landing
 const ids=(leg||arrival)?.ids||[]
 const boarding=leg&&leg.castOff>leg.departed&&now<leg.castOff
 const duration=arrival?landingTime(arrival):boarding?Math.max(boardingMs,leg.castOff-leg.departed):boardingMs
 const u=arrival?1-(now-arrival.start)/duration:boarding?(now-leg.departed)/(leg.castOff-leg.departed):1
 const berth=gateAtBerth(pulse)
 const opening=arrival?Math.max(berth,u*duration/closeMs):(leg?.gate||0)+u*duration/openMs
 const plank=ids.length?smooth(opening)*smooth((1-u)*duration/openMs):smooth(berth)
 const passengers=aboard(ids,site.member,u,!!arrival,duration)
 return {home,x:port.x+offset*sign,y:port.berthY+y,port,along,gap,speed,dir,
  tied:pulse.travel===0,plank,transfer:smooth(u),passengers,landing:!!arrival}
}
