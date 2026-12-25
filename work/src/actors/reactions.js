import {clamp,pen,tau} from '../render/pen.js'
import {ball as beachBall,snack} from '../scenery/scenery.js'
import {langScale} from './stride.js'

const mix=(a,b,t)=>a+(b-a)*t
function ease(x){
 const u=clamp(x)
 return u*u*(3-2*u)
}

// Times are fractions of the interaction. The ball stays world-sized,
// while the bread is held in the local space of the free hand.
export function responsePose(a,held){
 const {kind,progress:u,dir}=a.reaction
 const ramp=(lo,hi)=>ease((u-lo)/(hi-lo))
 const pulse=(a,b,c,d)=>ramp(a,b)-ramp(c,d)
 const wave=kind==='pet'||kind==='call',eat=kind==='snack'
 const scale=a.id==='lang'?langScale:1
 const free=held?-held:a.id==='book'?-1:wave?-dir:dir
 const phase=(u-.2)*tau*(kind==='call'?2.2:3.55)
 const weight=wave?pulse(.05,.26,.74,.97):eat?pulse(.01,.19,.76,.96):0
 const bite=eat?pulse(.21,.35,.4,.49)+pulse(.51,.64,.69,.78):0
 const chew=eat?pulse(.35,.39,.51,.56)+pulse(.64,.68,.85,.94):0
 const nod=wave?weight*(.1*Math.sin(phase*.5)+.035):.17*bite+.045*chew*Math.sin(u*tau*10)
 const heading=wave?.35:eat?.6:1.37
 const smile=wave?weight>.55:eat?chew>.4:u>.49&&u<.88
 let kick=null
 if(kind==='ball'){
  // Settle the ball, load the thigh and strike before the return arc.
  const load=pulse(.17,.31,.31,.41),strike=pulse(.31,.425,.425,.58)
  const travel=clamp((u-.415)/.55)
  const bounce=travel<.56?travel/.56:travel<.85?(travel-.56)/.29:(travel-.85)/.15
  const height=17+4*bounce*(1-bounce)*(travel<.56?32:travel<.85?9:2.6)
  const push=travel*(1.55-.55*travel)
  const contact=scale<1?0:7*ramp(.36,.425)
  const x=32-3*pulse(0,.23,.31,.415)+contact+(61-contact)*push
  kick={sign:dir,load,strike,lift:4.2*load+7.7*strike,swing:16.5*strike-9.6*load,
   approach:0,lean:.065*load-.092*strike,height,x:x*dir,
   ground:3+5*push,spin:dir*(x-32)/17,opacity:1-ramp(.88,1)}
 }
 return {dir,free,kind,u,weight,phase,nod,bite,chew,scale,smile,kick,heading}
}

// Bend the elbow away from the body. Carry the palm through a lateral
// arc on its way up, so the forearm never folds through the shoulder.
export function responseArm(arm,r,head,view){
 if(arm.d!==r.free||r.kick||!arm.hand)return
 const {weight,phase,dir,bite,scale}=r
 const {shoulder,elbow,wrist,hand,d}=arm
 const eating=r.kind==='snack'
 // Wait for the chest to turn towards the caller before Lang reaches
 // out. Otherwise his waving hand crosses the back of his cap.
 const wave=scale<1&&!eating
 const k=wave?weight*ease((view.front-.02)/.89):weight
 arm.open=eating?0:ease((k-.6)/.36)
 const sway=Math.sin(phase)
 const q=4*k*(1-k)
 const mouth=scale<1?21.3:16
 const x=eating?mix(d===dir?22:12,mouth*view.three+4,bite)*dir+head.x*bite:
  d*(31+5*sway+3*q)
 const y=eating?mix(-40,head.y+1.8,bite)+1.15*r.chew*Math.sin(r.u*tau*10):
  -70+1.6*Math.cos(2*phase)+(scale<1?3:0)
 const px=mix(hand.x,x,k)+d*q*(eating?4:wave?6.3:9)
 const py=mix(hand.y,y,k)
 const dx=px-shoulder.x,dy=py-shoulder.y
 const span=Math.max(.001,Math.hypot(dx,dy))
 const armLength=scale<1?13:15
 const bend=Math.sqrt(Math.max(0,armLength**2-(.49*span)**2))
 // When the bread passes in front of the same-side shoulder,
 // the projected arm points straight out of the screen. Keep the
 // elbow on its outer side through that singularity.
 const fold=eating&&d===dir
 const side=eating?dir:d
 const ex=shoulder.x+(fold?d*(10+3*bite):.48*dx-side*dy/span*bend)
 const ey=shoulder.y+(fold?10-8*bite:.48*dy+side*dx/span*bend)
 elbow.x=mix(elbow.x,ex,k)
 elbow.y=mix(elbow.y,ey,k)
 elbow.z=mix(elbow.z,20,k)
 arm.angle=Math.atan2(elbow.x-px,py-elbow.y)
 hand.x=px;hand.y=py
 hand.z=mix(hand.z,27,k)
 wrist.x=px+4.4*Math.sin(arm.angle)
 wrist.y=py-4.4*Math.cos(arm.angle)
 wrist.z=mix(wrist.z,25,k)
 // Let the raised side of Lang's jersey unfold as he lifts his hand.
 if(wave)arm.raglan=k*ease((view.front-.63)/.27)
 arm.response=r
}

