import {groundMist} from '../../render/mist.js'
import {springWater} from './spring.js'
import {nightSky} from './summit.js'
import {pen,clamp,tau} from '../../render/pen.js'
import {creekY,creekBank,creekStart,bridge,banks,lake,spring,wet} from '../geography.js'
import {brush,rope,milk,snow,ice} from './brush.js'

// The stream emerges at the seam of two strata, drops into a basin,
// then spills over the broad lower face. Only the moving glints are
// redrawn each frame. The stone shelves stay in the terrain tiles.
const chute='M3223 854 Q3248 833 3301 842 C3341 849 3311 919 3340 966 L3356 993 L3195 995 Q3220 949 3223 854Z'
const runnel='M3201 972 C3265 950 3347 973 3383 991 Q3403 1000 3391 1031 C3365 1072 3458 1091 3451 1183 Q3367 1213 3179 1186 C3157 1134 3250 1089 3194 1046 Q3151 1002 3201 972Z'

export function headwaters(c,season){
 const {at,path,line,oval,frost,blade,r,winter}=brush(c,season,3172)
 const rock='#776952',water=winter?'#a3ced1':'#8ec6bf'
 function moss(x,y,k){
  at(x,y,()=>{
   if(winter){frost(0,0,.97,-.09);frost(27,1,.56);return}
   const pale=season==='autumn'?'#c6ae60':'#9db678'
   path('M-25 4 Q-25 -6 -14 -5Q-8 -11 -4 -6Q3 -16 11 -6Q21 -9 24 -2 Q22 4 8 3Q1 8 -9 4Q-13 7 -25 4Z',pale,'#718357',1.54)
   for(let i=0;i<3;i++)blade(-9+i*8,1,-.88+i*.76,.53+r()*.49)
   line('M8 -4l4 1M-18 1l5 -1','#e6e8a7',2.31)
  },k)
 }
 path('M3096 1257 Q3022 1229 3145 1093Q3071 1018 3111 955Q3120 901 3191 875Q3236 816 3282 826Q3339 813 3366 867 Q3455 894 3449 973 Q3494 1081 3478 1109 Q3586 1199 3507 1253 Q3349 1192 3096 1257Z','#a8987c',rock,2.61)
 path('M3184 863 Q3216 811 3276 827 Q3357 814 3363 895Q3316 923 3205 911Z','#736654',rock,2.51)
 path(chute,water,'#71998a',2.26)
 path('M3229 853 Q3244 849 3262 850Q3254 951 3244 991L3213 994 Q3223 936 3229 853Z','#aadecf',null)
 line('M3233 850Q3264 834 3301 847Q3313 849 3314 870 M3281 860Q3279 903 3288 948 M3245 884L3231 958','#e4fff1',3.92)
 path(runnel,water,'#67877e',2.54)
 path('M3176 1007Q3249 1056 3352 1009 Q3363 1041 3351 1065 Q3258 1058 3224 1144C3243 1067 3194 1041 3176 1007Z','#6aa5aa88',null)
 line('M3186 1008 Q3242 1051 3327 1024 M3236 1094Q3240 1113 3216 1131M3372 1083Q3420 1110 3424 1143M3343 1084L3351 1095','#d3f1da',3.27)
 for(let j=0;j<11;j++)oval(3208+11*j,980+8*Math.cos(j*1.5),10+r()*13,6+r()*6,j%3?'#ecf9e3':'#bbebd9')
 // Break up the two banks with long slabs, round boulders and overhangs.
 path('M3116 1024 Q3091 983 3146 952Q3145 913 3163 868Q3188 837 3227 837 Q3251 858 3224 893L3214 955Q3192 1021 3116 1024Z','#b9a98d',rock,2.42)
 path('M3124 990L3167 946L3160 891Q3174 916 3203 908L3207 954Q3156 1018 3124 990Z','#988a77',null)
 line('M3148 951Q3161 948 3176 937 M3164 877Q3173 849 3201 845M3215 876L3210 891','#e7cfac',3.3)
 path('M3307 859 Q3315 827 3357 843 Q3414 847 3442 889 Q3441 929 3411 945 L3444 995 Q3461 1046 3396 1043Q3392 993 3342 976 Q3327 933 3334 883Z','#c6b092',rock,2.5)
 path('M3319 862Q3368 900 3425 874L3415 910L3395 925L3403 962 Q3360 941 3353 948L3341 884Z','#a59179',null)
 line('M3336 852Q3377 839 3411 871 M3371 936l13 6 M3410 947l-25 4 M3360 967l7 6','#f0d7aa',3.14)
 path('M3052 1186Q3043 1149 3102 1112C3075 1070 3087 1008 3137 984Q3152 963 3194 970 Q3216 980 3200 1026L3237 1070 Q3233 1119 3162 1189 Q3046 1238 3052 1186Z','#b7a588',rock,2.65)
 path('M3096 1060L3114 1013Q3163 1050 3196 1012 Q3181 1061 3205 1084 L3121 1120Z','#98856d',null)
 line('M3114 1019L3141 984 Q3177 965 3190 984 M3101 1112Q3149 1105 3164 1084 M3189 1058l8 -19','#e9d4b1',3.4)
 path('M3388 1026 Q3442 975 3476 1015 Q3528 1031 3507 1104 Q3577 1127 3553 1191 Q3518 1237 3465 1198Q3411 1145 3408 1110 Q3374 1071 3388 1026Z','#bfaf92',rock,2.69)
 path('M3398 1048Q3435 1081 3457 1044L3490 1085L3477 1119Q3427 1133 3401 1081Z','#a1927d',null)
 line('M3405 1026Q3438 1004 3453 1019 M3478 1031l18 19 M3508 1104l-17 9',rope,3.44)
 for(const [x,y,k] of [[3190,847,.93],[3354,845,1.21],[3415,948,.72],[3155,974,1.23],[3117,1110,1.38],[3472,1020,1.06],[3527,1130,.94],[3418,1120,.75]])moss(x,y,k)
}

