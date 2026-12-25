import {bather} from './bather.js'
import {ropeHand} from './sitting.js'
import {showRod,fishingStool} from './angling.js'
import {showWork} from './occupations.js'
import {returnBall,drawBread,wavingPalm} from './reactions.js'
import {pickedCrop} from './harvest.js'
import {runnerLeg,runnerArm} from './langKit.js'
import {pen,clamp} from '../render/pen.js'
import {wateringCan} from '../render/watering.js'
import {uniform} from './residentUniform.js'
import {residentRig} from './residentRig.js'
import {residentHead,underHair} from './residentHead.js'

const ink='#60402f',skin='#ffebd4'
// The cloth wraps around the two bones. A continuous outer contour keeps
// the seams round as the elbow folds and avoids a line across the knee.
function fabric(c,a,b,end,width,fill){
 const mid=new Path2D()
 mid.moveTo(a.x,a.y)
 mid.lineTo((a.x+b.x)*.5,(a.y+b.y)*.5)
 mid.quadraticCurveTo(b.x,b.y,(b.x+end.x)*.5,(b.y+end.y)*.5)
 mid.lineTo(end.x,end.y)
 c.lineCap='round';c.lineJoin='round'
 c.strokeStyle=ink;c.lineWidth=width+3.5;c.stroke(mid)
 c.strokeStyle=fill;c.lineWidth=width;c.stroke(mid)
}

function leg(c,{hip,knee,ankle,shoe,foot},view,style){
 const {at,path,oval}=pen(c)
 const x=Math.abs(view.dx)
 oval(shoe.x,foot.ground,7+x,1.9,'rgba(77,55,27,'+Math.max(0,.15-foot.lift*.038)+')')
 // Tuck the round trouser hem into the shoe along the shin.
 const hem={x:ankle.x+.18*(knee.x-ankle.x),y:ankle.y+.18*(knee.y-ankle.y)}
 fabric(c,hip,knee,hem,11.45,style.trouser)
 at(shoe.x,shoe.y,()=>{
  if(style.season==='winter'){
   path('M-6 -13 Q0 -11 6 -13 L6 -6 H-6Z',style.shoe,ink,1.5)
   path('M-6 -14 Q0 -12 6 -14 Q9 -12 6 -10 Q0 -8 -6 -10 Q-9 -12 -6 -14Z',style.cuff,ink,1.28)
  }
  const toe=6.8+3.9*x*x
  path('M-5.6 -8.2 Q-8.4 -4.6 -5.6 -1 Q-.6 .8 '+(toe-1.7)+' -1 C'+(toe+1.8)+' -2.2 '+toe+' -9.2 5.8 -8.7 Q0 -7.3 -5.6 -8.2Z',style.shoe,ink,1.82)
  if(view.back>.1)at(0,-1.5,()=>{
   path('M-5 0 Q-5 -3 0 -3 Q5 -3 5 0 Q0 1.4 -5 0Z','#996141',null)
  },1,0,view.back*(.35+clamp(foot.lift/3.4)*1.38))
 },view.sign,shoe.angle,1)
}

// Project the cover and the page block separately. A book viewed
// edge-on still has a spine, and the bookmark stays with the pages.
function volume(c,{x,y,yaw,angle}){
 const {at,path,line,box}=pen(c)
 const z=Math.cos(yaw),u=Math.sin(yaw),w=10.1*Math.abs(z),thick=2.45*u
 at(x,y,()=>{
  const end=-Math.sign(u||1)*w
  path('M'+(end-thick)+' -11.8 l'+(2*thick)+' -1.7 v24 l'+(-2*thick)+' 1.7 Z',u>0?'#8c9b6f':'#fff1d2',ink,1.42)
  path('M'+(-w-thick)+' -11.8 h'+(2*w)+' l'+(2*thick)+' -1.7 h'+(-2*w)+'Z','#fff3d9',ink,1.33)
  if(Math.abs(z)<.005)return
  at(thick,0,()=>{
   box(-10.1,-13.5,20.2,24,1.3,'#a7b47d',ink,1.65)
   line('M-7.7 -12.6 V9.7','#6d7955',1.18)
   if(z>0){
    box(-5,-10.5,11,6,1.2,'#faf0cd','#7f724f',.85)
    line('M-2.4 -7.5 H3','#98785b',1.04)
    path('M-5 10 L-5 14 L-3.4 12.8 L-2 14 V10Z','#d48864',ink,.98)
   }
  },z,0,1)
 },1,angle)
}

