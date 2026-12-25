import {ropeHand} from './sitting.js'
import {pen,clamp} from '../render/pen.js'

const ink='#60402f',skin='#ffebd4',milk='#fff4d9',sock='#fff',stripe='#ee9254'
// Use one continuous contour under the shorts so the shins can bend
// naturally without a joint line showing through the knee.
export function runnerLeg(c,leg,view,style){
 const {hip,knee,ankle,shoe,foot,d}=leg
 const {at,oval,line,path}=pen(c)
 const winter=style.season==='winter',cold=winter||style.season==='autumn'
 const profile=Math.abs(view.dx),half=8.95-.55*profile
 const thigh=Math.atan2(hip.x-knee.x,knee.y-hip.y),shin=Math.atan2(knee.x-ankle.x,ankle.y-knee.y)
 const key=Math.max(0,.19-foot.lift*.035)
 if(key)oval(shoe.x,foot.ground,8+profile,1.8,'rgba(80,54,32,'+key+')')
 const chain=new Path2D()
 chain.moveTo(hip.x,hip.y)
 chain.lineTo((hip.x+knee.x)/2,(hip.y+knee.y)/2)
 chain.quadraticCurveTo(knee.x,knee.y,(ankle.x+knee.x)/2,(ankle.y+knee.y)/2)
 chain.lineTo(ankle.x,ankle.y)
 const width=cold?12.3:10.8
 c.lineCap='round'
 c.lineWidth=width+3.5;c.strokeStyle=ink;c.stroke(chain)
 c.lineWidth=width;c.strokeStyle=cold?'#476764':skin;c.stroke(chain)
 at(ankle.x,ankle.y,()=>{
  // Follow the shin down into the shoe, leaving a plain white cuff.
  path('M-5.68 -9.45 Q0 -8.42 5.68 -9.45 L5.48 .4 Q0 2 -5.48 .4Z',sock,ink,1.34)
 },1,shin)
 // Each half of the shorts follows the femur. Piping runs over the
 // anatomical outer seam, disappearing around the far leg in profile.
 const outer=clamp(.5-.5*d*view.dx)
 at(hip.x,hip.y-1.8,()=>{
  const h=clamp(Math.hypot(knee.x-hip.x,knee.y-hip.y)*.62+1.5,8.7,12.4)
  const cut=new Path2D(`M-8 -7 Q-10 0 -9 ${h} Q-1 ${h+2.6} 9 ${h} Q10 1 8 -7Z`)
  c.fillStyle=style.trouser;c.fill(cut)
  c.save();c.clip(cut)
  const edge=7.45*d*view.front
  if(outer>.05)line(`M${edge} -6 l${d*.76*view.front} 21`,milk,3.2*Math.min(1,2*outer))
  c.restore()
  c.strokeStyle=ink;c.lineWidth=1.78;c.stroke(cut)
 },half/9,thigh*.82,1)
 at(shoe.x,shoe.y,()=>{
  const toe=6.9+profile*4.25
  const sneaker=new Path2D(`M-6.8 -1 Q-8 -8 -5.5 -9.6 Q-2 -8 4 -9 Q${toe} -8 ${toe} -2 Q${toe-.6} .6 1 0 Q-5 .3 -6.8 -1Z`)
  c.fillStyle=style.shoe;c.fill(sneaker)
  c.save();c.clip(sneaker)
  const facing=clamp(1-view.back)
  const bias=d*view.sign+(1-d*view.sign)*clamp(profile*1.6)
  line(`M${-3*bias} -8 Q${bias} -7 ${2*bias} -3`,stripe,2.15)
  line(`M-6 -2.9 Q1 -1.8 ${toe-1} -3`,'#bd824e',1.1)
  if(facing>.45)line('M-4.5 -6.1 L-2.4 -5.8','#e2bf92',1)
  if(view.back>0){
   c.globalAlpha*=view.back
   path('M-4 -8 Q0 -7 4 -8 L4 -4 Q1 -3 -4 -4Z',style.trouser,null)
   oval(0,-2.1,5.34,(1+clamp(foot.lift/6)*2.3)*view.back,'#c48c5b')
  }
  c.restore()
  c.lineWidth=1.88;c.strokeStyle=ink;c.stroke(sneaker)
 },view.sign,shoe.angle,1)
}

