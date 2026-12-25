import {random,clamp} from '../render/pen.js'
const {sin,cos,PI}=Math

// Distant silhouettes use softer ink. The nearer the shore, the larger
// the individual ripples, and the more the tide reveals of each rock.
function sail(g,x,y,k){
 const {path,line,oval,at,t,shade,light,storm,wet,glow}=g
 const sail=shade('b6c7d6','fff9e2','ffe9bc'),stripe=shade('966779','d88056','d17a51')
 const ink=shade('253453','77574b','734839')
 const reef=storm||wet
 at(x,y,()=>{
  const tilt=.055*sin(1.8*t)+.024*sin(t*3.1)
  const wave=1.6*sin(t*1.8+.7)
  oval(-2,wave+2,55,5,shade('182b5661','427c8559','81595a55'))
  at(0,wave,()=>{
   line('M-3 -8L-4 -90',ink,3.3)
   const tip=sin(t*3)*2.1
   path('M-4 -89q10 -4 16 '+tip+'l-4 4 5 3q-9 -3 -17 0Z',stripe,ink,1.3)
   if(!reef){
    const belly=3.1*sin(t*1.6)
    path('M-8 -83Q'+(-18+belly)+' -45 -48 -29Q-25 -32 -7 -22Z',sail,ink,1.8)
    path('M-9 -76Q-15 -49 -34 -36Q-22 -37 -9 -30Z',shade('8598b0','eddcbe','f5c792'),null)
    path('M1 -84 C8 -69 '+(31+belly)+' -60 37 -26Q24 -31 1 -20Z',sail,ink,1.9)
    path('M2 -60Q15 -65 23 -54 L28 -45 Q13 -53 2 -47Z',stripe,null)
    line('M2 -37Q18 -42 30 -36 M-8 -70Q-17 -46 -22 -44',shade('728598','cdbd9d','d1a074'),1.25)
   }else{
    line('M-4 -82L-40 -13 M-4 -82L35 -12',ink,1.35)
    path('M-6 -25Q-21 -29 -31 -23L-5 -17Z',sail,ink,1.66)
   }
   path('M-23 -12L-20 -21L3 -22L13 -12Z',sail,ink,1.6)
   for(const u of [-15,-6,3])oval(u,-16.4,2.35,2.6,light<.44?'#ffdf88':'#819f9f',ink,1)
   path('M-46 -17 Q-11 -10 47 -16 Q40 -4 26 1L-34 -1Z',stripe,ink,2.3)
   line('M-40 -12Q-2 -7 39 -12',sail,2.6)
   if(light<.5)glow(-7,-15,25,'#ffc572cc')
  },1,tilt)
  line('M-57 0q15 4 30 1 M9 4q26 2 44 -3 M-27 8l11 1',shade('aadaed','fffef5','ffe8ba'),2.6)
 },k)
}
export function seascape(g){
 const {c,t,sky,shade,light,at,oval,path,line,glow,star,night,orbX,visibility}=g
 const tide=sky.tide?.level??.5,top=100-7*tide
 const r=random(113),rough=g.wet
 const crest=g.storm?1:g.wet?.62:.13
 const water=c.createLinearGradient(0,top,0,380)
 water.addColorStop(0,shade('7897b2',rough?'94b5bb':'99d5d5','ffcf99'))
 water.addColorStop(.25,shade('44688f',rough?'698f9e':'61b5c1','bc9294'))
 water.addColorStop(1,shade('243d68',rough?'446377':'3a8c9b','656c89'))
 c.fillStyle=water;c.fillRect(-660,top,1320,370)
 const dark=shade('253754','527c7c','745b68')
 const rim=shade('455f84','83afaa','b18a80')
 const foam=shade('8dbdd8','fffbe5','ffdeba')
 c.save();c.globalAlpha*=.75*visibility
 path('M-655 103 L-655 69Q-552 25 -469 78Q-439 68 -394 82Q-313 48 -272 69 Q-253 69 -242 79Q-221 78 -198 87 Q-165 86 -144 97L-141 103Z',rim,null)
 path('M43 99Q54 94 77 93 Q95 87 118 90C135 85 135 67 154 70Q176 50 193 66Q217 70 237 88Q280 83 314 98L328 100Z',rim,null)
 path('M152 96Q202 91 228 65Q265 23 301 37 Q312 19 338 29Q351 11 393 19C431 4 493 74 520 76L546 97 L548 104Q237 102 152 100Z',shade('344e71','6c9d96','987680'),null)
 c.restore()
 c.save()
 c.beginPath();c.rect(-660,top,1320,350);c.clip()
 // Keep the broken reflection below the sun or moon as the lens moves.
 const reflection=shade('fff8c9','ffffde','fff8ba')
 for(let i=0;i<125;i++){
  const u=r()**1.45,p=t*(.74+1.4*r())+i*29
  const x=orbX+(r()-.5)*(48+u*164)+sin(p)*7
  const y=top+3+u*278+sin(p*.74)*u*3
  const width=1.2+(3+11*u)*r()
  if(!g.inFrame(x,y,width))continue
  c.globalAlpha=clamp(visibility*(g.covered?.14:1)*(.36+.29*sin(p))*(1-.5*u))
  oval(x,y,width,.45+1.3*u,reflection)
 }
 for(let i=0;i<209;i++){
  const x=r()*1290-645,u=r()**1.85,p=i*22+t*(.7+r())
  const y=top+5+323*u,half=(5+r()*23)*(.29+u)
  const strength=.24+.54*r()
  if(!g.inFrame(x,y,54))continue
  c.globalAlpha=strength*(.69+.31*sin(p))
  at(x+cos(p)*(1+u*5),y+u*(3+4*crest)*sin(p),()=>{
   line('M-'+half+' 0q'+half+' '+(u*(3.6+sin(p)))+' '+(2*half)+' 0',i%4?foam:dark,.97+u*2.35)
   if(i%3===1&&u>.082){
    const h=crest*(.84+.4*sin(p))*(3+10*u)
    path('M-23 1Q-12 0 0 -'+h+'Q11 0 21 1Q-1 3 -23 1Z',dark+'82',null)
    line('M-11 0Q-5 -1 0 -'+h+'L6 -'+(.53*h),foam,1+u)
   }
  },1,.034*sin(i))
 }
 c.restore()
 if(sky.seaGlow&&night>.04&&!g.covered){
  c.save()
  for(let i=0;i<106;i++){
   const u=(i*53+5*t)%1393-696,v=7*sin(u*.036+t*.6)+21*sin(.016*u-t*.53)
   const y=213+v+i%8*7
   if(!g.inFrame(u,y,17))continue
   const f=night*(.53+.45*sin(i*29+t*2.6))
   c.globalAlpha=f
   oval(u,y,4+i%5,1.18,'#94fcde');oval(u-1,y+3,15,4,'#50ebed3e')
   if(i%8===0)star(u,y,3.5,'#abfff5')
  }
  c.restore()
 }
 for(const [x,y,k] of [[-291,134,1.12],[451,120,.77],[348,215,.48],[-85,117,.31]]){
  at(x,y,()=>{
   const rock=shade('35486a','77938c','8b6e70')
   path('M-68 -1Q-65 -28 -42 -26 Q-35 -63 -7 -60 Q11 -89 32 -54 Q45 -43 43 -23Q64 -23 72 -3Q47 6 -68 -1Z',rock,dark,1.63)
   path('M-64 -8Q-58 -27 -41 -24Q-32 -67 -6 -57Q7 -77 22 -61Q-4 -47 -9 -25Q-38 -22 -32 -10Z',rim,null)
   line('M18 -40l10 24m-5 -10l-1 -11M-18 -18l-7 8',dark,1.4)
   line('M-84 1q26 5 46 1M24 5q27 4 56 -4 M-34 10h21',foam,2.5)
  },x>0?-k:k,0,k*(x>200?.79:1))
 }
 if(!g.storm&&!g.wet){
  // Only a slow drift at anchor. Hold clear of the shallows and rocks.
  const x=81+40*sin(t*.038)
  sail(g,x,151+2.4*sin(t*.65),.92)
 }else if(!g.storm)sail(g,-123,134,.55)
 // An incoming tide covers the bases of these ledges. Keep the water
 // line fixed and clip the rock there, including in moonlight.
 const ledge=shade('2c3955','b9aa8f','896768'),lit=shade('465774','e5d0a3','bd9076')
 const stone=(type)=>{
  if(type===0){
   path('M-70 9Q-65 -18 -48 -17Q-41 -58 -11 -54L2 -48Q32 -59 42 -18Q57 -18 71 9Z',ledge,dark,2.2)
   path('M-52 -14Q-39 -61 -12 -52L5 -43Q13 -56 27 -39L8 -29Q-28 -41 -52 -14Z',lit,null)
   line('M2 -47q-7 6 -7 22m-42 8l8 -1M22 -25l11 14',dark,1.6)
  }else if(type===1){
   path('M-76 9L-52 -17Q-45 -50 -17 -42L-5 -39Q18 -38 25 -19Q49 -26 70 9Z',ledge,dark,2.3)
   path('M-57 -11Q-46 -36 -30 -40Q-11 -43 -2 -35Q-23 -25 -25 -12Q-34 -25 -57 -11Z',lit,null)
   line('M25 -19L19 -5 M-15 -24l9 -8 M-2 -30l6 2',dark,1.65)
  }else{
   path('M-68 9L-61 -16Q-59 -26 -37 -22L-24 -32L-20 -45Q0 -64 31 -54L46 -11Q61 -13 70 9Z',ledge,dark,2.15)
   path('M-31 -23L-20 -43Q-1 -60 29 -53L8 -41L-3 -28Z',lit,null)
   line('M-38 -22l13 7 M12 -41l4 19 M15 -44l10 -4',dark,1.72)
  }
 }
 for(const [x,y,k,d,type] of [[-204,257,.86,1,0],[288,264,.67,-1,1],[-340,331,1.21,1,2],[235,316,.97,-1,0],[537,357,1.04,-1,2],[-411,357,.31,1,1]]){
  at(x,y+1.4*sin(t*1.7+x),()=>{
   c.save()
   c.beginPath();c.rect(-80,-88,160,88);c.clip()
   c.translate(0,24*tide-7)
   stone(type)
   c.restore()
   const swell=2.6*sin(1.7*t+x)
   at(0,0,()=>line('M-72 0Q-50 5 -16 1M-8 3Q22 6 70 -1 M-24 9q31 3 39 0',foam,3.2),.93+cos(x+1.7*t)*.08,0,1+swell*.13)
  },k*d,0,k)
 }
 // A mooring buoy beyond the eastern reef.
 at(464,248+3*sin(t*1.62),()=>{
  const red=shade('964d46','cf6244','b35842'),pale=shade('a6b9c9','fff5d6','ffd9aa')
  oval(1,4,23,4,dark+'42')
  at(0,0,()=>{
   line('M0 -13L1 -46',dark,3)
   path('M-19 -7L-6 -21L6 -22L20 -8L16 0H-14Z',red,dark,1.9)
   path('M-13 -12Q-2 -10 14 -13L18 -9Q0 -6 -16 -9Z',pale,null)
   path('M-7 -35L-7 -44L0 -50L8 -45L8 -35Z',light<.46||g.fog?'#ffe892':pale,dark,1.75)
   line('M-8 -44H9 M-7 -34H9',red,3)
   if(light<.46||g.fog)glow(0,-40,24+7*sin(t*2),'#ffce65a6')
  },1,.13*sin(1.62*t+.75))
  line('M-29 1Q-14 4 2 1 M7 2l19 -2 M-16 8l23 1',foam,2.65)
 })
}

