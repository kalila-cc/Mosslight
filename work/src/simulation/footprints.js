// Solid ground in the same local coordinates as scenery.paint. Use the
// object's own scale, never the camera zoom. Canopies, roofs and flags
// above head height can hide somebody walking behind them.
const bases={
 parasol:[-59,-30,57,3],baySign:[-10,-13,9,0],
 seaRock:[-68,-36,65,2],sandcastle:[-57,-29,57,4],shell:[-28,-15,27,1],
 mill:[-106,-82,106,0],stall:[-86,-55,86,0],watering:[-34,-22,34,0],crop:[-131,-112,131,2],
 tree:[-23,-27,23,2],
 lamp:[-16,-13,16,3],
 bench:[-76,-32,76,4],
 mail:[-17,-12,17,3],
 stump:[-42,-34,39,3],
 fire:[-36,-31,36,6],
 basket:[-34,-23,34,1],
 bowl:[-27,-17,27,2],
 ball:[-17,-16,17,1],
 cart:[-54,-34,56,3],
 sign:[-8,-10,8,2]
}
// Project the deck, the gap in the water and the ripple exclusion zone
// from one centre line. Keep the ends of each water strip on the bank.
export const jettyView={bankX:10,lean:.23,slope:-.055}
export const jettyCenter=y=>jettyView.bankX+jettyView.lean*y
const lane=y=>Math.round(jettyCenter(y))
const water=[
 [-127,-283,139,-254],[-186,-261,210,-225],[-224,-232,244,-184],
 [-250,-189,259,-108],
 [-248,-110,lane(-90)-49,-70],[lane(-90)+49,-110,251,-70],
 [-219,-74,lane(-56)-49,-40],[lane(-56)+49,-74,221,-37],
 [-180,-43,lane(-30)-49,-14],[lane(-30)+49,-40,154,-24]
]
export function addFootprint(blocks,o){
 const {x,y,k,type,v}=o
 // The clearance belongs to a walker, not to the prop, so it stays in
 // world units. A side-on stride extends farther than a forward step.
 function block(l,t,r,b,rx=26,ry=15){
  blocks.push({type,x:x+l*k,y:y+t*k,w:(r-l)*k,h:(b-t)*k,rx,ry})
 }
 if(type==='cottage'){
  block(-108,-92,108,5,31,17)
 }else if(type==='tent'){
  // The front flap, sloping right panel and peg are asymmetric.
  block(-123,-95,128,2,35,20)
  block(118,-40,144,-7,35,20)
 }else if(type==='shop'){
  const side=v===3?159:153
  block(-side,-140,side,0,33,18)
  block(-168,-32,173,v===0?10:7,33,18)
 }else if(type==='pond'){
  for(const strip of water)block(...strip,24,14)
 }else if(type==='flags'){
  for(const pole of [-190,190])block(pole-5,-9,pole+5,1)
 }else if(type==='fence'){
  block(-18*v,-10,18*v,2)
 }else if(bases[type])block(...bases[type])
}

// Clicking the painted roof should call a pet to the front, even if the
// pixel itself lies far above the building's footprint on the ground.
export function doorstep(o){
 if(o?.type==='tent')return {x:o.x-35*o.k,y:o.y+40}
 if(o?.type==='mill')return {x:o.x,y:o.y+48}
 if(o?.type==='cottage')return {x:o.x,y:o.y+40}
 if(o?.type==='shop')return {x:o.x,y:o.y+42}
 return null
}
