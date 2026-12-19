import {clamp} from '../render/pen.js'
import {ivory} from './animalPalette.js'
import {mix,ease} from './animalRig.js'

// A swatch lives on horizontal rings around the skull or ribs. Each row
// gives height and the two longitudes occupied by that colour. A strip
// turns edge-on before it goes out of sight, including across the ±π seam.
const degree=Math.PI/180
function ringX(angle,radius){
 return Math.sin(clamp(angle,-Math.PI/2,Math.PI/2))*radius
}
// Sample the authored curves once. A shared latitude for both edges
// prevents hairline slivers when a marking folds behind the silhouette.
const samples=new WeakMap()
function strip(rows){
 if(samples.has(rows))return samples.get(rows)
 const curve=[rows[0]]
 for(let i=1;i<rows.length;i++){
  const a=rows[i-2]||rows[0],b=rows[i-1],d=rows[i],e=rows[i+1]||d
  const steps=Math.max(4,Math.ceil(Math.abs(b[0]-d[0])/1.5))
  for(let j=1;j<=steps;j++){
   const u=j/steps,v=1-u
   curve.push(b.map((n,k)=>n*v*v*(1+2*u)+d[k]*u*u*(1+2*v)+
    .5*u*v*(v*(d[k]-a[k])+u*(n-e[k]))))
  }
 }
 samples.set(rows,curve)
 return curve
}
function swatch(c,yaw,rows,section,colour,span=1){
 const rotation=Math.atan2(Math.sin(yaw),Math.cos(yaw))/degree
 for(const shift of [rotation,rotation-360,rotation+360]){
  if(!rows.some(([,l,r])=>l*span+shift<90&&r*span+shift>-90))continue
  const p=new Path2D(),curve=strip(rows)
  for(let i=0;i<curve.length*2;i++){
   const left=i<curve.length,row=curve[left?i:curve.length*2-i-1]
   const [r,y]=section(row[0])
   const x=ringX((row[left?1:2]*span+shift)*degree,r)
   if(i)p.lineTo(x,y)
   else p.moveTo(x,y)
  }
  p.closePath()
  c.fillStyle=colour;c.fill(p)
 }
}

const crown=[[-33,-176,-59],[-24,-173,-53],[-17,-167,-47],[-12,-150,-55],[-9,-134,-75],[-9,-114,-95]]
const cheekSpot=[[7,-81,-79],[8,-89,-71],[11,-95,-67],[14,-95,-69],[17,-88,-75],[17.5,-84,-81]]
const cheeks=[[.8,48,52],[1.2,36,65],[2.1,27,75],[3.45,17,83],[4.6,7,89],[5,-3,94],
 [7.4,-6,100],[10,-8,102],[14,-11,97],[17,-17,90],[24,-22,74]]
const muzzle=[[4,-3,2],[6,-16,17],[10,-32,32],[17,-54,56],[23,-63,63]]
const mask=[[-9,32,44],[-7,17,54],[-3,6,60],[2,3,56],[6,10,44],[9,22,33],[9.4,26,27]]
const mirror=rows=>rows.map(([y,l,r])=>[y,-r,-l])
const leftCheek=mirror(cheeks),leftMask=mirror(mask)
const earTufts=[[-22,-110,-104],[-16,-108,-104],[-13,-106,-103]]
const blazeTuft=[[-23,-81,-76],[-19,-82,-77],[-16,-80,-79]]
const stripes=[-27,0,27].map(a=>[[-29,a-7,a+7],[-21,a-4,a+4],[a?-16:-13,a-2,a+2]])
function skull(y){
 return [32*Math.sqrt(Math.max(.16,1-((y+3)/24.5)**2)),y]
}

