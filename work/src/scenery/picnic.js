import {pen,INK,soft} from '../render/pen.js'

function provisions({at,path,line,oval},kind){
 function loaf(x,y,k,r){
  at(x,y,()=>{
   path('M-10 8 Q-11 -18 -3 -22 Q9 -28 10 -10 L9 10Z','#eab370',INK,2.2)
   line('M-6 -10 l9 -5 M-5 -2 l9 -5 M-4 5 l9 -5','#fff1b9',3.5)
  },k,r)
 }
 function fruit(x,y,k,r,berry=false){
  at(x,y,()=>{
   path(berry?'M-10 -2 Q-12 -10 0 -10 Q12 -10 10 -1 Q8 8 1 11 Q-5 12 -10 -2Z':
    'M0 -8 Q-10 -13 -11 -2 Q-11 9 -4 10 Q0 8 3 10 Q10 10 11 -1 Q11 -12 0 -8Z',berry?'#ef8e81':'#df8061',INK,2)
   if(berry){
    path('M0 -10 Q-5 -15 -10 -10 L-4 -8 L-5 -4 L1 -7 L7 -5 L5 -9 L10 -11 Q5 -14 0 -10Z','#9cb66b',soft,1.4)
    for(const [u,w] of [[-5,-2],[2,-3],[0,4],[5,1]])oval(u,w,1,1.4,'#ffe7a9')
   }else{
    line('M0 -6 l-2 -7',soft,2)
    path('M0 -9 Q1 -17 10 -14 Q7 -8 0 -9Z','#a5bf79',soft,1.5)
    oval(-6,-3,1.6,2.2,'#ffdfb0')
   }
  },k,r)
 }
 function biscuit(x,y,k,r){
  at(x,y,()=>{
   oval(0,0,11,12,'#eeb979',INK,2.1)
   line('M-8 -3 Q-7 -8 -2 -9','#ffe7ae',2)
   for(const [u,w] of [[-3,-4],[5,-6],[-6,2],[3,0],[0,7]])oval(u,w,1.8,1.7,'#9b6248')
  },k,r)
 }
 switch(kind){
 case 'bread':loaf(-10,-36,1.22,-.37);loaf(8,-34,1.06,.25);loaf(20,-29,.86,.63);break
 case 'orchard':case 'berries':{
  const berry=kind==='berries'
  fruit(-8,-44,1,-.36,berry);fruit(10,-40,1.03,.23,berry)
  fruit(-20,-32,.96,-.57,berry);fruit(1,-32,1.13,.14,berry);fruit(20,-30,.93,.48,berry)
  break
 }
 case 'cookies':biscuit(4,-45,1.11,.33);biscuit(-15,-37,1.25,-.6);biscuit(17,-33,1.1,.72);biscuit(0,-30,1.04,-.28);break
 case 'post':loaf(7,-46,.96,.51);biscuit(-11,-43,1.11,-.42);break
 default:loaf(-13,-36,1.18,-.48);fruit(11,-38,1.12,.28);fruit(-5,-31,.94,-.45)
 }
}

