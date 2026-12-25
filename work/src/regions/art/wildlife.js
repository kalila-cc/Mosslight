import {pen,clamp,tau} from '../../render/pen.js'
import {owl,pecker,flyingBird} from './birds.js'
import {perches,flightPose,barkX} from './birdMotion.js'
import {drawGrazer} from './woodland.js'
import {woodlandHerd} from './woodlandMotion.js'
import {seaTurtle,turtle} from './turtle.js'
export {turtleTracks} from './turtle.js'
import {shore,wet,owlBough} from '../geography.js'
import {ink,milk} from './brush.js'

// Unlike travelling residents, wildlife has a home range. Position and
// stride share a phase so returning to a map never restarts an encounter.
const {sin,cos}=Math
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
const blink=t=>cos(t*1.55)>.992
const eye=(g,x,y,size,t,shut=false)=>{
 if(shut||blink(t))g.line('M'+(x-size)+' '+y+'q'+size+' '+size+' '+(2*size)+' 0',ink,1.68)
 else{
  g.oval(x,y,size,size*1.14,ink)
  if(size>2.4)g.oval(x-size*.32,y-size*.41,size*.29,size*.28,'#fff9ed')
 }
}
function crab(g,o,t){
 const {oval,path,at,line,c}=g
 const color='#eb946b',edge=4-o.water*39
 c.save()
 c.beginPath();c.rect(-60,-57,120,57+edge);c.clip()
 for(let d of [-1,1]){
  for(let j=0;j<3;j++)at(d*(12+3*j),-7-5*j,()=>line('M0 0l7 1l4 5',ink,2.4),d,o.motion*sin(t*14+j*4)*.44,1)
  at(d*20,-20,()=>{
   line('M-6 8L0 -3',ink,4.53)
   path('M-4 0Q-9 -11 -2 -12L3 -5L8 -12Q14 -8 10 1Q4 7 -4 0Z',color,ink,2.12)
  },d,.31*sin(t*2+d),1)
 }
 oval(0,-10,17.3,11.52,color,ink,2.17)
 for(const d of [-1,1]){
  oval(d*8,-21,4.33,4.44,milk,ink,1.76)
  eye(g,d*8,-21,1.9,t)
 }
 line('M-3 -10q3 3 6 0',ink,1.63)
 c.restore()
 if(o.water>.12){
  oval(0,edge,28,5,'#9adde297')
  line('M-23 '+edge+'q8 3 27 1m6 -1l12 -2','#fffdec',1.94)
  oval(-6+3*sin(t*2),edge-8-5*sin(t*3),2,2,'#f8ffe5c1')
 }
}
export function drawWild(ctx,o,t){
 const g=pen(ctx)
 const {x,y,fy=y,k,dir=1}=o
 ctx.save()
 ctx.globalAlpha*=o.alpha??1
 if(!o.hooves&&o.kind!=='turtle'&&!o.perched)g.oval(x,fy-1,(o.kind==='crab'?22:36)*k,8*k,o.water>.3?'#395a611f':'#70513138')
 g.at(x,fy,()=>{
  if(o.kind==='owl')owl(g,o,t)
  else if(o.kind==='pecker')pecker(g,o,t)
  else if(o.kind==='turtle')turtle(g,o,t)
  else if(o.kind==='crab')crab(g,o,t)
  else if(o.kind==='pelican'||o.kind==='tit')flyingBird(g,o,t)
  else if(o.hooves)drawGrazer(g,o)
 },k*dir,0,k)
 ctx.restore()
}
export function wildlife(site,view,t,sky,actors,waveTime=t){
 const result=[]
 const near=(x,y,r)=>actors.reduce((v,a)=>Math.max(v,ease(1.6-Math.hypot(a.x-x,(a.y-y)*1.61)/r*1.6)),0)
 const add=(kind,x,y,k,options={})=>{
  if(view.has(x,y,options.hooves?264:200))result.push({wild:true,kind,x,y,k,...options})
 }
 const light=sky.daylight>.28
 if(light&&!wet(sky)&&(site.id==='isle'||site.id==='valley')){
  for(const home of perches(site,sky.season==='winter')){
   const disturbance=home.kind==='tit'?near(home.x,home.base,144):0
   const pose=flightPose(home,t,disturbance)
   if(pose&&pose.alpha>.001)add(pose.kind,pose.x,pose.y,pose.k,pose)
  }
 }
 if(site.id==='isle'){
  const turtle=seaTurtle(t,sky,waveTime)
  if(turtle.alpha>.01)add('turtle',turtle.x,turtle.y,1.11,turtle)
  if(!wet(sky)){
   for(const [y,i] of [[2349,0],[1391,1],[2467,2]]){
    const b=(t*(.112+i*.027)+i*17)%tau
    const yy=y+7*sin(b*2),coast=shore(yy,sky.tide.level)[1]
    const dx=92*sin(b)-35,water=ease((dx+26)/69)
    if(dx<55)add('crab',coast+dx,yy,.65+i*.064,{water,motion:Math.abs(cos(b)),alpha:ease((55-dx)/16)})
   }
  }
 }else if(site.id==='valley'){
  // Sort with each bird's own tree. The feet follow the bark even if the tree moves or scales.
  const tree=site.owlTree
  add('owl',tree.x+owlBough.x*tree.k,tree.y+1,.88*tree.k,{fy:tree.y+owlBough.y*tree.k,perched:true,rest:light})
  if(light&&!wet(sky)){
   const trunk=site.peckerTree
   add('pecker',trunk.x+barkX(-60)*trunk.k,trunk.y+1,1.1*trunk.k,{fy:trunk.y-60*trunk.k,perched:true})
  }
  if(sky.kind!=='storm')woodlandHerd(add,t,near,sky)
 }
 return result
}
