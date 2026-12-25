import {measure} from '../../render/measure.js'
import {random,hash} from '../../render/pen.js'

// The skeleton is always the actual travel path. Sample the two sides
// separately so a verge can recede or spill over without moving a junction.
export function smooth(points,closed){
 const p=new Path2D(),last=points.length-1
 const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
 p.moveTo(...(closed?mid(points[last],points[0]):points[0]))
 for(let i=0;i<last;i++)p.quadraticCurveTo(...points[i],...mid(points[i],points[i+1]))
 if(closed){p.quadraticCurveTo(...points[last],...mid(points[last],points[0]));p.closePath()}
 else p.lineTo(...points[last])
 return p
}
function sample(d,step,scale){
 const svg=measure(d)
 const length=svg.getTotalLength(),n=Math.max(6,Math.round(length*scale/step))
 const points=[]
 for(let i=0;i<=n;i++){
  const p=svg.getPointAtLength(i*length/n)
  points.push([p.x,p.y])
 }
 return points
}
export function contour(d,amp=2.4,step=7){return smooth(perimeter(d,amp,step),true)}
export function perimeter(d,amp,step){
 const points=sample(d,step,1),r=random(hash(d))
 points.pop()
 return points.map(([x,y],i)=>{
  const a=amp*(r()-.5)+amp*.48*Math.cos(.70*i)+amp*.3*Math.sin(i*.332)
  const b=amp*(r()-.5)+amp*.51*Math.sin(.61*i)+amp*.29*Math.cos(i*.293)
  return [x+a,y+b]
 })
}

// All roads are painted rim first and then filled as a group. This
// keeps crossings open even when the paths have different widths.
export function lanesOnPaper(c,paths,colors=['#cbbb9496','#fbf0d8']){
 const shapes=[],bits=[]
 for(const [d,width,taper=0,projection] of paths){
  let ps=sample(d,6.2,projection?.scale??1)
  if(projection)ps=ps.map(projection.point).filter(projection.visible)
  if(ps.length<2)continue
  const [entry,falloff]=Array.isArray(taper)?taper:[0,taper]
  const r=random(hash(d)),a=[],b=[]
  const f=r()*8,amp=width*.17
  for(let i=0;i<ps.length;i++){
   const p=ps[Math.max(0,i-1)],q=ps[Math.min(ps.length-1,i+1)],u=q[0]-p[0],v=q[1]-p[1]
   const len=Math.hypot(u,v)||1,nx=-v/len,ny=u/len
   const [x,y]=ps[i],shift=amp*(.58*Math.sin(.48*i+f)+.64*Math.sin(i*.19))
   for(const side of [-1,1]){
    const w=width*.5+amp*(.52*Math.sin(.35*i+side*f)+.38*Math.cos(i*.89+side*3)+(r()-.5)*.85)
    const breadth=Math.min(1,entry?.16+i*6.2/entry:1,falloff?.16+(ps.length-1-i)*6.2/falloff:1)
    const t=w*side*breadth+shift
    ;(side<0?a:b).push([x+nx*t,y+ny*t])
    if(r()<.118)bits.push([x+nx*t*.72,y+ny*t*.72,r()*1.15+.72,r()-.5])
   }
  }
  // End the path in a curved stroke, including the two sandy spurs.
  function cap(i,j,k){
   const x=ps[i][0]-ps[j][0],y=ps[i][1]-ps[j][1],l=Math.hypot(x,y)||1
   return [(a[i][0]+b[i][0])*.5+x*k/l,(a[i][1]+b[i][1])*.5+y*k/l]
  }
  const end=cap(ps.length-1,ps.length-2,width*(falloff?.16:.68)),start=cap(0,1,width*(entry?.16:.68))
  shapes.push(smooth([...a,end,...b.reverse(),start],true))
 }
 c.strokeStyle=colors[0];c.lineWidth=2.5
 for(const p of shapes)c.stroke(p)
 c.fillStyle=colors[1]
 for(const p of shapes)c.fill(p)
 c.fillStyle='#b792583c'
 for(const [x,y,k,r] of bits){
  c.beginPath();c.ellipse(x,y,k*1.45,k*.68,r,0,2*Math.PI);c.fill()
 }
}
