import {wing} from '../../scenery/birdWing.js'
import {ink,shade,milk,slate} from './brush.js'
import {peckPose} from './birdMotion.js'

const {sin,cos}=Math
const mix=(a,b,u)=>a+(b-a)*u
const blink=t=>cos(t*1.56)>.994
function eye({line,oval},x,y,r,t,light=1){
 if(blink(t))line('M'+(x-r)+' '+y+'q'+r+' '+r+' '+2*r+' 0',ink,1.48)
 else{
  oval(x,y,r,r*1.1,'#49382e')
  oval(x-.55*r*light,y-.41*r,.28*r,.28*r,'#fffbea')
 }
}

export function owl(g,o,t){
 const {at,oval,line,path}=g
 const sleep=o.rest,sigh=sin(t*2.3)
 const look=sleep?0:1.34*sin(t*.85+.36*sin(t*1.3))
 oval(1,2.5,15.1,2.55,'#66452938')
 at(0,-15,()=>{
  path('M-18 -9 C-22 1 -17 12 -10 14 Q-6 16 0 15 Q14 17 18 7 Q22 -2 17 -11Z','#b3845e',ink,2)
  path('M-14 -5 Q-16 14 -3 14 Q10 16 13 9 Q16 4 12 -6Z','#f9dfac',null)
  for(const d of [-1,1])at(0,0,()=>{
   path('M11 -11 Q27 -11 20 6 Q19 10 14 12 Q14 9 12 9 Q8 4 11 -11Z','#95694e',ink,1.76)
   line('M14 2q2 1 3 -1M16 5l1 -.7','#ddb68d',1.55)
   line('M2 7q1.6 3.1 3.5 .3 M6 10q2 3 3 0','#c39468',1.45)
  },d,0,1)
 },1,0,1+.03*sigh)
 at(look,-32.5+.62*sigh+(sleep?3:0),()=>{
  path('M-22 -6 Q-23 -9 -23 -19 Q-20 -19 -12 -14 Q-3 -17 9 -14 Q16 -15 23 -20 Q24 -14 22 -7 C28 7 18 17 1 17 C-17 18 -28 8 -22 -6Z','#ae805a',ink,2.09)
  path('M0 -6 C-8 -15 -21 -10 -21 1 C-21 12 -10 14 0 15 Q21 14 21 2 C21 -10 8 -14 0 -6Z','#ffedca',null)
  for(const d of [-1,1])at(0,0,()=>{
   path('M14 -12 Q19 -14 21 -16 L20 -8Z','#e0ac7f',null)
   line('M3 -11l2 1 M8 -12l2 1','#e4b484',1.65)
   if(sleep||blink(t))line('M4.7 2 Q9 7 14.7 1.5',ink,1.94)
   else{
    oval(9.6,.61,7.05,7.29,'#dfaa58',ink,1.47)
    eye(g,9.6+d*look,.5,4.45,t)
   }
   oval(14.4,8,2.6,1.32,'#eba181a3')
  },d,0,1)
  path('M-3.6 5.1 Q.2 1.1 3.7 5.1 Q2.4 9 0 10.4Z','#e49a56',ink,1.38)
 },1,sleep?-.19+.021*sigh:.12*sin(t*.65))
 for(const d of [-1,1])at(7*d,.33-.35*d,()=>{
  path('M-4.5 2 Q-5 -2 -2 -2.4 Q0 -3.6 2 -2.3 Q5 -2 4.63 2 Q4.1 5.7 1.3 3 Q-.45 6 -1.67 3 Q-4 5 -4.5 2Z','#e6b16c',ink,1.44)
  line('M-1.6 3v-2.3M1.36 3l-.22 -2.3',shade,1.03)
 })
}

