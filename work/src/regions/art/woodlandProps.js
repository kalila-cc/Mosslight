import {sway} from '../../scenery/breeze.js'
import {towerBell,vane} from './hanging.js'
import {barrelY,tilt,stand,hinge,focusKnob} from '../telescope.js'
import {bridgeRail} from './footbridge.js'
import {spout} from './furniture.js'
import {brush,ink,wood,oak,shade,rope,milk,rust,lagoon,pine,leaf,slate,gold,snow,ice} from './brush.js'

function timber(g,drift){
 const {at,path,trace,line,oval,paint,blade,winter,frost,autumn}=g
 function log(x,y,k,angle,col=wood){
  at(x,y,()=>{
   paint('M-45 -13Q-34 -17 45 -14 Q57 -5 46 14Q1 12 -45 15Z',col,2.17)
   oval(-45,1,11,14,rope,ink,1.92)
   oval(-45,2,7,9,null,shade,1.24)
   trace('M-34 -8Q-9 -11 21 -8 M27 -7l12 -1 M-28 8l16 -1 M0 3q16 4 33 3',1.71,shade)
   trace('M-27 -4l14 -1 M-7 -6h5',1.66,rope)
  },k,angle)
 }
 if(drift){
  paint('M-86 -15Q-43 -13 -26 -26L-41 -43L-35 -49L-19 -33L-11 -42L-6 -39L-10 -28Q31 -20 70 -50L89 -40Q78 -16 25 -12L44 -4L40 1Q-4 -7 -29 -3Q-51 4 -86 -6Z','#cda880')
  trace('M-78 -10 L-35 -15 M-11 -20 Q34 -14 78 -42M-25 -25l-10 -16 M7 -11l24 6',1.63,shade)
  trace('M35 -29l19 -6',2.26,rope)
  if(winter)frost(28,-28,1.17,-.22)
 }else{
  log(4,-26,1.56,-.09)
  paint('M-69 -49Q-61 -60 -44 -55Q-40 -66 -22 -58Q-12 -67 4 -57Q15 -66 25 -57 Q48 -68 54 -56 Q79 -57 76 -40 Q61 -45 56 -37 Q45 -27 32 -41 Q10 -29 -4 -39Q-20 -41 -31 -36Q-51 -42 -57 -37Z',autumn?'#b5ad69':'#9db875',1.62,'#657649')
  for(const i of [-1,1])at(22+i*13,-53,()=>{
   paint('M-5 3Q0 -10 -3 -17H4Q8 2 3 3Z',milk,1.52)
   paint('M-14 -11Q-6 -35 8 -23Q20 -11 13 -10Q1 -8 -14 -11Z',rust,1.74)
   oval(-4,-18,3.36,2.32,milk);oval(6,-15,2.01,1.76,milk)
  },i===1?.72:1,i*.2)
  for(let i=0;i<4;i++)blade(-45+i*8,-47,.64*i-.9,.8)
  if(winter){frost(-27,-55,1.34);frost(41,-55,1.12,-.15)}
 }
}
function trough(g,v){
 const {c,path,line,oval}=g
 // The pivots span a diagonal of the pail. The rear leg and pin are
 // behind the lip, the nearer leg crosses it on the way to the hoop.
 const bail=arc=>{line(arc,ink,5.34);line(arc,wood,2.64)}
 bail('M-3 -70 C15 -73 25 -59 24.8 -44 L24 -32')
 // The stave ends, hoops and rim all follow the same tapered sides.
 const body='M-31 -36L-26 -6 C-25 4 24 5 26 -6L31 -36Z'
 path(body,oak,ink,2)
 c.save();c.clip(new Path2D(body))
 path('M9 -38L8 3H34V-38Z','#995c3c35',null)
 for(const x of [-23,-13,-2,9,21]){
  const k=x/31
  line('M'+x+' -36 L'+(x*.84)+' '+(1-7*k*k),shade,1.31)
 }
 line('M-19 -23l1 7M-16 -22l.5 3M-9 -10l.2 2','#f3cd92',1.64)
 for(const y of [-27,-13]){
  const radius=31+(y+36)*(-5/30)
  const hoop='M'+(-radius)+' '+y+' c3 10 '+(radius*2-4)+' 11 '+radius*2+' 0'
  line(hoop,ink,3.53);line(hoop,'#96775e',1.75)
 }
 c.restore()
 oval(0,-36,31,9.55,rope,ink,2)
 oval(0,-36,26.3,6.18,'#956c47',shade,1.37)
 oval(0,-34.9,25.2,4.96,'#87b9bf')
 line('M-16 -36q4 -.9 9 -.5 M3 -33l7 -.22',milk,1.75)
 bail('M-23.5 -21.9 Q-25 -33 -24.7 -42 C-24.4 -58 -16 -67.8 -3 -70')
 const grip='M-13 -66.3 Q-4 -72.5 7 -69.5'
 line(grip,ink,6.2);line(grip,rope,3.56)
 oval(-23.5,-21.9,3.26,3.3,rope,ink,1.6)
 oval(-23.5,-21.9,1.28,1.32,'#ba8153')
 if(v){
  path('M2 -38 Q15 -39 23 -35 Q26 -33 24 -27 L20 -8 Q12 -6 1 -10L4 -30Q5 -35 2 -38Z',milk,shade,1.61)
  line('M4 -17q8 3 16 2M4 -14q8 3 16 2',slate,1.8)
  line('M9 -31l-1 6','#e4cdb2',1.68)
 }
}
// Keep a little tolerance around both ends of the tilted tube and the
// tripod. A click in the open sky beside the eyepiece belongs to the map.
export function overScope(x,y){
 const u=x*Math.cos(tilt)+(y-barrelY)*Math.sin(tilt)
 const v=(y-barrelY)*Math.cos(tilt)-x*Math.sin(tilt)
 if(Math.hypot(x-focusKnob.x,y-focusKnob.y)<10)return true
 if(u>=-63&&u<=67&&Math.abs(v)<=(u<0?16:24))return true
 return y>=hinge&&y<=7&&Math.abs(x)<=stand*(1-y/hinge)+7
}

