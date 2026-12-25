import {langHead} from './langHead.js'
import {teacherHead} from './teacherHead.js'
import {pen,clamp} from '../render/pen.js'
import {residentHat,bandanaFit} from './residentHats.js'

const ink='#60402f',skin='#ffebd4',blush='#ffd0b1'
// The crown leans toward the nape. Pleats and the little fastening at
// the back are fixed to their own longitudes on the hatband.
function toque(c,{yaw,front,dx},shade){
 const {path,line,oval,at}=pen(c)
 const r=25-2.6*dx*dx,top=-43.8-1.8*front
 const band=a=>top+3.5*(1-Math.cos(a))-1.85*dx*Math.sin(a)
 const rim=(offset,start)=>{
  let shape=start
  for(let n=0;n<=24;n++){
   const a=Math.PI*((offset?24-n:n)/24-.5)
   shape+=(r*Math.sin(a))+' '+(band(a)+offset)+' '
  }
  return shape
 }
 const left=band(-Math.PI/2),right=band(Math.PI/2)
 const crown=-5*dx,lo=crown-16+1.8*dx,hi=crown+16+1.8*dx
 const y0=-63+2*dx-.8*front,y1=-64-2*dx+.7*front
 const puff='M'+(-r)+' '+left+
  ' C'+(-43+3*dx*dx)+' '+(left-1)+' '+(-39+2*dx)+' '+(y0-8)+' '+lo+' '+y0+
  ' C'+(lo+2)+' -78 '+(hi-3)+' -78 '+hi+' '+y1+
  ' C'+(38+2*dx)+' '+(y1-8)+' '+(43-3*dx*dx)+' '+(right-1)+' '+r+' '+right
 path(puff+rim(9,' L')+'Z',shade('#f6d5ab','#fff8eb'),ink,1.75)
 line('M'+lo+' '+y0+' q2 .9 3 3 M'+hi+' '+y1+' l-1.4 3.5','#dcb28a',1.52)
 path(rim(0,'M')+rim(9,'L')+'Z',shade('#ffe5c4','#fff7e9'),null)
 line(rim(0,'M'),'#d7aa82',1.48)
 line('M'+(-r)+' '+left+' v9'+rim(9,' M')+' M'+r+' '+right+' v9',ink,1.68)
 for(const lon of [-2.94,-1.82,-.54,.38,1.61,2.5]){
  const a=lon+yaw,z=Math.cos(a)
  if(z<.04)continue
  const x=Math.sin(a)
  at(r*x,band(a)-2.1,()=>line('M0 0 q.3 -3 '+(2*x)+' -5.3','#956441',1.48),Math.sqrt(z),0,Math.sqrt(z))
 }
 const seam=yaw+Math.PI,z=Math.cos(seam)
 if(z>0)at(r*Math.sin(seam),band(seam),()=>{
  c.globalAlpha*=clamp((z-.06)/.38)
  line('M0 -1 Q-2 -5 0 -11','#e3b88d',1.3)
  path('M-8 .3 H1 Q6 4 1 8.4 H-8Z','#fae2bf','#b88963',1.22)
  oval(.1,4.3,1.9,1.95,'#fff9e7','#a57652',1.05)
 },z,.04*dx,1)
}

