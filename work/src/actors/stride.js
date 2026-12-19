import {clamp,tau} from '../render/pen.js'

// One full cycle in drawing units, lift, body rise, lateral transfer, arm swing.
const gait={
 cat:[30,5,1.6,1.3,.32], tux:[31,5.4,1.9,1.4,.35], snow:[29,4.8,1.6,1.4,.31],
 dog:[31,6,2.3,1.6,.42], pup:[30,6.1,2.5,1.65,.43], fox:[33,5,1.6,1.15,.35],
 bun:[28,6.5,3.1,1.1,.31], mouse:[25,4.9,1.9,1.1,.34], squirrel:[28,6,2.6,1.4,.39],
 bear:[31,4.4,1.5,2.3,.28], raccoon:[30,5.2,2,1.7,.34],
 duck:[24,5.4,1.7,3.2,.29], human:[44,6.4,2.35,1.35,.37]
}
// The ground is foreshortened in depth. Use the same projected length
// to advance the walk cycle and to move a planted shoe past the hip.
export const langScale=.78
const depthScale=.515, walkSupport=.56
export function humanPeriod(dy) {
 return gait.human[0]/Math.sqrt(1+(1/(depthScale*depthScale)-1)*dy*dy)
}
// d is the anatomical side (+1 on screen right when facing the viewer).
// Project the same lateral axis through all four quadrants. In profile
// only depth separates the shoes. Behind the resident their order reverses.
export function residentStance(d,dx,dy){
 return {x:8.6*d*dy,y:-2.35*d*dx}
}

// Feet belong to the resident, independent of which way the coat is drawn.
// Store contacts in town coordinates, so even a sharp change of route can't
// rotate a planted shoe. Only the airborne foot can aim at a new landing.
export function advanceFeet(s,dx,dy,distance){
 const run=s.jog||0,scale=s.bodyScale||1
 const support=walkSupport-run*.18, period=humanPeriod(dy)*scale*(1+run*.55)
 // A planted shoe can end up behind the hips at the start of a reversal.
 // Shorten that step so the other foot catches the weight before overstretch.
 const step=distance/period
 let cadence=1
 for(const foot of s.soles){
  if(foot.p==null||foot.p>=support)continue
  const ahead=period/gait.human[0]*((foot.x-s.x)*dx+(foot.y-s.y)*dy/(depthScale*depthScale))+step*gait.human[0]
  const travel=(support-foot.p)*gait.human[0]
  cadence=Math.max(cadence,travel/Math.max(1,14+ahead))
 }
 s.humanCycles+=Math.max(step,Math.min(.16,step*Math.min(4,cadence)))
 const cycle=(s.humanCycles+s.phaseOffset)%1
 for(const foot of s.soles){
  const p=(cycle+(foot.side<0?.5:0))%1
  const offset=residentStance(foot.side,dx,dy)
  offset.x*=scale;offset.y*=scale
  if(foot.p==null){
   const start=residentStance(foot.side,s.dx,s.dy)
   foot.x=s.x+start.x*scale
   foot.y=s.y+start.y*scale
   foot.launch=Math.max(support,p-step)
  }
  const landed=foot.p!=null&&p<foot.p
  if(p>support||landed){
   const remaining=(landed?0:1)+support/2-p
   const x=s.x+offset.x+dx*period*remaining
   const y=s.y+offset.y+dy*period*remaining
   if(foot.target){
    // A bend late in the swing leaves little time to redirect the shoe.
    const ax=x-foot.target.x,ay=y-foot.target.y
    const blend=Math.min(1,Math.max(landed?.45:.55*step/(step+1-p),2*distance/(Math.hypot(ax,ay)||1)))
    foot.target.x+=ax*blend
    foot.target.y+=ay*blend
   }else{
    foot.start={x:foot.x,y:foot.y}
    foot.target={x,y}
   }
   const from=foot.launch??support
   const u=landed?1:(p-from)/(1-from)
   // An interrupted stride can resume just before contact. Take a
   // smaller first step when there is little swing time remaining.
   const roll=u*u*(3-2*u)
   const first=clamp((1-from)/.20)
   foot.x=foot.start.x+(foot.target.x-foot.start.x)*roll*first
   foot.y=foot.start.y+(foot.target.y-foot.start.y)*roll
   if(landed)foot.launch=foot.target=null
  }
  foot.p=p
 }
}

