import {maple,berries,drift} from './seasonalDetails.js'
const russet=['#d89c61','#dcb570','#edc985','#b3ad70','#cd9154']
const lush=['#8cba7c','#93c299','#b3d087','#81aa74','#92bf85']
import {pen,random,tau} from '../render/pen.js'

// Small plants are painted at their roots. Use the same few pen weights as
// the trees, and leave breaks in the fine lines on the sunlit side.
const edge='#5d5944',vein='#65724c',shadow='#816b4029',cream='#fff8d9'
const green=['#a1be95','#bfd095','#d3d897','#a8b77e','#bccb8b']
const cool=['#8fb69d','#adcaaa','#bed2ab','#abbf89','#94b69a']

function leaf(g,x,y,angle,k,fill,width=1){
 g.at(x,y,()=>{
  g.path('M0 0 Q-11 -9 -2 -23 Q10 -16 5 -5 Q3 -1 0 0Z',fill,vein,1.2)
  g.path('M-2 -21 Q4 -15 0 -4 Q-1 -15 -2 -21','#fff7c867',null)
  g.line('M0 0 Q-2 -5 -1 -12',vein,1)
 },k*width,angle,k)
}

function spray(g,x,y,k,r,palette=green,n=5){
 g.at(x,y,()=>{
  for(let i=0;i<n;i++){
   const t=i/(n-1)-.5
   leaf(g,t*11,0,t*2.64+(r()-.5)*.37,.84+r()*.48-Math.abs(t)*.55,palette[(r()*palette.length)|0],.83+r()*.42)
  }
 },k)
}

function clover(g,x,y,k,r){
 g.at(x,y,()=>{
  g.line('M1 3 Q-2 -2 1 -8',vein,1.4)
  for(let i=0;i<3;i++)g.at(1,-7,()=>{
   g.path('M0 0 C-13 -4 -7 -15 0 -10 C6 -16 13 -6 0 0Z',green[(r()*5)|0],vein,1.28)
   g.line('M-3 -6 l3 2 l3 -2','#fdf6c3aa',1.6)
  },1,i*tau/3)
 },k,r()-.5)
}

