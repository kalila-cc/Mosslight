import {addFootprint} from '../simulation/footprints.js'
import {scopeStation} from './telescope.js'
import {random,hash} from '../render/pen.js'
import {bounds,nearestArea,steps,ledgeY,regions} from './geography.js'

// A landmark has a drawing origin, a solid base and a separate approachable
// point. Only the first two scale with the artwork. Keep explicit, stable
// point IDs so replanting an avenue cannot redirect a saved journey.
// Standing room measured from the interaction point, not the origin of
// the sprite. A few alcoves open towards the side, away from tall fronds.
const alcoves={
 'turtle-bay':[[-16,1],[55,5]],'garden-glow':[[-10,4],[64,8]],
 'dry-net':[[-50,-6],[50,-6],[0,74]],
 'sun-bed':[[-65,4],[12,12]],'station-log':[[-40,-6],[40,-6],[-78,12]],
 bell:[[-40,-6],[40,-6],[78,6]],'forest-bell':[[-40,-6],[40,-6],[75,9]],
 'birch-log':[[-52,4],[11,11]],'birch-hole':[[-11,10],[54,3]],
 'mushroom-bag':[[-29,8],[33,18]],'onsen-pail':[[-61,4],[0,14]],
 'water-tube':[[0,6],[68,2]],mushrooms:[[-52,4],[10,0]]
}
export function layout(id,areas,cast){
 const data={...regions.find(r=>r.id===id),areas,areaAt:nearestArea(areas),bounds:bounds[id],
  scenery:[],blocks:[],places:[],lights:[],smoke:[],
  people:cast.map(([key,name,species,x,y,trait,scarf])=>({id:key,name,species,x,y,trait,scarf,native:id}))}
 const {scenery,blocks,places,lights,smoke,people}=data
 const roll=random(hash(id))
 function wall(type,x,y,w,h,rx=26,ry=15){blocks.push({type,x,y,w,h,rx,ry})}
 function ellipse(type,x,y,rx,ry,marginX=24,marginY=14){
  const dy=ry/3
  for(let i=-3;i<3;i++){
   const half=rx*Math.sqrt(1-(Math.max(0,Math.abs(i+.5)-.5)/3)**2)
   wall(type,x-half,y+i*dy,2*half,dy,marginX,marginY)
  }
 }
 function add(type,x,y,k=1,v=0,solid=true){
  const o={type,x,y,k,v,seed:hash([type,x,y,v])>>>0}
  scenery.push(o)
  if(solid)addFootprint(blocks,o)
  return o
 }
 function point(key,name,kind,o,x=o.x,y=o.y+42,extra={}){
  const p={id:key,name,kind,type:o.type,spots:alcoves[key],baseX:o.x,baseY:o.y,x,y,k:o.k,area:data.areaAt({x,y}),...extra}
  if(o.type==='scope'){
   p.scope=scopeStation(o.x,o.y,o.k)
   // Leave the eyepiece clear when stopping here to admire the view.
   p.spots=[[74,-4],[24,32],[-42,76]]
  }
  places.push(p);o.point=key
  return p
 }
 function prop(key,name,kind,type,x,y,k=1,v=0,extra={}){
  const o=add(type,x,y,k,v)
  return point(key,name,kind,o,x,y+35,extra)
 }
 function home(type,v,x,y,k,resident,windows=[[-88,-67],[90,-68]],flue=null){
  const o=add(type,x,y,k,v)
  for(const [dx,dy] of windows)lights.push([x+dx*k,y+dy*k,114*k,'window',k])
  if(flue)smoke.push([x+flue[0]*k,y+flue[1]*k,k])
  o.door={x,y:y+47,base:y,k,type}
  if(resident){
   o.resident=resident
   people.find(a=>a.id===resident).home=o.door
  }
  return o
 }
 function lamp(x,y,k=.92){
  add('lamp',x,y,k)
  lights.push([x,y-125*k,172*k,'lamp',k])
 }
 function verge(x,y,tone=0,k=1){
  const styles=[['mint','clover','fern','star'],['sage','oats','rose','bells'],
   ['blueberry','fern','mint','blue'],['rush','reed','oats','iris']][tone]
  const count=2+Math.floor(roll()*2)
  for(let i=0;i<count;i++)add('bush',x+(i-(count-1)*.5)*57*k,y+23*roll(),k*(.62+roll()*.55),styles[i])
  if(roll()>.23)add('flowers',x+(roll()-.5)*94,y+26+19*roll(),k*(.68+.31*roll()),styles[3])
 }
 function ledge(){
  const st=steps[id]
  for(const [from,to] of [[st.left,st.x-st.half],[st.x+st.half,st.right]]){
   for(let x=from;x<to;x+=67){
    const w=Math.min(to-x,67),a=ledgeY(st,x),b=ledgeY(st,x+w)
    wall('cliff',x,Math.min(a,b),w,st.rise+Math.abs(a-b),20,12)
   }
  }
  // Prevent walking onto the upper shelf from the sides of the cliff.
  for(const x of [st.left,st.right])wall('rim',x-10,0,20,ledgeY(st,x)+15,15,11)
 }
 function finish(){
  scenery.sort((a,b)=>a.y-b.y)
  return data
 }
 return {data,roll,wall,ellipse,add,point,prop,home,lamp,verge,ledge,finish}
}
