import {clamp,pen} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {camera} from './residentUniform.js'

const ink='#60402f',cream='#fff3da'
const tasks={camera:'camera',tea:'cup',dinner:'soup',craft:'beads',beads:'beads',
 forage:'shell',net:'net',dry:'herbs',herb:'herbs',fungi:'herbs',train:'ticket',
 coconut:'coconut',chestnut:'cup',honey:'cup',firewood:'wood',repair:'wood'}
const mix=(a,b,k)=>a+(b-a)*k
const fade=n=>(n=clamp(n),n*n*(3-2*n))
const mixPoint=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z,b.z,k)})

// The prop and both grips are defined in the same shoulder frame. A resident
// finishes the gesture and lowers the object before leaving a workstation.
export function occupation(a,options,pose,point){
 const kind=tasks[a.activity]
 if(!kind||a.moving||options.portrait||options.umbrellaSide||options.onGiftHand||a.harvest||
   a.state!=='idle'||a.reaction||a.id==='lang'||a.id==='book')return
 const {arms,view,time:t}=pose
 const w=fade(Math.min(options.stride?.age??2,options.remaining??2)/.77)
 const raised=kind==='camera'
 const drinking=kind==='cup'||kind==='soup'||kind==='coconut'
 const lift=raised?w*(.36+.64*fade((Math.sin(t*.84)+.35)*1.65)):
  drinking?w*(.07+.93*fade((Math.sin(t*1.62)-.1)*1.8)):0
 if(w<.001||view.front<0)return
 const depth=20+(raised?6:3)*lift
 const level=-42+(kind==='beads'?5:0)-(raised?34:drinking?23:0)*lift+Math.sin(t*3)*1.3
 const center=point(0,depth,level)
 const gap=kind==='net'?19:kind==='herbs'||kind==='wood'?15:kind==='beads'?16:11
 for(const arm of arms){
  const {d,elbow,wrist,hand}=arm
  const play=kind==='net'||kind==='beads'?Math.sin(t*3.2+d)*3.3:0
  const target=point(d*gap,depth,level+play+(kind==='beads'?d*4:1.3))
  const end=point(d*(gap+3),depth-3.5,level+play+4)
  arm.elbow=mixPoint(elbow,point(22*d,8+lift*4,-35-(raised?16:7)*lift),w)
  arm.hand=mixPoint(hand,target,w)
  arm.wrist=mixPoint(wrist,end,w)
  const a0=arm.angle,a1=Math.atan2(end.x-target.x,target.y-end.y)
  arm.angle+=w*Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0))
  arm.task='work'
 }
 if(kind==='camera'){
  pose.cameraLift=w
  center.y=mix(pose.root.y-37+3*view.front,center.y,w)
  center.x=mix(pose.root.x+21*view.dx,center.x,w)
 }
 pose.work={kind,center,w,lift,gap}
}