export function pecker(g,o,t){
 const {at,oval,path,line}=g
 const {tap,hx,hy,angle,lean}=peckPose(t)
 // Two hooked feet and a stiff tail brace on the same side of the trunk.
 path('M-18 -8 Q-12 7 -.4 15 Q-2 4 -8 -11Z','#4f5e59',ink,1.86)
 line('M-11 0L-5 8','#91a292',1.32)
 for(const [x,y] of [[.28,-10],[0,0]])at(x,y,()=>{
  line('M-13 -4 Q-6 -2 -3 0 L0 0',ink,3.17)
  line('M-13 -4 Q-6 -2 -3 0 L0 0','#c2996d',1.38)
  path('M-2 0 Q-1 -5 2 -4 L1.5 -1 Q4 0 3 2 L.2 1 Q1 5 -1 4Z','#d4ac77',ink,1.38)
 })
 at(-11,-6,()=>{
  path('M-7 5 C-21 -2 -18 -18 -13 -28 Q-9 -24 -5 -20 C4 -15 8 -1 -7 5Z','#ffeecf',ink,1.98)
  path('M-10 -2 L-3 1 Q-5 6 -9 6Z','#d87450',null)
  path('M-10 -25 C-18 -23 -21 -11 -17 2 Q-15 6 -13 4 L-11 3 Q-10 4 -7 1 C1 -9 0 -21 -10 -25Z','#51615b',ink,1.8)
  path('M-13 -18 Q-10 -23 -5 -21 L-8 -17Z','#f4eed6',null)
  for(let j=0;j<3;j++)oval(-8-j*2.45,-13+j*4.8,2.7-j*.29,1.23,milk,null,0,.22)
 },1,lean+.038*tap)
 at(hx,hy,()=>{
  path('M6 -3 L20 0 Q17 1.9 8 3Z','#d1a265',ink,1.53)
  path('M-9 5 C-16 -8 -4 -16 6 -11 C11 -9 13 0 8 6 Q6 10 3 10 Q-6 11 -9 5Z','#fff7de',ink,1.96)
  path('M-9 6 C-13 0 -12 -6 -8 -9 Q-1 -11 6 -8 Q-3 -6 -3 1 Q-4 5 1 8 Q-5 7 -9 6Z','#475552',null)
  path('M-13 -3 C-11 -13 -3 -17 6 -11 L8 -8 Q-2 -10 -13 -3Z','#da684e',ink,1.54)
  line('M-8 -8 Q-5 -11 -2 -11','#ffb587',1.2)
  eye(g,4,-2,2.18,t)
  oval(2,2.2,2.3,1.3,'#efb389ad')
 },1,angle)
}

function bill(g,big,d,t,air,dir){
 const {oval,path,line}=g
 const f=1-d,z=Math.sqrt(1-d*d)
 const x=big?d*4.1:d*3.6,y=big?-3.4:-1
 for(const side of [-1,1]){
  const reveal=side<0?1:Math.min(1,Math.max(0,(.86-d)/.38))
  if(reveal<.015)continue
  const cx=x+side*(big?6.95:6.4)*z
  eye(g,cx,y+.62*f,(big?2.06:1.93)*reveal,t,dir)
  oval(cx-2*d,y+4.52,2.83*reveal,1.36,'#f2b08f91')
 }
 if(big){
  // Project the lip and both sides of the pouch. At the turn the tip
  // passes through the centre, with identical outlines on either side.
  const l=5*d-6.8*f,r=8*d+6.8*f,tx=35*d,h=4*d+15.6*f-air*1.4
  path(`M${l} .5 Q${d*5} -1 ${r} .5
   C${7*f+18*d} ${8*f} ${4*f+31*d} ${13*f+2*d} ${tx} ${h}
   C${-4*f+30*d} ${13*f+17*d} ${-7*f+10*d} ${8*f+23*d} ${l} .5Z`,'#f3b574',ink,1.9)
  line(`M${d*6} ${1.2+1.5*d} Q${d*19} ${8-3*d} ${tx-d*1.8} ${h+1.4*d-f*1.3}`,'#ae7347',1.33)
  if(d>.05)line('M'+(d*9)+' 1.4 l'+(d*9)+' .5','#ffe3a2',1.4*d)
 }else{
  path(`M${d*8-f*3.1} -1.6 Q${d*12} -1.2 ${d*16+3*f} ${d-1.6*f}
   L${8*d} ${3+f}Z`,'#dfad64',ink,1.37)
 }
}

function feet(g,big,d,lift,air,landing){
 const {line,at,path}=g
 for(const side of [-1,1]){
  const ankleX=mix(side*3.84+landing*4*d,-20*d+1.4*side,air)
  const ankleY=-1.6-air*(lift-9.5+side*d)
  const leg='M'+side*3+' '+(6-lift)+'Q'+(ankleX-1.9*d)+' '+(ankleY-3.1)+' '+ankleX+' '+ankleY
  line(leg,ink,3.48);line(leg,'#e3ac60',1.35)
  at(ankleX,ankleY,()=>{
   if(big)path('M-1 -.52 Q-2 1 -2.1 2 Q-1 3 .3 2 Q1.5 3.7 2.65 2.25 Q5 3.2 4.14 .89 Q3 -1 1 -.66','#eab264',ink,1.23)
   else line(`M${-2.35+1.13*d} 2 Q${-1.2+.2*d} -1 ${d} 0 Q${1.2+1.8*d} -1 ${2.35+1.15*d} 2`,ink,1.4)
  },.86+.14*d,-Math.PI*air*d,1)
 }
}

