import {clamp,hash,tau} from '../render/pen.js'

// Length along the spine, half track, stride, standing height, head reach,
// leg thickness. Lengths are in the drawing's local units, before actor scale.
const builds={
 cat:[19,12.1,34,1,23,6.5],tux:[19,12,35,.99,23,6.3],snow:[18,12.5,34,1.04,21.5,7.3],
 dog:[18.7,12.1,36,.99,21,6.9],pup:[18.5,12,35,1,22,6.9],fox:[21,11,37,1.02,24,6.2],
 bear:[17,14,37,1.08,18,8.4],raccoon:[18,12.7,35,.97,20,6.8],
 mouse:[14,10,25,.89,17,5.6],squirrel:[15.5,10.4,31,.92,18.5,6],
 bun:[14,11.6,36,1,16.5,6.7],
 otter:[20,12,33,.92,21.7,6.6],tabby:[19,12,35,.98,23,6.4],panda:[19.1,12.8,34,1.01,21.5,7.6],
 ferret:[21,10.3,34,.88,24,5.6],fawn:[20.3,10.5,39,1.16,24,5.4],cub:[16.8,13.8,35,1.05,18,8.15],
 collie:[20.2,12.6,37,1.09,22.5,7.1]
}
export const animalScale={cat:1.065,dog:1.085,bun:.905,squirrel:.92,fox:1,duck:.81,mouse:.75,bear:1.18,raccoon:1.02,snow:1.055,pup:1,tux:1,
 otter:.97,seal:1,tabby:1.02,hermit:.81,panda:1.04,ferret:.862,fawn:1.04,cub:1.04,collie:1.112}
export const ease=u=>(u=clamp(u),u*u*(3-2*u))
export const mix=(a,b,t)=>a+(b-a)*t
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))

export function pawProjection(dy,run){
 return 1-(.455-.365*run)*dy*dy
}

// Lift only the swinging paws. Their sole travels opposite the actor during
// stance. In the ground plane, the orthogonal axis rotates through the turn.
export function pawCycle(species,k,distance,seed,dx,dy,w,stepDistance,run=0){
 const rabbit=species==='bun',tiny=species==='mouse',bear=species==='bear'
 const [span,width,length]=builds[species]||builds.cat
 const projection=pawProjection(dy,run),reach=1+run*(tiny?.86:.53)
 const period=((stepDistance??distance/projection)/(length*k)+seed%53/53)%1
 const stance=rabbit?.38-.08*run:bear?.68-.19*run:.61-(tiny?.25:.18)*run
 const paws=[]
 for(const end of [-1,1])for(const side of [-1,1]){
  const phase=(period+(end<0?(rabbit?.67:.64-.14*run):0)+(side<0?(rabbit?.025:.5):0))%1
  const flight=clamp((phase-stance)/(1-stance)),arc=Math.sin(flight*Math.PI)**2
  const along=length*projection*reach*(stance*.5-phase+ease(flight))*w
  const lift=arc*(rabbit?10:bear?4.5:tiny?4.9:6.3)*(1+run*.25)*w*(1-.32*dy*dy)
  const anchorX=end*span*dx-side*width*dy,z=end*span*dy+side*width*dx
  const anchorY=z*.235-1.4*dy*dy,ground=anchorY+along*dy
  paws.push({end,side,anchorX,anchorY,z,x:anchorX+along*dx,y:ground-lift,ground,lift,phase,flight})
 }
 return {paws,period}
}

// Two webbed feet share the contact solver with the four-footed cast.
// Keep the sign of each hip across the rear view, independent of facing.
export function duckSteps(k,id,input,x,y,stand=1){
 const phase=(input.stepDistance??input.distance??0)/(k*24)+hash(id)%113/113
 const run=input.run||0,w=input.weight??1
 return [-1,1].map(side=>{
  const p=(phase+(side<0?.5:0))%1,u=clamp((p-.58)/.42)
  const along=24*(.29-p+ease(u))*w*(1+.53*run)*(1-(.33-.24*run)*y*y)*stand
  const lift=Math.sin(Math.PI*u)**2*5.4*w*(.86+.43*clamp(((input.speed??34)-20)/48))*(1-.54*y*y)*stand
  return {side,x:12*side*y+along*x,ground:along*y-side*3.4*x,lift,phase:p,flight:u}
 })
}