function holdBook(c,{wrist,hand,angle,d},style){
 const {at,path,line}=pen(c)
 at(wrist.x,wrist.y,()=>path('M-6 -3 Q0 -5 6 -3 Q8 0 6 2 Q0 4 -6 2 Q-8 0 -6 -3Z',style.cuff,ink,1.49),1,angle)
 at(hand.x,hand.y,()=>{
  path('M-5 -1 Q-6 -4 -2 -5 Q3 -7 5 -3 C9 2 4 7 -2 5 Q-7 4 -5 1 Q-6 0 -5 -1Z',skin,ink,1.62)
  line('M-5 -1 Q-3 -2 -2 -1.2 M-5 1 Q-3 .4 -2.5 1.1','#ab7551',1.05)
 },d,0,1)
}

function sleeve(c,arm,view,border,style){
 const {at,path,line}=pen(c)
 const {d,shoulder,elbow,wrist,angle,hand}=arm
 const dx=wrist.x-elbow.x,dy=wrist.y-elbow.y
 const inset=hand ? .37 : arm.fold
 const end={x:wrist.x-inset*dx,y:wrist.y-inset*dy}
 const far=elbow.z<-6&&wrist.z<0
 const sleeveTone=border?ink:far&&style.shade?style.shade:style.coat

 // Only roll up a free sleeve. A bent carrying arm foreshortens over
 // its cuff and keeps the original hand and prop layers intact.
 const rolled=style.season==='summer'&&hand&&!arm.task
 const reach=arm.grasp||0
 const width=style.season==='winter'?15.4:hand?14.5:13.9
 if(rolled){
  fabric(c,elbow,end,wrist,10.9,border?ink:far?'#f6d6b8':skin)
  const cap={x:elbow.x+.48*reach*(shoulder.x-elbow.x),y:elbow.y+.48*reach*(shoulder.y-elbow.y)}
  const mid={x:(shoulder.x+cap.x)/2,y:(shoulder.y+cap.y)/2}
  fabric(c,shoulder,mid,cap,13.8,sleeveTone)
 }else fabric(c,shoulder,elbow,end,width,sleeveTone)
 if(style.season==='autumn'&&!border&&!style.stripe){
  at(elbow.x,elbow.y,()=>{
   line('M-5.8 -2 Q0 0 5.8 -2 M-5.4 1 Q0 3 5.4 1',style.trim,1.45)
  },1,Math.atan2(shoulder.x-elbow.x,elbow.y-shoulder.y))
 }
 if(style.stripe&&!border){
  const angle=Math.atan2(shoulder.x-elbow.x,elbow.y-shoulder.y)
  at((shoulder.x+elbow.x)/2,(shoulder.y+elbow.y)/2,()=>{
   path('M-6.7 -2 Q0 0 6.7 -2 V1.3 Q0 3.3 -6.7 1.3Z',style.stripe,null)
  },1,angle)
 }
 if(!hand)return
 const turn=d*view.front,thumb=view.dx*3.6
 if(arm.book)return
 const depth=clamp((wrist.z-elbow.z)/13,-1,1)
 if(reach)ropeHand(c,arm,border)
 else at(hand.x,hand.y,()=>{
  const w=5.8-.7*Math.abs(view.dx)
  path('M'+(-w)+' -6 C'+(-w-3.6)+' 7.7 '+(w+3.6)+' 7.9 '+w+' -6',border?ink:far?'#f6d6b8':skin,ink,1.78)
  if(Math.abs(thumb)>1.8)at(thumb,-1.5,()=>{
   line('M-.7 -.6 q.6 1.2 -.7 2.2','#b67b56',1.05)
  },Math.abs(thumb)/3.6,0,1)
 },1,angle)
 // The projected opening is rounder as the forearm points out of the page.
 if(rolled){
  // On a raised arm the rolled hem lies across the upper arm.
  const ex=elbow.x-shoulder.x,ey=elbow.y-shoulder.y
  const cuff=angle+reach*(Math.atan2(-ex,ey)-angle)
  at(elbow.x+.28*dx*(1-reach)-.21*reach*ex,elbow.y+.28*dy*(1-reach)-.21*reach*ey,()=>{
   path('M-7 -3 Q0 -1 7 -3 Q9 0 7 2 Q0 4 -7 2 Q-9 0 -7 -3Z',border?ink:style.cuff,ink,1.48)
   if(!border)line('M-6 0 Q0 2 6 0',style.trim,1.18)
  },1,cuff)
  return
 }
 const lip=3.7+2.5*depth
 at(wrist.x,wrist.y,()=>{
  path('M-7.2 -3 Q0 '+(-5-1.2*depth)+' 7.2 -3 Q8.6 0 7 1 Q0 '+lip+' -7 1 Q-8.4 -.4 -7.2 -3Z',border?ink:style.cuff,ink,1.49)
  if(style.season==='winter'&&!border)line('M-4 -2 l-.2 2 M0 -2 v2.5 M4 -2 l.2 2','#cf9f78',1.14)
  else if(Math.abs(turn)>.67)line('M'+(turn*5.2)+' -2 l.15 1.6','#c59870',1.15)
 },1,angle)
}

