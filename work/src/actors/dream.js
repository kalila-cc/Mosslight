import {pen,clamp,hash} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {animalHead} from './animalHead.js'
import {neckPose} from './animalRig.js'
import {base,ink,coat,neckBand,tail,ivory,duckCrown} from './coats.js'

// Left shoulder at the first point of each torso contour.
const shoulder={cat:[-24,-46],dog:[-21,-46],bun:[-22,-44],snow:[-24,-44],tux:[-23,-46],
 fox:[-19,-42],pup:[-21,-45],bear:[-23,-44],raccoon:[-22,-45],squirrel:[-20,-44],mouse:[-19,-45],duck:[-23,-47],otter:[-19,-45],tabby:[-23,-46],panda:[-22,-45],
 collie:[-24,-44],ferret:[-19,-42],fawn:[-19,-42],cub:[-23,-44]}
const cat=s=>['cat','snow','tux','tabby'].includes(s)
function ease(x){x=clamp(x);return x*x*(3-2*x)}

function duckHead(c,q){
 const {at,oval}=pen(c),{trace,paint}=nib(c,ink)
 paint('M-23 -45 Q1 -31 22 -43 L0 -55Z',base.duck,0)
 duckCrown(c)
 c.save();c.globalAlpha*=ease(q*3)
 trace('M-23 -45 Q1 -31 22 -43',1.89);c.restore()
 const shut=ease(q/.29)
 at(1.3*(1-q*.7),-56+q*2,()=>{
  for(const d of [-1,1])at(d*13,d<0?0:.35,()=>{
   oval(d*8.32,4.2,3.4,1.8,'#edafa364')
   if(shut<1)oval(0,0,1.98,2.2*(1-shut),ink)
   if(shut>0)at(0,0,()=>trace('M-3.9 -.5 Q-.6 3 3.5 -.6',1.97),shut,0,1)
  })
  paint('M-7 5 Q-6 3.6 -3 3 Q0 -.7 3 2.5 Q7 3 7.5 5 Q7 8 0 8 Q-6 8 -7 5Z','#e8ac67',1.7)
  trace('M-4 5.1 Q0 5.6 4.6 5.2',1.15)
 })
}

function forelegs(c,s,q){
 const {at,oval}=pen(c),{paint,trace}=nib(c,ink)
 if(s==='squirrel'&&q<.55)at(1,-27+q*27,()=>{
  paint('M-6 -1 Q-6 7 0 11 Q7 8 7 -1','#c28c54',1.8)
  paint('M-8 0 Q-7 -9 1 -6 Q8 -6 8 0 Q0 3 -8 0Z','#997558',1.6)
  trace('M0 -6 l2 -4',1.67)
 },1-ease(q/.55))
 const lifted=['fox','raccoon','bear','tux','panda','cub','otter','fawn','ferret'].includes(s),tiny=s==='mouse'||s==='squirrel'
 for(const d of [-1,1]){
  const f=ease(q/.84+(d<0?0:-.07))
  if(s==='duck'){
   at(d*24-8*f,-33+9*f,()=>paint('M-4 1 C-16 7 -6 22 4 15 Q10 11 4 3',base[s],1.95),d,d*(.03+.7*f),1)
   continue
  }
  const x=tiny?1+d*11:lifted?d*15:s==='dog'?5+d*6:s==='bun'?d*4.8:d*7
  const y=tiny?-21:lifted?-11:0
  at(x+(13+d*13-x)*f,y*(1-f),()=>{
   const fur=s==='panda'?'#6b4941':s==='raccoon'?'#756b60':base[s]
   oval(0,-14,6,6,fur)
   paint('M-6 -17 Q-6 -12 -6.3 -6 C-7 1 1 1.6 5 -.8 Q9 -3 6.6 -9 L6 -17',fur,1.94)
   trace('M2.7 -.2 Q3 -1.5 2.3 -3',1.27)
  },d*(s==='bun'?.69+.31*f:1),d*(tiny?1.26:lifted?-.23:0)*(1-f),1-.28*f)
 }
}

