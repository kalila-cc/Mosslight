import {thresholds} from './roads.js'
import {clamp,hash,random,tau,pen} from '../render/pen.js'
import {measure} from '../render/measure.js'

const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
// One pressure profile per continuous stroke. A run-out is a distance
// along the curve, so it stays in the same place across tile boundaries.
export function trailSamples(curves){
 const dots=[]
 for(const [width,d,from=0,to=0] of curves){
  const curve=measure(d),len=curve.getTotalLength()
  const roll=random(hash(d)),a=roll()*tau,b=roll()*tau
  const n=Math.ceil(len/Math.min(11,width*.155))
  for(let j=0;j<=n;j++){
   const s=j*len/n
   const p=curve.getPointAtLength(s),q=curve.getPointAtLength(Math.min(len,s+3))
   const angle=j===n?dots.at(-1)[5]:Math.atan2(q.y-p.y,q.x-p.x)
   const pressure=1+.072*Math.cos(s*.019+a)+.088*Math.sin(s*.009+b)+.041*Math.sin(s*.047+b)
   const drift=width*(.032*Math.sin(s*.033+b)+.024*Math.cos(s*.06+a))
   const x=p.x-Math.sin(angle)*drift,y=p.y+Math.cos(angle)*drift
   const u=Math.min(from?s/from:1,to?(len-s)/to:1,1)
   const taper=ease(u),alpha=u<1?(.08+.92*ease(u*1.18)):1
   const radius=(width*.5*pressure+roll()*2)*(.12+.88*Math.pow(taper,.62))
   dots.push([x,y,radius,false,alpha,angle])
  }
 }
 return dots
}

// Merge the whole lane network at each pigment depth. Keeping the dry
// strokes translucent lets the surrounding sand or meadow show through.
export function paintRoads(c,dots,layers){
 const groups=Array.from({length:9},()=>[])
 for(const p of dots)groups[Math.round((p[4]??1)*8)].push(p)
 c.save()
 for(const [edge,color] of layers){
  c.fillStyle=color
  for(const [k,group] of groups.entries()){
   if(!group.length)continue
   const opacity=k/8
   c.globalAlpha=opacity===1?1:opacity**(edge>=0?3:2)*.8
   c.beginPath()
   for(const [x,y,r] of group){
    const size=r+edge*opacity
    if(size<1.25)continue
    c.moveTo(x+size,y);c.arc(x,y,size,0,tau)
   }
   c.fill()
  }
 }
 c.restore()
}
// The last few loose stones outlast the track itself. Keep this texture
// tied to ground coordinates so a cache refresh never moves a footprint.
export function scatter(c,dots){
 c.save()
 for(const [x,y,rad,,alpha,angle] of dots){
  if(alpha===undefined||alpha>=1)continue
  const r=random(hash([Math.round(x),Math.round(y)]))
  for(let j=0;j<(alpha>.37?3:2);j++){
   const w=r()*5.7+1,a=x+(r()-.5)*(rad*2+35),b=y+(r()-.5)*(rad*2+21)
   c.beginPath()
   c.ellipse(a,b,w,.4*w+.7,angle*.28+r()*.43,0,tau)
   c.fillStyle=r()<.52?'#c5956057':'#fff7dcac';c.fill()
  }
 }
 c.restore()
}

// Small, uneven flagstones spread out under each step. Keeping a patch
// of packed soil between the stones makes the path meet the sill squarely.
export function approaches(c,key,left,top,size,season){
 const {at,path,line,oval}=pen(c)
 const snow=season==='winter'
 for(const [x,y,w,loose] of thresholds[key]){
  if(x+62<left||x-62>left+size||y+98<top||y-8>top+size)continue
  const r=random(hash(x+' '+y))
  at(x,y,()=>{
   if(!loose){
    path('M-35 -2Q-39 10 -31 16C-25 25 -35 43 -19 47Q-6 52 19 45C29 42 28 29 34 18Q40 8 32 -3Z',snow?'#eee5d6':'#f3e5c6',null)
    line('M-35 0Q-39 10 -31 16M34 18Q40 8 34 1',snow?'#fdfaf1':'#ae936750',2)
   }
   const count=loose?5:4
   for(let j=0;j<count;j++){
    const a=(loose?10:15)+r()*6-j*1.32
    const dx=(j%2?1:-1)*(5+r()*10)
    const dy=(loose?14:10)+j*(loose?12:9)+(r()-.5)*4
    at(dx,dy,()=>{
     const d='M-16 1Q-17 -4 -9 -6C3 -8 12 -7 15 -3Q20 5 6 6Q-13 9 -16 1Z'
     path(d,snow?'#ece7db':r()<.5?'#e7d4b1':'#f9eed4',snow?'#b1afa382':'#ad895878',1.14)
     line('M-13 -2Q-9 -5 1 -5',snow?'#fffefa':'#fff8dd',1.74)
     line('M-9 6Q-1 8 10 5','#a689653c',1.6)
    },a/16,(r()-.5)*.32,.72+r()*.33)
   }
   for(let i=0;i<4;i++)oval((i%2?1:-1)*(19+r()*13),11+r()*36,1+r()*2,1.36,snow?'#fffdfa':'#ad864d5e')
  },w)
 }
}
