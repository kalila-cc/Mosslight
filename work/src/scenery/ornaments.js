import {canvas} from '../render/pen.js'
import {breeze} from './breeze.js'

// The same artist-specified tie point is used for the stills in the
// printed map. A hanging detail can belong behind a sill or a canopy.
export function printed(still){
 if(still.print)return still.print
 const {im:base,w,h,b,season,parts}=still,im=canvas(base.width,base.height)
 const c=im.getContext('2d',{willReadFrequently:true})
 c.scale(im.width/w,im.height/(h+b));c.translate(w/2,h)
 function layer(back){
  for(const p of parts)if(p.back===back){
   c.save();c.translate(p.x,p.y)
   p.draw(c,breeze(0,{season},p.x,p.y),{season})
   c.restore()
  }
 }
 layer(true)
 c.drawImage(base,-w/2,-h,w,h+b)
 layer(false)
 return still.print={im,w,h,b,season}
}

// Paint small moving contours directly in the scene and in the foreground
// mask. Only sample a pixel if the pointer or a light reaches their bounds.
export function decoration(o,part,t,sky={},site){
 const {k}=o,x=o.x+part.x*k,y=o.y+part.y*k
 const [l,top,r,b]=part.box
 return {object:o,part,air:breeze(t,sky,x,y),sky,site,x,y,
  base:o.y,l:x+l*k,t:y+top*k,r:x+r*k,b:y+b*k}
}
export function drawDecoration(c,p){
 c.save()
 c.translate(p.x,p.y);c.scale(p.object.k,p.object.k)
 p.part.draw(c,p.air,p.sky,p.object,p.site)
 c.restore()
}

let probe
export function hitsDecoration(p,x,y){
 if(!probe)probe=canvas(3,3).getContext('2d',{willReadFrequently:true})
 const scale=1.75/p.object.k
 probe.resetTransform()
 probe.clearRect(0,0,3,3)
 probe.setTransform(scale,0,0,scale,1.5-x*scale,1.5-y*scale)
 drawDecoration(probe,p)
 return probe.getImageData(1,1,1,1).data[3]>=134
}