export function basket(c,kind='picnic',seed=0){
 const g=pen(c),{at,path,line}=g
 if(kind==='post'){
  // The postman's lunch is wrapped in a folded blue canvas bag.
  at(0,0,()=>{
   path('M-29 -35 Q-22 -42 0 -40 Q21 -42 26 -36 L24 -12 L-22 -13Z','#779199',INK,2.1)
   provisions(g,kind)
   path('M-29 -36 Q-11 -31 25 -37 L31 -9 Q28 -2 17 -3 L-20 -2 Q-29 -2 -30 -9Z','#94b8bc',INK,2.3)
   path('M-29 -36 Q-30 -41 -25 -40 Q3 -36 25 -40 Q29 -39 28 -31 Q8 -28 -27 -30Z','#f9e1b7',INK,1.8)
   line('M22 -29 Q19 -18 23 -4 L26 -12 M-25 -10 Q-13 -7 15 -9','#69898e',1.6)
   line('M-21 -28 q-2 6 -1 10 M-16 -28 l-.7 5 M-12 -35 l16 1','#fdf7d8',2)
   at(-1,-19,()=>{
    path('M-10 -6 Q-6 -5 10 -7 L11 6 L-10 7Z','#fff7dc',soft,1.65)
    line('M-10 -6 L0 1 L10 -7',soft,1.5)
    g.oval(0,1,2.3,2.2,'#d47050')
   },1,-.07)
  },1,-.084)
  return
 }
 const tall=kind==='bread'||kind==='picnic'
 const handle=kind==='cookies'||kind==='orchard'?'M-30 -27 C-33 -69 36 -72 29 -27':tall?'M-30 -26 Q-30 -76 -3 -74 Q25 -74 29 -26':'M-29 -27 C-34 -76 24 -85 30 -27'
 at(0,0,()=>{
  line(handle,INK,7.5);line(handle,'#dca975',3.6)
  path('M-36 -28 Q-36 -38 -4 -37 Q32 -39 36 -30 L24 -7 L-25 -6Z','#a87851',INK,2.4)
  provisions(g,kind)
  path('M-35 -28 Q-35 -19 -28 -6 Q-25 -1 -3 -2 Q25 -1 28 -5 Q34 -15 35 -29Z',['windmill','orchard','berries'].includes(kind)?'#dca671':'#e6ba83',INK,2.45)
  line('M-31 -18 Q-9 -14 10 -15 L31 -18 M-28 -10 Q-6 -7 7 -8 T28 -11','#aa734e',1.65)
  line('M-24 -22 l3 7 M-19 -10 l1 5 M-9 -21 l1 8 M-4 -10 v5 M7 -21 l-1 7 M13 -10 l-1 5 M23 -23 l-2 8','#ffe0a0',2.3)
  path('M-36 -32 Q-8 -26 18 -30 L34 -32 Q40 -31 36 -25 Q19 -21 -3 -22 Q-27 -22 -36 -25 Q-40 -28 -36 -32Z','#f4cb92',INK,2.2)
  line('M-30 -30 l3 5 M-13 -28 l3 5 M6 -28 l3 5 M23 -30 l3 5','#b57d54',1.8)
  if(kind!=='orchard'&&kind!=='bread'){
   const stripe={picnic:'#e28472',windmill:'#81a89b',cookies:'#d89959',berries:'#d17f8c'}[kind]
   const flip=kind==='berries'?-1:1
   at(flip*17,-27,()=>{
    path('M-12 -2 Q-9 -6 8 -5 Q12 -3 14 6 L3 17 Q-3 12 -12 -2Z','#fff5da',soft,1.8)
    line('M-4 -3 L6 12 M2 -3 L10 8',stripe,2.4)
    if(kind!=='cookies')line('M-6 3 L9 0 M-2 9 L11 5',stripe+'ad',2.4)
   },flip,0,1)
  }
 },kind==='berries'?1.06:1,.075*Math.sin(seed),tall?1:kind==='cookies'?.88:.96)
}

