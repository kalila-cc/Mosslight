import {clamp} from './pen.js'
import {landscape} from '../regions/geography.js'
import {coastWidth} from '../simulation/coast.js'
import {east as farmWidth} from '../simulation/east.js'

export const framing={
 isle:{cx:2004,cy:1460,w:4400,h:3330},
 valley:{cx:2490,cy:1320,w:5260,h:3270}
}

// At 40% fit the region, with a limited bleed on either axis. Ease
// back to the usual screen scale for ordinary walking distances.
export function viewScale(id,lens,scale,width,height){
 const u=clamp((.55-lens)/.15),frame=framing[id]
 const fit=frame?Math.max(width/(frame.w*1.22),height/(frame.h*1.07),Math.min(width/frame.w,height/frame.h)):
  Math.max(width/(5620+coastWidth),height/3450,Math.min(width/(5030+coastWidth),height/2250))
 return scale*lens+(fit-.4*scale)*u*u*(3-2*u)
}

export function containView(id,p,rx,ry){
 const box=landscape[id]
 if(!box)return p
 p.x=clamp(p.x,box.left+rx,box.right-rx)
 p.y=clamp(p.y,box.top+ry,box.bottom-ry)
 return p
}

// At panorama distances the visible centre can be a long way from the
// tracked resident. Use that same shore framing on both ends of a crossing.
export function followFrame(id,x,y,scale,zoom,width,height){
 const rx=width/(2*zoom),ry=height/(2*zoom),frame=framing[id]
 const east=farmWidth+coastWidth
 const pull=clamp((.79-zoom/scale)/.37),blend=pull*pull*(3-2*pull)
 const cx=frame?frame.cx:1780+east/2,cy=frame?frame.cy:1270
 const bx=frame?Math.max(115,frame.w/2-rx):Math.max(50,1830+east/2-rx)
 const by=frame?Math.max(72,frame.h/2-ry):Math.max(45,1210-ry)
 return containView(id,{x:x+blend*(clamp(x,cx-bx,cx+bx)-x),y:y+blend*(clamp(y,cy-by,cy+by)-y)},rx,ry)
}

// Interpolate the subject's screen offset as the lens changes. Interpolating
// only the centre in world units can push a distant boat out of view first.
export function ferryFrame(shore,x,y,wide,close,take){
 const zoom=wide+(close-wide)*take,k=wide*(1-take)/zoom
 return {x:x+(shore.x-x)*k,y:y+(shore.y-y)*k,zoom}
}

// Decide once from the last visible rectangle, in world coordinates.
// A subject touching the edge of the screen also warrants just a pan.
export function switchShot(view,goal,lens){
 const x=(view.left+view.right)/2,y=(view.top+view.bottom)/2
 const dx=Math.abs(x-goal.x),dy=Math.abs(y-goal.y)
 const offX=Math.max(0,view.left-goal.rx-goal.x,goal.x-(view.right+goal.rx))
 const offY=Math.max(0,view.top-goal.ry-goal.y,goal.y-(view.bottom+goal.ry))
 const beyond=Math.hypot(offX,offY)
 return {x,y,lens,elapsed:0,duration:.37+Math.min(1.07,Math.hypot(dx,dy)/1550),
  pull:Math.min(.34,beyond/4060)}
}

// Use one monotone segment per direction. Leaving a temporary preview
// can already cover the whole change of scale, in which case a second
// zoom would be distracting. Make the last sample exactly the target.
export function shotLens(shot,to,u){
 const from=shot.lens
 const blend=(a,b,t)=>t>=1?b:a+(b-a)*t*t*(3-2*t)
 const wide=Math.max(.4,Math.max(from,to)*(1-shot.pull))
 if(wide>=Math.min(from,to))return blend(from,to,u)
 return u<.5?blend(from,wide,u*2):blend(wide,to,u*2-1)
}
