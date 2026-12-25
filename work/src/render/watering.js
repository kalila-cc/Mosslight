import {pen,clamp,tau} from './pen.js'

const ink='#594638',enamel='#97cabb',light='#eff9e6',metal='#c88b51'
export const rackGrip={x:0,y:-46}
export const canInHand=w=>!!w && (w.stage==='take'?w.progress>=.48:w.stage==='put'?w.progress<.52:true)

// The top of the wooden grip is the pivot, both on the tool bench and in
// the hand. The projected spout folds behind the belly when turning.
export function enamelCan(c,x,y,side=1,angle=0){
 const {at,path,oval,line}=pen(c)
 at(x,y,()=>{
  if(Math.abs(side)>.025)at(0,0,()=>{
   const handle='M-10 11 C-26 5 -26 24 -11 24'
   line(handle,ink,4.1);line(handle,enamel,1.65)
   path('M8 16 Q16 14 23 -2 L27 1 Q23 15 10 23Z',enamel,ink,1.48)
   line('M14 15 Q19 11 23 2',light,1.25)
   path('M21 0 L23 -5 Q29 -6 31 1 L27 4Z','#eab779',ink,1.35)
   oval(27,-2,4.94,1.88,'#ffe3a9',ink,1.24,.74)
   line('M25 -3 l.16 0 M27 -1.5 l.16 0 M29 -.4 l.16 0',metal,1.05)
  },side,0,1)
  const loop='M-10 11 C-10 -4 10 -4 10 11'
  line(loop,ink,3.72);line(loop,enamel,1.56)
  line('M-3.8 .2 Q0 -1 3.8 .2',ink,4.35);line('M-3.8 .2 Q0 -1 3.8 .2','#eac38b',2.05)
  path('M-11 10 Q-14 20 -11 26 Q-3 31 10 27 Q14 22 11 10Z',enamel,ink,1.64)
  path('M-11 24 Q3 28 10 20 L11 17 Q13 26 8 26 Q-7 29 -11 24Z','#76af9f',null)
  oval(0,10,11.63,2.63,'#c5e0c6',ink,1.5)
  oval(0,10,9.1,1.23,'#539185')
  line('M-8 14.7 l-.59 4 M-8.5 21.7 l.25 .6',light,1.55)
  at(.55,19.3,()=>{
   for(let i=0;i<5;i++)at(0,0,()=>oval(0,-2.72,1.53,2.34,'#fff5d8'),1,i*tau/5)
   oval(0,0,1.75,1.68,'#e7a74c','#b67643',.68)
  },.96,.25)
 },1,angle)
}

// From the brass rose to a narrow patch inside the front row. This is
// in the same projected space as the hand, independent of screen zoom.
export function streamEnds({x,y,side,angle,soil}){
 const dx=28.4*side,dy=-2.7
 return {x:x+dx*Math.cos(angle)-dy*Math.sin(angle),
  y:y+dx*Math.sin(angle)+dy*Math.cos(angle),endX:soil.x,endY:soil.y}
}
function sprinkle(c,can){
 const {at,line,oval}=pen(c),{flow,age,side}=can
 const {x,y,endX,endY}=streamEnds(can)
 const advance=endX-x,fall=endY-y
 c.save()
 c.globalAlpha*=flow
 const point=(u,i)=>[x+advance*u+5*i*u,y+fall*u*u-5.7*u*(1-u)+i*2.1*u]
 oval(endX,endY+.86,10.1*flow,3.48,'#603f3382')
 for(let i=-1;i<=1;i++){
  const phase=(age*3.14+i*.28+1)%1
  for(let k=0;k<4;k++){
   const u=(phase+k)*.25,[a,b]=point(u,i),[j,l]=point(Math.min(1,u+.17),i)
   const drop='M'+a+' '+b+'L'+j+' '+l
   line(drop,'#528e99',2.7)
   line(drop,k%2?'#cff4ef':'#eaffff',1.5)
  }
  const p=(age*2.43+i*.37+1)%1
  at(endX+side*(i*5+p*4),endY+i*2-15*p*(1-p),()=>{
   oval(0,0,1.6,1.13,'#d5f8ff','#5b98a3',.76)
  },1-.48*p)
 }
 c.restore()
}
export function wateringCan(c,can){
 if(can.flow>0)sprinkle(c,can)
 enamelCan(c,can.x,can.y,can.side,can.angle)
}
