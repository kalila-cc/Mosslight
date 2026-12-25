import {brush,ink,shade,rust,pine,milk} from './brush.js'
import {breeze,sway,tug} from '../../scenery/breeze.js'
import {smooth} from '../fairway.js'

// (u,v) follows the threads, with v=0 on the head rope and v=1 on
// the lower hem. The rack holds both ends of the rope even in a storm.
export function netPoint(air,u,v,grip){
 const arch=4*u*(1-u),{cloth,time}=air
 const wave=time*2.49-u*3.74-v*1.05
 const lift=cloth*Math.sin(wave)
 const loose=v*(.73+.27*arch)
 const x=-87+174*u+loose*(4.3*cloth+5.7*lift)
 const y=-106-4*u+arch*(20+1.54*lift)
  +v*(73-3.72*arch)+loose*(3.18*lift-2.51*cloth)
 if(!grip)return [x,y]
 // Spread the pull along the mesh, leaving the head rope on its pegs.
 const share=v*v/(1+22*(u-grip.u)**2)
 return [x+grip.dx*share,y+grip.dy*share]
}

// The fisher can reach one of the two central diamonds from either
// working spot. With no room at the rack, mend the small net instead.
export function netPose(t,sky,o,life){
 const {x,y,k}=o,air=breeze(t,sky,x,y)
 if(air.wet)return
 const a=life.actors.find(a=>a.id==='netter')
 if(a?.activity!=='net'||a.moving||a.state!=='idle'||a.reaction)return
 const side=Math.sign(a.x-x),offset=Math.abs(a.x-x)/k,front=(a.y-y)/k
 if(offset<49||offset>51||front<26||front>33)return
 const age=life.activityAge(a)%6.8,remaining=life.remaining(a)
 if(!Number.isFinite(age))return
 const reach=smooth((age-.23)/.59)*(1-smooth((age-2.71)/.64))*smooth(remaining/.64)
 const pull=reach*smooth((age-.86)/.46)*(1-smooth((age-2.07)/.51))
 const spring=tug(age-2.49)*smooth(remaining/.64)
 // Fingers damp the local gust. The loose half of the net still billows.
 const u=.5+side*.06
 const drift=netPoint(air,u,1)[0]-174*(u-.5)
 const dx=side*(4.6*pull-1.04*spring)-.86*drift*reach
 const dy=pull*(3.15+1.67*Math.sin(age*6))-1.8*spring
 const grip={u,dx,dy}
 const [px,py]=netPoint(air,u,1,grip)
 return {visitor:a,grip,hand:{x:x+k*px-a.x,y:y+k*py-a.y,reach,d:-side,angle:side*.36}}
}

// The drop follows the hem until release. Its horizontal position then
// belongs to that instant, even while the mesh swings away above it.
export function netDrop(air,sky,j){
 const rate=sky.kind==='storm'?1.29:.65
 const phase=air.time*rate+j*.371,f=phase-Math.floor(phase)
 const age=Math.max(0,f-.43)
 const release=age?breeze(air.time-age/rate,sky):air
 const [x,y]=netPoint(release,.124+j*.184,1)
 return {x,y:y*(1-Math.min(1,age/.29)**2),f}
}

export function dryingNet(c,air,sky,o){
 const {oval,fish}=brush(c)
 const grip=o?.mending?.grip
 const point=(u,v)=>netPoint(air,u,v,grip)
 const stroke=(width,color)=>{c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 // A weighted selvage along the lower edge and an open diamond mesh.
 c.beginPath()
 for(let i=0;i<=18;i++)c.lineTo(...point(.08+.84*i/18,0))
 for(let i=1;i<=6;i++)c.lineTo(...point(.92,i/6))
 for(let i=17;i>=0;i--)c.lineTo(...point(.08+.84*i/18,1))
 for(let i=5;i>=0;i--)c.lineTo(...point(.08,i/6))
 c.closePath();c.fillStyle='#6d9e9b5f';c.fill();stroke(2.03,pine)
 c.save();c.clip();c.beginPath()
 for(let i=-2;i<=9;i++)for(const side of [-1,1]){
  const u=.08+i*.12
  c.moveTo(...point(u,0))
  for(let j=1;j<=8;j++)c.lineTo(...point(u+side*j*.03,j/8))
 }
 stroke(1.27,'#5e7e72');c.restore()
 c.beginPath()
 for(let i=0;i<=22;i++)c.lineTo(...point(i/22,0))
 stroke(4.12,shade);stroke(1.49,'#d19a6e')
 for(let i=0;i<7;i++){
  const [x,y]=point(.14+.12*i,0)
  oval(x,y,5.71,6.15,i%2?milk:rust,ink,1.62)
  oval(x-1.38,y-2.27,1.69,1.37,'#fff6dbc9')
 }
 // Fish are tied by the tail to intersections, not to screen positions.
 for(const [u,v,k] of [[.26,.25,.91],[.5,.5,.84],[.74,.25,1.08]]){
  const [x,y]=point(u,v)
  const angle=-1.72-.26*sway(air,3.21,-3*u)-(grip?.dx||0)*.027
  oval(x,y,2.1,2.1,milk,shade,1.21)
  fish(x-15*k*Math.cos(angle),y-15*k*Math.sin(angle),k,angle,u<.7?'#a0b8aa':'#e6b196')
 }
 if(air.wet)for(let j=0;j<5;j++){
  const {x,y,f}=netDrop(air,sky,j)
  if(f<.72)oval(x,y,1.68,1+f*3.45,'#f1fffa','#73a7a5',.89)
  else{
   c.save();c.globalAlpha=(1-f)*1.69
   oval(x,0,1+(f-.72)*31,1+(f-.72)*9,null,'#fffdef',1.5);c.restore()
  }
 }
}