// Clip reflections and raindrop rings to the actual rim. Leave space for
// the wooden ladle, which rests on the right side of the orchard bowl.
const water='M-22 -16 C-23 -23 -2 -23 8 -22 Q24 -21 22 -16 Q20 -11 0 -11 Q-19 -11 -22 -16Z'
function glints(c,style,air){
 const {at,line,oval}=pen(c),t=air.time
 c.save();c.clip(new Path2D(water))
 if(style===0){c.beginPath();c.rect(-23,-24,21,14);c.clip()}
 at(2.3*Math.sin(t*1.52),.83*Math.sin(t*1.88),()=>{
  line(style%2?'M-14 -17 q4 -2 10 -1 M6 -15 l6 -1':'M-11 -15 l5 1 M0 -18 q5 -2 13 0','#f4ffed',1.79)
 })
 if(air.wet)for(let j=0;j<2;j++){
  const tick=t*1.39+.5*j,age=tick-Math.floor(tick)
  const x=style===0?-11+3*Math.sin(Math.floor(tick)):12*Math.sin(23*Math.floor(tick)+j*13)
  const y=-17+1.71*Math.sin(x)
  c.globalAlpha=(1-age)*.92
  oval(x,y,1+10*age,.69+2.64*age,null,'#fbfff5',1.38)
 }
 c.restore()
 if(style===6)at(9+1.43*Math.sin(t*.75),-16+Math.sin(t*1.97)*.62,()=>{
  oval(0,0,3.7,1.8,'#ffe4db','#ca8b7f',.87,-.3)
  oval(4,2,2.2,1.25,'#ffe9da')
 },1,.23*Math.sin(t*1.22))
}
export function bowl(c,style=0,seed=0,season='spring',hang){
 const {at,path,line,oval}=pen(c)
 const glaze=['#d5ac76','#a4b885','#b7cbd9','#82aeb2','#b5b9a7','#faf0ce','#dca9a3','#de9874'][style]
 const stone=style===4,deep=style===7||style===6
 const sx=stone?1.07:style===1?.92:1,sy=style===2?.92:deep?1.17:1,angle=.052*Math.sin(seed)
 at(0,0,()=>{
  path(deep?'M-28 -17 Q-24 1 0 1 Q23 1 28 -17Z':stone?'M-29 -17 L-25 -6 Q-22 1 -10 0 L11 1 Q24 0 26 -8 L29 -17Z':
   'M-28 -18 Q-26 -4 -17 -1 Q-1 3 17 -1 Q25 -2 28 -17Z',glaze,INK,2.4)
  if(style===0)line('M-19 -12 l3 9 M-6 -10 v9 M6 -10 v9 M20 -12 l-4 9','#93653e',1.65)
  else if(style===5||style===2){
   for(const x of [-12,0,12])at(x,-4-Math.abs(x)*.11,()=>{
    path('M0 1 Q-7 -4 -2 -3 L0 -1 Q3 -5 5 -3 Q3 0 0 1Z','#567e98',null)
   },.92,x*.03)
  }else if(stone)line('M-22 -8 l3 3 M-12 -4 h5 M14 -2 l4 -3','#828f81',1.7)
  else if(style===6)for(const x of [-14,-5,4,13])oval(x,-4.3-Math.abs(x)*.11,1.8,1.55,'#ffefca')
  else line('M-21 -8 Q-5 -2 20 -7','#fff0c7',1.9)
  path(stone?'M-29 -17 Q-28 -25 -9 -25 L10 -26 Q30 -24 29 -17 Q28 -10 8 -9 Q-26 -8 -29 -17Z':
   'M-28 -17 C-30 -27 -4 -27 9 -26 C21 -26 31 -21 28 -16 C23 -5 -27 -7 -28 -17Z',stone?'#dfdcc8':style===0?'#ffe0a5':'#fff2d7',INK,2.25)
  path(water,season==='winter'?'#a8d6df':'#8bc9cc','#63888b',1.48)
  if(season==='winter')line('M-11 -15 l5 1 M0 -18 q5 -2 13 0','#f4ffed',2.16)
  if(style===0){
   line('M12 -18 L31 -31',INK,5.5);line('M12 -18 L31 -31','#deae74',2.5)
   oval(9,-17,9,5,'#f2ca8e',soft,1.9,-.32)
   oval(8,-17,5.7,2.6,'#bc885e',null,0,-.32)
  }
 },sx,angle,sy)
 if(season!=='winter')hang(0,0,[-28,-31,28,-5],(ctx,air)=>{
  ctx.rotate(angle);ctx.scale(sx,sy)
  glints(ctx,style,air)
 })
}
