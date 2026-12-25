import {pen, clamp, tau, INK} from '../render/pen.js'
import {heightOf} from '../actors/cast.js'

const {sin, cos} = Math
const dipper = [[-56,-12],[-35,-20],[-14,-18],[5,-6],[43,-10],[36,13],[9,12]]
const wings = ['#ffbe70','#fff1aa','#8fddd4','#fa9d92']
const stories = {
 lights:['身旁来了七只萤火虫，凑成了一把小小的北斗勺。','遇见了七颗会飞的星星，仔细看，原来是萤火虫。'],
 petals:['被四片会拍翅膀的花瓣围住了。','身边飞来了四只蝴蝶，最小的那只总慢半拍。'],
 bell:['身旁飘来一把小纸伞，伞下还挂着一枚铃铛。','遇到了一把会飞的纸伞。风一吹，伞下的小铜铃就轻轻摇。']
}
function ease(v){v=clamp(v);return v*v*(3-2*v)}

// Use the same local daylight for the scattered insects and the seven
// around a resident. They fade as dawn breaks, even during a clock sweep.
export function fireflyGlow(sky){
 return ease((.4-sky.daylight)/.2)
}
function kindFor(sky){
 if(sky.season==='winter'||sky.kind==='snow'||sky.kind==='rain'||sky.kind==='storm')return 'bell'
 return fireflyGlow(sky)>0?'lights':'petals'
}

export function createSurprises(model,saved){
 const now=Date.now()
 let next=Number.isFinite(saved?.next)?Math.min(now+900000,saved.next):now+45000
 let event=saved?.event
 function visible(ms,sky){
  return event && Number.isFinite(event.start) && ms>=event.start && ms-event.start<30000 &&
    event.kind===kindFor(sky)
 }
 if(!visible(now,model.sky))event=null
 function serialize(){return {next,event:event && {...event}}}
 function tick(ms){
  if(event&&!visible(ms,model.sky))event=null
  if(next>ms+900000) next=ms+45000
  if(event || ms<next)return
  const hero=model.hero(), sky=model.sky
  if(hero.journey||hero.home&&hero.state==='sleep')return
  const kind=kindFor(sky)
  event={start:ms,id:hero.id,kind}
  next=ms+420000+Math.floor(Math.random()*480000)
  const journal=model.life.journal
  journal.unshift({time:ms,region:model.region?.id,text:hero.name+stories[kind][Math.floor(Math.random()*2)],ids:[hero.id]})
  if(journal.length>80)journal.length=80
 }
 function draw(c,ms,depth,sky=model.sky){
  // A preview can hide an event, but cancelling it must restore the same one.
  if(!visible(ms,sky))return
  const t=(ms-event.start)/1000
  const hero=model.hero()
  const a=hero.id===event.id?hero:model.life.actors.find(o=>o.id===event.id)
  if(!a||a.journey||a.home&&a.state==='sleep')return
  depth.paint(c,a.y,a.x,a.y-heightOf(a)-56,245,156,c=>{
   c.save()
   c.globalAlpha*=ease(t/2)*ease((30-t)/3)
   if(event.kind==='lights')c.globalAlpha*=fireflyGlow(sky)
   const p=pen(c), h=heightOf(a)
   c.translate(a.x,a.y-h)
   const drift=1-ease(t/5)+ease((t-24)/6)
   if(event.kind==='lights')lights(p,t,drift)
   else if(event.kind==='petals')petals(p,t,drift,h)
   else bell(p,t,drift)
   c.restore()
  })
 }
 return {tick,draw,serialize}
}

// The seven lights gather twice, then leave separately.
function lights({c,glow,oval,star},t,drift){
 const gather=ease((t-4)/4)*ease((14-t)/3)+ease((t-16)/3)*ease((26-t)/4)
 const points=dipper.map(([x,y],i)=>{
  const u=t*.51+i*tau/7
  const dx=cos(u)*(96+drift*100)+9*sin(2*u)
  const dy=sin(u)*43-44-drift*12*i
  return [dx+(x+78*cos(.3*t)-dx)*gather,dy+(y-76+5*sin(t*.9)-dy)*gather]
 })
 if(gather>.5){
  c.save()
  c.globalAlpha*=(gather-.5)*.82
  c.beginPath()
  for(const pt of points)c.lineTo(...pt)
  c.lineTo(...points[3]);c.strokeStyle='#fff4ac';c.lineWidth=1.3;c.stroke()
  c.restore()
 }
 points.forEach(([x,y],i)=>{
  const pulse=sin(t*2.6-i*1.5)
  glow(x,y,19+5*pulse,'#ffed67e6')
  oval(x,y,2.7,2.7,'#fffbc6')
  star(x,y,4+3*pulse,'#fffde6')
 })
}

function petals({at,oval,line},t,drift,h){
 wings.forEach((color,i)=>{
  const v=t-i*.37,u=v*.61+i*tau/4
  const x=(94+drift*106)*cos(u)+10*sin(v*1.5)
  const y=-20+sin(2*u)*18+8*cos(v*2.8)+h*.65*cos(u)**4-drift*64
  at(x,y,()=>{
   line('M-3 -7 Q0 -5 0 4 M0 -4 L3 -7',INK,1.2)
   const spread=.6+.38*cos(v*16+sin(v*4))
   for(const side of [-1,1])at(0,0,()=>{
    oval(4,2,4,3.8,color,INK,1.4)
    oval(5,-3,5.6,4.2,color,INK,1.4,-.65)
    oval(7,-4,1.5,1.5,'#fffcee')
   },side*spread,0,1)
   oval(0,0,1.3,4,INK)
  },1.08-i*.105,.55*sin(u)+.2*cos(v*3))
 })
}

function bell({at,path,line,oval,star},t,drift){
 const u=t*.37
 at(96*cos(u),-58+59*cos(u)**2+8*sin(t*1.7)-drift*96,()=>{
  line('M0 -18 V0',INK,1.8)
  at(0,0,()=>{
   line('M0 0 V10',INK,1.35)
   oval(0,19,2,2,INK)
   path('M-6 17 Q-4 15 -4 12 C-4 6 4 6 4 12 Q4 15 6 17Z','#ffce66',INK,1.6)
   if(sin(t*3)>.65)star(10,14,4,'#fff6b5')
  },1,.45*sin(t*3))
  path('M-22 0 Q-17 -17 0 -17 Q17 -17 22 0 Q16 -4 10 0 Q0 -4 -10 0 Q-16 -4 -22 0Z','#ed8874',INK,1.9)
  path('M-10 0 Q-9 -12 0 -17 Q9 -12 10 0 Q0 -4 -10 0Z','#fff1cd',INK,1.4)
  oval(0,-18,2.2,2.2,'#ffcd6a',INK,1.5)
 },1,.21*sin(t*1.6))
}
