import {maple,berries,drift} from './seasonalDetails.js'
import {pen,random,tau} from '../render/pen.js'

const washes=['#d6dbb6','#e0dfa9','#f5d6c3','#bfd0b6']
const pigments=['#8caa74','#a5ad63','#df9582','#729780']
const ink='#504b3e', bark='#e7cda5'

export function tree(c,v,seed,season='spring'){
 const g=pen(c),{at,line,path,oval}=g
 const winter=season==='winter',summer=season==='summer',autumn=season==='autumn'
 const r=random(Math.imul(seed,234791)+257)
 const pink=v===2,pine=v===3,wash=winter?'#9ebdb0':summer?['#accc8f','#c4d887','#9fc69b','#86b59a'][v]:
  autumn?['#efb26b','#efcc79','#f0a080','#b5bea0'][v]:washes[v]
 const tint=winter?'#6a928d':summer?'#558c64':autumn?(pine?'#6f9278':'#be623d'):pigments[v]
 const w=1.95
 oval(3,-3,74,15,winter?'#829aad39':summer?'#5b815736':'#97744d21')
 if(summer)oval(-10,-7,88,19,'#5f8d591e')
 at(0,0,()=>{
 // Carry the forks well inside even the taller crowns. The roots remain
 // on their original ground anchor, including on the leaning trunks.
 const bend=pine?0:seed%3
 const trunk=pine?'M-19 -4 Q-8 -12 -10 -45 L-6 -118 L6 -118 Q5 -21 19 -5 L7 -7 Q3 1 -2 0 L-6 -6':[
  'M-19 -4 Q-8 -12 -10 -45 C-12 -56 -41 -57 -46 -115 L-40 -118 Q-35 -68 -9 -61 L-5 -127 L8 -127 L6 -51 Q31 -61 41 -119 L48 -118 Q40 -54 10 -43 Q7 -14 19 -5 L7 -7 Q3 1 -2 0 L-6 -6',
  'M-20 -4 Q-11 -8 -13 -26 C-17 -51 -5 -63 -21 -78 Q-34 -95 -27 -123 L-21 -126 Q-24 -93 -5 -82 L1 -125 L12 -124 Q4 -89 6 -65 Q31 -74 35 -112 L42 -114 C43 -62 10 -62 7 -49 Q-3 -11 17 -7 L8 -7 Q-1 5 -5 -1 L-7 -5 L-12 -3',
  'M-22 -4 Q-8 -9 -9 -46 Q-28 -58 -33 -87 L-30 -87 L-36 -119 L-30 -119 Q-23 -73 -5 -65 L0 -121 L11 -123 Q7 -90 14 -76 Q24 -85 22 -119 L29 -120 Q35 -80 13 -59 Q4 -22 21 -5 L9 -7 L5 -1 Q2 1 -4 -1 L-8 -7 L-15 -4'
 ][bend]
 path(trunk,bark,ink,2)
 c.save();c.clip(new Path2D(trunk))
 path('M-20 -1 Q-8 -15 -12 -41 L-31 -79 L3 -87 Q-5 -34 -5 -15Z','#ad805838',null)
 path('M2 -47 Q2 -5 15 -5 L8 -5 Q0 -12 2 -47','#fff3cf86',null)
 line('M-6 -35 q1 6 0 11 M-7 -19 l-1 5 M5 -26 q0 7 2 11','#937758',1.15)
 if(pine?seed%7===2||seed%7===6:seed%5<2){
  oval(-1,-34,4,6,'#c39268','#85654e',1.2,.22)
  line('M0 -36 q-3 3 -1 5','#765442',1.3)
 }
 c.restore()
 if(winter&&!pine)return bareCrown(g,bend,seed,v)
 if(winter)at(0,-4,()=>drift(g),1.34)
 if(autumn&&!pine)for(const [x,t] of [[-43,.8],[34,-.4],[51,1.7]])at(x,seed%5-2,()=>maple(g,x>40?'#f2c064':'#de8456'),.74,t+seed%7,.56)
 if(!pine&&seed%4!==0)at(18,-2,()=>{
  path('M-6 2 Q-10 -12 -6 -10 Q0 -8 0 -3 Q2 -16 5 -14 Q8 -11 5 -4 Q12 -9 14 -6 Q13 1 1 2','#a1b67a','#72734a',1.1)
  oval(16,2,4,1.5,'#9fbd75')
 },.64+(seed%5)*.1)
 if(v===1&&seed%3===1&&season!=='spring')at(-30+(seed%9),-1,()=>{
  oval(1,2,9,2,'#7b694034')
  oval(0,-3,5.8,5.6,seed%7===6?'#e2ba65':'#e49369',ink,1.36,.25)
  line('M2 -7 l4 -5',ink,1.36);oval(-2,-5,1.4,1.6,'#fff4c9')
 })
 if(pine){
  // Stable crown profiles. Each tier has a centre, rise, width and height.
  const [curl,tiers]=[
   [-18,[[0,65,.90,1],[-7,121,.78,.84],[-11,176,.49,.69]]],
   [12,[[3,58,1.12,.95],[9,112,.89,.78],[7,156,.69,.65]]],
   [19,[[-3,68,.99,1],[1,118,.72,.88],[10,170,.59,.73]]],
   [-8,[[0,54,1.04,1],[-9,102,.94,.82],[-4,166,.52,.65]]],
   [8,[[2,72,.84,.93],[6,127,.74,.8],[1,184,.48,.65]]],
   [-16,[[-2,60,1.07,1],[5,123,.76,.67],[-2,162,.68,.67]]],
   [15,[[1,61,.96,1],[-7,108,.86,.76],[-9,158,.56,.68]]]
  ][seed%7]
  tiers.forEach(([x,rise,width,height],i)=>{
   const k=Math.sqrt(width*height),mirror=r()<.5?-1:1
   const tilt=(r()-.5)*.21,spread=(r()-.5)*.21,drop=5+r()*9
   // Bend all absolute points together, including snow, shade and needles.
   const branch=d=>d.replace(/(-?\d+) (-?\d+)/g,(_,u,v)=>{
    const side=u/85,tip=Math.max(0,(-v-58)/80)
    const bend=i===2?curl*mirror*tip*tip:0
    return [+u+spread*u*side+bend,+v+drop*side*side*side]
   })
   at(x,-rise,()=>{
    const fir='M-63 -25 Q-42 -44 -31 -74 L-38 -71 C-21 -90 -10 -137 -3 -137 Q2 -140 10 -116 Q23 -78 36 -70 L29 -72 Q40 -48 59 -34 L51 -35 Q64 -14 84 -5 Q79 2 58 1 Q62 7 66 8 Q49 13 32 7 L36 15 Q11 15 4 11 Q-16 21 -38 15 L-33 10 Q-59 14 -66 9 L-60 4 Q-79 7 -87 1 Q-70 -9 -55 -26Z'
    path(branch(fir),wash,ink,2/k)
    path(branch('M-81 1 Q-55 -7 -47 -22 L-49 -12 Q-23 -20 -11 -38 Q-13 -31 -19 -25 Q12 -31 24 -48 Q32 -28 54 -17 L50 -23 L74 -5 Q62 0 49 -2 L53 6 Q28 5 24 0 L24 9 Q6 5 2 6 Q-7 11 -28 12 L-25 4 Q-47 10 -57 7 L-53 2Z'),tint+'50',null)
    line(branch('M-39 -35 L-46 -26 M-31 -29 L-35 -24 M19 -21 Q22 -15 28 -13 M30 -19 L34 -15'),'#55694f',1.6/k)
    if(winter){
     path(branch('M-76 -6 Q-57 -15 -47 -35 Q-56 -32 -54 -39 Q-30 -62 -25 -85 Q-10 -109 -8 -133 Q-2 -148 5 -132 Q16 -98 29 -79 Q24 -78 21 -79 Q34 -50 56 -37 Q63 -31 53 -30 Q59 -18 73 -11 Q78 -4 67 -4 Q59 -2 50 -9 Q51 0 37 -4 Q22 -2 15 -13 Q4 2 -9 -5 Q-18 6 -33 0 Q-41 5 -51 -3 Q-68 2 -76 -6Z'),'#fffdf1','#839996',1.55/k)
     path(branch('M-65 -7 Q-47 -16 -39 -31 L-40 -22 Q-13 -29 1 -46 Q11 -30 29 -31 L27 -39 Q41 -20 62 -11 Q47 -20 38 -15 Q19 -16 14 -22 Q4 -9 -13 -13 Q-26 -6 -37 -11 Q-47 -5 -65 -7'),'#dde9e8',null)
     line(branch('M-8 -78 L-16 -63 M-20 -54 L-22 -50 M17 -45 L21 -40'),'#c3d7dc',2.5)
    }else if(i===2)line(branch('M-8 -110 Q-13 -95 -18 -88 M-23 -67 L-28 -58'),'#fff8dd',3)
   },mirror*width,tilt,height)
  })
  return
 }
 const tall=r(), lean=(r()-.5)*.28, off=(r()-.5)*13
 const a=Math.min(91,72+18*(1-tall)+r()*7),b=58+32*tall+r()*6
 const height=b+53+r()*25
 const fruit=seed%7, count=3+Math.floor(r()*5)
 const canopy=summer||autumn?wash:pink?['#f4d3bf','#f6dfc8','#f0caba','#f6dfd2'][seed%4]:
  v===1?['#d9dfa9','#d2dca9','#d4dfb7','#e5dda3','#c5d8ad','#d0daa9'][seed%6]:wash
 at(off,-height,()=>{
  // Unequal groups of lobes make a crown broad, leaning or forked.
  const n=13+Math.floor(r()*6),points=[],phase=r()*tau,pair=r()>.58
  for(let i=0;i<n;i++){
   const t=tau*(i+r()*.39)/n,sn=Math.sin(t),cs=Math.cos(t)
   const d=.86+.11*r()+.06*Math.sin(3*t+phase)+.037*Math.cos(5*t-phase)
   const x=a*d*cs*(1-.1*sn)
   let y=b*d*sn
   if(pair&&sn<0)y+=b*.23*Math.exp(-cs*cs*9)
   points.push([x,y])
  }
  let hull='M'+points[0],strokes=[]
  for(let i=0;i<n;i++){
   const [x,y]=points[i],[X,Y]=points[(i+1)%n],dx=X-x,dy=Y-y
   const m=7.5*(.93+r()*1.38)/Math.hypot(dx,dy)
   const arc='C'+[x+dx*.08+dy*m,y+dy*.08-dx*m,x+dx*.91+dy*m*.84,y+dy*.91-dx*m*.84,X,Y]
   hull+=arc
   strokes.push(['M'+[x,y]+arc,w*(.8+r()*.4)])
  }
  path(hull,canopy,null)
  c.save()
  c.clip(new Path2D(hull))
  // Two soft washes, lifted edges on top, dappled shade underneath.
  at(0,b*(.01+r()*.14),()=>{
   path('M-125 -17 Q-86 14 -66 4 Q-57 22 -32 15 Q-12 35 15 11 Q47 21 59 -9 Q89 -1 105 -57 L135 140 H-130Z',tint+'48',null)
   path('M-118 -11 Q-96 -41 -74 -32 Q-52 -63 -31 -47 Q-1 -75 21 -56 Q39 -71 71 -52 Q93 -54 108 -19 L132 -140 H-132Z','#fff8dc85',null)
  },a/93,lean,b/78)
  for(let i=0;i<4;i++){
   const x=(r()-.5)*a*1.65,y=(r()-.5)*b*1.17
   at(x,y,()=>{
    path('M-29 8 Q-17 -10 -6 -3 Q3 -18 17 -7 Q29 -11 33 4 Q20 -2 18 5 Q5 2 -1 12 Q-14 3 -29 8Z',i%2?tint+'28':'#fff6d94a',null)
   },.48+r()*.67,(r()-.5)*.76)
  }
  const sites=[]
  if(v===1||pink||autumn){
   // A relaxed packing, with an occasional pair on one short branch.
   for(let i=0;i<72&&sites.length<count;i++){
    const x=(r()-.5)*1.52,y=(r()-.5)*1.38
    if(x*x+y*y>.54||sites.some(q=>(q.x-x)**2+(q.y-y)**2<.135))continue
    sites.push({x,y})
   }
  }
  for(let i=0;i<12;i++){
   const t=(i+.64*r())*tau/12,radius=.49+.29*r()
   const x=radius*Math.cos(t),y=radius*Math.sin(t)
   if(sites.some(p=>(p.x-x)**2+(p.y-y)**2<.045))continue
   at(x*a,y*b,()=>{
    if(i%3===0)line('M-9 0 q1 6 7 1 q1 6 7 -1','#696349',1.46)
    else if(i%3===1)line('M-4 0 l-3 4 M2 1 l-1 3',ink,1.46)
    else path('M-5 0 Q-9 -9 -14 -6 Q-12 -1 -5 0 Q-3 -8 5 -7 Q4 -1 -5 0',tint+'b8',null)
    oval(9,-3,4+r()*2,2.35,i%2?tint+'b0':'#fff9dc',null,0,-.5)
   },.68+r()*.4,(r()-.5)*1.6)
  }
  for(const {x,y} of sites){
   at(x*a,y*b,()=>{
    if(autumn&&v!==1){
     maple(g,r()<.5?'#e77e4d':'#ffd375')
    }else if(summer&&pink){
     line('M-6 1 Q-3 -10 2 -12 Q8 -5 6 4',ink,1.62)
     berry(-6,2);berry(6,4);leaf(2,-12,1,.83)
    }else if(pink||season==='spring'&&fruit!==3){
     blossom(0,0,1)
     if(r()>.4)blossom(10,6,.64)
     if(r()>.48)oval(-10,-4,2.1,3.7,'#fff7df',null,0,.65)
    }else{
     if(r()>.42){
      line('M-13 -10 Q-4 -17 9 -13','#89724f',1.25)
      leaf(-9,-11,-1,.82)
     }
     if(fruit===5){
      line('M-5 2 Q-4 -9 0 -13 Q9 -6 7 6',ink,1.45)
      berry(-6,3);berry(7,5);leaf(0,-13,1,.9)
     }else{
      const pear=fruit===2||fruit===6
      const skin=pear?(r()>.45?'#f4c874':'#e7cc76'):fruit===3?'#f2ad65':r()>.45?'#df8062':'#e99369'
      if(!pear&&x>-.43&&r()<.23){
       at(-10,4,()=>{
        line('M0 -4 Q-2 -14 6 -17',ink,1.55)
        oval(0,0,7,7.7,'#e5a06b',ink,1.5,-.35)
        oval(-3,-2,1.55,2,'#fff1cc')
       },.94)
      }
      path(pear?'M-4 -8 Q0 -13 4 -8 C4 -3 11 1 7 7 Q0 13 -7 7 C-11 3 -5 -2 -4 -8Z':'M0 -7 C-13 -13 -11 10 -2 9 Q0 8 2 9 C11 10 13 -12 0 -7Z',skin,ink,1.64)
      path('M-6 4 Q1 8 7 1 Q5 10 -2 8 Q-5 8 -6 4','#bc684545',null)
      line('M0 -6 q0 -6 -3 -9',ink,1.5)
      leaf(-1,-11,r()>.28?1:-1,.73+r()*.31)
      oval(-3.6,-1,1.65,2.4,'#fff4d6',null,0,.45)
     }
    }
   },(.76+r()*.35)*(pink?.85+r()*.38:1),(r()-.5)*.91)
  }
  c.restore()
  for(const [s,width] of strokes)line(s,ink,width)
  function leaf(x,y,d,k){
   at(x,y,()=>path('M0 0 Q4 -8 11 -5 Q9 1 0 0','#97ad70',ink,1.3),k*d,0,k)
  }
  function berry(x,y){
   oval(x,y,5.6,5.9,'#ce6b59',ink,1.55)
   oval(x-1.8,y-1.5,1.45,1.75,'#ffedcf')
  }
  function blossom(x,y,k){
   at(x,y,()=>{
    path('M0 -3 C-7 -13 -12 -2 -6 0 C-13 6 -3 11 0 5 C7 12 11 2 6 0 C12 -8 2 -10 0 -3',r()>.31?'#fff9e7':'#ffe8d9','#b9715c',1.13)
    oval(0,1,1.9,1.9,'#b16d4c')
   },k,r()*1.4)
  }
 },1,lean)
 },r()<.5?-1:1,0,1)
}

