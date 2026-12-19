import {seaFlag} from './seaBreeze.js'
import {INK,soft,pen,random,canvas} from '../render/pen.js'
import {nib} from '../render/nib.js'

const milk='#fff1cc', cord='#f6d495', rust='#da745d', sea='#579e99'
const posts=[28,135,224,352,454]

function landing(c,winter,lit){
 const {path,at,oval,line}=pen(c), rng=random(174)
 c.transform(1,-.055,-.046,1,0,0)
 path('M-2 22 L477 19 L489 161 Q460 180 345 176 L0 161Z','#425b572c',null)
 for(const x of posts.slice(1))at(x,148,()=>{
  path('M-12 -10 L-11 23 Q-4 31 10 24 L12 -11Z','#98664b')
  line('M-7 4 L-7 17 M5 7 L4 13','#694534',1.55)
  line('M-18 21 Q-1 29 18 21 M-8 30 l10 1','#e4fff2c9',2.3)
 })
 path('M2 5 L468 4 L470 154 Q363 158 212 155 L4 154Z','#976348')
 line('M22 150 Q150 152 200 150 M216 151 L290 150 M369 152 L450 150','#c18554',2)
 // Every split, knot and fastener stays with its own board.
 let x=0
 for(let i=0;i<17;i++){
  const next=i===16?470:Math.round((i+1)*470/17+rng()*5-2)
  const w=next-x,a=Math.round(rng()*5-3),b=Math.round(143+rng()*5)
  at(x,0,()=>{
   const d=`M0 ${a+4} Q0 ${a} 4 ${a} L${w-3} ${a+1} Q${w} ${a+1} ${w} 6 Q${w+1} 59 ${w} ${b-4} q0 5 -4 5 L3 ${b} q-4 -1 -3 -6 Q-1 75 0 ${a+4}Z`
   path(d,['#e3b47f','#eec28a','#eab883','#dfaa75','#efc690'][Math.floor(5*rng())],soft,1.95)
   line(`M3 16 L3 ${a+5} Q4 ${a+2} ${w-5} ${a+4} M3 94 q-1 15 0 30`,'#ffe1aa',1.7)
   line(`M3 ${b-4} L${w-3} ${b-3} L${w-3} 116`,'#bb7b4c',1.6)
   for(const y of [11,134])oval(w*.5+rng()*4-2,y,1.7,1.55,'#87604a')
   for(let j=0;j<3;j++)at(5+(w-10)*rng(),20+76*rng(),()=>{
    line('M0 0 Q-2 15 0 27 M0 32 l1 3',j===1?'#fff0b47d':'#b87c4d8c',1.3)
   })
   if(i%3===1)at(w*.45,38+rng()*66,()=>{
    oval(0,0,2.1,5.1,'#ba784b')
    line('M-1 -20 C2 -8 -11 -1 -3 9 M5 -8 Q9 -2 4 12','#bf8656',1.35)
   })
  })
  x=next
 }
 // A spare coil behind the first piling, above the walking line.
 at(62,14,()=>{
  oval(1,2,20,9,'#8753344d')
  for(const d of [0,1,2])oval(0,-d*3,16,6,null,soft,5.5)
  for(const d of [0,1,2])oval(0,-d*3,16,6,null,cord,2.4)
  line('M4 -11 Q29 -8 21 1 C14 10 34 5 38 1',soft,5)
  line('M4 -11 Q29 -8 21 1 C14 10 34 5 38 1',cord,2.6)
  line('M-8 -11 L-5 6 M-3 -11 L0 6',soft,2)
 },.91,-.08)
 railing(c,0,winter,rng)
 // A low lamp on the back post. Its socket and the pool of light in the
 // night mask have the same anchor, near the free coil on the pier.
 at(posts[1],-32,()=>{
  path('M-9 0 L-12 -22 L11 -22 L9 -1 Q1 3 -9 0Z',lit?'#fff6b6':'#f8d699',soft,2)
  path('M-15 -22 Q-10 -32 -3 -31 Q-4 -37 0 -37 Q4 -36 4 -31 Q10 -30 15 -22Z',sea,INK,1.75)
  line('M-6 -21 L-4 -2 M5 -21 L4 -2',soft,1.45)
  oval(0,-.5,10,2.5,sea,INK,1.7)
  if(lit)pen(c).glow(0,-12,41,'#ffcc529e')
 })
}