export function hillProps(c,type,v,seed,season,hang){
 const g=brush(c,season,seed),{at,oval,line,path,box,paint,trace,r,shadow,plank,blade,bloom,winter,autumn,frost}=g
 if(type==='ropeBridge')return bridgeRail(g,v)
 shadow(0,0,({scope:58,bell:45,vane:32,luggage:66,logs:76,honey:39,hive:57,roaster:88,herbs:60,
  teatray:57,mosslog:94,driftwood:94,fishing:54,cones:36,pail:39,shishi:69}[type]||54),10)
 if(type==='scope'){
  for(const d of [-1,0,1]){
   line('M0 '+hinge+'L'+d*stand+' '+(d?0:-18),ink,8.12)
   line('M0 '+hinge+'L'+d*stand+' '+(d?0:-18),wood,4.45)
  }
  const {x,y}=focusKnob
  const lever='M-43 -53 Q-43 -41 '+x+' '+y
  line(lever,ink,6);line(lever,gold,2.8)
  oval(x,y,5.5,4.8,oak,ink,1.8);oval(x-1.3,y-1.2,1.7,1.3,milk)
  at(0,barrelY,()=>{
   paint('M-53 -8L51 -16 L52 15L-53 9Z',v?lagoon:slate)
   for(const [x,h,color] of [[-52,23,oak],[-27,22,gold],[18,29,gold],[52,37,oak]])box(x-5,-h/2,10,h,2.93,color,ink,1.89)
   line('M-13 -6L9 -7 M28 -9l12 -1',milk,2.26)
   oval(57,0,5,16,'#8cbbc8',ink,2.09)
   oval(0,10,9,9,oak,ink,2.23);oval(0,10,3,3,ink)
  },1,tilt)
  if(winter)frost(31,-102,.84,-.41)
 }else if(type==='bell'){
  for(const d of [-1,1])plank(d*32,-58,118,10.5,1.57+d*.025,wood)
  towerBell(hang,v)
  paint('M-49 -104L-5 -128Q0 -131 5 -128 L49 -105 Q50 -97 42 -96L-44 -97Z',v===1?rust:pine)
  if(winter)frost(0,-126,1)
 }else if(type==='luggage'){
  for(const [x,y,k,col,a] of [[-22,-14,1.16,rust,-.02],[30,0,.98,slate,.04],[-25,2,.78,oak,.051]])at(x,y,()=>{
   line('M-8 -43 Q-10 -58 3 -56 Q13 -57 10 -42',ink,4.78)
   paint('M-32 -4L-33 -39Q-34 -45 -26 -46L25 -46 Q34 -46 33 -37 L32 -5Q33 0 29 0H-26Q-31 0 -32 -4Z',col,2.29)
   for(const dx of [-18,18]){
    box(dx-3,-45,6,45,1,wood,ink,1.55)
    box(dx-5,-28,10,8,1,gold,ink,1.29)
   }
   line('M-32 -24H32',ink,1.88)
   at(0,-14,()=>{
    box(-10,-5,20,12,1.49,milk,shade,1.43)
    line('M-5 -1h8M-5 2h5',shade,1.4)
   },1,-.25)
  },k,a)
 }else if(type==='vane'){
  plank(-1,-76,147,11,1.58,wood)
  oval(0,-157,7,7,gold,ink,2)
  vane(hang)
 }else if(type==='mosslog'||type==='driftwood')timber(g,type==='driftwood')
 else if(type==='honey'){
  paint('M-20 -42Q-43 -6 -18 -1Q19 4 25 -4Q36 -15 22 -42Z','#db903f')
  paint('M-29 -29Q-3 -22 28 -29L29 -11Q-3 -4 -28 -11Z',milk,1.71)
  oval(1,-20,6,6,gold,shade,1.54)
  paint('M-24 -47L-16 -55L18 -55L29 -36Q26 -29 19 -35Q10 -30 3 -34 Q-2 -29 -11 -35Q-26 -29 -30 -36Z',rust)
  trace('M-18 -47Q-5 -43 19 -46',2.84,rope)
  line('M-21 -22l2 6',milk,2.55)
 }else if(type==='hive'){
  for(const d of [-1,1])plank(d*33,-13,26,11,1.58)
  for(let i=0;i<3;i++)plank(1,-27-i*19,89,19,i*.01,i%2?'#ecb967':'#f0cb8e')
  paint('M-55 -74Q-47 -84 -5 -101Q29 -96 55 -78L53 -71L-53 -69Z',pine)
  oval(1,-25,9,7,ink);plank(1,-18,39,6)
  if(winter)frost(0,-99,1.28,.032)
 }else if(type==='logs'){
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)at(-51+i*32+j*15,-13-j*23,()=>{
   paint('M-9 -12L37 -22Q55 -14 44 -1L0 10Z',wood,1.53)
   oval(0,0,14,13,oak,ink,1.74)
   oval(1,0,9,8,rope,shade,1.1)
   oval(1,0,5,4,null,shade,1.14)
   line('M2 -12l-2 5',shade,1.16)
  },.99,.15*r())
  if(winter)frost(-2,-77,1.13)
 }else if(type==='herbs'){
  if(v===1){
   trace('M-33 -32Q-4 -98 34 -31',6.91,shade)
   paint('M-46 -37Q-44 -4 -34 0Q-7 4 39 -2L45 -37Z',oak)
   for(let j=0;j<6;j++)line('M'+(-35+j*14)+' -31l2 28',shade,1.18)
   for(let j=0;j<3;j++)line('M-39 '+(-29+j*10)+'q25 6 78 0',rope,2.12)
   oval(0,-37,46,9,shade,ink,1.53)
   for(const i of [-1,1,0])at(i*23,-32,()=>{
    paint('M-6 -1L-3 -15L5 -14L8 -1Z',milk,1.44)
    paint('M-16 -14 Q0 -40 16 -14Q12 -8 -16 -14Z',i?rust:gold,1.63)
    oval(-3,-20,2.1,2.21,milk)
   },1,i*.39)
  }else{
   for(const s of [-1,1])plank(s*52,-59,118,11,1.53+.08*s)
   plank(0,-105,130,10,-.015,wood)
   // Wraps stay still on the rail. The tied bunches swing at their knots.
   const bunches=[]
   for(let j=0;j<4;j++){
    const x=-39+27*j,y=-103-x*.015
    at(x,y,()=>{
     trace('M-3 -8Q-6 -1 -1 7L2 7L4 -7',2.21,shade)
     oval(0,5,2.47,2.17,rope,ink,1.14)
    })
    bunches.push({x,y,lean:r()*.14-.07,heights:[r(),r(),r()]})
   }
   hang(0,-98,[-65,-4,72,67],(ctx,air)=>{
    const {at,line,blade,bloom}=brush(ctx)
    for(const [j,b] of bunches.entries()){
     const breeze=sway(air,2.52,-j*.42)*.16+sway(air,3.11,j*1.09)*.044
     at(b.x,b.y+103,()=>{
      line('M0 0L-2 17L-9 54M0 0L10 49',shade,1.93)
      for(const i of [-1,0,1]){
       blade(i*4,17,3.14-i*.41,1.62,i?pine:leaf)
       bloom(i*9,48+b.heights[i+1]*6,.71,j%2?milk:'#cbabba')
      }
      line('M-8 18l16 1',rust,3.65)
     },1,b.lean-breeze)
    }
   })
   if(winter)frost(14,-112,1.46)
  }
 }else if(type==='pail')trough(g,v)
 else if(type==='teatray'||type==='fishing'){
  for(const d of [-1,1])plank(d*30,-17,33,9,1.57+d*.1)
  plank(0,-34,87,14,.019,wood)
  if(type==='teatray'){
   paint('M-22 -58Q-35 -74 -40 -68L-31 -47Q-27 -36 -11 -41Q8 -39 8 -52Q6 -68 -7 -68Z',lagoon)
   trace('M3 -62Q24 -67 16 -49L8 -47',3.39,pine)
   oval(-11,-67,11,4,lagoon,ink,1.76);oval(-12,-73,4,3,wood,ink,1.58)
   for(const x of [19,36]){
    paint('M'+(x-7)+' -57q1 28 14 3Z',milk,1.69)
    oval(x,-56,8,2.69,'#d4a458',ink,1.39)
   }
  }else{
   // Lean the rod on the outside of the stool, leaving the seat clear.
   const rod='M31 -5 Q64 -96 101 -159'
   trace(rod,6.18);trace(rod,2.51,oak)
   hang(101,-159,[-26,-3,34,124],(ctx,air)=>{
    const {at,line,oval}=brush(ctx)
    // The line takes the gust first. The float and hook lag behind it.
    const lean=.14*sway(air,2.12,-.31)
    const span=5+112*lean,drop=Math.sqrt(105*105-span*span)
    const bend=12*sway(air,2.73)
    line('M0 0 Q'+(span*.5+bend)+' 51 '+span+' '+drop,shade,1.44)
    at(span,drop,()=>{
     line('M0 8v6q-1 4 -3 1',shade,1.21)
     oval(0,0,4.56,8.34,rust,ink,1.53)
     line('M-3.4 -1h6.8',milk,2.52)
    },1,Math.atan2(bend*2-span,drop))
   },true)
   oval(53,-55,11,11,slate,ink,2.14);oval(53,-55,5,5,milk,shade,1.61)
  }
 }else if(type==='cones'){
  for(let i=0;i<4;i++)at(-21+i*15,-7-r()*13,()=>{
   oval(0,0,9,14,wood,ink,1.81)
   for(let j=-1;j<=1;j++)line('M-7 '+5*j+'q4 7 7 1q4 7 7 -1',shade,1.38)
  },1,r()*1.42)
 }else if(type==='shishi'){
  oval(18,-13,51,18,'#af9279',ink,2.23)
  oval(18,-24,51,15,'#c6b79b',ink,2.17)
  oval(18,-24,36,10,'#8cc0b7',shade,1.83)
  plank(-47,-61,121,14,1.59,'#9ea564')
  at(-46,-106,()=>{
   plank(24,0,96,17,.007,'#c2bf75')
   oval(72,0,6,9,shade,ink,1.83)
   line('M23 -6v13 M54 -7v13',pine,3.15)
   oval(0,0,5,5,wood,ink,1.71)
  },1,spout(v).angle)
  for(const s of [-1,0,1])blade(-49+s*5,-6,s*.46,1.65)
  if(winter)frost(-48,-121,.67)
 }else if(type==='roaster'){
  for(const x of [-56,56])oval(x,-14,14,15,wood,ink,2.06)
  paint('M-72 -64L67 -63L61 -18Q5 -11 -68 -19Z',oak)
  plank(0,-24,141,13,-.011,rust)
  plank(0,-64,156,10,.008,wood)
  at(-4,-75,()=>{
   for(const d of [-1,1])at(d*51,1,()=>{
    line('M0 -3Q17 -6 14 1Q13 6 0 5',ink,5.3)
    line('M0 -3Q17 -6 14 1Q13 6 0 5','#94786a',2.26)
   },d,0,1)
   path('M-55 0C-54 16 -36 22 1 22Q52 22 55 0Z','#756059',ink,2)
   oval(0,0,55,18,'#a1836f',ink,2.15)
   oval(0,0,51,15,'#503f36',ink,1.52)
   c.save()
   c.beginPath();c.ellipse(0,0,51,15,0,0,Math.PI*2);c.clip()
   // The curved front lip hides the last row. Leave room at both ends of each chord.
   for(const [y,n,dx] of [[-7,5,-2],[-.2,7,1],[7,4,-3]]){
    const step=2*Math.sqrt(1-(y/15)**2)*43/n
    for(let i=0;i<n;i++)at(dx+step*(i-(n-1)/2)+(r()-.5)*2.5,y+(r()-.5)*2.8,()=>{
     path('M-6 0Q-6 -3 -1 -6Q0 -7 2 -5Q7 -2 6 2Q5 6 -1 5Q-7 5 -6 0Z',r()<.6?'#b86844':'#cd8350','#543c32',1.37)
     path('M-5 2Q0 1 5 2Q3 5 -1 4Q-4 4 -5 2Z','#ebae70',null)
     line(r()<.4?'M-3 -2l2 -1l2 2l2 -1':'M-3 -2l2 -1',rope,1.29)
    },.81+r()*.2,(r()-.5)*1.33)
   }
   c.restore()
   line('M-36 13Q-19 19 7 18 M24 16l7 -1','#d6b696',1.4)
  },1,.026)
  paint('M-34 -56Q0 -58 26 -52L24 -23Q-6 -21 -35 -23Z',milk,1.8)
  paint('M-4 -51Q-17 -45 -14 -36Q-12 -29 -1 -30Q12 -31 9 -41Q7 -47 -4 -51Z','#a35d3e',1.62)
  path('M-13 -36Q-2 -40 8 -36Q4 -28 -6 -31Q-11 -31 -13 -36',rope,shade,1.05)
  line('M-9 -43l3 -3',milk,1.82)
 }
}
