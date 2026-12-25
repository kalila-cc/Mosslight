import {pen,clamp} from '../render/pen.js'

const ink='#60402f', seam='#79513a', coat='#ffefd9', apron='#f5baa3'
const standingBody='M-14 -59 Q-18 -51 -19.5 -39 Q-21 -29 -23 -23.5 C-23 -16.2 23 -16.2 23 -23.5 Q21 -29 19.5 -39 Q18 -51 14 -59 Q0 -65 -14 -59Z'
const half=Math.PI/2

// Patterns are drawn flat in longitude (degrees) and height. Sample the
// curved seams once, so the whole pattern can be wrapped at any heading.
function pattern(...segments){
 const points=[segments[0]]
 for(const values of segments.slice(1)){
  const [x,y]=points.at(-1)
  const [a,b,u,v]=values.length===2?[(x+values[0])/2,(y+values[1])/2,...values]:values
  const n=Math.max(10,Math.ceil(Math.abs(u-x)/6))
  for(let i=1;i<=n;i++){
   const t=i/n,s=1-t
   points.push([x*s*s+2*t*s*a+u*t*t,y*s*s+2*t*s*b+v*t*t])
  }
 }
 return points.map(([deg,y])=>[deg*Math.PI/180,y])
}

const bib=pattern([-39,-47],[-44,-54,-65,-62],[-39,-62],[-25,-55,-21,-48],
 [21,-48],[25,-55,39,-62],[65,-62],[44,-54,39,-47],[48,-36,57,-18],
 [-57,-18],[-48,-36,-39,-47])
const pocket=pattern([-23,-38],[0,-38,23,-38.5],[26,-26.5,1,-26.5],[-25,-26.5,-23,-38])
const buttons=[-27,27].map(center=>Array.from({length:21},(_,i)=>{
 const a=i*Math.PI/10
 return [(center+6*Math.cos(a))*Math.PI/180,-44+1.9*Math.sin(a)]
}))
const straps=[-1,1].map(d=>pattern([d*31,-62],[d*28,-51,-d*22,-35],
 [-d*6,-35],[d*51,-49,d*60,-62],[d*31,-62]))
const belt=pattern([-90,-36.5],[90,-36.5],[90,-31.5],[-90,-31.5],[-90,-36.5])

// View the flared skirt slightly from above. The lower edge traces an
// ellipse, while shoulder rings have less depth than the hem.
function project(p,angle,y,move=false){
 const radius=23+.163*(y+18)-.006*Math.max(0,-y-40)**2
 const depth=Math.max(2,5.5+.18*(y+18))
 p[move?'moveTo':'lineTo'](radius*Math.sin(angle),y-depth*(1-Math.cos(angle)))
}

function patch(c,points,rotation,fill,stroke=seam,width=1.35,twist=0){
 const yaw=Math.atan2(Math.sin(rotation),Math.cos(rotation))
 if(Math.abs(yaw)>half*2-.001)return
 const shape=new Path2D(),outline=new Path2D()
 let visible=false
 const [lon0,start]=points.at(-1)
 const longitude=(lon,y)=>lon+yaw+twist*clamp((-y-36)/23)
 let angle0=longitude(lon0,start),y0=start
 for(const [lon,y] of points){
  const angle=longitude(lon,y)
  const inside=Math.abs(angle)<=half,prev=Math.abs(angle0)<=half
  // Intersect the seam with the visible half of the fabric before
  // projection. Close the fill along the silhouette without inking it.
  if(inside!==prev){
   const edge=Math.sign(inside?angle0:angle)*half
   const h=y0+(y-y0)*(edge-angle0)/(angle-angle0)
   project(shape,edge,h)
   project(outline,edge,h,inside)
  }
  if(inside){
   visible=true
   project(shape,angle,y)
   project(outline,angle,y)
  }else project(shape,Math.sign(angle)*half,y)
  angle0=angle
  y0=y
 }
 if(!visible)return
 shape.closePath()
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(outline)}
}