export function stridePose(s,k,dir,id,t,input){
 const [length,lift,rise,sway,swing]=gait[s]||gait.cat
 const w=clamp(input?.weight??1), x=(input?.dx??dir)*dir,y=input?.dy??0
 const travel=input?(s==='duck'?(input.stepDistance??input.distance):input.distance)/k:t*length*1.25
 const human=s==='human',duck=s==='duck'
 const period=human?humanPeriod(y):length
 const cycles=(human&&input?.humanCycles!=null?input.humanCycles:travel/period)+id%113/113
 const cycle=cycles%1
 const jog=human?input?.jog||0:0
 const stance=human?walkSupport-.18*jog:.58, phase=tau*(cycle-stance/2)
 // Mirroring the coat on a bend must not swap the supporting feet.
 const mirror=human?dir:1
 const shift=Math.cos(phase)*w*mirror, pass=Math.sin(phase)*w*mirror
 const up=.5+.5*Math.cos(2*phase+.32), effort=clamp(((input?.speed??34)-20)/48)
 const energy=.86+effort*.43
 const width=12-(duck?3.2:7.5)*x*x*w
 function foot(side){
  // During double support both soles stay fixed. The return curve matches
  // the velocity at toe-off and touchdown, including for diagonal paths.
  const p=(cycle+(side*mirror<0?.5:0))%1, u=clamp((p-stance)/(1-stance))
  const reach=1+(input?.run||0)*.53
  const along=period*(stance/2-p+u*u*(3-2*u))*w*(duck?reach*(1-(.33-.24*(input?.run||0))*y*y):1)
  const arc=Math.sin(Math.PI*u)**2
  if(human){
   const d=side*dir,sole=input?.soles?.[d<0?0:1]
   const rest=residentStance(d,x*dir,y)
   const live=sole?.p!=null
   const mix=live?input.contactWeight:0
   const lateral=live?rest.x*(1-mix)+(sole.x-input.x)*mix/k:rest.x+along*x*dir
   const ground=live?rest.y*(1-mix)+(sole.y-input.y)*mix/k:rest.y+along*y
   const z=arc*(lift+7*jog)*energy*w*(1-.54*y*y)
   // For the two brief end phases of a step the heel or the toe
   // stays planted while the ankle rises. Mirror the pivot with the sole.
   const heel=clamp((.135-Math.min(p,1-p))/.135)
   const toe=clamp((.145-Math.abs(p-stance))/.145)
   const rock=(.49*toe*toe-.27*heel*heel+.41*jog*arc)*x*w
   return {side,rock,x:dir*lateral,
    y:ground-z,angle:Math.sin(u*tau)*Math.sin(Math.PI*u)*.4*x*w,lift:z,ground}
  }
  const z=arc*lift*energy*w
  const ground=along*y-side*2.1*x*w
  return {side,x:side*width+along*x,y:ground-z,
    angle:Math.sin(u*tau)*arc*.28*x*w,lift:z,ground}
 }
 const feet=[foot(1),foot(-1)]
 if(human&&feet[0].ground>feet[1].ground)feet.reverse()
 return {w,x,y,shift,pass,up,step:Math.floor(2*cycles),feet,
  bob:jog?(-rise*up*energy-5.2*jog*(1-up)+1.3*jog)*w:-w*(human?0:2.6)-rise*up*w*energy*(human?1-.32*y*y:1),
  sway:sway*shift,roll:shift*(duck?.047:.014),
  swing:swing*(pass-.13*shift)*energy,
  flick:Math.sin(phase*2-.8)*w*energy,trail:Math.sin(phase-.7)*w}
}
