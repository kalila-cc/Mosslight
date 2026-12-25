import {sway,glassHooks,striker} from './breeze.js'
import {pen,tau} from '../render/pen.js'
import {maple,drift} from './seasonalDetails.js'
import {signRoutes} from './wayside.js'

const snow='#fffef4',edge='#84939a',shade='#d6e5eb',ink='#6a503c'

// A soft lip over the leading edge. Keep the stroke round even on
// long sills by varying the contour instead of stretching the brush.
function ledge(g,x,y,w,h=9,turn=0){
 const {at,path,line}=g
 at(x,y,()=>{
  const n=Math.ceil(w/23),span=w/n
  let d='M0 0 '
  for(let j=0;j<n;j++){
   const yy=-h*(.68+.17*Math.sin(j*3.8+x))
   d+=' Q'+[(j+.24)*span,yy-h*.65,(j+.86)*span,yy]
   d+=' L'+[(j+1)*span,yy+1]
  }
  d+=' Q'+[w+5,1,w-1,2]
  for(let j=n;j>0;j--){
   d+=' Q'+[(j-.52)*span,j%3===1?8:5,(j-1)*span,j===1?0:2]
  }
  path(d+'Z',snow,edge,1.25)
  line('M3 0 q'+[Math.min(w/4,16),4,Math.min(w/2,30),1],shade,1.72)
 },1,turn)
}

function shopSnow(g,v){
 const {at,path,line}=g
 const cap=d=>path(d,snow,edge,1.72)
 if(v!==3)ledge(g,80,-294,48,10)
 if(v===0){
  cap('M-139 -214 Q-129 -242 -122 -250 Q-118 -260 -93 -259 C-58 -261 -20 -261 -3 -258 Q44 -264 99 -258 Q134 -260 134 -243 L146 -210 Q144 -199 132 -205 Q126 -197 118 -207 L113 -219 Q95 -212 82 -223 Q74 -221 66 -228 Q51 -222 41 -230 L0 -255 L-40 -226 Q-51 -218 -65 -226 Q-74 -218 -84 -225 Q-102 -221 -111 -226 L-117 -211 Q-122 -202 -130 -209 Q-143 -201 -139 -214Z')
  line('M-128 -224 l7 -15 M-96 -230 q10 4 19 -2 M84 -229 q10 7 20 3 M130 -225 l4 10',shade,3)
  cap('M-83 -195 Q-86 -203 -66 -214 L-13 -257 Q1 -272 16 -256 Q50 -225 80 -207 Q93 -195 79 -192 L55 -205 Q42 -202 39 -215 Q23 -218 -2 -243 Q-30 -218 -41 -215 Q-46 -206 -55 -206 Q-62 -198 -75 -193Z')
  ledge(g,-158,-151,76,10)
  ledge(g,39,-150,121,9)
  ledge(g,-118,-43,22,4,.064)
 }else if(v===1){
  cap('M-184 -143 L-146 -221 Q-139 -228 -116 -236 L-12 -283 Q0 -290 17 -282 L142 -225 Q154 -219 160 -200 L184 -151 Q188 -141 178 -142 Q166 -143 166 -159 Q156 -156 155 -174 L137 -207 Q127 -201 118 -216 Q99 -213 92 -225 Q81 -221 75 -234 L26 -253 Q12 -251 8 -263 Q-4 -270 -16 -259 Q-21 -247 -32 -252 Q-42 -240 -57 -241 L-91 -224 Q-104 -209 -112 -216 Q-118 -204 -135 -207 L-145 -188 Q-144 -172 -156 -174 Q-157 -162 -166 -159 Q-173 -138 -184 -143Z')
  line('M-130 -213 l15 -7 M-81 -232 l23 -12 M21 -262 l19 8 M80 -237 l11 4 M166 -166 l-9 -18',shade,3)
  ledge(g,-166,-148,114,11)
  ledge(g,-44,-148,39,6)
  ledge(g,39,-148,126,12)
 }else if(v===2){
  for(const d of [-1,1])at(0,0,()=>{
   cap('M49 -237 Q91 -244 122 -240 Q140 -237 145 -219 L158 -180 Q156 -175 149 -179 Q142 -175 137 -187 L129 -208 Q119 -204 111 -211 Q102 -199 91 -208 Q78 -205 77 -216 Q60 -207 49 -214Z')
   line('M63 -218 q9 0 14 -4 M93 -214 q8 6 14 0 M136 -209 l6 16',shade,3)
   ledge(g,39,-137,129,9)
  },d,0,1)
  cap('M-62 -238 Q-32 -262 -8 -294 Q0 -304 10 -291 Q30 -263 64 -239 Q69 -229 51 -232 Q42 -231 33 -241 Q22 -234 15 -245 Q5 -241 -3 -252 Q-8 -243 -22 -247 Q-29 -235 -44 -239 Q-58 -229 -62 -238Z')
  line('M-44 -245 Q-37 -244 -31 -251 M3 -257 Q11 -246 21 -251',shade,3)
 }else{
  cap('M-149 -177 C-133 -230 -72 -264 -4 -264 C80 -265 134 -227 148 -179 Q142 -175 138 -181 Q125 -182 125 -196 Q112 -193 106 -207 Q86 -211 76 -225 Q63 -221 52 -233 Q29 -231 20 -240 Q6 -236 -11 -242 Q-20 -235 -37 -239 Q-54 -223 -65 -231 Q-76 -213 -92 -216 Q-107 -196 -116 -203 Q-125 -186 -135 -188 Q-136 -171 -149 -177Z')
  line('M-127 -199 q10 -15 22 -19 M-64 -235 q10 4 19 -5 M32 -240 q17 6 21 1 M101 -219 l10 8',shade,3)
  cap('M-27 -280 Q-26 -300 -4 -302 Q24 -302 29 -280 Q20 -273 14 -284 Q0 -279 -4 -286 Q-10 -282 -16 -285 Q-21 -275 -27 -280Z')
  ledge(g,-154,-129,87,9,-.052)
  ledge(g,70,-133,80,10,.054)
 }
 for(const x of [-96,92])if(v!==0||x>0)at(x,-49,()=>drift(g),.85,0,.57)
 at(147,-3,()=>drift(g),1.69,0,1.12)
 at(-147,-3,()=>drift(g),1.12)
}

