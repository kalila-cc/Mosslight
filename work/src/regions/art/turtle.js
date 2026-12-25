import {pen,clamp,tau} from '../../render/pen.js'
import {shore,wet,waveFoam,turtlePeriod as period} from '../geography.js'
import {ink,milk} from './brush.js'

const {sin,cos,PI}=Math
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
const inverse=u=>.5-sin(Math.asin(clamp(1-2*u,-1,1))/3)
const scale=1.11,pace=36,stance=.565
const yieldAtPull=q=>q-.49*sin(2*tau*q)/(2*tau)
const offset=(side,fore)=>.032+((side>0)===fore ? .5 : 0)

// The approach, turn on the sand and return are one continuous path. Each
// coordinate can be reconstructed from the town clock, even off camera.
// Twice per stride the pulling flipper takes the animal's weight.
function route(q,landing){
 const n=yieldAtPull(q),yaw=PI*(clamp((n-14)/2)-.5)
 const x=landing+pace*(Math.max(14-n,0,n-16)-2*cos(yaw)/PI)
 return {x,y:1787+17*sin(yaw),yaw}
}
export function seaTurtle(t,sky,waveTime=t){
 const u=(t%period+period)%period,elapsed=Math.min(u,period-u)
 const approach=ease((elapsed-3)/41),turn=ease((u-54.5)/12)
 const q=elapsed>=44?14+2*turn:u<60.5?14*approach:30-14*approach
 const offshore=sky.turtle?.offshore??wet(sky)
 const landing=offshore?shore(1787,sky.tide.level)[1]+113:3424
 const pos=route(q,landing)
 const coast=shore(pos.y,sky.tide.level)[1]
 const seaY=y=>shore(y,sky.tide.level)[1]-waveFoam(y,waveTime,sky.kind==='storm')
 const depth=(pos.x-seaY(pos.y))/scale
 const slope=Math.abs(depth)<160?(seaY(pos.y+11)-seaY(pos.y-11))/22:0
 const water=ease((pos.x-coast+16)/88)
 const motion=Math.min(1,5.6*(approach*(1-approach)+turn*(1-turn)))
 return {...pos,q,landing,depth,slope,water,motion,alpha:ease((elapsed-2)/6)}
}

// Place the tip in WORLD coordinates at mid-stance and pivot the shoulder
// around it. On an arc the outside flipper reaches farther than the inside
// one. The hind pair follows the opposite forelimb.
function plant(cycle,side,fore,landing){
 const p=route(cycle+stance/2-offset(side,fore),landing)
 const f=fore?18:-30,r=side*(fore?44:27)
 return {x:p.x+scale*(f*sin(p.yaw)+r*cos(p.yaw)),y:p.y+scale*.255*(f*cos(p.yaw)-r*sin(p.yaw)),yaw:p.yaw}
}
export function turtleLimb(o,d,fore,t){
 const {q,x,y,yaw,landing,water}=o
 const s=sin(yaw),z=cos(yaw)
 const n=q+offset(d,fore),step=Math.floor(n)
 const sweep=ease((n-step-stance)/(1-stance)),lift=4*sweep*(1-sweep)
 const a=plant(step,d,fore,landing),b=plant(step+1,d,fore,landing)
 const reach=(a.x+(b.x-a.x)*sweep-x)/scale
 const drop=(a.y+(b.y-a.y)*sweep-y)/scale
 const swim=sin(t*2.61+(fore?0:2.1))
 const f=fore?12+swim*19:-33-3*swim
 const r=d*(fore?50-9*swim*swim:29)
 const tx=reach*(1-water)+(f*s+r*z)*water
 const ty=(drop-lift*(fore?5.5:3.5))*(1-water)+Math.max(-16,.22*(f*z-r*s)-6-10*cos(t*2.61))*water
 const shoulder=fore?21:-22
 return {d,fore,tx,ty,ax:shoulder*s+d*15*z,ay:-12+.23*(shoulder*z-d*15*s),lift}
}

