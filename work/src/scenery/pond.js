import {jettyView} from '../simulation/footprints.js'
import {maple,drift} from './seasonalDetails.js'
import {pen,INK,random} from '../render/pen.js'

const shore='M-233 -167 C-186 -274 -46 -298 79 -273 Q204 -279 235 -203 Q286 -135 225 -81 Q202 -18 81 -29 C-63 5 -202 -25 -217 -72 Q-273 -111 -233 -167Z'
const pads=[
 'M-3 0 Q-9 -1 -15 -6 C-10 -12 9 -12 14 -7 C26 0 15 9 3 10 C-13 11 -23 5 -19 -2 Q-12 -4 -3 0Z',
 'M-1 1 Q5 5 6 9 C-4 13 -18 8 -19 2 Q-20 -1 -17 -2 Q-16 -10 -2 -11 C14 -12 27 2 11 8 Q7 3 -1 1Z',
 'M-5 -9 Q0 -3 4 -10 C14 -10 21 -4 18 2 C16 9 5 12 -3 10 Q-15 10 -18 3 C-22 -3 -14 -9 -5 -9Z',
 'M-16 3 Q-22 -6 -6 -8 Q3 -11 12 -7 C27 1 11 10 0 8 Q-13 9 -16 3Z'
]
const padColors=['#c1ce92','#a9c18a','#cdd692','#afc89d','#c4d7a3']
function lilies({at,path,oval,line},season){
 const autumn=season==='autumn',summer=season==='summer'
 const colors=autumn?['#cbaf64','#d19a5f','#d9be77','#aaae70','#dac589']:summer?['#95c475','#76ad7b','#a3c572','#89b589','#c4d889']:padColors
 function pad(x,y,k,shape,color,turn=0,flip=1){
  if(autumn&&k<.75)return
  if(summer)k*=1.16
  oval(x+1,y+3,20*k,9*k,'#507e723d',null,0,turn)
  at(x,y,()=>{
   path(pads[shape],colors[color],autumn?'#926b48':'#638365',1.4)
   if(shape===3){
    path('M-16 3 Q-7 -5 8 -4 Q14 -4 18 -1 Q13 -8 -1 -8 Q-14 -8 -16 3','#e6e7aa','#80975e',1.1)
    return
   }
   line(['M0 0 Q3 -2 5 -7 M1 0 L13 -2 M0 1 L7 6 M-2 1 L-9 6',
    'M-2 0 L-12 -4 M-1 -1 L0 -8 M1 0 Q7 -3 13 -1 M-3 1 L-11 4',
    'M0 0 L-10 -4 M1 -1 L9 -6 M2 1 L13 2 M0 2 L-3 7'][shape],'#7c9c687f',1)
   line(shape===0?'M-9 -7 Q-3 -9 1 -8':'M-14 -2 Q-12 -5 -8 -6','#f4efbb',1.45)
   if(k>1)oval(-8,2,2.3,1.45,'#f5f5d9')
  },flip*k,turn,k)
 }
 function flower(x,y,k,stage,tilt=0){
  at(x,y,()=>{
   if(autumn){
    if(stage!==2)return
    line('M0 0 Q-5 -12 1 -21','#92703e',2.2)
    path('M-9 -23 Q-3 -5 1 -12 Q8 -13 10 -22Z','#c69855','#876341',1.3)
    oval(0,-22,9.6,4.5,'#e5b568','#876341',1.2)
    for(const x of [-5,0,5])oval(x,-22,1.52,1.1,'#9f7141')
    return
   }
   if(summer)stage=2
   const edge='#ae7269'
   if(stage===0){
    line('M0 0 Q-2 -7 1 -12','#668965',1.8)
    path('M1 -7 Q-8 -12 2 -24 Q11 -11 1 -7','#ebadab',edge,1.45)
    path('M1 -8 Q-2 -18 2 -23 Q6 -15 1 -8','#ffe4cb',null)
    path('M1 -6 Q-4 -7 -5 -13 L1 -9 L6 -13 Q5 -7 1 -6','#95ae76','#64805b',1)
    return
   }
   const full=stage===2
   for(let j=-1;j<=1;j++)at(0,0,()=>{
    path('M0 0 Q-10 -8 0 -21 Q10 -9 0 0Z',j?'#f5bdba':'#ffecd7',edge,1.25)
    line('M0 -7 Q-2 -11 0 -15','#fff4de',1.4)
   },j ? .88 : 1,j*(full ? .86 : .51))
   oval(0,-5,5.5,3.8,'#edb45e','#b88750',1)
   oval(1,-7,2.6,1.7,'#fff2ad')
   for(const side of [-1,1])at(0,0,()=>{
    path(full?'M-1 1 Q-6 -7 -19 -6 Q-13 5 -1 1Z':'M1 1 Q-2 -10 -13 -13 Q-11 2 1 1Z','#ffe1d3',edge,1.3)
   },side,0,1)
   if(full)path('M-7 0 Q-2 -4 7 0 Q3 7 -7 0','#f4afa6',edge,1.15)
  },k,tilt)
 }
 if(summer){
  pad(-76,-210,1.04,2,3)
  flower(-73,-211,1.01,2,.2)
  pad(192,-159,.94,0,3)
  flower(194,-162,.89,2)
 }
 // Leave a channel of open water above the end of the jetty.
 pad(-125,-224,.55,3,4,-.27)
 pad(-158,-204,.96,2,1,.14)
 pad(-131,-189,1.13,1,2,-.18,-1)
 flower(-143,-198,.88,1,-.31)
 pad(-98,-194,.49,0,0,.2)
 pad(-187,-141,.65,3,4,.24)
 pad(-164,-124,1.15,0,1,-.21,-1)
 flower(-170,-126,.89,0,.19)
 pad(-134,-111,.8,1,4,.12)
 pad(-106,-91,1.29,2,0,.1)
 flower(-105,-94,1.06,2)
 pad(-145,-82,.53,0,2,-.31)
 pad(125,-232,.88,0,3,.18)
 pad(159,-220,1.2,1,0,-.19)
 flower(159,-221,1.09,2,.07)
 pad(117,-212,.66,2,2,-.12)
 pad(154,-199,.48,3,1,.17)
 pad(86,-145,.68,1,1,-.25,-1)
 pad(193,-118,.8,3,0,.25)
 pad(163,-98,1.18,0,3,-.12)
 flower(167,-102,1.06,1,.17)
 pad(131,-85,.91,1,2,.19,-1)
 pad(97,-88,.56,2,0,-.23)
}

