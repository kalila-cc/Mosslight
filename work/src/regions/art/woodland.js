import {clamp} from '../../render/pen.js'
import {grazerLeg} from './woodlandMotion.js'
import {headFrame,drawWoodlandHead} from './woodlandHeads.js'

const {sin,cos,abs}=Math
const ink='#51382e',milk='#ffecca'
const palette={
 moose:{fur:'#ad7352',shadow:'#915c40',leg:'#8a563c',dark:'#70432f',light:'#d99969',chest:'#e4b27f',sock:'#e3b287',foot:'#664438'},
 boar:{fur:'#aa7253',shadow:'#8f5940',leg:'#835039',dark:'#75452f',light:'#cc8c63',chest:'#dea579',sock:'#945739',foot:'#684438'},
 piglet:{fur:'#d5965f',shadow:'#c88751',leg:'#af7248',dark:'#965935',light:'#faba78',chest:'#ffdb9b',sock:'#da9a62',foot:'#815036'}
}
function foot(g,o,h,p,near){
 const {c,at,line,oval,path}=g
 const {ax:x,ay:y,tx,ty,lift,fore,d}=h
 const elk=o.kind==='moose',s=sin(o.yaw),z=cos(o.yaw)
 const end=ty-3.8,dy=end-y,dx=tx-x
 const jointX=x+dx*.39+s*(fore?-2.65:elk?5.44:3.69)+d*z*1.18
 const jointY=y+dy*.38-lift*.95
 const kneeX=x+dx*.66+s*(fore?2.32+lift*3.51:-(elk?4.18:2.87)-lift*2.86)+d*z*.85
 const kneeY=y+dy*.68
 const w=fore?9.44:12.41,r=elk?4.69:5.02,a=fore?6.04:7.3
 const edge=(sign,start)=>{
  const xx=x+w*sign,j=jointX+sign*a,b=kneeX+sign*(r+.66),t=tx+sign*r
  const joint=j+' '+jointY+' ',knee=b+' '+kneeY+' '
  const high=(b+j)*.5+' '+(jointY+kneeY)*.5
  const low=(t+b)*.5+' '+(kneeY+end)*.5
  const ankle=t+' '+(end-2.4)+' '
  return start?'M'+xx+' '+y+' Q'+joint+high+' Q'+knee+low+' Q'+ankle+t+' '+end:
   ' Q'+ankle+low+' Q'+knee+high+' Q'+joint+xx+' '+y
 }
 const outline=edge(-1,true)+' q4.5 4 '+(2*r)+' 0'+edge(1,false)
 const brush=c.createLinearGradient(x,y,tx,end)
 const base=near?p.fur:p.leg
 brush.addColorStop(0,base);brush.addColorStop(.45,base)
 brush.addColorStop(.86,near?p.sock:p.leg)
 path(outline,brush,ink,2.07)
 if(near&&elk){
  line('M'+(kneeX-1.4)+' '+(kneeY+2)+'l'+(.46*(tx-kneeX))+' '+((end-kneeY)*.31),'#fcd5a0',1.9)
 }
 const u=sin(h.yaw)
 at(tx,ty,()=>{
  path('M-5.33 -5.5 Q-2 -4.11 5.26 -6 Q7.03 -3.9 6.44 -.87 Q2 .8 -5.8 0 Q-6.9 -1 -5.33 -5.5Z',near?p.foot:'#674536',ink,1.95)
  if(abs(u)<.86)line('M'+(u*2)+' -2.9l.17 2.4',ink,1.19)
  if(near)oval(-1.85+u*4,-3.09,1.37,.66,'#daaa82')
 },1,h.rock*u)
}
function tail(g,o,p){
 const {path,line,at}=g
 const s=sin(o.yaw),side=abs(s),elk=o.kind==='moose'
 const tip=sin(o.phase*4.81)+.61*sin(o.phase*7.1)
 const flick=clamp((sin(o.phase*1.72)-.57)*2.7)
 if(side<.18)return
 at(-43*s,o.center-5-12*side,()=>{
  if(elk){
   path('M2 -2C-9 -19 -25 -6 -17 5Q-12 11 0 8',milk,ink,2.21)
   path('M-16 0Q-7 -4 -1 5Q-13 5 -16 0Z',p.chest,null)
  }else{
   const d='M3 3C-12 7 -19 -7 -10 -9C-4 -10 -6 0 -13 -3Q-18 -4 -21 -10'
   line(d,ink,4.26);line(d,p.light,1.76)
   path('M-18 -7Q-25 -5 -24 -15Q-16 -12 -18 -7Z',p.dark,ink,1.54)
  }
 },s,s*(.1+tip*.084+flick*.6),.65+.35*side)
}
function stripes(g,o,p){
 const {c,path,line,at,oval}=g
 const s=sin(o.yaw),side=abs(s)
 if(side<.057)return
 at(-31*Math.sign(s)*(1-side),0,()=>{
  c.globalAlpha*=clamp(side*3)
  if(o.kind==='piglet'){
   for(const [i,d] of [
    'M-49 0Q-42 -28 -17 -27Q3 -31 17 -22C-16 -23 -36 -16 -49 0Z',
    'M-49 12Q-41 -7 -22 -10Q-2 -15 19 -6Q12 -5 1 -6C-14 -7 -35 -2 -49 12Z',
    'M-42 19Q-30 4 -10 5Q-5 4 7 9Q-19 8 -42 19Z'
   ].entries())path(d,i===1?'#ffebbb':'#ffe1a2',null)
   oval(-19,-17,4.3,1.24,'#ffebbb',null,0,-.15)
   oval(-4,.2,2.58,1.3,'#ffeab1')
   line('M-32 -6Q-28 -10 -20 -11','#b26f45',1.1)
  }else{
   path('M-46 -6C-37 -32 -14 -37 7 -27Q-16 -27 -30 -13L-30 -18Q-38 -14 -46 -6Z',p.light,null)
   line('M-34 -12l3 3M-29 -13l3 4M-17 -21l2 3M-14 -23l2.5 3.55',p.shadow,1.78)
   line('M-19 -11l2.26 2.55M-13 -13l1.6 2.36',p.chest,1.82)
  }
 },s,0,1)
}
function torso(g,o,p){
 const {at,c,path}=g
 const s=sin(o.yaw),z=cos(o.yaw),elk=o.kind==='moose'
 const w=Math.hypot(49*s,33*z),h=elk?1.16:1
 const a=s*13.1
 const outline='M'+(-w)+' -3 C'+(-w-.8)+' -19 '+(-w*.53+a*.59)+' -32 '+(a-13)+' -30'+
  ' Q'+(a-7)+' -35 '+(a-2)+' -31 Q'+(a+3)+' -34 '+(a+7)+' -30'+
  ' C'+(w*.6+a*.54)+' -34 '+(w+1)+' -19 '+w+' -4'+
  ' C'+(w+1.6)+' 20 '+(w*.63)+' 26 1 25 Q'+(-w*.86)+' 28 '+(-w+1.6)+' 9Q'+(-w)+' 4 '+(-w)+' -3Z'
 at(o.sway*.91,o.center,()=>{
  const body=new Path2D(outline)
  c.fillStyle=p.fur;c.fill(body)
  c.save();c.clip(body)
  path('M-54 -4 Q-34 16 -11 14Q-2 20 15 13Q38 14 52 -10L51 42L-54 41Z',p.chest,null)
  stripes(g,o,p)
  c.restore()
  c.strokeStyle=ink;c.lineWidth=2.21;c.stroke(body)
 },1,o.roll,h)
}
// Draw the outer contour under the body, then join the filled
// silhouette to the withers. The jaw hangs free of that junction.
function throat(g,o,p,head,outline){
 const {at,c,path,line}=g
 const s=sin(o.yaw),front=cos(o.yaw)
 const x=19*s+o.sway,y=o.center-9+7*front
 const length=Math.hypot(head.x-x,head.y-y)
 const turn=Math.atan2(head.x-x,y-head.y)
 at(x,y,()=>{
  const n=-length
  const d='M-25 4 C-28 -13 -17 '+(n+11)+' -14 '+(n-1)+
   'L16 '+n+' C17 '+(n+14)+' 27 -12 25 1 Q24 20 9 21 Q-17 24 -25 4Z'
  if(outline){line(d,ink,4.3);return}
  const tone=c.createLinearGradient(0,n,0,7)
  tone.addColorStop(0,p.shadow);tone.addColorStop(.79,p.fur)
  path(d,tone,null)
  // The light patch grows on the underside of the neck. Its ends are
  // clipped to the same skin as the throat, including the grazing pose.
  c.save();c.clip(new Path2D(d))
  at(s*(10+4*o.dip),-length*.36*o.dip,()=>{
   const end=14+o.dip*2
   path('M-15 '+(n+11)+' C-16 '+(n+22)+' -15 3 -10 9L-9 5 Q-5 13 1 '+end+
    'L2 9 Q9 10 14 3L11 5 Q16 -4 16 '+(n+10)+'Z',p.light,null)
   path('M-12 '+(n+10)+'Q-14 -12 -6 -5L-6 -9 Q-2 0 2 2L4 -3Q11 -3 12 '+(n+9)+'Z',p.chest,null)
   line('M-3 5l1 2M4 3l2 -3',p.chest,1.39)
  },1-.13*abs(s),0,1-.36*o.dip)
  c.restore()
  const r=length*.55
  line('M-16 '+(-r+5)+'l.8 -4 m4 5l1 -3',p.light,1.62)
 },1,turn)

}
export function drawGrazer(g,o){
 const p=palette[o.kind],s=sin(o.yaw),elk=o.kind==='moose'
 const {oval,c}=g
 const legs=[]
 for(const d of [-1,1])for(const fore of [false,true])legs.push(grazerLeg(o,d,fore))
 legs.sort((a,b)=>a.z-b.z)
 const head=headFrame(o)
 oval(0,1.1,35+abs(s)*14,14.6-6.3*abs(s),'#6e482b29')
 if(o.dip>.02)oval(head.x+s*19,4,27,6.84,'rgba(106,67,35,'+(.089*o.dip)+')')
 for(const h of legs)oval(h.tx,h.ground,8.36,2.17,'rgba(95,59,35,'+(.19-.126*h.lift)+')')
 tail(g,o,p)
 for(const h of legs)foot(g,o,h,p,false)
 if(elk)throat(g,o,p,head,true)
 torso(g,o,p)
 for(const h of legs){
  // As a leg comes around the barrel, uncover it from the hoof
  // upwards. The visible part remains opaque at every heading.
  const reveal=clamp((h.z+2)/10)
  if(!reveal)continue
  c.save()
  if(reveal<1){
   const from=h.ay+(h.ty-h.ay+2)*(1-reveal)
   c.beginPath();c.rect(-84,from,168,99);c.clip()
  }
  foot(g,o,h,p,true)
  c.restore()
 }
 if(elk)throat(g,o,p,head)
 drawWoodlandHead(g,o,p,head)
 if(!elk&&o.dip>.72){
  const k=clamp((o.dip-.72)*5)
  const snow=o.season==='winter'
  for(let i=0;i<4;i++){
   const u=(o.phase*.91+i*.263)%1
   const x=head.x+s*(23+10*i*u)
   const y=3+head.dx*head.z*6+sin(i*21)*4-12*sin(u*3.14)
   const r=(1-u)*k*(snow?2.61:2.11)
   oval(x,y,r,r*.65,snow?'#fffef1':'#ae8152')
  }
 }
}