function flipper(g,p,bob){
 const {at,path,line}=g
 const {ax,ay,tx,ty,d,fore}=p
 const length=Math.hypot(tx-ax,ty-ay-bob)
 const curve=(fore?1:-.5)*d*Math.min(1,length/15),size=fore?1.07:.79
 at(ax,ay+bob,()=>{
  const l=length/size
  const a='M-6 -6C'+[.27*l,-10+curve*6,l*.72,-9+curve*6,l+1,-2.35].join(' ')
  const b='Q'+[l+4,.4,l-.5,2.9].join(' ')+'C'+[l*.68,7+curve*6,l*.19,11+curve*6,-5,6].join(' ')+'Q-10 0 -6 -6Z'
  path(a+b,fore?'#a2c28a':'#8fb38a',ink,2.08/size)
  if(fore)line('M'+l*.48+' '+(curve*3-1)+'l2 -1m1 4l1.6 -1','#658967',1.72)
 },size,Math.atan2(ty-ay-bob,tx-ax))
}

const dome='M-36 -11Q-30 -43 -2 -43Q26 -45 36 -11Q38 -5 30 -5Q5 -1 -30 -5Q-38 -6 -36 -11Z'
function carapace(g,yaw,bob,roll){
 const {c,path,at,line}=g
 const span=Math.hypot(sin(yaw),.83*cos(yaw))
 const spin=Math.atan2(sin(yaw),.83*cos(yaw))
 at(0,bob,()=>{
  path(dome,'#7aaa95',ink,2.32)
  c.save()
  c.clip(new Path2D(dome))
  // Longitudinal shields wrap round the dome. Clip each rib at the
  // horizon instead of mirroring a flat pattern at the half turn.
  const point=(a,r,h)=>[36*r*sin(a),h+r*5*cos(a)].join(' ')
  const step=PI/3
  for(let i=-4;i<=4;i++){
   const mid=spin+i*step
   if(Math.abs(mid)>PI/2+step)continue
   const vertex=(j,r,h)=>point(clamp(mid+j*step,-PI/2,PI/2),r,h)
   const l=vertex(-.5,.86,-27),a=vertex(0,.72,-35),r=vertex(.5,.86,-27)
   const right=vertex(.5,1,-10),left=vertex(-.5,1,-10)
   const seam='M'+l+'Q'+vertex(-.26,.79,-32)+' '+a+'Q'+vertex(.25,.8,-32)+' '+r
   path(seam+'L'+right+'L'+left+'Z',i%2?'#76a790':'#83b19a',null)
   line(seam+'L'+right+' M'+a+'L'+vertex(0,.43,-43),'#516f59',1.87)
   line('M'+vertex(-.34,.86,-26)+'L'+vertex(-.12,.81,-30),'#b6cf96',1.75)
  }
  c.restore()
  path('M-36 -11 Q-6 -6 36 -11 Q39 -6 31 -4 Q-3 .5 -31 -4 Q-39 -6 -36 -11Z','#f5de9e',ink,2.13)
  line('M-27 -7l8 .9m4 .3l2 .2','#fff4cd',1.57)
 },span,roll,1)
}
function head(g,t,o,bob,effort){
 const {path,at,oval,line}=g
 const s=sin(o.yaw),z=cos(o.yaw)
 const x=(44+2.85*effort+sin(t*.86))*s
 const y=-21+z*11.4+bob+1.06*sin(t*1.84)-10*o.water+1.66*effort
 at(x,y,()=>{
  path('M-17 0C-17 -19 12 -22 16 -4Q21 11 3 12Q-17 14 -17 0Z','#a9c889',ink,2.18)
  path('M-15 3Q-2 9 15 3Q13 11 0 11Q-12 11 -15 3','#fff0be',null)
  for(const d of [-1,1]){
   const k=1-ease((d*s-.33)/.56)
   if(k<.005)continue
   at(d*(7.7-2*s*s)+7.9*s,-2,()=>{
    if(cos(1.86*t)>.993)line('M-2 0q2 2 4 0',ink,1.83)
    else{oval(0,0,2.39,2.76,ink);oval(-.72,-.98,.7,.76,milk)}
    line('M-2 4l3 .4','#ec9f78',2.04)
   },k)
  }
  oval(-6,-10,2.25,1.56,'#87ac73');oval(-2,-12,1.45,1.08,'#87ac73')
  at(s*10,2.2,()=>line('M-2.4 0Q0 2.9 2.4 0',ink,1.53))
 },1,s*(.055*effort+.054*sin(t*1.39)))
}