// Keep the hair tie on the nape. The knot disappears behind the hair
// mass before its projected centre reaches the middle of the face.
function bun(c,id,view,shade,hair){
 if(id!=='gardener'&&id!=='herbal'&&id!=='chef')return
 const {at,line,oval}=pen(c)
 const herbal=id==='herbal',depth=-25*view.front
 const across=(herbal?-24:-25)*view.dx
 const cap=herbal?12.6:id==='chef'?11:10
 const y=herbal?-39+.14*depth:(id==='chef'?-6.6:-7)+.09*depth
 c.save()
 // The knot is opaque. Bring it around the nape by uncovering its
 // outer edge, instead of dissolving through the hair underneath.
 const reveal=clamp((depth+4)/11)
 let rim
 if(reveal<1){
  const hide=1-.79*reveal*reveal*(3-2*reveal)
  const mask=new Path2D()
  mask.addPath(hair,new DOMMatrix().translate(0,-22).scale(hide).translate(0,22))
  rim=new Path2D(mask)
  mask.rect(-55,-70,110,110)
  c.clip(mask,'evenodd')
 }
 at(across,y,()=>{
  oval(0,0,cap,cap*.91,id==='chef'?'#8d4e38':shade('#e8d9cb','#fff5e6'),ink,1.67)
  if(herbal){
   line('M-10 -6 Q-4 -11 7 -9','#ac7e61',1.72)
   oval(-9.3,-6.7,2.73,2.79,'#da9eaf',ink,1.17)
   line('M-6 5 Q-1 8 3.6 7','#f7ecdf',1.8)
  }
  line('M-5 -3 Q-6 2 -2 4 M3 -5 Q6 -2 5 1','#c9a780',1.22)
 })
 c.restore()
 if(rim){
  // Carry the contour to the two points where knot and scalp meet.
  c.save()
  c.beginPath();c.ellipse(across,y,cap,cap*.91,0,0,Math.PI*2);c.clip()
  c.strokeStyle=ink;c.lineWidth=1.63;c.stroke(rim)
  c.restore()
 }
}

function glasses(c,view,ear,near,far,y,nearSize,farSize){
 const {line,oval}=pen(c)
 const {deg,profile:p,three:q}=view
 const frame='#7a5139'
 const r1=(6.48-.62*q*q-1.65*p-1.53*clamp((deg-93)/24))*nearSize
 const r2=(6.46-2.56*q*q-2.04*p)*farSize
 const h=y-.59
 // The short temple follows the ear. Lenses foreshorten independently.
 if(nearSize)line('M'+(ear-2.3)+' -13.1 Q'+((ear+near-r1)*.5)+' -15.53 '+(near-r1)+' '+h,frame,1.28*nearSize)
 if(r2&&far-near>r1+r2)line('M'+(near+r1)+' '+h+' Q'+((near+far)*.5)+' '+(h-1.3)+' '+(far-r2)+' '+h,frame,1.26*farSize)
 if(deg<31)line('M'+(far+r2)+' '+h+' Q18 -14 19 -13.4',frame,1.25*(1-deg/31))
 for(const [x,r,k] of [[near,r1,nearSize],[far,r2,farSize]]){
  if(!k)continue
  oval(x,h,r,5.92*Math.min(1,k*1.4),null,frame,1.36*k)
  if(r>2.6)line('M'+(x-r*.54)+' '+(h-2.62)+' l1.12 -1.02','#fffaf0',1.13)
 }
}

function expression(c,id,closed,smile,sleep,bareHead){
 const {at,path,oval,line}=pen(c)
 const eye=(x,y,k)=>{
  if(k<=0)return
  at(x,y,()=>{
   if(closed||smile){
    const bend=sleep||!smile?2.35:-3.2
    line('M-2.45 0 Q0 '+bend+' 2.45 0',ink,1.58)
   }else oval(0,0,1.68,2.25,'#4f3225')
  },k,0,Math.min(1,k*1.65))
 }
 const mouth=()=>{
  if(id==='netter'){
   path('M-11 -1 Q-5 -6 0 -3 Q6 -6 11 -1 Q11 3 5 2 Q0 6 -6 2 Q-12 3 -11 -1Z','#fff1dd',ink,1.28)
   line('M-3 1 Q0 3 3 .5',ink,1.18)
  }else if(id==='fisher'||id==='ranger'){
   path('M0 -2.2 C-3 -4 -4.5 -1 -6.4 .4 Q-4.7 3.5 0 1.6 Q4.7 3.5 6.4 .4 C4.5 -1 3 -4 0 -2.2Z','#fff1d9',ink,1.24)
   oval(0,-2.2,1.7,1.3,'#ecab87')
  }else if(sleep)oval(0,0,1.4,1.55,ink)
  else if(smile)path('M-3.1 -.65 Q0 .5 3.1 -.65 C2.6 3.4 -2.6 3.4 -3.1 -.65Z','#de896c',ink,1.33)
  else line('M-2.88 -.2 C-1.9 1.62 1.65 1.62 2.88 -.2',ink,1.39)
 }
 return {eye,mouth,bareHead}
}

