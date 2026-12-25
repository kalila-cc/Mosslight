import {pen} from '../render/pen.js'
import {smooth} from '../regions/fairway.js'

const ink='#624936',cord='#fff2c6',mix=(a,b,w)=>a+(b-a)*w
const lerp=(a,b,w)=>({x:mix(a.x,b.x,w),y:mix(a.y,b.y,w),z:mix(a.z,b.z,w)})
const {sin,cos}=Math

// The action clock lives in the simulation. The fish and the float never
// jump to a different phase when focus changes or the scene is restored.
export function castPose({age,remaining:r,bite}){
 const fold=smooth(age/.48)*smooth((r-.025)/.42)
 const seat=smooth((age-.34)/.63)*smooth((r-.33)/.62)
 const w=smooth((age-.79)/.51)*smooth((r-.8)/.6)
 const cast=smooth((age-1.18)/1.16)
 const nibble=bite?smooth((6.3-r)/.9)*smooth((r-4.37)/.48):0
 const pull=smooth((4.7-r)/1.03)
 const lift=bite?pull*smooth((r-1.46)/1.55):0
 const pack=smooth((2.06-r)/1.03)
 const flick=sin(cast*Math.PI),dip=nibble*(.55+.45*sin(r*12))
 const angle=.304+.015*sin(age*1.8)+.68*(1-cast)-.26*flick+.36*lift+.54*pack-.05*dip
 const bend=6+dip*11+lift*13+flick*18+1.6*sin(age*1.46)
 const lean=seat*.087+sin(Math.PI*seat)*.16+w*(.049+.087*flick-.124*lift+.016*dip)
 return {age,r,fold,seat,w,bite,cast,pack,pull,lift,dip,flick,lean,angle,bend}
}

// The seat unfolds behind the heels. Its hinges stay under the hips as
// the torso leans forward, independent of the rotation of the shoulders.
export function fishingStool(c,{rod,id}){
 const {fold}=rod
 if(fold<.005)return
 const {at,oval,path,line}=pen(c)
 const child=id==='lang'
 c.save()
 c.globalAlpha*=smooth(fold*2)
 at(20+(1-fold)*10,0,()=>{
  const spread=4+fold*10,bar=(x,y,X,Y,col)=>{
   const d=`M${x} ${y}L${X} ${Y}`
   line(d,ink,6.7);line(d,col,3.4)
  }
  oval(0,1,spread+8,4.4,'#6949312d')
  for(const z of [-1,1]){
   const y=4*z,x=-z*2
   bar(x-spread,y-18,x+spread-2,y,'#b98055')
   bar(x+spread,y-18,x-spread+1,y,'#e1ae74')
   oval(x,y-9,2.5,2.5,'#ffd992',ink,1.39)
  }
  at(0,-18,()=>{
   path('M-18 -4Q-3 -8 19 -6L17 4L-20 5Z','#a2c2ac',ink,1.68)
   path('M-20 1Q-4 4 17 0L17 6Q1 10 -20 7Z','#62968b',ink,1.73)
   line('M-15 4L-2 5 M2 5l7 -1','#fff0c8',1.21)
   for(const x of [-18,17])oval(x,3,2.45,3,'#eabe85',ink,1.3)
  },spread/14,0,1)
 },1,-.01,(child?1.08:1)*(1+.38*(1-fold)))
 c.restore()
}

// Guide both hands to the same cork grip. The wrists and cuffs follow
// their own forearms; the rod is drawn from the resulting hand positions.
export function gripRod(pose,cast,point,joint){
 const {angle,lift,dip,flick,w,age}=cast
 const {arms,view}=pose
 const center=point(-1,30.8+2.8*flick,-42.9-6.1*lift+1.4*dip+.6*sin(age*1.85))
 for(const arm of arms){
  const {d,shoulder}=arm
  const hand={x:center.x+d*6.9*cos(angle),y:center.y+d*6.9*sin(angle),z:center.z+9*d}
  const wrist={x:hand.x+4.05,y:hand.y+2.1+lift,z:hand.z+1.4*d}
  const elbow=joint(shoulder,wrist,16.5,15.8,.91)
  elbow.z=point(21*d,9,-39).z
  const aim=Math.atan2(wrist.x-hand.x,hand.y-wrist.y)
  arm.hand=lerp(arm.hand,hand,w)
  arm.wrist=lerp(arm.wrist,wrist,w)
  arm.elbow=lerp(arm.elbow,elbow,w)
  arm.angle+=w*Math.atan2(sin(aim-arm.angle),cos(aim-arm.angle))
  if(w>.2)arm.task='rod'
 }
 const [l,r]=[-1,1].map(d=>arms.find(arm=>arm.d===d).hand)
 const grip={x:(l.x+r.x)/2,y:(l.y+r.y)/2}
 pose.rod={...cast,grip,opacity:smooth((w-.67)/.33)*smooth((-view.dx-.48)/.3)}
}

