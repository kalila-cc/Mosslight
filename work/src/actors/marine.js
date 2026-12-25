import {pen,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {base,ivory,ink} from './animalPalette.js'
import {animalHead} from './animalHead.js'
import {hermit,crabPhase} from './hermit.js'
import {ease} from './animalRig.js'

const breast='M-36 -16 C-38 -38 -16 -43 1 -42 Q33 -42 35 -16 Q36 2 1 1 C-24 2 -34 -5 -36 -16Z'
const place=(x,y,r=0)=>new DOMMatrix().translate(x,y).rotate(r*180/Math.PI)
function stencil(d,transform){
 const out=new Path2D()
 out.addPath(new Path2D(d),transform)
 return out
}

// A flipper rounds the rump or breast along its projected contour.
// Shorten the hidden root, keeping all visible surfaces fully opaque.
function limb(c,transform,depth,paint){
 if(depth>=1){paint();return}
 const mask=stencil(breast,transform.translate(0,-20).scale(1.03-.95*depth).translate(0,20))
 mask.rect(-130,-120,260,220)
 c.save();c.clip(mask,'evenodd');paint();c.restore()
}

// Project both pairs of flippers on the same spine. Their roots follow
// the chest and rump, while the tips fan outwards on the sand. Side is
// anatomical, so near and far exchange places without mirroring a paw.
export function sealFlipper(p,d,hind){
 const {x,z,phase,weight,play,chew,sleep}=p
 const swing=Math.sin(phase-1.3)*weight,lift=Math.max(0,Math.cos(phase-1.3))*weight
 const swell=Math.sin(phase)*weight
 if(hind){
  const splay=15+d*1.25+1.9*Math.cos(phase+.3)*weight
  const ax=-x*(33+1.3*swell)+d*z*4,ay=-14-4*z-1.75*x*d+1.4*swell
  const tx=-x*(55-2*swell)+d*z*splay
  const ty=-19+24*Math.max(0,-z)-4.6*d*x-2.2*swell-2.2*sleep+1.25*z*d
  return {ax,ay,tx,ty,depth:ease((.22-z-.22*x*d)/.74)}
 }
 const wave=play*Number(d===1)+chew*.37
 const ax=x*14+d*z*21,ay=-17+3*z-3.8*x*d-1.6*swell+5*sleep
 const tx=x*(18-9*swing)+d*z*(40-6*Math.max(0,z)+4*wave+3*sleep)
 const ty=-4+7*z-6.8*x*d-3*lift-29*wave*Math.max(0,z)
 return {ax,ay,tx,ty,depth:ease((.43+.65*z-d*x)/.57)}
}

function flipper(c,p,d,hind,joint){
 const {at}=pen(c),{paint,trace}=nib(c,ink)
 const {ax,ay,tx,ty}=joint
 const dx=tx-ax,dy=ty-ay,len=Math.hypot(dx,dy)
 if(len<1)return
 at(ax,ay,()=>{
  if(hind){
   paint('M-3.4 0 Q-5 5 -6.2 12 C-8 19 -6 22 -3.1 21.6 Q-1 23.9 .9 22 Q3.7 22.4 4.7 19.5 Q7 16 4.9 10 Q3.1 4 3.1 1',d*p.x>0?'#ece4d3':ivory,1.8)
   trace('M-3.1 21.6 Q-3.4 18 -2 15 M.9 22 Q1 19 .4 17',1.18,'#b6a488')
  }else{
   paint('M-5 .3 C-8.6 7 -5.8 19 -1 21.7 Q1.9 23.2 3.3 21 Q6 21 6.6 17 Q8 10 5 2',ivory,1.9)
   trace('M3.3 20.7 L2.3 16 M-.1 21.5 L-1 18',1.22,'#b7a78f')
  }
 },d*(hind?.89:.98),Math.atan2(-dx,dy),len/22)
}

// The pup rocks on its breastbone. Hind flippers trail in the direction of
// the spine and pass in front of the rump only as it turns away.
function seal(c,p){
 const {at,oval,path}=pen(c),{paint}=nib(c,ink)
 const {yaw,x,z,phase,weight,sleep,blink,mood,chew,play,breath,portrait,t}=p
 const swell=Math.sin(phase)*weight,reach=1-Math.abs(z)*.2,back=ease((.08-z)/.73)
 const lower=sleep*18+chew*3.4-play*3.5
 const headX=x*(21+swell*2)+sleep*10,headY=-47+swell*3+breath*.75+z*2+lower+back*3
 const matrix=place(-3*x,-2,.045*swell*x).scale(1+.24*x*x,1+.052*swell-.2*sleep)
 const body=()=>{
  at(-3*x,-2,()=>{
   paint(breast,base.seal,1.9)
   path('M-32 -12 Q-18 -2 3 -4 Q23 -3 32 -11 Q30 0 0 0 Q-30 0 -32 -12','#eae1d355',null)
   // Flecks stay on the outer shoulders, even in a rear three-quarter view.
   for(const d of [-1,1]){
    const k=ease((.53-.59*z-d*x)/.91)
    if(k>.01)at(-x*14+z*d*(14+1.7*d),-25+1.6*z-2.5*x*d+1.9*d,()=>{
     oval(0,1,3.4,2.2,'#d8d2c6')
     oval(-5*d,-3.4,2.4,1.6,'#e6dfd2')
     oval(4*d,-4.3,1.53,1.42,'#d8d0c0')
    },(.96-.14*d)*k)
   }
  },1+.24*x*x,.045*swell*x,1+.052*swell-.2*sleep)
 }
 body()
 const tilt=-.086*x+.065*breath+.056*swell
 const skull=place(headX,headY,tilt)
 const tuck=ease((.12-z)/.43)
 const overlap=tuck?{mask:stencil(breast,skull.inverse().multiply(matrix)),tuck}:null
 let outline
 at(headX,headY,()=>{
  outline=animalHead(c,'seal',yaw,mood,blink,t,{join:.34+.66*Math.abs(x),pitch:sleep,portrait,overlap})
 },1,tilt,1)
 // Lift the pen at the chin before tracing the rising shoulder. The two
 // outlines never cross, even during a slow turn through three quarters.
 if(z<-.31){
  c.save()
  c.clip(stencil(outline.closed,skull.scale(outline.w,1)))
  c.globalAlpha*=ease((-.31-z)/.35)
  body()
  c.restore()
 }
 for(const hind of [false,true])for(const d of x<0?[-1,1]:[1,-1]){
  const joint=sealFlipper(p,d,hind)
  limb(c,matrix,joint.depth,()=>flipper(c,p,d,hind,joint))
 }
 if(chew>.01)at(headX,-17-chew*5,()=>{
  paint('M-9 0 C-6 -8 5 -8 9 -2 L14 -5 L13 4 L8 1 Q-5 9 -9 0Z','#a5c5c8',1.5)
  oval(-5,-1,1.1,1.3,ink)
 },chew*reach,-.13)
}

export function shoreAnimal(c,a,t,k,{stride,portrait,sleep,blink,play,breath,look,happy,noShadow}){
 const {at,oval}=pen(c),sealPup=a.species==='seal'
 const weight=portrait?0:stride?.weight??Number(!!a.moving)
 const yaw=portrait?0:stride?.yaw??(weight?(a.dir||1)*1.55:(look?.x||0)*.41)
 const distance=stride?.distance??t*30
 const phase=sealPup?distance*tau/29:crabPhase(distance,k)
 const eat=portrait?0:stride?.eat??Number(a.state==='eat')
 const chew=eat*(.86+.14*Math.sin(t*7))
 const mood=sleep>.35?'sleep':happy||play>.3?'joy':eat?'eat':'idle'
 if(!portrait&&!noShadow)oval(0,1,(sealPup?36:29)*k,7*k,'#60492c2f')
 at(0,0,()=> (sealPup?seal:hermit)(c,{yaw,x:Math.sin(yaw),z:Math.cos(yaw),phase,weight,sleep,blink,mood,play,chew,breath,portrait,t}),k)
}
