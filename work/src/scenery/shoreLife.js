import {paintBird} from './gull.js'
import {waterline,dune,deck} from '../simulation/coast.js'
import {blocks} from '../simulation/data.js'
import {pen,clamp,random,tau} from '../render/pen.js'

export function waveFront(t,y,shift=-8){
 const j=t+shift*.3
 const lobe=Math.cos(y*.061+j*.39)+.48*Math.cos(y*.152-j*.34)
 return waterline(y)+Math.cos(j+y*.012)*11+Math.sin(y*.028-j)*5+4*lobe+shift
}

const smooth=v=>clamp(v)**2*(3-2*clamp(v))
const near=(actors,x,y,r)=>actors.some(a=>Math.abs(a.x-x)<r&&Math.hypot(a.x-x,a.y-y)<r)
const scenes=new WeakMap()
function colony(time,quiet){
 const rng=random(89564)
 return {time,rng,flightRng:random(48331),air:[],
  birds:[[5410,786,.86],[5507,1933,1],[5368,1715,.85],[5315,1747,.68]].map(([x,y,k],i)=>({
   x,y,k,home:x,homeY:y,dir:-1,phase:i*1.41,wait:1.7+i*3.8,alpha:quiet?0:1,h:0,offset:0,step:0,spread:0,power:0,pitch:0,beat:0,crouch:0
  })),
  crabs:[[859,.9],[1167,1],[1674,.82],[1997,1]].map(([y,k],i)=>{
   const bank=waterline(y)
   return {bank,y,k,x:bank+(quiet?90:-88-i*9),goal:bank-74,wait:i*2,stride:0,hops:i%3}
  })
 }
}

function crab(c,t,cautious,moving){
 const {at,line,oval,path}=pen(c),edge='#854e3e',red='#ed8866',step=moving?Math.sin(moving)*2:0
 oval(0,1,17,3,'#83582939')
 for(const s of [1,-1])at(0,0,()=>{
  line(`M7 -6 Q15 -7 16 ${step*s-2} M6 -5 Q11 -4 12 ${2-step*s} M8 -6 Q17 -12 19 -8`,edge,1.67)
  at(15,-12,()=>path('M-4 3 Q-9 -6 -4 -7 L0 -2 Q6 -9 6 -3 Q6 3 1 5 Q-2 6 -4 3Z',red,edge,1.47),.95,s*Math.sin(t*3)*.47-(cautious?.7:0))
 },s,0,1)
 oval(0,-7,11,7,red,edge,1.6)
 for(const s of [-4,4]){
  oval(s,-14,3.2,3.45,'#fff5df',edge,1.2)
  oval(s-.4,-14,1.5,1.8,'#553b33')
 }
 line('M-2 -8 Q0 -6 2 -8','#904732',1.13)
}

function scuttle(o,t,dt,actors,quiet,rng){
 const {x,y,bank}=o
 const retreat=quiet||near(actors,x,y,119)
 o.wait-=dt
 if(retreat){
  o.goal=bank+96
  o.wait=0
 }else if(o.wait<=0&&x===o.goal){
  // Stops between short sideways dashes, then a longer trip under the foam.
  o.goal=x>bank||(++o.hops<3&&rng()<.61)?bank-58-rng()*88:bank+84
  if(o.goal>bank)o.hops=0
 }
 const speed=retreat?102:x>bank?41:54
 const dx=o.wait>0?0:clamp(o.goal-x,-speed*dt,speed*dt)
 if(dx){
  o.x+=dx
  o.stride+=Math.abs(dx)*.28
  if(o.x===o.goal)o.wait=o.x>bank?2+rng()*4:.7+rng()*2
 }
 o.moving=dx!==0
 o.cautious=retreat
 o.depth=smooth((o.x-waveFront(t*.83,y)+18)/62)
}
function drawCrab(c,o,t){
 const {at,oval,line}=pen(c),d=o.depth
 if(d>=1)return
 at(o.x,o.y,()=>{
  c.globalAlpha=1-d
  at(0,9*d,()=>crab(c,t,o.cautious,o.moving?o.stride:0),1,0,1-.35*d)
  if(d>0){
   c.globalAlpha=4*d*(1-d)
   line('M-19 -4 Q-12 -2 -4 -4 M2 -5 Q14 -7 19 -5','#e6fff7',1.65)
   for(let i=0;i<3;i++){
    const u=(t*1.18+i/3)%1
    c.globalAlpha=4*d*(1-d)*(1-u)
    oval(-9+i*9+2*Math.sin(6*u),-9-24*u,1.8+u,2+u,null,'#fffdf2',1.25)
   }
  }
 },o.k)
}

