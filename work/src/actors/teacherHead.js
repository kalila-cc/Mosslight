import {pen,clamp} from '../render/pen.js'

const ink='#60402f',skin='#ffebd4',frame='#684737'
function smooth(low,high,x){
 const u=clamp((x-low)/(high-low))
 return u*u*(3-2*u)
}

// The bun sits on a tilted axis at the back of the crown. Draw the
// outward cap a second time, bounded by the projected tie. Both surfaces
// stay opaque as the hairline slips under the near side of the bun.
function knot(c,{front,dx},hair){
 const {at,oval,line}=pen(c)
 const x=-6*front-17.5*dx,z=-17.5*front+6*dx
 const y=-45.5+.18*z
 const r=12.65,h=11.75
 const reach=clamp((z+6)/17)
 if(hair&&reach===0)return
 at(x,y,()=>{
  const tilt=Math.atan2(x,-19-y)
  let seam
  if(hair&&reach<1){
   c.rotate(tilt)
   const drop=-Math.cos(reach*Math.PI)*h
   seam=new Path2D()
   seam.moveTo(r,0)
   seam.bezierCurveTo(r,.56*drop,.55*r,drop,0,drop)
   seam.bezierCurveTo(-.55*r,drop,-r,.56*drop,-r,0)
   const cap=new Path2D(seam)
   cap.lineTo(-r,-2*h);cap.lineTo(r,-2*h);cap.closePath()
   c.clip(cap)
   c.rotate(-tilt)
  }
  const shade=c.createLinearGradient(0,-h,3,h)
  shade.addColorStop(0,'#895c44');shade.addColorStop(1,'#694331')
  oval(0,0,r,h,shade,ink,1.72)
  line('M-8.5 -3 Q-6 -7 -2 -7.4 M.6 -7.6 l1.3 .2','#b88159',1.28)
  line('M4 7 Q8 5 8.5 1','#603e2c',1.23)
  if(seam){
   c.translate(-x,-y);c.clip(hair);c.translate(x,y)
   c.rotate(tilt)
   c.lineWidth=1.94*reach;c.strokeStyle=ink;c.stroke(seam)
  }
 })
}

// The pin turns on the same side of the head even when the face mirrors.
// Its width is the projection of a short tangent to the rounded fringe.
function barrette(c,view){
 const a=view.yaw-1.23,z=Math.cos(a)
 if(z<=0)return
 const u=Math.sin(a),x=21.6*u,y=-35.4+3.3*u*u
 const {at,path}=pen(c)
 at(x,y,()=>{
  path('M-5.8 .1 Q-5.8 -2.2 -3.8 -2.2 H3.8 Q5.8 -2.2 5.8 .1 Q5.8 2.2 3.7 2.2 H-3.8 Q-5.8 2.2 -5.8 .1Z','#ffda93',ink,1.42)
 },Math.sqrt(z),-.68,Math.min(1,z*3.2))
}

function bob(view){
 const p=smooth(41,92,view.deg)*(1-smooth(103,143,view.deg))
 const l=-31.2-(view.sign>0?p:-5.5*p)
 const r=31.2+(view.sign<0?p:-5.5*p)
 const mid=(l+r)/2
 const a=view.sign>0?p:0,b=view.sign<0?p:0
 const hair=new Path2D()
 hair.moveTo(mid,-49.4)
 hair.bezierCurveTo(mid+18,-49.4,r,-36.5,r,-17.4)
 hair.bezierCurveTo(r,-11,r+3-4*a,-5-2*a,r-3-6*a,-2-4*a)
 hair.quadraticCurveTo(r-6-5*a,-.4-4*a,r-8-4*a,-1.6-2*a)
 hair.bezierCurveTo(r-11-3*a,1.1-2*a,8,1.1,0,1)
 hair.bezierCurveTo(-8,1.1,l+11+3*b,1.1-2*b,l+8+4*b,-1.6-2*b)
 hair.quadraticCurveTo(l+6+5*b,-.4-4*b,l+3+6*b,-2-4*b)
 hair.bezierCurveTo(l-3+4*b,-5-2*b,l,-11,l,-17.4)
 hair.bezierCurveTo(l,-36.5,mid-18,-49.4,mid,-49.4)
 hair.closePath()
 return hair
}

export function teacherHead(c,view,hairColour,shade,expression){
 const {at,line}=pen(c)
 const hair=bob(view)
 knot(c,view)
 c.fillStyle=shade(hairColour,'#8e6149')
 c.fill(hair)
 c.save()
 c.clip(hair)
 // Short locks curl towards the neck. They stay on the hair surface.
 for(const s of [-1,1]){
  at(s*(27.4-3.8*Math.max(0,s*view.dx)),0,()=>{
   line('M0 -14 Q-.6 -6 -4 -3.7','#543526',1.15)
   line('M-1.8 -28 Q-.9 -26 -.8 -23.9','#ab7654',1.32)
  },s,0,1)
 }
 barrette(c,view)
 c.restore()
 c.lineWidth=1.72;c.strokeStyle=ink;c.stroke(hair)
 knot(c,view,hair)
 at(0,0,()=>face(c,view,expression),view.sign,0,1)
}