// Base planes of three hedge profiles. Each has a different high point,
// a short scalloped lip at ground level and its own sites for twigs.
const shrubs=[
 ['M-45 -13 Q-56 -23 -42 -31 Q-43 -45 -26 -42 C-24 -59 -3 -63 5 -51 Q23 -54 24 -37 C35 -41 42 -31 38 -24 Q54 -18 44 -7 Q38 0 27 -3 Q20 7 5 0 Q-10 7 -18 -1 Q-37 2 -36 -7 Q-47 -6 -45 -13Z',
  [[-27,-28],[9,-35],[24,-15],[-6,-15],[-10,-46]]],
 ['M-47 -10 C-60 -20 -47 -33 -36 -30 Q-32 -43 -18 -34 Q-13 -39 -4 -35 C-2 -50 18 -51 24 -42 Q43 -46 42 -28 C56 -27 57 -10 43 -10 Q42 3 25 -2 Q14 5 2 0 Q-12 7 -19 -1 Q-37 5 -40 -6 Q-47 -4 -47 -10Z',
  [[-30,-17],[12,-34],[32,-21],[4,-12],[-12,-23]]],
 ['M-39 -9 C-52 -14 -50 -28 -40 -31 Q-46 -46 -29 -49 C-23 -62 -6 -57 -4 -46 Q4 -47 9 -40 C20 -51 38 -41 35 -29 Q49 -27 43 -17 Q54 -4 36 -5 Q27 4 15 -1 Q2 6 -12 -1 Q-32 3 -32 -7 Q-38 -5 -39 -9Z',
  [[-25,-34],[18,-28],[31,-14],[-9,-16],[-14,-43]]]
]
function thicket(g,v,seed,r,season){
 const {c,path,line,oval,at}=g
 const [hull,sites]=shrubs[seed%3]
 const autumn=season==='autumn',winter=season==='winter'
 const [main,shade,light]=winter?['#9fb7a4','#78958b','#fffdf5']:
  autumn?(v==='blueberry'?['#e4a67c','#bf7354','#ffd899']:['#e4c37e','#bc8c55','#ffdda1']):
  season==='summer'?(v==='rose'?['#b2cc88','#759957','#e1ebac']:['#92bf92','#609576','#c6e2a6']):({
  rose:['#d4d6a6','#9bac79','#f2e5bb'],sage:['#c3d2a3','#88aa7c','#e3e9be'],
  currant:['#d4d993','#a2ad65','#f3e5ad'],blueberry:['#b3cda6','#779e84','#dee4b8']
 })[v]
 const rose=v==='rose',sage=v==='sage',blue=v==='blueberry'
 // New shoots break the skyline.
 const [tx,ty]=sites[1]
 at(tx,ty,()=>{
  line('M0 0 Q-7 -17 1 -26',vein,1.7)
  if(winter)return at(0,-23,()=>berries(g),.75)
  leaf(g,-2,-19,-.98,.62,main)
  leaf(g,-2,-21,.95,.7,shade)
 },.7+r()*.26,r()*.7-.3)
 if(winter){
  path(hull,main,edge,1.7)
  c.save()
  c.clip(new Path2D(hull))
  path('M-60 -65 H60 V-14 Q44 -9 35 -17 Q18 -11 13 -20 Q5 -8 -6 -16 Q-25 -8 -28 -17 Q-42 -12 -60 -15Z','#fffef6','#9bacb0',1.31)
  line('M-33 -22 q6 3 11 0 M-5 -21 q6 3 9 0 M18 -21 l5 -1','#d6e7e8',2.24)
  c.restore()
  line(hull,edge,1.55)
  for(const [x,y] of [sites[0],sites[2]])at(x,y+3,()=>berries(g),.78)
  at(-12,-1,()=>drift(g),1.05)
  return
 }
 path(hull,main,edge,1.7)
 c.save();c.clip(new Path2D(hull))
 path('M-59 -30 Q-48 -15 -39 -20 Q-28 -7 -17 -13 Q-8 -6 3 -12 Q15 -6 22 -16 Q44 -12 52 -36 L60 12 H-65Z',shade+'a0',null)
 path('M-60 -20 Q-38 -41 -31 -33 Q-27 -43 -12 -39 Q1 -47 9 -34 Q26 -41 35 -29 Q49 -33 60 -16 V-70 H-60Z',light+'c2',null)
 for(let i=0;i<7;i++){
  const x=r()*84-42,y=-11-r()*32
  oval(x,y,4+r()*5,3+r()*4,i%2?shade+'38':light+'70',null,0,r()-.5)
 }
 c.restore()
 line(hull,edge,1.55)
 for(let i=0;i<sites.length;i++){
  const [x,y]=sites[i]
  at(x,y,()=>{
   if(autumn&&(i===4||rose||sage)){
    if(i%2)berries(g)
    else maple(g,i===2?'#ffdc80':'#dc8556')
   }else if(sage||i===4||i===2&&seed%2){
    if(i%2)line('M-9 0 q4 6 8 0 q4 4 7 -1','#61704c',1.35)
    else{
     path('M0 2 Q-10 0 -11 -7 Q-3 -8 0 2 Q1 -6 9 -5 Q7 1 0 2',shade,vein,1)
     oval(9,5,3,1.65,light)
    }
    oval(-9,-6,3,1.8,cream,null,0,-.31)
   }else if(rose){
    oval(6,3,7,3,shade,null,0,-.86)
    path('M-6 -1 C-11 -5 -5 -11 0 -7 Q7 -12 8 -4 Q14 1 7 5 Q6 12 0 8 Q-7 12 -7 5 Q-14 1 -6 -1Z',i%2?'#fff4de':'#f4b0a0','#a3664d',1.25)
    path('M-4 1 C-6 -4 4 -6 4 0 Q3 5 -1 3 Q-4 0 0 -1','#ffd2ac','#b67456',1.1)
   }else{
    line('M-5 1 Q-4 -7 0 -8 L5 0',vein,1.3)
    path('M0 -7 Q1 -15 10 -12 Q7 -5 0 -7',shade,vein,1.14)
    const berries=blue?[[-4,0],[4,0],[0,6]]:[[-4,1],[4,4]]
    for(let j=0;j<berries.length;j++){
     const [a,b]=berries[j]
     oval(a,b,4.1,4.45,blue?(j?'#7886a1':'#9e9bb7'):(j?'#ca6853':'#ef9063'),edge,1.2)
     oval(a-1,b-1.5,1.16,1.24,cream)
    }
   }
  },.76+r()*.29,r()*.78-.39)
 }
 if(autumn)spray(g,-34,-1,.69,r,russet,3)
 else if(r()>.48)spray(g,-34,-1,.69,r,green,3)
 else clover(g,31,0,.68,r)
 if(rose&&!autumn)oval(-21,2,3.9,1.9,'#e49a83','#af7152',.8,-.3)
}

