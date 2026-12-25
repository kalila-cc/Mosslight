import {breeze,windSide} from '../scenery/breeze.js'
import {shore,islandDeck} from '../regions/geography.js'
import {dune,deck,waterline} from '../simulation/coast.js'
import {waveFront} from '../scenery/shoreLife.js'
import {maple} from '../scenery/seasonalDetails.js'
import {pen,hash,clamp} from './pen.js'
import {scaleFor} from '../actors/cast.js'
import {stridePose} from '../actors/stride.js'
import {ball} from '../scenery/scenery.js'
// These details move with the world, even when the camera is following someone else.
export function createSeasons(c){
 const brush=pen(c),{at,oval,glow,path,line}=brush
 let prints=[],last=new Map()
 function traces(actors,t,weather,steps){
  const wet=weather.kind==='rain'||weather.kind==='storm'
  const snow=weather.kind==='snow'||weather.season==='winter'
  for(let a of actors){
   if(!a.moving)continue
   const island=weather.region==='isle'
   const [l,r]=island?shore(a.y,weather.tide.level):[0,0]
   const sand=island?(a.x<l+213||a.x>r-282||a.y>2370)&&!(a.x<=islandDeck.end&&a.y>islandDeck.top-24&&a.y<islandDeck.bottom+38):
    a.x>dune(a.y)&&!(a.x>=deck.start-8&&a.y>deck.top-24&&a.y<deck.bottom+38)
   if(!wet&&!snow&&!sand){last.delete(a.id);continue}
   const prev=last.get(a.id)
   const gait=steps.get(a),human=a.species==='human',k=scaleFor(a)
   if(!gait||gait.weight<.35)continue
   const angle=Math.atan2(gait.dy,gait.dx)+Math.PI/2
   if(human){
    // Place the print at touchdown, using the same mirrored shoe as the drawing.
    const dir=gait.facing??a.dir??1
    const {step,feet}=stridePose('human',k,dir,hash(a.id),t,gait)
    if(prev?.step===step&&prev.gait===gait)continue
    last.set(a.id,{step,gait})
    if(prev?.gait!==gait)continue
    const foot=feet.find(f=>f.side===(step%2?-dir:dir))
    prints.push({x:a.x+dir*foot.x*k,y:a.y+foot.ground*k,t,angle,human,sand,k})
   }else{
    if(prev&&Math.hypot(a.x-prev.baseX,a.y-prev.baseY)<14*k)continue
    const side=prev?-prev.side:1,offset=side*(a.species==='seal'?13:a.species==='hermit'?6:7)*k
    const p={x:a.x-gait.dy*offset,y:a.y+gait.dx*offset,baseX:a.x,baseY:a.y,side,t,angle,human,sand,k,species:a.species}
    prints.push(p);last.set(a.id,p)
   }
  }
  const island=weather.region==='isle'
  const duration=p=>wet?1.1:p.sand?island?9:clamp((waterline(p.y)-p.x)*.18,5,10):snow?7:0
  prints=prints.filter(p=>t-p.t<duration(p))
  for(let p of prints){
   let q=(t-p.t)/duration(p)
   // Foam erodes an impression once. It must not reappear at low tide.
   if(p.sand && weather.region==='isle'){
    const [l,r]=shore(p.y,weather.tide.level)
    p.wash=Math.min(p.wash??1,clamp((Math.min(p.x-l,r-p.x)-16)/24))
   }
   if(p.sand&&p.x>5350)p.wash=Math.min(p.wash??1,clamp((waveFront(t*.83,p.y)-p.x)/14))
   const bright=p.sand&&weather.seaGlow&&p.y>2320
   c.globalAlpha=(1-q)*(bright?.96:.65)*(p.wash??1)
   if(wet)oval(p.x,p.y,9+q*14,3+q*6,null,'#eef7ec',1.9)
   else at(p.x,p.y,()=>{
    const colour=bright?'#bafff0':p.sand?'#bc8855':'#899c9f'
    if(bright){
     glow(0,0,22-8*q,'#31fcedee')
     oval(p.x%2>1?8:-8,3+q*4,1.41,1.4,'#a0fff4')
    }
    if(p.species==='hermit'){
     for(let i=0;i<3;i++)oval((i-1)*3*p.side,2-i*2.6,1.16,2,colour,null,0,p.side*.57)
     return
    }
    if(p.species==='seal'){
     at(0,0,()=>{
      path('M-4 5Q0 3 1 -6Q7 -3 6 1Q4 6 -4 5Z',colour,null)
      line('M-4 6Q2 8 5 4',bright?'#eefff2':'#ffedcb',1.4)
     },p.side,0,1)
     return
    }
    if(p.species==='fawn'){
     for(const d of [-1,1])oval(d*2.61,-1,1.92,4.82,colour,null,0,d*.27)
     return
    }
    if(p.sand)oval(0,1,4.36,p.human?6.4:3.85,'#fff6cf')
    oval(0,0,4,p.human?6:3.5,colour)
    if(!p.human)for(let i=-1;i<=1;i++)oval(i*4,-5+Math.abs(i),1.55,1.8,colour)
   },p.k,p.angle)
  }
  c.globalAlpha=1
 }
 function props(a,t,c){
  const {oval,at,line,path}=pen(c)
  if(a.action.includes('小球玩耍')){
   const d=Math.abs(Math.cos(t*5.6))
   oval(28*a.dir,1,12,4,'#67422338')
   at(a.dir*28,-d*29,()=>ball(c),.8,-.14*d)
  }
 }
 function drifting(t,weather,trees){
  const rain=['rain','storm'].includes(weather.kind)
  const {season='spring'}=weather
  if(weather.kind==='snow'||season==='winter')return
  for(const tree of trees){
   if((tree.type!=='tree'&&tree.type!=='birch')||tree.v===3)continue
   const seed=tree.seed
   const blossoms=season==='spring'&&tree.v===2
   const count=season==='summer'?(seed%4===0?1:0):blossoms?5:season==='autumn'?3:1
   if(!count)continue
   const {turn,time}=breeze(t,weather,tree.x,tree.y-137*tree.k)
   const drift=windSide(weather,tree.x)*(63+17*(turn-time))
   for(let i=0;i<count;i++){
    const r=(t*(rain?.22:.113)+(seed+i*43)*.127)%1,x=tree.x+(Math.sin(i*34+seed)*69+drift*r+Math.sin(r*11+seed)*14)*tree.k
    const y=tree.y+(-137+182*r)*tree.k
    c.globalAlpha=clamp(r*6)*clamp((1-r)*5)*.88
    const turn=Math.sin(r*13+seed)*1.2
    if(season==='autumn'){
     const color=['#f3c365','#de8258','#f09965'][(i+seed)%3]
     at(x,y,()=>maple(brush,color),.62,turn+r*3,.19+.48*Math.abs(Math.cos(r*8)))
    }else oval(x,y,5,1.6+Math.abs(Math.cos(r*9))*2,blossoms?'#ffdad0':season==='summer'?'#a7c77e':'#fff7d7','#936f5559',1,turn)
   }
  }
  c.globalAlpha=1
 }
 return {props,traces,drifting}
}
