import {island} from './layout.js'
import {nib} from '../../render/nib.js'
import {pen,INK} from '../../render/pen.js'

const cream='#fff7df',soft='#85694f',wood='#bf8960',gold='#f2c879',red='#c96550'
function brushes(c){
 const p=pen(c)
 return {...p,paint:(d,f)=>p.path(d,f,INK,1.35),trace:(d,s=soft,w=.95)=>p.line(d,s,w)}
}

function port(p,x,y,r){
 const {oval,trace}=p
 oval(x,y,r,r,cream,INK,1.2)
 oval(x,y,r-2,r-2,'#83a7a5',soft,1)
 trace('M'+(x-r+3)+' '+y+'h'+(2*r-6)+' M'+x+' '+(y-r+3)+'v'+(2*r-6),cream,1.1)
}

// Local origin at the break in the rim. The two cheeks of the cut turn
// towards the viewer so the stair enters the headland, not its vertical face.
export function headland(c){
 const {at,path,oval}=pen(c)
 const {paint,trace}=nib(c,'#907351',1.36,1.1)
 at(...island.rim,()=>{
  path('M-140 31 Q-106 49 -68 41 Q-30 52 -7 43 L22 45 Q74 34 115 12 L108 -9 L-120 -3Z','#94945145',null)
  path('M-143 10 Q-134 -25 -96 -35 L-52 -40 L-27 -49 Q13 -47 39 -77 Q60 -84 99 -64 Q113 -58 118 -33 L111 -8 Q80 11 30 14 L-90 21Z','#c1d59b',null)
  paint('M-143 10 Q-118 16 -91 10 Q-65 2 -50 7 Q-26 10 -14 -1 Q-13 14 -3 38 Q-24 45 -53 39 Q-70 42 -85 38 Q-132 44 -139 29Z','#c7ac82')
  paint('M4 -4 Q42 -4 84 -19 Q103 -25 118 -33 Q116 -8 108 3 C87 9 83 23 54 22 Q51 33 25 38 Q8 28 4 -4Z','#c5a880')
  path('M-16 2 Q-25 12 -28 25 L-39 36 Q-20 42 -4 37Z M9 0 L25 36 Q38 33 45 19 L25 16 L21 -2Z','#ae8b657d',null)
  trace('M-130 15 l1 12 M-115 15 q-5 10 -4 21 M-62 11 l-3 9 M-22 6 q-3 5 -2 13 M22 0 l3 13 M52 -6 l-1 18 M96 -19 l-4 15',1.35,'#997654')
  trace('M-100 15 l-2 6 M-35 12 l-2 7 M35 4 l2 6 M63 -7 l-2 9 M104 -17 l-2 6',2.85,'#f1d29a')
  // Uneven lips of turf and the two short, sloping banks beside the steps.
  trace('M-139 8 Q-118 14 -94 8 M-68 3 Q-30 11 -16 -3 M6 -6 Q48 -7 70 -16 M81 -20 Q99 -26 115 -34',3.9,'#dfebaa')
  paint('M-15 -1 Q-25 27 -11 40 Q-8 44 5 46 L-2 18Z','#b4c784',1.15,'#8f9e62')
  paint('M4 -6 Q11 -2 13 9 C19 26 36 20 38 34 Q40 42 26 46 L16 32Z','#aabe73',1.16,'#86985e')
  trace('M-18 16 l-1 4 M-15 28 q0 5 4 8 M14 19 q2 5 7 6 M33 31 l2 4',2,'#dfe59e')
  oval(12,46,20,3,'#81834c47')
 })
}

