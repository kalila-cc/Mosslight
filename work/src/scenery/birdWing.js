import {clamp,pen} from '../render/pen.js'

const edge='#58483d',white='#fffef7'
const mix=(a,b,t)=>a+(b-a)*t
const plumage={
 gull:['#c1d4dc','#9fb6c2','#6a8291','#627887','#e5eff0'],
 pelican:['#f8eed7','#cdcaba','#707d77','#677977','#fffdf1'],
 tit:['#819a99','#748889','#475b5b','#425254','#b9cebd']
}

// A bent leading edge joins the shoulder, wrist and primaries. Feather
// widths are normal to each bone so the outline can't turn inside out
// when the tips lag behind the wrist on the recovery stroke.
function featherFrame(x,y,a){
 const dx=-Math.cos(a),dy=-Math.sin(a)
 return (u,v)=>[x+u*dx-v*dy,y+u*dy+v*dx]
}
export function wingPose(near,s,beat,power){
 const lift=delay=>clamp(.11+power*Math.cos(beat-delay)+.055*Math.sin(beat*.43),-1,1)
 const arm=lift(0),hand=lift(.56)
 let a,b,len,reach
 if(near){
  a=mix(-.06,.065+1.12*arm,s)
  b=mix(.14,-.21+.96*hand+.1*Math.abs(hand),s)
  len=mix(8,17.6+arm*1.6,s)
  reach=mix(12,23.5-3*Math.sin(beat)*power,s)
 }else{
  a=2.43-.31*arm
  b=1.68-.32*hand
  len=15+6.4*arm;reach=14+6.2*hand
 }
 return {a,b,len,reach}
}

export function wing(c,near,s,beat,power,kind='gull'){
 const [feathers,far,primaries,farTip,highlight]=plumage[kind]
 const {a,b,len,reach}=wingPose(near,s,beat,power)
 const shoulder=featherFrame(0,0,a)
 const wrist=shoulder(len,0)
 const bend=featherFrame(...wrist,(a+b)/2)
 const outer=featherFrame(...wrist,b)
 const mid=near?4.9+s*1.43:5.1
 const root=near?5.7:4.4
 const p=new Path2D()
 p.moveTo(...shoulder(-2,root))
 p.bezierCurveTo(...shoulder(len*.3,root+1),...bend(-len*.3,mid+.4),...bend(0,mid))
 p.quadraticCurveTo(...outer(reach*.37,mid+.5),...outer(reach,.7))
 p.quadraticCurveTo(...outer(reach+1,-.55),...outer(reach*.65,-1.64))
 p.quadraticCurveTo(...outer(reach*.82,-3.45),...outer(reach*.36,-3.87))
 p.quadraticCurveTo(...outer(reach*.51,-5.28),...bend(0,-mid))
 p.bezierCurveTo(...bend(-len*.37,-mid-.4),...shoulder(len*.38,-root-1),...shoulder(-1,-root))
 const outline=near?new Path2D(p):p
 p.quadraticCurveTo(...shoulder(-8,0),...shoulder(-2,root))
 c.fillStyle=near?feathers:far
 c.fill(p)
 c.save();c.clip(p)
 const tip=new Path2D()
 tip.moveTo(...outer(reach+2,9));tip.lineTo(...outer(reach*.55,9))
 tip.quadraticCurveTo(...outer(reach*.8,2),...outer(reach*.48,1.4))
 tip.quadraticCurveTo(...outer(reach*.62,-.42),...outer(reach*.36,-1.1))
 tip.quadraticCurveTo(...outer(reach*.46,-2.85),...outer(reach*.23,-3.38))
 tip.lineTo(...outer(reach*.27,-10));tip.lineTo(...outer(reach+2,-10))
 c.fillStyle=near?primaries:farTip;c.fill(tip)
 const {oval}=pen(c)
 oval(...outer(reach*.76,.33),1.53,.86,white,null,0,b)
 if(near){
  const sheen=new Path2D()
  sheen.moveTo(...shoulder(-4,root+3))
  sheen.lineTo(...outer(reach*.6,mid+3))
  sheen.quadraticCurveTo(...bend(0,.9),...shoulder(1,root*.42))
  c.fillStyle=highlight;c.fill(sheen)
  const seam=new Path2D()
  seam.moveTo(...bend(1,-1.5));seam.quadraticCurveTo(...outer(reach*.17,-.7),...outer(reach*.4,.01))
  c.strokeStyle=white;c.lineWidth=1.24;c.stroke(seam)
 }
 c.restore()
 // Break the outline at the shoulder, letting the mantle meet the back.
 c.lineWidth=1.55;c.strokeStyle=edge;c.stroke(outline)
}
