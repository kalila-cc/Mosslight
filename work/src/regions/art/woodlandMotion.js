import {clamp,tau} from '../../render/pen.js'

const {sin,cos,PI}=Math
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
const mix=(a,b,u)=>a+(b-a)*u
const mod=(a,n)=>((a%n)+n)%n
const depth=.273
// An outing is measured in complete strides. The mother and her striped
// piglet reach each end at the same time, but rest and forage separately.
// Index the resting places along the outward walk, then the return.
const patches={moose:[0,1,3,5],boar:[1,3,5],piglet:[0,1,5]}
const trails={
 boar:{left:1619,right:2051,y:469,k:1.01,n:16,turn:4,half:36,start:11.37,
  pauses:[4.4,12,15.3,24.5,31.1],split:7,ripple:6,h:43,shoulder:24,hip:24,width:13.4},
 piglet:{left:1634,right:2032,y:513,k:.63,n:24,turn:6,half:36,start:11.37,
  pauses:[6.36,14.13,17.27,25.81,32.14],split:11,ripple:4,h:41,shoulder:22,hip:23,width:13},
 // Shorten the stride with the smaller body. The 4:1 ratio keeps the
 // turning radius and the feeding stops on the original trail.
 moose:{left:2804,right:3428,y:2416,k:1,n:20,turn:5,half:47,start:3.7,
  pauses:[7.14,18.36,22.71,33.37,40.4],split:10,ripple:7,h:60,shoulder:25,hip:26,width:12.9}
}
// Ease into a steady pace without speeding up in the middle of the path.
function passage(t,start,end,ramp){
 const dt=clamp(t-start,0,end-start),n=end-start
 const a=Math.min(dt,n-dt)
 const v=a<ramp?.5*a*a/ramp:a-.5*ramp
 return {fraction:dt<n*.5?v/(n-ramp):1-v/(n-ramp),motion:clamp(a/ramp)}
}
// The straight and the two semicircles share both speed and tangent.
// Each bend turns towards the viewer. Depth rises gently along the trail.
function route(spec,q){
 const {left,right,n,turn,y,ripple}=spec,length=n+turn
 const f=mod(q,length*2),dir=f<length?1:-1
 const u=f-(dir<0?length:0),span=right-left
 const radius=span/n*turn/PI
 if(u>=n){
  const a=PI*(u-n)/turn
  return {x:(dir===1?right:left)+dir*radius*sin(a),y:y-depth*radius*cos(a),yaw:dir*(PI/2-a)}
 }
 const p=u/n,a=p*PI,b=tau*p+dir*.87
 const arc=radius*cos(a),drift=ripple*sin(a)**2*sin(b)
 const dz=-radius*PI*sin(a)+ripple/depth*(PI*sin(2*a)*sin(b)+tau*sin(a)**2*cos(b))
 return {x:(dir===1?left:right)+dir*span*p,y:y+arc*depth+drift,yaw:Math.atan2(dir*span,dz)}
}

