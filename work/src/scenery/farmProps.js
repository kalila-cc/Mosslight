import {pennant,bunting} from './bunting.js'
import {breeze} from './breeze.js'
import {pen,canvas,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {rackGrip,enamelCan} from '../render/watering.js'

const ink='#534438',soft='#86634a',cream='#fff7df',birch='#e5ba88',oak='#bd8762',leaf='#66744d',mint='#8eb9ab',gold='#efb654'
function brush(c){
 return {...pen(c),...nib(c,ink,2.05)}
}
function bloom({at,oval},x,y,f,k=1){
 at(x,y,()=>{
  for(let i=0;i<5;i++)at(0,0,()=>oval(0,-4,3.25,4,f),1,i*tau/5)
  oval(0,0,2.7,2.7,gold,'#aa7342',1)
 },k)
}
function flowerBox(g,side,season){
 const {paint,oval,at,line}=g
 paint('M-24 -6 Q-31 -22 -16 -19 Q-8 -30 2 -19 Q15 -28 18 -18 Q31 -19 24 -5Z','#9dae70',1.6,leaf)
 const flowers=side<0?[[-19,-16,.67],[-8,-23,1],[3,-16,.72],[15,-18,.8]]:
  [[-14,-16,.81],[5,-17,.61],[17,-23,.89]]
 const petal=season==='autumn'?'#f5b24d':season==='summer'?'#f48b72':'#f79b82'
 if(season!=='winter')flowers.forEach(([x,y,k],i)=>bloom(g,x,y,i%2?petal:cream,k))
 paint('M-25 -8 L-22 6 Q0 9 21 6 L25 -8Z','#d88e69',1.7)
 paint('M-26 -6 Q-29 -10 -25 -12 L26 -12 Q29 -11 26 -5 Q2 -3 -26 -6Z','#efb48b',1.65)
 line('M-16 -1 l1 4 M-11 0 v2',cream,1.4)
 if(season==='winter')return
 if(side>0){
  line('M-18 -10 Q-32 -7 -25 3 Q-21 7 -26 13',leaf,1.55)
  oval(-28,-4,6,3.7,'#b8c682',leaf,1.3,-.42)
  oval(-22,3,4,6,'#98b475',leaf,1.3,.45)
  oval(-26,11,3.8,5.7,'#98b475',leaf,1.3,-.37)
  return
 }
 for(let s of [-1,1])at(s*20,-10,()=>{
  oval(2,0,8,3.6,'#b8c682',leaf,1.3,-.56)
  oval(0,5,4,7,'#98b475',leaf,1.3,.31)
 },s,0,1)
}
function mill(g,season,hang){
 const {paint,trace,at,box,line,oval}=g
 // Stucco, stone footing and a curved belt course
 paint('M-62 -211 L62 -211 L103 -20 Q104 -2 0 -3 Q-103 -4 -102 -20Z','#fff1cf')
 paint('M34 -207 L61 -206 L101 -18 Q91 -11 55 -8 Q64 -71 34 -207','#edd8b4',0)
 paint('M-68 -175 Q14 -148 70 -176 L64 -206 L-61 -206Z','#ca946b48',0)
 paint('M-99 -38 Q0 -12 99 -38 L103 -18 C100 3 -99 3 -103 -18Z','#d6ba99')
 trace('M-101 -27 Q-5 -6 101 -27 M-81 -32 l-2 9 M-58 -20 l-1 12 M65 -30 l1 9 M89 -24 l2 10',1.36,'#997557')
 for(let [x,y] of [[-45,-145],[22,-125],[62,-49],[-81,-53],[-8,-95]]){
  box(x,y,15,6,2,'#e9b48b',null)
  box(x+10,y-8,10,5,2,'#e6bf96',null)
 }
 paint('M-79 -129 Q4 -111 79 -129 L81 -119 Q0 -99 -81 -120Z',birch,1.8)
 trace('M-74 -125 Q-22 -115 10 -117',1.8,cream)
 // Arched door, round light and doorstep
 paint('M-33 -4 L-33 -45 C-34 -96 34 -95 34 -45 L34 -4Z',oak)
 paint('M-26 -4 L-26 -45 C-27 -85 27 -85 27 -45 L27 -4Z',mint,1.7)
 trace('M-15 -63 V-5 M-3 -70 V-5 M10 -66 V-6 M20 -60 V-6',1.4,'#638e84')
 oval(0,-49,15,15,birch,ink,1.74)
 oval(0,-49,11,11,'#ffdf94',soft,1.35)
 line('M0 -60 v22 M-11 -49 h22',soft,1.75)
 oval(17,-24,4,4,gold,ink,1.6)
 box(-39,-7,79,11,5,'#ecd1aa',ink,1.9)
 line('M-32 -3 H27',cream,2)
 for(let s of [-1,1])at(s*60,-58,()=>{
  box(-19,-44,38,42,12,oak,ink,1.86)
  box(-14,-39,28,34,9,'#ffe5a3',soft,1.55)
  line('M0 -40 V-9 M-15 -24 H15',soft,2)
  line('M-9 -32 l4 -4 M5 -29 l4 -4',cream,2.2)
  flowerBox(g,s,season)
 })
 oval(0,-151,15,15,birch,ink,1.8)
 oval(0,-151,10,10,'#8aa8ab',soft,1.5)
 line('M0 -161 v20 M-10 -151 h20',soft,1.6)
 // Swallowtail pennant and overlapping clay tiles
 line('M0 -270 v-39',ink,4)
 pennant(hang,1,-297.5,54,21,mint,true)
 oval(0,-311,5,5,gold,ink,1.8)
 for(let j=0;j<3;j++){
  const w=[89,69,44][j],y=[-188,-218,-248][j],n=[11,9,7][j]
  let d='M'+(-w)+' '+y+' Q-12 '+(y-43)+' -8 -281 Q0 -291 8 -281 Q15 '+(y-42)+' '+w+' '+y
  for(let i=1;i<=n;i++){
   let x=w*(1-2*i/n),z=y+10*(1-(x/w)**2)
   d+=' Q'+(x+w/n)+' '+(z+12)+' '+x+' '+z
  }
  paint(d,['#cf7859','#e98e66','#f3a575'][j])
  for(let i=1;i<n;i++){
   let x=w*(1-2*i/n),z=y+10*(1-(x/w)**2)
   trace('M'+x+' '+z+' q'+(-x*.18)+' -14 '+(-x*.35)+' -31',1.33,'#a45840')
  }
  trace('M'+(-w*.68)+' '+(y-3)+' l6 -6 m4 -5 l2 -2',2.5,'#ffd1a3')
 }
 oval(0,-283,10,6,gold,ink,1.9)
 // Flour sacks
 for(let [x,y,k,a] of [[99,-10,1,.13],[79,-1,.75,-.17]])at(x,y,()=>{
  paint('M-9 -41 L-16 -54 Q-7 -58 -1 -53 Q6 -59 14 -55 L9 -41 C31 -19 25 1 5 0 C-33 3 -26 -24 -9 -41Z','#f4dca8',2)
  line('M-11 -42 Q1 -39 11 -42',soft,4)
  line('M0 -8 V-30',soft,1.65)
  for(let i=0;i<3;i++)for(let s of [-1,1])oval(s*4,-15-6*i,5,2.5,'#d89a52',null,0,-s*.66)
 },k,a)
}

let rotor
function buildRotor(){
 const im=canvas(648,648),c=im.getContext('2d')
 c.translate(324,324);c.scale(2,2)
 const {at,paint,line,oval}=brush(c)
 for(let i=0;i<4;i++)at(0,0,()=>{
  paint('M-4 -45 Q16 -43 29 -52 Q24 -96 34 -148 Q18 -154 -4 -150Z','#fff5d4')
  line('M17 -51 Q13 -95 20 -148','#c99c6f',1.64)
  for(let j=0;j<5;j++){
   let y=-50-23*j
   line('M0 '+y+' q15 3 '+[29,28,28,30,33][j]+' -2',soft,3.4)
   line('M0 '+y+' q15 3 '+[29,28,28,30,33][j]+' -2',birch,1.55)
  }
  paint('M-6 0 L-5 -151 Q-1 -156 4 -152 L6 0Z',birch)
  line('M-2 -146 V-67',cream,1.5)
 },1,i*tau/4)
 oval(0,0,18,18,oak,ink,2)
 oval(0,0,12,12,gold,ink,1.9)
 oval(0,0,5,5,cream,soft,1.6)
 return im
}
export function sailPose(t,sky,o){
 if(!rotor)rotor=buildRotor()
 const turn=o?.rotation??breeze(t,sky,o?.x,o?.y).turn
 return {im:rotor,angle:.72+turn*.27}
}
export function millSails(c,t,sky,o){
 const {angle}=sailPose(t,sky,o)
 c.save()
 c.translate(0,-207)
 c.rotate(angle)
 c.drawImage(rotor,-162,-162,324,324)
 c.restore()
}

function stall(g,season,hang){
 const {paint,trace,line,oval,at}=g
 // The right gable and the ends of the counter show a little of the side.
 paint('M-78 -120 L-67 -119 L-69 -4 Q-74 0 -81 -4Z',oak)
 paint('M66 -117 L76 -118 L79 -8 Q74 -5 68 -8Z',oak)
 trace('M-74 -94 L-76 -56 M70 -91 L72 -69',2.1,birch)
 paint('M-80 -52 L79 -55 L88 -44 L79 -19 L-83 -14Z','#96654b')
 paint('M-86 -24 Q-43 -22 9 -25 L86 -29 L88 -18 Q40 -12 16 -14 L13 -12 L-84 -10 Q-88 -11 -86 -24Z',birch)
 trace('M-78 -20 q21 2 30 0 M-46 -16 l13 -1 M29 -20 q17 -2 31 -2',1.2,soft)
 oval(65,-21,5,2,oak,soft,1.1,-.13)
 // A loose string of flags hangs behind the produce.
 line('M-72 -103 Q-13 -74 71 -102',soft,1.7)
 const paper=[gold,cream,'#e99374',cream,gold].map((fill,i)=>{
  const t=(i+1)/6,u=1-t,k=[1.03,.82,.9,.98,.8][i]
  const x=-72*u*u-26*u*t+71*t*t,y=-103*u*u-148*u*t-102*t*t
  const angle=Math.atan2(29*u-28*t,59*u+84*t)
  return {x,y,angle,fill,cut:.62,sx:k*.71,sy:k*.58,tip:-1}
 })
 bunting(hang,paper,true)
 // A shallow tomato flat, a deeper carrot crate and a willow bowl.
 at(-55,-42,()=>{
  paint('M-27 -17 L24 -20 L28 14 L-27 17Z','#a16d50',1.7)
  for(const [x,y,k,a,f] of [[-8,-24,.96,-.07,'#f49753'],[9,-20,1.1,.35,'#df624f'],[-20,-15,.92,-.37,'#df624f'],[-5,-8,1.1,-.14,'#ea6d51'],[16,-6,.93,.26,'#f39157'],[-21,-2,.85,-.5,'#e8755e']]){
   at(x,y,()=>{
    oval(0,0,11,10,f,ink,1.45)
    paint('M-7 -7 L-3 -10 L-5 -14 L0 -11 L5 -14 L4 -10 L8 -8 L1 -8 L0 -5Z','#86a05b',1.15,leaf)
    oval(-5,-2,2,2.5,cream)
   },k,a)
  }
  paint('M-30 2 Q-7 -1 9 1 L28 -1 L27 16 L-27 16Z','#edbb86',1.8)
  trace('M-24 7 L-13 5 M7 12 L19 11',1.4,oak)
  for(const x of [-23,21])oval(x,9,1.6,1.6,soft)
 },1,-.054)
 at(54,-44,()=>{
  oval(0,-2,31,14,oak,ink,1.7)
  for(const [x,y,k,a] of [[-10,-13,1.13,-.33],[10,-15,.95,.41],[7,-4,1.24,-.19],[-15,-2,.78,.31]]){
   at(x,y,()=>{
    oval(0,0,11,12,'#c1d48c',leaf,1.6)
    paint('M0 10 Q-17 10 -11 -6 Q-1 -5 0 5 Q4 -6 12 -5 Q15 9 0 10Z','#95b675',1.4,leaf)
    trace('M-4 -6 q5 -5 8 0 M-7 1 l4 5 M4 5 l3 -3',1.4,cream)
   },k,a)
  }
  paint('M-30 -2 Q1 6 31 -2 Q29 14 16 15 Q-4 19 -20 14 Q-27 11 -30 -2Z','#e3aa70',1.8)
  trace('M-27 4 Q0 10 28 3 M-23 9 Q0 15 25 8',1.4,soft)
  trace('M-17 2 l2 11 M-6 4 l1 11 M7 4 l-1 10 M19 2 l-2 11',2.2,cream)
 },1,-.09)
 at(-2,-43,()=>{
  paint('M-23 -19 L22 -21 L26 19 L-25 19Z','#ac714b',1.65)
  for(const [x,y,k,a] of [[-12,-13,1,-.4],[6,-17,.93,.27],[15,-10,1.05,.52],[-2,-8,1.1,-.15]]){
   at(x,y,()=>{
    for(let s=-1;s<=1;s++)oval(s*5,-15,3.3,s===0?10:7,'#abbe77',leaf,1.3,s*.55)
    paint('M-8 -3 C-10 -15 10 -16 8 -3 Q2 17 -1 15 Q-6 9 -8 -3Z','#f5a14e',1.6)
    trace('M-6 -4 h5 M2 1 h4',1.3,'#bd633d')
   },k,a)
  }
  paint('M-27 -3 L26 -5 L25 17 Q-1 20 -26 18Z',birch,1.85)
  paint('M-10 4 Q-11 2 -6 2 L8 1 Q13 4 9 7 L-8 8 Q-10 8 -10 4Z',soft,1)
  for(const x of [-20,20])oval(x,6,1.6,1.6,soft)
  trace('M-20 13 l15 -1 M1 13 l7 -1',1.6,cream)
 },1,.075)
 // A sprig slipped out across the counter.
 at(37,-24,()=>{
  line('M-6 7 Q-4 -1 7 -5',leaf,1.65)
  oval(4,-4,7,3,'#acc577',leaf,1.35,-.32)
  oval(-2,-4,3,5,'#9bb466',leaf,1.2,-.48)
 })
 paint('M77 -153 Q90 -141 105 -116 L89 -104Z','#779686')
 const hem=[[-102,-112],[-81,-110],[-59,-108],[-36,-107],[-15,-106],[8,-106],[30,-108],[53,-109],[75,-112],[96,-114]]
 for(let i=0;i<9;i++){
  const [x,y]=hem[i],[u,v]=hem[i+1],left=-76+i*17
  const f=i%2?cream:'#98b79b',drop=[16,18,16,18,17,16,17,18,15][i]
  const l=(left+x)/2-2,r=(left+17+u)/2-2
  paint(`M${left} -152 h17 Q${r} -128 ${u} ${v} L${x} ${y} Q${l} -128 ${left} -152Z`,f,1.3,soft)
  paint(`M${x} ${y} Q${(x+u)/2} ${y+1} ${u} ${v} C${u+2} ${v+drop*1.38} ${x-3} ${y+drop*1.31} ${x} ${y}Z`,f,1.8)
 }
 if(season==='summer')trace('M89 -104 L92 -100',1.6,ink)
 paint('M-79 -156 Q-46 -159 4 -156 L76 -158 Q84 -157 80 -149 Q23 -145 -29 -149 L-78 -148 Q-82 -150 -79 -156Z',birch,1.8)
 trace('M-69 -153 l31 -1 M32 -151 l27 -2',1.6,cream)
 at(-4,-131,()=>{
  oval(0,0,24,17,birch,ink,1.8)
  oval(0,0,20,13,cream,soft,1.3)
  for(let s of [-1,1])oval(s*6,-1,8,4,'#97b373',leaf,1.35,-s*.65)
  line('M0 8 v-6',leaf,1.8)
 },1,-.074)
}

function watering(g,v){
 const {c,paint,trace,oval,at,line}=g
 // Feet rest on the same patch of grass even when the can is out.
 oval(1,-4,54,8,'#6c513126')
 for(const [x,y,k] of [[-37,-12,.83],[38,-11,.85],[-42,-1,1],[41,.5,1]]){
  at(x,y,()=>{
   paint('M-4 -17 L-5 -1 Q.5 1.5 5 -.3 L4 -17Z',oak,1.66)
   trace('M-2 -10 l-.44 6',1.13,soft)
  },k)
 }
 paint('M-51 -21 L51 -19 L52 -9 Q4 -7 -53 -10Z','#b58257',1.78)
 paint('M-53 -15 L-48 -32 Q-14 -34 47 -31 L53 -14 Q19 -12 -53 -15Z','#e5b882',1.78)
 trace('M-51 -23 Q-15 -25 49 -22',1.17,'#b28255')
 trace('M-47 -16 Q-1 -14 49 -15 M-29 -26 l17 -.7',1.42,cream)
 for(const x of [-42,42])oval(x,-11.7,1.35,1.27,soft)
 // Clay pot, little hand shovel, and a folded packet of seeds.
 at(-36,-21,()=>{
  at(3,-14,()=>{
   paint('M-2 4 L-2 -13 L2 -13 L2 4Z','#c6925b',1.31)
   paint('M-4 -15 Q-7 -21 .5 -21 Q7 -20 4 -15 L2 -12 H-2Z','#95aaa0',1.54)
   line('M-1.5 -18 L1.7 -18',cream,1.67)
   paint('M-4 -2 Q0 -4 4 -1 L6 10 L-6 10Z','#8eaaa5',1.34)
  },.93,.28)
  for(const d of [-1,1])at(-2,-10,()=>paint('M0 2 Q-9 -1 -8 -11 Q-2 -9 0 2Z','#9fbb77',1.42,leaf),d,.23,1)
  paint('M-10 -12 L-7 0 Q1 3 8 0 L10 -12Z','#cf825e',1.61)
  paint('M-12 -13 Q3 -15 12 -13 L11 -9 Q-2 -7 -12 -9Z','#eca67d',1.51)
  trace('M-5 -6 l.5 3',1.25,cream)
 })
 oval(0,-18,13.2,2.5,'#80593952')
 if(v!=='empty')enamelCan(c,rackGrip.x,rackGrip.y)
 at(37,-18,()=>{
  paint('M-10 -14 Q-1 -11 8 -14 L9 0 Q-2 2 -9 0Z','#fff1cb',1.49)
  paint('M-10 -17 Q-1 -15 8 -17 L8 -12 Q0 -10 -10 -12Z','#df9065',1.27)
  paint('M-1 -2 Q-6 -2 -6 -7 Q-2 -7 -1 -2 Q0 -8 5 -8 Q4 -3 -1 -2Z','#a2bd79',1,leaf)
 },1,-.13)
}
export function farmProp(c,type,v,seed,season='spring',hang){
 const g=brush(c)
 if(type==='mill')mill(g,season,hang)
 if(type==='stall')stall(g,season,hang)
 if(type==='watering')watering(g,v)
}
