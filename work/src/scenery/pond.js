import {jettyView,jettyPoint,overJetty,creel} from '../simulation/footprints.js'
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
  pad(17,-68,.87,0,3)
  flower(15,-70,.83,2)
 }
 // Keep the middle of the pond clear between the float and the pier.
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
 pad(96,-233,.83,0,3,.18)
 pad(129,-229,1.13,1,0,-.19)
 flower(128,-232,1.06,2,.07)
 pad(87,-214,.66,2,2,-.12)
 pad(127,-210,.49,3,1,.17)
 pad(24,-214,.6,1,1,-.25,-1)
 pad(143,-68,.73,3,0,.25)
 pad(109,-61,1.03,0,3,-.12)
 flower(111,-64,.97,1,.17)
 pad(79,-53,.86,1,2,.19,-1)
 pad(62,-75,.6,2,0,-.23)
 pad(-32,-78,.7,0,3,-.32)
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
  [222,-231,1.1,3,.08],[219,-78,.67,0,.1],[105,-24,.84,1,-.21],[-76,-17,.79,0,-.4]])rush(...set)
 for(const set of [[-237,-173,.7,-.32],[-245,-116,1,.2,true],[-223,-74,.61,.23],
  [-186,-221,.88,-.36],[-45,-285,1.05,-.12,true],[-10,-285,.54,.13],[80,-275,.63,.12],
  [218,-229,1.18,.43,true],[241,-191,.63,.54],[221,-70,.7,-.16],
  [193,-49,.46,-.37],[119,-26,1.08,-.06,true],[88,-22,.61,.13],[-69,-15,.59,.22]])rocks(...set)
}

