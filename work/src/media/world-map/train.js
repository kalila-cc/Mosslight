import {rollingStock} from '../../regions/art/railway.js'
import {halfGauge} from '../../regions/track.js'
import {mapFrame,sheetPoint,mapCars,tilt,modelScale,railStart,railEnd} from './railMap.js'
import {pen,INK,random} from '../../render/pen.js'

const chalk='#fff8e4', brass='#efbf6e', soft='#886449', timber='#bc8962'
const pine='#69988b', light='#ffe5a5'

export function station(c,v=0){
 c.save()
 const {at,oval,path,line,box}=pen(c)
 const roof=v?'#d78869':'#81ada0', shade=v?'#af6252':'#588379'
 const paint=(d,f,w=1.35)=>path(d,f,INK,w)
 oval(0,-3,70,5,'#64432926')
 oval(0,-4,59,4,'#614b3030')
 paint('M-60 -9 Q-16 -7 58 -10 L64 -4 Q31 -1 2 -3 Q-48 -1 -63 -4Z','#d4b18a')
 line('M-58 -6 Q-39 -5 -21 -6 M31 -6 l22 -1',chalk,1.25)

 function window(){
  paint('M-11 9 Q-14 -10 -5 -10 C7 -12 12 -9 11 -1 L11 8Z',light,1.3)
  line('M-1 -9 Q0 -2 -1 8 M-11 -2 Q-4 -1 10 -3',soft,1.4)
  line('M-8 -4 l3 -3 M3 5 l4 -5',chalk,2)
  paint('M-13 8 L12 7 Q14 8 12 10 L-12 11Z','#dfb681',1)
 }
 function door(){
  paint('M-13 -7 Q-13 -18 -14 -27 C-15 -43 12 -45 13 -30 L14 -7Z',timber)
  paint('M-10 -7 L-11 -29 C-10 -39 10 -41 10 -29 L11 -7Z',v?'#a85e45':pine,1)
  paint('M-8 -20 Q-10 -34 0 -34 Q9 -34 7 -21Z',light,1.1)
  line('M-1 -33 L0 -21 M-7 -27 L7 -28',soft,1)
  oval(6,-16,1.8,1.7,brass,INK,.85)
  paint('M-15 -8 Q-4 -7 15 -9 L18 -3 Q-1 0 -18 -2Z','#e8c59b')
  line('M-12 -5 L9 -5.5',soft,.85)
 }
 function clock(){
  paint('M-11 1 C-12 -14 10 -16 11 -2 C14 13 -9 16 -11 1Z',brass)
  oval(0,0,8.8,9,chalk,soft,1)
  line('M-4 -3 L0 0 L4 -6',INK,1.8)
  oval(0,0,1.25,1.25,INK)
 }
 if(v){
  // A little mountain stop with an open platform to the left.
  paint('M-15 -9 L-17 -47 L12 -76 L49 -49 L52 -10 Q32 -7 -15 -9Z','#f4cf93')
  line('M-12 -36 l31 -1 M2 -17 l44 -1 M22 -24 h24','#cb9462',1)
  at(4,0,door,.98,-.036)
  at(33,-28,window,.95,.041)
  paint('M-57 -8 L-55 -32 L-64 -41 L-58 -42 L-53 -36 L-43 -46 L-40 -44 L-51 -31 L-52 -8Z',timber)
  paint('M-68 -41 Q-45 -40 -7 -50 L-8 -44 Q-45 -34 -66 -37Z',timber)
  paint('M-69 -41 Q-53 -50 -44 -58 Q-21 -62 1 -62 L-10 -48 Q-42 -40 -69 -41Z',roof)
  line('M-36 -57 l-14 12 M-23 -59 l-11 12',shade,1.4)
  paint('M33 -64 L32 -81 L42 -82 L43 -60Z',timber)
  paint('M29 -84 L44 -85 L45 -80 L30 -79Z','#f1bc87')
  paint('M-23 -42 Q-4 -64 12 -81 Q32 -67 59 -44 L55 -39 Q32 -54 12 -72 Q-6 -52 -19 -37Z',roof,1.6)
  line('M-14 -49 Q-2 -62 10 -77 M20 -72 l12 10','#ffd1a4',1.7)
  at(13,-55,clock,.92,-.08)
 }else{
  paint('M-48 -45 L51 -49 L53 -10 Q18 -8 -49 -9Z','#f9dfa5')
  line('M-46 -30 l22 1 M-7 -15 l54 -1 M26 -36 l20 -1','#d4a776',1)
  path('M-48 -46 L51 -49 L51 -36 Q0 -34 -48 -39Z','#92573634',null)
  at(-28,-26,window,1.05,.045)
  at(35,-24,window,.87,-.05)
  at(6,0,door,1,.036)
  for(const s of [-1,1])at(s*56,-8,()=>{
   paint('M-2 0 L-3 -25 L-13 -36 L-8 -36 L0 -29 L7 -36 L12 -36 L2 -25 L3 0Z',timber,1.2)
  },1,s*.05)
  paint('M-67 -49 Q-15 -44 68 -48 L66 -42 Q9 -38 -65 -44Z',timber)
  paint('M-69 -49 C-55 -54 -53 -70 -38 -73 Q2 -77 40 -70 Q47 -69 51 -61 Q57 -51 69 -48 C35 -46 -27 -44 -69 -49Z',roof)
  path('M37 -70 Q45 -71 52 -58 L66 -49 L42 -48 Q42 -57 37 -70Z',shade,null)
  line('M-39 -71 Q-44 -56 -53 -51 M-24 -72 Q-26 -56 -33 -48 M29 -69 Q31 -55 37 -48',shade,1.4)
  line('M-36 -70 l-5 10 M-21 -71 l-2 9 M32 -68 l3 10','#fff6d89a',1.6)
  paint('M-14 -46 Q-17 -76 5 -83 Q24 -78 25 -46Z','#ffedc4')
  paint('M-19 -59 C-14 -80 -2 -86 6 -86 Q23 -82 29 -59 L24 -57 Q17 -78 5 -80 Q-8 -76 -14 -57Z',roof)
  at(5,-61,clock,1.08,.052)
 }
 at(v?-35:-31,-6,()=>{
  line('M-10 0 V-11 M10 0 V-11',INK,2.3)
  paint('M-13 -14 L13 -12 L12 -8 L-13 -9Z','#db9363',1.1)
  paint('M-14 -7 Q0 -5 14 -6 L14 -3 L-14 -4Z','#edb475',1.2)
  line('M-11 -11 h10',light,.9)
 })
 at(v?-60:49,-5,()=>{
  for(const [x,y,r] of [[-5,-12,-.9],[1,-15,.2],[6,-12,1]])
   oval(x,y,3,6,'#92ac70','#61704e',1,r)
  for(const [x,y] of [[-6,-17],[0,-20],[6,-16]]){
   oval(x,y,2.6,2.5,x?chalk:'#ed927c')
   oval(x,y,1,1,brass)
  }
  paint('M-7 -9 H7 L5 -1 Q0 1 -5 -1Z','#cf8060',1.1)
  box(-8,-10,16,3,1,'#e9ae82',INK,1)
 })
 c.restore()
}

