import {clamp,hash} from '../render/pen.js'
import {advanceAnimal,pawProjection} from './animalRig.js'
import {advanceFeet,langScale} from './stride.js'

function ease(t){t=clamp(t);return t*t*(3-2*t)}
function approach(v,t,d){return v+clamp(t-v,-d,d)}

// Distance controls the soles. The pelvis, head and ears have different
// response times, so a change of destination needn't flip the drawing.
export function trackSteps(){
 const histories=new WeakMap()
 return function stride(a,stamp){
  const human=a.species==='human',dir=a.dir||1
  let s=histories.get(a)
  const dt=s?(stamp-s.stamp)/1000:0
  if(!s||dt>.38||dt<0){
   s={x:a.x,y:a.y,stamp,distance:0,humanCycles:0,stepDistance:0,speed:0,weight:0,dx:dir,dy:0,
    facing:dir,restFacing:dir,look:dir,yaw:0,neck:0,spin:0,run:0,rear:0,standing:0,progress:0,
    eat:a.state==='eat'?1:0,tea:a.action?.includes('歇')?1:0,play:a.state==='play'?1:0,
    curl:a.state==='sleep'?1:0,action:a.action,age:0}
   if(human){
    s.dx=.79*dir
    s.dy=Math.sqrt(1-.79*.79)
    s.bodyScale=a.id==='lang'?langScale:1
    s.phaseOffset=hash(a.id)%113/113
    s.soles=[{side:-1},{side:1}]
    s.contactWeight=0
   }
   histories.set(a,s)
   return s
  }
  if(!dt)return s
  const x=a.x-s.x,y=a.y-s.y,len=Math.hypot(x,y)
  s.x=a.x;s.y=a.y;s.stamp=stamp
  const moved=len>.0001&&len<Math.max(16,125*dt)
  const speed=moved?Math.min(120,len/dt):0
  s.speed+=(speed-s.speed)*(1-Math.exp(-dt*15))
  s.age=a.action===s.action?s.age+dt:0
  s.action=a.action
  const moving=a.moving&&a.state!=='sleep'
  if(a.id==='lang'){
   s.jog=approach(s.jog||0,moving&&a.running?1:0,dt*4.8)
   const idle=a.state==='idle'&&!moving
   s.inspect=approach(s.inspect||0,idle&&a.action==='低头找小螃蟹'?1:0,dt*1.8)
   const wave=idle&&a.action==='向小船挥手'&&s.age>.32&&s.age<3.75
   s.wave=approach(s.wave||0,wave?1:0,dt*2.9)
  }
  const target=moving?clamp(s.speed/17):0
  s.weight+=(target-s.weight)*(1-Math.exp(-dt*(target>0?17:13)))
  if(s.weight<.008)s.weight=0
  let turn=0
  if(moved){
   const nx=x/len,ny=y/len
   if(!human&&s.progress<.01){
    const blend=s.weight<.05||s.dx*nx+s.dy*ny<-.6?1:1-Math.exp(-dt*16)
    const vx=s.dx+(nx-s.dx)*blend,vy=s.dy+(ny-s.dy)*blend,r=Math.hypot(vx,vy)||1
    s.dx=vx/r;s.dy=vy/r
   }else{
    // Take the short arc. For a full about-face, pass through a front
    // view rather than picking a side based on floating point noise.
    const dot=s.dx*nx+s.dy*ny,cross=s.dx*ny-s.dy*nx
    const angle=dot<-.994?Math.PI*s.facing:Math.atan2(cross,dot)
    const max=dt*(a.species==='bear'?6.3:7.85)
    turn=clamp(angle*(1-Math.exp(-dt*16)),-max,max)
    const yaw=Math.atan2(s.dy,s.dx)+turn
    s.dx=Math.cos(yaw);s.dy=Math.sin(yaw)
   }
   if(a.species!=='duck'&&Math.abs(s.dx)>.055)s.facing=Math.sign(s.dx)
   s.distance+=len
   if(human){
    advanceFeet(s,nx,ny,len)
    s.contactWeight=1
   }
   // A fast small animal reaches farther before its next contact. Integrate
   // the phase rather than rescaling all earlier steps at every speed change.
   const run=ease((s.speed-35)/46)
   s.run=run
   const projection=a.species==='duck'||human?1-(.33-.24*run)*s.dy*s.dy:pawProjection(s.dy,run)
   const reach=1+run*(a.species==='mouse'?.86:.53)
   s.stepDistance+=len/(projection*reach)
  }
  s.spin+=(turn/dt-s.spin)*(1-Math.exp(-dt*12))
  s.progress=approach(s.progress,moving?1:0,dt/(moving?.315:.435))
  s.standing=ease(s.progress)
  if(!human){
   if(s.standing>.48)s.restFacing=s.facing
   advanceAnimal(a,s,dt,moving)
  }
  s.rear=ease((-s.dy-.32)/.53)*ease((s.standing-.2)/.66)
  s.back=human?s.dy<(s.back?-.39:-.67):s.rear>=.68
  if(human&&!moved){
   if(!moving)s.contactWeight=Math.min(s.contactWeight,s.weight)
   if(!s.weight||len>.0001){
    for(const foot of s.soles)foot.p=foot.target=null
    s.contactWeight=0
   }
  }
  s.look+=(dir-s.look)*(1-Math.exp(-dt*9))
  // Finish folding the paws before taking a bite. Keep the held object
  // attached to the paws on the way back down as well.
  const ready=!moving&&s.progress<.45
  s.eat=approach(s.eat,ready&&a.state==='eat'?1:0,dt/.29)
  s.tea=approach(s.tea,ready&&a.action?.includes('歇')?1:0,dt/.36)
  s.play=approach(s.play,ready&&a.state==='play'?1:0,dt/.27)
  s.curl=approach(s.curl,ready&&a.state==='sleep'?1:0,dt/.52)
  return s
 }
}