// Near piles and their rope use the town depth mask just like fences.
// A walker at the lower edge of the jetty passes behind them.
export function frontRope(c,season){
 c.translate(-235,-114)
 c.transform(1,-.055,-.046,1,0,0)
 railing(c,1,season==='winter',random(2791))
}
function railing(c,side,winter,rng){
 const {at,oval,path,line}=pen(c)
 at(0,side?145:0,()=>{
  for(let i=1;i<posts.length;i++){
   if(!side&&i===3)continue
   const l=posts[i-1],r=posts[i]
   const d=`M${l} -18 Q${(l+r)/2} ${side?13:7} ${r} -18`
   line(d,soft,6.4);line(d,cord,3.3)
   c.setLineDash([1,6]);line(d,'#bf8855',2.75);c.setLineDash([])
  }
  for(const p of posts)at(p,0,()=>{
   oval(4,1,18,5,'#74453238')
   path('M-10 -30 L-9 1 Q-2 8 10 1 L11 -30Z','#ba8056')
   line('M-6 -27 L-5 -3','#edb877',2.8)
   line('M5 -20 l-1 14',soft,1.5)
   oval(.5,-30,10.7,5.1,'#f1c389',INK,2)
   oval(.2,-30,5.5,2.2,null,'#bb734a',1.35)
   for(const y of [-21,-16])at(0,y,()=>{
    line('M-10 0 Q0 5 10 0',soft,6)
    line('M-10 0 Q0 5 10 0',cord,3.2)
   })
   if(winter)path('M-11 -31 Q-9 -38 -3 -36 Q7 -40 11 -32 Q10 -26 5 -29 Q-12 -25 -11 -31Z','#fffdf0','#9a8d80',1.4)
  },1,(rng()-.5)*.12)
 })
}

function ferry(c,season,night){
 const {at,oval,line,path,box}=pen(c),{paint,trace}=nib(c,INK,2.5)
 const awning=({spring:'#e88d78',summer:'#edaf51',autumn:'#d77c4e',winter:'#88aaa9'})[season]||rust
 // Far gunwale, cockpit, and a pair of slatted seats.
 paint('M-117 -15 Q-14 -41 110 -27 L78 11 L-85 20Z','#c18b61')
 trace('M-110 -13 Q-4 -37 104 -25',3,milk)
 for(const x of [-75,-36])at(x,-22,()=>{
  path('M-8 18 L-10 -8 Q-10 -12 -4 -12 L17 -13 Q21 -13 21 -8 L23 17Z','#cd8560',soft,1.9)
  line('M-5 -8 L16 -9',cord,2)
  line('M-7 1 L19 0',soft,1.6)
 })
 for(const x of [-74,-6])at(x,0,()=>{
  line('M0 -3 L-4 -65',INK,7);line('M0 -3 L-4 -65','#edbb74',3.6)
 })
 paint('M4 -5 L7 -62 L51 -65 Q61 -63 64 -50 L73 -9Z','#f9daa2')
 const glass=night>.42?'#ffda83':'#99c7be'
 path('M12 -26 L13 -51 Q13 -55 17 -55 L31 -55 L31 -26Z',glass,soft,2)
 path('M38 -26 L38 -55 L52 -55 Q56 -55 58 -48 L63 -27Z',glass,soft,2)
 trace('M16 -40 l8 -10 M43 -38 l9 -11 M48 -35 l7 -8',2,milk)
 trace('M11 -20 L62 -21',2,'#c58a54')
 // A folded striped awning with individual scallops.
 paint('M-87 -54 Q-83 -79 -62 -83 Q-19 -88 42 -86 Q60 -84 70 -60 Q4 -56 -87 -54Z',milk)
 for(let i=0;i<7;i++)at(-86+i*22,0,()=>{
  const lean=(3-i)*5
  if(i%2===0)path(`M0 -55 Q${lean*.52} -75 ${lean+5} ${i===0?-79:-83} L${lean+19} -84 Q${21+lean*.6} -75 22 -56Z`,awning,null)
  path('M0 -56 L22 -57 L22 -51 Q12 -40 1 -50Z',i%2?milk:awning,soft,1.9)
  line('M4 -54 L18 -55','#fff6d784',1.6)
 },1,-.024)
 trace('M-86 -56 Q-14 -56 68 -60',2.25,soft)
 trace('M-84 -59 Q-60 -59 -47 -59 M17 -61 L50 -62',1.45,milk)
 trace('M-86 -54 Q-80 -83 -62 -83 Q-12 -88 42 -86 Q60 -84 70 -57',2.1,INK)
 trace('M-66 -80 Q-24 -85 39 -83',2,milk)
 if(season==='winter')paint('M-74 -79 Q-70 -86 -56 -86 Q-32 -92 -17 -88 Q8 -94 27 -89 Q55 -91 56 -80 Q42 -81 36 -79 Q29 -72 24 -80 Q-6 -84 -29 -79 Q-36 -74 -42 -80 Q-67 -76 -74 -79Z','#fffcf0',1.7)
 // Enamel hull, rubbing strake, painted waterline.
 paint('M-119 -15 Q-29 3 65 -12 Q93 -15 119 -27 Q107 10 72 28 Q15 40 -76 32 Q-107 25 -119 -15Z',sea)
 paint('M-119 -15 Q-19 6 80 -15 L119 -27 Q110 -5 87 9 Q14 31 -96 16 Q-111 5 -119 -15Z',milk,1.85)
 trace('M-112 -7 Q-3 14 91 -10 L111 -18',3.6,rust)
 trace('M-120 -16 Q16 8 119 -28',7,INK)
 trace('M-120 -16 Q16 8 119 -28',3.55,'#e7ad6e')
 trace('M-90 22 Q-63 28 -18 27 M16 27 Q44 27 68 21',2,'#b8ddbc')
 for(const x of [18,43,68])at(x,10-x*x*.00155,()=>{
  oval(0,0,6.2,6.1,'#eeb56a',soft,1.65)
  oval(0,0,3.95,3.93,night>.42?'#ffedac':'#50757b')
  oval(-1,-1.8,1.54,1.25,milk)
 })
 // The little shell crest.
 at(-15,11,()=>{
  path('M-3 5 Q-14 -1 -8 -4 Q-8 -9 -3 -7 Q0 -12 4 -7 Q11 -9 9 -3 Q14 -1 3 5Z','#f4b682',soft,1.3)
  line('M-5 -4 L-2 2 M0 -6 V1 M5 -4 L2 2','#bb6845',1.35)
 })
 line('M-70 -9 Q-55 16 -41 -8',soft,2.3)
 at(-56,3,()=>{
  oval(0,0,14,14,null,INK,10.6)
  oval(0,0,14,14,null,milk,7.2)
  for(let i=0;i<4;i++)at(0,0,()=>line('M-3 -13.5 Q0 -14.3 3 -13.5',rust,7.4),1,.33+i*Math.PI/2)
 })
 line('M-100 -18 L-102 -44',INK,3.5)
 oval(-102,-45,4,4,night>.42?'#fff7b4':cord,soft,1.7)
 line('M-102 -41 Q-89 -30 -77 -47',soft,1.6)
 path('M-98 -38 L-90 -37 L-94 -28Z',sea,soft,1.5)
 path('M-89 -37 L-82 -41 L-82 -32Z',rust,soft,1.5)
 line(season==='winter'?'M-1.26 -90 L-3 -123':'M-1 -85 L-3 -123',INK,3.8)
 oval(-3,-124,3.5,3.6,'#efb858',soft,1.6)
 line('M-39 -54 L-39 -43',soft,2.3)
 box(-46,-42,14,17,5,night>.42?'#fff4a8':'#ffd584',INK,1.9)
 line('M-45 -39 h12 M-44 -27 h10',soft,2)
}