export function capeSteps(c){
 const {at,path,oval}=pen(c)
 const {paint,trace}=nib(c,'#886747',1.14,.85)
 at(...island.rim,()=>{
  // Each row is the back edge of a tread, measured between the two banks.
  // Its front edge drops vertically before the next tread begins.
  const rows=[[-14,-3,4,-5],[-13,2,6,.6],[-11,8,8,6],[-10,14,11,12],
   [-8,21,16,18],[-5.5,28,20,25],[-2.7,36,24,33],[-1,45,28,41]]
  path('M-17 -1 C-17 17 -9 31 -5 45 Q10 53 30 43 L5 -3Z','#75553748',null)
  for(let i=0;i<rows.length-1;i++){
   const [l,a,r,b]=rows[i],[L,A,R,B]=rows[i+1]
   const h=2.25+i*.18,m=(L+R)/2,y=(A+B)/2-h
   const lip='Q'+(m-3)+' '+(y+Math.sin(i*3.7)*1.4)+' '+R+' '+(B-h)
   paint('M'+L+' '+(A-h)+' '+lip+' l-.2 '+h+' Q'+(m+2)+' '+(y+h+.65)+' '+L+' '+A+'Z',i%2?'#bb9467':'#c89e70')
   paint('M'+l+' '+a+' L'+L+' '+(A-h)+' '+lip+' L'+r+' '+b+'Z',i%3?'#f1d5a1':'#f7e2b6',1,'#997a58')
   if(i%2===0)trace('M'+(L+2)+' '+(A-h-1.4)+' l6 -.7',1.4,'#fff4cd')
  }
  for(const [x,y,k] of [[-15,16,.74],[-10,33,1.05],[-6,41,.66],[19,15,.7],[29,38,.87],[33,33,.62]]){
   at(x,y,()=>{
    paint('M-4 1 Q-5 -2 -1 -4 Q3 -4 5 1 Q3 4 -4 1Z','#d7c39a',1.05)
    trace('M-2 -1 l2 -1',1.3,'#fff1c5')
   },k)
  }
  trace('M-14 36 l-4 -4 M-14 36 q-1 -5 1 -7 M26 34 l-1 -5 M27 34 l4 -6',1.5,'#799353')
  oval(5,48,2,1.2,'#c8ae71')
  oval(21,46,2.6,1.15,'#dfc796')
 })
}

export function lighthouse(c){
 c.save()
 const p=brushes(c),{oval,box,paint,path,trace,glow}=p
 oval(5,-4,46,4,'#79513130')
 paint('M3 -8V-39L41 -36L49 -29V-7Q28 -5 3 -8Z','#efd5a5')
 box(33,-50,8,17,1,'#d8aa82',INK,1.3)
 box(31,-51,12,4,1,cream,INK,1.3)
 paint('M3 -48Q19 -48 37 -44Q43 -35 54 -29Q53 -26 49 -26L6 -30Z',red)
 trace('M30 -42L41 -31M21 -42L30 -33','#eea374',1.5)
 box(28,-24,14,12,2,'#ffe498',soft,1.2)
 trace('M35 -24v12M28 -18h14M26 -11h18',soft,1.3)
 c.transform(1,0,.055,1,0,0)
 paint('M-37 -8C-30 -32 -24 -72 -23 -100L4 -99Q4 -56 18 -8Q-5 2 -37 -8Z',cream)
 path('M-6 -98H4Q6 -50 17 -9Q10 -6 0 -6Q-7 -57 -6 -98','#e5cfaf',null)
 paint('M-26 -72Q-12 -64 6 -68L9 -48Q-10 -43 -29 -51Z',red)
 path('M-6 -66L6 -67L8 -49L-4 -47Z','#aa5246',null)
 trace('M-22 -66L-24 -53','#f19a78',2)
 port(p,-12,-81,6.8)
 paint('M-14 -29Q-16 -42 -10 -41Q-5 -41 -6 -29Z','#78958e')
 trace('M-12 -37v3',cream)
 trace('M-25 -41h5m-3 4h3M-29 -16h5M1 -25h6m-4 4h3M-21 -75h4','#d8b693',1.6)
 paint('M-38 -10Q-11 -4 18 -10L20 -5Q-9 2 -40 -5Z','#bca890')
 paint('M-19 -5V-16C-19 -27 -3 -27 -3 -16V-5Z','#68938d')
 trace('M-14 -20v14M-8 -20v14','#497471')
 oval(-7,-12,1.5,1.5,gold,soft,.8)
 box(-22,-5,22,4,1.7,'#e0c6a0',INK,1.2)
 c.translate(-10,-99)
 c.rotate(-.048)
 c.translate(10,99)
 paint('M-31 -104L11 -104L5 -94Q-10 -90 -25 -94Z','#a88064')
 box(-23,-127,26,24,3,'#ffcf68',INK,1.35)
 glow(-10,-115,18,'#fffacb')
 oval(-10,-115,4,7,'#fffbd5')
 trace('M-17 -124v19M-3 -124v19',INK,1.5)
 trace('M-10 -141v9',INK,1.6)
 oval(-10,-141,2.3,2.3,gold,INK,1.1)
 paint('M-29 -125Q-20 -128 -18 -134Q-9 -144 -2 -133Q0 -128 9 -126Q-3 -120 -29 -125Z',red)
 trace('M-20 -129q3 -5 8 -6','#ffb78a',2)
 for(let x=-31;x<=11;x+=7)trace('M'+x+' -112v10',INK,1.25)
 trace('M-32 -112Q-10 -109 12 -112',INK,1.5)
 paint('M-34 -105Q-10 -102 14 -105L13 -100Q-9 -96 -33 -100Z','#987359')
 c.restore()
}

