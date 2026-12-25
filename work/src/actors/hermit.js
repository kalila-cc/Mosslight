import {pen,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {base,ivory,ink} from './animalPalette.js'
import {ease} from './animalRig.js'

const conch='M-30 11 Q-35 -2 -25 -14 Q-27 -24 -12 -27 Q-7 -37 4 -33 Q16 -34 18 -24 C35 -19 34 9 22 18 Q13 28 -5 25 Q-24 25 -30 11Z'
const pace=24,stance=.59
// Both tripods share a thorax. Rotate the entire fan of joints about it.
// For each grounded tip subtract the actual distance travelled since contact.
// Only the returning leg swings forward; never let shell bob move a planted tip.
export function hermitPose({x,z,weight,phase,sleep,breath}){
 const hide=ease((sleep-.12)/.87),open=1-hide
 const tick=Math.sin(phase)*weight,bob=.87*Math.cos(phase*2)*weight+breath*.49+sleep*8
 const project=(r,f,h=0)=>({x:r*z+f*x,y:.177*(f*z-r*x)-h,depth:f*z-r*x})
 const legs=[]
 for(const d of [-1,1])for(let i=0;i<3;i++){
  const u=(phase/tau+(d===1?.5:0)+.5*i)%1,swing=Math.max(0,(u-stance)/(1-stance))
  const lift=weight*Math.sin(swing*Math.PI)**2
  const step=pace*(stance*.5-u+ease(swing))*weight
  const f=20-i*22,r=[19.4,29,34][i]*d
  const root=project((10+i)*d,8-8*i,13-bob)
  const knee=project(r*(.77-.51*hide),f*(.78-.52*hide),14.9-.6*i+2.25*lift-bob*.68)
  const toe=project(r*(1-.57*hide),f*(1-.82*hide),3.9*lift+4.2*hide+2.1)
  toe.x+=step*x*open;toe.y+=step*z*open
  knee.x+=step*x*.47*open;knee.y+=step*z*.53*open
  legs.push({root,knee,toe,depth:toe.depth,lift})
 }
 return {legs,hide,open,bob,tick,project,shellX:-5.2*x,shellY:-36+bob-1.3*z,tilt:.032*tick+.053*x}
}

export function hermit(c,p){
 const {at,oval,line,path}=pen(c),{paint,trace}=nib(c,ink)
 const {x,z,blink,mood,play,chew,t}=p
 const {legs,hide,open,bob,tick,project,shellX,shellY,tilt}=hermitPose(p)
 const retreat=ease((.13-z)/.77),opening=ease((z+.11)/.89)
 // Round the bend and taper at the toes, including the foreshortened
 // inner legs. A single closed outline avoids seams across the joints.
 for(const {root:a,knee:b,toe:h,depth} of legs.sort((a,b)=>a.depth-b.depth)){
  const dx=h.x-a.x,dy=Math.max(4,h.y-b.y)
  const curve=Math.tanh(dx/6),foot=h.x
  const kx=b.x+1.8*curve
  const edge=d=>[a.x+3.8*d,a.y-3.6*curve*d,kx+4.4*d,b.y-5.2*curve*d,h.x+1.7*curve+4.9*d,b.y+(.37-.29*curve*d)*dy,foot+2.6*d,h.y]
  const [ax,ay,bx,by,cx,cy,tx,ty]=edge(-1)
  const right=edge(1)
  const outer='M'+right[0]+' '+right[1]+'C'+right.slice(2).join(' ')
  const toe=' Q'+foot+' '+(h.y+4)+' '+tx+' '+ty
  const inner=' C'+[cx,cy,bx,by,ax,ay].join(' ')+'Z'
  const color=depth>0?base.hermit:'#dd805e'
  path(outer+toe+inner,color,ink,1.84)
 }
 oval(1.5*x,-13.8+bob,21-1.5*x*x,9.4,'#de805c',ink,2.1)
 at(shellX,shellY,()=>{
  paint(conch,'#ebbc94',2.35)
  path('M-29 5 Q-23 21 3 15 Q22 10 27 -3 Q30 19 8 23 Q-23 27 -29 5Z','#d9936f',null)
  trace('M-24 -13 Q-13 -23 3 -18 C25 -13 22 11 5 10 C-8 10 -9 -4 0 -5 Q7 -5 6 1',2.33,'#8c5941')
  trace('M-22 -7 Q-17 -15 -8 -14 M-7 -28 q5 -3 11 -2 M-22 2 l2 4',2.5,'#fff0ca')
  oval(18,-12,2.8,3.7,'#f5dda8');oval(21,-7,1.7,1.7,ivory)
  if(opening>.001)at(x*18,14,()=>{
   oval(0,0,26,14.6,'#ffdcae',ink,1.94)
   oval(0,1,22.7,11.7,'#945c4e')
   if(hide>.001)at(0,3,()=>{
    oval(0,0,18.2,8.8,'#e18d70')
    trace('M-13 -1 q2 3 5 0 M6 -1 q3 3 5 0 M-2 2 q2 1.8 4 0',1.92)
   },hide)
  },1.02*Math.sqrt(opening),0,.81*Math.sqrt(opening))
 },1,tilt)
 if(retreat>=1||open<=.001)return
 c.save()
 if(retreat>0){
  const occluder=new Path2D()
  const tx=shellX-Math.sign(x)*62*(1-retreat)
  occluder.addPath(new Path2D(conch),new DOMMatrix().translate(tx,shellY).rotate(tilt*180/Math.PI))
  occluder.rect(-130,-120,260,220)
  c.clip(occluder,'evenodd')
 }
 // The far chela passes behind the cheek, the near one around the lip.
 at(x*13,-18+bob+z,()=>{
  const claw=(d,armOnly)=>{
   const lift=play*(.67+.33*Math.sin(5*t+d))+.44*chew
   const elbow=project(d*12,11)
   const pinch=project(d*(32-15*chew),18-6*x*x+9*d*x-24*retreat)
   const ax=elbow.x-13*x,ay=elbow.y+2
   const px=pinch.x-13*x,py=pinch.y*.55-1-11*lift+1.3*tick*d
   const arm='M'+ax+' '+ay+' Q'+(ax*.6+px*.4)+' '+(ay+8)+' '+px+' '+(py+2)
   if(armOnly){line(arm,ink,9.8);line(arm,'#ea895e',5.86);return}
   const size=(d<0?1:.88)*(1-.67*retreat)
   at(px,py,()=>{
    paint('M-9 1 Q-11 -6 -4 -11 Q-1 -13 1 -5 Q5 -13 8 -7 C14 4 5 12 -4 8 Q-8 6 -9 1Z','#e68163',2.17)
    trace('M-5 -6 l-1 3',1.97,'#ffc7a1')
   },d*size,-d*(.2+.54*lift+.1*Math.sin(t*2+d))+.24*x,size)
  }
  const far=x<0?-1:1
  claw(1,true);claw(-1,true)
  if(!chew)claw(far)
  at(x*(2-13*retreat),-2.8*retreat,()=>{
   paint('M-20 1 C-20 -14 -12 -17 1 -17 C15 -18 23 -10 21 2 Q17 13 0 12 Q-20 13 -20 1Z','#ef9874',2.24)
   for(const d of [-1,1]){
    const near=1-ease((d*x-.53)/.27)
    if(near<.002)continue
    at(d*10+x*8,-12,()=>{
     paint('M-3 1 Q-5 -5 -4 -11 C-3 -16 3 -16 4 -10 L3 1','#ed9270',1.93)
     if(blink||mood==='joy')trace('M-3 -11 Q0 -14 3 -11',2.24)
     else{oval(0,-11,4.77,5.16,ivory,ink,1.38);oval(0,-11,3.09,3.4,ink);oval(1,-12.3,1,1,ivory)}
    },near,.23*d+.092*Math.sin(t*2+d),near)
    oval(d*11+x*6,-4,3*near,1.7*near,'#c8624d')
   }
   if(chew>.01)oval(x*9,-2,2.5,3,ink)
   else at(x*9,0,()=>trace('M-4 -3 Q0 2 4 -3',2))
  },1-.44*retreat,0,1-.38*retreat)
  if(chew)claw(far)
  claw(-far)
  if(chew>.01)at(1,2,()=>paint('M-7 -2 Q-5 -7 -1 -5 Q7 -7 8 -1 Q7 5 -1 4 Q-9 4 -7 -2Z','#f6d595',1.75),chew)
 },open,0,open)
 c.restore()
}

export const crabPhase=(distance,k)=>tau*distance/(k*pace)