// Keep only the current season's paint. Moving elements are drawn separately.
let cached
function artwork(season,lit){
 if(cached?.season===season&&cached.lit===lit)return cached
 function layer(w,h,x,y,draw){
  const image=canvas(w*2,h*2),c=image.getContext('2d')
  c.scale(2,2);c.translate(x,y);draw(c)
  return image
 }
 cached={season,lit,
  deck:layer(530,266,24,76,c=>landing(c,season==='winter',lit)),
  boat:layer(264,180,132,136,c=>ferry(c,season,lit?1:0))}
 return cached
}

export function drawJetty(c,t,season,night,kind){
 c.save()
 c.translate(5360,1380)
 const {oval,line,glow,at}=pen(c),{deck,boat}=artwork(season,night>.42)
 const sway=Math.sin(t*1.43),dx=340+1.7*sway,dy=-61+2*Math.sin(t*1.97),roll=.014*sway
 for(const p of posts.slice(1))at(p-7,171-p*.055,()=>{
  const u=Math.sin(t*2+p)
  oval(2,1,24+3*u,6,'#24696244')
  line(`M${-19-u*4} 2 Q-10 9 10 7 M15 6 l5 -2`,'#e3fff2ad',1.8)
 })
 oval(dx,dy+30,128,15,'#255e6063')
 // Break up the inverted silhouette in horizontal bands on the water.
 c.save()
 c.globalAlpha*=.25
 c.translate(dx,dy+51);c.scale(1,-.53)
 for(let j=0;j<15;j++){
  const y=j*9
  c.drawImage(boat,0,y*2,528,14,-132+Math.sin(t*2+y)*4,y-101,264,7)
 }
 c.restore()
 at(dx,dy,()=>{
  c.drawImage(boat,-132,-136,264,180)
  at(-3+20/38,-113,()=>{
   c.transform(1,0,2/38,1,0,0)
   seaFlag(c,t,season,kind,0,rust,true)
  })
  if(night>0){
   c.save();c.globalAlpha*=night
   glow(-102,-45,25,'#ffdc6dbb')
   glow(-39,-34,55,'#ffda6ecd')
   glow(36,-41,72,'#ffcb6375')
   glow(45,6,36,'#ffe99885')
   c.restore()
  }
 },1,roll)
 for(const [x,y] of [[218,-42],[288,-22],[355,-22],[438,-48],[459,-35]]){
  at(x+sway*4,y,()=>line('M-13 -1 Q-1 3 6 0 M11 0 h4','#fffceaaf',2))
 }
 c.drawImage(deck,-24,-76,530,266)
 // Mooring lines follow the rolling gunwale while the bights stay fixed.
 for(const [sx,sy,x,y] of [[-100,-12,225,-29],[107,-24,455,-43]]){
  const a=dx+sx*Math.cos(roll)-sy*Math.sin(roll),b=dy+sy*Math.cos(roll)+sx*Math.sin(roll)
  const d=`M${a} ${b} Q${a-4} ${y+9} ${x} ${y}`
  line(d,soft,5.8);line(d,cord,2.9)
  oval(a,b,3,3,cord,soft,1.4)
 }
 c.restore()
}