export function drawBread(c,arm){
 const {hand,response:r}=arm
 const {dir,u,bite,scale}=r
 const {at,oval,line}=pen(c)
 const first=ease((u-.35)/.065),last=ease((u-.645)/.07)
 // Start in the palm. As the wrist turns, tip the crust towards the
 // mouth even when the umbrella or the book occupies the other hand.
 const size=(.54+.32*(1-scale)*(1-bite))*(1-.33*first)*(1-last)
 const grip=mix(arm.d*2.5,dir*4.5,bite)
 const x=hand.x-grip,y=hand.y-5.3+1.1*bite
 // A few crumbs fall from the crust after each bite.
 for(const start of [.35,.645]){
  const fall=(u-start)/.083
  if(fall>0&&fall<1)at(x,y,()=>{
   c.globalAlpha*=1-fall*fall
   oval(dir*(4+fall*5),2+11*fall*fall,.95,.87,'#b6733e')
   oval(dir*(1+fall*4),5+12*fall*fall,1.05,.9,'#f8d28c')
  })
 }
 if(!size)return
 at(x,y,()=>{
  snack(c)
  if(first>.1){
   line('M-12 -6 Q-8 -3 -5 -8','#fce0a8',2)
   oval(-9,-3,1.1,1.2,'#c2774b')
  }
 },dir*size,-dir*.23*bite,size)
 const thumb=1-last
 oval(hand.x+grip*.38,hand.y-3,3.5*thumb,2.3*thumb,'#ffebd4','#60402f',1.1*thumb,-arm.d*.5)
}

// Rotate an open palm from the wrist as the elbow clears the jacket.
export function wavingPalm(c,arm){
 const {hand,response:r,d}=arm
 const {at,path,line}=pen(c)
 const k=arm.open
 if(!k)return
 // Open the fingers at the wrist without shrinking the whole palm to a dot.
 const size=r.scale<1?.82+.18*k:k
 at(hand.x,hand.y,()=>{
  if(r.scale<1)c.globalAlpha*=k
  path('M-4 3 Q-6 1 -6 -2 Q-6 -6 -4 -5 Q-4 -9 -1 -7 Q1 -10 3 -6 Q6 -7 6 -3 L5 2 Q1 6 -4 3Z','#ffebd4','#60402f',1.55)
  path('M-3 3 Q-9 0 -7 -3 Q-5 -4 -3 -1','#ffebd4','#60402f',1.4)
  line('M-1 -6 v1.7 M2.6 -5 v1.6 M-2 0 q1 -1 3 0','#c58765',.93)
 },d*size,.44*d*Math.sin(r.phase+.5),size)
}

export function returnBall(c,kick){
 const {at,oval}=pen(c)
 const {height,ground,x,spin,opacity}=kick
 at(x,ground,()=>{
  c.globalAlpha*=opacity
  oval(0,0,16-(height-17)*.18,4.5,'#624b363b')
  at(0,-height,()=>at(0,17,()=>beachBall(c)),1,spin)
 })
}