const wood='#c58b59',edge='#704a33',canopyHeight=111
// At the gangway fold the ribs before lowering the telescopic pole.
// Both passes below still pivot about the same palm.
function furl(arm,open,view){
 const stem=clamp(open/.43),spread=clamp((open-.33)/.67)
 const down=1-stem
 arm.stem=stem
 arm.spread=spread
 arm.grip.y+=17*down
 arm.wrist.y+=10*down
 arm.elbow.y+=1.9*down
 arm.angle+=(1-spread)*arm.d*(.39*view.front+.54*Math.abs(view.dx))
}
// Eight sewn panels wrap around the pole. Split panels exactly where
// they turn out of sight so the silhouette stays smooth during a turn.
function canopy(c,arm,view,colour){
 const {at,path,oval}=pen(c)
 const {grip,angle,stem=1,spread=1}=arm
 at(grip.x,grip.y,()=>at(0,-canopyHeight*stem,()=>{
  const half=Math.PI/2,step=Math.PI/4
  const top=-27
  const rib=a=>{
   const x=(7+59*spread)*Math.sin(a),y=1+4.5*Math.cos(a)+31*(1-spread)
   return {x,y,cx:x*.91,cy:top+3+.17*(y-top)}
  }
  const yaw=Math.atan2(view.dx,view.front)
  for(let k=-7;k<7;k++){
   const start=yaw+(k-.5)*step,end=start+step
   if(start>=half||end<=-half)continue
   const lo=Math.max(-half,start),hi=Math.min(half,end)
   const l=rib(lo),r=rib(hi)
   const border=new Path2D()
   border.moveTo(0,top)
   border.quadraticCurveTo(l.cx,l.cy,l.x,l.y)
   for(let i=1;i<=8;i++){
    const a=lo+(hi-lo)*i/8,{x,y}=rib(a)
    border.lineTo(x,y-3.5*Math.cos(a)*Math.sin(Math.PI*(a-start)/step))
   }
   border.quadraticCurveTo(r.cx,r.cy,0,top)
   c.fillStyle=k%2===0?'#fff0cf':colour
   c.fill(border);c.strokeStyle=edge;c.lineWidth=1.78;c.stroke(border)
   if(start>=-half)oval(l.x,l.y,1.35,1.6,wood,edge,1.05)
  }
  path('M-2 -27 Q-.2 -35 2 -27Z',wood,edge,1.55)
 },stem),1,angle)
}

// Use one centreline for both passes. Only the portion above the fist
// can overlap the head, the hook stays in the hand's own depth layer.
function pole(c,{grip,d,angle,stem=1},view,aboveHand=false){
 const {at,line}=pen(c)
 const hook=-10*d*view.front+4.8*view.dx
 at(grip.x,grip.y,()=>{
  if(aboveHand){
   c.beginPath();c.rect(-4,-canopyHeight-13,8,canopyHeight+3);c.clip()
  }
  const shaft='M0 -'+(canopyHeight+6)*stem+' V7.6 C0 16.1 '+hook+' 16 '+hook+' 8.5'
  line(shaft,edge,4.7)
  line(shaft,wood,1.86)
 },1,angle)
}