export function headFur(c,s,h,pitch){
 const yaw=h.yaw
 // Whisker pads are on the projecting muzzle. The curved cheek hides
 // the patch from the back, before it could wrap around to the nape.
 const away=ease((.065-h.front)/.66),pad=1-.76*away
 if(s==='cat'){
  swatch(c,yaw,crown,skull,'#f4dcad')
  for(const tuft of [earTufts,blazeTuft])swatch(c,yaw,tuft,skull,'#cc9e66')
 }else if(s==='tux'){
  // The dark cap runs all the way down the nape. Sample its lower
  // edge around the same meridian as the nose and the white blaze.
  const p=new Path2D()
  p.moveTo(-37,-34);p.lineTo(-37,0)
  for(let i=-36;i<=36;i++){
   const a=i*Math.PI/72,t=a-yaw
   const f=Math.cos(t)
   const y=-4.8-12.4*Math.exp(-22*(1-f))+15*(.5-.5*f)**2+.8*Math.sin(4*t)
   p.lineTo(32.6*Math.sin(a),y)
  }
  p.lineTo(37,1);p.lineTo(37,-34)
  c.fillStyle='#625e5b';c.fill(p)
  swatch(c,yaw,cheekSpot,skull,'#68615b',pad)
 }else if(s==='squirrel'){
  for(const stripe of stripes)swatch(c,yaw,stripe,skull,'#956641')
 }
 if(s==='fox'||s==='pup'||s==='squirrel'){
  const tone=s==='squirrel'?'#fff1d7':ivory
  const cheek=y=>{
   const z=y+pitch*.7-1.35*h.side+5*h.side*Math.max(0,-h.front)
   return [skull(z)[0]+(s==='fox'?4:1),z]
  }
  for(const row of [cheeks,leftCheek])swatch(c,yaw-.34*h.x*(1-away),row,cheek,tone,pad)
 }
 if(s==='raccoon'){
  const plane=y=>[30-6*h.side+11*Math.max(0,-h.front),y+pitch-1.2*h.side]
  for(const row of [mask,leftMask])swatch(c,h.eyeYaw,row,plane,'#68625c')
  swatch(c,h.eyeYaw,muzzle,skull,ivory)
 }
}

const saddle=[[-57,-145,-103],[-49,-151,-89],[-44,-154,-79],[-37,-148,-76],
 [-31,-135,-78],[-28,-123,-80],[-28,-109,-86],[-24,-100,-96]]
const fleck=[[-26,-67,-65],[-25,-73,-60],[-21,-78,-55],[-17,-71,-57],[-16,-63,-61]]
const spot=[[-55,110,138],[-48,95,143],[-42,82,146],[-34,80,142],
 [-29,89,138],[-27,100,131],[-26,113,122],[-25,117,119]]
const chest=[[-54,-51,51],[-42,-60,60],[-33,-60,60],[-26,-53,53],[-23,-53,54],
 [-24,-47,47],[-20,-34,34],[-19,-14,15],[-18,-15,17],[-17,-9,9],[-15,-1,1]]
const belly=[[-54,-42,42],[-37,-47,48],[-26,-40,41],[-19,-28,30],[-15,-15,17],[-14,-1,1]]
const breast={pup:ivory,fox:ivory,bear:'#f6dec1',squirrel:'#fff1d7',mouse:'#f9e6d3',raccoon:'#f4ebda'}
const stripeA=[[-57,-159,-21],[-51,-154,-27],[-48,-135,-45],[-47,-106,-77]]
const stripeB=[[-45,-152,-27],[-43,-143,-41],[-41,-108,-70]]
const backStripes=[stripeA,stripeB,mirror(stripeA),mirror(stripeB)]

export function bodyFur(c,s,yaw,rise){
 // The forechest rotates with the ribs even while the head looks aside.
 // In a sit the ribs are upright and the belly drops between the forepaws.
 const turn=Math.atan2(Math.sin(yaw)*(1+.1*rise),Math.cos(yaw))
 const ribs=y=>{
  const radius=36*Math.sqrt(Math.max(.28,1-((y+27)/28)**2))
  const bottom=s==='pup'?2:6
  return [radius,y+mix(bottom,9,clamp((-y-15)/35))*(1-rise)]
 }
 if(s==='cat'||s==='tux'){
  const tone=s==='cat'?'#f5d9a9':'#68615b'
  swatch(c,turn,saddle,ribs,tone)
  swatch(c,turn,spot,ribs,tone)
  swatch(c,turn,fleck,ribs,tone)
 }else if(s==='squirrel'||s==='raccoon'){
  for(const stripe of backStripes)swatch(c,turn,stripe,ribs,s==='squirrel'?'#b98759':'#a49786')
 }
 if(breast[s]){
  const tuft=s==='fox'||s==='pup'
  const chestAngle=Math.atan2(Math.sin(yaw)*(1-.19*rise),Math.cos(yaw))
  const throat=y=>{
   const [r,z]=ribs(y)
   const side=Math.sin(turn)**2*rise
   return [r+side*(tuft?1:-1),z+side*(tuft?0:1.3)]
  }
  const exposure=1-.62*rise*ease((.03-Math.cos(yaw))/.46)
  swatch(c,chestAngle,tuft?chest:belly,throat,breast[s],exposure)
 }
}
