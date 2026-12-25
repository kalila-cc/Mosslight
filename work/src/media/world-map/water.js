import {pen,random,tau} from '../../render/pen.js'
import {smooth} from './brush.js'

const {sin,cos,PI}=Math
export const fall={
 x:556,y:261,
 profile:'M-28 -58 Q-28 -66 -19 -65 L14 -69 Q24 -65 22 -56 C18 -40 21 -11 31 9 Q7 27 -29 14 Q-16 -21 -28 -58Z'
}
const curtain=new Path2D(fall.profile)
const belowLip=new Path2D('M-32 -57 Q-21 -61 2 -61 Q17 -67 27 -54 L33 20 H-35Z')
const foamRng=random(509)
const foam=Array.from({length:11},(_,i)=>({
 x:-31+i*6.1,y:10+foamRng()*4,w:6+foamRng()*4,h:4+foamRng()*3,
 phase:foamRng()*tau,speed:3.5+foamRng()*2.6
}))
const streams=[
 // width, offset at lip, travel time, phase, drift
 [1.8,-22,.83,.22,3],[3.1,-14,.77,.63,-1],[1.4,-7,.96,.08,1],
 [3.3,-2,.86,.47,-2],[2.2,7,.84,.36,-1],[2.6,13,.74,.06,4],[1.4,18,.94,.62,5]
]
function waterfall(c,t){
 const {at,oval,path,line}=pen(c)
 at(fall.x,fall.y,()=>{
  c.save()
  c.clip(curtain)
  path('M-24 -64 L14 -68 C18 -51 11 -19 24 11 L-22 14 Q-15 -22 -24 -64Z','#aee7df80',null)
  c.clip(belowLip)
  // A highlight stretches as it falls. Each strand follows the rock profile
  // and enters behind the lip, exiting under the spray without a visible reset.
  for(const [w,x,period,offset,drift] of streams){
   for(let j=0;j<2;j++){
    const phase=(t/period+offset+j*.5)%1
    const y=-90+phase*(40+phase*86),len=(.58+phase)*(.72+w*.23)*21
    const u=x+drift*phase*phase+1.28*sin(t*3.1+x+phase)
    c.strokeStyle=j?'#f5ffebec':'#e3fff4bf';c.lineWidth=w*(j?1:.77)
    c.beginPath()
    c.moveTo(u,y)
    c.quadraticCurveTo(u+sin(x+phase*5)*1.9,y+len*.47,u+drift*.55,y+len)
    c.stroke()
   }
  }
  c.restore()
  const crest=sin(t*3.2)*.4
  at(0,crest,()=>line('M-24 -56 Q-23 -60 -16 -60 Q-8 -62 -4 -61 M4 -62 Q14 -66 19 -60','#eefff3',2.3))
  // Broken elliptical rings spread from the plunge pool and thin out.
  for(let i=0;i<3;i++){
   const f=(t*.41+i/3)%1
   c.globalAlpha=.93*Math.min(1,f*7)*(1-f*f)
   c.strokeStyle='#f5ffed';c.lineWidth=2.2-1.2*f
   c.beginPath()
   const r=19+f*37,y=14+f*9,ry=4+f*7.5
   const split=1.48+sin(t*.86+i*2.1)*.53
   c.ellipse(0,y,r,ry,0,.36+cos(i)*.18,split)
   c.moveTo(r*cos(split+.24),y+ry*sin(split+.24))
   c.ellipse(0,y,r,ry,0,split+.24,2.69+sin(t+i)*.22)
   c.stroke()
  }
  c.globalAlpha=1
  oval(-1,15,40+sin(t*3),5.8,'#d0f3e1db')
  for(const b of foam){
   const a=b.phase+t*b.speed
   oval(b.x+sin(a)*1.6,b.y+cos(a)*1.45,b.w+sin(a*.5),b.h+cos(a*.81)*1.3,'#fcfbe9')
  }
  for(let i=0;i<9;i++){
   const v=(t*(1.09+.07*(i%5))+.386*i)%1
   const x=(i%2?-1:1)*(6+(i*13)%23+v*11),y=9-4*v*(1-v)*(9+i%4*2.4)+6*v
   oval(x,y,(1.12+i%3*.43)*sin(PI*v),1.65*sin(PI*v),'#ffffed')
  }
 })
}

