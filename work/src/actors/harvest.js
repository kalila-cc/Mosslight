import {clamp,pen} from '../render/pen.js'

// A single clock drives the step in, the little tug and the return.
// Keep the free hand on the same side throughout the turn.
export function harvestPose({progress,dir,plot},held){
 const ease=(start,end)=>{
  const u=clamp((progress-start)/(end-start))
  return u*u*(3-2*u)
 }
 const turn=ease(0,.2)-ease(.78,1)
 const bend=ease(.1,.41)-ease(.51,.76)
 const reach=ease(.14,.42)-ease(.81,.97)
 const lift=ease(.5,.72)-ease(.8,.94)
 const tug=ease(.43,.49)-ease(.49,.55)
 const pick=ease(.41,.49)-ease(.83,.91)
 const nod=.11*turn+.075*reach+.09*lift
 return {dir,plot,turn,bend,reach,lift,tug,pick,nod,free:held?-held:-dir}
}

export function reachCrop(arm,p,view){
 const {dir,bend,reach,lift,tug}=p
 if(arm.grip){
  // Keep the umbrella upright as the shoulder rolls under it.
  arm.angle-=.46*view.dx*bend
  arm.grip.x-=6*dir*bend
  arm.wrist.x-=6*dir*bend
  return
 }
 if(arm.d!==p.free)return
 const k=reach
 if(!k)return
 const {shoulder,elbow,wrist,hand}=arm
 // Reach towards the crop row behind the front ridge, then draw the
 // elbow back and hold the vegetable low enough to clear the face.
 const upper=.9+.36*bend-.25*lift-.11*tug
 const lower=1.21+.32*bend+.62*lift+.21*tug
 const mix=(a,b)=>a+(b-a)*k
 const ux=dir*14*Math.sin(upper),uy=14*Math.cos(upper)
 const vx=dir*13*Math.sin(lower),vy=13*Math.cos(lower)
 elbow.x=mix(elbow.x,shoulder.x+ux)
 elbow.y=mix(elbow.y,shoulder.y+uy)
 wrist.x=mix(wrist.x,shoulder.x+ux+vx)
 wrist.y=mix(wrist.y,shoulder.y+uy+vy)
 const forward=view.front*Math.abs(view.dx)
 elbow.z=mix(elbow.z,shoulder.z+dir*ux*forward)
 wrist.z=mix(wrist.z,elbow.z+dir*vx*forward)
 arm.angle=Math.atan2(elbow.x-wrist.x,wrist.y-elbow.y)
 hand.x=wrist.x-4.4*Math.sin(arm.angle)
 hand.y=wrist.y+4.4*Math.cos(arm.angle)
 hand.z=wrist.z+.28*(wrist.z-elbow.z)
 if(p.pick>0)arm.crop=p
}

const leaf='#89ac66',dark='#546341',light='#cfdf89',ink='#684330'
export function pickedCrop(c,{hand,crop}){
 const {plot,dir,pick,tug,reach}=crop
 const {at,line,oval,path}=pen(c)
 at(hand.x+dir*8.8*pick,hand.y-1.5*pick,()=>{
  if(plot==='corn'){
   oval(0,-2,5,10,'#f7c454',ink,1.45)
   line('M-2 -9 Q-4 -3 -2 3 M1 -9 L2 0 M-3 -6 L3 -6 M-4 -2 L4 -2 M-3 1 L3 1','#d18b36',1)
   path('M0 10 Q-7 5 -7 -5 Q-2 -2 0 2 Q3 -3 7 -5 Q6 5 0 10Z',leaf,dark,1.26)
   line('M0 3 L0 7',light,1.1)
  }else if(plot==='cabbage'){
   oval(0,-1,8.1,7.3,light,dark,1.43)
   path('M2 7 Q-9 8 -9 -4 Q-2 -5 2 7Z','#94bd80',dark,1.26)
   path('M0 7 Q2 -3 9 -5 Q10 4 0 7Z','#85b079',dark,1.26)
   line('M-6 -1 L-2 4 M6 -1 L3 4',light,1)
  }else if(plot==='pumpkin'){
   for(const x of [-5,5,0])oval(x,0,4.9,7,x?'#e89141':'#ffb34f',ink,1.27)
   path('M-2 -6 Q-3 -9 0 -11 L2 -10 L1 -6Z',leaf,dark,1.2)
   line('M-2 -3 L-2 1','#ffdb84',1.5)
  }else if(plot==='tomato'){
   path('M0 -6 C12 -10 10 8 0 7 C-10 8 -12 -10 0 -6Z','#e97957',ink,1.45)
   path('M-5 -7 L-1 -7 L1 -10 L2 -7 L6 -6 L1 -5 L0 -3 L-1 -5Z',leaf,dark,1)
   oval(4,-2,1.4,1.08,'#ffcc97')
  }else{
   if(plot==='carrot'){
    path('M-5 -4 Q-5 -8 0 -7 Q6 -7 5 -3 Q4 5 0 11 Q-4 6 -5 -4Z','#f49649',ink,1.35)
    line('M-4 -2 h3 M2 1 h2 M-2 4 h2','#c56b37',1.05)
   }else{
    path('M0 10 Q1 7 -1 6 C-10 5 -9 -8 0 -6 C9 -8 10 5 1 6Z','#e17b78',ink,1.32)
    line('M-4 3 Q-1 6 2 4','#fff3d3',1.45)
   }
   path('M0 -6 C-9 -6 -7 -14 -2 -10 C-3 -16 3 -16 2 -10 C8 -15 9 -7 0 -6Z',leaf,dark,1.2)
  }
 },dir*pick,.18*dir*(reach-tug),pick)
}
