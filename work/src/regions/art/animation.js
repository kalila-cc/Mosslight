import {breeze,sway} from '../../scenery/breeze.js'
import {pouring} from './furniture.js'
import {pen,clamp} from '../../render/pen.js'
import {ferryPose} from '../fairway.js'
import {gangway} from '../../scenery/jetty.js'
import {serviceAt} from '../timetable.js'
import {wet} from '../geography.js'
import {terrain} from './terrain.js'
import {ocean,starWater} from './water.js'
import {valleyWater,valleyAir} from './cascade.js'
import {railway} from './railway.js'
import {ink,oak,shade,milk,gold,pine,lagoon,pink} from './brush.js'

export function traffic(site,sky,now){
 const get=site.service||serviceAt,train=get('rail',now,site.id)
 if(site.id==='valley')return {...sky,train}
 const sea=get('sea',now,site.id)
 return {...sky,ferry:ferryPose(site,sea,now),train}
}
export function paintGround(c,t,sky,site,view){
 if(site.id!=='town')terrain(c,site,view,sky.season)
 if(site.id==='isle')ocean(c,t,sky,view)
 if(site.id==='valley')valleyWater(c,t,sky,view)
 const layers=site.id==='isle'?[]:railway(c,t,sky,site,view)||[]
 // The boarding gate rests on the deck between the two rows of posts.
 // Its passengers join the residents' depth pass in render/world.js.
 const ship=sky.ferry
 if(ship?.tied&&ship.plank>0&&view.has(ship.x,ship.y,365)){
  layers.push({y:ship.port.y,paint:()=>gangway(c,t,sky)})
  layers.sort((a,b)=>a.y-b.y)
 }
 return layers
}
export function movingProp(c,o,sky,t,site){
 const {line,path,oval,at,glow,star}=pen(c)
 const {x,y,k,type}=o
 if(type==='mushroom'&&site.id==='valley'&&sky.afterRain&&sky.season!=='winter'){
  for(const [dx,dy,w] of [[-42,-4,.72],[45,4,.88],[55,-3,.64]])at(x+dx*k,y+dy*k,()=>{
   path('M-4 0L-3 -13L3 -14L5 0Q0 2 -4 0Z',milk,shade,1.6)
   path('M-11 -9C-12 -14 -6 -22 -1 -21 Q9 -22 12 -10Q11 -5 -11 -9Z','#cf8060',ink,1.72)
   line('M-6 -14l1 -1 M1 -17l2 .5',milk,2.42)
   oval(6,-11,1.41,1.94,'#e6fdf7',pine,1.06)
  },k*w,dx*.004)
 }
 if(type==='shishi')at(x,y,()=>pouring(c,t,o.v),k)
 if((type==='teatray'||type==='roaster')&&!wet(sky)){
  const air=breeze(t,sky,x,y),pan=type==='roaster'
  // Let the steam start at the spout, cup or hot chestnuts. The free
  // tip curls downwind before the stroke breaks up in the cooler air.
  const sources=pan?[[-29,-80],[-2,-83],[20,-78]]:[[-37,-69],[19,-57],[36,-57]]
  for(const [i,[sx,sy]] of sources.entries()){
   const q=(t*(.31+i*.027)+i*.39)%1,turn=Math.sin(t*1.84+i*2)
   const h=(pan?43:i?26:35)*(sky.season==='winter'?1.15:1)
   const wind=(.25+air.speed)*h*.51
   at(x+sx*k,y+sy*k,()=>{
    c.globalAlpha*=Math.sin(Math.PI*q)**.63*(pan?.75:.67)
    c.beginPath()
    for(let j=0;j<=12;j++){
     const u=q*q*.74+q*j/23
     c.lineTo(wind*u*u+Math.sin(9*u+t*.77+i)*4.7*u+turn*u*2,-h*u)
    }
    c.lineWidth=(pan?3.45:2.61)+q*1.57;c.strokeStyle=milk;c.stroke()
   },k)
  }
 }
 if((type==='hive'||type==='hibiscus')&&sky.daylight>.52&&!wet(sky)&&sky.season!=='winter'){
  for(let i=0;i<(type==='hive'?3:1);i++){
   const u=t*1.43+x+i*13.29
   at(x+52*Math.sin(u)+14*Math.cos(u*2.39),y-69+29*Math.cos(u*1.042)+5*Math.sin(u*4.13),()=>{
    oval(2,-4,4,3,'#fffbeaaf',shade,1.06,Math.sin(u*16)*.7)
    oval(0,0,5.5,3.9,gold,ink,1.28)
    line('M-1 -3l1 6',ink,1.53)
   },Math.cos(u)>0?1:-1,.24*Math.sin(3*u),1)
  }
 }
 if(type==='hibiscus'&&o.v===1&&sky.daylight<.5){
  for(let i=0;i<3;i++)glow(x+(i-1)*26,y-42+6*Math.sin(i*3),24+6*Math.cos(t+i),'#f7f5ae86')
 }
 if(type==='loghouse'&&o.v==='forest'&&sky.daylight<.4)glow(x+149*k,y-91*k,60,'#ffc258ba')
 if(o.resident && site?.keepsakes?.chimes[o.resident]){
  // A gifted wind chime stays at the owner's front door, even when
  // the craftswoman goes home or the weather changes.
  at(x+51*k,y-112*k,()=>{
   const air=breeze(t,sky,x+51*k,y-112*k)
   const bell=-.165*sway(air,2.72)
   oval(0,0,3.56,3.91,oak,ink,1.44)
   at(0,1,()=>{
    line('M0 0V35 M-13 11Q0 6 13 11',shade,2.11)
    for(const d of [-1,0,1])at(d*11,10,()=>{
     line('M0 1V20',ink,1.21)
     oval(0,7,2.78,2.83,d?gold:milk,ink,.88)
     path('M0 27Q-10 24 -5 19Q-2 15 0 17Q8 15 7 22Z',d?pink:lagoon,ink,1.18)
    },1,-.157*sway(air,3.61,d*.7)+d*-.08,d?.83:1.18)
   },1,bell)
  },k)
 }
}
export function atmosphere(c,t,sky,site,view){
 if(site.id==='valley')valleyAir(c,t,sky,view)
 if(site.id!=='isle')return
 starWater(c,t,sky,view)
 if(!sky.beacon)return
 const lighthouse=site.scenery.find(o=>o.type==='beacon')
 const {at,path,line,oval,glow}=pen(c)
 const {x,y,k}=lighthouse
 if(!view.has(x,y-355*k,1870))return
 const phase=t*.45
 at(x,y-355*k,()=>{
  const grad=c.createLinearGradient(0,0,1640,0)
  grad.addColorStop(0,'#fff19b9b')
  grad.addColorStop(.41,'#ffe7a956')
  grad.addColorStop(1,'#ffe7a900')
  const dir=Math.cos(phase)
  const length=clamp(.1+.98*Math.abs(dir),.13,1)
  c.save()
  c.globalAlpha=(sky.kind==='fog'?.87:.65)*length
  at(0,0,()=>{
   path('M0 -15L1650 -159L1650 155L0 13Z',grad,null)
   path('M0 -9L1650 -68L1650 61L0 6Z',grad,null)
  },Math.sign(dir)*length,Math.atan2(.23*Math.sin(phase)*Math.sign(dir),length),1)
  c.restore()
  glow(0,0,175,'#ffdf6cc7');glow(0,0,63,'#ffeb91f1')
  oval(0,0,11,24,'#fff8c7')
 },k)
}