function fern(g,r){
 const {line,path,at}=g
 for(let j=0;j<5;j++){
  const a=(j-2)*.52+(r()-.5)*.32,k=1.12+r()*.22-Math.abs(a)*.42
  at((j-2)*6,-3,()=>{
   // Curving rachis with paired, tapering pinnae.
   const curl='M0 0 Q-1 -30 11 -42'
   for(let i=0;i<4;i++){
    let t=(i+1)/5,x=11*t*t-2*t*(1-t),y=-60*t+18*t*t
    for(let d of [-1,1])at(x,y+(d===1?1:-1),()=>{
     path('M0 0 Q-1 -12 13 -10 Q11 0 0 0Z',d<0?'#a3be89':'#c3d491',vein,1.35)
    },d*(1.02-i*.103),t*.7,1-i*.1)
   }
   leaf(g,7,-37,.77,.56,green[j])
   line(curl,vein,1.5)
  },k,a)
 }
 spray(g,1,0,.86,r,cool)
 if(r()>.3)at(-25,-4,()=>line('M0 0 Q-2 -21 -11 -20 C-18 -19 -15 -10 -10 -13 Q-8 -15 -11 -16','#6a8157',2.4),1,-.3)
}


function grass(g,v,r,palette=v==='oats'?green:cool){
 const {at,line,path,oval}=g
 const reed=v==='reed',rush=v==='rush',n=reed?2:3+(r()*3|0)
 // Bent stems and the leaf fans are independent, so the tufts don't
 // all point at the same angle or carry the same number of seeds.
 for(let i=0;i<n;i++){
  const dir=(i/(n-1)-.5)*.96+r()*.3-.14
  at(dir*32,-2,()=>{
   line('M0 0 Q-5 -23 0 -49',vein,1.62)
   if(reed){
    path('M-4 -47 Q-4 -62 1 -64 Q7 -65 5 -49 Q5 -42 0 -42 Q-4 -42 -4 -47Z','#bb8052',edge,1.46)
    line('M-1 -58 l-1 8','#f3c58f',1.6)
   }else if(rush){
    for(let j=0;j<3;j++){
     line('M0 -40 l'+(j*5-5)+' '+(-7-j*3),vein,1.2)
     oval(j*5-5,-48-j*3,2.4,3,j?'#f2deb6':cream,edge,1,(j-1)*.5)
    }
   }else{
    for(let j=0;j<3;j++)for(const d of [-1,1])oval(d*3+j*.6,-44-j*5,2.28,4.7,j?'#efcc80':'#e3b269','#926c41',1.05,d*.69)
    oval(2,-60,2.6,4.6,'#f9dc96','#926c41',1.05,.21)
   }
  },.71+r()*.45,dir)
 }
 for(let i=0;i<10;i++){
  const t=i/9-.5
  at(t*38,-1-r()*4,()=>{
   path('M-2 0 Q-1 -26 -10 -37 Q5 -33 4 -7 Q4 -1 0 0',palette[i%5],vein,1.25)
   line('M1 -9 Q1 -19 -3 -26','#f8f3c3b8',1.45)
  },r()<.5?1:-1,t*2.29+r()*.2,.63+r()*.62)
 }
 spray(g,0,0,.73,r,palette)
}

