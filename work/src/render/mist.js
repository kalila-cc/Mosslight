import {canvas,clamp,random,tau} from './pen.js'

// A few translucent washes with broken, tapering edges. Blur only the
// individual brush marks once, never the live scene or its inhabitants.
const marks=[]
const W=640,H=200,resolution=.75
function wash(id){
 if(marks[id])return marks[id]
 const el=canvas(W*resolution,H*resolution),c=el.getContext('2d',{willReadFrequently:true})
 c.scale(resolution,resolution)
 const r=random(15719+id*13141)
 function stroke(x,y,w,h,colour,soft,roll){
  const n=47,peaks=[]
  for(let i=0;i<5;i++)peaks.push([.12+.76*r(),.043+r()*.11,.36+r()*.73])
  const phase=tau*r(),phase2=tau*r(),top=[],base=[]
  for(let i=0;i<=n;i++){
   const u=i/n,px=x+w*(u-.5),amount=Math.sin(Math.PI*u)
   const py=y+roll*(u-.5)+h*(.225*Math.sin(u*9+phase)+.08*Math.sin(u*17+phase2))
   let height=.22
   for(const [offset,spread,k] of peaks)height+=k*Math.exp(-(((u-offset)/spread)**2))
   top.push([px,py-h*amount*(Math.min(1.96,height)+.115*r())])
   base.push([px,py+h*amount*(.51+.11*Math.sin(i*.47)+.1*r())])
  }
  const p=new Path2D()
  p.moveTo(...top[0])
  for(const pts of [top,base.reverse()]){
   for(let i=1;i<n;i++)p.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
   p.lineTo(...pts[n])
  }
  const fade=c.createLinearGradient(x-w*.5,0,x+w*.5,0)
  fade.addColorStop(0,colour+'00');fade.addColorStop(.24,colour+'da')
  fade.addColorStop(.57,colour+'ff');fade.addColorStop(.9,colour+'89');fade.addColorStop(1,colour+'00')
  c.filter=soft?'blur('+soft*resolution+'px)':'none'
  c.fillStyle=fade;c.fill(p)
 }
 const tilt=r()*38-19
 c.globalAlpha=.48;stroke(320,126,554,32,'#89b8c8',9,tilt)
 c.globalAlpha=.55;stroke(316,110,578,42,'#fffcf3',10,tilt)
 c.globalAlpha=.39;stroke(320,106,522,24,'#fffff6',4.5,tilt)
 c.globalAlpha=.35;stroke(270+106*r(),100,370+87*r(),14,'#fffffc',1.2,tilt)
 const bank=[
  'M54 120 Q69 109 141 108 C204 106 175 93 246 88 C280 86 274 64 306 61 Q335 58 340 75 C358 66 380 74 378 87 C396 81 401 105 448 101 Q536 93 592 109',
  'M42 115 C147 111 121 95 190 96 Q229 96 252 71 C267 55 302 56 315 81 Q339 70 354 87 C366 97 391 69 410 85 S460 102 507 99 Q540 99 572 103',
  'M77 112 C120 93 201 110 213 91 C223 78 236 75 250 81 C266 65 296 60 301 82 Q309 79 319 87 C351 108 363 77 401 85 Q414 86 426 95 C455 110 504 103 604 115',
  'M36 112 C145 99 218 121 253 96 C278 78 284 90 293 81 C312 56 341 79 340 81 Q370 74 391 94 C406 108 466 96 496 108 Q528 110 580 103',
  'M65 116 C160 121 154 98 232 102 C284 105 258 73 302 85 C330 88 333 53 373 66 Q391 72 397 89 C420 77 445 104 487 103 Q544 103 604 111',
  'M49 113 Q81 104 150 105 C203 109 182 84 234 90 C259 92 276 56 309 65 Q323 68 332 80 C356 78 364 105 424 99 Q500 99 578 113'
 ][id]
 const soft=c.createLinearGradient(48,0,575,0)
 ;['#fffdf600','#fffef8a9','#fffffaef','#fffef8a9','#fffdf600'].forEach((col,i)=>soft.addColorStop(i/4,col))
 c.globalAlpha=.64;c.filter='blur(1.6px)'
 c.fillStyle=soft
 c.fill(new Path2D(bank+' Q496 104 346 124 C224 138 150 109 32 121Z'))
 c.globalAlpha=.84;c.filter='blur(.4px)'
 c.lineWidth=3.4;c.lineCap='round';c.strokeStyle=soft;c.setLineDash([21,17,43,7,5,11,23,0,36,6])
 c.stroke(new Path2D(bank))
 for(let i=0;i<4;i++){
  const x=135+350*r(),y=i%2===0?122+14*r():85+12*r()
  c.globalAlpha=.51+.26*r()
  stroke(x,y,112+136*r(),1.9+r()*4,'#fffff9',.52+r(),(r()-.5)*13)
 }
 // A narrow cool underside separates the bank from winter snow.
 c.globalAlpha=.34;stroke(305+52*r(),135,342+88*r(),5,'#96bfcc',2.4,tilt*.65)
 const edge=c.createLinearGradient(0,0,0,H)
 edge.addColorStop(0,'#0000');edge.addColorStop(.12,'#000')
 edge.addColorStop(.88,'#000');edge.addColorStop(1,'#0000')
 c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='destination-in'
 c.fillStyle=edge;c.fillRect(0,0,W,H)
 return marks[id]=el
}

