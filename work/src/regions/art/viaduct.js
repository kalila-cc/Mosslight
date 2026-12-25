import {canvas,pen,random} from '../../render/pen.js'
import {distanceAt,trackFrame,projectRail,halfGauge} from '../track.js'
import {stoneBridge} from './stoneBridge.js'
import {ink,shade,snow} from './brush.js'

const xy=p=>p.x+' '+p.y
const poly=points=>'M'+points.map(xy).join('L')+'Z'
function ribbon(c,frames,left,right,up,fill,outline=null,width=1.9,lower=up){
 const poly=new Path2D()
 for(const f of frames){
  const p=projectRail(f,0,left,up)
  poly.lineTo(p.x,p.y)
 }
 for(let j=frames.length-1;j>=0;j--){
  const p=projectRail(frames[j],0,right,lower)
  poly.lineTo(p.x,p.y)
 }
 poly.closePath()
 c.fillStyle=fill;c.fill(poly)
 if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(poly)}
}
function sleeper(g,s,town,winter){
 const {line,path,oval}=g
 const f=trackFrame(s,town)
 const r=random(Math.imul(Math.round(s),17881)^0x87156)
 const end1=-62-r()*5,end2=62+r()*5
 const w=6.3+r()*.9
 const rect=[[-w,end1+1.3],[w,end1],[w+.73,end2-1],[-w+.33,end2]]
 const lift=(p,h)=>projectRail(f,p[0],p[1],h)
 const ends=rect.map(p=>lift(p,-3.8))
 const base=rect.map(p=>lift(p,-7.4))
 path(poly([ends[0],ends[1],ends[2],ends[3],base[3],base[2],base[1],base[0]]),'#927250',ink,1.3)
 path(poly(ends),r()>.42?'#c99568':'#d5a978','#71543e',1.57)
 const stroke=(x,y,l,color,b)=>line('M'+xy(lift([x,y],-3.7))+'L'+xy(lift([x-.3,y+l],-3.7)),color,b)
 stroke(-3.3,-25,21+19*r(),'#f9d095',1.44)
 stroke(2.5,27,-14-27*r(),'#99714c',1.34)
 for(const d of [-1,1]){
  const p=projectRail(f,-.25,d*(halfGauge+12),-3)
  oval(p.x,p.y,1.65*p.k,1.3*p.k,'#6f533d')
  if(winter&&(r()<.63))stroke(-1,d*56,d*8,snow,4.4)
 }
}

function frameRun(start,end,town){
 const frames=[]
 for(let s=start;s<end;s+=8)frames.push(trackFrame(s,town))
 frames.push(trackFrame(end,town))
 return frames
}
// Only the train and the water behind the arches move. Keep the inked
// bridge on one transparent surface with a small margin for a walking
// camera. Changing map, snow cover or drawing scale invalidates it.
let bed
export function rails(c,view,town,season){
 const left=Math.max(-4140,view.left),right=Math.min(town?4380:3150,view.right)
 const top=Math.max(town?-1490:1926,view.top)
 const bottom=Math.min(town?-284:3670,view.bottom)
 if(left>=right||top>=bottom)return
 const winter=season==='winter',scale=c.getTransform().a
 // Bound retained pixels on large displays and oversample the thin rail
 // highlights at normal desktop size. Never create a strip per zoom step.
 const limit=Math.min(7500/(right-left),Math.sqrt(7700000/((right-left)*(bottom-top))))
 const density=Math.min(Math.max(.75,Math.ceil(scale*6)/4),limit)
 const covers=bed&&left>=bed.x&&top>=bed.y&&right<=bed.right&&bottom<=bed.bottom
 if(!covers||town!==bed.town||winter!==bed.winter||
    density>bed.density*1.24||density<bed.density*.69){
  const x=Math.floor(left*density-224)/density,y=Math.floor(top*density-113)/density
  const w=Math.ceil((right-x)*density)+224,h=Math.ceil((bottom-y)*density)+113
  const image=bed?.image||canvas(w,h)
  if(image.width!==w)image.width=w
  if(image.height!==h)image.height=h
  const ctx=image.getContext('2d')
  ctx.resetTransform();ctx.clearRect(0,0,w,h)
  ctx.setTransform(density,0,0,density,-x*density,-y*density)
  bed={image,x,y,w:w/density,h:h/density,right:x+w/density,bottom:y+h/density,density,town,winter}
  drawRails(ctx,{left:x,right:bed.right},town,season)
 }
 c.drawImage(bed.image,bed.x,bed.y,bed.w,bed.h)
}
function drawRails(c,view,town,season){
 const {left,right}=view
 const a=Math.floor(distanceAt(left-210,town)/264)*264
 const b=Math.min(distanceAt(town?4270:2920,town),Math.ceil(distanceAt(right+210,town)/264)*264)
 if(a>=b)return
 const g=pen(c),winter=season==='winter'
 const run=frameRun(a,b,town)
 ribbon(c,run,76,76,-8,'#ae8764','#77553e',1.83,-15)
 if(!town)stoneBridge(c,season,view)
 ribbon(c,run,-76,76,-8,winter?'#d4cdc2':'#cfad8c','#8c6a50',2.35)
 ribbon(c,run,-57,57,-8,winter?'#c6b9a8':'#c59e78')
 if(winter)for(const d of [-1,1])ribbon(c,run,67*d,75*d,-7,snow)
 for(let s=Math.ceil(a/30)*30;s<b;s+=30)sleeper(g,s,town,winter)
 for(const side of [-halfGauge,halfGauge]){
  ribbon(c,run,side-4.6,side+5.4,-2.8,'#7f6051','#59463a',2.25)
  ribbon(c,run,side-4,side+4,0,'#94847a','#59463a',1.55)
  ribbon(c,run,side-3.5,side-.52,.32,'#efe7cf')
 }
 if(!town&&left>1290||town&&(left>2820||right<1470))return
 platform(g,town,winter)
}

