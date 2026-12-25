import {pennant} from './bunting.js'
import {INK,pen,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'

const cord='#785746',seam='#b27b4b',cream='#fff0c7'

// The ridge and feet are fixed; the cloth between them sags independently.
// Keep the lines from the flysheet anchored at the two visible pegs.
export function tent(c,season,hang){
 const {paint,trace}=nib(c,INK,2.33),{at,path,oval,line}=pen(c)
 const winter=season==='winter'
 paint('M-36 -138 Q-8 -133 42 -135 Q50 -135 55 -124 C81 -69 99 -42 128 -11 Q107 -6 79 -5 Q59 -5 40 -1Z','#dfb47c')
 paint('M-27 -128 Q3 -73 55 -14 Q72 -11 86 -14 L69 -10 L43 -4Z','#c79062',0)
 trace('M-24 -133 Q13 -127 43 -131 M44 -126 Q57 -101 67 -90 M71 -85 Q81 -66 95 -49 M57 -8 Q96 -10 119 -15',1.57,seam)
 trace('M-18 -126 Q10 -124 26 -126 M78 -34 Q94 -20 118 -16 M55 -116 Q58 -106 66 -98',2.04,'#f6d49a')
 at(44,-69,()=>{
  c.transform(1,-.037,.55,1,0,0)
  path('M-16 -14 Q-3 -17 15 -14 L16 7 Q14 13 -16 12Z','#aec29f',cord,1.5)
  c.save();c.setLineDash([2,3]);line('M-13 -12 H12 V8 H-13Z',cream,1.35);c.restore()
  line('M-10 5 L-2 -7 L6 5 M2 0 L6 -5 L11 4','#617861',1.6)
  oval(6,-8,2.45,2.48,'#ffedb0')
 })
 paint('M-121 -1 C-104 -21 -75 -57 -44 -124 Q-38 -138 -34 -138 Q-28 -136 -22 -122 C-6 -78 19 -35 44 -2 Q24 -5 4 -1 Q-43 2 -80 -2 Q-95 -5 -121 -1Z','#f6dba8')
 trace('M-107 -10 Q-94 -22 -78 -54 M-62 -79 Q-44 -110 -36 -127 M-30 -111 Q-15 -64 26 -14',1.8,'#fff1c6')
 trace('M-116 -4 Q-102 -7 -86 -7 M14 -6 Q26 -9 41 -4 M-32 -132 Q-11 -76 27 -24',1.48,seam)
 // A small bedroll peeks from the shadow behind the tied-back flap.
 const opening='M-91 -4 Q-50 -40 -42 -96 Q-40 -106 -35 -105 Q-31 -104 -27 -94 C-20 -63 -14 -47 22 -5 Q-25 1 -91 -4Z'
 paint(opening,'#89634f')
 c.save();c.clip(new Path2D(opening))
 paint('M-93 -13 L-63 -35 L8 -37 L27 -2 L-91 0Z','#b68056',0)
 paint('M-70 -27 Q-72 -49 -49 -43 Q-41 -46 -36 -34 L-33 -26 Q-58 -21 -70 -27Z','#ffedcd',1.7)
 trace('M-61 -36 q5 -3 11 -2',1.45,'#d5a775')
 paint('M-68 -25 Q-47 -32 -29 -28 Q-20 -29 -10 -26 Q-1 -11 -1 -7 Q-25 -3 -61 -8 L-76 -12Z',winter?'#c9715d':'#89a394',1.86)
 trace('M-29 -27 Q-35 -20 -31 -6 M-24 -27 Q-30 -19 -26 -6',2.15,'#ffdf9c')
 trace('M-55 -13 q10 2 17 0 M-18 -13 l8 1',1.6,cream)
 c.restore()
 paint('M-39 -101 Q-53 -62 -78 -40 L-83 -37 Q-73 -35 -78 -25 L-91 -4 Q-69 -18 -61 -33 C-50 -52 -42 -74 -39 -101Z','#e3ac71',1.9)
 paint('M-29 -101 Q-22 -63 5 -42 Q12 -38 5 -31 Q1 -24 22 -5 Q-12 -22 -22 -64Z','#ebbb80',1.9)
 trace('M-74 -39 l8 -7 M-82 -16 l11 -13 M-3 -38 l7 3 M12 -16 l-11 -11',1.68,cream)
 for(const [x,y,t] of [[-72,-34,-.43],[1,-33,.43]])at(x,y,()=>{
  path('M-7 -2 Q0 1 6 -3 L7 2 Q0 5 -7 2Z','#bd7556',cord,1.28)
  oval(1,1,1.7,1.6,cream)
 },1,t)
 trace('M-45 -150 Q-35 -136 -27 -120 M-27 -150 L-45 -126',3.1,cord)
 for(const [x,y,d] of [[-119,-2,-1],[139,-11,1],[45,-2,1]])at(x,y,()=>{
  path('M-3 0 L-2 -12 Q1 -15 4 -12 L3 -1Z','#b28055',cord,1.55)
  oval(1,-12,3.4,1.85,'#e8c18e',cord,1.44)
 },1,d*.27)
 trace('M51 -129 Q97 -56 140 -19 M43 -8 Q-2 -58 -29 -140 M-119 -9 Q-76 -61 -41 -135',1.65,cord)
 trace('M-35 -139 L-38 -186',2.94,cord)
 pennant(hang,-37.38,-174.6,46,19,'#da7652',false,1.19)
 if(season==='summer'){
  // A short cantilever carries the bell clear of the sloping canvas.
  trace('M-49 -114 L-63 -131 M-39 -131 Q-57 -130 -89 -135',5.1,cord)
  trace('M-49 -114 L-63 -131 M-39 -131 Q-57 -130 -89 -135',2.03,'#e9b778')
  trace('M-43 -135 l-2 6 M-46 -135 l-2 6 M-84 -137 l-1 4',1.85,cream)
 }
 oval(-38,-187,3.54,3.66,'#e9b362',cord,1.65)
}

// One bounded set of silhouettes for both campfires. Frame zero is cold.
const phases=52
export function fireFrame(t,seed=0){
 return 1+(Math.floor(t*22)+seed)%phases
}

function flames(c,frame){
 const {path,line,oval}=pen(c)
 const phase=tau*(frame-1)/phases
 const wave=(n,offset=0)=>Math.sin(phase*n+offset)
 const tip=2+3.7*wave(2)+1.4*wave(5)
 const peak=-59+4.4*wave(3)+2*wave(5,.7)
 const left=-42+3.4*wave(3,.67)+2*wave(4)
 const right=-40-3.1*wave(2,.8)-2.8*wave(5)
 // The three tongues share the same bed of embers. Only their tips drift.
 oval(0,-13,26,6,'#cc5930')
 path(`M-18 -12 Q-25 -22 -16 ${left} Q-15 -34 -11 -33 C-11 -45 ${tip-2} ${peak+9} ${tip} ${peak}
  C${tip+1} ${peak+13} 12 -43 12 -31 Q16 -34 15 ${right} Q26 -20 17 -12 Q0 -6 -18 -12Z`,
  '#f39744','#ae5c36',1.88)
 const core=tip*.68-3
 path(`M-12 -12 C-17 -25 ${core+2} -30 ${core} ${peak+15} C${core+8} -40 4 -24 9 -26 Q10 -28 10 -30 Q19 -18 11 -12 Q0 -7 -12 -12Z`,'#ffe275',null)
 path(`M-6 -12 Q-7 -18 ${1+2*wave(3)} ${-28+2*wave(4)} Q1 -22 6 -18 L9 -12Z`,'#fff3ac',null)
 line('M-22 -13l4 -1 M17 -12l5 -2','#ffbe5a',2.26)
 for(let j=0;j<2;j++){
  const u=(phase/tau+.53*j)%1
  if(u>.64)continue
  const k=Math.sin(u*Math.PI/.64),d=j?1:-1
  oval(d*(14+5*Math.sin(u*6+j)),-36-53*u,1.36*k,2.12*k,'#f39435',null,0,d*.32)
 }
}

export function firewood(c,frame=0){
 const {at,path,line,oval}=pen(c)
 oval(0,-7,43,11,'#81553645')
 const stones=[[-34,-14,.85],[31,-19,.78],[36,-7,.81],[-28,-2,.89],[19,0,.96],[-5,2,.7]]
 function stone([x,y,k]){
  at(x,y,()=>{
   path('M-10 0 Q-11 -6 -4 -7 Q-1 -11 6 -7 Q11 -4 10 1 Q6 5 -7 3Z',x%2?'#b5aa98':'#c8b8a2','#7d6555',1.6)
   line('M-6 -4 q2 -3 6 -2','#eee0c7',1.54)
  },k,Math.sin(x)*.17)
 }
 stones.slice(0,3).forEach(stone)
 oval(0,-15,29,11,'#795848',cord,1.62)
 function log(x,y,len,d,angle,front=false){
  at(x,y,()=>{
   path(`M${-len} -6 Q-9 -7 5 -6 L${len} -6 q6 6 0 12 Q5 5 ${-len} 6Z`,frame?(front?'#b77a48':'#956040'):'#97795f',INK,1.93)
   line('M-17 2 l8 -1 M-3 3 q6 -2 13 0 M16 -2 l6 -.5','#765137',1.39)
   line('M-17 -3 l6 .4 M-7 -3.5 q5 .7 15 0',frame?(front?'#ffc374':'#e3a45a'):'#c9ab86',1.53)
   oval(-len,0,5.44,6.36,'#e9bc82',INK,1.76)
   oval(-len,.1,2.43,3.14,null,'#af734a',1.16)
  },d,angle,1)
 }
 log(-3,-20,27,1,.31)
 log(3,-18,28,-1,-.31)
 if(frame)flames(c,frame)
 log(-1,-8,26,1,-.1,true)
 stones.slice(3).forEach(stone)
}
