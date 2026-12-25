import {pen} from '../../render/pen.js'
import {residentStyle} from '../../actors/residentStyles.js'
import {residentHat} from '../../actors/residentHats.js'
import {spring} from '../geography.js'
import {ink,shade,milk} from './brush.js'

const straw='#dfb479',grain='#956c4d'
function basket(c,g){
 const {oval,path,line,at}=pen(c)
 oval(2,2,44,9,'#66371c32')
 path('M-39 -26Q-45 -39 1 -39 Q43 -39 38 -24 L31 -3 Q16 5 -32 -1Z',straw,ink,2.21)
 oval(.3,-28,38,11.38,'#a16b49',grain,1.84)
 for(let i=-3;i<=3;i++){
  at(i*9.9,-12,()=>line('M-2 -14 L-1 9',grain,1.35),1,.067*i)
 }
 line('M-36 -14Q-14 -7 1 -9 Q24 -8 35 -16 M-34 -8 Q-13 -1 10 -4 Q22 -4 34 -9',grain,1.71)
 line('M-38 -26Q-28 -17 -4 -17 Q28 -17 38 -26',ink,6.38)
 line('M-38 -26Q-28 -17 -4 -17 Q28 -17 38 -26','#f5ca8a',3.48)
 path('M-20 -28Q-12 -36 2 -32 L13 -31Q22 -31 26 -25L24 -6 Q13 -3 6 -5 L7 -22 Q7 -27 -20 -28Z','#fffae9',shade,1.39)
 line('M7 -10 Q14 -8 24 -11','#719793',2.84)
 if(g.winter)g.frost(-19,-36,.61)
}
function stair(c,g,d){
 const {path,line,at}=pen(c)
 at(spring.x+spring.entry*d,spring.bank-24,()=>{
  // Three slightly offset flagstones. The lower two are under the water.
  for(let i=2;i>=0;i--)at(-i*5,-19*i,()=>{
   const k=i===2?'#92c6b7':i===1?'#c1cfb4':'#dbc29d'
   path('M-29 -9 Q-26 -15 -8 -14 L23 -14 Q32 -14 33 -5 L31 9 Q26 14 3 12 L-25 12 Q-30 11 -29 -9Z',i===0?'#ba9d79':'#8cb4a2',i===0?shade:'#649f96',1.92)
   path('M-29 -6 Q-30 -13 -16 -14 L22 -14 Q35 -14 33 -4 Q33 6 23 6 Q10 8 -19 6 Q-29 7 -29 -6Z',k,i===0?shade:'#78aaa1',1.65)
   line('M-17 -9Q-11 -12 3 -10M13 3l7 -1',i?'#e8f6cd':'#f9e6bb',2.1)
   if(i===1)line('M-33 2q21 4 44 1m4 -1l12 -1','#f5fbdc',2.43)
  },1,Math.sin(i*5+d)*.044)
 },d,0,1)
}
function springDetails(c,g){
 const {at,path,line,oval}=pen(c)
 const stone='#a79c82',rim='#736450'
 // A low stone lantern on the near rock, with an open window on both faces.
 at(spring.lampX,spring.lampY,()=>{
  oval(0,35,26,5,'#65402f30')
  path('M-18 34Q-19 30 -10 26L-8 15L-15 13L-15 -12L15 -12L16 13L8 16L10 25Q20 28 17 33Q0 37 -18 34Z',stone,rim,2.1)
  path('M-20 12L-16 8L17 7L21 13Q10 17 -18 16Z','#c0b39b',rim,1.73)
  path('M-11 -8H4V4H-11Z M8 -8L13 -9V2L8 4Z',g.winter?'#ffce8e':'#f7d99f',rim,1.61)
  path('M-25 -9 Q-26 -14 -15 -18 Q-6 -20 -4 -28 L5 -28 Q7 -21 19 -17 Q28 -13 25 -10 Q3 -13 -25 -9Z','#8e977c',rim,2)
  oval(0,-30,6,5.6,'#b3b19a',rim,1.74)
  line('M-12 -15L-5 -19M-5 21L-5 25M-11 30L1 29','#ded5b8',2.22)
  if(g.winter){g.frost(-1,-19,1.07);g.frost(1,-33,.52)}
  else{
   line('M12 -17q8 -3 10 3 M-16 30l6 -2','#99ae73',3.22)
   g.blade(14,35,.73,.73)
  }
 },.92)
 // Split bamboo spout. Its tip and the animated trickle share a centre.
 at(spring.x-193,spring.y-12,()=>{
  path('M-5 -2L-6 -66Q-4 -71 5 -67L6 -4Q5 1 -5 -2Z','#a4a66d',ink,1.86)
  line('M-6 -25Q-1 -23 6 -26 M-6 -39L5 -40',ink,3)
  line('M-2 -21L-2 -9','#e3dc9b',2.4)
  path('M-14 -62L48 -49L47 -35L-15 -49 Q-21 -58 -14 -62Z','#9da46d',ink,1.87)
  line('M-11 -58L36 -48','#ece1a4',2.77)
  line('M-4 -60l4 15M5 -57l-1 13M9 -55l-2 11',shade,3.5)
  line('M-6 -59l4 13M1 -58l-1 12M6 -56l-2 11','#d5ac78',2.5)
  oval(47,-42,5.37,7.16,'#6a6744',ink,1.83,.08)
  if(g.winter)g.frost(18,-57,.81)
 },1)
}