// The loose loops flare out from the back. Tangential distance and depth
// both affect each control point, so the bow still has volume in profile.
function ribbon(c,yaw,shift,knotOnly,colour=apron){
 const x=Math.sin(yaw),z=Math.cos(yaw)
 const {at,path,oval}=pen(c)
 const parts=[-1,1].sort((a,b)=>(b-a)*x)
 at(21*x,-36+2.15*z,()=>{
  const opacity=c.globalAlpha
  for(const d of parts){
   const depth=24*z-6*d*x
   if(!knotOnly&&depth<=-4)continue
   if(!knotOnly)c.globalAlpha=opacity*clamp((depth+4)/4)
   const pt=(u,v,h)=>[z*d*u+x*h,v+.08*(z*h-x*d*u)].join(' ')+' '
   path('M0 0 Q'+pt(3,5,2)+pt(8,6,6)+'L'+pt(6,9,2)+'Q'+pt(2,6,2)+'0 1Z',colour,seam,1.35)
   path('M0 0 C'+pt(9,-10,11)+pt(14,-5,11)+pt(10,0,7)+'Q'+pt(8,4,1)+pt(0,1,0)+'Z',colour,seam,1.35)
  }
  if(knotOnly||z>-.35){
   if(!knotOnly)c.globalAlpha=opacity*clamp((z+.35)/.35)
   oval(x,0,2.1,2.2,colour,ink,1.22)
  }
 },1,.04*shift)
}

const collarArc=Array.from({length:37},(_,i)=>{
 const angle=half*(i/18-1)
 return {u:Math.sin(angle),z:Math.cos(angle)}
})

// The visible half of the neckline is sampled in camera space. The low
// point and the fold belong to the centre front of the blouse, so both
// roll out of sight around the shoulder as the baker turns.
function neckline(c,neck,upper,id,outfit){
 const winter=outfit?.season==='winter'
 const {x,y,top,tilt}=neck
 const inner=new Path2D(),outer=new Path2D()
 const split=clamp(upper.front)**2
 const style=collars[id]
 const ring=collarArc.map(({u,z})=>{
  const facing=z*upper.front+u*upper.dx
  const front=Math.max(0,facing)
  const opening=front**2*(.6+2.8*z)
  const cut=clamp((front-.89)/.11)
  const drop=1.8+.4*z+front*(1+1.8*z)-3.7*cut*cut*split
  // A child's crew neck sits snugly under the jaw and higher at the nape.
  const h=id==='lang'
   ?y+.92*z+.48*opening-.65*(1-front)-.64*Math.max(0,-upper.front)
   :y+1.45*z+opening-.4*(1-front)
  const radius=winter?15.8:style?.radius??9.45
  const rim=winter?6.6+3.2*z-1.2*front:style?style.depth(facing,z,split,cut):drop
  const pull=id==='lang'?1.35*upper.dx:0
  return {x:x+7.05*u,y:h+.78*u*tilt,rimX:x+radius*u+pull,rimY:h+rim+1.04*u*tilt}
 })
 // Skin runs from a point behind the jaw to the inner edge of the
 // collar. The two sides flex around the head joint as the head nods.
 const l=ring[0],bend=top.y+(id==='lang'?-1:4)
 inner.moveTo(top.x-6.5,top.y-6)
 inner.quadraticCurveTo(top.x-5.8,bend,l.x,l.y)
 outer.moveTo(l.x,l.y)
 for(const p of ring){
  inner.lineTo(p.x,p.y)
  outer.lineTo(p.rimX,p.rimY)
 }
 inner.quadraticCurveTo(top.x+5.8,bend,top.x+6.5,top.y-6)
 inner.closePath()
 for(let i=ring.length-1;i>=0;i--)outer.lineTo(ring[i].x,ring[i].y)
 outer.closePath()
 c.fillStyle='#ffebd4';c.fill(inner)
 c.save();c.clip(inner)
 c.translate(top.x,top.y);c.rotate(tilt)
 pen(c).path('M-11 -7 H11 V3 Q0 6 -11 3Z','#f9d6b5',null)
 c.restore()
 c.lineWidth=1.56;c.strokeStyle=ink;c.stroke(inner)
 c.fillStyle=winter||outfit?.season==='autumn'?outfit.trim:style?.colour??'#fff8ea'
 c.fill(outer)
 if(winter){
  // Sample the ribs in garment space. They turn with the shoulders
  // and disappear over the sides of the cowl as the neck tilts.
  c.save();c.clip(outer)
  const ribs=new Path2D(),edge=new Path2D()
  for(const p of ring)edge.lineTo(p.rimX,p.rimY-2)
  for(let i=0;i<20;i++){
   const a=Math.PI*i/10,u=Math.sin(a)*upper.front+Math.cos(a)*upper.dx
   const z=Math.cos(a)*upper.front-Math.sin(a)*upper.dx
   if(z<=0)continue
   const index=(Math.asin(u)/Math.PI+.5)*(ring.length-1)
   const k=Math.min(ring.length-2,Math.floor(index)),mix=index-k
   const a0=ring[k],a1=ring[k+1]
   ribs.moveTo(x+10.5*u,a0.y+(a1.y-a0.y)*mix+.6)
   ribs.lineTo(x+14*u,a0.rimY+(a1.rimY-a0.rimY)*mix-3.5)
  }
  c.strokeStyle='#ffecd095';c.lineWidth=1.25;c.stroke(ribs)
  c.strokeStyle=milk;c.lineWidth=1.6;c.stroke(edge)
  c.restore()
 }
 c.strokeStyle=seam;c.lineWidth=1.32;c.stroke(outer)
}


