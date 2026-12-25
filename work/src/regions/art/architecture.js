import {pennant} from '../../scenery/bunting.js'
import {lantern,shellString} from './hanging.js'
import {brush,ink,wood,oak,shade,rope,milk,rust,lagoon,pine,slate,gold,snow,ice,pink} from './brush.js'

function joinery(c,season,seed){
 const g=brush(c,season,seed)
 const {paint,trace,at,line,oval,box,path,blade,bloom,shadow,plank,winter,autumn,r,frost}=g
 function chimney(x,y){
  at(x,y,()=>{
   paint('M-19 82L-18 10 Q-9 9 18 10L20 84Z','#d79675')
   paint('M-22 13 Q-27 -1 -20 -2Q3 -4 22 -1 Q27 12 22 13Z','#e2aa89',2)
   trace('M-16 27H0 V14 M18 36 L0 36 M10 36 L10 49 M-17 47 L-4 47',1.44,shade)
   trace('M-18 3 l16 -1 M-13 17v5',1.9,milk)
   if(winter)frost(0,-2,1.16)
  })
 }
 function window(x,y,k=1,shutters=false){
  at(x,y,()=>{
   if(shutters)for(const s of [-1,1])at(0,0,()=>{
    path('M30 -11 L43 -20 Q49 -22 49 -15 L49 23 L31 30Z',pine,ink,1.91)
    line('M34 -7 l11 -5 M34 2 l11 -4 M34 11 l11 -4 M34 19 l11 -3','#d7d2a4',1.52)
   },s,0,1)
   paint('M-33 29 L-32 -7Q-31 -35 -5 -34Q32 -37 32 -10 L33 29Z','#cb996e')
   paint('M-27 25 L-27 -9Q-26 -29 -4 -28 Q27 -31 27 -10 L27 25Z','#ffe3a1',1.7)
   path('M-23 -10 Q-21 -27 -6 -24 L-23 2Z','#fff2c2',null)
   trace('M0 -28L.5 25 M-26 -5 Q-3 -6 26 -5',2.55)
   paint('M-35 26 Q-9 25 35 26 Q40 31 35 35 Q-10 37 -35 35Q-40 30 -35 26Z','#e5bd8b',1.97)
   line('M-20 30 H-6 M-13 -18 L-17 -11',milk,1.94)
   if(winter)frost(16,25,.78)
  },k)
 }
 function round(x,y,k,frame=oak){
  at(x,y,()=>{
   oval(0,0,34,33,frame,ink,2.43);oval(0,0,27,26,'#ffdf9b',ink,1.78)
   trace('M-26 -2 Q0 -1 26 -2 M0 -26L1 26',2.17)
   trace('M-17 -11L-11 -18 M-13 -8l3 -3 M7 13l6 -5',2.21,milk)
   trace('M-29 -8 Q-27 -22 -11 -27',1.89,milk)
   if(winter)frost(-3,-31,.92,-.09)
  },k)
 }
 function door(x,y,color){
  at(x,y,()=>{
   paint('M-40 1L-39 -66Q-39 -108 3 -107Q40 -106 39 -66L39 1Z',wood)
   paint('M-33 0L-32 -65Q-32 -101 2 -100Q35 -99 32 -64L33 0Z',color)
   trace('M-24 -48L-24 -68Q-24 -90 0 -91Q23 -91 23 -67L23 -48Z',4,shade)
   paint('M-23 -48L-23 -68Q-23 -90 0 -89Q23 -89 23 -67L23 -48Z','#ffe4a2',1.81)
   trace('M0 -89L1 -48 M-22 -66Q-2 -67 22 -66',2.07)
   trace('M-22 -84 Q-17 -93 -6 -94 M-26 -58l0 6',1.87,milk)
   oval(21,-33,4.3,4.7,gold,ink,1.96)
   line('M-22 -37L-22 -12L9 -13',shade,1.41)
   paint('M-45 -5L42 -6L50 4Q47 8 39 7L-48 7Q-51 6 -45 -5Z','#ecd8b7')
   paint('M-50 5Q-13 4 48 5L55 11Q56 15 52 16Q2 18 -55 16 Q-57 12 -50 5Z','#e5c99f',1.93)
   trace('M-46 9L1 9',1.94,milk)
   if(winter)frost(-37,3,.65)
  })
 }
 function planter(x,y,k=1){
  at(x,y,()=>{
   shadow(0,1,32,6)
   paint('M-23 -28L-17 -2Q-4 2 17 0L23 -30Z','#d88563',1.98)
   paint('M-25 -30Q-11 -33 23 -31Q28 -28 24 -22L-25 -21Q-28 -25 -25 -30Z','#edaa80',1.8)
   for(let n=0;n<5;n++){
    const h=35+r()*15,dx=11*(n-2)
    line('M0 -31L'+dx+' '+(-h),pine,2)
    blade(dx*.63,-34,dx*.048,.83,autumn?'#b3a16e':'#a9b878')
    if(!winter)bloom(dx,-h,.7+r()*.29,n%2?milk:undefined)
   }
   if(winter)frost(0,-32,1.14)
   trace('M-16 -17L-13 -9 M-11 -13l1 4',1.8,'#ffdfbe')
  },k)
 }
 function walls(k=1,color='#f5deb8'){
  shadow(0,0,176*k,22)
  at(0,0,()=>{
   paint('M-149 -157Q-131 -177 145 -160L149 -6Q101 5 -149 -3Z',color)
   path('M-147 -159 L143 -159 L145 -107 Q24 -92 -146 -107Z','#a16e4133',null)
   paint('M-150 -23 Q-70 -25 149 -22L149 0Q37 3 -150 0Z','#c8a788',2.04)
   for(let i=-3;i<4;i++)line('M'+(i*40+2)+' -19l'+(i%2?1:-2)+' 17','#957153',1.45)
   line('M-145 -18 Q-119 -19 -98 -18 M56 -17 H95','#fce3b6',1.92)
   for(const x of [-144,144])at(x,-22,()=>plank(0,-57,112,11,Math.PI/2))
  },k,0,1)
 }
 function lowRoof(color,band=milk){
  paint('M-179 -116Q-146 -163 -134 -217 Q-95 -225 37 -222L132 -216Q148 -158 179 -120 Q174 -110 156 -111Q-15 -109 -179 -116Z',color,2.7)
  for(let j=-4;j<=4;j++){
   const x=j*29
   line('M'+x+' -214q'+(x*.055)+' 52 '+(x*.22)+' 91',ink+'a8',1.82)
  }
  line('M-122 -211Q-100 -214 -74 -213 M90 -209L115 -207',band,2.4)
  paint('M-177 -123Q-33 -117 177 -123Q188 -119 178 -111Q89 -106 -177 -112Q-185 -116 -177 -123Z',band,2.37)
  if(winter){
   paint('M-176 -120Q-153 -158 -133 -220 Q-83 -230 135 -220 Q149 -160 174 -122 Q147 -122 128 -130 Q105 -115 86 -128Q70 -138 59 -125Q36 -113 10 -129Q-35 -137 -61 -127Q-88 -116 -94 -129Q-106 -139 -118 -126 Q-134 -113 -152 -125Z',snow,1.97,ice)
   line('M-136 -151 Q-121 -144 -117 -149 M91 -175q14 1 19 -4 M105 -143 q7 5 18 -1','#ccdee1',2.21)
  }
 }
 return {...g,chimney,window,door,planter,walls,lowRoof,round}
}
export function station(c,v,seed,season,hang){
 const {at,oval,line,paint,trace,window,door,planter,walls,chimney,lowRoof,plank,winter,frost}=joinery(c,season,seed)
 const hill=v==='valley',roof=hill?'#c87852':'#69928d'
 chimney(107,-241)
 walls(1.065,hill?'#f3c995':'#ffe5b8')
 lowRoof(roof,hill?'#e6a467':'#9bbfb1')
 for(const dir of [-1,1]){
  window(dir*102,-66,.99)
  at(dir*148,-13,()=>{
   paint('M-6 1L-7 -100L6 -99L8 -1Z',wood)
   paint('M-11 -12H10L12 4H-12Z',oak,1.9)
   trace('M2 -93V-52 M-1 -44V-25',1.59,rope)
  })
 }
 // A small clock tower interrupts the long roof and casts a narrow lip.
 paint('M-67 -109L-67 -176Q-62 -244 0 -245Q66 -244 67 -175L66 -109Z',hill?'#ffedcb':'#ffefca')
 paint('M-81 -155Q-63 -171 -60 -202Q-51 -259 1 -258Q55 -254 63 -198Q67 -171 79 -155L65 -155Q47 -170 48 -197Q39 -242 0 -241Q-43 -241 -48 -198Q-50 -164 -69 -153Z',roof)
 if(winter){
  frost(0,-256,1.26);frost(35,-244,.62,.53);frost(-37,-243,.84,-.49)
 }
 oval(0,-190,38,37,'#bd8961',ink,2.32)
 oval(0,-190,31,31,milk,ink,1.98)
 for(let j=0;j<12;j++)at(0,-190,()=>line('M0 -27L0 -23',ink,j%3?1.61:2.9),1,j*Math.PI/6)
 // Hands are drawn against the same display clock as the post office.
 at(0,-135,()=>plank(0,0,137,26,-.013,hill?'#8b5c46':'#4c786f'))
 at(0,-134,()=>{
  for(const x of [-52,51])oval(x,0,2,2,rope)
  for(const dir of [-1,1])at(0,0,()=>{
   trace('M13 0Q29 6 38 -1M22 2l3 -5M28 2l5 4M30 2l3 -5',1.84,milk)
  },dir,0,1)
  trace('M-9 4Q2 2 8 4L6 -4L-7 -6Z M-5 -6V-9 M5 -4V-7',1.84,milk)
  for(const x of [-6,5])oval(x,6,2.24,2.1,milk)
 })
 if(hill){
  for(const d of [-1,1])at(d*106,-107,()=>{
   paint('M-42 -14L-30 -36Q-5 -44 32 -35L43 -10L41 -6L-40 -5Z','#b76145',1.98)
   for(let i=-1;i<=1;i++)trace('M'+(i*18)+' -33l'+(i*4)+' 20',1.51,shade)
   if(winter)frost(-9,-37,1.16,-.07)
  })
  paint('M82 -64L123 -65L122 -35L82 -34Z',milk,1.7)
  trace('M103 -65V-36 M82 -56H123 M86 -50h11 M89 -43l6 0 M108 -50h9 M108 -44l7 0',1.3,shade)
  trace('M87 -60h10 M110 -60h9',2.2,rust)
  trace('M0 -257L1 -282',2.65)
  pennant(hang,1.45,-275,31,14,lagoon,true)
 }else{
  trace('M-111 -204l3 18m-15 -10l5 30 M108 -207l9 46',1.7,'#b0d1bc')
  for(const s of [-1,1])lantern(hang,s*154,-93,1.04)
 }
 door(0,0,hill?'#bc6947':'#639491')
 planter(-157,2,.91);planter(157,5,.88)
}
export function lodge(c,v,seed,season,hang){
 const {at,oval,path,line,paint,trace,window,door,planter,walls,chimney,lowRoof,blade,plank,winter,frost,round,bloom,r}=joinery(c,season,seed)
 const studio=v==='studio',herb=v==='herb',roof=studio?'#8b9bae':herb?'#91a376':'#c87e59'
 chimney(studio?-117:108,studio?-258:-248)
 walls(1,herb?'#f2deba':'#e9ba8c')
 for(let i=0;i<6;i++){
  const y=-30-16*i
  line('M-143 '+y+' q150 2 287 -1','#955f486d',1.8)
  for(const x of [-145,144]){oval(x,y-4,8.4,7.55,oak,ink,1.58);oval(x,y-4,4.6,3.51,null,shade,1)}
 }
 if(herb){
  for(const s of [-1,1])round(s*97,-69,.97,pine)
 }else if(studio){
  for(const s of [-1,1])at(99*s,-67,()=>{
   paint('M-38 28L-37 -30L38 -31L39 28Z',oak)
   paint('M-31 22L-32 -25L31 -24L33 23Z','#fddba2',1.65)
   line('M-31 -8H30 M-11 -24L-11 22M12 -24L12 22',ink,2)
   plank(0,27,86,9,.016)
   for(const x of [-21,1,21])at(x,-9,()=>{
    paint('M-7 -1H7L8 15H-7Z',milk,1.1)
    path('M-5 1H5V11H-5Z',x<0?slate:x?rust:pine,null)
    line('M-4 8l4 -4 5 5',milk,1.68)
   },.97,x*.007)
  })
 }else for(const s of [-1,1])window(96*s,-69,.97,true)
 door(0,0,herb?pine:studio?'#8b7160':rust)
 for(const x of [-55,55])plank(x,-70,115,10,Math.PI/2,wood)
 if(herb){
  for(let i=0;i<5;i++)blade(-99+i*10,-31,i*.42-1,1.27)
  planter(139,5)
 }else{
  planter(-150,2,.92)
  if(!studio)planter(153,6,.77)
 }
 if(herb){
  paint('M-179 -118Q-137 -135 -121 -208Q-80 -255 35 -243Q126 -239 132 -196Q144 -136 174 -121Q177 -111 147 -112Q136 -102 107 -111Q96 -103 76 -111Q64 -100 39 -112Q4 -98 -18 -114Q-64 -98 -85 -111Q-112 -99 -140 -114Q-175 -100 -179 -118Z',roof)
  for(let j=-5;j<=5;j++){
   const x=j*23
   line('M'+x+' -201 q'+x*.07+' 38 '+x*.27+' 64 M'+(x*1.18)+' -145l'+x*.11+' 17',pine,1.93)
   line('M'+(x+8)+' -192l'+x*.085+' 21',rope,1.43)
  }
  if(winter){
   paint('M-163 -137 Q-130 -158 -120 -211 Q-86 -251 24 -246Q124 -245 134 -195Q144 -148 166 -130Q149 -136 138 -132Q111 -143 106 -137Q91 -125 77 -146L-92 -149Q-92 -121 -118 -133Q-139 -126 -141 -140Q-150 -134 -163 -137Z',snow,1.69,ice)
   frost(-102,-140,1.15,-.17);frost(125,-139,1.19)
  }
  for(const x of [-143,-123,-98,102,121,144])at(x,-109,()=>{
   for(const s of [-1,0,1])blade(0,6,3.06+s*.37,.7+r()*.54,s?pine:'#a59a58')
   line('M-4 7l7 -1 M0 7 L1 -2',shade,1.82)
  },.82,.1*r())
 }else{
  lowRoof(roof,studio?'#b9b6b9':'#e7986d')
  if(studio){
   for(const d of [-1,1])at(d*105,-166,()=>{
    paint('M-32 18 L-21 -19L16 -20L29 17Z',milk,1.9)
    paint('M-24 14L-17 -13L11 -13L22 13Z','#aec9c9',1.89)
    line('M0 -13V13 M-19 1H17',ink,1.65)
    trace('M-13 -4l4 -6 M-12 10l3 -4',2.13,milk)
    if(winter)frost(0,-17,1.18)
   },d,0,1)
  }else{
   lantern(hang,149,-91,1.02)
   for(let j=0;j<8;j++){
    const x=-129+j*9
    blade(x,-32,-.53+r(),.94)
    if(!winter)bloom(x,-48+r()*6,.64+j%2*.21,j%2?milk:gold)
   }
   plank(-96,-32,82,14,-.009,rust)
  }
 }
 // A projecting dormer with a different sign for each workshop.
 at(0,herb?-15:studio?4:0,()=>{
 paint('M-63 -109L-64 -181L-1 -242L68 -178L62 -111Z',milk)
 for(const x of [-55,54])plank(x,-139,56,9,Math.PI/2,wood)
 paint('M-85 -165 Q-62 -189 -8 -248Q-3 -256 6 -247Q48 -202 86 -169Q91 -162 82 -158Q74 -153 60 -166L0 -224L-58 -166Q-81 -146 -85 -165Z',roof,2.53)
 if(winter)paint('M-87 -166Q-56 -206 -9 -251Q-3 -258 4 -255Q51 -210 89 -169Q90 -160 81 -165 L63 -179 Q56 -178 51 -187 L1 -234 Q-3 -243 -10 -232 L-45 -196Q-53 -185 -61 -184L-77 -166Z',snow,1.77,ice)
 oval(0,-163,35,33,oak,ink,2.05);oval(0,-163,29,27,milk,shade,1.67)
 at(0,-163,()=>{
  if(studio){
   paint('M-18 -10L-6 -10L-4 -15L6 -15L8 -10L19 -9L19 13L-18 13Z',slate,1.94)
   oval(0,1,9,8.7,milk,ink,1.92);oval(0,1,6,6,ink);oval(2,-2,2.28,2,milk)
   line('M-13 -5h3',milk,2.67)
  }else if(herb){
   for(const d of [-1,1])blade(-1,2,d*.83,.97)
   blade(0,5,.1,1.18,pine);trace('M-1 2v15',2.87,shade)
  }else{
   path('M-4 19v-15h7l2 15Z',wood,ink,1.5)
   paint('M0 -21 L12 -5 L8 -5 L18 10Q0 14 -17 9L-7 -4 L-11 -4Z',pine,1.98)
  }
 })
 },studio?.85:herb?.86:1.12,0,studio?1.12:1)
 if(winter)frost(144,-104,.81)
}
export function seaside(c,v,seed,season,hang){
 const {at,path,line,oval,paint,trace,window,door,planter,walls,chimney,lowRoof,plank,shell,fish,winter,frost,round}=joinery(c,season,seed)
 const shop=v==='shell',galley=v==='eat',roof=shop?'#e69573':galley?'#77a99c':'#7196a8'
 if(!shop)chimney(108,-251)
 walls(1,shop?'#ffe6ca':galley?'#ffe4ae':'#fff2d5')
 for(const x of [-96,94]){
  if(shop)round(x,-65,.93,'#d39072')
  else if(!galley && x<0)round(x,-64,.86,slate)
  else window(x,-68,.97,galley)
 }
 door(0,0,shop?'#7eb6ad':galley?'#c37e4e':wood)
 if(shop){
  paint('M-176 -119 Q-152 -139 -141 -173 Q-99 -256 -22 -224 Q41 -269 103 -219 Q137 -198 155 -151 L179 -122Q175 -103 146 -109 Q123 -99 100 -116Q74 -102 49 -117Q21 -101 -1 -117Q-31 -99 -54 -116Q-85 -106 -109 -113Q-137 -101 -150 -114 Q-166 -108 -176 -119Z',roof,2.62)
  trace('M-150 -114Q-140 -137 -129 -157 M-109 -113Q-96 -179 -44 -205 M-54 -116Q-42 -172 -26 -187 M49 -117Q42 -167 19 -200 M100 -116Q74 -192 47 -209 M146 -109Q124 -170 95 -182',1.79,'#925d4b')
  shell(0,-171,2.88,-.021,milk)
  for(const dir of [-1,1]){
   for(let i=0;i<7;i++)oval((51+i*12)*dir,-119+12*Math.sin(i*.553),3.6,3.65,i%3?milk:gold,ink,1.3)
   shellString(hang,dir)
  }
  if(winter)for(const [x,y,k,s] of [[-82,-220,1.41,-.3],[-35,-224,1,0],[24,-240,1.61,0],[76,-233,1.2,.36],[125,-197,.83,.65]])frost(x,y,k,s)
  planter(-146,2,.78);planter(145,1,.88)
 }else{
  lowRoof(roof,galley?'#a5c7af':'#90b5bc')
  paint('M-73 -110 L-68 -182 L-7 -251 Q-2 -258 6 -250 L72 -183 L73 -110Z',milk)
  paint('M-92 -147 C-36 -198 -49 -247 -9 -266 Q-1 -269 7 -263 C45 -241 44 -196 92 -155 Q95 -143 83 -147 Q37 -175 9 -233 Q0 -251 -9 -232 Q-44 -166 -82 -143Q-93 -136 -92 -147Z',roof)
  if(winter)for(const [x,y,s] of [[0,-265,0],[26,-242,.9],[-25,-244,-.94]])frost(x,y,1.14,s)
  if(!galley){
   oval(0,-169,33,33,oak,ink,2.24)
   oval(0,-169,26,26,'#a0c7ce',ink,1.72)
   trace('M-25 -169H26M1 -195L0 -143',3.5,milk)
   trace('M-12 -179L-9 -183 M6 -156L15 -165',2.36,'#fff7db')
   at(-132,-68,()=>{
    line('M-9 -22 Q1 -47 13 -23',shade,2.68)
    oval(0,0,23,22,milk,ink,2.27);oval(0,0,11,10,'#f7d8a1',ink,2)
    for(let i=0;i<4;i++)at(0,0,()=>line('M-4 -16.5 Q0 -18 4 -16.5',rust,10.13),1,.31+i*Math.PI/2)
   },.74)
   lantern(hang,58,-84,.93)
   planter(141,1,.87)
  }else{
   oval(0,-170,38,32,oak,ink,2.17);oval(0,-170,32,27,milk,shade,1.74)
   fish(0,-170,1.45,-.21,rust)
   for(let j=-4;j<=4;j++)at(j*33,-114,()=>{
    paint('M-14 -13L14 -13L17 4Q18 17 2 17Q-16 19 -17 4Z',j%2?milk:'#e58960',1.66)
    trace('M-11 6 Q-8 14 1 13',1.41,j%2?'#efd596':milk)
   },1,.009*j)
   planter(139,4,.95)
  }
 }
}
export function lighthouse(c,seed,season){
 const {at,path,line,box,oval,paint,trace,window,door,planter,plank,shadow,winter,frost}=joinery(c,season,seed)
 shadow(61,-2,184,24)
 at(149,-1,()=>{
  paint('M-80 -123L64 -115 L71 -5L-80 0Z','#f9deaf')
  paint('M-92 -105 Q-90 -132 -62 -169 L40 -170Q52 -136 87 -111Q69 -95 -92 -105Z',rust)
  for(let i=-2;i<=2;i++)line('M'+(i*21)+' -165l'+(i*6)+' 55','#975844',1.81)
  window(3,-56,.96)
  planter(69,3,.78)
  if(winter){frost(23,-170,1.15);frost(-19,-168,1.04)}
 })
 // A taper built from the base upwards. The red bands curve away
 // from the viewer and meet both sides at the same height.
 paint('M-84 -5Q-51 -190 -45 -313 L46 -312 Q56 -142 85 -5 Q-1 15 -84 -5Z','#fff1cd',2.73)
 path('M44 -305Q54 -105 83 -6 Q67 -1 49 -1 Q38 -224 26 -301Z','#cb855731',null)
 paint('M-71 -89Q-64 -134 -61 -162 Q-4 -148 60 -162L70 -90Q-2 -72 -71 -89Z',rust,2.3)
 paint('M-52 -232L-47 -288Q-4 -277 47 -288L52 -232Q-3 -219 -52 -232Z',rust,2.34)
 for(const y of [-201,-123]){
  oval(0,y,17,18,oak,ink,2.32);oval(0,y,12,13,'#a5c2bd',ink,1.71)
  line('M-12 '+y+'h24M0 '+(y-13)+'v26',milk,2)
 }
 paint('M-89 -15Q0 -4 87 -15L90 -2Q8 10 -92 1Z',wood,2.42)
 at(0,0,()=>door(0,0,lagoon),.76)
 paint('M-76 -319 Q1 -302 75 -319 Q68 -288 0 -289Q-69 -292 -76 -319Z',shade,2.22)
 paint('M-46 -317 L-47 -391 L44 -393 L46 -317 Q0 -307 -46 -317Z','#ffcf70')
 for(let x=-39;x<=39;x+=26){
  line('M'+x+' -389l1 70',ink,3.35)
  line('M'+(x+4)+' -380l.4 33',milk,3.12)
 }
 oval(0,-355,9,25,'#ffefb1','#af7646',1.5)
 paint('M-68 -388Q-42 -438 -1 -441Q40 -434 66 -390Q22 -383 -68 -388Z',rust,2.63)
 trace('M-27 -392Q-21 -426 -2 -438M28 -391Q22 -425 -1 -437',1.92,shade)
 trace('M-45 -408L-36 -417 M-30 -424l6 -3',2.44,milk)
 paint('M-67 -392Q-20 -384 66 -392L68 -384Q11 -373 -70 -384Z',oak,2.24)
 line('M-1 -439v-15',ink,3.05);oval(-1,-456,5.5,5.8,gold,ink,1.94)
 for(let i=-3;i<=3;i++)line('M'+(i*22)+' '+(-306-i*i*.82)+'v-29',shade,3.19)
 trace('M-68 -345Q-2 -331 68 -345 M-72 -315 Q0 -299 72 -315',4,ink)
 if(winter){frost(-9,-439,1.2,-.14);frost(48,-383,.94,-.11);frost(-49,-311,.82,.05)}
}