function ring(g,x,y,amount,k=1){
 if(amount<=0||amount>=1)return
 const {c,oval}=g
 c.save();c.globalAlpha*=sin(Math.PI*amount)*.91
 const r=k*(6+amount*25)
 oval(x,y,r,.284*r,null,'#fffee8',1.72)
 oval(x+2,y+2,r*.77,.175*r,null,'#49858888',1.15)
 c.restore()
}
function minnow(g,x,y,t,turn,k=1){
 const {at,oval,path,line}=g
 at(x,y,()=>{
  at(-6,0,()=>path('M1 -1Q-6 -6 -10 -5L-8 0L-10 5Q-6 6 1 1Z','#edac66',ink,1.21),1,.56*sin(t*17))
  path('M-8 0Q-3 -9 8 -4Q14 -1 10 2Q2 10 -8 0Z','#ffc27e',ink,1.65)
  path('M-5 1Q2 4 10 0Q4 8 -5 1Z','#fff2ce',null)
  line('M1 -2q-1 2 1 4','#d88955',1.05)
  oval(6,-1,1.36,1.61,ink)
  line('M-3 -2l2 -1',cord,1.19)
 },k,turn)
}
function float(g,x,y,tilt){
 const {at,line,path}=g
 at(x,y,()=>{
  line('M0 -14V1',ink,2.5)
  line('M0 -13V1',cord,1.18)
  path('M0 -9C-5 -9 -5 0 0 0C5 -1 5 -9 0 -9Z','#e87852',ink,1.27)
  line('M-2.3 -3h4.6','#fff5da',1.48)
 },1,tilt)
}

export function showRod(c,rod){
 const {grip,age,r,bite,lift,pull,dip,angle,bend,cast,pack,opacity}=rod
 if(opacity<.01)return
 const g=pen(c),{at,line,oval,path}=g
 c.save();c.globalAlpha*=opacity
 // Flex the fine end of the bamboo, keeping the handle rigid.
 const axis=s=>({x:grip.x-s*cos(angle),y:grip.y-s*sin(angle)})
 const base=axis(10),mid=axis(82),tip=axis(147)
 tip.y+=bend
 const landingX=-203+4.3*sin(age*.71),landingY=8+1.7*sin(age*1.6)
 const raise=bite?pull:smooth((2.36-r)/1.04)
 const out=cast*(1-pack)
 const x=mix(tip.x-8,landingX+raise*38,out)
 const y=mix(tip.y+54,landingY+dip*7-raise*(bite?46:24),out)-23*sin(cast*Math.PI)
 const reel=1-smooth((r-1.72)/.98)
 const inWater=smooth((cast-.89)/.11)*(1-smooth(raise*8))
 if(inWater>0){
  c.save();c.globalAlpha*=inWater
  oval(x,y+1,8,2.3,'#517c755d')
  ring(g,x,y,(age*.57)%1,.69)
  ring(g,x,y,(age-2.23)/1.19)
  if(dip>.01)ring(g,x,landingY,(age*1.9)%1,.66)
  c.restore()
 }
 if(bite&&r<6.4&&r>4.68){
  c.save();c.globalAlpha*=smooth((6.4-r)/.66)*.42
  const s=(r-4.68)/1.72
  oval(x+23*s,y+5,9.4,3.54,'#436c66',null,0,-.11)
  path(`M${x+23*s+7} ${y+5}l7 -3l-1 6Z`,'#436c66',null)
  c.restore()
 }
 // The line terminates at the very tip of the red-and-cream float.
 const tilt=.09*sin(age*2.1)+.14*raise+.34*(1-out)
 const fx=x+13*sin(tilt),fy=y-13*cos(tilt)
 const slack=6+(1-out)*10-4*raise
 const thread=`M${tip.x} ${tip.y}Q${(tip.x+fx)/2+slack} ${(tip.y+fy)/2+4} ${fx} ${fy}`
 line(thread,'#556354ae',1.68)
 line(thread,'#fff8d8',.86)
 float(g,x,y,tilt)
 if(bite&&pull>.22&&r>1.74){
  const release=(1-reel)**2
  const fishX=x+reel*17,fishY=mix(landingY,y+16,release)-12*sin(reel*Math.PI)
  c.save();c.globalAlpha*=smooth((pull-.22)/.27)
  if(!reel)line(`M${x} ${y}l0 9`,ink,.87)
  minnow(g,fishX,fishY,age,-1.24+.22*sin(age*12)+reel*1.93,.94)
  c.restore()
 }
 if(bite&&r<1.74){
  const p=(1.74-r)/1.32
  ring(g,-148,8,p);ring(g,-148,8,p-.22,.85)
  if(p<.5)for(let i=0;i<4;i++){
   const d=(i%2?1:-1),j=i<2?1:.72
   oval(-148+d*(5+p*28*j),7-j*16*sin(p*6.28),1.48,2.9,'#fffef0',null,0,d*.53)
  }
 }
 const bamboo=`M${base.x} ${base.y}Q${mid.x} ${mid.y} ${tip.x} ${tip.y}`
 line(bamboo,ink,3.96);line(bamboo,'#f4c477',1.93)
 for(const [s,k] of [[.24,1],[.53,.85],[.79,.7],[1,.56]]){
  const v=1-s
  at(base.x*v*v+2*mid.x*s*v+tip.x*s*s,base.y*v*v+2*mid.y*s*v+tip.y*s*s,()=>{
   line('M-2 0h4',ink,5.1);line('M-1 0h2','#73988b',3.25)
  },k,angle)
 }
 at(grip.x,grip.y,()=>{
  // The fingers cover the cork on both sides of the little reel.
  line('M-15 0H22',ink,6.64);line('M-14 0H21','#c78956',3.45)
  line('M17 -1v2','#fff1be',1.63)
  oval(0,6,4.1,4.1,'#67958d',ink,1.52)
  oval(0,6,1.55,1.55,cord)
  for(const d of [-1,1])at(d*6.9,0,()=>{
   path('M-5 2Q-7 -4 -2 -5Q4 -7 5 -1Q5 3 2 4Q-2 6 -5 2Z','#ffead2','#60402f',1.71)
   line('M-3 -2q1 -2 4 -1','#d29368',1.02)
  },1)
 },1,angle)
 c.restore()
}