const milk='#fff4df',coral='#eea087',sage='#c4c395'
const lapel={radius:14,colour:milk,depth:(f,z)=>2+z*(2.3+2.6*Math.max(0,f))}
const collars={
 xi:lapel,herbal:lapel,lens:lapel,master:lapel,keeper:lapel,netter:lapel,ranger:lapel,
 lang:{radius:10.1,colour:'#fff8ea',depth:(f,z)=>2.35+z*(.45+2.96*Math.max(0,f))},
 post:{radius:14,colour:milk,depth:(f,z,s,t)=>3+z*(4-4.7*s*t)},
 artist:{radius:15,colour:milk,depth:(f,z,s,t)=>3+z*(4.7-5.3*s*t*t)},
 fisher:{radius:15,colour:coral,depth:(f,z)=>3+z*(2+9*Math.max(0,-f)**4)},
 book:{radius:13,colour:'#ffedb6',depth:(f,z)=>2.8+z*(1+Math.max(0,f))}
}
const shortBib=pattern([-39,-47],[-44,-54,-65,-62],[-39,-62],[-25,-55,-21,-48],
 [21,-48],[25,-55,39,-62],[65,-62],[44,-54,39,-47],[47,-35,49,-23],
 [0,-22,-49,-23],[-47,-35,-39,-47])
const dungarees=pattern([-90,-36],[90,-36],[90,-15],[-90,-15],[-90,-36])
const bands=[-55,-47,-39,-31,-23].map(y=>pattern(
 [-90,y-2],[90,y-2],[90,y+2],[-90,y+2],[-90,y-2]))
const kerchief=[
 pattern([0,-52],[-31,-49,-21,-38],[3,-40,0,-52]),
 pattern([0,-52],[27,-50,21,-40],[2,-40,0,-52])
]
function dot(x,y,r){
 return Array.from({length:21},(_,i)=>{
  const a=Math.PI*i/10
  return [(x+r*3*Math.cos(a))*Math.PI/180,y+r*Math.sin(a)]
 })
}
const knot=dot(0,-51,2.7)
const paint=[
 [dot(18,-44,2.7),'#f6b59d'],[dot(-3,-37,3),'#ffce77'],
 [dot(-27,-30,3.1),'#b2cace'],[dot(33,-30,2.35),'#d5c98e']
]
const backPaint=[
 [dot(-31,-34,3),'#f5b6a1'],[dot(17,-28,3.2),'#b6cbcc'],[dot(32,-41,2.8),'#ffd580']
]
const placket=pattern([0,-60],[4,-34,0,-17])
const smallPocket=pattern([-61,-39],[-39,-38,-23,-38],[-21,-28,-42,-28],[-62,-28,-61,-39])
const brass=[-38,-30].map(y=>dot(-10,y,1.55))
// The two halves meet at the left shoulder and right hip. Re-centre the
// rear pattern so that neither end crosses the longitude wrap.
const frontBelt=pattern([-63,-62],[-27,-52,24,-37],[15,-34],[-46,-50,-85,-62],[-63,-62])
const backBelt=pattern([85,-62],[-4,-50,-80,-34],[-87,-37],[-20,-52,59,-62],[85,-62])