function hairContour({id,view,bareHead}){
 // Roll the front locks back to the temple. The hair behind the ear
 // fills the nape, while the cheek owns the outline from brow to chin.
 const profile=view.profile*(1-clamp((view.deg-108)/37))
 const l=view.sign<0?profile:0,r=view.sign>0?profile:0
 const hair=new Path2D()
 if(id==='herbal'){
  // A swept-up cap ends at the nape, just above the collar. The rear
  // silhouette stays rounded when one temple retreats behind the face.
  const left=-30+6.7*l,right=30-6.7*r,part=-4*view.dx
  hair.moveTo(left,-15)
  hair.bezierCurveTo(left-2,-34,left+8,-47.4,part,-47.4)
  hair.bezierCurveTo(right-8,-47.4,right+2,-34,right,-15)
  hair.bezierCurveTo(right-1,-4,right-11,-1.1,part,-1.35)
  hair.bezierCurveTo(left+11,-1.35,left+1,-4,left,-15)
 }else if(id==='artist'||id==='gardener'||id==='xi'||id==='chef'||id==='lens'){
  const w=id==='gardener'?29:31
  const left=-w+12*l,right=w-12*r
  hair.moveTo(left,-12)
  if(id==='chef'&&!bareHead){
   const cap=bandanaFit(view)
   // Meet the wrap at both temples. Leave a little hair under the cloth
   // so the join stays solid at small wallpaper scales.
   const a=cap.left,b=cap.right,lo=cap.rim(-1),hi=cap.rim(1)
   hair.bezierCurveTo(-31.55+5.14*l,-15,a,-18,a,lo)
   hair.bezierCurveTo(a,-46,b,-46,b,hi)
   hair.bezierCurveTo(b,-18,31.55-5.14*r,-15,right,-12)
  }else hair.bezierCurveTo(-35+9*l,-57,35-9*r,-57,right,-12)
  if(id==='xi'||id==='lens'){
   const end=id==='xi'?4:9
   // The far side passes behind the jaw before the head reaches
   // profile. Its tip follows the ear towards the nape.
   const reach=clamp((view.deg-33)/51)*clamp((149-view.deg)/40)
   const tl=view.sign<0?reach:0,tr=view.sign>0?reach:0
   hair.bezierCurveTo(right+1-3*tr,end-3-17*tr,right+9-20*tr,end-6-11*tr,right+2-15*tr,end-16*tr)
   hair.quadraticCurveTo(24-22*tr,end+5-20*tr,18-18*tr,end-14*tr)
   // The shoulder-length bob gathers atop the collar at the back.
   // Let the loose ends follow the head but leave the lapel visible.
   const back=clamp((view.deg-105)/42)
   const nape=end+(2-end)*back
   hair.bezierCurveTo(11-12*tr,end-6*back-14*tr,8-11*tr,nape+1.8-10*tr,3*(tl-tr),nape+1.2-8*reach)
   hair.bezierCurveTo(-8+11*tl,nape+.6-10*tl,-14+15*tl,end-4*back-14*tl,-19+19*tl,end-14*tl)
   hair.quadraticCurveTo(-27+25*tl,end+5-20*tl,left-2+15*tl,end-16*tl)
   hair.bezierCurveTo(left-7+20*tl,end-7-11*tl,left+3+2*tl,end-4-17*tl,left,-12)
  }else if(id==='artist'){
   hair.bezierCurveTo(right+7-6*r,-5,right+1,4,right-9,.6)
   hair.quadraticCurveTo(17-9*r,4.9,9-6*r,.4)
   hair.quadraticCurveTo(1,2.4,-9+6*l,.4)
   hair.quadraticCurveTo(-17+9*l,4.9,left+9,.6)
   hair.bezierCurveTo(left-1,4,left-7+6*l,-5,left,-12)
  }else{
   hair.quadraticCurveTo(right+3,-1,right-7,.55)
   hair.quadraticCurveTo(0,2,left+7,.55)
   hair.quadraticCurveTo(left-3,-1,left,-12)
  }
 }else{
  hair.moveTo(-27+9*l,-12)
  hair.quadraticCurveTo(-32+10*l,-11,-33+9*l,-16)
  hair.quadraticCurveTo(-30+4*l,-15-2*l,-30+3*l,-21)
  hair.quadraticCurveTo(-37+8*l,-22,-35+6*l,-27)
  hair.quadraticCurveTo(-31+2*l,-24-4*l,-28,-30)
  // The crown normally sits under a hat. At bedtime the chef's curl,
  // the postman's side part and the farmer's tuft break that outline.
  if(bareHead&&id==='baker'){
   hair.quadraticCurveTo(-22,-47,-7,-48)
   hair.bezierCurveTo(-9,-57,5,-57,7,-51)
   hair.quadraticCurveTo(2,-53,1,-49)
   hair.quadraticCurveTo(22,-50,28,-30)
  }else if(bareHead&&id==='farmer'){
   hair.quadraticCurveTo(-21,-46,-6,-47)
   hair.quadraticCurveTo(-8,-51,-12,-52)
   hair.quadraticCurveTo(-4,-54,1,-49)
   hair.lineTo(7,-54)
   hair.lineTo(6,-48)
   hair.quadraticCurveTo(23,-46,28,-30)
  }else if(bareHead&&id==='post'){
   hair.bezierCurveTo(-27,-43,-7,-55,8,-47)
   hair.quadraticCurveTo(21,-48,28,-30)
  }else hair.bezierCurveTo(-21,-58,21,-55,28,-30)
  hair.quadraticCurveTo(31-2*r,-25-3*r,35-6*r,-27)
  hair.quadraticCurveTo(36-7*r,-22,30-3*r,-20)
  hair.quadraticCurveTo(31-7*r,-14,27-9*r,-11)
  hair.bezierCurveTo(24-10*r,1,10-5*r,.6,6,1)
  hair.quadraticCurveTo(-3,3,-9,.6)
  hair.quadraticCurveTo(-23+9*l,2,-27+9*l,-12)
 }
 hair.closePath()
 return hair
}

