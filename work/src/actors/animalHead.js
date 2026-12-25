import {pen} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {base,ink,ivory} from './coats.js'
import {headFur} from './animalFur.js'
import {ease} from './animalRig.js'

// The head pivots around the atlas joint. Positive yaw looks right. The
// two landmarks of a pair have opposite depth offsets, including at 90°.
const sizes={
 cat:[31,20,10.4],snow:[34,21,9.7],tux:[31,20,10.8],bun:[30,14,9.4],
 dog:[31,19,10.2],fox:[32,20,10.7],pup:[31,20,10.6],
 squirrel:[31,18,10],mouse:[26,21,9.9],bear:[30,20,10.3],raccoon:[33,20,11.6],
 seal:[30,0,10],otter:[31,23,10.3],tabby:[31,19,10.2],panda:[34,20,11.5],fawn:[28,19,10.2],
 ferret:[29,20,10.9],cub:[31,20,10.2],collie:[34,21,10.2]
}
export function headView(s,yaw){
 const [width,ear,gap]=sizes[s]
 const x=Math.sin(yaw),front=Math.cos(yaw),side=x*x
 const spin=yaw-.145*x,dx=Math.sin(spin),dy=Math.cos(spin)
 const long=['dog','pup','fox','bear','mouse','cub','collie','fawn'].includes(s)
 const nose=dx*(width*(long?.88:.823)+2.5*ease((.17-dy)/.37))
 const eyeYaw=yaw-.4*x
 const eyes=[-1,1].map(d=>{
  const z=dy-d*(dx*d>0?.86:.531)*dx
  return {d,z,x:dx*width*.575+d*gap*dy+d*3.4*Math.max(0,d*dx)+dx*5.5*ease((.09-dy)/.54),y:1.6*dy-.83*d*dx-1.43,
   visible:ease((z-.115)/.36)}
 })
 const ears=(s==='seal'?[]:[-1,1]).map(d=>{
  const droop=s==='dog',bun=s==='bun',z=-d*x
  // Let the skull conceal the root gradually on both sides of the turn.
  const layer=ease((z+.59-.7*ease((.44-front)/1.04))/.58)
  if(s==='fawn'){
   // Project both ends of the ear. Behind the head, the left and right
   // roots swap places and the tips must follow them past the profile.
   const tx=18.5*d*front-x*(4.6+4.35*z),ty=14.75+1.95*side-1.85*z
   return {d,z,layer,x:ear*d*front-(5.8+2.85*z)*x,y:-17.8+3.1*z-1.65*side,
    turn:Math.atan2(tx,ty),length:Math.hypot(tx,ty)/23}
  }
  const setBack=droop?14*ease((z+.35)/.89):5.8
  const tuck=ease(z)*ease(front/.62)
  return {d,z,layer,x:(droop?22:ear)*d*front-setBack*x+(droop?0:6.1*side-3.4*tuck)*d,
   y:(droop?-21:bun?-21:s==='mouse'?-16:-17.8)+z*(droop?1:3.1)-side*1.65}
 }).sort((a,b)=>a.z-b.z)
 return {yaw,eyeYaw,x,front,side,dx,dy,eyes,ears,width,nose,long,face:ease((dy+.18)/.29)}
}