const smooth=x=>(x=clamp(x),x*x*(3-2*x))
// Each row drifts in world coordinates. Walk the cells that are actually
// visible, including the tails of banks whose centres are off screen.
// Neighbouring scales cross-fade without moving any of their anchors.
export function mistBanks(t,{left,top,right,bottom},region){
 const banks=[]
 const span=Math.max(right-left,(bottom-top)*1.55)
 const scale=clamp(Math.log2(span/1560),-1.6,2)
 const salt=region==='isle'?1747:region==='valley'?3874:715
 for(let level=Math.floor(scale)-1;level<=Math.ceil(scale)+1;level++){
  const strength=smooth(1-Math.abs(level-scale)/1.36)
  if(strength<.001)continue
  const unit=2**level,dx=770*unit,dy=272*unit
  for(let j=Math.floor(top/dy)-1;j<=Math.floor(bottom/dy)+1;j++){
   const key=Math.imul(j,73856093)^Math.imul(level+7,19349663)^salt
   const breeze=random(key)
   const drift=dx*breeze()+t*(11+6*breeze())*Math.sqrt(unit)
   for(let i=Math.floor((left-drift)/dx)-1;i<=Math.floor((right-drift)/dx)+1;i++){
    const r=random(key^Math.imul(i,83492791))
    const phase=tau*r()+t*(.24+r()*.13)
    const x=drift+(i+.14+.72*r()+.018*Math.sin(phase*.82))*dx
    // Keep depth fixed as the mist rises, so it can't pop through a tree.
    const depth=(j+.09+.82*r())*dy,y=depth+.071*Math.sin(phase)*dy
    const w=(.51+.58*r())*dx,h=(.62+.58*r())*dy
    if(x+.7*w<left||x-.7*w>right||y+.63*h<top||y-.63*h>bottom)continue
    const opacity=strength*(.71+.29*r())*(.86+.14*Math.sin(phase*1.27))
    banks.push({x,y,depth,w,h,opacity,phase,id:Math.floor(r()*6)})
   }
  }
 }
 return banks.sort((a,b)=>a.depth-b.depth)
}

// The denser core sits among the scenery. A thinner strand slips past
// it in the lamplight. Both are below the cast, bubbles and weather UI.
export function groundMist(c,b){
 c.save()
 c.globalAlpha*=b.opacity
 c.drawImage(wash(b.id),b.x-b.w/2,b.y-b.h/2,b.w,b.h)
 c.restore()
}
export function airMist(c,banks,sky){
 const light=sky.daylight,alpha=c.globalAlpha*(.39+.17*light)
 c.save()
 for(const {x,y,w,h,phase,opacity,id} of banks){
  const width=w*(.92+.16*Math.sin(phase*.74)),height=h*(.75+.21*Math.cos(phase))
  const cx=x+w*.14*Math.sin(phase*.87),cy=y+h*(.054+.093*Math.cos(phase*.73))
  c.globalAlpha=opacity*alpha
  c.drawImage(wash((id+2)%6),cx-width/2,cy-height/2,width,height)
 }
 c.restore()
}