function winter(g,type,v){
 const {path,line,at}=g
 const cap=d=>path(d,snow,edge,1.56)
 const puff=(x,y,k=1,h=k)=>at(x,y,()=>drift(g),k,0,h)
 switch(type){
 case 'shop':return shopSnow(g,v)
 case 'tent':
  cap('M-71 -85 L-42 -140 Q-39 -148 -25 -146 L43 -140 Q55 -139 61 -125 L91 -81 Q91 -70 80 -77 L65 -94 Q54 -85 48 -100 Q35 -96 26 -107 Q10 -100 1 -115 Q-9 -107 -17 -117 Q-32 -127 -40 -119 Q-44 -106 -53 -105 L-61 -84 Q-69 -76 -71 -85Z')
  line('M-47 -116 l6 -12 M7 -118 q5 9 18 6 M47 -106 q3 8 10 7',shade,3)
  puff(-108,-3,1.56,1.17);puff(61,-4,1.44);puff(108,-11,1.04)
  break
 case 'mill':
  cap('M-47 -247 Q-19 -267 -11 -283 Q1 -293 13 -280 Q24 -258 48 -246 Q48 -236 36 -239 Q30 -229 18 -236 Q10 -227 -2 -233 Q-16 -224 -24 -235 Q-39 -231 -39 -241 Q-47 -238 -47 -247Z')
  line('M-26 -242 q6 5 12 4 M16 -242 l11 -1',shade,3)
  for(const d of [-1,1])at(0,0,()=>{
   cap('M35 -199 Q51 -201 65 -213 L89 -194 Q96 -181 82 -181 Q73 -170 64 -181 Q54 -174 45 -184 Q33 -181 35 -199Z')
   ledge(g,32,-121,47,8,-.16)
   puff(60,-69,1.07,.67)
  },d,0,1)
  puff(-82,-10,1.39,1.23);puff(106,-6,.98)
  break
 case 'stall':
  cap('M-92 -131 L-82 -155 Q-80 -166 -61 -165 Q-32 -168 -11 -163 Q14 -170 39 -164 Q72 -170 82 -158 L94 -131 Q96 -124 86 -125 Q80 -114 70 -127 Q55 -121 49 -134 Q30 -130 25 -143 Q16 -151 12 -149 L-15 -149 Q-27 -145 -27 -139 Q-34 -126 -45 -133 Q-63 -121 -72 -132 Q-91 -119 -92 -131Z')
  line('M-80 -137 q9 -3 10 -9 M-52 -137 l9 -5 M49 -140 q10 8 15 4',shade,3)
  puff(-71,-3,1.14);puff(73,-2,.78)
  break
 case 'lamp':
  cap('M-27 -146 Q-26 -155 -11 -159 Q-11 -171 -1 -171 Q11 -172 11 -160 Q30 -155 26 -144 Q22 -138 15 -144 Q8 -141 5 -149 Q-4 -145 -8 -149 Q-19 -139 -27 -146Z')
  puff(-7,-2,.81)
  break
 case 'mail':
  cap('M-31 -84 Q-31 -100 -13 -102 Q1 -105 14 -99 L16 -91 Q6 -85 -3 -90 Q-16 -84 -19 -88 Q-28 -80 -31 -84Z')
  puff(5,-4,.97,.69)
  break
 case 'sign':{
  const {upper,lean,lift=0}=signRoutes[v]
  at(upper*2,-80-lift,()=>ledge(g,-42,-14,71,7),upper,lean-.053*upper,1)
  puff(-6,-2,.95)
  break
 }
 case 'watering':puff(-37,-35,.32,.25);puff(22,-14,.31,.21)
 }
}

