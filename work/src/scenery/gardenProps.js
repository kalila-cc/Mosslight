import {pen,INK,soft} from '../render/pen.js'
import {maple} from './seasonalDetails.js'
import {nib} from '../render/nib.js'

const honey='#dda66e',cream='#fff5d8'
const sage='#739265',moss='#5a6849',rose='#efa89a'
const snow='#fffcf3',ice='#83969a'
function snowLip(g,x,y,k=1,angle=0){
 g.at(x,y,()=>{
  g.paint('M-2 0 Q-1 -4 4 -4 Q9 -9 15 -5 Q21 -6 22 -4 Q29 -5 31 0 Q32 3 24 2 Q21 5 16 2 Q12 1 9 3 Q-3 5 -2 0Z',snow,1.2,ice)
  g.trace('M2 1 q3 1 7 0 M19 1 l4 .5',1.65,'#d1e2e7')
 },k,angle)
}
function leaf({path,line},fill){
 path('M0 0 Q-9 -6 -3 -17 Q7 -13 4 -5 Q3 -2 0 0Z',fill,moss,1.38)
 line('M0 -1 Q-2 -5 -1 -10',moss,1.08)
}
function blossom({path,oval},fill){
 path('M-5 -6 C-6 -15 6 -14 5 -6 C12 -9 16 2 8 3 C13 11 2 14 0 7 C-4 15 -13 8 -8 3 C-16 0 -11 -10 -5 -6Z',fill,'#92684e',1.4)
 oval(0,0,3.4,3.2,'#edb65f','#b8834d',1.1)
}
export function vine(g,fill){
 const {at,line}=g
 line('M-7 -1 Q6 -6 8 5 C12 18 22 9 30 21',moss,1.55)
 for(const [x,y,t] of [[7,4,1.05],[9,7,-1.12],[16,14,2.83],[20,15,.63],[29,20,2.31]])
  at(x,y,()=>leaf(g,x%2?'#b8c987':'#97b579'),.75,t)
 at(5,4,()=>blossom(g,fill),.68,.28)
 at(26,18,()=>blossom(g,cream),.44,-.42)
}

