import {drift,maple} from './seasonalDetails.js'
import {pen,INK,soft} from '../render/pen.js'
import {nib} from '../render/nib.js'

const grain='#b3845d',leaf='#9ba568',sage='#71835e'
// Each junction needs a distinct sprite. Keep each pair in map order
// so the board tip, painted arrow and landmark always agree.
export const signRoutes=[
 {left:'苹果林',right:'花婆婆的院子',upper:1,lean:-.028},
 {left:'苹果林',right:'风铃邮局',upper:-1,lean:-.014},
 {left:'松果营地',right:'风铃邮局',upper:1,lean:0},
 {left:'睡莲塘',right:'松果营地',upper:-1,lean:.014},
 {left:'松果营地',right:'花婆婆的院子',upper:-1,lean:.028},
 {left:'风铃邮局',right:'风车菜园',upper:1,lean:.014,lift:6},
 {left:'花婆婆的院子',right:'铃兰牧场',upper:1,lean:-.014}
]
function emblem(c,place){
 const {paint,trace}=nib(c,INK,1.65),{oval}=pen(c)
 if(place==='花婆婆的院子'){
  paint('M-4 -4 C-6 -12 6 -12 5 -4 C13 -6 13 4 6 4 C9 12 0 12 -1 6 C-6 13 -12 5 -7 2 C-15 -2 -10 -8 -4 -4Z','#fffbdb')
  oval(0,0,3.1,3.1,'#eeb453',soft,1.2)
 }else if(place==='苹果林'){
  paint('M0 -5 C8 -10 13 -2 7 7 Q4 11 0 9 C-10 13 -15 -11 0 -5Z','#d97d5f')
  paint('M0 -5 Q1 -12 9 -10 Q7 -4 0 -5Z',leaf,1.4)
  trace('M-1 -5 l-2 -5',2)
  oval(-5,-1,1.2,1.6,'#ffe9b8')
 }else if(place==='风铃邮局'){
  paint('M-11 -7 L10 -7 L11 7 L-11 7Z','#fff6dc')
  trace('M-10 -6 L0 2 L10 -6 M-10 6 L-4 0 M5 0 L10 6',1.5)
  oval(0,2,2.2,2.2,'#be6247')
 }else if(place==='睡莲塘'){
  oval(0,6,12,3.5,'#9fa969',soft,1.4)
  paint('M0 5 Q-9 2 0 -10 Q8 0 0 5Z','#fff4e4')
  paint('M0 5 Q-8 6 -11 -4 Q-3 -4 0 3 Q3 -3 10 -5 Q9 5 0 5Z','#f6b3a2')
 }else if(place==='松果营地'){
  paint('M-7 8 L-1 -9 Q0 -11 2 -8 L11 8Z','#e5a16a')
  paint('M-13 8 L0 -9 L6 8Z','#fff0c3')
  paint('M-7 8 L-2 -1 L0 8Z',soft,1.3)
 }else if(place==='风车菜园'){
  paint('M2 -4 Q-1 -13 3 -11 Q6 -11 5 -7 Q9 -13 11 -9 Q12 -7 8 -5 Q14 -5 11 -2 Q9 0 5 -1Z','#92ae65',1.44)
  paint('M-10 9 Q-8 -1 -4 -5 Q-1 -9 5 -4 Q11 2 3 5 Q-3 9 -9 10Z','#f59d4e')
  trace('M-5 -2 l3 2 M-7 3 l2 1.4 M2 5 l-1.5 -2',1.25,'#b96936')
  oval(1,-3.5,1.9,.96,'#ffe1a4')
 }else if(place==='铃兰牧场'){
  for(const d of [-1,1])oval(d*8,.5,4.1,2.7,'#ce9c74',INK,1.4,-d*.49)
  oval(0,2.4,7.1,7.1,'#f7d6ae',INK,1.55)
  paint('M-7 0 Q-12 -6 -6 -7 Q-4 -12 0 -9 Q5 -12 7 -7 Q12 -5 7 0 Q4 -2 2 0 Q-1 2 -4 -1Z','#fff8e6',1.5)
  for(const d of [-1,1])oval(d*3.3,3.1,1,1.38,INK)
  oval(0,6.2,1.4,1,soft)
 }
}
export function sign(c,v=0){
 const {paint,trace}=nib(c,INK,2.45),{at,oval}=pen(c)
 paint('M-6 0 L-7 -102 Q-2 -106 6 -103 L6 0 Q0 3 -6 0Z','#bd926d')
 trace('M-2 -28 L-3 -9 M3 -16 L2 -4',1.5,'#926444')
 const {left,right,upper,lean,lift=0}=signRoutes[v]
 function board(i,d){
  const k=i?.85:1
  at(i?-d*2:d*2,(i?-46:-80)-lift,()=>{
   paint('M-44 -14 Q-11 -15 32 -14 L48 0 L33 14 Q-4 13 -44 14 L-44 3 L-40 1 L-44 0Z',i?'#dbb48b':'#f1d1a2')
   trace('M-38 -10 Q-30 -11 -27 -10 M-6 9 Q4 8 14 9 M25 -10 L32 -10',1.45,grain)
   trace('M-11 -9 Q3 -11 14 -10',1.7,'#ffebbb')
   at(-20,0,()=>emblem(c,d<0?left:right))
   oval(0,0,2.1,2.1,soft)
   oval(-.4,-.6,.72,.72,'#f2d6a4')
   trace('M11 0 Q22 -1 32 0 M24 -7 L33 0 L24 7',2.8)
  },d*k,(i?.052:-.053)*upper+lean,k)
 }
 board(0,upper)
 board(1,-upper)
}