function bareCrown(g,bend,seed,v){
 const {at,path,line,oval}=g,r=random(seed*7451)
 // Each fork starts inside an existing trunk endpoint. Leave generous
 // windows of sky between the three sprays, even on broad old trees.
 const tips=[
  [[-43,-115],[1,-125],[44,-117]],
  [[-24,-122],[6,-122],[38,-111]],
  [[-33,-117],[6,-120],[25,-118]]
 ][bend]
 for(const [i,[x,y]] of tips.entries()){
  const side=i-1
  const height=(side?54:87)+r()*32
  at(x,y+5,()=>{
   const tilt=side*.245+r()*.32-.16
   at(0,0,()=>{
    path('M-4 1 Q-4 -17 -14 -34 L-28 -50 Q-29 -54 -25 -52 L-11 -40 Q-9 -54 -16 -71 Q-16 -75 -13 -73 Q-4 -55 -6 -36 L1 -21 Q13 -41 12 -58 Q10 -74 18 -95 Q20 -99 21 -95 Q15 -73 17 -55 L30 -72 Q34 -73 33 -69 Q25 -55 16 -48 Q14 -31 5 -15 L4 0',bark,ink,1.84)
    line('M-2 -6 q-1 -12 -8 -21 M12 -36 l2 -7','#fef1cf',1.9)
    for(const [u,w,d] of [[-25,-50,-1],[-14,-71,-1],[20,-94,1],[31,-70,1]]){
     at(u,w,()=>{
      line('M0 0 Q9 -6 8 -20 M7 -10 L19 -14 M4 -3 L-3 -14','#684f40',2.12)
      oval(8,-20,2.3,4,'#e5af7f',ink,1.13,.16)
      oval(-3,-14,2,3,'#a1b7a0',ink,1.16,-.4)
      if(r()<(v===1?.52:.16))at(18,-8,()=>berries(g),.88)
      else oval(19,-14,3.7,2.2,'#c47b64',ink,1.17,-.55)
     },d*(.58+r()*.36),r()*.66-.33,.58+r()*.38)
    }
    at(-16,-42,()=>drift(g),.73,.44-tilt*.6,.85)
    at(22,-61,()=>drift(g),.58,-.58-tilt*.57,.67)
    if(!side||seed%2)at(2,-18,()=>drift(g),.55,-tilt,.72)
   },side?side*(.63+.13*r()):.88+.22*r(),tilt,height/100)
  })
 }
 at(-16,-3,()=>drift(g),1.12)
 at(20,-1,()=>drift(g),.57)
}