export function palm(c,v=0){
 c.save()
 const {at,paint,oval,trace,path}=brushes(c)
 if(v===1)c.transform(-.9,0,-.097,.95,0,0)
 if(v===2)c.transform(.86,0,-.18,.77,0,0)
 oval(1,-1,14.5,3.6,'#79523636')
 paint('M-6 -3Q6 -29 -13 -63L-7 -65Q12 -36 6 -3Q2 0 -6 -3Z','#deb989')
 path('M-6 -63Q11 -36 5 -4L1 -3Q9 -32 -6 -63','#b58961',null)
 trace('M-8 0 q-2 -4 -6 -5 M-7 1 l-1 -7 M6 0 q2 -3 5 -3','#799257',1.55)
 trace('M-2 -12q4 2 8 0M0 -23q3 2 7 0M-1 -33q4 1 7 -1M-3 -43q3 1 6 -2M-7 -53q3 1 6 -2')
 c.translate(-10,-62)
 c.rotate(v===1 ? 0.32:v===2?-.27:-.08)
 c.translate(10,62)
 function frond(angle,k,color){
  at(-10,-62,()=>{
   paint('M0 0C7 -19 29 -18 36 3Q29 -1 25 0L21 -5L22 0Q17 -1 13 1L12 -3L10 2Q4 2 0 0Z',color)
   trace('M3 -2Q16 -13 29 -3','#78865f')
   trace('M11 -9q4 -3 9 -2','#f4efb6',1.4)
  },k,angle,Math.abs(k))
 }
 frond(v===2 ? 0.95:.66,-.76,'#a4bb89')
 if(v!==1)frond(-.65,1,'#c6d69c')
 frond(v===1?-.45:-.16,v===2?-1.08:-.82,'#bdd397')
 frond(v===2 ? 0.35:.12,v===1?1.05:1.31,'#b2c993')
 frond(v===1 ? 0.71:1.03,.95,'#88ae86')
 if(v!==2)frond(-1,-.82,'#97b988')
 for(const [x,y] of [[-15,-61],[-5,-61],[-10,-56]]){
  oval(x,y,4.6,5,wood,INK,1.15)
  oval(x-1,y-2,1.6,1,'#f7d59a')
 }
 c.restore()
}

