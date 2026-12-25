import {passageFraction,passageSpeed} from '../../regions/fairway.js'
import {serviceAt} from '../../regions/timetable.js'
import {measure} from '../../render/measure.js'
import {pen,random,clamp,tau} from '../../render/pen.js'
import {sprite} from '../../scenery/scenery.js'
import {landing,ferry} from '../../scenery/jetty.js'
import {seaFlag} from '../../scenery/seaBreeze.js'
import {millSails} from '../../scenery/farmProps.js'
import {nib} from '../../render/nib.js'
import {grove,lowBush} from './groves.js'
import {channel,xy,pasture,mill,postOffice,harbours,townStation,valley,island,islandInk,offshore} from './layout.js'
import {scenery as objects} from '../../simulation/data.js'
import {station,littleTrain,tracks} from './train.js'
import {bridgePiers,lap,railSpot,mapTrain} from './railMap.js'
import {bamboo,birch} from './bamboo.js'
import {cropIcon,paddock} from './countryside.js'
import {hut,palm,lighthouse} from './island.js'
const {sin,cos}=Math
// Leave clearance for the sails above the orchard siding.
const millScale=.27
function road(d){
 const path=measure(d)
 const n=path.getTotalLength()
 function point(at){
  const a=path.getPointAtLength(at-4),p=path.getPointAtLength(at),b=path.getPointAtLength(at+4)
  return {...p,r:Math.atan2(b.y-a.y,b.x-a.x)}
 }
 return {n,point}
}
const sea=road(channel)
function bridge(c){
 const {path,line,oval,at}=pen(c)
 // Project each stone arch onto the grade of the railway.
 for(let i=0;i<bridgePiers.length-1;i++){
  const {x,y}=bridgePiers[i],end=bridgePiers[i+1]
  at(x,y,()=>{
   c.transform((end.x-x)/48,(end.y-y)/48,0,1,0,0)
   path('M0 1 H48 L48 48 H43 L42 33 C40 10 9 10 7 34 L7 49 H0Z','#c0a584','#816b51',1.45)
   line('M5 43 L5 29 Q9 12 23 13 Q42 13 44 32 L44 45','#efd9b2',3.6)
   line('M0 38 L7 38 M0 28 L6 28 M38 25 l8 -3 M41 34 h7 M19 11 l2 6 M8 18 l4 4 M31 13 l-2 4 M7 44 H0','#87755b',1.15)
   if(i===2)path('M42 41 l8 1 3 8 -13 2Z','#b3a082','#826b54',1.3)
  })
 }
 for(const [i,{x,y}] of bridgePiers.entries()){
  at(x,y+46,()=>{
   oval(0,4,13,2.4,'#73724b46')
   path('M-5 2 L-4 -6 L5 -6 L6 3 Q2 5 -5 2Z','#c4aa88','#826b54',1.36)
   if(i===1||i===2)line('M-11 4 q8 3 20 1','#f6fbe4',1.55)
   else lowBush(c,3,5,.66)
  })
 }
}
export function drawPiers(c,season){
 const {at}=pen(c)
 for(const port of harbours){
  at(port.x,port.y,()=>{
   landing(c,season==='winter')
  },port.sx,port.angle,port.sy)
 }
}
export function scenery(c,season='spring'){
 const {at,path,oval,line}=pen(c),r=random(15088)
 function stamp(type,x,y,k=1,v=0,seed=0){
  const {im,w,h,b}=sprite({type,v,seed:seed||Math.round(r()*56791)},season)
  // The sails and the clock hands use fixed anchors on their facades.
  const tree=type==='tree',fixed=type==='mill'||(type==='shop'&&v===2)
  const skew=fixed?0:sin(x*5+y*3)*(tree?.127:.037)
  at(x,y,()=>c.drawImage(im,-w*k/2,-h*k,w*k,(h+b)*k),tree?1+.09*cos(y*.29):1,skew,1)
 }
 const tree=(x,y,k,v=3)=>stamp('tree',x,y,k,v)
 const obj=(fn,x,y,k=1,v=0)=>at(x,y,()=>fn(c,v),k)
 const rock=(x,y,k=.28)=>stamp('seaRock',x,y,k,1)
 // Only the largest silhouettes describe each region at this scale.
 grove(c,[
  [11,231,1.17,1,-.13,2],[56,183,.68,2,.12,3],[30,201,.99,0,-.06,0],
  [104,168,.47,1,-.13],[138,174,.86,2,.14,3],[164,196,.56,1,.08],
  [200,235,1.21,0,.05,2],[233,200,.85,1,-.09],[174,224,.67,2,-.1],
  [16,269,.8,2,.05],[484,177,.71,0,-.05,1],[506,187,1.12,2,.01,3],[534,173,.61,1,.16,0],
  [620,194,.77,2,-.12,3],[646,180,.6,0,.06,1],[589,213,.48,1,.14],
  [708,173,.74,1,-.08,0],[744,197,1.24,0,.13,2],[774,173,.68,2,.2,1],[762,228,.74,1,-.06,0],
  [757,376,.92,2,.17],[771,356,.62,1,-.15],[736,383,.53,1,-.17,3],
  [21,418,.72,1,-.11,0],[62,418,.45,0,.08,1],[113,402,.38,2,.13],[145,413,.67,1,-.06,2],
  [48,350,.32,2,-.03],[72,356,.46,0,.12,3],[92,349,.28,1,-.16],
  [480,462,.26,1,.14,0],[501,467,.34,2,-.09],[537,465,.29,1,.13,2],
  [636,438,.73,2,-.07,0],[655,424,.62,0,.16,1],[690,464,1.13,1,-.13,3],[722,461,.69,2,.14,0],
  [213,321,.61,1,-.12],[241,329,.91,2,.12,3],[310,321,.48,1,-.09,2],[504,413,.65,1,.11,0],[482,417,.5,2,-.08],
  [789,544,.63,2,.14,3]
 ])
 for(const [x,y,k,a] of [[161,183,.7,.18],[186,244,.91,-.13],[244,234,.65,0],[510,197,.78,.12],[664,187,.7,-.08],[683,455,1.23,.05],[663,461,.78,-.12],[93,409,.8,-.1],[132,410,.52,.07],[56,354,.51,-.14],[456,465,.63,.05],[516,465,.51,.1],[550,458,.4,.13],[752,384,.85,.1],[24,416,.52,-.09],[294,323,.58,.16],[514,228,.61,-.13]])lowBush(c,x,y,k,a)
 // Steam over the little spring by the birches. A single pair of
 // rooflines marks the two clusters of village homes.
 at(108,154,()=>{
  const {trace,paint}=nib(c,'#8e7659',1.24,1.1)
  paint('M-42 -2 Q-35 -17 -15 -13 C-2 -21 43 -13 39 0 Q34 12 12 11 C-16 12 -46 13 -42 -2Z','#92cbbd')
  for(const [x,y,w] of [[-38,-6,7],[-30,-11,8],[-14,-14,6],[20,-12,6],[31,-10,7],[36,-4,5],[-24,9,9]]){
   oval(x,y,w,w*.68,'#b9a387','#7b674d',1.15)
  }
  trace('M-27 0 q12 5 24 3 M12 -4 L22 -2',1.38,'#fffbda')
 },.93,-.12)
 bridge(c)
 tracks(c)
 obj(station,...valley.station,.91,1)
 obj(station,...townStation,.92)
 stamp('cottage',337,237,.355,'book')
 at(434,245,()=>{
  const {paint,trace}=nib(c,'#705541',1.64,1.2)
  oval(1,0,37,4,'#65532d2e')
  paint('M-28 -30 Q-30 -15 -28 -1 L-6 1 L27 -2 L26 -36Z','#edcd9b')
  paint('M12 -44 L11 -57 L21 -58 L20 -40Z','#c27759')
  paint('M9 -55 Q7 -61 10 -61 L22 -62 Q24 -61 23 -56Z','#eca783')
  paint('M-37 -27 Q-23 -39 -17 -52 Q-16 -58 10 -55 C19 -55 26 -34 36 -32 Q34 -28 14 -29 Q-9 -25 -37 -27Z','#82a498')
  trace('M-14 -50 l-11 17 M5 -52 q2 9 11 19',1.4,'#547a6e')
  trace('M-11 -50 l-7 12 M1 -53 l3 8 M-32 -29 l10 1',1.8,'#cdd9a6')
  paint('M-17 -1 L-17 -16 C-17 -26 -3 -26 -4 -17 L-3 0Z','#ac7351')
  paint('M3 -9 L3 -20 Q12 -24 19 -21 L20 -10Z','#fff1b6')
  trace('M11 -22 l1 12 M3 -15 l16 -1 M-20 -1 l17 1',1.35)
  oval(-7,-9,1.35,1.35,'#fff4bd')
  lowBush(c,25,1,.61,.1)
 },1,.045)
 obj(birch,275,241,.78);obj(birch,239,252,.61,1)
 obj(bamboo,valley.bamboo[0]-49,valley.bamboo[1]-13,.58,1)
 obj(bamboo,...valley.bamboo,.88)
 obj(bamboo,valley.bamboo[0]+34,valley.bamboo[1]-33,.52,1)
 lowBush(c,676,303,.83,-.04); lowBush(c,736,272,.59,.06)
 // All nine town areas keep the same world coordinates. Atlas-scale icons
 // replace the many small beds, props, animals and people in the simulation.
 const icons={shop:[.324,.255,.304,.306],mill:millScale,tent:.331,pond:.257,parasol:.318}
 const main=objects.filter(o=>o.type in icons)
 const woods=[]
 for(const o of objects.filter(o=>o.type==='tree'&&o.x>110&&o.x<5010&&o.y>395&&o.y<2270)){
  const pt=xy(o),near=(a,w,h)=>Math.abs(xy(a).x-pt.x)<w&&Math.abs(xy(a).y-pt.y)<h
  if(main.some(m=>near(m,m.type==='shop'?65:m.type==='pond'?82:61,68)))continue
  if(pt.x>575&&pt.x<748&&pt.y<819)continue
  if(woods.some(a=>near(a,79,61))||pt.x>276&&pt.x<580&&pt.y<532||pt.x<223&&pt.y<615)continue
  woods.push(o)
 }
 for(const o of [...main,...woods].sort((a,b)=>a.y-b.y)){
  const {x,y}=xy(o),k=o.type==='tree'?Math.min(.321,.237*o.k):o.type==='shop'?icons.shop[o.v]:o.type==='pond'?icons.pond*o.k:icons[o.type]
  stamp(o.type,x,y,k,o.v,o.seed)
 }
 // A few fruit trees make the apple orchard immediately recognizable.
 for(const [x,y,k] of [[77,589,.25],[104,527,.174],[201,597,.232]])tree(x,y,k,1)
 for(const bed of objects.filter(o=>o.type==='crop')){
  const {x,y}=xy(bed)
  at(x,y-8,()=>cropIcon(c,bed))
 }
 at(pasture.x,pasture.y,()=>paddock(c))
 // The estuary, tied timbers and landing posts
 drawPiers(c,season)
 rock(914,604,.29);rock(905,846,.36)
 for(const [x,y,k,a] of [[635,606,.55,.11],[41,835,.97,-.13],[63,827,.67,.12],[236,553,.83,.08],[224,556,.55,-.12],[742,824,.7,.09],[515,844,.64,.1]])lowBush(c,x,y,k,a)
 // Tidal Island
 islandInk(c,()=>{
 obj(lighthouse,...island.beacon,1.09)
 obj(hut,1279,400,.912,0);obj(hut,1432,404,.956,1)
 for(const [x,y,k,v] of [
  // Leave a strip of turf between the root shadows and the two cliff lips.
  [1232,325,.78,0],[1294,298,.685,2],[1430,285,.97,1],
  [1470,339,.59,2],[1499,404,.78,1],[1228,557,.66,2],[1257,565,.9,0],[1487,498,.98,1]
 ]){
  obj(palm,x,y,k,v)
 }
 stamp('parasol',1335,587,.321)
 stamp('seahouse',1348,493,.245,'eat',24601)
 for(const [x,y,k] of [[1184,552,.215],[1208,587,.286],[1196,596,.155],[1536,569,.33],[1441,638,.175],[1515,293,.175],[1154,355,.24]])rock(x,y,k)
 for(const [x,y,k,a] of [[1248,565,.74,-.15],[1414,291,.83,.09],[1488,412,.67,-.11],[1494,335,.55,.12],[1303,296,.68,.1]])lowBush(c,x,y,k,a)
 at(1486,562,()=>{
  path('M-31 0 Q-19 -25 18 -18 Q39 -14 22 -4 Q16 0 14 6 Q7 18 -10 13 C-31 12 -34 6 -31 0Z','#8bcac4','#d3ad73',1.28)
  line('M-25 2 q5 -9 14 -11 M2 -15 q8 -3 17 1 M-8 9 q13 4 15 -2','#ffffed',2)
  path('M-53 25 q12 -15 18 -7 q17 6 2 12 q-32 7 -20 -5Z','#a3d5c2','#d3ad73',1.1)
  line('M-51 26 q5 -5 9 -5','#f6ffe5',1.7)
  path('M35 -44 Q32 -58 44 -54 Q58 -57 59 -45 Q58 -34 43 -35 Q30 -35 35 -44Z','#9ad3c5','#d3ad73',1.3)
  line('M39 -49 q4 -4 9 -3 M47 -39 l6 -2','#f5ffe2',1.8)
 },1,-.08)
 })
}
const ferryScale=.28
function boatPose(t,u,speed,passengers){
 const p=sea.point(u*sea.n),distance=Math.min(u,1-u)*sea.n
 const port=harbours[Number(u>.5)]
 const f=clamp(distance/56),free=f*f*(3-2*f)
 const tilt=port.tilt*(1-free)+.08*sin(p.r)*free
 return {...p,y:p.y+sin(t*1.81)*(.58+free),angle:tilt+(.008+.014*free)*sin(t*1.7),
  port,tied:clamp(1-distance/3),speed,passengers}
}
function ferrySpot(t,water){
 const u=water.travel,speed=(water.out?1:water.back?-1:0)*passageSpeed(u)
 return boatPose(t,passageFraction(u),speed,water.passengers)
}
export function scheduledSpots(t,rail,water){
 return {train:railSpot(rail),boat:ferrySpot(t,water)}
}
export function spots(t){
 const s=lap*((t/49+.18)%1)
 return {train:mapTrain(s,.65),boat:ferrySpot(t,serviceAt('sea',t*1000,'town'))}
}
export function crossingWater(c,t,boat){
 const {at,line,oval}=pen(c)
 // The crossing is the only scheduled stretch of open sea.
 c.save()
 c.setLineDash([5,10,4,12,6,9,3,10]);c.lineDashOffset=-2*t
 line(channel,'#568f905e',5.1);line(channel,'#fffce5',3.5);c.restore()
 for(let i=0;i<=1;i++){
  const p=sea.point(i*sea.n)
  oval(p.x,p.y,5.3,5.3,'#f0b965','#765b43',1.4);oval(p.x,p.y,2,2,'#fffbef')
 }
 // Short, fading crests follow the actual heading. At the landing
 // the wake settles before switching ends, underneath both jetties.
 const speed=Math.abs(boat.speed),sign=boat.speed<0?-1:1
 at(boat.x,boat.y,()=>{
  oval(-1,9,34,5,'#427c804c')
  c.globalAlpha=.32+.68*speed
  line('M-35 6 q8 5 20 4 M-21 12 q17 4 33 1 M16 11 q11 1 19 -5','#effff0',1.44)
  for(let i=0;i<4;i++){
   const u=(t*.67+i*.25)%1
   c.globalAlpha=speed*(1-u)*Math.min(1,7*u)
   const rear=-29-u*(12+17*cos(boat.r))*speed
   const heave=-sin(boat.r)*u*19*boat.speed
   at(sign*rear,9+heave,()=>line('M-10 2 q6 4 16 1','#fffff6',2),sign,0,1)
  }
 },1,boat.angle)
}
export function drawMapFerry(c,t,boat,sky){
 const {at,line}=pen(c)
 // A double-ended shuttle changes direction without flipping its cabin.
 at(boat.x,boat.y,()=>{
  ferry(c,sky.season,sky.daylight<.45?1:0,boat.passengers,t)
  at(-2.26,-147,()=>seaFlag(c,t,sky.season,sky.kind,0,'#da745d',true),1+2*Math.min(0,boat.speed),0,1)
 },ferryScale,boat.angle)
 if(!boat.tied)return
 c.save()
 c.globalAlpha*=boat.tied
 for(const p of boat.port.cleats){
  const u=(p.x>boat.x?80:-86)*ferryScale,v=15*ferryScale
  const x=boat.x+u*cos(boat.angle)-v*sin(boat.angle),y=boat.y+u*sin(boat.angle)+v*cos(boat.angle)
  const cord=`M${x} ${y} Q${(x+p.x)/2} ${p.y+1.4} ${p.x} ${p.y}`
  line(cord,'#735742',1.65);line(cord,'#ffe3ad',.78)
 }
 c.restore()
}
export function motion(c,t,time,{train:head,boat},sky={season:'spring',kind:'clear',daylight:1}){
 const {at,line,oval,glow}=pen(c)
 // Clock hands share the post office's real dial anchor.
 at(postOffice.x,postOffice.y-191*.304,()=>{
  for(const [a,l] of [[time.getHours()/12+time.getMinutes()/720,5.1],[time.getMinutes()/60,7.25]])
   at(0,0,()=>line('M0 0V-'+l,'#544137',1.4),1,a*tau)
  oval(0,0,1.13,1.13,'#443930')
 })

 littleTrain(c,head,t,sky)
 for(let i=0;i<5;i++){
  const v=(t*.39+i*.2)%1
  c.save();c.globalAlpha=.68*(1-v)
  oval(90+i*8+4*sin(i+v*5),150-23*v,4+v*4,3+v*6,'#fff9df')
  c.restore()
 }
 at(mill.x,mill.y,()=>millSails(c,t,sky),millScale)
 if(sky.beacon)glow(...offshore([island.beacon[0]-18,island.beacon[1]-125]),33+sin(t)*3,'#ffe39aba')
 drawMapFerry(c,t,boat,sky)
}