// The long ends sit behind the neck and jacket until the head turns
// away. Both passes use the same contour in skull coordinates.
export function underHair(c,pose){
 const hair=pose.hair=hairContour(pose)
 c.fillStyle=pose.style.hair;c.fill(hair)
 c.lineWidth=1.7;c.strokeStyle=ink;c.stroke(hair)
}
function openNape(c,view){
 const hide=clamp((view.deg-99)/45)
 const h=-4.5+hide*21,side=clamp(view.deg/75)
 const aperture=new Path2D()
 aperture.moveTo(-52,-75);aperture.lineTo(52,-75);aperture.lineTo(52,28)
 aperture.lineTo(13+34*side,28)
 aperture.bezierCurveTo(12+27*side,h+3,9+25*side,h,0,h)
 aperture.bezierCurveTo(-11,h,-11,h+2,-12,28)
 aperture.lineTo(-52,28);aperture.closePath()
 c.scale(view.sign,1);c.clip(aperture);c.scale(view.sign,1)
}

export function residentHead(c,pose,closed,smile,sleep){
 const {id,style,view,bareHead}=pose
 if(id==='lang')return langHead(c,pose,closed,smile,sleep,!!bareHead)
 const {at,line}=pen(c)
 const shade=(base,highlight)=>{
  const paint=c.createLinearGradient(-10,-55,7,-5)
  paint.addColorStop(0,highlight);paint.addColorStop(1,base)
  return paint
 }
 const features=expression(c,id,closed,smile,sleep,bareHead)
 if(id==='book')return teacherHead(c,view,style.hair,shade,features)
 if(!bareHead)residentHat(c,id,view,shade,true)
 const hair=pose.hair||hairContour(pose)
 if(pose.hair){c.save();openNape(c,view)}
 const silver=id==='gardener'||id==='fisher'||id==='netter'||id==='herbal'
 const highlight=silver?'#fff4e4':id==='artist'?'#dc9467':id==='baker'?'#ad7655':'#96664d'
 c.fillStyle=shade(style.hair,highlight);c.fill(hair)
 c.lineWidth=1.7;c.strokeStyle=ink;c.stroke(hair)
 if(pose.hair)c.restore()
 if(id==='herbal'){
  at(-view.dx*9,-34,()=>line('M-9 1 Q-5 -4 3 -5 M6 -5 L8 -5','#fff7e5',1.63))
  at(0,0,()=>line('M-21 -21 Q-20 -25 -17 -27 M-24 -18 L-23 -21','#bba091',1.22),view.side*view.profile,0,view.profile*(1-view.away))
 }
 if(view.back>.15)at(-11*view.side,0,()=>line('M-15 -16 q-.8 5 2 7 M-10 -11 l1 2 M12 -16 q1 4 -1 6',silver?'#bfa188':'#734832',1.25))
 if(bareHead){
  const light=silver?'#fff9ef':id==='artist'?'#f2b885':'#c78e63'
  line(id==='post'?'M-21 -34 Q-16 -42 -4 -44 M0 -44 l2 .5':
   'M-20 -32 Q-18 -37 -13 -39 M-10 -40 l1.6 -.7',light,1.65)
  if(id==='post')line('M8 -46 q-6 12 -20 14',ink,1.37)
  if(id==='gardener')line('M10 -43 q3 5 1 9 M6 -40 q1 3 0 5','#c4a682',1.21)
  if(id==='artist')line('M-24 -21 q-6 11 1 15 M-21 -15 q-1 4 2 6','#905236',1.28)
 }
 bun(c,id,view,shade,hair)
 at(0,0,()=>cheeks(c,id,view,features),view.sign,0,1)
 if(bareHead)return
 if(id==='baker')toque(c,view,shade)
 else residentHat(c,id,view,shade)
 if(id==='herbal'||id==='xi'){
  const a=view.yaw+(id==='herbal'?-1.15:1.19),z=Math.cos(a)
  if(z>0)at(28*Math.sin(a),id==='herbal'?-30:-21,()=>{
   const {path,oval}=pen(c)
   if(id==='herbal'){
    path('M-2 3 Q-11 -7 -4 -12 Q1 -9 0 -2 Q1 -10 9 -8 Q9 0 -2 3Z','#98af79',ink,1.44)
    for(const [x,y] of [[-4,0],[2,-1],[0,4]])oval(x,y,3,3,'#df8c85',ink,1.37)
   }else{
    path('M-4 0 Q-8 -7 -2 -5 Q3 -9 4 -5 Q8 -5 6 0 Q5 3 2 4 L-1 4Z','#fff8d9',ink,1.3)
    line('M-2 -3 L0 2 M3 -3 L1 2','#d48066',1.14)
   }
  },Math.sqrt(z),0,1)
 }
}

