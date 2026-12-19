import {pen,random,tau} from '../render/pen.js'
import {nib} from '../render/nib.js'
const ink='#51463b', chalk='#fff9e9', birch='#d7ac81',wood='#a57e61',stone='#c5ad8d',soft='#806954'
const pane='M-27 29 L-27 -8 Q-28 -27 -8 -27 Q28 -29 27 -8 L27 29Z'

// Follow the arched glazing. Keep the sill and the objects in front of it legible.
export function lightShopWindow(c,x,y,k){
 const {at,path,glow}=pen(c)
 at(x,y,()=>{
  const light=c.createRadialGradient(-5,-12,2,-3,-11,41)
  light.addColorStop(0,'#fffacb96')
  light.addColorStop(.52,'#ffed943f')
  light.addColorStop(1,'#ffc75c00')
  path(pane,light,null)
  glow(0,-3,57,'#ffbd4b54')
 },k)
}

export function bakery(c,v,season='spring'){
 const {at,box,path,line,oval}=pen(c),r=random(8271+v*100),{trace,paint}=nib(c,ink,1.98,1.15)
 const petals={spring:'#f1b1a4',summer:'#f3c16c',autumn:'#e39771',winter:'#c4afbe'}[season]||chalk
 function leaf(x,y,k=1,rot=0,col='#a1b184'){
  at(x,y,()=>{
   paint('M0 1 Q-10 -5 -2 -15 Q6 -10 0 1',col,1.34,'#6a724f')
  },k,rot)
 }
 function bloom(x,y,col){
  at(x,y,()=>{
   for(let j=0;j<5;j++)oval(Math.cos(j*tau/5)*4,Math.sin(j*tau/5)*4,3.7,3.8,col)
   oval(0,0,2.7,2.7,'#edbc69','#af8754',.88)
  })
 }
 function pot(x,y,k=1){
  at(x,y,()=>{
   paint('M-16 -24 L-12 -2 Q0 1 11 -2 L16 -25Z','#dfa588')
   for(let i=-3;i<=3;i++){
    const h=41+r()*22
    line('M0 -21 Q'+i*4+' -38 '+i*6+' '+(-h),'#788464',1.5)
    leaf(i*4,-25,.81,i*.46)
    if(i%2===0)bloom(i*6,-h,i===0?petals:chalk)
   }
   paint('M-17 -22 Q-19 -29 -17 -30 L16 -30 Q21 -29 17 -22Z','#ecc3a4',1.76)
   trace('M-10 -19 l1 9 M-5 -18 l0.3 4',1.65, chalk)
  },k)
 }
 function chimney(){
  paint('M87 -205 L89 -277 Q105 -284 120 -277 L122 -204Z','#d8a083')
  paint('M82 -283 Q79 -295 89 -294 L122 -294 Q129 -294 127 -280 Q123 -276 84 -279Z','#e6b69b',2.06)
  trace('M91 -262 L109 -262 M104 -276 L104 -262 M103 -250 H120 M112 -250 v8',1.43,wood)
  trace('M88 -287 H100 M93 -270 v4',2,'#fff0d8')
 }
 function windowAt(x){
  const left=x<0
  at(x,-81,()=>{
   paint('M-34 33 L-33 -8 Q-33 -32 -11 -33 Q34 -36 34 -10 L34 33Z',v===2?'#84999c':'#c29972',2.02)
   paint(pane,'#ffe5ae',1.61)
   if(v===3){
    path('M-26 27 L-26 -9 Q-28 -24 -7 -26 Q25 -30 26 -7 L26 27Z','#c1d9c9',null)
    for(const [px,h,a] of (left?[[-14,1,-.47],[-8,1.9,-.28],[1,1.46,.65],[15,.96,.62]]:[[-14,.9,-.6],[6,1.7,-.48],[8,2.12,.35],[16,1,.52]]))leaf(px,27,h,a)
   }else{
    for(const d of [-1,1])at(0,0,()=>{
     const gathered=(d<0)===left
     const edge=gathered?'Q-9 -14 -22 3 Q-17 13 -17 28':'Q-5 -15 -20 -3 Q-11 11 -12 28'
     path('M-26 28 L-26 -8 Q-24 -24 -10 -26 '+edge+'Z',chalk,null)
     trace('M-10 -26 '+edge+(gathered?' M-26 4 l6 -2':' M-26 -4 l7 2'),1.35,soft)
    },d,0,1)
   }
   trace('M0 -27 L0 27 M-27 -1 Q-8 -2 27 -1',2.55,soft)
   if(!v&&left){
    for(const [px,k,a] of [[-15,.9,-.09],[0,1.16,.04],[15,.86,.15]])at(px,24,()=>{
     paint('M-8 3 Q-11 -5 -3 -7 Q5 -10 9 -3 Q11 2 6 4Z','#e7ba7d',1.35)
     trace('M-4 -4 L-2 0 M0 -5 L2 -1',1.55,chalk)
    },k,a)
   }else if(!v){
    for(const [px,k,a] of [[-8,1,-.35],[0,.86,.08],[7,1.12,.41]])at(px,24,()=>{
     paint('M-4 0 Q-6 -24 0 -24 Q6 -24 4 0Z','#df9e5b',1.45)
     trace('M-3 -18 l5 2 M-3 -12 l5 2',1.7,chalk)
    },k,a)
    paint('M-16 16 Q1 18 17 16 L14 29 H-13Z',birch,1.6)
    trace('M-11 21 l2 5 M-3 21 l1 5 M6 21 l-1 5',1.32,wood)
   }else if(v===1&&left){
    at(-5,17,()=>{
     paint('M-13 8 L-12 -10 H12 L13 9Z',chalk,1.5)
     path('M-11 5 Q-6 -8 0 1 Q6 -4 11 -2 V7 H-11Z','#9fac7b',null)
     oval(3,-5,2.7,2.7,'#e4a15d')
    },1,-.14)
   }else if(v===2&&left){
    box(-18,14,26,15,2,birch,ink,1.55)
    trace('M-6 14 v14 M-17 20 h24',1.55,chalk)
    at(9,23,()=>{
     box(-11,-7,22,13,1.5,chalk,ink,1.6)
     trace('M-10 -6 L0 1 L10 -6',1.25)
     oval(0,1,2,2,'#d87b65')
    },1,.13)
   }else if(v===2){
    trace('M-5 20 L-12 4 M-6 15 Q0 9 5 8',1.8,'#73835e')
    bloom(-12,6,petals);leaf(0,14,.74,1)
    paint('M-10 13 H-1 Q9 30 -6 29 Q-19 30 -10 13Z','#8db6af',1.6)
   }
   paint('M-37 31 Q-3 29 38 31 Q41 34 38 39 Q0 41 -38 39 Q-42 35 -37 31Z',birch,1.72)
   if(v===1||v===3){
    for(let i=-3;i<=3;i++)leaf(i*9,39,.57+r()*.66,i*.18+r()*.63-.32)
    for(const pos of (left?[-26,-13,19]:[-22,7,23,30]))bloom(pos,21+r()*11,pos===7||pos===-26?petals:v===1?'#edac86':chalk)
    paint('M-37 37 L36 36 L32 51 Q0 54 -34 51Z','#e8bf8b',1.9)
    trace('M-26 43 h24 M12 48 l12 -1',1.48,wood)
   }
  })
 }
 function door(){
  paint('M-38 -8 Q-39 -41 -37 -83 Q-36 -116 0 -116 Q37 -116 38 -83 L38 -8Z',v===3?'#88a395':birch)
  paint('M-30 -8 L-30 -82 C-28 -119 31 -118 30 -82 L29 -7Z',['#d4a477','#b7bf95','#8fa9a8','#c4d3b5'][v])
  trace('M-19 -50 L-19 -16 M-5 -49 L-5 -12 M9 -45 V-11 M21 -29 l-.4 17',1.41,'#846e565c')
  if(v===2){
   paint('M-20 -58 L-20 -79 Q-19 -98 0 -98 Q21 -98 21 -78 L20 -57Z','#ffe6af')
   trace('M-20 -77 H20 M0 -97 L0 -59',1.8,ink)
   box(-12,-47,24,5,2,ink)
  }else{
   oval(0,-79,20,20,wood,ink,1.75);oval(0,-79,16.6,16.8,'#ffe7b8',ink,1.4)
   trace('M-.4 -96 L0 -62 M-16 -78.5 H16',2.25,soft)
   trace('M-21 -88 Q-19 -98 -5 -101',1.5,'#ffebbf')
  }
  oval(20,-38,4,4.5,'#f5d691',ink,1.6)
  paint('M-40 -12 Q6 -14 40 -12 L41 -3 L-41 -1Z','#d5bfa3',1.92)
  paint('M-47 -3 Q-14 -5 45 -3 Q49 -2 48 5 Q6 7 -48 5 Q-50 1 -47 -3Z','#eddbc0')
  trace('M-37 1 l12 0 M14 0 h18',1.34, chalk)
 }
 function bread(x,y){
  at(x,y,()=>{
   paint('M-42 -7 Q-36 -20 -17 -23 C0 -29 34 -22 42 -7 Q49 8 35 16 Q17 22 -18 19 Q-52 17 -42 -7Z','#f7dfad',2.2)
   at(0,0,()=>{
    paint('M-25 2 Q-23 -10 -9 -12 Q11 -17 23 -6 Q31 4 17 9 Q3 14 -13 11 Q-26 10 -25 2Z','#e8ad69',1.83)
    trace('M-14 -7 Q-10 -5 -8 0 M-3 -10 Q1 -7 2 -1 M8 -10 Q13 -7 14 -2',3.3,'#fff3ca')
   },1,-.21)
   oval(-36,0,1.9,1.8,wood);oval(36,0,1.9,1.8,wood)
  },1,-.05)
 }
 function bakeryRoof(){
  // Low, soft, clay-tile roof and a timber dormer.
  paint('M-171 -134 Q-162 -172 -126 -237 Q-123 -247 -106 -248 Q-12 -254 116 -247 Q128 -245 131 -233 Q149 -182 172 -142 Q178 -133 164 -131 Q-2 -123 -170 -131Z','#e0a187',2.25)
  path('M-163 -141 Q-143 -155 -122 -228 Q-116 -236 -73 -238 Q0 -244 117 -238 L118 -227 Q23 -234 -91 -225 Q-107 -219 -129 -160 Q-138 -139 -163 -141','#f5c4a0',null)
  for(let i=0;i<4;i++){
   const y=-220+22*i,w=125+i*12
   let d='M'+(-w-5)+' '+y
   for(let j=0;j<11;j++){
    const x=-w+(j+1)*w*2/11
    d+=' Q'+(x-w/11)+' '+(y+8+r()*5)+' '+x+' '+(y+r()*3)
    if(j!==10&&r()>.33)line('M'+x+' '+y+' l'+(-x*.05)+' '+(-8-r()*9),'#a7725b',1.3)
   }
   line(d,'#aa6f59',1.45)
  }
  paint('M-124 -240 Q-127 -249 -119 -251 Q-7 -258 124 -251 Q131 -247 125 -240 Q-2 -245 -124 -240Z','#ebb498',1.98)
  trace('M-105 -247 Q-70 -250 -10 -249 M80 -248 l29 1',2.1,'#fff0cd')
  paint('M-70 -149 L-66 -201 L-1 -249 L68 -202 L69 -149Z','#faeaca',1.9)
  for(let x of [-53,-41,41,53])line('M'+x+' -193 l0 39','#dec49a',1.36)
  paint('M-81 -196 Q-54 -216 -8 -253 Q-2 -259 5 -254 Q47 -218 83 -199 L77 -188 Q46 -206 0 -240 Q-49 -202 -75 -186Z','#b68a65',2.26)
  trace('M-70 -198 Q-35 -223 0 -249 L52 -211',1.79,'#f7d4a8')
  bread(0,-187)
  const seam=j=>-166+25.55*j+Math.sin(j*1.53)*1.55
  const hem=j=>-115+Math.sin(j*.71)*2.1+Math.sin(j*2.2)
  for(let i=0;i<13;i++){
   const a=-153+23.54*i,l=seam(i),right=seam(i+1),low=hem(i)+12+r()*5
   path('M'+a+' -146 h23.54 L'+right+' '+hem(i+1)+' C'+(right-1)+' '+(low+5)+' '+(l+1)+' '+(low+4)+' '+l+' '+hem(i)+'Z',i%2?'#fff5dd':'#df9480',ink,1.42)
   if(!(i%2))line('M'+(a+4)+' -142 L'+(l+4)+' '+(hem(i)-3),'#ebb098',2.34)
  }
  paint('M-157 -150 Q-38 -153 157 -149 L160 -142 Q38 -145 -158 -142Z','#cba37c',1.78)
  at(-98,9,()=>{
   trace('M-21 0 L-12 -47 L16 -47 L23 0 M16 -49 L35 -4',4)
   paint('M-20 -52 L23 -51 L22 -8 Q-5 -6 -21 -8Z','#d0a677',1.98)
   box(-16,-47,34,33,2,'#687f72',ink,1.5)
   trace('M-9 -34 C-8 -44 9 -44 10 -36 Q5 -30 -9 -34 M-8 -27 l16 -1 M-8 -22 H4',1.66,chalk)
  },1,.07)
 }
 function orchard(){
  paint('M-176 -135 L-133 -211 L-19 -263 Q0 -273 19 -262 L135 -208 L175 -135Z','#e5c59d',2.2)
  paint('M-184 -135 L-141 -219 Q-79 -245 -10 -276 Q2 -281 14 -275 L145 -216 L185 -137 L171 -133 L134 -205 L0 -261 L-128 -206 L-171 -132Z','#91a47a',2)
  trace('M-132 -199 L-115 -142 M-93 -213 V-151 M-71 -225 V-153 M0 -255 V-226 M114 -197 V-146 M93 -213 V-151 M71 -225 V-153',1.75,'#c69e76')
  for(let d of [-1,1])at(d*83,-171,()=>{
   paint('M-25 -18 L24 -19 L24 18 L-24 17Z','#a4b489',1.96)
   trace('M-21 -14 L20 14 M-20 13 L18 -13',3.17,'#e9e5c9')
  })
  trace('M-154 -140 Q-125 -143 -86 -139 M53 -139 l19 1 M121 -139 l15 -1',2,'#dce1b7')
  trace('M44 -242 Q50 -194 117 -213',1.75,soft)
  for(const [x,y] of [[62,-210],[74,-207],[96,-207]])at(x,y,()=>{
   trace('M0 -2 v6',1.6)
   oval(0,4,4.7,6,'#da8764',ink,1.45,.2)
  })
  oval(0,-199,32,33,'#fff3d7',ink,2.08)
  at(0,-198,()=>{
   paint('M0 -10 C-21 -20 -24 13 -6 17 Q0 14 6 17 C22 15 23 -18 0 -10Z','#de8e74',1.86)
   trace('M0 -9 Q2 -16 -1 -22',2.4);leaf(1,-13,.94,1.11)
   oval(-9,-3,2,3,chalk)
  })
  paint('M-164 -148 Q-66 -151 12 -147 Q87 -145 165 -148 L174 -132 Q118 -126 50 -129 Q-45 -124 -169 -130Z','#a3b28d')
  for(const d of [-1,1])at(135*d,-6,()=>{
   const heap=d<0?[[-13,-43],[7,-44],[24,-31],[-22,-29],[-3,-29]]:[[-3,-54],[13,-44],[-16,-42],[-21,-29],[18,-30],[0,-29]]
   for(const [x,y] of heap){
    oval(x,y,10,9+r()*2,r()<.35?'#e6b278':'#db8265',ink,1.6)
    if(r()>.32)leaf(x,y-8,.55,x<0?-.94:1.17)
    oval(x-4,y-4,2,1.5,'#ffe4b4')
   }
   for(let i=0;i<2;i++)box(-32,-26+i*13,64,13,2,birch,ink,1.6)
   for(let x of [-24,24])oval(x,-20,1.7,1.7,wood)
   trace('M-16 -8 q8 -2 20 0 M11 -19 l6 1',1.5,wood)
  },d<0?.79:.89,d<0?-.022:.058)
 }
 function post(){
  paint('M-173 -131 L-138 -221 Q-133 -233 -117 -234 Q-17 -238 114 -234 Q133 -235 138 -222 L171 -130Z','#93acae',2.2)
  for(const x of [-134,-105,-78,-57,60,86,117,144])at(x,-137,()=>{
   trace('M0 1 Q-2 -45 0 -93',1.59,'#617e86')
   if(x===-105||x===60||x===144)trace('M4 -48 l1 -29 M4 -42 v7',2,'#bdd3cb')
  },1,-x*.0025)
  paint('M-164 -137 Q-105 -140 -25 -136 Q94 -134 165 -137 Q177 -137 176 -126 Q175 -122 152 -122 Q63 -120 -17 -123 Q-93 -121 -168 -122 Q-182 -125 -164 -137Z','#b1c5be',2)
  paint('M-48 -147 Q-52 -202 -48 -238 L0 -270 L48 -240 L47 -147Z','#f7e6bf',2.2)
  paint('M-64 -235 Q-29 -258 0 -292 Q25 -257 65 -234 Q19 -225 -64 -235Z','#749299',2.2)
  trace('M0 -291 V-312',2.6);oval(0,-311,5,5,'#e2b871',ink,1.75)
  oval(0,-191,30,30,birch,ink,2.1);oval(0,-191,25,25,chalk,ink,1.6)
  for(let j=0;j<12;j++)at(0,-191,()=>line('M0 -21 L0 -18',ink,j%3===0?2:1.45),1,j*tau/12)
  box(-31,-145,62,27,4,'#fff8e8',ink,1.92)
  trace('M-30 -144 L0 -126 L29 -144 M-29 -120 L-8 -132 M29 -120 L10 -132',1.43)
  oval(0,-128,5,5,'#df816b',ink,1.2)
 }
 function houseGlass(){
  paint('M-157 -28 V-125 C-159 -201 -87 -256 0 -257 C95 -258 157 -205 157 -128 L157 -27Z','#d2e0cb',2)
  path('M-150 -139 C-146 -211 -74 -253 -3 -249 Q109 -252 145 -174 L-104 -137Z','#e3ebd9',null)
  for(let j=-3;j<=3;j++){
   let x=j*44
   line('M'+x+' -33 V-135 Q'+x+' -218 '+(x*.39)+' -249','#71978b',3.4)
  }
  for(const [x,h] of [[-128,.61],[-93,1.05],[-70,.74],[-28,.77],[46,.68],[79,.96],[125,.72]])at(x,-135,()=>{
   for(let j=-2;j<=2;j++)leaf(j*6,-1,1.23+r()*1.68,j*.5+r()*.39-.2,r()>.4?'#9fb89e':'#b9c494')
  },h)
  trace('M102 -192 v14 M92 -166 l10 -13 l10 13',1.56,soft)
  leaf(100,-165,1.1,-.9);leaf(104,-165,.92,.68)
  paint('M90 -167 H114 L109 -155 Q100 -151 95 -155Z','#deaa85',1.64)
  trace('M-156 -129 Q-34 -142 155 -129 M-139 -186 Q0 -212 140 -186',4.35,'#6f9585')
  trace('M-114 -174 L-100 -187 M-106 -169 L-95 -181 M60 -211 L76 -227 M-20 -192 l22 -24 M119 -143 l11 -13',2.7,chalk)
  paint('M-9 -257 L-7 -274 H7 L10 -257Z',wood)
  paint('M-28 -270 Q-30 -297 0 -300 Q29 -298 29 -270Z','#98b5a1')
  box(-33,-273,66,8,3,'#c4d8c0',ink,1.9)
  oval(0,-302,5,5,'#ebc682',ink,1.72)
  at(0,-132,()=>{
   paint('M-58 17 Q-40 -23 0 -33 Q40 -22 58 17Z','#f1d8b2')
   bloom(0,-8,'#d88a77')
  },1.18)
 }
 oval(6,-2,180,23,'#91765222')
 if(v!==3)chimney()
 paint('M-149 -154 L-146 -8 Q-3 -2 148 -7 L149 -150Z',v===1?'#fbefd3':'#fff5db',2.28)
 path('M-145 -132 L148 -135 L146 -106 Q-36 -117 -147 -99Z','#b796702c',null)
 for(let i of [-144,-48,47,144])at(i,-21,()=>paint('M-5 -118 Q-3 -44 -6 0 L5 0 L5 -115Z',v===2?'#99b2ae':birch,1.7))
 if(v===3)houseGlass()
 paint('M-152 -25 Q-23 -23 151 -24 L151 -5 Q44 -1 -151 -5Z','#d8c2a5',1.76)
 for(let x=-135;x<145;x+=35){line('M'+x+' -24 l-2 19','#987f66',1.33);line('M'+(x+4)+' -19 h13','#f4dfbd',1.64)}
 door();windowAt(-96);windowAt(92)
 if(v===0)bakeryRoof()
 if(v===1)orchard()
 if(v===2)post()
 if(v!==1){pot(-155,-2,.93);pot(159,0,1.09)}
 if(v!==0){
  for(let d of [-1,1])at(144*d,-115,()=>{
   trace(d<0?'M0 -9 Q-12 6 -4 19 Q5 34 -9 59':'M0 -9 Q-12 6 -4 19 Q1 34 -6 44',1.7,'#617456')
   for(let i=0;i<(d<0?9:7);i++){let x=-3-3*Math.cos(i*.84);leaf(x,i*7,.52+r()*.33,i%2?1.13:-1.03);if(i===(d<0?6:3))bloom(x,i*7,v===3?'#eab4b4':'#f2c588')}
  },d,0,1)
 }
}