// Project the deck along two edges. Axles recede with the deck, while
// the uprights and the plants on the deck keep their own verticals.
function wheel(g,x,y,r,angle,spoked=false,far=false){
 const {at,paint,trace,oval,line}=g
 const outer='M-1 -16 C9 -17 16 -9 16 0 C16 9 9 16 1 16 Q-10 17 -15 7 C-19 -6 -12 -15 -1 -16Z'
 const ring='M-2 -12 C7 -13 12 -7 12 0 Q12 11 2 12 C-6 13 -12 8 -12 1 Q-13 -9 -2 -12Z'
 function rim(color,width){
  if(far||!spoked)return paint(outer,color,width)
  // Keep the openings transparent so a wheel can sit over grass or snow.
  g.c.fillStyle=color
  g.c.fill(new Path2D(outer+' '+ring),'evenodd')
  trace(outer,width)
  trace(ring,1.35,INK)
 }
 oval(x+1,y+r-.35,r*.83,2.9,far?'#78513830':'#74462736')
 at(x,y,()=>{
  at(-3,-1,()=>rim(far?'#795943':'#96684b',1.9))
  if(far){
   paint(outer,'#ae7c55',1.95)
   paint(ring,'#916345',1.38,soft)
   oval(0,0,3,3,'#cc9564',soft,1.18)
   trace('M-10 8 Q-2 14 6 10',1.4,'#daac78')
   return
  }
  rim(spoked?'#aa754c':'#765140',2.1)
  if(!spoked)paint(ring,'#d59a64',1.68,INK)
  at(0,0,()=>{
   if(spoked){
    for(const a of [0,1.045,2.131])at(0,0,()=>{
     const d='M0 -11.7 Q-.7 1 .3 11.7'
     line(d,soft,4.01)
     line(d,'#e2af76',2.25)
    },1,a)
   }else{
    paint('M-10 -5 Q-5 -15 5 -10 Q10 -8 11 -4 L10 3 Q-2 6 -11 6 Q-13 0 -10 -5Z','#e7b880',0)
    trace('M-11 5 Q-3 2 10 2 M-9 -6 Q0 -7 9 -7',1.25,'#955c40')
    trace('M-7 7 l7 -1 M4 -4 l4 -1',1.25,'#f8d49d')
   }
  },1,angle)
  trace('M-13 -5 Q-10 -13 -3 -14 M4 -14 l3 1',1.63,'#c49871')
  oval(.5,.4,4.9,4.65,'#a46b45',INK,1.48)
  oval(1,-.2,2.44,2.57,'#ffda8b',soft,1)
  oval(.35,-1,1,1,'#fff5d3')
 },r/16*.864,-.05,r/16)
}
function grip(g,d,tip){
 const {line,paint}=g
 line(d,INK,7.2)
 line(d,'#c9905c',3.42)
 paint(tip,'#e1b07f',1.95)
}
function undercart(g){
 const {paint,trace,oval}=g
 oval(-1,-6,61,9,'#7450371c',null,0,-.096)
 wheel(g,-46,-21,12.8,0,false,true)
 wheel(g,21,-27,12.3,0,false,true)
 paint('M-39 -26 Q-7 -25 45 -38 L39 -18 Q6 -14 -29 -13Z','#986541',2)
 grip(g,'M23 -36 Q49 -42 69 -55','M63 -56 Q72 -63 78 -61 Q82 -60 80 -56 Q74 -55 67 -51 Q63 -51 63 -56Z')
 grip(g,'M44 -33 Q59 -36 76 -43','M70 -45 Q82 -51 87 -48 Q90 -46 87 -43 Q81 -43 74 -39 Q70 -39 70 -45Z')
 trace('M77 -45 l6 -1',1.38,'#ffe0ac')
}
function nearWheels(g,spokes=false){
 wheel(g,-29,-11,15.7,.34,spokes)
 wheel(g,37,-18,14.2,-.32,spokes)
}
function floorboards({paint,trace}){
 paint('M-63 -38 Q-56 -34 -44 -26 Q7 -29 54 -37 L35 -48 Q-20 -45 -63 -38Z','#e6b984',2.12)
 trace('M-52 -34 Q-10 -36 42 -43',1.5,'#a9714c')
}
function sill({paint,trace,oval}){
 paint('M-62 -39 Q-67 -40 -65 -34 L-64 -30 Q-55 -20 -44 -16 L-43 -26Z','#ba8056',2.04)
 paint('M-45 -28 Q-27 -27 -14 -30 Q6 -31 30 -35 L54 -38 Q59 -38 57 -31 L56 -27 Q35 -23 11 -22 L-33 -16 L-45 -16 Q-47 -19 -45 -28Z','#e6b681',2.11)
 trace('M-59 -33 l8 5 M-38 -24 l12 -1 M-9 -27 q14 -.4 23 -2 M40 -32 l10 -2',1.6,'#ffe3b3')
 trace('M-12 -22 Q-8 -24 -4 -23 Q2 -21 15 -26 M18 -26 l6 -1',1.18,'#aa714f')
 oval(-4,-23,2,1.05,'#a87651')
 for(const [x,y] of [[-41,-21],[52,-32]])oval(x,y,1.55,1.55,soft)
}

