import {brush,ink,oak,shade,rope,milk,pine,leaf,gold,snow,ice} from './brush.js'
import {tau} from '../../render/pen.js'
import {owlBough} from '../geography.js'

function palm(g,v){
 const {at,oval,line,path,paint,trace,shadow,r,winter,autumn,frost}=g
 const tilt=(v?1:-1)*(.86+r()*.25)
 shadow(-2,1,70,12)
 at(0,0,()=>{
  const y=-139-r()*61
  // Foot and frond bases stay in the same coordinate system even on a
  // leaning trunk. A few exposed roots anchor it to the ground.
  const trunk='M-33 2 Q-15 -4 -16 -22 C-17 -76 -2 -122 21 '+(y-3)+
   ' L39 '+(y+1)+' Q8 -90 15 -21 Q15 -7 31 1 Q21 -1 15 4 L7 -1 L1 7 L-9 0 Q-15 5 -33 2Z'
  paint(trunk,'#d4a776')
  const mask=new Path2D(trunk)
  g.c.save();g.c.clip(mask)
  path('M5 6 Q-9 -81 39 '+y+' L60 -164 L47 16Z','#a87c56a6',null)
  for(let i=0;i<9;i++){
   const z=-(i+.48)*(-y/9)
   line('M-28 '+(z-8)+'q46 17 78 1',shade,1.65)
   if(i%2)line('M-19 '+(z-5)+'q19 7 31 6','#ffe0a0',1.76)
  }
  g.c.restore()
  trace('M-13 -10L-18 -5M-5 -19L-5 -5M5 -8L8 -3',1.74,shade)
  at(29,y,()=>{
   function frond(angle,k,depth,pigment){
    at(0,0,()=>{
     const f='M-3 1 Q15 -47 66 -43Q109 -35 122 11Q97 -4 84 -4L79 -15L76 -4Q57 -11 48 -6L42 -18L37 -5Q18 -8 0 4Z'
     paint(f,pigment,1.92,'#536246')
     path('M1 0Q46 -31 89 -16Q111 -8 120 9 L84 -5 L79 -15L76 -5Q57 -11 48 -6L42 -18L37 -6Q10 -7 1 0Z','#577d5739',null)
     trace('M4 0Q53 -38 103 -10 M55 -19L58 -11 M88 -27L86 -17',1.42,'#61734b')
     trace('M29 -26 Q46 -38 65 -37 M71 -35l8 3',1.89,'#e1e7a6')
     if(winter)frost(56,-41,.68,-.08)
    },k,angle,depth)
   }
   const rear=winter?'#91a99b':autumn?'#b5b579':'#89a779',front=winter?'#b3c5a8':'#aaca86'
   frond(-.72-r()*.61,.72+r()*.38,.93,rear)
   frond(-.023-r()*.43,-.74-r()*.31,.88,front)
   frond(-.41+r()*.38,.73+r()*.41,.97,front)
   frond(.31+r()*.55,-.8-r()*.23,1.02,rear)
   frond(.24+r()*.53,.72+r()*.29,.94,rear)
   frond(-.74-r()*.43,-.71-r()*.27,.93,winter?'#b8c7a7':'#a7c783')
   for(const [x,dy,col] of [[-11,-1,'#ba7b4c'],[12,0,'#ce9565'],[0,14,'#d2a06e']]){
    oval(x,dy,13,14,col,ink,2.08,.2)
    oval(x-4,dy-5,4,2.51,'#ffe099',null,0,-.38)
    line('M'+(x+3)+' '+(dy+7)+'l2 -2',shade,1.84)
   }
  })
  if(winter)frost(-8,3,.7)
 },tilt,0,1)
}
function birch(g,v){
 const {at,oval,paint,path,line,trace,shadow,blade,r,winter,summer,autumn,frost}=g
 shadow(5,1,72,13)
 // The bottom of the fork grows out of the trunk in the same outline.
 const roost=v===owlBough.v
 const fork=roost?' Q-14 -42 -30 -48 C-46 -55 -63 -49 -85 -65 L-99 -75 L-84 -71 Q-67 -63 -57 -64 Q-21 -63 -14 -82':''
 const root='M-29 3Q-14 -4 -15 -27'+fork+' L-12 -133Q-12 -147 -47 -186 L-37 -189Q-25 -177 -12 -169L-17 -228 L-5 -227 L3 -179 L20 -203 L29 -195 L9 -157 L10 -129 Q23 -129 48 -164 L57 -156 Q42 -127 15 -109 Q8 -14 20 -7L31 0L15 2 L7 -2L1 5L-11 0Z'
 paint(root,'#fbf1d5',2.13)
 g.c.save();g.c.clip(new Path2D(root))
 path('M6 -216Q-6 -27 4 10L39 7L58 -202Z','#c7b49977',null)
 for(let j=0;j<13;j++)at((j%2?-13:10)+r()*3,-12-j*12,()=>{
  line('M0 0l'+(j%2?1:-1)*(5+r()*12)+' 1.5',shade,1+r()*2.21)
  if(j%3)line('M-4 -4l6 1',ink,1.24)
 },1,(r()-.5)*.37)
 g.c.restore()
 if(roost){
  at(owlBough.x,owlBough.y,()=>{
   path('M-29 -3Q-9 9 4 8Q33 8 42 25Q42 19 27 16Q10 10 -3 10Q-19 6 -29 -3Z','#c1a17c8f',null)
   trace('M30 0l-3 5 M36 14l-5 -4M-17 1l-1 3M20 3l-2 1',1.65,shade)
   trace('M-32 -6Q-30 -14 -34 -21M-37 -9l-12 1',1.76,shade)
   if(winter){
    frost(24,-5,.43,-.27);frost(-25,-6,.43,.33)
    oval(-34,-22,2.1,3.76,oak,shade,1,-.3)
    oval(-49,-8,3.6,2,oak,shade,1,-.3)
   }else{
    blade(-33,-16,-.56,.86,autumn?'#df965b':leaf)
    blade(-46,-8,-2.1,.83,autumn?'#edbb60':'#a7b970')
    blade(-43,-9,-1.17,.74,autumn?'#edbf76':'#c3d17d')
   }
  })
 }
 if(v===2){
  oval(-2,-82,10,14,'#b79062',ink,1.7,-.08)
  oval(-3,-81,6.68,10.5,'#69513e')
  line('M-7 -66q6 5 11 -1',shade,1.37)
 }
 if(winter)frost(-10,2,.88)
 const kinds=autumn?['#e5a465','#ebbd75','#d99665','#f2d085']:summer?['#94ad78','#b3c487','#9bb683','#adc77f']:['#b1c981','#c6d58e','#b5c688','#c6d995']
 if(winter){
  // Every twig begins inside a fork. Buds and drifts sit on the limb.
  const forks=[[-42,-185,-.58],[53,-161,.43],[-10,-225,-.08],[25,-200,.26],[-21,-171,-.35],[23,-121,.7]]
  for(const [x,y,a] of forks)at(x,y,()=>{
   path('M-3 4Q-6 -21 3 -58Q-1 -24 4 2Z','#f4e3cb',ink,1.68)
   line('M0 -14Q-19 -25 -25 -43 M-17 -33l2 -16M-1 -30Q21 -37 28 -51 M16 -39l3 -17 M0 -49l-11 -17',shade,2)
   for(const [px,py] of [[28,-52],[19,-56],[-24,-43],[-15,-50],[-11,-66]])oval(px,py,2.48,4.08,'#c3a27e',shade,.87,r()-.5)
   if(r()>.34)frost(-12,-30,.57,.68)
   frost(11,-39,.58,-.44)
  },.69+r()*.49,a+r()*.19-.1)
  return
 }
 const circles=[[-47,-182,.87,0],[47,-177,.86,1],[-32,-215,.96,2],[27,-231,.92,3],[8,-173,.9,1]]
 if(v!==2&&!roost)circles.push([v?-18:4,v?-247:-235,.8+r()*.28,v?2:3])
 for(const [x,y,k,index] of circles)at(x+r()*17-8,y+r()*12-8,()=>{
  const col=kinds[index],d='M-40 11Q-58 4 -44 -13Q-46 -29 -28 -29Q-26 -49 -8 -39Q2 -55 19 -39Q36 -42 36 -25 Q57 -18 43 -5Q58 10 41 19Q43 35 25 32Q20 52 4 40Q-14 52 -18 34Q-36 42 -38 23Q-49 22 -40 11Z'
  paint(d,col,1.94,'#73724e')
  path('M-43 2 Q-23 28 -5 18 Q15 32 39 6 Q48 -1 45 -4 Q57 9 41 18 Q42 34 24 31 Q21 52 3 39 Q-11 50 -17 33Q-39 42 -37 21 Q-47 20 -43 2Z','#74874738',null)
  for(let j=0;j<8;j++){
   const px=r()*58-29,py=r()*48-28
   oval(px,py,3.1+r()*2,1.8,j%2?'#f1ecaa':'#73895586',null,0,r()*2-.9)
  }
  trace('M-34 -14q5 7 9 2 M10 23q8 7 12 -1 M22 -23l4 1',1.41,'#788654')
 },k*(.83+r()*.37),r()*.8-.4)
 if(!winter)for(let j=0;j<4;j++)blade(-18+j*11,2,j*.62-1,.47+r()*.51)
}
function bamboo(g,v){
 const {at,line,path,oval,r,frost,shadow,winter,autumn}=g
 shadow(0,0,81,10)
 const cluster=(dir,angle,k)=>{
  at(0,0,()=>{
   line('M1 2Q22 -14 49 -9','#687e52',1.7)
   for(let j=0;j<6;j++)at(j*7+4,-j*2.22+(j>3?3:0),()=>{
    path('M0 0Q-5 -21 3 -41Q10 -17 0 0Z',j%2?autumn?'#b5be78':'#acc269':winter?'#8baf9d':'#84a56c','#58664c',1.12)
    line('M1 -5L2 -23','#637453',1.15)
   },.73+r()*.39,j%2?2.77-r()*.54:.14+r()*.88)
   if(winter)frost(22,-17,.62,-.29)
  },dir*k,angle,k)
 }
 const count=3+v
 for(let i=0;i<count;i++){
  const x=-35+i*70/(count-1)+r()*12,y=i%2?-7:-1,h=150+r()*96,slant=x*.004+(r()-.5)*.11
  at(x,y,()=>{
   const color=i%2?'#9fb773':'#c0c783'
   for(let j=0;j<5;j++){
    const z=-j*h/5,l=-h/5
    at(0,z,()=>{
     path('M-5 2Q-4 -18 -5 '+l+'h10 Q3 -18 5 2Z',color,'#647148',1.64)
     line('M-2 -3l-1 '+(l+11),'#e1e495',1.83)
     line('M-6 1Q0 3 6 0','#536646',2.04)
    })
   }
   for(let j=0;j<3;j++)at(0,-h*(.59+.2*j),()=>cluster((j+i)%2?1:-1,r()*.74-.46,.76+r()*.23))
  },1,slant)
 }
 for(let i=0;i<8;i++)g.blade(-38+i*10,1,r()*1.99-1,.43+r()*.71)
 if(winter)frost(16,0,1.2)
}
function perch(g){
 const {at,oval,line,paint,trace,frost,shadow,winter,autumn,blade,r}=g
 shadow(0,-1,104,14)
 paint('M-54 3Q-18 -17 -22 -69Q-22 -131 -55 -148L-76 -160Q-77 -173 -66 -172L-36 -162Q-44 -192 -31 -214L-15 -215Q-23 -154 10 -148Q36 -153 55 -190L70 -187Q47 -139 30 -133Q60 -122 91 -142L101 -141Q98 -116 28 -103Q2 -76 23 -31Q30 -10 53 -1L23 -4L15 4L5 0L-12 5L-20 -4Z','#b88963',2.43)
 trace('M-28 -7Q-12 -29 -12 -58M8 -62Q7 -23 27 -12 M20 -126 Q48 -119 76 -132 M-21 -179 Q-17 -140 9 -132 M-6 -52Q-3 -88 -12 -109',1.93,shade)
 oval(-2,-84,13,15,'#d7a372',shade,1.6);oval(-1,-85,9,11,'#6d523f')
 for(const [x,y,k] of [[-68,-183,.81],[-29,-233,1.1],[37,-247,.9],[85,-210,.89],[-6,-192,1.11]]){
  at(x,y,()=>{
   paint('M-51 20Q-70 5 -58 -7Q-68 -36 -42 -31Q-44 -55 -19 -45Q-2 -67 13 -48Q46 -57 48 -27Q67 -24 59 -3 Q78 12 48 18 Q46 46 20 37Q3 59 -23 40Q-53 48 -51 20Z',winter?'#88a79b':autumn?'#bdaf70':'#8fb17a',2.12,'#506849')
   for(let i=0;i<6;i++)blade(r()*69-36,r()*50-21,r()*3-1.4,.5+r()*.32)
   if(winter)frost(-1,-31,2.16)
  },k)
 }
 for(let j=0;j<6;j++)blade(73+r()*23,-130-r()*7,r()-.14,.56+r()*.49)
 if(winter)frost(-32,-6,.92)
}
export function botany(c,type,v,seed,season){
 const g=brush(c,season,seed)
 if(type==='palm')return palm(g,v)
 if(type==='birch')return birch(g,v)
 if(type==='bamboo')return bamboo(g,v)
 if(type==='nest')return perch(g)
 const {at,line,shadow,blade,bloom,winter,summer,r,frost}=g
 if(type==='shoots'){
  shadow(1,0,39,6)
  for(const s of [-1,0,1])at(s*18,0,()=>{
   g.paint('M-9 0 Q-16 -19 3 -43Q16 -13 10 -1Z','#e1c484',1.86)
   line('M-9 -22Q-2 -12 8 -9 M8 -26Q0 -13 -8 -7',shade,1.7)
   blade(3,-36,.78,.95);blade(3,-37,-.6,.75,pine)
  },s?.72:1,.28*s)
  if(winter)frost(-5,2,1)
  return
 }
 shadow(2,1,61,9)
 for(let i=-4;i<=4;i++){
  const h=26+r()*25,x=i*13,y=1-r()*7
  line('M'+i*6+' 0Q'+x+' -17 '+x+' '+(-h),pine,2)
  for(const j of [-1,1])blade(x,-h+16,.9*j,1.31,j>0?pine:leaf)
  if(i%2||!winter){
   bloom(x,-h,1.19+r()*.41,v?milk:summer?'#ef8f6e':'#f59988')
   if(!v)line('M'+x+' '+(-h)+'l6 -6',gold,2.1)
  }
  blade(x,y,r()*1.79-.85,1.4)
  if(winter&&i%2)frost(x,y,.7)
 }
}