export function hut(c,v=0){
 c.save()
 const p=brushes(c),{paint,oval,box,trace}=p
 oval(0,-4,52,4,'#78543430')
 if(v){
  shellShop(p)
  c.restore()
  return
 }
 const roof='#7fa5b1',edge='#547989',light='#b3d4d4'
 c.transform(1,-.025,.06,1,0,0)
 paint('M-45 -9L-44 -44L-16 -75L43 -42L44 -10Q4 -4 -45 -9Z','#e9c792')
 paint('M-45 -8L-42 -44L-16 -76L12 -41L11 -6Q-17 -5 -45 -8Z',cream)
 trace('M-44 -32h54M-44 -24h55M-44 -16h55M14 -18h29M14 -27h29','#d6ac7d',.85)
 paint('M-17 -77Q6 -72 26 -75Q33 -53 55 -43Q57 -36 46 -36Q30 -33 13 -38Z',roof)
 trace('M-5 -71Q2 -52 23 -40M15 -71Q21 -53 43 -41',edge,1.3)
 trace('M-4 -66q12 3 21 1M27 -48l6 5M8 -51q9 2 14 1',light,1.8)
 paint('M-51 -39Q-29 -53 -21 -74Q-17 -84 -10 -75Q2 -52 21 -40Q20 -32 13 -36Q-7 -49 -16 -67Q-23 -49 -45 -34Q-51 -32 -51 -39Z',edge)
 trace('M-47 -38Q-26 -54 -18 -74Q-16 -79 -14 -75Q-1 -53 16 -40',light,2)
 trace('M-43 -36l-1 27M10 -38v30M43 -36v24M-44 -9L9 -7L43 -10',soft,2.5)
 box(17,-31,20,16,3,'#ffeaac',INK,1.3)
 trace('M27 -31v16M17 -23h20M15 -14h24',soft,1.6)
 trace('M20 -28v2M30 -28v2',cream,1.6)
 paint('M-26 -6V-25C-26 -39 -7 -39 -7 -25V-6Z',wood)
 trace('M-22 -30v22M-17 -33v25M-12 -31v23')
 oval(-11,-17,1.6,1.6,gold,INK,.85)
 box(-29,-7,25,5,2,'#d8b894',INK,1.25)
 port(p,-16,-48,8)
 oval(-37,-19,8,8,cream,INK,1.25)
 trace('M-37 -24.6v.1M-37 -13.5v.1M-42.5 -19v.1M-31.5 -19v.1',red,4.3)
 oval(-37,-19,3.3,3.3,'#d1ae81',soft,1)
 trace('M-16 -78l-2 -7',INK,1.3)
 paint('M-18 -85Q-25 -89 -35 -81Q-25 -84 -17 -79Z',red)
 c.restore()
}


function shellShop(p){
 const {paint,oval,trace,box}=p
 paint('M-43 -12Q-46 -30 -41 -48L37 -45Q43 -26 40 -9Q-2 -2 -43 -12Z',cream)
 paint('M-43 -12L-41 -45L-18 -42Q-22 -21 -18 -8Z','#e6bc90')
 trace('M-41 -13Q-10 -4 39 -10',soft,2)
 paint('M-35 -51L-37 -72L-26 -74L-23 -52Z','#c98863')
 paint('M-40 -76L-24 -78L-23 -72L-39 -70Z',cream)
 paint('M-52 -38C-39 -46 -42 -65 -18 -69C-8 -70 1 -74 13 -74C36 -75 38 -49 51 -41Q55 -33 42 -34Q35 -31 29 -39Q20 -33 14 -43Q4 -36 -5 -43Q-10 -35 -19 -39Q-28 -32 -37 -36Q-51 -30 -52 -38Z','#e39573')
 trace('M-37 -36Q-25 -42 -24 -57M-19 -39Q-16 -61 1 -70M-5 -43Q-4 -59 5 -66M14 -43Q17 -55 13 -69M29 -39Q30 -52 23 -60','#b56951',1.3)
 trace('M-33 -55Q-27 -65 -15 -65M-8 -54Q-6 -61 1 -66M19 -68Q25 -66 28 -60','#ffd4a2',2.3)
 paint('M4 -44C-10 -52 -5 -60 1 -59Q3 -64 8 -62Q13 -69 18 -61Q25 -62 25 -56Q34 -51 16 -43Z','#ffe6bd')
 trace('M7 -46l-5 -11M10 -46l2 -14M14 -46l7 -10','#c18260',1.2)
 oval(10,-43,5,3,cream,soft,1)
 paint('M-2 -7C-5 -25 -1 -35 9 -35Q24 -36 21 -8Z','#82afa5')
 trace('M8 -33Q6 -18 9 -9M15 -31L16 -18')
 oval(3,-18,1.8,1.8,gold,INK,.9)
 box(-5,-8,30,6,2,'#dbb493',INK,1.2)
 port(p,-30,-24,8)
 port(p,31,-21,6)
}