const cameraTies=[-1,1].map(d=>pattern([d*53,-62],[d*28,-48,d*16,-36],[d*26,-35],[d*42,-46,d*64,-62]))
const blossom=[-50,-17,13,41].map((x,i)=>dot(x,-24+i%2*2,1.25))
const pocketR=smallPocket.map(([x,y])=>[-x,y])
const pointCollar=pattern([-46,-61],[0,-48],[46,-61],[0,-63],[-46,-61])
const lower=pattern([-90,-28],[90,-28],[90,-18],[-90,-18])
function jacket(c,id,yaw,twist,style,cameraLift){
 const front=(p,f,s=seam,w=1.35)=>patch(c,p,yaw,f,s,w,twist)
 switch(id){
 case 'xi':
  patch(c,piping,0,milk,null)
  for(const b of blossom)front(b,milk,null)
  front(frontBelt,'#d99458',ink,1.32)
  patch(c,backBelt,yaw+165*Math.PI/180,'#d99458',ink,1.32,twist)
  break
 case 'keeper':
  front(placket,null)
  for(const b of brass)front(b,'#f1ce75',ink,1.16)
  for(const tail of kerchief)front(tail,style.trim,ink,1.24)
  front(pocketR,null)
  break
 case 'master':
  front(placket,null,ink)
  front(pointCollar,milk)
  for(const b of brass)front(b,'#ffd183',ink,1.09)
  for(const b of brass)front(b.map(([x,y])=>[-x,y]),'#ffd183',ink,1.09)
  front(knot,'#ce6d56')
  front(smallPocket,null)
  break
 case 'netter':
  patch(c,lower,0,'#655c4d')
  for(const s of cameraTies)front(s,'#d5ae72')
  for(const s of straps)patch(c,s,yaw+Math.PI,'#d5ae72',ink,1.1,twist)
  front(pocket,milk)
  front(knot,'#cf6d45')
  break
 case 'ranger':
  front(placket,null)
  for(const p of [smallPocket,pocketR])front(p,'#beb17c')
  front(frontBelt,'#b77648',ink,1.36)
  patch(c,backBelt,yaw+165*Math.PI/180,'#b77648',ink,1.4,twist)
  break
 case 'lens':
  front(placket,null)
  if(!cameraLift)for(const s of cameraTies)front(s,'#916246',ink,1.28)
  break
 case 'fisher':
  for(const band of bands)patch(c,band,0,milk,null)
  for(const tail of kerchief)front(tail,style?.season==='autumn'?style.trim:coral,ink,1.5)
  break
 case 'artist':
  for(const [p,f] of paint)front(p,f,null)
  for(const [p,f] of backPaint)patch(c,p,yaw+Math.PI,f,null,0,twist)
  break
 case 'post':
  front(placket,null)
  front(smallPocket,null)
  for(const b of brass)front(b,'#b77c48',ink,1.1)
  front(frontBelt,'#ecad70',ink,1.45)
  patch(c,backBelt,yaw+165*Math.PI/180,'#ecad70',ink,1.45,twist)
  break
 }
}

// A leather gusset separates the flap from the panel against the hip.
// Project the width, depth and sloping top separately, so the bag can
// turn edge-on without the clasp or the flap flipping onto its back.
function satchel(c,yaw,shift,behind,id){
 const woven=id==='xi',pack=id==='ranger'
 const hip=yaw+29*Math.PI/180,angle=hip-.09
 const x=Math.sin(angle),z=Math.cos(angle)
 const depth=Math.cos(hip)
 if(!behind&&depth<=0)return
 const {at,path,oval,line}=pen(c)
 at(23.9*Math.sin(hip),-32+3*depth,()=>{
  if(!behind)c.globalAlpha*=clamp(depth/.22)
  const w=11*Math.abs(z),g=4.1*Math.abs(x),r=w+g
  const sign=x<0?-1:1
  path('M'+(-r)+' -6 q0 -3 3 -3 h'+(2*r-6)+' q3 0 3 3 v13 q0 3 -3 3 h'+(6-2*r)+' q-3 0 -3 -3Z',woven?'#efc482':pack?'#956844':'#d28b57',ink,1.65)
  if(g>1)line('M'+(-sign*w)+' -6 v13','#ad7046',1.2)
  if(z<=0)return
  c.globalAlpha*=clamp(z*6)
  const edge=sign*(g-w)
  line('M'+edge+' -6 v14',seam,1.22)
  at(g*sign,0,()=>{
   if(woven){
    line('M-9 2 L10 2 M-8 6 L10 6 M-4 0 V8 M1 0 V9 M6 0 V8','#ad7349',1.13)
    path('M-10 -7 Q-10 -10 -5 -10 H8 Q11 -8 10 -5 Q8 .5 2 0 Q-8 1 -10 -7Z','#fedb95',ink,1.44)
    path('M-3 -1 Q-4 -5 -1 -5 Q1 -7 3 -4 Q6 -3 4 0 L2 2Z','#ffefcf',ink,1.13)
    return
   }
   path('M-10 -7 Q-11 -10 -7 -10 L6 -10 Q11 -10 10 -3 Q10 0 2 0 Q-7 2 -8 -2Z','#fac992',ink,1.6)
   oval(1,0,2.1,2.2,milk,ink,1.34)
  },z,0,1)
 },1,-.14*z+.044*shift,1)
}