function dormant(g,r,stalks){
 const {at,line,oval}=g
 for(let i=-2;i<=2;i++){
  const h=stalks?27+r()*23:12+r()*15
  at(i*8,-1,()=>{
   line('M0 0 Q-5 '+(-h*.42)+' 0 '+(-h)+' M-3 '+(-h*.42)+' l-7 -9','#9e805b',1.76)
   if(stalks){
    oval(0,-h,3.3,7.52,'#b88e65',edge,1.15,.14)
    at(0,-h-6,()=>drift(g),.26,0,.43)
   }else oval(-1,-h,2.5,4,'#cb946d','#8b7259',1.08,.32)
  },1,i*.28+.24*r()-.12)
 }
 at(-7,-2,()=>drift(g),1.24,0,1)
 at(18,-1,()=>drift(g),.64)
}
export function border(c,v,seed,season='spring'){
 const r=random(Math.imul(seed,5171)+389),g=pen(c)
 g.oval(2,-3,v==='clover'?34:43,8,shadow)
 const k=.9+r()*.15
 g.at(0,0,()=>{
  const stalks=v==='oats'||v==='reed'||v==='rush'
  if(!stalks&&!['clover','mint','fern'].includes(v))return thicket(g,v,seed,r,season)
  if(season==='winter')return dormant(g,r,stalks)
  if(season==='autumn'){
   if(stalks)grass(g,v,r,russet)
   else{
    spray(g,0,-2,v==='fern'?1.72:1.26,r,russet,8)
    g.at(-16,-5,()=>maple(g),.94,-.48)
    g.at(22,-9,()=>maple(g,'#ffdc83'),.76,1.12)
   }
   return
  }
  if(season==='summer')spray(g,-8,-6,1.34,random(seed*7357),lush,6)
  if(v==='fern')fern(g,r)
  else if(v==='oats'||v==='reed'||v==='rush')grass(g,v,r)
  else if(v==='clover'){
   for(let i=0;i<8;i++)clover(g,(i%4-1.5)*17+r()*10-5,i<4?-10-r()*10:-r()*3,.71+r()*.58,r)
   for(let j=0;j<2;j++){
    const x=j*41-24,y=-19-r()*18
    g.line('M'+[x,-8]+'q-6 -8 0 '+(y+8),vein,1.46)
    g.at(x,y,()=>g.path('M-6 -1 Q-6 -7 -2 -6 Q2 -10 4 -5 Q9 -3 6 2 Q3 8 -2 5 Q-8 4 -6 -1Z',j?'#f4b5b6':cream,'#9c765f',1.14))
   }
  }else if(v==='mint'){
   for(const d of [-1,1])spray(g,d*19,-5,.96+r()*.44,r,cool)
   spray(g,1,-1,1.5+r()*.37,r,green,6)
   if(r()<.58){
    g.oval(-5,-19,4,5,'#db7658',edge,1,.7)
    g.oval(-2,-22,2.2,1.9,edge)
    g.oval(-7,-19,.86,.91,edge);g.oval(-4,-17,1,1,edge)
   }
  }
 },(r()>.5?1:-1)*k,0,.83+r()*.26)
}

