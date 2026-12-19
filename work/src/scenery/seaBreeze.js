import {INK} from '../render/pen.js'

// A gust travels inland from the ferry. Ripples run from the stitched
// edge towards the fly, delayed by the distance from the mast.
const strength={spring:.52,summer:.39,autumn:.67,winter:.58}
const weatherLift={fog:-.16,rain:.17,storm:.36,snow:.08}
export function seaFlag(c,t,season,kind,distance,colour,forked){
 const time=t-distance/280
 const pulse=.22*Math.sin(time*1.16)+.13*Math.sin(time*2.17+.45)+.08*Math.cos(time*.49)
 const wind=Math.min(1,Math.max(.1,(strength[season]??.5)+(weatherLift[kind]||0)+pulse))
 const wet=kind==='rain'||kind==='storm'
 const wave=time*5.2+.82*Math.sin(time*1.16)+.43*Math.sin(time*2.17)
 const lift=(2.2+wind*3.5)*(wet?.86:1)
 const length=(forked?45:37)*(.82+.18*wind)
 const sag=(forked?4:6)*(1-wind)+(wet?1.9:0)
 const height=forked?16:18
 // u measures distance along a thread, v its signed height. At u=0
 // both ties stay fixed, even when the boat rolls.
 function point(u,v){
  const phase=wave-u*6.35
  const ripple=Math.sin(phase)+(.3-.21*u)*Math.sin(phase*1.9+time*.72)
  const x=-length*u+.85*u*Math.cos(phase)
  const y=u*(u*sag+lift*ripple)
  return [x,y+v*height*(1+.055*u*Math.cos(phase))]
 }
 c.save()
 c.lineWidth=1.85;c.lineCap='round';c.lineJoin='round'
 c.beginPath()
 c.moveTo(...point(0,-.5))
 for(let i=1;i<=16;i++){
  const u=i/16
  c.lineTo(...point(u,forked?-.5:(u-1)*.5))
 }
 if(forked){
  // Run both edges of the notch along the same ripples as the fabric.
  for(let i=1;i<=5;i++)c.lineTo(...point(1-.28*i/5,-.5+i/10))
  for(let i=1;i<=5;i++)c.lineTo(...point(.72+.22*i/5,i/10))
 }
 for(let i=15;i>=0;i--){
  const u=i/16*(forked?.94:1)
  c.lineTo(...point(u,forked?.5:(1-u)*.5))
 }
 c.closePath()
 c.fillStyle=colour;c.fill()
 c.strokeStyle=INK;c.stroke()
 c.clip()
 c.beginPath()
 for(let i=0;i<=12;i++){
  const u=i/12
  c.lineTo(...point(u,(forked?1:1-u)*.37))
 }
 c.lineTo(-52,20);c.lineTo(0,20)
 c.fillStyle='#73343342';c.fill()
 c.strokeStyle='#fff1cc'
 c.beginPath()
 c.moveTo(...point(.13,-.26))
 for(let i=3;i<=7;i++)c.lineTo(...point(i/16,-.24+.08*i/7))
 c.moveTo(...point(.14,.03))
 c.lineTo(...point(forked?.25:.14,forked?.04:.2))
 c.stroke()
 c.restore()
}
