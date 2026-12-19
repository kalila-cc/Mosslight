import {canvas} from './pen.js'
import {sailPose} from '../scenery/farmProps.js'
import {sprite} from '../scenery/scenery.js'

// Keep a silhouette per shared drawing. Ignore translucent ground shadows
// and retain a narrow anti-aliased edge. The visible sprite is never edited.
const silhouettes=new WeakMap()
function silhouette(im){
 let cached=silhouettes.get(im)
 if(cached)return cached
 const w=im.width,h=im.height,mask=canvas(w,h)
 const m=mask.getContext('2d',{willReadFrequently:true})
 m.drawImage(im,0,0)
 const pixels=m.getImageData(0,0,w,h),data=pixels.data,solid=new Uint8Array(w*h)
 for(let i=0,j=3;i<solid.length;i++,j+=4){
  const alpha=data[j]
  data[j]=alpha<68?0:alpha>202?255:(alpha-68)*1.9
  solid[i]=alpha>=134
 }
 m.putImageData(pixels,0,0)
 cached={mask,solid}
 silhouettes.set(im,cached)
 return cached
}

// Preserve the fully lit background, including weather and paper texture.
// Only draw the part of a moving subject in front of its surroundings.
export function createDepth(){
 let props=[]
 const tile=canvas(1,1),buf=tile.getContext('2d')
 function prepare(objects,t=0,sky){
  props=[]
  for(const o of objects){
   if(o.type==='pond')continue
   const {im,w,h,b}=sprite(o,sky?.season),half=w*o.k/2
   props.push({im,object:o,base:o.y,l:o.x-half,r:o.x+half,t:o.y-h*o.k,b:o.y+b*o.k})
   if(o.type==='mill'){
    const {angle,im}=sailPose(t,sky),x=o.x,y=o.y-207*o.k,r=162*o.k
    props.push({im,angle,x,y,object:o,base:o.y,l:x-r,r:x+r,t:y-r,b:y+r})
   }
  }
 }
 function objectAt(x,y,feet=-Infinity){
  for(let n=props.length-1;n>=0;n--){
   const p=props[n]
   if(p.base<=feet||x<p.l||x>=p.r||y<p.t||y>=p.b)continue
   let u=x-p.l,v=y-p.t
   if(p.angle!==undefined){
    const cs=Math.cos(p.angle),sn=Math.sin(p.angle)
    u=p.r-p.x+(x-p.x)*cs+(y-p.y)*sn
    v=p.r-p.x+(y-p.y)*cs-(x-p.x)*sn
    if(u<0||v<0||u>=p.r-p.l||v>=p.b-p.t)continue
   }
   const i=Math.floor(u*p.im.width/(p.r-p.l)),j=Math.floor(v*p.im.height/(p.b-p.t))
   if(silhouette(p.im).solid[i+j*p.im.width])return p.object
  }
  return null
 }
 function covered(x,y,feet){return !!objectAt(x,y,feet)}
 // coords are in town units. Draw into a pixel-aligned local tile only
 // where a foreground object overlaps the bounds of the moving subject.
 function paint(ctx,feet,x,y,rx,ry,draw){
  let front
  for(const p of props){
   if(p.base<=feet||x+rx<p.l||x-rx>p.r||y+ry<p.t||y-ry>p.b)continue
   if(!front)front=[]
   front.push(p)
  }
  if(!front){draw(ctx);return}
  const {a,d,e,f}=ctx.getTransform()
  const x0=Math.max(0,Math.floor((x-rx)*a+e)-2),y0=Math.max(0,Math.floor((y-ry)*d+f)-2)
  const w=Math.min(ctx.canvas.width,Math.ceil((x+rx)*a+e)+2)-x0
  const h=Math.min(ctx.canvas.height,Math.ceil((y+ry)*d+f)+2)-y0
  if(w<=0||h<=0)return
  if(tile.width<w)tile.width=Math.ceil(w/128)*128
  if(tile.height<h)tile.height=Math.ceil(h/128)*128
  buf.save()
  buf.clearRect(0,0,w,h)
  buf.beginPath();buf.rect(0,0,w,h);buf.clip()
  buf.setTransform(a,0,0,d,e-x0,f-y0)
  buf.lineJoin=buf.lineCap='round'
  buf.save();draw(buf);buf.restore()
  buf.globalCompositeOperation='destination-out'
  for(const p of front){
   const mask=silhouette(p.im).mask
   if(p.angle===undefined)buf.drawImage(mask,p.l,p.t,p.r-p.l,p.b-p.t)
   else{
    buf.save();buf.translate(p.x,p.y);buf.rotate(p.angle)
    buf.drawImage(mask,p.l-p.x,p.t-p.y,p.r-p.l,p.b-p.t);buf.restore()
   }
  }
  buf.restore()
  ctx.save();ctx.resetTransform()
  ctx.drawImage(tile,0,0,w,h,x0,y0,w,h)
  ctx.restore()
 }
 return {prepare,paint,covered,objectAt}
}