export function showWork(c,pose){
 const {work,view,arms,roll,time:t,style}=pose
 if(!work)return
 const {kind,center,w,lift}=work
 const {at,line,path,oval}=pen(c),{paint,trace}=nib(c,ink)
 const [l,r]=[-1,1].map(d=>arms.find(a=>a.d===d).hand)
 if(kind==='camera'&&lift>.37){
  // The raised forearms cross the locks at the cheeks.
  for(const arm of arms){
   const b=arm.elbow,p=arm.wrist
   const cover=fade((lift-.37)/.53)
   const x=mix(p.x,b.x,cover*.81),y=mix(p.y,b.y,cover*.81)
   const d='M'+x+' '+y+' L'+p.x+' '+p.y
   line(d,ink,13*cover+2.9);line(d,style.coat,13*cover)
   at(p.x,p.y,()=>paint('M-6 -2 Q0 -4 6 -2 L6 2 Q0 4 -6 2Z',style.cuff,1.34),cover,arm.angle)
  }
 }
 if(kind==='camera'){
  for(const d of [-1,1]){
   const end=d<0?l:r
   const x=pose.collar.x+d*10*view.front
   line('M'+x+' '+(pose.collar.y+3)+' Q'+(end.x-4*d)+' '+(pose.collar.y+20+27*lift)+' '+end.x+' '+end.y,ink,1.7)
  }
  at(center.x,center.y,()=>camera(c,view.yaw,lift,t),1,roll+.07*Math.sin(t))
 }else if(kind==='beads'||kind==='net'){
  // String follows the hand at each end. Each shell is suspended from
  // a different point on the sagging cord.
  const pos=u=>[mix(l.x,r.x,u),mix(l.y,r.y,u)+u*(1-u)*22*w]
  line('M'+l.x+' '+l.y+' Q'+((l.x+r.x)/2)+' '+((l.y+r.y)/2+11*w)+' '+r.x+' '+r.y,'#745137',1.54)
  if(kind==='net'){
   for(let i=0;i<6;i++){
    const [x,y]=pos((i+.5)/6)
    at(x,y,()=>{
     trace('M0 0 l5 8 -3 7 2 6 M0 0 l-3 8 4 7 -3 6',1.15,'#936942')
     oval(0,0,2.42,2.2,i%2?'#e0955b':'#93bcba',ink,1.03)
    },w,.17*Math.sin(t*2+i))
   }
  }else for(let i=1;i<=4;i++){
   const [x,y]=pos(i/5)
   at(x,y,()=>{
    trace('M0 0 V6',1.23)
    paint('M0 4 Q-8 7 -3 11 Q0 15 4 10 Q7 6 0 4Z',i%2?'#efab84':'#fff0c6',1.24)
   },w,.17*Math.sin(t*2+i))
  }
 }else at(center.x,center.y,()=>{
  switch(kind){
   case 'ticket':
    paint('M-13 -10 L12 -12 L14 7 L-12 8Z',cream,1.66)
    trace('M-8 -5 L5 -6 M-7 -1 L8 -2 M-7 3 L3 2',1.47,'#b97c5c')
    break
   case 'shell':
    paint('M-5 6 Q-16 1 -11 -5 Q-11 -10 -5 -9 Q0 -14 4 -10 Q9 -11 10 -5 Q14 1 5 6Z','#ffd6ae',1.6)
    trace('M-6 -5 L-2 4 M1 -7 V3 M6 -4 L3 4',1.43,'#cb7a5a')
    break
   case 'herbs':
    for(let i=-2;i<=2;i++)at(0,2,()=>{
     trace('M0 5 L1 -15',1.52,'#536a41')
     path('M1 -4 Q-10 -8 -6 -15 Q2 -11 1 -4 M1 -9 Q2 -18 9 -17 Q9 -11 1 -9','#93af70',ink,1.11)
    },.9,.48*i+.12*Math.sin(t*2))
    trace('M-4 1 L5 4',2.7,'#cd7858')
    break
   case 'wood':
    for(let i=0;i<2;i++)at(0,3-i*7,()=>{
     paint('M-17 -4 H12 V4 H-17Z','#b48357',1.38)
     oval(12,0,3.4,4,'#ecc18f',ink,1.28)
     trace('M-13 0 H-5',1.2,'#82543a')
    },1,.04-i*.12);break
   case 'coconut':
    oval(0,0,11.2,10.1,'#b4b974',ink,1.58)
    oval(0,-7,8,3.3,cream,ink,1.34)
    trace('M0 -7 L2 -17 L6 -19',1.54)
    break
   default:
    paint('M-11 -5 Q-11 8 -2 8 Q10 9 11 -5Z',kind==='soup'?'#b96851':cream,1.67)
    oval(0,-5,11,3.7,cream,ink,1.45)
    oval(0,-4,8.3,2.27,kind==='soup'?'#e8af67':'#a48759')
    at(1,-7,()=>trace('M-1 0 C-7 -5 4 -8 -1 -12',1.8,'#fff8dfcf'),1,Math.sin(t*2)*.19)
  }
 },w*(.68+.32*view.front),roll+.08*lift,w)
 // Fingers curl around the two sides, in front of the held object.
 for(const end of [l,r])at(end.x,end.y,()=>{
  paint('M-4 3 C-7 1 -5 -4 -2 -4 Q2 -6 4 -2 Q7 3 2 4 Q-1 6 -4 3Z','#ffebd4',1.56)
  trace('M-2 1 Q-1 -1 1 -.5',1.08,'#c28964')
 },w)
}