// Work on the exposed arc of the face. The ear and jaw share a single
// contour, so the far ear can fold into the cheek without a second seam.
function cheeks(c,id,view,features){
 const {at,path,line,oval}=pen(c)
 const {three:q,profile:p,deg}=view
 if(deg>=154)return
 const turn=clamp((deg-93)/37)
 const fold=clamp((deg-112)/24)
 const tuck=id==='herbal'?clamp((deg-119)/21):clamp((deg-124)/30)
 if(tuck===1)return
 const lobe=1-clamp(deg/33)
 const side=p*(1-fold)
 const left=-18.4+7.65*q+12*p+18*turn+8.2*fold-4.65*side
 const right=18.4+10.4*q+1.9*p-2.6*fold-4.6*side
 const jaw=right-2.5*side
 const width=right-left
 const mid=7.8*q+10.2*p+7.4*turn+2.55*fold-8.7*side
 const chin=4.2-.55*p-5.25*turn-3.35*fold-2.45*side
 const face=new Path2D()
 face.moveTo(left,-15)
 face.bezierCurveTo(left-10-4*q,-22.5,left-13-4*q,1.2,left,-5)
 // Keep both control handles inside their section of the jaw. Beyond
 // profile the chin rises towards the ear, shortening both curves.
 const rise=chin+5,under=mid-left,cheek=jaw-mid
 face.bezierCurveTo(left+.19*under,chin-.34*rise,mid-.44*under,chin,mid,chin)
 face.bezierCurveTo(mid+.47*cheek,chin,jaw-(.06+.12*side)*cheek,chin-(.36+.13*side)*rise,jaw,-5)
 face.bezierCurveTo(right+2+11*lobe-2.9*side,-8+9.2*lobe,right+1+9*lobe-.55*side,-11-11.5*lobe,right,-15)
 // Each lock travels around the brow. The high point of the part
 // approaches the silhouette in profile.
 const sweep=clamp(deg/55)
 const x=(u,v)=>left+width*(u+(v-u)*sweep)
 const y=(u,v)=>-15+(1-fold)*(15+u+(v-u)*sweep)
 if(id==='xi'||id==='lens'||id==='chef'){
  // The cheek path mirrors at the centre line. Keep the fringe on its
  // original side of the scalp by projecting the part and reversing the
  // order of the locks in face space when the near ear changes sides.
  const part=id==='xi'?.36:id==='lens'?.65:.47
  const forward=view.sign>0,u=forward?part:1-part
  const peak=x(u,.66+.44*(u-.5)),high=y(-29,-31)
  const l=peak-left,r=right-peak
  if(forward){
   face.bezierCurveTo(right,y(-24,-22),peak+.68*r,y(-22,-22),peak+.49*r,y(-24,-28))
   face.quadraticCurveTo(peak+.47*r,y(-22,-22),peak+.32*r,y(-22,-23))
   face.quadraticCurveTo(peak+.16*r,y(-24,-25),peak,high)
   face.bezierCurveTo(peak-.19*l,y(-22,-24),left+.29*l,y(-19,-21),left,-15)
  }else{
   face.bezierCurveTo(right-.29*r,y(-19,-21),peak+.19*r,y(-22,-24),peak,high)
   face.quadraticCurveTo(peak-.16*l,y(-24,-25),peak-.32*l,y(-22,-23))
   face.quadraticCurveTo(peak-.47*l,y(-22,-22),peak-.49*l,y(-24,-28))
   face.bezierCurveTo(peak-.68*l,y(-22,-22),left,y(-24,-22),left,-15)
  }
 }else if(id==='herbal'){
  const peak=x(.5,.705),crown=y(-30.2,-26.7)
  face.bezierCurveTo(right,y(-23,-24),peak+.18*width,crown+4.6*(1-fold),peak+.073*width,crown)
  face.quadraticCurveTo(peak,crown-1.99*(1-fold),peak-.073*width,crown)
  face.bezierCurveTo(x(.32,.43),y(-25.6,-22.5),left,y(-23,-22),left,-15)
 }else if(id==='gardener'||id==='artist'){
  const peak=id==='gardener'?x(.5,.67):x(.5,.77)
  const crown=y(-30.5,-32)
  face.bezierCurveTo(right,y(-23,-22),x(.71,.88),y(-20,-23),peak,crown)
  if(id==='artist'){
   face.quadraticCurveTo(x(.5,.67),y(-30.5,-22),x(.5,.49),y(-30.5,-22))
   face.lineTo(x(.5,.54),y(-30.5,-26))
  }
  face.bezierCurveTo(x(.28,.46),y(-20,-23),left,y(-23,-22),left,-15)
 }else if(id==='fisher'||id==='netter'||id==='ranger'){
  face.quadraticCurveTo(right,y(-23,-21),x(.78,.78),y(-26,-28))
  face.quadraticCurveTo(x(.65,.62),y(-21,-21),x(.5,.46),y(-24,-24))
  face.quadraticCurveTo(x(.35,.3),y(-21,-21),x(.22,.14),y(-26,-25))
  face.quadraticCurveTo(left,y(-23,-21),left,-15)
 }else{
  face.bezierCurveTo(right,y(-19,-22),x(.94,.94),y(-23,-27),x(.86,.73),y(-24,-31))
  face.quadraticCurveTo(x(.8,.75),y(-22,-24),x(.66,.60),y(-22,-23.5))
  face.lineTo(x(.71,.62),y(-25.5,-27.5))
  face.quadraticCurveTo(x(.62,.52),y(-22,-21.5),x(.5,.32),y(-22,-21.5))
  face.lineTo(x(.5,.36),y(-22,-25.3))
  face.quadraticCurveTo(x(.38,.28),y(-22,-22.3),x(.29,.13),y(-25.5,-22))
  face.lineTo(x(.34,.15),y(-22,-23.8))
  face.quadraticCurveTo(x(.2,.11),y(-22,-22),x(.14,.045),y(-24,-21.6))
  face.bezierCurveTo(x(.06,.02),y(-23,-20),left,y(-19,-17.5),left,-15)
 }
 face.closePath()
 // Let the last visible sliver of ear meet the widening back of the bob.
 c.save()
 const edge=id==='herbal'&&tuck>0?right+(29.3-right)*tuck:id==='chef'&&tuck>0?Math.max(right,31.3-12*clamp((145-deg)/37)):right
 c.translate(edge,-11);c.scale(1-tuck,1-tuck);c.translate(-right,11)
 c.fillStyle=skin;c.fill(face)
 c.save();c.clip(face)
 c.lineWidth=3.3;c.strokeStyle='#fbdcbd';c.stroke(face)
 at(left-3.6-q,-10.2,()=>path('M-1.7 .4 Q-1.2 -3 2.1 -.6 Q0 -.7 -.4 1.3Z','#f6c9a8',null))
 if(lobe>0)at(right+3.6,-10.2,()=>path('M1.7 .4 Q1.2 -3 -2.1 -.6 Q0 -.7 .4 1.3Z','#f6c9a8',null),lobe,0,1)
 if(deg<119){
  const {eye,mouth:drawMouth}=features
  const near=-8.5+15.55*q+8.35*p+13*turn-(id==='herbal'?1.28*p:0)
  const far=8.5+14*q+2.15*p
  const y=-12-.6*p
  const mouth=16.2*q+3.1*p+7*turn-(id==='herbal'?.68*p+1.4*turn:0)
  const farSize=clamp((89-deg)/12)
  const nearSize=clamp((119-deg)/8)
  oval(near-4.9,y+5.15,4.05*nearSize,3.3*nearSize,blush)
  if(deg<81)oval(Math.min(far+4.9,right-3.1),y+5.05,(4.05-1.42*q)*clamp((81-deg)/12),3.3-.33*q,blush)
  if(id==='farmer'||id==='lens'||id==='keeper'){
   for(const [i,j] of [[-1.8,0],[.25,-1.4],[1.8,.7]])oval(near-4.9+i,y+5+j,.61*nearSize,.6*nearSize,'#c6815f')
  }
  eye(near,y,nearSize)
  eye(far,y,farSize)
  if((id==='gardener'||id==='herbal'||id==='master')&&!features.bareHead)glasses(c,view,left,near,far,y,nearSize,farSize)
  const beard=id==='fisher'||id==='ranger'||id==='netter'
  const moustache=id==='netter'?clamp((deg-46)/44):0
  if(deg<106)at(mouth-(beard?1.7*side:0),-5.9-(id==='herbal'?.22:1.1)*side-.5*moustache,drawMouth,
   (1-(beard?.53:.32)*p-.12*moustache)*clamp((106-deg)/7),0,(1-.23*moustache)*clamp((106-deg)/8))
 }
 c.restore()
 c.lineWidth=1.65;c.strokeStyle=ink;c.stroke(face)
 c.restore()
}