function bank({at,oval,line,path},season){
 const winter=season==='winter',dry=winter||season==='autumn'
 const r=random(137)
 function rocks(x,y,k,angle,moss=false){
  at(x,y,()=>{
   oval(0,3,21,8,'#7e78563a')
   const shape=Math.floor(r()*3)
   path(['M-17 2 Q-16 -5 -9 -9 Q-3 -14 9 -9 Q19 -2 15 4 Q13 10 -6 8 Q-17 7 -17 2Z',
    'M-17 -1 Q-10 -11 -2 -8 Q7 -9 14 -3 Q21 6 7 8 Q-16 10 -17 -1Z',
    'M-16 0 Q-17 -6 -10 -7 L0 -11 Q5 -12 11 -6 L16 2 Q17 8 7 8 L-11 6 Q-17 6 -16 0Z'][shape],
    ['#c9bea2','#b9b5a1','#d2c3aa'][shape],'#887a65',1.7)
   line('M-9 -4 Q-5 -7 1 -6','#efe2bf',2)
   if(moss){
    path('M-16 0 Q-21 -7 -13 -7 Q-11 -14 -4 -10 Q2 -12 4 -8 Q2 -3 -5 -4 Q-8 2 -16 0','#a7b579','#7f915c',1.2)
    line('M-9 -8 l3 1 M-14 -4 l2 -1','#e6e8a7',1.3)
   }
   if(winter)at(-1,-7,()=>drift({path,line}),.77)
   if(r()<.46)oval(16,5,5+4*r(),4+2*r(),'#ded1ad','#94846b',1.35,-.14)
  },k,angle)
 }
 function rush(x,y,k,count,lean){
  at(x,y,()=>{
   for(let i=0;i<count;i++){
    const dx=i===0?-9:i===1?6:16,h=32+r()*13
    line('M0 0 Q'+(dx*.42)+' -24 '+dx+' '+(-h),dry?'#957b54':'#728557',2.1)
    at(dx,-h,()=>{
     oval(0,0,3.7,9,'#b48056','#795942',1.65)
     line('M-1 -5 v4','#ebbe80',1.25)
    },1,dx*.018)
   }
   const leaves=count+3
   for(let i=0;i<leaves;i++){
    const h=17+15*r()
    at(0,0,()=>path('M0 0 Q-3 -20 5 -'+h+' Q2 -11 4 0',dry?(i%2?'#daa65d':'#d9bc83'):i%2?'#a4b771':'#bac684','#728653',1.28),
     i%2?1.24:.9,(i-leaves/2)*.39+r()*.22,1)
   }
  },k,lean,winter?k*.62:k)
 }
 for(const set of [[-239,-121,.94,2,.12],[-191,-220,.81,1,-.21],[91,-278,.68,0,.04],
  [222,-231,1.1,3,.08],[238,-88,.75,0,.1],[105,-24,.84,1,-.21],[-76,-17,.79,0,-.4]])rush(...set)
 for(const set of [[-237,-173,.7,-.32],[-245,-116,1,.2,true],[-223,-74,.61,.23],
  [-186,-221,.88,-.36],[-45,-285,1.05,-.12,true],[-10,-285,.54,.13],[80,-275,.63,.12],
  [218,-229,1.18,.43,true],[251,-176,.62,.56],[229,-84,.88,-.16],
  [193,-49,.46,-.37],[119,-26,1.08,-.06,true],[88,-22,.61,.13],[-69,-15,.59,.22]])rocks(...set)
}

