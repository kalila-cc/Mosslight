import {terminals} from './geography.js'
import {clamp} from '../render/pen.js'
export const services={
 rail:{title:'松林号',vehicle:'蒸汽火车',outside:'valley',dwell:28,ride:22,offset:13},
 sea:{title:'白帆号',vehicle:'木渡船',outside:'isle',dwell:10,ride:52,offset:0}
}
export function route(from,to){
 const next=from==='town'?to:'town'
 const mode=(from==='town'?to:from)==='valley'?'rail':'sea'
 return {from,next,to,mode,origin:terminals[from][mode],destination:terminals[next][mode],...services[mode]}
}
// 'left' is time to departure. 'eta' counts only to the next arrival,
// and is zero throughout the stop. Work in real ms, even in clock preview.
export function serviceAt(mode,now,from){
 const {dwell,ride,offset}=services[mode],half=dwell+ride
 const period=2000*half
 const t=(((now+1000*(offset+(from==='town'?0:half)))%period+period)%period)/1000
 const here=t<dwell,out=t>=dwell&&t<half,back=t>=half+dwell
 return {here,out,back,away:!here&&!out&&!back,left:here?dwell-t:dwell+2*half-t,eta:here?0:2*half-t,
  travel:here?0:out?(t-dwell)/ride:back?(half*2-t)/ride:1}
}

// Allow time for the two turns and the hinged gate, separate from sailing.
// A longer walk across a busy pontoon still ends before the return service.
export const boardingMs=6850,disembarkMs=6000
export const maxLandingMs=services.sea.dwell*1000-450
export const landingTime=landing=>Number.isFinite(landing?.duration)?clamp(landing.duration,disembarkMs,maxLandingMs):disembarkMs
export const unloading=(landing,now)=>landing&&Number.isFinite(landing.start)&&now>=landing.start&&now-landing.start<landingTime(landing)
export const seaTicket=t=>t.stage==='ride'&&route(t.from,t.to).mode==='sea'
const halfTrip=(services.sea.dwell+services.sea.ride)*1000
export const sailingProgress=(t,now)=>clamp((now-(t.castOff??t.departed))/Math.max(1,t.arrive-(t.castOff??t.departed)))

// A single boat, including the legs between reservations. A departure
// re-anchors the empty return timetable at its actual destination. Saving
// this anchor keeps the dock, the world map and both queues in agreement.
export function ferryClock(saved,tickets){
 const clock={epoch:Number.isFinite(saved?.epoch)?saved.epoch:0}
 if(Number.isFinite(saved?.hold))clock.hold=saved.hold
 const active=()=>tickets.find(seaTicket)
 function anchor(t){
  clock.epoch=t.arrive-(t.from==='town'?halfTrip:0)
  delete clock.hold
 }
 function schedule(now,from){
  const leg=active()
  if(leg){
   // The ticket stays live until a clear place exists for every passenger.
   // Stop the boat at the berth with them aboard even beyond normal dwell.
   if(now>=leg.arrive)return {...serviceAt('sea',leg.from==='town'?halfTrip:0,from),leg}
   const out=leg.from===from,p=sailingProgress(leg,now)
   const eta=(leg.arrive-now+(out?halfTrip:0))/1000
   return {here:false,away:false,embarking:out&&now<leg.castOff,out,back:!out,travel:out?p:1-p,eta,left:eta+services.sea.dwell,leg}
  }
  return serviceAt('sea',Math.min(now,clock.hold??Infinity)-clock.epoch,from)
 }
 function weather(now,storm){
  if(!storm){
   if(clock.hold!==undefined){
    clock.epoch+=Math.max(0,now-clock.hold)
    delete clock.hold
   }
  }else if(clock.hold===undefined){
   // Finish the current crossing safely. Never jump back to the mainland.
   const pulse=schedule(now,'town')
   clock.hold=pulse.leg?.arrive??(now+1000*Math.min(pulse.eta,schedule(now,'isle').eta))
  }
 }
 return {clock,active,anchor,schedule,weather}
}
export function tripState(ticket,now,service=serviceAt){
 if(!ticket)return null
 const line=route(ticket.from,ticket.to)
 const wait=ticket.stage==='wait',aboard=ticket.stage==='ride'
 const pulse=service(line.mode,now,ticket.from)
 const seconds=aboard?(ticket.arrive-now)/1000:line.mode==='sea'?pulse.eta:pulse.left
 const railStart=aboard&&line.mode==='rail'&&!ticket.express?ticket.arrive-line.ride*1000:ticket.departed
 const progress=!aboard?0:line.mode==='sea'?sailingProgress(ticket,now):clamp((now-railStart)/Math.max(1,ticket.arrive-railStart))
 const boarding=aboard&&now<(line.mode==='rail'?railStart:ticket.castOff)&&now<ticket.arrive
 return {...line,...ticket,wait,aboard,progress,embarking:pulse.embarking,boarding,seconds:Math.max(0,Math.ceil(seconds))}
}
