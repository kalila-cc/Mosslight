import {pen,INK} from './pen.js'

// For a supplied hand position rotate the can about the top of its handle.
export function wateringCan(c,t,hand,grip){
 const {at,oval,box,path,line}=pen(c)
 // The stream follows the spout, stopping as the wrist rocks back.
 const tilt=.42+.26*Math.sin(t*1.9)
 const x=grip?grip.x-hand*15.5*Math.sin(tilt):hand*27
 const y=grip?grip.y+15.5*Math.cos(tilt):-31
 at(x,y,()=>{
  if(tilt>.26)for(let i=0;i<5;i++){
   const u=(i/5+t*1.8)%1
   oval(24*Math.cos(tilt)+8*Math.sin(tilt)+u*6,24*Math.sin(tilt)-8*Math.cos(tilt)+u*21,1.4,2.2,'#a4cccd','#5e9292',.85)
  }
  at(0,0,()=>{
   line('M-9 -8 Q0 -24 9 -8 M-10 -5 Q-22 -7 -11 5',INK,2)
   path('M6 6 Q17 2 23 -10 L26 -7 Q22 3 10 9 L6 8','#92bbaa',INK,1.7)
   box(-11,-9,23,20,4,'#83ac9b',INK,1.9)
   oval(-1,-9,10,2.4,'#578e7a',INK,1.6);oval(-1,1,3,3,'#fdf0c7')
  },1,tilt)
 },hand,0,1)
}
