import {pen,clamp,tau} from '../render/pen.js'

const ink='#60402f'
const {sin,cos,PI}=Math

// The lower edge rises over the brow, dropping at the nape. A mark on
// this curve keeps its own longitude as the head turns underneath it.
function arc(r,y,reverse=false){
 let d=''
 for(let i=0;i<=24;i++){
  const a=(reverse?-1:1)*PI*(i/24-.5)
  d+=`${r*sin(a)} ${y(a)} `
 }
 return d
}

function mailCap(c,{yaw,dx,front},shade,behind){
 const {path,at,line,oval}=pen(c)
 const rim=a=>-29-4.4*cos(a)-2.2*cos(a-yaw)
 // Draw the curved band underneath the bill,
 // including the tab that fastens it at the back.
 if(!behind){
  const x=-4*dx
  path(`M-29 ${rim(-PI/2)} C-40 -32 -29 -59 ${x} -60 C29 -61 39 -33 29 ${rim(PI/2)} L`+arc(29,rim,true)+'Z',shade('#809bad','#c5d6e0'),ink,1.76)
  line('M'+arc(29,a=>rim(a)-3.1),'#786456',1.34)
  if(front>0)at(27*dx,rim(yaw)-10.3,()=>{
   c.globalAlpha*=clamp(front*5)
   path('M-7 -4 H7 Q8 -4 8 -3 V4 H-8 V-3 Q-8 -4 -7 -4Z','#fff6df',ink,1.36)
   line('M-7.6 -3.4 L0 1 L7.6 -3.4','#865936',1.12)
  },front,-.07+.17*dx,1)
  if(front<0)at(-26*dx,rim(yaw+PI)-6,()=>{
   c.globalAlpha*=clamp(-front*4)
   line('M0 0 Q0 -6 '+(13*dx)+' -15','#91aaba',1.3)
   path('M-7 -2 H3 Q8 .5 3 3 H-7Z','#94afc0','#695952',1.16)
   oval(2,.5,1.33,1.33,'#ffdf9e',ink,.9)
  },-front,-.12*dx,1)
 }
 // As the bill turns away the near end follows the temple, while the
 // tip continues past the silhouette until the brim points upstage.
 const turn=Math.abs(Math.atan2(dx,front))
 const start=Math.min(PI/2,turn-1.24)
 const x0=29*sin(start)
 const x1=27.43+15*Math.abs(dx)-8*Math.max(0,-front)
 if(x1<=x0||(behind?front>=-.21:front<=-.51))return
 const y0=rim(dx<0?-start:start)-3
 const y1=-34.14+3*Math.abs(dx)+1.3*(1-front)
 const w=x1-x0
 const h=clamp(w/15)*(7.1+1.3*front)
 const arch=3.7*Math.max(0,front)
 // The shape is continuous across the silhouette. Paint its rear
 // extension before the crown so it tucks behind the hair.
 at(0,0,()=>{
  // Let the hatband cover the root before the tip disappears.
  // Both passes share the full contour to avoid a seam at the temple.
  if(!behind)c.globalAlpha*=clamp((front+.51)/.3)
  const bill=`M${x0} ${y0}
   C${x0} ${y0-arch-h*.71} ${x1} ${y1-arch-h*.71} ${x1} ${y1}
   C${x1} ${y1+h*.91} ${x1-w*.22} ${y1-arch+h*.36} ${x0+w*.5} ${(y0+y1)/2-arch+h*.54}
   C${x0+w*.22} ${y0-arch+h*.36} ${x0} ${y0+h*.91} ${x0} ${y0}Z`
  path(bill,shade('#8faebe','#c1d9e4'),ink,1.68)
 },dx<0?-1:1,0,1)
}
function beret(c,{yaw,dx,front},shade){
 const {at,path,line}=pen(c)
 const tilt=.123*front-.08*dx
 at(0,-34,()=>{
  const x=-6*front-2*dx
  at(x,-26,()=>path(`M-2 0 Q${-1+2*front} -8 ${4*front} -7 Q${3+5*front} -6 1 1Z`,'#be7357',ink,1.45))
  path(`M-29 4 C-44 -4 ${x-24} -27 ${x} -27 C${x+25} -28 45 -6 29 4 Q25 6 20 3 C9 -3 -9 -3 -22 3 Q-26 6 -29 4Z`,shade('#d97d6b','#f9bbaa'),ink,1.75)
  for(const lon of [-1.44,.8,2.5]){
   const a=yaw+lon,z=cos(a)
   if(z>.01)at(28*sin(a),-3-3*z,()=>{
    line('M0 0 q-.4 -2 '+(-2.7*sin(a))+' -4.1','#d98f78',1.34)
   },Math.sqrt(z),0,Math.sqrt(z))
  }
  line('M-29 -5 Q-27 -10 -21 -13','#ffdac0',1.74)
 },1,tilt,1)
}