function sprig(c){
 const {paint,trace}=nib(c,'#596244',1.65)
 trace('M0 0 Q0 -4 -2 -8')
 paint('M-1 -4 Q-10 -4 -11 -12 Q-3 -13 -1 -4Z',leaf)
 paint('M-1 -4 Q1 -13 9 -12 Q9 -4 -1 -4Z','#bdc981')
}
export function stump(c,v=0,season='spring'){
 const g=pen(c),{at,oval}=g,{paint,trace}=nib(c,INK,2.55)
 const bark=['#c49069','#b7805c','#c99570','#b98869','#b9835c'][v]
 at(0,0,()=>{
  const rim=31,top=-32
  paint(`M-${rim} ${top} C-${rim} -19 -31 -10 -40 -4 Q-38 2 -22 -2 Q-16 3 -3 1 Q13 4 20 -2 Q29 1 40 -3 C31 -12 ${rim} -19 ${rim} ${top}Z`,bark)
  trace('M-20 -18 Q-19 -8 -24 -3 M18 -19 Q17 -9 21 -3 M24 -14 l2 6',1.85,'#835636')
  if(v===2||v===4){
   paint('M22 -11 L32 -24 L39 -19 L31 -7',bark,2.2)
   oval(36,-22,5.1,3.6,'#efc796',INK,1.8,.56)
  }
  oval(0,top,rim,11.8,'#ebc398',INK,2.45)
  oval(-1,top,22,7.3,null,grain,1.7)
  oval(-4,top,10,3.4,null,grain,1.55)
  trace('M13 -22 l-3 -5 l5 -1 M-27 -37 l6 2',1.65,soft)
  if(v===1||v===3){
   paint('M-11 -3 C-14 -24 10 -26 10 -3 Q1 0 -11 -3Z','#523b30',1.9)
   trace('M-9 -15 Q-5 -21 2 -21',1.8,'#edb984')
  }else{
   trace('M-8 -18 Q-7 -8 -11 -3 M4 -12 L6 -3',1.85,'#906343')
  }
  if(v===0||v===3){
   paint('M-30 -28 Q-35 -35 -24 -36 Q-18 -41 -15 -34 Q-5 -36 -7 -29 Q-1 -25 -10 -23 Q-14 -19 -18 -23 Q-22 -15 -26 -23 Q-33 -22 -30 -28Z','#a5af72',1.7,'#636345')
   trace('M-26 -30 q2 -3 5 -2 M-16 -29 l2 1',1.8,'#e2dfa0')
  }
  if(season==='winter'){
   const [dx,width]=[[6,.97],[-2,1.23],[10,.8],[6,.99],[1,1.15]][v]
   at(dx,top-3,()=>drift(g),width,0,.94)
  }
 },v===3?-1:1,0,[.97,1,.95,1,.89][v])
 if(v===3){
  const {trace,paint}=nib(c,INK,1.45)
  trace('M0 -20 L0 -15')
  paint('M-5 -9 Q-4 -16 0 -16 Q5 -16 5 -9Z','#e8b957')
  oval(0,-7,1.4,1.4,'#ffdd92')
 }
 if(v===2)at(-12,-34,()=>{
  paint('M-7 -1 Q-5 -10 5 -7 Q11 0 4 6 Q-5 9 -7 -1Z','#aa6e43',1.9)
  trace('M-4 -3 l3 2 l3 -2 l3 2 M-4 1 l3 2 l3 -2 l2 2',1.5,'#f7cd88')
 },1,-.56)
 if(v===1){
  at(17,0,()=>{
   paint('M-6 -6 Q-8 0 0 3 Q7 0 6 -6Z','#e4ae61',1.75)
   paint('M-7 -5 Q-6 -13 0 -11 Q6 -12 7 -5 Q1 -3 -7 -5Z','#986546',1.7)
   trace('M0 -11 l1 -3',1.8)
  },.9,.42)
 }
 if(v!==2)at(v===3?-27:30,1,()=>sprig(c),v===1?.78:1)
}