function curlTail(c,s,q){
 const {at,path}=pen(c),{trace,paint}=nib(c,ink)
 if(!q)return
 at(-34-7*q,-10,()=>{
  const fox=s==='fox'||s==='collie'
  paint(fox?'M0 -9 Q-3 7 13 9 Q33 13 39 4 L36 1 L39 -2 Q29 -9 19 -6 Q9 -3 7 -11':'M0 -6 Q-2 7 13 9 Q29 11 36 8 C42 5 39 -5 32 -4 Q14 0 9 -8',s==='cat'?'#f2d7a6':s==='tux'?'#69635b':base[s],2)
  if(s==='tabby')trace('M12 -1 l-1 8 M22 -1 l.4 8',3,'#bd7847')
  if(s==='panda')trace('M9 -4 l-2 10 M18 -2 l-1 10 M28 -2 l1 10',5.3,'#f5b77a')
  if(s==='cat')trace('M15 -1 l-1 8 M22 -1 l.4 8',2.55,'#dfaf73')
  if(s==='raccoon')trace('M9 -4 l-2 8 M18 -2 l-1 10 M28 -2 l1 10',4.85,'#756b60')
  if(fox)path('M24 -5 L36 -2 L34 1 L37 4 Q34 9 23 8 L26 3 L21 2 L25 0 L21 -3',ivory,null)
 },q,-.24*(1-q),Math.sqrt(q))
}

export function sleeping(c,a,t,breath,curl=1,season,dir=a.dir||1){
 const {at}=pen(c),{trace}=nib(c,ink)
 const s=a.species,q=clamp(curl),v=t+(hash(a.id||s)%113)*.127
 const settle=ease(q),bow=q*(.56+.44*q),relax=ease((q-.14)/.86)
 const wrap=cat(s)||s==='fox'||s==='raccoon'||s==='panda'||s==='collie'||s==='ferret'
 const dy=breath*.84*(1-q)
 // Keep the standing wag phase until the haunch takes its weight.
 const sway=Math.sin(v*2.15)*.09*(1-q)/(s==='squirrel'?.085:.14)
 at(-9*settle+(wrap?42*ease(q/.76):0),-2*settle,()=>tail(c,s,v,false,{trail:sway-.17*q,flick:0,w:0,bob:0}),1,0,1-(s==='squirrel'?.3:wrap?.32:.12)*settle)
 if(s==='duck')for(const d of [-1,1])at(d*12,-6.2+dy-7*q,()=>nib(c,ink).paint('M-6 -5 L-7 3 Q-7 7 2 6 Q13 5 7 1 L4 -4','#e5ac6d',1.97))
 at(-9*settle,dy+(s==='duck'?3*settle:0),()=>{
  const [x,y]=shoulder[s]
  const back='M'+x+' '+y+' Q-16 -61 18 -52'
  nib(c,ink).paint(back+' L15 -25 L-17 -25Z',base[s],0)
  coat(c,s,{dir,yaw:dir*settle*.87})
  trace(back,2.06)
 },1+.065*settle,0,1-.245*settle+breath*(.007+.021*q))
 if(wrap)curlTail(c,s,ease((q-.29)/.64))
 at(0,dy,()=>forelegs(c,s,q))
 const tilt=(s==='dog'?.078+Math.sin(v*1.17)*.058:Math.sin(v*1.44)*.017)*(1-q)+q*.062
 const x=13*settle,y=-43+dy+breath*(.07+.31*q)+30*bow
 if(season&&s!=='duck'){
  const neck=neckPose({x,y:y-14,tilt},{x:-7*settle,y:-25+dy-5*settle})
  // The scarf stays wrapped at the shoulder as the chin comes to rest
  // on the forepaws. Tuck the loose edge behind the cheek.
  neck.tilt-=.29*settle
  neck.y-=2.5*settle
  neckBand(c,s,season,neck)
 }
 at(x,y,()=>{
  if(s==='duck')at(0,43,()=>duckHead(c,q))
  else at(0,-14,()=>animalHead(c,s,dir*.045*Math.sin(v*1.29)*(1-q),q>.2?'sleep':'idle',false,t,{
   join:ease(3*q),swing:.14*Math.sin(v*2.53)*(1-q),pitch:q*1.8,fold:relax
  }),dir,0,1)
 },1-.09*q,tilt,1-.095*q)
 const z=ease((q-.78)/.22)
 if(z)at(s==='mouse'?55:48,-46+breath*2,()=>{
  trace('M-3 -4 L4 -5 L-3 4 L4 3',1.65,'#674e40')
  at((a.dir||1)*9,-10,()=>trace('M-3 -4 L4 -5 L-3 4 L4 3',1.8,'#674e40'),.75)
 },(a.dir||1)*z,Math.sin(t*1.3)*.06,z)
}