const smooth='M-23 14 Q-34 9 -30 -5 C-27 -19 -18 -26 -2 -26 Q21 -28 28 -10 Q36 6 23 14'
const cheek='M-24 14 Q-33 10 -31 4 L-34 4 Q-32 -1 -30 -2 L-33 -3 Q-30 -9 -27 -11 C-24 -22 -13 -26 -1 -26 Q18 -28 26 -13 Q32 -9 31 -5 L29 -5 Q34 -2 33 2 L31 2 Q34 11 24 14'
const ruff='M-25 14 Q-33 14 -34 9 L-31 9 Q-38 6 -35 2 L-31 3 L-35 -2 L-31 -2 Q-33 -6 -29 -10 L-28 -9 Q-26 -19 -13 -24 L-10 -23 L-7 -26 L-6 -23 Q-2 -26 3 -24 L8 -26 L8 -23 C18 -25 25 -17 28 -10 L31 -11 L30 -7 Q36 -5 32 -2 L35 -1 L32 2 L36 3 Q36 7 31 8 L34 10 Q31 14 25 14'
const foxHead='M-23 14 Q-31 10 -37 1 L-31 2 L-36 -4 L-30 -4 Q-25 -25 -4 -25 Q21 -28 28 -9 L34 -4 L31 -3 L37 -1 Q35 8 23 14'
const cap={snow:ruff,panda:cheek,tabby:cheek,collie:ruff,cat:cheek,bun:cheek,fox:foxHead,raccoon:cheek,squirrel:cheek}
// Cache the actual upper edge in head coordinates. The hand-drawn
// contour is asymmetric and differs between short and fluffy coats.
const crowns=new Map()
function crownAt(c,edge,closed,x){
 let table=crowns.get(edge)
 if(!table){
  table=new Float32Array(109)
  const outline=new Path2D(closed)
  c.save();c.resetTransform()
  for(let i=0;i<table.length;i++){
   let a=-32,b=0
   for(let j=0;j<10;j++){
    const mid=(a+b)/2
    if(c.isPointInPath(outline,i/2-27,mid))b=mid
    else a=mid
   }
   table[i]=b
  }
  c.restore();crowns.set(edge,table)
 }
 const u=2*(x+27),i=Math.floor(u)
 return table[i]+(table[i+1]-table[i])*(u-i)
}
// One open arch for a pointed ear. The root on the outside follows
// the temple, the inner side reaches onto the forehead. Only the actual
// crown can cross its base, never an extra arc partway down the forehead.
const earReveal=.34,earClear=.73
function pointedEar(c,s,e,h,swing,twitch,fold,w,closed){
 const fox=s==='fox',white=s==='snow'
 const {x,y,d,z}=e,r=(fox?10.9:10.1)*(1-.18*h.side)
 const lean=d*h.front*.13+.12*h.x+swing*.043+twitch+.26*d*fold
 const height=(fox?18:15.4)*(1-.24*fold)
 const tx=x+height*Math.sin(lean)+.55*d,ty=y-height
 const edge=26.6*w
 const l=Math.max(-edge,x-r),b=Math.min(edge,x+r)
 const root=(v,sign)=>{
  const outer=ease(.5+sign*x/34)
  const temple=crownAt(c,cap[s]||smooth,closed,v/w)
  return temple+.15+ease((e.layer-earClear)/(1-earClear))*(1-outer)*(8.4+1.6*h.side)
 }
 const ly=root(l,-1),ry=root(b,1)
 const shape=new Path2D()
 shape.moveTo(l,ly)
 shape.bezierCurveTo(l+.16*(tx-l),ly-.43*(ly-ty),tx-4.5,ty,tx,ty)
 shape.bezierCurveTo(tx+4.4,ty,b+.15*(tx-b),ry-.49*(ry-ty),b,ry)
 const colour=s==='tux'?'#625e5b':s==='cat'&&d<0?'#f4dcad':base[s]
 const inner=ease((h.front+.055+.19*z)/.96)
 return ()=>{
  c.fillStyle=colour;c.fill(shape)
  c.save();c.clip(shape)
  if(fox){
   const tip=new Path2D()
   tip.moveTo(tx-12,ty-1);tip.lineTo(tx+12,ty-1);tip.lineTo(tx+11,ty+10)
   tip.quadraticCurveTo(tx+6,ty+7,tx+3,ty+8)
   tip.quadraticCurveTo(tx,ty+4,tx-8,ty+9)
   c.fillStyle='#8d6148';c.fill(tip)
  }
  if(inner>.066){
   const a=fox?7:4,m=(x+tx)*.5+.6*z,k=Math.sqrt(inner)
   const p=new Path2D(),span=5.4*inner,baseY=ty+a+8.2*k
   p.moveTo(m-span,baseY);p.quadraticCurveTo(tx,ty+a-6*k,m+span,baseY)
   p.quadraticCurveTo(m,baseY-2*k,m-span,baseY)
   c.fillStyle=s==='tux'?'#dfbbaa':fox?'#fff0d4':'#edb8aa'
   c.fill(p)
  }
  c.restore()
  c.strokeStyle=ink;c.lineWidth=1.91;c.stroke(shape)
  if(white)pen(c).at(x,ty+12,()=>nib(c,ink).trace('M-2 0 l1 2 M1 0 l.5 2',1.13,'#af947b'),d,0,1)
 }
}
function ear(c,s,e,h,swing,twitch,fold,rim,shoulder){
 const {at,path,oval}=pen(c),{paint,trace}=nib(c,ink)
 const {x,y,d,z}=e,flop=s==='dog',round=['bear','raccoon','mouse','squirrel','cub','otter','ferret'].includes(s)
 const outward=d*h.front
 const deer=s==='fawn'
 const lean=deer?e.turn+swing*.055+twitch:outward*(s==='bun'?.105:.13)+.12*h.x+swing*(flop?.22:s==='bun'?.13:.043)+twitch
 const facing=ease((h.front+(deer?.26:.43)+.36*z)/1.12)
 const outer=base[s]
 const width=1-h.side*(deer?.23:round?.22:flop?.13:.19)
 const length=deer?e.length:1
 at(x,y,()=>{
  // In the transition the turning cranium hides a progressively
  // smaller part of the ear. Stroke just the arc inside the ear.
  const paintRim=(shape,boundary=rim)=>{
   if(!boundary)return
   c.save()
   c.clip(new Path2D(shape))
   c.setTransform(boundary.matrix)
   c.lineWidth=3.2;c.strokeStyle=ink;c.stroke(boundary.path)
   c.restore()
  }
  if(deer){
   // Rotate the pinna about its own root. Its long axis turns through
   // the vertical in profile, with the near ear slightly lower.
   const edge='M-6.45 3 C-10.9 -5 -6.38 -19 -1.1 -22.15 Q1.6 -24.9 5.25 -19.4 C9.77 -12 10 -2 5 4.3'
   paint(edge,outer,1.9)
   if(facing>.01)at(0,0,()=>{
    path('M-3.8 .5 Q-6.9 -8 -.4 -17.5 Q7.1 -10 3.6 -.5 L1.5 -3Z','#edb198',null)
   },Math.sqrt(facing),0,1)
   paintRim(edge)
   return
  }
  if(s==='panda'||s==='collie'){
   const panda=s==='panda'
   const edge=panda?'M-10 1 C-9 -10 -5 -17 1 -16 Q11 -15 11 -5 Q11 3 7 7':
     'M-10 5 Q-12 -16 -3 -16 C6 -14 13 -9 13 0 Q12 8 6 7 L0 -3'
   if(!panda)path('M-10 5 L1 -7 L5 6 Q-1 10 -10 5Z',outer,null)
   paint(edge,panda?ivory:outer,1.9)
   if(facing>.02)at(0,0,()=>{
    if(panda){
     path('M-6 -.2 Q-4 -13 2 -12 C9 -10 8 0 5 2 L3 -1 L2 1 Q-2 -3 -6 -.2','#765047',null)
     trace('M-2 -7 Q0 -10 3 -8',1.46,'#edab8c')
    }else trace('M-5 -8 Q2 -10 5 -2',1.48,'#57362f')
   },facing,0,1)
   paintRim(edge)
   return
  }
  if(flop){
   // A hanging ear swivels at the root. Its broad end trails the cheek
   // instead of mirroring from one side to the other on a rear view.
   c.transform(1,0,.345*outward-.067*h.x,1,0,0)
   const edge='M-9 17 C-14 28 -9 35 0 35 Q14 35 12 21 C11 11 7 -1 0 -2 Q-7 -1 -9 17'
   paint(edge,outer,1.94)
   trace('M6 31 Q10 28 9 22',1.32,'#dfc290')
   paintRim(edge)
   if(shoulder)paintRim(edge,shoulder)
   return
  }
  if(round){
   const mouse=s==='mouse',chip=s==='squirrel'
   const edge=s==='otter'?'M-7 4 Q-11 -5 -4 -7 C2 -10 9 -4 7 2 L4 5':mouse?'M-11 4 C-22 -11 -9 -21 3 -17 C19 -14 17 3 6 9':
    chip?'M-9 3 Q-9 -12 -1 -12 Q8 -12 9 1 Q9 6 6 8':'M-9 1 C-12 -13 9 -13 10 -2 Q11 4 6 8'
   paint(edge,outer,1.94)
   if(facing>.005)at(0,mouse?-4:-.9,()=>{
    oval(0,0,mouse?8.6:s==='otter'?3.5:4.9,mouse?9:s==='otter'?3.4:5.3,mouse||s==='ferret'?'#f1bca9':s==='otter'||s==='cub'?'#82593e':s==='raccoon'?'#756d63':'#c18c63')
    if(!mouse&&s!=='otter')trace('M-4 -1 Q-2 -7 2 -5 Q6 -3 4 1',1.3)
   },facing,0,1)
   paintRim(edge)
   return
  }
  if(s==='bun'){
   const shape='M-10 5 C-8 -5 -8 -26 -1 -26 Q7 -27 8 3 L9 9'
   paint(shape,outer,1.89)
   if(facing>.005)at(0,0,()=>path('M-4 0 C-5 -17 -1 -24 2 -17 Q4 -14 4 0 Q1 -4 -4 0Z','#f8dfd9',null),facing,0,1)
   paintRim(shape)
   return
  }
 },flop?width:d*width,flop?swing*.145-.095*h.x+outward*.025:lean+fold*(s==='bun'?.56:.15*d),length*(1-fold*(s==='bun'?.47:flop?0:.24)))
}

