import {pen,random} from '../../render/pen.js'

const leaf='#a2bc6d',sage='#657848',honey='#ffe293',wood='#876244'
const planting={
 corn:[3,-4,-.15,[[-12,3,.84,-.19],[0,1,1,.08],[12,4,.72,.24]]],
 tomato:[-2,1,.10,[[-12,2,.77,-.23],[2,0,1,.14],[13,5,.64,.28]]],
 pumpkin:[0,-3,-.12,[[-13,2,.8,0],[0,3,1,.09],[13,1,.74,-.19]]],
 carrot:[3,0,.16,[[-13,2,.8,-.24],[-2,0,.94,.24],[11,3,1,.45]]],
 cabbage:[2,-1,-.075,[[-13,2,.71,-.31],[-1,3,1,.12],[13,0,.86,.25]]],
 radish:[-4,3,-.15,[[-12,1,.91,-.32],[0,4,.78,.1],[11,1,1,.23]]]
}
export function cropIcon(c,bed){
 const {at,path,line,oval}=pen(c),r=random(bed.seed)
 const type=bed.plot||bed.v.split(':')[0]
 const [x,y,tilt,plants]=planting[type]
 function sprout(){
  path('M0 2 Q-8 1 -7 -6 Q-1 -6 0 -1 Q1 -8 7 -8 Q7 -1 0 2Z',leaf,sage,1.15)
  line('M0 4 Q0 0 3 -3',sage,1.15)
 }
 function vegetable(){
  switch(type){
   case 'corn':
    path('M-3 2 C-6 -17 5 -19 4 -4 Q4 2 0 4Z',honey,wood,1.1)
    line('M-2 -8 l4 -1 M-2 -5 l4 -1','#d79c49',1)
    path('M0 4 Q-6 3 -7 -6 Q-2 -4 0 0 Q1 -4 7 -5 Q4 4 0 4Z',leaf,sage,1.1)
    break
   case 'tomato':
    at(-1,-4,sprout,.92,.15)
    path('M0 -4 C8 -7 8 6 0 6 C-9 6 -8 -7 0 -4Z','#eb7960','#994f3b',1.1)
    line('M-3 -3 L0 -4 L2 -2 M0 -4 l2 -2',sage,1.6)
    oval(-3,0,1.1,1.35,'#ffe7b9')
    break
   case 'pumpkin':
    line('M0 -3 Q-2 -8 2 -9',sage,2.5)
    path('M0 -5 C-11 -9 -11 7 -3 5 Q0 7 3 5 C12 6 10 -9 0 -5Z','#f3a350','#995832',1.15)
    line('M-1 -5 Q-5 0 -2 5 M1 -5 Q5 -1 3 5','#bc6b35',1.05)
    break
   case 'cabbage':
    oval(0,-1,6.1,6.3,'#d7e892',sage,1.1)
    path('M-1 5 Q0 -3 7 -4 Q9 5 -1 5Z',leaf,sage,1.1)
    path('M3 5 Q-9 8 -7 -4 Q0 -4 3 5Z','#b5cf83',sage,1.1)
    break
   default:
    at(0,-4,sprout,.87)
    if(type==='carrot'){
     path('M-4 -1 Q-4 -6 3 -4 Q6 -3 0 7 Q-3 5 -4 -1Z','#ffa057','#9e5d37',1.1)
     line('M-3 0 h2 M2 2 h-1','#b76231',1)
    }else{
     path('M0 -4 C7 -5 7 3 1 5 L0 7 Q-1 5 -3 4 C-8 0 -5 -5 0 -4Z','#e37d78','#905142',1.1)
     line('M-2 3 Q0 5 2 3','#fff1d6',1.7)
    }
  }
 }
 at(x,y,()=>{
  const edge=-6-r()*4
  path(`M-22 5 Q-19 ${edge} -13 -7 Q-4 ${edge-2} 8 -8 Q18 -10 20 -3 C28 9 17 11 9 10 Q4 12 -5 10 C-15 11 -24 10 -22 5Z`,'#d6a06d','#976a47',1.3)
  line('M-19 4 q2 -6 5 -7 M-15 7 l4 1 M8 7 q7 1 11 -2','#f2c68a',1.3)
  for(const [u,v,k,a] of plants){
   oval(u,v+3,6*k,1.9,'#94573275')
   at(u,v,type==='pumpkin'&&u<0?sprout:vegetable,k,a)
  }
 },1,tilt)
}

export function paddock(c){
 const {path,line,oval,at}=pen(c)
 const posts=[[-22,-24],[-56,-20],[-63,4],[-55,25],[-24,27],[9,25],[54,19],[62,1],[52,-26],[15,-27]]
 const rail='M-22 -24 Q-36 -20 -56 -20 L-63 4 L-55 25 Q-43 27 -24 27 Q-8 28 9 25 Q37 21 54 19 L62 1 L52 -26 Q33 -24 15 -27'
 path(rail+' Q-4 -18 -22 -24Z','#b7cf87aa',null)
 line('M-42 5 l-3 -4 M-42 5 l2 -6 M29 14 l-2 -4 M29 14 l4 -5 M39 -7 l2 -4','#93ad67',1.55)
 line(rail,wood,6.3)
 line(rail,'#edc18a',3.7)
 for(const [i,[x,y]] of posts.entries())at(x,y,()=>{
  path('M-3 6 L-3.5 -6 Q-2 -9 3 -7 L3 6 Q1 8 -3 6Z','#f8d6a2',wood,1.35)
  line('M-2 -4 Q0 -3 2 -4','#bb865c',1.1)
 },1,.12*Math.sin(i*5))
 oval(-6,10,25,3.8,'#98753d36')
 // A loose stook and a smaller tied sheaf.
 function hay(){
  path('M-12 9 Q-8 3 -5 -2 L-8 -11 L-4 -10 L-3 -14 L1 -11 L6 -13 L5 -8 L8 -9 L5 -2 Q6 3 12 8 Q8 12 -2 10 L-4 12Z',honey,'#a77643',1.35)
  line('M-6 7 L-3 1 M1 4 L2 9 M1 -9 L0 -5','#dba753',1.35)
  line('M-5 -2 Q0 -1 5 -3','#a76a3e',2.4)
 }
 at(-12,-1,hay,1.13,-.14)
 at(7,3,hay,.83,.32)
}