// The side part follows the forehead. Past profile the temple covers
// the cheek, then the ear travels out of sight at the far contour.
function face(c,view,expression){
 const {deg,three:q,profile:p}=view
 if(deg>=140)return
 const {at,path,oval,line}=pen(c)
 const turn=smooth(90,128,deg),fold=smooth(108,131,deg)
 const lobe=1-smooth(0,37,deg)
 const retreat=smooth(124,140,deg)
 const right=18.4+11*q-3*p+.6*turn+4*smooth(116,137,deg)
 const temple=-18.4+7.1*q+7*p+35*Math.sin(Math.max(0,deg-90)*Math.PI/180)
 const left=temple+(right-temple-.55)*smooth(109,127,deg)
 const jaw=right-2.65*p*(1-fold)
 const mid=(8.55*q+2.55*p)*(1-turn)+(left+.55*(jaw-left))*turn
 const bottom=4.1-.5*q-2.2*p-6.4*turn
 const arc=new Path2D()
 arc.moveTo(left,-15)
 const ear=10.7+2.65*q-6.5*fold
 arc.bezierCurveTo(left-ear,-22.3+4*fold,left-ear-2,1.5-4*fold,left,-5)
 arc.bezierCurveTo(left+.19*(mid-left),bottom-.34*(bottom+5),mid-.46*(mid-left),bottom,mid,bottom)
 arc.bezierCurveTo(mid+.46*(jaw-mid),bottom,jaw-.19*(jaw-mid),bottom-.34*(bottom+5),jaw,-5)
 arc.bezierCurveTo(right+1.2+11.5*lobe+.35*fold,-8+9.5*lobe-1.5*fold,right+1+9.7*lobe+.4*fold,-11-11.3*lobe+.4*fold,right,-15)
 // Let both sides meet at a rounded part. The bend is identical at
 // zero yaw, then the near lock spreads out and the far lock folds.
 const part=Math.max(left+.26,Math.min(right-.28,14*q+4.65*p+5.4*turn))
 const edge=1-smooth(102,122,deg)
 const crown=-15-14.9*edge+1.5*p*edge
 const y=v=>-15+(v+15)*edge
 const width=right-part,span=part-left
 const join=Math.min(1.15+1.2*p,.35*width,.4*span)
 const farY=y(-22.6-3.5*q+1.3*p)
 const farX=right-(.43-.22*p)*width
 const farSlope=edge*(1.48+1.83*p)*(1-.7*fold)
 arc.bezierCurveTo(right,y(-20.4),farX+(.19-.07*p)*width,farY+farSlope,farX,farY)
 arc.bezierCurveTo(farX-(.19-.07*p)*width,farY-farSlope,part+join+.09*width,crown+edge*(1.85-1.8*p),part+join,crown+.65*edge*(1-p))
 arc.quadraticCurveTo(part,crown-edge*(1.2-.9*p),part-join,crown+.65*edge)
 arc.bezierCurveTo(part-join-.09*span,crown+1.85*edge,left+.62*span,y(-24.08+.6*q),left+.43*span,y(-22.6))
 arc.bezierCurveTo(left+.24*span,y(-21.12-.6*q),left,y(-20.4+.35*q),left,-15)
 arc.closePath()
 c.save()
 // The ear rounds the side of the bob edge-on, maintaining its height.
 if(retreat){
  c.translate(right,0);c.scale(1-retreat,1);c.translate(-right,0)
 }
 c.fillStyle=skin;c.fill(arc)
 c.save();c.clip(arc)
 c.lineWidth=3.3;c.strokeStyle='#fbdcbd';c.stroke(arc)
 at(left-3.8-.55*q+2.35*fold,-10.2,()=>path('M-1.7 .4 Q-1.2 -3 2.1 -.6 Q0 -.7 -.4 1.3Z','#f6c9a8',null))
 if(lobe>0)at(right+3.8,-10.2,()=>path('M1.7 .4 Q1.2 -3 -2.1 -.6 Q0 -.7 .4 1.3Z','#f6c9a8',null),lobe,0,1)
 if(deg<119){
  const near=-8.5+14.85*q+8.4*p+10*turn
  const far=8.5+13.7*q+1.65*p
  const farSize=clamp((89-deg)/12),nearSize=clamp((119-deg)/8)
  const y=-12-.95*p
  oval(near-4.7,y+5.5,4.05*nearSize,3.2*nearSize,'#ffd0b1')
  if(deg<81)oval(Math.min(far+4.9,right-3.1),y+5.2,(4.05-1.42*q)*clamp((81-deg)/12),3.3-.33*q,'#ffd0b1')
  expression.eye(near,y,nearSize)
  expression.eye(far,y,farSize)
  if(!expression.bareHead){
   const a=(6.4-.6*q-2.35*p)*nearSize,b=(6.4-1.92*q-2.3*p)*farSize
   const cy=y-1.05
   line('M'+(left-1)+' -13.55 Q'+((left+near-a)*.5)+' -14.6 '+(near-a)+' '+cy,frame,1.3*nearSize)
   if(farSize)line('M'+(near+a)+' '+cy+' Q'+((near+far)*.5)+' '+(cy-1.5)+' '+(far-b)+' '+cy,frame,1.3*farSize)
   if(lobe)line('M'+(far+b)+' '+cy+' Q'+right+' -14 '+(right+1)+' -13.55',frame,1.25*lobe)
   for(const [x,r,k] of [[near,a,nearSize],[far,b,farSize]]){
    if(!k)continue
    oval(x,cy,r,(5.94-.82*p)*Math.min(1,k*1.28),null,frame,1.32*k)
    if(r>4.4)line('M'+(x-.57*r)+' '+(cy-2.45)+' l1.12 -1.2','#fffaf0',1.08)
   }
  }
  if(deg<106)at(15.65*q+3.8*p+5*turn,-5.5-.81*p,expression.mouth,
   (1-.33*p)*clamp((106-deg)/7),0,clamp((106-deg)/8))
 }
 c.restore()
 c.lineWidth=1.65;c.strokeStyle=ink;c.stroke(arc)
 c.restore()
}
