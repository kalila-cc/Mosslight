import {pen,clamp,tau} from '../render/pen.js'

const ink='#60402f'
const {sin,cos,PI}=Math

// The lower edge rises over the brow, dropping at the nape. A mark on
// this curve keeps its own longitude as the head turns underneath it.
function arc(r,y,reverse=false){
 let d=''
 for(let i=0;i<=24;i++){
  const a=(reverse?-1:1)*PI*(i/24-.5)
  d+=`${r*sin(a)} ${y(a)} `
 }
 return d
}

function mailCap(c,{yaw,dx,front},shade,behind,rail=false){
 const {path,at,line,oval}=pen(c)
 const rim=a=>-29-4.4*cos(a)-2.2*cos(a-yaw)
 // Draw the curved band underneath the bill,
 // including the tab that fastens it at the back.
 if(!behind){
  const x=-4*dx
  path(`M-29 ${rim(-PI/2)} C-40 -32 -29 -59 ${x} -60 C29 -61 39 -33 29 ${rim(PI/2)} L`+arc(29,rim,true)+'Z',rail?shade('#324c61','#849bad'):shade('#809bad','#c5d6e0'),ink,1.76)
  line('M'+arc(29,a=>rim(a)-3.1),rail?'#eec179':'#786456',rail?2:1.34)
  if(front>0)at(27*dx,rim(yaw)-10.3,()=>{
   c.globalAlpha*=clamp(front*5)
   if(rail){
    path('M-4 -2 L-11 -4 L-8 .4 L-4 1.6 Q0 7 4 1.6 L9 .3 L11 -4 L4 -2Z','#f5c671',ink,1.22)
    oval(0,-1,4.5,4.9,'#f5d993',ink,1.13)
    line('M-2 -1 h4 M0 -3 v4',ink,1.05)
    return
   }
   path('M-7 -4 H7 Q8 -4 8 -3 V4 H-8 V-3 Q-8 -4 -7 -4Z','#fff6df',ink,1.36)
   line('M-7.6 -3.4 L0 1 L7.6 -3.4','#865936',1.12)
  },front,-.07+.17*dx,1)
  if(front<0)at(-26*dx,rim(yaw+PI)-6,()=>{
   c.globalAlpha*=clamp(-front*4)
   line('M0 0 Q0 -6 '+(13*dx)+' -15','#91aaba',1.3)
   path('M-7 -2 H3 Q8 .5 3 3 H-7Z','#94afc0','#695952',1.16)
   oval(2,.5,1.33,1.33,'#ffdf9e',ink,.9)
  },-front,-.12*dx,1)
 }
 // As the bill turns away the near end follows the temple, while the
 // tip continues past the silhouette until the brim points upstage.
 const turn=Math.abs(Math.atan2(dx,front))
 const start=Math.min(PI/2,turn-1.24)
 const x0=29*sin(start)
 const x1=27.43+15*Math.abs(dx)-8*Math.max(0,-front)
 if(x1<=x0||(behind?front>=-.21:front<=-.51))return
 const y0=rim(dx<0?-start:start)-3
 const y1=-34.14+3*Math.abs(dx)+1.3*(1-front)
 const w=x1-x0
 const h=clamp(w/15)*(7.1+1.3*front)
 const arch=3.7*Math.max(0,front)
 // The shape is continuous across the silhouette. Paint its rear
 // extension before the crown so it tucks behind the hair.
 at(0,0,()=>{
  // Let the hatband cover the root before the tip disappears.
  // Both passes share the full contour to avoid a seam at the temple.
  if(!behind)c.globalAlpha*=clamp((front+.51)/.3)
  const bill=`M${x0} ${y0}
   C${x0} ${y0-arch-h*.71} ${x1} ${y1-arch-h*.71} ${x1} ${y1}
   C${x1} ${y1+h*.91} ${x1-w*.22} ${y1-arch+h*.36} ${x0+w*.5} ${(y0+y1)/2-arch+h*.54}
   C${x0+w*.22} ${y0-arch+h*.36} ${x0} ${y0+h*.91} ${x0} ${y0}Z`
  path(bill,rail?shade('#354456','#566174'):shade('#8faebe','#c1d9e4'),ink,1.68)
 },dx<0?-1:1,0,1)
}
function beret(c,{yaw,dx,front},shade){
 const {at,path,line}=pen(c)
 const tilt=.123*front-.08*dx
 at(0,-34,()=>{
  const x=-6*front-2*dx
  at(x,-26,()=>path(`M-2 0 Q${-1+2*front} -8 ${4*front} -7 Q${3+5*front} -6 1 1Z`,'#be7357',ink,1.45))
  path(`M-29 4 C-44 -4 ${x-24} -27 ${x} -27 C${x+25} -28 45 -6 29 4 Q25 6 20 3 C9 -3 -9 -3 -22 3 Q-26 6 -29 4Z`,shade('#d97d6b','#f9bbaa'),ink,1.75)
  for(const lon of [-1.44,.8,2.5]){
   const a=yaw+lon,z=cos(a)
   if(z>.01)at(28*sin(a),-3-3*z,()=>{
    line('M0 0 q-.4 -2 '+(-2.7*sin(a))+' -4.1','#d98f78',1.34)
   },Math.sqrt(z),0,Math.sqrt(z))
  }
  line('M-29 -5 Q-27 -10 -21 -13','#ffdac0',1.74)
 },1,tilt,1)
}