// Several ridgelines cross at different elevations. Snow reaches farther
// down the folds of the rock in winter. Only the close trees get outlines.
function peak(g,x,y,k,flip=1){
 const {at,path,line,shade,sky}=g
 const low=sky.season==='winter'||sky.kind==='snow'
 const ice=shade('92abc7','fff8e9','ffdeac'),shadow=shade('6585a6','c0d8da','dda28c')
 const ridge=shade('506888','80a0a3','b38082'),ink=shade('41597b','749091','9c6a72')
 at(x,y,()=>{
  path('M-200 155 Q-161 121 -128 105Q-116 86 -93 83L-71 50L-58 44Q-44 16 -28 21Q-5 -11 5 1Q16 4 24 22L36 34Q47 36 53 49L69 57Q84 75 95 78Q112 74 125 94L179 143L204 169L-200 166Z',ridge,ink,1.75)
  path('M-168 133L-102 94L-75 59L-27 27L1 3L-8 43L-28 80L-18 72L-40 109L-72 118L-90 145Z',shade('627fa2','adc0b6','da9982'),null)
  path('M4 6Q21 33 35 37L45 53L61 61Q58 61 86 101L60 85L64 99L26 79L0 46Z',shade('445d82','7794a0','946f83'),null)
  const hem=low?'L88 87L61 78L77 104L42 75L26 71L20 83L4 69L-30 103L-13 63L-49 79L-50 65L-84 85L-65 53L-58 45Z':
   'L62 55L38 51L40 63L16 49L4 55L-5 43L-33 69L-25 48L-43 53L-40 40L-59 45Z'
  path('M-58 44Q-44 16 -28 21Q-5 -11 5 1Q16 4 24 22L36 34Q47 36 53 49'+hem,ice,null)
  path('M3 4L9 26L31 45L26 44L17 46L6 35L-10 45L-1 25Z',shadow,null)
  if(!low)line('M-68 67l-12 17M-57 84l-9 10M-54 91l-3 4 M24 59l6 8',ink,1.37)
  line('M91 101l8 4 M-103 109l-7 5',ink,1.45)
  line('M-42 29l11 -4 M-22 24l6 -8',ice,2.4)
 },k*flip,0,k)
}
function fir(g,x,y,k,lit){
 if(!g.inFrame(x,y-48*k,62*k))return
 const {at,path,line,shade,sky}=g
 const snow=sky.season==='winter'||sky.kind==='snow',gold=sky.season==='autumn'
 const ink=shade('1e3450','486564','624a5a')
 const bough=shade(lit?'2a4b65':'203956',lit?gold?'a28550':'628e7b':'467569',lit?'855f57':'5a4954')
 const cap=shade('8ea5c1','fff8ed','fad4b1')
 const narrow=sin(x*1.51)>0
 at(x,y,()=>{
  path('M-3 2L-2 -37H3L4 2Z',ink,null)
  if(narrow)path('M1 -93 Q-3 -78 -16 -63L-9 -64L-22 -45L-16 -46Q-19 -40 -27 -32L-19 -33Q-22 -24 -33 -14Q-20 -9 -11 -13L-15 -9Q7 -6 22 -13L27 -12L17 -27L26 -26 Q17 -36 13 -48L20 -44L10 -65L15 -63Q5 -77 1 -93Z',bough,ink,1.56)
  else path('M0 -91 Q-7 -70 -18 -61L-10 -62 Q-15 -52 -27 -45L-15 -46 Q-19 -33 -33 -25L-24 -26L-37 -15Q-26 -8 -9 -12 L-11 -9Q8 -6 33 -12 Q25 -18 19 -29L31 -27 Q18 -39 14 -47L22 -45Q14 -53 10 -65L16 -62Q6 -77 0 -91Z',bough,ink,1.54)
  if(snow)path('M0 -90Q-7 -70 -17 -61L-9 -63L-10 -58Q-3 -64 2 -63L8 -59L7 -67L14 -63Q7 -73 0 -90 M-13 -49Q-17 -48 -23 -46Q-13 -45 -6 -50L4 -48 L1 -53Z',cap,null)
  const dash=snow?cap:shade('50758a','b3c598','e3a769')
  line(narrow?'M-7 -50l-2 3 M12 -30l4 6 M-7 -25l-4 4':'M-3 -73L-7 -65 M-10 -41l-6 9M-21 -23l-3 3M6 -54l3 5',dash,1.84)
 },k*(cos(x*1.31)>0?-1:1),.062*sin(x),k*(.98+.091*cos(x)))
}
function meadow(g,winter,gold){
 const {c,at,path,line,oval,shade,t}=g
 const leaf=shade('28485e',gold?'b79660':'7e9f6b','916552')
 const stem=shade('162e4a',gold?'87533f':'345f52','643e46')
 const cream=shade('8298b1','fff4c9','ffc993')
 const r=random(225)
 c.save()
 if(winter){
  // A pair of soft tracks disappears beyond the lip of the snow.
  const trace=shade('324b64','b5cccf','a27b80')
  for(let i=0;i<12;i++){
   const x=108+49*sin(i*.37),y=322+i*10
   const side=(i%2?1:-1)
   oval(x+side*5,y,5,2.7,trace,null,0,.1*side)
   oval(x+side*5+1,y+2,4,1.25,cream)
  }
 }
 for(let i=0;i<69;i++){
  const x=r()*1304-652,y=327+r()*90,k=.35+.78*r()
  const tilt=.09*sin(t*1.33+x*.026)+.19*r()
  if(!g.inFrame(x,y,26))continue
  at(x,y,()=>{
   if(winter){
    line('M-12 -3Q-3 -1 5 -3 M10 -3h3',cream,2.32)
   }else{
    path('M-7 0Q-13 -13 -1 -4Q1 -19 4 -6Q16 -14 9 0Z',leaf,null)
    if(i%3===0){
     const flower=i%2?cream:shade('765979',gold?'de9545':'f6af94','df906e')
     line('M4 -1Q9 -9 5 -16',stem,1.35)
     oval(5,-16,4.2,3.2,flower);oval(6,-17,1.8,1.8,cream)
    }
   }
  },k,tilt)
 }
 c.restore()
}