function lakeside(g,season){
 const {at,paint,trace,oval,line}=g
 const frost=season==='winter',fall=season==='autumn'
 undercart(g)
 floorboards(g)
 oval(-27,-33,21,4,'#85552e4f',null,0,-.09)
 oval(18,-38,23,4,'#85552e4a',null,0,-.07)
 // A broad earthen bowl with a rolled lip. The reeds grow out of the
 // soil behind the near rim, including in the snow.
 at(-26,-32,()=>{
  paint('M-21 -15 Q-21 -7 -13 -1 Q-4 3 9 0 Q18 -2 21 -17Z','#cf825d',2.06)
  paint('M-6 0 Q10 -2 12 -15 L20 -16 Q16 1 -6 0Z','#b46b52',0)
  trace('M-15 -10 Q-14 -6 -9 -5 M-6 -4 l2 .4',1.86,'#ffbe87')
  paint('M-23 -16 C-25 -25 18 -29 23 -20 Q27 -13 14 -11 Q-11 -7 -23 -16Z','#eca777',1.94)
  oval(0,-19,19,4.46,'#735a43',soft,1.24,-.069)
  const green=fall?'#c8aa62':frost?'#9eae83':'#91b079'
  for(const [x,h,k,t] of [[-12,-20,.8,-.97],[-6,-19,.93,-.49],[0,-18,1.11,.26],[3,-20,.8,.82],[9,-18,.65,1.12]])
   at(x,h,()=>paint('M-1 1 Q-9 -18 -3 -31 Q-3 -21 2 -14 L3 0Z',green,1.47,moss),k,t)
  trace('M-6 -17 Q-11 -39 -21 -48 M4 -19 Q6 -36 9 -46',1.77,moss)
  for(const [x,y,t,k] of [[-21,-49,-.62,1.05],[9,-45,.26,.8]])
   at(x,y,()=>{
    trace('M0 -11 l.3 -3',1.38,moss)
    paint('M-3 2 Q-6 -11 -.5 -12 C5 -13 5 2 2 4 Q-1 5 -3 2Z','#ad7048',1.58)
    trace('M-1 -9 L-1 -6',1.7,'#e4af72')
   },k,t)
  paint('M-19 -17 Q-5 -13 19 -20 Q21 -15 11 -14 Q-8 -10 -19 -17Z','#f2bb89',0)
  trace('M-20 -17 Q-8 -11 18 -18',1.43,'#965d44')
  if(frost){
   paint('M-21 -18 Q-19 -23 -13 -22 Q-8 -28 -1 -23 Q5 -25 10 -23 Q18 -26 21 -20 Q21 -16 12 -16 Q7 -13 4 -15 Q-4 -10 -11 -15 Q-20 -13 -21 -18Z',snow,1.24,ice)
   trace('M-14 -17 q4 2 7 1 M6 -18 l5 -.3',1.63,'#c8dfe6')
  }else {
   at(-16,-18,()=>blossom(g,fall?'#f2ab64':'#fff7cf'),.51,-.42)
   if(season==='summer')at(-4,-22,()=>blossom(g,'#ffb69e'),.56,.3)
  }
 },1,-.085)
 // Enamel pot: the bail rises behind the mouth. A second loop is
 // visible behind the left shoulder. The brass rose flares out to the right.
 at(16,-38,()=>{
  for(const d of ['M-15 -26 C-38 -32 -36 -7 -15 -7','M-14 -29 C-17 -63 15 -59 14 -28']){
   line(d,INK,6.9);line(d,'#90b5a9',3.3)
  }
  paint('M-11 -47 C-10 -57 9 -57 11 -49 Q9 -45 6 -47 Q0 -51 -8 -45Z','#db9c64',1.84)
  trace('M-6 -50 Q-2 -53 3 -52',1.42,'#f8d79d')
  paint('M14 -22 Q28 -16 40 -38 L46 -35 Q36 -12 17 -5Z','#82a99b',2.06)
  trace('M26 -18 Q34 -21 40 -33',1.79,'#c6d9bd')
  paint('M38 -35 Q40 -38 38 -45 Q41 -50 49 -44 L55 -35 Q55 -32 46 -33 L43 -31Z','#ecb971',1.95)
  oval(47,-40,10.4,4.53,'#ffe1a3',INK,1.55,.77)
  for(const [x,y] of [[43,-44],[46,-41],[48,-38],[51,-37]])oval(x,y,.97,.99,soft)
  paint('M-19 -33 Q-15 -39 12 -36 Q17 -36 18 -32 C19 -26 26 -22 23 -10 Q22 -2 14 -1 Q-3 5 -19 -2 C-28 -7 -25 -23 -21 -27Z','#98beb1',2.21)
  paint('M10 -33 Q16 -28 14 -19 T12 -6 Q9 -1 1 0 Q25 1 22 -14 Q21 -26 16 -31Z','#79a699',0)
  paint('M-21 -6 Q-5 -1 19 -7 Q23 -7 20 -3 Q18 0 2 1 Q-14 3 -21 -2Z','#759488',1.47)
  paint('M-19 -34 C-20 -42 18 -41 19 -34 C21 -26 -17 -26 -19 -34Z','#618c85',1.98)
  trace('M-14 -33 Q-3 -29 13 -33 M-17 -24 q-4 5 -2 11 M-17 -10 l1 1',1.86,'#fff6d9')
  oval(15,-29,2.4,2.3,honey,soft,1.15)
  at(1,-14,()=>{
   oval(0,1,10.6,2.16,'#658a68')
   paint('M0 0 Q-9 -7 -1 -14 Q6 -8 0 0Z M0 0 Q-8 0 -11 -9 Q-4 -8 0 0 Q4 -9 10 -10 Q10 -3 0 0Z','#fff1cf',1.19,'#956d51')
  },.9,-.08)
  if(frost)paint('M-19 -34 Q-21 -38 -16 -39 Q-12 -43 -6 -40 Q1 -42 6 -37 Q5 -33 0 -34 Q-8 -30 -13 -33Z',snow,1.2,ice)
 },.994,-.036)
 sill(g)
 if(frost)snowLip(g,24,-35,.86,-.1)
 nearWheels(g)
}