function knitCap(c,{yaw,dx},shade,island=false){
 const {path,line}=pen(c)
 const band=a=>-39-5.9*cos(a)-2.2*cos(a-yaw)
 path(`M-30 -36 C-29 -52 ${-15-4*dx} -59 ${-3*dx} -59 Q27 -59 30 -36 Q0 -40 -30 -36Z`,island?shade('#b55342','#f19465'):shade('#ecad5d','#ffe3a6'),ink,1.74)
 const edge=a=>band(a)+10
 path('M'+arc(30,band)+` q6 5 0 10 L`+arc(30,edge,true)+'q-6 -5 0 -10Z',island?shade('#c86853','#ffb77c'):shade('#f2b365','#ffe3a2'),ink,1.72)
 for(let i=0;i<16;i++){
  const a=yaw+tau*i/16-.17,z=cos(a)
  if(z<=0)continue
  line(`M${30*sin(a)} ${band(a)+1.6} q${1.8*sin(a)} 3.4 ${sin(a)} 6.9`,island?'#ac5145':'#d99958',1.45*Math.sqrt(z))
 }
}

function strawHat(c,id,{yaw,dx,front},shade,behind){
 const {path,at,line}=pen(c)
 const garden=id==='gardener',shell=id==='xi'
 const rim='M-34 -22 C-54 -25 -42 -46 0 -46 C41 -46 56 -25 34 -22'
 at(0,-1+1.4*(1-front),()=>{
  if(behind){
   path(rim+' Q1 -15 -34 -22Z','#efbd77',ink,1.72)
   return
  }
  path('M-28 -38 C-27 -54 -15 -61 0 -61 Q26 -61 28 -38Z',shell?shade('#f2cd8b','#ffebae'):shade('#edb062','#ffe2a4'),ink,1.74)
  path('M-27 -41 C-25 -51 23 -52 27 -41 L28 -37 Q0 -46 -28 -37Z',shell?'#76afbc':garden?'#a6b47c':'#db8e56',ink,1.38)
  if(!garden)for(let i=0;i<16;i++){
   const a=yaw+i*tau/16,z=cos(a)
   if(z<.1)continue
   line(`M${22*sin(a)} ${-51+4*sin(a)**2} l${2*z} -2.7`,'#e1a860',1.23*Math.sqrt(z))
  }
  const a=yaw+(garden?1.12:-1.09),z=cos(a)
  if(z>0)at(26*sin(a),-44+5*sin(a)**2,()=>{
   c.globalAlpha*=clamp(z*5)
   if(shell){
    path('M0 1 C-14 6 -17 -8 -9 -7 Q-2 -7 0 -1 Q5 -13 10 -8 Q16 -2 0 1Z','#88c3ce',ink,1.53)
    path('M-4 0 Q-7 -6 -3 -6 Q0 -10 3 -6 Q7 -5 5 0 L1 3Z','#ffedcd',ink,1.34)
    line('M-2 -4 L0 2 M2 -4 L1 2','#d1926c',1.1)
   }else if(garden)path('M-4 1 Q-5 -14 1 -8 L6 1Z','#aab57a',ink,1.32)
   else{
    path('M0 2 C-15 0 -14 -15 -6 -10 Q-2 -9 0 -4 C-1 -17 12 -19 9 -8 Q7 -2 0 2Z','#acba7d',ink,1.62)
    line('M-6 -6 L0 1 L4 -8 M0 1 V5','#778656',1.18)
   }
  },Math.pow(z,.38),.18*sin(a),1)
  path(rim+' Q27 -35 0 -35 Q-28 -35 -34 -22Z',shell?shade('#ecc786','#fff0be'):shade('#efba68','#ffe4ac'),ink,1.76)
  line('M-34 -26 Q-29 -30 -22 -32 M24 -31 Q31 -29 34 -26','#805533',1.42)
  if(!garden)for(const lon of [-2.65,-.98,.49,1.96]){
   const b=yaw+lon
   if(cos(b)>.04)line(`M${36*sin(b)} ${-37+7*sin(b)**2} l${2*cos(b)} -2.6`,'#e2ad65',1.23*cos(b))
  }
 },shell?1.14:garden?1:1.08,.041*front-.074*dx,1)
}

