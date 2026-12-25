import {dryingNet} from './dryingNet.js'
import {islePier,isleRails} from '../../simulation/piers.js'
import {seat,sling} from './furniture.js'
import {brush,ink,wood,oak,shade,rope,milk,rust,lagoon,pine,leaf,slate,gold,pink} from './brush.js'
import {tau} from '../../render/pen.js'
function coconut(g,x,y,k=1){
 const {at,oval,line}=g
 at(x,y,()=>{
  oval(0,0,14,15,'#bb8557',ink,1.85,-.25)
  line('M-8 -9 Q-15 1 -6 10',rope,1.73)
  for(const [dx,dy] of [[3,-8],[8,-4],[2,-3]])oval(dx,dy,1.6,1.8,ink)
 },k)
}
function bowl(g,x,y,k=1,col=lagoon){
 const {at,oval,paint,line}=g
 at(x,y,()=>{
  paint('M-18 0Q-14 18 0 16Q17 17 18 0Z',col,1.9)
  oval(0,0,18,5,milk,ink,1.89)
  oval(0,0,13.4,3.4,'#d6995f')
  line('M-12 6l4 4',milk,1.54)
 },k)
}
function market(g,fruit){
 const {at,oval,paint,line,trace,plank,winter,frost,blade,path,fish,shell}=g
 const roof=fruit?'#e89b60':'#80afa7'
 for(const x of [-78,77])plank(x,-71,141,11,1.55,wood)
 paint('M-87 -41Q0 -44 87 -41 L84 -2Q-9 3 -85 -1Z',oak)
 for(let j=0;j<9;j++){
  line('M'+(-80+j*19)+' -38l-1 35',shade,1.25)
  line('M'+(-76+j*19)+' -31l1 6',rope,1.68)
 }
 paint('M-96 -40 L-74 -72L76 -72 L95 -40Z',wood)
 for(const x of [-52,3,53])at(x,-54,()=>{
  if(fruit){
   if(x===3){
    for(let i=0;i<3;i++)coconut(g,(i-1)*14,i%2?-10:0,.89)
   }else{
    blade(-2,-5,-.5,1.26);blade(3,-4,.84,1.15,pine)
    for(let j=0;j<5;j++){
     oval((j%3)*14-14,-Math.floor(j/3)*10,8,8,j%2?gold:rust,ink,1.42)
     oval((j%3)*14-16,-Math.floor(j/3)*10-3,1.83,1.65,milk)
    }
   }
  }else{
   for(let j=0;j<3;j++)fish(-13+j*13,-4,.93,-1.13,j%2?pink:slate)
   line('M-16 5l4 -1 M7 5 h6',milk,1.91)
  }
  plank(0,10,51,10,-.011,'#edc886')
 },1,x*.0006)
 plank(0,-36,192,11,-.006)
 for(const x of [-52,53])at(x,-23,()=>{
  paint('M-16 -4L12 -5L15 11L-14 12Z',milk,1.59)
  if(fruit)shell(0,4,.53)
  else fish(0,4,.58)
 },.93,x*.003)
 const d='M-105 -100L-78 -157Q-36 -164 83 -155L106 -100Z'
 paint(d,roof)
 g.c.save();g.c.clip(new Path2D(d))
 for(let j=-4;j<=4;j+=2)at(j*23,-100,()=>{
  path('M-12 2L-9 -60L9 -60L12 2Z',milk,null)
 },1,-j*.082)
 g.c.restore()
 for(let j=-4;j<=4;j++)at(j*23.35,-102,()=>{
  paint('M-11.8 -3L11.7 -3Q14 16 0 15Q-15 14 -11.8 -3Z',j%2?roof:milk,1.72)
  line('M-8 3Q-6 10 -2 10',j%2?milk:rope,1.34)
 })
 at(0,-137,()=>{
  oval(0,0,28,22,milk,ink,2.12)
  if(fruit){coconut(g,0,1,.97);blade(0,-8,.81,.91)}
  else fish(0,0,1.35,-.14,slate)
 })
 if(winter){frost(51,-153,1.39);frost(-42,-157,1.45)}
}
export function shoreProps(c,type,v,seed,season,hang){
 const g=brush(c,season,seed),{at,line,path,oval,trace,paint,blade,shell,shadow,plank,winter,frost,bloom,r,fish}=g
 if(type==='jettyRail'){
  const row=isleRails[v]
  if(v===1){
   c.save();c.transform(...islePier.matrix);c.translate(-row.mid,0)
   row.columns.forEach((x,i)=>at(x,0,()=>{
    if(i&&i!==row.gap)line('M'+(row.columns[i-1]-x)+' -30 Q-68 9 1 -33',shade,4.11)
    path('M-10 -42H9L10 0Q3 8 -10 0Z',wood,ink,2.13)
    oval(0,-42,10,5,oak,ink,1.85)
    if(winter)frost(0,-45,.65)
   }))
   c.restore()
   return
  }
  row.posts.forEach(({x,y},index)=>at(x-row.x,y-row.y,()=>{
   const next=row.posts[index+1]
   if(next){
    const dx=next.x-x,dy=next.y-y
    const d='M0 -36Q'+dx*.41+' -2 '+dx+' '+(dy-36)
    trace(d,6.61,shade)
    trace(d,3.8,rope)
    if(index===1||index===row.posts.length-2)at(dx*.55,-15,()=>{
     oval(0,0,18,18,milk,ink,1.86);oval(0,0,9,9,wood,shade,1.9)
     for(let j=0;j<4;j++)at(0,0,()=>line('M-4 -12Q0 -14 4 -12',rust,7.6),1,j*tau/4)
    })
   }
   paint('M-9 -47L10 -47L9 3Q0 9 -10 4Z',wood)
   oval(0,-47,9.3,5.1,oak,ink,1.8)
   line('M-6 -38V-15 M-3 -40V-28',rope,1.32)
   if(winter)frost(0,-48,.59)
  }))
  return
 }
 if(type==='swingCord'){
  line('M0 -144 V0',ink,4.45);line('M0 -144 V0',rope,2.39)
  return
 }
 if(type==='swingBoard'){
  plank(0,0,106,15,-.012,'#df9962')
  for(const d of [-1,1])oval(d*seat().half,-6.5,3.88,3.2,rope,ink,1.43)
  if(winter&&!v)frost(-6,-9,1.08)
  return
 }
 const half={skiff:131,nets:106,fruitbar:103,fishstall:98,beadtable:76,cafe:94,beachbasket:44,coconuts:52,hammock:148,swing:107}
 shadow(0,2,half[type]||60,12)
 if(type==='fishstall'||type==='fruitbar')return market(g,type==='fruitbar')
 if(type==='nets'){
  for(const d of [-1,1])plank(d*87,-61,126,12,1.57+d*.04)
  hang(0,0,[-94,-117,94,7],dryingNet,true)
  for(const x of [-87,87]){trace('M'+(x-8)+' -111l15 4m-14 1l14 5',3.37,rope);if(winter)frost(x,-125,.52)}
 }else if(type==='skiff'){
  paint('M-127 -60 Q-12 -89 121 -58Q104 -28 90 -18L-98 -11Z','#bf8761')
  paint('M-104 -56Q-6 -77 101 -55Q82 -35 11 -30Q-61 -32 -104 -56Z','#8c6750')
  for(const i of [-51,-6,45])plank(i,-50,32,14,1.4,oak)
  paint('M-128 -60 Q-10 -14 124 -60Q118 -17 72 -6Q13 12 -83 -4Q-118 -13 -128 -60Z','#7fb0a9')
  trace('M-125 -55 Q-9 -7 121 -55',5.74,milk)
  trace('M-113 -31 Q-18 3 105 -28',2.03,pine)
  trace('M-96 -17Q-9 4 87 -17',1.54,shade)
  line('M-88 -75 L22 -20',ink,7.29);line('M-88 -75L22 -20',oak,4.23)
  paint('M-103 -94L-77 -78L-84 -67L-118 -83Q-116 -97 -103 -94Z',oak)
  if(winter){frost(21,-40,1.42);frost(62,-42,.84,-.13)}
 }else if(type==='coconuts'){
  coconut(g,-19,-14);coconut(g,-3,-27,1.1);coconut(g,14,-11,1.08)
  for(const i of [-1,1])blade(3,-35,i*1.18,1.3)
 }else if(type==='beachbasket'){
  trace('M-29 -26Q0 -95 30 -28',6.63,shade)
  trace('M-29 -26Q0 -95 30 -28',3.2,oak)
  paint('M-36 -33L-27 -2Q0 4 28 0L36 -30Z',oak)
  oval(0,-31,36,8,shade,ink,1.9)
  for(const x of [-17,0,16])shell(x,-37+r()*5,.93,x*.056,x?pink:milk)
  for(const x of [-2,-1,0,1,2])line('M'+x*12+' -27l'+(-x*2)+' 24',shade,1.23)
  for(const y of [-25,-16,-7])line('M-28 '+y+' q31 6 57 -1',rope,2)
 }else if(type==='hammock'){
  for(const d of [-1,1])plank(d*113,-62,131,15,1.54+d*.18,wood)
  hang(0,0,[-132,-117,134,7],(ctx,air,sky,frame)=>{
   const {line,oval,path,frost}=brush(ctx,season)
   sling(ctx,frame)
   line('M-124 -106L-83 -70 M125 -110L89 -78',ink,3.32)
   const cloth='M-99 -88Q0 -42 98 -94Q67 -21 5 -19Q-58 -15 -99 -88Z'
   path(cloth,'#e4936e',ink,2.15)
   ctx.save();ctx.clip(new Path2D(cloth))
   for(let j=0;j<3;j++)line('M-108 '+(-84+j*12)+' Q-9 '+(-3+j*12)+' 105 '+(-90+j*12),milk,6)
   ctx.restore()
   line('M-100 -86L-124 -106L-81 -62 M95 -89L125 -110L77 -60',shade,2.34)
   oval(-56,-64,23,10,'#a3c3b6',ink,1.93,.43)
   if(winter){ctx.globalAlpha*=1-(frame?.weight||0);frost(-18,-62,1.26)}
  })
  for(const [x,y] of [[-124,-106],[125,-110]])at(x,y,()=>{
   line('M-6 -2L6 2 M-6 2L5 -2',rope,2.47)
  })
 }else if(type==='swing'){
  const {half,top}=seat()
  for(const s of [-1,1]){
   plank(s*84,-93,190,13,1.57+s*.115,wood)
   trace('M'+s*54+' -182l'+s*35+' 43',8.31);trace('M'+s*54+' -182l'+s*35+' 43',4.76,wood)
  }
  plank(0,top,193,14,.012,oak)
  for(const d of [-1,1])oval(d*half,top+7,4.3,3.42,rope,ink,1.7)
  for(let i=0;i<7;i++){blade(-67-i*3,-184+i*11,1.45*(i%2?-1:1),.76);if(i%3===0)bloom(-74-i*4,-184+i*11,.78)}
  if(winter)frost(46,-191,1.24)
 }else{
  for(const s of [-1,1])plank(s*47,-22,47,11,1.56+s*.05,wood)
  if(type==='cafe'){
   oval(0,-47,69,17,wood,ink,2.21)
   oval(0,-53,69,17,milk,ink,2.16)
   bowl(g,-26,-61,.85);bowl(g,25,-56,.9,rust)
   oval(5,-66,10,8,slate,ink,1.67);line('M4 -73l-2 -23',pine,2);bloom(2,-94,1.1)
  }else{
   paint('M-74 -51L-60 -71L59 -72L73 -51Z',rope)
   plank(0,-46,148,14,-.012,oak)
   path('M-57 -68L-1 -68L-4 -35L-56 -32Z','#f3b2a3',ink,1.48)
   for(let j=0;j<10;j++)oval(-49+j*5,-46+8*Math.sin(.43*j),2.86,2.75,j%2?milk:lagoon,ink,1.04)
   shell(-19,-61,1,.23,milk)
   bowl(g,37,-69,.88)
   for(let j=0;j<4;j++)shell(18+j*10,-70-j%2*5,.53,.39*j)
   for(let j=0;j<5;j++)oval(r()*36,-55+5*r(),2.37,2.36,j%2?gold:lagoon,ink,1)
  }
 }
 if(winter&&['beachbasket','beadtable','nets','coconuts'].includes(type))frost(-18,0,.76)
}
