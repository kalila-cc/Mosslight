import {pen} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {base,ink,ivory,cream} from './coats.js'
import {mix,ease} from './animalRig.js'

// Sweep a brush of varying diameter along a projected tail. Colour bands
// are cut across the same normal as the contour, even on a tight turn.
function plume(c,s,x,y,wag,lift){
 const fox=s==='fox'||s==='collie',ring=s==='raccoon'||s==='panda',plush=fox||ring||s==='snow',long=fox||ring||s==='otter'||s==='ferret'
 const color=s==='cat'?'#f3d6a7':s==='tux'?'#736961':base[s]
 const length=s==='panda'?51:long?44:34,reach=-length*x,lateral=y*(7+wag*6),rear=ease((.08-y)/.89)
 const widths=s==='otter'?[8,8,7,6.7,5.8,4,1.7]:s==='panda'?[7,11,13,13.3,13,12,7]:fox?[6,10,13.7,14.5,11.5,6,1.2]:ring?[7,10.8,12,12.6,11,9,5.6]:
  plush?[6.3,8.3,9.5,10,10.8,9.4,6]:[5.4,6.3,6.9,7.1,7.3,7.2,5.2]
 const points=[]
 for(let i=0;i<=18;i++){
  const u=i/18,j=Math.min(5,Math.floor(u*6))
  const flick=(lift+wag*.45)*u*u
  const foot=long?1.24*u-.24*u*u:1.5*u-.7*u**4
  const profile=(s==='otter'||s==='panda'?25*u-16*u*u:long?11*u-35*u*u:-5*u-26*u*u)+flick*4-6*u*y+5*x*x*Math.sin(Math.PI*u)
  points.push({x:reach*foot+lateral*Math.sin(u*1.88)+flick*3*y+rear*7*Math.sin(u*3.25),
   y:mix(profile,-u*(long?26:24)-4*u*u+1.3*flick,rear),
   r:mix(widths[j],widths[j+1],u*6-j)*(1-.1*rear)})
 }
 const rail=(i,side)=>{
  const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(18,i+1)]
  const dx=b.x-a.x,dy=b.y-a.y,h=Math.max(.1,Math.hypot(dx,dy))
  return [p.x-side*p.r*dy/h,p.y+side*p.r*dx/h]
 }
 const outline=new Path2D()
 outline.moveTo(...rail(0,1))
 for(let i=1;i<=18;i++)outline.lineTo(...rail(i,1))
 const p=points[18],q=points[17],n=p.r/Math.max(.2,Math.hypot(p.x-q.x,p.y-q.y))
 const end=[(p.x-q.x)*n*1.42,(p.y-q.y)*n*1.42]
 const tip=d=>rail(18,d).map((v,i)=>v+end[i])
 outline.bezierCurveTo(...tip(1),...tip(-1),...rail(18,-1))
 for(let i=17;i>=0;i--)outline.lineTo(...rail(i,-1))
 if(rear>.02){
  const a=points[1],b=points[0],k=9*rear/Math.max(.2,Math.hypot(a.x-b.x,a.y-b.y))
  outline.quadraticCurveTo(-a.x*k,-a.y*k,...rail(0,1))
 }
 c.fillStyle=color;c.fill(outline)
 c.save();c.clip(outline)
 if(fox||s==='cat'||s==='tabby'){
  const i=fox?12:14
  c.fillStyle=fox?ivory:cream;c.beginPath()
  c.moveTo(...rail(i,1))
  for(const [step,d] of [[1,.48],[-1,.12],[1,-.38],[0,-1]])c.lineTo(...rail(i+step,d))
  for(let j=i;j<=18;j++)c.lineTo(...rail(j,-1.6))
  c.bezierCurveTo(...tip(-2),...tip(2),...rail(18,1.6))
  for(let j=18;j>=i;j--)c.lineTo(...rail(j,1.6))
  c.fill()
 }
 if(ring||s==='cat'||s==='tabby')for(const i of (ring?[4,9,15]:[6,10])){
  c.beginPath();c.moveTo(...rail(i,1.25))
  c.quadraticCurveTo(...rail(i-1,0),...rail(i,-1.25))
  c.lineWidth=s==='panda'?7: ring?5.3:s==='tabby'?3.3:1.7;c.strokeStyle=s==='panda'?'#f5b77a':ring?'#736a60':s==='tabby'?'#b77549':'#c39869';c.stroke()
 }
 c.restore()
 c.lineJoin=c.lineCap='round';c.strokeStyle=ink;c.lineWidth=1.88;c.stroke(outline)
}

