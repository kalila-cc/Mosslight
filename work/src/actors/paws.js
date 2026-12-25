import {pen,clamp} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {bodyFur} from './animalFur.js'
import {base,ink,tail,coat,neckBand} from './coats.js'
import {animalHead} from './animalHead.js'
import {animalRig,ease} from './animalRig.js'
import {animalTail} from './animalTail.js'
export {pawCycle} from './animalRig.js'

// As the haunches settle, bring the planted paws together and let
// the wrists straighten. Both the last step and the idle pose use this.
export function pupForelegs(c,fold=0,side=0){
  const {at,path}=pen(c), {trace}=nib(c,ink)
  const spread=fold*(5.4+2.6*side)
  // Wash the rounded shoulders first, then ink just the open sides
  // and toes. A straight closing chord would slice across the white bib.
  for(const d of [-1,1])at(d*(7.6+spread),1.65*fold,()=>{
   const limb='M-6 -16 Q-6 -12 -6.3 -6 C-7 1 1 1.6 5 -.8 Q9 -3 6.6 -9 L6 -18'
   path(limb+' C5 -25 -5 -23 -6 -16Z',base.pup,null)
   trace(limb,1.94)
   trace('M2.7 -.2 Q3 -1.5 2.3 -3',1.22)
  },d,0,1-.33*fold)
}
const shade={panda:'#583d36',fawn:'#ba865f',tabby:'#cf8f57',ferret:'#e8d4c4',otter:'#8c644b',cub:'#916248',collie:'#704433',fox:'#d99866',cat:'#f0dfbf',pup:'#daa876',dog:'#eadbbf',bear:'#c7966e',squirrel:'#c59e74',mouse:'#c9ae92',raccoon:'#837768'}
const fluffy='M-35 -22 Q-37 -33 -31 -40 L-33 -41 Q-30 -45 -22 -47 L-25 -48 Q-10 -57 11 -52 C29 -49 37 -37 34 -23 L36 -24 Q35 -14 29 -12 L31 -11 Q26 -6 12 -8 Q4 -5 -6 -8 Q-24 -5 -31 -13 L-32 -11 Q-35 -15 -35 -22Z'
const smooth='M-34 -22 C-37 -42 -20 -56 2 -52 Q33 -52 35 -25 Q37 -6 15 -8 Q7 -5 -10 -8 Q-34 -6 -34 -22Z'
const bunny='M-36 -23 Q-36 -51 -11 -54 C7 -57 32 -48 34 -26 Q38 -6 20 -8 Q5 -5 -11 -8 Q-37 -5 -36 -23Z'
const round='M-35 -23 C-36 -43 -23 -55 -3 -55 Q25 -57 34 -33 C40 -8 24 -7 7 -7 Q-34 -4 -35 -23Z'

// Both ends of the throat belong to joints. Shape the taper in torso
// coordinates so its silhouette and fur use the very same cross section.
function throatShape(rig,width,height){
 const {head,neck,cx,cy,roll}=rig
 const dir=neck.side,reach=neck.open*dir
 const back=ease((.07-neck.front)/.55)
 const joint=(x,y)=>{
  const dx=x-cx,dy=y-cy
  return [(dx*Math.cos(roll)+dy*Math.sin(roll))/width,
   (dy*Math.cos(roll)-dx*Math.sin(roll))/height]
 }
 const [lx,ly]=joint(neck.atlas.x-18+3*reach,neck.atlas.y-18*head.tilt)
 const [rx,ry]=joint(neck.atlas.x+18+3*reach,neck.atlas.y+18*head.tilt)
 const [bx,by]=joint(neck.root.x,neck.root.y)
 const t=reach*(1-back),top=1-.39*back,mid=1-.18*back
 const p=new Path2D()
 p.moveTo(lx*top,ly);p.lineTo(rx*top,ry)
 p.bezierCurveTo(rx*top+2*t,ry+7,(bx+19)*mid+7*t,by-5,24+7*t,-19)
 p.lineTo(-24+7*t,-19)
 p.bezierCurveTo((bx-19)*mid+7*t,by-5,lx*top+2*t,ly+7,lx*top,ly)
 return p
}

