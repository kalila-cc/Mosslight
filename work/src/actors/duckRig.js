import {duckSteps} from './animalRig.js'
import {pen,clamp,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {base,ink,duckCrown} from './coats.js'

const down=base.duck
const bibCurves=[
 [-19,-19,-14,-26],[-14,-35,-7,-38],[-3.5,-36.5,0,-35],[4.5,-37,9,-39],
 [19,-32,17,-23],[22,-8,9,-7],[-10,-4,-15,-10]
]
// Sample the original patch once. Store latitude and longitude in the
// resting pose so that its raised corners keep their shape during a turn.
const bibSurface=[]
let px=-15,py=-10
for(const [ax,ay,bx,by] of bibCurves){
 for(let i=0;i<12;i++){
  const p=i/12,q=1-p
  const u=q*q*px+2*q*p*ax+p*p*bx,v=q*q*py+2*q*p*ay+p*p*by
  const radius=33*Math.sqrt(1-Math.pow(Math.abs((v+25)/(v<-25?22:21)),2.25))
  bibSurface.push({v,radius,phi:Math.asin((u+1)/radius),neck:ease((-v-24)/20)})
 }
 px=bx
 py=by
}
function ease(x){x=clamp(x);return x*x*(3-2*x)}

// Across the chest and along the spine are perpendicular axes on the ground.
// Depth controls visibility, independently of the screen-space silhouette.
export function walkingDuck(c,a,t,k,v,g,stride,blink,onRig){
 const {at,oval,path}=pen(c),{paint,trace}=nib(c,ink)
 const stand=stride?.standing??1
 const yaw=stride?.yaw??Math.atan2(stride?.dx??a.dir??1,stride?.dy??0)*stand
 const x=Math.sin(yaw),y=Math.cos(yaw),profile=x*x
 const turn=clamp((stride?.spin||0)/8,-1,1)*stand
 const breath=Math.sin(v*2.32)
 const bob=g.bob*stand+breath*(.84-.63*stand)
 const sway=g.sway*y*stand
 const joints=onRig&&{legs:[],wings:[]}
 const sides=[-1,1]
 const neckX=6*x,neckY=-43+.37*breath*(1-stand)+.75*g.flick*stand
 const tilt=.017*Math.sin(v*1.44)*(1-stand)+.05*x*stand-.032*turn
 const ct=Math.cos(tilt),st=Math.sin(tilt)

 // Occlude from the centre towards the silhouette as a joint rolls away.
 function rim(direction,edge,draw){
  c.save()
  c.beginPath()
  c.rect(Math.sign(direction)*edge,-105,Math.sign(direction)*85,120)
  c.clip()
  draw()
  c.restore()
 }
 function feet(){
  const soles=duckSteps(k,a.id,stride??{distance:t*24*1.25*k},x,y,stand).map((p,i)=>{
   const contact=stride?.contacts?.[i]
   const z=contact?.lift??p.lift
   const ground=contact?(contact.y-stride.y)/k:p.ground
   const dx=contact?(contact.x-stride.x)/k:p.x
   const rock=Math.sin(tau*p.flight)*z*.052*x
   const hip=sway+10*p.side*y
   const lean=clamp((dx-hip)/(ground-z-bob+18),-.56,.56)
   if(joints)joints.legs.push({depth:-p.side*x,top:{x:hip,y:bob-18},foot:{x:dx,y:ground-z}})
   return {dx,ground,z,rock,lean}
  }).sort((a,b)=>a.ground-b.ground)
  for(const f of soles){
   oval(f.dx,f.ground,8.5,1.9,'rgba(77,55,27,'+stand*Math.max(0,.16-f.z*.032)+')')
  }
  for(const {dx,ground,z,rock,lean} of soles){
   at(dx,ground-z+breath*.84*(1-stand),()=>{
    // The toes extend past the ankle on the leading edge in profile.
    c.transform(1,0,.22*x+.55*lean,1,0,0)
    at(3.8*x,0,()=>{
     paint('M-5 -22 L-6 -6 Q-10 -1 -6 -.4 Q-1 .6 2 -.4 Q12 -1 7 -5 L4 -22','#e5ac6d',1.94)
     if(stand>.05){
      c.globalAlpha*=stand
      trace('M-2 -1 l.1 -1.8 M2 -1 l-.4 -1.6',1.06,'#ae6e41')
     }
    },1+.19*profile,0,1)
   },1,rock)
  }
 }
 function wing(side,behind=false){
  const depth=-side*x
  const swing=side*g.swing*stand
  const fold=behind?0:ease(-depth/.53)
  const shoulder=side*(behind?20:24)*y+5*x+Math.sign(side*y)*fold*(7+4*(y<0))
  const lift=-33+depth*3+side*g.pass*2*stand
  const angle=side*y*(.03-.25*stand)+x*(.77+swing)+.08*g.flick*stand
  if(joints&&!behind)joints.wings.push([{x:shoulder+sway,y:lift+bob},
   {x:shoulder+sway-12*Math.sin(angle),y:lift+bob+12*Math.cos(angle)}])
  at(shoulder,lift,()=>{
   c.globalAlpha*=ease((1-fold)/.35)
   paint('M-4 1 C-16 7 -6 22 4 15 Q10 11 4 3',down,1.95)
   c.globalAlpha*=stand
   trace('M-4 11 Q-2 14 .5 12 M1 12 Q3 13 4 10',1.2,'#d4ab65')
  },side*(1+.22*profile)*(1-fold),angle*(1-fold),1+.33*profile-.35*fold)
 }
 function bib(){
  // Project the patch along the rounded chest. Past the tangent the
  // hidden edge stays on the silhouette until the near edge meets it.
  const patch=new Path2D()
  const angle=Math.atan2(x,y)
  for(const {v,radius,phi,neck} of bibSurface){
   const a=clamp(angle+phi,-Math.PI/2,Math.PI/2)
   patch.lineTo(-1+neckX*neck+radius*Math.sin(a),v)
  }
  patch.closePath()
  c.fillStyle='#fff9dc'
  c.fill(patch)
 }
 function body(){
  // Use the two stroke endpoints in coats.duck[0], in the same transform
  // as the face. Keep the whole neck in body space even during a head bob.
  const left=neckX-23*ct+2*st,ly=neckY-23*st-2*ct
  const right=neckX+22*ct,ry=neckY+22*st
  const tuck=ease(stand*2+Math.abs(x)*1.45),tuft=1-tuck
  const skin=new Path2D()
  skin.moveTo(left,ly)
  const back=-31+1.8*x*tuck
  skin.bezierCurveTo(left-2.5-1.7*x,ly+2,back+1.3,-40.5,back,-37)
  skin.quadraticCurveTo(back-.7-4.3*tuft,-35.5-1.5*tuft,-32.8+.75*x*tuck-7.2*tuft,-33-9*tuft)
  skin.quadraticCurveTo(-33.7-7.3*tuft,-30-2*tuft,-34,-28)
  skin.bezierCurveTo(-37,-9,-15,-2,3,-5)
  skin.quadraticCurveTo(33,-5,31,-25)
  skin.bezierCurveTo(31,-34,right+3-x*1.5,ry+2,right,ry)
  c.fillStyle=down
  c.fill(skin)
  c.save()
  c.clip(skin)
  if(y>-.8)bib()
  c.restore()
  c.strokeStyle=ink
  c.lineWidth=1.81
  c.stroke(skin)
 }
 function tail(){
  at(-31*x,-24-6*y+g.flick*1.3,()=>{
   c.transform(1,0,.68*x,1,0,0)
   paint('M-8 3 Q-11 -1 -11 -12 Q-6 -7 -2 -7 Q1 -12 5 -13 Q4 -7 8 -6 Q11 0 7 4',down,1.84)
   if(y<.36){
    c.globalAlpha*=ease((Math.abs(x)-.53)/.31)
    trace('M-8 3 Q-1 8 7 4',1.84)
   }
  },.92,-.09*x+turn*.19)
 }
 function head(){
  const theta=yaw+(stride?.neck??-turn*.15)+g.trail*.048*stand
  const h=Math.sin(theta),f=Math.cos(theta)
  const bill=()=>{
   at(29*h+1.3*f,-56+2.3*f*stand,()=>{
    paint('M-7 5 Q-6 3.6 -3 3 Q0 -.7 3 2.5 Q7 3 7.5 5 Q7 8 0 8 Q-6 8 -7 5Z','#e8ac67',1.7)
    trace('M-4 5.1 Q0 5.6 4.6 5.2',1.15)
   },1,.08*h,1)
  }
  if(f<.46)bill()
  duckCrown(c)
  at(1.3*f,0,()=>{
   for(const side of sides){
    const depth=.86*f-.5*side*h
    const cheek=.56*f-.83*side*h
    if(cheek>0)oval(21.3*side*f+14*h,-51.8+2*f*stand,3.4*ease(cheek/.5),1.8,'#edafa364')
    if(depth<=0)continue
    at(13*side*f+21*h,-56+.35*(side>0)+2.3*f*stand+2*(depth-.86),()=>{
     if(blink)trace('M-3.1 .5 Q-.1 2.8 3.3 .2',1.94)
     else oval(.05,0,1.98,2.2,ink,null,0,side*.1)
    },ease(depth/.35),0,1)
   }
  })
  if(f>=.46)bill()
  else if(f>-.18)rim(h,28-12*ease((f+.18)/.64),bill)
 }
 at(0,0,()=>{
  feet()
  at(sway,bob,()=>{
   for(const side of sides)if(side*x>0)wing(side,true)
   if(y>-.46)tail()
   body()
   if(y<=-.46)tail()
   else if(y<.36)rim(-x,36-22*ease((.36-y)/.82),tail)
   at(neckX,neckY,()=>at(0,43,head),1,tilt)
   for(const side of sides)if(side*x<.53)wing(side)
  },1,g.roll*y*stand+.035*turn,1+breath*.007)
 },k)
 if(joints)onRig({...joints,hip:{x:sway,y:bob-18},head:{x:sway+6*x,y:bob-56+.75*g.flick*stand}})
}