function jetty({c,at,oval,line,path},winter){
 // Project the deck into the pond, but only move the feet of the upright posts.
 const {bankX,lean,slope}=jettyView
 const boards=[
  'M-50 -92 Q-53 -108 -47 -108 Q-13 -111 9 -108 T45 -109 Q52 -110 51 -103 L50 -91 Q6 -87 -50 -92Z',
  'M-53 -74 Q-56 -91 -51 -92 Q-22 -90 1 -91 T47 -92 Q52 -92 51 -87 L52 -72 Q20 -68 -53 -74Z',
  'M-51 -53 Q-54 -74 -49 -74 Q-11 -75 8 -73 T50 -74 Q56 -75 55 -69 L54 -54 Q2 -49 -51 -53Z',
  'M-55 -35 Q-58 -55 -53 -55 Q-27 -52 4 -54 T48 -54 Q53 -54 53 -49 L54 -34 Q15 -30 -55 -35Z',
  'M-54 -14 Q-56 -35 -51 -35 Q-23 -36 3 -34 T52 -36 Q58 -37 57 -30 L56 -13 Q-6 -9 -54 -14Z',
  'M-58 0 Q-60 -15 -55 -15 Q-26 -13 0 -15 T53 -15 Q58 -15 58 -10 L59 0 Q59 5 54 5 Q16 3 -3 5 T-54 5 Q-58 5 -58 0Z'
 ]
 function post(x,y,k){
  at(bankX+x+lean*y,y+slope*x,()=>{
   oval(2,1,12,4,'#65442f36')
   path('M-8 -21 L-7 0 C-6 6 8 5 8 0 L9 -21Z','#bd8964',INK,2)
   path('M2 -16 Q6 -16 8 -18 L7 0 Q6 2 3 2Z','#996545',null)
   line('M-4 -13 l.6 9','#f4c991',1.8)
   line('M0 -10 v5','#986549',1.1)
   oval(0,-21,9,5.4,'#f7d49e',INK,2)
   oval(0,-21,4.2,2,null,'#bb855e',1.2,-.08)
   if(winter)at(0,-23,()=>drift({path,line}),.49,0,.62)
  },k)
 }
 at(bankX,0,()=>{
  c.transform(1,slope,lean,1,0,0)
  path('M-48 -98 Q-54 -79 -59 -26 Q-62 9 -54 10 Q-9 16 57 10 Q68 11 62 -24 L56 -94Z','#4969553b',null)
  path('M-47 -99 L46 -99 L58 4 Q59 10 51 10 Q3 9 -16 11 L-53 10 Q-58 9 -57 3Z','#ae7451',INK,2)
  for(const [i,d] of boards.entries()){
   path(d,['#e8b987','#f0c894','#e6b47e','#efc590','#e7b880','#f1cb99'][i],INK,2)
   at([0,-9,2,-2,10,0][i],[-100,-82,-64,-44,-25,-5][i],()=>{
    line(['M-29 0 q10 -2 20 0 t14 0 M18 2 q7 -2 14 -1',
     'M-26 -1 q6 0 13 1 t6 0 q5 -4 11 -1 t21 0',
     'M-32 1 q6 -2 14 -1 M-5 -1 q10 2 37 0'][i%3],'#b37a51ae',1.4)
    line(i%3?'M-27 -4 q5 -1 15 0':'M11 -4 q9 -2 17 -1','#ffe2af',1.65)
    if(i===1||i===4)oval(-1,1.4,3.3,1.5,null,'#ae7651',1.2)
    if(i===2||i===3)for(const x of [-42,45])oval(x,0,1.65,1.45,'#926245')
   },i%2?1:-1,0,1)
  }
  line('M-54 -47 l6 .3 M56 -25 l-7 1 M-42 -4 l7 -1 M32 -86 l5 .5','#b87c54',1.35)
  if(winter){
   at(-21,-106,()=>drift({path,line}),1.05,.02,.65)
   at(45,-72,()=>drift({path,line}),.53,-.05,.48)
   at(-45,-34,()=>drift({path,line}),.6,.06,.51)
  }
 })
 post(-47,-90,.91)
 post(47,-91,.92)
 post(-53,3,1.03)
 post(53,2,1.07)
}