function cottage(g,winter){
 const {at,path,line,oval,glow,c,t,light,shade}=g
 const ink=shade('233250','6f5445','6e4844')
 const roof=shade('68435c','c4694e','ab5041')
 const snow=shade('bbc9db','fffcf0','ffdebf')
 const lit=light<.62||g.storm
 const lamp=lit?'#ffd477':shade('e1b27e','fff5cd','fff0ab')
 at(-95,193,()=>{
  if(winter||lit){
   for(let i=0;i<9;i++){
    const u=(i/9+t*.11)%1
    c.save();c.globalAlpha*=.58*(1-u)
    oval(19+(g.storm?55:19)*u+sin(u*6+t*.64)*3,-44-41*u,2+7*u,3+4*u,shade('d1d4df','fffaf1','ffe4cc'))
    c.restore()
   }
  }
  oval(3,1,41,5,ink+'44')
  path('M-32 -22L-10 -41L9 -22V2H-32Z',shade('805d60','f4c886','d79c6f'),ink,1.85)
  path('M-10 -36L4 -23V2L33 1L32 -23Z',shade('604d5a','b68962','926452'),ink,1.75)
  line('M7 -15h22M6 -8h25 M-31 -3h6 M-2 -6h5',ink+'88',1)
  path('M15 -31V-45H23V-30Z',roof,ink,1.65)
  path('M13 -45v-4l12 1v3Z',winter?snow:roof,ink,1.45)
  path('M-38 -22L-13 -44L18 -42L39 -19H4L-13 -36L-33 -19Z',roof,ink,1.92)
  line('M-4 -39l12 16 M7 -39l11 15 M16 -36l10 12',ink+'88',1.4)
  if(winter)path('M-39 -24L-15 -45Q-4 -46 3 -44 Q15 -45 21 -42L37 -24Q41 -17 31 -22 Q24 -19 19 -21 Q16 -18 11 -22Q6 -19 0 -27 L-13 -40L-32 -22Q-41 -18 -39 -24Z',snow,ink,1)
  path('M-21 1L-21 -13Q-14 -25 -7 -13L-6 1Z',shade('643c36','a86645','81483e'),ink,1.56)
  oval(-14,-11,3.6,3.5,lamp,ink,1.2)
  oval(-10,-4,1.15,1.1,'#ffdf84')
  path('M-24 0L-5 0L-3 4L-25 4Z',shade('8690a6','deb589','c28c6d'),ink,1.4)
  oval(-14,-26,3.9,3.7,lamp,ink,1.45)
  for(const x of [8,20]){
   g.box(x,-15,8,10,1.7,lamp,ink,1.44)
   line('M'+(x+4)+' -15v10',ink,1)
   if(lit)glow(x+4,-10,25,'#ffbf5066')
  }
  if(lit){glow(-14,-21,19,'#ffcb6a65');glow(-14,2,28,'#ffbf504a')}
  if(winter)path('M-40 2Q-38 -4 -34 -2Q-27 -9 -24 2Q-30 5 -40 2 M20 1Q22 -5 28 -3Q35 -7 39 1Z',snow,null)
 },.98)
}