function knitCap(c,{yaw,dx},shade){
 const {path,line}=pen(c)
 const band=a=>-39-5.9*cos(a)-2.2*cos(a-yaw)
 path(`M-30 -36 C-29 -52 ${-15-4*dx} -59 ${-3*dx} -59 Q27 -59 30 -36 Q0 -40 -30 -36Z`,shade('#ecad5d','#ffe3a6'),ink,1.74)
 const edge=a=>band(a)+10
 path('M'+arc(30,band)+` q6 5 0 10 L`+arc(30,edge,true)+'q-6 -5 0 -10Z',shade('#f2b365','#ffe3a2'),ink,1.72)
 for(let i=0;i<16;i++){
  const a=yaw+tau*i/16-.17,z=cos(a)
  if(z<=0)continue
  line(`M${30*sin(a)} ${band(a)+1.6} q${1.8*sin(a)} 3.4 ${sin(a)} 6.9`,'#d99958',1.45*Math.sqrt(z))
 }
}

function strawHat(c,id,{yaw,dx,front},shade,behind){
 const {path,at,line}=pen(c)
 const garden=id==='gardener'
 const rim='M-34 -22 C-54 -25 -42 -46 0 -46 C41 -46 56 -25 34 -22'
 at(0,-1+1.4*(1-front),()=>{
  if(behind){
   path(rim+' Q1 -15 -34 -22Z','#efbd77',ink,1.72)
   return
  }
  path('M-28 -38 C-27 -54 -15 -61 0 -61 Q26 -61 28 -38Z',shade('#edb062','#ffe2a4'),ink,1.74)
  path('M-27 -41 C-25 -51 23 -52 27 -41 L28 -37 Q0 -46 -28 -37Z',garden?'#a6b47c':'#db8e56',ink,1.38)
  if(!garden)for(let i=0;i<16;i++){
   const a=yaw+i*tau/16,z=cos(a)
   if(z<.1)continue
   line(`M${22*sin(a)} ${-51+4*sin(a)**2} l${2*z} -2.7`,'#e1a860',1.23*Math.sqrt(z))
  }
  const a=yaw+(garden?1.12:-1.09),z=cos(a)
  if(z>0)at(26*sin(a),-44+5*sin(a)**2,()=>{
   c.globalAlpha*=clamp(z*5)
   if(garden)path('M-4 1 Q-5 -14 1 -8 L6 1Z','#aab57a',ink,1.32)
   else{
    path('M0 2 C-15 0 -14 -15 -6 -10 Q-2 -9 0 -4 C-1 -17 12 -19 9 -8 Q7 -2 0 2Z','#acba7d',ink,1.62)
    line('M-6 -6 L0 1 L4 -8 M0 1 V5','#778656',1.18)
   }
  },Math.pow(z,.38),.18*sin(a),1)
  path(rim+' Q27 -35 0 -35 Q-28 -35 -34 -22Z',shade('#efba68','#ffe4ac'),ink,1.76)
  line('M-34 -26 Q-29 -30 -22 -32 M24 -31 Q31 -29 34 -26','#805533',1.42)
  if(!garden)for(const lon of [-2.65,-.98,.49,1.96]){
   const b=yaw+lon
   if(cos(b)>.04)line(`M${36*sin(b)} ${-37+7*sin(b)**2} l${2*cos(b)} -2.6`,'#e2ad65',1.23*cos(b))
  }
 },garden?1:1.08,.041*front-.074*dx,1)
}

export function residentHat(c,id,view,shade,behind=false){
 if(id==='post')mailCap(c,view,shade,behind)
 else if(id==='farmer'||id==='gardener')strawHat(c,id,view,shade,behind)
 else if(!behind&&id==='artist')beret(c,view,shade)
 else if(!behind&&id==='fisher')knitCap(c,view,shade)
}