// A dry patch must fit the feet and the folding wings. Check the highest
// reach of the foam, not just the current trough. The pier is walkable
// for residents but is not part of the sand.
const obstacles=blocks.filter(b=>b.type!=='sea'&&b.x+b.w>5040)
function sand(x,y){
 if(y<620||y>2050||x<dune(y)+116||x>waterline(y)-74)return false
 if(x>deck.start-59 && y>deck.top-214 && y<deck.bottom+56)return false
 return !obstacles.some(b=>x>b.x-27&&x<b.x+b.w+27&&y>b.y-32&&y<b.y+b.h+32)
}
function freePatch(scene,o,x,y,actors){
 if(near(actors,x,y,144))return false
 for(const b of scene.birds){
  if(b===o)continue
  const f=b.flight
  if(!f||f.stage==='out'&&b.h<21){
   if(Math.hypot(x-b.x,y-b.y)<58)return false
  }else if(f.stage==='in' && Math.hypot(x-f.land,y-f.landY)<62)return false
 }
 return !scene.crabs.some(b=>b.depth<.75&&Math.hypot(x-b.x,y-b.y)<42)
}

// The fixed terrain only needs sampling once. Check visitors, crabs and
// the other birds' reserved touchdown points at the moment of approach.
let patches
function findPatch(scene,o,actors,remaining){
 const f=o.flight
 if(!patches){
  patches=[]
  for(let y=624;y<=2050;y+=22){
   const edge=waterline(y)
   for(let x=edge-80;x>edge-414;x-=24)if(sand(x,y))patches.push({x,y})
  }
 }
 let best=null,cost=Infinity
 for(const p of patches){
  const dx=p.x-f.land,dy=p.y-f.landY
  const score=dx*dx+dy*dy+.34*(p.x-o.home)**2+.34*(p.y-o.homeY)**2
  if(score>=cost)continue
  if(remaining){
   // A new approach must stay forward and leave time to brake.
   if(p.x>o.x-24||Math.hypot(o.x-p.x,o.y-p.y)>remaining*181||
      Math.abs(o.y-p.y)>remaining*103)continue
  }
  if(!freePatch(scene,o,p.x,p.y,actors))continue
  best=p;cost=score
 }
 if(!best)return false
 f.land=best.x;f.landY=best.y
 return true
}