// Track a heading separate from the route. An interrupted sit can resume
// without snapping. The head leads a bend and the pelvis follows it.
export function advanceAnimal(a,s,dt,moving){
 const target=moving?Math.atan2(s.dx,s.dy):0
 const delta=wrap(target-s.yaw)
 const rate=a.species==='bear'?7.68:8.4
 const step=clamp(delta,-dt*rate,dt*rate)
 s.yaw=wrap(s.yaw+step)
 s.neck+=clamp(clamp(s.spin*-.041,-.24,.24)*s.standing-s.neck,-dt*1.5,dt*1.5)
 if(!moving&&!s.standing){s.yaw=0;s.neck=0}
 if(s.standing<.98||!moving||a.species==='hermit'||a.species==='seal'){s.contacts=null;return}
 const k=animalScale[a.species],x=Math.sin(s.yaw),y=Math.cos(s.yaw)
 const paws=a.species==='duck'?duckSteps(k,a.id,s,x,y):
  pawCycle(a.species,k,s.distance,hash(a.id),x,y,s.weight,s.stepDistance,s.run).paws
 // Store stance in world coordinates. Lift and replant an inside foot
 // when turning sharply, instead of dragging it around the shoulder.
 const last=s.contacts
 s.contacts=paws.map((p,i)=>{
  const prev=last?.[i],tx=s.x+p.x*k,ty=s.y+p.ground*k
  const point={x:tx,y:ty,phase:p.phase,lift:p.lift}
  if(!prev||p.phase<prev.phase)return point
  const drift=Math.hypot(tx-prev.x,ty-prev.y)/k
  if(!prev.pivot&&p.flight===0&&drift<7.5)return {...point,x:prev.x,y:prev.y}
  if(prev.pivot||p.flight===0){
   const u=(prev.pivot||0)+dt/.116
   if(u>=1)return point
   const f=clamp(dt/.116/(1-u+dt/.116))
   return {...point,x:mix(prev.x,tx,f),y:mix(prev.y,ty,f),pivot:u,lift:Math.max(p.lift,3.9*Math.sin(u*Math.PI))}
  }
  // Release the last bit of a planted offset gradually through toe-off.
  const ax=prev.ax??prev.x-tx,ay=prev.ay??prev.y-ty
  return {...point,ax,ay,x:tx+ax*(1-ease(p.flight)),y:ty+ay*(1-ease(p.flight))}
 })
}

// A two-link elbow or stifle. Forelimbs fold back, knees forward. The
// remaining bend goes into depth when viewed head-on.
function joint(a,b,r1,r2,pole){
 const x=b.x-a.x,y=b.y-a.y,d=Math.max(.01,Math.hypot(x,y))
 const u=clamp((d*d+r1*r1-r2*r2)/(2*d),0,d)
 const h=Math.sqrt(Math.max(0,r1*r1-u*u))*pole
 return {x:a.x+(x*u+y*h)/d,y:a.y+(y*u-x*h)/d}
}