// Project the lens cylinder separately from the leather body. In profile
// its front glass recedes while the brass rim stays visible.
export function camera(c,yaw,raised=0,t=0){
 const {at,path,oval,box,line}=pen(c)
 const x=Math.sin(yaw),z=Math.cos(yaw),r=11.4*Math.abs(z)+4.7*Math.abs(x)
 box(-r,-7,2*r,15,3,'#765747',ink,1.59)
 const w=Math.abs(z)
 at(x*3,-1,()=>{
  box(-7,-9,12,5,1.5,'#c4c4ae',ink,1.4)
  box(-11,-5,22,5,1.5,'#d9cfaa',ink,1.26)
  if(z<0){box(-7,-3,14,8,1.4,'#718589',ink,1.12);return}
  oval(7,-4,1.37,1.14,'#eed07f')
 },Math.max(.04,w),0,1)
 if(z<=-.03)return
 const width=Math.max(.23,w)
 at(4.5*x,1,()=>{
  oval(0,0,6*width+1.8*Math.abs(x),6.2,'#655146',ink,1.23)
  oval(3.1*x,0,5.5*width,5.7,'#cbd3bc',ink,1.3)
  oval(3.1*x,0,3.84*width,4,'#426076')
  oval(3.1*x-width,-1.2,width,1,'#fff4d8')
  if(raised>.85 && t%6.9<.13)line('M-6 -9 l-2 -5 M-3 -10 v-6 M0 -9 l2 -5','#fff6bd',1.5)
 })
}

// Longitudes on the shirt keep the gull centred on his chest as he turns.
const gull=pattern([-31,-48],[-23,-50,-8,-47],[0,-44],[12,-49,33,-48],
 [17,-46,8,-42],[13,-41],[5,-41,0,-40],[-11,-41],[-7,-42],[-19,-46,-31,-48])
const restingJersey='M-13 -59 Q-17.8 -50 -18.3 -35 Q-20 -32 -15 -32 Q-2 -30 16 -32 Q19 -32 18 -36 Q18 -49 13 -59 Q0 -64 -13 -59Z'
// Project the cuffs into shirt space, then cut both sleeves and the
// chest from one silhouette. No round cap or outline at the shoulder.
function raisedJersey(arms,root,roll,cold){
 const cs=Math.cos(roll),sn=Math.sin(roll)
 function side(d){
  const {elbow:e,shoulder:s,raglan:q}=arms.find(a=>a.d===d)
  if(!q)return {edge:d<0?'L-13 -59 Q-17.8 -50 -18.3 -35':'Q18 -49 13 -59 L9 -60',stripes:'',crease:''}
  const x=e.x-s.x,y=e.y-s.y,n=Math.max(.01,Math.hypot(x,y))
  const sx=(s.x-root.x)*cs+(s.y-root.y)*sn,sy=(s.y-root.y)*cs-(s.x-root.x)*sn
  const dx=(x*cs+y*sn)/n,dy=(y*cs-x*sn)/n
  const width=7.6-(cold?1.18:1.65)*q
  const length=n*(1-.275*q)-.5
  const at=(offset,across)=>[sx+dx*offset+d*dy*across,sy+dy*offset-d*dx*across]
  const outer=at(length,width),mid=at(length+1.4,0),inner=at(length,-width)
  inner[0]=d*Math.max(18,d*inner[0])
  // The ribbon ends on the short underarm seam as it folds against
  // the chest. A fixed-width stripe would travel onto the gull.
  const ax=16.7*d-inner[0],ay=-46-inner[1],span=Math.max(5.25,Math.hypot(ax,ay))
  const stripes=[4.8,2.05].map(t=>{
   const r=length-t,end=[inner[0]+ax*t/span,inner[1]+ay*t/span]
   return `M${at(r,width+.75)} Q${at(r+1.2,0)} ${end}`
  }).join(' ')
  // Unfold the crease as the hand moves away from the side seam.
  const f=1-clamp(q/.58),cx=17+8*f,cy=-59.5-2.8*f
  const crease=f>0?`M${16.7*d} -46 q${-.9*f*d} ${-7*f} ${-3.7*f*f*d} ${-13*f}`:''
  const edge=d<0
   ?`Q${-cx} ${cy} ${outer} Q${mid} ${inner} L-16.7 -46 Q-18 -41 -18.3 -35`
   :`Q18 -41 16.7 -46 L${inner} Q${mid} ${outer} Q${cx} ${cy} 9 -60`
  return {edge,stripes,crease}
 }
 const l=side(-1),r=side(1)
 const path=`M-9 -60 ${l.edge} Q-20 -32 -15 -32 Q-2 -30 16 -32 Q19 -32 18 -36 ${r.edge} Q0 -63 -9 -60Z`
 return {path,stripes:l.stripes+' '+r.stripes,crease:l.crease+r.crease}
}

