import {printed} from './ornaments.js'
import {propSize,plantVariants,drawProp} from '../regions/art/props.js'
import {seat} from '../regions/art/furniture.js'
import {dockRope} from './jetty.js'
import {shells,seaRock,baySign} from './shoreline.js'
import {parasol,sandcastle} from './strandProps.js'
import {tent,firewood} from './camp.js'
import {basket,bowl} from './picnic.js'
import {flags,lamp,mailbox} from './street.js'
import {cottage} from './cottages.js'
import {festoon} from './festoon.js'
import {drawTrellis} from './trellis.js'
import {drawBed} from './crops.js'
import {farmProp} from './farmProps.js'
import {pen,INK,soft,grassInk,canvas} from '../render/pen.js'
import {bakery} from './shops.js'
import {tree} from './grove.js'
import {pond} from './pond.js'
import {cart} from './gardenProps.js'
import {fence} from './fences.js'
import {sign,bench,stump} from './wayside.js'
import {border,flowerBed,fungi} from './meadow.js'
const shade='#785c3827'
export function snack(c,v=0){const {path,line,oval}=pen(c)
 if(v===1){oval(0,0,11,10,'#ed8355',INK,2.2);line('M0 -7 l3 -8');oval(5,-11,6,3,'#87a459',INK,1.5,-.4);oval(-4,-3,2,2,'#fff1b2')}
 else{path('M-16 -2 Q-16 -10 -6 -11 Q10 -12 14 -5 Q21 9 3 10 Q-16 11 -16 -2','#efc184',INK,2.4);line('M-8 -8 l3 6 M0 -9 l3 6 M8 -7 l2 4','#fff3c4',2.6)}}
export function ball(c){const {path,line,oval}=pen(c)
 oval(0,-17,17,17,'#db8974',INK,2.7);path('M-14 -24 Q6 -24 10 -5 Q0 3 -9 -5 Q-7 -16 -16 -17Z','#ffeaaf',INK,1.55);path('M-4 -33 Q12 -33 15 -20 Q6 -30 -4 -33','#8ab8ad',null);oval(-7,-26,3.6,2.5,'#fff8d6',null,0,-.5)}
export function flower(c,x,y,v,k=1){
 const {line,at,oval}=pen(c)
 at(x,y,()=>{
  line('M0 0 Q4 -13 -1 -22','#75835c',1.65)
  oval(-4,-8,7,3.2,'#acbe8d',grassInk,1.12,.55);oval(6,-12,7,3.1,'#b2c28e',grassInk,1.13,-.65)
  pen(c).path('M-5 -30 C-6 -37 3 -37 4 -31 C11 -34 14 -24 8 -22 Q11 -13 3 -15 Q0 -10 -4 -16 C-13 -14 -13 -24 -9 -24 Q-13 -32 -5 -30Z',['#f7d58b','#fff9e9','#efb3a4','#d1c5da'][v],'#986e4c',1.12)
  oval(0,-24,3.35,3.35,v===0?'#c58c50':'#ecb667','#ab7952',.98)
 },k,(x%7)*.042)
}
function paint(c,type,v,seed,season,span,occupied,hang){
 if(propSize[type])return drawProp(c,type,v,seed,season,hang)
 if(type==='dockRope')return dockRope(c,v,season==='winter')
 if(type==='shell')return shells(c,v)
 if(type==='seaRock')return seaRock(c,v,season)
 if(type==='baySign')return baySign(c,season)
 if(type==='parasol')return parasol(c,season)
 if(type==='sandcastle')return sandcastle(c,season)
 if(type==='cottage')return cottage(c,v,season)
 const {at,oval}=pen(c)
 if(type==='trellis'){
  if(span)c.transform(1,span.slope,0,1,0,span.offset)
  return drawTrellis(c,season)
 }
 if(type==='crop')return drawBed(c,v,seed,season)
 if(type==='mill'||type==='stall'||type==='watering')return farmProp(c,type,v,seed,season,hang)
 if(type==='tree')return tree(c,v,seed,season)
 if(type==='bush')return border(c,v,seed,season)
 if(type==='flowers')return flowerBed(c,v,seed,season)
 if(type==='mushroom')return fungi(c,v,seed,season)
 if(type==='shop')return bakery(c,v,season)
 if(type==='pond')return pond(c,season)
 if(type==='flags')return flags(c,seed,season,hang,v)
 if(type==='fence'||type==='sideRail')return fence(c,type,v,seed,season,span)
 if(type==='cart')return cart(c,v,season)
 if(type==='bench')return bench(c,v,season,seed,occupied)
 oval(0,-2,({lamp:26,ball:20,tent:128,sign:29,mail:28,bowl:30,fire:38,basket:35}[type]||40),type==='tent'?18:8,shade)
 if(type==='lamp')return lamp(c,seed,season,hang)
 if(type==='mail')return mailbox(c,seed)
 if(type==='sign')return sign(c,v)
 if(type==='basket')return basket(c,v,seed)
 if(type==='ball')return at(0,-17,()=>at(0,17,()=>ball(c)),1,(seed%29-14)*.11)
 if(type==='stump')return stump(c,v,season)
 if(type==='bowl')return bowl(c,v,seed,season,hang)
 if(type==='tent')return tent(c,season,hang)
 if(type==='fire')return firewood(c,v)
}
const stills=new Map(),cropStages=new Map()
const size={...propSize,dockRope:[520,66,30],shell:[105,46,18],seaRock:[176,98,22],baySign:[130,124,14],parasol:[252,252,38],sandcastle:[188,140,26],
 cottage:[260,231,20],trellis:[264,180,15],mill:[348,330,21],stall:[231,171,18],watering:[120,80,15],crop:[286,202,11],sideRail:[158,158,15],tree:[235,285,37],bush:[146,90,16],shop:[400,323,34],flowers:[196,94,19],flags:[430,184,12],fence:[278,104,17],ball:[50,44,12],mail:[112,126,18],lamp:[100,182,18],bench:[194,104,26],sign:[110,112,12],basket:[110,95,18],stump:[96,50,13],cart:[190,107,15],tent:[310,197,28],pond:[600,322,39],mushroom:[84,50,12],bowl:[94,56,16],fire:[112,77,19]}