// Three growth habits for the wild mushrooms, plus little parasols.
// The rim casts a thin shadow on the stalk, even in the small clusters.
const caps=[
 'M-14 -13 C-12 -22 -7 -29 1 -28 Q12 -27 14 -14 Q13 -11 5 -12 Q-10 -10 -14 -13Z',
 'M-16 -15 Q-13 -21 -6 -22 Q-1 -25 5 -22 Q16 -20 17 -14 Q11 -10 1 -12 Q-12 -10 -16 -15Z',
 'M-10 -14 Q-7 -29 -2 -31 Q4 -34 7 -25 L11 -15 Q7 -11 0 -14 Q-6 -11 -10 -14Z',
 'M-14 -14 Q-17 -19 -11 -20 Q-7 -22 -2 -25 Q5 -27 9 -22 Q19 -19 13 -13 Q6 -10 1 -12 Q-9 -9 -14 -14Z'
]
const colonies=[
 [[-5,-1,1.12],[11,1,.67]],[[0,0,1.15]],
 [[-13,0,.61],[6,-4,1.09],[17,1,.49]],
 [[0,-4,1],[-13,1,.66],[8,3,.72]],[[8,0,1],[-12,-3,.73]],
 [[-17,1,.49],[-8,-3,.75],[3,0,.68],[15,-3,.54]]
]
export function fungi(c,v,seed,season='spring'){
 const g=pen(c),{path,oval,line,at}=g,r=random(seed*12907)
 const style=(v+Math.floor(r()*4))%4,group=colonies[seed%colonies.length]
 const color=[['#e07e54','#ca7754','#ee9672'],['#db994b','#d8a464','#e8bb69'],['#bf7058','#af7452','#d4936a']][v][seed%3]
 oval(1,1,group.length===1?14:22,4,shadow)
 if(season==='winter'){
  at(-4,0,()=>drift(g),.92)
  at(11,-4,()=>berries(g),.64)
  return
 }
 if(r()>.29)spray(g,r()<.5?-15:14,-1,.56+r()*.33,r,season==='autumn'?russet:season==='summer'?lush:green,3)
 for(const [x,y,k] of group){
  at(x,y,()=>{
   const tall=style===2
   path(tall?'M-3 -1 Q-1 -10 -4 -19 L2 -19 Q1 -10 3 -2 Q2 2 -3 -1Z':'M-5 -2 Q-2 -11 -5 -18 L4 -18 Q2 -10 6 -3 Q6 2 -1 1 Q-6 1 -5 -2Z','#fff1cc','#725540',1.48)
   if(style===1||style===3){
    oval(0,-13,style===1?15:12,4,'#f4c599','#865942',1.28)
    line('M-7 -11 l3 -2 M7 -11 l-3 -2','#ba7951',1.18)
   }
   path(caps[style],color,'#74523a',1.45)
   if(style===0||style===3){
    oval(-5,-20,2.9,2.6,cream,null,0,-.38)
    oval(5,-17,1.86,1.84,cream)
    if(k>.8)oval(2,-23,1.4,1.22,'#fff0cc')
   }else{
    line(style===2?'M-2 -27 Q-5 -23 -6 -18 M1 -22 l-1 4 M5 -20 l2 4':'M-10 -17 Q-7 -20 -3 -20 M5 -16 l2 1','#fce4aa',1.67)
   }
  },k,(x*.009)+r()*.29-.12)
 }
 if(season==='autumn')at(-13,-1,()=>maple(g),.82,-.53,.56)
 else if(seed%5===0)clover(g,14,2,.54,r)
 else line('M-19 1 l-4 -5 M-16 1 q1 -5 4 -6 M19 1 l3 -3',vein,1.23)
}