// The tip curls back on the far side of the tail. At the rear the
// curl is foreshortened to a round tuft with a single central highlight.
function curl(c,s,x,lag){
 const u=Math.abs(x),d=x<0?-1:1,profile=ease(u/.38)
 const squirrel=s==='squirrel',h=squirrel?1:.55
 const {at}=pen(c)
 at(-3*x,0,()=>{
  const p=new Path2D()
  p.moveTo(-7+9*u,4+2*u)
  p.bezierCurveTo(-11-12*u,1+13*u,-16-32*u,-10-u,-16-30*u,-33)
  p.bezierCurveTo(-16-29*u,-57,16-36*u,-57-6*u,16-27*u,-33-16*u)
  // At a rear view this pair is the exact reflected outer cubic
  // split at 1/4. No change of silhouette as the curl changes side.
  p.bezierCurveTo(16-21*u,-27.25-8.75*u,15.6875-31.6875*u,-22.25-2.75*u,15.15625-43.15625*u,-17.9375-19.0625*u)
  p.bezierCurveTo(13.5625-46.5625*u,-5-13*u,10-22*u,1.75-17.75*u,7-2*u,4-19*u)
  c.fillStyle=squirrel?base.squirrel:'#fae4bd'
  c.fill(p);c.strokeStyle=ink;c.lineWidth=squirrel?1.96:3.19;c.stroke(p)
  c.beginPath()
  if(squirrel){
   c.moveTo(-11*profile-30*u,-33)
   c.quadraticCurveTo(-13*profile-26*u,-10+5*u,-6*profile-6*u,-3+3*u)
   c.strokeStyle='#fce6c4';c.lineWidth=2.68;c.stroke()
   c.beginPath();c.moveTo(-5-29*u,-33)
   c.quadraticCurveTo(-5-32*u,-14,-3-13*u,-8)
   c.save();c.globalAlpha*=profile;c.strokeStyle='#b68454';c.lineWidth=1.94;c.stroke();c.restore()
  }
  if(u>.14){
   c.globalAlpha*=ease((u-.14)/.19)
   c.beginPath()
   c.moveTo(15.15625-43.15625*u,-17.9375-19.0625*u)
   c.quadraticCurveTo(14-39*u,-20-27*u,12-30*u,-19-24*u)
   c.strokeStyle=squirrel?'#fce6c4':'#ba9065';c.lineWidth=squirrel?2.36:2.81;c.stroke()
  }
 },d*h,.06*lag,h*(.8+.2*u))
}

export function animalTail(c,s,rig){
 const {at,oval}=pen(c),{paint,trace}=nib(c,ink)
 const {hip,cx,cy,trail,flick,turn,stand}=rig
 // In a shared seat the brush turns behind the hips. Keep the root
 // attached to the rump while projecting the tip out of the neighbour's lap.
 const x=rig.x,y=rig.y,reach=x*(1-.77*(rig.tuck||0))
 const lag=.42*trail+.34*flick-1.9*turn
 const fluffy=s==='bun'||s==='bear'||s==='dog'||s==='cub'||s==='fawn',rear=ease((.18-y)/1.12)
 const rootX=mix(hip.x-10*x,cx-14*x,rear)
 const rootY=mix(cy-(fluffy?21:25),cy-16,rear)+.8*flick
 at(rootX,rootY,()=>{
  if(s==='mouse'){
   const q=-reach*37+(17+lag*11)*y
   c.beginPath();c.moveTo(0,0)
   c.bezierCurveTo(q*.14+8*y,14,q-8*y,24,q*1.16,9)
   c.bezierCurveTo(q*1.32,-2+lag*9,q*.9,-5+lag*9,q,4+lag*9)
   c.strokeStyle=ink;c.lineWidth=2.09;c.stroke()
  }else if(fluffy){
   at(-x*8,1,()=>{
    if(s==='fawn')paint('M6 3 Q-5 8 -10 -10 Q5 -12 8 -3',ivory,1.83)
    else if(s==='bear'||s==='cub')oval(0,0,8.3,7.6,s==='cub'?base.cub:'#f0d4b3',ink,1.9)
    else paint('M-8 4 Q-14 -3 -8 -7 Q-6 -13 0 -10 Q7 -14 9 -6 Q14 -2 9 4 Q7 9 2 8 Q-6 11 -8 4Z',base[s],1.86)
   },s==='dog'?.88:1,.25*lag)
  }else if(s==='squirrel'||s==='pup'){
   curl(c,s,reach,lag)
  }else plume(c,s,reach,y,lag,flick)
 },1,lag*.11*stand)
}
