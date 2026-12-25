import {clamp,hash,pen,tau} from '../render/pen.js'
import {residentHead,underHair} from './residentHead.js'
import {residentStance} from './stride.js'

const ink='#60402f',skin='#ffebd4',linen='#fff7e3'
const mix=(a,b,q)=>a+(b-a)*q
// Short, careful steps on wet stones. Measure the gait by distance along
// the steps and let the knees stop walking as the bather settles down.
export function stairGait(s,view,child){
 const q=s.enter?s.walk:1-s.walk
 const w=clamp(Math.min(q,1-q)*9),a=tau*(child?6:5)*q
 const wave=Math.sin(a)*w
 const feet=[-1,1].map(d=>{
  const p=residentStance(d,view.dx,view.front)
  const lift=Math.max(0,Math.sin(a)*d)*w*5.2
  const reach=Math.cos(a)*d*w*10.7
  const ground=p.y+view.front*reach*.52
  return {side:d,ground,lift,x:p.x+view.dx*reach,y:ground-lift,angle:.025*lift*view.dx}
 })
 return {feet,w,bob:-Math.abs(wave)*2.3+s.bob,sway:wave*1.6,roll:wave*.025,shift:wave*.65,pass:wave*.6}
}

function bareLimb(c,a,b,d,r,foot){
 const p=new Path2D()
 p.moveTo(a.x,a.y);p.lineTo((a.x+b.x)/2,(a.y+b.y)/2)
 p.quadraticCurveTo(b.x,b.y,(b.x+d.x)/2,(b.y+d.y)/2)
 p.lineTo(d.x,d.y)
 // Ink the complete silhouette before filling either part at the ankle.
 c.strokeStyle=ink;c.lineWidth=2*(r+outline);c.stroke(p)
 if(foot){c.lineWidth=2*outline;c.stroke(foot)}
 c.strokeStyle=skin;c.lineWidth=2*r;c.stroke(p)
 if(foot){c.fillStyle=skin;c.fill(foot)}
}
function towel(g,id,turn){
 const {at,line,path}=g
 const h=id==='book'?-53:id==='lang'?-48:-46
 at(-turn*3,h,()=>{
  path('M-16 -3 Q-17 -8 -9 -8 L10 -7 Q16 -7 17 -2 L15 3 Q-2 1 -14 4Z','#f7ead3',ink,1.64)
  path('M-18 -2Q-19 -6 -15 -8 Q1 -12 15 -7 Q19 -6 16 -2 Q14 0 11 -1 Q-2 -4 -14 0 Q-17 1 -18 -2Z',linen,ink,1.47)
  line('M-10 -5Q-6 -7 4 -6 M9 -5l3 .5','#a6cdc4',1.54)
 },1,turn*.076-.047)
}
const trunksOnly=new Set(['baker','post','fisher','lang','ranger','master','netter','keeper'])
// Work in the rib cage's frame. On a turn the outside edge at the
// armpit can belong to the upper arm, the ribs or the opposite arm.
const pit=-47.6,armRadius=4.54,outline=1.625
function shoulders(g,pose,arms,w){
 const {c}=g
 const {root,roll}=pose,cos=Math.cos(roll),sin=Math.sin(roll)
 const local=p=>({x:(p.x-root.x)*cos+(p.y-root.y)*sin,y:(p.y-root.y)*cos-(p.x-root.x)*sin})
 const cuts=arms.map(arm=>{
  const a=local(arm.shoulder),b=local(arm.elbow)
  const slope=(b.x-a.x)/(b.y-a.y)
  return {slope,x:a.x+(pit-a.y)*slope,r:(armRadius+outline/2)*Math.hypot(1,slope)}
 })
 // Both shoulder curves flow into the tangent of whichever edge is
 // exposed. Only the overlapping forearms and armpits have an inner line.
 const edge=d=>{
  let x=16.62*w/18,slope=-.095
  for(const p of cuts)if(d*p.x+p.r>x){
   x=d*p.x+p.r;slope=d*p.slope
  }
  // The collarbone narrows continuously in profile.
  const clavicle=(x-7)*.32
  return {x:x*d,cx:(x-4.15*slope)*d,neck:t=>d*(7+clavicle*t)}
 }
 const l=edge(-1),r=edge(1)
 const p=new Path2D()
 p.moveTo(l.x,pit)
 p.bezierCurveTo(l.cx,pit-4.15,l.neck(1.84),-57.7,l.neck(1),-59.1)
 p.bezierCurveTo(l.neck(.61),-59.75,-7,-60.35,-7,-63.4)
 p.lineTo(-7,-72);p.lineTo(7,-72);p.lineTo(7,-63.4)
 p.bezierCurveTo(7,-60.35,r.neck(.61),-59.75,r.neck(1),-59.1)
 p.bezierCurveTo(r.neck(1.84),-57.7,r.cx,pit-4.15,r.x,pit)
 c.fillStyle=skin;c.fill(p)
 c.lineWidth=outline;c.strokeStyle=ink;c.stroke(p)
}
function outfit(g,pose,trim,cloth,w,bare){
 const {at,path,line,oval}=g
 const {upper:{front,dx},id}=pose
 const kid=id==='lang'
 at(0,0,()=>{
  if(bare)path('M-17 -52 Q-16 -41 -16 -31 L16 -31 Q16 -41 17 -52Z',skin,ink,1.7)
  else path('M-7 -73 L-7 -63 Q-7 -60 -12 -58 L-13 -43 L13 -43 L12 -58 Q7 -60 7 -63 L7 -73Z',skin,ink,1.76)
  const shorts=kid?'#488884':trim
  path('M-16 -35 Q-20 -28 -18 -15 Q-11 -13 -2 -15 L0 -20 L2 -15 Q8 -13 18 -16 Q19 -28 16 -35 Q3 -32 -16 -35Z',shorts,ink,1.82)
  line('M-16 -18Q-11 -16 -5 -18 M5 -18Q12 -17 16 -19',linen,1.42)
  if(bare){
   line('M-16 -32Q-1 -30 16 -32',kid?'#ffb067':linen,2.51)
   if(front>.18)at(13*dx,-31,()=>{
    line('M-2 4L0 0L2 3.7',linen,1.49)
    oval(0,0,1.28,1.31,linen)
   },front,0,1)
   if(kid)line('M-15 -21l9 .6M6 -21l9 -.8','#ffb46d',1.69)
   return
  }
  const scoop=4.1+Math.max(0,front)*10.75
  const rim='M-10 -59 Q'+(dx*6.8)+' '+(-59+scoop)+' 10 -59'
  path(rim+' Q14 -59 16 -56 Q13 -51 17 -46 L18 -31 Q3 -28 -18 -31 L-17 -47 Q-13 -50 -16 -56 Q-14 -59 -10 -59Z',cloth,ink,1.94)
  at(0,1.02,()=>line(rim,trim,1.45))
  if(front>.18)at(dx*11,0,()=>{
   oval(-1,-47,1.16,1.31,trim)
   oval(-1,-43,1.16,1.31,trim)
  },front,0,1)
  line('M-15 -34 Q-2 -32 15 -34',trim,1.32)
 },w/18,0,1)
}
function armPose(pose,limb,s){
 const {shoulder,elbow,hand,d}=limb,{view}=pose
 const k=s.settle,side=d*view.front
 // The elbows float out to either side and palms meet the moving surface.
 const roll=Math.sin(2.3*s.age+d*1.94+view.dx)*1.3
 const ex=mix(elbow.x,side*27+view.dx*6,k)
 const ey=mix(elbow.y,-41+roll*.42,k)
 const cup=Math.max(0,Math.sin(.81*s.age+.8*d+.046*hash(pose.id)))**6
 const hx=mix(hand.x,side*(22-7*cup)+view.dx*12,k)
 const hy=mix(hand.y,-41.6+roll-5.4*cup,k)
 return {shoulder,elbow:{x:ex,y:ey},hand:{x:hx,y:hy},cup,d}
}
function palm(g,{hand,d,cup},k){
 g.at(hand.x,hand.y,()=>{
  g.c.globalAlpha*=clamp((k-.48)*3.25)
  g.path('M-2.3 4.4 C-6 4.1 -6.63 -.76 -4.1 -3.38 Q-1.38 -6 2.65 -4.54 Q5.6 -3.43 5.41 -.86',skin,ink,1.54)
  if(cup>.12)g.line('M-1.5 .86 q1 .5 2.4 -.25','#cf926e',1.19)
 },d,.14*d,1)
}
export function bather(c,a,pose,s,blink){
 const g=pen(c),{at}=g
 const {root,head,roll,view,id,arms,legs}=pose
 const cloth=id==='herbal'?'#fff2ed':linen
 const trim=id==='lang'?'#4c7677':a.scarf||'#788e81'
 const rest=s.settle>.9
 const slow=(s.age+(hash(a.id)%113)*.082)%9
 const closed=blink||rest&&slow<4.6
 pose.bareHead=true
 c.save()
 if(s.wet>0){
  c.beginPath()
  c.moveTo(-90,-171);c.lineTo(90,-171);c.lineTo(90,.2)
  c.bezierCurveTo(28,-1.4,15,1.6,0,.4)
  c.quadraticCurveTo(-26,-1.1,-90,.1)
  c.closePath();c.clip()
 }
 c.translate(0,s.depth)
 const bare=trunksOnly.has(id),w=14.9+3.46*pose.upper.front**2
 const limbs=arms.map(l=>armPose(pose,l,s))
 const limbBack=l=>l.shoulder.z<-.52
 c.save()
 if(bare){
  c.translate(root.x,root.y);c.rotate(roll)
  c.beginPath();c.rect(-84,pit-1,168,132);c.clip()
  c.rotate(-roll);c.translate(-root.x,-root.y)
 }
 for(const l of limbs)if(limbBack(l))bareLimb(c,l.shoulder,l.elbow,l.hand,armRadius)
 for(const l of legs){
  const p=l.shoe
  const foot=new Path2D()
  foot.ellipse(p.x+1.58*view.dx,p.y-3.6,5.08+Math.abs(view.dx)*1.62,3.53,p.angle,0,tau)
  bareLimb(c,l.hip,l.knee,{x:p.x,y:p.y-6.18},4.79,foot)
 }
 if(id==='xi'||id==='lens')at(head.x,head.y,()=>underHair(c,pose),head.scale,head.angle)
 at(root.x,root.y,()=>outfit(g,pose,trim,cloth,w,bare),1,roll)
 for(const l of limbs)if(!limbBack(l))bareLimb(c,l.shoulder,l.elbow,l.hand,armRadius)
 c.restore()
 if(bare)at(root.x,root.y,()=>shoulders(g,pose,limbs,w),1,roll)
 if(s.settle>.48)for(const l of limbs)palm(g,l,s.settle)
 at(head.x,head.y,()=>{
  residentHead(c,pose,closed,rest&&slow>7.9,false)
  towel(g,id,view.dx)
 },head.scale,head.angle)
 c.restore()
}