// The same open contour is used for the silhouette and its wash. Painting
// every outside stroke first keeps the shoulder free of belly seams.
function legShape(f,x){
 const {foot:p,bend:b,hock:q,top:a,r}=f
 const fore=f.end>0,heel=r*(fore?.85:.94),thigh=r*(fore?1.27:1.54)
 const toe=x*(fore?2.6:3.1)
 const d=new Path2D(),sole=new Path2D()
 d.moveTo(a.x-thigh,a.y)
 d.quadraticCurveTo(b.x-thigh*.92,b.y,q.x-heel,q.y)
 for(const pth of [d,sole]){
  if(pth===sole)pth.moveTo(q.x-heel,q.y)
  pth.bezierCurveTo(p.x-r+toe*.66,p.y-4.2,p.x-r-1.8+toe,p.y-.02,p.x+toe*.54,p.y)
  pth.bezierCurveTo(p.x+r+1.8+toe,p.y+.05,p.x+r+toe*.68,p.y-3.9,q.x+heel,q.y-.22)
 }
 d.quadraticCurveTo(b.x+thigh*.93,b.y,a.x+thigh,a.y)
 d.quadraticCurveTo(a.x,a.y-6,a.x-thigh,a.y)
 return {...f,d,sole}
}

export function trot(c,a,t,k,v,input,blink,restPaws,season){
 const s=a.species,{at,oval,path}=pen(c),{trace}=nib(c,ink)
 const rig=animalRig(a,k,t,input)
 const {x,y,side,open,stand,roll,cx,cy,head,neck,rock,flick,stature}=rig
 const fluffyCoat=['cat','fox','snow','panda','tabby','collie'].includes(s)
 const coatLine=fluffyCoat?fluffy:s==='bun'?bunny:s==='bear'||s==='raccoon'||s==='cub'?round:smooth
 const bulk=s==='ferret'?.94:s==='mouse'?.86:s==='bear'?1.055:s==='squirrel'?.91:1
 const width=bulk*(.89+.22*side*open+.066*(1-open))
 const height=(s==='fawn'?1+.1*stand:stature)+.014*rock
 const seatedWidth=1+.075*side*stand,seatedHeight=1-.08*stand
 const throat=throatShape(rig,width,height)
 const torso=new Path2D(coatLine)
 torso.addPath(throat)
 const depth=rig.legs.map(p=>legShape(p,x*open))
 const lower=depth.filter(p=>p.depth<0),upper=depth.filter(p=>p.depth>=0)
 const color=base[s]
 function body(kind){
  at(cx,cy,()=>{
   if(kind==='outline'){line(throat,3.61);trace(coatLine,3.72);return}
   if(kind==='marks'){
    // As paws unfold, keep the swatches in the seated frame until
    // the ribs themselves have rolled forward onto all fours.
    c.save();c.clip(torso)
    const tuck=1-ease(open)
    c.translate(0,(-stand*1.7-cy)*tuck/height)
    c.rotate(-.52*roll*tuck)
    c.scale(1+tuck*(seatedWidth/width-1),1+tuck*(seatedHeight/height-1))
    bodyFur(c,s,neck.yaw,open)
    c.restore()
    return
   }
   c.fillStyle=color;c.fill(torso)
   c.save();c.clip(new Path2D(coatLine))
   if(fluffyCoat)at(-26*x,-26,()=>trace('M-2 1 l2 -2 M1 3 l2 -2',1.26),side)
   if(s==='dog'||s==='bear'||s==='pup')at(-21*x,-29,()=>trace('M-3 0 l1.5 2 M0 -1 l2 2',1.38,'#ac8760'),side)
   c.restore()
  },width,roll,height)
 }
 function drawHead(){
  // The nearer shoulder eases up over the nape before the breast.
  // At the rear its curve coincides exactly with the torso outline.
  const cover=ease((.045-neck.front)/.64)*neck.open
  const crest=new Path2D()
  const crestAt=.71
  let overlap
  c.save()
  if(cover>0){
   const body=new DOMMatrix().translate(cx,cy).rotate(roll*180/Math.PI).scale(width,height)
   const localHead=new DOMMatrix().translate(head.x,head.y).rotate(head.tilt*180/Math.PI)
   crest.addPath(new Path2D(coatLine),body)
   const mask=new Path2D()
   mask.addPath(crest,localHead.inverse())
   const shoulder=new Path2D()
   overlap={mask,tuck:ease((cover-.17)/.41)}
   if(s==='dog')overlap.rim={path:shoulder,matrix:c.getTransform()}
   // The coat must already be opaque up to the crest before its
   // outline appears. Otherwise the line crosses a dangling ear.
   const fill=Math.min(1,cover/crestAt)
   shoulder.addPath(new Path2D(coatLine),body.translate(0,-15).scale(1,fill).translate(0,15))
   const visible=new Path2D(shoulder)
   visible.rect(-120,-150,240,220)
   c.clip(visible,'evenodd')
  }
  let skull
  const angle=head.yaw
  if(season)neckBand(c,s,season,neck)
  at(head.x,head.y,()=>{
   skull=animalHead(c,s,angle,'walk',blink,t,{swing:flick*.64+rock*.2,
    twitch:Math.sin(v*2.8)*.034,pitch:y*1.5*stand,join:ease((side+.1)*stand),neck,overlap})
  },1,head.tilt,1)
  c.restore()
  if(cover>crestAt){
   const face=new Path2D()
   face.addPath(new Path2D(skull.closed),new DOMMatrix().translate(head.x,head.y).rotate(head.tilt*180/Math.PI).scale(skull.w*1.028,1.04))
   c.save();c.clip(face)
   c.globalAlpha*=ease((cover-crestAt)/(1-crestAt))
   line(crest,1.88)
   c.restore()
  }
 }
 function line(d,w,col=ink){
  c.lineWidth=w;c.strokeStyle=col;c.stroke(d)
 }
 function farLeg(p){
  c.fillStyle=s==='raccoon'?'#685e55':shade[s]||'#eee4d2'
  c.fill(p.d)
  if(p.depth>-9){
   c.save();c.globalAlpha*=ease((p.depth+9)/9)
   c.fillStyle=s==='panda'?'#6b4941':s==='raccoon'?'#76695e':color;c.fill(p.d);c.restore()
  }
  line(p.d,1.83)
 }
 function paw(p){
  c.fillStyle=color;c.fill(p.d)
  if(s==='panda'||s==='fawn'||s==='tabby'||s==='collie'||s==='raccoon'){
   const sock=s==='panda'?'#6b4941':s==='raccoon'?'#76695e':s==='fawn'?'#745245':'#fffaf2'
   const cuff=s==='panda'?-7:s==='fawn'?4:0
   c.save();c.clip(p.d)
   at(p.foot.x,p.foot.y+cuff,()=>path('M-17 -7 Q-6 -12 0 -9 Q7 -7 17 -10 V11 H-17Z',sock,null))
   c.restore()
  }
  const show=clamp((p.lift+.7-p.ground+rig.rise)/4.3+.8*(1-open))
  if(show>.015){
   c.save();c.globalAlpha*=show;line(p.sole,1.73);c.restore()
  }
  if(p.lift<2)at(p.foot.x+3*x,p.foot.y-.32,()=>trace('M2 0 q.2 -1 -.52 -2.1',1.16,'#765840'),x<0?-.9:.9,0,.9)
 }
 at(0,0,()=>{
  for(const f of depth)oval(f.foot.x,f.ground,7,1.92,'rgba(73,47,24,'+Math.max(0,.14-.023*f.lift)+')')
  const facing=input.restFacing??input.facing??a.dir??1
  if(stand<.38){
   const u=ease(stand/.38)
   const align=clamp(x*facing,0,1),tuck=1-.7*u*(1-align)
   at(-x*9*u,-7*u,()=>tail(c,s,v,false,{trail:rig.trail,flick,bob:rig.rise,w:rig.weight}),facing*tuck,0,1-.2*u)
  }else animalTail(c,s,rig)
  if(stand<.38){
   at(cx,-stand*1.7,()=>coat(c,s,{dir:facing,yaw:neck.yaw,rise:open}),facing*seatedWidth,roll*.48,seatedHeight)
   drawHead()
   if(s==='pup')at(-3*x*stand,0,()=>pupForelegs(c,stand/.38,Math.abs(input.dx)))
   else restPaws(1-stand*.72)
   return
  }
  for(const p of lower)farLeg(p)
  body('outline')
  for(const p of upper)line(p.d,3.63)
  body('wash')
  for(const p of upper)paw(p)
  body('marks')
  drawHead()
  if(y<-.09){
   // The root comes around the rump progressively. Draw the same fur
   // over the near side only as far as the occlusion boundary.
   c.save()
   const expose=1-ease((-.09-y)/.56)
   c.beginPath();c.rect(-112,-142,224,185)
   if(expose>0)c.ellipse(cx,cy-29,width*39*expose,27*expose,roll,0,2*Math.PI)
   c.clip('evenodd')
   animalTail(c,s,rig)
   c.restore()
  }
 },k)
}
