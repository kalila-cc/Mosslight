import {clamp} from '../../render/pen.js'

const ink='#51382e',vellum='#fff1cd'
const {abs,sin,cos,PI}=Math
const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
const mix=(x,y,t)=>x+(y-x)*t
// Head, ear roots, eyes, antler bases and the nose all use one yaw. A
// grazing muzzle aims at the ground; the chin doesn't orbit the shoulder.
export function headFrame(o){
 const {yaw,face,kind,phase,dip,center,sway,motion,q,nibble,alert}=o
 const elk=kind==='moose',small=kind==='piglet',b=sin(yaw),f=cos(yaw)
 const dx=sin(face),z=cos(face)
 const reach=elk?42+31*dip:37+6*dip
 const x=reach*b+4.6*(dx-b)+sway*1.24
 const idle=center-(elk?47:small?8.5:6.4)-4*alert+f*(elk?13:10)
 const floor=.273*(reach*f+(elk?21:24)*z)-(elk?31.72:20.6)-(elk?4.9:6.9)*dx*dx
 const rise=sin(phase*(elk?1.82:2.34))*(elk?1.24:1.01)+motion*sin(q*4*PI-.74)*(small?1.86:.95)
 const y=mix(idle+rise,floor,dip)
 const tilt=dx*((elk?.028:.047)+dip*(elk?.31:.34)+.031*sin(phase*2.22)+sway*.02)
 return {x,y,tilt,dx,z,face,elk,small,chew:nibble*dip}
}
function eye(g,h,p,o,d){
 const {at,oval,line}=g
 const {face,small,elk}=h
 const a=.72*face+d*.56,round=cos(face+d*.56)
 const w=ease((round+.16)/.4)
 if(!w)return
 const x=sin(a)*(elk?24.61:small?25.6:24.7),y=elk?-3.4:-5.8
 const blink=ease((cos(o.phase*(elk?1.463:small?1.87:1.68))-.966)/.025)
 const lid=(.54+.46*cos(o.phase*4.3))*o.feeding*.21
 at(x,y,()=>{
  const r=small?3.62:elk?3.02:2.82
  if(elk)line('M-2.38 -7.6Q-.42 -8.66 2.4 -7.68',p.dark,1.66)
  else oval(-.35,-7.52,small?3.71:3.14,1.87,small?'#fff1bd':'#efbc8c',null,0,-.25*d)
  if(blink>.88)line('M-2.67 0 Q.1 2.68 2.67 0',ink,1.9)
  else{
   oval(0,0,r,r*(1.17-.91*blink-lid),'#462d25')
   if(blink<.5)oval(-.7,-1.15,.94,1.09,'#fffcef')
  }
  const u=sin(a)*3.47
  oval(u,6.05,small?5.13:4.73,2.58,small?'#f29d7b':'#e89879',null,0,.052*d)
  line('M'+(u-1.83)+' 6.28l.8 -1.42 M'+(u+.98)+' 6.6l.78 -1.53','#ffd7ad',.94)
 },w*(.79+clamp(round)*.21),0,1)
}
function ear(g,h,p,o,d,onTop){
 const {at,path,line,c}=g
 const {elk,dx,z,small}=h
 const front=ease((-d*dx-.15)/.52)
 if(onTop&&front<.001)return
 const flick=clamp((sin(o.phase*2.21+d*2.73)-.81)*6.31)*sin(o.phase*11.33+.45*d)
 const size=.94+.12*(-d*dx)+(small?.13:0)
 const x=d*(elk?17:18)*(.46+.54*z)-dx*(elk?8.5:6.76)
 const y=(elk?-14.3:-17.9)-2.7*dx*d
 const tilt=(elk?-.06:-.12)+.17*flick-.18*o.alert+.061*o.sway
 at(x,y,()=>{
  if(onTop)c.globalAlpha*=front
  if(elk){
   path('M-3 1 Q6 -16 22 -11 Q21 3 4 5',p.fur,ink,2.11)
   path('M2 1Q10 -10 18 -8Q15 1 2 1Z','#ecaa88',null)
   line('M6 2Q13 0 15 -4',p.dark,1.23)
  }else{
   path('M-9 -1C-6 -11 9 -22 13 -17 Q16 -11 8 3',p.fur,ink,2.23)
   path('M-3 -3Q3 -11 10 -13Q11 -7 6 -.3 Q2 -3 -3 -3Z','#efad90',null)
   line('M1 -5l3 -2.6','#ffdbb3',1.33)
  }
 },d*size,d*tilt,size)
}
function antler(g,h,d){
 const {at,path,line}=g
 const near=-d*h.dx,side=abs(h.dx)
 const baseX=d*(13.5*h.z+3.5)-8*h.dx,baseY=-19-3.4*d*h.dx
 const size=1+.044*near
 // Broad palm, individual rounded tines and a tapering beam. Looking
 // sideways, the far palm is carried higher and seen more edge-on.
 at(baseX,baseY,()=>{
  path('M-3 5Q-2 -7 4 -13 C0 -19 1 -31 6 -31 Q10 -31 11 -21 C13 -21 18 -38 23 -35 Q27 -33 22 -21 C27 -24 34 -32 37 -27 Q40 -24 30 -15 Q41 -18 42 -12 C43 -6 27 -3 17 -5 Q7 -6 3 6Z','#e7be84',ink,2.2)
  path('M-1 3 Q4 -12 14 -11 Q6 -13 7 -23 Q7 -13 16 -16 Q28 -18 32 -23 Q30 -15 21 -13 Q28 -10 36 -12 Q31 -7 17 -8 Q4 -9 2 3Z','#ce9964',null)
  line('M3 -6 Q7 -13 14 -13 M18 -12q6 -.5 10 -4','#b98156',1.48)
  line('M6 -26l.8 4.7 M17 -23l4 -7 M30 -21l3 -3 M36 -11l2 -.3','#ffebbd',2.5)
  path('M-5 0Q1 -2 6 3L4 7Q-1 4 -5 6Z','#b88153',ink,1.76)
 },d*(1-.43*side+.076*near),d*(-.06-.048*near)-h.dx*.31,size)
}
function mooseFace(g,h,p,o){
 const {at,path,line,oval}=g
 const {dx,z,chew}=h
 for(const d of [1,-1])antler(g,h,d)
 for(const d of [1,-1])ear(g,h,p,o,d,false)
 // A small bell below the throat, on the far side of the lower jaw.
 at(dx*3,17,()=>path('M-8 -5Q-11 9 -5 15L-3 11Q-2 17 3 19Q10 11 7 -5Z',p.dark,ink,1.94),.88,-dx*.11)
 path('M-23 5C-29 -10 -23 -24 -9 -26 Q-12 -30 -8 -30 Q-1 -29 2 -26Q3 -31 9 -31L8 -26 C21 -24 26 -16 25 -3 Q25 19 12 22Q-12 26 -20 12Z',p.fur,ink,2.23)
 path('M-16 -17Q-8 -24 -2 -21Q4 -24 10 -19Q7 -10 -4 -11Q-7 -16 -16 -17Z',p.light,null)
 for(const d of [-1,1])ear(g,h,p,o,d,true)
 for(const d of [-1,1])eye(g,h,p,o,d)
 const cx=18.64*dx,cy=14.95+1.34*z
 at(cx,cy,()=>{
  at(-1,chew*2.1,()=>{
   path('M-17 1 Q-18 17 -5 17 Q14 19 16 9 L14 -3Z',p.chest,ink,1.87)
  },.98)
  path('M-22 1C-22 -11 -16 -15 -6 -14Q8 -16 17 -11 Q24 -5 21 5Q19 15 3 14Q-20 16 -22 1Z','#eac098',ink,2.24)
  path('M-18 -1Q-16 -12 -5 -11Q14 -15 18 -5 Q10 -8 6 -5L-3 -7Q-11 -9 -18 -1Z','#f4d3a6',null)
  for(const d of [-1,1])at(6.5*dx+8*d,-3.25,()=>{
   oval(0,0,2.31,2.93,'#654130',null,0,d*.29)
   oval(.2,.07,1.34,1.84,'#432b25',null,0,d*.31)
  },.91,0,1)
  at(dx*3,chew*.7,()=>line('M-4 6Q-.3 9.7 3.7 5.91',ink,1.67))
  line('M-16 1l1 -.5 M-12 2l.8 -.5 M14 1l.6 .5','#c18762',1.38)
 },1-.064*abs(dx),-.06*dx,1)
}