function hold(c,arm,view,style){
 const {at,path,line}=pen(c)
 const {grip,d,wrist,fold}=arm
 const dx=wrist.x-grip.x,dy=wrist.y-grip.y
 if(fold<1)at(wrist.x,wrist.y,()=>{
  path('M-6 -3 Q-.5 -5 6 -3 Q8 1 5.8 3 Q0 5 -6 3 Q-8 1 -6 -3Z',style.cuff,ink,1.52)
 },1-fold,Math.atan2(-dx,dy))
 pole(c,arm,view)
 // The edge of the palm comes around the shaft. Fingers disappear
 // behind it, leaving the back of the hand on the far side.
 const facing=clamp((view.front-d*view.dx+.38)*.8)
 const turn=clamp(dx/6,-1,1)
 at(grip.x,grip.y,()=>{
  path('M-5.9 -2.2 C-6 -6.8 1 -7.6 4.3 -4.3 C9 -.1 6.1 6.4 1.7 6.8 Q-1 5.2 -4.7 4.6 Q-8 3 -6.1 .3 Q-7.1 -.9 -5.9 -2.2Z',skin,ink,1.66)
  if(facing>.08)at(-6,-2.2,()=>line('M0 0 q1.75 -.85 3.65 .2 M-.1 2.5 q1.45 -.5 2.95 .3','#845436',1.12),facing,0,1)
 },d*(.88+.12*Math.abs(view.front)),.15*turn,1)
}

// Intersect the torso at the depth of the sleeve. The part outside
// that curved section is visible in front. A narrow ink pass preserves
// the sleeve seam as it comes around the shoulder.
function reveal(c,pose,arm,paint){
 const {root,roll}=pose
 const top=arm.shoulder,bottom=arm.grip||arm.book?arm.elbow:arm.hand
 if(Math.max(top.z,bottom.z)<=0)return
 if(Math.min(top.z,bottom.z)>=16){paint(false);return}
 const d=arm.d*(pose.view.front<0?-1:1)
 for(const border of [true,false]){
  const edge=new Path2D()
  // An advancing wrist can already clear the bib while the shoulder
  // is still behind the side seam. Sample both depths along the sleeve.
  // A raised fist can sit above the collar even before leaving the ground.
  const high=arm.grasp?-89:-65
  for(let y=high;y<=-9;y+=2){
   const u=clamp((root.y+y-top.y+7)/Math.max(1,bottom.y-top.y+12))
   const z=top.z+(bottom.z-top.z)*u
   const r=23+.163*(y+18)-.006*Math.max(0,-y-40)**2
   // The shoulder rolls over the seam before the wrist clears the belt.
   const shoulder=clamp((-y-31)/15)
   const reach=clamp((z-12+7*shoulder)/(5+6*shoulder))
   const gap=r*Math.sqrt(1-clamp(z/17)**2)-(32-16*shoulder)*reach**2
   const x=d*(gap-(border?1.55:0))
   edge.lineTo(root.x+x*Math.cos(roll)-y*Math.sin(roll),root.y+x*Math.sin(roll)+y*Math.cos(roll))
  }
  edge.lineTo(65*d,-6);edge.lineTo(65*d,high+1);edge.closePath()
  c.save();c.clip(edge)
  paint(border)
  c.restore()
 }
}