export function highland(g){
 const {c,shade,sky,path,visibility}=g
 const winter=sky.season==='winter'||sky.kind==='snow'
 const gold=sky.season==='autumn'
 c.save();c.globalAlpha*=visibility
 const pale=shade('7894b9','b2caca','e3a288')
 path('M-656 79L-588 13Q-575 7 -561 1 L-534 -24Q-517 -19 -501 -2L-448 33L-389 7L-363 0Q-314 32 -254 48L-196 22L-174 -1Q-158 -21 -145 -12 L-117 3L-98 27 Q-53 -2 -34 19L11 44L48 9L124 -8Q141 -24 155 -13L222 18L255 -12L264 -13L283 -40Q296 -54 310 -39L361 -4L421 36L473 -16L501 -21L512 -16L559 -3L660 41V237H-656Z',pale,null)
 for(const [x,y,k,f] of [[-561,19,.96,-1],[-295,42,.89],[-103,29,.76,-1],[205,32,.87,-1],[392,-27,1.21],[552,8,1.17,-1],[54,-16,1.18]])peak(g,x,y,k,f)
 c.restore()
 const ridge=shade('39577c',gold?'a7986a':'7ca79d','986d73')
 const farY=x=>114+21*cos(.017*x)+34*sin(.008*x)
 c.save()
 c.globalAlpha*=.28+.72*visibility
 c.beginPath()
 c.moveTo(-655,280)
 for(let i=-655;i<=655;i+=5)c.lineTo(i,farY(i)+2*sin(i))
 c.lineTo(655,277);c.fillStyle=ridge;c.fill()
 const r=random(703)
 for(let i=-646;i<647;i+=5+r()*12){
  const y=farY(i),h=3+(16+6*sin(i*.052)+5*cos(i*.087))*r()
  // Clusters of firs break the outline without an even row of triangles.
  c.beginPath()
  c.moveTo(i-8,y+9);c.lineTo(i-3,y-h*.53);c.lineTo(i-4,y-h*.49)
  c.lineTo(i+1.4*sin(i),y-h);c.lineTo(i+4,y-h*.42)
  c.lineTo(i+3,y-h*.45);c.lineTo(i+9,y+10);c.fill()
 }
 c.restore()
 if(sky.rainbow){
  c.save();c.globalAlpha=.43
  for(const [i,col] of ['#ff9c83','#ffcc7e','#fff5ac','#89d3ab','#9cb3de'].entries()){
   const band=c.createLinearGradient(0,22,0,119)
   band.addColorStop(0,col);band.addColorStop(.55,col+'b6');band.addColorStop(1,col+'00')
   c.beginPath();c.arc(-158,124,130-i*4,PI,2*PI);c.strokeStyle=band;c.lineWidth=4.6;c.stroke()
  }
  c.restore()
 }
 // Small clearings open in the drift, revealing a mountain hut.
 g.haze(128,1.1,.36+.32*sky.mist)
 const bank=shade('324e6a',winter?'c6d6d7':gold?'b99565':'6f9882','956d6d')
 path('M-669 164Q-556 85 -414 163 C-313 202 -260 102 -167 156 Q-84 190 -24 202 Q100 222 193 134C288 38 345 165 469 158Q558 224 656 159V459H-669Z',bank,null)
 for(const [x,y,k] of [[-242,165,.37],[-209,160,.65],[-192,161,.4],[-155,166,.67],[-138,176,.43],[154,177,.6],[182,157,.72],[202,142,.41],[219,139,.64],[259,123,.47],[332,152,.69],[427,169,.59],[-469,167,.84]])fir(g,x,y,k,true)
 const front=shade('293f5d',winter?'e9ece3':gold?'d2a76c':'83a277','966762')
 path('M-660 135C-552 228 -424 234 -361 207Q-258 168 -174 180 T14 244Q107 240 193 215Q283 179 388 227Q518 162 653 210V438H-660Z',front,null)
 // The path meets the doorstep and disappears behind the closer slope.
 path('M-118 192C-97 218 -23 199 -32 224C-44 249 -144 232 -122 269Q-106 291 -41 318 L12 325 Q-118 274 -103 260C-92 246 -23 251 -20 225 Q-13 204 -72 204Q-102 202 -110 192Z',shade('455b74',winter?'c4d6da':gold?'d8b579':'cfbd8d','aa775f'),null)
 cottage(g,winter)
 g.haze(238,1.08,.29+.36*sky.mist)
 for(const [x,y,k] of [[-292,264,1.51],[-222,295,1.83],[-176,261,1.34],[-148,276,.83],[134,296,1.23],[184,307,1.89],[226,274,1.09],[334,315,1.56],[378,320,2.08],[412,316,1.5],[-520,261,1.34],[-564,266,1.82],[-453,275,1.16]])fir(g,x,y,k,false)
 path('M-656 237Q-488 325 -334 244Q-258 220 -109 289 Q-9 339 84 292 C180 255 264 253 357 303 Q405 336 472 247T661 228V426H-656Z',shade('1d334f',winter?'e2ebe9':gold?'956e53':'4d7a6e','664854'),null)
 meadow(g,winter,gold)
}