function currents(c,t,sky){
 const {oval,line}=pen(c),tick=t*(wet(sky)?1.3:sky.season==='winter'?.68:1)
 for(let j=0;j<12;j++){
  const u=(tick*(.47+.041*(j%8))+j*.238)%1
  const x=3239+(j*17)%68+(j%2?1:-1)*u*u*9,y=852+119*u*u
  line('M'+x+' '+y+'l'+(j%2?1:-1)+' '+(8+u*18),'#fffce8ba',2.56+j%3)
 }
 for(let j=0;j<7;j++){
  const u=(tick*.74+j*.367)%1
  const x=3218+(j*23)%98,y=981-72*u*(1-u)
  oval(x,y,2.19,3.6,'#ffffefe6')
 }
 for(let j=0;j<19;j++){
  const u=(tick*(.28+j%4*.029)+j*.6123+.12*Math.cos(j*3.4))%1
  const x=3226+(j*47)%129+43*u+15*Math.sin(3.83*u),y=994+163*u
  const dx=4+5*Math.sin(u*11)
  line('M'+x+' '+y+'q'+dx+' 6 '+(dx*.7)+' '+(7+j%4*3),'#f4ffe7c9',1.81+j%3*.6)
 }
}

function cascade(c,t,sky){
 const {path,line,oval,at}=pen(c),winter=sky.season==='winter',rain=wet(sky)
 const falls='M-140 -260Q-140 -279 -118 -282 Q-25 -294 128 -280 Q147 -277 142 -241 Q137 -86 177 6 Q84 19 -2 16Q-117 29 -178 6Q-136 -80 -140 -260Z'
 const water=sky.afterRain||rain?1.13:winter?.79:1
 const tick=t*(rain?1.24:winter?.82:1)
 for(const dir of [-1,1])at(0,0,()=>{
  path('M-252 3Q-300 -19 -274 -75Q-260 -114 -228 -114 Q-237 -154 -210 -183Q-215 -223 -184 -240Q-184 -272 -140 -289Q-51 -306 -33 -267L-67 -13Z','#ac9b80','#76654c',2.74)
  path('M-273 -56Q-273 -80 -244 -107Q-203 -104 -188 -136L-180 -85L-204 -30L-255 -9Z','#8c7d6d',null)
  path('M-239 -159Q-209 -181 -202 -187Q-183 -230 -151 -231L-105 -181Q-127 -131 -175 -132Q-226 -134 -239 -159Z','#bfb091','#76694e',2.13)
  line('M-231 -150Q-219 -165 -201 -169M-252 -83l14 -12 M-162 -251l15 -12 M-152 -180l7 -6',rope,3.37)
  path('M-242 -32Q-236 -87 -195 -66 Q-156 -80 -137 -21 Q-114 -13 -124 7Q-166 28 -249 3Z','#c2b495','#796853',2.64)
  line('M-222 -55q14 -10 25 -4 M-253 -19l-4 8 M-156 -40l4 6',milk,2.68)
  if(winter){
   path('M-240 -33Q-230 -79 -194 -69Q-165 -78 -145 -44Q-150 -36 -170 -40Q-179 -28 -196 -36Q-215 -27 -222 -38Z',snow,ice,1.8)
   line('M-249 -110q14 -9 32 -5 M-205 -189l19 -16 M-166 -272l21 -6',snow,6.87)
  }
 },dir<0?-1.03:.963,0,dir<0?1.044:.968)
 path('M-278 -74 Q-304 -64 -301 -33 Q-320 -17 -305 1Q-269 9 -219 2Q-199 -16 -222 -39L-247 -70Z','#baa991','#766549',2.56)
 line('M-289 -50Q-271 -75 -252 -64 M-237 -42l18 23',rope,3.02)
 path('M195 -165Q197 -211 244 -198Q271 -180 267 -145 Q299 -132 293 -87 Q262 -78 213 -86Q229 -120 195 -165Z','#b7a486','#776452',2.53)
 line('M211 -181l14 -9 M265 -147l-22 11 M277 -125l9 17',rope,3.32)
 if(winter){
  line('M-289 -54Q-273 -81 -247 -69M210 -184Q238 -212 260 -178',snow,8.31)
 }else{
  for(const [x,y] of [[-267,-70],[-220,-176],[216,-90],[235,-198]]){
   for(const d of [-1,1])oval(x+6*d,y-4,5,13,'#93af75','#707852',1.58,d*.71)
  }
 }
 at(0,0,()=>{
  path(falls,'#8ac8c9','#6c9593',2.73)
  c.save();c.clip(new Path2D(falls))
  for(let j=0;j<18;j++){
   const x=-149+j*17
   line('M'+x+' -285 Q'+x+' -121 '+x*1.24+' 17',j%3?'#d5f4e588':'#70b3b5aa',7+j%5)
  }
  // Each thread accelerates as it falls. Start its replacement above
  // the edge, where the white lip hides the start of the next cycle.
  for(let j=0;j<30;j++){
   const d=-136+(j*37)%274
   const u=(j*.3543+tick*(.54+.04*(j%8)))%1
   const y=-327+371*u*u,span=15+u*(30+j%5*14)
   const x=d*(1+u*u*u*.19)+Math.cos(tick+j)*3.4
   const width=1.7+(j%5)*.74
   line('M'+x+' '+y+' q'+(d*u*.031)+' '+(span*.49)+' '+d*u*.13+' '+span,'#f4fff1cf',width)
   if(j%4===0)oval(x+7,y-14,2.73,7,'#faffefb6')
  }
  c.restore()
  line('M-123 -274Q-96 -282 -46 -278Q-15 -279 -16 -223 M17 -279 Q57 -287 92 -272Q115 -270 114 -235','#effde4',5.72)
  if(winter){
   for(const x of [-135,-118,97,118,134])at(x,-272,()=>{
    path('M-10 0Q-7 45 -2 106Q6 80 10 0Z','#d5eff2','#92b9c1',1.79)
    line('M-5 7L-3 59',snow,2.61)
   },1,0,.62+.27*Math.cos(x))
  }
 },water,0,1)
 for(let i=0;i<3;i++){
  const u=(tick*.42+i/3)%1
  c.globalAlpha=1-u
  oval(0,7+u*11,158*water+u*122,24+u*47,null,'#e8f9df',3.08)
 }
 c.globalAlpha=1
 oval(1,5,192*water,23,'#f4fce6')
 for(let i=0;i<15;i++){
  const x=(i-7)*23*water,k=1+.12*Math.sin(tick*3+i)
  oval(x,3+5*Math.cos(i*3+tick*2),(17+i%4*3)*k,(10+8*(i%3))*k,i%3?'#fffceb':'#caf0e1')
 }
 for(let i=0;i<29;i++){
  const v=(tick*(.8+i%4*.21)+i*.371)%1
  oval((i%2?1:-1)*water*(12+i*4+v*41),-8-(1-v)*v*(98+i%5*45),4-v*2,6-v*2,'#f8fff2cb')
 }
 if(sky.rainbow){
  c.save();c.globalAlpha=.43
  for(let j=0;j<5;j++){
   c.beginPath();c.ellipse(-27,-9,219-j*5,110-j*6,-.09,Math.PI,2*tau*.5)
   c.strokeStyle=['#fda78a','#ffd585','#f7f8af','#94e1c1','#aca7e3'][j];c.lineWidth=5.8;c.stroke()
  }
  c.restore()
 }
}
function vapor(c,t,x,y,radius,n,sky){
 const {at,path,oval,line}=pen(c)
 const wind=sky.kind==='storm'?93:22,cold=sky.season==='winter'
 for(let i=0;i<n;i++){
  const u=(t*(.11+i%3*.033)+i*1.618)%1
  const k=11+u*33
  const px=x+radius*Math.cos(i*16)+Math.sin(i+t+u*4)*15+u*wind
  const py=y+18*Math.sin(i*12)-u*(cold?145:104)
  c.save();c.globalAlpha=.51*Math.sin(Math.PI*u)*(cold?1:sky.season==='summer'?.4:.8)
  oval(px,py,k*1.45,k*1.14,'#fffef5ae')
  if(i%3===0)at(px,py,()=>line('M-1 -42 C-25 -14 19 -15 0 12','#ffffffb8',3.84),.78,.27)
  c.restore()
 }
}
export function valleyWater(c,t,sky,view){
 const {has}=view,{at,oval,line,path}=pen(c)
 const winter=sky.season==='winter'
 if(has(3300,1500,697)){
  for(let i=0;i<96;i++){
   const a=1511+328*(.5+.49*Math.cos(43*i)),[l,r]=banks(lake,a)
   const x=l+(r-l)*(.5+.43*Math.cos(27*i))+14*Math.cos(.84*t+i)
   const k=clamp(.39+.61*Math.sin(t*1.54+i))
   if(k<.05)continue
   oval(x,a,3+16*k,1.3,'#ffffe3aa')
   if(i%4)oval(x-16,a+6,6*k,1.35,'#e1f4d599')
  }
  if(!winter&&!wet(sky)){
   for(let i=0;i<8;i++){
    const a=t*.096+i*11
    at(3258+259*Math.cos(a),1664+73*Math.sin(a)+Math.sin(89.15*i)*39,()=>{
     path('M-14 0Q-2 -9 9 -3L16 -7L16 6L9 3 Q-4 8 -14 0Z','#39726e61',null)
     oval(-6,-1,1.26,1.1,'#cce0ba')
    },.74+.23*Math.cos(i),Math.atan2(-.42*Math.cos(a),Math.sin(a))+.14*Math.sin(t*5+i))
   }
  }
  currents(c,t,sky)
  at(3315,1450,()=>cascade(c,t,sky))
  vapor(c,t,3315,1460,134,11,sky)
 }
 if(view.bottom>1724 && view.left<2910){
  const span=2900-creekStart,count=Math.ceil(span/30)
  for(let i=0;i<count;i++){
   const x=2900-((i*193.76+t*(29+i%3*6.93))%span)
   if(x<view.left-64||x>view.right+64||Math.abs(x-bridge.x)<145)continue
   const drift=.64*Math.cos(i*12),centre=creekY(x)
   const y=centre+(creekBank(x,Math.sign(drift))-centre)*Math.abs(drift)
   if(!has(x,y,64))continue
   const tilt=Math.atan2(creekY(x+8)-creekY(x-8),16)
   at(x,y,()=>line('M-23 0q9 5 27 0m8 -1l12 -2','#ebf4de88',1.93),
    (.52+.33*Math.sin(i*5))*clamp((2900-x)/78),tilt)
  }
 }
 const {x,y,rx}=spring
 if(!has(x,y,365))return
 for(let i=0;i<13;i++){
  const k=(t*.43+i*.17)%1
  c.globalAlpha=(1-k)*.83
  oval(x+(rx-66)*Math.sin(i*13.32),y+40*Math.cos(i*12),6+k*39,2+k*12,null,milk,1.82)
 }
 c.globalAlpha=1
 springWater(c,t)
 vapor(c,t,x,y+6,162,24,sky)
}
export function valleyAir(c,t,sky,view){
 const {top,has}=view
 nightSky(c,t,sky,view)
 if(sky.kind==='fog')return
 if(sky.mist>.09||top<523)for(let i=0;i<31;i++){
  const x=-1577+((531*i+8.37*t)%8560),y=243+Math.cos(i*55)*151+(i%3===0?sky.mist*3231:0)
  if(!has(x,y,624))continue
  groundMist(c,{x,y,id:i%6,w:825+95*Math.sin(i*2),h:190+35*Math.cos(i+t*.22),opacity:sky.daylight*(.22+sky.mist*.54)})
 }
}