export function grazerPose(kind,t,alert=0){
 const spec=trails[kind],{half,start,k,n,turn,pauses,split}=spec
 const u=mod(t+start,half*2),back=u>=half,f=u-(back?half:0)
 const [a,b,c,d,e]=pauses,elk=kind==='moose',small=kind==='piglet'
 const ramp=elk?1.48:small?.61:1.06
 const first=passage(f,a,b,ramp),second=passage(f,c,d,ramp),bend=passage(f,e,half,.73*ramp)
 const q=(back?n+turn:0)+first.fraction*split+second.fraction*(n-split)+bend.fraction*turn
 const motion=first.motion+second.motion+bend.motion
 const p=route(spec,q),lead=route(spec,q+.28*motion)
 const phase=t+(elk?3.58:small?1.25:0)
 const nibble=.5+.5*cos(phase*(elk?2.36:small?4.74:3.46))
 const rest=f<a?Math.min(f,a-f):f>=b&&f<c?Math.min(f-b,c-f):f>=d&&f<e?Math.min(f-d,e-f):0
 // Pause to listen at the path and let the piglet catch up. Keep the
 // grazing patches in groups rather than scattering an even row of tufts.
 const stop=(back?3:0)+(f<a?0:f<c?1:2)
 const feed=patches[kind].includes(stop)
 const feeding=(feed?1:0)*ease(rest/(elk?1.69:small?.75:1.09))*(1-.97*alert)
 const turnHead=.055*sin(phase*1.6)+.08*sin(phase*.69)
 const look=clamp(.18+.06*sin(phase*.73)+alert*.68+(!feed&&!small&&!elk?.32*ease(rest/.94):0)+(.16+.17*sin(phase*1.59))*(1-motion)*(1-feeding))
 const facing=lead.yaw*(1-look*.62)+turnHead*(1-feeding*.61)
 // On the uphill stretch the shoulders point a little away, while
 // the animals keep looking towards the open side of the clearing.
 const yaw=1.61*Math.tanh(facing*.84)
 const pulse=sin(tau*q),weight=cos(2*tau*(q-.04))
 const lift=(small?2.34:elk?1.62:1.17)*motion
 const bob=lift*weight+.7*sin(phase*(small?2.98:1.93))
 const dip=feeding*(.93+nibble*.07)
 const sway=sin(tau*q+.34)*motion
 return {...p,kind,q,k,phase,motion,dip,nibble,alert,feeding,face:yaw,bob,sway,
  roll:motion*pulse*(small?.043:.021)+sin(p.yaw)*dip*(elk?.094:.054),
  center:-spec.h+bob+(elk?5.4:2.17)*dip}
}
const delay=(small,d,fore)=>small?((d>0)===fore ? .04 : .54)+(fore?.02:0)
 :(d>0?.5:0)+(fore?.19:.037)
function plant(spec,cycle,offset,stance,d,fore){
 const p=route(spec,cycle+stance*.5-offset)
 const f=fore?spec.shoulder:-spec.hip,r=d*spec.width
 return {
  x:p.x+spec.k*(f*sin(p.yaw)+r*cos(p.yaw)),
  y:p.y+spec.k*depth*(f*cos(p.yaw)-r*sin(p.yaw)),yaw:p.yaw
 }
}
// A planted hoof is fixed to one world point. Only the swing part of
// each step can move it to the next foothold. Four beats for walking,
// paired diagonals for the trotting piglet.
export function grazerLeg(o,d,fore){
 const {q,x,y,k,yaw,kind,dip,center,sway,roll}=o
 const spec=trails[kind],elk=kind==='moose',small=kind==='piglet'
 const offset=delay(small,d,fore),stance=small?.575:.699
 const f=q+offset,n=Math.floor(f),liftAt=clamp((f-n-stance)/(1-stance))
 const a=plant(spec,n,offset,stance,d,fore)
 const b=liftAt>0?plant(spec,n+1,offset,stance,d,fore):a
 const v=ease(liftAt),lift=sin(PI*liftAt)**1.53
 const tx=(mix(a.x,b.x,v)-x)/k,ground=(mix(a.y,b.y,v)-y)/k
 const ty=ground-lift*(elk?9.4:small?8.57:6.75)
 const leg=fore?spec.shoulder:-spec.hip,r=d*(spec.width-1.45)
 const z=leg*cos(yaw)-r*sin(yaw)
 const ax=leg*sin(yaw)+r*cos(yaw)+sway*.83
 const ay=center+5+depth*z+roll*leg*sin(yaw)+(fore?dip*1.8:-dip*2.4)
 return {d,fore,z,ax,ay,tx,ty,ground,lift,stance:liftAt===0,
  yaw:mix(a.yaw,b.yaw,v),rock:sin(tau*liftAt)*.26}
}

// The vegetation and the moving mouths refer to the same stops.
export const forage=Object.entries(trails).flatMap(([kind,spec])=>{
 const half=spec.n+spec.turn
 const stops=[0,spec.split,spec.n,half,half+spec.split,half+spec.n]
 return patches[kind].map(i=>{
  const n=stops[i]
  const {x,y,yaw}=route(spec,n),elk=kind==='moose',s=sin(yaw)
  return {kind,i,x:x+spec.k*(elk?90:62)*s,y:y+spec.k*(1.8+depth*(elk?87:58)*cos(yaw))}
 })
})
export function woodlandHerd(add,t,near,sky){
 for(const kind of ['boar','piglet','moose']){
  const p=grazerPose(kind,t),alert=near(p.x,p.y,kind==='moose'?278:198)
  const o=alert>0?grazerPose(kind,t,alert):p
  add(kind,o.x,o.y,o.k,{...o,hooves:true,season:sky.season})
 }
}
