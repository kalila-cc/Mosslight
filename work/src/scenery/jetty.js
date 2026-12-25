import {bayPier,bayRails,bayLight,coil} from '../simulation/piers.js'
import {waterline} from '../simulation/coast.js'
import {rider} from '../actors/ferryRider.js'
import {smooth,gangwayPose} from '../regions/fairway.js'
import {seaFlag} from './seaBreeze.js'
import {INK,soft,pen,random,canvas} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {groundMist,airMist} from '../render/mist.js'

const milk='#fff1cc', cord='#f6d495', rust='#da745d', sea='#579e99'
const pilings=bayRails[0].columns.map(u=>({u,...bayPier.point(u,171)}))
 .filter(p=>p.x>waterline(p.y)+24)
const ties=bayRails[1].cleats.map(u=>bayPier.point(u,-18))

// The atlas paints both rows itself. In the town they are depth-sorted
// scenery so a walker approaching from the sand can pass behind a post.
export function landing(c,winter){
 const {at}=pen(c)
 at(0,0,()=>boards(c,false))
 bayRails.forEach((row,v)=>at(row.x-bayPier.x,row.y-bayPier.y,()=>dockRope(c,v,winter)))
}
function boards(c,lit){
 const {path,at,oval,line}=pen(c), rng=random(174)
 c.transform(...bayPier.matrix)
 path('M-2 22 L477 19 L489 161 Q460 180 345 176 L0 161Z','#425b572c',null)
 for(const {u} of pilings)at(u,148,()=>{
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
 at(coil.u,coil.v,()=>{
  oval(1,2,20,9,'#8753344d')
  for(const d of [0,1,2])oval(0,-d*3,16,6,null,soft,5.5)
  for(const d of [0,1,2])oval(0,-d*3,16,6,null,cord,2.4)
  line('M4 -11 Q29 -8 21 1 C14 10 34 5 38 1',soft,5)
  line('M4 -11 Q29 -8 21 1 C14 10 34 5 38 1',cord,2.6)
  line('M-8 -11 L-5 6 M-3 -11 L0 6',soft,2)
 },.91,-.08)
 // A low lamp on the back post. Its socket and the pool of light in the
 // night mask have the same anchor, near the free coil on the pier.
 at(bayLight.u,bayLight.v,()=>pierLight(c,lit))
}
export function pierLight(c,lit){
 const {path,oval,line}=pen(c)
 path('M-9 0 L-12 -22 L11 -22 L9 -1 Q1 3 -9 0Z',lit?'#fff6b6':'#f8d699',soft,2)
 path('M-15 -22 Q-10 -32 -3 -31 Q-4 -37 0 -37 Q4 -36 4 -31 Q10 -30 15 -22Z',sea,INK,1.75)
 line('M-6 -21 L-4 -2 M5 -21 L4 -2',soft,1.45)
 oval(0,-.5,10,2.5,sea,INK,1.7)
 if(lit)pen(c).glow(0,-12,41,'#ffcc529e')
}

// The origin of each sprite is the middle of its row at ground level.
export function dockRope(c,v,winter){
 const row=bayRails[v],side=v===0,rng=random(side?2791:174)
 c.save();c.transform(...bayPier.matrix)
 const {at,oval,path,line}=pen(c)
 at(-row.mid,0,()=>{
  const supports=row.columns
  for(let i=1;i<supports.length;i++){
   if(i===row.gap)continue
   const l=supports[i-1],r=supports[i]
   const d=`M${l} -18 Q${(l+r)/2} ${side?13:7} ${r} -18`
   line(d,soft,6.4);line(d,cord,3.3)
   c.setLineDash([1,6]);line(d,'#bf8855',2.75);c.setLineDash([])
  }
  for(const p of supports)at(p,0,()=>{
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
 c.restore()
}

// The side gate turns about its lower edge. At the edge-on angle its
// painted outside disappears and the wood on the inside becomes the ramp.
const hinge=23,edge=65
const gateFace=u=>Math.cos(u*Math.PI/2)-(edge-hinge)/30*Math.sin(u*Math.PI/2)
const rocking=t=>({roll:.014*Math.sin(t*1.43),bob:2*Math.sin(t*1.97)})
export function ferry(c,season,night,passengers=[],t=0,plank=0){
 const {at,oval,line,path,box}=pen(c),{paint,trace}=nib(c,INK,2.5)
 const awning=({spring:'#e88d78',summer:'#edaf51',autumn:'#d77c4e',winter:'#88aaa9'})[season]||rust
 // Far gunwale, cockpit, and a pair of slatted seats.
 paint('M-117 -15 Q-14 -41 110 -27 L78 11 L-85 20Z','#c18b61')
 trace('M-110 -13 Q-4 -37 104 -25',3,milk)
 // The bench and deck stay put as the number of seats in use changes.
 paint('M-89 -14 Q-13 -4 75 -18 L70 23 Q-5 30 -84 24Z','#ca8d59')
 for(const y of [-1,8,17])at(0,y,()=>{
  line('M-79 -1 Q-4 3 63 -1','#955e40',1.5)
  line('M-76 1 Q-5 5 62 1','#f3bd7b',1.8)
 })
 path('M-71 -9 L-72 -32 Q-72 -39 -65 -39 Q-15 -37 46 -40 Q51 -40 51 -34 L52 -9Z','#c98158',soft,1.9)
 line('M-66 -34 Q-5 -32 47 -35',cord,1.9)
 line('M-71 -23 Q-15 -21 50 -24',soft,1.6)
 path('M-71 -13 Q-16 -11 52 -14 L55 -8 Q-6 -4 -74 -8Z','#f1c488',soft,1.7)
 for(const x of [-64,43])at(x,-28,()=>oval(0,0,1.5,1.35,soft))
 for(const x of [-78,58])at(x,0,()=>{
  line('M0 -3 L-3 -113',INK,7);line('M0 -3 L-3 -113','#edbb74',3.6)
 })
 // The small pilothouse stands to the right of both seats.
 paint('M59 -8 L57 -103 L73 -105 Q82 -103 84 -81 L91 -13Z','#f9daa2')
 path('M64 -31L63 -91Q70 -94 75 -90L82 -33Z',night>.42?'#ffda83':'#99c7be',soft,2)
 trace('M67 -56l7 -10M69 -49l6 -8',2,milk)
 trace('M64 -24 L86 -26',2,'#c58a54')
 for(const p of passengers){
  if(p.sit===1)at(p.seat,0,()=>rider(c,p,t,season))
  else if(p.image)placeRider(c,p.image,p.seat,0)
 }
 // A high canvas canopy: leave the whole opening clear down to the rail.
 c.save();c.translate(0,-17)
 paint('M-96 -87 Q-92 -107 -71 -111 Q-5 -117 64 -112 Q83 -111 88 -89Z',milk)
 for(let i=0;i<8;i++)at(-96+i*23,-87-.29*i,()=>{
  const lean=(3.5-i)*5.3
  if(i%2===0)path(`M0 0 Q${lean*.55} -18 ${lean+4} ${i===0?-22:-25} l18 -.5 Q${23+lean*.54} -19 23 0Z`,awning,null)
  path('M0 -1 L23 -1 L23 5 Q12 16 1 6Z',i%2?milk:awning,soft,1.9)
  line('M4 2 L18 2','#fff6d784',1.6)
 })
 trace('M-95 -88 Q-16 -87 88 -90',2.3,soft)
 trace('M-96 -87 Q-92 -107 -71 -111 Q-5 -117 64 -112 Q83 -111 88 -89',2.3,INK)
 trace('M-71 -108 Q-17 -114 50 -110',2,milk)
 if(season==='winter')paint('M-82 -107 Q-78 -114 -60 -114 Q-32 -119 -17 -116 Q8 -121 27 -117 Q68 -119 70 -108 Q58 -110 42 -107 Q38 -101 32 -108 Q-6 -112 -29 -107 Q-36 -102 -42 -108 Q-67 -104 -82 -107Z','#fffcf0',1.7)
 c.restore()
 nearSide(c,night,plank)
 line('M-100 -18 L-102 -44',INK,3.5)
 oval(-102,-45,4,4,night>.42?'#fff7b4':cord,soft,1.7)
 line('M-102 -41 Q-89 -30 -77 -47',soft,1.6)
 path('M-98 -38 L-90 -37 L-94 -28Z',sea,soft,1.5)
 path('M-89 -37 L-82 -41 L-82 -32Z',rust,soft,1.5)
 line('M-1 -130 L-3 -157',INK,3.8)
 oval(-3,-158,3.5,3.6,'#efb858',soft,1.6)
 line('M77 -102L78 -75',soft,2.3)
 box(70,-75,14,17,5,night>.42?'#fff4a8':'#ffd584',INK,1.9)
 line('M71 -72h12 M72 -60h10',soft,2)
}

function broadside(c,night){
 const {at,oval,line,path}=pen(c),{paint,trace}=nib(c,INK,2.5)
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
}

function nearSide(c,night,plank){
 const {line,oval}=pen(c),face=gateFace(plank)
 if(!plank)broadside(c,night)
 else{
  // Cut only the hinged section out of the hull. Never crop a passenger.
  c.save()
  c.beginPath();c.rect(-131,-36,262,80);c.rect(-78,-32,137,hinge+32);c.clip('evenodd')
  broadside(c,night)
  c.restore()
  if(face>0){
   c.save()
   c.translate(0,hinge);c.scale(1,face);c.translate(0,-hinge)
   c.beginPath();c.rect(-78,-32,137,hinge+32);c.clip()
   broadside(c,night)
   c.restore()
  }
 }
 line('M-78 -10 L-78 23 L59 23 L59 -12',soft,1.65)
 for(const x of [-74,55]){
  oval(x,hinge,4,3.3,cord,soft,1.7)
  oval(x,hinge,1.3,1.3,soft)
 }
}

// Keep only the current season's paint. Moving elements are drawn separately.
let cached
export function artwork(season,lit){
 if(cached?.season===season&&cached.lit===lit)return cached
 function layer(w,h,x,y,draw){
  const image=canvas(w*2,h*2),c=image.getContext('2d')
  c.scale(2,2);c.translate(x,y);draw(c)
  return image
 }
 cached={season,lit,
  deck:layer(530,266,24,76,c=>boards(c,lit)),
  open:layer(264,208,132,164,c=>ferry(c,season,lit?1:0,[],0,1)),
  boat:layer(264,208,132,164,c=>ferry(c,season,lit?1:0))}
 return cached
}

// Both harbours and the open channel paint this same boat. A passenger
// sits behind the gunwale, with the awning and its lamp in front.
// While settling onto the bench the exact same pose participates in two
// lighting passes. Keep one opaque copy in the boat and fade only the
// daylight over it. The layers share the ink, right down to the paw tips.
const transfers=[]
function placeRider(c,image,x,y){
 c.drawImage(image,x-84,y-116,168,150)
}
function seatImage(v,p,index,t,season){
 const image=transfers[index]??=canvas(168*3,150*3)
 const g=image.getContext('2d')
 g.setTransform(3,0,0,3,84*3,116*3)
 g.clearRect(-84,-116,168,150)
 rider(g,p,t,season,gangwayPose(v,p),v.landing)
 return image
}
let occupied
function shipImage(t,sky,night){
 const {passengers,plank}=sky.ferry
 if(!passengers.length&&(!plank||plank===1)){
  const art=artwork(sky.season,night>.42)
  return plank?art.open:art.boat
 }
 for(const [i,p] of passengers.entries()){
  if(p.sit>0&&p.sit<1)p.image=seatImage(sky.ferry,p,i,t,sky.season)
 }
 if(!occupied)occupied=canvas(264*3,208*3)
 const g=occupied.getContext('2d')
 g.setTransform(3,0,0,3,132*3,164*3)
 g.clearRect(-132,-164,264,208)
 ferry(g,sky.season,night,passengers,t,sky.ferry.plank)
 return occupied
}
export function drawFerry(c,t,sky){
 const {ferry:v,season,kind}=sky
 if(!v)return
 if(v.mist){
  for(const bank of v.mist)groundMist(c,bank)
  airMist(c,v.mist,sky)
 }
 const night=1-sky.daylight
 const {oval,line,glow,at}=pen(c),boat=shipImage(t,sky,night),resolution=boat.width/264
 const {x,y,dir,speed}=v
 const {roll,bob}=rocking(t)
 if(speed>.015)at(x,y+30,()=>{
  for(let j=0;j<16;j++){
   const u=(j/16+t*.89)%1,w=(1-u)**.8
   c.globalAlpha=.79*w*speed
   const a=-72-176*u,b=Math.sin(5*t+19*j)*3
   const z=j%2?1:-1
   at(a,b+z*(7+16*u),()=>{
    line('M-26 1Q-4 4 14 -2 M20 -1l5 -2','#edfceb',2.8*w+1.12)
    oval(3,-4,2.1,1.2,'#fff8da')
   },.75+.42*w)
  }
  c.globalAlpha=.72*speed
  line('M96 -31Q86 -19 59 -17M104 -31q-2 9 -11 13 M73 -8q-26 9 -55 9','#fffdea',2.4)
 },dir,0,1)
 oval(x,y+30,128,15,'#255e6063')
 c.save()
 c.globalAlpha*=.24
 c.translate(x,y+57+bob);c.scale(1,-.43);c.rotate(roll)
 for(let j=0;j<24;j++){
  const z=j*8
  c.drawImage(boat,0,z*resolution,boat.width,6*resolution,-132+Math.sin(t*2+z)*4,z-114,264,6)
 }
 c.restore()
 at(x,y+bob,()=>{
  c.drawImage(boat,-132,-164,264,208)
  at(-3+20/27,-147,()=>{
   c.transform(1,0,2/27,1,0,0)
   const wind=dir<0?1-2*smooth(speed):1
   c.scale(wind,1)
   if(Math.abs(wind)>.01)seaFlag(c,t,season,kind,0,rust,true)
  })
  if(night>0){
   c.save();c.globalAlpha*=night
   glow(-102,-45,25,'#ffdc6dbb')
   glow(76,-66,68,'#ffda69bc')
   glow(45,6,38,'#ffe99885')
   c.restore()
  }
 },1,roll)
 for(let i=0;i<7;i++)at(x-88+i*33+Math.sin(t+.89*i)*11,y+32+3*Math.sin(t+i),()=>line('M-10 1q11 3 27 -1','#f8fff5ca',2.19))
}

// The hinge follows the floating boat. Once lowered the other end rests
// on the pier, so the boards absorb the roll instead of lifting the dock.
function boardingGate(c,v,bob,roll){
 const reach=Math.max(0,-gateFace(v.plank)*30/(edge-hinge))
 if(!reach)return
 const {line,path,oval}=pen(c)
 const point=(left,d)=>{
  const x=left?-78:59
  const y=hinge+bob+roll*x
  const u=d*reach
  return [x+u*(left?-5:11),y+(edge-y)*u]
 }
 const rim=point(true,1),tip=point(false,1)
 c.save();c.translate(v.x,v.y)
 if(reach>.73){
  c.save();c.globalAlpha*=smooth((reach-.73)/.27)
  oval(-3,edge+2,76,5,'#60392039')
  c.restore()
 }
 const deck=`M${point(true,0)} L${point(false,0)} L${tip} Q-1 ${tip[1]+2} ${rim}Z`
 path(deck,'#dfab77',INK,2)
 for(let i=0;i<4;i++){
  const u=i/4,l=point(true,u),r=point(false,u)
  line(`M${l} Q-6 ${(l[1]+r[1])/2+1.6*reach} ${r}`,'#8b5538',1.8)
  if(reach>.03){
   line(`M${point(true,u+.067)} Q-10 ${(l[1]+r[1])/2+4*reach} ${point(false,u+.067)}`,'#ffda9e',2.6*reach)
   const x=-55+(i*47)%87
   line(`M${x} ${(l[1]+r[1])/2+6.5*reach} q6 ${-1.3*reach} 18 0`,'#bc7a4d',1.2*reach)
  }
 }
 for(const side of [true,false]){
  const end=point(side,1),k=side?1:-1
  line(`M${point(side,0)} L${end}`,soft,3)
  for(const u of [.13,.38,.63,.88]){
   const [x,y]=point(side,u)
   oval(x+k*6,y,1.65,1.45*reach,soft)
  }
 }
 line(`M${rim} Q-5 ${tip[1]+2*reach} ${tip}`,INK,2.4)
 c.restore()
}

export function gangway(c,t,sky){
 const v=sky.ferry
 if(!v?.tied||!v.plank)return
 const {roll,bob}=rocking(t)
 boardingGate(c,v,bob,roll)
}

// Let the walking actor share the residents' light and depth pass, right
// up to the seated pose. A tied boat alone never tints someone on shore.
export function gangwayActors(v,t){
 const {roll,bob}=rocking(t),walkers=[]
 for(const p of v.passengers){
  if(p.sit===1)continue
  const step=gangwayPose(v,p),depth=step.y-v.y
  const floating=smooth((edge-depth)/(edge-hinge)),angle=roll*floating
  const x=step.x-depth*Math.sin(angle),y=step.y+bob*floating+(step.x-v.x)*Math.sin(angle)
  walkers.push({passenger:p,step,x,y,angle,feet:Math.max(y,v.port.y)})
 }
 return walkers
}
export function drawPassenger(c,o,t,sky){
 const p=o.passenger
 pen(c).at(o.x,o.y,()=>{
  if(p.image){
   c.globalAlpha*=1-p.sit
   placeRider(c,p.image,0,0)
  }else rider(c,p,t,sky.season,o.step,sky.ferry.landing)
 },1,o.angle)
}
export function drawJetty(c,t,sky){
 const {season,ferry:v}=sky
 const {oval,line,at}=pen(c),{deck}=artwork(season,1-sky.daylight>.42)
 const sway=Math.sin(t*1.43)
 c.save()
 c.translate(bayPier.x,bayPier.y)
 for(const p of pilings)at(p.x-bayPier.x,p.y-bayPier.y,()=>{
  const u=Math.sin(t*2+p.u)
  oval(2,1,24+3*u,6,'#24696244')
  line(`M${-19-u*4} 2 Q-10 9 10 7 M15 6 l5 -2`,'#e3fff2ad',1.8)
 })
 for(const [x,y] of [[218,-42],[288,-22],[355,-22],[438,-48],[459,-35]]){
  at(x+sway*4,y,()=>line('M-13 -1 Q-1 3 6 0 M11 0 h4','#fffceaaf',2))
 }
 c.drawImage(deck,-24,-76,530,266)
 if(v?.tied)for(const [i,p] of ties.entries()){
  const x=p.x-bayPier.x,y=p.y-bayPier.y,sx=i?107:-100,sy=i?-24:-12
  const a=v.x-bayPier.x+sx,b=v.y-bayPier.y+2*Math.sin(1.97*t)+sy+.014*sway*sx
  const d=`M${a} ${b} Q${a-4} ${y+9} ${x} ${y}`
  line(d,soft,5.8);line(d,cord,2.9)
  oval(a,b,3,3,cord,soft,1.4)
 }
 c.restore()
}