export function springWater(c,t){
 const {at,path,oval,line}=pen(c)
 at(spring.x-146,spring.y-54,()=>{
  const p=Math.sin(t*3.5)
  path('M-2 -1 Q8 -3 11 12 Q13 25 11 54 L5 54 Q8 12 -1 4Z','#c5efe6bd','#77a9a4',1.2)
  line('M1 1Q10 5 9 21M10 25l-.7 13','#ffffeaff',2)
  oval(9,54,10+p,3.81,milk)
  for(let j=0;j<3;j++){
   const u=(t*1.41+j/3)%1
   oval(8+u*(j===1?-15:15),53-Math.sin(u*3.14)*8,2.1-u,2.25-u,milk)
   c.globalAlpha=1-u
   oval(8,54,8+21*u,4+7*u,null,milk,1.64)
   c.globalAlpha=1
  }
 })
}

export function springBank(c,g){
 springDetails(c,g)
 const {at,path,line,oval}=pen(c)
 for(const d of [-1,1]){
  stair(c,g,d)
  at(spring.x+173*d,spring.bank-9,()=>basket(c,g),.94,d*.057,1)
 }
 // A small, separate foot bath keeps paws out of the bathing steps.
 at(spring.x,spring.bank,()=>{
  path('M-71 -12Q-65 -24 -42 -22L50 -22Q73 -22 71 -5L70 11Q67 23 47 22L-50 20Q-70 19 -71 -12Z','#bd885e',ink,2.16)
  path('M-71 -4 Q-72 -22 -53 -22L52 -23Q69 -23 71 -6 Q72 11 47 12L-48 11 Q-68 12 -71 -4Z','#e2b584',ink,2.09)
  path('M-65 -4Q-66 -15 -44 -15L46 -16Q65 -16 64 -5Q64 5 46 5L-43 4Q-62 5 -65 -4Z','#8bccbe',shade,1.91)
  line('M-58 -3Q-47 -7 -39 -4 M20 -8Q34 -10 51 -8 M1 0l9 -1','#ebf8d3',2.1)
  line('M-41 15l19 1M12 17 Q30 15 36 17','#97603e',1.52)
  for(const x of [-57,-19,20,57])oval(x,8,1.4,1.34,'#7d6046')
  if(g.winter)g.frost(-50,-20,.69)
 })
}
function smallHat(g,id){
 const {path,line,oval,c}=g
 if(id==='baker'){
  path('M-24 -24 Q-42 -34 -28 -46 Q-24 -51 -17 -49 Q-9 -63 6 -57 Q11 -56 15 -52 Q34 -56 35 -38 Q36 -28 22 -24 L21 -17 Q-3 -21 -22 -16Z','#fff2d6',ink,2.44)
  line('M-21 -23 Q3 -28 22 -23M-10 -32l-1 -7',shade,1.92)
 }else if(id==='lang'){
  path('M-30 -21Q-26 -48 -4 -48 Q21 -49 29 -22 Q1 -18 -30 -21Z','#fa9864',ink,2.64)
  path('M-11 -23Q23 -29 42 -18 Q39 -13 4 -17Z','#f5784e',ink,2.5)
  line('M-24 -26l10 -5','#fff7de',3.13)
 }else if(id==='book'){
  path('M-25 -17L-24 -33L21 -32Q26 -30 25 -16Z','#88a69a',ink,2.2)
  line('M-18 -22L21 -21',milk,4.2)
  oval(6,-32,7.7,5,null,ink,1.8);oval(-11,-32,7.7,5,null,ink,1.8)
  line('M-4 -32h3',ink,2.21)
 }else{
  const yaw=.49,v={yaw,dx:Math.sin(yaw),front:Math.cos(yaw)}
  const shade=(base,hi)=>{
   const p=c.createLinearGradient(0,-56,5,-26)
   p.addColorStop(0,hi);p.addColorStop(1,base)
   return p
  }
  residentHat(c,id,v,shade,true)
  residentHat(c,id,v,shade)
 }
}
// The coat, footwear and headwear on each side belong to that visitor.
export function foldedClothes(c,a,soak,season){
 const {side,fold}=soak
 if(!fold)return
 const g=pen(c),{path,line,at,oval}=g
 const s=residentStyle(a.id,season)
 at(spring.x+173*side,spring.bank-9,()=>{
  c.globalAlpha*=Math.min(1,fold*2)
  at(-4,-24-13*(1-fold),()=>{
   path('M-25 -8Q-29 -3 -23 3Q0 6 24 1Q30 -1 23 -11Z',s.trouser,ink,1.84)
   path('M-26 -17Q-25 -20 -11 -20L23 -18Q28 -17 26 -5L-13 -3Q-28 -2 -26 -17Z',s.coat,ink,1.98)
   path('M-25 -14Q-13 -11 -4 -11 Q4 -10 5 -4L-13 -3Q-26 -3 -25 -14Z',s.coat,shade,1.24)
   line('M-3 -10L-2 -5 M7 -7l11 -1',s.trim||s.cuff,2.67)
   oval(10,-19,16,3,'#573e313a')
   if(season==='winter')line('M-21 -16Q-5 -15 12 -16',s.cuff,3.07)
   const lift={post:6,master:6,keeper:7,fisher:7,artist:6,chef:1,book:-3}
   at(-4,lift[a.id]??-3,()=>smallHat(g,a.id),.69,-.094,.7)
   if(a.id==='herbal'){
    line('M-15 -15Q-2 -9 7 -14',ink,1.65)
    for(const x of [-10,2])oval(x,-13,5.59,3.78,'#f5e7dbdf',ink,1.42)
    oval(16,-13,3.1,3.05,'#ed8777',ink,1.25)
   }
  },.83+.17*fold,-.024)
  for(const d of [-1,1])at(10*d+10*side,8+d*1.36,()=>{
   oval(.2,.1,10,3,'#68401c38')
   path('M-7 -5Q-6 -17 0 -16Q8 -16 7 -4Q9 3 0 3 Q-9 3 -7 -5Z',s.shoe,ink,1.76)
   oval(.4,-11,4.4,3.43,'#70513b')
   line('M-4 -5l7 .4',milk,1.54)
  },.96,.128*d)
 },1,side*.057)
}