function seedPackets(g,season){
 const {at,paint,trace,oval}=g
 // Scrunched linen bag and a planted sample, tucked behind kraft packets.
 at(-17,-61,()=>{
  paint('M-22 14 C-28 -3 -17 -8 -9 -16 L-14 -25 Q-11 -29 -5 -25 Q3 -32 7 -26 L15 -25 L9 -16 Q25 -6 21 16Z','#f0d4a4',2.19)
  trace('M-10 -16 Q-2 -13 9 -16 M-12 -4 L-5 -13 M7 -11 l6 8 M0 -18 l-2 -6',1.59,'#b3895e')
  trace('M-10 -16 Q-4 -12 10 -16',2.58,'#966243')
  paint('M8 -15 Q12 -27 17 -20 Q17 -16 8 -15 Q19 -15 18 -10 Q13 -7 8 -15Z','#de9569',1.33)
  trace('M8 -14 q2 7 9 8',1.49,soft)
 },1.1,-.15)
 at(21,-54,()=>{
  paint('M-15 -13 L15 -15 Q15 1 8 10 L-9 9Z','#bf7750',1.94)
  oval(0,-14,16.5,4.25,'#7b5646',INK,1.74)
  trace('M0 -15 Q-4 -21 1 -32',1.75,moss)
  at(-2,-20,()=>leaf(g,'#9eb865'),.96,-1.12)
  at(0,-25,()=>leaf(g,'#b1c875'),.85,.98)
  if(season==='summer')at(3,-35,()=>blossom(g,'#ffdc83'),.78)
  if(season==='winter')snowLip(g,-14,-14,.86)
 },1,.11)
 for(const [x,y,r,color] of [[-9,-53,-.18,'#d78560'],[9,-55,.15,'#98af76']]){
  at(x,y,()=>{
   paint('M-10 12 L-12 -12 L8 -13 L12 -10 L10 12Z','#fff1ce',1.62)
   paint('M-12 -12 L10 -13 L11 -8 L-11 -7Z',color,1.12,soft)
   for(const s of [-1,1])oval(s*3.6,-1,4.6,2.5,'#97b36a',moss,1,-s*.53)
   trace('M-1 4 l1 -4',1.19,moss)
  },1,r)
 }
}
function florist(g,season,seeds=false){
 const {at,paint,trace,oval}=g
 undercart(g)
 paint('M-60 -59 Q-44 -69 29 -69 Q45 -66 55 -59 L41 -32 L-51 -30Z','#93694a',2.03)
 if(seeds)seedPackets(g,season)
 else {
  const blooms={
   spring:[cream,rose,'#f5cd79','#c6b8d2'],
   summer:['#f8c866','#ffa88d',cream,'#a5bada'],
   autumn:['#ed9557','#f6cb70','#ea957c',cream],
   winter:['#fff4dc','#d17b72','#fff2df','#f1b8a1']
  }[season]
  for(const [x,y,t] of [[-44,-48,-1.04],[-32,-61,-.8],[-12,-68,-.4],[2,-65,.35],[18,-64,.32],[42,-53,.97]]){
   at(x,y,()=>leaf(g,x<0?'#a4b67f':'#8aa778'),1.25,t)
  }
  for(const [x,y,k,i] of [[-43,-59,.8,0],[-25,-78,1.26,1],[3,-82,.81,3],[21,-75,1.07,2],[40,-66,.77,1],[-22,-56,1.02,2],[-5,-65,1.09,0],[10,-57,.82,3]]){
   trace('M'+x+' '+y+' q1 11 4 18',2.52,sage)
   at(x,y,()=>blossom(g,blooms[i]),k,x*.04)
  }
 }
 // Bent willow lip, dyed ribs and a small tied-on nameplate.
 paint('M-61 -55 L-51 -28 Q-40 -15 2 -24 Q32 -26 48 -35 L55 -60 Q14 -45 -61 -55Z','#d49b66',2.14)
 paint('M-61 -54 Q-50 -50 -39 -50 L-32 -23 Q-45 -24 -51 -30Z','#b77d53',0)
 for(const d of ['M-55 -43 Q-40 -36 -24 -37 Q15 -37 48 -45','M-52 -36 Q-29 -27 5 -32 Q35 -36 47 -39'])
  trace(d,1.56,'#9f6347')
 for(const [x,y,dx] of [[-48,-48,6],[-33,-46,5],[-20,-43,3],[12,-46,-1],[27,-49,-2],[43,-52,-4]])
  trace('M'+x+' '+y+' l'+dx+' 15',2.62,'#f4c988')
 paint('M-64 -59 C-43 -50 22 -55 51 -64 Q62 -65 56 -56 C31 -46 -46 -41 -65 -53 Q-68 -57 -64 -59Z','#e8b77a',2.1)
 trace('M-60 -55 Q-47 -51 -39 -52 M16 -53 Q28 -54 43 -59',1.83,'#ffe0ae')
 at(-1,-38,()=>{
  paint('M-15 -6 Q-3 -10 13 -8 Q20 -1 14 7 Q-3 10 -15 7 Q-19 3 -15 -6Z',cream,1.73,soft)
  trace('M-10 -6 l1 -7 M9 -6 l1 -8',1.47,soft)
  for(const s of [-1,1])oval(s*(seeds?4.2:8),seeds?-1:1,4.7,2.31,'#8ea468',null,0,-s*.48)
  if(seeds)trace('M0 0 l0 5',1.4,moss)
  else at(0,0,()=>blossom(g,rose),.5)
 },1,-.12)
 if(season==='winter'){
  snowLip(g,-59,-55,1.1,.085)
  snowLip(g,15,-54,.83,-.17)
 }
 nearWheels(g,!seeds)
 if(seeds){
  at(-46,-51,()=>leaf(g,'#b0bf79'),.85,-.97)
  if(season==='autumn')at(28,-55,()=>maple(g),.93,.24)
 }else at(31,-59,()=>vine(g,season==='summer'?rose:cream),.88,.37)
}