function face(c,s,h,mood,blink,t,portrait,pitch){
 const {at,oval,path}=pen(c),{trace,paint}=nib(c,ink)
 const closed=blink||mood==='purr'||mood==='sleep',smile=mood==='joy'||mood==='chat'
 const cat=['cat','snow','tux','tabby'].includes(s),fox=s==='fox',raccoon=s==='raccoon',bear=s==='bear'||s==='cub'
 const round=bear||s==='pup'||s==='dog'||s==='collie'||s==='panda',small=s==='mouse'||s==='bun'
 const {dx,dy,face,side,nose}=h
 const y=(s==='bun'?-3:s==='dog'?1:0)+pitch
 if(s==='seal'&&face>.01)at(nose-3.1*dx,y+2*dy+3,()=>{
  oval(-3,.1,6,5,'#f5e5ce');oval(4,.2,6,5,'#f5e5ce')
 },face*(1-.33*side),0,face)
 if(bear&&face>.01)at(nose-3.1*dx,y+2*dy+4.3,()=>oval(0,0,10.9,7.8,'#f9e9d3'),face*(1-.33*side),0,face)
 for(const e of h.eyes){
  if(e.visible<.08)continue
  at(e.x,e.y+y,()=>{
   if(raccoon&&!closed)oval(0,0,3.72,4.15,'#fff7e4')
   if(!raccoon&&!fox&&e.z>.18){
    const blush=e.d*(6.3*dy)-5*dx
    c.save();c.globalAlpha*=ease((e.z-.18)/.34)
    oval(blush,4.35,smile?4.3:3.47,1.83,smile?'#efa091a9':'#edafa377')
    if(smile||mood==='purr'||s==='tux')at(blush,4.3,()=>trace('M-2 -1 l-1 2.7 M1 -1 l-.8 2.5 M4 -1 l-1 2',1.17,'#cf8873'),.85)
    c.restore()
   }
   if(s==='pup'||fox||s==='fawn'||s==='collie')oval(0,-7.1,3.8,1.92,ivory,null,0,e.d*.17)
   if(closed)trace('M-3.2 .3 Q-.1 3.2 3.4 .1',1.9,raccoon?ivory:ink)
   else if(smile&&s!=='dog')trace('M-3 1 Q-.5 -3.7 3.2 1',2)
   else if(s==='bun'||s==='tux')trace('M.2 -1.3 Q-.3 .1 0 1.8',2.8)
   else oval(.1,0,portrait?2.14:1.97,mood==='startle'?2.9:small?2.42:2.21,ink)
  },e.visible*(1-.06*side),0,Math.sqrt(e.visible))
 }
 if(face<.08)return
 const snout=h.long&&s!=='mouse'
 const chin=y+2*dy-2
 at(nose,chin,()=>{
  if(s==='bun'){
   trace('M-2.1 5 Q-1 3.7 1.9 4.9',1.87)
   if(smile||mood==='eat')oval(0,7.4,1.5,1.6,ink)
   else trace('M-1.1 7.4 Q0 8.2 1.1 7.5',1.46)
  }else{
   if(snout)path('M-3.3 2 C-3.2 .3 2.8 .5 3.4 1.9 Q3.8 3.4 .1 5 Q-3.3 3.6 -3.3 2Z',ink,null)
   else oval(.1,2.7,s==='tux'?2.7:2.1,s==='tux'?1.85:1.46,ink)
   at(-2.4*dx,0,()=>{
    if((smile||mood==='hello')&&cat||smile&&round)paint('M-3.5 7 C-3 15 4 15 3.6 7 Q1 8 .3 6 Q-1 8 -3.5 7Z','#efb6a7',1.56)
    if(mood==='eat')oval(0,7.6,2.43,1.7+.54*Math.sin(11*t),ink)
    else if(mood==='startle'||mood==='tea')oval(0,7.3,1.5,1.82,ink)
    else if(bear)trace('M0 3 L0 6 M-3.5 7 Q-.1 6 3 7',1.73)
    else if(s==='snow'&&!smile)trace('M-2.1 7 L.2 5.6 L2.4 7',1.71)
    else if(fox||s==='squirrel'||s==='mouse')trace('M-3.7 5.9 Q-.4 9.5 3.8 5.7',1.76)
    else if(s==='pup'||s==='dog'||s==='collie'){
     const turn=ease((Math.abs(dx)-.19)/.62),lip=new Path2D()
     const mid=5.15+2.4*turn
     lip.moveTo(-5.3,5.7)
     lip.quadraticCurveTo(-3,9.45-1.85*turn,0,mid)
     lip.quadraticCurveTo(3,9.45-1.85*turn,5.3,5.7)
     c.lineWidth=1.87;c.strokeStyle=ink;c.stroke(lip)
    }
    else if(side>.57)trace('M-4 5 Q-.4 9.2 4 5',1.76)
    else trace('M-5.6 5 Q-4.1 9.3 -.1 5 Q2.8 9.2 5.9 5',1.86)
   },1-.4*side,0,1)
  }
 },face,0,face)
 if(cat||s==='mouse'||s==='otter'||s==='ferret'||s==='seal')for(const e of h.eyes){
  if(e.visible<.01||dy<-.12)continue
  const short=s==='tux'||s==='mouse'||s==='otter'||s==='ferret'
  const show=e.visible*ease((dy+.12)/.53)*ease((e.z-.23)/.53)
  if(show<.07)continue
  const root=Math.min(.84*h.width,e.d*(e.x+dx*1.7)+(short?10:16)*Math.max(.54,dy))
  at(e.d*root,y+e.y+4,()=>{
   trace(short?'M0 0 l7 -1 M1 3 l6 1':'M0 -4 l6 -1 M1 0 l7 .2 M0 4 l6 2',1.42)
  },e.d*show,.12*dx,Math.sqrt(show))
 }
}

