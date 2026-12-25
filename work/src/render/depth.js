import {decoration,drawDecoration,hitsDecoration} from '../scenery/ornaments.js'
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
 const pixels=m.getImageData(0,0,w,h),data=pixels.data,solid=new Uint32Array(Math.ceil(w*h/32))
 // Picking needs a single threshold bit per pixel. Keep the soft alpha
 // in the separate painting mask so overlapping fur and leaves stay intact.
 for(let i=0,j=3;j<data.length;i++,j+=4){
  const alpha=data[j]
  data[j]=alpha<68?0:alpha>202?255:(alpha-68)*1.9
  if(alpha>=134)solid[i>>>5]|=1<<(i&31)
 }
 m.putImageData(pixels,0,0)
 cached={mask,solid}
 silhouettes.set(im,cached)
 return cached
}

// A moving shape can change perspective each frame. Rasterize it only
// when something overlaps. A stopped train can keep its silhouette
// across frames, even while its steam and lights continue to animate.
function motionMask(p){
 if(p.ready||p.key&&p.key===p.slot.key)return p.im
 const w=p.r-p.l,h=p.b-p.t,c=p.ctx
 c.setTransform(p.im.width/w,0,0,p.im.height/h,0,0)
 c.clearRect(0,0,w,h)
 c.translate(-p.l,-p.t)
 p.drawMask(c)
 p.slot.key=p.key
 p.ready=true
 return p.im
}

export function drawLayer(c,p,im=p.im){
 if(p.part)return drawDecoration(c,p)
 if(p.angle===undefined)c.drawImage(im,p.l,p.t,p.r-p.l,p.b-p.t)
 else{
  c.save();c.translate(p.x,p.y);c.rotate(p.angle)
  if(p.stretch)c.scale(1,p.stretch)
  c.drawImage(im,p.l-p.x,p.t-p.y,p.r-p.l,p.b-p.t);c.restore()
 }
}

// Preserve the fully lit background, including weather and paper texture.
// Only draw the part of a moving subject in front of its surroundings.
export function createDepth(){
 let props=[]
 const drawings=new Map(),motion=[]
 const tile=canvas(1,1),buf=tile.getContext('2d')
 function prepare(objects,t=0,sky,site,vehicles=[]){
  props=[];drawings.clear()
  let next=0
  function before(y){
   while(next<vehicles.length&&vehicles[next].y<y){
    const i=next++,p=vehicles[i].occluder
    if(!p)continue
    const slot=motion[i]??={im:canvas(512,512)}
    props.push({...p,slot,im:slot.im,ctx:slot.im.getContext('2d')})
   }
  }
  for(const o of objects){
   if(vehicles.length)before(o.y)
   const {im,w,h,b,behind,parts}=sprite(o,sky?.season,true),half=w*o.k/2
   const body={im,object:o,base:o.type==='pond'?-Infinity:o.y,l:o.x-half,r:o.x+half,t:o.y-h*o.k,b:o.y+b*o.k}
   body.first=props.length
   if(behind)props.push(...behind)
   if(parts)for(const p of parts)if(p.back)props.push(decoration(o,p,t,sky,site))
   props.push(body)
   if(parts)for(const p of parts)if(!p.back)props.push(decoration(o,p,t,sky,site))
   body.end=props.length
   drawings.set(o,body)
   if(o.type==='mill'){
    const {angle,im}=sailPose(t,sky,o),x=o.x,y=o.y-207*o.k,r=162*o.k
    props.push({im,angle,x,y,object:o,base:o.y,l:x-r,r:x+r,t:y-r,b:y+r})
   }
  }
  before(Infinity)
 }
 // Draw the same ordered layers used by picking and occlusion. The mill
 // rotor goes over the lit room, so its visible pass stays in world.js.
 function draw(c,o){
  const {first,end}=drawings.get(o)
  for(let i=first;i<end;i++)drawLayer(c,props[i])
 }
 function objectAt(x,y,feet=-Infinity){
  for(let n=props.length-1;n>=0;n--){
   const p=props[n]
   if(p.base<=feet||x<p.l||x>=p.r||y<p.t||y>=p.b)continue
   if(p.part){
    if(hitsDecoration(p,x,y))return p.object
    continue
   }
   let u=x-p.l,v=y-p.t
   if(p.angle!==undefined){
    const cs=Math.cos(p.angle),sn=Math.sin(p.angle)
    u=p.r-p.x+(x-p.x)*cs+(y-p.y)*sn
    v=p.r-p.x+((y-p.y)*cs-(x-p.x)*sn)/(p.stretch||1)
    if(u<0||v<0||u>=p.r-p.l||v>=p.b-p.t)continue
   }
   const i=Math.floor(u*p.im.width/(p.r-p.l)),j=Math.floor(v*p.im.height/(p.b-p.t))
   if(p.drawMask){
    motionMask(p)
    if(p.ctx.getImageData(i,j,1,1).data[3]>=134)return p.object
    continue
   }
   const pixel=i+j*p.im.width
   if(silhouette(p.im).solid[pixel>>>5]&(1<<(pixel&31)))return p.object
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
  for(const p of front)drawLayer(buf,p,p.part?null:p.drawMask?motionMask(p):silhouette(p.im).mask)
  buf.restore()
  ctx.save();ctx.resetTransform()
  ctx.drawImage(tile,0,0,w,h,x0,y0,w,h)
  ctx.restore()
 }
 return {prepare,draw,paint,covered,objectAt}
}