function fieldCrop(g,season){
 const {at,paint,trace,oval}=g
 // A few roots lie across one another, still tied by their tops.
 for(const [x,y,a] of [[-16,-65,-1.09],[-25,-60,-1.34],[-20,-54,-1.12]]){
  at(x,y,()=>{
   for(const t of [-.72,-.1,.41])at(1,-10,()=>leaf(g,t>0?'#adbf68':'#94ab6d'),.93,t)
   paint('M-8 -6 Q-7 -15 2 -12 Q10 -12 8 -4 Q7 6 0 16 Q-4 14 -8 -6Z','#f59d54',1.66)
   trace('M-6 -6 l6 1 M1 2 l4 1 M-2 7 l2 1',1.34,'#bd6a44')
  },1,a)
 }
 if(season==='autumn'){
  at(8,-72,()=>{
   paint('M-1 -7 Q1 -14 -4 -20 L2 -21 Q7 -15 4 -7Z','#86a163',1.7)
   for(const dx of [-8,9,0])oval(dx,0,9,dx?13:15,dx?'#f49c59':'#ffbe67',soft,1.65,dx*.023)
   trace('M-13 -6 q2 -4 4 -4 M-4 -8 l2 -2',1.8,'#ffe398')
  })
 }
 if(season==='summer'){
  for(const [x,y,k] of [[2,-74,1.07],[-11,-68,.82]]){
   at(x,y,()=>{
    paint('M0 -8 C12 -12 15 10 0 10 C-15 10 -14 -12 0 -8Z','#e57950',1.74)
    paint('M-7 -8 L-2 -9 L-3 -14 L1 -10 L6 -12 L4 -8 L7 -6 L2 -7 L0 -4 L-2 -7Z','#99b56b',1.22,moss)
    oval(-5,-2,1.6,2.17,'#ffe4b2',null,0,.49)
   },k)
  }
 }
 for(const [x,y,k,t] of [[25,-63,1.06,.28],[-2,-56,.91,-.21],[season==='autumn'?-35:4,season==='autumn'?-52:-74,.83,.12]]){
  if(season==='summer'&&x===4)continue
  at(x,y,()=>{
   paint('M-14 6 C-25 -3 -12 -18 -4 -15 Q9 -21 14 -10 C21 -5 18 13 1 13 Q-10 15 -14 6Z','#cfdb92',1.88)
   paint('M-15 5 Q-23 -4 -16 -9 Q-6 -9 1 1 Q4 -9 16 -10 Q21 1 11 10 Q-5 15 -15 5Z','#a0bc75',1.48,moss)
   trace('M-9 -10 q4 -5 9 -2 M0 2 l1 6 M-12 -4 Q-4 0 1 8 Q5 0 12 -4',1.7,'#eaf0b6')
  },k,t)
 }
}
function orchard(g,season,field=false){
 const {at,paint,trace,oval}=g
 oval(0,-3,61,8,'#785c3827',null,0,-.04)
 const timber=field?'#88aa9b':'#dd995c',lip=field?'#b4c7a4':'#efbe80'
 // Tilted barrow. The two stays land behind the nose wheel at
 // different depths. The lower handle passes in front of the far leg.
 paint('M6 -42 L13 -9 Q17 -7 22 -10 L18 -44Z','#a87854',2.12)
 grip(g,'M-35 -33 Q-2 -44 60 -57','M52 -59 Q66 -64 74 -62 Q78 -59 75 -56 L55 -53Z')
 paint('M-43 -27 Q-5 -36 41 -38 L39 -30 L-40 -18Z','#ac754b',1.94)
 paint('M12 -35 Q17 -19 22 -5 L22 0 Q29 2 34 -1 Q32 -13 24 -39Z','#cc955e',2.03)
 trace('M21 -23 q4 8 6 17',1.6,'#f0bf81')
 grip(g,'M-23 -25 Q34 -33 75 -44','M67 -45 Q76 -50 86 -48 Q90 -46 87 -42 Q79 -43 70 -39Z')
 trace('M74 -45 l8 -1',1.6,'#ffe0a7')
 paint('M-66 -52 Q-35 -70 29 -71 Q38 -69 48 -57 L31 -35 L-42 -24Z',field?'#557b69':'#af6d45',2.26)
 trace('M-57 -54 Q-24 -66 29 -68 L43 -57',3.18,lip)
 if(field)fieldCrop(g,season)
 else {
  const fruit={spring:['#d79b65','#f5c468','#a7bc6c'],summer:['#dc7851','#ef995c','#eab253'],autumn:['#bf5a44','#ee8360','#d88346'],winter:['#cf6653','#edac65','#df8163']}[season]
  for(const [x,y,k,a,i] of [[-40,-60,.88,-.55,1],[-17,-74,1.12,.14,0],[7,-76,.95,-.47,2],[26,-65,.93,.26,1],[-24,-54,1.07,-.2,2],[-4,-59,1,.33,1],[12,-61,.84,-.16,0]]){
   at(x,y,()=>{
    paint('M0 -8 C-12 -16 -17 -3 -10 7 Q-6 14 0 11 C13 15 19 -15 0 -8Z',fruit[i],1.94)
    trace('M0 -6 q0 -6 -4 -9',1.8)
    if(i!==2)paint('M0 -10 Q3 -18 12 -15 Q8 -8 0 -10Z','#a2b367',1.44,moss)
    oval(-6,-3,2,2.8,'#ffe3b9',null,0,.43)
   },k,a)
  }
  if(season==='spring')at(-43,-66,()=>blossom(g,'#ffe4d9'),.6,-.28)
 }
 paint('M-67 -52 Q-60 -35 -44 -26 L-32 -23 L-42 -46Z',field?'#628976':'#ba764b',2.09)
 paint('M-46 -44 Q-4 -47 48 -59 Q44 -45 33 -32 Q-1 -24 -36 -23Z',timber,2.23)
 trace('M-38 -34 Q-6 -34 40 -44 M-58 -42 l11 7',1.42,field?'#537663':'#985c3d')
 trace('M-16 -39 Q-4 -38 18 -43 M3 -32 l15 -3 M26 -47 l5 -1',1.7,field?'#cadaad':'#f8c786')
 paint('M-68 -56 Q-60 -56 -44 -48 Q-6 -50 45 -63 Q55 -66 50 -55 Q20 -46 -13 -43 L-45 -40 L-66 -48 Q-71 -51 -68 -56Z',lip,2.12)
 trace('M-64 -52 l13 6 M-11 -47 Q4 -48 19 -52 M25 -54 l8 -1',1.61,'#ffe6b6')
 for(const [x,y] of [[-39,-44],[41,-58],[32,-39]])oval(x,y,1.52,1.44,soft)
 if(season==='winter'){
  snowLip(g,-46,-48,1.36,-.083)
  snowLip(g,14,-56,.91,-.177)
 }
 wheel(g,-35,-17,19.4,field?.05:.38,true)
}