export function animalHead(c,s,yaw,mood,blink,t,{swing=0,twitch=0,pitch=0,portrait=false,join=0,fold=0,neck=null,overlap=null}={}){
 const {at,path}=pen(c),{trace}=nib(c,ink),h=headView(s,yaw)
 const edge=cap[s]||smooth,w=h.width/(edge===smooth?30:edge===ruff?34:32)*(1-h.side*.055)
 const chin=edge===smooth||edge===foxHead?'M23 14 Q3 24 -23 14':edge===ruff?'M25 14 Q0 25 -25 14':'M24 14 Q0 24 -24 14'
 const closed=edge+' Q0 24 '+(edge===smooth||edge===foxHead?-23:edge===ruff?-25:-24)+' 14Z'
 const sideways=neck?neck.side*neck.open*(1-(overlap?.tuck||0)):0
 const pointed=['pup','fox','cat','tux','snow','tabby'].includes(s)
 for(const e of h.ears){
  if(pointed){
   e.draw=pointedEar(c,s,e,h,swing,twitch*e.d,fold,w,closed)
   if(e.layer<earClear)e.draw()
  }else if(e.layer<1)ear(c,s,e,h,swing,twitch*e.d,fold)
 }
 at(0,0,()=>{
  path(closed,base[s],null)
  c.save();c.clip(new Path2D(closed));headFur(c,s,h,pitch);c.restore()
 },w,0,1)
 const stroke=()=>at(0,0,()=>{
  if(Math.abs(sideways)>.01){
   const sign=sideways<0?-1:1
   const wash=c.createLinearGradient(-28*sign,-9,-39*sign,11)
   wash.addColorStop(.12,ink)
   wash.addColorStop(.49,'rgba(48,40,33,'+(1-.32*Math.abs(sideways))+')')
   wash.addColorStop(.9,'rgba(48,40,33,'+(1-Math.abs(sideways))+')')
   trace(edge,1.96,wash)
  }else trace(edge,1.96)
  if(join>.01){
   // Ink fades out at the nape, leaving the neck and shoulder attached.
   const dir=sideways<0?-1:1
   const shade=c.createLinearGradient(-13*dir,0,19*dir,0)
   shade.addColorStop(0,'rgba(48,40,33,'+(1-Math.abs(sideways))+')')
   shade.addColorStop(.68,ink)
   c.save();c.globalAlpha*=join;trace(chin,1.85,shade);c.restore()
  }
 },w,0,1)
 // Only the part of the jaw inside the true shoulder silhouette can
 // recede. The exterior ink stops right on the back, with no spur.
 if(!overlap?.tuck)stroke()
 else{
  if(overlap.tuck<1){
   c.save();c.clip(overlap.mask);c.globalAlpha*=1-overlap.tuck;stroke();c.restore()
  }
  const outside=new Path2D(overlap.mask)
  outside.rect(-140,-120,280,250)
  c.save();c.clip(outside,'evenodd');stroke();c.restore()
 }
 for(const e of h.ears)if(e.layer>0){
  c.save()
  if(pointed){
   // Reveal the ear from the temple inward along the actual head
   // outline. The inner edge lifts only once the crown is fully clear.
   const reveal=ease((e.layer-earReveal)/(earClear-earReveal))
   if(reveal>0){
    if(reveal<1){
     const start=e.x+Math.sign(e.x)*12*(1-2*reveal)
     const visible=new Path2D()
     visible.rect(start,-60,Math.sign(e.x)*70,80)
     c.clip(visible)
    }
    e.draw()
   }
   c.restore()
   continue
  }
  let rim=null
  if(e.layer<1){
   const scale=1-e.layer*(s==='dog'?.64:.67)
   const path=new Path2D()
   path.addPath(new Path2D(closed),new DOMMatrix().scale(scale*w,scale))
   rim={path,matrix:c.getTransform()}
   const visible=new Path2D(path)
   visible.rect(-72,-82,144,152)
   c.clip(visible,'evenodd')
  }
  ear(c,s,e,h,swing,twitch*e.d,fold,rim,overlap?.rim)
  c.restore()
 }
 face(c,s,h,mood,blink,t,portrait,pitch)
 return {closed,w}
}
