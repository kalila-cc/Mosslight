import {bayPier,bayRails,isleRails,coil} from './piers.js'

// Solid ground in the same local coordinates as scenery.paint. Use the
// object's own scale, never the camera zoom. Canopies, roofs and flags
// above head height can hide somebody walking behind them.
const bases={
 station:[-162,-119,161,3],beacon:[-81,-99,223,1],loghouse:[-151,-124,149,3],seahouse:[-148,-117,151,3],
 palm:[-17,-26,18,2],birch:[-20,-26,21,1],bamboo:[-49,-25,51,0],nest:[-41,-47,47,1],
 scope:[-38,-30,34,2],vane:[-13,-11,13,0],bell:[-31,-20,32,1],luggage:[-58,-37,57,0],
 pail:[-31,-28,31,0],mosslog:[-86,-43,87,1],driftwood:[-76,-28,72,1],shishi:[-64,-32,65,0],
 honey:[-35,-28,35,1],hive:[-47,-42,51,1],logs:[-65,-39,65,2],herbs:[-57,-38,51,0],
 teatray:[-47,-33,50,1],roaster:[-77,-48,72,1],fishing:[-35,-24,31,2],cones:[-22,-14,21,2],
 nets:[-97,-30,92,0],skiff:[-125,-53,121,2],fishstall:[-87,-53,87,0],fruitbar:[-90,-54,90,0],
 beadtable:[-64,-44,66,0],cafe:[-70,-42,70,3],hammock:[-132,-32,130,1],swing:[-96,-29,93,1],
 beachbasket:[-29,-25,34,1],coconuts:[-33,-23,38,1],
 parasol:[-59,-30,57,3],baySign:[-10,-13,9,0],
 seaRock:[-68,-36,65,2],sandcastle:[-57,-29,57,4],shell:[-28,-15,27,1],
 mill:[-106,-82,106,0],stall:[-86,-55,86,0],watering:[-49,-24,48,0],crop:[-131,-112,131,2],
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
// Level bank-to-water run. Across the width of the boards the far edge is
// foreshortened equally at both ends. Upright posts keep their own gravity.
export const jettyView={x:207,y:-134,half:72,depth:41}
export function jettyPoint(x,depth){
 return {x:jettyView.x+x*(1+depth*.0009),y:jettyView.y+depth}
}
export const creel=jettyPoint(37,-28)
export function overJetty(x,y,margin=0){
 const depth=y-jettyView.y
 return Math.abs(depth)<=jettyView.depth+margin &&
  Math.abs(x-jettyView.x)<=jettyView.half*(1+depth*.0009)+margin
}
// Vertical slices of the painted shoreline. Split the eastern slices to
// leave a continuous dry strip after expanding the walls for walking feet.
const water=[
 [-252,-166,-234,-86],[-235,-205,-210,-59],[-210,-239,-174,-36],
 [-174,-262,-130,-22],[-130,-275,-85,-16],[-85,-283,15,-14],
 [15,-282,64,-17],[64,-276,102,-25],[102,-274,135,-27]
]
for(const [left,top,right,bottom] of [[135,-271,174,-28],[174,-263,211,-34],[211,-241,236,-57],[236,-203,257,-84]]){
 water.push([left,top,right,jettyView.y-34],[left,jettyView.y+34,right,bottom])
}
export function addFootprint(blocks,o){
 const {x,y,k,type,v}=o
 // The clearance belongs to a walker, not to the prop, so it stays in
 // world units. A side-on stride extends farther than a forward step.
 function block(l,t,r,b,rx=26,ry=15){
  blocks.push({type,x:x+l*k,y:y+t*k,w:(r-l)*k,h:(b-t)*k,rx,ry})
 }
 if(type==='dockRope'||type==='jettyRail'){
  const row=(type==='dockRope'?bayRails:isleRails)[v]
  // The sea stops at the waterline. These short, overlapping solids
  // continue past it onto the sand and follow the slant of both rows.
  for(const [a,b] of row.spans){
   block(a.x-row.x-10,Math.min(a.y,b.y)-row.y-5,
    b.x-row.x+10,Math.max(a.y,b.y)-row.y+5,24,15)
  }
  if(type==='dockRope'&&v===1){
   const p=bayPier.point(coil.u,coil.v),u=p.x-row.x,d=p.y-row.y
   block(u-18,d-9,u+36,d+8,24,16)
  }
 }else if(type==='cottage'){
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
  block(creel.x-13,creel.y-6,creel.x+13,creel.y+1,16,10)
  for(const u of [-63,63])for(const v of [-36,36]){
   const p=jettyPoint(u,v)
   block(p.x-7,p.y-6,p.x+7,p.y+3,14,9)
  }
 }else if(type==='flags'){
  for(const pole of [-190,190])block(pole-5,-9,pole+5,1)
 }else if(type==='fence'){
  block(-18*v,-10,18*v,2)
 }else if(bases[type])block(...bases[type])
}

// Clicking the painted roof should call a pet to the front, even if the
// pixel itself lies far above the building's footprint on the ground.
export function doorstep(o){
 if(o?.door)return o.door
 if(o?.type==='tent')return {x:o.x-35*o.k,y:o.y+40}
 if(o?.type==='mill')return {x:o.x,y:o.y+48}
 if(o?.type==='cottage')return {x:o.x,y:o.y+40}
 if(o?.type==='shop')return {x:o.x,y:o.y+42}
 return null
}