// Project the four corners once in the same ground plane as the sleepers.
// Top, facing stones and the exposed end share their edges; only height
// changes at a vertical corner.
function platform({c,path,line,oval},town,winter){
 const frame=trackFrame(distanceAt(town?2171:730,town),town)
 const half=town?538:558,back=town?131:-293,front=town?288:-61
 const point=(u,v,h=21)=>projectRail(frame,u,v,h)
 const A=point(-half,back),B=point(half,back),C=point(half,front),D=point(-half,front)
 const L=point(-half,front,0),R=point(half,front,0)
 const joint=(a,b,colour,w)=>line('M'+xy(a)+'L'+xy(b),colour,w)
 const r=random(5273),light=winter?'#fff9ea':'#fff0c9'
 c.save()
 c.lineJoin='round';c.lineCap='round'
 path(poly([L,R,point(half-4,front+12,0),point(-half+5,front+12,0)]),'#73563f24',null)
 if(B.x>C.x)path(poly([B,point(half,back,0),R,C]),'#ae8869',ink,1.9)
 if(A.x<D.x)path(poly([A,point(-half,back,0),L,D]),'#ae8869',ink,1.9)
 path(poly([D,C,R,L]),winter?'#bcab99':'#c8a685',ink,2.05)
 path(poly([D,C,point(half,front,16),point(-half,front,16)]),'#7e543534',null)
 path(poly([A,B,C,D]),winter?'#e4ddd1':'#e8d1aa',shade,2.1)
 const count=21
 for(let j=1;j<count;j++){
  const u=half*(2*j/count-1)+r()*5-2.5
  const seam=point(u,front)
  joint(point(u,back),seam,'#a27e583e',1.38)
  if(j%2){
   joint(seam,point(u,front,1),'#76543f70',1.45)
   joint(point(u+1.8,front,17),point(u+1.8,front,2),'#fff0c36e',1.18)
  }
  const speck=point(u+7+r()*19,back+43+r()*63)
  oval(speck.x,speck.y,1.4+r()*2,.55+r()*.42,'#97653742')
 }
 const edge=town?back:front,side=town?1:-1
 const along=(z,colour,w,inset=1.5)=>joint(point(inset-half,z),point(half-inset,z),colour,w)
 along(edge+side*47,'#92725261',1.42)
 along(edge+side*50,light,1.25)
 along(front-4,light,2.58,3)
 c.setLineDash([21,14])
 along(edge+side*23,'#fff5ba',6.7,14)
 c.restore()
}
