import {pen,clamp,canvas} from '../render/pen.js'

const edge='#58483d',white='#fffef7'
const mix=(a,b,t)=>a+(b-a)*t
const ease=v=>clamp(v)**2*(3-2*clamp(v))

// A bent leading edge joins the shoulder, wrist and primaries. Feather
// widths are normal to each bone so the outline can't turn inside out
// when the tips lag behind the wrist on the recovery stroke.
function featherFrame(x,y,a){
 const dx=-Math.cos(a),dy=-Math.sin(a)
 return (u,v)=>[x+u*dx-v*dy,y+u*dy+v*dx]
}
function wing(c,near,s,beat,power){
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
 c.fillStyle=near?'#c1d4dc':'#9fb6c2'
 c.fill(p)
 c.save();c.clip(p)
 const tip=new Path2D()
 tip.moveTo(...outer(reach+2,9));tip.lineTo(...outer(reach*.55,9))
 tip.quadraticCurveTo(...outer(reach*.8,2),...outer(reach*.48,1.4))
 tip.quadraticCurveTo(...outer(reach*.62,-.42),...outer(reach*.36,-1.1))
 tip.quadraticCurveTo(...outer(reach*.46,-2.85),...outer(reach*.23,-3.38))
 tip.lineTo(...outer(reach*.27,-10));tip.lineTo(...outer(reach+2,-10))
 c.fillStyle=near?'#6a8291':'#627887';c.fill(tip)
 const {oval}=pen(c)
 oval(...outer(reach*.76,.33),1.53,.86,white,null,0,b)
 if(near){
  const sheen=new Path2D()
  sheen.moveTo(...shoulder(-4,root+3))
  sheen.lineTo(...outer(reach*.6,mid+3))
  sheen.quadraticCurveTo(...bend(0,.9),...shoulder(1,root*.42))
  c.fillStyle='#e5eff0';c.fill(sheen)
  const seam=new Path2D()
  seam.moveTo(...bend(1,-1.5));seam.quadraticCurveTo(...outer(reach*.17,-.7),...outer(reach*.4,.01))
  c.strokeStyle=white;c.lineWidth=1.24;c.stroke(seam)
 }
 c.restore()
 // Break the outline at the shoulder, letting the mantle meet the back.
 c.lineWidth=1.55;c.strokeStyle=edge;c.stroke(outline)
}

function gull(c,o){
 const {at,path,line,oval}=pen(c)
 const s=o.spread,t=o.phase,d=Math.abs(o.dir),q=1-d
 const air=ease(o.h/22)
 const feeding=o.flight?(o.flight.stage==='out'?1-ease(o.flight.age/.165):0):ease((t-(o.touched??-1))/.72)
 const dip=feeding*Math.max(0,Math.sin(t*2.8))**5*(1-Math.abs(o.step))
 const beat=o.beat,power=o.power
 const rise=air*(1.7*power*Math.cos(beat-.74)+1.55*Math.sin(t*2.45))
 const lift=14-1.8*dip-2.8*o.crouch+.92*Math.abs(o.step)+rise
 const pitch=o.pitch+.35*dip+air*(.028*Math.sin(beat)*power+.03*Math.sin(t*2.45))
 const hx=d*(10.5+5.2*s+6*dip),hy=-10.4+6.8*s+8.8*dip
 const back=-16-3*s
 // Run-up and braking: the toes stream behind the belly, then reach
 // forward before the feet touch sand. Keep both feet on the ground at rest.
 for(const side of [-1,1]){
  const reach=side*o.step,landing=o.flight?.stage==='in'?4*(1-air)*s:0
  const x=mix(side*3.8+reach*3+landing,-14+side*2,air)
  const y=-air*(lift-7)-Math.max(0,reach)*2.7
  const toe=3.9*(1-2*air)
  line(`M${side*3} ${-lift+5} Q${x-.7} ${y-2} ${x} ${y} l${toe} ${-.55-air*1.45}`,'#aa6639',1.65)
 }
 at(0,-lift,()=>{
  if(s>.001)at(0,-4,()=>wing(c,false,s,beat,power),s,0,s)
  if(d>.015)at(back+5,-1,()=>{
   path('M1 -4 Q-7 -4 -15 -7 Q-17 -4 -14 -2 Q-16 1 -13 2 L1 4Z',white,edge,1.5)
   line('M-13 -2 L-6 0','#bacad0',1.24)
  },d,-.11+.21*s+.23*o.crouch,1)
  // The white throat and breast share a contour with the crown.
  const w=15-2*q+2*s
  path(`M${back+3*q} -2
   Q${back+1+2*q} ${-9-1.5*q} ${hx-8.4} ${hy-.12}
   C${hx-7.5} ${hy-12.1} ${hx+8.7} ${hy-11.4} ${hx+8.6} ${hy+.32}
   Q${hx+9+3*q} ${hy+6.4} ${hx+6.3+6.6*q} ${hy+7.6}
   C${w} 8 6 11 -2 10
   Q${back+3} 10 ${back+3*q} -2Z`,white,edge,1.66)
  path('M-12 3 Q-4 10 8 6 Q-1 13 -12 3','#e7e7dc',null)
  if(d>.18)at(-1-10.2*q,-1.2+q*2,()=>wing(c,true,s,beat,power),d*ease((d-.18)/.27),0,1)
  if(q>.53)for(const side of [-1,1])at(10.6*side,1.5,()=>{
   oval(0,0,2.45,5.6,'#c1d4dc',edge,1.3,.29*side)
  },ease((q-.53)/.38))
  at(hx,hy,()=>{
   const blink=t%5.75>5.615
   for(const side of [-1,1]){
    const k=side<0?1:ease((q-.46)/.37)
    if(k>0)at(d*2.65+side*q*4.2,-.48,()=>{
     if(blink)line('M-1.45 0 Q0 1 1.45 0',edge,1.22)
     else{
      oval(0,0,1.55,1.8,'#483728')
      oval(.38,-.65,.46,.48,white)
     }
     oval(-1.9*d,3.07,1.98,1.06,'#ffd7c3')
    },k)
   }
   const bill=d*7.35
   at(bill,1.1+q*1.15,()=>{
    path(`M${-q*3} ${-1.4+q} Q${d*4} ${-2.15+q} ${d*7.8+q*3} ${1-q} Q${d*7.85+q} ${2+q*.6} ${d*6.2} ${2.2+q} Q${d*2-q*2} 3.4 ${-q*3} ${2.8-2.8*q}Z`,'#f4ba58',edge,1.24)
   },1,.83*dip)
  },1,-.64*pitch)
 },1,pitch)
}

// Fade the complete silhouette together so the far wing and feet never
// show through the white body. Only the short fade needs this shared tile.
let tile
export function paintBird(c,o){
 const depth=ease((o.h-30)/110)
 const size=o.k*(1-.18*depth-.22*(1-o.alpha))
 const {at}=pen(c)
 at(o.x,o.y+o.offset-o.h,()=>{
  if(o.alpha===1){gull(c,o);return}
  if(!tile)tile=canvas(384,384).getContext('2d')
  tile.setTransform(3,0,0,3,192,228)
  tile.clearRect(-64,-76,128,128)
  gull(tile,o)
  c.globalAlpha*=o.alpha
  c.drawImage(tile.canvas,-64,-76,128,128)
 },o.dir<0?-size:size,0,size)
}
