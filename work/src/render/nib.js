import {measure} from './measure.js'
import {hash, random, tau} from './pen.js'
// Fine-line nib. Sample once per authored stroke, including pressure, paper drag
// and the little lift at the end. All geometry is cached and stable on screen.
const collection=new Map()
function contour(d,width,texture){
 const key=width+'@'+texture+'@'+d
 let cached=collection.get(key)
 if(cached)return cached
 const out=new Path2D(),rng=random(hash(d))
 for(let sub of d.split(/(?=M)/g)){
  if(!sub.trim())continue
  const g=measure(sub)
  const length=g.getTotalLength()
  if(!length)continue
  const count=Math.max(4,Math.ceil(length/1.28)), closed=/z\s*$/i.test(sub)
  let samples=[],p1=rng()*tau,p2=rng()*tau,p3=rng()*tau
  for(let i=0;i<=count;i++){
   const u=i/count,p=g.getPointAtLength(u*length)
   samples.push([p.x,p.y])
  }
  const right=[]
  for(let i=0;i<=count;i++){
   const [x,y]=samples[i], before=samples[i?i-1:closed?count-1:0],after=samples[i<count?i+1:closed?1:count]
   const dx=after[0]-before[0],dy=after[1]-before[1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,dist=i*length/count
   let lift=closed?1:Math.min(1,.52+Math.min(dist,length-dist)*.3)
   let a=texture*(.102*Math.sin(p1+dist*.81)+.126*Math.sin(p2+dist*.27)+(rng()-.5)*.137)
   const radius=width*.48*lift*(1+texture*(.11*Math.sin(p3+dist*.37)+.075*Math.sin(p2+dist*.11)+(rng()-.5)*.078))
   if(!i)out.moveTo(x+nx*(a+radius),y+ny*(a+radius))
   else out.lineTo(x+nx*(a+radius),y+ny*(a+radius))
   right.push([x+nx*(a-radius),y+ny*(a-radius)])
  }
  for(let i=right.length-1;i>=0;i--)out.lineTo(...right[i])
  out.closePath()
 }
 if(collection.size>=1536)collection.delete(collection.keys().next().value)
 collection.set(key,out)
 return out
}
export function nib(c,color='#352b26',size=1.88,texture=1){
 function trace(d,width=size,col=color){
  c.fillStyle=col
  c.fill(contour(d,width,texture))
 }
 function paint(d,f,width=size,col=color){
  if(f){c.fillStyle=f;c.fill(new Path2D(d))}
  if(width&&col)trace(d,width,col)
 }
 return {trace,paint}
}