function post(g,season){
 const {at,trace,paint,oval}=g
 const reverse=draw=>at(0,0,()=>draw(g),-1,0,1)
 reverse(undercart)
 const ribbon={spring:'#f7ebbb',summer:'#ffe9a9',autumn:'#c5674b',winter:'#b45744'}[season]
 // The back rim, parcel, letter, folded sides and front flap overlap in
 // that order, so the far edge of the bag never runs through the paper.
 paint('M-57 -56 Q-62 -60 -56 -66 L-39 -76 Q-34 -79 -25 -77 Q24 -71 53 -70 Q63 -68 60 -57 L50 -32 L-43 -37Z','#5e807c',2.3)
 trace('M-50 -64 l14 -8 M19 -70 l27 3',1.98,'#b2c4ac')
 at(-18,-67,()=>{
  paint('M-23 -18 L-6 -23 Q10 -22 22 -18 L22 5 L11 15 L-23 13Z','#d99f6d',1.97)
  paint('M-23 -18 Q-2 -19 13 -14 L12 17 L-24 13 Q-26 2 -23 -18Z','#efc390',1.86)
  paint('M-23 -18 L-6 -23 Q10 -22 22 -18 L13 -14Z','#ffe1a6',1.38,soft)
  trace('M-9 -17 Q-8 -5 -10 11 M-23 -9 L13 -5 L21 -9 M-9 -17 L5 -21',3.05,ribbon)
  trace('M-18 -20 L-2 -18 L18 -20 M16 -13 l4 -2',1.25,'#ad734c')
  paint('M-4 -20 C-19 -22 -15 -34 -4 -20 Q-2 -32 5 -28 Q8 -25 -4 -20Z',ribbon,1.6)
  trace('M-4 -20 Q0 -15 4 -14 M-4 -20 l-8 6',1.7,'#a76748')
  oval(-4,-20,2.47,2.32,ribbon,soft,1.21)
  trace('M-19 -5 l-3 3 M-20 -3 l-1 6',1.3,'#c79267')
  if(season==='spring')at(-5,-18,()=>blossom(g,cream),.46)
 },.98,-.145)
 at(21,-61,()=>{
  paint('M-19 -13 Q-17 -16 -9 -14 L20 -15 L22 13 L-20 15Z','#e5c08e',1.75)
  paint('M-23 -12 Q-13 -14 1 -12 L19 -13 Q22 -12 21 -9 L20 15 L-23 14 Q-25 5 -23 -12Z','#fff2d5',1.86)
  trace('M-22 -10 L-5 1 Q-1 4 2 1 Q11 -7 20 -12 M-20 11 l10 -11 M7 -1 l9 10',1.5,soft)
  paint('M9 -10 l8 -1 l.4 9 l-9 .5Z',season==='summer'?'#75ab9e':'#dc8064',1.06,'#ac7652')
  trace('M11 -6 l3 -1',1.33,cream)
 },1,.205)
 paint('M29 -48 Q53 -61 57 -65 Q63 -66 62 -59 Q60 -52 58 -47 Q59 -38 52 -29 L33 -18Z','#759387',2.19)
 trace('M40 -43 Q51 -49 56 -55 M45 -39 l7 -7',1.68,'#b7c6a1')
 paint('M-56 -61 Q-36 -60 -7 -55 Q24 -52 35 -52 Q42 -53 41 -47 Q40 -43 38 -41 Q42 -27 36 -20 Q-10 -21 -52 -30 Q-55 -33 -53 -40 L-57 -53 Q-60 -60 -56 -61Z','#91b7a8',2.19)
 paint('M-56 -60 Q-40 -58 -19 -55 Q17 -50 39 -52 Q43 -51 39 -44 Q25 -41 -6 -46 Q-46 -51 -56 -53Z','#a9c5af',1.62)
 trace('M-48 -57 q12 3 22 3 M1 -49 l17 2 M-48 -38 l1 5 M30 -34 q1 -5 5 -7',1.7,'#e4e6be')
 for(const x of [-39,26])at(x,-44+.109*x,()=>{
  paint('M-4 -6 Q-1 -8 4 -6 L4 5 Q1 12 -4 5Z','#bb7953',1.4)
  oval(0,3,1.86,1.75,'#f2c87d',soft,1)
 },1,.13)
 at(-7,-39,()=>{
  paint('M-15 -8 Q-3 -10 14 -8 L15 8 Q-6 9 -14 8Z','#fff1d3',1.74)
  trace('M-14 -7 L0 1 L14 -7 M-13 7 L-5 -2 M5 -2 L13 7',1.37,soft)
  oval(0,0,3.4,3.2,'#c8624b','#914930',1.1)
  oval(-1,-1,1.15,.82,'#ffb184')
 },.97,.104)
 reverse(sill)
 if(season==='winter'){
  snowLip(g,-55,-59,1.36,.13)
  snowLip(g,11,-52,.81,.04)
 }else if(season==='autumn')at(34,-44,()=>maple(g),.75,.22)
 reverse(nearWheels)
}

export function cart(c,v=0,season='spring'){
 const g={...pen(c),...nib(c,INK,2.14,1.08)}
 if(v===3)return lakeside(g,season)
 if(v===2)return post(g,season)
 if(v===1||v===4)return orchard(g,season,v===4)
 florist(g,season,v===5)
}