// Ground, departure, an unseen spell offshore, then a separate approach.
// The only in-flight changes of heading happen while fully invisible.
function depart(o,rng){
 const sea=waterline(o.y)+278+rng()*68
 o.step=0
 o.flight={
  stage:'out',age:0,start:o.x,sea,land:o.home+9+rng()*27,landY:o.homeY,
  drift:(o.y>1800?-1:1)*(26+rng()*38),
  high:118+rng()*25,delay:4.6+rng()*4.8,rate:1.7+rng()*.23,
  outbound:4.15+rng()*.54,inbound:4.36+rng()*.72
 }
}
function atSea(o,f){
 f.stage='away';f.age=0
 o.alpha=0;o.h=f.high;o.x=f.sea;o.offset=f.drift
 o.spread=1;o.power=0;o.pitch=0;o.crouch=0
}
function fly(o,dt,actors,quiet,scene){
 const rng=scene.flightRng
 o.phase+=dt
 if(!o.flight){
  o.wait-=dt
  if(o.wait>0&&!quiet&&!near(actors,o.x,o.y,129)){
   const walk=smooth((Math.sin(o.phase*1.26)-.2)*1.4)
   const x=o.x-walk*dt*9
   const room=walk&&sand(x,o.y)&&freePatch(scene,o,x,o.y,actors)
   if(room)o.x=x
   o.step=room?walk*Math.sin(o.phase*17):0
   return
  }
  depart(o,rng)
  if(!o.alpha)atSea(o,o.flight)
 }
 const f=o.flight
 f.age+=dt
 const a=f.age
 if(f.stage==='out'){
  const u=clamp((a-.32)/(f.outbound-.32))
  o.dir=2*smooth(a/.34)-1
  o.crouch=Math.sin(Math.PI*clamp((a-.21)/.37))**2
  o.spread=smooth((a-.29)/.31)
  o.beat=Math.max(-1.25,(a-.56)*tau*f.rate)
  o.power=1-.92*smooth((a-1.82)/.79)+.67*smooth((a-3.2)/.54)
  o.pitch=-.3*smooth((a-.32)/.35)*(1-smooth((a-1.25)/1.48))
  o.x=f.start+(f.sea-f.start)*u*u*(2-u)
  o.offset=f.drift*smooth(u)
  // Push off before the first downstroke so the tips clear the sand.
  const climb=clamp((a-.416)/2.62)
  o.h=f.high*(smooth(climb)+1.22*climb*(1-climb)**2)+5*Math.sin(u*9)*u
  o.alpha=1-smooth((u-.57)/.43)
  if(u===1)atSea(o,f)
  return
 }
 if(f.stage==='away'){
  if(quiet||a<f.delay)return
  if(!sand(f.land,f.landY)||!freePatch(scene,o,f.land,f.landY,actors)){
   if(!findPatch(scene,o,actors,0)){
    f.delay=a+.55
    return
   }
  }
  f.stage='in';f.age=0
  o.x=Math.max(f.sea,f.land+320);o.y=f.landY
  o.dir=-1;o.offset=-f.drift*.52
  f.path={x:o.x,y:o.y,offset:o.offset,age:0}
  return
 }
 let blocked=quiet
 if(f.stage==='in'&&!quiet&&!freePatch(scene,o,f.land,f.landY,actors)){
  const remaining=f.inbound-a
  if(remaining>.84&&o.h>18&&findPatch(scene,o,actors,remaining)){
   // Start this leg at the current airborne point. Keep altitude, wing
   // phase, fade and touchdown time continuous through the diversion.
   f.path={x:o.x,y:o.y,offset:o.offset,age:a}
  }else blocked=true
 }
 if(f.stage==='in'&&blocked){
  // A late interruption keeps the current pose. Continue forward and
  // climb out, rather than wheeling over the visitor or landing on them.
  f.stage='abort';f.age=0
  f.from={x:o.x,h:o.h,spread:o.spread,power:o.power,pitch:o.pitch,alpha:o.alpha}
  return
 }
 if(f.stage==='abort'){
  const p=f.from,u=clamp(a/1.72)
  o.x=p.x-142*u
  o.h=p.h+(f.high-p.h)*smooth(u)
  o.crouch=0
  o.spread=p.spread+(1-p.spread)*smooth(a/.24)
  o.power=p.power+(1-p.power)*smooth(a/.29)
  o.beat+=dt*tau*f.rate
  o.pitch=p.pitch-(p.pitch+.3)*smooth(a/.36)
  o.alpha=p.alpha*(1-smooth((u-.35)/.65))
  if(u===1)atSea(o,f)
  return
 }
 const v=clamp(a/f.inbound)
 const path=f.path,u=clamp((a-path.age)/(f.inbound-path.age))
 o.x=f.land+(path.x-f.land)*(1-u)**1.32
 o.y=path.y+(f.landY-path.y)*smooth(u)
 o.offset=path.offset*(1-smooth(u))
 o.alpha=smooth(v/.33)
 o.h=f.high*(1-smooth((v-.22)/.695))
 // Finish the last downstroke above the sand. Hold the wings open
 // for the flare and fold them only as the toes take the weight.
 o.beat=Math.min(0,(a-f.inbound*.77)*tau*f.rate)
 o.power=.05+.84*smooth((v-.39)/.24)
 o.pitch=.12*Math.sin(v*Math.PI)-.34*smooth((v-.69)/.19)*(1-smooth((v-.88)/.12))
 o.spread=1-smooth((v-.874)/.126)
 o.crouch=Math.sin(Math.PI*clamp((v-.89)/.11))**2
 o.step=Math.sin((v-.9)*104)*smooth((v-.88)/.04)*(1-smooth((v-.958)/.042))
 if(v===1){
  o.flight=null;o.touched=o.phase;o.wait=9+rng()*15
  o.crouch=o.offset=o.power=o.pitch=0
 }
}

export function shoreLife(c,t,actors,quiet,left,top,right,bottom){
 let scene=scenes.get(actors)
 if(!scene||t<scene.time){
  scene=colony(t,quiet)
  scenes.set(actors,scene)
 }
 if(t-scene.time>5 && quiet!==scene.quiet)Object.assign(scene,colony(t,quiet))
 scene.quiet=quiet
 const dt=clamp(t-scene.time,0,.25)
 scene.time=t
 scene.air.length=0
 const visible=(x,y)=>x>left-64&&x<right+64&&y>top-54&&y<bottom+84
 for(const o of scene.crabs){
  scuttle(o,t,dt,actors,quiet,scene.rng)
  if(visible(o.x,o.y))drawCrab(c,o,t)
 }
 const {oval}=pen(c)
 for(const o of scene.birds){
  fly(o,dt,actors,quiet,scene)
  if(!o.alpha)continue
  const y=o.y+(o.offset||0)
  if(visible(o.x,y)){
   const light=smooth(o.h/135)
   c.globalAlpha=o.alpha*(1-.86*light)
   oval(o.x,y-1,(17+5*o.spread+3*light)*o.k,(3.4+light)*o.k,'#6c53372b')
   c.globalAlpha=1
  }
  if(!visible(o.x,y-o.h))continue
  if(o.h>22)scene.air.push(o)
  else paintBird(c,o)
 }
}
export function flyingGulls(c,actors){
 const scene=scenes.get(actors)
 if(scene)for(const o of scene.air)paintBird(c,o)
}