function boarFace(g,h,p,o){
 const {at,path,line,oval,c}=g
 const {dx,z,small,chew}=h
 for(const d of [1,-1])ear(g,h,p,o,d,false)
 const edge=small?'M-29 -1 Q-31 -24 -10 -27L-12 -30Q-5 -31 -1 -27Q14 -30 22 -20Q30 -14 29 -1Q33 13 14 19Q1 24 -14 19 Q-33 14 -29 -1Z':
  'M-28 -2Q-31 -19 -16 -25L-19 -27Q-16 -29 -8 -28L-11 -31Q-3 -32 1 -29Q9 -31 16 -25Q29 -18 28 -3L31 -4Q30 1 28 4L31 4 Q26 19 4 21Q-21 23 -31 5L-28 4L-32 0Z'
 path(edge,p.fur,ink,2.27)
 c.save();c.clip(new Path2D(edge))
 at(dx*8,0,()=>{
  path('M-38 0Q-32 -5 -18 -2Q-11 -1 -7 4Q-3 -1 4 1Q14 -5 26 -4Q34 -7 37 1 L33 20L0 28L-38 18Z',p.chest,null)
  path('M-17 -23Q-8 -28 -3 -23 Q1 -26 9 -21Q3 -21 -2 -16L-4 -20Q-8 -18 -11 -17 L-9 -21Z',small?'#ffe2a2':p.light,null)
 },1,0,1)
 c.restore()
 for(const d of [-1,1])ear(g,h,p,o,d,true)
 for(const d of [-1,1])eye(g,h,p,o,d)
 const noseX=dx*(small?21.6:23.92),noseY=8.96+1.54*z+chew*1.43
 at(noseX,noseY,()=>{
  const width=1-.15*abs(dx)
  at(0,0,()=>{
   path('M-14 1Q-16 -8 -8 -11Q2 -13 10 -10Q16 -7 15 1Q15 10 1 11Q-11 11 -14 1Z',small?'#ffbd9b':'#eba280',ink,2.22)
   line('M-8 -7q4 -2 10 -1.5 M6 -8l1.4 .5','#ffd6b3',1.94)
   for(const d of [-1,1])oval(2.66*dx+5.28*d,-.37,1.83,3.11,'#733d30',null,0,.14*d)
  },width,0,.98)
  if(!small)for(const d of [-1,1]){
   const a=ease((.81-d*dx)/.61)
   if(!a)continue
   at(13.8*d*width-1.5*dx,1,()=>{
    path('M-3 4Q4 2 5 -8Q11 5 1 9Z',vellum,ink,1.81)
   },d*a,.1*d,.93)
  }
 },small?.92:1,-dx*.083)
}
export function drawWoodlandHead(g,o,p,h){
 const {at,path,line}=g
 at(h.x,h.y,()=>{
  if(h.elk)mooseFace(g,h,p,o)
  else boarFace(g,h,p,o)
  if(o.dip>.62&&h.elk){
   at(h.dx*21,25,()=>{
    line('M0 0q10 2 15 11','#768447',1.67)
    path('M8 3Q14 3 18 9Q9 10 8 3Z',o.season==='winter'||o.season==='autumn'?'#ddad65':'#afbd6c','#677344',1.23)
   },Math.sign(h.dx)*ease((o.dip-.62)/.32),h.chew*.36,ease((o.dip-.62)/.32))
  }
 },h.small?1.055:1,h.tilt)
}