function jetty({at,oval,line,path},winter){
 function post(x,y,k){
  const p=jettyPoint(x,y)
  at(p.x,p.y,()=>{
   oval(2,1,12,4,'#65442f36')
   path('M-8 -21 L-7 0 C-6 6 8 5 8 0 L9 -21Z','#bd8964',INK,2)
   path('M2 -16 Q6 -16 8 -18 L7 0 Q6 2 3 2Z','#996545',null)
   line('M-4 -13 l.6 9','#f4c991',1.8)
   line('M0 -10 v5','#986549',1.1)
   oval(0,-21,9,5.4,'#f7d49e',INK,2)
   oval(0,-21,4.2,2,null,'#bb855e',1.2,-.08)
   if(winter)at(0,-23,()=>drift({path,line}),.49,0,.62)
  },k*.9)
 }
 // Terminate the two piles and their reflections at the waterline.
 const {half,depth}=jettyView
 for(const column of [-63,0]){
  const {x,y}=jettyPoint(column,depth-1)
  oval(x+3,y+15,14,3,'#48767145')
  path(`M${x-6} ${y-5}v18q6 4 13 0v-18Z`,'#a77251',INK,1.58)
  line(`M${x-2} ${y}v11`,'#cd9668',2.1)
  line(`M${x-11} ${y+13}q6 4 18 1m4 -1h4`,winter?'#f8fbff':'#ecf7df',1.58)
 }
 at(jettyView.x,jettyView.y,()=>{
  path('M-68 -35L72 -37Q78 -13 78 45Q60 52 -68 51Q-78 53 -77 39Z','#48664f43',null)
  path('M-69 -38L69 -38L74 40Q75 46 71 46Q17 48 -70 46Q-75 46 -74 40Z','#a57350',INK,1.75)
 })
 // Shared seams keep the boards together. Only the cut ends and grain
 // vary a little, without tilting the whole deck to suggest perspective.
 const seams=[-half,-51,-31,-10,9,31,52,half]
 const colors=['#e8b987','#f0c894','#e6b47e','#efc590','#e7b880','#f1cb99','#e7b880']
 const join=(x,y)=>{const p=jettyPoint(x,y);return p.x+' '+p.y}
 for(let i=0;i<colors.length;i++){
  const a=seams[i],b=seams[i+1],mid=(a+b)/2
  const top=-depth+[.4,-.7,.8,-.3,.6,-.9,.2][i],bottom=depth+[0,.73,-.3,.19,-.6,.32,-.2][i]
  const d='M'+join(a,top+3)+' Q'+join(a,top-.4)+' '+join(a+3,top)+
   ' Q'+join(mid,top+(i%2?.95:-.86))+' '+join(b-3,top)+
   ' Q'+join(b,top)+' '+join(b,top+3)+' Q'+join(b+.67,1)+' '+join(b,bottom-3)+
   ' Q'+join(b,bottom)+' '+join(b-3,bottom)+' Q'+join(mid,bottom-.7)+' '+join(a+3,bottom)+
   ' Q'+join(a,bottom+.2)+' '+join(a,bottom-3)+' Q'+join(a+.67,1)+' '+join(a,top+3)+'Z'
  path(d,colors[i],INK,1.81)
  const p=jettyPoint(mid,0)
  at(p.x,p.y,()=>{
   line(['M-5 -23q1 9 0 21T-5 19M4 -19q2 4 1 12',
    'M4 -32q-1 15 0 23T3 22M-5 -18q-1 7 0 13',
    'M-4 -26q-1 7 1 11T-3 10 M4 -4q2 12 0 26'][i%3],'#b37a51b0',1.2)
   line(i%2?'M-5 4q2 6 0 12':'M4 2q-2 7 0 13','#ffe2af',1.48)
   if(i===1||i===4)oval(-2,i===1?1:20,1.7,3.4,null,'#ae7651',1.19,.1)
   if(i%3)for(const end of [-34,34])oval(.4,end,1.3,1.18,'#935d43')
  },1,-mid*.0009)
 }
 if(winter){
  for(const [x,y,k] of [[-32,-40,1.07],[7,-41,.61],[36,37,.78]]){
   const p=jettyPoint(x,y)
   at(p.x,p.y,()=>drift({path,line}),k,.01,k*.57)
  }
 }
 // A little creel with a cork float, on the landward board outside the footpath.
 at(creel.x,creel.y,()=>{
  oval(1,1,18,4,'#74462f36')
  path('M-12 -16Q-22 -4 -10 0Q0 3 12 -1Q20 -4 11 -16Z','#d5a06d',INK,1.85)
  line('M-14 -10Q0 -5 14 -11M-14 -5Q3 0 14 -6','#f9df9b',1.64)
  line('M-10 -13L-9 -2M-3 -12L-2 0M4 -12L4 0M11 -14L10 -3','#88583f',1.15)
  path('M-14 -16Q0 -23 14 -16L13 -11Q1 -7 -14 -12Z','#80a897',INK,1.62)
  line('M-10 -15Q0 -13 10 -16','#dae5bb',1.38)
  line('M-11 -14Q-7 -30 4 -24Q10 -20 10 -15',INK,2.99)
  line('M-11 -14Q-7 -30 4 -24Q10 -20 10 -15','#ffdc95',.94)
  line('M-8 -12L-14 -4',INK,1.6)
  oval(-12,-7,3,4.24,'#eb8060',INK,1.19,.46)
  line('M-14 -8l4 2','#fff9df',1.69)
  if(winter)at(1,-17,()=>drift({path,line}),.54,.02,.45)
 },.88,.07)
 post(-63,-36,.87)
 post(63,-36,.9)
 post(-63,36,.99)
 post(63,36,1.01)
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
  for(const [x,y,k] of [[-163,-164,1.21],[130,-210,.84],[117,-68,.67],[-106,-76,.55]]){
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

// A small shoal crosses the clear water between the lilies. Offset the
// turns as well as the tails, and disappear into deeper water at each end.
export function pondLife(c,o,t,weather){
 const {at,oval,path,line}=pen(c)
 const cold=weather.season==='winter',rain=weather.kind==='rain'
 at(o.x,o.y,()=>{
  if(weather.kind!=='storm'){
   for(let i=0;i<(cold?1:3);i++){
    const u=t*(cold?.117:.205)-i*.23
    const x=-41+61*Math.sin(u),y=-146+18*Math.sin(u*2)+[0,11,-9][i]
    const depth=.5+.5*Math.sin(u*2.4+i*.52)
    const k=[.95,.66,.74][i]*(.8+depth*.2)
    const angle=Math.atan2(36*Math.cos(2*u),61*Math.cos(u))
    at(x,y,()=>{
     c.globalAlpha*=(cold?.11:rain?.17:.35)*depth
     const tone=cold?'#37566b':'#376f68'
     path('M-7 0Q-1 -6 6 -4Q13 -1 10 2Q5 7 -7 0Z',tone,null)
     at(-6,0,()=>path('M1 -1Q-4 -3 -9 -4L-7 0L-9 4Q-4 4 1 1Z',tone,null),1,.46*Math.sin(6.1*t+i))
     line('M1 -1q2 -2 4 -1','#f9f1bc',1.14)
    },k,angle)
   }
  }
  if(cold)return
  for(let i=0;i<11;i++){
   const p=(t*.5+i*.12)%1,dx=Math.sin(i*56)*175,dy=-137+Math.cos(i*85)*71
   if(overJetty(dx,dy,21))continue
   c.globalAlpha=1-p
   oval(dx,dy,11*p+3.5,3.2*p+1,null,'#f6fee4',1.39)
  }
 },o.k)
}