const piping=pattern([-90,-23],[90,-23],[90,-21],[-90,-21],[-90,-23])
const fleece=pattern([-90,-23],[90,-23],[90,-16],[-90,-16],[-90,-23])
const aprons={baker:apron,farmer:sage,gardener:milk}
export function uniform(c,{view,upper,neck,arms,root,roll,shift=0,id='baker',style,reclining,cameraLift=0,seated=0},knotOnly=false){
 // The coat bunches over bent knees. Lift the hem with the thighs
 // while the straps and collar stay attached to the turning chest.
 const rise=seated*8.35
 const body=seated?`M-14 -59 Q-18 -51 -19.5 -39 Q-21 -35 -23 ${-23.5-rise} C-23 ${-16.2-rise} 23 ${-16.2-rise} 23 ${-23.5-rise} Q21 -35 19.5 -39 Q18 -51 14 -59 Q0 -65 -14 -59Z`:standingBody
 const yaw=view.yaw,rear=yaw+Math.PI
 const fabric=style?.apron??aprons[id]
 const accessory=()=>{
  if(reclining)return
  if(id==='post'||id==='xi'||id==='ranger')satchel(c,yaw,shift,knotOnly,id)
  if(id==='lens'&&!cameraLift&&knotOnly===(view.front<=0)){
   pen(c).at(21*view.dx,-37+3*view.front+.45*shift,()=>camera(c,yaw),1,.052*shift)
  }
  if(fabric&&id!=='farmer')ribbon(c,rear,shift,knotOnly,fabric)
 }
 if(knotOnly)return accessory()
 const {path}=pen(c)
 if(id==='lang'){
  const {line}=pen(c)
  const raised=arms?.some(a=>a.raglan)?raisedJersey(arms,root,roll,style.season==='winter'||style.season==='autumn'):null
  const jersey=raised?.path||restingJersey
  path(jersey,style.coat,null)
  c.save();c.clip(new Path2D(jersey))
  path('M-19 -41 Q-10 -35 20 -37 L20 -28 H-20Z','#a953381d',null)
  if(style.season==='winter'){
   path('M-20 -35 Q0 -33 20 -35 V-29 H-20Z',style.trim,null)
   line('M-18 -47 Q0 -44 18 -47 M-18 -40 Q0 -37 18 -40','#ba653947',1.05)
  }
  if(raised){
   line(raised.stripes,'#fff4d9',1.55)
   if(raised.crease)line(raised.crease,ink,1.83)
  }
  patch(c,gull,yaw,'#fff9e0',null,0,upper.twist)
  c.restore()
  path(jersey,null,ink,1.83)
  neckline(c,neck,upper,id,style)
  return
 }
 path(body,style?.coat??coat,null)
 c.save()
 c.clip(new Path2D(body))
 if(fabric){
  for(const strap of straps)patch(c,strap,rear,fabric,seam,1.35,upper.twist)
  patch(c,id==='farmer'?dungarees:belt,0,fabric)
  patch(c,id==='gardener'?shortBib:bib,yaw,fabric,ink,1.72,upper.twist)
  if(id!=='gardener')for(const button of buttons)patch(c,button,yaw,id==='farmer'?'#e8c37f':milk,ink,1.15,upper.twist)
  patch(c,pocket,yaw,null)
 }else jacket(c,id,yaw,upper.twist,style,cameraLift)
 if(style?.season==='autumn')patch(c,piping,0,style.trim,null)
 if(style?.season==='winter')patch(c,fleece,0,style.cuff,seam,1.1)
 path('M-26 -26 Q-2 -17 25 -25 V-14 H-26Z','rgba(159,93,48,.08)',null)
 c.restore()
 path(body,null,ink,1.72)
 neckline(c,neck,upper,id,style)
 if(id==='fisher')patch(c,knot,yaw,style?.season==='autumn'?style.trim:coral,ink,1.32,upper.twist)
 accessory()
}