function rangerHat(c,{yaw,front,dx},shade,behind){
 const {at,line,path,oval}=pen(c)
 const angle=yaw+.81,across=sin(angle),depth=cos(angle)
 const x=25*across,y=-38.8-3.35*depth
 const leaf=()=>at(x,y,()=>{
  path('M-.7 -1.8 C-7.3 -9 -3.6 -15 3.9 -18.6 Q8 -8 1.1 -3Z','#c8d688',ink,1.41)
  line('M-.3 .2 Q-1 -7 2.7 -15 M.24 -6.5 l-2.4 -3 M1 -9l2.7 -2','#907646',1.09)
 },.43+.57*Math.abs(depth),.29*across,.99)
 at(-.7*dx,0,()=>{
  if(behind){
   oval(0,-28,40.9,8.9,'#788559',ink,1.6)
   if(depth<0)leaf()
   return
  }
  const crown=new Path2D(`M-28 -31 Q-25 -61 ${-15-2*dx} -61
   Q${-2*dx} ${-60+7*front*front} ${12-2*dx} -61.2 Q24 -64 27 -31Z`)
  c.fillStyle=shade('#839565','#c9cf8a');c.fill(crown)
  c.save();c.clip(crown)
  for(const lon of [-2.79,-1.84,-.14,1.36]){
   const a=yaw+lon,z=cos(a)
   if(z>0)at(21*sin(a),-53+3*sin(a)**2,()=>line('M0 0 Q1 2 1 4','#745e457d',1.28),Math.sqrt(z),.27*sin(a),1)
  }
  // The leather band wraps the crown. Its lower lip and the brim cover
  // the stem as the feather passes around the far temple.
  path('M-28 -41 Q-9 -49 27 -41 L28 -34 Q0 -42 -28 -34Z','#a36b44',ink,1.39)
  line('M-19 -40 Q-8 -43 2 -42','#dfac72',1.24)
  c.restore();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke(crown)
  if(depth>=0)leaf()
  if(depth>.001)at(x,y+.7,()=>oval(0,0,2.54,2.48,'#ecbb68',ink,1.16),Math.sqrt(depth),0,1)
  path('M-41.3 -29 C-41 -37 -17 -38.5 2 -37.9 C20 -37.7 42 -36.5 41.2 -28.5 Q39 -24.5 32 -25 Q10 -28 -3 -27.4 Q-20 -27.5 -33 -24.7 Q-41 -24.2 -41.3 -29Z',
   shade('#849764','#cace8d'),ink,1.73)
  line('M-34 -29 Q-29 -32 -16 -32.8 M-12 -33.4l3 -.28 M21 -32q4 .15 7 1','#f3e9bba8',1.63)
 },1.04,.017*front-.038*dx,1)
}

function outdoor(c,id,{yaw,front,dx},shade,behind){
 const {at,path,oval,line}=pen(c)
 const lens=id==='lens'
 const width=lens?.98:1.04
 const hue=lens?'#ab794f':'#608c91',light=lens?'#edbc81':'#97c4c0'
 const brim='M-39 -25 Q-37 -38 -27 -40 Q-1 -45 27 -40 Q38 -35 39 -24 Q34 -19 26 -23 Q5 -34 -25 -24 Q-35 -19 -39 -25Z'
 at(0,0,()=>{
  if(behind){
   oval(0,-27,36,10,hue,ink,1.6)
   return
  }
  path('M-28 -34 Q-27 -58 -20 -57 Q0 -62 20 -57 Q26 -55 28 -34Z',shade(hue,light),ink,1.7)
  path('M-26 -43 Q-7 -50 25 -43 L26 -38 Q5 -43 -27 -37Z',lens?'#f9dfad':'#e4c276',ink,1.22)
  for(const lon of [-2.79,-1.84,-.14,1.36]){
   const a=yaw+lon,z=cos(a)
   if(z>0)at(21*sin(a),-53+4*sin(a)**2,()=>line('M0 0 L1 4','#70574b72',1.24),Math.sqrt(z),.27*sin(a),1)
  }
  path(brim,shade(hue,light),ink,1.74)
  const a=yaw+(lens?-.86:0),z=cos(a)
  if(z>.01)at(26*sin(a),-41+3*sin(a)**2,()=>{
   if(lens){
    path('M-7 -4 L6 -4 L7 3 Q1 6 -7 3Z','#ffefbc',ink,1.25)
    line('M-4 2 L-1 -2 L0 0 L2 -2 L5 2',ink,1)
   }else{
    oval(0,-1,5,5,'#f8e2a6',ink,1.34)
    line('M-3 -1 Q0 4 3 -1 M0 1 V-4 M-1.5 -2 H2',ink,1.25)
   }
  },Math.sqrt(z),.09*sin(a),1)
  line('M-31 -31 L-27 -33 M-24 -34 Q-18 -36 -12 -35 M16 -34 L22 -33','#f2e7bf93',1.68)
 },width,.038*front-.062*dx,1)
}