// The shell rocks about the hook. Its striker pivots inside the glass,
 // and a lighter slip of paper trails the knot below the striker.
export function chime(hang,x,y,k,color,shelter=1){
 hang(x,y,[-33*k,-4*k,36*k,54*k],(c,air)=>{
  const {at,path,line,oval}=pen(c)
  const t=air.time
  const pull=sway(air,2.94)*shelter
  const bell=-.22*pull
  const clapper=-.28*striker(air)*shelter
  const paper=-shelter*(.52*sway(air,3.63,-.72)+.25*air.side*air.cloth)
  c.scale(k,k)
  oval(0,.1,2.18,2.21,'#ecd09a',ink,1.08)
  at(0,0,()=>{
   line('M0 1V11',ink,1.42)
   oval(0,9,2.26,2.67,'#f0be6d',ink,1.2)
   path('M-10 23 Q-7 20 -8 17 C-8 5 8 5 8 17 Q7 20 10 23Z','#afe0d8',ink,1.52)
   path('M-7 18Q-2 22 7 17L9 22H-9Z','#86bcb8',null)
   oval(0,22,9.36,2.31,'#87a59b',ink,1.24)
   at(-pull*1.92,0,()=>line('M-5 17 q0 -4 4 -5 M2 17 l2 2','#fffef0',1.85))
   at(0,13,()=>{
    line('M0 9V18',ink,1.38)
    oval(0,11,2.68,2.51,'#edb566',ink,1.16)
    at(0,17,()=>{
     const width=.92-.23*air.cloth*(1+Math.sin(t*4.29))
     const curl=.12*air.cloth*Math.sin(t*5.4+.7)
     c.transform(width,0,curl,1,0,0)
     path('M-4 0L4 -1 Q3 9 6 17L-2 19Q-5 8 -4 0Z',color,ink,1.25)
     line('M-.8 4l.6 5 M.8 12l.3 1.4','#fff6db',1.62)
     oval(0,1,1.08,1.05,ink)
    },1,paper-bell-clapper*.6)
   },1,clapper)
  },1,bell)
 })
}
function pumpkin({at,oval,path,line},fill){
 oval(0,0,20,4,'#7b603231')
 path('M-1 -21 Q-7 -29 0 -33 L5 -32 Q0 -27 4 -21Z','#8c955d',ink,1.6)
 for(const x of [-11,11,0])oval(x,-12,10.42,x?11.8:13.37,x?fill:'#ffbe69','#9b5e38',1.54,-x*.013)
 line('M-18 -13 q0 -4 3 -6 M-6 -13 q0 -7 4 -8','#ffe6a0',2.5)
 path('M1 -25 Q8 -34 16 -29 Q14 -21 1 -25Z','#9eaf75','#736841',1.37)
}
export function sprig(g,season){
 const {at,line,oval,path}=g
 const autumn=season==='autumn'
 line('M-2 -4 Q13 0 13 9 T21 27','#756a43',1.55)
 for(const [x,y,t] of [[4,-1,.71],[10,5,-1.58],[15,13,1.12],[15,20,-1.84]]){
  at(x,y,()=>path('M0 0 Q-9 -9 1 -17 Q10 -6 0 0Z',autumn?'#e7bb60':y<10?'#c3d882':'#97bb83','#69734a',1.32),.8,t)
 }
 for(const [x,y,k] of [[5,0,1],[18,24,.68]]){
  at(x,y,()=>{
   if(autumn)return maple(g,y?'#ffd878':'#e98954')
   for(let j=0;j<5;j++)at(0,0,()=>oval(0,-5,3.92,5,y?'#fff9db':'#ffb5ae','#a7705b',1.03),1,j*tau/5)
   oval(0,0,3.18,3.1,'#ffcc75','#976142',1.02)
  },k,.32)
 }
}