export function animalRig(a,k,t,input){
 const s=a.species,[span,width,,stature,reach,thickness]=builds[s]||builds.cat
 const stand=clamp(input.standing??1),run=input.run||0,weight=(input.weight??1)*Math.sqrt(stand)
 const yaw=input.yaw??Math.atan2(input.dx??a.dir??1,input.dy??0)*stand
 const x=Math.sin(yaw),y=Math.cos(yaw),side=Math.abs(x),turn=input.neck??0
 const {paws,period}=pawCycle(s,k,input.distance??t*38,hash(a.id),x,y,weight,input.stepDistance,run)
 const phase=period*tau,rock=Math.sin(phase)*weight,pulse=Math.cos(phase*2)
 const flick=Math.sin(phase*2-.8)*weight,trail=Math.sin(phase-.7)*weight
 const rabbit=s==='bun',bear=s==='bear'||s==='cub',push=.71-.08*run
 const air=rabbit?Math.sin(Math.PI*clamp((period-push)/(1-push))):0
 const gather=rabbit?Math.sin(Math.PI*clamp((period-.35)/(push-.35))):0
 const rise=-(7.4*air-1.38*gather+(rabbit?.45:bear?.84:1.13)*(1-pulse))*weight
 const sway=(bear?2.35:rabbit?.55:1.23)*rock
 const open=ease((stand-.24)/.69), cx=sway*y-2*x*open,cy=rise+5.3*(1-stand)-1.2*side*stand
 const roll=(rabbit?.065:.023)*rock*x-.12*turn
 // The neck runs from the shoulder blades to the base of the skull.
 // Let the head lead the shoulders a little, without collapsing into
 // the chest on the near side of a turn.
 const head={x:(reach+2*side+air*2-2.8*gather)*x*stand+sway*y*.62+turn*y*6,
  y:-57+stand*(3.7+4.1*y-15*(stature-1))+rise*.78+.78*flick+rock*.56,
  yaw:yaw+turn,tilt:rock*(rabbit?.067:.026)-turn*.18}
 const hip={x:cx-span*x*open,y:cy-26*stature-4.2*y*open}
 const shoulder={x:cx+span*x*open,y:cy-27*stature+4.2*y*open}
 const neck=neckPose(head,shoulder,roll,stand,open,yaw)
 const legs=paws.map((p,i)=>{
  const fore=p.end>0,root=fore?shoulder:hip
  const seat=-(fore?(s==='pup'?13+side*2.6:9.2):20)*p.side
  const contact=input.contacts?.[i]
  const px=contact?(contact.x-input.x)/k:p.x,py=contact?(contact.y-input.y)/k:p.ground
  const ground=mix(fore?.35:-3.1,py,open),lift=(contact?.lift??p.lift)*open
  const foot={x:mix(seat,px,open),y:ground-lift}
  const top={x:mix(seat,root.x-p.side*width*y*.85-3.6*x*p.end*(1-ease(Math.abs(p.z)/12)),open),y:root.y+p.side*2.25*x}
  const hock={x:foot.x-((fore?1.84:2.15)+lift*.072)*x*open,y:foot.y-6.4}
  const bend=joint(top,hock,fore?11.1:12,11,(fore?-.46:.55)*x*open)
  const r=thickness*(fore?1:rabbit?1.3:1.07)
  return {...p,top,bend,hock,foot,r,ground,lift,depth:mix(p.end*13,p.z,open)}
 }).sort((a,b)=>a.depth-b.depth)
 return {x,y,yaw,side,cx,cy,stand,open,tuck:input.tuck||0,stature,head,hip,shoulder,neck,roll,rise,rock,legs,flick,trail,phase,weight,turn}
}

export function neckPose(head,shoulder,roll=0,stand=0,open=0,yaw=0){
 // trackSteps already steers through zero while sitting. Scaling an
 // angle again would accelerate the coat and introduce a seam at ±π.
 const side=Math.sin(yaw),front=Math.cos(yaw)
 const root={x:shoulder.x-3.3*side,y:shoulder.y-3}
 const atlas={x:head.x-6.9*side-9*Math.sin(head.tilt),y:head.y+9.2}
 const x=mix(atlas.x,root.x,.36),y=mix(atlas.y,root.y,.36)
 const tilt=roll*.6+head.tilt*.2+.39*side*open
 return {root,atlas,x,y,tilt,front,side,yaw,stand,open}
}