// The cloth is tied around the skull. Match the temples in hairContour
// as the brow narrows in profile. u runs from the left edge to the right.
export function bandanaFit({profile,sign,deg,front,dx}){
 const back=clamp((deg-103)/40)
 const inset=5.65*profile*(1-back*back*(3-2*back))+1.25*dx*dx
 const left=-30.75+(sign<0?inset:0),right=30.75-(sign>0?inset:0)
 const x=(left+right)*.5,r=(right-left)*.5
 const rim=u=>-23.7-(5.3+1.95*front)*(1-u*u)-2.95*dx*u
 return {left,right,x,r,rim}
}

function bandana(c,view,shade,behind){
 const {path,at,line,oval}=pen(c)
 const {yaw,front,dx}=view,{left,right,x,r,rim}=bandanaFit(view)
 const a=yaw+2.17,z=cos(a),s=sin(a)
 // The folds keep their width even when a tail points straight down.
 // Its tip travels around the band with the knot, without mirroring.
 function tail(tx,ty,w,fill){
  const length=Math.hypot(tx,ty)
  at(0,0,()=>{
   path('M0 -1 Q5 -6 12 -4 Q16 -3 17 0 Q11 6 0 2Z',fill,ink,1.52)
   line('M2 -1 L7 -1.8','#ffb475',1.08)
  },length/17,Math.atan2(ty,tx),w)
 }
 function knot(){
  at(x+(r+2.75)*s,rim(s)-2.75,()=>{
   tail(9*s-9.1*z,13-1.45*s*s,1,'#e77751')
   tail(15*s+10.5*z,-6.4-5.7*z*z,.93,'#ed825d')
   oval(0,0,3.9,4.4,'#ed825d',ink,1.48)
   line('M-1 -1.7 l.6 1.7','#ffbf90',1.13)
  },1,-.17*dx,1)
 }
 if(behind){if(z<0)knot();return}
 const l=rim(-1),h=rim(1),mid=2*rim(0)-(l+h)/2
 const peak=x-4*front-1.45*dx
 const cap=new Path2D('M'+left+' '+l+
  ' C'+(left-.6)+' -43 '+(left+3.6)+' -57 '+peak+' -56.7'+
  ' C'+(right-6)+' -56 '+(right+.8)+' -46 '+right+' '+h+
  ' Q'+x+' '+mid+' '+left+' '+l+'Z')
 c.fillStyle=shade('#d9694d','#ffac79');c.fill(cap)
 c.save()
 c.clip(cap)
 const trim='M'+(left-1)+' '+(l-6.75)+' Q'+x+' '+(mid-7.45)+' '+(right+1)+' '+(h-6.75)
 path(trim+' V-12 H'+(left-1)+'Z','#f69265',null)
 line(trim,ink,1.38)
 for(let i=0;i<9;i++){
  const angle=yaw+tau*i/9,v=sin(angle),depth=cos(angle)
  if(depth>0)oval(x+.886*r*v,rim(v)-11.8,1.72*depth,1.63,'#ffe1b9')
 }
 c.restore()
 c.strokeStyle=ink;c.lineWidth=1.76;c.stroke(cap)
 if(z>=0)knot()
}

export function residentHat(c,id,view,shade,behind=false){
 if(id==='ranger')rangerHat(c,view,shade,behind)
 else if(id==='netter'||id==='lens')outdoor(c,id,view,shade,behind)
 else if(id==='chef')bandana(c,view,shade,behind)
 else if(id==='master'||id==='post')mailCap(c,view,shade,behind,id==='master')
 else if(id==='farmer'||id==='gardener'||id==='xi')strawHat(c,id,view,shade,behind)
 else if(!behind&&id==='artist')beret(c,view,shade)
 else if(!behind&&(id==='fisher'||id==='keeper'))knitCap(c,view,shade,id==='keeper')
}