// The two cream bands belong to the sleeve fabric. Do not stamp a pair
// of horizontal stripes across the forearm during an arm swing.
export function runnerArm(c,arm,view,border,style){
 const {d,shoulder:s,elbow:e,wrist:w,hand}=arm
 const {at,line,path}=pen(c)
 const long=style.season==='winter'||style.season==='autumn'
 const far=e.z<-6&&w.z<0,tone=border?ink:far?style.shade:style.coat
 const flesh=border?ink:far?'#f6d6b8':skin
 const reach=arm.grasp||0,lift=reach||arm.raglan||0
 const open=arm.open||0
 const fore=new Path2D()
 // A raised sleeve shares its outline with the torso. Begin at the elbow.
 const bend=arm.raglan?.24:.5-.26*reach
 if(!arm.raglan)fore.moveTo(s.x,s.y)
 fore.lineTo(e.x+(s.x-e.x)*bend,e.y+(s.y-e.y)*bend)
 fore.quadraticCurveTo(e.x,e.y,e.x+(w.x-e.x)*bend,e.y+(w.y-e.y)*bend)
 // The sleeve, elbow and wrist have separate widths. Keep the grip
 // anchored to the rope as the bent arm narrows towards the palm.
 const width=long?13-3.64*lift:10.8-3.58*lift
 const edge=3.5-.44*lift
 let taper
 if(reach){
  const x=w.x-e.x,y=w.y-e.y,n=Math.max(.01,Math.hypot(x,y))
  const dx=-y/n,dy=x/n,r=width/2,end=r-.64*reach
  taper=new Path2D()
  for(const d of [1,-1]){
   const a=[e.x+x*bend+d*r*dx,e.y+y*bend+d*r*dy]
   const b=[w.x+d*end*dx,w.y+d*end*dy]
   if(d>0){taper.moveTo(...a);taper.lineTo(...b)}
   else{taper.lineTo(...b);taper.lineTo(...a)}
  }
  taper.closePath()
 }else{
  fore.lineTo(w.x,w.y)
  if(hand)fore.lineTo(hand.x+(w.x-hand.x)*.48*open,hand.y+(w.y-hand.y)*.48*open)
 }
 c.lineCap='round'
 c.strokeStyle=ink;c.lineWidth=width+edge;c.stroke(fore)
 if(taper){c.lineWidth=edge;c.stroke(taper)}
 c.strokeStyle=long?tone:flesh;c.lineWidth=width;c.stroke(fore)
 if(taper){c.fillStyle=c.strokeStyle;c.fill(taper)}
 if(hand){
  if(reach)ropeHand(c,arm,border,1-.21*reach)
  else at(hand.x,hand.y,()=>{
   path('M-5.4 -2 Q-6.4 5 -1.1 5.9 Q6 6.4 5.45 -2',flesh,ink,1.76)
   if(!border&&open<1){
    const facing=clamp(.65+.55*view.front+.02*hand.z)*(1-open)
    const thumb=-(d*view.front+.65*view.dx)
    at(0,0,()=>{
     path('M-4.3 -4 Q-8.5 -2 -5.9 1.1 Q-5 2 -3.75 1',flesh,ink,1.28)
     line('M-4.8 -2 Q-3.1 -1 -3.7 .3','#dcaa83',.94)
    },-thumb*facing,0,facing)
   }
  },1-.23*open,arm.angle)
  if(long)at(w.x,w.y,()=>path('M-6.5 -4 Q0 -3.1 6.5 -4 L6 0 Q0 2 -6 0Z',border?ink:milk,ink,1.4),1-.27*lift,arm.angle,1)
 }
 if(arm.raglan)return
 const angle=Math.atan2(s.x-e.x,e.y-s.y)
 const l=clamp(Math.hypot(e.x-s.x,e.y-s.y)*(1-.285*reach),7.5,16.8)
 at(s.x,s.y,()=>{
  path(`M-7 1 C-8 -9 7 -9 7 1 L7.65 ${l-.8} Q0 ${l+1.6} -7.65 ${l-.8}Z`,tone,ink,1.77)
  if(!border){
   for(const y of [l-6.2,l-2.85])line(`M-6.3 ${y} Q0 ${y+1.5} 6.3 ${y}`,milk,1.93)
  }
 },1-(long?.16:.215)*reach,angle,1)
}