// Each column of the animal submerges independently. Use the slope
// beside the animal to keep the trailing flipper on the dry side intact.
function waterline({depth,slope}){
 if(depth<-74)return null
 const y=x=>{
  let h=0
  for(let j=0;j<4;j++)h=21-35*ease((depth+x-slope*h)/79)
  return h
 }
 let stroke=''
 const mask=new Path2D()
 mask.moveTo(-80,-104)
 for(let x=-80;x<=80;x+=4){
  const h=y(x)
  mask.lineTo(x,h)
  if(x>=-44&&x<=44&&h<6)stroke+=(stroke?'L':'M')+x+' '+(h+1.65-.0012*x*x)
 }
 mask.lineTo(80,-104);mask.closePath()
 return {mask,y,stroke}
}
export function turtle(g,o,t){
 const {oval,line,path,at,c}=g
 const {water,motion,q,yaw}=o,s=sin(yaw),z=cos(yaw)
 const effort=motion*cos(tau*2*q),roll=motion*sin(tau*q)
 const bob=3.72+.57*sin(t*1.84)+1.13*effort+water*(1.52*sin(t*2.61)-2)
 const surf=waterline(o)
 if(water<1)oval(0,0,39,9,'rgba(136,103,68,'+.22*(1-water)+')')
 if(surf&&water>0)oval(0,Math.min(surf.y(0),0)+3,40,6,'rgba(42,116,124,'+.17*water+')')
 c.save()
 if(surf)c.clip(surf.mask)
 at(-29*s,bob-7-10*z,()=>path('M-6 -4Q-10 -4 -14 .4Q-17 4 3 2Q9 0 1 -6','#89ab80',ink,2),s,0,1)
 const fins=[]
 for(const d of [-1,1])for(const fore of [true,false])fins.push(turtleLimb(o,d,fore,t))
 for(const fin of fins.sort((a,b)=>a.ay-b.ay))flipper(g,fin,bob)
 oval(28*s,bob-15+6*z,18,9.5,'#91b47b',ink,2,-.36*s)
 oval(0,bob-8,30-5*z,7.2,'#ffecb6',ink,2.11)
 carapace(g,yaw,bob,.046*roll)
 head(g,t,o,bob,effort)
 c.restore()
 if(surf?.stroke){
  c.save()
  const w=ease((o.depth+15)/48)
  c.globalAlpha*=w
  line(surf.stroke,'#9cd7cd96',5.65)
  c.setLineDash([12,8,7,11,22,7]);c.lineDashOffset=sin(1.8*t)*5
  line(surf.stroke,'#fffbe6e5',1.89)
  c.restore()
 }
}

// Invert the travel clock to stamp each mark just as the fin leaves the
// sand. Reopening the island does not reset the trail. A rising tide and
// rain both wash the indentations away.
function releaseTime(q){
 if(q<14)return 3+41*inverse(q/14)
 if(q<16)return 54.5+12*inverse((q-14)/2)
 return 118-41*inverse((30-q)/14)
}
export function turtleTracks(c,view,t,sky){
 if(wet(sky)||!view.has(3550,1787,335))return
 const u=(t%period+period)%period
 const {at,line}=pen(c)
 const {q,landing}=seaTurtle(t,sky)
 for(let step=Math.floor(q);step>=Math.max(0,q-11);step--)for(const d of [-1,1]){
  const release=step+stance-offset(d,true)
  if(release>=q)continue
  const age=u-releaseTime(release)
  if(age<0||age>17)continue
  const p=plant(step,d,true,landing)
  const dry=ease((shore(p.y,sky.tide.level)[1]-p.x-30)/49)
  if(dry<=0)continue
  at(p.x,p.y,()=>{
   c.globalAlpha*=.54*dry*ease(age*3)*(1-ease((age-5)/12))
   line('M-7 1Q-4 4 7 1','#fff4d0',4.7)
   line('M-7 0Q-2 3 7 0','#af8759',3.28)
  },1,(PI/2-p.yaw)*-.47+d*.18,d)
 }
}