export function pond(c,season='spring'){
 const winter=season==='winter'
 const colors=winter?['#98b9ca','#bddce3','#b3d0df']:season==='autumn'?['#8ab3ad','#bfd3c1','#a7c6bd']:season==='summer'?['#68adae','#88ccc6','#7fc3c4']:['#96c3bd','#add4ce','#a4cdca']
 const brush=pen(c),{path,line,oval}=brush
 path(shore,'#cadbd1',winter?'#afc3cd':'#b9b692',27)
 path(shore,'#d5dfcd',winter?'#fffef7':'#f9edcb',20)
 const water=c.createLinearGradient(0,-280,0,-20)
 water.addColorStop(0,colors[0])
 water.addColorStop(.58,colors[1])
 water.addColorStop(1,colors[2])
 path(shore,water,'#698579',2.08)
 c.save()
 c.clip(new Path2D(shore))
 path('M-219 -178 Q-169 -274 -35 -268 C-110 -232 -37 -237 -121 -193 Q-174 -175 -181 -125 Q-254 -85 -219 -178 M-4 -49 Q45 -75 93 -64 Q222 -80 207 -161 C261 -113 206 -49 143 -52 Q80 -36 -4 -49',winter?'#d5edf2':'#b1ded0',null)
 const r=random(22)
 for(let i=0;i<42;i++){
  const x=r()*430-215,y=r()*207-249,w=5+r()*19
  oval(x,y,w,.8+r()*1.7,i%3?'#edf2d585':'#72aaa375')
  if(i%4===0)oval(x+w+7,y-4,3+r()*3,1,'#fff9ddaa')
 }
 line('M-42 -182 q13 -2 25 0 t19 -1 M11 -183 h11 M-25 -177 q10 2 17 0 M22 -151 h24 M40 -146 h13','#fff9ddc7',2.05)
 if(winter){
  line(shore,'#e0f0f3',34)
  line(shore,'#fffdf7',15)
  for(const [x,y,k] of [[-163,-164,1.21],[130,-210,.84],[172,-100,.72],[-106,-76,.55]]){
   brush.at(x,y,()=>{
    path('M-49 0 Q-52 -2 -46 -5 L-27 -15 Q-22 -19 -12 -18 L19 -15 Q26 -16 31 -12 L47 -6 Q52 -4 46 0 L32 8 Q19 11 10 9 L-14 11 Q-24 12 -29 8Z','#e8f6f8','#9bc0ce',1.35)
    line('M-39 0 Q-18 10 -6 6 L27 5 M-23 -10 L4 -13 M14 -6 l14 1','#fffef7',3)
   },k,.21*Math.sin(x))
  }
 }else if(season==='autumn'){
  for(const [x,y] of [[-175,-162],[-83,-119],[158,-176],[138,-125],[48,-226],[-102,-223]]){
   oval(x,y+3,13,3,'#5f91813b')
   brush.at(x,y,()=>maple(brush),.96,x*.15,.68)
  }
 }
 c.restore()
 if(!winter)lilies(brush,season)
 bank(brush,season)
 jetty(brush,winter)
}
