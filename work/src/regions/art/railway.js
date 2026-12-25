import {pen,tau} from '../../render/pen.js'
import {serviceAt} from '../timetable.js'
import {ink,shade,rope,milk,pine,gold,snow} from './brush.js'
import {rails} from './viaduct.js'
import {stationRun,trainFrames,trackFrame,projectRail,halfGauge} from '../track.js'

const paint='#4d6364',brass='#ebb86a',scarlet='#c7654f',cream='#ffedc1'
const xy=p=>p.x+' '+p.y
const poly=p=>'M'+p.map(xy).join('L')+'Z'
// A side wall has two projected ground anchors. Its posts, windows and
// chimney stay vertical as the train rounds the bend. Faces are opaque.
function plane(g,a,b,width,draw){
 const {c}=g
 if(Math.abs(b.x-a.x)<.7)return
 c.save()
 c.transform((b.x-a.x)/width,(b.y-a.y)/width,0,(a.k+b.k)/2,(a.x+b.x)/2,(a.y+b.y)/2)
 draw()
 c.restore()
}
function block(g,p,left,right,r,bottom,top,wall,roof=wall,side=wall){
 const v=(x,z,h)=>p(x,h,z)
 const face=(a,b,color)=>g.path(poly([v(...a,bottom),v(...b,bottom),v(...b,top),v(...a,top)]),color,ink,2.23)
 face([left,-r],[left,r],side);face([right,r],[right,-r],side)
 face([left,r],[right,r],wall)
 g.path(poly([p(left,top,r),p(right,top,r),p(right,top,-r),p(left,top,-r)]),roof,ink,2.13)
}
function roof(g,p,a,b,h,w,winter){
 const {path,line}=g
 const lip=(x,z)=>p(x+Math.sign(x)*.5,h+14*(1-(z/w)**2),z)
 const far=[lip(a,-w),lip(b,-w)],near=[lip(b,w),lip(a,w)]
 const hoop=(x,d)=>[lip(x,-d*w),p(x,h+27,0),lip(x,d*w)]
 const top=hoop(b,1),end=hoop(a,-1)
 // The higher part of the rolled roof is visible above the far gutter.
 const v=p(b,0,-w).x>p(a,0,-w).x?1:-1
 const face=v*(far[1].x-near[0].x)>0?b:a
 const curve=hoop(face,1)
 path('M'+xy(curve[0])+'Q'+xy(curve[1])+' '+xy(curve[2])+'Z','#3b5355',ink,2.35)
 path('M'+xy(far[0])+' L'+xy(far[1])+' Q'+xy(top[1])+' '+xy(top[2])+' L'+xy(near[1])+' Q'+xy(end[1])+' '+xy(end[2])+'Z',paint,ink,2.66)
 path(poly([near[0],near[1],p(a+2,h-5,w),p(b-1,h-5,w)]),'#3f5555',ink,2.03)
 line('M'+xy(lip(a+8,-w*.41))+'L'+xy(lip(b-11,-w*.41)),'#82a29a',3.44)
 line('M'+xy(lip(a+12,w*.43))+'L'+xy(lip(.52*a+.48*b,w*.42)),'#718e8b',2.23)
 if(winter){
  const d='M'+xy(lip(a+5,-w*.61))+'L'+xy(lip(b-4,-w*.64))+' L'+xy(lip(b-11,-5))+' Q'+xy(lip(.5*(a+b),19))+' '+xy(lip(a+8,4))+'Z'
  path(d,snow,null)
 }
}
function wheels(g,car,far,speed){
 const {axles,j}=car
 const {c,at,line,oval}=g
 const side=far?-halfGauge:halfGauge
 const rods=[]
 for(const [i,axle] of axles.entries()){
  const r=j?17:i===2?16:26
  const a=car.wheel(axle,0,side),v=car.wheel(axle,1,side)
  const x=v.x-a.x,y=v.y-a.y,k=a.k,phase=car.phase(r)
  c.save()
  c.transform(x,y,0,k,a.x,a.y)
  at(0,-r,()=>{
   oval(0,0,r,r,far?'#493d39':'#514a43',ink,2.3)
   if(far)return
   oval(0,0,r-4,r-4,scarlet,ink,1.82)
   // Fade fine spokes into the rim at speed to avoid a backwards
   // strobe. The eccentric pin and connecting rod keep their full motion.
   const visibility=Math.max(.1,Math.min(1,1.6-speed*165/r))
   c.globalAlpha*=visibility
   for(let q=0;q<4;q++)at(0,0,()=>line('M0 '+(4-r)+'V'+(r-4),rope,1.61),1,q*Math.PI/4)
   c.globalAlpha/=visibility
   oval(0,0,4.34,4.48,brass,ink,1.54)
  },1,phase)
  c.restore()
  if(r===26)rods.push({x:a.x+10*x*Math.cos(phase),y:a.y-r*k+10*(k*Math.sin(phase)+y*Math.cos(phase))})
 }
 if(!far&&!j){
  const d='M'+rods.map(xy).join('L')
  line(d,ink,9.1);line(d,rope,5.21)
  for(const point of rods)oval(point.x,point.y,2.4,2.4,brass,ink,1.6)
 }
}
function carriage(g,car,night,winter){
 const {at,line,path,oval,box,glow}=g
 const {point:p,j}=car
 const color=j===1?'#ba6554':'#6e9b88'
 block(g,p,-90,90,38,32,113,cream,cream,color)
 const face=car.dir*(p(90,33,-38).x-p(90,33,38).x)>0?90:-90
 plane(g,p(face,0,38),p(face,0,-38),76,()=>{
  path('M-38 -112H38V-60H-38Z','#efd5a1',ink,2.2)
  box(-19,-101,38,67,6,paint,ink,2)
  box(-13,-95,26,29,4,night?'#ffe186':'#b6d1c5',ink,2)
  line('M-12 -57h7 M-34 -46h9 M25 -46h9',gold,3.17)
 })
 plane(g,p(-90,0,38),p(90,0,38),180,()=>{
  path('M-90 -60Q-1 -57 90 -60L90 -34L-90 -34Z',color,ink,2.08)
  line('M-86 -45Q-21 -43 86 -46',brass,2.39)
  for(let i=-2;i<=2;i++)at(i*34,-86,()=>{
   path('M-13 16L-13 -6Q-13 -17 -2 -17Q12 -18 13 -9V16Z',night?'#ffe092':'#aed1c9',ink,2.09)
   line('M-8 0L-1 -8M-4 1l4 -4',milk,2.12)
   if(night)glow(0,3,33,'#ffef994f')
  })
  oval(0,-46,10,8,brass,ink,1.94)
  line('M-4 -45L0 -50L5 -44',ink,1.57)
 })
 roof(g,p,-99,99,113,44,winter)
}
// Project the cylinder rims. The tangent of the upper silhouette moves
// continuously around the cylinder with the carriage heading.
function boiler(g,p,dir){
 const {path,line}=g
 const left=-42,right=96,h=82
 const a=p(left,h),b=p(right,h),bx=p(0,h,1),by=p(0,h)
 const z=(bx.x-by.x)*(b.y-a.y)-(bx.y-by.y)*(b.x-a.x)
 const angle=Math.atan2(dir*z,Math.abs(b.x-a.x)*by.k)
 const rim=(x,r,u)=>p(x,h+r*Math.cos(u),r*Math.sin(u))
 const band=(x1,x2,r,color,w=2.2)=>{
  const outline=[]
  for(let i=0;i<=16;i++)outline.push(rim(x1,r,angle+Math.PI*(1+i/16)))
  for(let i=0;i<=16;i++)outline.push(rim(x2,r,angle+Math.PI*i/16))
  path(poly(outline),color,ink,w)
 }
 band(left,right,29,paint)
 for(const x of [-2,37,78]){
  const run=Array.from({length:16},(_,i)=>rim(x,29,angle+Math.PI*i/15))
  const stripe='M'+run.map(xy).join('L')
  line(stripe,ink,10.41);line(stripe,brass,6.48)
 }
 const here=dir*(p(right,h,-27).x-p(right,h,27).x)
 if(here>1){
  const loop=(r,x=right)=>poly(Array.from({length:32},(_,i)=>rim(x,r,tau*i/32)))
  path(loop(29),'#3d5254',ink,2.44)
  if(here>6){
   path(loop(22),'#586d6d','#b4b68f',2.05)
   path(loop(8),'#dbab61',ink,1.97)
  }
 }
 line('M'+xy(p(10,96,22))+'L'+xy(p(26,96,22))+'M'+xy(p(48,96,22))+'L'+xy(p(66,96,22)),'#a6b8b0',3.1)
}
function cab(g,car,night,winter){
 const {line,path,box,glow}=g,{point:p}=car
 block(g,p,-105,-29,36,54,131,pine,pine,'#507164')
 plane(g,p(-105,0,36),p(-29,0,36),76,()=>{
  path('M-22 -83L-22 -104Q-22 -121 1 -120Q22 -121 22 -103L22 -82Z','#ffdf92',ink,2.43)
  line('M0 -119V-82 M-37 -75H37',ink,2.37)
  line('M-26 -65H11',brass,2.14)
  if(night)glow(0,-100,45,'#ffdf786d')
 })
 for(const x of [-105,-29]){
  if(car.dir*(x===-29?1:-1)*(p(x,0,-36).x-p(x,0,36).x)<2)continue
  plane(g,p(x,0,36),p(x,0,-36),72,()=>{
   for(const side of [-1,1])box(-12+side*16,-122,23,32,5,'#e5cc94',ink,2.34)
  })
 }
 roof(g,p,-113,-21,132,40,winter)
}
function stack(g,car,night){
 const {at,line,path,oval,glow}=g,{point:p}=car
 boiler(g,p,car.dir)
 const atPart=(x,y,d,draw,sz=1)=>{
  const p0=p(x,y,d)
  at(p0.x,p0.y,draw,p0.k*sz)
 }
 atPart(9,109,0,()=>{
  path('M-15 2 L-15 -11Q-14 -26 0 -25 Q14 -25 14 -12L14 2Q-3 9 -15 2Z',gold,ink,2.74)
  line('M-8 -13l3 -4',milk,2.6)
 })
 atPart(60,109,0,()=>{
  path('M-12 2L-11 -27L-19 -40L19 -40L12 -25L13 1Q0 9 -12 2Z',paint,ink,2.67)
  line('M-5 -19v11','#9eb698',2.45)
  path('M-23 -49Q0 -56 23 -49L23 -38Q0 -31 -23 -38Z',scarlet,ink,2.92)
  oval(0,-49,22.7,6,brass,ink,2.37);oval(0,-49,15.4,3.86,'#433632')
 })
 atPart(98,101,0,()=>{
  oval(0,0,12.6,13.1,brass,ink,2.55);oval(0,0,8.38,8.94,milk,shade,1.82)
  if(night)glow(0,0,89,'#ffde79c7')
 })
}
function engine(g,car,night,winter){
 const {line,path,oval}=g,{point:p}=car
 block(g,p,-113,116,41,29,54,scarlet,'#de8a68','#a55247')
 plane(g,p(-113,0,41),p(116,0,41),229,()=>line('M-111 -46H113',rope,3.43))
 if(car.dir*(p(116,0,-42).x-p(116,0,42).x)>1){
  plane(g,p(116,0,42),p(116,0,-42),84,()=>{
   path('M-41 -30L-28 -9H28L41 -30Z',paint,ink,2.45)
   line('M-22 -25l3 10M-8 -25l1 10M8 -25l-1 10M22 -25l-3 10',brass,2.22)
   for(const d of [-1,1])oval(d*26,-40,6.5,6.5,'#453d39',ink,2.36)
  })
 }
 // On the far side of a turn the cab hides the back of the boiler.
 if(car.pose.tz<0){stack(g,car,night);cab(g,car,night,winter)}
 else{cab(g,car,night,winter);stack(g,car,night)}
}
export function railway(c,t,sky,site,view){
 const town=site.id==='town'
 if(town?view.top>0:view.bottom<1720||view.left>3200)return
 rails(c,view,town,sky.season)
 const run=stationRun(sky.train??serviceAt('rail',Date.now(),site.id))
 if(!run)return
 const cars=trainFrames(run.distance,town)
 if(!cars.some(car=>{const p=car.point(0);return view.has(p.x,p.y,490)}))return
 const g=pen(c)
 if(sky.daylight<.47)headlight(g,cars[0])
 return rollingStock(g,cars,sky,run.speed,(g,head)=>exhaust(g,head,t,run.speed))
}
// Paint the pool on the ground before the train and the scenery. Only
// the light openings in the night wash are applied later, with a depth
// mask so the station roof never lights up as the windows pass behind it.
function headlight(g,head){
 const a=head.point(119),b=head.point(356),middle=head.point(225)
 const dx=b.x-a.x,dy=b.y-a.y
 g.at(middle.x,middle.y,()=>g.glow(0,0,1,'#ffcf69b5'),
  Math.hypot(dx,dy)*.56,Math.atan2(dy,dx),middle.k*58)
}
function railLights(car){
 const spot=(along,h,side,r,power)=>{
  const {x,y,k}=car.point(along,h,side)
  return {x,y,r:r*k,power,feet:car.point(0).y}
 }
 return car.j?[-58,0,58].map(x=>spot(x,86,38,69,.82)):
  [spot(-67,102,36,71,.83),spot(98,101,0,94,1),
   spot(174,4,0,84,.44),spot(243,3,0,96,.58),spot(309,2,0,73,.28)]
}
export function rollingStock(g,cars,sky,speed,steam){
 const {line}=g,night=sky.daylight<.47,winter=sky.season==='winter'
 // Paint contacts before the rolling stock. Use each car's own depth
 // when interleaving it with station buildings and trees on the bend.
 for(const [j,car] of cars.entries()){
  const rim=[car.point(-99,0,44),car.point(99,0,44),car.point(99,0,-44),car.point(-99,0,-44)]
  g.path(poly(rim),'#60412638',null)
  if(!j)continue
  const joint='M'+xy(car.point(97,28,2))+'L'+xy(cars[j-1].point(j===1?-111:-97,28,2))
  line(joint,ink,11);line(joint,'#9c8b70',5.8)
 }
 return cars.map(car=>{
  const {x,y,k}=car.point(0)
  function body(brush,lit){
   wheels(brush,car,true,speed)
   block(brush,car.point,-100,100,38,22,34,paint,paint,paint)
   if(car.j)carriage(brush,car,lit,winter)
   else engine(brush,car,lit,winter)
   wheels(brush,car,false,speed)
  }
  // Only the solid parts hide passengers on the far platform. Steam,
  // shadows and light spill are not part of the interactive silhouette.
  const occluder={object:{type:'train',x,y},base:y,l:x-165*k,r:x+165*k,t:y-235*k,b:y+101*k,
   key:speed===0?`${car.j}/${x}/${y}/${winter}`:null,drawMask:ctx=>body(pen(ctx),false)}
  return {y,occluder,lights:night?railLights(car):null,paint(){
   body(g,night)
   if(!car.j)steam(g,car)
  }}
 }).sort((a,b)=>a.y-b.y)
}

function exhaust({c,oval},head,t,speed){
 // Sample the track behind the chimney. The plume gradually rises
 // upright as the locomotive brakes, without resetting its puff clock.
 const stack=head.point(60,158),length=246*Math.sqrt(speed)
 c.save()
 for(let i=0;i<11;i++){
  const p=(i/11+t*.53)%1
  const q=projectRail(trackFrame(head.s+60-length*p,head.pose.town),0,0,158+p*182)
  const x=q.x+q.k*(-34*p+Math.sin(t*1.83+i)*6*p)
  const y=Math.min(q.y,stack.y-79*p*stack.k)
  c.globalAlpha=.77*(1-p)
  oval(x,y,(11+p*40)*q.k,(11+p*37)*q.k,'#fff8e7')
 }
 c.restore()
}