function flowerHead(g,v,i){
 const {path,line,oval,at}=g
 if(v==='cup'){
  path('M0 9 Q-12 8 -10 -8 L-4 -4 Q-1 -10 2 -10 L5 -5 L10 -8 Q13 6 0 9Z',i%3?'#e89d87':'#f2c5b4','#965d4b',1.48)
  path('M-9 -7 Q2 -2 3 8 Q-9 6 -9 -7','#fff0c599',null)
  line('M-6 -5 Q-2 -3 0 2 Q2 -3 6 -5','#b97256',1.2)
  return
 }
 if(v==='iris'){
  path('M0 4 Q-15 12 -11 2 L-5 -2 Q-14 -11 -7 -10 L-3 -7 Q-3 -15 3 -14 Q7 -13 5 -7 Q12 -12 10 -6 L6 -1 Q16 1 12 7 Q7 11 0 4Z','#f4d075','#a17443',1.48)
  line('M-6 5 L-1 0 L3 2 L7 5 M0 -8 L0 -3','#fff3bd',2.3)
  oval(0,0,2.7,1.79,'#cf8549')
  return
 }
 const petals=v==='star'?'M0 -12 Q4 -9 4 -4 Q8 -6 12 -3 Q11 1 5 3 Q8 8 6 11 Q1 10 0 6 Q-3 11 -8 10 Q-9 6 -6 2 Q-12 2 -12 -4 Q-7 -6 -4 -4 Q-5 -9 0 -12Z':
  v===1?'M-3 -6 C-3 -15 5 -14 4 -6 C10 -13 14 -6 8 -3 C16 -3 14 6 7 4 C12 11 4 14 2 7 C2 15 -7 14 -5 6 C-10 12 -15 3 -8 1 C-16 -1 -12 -8 -6 -5 Q-7 -10 -3 -6Z':
  'M-4 -5 C-4 -14 6 -14 5 -6 C14 -10 15 3 7 3 C11 12 1 14 -1 7 C-5 15 -15 6 -8 1 C-16 -4 -9 -11 -4 -5Z'
 const white=v===1||v==='star'||i%5===4
 const color=white?'#fffbea':v==='blue'?(i%2?'#acbfdb':'#c5c7eb'):v===2?(i%2?'#fab3a0':'#ed958a'):i%2?'#f6cc76':'#f6dd92'
 path(petals,color,v==='blue'?'#697191':'#976949',1.33)
 if(v===2||v==='blue')at(0,0,()=>line('M1 -4 l-1 3 M-4 0 l3 1 M3 1 l2 -1',cream,2),1.38)
 oval(0,0,v==='star'?2.55:3.7,3.23,v===0?'#d38f47':'#efbf5c','#ab7046',1)
 oval(-1,-1,1,.87,cream)
}
function bells(g,x,y,k,dir,bud){
 const {line,at,path}=g
 at(x,y,()=>{
  line('M0 0 C-9 -31 -3 -60 20 -54',vein,1.75)
  for(const [u,v,a,s] of [[16,-54,.43,.74],[5,-51,.16,.86],[-1,-43,-.03,1],[-3,-31,-.32,1.13]]){
   at(u,v,()=>{
    line('M0 0 Q7 0 7 6',vein,1.6)
    if(bud||u===16){
     g.oval(7,9,3.5,5.1,bud?'#e7eabd':'#fffdf1','#7e7b58',1.35,-.38)
     return
    }
    path('M2 9 Q3 4 8 5 Q13 6 13 10 Q13 13 15 15 Q12 18 10 15 Q8 19 5 16 Q1 18 -1 15 Q2 12 2 9Z','#fffdf1','#75654b',1.24)
    line('M3 12 Q5 10 4 8','#dddbc1',1.4)
   },s,a)
  }
 },k*dir,0,k)
}


