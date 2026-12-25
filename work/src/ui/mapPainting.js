import {airMist,mistBanks} from '../render/mist.js'
import {aboard} from '../regions/fairway.js'
import {canvas,pen,clamp,random} from '../render/pen.js'
import {floor,paper,beaches,beachCoast} from '../media/world-map/terrain.js'
import {waterMotion} from '../media/world-map/water.js'
import {scenery,motion,scheduledSpots,crossingWater} from '../media/world-map/scene.js'
import {bayPier} from '../simulation/piers.js'
import {harbours,island,offshore,islandInk,frames} from '../media/world-map/layout.js'

const W=1600,H=900,S=1.5
// Pick in paper coordinates, independent of the canvas backing scale.
const hit=canvas(1,1).getContext('2d')
const extensions=new Path2D()
for(const {x,y,sx,sy,angle} of harbours){
 const deck=new DOMMatrix().translate(x,y).rotate(angle*180/Math.PI).scale(sx,sy).multiply(new DOMMatrix(bayPier.matrix))
 extensions.addPath(new Path2D('M0 -30 H470 V170 H0Z'),deck)
}
const [lightX,lightY]=offshore(island.beacon)
extensions.addPath(new Path2D('M-34 -95 L-14 -129 L5 -95 V0 H-34Z'),new DOMMatrix().translate(lightX,lightY))
// Follow the river around the town station, then the northern tree line.
const valley=new Path2D('M0 0 H900 V446 C675 446 554 389 458 365 Q300 314 257 394 Q232 488 0 455Z')
export function districtAt(el,clientX,clientY){
 const box=el.getBoundingClientRect()
 const x=(clientX-box.left)*W/box.width,y=(clientY-box.top)*H/box.height
 if(!hit.isPointInPath(beachCoast,x,y)&&!hit.isPointInPath(extensions,x,y))return ''
 if(x>1050)return 'isle'
 return hit.isPointInPath(valley,x,y)?'valley':'town'
}