function dress(c,pose,arm,front){
 const {view}=pose
 if(arm.tucked&&front===(arm.tucked.z>=0))volume(c,arm.tucked)
 if(arm.book){
  // The elbow comes around the outside of the folded wrist. The palm
  // recedes under the sleeve before the whole arm turns behind the coat.
  const layer=front===(arm.hand.z>=0)
  const turn=clamp((arm.elbow.z-arm.hand.z-5)/12)
  if(front===(arm.book.z>=0))volume(c,arm.book)
  if(layer&&turn>0)holdBook(c,arm,pose.style)
  if(!front)sleeve(c,arm,view,false,pose.style)
  else reveal(c,pose,arm,border=>sleeve(c,arm,view,border,pose.style))
  if(layer&&turn<1){
   c.save()
   if(turn>0){
    const side=Math.sign(arm.elbow.x-arm.hand.x)
    c.beginPath();c.rect(arm.hand.x+side*(14-25*turn),arm.hand.y-18,-40*side,36);c.clip()
   }
   holdBook(c,arm,pose.style)
   c.restore()
  }
  return
 }
 if(arm.crop&&front===(arm.hand.z>=0))pickedCrop(c,arm)
 if(arm.can&&front===(arm.hand.z>=0))wateringCan(c,arm.can)
 const z=Math.min(arm.shoulder.z,(arm.grip?arm.elbow:arm.hand).z)
 const sleevePass=border=>pose.id==='lang'?runnerArm(c,arm,view,border,pose.style):sleeve(c,arm,view,border,pose.style)
 const drawSleeve=()=>{
  if(!front){if(z<16)sleevePass(false)}
  else if(!arm.raglan)reveal(c,pose,arm,sleevePass)
 }
 if(!arm.grip){drawSleeve();return}
 // Keep the sleeve continuous to the cuff until the elbow hides it.
 // At that point the palm has cleared the sleeve's front edge.
 const {grip,fold}=arm
 const inLayer=front===(grip.z>=0)
 if(inLayer&&fold>=1)hold(c,arm,view,pose.style)
 drawSleeve()
 if(inLayer&&fold<1)hold(c,arm,view,pose.style)
}

export function person(c,a,t,dy,closed,options,g){
 const {at}=pen(c)
 const pose=residentRig(a,t,dy,options,g)
 if(options.soak?.changed)return bather(c,a,pose,options.soak,closed)
 pose.time=t
 const {view,root,roll,arms,legs,response}=pose
 if(options.onGiftHand){
  const palm=arms.find(arm=>arm.task==='gift').hand
  const lean=options.lean||0
  options.onGiftHand({
   x:palm.x*Math.cos(lean)-palm.y*Math.sin(lean),
   y:palm.y*Math.cos(lean)+palm.x*Math.sin(lean)
  })
 }
 const smile=response?response.smile:pose.jog>.28||pose.ball?'run':options.happy||a.state==='play'||(a.state==='chat'&&Math.sin(t*3.7+a.x*.09)>.78)
 if(pose.rod)fishingStool(c,pose)
 if(options.umbrellaOpen<1)for(const arm of arms)if(arm.grip){
  furl(arm,options.umbrellaOpen,view)
  if(arm.grip.z<0)canopy(c,arm,view,a.scarf)
 }
 // Behind a jersey the lower arms can reach past its short hem. Draw
 // the receding arm behind the shorts as well as the torso.
 if(a.id==='lang')for(const arm of arms)dress(c,pose,arm,false)
 for(const l of legs)(a.id==='lang'?runnerLeg:leg)(c,l,view,pose.style)
 if(a.id==='xi'||a.id==='lens')at(pose.head.x,pose.head.y,()=>underHair(c,pose),pose.head.scale,pose.head.angle)
 at(root.x,root.y,()=>uniform(c,pose,true),1,roll)
 if(a.id!=='lang')for(const arm of arms)dress(c,pose,arm,false)
 at(root.x,root.y,()=>uniform(c,pose),1,roll)
 for(const arm of arms)if(!arm.grasp)dress(c,pose,arm,true)
 at(pose.head.x,pose.head.y,()=>residentHead(c,pose,options.eyesClosed??closed,smile,a.state==='sleep'),pose.head.scale,pose.head.angle)
 // A rider's forearms and fingers lie in front of the ends of long hair.
 for(const arm of arms)if(arm.grasp)dress(c,pose,arm,true)
 if(pose.work)showWork(c,pose)
 if(pose.rod)showRod(c,pose.rod)
 if(response&&!response.kick){
  const palm=arms.find(arm=>arm.response)
  if(palm){
   if(response.kind==='snack')drawBread(c,palm)
   else wavingPalm(c,palm)
  }
 }
 if(response?.kick)at(0,0,()=>returnBall(c,response.kick),1/response.scale)
 for(const arm of arms)if(arm.grip){
  if(arm.grip.z>=0)pole(c,arm,view,true)
  if(arm.stem==null||arm.grip.z>=0)canopy(c,arm,view,a.scarf)
 }
}