// The shore and its normals are sampled once from the same hand-drawn
// perimeter. Wider spacing on outer bands softens sharp bays and inlets.
function normal(points,i,k){
 const n=points.length,a=points[(i+n-k)%n],b=points[(i+k)%n]
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
 return [dy/len,-dx/len]
}

export function shallows(c,points){
 const n=points.length
 for(const [spread,mean,amp,color] of [[14,61,13,'#b7e4d946'],[9,36,9,'#bfe8d975'],[4,14,5,'#dff0d9aa']]){
  const band=points.map(([x,y],i)=>{
   const [nx,ny]=normal(points,i,spread),angle=tau*i/n
   const w=mean+amp*(sin(angle*Math.round(n/69))+.52*cos(angle*Math.round(n/21)))
   return [x+nx*w,y+ny*w]
  })
  c.fillStyle=color;c.fill(smooth(band,true))
 }
}

// A single quadratic chain for a length of foam. The points are reused
// across frames, even when the user pans across the sheet.
function stroke(c,points,first,count){
 const n=points.length
 let p=points[first%n]
 c.beginPath()
 c.moveTo(p.x,p.y)
 for(let j=1;j<count;j++){
  const next=points[(first+j)%n]
  c.quadraticCurveTo(p.x,p.y,(p.x+next.x)/2,(p.y+next.y)/2)
  p=next
 }
 c.lineTo(p.x,p.y)
 c.stroke()
}
function surf(points,seed,speed){
 const n=points.length,r=random(seed)
 const marks=[],breakers=[],edge=points.map(([x,y],i)=>{
  const [dx,dy]=normal(points,i,3),[ox,oy]=normal(points,i,9)
  const theta=tau*i/n
  const phase=theta*Math.round(n/43)+1.1*sin(theta*Math.round(n/91))
  return {x,y,dx,dy,ox,oy,phase,f:theta*Math.round(n/13),u:r()}
 })
 // The two shorelines have different tempos. Adjacent arcs share the
 // same advancing front but break up at different moments.
 for(let i=0;i<n;){
  const count=4+Math.floor(r()*10)
  marks.push({i,count,phase:r()*tau,width:1.3+1.35*r()})
  i+=count-1+Math.floor(r()*4)
 }
 for(let i=0;i<n;){
  const count=5+Math.floor(r()*8)
  breakers.push({i,count,phase:r(),speed:.154+r()*.075})
  i+=count+Math.floor(r()*3)
 }
 const lip=edge.map(()=>({x:0,y:0})),top=edge.map(()=>({x:0,y:0})),swell=edge.map(()=>({x:0,y:0}))
 const outer=edge.map(p=>{
  const width=15+sin(p.f)*2.4+2*p.u
  return {x:p.x+p.dx*width,y:p.y+p.dy*width}
 })
 function loop(c,ps){
  let prev=ps[n-1]
  c.moveTo((prev.x+ps[0].x)*.5,(prev.y+ps[0].y)*.5)
  for(let j=0;j<n;j++){
   const p=ps[j],next=ps[(j+1)%n]
   c.quadraticCurveTo(p.x,p.y,(p.x+next.x)*.5,(p.y+next.y)*.5)
  }
  c.closePath()
 }
 return (c,t,visible)=>{
  const clock=t*speed
  for(let i=0;i<n;i++){
   const p=edge[i]
   const s=clock-p.phase,fade=sin(s)
   const d=.7+5.55*fade+1.1*cos(s*2+p.f)+1.5*sin(p.f-clock*.74)+p.u*1.45
   lip[i].x=p.x+p.dx*d;lip[i].y=p.y+p.dy*d
   top[i].x=p.x+p.dx*(d+2.2+p.u*1.6);top[i].y=p.y+p.dy*(d+2.2+p.u*1.6)
  }
  // The receding front exposes damp sand. Follow its whole shape with
  // translucent shallows so the tide changes the land/water boundary.
  c.beginPath();loop(c,outer);loop(c,lip)
  c.fillStyle='#d3ede0f5';c.fill('evenodd')
  for(const m of marks){
   const {i,count,phase,width}=m
   if(!visible(edge[i].x,edge[i].y,115))continue
   const pulse=.5+.5*sin(clock+phase)
   c.strokeStyle='#eef7e1ac';c.lineWidth=4+1.7*pulse
   stroke(c,top,i,count)
   c.strokeStyle='#ffffed';c.globalAlpha=.6+.38*pulse;c.lineWidth=width*(.8+.35*pulse)
   stroke(c,lip,i,count)
   const q=edge[i],a=(phase+t*.34)%1,s=sin(PI*a)
   // Little remnants of white water let go of the crest and dissolve.
   if(s>.1){
    const d=3+5*a
    c.globalAlpha=.84*s
    c.fillStyle='#ffffef'
    c.beginPath()
    c.ellipse(lip[i].x+q.dx*d,lip[i].y+q.dy*d,1.65*s,1.15*s,phase,0,tau)
    c.fill()
   }
   c.globalAlpha=1
  }
  for(const b of breakers){
   const {i,count,phase}=b
   if(!visible(edge[i].x,edge[i].y,165))continue
   const f=(phase+t*b.speed)%1,alpha=sin(PI*f)
   // Runs from offshore to the foam line, fading at both ends of its life.
   for(let j=0;j<count;j++){
    const k=(i+j)%n,p=edge[k],d=9+43*(1-f)+3*sin(p.f+t*.66)+sin(j*1.3)*.7
    swell[k].x=p.x+p.ox*d
    swell[k].y=p.y+p.oy*d
   }
   c.globalAlpha=alpha*.65
   c.strokeStyle='#f4ffec';c.lineWidth=1+alpha*.95
   stroke(c,swell,i,count)
  }
  c.globalAlpha=1
 }
}