// Lay the sidings and the shared bridge only once. The reverse crossing
// is already painted, so don't double the sleepers at the two turnouts.
export function tracks(c){
 const {at,line,box}=pen(c)
 const strip=side=>{
  let d=''
  for(let s=railStart;s<railEnd;s+=8){
   const p=sheetPoint(s,side)
   d+=(d?'L':'M')+p.x+' '+p.y
  }
  return d
 }
 const rim=strip(74)
 const inner=[]
 for(let s=railEnd;s>=railStart;s-=8){
  const p=sheetPoint(s,-74)
  inner.push(p.x+' '+p.y)
 }
 pen(c).path(rim+'L'+inner.join('L')+'Z','#cfb58e','#927852',1.33)
 const rng=random(345)
 for(let s=railStart+14;s<railEnd;s+=35+rng()*7){
  const p=mapFrame(s)
  at(p.x*modelScale,p.z*modelScale*tilt,()=>{
   c.scale(modelScale,modelScale*tilt)
   c.rotate(Math.atan2(p.tz,p.tx)+(rng()-.5)*.1)
   box(-11,-60,22,120,4,'#a17f61','#805f4b',5.3)
   line('M-4 -49 l2 86','#dbb994',4.5)
  })
 }
 for(const side of [-halfGauge,halfGauge]){
  const d=strip(side)
  line(d,'#574f40',2.66);line(d,'#f7d8ad',1.04)
 }
}

function steam({c,oval},head,t,speed){
 const stack=head.point(60,158)
 for(let i=0;i<8;i++){
  const f=(t*.405+i/8)%1,d=244*Math.sqrt(speed)*f
  const past=mapFrame(head.s+60-d)
  const x=past.x+14*Math.sin(7*f)
  const y=Math.min(past.z*tilt-158-271*f,stack.y-143*f)
  c.save();c.globalAlpha=.91*(1-f)**1.06
  oval(x,y,25+f*54,24+f*55,'#fffae5','#e8dccf',3.2)
  oval(x+19,y-16,14+f*38,13+f*38,'#fffbea')
  c.restore()
 }
}
export function littleTrain(c,head,t,sky){
 // Keep the actual vehicle, wheel contacts and depth order at atlas
 // scale. A slightly heavier outline reads like the station icon.
 c.save()
 c.scale(modelScale,modelScale)
 const g=pen(c)
 const path=g.path
 g.path=(d,f,s,w=2.35)=>path(d,f,s,w*2.35)
 const cars=mapCars(head.s)
 const stock=rollingStock(g,cars,sky,head.speed*.46,(g,o)=>steam(g,o,t,head.speed))
 for(const car of stock)car.paint()
 c.restore()
}
