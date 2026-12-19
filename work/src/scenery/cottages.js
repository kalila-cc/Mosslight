import {pen,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {berries,drift,maple} from './seasonalDetails.js'

const ink='#51463b',soft='#86654c',cream='#fff8e5',wood='#bb8963',brass='#f2c879'
const snow='#fffdf2',frost='#98a9b1'

// Origin at the doorstep. The beams and the sill surround the room cutaway.
export function cottage(c,id,season='spring'){
 const book=id==='book',lang=id==='lang',winter=season==='winter',fall=season==='autumn'
 const p=pen(c),{at,path,line,oval,box}=p,{paint,trace}=nib(c,ink,2.06,1.12)
 const trim=lang?'#69968c':book?'#87a184':'#729d9f'
 oval(0,0,124,15,'#65443324')
 oval(-1,-2,107,11,'#614b3033')
 paint('M-101 -10 L-99 -130 L100 -129 L101 -9 Q0 -5 -101 -10Z',lang?'#ffdda1':book?'#fff0cb':'#e9c18d')
 if(book){
  trace('M-88 -91 h9 M-85 -96 h12 M31 -28 h14 m-6 6 h11 M-74 -22 h15 M70 -97 h12',3.4,'#edcf9e')
 }else{
  for(let y=-99;y<-14;y+=14){
   line('M-92 '+y+'q88 1 184 0','#bc8b65',1.25)
   line('M-90 '+(y+2)+'h180','#f3d5ab',1.25)
  }
 }
 path('M-97 -113 H97 V-99 Q16 -105 -97 -99Z','#96563327',null)
 for(const side of [-1,1]){
  at(96*side,-11,()=>{
   paint('M-5 0 L-4 -109 H5 L6 0Z',wood)
   trace('M0 -90 L-.5 -49 M2 -22 v12',1.34,soft)
  })
  at(60*side,-66,()=>book?libraryWindow(side):lang?shoreWindow(side):porthole())
 }
 paint('M-103 -15 Q-20 -13 103 -15 L103 -6 Q0 -3 -103 -7Z',book?'#c8ac86':wood)
 paint('M-26 -12 L-26 -73 C-26 -107 26 -107 26 -73 L27 -12Z',wood)
 paint('M-21 -11 V-72 C-21 -101 21 -101 21 -72 V-11Z',trim,1.82)
 trace('M-14 -47 v27 M-5 -48 v32 M5 -45 v28 M15 -31 v13',1.36,'#4c584984')
 oval(0,-68,14.7,14.7,'#d6b187',ink,1.72)
 oval(0,-68,11.85,11.85,'#ffe4a8',ink,1.42)
 trace('M0 -80 V-56 M-12 -68 H12',1.86,soft)
 oval(13,-40,3.7,4,brass,ink,1.6)
 oval(12,-41,1.2,1.1,cream)
 paint('M-30 -12 Q-2 -13 30 -12 L32 -4 H-32Z','#cda77f')
 paint('M-35 -5 Q-15 -6 35 -5 L36 3 Q3 5 -36 3Z','#ebd1a8')
 trace('M-27 -1 H-11 M9 -1 h13',1.45,cream)
 if(lang)at(68,-215,chimney)
 else at(book?64:-68,book?-219:-206,chimney)
 if(lang)gullRoof()
 else if(book)libraryRoof()
 else boatRoof()
 if(lang)shoreKit()
 else if(book){
  at(-99,4,()=>basket(1))
  at(99,3,()=>basket(-1),.87)
 }else{
  at(-102,3,()=>basket(1),.9)
  at(98,0,mooring)
 }
 if(winter){
  for(const [x,y,k] of [[-65,-6,1],[44,-5,.64],[81,-6,.47],[-25,3,.4]])at(x,y,()=>drift(p),k)
 }else if(fall){
  for(const [x,y,k] of [[-45,5,.65],[24,7,.46],[69,1,.8],[-72,-2,.44]])at(x,y,()=>maple(p),k,x)
 }

 // The curved ribs follow the sweep of the eaves. The inset gull stays
 // above the cutaway when the shutters open onto the sleeping room.
 function gullRoof(){
  paint('M-119 -119 C-96 -141 -99 -191 -39 -201 C-7 -208 34 -201 57 -188 C92 -169 93 -140 118 -121 Q117 -113 105 -113 L-109 -112Z','#82aaa0',2.5)
  paint('M-116 -119 Q-86 -138 -80 -166 Q-68 -189 -40 -194 C-85 -157 -57 -142 -83 -120Z','#a8c7b0',0)
  paint('M15 -199 Q52 -187 61 -157 Q69 -128 81 -115 L113 -117 C85 -146 99 -180 15 -199Z','#68908b',0)
  for(const d of [
   'M-22 -201C-81 -190 -58 -140 -88 -118','M-20 -201Q-44 -191 -43 -159Q-41 -138 -54 -115',
   'M-16 -201Q9 -197 15 -177','M-9 -201C50 -189 29 -155 54 -119','M-4 -201C79 -186 53 -150 88 -119'
  ])trace(d,1.8,'#4b746f')
  trace('M-94 -141Q-83 -180 -59 -187 M-50 -184Q-61 -175 -64 -157 M20 -190Q34 -177 36 -161 M54 -176L61 -166',2.15,'#c1d9bb')
  oval(-19,-202,9,5.3,brass,ink,2)
  trace('M-23 -204h5',1.6,cream)
  paint('M-120 -126 Q-87 -112 -16 -122 Q56 -128 118 -126 Q126 -125 120 -117 Q110 -107 3 -113 Q-95 -104 -120 -117 Q-124 -122 -120 -126Z','#eb9b60')
  trace('M-116 -121Q-93 -113 -56 -116 M49 -121Q86 -119 110 -122',2,'#ffdb9e')
  if(winter){
   paint('M-106 -144 C-93 -166 -97 -198 -42 -204 Q-21 -214 13 -202 Q41 -201 66 -183 Q82 -175 89 -152 Q79 -144 71 -156 Q62 -149 58 -161 Q36 -166 27 -158 Q8 -148 -6 -155 Q-35 -153 -46 -164 Q-52 -151 -64 -157 Q-73 -138 -85 -144 Q-101 -132 -106 -144Z',snow,1.55,frost)
   trace('M-99 -146q7 4 15 -4 M39 -163q8 -4 14 -2',2.1,'#d8e6eb')
   at(83,-126,()=>drift(p),1.16)
   at(-98,-121,()=>drift(p),.8)
  }
  at(-9,-143,()=>{
   paint('M-38 29 L-36 -2 C-34 -40 32 -41 36 -2 L38 28Z',wood)
   paint('M-32 25 L-31 -1 C-30 -32 30 -33 31 -1 L32 25Z','#ee9c62',1.65)
   paint('M-43 0 C-38 -46 36 -48 43 -1 Q44 6 35 5 C28 -35 -28 -31 -35 5 Q-42 8 -43 0Z',winter?snow:'#ffe2a6',1.85)
   paint('M-24 -2Q-10 -10 0 3Q11 -12 25 -7Q15 -5 7 6L13 9Q8 13 0 10Q-7 14 -13 10L-7 7Q-14 -1 -24 -2Z',cream,1.05,'#bc7649')
   trace('M-24 18q6 5 12 0q6 5 12 0q6 5 12 0q6 5 12 0',1.75,'#ffda96')
  })
 }
 function shoreWindow(side){
  paint('M-23 17Q-29 -28 0 -27Q26 -28 23 17Q2 25 -23 17Z',trim)
  paint('M-18 14Q-22 -22 0 -22Q21 -22 18 14Q0 18 -18 14Z','#ffe5a6',1.48)
  paint('M-18 7Q-9 1 0 6Q8 10 18 5V13Q0 18 -18 13Z','#b5cfc1',0)
  trace('M-19 -6Q0 -3 19 -6 M0 -22V16',2.05,soft)
  trace('M-12 -11l5 -5 M6 3l6 -5',1.9,cream)
  paint('M-26 16Q0 20 26 16L24 23Q-1 27 -25 23Z','#eab37f',1.86)
  trace('M-20 20l13 1',1.32,cream)
  if(winter)at(9*side,17,()=>drift(p),.69)
 }
 function shoreKit(){
  at(-108,3,()=>basket(1),.77)
  // A striped wooden board and the stitched ball from his beach games.
  at(101,0,()=>{
   paint('M-7 0C-21 -38 -13 -74 -2 -89Q1 -94 5 -87Q19 -63 8 -1Q1 4 -7 0Z','#ffefc2')
   paint('M-12 -51L12 -60L12 -47L-13 -36Z','#ec9359',1.1,soft)
   trace('M-12 -32L11 -42',3.4,trim)
   trace('M0 -83Q-4 -55 0 -5',1.55,'#b57d50')
   if(winter)at(0,-85,()=>drift(p),.38)
  },1,.12)
  at(108,-10,()=>{
   oval(0,13,16,4,'#79523234')
   oval(0,0,16,16,cream,ink,2)
   trace('M-14 -8L-6 -4L4 -6L10 -13 M1 6L8 13 M-5 4L-13 8 M12 -2L4 -6',1.25,'#a87854')
   paint('M-7 -5L1 -9L7 -2L2 6L-6 4Z',trim,1.5)
   paint('M-15 -5Q-12 -13 -6 -14L-7 -9L-14 -4Z M12 -7Q17 -3 14 6L10 3Z','#ee9759',1.1,soft)
   paint('M-10 11L-6 9L2 13L3 15Q-3 17 -10 11Z',trim,1.1,soft)
   oval(-4,-5,1.4,1.3,'#cadccd')
  })
 }
 function chimney(){
  paint('M-10 45 L-10 4 H10 L11 45Z','#d79879')
  paint('M-13 7 Q-16 0 -11 0 H11 Q15 0 13 8Z','#eab391')
  trace('M-9 18 H10 M-3 9 V17 M3 18 v8',1.25,soft)
  trace('M-9 3 h9',1.42,cream)
  if(winter)at(0,0,()=>drift(p),.72)
 }
 function libraryWindow(side){
  paint('M-24 25 V-7 Q-24 -28 0 -28 Q24 -28 24 -7 V25Z',trim)
  paint('M-19 22 V-6 Q-20 -23 0 -23 Q20 -23 19 -6 V22Z','#ffe4ab',1.54)
  for(const d of [-1,1])at(0,0,()=>{
   path('M-18 -6 Q-18 -18 -9 -20 Q-9 -9 -16 1 L-10 21 H-18Z',cream,null)
   trace('M-9 -19 Q-9 -9 -16 1 L-10 20',1.15,soft)
  },d,0,1)
  trace('M0 -22 V21 M-19 -5 H19',2.08,soft)
  for(const [x,h,color] of [[-12,13,'#df9982'],[-6,17,'#8ca698'],[1,12,'#edbe70'],[7,15,'#95a6b4']]){
   at(x*side,21,()=>{
    box(-2.9,-h,5.9,h,1,color,ink,1.24)
    line('M-1 '+(3-h)+'h2',cream,1)
   },1,x===7?side*.27:0)
  }
  paint('M-27 22 Q1 21 27 22 L26 29 Q0 30 -26 29Z','#d6ac7e',1.68)
  if(winter)at(-11,22,()=>drift(p),.55)
 }
 function porthole(){
  oval(0,0,25,25,trim,ink,2.18)
  oval(0,0,19.5,19.5,'#ffe8b6',ink,1.7)
  for(let i=0;i<8;i++)oval(22.3*Math.cos(tau*i/8),22.3*Math.sin(tau*i/8),1.32,1.32,brass,ink,.72)
  path('M-18 5 Q-8 1 1 6 Q8 10 18 4 Q14 18 0 19 Q-14 18 -18 5Z','#abc7ba',null)
  trace('M-19 -.5 H19 M0 -19 V19',2.4,soft)
  trace('M-13 -7 L-8 -12 M7 -6 L10 -9 M5 13 L11 8',2,cream)
  if(winter)at(0,-23,()=>drift(p),.74)
 }
 function libraryRoof(){
  paint('M-116 -117 Q-96 -148 -81 -189 Q-80 -197 -69 -196 Q-6 -199 73 -196 Q80 -196 83 -188 Q97 -147 117 -119 Q119 -111 105 -112 Q-1 -110 -112 -112Z','#d98f71',2.42)
  for(let row=0;row<4;row++){
   const y=-178+17*row,w=84+row*7
   for(let j=-5;j<5;j++){
    const x=w*j/5
    line('M'+x+' '+y+'q'+w/10+' 8 '+w/5+' 0l'+(-x*.045)+' -11','#a86651',1.42)
    line('M'+(x+4)+' '+(y-2)+'l6 1','#f4b891',1.6)
   }
  }
  paint('M-82 -190 Q-83 -199 -73 -200 Q0 -203 76 -200 Q85 -198 82 -190 Q-1 -193 -82 -190Z',winter?snow:'#eeb08b')
  paint('M-44 -128 L-42 -161 L-2 -200 L43 -161 L45 -128Z','#fff0ca')
  paint('M-52 -162 Q-28 -179 -5 -204 Q0 -210 7 -203 Q37 -172 53 -162 L49 -154 Q20 -173 0 -193 Q-19 -172 -48 -153Z',winter?snow:wood)
  if(!winter)trace('M-45 -162 L0 -202 L37 -169',1.8,'#f9cb9c')
  at(0,-155,()=>{
   paint('M-25 -10 L-24 12 Q-8 10 0 16 Q9 10 24 12 L26 -10Z',trim)
   for(const d of [-1,1])at(0,0,()=>{
    paint('M0 -8 Q-8 -15 -21 -14 L-21 8 Q-10 6 0 12Z',cream,1.62)
    trace('M-16 -7 Q-11 -8 -5 -5 M-16 -1 Q-11 -2 -5 1',1.25,'#be956a')
   },d,0,1)
   paint('M5 4 L11 2 L11 17 L8 14 L5 18Z','#cd7862',1.24)
  })
  paint('M-115 -123 Q-6 -121 114 -123 Q120 -121 115 -113 Q4 -110 -115 -113Z',wood)
  trace('M-106 -118 h49 M24 -118 l44 -.5',1.4,'#f6c694')
  if(winter){
   paint('M-109 -129 Q-106 -138 -100 -149 Q-92 -162 -88 -181 Q-87 -191 -80 -191 Q-71 -197 -64 -192 Q-53 -195 -48 -190 Q-42 -192 -33 -188 L-53 -164 L-47 -154 L-43 -157 V-141 Q-55 -145 -57 -135 Q-65 -129 -70 -136 Q-78 -126 -85 -132 Q-96 -123 -109 -129Z',snow,1.25,frost)
   at(83,-124,()=>drift(p),1.3)
   at(76,-178,()=>drift(p),.77)
  }
 }
 function boatRoof(){
  paint('M-118 -117 L-80 -178 Q-76 -185 -65 -185 Q0 -187 71 -185 Q77 -185 82 -176 L119 -117Z','#83a8a9',2.38)
  for(let i=-5;i<=5;i++){
   line('M'+i*13+' -179 L'+i*21+' -119','#56797a',1.5)
   line('M'+(i*13+3)+' -178 L'+(i*21+3)+' -119','#aac6b8',1.7)
  }
  paint('M-82 -177 Q-83 -188 -75 -188 Q5 -191 74 -188 Q83 -188 83 -177Z',winter?snow:'#adcbc0')
  paint('M-118 -122 Q-6 -120 119 -122 L117 -112 H-117Z',wood)
  for(const side of [-1,1])at(0,0,()=>{
   line('M47 -153 Q75 -114 109 -130',ink,1.64)
   for(let i=0;i<3;i++)at(68+i*15,[-134,-128,-128][i],()=>{
    paint('M-6 -1 L6 0 L0 12Z',['#e6ab62',cream,'#dd816c'][i],1.28)
   },1,.42-i*.32)
  },side,0,1)
  paint('M-57 -114 L-56 -155 L0 -197 L56 -155 L57 -114Z','#f6d59e')
  for(let i=0;i<3;i++)line('M-54 '+(-146+i*12)+'h108','#c69362',1.5)
  paint('M-67 -156 Q-34 -176 -5 -198 Q0 -202 6 -198 L67 -156 L62 -148 L0 -188 L-62 -148Z',winter?snow:trim)
  at(0,-145,()=>{
   paint('M-32 0 Q-14 -23 13 -9 L20 -3 L32 -11 Q28 -1 32 10 L20 4 Q-9 26 -32 0Z','#97c1b6')
   trace('M-9 -11 Q-17 1 -8 12 M-3 -4 q6 4 0 8 M4 -4 q6 4 0 8',1.48,'#4e7368')
   oval(-20,-2,2.3,2.3,ink)
   oval(-21,-3,.8,.8,cream)
  },1,-.12)
  if(winter)for(const d of [-1,1])at(88*d,-147,()=>drift(p),1.18,d*.91)
 }
 function basket(side){
  paint('M-19 -22 L-16 -1 Q0 4 16 -1 L19 -22Z',book?'#d79b7c':wood)
  for(let j=-2;j<3;j++){
   const h=40+8*Math.cos(j*2.8)
   line('M0 -22 L'+j*7+' -'+h,'#68724e',1.6)
   at(j*7,-h,()=>{
    paint('M0 16 Q-11 12 -9 2 Q1 4 0 16Z',fall?'#e9ad54':'#8ba06d',1.18,'#67734d')
    if(j%2)return
    if(winter)berries(p)
    else if(fall)maple(p)
    else{
     for(let i=0;i<6;i++)oval(5*Math.cos(i*tau/6),5*Math.sin(i*tau/6),3.7,3.7,season==='summer'?'#ffda72':j?'#eca497':cream,'#ae785b',.64)
     oval(0,0,3.9,3.9,season==='summer'?soft:brass)
    }
   },.83,j*.22*side)
  }
  box(-21,-26,42,8,2,book?'#efba98':'#d2a579',ink,1.78)
  trace('M-10 -14 l1 7 M-4 -13 v4',1.5,cream)
  if(winter)at(0,-26,()=>drift(p),.85)
 }
 function mooring(){
  at(3,0,()=>{
   paint('M-3 3 L-3 -56 Q-10 -56 -8 -84 Q0 -89 8 -84 Q10 -56 3 -56 L3 3Z','#d7a577')
   trace('M0 -81 V-60',1.5,soft)
   trace('M-7 -69 H7',4,trim)
  },1,.17)
  at(0,-21,()=>{
   for(const [w,color] of [[14,ink],[10,cream]]){
    oval(0,0,15,15,null,color,w)
   }
   for(let i=0;i<4;i++)at(0,0,()=>line('M-6 -14 Q0 -16 6 -14','#d77a61',9),1,i*tau/4)
   if(winter)at(0,-19,()=>drift(p),.64)
  })
 }
}