export function sprite(o,season='spring',live=false){
 const {type}=o,v=type==='swing'?0:o.v
 // Reusable drawings have a stable seed, independent of which street was
 // viewed first. Distribute adjacent trees over more than the low two bits.
 const variants=plantVariants[type]|| (type==='tree'?[8,24,16,7][v]:type==='bush'?9:type==='flowers'?8:type==='mushroom'?12:1)
 const mixed=Math.imul(o.seed,0x9e3779b1)
 const unique=['fence','crop','sideRail','bench','flags','basket','mail','bowl','ball'].includes(type)
 const variant=unique?o.seed:type==='lamp'?mixed>>>29:(mixed>>>6)%variants
 // Retain recent wet and dry drawings without accumulating a separate
 // high-resolution bitmap and depth mask for every day of a long session.
 const sprites=type==='crop'?cropStages:stills
 const key=type+':'+v+':'+variant+(type==='bench'&&o.occupied?':occupied':'')
 const seed=type==='lamp'?variant:variants>1?457+997*variant:o.seed
 // Replace the drawing in its existing slot. Old masks can be collected
 // even after many full cycles through the season dial.
 if(sprites.get(key)?.season!==season){
  if(sprites===cropStages&&sprites.size>=18)sprites.delete(sprites.keys().next().value)
  // Silhouette tests read the pixels as soon as an object is visible.
  // Keep stills CPU-backed so this never forces a GPU pipeline flush.
  const [w,height,b]=size[type],h=type==='flags'&&v==='high'?284:height
  const res=1.65,im=canvas(Math.ceil(w*res),Math.ceil((h+b)*res)),c=im.getContext('2d',{willReadFrequently:true})
  let parts
  function hang(x,y,box,draw,back=false){
   if(!parts)parts=[]
   parts.push({x,y,box,draw,back})
  }
  c.scale(res,res);c.translate(w/2,h)
  paint(c,type,v,seed,season,o.span,o.occupied,hang)
  festoon(c,type,v,season,hang)
  sprites.set(key,{im,w,h,b,season,parts})
 }
 const still=sprites.get(key)
 if(!live&&still.parts)return printed(still)
 return type==='swing'?{...still,behind:hangingSeat(o,season)}:still
}

// Three small reusable images move behind the crossbar. Keep the same
// transforms for the visible pixels, click targets and foreground masks.
function hangingSeat(o,season){
 const {k,x,y}=o,{top,half,x:dx,y:dy}=seat(o.v)
 const board=sprite({type:'swingBoard',v:o.occupied?1:0,seed:0},season)
 const cord=sprite({type:'swingCord',v:0,seed:0},season)
 const cords=[]
 function segment(ax,ay,bx,by){
  const angle=-Math.atan2(bx-ax,by-ay),length=Math.hypot(bx-ax,by-ay)
  const cx=x+k*(ax+bx)/2,cy=y+k*(ay+by)/2,r=k*Math.max(length,144)/2
  cords.push({im:cord.im,object:o,base:y,angle,x:cx,y:cy,l:cx-r,r:cx+r,t:cy-r,b:cy+r,stretch:k*length/(2*r)})
 }
 for(const d of [-1,1]){
  const start=half*d,end=start+dx
  const {u,pull}=o.grip||{}
  if(pull>.01&&u>0&&u<1){
   const mx=start+dx*u-pull*d,my=top+(dy-top)*u
   segment(start,top,mx,my)
   segment(mx,my,end,dy)
  }else segment(start,top,end,dy)
 }
 const cx=x+dx*k,cy=y+dy*k,w=board.w*k/2
 return [...cords,{im:board.im,object:o,base:y,l:cx-w,r:cx+w,t:cy-board.h*k,b:cy+board.b*k}]
}