let cached,retire
function sheet(season){
 // Keep just the currently open season. The travel view and the two scales
 // of the paper map may be on screen together during a short crossfade.
 clearTimeout(retire)
 if(cached?.season===season)return cached
 const layer=draw=>{
  const el=canvas(W*S,H*S),c=el.getContext('2d')
  c.scale(S,S);draw(c)
  return el
 }
 const ground=layer(c=>{
  floor(c)
  const wash={summer:'#97a93712',autumn:'#eca04729',winter:'#f6fbff7c'}[season]
  if(wash){c.fillStyle=wash;c.fillRect(0,0,W,H)}
 })
 const props=layer(c=>scenery(c,season))
 cached={season,ground,props,paper:paper(),water:waterMotion(beaches,beachCoast,W,H)}
 return cached
}
const smooth=n=>(n=clamp(n),n*n*(3-2*n))
const {min,max,cos,sin}=Math
const beacons=[[379,374],[101,237],[340,200],[438,224],[269,621],[550,567],[418,551],[454,706],...[[1335,181],[1277,380],[1429,372],[1346,477]].map(offshore)]
function mapMist(c,sites,t){
 const sky=sites.town.sky,alpine=sites.valley.sky
 // Weather belongs to the terrain under the ink, independent of whose
 // ticket is open. Use a feathered band along the high country.
 if(sky.kind==='fog'||alpine.mist>.24){
  const local=sky.kind!=='fog'
  const bounds=local?{left:0,top:0,right:923,bottom:465}:{left:0,top:0,right:W,bottom:H}
  const banks=mistBanks(t*.48,bounds,'valley')
  if(local)for(const b of banks)b.opacity*=smooth((915-b.x)/176)*smooth((476-b.y)/130)*alpine.mist*1.6
  airMist(c,banks,sky)
 }
}
function weather(c,sites,t,reduced){
 const sky=sites.town.sky,isle=sites.isle.sky,alpine=sites.valley.sky
 const {oval,line,glow,path}=pen(c)
 const dusk=sky.dusk||0,dark=(1-clamp(sky.daylight))**1.4
 function wash(tone,a){c.globalAlpha=a;c.fillStyle=tone;c.fillRect(0,0,W,H);c.globalAlpha=1}
 if(dusk>.02)wash('#ffaf71',.24*dusk)
 if(dark>.04){
  wash('#243562',.48*dark)
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=dark*.9
  for(const [x,y] of beacons)glow(x,y,65+sin(x+t)*4,'#ffd373da')
  c.restore()
  if(alpine.aurora){
   const g=c.createLinearGradient(0,0,0,124)
   g.addColorStop(0,'#a2f4d2ad');g.addColorStop(1,'#94cfff03')
   path('M0 26 Q170 86 277 45 T570 34 L730 53 V120 H0Z',g,null)
  }
 }
 if(alpine.rainbow){
  c.save();c.globalAlpha=.56
  for(let i=0;i<4;i++){
   c.beginPath();c.ellipse(557,272,47-i*3,25-i*3,-.08,Math.PI,Math.PI*2)
   c.lineWidth=3.2;c.strokeStyle=['#f29776','#ffda79','#87dbba','#92a5ea'][i];c.stroke()
  }
  c.restore()
 }
 islandInk(c,()=>{
 if(isle.seaGlow)for(let i=0;i<29;i++){
  const x=1265+i*9,y=669-(x-1340)**2*.0025+11*sin(i*28+t*.51)
  const r=1.1+.86*sin(t*2.5+i)
  glow(x,y,6*r,'#72fff7ae');oval(x,y,r,.88,'#d2fff3')
 }
 if(isle.beacon){
  const u=.5+.5*sin(t*.63)
  c.save();c.translate(1333,175);c.rotate(-1.26-1.52*u)
  const g=c.createLinearGradient(0,0,284,0)
  g.addColorStop(0,'#fff4bc92');g.addColorStop(1,'#fdf8a300')
  path('M0 -5 L287 -42 V42 L0 5Z',g,null);c.restore()
 }
 })
 const rain=sky.kind==='rain'||sky.kind==='storm',snow=sky.kind==='snow'
 if(!rain&&!snow)return
 if(rain)wash('#63758b',.105)
 const r=random(801),stamp=reduced?0:t
 const highSnow=alpine.kind==='snow'&&!snow
 for(let i=0;i<(snow||highSnow?222:118);i++){
  const seed=r(),speed=r()*.67+.64,left=r()*W
  const f=(seed+stamp*(rain?.64:.045)*speed)%1
  const x=(left+W-78*f+sin(i*2+stamp)*4)%W,y=f*H
  if(snow)oval(x,y,2.04,1.88,'#fffdf3db')
  else{
   const high=(x,y)=>clamp((498-y)/135)*clamp((905-x)/98)
   if(i<118){
    c.globalAlpha=highSnow?1-high(x,y):1
    line('M'+x+' '+y+' l-2 8','#fff9ef87',1.33)
   }
   if(highSnow&&left<935){
    const v=(seed+stamp*.045*speed)%1
    const sx=left-49*v+sin(i*2+stamp)*5,sy=v*H
    c.globalAlpha=high(sx,sy)
    oval(sx,sy,2.04,1.88,'#fffdf3e3')
   }
  }
 }
 c.globalAlpha=1
}
export function paintMap(el,m,view){
 const c=el.getContext('2d',{alpha:false}),ride=view==='ride',bounds=frames[view]||frames.world
 const {ground,props,paper,water}=sheet(m.season)
 const grain=c.createPattern(paper,'repeat')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let stopped=false,anim,last=-Infinity
 function paint(stamp){
  if(stopped)return
  anim=requestAnimationFrame(paint)
  if(stamp-last<(reduce&&!ride?980:ride?33:55)||!el.clientWidth||!el.clientHeight)return
  last=stamp
  const real=Date.now(),time=new Date(m.displayTime(real)),t=reduce?0:stamp*.001
  const trip=m.world.trip(m.id,real),riding=trip?.aboard
  const at=key=>{
   // Only an explicitly shortened ride has its own clock.
   if(key==='rail'&&riding&&trip.mode==='rail'&&trip.express){
    const out=trip.from==='town'
    return {travel:out?trip.progress:1-trip.progress,out,back:!out}
   }
   const service=m.world.service(key,real,'town')
   if(key==='sea'&&service.leg){
    return {...service,passengers:aboard(service.leg.ids,m.world.member)}
   }
   return service
  }
  const now=scheduledSpots(t,at('rail'),at('sea'))
  let [x,y,w,h]=bounds
  if(ride&&riding){
   const focus=trip.mode==='sea'?now.boat:now.train
   const k=reduce?1:1+1.4*min(smooth(trip.progress*5),smooth((1-trip.progress)*4))
   const aspect=el.clientWidth/el.clientHeight
   w=min(W,H*aspect)/k;h=w/aspect
   x=clamp(focus.x-w*.5,0,W-w);y=clamp(focus.y-h*.53,0,H-h)
  }
  const scale=min(2,devicePixelRatio||1,2160/el.clientWidth,1350/el.clientHeight)
  const width=Math.round(el.clientWidth*scale),height=Math.round(el.clientHeight*scale)
  if(el.width!==width||el.height!==height){el.width=width;el.height=height}
  c.setTransform(width/w,0,0,height/h,-x*width/w,-y*height/h)
  c.drawImage(ground,0,0,W,H)
  water(c,t,{x:x+w/2,y:y+h/2,z:min(W/w,H/h)})
  crossingWater(c,t,now.boat)
  c.drawImage(props,0,0,W,H)
  mapMist(c,m.world.sites,t)
  motion(c,t,time,now,m.world.sites.isle.sky)
  weather(c,m.world.sites,t,reduce)
  c.fillStyle=grain;c.fillRect(0,0,W,H)
  el.dataset.ready='true'
 }
 paint(performance.now())
 return ()=>{
  stopped=true;cancelAnimationFrame(anim)
  clearTimeout(retire);retire=setTimeout(()=>{cached=null},24000)
 }
}