// Steam at the changing step covers the wardrobe swap in both directions.
export function bathSurface(c,t,a,soak,day=1){
 const {at,line,oval,path}=pen(c)
 const {wet,age,side,mist,settle}=soak
 if(mist>.001){
  c.save()
  c.globalAlpha*=mist
  // A cool plume, shaded like the spring rather than a flash of light.
  const color=day<.33?'#afc6cc':day<.68?'#e9dfcb':'#ecf4df'
  for(let i=0;i<7;i++){
   const x=Math.cos(i*13)*17+Math.sin(3.34*age+i)*9
   const y=10-17*i-9*(soak.u-1)
   const r=(i%2?48:56)*(a.id==='lang'?.86:1)
   const puff=c.createRadialGradient(x,y,0,x,y,r)
   puff.addColorStop(0,color+'ff');puff.addColorStop(.52,color+'df');puff.addColorStop(1,color+'00')
   oval(x,y,r,r,puff)
  }
  line('M-20 -47q-7 -6 3 -16q6 -5 1 -11 M23 -51q-5 -7 0 -17','#fffdf5ad',2.53)
  c.restore()
 }
 if(!wet)return
 const w=1-.22*(a.id==='lang')
 at(0,0,()=>{
  c.globalAlpha*=wet
  const q=Math.sin(1.14*age*2.7+side)
  path('M-35 1 Q-19 -1 0 1 Q14 -2 35 .4 Q27 8 0 8Q-31 7 -35 1Z','#65b5adac',null)
  line('M-31 0 Q-27 -2 -13 -.6 Q-2 1.2 6 -.5 M11 -.5 Q24 1.5 32 0','#fffbe1',2.26)
  for(let j=0;j<2;j++){
   const u=(age*.57+j/2)%1
   at(0,1,()=>{
    c.globalAlpha*=1-u
    line('M-27 -2Q-42 8 -11 8M-6 8Q12 10 23 6M30 3 Q38 -2 26 -4','#ffffe9',1.85)
   },1+u*.61,0,.66+.77*u)
  }
  if(settle){
   c.globalAlpha*=settle
   for(const d of [-1,1]){
    const x=d*(36+3*q),u=(t*.47+d*.27+1)%1
    oval(x,1-u*6,1.3,1.45,milk)
    at(d*24,0,()=>line('M0 0 q10 4 17 0','#e9ffe5',1.59))
   }
  }
 },w,0,w)
}