// The slats, feet, cast shadow and passengers share the same ground plane.
export function benchSlope(v,seed){
 return [-.048,.045,-.038,.058,-.057,.071,-.045][v]+.009*Math.sin(seed)
}
export function bench(c,v=0,season='spring',seed=0,occupied=false){
 const g=pen(c),{at,oval,box}=g,{paint,trace}=nib(c,INK,2.35)
 const metal=['#85907c','#96a477','#829692','#80a49e','#9fa97f','#678e85','#99a471'][v]
 const wood=['#e6b885','#daa476','#dfb085','#edc797','#e3b68d','#d69b6c','#eac191'][v]
 const badge=({1:'苹果林',4:'花婆婆的院子',6:'铃兰牧场'})[v],arch=!!badge
 // Mirror the view across the seat, keeping the legs vertical in projection.
 const turn=benchSlope(v,seed),side=Math.sign(-turn)
 c.save()
 c.transform(side,-Math.abs(turn),0,1,0,0)
 oval(-1,-3,78,10,'#7054331e')
 oval(1,-3,64,7.4,'#65402316')
 for(const d of [-1,1]){
  at(d*56-6,-5.5,()=>{
   oval(0,0,9.4,2.65,'#58442b36')
   paint('M-5 -55 Q-5 -58 4 -56 L5 -2 Q4 1 -5 0Z','#707966')
  })
  at(d*56+5,3,()=>{
   oval(.1,0,10.4,2.9,'#58442b40')
   paint('M-6 -20 Q-4 -11 -6 -3 Q-7 .5 1 0 Q7 .3 6 -2 Q4 -11 6 -20Z',metal)
   trace('M-2 -11 l-1 7',1.6,'#cee0b6')
  },d,0,1)
 }
 at(-6,0,()=>{
  paint(arch?'M-69 -52 Q-72 -62 -65 -63 Q-15 -72 23 -68 Q53 -67 65 -63 Q71 -62 69 -51 Q29 -48 -5 -50 T-69 -52Z':
   'M-69 -53 Q-71 -64 -65 -64 Q-38 -66 -12 -64 T57 -65 Q72 -68 69 -53 Q68 -49 63 -50 Q19 -51 -8 -50 T-65 -50 Q-69 -50 -69 -53Z',wood)
  paint('M-68 -45 Q-68 -48 -64 -47 Q-31 -46 7 -47 Q30 -48 67 -47 Q71 -47 69 -38 Q69 -35 63 -35 Q25 -36 2 -35 T-65 -35 Q-70 -36 -68 -46Z',v===3?'#a5c6b6':'#eac194')
  trace('M-48 -60 Q-35 -62 -21 -60 M13 -45 q17 -1 28 0 M-42 -45 l11 1',1.8,'#ffe3b1')
  trace('M-51 -41 Q-31 -39 -27 -41 Q-21 -46 -14 -41 T7 -41 M21 -55 q14 -2 28 -1 M-48 -55 q5 -1 13 0',1.4,v===3?'#7c8873':grain)
  oval(-21,-40,3,1.35,null,grain,1.1)
  at(18+17*Math.cos(seed),-40,()=>trace('M0 0 q5 1 11 0 M14 0 l3 -.4',1.3,v===3?'#7c8873':grain))
  for(const d of [-1,1])for(const y of [-57,-42])oval(d*56,y,1.85,1.8,soft)
  if(arch)at(0,-59,()=>emblem(c,badge),.78)
  if(v===3)trace('M-15 -59 Q-10 -53 -5 -59 Q0 -53 5 -59 Q10 -53 15 -59',2,soft)
  if(season==='winter'){
   paint(arch?'M-68 -63 Q-62 -69 -45 -68 Q-32 -72 -25 -70 Q-3 -75 13 -71 Q26 -73 40 -69 Q64 -70 68 -63 Q64 -59 49 -62 Q27 -60 18 -65 Q-1 -63 -17 -66 Q-33 -61 -46 -63 Q-66 -57 -68 -63Z':
    'M-68 -64 Q-65 -69 -47 -68 Q-38 -72 -18 -68 Q-1 -70 12 -68 Q23 -72 39 -69 Q68 -71 68 -64 Q61 -59 46 -62 Q36 -59 15 -63 Q3 -60 -16 -62 Q-29 -59 -41 -62 Q-62 -59 -68 -64Z','#fffef4',1.4,'#84939a')
  }else if(season==='spring'&&v%2===0){
   at(-61,-56,()=>{sprig(c);if(!badge)emblem(c,'花婆婆的院子')},.71,.27)
  }
 })
 paint('M-76 -31 L59 -32 Q64 -32 66 -30 L79 -21 L79 -14 Q79 -10 75 -10 Q26 -11 1 -10 T-64 -10 Q-68 -10 -69 -13 L-76 -23Z',wood)
 paint('M-76 -31 Q-76 -34 -70 -33 Q-36 -32 -9 -33 T60 -33 Q63 -33 67 -30 L79 -21 Q80 -18 74 -19 Q34 -20 16 -19 T-68 -19Z','#f6d5a2')
 trace('M-71 -26 Q-42 -25 -16 -26 T34 -26 L72 -26',1.55,'#9b7154')
 trace('M-54 -15 Q-32 -14 -23 -15 M20 -23 l23 1 M-25 -30 q8 -1 24 0',1.7,'#ffe8be')
 trace('M13 -15 q15 1 21 0 t14 0 M-65 -19 l-5 -9',1.47,grain)
 for(const x of [-66,50]){
  at(x,0,()=>{
   const arm=x<0?'M1 -41 Q12 -44 10 -25':'M1 -41 Q16 -46 17 -25'
   trace(arm,7.5)
   trace(arm,3.6,metal)
   trace(x<0?'M3 -41 q4 -1 6 3':'M5 -42 q6 -1 8 3',1.45,'#dae4bd')
   oval(x<0?10:17,-24,3.1,1.5,metal,INK,1.35)
  })
 }
 if(occupied){c.restore();return}
 if(v===5)at(15,-25,()=>{
  // Leave a little garden trowel and a twist of twine by the beds.
  oval(1,3,22,4.5,'#71463039')
  paint('M-3 -4 Q6 -6 12 -5 Q16 -7 19 -3 Q20 2 13 2 L-3 1Z','#c38454',1.65)
  trace('M6 -4 l6 0',1.45,'#fbe1ae')
  trace('M-5 -2 L1 -2',3.6)
  paint('M-21 -1 Q-16 -9 -7 -8 Q-3 -7 -4 -1 Q-5 7 -14 4Z','#94b7ad',1.8)
  trace('M-17 -2 Q-11 -4 -7 -3',1.6,'#eef2db')
  oval(16,-2,1.12,1.2,soft)
  trace('M19 -2 Q31 -3 28 3 Q26 6 19 -2',1.5,soft)
 },1,.21)
 if(v===2)at(23,-26,()=>{
  paint('M-20 -8 Q-8 -10 0 -7 Q5 -10 17 -8 L21 7 Q8 5 1 8 Q-7 5 -18 7Z','#fff6dd',1.9)
  trace('M0 -7 L1 7 M-15 -4 L-4 -4 M-15 0 L-6 0 M-15 3 L-9 3 M5 3 L15 3',1.45,soft)
  box(5,-5,10,5,1,'#9aa698',null)
 },1,.14)
 if(season==='winter'){
  at(-22,-26,()=>drift(g),1.21,.02,.71)
  at(53,-23,()=>drift(g),.52,-.05,.48)
 }else if(season==='autumn')at(-28,-26,()=>maple(g),.81,.43,.56)
 c.restore()
}