function openSea(beachCoast,w,h){
 const r=random(87902),strokes=[]
 const test=document.createElement('canvas').getContext('2d')
 for(let i=0;i<355;i++){
  const x=590+r()*(w-580),y=r()*h,f=r()*tau,k=.6+r()*.73
  if(test.isPointInPath(beachCoast,x,y,'evenodd'))continue
  const wide=i%9===0
  const dx=wide?38:16,dy=wide?12:7
  if([[-dx,0],[dx,0],[0,dy],[0,-dy]].some(([a,b])=>test.isPointInPath(beachCoast,x+a,y+b,'evenodd')))continue
  strokes.push({x,y,k,f,wide,kind:i%29===0?'star':i%3?'light':'shade'})
 }
 return (c,t,visible)=>{
  const {star,oval}=pen(c)
  for(const {x,y,k,f,wide,kind} of strokes){
   if(!visible(x,y,50))continue
   const wave=sin(t*1.56+x*.019+y*.061),u=x+sin(t*.92+f)*4,v=y+1.92*wave
   const glint=.5+.5*cos(t*1.85+f+y*.013)
   if(wide){
    const q=(t*.16+f)%1,b=sin(q*PI)
    const xx=u+(x<1060?-12:11)*q,yy=v+13*q-6,angle=sin(f*49)*.11
    c.globalAlpha=.91*b
    c.lineWidth=1.62*k;c.strokeStyle='#efffe7'
    c.beginPath();c.moveTo(xx-17*b*k,yy-1-17*angle)
    c.quadraticCurveTo(xx-7*b,yy+3.4*k,xx,yy)
    if(f>3.15)c.moveTo(xx+5*b,yy+.4)
    c.quadraticCurveTo(xx+10*b,yy+2.8+wave,xx+13*b*k,yy-1.1+14*angle)
    c.stroke()
    oval(xx+2,yy+4,10*b,.96*k,'#589fa94d')
   }else if(kind==='star'){
    c.globalAlpha=.94*glint
    star(u,v,(3+glint*2)*k,'#ffffdf')
   }else{
    c.globalAlpha=.17+.51*glint
    oval(u,v,k*(4+5*glint),k*1.06,kind==='light'?'#ecffe9':'#5cadaf',null,0,.092*wave)
   }
  }
  c.globalAlpha=1
 }
}
export function waterMotion(beaches,land,w,h){
 const sea=openSea(land,w,h)
 const shores=beaches.map((points,i)=>surf(points,371+i,i===0?1.24:1.1))
 return (c,t,view)=>{
  const visible=(x,y,r)=>Math.abs(x-view.x)<w/(2*view.z)+r&&Math.abs(y-view.y)<h/(2*view.z)+r
  c.save()
  c.lineCap='round'
  if(visible(fall.x,fall.y,87))waterfall(c,t)
  if(view.x+w/(2*view.z)>530){
   sea(c,t,visible)
   for(const draw of shores)draw(c,t,visible)
  }
  c.restore()
 }
}