export function festoon(c,type,v=0,season='spring',hang){
 const g=pen(c),{at}=g
 if(season==='winter')return winter(g,type,v)
 const summer=season==='summer',autumn=season==='autumn'
 if(summer){
  const hooks=glassHooks(type,v)
  if(hooks)for(const [x,y,k] of hooks)chime(hang,x,y,k,v%2?'#ffb18e':'#82c8c5')
  return
 }
 function trail(x,y,k=1,d=1){
  at(x,y,()=>sprig(g,season),d*k,0,k)
 }
 function harvest(x,y,k=1){
  at(x,y,()=>pumpkin(g,'#eb8c4d'),k)
  at(x+20*k,y+1,()=>pumpkin(g,'#efae4c'),k*.59,.13)
 }
 switch(type){
 case 'shop':{
  const y=[-104,-130,-124,-131][v]
  for(const d of [-1,1])trail(d*[157,158,162,152][v],v===0?-146:y-7,1.16,-d)
  if(autumn)harvest([93,-90,69,-99][v],-1,[1.12,1.23,.96,.88][v])
  break
 }
 case 'mill':
  if(autumn)harvest(-93,-2,1.12)
  else trail(-80,-121,1.06)
  break
 case 'tent':
  if(autumn)harvest(78,-4,1.15)
  else trail(-35,-135,1.12)
  break
 case 'stall':
  if(autumn)harvest(-84,-1,.86)
  else for(const d of [-1,1])trail(d*76,-151,1,-d)
  break
 case 'mail':
  trail(24,-47,.76,-1)
  break
 case 'cart':
  if(autumn&&v===1)harvest(48,-1,.73)
  break
 case 'sign':
  trail(-4,-21,.59)
  break
 case 'stump':
  if(autumn)at(v===3?-13:12,-34,()=>maple(g),.8,.73,.53)
  break
 }
}