export function flowerBed(c,v,seed,season='spring'){
 const g=pen(c),r=random(seed*9631+19),{at,path,line,oval}=g
 const bellsOnly=v==='bells',sword=bellsOnly||v==='iris'||v==='cup'
 // Each knot has its own height, root depth and number of stems.
 // Keep a few open patches of grass between the knots.
 const forms=[
  [[-56,-7,.54,1],[-20,-10,.97,3],[17,-2,.74,2],[50,-9,.8,2]],
  [[-43,-13,1.04,3],[-15,-4,.64,2],[34,-3,.85,3],[61,-1,.5,1]],
  [[-52,0,.57,2],[-4,-12,1.01,4],[40,-7,.69,2]],
  [[-48,-5,.74,3],[12,-11,1,3],[39,0,.61,2]],
  [[-45,-1,.67,2],[-8,-4,.94,3],[38,-17,.93,3]],
  [[-57,-13,.72,1],[-24,-8,.94,3],[8,0,.62,2],[56,-4,.81,1]]
 ]
 const form=bellsOnly?[[-53,-1,.68,1],[-23,-9,1,2],[32,-2,.78,2],[57,-9,.54,1]]:
  v==='cup'?forms[2]:v==='iris'?forms[4]:forms[seed%forms.length]
 const lean=r()-.5,plants=[],flip=seed%2?1:-1
 for(const [u,b,tall,count] of form){
  const center=flip*u
  oval(center,b,12+6*count,5+count,shadow)
  if(season==='winter'){
   at(center,b,()=>dormant(g,r,false),.4+.41*tall)
   continue
  }
  if(season==='autumn'){
   spray(g,center,b,1.27*tall,r,russet,6)
   for(let j=0;j<count;j++){
    const d=(j-(count-1)/2)*13,h=(33+20*r())*tall
    line('M'+[center+d*.41,b]+'q'+[d*.6,-h*.7,d,-h],'#96743d',1.52)
    at(center+d*1.41,b-h,()=>{
     if((seed+j)%3===0)berries(g)
     else{
      for(let n=0;n<9;n++)oval(8*Math.sin(n*tau/9),-8*Math.cos(n*tau/9),3.75,6,j%2?'#e6a259':'#ffd579','#ab7044',1.11,n*tau/9)
      oval(0,0,5.9,5.8,'#9b633e','#735134',1.12)
      oval(-1,-2,2.3,1.4,'#eac275')
     }
    },.47+.52*tall,r())
   }
   continue
  }
  for(let j=0;j<count;j++){
   const offset=j-(count-1)*.5
   const x=center+offset*(bellsOnly?22:14)+r()*5-2
   const y=b+r()*5-2.5+offset*3,dx=offset*5+(r()-.5)*9+lean*7
   const h=(40+r()*10-5*Math.abs(offset))*tall
   const k=(.69+r()*.25)*(.42+tall*.66)
   plants.push({x,y,h,k,dx,dir:offset===0?-flip:Math.sign(offset),bud:bellsOnly&&tall<.65})
   spray(g,x,y-2,.83*k,r,v==='blue'||bellsOnly?cool:green,3)
  }
 }
 if(season==='winter'||season==='autumn')return
 plants.sort((a,b)=>a.y-b.y)
 for(const [i,{x,y,h,k,dx,dir,bud}] of plants.entries()){
  if(bellsOnly)bells(g,x,y,k,dir,bud)
  else{
   line('M'+[x,y]+'q'+[dx*.4+6,-h*.54,dx,-h],vein,1.64)
   if(i%3===0&&h>28){
    const d=x>0?1:-1
    line('M'+[x+dx*.5+2,y-h*.43]+'l'+[d*10,-14],vein,1.43)
    oval(x+dx*.5+2+d*10,y-h*.43-15,3.4,5.3,v===2||v==='cup'?'#f2a28c':cream,'#8a774a',1.14,d*.44)
   }
  }
  for(let d of [-1,1])leaf(g,x+1,y,d*(sword?.41+r()*.46:.81+r()*.6),k*(sword?.86+r()*.5:.6+r()*.35),green[(i+(d+1))%5],v==='iris'?.55:.82)
  if(!bellsOnly)at(x+dx,y-h,()=>flowerHead(g,season==='summer'&&i%3===0?'blue':v,i),k*(v==='star'?.86:1),dx*.04+r()*.35-.22)
 }
 for(const [i,[x,y,tall]] of form.entries()){
  if(tall<.65)continue
  const u=x*flip+(r()-.5)*14
  spray(g,u,y+4,season==='summer'?.91:.54,r,season==='summer'?lush:green,3)
  if(!sword&&i%2===seed%2)at(u,y-8,()=>flowerHead(g,v==='blue'?'blue':'star',4),.54+r()*.12,r())
 }
}