// One feather fan goes all the way from folded to extended. The leading
// edge stays on the shoulder while the outer feathers follow the wrist.
export function flyingBird(g,o,t){
 const {c,at,path,oval,line}=g
 const {kind,flight:air,profile:d,spread,beat,power}=o
 const big=kind==='pelican',f=1-d,breath=sin(t*2.12)
 const pitch=d*(air*(-.04+.047*power*sin(beat))+.039*breath)
 const lift=(big?17:15)+air*1.1-3*o.crouch+.46*breath
 // Reach forward while still airborne. Folding the wings must not slide the webbed feet.
 feet(g,big,d,lift,air,o.out?0:4*air*(1-air)*spread)
 at(0,-lift,()=>{
  const s=spread*(big?1.22:.93)*d
  if(s>.005)at(-2,-3,()=>wing(c,false,spread,beat,power,kind),s,-.29,s)
  const back=-(big?21:17)-2*air+(big?6:4)*f
  if(d>.08)at(back+5,-.22,()=>{
   path('M2 -4 Q-7 -3 -15 -7 Q-17 -4 -14 -2 Q-17 1 -12 2 Q-5 4 1 4Z',big?'#fff7de':slate,ink,1.87)
   line('M-12 -2L-7 0',big?'#b1b79d':milk,1.28)
  },d,-.09+.16*air,1)
  const dip=Math.max(0,cos(t*.94))**9*(1-air)
  const hx=d*((big?12:9)+air*(big?7:4)+2*dip)
  const hy=(big?-14.7:-10.4)+(big?6.6:4)*air+2.4*dip-1.3*f
  // Share the crown and breast contour. The profile becomes symmetric
  // at the moment the near and far sides exchange places.
  const r=big?11.6:10.6,neck=hx-r*(1-.13*d),w=big?18:14
  const chest=mix(-back,hx+8,d),low=mix(-.4,hy+9,d)
  path(`M${back} -.4 C${back+2*d} -9 ${neck-9*d} ${mix(hy+7,-11,d)} ${neck} ${hy}
   C${hx-r} ${hy-15} ${hx+r} ${hy-15-d} ${hx+r} ${hy+.5*d}
   C${hx+r} ${hy+7-d} ${mix(-back,hx+10,d)} ${mix(-9,hy+8,d)} ${chest} ${low}
   C${mix(-back-1,w+2,d)} 8.8 ${mix(6,w-7,d)} 11.1 0 11.1
   C-6 11.1 ${back+1} 8.8 ${back} -.4Z`,
   big?'#fffaf0':'#f8d38e',ink,1.87)
  path('M-12 5 Q-3 11 11 6 Q4 14 -8 9Z',big?'#eee7d6':'#ffe9ae',null)
  const size=big?1.07+.25*spread:.87+.15*spread
  // A startled bird can turn in midair. At a frontal heading the two
  // shoulders must carry mirrored versions of the same wing stroke.
  const fold=f*f,reach=size*(1-.49*fold),foldAngle=1.48*fold*(1-air)
  at((big?3:1.7)*d-11.8*f,-1.74-3.65*fold,()=>wing(c,true,spread,beat,power,kind),reach,-foldAngle,reach)
  if(d<.53){
   const other=reach*(1-d/.53)
   at(11.8,-5.4,()=>wing(c,true,spread,beat,power,kind),-other,1.48*(1-air),other)
  }
  at(hx,hy,()=>{
   if(!big){
    oval(.3*d,.3,9.85,9.34,milk)
    path(`M-10.5 ${-3+2*d} Q-9 -12 0 -12 Q9 -12 10.5 ${-3-2*d} Q0 -9 -10.5 ${-3+2*d}Z`,'#425858',ink,1.25)
   }else line('M-6.2 -6.1 Q-4.7 -8.7 -.6 -8.9','#fff',1.75)
   bill(g,big,d,t,air,o.dir)
  },1,d*(.12*dip+.027*breath))
 },1,pitch)
}
